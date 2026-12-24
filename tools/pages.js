// საიტის გვერდების აწყობა template.html-იდან:
//   /            /en/            /ru/             — მთავარი გვერდები სამ ენაზე
//   /{ადგილი}/   /en/{ადგილი}/   /ru/{ადგილი}/    — 62 ადგილის გვერდი, თითოეულს უნიკალური შიგთავსით
//   sitemap.xml, robots.txt
// გაშვება: node tools/pages.js         — ფაილების შექმნა/განახლება
//          node tools/pages.js --check — მხოლოდ შემოწმება, რომ ფაილები template.html-თან და მონაცემებთან შესაბამისობაშია
const fs = require('fs');
const path = require('path');
const I = require('../js/i18n.js');
const A = require('../js/astro.js');
const places = require('../data/places.json');
const climate = require('../data/climate.json');
const PRIVACY = require('./privacy.js');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://5amindi.ge';
const LANGS = ['ka', 'en', 'ru'];

/* ---------- ტექსტები ---------- */

const REGIONS = {
  tbilisi: ['თბილისი', 'Tbilisi', 'Тбилиси', 'თბილისში', 'in Tbilisi', 'в Тбилиси'],
  adjara: ['აჭარა', 'Adjara', 'Аджария', 'აჭარაში', 'in Adjara', 'в Аджарии'],
  guria: ['გურია', 'Guria', 'Гурия', 'გურიაში', 'in Guria', 'в Гурии'],
  samegrelo: ['სამეგრელო', 'Samegrelo', 'Самегрело', 'სამეგრელოში', 'in Samegrelo', 'в Самегрело'],
  imereti: ['იმერეთი', 'Imereti', 'Имеретия', 'იმერეთში', 'in Imereti', 'в Имеретии'],
  racha: ['რაჭა-ლეჩხუმი', 'Racha-Lechkhumi', 'Рача-Лечхуми', 'რაჭა-ლეჩხუმში', 'in Racha-Lechkhumi', 'в Раче-Лечхуми'],
  svaneti: ['სვანეთი', 'Svaneti', 'Сванетия', 'სვანეთში', 'in Svaneti', 'в Сванетии'],
  shida: ['შიდა ქართლი', 'Shida Kartli', 'Шида-Картли', 'შიდა ქართლში', 'in Shida Kartli', 'в Шида-Картли'],
  mtskheta: ['მცხეთა-მთიანეთი', 'Mtskheta-Mtianeti', 'Мцхета-Мтианети', 'მცხეთა-მთიანეთში', 'in Mtskheta-Mtianeti', 'в Мцхета-Мтианети'],
  kvemo: ['ქვემო ქართლი', 'Kvemo Kartli', 'Квемо-Картли', 'ქვემო ქართლში', 'in Kvemo Kartli', 'в Квемо-Картли'],
  kakheti: ['კახეთი', 'Kakheti', 'Кахетия', 'კახეთში', 'in Kakheti', 'в Кахетии'],
  samtskhe: ['სამცხე-ჯავახეთი', 'Samtskhe-Javakheti', 'Самцхе-Джавахети', 'სამცხე-ჯავახეთში', 'in Samtskhe-Javakheti', 'в Самцхе-Джавахети']
};
const REGION_ORDER = ['tbilisi', 'adjara', 'guria', 'samegrelo', 'imereti', 'racha', 'svaneti', 'shida', 'mtskheta', 'kvemo', 'kakheti', 'samtskhe'];
const LI = { ka: 0, en: 1, ru: 2 };

const MONTHS = {
  ka: ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ru: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']
};
const MONTHS_IN_RU = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];
const kaIn = w => (w.endsWith('ი') ? w.slice(0, -1) : w) + 'ში';     // თბილისი → თბილისში, მესტია → მესტიაში
const RU_IN = { anaklia: 'Анаклии', juta: 'Джуте', mtskheta: 'Мцхете', akhmeta: 'Ахмете', chiatura: 'Чиатуре', stepantsminda: 'Степанцминде' };
const ruIn = p => RU_IN[p.id] || p.ru;

const name = (p, lang) => p[lang];
const where = (p, lang) => lang === 'ka' ? kaIn(p.ka) : lang === 'en' ? 'in ' + p.en : 'в ' + ruIn(p);
const monthIn = (m, lang) => lang === 'ka' ? kaIn(MONTHS.ka[m]) : lang === 'en' ? 'in ' + MONTHS.en[m] : 'в ' + MONTHS_IN_RU[m];
const deg = v => (Math.round(v) === 0 ? 0 : Math.round(v)) + '°';

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function prefix(lang) { return lang === 'ka' ? '/' : `/${lang}/`; }
function urlOf(lang, id) { return SITE + prefix(lang) + (id ? id + '/' : ''); }

/* ---------- კლიმატის ანალიზი ---------- */

function analyze(p) {
  const c = climate.places[p.id];
  const ms = c.months;
  const idx = [...Array(12).keys()];
  const warm = idx.reduce((a, b) => (ms[b].hi > ms[a].hi ? b : a), 0);
  const cold = idx.reduce((a, b) => (ms[b].lo < ms[a].lo ? b : a), 0);
  const wet = idx.reduce((a, b) => (ms[b].pr > ms[a].pr ? b : a), 0);
  // თოვლის თვეები: სიცივე ან ბოლო წლებში თოვლის დღეები; ზღვისპირას — მხოლოდ თუ თოვლი ხშირია
  const snow = p.type === 'sea'
    ? idx.filter(m => ms[m].snowDays >= 3 && ms[m].lo <= 2)
    : idx.filter(m => ms[m].lo <= -2 || ms[m].snowDays >= 2);
  const snowRare = p.type === 'sea' && snow.length < 2;
  // სასიამოვნო თვეები: თბილი, არა ცხელი
  const nice = idx.filter(m => ms[m].hi >= 18 && ms[m].hi <= 28);
  const beach = idx.filter(m => ms[m].hi >= 23);
  // სათხილამურო სეზონი: ხშირი თოვლი (6+ დღე თვეში) და ცივი დღე (მაქს. ≤5°)
  const ski = idx.filter(m => ms[m].snowDays >= 6 && ms[m].hi <= 5);
  // დღის ხანგრძლივობა ყოველი თვის 15-ში
  const day = idx.map(m => {
    const s = A.sunTimes(`2026-${String(m + 1).padStart(2, '0')}-15`, p.lat, p.lon);
    const mins = Math.round(s.dayLength / 60000);
    return Math.floor(mins / 60) + ':' + String(mins % 60).padStart(2, '0');
  });
  return { c, ms, warm, cold, wet, snow: snowRare ? [] : snow, nice, beach, ski, day };
}

// თვეების დიაპაზონი („დეკემბერი–მარტი“), ზამთრის გადასვლის გათვალისწინებით
function monthRange(list, lang) {
  if (!list.length) return '';
  const set = new Set(list);
  let start = list[0];
  if (set.size < 12) { start = list.find(m => !set.has((m + 11) % 12)); if (start == null) start = list[0]; }
  let end = start;
  while (set.has((end + 1) % 12) && (end + 1) % 12 !== start) end = (end + 1) % 12;
  const covered = []; for (let m = start; ; m = (m + 1) % 12) { covered.push(m); if (m === end) break; }
  if (covered.length !== set.size) return list.map(m => MONTHS[lang][m]).join(', ');
  return start === end ? MONTHS[lang][start] : MONTHS[lang][start] + '–' + MONTHS[lang][end];
}

/* ---------- ადგილის გვერდის შიგთავსი ---------- */

const T = {
  ka: {
    h: p => `ამინდი და კლიმატი — ${p.ka}`,
    where: (p, r) => p.id === 'tbilisi' ? 'თბილისი საქართველოს დედაქალაქია,' : `${p.ka} მდებარეობს ${r},`,
    elev: e => `ზღვის დონიდან დაახლოებით ${e} მეტრზე.`,
    type: { sea: 'შავი ზღვის სანაპიროა: ზაფხული თბილი და ნოტიოა, ზამთარი — რბილი.', mountain: 'მთიანი ადგილია: ზამთარი ცივი და თოვლიანია, ზაფხული — გრილი.', city: '' },
    warmCold: (a, p) => `ყველაზე თბილი თვეა ${MONTHS.ka[a.warm]} (საშუალო მაქსიმუმი ${deg(a.ms[a.warm].hi)}), ყველაზე ცივი — ${MONTHS.ka[a.cold]} (საშუალო მინიმუმი ${deg(a.ms[a.cold].lo)}).`,
    rain: a => `წელიწადში საშუალოდ ${a.c.annualPr} მმ ნალექი მოდის, ყველაზე მეტი — ${monthIn(a.wet, 'ka')}.`,
    snow: r => `თოვლი ჩვეულებრივ ${r}-ში მოდის.`.replace('-ში მოდის', ' პერიოდში მოდის'),
    app: p => `ამ გვერდზე ნახავ ხუთი წყაროს — yr.no, ECMWF, GFS, ICON და UK Met Office — საათობრივ და 7-დღიან პროგნოზს ${kaIn(p.ka)} და მათ საერთო შედეგს.`,
    tableH: p => `კლიმატი თვეების მიხედვით — ${p.ka}`,
    cols: ['თვე', 'მაქს.', 'მინ.', 'ნალექი', 'დღე'],
    mm: 'მმ',
    note: 'მაქს./მინ. — დღის საშუალო მაქსიმალური და მინიმალური ტემპერატურა; დღე — დღის ხანგრძლივობა თვის 15 რიცხვში. მიახლოებითი საშუალოები 2001–2025 წლებისთვის: NASA POWER, დაზუსტებული Open-Meteo-ს (ERA5) ადგილობრივი მონაცემით.',
    faqH: 'ხშირი კითხვები',
    q: [
      p => [`როგორი ამინდია ახლა ${kaIn(p.ka)}?`, `მიმდინარე ამინდი და პროგნოზი ამ გვერდის თავშია: ხუთი წყაროს საერთო შედეგი, საათობრივად და 7 დღით, გაფრთხილებებითა და „რა ჩავიცვა“ რჩევით.`],
      (p, a) => [`რომელია ყველაზე თბილი თვე ${kaIn(p.ka)}?`, `${MONTHS.ka[a.warm]}: საშუალო მაქსიმუმი ${deg(a.ms[a.warm].hi)}, საშუალო მინიმუმი ${deg(a.ms[a.warm].lo)}.`],
      (p, a) => [`რამდენად ცივა ${kaIn(p.ka)} ზამთარში?`, `ყველაზე ცივი თვეა ${MONTHS.ka[a.cold]}: საშუალო მინიმუმი ${deg(a.ms[a.cold].lo)}, მაქსიმუმი ${deg(a.ms[a.cold].hi)}.` + (a.snow.length ? ` თოვლი ჩვეულებრივ ${monthRange(a.snow, 'ka')} პერიოდშია.` : ' თოვლი იშვიათია.')],
      (p, a) => [`როდის ჯობია ${kaIn(p.ka)} წასვლა?`, bestTime(p, a, 'ka')],
      () => ['რამდენად ზუსტია პროგნოზი?', 'პროგნოზი ხუთი დამოუკიდებელი წყაროს საერთო შედეგია: ტემპერატურისთვის მედიანა, ამინდის ტიპისთვის ხმათა უმრავლესობა. „სიზუსტე“ ჩანართში ჩანს, რომელი წყარო იყო ყველაზე ზუსტი ბოლო 7 დღეში.']
    ],
    best: { beach: r => `საზღვაო სეზონი: ${r}.`, ski: r => `სათხილამურო სეზონი: ${r}.`, nice: r => `სასეირნოდ ყველაზე სასიამოვნო თვეები: ${r}.`, none: 'ამინდი წლის განმავლობაში საკმაოდ მკაცრია — წასვლამდე პროგნოზი ნახე.' },
    title: p => `ამინდი ${kaIn(p.ka)} — 5 პროგნოზი ერთად | ხუთი ამინდი`,
    desc: (p, a) => `ამინდის პროგნოზი ${kaIn(p.ka)}: საათობრივი და 7-დღიანი, ხუთი წყარო (yr.no, ECMWF, GFS, ICON, UK Met Office) და მათი საერთო შედეგი. კლიმატი: ${MONTHS.ka[a.warm]} ~${deg(a.ms[a.warm].hi)}, ${MONTHS.ka[a.cold]} ~${deg(a.ms[a.cold].lo)}.`,
    home: 'მთავარი'
  },
  en: {
    h: p => `Weather and climate in ${p.en}`,
    where: (p, r) => p.id === 'tbilisi' ? 'Tbilisi is the capital of Georgia,' : `${p.en} is ${r}, Georgia,`,
    elev: e => `about ${e} m above sea level.`,
    type: { sea: 'It is on the Black Sea coast: summers are warm and humid, winters mild.', mountain: 'It is a mountain place: winters are cold and snowy, summers cool.', city: '' },
    warmCold: a => `The warmest month is ${MONTHS.en[a.warm]} (average high ${deg(a.ms[a.warm].hi)}), the coldest is ${MONTHS.en[a.cold]} (average low ${deg(a.ms[a.cold].lo)}).`,
    rain: a => `On average ${a.c.annualPr} mm of precipitation falls per year, most of it in ${MONTHS.en[a.wet]}.`,
    snow: r => `Snow usually falls in ${r}.`,
    app: p => `This page shows the hourly and 7-day forecast for ${p.en} from five sources — yr.no, ECMWF, GFS, ICON and UK Met Office — and their consensus.`,
    tableH: p => `Climate by month in ${p.en}`,
    cols: ['Month', 'High', 'Low', 'Precip.', 'Daylight'],
    mm: 'mm',
    note: 'High/Low — average daily maximum and minimum temperature; Daylight — day length on the 15th of the month. Approximate averages for 2001–2025: NASA POWER, corrected with local Open-Meteo (ERA5) data.',
    faqH: 'Frequently asked questions',
    q: [
      p => [`What is the weather like in ${p.en} now?`, 'The current weather and forecast are at the top of this page: the consensus of five sources, hourly and for 7 days, with warnings and what-to-wear advice.'],
      (p, a) => [`What is the warmest month in ${p.en}?`, `${MONTHS.en[a.warm]}: average high ${deg(a.ms[a.warm].hi)}, average low ${deg(a.ms[a.warm].lo)}.`],
      (p, a) => [`How cold is ${p.en} in winter?`, `The coldest month is ${MONTHS.en[a.cold]}: average low ${deg(a.ms[a.cold].lo)}, average high ${deg(a.ms[a.cold].hi)}.` + (a.snow.length ? ` Snow usually falls in ${monthRange(a.snow, 'en')}.` : ' Snow is rare.')],
      (p, a) => [`When is the best time to visit ${p.en}?`, bestTime(p, a, 'en')],
      () => ['How accurate is the forecast?', 'It is the consensus of five independent sources: the median for temperature and a majority vote for the weather type. The Accuracy tab shows which source was most accurate over the last 7 days.']
    ],
    best: { beach: r => `Beach season: ${r}.`, ski: r => `Ski season: ${r}.`, nice: r => `The most pleasant months for walks and sightseeing: ${r}.`, none: 'The weather is harsh for much of the year — check the forecast before you go.' },
    title: p => `Weather in ${p.en}, Georgia — 5 forecasts in one | Five Weather`,
    desc: (p, a) => `Weather forecast for ${p.en}, Georgia: hourly and 7-day, five sources (yr.no, ECMWF, GFS, ICON, UK Met Office) and their consensus. Climate: ${MONTHS.en[a.warm]} ~${deg(a.ms[a.warm].hi)}, ${MONTHS.en[a.cold]} ~${deg(a.ms[a.cold].lo)}.`,
    home: 'Home'
  },
  ru: {
    h: p => `Погода и климат: ${p.ru}`,
    where: (p, r) => p.id === 'tbilisi' ? 'Тбилиси — столица Грузии,' : `${p.ru} находится ${r},`,
    elev: e => `примерно на высоте ${e} м над уровнем моря.`,
    type: { sea: 'Это побережье Чёрного моря: лето тёплое и влажное, зима мягкая.', mountain: 'Это горное место: зима холодная и снежная, лето прохладное.', city: '' },
    warmCold: a => `Самый тёплый месяц — ${MONTHS.ru[a.warm]} (средний максимум ${deg(a.ms[a.warm].hi)}), самый холодный — ${MONTHS.ru[a.cold]} (средний минимум ${deg(a.ms[a.cold].lo)}).`,
    rain: a => `В среднем за год выпадает ${a.c.annualPr} мм осадков, больше всего — в ${MONTHS_IN_RU[a.wet]}.`,
    snow: r => `Снег обычно выпадает в период: ${r}.`,
    app: p => `На этой странице — почасовой и 7-дневный прогноз погоды ${where(p, 'ru')} от пяти источников (yr.no, ECMWF, GFS, ICON, UK Met Office) и их общий итог.`,
    tableH: p => `Климат по месяцам: ${p.ru}`,
    cols: ['Месяц', 'Макс.', 'Мин.', 'Осадки', 'День'],
    mm: 'мм',
    note: 'Макс./Мин. — средняя дневная максимальная и минимальная температура; День — продолжительность светового дня 15-го числа. Приблизительные средние за 2001–2025 годы: NASA POWER, уточнённые местными данными Open-Meteo (ERA5).',
    faqH: 'Частые вопросы',
    q: [
      p => [`Какая сейчас погода ${where(p, 'ru')}?`, 'Текущая погода и прогноз — вверху этой страницы: общий итог пяти источников, почасово и на 7 дней, с предупреждениями и советом, что надеть.'],
      (p, a) => [`Какой самый тёплый месяц ${where(p, 'ru')}?`, `${cap(MONTHS.ru[a.warm])}: средний максимум ${deg(a.ms[a.warm].hi)}, средний минимум ${deg(a.ms[a.warm].lo)}.`],
      (p, a) => [`Насколько холодно ${where(p, 'ru')} зимой?`, `Самый холодный месяц — ${MONTHS.ru[a.cold]}: средний минимум ${deg(a.ms[a.cold].lo)}, максимум ${deg(a.ms[a.cold].hi)}.` + (a.snow.length ? ` Снег обычно бывает в период: ${monthRange(a.snow, 'ru')}.` : ' Снег бывает редко.')],
      (p, a) => [`Когда лучше ехать ${p.type === 'city' ? 'в' : 'в'} ${ruAcc(p)}?`, bestTime(p, a, 'ru')],
      () => ['Насколько точен прогноз?', 'Это общий итог пяти независимых источников: медиана для температуры и большинство голосов для типа погоды. Во вкладке «Точность» видно, какой источник был точнее всего за последние 7 дней.']
    ],
    best: { beach: r => `Пляжный сезон: ${r}.`, ski: r => `Горнолыжный сезон: ${r}.`, nice: r => `Самые приятные месяцы для прогулок: ${r}.`, none: 'Погода суровая большую часть года — посмотрите прогноз перед поездкой.' },
    title: p => `Погода ${where(p, 'ru')}, Грузия — 5 прогнозов сразу | Пять погод`,
    desc: (p, a) => `Прогноз погоды ${where(p, 'ru')}: почасовой и на 7 дней, пять источников (yr.no, ECMWF, GFS, ICON, UK Met Office) и их общий итог. Климат: ${MONTHS.ru[a.warm]} ~${deg(a.ms[a.warm].hi)}, ${MONTHS.ru[a.cold]} ~${deg(a.ms[a.cold].lo)}.`,
    home: 'Главная'
  }
};
// დიდი პირველი ასო მხოლოდ ლათინურ/კირილიცაზე — ქართულში toUpperCase მხედრულს მთავრულად აქცევს
function cap(s) { return /^[a-zа-яё]/i.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
// „ехать в Анаклию“ — винительный падеж для несклоняемых совпадает с именительным
const RU_ACC = { anaklia: 'Анаклию', juta: 'Джуту', mtskheta: 'Мцхету', akhmeta: 'Ахмету', chiatura: 'Чиатуру', stepantsminda: 'Степанцминду' };
function ruAcc(p) { return RU_ACC[p.id] || p.ru; }

function bestTime(p, a, lang) {
  const b = T[lang].best;
  const parts = [];
  if (p.type === 'sea' && a.beach.length) parts.push(b.beach(monthRange(a.beach, lang)));
  if (p.type === 'mountain' && a.ski.length) parts.push(b.ski(monthRange(a.ski, lang)));
  if (a.nice.length) parts.push(b.nice(monthRange(a.nice, lang)));
  return parts.length ? parts.join(' ') : b.none;
}

function placeContent(p, lang) {
  const t = T[lang], a = analyze(p);
  const regionWhere = REGIONS[p.region][3 + LI[lang]];
  const intro = [
    t.where(p, regionWhere) + ' ' + t.elev(p.elev),
    t.type[p.type],
    t.warmCold(a, p),
    t.rain(a),
    a.snow.length ? t.snow(monthRange(a.snow, lang)) : '',
    t.app(p)
  ].filter(Boolean).join(' ');
  const rows = a.ms.map((m, i) => `<tr${i === a.warm || i === a.cold ? ' class="hl"' : ''}><td>${cap(MONTHS[lang][i])}</td><td>${deg(m.hi)}</td><td>${deg(m.lo)}</td><td>${m.pr} ${t.mm}</td><td>${a.day[i]}</td></tr>`).join('\n            ');
  const faq = t.q.map(f => f(p, a));
  const html = `      <section class="card place-info" aria-labelledby="h-place-info">
        <h2 id="h-place-info">${esc(t.h(p))}</h2>
        <p class="lead">${esc(intro)}</p>
        <h3>${esc(t.tableH(p))}</h3>
        <div class="table-wrap">
          <table class="climate">
            <thead><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
            <tbody>
            ${rows}
            </tbody>
          </table>
        </div>
        <p class="hint">${esc(t.note)}</p>
        <h3>${esc(t.faqH)}</h3>
        <div class="faq">
          ${faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('\n          ')}
        </div>
      </section>
`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.home, item: urlOf(lang, '') },
      { '@type': 'ListItem', position: 2, name: name(p, lang), item: urlOf(lang, p.id) }
    ] }
  ];
  return { html, ld, title: t.title(p), desc: t.desc(p, a) };
}

/* ---------- მთავარი გვერდები ---------- */

const HOME = {
  ka: {
    title: 'ამინდი — 5 პროგნოზი ერთად | ხუთი ამინდი',
    desc: 'ამინდის პროგნოზი თბილისში, ბათუმში და მთელ საქართველოში: yr.no, ECMWF, GFS, ICON და UK Met Office ერთ ეკრანზე და მათი საერთო შედეგი. საათობრივი და 7-დღიანი პროგნოზი, გაფრთხილებები, მთის უღელტეხილები.',
    app: 'ამინდის პროგნოზი საქართველოში: ხუთი წყაროს (yr.no, ECMWF, GFS, ICON, UK Met Office) პროგნოზი და მათი საერთო შედეგი.',
    h: 'ამინდი საქართველოში',
    lead: 'ხუთი ამინდი ერთ ეკრანზე აჩვენებს ხუთი ცნობილი წყაროს პროგნოზს და ითვლის მათ საერთო შედეგს — ასე ერთი წყაროს შეცდომა პროგნოზს ვერ აფუჭებს. აირჩიე ქალაქი, კურორტი ან მთის ადგილი ქვემოთ, ან მოძებნე ნებისმიერი ადგილი ზემოთ.'
  },
  en: {
    title: 'Weather in Georgia — 5 forecasts in one | Five Weather',
    desc: 'Weather forecast for Tbilisi, Batumi and all of Georgia: yr.no, ECMWF, GFS, ICON and UK Met Office on one screen, plus their consensus. Hourly and 7-day forecasts, warnings, mountain passes.',
    app: 'Weather forecast for Georgia: five sources (yr.no, ECMWF, GFS, ICON, UK Met Office) and their consensus.',
    h: 'Weather in Georgia',
    lead: 'Five Weather shows the forecasts of five well-known sources on one screen and works out their consensus, so one source\'s mistake cannot spoil the forecast. Pick a city, resort or mountain place below, or search for any place above.'
  },
  ru: {
    title: 'Погода в Грузии — 5 прогнозов сразу | Пять погод',
    desc: 'Прогноз погоды в Тбилиси, Батуми и по всей Грузии: yr.no, ECMWF, GFS, ICON и UK Met Office на одном экране и их общий итог. Почасовой и 7-дневный прогноз, предупреждения, горные перевалы.',
    app: 'Прогноз погоды в Грузии: пять источников (yr.no, ECMWF, GFS, ICON, UK Met Office) и их общий итог.',
    h: 'Погода в Грузии',
    lead: '«Пять погод» показывает прогнозы пяти известных источников на одном экране и считает их общий итог, поэтому ошибка одного источника не портит прогноз. Выберите город, курорт или горное место ниже или найдите любое место через поиск.'
  }
};

function homeContent(lang) {
  const h = HOME[lang];
  return `      <section class="card place-info" aria-labelledby="h-place-info">
        <h2 id="h-place-info">${esc(h.h)}</h2>
        <p class="lead">${esc(h.lead)}</p>
      </section>
`;
}

/* ---------- საერთო ნაწილები ---------- */

const NAV_H = { ka: 'ამინდი ქალაქებსა და კურორტებზე', en: 'Weather in cities and resorts', ru: 'Погода в городах и на курортах' };
const OG_LOCALE = { ka: 'ka_GE', en: 'en_US', ru: 'ru_RU' };
const SITE_NAME = { ka: 'ხუთი ამინდი', en: 'Five Weather', ru: 'Пять погод' };
const LANG_LINK = { ka: 'ქართული', en: 'English', ru: 'Русский' };

function citiesNav(lang, currentId) {
  const groups = REGION_ORDER.map(r => {
    const list = places.filter(p => p.region === r);
    if (!list.length) return '';
    const links = list.map(p => `<a href="${prefix(lang)}${p.id}/" data-city-link="${p.id}"${p.id === currentId ? ' aria-current="page"' : ''}>${esc(name(p, lang))}</a>`).join(' ');
    return `        <p><b>${esc(REGIONS[r][LI[lang]])}:</b> ${links}</p>`;
  }).filter(Boolean).join('\n');
  return `    <nav class="cities-nav" aria-labelledby="h-cities">
      <h2 id="h-cities">${esc(NAV_H[lang])}</h2>
${groups}
    </nav>
`;
}

function seoHead(lang, id, title, desc, extraLd) {
  const url = urlOf(lang, id);
  const alt = LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${urlOf(l, id)}">`).join('\n') +
    `\n  <link rel="alternate" hreflang="x-default" href="${urlOf('ka', id)}">`;
  const app = { '@context': 'https://schema.org', '@type': 'WebApplication', name: SITE_NAME[lang], alternateName: '5amindi', url: urlOf(lang, ''),
    description: HOME[lang].app, applicationCategory: 'WeatherApplication', operatingSystem: 'Android, iOS, Windows, macOS',
    inLanguage: lang, image: SITE + '/icons/og-image.jpg', offers: { '@type': 'Offer', price: '0', priceCurrency: 'GEL' } };
  // საიტის სახელი Google-ის შედეგებში („ხუთი ამინდი“ და არა „5amindi.ge“) — მხოლოდ მთავარ გვერდზე იკითხება
  const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME.ka, alternateName: ['Five Weather', '5amindi', '5amindi.ge'], url: SITE + '/' };
  const lds = (lang === 'ka' && !id ? [site] : []).concat([app], extraLd || []);
  return `  <meta name="description" content="${esc(desc)}">
  <title>${esc(title)}</title>
  <link rel="canonical" href="${url}">
${alt}
  <!-- ბმულის გაზიარებისას (Facebook, Messenger, Viber) ნაჩვენები ბარათი -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="${esc(SITE_NAME[lang])}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${SITE}/icons/og-image.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="${OG_LOCALE[lang]}">
  <meta name="twitter:card" content="summary_large_image">
${lds.map(o => `  <script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
`;
}

// HTML-ის სტატიკური ტექსტის თარგმნა: data-i18n ელემენტები, placeholder-ები და title-ები
function translate(html, lang) {
  if (lang === 'ka') return html;
  const D = I.D[lang];
  html = html.replace(/<(\w+)([^>]*?)\sdata-i18n="(\w+)"([^>]*)>([\s\S]*?)<\/\1>/g, (all, tag, a1, key, a2) =>
    typeof D[key] === 'string' ? `<${tag}${a1} data-i18n="${key}"${a2}>${D[key]}</${tag}>` : all);
  html = html.replace(/data-i18n-ph="(\w+)" placeholder="[^"]*"/g, (all, key) => `data-i18n-ph="${key}" placeholder="${esc(D[key])}"`);
  html = html.replace(/data-i18n-title="(\w+)" title="[^"]*" aria-label="[^"]*"/g, (all, key) => `data-i18n-title="${key}" title="${esc(D[key])}" aria-label="${esc(D[key])}"`);
  return html;
}

function fill(template, lang, opts) {
  let html = translate(template, lang);
  const must = (k, v) => { if (!html.includes(k)) throw new Error('template.html-ში არ არის ' + k); html = html.replace(k, v); };
  must('{{LANG}}', lang);
  // მთავარი სათაური (H1) — ადგილის სახელი; JS შემდეგ არჩეულ ადგილს აჩვენებს
  must('{{PLACE_NAME}}', esc(opts.place ? name(opts.place, lang) : HOME[lang].h));
  must('  <!-- SEO_HEAD -->\n', seoHead(lang, opts.id, opts.title, opts.desc, opts.ld));
  must('      <!-- PLACE_CONTENT -->\n', opts.content);
  must('    <!-- CITIES_NAV -->\n', citiesNav(lang, opts.id));
  must('    <!-- PRIVACY_LINK -->\n', `    <p><a href="${prefix(lang)}privacy/">${esc(PRIVACY[lang].link)}</a></p>\n`);
  const page = { lang, slug: opts.id || '', urls: Object.fromEntries(LANGS.map(l => [l, prefix(l) + (opts.id ? opts.id + '/' : '')])) };
  const city = opts.place ? `\n  <script>window.APP_CITY = ${JSON.stringify({ id: opts.place.id, names: { ka: opts.place.ka, en: opts.place.en, ru: opts.place.ru }, lat: opts.place.lat, lon: opts.place.lon })};</script>` : '';
  must('  <!-- PAGE_SCRIPT -->\n', `  <script>window.APP_PAGE = ${JSON.stringify(page)};</script>${city}\n`);
  // ქვესაქაღალდეში მყოფ გვერდებს ფარდობითი მისამართები (css/, js/) საიტის ძირიდან უნდა წაეკითხოთ
  if (opts.id || lang !== 'ka') html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <base href="/">');
  return html.replace('<!doctype html>\n', '<!doctype html>\n<!-- ავტომატურად შექმნილია: node tools/pages.js (template.html-იდან) — ხელით ნუ შეცვლი -->\n');
}

// კონფიდენციალურობის გვერდი: ცალკე, მარტივი, აპის სკრიპტებისა და სტატისტიკის გარეშე
function privacyPage(lang) {
  const p = PRIVACY[lang];
  const block = x => Array.isArray(x) ? `<ul>${x.map(i => `<li>${i}</li>`).join('')}</ul>` : `<p>${x}</p>`;
  const url = urlOf(lang, 'privacy');
  const others = LANGS.filter(l => l !== lang).map(l => `<a href="${prefix(l)}privacy/" hreflang="${l}">${LANG_LINK[l]}</a>`).join(' · ');
  return `<!doctype html>
<!-- ავტომატურად შექმნილია: node tools/pages.js (tools/privacy.js-იდან) — ხელით ნუ შეცვლი -->
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(p.title)}</title>
  <meta name="description" content="${esc(p.desc)}">
  <link rel="canonical" href="${url}">
${LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${urlOf(l, 'privacy')}">`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${urlOf('ka', 'privacy')}">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/icons/favicon.svg" type="image/svg+xml" sizes="any">
  <link rel="stylesheet" href="/css/style.css">
  <script>try { var t = localStorage.getItem('wx-theme-v1'); if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t); } catch (e) {}</script>
</head>
<body>
  <main class="wrap legal">
    <p class="legal-nav"><a href="${prefix(lang)}">${esc(p.back)}</a><span>${others}</span></p>
    <h1>${esc(p.h)}</h1>
    <p class="hint">${esc(p.updated)}</p>
    <section class="card">
      <h2>${esc(p.shortH)}</h2>
      <ul>${p.short.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    </section>
${p.s.map(([h, body]) => `    <section>\n      <h2>${esc(h)}</h2>\n      ${body.map(block).join('\n      ')}\n    </section>`).join('\n')}
  </main>
</body>
</html>
`;
}

function build() {
  const template = fs.readFileSync(path.join(ROOT, 'template.html'), 'utf8');
  const files = {};
  for (const lang of LANGS) {
    const h = HOME[lang];
    files[`${lang === 'ka' ? '' : lang + '/'}index.html`] = fill(template, lang, { id: '', title: h.title, desc: h.desc, content: homeContent(lang) });
    for (const p of places) {
      const c = placeContent(p, lang);
      files[`${lang === 'ka' ? '' : lang + '/'}${p.id}/index.html`] = fill(template, lang, { id: p.id, place: p, title: c.title, desc: c.desc, content: c.html, ld: c.ld });
    }
  }
  for (const lang of LANGS) files[`${lang === 'ka' ? '' : lang + '/'}privacy/index.html`] = privacyPage(lang);
  const urls = [];
  for (const id of [''].concat(places.map(p => p.id), 'privacy')) {
    for (const lang of LANGS) urls.push({ loc: urlOf(lang, id), id });
  }
  files['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    urls.map(u => `  <url>\n    <loc>${u.loc}</loc>\n` +
      LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlOf(l, u.id)}"/>`).join('\n') +
      `\n    <changefreq>${u.id === 'privacy' ? 'yearly' : 'hourly'}</changefreq>\n    <priority>${u.id === 'privacy' ? '0.1' : u.id ? '0.8' : '1.0'}</priority>\n  </url>`).join('\n') + '\n</urlset>\n';
  files['robots.txt'] = `User-agent: *\nAllow: /\nDisallow: /template.html\nDisallow: /tools/\n\nSitemap: ${SITE}/sitemap.xml\n`;
  return files;
}

module.exports = { build, analyze, monthRange, kaIn };

if (require.main === module) {
  const files = build();
  // ძველი გვერდები, რომლებიც სიაში აღარ არის (მაგ. გადარქმეული ადგილი)
  const want = new Set(Object.keys(files));
  if (process.argv.includes('--check')) {
    const stale = Object.keys(files).filter(f => {
      const p = path.join(ROOT, f);
      return !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== files[f];
    });
    if (stale.length) { console.error('✗ განაახლე გვერდები (node tools/pages.js):', stale.slice(0, 5).join(', '), stale.length > 5 ? `+${stale.length - 5}` : ''); process.exitCode = 1; }
    else console.log(`✓ ${Object.keys(files).length} გვერდი, sitemap და robots.txt განახლებულია`);
  } else {
    for (const [f, body] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true });
      fs.writeFileSync(path.join(ROOT, f), body);
    }
    console.log('შეიქმნა', want.size, 'ფაილი');
  }
}
