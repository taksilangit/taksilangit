// Taksi Langit — Lazy-Loaded 9:16 Clean Energy Poster Generator (v36)
import { ECO_POSTER_STYLES } from './content-data.js?v=59';
import { applyEnglishDomTranslation } from './i18n-en.js?v=59';

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '').split(' ');
  let line = '';
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, curY);
  return curY;
}

function drawTrackedText(ctx, text, cx, y, spacing) {
  const chars = Array.from(String(text || ''));
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * spacing;
  let curX = cx - totalW / 2;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, curX, y);
    curX += widths[idx] + spacing;
  });
  ctx.textAlign = prevAlign;
}

function drawHudBrackets(ctx, x, y, w, h, len, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
  ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
  ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
  ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
  ctx.stroke();
  ctx.restore();
}

function drawEcoVectorIcon(ctx, type, cx, cy, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (type === 'tree') {
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 13, 0, Math.PI * 2);
    ctx.arc(cx - 10, cy + 1, 10, 0, Math.PI * 2);
    ctx.arc(cx + 10, cy + 1, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 3.5, cy + 8, 7, 15);
  } else if (type === 'fuel') {
    drawRoundedRect(ctx, cx - 13, cy - 16, 20, 32, 4);
    ctx.stroke();
    ctx.fillRect(cx - 9, cy - 11, 12, 9);
    ctx.beginPath();
    ctx.moveTo(cx + 7, cy - 8);
    ctx.lineTo(cx + 14, cy - 2);
    ctx.lineTo(cx + 14, cy + 10);
    ctx.arc(cx + 11, cy + 10, 3, 0, Math.PI, false);
    ctx.stroke();
  } else if (type === 'tank') {
    drawRoundedRect(ctx, cx - 14, cy - 11, 28, 26, 6);
    ctx.stroke();
    ctx.fillRect(cx - 6, cy - 17, 12, 6);
    ctx.beginPath();
    ctx.moveTo(cx, cy - 3);
    ctx.bezierCurveTo(cx + 8, cy + 5, cx + 6, cy + 11, cx, cy + 11);
    ctx.bezierCurveTo(cx - 6, cy + 11, cx - 8, cy + 5, cx, cy - 3);
    ctx.fill();
  } else if (type === 'route') {
    ctx.beginPath();
    ctx.arc(cx - 10, cy + 8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 10, cy - 10, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy + 8);
    ctx.bezierCurveTo(cx + 8, cy + 8, cx - 8, cy - 10, cx + 3, cy - 10);
    ctx.stroke();
  } else if (type === 'ev') {
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy + 6);
    ctx.lineTo(cx - 22, cy - 2);
    ctx.lineTo(cx - 11, cy - 12);
    ctx.lineTo(cx + 9, cy - 12);
    ctx.lineTo(cx + 19, cy - 2);
    ctx.lineTo(cx + 25, cy + 1);
    ctx.lineTo(cx + 25, cy + 8);
    ctx.lineTo(cx - 24, cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#05282b';
    ctx.beginPath();
    ctx.arc(cx - 13, cy + 9, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 14, cy + 9, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFCE00';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx - 13, cy + 9, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 14, cy + 9, 5.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// Draws the website's Soekarno-Hatta Airport + Kalayang + Green SM EV VinFast VF e34 animated scene as the poster footer backdrop
function drawFooterAirportScene(ctx, W, H, st) {
  const isNight = st.sceneNight;
  const baseY = 1520;
  const sceneH = H - baseY; // 400px scenic footer zone

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, baseY, W, sceneH);
  ctx.clip();

  // Scale 800x300 website scene cleanly across 1080px width (scale = 1.35, height = 405px)
  const sc = W / 800; // 1.35
  ctx.translate(0, H - 300 * sc);
  ctx.scale(sc, sc);

  // Sky horizon wash (subtle so it blends seamlessly with poster background)
  const skyG = ctx.createLinearGradient(0, 0, 0, 250);
  if (isNight) {
    skyG.addColorStop(0, 'rgba(5, 19, 30, 0)');
    skyG.addColorStop(0.55, 'rgba(10, 38, 52, 0.55)');
    skyG.addColorStop(1, 'rgba(14, 54, 68, 0.88)');
  } else {
    skyG.addColorStop(0, 'rgba(186, 230, 253, 0)');
    skyG.addColorStop(0.55, 'rgba(186, 230, 253, 0.55)');
    skyG.addColorStop(1, 'rgba(209, 250, 229, 0.85)');
  }
  ctx.fillStyle = skyG;
  ctx.fillRect(0, 0, 800, 300);

  // Night stars or Day clouds
  if (isNight) {
    ctx.fillStyle = 'rgba(255, 248, 196, 0.75)';
    [[64, 128, 1.5], [170, 118, 1.8], [320, 134, 1.4], [540, 112, 1.7], [710, 124, 1.9]].forEach(([sx, sy, sr]) => {
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    });
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath(); ctx.ellipse(150, 140, 42, 12, 0, 0, Math.PI * 2); ctx.ellipse(172, 132, 24, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(610, 124, 38, 11, 0, 0, Math.PI * 2); ctx.ellipse(630, 117, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Airplane silhouette with contrail
  ctx.save();
  ctx.translate(225, 138);
  ctx.fillStyle = isNight ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.75)';
  ctx.fillRect(-130, -1, 96, 2.2);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-28, -7, -14, -7); ctx.lineTo(24, -7);
  ctx.quadraticCurveTo(38, -6, 40, 0); ctx.quadraticCurveTo(38, 5, 24, 6);
  ctx.lineTo(-14, 6); ctx.quadraticCurveTo(-28, 5, -30, 0); ctx.fill();
  ctx.fillStyle = '#0b6e75';
  ctx.beginPath(); ctx.moveTo(-26, -3); ctx.lineTo(-32, -16); ctx.lineTo(-22, -16); ctx.lineTo(-10, -4); ctx.fill();
  ctx.fillStyle = '#FFCE00';
  ctx.fillRect(-12, -2.5, 40, 2.2);
  ctx.restore();

  // Elevated Kalayang (Skytrain) Bridge & Train
  ctx.fillStyle = isNight ? 'rgba(17, 74, 86, 0.72)' : 'rgba(13, 91, 97, 0.35)';
  ctx.fillRect(0, 198, 800, 4);
  [42, 148, 254, 360].forEach((px) => ctx.fillRect(px, 202, 5, 34));
  // Kalayang train cars
  ctx.fillStyle = '#f5fbfc';
  drawRoundedRect(ctx, 115, 185, 74, 13, 4); ctx.fill();
  drawRoundedRect(ctx, 193, 185, 74, 13, 4); ctx.fill();
  ctx.fillStyle = '#2DCCD3';
  [121, 139, 157, 199, 217, 235].forEach((wx) => ctx.fillRect(wx, 188, 13, 5));
  ctx.fillStyle = '#FFCE00';
  ctx.fillRect(175, 188, 10, 5); ctx.fillRect(253, 188, 10, 5);

  // Apron & Runway Guide LEDs
  ctx.fillStyle = isNight ? '#15343c' : '#cbd5e1';
  ctx.fillRect(0, 236, 800, 16);
  [36, 116, 196, 276, 356, 436].forEach((lx, i) => {
    ctx.fillStyle = i % 2 === 0 ? '#2DCCD3' : '#FFCE00';
    ctx.beginPath(); ctx.arc(lx, 244, 2.2, 0, Math.PI * 2); ctx.fill();
  });

  // Soekarno-Hatta ATC Tower
  ctx.fillStyle = isNight ? '#1c444d' : '#94a3b8';
  ctx.fillRect(452, 128, 14, 108);
  ctx.fillStyle = isNight ? '#0e5861' : '#0f766e';
  ctx.beginPath(); ctx.moveTo(443, 128); ctx.lineTo(475, 128); ctx.lineTo(469, 106); ctx.lineTo(449, 106); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFCE00';
  ctx.fillRect(450, 110, 18, 7);
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath(); ctx.arc(459, 94, 3.2, 0, Math.PI * 2); ctx.fill();

  // Soekarno-Hatta Terminal Building
  ctx.fillStyle = isNight ? '#173a42' : '#e2e8f0';
  ctx.fillRect(500, 178, 280, 60);
  ctx.fillStyle = isNight ? '#0d535c' : '#0f766e';
  ctx.beginPath(); ctx.moveTo(488, 182); ctx.quadraticCurveTo(640, 124, 792, 182); ctx.lineTo(792, 192); ctx.lineTo(488, 192); ctx.closePath(); ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e0f7fa';
  ctx.font = '700 10px system-ui, sans-serif';
  ctx.fillText('SOEKARNO-HATTA · T3', 640, 174);
  ctx.fillStyle = isNight ? 'rgba(255, 206, 0, 0.32)' : 'rgba(45, 204, 211, 0.32)';
  ctx.fillRect(512, 199, 256, 28);
  ctx.fillStyle = isNight ? '#173a42' : '#cbd5e1';
  for (let mx = 538; mx <= 746; mx += 26) ctx.fillRect(mx, 199, 3, 28);

  // Road & Lane Dashes
  ctx.fillStyle = isNight ? '#0d1b20' : '#334155';
  ctx.fillRect(0, 250, 800, 50);
  ctx.fillStyle = isNight ? '#1c444d' : '#94a3b8';
  ctx.fillRect(0, 250, 800, 3);
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.lineWidth = 3;
  ctx.setLineDash([26, 22]);
  ctx.beginPath(); ctx.moveTo(0, 280); ctx.lineTo(800, 280); ctx.stroke();
  ctx.restore();

  // Road EV Sign
  ctx.fillStyle = '#8a9a9d';
  ctx.fillRect(670, 198, 3, 52);
  ctx.fillStyle = '#0a7a82';
  drawRoundedRect(ctx, 652, 172, 39, 26, 4); ctx.fill();
  ctx.fillStyle = '#FFCE00';
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.fillText('EV', 671.5, 189);

  // Green SM VinFast VF e34 Electric Taxi
  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
  ctx.beginPath(); ctx.ellipse(318, 285, 96, 5.5, 0, 0, Math.PI * 2); ctx.fill();

  // EV Wind Trails
  ctx.strokeStyle = '#2DCCD3'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(214, 247); ctx.lineTo(176, 247); ctx.stroke();
  ctx.strokeStyle = '#FFCE00'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(210, 257); ctx.lineTo(164, 257); ctx.stroke();
  ctx.strokeStyle = '#2DCCD3'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(216, 266); ctx.lineTo(182, 266); ctx.stroke();

  // Headlight Beam
  const bGrad = ctx.createLinearGradient(412, 255, 535, 255);
  bGrad.addColorStop(0, isNight ? 'rgba(255, 246, 194, 0.78)' : 'rgba(255, 246, 194, 0.32)');
  bGrad.addColorStop(1, 'rgba(255, 246, 194, 0)');
  ctx.fillStyle = bGrad;
  ctx.beginPath(); ctx.moveTo(412, 251); ctx.lineTo(535, 236); ctx.lineTo(535, 276); ctx.lineTo(412, 259); ctx.closePath(); ctx.fill();

  // Car Body (Turquoise Cyan VF e34)
  const cGrad = ctx.createLinearGradient(0, 215, 0, 270);
  cGrad.addColorStop(0, '#48e1e8');
  cGrad.addColorStop(0.55, '#2DCCD3');
  cGrad.addColorStop(1, '#169fa6');
  ctx.fillStyle = cGrad;
  ctx.beginPath();
  ctx.moveTo(224, 270); ctx.lineTo(224, 252); ctx.quadraticCurveTo(224, 243, 236, 241);
  ctx.lineTo(269, 238); ctx.lineTo(289, 219); ctx.quadraticCurveTo(294, 215, 303, 215);
  ctx.lineTo(351, 215); ctx.quadraticCurveTo(360, 215, 366, 221);
  ctx.lineTo(384, 241); ctx.lineTo(405, 245); ctx.quadraticCurveTo(414, 247, 414, 258);
  ctx.lineTo(414, 270); ctx.closePath(); ctx.fill();

  // Brand markings: GREEN SM, 14068, CG 10350
  ctx.fillStyle = '#06282b';
  ctx.textAlign = 'center';
  ctx.font = '800 7.6px system-ui, sans-serif';
  ctx.fillText('GREEN SM', 275, 253);
  ctx.font = '800 6.2px system-ui, sans-serif';
  ctx.fillText('14068', 348, 253);
  ctx.font = '700 5.2px system-ui, sans-serif';
  ctx.fillText('CG 10350', 244, 265);

  // Cabin Windows
  ctx.fillStyle = '#12363a';
  ctx.beginPath(); ctx.moveTo(291, 241); ctx.lineTo(303, 221); ctx.lineTo(351, 221); ctx.lineTo(369, 241); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2DCCD3';
  ctx.fillRect(331, 221, 4, 20);

  // Cyan TAKSI Roof Sign + Orange Rotary Beacon
  ctx.fillStyle = '#2DCCD3';
  ctx.strokeStyle = '#06282b'; ctx.lineWidth = 0.8;
  drawRoundedRect(ctx, 311, 207, 32, 8, 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#06282b';
  ctx.font = '800 5.8px system-ui, sans-serif';
  ctx.fillText('TAKSI', 327, 213);
  ctx.fillStyle = '#ff7a00';
  drawRoundedRect(ctx, 344, 209, 5, 6, 2); ctx.fill();

  // Headlight, Taillight & Yellow-Blue EV Plate
  ctx.fillStyle = '#fff8d6'; drawRoundedRect(ctx, 405, 251, 9, 5, 2); ctx.fill();
  ctx.fillStyle = '#ff3b30'; drawRoundedRect(ctx, 224, 252, 4.5, 6.5, 1); ctx.fill();
  ctx.fillStyle = '#FFCE00'; ctx.strokeStyle = '#1e90ff'; ctx.lineWidth = 0.8;
  drawRoundedRect(ctx, 404, 263, 9, 4, 1); ctx.fill(); ctx.stroke();

  // Wheels
  [258, 378].forEach((wx) => {
    ctx.fillStyle = '#182022'; ctx.beginPath(); ctx.arc(wx, 270, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d3e0e2'; ctx.beginPath(); ctx.arc(wx, 270, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5e7276'; ctx.fillRect(wx - 1.2, 261.5, 2.4, 17); ctx.fillRect(wx - 8.5, 268.8, 17, 2.4);
    ctx.fillStyle = '#2DCCD3'; ctx.beginPath(); ctx.arc(wx, 270, 2.6, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();

  ctx.restore();

  // Smooth top fade mask so the airport scene melts organically into the poster background
  const fadeMask = ctx.createLinearGradient(0, baseY, 0, baseY + 135);
  fadeMask.addColorStop(0, st.bgStops[st.bgStops.length - 1]);
  fadeMask.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = fadeMask;
  ctx.fillRect(0, baseY, W, 135);
}

function buildEcoPosterCanvas(m, styleId, appCtx) {
  const model = m || (appCtx.getPublished() && appCtx.getPublished().m) || appCtx.buildPublicModel();
  const gm = appCtx.computeGamificationModel(model);
  const gmv = model.gmvAchievements || appCtx.DEFAULT_GMV_ACHIEVEMENTS;
  const goldCount = (gmv.summary && gmv.summary.gold) || 5;
  const eco = gm.eco;
  const st = ECO_POSTER_STYLES.find((s) => s.id === styleId) || ECO_POSTER_STYLES[0];

  const W = 1080;
  const H = 1920;
  const PAD = 76;
  const CW = W - PAD * 2; // 928px

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Multi-Stop Theme Background
  const bg = ctx.createLinearGradient(0, 0, W * 0.35, H);
  bg.addColorStop(0, st.bgStops[0]);
  bg.addColorStop(0.28, st.bgStops[1]);
  bg.addColorStop(0.60, st.bgStops[2]);
  bg.addColorStop(0.84, st.bgStops[3]);
  bg.addColorStop(1, st.bgStops[4]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle HUD Grid Pattern
  ctx.save();
  ctx.strokeStyle = st.gridCol;
  ctx.lineWidth = 1;
  for (let gx = 60; gx < W; gx += 60) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
  }
  for (let gy = 60; gy < H; gy += 60) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  }
  ctx.restore();

  // Ambient Radial Glows (stronger for dark themes, subtle for light themes)
  if (st.isDark) {
    const glows = [
      [180, 320, 440, 'rgba(45, 204, 211, 0.22)'],
      [880, 620, 460, 'rgba(34, 197, 94, 0.20)'],
      [540, 720, 520, 'rgba(45, 204, 211, 0.12)'],
      [860, 1400, 420, 'rgba(255, 206, 0, 0.12)']
    ];
    glows.forEach(([gx, gy, gr, col]) => {
      const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, gr);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    });
  }

  // Draw Website Airport & EV Animation Scene as Footer Background (y: 1520 - 1920)
  drawFooterAirportScene(ctx, W, H, st);

  // =========================================================
  // SAFE ZONE CONTENT START: y = 228 (Top 220px clear)
  // =========================================================

  // 2. Top Campaign Pill (y: 228 - 278)
  const pillW = 540;
  const pillX = (W - pillW) / 2;
  drawRoundedRect(ctx, pillX, 228, pillW, 50, 25);
  const pillGrad = ctx.createLinearGradient(pillX, 228, pillX + pillW, 278);
  pillGrad.addColorStop(0, st.pillStops[0]);
  pillGrad.addColorStop(1, st.pillStops[1]);
  ctx.fillStyle = pillGrad;
  ctx.fill();

  ctx.fillStyle = st.pillText;
  ctx.font = '800 21px system-ui, -apple-system, Segoe UI, sans-serif';
  drawTrackedText(ctx, 'MISI HIJAU EV · TAKSI LANGIT', W / 2, 260, 2.2);

  // 3. Main Display Title & Tracked Subtitle (y: 295 - 398)
  ctx.textAlign = 'center';
  ctx.save();
  if (st.isDark) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
  }
  ctx.fillStyle = st.titleCol;
  ctx.font = '900 70px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('PENJAGA LANGIT BIRU', W / 2, 352);
  ctx.restore();

  ctx.fillStyle = st.subCol;
  ctx.font = '700 24px system-ui, -apple-system, Segoe UI, sans-serif';
  drawTrackedText(ctx, 'MISI HIJAU EV · BANDARA SOEKARNO-HATTA', W / 2, 394, 2.6);

  // Decorative divider
  const divGrad = ctx.createLinearGradient(290, 414, 790, 414);
  divGrad.addColorStop(0, 'rgba(45,204,211,0)');
  divGrad.addColorStop(0.5, st.isDark ? 'rgba(255,206,0,0.85)' : 'rgba(13,148,136,0.75)');
  divGrad.addColorStop(1, 'rgba(45,204,211,0)');
  ctx.fillStyle = divGrad;
  ctx.fillRect(290, 412, 500, 3);

  // 4. Prominent "1 UNIT ONLY" Banner (y: 436 - 538)
  drawRoundedRect(ctx, PAD, 436, CW, 102, 22);
  const oneGrad = ctx.createLinearGradient(PAD, 436, PAD + CW, 538);
  oneGrad.addColorStop(0, st.oneBg[0]);
  oneGrad.addColorStop(0.55, st.oneBg[1]);
  oneGrad.addColorStop(1, st.oneBg[2]);
  ctx.fillStyle = oneGrad;
  ctx.fill();
  ctx.strokeStyle = st.oneStroke;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = st.isDark ? 'rgba(255, 206, 0, 0.18)' : 'rgba(13, 148, 136, 0.14)';
  ctx.beginPath(); ctx.arc(PAD + 56, 487, 34, 0, Math.PI * 2); ctx.fill();
  drawEcoVectorIcon(ctx, 'ev', PAD + 56, 486, st.isDark ? '#2DCCD3' : '#0f766e');

  ctx.textAlign = 'left';
  ctx.fillStyle = st.oneTitle;
  ctx.font = '800 27px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('HANYA DARI 1 UNIT TAKSI LISTRIK GREEN SM', PAD + 108, 478);
  ctx.fillStyle = st.oneSub;
  ctx.font = '500 23px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('VinFast VF e34 · ' + Number(eco.ecoBaseKm).toLocaleString('id-ID') + ' km Operasional Tanpa Asap Knalpot', PAD + 108, 515);

  // 5. Centerpiece Hero Metric Card — CO2 Saved (y: 562 - 806)
  drawRoundedRect(ctx, PAD, 562, CW, 244, 28);
  const co2Bg = ctx.createLinearGradient(PAD, 562, PAD + CW, 806);
  co2Bg.addColorStop(0, st.heroBg[0]);
  co2Bg.addColorStop(0.5, st.heroBg[1]);
  co2Bg.addColorStop(1, st.heroBg[2]);
  ctx.fillStyle = co2Bg;
  ctx.fill();
  ctx.strokeStyle = st.heroStroke;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  drawHudBrackets(ctx, PAD + 14, 576, CW - 28, 216, 22, st.bracketCol);

  ctx.textAlign = 'center';
  ctx.fillStyle = st.heroKicker;
  ctx.font = '700 22px system-ui, -apple-system, Segoe UI, sans-serif';
  drawTrackedText(ctx, 'ESTIMASI EMISI KARBON BERHASIL DIHEMAT', W / 2, 616, 2);

  const numGrad = ctx.createLinearGradient(240, 640, 840, 740);
  numGrad.addColorStop(0, st.heroNumStops[0]);
  numGrad.addColorStop(0.55, st.heroNumStops[1]);
  numGrad.addColorStop(1, st.heroNumStops[2]);
  ctx.save();
  if (st.isDark) {
    ctx.shadowColor = 'rgba(74, 222, 128, 0.30)';
    ctx.shadowBlur = 22;
  }
  ctx.fillStyle = numGrad;
  ctx.font = '900 104px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('±' + eco.co2SavedTon + ' TON CO₂', W / 2, 722);
  ctx.restore();

  const subTxt = '±' + eco.co2SavedKg.toLocaleString('id-ID') + ' kg CO₂ tidak dilepas ke udara Jabodetabek';
  drawRoundedRect(ctx, W / 2 - 340, 746, 680, 40, 20);
  ctx.fillStyle = st.heroSubBg;
  ctx.fill();
  ctx.fillStyle = st.heroSubCol;
  ctx.font = '600 22px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(subTxt, W / 2, 773);

  // 6. 2x2 Equivalent Impact Grid (y: 830 - 1142)
  const statCards = [
    { icon: 'tree', label: 'SETARA PENANAMAN', val: eco.treesEq.toLocaleString('id-ID') + ' Pohon', sub: 'Serapan pohon dewasa / tahun', accent: st.accents[0] },
    { icon: 'fuel', label: 'BBM BENSIN DIHEMAT', val: eco.fuelSavedLiters.toLocaleString('id-ID') + ' Liter', sub: 'Dibanding taksi konvensional', accent: st.accents[1] },
    { icon: 'tank', label: 'TANGKI TIDAK TERBAKAR', val: eco.fuelTanksEq.toLocaleString('id-ID') + ' Tangki', sub: 'Setara tangki penuh (±45 L)', accent: st.accents[2] },
    { icon: 'route', label: 'JARAK NOL EMISI', val: eco.jktSbyPpEq.toLocaleString('id-ID') + '× PP Jkt–Sby', sub: '100% tanpa asap knalpot', accent: st.accents[3] }
  ];

  const gap = 20;
  const cardW = (CW - gap) / 2;
  const cardH = 146;
  statCards.forEach((sc, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = PAD + col * (cardW + gap);
    const cy = 830 + row * (cardH + gap);

    drawRoundedRect(ctx, cx, cy, cardW, cardH, 22);
    ctx.fillStyle = st.cardBg;
    ctx.fill();
    ctx.strokeStyle = st.cardStroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = st.isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.05)';
    ctx.beginPath(); ctx.arc(cx + cardW - 44, cy + 46, 28, 0, Math.PI * 2); ctx.fill();
    drawEcoVectorIcon(ctx, sc.icon, cx + cardW - 44, cy + 46, sc.accent);

    ctx.textAlign = 'left';
    ctx.fillStyle = st.cardLabel;
    ctx.font = '700 18px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(sc.label, cx + 24, cy + 38);

    ctx.fillStyle = sc.accent;
    ctx.font = '800 40px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(sc.val, cx + 24, cy + 88);

    ctx.fillStyle = st.cardSub;
    ctx.font = '500 20px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(sc.sub, cx + 24, cy + 122);
  });

  // 7. Compact 3-Column Keunggulan Strip (y: 1176 - 1400)
  ctx.textAlign = 'center';
  ctx.fillStyle = st.secHead;
  ctx.font = '800 22px system-ui, -apple-system, Segoe UI, sans-serif';
  drawTrackedText(ctx, 'KEUNGGULAN TAKSI LISTRIK GREEN SM', W / 2, 1184, 2.2);

  const pillars = [
    { badge: '0g EMISI', bg: '#16a34a', fg: '#ffffff', title: 'Bebas Polusi', desc: '100% mobil listrik murni tanpa asap knalpot.' },
    { badge: 'SENYAP', bg: '#2DCCD3', fg: '#05282b', title: 'Kabin Nyaman', desc: 'Lega, dingin, tenang & bebas bau BBM.' },
    { badge: '5,0 ★', bg: '#FFCE00', fg: '#05282b', title: 'Andal Soetta', desc: 'T1, T2 & T3 · ' + goldCount + '× Juara 1 GMV Bandara.' }
  ];

  const pGap = 18;
  const pW = (CW - pGap * 2) / 3;
  const pH = 192;
  const pY = 1208;
  pillars.forEach((pl, idx) => {
    const px = PAD + idx * (pW + pGap);
    drawRoundedRect(ctx, px, pY, pW, pH, 20);
    ctx.fillStyle = st.pillarBg;
    ctx.fill();
    ctx.strokeStyle = st.pillarStroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    const bW = 148;
    drawRoundedRect(ctx, px + (pW - bW) / 2, pY + 20, bW, 38, 19);
    ctx.fillStyle = pl.bg;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = pl.fg;
    ctx.font = '800 19px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(pl.badge, px + pW / 2, pY + 46);

    ctx.fillStyle = st.pillarTitle;
    ctx.font = '800 25px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(pl.title, px + pW / 2, pY + 96);

    ctx.fillStyle = st.pillarDesc;
    ctx.font = '500 20px system-ui, -apple-system, Segoe UI, sans-serif';
    wrapCanvasText(ctx, pl.desc, px + pW / 2, pY + 130, pW - 32, 27);
  });

  // 8. Inspiring Quote (y: 1440 - 1510)
  ctx.textAlign = 'center';
  ctx.fillStyle = st.quoteCol;
  ctx.font = 'italic 600 25px system-ui, -apple-system, Segoe UI, sans-serif';
  wrapCanvasText(
    ctx,
    '"Baru dari 1 unit kendaraan saja dampaknya sebesar ini — mari bersama jaga langit biru Jabodetabek."',
    W / 2,
    1456,
    CW - 40,
    36
  );

  // 9. Sleek Brand & Website Footer Bar over the Airport Scene Backdrop (y: 1538 - 1632, above bottom 270px safe zone)
  drawRoundedRect(ctx, PAD, 1538, CW, 94, 22);
  ctx.fillStyle = st.footBg;
  ctx.fill();
  ctx.strokeStyle = st.footStroke;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = st.footTitle;
  ctx.font = '800 24px system-ui, -apple-system, Segoe UI, sans-serif';
  drawTrackedText(ctx, 'TAKSI LANGIT · GREEN SM AIRPORT EV', W / 2, 1577, 1.8);

  ctx.fillStyle = st.footSub;
  ctx.font = '600 22px system-ui, -apple-system, Segoe UI, sans-serif';
  const hostDisp = 'https://bit.ly/taksilangit';
  ctx.fillText(hostDisp, W / 2, 1612);

  return { canvas, eco, style: st };
}

export function openEcoPosterModal(m, ctx) {
  const esc = ctx.esc;
  const currentTheme = ctx.getTheme();
  const uiLang = ctx.getLang();
  const existing = document.getElementById('ecoPosterModal');
  if (existing) existing.remove();

  let selectedStyleId = currentTheme === 'light' ? 'langit-siang' : 'malam-hud';
  let currentBuild = buildEcoPosterCanvas(m, selectedStyleId, ctx);
  const shareUrl = 'https://bit.ly/taksilangit';
  const buildCaption = (eco) =>
    '🌿 Kampanye Penjaga Langit Biru · Misi Hijau EV (Taksi Langit)\n' +
    'Hanya dari 1 unit kendaraan taksi listrik Green SM (VinFast VF e34) yang beroperasi di Bandara Soekarno-Hatta:\n' +
    '• Hemat ±' + eco.co2SavedTon + ' ton CO₂ (' + eco.co2SavedKg.toLocaleString('id-ID') + ' kg)\n' +
    '• Setara ' + eco.treesEq.toLocaleString('id-ID') + ' pohon dewasa & ' + eco.fuelTanksEq.toLocaleString('id-ID') + ' tangki penuh BBM\n' +
    '• 0g emisi knalpot · Kabin senyap & nyaman\n' +
    'Lihat selengkapnya: ' + shareUrl;

  const backdrop = document.createElement('div');
  backdrop.id = 'ecoPosterModal';
  backdrop.className = 'eco-poster-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Bagikan Energi Bersih — Poster 9:16');
  backdrop.innerHTML = `<div class="eco-poster-modal">
    <div class="eco-poster-head">
      <h2>🌿 Bagikan Energi Bersih</h2>
      <button type="button" class="ghost" id="closeEcoPosterBtn" aria-label="Tutup">✕ Tutup</button>
    </div>
    <p class="fineprint" style="margin:0">Pilih gaya poster <b>1080×1920 px (9:16)</b> di bawah ini — dirancang rapi dengan area aman untuk IG Story, TikTok, &amp; WA Status.</p>
    <div class="eco-style-bar">
      <span class="eco-style-lbl">Pilih Gaya Poster:</span>
      <div class="eco-style-grid" id="ecoStyleGrid" role="group" aria-label="Pilihan Gaya Poster">${
        ECO_POSTER_STYLES.map((st) => `<button type="button" class="eco-style-btn" data-poster-style="${st.id}" aria-pressed="${st.id === selectedStyleId}"><span class="eco-style-dot" style="background:${st.swatch}"></span><span>${esc(st.name)}</span></button>`).join('')
      }</div>
    </div>
    <div class="eco-poster-preview-wrap">
      <img class="eco-poster-img" id="ecoPosterImg" src="${currentBuild.canvas.toDataURL('image/png')}" alt="Poster 9:16 Kampanye Penjaga Langit Biru Taksi Langit" />
    </div>
    <div class="eco-poster-actions">
      <button type="button" class="eco-cta-primary btn-full" id="shareEcoPosterImgBtn">📤 Bagikan Energi Bersih (Gambar 9:16)</button>
      <button type="button" class="eco-cta-secondary" id="dlEcoPosterImgBtn">⬇️ Unduh PNG</button>
      <button type="button" class="eco-cta-secondary" id="copyEcoCaptionBtn">📋 Salin Teks &amp; Link</button>
    </div>
    <p class="eco-poster-msg" id="ecoPosterMsg"></p>
  </div>`;

  document.body.appendChild(backdrop);
  if (uiLang === 'en') applyEnglishDomTranslation(backdrop);

  const closeModal = () => backdrop.remove();
  const imgEl = document.getElementById('ecoPosterImg');
  const styleGrid = document.getElementById('ecoStyleGrid');
  const msgEl = document.getElementById('ecoPosterMsg');
  const setMsg = (txt) => { if (msgEl) msgEl.textContent = txt; };

  if (styleGrid) {
    styleGrid.addEventListener('click', (ev) => {
      const btn = ev.target.closest && ev.target.closest('[data-poster-style]');
      if (!btn) return;
      const nextStyle = btn.getAttribute('data-poster-style');
      if (!nextStyle || nextStyle === selectedStyleId) return;
      selectedStyleId = nextStyle;
      currentBuild = buildEcoPosterCanvas(m, selectedStyleId, ctx);
      if (imgEl) imgEl.src = currentBuild.canvas.toDataURL('image/png');
      styleGrid.querySelectorAll('[data-poster-style]').forEach((b) => {
        b.setAttribute('aria-pressed', b.getAttribute('data-poster-style') === selectedStyleId ? 'true' : 'false');
      });
      setMsg('✓ Gaya "' + currentBuild.style.name + '" diterapkan.');
    });
  }

  const getFileName = () => 'taksi-langit-energi-bersih-' + selectedStyleId + '-9x16.png';

  const triggerDownload = () => {
    const a = document.createElement('a');
    a.href = currentBuild.canvas.toDataURL('image/png');
    a.download = getFileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  document.getElementById('closeEcoPosterBtn').addEventListener('click', closeModal);
  backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) closeModal(); });

  document.getElementById('dlEcoPosterImgBtn').addEventListener('click', () => {
    triggerDownload();
    setMsg('✓ Poster 9:16 (' + currentBuild.style.name + ') berhasil diunduh.');
  });

  document.getElementById('copyEcoCaptionBtn').addEventListener('click', () => {
    const cap = buildCaption(currentBuild.eco);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(cap).then(() => {
        setMsg('✓ Teks kampanye & tautan website disalin.');
      }).catch(() => setMsg('Gagal menyalin otomatis.'));
    } else {
      setMsg('Browser tidak mendukung salin otomatis.');
    }
  });

  document.getElementById('shareEcoPosterImgBtn').addEventListener('click', async () => {
    const cap = buildCaption(currentBuild.eco);
    setMsg('Menyiapkan file poster 9:16...');
    try {
      const blob = await new Promise((resolve) => currentBuild.canvas.toBlob(resolve, 'image/png'));
      const file = blob ? new File([blob], getFileName(), { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Penjaga Langit Biru · Bagikan Energi Bersih — Taksi Langit',
          text: cap,
          files: [file]
        });
        setMsg('✓ Poster 9:16 siap dibagikan!');
        return;
      }
      triggerDownload();
      if (navigator.clipboard) {
        navigator.clipboard.writeText(cap).catch(() => {});
      }
      setMsg('✓ Poster 9:16 otomatis diunduh & teks kampanye disalin.');
    } catch (err) {
      if (err && err.name === 'AbortError') {
        setMsg('');
      } else {
        triggerDownload();
        setMsg('✓ Poster 9:16 diunduh agar siap diunggah ke Story / WA Status.');
      }
    }
  });
}


