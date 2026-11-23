import { jsonRes, verifyAdminHeader } from './_utils.js';

// API panel pemilik (menggantikan Wix CMS). Semua aksi wajib header X-Admin-Pin.
// Bentuk request/response sengaja mirip Wix Data agar frontend hanya berganti endpoint.

const COLLECTIONS = new Set(['DriverConfig', 'DriverTrips', 'DriverDays', 'DriverPublic']);
const FIELD_RE = /^[A-Za-z][A-Za-z0-9_]{0,40}$/;
const SYSTEM_KEYS = ['_id', '_owner', '_createdDate', '_updatedDate'];
const MAX_ROW_BYTES = 1500000; // batas baris D1 sekitar 2 MB
const MAX_LIMIT = 1000;
const MAX_IMPORT_BATCH = 50;

class HttpError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function checkCollection(name) {
  const c = String(name || '');
  if (!COLLECTIONS.has(c)) throw new HttpError('Koleksi tidak dikenali.', 400);
  return c;
}

function cleanData(data) {
  const out = {};
  const src = data && typeof data === 'object' ? data : {};
  for (const [k, v] of Object.entries(src)) {
    if (!SYSTEM_KEYS.includes(k)) out[k] = v;
  }
  const text = JSON.stringify(out);
  if (text.length > MAX_ROW_BYTES) throw new HttpError('Data terlalu besar untuk satu baris.', 413);
  return text;
}

function rowToItem(r) {
  let data = {};
  try {
    data = JSON.parse(r.data);
  } catch (e) {
    data = {};
  }
  return { id: r.id, data };
}

function bindable(v) {
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v === null || v === undefined) return null;
  if (typeof v === 'number' || typeof v === 'string') return v;
  throw new HttpError('Nilai filter tidak didukung.', 400);
}

async function opQuery(db, body) {
  const collection = checkCollection(body.dataCollectionId || body.collection);
  const q = body.query || {};
  const where = ['collection = ?'];
  const params = [collection];

  for (const [field, cond] of Object.entries(q.filter || {})) {
    if (!FIELD_RE.test(field)) throw new HttpError('Nama field filter tidak valid.', 400);
    let val = cond;
    if (cond && typeof cond === 'object') {
      const keys = Object.keys(cond);
      if (keys.length !== 1 || keys[0] !== '$eq') throw new HttpError('Hanya filter $eq yang didukung.', 400);
      val = cond.$eq;
    }
    where.push(`json_extract(data, '$.${field}') = ?`);
    params.push(bindable(val));
  }

  let orderSql = 'rowid DESC';
  const sort = Array.isArray(q.sort) ? q.sort[0] : null;
  if (sort && sort.fieldName) {
    if (!FIELD_RE.test(sort.fieldName)) throw new HttpError('Nama field urutan tidak valid.', 400);
    const dir = String(sort.order || 'ASC').toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    orderSql = `json_extract(data, '$.${sort.fieldName}') ${dir}, rowid DESC`;
  }

  const paging = q.paging || {};
  const limit = Math.min(Math.max(Number(paging.limit) || 100, 1), MAX_LIMIT);
  const offset = Math.max(Number(paging.offset) || 0, 0);

  const sql = `SELECT id, data FROM owner_items WHERE ${where.join(' AND ')} ORDER BY ${orderSql} LIMIT ? OFFSET ?`;
  const res = await db.prepare(sql).bind(...params, limit, offset).all();
  const items = (res.results || []).map(rowToItem);
  return { dataItems: items, pagingMetadata: { count: items.length, offset } };
}

async function opSave(db, body) {
  const collection = checkCollection(body.dataCollectionId || body.collection);
  const item = body.dataItem || {};
  const id = String(item.id || crypto.randomUUID()).slice(0, 64);
  const text = cleanData(item.data);
  await db
    .prepare(
      `INSERT INTO owner_items (collection, id, data) VALUES (?, ?, ?)
       ON CONFLICT(collection, id) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP`
    )
    .bind(collection, id, text)
    .run();
  return { dataItem: { id, data: JSON.parse(text) } };
}

async function opDelete(db, body) {
  const collection = checkCollection(body.dataCollectionId || body.collection);
  const id = String(body.id || body.itemId || '');
  if (!id) throw new HttpError('ID item wajib diisi.', 400);
  await db.prepare('DELETE FROM owner_items WHERE collection = ? AND id = ?').bind(collection, id).run();
  return {};
}

// Impor massal satu kali (migrasi dari Wix). Mengisi id sama seperti sumbernya.
async function opImport(db, body) {
  const collection = checkCollection(body.dataCollectionId || body.collection);
  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) return { imported: 0 };
  if (items.length > MAX_IMPORT_BATCH) throw new HttpError(`Maksimal ${MAX_IMPORT_BATCH} item per permintaan.`, 400);
  const stmts = items.map((it) => {
    const id = String((it && it.id) || crypto.randomUUID()).slice(0, 64);
    return db
      .prepare(
        `INSERT INTO owner_items (collection, id, data) VALUES (?, ?, ?)
         ON CONFLICT(collection, id) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP`
      )
      .bind(collection, id, cleanData(it && it.data));
  });
  await db.batch(stmts);
  return { imported: items.length };
}

function pickOp(body) {
  const op = String(body.op || '');
  if (op) return op;
  const path = String(body.path || '');
  if (path.endsWith('/query')) return 'query';
  if (path.endsWith('/save')) return 'save';
  return '';
}

export async function onRequestPost(context) {
  if (!verifyAdminHeader(context.request, context.env)) {
    return jsonRes({ ok: false, error: 'PIN Admin salah atau belum diisi.' }, 401);
  }
  try {
    const db = context.env.DB;
    const body = await context.request.json();
    const op = pickOp(body);
    let result;
    if (op === 'query') result = await opQuery(db, body);
    else if (op === 'save') result = await opSave(db, body);
    else if (op === 'delete') result = await opDelete(db, body);
    else if (op === 'import') result = await opImport(db, body);
    else return jsonRes({ ok: false, error: 'Aksi tidak dikenali.' }, 400);
    return jsonRes({ ok: true, ...result });
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    const msg = err instanceof HttpError ? err.message : 'Gagal memproses permintaan panel pemilik.';
    return jsonRes({ ok: false, error: msg }, status);
  }
}
