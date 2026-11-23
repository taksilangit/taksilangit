// Taksi Langit — Lazy-Loaded Owner Panel Module (v36)
// Loaded ONLY when accessing ?kelola=1 so public visitors never download admin code.

export function mountOwner(ctx) {
  const {
    $, state, ui, VIEWS, AREAS, CHECKS, LEVELS, VIS_LABEL,
    TL_BRAND_SVG,
    rp, nf, esc, pad, ymd, todayStr, short,
    getDailySummaries, monthDailySummaries, monthTrips, sortedTiers,
    streaks, daysIn, sum, pct, bar, pointsOf, levelOf, badgesOf,
    wkStart, addDays, buildPublicModel, renderBadgeCard, areaName,
    renderHome, homeEvents, applyTheme, getTheme,
    getPublished, setPublished, getCloudStatus, setCloudStatus,
    saveLocalCache, saveConfigToCms, syncAllFromWixCms, cmsCall, cmsDeleteItem
  } = ctx;

  let published = getPublished();
  let cloudStatus = getCloudStatus();

/* ---------- Tampilan Pemilik (Wix Members Authenticated) ---------- */
const OWNER_HTML = `
  <div class="wrap">
    <header class="top">
      <div class="row">
        <div class="brand-row">
          <div class="tl-brand-mark">${TL_BRAND_SVG}</div>
          <div>
            <h1>Monitor Bonus Driver</h1>
            <p id="sub">Panel Pemilik · Sinkronisasi Wix Cloud CMS</p>
          </div>
        </div>
        <div class="header-controls"><label style="min-width:136px">Periode<input type="month" id="month"></label><button type="button" class="theme-toggle-btn" data-theme-toggle="1"></button><button type="button" id="viewPublicBtn">Publik</button><button type="button" class="dark-btn" id="logoutBtn">Keluar</button></div>
      </div>
      <nav class="nav" aria-label="Halaman">
        <a href="#beranda">Beranda</a>
        <a href="#dasbor">Dasbor</a>
        <a href="#catat">Catat Trip</a>
        <a href="#riwayat">Riwayat &amp; CSV</a>
        <a href="#pencapaian">Keselamatan</a>
        <a href="#publik">Publikasi</a>
        <a href="#pengaturan">Pengaturan</a>
      </nav>
    </header>

    <main id="v-beranda" class="view" hidden><div id="home" class="view"></div></main>

    <main id="v-dasbor" class="view" hidden>
      <section class="panel hero" aria-live="polite">
        <div>
          <div class="kicker">Progres target kilometer bulan ini</div>
          <div class="big" id="hPct">0%</div>
          <div id="hSub" style="color:var(--muted)"></div>
          <div class="route" id="route"></div>
          <div id="hBars"></div>
          <div class="msg" id="hMsg" style="margin-top:14px"></div>
        </div>
        <div class="stats">
          <div><b id="sTrips">0 trip</b><span>Jumlah pesanan bulan ini</span></div>
          <div><b id="sKm">0 km</b><span>Total Kilometer</span></div>
          <div><b id="sIncome">Rp 0</b><span>Total pendapatan bersih</span></div>
          <div><b id="sBonus">Rp 0</b><span>Estimasi bonus kilometer</span></div>
          <div><b id="sTotal">Rp 0</b><span>Pendapatan bersih + bonus</span></div>
          <div><b id="sDays">0 hari</b><span>Hari aktif · <span id="sStreak">0</span> aman beruntun</span></div>
        </div>
      </section>

      <section class="panel">
        <div class="kicker">Tier Bonus Kilometer</div>
        <div class="big" id="bonusNow">Rp 0</div>
        <div id="tierName" style="color:var(--muted)"></div>
        <div class="bar" id="bar"></div>
        <div class="msg" id="msg"></div>
      </section>

      <div class="cols">
        <section class="panel">
          <h2>Misi Minggu Ini</h2>
          <p class="fineprint" style="margin:4px 0 0" id="wkRange"></p>
          <div id="missions"></div>
        </section>
        <section class="panel">
          <h2>Ringkasan Performa</h2>
          <div class="stats" style="margin-top:12px">
            <div><b id="avgKmTrip">0 km</b><span>Rata-rata km / pesanan</span></div>
            <div><b id="avgNetTrip">Rp 0</b><span>Rata-rata net / pesanan</span></div>
            <div><b id="avgNetKm">Rp 0</b><span>Pendapatan net / km</span></div>
            <div><b id="avgTripDay">0 trip</b><span>Rata-rata pesanan / hari aktif</span></div>
          </div>
        </section>
      </div>

      <section class="panel">
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">
          <h2>Akumulasi Harian Periode Ini</h2>
          <div style="display:flex;gap:6px">
            <button type="button" id="mKm" aria-pressed="true">Kilometer</button>
            <button type="button" id="mTrips" aria-pressed="false">Pesanan</button>
            <button type="button" id="mInc" aria-pressed="false">Pendapatan Net</button>
          </div>
        </div>
        <div id="chart" style="margin-top:8px"></div>
      </section>
    </main>

    <main id="v-catat" class="view" hidden>
      <div class="cols">
        <section class="panel">
          <h2>Catat Pesanan (Per Trip)</h2>
          <p class="fineprint" style="margin:4px 0 0">Setiap pesanan otomatis dijumlahkan menjadi rekap harian.</p>
          <form class="form" id="tripForm">
            <label>Tanggal<input type="date" id="tDate" required></label>
            <label>Jam Jemput<input type="time" id="tTime" value="08:00" required></label>
            <label>Zona Area<select id="tArea"></select></label>
            <label class="span2">Asal Jemput<input type="text" id="tOrigin" list="originPresets" placeholder="Terminal 3 Soetta" required></label>
            <label>Jarak (km)<input type="number" id="tKm" min="0.1" step="0.1" inputmode="decimal" placeholder="28.5" required></label>
            <label class="span2">Tujuan Pengantaran<input type="text" id="tDest" placeholder="Contoh: Four Points Thamrin" required></label>
            <label>Pendapatan Bersih (Rp)<input type="number" id="tNet" min="0" step="500" inputmode="numeric" placeholder="145000" required></label>
            <label class="full">Catatan Trip (opsional)<input type="text" id="tNote" maxlength="160" placeholder="Contoh: Tol dalam kota, tamu korporat"></label>
            <div class="full">
              <div class="quick-chips" aria-label="Pintasan Cepat">
                <button type="button" class="qchip" data-qdate="today">Hari Ini</button>
                <button type="button" class="qchip" data-qorig="Terminal 3 Domestik - Bandara Soetta">Asal: T3 Domestik</button>
                <button type="button" class="qchip" data-qorig="Terminal 2D - Bandara Soetta">Asal: T2D Soetta</button>
                <button type="button" class="qchip" data-qorig="Terminal 1C - Bandara Soetta">Asal: T1C Soetta</button>
              </div>
            </div>
            <div class="full actions">
              <button class="primary" type="submit" id="saveTripBtn">+ Simpan Pesanan ke Cloud</button>
              <button type="button" id="cancelEditTripBtn" hidden>Batal Edit</button>
              <span class="fineprint" id="tripSavedMsg"></span>
            </div>
          </form>
          <datalist id="originPresets">
            <option value="Terminal 1 - Bandara Soetta"></option>
            <option value="Terminal 2 - Bandara Soetta"></option>
            <option value="Terminal 3 - Bandara Soetta"></option>
            <option value="Stasiun Kereta Bandara Soetta"></option>
          </datalist>
        </section>

        <section class="panel">
          <h2>Checklist Keselamatan &amp; Pelanggaran Harian</h2>
          <p class="fineprint" style="margin:4px 0 8px">Berlaku untuk tanggal yang dipilih di form pesanan.</p>
          <form id="daySafetyForm" style="display:grid;gap:10px">
            <label>Jumlah Pelanggaran Tanggal Ini<input type="number" id="dVio" min="0" step="1" inputmode="numeric" value="0"></label>
            <div class="chks" id="chks"></div>
            <label>Catatan Harian (opsional)<input type="text" id="dNote" maxlength="200" placeholder="Kondisi cuaca / antrean bandara"></label>
            <div class="actions">
              <button type="submit" id="saveDayBtn">Simpan Status Keselamatan</button>
              <span class="fineprint" id="daySavedMsg"></span>
            </div>
          </form>
        </section>
      </div>
    </main>

    <main id="v-riwayat" class="view" hidden>
      <section class="panel">
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">
          <h2>Rekap Harian (Otomatis dari Pesanan)</h2>
          <div class="actions" style="margin:0">
            <button type="button" id="exportDailyCsvBtn">Ekspor Rekap Harian (.CSV)</button>
            <button type="button" id="exportTripsCsvBtn">Ekspor Detail Trip (.CSV)</button>
            <label style="display:inline-flex;align-items:center;padding:8px 12px;border:1px solid var(--line);border-radius:8px;cursor:pointer;text-transform:none;letter-spacing:0;font-size:.86rem;color:var(--fg);background:var(--surface)">
              Impor Trip (.CSV)
              <input type="file" id="importCsvInput" accept=".csv" hidden />
            </label>
          </div>
        </div>
        <p class="fineprint" id="csvMsg" style="margin:6px 0 0"></p>
        <div class="scroll" id="dailyLog"></div>
      </section>

      <section class="panel">
        <h2>Arsip Rekap Pendapatan Harian (Wix Cloud · DriverDays)</h2>
        <p class="fineprint" style="margin:4px 0 8px">Rincian pendapatan harian privat pemilik. Pengganti = Total Kotor − Argo Kotor (tol/parkir/surcharge/asuransi) · Bersih Murni = Pendapatan × 41,79% (di luar bonus skema pendapatan maupun program bonus Green SM).</p>
        <div class="scroll" id="daysArchiveLog"></div>
      </section>

      <section class="panel">
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">
          <h2>Daftar Pesanan (Per Trip)</h2>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <input type="search" id="tripSearchInput" placeholder="Cari asal / tujuan / catatan..." style="width:auto;min-width:170px" aria-label="Cari pesanan" />
            <input type="date" id="filterTripDate" style="width:auto" aria-label="Filter tanggal" />
            <button type="button" class="ghost" id="clearFilterBtn">Reset</button>
          </div>
        </div>
        <div class="scroll" id="tripLog"></div>
      </section>
    </main>

    <main id="v-pencapaian" class="view" hidden>
      <section class="panel">
        <div class="kicker">Tantangan Keselamatan</div>
        <div class="level"><span class="lvl-name" id="lvl">Pemula</span><span class="pts" id="pts">0 poin</span></div>
        <div class="bar slim" id="lvlBar"></div>
        <div class="fineprint" id="lvlNext"></div>
        <div class="streak">
          <div><b id="stCur">0</b><span>Hari kerja aman beruntun</span></div>
          <div><b id="stBest">0</b><span>Rekor periode ini</span></div>
          <div><b id="stVio">0</b><span>Pelanggaran periode ini</span></div>
        </div>
        <ul class="rules">
          <li>Hari aman tanpa pelanggaran: +20 poin</li>
          <li>Tiap butir checklist keselamatan: +4 poin</li>
          <li>Tiap 50 km: +1 poin · Tiap Rp 500.000 pendapatan bersih: +1 poin</li>
          <li>Tiap pelanggaran: −30 poin dan rangkaian hari aman kembali ke 0</li>
        </ul>
      </section>
      <section class="panel">
        <h2>Lencana Pencapaian</h2>
        <div class="badges" id="badges"></div>
      </section>
    </main>

    <main id="v-publik" class="view" hidden>
      <section class="panel">
        <h2>Status Operasional Publik</h2>
        <p class="fineprint" style="margin:4px 0 10px">Ubah indikator status yang tampil di bagian atas halaman publik.</p>
        <div class="form" style="margin:0;grid-template-columns:1fr 2fr">
          <label>Status
            <select id="opStatusState">
              <option value="aktif">Aktif di Soetta</option>
              <option value="cuti">Sedang Libur Cuti</option>
              <option value="off">Istirahat / Off</option>
            </select>
          </label>
          <label>Teks Keterangan Status
            <input type="text" id="opStatusLabel" maxlength="60" placeholder="Contoh: Aktif di Bandara Soetta" />
          </label>
        </div>
      </section>
      <section class="panel">
        <h2>Kontrol Tampilan Publik</h2>
        <p class="fineprint" style="margin:4px 0 10px">Pilih data yang tampil ke pengunjung. Pelanggaran, catatan pribadi, dan target internal tidak pernah ditampilkan ke publik.</p>
        <div class="chks" id="visList"></div>
      </section>
      <section class="panel">
        <h2>Terbitkan ke Wix Cloud</h2>
        <p id="pubStatus" style="margin:6px 0 10px"></p>
        <div class="actions">
          <button type="button" class="primary" id="pubBtn">Terbitkan Sekarang ke Halaman Publik</button>
          <button type="button" id="unpubBtn">Kosongkan Halaman Publik</button>
        </div>
        <p class="fineprint" id="pubMsg" style="margin:8px 0 0"></p>
      </section>
    </main>

    <main id="v-pengaturan" class="view" hidden>
      <div class="cols">
        <section class="panel">
          <h2>Profil, Target Bulanan &amp; Misi Mingguan</h2>
          <div style="display:grid;gap:10px;margin-top:10px">
            <label>Nama Pengemudi<input type="text" id="name" maxlength="40"></label>
            <label>Target Kilometer Bulanan (km)<input type="number" id="tKmTarget" min="1" step="10" inputmode="numeric"></label>
            <div class="form" style="margin:0;grid-template-columns:1fr 1fr">
              <label>Misi Mingguan: Hari Kerja<input type="number" id="wkDaysTarget" min="1" max="7" step="1" inputmode="numeric"></label>
              <label>Misi Mingguan: Target Km<input type="number" id="wkKmTarget" min="1" step="10" inputmode="numeric"></label>
            </div>
          </div>
        </section>

        <section class="panel">
          <h2>Tier Bonus Kilometer</h2>
          <p class="fineprint" style="margin:4px 0 8px">Bonus dihitung berdasarkan akumulasi kilometer bulanan.</p>
          <div id="tiers"></div>
          <button type="button" id="addTier" style="margin-top:6px">+ Tambah Tier</button>
          <label class="chk" style="margin-top:14px"><input type="checkbox" id="gate"> Bonus hanya berlaku jika 0 pelanggaran di bulan berjalan</label>
        </section>
      </div>

      <section class="panel">
        <h2>Status Cloud &amp; Cadangan JSON</h2>
        <p class="fineprint" id="storeInfo" style="margin:4px 0 8px"></p>
        <textarea id="bk" aria-label="Teks cadangan JSON"></textarea>
        <div class="actions">
          <button type="button" id="bkCopy">Salin Cadangan JSON</button>
          <button type="button" id="syncNowBtn">Muat Ulang dari Wix Cloud</button>
        </div>
        <p class="fineprint" id="bkMsg" style="margin:8px 0 0"></p>
      </section>
    </main>

    <nav class="bottom-nav" aria-label="Menu Mobile">
      <a href="#dasbor"><span class="ico">📊</span><span>Dasbor</span></a>
      <a href="#catat"><span class="ico">➕</span><span>Catat</span></a>
      <a href="#riwayat"><span class="ico">🧾</span><span>Riwayat</span></a>
      <a href="#pencapaian"><span class="ico">🛡️</span><span>Aman</span></a>
      <a href="#publik"><span class="ico">🌐</span><span>Publik</span></a>
      <a href="#pengaturan"><span class="ico">⚙️</span><span>Atur</span></a>
    </nav>
  </div>
`;




function rHome() {
  const m = buildPublicModel();
  const banner = published
    ? `<div class="msg">Pratinjau halaman publik. Terakhir diterbitkan: ${esc(published.at)}. Klik tab <b>Publikasi</b> untuk memperbarui data publik di cloud.</div>`
    : '<div class="note">Belum diterbitkan ke cloud. Buka tab <b>Publikasi</b> untuk menampilkan ringkasan ini ke pengunjung.</div>';
  renderHome(m, $('home'), banner);
}

function rDasbor() {
  const es = monthDailySummaries();
  const tiers = sortedTiers();
  const km = sum(es, 'km');
  const inc = sum(es, 'netIncome');
  const totalTrips = sum(es, 'tripCount');
  const vio = sum(es, 'vio');
  const active = es.filter((e) => e.tripCount > 0 || e.km > 0).length;

  let reached = null, next = null;
  tiers.forEach((t) => { if (km >= t.t) reached = t; });
  for (let i = 0; i < tiers.length; i++) {
    if (km < tiers[i].t) { next = tiers[i]; break; }
  }

  const raw = reached ? reached.b : 0;
  const blocked = state.gate && vio > 0 && raw > 0;
  const bonus = blocked ? 0 : raw;
  const pk = pct(km, state.targetKm);
  const topTier = tiers.length ? tiers[tiers.length - 1].t : state.targetKm;

  $('hPct').textContent = Math.round(pk) + '%';
  $('hSub').textContent = `dari target ${nf(state.targetKm)} km · Periode ${state.month.slice(5)}/${state.month.slice(0, 4)}`;

  const stops = [
    { n: 'Mulai', d: 'Pesanan pertama', on: totalTrips >= 1 },
    { n: 'Konsisten', d: '7 hari aktif', on: active >= 7 },
    { n: 'Target', d: nf(state.targetKm) + ' km', on: km >= state.targetKm },
    { n: 'Tuntas', d: nf(topTier) + ' km (Top Tier)', on: km >= topTier }
  ];
  $('route').innerHTML = stops.map((s) => `<div class="stop${s.on ? ' on' : ''}"><b>${s.n}</b><span>${s.d}</span><span class="st">${s.on ? 'Tercapai' : 'Belum'}</span></div>`).join('');
  $('hBars').innerHTML = `<div class="prog"><span>Akumulasi Kilometer</span><span>${nf(km)} / ${nf(state.targetKm)} km</span></div>${bar(pk)}`;

  $('hMsg').textContent = km < state.targetKm
    ? `Kurang ${nf(state.targetKm - km)} km lagi untuk mencapai target kilometer bulanan.`
    : 'Target kilometer bulanan tercapai. Utamakan keselamatan di setiap perjalanan.';

  $('sTrips').textContent = totalTrips.toLocaleString('id-ID') + ' trip';
  $('sKm').textContent = nf(km) + ' km';
  $('sIncome').textContent = rp(inc);
  $('sBonus').textContent = rp(bonus);
  $('sTotal').textContent = rp(inc + bonus);
  $('sDays').textContent = active + ' hari';
  $('sStreak').textContent = streaks(getDailySummaries()).cur;

  $('bonusNow').textContent = rp(bonus);
  $('tierName').textContent = reached ? `Tier tercapai: ${nf(reached.t)} km` : 'Belum mencapai tier kilometer pertama';

  const top = tiers.length ? tiers[tiers.length - 1].t : 1000;
  let bh = `<div class="fill" style="width:${pct(km, top)}%"></div>`;
  tiers.forEach((t) => {
    bh += `<div class="mark${km >= t.t ? ' hit' : ''}" style="left:calc(${Math.min(100, (t.t / top) * 100)}% - 1px)"><small class="t">${nf(t.t)}</small><small class="b">${rp(t.b)}</small></div>`;
  });
  $('bar').innerHTML = bh;

  let msg, cls = 'msg';
  if (blocked) {
    msg = `Bonus ${rp(raw)} tertahan karena tercatat ${vio} pelanggaran di periode ini.`;
    cls = 'msg bad';
  } else if (!tiers.length) {
    msg = 'Tambahkan tier bonus kilometer di menu Pengaturan.';
  } else if (!next) {
    msg = 'Selamat! Semua tier bonus kilometer telah tercapai.';
  } else {
    msg = `Kurang ${nf(next.t - km)} km lagi untuk membuka bonus ${rp(next.b)}.`;
  }
  $('msg').className = cls;
  $('msg').textContent = msg;

  // Performance averages
  $('avgKmTrip').textContent = (totalTrips ? nf(km / totalTrips) : '0') + ' km';
  $('avgNetTrip').textContent = rp(totalTrips ? inc / totalTrips : 0);
  $('avgNetKm').textContent = rp(km > 0 ? inc / km : 0) + ' / km';
  $('avgTripDay').textContent = (active ? (totalTrips / active).toFixed(1).replace('.', ',') : '0') + ' trip';

  rMissions();
  drawChart(es, tiers);
}

function rMissions() {
  const d = new Date();
  const a = wkStart(d);
  const b = addDays(a, 6);
  const as = ymd(a);
  const bs = ymd(b);
  const we = getDailySummaries().filter((e) => e.d >= as && e.d <= bs);

  $('wkRange').textContent = `Senin ${as.slice(8)}/${as.slice(5, 7)} – Minggu ${bs.slice(8)}/${bs.slice(5, 7)} (Target dapat diubah di Pengaturan)`;
  const daysTarget = Math.max(1, Number(state.wkDaysTarget || 4));
  const kmTarget = Math.max(1, Number(state.wkKmTarget || 700));
  const days = we.filter((e) => e.tripCount > 0 || e.km > 0).length;
  const km = sum(we, 'km');
  const clean = we.length > 0 && sum(we, 'vio') === 0;

  let h = `<div class="mission"><div class="prog"><span>Aktif ${daysTarget} hari kerja</span><span>${Math.min(days, daysTarget)} / ${daysTarget} hari</span></div>${bar(pct(days, daysTarget))}</div>`;
  h += `<div class="mission"><div class="prog"><span>Capai ${nf(kmTarget)} km mingguan</span><span>${nf(Math.min(km, kmTarget))} / ${nf(kmTarget)} km</span></div>${bar(pct(km, kmTarget))}</div>`;
  h += `<div class="mission"><div class="prog"><span>Minggu tanpa pelanggaran</span><span>${we.length ? (clean ? 'Terjaga (0 pelanggaran)' : 'Terputus') : 'Belum ada catatan'}</span></div>${bar(we.length && clean ? 100 : 0)}</div>`;
  $('missions').innerHTML = h;
}

function drawChart(es, tiers) {
  const chartEl = $('chart');
  if (!chartEl) return;
  const m = ui.metric;
  const W = 640, H = 230, L = 52, R = 16, T = 14, B = 26;
  const dim = daysIn(state.month);
  const map = {};
  es.forEach((e) => {
    map[+e.d.slice(8)] = m === 'km' ? e.km : (m === 'trips' ? e.tripCount : e.netIncome);
  });
  const cum = [];
  let run = 0;
  const last = es.length ? +es[es.length - 1].d.slice(8) : 0;
  for (let d = 1; d <= dim; d++) {
    run += map[d] || 0;
    if (d <= last) cum.push({ d, v: run });
  }
  let mx = Math.max(run, 1);
  if (m === 'km' && tiers.length) mx = Math.max(mx, tiers[tiers.length - 1].t);
  mx *= 1.08;
  const sx = (d) => L + ((d - 1) / Math.max(1, dim - 1)) * (W - L - R);
  const sy = (v) => H - B - (v / mx) * (H - T - B);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" class="chart" role="img" aria-label="Grafik akumulasi bulanan">`;
  for (let i = 0; i <= 4; i++) {
    const val = (mx / 4) * i;
    const y = sy(val);
    s += `<line x1="${L}" x2="${W - R}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)" stroke-dasharray="3 3"/>`;
    s += `<text x="${L - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end">${m === 'income' ? short(val) : Math.round(val)}</text>`;
  }
  if (cum.length > 1) {
    const pts = cum.map((pt) => `${sx(pt.d).toFixed(1)},${sy(pt.v).toFixed(1)}`).join(' ');
    s += `<polyline fill="none" stroke="var(--accent-ink)" stroke-width="2.5" points="${pts}"/>`;
  }
  cum.forEach((pt) => {
    s += `<circle cx="${sx(pt.d).toFixed(1)}" cy="${sy(pt.v).toFixed(1)}" r="3.2" fill="var(--accent-ink)"/>`;
  });
  [1, 10, 20, dim].forEach((d) => {
    s += `<text x="${sx(d).toFixed(1)}" y="${H - 8}" text-anchor="middle">${d}</text>`;
  });
  s += '</svg>';
  chartEl.innerHTML = s;
}

function rCatat() {
  const tArea = $('tArea');
  if (tArea && !tArea.options.length) {
    tArea.innerHTML = AREAS.map((a) => `<option value="${esc(a.id)}">${esc(a.n)}</option>`).join('');
  }
  const tDate = $('tDate');
  if (tDate && !tDate.value) tDate.value = todayStr;
  const tTime = $('tTime');
  if (tTime && !tTime.value) tTime.value = pad(new Date().getHours()) + ':' + pad(new Date().getMinutes());

  const chks = $('chks');
  const dKey = (tDate && tDate.value) || todayStr;
  const rec = state.days[dKey] || { vio: 0, chk: [], note: '' };
  if ($('dVio')) $('dVio').value = rec.vio || 0;
  if ($('dNote')) $('dNote').value = rec.note || '';
  if (chks) {
    chks.innerHTML = CHECKS.map((label, idx) => `<label class="chk"><input type="checkbox" data-dchk="${idx}"${rec.chk && rec.chk[idx] ? ' checked' : ''}><span>${esc(label)}</span></label>`).join('');
  }
}

function rRiwayat() {
  const es = monthDailySummaries();
  const dailyLog = $('dailyLog');
  if (dailyLog) {
    if (!es.length) {
      dailyLog.innerHTML = '<tr><td colspan="6" class="empty">Belum ada rekap harian pada bulan ini.</td></tr>';
    } else {
      dailyLog.innerHTML = es.slice().reverse().map((e) => `<tr><td>${esc(e.d)}</td><td class="n">${e.tripCount}</td><td class="n">${nf(e.km)}</td><td class="n">${rp(e.netIncome)}</td><td class="n">${e.vio}</td><td>${esc(e.note || '-')}</td></tr>`).join('');
    }
  }
  const tripLog = $('tripLog');
  if (tripLog) {
    const q = (ui.tripSearch || '').toLowerCase().trim();
    const fDate = ui.filterDate || '';
    const list = monthTrips().filter((t) => {
      if (fDate && t.tripDate !== fDate) return false;
      if (q && !(String(t.origin || '') + ' ' + String(t.destination || '') + ' ' + String(t.note || '')).toLowerCase().includes(q)) return false;
      return true;
    });
    if (!list.length) {
      tripLog.innerHTML = '<tr><td colspan="7" class="empty">Belum ada perjalanan yang sesuai filter.</td></tr>';
    } else {
      tripLog.innerHTML = list.map((t) => `<tr><td>${esc(t.tripDate)} ${esc(t.tripTime || '')}</td><td>${esc(t.origin)}</td><td>${esc(t.destination)}</td><td>${esc(areaName(t.areaId))}</td><td class="n">${nf(t.km)}</td><td class="n">${rp(t.netIncome)}</td><td><button type="button" class="ghost danger" data-del-trip="${esc(t._id || '')}">Hapus</button></td></tr>`).join('');
    }
  }
}

function rPencapaian() {
  const es = monthDailySummaries();
  const pts = pointsOf(es);
  const li = levelOf(pts);
  const curLvl = LEVELS[li] || LEVELS[0];
  const nxtLvl = LEVELS[li + 1] || null;
  if ($('lvl')) $('lvl').textContent = curLvl.n;
  if ($('pts')) $('pts').textContent = pts.toLocaleString('id-ID') + ' poin';
  if ($('lvlBar')) {
    const p = nxtLvl ? pct(pts - curLvl.p, nxtLvl.p - curLvl.p) : 100;
    $('lvlBar').innerHTML = bar(p);
  }
  if ($('lvlNext')) $('lvlNext').textContent = nxtLvl ? `Kurang ${(nxtLvl.p - pts).toLocaleString('id-ID')} poin lagi menuju ${nxtLvl.n}.` : 'Level keselamatan tertinggi telah tercapai.';
  const st = streaks(getDailySummaries());
  if ($('stCur')) $('stCur').textContent = st.cur;
  if ($('stBest')) $('stBest').textContent = st.best;
  if ($('stVio')) $('stVio').textContent = sum(es, 'vio');
  if ($('badges')) $('badges').innerHTML = badgesOf(es).map(renderBadgeCard).join('');
}

function rPublik() {
  if ($('opStatusState')) $('opStatusState').value = (state.opStatus && state.opStatus.state) || 'cuti';
  if ($('opStatusLabel')) $('opStatusLabel').value = (state.opStatus && state.opStatus.label) || '';
  const visList = $('visList');
  if (visList) {
    visList.innerHTML = VIS_LABEL.map(([k, lbl, desc]) => `<label class="chk"><input type="checkbox" data-vis="${k}"${state.vis[k] ? ' checked' : ''}><span><b>${esc(lbl)}</b><small>${esc(desc)}</small></span></label>`).join('');
  }
  if ($('pubStatus')) {
    $('pubStatus').textContent = published && published.at
      ? `Terakhir diterbitkan: ${published.at}`
      : 'Belum ada data publik yang diterbitkan.';
  }
}

function rPengaturan() {
  if ($('name')) $('name').value = state.name || '';
  if ($('tKmTarget')) $('tKmTarget').value = state.targetKm || 3000;
  if ($('wkDaysTarget')) $('wkDaysTarget').value = state.wkDaysTarget || 4;
  if ($('wkKmTarget')) $('wkKmTarget').value = state.wkKmTarget || 700;
  if ($('gate')) $('gate').checked = state.gate !== false;
  if ($('storeInfo')) $('storeInfo').textContent = cloudStatus;
  const tiersEl = $('tiers');
  if (tiersEl) {
    tiersEl.innerHTML = state.tiers.map((tr, idx) => `<div class="tierrow"><label>Target Km<input type="number" data-tier-t="${idx}" value="${tr.t}"></label><label>Bonus (Rp)<input type="number" data-tier-b="${idx}" value="${tr.b}"></label><button type="button" class="danger" data-del-tier="${idx}">Hapus</button></div>`).join('');
  }
}

function renderOwnerAll() {
  const hash = (window.location.hash || '#dasbor').replace('#', '');
  const curView = VIEWS.includes(hash) ? hash : 'dasbor';
  VIEWS.forEach((v) => {
    const el = $('v-' + v);
    if (el) el.hidden = v !== curView;
  });
  document.querySelectorAll('.nav a, .bottom-nav a').forEach((a) => {
    a.setAttribute('aria-current', a.getAttribute('href') === '#' + curView ? 'page' : 'false');
  });
  if ($('month')) $('month').value = state.month;
  if (curView === 'beranda') rHome();
  if (curView === 'dasbor') rDasbor();
  if (curView === 'catat') rCatat();
  if (curView === 'riwayat') rRiwayat();
  if (curView === 'pencapaian') rPencapaian();
  if (curView === 'publik') rPublik();
  if (curView === 'pengaturan') rPengaturan();
}



  // Mount DOM
  $('app').innerHTML = OWNER_HTML;
  applyTheme(getTheme());
  if ($('home')) homeEvents($('home'), rHome);

  // Helper: download CSV file
  function downloadCsv(filename, rows) {
    const csvText = rows.map((r) => r.map((v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // 1. Header controls (Periode, Publik, Keluar)
  if ($('month')) {
    $('month').addEventListener('change', (ev) => {
      state.month = ev.target.value || state.month;
      renderOwnerAll();
    });
  }
  if ($('viewPublicBtn')) {
    $('viewPublicBtn').addEventListener('click', () => {
      window.location.href = '/';
    });
  }
  if ($('logoutBtn')) {
    $('logoutBtn').addEventListener('click', () => {
      window.location.href = '/';
    });
  }

  // 2. Dasbor chart metric toggles
  if ($('mKm')) $('mKm').addEventListener('click', () => { ui.metric = 'km'; rDasbor(); });
  if ($('mTrips')) $('mTrips').addEventListener('click', () => { ui.metric = 'trips'; rDasbor(); });
  if ($('mInc')) $('mInc').addEventListener('click', () => { ui.metric = 'income'; rDasbor(); });

  // 3. Catat Trip form & origin quick presets
  if ($('originPresets')) {
    $('originPresets').addEventListener('click', (ev) => {
      const btn = ev.target && ev.target.closest && ev.target.closest('button');
      if (!btn) return;
      const val = btn.getAttribute('data-origin') || btn.textContent.trim();
      if ($('tOrigin')) $('tOrigin').value = val;
    });
  }
  if ($('cancelEditTripBtn')) {
    $('cancelEditTripBtn').addEventListener('click', () => {
      ui.editingTripId = null;
      if ($('tripForm')) $('tripForm').reset();
      $('cancelEditTripBtn').hidden = true;
      rCatat();
    });
  }
  if ($('tripForm')) {
    $('tripForm').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const msg = $('tripSavedMsg');
      const saveBtn = $('saveTripBtn');
      const item = {
        tripDate: ($('tDate') && $('tDate').value) || todayStr,
        tripTime: ($('tTime') && $('tTime').value) || '08:00',
        areaId: ($('tArea') && $('tArea').value) || 'soetta_t3',
        origin: (($('tOrigin') && $('tOrigin').value) || '').trim() || 'Bandara Soetta - Terminal 3',
        destination: (($('tDest') && $('tDest').value) || '').trim(),
        km: Number(($('tKm') && $('tKm').value) || 0),
        netIncome: Number(($('tNet') && $('tNet').value) || 0),
        note: (($('tNote') && $('tNote').value) || '').trim()
      };
      if (saveBtn) saveBtn.disabled = true;
      if (msg) msg.textContent = 'Menyimpan trip ke Wix Cloud CMS...';
      try {
        const res = await cmsCall('/wix-data/v2/items/save', {
          dataCollectionId: 'DriverTrips',
          dataItem: {
            ...(ui.editingTripId ? { id: ui.editingTripId } : {}),
            data: item
          }
        });
        const savedId = (res.dataItem && res.dataItem.id) || ui.editingTripId || ('local_' + Date.now());
        if (ui.editingTripId) {
          const idx = state.trips.findIndex((t) => t._id === ui.editingTripId);
          if (idx >= 0) state.trips[idx] = { _id: savedId, ...item };
          ui.editingTripId = null;
          if ($('cancelEditTripBtn')) $('cancelEditTripBtn').hidden = true;
        } else {
          state.trips.unshift({ _id: savedId, ...item });
        }
        saveLocalCache();
        if ($('tDest')) $('tDest').value = '';
        if ($('tKm')) $('tKm').value = '';
        if ($('tNet')) $('tNet').value = '';
        if ($('tNote')) $('tNote').value = '';
        if (msg) msg.textContent = '✓ Trip berhasil disimpan ke Wix Cloud CMS.';
        renderOwnerAll();
      } catch (e) {
        if (msg) msg.textContent = 'Gagal menyimpan trip: ' + (e && e.message ? e.message : e);
      } finally {
        if (saveBtn) saveBtn.disabled = false;
      }
    });
  }

  // 4. Checklist Keselamatan Harian form
  if ($('daySafetyForm')) {
    $('daySafetyForm').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const msg = $('daySavedMsg');
      const saveBtn = $('saveDayBtn');
      const dKey = ($('tDate') && $('tDate').value) || todayStr;
      const prev = state.days[dKey] || {};
      const chkVals = Array.from(document.querySelectorAll('#chks input[data-dchk]')).map((cb) => Boolean(cb.checked));
      const payload = {
        ...prev,
        dayDate: dKey,
        monthKey: dKey.slice(0, 7),
        vio: Number(($('dVio') && $('dVio').value) || 0),
        chk: chkVals,
        note: (($('dNote') && $('dNote').value) || prev.note || '').trim()
      };
      delete payload._id;
      if (saveBtn) saveBtn.disabled = true;
      if (msg) msg.textContent = 'Menyimpan checklist keselamatan...';
      try {
        const res = await cmsCall('/wix-data/v2/items/save', {
          dataCollectionId: 'DriverDays',
          dataItem: {
            ...(prev._id ? { id: prev._id } : {}),
            data: payload
          }
        });
        state.days[dKey] = { _id: (res.dataItem && res.dataItem.id) || prev._id, ...payload };
        saveLocalCache();
        if (msg) msg.textContent = '✓ Checklist harian tersimpan (' + dKey + ').';
        renderOwnerAll();
      } catch (e) {
        if (msg) msg.textContent = 'Gagal menyimpan checklist: ' + (e && e.message ? e.message : e);
      } finally {
        if (saveBtn) saveBtn.disabled = false;
      }
    });
  }

  // 5. Riwayat: Search, Filter, Delete Trip, Export CSV & Import CSV
  if ($('tripSearchInput')) {
    $('tripSearchInput').addEventListener('input', (ev) => {
      ui.tripSearch = ev.target.value || '';
      rRiwayat();
    });
  }
  if ($('filterTripDate')) {
    $('filterTripDate').addEventListener('change', (ev) => {
      ui.filterDate = ev.target.value || '';
      rRiwayat();
    });
  }
  if ($('clearFilterBtn')) {
    $('clearFilterBtn').addEventListener('click', () => {
      ui.tripSearch = '';
      ui.filterDate = '';
      if ($('tripSearchInput')) $('tripSearchInput').value = '';
      if ($('filterTripDate')) $('filterTripDate').value = '';
      rRiwayat();
    });
  }
  if ($('tripLog')) {
    $('tripLog').addEventListener('click', async (ev) => {
      const btn = ev.target && ev.target.closest && ev.target.closest('[data-del-trip]');
      if (!btn) return;
      const id = btn.getAttribute('data-del-trip');
      if (!id || !confirm('Hapus catatan perjalanan ini?')) return;
      try {
        await cmsDeleteItem('DriverTrips', id);
        state.trips = state.trips.filter((t) => t._id !== id);
        saveLocalCache();
        renderOwnerAll();
      } catch (e) {
        if ($('csvMsg')) $('csvMsg').textContent = 'Gagal menghapus trip: ' + (e && e.message ? e.message : e);
      }
    });
  }
  if ($('exportDailyCsvBtn')) {
    $('exportDailyCsvBtn').addEventListener('click', () => {
      const es = monthDailySummaries();
      const rows = [['Tanggal', 'Trip', 'Km', 'Pendapatan Bersih', 'Pelanggaran', 'Catatan']];
      es.forEach((e) => rows.push([e.d, e.tripCount, e.km, e.netIncome, e.vio, e.note || '']));
      downloadCsv('rekap-harian-' + state.month + '.csv', rows);
      if ($('csvMsg')) $('csvMsg').textContent = '✓ Rekap harian CSV diunduh.';
    });
  }
  if ($('exportTripsCsvBtn')) {
    $('exportTripsCsvBtn').addEventListener('click', () => {
      const list = monthTrips();
      const rows = [['Tanggal', 'Jam', 'Asal', 'Tujuan', 'Area', 'Km', 'Bersih', 'Catatan']];
      list.forEach((t) => rows.push([t.tripDate, t.tripTime || '', t.origin, t.destination, t.areaId, t.km, t.netIncome, t.note || '']));
      downloadCsv('riwayat-trip-' + state.month + '.csv', rows);
      if ($('csvMsg')) $('csvMsg').textContent = '✓ Riwayat perjalanan CSV diunduh.';
    });
  }
  if ($('importCsvInput')) {
    $('importCsvInput').addEventListener('change', async (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const msg = $('csvMsg');
      if (msg) msg.textContent = 'Membaca file CSV...';
      try {
        const text = await file.text();
        const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        let imported = 0;
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
          if (cols.length < 6 || !/^\d{4}-\d{2}-\d{2}$/.test(cols[0])) continue;
          const item = {
            tripDate: cols[0],
            tripTime: cols[1] || '08:00',
            origin: cols[2] || 'Bandara Soetta - Terminal 3',
            destination: cols[3] || '',
            areaId: cols[4] || 'soetta_t3',
            km: Number(cols[5] || 0),
            netIncome: Number(cols[6] || 0),
            note: cols[7] || ''
          };
          const res = await cmsCall('/wix-data/v2/items/save', {
            dataCollectionId: 'DriverTrips',
            dataItem: { data: item }
          });
          state.trips.unshift({ _id: (res.dataItem && res.dataItem.id) || ('imp_' + i), ...item });
          imported++;
        }
        saveLocalCache();
        renderOwnerAll();
        if (msg) msg.textContent = '✓ Berhasil mengimpor ' + imported + ' perjalanan ke Wix Cloud CMS.';
      } catch (e) {
        if (msg) msg.textContent = 'Gagal impor CSV: ' + (e && e.message ? e.message : e);
      } finally {
        ev.target.value = '';
      }
    });
  }

  // 6. Publikasi: Publish, Unpublish & Visibility checkboxes
  if ($('pubBtn')) {
    $('pubBtn').addEventListener('click', async () => {
      const msg = $('pubMsg');
      if (msg) msg.textContent = 'Menerbitkan snapshot ke Wix Cloud CMS...';
      try {
        if ($('opStatusState') && $('opStatusLabel')) {
          state.opStatus = { state: $('opStatusState').value, label: $('opStatusLabel').value.trim() || 'Aktif Beroperasi' };
        }
        const snap = buildPublicModel();
        const at = new Date().toLocaleString('id-ID');
        const res = await cmsCall('/wix-data/v2/items/save', {
          dataCollectionId: 'DriverPublic',
          dataItem: {
            ...(state.publicItemId ? { id: state.publicItemId } : {}),
            data: { snapKey: 'latest', publishedAt: at, snapshot: snap }
          }
        });
        if (res.dataItem && res.dataItem.id) state.publicItemId = res.dataItem.id;
        published = { at, m: snap };
        setPublished(published);
        await saveConfigToCms();
        if (msg) msg.textContent = '✓ Berhasil diterbitkan ke halaman publik (' + at + ').';
        rPublik();
      } catch (e) {
        if (msg) msg.textContent = 'Gagal menerbitkan: ' + (e && e.message ? e.message : e);
      }
    });
  }
  if ($('unpubBtn')) {
    $('unpubBtn').addEventListener('click', async () => {
      if (!confirm('Tarik publikasi halaman publik? Pengunjung tidak akan melihat data sampai diterbitkan lagi.')) return;
      const msg = $('pubMsg');
      try {
        if (state.publicItemId) {
          await cmsCall('/wix-data/v2/items/save', {
            dataCollectionId: 'DriverPublic',
            dataItem: { id: state.publicItemId, data: { snapKey: 'latest', publishedAt: '', snapshot: null } }
          });
        }
        published = null;
        setPublished(null);
        if (msg) msg.textContent = '✓ Publikasi ditarik dari halaman publik.';
        rPublik();
      } catch (e) {
        if (msg) msg.textContent = 'Gagal menarik publikasi: ' + (e && e.message ? e.message : e);
      }
    });
  }
  if ($('visList')) {
    $('visList').addEventListener('change', (ev) => {
      const k = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-vis');
      if (k) {
        state.vis[k] = ev.target.checked;
        saveConfigToCms().catch(() => {});
      }
    });
  }

  // 7. Pengaturan: Config fields, Bonus Tiers, Backup JSON Copy & Cloud Sync
  const saveCfgHandler = () => {
    if ($('name')) state.name = $('name').value.trim() || 'Taksi Langit';
    if ($('tKmTarget')) state.targetKm = Number($('tKmTarget').value || 3000);
    if ($('wkDaysTarget')) state.wkDaysTarget = Number($('wkDaysTarget').value || 4);
    if ($('wkKmTarget')) state.wkKmTarget = Number($('wkKmTarget').value || 700);
    if ($('gate')) state.gate = Boolean($('gate').checked);
    saveConfigToCms().catch(() => {});
  };
  ['name', 'tKmTarget', 'wkDaysTarget', 'wkKmTarget', 'gate'].forEach((id) => {
    const el = $(id);
    if (el) el.addEventListener('change', saveCfgHandler);
  });

  if ($('addTier')) {
    $('addTier').addEventListener('click', () => {
      const lastT = state.tiers.length ? state.tiers[state.tiers.length - 1].t : 1000;
      state.tiers.push({ t: lastT + 500, b: 500000 });
      saveConfigToCms().catch(() => {});
      rPengaturan();
    });
  }
  if ($('tiers')) {
    $('tiers').addEventListener('change', (ev) => {
      const ti = ev.target.getAttribute('data-tier-t');
      const bi = ev.target.getAttribute('data-tier-b');
      if (ti !== null) state.tiers[Number(ti)].t = Number(ev.target.value || 0);
      if (bi !== null) state.tiers[Number(bi)].b = Number(ev.target.value || 0);
      saveConfigToCms().catch(() => {});
    });
    $('tiers').addEventListener('click', (ev) => {
      const btn = ev.target && ev.target.closest && ev.target.closest('[data-del-tier]');
      if (!btn) return;
      state.tiers.splice(Number(btn.getAttribute('data-del-tier')), 1);
      saveConfigToCms().catch(() => {});
      rPengaturan();
    });
  }
  if ($('bkCopy')) {
    $('bkCopy').addEventListener('click', async () => {
      const jsonStr = JSON.stringify({ state, published }, null, 2);
      if ($('bk')) $('bk').value = jsonStr;
      try {
        await navigator.clipboard.writeText(jsonStr);
        if ($('bkMsg')) $('bkMsg').textContent = '✓ Backup JSON disalin ke clipboard.';
      } catch (e) {
        if ($('bkMsg')) $('bkMsg').textContent = 'Backup ditampilkan di kotak teks di atas.';
      }
    });
  }
  if ($('syncNowBtn')) {
    $('syncNowBtn').addEventListener('click', async () => {
      const msg = $('bkMsg');
      if (msg) msg.textContent = 'Menyinkronkan data dari Wix Cloud CMS...';
      try {
        await syncAllFromWixCms();
        published = getPublished();
        cloudStatus = getCloudStatus();
        renderOwnerAll();
        if (msg) msg.textContent = '✓ Sinkronisasi selesai.';
      } catch (e) {
        if (msg) msg.textContent = 'Gagal sinkronisasi: ' + (e && e.message ? e.message : e);
      }
    });
  }

  window.__tlRefreshOwner = () => {
    published = getPublished();
    cloudStatus = getCloudStatus();
    renderOwnerAll();
  };
  window.addEventListener('hashchange', renderOwnerAll);
  renderOwnerAll();
}
