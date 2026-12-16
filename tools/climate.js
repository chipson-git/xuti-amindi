// თითოეული ადგილის კლიმატის საშუალოები თვეების მიხედვით → data/climate.json
//
// მეთოდი: გრძელვადიანი საშუალო (2001–2025) მოდის NASA POWER-იდან (MERRA-2, ~50 კმ ბადე). ბადე უხეშია
// (მაგ. ბათუმის უჯრა ~1000 მ სიმაღლეზეა), ამიტომ მას ვასწორებთ ადგილობრივი მონაცემით:
// ვადარებთ NASA-ს და Open-Meteo-ს (ERA5, სიმაღლით დაზუსტებული) ერთსა და იმავე 2024–2025 წლებს და
// სხვაობას (ტემპერატურა) / თანაფარდობას (ნალექი) ვუმატებთ გრძელვადიან საშუალოს.
//
// გაშვება: node tools/climate.js   (ქსელი: power.larc.nasa.gov, archive-api.open-meteo.com)
// შუალედური პასუხები ინახება tools/.cache-ში, რომ შეწყვეტის შემთხვევაში თავიდან არ ჩამოიტვირთოს.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const CACHE = path.join(__dirname, '.cache');
fs.mkdirSync(CACHE, { recursive: true });
const places = require('../data/places.json');
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAYS = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getJson(url, cacheName) {
  const f = path.join(CACHE, cacheName);
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  for (let i = 0; i < 5; i++) {
    try {
      const r = await fetch(url);
      if (r.status === 429) throw new Error('429');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      fs.writeFileSync(f, JSON.stringify(j));
      return j;
    } catch (e) {
      console.error('  retry', cacheName, e.message);
      await sleep(4000 * (i + 1));
    }
  }
  throw new Error('failed ' + cacheName);
}

const round1 = x => Math.round(x * 10) / 10;

async function place(p) {
  const q = `longitude=${p.lon}&latitude=${p.lat}&community=AG&format=JSON`;
  const clim = await getJson(`https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=T2M,T2M_RANGE,PRECTOTCORR&${q}`, `${p.id}-clim.json`);
  const mon = await getJson(`https://power.larc.nasa.gov/api/temporal/monthly/point?parameters=T2M,T2M_RANGE,PRECTOTCORR&start=2024&end=2025&${q}`, `${p.id}-mon.json`);
  const om = await getJson(`https://archive-api.open-meteo.com/v1/archive?latitude=${p.lat}&longitude=${p.lon}&start_date=2024-01-01&end_date=2025-12-31` +
    '&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum&timezone=Asia%2FTbilisi', `${p.id}-om.json`);

  const C = clim.properties.parameter, M = mon.properties.parameter, D = om.daily;
  // Open-Meteo 2024–2025: თვიური საშუალოები
  const acc = MONTHS.map(() => ({ hi: [], lo: [], pr: 0, snowDays: 0, n: 0 }));
  D.time.forEach((t, i) => {
    const m = Number(t.slice(5, 7)) - 1, a = acc[m];
    if (D.temperature_2m_max[i] != null) a.hi.push(D.temperature_2m_max[i]);
    if (D.temperature_2m_min[i] != null) a.lo.push(D.temperature_2m_min[i]);
    a.pr += D.precipitation_sum[i] || 0;
    if ((D.snowfall_sum[i] || 0) >= 1) a.snowDays++;
    a.n++;
  });
  const mean = v => v.reduce((s, x) => s + x, 0) / v.length;
  const years = 2;
  let omPrTot = 0, nasaPrTot = 0;
  const months = MONTHS.map((K, m) => {
    // NASA 2024–2025 იმავე თვეებისთვის
    const k24 = `2024${String(m + 1).padStart(2, '0')}`, k25 = `2025${String(m + 1).padStart(2, '0')}`;
    const nT = (M.T2M[k24] + M.T2M[k25]) / 2, nR = (M.T2M_RANGE[k24] + M.T2M_RANGE[k25]) / 2;
    const nPr = (M.PRECTOTCORR[k24] + M.PRECTOTCORR[k25]) / 2 * DAYS[m];
    const a = acc[m];
    const omHi = mean(a.hi), omLo = mean(a.lo), omPr = a.pr / years;
    omPrTot += omPr; nasaPrTot += nPr;
    const cHi = C.T2M[K] + C.T2M_RANGE[K] / 2, cLo = C.T2M[K] - C.T2M_RANGE[K] / 2;
    return {
      hi: round1(cHi + (omHi - (nT + nR / 2))),
      lo: round1(cLo + (omLo - (nT - nR / 2))),
      prNasa: C.PRECTOTCORR[K] * DAYS[m],
      snowDays: round1(a.snowDays / years)
    };
  });
  const ratio = nasaPrTot > 0 ? omPrTot / nasaPrTot : 1;
  months.forEach(m => { m.pr = Math.round(m.prNasa * ratio); delete m.prNasa; });
  return { id: p.id, elev: p.elev, gridElev: Math.round(clim.geometry.coordinates[2]), months, annualPr: months.reduce((s, m) => s + m.pr, 0) };
}

(async () => {
  const out = {};
  for (const p of places) {
    out[p.id] = await place(p);
    const j = out[p.id].months;
    console.log(p.id.padEnd(15), 'jan', j[0].hi, '/', j[0].lo, ' jul', j[6].hi, '/', j[6].lo, ' pr', out[p.id].annualPr, 'grid', out[p.id].gridElev);
    await sleep(700);
  }
  const meta = { period: '2001–2025', method: 'NASA POWER climatology, bias-corrected with Open-Meteo ERA5 (2024–2025)', built: new Date().toISOString().slice(0, 10) };
  fs.writeFileSync(path.join(ROOT, 'data/climate.json'), JSON.stringify({ meta, places: out }) + '\n');
  console.log('done', Object.keys(out).length);
})();
