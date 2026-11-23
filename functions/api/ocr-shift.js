import { jsonRes, verifySessionToken } from './_utils.js';

export async function onRequestPost(context) {
  const session = await verifySessionToken(context.request, context.env);
  if (!session || !session.uid) {
    return jsonRes({ ok: false, error: 'Silakan login terlebih dahulu.' }, 401);
  }

  const apiKey = String((context.env && context.env.GEMINI_API_KEY) || '').trim();
  if (!apiKey) {
    return jsonRes(
      {
        ok: false,
        error: 'GEMINI_API_KEY belum terbaca di Cloudflare Pages. Cek Settings -> Variables and Secrets lalu Retry deployment.'
      },
      501
    );
  }

  try {
    const body = await context.request.json();
    const rawB64 = String(body.imageBase64 || '');
    const base64Data = rawB64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
    const mimeType = String(body.mimeType || 'image/jpeg').trim() || 'image/jpeg';

    if (!base64Data) {
      return jsonRes({ ok: false, error: 'Gambar screenshot belum dipilih.' }, 400);
    }

    const prompt =
      'Ekstrak data ringkasan shift harian dari screenshot aplikasi pengemudi taksi Green SM ini. ' +
      'Kembalikan HANYA JSON murni tanpa teks tambahan dengan format persis: ' +
      '{"dayDate":"YYYY-MM-DD","ordersCount":0,"fareAmount":0,"grossTotal":0,"kmExec":0,"onlineMinutes":0}. ' +
      'fareAmount adalah pendapatan argo/tarif (angka bulat rupiah tanpa titik), grossTotal adalah total kotor, kmExec adalah jarak km (angka desimal). Jika tidak terlihat, isi 0 atau string kosong.';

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

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) {
      const apiErr = (data.error && data.error.message) || `HTTP ${res.status}`;
      return jsonRes({ ok: false, error: `Gemini API menolak permintaan: ${apiErr}` }, 502);
    }

    let rawText = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
    rawText = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();

    if (!rawText) {
      return jsonRes({ ok: false, error: 'AI tidak mengembalikan teks. Coba unggah screenshot yang lebih jelas.' }, 500);
    }

    const parsed = JSON.parse(rawText);
    return jsonRes({ ok: true, extracted: parsed });
  } catch (err) {
    return jsonRes(
      { ok: false, error: 'Gagal membaca screenshot: ' + (err.message || 'format tidak dikenali') },
      500
    );
  }
}
