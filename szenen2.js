// Zweite Hälfte der Animationen: Taschen, Schlitz, Beine, Bund und Finish.
(function () {
  'use strict';
  const S = SZENEN, { zugV, zugH, kappe, abn, cm, hose, neben, fahrt, gefaltet, drehe, spiegel } = S._;
  const { eck, rund, versetzt, verschoben, ort, klappe, mix, klemm, sanft } = Werkbank, { gerade, bez2, bez3, kette } = Schnitt;
  const s = (name, box, d, m, papier) => { S[name] = { box, d, m, papier }; };
  const laeuft = (n) => n > 0 && n < 1, da = (P, a, z) => P(a, a + 0.5) * (z ? 1 - P(z, z + 0.4) : 1);

  // ---------- 5 Paspeltasche: Eingriff von x = 0 bis 13 auf y = 0, Taille bei y = -8 ----------
  const TUCH = eck(-6, -8, 25, 21), dunkel = 'rgba(8,16,16,.55)';
  const abnNaht = (b, bis = 4) => { b.linie([[4.3, -8], [4.4, bis]], { f: dunkel, w: 1.8 }); b.linie([[8.7, -8], [8.6, bis - 2]], { f: dunkel, w: 1.8 }); };
  s('paspel1', [-6.5, -10, 26, 23], 12, (b, P) => {
    b.stoff(TUCH, 'ober', { h: 0.8 }); abnNaht(b); b.kreide([[0, 0], [13, 0]], P(0.8, 2.4)); for (const x of [0, 13]) b.kreide([[x, -1.6], [x, 1.6]], P(2.4 + x / 26, 3 + x / 26)); b.mass([-3, -8], [-3, 0], '8 cm', { n: P(3.6, 4.6) }); b.mass([0, 3.8], [13, 3.8], '12 bis 13 cm', { n: P(4.6, 5.6) });
    const a = P(6.6, 7.6); b.mit({ a }, () => { b.flaeche(rund(-2, -2, 17, 4, 0.4), 'rgba(255,255,255,.2)'); b.linie([...rund(-2, -2, 17, 4, 0.4), [14.6, -2]], { f: '#fff', w: 1.8, strich: [6, 5] }); }); b.wort('Einlage von links, rundum 2 cm', 9, 8.6, { a, zu: [14.2, 2] });
  });
  s('paspel2', [-2.4, -3.6, 20.8, 11], 12, (b, P) => {
    const st = eck(0, 0, 16, 2), k = mix(1, -1, P(5, 6.8)); if (k > -0.98) b.stoff(st, 'links', { h: 0.9 }); else b.stoff(eck(0, 1, 16, 1), 'ober', { h: 1.2 }); const e = P(1.8, 3); if (k > 0.9) b.mit({ a: e, y: (1 - e) * -2 }, () => b.stoff(eck(0.1, 0.05, 15.8, 1.9), 'einlage', { h: 0.2 }));
    if (k <= 0.98 && k > -0.98) { b.stoff(eck(0, 1, 16, 1), 'einlage', { h: 0.6 }); b.klappe(eck(0, 0, 16, 1), [0, 1], [16, 1], k, 'einlage', 'ober'); }
    b.mass([-0.9, 0], [-0.9, 2], '', { n: P(0.4, 1), a: 1 - P(4.6, 5) }); b.wort('2 cm', 0.4, -1.4, { a: da(P, 0.8, 4.6) }); b.wort('Bruchkante', 14, -0.6, { a: P(6.9, 7.4), zu: [14, 1] }); b.wort('Einlage', 8, -1.4, { a: da(P, 2.6, 4.6) });
    b.kreide([[0.3, 1.5], [15.7, 1.5]], P(8, 10)); b.wort('Stepplinie genau in der Mitte', 8, 4.2, { a: P(9.6, 10.1), zu: [8, 1.5] });
  });
  const paspeln = (b, o = 1, u = 1, a = 1) => { if (o > 0) b.mit({ y: (1 - o) * -2.4, a: o * a }, () => { b.stoff(eck(-1.5, -1, 16, 1), 'ober', { h: 0.8, dunkel: -0.1 }); b.linie([[-1.5, -0.93], [14.5, -0.93]], { f: '#fff', w: 1.3, a: 0.4 }); }); if (u > 0) b.mit({ y: (1 - u) * 2.4, a: u * a }, () => { b.stoff(eck(-1.5, 0, 16, 1), 'ober', { h: 0.8, dunkel: -0.1 }); b.linie([[-1.5, 0.93], [14.5, 0.93]], { f: '#fff', w: 1.3, a: 0.4 }); }); };
  s('paspel3', [-3.2, -5.6, 19.4, 13], 13, (b, P) => {
    b.stoff(TUCH, 'ober', { h: 0.6 }); b.kreide([[0, 0], [13, 0]]); for (const x of [0, 13]) b.kreide([[x, -2], [x, 2]]); paspeln(b, P(0.6, 1.6), P(1.6, 2.6)); b.linie([[-1.5, 0], [14.5, 0]], { f: '#1B2B29', w: 1.4, a: P(2.4, 2.8) }); for (const x of [0, 13]) b.kreide([[x, -2], [x, 2]], 1, { a: 0.7 });
    b.wort('Bruchkanten nach außen', 6.5, -3, { a: da(P, 2.8, 10.4), zu: [6.5, -1] }); b.naht([[0, -0.5], [13, -0.5]], P(3.8, 6.2)); b.naht([[13, 0.5], [0, 0.5]], P(6.8, 9.2)); b.mass([6.5, -0.5], [6.5, 0.5], '', { n: P(9.8, 10.2) }); b.wort('1 cm', 8.4, 3, { a: P(10, 10.5), zu: [6.5, 0.4] });
  });
  s('paspel4', [-3.2, -5.6, 19.4, 13], 13, (b, P) => {
    b.stoff(TUCH, 'links', { h: 0.6 }); b.stoff(rund(-2, -2, 17, 4, 0.4), 'einlage', { h: 0.1 }); for (const y of [-0.5, 0.5]) b.naht([[0, y], [13, y]], 1, { f: '#7A4A1E' }); const m = P(1, 5), o = 0.12 + 0.1 * P(5, 6);
    if (m > 0) b.flaeche([[6.5 - 5.5 * m, 0], [6.5 - 5.4 * m, -o], [6.5 + 5.4 * m, -o], [6.5 + 5.5 * m, 0], [6.5 + 5.4 * m, o], [6.5 - 5.4 * m, o]], '#13211F'); if (laeuft(m)) b.schere(6.5 + 5.5 * m, 0, 0);
    [[12, 0, 13, -0.5], [12, 0, 13, 0.5], [1, 0, 0, -0.5], [1, 0, 0, 0.5]].forEach(([x, y, z, w], i) => { const n = P(6 + i * 0.9, 6.7 + i * 0.9); b.linie([[x, y], [mix(x, z, 0.94), mix(y, w, 0.94)]], { n, f: '#13211F', w: 3.4 }); if (laeuft(n)) b.schere(mix(x, z, n), mix(y, w, n), Math.atan2(w - y, z - x), undefined, 0.8); });
    b.ring(13, -0.5, 13, P(9.8, 10.3)); b.ring(13, 0.5, 13, P(9.8, 10.3)); b.wort('bis dicht an den letzten Stich', 8.4, 3.6, { a: P(9.8, 10.3), zu: [13, 0.6] }); b.mass([0, -1.4], [1, -1.4], '1 cm', { a: P(10.4, 10.9), ab: -20 });
  });
  s('paspel5', null, 16, (b, P, t) => {
    b.sicht(...fahrt([-3.2, -5.6, 19.4, 13], [9.4, -3.4, 8.6, 6.8], P(8.6, 10))); b.tisch(); const w = P(1, 3), z = P(10.2, 11.8);
    b.stoff(TUCH, 'ober', { h: 0.6 }); abnNaht(b, -0.55); b.linie([[4.4, 0.55], [4.4, 4]], { f: dunkel, w: 1.8 }); b.linie([[8.6, 0.55], [8.6, 2]], { f: dunkel, w: 1.8 }); b.flaeche(eck(0, -0.5, 13, 1), '#13211F', w);
    for (const v of [-1, 1]) { b.klappe(eck(0, v < 0 ? -1 : 0.5, 13, 0.5), [0, 0.5 * v], [13, 0.5 * v], mix(1, -1, w), 'ober', 'ober', { h: 0.5, dunkel: -0.1 }); if (w < 1) b.stoff(eck(-1.5, v < 0 ? -0.5 : 0, 16, 0.5), 'ober', { a: 1 - w, h: 0.2, dunkel: -0.1 }); }
    if (w >= 1) b.linie([[0, 0], [13, 0]], { f: '#13211F', w: 2 }); const q = []; for (let i = 0; i <= 26; i++) q.push([0.2 + i * 0.485, i % 2 ? 0.3 : -0.3]); b.linie(q, { n: P(3.8, 7), f: '#FFF7E2', w: 2.4 }); if (laeuft(P(3.8, 7))) { const o = ort(q, P(3.8, 7)); b.nadel(o.x, o.y, 0.5); } b.wort('Schrägstiche zuheften', 6.5, 3.2, { a: da(P, 4.4, 8) });
    if (z > 0) { b.stoff(eck(13, -8, 9, 21), 'links', { h: 0.2, dunkel: 0.25, a: z }); b.stoff(eck(13, -1, 1.5, 2), 'ober', { h: 0.5, a: z, dunkel: -0.1 }); b.linie([[13, 0], [14.5, 0]], { f: '#13211F', w: 1.6, a: z }); b.stoff([[13, -0.5], [14, 0], [13, 0.5]], 'links', { h: 0.4, a: z }); b.klappe(eck(13, -8, 6, 21), [13, -8], [13, 13], mix(1, -1, z), 'ober', 'links', { h: 1.4 }); }
    const n = P(12.2, 14.2); b.naht([[13.14, -0.95], [13.14, 0.95], [13.2, 0.95], [13.2, -0.95], [13.26, -0.95], [13.26, 0.95]], n, { l: 0.18 }); b.wort('Dreieck auf den\nPaspelenden', 15.6, 2.2, { a: P(12, 12.6), zu: [13.8, 0.05] });
  });
  s('paspel6', [-7.5, -10.5, 28, 31], 15, (b, P) => {
    b.stoff(eck(-6, -8, 25, 28), 'links', { h: 0.7 }); b.stoff(eck(-1.5, -1.5, 16, 3), 'ober', { h: 0.4, dunkel: -0.08 }); b.linie([[0, 0], [13, 0]], { f: '#13211F', w: 2 }); const k = mix(-0.96, 1, P(2.6, 4)), beutel = [...rund(-1.5, 1.2, 16, 15.3, 2)].map((q) => (q[1] < 4 ? [q[0] < 6 ? -1.5 : 14.5, Math.min(q[1], 1.2)] : q));
    b.klappe(beutel, [-2, 1.2], [15, 1.2], k, 'futter', 'futter'); b.naht([[-1, 1.4], [14, 1.4]], P(0.6, 2.4), { f: '#7A4A1E' }); b.wort('an die untere Paspel', 6.5, -5, { a: da(P, 0.8, 2.6), zu: [6.5, 1.2] });
    const r = P(5, 6.8), y = (1 - r) * -26; if (r > 0) b.mit({ y }, () => { b.stoff([...rund(-1.5, -8, 16, 24.5, 2)].map((q) => (q[1] < -4 ? [q[0] < 6 ? -1.5 : 14.5, -8] : q)), 'futter', { h: 1.2 }); b.stoff(eck(-1.5, -3, 16, 6), 'links', { h: 0.2, a: 0.9 }); b.zickzack([[-1.5, 3], [14.5, 3]], 1, { f: '#7A4A1E' }); });
    b.naht([[-1, -0.8], [14, -0.8]], P(7.6, 9), { f: '#7A4A1E' }); const run = [[-0.7, -0.8], [-0.7, 14], ...bez2([-0.7, 14], [-0.7, 15.7], [1, 15.7], 6), [12, 15.7], ...bez2([12, 15.7], [13.7, 15.7], [13.7, 14], 6), [13.7, -0.8]]; b.naht(run, P(9.4, 12.6), { f: '#7A4A1E' }); b.wort('Besatz', 6.5, 1.2, { a: P(7, 7.6) }); b.wort('oben bis in die Bundnaht', 6.5, -5.6, { a: P(12.8, 13.4) });
  });

  // ---------- 6 Flügeltasche ----------
  const fl = (R) => {
    const t0 = R.tiefer0 || 0, u = t0 ? Math.max(0, t0 - 2) : 0; // u: so viel tiefer endet der Eingriff bei einer tiefer sitzenden Hose
    const o = R.vorn.seite, bei = (y) => { const i = o.findIndex((q) => q[1] >= y), n = (y - o[i - 1][1]) / (o[i][1] - o[i - 1][1]); return [mix(o[i - 1][0], o[i][0], n), y]; }, tl = R.vorn.taille, hoch = (x) => { const i = Math.max(1, tl.findIndex((q) => q[0] >= x)), n = (x - tl[i - 1][0]) / (tl[i][0] - tl[i - 1][0] || 1); return [x, mix(tl[i - 1][1], tl[i][1], n)]; }, a = hoch(R.vorn.p.seiteO[0] - 4), e = bei(18 + u), x1 = a[0] - 7, o1 = hoch(x1), seite = (y) => [...o.filter((q) => q[1] < y), bei(y)];
    const rest = kappe(R.vorn.umriss, 32), ohne = [...tl.filter((q) => q[0] < a[0]), a, e, ...o.filter((q) => q[1] > 18 + u && q[1] < 32), bei(32), ...[...R.vorn.innen].reverse().filter((q) => q[1] < 32), ...[...R.vorn.mitte].reverse()];
    const beutel = [o1, a, R.vorn.p.seiteO, ...seite(21 + u).slice(1), ...bez2(bei(21 + u), [bei(24 + u)[0] - 1, 27.5 + u], [x1 + 5, 27.5 + u], 8), ...bez2([x1 + 5, 27.5 + u], [x1, 27.5 + u], [x1, 23 + u], 6)], ecke = [a, R.vorn.p.seiteO, ...seite(18 + u).slice(1)];
    const links = [o1, a, e, bei(21 + u), ...bez2(bei(21 + u), [bei(24 + u)[0] - 1, 27.5 + u], [x1 + 5, 27.5 + u], 8), ...bez2([x1 + 5, 27.5 + u], [x1, 27.5 + u], [x1, 23 + u], 6)];
    const n = [e[1] - a[1], a[0] - e[0]], l = Math.hypot(...n), d = (w) => [[a[0] - n[0] / l * w, a[1] - n[1] / l * w], [e[0] - n[0] / l * w, e[1] - n[1] / l * w]];
    return { u, a, e, x1, o1, hoch, bei, seite, rest, ohne, beutel, links, ecke, d };
  };
  const FBOX = (R) => [R.vorn.p.mitteO[0] - 6, -5, 37, 36];
  s('fluegel1', null, 12, (b, P, t, { R }) => {
    const f = fl(R); b.sicht(...FBOX(R)); b.tisch(); b.stoff(f.rest, 'links', { h: 0.8 }); b.kreide([f.a, f.e], P(0.6, 2)); b.mass([f.a[0], -1.4], [R.vorn.p.seiteO[0], -1.4], '4 cm', { n: P(2, 2.8), ab: -15 }); b.mass([f.e[0] + 2.2, 0], [f.e[0] + 2.2, 18], '18 cm', { n: P(2.6, 3.6) });
    const n = P(4.4, 6.4), i = f.d(0.5), o = f.d(-0.5), m = (p, q) => [mix(p[0], q[0], n), mix(p[1], q[1], n)]; if (n > 0) b.stoff([i[0], m(i[0], i[1]), m(o[0], o[1]), o[0]], '#F7F2E4', { h: 0.4 }); b.heft([f.a, f.e], P(7, 9.4), { f: '#C2410C' }); if (laeuft(P(7, 9.4))) { const q = ort([f.a, f.e], P(7, 9.4)); b.nadel(q.x, q.y, q.w); } b.wort('Nahtband,\nleicht eingehalten', f.a[0] - 9, 15, { a: P(6.4, 7), zu: f.d(0.5).reduce((p, q) => [mix(p[0], q[0], 0.6), mix(p[1], q[1], 0.6)]) });
  });
  s('fluegel2', null, 16, (b, P, t, { R }) => {
    const f = fl(R); b.sicht(...FBOX(R)); b.tisch(); const k1 = mix(1, -1, P(6.8, 8.4)), k2 = mix(-1, 0.999, P(10.6, 12)); if (t > 10.6) { b.klappe(f.links, f.a, f.e, k2, 'futter', 'futter', { h: 0.5 }); }
    b.stoff(f.ohne, 'ober', { h: 0.9 }); if (t <= 10.6) b.mit({ x: (1 - P(0.6, 1.8)) * 14, a: P(0.6, 1.2) }, () => b.klappe(f.links, f.a, f.e, k1, 'futter', 'futter')); b.naht(f.d(0.7), P(2.2, 4.8) , { a: 1 - P(6.8, 7.4), f: '#7A4A1E' }); b.wort('rechts auf rechts', f.x1 - 1, 12, { a: da(P, 1.4, 6.4) });
    const sc = P(5, 6.6); if (laeuft(sc)) { const q = ort(f.d(0.25), sc); b.schere(q.x, q.y, q.w); } if (t > 8.4 && t < 10.7) b.naht(f.d(-0.35), P(8.5, 10.3), { f: '#7A4A1E' }); b.wort('auf den Beutel steppen', f.a[0] - 6, 22, { a: da(P, 8.4, 10.3) }); b.naht(f.d(0.6), P(12.4, 14.8)); b.wort('6 mm', f.a[0] - 6, 10, { a: P(14.4, 14.9), zu: ort(f.d(0.6), 0.5) && [ort(f.d(0.6), 0.5).x, ort(f.d(0.6), 0.5).y] });
  });
  const huefte = (f) => { const i = f.d(4), y = 20.5 + f.u, u = f.bei(y); const x = i[0][0] - 0.4; return [f.hoch(x), f.seite(y)[0], ...f.seite(y).slice(1), u, [i[1][0] - 0.6, y]]; };
  s('fluegel3', null, 14, (b, P, t, { R }) => {
    const f = fl(R), r = P(5.6, 7.6), h = huefte(f), ik = [h[0], h[h.length - 1]]; b.sicht(...FBOX(R)); b.tisch(); const dx = (1 - r) * 3; if (r > 0) b.mit({ a: 0 }, () => {});
    b.mit({ x: dx, y: 0 }, () => { b.stoff(f.beutel, 'futter', { h: 0.7 }); b.mit({ y: (1 - P(0.6, 1.8)) * -9, a: P(0.6, 1.2) }, () => b.stoff(h, 'ober', { h: 0.5 })); b.zickzack(ik, P(1.8, 2.2), { b: 0.5 }); b.naht([[ik[0][0] + 0.5, ik[0][1]], [ik[1][0] + 0.5, 20.4]], P(2.4, 4.8)); }); b.wort('Hüftteil', f.a[0] + 1.6, 7, { a: da(P, 1.6, 5.4) });
    if (r > 0) { b.mit({ x: (1 - r) * -14, a: P(5.6, 6) }, () => { b.stoff(f.ohne, 'ober', { h: 1.2 }); b.naht(f.d(0.6), 1); }); } const m = ort([f.a, f.e], 0.5); b.steck(f.a[0] + 1.2, 1.2, 0.4, P(8, 8.4)); b.steck(f.e[0] - 1, 17.6, 0.4, P(8.3, 8.7)); b.pfeil([m.x - 5, m.y + 1.4], [m.x - 0.6, m.y + 0.2], { a: P(9.2, 9.8) }); b.wort('3 mm Luft', m.x - 9, m.y + 2.6, { a: P(9.2, 9.8) });
  });
  s('fluegel4', null, 14, (b, P, t, { R }) => {
    const f = fl(R); b.sicht(...FBOX(R)); b.tisch(); b.stoff(f.rest, 'links', { h: 0.8 }); const w = P(4.8, 6.2); b.mit({}, () => { b.stoff(f.beutel, 'futter', { h: 0.9 }); b.stoff(f.links, 'futter', { h: 0.4, a: 0.9 }); }); const i0 = f.beutel.findIndex((q) => q[1] >= 21), rand = [f.bei(21), ...f.beutel.slice(i0 + 1), f.o1];
    b.naht(versetzt(rand, -0.4), P(0.8, 4.2), { f: '#7A4A1E' }); b.wort('erste Naht 4 mm', f.x1 + 6, 14, { a: da(P, 1.4, 5) }); if (w > 0) { b.linie(rand, { f: '#D9CDB2', w: 5, a: w }); b.naht(versetzt(rand, -1), P(6.4, 9.4), { f: '#7A4A1E' }); } b.wort('wenden, dann 6 mm', f.x1 + 6, 14, { a: da(P, 5.6, 9.6) }); b.heft([[f.x1, 0.7], [R.vorn.p.seiteO[0], 0.7]], P(9.8, 11), { f: '#C2410C' }); b.heft(versetzt(f.seite(21), -0.7), P(11, 12.4), { f: '#C2410C' }); b.wort('an Taille und Seite\nfestheften', f.x1 + 6, 14, { a: P(11, 11.6) });
  });

  Object.assign(S._, { fl, huefte });

  // ---------- 7 Schlitz: vordere Mitte x = 0, Taille y = 0, Schlitzende y = 17. Bild links ist rechts an der Trägerin ----------
  const besatz = [[0, 0], [5, 0], [5, 13], ...bez2([5, 13], [5, 19], [0, 19], 8)], SB = [-14, -3.5, 28, 27];
  const rv = (b, x, y0, y1, { a = 1, band = [-1.4, 1.4] } = {}) => b.mit({ a }, () => {
    b.stoff(eck(x + band[0], y0 - 0.8, band[1] - band[0], y1 - y0 + 1.6), '#39424B', { h: 0.5 }); b.flaeche(eck(x - 0.32, y0, 0.64, y1 - y0), '#8E9A9E'); const g = b.ctx; g.strokeStyle = '#DDE4E6'; g.lineWidth = b.px(1.6); g.beginPath(); for (let y = y0 + 0.1; y < y1; y += 0.32) { g.moveTo(x - 0.28, y); g.lineTo(x + 0.28, y); } g.stroke();
    b.stoff(rund(x - 0.5, y0, 1, 1.3, 0.25), '#D5DCDD', { h: 0.6 }); b.stoff(rund(x - 0.22, y0 + 0.9, 0.44, 2, 0.2), '#BFC8CA', { h: 0.8 }); b.stoff(eck(x - 0.45, y1 - 0.2, 0.9, 0.35), '#D5DCDD', { h: 0.3 });
  });
  s('schlitz1', [-3, -5, 27, 27], 13, (b, P) => {
    const e = P(1.6, 2.8); b.stoff(besatz, 'links', { h: 0.9 }); b.mit({ a: e, x: (1 - e) * -2 }, () => b.stoff(besatz, 'einlage', { h: 0.1 })); b.wort('Besatz\nrechts', 2.4, 7, { a: P(0.4, 0.9) }); b.mass([0, -1.4], [5, -1.4], '5 cm', { n: P(0.6, 1.2), ab: -15 });
    const k = mix(1, -1, P(3.6, 5)), um = P(7.4, 8.8), x = 14; b.wort('Untertritt\nlinks', x + 2.6, 7, { a: P(9, 9.6) }); if (um < 0.5) b.mit({ x, sx: Math.max(0.02, 1 - um * 2) }, () => { b.stoff(eck(0, 0, 5, 19), 'ober', { h: 0.8 }); b.klappe(eck(-5, 0, 5, 19), [0, 0], [0, 19], k, 'ober', 'links'); b.naht([[0.1, 17.6], [2.6, 18.2], [5, 18.2]], P(5.4, 7)); }); else b.mit({ x: x, sx: Math.max(0.02, um * 2 - 1) }, () => { b.stoff([[0, 0], [5, 0], [5, 18.2], [2.6, 18.2], [0, 17.6]], 'ober', { h: 1 }); });
    if (um >= 1) { b.zickzack([[x + 5, 0], [x + 5, 18.2]], P(9.4, 11), { b: 0.5 }); b.zickzack([[5, 0], [5, 13], ...bez2([5, 13], [5, 19], [0, 19], 8)], P(10.2, 12), { b: 0.5 }); b.wort('Untertritt\nlinks', x + 2.6, 7, { a: P(9, 9.6) }); }
  });
  s('schlitz2', null, 12, (b, P, t, { R }) => {
    const v = R.vorn, u = kappe(zugV(R), 40), m = v.mitte; b.sicht(m[m.length - 1][0] - 8, -5, 40, 42); b.tisch(); b.mit({ x: -0.5, y: 0.5 }, () => b.stoff(u, 'ober', { h: 0.9 })); b.stoff(u, 'links', { h: 0.6 });
    const j = R.modell === 'jeans', oben = m[0][1], g = Schnitt.laenge(m), y0 = m.findIndex((q) => q[1] >= oben + (j ? 14 : 17)), von = Schnitt.laenge(m.slice(0, y0 + 1)) / g, bis = j ? 1 : 1 - 3 / g, w = Werkbank.teilweg(m, von, bis); b.kreide(Werkbank.teilweg(m, 0, von), 1, { a: 0.6 }); b.mass([m[0][0] - 2.6, oben], [m[0][0] - 2.6, m[y0][1]], '', { n: P(0.8, 1.8) }); b.wort(j ? 'Schlitz 14 cm' : 'Schlitz\n16 bis 18 cm', m[0][0] + 9, 7, { a: P(1.6, 2.1), zu: [m[4][0], 8] });
    b.ring(w[0][0], w[0][1], 13, da(P, 2.4, 9)); b.wort('Schlitzende,\ngut verriegeln', 7, 20, { a: P(2.4, 3), zu: w[0] }); b.naht(w, P(3.6, 8)); const z = m[m.length - 1], q = w[w.length - 1]; if (!j) b.mass(q, z, '', { n: P(8.6, 9.2) }); b.wort(j ? 'bis ganz unten nähen' : '3 cm offen lassen', q[0] + 5, q[1] + 6, { a: P(9, 9.5), zu: [(q[0] + z[0]) / 2, (q[1] + z[1]) / 2] });
  });
  const LI = (x) => [[-14, 0], [x, 0], [x, 24], [-14, 24]], RE = (x) => [[x, 0], [14, 0], [14, 24], [x, 24]];
  const unten = (b) => { b.linie([[0, 17], [0, 24]], { f: dunkel, w: 2 }); };
  s('schlitz3', SB, 14, (b, P, t) => {
    const k1 = mix(1, -1, P(5.4, 7)), k2 = mix(-1, 0.999, P(9.8, 11.2)), be = spiegel(besatz), bz = [[1, 0], [-5, 0], [-5, 13], ...bez2([-5, 13], [-5, 19], [1, 19], 8)]; b.stoff(RE(0), 'ober', { h: 0.5, dunkel: 0.18 }); if (t > 9.8) b.klappe(be, [0, 0], [0, 19], k2, 'ober', 'ober', { h: 0.6 }); b.stoff(LI(k1 > 0.99 ? 0.9 : 0), 'ober', { h: 1 }); unten(b);
    if (t <= 9.8) b.mit({ x: (1 - P(0.6, 1.6)) * -8, a: P(0.6, 1) }, () => (k1 > 0.99 ? b.stoff(bz, 'einlage', { h: 0.8 }) : b.klappe(be, [0, 0], [0, 19], k1, 'einlage', 'ober'))); if (k1 > 0.99) b.naht([[0, 0], [0, 17]], P(1.9, 4.8), { f: '#7A4A1E' }); if (t < 9.9) b.naht([[0.3, 0.2], [0.3, 16.6]], P(7.2, 9.4)); b.wort('Besatz rechts auf rechts', -5, -1.8, { a: da(P, 1.4, 5.2) }); b.wort('Zugaben auf den Besatz steppen', 0, -1.8, { a: da(P, 7.2, 9.4) });
    const n = P(11.4, 13.2); if (laeuft(n)) b.eisen(-2.4, mix(16, 2, n), -Math.PI / 2, { k: 3 }); b.wort('Kante rollt 1 mm nach innen', -3, 21, { a: P(12.4, 13), zu: [0, 13] });
  });
  s('schlitz4', SB, 13, (b, P) => {
    const u = P(0.6, 1.6), z = P(1.8, 2.8), r = P(3.2, 4.8); b.mit({ y: (1 - u) * 6, a: u }, () => b.stoff([[-3.6, 0], [1.6, 0], [1.6, 18.2], [-1, 18.2], [-3.6, 17.4]], 'ober', { h: 0.7, dunkel: -0.1 })); b.wort('Untertritt', -8.6, 5, { a: P(1.2, 1.7), zu: [-3.2, 6] }); b.mit({ y: (1 - z) * -7 }, () => rv(b, -0.95, 1, 16.6, { a: z }));
    b.mit({ x: (1 - r) * 5 }, () => { b.stoff(RE(-0.5), 'ober', { h: 1.1 }); b.kreide([[0, 0], [0, 17]], 1, { a: 0.8, w: 1.6, strich: [5, 5] }); }); b.wort('vordere Mitte', 6, 4, { a: P(4.8, 5.3), zu: [0, 5] }); b.mass([-0.5, 9.4], [0, 9.4], '', { n: P(5.4, 5.8) }); b.wort('5 mm', 4, 9.4, { a: P(5.6, 6.1), zu: [0, 9.4] }); b.naht([[-0.3, 0], [-0.3, 17]], P(6.6, 10.6)); b.wort('knapp neben den Zähnchen', -5.6, 21, { a: P(10.4, 11), zu: [-0.35, 14] });
  });
  s('schlitz5', SB, 14, (b, P) => {
    b.stoff(LI(0.5), 'links', { h: 0.4 }); b.stoff(RE(0), 'links', { h: 0.5 }); unten(b); b.stoff(besatz, 'ober', { h: 0.7 }); const k = mix(1, 0.32, P(1.4, 2.6)); rv(b, 0.95, 1, 16.6, { band: [-1.4, 1.5] }); b.mit({ x: -0.6, sx: -k }, () => b.stoff([[-3.4, 0], [1.6, 0], [1.6, 18.2], [-1, 18.2], [-3.4, 17.4]].map((q) => [q[0] + 3.4, q[1]]), 'ober', { h: 1.3, dunkel: 0.1 * (1 - k) }));
    b.wort('Ansicht von innen', 0, -1.9, { a: P(0.2, 0.7) }); b.wort('Untertritt\nweggeklappt', -8.6, 7, { a: P(2.4, 3) }); b.naht([[2.25, 0.4], [2.25, 16.9]], P(3.8, 6.8)); b.naht([[1.65, 0.4], [1.65, 16.9]], P(7.2, 10.2)); b.wort('nur Band und Besatz', 8.6, 21, { a: P(10.2, 10.8), zu: [2.3, 14] }); b.wort('Besatz', 9, 5, { a: P(3, 3.6), zu: [4.2, 6] });
  });
  s('schlitz6', null, 14, (b, P) => {
    b.sicht(...fahrt(SB, [-7, 10.6, 14, 11], P(9.2, 10.2))); b.tisch();
    b.stoff(RE(-0.5), 'ober', { h: 0.6 }); b.stoff(LI(0), 'ober', { h: 1.2 }); unten(b); const j = [[-3.5, 0], [-3.5, 11.5], ...bez2([-3.5, 11.5], [-3.5, 16.4], [0, 17], 10)]; b.kreide(j, P(0.8, 2.8), { a: 0.8 }); b.mass([-3.5, 2.6], [0, 2.6], '', { n: P(2.8, 3.4) }); b.wort('3,5 cm', -8, 2.6, { a: P(3.2, 3.7), zu: [-3.5, 2.6] }); b.naht(j, P(4.2, 9)); b.wort('Untertritt zurücklegen', 3, 12.6, { a: da(P, 9.4, 12.4) });
    const n = P(10.4, 12); b.zickzack([[-0.9, 16.55], [-0.15, 16.95]], n, { b: 0.5, l: 0.07, w: 2.6 }); if (laeuft(n)) b.fuss(mix(-0.9, -0.15, n), 16.75, 0.4, 0.9); b.wort('Riegel durch alle Lagen', 1.4, 19.6, { a: P(12, 12.6), zu: [-0.4, 16.8] });
  });

  // ---------- 8 Beine ----------
  // Naht von links: Zugaben liegen erst zusammen und werden auseinandergebügelt
  const nahtAuf = (b, P, a, z, { zu = 1.5, y0 = -9, y1 = 9 } = {}) => { const n = P(a, z), y = mix(y1 - 1.5, y0 - 4, n), k = (q) => mix(1, -1, sanft((q - y + 1) / 3)), li = [], N = 14; b.stoff(eck(-12, y0, 12, y1 - y0), 'links', { h: 0.4 }); b.stoff(eck(0, y0, 12, y1 - y0), 'links', { h: 0.4 }); b.stoff(eck(0, y0, zu, y1 - y0), 'links', { h: 0.5 }); for (let i = 0; i <= N; i++) { const q = mix(y0, y1, i / N); li.push([zu * k(q), q]); } b.stoff([[0, y0], ...li, [0, y1]], 'links', { h: 0.9, dunkel: 0.08 }); b.linie([[0, y0], [0, y1]], { f: b.faden, w: 2, strich: [6, 3] }); b.zickzack(li, 1, { b: 0.25, l: 0.4 }); b.zickzack([[zu, y0], [zu, y1]], 1, { b: 0.25, l: 0.4 }); if (laeuft(n)) b.eisen(0, y, -Math.PI / 2, { k: 3 }); };
  const beinBox = (R) => [-34, -6, 68, R.yL + 14], bogen = (b, box, a, fn) => { if (a <= 0) return; b.ctx.save(); b.ctx.globalAlpha = a; b.sicht(...box); b.ctx.fillStyle = '#C6D3CC'; b.ctx.fillRect(b.oben.x - 5, b.oben.y - 5, 900, 900); b.tisch(); fn(); b.ctx.restore(); };
  s('seitennaht', null, 15, (b, P, t, { R }) => {
    b.sicht(...beinBox(R)); b.tisch(); const h = zugH(R), v = zugV(R), n = P(0.4, 1.6), q = [...R.vorn.seite].reverse(); b.mit({ x: -1 }, () => b.stoff(h, 'ober', { h: 0.9 })); b.mit({ x: (1 - n) * -26, a: P(0.4, 0.8) }, () => b.stoff(v, 'links', { h: 1 })); const st = (y) => { const o = q.reduce((a, c) => (Math.abs(c[1] - y) < Math.abs(a[1] - y) ? c : a)); return o; };
    [R.yL - 1, R.yK, R.yH, 2].forEach((y, i) => { const o = st(y), a = P(2 + i * 0.4, 2.3 + i * 0.4) * (1 - P(4.6 + i * 1.1, 4.9 + i * 1.1)); b.steck(o[0] - 1, o[1], 0, a); }); b.wort('erst Knie und Saum,\ndann Hüfte', -9, R.yK + 8, { a: da(P, 2, 4.2) }); b.naht(q, P(4.4, 8.6)); b.pfeil([R.saum + 10, R.yL - 4], [R.saum + 10, R.yL - 26], { a: da(P, 4.4, 8.6) });
    bogen(b, [-12, -9, 24, 18], P(9, 9.8), () => { nahtAuf(b, P, 10, 13.4); b.wort('auseinanderbügeln', 6, 6.8, { a: P(10, 10.6) }); });
  });
  s('innennaht', null, 13, (b, P, t, { R }) => {
    b.sicht(...fahrt(beinBox(R), [-34, R.yS - 12, 58, 58], P(2, 3.4) * (1 - P(10.8, 12)))); b.tisch(); const h = zugH(R), v = zugV(R), hi = R.hinten.innen, vi = R.vorn.innen, d = P(3.6, 6), z = hi.map((q, i) => { const w = sanft(1 - i / 20); return [q[0], q[1]]; }); b.mit({ x: -1 }, () => b.stoff(v.map((q) => [q[0], q[1]]), 'ober', { h: 0.8 })); b.stoff(h, 'links', { h: 1 });
    b.steck(hi[20][0] + 1, hi[20][1], Math.PI, P(0.8, 1.2) * (1 - P(8, 8.4))); b.steck(hi[hi.length - 1][0] + 1, R.yL - 1, Math.PI, P(1.1, 1.5)); b.steck(hi[0][0] + 2, hi[0][1] + 1.4, Math.PI, P(1.4, 1.8) * (1 - P(9.4, 9.8))); const m = ort(hi.slice(0, 21), 0.5), a = da(P, 3.8, 7); b.pfeil([m.x - 4, m.y - 3], [m.x - 4 - 5, m.y - 14], { a }); b.pfeil([m.x - 3, m.y + 3], [m.x - 1, m.y + 14], { a }); b.wort('8 mm dehnen', m.x - 1, m.y + 1, { a, an: 'links' });
    b.linie(hi.slice(0, 21), { f: '#E4572E', w: 5, a: a * 0.55 }); b.naht([...hi].reverse(), P(6.6, 10.6)); b.wort('Hinterhose liegt oben', 3, R.yS + 26, { a: da(P, 7, 10.6) });
  });
  const falten = (R, a = 'ober') => { const g = gefaltet(R, 1); return g; };
  s('ausbuegeln', null, 15, (b, P, t, { R }) => {
    b.sicht(-12, -9, 24, 18); b.tisch(); b.stoff(rund(-3.4, -10, 6.8, 20, 1), 'holz', { h: 0.6 }); b.mit({ a: 0.93 }, () => nahtAuf(b, P, 0.8, 5)); b.wort('über rundem Holz', 6.4, 6.8, { a: da(P, 1, 5.6) });
    bogen(b, [-40, -6, 74, R.yL + 12], P(6, 6.8), () => { const g = falten(R), n = P(7.6, 12.4), y = mix(R.yL - 6, R.yS + 3, n); b.stoff(g.poly, 'ober', { h: 1.2 }); b.linie(g.seite.filter((q) => q[1] > R.yK), { f: '#fff', w: 1.4, strich: [5, 5], a: 0.55 }); b.linie(g.bruch.filter((q) => q[1] > y), { f: '#fff', w: 3, a: 0.8 }); if (laeuft(n)) { const x = g.bruch.reduce((a, q) => (Math.abs(q[1] - y) < Math.abs(a[1] - y) ? q : a))[0]; b.eisen(x - 5, y, -Math.PI / 2, { k: 7 }); } b.wort('Naht liegt auf Naht', -24, R.yK + 22, { a: P(7, 7.6), zu: [g.innen[26][0], g.innen[26][1]] }); b.wort('bis Schritthöhe', 14, R.yS - 4, { a: P(12.4, 13), zu: [0, R.yS + 1] }); });
  });

  // ---------- 9 Bund ----------
  s('bund1', [-4, -6, 48, 44], 14, (b, P) => {
    const k = mix(1, 0, P(0.8, 1.6)), n = P(2, 4); b.stoff(eck(0, 0, 40, 1.2 + 0.8 * k), k > 0.5 ? 'links' : 'ober', { h: 0.9 }); if (n > 0) { b.naht([[0, 0.25], [40, 0.25]], n, { fuss: false }); b.naht([[0, 0.95], [40, 0.95]], n); } b.wort('beide Kanten absteppen', 20, -3, { a: da(P, 1.8, 4.2) });
    for (let i = 1; i < 5; i++) { const c = P(4.4 + i * 0.35, 4.7 + i * 0.35); if (c > 0) b.linie([[i * 8, -0.4], [i * 8, 1.6]], { n: c, f: '#13211F', w: 3 }); if (laeuft(c)) b.schere(i * 8, 0.4, Math.PI / 2, undefined, 0.9); } const a = P(6.8, 7.4), f = eck(1, 14, 38, 22);
    b.mit({ a }, () => { b.stoff([[2, 14], [38, 14], [40, 34], [0, 34]], 'ober', { h: 0.9 }); b.linie([[20, 14], [20, 34]], { f: dunkel, w: 2 }); b.naht([[17, 14], [17, 26], ...bez2([17, 26], [17, 30], [20, 31], 6)], 1); b.linie([[5, 14], [2.6, 32]], { f: dunkel, w: 1.8 }); b.linie([[35, 14], [37.4, 32]], { f: dunkel, w: 1.8 }); });
    [[11, 'Bruch'], [29, ''], [3.6, ''], [36.4, 'Seite']].forEach(([x, w], i) => { const r = P(7.8 + i * 0.6, 8.6 + i * 0.6); if (r <= 0) return; b.stoff(eck(x - 0.55, mix(1, 13.4, r), 1.1, 6), 'ober', { h: 1.1, dunkel: -0.12 }); b.naht([[x - 0.55, 14.6], [x + 0.55, 14.6]], P(10.4, 11), { fuss: false }); if (w) b.wort(w, x, 23.4, { a: P(11, 11.6), zu: [x, 19] }); });
  });
  s('bund2', null, 12, (b, P, t, { R }) => {
    const l = R.m.taille / 2, w = l * 2 + 16; b.sicht(-l - 12, -16, w + 10, 38); b.tisch(); const re = [[-l, 0], [0, 0], [3, 0], [3, 6], [-l, 6]].map((q) => [q[0] - 4, q[1]]), li = [[l + 5, 0], [-3, 0], [-3, 6], [l + 5, 6]].map((q) => [q[0] + 4, q[1]]), e = P(1.6, 2.8);
    for (const [p, y] of [[re, -5], [li, 5]]) b.mit({ y }, () => { b.stoff(p, 'links', { h: 0.9 }); b.mit({ a: e }, () => b.stoff(p.map((q) => [q[0], q[1] ? 5 : 1]), 'einlage', { h: 0.1 })); });
    b.kreide([[-4, -5], [-4, 1]], P(3.4, 4), { f: '#C2410C', a: 1 }); b.kreide([[4, 5], [4, 11]], P(3.4, 4), { f: '#C2410C', a: 1 }); b.wort('hintere Mitte\n+ 3 cm Zugabe', 0, -10.6, { a: P(3.8, 4.4), zu: [-2.4, -5] }); b.wort('rechts:\nbis Schlitzkante', -l + 4, 9.6, { a: P(5.6, 6.2), zu: [-l - 4, 0] }); b.wort('links: bis Ende\nUntertritt', l - 3, -1.6, { a: P(7, 7.6), zu: [l + 8.8, 5.2] });
  });
  const HOSE2 = [[0, 0], [40, 0], [43, 18], [-4, 18]];
  s('bund3', [-6, -9, 52, 32], 14, (b, P, t) => {
    const k = mix(1, -1, P(8.4, 10)); b.stoff(HOSE2, 'ober', { h: 0.8 }); for (const [x, l] of [[9, 12], [15, 10], [31, 10]]) b.linie([[x, 0], [x, l]], { f: dunkel, w: 1.8 }); b.linie([[22, 0], [23, 18]], { f: dunkel, w: 2 }); for (const x of [20.6, 31.6]) b.stoff(eck(x - 0.5, 0, 1, 6), 'ober', { h: 0.6, dunkel: -0.12 });
    const n = P(0.8, 2); b.mit({ y: (1 - n) * -8, a: P(0.8, 1.2) }, () => b.klappe(eck(-3, 0, 43, 4), [-3, 0], [40, 0], k, 'einlage', 'ober', { h: 0.9 })); if (k > 0.9) b.naht([[0, 0.35], [40, 0.35]], P(3.4, 7.6), { f: '#7A4A1E' }); const a = da(P, 2.4, 7.8); b.pfeil([4, 7.4], [9, 7.4], { a }); b.pfeil([36, 7.4], [31, 7.4], { a }); b.wort('Hose leicht einhalten', 20, 10, { a });
    if (k < -0.9) { const e = P(10.4, 12.8); if (laeuft(e)) b.eisen(mix(3, 37, e), -1.4, 0, { k: 4.4 }); b.wort('Naht in den Bund bügeln', 20, 10, { a: P(10.4, 11) }); }
  });
  s('bund4', [-14, -9, 28, 22], 16, (b, P, t) => {
    // vordere Enden offen: links im Bild der Übertritt von innen, rechts der Untertritt von außen
    const z = P(12, 13.8), k1 = mix(1, -1, P(1, 3)); b.stoff(eck(-4, 0, 18, 13), 'ober', { h: 0.7 }); b.stoff(eck(-4, -4, 18, 4), 'ober', { h: 0.8, dunkel: -0.05 }); b.linie([[-4, 0], [14, 0]], { f: dunkel, w: 2 }); const an = P(8, 8.8); b.mit({ a: an }, () => { b.stoff(eck(-1.9, -2.9, 0.5, 1.8), 'metall', { h: 0.5 }); }); b.wort('Steg', 3, -6, { a: da(P, 8.4, 12), zu: [-1.6, -2.4] });
    if (z < 0.5) b.mit({ x: -5, sx: Math.max(0.03, 1 - 2 * z) }, () => { b.stoff(eck(-9, 0, 9, 13), 'links', { h: 1 }); b.stoff(eck(-9, -4, 9, 4), 'links', { h: 1 }); b.klappe(eck(-9, -8, 9, 4), [-9, -4], [0, -4], k1, 'futter', 'futter', { h: 1 }); b.naht([[-9, -4.12], [0, -4.12]], 1, { fuss: false, f: '#7A4A1E' }); b.mit({ a: P(6, 6.8) }, () => { b.stoff(rund(-2.7, -2.9, 1.1, 1.8, 0.25), 'metall', { h: 0.6 }); b.stoff(rund(-1.8, -2.3, 1.2, 0.6, 0.25), '#AEB8BB', { h: 0.6 }); }); });
    else { const w = 2 * z - 1; b.mit({ x: 0, sx: 1 }, () => { b.stoff([[-14 * 1, 0], [mix(-5, 0, w), 0], [mix(-5, 0, w), 13], [-14, 13]], 'ober', { h: 1.4 }); b.stoff([[-14, -4], [mix(-5, 0, w), -4], [mix(-5, 0, w), 0], [-14, 0]], 'ober', { h: 1.4, dunkel: -0.05 }); b.linie([[-14, 0], [mix(-5, 0, w), 0]], { f: dunkel, w: 2 }); }); }
    b.wort('Innenbund', -9.4, -6.6, { a: da(P, 2.6, 6) }); b.wort('Haken', -8, -6.4, { a: da(P, 6.6, 12), zu: [-6.4, -2.6] }); b.wort('Übertritt rechts', -9, 7, { a: da(P, 0.4, 12) }); b.wort('Untertritt links', 5, 7, { a: da(P, 0.4, 12) }); b.wort('rechts liegt über links', 0, 8, { a: P(14, 14.6) });
  });
  s('gesaessnaht', null, 16, (b, P, t, { R }) => {
    const h = R.hinten, v = R.vorn, hs = h.p.spitze, w = (T, sp = 1) => { const a = T.innen[0], c = T.innen[4]; return Math.atan2(c[1] - a[1], (c[0] - a[0]) * sp); }, f = (p) => drehe(verschoben(spiegel(p), hs[0] + v.p.spitze[0], hs[1] - v.p.spitze[1]), hs, w(h) - w(v, -1)); b.sicht(hs[0] - 20, -11, 48, 52); b.tisch();
    const mo = h.p.mitteO, r = [h.p.mitteK[0] - mo[0], h.p.mitteK[1] - mo[1]], l = Math.hypot(...r), gu = R.modell === 'gummi', hb = gu ? 1 : 4, bo = [mo[0] - r[0] / l * hb, mo[1] - r[1] / l * hb], m = f(v.mitte), kurve = [...m.slice(8), ...[...h.mitte].reverse().slice(1), bo], zz = [...m.slice(8).map((q) => q), ...[...h.mitte].reverse().slice(1), bo], aussen = kurve.map((q, i, a) => versetzt(a, 1 + (gu ? 0 : 2) * sanft((i / a.length - 0.62) * 3))[i]);
    const so = h.p.seiteO, d = [so[0] - mo[0], so[1] - mo[1]], bs = [so[0] - r[0] / l * hb, so[1] - r[1] / l * hb]; const fl2 = [...aussen, bs, so, ...h.seite.filter((q) => q[1] < 60), [h.kniA ? 0 : 6, 60], [hs[0] + 12, 60], ...f(v.innen.filter((q) => q[1] < 60)).slice(-1), f([[v.p.seiteS[0], 40]])[0], f([v.p.seiteO])[0], f([v.p.mitteO])[0], ...f(v.mitte.slice(0, 8))];
    b.mit({ x: 0.5, y: 0.6 }, () => b.stoff(fl2, 'ober', { h: 1 })); b.stoff(fl2, 'links', { h: 0.6 }); b.linie([mo, so], { f: dunkel, w: 2 }); b.linie(versetzt(h.innen.filter((q) => q[1] < 60), 0), { f: dunkel, w: 2 }); b.steck(hs[0] + 0.4, hs[1] + 1.4, 1.2, da(P, 0.8, 6)); b.wort('Innenbeinnähte\ntreffen sich', hs[0] + 13, hs[1] + 4, { a: da(P, 0.8, 5), zu: hs });
    b.naht(kurve, P(2.6, 8.4)); b.wort(gu ? 'von Taille zu Taille' : 'Bund mitfassen', mo[0] - 13, -5.4, { a: P(8, 8.6), zu: [bo[0] + 0.3, bo[1] + 1] }); const g = Werkbank.teilweg(kurve, 0.08, 0.6); b.naht(versetzt(g, 0.16), P(9.2, 12.4)); const a = da(P, 9.2, 12.4); b.wort('zweimal nähen', hs[0] + 4, hs[1] - 13, { a });
    const e = ort(kurve, 0.93); b.mass([e.x, e.y], [e.x - Math.sin(-e.w) * -3, e.y - Math.cos(e.w) * 3], '', { a: 0 }); if (!gu) b.wort('3 cm Reserve', mo[0] - 11, 4, { a: P(13, 13.6), zu: [h.mitte[3][0] - 2, h.mitte[3][1]] });
  });
  s('bund6', [-6, -9, 52, 32], 13, (b, P) => {
    b.stoff(HOSE2, 'ober', { h: 0.8 }); b.linie([[20, 0], [20, 18]], { f: dunkel, w: 2 }); b.stoff(eck(0, -4, 40, 4), 'ober', { h: 0.8, dunkel: -0.05 }); b.linie([[20, -4], [20, 0]], { f: dunkel, w: 2 }); b.linie([[0, 0.03], [40, 0.03]], { f: dunkel, w: 2.6 }); for (const x of [8, 32]) b.stoff(eck(x - 0.5, -4.2, 1, 4.9), 'ober', { h: 0.7, dunkel: -0.12 });
    b.linie([[0, 1], [40, 1]], { f: '#fff', w: 1.6, strich: [6, 6], a: P(0.8, 1.4) * 0.8 }); b.wort('Innenbund liegt dahinter', 10, 5, { a: da(P, 1.2, 4), zu: [10, 1] }); const a = da(P, 3.4, 9.4); b.pfeil([26, -1.4], [26, -6.4], { a }); b.pfeil([26, 2], [26, 7.4], { a }); b.naht([[0.4, 0.03], [17, 0.03]], P(3.8, 6.4)); b.naht([[23, 0.03], [39.6, 0.03]], P(6.6, 9.2)); b.wort('im Nahtschatten', 32, 10.4, { a: P(6, 6.6), zu: [32, 0.1] }); b.linie([[17, 0.6], [23, 0.6]], { n: P(10, 11.6), f: '#FFF7E2', w: 2.4, strich: [7, 5] }); if (laeuft(P(10, 11.6))) b.nadel(mix(17, 23, P(10, 11.6)), 0.6, 0.2); b.wort('hintere Mitte\nvon Hand', 13, 10.4, { a: P(11, 11.6), zu: [19.6, 0.7] });
  });

  // ---------- 10 Finish ----------
  s('saum1', [-17, -22, 42, 36], 12, (b, P, t) => {
    const schuh = [[-7, 11], [-7.6, 8.6], ...bez2([-7.6, 8.6], [-7, 4], [-3.5, 2.5], 8), ...bez2([-3.5, 2.5], [2, 3.6], [6, 6], 8), ...bez2([6, 6], [14, 7.6], [15.6, 9.6], 8), ...bez2([15.6, 9.6], [15.8, 11], [14.6, 11], 4), [-1.5, 11], [-2, 9.8], [-3, 11]]; b.flaeche([[-40, 11.4], [60, 11.4], [60, 40], [-40, 40]], '#B9A68A'); b.linie([[-40, 11.4], [60, 11.4]], { f: '#8E7C62', w: 2 }); b.stoff(schuh, '#2A2F36', { h: 0.9 });
    const n = P(1.4, 3.4), yv = mix(12, 6, n), yh = mix(12.4, 7.6, n); b.stoff([[-9, -30], [8.6, -30], [9.6, yv], [-9.6, yh]], 'ober', { h: 1.2 }); b.linie([[8.4, -30], [9.2, yv]], { f: '#fff', w: 1.8, a: 0.35 }); [-7, -2, 3.4, 8].forEach((x, i) => b.steck(x, mix(yh, yv, (x + 9.6) / 19.2) - 0.9, -0.08, P(3.6 + i * 0.35, 3.9 + i * 0.35))); b.kreide([[-9.6, yh - 0.2], [9.6, yv - 0.2]], P(5.6, 7.4), { f: '#F6C445' });
    b.wort('vorn: berührt\nden Schuh', 18, 0, { a: P(7.4, 8), zu: [9.4, 5.6] }); b.wort('hinten 1 bis 1,5 cm\nlänger', -4, -9, { a: P(8.6, 9.2), zu: [-9, 7] });
  });
  s('saum2', [-1, -7, 21, 17], 14, (b, P, t) => {
    const k = mix(1, -1, P(0.8, 2.4)); b.stoff(eck(-3, -9, 26, 15), 'links', { h: 0.4 }); b.klappe(eck(-3, 6, 26, 4), [-3, 6], [23, 6], k, 'links', 'ober', { h: 0.9 }); if (k < -0.98) b.zickzack([[-3, 2], [23, 2]], 1, { b: 0.35, l: 0.3 }); b.mass([1.2, 2], [1.2, 6], '4 cm', { n: P(2.8, 3.4), ab: -30 }); b.heft([[-3, 4.4], [23, 4.4]], P(3, 4.6), { a: 1 - P(12.4, 13.2) });
    const q = [], e = 13; for (let i = 0; i <= e; i++) { const x = 2 + i * 1.15; q.push(i % 2 ? [x + 0.5, 1.3] : [x + 0.5, 2.65]); q.push(i % 2 ? [x + 0.05, 1.3] : [x + 0.05, 2.65]); } b.linie(q, { n: P(5, 11.6), f: '#FFF1D6', w: 2.4 }); if (laeuft(P(5, 11.6))) { const o = ort(q, P(5, 11.6)); b.nadel(o.x, o.y, Math.PI - 0.1, 1); } b.wort('oben nur einen Faden greifen', 10, -3, { a: P(6, 6.6), zu: [7.8, 1.2] }); b.wort('lose, ohne zu ziehen', 10, 8.4, { a: P(11.8, 12.4) });
  });
  s('riegel', null, 14, (b, P, t, { R }) => {
    const f = fl(R); b.sicht(...FBOX(R)); b.tisch(); b.stoff(f.beutel, 'futter', { h: 0.1, a: 0 }); b.stoff(kappe(R.vorn.umriss, 32), 'ober', { h: 0.9 }); b.linie([f.a, f.e], { f: dunkel, w: 3 }); b.naht(f.d(0.6), 1); const q = (n) => ort([f.a, f.e], n);
    [[0.06, 0.8], [0.95, 3.4]].forEach(([p, a]) => { const o = q(p), n = P(a, a + 1.8); b.zickzack([[o.x - 0.9, o.y + 0.15], [o.x + 0.15, o.y - 0.1]], n, { b: 0.5, l: 0.08, w: 2.4 }); if (laeuft(n)) b.fuss(o.x - 0.4, o.y, 0, 0.9); b.ring(o.x - 0.35, o.y, 15, P(a + 1.8, a + 2.2) * (1 - P(6.4, 7))); }); b.wort('Riegel an beiden Enden', f.a[0] - 7, 9, { a: da(P, 5, 7) });
    if (t > 7) { const a = P(7, 7.8); b.ctx.save(); b.ctx.globalAlpha = a; b.sicht(-3.2, -5.6, 19.4, 13); b.ctx.fillStyle = '#C6D3CC'; b.ctx.fillRect(-60, -60, 160, 160); b.stoff(TUCH, 'ober', { h: 0.6 }); for (const y of [-0.5, 0]) b.stoff(eck(0, y, 13, 0.5), 'ober', { h: 0.4, dunkel: -0.1 }); b.linie([[0, 0], [13, 0]], { f: '#13211F', w: 2 }); const z = []; for (let i = 0; i <= 26; i++) z.push([0.2 + i * 0.485, i % 2 ? 0.3 : -0.3]); const w = P(8.8, 12); b.linie(z, { n: 1 - w, f: '#FFF7E2', w: 2.4 }); if (laeuft(w)) { const o = ort(z, 1 - w); b.linie(bez2([o.x, o.y], [o.x + 1 + w * 3, o.y + 1], [o.x + 2 + w * 5, o.y - 2 - w * 2]), { f: '#FFF7E2', w: 2.4 }); } b.wort('Heftfäden ziehen', 6.5, 3.4, { a: P(8, 8.6) }); b.ctx.restore(); }
  });
  s('endbuegeln', null, 18, (b, P, t, k) => {
    const R = k.R, um = P(9, 10); if (um < 1) { b.sicht(-40, -8, 74, R.yL + 14); b.tisch(); const g = falten(R), n = P(1, 4.4), m = P(4.8, 8.2); b.stoff(g.poly, 'ober', { h: 1.3 }); const v = g.innen, yv = mix(R.yL - 6, 12, n); b.linie([[0, R.yL], [0, yv]], { f: '#fff', w: 3, a: n > 0 ? 0.8 : 0 }); if (laeuft(n)) b.eisen(-5.5, yv, -Math.PI / 2, { k: 7 }); if (laeuft(m)) b.eisen(mix(-8, -11, m), mix(R.yL - 8, R.yS + 6, m), -Math.PI / 2, { k: 7 }); b.wort('Naht auf Naht, mit Bügeltuch', 0, R.yL + 2, { a: da(P, 0.6, 8.4) }); }
    if (um > 0) { b.ctx.save(); b.ctx.globalAlpha = um; b.sicht(0, 0, k.feld.w, k.feld.h); b.ctx.fillStyle = '#C6D3CC'; b.ctx.fillRect(-20, -20, k.feld.w + 40, k.feld.h + 40); hose(b, k, { dreh: 0.5 + (t - 9) * 0.55, von: -9 }); b.ctx.restore(); }
  });
})();
