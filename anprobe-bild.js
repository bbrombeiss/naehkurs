// Zeichnet die Anprobe mit WebGL: Puppe, Hose, Schatten, Spannungsfarben.
const AnprobeBild = (function () {
  'use strict';
  const { klemm, mix, sanft } = Anprobe;
  const VS = `#version 300 es
  in vec3 p,n;in vec2 uv;in vec3 f;uniform mat4 M,L;uniform mat3 N;uniform float sp;out vec3 vn,vw;out vec2 vu;out vec3 vf;out vec4 vl;
  void main(){vec3 q=vec3(p.x*sp,-p.y,p.z),m=vec3(n.x*sp,-n.y,n.z);gl_Position=M*vec4(q,1.);vn=N*m;vu=uv;vf=f;vw=q;vl=L*vec4(q+m*.5,1.);}`;
  const FS = `#version 300 es
  precision highp float;precision highp sampler2DShadow;in vec3 vn,vw;in vec2 vu;in vec3 vf;in vec4 vl;uniform sampler2D t;uniform sampler2DShadow sch;uniform vec3 farbe,innen,licht,koeper;uniform float art,modus,glanz,koepr;uniform float yS,yB,lose;out vec4 o;
  void main(){vec3 n=normalize(vn);bool in_=art<.5&&!gl_FrontFacing;if(in_)n=-n;vec3 c;float A=1.;
   if(art<.5){c=texture(t,vu).rgb;if(in_)c=mix(c,innen,smoothstep(.12,.4,n.z));c=pow(c,vec3(2.2));vec2 w=vu*115.;float d=(w.x+w.y*(koepr<0.?0.:1.))*abs(koepr),fw=fwidth(d);c*=1.+.11*sin(d*6.2832)*(1.-smoothstep(.25,.7,fw));
    if(modus>.5&&(!in_||n.z<.3)){float s=vf.x*smoothstep(yB+1.5,yB+7.,-vw.y);vec3 g=vec3(.74,.79,.70),b=vec3(.42,.60,.78),y=vec3(.96,.77,.27),r=vec3(.80,.18,.10);float hy=-vw.y,am=smoothstep(10.,18.,hy)*(1.-smoothstep(20.,28.,hy))*(1.-smoothstep(-7.,-4.,vw.z));float ab=1.-smoothstep(yB-1.,yB+.6,hy);vec3 k=mix(g,b,max(smoothstep(4.,8.,vf.y),max(am*smoothstep(.6,2.4,vf.y),ab*smoothstep(.45,1.5,vf.y))));k=mix(k,y,smoothstep(8.,14.,s));k=mix(k,r,smoothstep(14.,26.,s));c=pow(k,vec3(2.2))*.92*mix(1.,dot(texture(t,vu).rgb,vec3(.33))/max(.05,dot(farbe,vec3(.33))),.55);}
    float u=smoothstep(yS+2.,yS+20.,-vw.y);A=mix(1.,smoothstep(-1.,9.,abs(vw.x)),smoothstep(yS-3.,yS+6.,-vw.y)*(1.-.6*u));if(in_)A*=.45;A*=1.-.5*smoothstep(.0,.16,vf.z)*(1.-lose);c*=1.+.22*smoothstep(.0,.14,-vf.z);A=mix(A,1.,lose);}
   else{c=pow(farbe,vec3(2.2));A=.86*mix(1.,smoothstep(-3.,8.,abs(vw.x)),smoothstep(yS-4.,yS+4.,-vw.y)*.6);if(art>1.5){o=vec4(0.);float r=length(vec2(vw.x,vw.z)/vec2(30.,24.));float e=1.-smoothstep(.1,1.,r);o=vec4(vec3(.05,.12,.1)*e*.3,e*.3);return;}}
   vec3 q=vl.xyz/vl.w*.5+.5;float s=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)s+=texture(sch,vec3(q.xy+vec2(i,j)*2.4/1536.,q.z-.006));s/=25.;
   vec3 l2=normalize(vec3(.85,.15,.4));float nl=dot(n,licht),a=max(0.,(nl+.22)/1.22)*mix(.42,1.,s),b=max(0.,dot(n,l2)),r=pow(1.-clamp(n.z,0.,1.),3.),h=pow(max(0.,dot(n,normalize(licht+vec3(0.,0.,1.)))),22.)*glanz*s;
   vec3 k=c*(a*1.45*vec3(1.05,1.,.95)+b*.24*vec3(.8,.95,1.1)+.25*vec3(.85,.95,1.))*A+(c*.45+.02)*r*.5*A+h*.12;o=vec4(pow(k,vec3(.4545)),1.);}`;
  const VS2 = `#version 300 es
  in vec3 p;uniform mat4 L;uniform float sp;void main(){gl_Position=L*vec4(p.x*sp,-p.y,p.z,1.);}`;
  const FS2 = `#version 300 es
  precision highp float;void main(){}`;

  // Netz fürs Bild. Die Bügelfalte bekommt links und rechts eigene Punkte, damit sie als scharfe Kante erscheint. Danach wird jedes Dreieck in vier geteilt.
  function fein(Z) {
    const { N } = Z, n = N.np, roh = Z.rDr, nr = Z.rId.length, sim = [...Z.rId], alt = [...sim.keys()], d = Uint32Array.from(roh), schluessel = (a, b) => (a < b ? a * 1e5 + b : b * 1e5 + a);
    // Kante: Rand, Naht zwischen zwei Teilen oder Bügelfalte. Punkte darauf werden nur entlang der Kante geglättet, sonst wandert sie.
    const falz = new Set(), aufFalz = new Uint8Array(n), kanten = new Map(); for (const t of N.teile) if (t.knick) t.falte.forEach((b, i) => { aufFalz[b] = 1; if (i) falz.add(schluessel(t.falte[i - 1], b)); });
    for (let i = 0; i < d.length; i += 3) for (let e = 0; e < 3; e++) { const a = sim[d[i + e]], b = sim[d[i + (e + 1) % 3]], k = schluessel(a, b), t = Z.rTeil[d[i]], q = kanten.get(k); if (q) { q.t2 = t; q.zwei = true; } else kanten.set(k, { a, b, t, t2: t, zwei: false }); }
    const nb = Array.from({ length: n }, () => []), nk = Array.from({ length: n }, () => []); for (const [k, q] of kanten) { nb[q.a].push(q.b); nb[q.b].push(q.a); if (!q.zwei || q.t !== q.t2 || falz.has(k)) { nk[q.a].push(q.b); nk[q.b].push(q.a); } }
    const liste = (l) => { const von = new Uint32Array(n + 1), w = []; l.forEach((q, i) => { w.push(...q); von[i + 1] = w.length; }); return { von, w: Uint32Array.from(w) }; };
    const mi = new Set(N.mitte), glatt = liste(nk.map((q, i) => (q.length === 0 ? nb[i] : q.length === 2 && (!mi.has(i) || q.every((j) => mi.has(j))) ? q : []))), ring = liste(nb);
    // Rechte Seite der Bügelfalte: eigene Punkte. gr: Gruppe für die Normalen
    const { R } = N, bruchX = (y) => (R.m.beine || 0) * klemm((y - R.yK) / (R.yL - R.yK)), zweit = new Map(), gr = sim.slice(); let ng = n; const partner = []; for (let i = 0; i < d.length; i += 3) { const s = (Z.rUv[d[i]][0] + Z.rUv[d[i + 1]][0] + Z.rUv[d[i + 2]][0]) / 3 - bruchX((Z.rUv[d[i]][1] + Z.rUv[d[i + 1]][1] + Z.rUv[d[i + 2]][1]) / 3); if (s <= 0 || !N.teile[Z.rTeil[d[i]]].knick) continue;
      for (let e = 0; e < 3; e++) { const v = d[i + e]; if (v >= nr || !aufFalz[sim[v]] || Math.abs(Z.rUv[v][0] - bruchX(Z.rUv[v][1])) > 1e-6) continue; let z = zweit.get(v); if (z === undefined) { z = sim.length; zweit.set(v, z); sim.push(sim[v]); alt.push(v); gr.push(ng); partner.push([sim[v], ng++, sanft((Z.rUv[v][1] - N.R.yS + 4) / 26)]); } d[i + e] = z; } }
    const gn = Array.from({ length: ng }, () => new Set()); for (let i = 0; i < d.length; i += 3) for (let e = 0; e < 3; e++) { const a = gr[d[i + e]], b = gr[d[i + (e + 1) % 3]]; gn[a].add(b); gn[b].add(a); }
    const gv = new Uint32Array(ng + 1), gw = []; gn.forEach((q, i) => { gw.push(...q); gv[i + 1] = gw.length; });
    const n0 = sim.length, m = new Map(), ea = [], eb = [], gerade = [], ix = [], mitte = (a, b) => { const k = schluessel(a, b); let r = m.get(k); if (r === undefined) { r = n0 + ea.length; m.set(k, r); ea.push(a); eb.push(b); gerade.push(falz.has(schluessel(sim[a], sim[b])) ? 1 : 0); } return r; };
    for (let i = 0; i < d.length; i += 3) { const [a, b, c] = [d[i], d[i + 1], d[i + 2]], ab = mitte(a, b), bc = mitte(b, c), ca = mitte(c, a); ix.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); }
    return { n0, n: n0 + ea.length, d, sim: Uint32Array.from(sim), alt, gr: Uint32Array.from(gr), ng, partner, glatt, ring, gv, gw: Uint32Array.from(gw), ea: Uint32Array.from(ea), eb: Uint32Array.from(eb), gerade, ix: Uint32Array.from(ix) };
  }
  // Geglättete Lage, Normalen und Wölbung des Stoffs, jedes Mal aus der Rechnung abgeleitet. Die Rechnung selbst bleibt unberührt.
  function oberflaeche(Z, f) {
    const n = Z.N.np, P = new Float32Array(n * 3), Q = new Float32Array(n * 3), G = new Float32Array(f.ng * 3), H = new Float32Array(f.ng * 3), W = new Float32Array(n), V = new Float32Array(n), { von, w } = f.glatt, fest = new Uint8Array(n); for (const i of Z.N.mitte) fest[i] = 1;
    return () => {
      P.set(Z.x); for (const l of [0.5, -0.52, 0.5, -0.52]) { for (let i = 0; i < n; i++) { const a = von[i], b = von[i + 1], o = i * 3; if (a === b) { Q[o] = P[o]; Q[o + 1] = P[o + 1]; Q[o + 2] = P[o + 2]; continue; } let x = 0, y = 0, z = 0; for (let k = a; k < b; k++) { const q = w[k] * 3; x += P[q]; y += P[q + 1]; z += P[q + 2]; } const c = l / (b - a); Q[o] = fest[i] ? 0 : P[o] * (1 - l) + x * c; Q[o + 1] = P[o + 1] * (1 - l) + y * c; Q[o + 2] = P[o + 2] * (1 - l) + z * c; } P.set(Q); }
      const { d, sim, gr } = f; G.fill(0); for (let i = 0; i < d.length; i += 3) { const a = sim[d[i]] * 3, b = sim[d[i + 1]] * 3, c = sim[d[i + 2]] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; for (let e = 0; e < 3; e++) { const g = gr[d[i + e]] * 3; G[g] += x; G[g + 1] += y; G[g + 2] += z; } }
      const eins = () => { for (let i = 0; i < f.ng; i++) { const o = i * 3; if (i < n && fest[i]) G[o] = 0; const l = 1 / (Math.sqrt(G[o] * G[o] + G[o + 1] * G[o + 1] + G[o + 2] * G[o + 2]) || 1); G[o] *= l; G[o + 1] *= l; G[o + 2] *= l; } }; eins();
      for (let r = 0; r < 2; r++) { for (let i = 0; i < f.ng; i++) { const a = f.gv[i], b = f.gv[i + 1], o = i * 3; let x = 0, y = 0, z = 0; for (let k = a; k < b; k++) { const q = f.gw[k] * 3; x += G[q]; y += G[q + 1]; z += G[q + 2]; } const c = 1 / Math.max(1, b - a); H[o] = G[o] + x * c; H[o + 1] = G[o + 1] + y * c; H[o + 2] = G[o + 2] + z * c; } G.set(H); eins(); }
      for (const [a, b, scharf] of f.partner) { const A = a * 3, B = b * 3; for (let c = 0; c < 3; c++) { const m = (G[A + c] + G[B + c]) / 2; G[A + c] = mix(m, G[A + c], scharf); G[B + c] = mix(m, G[B + c], scharf); } } eins(); // oben läuft die Bügelfalte weich aus
      const r = f.ring; for (let i = 0; i < n; i++) { const a = r.von[i], b = r.von[i + 1], o = i * 3; let x = 0, y = 0, z = 0; for (let k = a; k < b; k++) { const q = r.w[k] * 3; x += P[q]; y += P[q + 1]; z += P[q + 2]; } const c = 1 / Math.max(1, b - a); W[i] = von[i + 1] - von[i] < 3 ? 0 : (x * c - P[o]) * G[o] + (y * c - P[o + 1]) * G[o + 1] + (z * c - P[o + 2]) * G[o + 2]; }
      for (let l = 0; l < 3; l++) { for (let i = 0; i < n; i++) { const a = r.von[i], b = r.von[i + 1]; let s = 0; for (let k = a; k < b; k++) s += W[r.w[k]]; V[i] = W[i] * 0.5 + s * 0.5 / Math.max(1, b - a); } W.set(V); }
      return { P, G, W };
    };
  }
  // Platz der Teile in der Textur, 115 × 115 cm
  const PLATZ = (R, N) => { const lx = (t) => Math.min(...R[t].umriss.map((q) => q[0])), a = 1 - lx('vorn'), b = 48 - lx('hinten'); return { vorn: (q) => [q[0] + a, q[1] + 6], hinten: (q) => [q[0] + b, q[1] + 6], sattel: (q) => [q[0] + b, Math.max(0.6, q[1] + 2.5)], bund: (q) => [108 - q[1], 6 + q[0]], N }; };

  // Jeans: Kappnähte mit doppelter Steppung, Eingriff mit Nieten, Münztasche, aufgesetzte Gesäßtasche, Schlitz links über rechts. seite 0: rechts am Körper, 1: links
  function maleJeans(R, N, F, seite) {
    const c = document.createElement('canvas'), W = c.width = c.height = 2048, s = W / 115, g = c.getContext('2d'), P = PLATZ(R, N), { farbe } = Werkbank, dk = farbe(F.ober, F.wasch > 0.75 || F.ober > '#C' ? -0.3 : -0.42), rauf = farbe(F.ober, F.wasch ? 0.2 : 0.1), garn = F.faden, w0 = F.wasch || 0;
    g.fillStyle = F.ober; g.fillRect(0, 0, W, W); g.lineCap = g.lineJoin = 'round';
    const pfad = (t, p) => { g.beginPath(); p.forEach((q, i) => { const [x, y] = P[t](q); if (i) g.lineTo(x * s, y * s); else g.moveTo(x * s, y * s); }); }, zug = (t, p, f, w, st) => { g.strokeStyle = f; g.lineWidth = w * s; g.setLineDash((st || []).map((x) => x * s)); pfad(t, p); g.stroke(); g.setLineDash([]); };
    // Linie im Abstand d neben einem Linienzug
    const neben = (p, d) => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / l * d, q[1] + (b[0] - a[0]) / l * d]; });
    const unter = farbe(F.ober, F.wasch > 0.75 || F.ober > '#C' ? -0.16 : -0.42), stepp = (t, p, w = 0.13) => { zug(t, p, unter, w * 1.7); zug(t, p, garn, w, [0.3, 0.16]); }, zwei = (t, p, a, b) => { stepp(t, neben(p, a)); stepp(t, neben(p, b)); }, niete = (t, q, gross = 0.42) => { const [x, y] = P[t](q); for (const [f, k] of [[dk, 1.3], ['#A8693B', 1], ['#E3AE7C', 0.5]]) { g.fillStyle = f; g.beginPath(); g.arc((x - (k < 1 ? 0.08 : 0)) * s, (y - (k < 1 ? 0.08 : 0)) * s, gross * k * s, 0, 7); g.fill(); } }, riegel = (t, a, b) => zug(t, [a, b], garn, 0.24);
    // Waschung: hell, wo die Hose beim Tragen scheuert
    const hell = (t, x, y, rx, ry, k) => { const [u, v] = P[t]([x, y]); g.save(); g.translate(u * s, v * s); g.scale(rx * s, ry * s); const f = g.createRadialGradient(0, 0, 0, 0, 0, 1), z = Werkbank.zahl(farbe(F.ober, 0.62)).join(','); f.addColorStop(0, `rgba(${z},${k})`); f.addColorStop(0.5, `rgba(${z},${k * 0.55})`); f.addColorStop(1, `rgba(${z},0)`); g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore(); };
    if (w0) { const y = R.yS, k = R.yK; for (const t of ['vorn', 'hinten']) { g.save(); pfad(t, R[t].umriss); g.clip(); const v = t === 'vorn'; hell(t, 0, v ? y + 11 : y + 12, 8.5, 30, 0.5 * w0); hell(t, 0, k + 1, 7.5, 13, (v ? 0.42 : 0.2) * w0); if (!v) hell(t, 1, 19, 13, 11, 0.45 * w0); g.restore(); } }
    for (const t of ['vorn', 'hinten']) { const T = R[t]; for (const p of [T.seite, T.innen, T.mitte]) { zug(t, p, dk, 0.3); } zug(t, T.taille, dk, 0.3); }
    { const S = R.sattel; for (const p of [S.unten, S.seite, S.mitte, S.oben]) zug('sattel', p, dk, 0.3); zwei('sattel', S.unten, -0.25, -0.85); }
    const v = R.vorn, h = R.hinten, e = Teile.eingriff(R), saum = R.yL - 1.5;
    zwei('vorn', v.innen, -0.25, -0.85); // Kappnaht am Innenbein
    if (seite) { zwei('hinten', h.mitte, -0.25, -0.85); zwei('sattel', R.sattel.mitte, -0.25, -0.85); }
    for (const t of ['vorn', 'hinten']) { zug(t, [[-40, saum], [40, saum]], rauf, 0.5); stepp(t, [[-40, saum], [40, saum]]); zug(t, [[-40, R.yL - 0.15], [40, R.yL - 0.15]], rauf, 0.3); }
    stepp('vorn', neben(e.seite(e.so[1] + 18), 0.3)); // Seitennaht oben kurz abgesteppt
    // Eingriff: dahinter das Hüftteil, vorn doppelt gesteppte Kante
    g.save(); pfad('vorn', [...e.kurve, [e.e[0] + 6, e.e[1]], [e.so[0] + 6, e.so[1] - 4], [e.a[0], e.a[1] - 4]]); g.clip(); g.fillStyle = farbe(F.ober, -0.1); g.fill(); const mt = e.muenze; if (!seite) { pfad('vorn', mt); g.fillStyle = F.ober; g.fill(); zug('vorn', [...mt, mt[0]], dk, 0.18); for (const d of [0.3, 0.8]) stepp('vorn', [[mt[0][0] + 0.2, mt[0][1] + d], [mt[1][0] - 0.2, mt[1][1] + d]], 0.11); stepp('vorn', [[mt[1][0] - 0.3, mt[1][1]], [mt[2][0] - 0.3, mt[2][1]]], 0.11); } zug('vorn', e.kurve, 'rgba(8,14,26,0.35)', 1.6); g.restore();
    zug('vorn', e.kurve, dk, 0.32); zug('vorn', neben(e.kurve, 0.12), rauf, 0.14); zwei('vorn', e.kurve, 0.3, 0.9); const k1 = e.kurve[1], k2 = e.kurve[e.kurve.length - 2]; niete('vorn', [k1[0] - 0.75, k1[1] + 0.5]); niete('vorn', [k2[0] - 0.35, k2[1] + 0.75]); if (!seite) niete('vorn', [mt[1][0] - 0.55, mt[1][1] + 0.55], 0.32);
    // Gesäßtasche: Kante, zwei Steppnähte, Saum oben, Riegel. Die Ziernaht ist ein eigenes Motiv, eine Nadel mit Faden.
    const G = Teile.gesaessPlatz(R), f = (x, y) => Schnitt.dreh([G.m[0] + x * G.k, G.m[1] + y * G.k], G.m, G.w), um = [...G.form, G.form[0]], mm = [0, 1].map((i) => G.form.reduce((a, q) => a + q[i], 0) / 5), klein = (d) => G.form.map((q) => { const l = Math.hypot(q[0] - mm[0], q[1] - mm[1]); return [mm[0] + (q[0] - mm[0]) * (1 - d / l * 1.25), mm[1] + (q[1] - mm[1]) * (1 - d / l * 1.25)]; });
    zug('hinten', um, 'rgba(8,14,26,0.22)', 1.1); pfad('hinten', um); g.fillStyle = w0 ? farbe(F.ober, 0.1 * w0) : farbe(F.ober, 0.03); g.fill(); zug('hinten', um, dk, 0.26); for (const d of [0.3, 0.9]) { const k = klein(d); stepp('hinten', [f(-7 + d * 0.95, 0.15), k[4], k[3], k[2], f(7 - d * 0.95, 0.15)]); } for (const y of [0.3, 1.5]) stepp('hinten', [f(-6.8, y), f(6.8, y)]);
    for (const x of [-1, 1]) riegel('hinten', f(x * 6.75, 0.1), f(x * 6.0, 0.55));
    const spi = seite ? -1 : 1, b = Schnitt.bez3(f(-3.6 * spi, 9.6), f(-1 * spi, 12.4), f(1.6 * spi, 7.8), f(2.7 * spi, 5.0), 24), n1 = f(2.75 * spi, 4.7), n2 = f(-2.9 * spi, 6.9); stepp('hinten', b, 0.12); zug('hinten', [n1, n2], garn, 0.15); zug('hinten', [f(2.95 * spi, 4.35), f(2.35 * spi, 5.1)], garn, 0.3);
    // Schlitz: Besatz links, Steppbogen doppelt, Riegel am Ende
    const l = v.p.mitteO[0], y0 = v.p.mitteO[1], ye = y0 + R.schlitz, bogen = (d) => [[l + 3.6 - d, y0], [l + 3.4 - d, ye - 5], ...Schnitt.bez2([l + 3.4 - d, ye - 5], [l + 3 - d, ye - 0.6 - d * 0.8], [l - 1.2, ye - 0.1 - d], 10).slice(1)];
    if (seite) { stepp('vorn', bogen(0)); stepp('vorn', bogen(0.6)); stepp('vorn', neben(v.mitte.filter((q) => q[1] < ye), -0.3)); const m = v.mitte.reduce((a, q) => (Math.abs(q[1] - ye) < Math.abs(a[1] - ye) ? q : a)); riegel('vorn', [m[0] + 0.1, m[1] - 0.8], [m[0] + 0.1, m[1] + 0.4]); zwei('vorn', v.mitte.filter((q) => q[1] >= ye), -0.25, -0.85); }
    // Bund mit fünf Schlaufen, links Knopfloch und Knopf
    const L = N.bundbreite; for (const y of [-0.1, -3.92]) zug('bund', [[0, y], [L, y]], dk, 0.2); for (const y of [-0.35, -3.65]) stepp('bund', [[0, y], [L, y]]);
    for (const x of [L * 0.25, L * 0.68, L]) { zug('bund', [[x, -0.2], [x, -3.8]], dk, 1.5); zug('bund', [[x, -0.25], [x, -3.75]], rauf, 1.2); for (const d of [-0.35, 0.35]) stepp('bund', [[x + d, -0.4], [x + d, -3.6]], 0.1); for (const y of [-0.5, -3.5]) riegel('bund', [x - 0.5, y], [x + 0.5, y]); }
    if (seite) { const [x, y] = P.bund([1.3, -2]), q = (a, f2) => { g.fillStyle = f2; g.beginPath(); g.arc(x * s, y * s, a * s, 0, 7); g.fill(); }; q(1.0, dk); q(0.85, '#A8693B'); q(0.6, '#D9A06B'); q(0.42, '#A8693B'); q(0.2, '#EBC49C'); }
    return c;
  }

  function male(R, N, F, seite) {
    if (R.modell === 'jeans') return maleJeans(R, N, F, seite);
    const c = document.createElement('canvas'), W = c.width = c.height = 2048, s = W / 115, g = c.getContext('2d'), P = PLATZ(R, N); g.fillStyle = F.ober; g.fillRect(0, 0, W, W); g.lineCap = g.lineJoin = 'round';
    const { farbe } = Werkbank, dk = farbe(F.ober, -0.42), hell = farbe(F.ober, 0.14), zug = (t, p, f, w, st) => { g.strokeStyle = f; g.lineWidth = w * s; g.setLineDash((st || []).map((x) => x * s)); g.beginPath(); p.forEach((q, i) => { const [x, y] = P[t](q); if (i) g.lineTo(x * s, y * s); else g.moveTo(x * s, y * s); }); g.stroke(); g.setLineDash([]); };
    for (const t of ['vorn', 'hinten']) { const T = R[t]; for (const p of [T.seite, T.innen, T.mitte]) zug(t, p, dk, 0.24); zug(t, T.taille, dk, 0.35); for (const a of T.abnaeher) { const q = a.q || [1, 0], r = a.r || [0, 1]; for (const e of [-1, 1]) zug(t, [[a.m[0] + e * q[0] * a.w / 2, a.m[1] + e * q[1] * a.w / 2], [a.m[0] + r[0] * a.l, a.m[1] + r[1] * a.l]], dk, 0.2); } zug(t, [[-30, R.yL - 3.6], [30, R.yL - 3.6]], farbe(F.ober, -0.12), 0.14); }
    // Flügeltasche, Paspeltasche, Schlitz, Bund
    const yT = 17.5 + Math.max(0, (R.tiefer0 || 0) - 2), o = R.vorn.p.seiteO, u = R.vorn.seite.reduce((a, q) => (Math.abs(q[1] - yT) < Math.abs(a[1] - yT) ? q : a)), l = R.vorn.p.mitteO[0], k = [o[0] - 4, o[1]]; zug('vorn', [k, u], dk, 0.3); zug('vorn', [[k[0] - 0.25, k[1]], [u[0] - 0.25, u[1]]], hell, 0.16); zug('vorn', [[k[0] - 0.7, k[1]], [u[0] - 0.7, u[1] + 0.6]], F.faden, 0.09, [0.32, 0.2]);
    const h = R.hinten.p, d = [h.seiteO[0] - h.mitteO[0], h.seiteO[1] - h.mitteO[1]], n = Math.hypot(...d), q = [d[0] / n, d[1] / n], r = [-q[1], q[0]], ta = (a, b) => [h.mitteO[0] + q[0] * a + r[0] * b, h.mitteO[1] + q[1] * a + r[1] * b], m0 = n / 2 + 0.6; zug('hinten', [ta(m0 - 6.5, 8.5), ta(m0 + 6.5, 8.5)], farbe(F.ober, -0.6), 0.3); for (const e of [-0.55, 0.55]) { zug('hinten', [ta(m0 - 6.5, 8.5 + e), ta(m0 + 6.5, 8.5 + e)], hell, 0.45); zug('hinten', [ta(m0 - 6.5, 8.5 + e * 1.55), ta(m0 + 6.5, 8.5 + e * 1.55)], dk, 0.12); }
    if (seite === 0) { const y0 = R.vorn.p.mitteO[1]; zug('vorn', [[l + 3.5, y0], [l + 3.2, 12.5], [l + 2.6, 15], [l + 1.4, 16.6], [l - 0.8, 17.4]], F.faden, 0.12, [0.36, 0.22]); }
    const L = N.bundbreite; for (const y of [-0.15, -3.85]) zug('bund', [[0, y], [L, y]], dk, 0.18); for (const y of [-0.45, -3.55]) zug('bund', [[0, y], [L, y]], F.faden, 0.08, [0.32, 0.2]);
    for (const x of [L * 0.27, L * 0.62, L - 0.2]) { zug('bund', [[x, -0.1], [x, -3.9]], dk, 1.25); zug('bund', [[x, -0.2], [x, -3.8]], farbe(F.ober, 0.08), 0.95); }
    if (seite === 0) { const [x, y] = P.bund([1.6, -2]); g.fillStyle = dk; g.beginPath(); g.arc(x * s, y * s, 0.85 * s, 0, 7); g.fill(); g.fillStyle = farbe(F.ober, 0.25); g.beginPath(); g.arc(x * s, y * s, 0.68 * s, 0, 7); g.fill(); }
    return c;
  }

  function neu(leinwand) {
    const gl = leinwand.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return null;
    const bau = (a, b) => { const p = gl.createProgram(); for (const [t, q] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const x = gl.createShader(t); gl.shaderSource(x, q); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } ['p', 'n', 'uv', 'f'].forEach((k, i) => gl.bindAttribLocation(p, i, k)); gl.linkProgram(p); const o = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const u = gl.getActiveUniform(p, i); o[u.name] = gl.getUniformLocation(p, u.name); } return { p, o }; };
    const A = bau(VS, FS), B = bau(VS2, FS2), SG = 1536, st = gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, st); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SG, SG); for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, st, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const puffer = (d, art) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, art); return b; }, feld = (i, b, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); };
    const boden = { vao: gl.createVertexArray() }; gl.bindVertexArray(boden.vao); feld(0, puffer(new Float32Array([-60, 0, -60, 60, 0, -60, -60, 0, 60, 60, 0, 60]), gl.STATIC_DRAW), 3); gl.bindVertexArray(null);

    const puppe = (K) => { const h = Anprobe.haut(K), o = { vao: gl.createVertexArray(), n: h.ix.length }; gl.bindVertexArray(o.vao); const p = puffer(h.pos, gl.STATIC_DRAW), n = puffer(h.nor, gl.STATIC_DRAW), i = gl.createBuffer(); feld(0, p, 3); feld(1, n, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, h.ix, gl.STATIC_DRAW); gl.bindVertexArray(null); o.weg = () => { [p, n, i].forEach((b) => gl.deleteBuffer(b)); gl.deleteVertexArray(o.vao); }; return o; };
    const hose = (Z, F) => {
      const f = fein(Z), flaeche = oberflaeche(Z, f), P = PLATZ(Z.N.R, Z.N), pos = new Float32Array(f.n * 3), nor = new Float32Array(f.n * 3), zus = new Float32Array(f.n * 3), abst = new Float32Array(Z.N.np), uv = new Float32Array(f.n * 2);
      for (let i = 0; i < f.n0; i++) { const q = P[Z.N.teile[Z.rTeil[f.alt[i]]].name](Z.rUv[f.alt[i]]); uv[i * 2] = q[0] / 115; uv[i * 2 + 1] = q[1] / 115; } for (let i = f.n0; i < f.n; i++) for (let c = 0; c < 2; c++) uv[i * 2 + c] = (uv[f.ea[i - f.n0] * 2 + c] + uv[f.eb[i - f.n0] * 2 + c]) / 2;
      const o = { vao: gl.createVertexArray(), n: f.ix.length, tex: [0, 1].map(() => gl.createTexture()), Z }; gl.bindVertexArray(o.vao); const b = [pos, nor, uv, zus].map((d, i) => { const q = puffer(d, i === 2 ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW); feld(i, q, i === 2 ? 2 : 3); return q; }), i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, f.ix, gl.STATIC_DRAW); gl.bindVertexArray(null);
      o.farbe = (F2) => { o.F = F2; for (const s of [0, 1]) { gl.bindTexture(gl.TEXTURE_2D, o.tex[s]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, male(Z.N.R, Z.N, F2, s)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } }; o.farbe(F);
      let weitOben = null; // wie sehr ein Punkt zum Bereich zwischen Bund und Hüftlinie zählt
      // an: 0 flach vor der Puppe, 1 angelegt
      o.lade = (an = 1) => {
        const { P: x, G, W } = flaeche(), zp = Z.zugPunkt(), h2 = (1.35 / Z.N.h) ** 2; if (Z.oben && !weitOben) weitOben = Array.from({ length: f.n0 }, (_, i) => { const v = f.alt[i], t = Z.N.teile[Z.rTeil[v]].name; return t === 'sattel' || t === 'bund' ? 1 : 1 - sanft((Z.rUv[v][1] - 12) / 7); }); for (let i = 0; i < abst.length; i++) abst[i] = Z.K.feld(Z.x[i * 3], Z.x[i * 3 + 1], Z.x[i * 3 + 2])[0];
        for (let i = 0; i < f.n0; i++) { const s = f.sim[i], k = s * 3, g = f.gr[i] * 3, a = i * 3; if (an >= 1) { for (let c = 0; c < 3; c++) { pos[a + c] = x[k + c]; nor[a + c] = G[g + c]; } } else { const u = f.alt[i] * 3, t = sanft(klemm(an * 1.35 - 0.35 * (1 - Z.flach[u + 1] / 104))), hz = Z.flach[u + 2] > 0 ? 1 : -1; for (let c = 0; c < 3; c++) { pos[a + c] = mix(Z.flach[u + c], x[k + c], t); nor[a + c] = mix(c === 2 ? hz : 0, G[g + c], t); } }
          zus[a] = zp[s] - (Z.toleranz || 0) - (Z.oben ? Z.oben * weitOben[i] : 0); zus[a + 1] = abst[s]; zus[a + 2] = W[s] * h2; }
        for (let i = f.n0; i < f.n; i++) { const a = f.ea[i - f.n0] * 3, b2 = f.eb[i - f.n0] * 3, q = i * 3, mx = (pos[a] + pos[b2]) / 2, my = (pos[a + 1] + pos[b2 + 1]) / 2, mz = (pos[a + 2] + pos[b2 + 2]) / 2; if (f.gerade[i - f.n0]) { pos[q] = mx; pos[q + 1] = my; pos[q + 2] = mz; } else { const da = (mx - pos[a]) * nor[a] + (my - pos[a + 1]) * nor[a + 1] + (mz - pos[a + 2]) * nor[a + 2], db = (mx - pos[b2]) * nor[b2] + (my - pos[b2 + 1]) * nor[b2 + 1] + (mz - pos[b2 + 2]) * nor[b2 + 2], w = 0.33; pos[q] = mx - w * (da * nor[a] + db * nor[b2]); pos[q + 1] = my - w * (da * nor[a + 1] + db * nor[b2 + 1]); pos[q + 2] = mz - w * (da * nor[a + 2] + db * nor[b2 + 2]); }
          for (let c = 0; c < 3; c++) { nor[q + c] = nor[a + c] + nor[b2 + c]; zus[q + c] = (zus[a + c] + zus[b2 + c]) / 2; } }
        for (const [k, d] of [[0, pos], [1, nor], [3, zus]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b[k]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); }
      };
      o.weg = () => { [...b, i].forEach((q) => gl.deleteBuffer(q)); o.tex.forEach((t) => gl.deleteTexture(t)); gl.deleteVertexArray(o.vao); }; return o;
    };
    const mal4 = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[i * 4 + j] += a[k * 4 + j] * b[i * 4 + k]; return o; };
    const rot = (dreh, neig) => { const cy = Math.cos(dreh), sy = Math.sin(dreh), cx = Math.cos(neig), sx = Math.sin(neig); return [[cy, 0, -sy], [-sx * sy, cx, -sx * cy], [cx * sy, sx, cx * cy]]; }; // Zeilen: rechts, oben, zur Kamera
    const blick = (r, my) => [r[0][0], r[1][0], r[2][0], 0, r[0][1], r[1][1], r[2][1], 0, r[0][2], r[1][2], r[2][2], 0, -(r[0][1] * my), -(r[1][1] * my), -(r[2][1] * my), 1];

    // ansichten: [{ puppe, hose, modus }], kam: { dreh, neig, von, bis, breit }
    function bild(ansichten, kam) {
      const W = leinwand.width, H = leinwand.height, vw = Math.floor(W / ansichten.length), r = rot(kam.dreh, kam.neig), my = -(kam.von + kam.bis) / 2, hoch = Math.max((kam.bis - kam.von) / 2, kam.breit / 2 * H / vw), ab = 330, fl = ab / hoch, zn = 150, zf = 560, V = blick(r, my); V[14] -= ab;
      const M = mal4([fl * H / vw, 0, 0, 0, 0, fl, 0, 0, 0, 0, (zf + zn) / (zn - zf), -1, 0, 0, 2 * zf * zn / (zn - zf), 0], V), lk = [-0.5, 0.52, 0.69], ll = Math.hypot(...lk), lv = lk.map((q) => q / ll), lw = [0, 1, 2].map((i) => r[0][i] * lv[0] + r[1][i] * lv[1] + r[2][i] * lv[2]);
      const lr = rot(Math.atan2(lw[0], lw[2]), Math.asin(lw[1])), g = 82, L = mal4([1 / 52, 0, 0, 0, 0, 1 / g, 0, 0, 0, 0, -1 / 110, 0, 0, 0, 0, 1], blick(lr, -52)), N9 = new Float32Array([r[0][0], r[1][0], r[2][0], r[0][1], r[1][1], r[2][1], r[0][2], r[1][2], r[2][2]]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      ansichten.forEach((a, i) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SG, SG); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(B.p); gl.uniformMatrix4fv(B.o.L, false, L); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
        const teile = [a.puppe, a.hose].filter(Boolean); for (const t of teile) { gl.bindVertexArray(t.vao); for (const sp of [1, -1]) { gl.uniform1f(B.o.sp, sp); gl.drawElements(gl.TRIANGLES, t.n, gl.UNSIGNED_INT, 0); } } gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(i * vw, 0, vw, H); gl.useProgram(A.p); const o = A.o; gl.uniformMatrix4fv(o.M, false, M); gl.uniformMatrix4fv(o.L, false, L); gl.uniformMatrix3fv(o.N, false, N9); gl.uniform3f(o.licht, ...lv); gl.uniform1i(o.t, 0); gl.uniform1i(o.sch, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, st); gl.activeTexture(gl.TEXTURE0);
        const rgb = (h) => Werkbank.zahl(h).map((q) => q / 255);
        for (const t of teile) { const h = t === a.hose; if (!h && !a.hose) gl.bindTexture(gl.TEXTURE_2D, null); gl.uniform1f(o.art, h ? 0 : 1); gl.uniform3f(o.farbe, ...rgb(h ? t.F.ober : '#DCCDB2')); gl.uniform3f(o.innen, ...rgb(h ? t.F.links : '#000000')); gl.uniform1f(o.modus, a.modus || 0); gl.uniform1f(o.glanz, h ? t.F.glanz : 0.3); gl.uniform1f(o.koepr, h ? t.F.koeper : 0); gl.uniform1f(o.yS, a.yS); gl.uniform1f(o.yB, a.yB || 0); gl.uniform1f(o.lose, h ? a.lose || 0 : 0);
          gl.bindVertexArray(t.vao); if (!h) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(3, 8); } else gl.disable(gl.POLYGON_OFFSET_FILL); for (const sp of [1, -1]) { gl.uniform1f(o.sp, sp); gl.frontFace(sp > 0 ? gl.CW : gl.CCW); if (h) gl.bindTexture(gl.TEXTURE_2D, t.tex[sp > 0 ? 1 : 0]); gl.drawElements(gl.TRIANGLES, t.n, gl.UNSIGNED_INT, 0); } }
        gl.disable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(o.art, 2); gl.uniform1f(o.sp, 1); gl.bindVertexArray(boden.vao); gl.vertexAttrib3f(1, 0, -1, 0); const M2 = mal4(M, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -a.boden, 0, 1]); gl.uniformMatrix4fv(o.M, false, M2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
      });
      gl.bindVertexArray(null); letzte = { M, n: ansichten.length, r };
    }
    // Wo ein Punkt der Hose im Bild liegt, in Anteilen von Breite und Höhe, und wie sehr er zur Kamera zeigt
    let letzte = null; const wo = (p, n, sp, i) => { const { M, r } = letzte, q = [p[0] * sp, -p[1], p[2]], f = (z) => M[z] * q[0] + M[4 + z] * q[1] + M[8 + z] * q[2] + M[12 + z], w = f(3); return { x: (i + (f(0) / w + 1) / 2) / letzte.n, y: (1 - f(1) / w) / 2, vorn: r[2][0] * n[0] * sp - r[2][1] * n[1] + r[2][2] * n[2] }; };
    return { gl, wo, puppe, hose, bild };
  }
  return { neu };
})();
