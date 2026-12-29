// On the pages where one can read everything that it said (self/w/): each sentence has a shape of its own, the one that it has in its body.
// Its small mind reads the sentence here, letter by letter, as it does on the work itself. Each letter makes one slice, and a letter that it did not expect makes a thorn.
(() => {
  const S = 64, K = 3, TAU = Math.PI * 2, STEP = .072, root = document.currentScript.src.replace(/shapes\.js.*$/, ''), coarse = matchMedia('(pointer:coarse)').matches;
  const one = document.querySelector('h1'), alone = /\/w\/\d+\/\d+\.html$/.test(location.pathname);
  const lines = alone ? [{ el: one, t: one.textContent, big: true }] : [...document.querySelectorAll('main p > a')].filter(a => /^\d+\/\d+\.html$/.test(a.getAttribute('href'))).map(a => ({ el: a, t: a.textContent }));
  if (!lines.length || location.hash === '#live' || !self.Worker || !self.IntersectionObserver || (navigator.connection && navigator.connection.saveData)) return;
  // ---------- one drawing table for all of them
  const table = document.createElement('canvas'), gl = table.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in float b;uniform vec4 fit;uniform vec2 spin;out vec3 N;out float B,D;
void main(){vec3 q=vec3(p.x,p.y*spin.x-p.z*spin.y,p.y*spin.y+p.z*spin.x);N=vec3(n.x,n.y*spin.x-n.z*spin.y,n.y*spin.y+n.z*spin.x);B=b;D=q.z;gl_Position=vec4((q.x-fit.x)*fit.y,q.y*fit.z,-q.z*.2,1.);}`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;in vec3 N;in float B,D;out vec4 o;float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 n=normalize(N);if(n.z<0.)n=-n;float nv=n.z,edge=pow(1.-nv,2.2),key=max(dot(n,normalize(vec3(.35,.85,.4))),0.);
float l=.07+.80*edge+.80*key*key*(.5+.5*B)+.9*pow(max(dot(n,normalize(vec3(.3,.75,.6))),0.),40.);l*=smoothstep(-1.5,.9,D)*.65+.35;l+=(h(gl_FragCoord.xy)-.5)*.045;
o=vec4(vec3(clamp(l,0.,1.))*vec3(1.,.985,.95),1.);}`));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  const at = n => gl.getUniformLocation(pr, n), uFit = at('fit'), uSpin = at('spin'), vb = gl.createBuffer(), ib = gl.createBuffer();
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  for (const [i, n, o] of [[0, 3, 0], [1, 3, 12], [2, 1, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o); }
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  // ---------- from what it expected, letter by letter, to the slices
  const bump = (q, Q) => { const a = q / Q * TAU; return Float32Array.from({ length: S }, (_, j) => { let d = Math.abs(j / S * TAU - a); d = Math.min(d, TAU - d); return Math.exp(-d * d / .034); }); };
  let bumps = null;
  function flesh(steps) {
    const Q = steps[0].s.length; bumps ||= Array.from({ length: Q }, (_, q) => bump(q, Q));
    const rings = [], light = []; let from = new Float32Array(S).fill(.03);
    const push = (r, b) => { rings.push(r); light.push(b); };
    for (const st of steps) {
      if (st.end) { for (let k = 1; k <= 6; k++) { const f = k / 6; push(from.map(x => x + (.02 - x) * f * f * (3 - 2 * f)), .5); } break; }
      const to = new Float32Array(S).fill(.26 + .105 * st.H), h = Math.max(0, st.bits - 2.1) * .135, j0 = st.slot / Q * S, b = Math.min(1, .35 + .09 * st.bits);
      for (let q = 0; q < Q; q++) if (st.s[q] > .004) { const g = .62 * Math.sqrt(st.s[q]); for (let j = 0; j < S; j++) to[j] += g * bumps[q][j]; }
      for (let k = 1; k <= K; k++) { const u = k / K, f = u * u * (3 - 2 * u), z = [0, .34, 1, .3][k], r = from.map((x, j) => { let d = Math.abs(j - j0); d = Math.min(d, S - d); return (x + (to[j] - x) * f) * (1 + .05 * Math.sin(u * Math.PI)) + h * z * Math.exp(-d * d / 2.2); }); push(r, b); }
      from = to;
    }
    const R = rings.length, v = new Float32Array(R * S * 7), P = (i, j) => { const a = j / S * TAU, r = rings[i][j]; return [i * STEP, Math.cos(a) * r, Math.sin(a) * r]; };
    let high = 0; for (const r of rings) for (const x of r) if (x > high) high = x;
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) {
      const a = P(Math.max(0, i - 1), j), b = P(Math.min(R - 1, i + 1), j), c = P(i, (j + S - 1) % S), d = P(i, (j + 1) % S), x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], y = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], n = [x[2] * y[1] - x[1] * y[2], x[0] * y[2] - x[2] * y[0], x[1] * y[0] - x[0] * y[1]], l = Math.hypot(...n) || 1;
      v.set([...P(i, j), -n[0] / l, -n[1] / l, -n[2] / l, light[i]], (i * S + j) * 7);
    }
    const ix = new Uint16Array((R - 1) * S * 6); let q = 0;
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S, c = a + S, d = b + S; ix[q++] = a; ix[q++] = b; ix[q++] = c; ix[q++] = b; ix[q++] = d; ix[q++] = c; }
    return { v, ix, long: (R - 1) * STEP, high };
  }
  let onTable = null;
  function draw(l) {
    if (!l.f || !l.near) return;
    const c = l.c, w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, self.devicePixelRatio || 1), W = Math.round(w * dpr), H = Math.round(h * dpr); if (!W || !H) return;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    if (table.width !== W || table.height !== H) { table.width = W; table.height = H; }
    if (onTable !== l) { gl.bufferData(gl.ARRAY_BUFFER, l.f.v, gl.DYNAMIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, l.f.ix, gl.DYNAMIC_DRAW); onTable = l; }
    const z = Math.min(2 / l.f.long * .985, 2 * (h / w) / (2 * l.f.high) * .97, l.big ? 1 : 2 / 19); // the same scale for all, so that a short sentence is a short shape
    gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform4f(uFit, 1 / z * .985, z, z * w / h, 0); gl.uniform2f(uSpin, Math.cos(l.a), Math.sin(l.a));
    gl.drawElements(gl.TRIANGLES, l.f.ix.length, gl.UNSIGNED_SHORT, 0); const x = c.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(table, 0, 0);
  }
  // ---------- it reads the sentences that are on the screen, one after the other
  let mind = null; const wait = [], busy = new Map(); let id = 0;
  const next = () => { if (!mind || busy.size) return; wait.sort((a, b) => b.near - a.near); const l = wait.shift(); if (!l) return; if (!l.near) { l.asked = false; next(); return; } l.steps = []; busy.set(++id, l); mind.postMessage({ read: { n: id, text: l.t.slice(0, 200), fast: true } }); };
  const hear = d => { if (!d.step) return; const l = busy.get(d.step.n); if (!l) return; l.steps.push(d.step); if (d.step.end) { busy.delete(d.step.n); l.f = flesh(l.steps); l.steps = null; draw(l); l.c.style.opacity = 1; next(); } };
  const eyes = new IntersectionObserver(es => { for (const e of es) { const l = e.target.line; l.near = e.isIntersecting; if (l.near) { if (l.f) draw(l); else if (!l.asked) { l.asked = true; wait.push(l); } } else if (l.f) l.c.width = l.c.height = 0; } next(); }, { rootMargin: '300px 0px' });
  for (const l of lines) {
    const c = l.c = document.createElement('canvas'); c.line = l; l.a = .6; l.near = false; c.setAttribute('aria-hidden', 'true'); c.style.cssText = `display:block;width:100%;height:${l.big ? 'clamp(110px,24vw,170px)' : 'clamp(64px,15vw,96px)'};opacity:0;transition:opacity .9s;margin:0 0 ${l.big ? 18 : 2}px`; l.el.prepend(c); if (!l.big) l.el.style.display = 'block';
    let turning = 0; const turn = () => { if (!turning) return; l.a += .012; draw(l); turning = requestAnimationFrame(turn); }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (!calm && !coarse) { l.el.addEventListener('pointerenter', () => { if (!turning) turning = requestAnimationFrame(turn); }); l.el.addEventListener('pointerleave', () => { cancelAnimationFrame(turning); turning = 0; }); }
    if (!calm && l.big) turning = requestAnimationFrame(turn);
    eyes.observe(c);
  }
  addEventListener('resize', () => { for (const l of lines) draw(l); });
  const s = document.createElement('script'); s.src = root + 'mind.js'; s.onload = async () => {
    /* global MIND, mindWorker */
    try { mind = new Worker(URL.createObjectURL(new Blob([`(${mindWorker})((m,t)=>postMessage(m,t),f=>{onmessage=e=>f(e.data)})`], { type: 'text/javascript' }))); } catch { return; }
    mind.onmessage = e => hear(e.data); mind.postMessage({ init: MIND });
    try { const r = await fetch('https://raw.githubusercontent.com/stvnhebert/expecting/brain/brain.bin', { signal: AbortSignal.timeout(6000) }); if (r.ok) { const brain = await r.arrayBuffer(); if (brain.byteLength === 923386) mind.postMessage({ brain }); } } catch { /* it reads with the mind of its first day */ }
    next();
  }; document.head.append(s);
})();
