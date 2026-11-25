import { ensureReel, cleanNama, serveFile } from '../api/_reel-lib.js';

// /reel/<nama>.mp4 | .jpg : video & sampul Reel harian, publik (dibaca Instagram saat memposting).
export async function onRequest(context) {
  const { request, env, params } = context;
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Metode tidak didukung', { status: 405 });
  const f = cleanNama(params.nama);
  if (!f) return new Response('Tidak ditemukan', { status: 404 });
  await ensureReel(env.DB);
  return serveFile(env.DB, request, f.nama);
}
