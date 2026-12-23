// Hosengrundschnitt nach Maß. Alle Angaben in cm.
// x = 0 ist der Hosenbruch, die Seitennaht liegt bei +x, die Mitte bei -x. y = 0 ist die Taille, y wächst zum Saum.
const Schnitt = (function () {
  'use strict';
  const FORMEN = {
    schmal: { name: 'Schmal', saum: 34, knie: 2.6 },
    gerade: { name: 'Gerade', saum: 44, knie: 1.3 },
    weit: { name: 'Marlene', saum: 60, knie: 0 },
  };
  const STANDARD = { taille: 76, huefte: 102, hueftTiefe: 21, sitz: 28, laenge: 104, schritt: 0, form: 'gerade' };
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

  function rechne(mass) {
    const m = { ...STANDARD, ...mass }, f = FORMEN[m.form] || FORMEN.gerade, H = m.huefte, T = m.taille;
    const A = H / 12 + 1.5, sp = H / 16 + 0.5, yH = m.hueftTiefe, yS = m.sitz + 1, yL = m.laenge, yK = yS + (yL - yS) / 2 - 5, diff = H - T;
    const abnV = diff >= 32 ? 2.5 : diff >= 20 ? 2 : diff >= 12 ? 1 : 0, abnH = diff >= 32 ? 2.5 : diff >= 20 ? 2 : diff >= 14 ? 1.5 : diff >= 8 ? 1 : 0;
    const saum = f.saum / 4 - 0.5, knie = saum + f.knie;

    // Vorderhose
    const v = {
      mitteO: [-A + 1, 0], mitteH: [-A, yH], ecke: [-A, yS], spitze: [-A - sp, yS],
      seiteO: [-A + 1 + T / 4 + 0.25 + abnV, 0], seiteH: [-A + H / 4 + 0.5, yH], seiteS: [-A + H / 4 + 0.5, yS],
      kniI: [-knie, yK], kniA: [knie, yK], sauI: [-saum, yL], sauA: [saum, yL],
    };
    // Hinterhose, auf der Vorderhose aufgebaut
    const xb = -A + A / 4, zug = 2, b = T / 4 + 0.25 + 2 * abnH;
    const h = {
      mitteO: [xb + 2, -zug], mitteK: [xb, yS / 2], ecke: [xb, yS], spitze: [v.spitze[0] - sp / 2 - 0.5, yS + 0.5],
      seiteH: [xb + H / 4 + 1.5, yH], seiteS: [xb + H / 4 + 1.2, yS], kniI: [-knie - 1, yK], kniA: [knie + 1, yK], sauI: [-saum - 1, yL], sauA: [saum + 1, yL],
    };
    h.seiteO = [h.mitteO[0] + Math.sqrt(b * b - zug * zug), 0];

    const seite = (p) => kette(
      bez3(p.seiteO, [p.seiteO[0] + (p.seiteH[0] - p.seiteO[0]) * 0.55, yH * 0.33], [p.seiteH[0], yH * 0.66], p.seiteH, 14),
      bez3(p.seiteH, [p.seiteH[0] + 0.1, yH + (yS - yH) * 1.4], [p.kniA[0] + (p.seiteS[0] - p.kniA[0]) * 0.28, yK - (yK - yS) * 0.42], p.kniA, 24), gerade(p.kniA, p.sauA, 10));
    const innen = (p, tief) => {
      const mi = [(p.spitze[0] + p.kniI[0]) / 2 + tief * 2, (p.spitze[1] + p.kniI[1]) / 2 - 2];
      return kette(bez2(p.spitze, mi, p.kniI, 20), gerade(p.kniI, p.sauI, 10));
    };
    const teil = (p, tief, mitte) => ({ p, taille: gerade(p.mitteO, p.seiteO, 8), seite: seite(p), saum: gerade(p.sauA, p.sauI, 4), innen: innen(p, tief), mitte });
    const vorn = teil(v, 0.75, kette(gerade(v.mitteO, v.mitteH, 6), bogen(v.mitteH, v.ecke, v.spitze, 3, innen(v, 0.75))));
    // Die hintere Spitze so weit senken, dass die Innenbeinnaht bis zum Knie 8 mm kürzer wird. Das holt man beim Dressieren heraus.
    const zielI = laenge(vorn.innen.slice(0, 21)) - 0.8;
    for (let i = 0; i < 12; i++) h.spitze[1] += laenge(innen(h, 1.4).slice(0, 21)) - zielI;
    const hinten = teil(h, 1.4, kette(gerade(h.mitteO, h.mitteK, 6), bogen(h.mitteK, h.ecke, h.spitze, 4.5, innen(h, 1.4))));
    // Umriss im Uhrzeigersinn: Taille, Seite, Saum, Innenbein (aufwärts), Mitte (aufwärts)
    for (const t of [vorn, hinten]) t.umriss = kette(t.taille, t.seite, t.saum, [...t.innen].reverse(), [...t.mitte].reverse()).slice(0, -1);

    // Abnäher: Mitte auf der Taillenlinie, Inhalt, Länge
    vorn.abnaeher = abnV ? [{ m: [0, 0], w: abnV, l: 10 }] : [];
    const d = [h.seiteO[0] - h.mitteO[0], h.seiteO[1] - h.mitteO[1]], n = Math.hypot(...d), r = [-d[1] / n, d[0] / n];
    hinten.abnaeher = (abnH ? [[1 / 3, 12], [2 / 3, 10]] : []).map(([t, l]) => ({ m: [h.mitteO[0] + d[0] * t, h.mitteO[1] + d[1] * t], w: abnH, l, r, q: [d[0] / n, d[1] / n] }));
    vorn.abnaeher.forEach((a) => { a.r = [0, 1]; a.q = [1, 0]; });

    const bisKnie = (t) => laenge(t.innen.slice(0, 21));
    return {
      m, f, A, sp, xb, yH, yS, yK, yL, knie, saum, abnV, abnH, vorn, hinten, tiefer: h.spitze[1] - yS,
      werte: { schrittnaht: laenge(vorn.mitte) + laenge(hinten.mitte), innenV: bisKnie(vorn), innenH: bisKnie(hinten), seiteV: laenge(vorn.seite), seiteH: laenge(hinten.seite), hueftweite: 2 * (H / 4 + 0.5 + H / 4 + 1.5), bundweite: T } /* die Hose ist oben 1 cm weiter und wird eingehalten */,
    };
  }

  // Nahtzugaben: jede Kante für sich versetzen und an den Ecken verlängern
  function zugabe(teil, z) {
    const kanten = [[teil.taille, z.taille], [teil.seite, z.seite], [teil.saum, z.saum], [[...teil.innen].reverse(), z.innen], [[...teil.mitte].reverse(), z.mitte]];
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
    vs.forEach((k, i) => { const n = vs[(i + 1) % vs.length]; aus.push(...k.slice(1, -1)); aus.push(treff(k[k.length - 2], k[k.length - 1], n[0], n[1])); });
    return aus;
  }
  return { FORMEN, STANDARD, GRENZEN, rechne, zugabe, laenge, gerade, bez2, bez3, kette };
})();
if (typeof module !== 'undefined') module.exports = Schnitt;
