// Animationen für den Formbund. Alle Formen kommen aus dem Schnitt mit den eingegebenen Maßen.
(function () {
  'use strict';
  const S = SZENEN, { kappe, drehe, spiegel } = S._, { versetzt, verschoben, ort, teilweg, klappe, mix, klemm } = Werkbank, { ab, dreh, laenge, gerade, kette } = Schnitt;
  const s = (name, d, m) => { S[name] = { box: null, d, m }; }, laeuft = (n) => n > 0 && n < 1, da = (P, a, z) => P(a, a + 0.5) * (z ? 1 - P(z, z + 0.4) : 1), dunkel = 'rgba(8,16,16,.55)', rot = '#C2410C';
  // Schnitt mit Formbund: die gewählte Leibhöhe, sonst die mittlere. H: dieselbe Hose bis zur Taille.
  let merkM = '', merk; const form = (R) => { const k = JSON.stringify(R.m) + bau(); if (k !== merkM) { merkM = k; const m = { ...R.m, modell: 'stoff', bund: 'form', leib: bau() }, F = Schnitt.rechne(m); merk = { F, H: Schnitt.rechne({ ...m, leib: 'hoch', bund: 'gerade' }), b: F.formbund, ...lege(F.formbund) }; } return merk; };
  const bau = () => (S._.leib === 'tief' ? 'tief' : 'mittel');
  // Halber Bund flach ausgelegt, vordere Mitte links, hintere Mitte rechts, an der Seitennaht zusammengesetzt und waagerecht gedreht
  function lege({ vorn: v, hinten: h }) {
    const an = (p) => { const a = h.seite[0], q = spiegel([a, h.seite[h.seite.length - 1]]), z = [v.seite[0], v.seite[v.seite.length - 1]], w = Math.atan2(z[1][1] - z[0][1], z[1][0] - z[0][0]) - Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]); return drehe(verschoben(spiegel(p), z[0][0] - q[0][0], z[0][1] - q[0][1]), z[0], w); };
    const hu = an(h.unten).reverse(), u0 = [...v.unten, ...hu.slice(1)], w = -Math.atan2(u0[u0.length - 1][1] - u0[0][1], u0[u0.length - 1][0] - u0[0][0]), m = u0[0], r = (p) => verschoben(drehe(p, m, w), -m[0], -m[1]);
    const teil = (o, u) => ({ oben: r(o), unten: r(u), flaeche: r([...o, ...[...u].reverse()]) });
    return { v: teil(v.oben, v.unten), h: teil(an(h.oben).reverse(), hu), seite: r([v.seite[0], v.seite[v.seite.length - 1]]), u: Array.from({ length: 41 }, (_, i) => { const q = ort(r(u0), i / 40); return [q.x, q.y]; }) };
  }
  // Streifen entlang der gebogenen Bundnaht: Höhe a bis b, nach oben gezählt
  const streif = (u, a, b, von = 0, bis = 1) => { const t = von > 0 || bis < 1 ? teilweg(u, von, bis) : u; return [...versetzt(t, b), ...versetzt(t, a).reverse()]; };
  const blick = (b, p, rand = 3, unten = 0) => { const x = p.map((q) => q[0]), y = p.map((q) => q[1]), a = Math.min(...x) - rand, c = Math.min(...y) - rand; b.sicht(a, c, Math.max(...x) - a + rand, Math.max(...y) - c + rand + unten); b.tisch(); };
  // Bügeleisen entlang einer Kurve
  const buegel = (b, p, n, k = 3.6) => { if (laeuft(n)) { const o = ort(p, n); b.eisen(o.x, o.y, o.w, { k }); } };
  Object.assign(S._, { streif, blick, buegel, da, laeuft });
  const beine = (b, f, tief = 13) => { b.stoff(streif(f.u, 0, -tief), 'ober', { h: 0.8 }); const n = laenge(f.v.unten) / (laenge(f.v.unten) + laenge(f.h.unten)), o = ort(f.u, n); b.linie([[o.x, o.y], [o.x + Math.sin(-o.w) * tief, o.y + Math.cos(o.w) * tief]], { f: dunkel, w: 2 }); return n; };

  // 1 Woher die Rundung kommt: Streifen aus der Hinterhose, Abnäher zugelegt
  s('formbund1', 15, (b, P, t, { R }) => {
    const f = form(R), h = f.H.hinten, d = f.F.tiefer0, t0 = d - 4, l = laenge(h.taille), q = [(h.p.seiteO[0] - h.p.mitteO[0]) / l, (h.p.seiteO[1] - h.p.mitteO[1]) / l], r = [-q[1], q[0]], kw = (p, z) => { const e = ab(p, z)[0]; return e; };
    const y = h.p.seiteO[1], stueck = kappe(h.umriss, 25); blick(b, [[h.p.mitteO[0] - 7, h.p.mitteO[1] - 13], [h.p.seiteH[0] + 5, 22]], 0);
    const bei = (a, z, e) => { const w = a.w * Math.max(0, 1 - z / a.l) / 2 * e; return [a.m[0] + r[0] * z + q[0] * w, a.m[1] + r[1] * z + q[1] * w]; }, sp = h.abnaeher.map((a) => [a.m[0] + r[0] * a.l, a.m[1] + r[1] * a.l]);
    b.stoff(stueck, 'papier', { h: 0.7 }); for (const a of h.abnaeher) b.bleistift([bei(a, 0, -1), sp[h.abnaeher.indexOf(a)], bei(a, 0, 1)], 1, { w: 1.6 });
    const lin = (z) => [kw(h.mitte, z), kw(h.seite, z)]; if (t0) b.linie(lin(t0), { n: P(0.8, 2), f: rot, w: 2.4 }); b.linie(lin(d), { n: P(1.4, 2.8), f: rot, w: 2.4 }); b.wort('Bund, 4 cm hoch', h.p.mitteO[0] + l / 2, y + d + 6, { a: da(P, 2, 4.4) });
    // Die Stücke zwischen den Abnähern heben sich ab und drehen sich um die Abnäherspitzen zusammen
    const hebt = P(4.2, 5.8), zu = P(6.4, 9.2), glatt = P(9.8, 11), g = h.abnaeher, hoch = -9 * hebt; let fn = (p) => p; if (hebt > 0) b.mit({ y: hoch }, () => {
      for (let i = 0; i <= g.length; i++) { if (i) { const a = g[i - 1], c = sp[i - 1], li = bei(a, t0, -1), re = bei(a, t0, 1), w = Math.atan2(li[1] - c[1], li[0] - c[0]) - Math.atan2(re[1] - c[1], re[0] - c[0]), vor = fn; fn = (p) => vor(dreh(p, c, w * zu)); }
        const p = [i ? bei(g[i - 1], t0, 1) : kw(h.mitte, t0), i < g.length ? bei(g[i], t0, -1) : kw(h.seite, t0), i < g.length ? bei(g[i], d, -1) : kw(h.seite, d), i ? bei(g[i - 1], d, 1) : kw(h.mitte, d)].map(fn); b.stoff(p, 'papier', { h: 1.4, a: 1 - glatt }); }
      const B = f.b.hinten, u = [...B.oben, ...[...B.unten].reverse()]; b.stoff(u, 'papier', { h: 1.6, a: glatt }); if (glatt >= 1) { b.linie([...u, u[0]], { f: rot, w: 2.2, n: P(11, 12.4) }); }
    });
    b.wort(g.length ? 'Abnäher zulegen' : 'Streifen abnehmen', h.p.mitteO[0] + l / 2, h.p.mitteO[1] + hoch + 9.6, { a: da(P, 6, 9.8) }); b.wort('oben enger als unten,\nKanten weich ausgleichen', h.p.mitteO[0] + l / 2, h.p.mitteO[1] + 9, { a: P(11.4, 12) });
  });

  // 2 Einlage und Seitennähte
  s('formbund2', 16, (b, P, t, { R }) => {
    const f = form(R), [a, c] = f.seite; blick(b, [...f.v.oben, ...f.h.oben, ...f.u], 5, 4); const weg = 1 - P(4.4, 5.4), k = mix(1, -1, P(4.4, 6)) * (1 - P(8.6, 10.4)) + P(8.6, 10.4), e1 = P(0.8, 1.6), e2 = P(2.4, 3.2);
    // Die linke Seite liegt oben. Das vordere Teil klappt unter das hintere, so liegen die rechten Seiten aufeinander.
    { const p = klappe(f.v.flaeche, a, c, k); b.stoff(p, k > 0 ? 'links' : 'ober', { h: 1 + 2 * (1 - Math.abs(k)) }); if (k > 0) b.mit({ a: e1 }, () => b.stoff(p, 'einlage', { h: 0.1 })); }
    b.mit({ x: 5 * weg, y: -1 * weg }, () => { b.stoff(f.h.flaeche, 'links', { h: 0.9 }); b.mit({ a: e2 }, () => b.stoff(f.h.flaeche, 'einlage', { h: 0.1 })); });
    const mv = ort(f.v.unten, 0.5), mh = ort(f.h.unten, 0.5); if (t > 0.8 && t < 2.3) b.eisen(mv.x, mv.y - 2, 0, { k: 3.4 }); if (t > 2.4 && t < 3.9) b.eisen(mh.x + 5, mh.y - 3, 0, { k: 3.4 }); b.wort('Einlage ohne Nahtzugabe', mv.x + 6, mv.y + 5, { a: da(P, 0.8, 4) });
    b.naht([a, c], P(6.4, 8.2), { f: '#7A4A1E' }); b.wort('rechts auf rechts', a[0] - 8, a[1] + 11, { a: da(P, 6, 8.4) }); if (k > 0.95 && t > 10) { b.linie([a, c], { f: dunkel, w: 2 }); if (t < 12.4) b.eisen(mix(a[0], c[0], 0.5), mix(a[1], c[1], P(10.6, 12.2)), Math.PI / 2, { k: 3 }); }
    const hm = f.h.oben[f.h.oben.length - 1], vm = f.v.oben[0]; b.wort('vordere Mitte', vm[0] + 5, vm[1] - 3, { a: P(12.6, 13.2), zu: [f.u[0][0], f.u[0][1] - 1.5] }); b.wort('hintere Mitte\nbleibt offen', hm[0] - 6, hm[1] + 11, { a: P(13, 13.6), zu: [hm[0] + 0.6, hm[1] + 2] });
  });

  // 3 Äußeren Bund an die Hose nähen
  s('formbund3', 16, (b, P, t, { R }) => {
    const f = form(R), k = mix(-1, 1, P(9, 10.6)), kommt = P(0.8, 2); blick(b, [...versetzt(f.u, 5), ...versetzt(f.u, -13)], 2, 2); const n = beine(b, f), band = streif(f.u, 0, 4 * k);
    b.mit({ y: -(1 - kommt) * 10, a: P(0.6, 1.2) }, () => { b.stoff(band, k > 0 ? 'ober' : 'einlage', { h: 1 + 2 * (1 - Math.abs(k)), dunkel: k > 0 ? -0.04 : 0 }); const o = ort(f.u, n), z = 4 * k; b.linie([[o.x, o.y], [o.x + Math.sin(o.w) * z, o.y - Math.cos(o.w) * z]], { f: dunkel, w: 1.8 }); });
    const o = ort(f.u, n), st = [0.02, n, 0.98]; if (k < -0.95) { st.forEach((x, i) => { const c = ort(f.u, x); b.steck(c.x, c.y + 0.9, c.w + 1.57, da(P, 2.2 + i * 0.3, 8.6)); }); b.naht(versetzt(f.u, -0.3), P(4.4, 8.4), { f: '#7A4A1E' }); }
    b.wort('Seitennaht auf Seitennaht', o.x, o.y + 9, { a: da(P, 2.6, 4.6), zu: [o.x, o.y + 0.6] }); const a = da(P, 4.8, 8.8), l = ort(f.u, 0.25), r = ort(f.u, 0.75); b.pfeil([l.x - 3, l.y + 7], [l.x + 1.5, l.y + 7], { a }); b.pfeil([r.x + 3, r.y + 7], [r.x - 1.5, r.y + 7], { a }); b.wort('Hose leicht einhalten', o.x, o.y + 9, { a });
    if (k > 0.95) { b.linie(f.u, { f: dunkel, w: 2 }); buegel(b, versetzt(f.u, 1.4), P(11, 13.6)); b.wort('Naht in den Bund bügeln', o.x, o.y + 9, { a: P(11, 11.6) }); }
  });

  // 4 Hintere Mitte: Hose und äußerer Bund in einem Zug, der innere Bund für sich
  s('formbund4', 17, (b, P, t, { R }) => {
    const f = form(R), h = f.F.hinten, B = f.b.hinten, tief = 22, unten = [...h.mitte].filter((q) => q[1] < tief).reverse(), naht = [...unten, ...[...B.mitte].reverse().slice(1)], breit = 13, x1 = h.p.mitteO[0] + breit;
    const schmal = (p) => p.filter((q) => q[0] <= x1), links = naht.map((q) => [q[0] - 1 - 2 * klemm((17 - q[1]) / 12), q[1]]);
    const bandform = (x) => [...B.oben.filter((q) => q[0] <= x), ...B.unten.filter((q) => q[0] <= x).reverse()], hose = [...schmal(B.unten), [schmal(B.unten).pop()[0], tief], unten[0]], bund = bandform(x1);
    const dx = breit + 11; blick(b, [[links[links.length - 1][0] - 3, B.oben[0][1] - 5], [x1 + dx + 1, tief]], 0); const oben = naht[naht.length - 1];
    for (const v of [0.5, 0]) b.mit({ x: v, y: v }, () => { b.stoff([...links, ...[...naht].reverse()], 'links', { h: 0.5, rand: true }); b.stoff(hose, 'links', { h: 0.6 }); b.stoff(bund, 'einlage', { h: 0.7 }); }); b.linie(schmal(B.unten), { f: dunkel, w: 2 });
    b.steck(h.mitte[0][0] + 0.2, h.mitte[0][1], 0.1, da(P, 0.8, 3)); b.wort('Bundnaht trifft\nauf Bundnaht', h.p.mitteO[0] + 8, h.p.mitteO[1] + 7, { a: da(P, 0.8, 3.4), zu: h.mitte[0] }); b.naht(naht, P(2.8, 7)); b.wort('Hose und Bund\nin einem Zug', h.p.mitteO[0] + 8, h.p.mitteO[1] + 9, { a: da(P, 4, 7.6) });
    const m = links[Math.floor(links.length * 0.75)], g = naht[Math.floor(naht.length * 0.75)]; b.wort('3 cm Reserve', h.p.mitteO[0] + 7, 15, { a: P(7.6, 8.2), zu: [(m[0] + g[0]) / 2, (m[1] + g[1]) / 2] });
    // innerer Bund, eigene Naht
    b.mit({ x: dx, y: 4, a: P(8.4, 9.2) }, () => { const mi = [...B.mitte].reverse(), z = mi.map((q) => [q[0] - 3, q[1]]); b.stoff([...z, ...[...mi].reverse()], 'futter', { h: 0.6 }); b.stoff(bandform(x1 - 3), 'futter', { h: 0.7 }); b.naht(mi, P(9.6, 11.4)); }); b.wort('innerer Bund\nfür sich', oben[0] + dx + 6, oben[1] + 13, { a: P(9.4, 10) });
    const e = P(12.4, 15); if (laeuft(e)) { const q = ort(teilweg(naht, 0.45, 1), e); b.eisen(q.x, q.y, q.w, { k: 3.2 }); } b.wort('oben auseinanderbügeln', h.p.mitteO[0] + 6.5, 19.4, { a: P(12.4, 13) });
  });

  // 5 Nahtband, innerer Bund, verstürzen
  s('formbund5', 19, (b, P, t, { R }) => {
    const f = form(R), u = f.u, o = versetzt(u, 4); blick(b, [...versetzt(u, 8), ...versetzt(u, -9)], 2, 1); const mi = ort(u, 0.5), rueck = P(12.6, 15.2), zug = mix(1, 0.5, rueck), drauf = P(4.6, 6); beine(b, f, 9);
    const auf = (von, bis, z, a) => b.stoff(streif(u, von, z, 0, bis), a, { h: 0.6 }); if (rueck < 1) auf(4, 1, 5, 'ober'); b.stoff(streif(u, 0, 4), 'ober', { h: 0.8, dunkel: -0.04 }); b.linie(u, { f: dunkel, w: 2 });
    b.linie(o, { n: P(0.8, 3.4), f: '#FBFAF4', w: 7 }); b.heft(o, P(1.2, 3.8), { f: rot }); b.wort('Nahtband auf der Nahtlinie', mi.x, mi.y + 5, { a: da(P, 1, 4.4), zu: [mi.x, mi.y - 4] });
    if (drauf > 0) b.mit({ y: -(1 - drauf) * 8, a: P(4.6, 5.2) }, () => { if (rueck < 1) b.stoff(streif(u, 4, 5, rueck, 1), 'futter', { h: 0.4 }); b.stoff(streif(u, 4, 4.5), 'futter', { h: 0.3 }); b.stoff(streif(u, -0.8, 4), 'futter', { h: 1, rand: false }); b.linie(streif(u, -0.8, 4.5), { f: 'rgba(90,80,50,.5)', w: 1.2 }); });
    b.wort('innerer Bund,\nrechts auf rechts', mi.x, mi.y + 5, { a: da(P, 5.4, 8) }); const ende = [versetzt(u, 4)[0], u[0]], weg = [...[...o].reverse(), ...ende.slice(1)]; b.naht(weg, P(7.8, 12), { f: '#7A4A1E' }); b.wort('obere Kante und\nvorderes Ende', mi.x, mi.y + 5, { a: da(P, 8.4, 12.2), zu: [u[0][0] + 0.4, u[0][1] - 1.6] });
    if (laeuft(rueck)) { const q = ort(versetzt(u, 4 + zug * 0 + 0.55), rueck); b.schere(q.x, q.y, q.w, undefined, 1); } b.wort('Zugaben stufig zurückschneiden', mi.x, mi.y + 5, { a: da(P, 12.6, 15.4) });
    for (let i = 1; i < 12; i++) { const c = P(15.6 + i * 0.16, 15.8 + i * 0.16), q = ort(versetzt(u, 4.5), i / 12); if (c > 0) b.linie([[q.x, q.y], [q.x - Math.sin(q.w) * 0.4, q.y + Math.cos(q.w) * 0.4]], { n: c, f: '#13211F', w: 2.4 }); } b.wort('Rundung einknipsen', mi.x, mi.y + 5, { a: P(15.8, 16.4) });
  });

  // 6 Zugaben flachsteppen, wenden, im Nahtschatten festnähen
  s('formbund6', 17, (b, P, t, { R }) => {
    const f = form(R), u = f.u, k = mix(1, -1, P(6.6, 8.8)), mi = ort(u, 0.5), n = 0.5; blick(b, [...versetzt(u, 9), ...versetzt(u, -9)], 2, 1);
    const innen = () => b.stoff(streif(u, 4, 4 + 4.8 * k), 'futter', { h: 1 + 2 * (1 - Math.abs(k)) }); if (k < 0) innen(); beine(b, f, 9); b.stoff(streif(u, 0, 4), 'ober', { h: 0.8, dunkel: -0.04 }); b.linie(u, { f: dunkel, w: 2.4 }); if (k >= 0) { innen(); b.linie(versetzt(u, 4), { f: 'rgba(90,80,50,.7)', w: 1.6 }); }
    if (k > 0.95) b.naht(versetzt(u, 4.25), P(1.4, 5.8), { f: '#7A4A1E' }); b.wort('Zugaben auf den\ninneren Bund steppen', mi.x, mi.y + 5, { a: da(P, 1.2, 6.2), zu: [mi.x, mi.y - 4.3] }); b.wort('nach innen wenden', mi.x, mi.y + 5, { a: da(P, 6.6, 9) });
    if (k < -0.95) { buegel(b, versetzt(u, 3), P(9.2, 11)); b.naht(u, P(11.4, 15.2), { a: 1 - 0.8 * P(15.5, 16.4) }); } b.wort('von rechts im Nahtschatten', mi.x, mi.y + 5, { a: P(11.6, 12.2), zu: [mi.x, mi.y + 0.1] });
  });
})();
