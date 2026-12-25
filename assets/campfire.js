/* Story Campfire — the batch writes the story the game follows.
   Opens over Level Zero (same shadow root). Every story, reaction, sticker and comment is stored in Supabase
   (prod.lz_stories …) and copied to the Admin sheet tab "Level Zero Stories" by the bridge. */
const V = 'v=60';
const STK = [['🔥', 'This is fire!'], ['😍', 'Love it'], ['🤯', 'Mind-blowing'], ['😱', 'Scary, in a good way'], ['😂', 'Made me laugh'], ['👏', 'Well written'], ['💡', 'Smart idea'], ['🎮', 'I want to play this!']];
const GENRES = ['Mystery', 'Adventure', 'Horror', 'Sci-fi', 'Fantasy', 'Action', 'Comedy', 'Survival', 'Stealth', 'Puzzle', 'Drama', 'Hopeful', 'Post-apocalyptic', 'Romance'];
const LISTS = {
  world: ['World', 'where it happens', ['an abandoned underground research lab', 'an overgrown sci-fi station full of giant trees', 'a chain of floating islands above a storm', 'a flooded city lit by neon', 'desert ruins hiding a glowing core', 'a frozen outpost at the edge of the map', 'a volcanic forge city']],
  hero: ['The hero', 'who the player is', ['a night-shift engineer who can hear machines think', 'a courier with a broken jetpack', 'a rookie security robot', 'a lost student on a school trip', 'a retired pilot pulled back for one last job', 'twin explorers who never agree']],
  goal: ['Wants', 'what they are trying to do', ['to escape before the levels flood', 'to find a missing friend', 'to restore power floor by floor', 'to deliver the last seed vault', 'to uncover what really happened here', 'to protect the last living creature']],
  wall: ['In the way', 'what stops them', ['an AI that still follows orders from twenty years ago', 'a storm that rises every night', 'creatures that wake when the lights come on', 'a rival crew racing for the same prize', 'the clock: one hour of oxygen left', 'their own fear of the dark']],
  twist: ['The twist', 'what changes everything', ['the voice guiding them is their own, recorded years ago', 'the villain was trying to save everyone', 'the place itself is alive', 'it was all a training simulation', 'the hero caused the disaster']],
  end: ['The ending', 'how it closes', ['they escape, but leave something precious behind', 'they stay behind as the new guardian', 'they free everyone trapped inside', 'they open the door to the next game', 'a cliffhanger: the lights go out again']] };
const PARTS = ['world', 'hero', 'goal', 'wall', 'twist', 'end'];
const PICO = { world: '🌍', hero: '🦸', goal: '🎯', wall: '🧱', twist: '🌀', end: '🏁', descr: '📝' };
const PNAME = { world: 'World', hero: 'The hero', goal: 'Wants', wall: 'In the way', twist: 'The twist', end: 'The ending', descr: 'Description' };
const TITLES = ['The Last Signal', 'Roots of the Machine', 'Floor Zero', 'The Quiet Reactor', 'Neon Tide', 'Echo Station', 'The Seed Vault', 'Lights Out'];
const REACT = [[1, '💗', 'Love it', 'up'], [2, '〜', 'Maybe', 'may'], [-1, '✎', 'Change it', 'down'], [-2, '✕', 'Drop it', 'rej']];
const score = (q) => (q ? 2 * (q.up || 0) + (q.may || 0) - (q.down || 0) - 2 * (q.rej || 0) : 0);
const when = (t) => { if (!t) return ''; const d = new Date(t), n = new Date(), tm = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toLowerCase(), y = new Date(n); y.setDate(n.getDate() - 1);
  return d.toDateString() === n.toDateString() ? tm + ' · today' : d.toDateString() === y.toDateString() ? tm + ' · yesterday' : tm + ' · ' + d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
const NAMES = ['Mira', 'Arjun', 'Kavya', 'Rio', 'Zane', 'Isha', 'Kai', 'Noor'];
// a free-text description, arranged into short points automatically
const points = (t) => { const L = String(t || '').split(/\n+/).map((x) => x.replace(/^\s*[-•*\d.)]+\s*/, '').trim()).filter(Boolean);
  const P = L.length > 1 ? L : (L[0] || '').split(/(?<=[.!?])\s+(?=[A-Z0-9])/).map((x) => x.trim()).filter(Boolean); return P.slice(0, 12); };
const HUES = ['#43d6e8', '#ffcf5a', '#c77dff', '#5dffb0', '#ff7ab6', '#7aa8ff', '#ff9a3c', '#9fe8ff'];
const LVS = [0, 2, 4, 6, 9, 12];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : '');
const logline = (s) => (s.hero && s.goal ? `${s.heroName ? s.heroName + ', ' + s.hero + ',' : cap(s.hero)} wants ${s.goal}${s.wall ? ', but ' + s.wall : ''}${s.world ? ', in ' + s.world : ''}.`
  : [s.hero && cap((s.heroName ? s.heroName + ', ' : '') + s.hero), s.goal && (s.hero ? 'wants ' : 'The hero wants ') + s.goal, s.world && 'in ' + s.world, s.wall && 'but ' + s.wall, s.twist && 'twist: ' + s.twist].filter(Boolean).join(', ') || String(s.descr || '').split(/\n|(?<=[.!?])\s/)[0] || 'A rough story idea');
let cssP = null;
const FLAME = `precision mediump float;uniform float t;uniform vec2 r;uniform float s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/r;float y=uv.y*1.05;float x=(uv.x-.5)*1.6/max(.35,s);
 float T=t*2.3;float nz=fbm(vec2(x*3.6,y*4.2-T))+.5*fbm(vec2(x*7.,y*8.-T*1.7))-.25;
 x+=(nz-.5)*.28*y;
 float cone=1.-smoothstep(0.,1.,abs(x)*1.75/(1.1-y*.95+.02));
 float f=cone*(1.-y*1.05);
 f=f*1.5-.24+(nz-.5)*(.5+1.1*y);
 f=clamp(f*smoothstep(0.,.35,cone),0.,1.);
 f*=smoothstep(0.,.16+.05*(nz-.5),uv.y);
 vec3 c=vec3(1.35*f,1.05*f*f*f+.12*f,pow(f,7.)*.9);
 c=mix(vec3(.9,.18,.02)*f,c,smoothstep(.05,.45,f));
 gl_FragColor=vec4(c,clamp(f*1.3,0.,1.));}`;
/* a small live flame for any canvas (used at the foot of the production tree) */
export function mountFlame(cv) {
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true }); if (!gl) return null;
  const sh = (tp, src) => { const o = gl.createShader(tp); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FLAME)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const uT = gl.getUniformLocation(pr, 't'), uR = gl.getUniformLocation(pr, 'r'), uS = gl.getUniformLocation(pr, 's');
  return (T, sc) => { gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(uT, T); gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uS, sc); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
}

export async function openCampfire(ctx) {
  const { sb, event, R, url, toast, people, ideas, sound, onClose, preview } = ctx; const IDX0 = () => { IDX.clear(); ideas.forEach((d, i) => IDX.set(d.id, i)); };
  if (!cssP) cssP = fetch(`assets/campfire.css?${V}`).then((r) => r.text());
  const css = await cssP;
  const root = document.createElement('div'); root.id = 'cfo'; root.innerHTML = `<style>${css}</style>
  <div class="cf-scene"><div class="cf-bg"></div><div class="cf-night"></div><div class="cf-warm"></div>
    <canvas class="cf-links"></canvas><img class="cf-pit" src="assets/lz/campfire_pit.webp" alt=""><canvas class="cf-fire"></canvas>
    <div class="cf-lans"></div><canvas class="cf-fx"></canvas><div class="cf-front"></div></div>
  <header class="cf-top"><button class="cb" data-back>‹ Level Zero</button><div class="cf-brand"><h1>STORY <b>CAMPFIRE</b></h1><p>Ideas feed the fire · the fire becomes our story</p></div><span class="cf-hb"><span class="cf-z"><button class="cb" data-z="-1" aria-label="Smaller">−</button><button class="cb" data-z="1" aria-label="Bigger">+</button></span><button class="cb forgeb" data-forge>⚗ Story Forge</button><button class="cb pri" data-tell>✦ Tell a story</button></span></header>
  <div class="cf-bw"><button class="cf-banner cp" data-banner></button></div>
  <div class="cf-dw"><div class="cf-dock cp"><div class="cf-meter"><button class="cf-dkt" data-dkt type="button">▾ Hide ideas</button><b class="lvl"></b><div class="bar"></div><small></small></div><div class="cf-ideas"></div></div></div>
  <div class="cf-ov" data-ov="read"><button class="cb cf-back" data-x type="button">‹ Back to the fire</button><div class="cf-sw"><article class="cf-sheet cp"></article></div></div>
  <div class="cf-ov" data-ov="write"><button class="cb cf-back" type="button">‹ Back to the fire</button><div class="cf-fl l"></div><div class="cf-fl r"></div><div class="cf-sw"><form class="cf-sheet cp" autocomplete="off"></form></div></div>
  <div class="cf-ov" data-ov="forge"><button class="cb cf-back" data-x type="button">‹ Back to the fire</button><div class="cf-sw"><div class="cf-sheet cp forge"></div></div></div>`;
  R.appendChild(root);
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const PORT = () => innerWidth < 700;
  let ST = [], CAP = 'student', ME = '', alive = true, HOT = null, burst = 0, flash = 0, lastLv = 0, cur = null, poll = 0;
  const GROW = {};
  const IDX = new Map(ideas.map((d, i) => [d.id, i]));
  const hue = (s) => HUES[(s.id - 1) % HUES.length];
  const person = (k) => people[k] || {};
  const pts = (s) => 2 * (s.love || 0) + (s.may || 0) - (s.no || 0);
  const lead = () => ST.find((s) => s.locked) || [...ST].filter((s) => pts(s) > 0).sort((a, b) => pts(b) - pts(a) || b.love - a.love || (b.comments || []).length - (a.comments || []).length || a.id - b.id)[0];
  const level = () => { let l = 1; LVS.forEach((t, i) => { if (ST.length >= t) l = i + 1; }); return l; };
  const staff = () => CAP === 'admin' || CAP === 'faculty';
  const rpc = async (fn, a) => { if (preview && fn !== 'prod_lz_stories') { toast('Preview: nothing is saved.'); return { ok: true, pv: 1 }; } const { data, error } = await sb.rpc(fn, a); if (error) return { ok: false, error: error.message }; return data || { ok: false }; };

  /* ---------- sound: a few soft crackle pops, only while sound is on ---------- */
  let ac = null; const pop = () => { if (!sound() || !ac) return; const t = ac.currentTime, b = ac.createBuffer(1, 800, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 800; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / 800, 6); const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200 + Math.random() * 2400; g.gain.value = 0.05 + Math.random() * 0.06; s.buffer = b; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t); };
  const tone = (fq, d = 0.1, g = 0.03, t0 = 0, ty = 'sine') => { if (!sound() || !ac) return; const t = ac.currentTime + t0, o = ac.createOscillator(), v = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(fq, t); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + 0.015); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + d + 0.03); };
  const sfx = { open: () => { tone(392, 0.3, 0.03, 0, 'triangle'); tone(587, 0.4, 0.025, 0.1); }, love: () => { tone(660, 0.12, 0.035); tone(990, 0.2, 0.03, 0.08); }, rise: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 0.025, i * 0.09)), soft: () => tone(520, 0.12, 0.02), zap: () => { tone(1400, 0.08, 0.015, 0, 'sawtooth'); tone(900, 0.12, 0.012, 0.05, 'square'); } };
  root.addEventListener('pointerdown', () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* ok */ } } if (ac && ac.state === 'suspended') ac.resume(); }, true);

  /* ---------- data ---------- */
  async function load() {
    const d = await rpc('prod_lz_stories', { p_event: event.id });
    if (!d.ok) { toast(d.error || 'Could not open the campfire'); return false; }
    CAP = d.cap; ME = d.me; ST = (d.stories || []).map((s) => ({ ...s, links: (s.links || []).filter((x) => IDX.has(x)), comments: s.comments || [], st: s.st || {}, mySt: s.mySt || [], gen: s.gen || [] }));
    return true;
  }
  async function reload(born) { if (await load()) paint(born); }

  /* ---------- scene ---------- */
  let FX = 0, FY = 0;
  function layout() { const m = PORT(); FX = innerWidth / 2; FY = m ? innerHeight * 0.6 : Math.min(innerHeight * 0.6, innerHeight - 290); root.style.setProperty('--fy', FY + 'px'); root.style.setProperty('--pw', (m ? 220 : 340) + 'px'); }
  function dock() {
    const sc = (id) => ST.filter((x) => (x.links || []).includes(id)).length, sl = $('.cf-ideas').scrollLeft;
    $('.cf-ideas').innerHTML = `<p>IDEAS FROM THE MAP<br><span>hover one: it opens big and lights the stories it feeds</span></p>` + ideas.map((d, i) => { const n = sc(d.id);
      return `<button class="cf-idea cp" data-i="${i}" data-ip="${i}" aria-label="${esc(d.code ? d.code + ' · ' : '')}${esc(d.t)}"><img src="${esc(d.thumb)}" alt="" loading="lazy">${d.kind === 'video' ? '<span class="vid">▶</span>' : ''}${d.ok ? '<span class="gl">✓ GREENLIT</span>' : ''}<span class="t">${esc(d.code || '')} ${esc(d.t)}</span><span class="ct">♥ ${d.love} · 〜 ${d.may} · ⊘ ${d.no} · 💬 ${d.notes}${n ? ` · 🔥 ${n} stor${n > 1 ? 'ies' : 'y'}` : ''}</span>${d.by ? `<span class="by">${esc(d.by)}</span>` : ''}</button>`; }).join('');
    $('.cf-ideas').scrollLeft = sl;
  }
  const LAN = [];
  function lanterns(bornId) {
    const box = $('.cf-lans'); box.innerHTML = ''; LAN.length = 0; const L = lead();
    ST.forEach((s, i) => {
      const p = person(s.key), el = document.createElement('div'); el.className = 'cf-lan' + (p.hero ? ' hasg g' + (PORT() ? (i % 2 ? 'l' : 'r') : (i % 2 ? 'r' : 'l')) : ''); el.style.setProperty('--hc', hue(s));
      const side = PORT() ? (i % 2 ? 'l' : 'r') : (i % 2 ? 'r' : 'l');   // phones: the guard stands on the inner side so it stays on screen
      el.innerHTML = `${p.hero ? `<img class="guard ${side}" src="assets/lz/av${p.hero}.webp" alt="${esc(s.name)}" title="${esc(s.name)} guards this story" style="--ic:${p.ic || '#43d6e8'}">` : ''}${s === L ? `<span class="lead">${s.locked ? '★ OUR STORY' : '★ MOST LOVED'}</span>` : s.example ? '<span class="lead ex">SAMPLE STORY</span>' : ''}<button class="cp card" data-s="${s.id}" title="Open the full story"><h3>${esc(s.title)}</h3><div class="g">${s.gen.slice(0, 3).map((g) => `<span class="chip">${esc(g)}</span>`).join('')}</div><p>${esc(logline(s))}</p><div class="meta ${p.hero ? 'g' + side : ''}"><span class="who">${p.hero ? `<img src="assets/lz/avp${p.hero}.webp" alt="">` : ''}${esc(s.name.split(' ')[0])}</span><span class="n">♥ ${s.love}${s.comments.length ? ' · 💬 ' + s.comments.length : ''}</span></div></button>`;
      el.querySelector('.card').onpointerenter = () => { HOT = { story: s.id }; paintHot(); }; el.querySelector('.card').onpointerleave = () => { HOT = null; paintHot(); };
      box.appendChild(el); LAN.push({ el, s, side, ph: s.id * 1.7 });
    });
    SLOT.clear(); place(performance.now() / 1000);
    if (bornId) { const l = LAN.find((x) => x.s.id === bornId); if (l) { const x = parseFloat(l.el.style.left), y = parseFloat(l.el.style.top); l.el.style.setProperty('--fx0', (FX - x) + 'px'); l.el.style.setProperty('--fy0', (FY - 140 - y) + 'px'); l.el.classList.add('born'); } }
  }
  // v49: stories stand in columns on both sides of the fire, so the fire stays the spotlight; guards stand on the outer side
  const SLOT = new Map();
  function place(T) {
    const n = LAN.length, W = innerWidth, m = PORT(), bb = $('.cf-bw')?.getBoundingClientRect().bottom || 220, top = m ? Math.max(262, bb + 60) : Math.max(300, innerHeight * 0.36, bb + 112);
    if (m) {
      if (!SLOT.size || SLOT.get('n') !== n || SLOT.get('w') !== W || SLOT.get('h') !== innerHeight || SLOT.get('d') !== root.classList.contains('dkoff')) {
        SLOT.clear(); SLOT.set('n', n); SLOT.set('w', W); SLOT.set('h', innerHeight); SLOT.set('d', root.classList.contains('dkoff'));
        const b0 = ($('.cf-banner')?.getBoundingClientRect().bottom || 200) + 22, dt = ($('.cf-dw')?.getBoundingClientRect().top || innerHeight - 140) - 10, L = lead(), order = LAN.slice().sort((a, b) => (b.s === L) - (a.s === L));
        const col = [[], []]; order.forEach((l, i) => col[i % 2].push(l));
        col.forEach((c, ci) => { const H = c.map((l) => l.el.offsetHeight), need = H.reduce((a, h) => a + h + 10, -10), sq = need > dt - b0 ? (dt - b0 - H[H.length - 1]) / Math.max(1, H.length - 1) : 0; let y = b0 + (ci ? 18 : 0);
          c.forEach((l, r) => { SLOT.set(l.s.id, { x: W / 2 + (ci ? 1 : -1) * (W / 4 + 2), y: y + H[r] / 2 }); l.el.style.zIndex = String(20 + r); y += sq ? sq : H[r] + 10; }); });
      }
      LAN.forEach((l) => { const p = SLOT.get(l.s.id); if (!p) return; lpos(l, p, Math.sin(T * 0.8 + l.ph) * 3); }); return;
    }
    if (!SLOT.size || SLOT.get('n') !== n || SLOT.get('w') !== W || SLOT.get('h') !== innerHeight || SLOT.get('d') !== root.classList.contains('dkoff')) slots();
    LAN.forEach((l) => { const p = SLOT.get(l.s.id); if (!p) return; lpos(l, p, Math.sin(T * 0.8 + l.ph) * 4); });
  }
  function lpos(l, p, dy) { const k = p.x + ',' + p.y; if (l._k !== k) { l._k = k; l.el.style.left = p.x + 'px'; l.el.style.top = p.y + 'px'; } l.el.style.translate = `-50% calc(-50% + ${dy.toFixed(1)}px)`; }
  function slots() {
    const n = LAN.length, W = innerWidth, bw = $('.cf-bw')?.getBoundingClientRect(), bn = $('.cf-banner')?.getBoundingClientRect();
    const hb = (bw ? bw.top : 70) + 4, bb = (bn ? bn.bottom : 200) + 16, dt = ($('.cf-dw')?.getBoundingClientRect().top || innerHeight - 150) - 14;
    const CW = LAN[0] ? LAN[0].el.offsetWidth : 200, CH = Math.max(110, ...LAN.map((l) => l.el.offsetHeight)), GD = 30, FC = Math.max(120, Math.min(170, W * 0.1));
    const C = []; for (let k = 0; k < 4; k++) { const off = FC + CW / 2 + GD + k * (CW + GD + 22); if (FX - off - CW / 2 - GD < 6) break;
      for (const sd of [-1, 1]) { const x = FX + sd * off, l = x - CW / 2 - GD, r = x + CW / 2 + GD, clear = !bn || r < bn.left - 8 || l > bn.right + 8, t = clear ? hb : bb, band = Math.max(CH, dt - t);
        C.push({ x, sd, t, band, cap: Math.max(1, Math.floor((band + 14) / (CH + 14))), list: [] }); } }
    if (!C.length) C.push({ x: FX - FC - CW / 2, sd: -1, t: bb, band: Math.max(CH, dt - bb), cap: 1, list: [] }, { x: FX + FC + CW / 2, sd: 1, t: bb, band: Math.max(CH, dt - bb), cap: 1, list: [] });
    const L = lead(), order = LAN.slice().sort((a, b) => (b.s === L) - (a.s === L));
    // nearest the fire first; when every column is full, extra stories squeeze in (hover lifts one to the front)
    let i = 0, guard = 0; while (i < n && guard++ < 999) { let put = false; for (const c of C) { if (i >= n) break; if (c.list.length < c.cap) { c.list.push(order[i++]); put = true; } } if (!put) for (const c of C) { if (i >= n) break; c.list.push(order[i++]); } }
    SLOT.clear(); SLOT.set('n', n); SLOT.set('w', W); SLOT.set('h', innerHeight); SLOT.set('d', root.classList.contains('dkoff'));
    C.forEach((c) => { const k = c.list.length; if (!k) return; const step = k > 1 ? Math.min(CH + 14, (c.band - CH) / (k - 1)) : 0, y0 = c.t + CH / 2 + Math.max(0, (c.band - CH - step * (k - 1)) / 2);
      c.list.forEach((l, r) => { SLOT.set(l.s.id, { x: c.x, y: y0 + r * step }); l.el.style.zIndex = String(20 + r);
        const g = l.el.querySelector('.guard'), mt = l.el.querySelector('.meta'), sd = c.sd < 0 ? 'l' : 'r';
        if (g) { l.el.classList.remove('gl', 'gr'); l.el.classList.add('g' + sd); g.classList.remove('l', 'r'); g.classList.add(sd); } if (mt && g) { mt.classList.remove('gl', 'gr'); mt.classList.add('g' + sd); } }); });
  }
  function paintHot() {
    LAN.forEach((l) => l.el.classList.toggle('hot', !!HOT && (HOT.story === l.s.id || (HOT.idea != null && l.s.links.includes(ideas[HOT.idea]?.id)))));
    const s = HOT && HOT.story ? ST.find((x) => x.id === HOT.story) : null;
    $$('.cf-idea').forEach((b) => { const i = +b.dataset.i, on = !!HOT && ((s && s.links.includes(ideas[i].id)) || HOT.idea === i); b.classList.toggle('hot', on); if (s) b.style.setProperty('--hc', hue(s)); });
    if (s) { const first = s.links.map((id) => IDX.get(id)).filter((x) => x != null)[0]; const b = first != null && root.querySelector(`.cf-idea[data-i="${first}"]`); if (b) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); }
  }
  function banner() {
    const s = lead();
    $('[data-banner]').innerHTML = s ? `<small>${s.locked ? '★ LOCKED BY FACULTY · THE STORY WE ARE BUILDING' : '★ MOST LOVED · LEADING THE FIRE'}</small><h2>${esc(s.title)}</h2><p>${esc(logline(s))}</p><div class="row">${s.gen.map((g) => `<span class="chip">${esc(g)}</span>`).join('')}<span class="chip" style="color:#ff6f91">♥ ${s.love}</span>${s.may ? `<span class="chip">〜 ${s.may}</span>` : ''}<span class="chip">by ${esc(s.name)}</span></div>`
      : ST.length ? `<small>NO FAVOURITE YET</small><h2>${ST.length} stor${ST.length > 1 ? 'ies' : 'y'} at the fire</h2><p>Open a story and react: ♥ love counts 2, 〜 maybe 1, ⊘ not for us −1. The highest score leads; faculty lock the final one.</p>`
      : `<small>THE FIRE IS WAITING</small><h2>Tell the first story</h2><p>Pick a hero and what they want. The most loved story leads; faculty lock the final one.</p>`;
  }
  function meter() {
    const l = level(), n = ST.length, next = LVS[l];
    $('.cf-meter .lvl').textContent = '🔥 FIRE LV ' + l; $('.cf-meter .bar').innerHTML = LVS.map((_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('');
    $('.cf-meter small').textContent = next ? `${n} stor${n === 1 ? 'y' : 'ies'} told · ${next - n} more and the fire grows` : `${n} stories · full blaze`;
    if (lastLv && l > lastLv) { const d = document.createElement('div'); d.className = 'cf-lvup'; d.innerHTML = `<b>FIRE LV ${l}</b>`; root.appendChild(d); setTimeout(() => d.remove(), 2300); sfx.rise(); } lastLv = l;
  }
  function paint(born) { banner(); meter(); dock(); lanterns(born); if (cur) { const c = ST.find((x) => x.id === cur.id); if (c && $('[data-ov="read"]').classList.contains('on')) openStory(c, true); } }
  $('[data-banner]').onclick = () => { const s = lead(); s ? openStory(s) : openComposer(); };
  $('.cf-lans').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) openStory(ST.find((x) => x.id === +b.dataset.s)); });
  $('.cf-ideas').addEventListener('pointerover', (e) => { const b = e.target.closest('[data-i]'); if (b) { HOT = { idea: +b.dataset.i }; paintHot(); } });
  try { if (localStorage.getItem('lz-dock') === 'off') root.classList.add('dkoff'); } catch (e) { /* ok */ }
  $('[data-dkt]').onclick = () => { root.classList.toggle('dkoff'); SLOT.clear(); const off = root.classList.contains('dkoff'); $('[data-dkt]').textContent = off ? '▴ Show ideas from the map' : '▾ Hide ideas'; try { localStorage.setItem('lz-dock', off ? 'off' : 'on'); } catch (e) { /* ok */ } };
  if (root.classList.contains('dkoff')) $('[data-dkt]').textContent = '▴ Show ideas from the map';
  $('.cf-ideas').addEventListener('pointerleave', () => { HOT = null; paintHot(); });

  /* ---------- reader ---------- */
  let REP = null, PART = null, ALT = null;   // reply target / part the next comment is about
  function openStory(s, quiet) {
    if (!quiet || (cur && cur.id !== s.id)) { REP = null; PART = null; ALT = null; }
    cur = s; if (!quiet) sfx.open(); const L = lead() === s, p = person(s.key), sh = $('[data-ov="read"] .cf-sheet');
    const can = CAP !== 'viewer', pr = s.parts || {};
    const rbtn = (pk, q) => REACT.map(([v2, ic, t, key]) => `<button class="cp r${v2}" data-pv="${pk}" data-v="${v2}" aria-pressed="${q.my === v2}" title="${t}">${ic}<small>${q[key] || ''}</small></button>`).join('');
    const alts = (k) => { const A = (s.alts || []).filter((a) => a.part === k); return (A.length ? `<div class="alts">${A.map((a) => `<div class="alt"><span>💡 <b>${esc(a.text)}</b><small>option by ${esc(a.name)} · ${esc(when(a.at))}</small></span>${can ? `<div class="pv">${rbtn('alt:' + a.id, pr['alt:' + a.id] || {})}${a.mine || staff() ? `<button class="cp" data-adel="${a.id}" title="Remove my option">🗑</button>` : ''}</div>` : ''}</div>`).join('')}</div>` : '')
      + (can && ALT === k ? `<div class="altin"><input data-ain placeholder="Your option for ${esc(PNAME[k])}…"><button class="cb pri" data-ago>Add option</button><button class="cb" data-acx>✕</button></div>` : ''); };
    const beat = (k, label, v) => { const q = pr[k] || {}, nc = s.comments.filter((c) => c.part === k).length;
      if (!v) return `<div class="btw"><div class="bt tbd" style="--h:${HUES[PARTS.indexOf(k)]}"><i>${PICO[k]}</i><div class="bx"><b>${label}</b><span>❔ Not decided yet</span></div>${can ? `<div class="pv"><button class="cp sug" data-alt="${k}">💡 Suggest one</button><button class="cp" data-pc="${k}" title="Talk about this part">💬<small>${nc || ''}</small></button></div>` : ''}</div>${alts(k)}</div>`;
      return `<div class="bt" style="--h:${HUES[PARTS.indexOf(k) < 0 ? 6 : PARTS.indexOf(k)]}"><i>${PICO[k]}</i><div class="bx"><b>${label}</b><span>${esc(v)}</span>${s.remix && s.remix[k] ? (() => { const rv = String(s.remix[k]); if (rv[0] === 'a') { const a = ST.flatMap((x) => (x.alts || []).map((y) => ({ ...y, st: x }))).find((y) => 'a' + y.id === rv); return a ? `<em class="rmx">⚗ option by ${esc(a.name)} for “${esc(a.st.title)}”</em>` : ''; } const o = ST.find((x) => x.id === +rv); return o ? `<em class="rmx">⚗ from “${esc(o.title)}” by ${esc(o.name)}</em>` : ''; })() : ''}</div>
        ${can ? `<div class="pv">${rbtn(k, q)}<button class="cp" data-pc="${k}" title="Talk about this part">💬<small>${nc || ''}</small></button><button class="cp sug" data-alt="${k}" title="Suggest a better option for this part">💡</button></div>` : ''}</div>`.replace(/^/, '<div class="btw">') + alts(k) + '</div>'; };
    const cm = (c, r) => { const q = person(c.key); return `<div class="c${r ? ' rp' : ''}">${q.hero ? `<img src="assets/lz/avp${q.hero}.webp" alt="">` : '<i class="ini"></i>'}<div><b>${esc(c.name)}</b><time>${esc(when(c.at))}</time>${c.part ? `<em class="on">${PICO[c.part]} on ${esc(PNAME[c.part])}</em>` : ''}
      ${STK.some((x) => x[0] === c.body) ? `<span class="s">${c.body}</span>` : `<p>${esc(c.body)}</p>`}${!r && can ? `<button class="rpl" data-rp="${c.id}" data-who="${esc(c.name)}">↩ Reply</button>` : ''}</div></div>`; };
    const top = s.comments.filter((c) => !c.parent), pts = points(s.descr);
    sh.style.setProperty('--rim', hue(s));
    sh.innerHTML = `<button class="cb x" data-x aria-label="Close">✕</button>${s.sample ? '<p class="kick smp">SAMPLE STORY · ONLY FACULTY AND THE ACADEMIC HEAD SEE THIS · try every button</p>' : ''}${s.example ? '<p class="kick smp">SAMPLE STORY · an example of how a story can look · react, comment and mix it like any other</p>' : ''}${L && !s.sample ? `<p class="kick">${s.locked ? '★ LOCKED BY FACULTY · THE STORY WE ARE BUILDING' : '★ MOST LOVED RIGHT NOW'}</p>` : ''}<h2>${esc(s.title)}</h2>
      <div class="by">${p.hero ? `<img src="assets/lz/avp${p.hero}.webp" alt="">` : ''}<b>${esc(s.name)}</b><time>${esc(when(s.at))}${s.edited ? ' · edited' : ''}</time>${s.gen.map((g) => `<span class="chip">${esc(g)}</span>`).join('')}</div>
      <p class="one">${esc(logline(s))}</p>
      ${pts.length ? `<p class="ah">About this story</p><ul class="dsc">${pts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      <p class="ah">The story, part by part · 💗 love · 〜 maybe · ✎ change · ✕ drop · 💬 talk</p><p class="mut sm">The most loved parts from every story go to the ⚗ Story Forge, where anyone can mix them into a new story.</p>
      <div class="beats2">${[['world', 'World', s.world], ['hero', 'The hero', s.hero ? (s.heroName ? `${s.heroName}, ${s.hero}` : cap(s.hero)) : ''], ['goal', 'Wants', s.goal], ['wall', 'In the way', s.wall], ['twist', 'The twist', s.twist], ['end', 'The ending', s.end]].map((x) => beat(...x)).join('')}</div>
      ${s.links.length ? `<p class="ah">Ideas this story grows from</p><div class="links">${s.links.map((id) => { const d = ideas[IDX.get(id)]; return d ? `<figure class="lk" data-ip="${IDX.get(id)}"><img src="${esc(d.thumb)}" alt=""><figcaption>${d.kind === 'video' ? '▶ ' : ''}${esc(d.code || '')} ${esc(d.t)}<span class="cnt">♥ ${d.love} · 〜 ${d.may} · ⊘ ${d.no} · 💬 ${d.notes}</span></figcaption></figure>` : ''; }).join('')}</div>` : ''}
      <p class="ah">The whole story · your reaction</p><div class="reacts">${can ? `<button class="cb l" data-r="1" aria-pressed="${s.my === 1}">♥ Love it <span>${s.love}</span></button><button class="cb" data-r="2" aria-pressed="${s.my === 2}">〜 Maybe <span>${s.may}</span></button><button class="cb" data-r="3" aria-pressed="${s.my === 3}">⊘ Not for us <span>${s.no}</span></button>` : ''}${staff() && !s.sample ? `<button class="cb pri lock" data-lock>${s.locked ? '★ Unlock' : '★ Lock as our story'}</button>` : ''}${s.mine || CAP === 'admin' ? '<button class="cb" data-edit>✎ Edit</button><button class="cb del" data-del>Remove</button>' : ''}</div>${(() => { const me = ctx.myname, g = [[1, '♥', 'Loved by', 'l'], [2, '〜', 'Maybe from', 'm'], [3, '⊘', 'Not for us from', 'n']].map(([v, ic, t, c]) => { const L = (s.rx || []).filter((x) => x.v === v).map((x) => x.n === me ? 'You' : x.n.split(' · ')[0]); return L.length ? `<span class="${c}"><b>${ic} ${t}</b> ${esc(L.join(', '))}</span>` : ''; }).filter(Boolean); return `<div class="rxw">${g.length ? g.join('') : '<span class="mut">No reactions yet. Yours counts once and you can change it any time.</span>'}</div>`; })()}
      <div class="stk">${STK.map(([e, m]) => `<button class="cp" data-st="${e}" aria-pressed="${s.mySt.includes(e)}" title="${esc(m)}" aria-label="${esc(m)}">${e}<small>${s.st[e] || ''}</small><em>${esc(m)}</em></button>`).join('')}</div>
      <p class="ah">Around the fire · ${s.comments.length} comment${s.comments.length === 1 ? '' : 's'}</p><div class="cm">${top.map((c) => cm(c) + s.comments.filter((r) => r.parent === c.id).map((r) => cm(r, 1)).join('')).join('') || '<p class="mut">Be the first: add a scene, a character or a question.</p>'}</div>
      ${can ? `<div class="ctx" ${REP || PART ? '' : 'hidden'}>${REP ? `↩ Replying to <b>${esc(REP.who)}</b>` : PART ? `${PICO[PART]} About <b>${esc(PNAME[PART])}</b>` : ''} <button class="cb" data-cx>✕</button></div>
        <div class="crow"><input data-cin placeholder="${REP ? 'Write your reply…' : PART ? 'What would you keep or change in this part?' : 'Add a scene, a twist, a question…'}" aria-label="Comment"><button class="cb pri" data-cgo>${REP ? 'Reply' : 'Add'}</button></div><div class="stk sm">${STK.map(([e, m]) => `<button class="cp" data-cs="${e}" title="Reply with: ${esc(m)}" aria-label="Reply with ${esc(m)}">${e}</button>`).join('')}</div>` : ''}`;
    $('[data-ov="read"]').classList.add('on');
  }
  // hover any idea tile: it opens big, with its reactions
  const ipop = document.createElement('div'); ipop.className = 'ipop'; root.appendChild(ipop);
  root.addEventListener('pointerover', (e) => { const t = e.target.closest('[data-ip]'); if (!t || e.pointerType === 'touch') return; const d = ideas[+t.dataset.ip]; if (!d) return;
    ipop.innerHTML = `<img src="${esc(d.thumb)}" alt=""><b>${d.kind === 'video' ? '▶ ' : ''}${esc(d.code || '')} ${esc(d.t)}</b>${d.by ? `<small>by ${esc(d.by)}${d.ok ? ' · ✓ greenlit' : ''}</small>` : ''}<div class="ic"><span>♥ ${d.love} love</span><span>〜 ${d.may} maybe</span><span>⊘ ${d.no} not for us</span><span>💬 ${d.notes}</span></div>`;
    const r = t.getBoundingClientRect(), W = 300, H = 290; let x = r.left + r.width / 2 - W / 2, y = r.top - H - 10; if (y < 8) y = r.bottom + 10; x = Math.max(8, Math.min(innerWidth - W - 8, x));
    ipop.style.left = x + 'px'; ipop.style.top = Math.min(y, innerHeight - H - 8) + 'px'; ipop.classList.add('on'); });
  root.addEventListener('click', (e) => { const t = e.target.closest('.cf-idea[data-ip]'); if (!t) return; t.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); clearTimeout(ipop._t); ipop._t = setTimeout(() => ipop.classList.remove('on'), 3500); });
  root.addEventListener('pointerout', (e) => { if (e.target.closest('[data-ip]') && !e.relatedTarget?.closest?.('[data-ip]')) ipop.classList.remove('on'); });
  const closeOv = (k) => { ipop.classList.remove('on'); $(`[data-ov="${k}"]`).classList.remove('on'); };
  $('[data-ov="read"]').addEventListener('click', async (e) => {
    if (e.target.matches('.cf-ov,.cf-sw') || e.target.closest('[data-x]')) return closeOv('read');
    const s = cur; if (!s) return;
    const r = e.target.closest('[data-r]'); if (r) { const v = +r.dataset.r, nv = s.my === v ? 0 : v, k = ['', 'love', 'may', 'no']; if (s.my) s[k[s.my]]--; s.my = nv || null; if (nv) s[k[nv]]++; { const nm = ctx.myname || 'You'; s.rx = (s.rx || []).filter((x) => x.n !== nm); if (nv) s.rx.push({ n: nm, v: nv }); } sfx.love(); paint(); openStory(s, true); const d = await rpc('prod_lz_story_react', { p_event: event.id, p_story: s.id, p_v: nv }); if (!d.ok) toast(d.error || 'Not saved'); return; }
    const pv = e.target.closest('[data-pv]'); if (pv) { const k = pv.dataset.pv, v = +pv.dataset.v; s.parts = s.parts || {}; const q = s.parts[k] = s.parts[k] || { up: 0, may: 0, down: 0, rej: 0, my: null }, KK = { 1: 'up', 2: 'may', '-1': 'down', '-2': 'rej' }; const nv = q.my === v ? 0 : v; if (q.my) q[KK[q.my]] = (q[KK[q.my]] || 1) - 1; q.my = nv || null; if (nv) q[KK[nv]] = (q[KK[nv]] || 0) + 1; sfx.soft(); openStory(s, true); const d = await rpc('prod_lz_story_part', { p_event: event.id, p_story: s.id, p_part: k, p_v: nv }); if (!d.ok) toast(d.error || 'Not saved'); return; }
    const pc = e.target.closest('[data-pc]'); if (pc) { PART = pc.dataset.pc; REP = null; openStory(s, true); const i = $('[data-cin]'); i?.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => i?.focus(), 250); return; }
    const rp = e.target.closest('[data-rp]'); if (rp) { REP = { id: +rp.dataset.rp, who: rp.dataset.who }; PART = null; openStory(s, true); const i = $('[data-cin]'); i?.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => i?.focus(), 250); return; }
    if (e.target.closest('[data-cx]')) { REP = null; PART = null; openStory(s, true); return; }
    const al = e.target.closest('[data-alt]'); if (al) { ALT = al.dataset.alt; openStory(s, true); setTimeout(() => $('[data-ain]')?.focus(), 60); return; }
    if (e.target.closest('[data-acx]')) { ALT = null; openStory(s, true); return; }
    if (e.target.closest('[data-ago]')) { const v = ($('[data-ain]')?.value || '').trim(); if (!v) return; const d = await rpc('prod_lz_story_alt', { p_event: event.id, p_story: s.id, p_part: ALT, p_body: v }); if (!d.ok) return toast(d.error || 'Not saved'); sfx.zap(); toast('Your option joins the ⚗ Story Forge. The batch can vote on it now.'); if (d.pv) { (s.alts = s.alts || []).push({ id: Date.now(), part: ALT, text: v, name: 'You', mine: true, at: new Date().toISOString() }); ALT = null; openStory(s, true); } else { ALT = null; reload(); } return; }
    const ad = e.target.closest('[data-adel]'); if (ad) { const d = await rpc('prod_lz_story_alt_delete', { p_event: event.id, p_alt: +ad.dataset.adel }); if (!d.ok) return toast('Could not remove'); if (d.pv) { s.alts = s.alts.filter((a) => a.id !== +ad.dataset.adel); openStory(s, true); } else reload(); return; }
    if (e.target.closest('[data-edit]')) { closeOv('read'); openComposer({ edit: s }); return; }
    const st = e.target.closest('[data-st]'); if (st) { const k = st.dataset.st, i = s.mySt.indexOf(k); if (i < 0) { s.mySt.push(k); s.st[k] = (s.st[k] || 0) + 1; } else { s.mySt.splice(i, 1); s.st[k]--; } sfx.soft(); openStory(s, true); const d = await rpc('prod_lz_story_sticker', { p_event: event.id, p_story: s.id, p_e: k }); if (!d.ok) toast(d.error || 'Not saved'); return; }
    const cs = e.target.closest('[data-cs]'); if (cs) { sfx.soft(); const d = await rpc('prod_lz_story_comment', { p_event: event.id, p_story: s.id, p_body: cs.dataset.cs, p_parent: REP?.id || null, p_part: PART }); if (!d.ok) return toast(d.error || 'Not saved'); if (d.pv) { s.comments.push({ id: Date.now(), key: ME, name: 'You', body: cs.dataset.cs, parent: REP?.id || null, part: REP ? null : PART }); REP = null; PART = null; openStory(s, true); } else { REP = null; PART = null; reload(); } return; }
    if (e.target.closest('[data-cgo]')) { const inp = $('[data-cin]'), v = inp.value.trim(); if (!v) return; inp.value = ''; sfx.soft(); const d = await rpc('prod_lz_story_comment', { p_event: event.id, p_story: s.id, p_body: v, p_parent: REP?.id || null, p_part: PART }); if (!d.ok) return toast(d.error || 'Not saved'); if (d.pv) { s.comments.push({ id: Date.now(), key: ME, name: 'You', body: v, parent: REP?.id || null, part: REP ? null : PART }); REP = null; PART = null; openStory(s, true); } else { REP = null; PART = null; reload(); } return; }
    if (e.target.closest('[data-lock]')) { const on = !s.locked, d = await rpc('prod_lz_story_lock', { p_event: event.id, p_story: s.id, p_on: on }); if (!d.ok) return toast(d.error || 'Not saved'); sfx.rise(); burst = 2; toast(on ? `"${s.title}" is locked: the whole game now follows it.` : 'Unlocked. The most loved story leads again.'); if (d.pv) { ST.forEach((x) => { x.locked = false; }); s.locked = on; paint(); openStory(s, true); } else reload(); return; }
    const del = e.target.closest('[data-del]'); if (del) { if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = 'Tap again to remove'; return; } const d = await rpc('prod_lz_story_delete', { p_event: event.id, p_story: s.id }); if (!d.ok) return toast(d.error || 'Could not remove'); closeOv('read'); toast('Removed.'); if (!d.pv) reload(); }
  });
  root.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-cin]')) root.querySelector('[data-cgo]')?.click(); if (e.key === 'Enter' && e.target.matches('[data-ain]')) root.querySelector('[data-ago]')?.click(); });

  /* ---------- composer: dropdowns, genres, ideas ---------- */
  let gen = new Set(), links = new Set();
  const form = $('[data-ov="write"] form');
  let REMIX = null;
  function floats() {   // the ideas this story uses float on both sides while it is being written
    const pick = [...links].map((i) => ideas[i]).filter(Boolean).slice(0, 6), L = pick.length ? pick : [...ideas].sort((a, b) => b.love - a.love).slice(0, 4), ghost = !pick.length;
    const card = (d, j) => `<figure class="${ghost ? 'gh' : ''}" style="--d:${(j % 3) * 1.3}s;--r:${j % 2 ? 3 : -3}deg"><img src="${esc(d.thumb)}" alt=""><figcaption>${esc(d.code || '')} ${esc(d.t)}<small>♥ ${d.love}</small></figcaption></figure>`;
    $('.cf-fl.l').innerHTML = (ghost ? '<p>Most loved ideas · link them below</p>' : '<p>Your story grows from</p>') + L.filter((_, j) => j % 2 === 0).map(card).join('');
    $('.cf-fl.r').innerHTML = L.filter((_, j) => j % 2 === 1).map(card).join('');
  }
  function openComposer(pre) {
    if (CAP === 'viewer') return toast('View-only access.');
    gen = new Set(); links = new Set(); REMIX = null;
    const sel = (k, n, req) => { const [lab, sub, opts] = LISTS[k]; return `<div class="beat" style="--h:${HUES[PARTS.indexOf(k)]}"><div class="bh"><i>${PICO[k]}</i><span class="n">${n}</span><label for="cf_${k}">${lab}<small>${sub}</small></label></div>
      <select id="cf_${k}" data-k="${k}"><option value="">Choose from the list…</option>${opts.map((o) => `<option>${esc(o)}</option>`).join('')}<option value="__own">✎ Write my own…</option><option value="__tbd">❔ Not decided yet</option></select><input data-own="${k}" placeholder="Write it in one line" hidden><small class="full" data-full="${k}"></small>
      ${k === 'hero' ? '<input id="cf_heroName" placeholder="Hero name (optional), e.g. Mira">' : ''}</div>`; };
    form.innerHTML = `<button type="button" class="cb x" data-x aria-label="Close">✕</button><h2>Tell a story</h2>
      <ol class="how"><li><b>Name it</b> and pick genres</li><li><b>Fill the story cards you know</b>: pick from a list, ✎ write your own, or ❔ not decided yet</li><li><b>Describe it</b> in your own words (optional)</li><li><b>Link ideas</b> from the map it grows from</li></ol>
      <p class="mut">Rough ideas are welcome: a <b>title</b> and <b>one card</b> (or a line of description) are enough. Leave the rest on ❔ <b>Not decided yet</b> and the batch can suggest them. Stuck? <b>🎲 Surprise me</b> fills the empty cards, or try the <b>⚗ Story Forge</b> to mix the batch's favourite parts.</p>
      <p class="ah"><span class="sn">1</span> Title and genres</p><div class="fld w tfl"><label for="cf_title">Title <em>required</em><small>short and mysterious works best</small></label><input id="cf_title" placeholder="e.g. The Last Signal"></div>
      <div class="gen">${GENRES.map((g) => `<button type="button" class="cp" data-g="${g}" aria-pressed="false">${g}</button>`).join('')}</div>
      <p class="ah"><span class="sn">2</span> The six story cards</p><div class="beatg">${sel('world', 1)}${sel('hero', 2, 1)}${sel('goal', 3, 1)}${sel('wall', 4)}${sel('twist', 5)}${sel('end', 6)}</div>
      <p class="ah"><span class="sn">3</span> Describe your story <small class="mut">optional · write freely, the portal arranges it into neat points</small></p><textarea id="cf_descr" rows="4" placeholder="What happens, scene by scene? What does the player do? How should it feel? Write as much as you like."></textarea><ul class="dsc prev" hidden></ul>
      <p class="ah"><span class="sn">4</span> Ideas from the map this story uses <small class="mut">hover to see each idea big with its reactions</small>${ctx.drop && !preview ? '<button type="button" class="cb sm2" data-drop>＋ Drop a new idea for this story</button>' : ''}</p><div class="pick">${ideas.map((d, i) => `<button type="button" class="cp" data-l="${i}" data-ip="${i}" aria-pressed="false" title="${esc(d.code || '')} ${esc(d.t)}"><img src="${esc(d.thumb)}" alt="" loading="lazy"><span>${d.kind === 'video' ? '▶ ' : ''}${esc(d.code || '')} ${esc(d.t)}</span><span class="cnt">♥ ${d.love} · 〜 ${d.may} · ⊘ ${d.no} · 💬 ${d.notes}</span>${d.by ? `<span class="who">by ${esc(d.by)}</span>` : ''}</button>`).join('')}</div>
      <div class="live"></div><div class="power"><span>Story power</span><div class="bar">${PARTS.map(() => '<i></i>').join('')}</div><span class="pn"></span></div>
      <div class="foot"><button type="button" class="cb" data-dice title="Fills every empty card with a random choice you can change">🎲 Surprise me</button><button type="submit" class="cb pri">✦ Add to the campfire</button></div>`;
    let EDIT = null;
    if (pre && pre.edit) {   // edit my story: every field back in place
      const st = pre.edit; EDIT = st.id; form.querySelector('h2').textContent = 'Edit your story'; form.querySelector('[type=submit]').textContent = '✦ Save my story';
      root.querySelector('#cf_title').value = st.title || ''; root.querySelector('#cf_heroName').value = st.heroName || ''; root.querySelector('#cf_descr').value = st.descr || '';
      PARTS.forEach((k) => { const v = st[k], sl = root.querySelector('#cf_' + k), own = root.querySelector(`[data-own="${k}"]`); if (!v) { sl.value = '__tbd'; return; } if (LISTS[k][2].includes(v)) sl.value = v; else { sl.value = '__own'; own.hidden = false; own.value = v; } });
      (st.gen || []).forEach((g) => { gen.add(g); const b = form.querySelector(`[data-g="${g}"]`); if (b) b.setAttribute('aria-pressed', 'true'); });
      (st.links || []).forEach((id) => { const i = IDX.get(id); if (i != null) { links.add(i); form.querySelector(`[data-l="${i}"]`)?.setAttribute('aria-pressed', 'true'); } });
      pre = null;
    }
    form.dataset.edit = EDIT || '';
    if (pre) {   // from the Story Forge: fill the cards with the chosen parts
      PARTS.forEach((k) => { if (!pre.parts[k]) return; const sl = root.querySelector('#cf_' + k), own = root.querySelector(`[data-own="${k}"]`); sl.value = '__own'; own.hidden = false; own.value = pre.parts[k]; });
      if (pre.heroName) root.querySelector('#cf_heroName').value = pre.heroName;
      (pre.gen || []).forEach((g) => { gen.add(g); const b = form.querySelector(`[data-g="${g}"]`); if (b) b.setAttribute('aria-pressed', 'true'); });
      (pre.links || []).forEach((id) => { const i = IDX.get(id); if (i != null) { links.add(i); form.querySelector(`[data-l="${i}"]`)?.setAttribute('aria-pressed', 'true'); } });
      REMIX = pre.remix; root.querySelector('#cf_title').placeholder = 'Name your remix';
    }
    floats(); live(); $('[data-ov="write"]').classList.add('on'); setTimeout(() => root.querySelector('#cf_title')?.focus(), 100);
  }
  const val = (k) => { const s = root.querySelector('#cf_' + k); if (!s) return ''; if (s.tagName === 'INPUT') return s.value.trim(); return s.value === '__tbd' ? '' : s.value === '__own' ? root.querySelector(`[data-own="${k}"]`).value.trim() : s.value; };
  const draft = () => ({ title: val('title'), heroName: val('heroName'), descr: (root.querySelector('#cf_descr')?.value || '').trim(), ...Object.fromEntries(PARTS.map((k) => [k, val(k)])) });
  function live() { const d = draft(), n = PARTS.filter((k) => d[k]).length; form.querySelector('.live').innerHTML = `<small>YOUR STORY IN ONE LINE · it writes itself as you choose</small>${esc(logline(d) || 'Pick a hero and what they want, and your story line appears here.')}`; form.querySelectorAll('.power i').forEach((x, i) => x.classList.toggle('on', i < n)); form.querySelector('.pn').textContent = n + ' / 6'; PARTS.forEach((k) => { const f = form.querySelector(`[data-full="${k}"]`); if (f) f.textContent = d[k] && val(k) === root.querySelector('#cf_' + k).value ? '“' + d[k] + '”' : ''; }); const pp = points(d.descr), ul = form.querySelector('.dsc.prev'); ul.hidden = !pp.length; ul.innerHTML = pp.map((x) => `<li>${esc(x)}</li>`).join(''); }
  form.addEventListener('change', (e) => { const k = e.target.dataset.k; if (k) { const o = root.querySelector(`[data-own="${k}"]`); o.hidden = e.target.value !== '__own'; if (!o.hidden) o.focus(); } live(); });
  form.addEventListener('input', (e) => { if (e.target.matches('textarea')) { e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight + 4, 640) + 'px'; } live(); });
  form.addEventListener('click', (e) => {
    if (e.target.closest('[data-x]')) return closeOv('write');
    if (e.target.closest('[data-drop]')) { const keep = [...links].map((i) => ideas[i]?.id); ctx.drop().then((fresh) => { ideas.splice(0, ideas.length, ...fresh); IDX0(); links = new Set(keep.map((id) => IDX.get(id)).filter((x) => x != null));
        const newest = fresh.reduce((a, d) => (typeof d.id === 'number' && d.id > a ? d.id : a), 0); if (IDX.has(newest)) links.add(IDX.get(newest));
        form.querySelector('.pick').innerHTML = ideas.map((d, i) => `<button type="button" class="cp" data-l="${i}" data-ip="${i}" aria-pressed="${links.has(i)}" title="${esc(d.code || '')} ${esc(d.t)}"><img src="${esc(d.thumb)}" alt="" loading="lazy"><span>${d.kind === 'video' ? '▶ ' : ''}${esc(d.code || '')} ${esc(d.t)}</span><span class="cnt">♥ ${d.love} · 〜 ${d.may} · ⊘ ${d.no} · 💬 ${d.notes}</span>${d.by ? `<span class="who">by ${esc(d.by)}</span>` : ''}</button>`).join('');
        floats(); dock(); toast('Your new idea is on the map and linked to this story.'); }); return; }
    const g = e.target.closest('[data-g]'); if (g) { const k = g.dataset.g; gen.has(k) ? gen.delete(k) : gen.add(k); g.setAttribute('aria-pressed', gen.has(k)); sfx.soft(); return; }
    const l = e.target.closest('[data-l]'); if (l) { const i = +l.dataset.l; links.has(i) ? links.delete(i) : links.add(i); l.setAttribute('aria-pressed', links.has(i)); sfx.zap(); floats(); return; }
    if (e.target.closest('[data-dice]')) { PARTS.forEach((k) => { const s = root.querySelector('#cf_' + k); if (!s.value || (s.value === '__own' && !root.querySelector(`[data-own="${k}"]`).value)) { const o = LISTS[k][2]; s.value = o[Math.floor(Math.random() * o.length)]; root.querySelector(`[data-own="${k}"]`).hidden = true; } }); const tt = root.querySelector('#cf_title'), hn = root.querySelector('#cf_heroName'); if (!tt.value) tt.value = TITLES[Math.floor(Math.random() * TITLES.length)]; if (!hn.value) hn.value = NAMES[Math.floor(Math.random() * NAMES.length)]; if (!gen.size) { const a = GENRES[Math.floor(Math.random() * 6)]; gen.add(a); form.querySelector(`[data-g="${a}"]`).setAttribute('aria-pressed', 'true'); } live(); sfx.soft(); }
  });
  $('[data-ov="write"]').addEventListener('click', (e) => { if (e.target.matches('.cf-ov,.cf-sw') || e.target.closest('.cf-back')) closeOv('write'); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); const d = draft(); if (!d.title) return toast('Give your story a title, even a working one.'); if (!PARTS.some((k) => d[k]) && !d.descr) return toast('Add at least one story card or a line of description.');
    const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Lighting…';
    const payload = { ...d, gen: [...gen], links: [...links].map((i) => ideas[i].id).filter((x) => typeof x === 'number'), remix: REMIX }; REMIX = null;
    if (form.dataset.edit) { const r2 = await rpc('prod_lz_story_edit', { p_event: event.id, p_id: +form.dataset.edit, p_story: payload }); btn.disabled = false; btn.textContent = '✦ Save my story'; if (!r2.ok) return toast(r2.error || 'Could not save'); closeOv('write'); sfx.rise(); toast('Story updated. The earlier version is kept.'); if (r2.pv) { const st = ST.find((x) => x.id === +form.dataset.edit); Object.assign(st, payload); paint(); } else { await load(); paint(); } return; }
    const r = await rpc('prod_lz_story_add', { p_event: event.id, p_story: payload }); btn.disabled = false; btn.textContent = '✦ Add to the campfire';
    if (!r.ok) return toast(r.error || 'Could not save');
    closeOv('write'); burst = 2.4; flash = 1; sfx.rise();
    let id = r.id; if (r.pv) { id = (ST.reduce((a, x) => Math.max(a, x.id), 0) || 0) + 1; ST.push({ id, key: ME, name: 'You', mine: true, ...d, gen: [...gen], links: payload.links, love: 0, may: 0, no: 0, my: null, st: {}, mySt: [], comments: [], locked: false }); paint(id); } else { await load(); paint(id); }
    GROW[id] = 0; HOT = { story: id }; paintHot(); setTimeout(() => { HOT = null; paintHot(); }, 3400);
    toast(payload.links.length ? `Your story is lit. ${payload.links.length} idea${payload.links.length > 1 ? 's are' : ' is'} feeding it.` : 'Your story is lit above the fire.');
  });
  $('[data-tell]').onclick = () => openComposer();

  /* ---------- the Story Forge: the batch's best-loved parts from every story, mixed into a new one ---------- */
  let FG = {};
  const fcards = (k) => [...ST.filter((x) => x[k] && !x.sample).map((x) => ({ u: x.id + '', id: x.id, title: x.title, name: x.name, text: k === 'hero' && x.heroName ? `${x.heroName}, ${x.hero}` : x[k], raw: x[k], heroName: x.heroName, q: (x.parts || {})[k] || {}, sc: score((x.parts || {})[k]) })),
    ...ST.filter((x) => !x.sample).flatMap((x) => (x.alts || []).filter((a) => a.part === k).map((a) => ({ u: 'a' + a.id, id: x.id, alt: a.id, title: x.title, name: a.name, text: a.text, raw: a.text, q: (x.parts || {})['alt:' + a.id] || {}, sc: score((x.parts || {})['alt:' + a.id]) })))].sort((a, b) => b.sc - a.sc || (a.u > b.u ? 1 : -1));
  function forge(spin) {
    const sh = $('[data-ov="forge"] .cf-sheet'), n = PARTS.filter((k) => FG[k]).length, mixed = new Set(PARTS.map((k) => FG[k]?.u).filter(Boolean)).size;
    sh.innerHTML = `<button class="cb x" data-x aria-label="Close">✕</button><p class="kick">A GAME FOR THE WHOLE BATCH</p><h2>⚗ Story Forge</h2>
      <p class="mut">Every part of every story, ranked by the batch (💗 = 2 · 〜 = 1 · ✎ = −1 · ✕ = −2). Pick one card per row, or hit <b>🎰 Spin</b>, then forge a brand-new story. The original writers are credited on every part.</p>
      <div class="fbar"><div class="fslots">${PARTS.map((k) => `<button class="fs ${FG[k] ? 'on' : ''} ${spin && spin.includes(k) ? 'spin' : ''}" data-fk="${k}" style="--h:${HUES[PARTS.indexOf(k)]}"><i>${PICO[k]}</i><span>${FG[k] ? esc(FG[k].text) : esc(PNAME[k])}</span></button>`).join('')}</div>
        <div class="fmeta"><b>${n}/6 parts</b><span>${mixed > 1 ? `🔥 COMBO ×${mixed} · ${mixed} stories mixed` : 'mix parts from different stories for a combo'}</span></div>
        <div class="fgo"><button class="cb" data-spin>🎰 Spin</button><button class="cb" data-fclear>Clear</button><button class="cb pri" data-fgo ${n ? '' : 'disabled'}>🔥 Forge my story</button></div></div>
      ${PARTS.map((k) => { const C = fcards(k); return `<div class="frow" style="--h:${HUES[PARTS.indexOf(k)]}"><p class="fh"><i>${PICO[k]}</i>${esc(PNAME[k])}<small>${C.length} option${C.length === 1 ? '' : 's'}</small></p><div class="fcards">${C.map((c, i) => `<button class="fc ${FG[k]?.u === c.u ? 'on' : ''}" data-fk="${k}" data-fid="${c.u}">${i === 0 && c.sc > 0 ? '<em class="crown">👑 #1</em>' : `<em>#${i + 1}</em>`}<span>${esc(c.text)}</span><small>${c.alt ? `💡 option for “${esc(c.title)}”` : `from “${esc(c.title)}”`} · ${esc(c.name)}</small><b>💗 ${c.q.up || 0} · 〜 ${c.q.may || 0} · ✎ ${c.q.down || 0} · ✕ ${c.q.rej || 0}<u>${c.sc > 0 ? '+' : ''}${c.sc}</u></b></button>`).join('') || '<span class="mut">No one has written this part yet.</span>'}</div></div>`; }).join('')}`;
    $('[data-ov="forge"]').classList.add('on');
  }
  $('[data-forge]').onclick = () => { if (!ST.filter((x) => !x.sample).length && !staff()) return toast('The Forge opens when the first stories are told.'); sfx.open(); forge(); };
  $('[data-ov="forge"]').addEventListener('click', (e) => {
    if (e.target.matches('.cf-ov,.cf-sw') || e.target.closest('[data-x]')) return closeOv('forge');
    const c = e.target.closest('.fc'); if (c) { const k = c.dataset.fk, u = c.dataset.fid; FG[k] = FG[k]?.u === u ? null : fcards(k).find((x) => x.u === u); sfx.zap(); return forge(); }
    const sl = e.target.closest('.fs'); if (sl) { FG[sl.dataset.fk] = null; sfx.soft(); return forge(); }
    if (e.target.closest('[data-fclear]')) { FG = {}; return forge(); }
    if (e.target.closest('[data-spin]')) { const got = []; PARTS.forEach((k) => { if (FG[k]) return; const C = fcards(k).slice(0, 3); if (!C.length) return; const W = C.map((c) => Math.max(1, c.sc + 3)), t = W.reduce((a, b) => a + b, 0); let r = Math.random() * t; FG[k] = C.find((c, i) => (r -= W[i]) < 0) || C[0]; got.push(k); }); sfx.rise(); return forge(got); }
    if (e.target.closest('[data-fgo]')) {
      const src = PARTS.map((k) => FG[k]).filter(Boolean), stories = [...new Set(src.map((c) => c.id))].map((id) => ST.find((x) => x.id === id)).filter(Boolean);
      const pre = { parts: Object.fromEntries(PARTS.map((k) => [k, FG[k] ? FG[k].raw : ''])), heroName: FG.hero?.heroName || '',
        gen: [...new Set(stories.flatMap((x) => x.gen || []))].slice(0, 4), links: [...new Set(stories.flatMap((x) => x.links || []))], remix: Object.fromEntries(PARTS.filter((k) => FG[k]).map((k) => [k, FG[k].u])) };
      closeOv('forge'); FG = {}; openComposer(pre); toast('Your remix is loaded. Give it a title, change anything, then add it to the campfire.');
    }
  });
  $('[data-back]').onclick = () => close();

  /* ---------- the fire: a flame shader (WebGL) over the stone pit, with embers ---------- */
  const fc = $('.cf-fire'), lc = $('.cf-links'), ec = $('.cf-fx'), lx = lc.getContext('2d'), ex = ec.getContext('2d');
  const DPR = matchMedia('(hover:none)').matches || innerWidth < 760 ? 1 : Math.min(devicePixelRatio || 1, 1.5); let FW = 0, FH = 0, gl = null, prog = null, uT, uR, uS;
  function initGL() {
    gl = fc.getContext('webgl', { premultipliedAlpha: true, alpha: true }); if (!gl) return;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform float t;uniform vec2 r;uniform float s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/r;float y=uv.y*1.05;float x=(uv.x-.5)*1.6/max(.35,s);
 float T=t*2.3;float nz=fbm(vec2(x*3.6,y*4.2-T))+.5*fbm(vec2(x*7.,y*8.-T*1.7))-.25;
 x+=(nz-.5)*.28*y;
 float cone=1.-smoothstep(0.,1.,abs(x)*1.75/(1.1-y*.95+.02));
 float f=cone*(1.-y*1.05);
 f=f*1.5-.24+(nz-.5)*(.5+1.1*y);
 f=clamp(f*smoothstep(0.,.35,cone),0.,1.);
 f*=smoothstep(0.,.16+.05*(nz-.5),uv.y);
 vec3 c=vec3(1.35*f,1.05*f*f*f+.12*f,pow(f,7.)*.9);
 c=mix(vec3(.9,.18,.02)*f,c,smoothstep(.05,.45,f));
 gl_FragColor=vec4(c,clamp(f*1.3,0.,1.));}`;
    const sh = (tp, src) => { const o = gl.createShader(tp); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return; }
    gl.useProgram(prog); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uT = gl.getUniformLocation(prog, 't'); uR = gl.getUniformLocation(prog, 'r'); uS = gl.getUniformLocation(prog, 's');
  }
  function sizeFire() { const m = PORT(); FW = m ? 200 : 300; FH = m ? 300 : 440; fc.width = FW * DPR; fc.height = FH * DPR; fc.style.width = FW + 'px'; fc.style.height = FH + 'px'; fc.style.left = (FX - FW / 2) + 'px'; fc.style.top = (FY - FH - (m ? 10 : 18)) + 'px'; if (gl) gl.viewport(0, 0, fc.width, fc.height); }
  function drawFire(T) { if (!gl) return; const l = level(), s = 0.66 + l * 0.06 + (burst > 0 ? 0.25 : 0) + Math.sin(T * 7) * 0.015; gl.uniform1f(uT, T); gl.uniform2f(uR, fc.width, fc.height); gl.uniform1f(uS, Math.min(1.15, s)); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  const E = [], ember = () => ({ x: FX + (Math.random() - 0.5) * (PORT() ? 40 : 70), y: FY - (PORT() ? 70 : 110), vx: (Math.random() - 0.5) * 40, vy: -(60 + Math.random() * 120) * (burst > 0 ? 1.8 : 1), s: 0.8 + Math.random() * 1.8, life: 0, max: 1.6 + Math.random() * 2.6, ph: Math.random() * 6.28 });

  /* ---------- electric links: from each idea the story uses, straight up into the story ---------- */
  function paths() {
    const P = [], ib = $$('.cf-idea').map((b) => b.getBoundingClientRect()), dk = $('.cf-dock').getBoundingClientRect();
    ST.forEach((s) => { const l = LAN.find((x) => x.s.id === s.id); if (!l) return; const r = l.el.querySelector('.card').getBoundingClientRect(), hot = !!HOT && (HOT.story === s.id || (HOT.idea != null && s.links.includes(ideas[HOT.idea]?.id)));
      s.links.forEach((id, j) => { const k = IDX.get(id), b = ib[k]; if (!b) return; const sx = Math.min(Math.max(b.left + b.width / 2, dk.left + 14), dk.right - 14), st = [sx, b.top + 2], en = [r.left + r.width / 2 + (j - (s.links.length - 1) / 2) * 10, r.bottom - 2], c = [(st[0] + en[0]) / 2 + (en[0] - st[0]) * 0.15, Math.min(st[1], en[1]) + (Math.abs(st[1] - en[1]) * 0.45)];
        const pts = []; for (let i = 0; i <= 36; i++) { const t = i / 36, u = 1 - t; pts.push([u * u * st[0] + 2 * u * t * c[0] + t * t * en[0], u * u * st[1] + 2 * u * t * c[1] + t * t * en[1]]); } P.push({ pts, c: hue(s), hot, id: s.id }); }); });
    return P;
  }
  function drawLinks(T, dt) {
    lx.clearRect(0, 0, innerWidth, innerHeight); const P = paths(), any = !!HOT;
    P.forEach((p, pi) => { const g = GROW[p.id] == null ? 1 : Math.min(1, GROW[p.id]), n = Math.max(2, Math.floor(p.pts.length * g)), pts = p.pts.slice(0, n), a = p.hot ? 1 : any ? 0.07 : 0.28;
      lx.globalCompositeOperation = 'lighter'; lx.lineCap = 'round'; lx.lineJoin = 'round';
      lx.globalAlpha = a * 0.35; lx.strokeStyle = p.c; lx.lineWidth = p.hot ? 8 : 4; lx.beginPath(); pts.forEach(([x, y], i) => (i ? lx.lineTo(x, y) : lx.moveTo(x, y))); lx.stroke();
      const seed = Math.floor(T * 14) + pi * 7; lx.globalAlpha = a; lx.lineWidth = p.hot ? 1.8 : 1.1; lx.strokeStyle = p.hot ? '#fff' : p.c; lx.beginPath();
      pts.forEach(([x, y], i) => { const j = i % 3 ? 0 : ((Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1) * (p.hot ? 7 : 4), q = pts[Math.min(i + 1, pts.length - 1)], dx = q[0] - x, dy = q[1] - y, L = Math.hypot(dx, dy) || 1; const qx = x - dy / L * j, qy = y + dx / L * j; i ? lx.lineTo(qx, qy) : lx.moveTo(qx, qy); }); lx.stroke();
      const dots = g >= 1 ? (p.hot ? 4 : 2) : 0; for (let d = 0; d < dots; d++) { const t = ((T * (p.hot ? 0.34 : 0.18) + d / dots + pi * 0.13) % 1), [x, y] = pts[Math.floor(t * (pts.length - 1))], r = p.hot ? 4 : 2.6, gr = lx.createRadialGradient(x, y, 0, x, y, r * 4); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, p.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); lx.globalAlpha = Math.min(1, a * 1.6); lx.fillStyle = gr; lx.beginPath(); lx.arc(x, y, r * 4, 0, 6.283); lx.fill(); }
      if (g < 1) { const [x, y] = pts[pts.length - 1], gr = lx.createRadialGradient(x, y, 0, x, y, 18); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, p.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); lx.globalAlpha = 1; lx.fillStyle = gr; lx.beginPath(); lx.arc(x, y, 18, 0, 6.283); lx.fill(); } });
    Object.keys(GROW).forEach((k) => { GROW[k] += dt * 0.5; if (GROW[k] >= 1) delete GROW[k]; });
    lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over';
  }

  /* ---------- loop ---------- */
  let mx = 0, my = 0, px = 0, py = 0, t0 = performance.now(), nextPop = 0, raf = 0, lastF = 0, lastFl = 0;
  const LITE = matchMedia('(hover:none)').matches || innerWidth < 760, FLK = [$('.cf-warm'), $('.cf-pit')].filter(Boolean);
  const EMB = (() => { const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d'), r = g.createRadialGradient(24, 24, 0, 24, 24, 24); r.addColorStop(0, 'rgba(255,235,170,1)'); r.addColorStop(0.4, 'rgba(255,140,40,.6)'); r.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 48, 48); return c; })();
  const onMove = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
  function size() { layout(); [lc, ec].forEach((c) => { c.width = innerWidth * DPR; c.height = innerHeight * DPR; c.getContext('2d').setTransform(DPR, 0, 0, DPR, 0, 0); }); sizeFire(); }
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame); if (document.hidden || (LITE && now - lastF < 32)) return; lastF = now;
    const dt = Math.min(0.05, (now - t0) / 1000); t0 = now; const T = now / 1000;
    if (!LITE) { px += (mx - px) * 0.06; py += (my - py) * 0.06; } $('.cf-bg').style.transform = `translate(${-px * 26}px,${-py * 14}px) scale(1.07)`; $('.cf-front').style.transform = `translate(${-px * 60}px,${-py * 30}px) scale(1.1)`;
    if (burst > 0) burst -= dt; if (flash > 0) flash -= dt * 1.2;
    if (!LITE || now - lastFl > 110) { lastFl = now; const fv = (0.72 + Math.sin(T * 7.3) * 0.06 + Math.sin(T * 13.1) * 0.05 + Math.sin(T * 2.1) * 0.06 + (burst > 0 ? 0.25 : 0) + Math.max(0, flash) * 0.5).toFixed(3); FLK.forEach((e) => e.style.setProperty('--fl', fv)); }
    place(T); drawFire(T); drawLinks(T, dt);
    if (T > nextPop) { pop(); nextPop = T + 0.25 + Math.random() * 1.6; }
    ex.clearRect(0, 0, innerWidth, innerHeight); ex.globalCompositeOperation = 'lighter';
    const want = (LITE ? 18 : PORT() ? 30 : 60) * (burst > 0 ? 2.5 : 1); while (E.length < want) E.push(ember());
    for (let i = E.length - 1; i >= 0; i--) { const p = E[i]; p.life += dt; p.x += (p.vx + Math.sin(T * 2 + p.ph) * 16) * dt; p.y += p.vy * dt; if (p.life > p.max || p.y < -10) { E.splice(i, 1); continue; }
      const a = 1 - p.life / p.max, r = p.s * (1 + a) * 3; ex.globalAlpha = a; ex.drawImage(EMB, p.x - r, p.y - r, r * 2, r * 2); }
    ex.globalAlpha = 1; ex.globalCompositeOperation = 'source-over';
  }
  const onKey = (e) => { if (e.key !== 'Escape') return; const o = $$('.cf-ov.on'); if (o.length) o.forEach((x) => x.classList.remove('on')); else close(); };
  function close() { alive = false; cancelAnimationFrame(raf); clearInterval(poll); removeEventListener('resize', size); removeEventListener('pointermove', onMove); removeEventListener('keydown', onKey); root.classList.add('out'); setTimeout(() => root.remove(), 380); if (onClose) onClose(ST); }
  addEventListener('resize', size); addEventListener('pointermove', onMove); addEventListener('keydown', onKey);
  if (!(await load())) { root.remove(); return null; }
  initGL(); dock(); size(); paint(); lastLv = level(); raf = requestAnimationFrame(frame); sfx.open();
  poll = setInterval(() => { if (!$$('.cf-ov.on').length && !document.hidden) reload(); }, 30000);
  if (ctx.compose === 'forge') setTimeout(() => $('[data-forge]').click(), 600); else if (ctx.compose) setTimeout(() => openComposer(), 600);
  let UZ = 1; try { UZ = +localStorage.getItem('lz-cfz') || 1; } catch (e) { /* ok */ } const setZ = () => { root.style.setProperty('--uz', UZ); try { localStorage.setItem('lz-cfz', UZ); } catch (e) { /* ok */ } }; setZ();
  $('.cf-z').addEventListener('click', (e) => { const b = e.target.closest('[data-z]'); if (!b) return; UZ = Math.max(0.6, Math.min(1.4, Math.round((UZ + 0.1 * +b.dataset.z) * 10) / 10)); setZ(); toast('Size ' + Math.round(UZ * 100) + '%'); });
  return { close };
}
