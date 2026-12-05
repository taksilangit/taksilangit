// Kode server (termasuk materi & kunci kuis di api/_modul-data.js) tidak boleh terbaca sebagai file statis.
export function onRequest() {
  return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
