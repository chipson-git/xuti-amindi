/*
 * თამაში „შენ თუ მოდელები?“: მომხმარებელი გამოიცნობს ხვალინდელ მაქსიმალურ ტემპერატურას და წვიმას,
 * მეორე დღეს კი ვადარებთ რეალურ ამინდს და ხუთი წყაროს პროგნოზს. სუფთა ფუნქციებია, ტესტდება Node-ში.
 *
 * პროგნოზი: { date, made, loc: {name, lat, lon, tz}, tmax, rain, models: {id: tmax}, consensus, result? }
 */
(function (root) {
  'use strict';

  var W = root.WeatherConsensus || (typeof require !== 'undefined' ? require('./consensus.js') : null);

  function num(v) { return typeof v === 'number' && isFinite(v); }

  /** რეალური ამინდი გასულ დღეს: details.hourly-დან (past_days-ით). საჭიროა დღის 20+ საათი. */
  function actualFor(details, date, tz) {
    if (!details || !details.hourly) return null;
    var rows = details.hourly.filter(function (r) { return num(r.temp) && W.dateKey(r.t, tz) === date; });
    if (rows.length < 20) return null;
    var precip = rows.reduce(function (s, r) { return s + (num(r.precip) ? r.precip : 0); }, 0);
    return { tmax: Math.max.apply(null, rows.map(function (r) { return r.temp; })), precip: Math.round(precip * 10) / 10 };
  }

  var RAIN_MM = 0.5;   // ამაზე მეტი ნალექი = „იწვიმა“

  /** შედეგი: ქულები, ცდომილება, რამდენ მოდელს აჯობა. */
  function score(pred, actual) {
    var err = Math.abs(pred.tmax - actual.tmax);
    var rained = actual.precip >= RAIN_MM;
    var rainOk = pred.rain == null ? null : pred.rain === rained;
    var points = Math.max(0, Math.round(10 - 2 * err)) + (rainOk ? 5 : 0);
    var modelErrs = {};
    Object.keys(pred.models || {}).forEach(function (id) {
      if (num(pred.models[id])) modelErrs[id] = Math.abs(pred.models[id] - actual.tmax);
    });
    var ids = Object.keys(modelErrs);
    var beat = ids.filter(function (id) { return err < modelErrs[id] - 1e-9; }).length;
    var bestModel = ids.length ? Math.min.apply(null, ids.map(function (id) { return modelErrs[id]; })) : null;
    return {
      actual: actual.tmax, precip: actual.precip, rained: rained, err: Math.round(err * 10) / 10, rainOk: rainOk,
      points: points, beat: beat, of: ids.length, bestModelErr: bestModel == null ? null : Math.round(bestModel * 10) / 10,
      beatConsensus: num(pred.consensus) ? err < Math.abs(pred.consensus - actual.tmax) - 1e-9 : null
    };
  }

  /** ვამოწმებთ ჯერ შეუფასებელ პროგნოზებს. აბრუნებს true, თუ რამე შეიცვალა. */
  function resolve(entries, details, loc, today) {
    var changed = false;
    entries.forEach(function (e) {
      if (e.result || e.date >= today) return;
      if (Math.abs(e.loc.lat - loc.lat) > 0.01 || Math.abs(e.loc.lon - loc.lon) > 0.01) return;
      var a = actualFor(details, e.date, e.loc.tz);
      if (a) { e.result = score(e, a); changed = true; }
    });
    return changed;
  }

  function prevDay(date) {
    var p = date.split('-').map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2] - 1)).toISOString().slice(0, 10);
  }

  /** სტატისტიკა: თამაშები, ქულები, მოგებები (საერთო პროგნოზს აჯობა), სერია — ზედიზედ დღეები ბოლო პროგნოზამდე. */
  function stats(entries, today) {
    var done = entries.filter(function (e) { return e.result; });
    var dates = {};
    entries.forEach(function (e) { dates[e.date] = true; });
    // სერია: ზედიზედ დღეები ბოლო პროგნოზიდან უკან; თუ ბოლო პროგნოზი დღეზე ძველია, სერია გაწყვეტილია
    var streak = 0;
    var last = Object.keys(dates).sort().pop();
    if (last && last >= today) { var d = last; while (dates[d]) { streak++; d = prevDay(d); } }
    return {
      played: done.length,
      points: done.reduce(function (s, e) { return s + e.result.points; }, 0),
      wins: done.filter(function (e) { return e.result.beatConsensus; }).length,
      streak: streak,
      best: done.reduce(function (m, e) { return Math.max(m, e.result.points); }, 0)
    };
  }

  var api = { actualFor: actualFor, score: score, resolve: resolve, stats: stats, RAIN_MM: RAIN_MM };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WeatherGame = api;
})(typeof window !== 'undefined' ? window : this);
