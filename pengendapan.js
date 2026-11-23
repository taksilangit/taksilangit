// Cerita Pengendapan Taksi: simulasi animasi 2D antrian taksi di pengendapan bandara.
// Mesin simulasi (createSim) tidak menyentuh DOM supaya bisa diuji; tampilan ada di mountPengendapan.

export const TYPES = [
  { key: 'biru', name: 'Taksi Biru', short: 'BIRU', lanes: 35, color: '#2563eb', rate: 1.6 },
  { key: 'silver', name: 'Taksi Silver', short: 'SILVER', lanes: 7, color: '#b8c0c8', rate: 0.35 },
  { key: 'green', name: 'Taksi Green SM', short: 'GREEN SM', lanes: 13, color: '#16a34a', rate: 0.7 },
  { key: 'putih', name: 'Taksi Putih', short: 'PUTIH', lanes: 5, color: '#ffffff', rate: 0.2 }
];
export const SLOTS = 11;      // mobil per baris
const PITCH = 12, FRONT_X = 190, ROW = 6, GAP = 8, TOP = 70;
const FEEDER_X = 60, ENTRY_Y = 50, GATE_X = 206, EXITROAD_X = 226, EXIT_Y = 40;
export const W = 340, H = 470;

const WAIT = [];
[36, 25, 14, 3].forEach((x) => WAIT.push([x, 50]));
[3, 14, 25, 36, 47, 58].forEach((x) => WAIT.push([x, 37]));
[58, 47, 36, 25, 14, 3].forEach((x) => WAIT.push([x, 24]));

export function createSim(rnd = Math.random) {
  let y = TOP;
  const groups = TYPES.map((T, gi) => {
    const g = { ...T, gi, y0: y, lanes: Array.from({ length: T.lanes }, () => []), demand: 0, lastRel: -9, gateOpen: -9 };
    y += T.lanes * ROW + GAP;
    return g;
  });
  const s = { t: 0, nextId: 1, k: 1, groups, waiting: [], exiting: [], barrierOpen: -9, lastPromote: -9, served: 0, rnd, seq: 0 };
  const laneY = (g, li) => g.y0 + li * ROW + ROW / 2;
  const freeLane = (g) => g.lanes.findIndex((l) => l.length < SLOTS);
  const slotX = (idx) => FRONT_X - idx * PITCH;

  function enterLane(car, li, path) {
    const g = groups[car.g];
    g.lanes[li].push(car);
    car.lane = li;
    car.stage = 'enter';
    car.path = path;
    car.arr = s.t;
  }
  function spawn(gi) {
    const car = { id: s.nextId++, g: gi, lane: -1, x: -8, y: ENTRY_Y, stage: 'wait', path: [], arr: 0 };
    const li = freeLane(groups[gi]);
    if (li >= 0 && s.waiting.length === 0) enterLane(car, li, [[FEEDER_X, ENTRY_Y], [FEEDER_X, laneY(groups[gi], li)]]);
    else if (s.waiting.length < 60) s.waiting.push(car);
  }
  function moveAlong(car, speed, dt) {
    let left = speed * dt;
    while (left > 0 && car.path.length) {
      const [tx, ty] = car.path[0];
      const dx = tx - car.x, dy = ty - car.y, d = Math.hypot(dx, dy);
      if (d <= left) { car.x = tx; car.y = ty; car.path.shift(); left -= d; }
      else { car.x += (dx / d) * left; car.y += (dy / d) * left; left = 0; }
    }
  }
  function step(dt) {
    dt = Math.min(dt, 0.05);
    s.t += dt;
    for (const g of groups) {
      if (s.rnd() < g.rate * dt) spawn(g.gi);
      if (s.rnd() < g.rate * s.k * dt) g.demand = Math.min(3, g.demand + 1);
    }
    // antrean di luar: mobil pertama yang jalurnya punya tempat boleh masuk (satu per 0.3 detik)
    if (s.t - s.lastPromote > 0.3) {
      for (let i = 0; i < s.waiting.length; i++) {
        const car = s.waiting[i], g = groups[car.g], li = freeLane(g);
        if (li >= 0) {
          s.waiting.splice(i, 1);
          enterLane(car, li, [[36, ENTRY_Y], [FEEDER_X, ENTRY_Y], [FEEDER_X, laneY(g, li)]]);
          s.lastPromote = s.t;
          break;
        }
      }
    }
    s.waiting.forEach((car, i) => {
      const p = WAIT[Math.min(i, WAIT.length - 1)];
      moveAlong({ get x() { return car.x; }, set x(v) { car.x = v; }, get y() { return car.y; }, set y(v) { car.y = v; }, path: [p] }, 70, dt);
    });
    for (const g of groups) {
      g.lanes.forEach((lane, li) => {
        lane.forEach((car, idx) => {
          if (car.stage === 'enter') {
            moveAlong(car, 80, dt);
            if (car.y < ENTRY_Y + 5 && car.x > 26 && car.x < 56) s.barrierOpen = s.t + 0.7;
            if (!car.path.length) car.stage = 'lane';
          } else {
            const tx = slotX(idx), ty = laneY(g, li);
            car.y = ty;
            if (car.x < tx) car.x = Math.min(tx, car.x + 55 * dt);
            else if (car.x > tx) car.x = Math.max(tx, car.x - 55 * dt);
          }
        });
      });
      // pelepasan: FIFO, mobil terlama di antara barisan terdepan yang sudah siap
      if (g.demand > 0 && s.t - g.lastRel > 0.5) {
        let best = null, bi = -1;
        g.lanes.forEach((lane, li) => {
          const c = lane[0];
          if (c && c.stage === 'lane' && Math.abs(c.x - slotX(0)) < 2 && (!best || c.arr < best.arr)) { best = c; bi = li; }
        });
        if (best) {
          g.lanes[bi].shift();
          best.stage = 'exit';
          best.lane = -1;
          best.path = [[GATE_X, best.y], [EXITROAD_X, best.y], [EXITROAD_X, EXIT_Y], [W + 12, EXIT_Y]];
          s.exiting.push(best);
          g.demand--; g.lastRel = s.t; g.gateOpen = s.t + 1.1;
        }
      }
    }
    for (let i = s.exiting.length - 1; i >= 0; i--) {
      const car = s.exiting[i];
      moveAlong(car, 85, dt);
      if (!car.path.length) { s.exiting.splice(i, 1); s.served++; }
    }
  }
  // Pengaturan kondisi terminal: langsung mengisi barisan secara berurutan (baris pertama penuh dulu).
  function setCondition(fill, k, waiting) {
    s.k = k;
    s.waiting = [];
    for (const g of groups) {
      g.lanes.forEach((l) => (l.length = 0));
      g.demand = 0;
      let total = Math.round(fill * g.lanes.length * SLOTS * (0.9 + 0.1 * s.rnd()));
      for (let li = 0; li < g.lanes.length && total > 0; li++) {
        const n = Math.min(SLOTS, total);
        for (let j = 0; j < n; j++) {
          g.lanes[li].push({ id: s.nextId++, g: g.gi, lane: li, x: slotX(j), y: laneY(g, li), stage: 'lane', path: [], arr: -1e6 + s.seq++ });
        }
        total -= n;
      }
    }
    for (let i = 0; i < waiting; i++) {
      const gi = Math.floor(s.rnd() * groups.length);
      const p = WAIT[i % WAIT.length];
      s.waiting.push({ id: s.nextId++, g: gi, lane: -1, x: p[0], y: p[1], stage: 'wait', path: [], arr: 0 });
    }
  }
  function stats() {
    const per = groups.map((g) => ({ key: g.key, name: g.name, n: g.lanes.reduce((a, l) => a + l.length, 0), cap: g.lanes.length * SLOTS, lanes: g.lanes.length }));
    const total = per.reduce((a, p) => a + p.n, 0), cap = per.reduce((a, p) => a + p.cap, 0);
    return { per, total, cap, waiting: s.waiting.length, served: s.served };
  }
  s.step = step; s.setCondition = setCondition; s.stats = stats; s.laneY = laneY; s.slotX = slotX;
  setCondition(0.45, 0.95, 0);
  return s;
}

export const PRESETS = {
  sepi: { fill: 1, k: 0.2, waiting: 16, label: 'Terminal sepi: barisan penuh, antrian mengular di luar' },
  normal: { fill: 0.45, k: 0.95, waiting: 0, label: 'Terminal normal: barisan terisi sebagian, keluar tertib FIFO' },
  ramai: { fill: 0.04, k: 2.6, waiting: 0, label: 'Terminal ramai: antrian kosong, taksi baru langsung ke pos keluar' }
};

// ---------- Tampilan (canvas) ----------
const ROAD = '#59656c', ROADLT = '#6b777e';

function drawStatic(ctx, sim) {
  ctx.fillStyle = '#dfeee6'; ctx.fillRect(0, 0, W, H);
  // jalan masuk, plaza antrian di luar, jalur pengumpan
  ctx.fillStyle = ROADLT; ctx.fillRect(0, 18, 66, 40);
  ctx.fillStyle = ROAD;
  ctx.fillRect(0, 44, 68, 12);
  ctx.fillRect(52, 44, 16, H - 70);
  // jalan keluar
  ctx.fillRect(220, 34, 12, H - 60);
  ctx.fillRect(220, 34, W - 220, 12);
  // baris antrian
  for (const g of sim.groups) {
    for (let i = 0; i < g.lanes.length; i++) {
      ctx.fillStyle = i % 2 ? '#7b878e' : '#737f86';
      ctx.fillRect(66, g.y0 + i * ROW, 134, ROW);
    }
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.fillRect(66, g.y0, 134, 0.6);
    // konektor ke jalan keluar
    ctx.fillStyle = ROAD; ctx.fillRect(200, g.y0, 22, g.lanes.length * ROW);
  }
  // marka putus-putus jalan masuk dan keluar
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(0, 50); ctx.lineTo(60, 50); ctx.lineTo(60, H - 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(226, H - 30); ctx.lineTo(226, 40); ctx.lineTo(W, 40); ctx.stroke();
  ctx.setLineDash([]);
  // papan arah
  const board = (x, y, w, h, bg, text, size) => {
    ctx.fillStyle = '#44525a'; ctx.fillRect(x + 6, y + h, 2, 6);
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, y, w, h, 3); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.8; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    ctx.fillStyle = '#fff'; ctx.font = '700 ' + size + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2 + 0.5);
  };
  board(72, 3, 132, 16, '#0f7a4b', 'PENGENDAPAN TAKSI BANDARA ➜', 7);
  board(238, 3, 98, 16, '#1d4ed8', 'BANDARA T1 T2 T3 ➜', 7);
  ctx.fillStyle = '#0b1f29'; ctx.font = '700 6px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('MASUK ➜', 2, 15); ctx.fillText('POS KELUAR', 236, 31);
  // fasilitas
  const fac = [['🕌', 'Masjid', 84], ['🍽️', 'Kantin', 154], ['🚻', 'Toilet', 224], ['🏢', 'Kantor', 294]];
  for (const [e, name, y] of fac) {
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.roundRect(244, y, 92, 58, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(15,42,45,.25)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.font = '24px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
    ctx.fillText(e, 290, y + 22);
    ctx.font = '700 8px system-ui,sans-serif'; ctx.fillStyle = '#0b1f29'; ctx.fillText(name, 290, y + 46);
  }
}

function drawCar(ctx, x, y, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x - 4.5, y - 2, 9, 4, 1.2); ctx.fill();
  if (color === '#ffffff') { ctx.strokeStyle = '#7d8a93'; ctx.lineWidth = 0.4; ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x - 1.4, y - 1.3, 3, 2.6);
}

function drawDynamic(ctx, sim) {
  // palang gerbang keluar per jenis taksi
  for (const g of sim.groups) {
    const open = sim.t < g.gateOpen, h = g.lanes.length * ROW;
    ctx.globalAlpha = open ? 0.25 : 1;
    ctx.fillStyle = g.color; ctx.fillRect(GATE_X - 2.5, g.y0, 5, h);
    ctx.strokeStyle = g.key === 'putih' ? '#7d8a93' : 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.5; ctx.strokeRect(GATE_X - 2.5, g.y0, 5, h);
    ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(GATE_X + 1, g.y0 + h / 2); ctx.rotate(-Math.PI / 2);
    ctx.font = '700 5px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = g.key === 'silver' || g.key === 'putih' ? '#0b1f29' : '#fff';
    if (!open) ctx.fillText('PINTU ' + g.short, 0, 0.3);
    ctx.restore();
  }
  // palang parkir masuk
  const bo = sim.t < sim.barrierOpen;
  ctx.fillStyle = '#44525a'; ctx.fillRect(41, 42, 5, 3); ctx.fillRect(41, 55, 5, 3);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#fff' : '#dc2626';
    if (bo) ctx.fillRect(34 + i * 3.5, 40, 3.5, 2.5);
    else ctx.fillRect(42.5, 45 + i * 2.7, 2.5, 2.7);
  }
  // mobil
  for (const g of sim.groups) for (const lane of g.lanes) for (const c of lane) drawCar(ctx, c.x, c.y, g.color);
  for (const c of sim.waiting) drawCar(ctx, c.x, c.y, sim.groups[c.g].color);
  for (const c of sim.exiting) drawCar(ctx, c.x, c.y, sim.groups[c.g].color);
}

let SIM = null, RAF = 0, PAUSED = false, CUR = 'normal';

function statusText(st) {
  if (st.waiting > 0) return 'Terminal sepi: barisan penuh, antrian mengular di luar (' + st.waiting + ' mobil menunggu)';
  if (st.total / st.cap < 0.06) return 'Terminal ramai: antrian kosong, taksi baru langsung menuju pos keluar';
  return 'Terminal normal: taksi keluar tertib sesuai urutan masuk (FIFO)';
}

export function mountPengendapan(root) {
  const canvas = root.querySelector('canvas');
  if (!canvas || canvas.__nz) return;
  canvas.__nz = true;
  if (!SIM) {
    SIM = createSim();
    PAUSED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  const ctx = canvas.getContext('2d');
  const stats = root.querySelector('[data-nz-stats]');
  const status = root.querySelector('[data-nz-status]');
  const pauseBtn = root.querySelector('[data-nz-pause]');
  let stat = null, scale = 1, dpr = 1;
  const layer = document.createElement('canvas');
  const sizeUp = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(200, canvas.clientWidth || 340);
    scale = cw / W;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(H * scale * dpr);
    layer.width = canvas.width; layer.height = canvas.height;
    const lc = layer.getContext('2d'); lc.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    drawStatic(lc, SIM);
  };
  sizeUp();
  if (window.ResizeObserver) new ResizeObserver(sizeUp).observe(canvas);

  const setActive = () => root.querySelectorAll('[data-nz-preset]').forEach((b) => b.setAttribute('aria-pressed', b.getAttribute('data-nz-preset') === CUR ? 'true' : 'false'));
  setActive();
  root.querySelectorAll('[data-nz-preset]').forEach((b) => b.addEventListener('click', () => {
    CUR = b.getAttribute('data-nz-preset');
    const p = PRESETS[CUR];
    SIM.setCondition(p.fill, p.k, p.waiting);
    setActive();
  }));
  if (pauseBtn) {
    const lbl = () => { pauseBtn.textContent = PAUSED ? '▶ Putar animasi' : '⏸ Jeda'; };
    lbl();
    pauseBtn.addEventListener('click', () => { PAUSED = !PAUSED; lbl(); });
  }

  let last = performance.now(), acc = 0;
  const frame = (now) => {
    if (!canvas.isConnected) { RAF = 0; return; }
    const dt = (now - last) / 1000; last = now;
    if (!PAUSED && !document.hidden) SIM.step(dt);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(layer, 0, 0);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    drawDynamic(ctx, SIM);
    acc += dt;
    if (acc > 0.4) {
      acc = 0; stat = SIM.stats();
      if (stats) stats.innerHTML = stat.per.map((p) => '<span class="nz-chip nz-' + p.key + '"><i></i>' + p.name + ' <b>' + p.n + '</b>/' + p.cap + ' <small>(' + p.lanes + ' baris)</small></span>').join('') + '<span class="nz-chip"><b>' + stat.total + '</b>/' + stat.cap + ' di barisan · <b>' + stat.waiting + '</b> antri di luar · <b>' + stat.served + '</b> sudah berangkat</span>';
      if (status) status.textContent = statusText(stat);
    }
    RAF = requestAnimationFrame(frame);
  };
  if (RAF) cancelAnimationFrame(RAF);
  RAF = requestAnimationFrame(frame);
}
