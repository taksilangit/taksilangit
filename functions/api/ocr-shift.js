import { jsonRes, verifySessionToken } from './_utils.js';

export async function onRequestPost(context) {
  const session = await verifySessionToken(context.request, context.env);
  if (!session || !session.uid) {
    return jsonRes({ ok: false, error: 'Silakan login terlebih dahulu.' }, 401);
  }

  const apiKey = context.env && context.env.GEMINI_API_KEY;
  if (!apiKey) {
    return jsonRes(
      {
        ok: false,
        error: 'Fitur baca screenshot otomatis belum diaktifkan (GEMINI_API_KEY belum dipasang di Cloudflare Pages Settings -> Environment variables).'
      },
      501
    );
  }

  try {
    const body = await context.request.json();
    const base64Data = String(body.imageBase64 || '').replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
    const mimeType = String(body.mimeType || 'image/jpeg');
    if (!base64Data) return jsonRes({ ok: false, error: 'Gambar screenshot belum dipilih.' }, 400);

    const prompt =
      'Ekstrak data ringkasan shift harian dari screenshot aplikasi pengemudi taksi Green SM ini. ' +
      'Kembalikan HANYA JSON murni tanpa markdown dengan key: ' +
      '{"dayDate":"YYYY-MM-DD","ordersCount":0,"fareAmount":0,"grossTotal":0,"kmExec":0,"onlineMinutes":0}. ' +
      'fareAmount adalah pendapatan argo/tarif (angka rupiah tanpa titik), grossTotal adalah total kotor, kmExec adalah jarak km (angka desimal). Jika tidak terbaca, isi 0 atau string kosong.';

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: base64Data } }
            ]
          }
        ],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText);
    return jsonRes({ ok: true, extracted: parsed });
  } catch (err) {
    return jsonRes({ ok: false, error: 'Gagal membaca screenshot: ' + (err.message || 'format tidak dikenali') }, 500);
  }
}
