// Alle Schnittteile einer Hose, berechnet aus dem Grundschnitt. Maße in cm.
// Ein Teil: { name, wie, umriss (Schnittkante), naht (Nahtlinie), linien: [[Punkte, Strichart]], worte: [[x, y, Text, Größe in mm, Ausrichtung, Winkel]], faden: [von, bis] }
const Teile = (function () {
  'use strict';
  const { gerade, bez2, bez3, laenge, kette, rand, kuerze } = Schnitt, spiegel = (p) => p.map((q) => [-q[0], q[1]]);
  const kante = (t) => laenge(t.taille) - (t.falten || []).reduce((s, q) => s + q.b - q.a, 0) - t.abnaeher.reduce((s, q) => s + q.w, 0);
  const z1 = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');

  let SEITE = 1.5, MITTE = 3, OHNE = false; // Nahtzugaben, aus R.zu
  const baue = (name, wie, roh, o = {}) => { const kanten = roh.map(([p, w]) => [p.filter((q, i) => !i || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > 1e-3), OHNE ? 0 : w]), naht = kanten.flatMap(([p]) => p.slice(0, -1)), mitZ = kanten.some(([, w]) => w); if (OHNE && !roh.some(([, w]) => w)) wie += ', fertig mit Zugabe'; return { name, wie, naht: mitZ ? naht : null, umriss: mitZ ? rand(kanten) : naht, linien: [], worte: [], ...o }; };
  // Rechteck mit Zugaben oben, rechts, unten, links
  const eckig = (name, wie, w, h, z = [0, 0, 0, 0], o) => baue(name, wie, [[[[0, 0], [w, 0]], z[0]], [[[w, 0], [w, h]], z[1]], [[[w, h], [0, h]], z[2]], [[[0, h], [0, 0]], z[3]]], { faden: h > w ? [[w / 2, h * 0.15], [w / 2, h * 0.85]] : [[w * 0.15, h / 2], [w * 0.85, h / 2]], ...o });

  // ---------- Jeans: runde Eingriffstasche vorn, aufgesetzte Tasche hinten ----------
  function eingriff(R) {
    const t = R.vorn.taille, s = R.vorn.seite, so = R.vorn.p.seiteO, wo = (x) => { const i = Math.max(1, t.findIndex((q) => q[0] >= x)), n = (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return [x, t[i - 1][1] + (t[i][1] - t[i - 1][1]) * n]; };
    const bei = (y) => { const i = s.findIndex((q) => q[1] >= y), n = (y - s[i - 1][1]) / (s[i][1] - s[i - 1][1]); return [s[i - 1][0] + (s[i][0] - s[i - 1][0]) * n, y]; }, seite = (y) => [...s.filter((q) => q[1] < y), bei(y)];
    const breit = Math.max(...seite(so[1] + 16).map((q) => q[0])), a = wo(so[0] - 9), e = bei(so[1] + 7), kurve = bez3(a, [a[0] + 0.5, a[1] + 5.5], [e[0] - 5.5, e[1] + 0.4], e, 20), l = wo(Math.min(so[0] - 11.5, breit - 15.4)), tief = so[1] + 25, u = bei(so[1] + 16), bes = wo(so[0] - 11.3), be = bei(e[1] + 6);
    const boden = kette(bez2(u, [u[0] - 0.5, tief], [u[0] - 5, tief], 8), gerade([u[0] - 5, tief], [l[0] + 3, tief]), bez2([l[0] + 3, tief], [l[0], tief], [l[0], tief - 3], 6)), links = [[l[0], tief - 3], l], zug = [be, ...bez3([be[0] - 0.01, be[1]], [be[0] - 9, be[1] + 0.6], [bes[0], bes[1] + 15], bes, 16).slice(1)];
    return { a, e, so, l, u, bes, be, kurve, boden, links, seite, tief,
      vorn: [[[l, a], 1], [kurve, 1], [[e, ...seite(u[1]).filter((q) => q[1] > e[1] + 0.01)], SEITE], [boden, 1], [links, 1]], hinten: [[[l, a, so], 1], [seite(u[1]), SEITE], [boden, 1], [links, 1]], besatz: [[[bes, a, so], 1], [seite(be[1]), SEITE], [zug, 0]],
      muenze: (() => { const x = so[0] - 8.9, y = wo(so[0] - 8.9)[1] + 2.6; return [[x, y], [x + 7, y], [x + 6.6, y + 8.5], [x + 0.4, y + 8.5]]; })() };
  }
  const TASCHE = [[-7, 0], [7, 0], [6.1, 12.8], [0, 15.2], [-6.1, 12.8]];
  // Lage auf der Hinterhose: Oberkante gleichlaufend zur Sattelnaht, etwas zur Mitte hin gerückt
  function gesaessPlatz(R) { const a = R.hinten.p.mitteO, b = R.hinten.p.seiteO, w = Math.atan2(b[1] - a[1], b[0] - a[0]), n = 0.46, ab = 2.5 - (R.tieferJ - 3) * 0.2, m = [a[0] + (b[0] - a[0]) * n - Math.sin(w) * ab, a[1] + (b[1] - a[1]) * n + Math.cos(w) * ab], k = Math.min(1, laenge([a, b]) / 23.5); return { m, w: w + 0.03, k, form: TASCHE.map((q) => Schnitt.dreh([m[0] + q[0] * k, m[1] + q[1] * k], m, w + 0.03)) }; }

  // ---------- Listen ----------
  const besatz = (R, sp) => { const l = R.schlitz + 2, p = [[[[0, 0], [5, 0]], 1], [kette([[5, 0], [5, l - 6]], bez2([5, l - 6], [5, l], [0, l], 10)), 0], [[[0, l], [0, 0]], 1]]; return baue('Schlitzbesatz', '1 × Oberstoff, 1 × Einlage', sp ? [[spiegel(p[0][0]).reverse(), 1], [spiegel(p[2][0]).reverse(), 1], [spiegel(p[1][0]).reverse(), 0]] : p, { faden: sp ? [[-1.2, 2], [-1.2, l - 3]] : [[1.2, 2], [1.2, l - 3]], worte: [[sp ? -0.35 : 0.35, l * 0.62, 'vordere Mitte', 3, 'middle', 90]], tx: sp ? -2.9 : 2.9 }); };
  const untertritt = (R) => eckig('Untertritt', '1 × Oberstoff', 10, R.schlitz + 2, [1, 0, 1, 0], { linien: [[[[5, 0], [5, R.schlitz + 2]], 'd']], worte: [[4.75, R.schlitz * 0.75, 'Bruch', 3, 'middle', 90]], faden: [[7.5, 2], [7.5, R.schlitz]], tx: 2.4 });
  const schlaufen = (b, l) => eckig('Gürtelschlaufen', `1 Streifen für 5 Schlaufen à ${z1(l)} cm`, l * 5 + 1, b);
  function fluegel(R) {
    const { fl, huefte } = SZENEN._, f = fl(R), so = R.vorn.p.seiteO, boden = f.beutel.slice(f.beutel.findIndex((q) => q[1] >= 21 + f.u - 1e-6)), ende = boden[boden.length - 1], links = [ende, f.o1], h = huefte(f), n = h.length, y0 = Math.max(0, so[1]), fd = [[f.x1 + 1.5, y0 + 6], [f.x1 + 1.5, 20 + f.u]];
    return [
      baue('Flügeltasche, vorderer Beutel', '2 × Futter, gegengleich', [[[f.o1, f.a], 1], [[f.a, f.e], 1], [[f.e, f.bei(21 + f.u)], SEITE], [boden, 1], [links, 1]], { faden: fd, worte: [[f.a[0] + 1.2 * (1 - f.u / 10), f.a[1] + 8, 'Eingriff', 3.4, 'middle', 72]], tx: f.x1 + 5.8, ty: 21 + f.u }),
      baue('Flügeltasche, hinterer Beutel', '2 × Futter, gegengleich', [[[f.o1, f.a, so], 1], [f.seite(21 + f.u), SEITE], [boden, 1], [links, 1]], { faden: fd, linien: [[[f.a, f.e], 'd']], tx: f.x1 + 6, ty: 20.5 + f.u }),
      baue('Hüftteil', '2 × Oberstoff, gegengleich', [[[h[0], so], 1], [f.seite(20.5 + f.u), SEITE], [[h[n - 2], h[n - 1]], 0], [[h[n - 1], h[0]], 0]], { faden: [[so[0] - 1, y0 + 4], [so[0] - 1, 15 + f.u]], linien: [[[f.a, f.e], 'd']], tx: so[0] - 2.6, ty: 15.4 + f.u }),
    ];
  }
  function paspel(R) {
    const beutel = (h) => [[[0, 0], [16, 0]], [[16, 0], [16, h - 2]], bez2([16, h - 2], [16, h], [14, h], 6), [[14, h], [2, h]], bez2([2, h], [0, h], [0, h - 2], 6), [[0, h - 2], [0, 0]]].map((p) => [p, 0]);
    return [
      eckig('Paspel', '4 × Oberstoff, 4 × Einlage', 16, 2), eckig('Besatz Paspeltasche', '2 × Oberstoff', 16, 6),
      baue('Paspeltasche, vorderer Beutel', '2 × Futter', beutel(17), { faden: [[2, 3], [2, 14]], worte: [[8, 0.7, 'an die untere Paspel', 3.4, 'middle', 0]] }),
      baue('Paspeltasche, hinterer Beutel', '2 × Futter', beutel(25), { faden: [[2, 3], [2, 22]], linien: [[[[0, 9], [16, 9]], 'd']], worte: [[8, 0.7, R.tiefer0 ? 'Bundnaht' : 'Taille', 3.4, 'middle', 0], [8, 8.7, 'Höhe des Eingriffs', 3.4, 'middle', 0]] }),
    ];
  }
  // Formbund: gebogen, aus dem oberen Teil des Hosenschnitts. Vier Stücke außen, vier innen, hintere Mitte mit 3 cm Reserve.
  function formbund(R) {
    const { vorn: v, hinten: h } = R.formbund, kanten = (b, mitte) => [[b.oben, 1], [b.seite, SEITE], [[...b.unten].reverse(), 1], [[...b.mitte].reverse(), mitte]], mi = (b) => { const n = Math.floor(b.oben.length / 2), m = Math.floor(b.unten.length / 2); return [(b.oben[n][0] + b.unten[m][0]) / 2, (b.oben[n][1] + b.unten[m][1]) / 2]; }, m = mi(v), k = mi(h), o = v.oben[0], u = v.unten[0], r = [[o[0] - 3.5, o[1]], [u[0] - 3.5, u[1]]], wie = '1 × Oberstoff außen, 1 × innen gegengleich, 1 × Einlage ohne Zugabe', w = -Math.atan2(h.mitte[0][0] - h.mitte[h.mitte.length - 1][0], h.mitte[h.mitte.length - 1][1] - h.mitte[0][1]) * 180 / Math.PI;
    const rechts = { faden: [[o[0] + 1.2, o[1] + 0.5], [u[0] + 1.2, u[1] - 0.5]], worte: [[o[0] + 0.55, (o[1] + u[1]) / 2, 'vordere Mitte', 3, 'middle', 90]], tx: m[0] + 0.6, ty: m[1] - 0.3 };
    const links = { oben: [r[0], ...v.oben], unten: [r[1], ...v.unten], seite: v.seite, mitte: r };
    return [
      // Schrift oben heißt: rechte Stoffseite oben. Die vordere Mitte liegt links, das ist also die linke Seite der Trägerin.
      baue('Formbund vorn links, mit Untertritt', wie, kanten(links, 1), { ...rechts, linien: [[[o, u], 'd']], worte: [[o[0] - 0.25, (o[1] + u[1]) / 2, 'vordere Mitte', 3, 'middle', 90], [o[0] - 1.8, (o[1] + u[1]) / 2, 'Untertritt', 3, 'middle', 90]] }),
      baue('Formbund vorn rechts', wie, kanten(v, 1).map(([p, z]) => [p.map((q) => [-q[0], q[1]]).reverse(), z]).reverse(), { faden: rechts.faden.map((q) => [-q[0], q[1]]), worte: [[-o[0] - 0.55, (o[1] + u[1]) / 2, 'vordere Mitte', 3, 'middle', 90]], tx: -m[0] - 0.6, ty: m[1] - 0.3 }),
      baue('Formbund hinten', '2 × Oberstoff außen, 2 × innen, 2 × Einlage ohne Zugabe, gegengleich', kanten(h, MITTE), { faden: [[h.mitte[0][0] + 1.2, h.mitte[0][1] + 0.6], [h.unten[0][0] + 1.2, h.unten[0][1] - 0.4]], worte: [[(h.mitte[0][0] + h.unten[0][0]) / 2 + 0.5, (h.mitte[0][1] + h.unten[0][1]) / 2, 'hintere Mitte', 3, 'middle', 90 + w]], tx: k[0] + 0.6, ty: k[1] - 0.3 }),
    ];
  }
  function bund(R) { // zwei Hälften, fertig 4 cm hoch, hinten 3 cm Reserve
    const l = R.werte.bundweite / 2, v = kante(R.vorn) - 0.25, wie = '1 × Oberstoff, 1 × Futter, 1 × Einlage ohne Zugabe', marke = (x, t) => ({ l: [[[x, 0], [x, 4]], 'd'], w: [x - 0.25, 2, t, 3, 'middle', 90] });
    const s1 = marke(v, 'Seitennaht'), s2 = marke(3.5 + v, 'Seitennaht'), m = marke(3.5, 'vordere Mitte'), h1 = [l - 0.25, 2, 'hintere Mitte', 3, 'middle', 90], f = (x) => [[x + 1.5, 3.4], [x + 9, 3.4]];
    return [
      eckig('Bund rechts', wie, l, 4, [1, MITTE, 1, 1], { linien: [s1.l], worte: [s1.w, h1, [0.6, 2, 'Schlitzkante', 3, 'middle', 90]], eng: 1.4, faden: f(0), tx: v / 2, ty: 1.3 }),
      eckig('Bund links', wie, l + 3.5, 4, [1, MITTE, 1, 1], { linien: [s2.l, m.l], worte: [s2.w, m.w, [l + 3.25, 2, 'hintere Mitte', 3, 'middle', 90]], eng: 1.4, faden: f(3.5), tx: 3.5 + v / 2, ty: 1.3 }),
    ];
  }
  // Formbund der Jeans: gleichmäßiger Bogen, je Hälfte ein Stück mit Naht in der hinteren Mitte, der Untertritt sitzt rechts. s: Weg ab der vorderen Mitte an der Unterkante, h: Höhe darüber
  const KAPP = (R) => R.zu?.mitte ?? 1.5; // Zugabe an Gesäß- und Sattelnaht der Jeans
  function jeansFormbund(R) {
    const { unten, oben } = R.jeansbund, l = R.werte.bundweite / 2, H = Schnitt.BUNDHOEHE, th = Math.max(0.002, (l - oben / unten * l) / H), r = l / th, P = (s, h) => (s < 0 ? [s, H - h] : [(r - h) * Math.sin(s / r), H - r + (r - h) * Math.cos(s / r)]), bogen = (h) => Array.from({ length: 25 }, (_, i) => P(l * i / 24, h)), v = kante(R.vorn) - 0.25;
    const halb = (rechts) => {
      const a = rechts ? -3.5 : 0, o = bogen(H), u = bogen(0); if (rechts) { o.unshift([a, 0]); u.unshift([a, H]); }
      const quer = (s, t, d) => ({ l: [[P(s, 0), P(s, H)], 'd'], w: [...P(s - d, H / 2), t, 3, 'middle', 90 - s / r * 180 / Math.PI] }), sn = quer(v, 'Seitennaht', 0.25), vm = quer(0, 'vordere Mitte', rechts ? 0.25 : -0.55), hm = quer(l, 'hintere Mitte', 0.35), m = P(v / 2, 2.6), sp = (q) => [-q[0], q[1]], n = rechts ? sp : (q) => q;
      const kanten = [[o, 1], [[P(l, H), P(l, 0)], KAPP(R)], [[...u].reverse(), 1], [[[a, H], [a, 0]], 1]], worte = [sn.w, vm.w, hm.w, ...(rechts ? [[-1.8, H / 2, 'Untertritt', 3, 'middle', 90]] : [])];
      return baue(rechts ? 'Formbund rechts, mit Untertritt' : 'Formbund links', '1 × Oberstoff außen, 1 × innen gegengleich, 1 × Einlage ohne Zugabe', rechts ? kanten.map(([p, z]) => [p.map(sp).reverse(), z]).reverse() : kanten,
        { linien: [[sn.l[0].map(n), 'd'], ...(rechts ? [[vm.l[0].map(n), 'd']] : [])], worte: worte.map((w) => (rechts ? [-w[0], w[1], w[2], w[3], w[4], 180 - w[5]] : w)), faden: [n([1.2, 0.5]), n([1.2, H - 0.5])], tx: n(m)[0], ty: m[1], eng: 1.2 });
    };
    return [halb(false), halb(true)];
  }
  function jeans(R) {
    const e = eingriff(R), s = R.sattel, l = R.werte.bundweite, v = kante(R.vorn) - 0.25, m = (s.unten[0][0] + s.unten[s.unten.length - 1][0]) / 2, my = (s.oben[Math.floor(s.oben.length / 2)][1] + s.unten[Math.floor(s.unten.length / 2)][1]) / 2, taille = [TASCHE.slice(0, 2), TASCHE.slice(1, 3), TASCHE.slice(2, 4), TASCHE.slice(3, 5), [TASCHE[4], TASCHE[0]]], k = gesaessPlatz(R).k, mz = [[0, 0], [7, 0], [6.6, 8.5], [0.4, 8.5]], fd = [[e.l[0] + 1.5, e.so[1] + 4], [e.l[0] + 1.5, e.so[1] + 19]];
    const st = (x, t) => [[[[x, 0], [x, 8]], 'd'], [x - 0.25, 4, t, 3, 'middle', 90]], marken = [st(l, 'vordere Mitte'), st(v, 'Seitennaht'), st(l / 2, 'hintere Mitte'), st(l - v, 'Seitennaht')];
    return [
      baue('Sattel', '2 × Oberstoff, gegengleich', [[s.oben, 1], [s.seite, SEITE], [[...s.unten].reverse(), KAPP(R)], [[...s.mitte].reverse(), KAPP(R)]], { faden: [[m, my - 1.6], [m, my + 1.6]], worte: [[s.mitte[0][0] + 1, (s.mitte[0][1] + s.mitte[s.mitte.length - 1][1]) / 2, 'hintere Mitte', 3, 'middle', 90]], tx: m - 4.8, ty: my + 0.3 }),
      baue('Vordertasche, vorderer Beutel', '2 × Taschenfutter, gegengleich', e.vorn, { faden: fd, tx: (e.l[0] + e.so[0]) / 2 + 0.6, ty: e.tief - 7 }),
      baue('Vordertasche, hinterer Beutel', '2 × Taschenfutter, gegengleich', e.hinten, { faden: fd, linien: [[e.kurve, 'd']], tx: (e.l[0] + e.so[0]) / 2 + 0.6, ty: e.tief - 7 }),
      baue('Vordertasche, Hüftteil', '2 × Oberstoff, gegengleich', e.besatz, { linien: [[e.kurve, 'd'], [[...e.muenze, e.muenze[0]], 'd']], faden: [[e.so[0] - 0.8, e.so[1] + 1.5], [e.so[0] - 0.8, e.so[1] + 9]], tx: e.so[0] - 5.6, ty: e.so[1] + 6.4, worte: [[e.muenze[0][0] + 3.5, e.muenze[0][1] + 7.9, 'Münztasche nur rechts', 3, 'middle', 0]] }),
      baue('Münztasche', '1 × Oberstoff', [[mz.slice(0, 2), 2], [mz.slice(1, 3), 1], [mz.slice(2, 4), 1], [[mz[3], mz[0]], 1]], { faden: [[5.9, 1], [5.9, 7]], tx: 3 }),
      baue('Gesäßtasche', '2 × Oberstoff', taille.map((p, i) => [p.map((q) => [q[0] * k, q[1] * k]), i ? 1 : 3]), { faden: [[-5 * k, 2], [-5 * k, 11 * k]], tx: 0.6 }),
      besatz(R, true), untertritt(R),
      ...(R.jeansbund ? jeansFormbund(R) : [eckig('Bund', '1 × Oberstoff, 1 × Einlage', l + 3.5, 8, [1, 1, 1, 1], { linien: [[[[0, 4], [l + 3.5, 4]], 'd'], ...marken.map((q) => q[0])], worte: [...marken.map((q) => q[1]), [l + 1.9, 3.75, 'Untertritt', 3, 'middle', 0], [v / 2, 3.75, 'Bruch', 3, 'middle', 0]], faden: [[v + 2, 6], [v + 12, 6]], tx: v / 2, ty: 1.4 })]),
      schlaufen(3.6, 8.5),
    ];
  }
  const gummi = (R) => [eckig('Bund', '2 × Oberstoff', R.werte.oben / 2, 9, [1, 1, 1, 1], { linien: [[[[0, 4.5], [R.werte.oben / 2, 4.5]], 'd']], worte: [[8, 4.25, 'Bruch', 3, 'middle', 0]], ty: 1.6, faden: [[2, 6.5], [14, 6.5]] }), ...fluegel(R)];

  // Alle Teile außer Vorder- und Hinterhose
  const klein = (R) => { const z = R.zu || {}; SEITE = z.seite ?? 1.5; MITTE = z.mitte ?? 3; OHNE = !!z.ohne; try { return kleinteile(R); } finally { SEITE = 1.5; MITTE = 3; OHNE = false; } };
  const kleinteile = (R) => (R.modell === 'jeans' ? jeans(R) : R.modell === 'gummi' ? gummi(R) : [...(R.formbund ? formbund(R) : bund(R)), besatz(R), untertritt(R), ...fluegel(R), ...paspel(R), schlaufen(3, 7)]);

  // Rechtecke dicht packen. teile: [{ w, h }], hoehen: erlaubte Bogenhöhen. Liefert Bögen mit { h, platz: [{ i, x, y, quer }] }
  function packe(teile, W, hoehen) {
    const boegen = [], reihe = teile.map((t, i) => ({ ...t, i })).sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w * b.h - a.w * a.h);
    const suche = (bo, t) => { let best = null; for (const q of [0, 1]) { const w = q ? t.h : t.w, h = q ? t.w : t.h; for (const r of bo.frei) if (w <= r.w + 1e-6 && h <= r.h + 1e-6) { const p = [r.y + h, r.x + w]; if (!best || p[0] < best.p[0] || (p[0] === best.p[0] && p[1] < best.p[1])) best = { p, x: r.x, y: r.y, w, h, quer: !!q }; } } return best; };
    const setze = (bo, t, b) => { bo.platz.push({ i: t.i, x: b.x, y: b.y, quer: b.quer }); const neu = []; for (const r of bo.frei) { if (b.x >= r.x + r.w || b.x + b.w <= r.x || b.y >= r.y + r.h || b.y + b.h <= r.y) { neu.push(r); continue; } if (b.x > r.x) neu.push({ ...r, w: b.x - r.x }); if (b.x + b.w < r.x + r.w) neu.push({ ...r, x: b.x + b.w, w: r.x + r.w - b.x - b.w }); if (b.y > r.y) neu.push({ ...r, h: b.y - r.y }); if (b.y + b.h < r.y + r.h) neu.push({ ...r, y: b.y + b.h, h: r.y + r.h - b.y - b.h }); } bo.frei = neu.filter((r, i) => r.w > 5 && r.h > 5 && !neu.some((s, j) => j !== i && s.x <= r.x && s.y <= r.y && s.x + s.w >= r.x + r.w && s.y + s.h >= r.y + r.h && (j < i || s.w * s.h > r.w * r.h))); };
    for (const t of reihe) {
      let b = null, bo = null; for (const k of boegen) { b = suche(k, t); if (b) { bo = k; break; } }
      if (!bo) for (const h of hoehen) { bo = { h, frei: [{ x: 0, y: 0, w: W, h }], platz: [] }; b = suche(bo, t); if (b) { boegen.push(bo); break; } }
      if (b) setze(bo, t, b); else throw Error('Teil passt auf keinen Bogen');
    }
    return boegen;
  }
  const kasten = (p) => { const x = p.map((q) => q[0]), y = p.map((q) => q[1]), a = Math.min(...x), b = Math.min(...y); return { x: a, y: b, w: Math.max(...x) - a, h: Math.max(...y) - b }; };
  return { klein, eingriff, gesaessPlatz, TASCHE, packe, kasten, kante };
})();
