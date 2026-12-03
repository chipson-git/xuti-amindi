/*
 * გასაზიარებელი სურათები: „პოსტი“ (1080×1350) და „სთორი“ (1080×1920, Instagram/Facebook stories).
 * ტელეფონზე იხსნება სისტემური „გაზიარება“ (Messenger, Viber...), კომპიუტერზე — სურათი ინახება.
 *
 * kind 'forecast' — დღის პროგნოზი; kind 'list' — სათაური + სტრიქონები (რეკორდები, ამინდი თარიღზე, თამაში).
 */
(function (root) {
  'use strict';

  var W = 1080;
  var SIZES = { post: 1350, story: 1920 };
  var FONT = '"Noto Sans Georgian", "BPG Arial", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  function canvasFor(format) {
    var H = SIZES[format] || SIZES.post;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#2563eb');
    grad.addColorStop(1, '#1e3a8a');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffffff';
    g.textBaseline = 'alphabetic';
    return { c: c, g: g, H: H };
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function panel(g, x, y, w, h, alpha) {
    g.fillStyle = 'rgba(255,255,255,' + alpha + ')';
    roundRect(g, x, y, w, h, 28);
    g.fill();
    g.fillStyle = '#ffffff';
  }

  // ქვედა ზოლი: აპის სახელი მარცხნივ, საიტის მისამართი მარჯვნივ
  function footer(g, H, d) {
    g.globalAlpha = 0.85;
    g.font = '500 36px ' + FONT;
    g.fillText(d.app + (d.sources ? '  ·  ' + d.sources : ''), 80, H - 80, 560);
    g.globalAlpha = 1;
    if (d.site) {
      g.font = '700 44px ' + FONT;
      g.textAlign = 'right';
      g.fillText(d.site, W - 80, H - 76);
      g.textAlign = 'left';
    }
  }

  function drawForecast(d, format) {
    var k = canvasFor(format), g = k.g, H = k.H;
    // სთორში შიგთავსი ვერტიკალურად შუაშია
    var y0 = format === 'story' ? 300 : 0;
    if (format === 'story') {
      g.globalAlpha = 0.85;
      g.font = '600 40px ' + FONT;
      g.fillText(d.headline || '', 80, 180);
      g.globalAlpha = 1;
    }
    g.font = '700 64px ' + FONT;
    g.fillText(d.place, 80, y0 + 150, W - 160);
    g.globalAlpha = 0.8;
    g.font = '400 38px ' + FONT;
    g.fillText(d.date, 80, y0 + 210);
    g.globalAlpha = 1;

    g.font = '220px ' + FONT;
    g.fillText(d.icon, 70, y0 + 500);
    g.font = '800 230px ' + FONT;
    g.fillText(d.temp, 420, y0 + 500);

    g.font = '600 52px ' + FONT;
    g.fillText(d.cond, 80, y0 + 610, W - 160);
    g.globalAlpha = 0.85;
    g.font = '400 40px ' + FONT;
    g.fillText(d.feels + (d.range ? '  ·  ' + d.range : ''), 80, y0 + 675, W - 160);
    g.globalAlpha = 1;

    if (d.wear) {
      panel(g, 60, y0 + 730, W - 120, 120, 0.14);
      g.font = '500 40px ' + FONT;
      g.fillText('👕 ' + d.wear, 100, y0 + 805, W - 200);
    }

    var colW = (W - 120) / 3;
    (d.days || []).forEach(function (day, i) {
      var x = 60 + i * colW;
      panel(g, x + 8, y0 + 900, colW - 16, 260, 0.10);
      g.textAlign = 'center';
      g.font = '600 38px ' + FONT;
      g.fillText(day.label, x + colW / 2, y0 + 960, colW - 40);
      g.font = '90px ' + FONT;
      g.fillText(day.icon, x + colW / 2, y0 + 1070);
      g.font = '500 38px ' + FONT;
      g.fillText(day.range, x + colW / 2, y0 + 1130);
      g.textAlign = 'left';
    });
    footer(g, H, d);
    return k.c;
  }

  /**
   * d: { title, subtitle, big?: {icon, text, sub}, rows: [{icon, left, right}], note?, app, site }
   */
  function drawList(d, format) {
    var k = canvasFor(format), g = k.g, H = k.H;
    var rowH = format === 'story' ? 118 : 104;
    var y = 150;
    if (format === 'story') {
      // სთორში ბლოკს ვერტიკალურად ვაცენტრებთ, რომ ქვედა ნახევარი ცარიელი არ დარჩეს
      var block = 110 + (d.big ? 360 : 0) + (d.rows || []).length * rowH + (d.note ? 60 : 0);
      y = Math.max(220, Math.round((H - block) / 2) - 40);
    }
    g.font = '700 64px ' + FONT;
    g.fillText(d.title, 80, y, W - 160);
    if (d.subtitle) {
      g.globalAlpha = 0.8;
      g.font = '400 38px ' + FONT;
      g.fillText(d.subtitle, 80, y + 60, W - 160);
      g.globalAlpha = 1;
    }
    y += 110;
    if (d.big) {
      y += 40;
      g.font = '170px ' + FONT;
      g.fillText(d.big.icon || '', 70, y + 170);
      g.font = '800 170px ' + FONT;
      g.fillText(d.big.text || '', 330, y + 165, W - 400);
      if (d.big.sub) {
        g.font = '600 48px ' + FONT;
        g.fillText(d.big.sub, 80, y + 260, W - 160);
      }
      y += 320;
    }
    (d.rows || []).forEach(function (r) {
      panel(g, 60, y, W - 120, rowH - 16, 0.12);
      var mid = y + (rowH - 16) / 2 + 15;
      g.font = '56px ' + FONT;
      if (r.icon) g.fillText(r.icon, 90, mid + 4);
      g.font = '500 40px ' + FONT;
      g.fillText(r.left, r.icon ? 170 : 100, mid, 560);
      g.font = '700 44px ' + FONT;
      g.textAlign = 'right';
      g.fillText(r.right || '', W - 100, mid);
      g.textAlign = 'left';
      y += rowH;
    });
    if (d.note) {
      g.globalAlpha = 0.85;
      g.font = '400 34px ' + FONT;
      g.fillText(d.note, 80, y + 50, W - 160);
      g.globalAlpha = 1;
    }
    footer(g, H, d);
    return k.c;
  }

  function draw(d, format) {
    return d.kind === 'list' ? drawList(d, format) : drawForecast(d, format);
  }

  function share(d, format) {
    var canvas = draw(d, format || 'post');
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (!blob) { reject(new Error('blob')); return; }
        var file = typeof File !== 'undefined' ? new File([blob], 'weather.png', { type: 'image/png' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], text: d.text }).then(function () { resolve('shared'); }, function (e) {
            if (e && e.name === 'AbortError') resolve('cancelled'); else reject(e);
          });
          return;
        }
        // გაზიარება მიუწვდომელია — ვინახავთ ფაილად
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'weather.png';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        resolve('saved');
      }, 'image/png');
    });
  }

  root.WeatherShare = { share: share, draw: draw };
})(window);
