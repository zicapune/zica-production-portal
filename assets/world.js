/* ZICA World engine
   One WebGL2 layer that turns a painted background into a living 2.5D place: depth parallax (from a depth map),
   a drifting sky with far floating islands and passing ships, rippled water that reflects the sky, rolling mist,
   god rays with drifting dust, bloom, lens dirt, a cinematic colour grade and film grain.
   It watches its own frame time: it lowers its resolution, then drops extras, and finally hands back to the plain
   painted background if a device really struggles. No WebGL2 = the painted background stays, nothing breaks.
   Also: warp(), the camera-flight transition used between zones. */

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TOUCH = matchMedia('(hover:none)').matches;
export const LITE = TOUCH || innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) < 4;
const ZQ = new URLSearchParams(location.search).get('zq');   // test switch: zq=hi locks full quality (no watchdog)
const BASE = new URL('./', import.meta.url).href;
const V = 'v=62';
const url = (p) => /^https?:/.test(p) ? p : `${BASE}${p}?${V}`;

/* ---------- zone looks ---------- */
const GRADES = {
  map: { exp: 0.96, warm: 0.0, sat: 1.06, con: 1.1, lift: [0.0, 0.03, 0.045], shade: 0, zoom: 1 },
  campfire: { exp: 0.44, warm: 0.55, sat: 0.98, con: 1.1, lift: [0.025, 0.012, 0.0], shade: 0, zoom: 1.06 },
  room: { exp: 0.95, warm: 0.04, sat: 1.0, con: 1.05, lift: [0.0, 0.03, 0.045], shade: 1, zoom: 1 },
  nexus: { exp: 0.98, warm: 0.04, sat: 1.06, con: 1.06, lift: [0.0, 0.03, 0.045], shade: 0, zoom: 1 },
};

/* ---------- shared image cache (decoded once, uploaded per context) ---------- */
const IMG = new Map();
function loadImg(p) {
  const u = url(p); if (IMG.has(u)) return IMG.get(u);
  const pr = new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + p)); i.src = u; });
  IMG.set(u, pr); pr.catch(() => IMG.delete(u)); return pr;
}
function glowSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,236,190,1)'); r.addColorStop(0.18, 'rgba(255,170,70,.85)'); r.addColorStop(0.5, 'rgba(255,120,30,.25)'); r.addColorStop(1, 'rgba(255,90,20,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c;
}
function noiseCanvas() {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n);
  for (let i = 0; i < n * n * 4; i += 4) { d.data[i] = Math.random() * 255; d.data[i + 1] = Math.random() * 255; d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
  // two soft blurs turn white noise into smooth, tileable value noise
  const c2 = document.createElement('canvas'); c2.width = c2.height = n; const g2 = c2.getContext('2d');
  for (let pass = 0; pass < 2; pass++) { g2.clearRect(0, 0, n, n); g2.filter = 'blur(2px)'; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) g2.drawImage(c, x * n, y * n); g.clearRect(0, 0, n, n); g.drawImage(c2, 0, 0); }
  // stretch contrast back up
  const e = g.getImageData(0, 0, n, n); let lo = 255, hi = 0; for (let i = 0; i < e.data.length; i += 4) { lo = Math.min(lo, e.data[i]); hi = Math.max(hi, e.data[i]); }
  const k = 255 / Math.max(1, hi - lo); for (let i = 0; i < e.data.length; i++) if ((i & 3) !== 3) e.data[i] = (e.data[i] - lo) * k;
  g.putImageData(e, 0, 0); return c;
}
let NOISE = null, GLOW = null;

/* ---------- shaders ---------- */
const VS = `#version 300 es
in vec2 aP; out vec2 vUv; void main(){ vUv=aP*.5+.5; gl_Position=vec4(aP,0.,1.); }`;
/* sprite pass: draws textured rectangles in scene space into the sky buffer */
const VS_Q = `#version 300 es
in vec2 aP; uniform vec4 uR; uniform float uFlip; out vec2 vUv;
void main(){ vec2 q=aP*.5+.5; vUv=vec2(uFlip>.5?1.-q.x:q.x,q.y); vec2 s=uR.xy+q*uR.zw; gl_Position=vec4(s*2.-1.,0.,1.); }`;
const FS_Q = `#version 300 es
precision mediump float; in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec4 uTint; uniform float uA, uAdd;
void main(){ vec4 c=texture(uT,vUv); vec3 col=mix(c.rgb,uTint.rgb*c.a,uTint.a);
  if(uAdd>.5) o=vec4(c.rgb*uA,0.); else o=vec4(col*uA,c.a*uA); }`;
const FS = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform vec2 uRes,uA,uC,uPar; uniform float uT,uHz,uWater,uHasSky,uMistA,uShaftA,uDirtA,uBloom,uExp,uWarm,uSat,uCon,uShade,uGrain,uSun,uBlur,uFlash,uFlashD;
uniform vec3 uLift; uniform vec4 uShaftR;
uniform sampler2D uBg,uDepth,uSky,uNoise,uMist,uShaft,uDirt;
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec2 nz(vec2 p){ return texture(uNoise,p).rg-.5; }
vec3 base(vec2 suv, out vec2 uvb, out float bm){
  float d=texture(uDepth,suv).r; uvb=suv+uPar*(.08+.92*d);
  d=texture(uDepth,uvb).r; uvb=suv+uPar*(.08+.92*d);
  float below=uvb.y-uHz; vec3 col;
  if(uWater>.5 && below>0.){
    float k=clamp(below/(1.-uHz),0.,1.);
    vec2 wv=vec2(uvb.x*(1.+k*.6), .07/(below+.025));
    vec2 rip=nz(wv*vec2(2.2,.42)+uT*vec2(.006,.035))+nz(wv*vec2(5.,1.1)-uT*vec2(.011,.06))*.55;
    vec2 off=rip*vec2(.010,.006)*(.12+k);
    vec4 B=texture(uBg,uvb+off);
    vec3 R=vec3(0.); if(uHasSky>.5) R=texture(uSky,vec2(suv.x,2.*uHz-suv.y-.003)+rip*vec2(.026,.012)*(.2+k)).rgb;
    float fr=mix(.42,.06,smoothstep(0.,.28,below));
    col=B.rgb+R*fr*(1.-B.rgb*.85);
    float g=smoothstep(.3,.52,rip.x+rip.y*.7); col+=g*vec3(.55,.9,1.)*.16*(1.-k*.6)*(.55+.45*sin(uT*.7+uvb.x*40.));
    bm=1.;
  } else {
    vec4 B=texture(uBg,uvb); vec3 S=uHasSky>.5?texture(uSky,suv).rgb:B.rgb;
    col=mix(S,B.rgb,B.a); bm=B.a;
    if(uFlash>0.) col+=col*uFlash*smoothstep(uFlashD,0.,d)*vec3(1.2,1.35,1.6);
  }
  return col;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 suv=(p-.5*uRes)*uA+uC, uvb; float bm;
  vec3 col=base(suv,uvb,bm);
  if(uBlur>.002){ vec2 u2; float b2; for(int i=1;i<=5;i++){ col+=base(mix(suv,uC,uBlur*float(i)*.03),u2,b2); } col/=6.; }
  if(uMistA>0.){
    float band=smoothstep(uHz-.24,uHz-.05,suv.y)*(1.-smoothstep(uHz+.02,uHz+.16,suv.y));
    vec3 m1=texture(uMist,vec2(suv.x*.62+uT*.0042+uPar.x*.5,(suv.y-uHz+.22)*2.)).rgb;
    vec3 m2=texture(uMist,vec2(suv.x*1.05-uT*.0068+.37+uPar.x*.8,(suv.y-uHz+.17)*2.5)).rgb;
    vec3 m=(m1*.62+m2*.5)*band*uMistA; col=1.-(1.-col)*(1.-m);
  }
  float lm=0.;
  if(uShaftA>0.){
    vec2 sp=(suv+uPar*.3-uShaftR.xy)/uShaftR.zw;
    if(sp.x>0.&&sp.y>0.&&sp.x<1.&&sp.y<1.){
      vec3 sh=texture(uShaft,sp).rgb;
      float br=.62+.22*sin(uT*.29)+.16*sin(uT*.73+1.3);
      float du=.7+.6*texture(uNoise,sp*vec2(1.6,2.4)+vec2(uT*.008,-uT*.013)).r;
      vec3 add=sh*uShaftA*br*du*(.7+.3*(.5-uSun*.5)); col+=add; lm+=dot(add,vec3(.33))*1.6;
    }
  }
  if(uBloom>0.){ vec4 b1=textureLod(uBg,uvb,5.), b2=textureLod(uBg,uvb,3.); vec3 bl=b1.rgb*b1.a+b2.rgb*b2.a*.7; col+=max(bl-.5,0.)*uBloom; }
  if(uDirtA>0.){
    float hg=exp(-pow((suv.y-uHz)/.06,2.))*exp(-pow((suv.x-.5)/.22,2.));
    col+=texture(uDirt,p/uRes).rgb*uDirtA*(lm+hg*.55);
  }
  col*=uExp;
  col*=1.+uWarm*vec3(.12,.01,-.16);
  float l=dot(col,vec3(.2126,.7152,.0722));
  col=mix(vec3(l),col,uSat); col=(col-.5)*uCon+.5;
  col+=uLift*(1.-smoothstep(0.,.45,l));
  col+=vec3(.05,.025,-.015)*smoothstep(.55,1.,l)*(1.+uWarm);
  col-=max(col-.86,0.)*.55;
  if(uShade>0.){ float y=p.y/uRes.y; float a=mix(.5,.8,smoothstep(0.,.55,y)); a=mix(a,.94,smoothstep(.55,1.,y)); col=mix(col,vec3(.016,.04,.063),a*uShade); }
  col+=(hash(p+fract(uT*7.)*97.)-.5)*uGrain;
  o=vec4(clamp(col,0.,1.),1.);
}`;

function prog(gl, vs, fs) {
  const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const U = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); U[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, U };
}

/** createWorld(canvas, cfg) → controller, or null when WebGL2 is not available.
    cfg: { bg, depth, size:[w,h], horizon, water, sky, mist, shafts:[x,y,w,h,a]|null, dirt, bloom, storm,
           grade:'map', zoom, par:[x,y] (pixels of parallax for the nearest depth), input:()=>({px,py,ox,oy}), paused:()=>bool,
           onSun:(s)=>void, onFail:()=>void, onReady:()=>void } */
export function createWorld(canvas, cfg) {
  if (RM && !cfg.allowRM) cfg = { ...cfg, still: true };
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return null;
  let alive = true, raf = 0, ready = false, failed = false;
  const DPR = Math.min(devicePixelRatio || 1, 1.5), Q = { scale: ZQ === 'hi' ? 1 : LITE ? 0.8 : Math.min(1, 1920 / Math.max(1, innerWidth)), min: LITE ? 0.45 : 0.5, max: LITE ? 1 : Math.max(1, DPR), bloom: !LITE && cfg.bloom !== false, dirt: !LITE && cfg.dirt !== false, mist2: true, fps: cfg.still ? 8 : LITE ? 30 : 60 };
  let P, PQ; try { P = prog(gl, VS, FS); PQ = prog(gl, VS_Q, FS_Q); } catch (e) { console.warn('world shader', e); return null; }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = (src, { mip = false, rep = false, pm = false } = {}) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t;
  };
  const T = {}; let skyFB = null, skyTex = null; const SKW = LITE ? 640 : 1024, SKH = Math.round(SKW * (cfg.size[1] / cfg.size[0]));
  const G = { ...GRADES[cfg.grade || 'map'] }; let gFrom = { ...G }, gTo = G, gT0 = 0, gDur = 1;
  const zoom0 = cfg.zoom || 1.08; let arrive = cfg.arrive ? 1 : 0;
  let px = 0, py = 0, tx = 0, ty = 0, gx = 0, gy = 0, flash = 0, nextStorm = 6 + Math.random() * 10;
  const isles = cfg.sky ? [
    { s: 0, x: 0.30, y: 0.405, h: 0.125, d: 0.55, ph: 0.3 }, { s: 1, x: 0.63, y: 0.345, h: 0.10, d: 0.45, ph: 1.7 },
    { s: 2, x: 0.79, y: 0.45, h: 0.08, d: 0.35, ph: 2.9 }, { s: 1, x: 0.115, y: 0.47, h: 0.066, d: 0.3, ph: 4.1, f: 1 }, { s: 0, x: 0.47, y: 0.515, h: 0.045, d: 0.18, ph: 5.3, f: 1 }] : [];
  let SHIPT = 0, ship = null, shipAt = ZQ === 'hi' ? 1 : 5 + Math.random() * 6;

  async function init() {
    try {
      const need = [loadImg(cfg.bg), loadImg(cfg.depth)];
      if (cfg.mist) need.push(loadImg('lz/fx_mist.webp')); if (cfg.shafts) need.push(loadImg('lz/fx_shafts.webp')); if (cfg.dirt !== false) need.push(loadImg('lz/fx_dirt.webp'));
      const [bg, dp, ...rest] = await Promise.all(need); if (!alive) return;
      T.bg = tex(bg, { mip: true }); T.depth = tex(dp);
      let i = 0; if (cfg.mist) T.mist = tex(rest[i++], { rep: true }); if (cfg.shafts) T.shaft = tex(rest[i++]); if (cfg.dirt !== false) T.dirt = tex(rest[i++]);
      NOISE = NOISE || noiseCanvas(); T.noise = tex(NOISE, { rep: true });
      if (cfg.sky) {
        const [sk, i0, i1, i2, s0, s1, s2] = await Promise.all(['lz/fx_sky.webp', 'lz/fx_isle0.webp', 'lz/fx_isle1.webp', 'lz/fx_isle2.webp', 'lz/fx_ship0.webp', 'lz/fx_ship1.webp', 'lz/fx_ship2.webp'].map(loadImg)); if (!alive) return;
        T.sky = tex(sk); T.isle = [i0, i1, i2].map((x) => ({ t: tex(x, { pm: true }), a: x.naturalWidth / x.naturalHeight })); T.ship = [s0, s1, s2].map((x) => ({ t: tex(x, { pm: true }), a: x.naturalWidth / x.naturalHeight }));
        GLOW = GLOW || glowSprite(); T.glow = tex(GLOW, { pm: true });
        skyTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, skyTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SKW, SKH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        skyFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, skyFB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, skyTex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      ready = true; size(); canvas.classList.add('on'); cfg.onReady?.(); raf = requestAnimationFrame(frame);
    } catch (e) { console.warn('world init', e); fail(); }
  }
  function fail() { if (failed) return; failed = true; alive = false; cancelAnimationFrame(raf); canvas.classList.remove('on'); cfg.onFail?.(); }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(); });

  function size() { const w = Math.max(2, Math.round(canvas.clientWidth * Q.scale)), h = Math.max(2, Math.round(canvas.clientHeight * Q.scale)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }
  const ro = new ResizeObserver(() => size()); ro.observe(canvas);
  const onMove = (e) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; };
  const onTilt = (e) => { if (e.gamma == null) return; gx = Math.max(-1, Math.min(1, e.gamma / 22)); gy = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 28)); };
  if (!cfg.input && !TOUCH) addEventListener('pointermove', onMove, { passive: true });
  if (TOUCH) addEventListener('deviceorientation', onTilt, { passive: true });

  /* quality watchdog */
  let acc = 0, nF = 0, lastQ = performance.now(), lastF = 0, clock = 0, slow = 0;
  function watch(now, dt) {
    if (ZQ === 'hi') return;
    acc += dt; nF++; if (now - lastQ < 2200) return; const ms = acc / nF * 1000; acc = 0; nF = 0; lastQ = now;
    const bad = LITE ? 45 : 26, good = LITE ? 30 : 15;
    if (ms > bad) {
      slow++;
      if (Q.scale > Q.min + 0.01) { Q.scale = Math.max(Q.min, Q.scale * 0.8); size(); }
      else if (Q.bloom) Q.bloom = false; else if (Q.dirt) Q.dirt = false; else if (Q.mist2) Q.mist2 = false;
      else if (ms > (LITE ? 80 : 55) && slow > 5) fail();
    } else if (ms < good && Q.scale < Q.max - 0.01 && slow < 3) { Q.scale = Math.min(Q.max, Q.scale * 1.1); size(); }
  }

  function drawQuad(t, r, { tint = [0, 0, 0, 0], a = 1, add = 0, flip = 0 } = {}) {
    gl.uniform4f(PQ.U.uR, r[0], r[1], r[2], r[3]); gl.uniform4f(PQ.U.uTint, ...tint); gl.uniform1f(PQ.U.uA, a); gl.uniform1f(PQ.U.uAdd, add); gl.uniform1f(PQ.U.uFlip, flip);
    gl.bindTexture(gl.TEXTURE_2D, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const ASP = cfg.size[1] / cfg.size[0];   // scene height / width
  function drawSky(T_, parX, parY) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, skyFB); gl.viewport(0, 0, SKW, SKH); gl.useProgram(PQ.p); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(PQ.U.uT, 0);
    gl.disable(gl.BLEND);
    // sky plate: covers the scene top down to just below the horizon, keeps its own proportions, drifts slowly
    const hz = cfg.horizon ?? 0.6, Hs = 0.8, Ws = Hs * T.sky_a * ASP, pan = 0.18 + Math.sin(T_ * 0.021) * 0.05;
    drawQuad(T.sky, [-pan - parX * 0.05, hz + 0.04 - Hs - parY * 0.05, Ws, Hs]);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const s of isles) {
      const I = T.isle[s.s], h = s.h, w = h * I.a * ASP, x = s.x + Math.sin(T_ * 0.018 + s.ph) * 0.012 - parX * (0.1 + 0.3 * s.d), y = s.y + Math.sin(T_ * 0.35 + s.ph) * 0.0045 - parY * (0.1 + 0.3 * s.d);
      const haze = 0.55 * (1 - s.d); drawQuad(I.t, [x - w / 2, y - h / 2, w, h], { tint: [0.13, 0.36, 0.4, haze], a: 1, flip: s.f || 0 });
    }
    if (ship) {
      const k = (T_ - ship.t0) / ship.dur; if (k > 1.05) ship = null;
      else {
        const S = T.ship[ship.s], h = ship.h, w = h * S.a * ASP, x = -0.2 + k * 1.45 - parX * 0.2, y = ship.y + Math.sin(T_ * 0.8) * 0.003 - parY * 0.2;
        drawQuad(S.t, [x, y, w, h], { tint: [0.13, 0.36, 0.4, 0.35 * (1 - ship.d)], a: 0.97 });
        gl.blendFunc(gl.ONE, gl.ONE); const fl = 0.75 + 0.25 * Math.sin(T_ * 31) * Math.sin(T_ * 17.3);
        const gh = h * 0.8 * fl, gw = gh * ASP * 1.25; drawQuad(T.glow, [x + w * ship.nz - gw * 0.5, y + h * ship.ny - gh / 2, gw, gh], { add: 1, a: 0.8 * fl });
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      }
    } else if (T_ > shipAt && !cfg.still) {
      const s = Math.floor(Math.random() * 3), NZ = [[0.07, 0.47], [0.04, 0.47], [0.1, 0.5]][s];
      ship = { s, t0: ZQ === 'hi' && !SHIPT ? T_ - 15 : T_, dur: 26 + Math.random() * 16, y: 0.17 + Math.random() * 0.2, h: 0.022 + Math.random() * 0.03, d: Math.random(), nz: NZ[0], ny: NZ[1] };
      shipAt = T_ + ship.dur + 14 + Math.random() * 30; SHIPT = 1;
    }
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (document.hidden || cfg.paused?.()) { lastF = 0; return; }
    if (Q.fps < 60 && lastF && now - lastF < 1000 / Q.fps - 2) return;
    const raw = lastF ? (now - lastF) / 1000 : 0.016, dt = Math.min(0.1, raw); lastF = now; if (raw < 1) watch(now, raw);
    clock += dt; const T_ = clock;
    // input
    let ox = 0, oy = 0;
    if (cfg.input) { const I = cfg.input(); tx = I.px; ty = I.py; ox = I.ox || 0; oy = I.oy || 0; }
    const idx = cfg.still ? 0 : Math.sin(T_ * 0.17) * 0.35, idy = cfg.still ? 0 : Math.cos(T_ * 0.12) * 0.22;
    const wx = (cfg.input ? tx : tx + idx) + gx * 0.9, wy = (cfg.input ? ty : ty + idy) + gy * 0.7;
    px += (wx - px) * Math.min(1, dt * 4.5); py += (wy - py) * Math.min(1, dt * 4.5);
    // grade tween
    const gk = Math.min(1, (now - gT0) / gDur), ge = gk * gk * (3 - 2 * gk); for (const k of ['exp', 'warm', 'sat', 'con', 'shade', 'zoom']) G[k] = gFrom[k] + (gTo[k] - gFrom[k]) * ge;
    G.lift = gFrom.lift.map((v, i) => v + (gTo.lift[i] - v) * ge);
    if (arrive > 0) arrive = Math.max(0, arrive - dt / 1.5);
    const ae = arrive * arrive * arrive, zm = zoom0 * G.zoom * (1 + ae * 0.32), blur = ae * 1.0 + (cfg.blur?.() || 0);
    // lightning (room)
    if (cfg.storm && !cfg.still) { if (T_ > nextStorm) { flash = 1; nextStorm = T_ + 9 + Math.random() * 18; } flash = Math.max(0, flash - dt * 3.2); }
    const sun = Math.sin(T_ * (Math.PI * 2 / (ZQ === 'hi' ? 14 : 46))); cfg.onSun?.(sun, T_);
    const W = canvas.width, H = canvas.height, iw = cfg.size[0], ih = cfg.size[1], s = Math.max(W / iw, H / ih) * zm;
    const aX = 1 / (s * iw), aY = 1 / (s * ih), parPx = cfg.par || [60, 30];
    const parX = px * parPx[0] * Q.scale * aX, parY = py * parPx[1] * Q.scale * aY;
    if (cfg.sky && skyFB) { T.sky_a = T.sky_a || 2560 / 939; drawSky(T_, parX, parY); }
    gl.viewport(0, 0, W, H); gl.useProgram(P.p); const U = P.U;
    const bind = (name, t, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t || T.noise); gl.uniform1i(U[name], unit); };
    bind('uBg', T.bg, 0); bind('uDepth', T.depth, 1); bind('uSky', skyTex, 2); bind('uNoise', T.noise, 3); bind('uMist', T.mist, 4); bind('uShaft', T.shaft, 5); bind('uDirt', T.dirt, 6);
    gl.uniform2f(U.uRes, W, H); gl.uniform2f(U.uA, aX, aY); gl.uniform2f(U.uC, 0.5 - ox * Q.scale * aX, (cfg.cy ?? 0.5) - oy * Q.scale * aY); gl.uniform2f(U.uPar, parX, parY);
    gl.uniform1f(U.uT, T_); gl.uniform1f(U.uHz, cfg.horizon ?? 0.6); gl.uniform1f(U.uWater, cfg.water ? 1 : 0); gl.uniform1f(U.uHasSky, cfg.sky && skyFB ? 1 : 0);
    gl.uniform1f(U.uMistA, cfg.mist ? (Q.mist2 ? cfg.mist : cfg.mist * 0.7) : 0);
    const sh = cfg.shafts; gl.uniform1f(U.uShaftA, sh ? sh[4] : 0); if (sh) gl.uniform4f(U.uShaftR, sh[0], sh[1], sh[2], sh[3]);
    gl.uniform1f(U.uDirtA, Q.dirt && T.dirt ? (cfg.dirtA ?? 0.32) : 0); gl.uniform1f(U.uBloom, Q.bloom ? (cfg.bloomA ?? 0.22) : 0);
    gl.uniform1f(U.uExp, G.exp * (cfg.fire ? 1 + 0.035 * Math.sin(T_ * 9.1) * Math.sin(T_ * 5.3) : 1)); gl.uniform1f(U.uWarm, G.warm); gl.uniform1f(U.uSat, G.sat); gl.uniform1f(U.uCon, G.con);
    gl.uniform3f(U.uLift, ...G.lift); gl.uniform1f(U.uShade, G.shade); gl.uniform1f(U.uGrain, LITE ? 0.018 : 0.028); gl.uniform1f(U.uSun, sun); gl.uniform1f(U.uBlur, blur);
    gl.uniform1f(U.uFlash, flash * flash * 0.9); gl.uniform1f(U.uFlashD, 0.06);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  init();
  return {
    get ok() { return ready && !failed; },
    grade(name, ms = 1200) { const g = GRADES[name]; if (!g) return; gFrom = { ...G, lift: [...G.lift] }; gTo = g; gT0 = performance.now(); gDur = Math.max(1, ms); },
    arrive() { arrive = 1; },
    stop() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', onMove); removeEventListener('deviceorientation', onTilt); const ext = gl.getExtension('WEBGL_lose_context'); try { ext && ext.loseContext(); } catch (e) { /* ok */ } },
    quality: Q,
  };
}

/** Ready-made places */
export const PLACES = {
  map: { bg: 'lz/fx_ocean.webp', depth: 'lz/fx_depth_ocean.webp', size: [2400, 1350], horizon: 0.6, water: true, sky: true, mist: 0.42, shafts: [-0.08, -0.1, 0.72, 0.72, 0.7], grade: 'map', zoom: 1.08, par: [60, 30] },
  campfire: { bg: 'lz/fx_ocean.webp', depth: 'lz/fx_depth_ocean.webp', size: [2400, 1350], horizon: 0.6, water: true, sky: true, mist: 0.75, shafts: null, grade: 'campfire', zoom: 1.08, par: [40, 20], fire: true, dirt: false },
  room: { bg: 'lz/lz_room.webp', depth: 'lz/fx_depth_room.webp', size: [1672, 941], horizon: 0.62, water: false, sky: false, mist: 0.38, shafts: [0.2, -0.12, 0.6, 0.9, 0.35], grade: 'room', zoom: 1.06, par: [46, 22], storm: true, cy: 0.42 },
  nexus: { bg: 'nexus/world.webp', depth: 'lz/fx_depth_nexus.webp', size: [2560, 1440], horizon: 0.62, water: false, sky: false, mist: 0.45, shafts: [-0.08, -0.1, 0.7, 0.75, 0.55], grade: 'nexus', zoom: 1.07, par: [48, 24] },
};

/* ---------- camera-flight transition ---------- */
let WC = null, WX = null, wRaf = 0;
function wCanvas() {
  if (WC && WC.isConnected) return WC;
  WC = document.createElement('canvas'); WC.id = 'zwarp'; WC.setAttribute('aria-hidden', 'true');
  WC.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none;opacity:0';
  document.body.appendChild(WC); WX = WC.getContext('2d'); return WC;
}
const STREAKS = Array.from({ length: 150 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), l: 0.04 + Math.random() * 0.12, w: 0.6 + Math.random() * 1.8, c: Math.random() < 0.72 ? '150,235,255' : '255,180,100' }));
/** dir 'out': speed up and blur away (resolves when the screen is covered); 'in': arrive and settle. */
export function warp(dir = 'out', ms) {
  if (RM) return Promise.resolve();
  const root = document.documentElement; if (dir === 'out' && root.classList.contains('zw-out')) return Promise.resolve();
  const c = wCanvas(), x = WX, d = dir === 'out', dur = ms || (d ? 330 : 620), dpr = Math.min(2, devicePixelRatio || 1);
  root.style.setProperty('--zwy', Math.round(scrollY + innerHeight / 2) + 'px');
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
  root.classList.toggle('zw-lite', LITE); root.classList.remove('zw-in', 'zw-out'); void root.offsetWidth; root.classList.add(d ? 'zw-out' : 'zw-in');
  cancelAnimationFrame(wRaf);
  return new Promise((res) => {
    const t0 = performance.now(), W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2, R = Math.hypot(cx, cy);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), sp = d ? k * k : (1 - k) * (1 - k), al = d ? Math.min(1, k * 1.6) : 1 - k;
      c.style.opacity = al.toFixed(3); x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, `rgba(160,240,255,${(0.16 * sp).toFixed(3)})`); g.addColorStop(0.5, 'rgba(40,120,150,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (const s of STREAKS) {
        s.r = (s.r + (0.004 + sp * 0.05) * (0.5 + s.r)) % 1; const r0 = 0.08 + s.r * 0.95, r1 = r0 + s.l * (0.3 + sp * 2.4);
        x.strokeStyle = `rgba(${s.c},${(0.55 * sp * Math.min(1, s.r * 3)).toFixed(3)})`; x.lineWidth = s.w * (0.6 + sp);
        x.beginPath(); x.moveTo(cx + Math.cos(s.a) * r0 * R, cy + Math.sin(s.a) * r0 * R); x.lineTo(cx + Math.cos(s.a) * r1 * R, cy + Math.sin(s.a) * r1 * R); x.stroke();
      }
      if (k < 1) wRaf = requestAnimationFrame(step);
      else { if (!d) { root.classList.remove('zw-in'); x.clearRect(0, 0, W, H); c.style.opacity = '0'; } res(); }
    };
    wRaf = requestAnimationFrame(step);
  });
}
export function warpClear() { document.documentElement.classList.remove('zw-out', 'zw-in'); if (WC) WC.style.opacity = '0'; }
