// Hosengrundschnitt nach Maß. Alle Angaben in cm.
// x = 0 ist der Hosenbruch, die Seitennaht liegt bei +x, die Mitte bei -x. y = 0 ist die Taille, y wächst zum Saum.
const Schnitt = (function () {
  'use strict';
  const FORMEN = {
    schmal: { name: 'Schmal', saum: 34, knie: 2.6 },
    gerade: { name: 'Gerade', saum: 44, knie: 1.3 },
    weit: { name: 'Marlene', saum: 60, knie: 0 },
  };
  const STANDARD = { taille: 76, huefte: 102, hueftTiefe: 21, sitz: 28, laenge: 104, schritt: 0, form: 'gerade', gesaess: 0, bauch: 0, spitzeV: 0, spitzeH: 0 };
  // Passform: Name, kleinster und größter Wert in cm
  const PASSFORM = { gesaess: [-3, 3], bauch: [0, 3], spitzeV: [-1, 2], spitzeH: [-1, 2.5] };
  // modell: 'stoff' klassische Stoffhose, 'bundfalte', 'jeans', 'gummi'
  const SATTEL = { mitte: 6.5, seite: 3.5, tiefer: 3 }, SCHLITZ = { stoff: 17, bundfalte: 17, jeans: 14, gummi: 0 };
  const GRENZEN = { taille: [50, 150], huefte: [70, 170], hueftTiefe: [14, 30], sitz: [20, 40], laenge: [70, 130], schritt: [0, 110] };

  const bez2 = (a, b, c, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
  const bez3 = (a, b, c, d, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map((j) => k[0] * a[j] + k[1] * b[j] + k[2] * c[j] + k[3] * d[j]); });
  const gerade = (a, b, n = 1) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
  const laenge = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  const kette = (...t) => t.reduce((a, b) => a.concat(a.length ? b.slice(1) : b), []);

  // Schrittbogen vom Punkt a (oben) zur Spitze z, der im Abstand r an der Ecke e vorbeiläuft.
  // An der Spitze steht er rechtwinklig auf der Innenbeinnaht, damit die Kurve vorn und hinten ohne Ecke durchläuft.
  function bogen(a, e, z, r, inn) {
    const w = [e[0] - r * Math.SQRT1_2, e[1] - r * Math.SQRT1_2];
    const il = Math.hypot(inn[1][0] - inn[0][0], inn[1][1] - inn[0][1]), nx = (inn[1][1] - inn[0][1]) / il, ny = -(inn[1][0] - inn[0][0]) / il, weit = Math.hypot(e[0] - z[0], e[1] - z[1]);
    let best = null;
    for (let k = 0.2; k <= 1.0001; k += 0.02) {
      const p = bez3(a, [a[0] + (e[0] - a[0]) * k, a[1] + (e[1] - a[1]) * k], [z[0] + nx * weit * k * 0.8, z[1] + ny * weit * k * 0.8], z, 24);
      const d = Math.min(...p.map((q) => Math.hypot(q[0] - w[0], q[1] - w[1])));
      if (!best || d < best.d) best = { d, p };
    }
    return best.p;
  }

  // Stück eines Linienzugs ab der Länge s
  const ab = (p, s) => { for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s <= l) { const n = l ? s / l : 0; return [[p[i - 1][0] + (p[i][0] - p[i - 1][0]) * n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * n], ...p.slice(i)]; } s -= l; } return p.slice(-1); };
  const dreh = (q, m, w) => { const x = q[0] - m[0], y = q[1] - m[1]; return [m[0] + x * Math.cos(w) - y * Math.sin(w), m[1] + x * Math.sin(w) + y * Math.cos(w)]; };
  // Aufdrehen der Vorderhose für Bundfalten: oben volle Weite, am Knie null
  const oeffnung = (y, yK) => Math.pow(Math.max(0, 1 - y / yK), 1.6);

  const kuerze = (p, s) => { const rest = laenge(p) - s; return [...ab([...p].reverse(), rest)].reverse(); }; // die ersten s cm eines Linienzugs
  // Weiche Kurve durch wenige Punkte
  const rund = (p, n = 8) => { if (p.length < 3) return gerade(p[0], p[p.length - 1], 8); const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 1; k <= n; k++) { const t = k / n; o.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } return o; };

  function rechne(mass) {
    const m = { ...STANDARD, ...mass }, modell = SCHLITZ[m.modell] === undefined ? 'stoff' : m.modell, jeans = modell === 'jeans', gummi = modell === 'gummi', eV = jeans ? 0 : 0.5, eH = jeans ? 1 : 1.5, f = FORMEN[m.form] || FORMEN.gerade, H = m.huefte, T = m.taille;
    const A = H / 12 + 1.5, sp = H / 16 + 0.5, yH = m.hueftTiefe, yS = m.sitz + 1, yL = m.laenge, yK = yS + (yL - yS) / 2 - 5, diff = H - T;
    const abnV = jeans || gummi ? 0 : diff >= 32 ? 2.5 : diff >= 20 ? 2 : diff >= 12 ? 1 : 0, abnH = gummi ? 0 : (diff >= 32 ? 2.5 : diff >= 20 ? 2 : diff >= 14 ? 1.5 : diff >= 8 ? 1 : 0) * (jeans ? 0.65 : 1);
    const saum = f.saum / 4 - 0.5, knie = saum + f.knie;

    // Vorderhose
    const v = {
      mitteO: [-A + (gummi ? 0 : 1), 0], mitteH: [-A, yH], ecke: [-A, yS], spitze: [-A - sp - m.spitzeV, yS],
      seiteO: [gummi ? -A + H / 4 + eV : -A + 1 + T / 4 + 0.25 + abnV, 0], seiteH: [-A + H / 4 + eV, yH], seiteS: [-A + H / 4 + eV, yS],
      kniI: [-knie, yK], kniA: [knie, yK], sauI: [-saum, yL], sauA: [saum, yL],
    };
    // Starker Bauch: vordere Mitte höher und dafür gerade statt eingestellt, die Weite wandert von der Seite nach vorn
    if (m.bauch) { const g = gummi ? 0 : Math.min(1, m.bauch / 1.5); v.mitteO = [v.mitteO[0] - g, -m.bauch]; v.seiteO[0] -= g; }
    // Hinterhose, auf der Vorderhose aufgebaut
    const xb = -A + A / 4, zug = 2, b = T / 4 + 0.25 + 2 * abnH;
    const h = {
      mitteO: [xb + (gummi ? 1 : 2), -zug], mitteK: [xb, yS / 2], ecke: [xb, yS], spitze: [-A - sp * 1.5 - 0.5 - m.spitzeH, yS + 0.5],
      seiteH: [xb + H / 4 + eH, yH], seiteS: [xb + H / 4 + eH - 0.3, yS], kniI: [-knie - 1, yK], kniA: [knie + 1, yK], sauI: [-saum - 1, yL], sauA: [saum + 1, yL],
    };
    h.seiteO = gummi ? [h.seiteH[0], 0] : [h.mitteO[0] + Math.sqrt(b * b - zug * zug), 0];
    // Starkes oder flaches Gesäß: oberhalb der Hüftlinie um den Punkt an der Seitennaht auf- oder zudrehen
    if (m.gesaess) { const w = Math.asin(m.gesaess / (h.seiteH[0] - xb)); for (const k of ['mitteO', 'mitteK', 'seiteO']) h[k] = dreh(h[k], h.seiteH, w); }

    const seite = (p) => kette(
      bez3(p.seiteO, [p.seiteO[0] + (p.seiteH[0] - p.seiteO[0]) * 0.55, p.seiteO[1] + (yH - p.seiteO[1]) * 0.33], [p.seiteH[0], yH * 0.66], p.seiteH, 14),
      bez3(p.seiteH, [p.seiteH[0] + 0.1, yH + (yS - yH) * 1.4], [p.kniA[0] + (p.seiteS[0] - p.kniA[0]) * 0.28, yK - (yK - yS) * 0.42], p.kniA, 24), gerade(p.kniA, p.sauA, 10));
    const innen = (p, tief) => {
      const mi = [(p.spitze[0] + p.kniI[0]) / 2 + tief * 2, (p.spitze[1] + p.kniI[1]) / 2 - 2];
      return kette(bez2(p.spitze, mi, p.kniI, 20), gerade(p.kniI, p.sauI, 10));
    };
    // Taille: gerade, nur beim Bauch als flacher Bogen, der an der Mitte waagerecht beginnt
    const oben = (p) => (p === v && m.bauch ? bez2(p.mitteO, [p.mitteO[0] + (p.seiteO[0] - p.mitteO[0]) * 0.45, p.mitteO[1]], p.seiteO, 8) : gerade(p.mitteO, p.seiteO, 8));
    const teil = (p, tief, mitte) => ({ p, taille: oben(p), seite: seite(p), saum: gerade(p.sauA, p.sauI, 4), innen: innen(p, tief), mitte });
    const vorn = teil(v, 0.75, kette(gerade(v.mitteO, v.mitteH, 6), bogen(v.mitteH, v.ecke, v.spitze, 3, innen(v, 0.75))));
    // Die hintere Spitze so weit senken, dass die Innenbeinnaht bis zum Knie 8 mm kürzer wird. Das holt man beim Dressieren heraus.
    const zielI = laenge(vorn.innen.slice(0, 21)) - 0.8;
    for (let i = 0; i < 12; i++) h.spitze[1] += laenge(innen(h, 1.4).slice(0, 21)) - zielI;
    // Beide Seitennähte genau gleich lang machen, die Taillenbreite bleibt dabei erhalten
    const breit = Math.hypot(h.seiteO[0] - h.mitteO[0], h.seiteO[1] - h.mitteO[1]);
    for (let i = 0; i < 12; i++) { h.seiteO[1] += laenge(seite(h)) - laenge(seite(v)); h.seiteO[0] = h.mitteO[0] + Math.sqrt(breit * breit - (h.seiteO[1] - h.mitteO[1]) ** 2); }
    const hinten = teil(h, 1.4, kette(gerade(h.mitteO, h.mitteK, 6), bogen(h.mitteK, h.ecke, h.spitze, 4.5, innen(h, 1.4))));
    // Bundfalten: die Seite der Vorderhose vom Knie an aufdrehen. Der Abnäher entfällt, sein Inhalt steckt in den Falten.
    if (modell === 'bundfalte') {
      const zu = v.seiteO[0] - abnV, d2 = (zu - 4) / 2, zwei = d2 >= 2.4, inhalt = zwei ? [5, 3] : [6], f0 = inhalt.reduce((a, c) => a + c, 0) - abnV, weiter = (q) => [q[0] + f0 * oeffnung(q[1], yK), q[1]];
      vorn.seite = vorn.seite.map(weiter); const mehr = laenge(vorn.seite) - laenge(hinten.seite); if (mehr > 0) vorn.seite = ab(vorn.seite, mehr);
      v.seiteH = weiter(v.seiteH); v.seiteS = weiter(v.seiteS); v.seiteO = vorn.seite[0];
      vorn.taille = kette(vorn.taille.filter((q) => q[0] < -0.5), [[0, 0], [0, 0]], bez2([0, 0], [v.seiteO[0] * 0.6, 0], v.seiteO, 8)); vorn.taille = vorn.taille.filter((q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 0.01);
      vorn.falten = zwei ? [{ a: 0, b: 5 }, { a: 5 + d2, b: 8 + d2 }] : [{ a: 0, b: 6 }]; vorn.auf = f0;
    }
    // Jeans: Taille tiefer setzen, hinten den Sattel abtrennen
    let sattel = null;
    const hoehe = (t, k, s, e) => { t.mitte = ab(t.mitte, s); t.seite = ab(t.seite, e); t.p.mitteO = t.mitte[0]; t.p.seiteO = t.seite[0]; t.taille = k ? k(t.mitte[0], t.seite[0]) : gerade(t.mitte[0], t.seite[0], 8); };
    const grund = { vorn: vorn.taille, hinten: hinten.taille };
    if (jeans) {
      const bo = (a, z) => bez2(a, [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2 + 0.35], z, 8);
      hoehe(vorn, bo, SATTEL.tiefer, SATTEL.tiefer); hoehe(hinten, null, SATTEL.tiefer, SATTEL.tiefer);
      const o = [h.mitteO, h.seiteO], mi = hinten.mitte, se = hinten.seite;
      hoehe(hinten, null, SATTEL.mitte, SATTEL.seite); const u = [h.mitteO, h.seiteO], punkt = (a, z, n) => [a[0] + (z[0] - a[0]) * n, a[1] + (z[1] - a[1]) * n];
      // Abnäher enden genau auf der Sattelnaht und werden beim Zusammenlegen des Sattels geschlossen
      const w = abnH * 0.75, l = Math.hypot(o[1][0] - o[0][0], o[1][1] - o[0][1]), ds = abnH ? [1 / 3, 2 / 3] : [], qx = [(o[1][0] - o[0][0]) / l, (o[1][1] - o[0][1]) / l];
      const keile = ds.map((n) => { const c = punkt(...o, n), s = punkt(...u, n); return { spitze: s, li: [c[0] - qx[0] * w / 2, c[1] - qx[1] * w / 2], re: [c[0] + qx[0] * w / 2, c[1] + qx[1] * w / 2] }; });
      const kM = kuerze(mi, SATTEL.mitte), kS = kuerze(se, SATTEL.seite), stuecke = []; for (let i = 0; i <= keile.length; i++) stuecke.push([...(i ? [keile[i - 1].spitze, keile[i - 1].re] : [u[0], ...[...kM].reverse().slice(1)]), ...(i < keile.length ? [keile[i].li, keile[i].spitze] : [o[1], ...kS.slice(1)])]);
      const zu = (n) => { let fn = (q) => q; return stuecke.map((s, i) => { if (i) { const k = keile[i - 1], c = k.spitze, win = Math.atan2(k.li[1] - c[1], k.li[0] - c[0]) - Math.atan2(k.re[1] - c[1], k.re[0] - c[0]), vor = fn; fn = (q) => vor(dreh(q, c, win * n)); } return s.map(fn); }); };
      const g = zu(1), g0 = g[0], gn = g[g.length - 1], unten = [g0[0], ...keile.map((_, i) => g[i + 1][0]), gn[gn.length - 1]], obenP = [g0[kM.length - 1], ...keile.map((_, i) => g[i + 1][1]), gn[gn.length - kS.length]];
      sattel = { flach: [...[...kM].reverse(), ...kS], stuecke, keile, zu, oben: rund(obenP), unten: rund(unten), mitte: g0.slice(0, kM.length).reverse(), seite: gn.slice(-kS.length) };
    }
    // Umriss im Uhrzeigersinn: Taille, Seite, Saum, Innenbein (aufwärts), Mitte (aufwärts)
    for (const t of [vorn, hinten]) t.umriss = kette(t.taille, t.seite, t.saum, [...t.innen].reverse(), [...t.mitte].reverse()).slice(0, -1);

    // Abnäher: Mitte auf der Taillenlinie, Inhalt, Länge
    vorn.abnaeher = abnV && !vorn.falten ? [{ m: [0, 0], w: abnV, l: 10 }] : [];
    const d = [h.seiteO[0] - h.mitteO[0], h.seiteO[1] - h.mitteO[1]], n = Math.hypot(...d), r = [-d[1] / n, d[0] / n];
    hinten.abnaeher = (abnH && !jeans ? [[1 / 3, 12], [2 / 3, 10]] : []).map(([t, l]) => ({ m: [h.mitteO[0] + d[0] * t, h.mitteO[1] + d[1] * t], w: abnH, l, r, q: [d[0] / n, d[1] / n] }));
    vorn.abnaeher.forEach((a) => { a.r = [0, 1]; a.q = [1, 0]; });

    const weite = (t) => laenge(t.taille) - (t.falten || []).reduce((s, q) => s + q.b - q.a, 0) - t.abnaeher.reduce((s, q) => s + q.w, 0), obenrum = 2 * (weite(vorn) + (jeans ? laenge(sattel.oben) : weite(hinten)));
    const bisKnie = (t) => laenge(t.innen.slice(0, 21));
    return {
      m, modell, f, sattel, grund, schlitz: SCHLITZ[modell], A, sp, xb, yH, yS, yK, yL, knie, saum, abnV, abnH, vorn, hinten, tiefer: h.spitze[1] - yS,
      werte: { schrittnaht: laenge(vorn.mitte) + laenge(hinten.mitte) + (jeans ? laenge(sattel.mitte) : 0), zurTaille: jeans ? 2 * SATTEL.tiefer : 0, innenV: bisKnie(vorn), innenH: bisKnie(hinten), seiteV: laenge(vorn.seite), seiteH: laenge(hinten.seite), hueftweite: H + 2 * (eV + eH) + 2 * (vorn.auf ? vorn.auf * oeffnung(yH, yK) : 0), oben: obenrum, bundweite: jeans ? obenrum - 1 : gummi ? obenrum : T, gummi: Math.round(T * 0.9) } /* die Hose ist oben 1 cm weiter und wird eingehalten */,
    };
  }

  // Nahtzugaben: jede Kante für sich versetzen und an den Ecken verlängern
  const zugabe = (teil, z) => rand([[teil.taille, z.taille], [teil.seite, z.seite], [teil.saum, z.saum], [[...teil.innen].reverse(), z.innen], [[...teil.mitte].reverse(), z.mitte]]);
  // kanten: [[Punkte, Zugabe], …] rundherum im Uhrzeigersinn
  function rand(kanten) {
    const vs = kanten.map(([k, w]) => {
      const g = laenge(k); let s = 0;
      return k.map((p, i) => {
        if (i) s += Math.hypot(p[0] - k[i - 1][0], p[1] - k[i - 1][1]);
        const a = k[Math.max(0, i - 1)], b = k[Math.min(k.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = typeof w === 'function' ? w(s / g) : w;
        return [p[0] + (b[1] - a[1]) / l * d, p[1] - (b[0] - a[0]) / l * d];
      });
    });
    const treff = (a, b, c, d) => { const n = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]); if (Math.abs(n) < 1e-6) return b; const q = a[0] * b[1] - a[1] * b[0], w = c[0] * d[1] - c[1] * d[0]; return [(q * (c[0] - d[0]) - (a[0] - b[0]) * w) / n, (q * (c[1] - d[1]) - (a[1] - b[1]) * w) / n]; };
    const aus = [];
    vs.forEach((k, i) => { const n = vs[(i + 1) % vs.length]; aus.push(...k.slice(1, -1)); const a = k[k.length - 2], b = k[k.length - 1], q = treff(a, b, n[0], n[1]);
      // Laufen zwei Kanten fast geradeaus weiter, gibt es keinen brauchbaren Schnittpunkt: dann beide Enden verbinden
      const flach = Math.abs((b[0] - a[0]) * (n[1][1] - n[0][1]) - (b[1] - a[1]) * (n[1][0] - n[0][0])) < 0.35 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(n[1][0] - n[0][0], n[1][1] - n[0][1]); if (flach) aus.push(b, n[0]); else aus.push(q); });
    return aus;
  }
  return { FORMEN, STANDARD, GRENZEN, PASSFORM, SATTEL, rechne, zugabe, rand, oeffnung, ab, kuerze, rund, dreh, laenge, gerade, bez2, bez3, kette };
})();
if (typeof module !== 'undefined') module.exports = Schnitt;
