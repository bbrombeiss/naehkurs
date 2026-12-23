// Alle Animationen. Jede Szene zeichnet sich zur Zeit t selbst. P(a, b) läuft zwischen den Sekunden a und b von 0 nach 1.
const SZENEN = (function () {
  'use strict';
  const { eck, rund, versetzt, verschoben, ort, teilweg, klappe, mix, klemm, sanft } = Werkbank, { gerade, bez2, bez3, kette, zugabe, laenge } = Schnitt;
  const S = {}, spiegel = (p, m = 0) => p.map((q) => [2 * m - q[0], q[1]]);
  const drehe = (p, m, w) => p.map((q) => { const x = q[0] - m[0], y = q[1] - m[1]; return [m[0] + x * Math.cos(w) - y * Math.sin(w), m[1] + x * Math.sin(w) + y * Math.cos(w)]; });
  // R.zu: eigene Nahtzugaben für Druck und Legeplan. Die Animationen zeigen immer die üblichen.
  const OHNE = { taille: 0, seite: 0, saum: 0, innen: 0, mitte: 0 }, KONTUR = (R) => ({ taille: 1, seite: R.zu?.seite ?? 1.5, saum: R.zu?.saum ?? (R.modell === 'jeans' ? 3 : 4), innen: R.zu?.innen ?? 1.5 });
  const zugV0 = (R) => R.zu?.ohne ? zugabe(R.vorn, OHNE) : zugabe(R.vorn, { ...KONTUR(R), mitte: R.modell === 'jeans' ? 1.5 : 1 }), zugH0 = (R) => R.zu?.ohne ? zugabe(R.hinten, OHNE) : zugabe(R.hinten, R.modell === 'jeans' ? { ...KONTUR(R), taille: R.zu?.mitte ?? 1.5, mitte: R.zu?.mitte ?? 1.5 } : { ...KONTUR(R), mitte: R.modell === 'gummi' ? 1 : (u) => 1 + ((R.zu?.mitte ?? 3) - 1) * sanft((u - 0.45) * 2.2) });
  // Für den Druck: der Saumumschlag wird an der Saumlinie gespiegelt, damit er sich bei schmal zulaufendem oder ausgestelltem Bein glatt einlegen lässt
  function umschlag(R, T, zug) {
    const z = R.zu?.saum; if (!z || R.zu.ohne) return zug(R); const u = zug({ ...R, zu: { ...R.zu, saum: 0 } }), nah = (p) => u.reduce((b, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(u[b][0] - p[0], u[b][1] - p[1]) ? i : b), 0);
    const a = nah([T.p.sauA[0] + R.zu.seite, T.p.sauA[1]]), e = nah([T.p.sauI[0] - R.zu.innen, T.p.sauI[1]]), A = u[a], E = u[e], l = Math.hypot(E[0] - A[0], E[1] - A[1]), n = [-(E[1] - A[1]) / l, (E[0] - A[0]) / l], tief = (q) => Math.abs((q[0] - A[0]) * n[0] + (q[1] - A[1]) * n[1]);
    const bis = (i, d) => { const o = []; for (; ; i += d) { const p = u[i], q = u[i + d], x = tief(p), y = tief(q); if (y < z) { o.push(q); continue; } const k = (z - x) / (y - x); o.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); return o; } }, sp = (q) => { const d = (q[0] - A[0]) * n[0] + (q[1] - A[1]) * n[1]; return [q[0] - 2 * d * n[0], q[1] - 2 * d * n[1]]; };
    return [...u.slice(0, a + 1), ...bis(a, -1).map(sp), ...bis(e, 1).map(sp).reverse(), ...u.slice(e)];
  }
  const zugV = (R) => umschlag(R, R.vorn, zugV0), zugH = (R) => umschlag(R, R.hinten, zugH0);
  // Oberer Teil eines Schnittteils bis zur Höhe y, unten offen gedacht
  const kappe = (p, y) => { const o = []; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; if (q[1] <= y) o.push(q); if ((q[1] - y) * (r[1] - y) < 0) { const n = (y - q[1]) / (r[1] - q[1]); o.push([q[0] + (r[0] - q[0]) * n, y]); } }); return o; };
  const abn = (a, w = a.w) => [[a.m[0] - a.q[0] * w / 2, a.m[1] - a.q[1] * w / 2], [a.m[0] + a.r[0] * a.l, a.m[1] + a.r[1] * a.l], [a.m[0] + a.q[0] * w / 2, a.m[1] + a.q[1] * w / 2]];
  const cm = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',') + ' cm';
  // 3D-Hose in das Feld zeichnen, danach gilt: eine Einheit ist ein Bildpunkt
  function hose(b, k, o) {
    const w = k.feld.w, h = k.feld.h, c = Hose3D.bild({ R: k.R, stoffe: k.stoffe, w, h, dpr: k.dpr, ...o, dreh: (o.dreh || 0) + (k.dreh || 0) });
    b.sicht(0, 0, w, h); if (!c) return false; const g = b.ctx;
    if (o.bis === undefined) { const r = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.3); r.addColorStop(0, 'rgba(16,32,30,.34)'); r.addColorStop(1, 'rgba(16,32,30,0)'); g.save(); g.translate(w / 2, h * 0.955); g.scale(1, 0.13); g.fillStyle = r; g.beginPath(); g.arc(0, 0, w * 0.3, 0, 7); g.fill(); g.restore(); }
    g.drawImage(c, 0, 0, w, h); return true;
  }
  const neben = (b, p, t, dx, dy, a, an) => b.wort(t, p[0] + dx, p[1] + dy, { zu: p, a, an });
  const s = (name, box, d, m, papier) => { S[name] = { box, d, m, papier }; };

  // ---------- Startbild ----------
  s('start', null, 1e9, (b, P, t, k) => { hose(b, k, { dreh: 0.45 + Math.sin(t * 0.35) * 0.75, von: -9 }); });

  // ---------- 1 Maß und Schnitt ----------
  s('mass', null, 15, (b, P, t, k) => {
    const R = k.R, n = (a) => P(a, a + 1.6), dr = 0.75 + 0.35 * P(5, 7) - 0.25 * P(9, 11);
    if (!hose(b, k, { nackt: true, dreh: dr, von: -9, marken: [{ y: 0, band: 1, n: n(0.6) }, { y: R.yH, band: 1, n: n(3) }, { u: 0.5, von: 0, bis: R.yL, band: 1, n: n(5.8) }] })) return;
    const w = k.feld.w, q = (u, y, s1 = 1) => Hose3D.punkt(s1, u, y);
    neben(b, q(0.42, 0, -1), 'Taille ' + cm(R.m.taille), -w * 0.2, 0, P(1.6, 2.2)); neben(b, q(0.42, R.yH, -1), 'Hüfte ' + cm(R.m.huefte), -w * 0.2, 0, P(4, 4.6));
    neben(b, q(0.5, R.yH * 0.5), 'Hüfttiefe ' + cm(R.m.hueftTiefe), w * 0.2, -4, P(7.2, 7.8)); neben(b, q(0.5, 70), 'Seitenlänge ' + cm(R.m.laenge), w * 0.2, 0, P(7.6, 8.2));
    neben(b, q(0.5, R.yS), 'Sitzhöhe ' + cm(R.m.sitz), w * 0.21, 4, P(10, 10.6));
  });
  const LINIEN = (R) => [['Taille', 0], ['Hüftlinie', R.yH], ['Schrittlinie', R.yS], ['Knie', R.yK], ['Saum', R.yL]];
  s('geruest', [-50, -7, 98, 120], 13, (b, P, t, { R }) => {
    b.bleistift([[0, -3], [0, R.yL + 2]], P(0.4, 2.2), { w: 2.4 }); b.wort('Hosenbruch', -13, -4.5, { a: P(1.8, 2.4), zu: [0, -2] });
    LINIEN(R).forEach(([n, y], i) => { const a = 2.8 + i * 1.15; b.bleistift([[-24, y], [26, y]], P(a, a + 0.9)); b.wort(n, 28, y, { a: P(a + 0.6, a + 1), an: 'links' }); });
    b.mass([-28, 0], [-28, R.yS], cm(R.yS), { n: P(9, 10) }); b.mass([-28, R.yS], [-28, R.yK], cm(R.yK - R.yS), { n: P(9.8, 10.8) }); b.mass([-28, R.yK], [-28, R.yL], cm(R.yL - R.yK), { n: P(10.6, 11.6) });
  }, true);
  const raster = (b, R, a = 0.35) => { b.bleistift([[0, -3], [0, R.yL + 2]], 1, { a }); LINIEN(R).forEach(([, y]) => b.bleistift([[-27, y], [28, y]], 1, { a: a * 0.8, w: 1 })); };
  const fahrt = (a, z, n) => a.map((v, i) => mix(v, z[i], n));
  s('vorderhose', null, 15, (b, P, t, { R }) => {
    const v = R.vorn.p; b.sicht(...fahrt([-29, -7, 58, 52], [-38, -6, 78, 116], P(9, 11))); b.tisch(true); raster(b, R);
    b.mass([0, R.yS], [v.ecke[0], R.yS], cm(R.A), { n: P(0.6, 1.6), ab: -17, a: 1 - P(8.6, 9.2) }); b.bleistift([[v.ecke[0], R.yS], [v.ecke[0], 0]], P(1.6, 2.6), { a: 0.7 });
    b.mass([v.mitteH[0], R.yH], [v.seiteH[0], R.yH], cm(R.m.huefte / 4 + 0.5), { n: P(3, 4), a: 1 - P(8.6, 9.2) }); b.mass([v.ecke[0], R.yS], [v.spitze[0], R.yS], cm(R.sp), { n: P(4.6, 5.4), ab: 16, a: 1 - P(8.6, 9.2) });
    b.bleistift([v.ecke, [v.ecke[0] - 2.12, R.yS - 2.12]], P(5.6, 6), { a: 1 - P(8.6, 9.2) });
    b.flaeche(R.vorn.umriss, 'rgba(120,150,140,.16)', P(11, 12)); b.bleistift([...R.vorn.mitte].reverse(), P(6, 7.6), { w: 3 }); b.bleistift(R.vorn.taille, P(7.6, 8.4), { w: 3 });
    b.bleistift(R.vorn.seite, P(9, 11), { w: 3 }); b.bleistift(R.vorn.innen, P(9.4, 11.2), { w: 3 }); b.bleistift(R.vorn.saum, P(11, 11.6), { w: 3 }); b.wort('Vorderhose', 1, 45, { a: P(11.6, 12.2), gross: 15 });
  }, true);
  s('hinterhose', null, 15, (b, P, t, { R }) => {
    const v = R.vorn, h = R.hinten, p = h.p; b.sicht(...fahrt([-32, -8, 62, 53], [-40, -7, 80, 117], P(9, 11))); b.tisch(true); raster(b, R, 0.22);
    b.linie([...v.umriss, v.umriss[0]], { f: '#7B8A87', w: 1.8, strich: [7, 5] }); b.wort('Vorderhose', 9, 12, { a: (1 - P(1.4, 2)) * P(0.2, 0.7) });
    b.bleistift([[R.xb, R.yS], [R.xb, 0]], P(0.6, 1.6), { a: 0.6 }); b.kreide(gerade(p.mitteK, p.mitteO, 4), P(2, 3.4), { f: '#C2410C', w: 3, a: 1 }); b.mass([p.mitteO[0] - 1.6, 0], [p.mitteO[0] - 1.6, -2], '', { n: P(3.4, 4) }); b.wort('2 cm höher', p.mitteO[0] - 11, -3, { a: P(3.8, 4.3) * (1 - P(8.8, 9.2)) });
    b.mass([v.p.spitze[0], R.yS + 4], [p.spitze[0], R.yS + 4], cm(v.p.spitze[0] - p.spitze[0]) + ' länger', { n: P(5, 6), ab: -18, a: 1 - P(8.8, 9.2) });
    b.flaeche(h.umriss, 'rgba(194,65,12,.10)', P(11, 12)); b.bleistift([...h.mitte].reverse(), P(6.2, 7.8), { w: 3 }); b.bleistift(h.taille, P(7.8, 8.6), { w: 3 }); b.bleistift(h.seite, P(9, 11), { w: 3 }); b.bleistift(h.innen, P(9.4, 11.2), { w: 3 }); b.bleistift(h.saum, P(11, 11.6), { w: 3 }); b.wort('Hinterhose', 1, 46, { a: P(11.6, 12.2), gross: 15 });
  }, true);
  s('abnaeherSchnitt', [-32, -10, 88, 56], 12, (b, P, t, { R }) => {
    const ver = (p) => verschoben(p, 35, 0), v = R.vorn, h = R.hinten;
    for (const [T, f, n] of [[v, (p) => verschoben(p, -12), 'Vorn'], [h, ver, 'Hinten']]) {
      b.flaeche(f(kappe(T.umriss, 42)), 'rgba(120,150,140,.15)'); b.bleistift(f(T.taille), 1, { w: 2.8 }); b.bleistift(f(T.mitte), 1, { w: 2.8 }); b.bleistift(f(T.seite.filter((q) => q[1] < 42)), 1, { w: 2.8 }); b.bleistift(f(T.innen.filter((q) => q[1] < 42)), 1, { w: 2.8 }); b.wort(n, f([[0, 0]])[0][0], 34, { gross: 15 });
      T.abnaeher.forEach((a, i) => { const st = T === v ? 1 : 4 + i * 2.2, d = abn(a), m = f([a.m])[0], e = f([d[1]])[0]; b.flaeche(f(d), 'rgba(194,65,12,.2)', P(st + 1, st + 1.6)); b.kreide(f([a.m, d[1]]), P(st, st + 0.7), { f: '#7B8A87', w: 1.4 }); b.kreide(f([d[0], d[1], d[2]]), P(st + 0.6, st + 1.6), { f: '#C2410C', w: 2.6, a: 1 }); b.wort(cm(a.l), e[0] + (T === h ? (i ? 5 : -5) : 0), e[1] + 5, { a: P(st + 1.4, st + 1.9), zu: e }); if (T === v || !i) b.wort(cm(a.w), m[0], m[1] - 4, { a: P(st + 1.7, st + 2.2), zu: [m[0], m[1]] }); });
      if (!T.abnaeher.length) b.wort('Bei diesen Maßen\nohne Abnäher', f([[0, 0]])[0][0], 9, { a: P(1, 2) });
    }
  }, true);
  s('schnittpruefung', null, 14, (b, P, t, { R }) => {
    const h = R.hinten, v = R.vorn, u = (T, sp = 1) => { const a = T.innen[0], c = T.innen[4]; return Math.atan2(c[1] - a[1], (c[0] - a[0]) * sp); }, hs = h.p.spitze, n = P(1, 3.5), ab = (1 - n) * 22;
    const f = (p) => drehe(verschoben(spiegel(p), hs[0] + v.p.spitze[0] - ab, hs[1] - v.p.spitze[1]), hs, (u(h) - u(v, -1)) * n), m = f(v.mitte);
    b.sicht(...fahrt([hs[0] - 44, -9, 84, 112], [hs[0] - 23, 2, 46, 46], P(4, 6) - P(9.5, 11))); b.tisch(true);
    b.flaeche(h.umriss, '#E9D3C6', 0.85); b.bleistift([...h.umriss, h.umriss[0]], 1, { w: 2 }); b.flaeche(f(v.umriss), '#CFDDD7', 0.85); b.bleistift(f([...v.umriss, v.umriss[0]]), 1, { w: 2 });
    b.wort('Hinten', 4, 12); b.wort('Vorn', ...f([[2, 12]])[0]);
    const kurve = [...m.slice(6), ...[...h.mitte].reverse().slice(1, -6)]; b.linie(kurve, { n: P(6, 8.4), f: '#C2410C', w: 4 }); b.ring(hs[0], hs[1], 20, P(8.2, 8.8) * (1 - P(9.6, 10.2))); b.wort('ohne Ecke', hs[0], hs[1] + 9, { a: P(8.2, 8.8) * (1 - P(9.6, 10.2)) });
    b.linie(h.innen.slice(0, 21), { n: P(11, 12), f: '#C2410C', w: 4 }); b.wort('hinten 8 mm kürzer', h.innen[13][0] + 13, h.innen[13][1], { a: P(11.8, 12.3), zu: h.innen[13] });
  }, true);

  // ---------- 2 Passform ----------
  const NM = (R) => [{ y: R.yH, f: '#C2410C' }, { y: R.yK, f: '#33413F' }, { u: 0.25 }, { u: 0.75 }];
  s('nessel', null, 14, (b, P, t, k) => {
    const R = k.R; if (!hose(b, k, { nackt: true, dreh: 0.5 + 6.283 * P(4, 12), von: -9, marken: NM(R) })) return; const w = k.feld.w, a = (x, y) => P(x, x + 0.5) * (1 - P(y, y + 0.4));
    neben(b, Hose3D.punkt(1, 0.4, R.yH), 'Hüftlinie\nwaagerecht', w * 0.22, 0, a(1, 3.8) + P(12.2, 12.8)); neben(b, Hose3D.punkt(-1, 0.25, R.yK + 14), 'Bruch\nsenkrecht', -w * 0.2, 10, a(2, 3.8) + P(12.4, 13)); neben(b, Hose3D.punkt(1, 0.4, R.yK), 'Knielinie', w * 0.21, 0, a(2.6, 3.8));
  });
  const blick = (R) => ({ nackt: true, von: -7, bis: R.yS + 22, breit: 50, marken: [{ y: R.yH, f: '#C2410C' }] });
  s('zuege', null, 13, (b, P, t, k) => {
    const n = 1 - P(6.5, 9); if (!hose(b, k, { ...blick(k.R), art: 'schritt', falten: n, dreh: 0.25 })) return; const p = Hose3D.punkt(1, 0.02, k.R.yS - 4), w = k.feld.w, a = P(1, 1.8) * (1 - P(5.6, 6.2));
    for (const q of [[1, 0.36, 12], [1, 0.4, 17], [-1, 0.36, 12], [-1, 0.4, 17]]) { const e = Hose3D.punkt(q[0], q[1], q[2]); b.pfeil([mix(p[0], e[0], 0.25), mix(p[1], e[1], 0.25)], [mix(p[0], e[0], 0.72), mix(p[1], e[1], 0.72)], { a }); }
    b.wort('zu eng oder\nSchrittkurve zu kurz', w / 2, k.feld.h - 30, { a }); const l = Hose3D.punkt(-1, 0.46, k.R.yH + 2), r = Hose3D.punkt(1, 0.46, k.R.yH + 2), z = P(6.2, 6.8);
    b.pfeil([l[0] + 4, l[1]], [l[0] - 30, l[1]], { a: z }); b.pfeil([r[0] - 4, r[1]], [r[0] + 30, r[1]], { a: z }); b.wort('Seitennähte auslassen', w / 2, k.feld.h - 26, { a: z * (1 - P(9.4, 9.8)) }); b.wort('liegt glatt', w / 2, k.feld.h - 26, { a: P(9.8, 10.4) });
  });
  // Hinterhose an der Hüftlinie auf- oder zudrehen
  function keil(b, R, w, n, f) {
    const h = R.hinten, o = kappe(h.umriss, 48), dp = [h.seite[14][0] - 0.6, R.yH], yS = R.yH - 0.01, oben = [], unten = [];
    o.forEach((q) => (q[1] <= yS ? oben : unten).push(q)); const cb = h.mitte.reduce((a, q) => (Math.abs(q[1] - R.yH) < Math.abs(a[1] - R.yH) ? q : a)); const cx = [cb[0], R.yH];
    const ob = [...h.taille, ...h.seite.filter((q) => q[1] < R.yH), dp, cx, ...[...h.mitte].reverse().filter((q) => q[1] < R.yH)], un = [cx, dp, ...h.seite.filter((q) => q[1] > R.yH && q[1] < 48), ...[...h.innen].reverse().filter((q) => q[1] < 48), ...[...h.mitte].reverse().filter((q) => q[1] > R.yH)];
    const d = drehe(ob, dp, w * n); return { d, un, dp, cx, cd: drehe([cx], dp, w * n)[0], m: drehe(h.mitte.filter((q) => q[1] < R.yH), dp, w * n), f };
  }
  s('gesaessStark', null, 16, (b, P, t, k) => {
    const R = k.R, an = P(5.2, 6); if (an < 1) { const ok = hose(b, k, { ...blick(R), art: 'stark', gesaess: 1, falten: 1, zug: 3, dreh: 2.35 }); if (ok) { const p = Hose3D.punkt(1, 0.97, 0); b.pfeil([p[0], p[1] - 34], [p[0], p[1] + 8], { a: P(1, 1.6) }); b.wort('Bund zieht nach unten', k.feld.w / 2, k.feld.h - 26, { a: P(1.2, 1.8) }); } }
    if (an <= 0) return; b.ctx.save(); b.ctx.globalAlpha = an; b.sicht(-34, -12, 66, 62); b.ctx.fillStyle = '#FBF8EE'; b.ctx.fillRect(-300, -300, 700, 700); b.tisch(true);
    const n = P(8.4, 10.6), q = keil(b, R, 0.075, n); b.flaeche([q.cd, q.dp, q.cx], '#F2B79A', 1); b.stoff(q.un, 'nessel', { h: 0.4 }); b.stoff(q.d, 'nessel', { h: 0.4 + n * 0.5 });
    b.linie([q.cx, q.dp], { n: P(6.6, 8), f: '#C2410C', w: 2.4 }); const w = P(6.6, 8); if (w > 0 && w < 1) { const o = ort([q.cx, q.dp], w); b.schere(o.x, o.y, o.w); }
    b.mass([q.cx[0] - 1.6, q.cx[1]], [q.cd[0] - 1.6, q.cd[1]], '', { n: P(10.6, 11) }); b.wort('1 bis 2,5 cm', q.cx[0] - 9, q.cx[1] - 1, { a: P(10.8, 11.3) }); b.kreide([q.m[0], ...R.hinten.mitte.filter((z) => z[1] > R.yH + 2)], P(12, 13.5), { f: '#C2410C', w: 3, a: 1 }); b.wort('neu ausgleichen', q.m[0][0] + 13, -6.5, { a: P(13, 13.6), zu: q.m[1] }); b.ctx.restore();
  });
  s('gesaessFlach', null, 16, (b, P, t, k) => {
    const R = k.R, an = P(5.2, 6); if (an < 1) { const ok = hose(b, k, { ...blick(R), art: 'flach', falten: 1, dreh: 2.75 }); if (ok) neben(b, Hose3D.punkt(1, 0.75, R.yS + 6), 'Stoff hängt', k.feld.w * 0.24, 26, P(1.2, 1.8)); }
    if (an <= 0) return; b.ctx.save(); b.ctx.globalAlpha = an; b.sicht(-34, -10, 66, 60); b.ctx.fillStyle = '#FBF8EE'; b.ctx.fillRect(-300, -300, 700, 700); b.tisch(true);
    const n = P(8.6, 10.8), q = keil(b, R, -0.055, n), z = drehe([q.cx], q.dp, 0.055)[0]; b.stoff(q.un, 'nessel', { h: 0.4 }); b.stoff(q.d, 'nessel', { h: 0.6 }); const weg = drehe([z], q.dp, -0.055 * n)[0];
    b.flaeche([q.cd, weg, q.dp], '#F2B79A', (1 - n) * P(6.4, 7.2)); b.linie([q.cd, q.dp], { n: P(6.4, 7.6), f: '#C2410C', w: 2.4 }); b.linie([weg, q.dp], { n: P(6.8, 8), f: '#C2410C', w: 2.4, a: 1 - n }); b.steck(mix(q.cx[0], q.dp[0], 0.3), R.yH, 1.57, P(10.8, 11.2)); b.steck(mix(q.cx[0], q.dp[0], 0.6), R.yH, 1.57, P(11, 11.4));
    b.wort('Keil zulegen', q.cx[0] + 13, R.yH + 6, { a: P(7.4, 8) }); b.pfeil([q.cx[0] - 4, R.yH - 7], [q.cx[0] - 4, R.yH - 1.5], { a: P(8.2, 8.8) * (1 - P(11, 11.6)) }); b.kreide([q.m[0], ...R.hinten.mitte.filter((e) => e[1] > R.yH + 2)], P(12, 13.5), { f: '#C2410C', w: 3, a: 1 }); b.ctx.restore();
  });
  s('uebertragen', [-34, -12, 100, 64], 13, (b, P, t, { R }) => {
    const h = R.hinten, o = kappe(h.umriss, 46), re = (p) => verschoben(p, 46); b.stoff(o, 'nessel', { h: 0.7 }); b.wort('Nessel', 2, 36); b.stoff(re(o), 'papier', { h: 0.7 }); b.wort('Papierschnitt', 48, 36);
    const neu = h.mitte.map((q, i) => [q[0] - 1.6 * sanft(1 - i / 18), q[1] - 1.4 * sanft(1 - i / 9)]); b.heft(neu, 1, { f: '#C2410C' }); for (let i = 0; i < 4; i++) { const q = neu[1 + i * 5]; b.pfeil([q[0] + 6, q[1]], [mix(q[0] + 6, q[0] + 40, P(1 + i * 0.5, 2 + i * 0.5)), q[1]], { a: P(1 + i * 0.5, 1.3 + i * 0.5) * (1 - P(4.6, 5)) }); }
    b.bleistift(re(neu), P(4.6, 7), { f: '#C2410C', w: 3 }); b.bleistift(re([neu[0], h.p.seiteO]), P(7, 8), { f: '#C2410C', w: 3 }); b.kreide(re(h.seite.filter((q) => q[1] < 46)), P(8.4, 10), { f: '#F6C445', w: 6, a: 1 }); b.wort('Nahtlängen\nnachmessen', 48, 14, { a: P(9.4, 10) });
  });

  // ---------- 3 Zuschnitt ----------
  s('daempfen', [-6, -6, 112, 92], 12, (b, P, t) => {
    const n = klemm((t - 0.8) / 9.4), z = 3, i = Math.min(z - 1, Math.floor(n * z)), q = (n * z) % 1, x = i % 2 ? mix(88, 12, q) : mix(12, 88, q), y = 14 + i * 26;
    b.stoff(eck(0, 0, 100, 80), 'ober', { h: 0.8 }); b.flaeche(eck(0, 0, 100, 1.4), '#fff', 0.35); b.flaeche(eck(0, 78.6, 100, 1.4), '#fff', 0.35); if (i > 0) b.flaeche(eck(0, 1.4, 100, 13 + (i - 1) * 26 + 12), '#fff', 0.07);
    b.wort('Webkante', 50, -2.4, { a: P(0.2, 0.8) }); if (n < 1) b.eisen(x, y, i % 2 ? Math.PI : 0, { k: 11 }); b.wort('flach auskühlen lassen', 50, 40, { a: P(10.4, 11) });
  });
  // Beide Teile auf doppelt liegendem Stoff von 1,50 m Breite. Die Hinterhose liegt andersherum, so dicht, wie es die Zugaben erlauben.
  // Reicht die Breite nicht, rutscht sie nach unten. F ist die nötige Stofflänge für die Beine.
  function auflage(R) {
    const vz0 = spiegel(zugV(R)).map((q) => [q[0], q[1] + 6]), breite = (p, y, w) => { let x = w > 0 ? -1e9 : 1e9; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; if ((q[1] - y) * (r[1] - y) <= 0 && q[1] !== r[1]) { const e = q[0] + (r[0] - q[0]) * (y - q[1]) / (r[1] - q[1]); x = w > 0 ? Math.max(x, e) : Math.min(x, e); } }); return x; };
    const mx = 1.5 - Math.min(...vz0.map((q) => q[0])), W = 75; let re, hz0, yT, tief = -2;
    const hb = zugH(R), hx = Math.max(...hb.map((q) => q[0])), hl = Math.min(...hb.map((q) => q[0]));
    do { tief += 2; yT = R.yL + 5 + tief; hz0 = hb.map((q) => [q[0], yT - q[1] + 6]); re = 1 - hl; for (let y = 3; y < R.yL + 12; y += 1.5) { const l = breite(vz0, y, 1), r = breite(hz0, y, -1); if (l > -1e8 && r < 1e8) re = Math.max(re, mx + l - r + 0.6); } } while (re + hx + 0.6 > W && tief < R.yL + 8);
    return { vz0, hz0, mx, yT, tief, W, re: W - hx - 0.6, F: R.yL + 15 + tief };
  }
  s('auflegen', null, 17, (b, P, t, { R }) => {
    const { vz0, hz0, mx, yT, tief, W, re, F } = auflage(R), vz = verschoben(vz0, mx), hz = verschoben(hz0, re), v = verschoben(spiegel(R.vorn.umriss), mx, 6), h = R.hinten.umriss.map((q) => [q[0] + re, yT - q[1] + 6]); b.sicht(-9, -4, W + 18, F + 14); b.tisch();
    const rest = 1 - P(14, 15.2); b.stoff(eck(0, 0, W, F), 'links', { h: 0.9, a: rest }); b.flaeche(eck(0, 0, 1.4, F), '#fff', 0.4 * rest); b.wort('Webkanten', -3, F - 8, { a: P(0.3, 0.8) * rest, an: 'rechts' }); b.wort('Bruch', W + 3, F - 8, { a: P(0.3, 0.8) * rest, an: 'links' });
    for (const [z, a, i] of [[v, vz, 0], [h, hz, 1]]) {
      const g = P(1 + i * 0.8, 1.8 + i * 0.8); if (g <= 0) continue; const x = i ? re : mx; if (t > 13.8) b.stoff(a, 'links', { h: 1.6 }); b.mit({ a: g, y: (1 - g) * -8 }, () => b.stoff(z, 'papier', { h: 0.7 })); b.bleistift([[x, i ? tief + 18 : 12], [x, i ? tief + Math.min(108, R.yL) : Math.min(104, R.yL)]], g, { w: 1.8 }); b.wort(i ? 'Hinten' : 'Vorn', x, i ? 58 + tief : 58, { a: g });
      b.kreide([...a, a[0]], P(6.6 + i * 1.4, 8.6 + i * 1.4)); const sc = P(10 + i * 1.9, 11.9 + i * 1.9); if (sc > 0 && sc < 1) { b.linie([...a, a[0]], { n: sc, f: '#10201E', w: 2.6 }); const o = ort([...a, a[0]], sc); b.schere(o.x, o.y, o.w, undefined, 1.2); }
    }
    const m = P(3.4, 4.2) * (1 - P(6, 6.5)); b.mass([0, 22], [mx, 22], cm(mx), { a: m }); b.mass([0, 96], [mx, 96], cm(mx), { a: m * P(4.4, 5) }); if (tief > 1) b.wort('versetzt:\npasst auf\n1,50 m Stoff', W + 3, 24, { an: 'links', a: P(3, 3.6) * (1 - P(6, 6.6)) });
  });
  s('durchschlagen', [-1, -1, 30, 26], 14, (b, P, t) => {
    // oben die Draufsicht, unten der Querschnitt durch beide Lagen
    b.stoff(eck(1, 1, 26, 10.5), 'links', { h: 0.8 }); const l = gerade([3, 6.2], [25, 6.2], 10); b.kreide(l, 1, { a: 0.45 }); const n = P(0.8, 4.6);
    for (let i = 0; i < 9; i++) { const x = 4 + i * 2.4, a = klemm(n * 9 - i); if (a <= 0) continue; b.linie([[x, 6.2], [x + 1.1 * a, 6.2]], { f: '#FFF7E2', w: 3.4 }); if (a >= 1) b.linie(bez2([x + 1.1, 6.2], [x + 1.75, 4.2], [x + 2.4, 6.2]), { f: '#FFF7E2', w: 2.4 }); }
    if (n > 0 && n < 1) b.nadel(4 + n * 21.6 + 1.2, 6.2, 0); b.wort('Draufsicht', 23.6, 2.6, { gross: 11.5 }); b.wort('Querschnitt', 23.3, 14.2, { gross: 11.5, a: P(4.8, 5.4) });
    const a = P(4.8, 5.4), z = P(6.4, 8.4) * 2.4, y1 = 19 - z / 2, y2 = 19.6 + z / 2, st = P(9.4, 11.6); if (a > 0) b.mit({ a }, () => {
      b.stoff(eck(1, y2, 26, 0.5), 'links', { h: 0.5 }); b.stoff(eck(1, y1 - 0.5, 26, 0.5), 'links', { h: 0.5 });
      for (let i = 0; i < 6; i++) { const x = 4 + i * 3.7, ab = st * 6 > i + 0.5; for (const d of [0, 1.1]) { if (ab) { b.linie([[x + d, y1 - 0.5], [x + d + 0.1, y1 + 0.75]], { f: '#C2410C', w: 2.4 }); b.linie([[x + d, y2 + 0.5], [x + d - 0.1, y2 - 0.75]], { f: '#C2410C', w: 2.4 }); } else b.linie([[x + d, y1 - 0.5], [x + d, y2 + 0.5]], { f: '#C2410C', w: 2.4 }); } b.linie([[x, y2 + 0.6], [x + 1.1, y2 + 0.6]], { f: '#C2410C', w: 2.4 }); b.linie(bez2([x, y1 - 0.5], [x + 0.55, y1 - 1.9], [x + 1.1, y1 - 0.5]), { f: '#C2410C', w: 2.4 }); }
    }); if (st > 0 && st < 1) b.schere(3.4 + st * 22, 19.3, 0, undefined, 0.9); b.wort('auseinanderziehen', 14, 24.3, { a: P(6.6, 7.2) * (1 - P(9, 9.4)) }); b.wort('dazwischen durchschneiden', 14, 24.3, { a: P(9.4, 9.9) });
  });
  s('fixieren', [-32, -9, 62, 62], 14, (b, P, t, { R }) => {
    const u = kappe(zugH(R), 50), h = R.hinten, d = Math.atan2(h.p.seiteO[1] - h.p.mitteO[1], h.p.seiteO[0] - h.p.mitteO[0]); b.stoff(u, 'links', { h: 0.9 }); h.abnaeher.forEach((a) => b.heft(abn(a)));
    const m = [mix(h.p.mitteO[0], h.p.seiteO[0], 0.5), 7.6], n = P(0.6, 1.8), dr = P(2.4, 2.8) * (1 - P(3.6, 3.9)) + P(4.6, 4.9) * (1 - P(5.8, 6.1)); b.mit({ x: m[0], y: m[1] - (1 - n) * 6, w: d, a: n }, () => b.stoff(rund(-8.5, -2, 17, 4, 0.4), 'einlage', { h: t > 6 ? 0.1 : 0.8 })); b.wort('Einlage hinter dem Eingriff', 0, 15, { a: P(1.6, 2.1) * (1 - P(7, 7.4)), zu: [m[0], m[1] + 1.5] });
    if (t > 2 && t < 6.6) b.eisen(m[0] + (t < 4.2 ? -4 : 4), m[1], 0, { k: 5.4, hoch: 1 - dr, dampf: dr, a: P(2, 2.3) * (1 - P(6.2, 6.6)) });
    const za = zugH(R), i0 = za.findIndex((q, i) => i > 8 && q[1] > 1), se = za.slice(i0).filter((q) => q[1] < 50), rechts = se.filter((q) => q[0] > 0), links = se.filter((q) => q[0] < 0).reverse(); b.zickzack(rechts, P(7.4, 9.4), { b: 0.8, l: 0.8 }); b.zickzack(links, P(9.4, 12), { b: 0.8, l: 0.8 }); for (const [p, v, w] of [[rechts, 7.4, 9.4], [links, 9.4, 12]]) { const q = P(v, w); if (q > 0 && q < 1) { const o = ort(p, q); b.fuss(o.x, o.y, o.w); } } b.wort('Taille bleibt offen', 2, -6, { a: P(12, 12.6) });
  });

  // ---------- 4 Dressieren ----------
  s('abnaeher', [-3, -3, 25, 22], 14, (b, P, t) => {
    const um = P(7, 8), A = [2, 0], Z = [0.05, 12.5];
    if (um < 1) b.mit({ a: 1 - um }, () => { // rechts auf rechts gefaltet, Bruch links
      b.stoff([[0, 0], [18, 0], [18, 17], [0, 17]], 'links', { h: 1 }); b.kreide([[2, 0], Z], 1, { a: 0.7 }); const p = kette(gerade(A, [0.35, 10.4], 6), gerade([0.35, 10.4], Z, 4)); b.naht(p, P(0.8, 4.6)); b.steck(1.2, 3, 0.2, 1 - P(1.4, 1.7)); b.wort('Bruch', -0.2, 15.4, { zu: [0, 14] }); b.wort('letzte Stiche\nauf der Bruchkante', 8.6, 12.4, { zu: Z, a: P(4.2, 4.8) }); b.linie(bez3(Z, [-1, 13.6], [0.6, 14.4], [-1.2, 14.8]), { n: P(4.8, 5.8), f: b.faden, w: 2.2 });
    });
    if (um > 0) b.mit({ a: um }, () => { const k = mix(0.12, -1, P(9, 10.6)); b.stoff([[0, 0], [18, 0], [18, 17], [0, 17]], 'links', { h: 1 }); b.linie([[9, 0], [9, 12.5]], { f: b.faden, w: 2 }); b.stoff([[9, 0], [9 + 2 * k, 0], [9, 12.5]], 'links', { h: 1.4, dunkel: 0.12 }); b.wort('Mitte', 2.6, 1.6); b.wort('Seite', 15.4, 1.6); const n = P(9, 12.4); if (n > 0 && n < 1) b.eisen(8.2, mix(1, 12, n), Math.PI / 2, { k: 3.1, a: P(8.8, 9.2) }); });
  });
  // Hinterhose im Bruch gefaltet, Bruch rechts, d = Grad der Formung
  function gefaltet(R, d, T = R.hinten) {
    const { yS, yL } = R, inn = T.innen.map((q) => [q[0] * (1 + 0.03 * d * Math.exp(-(((q[1] - yS - 13) / 11) ** 2))), q[1]]), br = (y) => d * (1.7 * Math.exp(-(((y - yS + 10) / 9) ** 2)) - 2.2 * Math.exp(-(((y - yS - 11) / 12) ** 2)) + 0.8 * Math.exp(-(((y - R.yK - 24) / 14) ** 2)));
    const bruch = Array.from({ length: 41 }, (_, i) => { const y = mix(T === R.hinten ? -1 : 0, yL, i / 40); return [br(y), y]; }); const p = T.p;
    return { bruch, innen: inn, poly: [[p.mitteO[0], p.mitteO[1]], ...bruch, ...[...inn].reverse(), ...[...T.mitte].reverse()], seite: T.seite.map((q) => [-q[0], q[1]]) };
  }
  s('dressierenH', [-38, -6, 66, 84], 16, (b, P, t, { R }) => {
    const d = 0.35 * P(1, 5) + 0.65 * P(6.4, 11), g = gefaltet(R, d); b.linie([[0, -4], [0, 92]], { f: '#5D706C', w: 1.6, strich: [7, 6] }); b.stoff(g.poly, 'links', { h: 1.2 }); b.linie(g.seite.filter((q) => q[1] > R.yS), { f: '#33413F', w: 1.4, strich: [5, 5], a: 0.45 });
    const i = ort(g.innen.slice(0, 21), 0.45), a1 = P(1, 1.6) * (1 - P(5, 5.6)); b.pfeil([i.x - 5, i.y - 3], [i.x - 8, i.y - 15], { a: a1 }); b.pfeil([i.x - 4, i.y + 3], [i.x - 2, i.y + 15], { a: a1 }); b.wort('dehnen', i.x - 15, i.y, { a: a1 });
    if (t > 1 && t < 5.6) { const q = 0.5 + 0.5 * Math.sin(t * 1.8), o = ort(g.innen.slice(0, 21), 0.2 + q * 0.6); b.eisen(o.x + 4, o.y, Math.PI / 2, { k: 6.5, a: a1 }); }
    if (t > 6 && t < 11.6) { const q = 0.5 - 0.5 * Math.cos((t - 6.2) * 1.9), y = R.yS + 2 + q * 18, a = P(6, 6.4) * (1 - P(11.1, 11.6)); b.eisen(mix(-13, -5, q), y, -0.15, { k: 6.5, a }); } b.pfeil([-17, R.yS + 24], [-6, R.yS + 24], { a: P(6.2, 6.8) * (1 - P(11, 11.5)) }); b.wort('einbügeln', 14, R.yS + 11, { a: P(6.6, 7.2), zu: [-1, R.yS + 11] }); b.wort('rund über\ndem Gesäß', 14, R.yS - 11, { a: P(11.4, 12), zu: [1.4, R.yS - 10] }); b.wort('Bruch', 9, 70, { zu: [0.4, 68], a: P(0.3, 0.8) });
  });
  s('falteV', [-34, -6, 68, 116], 13, (b, P, t, { R }) => {
    const v = R.vorn, u = v.umriss, li = [], re = []; u.forEach((q) => (q[0] <= 0.001 ? li : re).push(q)); const k = mix(1, -1, P(0.8, 3)), rr = [[0, 0], ...re.filter((q) => q[0] > 0), [0, R.yL]], ll = [[0, 0], [0, R.yL], ...li.filter((q) => q[1] > 0.01 && q[0] < -0.01).sort(() => 0), v.p.mitteO];
    const links = [[0, 0], [0, R.yL], ...v.saum.filter((q) => q[0] < 0), ...[...v.innen].reverse(), ...[...v.mitte].reverse().slice(1)]; b.stoff(links, 'links', { h: 1 }); b.klappe(rr, [0, 0], [0, R.yL], k, 'links', 'ober'); const n = P(4.4, 9.6), y = mix(R.yL - 5, 12, n);
    if (n > 0) b.linie([[0, R.yL], [0, y]], { f: '#FFFFFF', w: 3, a: 0.8 }); if (n > 0 && n < 1) b.eisen(-5.5, y, -Math.PI / 2, { k: 7.5 }); b.wort('Bruch im Fadenlauf', 14, 60, { zu: [0, 56], a: P(3, 3.6) }); b.wort(R.vorn.falten ? 'läuft in die erste Falte' : 'endet am Abnäher', 15, 10, { zu: [0, 10], a: P(9.8, 10.4) });
  });
  S._ = { auflage, zugV, zugH, kappe, abn, cm, hose, neben, fahrt, gefaltet, drehe, spiegel };
  return S;
})();
