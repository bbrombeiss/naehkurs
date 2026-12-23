// Zeichenwerkzeuge für die Animationen: Stoffe, Falten, Stiche, Nähfuß, Schere, Bügeleisen. Maße in cm.
const Werkbank = (function () {
  'use strict';
  const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sanft = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, n) => a + (b - a) * n;
  const zahl = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const farbe = (h, n) => { const z = n < 0 ? 0 : 255, k = Math.abs(n); return '#' + zahl(h).map((v) => Math.round(mix(v, z, k)).toString(16).padStart(2, '0')).join(''); };
  const FEST = { futter: '#F1E9D6', einlage: '#FBFAF4', papier: '#FBF8EE', nessel: '#EADFC8', metall: '#C9D0D2', holz: '#C99D6B' };
  const TINTE = '#1B2B29';
  const L = Schnitt.laenge;

  function teilweg(p, a, b) { // Ausschnitt eines Linienzugs zwischen den Anteilen a und b
    const g = L(p), von = a * g, bis = b * g, aus = []; let s = 0;
    for (let i = 1; i < p.length; i++) {
      const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), e = s + l;
      if (l > 0 && e >= von && s <= bis) {
        const q = (x) => { const n = klemm((x - s) / l); return [mix(p[i - 1][0], p[i][0], n), mix(p[i - 1][1], p[i][1], n)]; };
        if (!aus.length) aus.push(q(von)); aus.push(q(bis));
      }
      s = e;
    }
    return aus;
  }
  function ort(p, n) { // Punkt und Richtung bei Anteil n
    const g = L(p) * klemm(n); let s = 0;
    for (let i = 1; i < p.length; i++) {
      const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      if (s + l >= g || i === p.length - 1) { const k = l ? klemm((g - s) / l) : 0; return { x: mix(p[i - 1][0], p[i][0], k), y: mix(p[i - 1][1], p[i][1], k), w: Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]) }; }
      s += l;
    }
    return { x: p[0][0], y: p[0][1], w: 0 };
  }
  const versetzt = (p, d) => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + (b[1] - a[1]) / l * d, q[1] - (b[0] - a[0]) / l * d]; });
  // Spiegelt Punkte an der Linie a-b. k = 1: flach, 0: senkrecht hochgeklappt, -1: umgelegt
  function klappe(p, a, b, k) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n = [-dy / l, dx / l]; return p.map((q) => { const d = (q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]; return [q[0] + n[0] * d * (k - 1), q[1] + n[1] * d * (k - 1)]; }); }
  const eck = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const rund = (x, y, w, h, r, n = 6) => { const o = []; [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].forEach(([a, b, s]) => { for (let i = 0; i <= n; i++) { const t = (s + 90 * i / n) * Math.PI / 180; o.push([a + Math.cos(t) * r, b + Math.sin(t) * r]); } }); return o; };
  const verschoben = (p, x, y = 0) => p.map((q) => [q[0] + x, q[1] + y]);

  const muster = {};
  function gewebe(grund, art) {
    const k = grund + art; if (muster[k]) return muster[k];
    const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d'); g.fillStyle = grund; g.fillRect(0, 0, 48, 48);
    if (art === 'koeper') { g.lineWidth = 2.4; for (let i = -48; i < 96; i += 8) { g.strokeStyle = farbe(grund, 0.09); g.beginPath(); g.moveTo(i, 48); g.lineTo(i + 48, 0); g.stroke(); g.strokeStyle = farbe(grund, -0.13); g.beginPath(); g.moveTo(i + 4, 48); g.lineTo(i + 52, 0); g.stroke(); } }
    else if (art === 'leinen') { for (let i = 0; i < 48; i += 6) { g.fillStyle = farbe(grund, i % 12 ? -0.045 : 0.05); g.fillRect(i, 0, 2, 48); g.fillRect(0, i, 48, 2); } }
    else if (art === 'punkte') { g.fillStyle = farbe(grund, -0.09); for (let y = 6; y < 48; y += 12) for (let x = 6; x < 48; x += 12) { g.beginPath(); g.arc(x + (y % 24 ? 0 : 6) % 12, y, 1.7, 0, 7); g.fill(); } }
    return (muster[k] = c);
  }

  // Eine Bank zeichnet ein Bild: Ausschnitt box in ein Feld auf der Leinwand
  function bank(ctx, feld, dpr, stoffe) {
    const FARBE = { ober: stoffe.ober, links: stoffe.links, ...FEST }, ART = { ober: 'koeper', links: 'koeper', futter: 'leinen', nessel: 'leinen', einlage: 'punkte' };
    const b = { ctx, tinte: TINTE, faden: stoffe.faden, FARBE, zeit: 0, s: 1 };
    let stapel = 1;
    b.sicht = (x, y, w, h) => {
      const s = Math.min(feld.w / w, feld.h / h); b.s = s; stapel = 1;
      const ox = feld.x + feld.w / 2 - (x + w / 2) * s, oy = feld.y + feld.h / 2 - (y + h / 2) * s;
      ctx.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr); b.oben = { x: -ox / s, y: -oy / s };
      ctx.lineJoin = ctx.lineCap = 'round';
    };
    const px = b.px = (n) => n / (b.s * stapel);
    b.mit = ({ x = 0, y = 0, w = 0, k = 1, sx = 1, sy = 1, a = 1 }, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(w); ctx.scale(k * sx, k * sy); ctx.globalAlpha *= a; stapel *= k; fn(); stapel /= k; ctx.restore(); };
    const pfad = b.pfad = (p, zu) => { ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); if (zu) ctx.closePath(); };
    const aus = () => { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; };
    b.stoff = (p, art = 'ober', { h = 1, a = 1, dunkel = 0, rand = true, loch } = {}) => {
      if (a <= 0 || p.length < 3) return; const f = FARBE[art] || art;
      ctx.save(); ctx.globalAlpha *= a; pfad(p, true); if (loch) { loch.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); }
      if (h > 0) { ctx.shadowColor = `rgba(16,32,30,${0.2 + 0.05 * Math.min(h, 3)})`; ctx.shadowBlur = (3 + 5 * h) * dpr; ctx.shadowOffsetY = (1 + 2 * h) * dpr; }
      let fuell = f; if (ART[art]) { fuell = ctx.createPattern(gewebe(f, ART[art]), 'repeat'); const k = px(0.26); fuell.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0])); }
      ctx.fillStyle = fuell; ctx.fill('evenodd'); aus();
      if (dunkel) { ctx.fillStyle = dunkel > 0 ? `rgba(10,20,20,${dunkel})` : `rgba(255,255,255,${-dunkel})`; ctx.fill('evenodd'); }
      if (rand) { ctx.strokeStyle = farbe(f, zahl(f)[1] > 150 ? -0.28 : -0.4); ctx.lineWidth = px(1.1); ctx.stroke(); }
      ctx.restore();
    };
    // Klappt ein Teil um eine Linie: k läuft von 1 (flach) nach -1 (umgelegt)
    b.klappe = (p, a1, b1, k, vorn, hinten, o = {}) => b.stoff(klappe(p, a1, b1, k), k > 0 ? vorn : hinten, { h: 1 + 3 * (1 - Math.abs(k)), dunkel: 0.22 * (1 - Math.abs(k)), ...o });
    b.linie = (p, { von = 0, n = 1, f = TINTE, w = 1.6, strich, a = 1 } = {}) => {
      if (n <= von || a <= 0) return; ctx.save(); ctx.globalAlpha *= a; pfad(von > 0 || n < 1 ? teilweg(p, von, n) : p); ctx.strokeStyle = f; ctx.lineWidth = px(w); if (strich) { ctx.setLineDash(strich.map((q) => px(q))); if (strich.length > 1) ctx.lineCap = 'butt'; } ctx.stroke(); ctx.restore();
    };
    b.flaeche = (p, f, a = 1) => { ctx.save(); ctx.globalAlpha *= a; pfad(p, true); ctx.fillStyle = f; ctx.fill(); ctx.restore(); };
    b.kreide = (p, n = 1, o = {}) => b.linie(p, { n, f: '#FFFFFF', w: 2, a: 0.92, ...o });
    b.bleistift = (p, n = 1, o = {}) => b.linie(p, { n, f: '#33413F', w: 1.5, ...o });
    // Naht: Stiche der Länge l, an der Spitze läuft der Nähfuß
    b.naht = (p, n, { f = stoffe.faden, l = 0.28, w = 2, fuss = true, k = 1, a = 1 } = {}) => {
      if (n <= 0) return; const q = teilweg(p, 0, n), ll = Math.max(l, px(4.5));
      ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'butt'; ctx.setLineDash([ll * 0.72, ll * 0.28]);
      ctx.strokeStyle = 'rgba(10,20,20,.35)'; ctx.lineWidth = px(w); ctx.translate(0, px(1)); pfad(q); ctx.stroke(); ctx.translate(0, -px(1)); ctx.strokeStyle = f; pfad(q); ctx.stroke(); ctx.restore();
      if (fuss && n < 1) { const o = ort(p, n); b.fuss(o.x, o.y, o.w, k); }
    };
    // Heftstiche: länger, heller Faden
    b.heft = (p, n = 1, { f = '#FFF7E2', a = 1, l = 0.8 } = {}) => { if (n <= 0) return; const ll = Math.max(l, px(9)); ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([ll * 0.6, ll * 0.4]); ctx.lineCap = 'butt'; ctx.strokeStyle = f; ctx.lineWidth = px(2.4); pfad(teilweg(p, 0, n)); ctx.stroke(); ctx.restore(); };
    b.zickzack = (p, n = 1, { b: br = 0.35, l = 0.35, f = stoffe.faden, w = 1.6 } = {}) => { if (n <= 0) return; const g = L(p), m = Math.max(2, Math.round(g / Math.max(l, px(3)))), q = []; for (let i = 0; i <= m * n; i++) { const o = ort(p, i / m), d = (i % 2 ? 1 : -1) * Math.max(br, px(3)) / 2; q.push([o.x - Math.sin(o.w) * d, o.y + Math.cos(o.w) * d]); } b.linie(q, { f, w }); };
    b.fuss = (x, y, w, k = 1) => b.mit({ x, y, w: w + Math.PI / 2, k: px(1) * 13 * k * stapel / stapel }, () => {
      const zuck = Math.sin(b.zeit * 38) * 0.05;
      ctx.shadowColor = 'rgba(10,25,25,.35)'; ctx.shadowBlur = 10 * dpr; ctx.shadowOffsetY = 4 * dpr;
      ctx.fillStyle = '#D7DDDE'; pfad([...rund(-0.85, -1.25, 0.62, 2.1, 0.25)], true); ctx.fill(); pfad([...rund(0.23, -1.25, 0.62, 2.1, 0.25)], true); ctx.fill();
      ctx.fillStyle = '#B4BDBF'; pfad(rund(-0.85, 0.45, 1.7, 1.5, 0.28), true); ctx.fill(); aus();
      ctx.fillStyle = '#8D989A'; pfad(rund(-0.34, 1.05, 0.68, 0.7, 0.3), true); ctx.fill();
      ctx.fillStyle = '#F3F6F6'; ctx.fillRect(-0.74, -1, 0.1, 1.4); ctx.fillRect(0.34, -1, 0.1, 1.4);
      ctx.fillStyle = '#4C585A'; ctx.beginPath(); ctx.arc(0, zuck, 0.13, 0, 7); ctx.fill();
    });
    b.schere = (x, y, w, auf = 0.5 + 0.5 * Math.sin(b.zeit * 9), k = 1) => b.mit({ x, y, w, k: px(1) * 21 * k }, () => {
      ctx.shadowColor = 'rgba(10,25,25,.3)'; ctx.shadowBlur = 9 * dpr; ctx.shadowOffsetY = 4 * dpr;
      for (const v of [1, -1]) { ctx.save(); ctx.translate(-1.15, 0); ctx.rotate(v * (0.05 + auf * 0.2)); ctx.fillStyle = v > 0 ? '#C3CBCD' : '#DDE3E4'; ctx.beginPath(); ctx.moveTo(1.35, 0); ctx.lineTo(0, -0.17 * v); ctx.lineTo(-0.5, -0.1 * v); ctx.lineTo(-0.5, 0.12 * v); ctx.lineTo(0, 0.1 * v); ctx.closePath(); ctx.fill(); ctx.strokeStyle = TINTE; ctx.lineWidth = 0.22; ctx.beginPath(); ctx.ellipse(-1.05, 0.3 * v, 0.55, 0.34, v * 0.35, 0, 7); ctx.stroke(); ctx.restore(); }
      aus(); ctx.fillStyle = '#6A7678'; ctx.beginPath(); ctx.arc(-1.15, 0, 0.09, 0, 7); ctx.fill();
    });
    b.dampf = (x, y, r, n = 7, st = 1) => { ctx.save(); for (let i = 0; i < n; i++) { const p = (b.zeit * 0.55 + i / n) % 1, wx = x + Math.sin(i * 2.4 + b.zeit) * r * 0.7, wy = y - p * r * 2.1 + Math.cos(i * 4.1) * r * 0.3, rr = r * (0.22 + p * 0.55); const g = ctx.createRadialGradient(wx, wy, 0, wx, wy, rr); g.addColorStop(0, `rgba(255,255,255,${0.5 * st * Math.sin(p * Math.PI)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(wx, wy, rr, 0, 7); ctx.fill(); } ctx.restore(); };
    // Bügeleisen von oben, k in cm (Länge rund 2 × k), hoch = angehoben
    b.eisen = (x, y, w = 0, { k = 6, hoch = 0, dampf = 1, a = 1 } = {}) => {
      if (a <= 0) return; if (dampf && !hoch) b.dampf(x, y, k * 0.75, 8, dampf * a);
      b.mit({ x, y: y - hoch * k * 0.3, w, k, a }, () => {
        ctx.shadowColor = 'rgba(10,25,25,.35)'; ctx.shadowBlur = (12 + 22 * hoch) * dpr; ctx.shadowOffsetY = (5 + 22 * hoch) * dpr;
        const form = (s) => { ctx.beginPath(); ctx.moveTo(1.1 * s, 0); ctx.bezierCurveTo(0.75 * s, -0.42 * s, 0.2 * s, -0.56 * s, -0.85 * s, -0.54 * s); ctx.quadraticCurveTo(-1 * s, 0, -0.85 * s, 0.54 * s); ctx.bezierCurveTo(0.2 * s, 0.56 * s, 0.75 * s, 0.42 * s, 1.1 * s, 0); ctx.closePath(); };
        ctx.fillStyle = '#D9DFE0'; form(1); ctx.fill(); aus(); ctx.fillStyle = '#2C3E3C'; form(0.88); ctx.fill(); ctx.fillStyle = '#3C524F'; form(0.72); ctx.fill();
        ctx.strokeStyle = '#142220'; ctx.lineWidth = 0.27; ctx.beginPath(); ctx.moveTo(-0.62, 0); ctx.lineTo(0.38, 0); ctx.stroke(); ctx.strokeStyle = '#5C7470'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.6, -0.07); ctx.lineTo(0.36, -0.07); ctx.stroke();
      });
      if (dampf && !hoch) b.dampf(x + Math.cos(w) * k, y + Math.sin(w) * k, k * 0.5, 5, dampf * a);
    };
    b.steck = (x, y, w = 0, a = 1) => b.mit({ x, y, w, k: px(1), a }, () => { ctx.shadowColor = 'rgba(10,25,25,.4)'; ctx.shadowBlur = 3 * dpr; ctx.shadowOffsetY = 2 * dpr; ctx.strokeStyle = '#EEF2F2'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(10, 0); ctx.stroke(); ctx.fillStyle = '#E4572E'; ctx.beginPath(); ctx.arc(12, 0, 4, 0, 7); ctx.fill(); aus(); });
    b.nadel = (x, y, w, k = 1) => b.mit({ x, y, w, k: px(1) * 34 * k }, () => { ctx.shadowColor = 'rgba(10,25,25,.35)'; ctx.shadowBlur = 5 * dpr; ctx.shadowOffsetY = 3 * dpr; ctx.fillStyle = '#E3E9EA'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-1.5, -0.06); ctx.quadraticCurveTo(-1.62, 0, -1.5, 0.06); ctx.closePath(); ctx.fill(); aus(); ctx.fillStyle = '#5B6769'; ctx.beginPath(); ctx.ellipse(-1.42, 0, 0.09, 0.022, 0, 0, 7); ctx.fill(); });
    // Spiegelt eine ganze Szene an der Senkrechten x = m. Die Schrift bleibt lesbar, worte tauscht Beschriftungen aus.
    b.gespiegelt = (m, worte, fn) => { ctx.save(); ctx.translate(2 * m, 0); ctx.scale(-1, 1); b.flip = worte; fn(); b.flip = null; ctx.restore(); };
    b.wort = (t, x, y, { a = 1, zu, gross = 13, bg = '#FFFFFF', f = TINTE, an = 'mitte' } = {}) => {
      if (a <= 0) return; ctx.save();
      if (b.flip) { t = b.flip[t] || t; ctx.translate(2 * x, 0); ctx.scale(-1, 1); if (zu) zu = [2 * x - zu[0], zu[1]]; an = { links: 'rechts', rechts: 'links' }[an] || an; }
      ctx.globalAlpha *= a; ctx.font = `600 ${px(gross)}px "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif`;
      const z = String(t).split('\n'), w = Math.max(...z.map((q) => ctx.measureText(q).width)) + px(gross * 1.1), hh = px(gross * 1.28), h = hh * z.length + px(gross * 0.42);
      const l = an === 'links' ? x : an === 'rechts' ? x - w : x - w / 2;
      if (zu) { ctx.strokeStyle = TINTE; ctx.lineWidth = px(1.3); ctx.beginPath(); ctx.moveTo(klemm(zu[0], l, l + w), klemm(zu[1], y - h / 2, y + h / 2)); ctx.lineTo(zu[0], zu[1]); ctx.stroke(); ctx.fillStyle = TINTE; ctx.beginPath(); ctx.arc(zu[0], zu[1], px(2.8), 0, 7); ctx.fill(); }
      ctx.shadowColor = 'rgba(16,32,30,.18)'; ctx.shadowBlur = 6 * dpr; ctx.shadowOffsetY = 2 * dpr; ctx.fillStyle = bg; pfad(rund(l, y - h / 2, w, h, Math.min(h / 2, px(9))), true); ctx.fill(); aus();
      ctx.fillStyle = f; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; const auf = parseFloat(/([\d.]+)px/.exec(ctx.font)[1]) * 0.35; z.forEach((q, i) => ctx.fillText(q, l + w / 2, y - (z.length - 1) * hh / 2 + i * hh + auf)); ctx.restore();
    };
    // Maßlinie mit Endstrichen
    b.mass = (p, q, t, { a = 1, n = 1, ab = 0, gross = 12.5 } = {}) => {
      if (a <= 0 || n <= 0) return; const w = Math.atan2(q[1] - p[1], q[0] - p[0]), e = [mix(p[0], q[0], n), mix(p[1], q[1], n)], s = px(5), f = '#C2410C';
      ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = f; ctx.lineWidth = px(1.8); pfad([p, e]); ctx.stroke(); for (const r of [p, e]) { pfad([[r[0] - Math.sin(w) * s, r[1] + Math.cos(w) * s], [r[0] + Math.sin(w) * s, r[1] - Math.cos(w) * s]]); ctx.stroke(); } ctx.restore();
      if (t) b.wort(t, (p[0] + e[0]) / 2 - Math.sin(w) * px(ab), (p[1] + e[1]) / 2 + Math.cos(w) * px(ab), { a: a * klemm(n * 3 - 2), gross, f: '#9A3412' });
    };
    b.pfeil = (p, q, { f = '#C2410C', a = 1, w = 2.6 } = {}) => { if (a <= 0) return; const r = Math.atan2(q[1] - p[1], q[0] - p[0]), s = px(9); ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = f; ctx.lineWidth = px(w); pfad([p, q]); ctx.stroke(); pfad([[q[0] - Math.cos(r - 0.5) * s, q[1] - Math.sin(r - 0.5) * s], q, [q[0] - Math.cos(r + 0.5) * s, q[1] - Math.sin(r + 0.5) * s]]); ctx.stroke(); ctx.restore(); };
    b.ring = (x, y, r = 16, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a * (0.65 + 0.35 * Math.sin(b.zeit * 4)); ctx.strokeStyle = '#E4572E'; ctx.lineWidth = px(2.6); ctx.beginPath(); ctx.arc(x, y, px(r), 0, 7); ctx.stroke(); ctx.restore(); };
    // Schneidetisch mit Raster
    b.tisch = (papier) => {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.restore(); const o = b.oben, w = ctx.canvas.width / dpr / b.s, h = ctx.canvas.height / dpr / b.s;
      if (papier) { ctx.fillStyle = FEST.papier; ctx.fillRect(o.x, o.y, w, h); }
      const st = b.s > 24 ? 1 : b.s > 9 ? 2 : b.s > 4.5 ? 5 : 10; ctx.lineWidth = px(1);
      for (const [m, f] of [[1, papier ? 'rgba(60,90,85,.10)' : 'rgba(255,255,255,.34)'], [5, papier ? 'rgba(60,90,85,.17)' : 'rgba(255,255,255,.62)']]) { ctx.strokeStyle = f; ctx.beginPath(); for (let x = Math.ceil(o.x / st / m) * st * m; x < o.x + w; x += st * m) { ctx.moveTo(x, o.y); ctx.lineTo(x, o.y + h); } for (let y = Math.ceil(o.y / st / m) * st * m; y < o.y + h; y += st * m) { ctx.moveTo(o.x, y); ctx.lineTo(o.x + w, y); } ctx.stroke(); }
    };
    return b;
  }
  return { bank, klemm, sanft, mix, farbe, zahl, teilweg, ort, versetzt, klappe, eck, rund, verschoben, TINTE, FEST };
})();
