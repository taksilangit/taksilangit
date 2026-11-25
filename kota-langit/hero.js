// Kota Langit · ilustrasi hero: kota yang sama dengan game, dengan beberapa taksi toska berkeliling.
import { createCity } from '/kota-langit/kota.js?v=85';
import { STOPS } from '/kota-langit/peta.js?v=85';

const svg = document.getElementById('heroSvg');
if (svg) {
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h = new Date().getHours();
  const city = createCity(svg, { day: h >= 6 && h < 18, reduce });
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const used = new Set();
  const free = () => pick(STOPS.filter((k) => !used.has(k)));
  const cars = [0, 1, 2, 3].map(() => {
    const c = new city.Car(true);
    const k = free(); used.add(k); c.at(city.PADS[k]);
    return c;
  });
  if (!reduce) {
    cars.forEach(async (c, i) => {
      await new Promise((r) => setTimeout(r, 400 + i * 900));
      for (;;) {
        const k = free();
        used.delete(c.atKey); used.add(k);
        await city.drive(c, city.PADS[k]);
        await new Promise((r) => setTimeout(r, 1200 + Math.random() * 2500));
      }
    });
  }
}
