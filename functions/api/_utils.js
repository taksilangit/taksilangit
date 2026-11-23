// Shared helpers for Taksi Langit Cloudflare Pages Functions (Zero Dependencies)

export function jsonRes(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

export function normalizePhone(raw) {
  let s = String(raw || '').replace(/[^0-9+]/g, '');
  if (s.startsWith('+62')) s = '0' + s.slice(3);
  else if (s.startsWith('62')) s = '0' + s.slice(2);
  return s;
}

export function slugifyUsername(name, fallbackNum = '') {
  const base = String(name || 'mitra')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 14) || 'mitra';
  return fallbackNum ? `${base}${fallbackNum}` : base;
}

export async function sha256Hex(text) {
  const enc = new TextEncoder().encode(String(text));
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getAdminPin(env) {
  // Tanpa nilai cadangan: jika ADMIN_PIN belum diisi di Cloudflare, akses admin ditutup.
  return String((env && env.ADMIN_PIN) || '').trim();
}

export function getTokenSecret(env) {
  // Tanpa nilai cadangan tertulis di kode. Jika kosong, token tidak dibuat/diterima.
  return String((env && env.SESSION_SECRET) || (env && env.ADMIN_PIN) || '').trim();
}

function toBase64Url(str) {
  return btoa(unescape(encodeURIComponent(str)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/') + pad;
  return decodeURIComponent(escape(atob(norm)));
}

async function hmacSign(payloadB64, secret) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function createSessionToken(payloadObj, env) {
  const secret = getTokenSecret(env);
  if (!secret) throw new Error('Server belum dikonfigurasi (SESSION_SECRET kosong). Hubungi admin.');
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 30; // 30 hari
  const payloadB64 = toBase64Url(JSON.stringify({ ...payloadObj, exp }));
  const sig = await hmacSign(payloadB64, getTokenSecret(env));
  return `${payloadB64}.${sig}`;
}

export async function verifySessionToken(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !token.includes('.')) return null;
  const [payloadB64, sig] = token.split('.');
  if (!payloadB64 || !sig) return null;
  if (!getTokenSecret(env)) return null;
  const expected = await hmacSign(payloadB64, getTokenSecret(env));
  if (sig !== expected) return null;
  try {
    const obj = JSON.parse(fromBase64Url(payloadB64));
    if (!obj || !obj.exp || Date.now() > obj.exp) return null;
    return obj;
  } catch (e) {
    return null;
  }
}

export function verifyAdminHeader(request, env) {
  const pin = String(request.headers.get('X-Admin-Pin') || '').trim();
  return pin.length > 0 && pin === getAdminPin(env);
}

export function generateRandomPin() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}
