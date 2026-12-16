/* ZICA NEXUS visual engine: depth parallax, floating dust, portal tilt and optional soft sounds.
   Pure effects. It knows nothing about the portal's data, so it can be reused by Level Zero. */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ac = null, on = false;
export const sound = {
  get on() { return on; },
  set(v) { on = !!v; if (on && !ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { on = false; } } if (ac && ac.state === 'suspended') ac.resume(); },
  tone(f, d = 0.09, g = 0.04, type = 'sine', at = 0) {
    if (!on || !ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + d + 0.03);
  },
  hover() { this.tone(620, 0.09, 0.022); this.tone(930, 0.07, 0.012, 'sine', 0.03); },
  click() { this.tone(440, 0.16, 0.045, 'triangle'); this.tone(880, 0.22, 0.035, 'sine', 0.07); this.tone(1320, 0.3, 0.025, 'sine', 0.14); },
  soft() { this.tone(200, 0.2, 0.035); },
};

function sprite(rgb) {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.35, `rgba(${rgb},.45)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c;
}

/** root: the scene element. Layers with data-depth move with the pointer (and drift slowly on their own). Returns a stop function. */
export function sceneFx(root) {
  const layers = [...root.querySelectorAll('[data-depth]')], cv = root.querySelector('canvas.nxfx'), ctx = cv && cv.getContext('2d');
  let tx = 0, ty = 0, cx = 0, cy = 0, vis = true, raf = 0, last = performance.now(), W = 0, H = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5), S = [sprite('255,168,90'), sprite('120,220,240')];
  const n = RM ? 0 : (innerWidth < 700 ? 22 : 44), P = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: 0.25 + Math.random() * 0.75, s: 5 + Math.random() * 13, ph: Math.random() * 6.28, k: Math.random() < 0.62 ? 0 : 1, v: 0.004 + Math.random() * 0.012 }));
  const size = () => { if (!cv) return; W = root.clientWidth; H = root.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const move = (e) => { const r = root.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
  const leave = () => { tx = 0; ty = 0; };
  const frame = (now) => {
    raf = requestAnimationFrame(frame); if (!vis || document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const ax = Math.sin(now * 0.00017) * 0.4, ay = Math.cos(now * 0.00012) * 0.25;
    cx += (tx + ax - cx) * 0.085; cy += (ty + ay - cy) * 0.085;
    layers.forEach((l) => { const d = +l.dataset.depth || 0; l.style.transform = `translate3d(${(-cx * d).toFixed(2)}px,${(-cy * d * 0.55).toFixed(2)}px,0) scale(${l.dataset.sc || 1.07})`; });
    if (!ctx) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
    for (const p of P) {
      p.y -= p.v * dt * (0.6 + p.z); p.ph += dt * (0.6 + p.z); if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
      const tw = 0.45 + 0.55 * Math.sin(p.ph * 2.1), px = p.x * W + Math.sin(p.ph) * 14 * p.z - cx * 34 * p.z, py = p.y * H - cy * 20 * p.z, s = p.s * p.z * 1.6;
      ctx.globalAlpha = 0.22 + 0.5 * tw * p.z; ctx.drawImage(S[p.k], px - s / 2, py - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  };
  size(); const ro = new ResizeObserver(size); ro.observe(root);
  const io = new IntersectionObserver((en) => { vis = en[0].isIntersecting; }, { threshold: 0.01 }); io.observe(root);
  if (!RM) { root.addEventListener('pointermove', move); root.addEventListener('pointerleave', leave); raf = requestAnimationFrame(frame); }
  else layers.forEach((l) => { l.style.transform = 'scale(1.04)'; });
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); };
}

/** Gentle 3D tilt that follows the pointer over each element of `sel` inside root. */
export function tiltAll(root, sel) {
  if (RM) return;
  root.addEventListener('pointermove', (e) => {
    const t = e.target.closest(sel); if (!t) return; const i = t.querySelector('.nxp-i'); if (!i) return; const r = t.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5; i.style.setProperty('--ry', (px * 14).toFixed(1) + 'deg'); i.style.setProperty('--rx', (-py * 12).toFixed(1) + 'deg');
  });
  root.addEventListener('pointerout', (e) => { const t = e.target.closest(sel); if (!t || t.contains(e.relatedTarget)) return; const i = t.querySelector('.nxp-i'); if (i) { i.style.setProperty('--ry', '0deg'); i.style.setProperty('--rx', '0deg'); } });
}
