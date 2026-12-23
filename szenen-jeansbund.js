// Animationen für den Formbund der Jeans: zwei gebogene Hälften, Naht in der hinteren Mitte. Alle Formen kommen aus dem Schnitt.
(function () {
  'use strict';
  const S = SZENEN, { streif, blick, buegel, da, laeuft } = S._, { versetzt, ort, klappe, mix } = Werkbank;
  const s = (name, d, m) => { S[name] = { box: null, d, m }; }, dunkel = 'rgba(8,16,16,.55)', rot = '#C2410C', ZWIRN = '#7A4A1E', H = 4, UT = 3.5;
  // Bogen der Unterkante, waagerecht ausgerichtet. a, z: Weg ab der hinteren Mitte (minus: linke Hälfte)
  let merkM = '', merk; const form = (R) => { const k = JSON.stringify(R.m) + S._.leib; if (k !== merkM) { merkM = k; const F = Schnitt.rechne({ ...R.m, modell: 'jeans', jbund: 'form', jleib: R.m.jleib === 'tief' ? 'tief' : 'mittel' }), l = F.werte.bundweite / 2, th = Math.max(0.002, l * (1 - F.jeansbund.oben / F.jeansbund.unten) / H), r = l / th; merk = { l, P: (x) => [r * Math.sin(x / r), r * Math.cos(x / r) - r], v: Teile.kante(F.vorn) - 0.25 }; } return merk; };
  const bogen = (f, a, z, n = 40) => Array.from({ length: n + 1 }, (_, i) => f.P(mix(-(z - a) / 2, (z - a) / 2, i / n)));
  const quer = (u, n, a = 0, z = H) => { const o = ort(u, n), q = (h) => [o.x + Math.sin(o.w) * h, o.y - Math.cos(o.w) * h]; return [q(a), q(z)]; };
  const schieb = (p, x, y) => p.map((q) => [q[0] + x, q[1] + y]);
  // Jeans unter dem Bund: Hinterhose mit Mitte und Seitennaht, oben ein Stück Sattel
  const beine = (b, f, u, a, z, tief) => { const n = (x) => (x - a) / (z - a); b.stoff(streif(u, 0, -tief), 'ober', { h: 0.8 }); for (const x of [0, f.l - f.v, f.v - f.l]) if (x > a + 1 && x < z - 1) b.linie(quer(u, n(x), 0, -tief), { f: dunkel, w: 2 }); if (a < 0 && z > 0) for (const d of [0.25, 0.85]) b.linie(quer(u, n(d), 0, -tief), { f: b.faden, w: 1.8, strich: [6, 4] }); return n; };

  // 1 Zwei Hälften, Einlage auf die äußeren Teile
  // Die linke Stoffseite liegt oben, deshalb sind beide Teile seitenverkehrt: links die vordere Mitte der rechten Hälfte, rechts die der linken
  s('jeansFormbund1', 15, (b, P, t, { R }) => {
    const f = form(R), y = 17, L = bogen(f, 0, f.l), Q = schieb(bogen(f, 0, f.l + UT), 0, y); blick(b, [...versetzt(L, H), ...Q, ...versetzt(Q, H)], 3, 5);
    for (const [i, u] of [L, Q].entries()) { const n = P(0.4 + i * 0.8, 1.6 + i * 0.8), e = P(6 + i * 3, 6.9 + i * 3); b.mit({ y: -7 * (1 - n), a: n }, () => { b.stoff(streif(u, 0, H), 'links', { h: 1 }); b.mit({ a: e }, () => b.stoff(streif(u, 0.12, H - 0.12, 0.01, 0.99), 'einlage', { h: 0.1 })); }); const g = P(6.4 + i * 3, 8.6 + i * 3); buegel(b, versetzt(u, 2), g, 3.4); }
    const ut = quer(Q, UT / (f.l + UT)); b.linie(ut, { n: P(2.6, 3.4), f: rot, w: 2.2 }); const hm = Q[Q.length - 1], vm = Q[0], m = ort(L, 0.5), q = ort(Q, 0.55);
    b.wort('linke Hälfte', m.x, m.y + 5, { a: da(P, 1.6, 5.2) }); b.wort('rechte Hälfte, mit Untertritt', q.x, q.y + 5, { a: da(P, 2.8, 5.2), zu: [(ut[0][0] + vm[0]) / 2, (ut[0][1] + vm[1]) / 2 - 1.6] });
    b.wort('Einlage ohne Nahtzugabe', m.x, m.y + 5, { a: da(P, 6, 11.4) }); b.wort('hintere Mitte', hm[0] - 9, hm[1] + 7, { a: P(12, 12.6), zu: [hm[0] - 1, hm[1] - 1.8] }); b.wort('vordere Mitte', ut[0][0] + 6, ut[0][1] + 8, { a: P(12.6, 13.2), zu: ut[0] });
  });

  // 2 Hintere Mitte: linke Seite oben. Die eine Hälfte klappt unter die andere, so liegen die rechten Seiten aufeinander
  s('jeansFormbund2', 16, (b, P, t, { R }) => {
    const f = form(R), w = 14, ganz = bogen(f, -w, w), li = ganz.slice(0, 21), re = ganz.slice(20), a = [0, 0], o = [0, -H], legt = P(0.8, 3), k = mix(1, -1, legt) * (1 - P(8.2, 10.2)) + P(8.2, 10.2), kurz = P(6.4, 7.6), z = mix(1.5, 1, kurz), zug = (e, d) => b.stoff([a, o, [o[0] + e * z, o[1]], [a[0] + e * z, a[1]]], 'links', { h: 0.4, dunkel: d }); blick(b, [...versetzt(ganz, H + 3), ...ganz], 2, 7);
    b.stoff(klappe(streif(li, 0, H), a, o, k), k > 0 ? 'links' : 'ober', { h: 1 + 2 * (1 - Math.abs(k)) }); if (k > 0 && t < 5) b.mit({ a: 1 - legt }, () => b.stoff(klappe(streif(li, 0.12, H - 0.12), a, o, k), 'einlage', { h: 0.1 }));
    if (t < 9) zug(-1, 0); b.stoff(streif(re, 0, H), 'links', { h: 1 }); const E = (p) => b.stoff(p, 'einlage', { h: 0.1 }); E(streif(re, 0.12, H - 0.12)); if (t > 9 && k > 0) E(klappe(streif(li, 0.12, H - 0.12), a, o, k)); if (t > 10.2) for (const e of [-1, 1]) zug(e, -0.08);
    for (const [h, x] of [[1, 3], [3, 3.3]]) b.steck(1.2, -h, 0, da(P, x, 5.8)); b.wort('rechts auf rechts', 0, 4.5, { a: da(P, 2.2, 3.8) }); if (t < 8.4) b.naht([a, o], P(3.8, 6), { f: ZWIRN }); else b.linie([a, o], { f: dunkel, w: 2.2 }); b.wort('hintere Mitte', 0, 4.5, { a: da(P, 4.2, 6.2), zu: [0, -0.2] });
    if (laeuft(kurz)) b.schere(-1, mix(0, -H, kurz), -Math.PI / 2, undefined, 0.8); b.wort('Zugaben auf 1 cm kürzen', 0, 4.5, { a: da(P, 6.4, 8.4) });
    if (t > 10.6 && t < 13) b.eisen(0, mix(-0.4, 0.6 - H, P(10.8, 12.8)), -Math.PI / 2, { k: 2.6 }); b.wort('auseinanderbügeln', 0, 4.5, { a: da(P, 10.6, 13.2) }); b.wort('innerer Bund genauso', 0, 4.5, { a: P(13.6, 14.2) });
  });

  // 3 Nahtband, innerer Bund, obere Kante
  s('jeansFormbund3', 19, (b, P, t, { R }) => {
    const f = form(R), u = bogen(f, -f.l, 5), o = versetzt(u, H), mi = ort(u, 0.5), hm = f.l / (f.l + 5), auf = P(4.6, 6), rueck = P(10.6, 13), hoch = mix(-1, 1, P(15.4, 17)); blick(b, [...versetzt(u, H * 2 + 1.5), ...u], 2, 7);
    b.stoff(streif(u, 0, H + (rueck < 1 ? 1 : 0.6)), 'ober', { h: 0.9 }); b.linie(quer(u, hm), { f: dunkel, w: 2 }); b.linie(o, { n: P(0.8, 3.4), f: '#FBFAF4', w: 7 }); b.heft(o, P(1.2, 3.8), { f: rot }); b.wort('Nahtband auf der Nahtlinie', mi.x, mi.y + 4.6, { a: da(P, 1, 4.4), zu: [mi.x, mi.y - H] });
    if (auf > 0) b.mit({ y: -(1 - auf) * 8, a: P(4.6, 5.2) }, () => { const z = mix(1, 0.4, rueck); if (hoch < 0) { b.stoff(streif(u, H, H + z), 'futter', { h: 0.3 }); } b.stoff(streif(u, H, H + (H + 0.8) * hoch), 'futter', { h: 1 + 2 * (1 - Math.abs(hoch)) }); b.linie(quer(u, hm, H, H + H * hoch), { f: 'rgba(90,80,50,.6)', w: 1.6 }); });
    b.wort('innerer Bund,\nrechts auf rechts', mi.x, mi.y + 4.6, { a: da(P, 5.2, 7.2) }); if (hoch < 0) b.naht(o, P(7, 10.2), { f: ZWIRN }); b.wort('nur die obere Kante', mi.x, mi.y + 4.6, { a: da(P, 7.6, 10.4), zu: [mi.x, mi.y - H] });
    if (laeuft(rueck)) { const q = ort(versetzt(u, H + 0.55), rueck); b.schere(q.x, q.y, q.w, undefined, 1); } b.wort('Zugaben stufig zurückschneiden', mi.x, mi.y + 4.6, { a: da(P, 10.6, 13) });
    if (hoch < 0) for (let i = 1; i < 12; i++) { const c = P(13.2 + i * 0.14, 13.4 + i * 0.14), q = ort(versetzt(u, H + 0.6), i / 12); if (c > 0) b.linie([[q.x, q.y], [q.x - Math.sin(q.w) * 0.45, q.y + Math.cos(q.w) * 0.45]], { n: c, f: '#13211F', w: 2.4 }); } b.wort('Rundung einknipsen', mi.x, mi.y + 4.6, { a: da(P, 13.4, 15.2) });
    if (hoch > 0) b.linie(o, { f: dunkel, w: 2 }); buegel(b, o, P(17, 18.6)); b.wort('nach oben klappen,\nNaht flach bügeln', mi.x, mi.y + 4.6, { a: P(15.8, 16.4) });
  });

  // 4 Äußeren Bund an die Jeans nähen, der innere Bund steht noch nach unten oder oben weg
  s('jeansFormbund4', 17, (b, P, t, { R }) => {
    const f = form(R), a = -f.l, z = 7, u = bogen(f, a, z), kommt = P(0.8, 2), k = mix(-1, 1, P(9.6, 11.4)); blick(b, [...versetzt(u, H + 2), ...versetzt(u, -14)], 2, 5); const n = beine(b, f, u, a, z, 13), mi = ort(u, 0.5);
    b.mit({ y: -(1 - kommt) * 10, a: P(0.6, 1.2) }, () => { b.stoff(streif(u, H * k, 2 * H * k), 'futter', { h: 0.7 }); b.stoff(streif(u, 0, H * k), k > 0 ? 'ober' : 'einlage', { h: 1 + 2 * (1 - Math.abs(k)), dunkel: k > 0 ? -0.04 : 0 }); b.linie(quer(u, n(0), 0, H * k), { f: dunkel, w: 2 }); });
    if (k < -0.95) { [n(0), n(f.v - f.l), 0.02].forEach((x, i) => { const c = ort(u, x); b.steck(c.x, c.y + 0.9, c.w + 1.57, da(P, 2.4 + i * 0.7, 9)); }); b.naht(versetzt(u, -0.3), P(5.4, 9), { f: ZWIRN }); }
    const h = ort(u, n(0)), sn = ort(u, n(f.v - f.l)); b.wort('erst die hintere Mitte', h.x - 9, mi.y + 15.4, { a: da(P, 2.4, 3.6), zu: [h.x, h.y + 0.6] }); b.wort('dann Seitennähte und vorn', mi.x, mi.y + 15.4, { a: da(P, 3.8, 5.4), zu: [sn.x, sn.y + 0.6] });
    const aa = da(P, 5.6, 9.2), l = ort(u, 0.25), r = ort(u, 0.7); b.pfeil([l.x - 3, l.y + 10.5], [l.x + 1.5, l.y + 10.5], { a: aa }); b.pfeil([r.x + 3, r.y + 10.5], [r.x - 1.5, r.y + 10.5], { a: aa }); b.wort('Jeans leicht einhalten', mi.x, mi.y + 15.4, { a: aa });
    if (k > 0.95) { b.linie(u, { f: dunkel, w: 2 }); b.linie(versetzt(u, H), { f: dunkel, w: 1.6 }); buegel(b, versetzt(u, 1.4), P(11.8, 14.8)); b.wort('Naht in den Bund bügeln', mi.x, mi.y + 15.4, { a: P(11.8, 12.4) }); }
  });

  // 5 Enden schließen, wenden, innere Kante, absteppen. Gezeigt am linken vorderen Ende
  s('jeansFormbund5', 20, (b, P, t, { R }) => {
    const f = form(R), a = -f.l, z = a + 30, u = bogen(f, a, z), klapp = P(0.8, 2.4), auf = P(6, 7.6), rum = P(8, 10), mi = ort(u, 0.5); blick(b, [...versetzt(u, H * 2 + 1), ...versetzt(u, -10)], 2, 3);
    b.stoff(streif(u, 0, -10), 'ober', { h: 0.8 });
    // k: Lage des inneren Bundes, 1 steht nach oben, -1 liegt vorn auf dem äußeren (rechts auf rechts), danach hinter dem Bund verschwunden
    const vorn = mix(1, -1, klapp) * (1 - auf) + auf, hinten = mix(1, -1, rum); if (t < 8) { b.stoff(streif(u, 0, H), 'ober', { h: 0.9, dunkel: -0.04 }); b.linie(u, { f: dunkel, w: 2 }); const stueck = 0.36; b.stoff(streif(u, H, 2 * H, stueck, 1), 'futter', { h: 0.7 }); b.stoff(streif(u, H, H + H * vorn, 0, stueck), 'futter', { h: 1 + 2 * (1 - Math.abs(vorn)) }); if (klapp >= 1 && auf <= 0) { b.naht(quer(u, 0.012), P(2.8, 4.8), { f: ZWIRN }); } }
    else { if (hinten < 0) b.stoff(streif(u, H, H + (H + 0.2) * hinten), 'futter', { h: 0.6 }); b.stoff(streif(u, 0, -10), 'ober', { h: 0.4 }); b.stoff(streif(u, 0, H), 'ober', { h: 1.1, dunkel: -0.04 }); b.linie(u, { f: dunkel, w: 2 }); if (hinten >= 0) b.stoff(streif(u, H, H + H * hinten), 'futter', { h: 1 + 2 * (1 - hinten) }); }
    b.wort('rechts auf rechts', mi.x, mi.y + 7, { a: da(P, 1.2, 3) }); const e = ort(u, 0); b.wort('kurze Kante schließen', mi.x, mi.y + 7, { a: da(P, 3.2, 5.8), zu: [e.x + 0.5, e.y - 1.6] }); b.wort('Ecke wenden', mi.x, mi.y + 7, { a: da(P, 6.2, 7.9), zu: [e.x + 0.6, e.y - H + 0.4] }); b.wort('innen einschlagen und\nknapp über der Naht heften', mi.x, mi.y + 7, { a: da(P, 8.6, 12.6) });
    b.heft(versetzt(u, 0.35), P(10, 12.4), { f: rot }); const weg = [...versetzt(u, 0.4).reverse(), ...versetzt(u, H - 0.4)]; if (weg.length) { const x0 = ort(u, 0.012), ecke = weg.map((q) => (Math.hypot(q[0] - u[0][0], q[1] - u[0][1]) < H + 0.2 && q[0] < x0.x ? [x0.x, q[1]] : q)); b.naht(ecke, P(13, 18), { f: b.faden, l: 0.38 }); }
    b.wort('von rechts absteppen,\n3 mm neben der Kante', mi.x, mi.y + 7, { a: P(13, 13.6) });
  });
})();
