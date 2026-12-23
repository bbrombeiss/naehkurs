// Digitale Anprobe (Prototyp): Die berechneten Schnittteile werden um eine Puppe gelegt, vernäht und als Stoff berechnet.
// Gerechnet wird nur eine Hälfte (x >= 0), die andere ist gespiegelt.
// Welt in cm: x zur Seite, y nach unten ab Taille, z nach vorn. Kräfte in Gramm (gf), Stoffwerte wie im Prüflabor.
const bauAnprobe = function (Schnitt) {
  'use strict';
  const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, n) => a + (b - a) * n, sanft = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
  const G = 981;

  // Stoffe: gewicht g/cm², biegung gf·cm, dehnung quer/längs und Schub in gf/cm
  const STOFFE = {
    wolle: { name: 'Wollstoff', gewicht: 0.026, biegung: 0.11, quer: 2200, laengs: 3200, schub: 60, reib: 0.3 },
    denim: { name: 'Denim', gewicht: 0.042, biegung: 0.55, quer: 5000, laengs: 7000, schub: 260, reib: 0.4 },
    fest: { name: 'Fester Denim', gewicht: 0.042, biegung: 1.2, quer: 5000, laengs: 7000, schub: 260, reib: 0.3 }, // 400 g/m², steifer als leichter Hosendenim
    stretch: { name: 'Stretchdenim', gewicht: 0.036, biegung: 0.8, quer: 1500, laengs: 6000, schub: 190, reib: 0.4, norm: 0.3 }, // darf quer bis etwa 5 % nachgeben, bevor er spannt
    viskose: { name: 'Viskose', gewicht: 0.019, biegung: 0.022, quer: 1500, laengs: 2200, schub: 25, reib: 0.22 },
  };

  // Weiche Kurve durch Stützpunkte [y, Wert]
  const kurve = (p) => (y) => {
    if (y <= p[0][0]) return p[0][1]; const n = p.length - 1; if (y >= p[n][0]) return p[n][1];
    let i = 0; while (y > p[i + 1][0]) i++;
    const st = (k) => (k <= 0 || k >= n ? 0 : (() => { const a = (p[k][1] - p[k - 1][1]) / (p[k][0] - p[k - 1][0]), b = (p[k + 1][1] - p[k][1]) / (p[k + 1][0] - p[k][0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); })());
    const h = p[i + 1][0] - p[i][0], t = (y - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return p[i][1] * (2 * t3 - 3 * t2 + 1) + st(i) * h * (t3 - 2 * t2 + t) + p[i + 1][1] * (3 * t2 - 2 * t3) + st(i + 1) * h * (t3 - t2);
  };

  // ---------- Puppe ----------
  // figur.gesaess: -1 flach, 0 normal, 1 stark; figur.bauch: 0 normal bis 1 stark. Taille und Hüfte bleiben dabei gleich.
  // figur.schenkel, figur.knie, figur.wade: Umfänge eines Beins in cm; ohne Angabe aus der Hüfte geschätzt
  // figur.ruecken: -1 flach, 1 Hohlkreuz; figur.hueftform: 1 rund, -1 flach (zwischen Taille und Hüftlinie); figur.beine: 1 X-Beine, -1 O-Beine
  const beinMass = Schnitt.beinMass;
  function koerper(m, figur = {}, kor = { huefte: 1, schenkel: 1, knie: 1, wade: 1 }, lauf = 0) {
    const T = m.taille, H = m.huefte, HZ = H * kor.huefte, yH = m.hueftTiefe, yc = m.sitz - 0.6, yF = m.laenge + 6, po = figur.gesaess || 0, bu = figur.bauch || 0, ru = figur.ruecken || 0, hf = figur.hueftform || 0, xo = figur.beine || 0, G0 = beinMass(H), ziel = { schenkel: figur.schenkel || G0.schenkel, knie: figur.knie || G0.knie, wade: figur.wade || G0.wade }, e = H / 102, OBEN = -17;
    const yK = yc + (yF - yc) * 0.46, yM = mix(yc, yK, 0.5), yW = mix(yK, yF, 0.28), yA = yF - 10, k = (p) => kurve(p.map(([y, w]) => [y, w * e]));
    const umf = kurve([[-17, T + 13], [-9, T + 5], [-4, T + 0.6], [-2, T], [0, T], [yH * 0.42, T + (HZ - T) * 0.6 + 2 * bu + (hf > 0 ? 5 : 3.5) * hf], [yH * 0.75, HZ - (HZ - T) * 0.1 + 0.8 * bu + 2 * hf], [yH, HZ]]);
    const fS = ziel.schenkel / (0.57 * H) * kor.schenkel, fK = ziel.knie / (0.375 * H) * kor.knie, fW = ziel.wade / (0.355 * H) * kor.wade; // Bein im Verhältnis zur Grundform
    const beinF = kurve([[yc, fS], [yc + 5, fS], [yM, mix(fS, fK, 0.45)], [yK, fK], [yW, fW], [yA, mix(1, fW, 0.45)], [yF, 1]]);
    const beinU = kurve([[yc, 0.585 * H], [yM, 0.5 * H], [yK, 0.37 * H], [yW, 0.355 * H], [yA, 0.22 * H], [yF, 0.23 * H]]);
    // Körperlinien von der Taille bis zum Knöchel: außen, vorn, hinten
    const aussen = k([[-17, 14.6], [-4, 13.3], [0, 13.3], [yH * 0.5, 16.8 + (hf > 0 ? 1.5 : 1.2) * hf], [yH, 18.8], [yc - 2, 18.7], [yc + 5, 17.9], [yM, 16.9], [yK, 14.2], [yW, 14.3], [yA, 12.9], [yF, 12.9]]);
    const vorne = k([[-17, 10.6], [-4, 9], [0, 9.2 + 0.7 * bu + 0.5 * ru], [yH * 0.5, 11 + 2.9 * bu + 0.6 * ru], [yH, 9.8 + 1.7 * bu], [yc, 8.4], [yM, 8.2], [yK, 6], [yW, 3.6], [yA, 2.2], [yF, 2.4]]);
    const gs = (p) => (po < 0 ? 3.4 : 2.6) * po * p, hinten = k([[-17, 10.4], [-4, 8.9 - 0.8 * ru], [0, 8.9 - 1.1 * ru], [yH * 0.45, 10.4 + gs(0.35) - 0.3 * ru], [yH * 0.93, 14.6 + gs(1) + 0.6 * ru], [yc - 2, 13.4 + gs(0.8)], [yc + 4, 10.6 + gs(0.15)], [yM, 9], [yK, 5.8], [yW, 7.6], [yA, 5.4], [yF, 5.6]]);
    const smin = (a, b, r) => { const h = Math.max(r - Math.abs(a - b), 0) / r; return Math.min(a, b) - h * h * r * 0.25; };
    const ell = (x, y, z, a, b, c) => { const p = x / a, q = y / b, r = z / c, k0 = Math.sqrt(p * p + q * q + r * r), k1 = Math.sqrt((p / a) ** 2 + (q / b) ** 2 + (r / c) ** 2); return k1 < 1e-9 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
    const achse = kurve(xo > 0 ? [[yc + 2, 0], [yK, -0.5 * xo], [yA, 3.2 * xo], [yF, 3.6 * xo]] : [[yc + 2, 0], [yK, -2.6 * xo], [yA, -0.2 * xo], [yF, 0]]); // X-Beine: Knie zusammen, Füße auseinander. O-Beine: Knie auseinander.
    // Beinquerschnitt: Tiefe aus den Körperlinien, Breite so, dass der Beinumfang stimmt
    const bein = (y) => { // Tiefe aus den Körperlinien, Breite aus dem Umfang; was seitlich nicht passt, geht zum Teil nach vorn und hinten
      const f = beinF(y), U = beinU(y) * f, au = aussen(y) + (f - 1) * 3, frei = mix(0.5, 1.4, sanft((y - yc) / 22)), um = (a, b) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))), voll = (au - frei) / 2;
      let b = (vorne(y) + hinten(y)) / 2 * Math.pow(f, 0.8), a = b; for (let i = 0; i < 12; i++) a *= U / um(a, b);
      const zuviel = a - voll; a = voll + smin(zuviel, 0.4 * zuviel, 1); for (let i = 0; i < 12; i++) b *= U / um(a, b);
      return { a, b, x: -smin(a - au, -a - frei, 1.5) + achse(y), z: (vorne(y) - hinten(y)) / 2 }; };
    const tab = new Map(), qs = (y) => { let q = tab.get(y); if (!q) { q = { l: bein(Math.max(y, yc)), a: aussen(y), v: vorne(y), h: hinten(y) }; if (y < yc) { const s = sanft((y - yH) / (yc - yH)); q.l = { ...q.l, b: (q.v + q.h) / 2 * mix(0.88, 1, s), z: (q.v - q.h) / 2, a: mix(q.a / 2, q.l.a, s), x: mix(q.a / 2, q.l.x, s) }; } tab.set(y, q); } return q; };
    const bx = (y) => bein(Math.max(y, yc)).x, bz = (y) => bein(Math.max(y, yc)).z;
    const roh = (x, y, z) => {
      const ax = Math.abs(x), q = qs(y), l = q.l; let d = 99;
      if (y < yc + 3) { // Rumpf, verjüngt sich unter der Hüfte und schließt sich am Schritt
        const u = klemm((y - yH) / (yc - yH)), f = Math.sqrt(Math.max(0.0016, 1 - Math.pow(u, 3))), c = (z > -1 ? q.v + 1 : q.h - 1) * f, a = q.a * mix(f, 1, 0.35), p = 2.2;
        d = (Math.pow(Math.pow(ax / a, p) + Math.pow(Math.abs(z + 1) / c, p), 1 / p) - 1) * Math.min(a, c) + Math.max(0, y - yc) * 1.5; }
      if (y > yH - 4) { const bn = (dx) => { const u = dx / l.a, w = (z - l.z) / l.b; return (Math.sqrt(u * u + w * w) - 1) * Math.min(l.a, l.b); }, tief = Math.max(0, yH - y) * 0.5; d = smin(d, smin(bn(ax - l.x), bn(-ax - l.x), Math.max(0.05, 2 * (1 - sanft((y - yc + 3) / 3)))) + tief, y < yc + 4 ? 1.6 : 0.05); }
      if (y > yF - 16) d = smin(d, Math.max(ell(ax - l.x - 0.5, y - (yF - 1.4), z - 4.6 * e, 4 * e, 3.2, 11.2 * e), y - yF), 3);
      return -smin(-d, y - OBEN, 1.6);
    };
    // Umfang auf Höhe y, gemessen wie mit dem Maßband (über die Einbuchtungen hinweg)
    const messe = (f, y, zm = -1) => {
      const p = []; for (let i = 0; i < 72; i++) { const w = i / 72 * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w); let a = 0, b = 40 * e; for (let k = 0; k < 22; k++) { const t = (a + b) / 2; if (f(c * t, y, zm + s * t) < 0) a = t; else b = t; } p.push([c * a, s * a]); }
      p.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const halb = (q) => { const o = []; for (const r of q) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (r[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (r[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(r); } return o; };
      const h = [...halb(p).slice(0, -1), ...halb([...p].reverse()).slice(0, -1)]; return h.reduce((s, q, i) => { const n = h[(i + 1) % h.length]; return s + Math.hypot(q[0] - n[0], q[1] - n[1]); }, 0);
    };
    // Waagerecht so skalieren, dass die Puppe wirklich die eingegebenen Maße hat
    const st = []; for (let y = OBEN; y <= yH; y += 2) st.push([y, umf(y) / messe(roh, Math.max(y, OBEN + 0.6))]); const s0 = HZ / messe(roh, yH); const uc = messe(roh, yc + 1) * s0; for (let i = 0; i <= 8; i++) { const n = i / 8, y = mix(yH, yc + 1, n); st.push([y, mix(HZ, uc, sanft(n)) / messe(roh, y)]); } st.push([yc + 14, 1]);
    st.sort((a, b) => a[0] - b[0]); const mass = st.filter((s, i) => !i || s[0] - st[i - 1][0] > 0.3), sk = kurve(mass), form = (x, y, z) => { const s = sk(y); return roh(x / s, y, z / s) * s; };
    // Abstandsfeld im 1-cm-Raster
    const X0 = -2, NX = Math.ceil(26 * Math.max(1, e)) + 3, Y0 = OBEN - 2, NY = Math.ceil(yF + 2 - Y0) + 1, Z0 = -Math.ceil(24 * Math.max(1, e)), NZ = Math.ceil(46 * Math.max(1, e)) + 1, F = new Float32Array(NX * NY * NZ), I = (i, j, k) => (j * NZ + k) * NX + i;
    // Zum Nachmessen reichen die Schichten rund um Hüfte, Oberschenkel, Knie und Wade. Den Rest erst, wenn die Maße stimmen.
    const ja = Math.round(yH - 7 - Y0), jb = Math.round(yc + 9 - Y0), stellen = [yH, yc + 4, yK, yW].map((y) => Math.floor(y - Y0)), da = new Uint8Array(NY), fuelle = (will) => { for (let j = 0; j < NY; j++) if (!da[j] && will(j)) { da[j] = 1; for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) F[I(i, j, k)] = form(X0 + i, Y0 + j, Z0 + k); } };
    fuelle((j) => (j >= ja - 1 && j <= jb + 1) || stellen.some((q) => j >= q - 1 && j <= q + 2));
    // Übergang vom Rumpf zu den Beinen in der Höhe glätten
    const s1 = NX * NZ, zeile = new Float32Array(NY); for (let q = 0; q < s1; q++) for (let lauf = 0; lauf < 7; lauf++) { for (let j = ja; j <= jb; j++) zeile[j] = F[(j - 1) * s1 + q] * 0.25 + F[j * s1 + q] * 0.5 + F[(j + 1) * s1 + q] * 0.25; for (let j = ja; j <= jb; j++) F[j * s1 + q] = zeile[j]; }
    const D = new Float32Array(F.length); // auf echten Abstand normieren
    const normiere = (will) => { for (let j = 0; j < NY; j++) if (will(j)) for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { const g = (a, b, s) => (F[b] - F[a]) / s, i0 = Math.max(0, i - 1), i1 = Math.min(NX - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(NY - 1, j + 1), k0 = Math.max(0, k - 1), k1 = Math.min(NZ - 1, k + 1), l = Math.hypot(g(I(i0, j, k), I(i1, j, k), i1 - i0), g(I(i, j0, k), I(i, j1, k), j1 - j0), g(I(i, j, k0), I(i, j, k1), k1 - k0)); D[I(i, j, k)] = F[I(i, j, k)] / klemm(l, 0.5, 3); } }; normiere((j) => stellen.some((q) => j === q || j === q + 1));
    const aus = new Float64Array(4); // d, gx, gy, gz
    const feld = (x, y, z) => {
      const a = klemm(x - X0, 0, NX - 1.001), b = klemm(y - Y0, 0, NY - 1.001), c = klemm(z - Z0, 0, NZ - 1.001), i = a | 0, j = b | 0, k = c | 0, u = a - i, v = b - j, w = c - k, o = (j * NZ + k) * NX + i, zy = NZ * NX;
      const a0 = D[o], a1 = D[o + 1], a2 = D[o + NX], a3 = D[o + NX + 1], b0 = D[o + zy], b1 = D[o + zy + 1], b2 = D[o + zy + NX], b3 = D[o + zy + NX + 1];
      const p0 = a0 + (a1 - a0) * u, p1 = a2 + (a3 - a2) * u, q0 = b0 + (b1 - b0) * u, q1 = b2 + (b3 - b2) * u, r0 = p0 + (p1 - p0) * w, r1 = q0 + (q1 - q0) * w;
      aus[0] = r0 + (r1 - r0) * v; aus[2] = r1 - r0; aus[3] = (p1 - p0) * (1 - v) + (q1 - q0) * v;
      aus[1] = ((a1 - a0) * (1 - w) + (a3 - a2) * w) * (1 - v) + ((b1 - b0) * (1 - w) + (b3 - b2) * w) * v;
      const l = Math.sqrt(aus[1] * aus[1] + aus[2] * aus[2] + aus[3] * aus[3]) || 1; aus[1] /= l; aus[2] /= l; aus[3] /= l; return aus;
    };
    const umfang = (y) => messe((x, h, z) => feld(Math.abs(x), h, z)[0], y); // Ein Bein messen, wie mit dem Maßband rundherum
    const beinUmfang = (y) => { const { x: cx, z: cz } = bein(y), p = []; for (let i = 0; i < 48; i++) { const w = i / 48 * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w); let a = 0, b = 30; for (let k = 0; k < 20; k++) { const q = (a + b) / 2; if (cx + c * q > 0 && feld(cx + c * q, y, cz + s * q)[0] < 0) a = q; else b = q; } p.push([c * a, s * a]); } return p.reduce((s, q, i) => { const n = p[(i + 1) % 48]; return s + Math.hypot(q[0] - n[0], q[1] - n[1]); }, 0); };
    const ist = { huefte: umfang(yH), schenkel: beinUmfang(yc + 4), knie: beinUmfang(yK), wade: beinUmfang(yW) };
    if (lauf < 4) { const z = { huefte: H, ...ziel }, neu = {}; let ab = 0; for (const k in ist) { const f = z[k] / ist[k]; ab = Math.max(ab, Math.abs(f - 1)); neu[k] = kor[k] * f; } if (ab > 0.004) return koerper(m, figur, neu, lauf + 1); } fuelle(() => true); normiere(() => true); // nachmessen und nachstellen, bis die Maße stimmen
    return { m, figur, feld, bauch: bu, neigung: 1.2 * Math.max(0, ru) + 0.8 * Math.min(0, ru), yW, bx, bz, yc, yF, yK, yH, oben: OBEN, umfang, ist, ziel, gitter: { D, NX, NY, NZ, X0, Y0, Z0, I } };
  }

  // Oberfläche der Puppe als Netz (Surface Nets), nur x >= 0
  function haut(K) {
    const { D, NX, NY, NZ, X0, Y0, Z0, I } = K.gitter, nr = new Int32Array(D.length).fill(-1), p = [], ix = [], EC = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let j = 0; j < NY - 1; j++) for (let k = 0; k < NZ - 1; k++) for (let i = 0; i < NX - 1; i++) {
      const w = []; for (let q = 0; q < 8; q++) w.push(D[I(i + (q & 1), j + (q >> 2 & 1), k + (q >> 1 & 1))]);
      let n = 0, sx = 0, sy = 0, sz = 0; for (const [a, b] of EC) if (w[a] < 0 !== w[b] < 0) { const t = w[a] / (w[a] - w[b]), f = (s) => mix(a >> s & 1, b >> s & 1, t); sx += f(0); sy += f(2); sz += f(1); n++; }
      if (n) { nr[I(i, j, k)] = p.length / 3; p.push(X0 + i + sx / n, Y0 + j + sy / n, Z0 + k + sz / n); }
    }
    const flaeche = (a, b, c, d, um) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (um) ix.push(a, b, c, a, c, d); else ix.push(a, c, b, a, d, c); };
    for (let j = 1; j < NY - 1; j++) for (let k = 1; k < NZ - 1; k++) for (let i = 1; i < NX - 1; i++) {
      const o = D[I(i, j, k)] < 0;
      if (o !== D[I(i + 1, j, k)] < 0) flaeche(nr[I(i, j - 1, k - 1)], nr[I(i, j, k - 1)], nr[I(i, j, k)], nr[I(i, j - 1, k)], o);
      if (o !== D[I(i, j + 1, k)] < 0) flaeche(nr[I(i - 1, j, k - 1)], nr[I(i - 1, j, k)], nr[I(i, j, k)], nr[I(i, j, k - 1)], o);
      if (o !== D[I(i, j, k + 1)] < 0) flaeche(nr[I(i - 1, j - 1, k)], nr[I(i, j - 1, k)], nr[I(i, j, k)], nr[I(i - 1, j, k)], o);
    }
    // Die Zehen sind feiner als das Raster: Füße glätten, die Mittelebene und der Rest der Puppe bleiben
    const nb = new Map(); for (let i = 0; i < ix.length; i += 3) for (let e = 0; e < 3; e++) { const a = ix[i + e], b = ix[i + (e + 1) % 3]; for (const [u, v] of [[a, b], [b, a]]) if (p[u * 3 + 1] > K.yF - 7) { if (!nb.has(u)) nb.set(u, new Set()); nb.get(u).add(v); } }
    for (let i = 1; i < p.length; i += 3) p[i] = Math.min(p[i], K.yF); // Fußsohle steht flach auf
    for (let l = 0.6, z = 0; z < 16; z++, l = z % 2 ? -0.55 : 0.6) { const neu = []; for (const [i, q] of nb) for (let c = 0; c < 3; c++) { let m = 0; for (const j of q) m += p[j * 3 + c]; neu.push(p[i * 3 + c] + l * (m / q.size - p[i * 3 + c])); } let k = 0; for (const i of nb.keys()) for (let c = 0; c < 3; c++) p[i * 3 + c] = neu[k++]; }
    const pos = new Float32Array(p), nor = new Float32Array(p.length), fn = new Float32Array(p.length);
    for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], wx = p[c] - p[a], wy = p[c + 1] - p[a + 1], wz = p[c + 2] - p[a + 2]; for (const o of [a, b, c]) { fn[o] += uy * wz - uz * wy; fn[o + 1] += uz * wx - ux * wz; fn[o + 2] += ux * wy - uy * wx; } }
    let seite = 0; for (let i = 0; i < p.length; i += 3) { const f = K.feld(p[i], p[i + 1], p[i + 2]); seite += fn[i] * f[1] + fn[i + 1] * f[2] + fn[i + 2] * f[3]; } const aussen = Math.sign(seite) || 1;
    for (let i = 0; i < pos.length; i += 3) { const f = K.feld(pos[i], pos[i + 1], pos[i + 2]); if (nb.has(i / 3) && pos[i] > 0.3) { const l = Math.hypot(fn[i], fn[i + 1], fn[i + 2]) || 1, v = aussen; for (let c = 0; c < 3; c++) f[c + 1] = v * fn[i + c] / l; } pos[i] -= f[1] * 0.6; pos[i + 1] -= f[2] * 0.6; pos[i + 2] -= f[3] * 0.6; nor[i] = f[1]; nor[i + 1] = f[2]; nor[i + 2] = f[3]; }
    // Dreiecke hinter der Mittelebene weglassen
    const ok = []; for (let i = 0; i < ix.length; i += 3) if (Math.max(pos[ix[i] * 3], pos[ix[i + 1] * 3], pos[ix[i + 2] * 3]) > 0) ok.push(ix[i], ix[i + 1], ix[i + 2]);
    for (let i = 0; i < pos.length; i += 3) if (pos[i] < 0) pos[i] = 0;
    return { pos, nor, ix: new Uint32Array(ok) };
  }

  // ---------- Schnittteile als Dreiecksnetz ----------
  const teilung = (p, n) => { // Linienzug in n gleich lange Stücke
    const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const o = []; let k = 1; for (let i = 0; i <= n; i++) { const s = l[l.length - 1] * i / n; while (k < p.length - 1 && l[k] < s) k++; const t = (s - l[k - 1]) / (l[k] - l[k - 1] || 1); o.push([mix(p[k - 1][0], p[k][0], t), mix(p[k - 1][1], p[k][1], t)]); } return o;
  };
  const drin = (q, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > q[1] !== p[j][1] > q[1] && q[0] < (p[j][0] - p[i][0]) * (q[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };

  function delaunay(pt) { // Bowyer-Watson, Punkte nach y sortiert einfügen
    const n = pt.length, P = [...pt, [-1e4, -1e4], [1e4, -1e4], [0, 2e4]], kreis = (a, b, c) => { const [ax, ay] = P[a], bx = P[b][0] - ax, by = P[b][1] - ay, cx = P[c][0] - ax, cy = P[c][1] - ay, d = 2 * (bx * cy - by * cx), u = (cy * (bx * bx + by * by) - by * (cx * cx + cy * cy)) / d, v = (bx * (cx * cx + cy * cy) - cx * (bx * bx + by * by)) / d; return { a, b, c, x: ax + u, y: ay + v, r: u * u + v * v }; };
    let offen = [kreis(n, n + 1, n + 2)]; const fertig = [], folge = pt.map((_, i) => i).sort((a, b) => P[a][1] - P[b][1]);
    for (const i of folge) { const [x, y] = P[i], kanten = new Map(), rest = [];
      for (const t of offen) { const dy = y - t.y; if (dy > 0 && dy * dy > t.r + 1e-6) { fertig.push(t); continue; } if ((x - t.x) ** 2 + dy * dy < t.r - 1e-9) for (const [a, b] of [[t.a, t.b], [t.b, t.c], [t.c, t.a]]) { const k = a < b ? a * 1e6 + b : b * 1e6 + a; if (kanten.has(k)) kanten.set(k, null); else kanten.set(k, [a, b]); } else rest.push(t); }
      offen = rest; for (const k of kanten.values()) if (k) offen.push(kreis(k[0], k[1], i)); }
    return [...fertig, ...offen].filter((t) => t.a < n && t.b < n && t.c < n).map((t) => [t.a, t.b, t.c]);
  }

  // R: berechneter Schnitt, h: Maschenweite in cm
  function netz(R, h) {
    const punkte = [], teile = [], xyz = []; let np = 0; const neu = () => np++; // np: Stoffpunkte nach dem Vernähen
    const jeans = R.modell === 'jeans', zahl = (p, min = 1) => Math.max(min, Math.round(Schnitt.laenge(p) / h));
    const nSeite = zahl(R.vorn.seite), nI1 = zahl(R.vorn.innen.slice(0, 21)), nI2 = zahl(R.vorn.innen.slice(20)), folge = (n) => Array.from({ length: n }, neu);
    const naht = { seite: folge(nSeite + 1), innen: folge(nI1 + nI2 + 1) }, mitte0 = [], bundkante = [];
    // Jeans: Der Sattel ist ein eigenes Teil zwischen Hinterhose und Bund. An der Seite reicht er bis zum Punkt nQ der Seitennaht.
    const lS = jeans ? Schnitt.laenge(R.sattel.seite) : 0, nQ = jeans ? Math.max(1, Math.round(lS / h)) : 0, nR = nSeite - nQ, sattelnaht = [];
    const seitlich = (name) => { const p = R[name].seite; if (!jeans) return teilung(p, nSeite); if (name === 'hinten') return teilung(p, nR); return [...teilung(Schnitt.kuerze(p, lS), nQ), ...teilung(Schnitt.ab(p, lS), nR).slice(1)]; };
    for (const name of ['vorn', 'hinten']) {
      const T = R[name], rand = [], id = [], falte = [];
      const dazu = (pp, ids, ohneErsten = true) => { for (let i = ohneErsten ? 1 : 0; i < pp.length; i++) { rand.push(pp[i]); id.push(ids[i]); } };
      // Taille mit offenen Abnähern: Mitte -> Seite
      let von = T.p.mitteO; const anfang = neu(); rand.push(von); id.push(anfang); mitte0.push(anfang); const kante = [anfang]; let vId = anfang;
      const oben = jeans ? T.taille : null, bisSeite = name === 'hinten' ? nQ : 0; // Taillen- und Sattelkante der Jeans sind leicht rund
      for (const a of T.abnaeher) { const q = a.q || [1, 0], r = a.r || [0, 1], li = [a.m[0] - q[0] * a.w / 2, a.m[1] - q[1] * a.w / 2], re = [a.m[0] + q[0] * a.w / 2, a.m[1] + q[1] * a.w / 2], sp = [a.m[0] + r[0] * a.l, a.m[1] + r[1] * a.l];
        const n = zahl([von, li]), g = teilung([von, li], n), gi = [vId, ...folge(n)]; dazu(g, gi); kante.push(...gi.slice(1)); const o = gi[n], k = zahl([li, sp]), ki = [o, ...folge(k)]; dazu(teilung([li, sp], k), ki); dazu(teilung([sp, re], k), [...ki].reverse()); von = re; vId = o; }
      { const li = oben || [von, T.p.seiteO], n = zahl(li), gi = [vId, ...folge(n - 1), naht.seite[bisSeite]]; dazu(teilung(li, n), gi); kante.push(...gi.slice(1)); }
      dazu(seitlich(name), naht.seite.slice(bisSeite));
      const bruchX = (y) => (R.m.beine || 0) * klemm((y - R.yK) / (R.yL - R.yK)), s1 = [T.p.sauA, [bruchX(R.yL), R.yL]], s2 = [[bruchX(R.yL), R.yL], T.p.sauI], ns = zahl(s1), mId = neu(); dazu(teilung(s1, ns), [naht.seite[nSeite], ...folge(ns - 1), mId]); dazu(teilung(s2, ns), [mId, ...folge(ns - 1), naht.innen[nI1 + nI2]]);
      const inn = [...teilung(T.innen.slice(0, 21), nI1), ...teilung(T.innen.slice(20), nI2).slice(1)].reverse(); dazu(inn, [...naht.innen].reverse());
      const nm = zahl(T.mitte), mi = teilung([...T.mitte].reverse(), nm), mid = [naht.innen[0], ...folge(nm - 1), anfang]; dazu(mi.slice(0, -1), mid.slice(0, -1)); mitte0.push(...mid.slice(0, -1));
      // Innere Punkte: Bügelfalte als eigene Reihe, sonst Dreiecksraster
      const pt = [...rand], pid = [...id], nah = (q, d) => { for (const r of rand) if ((r[0] - q[0]) ** 2 + (r[1] - q[1]) ** 2 < d * d) return true; return false; };
      const yB = name === 'vorn' ? (T.abnaeher.length ? T.abnaeher[0].l : jeans ? R.tieferJ + 3 : 6) + 3 : R.yS + 2, nb = Math.round((R.yL - yB) / h); for (let i = 0; i < nb; i++) { const y = yB + (R.yL - yB) * i / nb, q = [bruchX(y), y]; pt.push(q); const k = neu(); pid.push(k); falte.push(k); } falte.push(mId);
      const xs = rand.map((q) => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...rand.map((q) => q[1])), dy = h * Math.sqrt(3) / 2;
      for (let j = 0, y = y0 + dy / 2; y < R.yL; y += dy, j++) for (let x = x0 + (j % 2 ? h / 2 : 0); x < x1; x += h) { const q = [x, y]; if (y > yB - h * 0.6 && Math.abs(x - bruchX(y)) < h * 0.6) continue; if (drin(q, rand) && !nah(q, h * 0.66)) { pt.push(q); pid.push(neu()); } }
      const dr = delaunay(pt).filter(([a, b, c]) => { const s = [(pt[a][0] + pt[b][0] + pt[c][0]) / 3, (pt[a][1] + pt[b][1] + pt[c][1]) / 3], fl = Math.abs((pt[b][0] - pt[a][0]) * (pt[c][1] - pt[a][1]) - (pt[c][0] - pt[a][0]) * (pt[b][1] - pt[a][1])); return fl > 0.01 * h * h && drin(s, rand) && pid[a] !== pid[b] && pid[b] !== pid[c] && pid[c] !== pid[a]; })
        .map(([a, b, c]) => { const pos = (pt[b][0] - pt[a][0]) * (pt[c][1] - pt[a][1]) - (pt[c][0] - pt[a][0]) * (pt[b][1] - pt[a][1]) > 0; return pos === (name === 'vorn') ? [a, b, c] : [a, c, b]; });
      teile.push({ name, pt, pid, dr, falte, rand, knick: !jeans }); if (jeans && name === 'hinten') sattelnaht.push(...kante); else bundkante.push(kante);
    }
    let sattel = null; if (jeans) {
      const { oben, unten, mitte, seite } = R.sattel, nU = sattelnaht.length - 1, nM = zahl(mitte), a0 = neu(), ok = [a0, ...folge(nU - 1), naht.seite[0]], mi = [a0, ...folge(nM - 1), sattelnaht[0]], rand = [], id = [], dazu = (pp, ids) => { for (let i = 0; i < pp.length - 1; i++) { rand.push(pp[i]); id.push(ids[i]); } };
      dazu(teilung(oben, nU), ok); dazu(teilung(seite, nQ), naht.seite.slice(0, nQ + 1)); dazu(teilung([...unten].reverse(), nU), [...sattelnaht].reverse()); dazu(teilung([...mitte].reverse(), nM), [...mi].reverse()); mitte0.push(...mi.slice(0, -1)); bundkante.push(ok);
      const pt = [...rand], pid = [...id], xs = rand.map((q) => q[0]), ys = rand.map((q) => q[1]), dy = h * Math.sqrt(3) / 2; for (let j = 0, y = Math.min(...ys) + dy / 2; y < Math.max(...ys); y += dy, j++) for (let x = Math.min(...xs) + (j % 2 ? h / 2 : 0); x < Math.max(...xs); x += h) if (drin([x, y], rand) && !rand.some((r) => (r[0] - x) ** 2 + (r[1] - y) ** 2 < (h * 0.6) ** 2)) { pt.push([x, y]); pid.push(neu()); }
      const fl = (a, b, c) => (pt[b][0] - pt[a][0]) * (pt[c][1] - pt[a][1]) - (pt[c][0] - pt[a][0]) * (pt[b][1] - pt[a][1]), dr = delaunay(pt).filter(([a, b, c]) => Math.abs(fl(a, b, c)) > 0.01 * h * h && drin([(pt[a][0] + pt[b][0] + pt[c][0]) / 3, (pt[a][1] + pt[b][1] + pt[c][1]) / 3], rand)).map(([a, b, c]) => (fl(a, b, c) > 0 ? [a, c, b] : [a, b, c]));
      // Lage für das Anlegen: f von der Mitte zur Seite, v von oben nach unten
      const nah = (q, p) => Math.min(...p.map((r) => Math.hypot(r[0] - q[0], r[1] - q[1]))), fein = [oben, unten, mitte, seite].map((p) => teilung(p, 40)), anteil = (q, a, b) => { const x = nah(q, fein[a]), y = nah(q, fein[b]); return x / (x + y || 1); };
      sattel = { name: 'sattel', pt, pid, dr, falte: [], rand, ort: pt.map((q) => [anteil(q, 2, 3), anteil(q, 0, 1)]) };
    }
    // Bund: Ring aus der Taillenkante, vordere Mitte -> Seite -> hintere Mitte, vier cm hoch
    const kante = [...bundkante[0], ...[...bundkante[1]].reverse().slice(1)], nb = Math.max(2, Math.round(4 / h)), wo = new Map(); for (const t of sattel ? [...teile, sattel] : teile) t.pid.forEach((k, i) => { if (!wo.has(k)) wo.set(k, []); wo.get(k).push(t.pt[i]); });
    const abstand = (a, b) => Math.min(...wo.get(a).flatMap((p) => wo.get(b).map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])))), sl = [0]; for (let i = 1; i < kante.length; i++) sl.push(sl[i - 1] + abstand(kante[i - 1], kante[i]));
    const f = (R.werte.bundweite / 2) / sl[sl.length - 1], bp = [], bi = [], bd = [], bundpunkte = [], nk = kante.length, t0 = R.tiefer0 || R.tieferJ || 0, lage = [], hoeher = jeans ? 2 * t0 - R.werte.zurTaille : 0; // hinten sitzt der Jeansbund etwas höher
    // Zuschnitt des Bundes: gerade als Streifen, als Formbund ein Stück Kreisring, das oben enger ist
    const F = R.formbund, enger = R.jeansbund ? R.jeansbund.oben / R.jeansbund.unten : F ? (Schnitt.laenge(F.vorn.oben) + Schnitt.laenge(F.hinten.oben)) / (Schnitt.laenge(F.vorn.unten) + Schnitt.laenge(F.hinten.unten)) : 1, L = sl[nk - 1] * f, th = L * (1 - enger) / 4, ruh = [], form = (s, y) => { if (th < 1e-4) return [s, y]; const r0 = L / th, w = s / r0, r = r0 + y; return [r * Math.sin(w), r * Math.cos(w) - r0]; };
    for (let r = 0; r <= nb; r++) for (let i = 0; i < nk; i++) { const y = -4 * r / nb; bp.push([sl[i] * f, y]); ruh.push(form(sl[i] * f, y)); lage.push(t0 + y - (hoeher ? hoeher * sanft((sl[i] / sl[nk - 1] - 0.5) / 0.5) : 0)); const k = r ? neu() : kante[i]; bi.push(k); bundpunkte.push(k); if (r && (i === 0 || i === nk - 1)) mitte0.push(k); }
    for (let r = 0; r < nb; r++) for (let i = 0; i < nk - 1; i++) { const a = r * nk + i, b = a + 1, c = a + nk, d = c + 1; if ((r + i) % 2) bd.push([a, b, c], [b, d, c]); else bd.push([a, b, d], [a, d, c]); }
    teile.push({ name: 'bund', ruh, lage, pt: bp, pid: bi, dr: bd.map(([a, b, c]) => [a, c, b]), falte: [], rand: [] }); if (sattel) teile.push(sattel); // Reihenfolge: vorn, hinten, Bund, Sattel
    return { R, h, np, teile, mitte: [...new Set(mitte0)], bundpunkte: [...new Set(bundpunkte)], oben: bi.slice(nb * nk), kante, naht, bundbreite: sl[sl.length - 1] * f };
  }

  // ---------- Stoff berechnen (XPBD, kleine Schritte) ----------
  function anzug(K, N, stoff) {
    const S = typeof stoff === 'string' ? STOFFE[stoff] : stoff, { R } = N, n = N.np, DICK = 0.1, TRAEGE = 25; // größere Trägheit bei gleichem Gewicht: derselbe Endzustand, aber der Stoff gibt am Körper nicht falsch nach
    const x = new Float64Array(n * 3), v = new Float64Array(n * 3), vor = new Float64Array(n * 3), masse = new Float64Array(n), w = new Float64Array(n), ruheY = new Float64Array(n).fill(NaN);
    // Darstellung: jeder Teilpunkt einzeln, damit Nähte beim Anlegen offen sein können
    const rTeil = [], rId = [], rUv = [], rDr = [], tri = []; let basis = 0;
    N.teile.forEach((t, ti) => { t.basis = basis; t.pt.forEach((q, i) => { rTeil.push(ti); rId.push(t.pid[i]); rUv.push(q); }); for (const [a, b, c] of t.dr) { rDr.push(a + basis, b + basis, c + basis); tri.push({ t: ti, i: [t.pid[a], t.pid[b], t.pid[c]], q: [a, b, c].map((i) => (t.ruh || t.pt)[i]) }); } basis += t.pt.length; });
    // Zufällige, aber immer gleiche Reihenfolge, damit keine Richtung bevorzugt wird
    let saat = 7; const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647; for (let i = tri.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [tri[i], tri[j]] = [tri[j], tri[i]]; }
    const nt = tri.length, ti = new Int32Array(nt * 3), tb = new Float64Array(nt * 4), tk = new Float64Array(nt * 4), zug = new Float64Array(nt), istBund = Uint8Array.from(tri, (d) => (N.teile[d.t].name === 'bund' ? 1 : 0)), kanten = new Map();
    const kot = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], wx = c[0] - a[0], wy = c[1] - a[1]; return (ux * wx + uy * wy) / Math.abs(ux * wy - uy * wx); };
    tri.forEach((d, k) => {
      const [a, b, c] = d.q, e1 = [b[0] - a[0], b[1] - a[1]], e2 = [c[0] - a[0], c[1] - a[1]], det = e1[0] * e2[1] - e1[1] * e2[0], A = Math.abs(det) / 2, bund = N.teile[d.t].name === 'bund';
      ti.set(d.i, k * 3); tb.set([e2[1] / det, -e2[0] / det, -e1[1] / det, e1[0] / det], k * 4); tk.set([A, A * (bund ? 9000 : S.quer), A * (bund ? 5000 : S.laengs), A * (bund ? 900 : S.schub)], k * 4);
      for (const i of d.i) masse[i] += A / 3 * S.gewicht * (bund ? 3 : 1);
      for (let e = 0; e < 3; e++) { const p = d.i[e], q = d.i[(e + 1) % 3], key = p < q ? p * 1e5 + q : q * 1e5 + p, P = d.q[e], Q = d.q[(e + 1) % 3], O = d.q[(e + 2) % 3], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), hoch = 2 * A / L, u = p < q, f = hoch * kot(u ? P : Q, u ? Q : P, O) / L; if (!kanten.has(key)) kanten.set(key, []); kanten.get(key).push({ a: Math.min(p, q), b: Math.max(p, q), o: d.i[(e + 2) % 3], L, h: hoch, f, A, bund, t: d.t, y: P[1] }); }
    });
    const falte = new Set(); for (const t of N.teile) if (t.knick) for (let i = 1; i < t.falte.length; i++) { const a = t.falte[i - 1], b = t.falte[i]; falte.add(a < b ? a * 1e5 + b : b * 1e5 + a); }
    // Eingebügelte Falte: ein fester Winkel zwischen den Dreiecken links und rechts vom Bruch, oben weich auslaufend, ab dem Oberschenkel scharf
    let biege = [], bruch = []; const FALTE = 7 * Math.sqrt(S.biegung / 0.11), WINKEL = 1.95;
    for (const [key, l] of kanten) if (l.length === 2) { const [a, b] = l; if (falte.has(key)) { const w = mix(0.2, WINKEL, sanft((a.y - R.yS + 4) / 26)); bruch.push([a.o, b.o, Math.sqrt(a.h * a.h + b.h * b.h + 2 * a.h * b.h * Math.cos(w) + (a.L * (a.f - b.f)) ** 2), a.a, a.b, -(1 - a.f) / a.h - (1 - b.f) / b.h, -a.f / a.h - b.f / b.h, 1 / a.h, 1 / b.h, 2 * Math.sin(w / 2), 60 * a.L * b.L / (a.A + b.A)]); continue; }
      const bund = a.bund || b.bund, B = bund ? 2.5 : (a.y > R.yL - 4.5 ? Math.max(S.biegung, 0.06) * 12 : S.biegung * (a.t !== b.t ? 5 : 1)), k = 3 * B * a.L * b.L / (a.A + b.A); biege.push({ i: [a.a, a.b, a.o, b.o], c: [-(1 - a.f) / a.h - (1 - b.f) / b.h, -a.f / a.h - b.f / b.h, 1 / a.h, 1 / b.h], k }); }
    for (let i = biege.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [biege[i], biege[j]] = [biege[j], biege[i]]; }
    const nb = biege.length, bi = new Int32Array(nb * 4), bc = new Float64Array(nb * 4), bk = new Float64Array(nb); biege.forEach((b, k) => { bi.set(b.i, k * 4); bc.set(b.c, k * 4); bk[k] = b.k; }); biege = null;
    for (let i = 0; i < n; i++) w[i] = 1 / (masse[i] * TRAEGE);
    const mitte = Uint8Array.from({ length: n }, () => 0); for (const i of N.mitte) mitte[i] = 1;
    const nor = new Float64Array(n * 3);

    // Ausgangslage: Teile locker um die Puppe gelegt
    const reihen = {}; for (const name of ['vorn', 'hinten']) { const t = R[name], li = [...t.mitte, ...t.innen.slice(1)], such = (p, y) => { for (let i = 1; i < p.length; i++) if (p[i][1] >= y && p[i][1] !== p[i - 1][1]) return mix(p[i - 1][0], p[i][0], klemm((y - p[i - 1][1]) / (p[i][1] - p[i - 1][1]))); return p[p.length - 1][0]; }; reihen[name] = (y) => [such(li, y), such(t.seite, y)]; }
    const strahl = (cx, y, cz, dx, dz, luft) => { let a = 0, b = 45; for (let k = 0; k < 18; k++) { const t = (a + b) / 2; if (K.feld(Math.max(0, cx + dx * t), y, cz + dz * t)[0] < luft) a = t; else b = t; } return b; };
    const weite = (y) => { const a = reihen.vorn(y), b = reihen.hinten(y); return a[1] - a[0] + b[1] - b[0]; };
    const huelle = (u, y, ziel) => { // u: 0 vordere Mitte oder Innennaht, 0.5 Seite, 1 hinten
      const wR = Math.PI / 2 - u * Math.PI, wB = Math.PI - u * 2 * Math.PI, s = Math.sin(wR), yb = Math.min(y, K.yF - 1), t = strahl(0, Math.min(yb, K.yc - 3), -1, Math.cos(wR), s, 1.2), px = Math.cos(wR) * t, pz = -1 + s * t;
      const yl = Math.max(yb, K.yc + 1), cx = K.bx(yl), cz = K.bz(yl), rw = weite(y) / 6.283, r = Math.max(strahl(cx, yl, cz, Math.cos(wB), Math.sin(wB), 0.6), rw / Math.sqrt((Math.cos(wB) / 0.76) ** 2 + (Math.sin(wB) / 1.2) ** 2)), lx = cx + Math.cos(wB) * r, lz = cz + Math.sin(wB) * r;
      const k0 = klemm((y - R.yS + 9) / 9.5), bog = 1 - Math.sqrt(1 - k0 * k0), weich = sanft((y - R.yS + 13) / 22), m = mix(weich, bog, Math.pow(Math.abs(s), 9)); ziel[0] = Math.max(0.05, mix(px, lx, m)); ziel[1] = y; ziel[2] = mix(pz, lz, m); };
    const flach = new Float32Array(basis * 3), q = [0, 0, 0], anz = new Float64Array(n), mx = K.bx(K.yc) + 1;
    for (let i = 0; i < basis; i++) { const t = N.teile[rTeil[i]], [px, py] = rUv[i], k = rId[i]; let u;
      if (t.name === 'bund') { u = px / N.bundbreite; flach.set([px * 0.9 + 1, -9 + py, 34], i * 3); } else if (t.ort) { const [f, v] = t.ort[i - t.basis], H = R.hinten.p, t0 = R.tieferJ; u = 1 - f / 2; flach.set([px + mx, py - 2, -34], i * 3); huelle(u, mix(t0 - 1.5 * (1 - f), mix(H.mitteO[1], H.seiteO[1], f), v), q); for (let c = 0; c < 3; c++) x[k * 3 + c] += q[c]; anz[k]++; continue; } else { const [li, re] = reihen[t.name](py), f = klemm((px - li) / (re - li)); u = t.name === 'vorn' ? f / 2 : 1 - f / 2; flach.set([px + mx, py, t.name === 'vorn' ? 34 : -34], i * 3); }
      huelle(u, t.lage ? t.lage[i - t.basis] : py, q); for (let c = 0; c < 3; c++) x[k * 3 + c] += q[c]; anz[k]++; }
    for (let k = 0; k < n; k++) { for (let c = 0; c < 3; c++) x[k * 3 + c] /= anz[k]; if (mitte[k]) x[k * 3] = 0; }
    const griffY = new Map(); const nachHinten = (i) => sanft((N.teile[2].pt[i][0] / N.bundbreite - 0.55) / 0.45); // beim Hohlkreuz sitzt die Taille hinten tiefer
    N.teile[2].pid.forEach((k, i) => { ruheY[k] = N.teile[2].lage[i] + (K.neigung ? K.neigung * nachHinten(i) : 0); griffY.set(k, 1); });
    const griff = 70 / N.bundpunkte.length; // Halt des Bundes auf der Haut: gf je cm Rutschweg

    let luft = DICK, daempf = 3, zeit = 0;
    const normalen = () => { nor.fill(0); for (let k = 0; k < nt; k++) { const a = ti[k * 3] * 3, b = ti[k * 3 + 1] * 3, c = ti[k * 3 + 2] * 3, ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2], wx = x[c] - x[a], wy = x[c + 1] - x[a + 1], wz = x[c + 2] - x[a + 2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; for (const i of [a, b, c]) { nor[i] += nx; nor[i + 1] += ny; nor[i + 2] += nz; } }
      for (let i = 0; i < n * 3; i += 3) { if (mitte[i / 3]) nor[i] = 0; const l = Math.sqrt(nor[i] ** 2 + nor[i + 1] ** 2 + nor[i + 2] ** 2) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; } };

    function schritt(dt) {
      const d2 = 1 / (dt * dt * G), brems = Math.max(0, 1 - daempf * dt), vmax = 0.5 / dt; // Kräfte in gf -> dyn
      for (let i = 0; i < n * 3; i++) { vor[i] = x[i]; let q = v[i] * brems; if (i % 3 === 1) q += G / TRAEGE * dt; x[i] += klemm(q, -vmax, vmax) * dt; }
      // Dehnung quer, längs und Schub je Dreieck
      for (let k = 0; k < nt; k++) {
        const a = ti[k * 3], b = ti[k * 3 + 1], c = ti[k * 3 + 2], A = a * 3, B = b * 3, C = c * 3, wa = w[a], wb = w[b], wc = w[c], k4 = k * 4; let s0 = 0;
        for (let r = 0; r < 2; r++) {
          const p = tb[k4 + r], q = tb[k4 + 2 + r], o = -p - q, fx = o * x[A] + p * x[B] + q * x[C], fy = o * x[A + 1] + p * x[B + 1] + q * x[C + 1], fz = o * x[A + 2] + p * x[B + 2] + q * x[C + 2], l = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1e-9, e = l - 1, st = tk[k4 + 1 + r] * (e < 0 ? 0.25 : 1), lam = -e / (wa * o * o + wb * p * p + wc * q * q + d2 / st), g = lam / l;
          x[A] += wa * o * g * fx; x[A + 1] += wa * o * g * fy; x[A + 2] += wa * o * g * fz; x[B] += wb * p * g * fx; x[B + 1] += wb * p * g * fy; x[B + 2] += wb * p * g * fz; x[C] += wc * q * g * fx; x[C + 1] += wc * q * g * fy; x[C + 2] += wc * q * g * fz;
          const kraft = -lam * d2 / tk[k4]; if (kraft > s0) s0 = kraft;
        }
        zug[k] += (s0 - zug[k]) * 0.02;
        const p = tb[k4], q = tb[k4 + 2], o = -p - q, P = tb[k4 + 1], Q = tb[k4 + 3], O = -P - Q, ux = o * x[A] + p * x[B] + q * x[C], uy = o * x[A + 1] + p * x[B + 1] + q * x[C + 1], uz = o * x[A + 2] + p * x[B + 2] + q * x[C + 2], vx = O * x[A] + P * x[B] + Q * x[C], vy = O * x[A + 1] + P * x[B + 1] + Q * x[C + 1], vz = O * x[A + 2] + P * x[B + 2] + Q * x[C + 2], e = ux * vx + uy * vy + uz * vz;
        const ax = o * vx + O * ux, ay = o * vy + O * uy, az = o * vz + O * uz, Bx = p * vx + P * ux, By = p * vy + P * uy, Bz = p * vz + P * uz, Cx = q * vx + Q * ux, Cy = q * vy + Q * uy, Cz = q * vz + Q * uz, lam = -e / (wa * (ax * ax + ay * ay + az * az) + wb * (Bx * Bx + By * By + Bz * Bz) + wc * (Cx * Cx + Cy * Cy + Cz * Cz) + d2 / tk[k4 + 3]);
        x[A] += wa * lam * ax; x[A + 1] += wa * lam * ay; x[A + 2] += wa * lam * az; x[B] += wb * lam * Bx; x[B + 1] += wb * lam * By; x[B + 2] += wb * lam * Bz; x[C] += wc * lam * Cx; x[C + 1] += wc * lam * Cy; x[C + 2] += wc * lam * Cz;
      }
      // Biegung
      for (let k = 0; k < nb; k++) {
        const k4 = k * 4, a = bi[k4], b = bi[k4 + 1], c = bi[k4 + 2], d = bi[k4 + 3], A = a * 3, B = b * 3, C = c * 3, D = d * 3, ca = bc[k4], cb = bc[k4 + 1], cc = bc[k4 + 2], cd = bc[k4 + 3]; let ex = ca * x[A] + cb * x[B] + cc * x[C] + cd * x[D], ey = ca * x[A + 1] + cb * x[B + 1] + cc * x[C + 1] + cd * x[D + 1], ez = ca * x[A + 2] + cb * x[B + 2] + cc * x[C + 2] + cd * x[D + 2];
        const lam = -1 / (w[a] * ca * ca + w[b] * cb * cb + w[c] * cc * cc + w[d] * cd * cd + d2 / bk[k]); ex *= lam; ey *= lam; ez *= lam;
        let f = w[a] * ca; x[A] += f * ex; x[A + 1] += f * ey; x[A + 2] += f * ez; f = w[b] * cb; x[B] += f * ex; x[B + 1] += f * ey; x[B + 2] += f * ez; f = w[c] * cc; x[C] += f * ex; x[C + 1] += f * ey; x[C + 2] += f * ez; f = w[d] * cd; x[D] += f * ex; x[D + 1] += f * ey; x[D + 2] += f * ez;
      }
      for (const [c, d, L, a, b, ca, cb, cc, cd, z, k] of bruch) {
        const A = a * 3, B = b * 3, C = c * 3, D = d * 3, nx = nor[A] + nor[B], ny = nor[A + 1] + nor[B + 1], nz = nor[A + 2] + nor[B + 2]; let hx = ca * x[A] + cb * x[B] + cc * x[C] + cd * x[D], hy = ca * x[A + 1] + cb * x[B + 1] + cc * x[C + 1] + cd * x[D + 1], hz = ca * x[A + 2] + cb * x[B + 2] + cc * x[C + 2] + cd * x[D + 2];
        if (hx * nx + hy * ny + hz * nz > -0.3 * z) { // nach innen geklappt: wieder nach außen drücken
          const s = -1 / (w[a] * ca * ca + w[b] * cb * cb + w[c] * cc * cc + w[d] * cd * cd + d2 / k), q = z / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); hx = (hx + q * nx) * s; hy = (hy + q * ny) * s; hz = (hz + q * nz) * s;
          for (const [i, f] of [[a, ca], [b, cb], [c, cc], [d, cd]]) { const g = w[i] * f, o = i * 3; x[o] += g * hx; x[o + 1] += g * hy; x[o + 2] += g * hz; } continue; }
        const ex = x[C] - x[D], ey = x[C + 1] - x[D + 1], ez = x[C + 2] - x[D + 2], l = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1e-9, g = -(l - L) / (w[c] + w[d] + d2 / FALTE) / l, gc = g * w[c], gd = g * w[d]; x[C] += gc * ex; x[C + 1] += gc * ey; x[C + 2] += gc * ez; x[D] -= gd * ex; x[D + 1] -= gd * ey; x[D + 2] -= gd * ez; }
      // Bund haftet weich auf seiner Höhe
      for (const i of N.bundpunkte) { const e = x[i * 3 + 1] - ruheY[i]; x[i * 3 + 1] -= e * w[i] / (w[i] + d2 / griff); }
      // Körper mit Reibung, Mittelebene
      for (let i = 0; i < n; i++) {
        const o = i * 3, f = K.feld(x[o], x[o + 1], x[o + 2]), d = f[0];
        if (d < luft) { const t = luft - d, gx = f[1], gy = f[2], gz = f[3]; x[o] += gx * t; x[o + 1] += gy * t; x[o + 2] += gz * t;
          let dx = x[o] - vor[o], dy = x[o + 1] - vor[o + 1], dz = x[o + 2] - vor[o + 2]; const nn = dx * gx + dy * gy + dz * gz; dx -= nn * gx; dy -= nn * gy; dz -= nn * gz; const l = Math.sqrt(dx * dx + dy * dy + dz * dz), r = l < S.reib * t ? 1 : S.reib * t / l; x[o] -= dx * r; x[o + 1] -= dy * r; x[o + 2] -= dz * r; }
        if (mitte[i]) x[o] = 0; else if (x[o] < 0.12) x[o] = 0.12;
      }
      for (let i = 0; i < n * 3; i++) v[i] = (x[i] - vor[i]) / dt;
      zeit += dt;
    }
    const lauf = (schritte, dt = 1 / 960) => { for (let i = 0; i < schritte; i++) { if (i % 8 === 0) normalen(); schritt(dt); } };
    const tempo = () => { let s = 0; for (let i = 0; i < n * 3; i++) s += v[i] * v[i]; return Math.sqrt(s / n); };
    // Sanft in Form bringen, bevor es losgeht
    normalen(); daempf = 60; lauf(120, 1 / 1500); v.fill(0); daempf = 3; zeit = 0; normalen();
    const zugPunkt = () => { const s = new Float32Array(n), g = new Float32Array(n); for (let k = 0; k < nt; k++) if (!istBund[k]) for (let e = 0; e < 3; e++) { const i = ti[k * 3 + e]; s[i] += zug[k] * tk[k * 4]; g[i] += tk[k * 4]; } for (let i = 0; i < n; i++) s[i] /= g[i] || 1;
      for (let m = 0; m < 3; m++) { const q = s.slice(); s.fill(0); for (let k = 0; k < nt; k++) if (!istBund[k]) { const d = (q[ti[k * 3]] + q[ti[k * 3 + 1]] + q[ti[k * 3 + 2]]) / 3 * tk[k * 4]; for (let e = 0; e < 3; e++) s[ti[k * 3 + e]] += d; } for (let i = 0; i < n; i++) s[i] /= g[i] || 1; } // einzelne Punkte sagen nichts, erst die Umgebung zählt
      const fest = S.norm ?? STOFFE.wolle.quer / S.quer; for (let i = 0; i < n; i++) s[i] *= fest; return s; }; // auf Wollstoff bezogen, damit fester Denim nicht allein durch seinen Stoff rot wird
    // Was die Schneiderin ablesen würde: Bundhöhe in cm unter der Taille, Zug je Körperstelle in gf/cm, Abstand des Stoffs am Gesäß in cm
    const messen = () => {
      const zp = zugPunkt(), T0 = R.tiefer0 || R.tieferJ || 0, k = N.kante, y = (i) => x[i * 3 + 1], [vo, hi] = N.teile, hoch = (l) => l.sort((a, b) => a - b)[Math.floor(0.93 * (l.length - 1))] || 0;
      const zone = (teile, a, b, bis = 99) => { const l = []; for (const t of teile) t.pt.forEach((q, i) => { if (q[1] > a && q[1] < b && q[0] < bis) l.push(zp[t.pid[i]]); }); return hoch(l); };
      const leer = (a, b) => { let s = 0, m = 0; hi.pt.forEach((q, i) => { if (q[1] >= a && q[1] < b && q[0] > -6 && q[0] < 8) { const o = hi.pid[i] * 3; s += K.feld(x[o], x[o + 1], x[o + 2])[0]; m++; } }); return m ? s / m : 0; }, h = K.yH / 21, yS = R.yS;
      // Seite zwischen Bund und Hüftlinie, Schritt vorn und hinten, Lage der Bügelfalte über dem Fuß
      const sx = (T, y0) => T.seite.reduce((b, q) => (Math.abs(q[1] - y0) < Math.abs(b[1] - y0) ? q : b))[0], anSeite = (t, q) => q[1] > T0 + 3 * h && q[1] < 17 * h && q[0] > sx(R[t.name], q[1]) - 6, zs = [], schritt = (t) => { const l = []; t.pt.forEach((q, i) => { if (q[0] < -9 && q[1] > yS - 9 && q[1] < yS + 7) l.push(zp[t.pid[i]]); }); return hoch(l); }; let ls = 0, ns = 0, fa = 0;
      for (const t of [vo, hi]) { t.pt.forEach((q, i) => { if (!anSeite(t, q)) return; const o = t.pid[i] * 3; zs.push(zp[t.pid[i]]); ls += K.feld(x[o], x[o + 1], x[o + 2])[0]; ns++; }); const o = t.falte[t.falte.length - 1] * 3; fa += (x[o] - K.bx(x[o + 1])) / 2; }
      let bl = 0; for (const i of N.oben) bl += Math.max(0, K.feld(x[i * 3], x[i * 3 + 1], x[i * 3 + 2])[0] - DICK) / N.oben.length; // so weit steht der Bund oben ab
      return { seiteZug: hoch(zs), seiteLuft: ns ? ls / ns : 0, schrittV: schritt(vo), schrittH: schritt(hi), falte: fa, bund: bl, vorn: y(k[0]), seite: y(N.naht.seite[0]), hinten: y(k[k.length - 1]) - (K.neigung || 0), zug: zone([hi], 12, yS), bauch: zone([vo], Math.max(3 * h, R.tieferJ ? T0 + 2 : 0), 16 * h, -2), schenkel: zone([vo, hi], yS + 2, yS + 20), knie: zone([vo, hi], K.yK - 6, K.yK + 5), wade: zone([vo, hi], K.yK + 6, K.yW + 10),
        leer: (2 * leer(14 * h, 20 * h) + leer(20 * h, 24 * h)) / 3, weite: { schenkel: weite(K.yc + 4), knie: weite(K.yK), wade: weite(K.yW) } };
    };
    // Stoffpunkt für eine Marke im Bild: in einem Bereich die Stelle mit dem größten Zug, sonst der Punkt, der einer Schnittstelle am nächsten liegt
    const stelle = (teil, wo, zugig) => { const t = N.teile.find((q) => q.name === teil), zp = zugig ? zugPunkt() : null; let b = 0, w = -1e9; t.pt.forEach((q, i) => { const g = zugig ? (q[0] > wo[0] && q[0] < wo[1] && q[1] > wo[2] && q[1] < wo[3] ? zp[t.pid[i]] : -1e8) : -Math.hypot(q[0] - wo[0], q[1] - wo[1]); if (g > w) { w = g; b = t.pid[i]; } }); return b; };
    return { messen, stelle, K, N, S, x, v, n, nt, nb, nor, zug, lauf, schritt, normalen, tempo, zugPunkt, flach, rTeil, rId, rUv, rDr: Uint32Array.from(rDr), get zeit() { return zeit; }, set daempf(d) { daempf = d; } };
  }

  // Vergleichshose: Schnitt ohne Anpassung auf normaler Figur, fertig gerechnet
  const vergleich = (mass, h, art) => { const Z = anzug(koerper(mass, {}), netz(Schnitt.rechne(mass), h), art); return Z; };
  return { vergleich, STOFFE, koerper, beinMass, haut, netz, anzug, klemm, mix, sanft };
};
const Anprobe = bauAnprobe(Schnitt);
if (typeof module !== 'undefined') module.exports = Anprobe;
