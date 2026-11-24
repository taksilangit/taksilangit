/* Taksi Langit · Video Kit · ASET GAMBAR
   Gambar yang dipakai ulang di semua video. Spesifikasi visual: video-kit/VIDEO.md bagian "Karakter & unit". */
(function (TLV) {
  'use strict';
  const T = TLV.tokens, C = T.color, K = TLV.core, W = K.W, H = K.H;
  const { rr, vgrad, text, fit, hexA, mkRnd, clamp } = K;
  const A = TLV.assets = {};

  /* ---------- langit & lingkungan ---------- */
  A.sky = (kind, horizon = 1500) => { const ctx = K.ctx; ctx.fillStyle = vgrad(0, horizon, T.sky[kind]); ctx.fillRect(0, 0, W, H); };
  const STARS = (() => { const r = mkRnd(7); return Array.from({ length: 120 }, () => ({ x: r() * W, y: r() * 1100, s: r() * 2 + .4, p: r() * 6 })); })();
  A.stars = (t, a) => { const ctx = K.ctx; ctx.save(); for (const s of STARS) { ctx.globalAlpha = a * (.4 + .6 * (.5 + .5 * Math.sin(t * 2 + s.p))); ctx.fillStyle = '#fff'; ctx.fillRect(s.x, s.y, s.s, s.s); } ctx.restore(); };
  A.clouds = (t, y, a, col = '#ffffff', speed = 12) => {
    const ctx = K.ctx; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col;
    for (let i = 0; i < 4; i++) {
      const x = ((i * 380 - t * speed) % 1520 + 1520) % 1520 - 220, yy = y + (i % 2) * 90;
      ctx.beginPath(); ctx.ellipse(x, yy, 150, 34, 0, 0, 6.29); ctx.ellipse(x + 70, yy - 26, 90, 38, 0, 0, 6.29); ctx.ellipse(x - 80, yy - 10, 80, 26, 0, 0, 6.29); ctx.fill();
    }
    ctx.restore();
  };
  A.sun = (x, y, r, col) => {
    const ctx = K.ctx, g = ctx.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, hexA(col, .55)); g.addColorStop(1, hexA(col, 0));
    ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
  };
  A.atcTower = (x, base, s, t, night) => {
    const ctx = K.ctx; ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    ctx.fillStyle = night ? '#1b3342' : '#c9d3d8'; ctx.fillRect(-18, -420, 36, 420);
    ctx.fillStyle = night ? '#24465a' : '#e3e9ec'; ctx.beginPath(); ctx.moveTo(-60, -420); ctx.lineTo(60, -420); ctx.lineTo(48, -470); ctx.lineTo(-48, -470); ctx.closePath(); ctx.fill();
    ctx.fillStyle = night ? '#7fe0c7' : '#3d7a83'; ctx.globalAlpha *= night ? .8 : 1; ctx.fillRect(-46, -468, 92, 34); ctx.restore();
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    ctx.fillStyle = night ? '#24465a' : '#aab6bc'; ctx.fillRect(-52, -486, 104, 18); ctx.fillRect(-2, -540, 4, 54);
    ctx.fillStyle = Math.sin(t * 5) > 0 ? '#ff3b30' : '#5a1210'; ctx.beginPath(); ctx.arc(0, -544, 7, 0, 6.29); ctx.fill();
    ctx.restore();
  };
  A.palm = (x, base, h, col, t) => {
    const ctx = K.ctx; ctx.save(); ctx.translate(x, base);
    ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -h / 2, 4, -h); ctx.stroke();
    ctx.fillStyle = col;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * .48 + Math.sin(t * 1.5 + i) * .04;
      ctx.save(); ctx.translate(4, -h); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(50, -18, 110, 14); ctx.quadraticCurveTo(50, 2, 0, 6); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  };
  A.streetLight = (x, base, h, on, col = '#8a9aa0') => {
    const ctx = K.ctx; ctx.fillStyle = col; ctx.fillRect(x - 5, base - h, 10, h); ctx.fillRect(x - 5, base - h, 70, 8); ctx.fillRect(x + 52, base - h + 4, 34, 10);
    if (on) { const g = ctx.createRadialGradient(x + 69, base - h + 14, 2, x + 69, base - h + 14, 220); g.addColorStop(0, 'rgba(255,214,140,.55)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 160, base - h - 200, 460, 480); }
  };
  A.road = (top, bottom, t, speed, night) => {
    const ctx = K.ctx; ctx.fillStyle = vgrad(top, bottom, [[0, night ? '#1a2328' : '#4a5357'], [1, night ? '#0d1215' : '#2c3236']]); ctx.fillRect(0, top, W, bottom - top);
    ctx.fillStyle = night ? '#3a4549' : '#c9cfd2'; ctx.fillRect(0, top, W, 10);
    const off = ((t * speed) % 200 + 200) % 200; ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let x = -off; x < W + 200; x += 200) ctx.fillRect(x, top + (bottom - top) * .62, 110, 9);
  };
  A.skyline = (base, t, speed, night, seed = 5) => {
    const ctx = K.ctx, r = mkRnd(seed), items = Array.from({ length: 16 }, (_, i) => ({ x: i * 110, w: 70 + r() * 60, h: 160 + r() * 380 }));
    const off = ((t * speed) % 1760 + 1760) % 1760;
    for (let rep = 0; rep < 2; rep++) for (const b of items) {
      const x = b.x - off + rep * 1760; if (x > W || x + b.w < 0) continue;
      ctx.fillStyle = night ? '#0f2230' : '#7f9fb0'; ctx.fillRect(x, base - b.h, b.w, b.h);
      if (night) { ctx.fillStyle = 'rgba(255,214,140,.7)'; for (let yy = base - b.h + 16; yy < base - 10; yy += 26) for (let xx = x + 8; xx < x + b.w - 8; xx += 18) if ((xx * 7 + yy * 3) % 5 < 2) ctx.fillRect(xx, yy, 8, 10); }
    }
  };
  /* Efek film: butiran + vinyet. Dipakai di semua video. */
  let grainC = null;
  A.filmLook = t => {
    const ctx = K.ctx;
    if (!grainC) {
      grainC = document.createElement('canvas'); grainC.width = grainC.height = 256; const g = grainC.getContext('2d'), id = g.createImageData(256, 256), r = mkRnd(3);
      for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
      g.putImageData(id, 0, 0);
    }
    ctx.save(); ctx.globalAlpha = .045; ctx.globalCompositeOperation = 'overlay';
    const f = Math.floor(t * 24), ox = (f * 73) % 256, oy = (f * 151) % 256;
    for (let x = -ox; x < W; x += 256) for (let y = -oy; y < H; y += 256) ctx.drawImage(grainC, x, y);
    ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  };

  /* ---------- logo Taksi Langit (bentuk dari /icon.svg, warna dari token) ---------- */
  const LOGO_T = new Path2D('M94 146 H274 L256 198 H192 L154 394 H102 L140 198 H80 Z');
  const LOGO_L1 = new Path2D('M316 68 H372 L359 112 H303 Z'), LOGO_L2 = new Path2D('M290 136 H342 L304 334 H406 L393 386 H238 Z');
  A.logo = (cx, cy, size) => {
    const ctx = K.ctx; ctx.save(); ctx.translate(cx - size / 2, cy - size / 2); ctx.scale(size / 512, size / 512);
    rr(0, 0, 512, 512, 112); ctx.fillStyle = C.navy; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = C.cyan; ctx.fill(LOGO_T); ctx.fillStyle = C.yellow; ctx.fill(LOGO_L1); ctx.fill(LOGO_L2); ctx.restore();
  };

  /* ---------- pesawat ---------- */
  A.airliner = (x, y, s, ang, gear, lights) => {
    const ctx = K.ctx; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    if (lights) { const g = ctx.createLinearGradient(140, 0, 520, 0); g.addColorStop(0, 'rgba(255,250,220,.6)'); g.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(140, 10); ctx.lineTo(520, -40); ctx.lineTo(520, 90); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = vgrad(-26, 26, [[0, '#ffffff'], [.6, '#dfe6ea'], [1, '#9eabb2']]);
    ctx.beginPath(); ctx.moveTo(-200, -6); ctx.quadraticCurveTo(-215, 2, -200, 12); ctx.lineTo(140, 22); ctx.quadraticCurveTo(190, 18, 196, 4); ctx.quadraticCurveTo(186, -18, 140, -22); ctx.lineTo(-150, -22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c7d0d5'; ctx.beginPath(); ctx.moveTo(-160, -20); ctx.lineTo(-206, -96); ctx.lineTo(-176, -96); ctx.lineTo(-110, -20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#aeb9bf'; ctx.beginPath(); ctx.moveTo(-30, 6); ctx.lineTo(-90, 62); ctx.lineTo(-62, 62); ctx.lineTo(50, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8f9ca3'; rr(-40, 14, 64, 26, 12); ctx.fill();
    ctx.fillStyle = '#2b3a44'; for (let i = 0; i < 18; i++) ctx.fillRect(-130 + i * 14, -10, 7, 7);
    ctx.beginPath(); ctx.moveTo(160, -12); ctx.lineTo(182, -10); ctx.lineTo(186, -2); ctx.lineTo(160, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(-180, -96, 4, 0, 6.29); ctx.fill();
    if (gear > 0) { ctx.fillStyle = '#333'; ctx.fillRect(120, 20, 5, 22 * gear); ctx.fillRect(-10, 34, 6, 26 * gear); ctx.fillRect(10, 34, 6, 26 * gear); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(122, 22 + 24 * gear, 7 * gear, 0, 6.29); ctx.arc(0, 36 + 28 * gear, 9 * gear, 0, 6.29); ctx.fill(); }
    ctx.restore();
  };

  /* ---------- VinFast VF e34, tampak samping, menghadap kanan. Titik (x,y) = tanah di tengah mobil. ---------- */
  A.vfe34 = (x, y, s, o = {}) => {
    const ctx = K.ctx, unit = TLV.unit || {}, rot = o.rot || 0, hatch = o.hatch || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const sh = ctx.createRadialGradient(0, 0, 10, 0, 0, 320); sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.scale(1, .09); ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(0, 0, 320, 0, 6.29); ctx.fill(); ctx.restore();
    if (o.lights) { const b = ctx.createLinearGradient(280, 0, 760, 0); b.addColorStop(0, 'rgba(255,246,205,.6)'); b.addColorStop(1, 'rgba(255,246,205,0)'); ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(282, -112); ctx.lineTo(760, -150); ctx.lineTo(760, 10); ctx.lineTo(282, -84); ctx.closePath(); ctx.fill(); }
    if (hatch > 0) {
      ctx.save(); ctx.translate(-214, -202); ctx.rotate(-hatch * 1.25); ctx.fillStyle = C.cyanLo;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-36, 6, -48, 42); ctx.lineTo(-70, 120); ctx.lineTo(-58, 124); ctx.lineTo(-30, 44); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    const body = new Path2D();
    body.moveTo(-276, -36); body.lineTo(-284, -72); body.quadraticCurveTo(-290, -112, -280, -128); body.lineTo(-262, -160);
    body.quadraticCurveTo(-250, -196, -214, -202); body.lineTo(20, -208); body.quadraticCurveTo(48, -207, 64, -195);
    body.lineTo(124, -150); body.quadraticCurveTo(200, -140, 252, -130); body.quadraticCurveTo(282, -124, 286, -100);
    body.lineTo(288, -62); body.quadraticCurveTo(288, -40, 270, -36); body.closePath();
    ctx.fillStyle = vgrad(-208, -36, [[0, C.cyanHi], [.35, C.cyan], [.75, '#21b5bd'], [1, C.cyanLo]]); ctx.fill(body);
    if (hatch > 0) { ctx.save(); ctx.globalAlpha *= clamp(hatch * 2); ctx.fillStyle = '#0d1a1f'; ctx.beginPath(); ctx.moveTo(-280, -126); ctx.lineTo(-262, -160); ctx.quadraticCurveTo(-250, -194, -214, -200); ctx.lineTo(-214, -80); ctx.lineTo(-282, -80); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = vgrad(-200, -150, [[0, '#1d3d47'], [1, '#0a1c22']]); ctx.beginPath();
    if (hatch < .5) { ctx.moveTo(-252, -156); ctx.quadraticCurveTo(-242, -186, -212, -192); } else { ctx.moveTo(-200, -156); ctx.lineTo(-200, -192); }
    ctx.lineTo(18, -198); ctx.quadraticCurveTo(40, -197, 54, -188); ctx.lineTo(108, -152); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.moveTo(-10, -196); ctx.lineTo(30, -196); ctx.lineTo(-20, -154); ctx.lineTo(-62, -154); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0b1418'; ctx.fillRect(-42, -197, 12, 46);
    ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.moveTo(-182, -191); ctx.lineTo(-156, -192); ctx.lineTo(-148, -152); ctx.lineTo(-186, -154); ctx.closePath(); ctx.fill();
    if (o.driver) { ctx.fillStyle = T.driver.skin; ctx.beginPath(); ctx.arc(6, -172, 15, 0, 6.29); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(6, -176, 15, Math.PI, 0); ctx.fill(); ctx.fillStyle = T.driver.shirt; ctx.fillRect(-10, -158, 30, 8); }
    ctx.strokeStyle = 'rgba(220,235,240,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-252, -153); ctx.lineTo(110, -150); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-270, -132); ctx.quadraticCurveTo(0, -128, 262, -118); ctx.stroke();
    ctx.strokeStyle = 'rgba(6,50,58,.45)'; ctx.lineWidth = 2.5;
    for (const sx of [-160, -36, 96]) { ctx.beginPath(); ctx.moveTo(sx, -150); ctx.lineTo(sx + (sx > 0 ? 6 : 0), -52); ctx.stroke(); }
    ctx.fillStyle = 'rgba(6,50,58,.55)'; rr(-120, -138, 34, 7, 3); ctx.fill(); rr(6, -140, 34, 7, 3); ctx.fill();
    ctx.fillStyle = '#1a2225'; ctx.beginPath(); ctx.moveTo(-282, -64); ctx.lineTo(286, -64); ctx.lineTo(288, -44); ctx.quadraticCurveTo(286, -36, 270, -36); ctx.lineTo(-276, -36); ctx.closePath(); ctx.fill();
    const side = unit.tulisanPintu || 'GREEN SM';
    text(side, -40, -86, fit(side, 38, 220, 900), C.ink, 900);
    if (hatch < .3) text(unit.hotline || '14068', -222, -113, 20, C.ink, 800);
    text(unit.kode || '', 204, -112, 15, C.ink, 700);
    ctx.fillStyle = '#0f1a1e'; ctx.beginPath(); ctx.moveTo(108, -152); ctx.lineTo(132, -160); ctx.lineTo(138, -146); ctx.lineTo(112, -142); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fffbe6'; ctx.shadowColor = '#fff6c2'; ctx.shadowBlur = o.lights ? 26 : 8;
    ctx.beginPath(); ctx.moveTo(244, -130); ctx.quadraticCurveTo(272, -124, 286, -108); ctx.lineTo(284, -102); ctx.quadraticCurveTo(268, -116, 242, -124); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.danger; ctx.shadowColor = C.danger; ctx.shadowBlur = o.brake ? 30 : 8; rr(-288, -126, 12, 30, 4); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#121b1f'; rr(-200, -216, 200, 8, 3); ctx.fill();
    ctx.fillStyle = '#0d2a30'; ctx.fillRect(-120, -222, 6, 10); ctx.fillRect(-36, -222, 6, 10);
    rr(-140, -258, 116, 38, 8); ctx.fillStyle = vgrad(-258, -220, [[0, '#7cebf0'], [1, C.cyan]]); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.stroke();
    text('TAKSI', -82, -230, 24, C.ink, 900);
    ctx.fillStyle = o.beacon && Math.sin((o.t || 0) * 10) > 0 ? '#ff8a00' : '#b35f00'; rr(-18, -252, 12, 18, 4); ctx.fill();
    for (const wx of [-172, 168]) {
      ctx.fillStyle = '#080c0e'; ctx.beginPath(); ctx.arc(wx, -46, 58, Math.PI, 0); ctx.lineTo(wx + 58, -36); ctx.lineTo(wx - 58, -36); ctx.fill();
      ctx.strokeStyle = '#1a2225'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(wx, -46, 62, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
      ctx.fillStyle = '#121416'; ctx.beginPath(); ctx.arc(wx, -46, 46, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#272b2e'; ctx.beginPath(); ctx.arc(wx, -46, 40, 0, 6.29); ctx.fill();
      ctx.fillStyle = vgrad(-80, -12, [[0, '#eef2f3'], [1, '#9aa5aa']]); ctx.beginPath(); ctx.arc(wx, -46, 31, 0, 6.29); ctx.fill();
      ctx.save(); ctx.translate(wx, -46); ctx.rotate(rot); ctx.fillStyle = '#3a4448';
      for (let k = 0; k < 5; k++) { ctx.rotate(1.2566); ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(-9, 29); ctx.lineTo(9, 29); ctx.lineTo(4, 8); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#1b2124'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 6.29); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  };

  /* ---------- orang. Titik (x,base) = telapak kaki. h = tinggi dalam px (≈ 1,07 × tinggi mobil pada skala sama) ---------- */
  A.person = (x, base, h, o = {}) => {
    const ctx = K.ctx, u = h / 100, walk = o.walk || 0, sw = Math.sin(walk) * 10 * u * (o.walking ? 1 : 0);
    ctx.save(); ctx.translate(x, base); if (o.flip) ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 22 * u, 3 * u, 0, 0, 6.29); ctx.fill();
    if (o.duduk) { /* duduk di bangku: paha mendatar, betis turun; seluruh badan turun 22u */
      ctx.translate(0, 22 * u); ctx.fillStyle = o.pants || '#1e2a33';
      rr(-6 * u, -50 * u, 26 * u, 10 * u, 4 * u); ctx.fill(); rr(12 * u, -46 * u, 9 * u, 24 * u, 4 * u); ctx.fill();
      ctx.fillStyle = '#0c0f11'; rr(12 * u, -24 * u, 14 * u, 5 * u, 2 * u); ctx.fill();
    } else for (const side of [-1, 1]) {
      ctx.fillStyle = o.pants || '#1e2a33'; ctx.save(); ctx.translate(side * 5 * u, -46 * u); ctx.rotate(side * -sw / (60 * u));
      rr(-5 * u, 0, 10 * u, 44 * u, 4 * u); ctx.fill(); ctx.fillStyle = '#0c0f11'; rr(-5 * u, 41 * u, 14 * u, 5 * u, 2 * u); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = vgrad(-84 * u, -44 * u, [[0, o.shirtHi || o.shirt], [1, o.shirt]]); rr(-16 * u, -84 * u, 32 * u, 42 * u, 8 * u); ctx.fill();
    if (o.collar) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-8 * u, -84 * u); ctx.lineTo(0, -76 * u); ctx.lineTo(8 * u, -84 * u); ctx.lineTo(4 * u, -86 * u); ctx.lineTo(0, -82 * u); ctx.lineTo(-4 * u, -86 * u); ctx.closePath(); ctx.fill(); }
    if (o.badge) { ctx.fillStyle = '#ffffff'; rr(5 * u, -76 * u, 7 * u, 4 * u, 1 * u); ctx.fill(); }
    const arm = (side, ang) => { ctx.save(); ctx.translate(side * 16 * u, -80 * u); ctx.rotate(ang); ctx.fillStyle = o.shirt; rr(-4.5 * u, 0, 9 * u, 16 * u, 4 * u); ctx.fill(); ctx.fillStyle = o.skin || '#c58a62'; rr(-4 * u, 15 * u, 8 * u, 18 * u, 4 * u); ctx.fill(); ctx.restore(); };
    arm(-1, (o.wave ? -2.4 + Math.sin(walk * 2) * .3 : sw / (80 * u)) + .08);
    arm(1, o.makan ? -2.3 + Math.sin(walk * 3) * .25 : (o.carry || o.ember ? -.15 : -sw / (80 * u) - .08));
    if (o.handuk) { ctx.fillStyle = o.handuk; ctx.beginPath(); ctx.moveTo(-17 * u, -86 * u); ctx.lineTo(-6 * u, -86 * u); ctx.lineTo(-12 * u, -52 * u); ctx.lineTo(-20 * u, -54 * u); ctx.closePath(); ctx.fill(); }
    if (o.hijab) {
      ctx.fillStyle = o.hijab; ctx.beginPath(); ctx.ellipse(0, -98 * u, 11.5 * u, 13 * u, 0, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-12 * u, -94 * u); ctx.quadraticCurveTo(-16 * u, -80 * u, 0, -78 * u); ctx.quadraticCurveTo(16 * u, -80 * u, 12 * u, -94 * u); ctx.fill();
      ctx.fillStyle = o.skin || '#c58a62'; ctx.beginPath(); ctx.ellipse(0, -96.5 * u, 7 * u, 8.5 * u, 0, 0, 6.29); ctx.fill();
    } else {
      ctx.fillStyle = o.skin || '#c58a62'; ctx.fillRect(-4 * u, -90 * u, 8 * u, 7 * u); ctx.beginPath(); ctx.ellipse(0, -98 * u, 9 * u, 10.5 * u, 0, 0, 6.29); ctx.fill();
      if (o.rambut !== 'botak') { ctx.fillStyle = o.hair || '#15110e'; ctx.beginPath(); ctx.ellipse(0, -101 * u - (o.rambut === 'ikal' ? 1.5 * u : 0), (o.rambut === 'ikal' ? 11 : 9.6) * u, (o.rambut === 'ikal' ? 10.5 : 9) * u, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); }
      if (o.peci) { ctx.fillStyle = '#121212'; rr(-9.5 * u, -113 * u, 19 * u, 9 * u, 1.5 * u); ctx.fill(); }
    }
    ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(-3.2 * u, -98 * u, 1 * u, 0, 6.29); ctx.arc(3.2 * u, -98 * u, 1 * u, 0, 6.29); ctx.fill();
    if (o.kacamata) { ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = .9 * u; ctx.strokeRect(-5.6 * u, -100 * u, 4.6 * u, 3.6 * u); ctx.strokeRect(1 * u, -100 * u, 4.6 * u, 3.6 * u); ctx.beginPath(); ctx.moveTo(-1 * u, -98.5 * u); ctx.lineTo(1 * u, -98.5 * u); ctx.stroke(); }
    ctx.strokeStyle = '#6e3524'; ctx.lineWidth = 1 * u; ctx.beginPath(); ctx.arc(0, -94 * u, 3 * u, .15 * Math.PI, .85 * Math.PI); ctx.stroke();
    if (o.ember) { ctx.fillStyle = o.ember; ctx.beginPath(); ctx.moveTo(18 * u, -40 * u); ctx.lineTo(32 * u, -40 * u); ctx.lineTo(30 * u, -26 * u); ctx.lineTo(20 * u, -26 * u); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#333'; ctx.lineWidth = u; ctx.beginPath(); ctx.arc(25 * u, -40 * u, 6 * u, Math.PI, 0); ctx.stroke(); }
    if (o.carry) {
      ctx.strokeStyle = '#2a2f33'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(18 * u, -48 * u); ctx.lineTo(26 * u, -34 * u); ctx.stroke();
      ctx.fillStyle = o.carry; rr(20 * u, -34 * u, 18 * u, 30 * u, 3 * u); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(24 * u, -32 * u, 2 * u, 26 * u); ctx.fillRect(32 * u, -32 * u, 2 * u, 26 * u);
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(24 * u, -3 * u, 2.5 * u, 0, 6.29); ctx.arc(34 * u, -3 * u, 2.5 * u, 0, 6.29); ctx.fill();
    }
    ctx.restore();
  };
  A.driver = (x, base, h, o = {}) => A.person(x, base, h, { ...T.driver, ...o });

  /* ---------- bandara ---------- */
  A.terminalGlass = (top, bottom, t, night) => {
    const ctx = K.ctx;
    ctx.fillStyle = vgrad(top, bottom, night ? [[0, '#2a2410'], [1, '#4a3a18']] : [[0, '#8fb8c8'], [.5, '#c6dde5'], [1, '#7ea2b1']]); ctx.fillRect(0, top, W, bottom - top);
    ctx.fillStyle = night ? 'rgba(255,210,130,.35)' : 'rgba(255,240,210,.35)'; ctx.fillRect(0, top + (bottom - top) * .35, W, (bottom - top) * .65);
    const r = mkRnd(11);
    ctx.save(); ctx.globalAlpha *= .35;
    for (let i = 0; i < 16; i++) { const px = ((r() * W + t * (i % 2 ? 30 : -24)) % W + W) % W; A.person(px, bottom - 8, 120 + r() * 30, { shirt: ['#556', '#7a5a48', '#3d5a6c', '#9a8f7a'][i % 4], pants: '#333' }); }
    ctx.restore();
    ctx.fillStyle = night ? '#1a1f22' : '#e9eef0'; for (let x = 0; x < W; x += 120) ctx.fillRect(x, top, 8, bottom - top); ctx.fillRect(0, top + (bottom - top) * .45, W, 6);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let x = -200; x < W; x += 340) { ctx.beginPath(); ctx.moveTo(x, bottom); ctx.lineTo(x + 120, top); ctx.lineTo(x + 180, top); ctx.lineTo(x + 60, bottom); ctx.closePath(); ctx.fill(); }
  };
  A.waveRoof = (y, thick, night) => {
    const ctx = K.ctx; ctx.fillStyle = vgrad(y - 60, y + thick, night ? [[0, '#3b474d'], [1, '#1c2428']] : [[0, '#f3f6f7'], [.5, '#c4ced3'], [1, '#8e9ba1']]);
    ctx.beginPath(); ctx.moveTo(0, y + 20); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y - 40 * Math.sin(x / W * Math.PI * 1.5 + .4));
    ctx.lineTo(W, y + thick); ctx.lineTo(0, y + thick); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.fillStyle = night ? '#ffd88a' : '#ffffff'; ctx.globalAlpha *= night ? .5 : .25; ctx.fillRect(0, y + thick - 10, W, 6); ctx.restore();
  };
  A.kalayang = (y, trainX) => {
    const ctx = K.ctx; ctx.fillStyle = '#c9d2d6'; ctx.fillRect(0, y, W, 26); ctx.fillStyle = '#9aa7ad'; ctx.fillRect(0, y + 26, W, 8);
    for (let x = 60; x < W; x += 300) { ctx.fillStyle = '#b7c2c7'; ctx.fillRect(x, y + 34, 30, 600); }
    for (let c = 0; c < 2; c++) {
      const cx = trainX + c * 300;
      ctx.fillStyle = vgrad(y - 100, y, [[0, '#ffffff'], [1, '#d5dde0']]); rr(cx, y - 100, 290, 100, 26); ctx.fill();
      ctx.fillStyle = '#0d5f9e'; ctx.fillRect(cx + 10, y - 30, 270, 10);
      ctx.fillStyle = '#16323f'; for (let w = 0; w < 5; w++) { rr(cx + 22 + w * 52, y - 80, 40, 36, 6); ctx.fill(); }
    }
  };
  A.queueBoard = (x, y, clock, num) => {
    const ctx = K.ctx;
    ctx.fillStyle = '#5d6a70'; ctx.fillRect(x + 40, y + 190, 16, 330); ctx.fillRect(x + 360, y + 190, 16, 330);
    rr(x, y, 420, 200, 16); ctx.fillStyle = '#0a1013'; ctx.fill(); ctx.strokeStyle = '#3b4a50'; ctx.lineWidth = 6; ctx.stroke();
    text('PENGENDAPAN TAKSI', x + 210, y + 46, 26, '#9fb3ba', 800);
    ctx.save(); ctx.shadowColor = '#ff9d00'; ctx.shadowBlur = 16; text(clock, x + 120, y + 140, 72, '#ffb21a', 800); text('#' + num, x + 320, y + 140, 72, C.green, 800); ctx.restore();
    text('JAM', x + 120, y + 182, 22, '#7d9198', 700); text('NO. ANTRE', x + 320, y + 182, 22, '#7d9198', 700);
  };
  /* Rambu hijau jalan Indonesia (berdiri dua tiang) */
  A.roadSign = (x, y, lines, w = 420) => {
    const ctx = K.ctx; ctx.fillStyle = '#6c7a80'; ctx.fillRect(x + 30, y + 150, 14, 700); ctx.fillRect(x + w - 44, y + 150, 14, 700);
    rr(x, y, w, 160, 10); ctx.fillStyle = C.signGreen; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; rr(x + 8, y + 8, w - 16, 144, 6); ctx.stroke();
    lines.forEach((l, i) => text(l, x + w / 2, y + 66 + i * 58, i ? 38 : 50, '#ffffff', 800));
  };
  /* Rambu gantry di atas jalan tol */
  A.gantrySign = (x, y, l1, l2) => {
    const ctx = K.ctx; ctx.fillStyle = '#6c7a80'; ctx.fillRect(x, y - 20, 18, 470); ctx.fillRect(x + 560, y - 20, 18, 470); ctx.fillRect(x, y - 20, 578, 16);
    rr(x + 30, y, 520, 170, 10); ctx.fillStyle = C.signGreen; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; rr(x + 40, y + 10, 500, 150, 6); ctx.stroke();
    text(l1, x + 290, y + 80, 56, '#ffffff', 800); text(l2, x + 290, y + 138, 34, '#ffffff', 700);
  };
  A.charger = (x, y, pct) => {
    const ctx = K.ctx; rr(x, y, 120, 330, 18); ctx.fillStyle = vgrad(y, y + 330, [[0, '#f5f8f9'], [1, '#aab7bc']]); ctx.fill();
    rr(x + 18, y + 30, 84, 110, 10); ctx.fillStyle = '#071116'; ctx.fill();
    text(pct + '%', x + 60, y + 96, 36, C.green, 800); text('⚡', x + 60, y + 128, 24, C.yellow, 800);
    ctx.fillStyle = C.cyan; ctx.fillRect(x, y + 170, 120, 10);
  };
  /* Notifikasi ponsel GENERIK (bukan tampilan aplikasi resmi) */
  A.phoneNotice = (cx, cy, s, title, sub) => {
    const ctx = K.ctx; ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.globalAlpha *= clamp(s);
    rr(-400, -70, 800, 140, 28); ctx.fillStyle = 'rgba(255,255,255,.96)'; ctx.fill();
    ctx.fillStyle = C.cyan; rr(-370, -44, 88, 88, 20); ctx.fill(); text('🚕', -326, 18, 48, '#fff', 800);
    text(title, -260, -10, 40, '#0b2a36', 800, 'left'); text(sub, -260, 38, fit(sub, 30, 600, 600), '#4a6b78', 600, 'left');
    ctx.restore();
  };
})(window.TLV = window.TLV || {});
