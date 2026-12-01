import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

const stage = document.getElementById('stage');
const loading = document.getElementById('loading');
const statusEl = document.getElementById('status');
const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = window.innerWidth < 700;

// ---------- data agen ----------
const AGENTS = [
  { id: 'berita', n: 'Analis Berita', s: 'Pojok jendela landasan', x: -9, z: -5, c: 0x2b7bd6,
    t: 'Tiap pagi mengecek cuaca, macet, dan berita Jabodetabek serta Bandara Soekarno-Hatta.', i: 'Berita dan cuaca hari itu.', o: 'Tiga poin dan satu ide cerita untuk tema hari itu.' },
  { id: 'naskah', n: 'Penulis Naskah', s: 'Meja mikrofon', x: -3, z: -5, c: 0x8a5cd6,
    t: 'Menulis naskah voice over 45–60 detik, teks layar, caption, dan hashtag.', i: 'Tema hari itu dan ide analis berita.', o: 'Naskah siap tempel ke ElevenLabs.' },
  { id: 'editor', n: 'Editor Video', s: 'Dua monitor', x: 3, z: -5, c: 0xd65c8a,
    t: 'Menyusun video 9:16 dengan suara ElevenLabs, musik, dan subtitle.', i: 'Naskah dan file suara.', o: 'Video untuk TikTok, Reels, dan Shorts.' },
  { id: 'desain', n: 'Desainer Grafis', s: 'Dinding poster unit', x: 9, z: -5, c: 0xe08a1e,
    t: 'Membuat thumbnail, sampul, poster, dan aset flat 2D sesuai master aset.', i: 'Lembar master aset dan logo Green SM.', o: 'Thumbnail YouTube, sampul TikTok, gambar IG dan FB.' },
  { id: 'daftar', n: 'Admin Pendaftaran', s: 'Loket pendaftaran', x: -9, z: 0.6, c: 0x1f9e5a,
    t: 'Memeriksa data calon driver dari formulir Daftar Driver dan melapor lewat Telegram.', i: 'Notifikasi Telegram dan data formulir.', o: 'Ringkasan pendaftar dan draf balasan.' },
  { id: 'komunitas', n: 'Pengelola Komunitas', s: 'Papan komentar', x: -3, z: 0.6, c: 0xc94a3a,
    t: 'Membalas komentar dan DM, mengumpulkan usulan untuk tab Dibangun Netizen.', i: 'Komentar dan DM yang disalin Mega.', o: 'Draf balasan dan usulan netizen mingguan.' },
  { id: 'performa', n: 'Analis Performa', s: 'Layar grafik', x: 3, z: 0.6, c: 0x3a6fc9,
    t: 'Tiap Senin mengecek views dan engagement minggu sebelumnya di semua platform.', i: 'Angka dari tiap platform.', o: 'Tiga konten terbaik dan satu saran.' },
  { id: 'kerjasama', n: 'Agen Kerja Sama', s: 'Ruang rapat brand', x: 9, z: 0.6, c: 0xa2781a,
    t: 'Mengurus rate card, tawaran brand, dan jadwal tayang endorse.', i: 'Tawaran brand dan jadwal mingguan.', o: 'Draf balasan, ringkasan brief, slot tayang.' },
  { id: 'smm', n: 'Social Media Manager', s: 'Meja dispatcher', x: -8, z: 6.2, c: 0x0e8f98,
    t: 'Memegang kalender konten, membagi kerja, dan menyiapkan versi untuk semua platform.', i: 'Jadwal mingguan, hasil analis berita, catatan Mega.', o: 'Daftar tugas harian, checklist, jadwal unggah per platform.' }
];
const byId = Object.fromEntries(AGENTS.map((a) => [a.id, a]));

// ---------- renderer & scene ----------
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: !small, powerPreference: 'high-performance' });
} catch (e) {
  loading.textContent = 'Perangkat ini belum mendukung tampilan 3D (WebGL).';
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = !small; // ponsel: tanpa bayangan agar ringan
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1f29);
scene.fog = new THREE.Fog(0x0b1f29, 40, 70);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
const HOME = small ? { pos: new THREE.Vector3(23, 23, 3), target: new THREE.Vector3(-0.5, 0, 0.8) } : { pos: new THREE.Vector3(4, 17, 21), target: new THREE.Vector3(0, 0, 0.5) };
camera.position.copy(HOME.pos);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(HOME.target);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 6;
controls.maxDistance = 42;
controls.maxPolarAngle = Math.PI * 0.47;
controls.autoRotateSpeed = 0.6;
const camQ = new URLSearchParams(location.search).get('cam');
if (camQ) { const v = camQ.split(',').map(Number); if (v.length === 6 && v.every(Number.isFinite)) { camera.position.set(v[0], v[1], v[2]); controls.target.set(v[3], v[4], v[5]); } }

// ---------- lampu ----------
scene.add(new THREE.HemisphereLight(0xdff5ff, 0x5a4a3a, 0.9));
const sun = new THREE.DirectionalLight(0xfff1d6, 1.6);
sun.position.set(-10, 18, -14);
sun.castShadow = true;
sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 1, far: 50 });
sun.shadow.bias = -0.0005;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xbfe9ff, 0.45);
fill.position.set(12, 10, 14);
scene.add(fill);

// ---------- helper ----------
const matCache = {};
function mat(color, opt = {}) {
  const key = color + JSON.stringify(opt);
  if (!matCache[key]) matCache[key] = new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05, ...opt });
  return matCache[key];
}
function mesh(geo, material, parent, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, s = 16) => new THREE.CylinderGeometry(rt, rb, h, s);
const sph = (r, s = 16) => new THREE.SphereGeometry(r, s, Math.max(8, s * 0.75));
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 12);
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.userData = { c, g };
  return t;
}
function hex(n) { return '#' + n.toString(16).padStart(6, '0'); }

// ---------- ruangan ----------
const RW = 26, RD = 18, RH = 3.8;
const floorTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#b98b5e'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 16; r++) {
    const off = (r % 2) * 128;
    for (let c = -1; c < 4; c++) {
      const tone = 160 + Math.floor(Math.random() * 40);
      g.fillStyle = `rgb(${tone + 25},${tone - 10},${tone - 55})`;
      g.fillRect(c * 256 + off + 2, r * 32 + 2, 252, 28);
      g.strokeStyle = 'rgba(80,50,25,.25)';
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(c * 256 + off + 10, r * 32 + 6 + k * 6); g.lineTo(c * 256 + off + 240, r * 32 + 8 + k * 6); g.stroke(); }
    }
  }
});
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(5, 4);
const floor = mesh(new THREE.PlaneGeometry(RW, RD), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 }), scene, 0, 0, 0, false);
floor.rotation.x = -Math.PI / 2;

const wallMat = mat(0xe9f1ef, { roughness: 0.9 });
const accentWall = mat(0x0b4a55, { roughness: 0.85 });
// dinding belakang dengan jendela landasan (x -12..-2)
const back = new THREE.Group(); scene.add(back);
mesh(box(10.5, RH, 0.2), accentWall, back, 7.75, RH / 2, -RD / 2);
mesh(box(1.0, RH, 0.2), accentWall, back, -12.5, RH / 2, -RD / 2);
mesh(box(10, 0.9, 0.2), accentWall, back, -7, 0.45, -RD / 2);
mesh(box(10, 0.5, 0.2), accentWall, back, -7, RH - 0.25, -RD / 2);
const frameMat = mat(0x2d3b40, { metalness: 0.5, roughness: 0.4 });
for (let i = 0; i <= 5; i++) mesh(box(0.08, RH - 1.4, 0.16), frameMat, back, -12 + i * 2, 0.9 + (RH - 1.4) / 2, -RD / 2);
mesh(box(10, 0.08, 0.16), frameMat, back, -7, 0.9, -RD / 2);
mesh(box(10, 0.08, 0.16), frameMat, back, -7, RH - 0.5, -RD / 2);
const glass = new THREE.Mesh(new THREE.PlaneGeometry(10, RH - 1.4), new THREE.MeshPhysicalMaterial({ color: 0xbfe6f5, transmission: 0.0, transparent: true, opacity: 0.18, roughness: 0.05 }));
glass.position.set(-7, 0.9 + (RH - 1.4) / 2, -RD / 2 + 0.02);
scene.add(glass);
// dinding kiri
const left = mesh(box(0.2, RH, RD), wallMat, scene, -RW / 2, RH / 2, 0);
// alas dinding
mesh(box(RW, 0.12, 0.04), mat(0x5a4632), scene, 0, 0.06, -RD / 2 + 0.12, false);
mesh(box(0.04, 0.12, RD), mat(0x5a4632), scene, -RW / 2 + 0.12, 0.06, 0, false);
// dinding kanan rendah (setengah) agar kantor tetap terlihat
mesh(box(0.2, 1.1, RD), wallMat, scene, RW / 2, 0.55, 0);

// pemandangan luar: langit, landasan, terminal, pesawat
const sky = mesh(new THREE.PlaneGeometry(60, 22), new THREE.MeshBasicMaterial({ map: canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6cc3ec'); gr.addColorStop(0.7, '#cdeefa'); gr.addColorStop(1, '#f3fbff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), fog: false }), scene, -7, 6, -30, false);
const apron = mesh(new THREE.PlaneGeometry(60, 21), mat(0x7c8a8f, { roughness: 0.95 }), scene, -7, -0.02, -19.6, false);
apron.rotation.x = -Math.PI / 2;
const runwayTex = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#4b5559'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let x = 0; x < w; x += 40) g.fillRect(x, h / 2 - 2, 22, 4); g.fillRect(0, 4, w, 3); g.fillRect(0, h - 7, w, 3); });
const runway = mesh(new THREE.PlaneGeometry(60, 3.5), new THREE.MeshStandardMaterial({ map: runwayTex }), scene, -7, 0.0, -22, false);
runway.rotation.x = -Math.PI / 2;
const term = new THREE.Group(); scene.add(term); term.position.set(-12, 0, -27);
mesh(box(14, 2.4, 3), mat(0xdfe7ea), term, 0, 1.2, 0, false);
mesh(new THREE.CylinderGeometry(7.2, 7.2, 14, 24, 1, false, 0, Math.PI), mat(0xa9c7d2, { metalness: 0.3 }), term, 0, 2.4, 0, false).rotation.z = Math.PI / 2;
mesh(box(0.8, 4.5, 0.8), mat(0xe6ecef), term, 9, 2.25, 0, false);
mesh(box(1.8, 0.9, 1.8), mat(0x2d3b40), term, 9, 4.8, 0, false);
function makePlane() {
  const p = new THREE.Group();
  const white = mat(0xffffff, { roughness: 0.4 });
  mesh(cap(0.38, 4.2), white, p, 0, 0, 0, false).rotation.z = Math.PI / 2;
  mesh(box(1.1, 0.06, 5.0), white, p, 0.1, -0.05, 0, false);
  mesh(box(0.7, 1.1, 0.08), mat(0x0e8f98), p, -2.2, 0.6, 0, false);
  mesh(box(0.6, 0.05, 1.8), white, p, -2.25, 0.15, 0, false);
  mesh(box(3.4, 0.08, 0.02), mat(0x0e8f98), p, 0.2, 0.05, 0.38, false);
  [-1.2, 1.2].forEach((z) => mesh(cyl(0.16, 0.16, 0.7, 12), mat(0xbac4c8), p, 0.5, -0.32, z, false).rotation.z = Math.PI / 2);
  return p;
}
const plane = makePlane(); scene.add(plane);
let planeT = 0;

// papan jadwal & papan nama di dinding belakang
const DAYS = [['SEN', 'Rekap minggu'], ['SEL', 'Cerita trip'], ['RAB', 'Tips driver'], ['KAM', 'Charging & antrean'], ['JUM', 'Cerita penumpang']];
const wib = new Date(Date.now() + 7 * 3600e3).getUTCDay();
const boardTex = canvasTex(1024, 300, (g, w, h) => {
  g.fillStyle = '#06262d'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ffce00'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#ffce00'; g.font = 'bold 40px system-ui,sans-serif'; g.textAlign = 'center';
  g.fillText('PAPAN JADWAL POSTING', w / 2, 58);
  DAYS.forEach((d, i) => {
    const x = 28 + i * 196;
    g.fillStyle = (wib === i + 1) ? '#0e8f98' : '#0b3b44';
    g.fillRect(x, 86, 184, 180);
    g.fillStyle = '#fff'; g.font = 'bold 52px system-ui,sans-serif'; g.fillText(d[0], x + 92, 160);
    g.fillStyle = '#bfe9ee'; g.font = '24px system-ui,sans-serif'; g.fillText(d[1], x + 92, 212);
  });
});
mesh(new THREE.PlaneGeometry(5.4, 1.58), new THREE.MeshBasicMaterial({ map: boardTex }), scene, 4.4, 2.5, -RD / 2 + 0.12, false);
const signTex = canvasTex(512, 180, (g, w, h) => {
  g.fillStyle = '#0b4a55'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffce00'; g.font = 'bold 64px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('TAKSI LANGIT', w / 2, 82);
  g.fillStyle = '#bfe9ee'; g.font = '28px system-ui,sans-serif'; g.fillText('Pos Pengendapan Agen AI', w / 2, 128); g.fillText('Minggu: libur posting', w / 2, 164);
});
mesh(new THREE.PlaneGeometry(2.8, 1.0), new THREE.MeshBasicMaterial({ map: signTex }), scene, 10.4, 2.6, -RD / 2 + 0.12, false);

// jam dinding (waktu WIB sungguhan)
const clock = new THREE.Group(); scene.add(clock);
clock.position.set(-RW / 2 + 0.14, 2.7, -3); clock.rotation.y = Math.PI / 2;
mesh(cyl(0.42, 0.42, 0.06, 32), mat(0xffffff), clock, 0, 0, 0, false).rotation.x = Math.PI / 2;
mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 32), mat(0x2d3b40), clock, 0, 0, 0.02, false);
for (let i = 0; i < 12; i++) { const t = mesh(box(0.03, 0.08, 0.02), mat(0x2d3b40), clock, Math.sin(i / 12 * Math.PI * 2) * 0.33, Math.cos(i / 12 * Math.PI * 2) * 0.33, 0.04, false); t.rotation.z = -i / 12 * Math.PI * 2; }
const hHand = new THREE.Group(); clock.add(hHand); mesh(box(0.04, 0.2, 0.02), mat(0x111111), hHand, 0, 0.1, 0.05, false);
const mHand = new THREE.Group(); clock.add(mHand); mesh(box(0.03, 0.3, 0.02), mat(0x111111), mHand, 0, 0.15, 0.06, false);

// tanaman
function plant(x, z, s = 1) {
  const p = new THREE.Group(); scene.add(p); p.position.set(x, 0, z); p.scale.setScalar(s);
  mesh(cyl(0.28, 0.22, 0.5, 20), mat(0xd8d2c4), p, 0, 0.25, 0);
  mesh(cyl(0.26, 0.26, 0.04, 20), mat(0x4a3424), p, 0, 0.49, 0);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, r = 0.12 + (i % 3) * 0.06;
    const leaf = mesh(new THREE.SphereGeometry(0.18, 10, 8), mat(i % 2 ? 0x2f8a4a : 0x3fa55c), p, Math.cos(a) * r, 0.75 + (i % 3) * 0.22, Math.sin(a) * r);
    leaf.scale.set(0.6, 1.5, 0.6); leaf.rotation.z = Math.cos(a) * 0.5; leaf.rotation.x = Math.sin(a) * 0.5;
  }
}
plant(-12.2, -8.2, 1.3); plant(12.2, -8.2, 1.3); plant(-12.2, 8.2, 1.1); plant(-0.2, -8.2, 1.0); plant(12.2, 2.6, 0.9);

// pojok pantry: meja, dispenser air, mesin kopi
const pantry = new THREE.Group(); scene.add(pantry); pantry.position.set(-RW / 2 + 0.6, 0, 3.4);
mesh(box(0.9, 0.9, 2.4), mat(0xf1f1ee), pantry, 0, 0.45, 0);
mesh(box(1.0, 0.06, 2.5), mat(0x3b3b3b, { roughness: 0.3 }), pantry, 0, 0.93, 0);
mesh(box(0.35, 0.45, 0.35), mat(0x222222, { metalness: 0.4 }), pantry, 0, 1.18, -0.6);
mesh(cyl(0.05, 0.05, 0.12), mat(0xffffff), pantry, 0.12, 1.02, -0.6);
[0.2, 0.45].forEach((z) => mesh(cyl(0.05, 0.04, 0.1), mat(0xffce00), pantry, 0.1, 1.01, z));
const cooler = new THREE.Group(); scene.add(cooler); cooler.position.set(-RW / 2 + 0.55, 0, 5.4);
mesh(box(0.45, 1.0, 0.45), mat(0xeaeaea), cooler, 0, 0.5, 0);
mesh(cyl(0.2, 0.2, 0.55, 20), new THREE.MeshPhysicalMaterial({ color: 0x7cc8f0, transparent: true, opacity: 0.6, roughness: 0.05 }), cooler, 0, 1.3, 0);
// rak buku di dinding kiri
const shelf = new THREE.Group(); scene.add(shelf); shelf.position.set(-RW / 2 + 0.3, 0, -1.2);
mesh(box(0.4, 2.0, 1.8), mat(0x8a6a4a), shelf, 0, 1.0, 0);
for (let r = 0; r < 4; r++) for (let b = 0; b < 7; b++) {
  const col = [0x0e8f98, 0xffce00, 0xc94a3a, 0x3a6fc9, 0xffffff, 0x1f9e5a][(r * 7 + b) % 6];
  mesh(box(0.28, 0.3 + (b % 3) * 0.05, 0.18), mat(col), shelf, 0.02, 0.35 + r * 0.46, -0.7 + b * 0.22, false);
}

// jalur antrean taksi (aspal + marka)
const LANE_A = -2.2, LANE_B = 3.1, CONNECT_X = 0;
const laneTex = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#3b4448'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let x = 0; x < w; x += 64) g.fillRect(x + 8, h / 2 - 3, 34, 6); g.fillStyle = '#ffce00'; g.fillRect(0, 2, w, 4); g.fillRect(0, h - 6, w, 4); });
laneTex.wrapS = THREE.RepeatWrapping;
function laneStrip(x, z, len, rot) {
  const t = laneTex.clone(); t.needsUpdate = true; t.repeat.set(len / 4, 1);
  const m = mesh(new THREE.PlaneGeometry(len, 1.1), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), scene, x, 0.012, z, false);
  m.rotation.x = -Math.PI / 2; m.rotation.z = rot || 0;
}
laneStrip(0, LANE_A, 24.5);
laneStrip(0, LANE_B, 24.5);
laneStrip(CONNECT_X, (LANE_A + LANE_B) / 2, LANE_B - LANE_A - 1.1, Math.PI / 2);
laneStrip(7.5, (LANE_B + 7.2) / 2, 7.2 - LANE_B - 0.55, Math.PI / 2);

// ---------- perabot ----------
function chair(parent, color) {
  const c = new THREE.Group(); parent.add(c);
  const metal = mat(0x2b2f33, { metalness: 0.6, roughness: 0.35 });
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    const leg = mesh(box(0.05, 0.04, 0.32), metal, c, Math.sin(a) * 0.16, 0.06, Math.cos(a) * 0.16);
    leg.rotation.y = a;
    mesh(sph(0.035, 8), mat(0x111111), c, Math.sin(a) * 0.31, 0.035, Math.cos(a) * 0.31);
  }
  mesh(cyl(0.03, 0.03, 0.35, 10), metal, c, 0, 0.25, 0);
  const seatGroup = new THREE.Group(); seatGroup.position.y = 0.44; c.add(seatGroup);
  const fabric = mat(color, { roughness: 0.95 });
  mesh(box(0.5, 0.08, 0.48), fabric, seatGroup, 0, 0, 0);
  mesh(box(0.06, 0.45, 0.04), metal, seatGroup, 0, 0.26, 0.24);
  mesh(box(0.46, 0.5, 0.07), fabric, seatGroup, 0, 0.55, 0.27).rotation.x = -0.12;
  [-0.27, 0.27].forEach((x) => { mesh(box(0.04, 0.2, 0.04), metal, seatGroup, x, 0.12, 0); mesh(box(0.07, 0.03, 0.28), mat(0x1b1b1b), seatGroup, x, 0.23, -0.02); });
  return { group: c, seat: seatGroup };
}
function monitor(parent, w, h, tex, x = 0, z = 0, rotY = 0) {
  const m = new THREE.Group(); parent.add(m); m.position.set(x, 0, z); m.rotation.y = rotY;
  const dark = mat(0x1d2327, { metalness: 0.4, roughness: 0.35 });
  mesh(box(0.28, 0.02, 0.18), dark, m, 0, 0.01, 0);
  mesh(box(0.05, 0.26, 0.04), dark, m, 0, 0.14, -0.02);
  mesh(box(w + 0.04, h + 0.04, 0.035), dark, m, 0, 0.28 + h / 2, 0);
  const scr = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }), m, 0, 0.28 + h / 2, 0.019, false);
  return scr;
}
function keyboard(parent, x, z) {
  const kb = mesh(box(0.46, 0.025, 0.15), mat(0x2a2f33), parent, x, 0.0125, z);
  const keys = canvasTex(128, 40, (g, w, h) => { g.fillStyle = '#2a2f33'; g.fillRect(0, 0, w, h); g.fillStyle = '#d7dde0'; for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) g.fillRect(3 + k * 9, 3 + r * 9, 7, 7); });
  mesh(new THREE.PlaneGeometry(0.44, 0.13), new THREE.MeshBasicMaterial({ map: keys }), parent, x, 0.027, z, false).rotation.x = -Math.PI / 2;
  mesh(box(0.06, 0.025, 0.1), mat(0xe9ecee), parent, x + 0.34, 0.0125, z);
  return kb;
}
function mug(parent, x, z, color) {
  mesh(cyl(0.045, 0.04, 0.1, 14), mat(color), parent, x, 0.05, z);
  mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), mat(color), parent, x + 0.05, 0.05, z).rotation.y = Math.PI / 2;
}

// ---------- layar beranimasi ----------
const screens = [];
function screenTex(kind, color) {
  const t = canvasTex(256, 160, () => {});
  screens.push({ t, kind, color: hex(color) });
  return t;
}
function drawScreen(s, time, active) {
  const g = s.t.userData.g, w = 256, h = 160;
  g.fillStyle = '#0d1b22'; g.fillRect(0, 0, w, h);
  g.fillStyle = s.color; g.fillRect(0, 0, w, 16);
  g.fillStyle = '#fff'; g.font = 'bold 11px sans-serif'; g.fillText(s.kind.toUpperCase(), 6, 12);
  const k = s.kind;
  if (k === 'berita') {
    g.fillStyle = '#ffce00'; g.beginPath(); g.arc(40, 52, 18, 0, 7); g.fill();
    g.fillStyle = '#9fdcf0'; g.beginPath(); g.ellipse(58, 62, 26, 13, 0, 0, 7); g.fill();
    g.strokeStyle = '#5aa9e6'; for (let i = 0; i < 6; i++) { const y = 80 + ((time * 40 + i * 9) % 30); g.beginPath(); g.moveTo(30 + i * 10, y); g.lineTo(26 + i * 10, y + 7); g.stroke(); }
    g.fillStyle = '#e05050'; g.fillRect(110, 34, 130, 10);
    g.fillStyle = '#c9d6db'; for (let i = 0; i < 6; i++) g.fillRect(110, 52 + i * 15, 60 + ((i * 37 + Math.floor(time * 2)) % 70), 7);
  } else if (k === 'naskah' || k === 'komunitas' || k === 'daftar' || k === 'kerjasama') {
    const lines = Math.floor((time * (active ? 4 : 1.2)) % 9) + 1;
    for (let i = 0; i < 9; i++) { g.fillStyle = i < lines ? '#dfe9ec' : '#25363d'; g.fillRect(12, 26 + i * 14, i === lines - 1 ? 60 + (time * 60 % 140) : 120 + (i * 29 % 100), 7); }
    if (k === 'komunitas') { g.fillStyle = '#c94a3a'; g.beginPath(); g.arc(225, 40, 14, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 13px sans-serif'; g.fillText(String(3 + Math.floor(time) % 7), 220, 45); }
    if (k === 'daftar') { for (let i = 0; i < 4; i++) { g.fillStyle = (i + Math.floor(time / 2)) % 3 ? '#1f9e5a' : '#ffce00'; g.fillRect(200, 30 + i * 28, 40, 18); } }
    if (k === 'kerjasama') { g.strokeStyle = '#ffce00'; g.lineWidth = 3; g.strokeRect(180, 30, 62, 90); }
  } else if (k === 'editor') {
    g.fillStyle = '#22343c'; g.fillRect(10, 24, 236, 74);
    g.fillStyle = '#37d0d8'; g.fillRect(100, 28, 56, 66);
    const tl = [['#d65c8a', 0, 90], ['#8a5cd6', 95, 60], ['#ffce00', 30, 140], ['#3a6fc9', 160, 80]];
    tl.forEach((c, i) => { g.fillStyle = c[0]; g.fillRect(10 + c[1], 108 + i * 12, c[2], 9); });
    g.fillStyle = '#fff'; g.fillRect(10 + ((time * 50) % 236), 104, 2, 52);
  } else if (k === 'desain') {
    g.fillStyle = '#37d0d8'; g.fillRect(14, 26, 104, 124);
    g.fillStyle = '#ffce00'; g.fillRect(14, 120, 104, 30);
    g.fillStyle = '#0b4a55'; g.beginPath(); g.ellipse(66, 78, 30, 16, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.fillText('VFe34', 46, 140);
    ['#0e8f98', '#ffce00', '#ffffff', '#1b1b1b', '#c94a3a'].forEach((c, i) => { g.fillStyle = c; g.fillRect(134 + i * 22, 30, 18, 18); });
    g.strokeStyle = '#ffce00'; g.lineWidth = 2; g.beginPath(); g.arc(180 + Math.sin(time * 2) * 30, 100 + Math.cos(time * 3) * 20, 8, 0, 7); g.stroke();
  } else if (k === 'performa') {
    const vals = [40, 62, 51, 80, 70, 96];
    vals.forEach((v, i) => { const hh = v * (0.6 + 0.4 * Math.abs(Math.sin(time * 0.8 + i))); g.fillStyle = i === 5 ? '#ffce00' : '#37d0d8'; g.fillRect(18 + i * 38, 150 - hh, 26, hh); });
  } else if (k === 'smm') {
    DAYS.forEach((d, i) => { g.fillStyle = wib === i + 1 ? '#0e8f98' : '#1d3a44'; g.fillRect(8 + i * 49, 26, 45, 58); g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.fillText(d[0], 18 + i * 49, 46); });
    ['TikTok', 'IG', 'FB', 'YT'].forEach((p, i) => { g.fillStyle = ['#111', '#c13584', '#1877f2', '#e62117'][i]; g.fillRect(8 + i * 61, 96, 56, 22); g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.fillText(p, 16 + i * 61, 111); });
    g.fillStyle = '#ffce00'; g.fillRect(8, 128, ((time * 30) % 240), 8);
  }
  if (active) { g.strokeStyle = '#ffce00'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); }
  s.t.needsUpdate = true;
}

// ---------- karakter robot ----------
function robot(parent, color) {
  const r = new THREE.Group(); parent.add(r);
  const body = mat(color, { roughness: 0.45, metalness: 0.15 });
  const white = mat(0xf4fbfc, { roughness: 0.35 });
  const dark = mat(0x16242a, { roughness: 0.3, metalness: 0.3 });
  // kaki duduk
  [-0.1, 0.1].forEach((x) => {
    mesh(cap(0.065, 0.3), white, r, x, 0.52, -0.16).rotation.x = Math.PI / 2;
    mesh(cap(0.06, 0.32), white, r, x, 0.28, -0.34);
    mesh(box(0.11, 0.06, 0.18), dark, r, x, 0.05, -0.4);
  });
  const torso = new THREE.Group(); torso.position.y = 0.62; r.add(torso);
  mesh(cap(0.2, 0.28), body, torso, 0, 0.26, 0);
  mesh(box(0.2, 0.12, 0.02), white, torso, 0, 0.3, -0.2);
  const chestLight = mesh(sph(0.03, 8), new THREE.MeshStandardMaterial({ color: 0xffce00, emissive: 0xffce00, emissiveIntensity: 0.6 }), torso, 0, 0.3, -0.215, false);
  const head = new THREE.Group(); head.position.y = 0.72; torso.add(head);
  mesh(cyl(0.05, 0.06, 0.08, 12), dark, head, 0, -0.04, 0);
  const skull = mesh(sph(0.2, 20), white, head, 0, 0.16, 0); skull.scale.set(1.15, 0.95, 1);
  const visor = mesh(sph(0.165, 20), dark, head, 0, 0.16, -0.06); visor.scale.set(1.1, 0.7, 0.9);
  const eyeMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.2 });
  const eyes = [-0.07, 0.07].map((x) => { const e = mesh(sph(0.03, 10), eyeMat, head, x, 0.17, -0.19, false); e.scale.set(1, 1.3, 0.5); return e; });
  mesh(cyl(0.012, 0.012, 0.14, 6), dark, head, 0.05, 0.4, 0);
  mesh(sph(0.035, 10), new THREE.MeshStandardMaterial({ color: 0xffce00, emissive: 0xffaa00, emissiveIntensity: 0.8 }), head, 0.05, 0.48, 0, false);
  [-1, 1].forEach((sx) => mesh(cyl(0.05, 0.05, 0.05, 12), body, head, sx * 0.23, 0.16, 0, false).rotation.z = Math.PI / 2);
  // lengan
  const arms = [-1, 1].map((sx) => {
    const sh = new THREE.Group(); sh.position.set(sx * 0.26, 0.42, 0); torso.add(sh);
    mesh(sph(0.07, 10), body, sh);
    const up = mesh(cap(0.05, 0.2), white, sh, 0, -0.14, -0.02);
    const elbow = new THREE.Group(); elbow.position.set(0, -0.27, -0.04); sh.add(elbow);
    mesh(cap(0.045, 0.2), white, elbow, 0, 0, -0.13).rotation.x = Math.PI / 2;
    const hand = mesh(sph(0.055, 10), body, elbow, 0, 0, -0.27);
    sh.rotation.x = 0.45; sh.rotation.z = sx * 0.12;
    return { sh, elbow, hand, sx };
  });
  return { r, torso, head, eyes, arms, chestLight, eyeMat };
}

function megaFigure(parent) {
  const m = new THREE.Group(); parent.add(m);
  const batik = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#0e8f98'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const cx = x * 32 + (y % 2) * 16 + 8, cy = y * 32 + 16;
      g.fillStyle = 'rgba(191,238,233,.85)';
      for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(cx + Math.cos(k * Math.PI / 2) * 6, cy + Math.sin(k * Math.PI / 2) * 6, 5, 3, k * Math.PI / 2, 0, 7); g.fill(); }
      g.fillStyle = '#0b4a55'; g.beginPath(); g.arc(cx, cy, 2.5, 0, 7); g.fill();
    }
  });
  batik.wrapS = batik.wrapT = THREE.RepeatWrapping; batik.repeat.set(1.5, 1.5);
  const shirt = new THREE.MeshStandardMaterial({ map: batik, roughness: 0.8 });
  const skin = mat(0xb9805a, { roughness: 0.6 });
  const black = mat(0x18191b, { roughness: 0.8 });
  // kaki & celana hitam
  [-0.11, 0.11].forEach((x) => { mesh(cap(0.08, 0.62), black, m, x, 0.42, 0); mesh(box(0.14, 0.08, 0.26), mat(0x0c0c0c), m, x, 0.04, -0.05); });
  mesh(box(0.42, 0.08, 0.26), mat(0x2b2b2b), m, 0, 0.82, 0);
  const torso = new THREE.Group(); torso.position.y = 0.86; m.add(torso);
  mesh(cap(0.22, 0.36), shirt, torso, 0, 0.3, 0).scale.set(1.05, 1, 0.75);
  mesh(box(0.12, 0.08, 0.02), mat(0xffffff), torso, 0, 0.66, -0.17);
  const arms = [-1, 1].map((sx) => {
    const sh = new THREE.Group(); sh.position.set(sx * 0.27, 0.6, 0); torso.add(sh);
    mesh(cap(0.075, 0.16), shirt, sh, 0, -0.1, 0);
    mesh(cyl(0.08, 0.08, 0.03, 12), mat(0xffce00), sh, 0, -0.22, 0);
    mesh(cyl(0.08, 0.08, 0.02, 12), mat(0xffffff), sh, 0, -0.245, 0);
    const el = new THREE.Group(); el.position.y = -0.27; sh.add(el);
    mesh(cap(0.055, 0.2), skin, el, 0, -0.13, 0);
    const hand = mesh(sph(0.065, 10), skin, el, 0, -0.29, 0);
    sh.rotation.z = sx * 0.08;
    return { sh, el, hand };
  });
  const head = new THREE.Group(); head.position.y = 0.82; torso.add(head);
  mesh(cyl(0.07, 0.08, 0.1, 12), skin, head, 0, -0.05, 0);
  mesh(sph(0.17, 20), skin, head, 0, 0.13, 0).scale.set(0.95, 1.08, 1);
  const hair = mesh(new THREE.SphereGeometry(0.178, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.1), mat(0x111111), head, 0, 0.16, 0.01);
  hair.scale.set(1, 1.05, 1.05);
  [-0.06, 0.06].forEach((x) => mesh(sph(0.018, 8), mat(0x111111), head, x, 0.15, -0.155, false));
  mesh(box(0.07, 0.012, 0.01), mat(0x7a3d2a), head, 0, 0.07, -0.165, false);
  [-1, 1].forEach((sx) => mesh(sph(0.035, 8), skin, head, sx * 0.165, 0.13, 0, false));
  return { m, torso, head, arms };
}

// ---------- meja agen ----------
const deskObjs = {};
const pickables = [];
AGENTS.forEach((a) => {
  const g = new THREE.Group(); g.position.set(a.x, 0, a.z); scene.add(g); g.userData.id = a.id;
  const wood = mat(0xd9bf96, { roughness: 0.6 });
  const legs = mat(0x30363a, { metalness: 0.6, roughness: 0.35 });
  const top = new THREE.Group(); top.position.y = 0.74; g.add(top);
  const dw = a.id === 'smm' ? 2.6 : 1.9;
  mesh(box(dw, 0.05, 0.9), wood, top, 0, 0, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => mesh(box(0.05, 0.74, 0.05), legs, g, sx * (dw / 2 - 0.08), 0.37, sz * 0.38));
  mesh(box(0.42, 0.6, 0.8), mat(0xe6e9ea), g, dw / 2 - 0.3, 0.32, 0);
  for (let i = 0; i < 3; i++) mesh(box(0.25, 0.02, 0.02), legs, g, dw / 2 - 0.3, 0.18 + i * 0.18, 0.41, false);
  // sekat & papan nama
  const part = mat(a.c, { roughness: 0.95 });
  mesh(box(dw, 0.55, 0.05), part, g, 0, 1.05, -0.47);
  const plate = canvasTex(512, 96, (gg, w, h) => { gg.fillStyle = '#ffffff'; gg.fillRect(0, 0, w, h); gg.fillStyle = hex(a.c); gg.fillRect(0, 0, 14, h); gg.fillStyle = '#0b2a36'; gg.font = 'bold 44px system-ui,sans-serif'; gg.fillText(a.n, 30, 62); });
  mesh(new THREE.PlaneGeometry(1.5, 0.28), new THREE.MeshBasicMaterial({ map: plate }), g, 0, 1.18, -0.497, false).rotation.y = Math.PI;
  // komputer
  const st = screenTex(a.id, a.c);
  const screensHere = [];
  if (a.id === 'editor') { screensHere.push(monitor(top, 0.62, 0.36, st, -0.36, -0.2, 0.15)); screensHere.push(monitor(top, 0.62, 0.36, st, 0.36, -0.2, -0.15)); }
  else if (a.id === 'smm') { screensHere.push(monitor(top, 1.0, 0.56, st, 0, -0.22, 0)); }
  else screensHere.push(monitor(top, 0.64, 0.38, st, 0, -0.22, 0));
  keyboard(top, 0, 0.17);
  mug(top, -dw / 2 + 0.2, 0.15, [0xffce00, 0xffffff, 0x0e8f98][AGENTS.indexOf(a) % 3]);
  // properti khas
  if (a.id === 'naskah') {
    const arm = new THREE.Group(); arm.position.set(0.6, 0.02, -0.1); top.add(arm);
    mesh(cyl(0.02, 0.02, 0.45, 8), legs, arm, 0, 0.22, 0);
    mesh(box(0.02, 0.02, 0.35), legs, arm, 0, 0.44, 0.17);
    mesh(cap(0.05, 0.1), mat(0x8a5cd6), arm, 0, 0.4, 0.35);
    const hp = mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 16, Math.PI), mat(0x222222), top, -0.55, 0.1, 0.0); hp.rotation.x = -Math.PI / 2;
  } else if (a.id === 'berita') {
    mesh(new THREE.PlaneGeometry(0.5, 0.36), new THREE.MeshBasicMaterial({ color: 0xffffff }), top, 0.6, 0.02, 0.1, false).rotation.x = -Math.PI / 2;
    mesh(box(0.3, 0.02, 0.22), mat(0xe05050), top, 0.6, 0.035, 0.1);
  } else if (a.id === 'desain') {
    mesh(box(0.42, 0.02, 0.3), mat(0x1b1b1b), top, 0.55, 0.02, 0.15);
    mesh(cyl(0.008, 0.008, 0.18, 6), mat(0xffffff), top, 0.62, 0.04, 0.12).rotation.z = Math.PI / 2.4;
    [['VFe34', 0x37d0d8, -0.6], ['VF5', 0xffce00, 0.6]].forEach(([t, c, x]) => {
      const tex = canvasTex(160, 220, (gg, w, h) => { gg.fillStyle = hex(c); gg.fillRect(0, 0, w, h); gg.fillStyle = '#0b4a55'; gg.beginPath(); gg.ellipse(80, 110, 60, 30, 0, 0, 7); gg.fill(); gg.fillStyle = '#06262d'; gg.font = 'bold 30px sans-serif'; gg.textAlign = 'center'; gg.fillText(t, 80, 190); });
      mesh(new THREE.PlaneGeometry(0.36, 0.5), new THREE.MeshBasicMaterial({ map: tex }), g, x, 1.65, -0.47, false).rotation.y = Math.PI;
    });
  } else if (a.id === 'daftar') {
    const sign = canvasTex(256, 80, (gg, w, h) => { gg.fillStyle = '#1f9e5a'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#fff'; gg.font = 'bold 48px sans-serif'; gg.textAlign = 'center'; gg.fillText('LOKET', w / 2, 58); });
    mesh(new THREE.PlaneGeometry(0.8, 0.25), new THREE.MeshBasicMaterial({ map: sign }), g, 0, 1.55, -0.47, false).rotation.y = Math.PI;
    for (let i = 0; i < 5; i++) mesh(box(0.3, 0.01, 0.4), mat(0xffffff), top, 0.6, 0.03 + i * 0.012, 0.08);
  } else if (a.id === 'komunitas') {
    const cork = canvasTex(256, 160, (gg, w, h) => { gg.fillStyle = '#c9a06a'; gg.fillRect(0, 0, w, h); ['#ffce00', '#9fdcf0', '#f5b3c0', '#bff0c2'].forEach((c, i) => { gg.fillStyle = c; for (let j = 0; j < 3; j++) gg.fillRect(12 + i * 60, 14 + j * 46, 44, 38); }); });
    mesh(new THREE.PlaneGeometry(1.1, 0.68), new THREE.MeshBasicMaterial({ map: cork }), g, 0, 1.75, -0.47, false).rotation.y = Math.PI;
  } else if (a.id === 'performa') {
    mesh(box(0.5, 0.02, 0.35), mat(0xffffff), top, 0.58, 0.02, 0.12);
    [0.05, 0.1, 0.08, 0.14].forEach((h, i) => mesh(box(0.05, h, 0.05), mat(0x37d0d8), top, 0.45 + i * 0.09, 0.03 + h / 2, 0.1));
  } else if (a.id === 'kerjasama') {
    const meet = new THREE.Group(); meet.position.set(1.9, 0, 1.4); g.add(meet);
    mesh(cyl(0.6, 0.6, 0.04, 28), mat(0xb48a4a), meet, 0, 0.72, 0);
    mesh(cyl(0.05, 0.25, 0.7, 12), legs, meet, 0, 0.35, 0);
    [0, Math.PI].forEach((r) => { const ch = chair(meet, 0x6b5a3a); ch.group.position.set(Math.sin(r) * 0.95, 0, Math.cos(r) * 0.95); ch.group.rotation.y = r; });
    const brand = canvasTex(256, 80, (gg, w, h) => { gg.fillStyle = '#a2781a'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#fff'; gg.font = 'bold 40px sans-serif'; gg.textAlign = 'center'; gg.fillText('BRAND', w / 2, 54); });
    mesh(new THREE.PlaneGeometry(0.8, 0.25), new THREE.MeshBasicMaterial({ map: brand }), g, 0, 1.55, -0.47, false).rotation.y = Math.PI;
  } else if (a.id === 'smm') {
    const sign = canvasTex(256, 80, (gg, w, h) => { gg.fillStyle = '#06262d'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#ffce00'; gg.font = 'bold 42px sans-serif'; gg.textAlign = 'center'; gg.fillText('DISPATCH', w / 2, 54); });
    mesh(new THREE.PlaneGeometry(1.0, 0.3), new THREE.MeshBasicMaterial({ map: sign }), g, 0, 1.58, -0.47, false).rotation.y = Math.PI;
    mesh(box(0.12, 0.2, 0.12), mat(0x1b1b1b), top, -0.8, 0.1, -0.15);
  }
  // lampu sorot meja aktif
  const glow = mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshBasicMaterial({ color: a.c, transparent: true, opacity: 0, depthWrite: false }), g, 0, 0.02, 0.4, false);
  glow.rotation.x = -Math.PI / 2;
  const lamp = new THREE.PointLight(a.c, 0, 4.5, 1.5); lamp.position.set(0, 2.1, 0.4); g.add(lamp);
  // kursi + robot duduk menghadap layar (arah -z)
  const ch = chair(g, 0x2c3e46);
  ch.group.position.set(0, 0, 0.9); ch.group.rotation.y = 0;
  const bot = robot(ch.group, a.c);
  bot.r.position.set(0, 0, 0.02);
  bot.r.rotation.y = 0;
  bot.r.scale.setScalar(1.08);
  deskObjs[a.id] = { a, g, glow, lamp, chair: ch, bot, screensHere, phase: Math.random() * 6 };
  pickables.push(g);
});

// gerbang persetujuan Mega
const megaArea = new THREE.Group(); megaArea.position.set(-1.6, 0, 5.2); scene.add(megaArea);
mesh(box(1.4, 1.0, 0.5), mat(0xffce00, { roughness: 0.5 }), megaArea, 0, 0.5, 0.55);
mesh(box(1.5, 0.05, 0.6), mat(0x2d3b40), megaArea, 0, 1.02, 0.55);
const okTex = canvasTex(256, 80, (g, w, h) => { g.fillStyle = '#06262d'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffce00'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('PERSETUJUAN', w / 2, 52); });
mesh(new THREE.PlaneGeometry(1.2, 0.36), new THREE.MeshBasicMaterial({ map: okTex }), megaArea, 0, 0.55, 0.81, false);
const stampLight = new THREE.PointLight(0xffce00, 0, 4, 1.5); stampLight.position.set(0, 2, 0); megaArea.add(stampLight);
const mega = megaFigure(megaArea);
mega.m.position.set(0, 0, 0); mega.m.rotation.y = Math.PI; // menghadap kamera

// gerbang keberangkatan platform
const PLAT = [['TikTok', 0x111111, 0xff2d6f], ['Instagram', 0xc13584, 0xffd36e], ['Facebook', 0x1877f2, 0xffffff], ['YouTube', 0xe62117, 0xffffff]];
const gates = PLAT.map((p, i) => {
  const gg = new THREE.Group(); gg.position.set(4.6 + i * 2.1, 0, 7.6); scene.add(gg);
  mesh(box(0.15, 2.4, 0.3), mat(0x2d3b40, { metalness: 0.5 }), gg, -0.8, 1.2, 0);
  mesh(box(0.15, 2.4, 0.3), mat(0x2d3b40, { metalness: 0.5 }), gg, 0.8, 1.2, 0);
  const lbl = canvasTex(256, 96, (g, w, h) => { g.fillStyle = hex(p[1]); g.fillRect(0, 0, w, h); g.fillStyle = hex(p[2]); g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText(p[0], w / 2, 62); });
  const sign = mesh(box(1.75, 0.6, 0.3), [mat(p[1]), mat(p[1]), mat(p[1]), mat(p[1]), new THREE.MeshBasicMaterial({ map: lbl }), new THREE.MeshBasicMaterial({ map: lbl })], gg, 0, 2.55, 0);
  const light = new THREE.PointLight(p[1] === 0x111111 ? 0xff2d6f : p[1], 0, 5, 1.5); light.position.set(0, 1.6, -0.6); gg.add(light);
  return { gg, light };
});

// ---------- taksi kartu tugas ----------
const taxi = new THREE.Group(); scene.add(taxi);
const taxiBody = new THREE.Group(); taxi.add(taxiBody); taxiBody.scale.setScalar(0.9);
mesh(box(1.1, 0.3, 0.55), mat(0x37d0d8, { roughness: 0.35, metalness: 0.2 }), taxiBody, 0, 0.3, 0);
mesh(box(0.62, 0.24, 0.5), new THREE.MeshStandardMaterial({ color: 0x0b2a36, roughness: 0.1, metalness: 0.4 }), taxiBody, -0.05, 0.56, 0);
mesh(box(1.12, 0.04, 0.57), mat(0xffce00), taxiBody, 0, 0.36, 0);
const roofTex = canvasTex(128, 48, (g, w, h) => { g.fillStyle = '#ffce00'; g.fillRect(0, 0, w, h); g.fillStyle = '#06262d'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText('TUGAS', w / 2, 33); });
mesh(box(0.34, 0.12, 0.2), [mat(0xffce00), mat(0xffce00), mat(0xffce00), mat(0xffce00), new THREE.MeshBasicMaterial({ map: roofTex }), new THREE.MeshBasicMaterial({ map: roofTex })], taxiBody, -0.05, 0.74, 0).rotation.y = Math.PI / 2;
[[0.36, 0.28], [-0.36, 0.28], [0.36, -0.28], [-0.36, -0.28]].forEach(([x, z]) => mesh(cyl(0.12, 0.12, 0.08, 14), mat(0x111111), taxiBody, x, 0.12, z).rotation.x = Math.PI / 2);
[0.13, -0.13].forEach((z) => mesh(box(0.02, 0.06, 0.1), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2b0, emissiveIntensity: 1 }), taxiBody, 0.56, 0.32, z, false));
taxi.position.set(-8, 0, LANE_B);

// ---------- label HTML ----------
const tags = {};
function addTag(id, text, cls) { const d = document.createElement('div'); d.className = 'tag' + (cls ? ' ' + cls : ''); d.textContent = text; stage.appendChild(d); tags[id] = d; return d; }
AGENTS.forEach((a) => addTag(a.id, a.n));
addTag('mega', 'Mega · Persetujuan', 'mega');
const taxiTag = addTag('taxi', 'Rencana', 'on');
const tmpV = new THREE.Vector3();
function placeTag(el, obj, yOff) {
  obj.getWorldPosition(tmpV); tmpV.y += yOff; tmpV.project(camera);
  const vis = tmpV.z < 1;
  const x = (tmpV.x * 0.5 + 0.5) * stage.clientWidth, y = (-tmpV.y * 0.5 + 0.5) * stage.clientHeight;
  el.style.display = vis ? '' : 'none';
  el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
}

// ---------- alur kerja ----------
const FLOW = [
  { who: ['smm'], at: [-8, LANE_B], label: 'Rencana', msg: 'Social Media Manager membagi tugas hari ini sesuai papan jadwal.' },
  { who: ['berita'], at: [-9, LANE_A], label: '3 poin', msg: 'Analis Berita mengirim tiga poin: cuaca, macet, dan kabar bandara.' },
  { who: ['naskah'], at: [-3, LANE_A], label: 'Naskah', msg: 'Penulis Naskah menyiapkan voice over, teks layar, dan caption.' },
  { who: [], at: [-1.6, LANE_B], label: 'Suara', msg: 'Mega membuat suara di ElevenLabs dari naskah.', mega: 'nod' },
  { who: ['editor'], at: [3, LANE_A], label: 'Video', msg: 'Editor Video menggabungkan animasi, suara, musik, dan subtitle.' },
  { who: ['desain'], at: [9, LANE_A], label: 'Sampul', msg: 'Desainer membuat thumbnail dan sampul tiap platform.' },
  { who: ['smm'], at: [-8, LANE_B], label: 'Cek', msg: 'Social Media Manager mengecek checklist sebelum posting.' },
  { who: [], at: [-1.6, LANE_B], label: 'Setuju', msg: 'Mega menyetujui konten di meja persetujuan.', mega: 'ok' },
  { who: [], at: [7.5, 7.2], label: 'Berangkat', msg: 'Konten berangkat ke TikTok, Instagram, Facebook, dan YouTube.', gates: true },
  { who: ['daftar', 'komunitas'], at: [-6, LANE_B], label: 'Sampingan', msg: 'Sementara itu Admin Pendaftaran memeriksa pendaftar baru dan Pengelola Komunitas membalas komentar.' },
  { who: ['performa', 'kerjasama'], at: [6, LANE_B], label: 'Senin', msg: 'Tiap Senin Analis Performa membaca angka minggu lalu; Agen Kerja Sama menjaga slot endorse.' }
];
let step = -1, playing = true, stepTimer = 0, route = [], megaAct = null, megaT = 0, gatesOn = false;
const laneOf = (z) => (Math.abs(z - LANE_A) < 0.01 ? 'A' : Math.abs(z - LANE_B) < 0.01 ? 'B' : 'X');
function buildRoute(to) {
  const p = [taxi.position.x, taxi.position.z];
  const pts = [];
  if (laneOf(p[1]) === 'X') { pts.push([p[0], LANE_B]); p[1] = LANE_B; }
  if (laneOf(to[1]) === 'X') { // gerbang: lewat jalur B lalu belok
    if (Math.abs(p[1] - LANE_B) > 0.01) { pts.push([CONNECT_X, p[1]], [CONNECT_X, LANE_B]); }
    pts.push([to[0], LANE_B], to);
  } else if (Math.abs(p[1] - to[1]) > 0.01) {
    pts.push([CONNECT_X, p[1]], [CONNECT_X, to[1]], to);
  } else pts.push(to);
  return pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
}
function next() {
  step = (step + 1) % FLOW.length;
  const s = FLOW[step];
  if (step === 0 && laneOf(taxi.position.z) === 'X') taxi.position.set(-8, 0, LANE_B); // muncul lagi di jalur
  route = buildRoute(s.at);
  if (reduce) { const last = route[route.length - 1]; taxi.position.copy(last); route = []; }
  Object.values(deskObjs).forEach((d) => { d.active = s.who.includes(d.a.id); tags[d.a.id].classList.toggle('on', d.active); });
  megaAct = s.mega || null; megaT = 0;
  gatesOn = !!s.gates;
  taxiTag.textContent = s.label;
  statusEl.textContent = `${step + 1}/${FLOW.length} · ${s.msg}`;
  stepTimer = 0;
}

// ---------- interaksi ----------
const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(pickables, true)[0];
  if (!hit) return;
  let o = hit.object; while (o && !o.userData.id) o = o.parent;
  if (o) { show(o.userData.id); focusOn(o.userData.id); }
});
let camAnim = null;
function focusOn(id) {
  const d = deskObjs[id]; if (!d) return;
  const tgt = new THREE.Vector3(d.a.x, 0.9, d.a.z);
  const pos = new THREE.Vector3(d.a.x + 2.2, 4.2, d.a.z + 5.2);
  camAnim = { fromP: camera.position.clone(), fromT: controls.target.clone(), toP: pos, toT: tgt, t: 0 };
}
document.getElementById('reset').addEventListener('click', () => { camAnim = { fromP: camera.position.clone(), fromT: controls.target.clone(), toP: HOME.pos.clone(), toT: HOME.target.clone(), t: 0 }; });
const spinBtn = document.getElementById('spin');
spinBtn.addEventListener('click', () => { controls.autoRotate = !controls.autoRotate; spinBtn.classList.toggle('on', controls.autoRotate); spinBtn.setAttribute('aria-pressed', String(controls.autoRotate)); });
const playBtn = document.getElementById('play');
playBtn.addEventListener('click', () => { playing = !playing; playBtn.textContent = playing ? 'Jeda' : 'Putar'; playBtn.classList.toggle('on', playing); playBtn.setAttribute('aria-pressed', String(playing)); });
document.getElementById('step').addEventListener('click', () => { if (playing) playBtn.click(); next(); });

const list = document.getElementById('list');
[byId.smm, ...AGENTS.filter((a) => a.id !== 'smm')].forEach((a) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = a.n; b.dataset.id = a.id; b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => { show(a.id); focusOn(a.id); });
  list.appendChild(b);
});
function show(id) {
  const a = byId[id];
  document.getElementById('pName').textContent = `${a.n} · ${a.s}`;
  document.getElementById('pRole').innerHTML = `<span class="k">Tugas:</span> ${a.t}`;
  document.getElementById('pIn').innerHTML = `<span class="k">Masukan:</span> ${a.i}`;
  document.getElementById('pOut').innerHTML = `<span class="k">Hasil:</span> ${a.o}`;
  [...list.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
}

// ---------- ukuran ----------
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();

// ---------- loop animasi ----------
const clockT = new THREE.Clock();
let screenAcc = 0, t = 0;
const visible = { on: true };
new IntersectionObserver((en) => { visible.on = en[0].isIntersecting; }).observe(stage);
function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }

function tick() {
  requestAnimationFrame(tick);
  if (!visible.on && t > 1) { clockT.getDelta(); return; }
  const dt = Math.min(0.05, clockT.getDelta());
  t += dt;

  // langkah alur otomatis
  if (playing) { stepTimer += dt; if (stepTimer > 3.4 && route.length === 0) next(); }

  // gerak taksi menyusuri jalur
  if (route.length) {
    const target = route[0];
    const d = target.clone().sub(taxi.position); d.y = 0;
    const dist = d.length(), sp = 3.2 * dt;
    if (dist <= sp) { taxi.position.copy(target); route.shift(); }
    else { d.normalize(); taxi.position.addScaledVector(d, sp); taxi.rotation.y = Math.atan2(-d.z, d.x); }
    taxiBody.position.y = Math.abs(Math.sin(t * 18)) * 0.015;
  }

  // agen bekerja
  Object.values(deskObjs).forEach((d) => {
    const b = d.bot, k = d.active ? 1 : 0, ph = d.phase;
    const speed = d.active ? 16 : 6;
    b.arms.forEach((arm, i) => {
      arm.elbow.rotation.x = -0.15 + Math.max(0, Math.sin(t * speed + i * Math.PI + ph)) * (d.active ? 0.28 : 0.12);
    });
    b.head.rotation.y = Math.sin(t * 0.6 + ph) * (d.active ? 0.25 : 0.12);
    b.head.rotation.x = Math.sin(t * 1.3 + ph) * 0.05;
    b.torso.rotation.y = Math.sin(t * 0.4 + ph) * 0.05;
    d.chair.seat.rotation.y = Math.sin(t * 0.5 + ph) * (d.active ? 0.12 : 0.05);
    const blink = (Math.sin(t * 1.7 + ph * 3) > 0.985) ? 0.15 : 1;
    b.eyes.forEach((e) => (e.scale.y = 1.3 * blink));
    b.eyeMat.emissiveIntensity = d.active ? 2.2 : 0.9;
    b.chestLight.material.emissiveIntensity = d.active ? 1.5 + Math.sin(t * 8) * 0.5 : 0.4;
    d.glow.material.opacity += ((d.active ? 0.28 : 0) - d.glow.material.opacity) * Math.min(1, dt * 5);
    d.lamp.intensity += ((d.active ? 6 : 0) - d.lamp.intensity) * Math.min(1, dt * 5);
  });

  // Mega: menghadap kamera, berbalik ke taksi saat menyetujui
  megaT += dt;
  const turned = megaAct && route.length === 0 && megaT > 0.3;
  const targetRot = turned ? 0 : Math.PI;
  mega.m.rotation.y += (targetRot - mega.m.rotation.y) * Math.min(1, dt * 4);
  const R = mega.arms[1];
  if (turned && megaAct === 'ok') { R.sh.rotation.x += (-2.2 - R.sh.rotation.x) * Math.min(1, dt * 6); R.el.rotation.x = -0.4; }
  else if (turned && megaAct === 'nod') { mega.head.rotation.x = Math.sin(t * 6) * 0.15; R.sh.rotation.x += (-0.8 - R.sh.rotation.x) * Math.min(1, dt * 5); }
  else { R.sh.rotation.x += (Math.sin(t * 1.2) * 0.08 - R.sh.rotation.x) * Math.min(1, dt * 4); R.el.rotation.x = 0; mega.head.rotation.x *= 0.9; }
  mega.arms[0].sh.rotation.x = -Math.sin(t * 1.2) * 0.06;
  mega.torso.position.y = 0.86 + Math.sin(t * 2) * 0.006;
  stampLight.intensity += ((turned ? 5 : 0) - stampLight.intensity) * Math.min(1, dt * 5);
  tags.mega.classList.toggle('on', !!turned);

  // gerbang platform menyala
  gates.forEach((g, i) => { g.light.intensity += ((gatesOn && route.length === 0 ? 6 + Math.sin(t * 6 + i) * 2 : 0) - g.light.intensity) * Math.min(1, dt * 5); });

  // pesawat lewat di luar jendela
  planeT += dt * (reduce ? 0 : 1);
  const pp = (planeT % 26) / 26;
  plane.position.set(-34 + pp * 56, 0.6 + Math.max(0, pp - 0.45) * 14, -22);
  plane.rotation.z = Math.max(0, pp - 0.45) > 0 ? 0.18 : 0;

  // jam dinding WIB
  const now = new Date(Date.now() + 7 * 3600e3);
  const mins = now.getUTCMinutes(), hrs = now.getUTCHours() % 12;
  mHand.rotation.z = -mins / 60 * Math.PI * 2;
  hHand.rotation.z = -(hrs + mins / 60) / 12 * Math.PI * 2;

  // layar komputer
  screenAcc += dt;
  if (screenAcc > 0.25) { screenAcc = 0; screens.forEach((s) => drawScreen(s, t, deskObjs[s.kind] && deskObjs[s.kind].active)); }

  // kamera
  if (camAnim) {
    camAnim.t = Math.min(1, camAnim.t + dt / 1.1);
    const k = ease(camAnim.t);
    camera.position.lerpVectors(camAnim.fromP, camAnim.toP, k);
    controls.target.lerpVectors(camAnim.fromT, camAnim.toT, k);
    if (camAnim.t >= 1) camAnim = null;
  }
  controls.update();
  renderer.render(scene, camera);

  // label
  Object.values(deskObjs).forEach((d) => placeTag(tags[d.a.id], d.bot.head, 0.75));
  placeTag(tags.mega, mega.head, 0.5);
  placeTag(taxiTag, taxi, 1.25);
}

screens.forEach((s) => drawScreen(s, 0, false));
loading.remove();
next();
tick();
window.__kantor = { scene, camera, deskObjs };
