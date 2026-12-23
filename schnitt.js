// Hosengrundschnitt nach Maß. Alle Angaben in cm.
// x = 0 ist der Hosenbruch, die Seitennaht liegt bei +x, die Mitte bei -x. y = 0 ist die Taille, y wächst zum Saum.
const bauSchnitt = function () {
  'use strict';
  // saum: Saumweite, knie: so viel ist ein Viertel am Knie weiter als am Saum, luft: so viel weiter als das Knie muss die Hose dort mindestens sein
  const FORMEN = {
    schmal: { name: 'Schmal', saum: 34, knie: 2.6, luft: 6.4 },
    gerade: { name: 'Gerade', saum: 44, knie: 1.3, luft: 8.5 },
    karotte: { name: 'Karotte', saum: 36, knie: 3.8, luft: 8.5 },
    ausgestellt: { name: 'Ausgestellt', saum: 52, knie: -1.9, luft: 6.4, weich: 0.2 },
    weit: { name: 'Marlene', saum: 60, knie: 0, luft: 12 },
  };
  // Baukasten für die klassische Stoffhose. tiefer: so viele cm unter der Taille endet die Hose, darauf sitzt der Bund. hinten: so viel höher bleibt die hintere Mitte, damit die Hose im Sitzen deckt. kurz: cm weniger Länge.
  const LEIB = { hoch: { name: 'Taille', tiefer: 0 }, mittel: { name: 'Mittel', tiefer: 4, hinten: 0.5 }, tief: { name: 'Hüftig', tiefer: 7, hinten: 1 } }, BUND = { gerade: { name: 'Gerader Bund' }, form: { name: 'Formbund' } }, LAENGE = { lang: { name: 'Lang', kurz: 0 }, sieben: { name: '7/8', kurz: 10 } };
  // Baukasten für die Jeans, eigene Werte im Maßsatz (jform, jleib, jbund, jlang, dehnung). schwung: so weit rückt das Knie beim Barrel nach außen. eng: so viel cm weniger Hüftweite bei Stretch, bund: Anteil der Körperweite für den Bund.
  const JEANS = {
    jform: { straight: { name: 'Straight', saum: 42, knie: 0.9, luft: 6.4 }, wide: { name: 'Wide Leg', saum: 58, knie: -0.5, luft: 12 }, barrel: { name: 'Barrel', saum: 40, knie: 4, luft: 10, schwung: 2.5, weich: 0.42 }, bootcut: { name: 'Bootcut', saum: 48, knie: -0.9, luft: 6.4, weich: 0.2 }, slim: { name: 'Slim', saum: 34, knie: 2.1, luft: 4.5 } },
    jleib: { hoch: { name: 'Hoch', tiefer: 3 }, mittel: { name: 'Mittel', tiefer: 6, hinten: 0.5 }, tief: { name: 'Tief', tiefer: 9, hinten: 1 } }, jbund: BUND, jlang: LAENGE,
    dehnung: { fest: { name: 'Fester Denim', eng: 0, bund: 1 }, stretch: { name: 'Stretch', eng: 3, bund: 0.975 } },
  };
  const BAU = { jleib: 'hoch', jbund: 'gerade', jlang: 'lang', dehnung: 'fest',  leib: 'hoch', bund: 'gerade', lang: 'lang' }, BUNDHOEHE = 4;
  const STANDARD = { ...BAU,  taille: 76, huefte: 102, hueftTiefe: 21, sitz: 28, laenge: 104, schritt: 0, form: 'gerade', jform: 'straight', jbundmass: 0, gesaess: 0, bauch: 0, spitzeV: 0, spitzeH: 0, ruecken: 0, hueftbogen: 0, beine: 0, bundmass: 0, knieUmfang: 0, wadeUmfang: 0 };
  // Passform: Name, kleinster und größter Wert in cm. ruecken: hintere Mitte oben tiefer (Hohlkreuz) oder höher, hueftbogen: Seitennaht über der Hüftlinie runder oder flacher, beine: Saum nach außen (X-Beine) oder innen (O-Beine)
  const PASSFORM = { gesaess: [-3, 3], bauch: [0, 3], spitzeV: [-1, 2], spitzeH: [-1, 2.5], ruecken: [-1, 2], hueftbogen: [-1, 1.5], beine: [-2, 2] };
  // Name, Erklärung, Wort für mehr und weniger, betroffenes Teil
  const PASSNAMEN = {
    gesaess: ['Gesäß', 'Hinterhose an der Hüftlinie auf- oder zudrehen', 'stark', 'flach', 'hinten'], ruecken: ['Hintere Mitte oben', 'Beim Hohlkreuz abtragen, zur Seite auf null', 'tiefer', 'höher', 'hinten'], bauch: ['Bauch', 'Vordere Mitte höher und gerade', 'stark', '', 'vorn'],
    hueftbogen: ['Hüftbogen', 'Seitennaht über der Hüftlinie, je Kante', 'runder', 'flacher', 'hinten'], spitzeV: ['Schrittspitze vorn', 'Länger, wenn Falten nach vorn ziehen', 'länger', 'kürzer', 'vorn'], spitzeH: ['Schrittspitze hinten', 'Länger, wenn Falten nach hinten ziehen', 'länger', 'kürzer', 'hinten'],
    beine: ['Beinachse', 'Ab dem Knie schwenken, für X- und O-Beine', 'nach außen', 'nach innen', 'vorn'],
  };
  const passwert = (k, v) => (v ? `${PASSNAMEN[k][v > 0 ? 2 : 3]}, ${String(Math.abs(v)).replace('.', ',')}\u00a0cm` : 'normal');
  // modell: 'stoff' klassische Stoffhose, 'bundfalte', 'jeans', 'gummi'
  const SATTEL = { mitte: 6.5, seite: 3.5 }, SCHLITZ = { stoff: 17, bundfalte: 17, jeans: 17, gummi: 0 };
  const GRENZEN = { taille: [50, 150], huefte: [70, 170], hueftTiefe: [14, 30], sitz: [20, 40], laenge: [70, 130], schritt: [0, 110] };

  // Beinumfänge, aus der Hüfte geschätzt: Knie und Wade wachsen viel langsamer als die Hüfte
  const beinMass = (H) => ({ schenkel: 58 + 0.58 * (H - 102), knie: 38 + 0.24 * (H - 102), wade: 36.5 + 0.24 * (H - 102) });
  // Kräftige Beine: Knie- und Saumweite in cm, die die Beinform zusätzlich braucht. Der Saum wächst wie in Größentabellen etwa 0,7 mal so viel wie das Knie, mehr nur, wenn sonst die Wade zu wenig Luft hat (sie liegt gut ein Drittel des Wegs vom Knie zum Saum).
  function beinZugabe(m, f) {
    const g = beinMass(m.huefte), K = f.saum + 4 * f.knie, k = Math.max(0, (m.knieUmfang || g.knie) + f.luft - K), wo = 0.386, wade = K + k + (f.saum - K - k) * wo;
    return { knie: k, saum: Math.max(0.7 * k, ((m.wadeUmfang || g.wade) + 3.6 - wade) / wo, 0) };
  }

  const bez2 = (a, b, c, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
  const bez3 = (a, b, c, d, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map((j) => k[0] * a[j] + k[1] * b[j] + k[2] * c[j] + k[3] * d[j]); });
  const gerade = (a, b, n = 1) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
  const laenge = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  const klemm01 = (x) => Math.min(1, Math.max(0, x)), sanft = (x) => x * x * (3 - 2 * x);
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

  // Schnittpunkt der Abnäherlinie (ab m in Richtung r) mit einem Linienzug
  const treffer = (m, r, p) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], d = [p[i][0] - a[0], p[i][1] - a[1]], n = r[0] * d[1] - r[1] * d[0]; if (Math.abs(n) < 1e-9) continue; const s = ((a[0] - m[0]) * d[1] - (a[1] - m[1]) * d[0]) / n, u = ((a[0] - m[0]) * r[1] - (a[1] - m[1]) * r[0]) / n; if (u >= -1e-9 && u <= 1 + 1e-9) return s; } return 0; };
  // Weiche Kurve, die an beiden Enden die Richtung des Linienzugs behält
  const glatt = (p) => { if (p.length < 3) return gerade(p[0], p[p.length - 1], 8); const o = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const a = o[o.length - 1], b = i === p.length - 2 ? p[i + 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; o.push(...bez2(a, p[i], b, 10).slice(1)); } return o; };
  // Geschätzter Umfang d cm unter der Taille: der Körper wird erst langsam, dann schnell weiter. Ein gemessener Umfang auf Bundhöhe (m.bundmass) geht vor.
  const VERLAUF = [[0, 0], [0.143, 0.13], [0.19, 0.21], [0.222, 0.27], [0.333, 0.48], [0.39, 0.58], [0.5, 0.7], [0.75, 0.92], [1, 1]], anteil = (d, yH) => { const x = Math.min(1, d / yH), i = Math.max(1, VERLAUF.findIndex((q) => q[0] >= x)), [a, b] = [VERLAUF[i - 1], VERLAUF[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  const woelbung = (n) => (n <= 0 || n >= 1 ? 0 : Math.sin(Math.PI * n) ** 2); // Hüftbogen zwischen Taille (0) und Hüftlinie (1)
  function umfang(m, d, t = (LEIB[m.leib] || LEIB.hoch).tiefer, bm = m.bundmass) { const s = anteil(d, m.hueftTiefe); return bm && t ? m.taille + (bm - m.taille) * s / anteil(t, m.hueftTiefe) : m.taille + (m.huefte - m.taille) * s + 4 * m.hueftbogen * woelbung(d / m.hueftTiefe); }

  // Der Streifen, den ein Hosenteil zwischen d - 4 und d cm unter der Taille verliert, mit seinen Abnähern
  function streifen(T, d, bauch, vorn, mehr = 0) { // mehr: so viel höher bleibt die hintere Mitte stehen
    const mi = T.mitte, se = T.seite, hoeher = (s) => ab([[mi[0][0] + (mi[0][0] - mi[1][0]) * 9, mi[0][1] + (mi[0][1] - mi[1][1]) * 9], ...mi], laenge([mi[0], mi[1]]) * 9 + s - mehr), auf = (s) => { if (!s && !mehr) return T.taille; const a = hoeher(s)[0], z = ab(se, s)[0]; return !vorn ? gerade(a, z, 8) : bauch ? bez2(a, [a[0] + (z[0] - a[0]) * 0.45, a[1]], z, 8) : bez2(a, [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2 + 0.35], z, 8); };
    const oben = auf(d - BUNDHOEHE), unten = auf(d), rest = (a, l) => { const s = treffer(a.m, a.r, l), n = Math.max(0, 1 - s / a.l), c = [a.m[0] + a.r[0] * s, a.m[1] + a.r[1] * s]; return { m: c, w: a.w * n, l: a.l * n, li: [c[0] - a.q[0] * a.w * n / 2, c[1] - a.q[1] * a.w * n / 2], re: [c[0] + a.q[0] * a.w * n / 2, c[1] + a.q[1] * a.w * n / 2] }; };
    // Abnäher zulegen, indem jedes Stück um die Abnäherspitze gedreht wird, danach die Kanten glätten
    const keile = T.abnaeher.map((a) => ({ a, sp: [a.m[0] + a.r[0] * a.l, a.m[1] + a.r[1] * a.l], o: rest(a, oben), u: rest(a, unten) }));
    let dr = (q) => q; const eO = [oben[0]], eU = [unten[0]]; for (const k of keile) { eO.push(dr(k.o.li)); eU.push(dr(k.u.li)); const w = Math.atan2(k.o.li[1] - k.sp[1], k.o.li[0] - k.sp[0]) - Math.atan2(k.o.re[1] - k.sp[1], k.o.re[0] - k.sp[0]), vor = dr; dr = (q) => vor(dreh(q, k.sp, w)); }
    eO.push(dr(oben[oben.length - 1])); eU.push(dr(unten[unten.length - 1])); return { T, d, hoeher, unten, keile, eO, eU, lO: laenge(glatt(eO)), lU: laenge(unten) - keile.reduce((s, k) => s + k.u.w, 0) };
  }
  // Hose wirklich kürzen. weg, wegO: so viel ist ein Teil unten und oben am Streifen weiter als der Körper, das geht an der Seitennaht weg. Liefert den Formbund.
  function tieferSetzen({ T, d, hoeher, unten, keile, eO, eU }, weg, wegO) {
    const ende = (p, w) => { const a = p[p.length - 2], z = p[p.length - 1], l = Math.hypot(z[0] - a[0], z[1] - a[1]); return glatt([...p.slice(0, -1), [z[0] - (z[0] - a[0]) / l * w, z[1] - (z[1] - a[1]) / l * w]]); };
    const o = ende(eO, wegO), u = ende(eU, weg + 0.25), s0 = d - BUNDHOEHE, band = { oben: o, unten: u, mitte: kuerze(hoeher(s0), BUNDHOEHE), seite: gerade(o[o.length - 1], u[u.length - 1], 6) };
    // Kleine Reste von Abnähern lohnen das Nähen nicht: auch ihr Inhalt geht an der Seitennaht weg, zur Hüfte hin auslaufend
    const bleibt = keile.map((k) => ({ ...k.a, m: k.u.m, w: k.u.w, l: k.u.l })), gut = bleibt.filter((a) => a.w >= 0.8 && a.l >= 3.5), alles = weg + bleibt.reduce((s, a) => s + (gut.includes(a) ? 0 : a.w), 0);
    T.mitte = hoeher(d); T.seite = ab(T.seite, d); const y0 = T.seite[0][1], yH = T.p.seiteH[1], x0 = T.mitte[0][0], x1 = T.seite[0][0], schmaler = (q, n) => [q[0] - alles * n, q[1]];
    T.seite = T.seite.map((q) => (q[1] < yH ? schmaler(q, sanft((yH - q[1]) / (yH - y0)) ** 1.8) : q)); T.taille = unten.map((q) => schmaler(q, klemm01((q[0] - x0) / (x1 - x0)) ** 2)); gut.forEach((a) => { a.m = schmaler(a.m, ((a.m[0] - x0) / (x1 - x0)) ** 2); });
    T.p.mitteO = T.mitte[0]; T.p.seiteO = T.seite[0]; T.abnaeher = gut; return band;
  }

  function rechne(mass) {
    const m = { ...STANDARD, ...mass }, modell = SCHLITZ[m.modell] === undefined ? 'stoff' : m.modell, jeans = modell === 'jeans', gummi = modell === 'gummi', wahl = (k) => JEANS[k][m[k]] || JEANS[k][STANDARD[k]], denim = jeans ? wahl('dehnung') : null, jl = jeans ? wahl('jleib') : null, eV = jeans ? -denim.eng / 4 : 0.5, eH = jeans ? 1 - denim.eng / 4 : 1.5, f = jeans ? wahl('jform') : FORMEN[m.form] || FORMEN.gerade, H = m.huefte, T = m.taille;
    const A = H / 12 + 1.5, sp = H / 16 + 0.5, yH = m.hueftTiefe, yS = m.sitz + 1, bau = modell === 'stoff', yL = m.laenge - (bau ? (LAENGE[m.lang] || LAENGE.lang).kurz : jeans ? wahl('jlang').kurz : 0), yK = yS + (m.laenge - yS) / 2 - 5, diff = H - T;
    const abnV = jeans || gummi ? 0 : diff >= 32 ? 2.5 : diff >= 20 ? 2 : diff >= 12 ? 1 : 0, abnH = gummi ? 0 : (diff >= 32 ? 2.5 : diff >= 20 ? 2 : diff >= 14 ? 1.5 : diff >= 8 ? 1 : 0) * (jeans ? 0.65 : 1);
    const mehr = beinZugabe(m, f), saum = (f.saum + mehr.saum) / 4 - 0.5, knie = f.saum / 4 - 0.5 + f.knie + mehr.knie / 4;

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

    // Barrel: beide Nähte am Knie nach außen, der Saum bleibt
    if (f.schwung) for (const p of [v, h]) { p.kniI[0] += f.schwung; p.kniA[0] += f.schwung; }
    // X- und O-Beine: der Unterschenkel schwenkt vom Knie an nach außen oder innen. Der Fadenlauf bleibt.
    if (m.beine) for (const p of [v, h]) for (const k of ['sauI', 'sauA']) p[k][0] += m.beine;
    const rundung = ([x, y]) => [x + (m.hueftbogen ? m.hueftbogen * woelbung(y / yH) : 0), y];
    // Unterschenkel: gerade Linie, beim ausgestellten Bein ohne Knick aus der Richtung des Oberschenkels heraus
    const unten = (a, b, r) => { if (!f.weich) return gerade(a, b, 10); const n = (b[1] - a[1]) * f.weich / r[1]; return bez2(a, [a[0] + r[0] * n, a[1] + r[1] * n], b, 10); };
    const seite = (p) => kette(
      bez3(p.seiteO, [p.seiteO[0] + (p.seiteH[0] - p.seiteO[0]) * 0.55, p.seiteO[1] + (yH - p.seiteO[1]) * 0.33], [p.seiteH[0], yH * 0.66], p.seiteH, 14),
      bez3(p.seiteH, [p.seiteH[0] + 0.1, yH + (yS - yH) * 1.4], [p.kniA[0] + (p.seiteS[0] - p.kniA[0]) * 0.28, yK - (yK - yS) * 0.42], p.kniA, 24), unten(p.kniA, p.sauA, [p.kniA[0] - (p.kniA[0] + (p.seiteS[0] - p.kniA[0]) * 0.28), (yK - yS) * 0.42])).map(rundung);
    const innen = (p, tief) => {
      const mi = [(p.spitze[0] + p.kniI[0]) / 2 + tief * 2, (p.spitze[1] + p.kniI[1]) / 2 - 2];
      return kette(bez2(p.spitze, mi, p.kniI, 20), unten(p.kniI, p.sauI, [p.kniI[0] - mi[0], p.kniI[1] - mi[1]]));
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
    if (m.ruecken) { const l = Math.hypot(h.mitteK[0] - h.mitteO[0], h.mitteK[1] - h.mitteO[1]); h.mitteO = [0, 1].map((c) => h.mitteO[c] + (h.mitteK[c] - h.mitteO[c]) / l * m.ruecken); }
    for (let i = 0; i < 12; i++) { h.seiteO[1] += laenge(seite(h)) - laenge(seite(v)); h.seiteO[0] = h.mitteO[0] + Math.sqrt(breit * breit - (h.seiteO[1] - h.mitteO[1]) ** 2); }
    const hinten = teil(h, 1.4, kette(gerade(h.mitteO, h.mitteK, 6), bogen(h.mitteK, h.ecke, h.spitze, 4.5, innen(h, 1.4))));
    // Bundfalten: die Seite der Vorderhose vom Knie an aufdrehen. Der Abnäher entfällt, sein Inhalt steckt in den Falten.
    if (modell === 'bundfalte') {
      const zu = v.seiteO[0] - abnV, d2 = (zu - 4) / 2, zwei = d2 >= 2.4, inhalt = zwei ? [5, 3] : [6], f0 = inhalt.reduce((a, c) => a + c, 0) - abnV, weiter = (q) => [q[0] + f0 * oeffnung(q[1], yK), q[1]];
      vorn.seite = vorn.seite.map(weiter); const mehr = laenge(vorn.seite) - laenge(hinten.seite); if (mehr > 0) vorn.seite = ab(vorn.seite, mehr); else { const [a, b] = vorn.seite, l = Math.hypot(a[0] - b[0], a[1] - b[1]); vorn.seite[0] = [a[0] - (a[0] - b[0]) / l * mehr, a[1] - (a[1] - b[1]) / l * mehr]; } // beide Seitennähte genau gleich lang
      v.seiteH = weiter(v.seiteH); v.seiteS = weiter(v.seiteS); v.seiteO = vorn.seite[0];
      vorn.taille = kette(vorn.taille.filter((q) => q[0] < -0.5), [[0, 0], [0, 0]], bez2([0, 0], [v.seiteO[0] * 0.6, 0], v.seiteO, 8)); vorn.taille = vorn.taille.filter((q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 0.01);
      vorn.falten = zwei ? [{ a: 0, b: 5 }, { a: 5 + d2, b: 8 + d2 }] : [{ a: 0, b: 6 }]; vorn.auf = f0;
    }
    // Jeans: Taille tiefer setzen, hinten den Sattel abtrennen
    let sattel = null, jeansbund = null;
    const hoehe = (t, k, s, e) => { t.mitte = ab(t.mitte, s); t.seite = ab(t.seite, e); t.p.mitteO = t.mitte[0]; t.p.seiteO = t.seite[0]; t.taille = k ? k(t.mitte[0], t.seite[0]) : gerade(t.mitte[0], t.seite[0], 8); };
    const grund = { vorn: vorn.taille, hinten: hinten.taille };
    if (jeans) {
      const bo = (a, z) => bez2(a, [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2 + 0.35], z, 8);
      const tj = jl.tiefer, sM = SATTEL.mitte - (tj - 3) * 0.25, sS = SATTEL.seite - (tj - 3) / 12, w = abnH * 0.75 * (1 - (tj - 3) / 12), am = (d) => umfang(m, Math.max(0, d), tj, m.jbundmass) * denim.bund;
      hoehe(vorn, bo, tj, tj); hoehe(hinten, null, tj - (jl.hinten || 0), tj);
      // Obere Weite auf den Körper bringen: der Unterschied geht an den vier Seitennahtkanten weg und läuft zur Hüfte aus. Ein gerader Bund richtet sich nach der Weite etwas höher, sonst steht er oben ab.
      const ziel = am(m.jbund === 'form' ? tj : tj - 1), enger = () => { const zuviel = (2 * (laenge(vorn.taille) + laenge(hinten.taille) - (abnH ? 2 * w : 0)) - 1 - ziel) / 4; for (const t of [vorn, hinten]) { const y0 = t.seite[0][1]; t.seite = t.seite.map((q) => (q[1] < yH ? [q[0] - zuviel * sanft((yH - q[1]) / (yH - y0)) ** 1.4, q[1]] : q)); } };
      for (let i = 0; i < 3; i++) { enger(); const l = laenge(hinten.seite) - laenge(vorn.seite); hoehe(vorn, bo, 0, Math.max(0, -l)); hoehe(hinten, null, 0, Math.max(0, l)); }
      if (m.jbund === 'form') jeansbund = { unten: ziel, oben: am(tj - BUNDHOEHE) };
      const o = [h.mitteO, h.seiteO], mi = hinten.mitte, se = hinten.seite;
      hoehe(hinten, null, sM, sS); const u = [h.mitteO, h.seiteO], punkt = (a, z, n) => [a[0] + (z[0] - a[0]) * n, a[1] + (z[1] - a[1]) * n];
      // Abnäher enden genau auf der Sattelnaht und werden beim Zusammenlegen des Sattels geschlossen
      const l = Math.hypot(o[1][0] - o[0][0], o[1][1] - o[0][1]), ds = abnH ? [1 / 3, 2 / 3] : [], qx = [(o[1][0] - o[0][0]) / l, (o[1][1] - o[0][1]) / l];
      const keile = ds.map((n) => { const c = punkt(...o, n), s = punkt(...u, n); return { spitze: s, li: [c[0] - qx[0] * w / 2, c[1] - qx[1] * w / 2], re: [c[0] + qx[0] * w / 2, c[1] + qx[1] * w / 2] }; });
      const kM = kuerze(mi, sM), kS = kuerze(se, sS), stuecke = []; for (let i = 0; i <= keile.length; i++) stuecke.push([...(i ? [keile[i - 1].spitze, keile[i - 1].re] : [u[0], ...[...kM].reverse().slice(1)]), ...(i < keile.length ? [keile[i].li, keile[i].spitze] : [o[1], ...kS.slice(1)])]);
      const zu = (n) => { let fn = (q) => q; return stuecke.map((s, i) => { if (i) { const k = keile[i - 1], c = k.spitze, win = Math.atan2(k.li[1] - c[1], k.li[0] - c[0]) - Math.atan2(k.re[1] - c[1], k.re[0] - c[0]), vor = fn; fn = (q) => vor(dreh(q, c, win * n)); } return s.map(fn); }); };
      const g = zu(1), g0 = g[0], gn = g[g.length - 1], unten = [g0[0], ...keile.map((_, i) => g[i + 1][0]), gn[gn.length - 1]], obenP = [g0[kM.length - 1], ...keile.map((_, i) => g[i + 1][1]), gn[gn.length - kS.length]];
      sattel = { hoehe: sM, flach: [...[...kM].reverse(), ...kS], stuecke, keile, zu, oben: rund(obenP), unten: rund(unten), mitte: g0.slice(0, kM.length).reverse(), seite: gn.slice(-kS.length) };
    }
    // Abnäher: Mitte auf der Taillenlinie, Inhalt, Länge
    vorn.abnaeher = abnV && !vorn.falten ? [{ m: [0, 0], w: abnV, l: 10 }] : [];
    const d = [h.seiteO[0] - h.mitteO[0], h.seiteO[1] - h.mitteO[1]], n = Math.hypot(...d), r = [-d[1] / n, d[0] / n];
    hinten.abnaeher = (abnH && !jeans ? [[1 / 3, 12], [2 / 3, 10]] : []).map(([t, l]) => ({ m: [h.mitteO[0] + d[0] * t, h.mitteO[1] + d[1] * t], w: abnH, l, r, q: [d[0] / n, d[1] / n] }));
    vorn.abnaeher.forEach((a) => { a.r = [0, 1]; a.q = [1, 0]; });

    // Leibhöhe: Hose oben gleichmäßig kürzen. Die Abnäher werden dabei kürzer und schmaler.
    const leib = bau ? LEIB[m.leib] || LEIB.hoch : LEIB.hoch, tief = leib.tiefer, form = tief && m.bund === 'form'; let formbund = null;
    if (tief) {
      const sv = streifen(vorn, tief, m.bauch, true), sh = streifen(hinten, tief, 0, false, leib.hinten), weg = (2 * (sv.lU + sh.lU) - umfang(m, tief) - 1) / 4, wegO = (2 * (sv.lO + sh.lO) - umfang(m, tief - BUNDHOEHE)) / 4;
      formbund = { vorn: tieferSetzen(sv, weg, wegO), hinten: tieferSetzen(sh, weg, wegO) }; 
      // Beide Seitennähte wieder genau gleich lang, an der Hose und am Formbund
      const mehr = laenge(hinten.seite) - laenge(vorn.seite), T = mehr > 0 ? hinten : vorn, alt = T.seite[0]; T.seite = ab(T.seite, Math.abs(mehr)); const neu = T.seite[0], n0 = T.taille[0][0]; T.taille = T.taille.map((q) => { const n = ((q[0] - n0) / (alt[0] - n0)) ** 2; return [q[0] + (neu[0] - alt[0]) * n, q[1] + (neu[1] - alt[1]) * n]; }); T.p.seiteO = T.taille[T.taille.length - 1] = neu;
      const sl = (laenge(formbund.vorn.seite) + laenge(formbund.hinten.seite)) / 2; for (const F of [formbund.vorn, formbund.hinten]) { const o = F.seite[0], u = F.seite[F.seite.length - 1], l = laenge(F.seite), d = [(o[0] - u[0]) * (sl / l - 1), (o[1] - u[1]) * (sl / l - 1)], n = F.oben.length - 1; F.oben = F.oben.map((q, i) => [q[0] + d[0] * (i / n) ** 2, q[1] + d[1] * (i / n) ** 2]); F.seite = gerade(F.oben[n], u, 6); }
      if (!form) formbund = null;
    }

    // Umriss im Uhrzeigersinn: Taille, Seite, Saum, Innenbein (aufwärts), Mitte (aufwärts)
    for (const t of [vorn, hinten]) t.umriss = kette(t.taille, t.seite, t.saum, [...t.innen].reverse(), [...t.mitte].reverse()).slice(0, -1);

    const weite = (t) => laenge(t.taille) - (t.falten || []).reduce((s, q) => s + q.b - q.a, 0) - t.abnaeher.reduce((s, q) => s + q.w, 0), obenrum = 2 * (weite(vorn) + (jeans ? laenge(sattel.oben) : weite(hinten)));
    const bisKnie = (t) => laenge(t.innen.slice(0, 21));
    return {
      m, modell, f, sattel, jeansbund, denim, tieferJ: jeans ? jl.tiefer : 0, grund, schlitz: SCHLITZ[modell] - (jeans ? jl.tiefer : tief), leib, tiefer0: tief, formbund, A, sp, xb, yH, yS, yK, yL, knie, saum, abnV, abnH, vorn, hinten, tiefer: h.spitze[1] - yS,
      werte: { schrittnaht: laenge(vorn.mitte) + laenge(hinten.mitte) + (jeans ? laenge(sattel.mitte) : 0), zurTaille: jeans ? 2 * jl.tiefer - (jl.hinten || 0) : 2 * tief - (leib.hinten || 0), innenV: bisKnie(vorn), innenH: bisKnie(hinten), seiteV: laenge(vorn.seite), seiteH: laenge(hinten.seite), hueftweite: H + 2 * (eV + eH) + 2 * (vorn.auf ? vorn.auf * oeffnung(yH, yK) : 0), oben: obenrum, bundweite: jeans || tief ? obenrum - 1 : gummi ? obenrum : T, gummi: Math.round(T * 0.9), saumweite: 4 * saum + 2, knieweite: 4 * knie + 2, mehr }  /* die Hose ist oben 1 cm weiter und wird eingehalten */,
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
  return { JEANS, FORMEN, LEIB, BUND, LAENGE, BAU, BUNDHOEHE, STANDARD, GRENZEN, PASSFORM, PASSNAMEN, passwert, SATTEL, rechne, umfang, beinMass, beinZugabe, zugabe, rand, oeffnung, ab, kuerze, rund, dreh, laenge, gerade, bez2, bez3, kette };
};
const Schnitt = bauSchnitt();
if (typeof module !== 'undefined') module.exports = Schnitt;
