// Zeichnet die Anprobe mit WebGL: Puppe, Hose, Schatten, Spannungsfarben.
const AnprobeBild = (function () {
  'use strict';
  const { klemm, mix, sanft } = Anprobe;
  const VS = `#version 300 es
  in vec3 p,n;in vec2 uv;in vec2 f;uniform mat4 M,L;uniform mat3 N;uniform float sp;out vec3 vn,vw;out vec2 vu,vf;out vec4 vl;
  void main(){vec3 q=vec3(p.x*sp,-p.y,p.z),m=vec3(n.x*sp,-n.y,n.z);gl_Position=M*vec4(q,1.);vn=N*m;vu=uv;vf=f;vw=q;vl=L*vec4(q+m*.5,1.);}`;
  const FS = `#version 300 es
  precision highp float;precision highp sampler2DShadow;in vec3 vn,vw;in vec2 vu,vf;in vec4 vl;uniform sampler2D t;uniform sampler2DShadow sch;uniform vec3 farbe,innen,licht,koeper;uniform float art,modus,glanz,koepr;uniform float yS,yB,lose;out vec4 o;
  void main(){vec3 n=normalize(vn);bool in_=art<.5&&!gl_FrontFacing;if(in_)n=-n;vec3 c;float A=1.;
   if(art<.5){c=in_?innen:texture(t,vu).rgb;c=pow(c,vec3(2.2));vec2 w=vu*115.;float d=(w.x+w.y*(koepr<0.?0.:1.))*abs(koepr),fw=fwidth(d);c*=1.+.11*sin(d*6.2832)*(1.-smoothstep(.25,.7,fw));
    if(modus>.5&&!in_){float s=vf.x*smoothstep(yB+1.5,yB+7.,-vw.y);vec3 g=vec3(.74,.79,.70),b=vec3(.42,.60,.78),y=vec3(.96,.77,.27),r=vec3(.80,.18,.10);float hy=-vw.y,am=smoothstep(10.,18.,hy)*(1.-smoothstep(20.,28.,hy))*(1.-smoothstep(-7.,-4.,vw.z));float ab=1.-smoothstep(yB-1.,yB+.6,hy);vec3 k=mix(g,b,max(smoothstep(4.,8.,vf.y),max(am*smoothstep(.6,2.4,vf.y),ab*smoothstep(.45,1.5,vf.y))));k=mix(k,y,smoothstep(8.,14.,s));k=mix(k,r,smoothstep(14.,26.,s));c=pow(k,vec3(2.2))*.92*mix(1.,dot(texture(t,vu).rgb,vec3(.33))/max(.05,dot(farbe,vec3(.33))),.55);}
    float u=smoothstep(yS+2.,yS+20.,-vw.y);A=mix(1.,smoothstep(-1.,9.,abs(vw.x)),smoothstep(yS-3.,yS+6.,-vw.y)*(1.-.6*u));if(in_)A*=.45;A=mix(A,1.,lose);}
   else{c=pow(farbe,vec3(2.2));A=.86*mix(1.,smoothstep(-3.,8.,abs(vw.x)),smoothstep(yS-4.,yS+4.,-vw.y)*.6);if(art>1.5){o=vec4(0.);float r=length(vec2(vw.x,vw.z)/vec2(30.,24.));float e=1.-smoothstep(.1,1.,r);o=vec4(vec3(.05,.12,.1)*e*.3,e*.3);return;}}
   vec3 q=vl.xyz/vl.w*.5+.5;float s=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)s+=texture(sch,vec3(q.xy+vec2(i,j)*2.4/1536.,q.z-.006));s/=25.;
   vec3 l2=normalize(vec3(.85,.15,.4));float nl=dot(n,licht),a=max(0.,(nl+.22)/1.22)*mix(.42,1.,s),b=max(0.,dot(n,l2)),r=pow(1.-max(0.,n.z),3.),h=pow(max(0.,dot(n,normalize(licht+vec3(0.,0.,1.)))),22.)*glanz*s;
   vec3 k=c*(a*1.45*vec3(1.05,1.,.95)+b*.24*vec3(.8,.95,1.1)+.25*vec3(.85,.95,1.))*A+(c*.45+.02)*r*.5*A+h*.12;o=vec4(pow(k,vec3(.4545)),1.);}`;
  const VS2 = `#version 300 es
  in vec3 p;uniform mat4 L;uniform float sp;void main(){gl_Position=L*vec4(p.x*sp,-p.y,p.z,1.);}`;
  const FS2 = `#version 300 es
  precision highp float;void main(){}`;

  // Verfeinerung für ein glattes Bild: jedes Dreieck in vier, Kantenmitten auf die gewölbte Fläche gezogen
  function fein(Z) {
    const d = Z.rDr, n0 = Z.rId.length, m = new Map(), ea = [], eb = [], ix = [], mitte = (a, b) => { const k = a < b ? a * 1e5 + b : b * 1e5 + a; let r = m.get(k); if (r === undefined) { r = n0 + ea.length; m.set(k, r); ea.push(a); eb.push(b); } return r; };
    for (let i = 0; i < d.length; i += 3) { const [a, b, c] = [d[i], d[i + 1], d[i + 2]], ab = mitte(a, b), bc = mitte(b, c), ca = mitte(c, a); ix.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); }
    return { n0, n: n0 + ea.length, ea: Uint32Array.from(ea), eb: Uint32Array.from(eb), ix: Uint32Array.from(ix) };
  }
  // Platz der Teile in der Textur, 115 × 115 cm
  const PLATZ = (R, N) => { const lx = (t) => Math.min(...R[t].umriss.map((q) => q[0])), a = 1 - lx('vorn'), b = 48 - lx('hinten'); return { vorn: (q) => [q[0] + a, q[1] + 6], hinten: (q) => [q[0] + b, q[1] + 6], bund: (q) => [108 - q[1], 6 + q[0]], N }; };

  function male(R, N, F, seite) {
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
      const f = fein(Z), P = PLATZ(Z.N.R, Z.N), pos = new Float32Array(f.n * 3), nor = new Float32Array(f.n * 3), zus = new Float32Array(f.n * 2), uv = new Float32Array(f.n * 2);
      for (let i = 0; i < f.n0; i++) { const q = P[Z.N.teile[Z.rTeil[i]].name](Z.rUv[i]); uv[i * 2] = q[0] / 115; uv[i * 2 + 1] = q[1] / 115; } for (let i = f.n0; i < f.n; i++) for (let c = 0; c < 2; c++) uv[i * 2 + c] = (uv[f.ea[i - f.n0] * 2 + c] + uv[f.eb[i - f.n0] * 2 + c]) / 2;
      const o = { vao: gl.createVertexArray(), n: f.ix.length, tex: [0, 1].map(() => gl.createTexture()), Z }; gl.bindVertexArray(o.vao); const b = [pos, nor, uv, zus].map((d, i) => { const q = puffer(d, i === 2 ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW); feld(i, q, i < 2 ? 3 : 2); return q; }), i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, f.ix, gl.STATIC_DRAW); gl.bindVertexArray(null);
      o.farbe = (F2) => { o.F = F2; for (const s of [0, 1]) { gl.bindTexture(gl.TEXTURE_2D, o.tex[s]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, male(Z.N.R, Z.N, F2, s)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } }; o.farbe(F);
      // an: 0 flach vor der Puppe, 1 angelegt
      o.lade = (an = 1) => {
        const { x, nor: N3, rId } = Z, zp = Z.zugPunkt(), e = an >= 1 ? 1 : 0;
        for (let i = 0; i < f.n0; i++) { const k = rId[i] * 3, a = i * 3; if (e) { for (let c = 0; c < 3; c++) { pos[a + c] = x[k + c]; nor[a + c] = N3[k + c]; } } else { const t = sanft(klemm(an * 1.35 - 0.35 * (1 - Z.flach[a + 1] / 104))), hz = Z.flach[a + 2] > 0 ? 1 : -1; for (let c = 0; c < 3; c++) { pos[a + c] = mix(Z.flach[a + c], x[k + c], t); nor[a + c] = mix(c === 2 ? hz : 0, N3[k + c], t); } }
          zus[i * 2] = zp[rId[i]] - (Z.toleranz || 0); zus[i * 2 + 1] = Z.K.feld(x[k], x[k + 1], x[k + 2])[0]; }
        for (let i = f.n0; i < f.n; i++) { const a = f.ea[i - f.n0] * 3, b2 = f.eb[i - f.n0] * 3, q = i * 3, mx = (pos[a] + pos[b2]) / 2, my = (pos[a + 1] + pos[b2 + 1]) / 2, mz = (pos[a + 2] + pos[b2 + 2]) / 2, da = (mx - pos[a]) * nor[a] + (my - pos[a + 1]) * nor[a + 1] + (mz - pos[a + 2]) * nor[a + 2], db = (mx - pos[b2]) * nor[b2] + (my - pos[b2 + 1]) * nor[b2 + 1] + (mz - pos[b2 + 2]) * nor[b2 + 2], w = 0.33; pos[q] = mx - w * (da * nor[a] + db * nor[b2]); pos[q + 1] = my - w * (da * nor[a + 1] + db * nor[b2 + 1]); pos[q + 2] = mz - w * (da * nor[a + 2] + db * nor[b2 + 2]); for (let c = 0; c < 3; c++) nor[q + c] = nor[a + c] + nor[b2 + c]; for (let c = 0; c < 2; c++) zus[i * 2 + c] = (zus[a / 3 * 2 + c] + zus[b2 / 3 * 2 + c]) / 2; }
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
          gl.bindVertexArray(t.vao); for (const sp of [1, -1]) { gl.uniform1f(o.sp, sp); gl.frontFace(sp > 0 ? gl.CW : gl.CCW); if (h) gl.bindTexture(gl.TEXTURE_2D, t.tex[sp > 0 ? 1 : 0]); gl.drawElements(gl.TRIANGLES, t.n, gl.UNSIGNED_INT, 0); } }
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(o.art, 2); gl.uniform1f(o.sp, 1); gl.bindVertexArray(boden.vao); gl.vertexAttrib3f(1, 0, -1, 0); const M2 = mal4(M, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -a.boden, 0, 1]); gl.uniformMatrix4fv(o.M, false, M2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
      });
      gl.bindVertexArray(null);
    }
    return { gl, puppe, hose, bild };
  }
  return { neu };
})();
