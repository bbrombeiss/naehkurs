// Legeplan: legt alle Teile aus Oberstoff so auf den Stoff, dass möglichst wenig Länge gebraucht wird. Maße in cm.
// x läuft über die Stoffbreite, y entlang der Webkante. Bei doppelter Lage ist links (x = 0) der Bruch.
const Legeplan = (function () {
  'use strict';
  const RASTER = 0.5, LUFT = 0.5, WEBKANTE = 1.5, ZUSCHNITT = { seite: 1.5, innen: 1.5, mitte: 3, saum: 4, ohne: false, breite: 150, lage: 'doppelt', strich: false, karo: 0, einlauf: 3, notiz: '' };
  // Jeans: überall Zugabe für die Kappnaht, schmaler Saum, mehr Einlaufen
  const vorgabe = (modell) => (modell === 'jeans' ? { ...ZUSCHNITT, mitte: 1.5, saum: 3, einlauf: 5 } : ZUSCHNITT);
  const GRENZEN = { seite: [1, 3, 0.5], innen: [1, 3, 0.5], mitte: [1, 4, 0.5], saum: [2, 8, 0.5], breite: [80, 180, 5], karo: [0, 40, 1], einlauf: [0, 10, 1] };
  const drehe = (p, w) => p.map(([x, y]) => [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)]), kasten = (p) => Teile.kasten(p);
  const flaeche = (p) => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;

  // Alle Teile aus einem Stoff, mit Fadenlauf senkrecht. zahl: so oft wird das Teil gebraucht
  function teile(R, art) {
    const bein = art === 'Oberstoff' ? [['Vorderhose', SZENEN._.zugV(R), R.vorn], ['Hinterhose', SZENEN._.zugH(R), R.hinten]].map(([name, u, T]) => ({ name, u, zahl: 2, bein: true, fest: R.yL, faden: [[0, R.yS + 8], [0, R.yK + 20]], naht: T.umriss })) : [];
    const rest = Teile.klein(R).map((t) => { const z = t.wie.match(new RegExp(`(\\d) × ${art}`)), innen = art === 'Oberstoff' && t.wie.match(/(\d) × innen/), zahl = z ? +z[1] + (innen ? +innen[1] : 0) : art === 'Oberstoff' && t.name === 'Gürtelschlaufen' ? 1 : 0; return { name: t.name, u: t.umriss, zahl, faden: t.faden }; }).filter((t) => t.zahl);
    return [...bein, ...rest].map((t) => { const [a, b] = t.faden, w = Math.PI / 2 - Math.atan2(b[1] - a[1], b[0] - a[0]); return { ...t, u: Math.abs(w) < 1e-6 ? t.u : drehe(t.u, w) }; });
  }
  // Eine Lage eines Teils: gespiegelt und um 0 oder 180 Grad gedreht, an den Nullpunkt geschoben, dazu je Rasterspalte der belegte Bereich
  function lage(t, spiegel, kopf) {
    const p = t.u.map(([x, y]) => [(spiegel ? -x : x) * (kopf ? -1 : 1), y * (kopf ? -1 : 1)]), k = kasten(p), u = p.map((q) => [q[0] - k.x, q[1] - k.y]), n = Math.ceil((k.w + LUFT) / RASTER), sp = [];
    for (let i = 0; i < n; i++) {
      const x0 = i * RASTER - LUFT / 2, x1 = x0 + RASTER + LUFT / 2; let a = Infinity, b = -Infinity;
      u.forEach((q, j) => { const r = u[(j + 1) % u.length], l = Math.min(q[0], r[0]), m = Math.max(q[0], r[0]); if (m < x0 || l > x1) return; for (const x of [Math.max(l, x0), Math.min(m, x1)]) { const y = m - l < 1e-9 ? [q[1], r[1]] : [q[1] + (r[1] - q[1]) * (x - q[0]) / (r[0] - q[0])]; a = Math.min(a, ...y); b = Math.max(b, ...y); } });
      if (b >= a) sp.push([i, a, b + LUFT]);
    }
    return { u, w: k.w, h: k.h, sp, dx: k.x, dy: k.y, fest: t.fest === undefined ? null : (kopf ? -t.fest : t.fest) - k.y, spiegel, kopf };
  }
  const leer = (W) => Array.from({ length: Math.ceil(W / RASTER) + 2 }, () => []);
  // Kleinste freie Höhe an der Rasterspalte x. karo: feste Linie des Teils muss auf den Rapport fallen
  function tiefe(voll, L, x, karo) {
    let y = 0, neu = true; const halt = () => { if (karo && L.fest !== null) y = Math.ceil((y + L.fest) / karo - 1e-6) * karo - L.fest; }; halt();
    while (neu) { neu = false; for (const [i, a, b] of L.sp) for (const [c, d] of voll[x + i] || []) if (y + a < d - 1e-6 && y + b > c + 1e-6) { y = d - a; halt(); neu = true; } }
    return y;
  }
  const setze = (voll, L, x, y) => { for (const [i, a, b] of L.sp) voll[x + i]?.push([y + a, y + b]); };
  function beste(voll, W, L, karo, ende, schritt) {
    let b = null; const bis = Math.floor((W - L.w) / RASTER + 1e-6); for (let x = 0; x <= bis; x = x < bis && x + schritt > bis ? bis : x + schritt) { const y = tiefe(voll, L, x, karo), e = Math.max(ende, y + L.h); if (!b || e < b.e - 1e-6 || (Math.abs(e - b.e) < 1e-6 && y < b.y - 1e-6)) b = { x, y, e, L }; } return b;
  }
  function packe(alle, W, { strich, karo }) {
    const beine = alle.filter((t) => t.bein), klein = alle.filter((t) => !t.bein).sort((a, b) => flaeche(b.u) - flaeche(a.u)), kopf = strich ? [false] : [false, true], lagen = new Map(), L = (t, k) => { const s = t.nr + (k ? 'k' : ''); if (!lagen.has(s)) lagen.set(s, lage(t, t.spiegel, k)); return lagen.get(s); };
    if (alle.some((t) => L(t, false).w > W)) return null;
    // Beine: mehrere gute Anfänge gleichzeitig verfolgen, sonst liegt das erste Bein schön und das letzte schlecht
    const hoehe = (voll) => voll.reduce((a, c) => a + c.reduce((m, q) => Math.max(m, q[1]), 0), 0) / voll.length;
    const suche = (beine, W, gewicht) => { let staende = [{ voll: leer(W), ende: 0, platz: [], offen: beine }]; const viele = beine.length > 2;
    for (let i = 0; i < beine.length; i++) {
      const neu = [];
      for (const s of staende) for (const t of s.offen.filter((q, k, a) => a.findIndex((r) => r.name === q.name) === k)) for (const k of kopf) {
        if (!i && k) continue; const l = L(t, k), bis = Math.floor((W - l.w) / RASTER + 1e-6), sch = viele ? 4 : 2, o = []; for (let x = 0; x <= bis; x = x < bis && x + sch > bis ? bis : x + sch) o.push({ x, y: tiefe(s.voll, l, x, karo) });
        o.sort((a, b) => a.y - b.y || a.x - b.x); const gut = [o[0]]; for (const c of o) if (gut.length < (i ? 4 : 2) && gut.every((g) => Math.abs(g.x - c.x) > (i ? 8 : 2))) gut.push(c); if (!i) gut.push(o.reduce((a, c) => (c.x > a.x ? c : a)));
        for (const c of gut) { const voll = s.voll.map((q) => [...q]); setze(voll, l, c.x, c.y); const ende = Math.max(s.ende, c.y + l.h); neu.push({ voll, ende, platz: [...s.platz, { t, L: l, ...c }], offen: s.offen.filter((q) => q !== t), wert: ende + hoehe(voll) * gewicht }); }
      }
      staende = neu.sort((a, b) => a.wert - b.wert).slice(0, viele ? 24 : 40);
    } return staende; };
    let staende = suche(beine, W, 0.4);
    if (beine.length > 2) { // einfache Lage: nie schlechter als doppelt gelegt, also auch diese Lösung samt Spiegelbild versuchen
      staende.push(...suche(beine, W, 0.12)); const rechts = beine.filter((t) => t.spiegel); if (rechts.every((t) => L(t, false).w <= W / 2 - 0.5)) for (const s of suche(rechts, W / 2 - 0.5, 0.4).slice(0, 6)) { const voll = leer(W), platz = []; for (const q of s.platz) { const l = L(beine.find((t) => t.name === q.t.name && !t.spiegel), q.L.kopf), x = Math.floor((W - l.w) / RASTER + 1e-6) - q.x; platz.push(q, { t: beine.find((t) => t.name === q.t.name && !t.spiegel), L: l, x, y: q.y }); setze(voll, q.L, q.x, q.y); setze(voll, l, x, q.y); } staende.push({ voll, ende: s.ende, platz }); }
    }
    staende.sort((a, b) => a.ende - b.ende); staende = staende.slice(0, 10); let best = null;
    // Kleinteile in die Lücken
    for (const s of staende) { let ende = s.ende; const platz = [...s.platz]; for (const t of klein) { let b = null; for (const k of kopf) { const c = beste(s.voll, W, L(t, k), 0, ende, 1); if (!b || c.e < b.e - 1e-6 || (Math.abs(c.e - b.e) < 1e-6 && c.y < b.y - 1e-6)) b = c; } setze(s.voll, b.L, b.x, b.y); ende = b.e; platz.push({ t, ...b }); } if (!best || ende < best.ende) best = { ende, platz }; }
    return best;
  }

  let merk = new Map();
  // Liefert { W, laenge, kaufen, platz: [{ name, nr, u, x, y, lagen, unten }], nutzung } oder null, wenn der Stoff zu schmal ist
  function rechne(R, wahl = {}, art = 'Oberstoff') {
    const z = { ...ZUSCHNITT, ...wahl }, key = JSON.stringify([R.m, R.modell, R.zu, z.breite, z.lage, z.strich, z.karo, art]); let r = merk.get(key);
    if (r === undefined) {
      const doppelt = z.lage === 'doppelt', W = doppelt ? z.breite / 2 - WEBKANTE - 0.5 : z.breite - 2 * WEBKANTE, liste = teile(R, art), alle = []; let nr = 0;
      liste.forEach((t, i) => { const n = doppelt ? Math.ceil(t.zahl / 2) : t.zahl; for (let j = 0; j < n; j++) alle.push({ ...t, nr: nr++, id: i + 1, lagen: doppelt ? (t.zahl === 1 ? 1 : 2) : 1, spiegel: doppelt || j % 2 === 1 }); });
      const wege = [z, ...(z.karo || doppelt ? [] : [{ ...z, karo: 7 }])].map((q) => packe(alle, W, q)).filter(Boolean), p = wege.sort((a, b) => a.ende - b.ende)[0], rand = doppelt ? 0.5 : WEBKANTE;
      if (p) { const laenge = p.ende + 2, stoff = laenge * (doppelt ? 2 : 1) * (doppelt ? z.breite / 2 : z.breite); r = { W: doppelt ? z.breite / 2 : z.breite, doppelt, laenge, nutzung: liste.reduce((s, t) => s + flaeche(t.u) * t.zahl, 0) / stoff, liste: liste.map((t, i) => ({ id: i + 1, name: t.name, zahl: t.zahl, einzeln: doppelt && t.zahl === 1 })), platz: p.platz.map(({ t, L, x, y }) => ({ name: t.name, id: t.id, bein: !!t.bein, u: L.u.map((q) => [q[0] + x * RASTER + rand, q[1] + y + 1]), lagen: t.lagen, unten: t.spiegel, kopf: L.kopf, mitte: [x * RASTER + rand + L.w / 2, y + 1 + L.h / 2], fest: L.fest === null ? null : L.fest + y + 1 })) }; } else r = null;
      if (merk.size > 24) merk = new Map(); merk.set(key, r);
    }
    return r && { ...r, kaufen: Math.ceil(r.laenge * (1 + z.einlauf / 100) / 5 - 1e-6) * 5 };
  }
  // Zeichnet den Legeplan. Die Teile werden nacheinander aufgelegt.
  SZENEN.legeplan = { bau: true, box: null, flach: true, d: 9, m: (b, P, t, { R }) => {
    const z = SZENEN.legeplan.wahl || ZUSCHNITT, r = rechne(R, z); if (!r) { b.sicht(0, 0, 100, 60); b.tisch(); b.wort('Stoff zu schmal für deine Maße', 50, 30); return; }
    const W = r.W, F = r.laenge, eck = Werkbank.eck, c = (x) => String(Math.round(x)); b.sicht(-13, -7, W + 20, F + 11); b.tisch(); const art = r.doppelt ? 'links' : 'ober'; b.stoff(eck(0, 0, W, F), art, { h: 1 });
    if (z.karo) for (let y = 1; y < F; y += z.karo) b.linie([[0, y], [W, y]], { f: '#fff', w: 1.2, a: 0.45 }); if (z.strich) for (const x of [W * 0.2, W * 0.5, W * 0.8]) b.pfeil([x, F * 0.35], [x, F * 0.35 + 14], { f: '#fff' });
    b.flaeche(eck(W - 1.2, 0, 1.2, F), '#fff', 0.45); if (!r.doppelt) b.flaeche(eck(0, 0, 1.2, F), '#fff', 0.45);
    const n = r.platz.length, je = 7.4 / n; r.platz.forEach((q, i) => { const a = P(0.4 + i * je, 0.4 + i * je + Math.max(0.5, je * 1.4)); if (a <= 0) return; b.mit({ a, y: (1 - a) * -9 }, () => { b.stoff(q.u, q.unten ? '#E6E0CF' : 'papier', { h: 0.6 }); b.bleistift([...q.u, q.u[0]], 1, { w: 1.5 }); if (q.bein) b.linie([[q.mitte[0], q.mitte[1] - 16], [q.mitte[0], q.mitte[1] - 5]], { w: 1.4 }); }); b.wort(q.bein ? q.name : String(q.id), ...q.mitte, { a, gross: q.bein ? 13 : 12 }); });
    b.mass([-6, 0], [-6, F], c(F) + ' cm'); b.wort(r.doppelt ? 'Bruch' : 'Webkante', r.doppelt ? 6 : 10, -3.4, { gross: 12 }); b.wort('Webkante', W - 10, -3.4, { gross: 12 });
  } };
  const meter = (l) => (l / 100).toFixed(2).replace('.', ',') + ' m';
  // Für die Einkaufsliste
  const text = (R, wahl = {}) => { const z = { ...ZUSCHNITT, ...wahl }, r = rechne(R, z); return `Oberstoff, ${meter(z.breite)} breit: ` + (r ? `<strong>${meter(r.kaufen)}</strong> laut Legeplan mit deinen Maßen.` : '<strong>zu schmal für deine Maße.</strong> Stell bei „Zuschnitt“ eine andere Breite ein.'); };
  return { ZUSCHNITT, vorgabe, GRENZEN, rechne, meter, text };
})();
