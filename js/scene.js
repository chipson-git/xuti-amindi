/*
 * ქალაქის 3D სცენა მთავარ ბარათზე: სურათი (img/scenes/) ამინდისა და დღის დროის მიხედვით,
 * ზემოდან კი canvas-ზე მოძრავი ღრუბელი, წვიმა, თოვლი, ნისლი, ელვა, მზე და მთვარე.
 * სცენის გარეშე ადგილებზე ბარათი ჩვეულებრივად რჩება.
 */
(function (root) {
  'use strict';

  var MIN = 60000;
  // r — რამდენი გრადუსის რადიუსში ითვლება ადგილი ამ ქალაქად (0.12° ≈ 10–13 კმ)
  var PLACES = [
    { id: 'tbilisi', lat: 41.7151, lon: 44.8271, r: 0.12 },
    { id: 'mestia', lat: 43.0453, lon: 42.7297, r: 0.07 },
    { id: 'batumi', lat: 41.6168, lon: 41.6367, r: 0.06 }
  ];

  // სურათის მარცხენა და მარჯვენა კიდის ფერები ზემოდან ქვემოთ — ფართო ეკრანზე ფონს აგრძელებს (tools/scenes.py)
  var EDGES = {
    tbilisi: {
      'day': ['#d3dce5 #d2dbe4 #d8dfe5 #dce4e8 #dce4e7 #d6dde5 #d2dae1', '#d2dde3 #d1dae1 #d7dee5 #dbe3e7 #d8e2e5 #d5dce4 #d1dae1'],
      'night': ['#0c141f #0d161f #131c2b #142030 #141f30 #101a26 #0f1521', '#0f1722 #0f1522 #151d2c #152233 #152131 #141c27 #101823'],
      'golden': ['#717888 #938992 #b39593 #f3d1ac #f6d4ae #e9c39e #e1ba9d', '#677790 #778294 #a8959a #d1afa5 #d2ae9f #cfab9d #c8a89d'],
      'rain': ['#687989 #738593 #8899a3 #92a2af #95a3ad #7f919d #778997', '#68798a #738694 #8797a4 #92a2ae #93a1ac #80909d #768896'],
      'rain-night': ['#0b131f #0c141f #131a2a #161f30 #121e2f #101823 #0d1520', '#0e1621 #0e1621 #131a2a #172131 #142131 #121a27 #0e1420'],
      'snow': ['#d3dce3 #d2dce5 #dadfe5 #dee4e9 #dde7e9 #d6dde5 #d4dbe3', '#d2dbe2 #d2dce3 #d7dde8 #dbe3e8 #dae4e6 #d5dce5 #d2dbe2'],
      'snow-night': ['#0b131e #0d1321 #131c2d #172435 #182535 #131c2b #0f1722', '#0d131f #0f1621 #151f2f #192438 #192535 #151d2f #111924'],
      'frost': ['#c7d9e7 #c9dbe9 #d3e0e9 #d8e5ed #d7e4ec #cbdce6 #c9d9e6', '#c6d8e6 #c7d9e7 #d2dfe8 #d6e3eb #d4e3ea #cbdce6 #c8dae6'],
      'wind': ['#788b99 #8295a3 #96a7b1 #a1b3ba #a1b3ba #8ea0ac #8597a3', '#778a98 #8496a4 #96a7b1 #a2b2bc #a1b2b9 #8fa0ad #8698a5']
    },
    mestia: {
      'day': ['#d3dce3 #d4dde4 #dbe0e6 #dfe4e9 #dde5e8 #d6dde5 #d4dde4', '#d3dce3 #d3dce3 #d8dfe8 #dde4e8 #d6dde2 #d6dde6 #d2dbe2'],
      'night': ['#0e1621 #0f1724 #121e2e #162133 #162133 #121b2a #0e1623', '#101823 #111924 #131f2f #192436 #172333 #131c2b #111924'],
      'golden': ['#82899c #a7939a #cba397 #e7be9e #ebc6a2 #e9be9b #e5b996', '#70819b #7a889e #a6949f #caa39d #cba59a #cfa495 #cca093'],
      'rain': ['#697782 #707d88 #808d96 #8a97a0 #89969f #798790 #728089', '#6a7581 #707d89 #808d96 #89969f #85929b #7a8790 #74828b'],
      'rain-night': ['#0d1522 #0e1623 #111d2d #152032 #142131 #101928 #0e1621', '#0f1822 #101825 #131f2f #172233 #162231 #121a29 #111723'],
      'snow': ['#cddae2 #cddae3 #d5dee7 #d8e1e9 #d8e1e8 #cfdce4 #d0d9e2', '#ccd9e1 #cddae2 #d4dde6 #d7e1e9 #d3dce3 #cedbe4 #cfd9e2'],
      'snow-night': ['#0d1520 #0e1623 #131f2f #182334 #172033 #111d2b #111926', '#101923 #111823 #142030 #192436 #182535 #131f2d #131b27'],
      'frost': ['#d3e0e9 #d2deea #dae4ed #dfe9f2 #dde7f1 #d5e2eb #d2dfe8', '#d1ddea #d2deea #dae3ec #dee7f1 #d9e3ec #d5e2eb #d2dfe8'],
      'wind': ['#8193a1 #80909f #8a9aaa #91a3b1 #90a2b1 #889aa8 #8595a4', '#8191a0 #8090a0 #8a9aa9 #91a3b1 #8ea0ae #889aa8 #8494a4']
    },
    batumi: {
      'day': ['#d3dce3 #d3dce3 #d8dfe6 #dee4ea #dce4e7 #d7dde4 #d3dce3', '#d2dbe2 #d2dbe2 #d7dee6 #dce2e7 #dbe2e5 #d5dde4 #d2dbe2'],
      'night': ['#0f1724 #0f1925 #121e2e #152535 #152434 #101c2a #0e1824', '#101823 #111924 #131f2f #172737 #172737 #111e2b #121a27'],
      'golden': ['#8a97a8 #aca2aa #dab2a6 #f0c2a1 #f2c29e #f6b891 #f8b38f', '#758aa5 #9495a8 #c7a5a4 #e6af9b #ad8a8c #ecad91 #f0ab8c'],
      'rain': ['#667886 #728490 #8b99a2 #98a5ad #96a3ac #828f98 #768693', '#667886 #738492 #8999a4 #97a4ad #95a4ab #818f98 #758592'],
      'rain-night': ['#0f1724 #0f1724 #111d2d #142333 #122232 #0e1c29 #0f1722', '#0f1722 #101823 #121e2e #152535 #142535 #121b2a #111924'],
      'snow': ['#d4dde4 #d4dde4 #d9e0e8 #dfe5eb #dde4e7 #d5dee5 #d3dce3', '#d3dce3 #d3dce3 #d8dfe7 #dce4e8 #dbe3e6 #d4dde4 #d2dbe4'],
      'snow-night': ['#0e1621 #0e1623 #121e2e #162133 #142132 #0f1b29 #0f1724', '#111723 #111925 #142030 #182335 #182435 #101c2c #101825'],
      'frost': ['#c5d7e5 #c6d8e6 #d1dde9 #d6e4eb #d5e2eb #cdd9e5 #c6d7e4', '#c5d7e5 #c4d6e2 #d1dee7 #d5e2ea #d3e2e9 #cdd9e4 #c6d6e3'],
      'wind': ['#748595 #7a8b9a #8ea0ae #9aabb5 #9aabb5 #8798a4 #7d8e9e', '#738695 #7b8c9c #8ea0ae #9bacb6 #97a9b3 #8798a5 #7d8f9e']
    }
  };
  var EDGE_STOPS = [0, 20, 40, 60, 67, 92, 100];
  // ამ ფონებზე ტექსტი მუქია, დანარჩენზე — თეთრი
  var LIGHT = { day: 1, snow: 1, frost: 1 };

  function placeFor(loc) {
    for (var i = 0; i < PLACES.length; i++) {
      var p = PLACES[i];
      if (Math.abs(loc.lat - p.lat) <= p.r && Math.abs(loc.lon - p.lon) <= p.r * 1.3) return p.id;
    }
    return null;
  }

  /** დღის მონაკვეთი: 'night' | 'golden' (ამოსვლა/ჩასვლის ახლოს) | 'day' */
  function phaseOf(now, sun) {
    if (!sun || sun.polar) return sun && sun.polar === 'night' ? 'night' : 'day';
    var up = now - sun.sunrise, down = sun.sunset - now;
    if (up < -20 * MIN || down < -20 * MIN) return 'night';
    return up < 45 * MIN || down < 45 * MIN ? 'golden' : 'day';
  }

  /** i: { phase, cond, temp (°C), wind (მ/წ), snowCover } → სურათის ვარიანტი */
  function variantFor(i) {
    var night = i.phase === 'night';
    if (i.cond === 'snow' || i.cond === 'sleet' || i.snowCover) return night ? 'snow-night' : 'snow';
    if (/rain$|^thunder$/.test(i.cond || '')) return night ? 'rain-night' : 'rain';
    if (night) return 'night';
    if (i.temp != null && i.temp <= -1) return 'frost';
    if (i.wind != null && i.wind >= 10) return 'wind';
    return i.phase === 'golden' && i.cond !== 'cloudy' && i.cond !== 'fog' ? 'golden' : 'day';
  }

  var api = { placeFor: placeFor, phaseOf: phaseOf, variantFor: variantFor, VARIANTS: Object.keys(EDGES.tbilisi), EDGES: EDGES, PLACES: PLACES };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* ---------- სურათი ---------- */

  var stage, canvas, ctx, current = '', info = null;

  function sideGradient(list) {
    return 'linear-gradient(' + list.split(' ').map(function (c, i) { return c + ' ' + EDGE_STOPS[i] + '%'; }).join(',') + ')';
  }

  function setImage(place, variant) {
    var key = place + '-' + variant;
    if (key === current) return;
    current = key;
    var box = stage.querySelector('.scene-imgs');
    var img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.onload = function () {
      if (key !== current) return;
      var old = box.querySelectorAll('img');
      box.appendChild(img);
      void img.offsetWidth;          // რომ გამოჩენა რბილად მოხდეს
      img.className = 'on';
      setTimeout(function () { Array.prototype.forEach.call(old, function (o) { o.remove(); }); }, 900);
    };
    img.onerror = function () { if (key === current) current = ''; };
    img.src = 'img/scenes/' + key + '.webp';
    var e = EDGES[place][variant];
    stage.style.backgroundImage = sideGradient(e[0]) + ',' + sideGradient(e[1]);
    stage.classList.toggle('scene-light', !!LIGHT[variant]);
  }

  /* ---------- ამინდის ანიმაცია ---------- */

  var W = 0, H = 0, raf = 0, last = 0, visible = true;
  var clouds = [], drops = [], stars = [], fogs = [], gusts = [], leaves = [], flash = 0, nextFlash = 0, sprites = {}, fx = {};
  var calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)');

  function seeded(n) { var s = n; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  // ერთი ფაფუკი ღრუბელი: ქვემოთ ჩრდილი, ზემოთ სინათლე
  function cloudSprite(tone, seed) {
    var key = tone + seed;
    if (sprites[key]) return sprites[key];
    var T = {
      day: [[150, 166, 186], [255, 255, 255]], golden: [[176, 128, 138], [255, 226, 200]],
      gray: [[92, 106, 122], [196, 206, 216]], pale: [[150, 163, 180], [240, 244, 248]], night: [[22, 32, 50], [104, 122, 152]]
    }[tone];
    var c = document.createElement('canvas'), g = c.getContext('2d'), r = seeded(seed * 7919 + 13);
    c.width = 480; c.height = 260;
    var puffs = [];
    for (var i = 0; i < 46; i++) {
      var x = r() * 2 - 1, top = Math.pow(1 - x * x, 0.7) * (0.55 + 0.45 * Math.sin(x * 5 + seed));
      puffs.push([240 + x * 165, 178 - r() * top * 105, 24 + (1 - Math.abs(x)) * 34 * (0.5 + r() * 0.6)]);
    }
    puffs.sort(function (a, b) { return a[1] - b[1]; });
    function dab(x, y, rad, col, a) {
      var gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(' + col + ',' + a + ')');
      gr.addColorStop(0.55, 'rgba(' + col + ',' + a * 0.72 + ')');
      gr.addColorStop(1, 'rgba(' + col + ',0)');
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    puffs.forEach(function (p) {
      dab(p[0], p[1] + p[2] * 0.22, p[2] * 1.12, T[0], 0.5);
      dab(p[0] - p[2] * 0.12, p[1] - p[2] * 0.16, p[2] * 0.95, T[1], 0.78);
    });
    return (sprites[key] = c);
  }

  // ქარის ნაკადი: ტალღოვანი ხაზი, ზოგჯერ ხვეულით; ეკრანზე მისი მოძრავი მონაკვეთი ჩანს
  function newGust(g, first) {
    var r = Math.random, y = H * (0.2 + r() * 0.62), amp = 5 + r() * 11, ph = r() * 6.28;
    var curl = r() < 0.55 ? W * (0.35 + r() * 0.4) : -1, R = 9 + r() * 11;
    g.pts = [];
    for (var x = -W * 0.15; x < W * 1.15; x += 6) {
      var yy = y + Math.sin(x / W * 5 + ph) * amp;
      g.pts.push([x, yy]);
      if (curl > 0 && x >= curl) {
        for (var a = 0.35; a < 6.28; a += 0.35) g.pts.push([x + Math.sin(a) * R + a * 1.4, yy - (1 - Math.cos(a)) * R]);
        curl = -1;
        x += 9;
      }
    }
    g.tail = 24 + r() * 22;
    g.w = 1.1 + r() * 1.3;
    g.v = (42 + (info.wind || 0) * 5) * (0.8 + r() * 0.5);   // წერტილი წამში
    g.i = first ? r() * g.pts.length : -r() * 60;
    return g;
  }

  function drawWind(now, dt) {
    var col = LIGHT[info.variant] ? '96,122,150' : '255,255,255', top = fx.night ? 0.38 : 0.7;
    gusts.forEach(function (g) {
      g.i += g.v * dt;
      if (g.i - g.tail > g.pts.length) newGust(g);
      var from = Math.max(1, Math.floor(g.i - g.tail)), to = Math.min(g.pts.length - 1, Math.floor(g.i));
      for (var k = from; k <= to; k++) {
        var f = (k - (g.i - g.tail)) / g.tail;               // 0 — კუდი, 1 — თავი
        ctx.strokeStyle = 'rgba(' + col + ',' + (top * Math.sin(Math.min(1, Math.max(0, f)) * 3.1416)).toFixed(3) + ')';
        ctx.lineWidth = g.w;
        ctx.beginPath(); ctx.moveTo(g.pts[k - 1][0], g.pts[k - 1][1]); ctx.lineTo(g.pts[k][0], g.pts[k][1]); ctx.stroke();
      }
    });
    leaves.forEach(function (l) {
      l.x += (70 + (info.wind || 0) * 13) * l.z * dt;
      l.y += (10 + Math.sin(now / 420 + l.p) * 34) * dt;
      if (l.x > W + 20) { l.x = -20 - Math.random() * W * 0.5; l.y = H * (0.25 + Math.random() * 0.5); }
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(now / 260 * l.z + l.p);
      ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(now / 330 + l.p)));
      ctx.fillStyle = l.c;
      ctx.beginPath(); ctx.moveTo(-5 * l.z, 0); ctx.quadraticCurveTo(0, -4.4 * l.z, 5 * l.z, 0); ctx.quadraticCurveTo(0, 4.4 * l.z, -5 * l.z, 0); ctx.fill();
      ctx.restore();
    });
  }

  function build() {
    var r = seeded(42), cond = info.cond, night = info.phase === 'night';
    var wet = /rain$|^thunder$/.test(cond || ''), snow = cond === 'snow' || cond === 'sleet';
    var tone = night ? 'night' : wet ? 'gray' : info.variant === 'golden' ? 'golden' : cond === 'cloudy' || cond === 'fog' || snow ? 'pale' : 'day';
    var n = { clear: 0, partly: 3, cloudy: 7, fog: 3 }[cond];
    if (n == null) n = wet || snow ? 7 : 0;
    n = Math.round(n * Math.max(1, Math.min(1.8, W / 420)));
    var speed = 3 + (info.wind || 0) * 3.2;
    clouds = [];
    for (var i = 0; i < n; i++) {
      var s = 0.34 + r() * 0.3;
      clouds.push({ img: cloudSprite(tone, 1 + i % 4), x: (i + r() * 0.7) / n * (W + 260) - 130, y: H * (0.2 + r() * 0.2),
        s: s * Math.min(1.25, W / 360), v: speed * (0.6 + s), a: night ? 0.82 : 0.9 });
    }
    var amount = { lightrain: 45, rain: 100, heavyrain: 190, thunder: 170, sleet: 90, snow: 90 }[cond] || 0;
    drops = [];
    for (i = 0; i < amount; i++) drops.push({ x: r(), y: r(), z: 0.45 + r() * 0.55, p: r() * 6.28, flake: cond === 'snow' || (cond === 'sleet' && i % 2 === 0) });
    stars = [];
    if (night && (cond === 'clear' || cond === 'partly')) for (i = 0; i < 46; i++) stars.push({ x: r(), y: r() * 0.42, r: 0.4 + r() * 0.8, p: r() * 6.28 });
    fogs = [];
    if (cond === 'fog') for (i = 0; i < 9; i++) fogs.push({ x: r() * W, y: H * (0.38 + r() * 0.5), r: W * (0.3 + r() * 0.25), v: 5 + r() * 7 });
    // ქარი ჩანს 7 მ/წ-დან და ძლიერდება სიჩქარესთან ერთად; ფოთლები — მხოლოდ მშრალ, უყინვო ამინდში
    var windy = Math.max(0, (info.wind || 0) - 6);
    gusts = []; leaves = [];
    if (windy >= 1) {
      for (i = 0; i < Math.min(9, 3 + Math.round(windy * 0.5)); i++) gusts.push(newGust({}, true));
      if (!wet && !snow && !(info.temp <= 2)) {
        for (i = 0; i < Math.min(12, 3 + Math.round(windy * 0.7)); i++) {
          leaves.push({ x: r() * W, y: H * (0.25 + r() * 0.5), z: 0.7 + r() * 0.6, p: r() * 6.28, c: ['#7d9a3c', '#b98a2f', '#5f8a3f', '#c26a33'][i % 4] });
        }
      }
    }
    fx = { night: night, wet: wet, glow: !night && (cond === 'clear' || cond === 'partly'), moon: night && (cond === 'clear' || cond === 'partly') };
    flash = 0;
    nextFlash = 2500;
  }

  function drawSun() {
    var x = W / 2 + Math.min(W * 0.36, 210), y = H * 0.27, rad = Math.min(W, 460) * 0.062, gold = info.variant === 'golden';
    if (gold) y = H * 0.36;
    var g = ctx.createRadialGradient(x, y, rad * 0.6, x, y, rad * 5);
    g.addColorStop(0, gold ? 'rgba(255,196,120,.6)' : 'rgba(255,226,140,.6)');
    g.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad * 5, y - rad * 5, rad * 10, rad * 10);
    g = ctx.createRadialGradient(x - rad * 0.35, y - rad * 0.4, rad * 0.1, x, y, rad);
    g.addColorStop(0, '#fff3c4'); g.addColorStop(0.6, gold ? '#ffb765' : '#ffd257'); g.addColorStop(1, gold ? '#f08c4a' : '#f7b52c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.284); ctx.fill();
  }

  // მთვარე ნამდვილი ფაზით
  function drawMoon() {
    var x = W / 2 + Math.min(W * 0.35, 210), y = H * 0.27, rad = Math.min(W, 460) * 0.058;
    var f = info.moon == null ? 0.5 : info.moon;
    var g = ctx.createRadialGradient(x, y, rad * 0.8, x, y, rad * 4);
    g.addColorStop(0, 'rgba(214,226,255,' + 0.32 * (1 - Math.abs(f - 0.5) * 1.6) + ')'); g.addColorStop(1, 'rgba(214,226,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad * 4, y - rad * 4, rad * 8, rad * 8);
    ctx.fillStyle = 'rgba(70,84,112,.55)'; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.284); ctx.fill();
    var k = Math.cos(f * 6.2832), dir = f < 0.5 ? 1 : -1;     // მზარდი ნათდება მარჯვნიდან
    g = ctx.createRadialGradient(x - rad * 0.3, y - rad * 0.3, rad * 0.1, x, y, rad);
    g.addColorStop(0, '#fffdf2'); g.addColorStop(1, '#d5d6d0');
    ctx.fillStyle = g; ctx.beginPath();
    for (var i = 0; i <= 40; i++) { var a = -1.5708 + i / 40 * 3.1416; ctx.lineTo(x + dir * Math.cos(a) * rad, y + Math.sin(a) * rad); }
    for (i = 40; i >= 0; i--) { a = -1.5708 + i / 40 * 3.1416; ctx.lineTo(x + dir * k * Math.cos(a) * rad, y + Math.sin(a) * rad); }
    ctx.fill();
  }

  function draw(now, dt) {
    ctx.clearRect(0, 0, W, H);
    var slant = Math.min(0.75, (info.wind || 0) * 0.045);
    stars.forEach(function (s) {
      ctx.globalAlpha = 0.45 + 0.35 * Math.sin(now / 900 + s.p);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.284); ctx.fill();
    });
    ctx.globalAlpha = 1;
    if (fx.glow) drawSun();
    if (fx.moon) drawMoon();
    clouds.forEach(function (c) {
      c.x += c.v * dt;
      var w = 480 * c.s;
      if (c.x > W + 20) c.x = -w;
      ctx.globalAlpha = c.a;
      ctx.drawImage(c.img, c.x, c.y - 130 * c.s + Math.sin(now / 4000 + c.x / 90) * 2, w, 260 * c.s);
    });
    ctx.globalAlpha = 1;
    if (fogs.length) {
      ctx.fillStyle = fx.night ? 'rgba(70,84,108,.28)' : 'rgba(226,232,238,.34)'; ctx.fillRect(0, 0, W, H);
      fogs.forEach(function (f) {
        f.x += f.v * dt; if (f.x - f.r > W) f.x = -f.r;
        ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.34);
        var g = ctx.createRadialGradient(0, 0, 0, 0, 0, f.r), col = fx.night ? '120,136,164' : '240,244,248';
        g.addColorStop(0, 'rgba(' + col + ',.6)'); g.addColorStop(1, 'rgba(' + col + ',0)');
        ctx.fillStyle = g; ctx.fillRect(-f.r, -f.r, f.r * 2, f.r * 2); ctx.restore();
      });
    }
    ctx.lineCap = 'butt';          // მრგვალი ბოლოები გამჭვირვალე მონაკვეთებს წერტილებად აქცევს
    if (gusts.length) drawWind(now, dt);
    ctx.lineCap = 'round';
    var light = !fx.night && LIGHT[info.variant];
    drops.forEach(function (d) {
      var fall = d.flake ? 0.11 * d.z : 1.5 * d.z;
      d.y += fall * dt;
      d.x += (slant * fall * H / W + (d.flake ? slant * 0.1 : 0)) * dt;
      if (d.y > 1.03) { d.y = -0.03; }
      if (d.x > 1.03) d.x -= 1.06;
      var x = d.x * W, y = d.y * H;
      if (d.flake) {
        x += Math.sin(now / 1100 + d.p) * 8 * d.z;
        ctx.fillStyle = light ? 'rgba(120,146,178,.35)' : 'rgba(255,255,255,.2)';
        ctx.beginPath(); ctx.arc(x, y + 0.6, 3.1 * d.z, 0, 6.284); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(x, y, 2.5 * d.z, 0, 6.284); ctx.fill();
      } else {
        var len = 15 * d.z;
        ctx.strokeStyle = 'rgba(222,235,248,' + 0.62 * d.z + ')'; ctx.lineWidth = 1.3 * d.z;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - slant * len, y - len); ctx.stroke();
      }
    });
    if (info.cond === 'thunder' && !(calm && calm.matches)) {
      nextFlash -= dt * 1000;
      if (nextFlash < 0) { flash = 1; nextFlash = 5000 + Math.random() * 6000; }
      if (flash > 0.02) { ctx.fillStyle = 'rgba(232,240,255,' + flash * 0.42 + ')'; ctx.fillRect(0, 0, W, H); flash *= Math.pow(0.02, dt); }
    }
  }

  function frame(now) {
    raf = 0;
    if (!info || !visible || document.hidden) return;
    var dt = (now - last) / 1000;
    if (dt >= 0.03) { last = now; draw(now, Math.min(dt, 0.1)); }   // ~30 კადრი/წმ — ელემენტის დასაზოგად
    if (!(calm && calm.matches)) raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && info) { last = performance.now() - 40; raf = requestAnimationFrame(frame); } }

  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    var k = Math.min(2, root.devicePixelRatio || 1);
    if (w === W && h === H) return true;
    W = w; H = h;
    canvas.width = w * k; canvas.height = h * k;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    build();
    return true;
  }

  function init(el) {
    stage = el;
    var box = document.createElement('div');
    box.className = 'scene-bg';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<div class="scene-imgs"></div><canvas></canvas>';
    stage.insertBefore(box, stage.firstChild);
    canvas = box.querySelector('canvas');
    ctx = canvas.getContext('2d');
    document.addEventListener('visibilitychange', start);
    if (root.IntersectionObserver) new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; if (visible) start(); }).observe(canvas);
    if (root.ResizeObserver) new ResizeObserver(function () { if (info && resize()) start(); }).observe(canvas);
  }

  /** i: { place, phase, cond, temp, wind, snowCover, moon }; place === null — სცენა ითიშება */
  function show(el, i) {
    if (!i.place) {
      if (stage) { stage.classList.remove('has-scene', 'scene-light'); stage.style.backgroundImage = ''; }
      info = null;
      return;
    }
    if (!stage) init(el);
    stage.classList.add('has-scene');
    i.variant = variantFor(i);
    setImage(i.place, i.variant);
    var sig = [i.variant, i.cond, i.phase, Math.round(i.wind || 0)].join();
    var changed = !info || info.sig !== sig;
    info = i;
    info.sig = sig;
    if (!resize()) return;
    if (changed) build();
    start();
  }

  api.show = show;
  root.Scene = api;
})(typeof window !== 'undefined' ? window : this);
