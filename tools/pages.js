// ქალაქების გვერდების (/tbilisi/ ...), sitemap.xml-ისა და robots.txt-ის აწყობა index.html-იდან.
// გაშვება: node tools/pages.js         — ფაილების შექმნა/განახლება
//          node tools/pages.js --check — მხოლოდ შემოწმება, რომ ფაილები index.html-თან შესაბამისობაშია
const fs = require('fs');
const path = require('path');
const E = require('../js/extras.js');
const I = require('../js/i18n.js');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://5amindi.ge';

// ადგილობითი ბრუნვა სათაურისთვის: „ამინდი თბილისში“
const IN = {
  tbilisi: 'თბილისში', batumi: 'ბათუმში', kutaisi: 'ქუთაისში', rustavi: 'რუსთავში', zugdidi: 'ზუგდიდში',
  gori: 'გორში', poti: 'ფოთში', telavi: 'თელავში', akhaltsikhe: 'ახალციხეში', ozurgeti: 'ოზურგეთში',
  zestaponi: 'ზესტაფონში', sighnaghi: 'სიღნაღში', ambrolauri: 'ამბროლაურში', borjomi: 'ბორჯომში',
  mestia: 'მესტიაში', stepantsminda: 'სტეფანწმინდაში', gudauri: 'გუდაურში', bakuriani: 'ბაკურიანში',
  akhalkalaki: 'ახალქალაქში', kobuleti: 'ქობულეთში'
};

function esc(s) { return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

function cityPage(html, c) {
  const name = I.D.ka.cities[c.id];
  const where = IN[c.id];
  const url = `${SITE}/${c.id}/`;
  const title = `ამინდი ${where} — 5 პროგნოზი ერთად | ხუთი ამინდი`;
  const desc = `ამინდის პროგნოზი ${where}: საათობრივი და 7-დღიანი პროგნოზი, yr.no, ECMWF, GFS, ICON და UK Met Office ერთ ეკრანზე და მათი საერთო შედეგი.`;
  const swap = (from, to) => {
    if (!html.includes(from)) throw new Error('index.html-ში ვერ ვიპოვე: ' + from.slice(0, 60));
    html = html.replace(from, to);
  };
  // ფარდობითი მისამართები (css/, js/, icons/) საიტის ძირიდან უნდა წაიკითხოს
  swap('<meta charset="utf-8">', '<meta charset="utf-8">\n  <base href="/">');
  swap(/<title>[^<]*<\/title>/.exec(html)[0], `<title>${esc(title)}</title>`);
  swap(/<meta name="description" content="[^"]*">/.exec(html)[0], `<meta name="description" content="${esc(desc)}">`);
  swap('<link rel="canonical" href="https://5amindi.ge/">', `<link rel="canonical" href="${url}">`);
  swap('<meta property="og:url" content="https://5amindi.ge/">', `<meta property="og:url" content="${url}">`);
  swap(/<meta property="og:title" content="[^"]*">/.exec(html)[0], `<meta property="og:title" content="${esc(title)}">`);
  swap(/<meta property="og:description" content="[^"]*">/.exec(html)[0], `<meta property="og:description" content="${esc(desc)}">`);
  swap('<script src="js/config.js"></script>',
    `<script>window.APP_CITY = ${JSON.stringify({ id: c.id, name, lat: c.lat, lon: c.lon })};</script>\n  <script src="js/config.js"></script>`);
  // შენიშვნა doctype-ის შემდეგ — doctype-ის წინ ბრაუზერს quirks რეჟიმში გადაიყვანდა
  return html.replace('<!doctype html>\n', '<!doctype html>\n<!-- ავტომატურად შექმნილია: node tools/pages.js — ხელით ნუ შეცვლი -->\n');
}

function build() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const files = {};
  for (const c of E.CITIES_GE) files[`${c.id}/index.html`] = cityPage(html, c);
  const urls = [`${SITE}/`].concat(E.CITIES_GE.map(c => `${SITE}/${c.id}/`));
  files['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(u => `  <url><loc>${u}</loc><changefreq>hourly</changefreq><priority>${u === SITE + '/' ? '1.0' : '0.8'}</priority></url>`).join('\n') +
    '\n</urlset>\n';
  files['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
  return files;
}

const files = build();
if (process.argv.includes('--check')) {
  const stale = Object.keys(files).filter(f => {
    const p = path.join(ROOT, f);
    return !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== files[f];
  });
  if (stale.length) { console.error('✗ განაახლე გვერდები (node tools/pages.js):', stale.slice(0, 5).join(', ')); process.exitCode = 1; }
  else console.log('✓ ქალაქების გვერდები, sitemap და robots.txt განახლებულია');
} else {
  for (const [f, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true });
    fs.writeFileSync(path.join(ROOT, f), body);
  }
  console.log('შეიქმნა', Object.keys(files).length, 'ფაილი');
}
