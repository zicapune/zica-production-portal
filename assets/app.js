// ZICA Production Portal · front end (GitHub Pages + Supabase). No data lives in this file.
const CFG = {
  url: 'https://nyqqfzdxzelweyztqoad.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im55cXFmemR4emVsd2V5enRxb2FkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI5NTU5MDMsImV4cCI6MjEwODUzMTkwM30.1o1oSCLwLcVigSszc-LmFhotoifcVcjjScff7kjn5a4',
  exam: 'https://zicapune.github.io/zica-pune-portal/exams/',
};
// Same storage key as the exam portal => one real sign-in for both (same Supabase project, same site address).
const sb = window.supabase.createClient(CFG.url, CFG.key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: 'zp-exams-auth' },
});

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app');
let ME = null, HOMES = {}, menuOpen = false;

/* ---------- small helpers ---------- */
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
function applyTheme(t) { document.body.classList.toggle('bright', t === 'bright'); }
applyTheme(lsGet('zp-theme') || 'dark');
function toggleTheme() { const t = document.body.classList.contains('bright') ? 'dark' : 'bright'; lsSet('zp-theme', t); applyTheme(t); }
function toast(msg) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = msg; requestAnimationFrame(() => t.classList.add('show')); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 3200); }
function confetti(x, y) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const cols = ['#FFB547', '#FF7A1A', '#5CE1E6', '#ffffff', '#2E86FF'];
  for (let i = 0; i < 26; i++) {
    const d = document.createElement('i'); d.className = 'confetti';
    d.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]};--x:${(Math.random() - .5) * 380}px;--y:${-120 + Math.random() * 420}px`;
    document.body.appendChild(d); setTimeout(() => d.remove(), 1500);
  }
}
function countUps(root) {
  $$('[data-n]', root).forEach((el) => {
    const to = +el.dataset.n || 0; if (matchMedia('(prefers-reduced-motion:reduce)').matches || to === 0) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1000;
    (function step(t) { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); })(t0);
  });
  $$('.bar b[data-w]', root).forEach((b) => setTimeout(() => { b.style.width = b.dataset.w + '%'; }, 120));
}
const pct = (v) => { v = +v || 0; return Math.max(0, Math.min(100, Math.round(v > 1 ? v : v * 100))); };
const kindOf = (ev) => (/2d|movie|film/i.test(ev.name || '') ? '2d' : '3d');
const shortName = (ev) => (ev.name || '').split('–')[0].trim();
const initials = (n) => (n || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const GLOGO = '<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
const THEMEICO = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5"/></svg>';
const lockup = (cls = '') => `<img class="lk-d ${cls}" src="assets/brand/zica-lockup-white.png" alt="ZICA Pune"><img class="lk-b ${cls}" src="assets/brand/zica-lockup-dark.png" alt="ZICA Pune">`;

function backdrop() { if (!$('.bd')) { const b = document.createElement('div'); b.className = 'bd'; b.innerHTML = '<i class="a"></i><i class="b"></i><i class="grid"></i>'; document.body.prepend(b); } }
function setWorld(kind) { document.body.classList.remove('w-2d', 'w-3d'); if (kind) document.body.classList.add('w-' + kind); }
function show(html, after) { app.innerHTML = `<div class="cut">${html}</div>`; window.scrollTo(0, 0); if (after) after(); countUps(app); }

/* ---------- shell ---------- */
function topbar(active) {
  const admin = ME && (ME.role === 'admin' || ME.role === 'viewer');
  const av = ME.avatar ? `<img src="${esc(ME.avatar)}" alt="" referrerpolicy="no-referrer">` : esc(initials(ME.name));
  const links = `<a href="#/" class="${active === 'home' ? 'on' : ''}">Home</a>
      ${ME.role !== 'none' ? `<a href="${CFG.exam}" target="_blank" rel="noopener">Exams ↗</a>` : ''}
      ${admin ? `<a href="#/admin" class="${active === 'admin' ? 'on' : ''}">${ME.role === 'viewer' ? 'Overview' : 'Admin'}</a>` : ''}`;
  return `<header class="top">
    <a href="#/" aria-label="Home" class="row" style="text-decoration:none;gap:10px"><img class="logo" src="assets/brand/zica-mark-clean.png" alt="ZICA"><b style="font-family:var(--disp);letter-spacing:-.02em;font-size:18px">Production Portal</b></a>
    <nav class="nav" aria-label="Main">${links}</nav><div class="sp"></div>
    <button class="ic" id="themeBtn" aria-label="Switch bright or dark theme" title="Bright / dark">${THEMEICO}</button>
    <button class="av" id="avBtn" aria-label="Account menu">${av}</button>
  </header>
  <div class="menu" id="menu"><div class="who"><b>${esc(ME.name)}</b><span>${esc(ME.email)}</span><div style="margin-top:6px"><span class="chip br">${esc(roleLabel())}</span></div></div>
      <button id="outBtn">Sign out</button></div>
  <nav class="tabbar" aria-label="Main">${links}</nav>`;
}
const roleLabel = () => ({ admin: 'Academic Head', faculty: 'Faculty', student: 'Student', viewer: 'Management · view only', none: 'Not approved yet' }[ME.role] || '');
function wireTop() {
  $('#themeBtn')?.addEventListener('click', toggleTheme);
  $('#avBtn')?.addEventListener('click', (e) => { e.stopPropagation(); $('#menu').classList.toggle('open'); });
  document.addEventListener('click', () => $('#menu')?.classList.remove('open'), { once: true });
  $('#outBtn')?.addEventListener('click', async () => { await sb.auth.signOut(); ME = null; HOMES = {}; setWorld(null); route(); });
}

/* ---------- views ---------- */
function viewLoading(msg = 'Warming up the portal…') { show(`<div style="min-height:80vh;display:grid;place-items:center;text-align:center"><div><div class="mono hud">${esc(msg)}</div><div class="bar" style="width:240px;margin:14px auto 0"><b data-w="100" style="transition-duration:2.4s"></b></div></div></div>`); }

function viewLogin(err) {
  setWorld(null);
  show(`<div class="wrap"><div class="top" style="position:static;background:none;backdrop-filter:none"><div class="sp"></div><button class="ic" id="themeBtn" aria-label="Switch bright or dark theme">${THEMEICO}</button></div>
    <section class="hero">
      <div class="copy">
        <div style="max-width:380px">${lockup()}</div>
        <span class="eyebrow">Production Portal</span>
        <h1>Where your best work gets made.</h1>
        <p class="muted">3D War Room and 2D Movie Fiesta, in one place. Sign in with the Google account ZICA already knows you by.</p>
        <div class="row wrapx"><button class="btn gbtn" id="gBtn">${GLOGO}<span>Continue with Google</span></button></div>
        ${err ? `<div class="chip bad" role="alert">${esc(err)}</div>` : ''}
        <div class="hint">Only students and faculty approved by the Academic Head get in. New here? Sign in, then tap “Request access”.</div>
      </div>
      <div class="stage"><img class="mascot fade" src="assets/art/hero-login.webp" alt="ZICA student mascot at a drawing tablet with his robot buddy" width="900" height="643"></div>
    </section></div>`, () => {
    $('#themeBtn').addEventListener('click', toggleTheme);
    $('#gBtn').addEventListener('click', async (e) => {
      e.currentTarget.innerHTML = '<span class="sp2"></span><span>Opening Google…</span>'; e.currentTarget.disabled = true;
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } });
      if (error) viewLogin('Could not start Google sign-in. Please try again.');
    });
  });
}

function viewGate() {
  setWorld(null);
  const suspended = ME.role === 'none' && ME.user_status && ME.user_status !== 'Active';
  const joined = ME.role !== 'none';
  const pend = (ME.requests || []).filter((r) => r.status === 'Pending');
  const taken = new Set(pend.map((r) => r.event_id));
  let sel = null, roleWanted = 'Student';
  const opts = (ME.all_events || []).map((e) => {
    const k = kindOf({ name: e.name });
    return `<button class="opt" data-id="${esc(e.id)}" style="--c:${esc(e.color || '#FF6A00')}" ${taken.has(e.id) ? 'disabled' : ''}><span class="dot"></span><b>${esc(shortName(e))}</b><span class="muted" style="font-size:13px">${taken.has(e.id) ? 'Request sent · waiting for approval' : k === '2d' ? 'From storyboard to screen' : 'Build a brand from scratch'}</span></button>`;
  }).join('');
  show(`<div class="wrap">${topbar('home')}<section class="hero" style="min-height:0;padding-top:20px">
    <div class="copy">
      <span class="eyebrow">${suspended ? 'Access on hold' : joined ? 'Join another production' : 'Almost in'}</span>
      <h1>Hi ${esc(ME.name.split(' ')[0])}, ${suspended ? 'your access is on hold.' : joined ? 'pick the production you want to join.' : 'you are signed in.'}</h1>
      ${suspended ? `<p class="muted">Please speak to the Academic Head. Nothing was deleted.</p>` : `<p class="muted">The Production Portal opens only for people approved by the Academic Head. Tell us which production you belong to and we will take it from there.</p>
      <div class="pick" id="pick">${opts}</div>
      <div class="row wrapx"><span class="muted" style="font-weight:700">I am a</span><button class="chip br" data-role="Student">Student</button><button class="chip" data-role="Faculty">Faculty</button></div>
      <input id="note" maxlength="300" placeholder="Optional note, e.g. batch name or faculty you work with" aria-label="Optional note">
      <div class="row wrapx"><button class="btn" id="reqBtn" disabled>Request access</button><span class="hint" id="reqHint">Choose a production first.</span></div>
      ${pend.length ? `<div class="chip warn">${pend.length} request${pend.length > 1 ? 's' : ''} waiting for the Academic Head</div>` : ''}`}
    </div>
    <div class="stage"><img class="mascot fade" src="assets/art/wave.webp" alt="Waving ZICA student mascot" width="900" height="667"></div>
  </section></div>`, () => {
    wireTop();
    $$('#pick .opt').forEach((b) => b.addEventListener('click', () => { $$('#pick .opt').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); sel = b.dataset.id; $('#reqBtn').disabled = false; $('#reqHint').textContent = ''; }));
    $$('[data-role]').forEach((b) => b.addEventListener('click', () => { roleWanted = b.dataset.role; $$('[data-role]').forEach((x) => x.classList.toggle('br', x === b)); }));
    $('#reqBtn')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget; btn.disabled = true; btn.innerHTML = '<span class="sp2"></span> Sending…';
      const { data, error } = await sb.rpc('prod_request_access', { p_event: sel, p_role: roleWanted, p_note: $('#note').value });
      if (error || !data?.ok) { toast('Could not send. Please try again.'); btn.disabled = false; btn.textContent = 'Request access'; return; }
      const r = $('#reqBtn').getBoundingClientRect(); confetti(r.left + 40, r.top);
      toast(data.already ? 'You already have access. Refreshing…' : 'Request sent. The Academic Head has been notified.'); await load(); route();
    });
  });
}

function worldCard(ev) {
  const k = kindOf(ev), h = HOMES[ev.id];
  const done = h ? pct(h.totals && h.totals.assets ? (h.totals.approved / h.totals.assets) : 0) : 0;
  const line = ev.cap === 'student' ? 'Your work, your pace' : ev.cap === 'faculty' ? 'Review and guide' : ev.cap === 'viewer' ? 'View only' : 'All yours';
  return `<a class="pc w${k} pop" href="#/e/${esc(ev.id)}"><span class="tag">${k === '2d' ? 'LIVE · 2D' : 'LIVE · 3D'}</span><h3>${esc(shortName(ev))}</h3><span class="muted">${esc(k === '2d' ? 'From storyboard to screen' : 'Build a brand from scratch')} · ${esc(line)}</span>
    <div style="margin-top:auto"><div class="bar"><b data-w="${done}"></b></div><div class="muted" style="margin-top:8px;font-size:13px">${h ? `${h.totals.approved} of ${h.totals.assets} assets approved` : 'Loading progress…'}</div></div>
    <img class="mini mascot" src="assets/art/${k === '2d' ? 'hero-login' : 'vr3d'}.webp" alt="" style="${k === '3d' ? 'width:26%' : ''}"></a>`;
}

function viewHome() {
  setWorld(null);
  const greet = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const open = new Set(ME.events.map((e) => e.id));
  const locked = (ME.all_events || []).filter((e) => !open.has(e.id) && ME.role !== 'viewer');
  show(`<div class="wrap">${topbar('home')}
    <section class="hero" style="min-height:0;padding:26px 0 10px">
      <div class="copy"><span class="eyebrow">${esc(greet)}</span><h1>Hi ${esc(ME.name.split(' ')[0])}, ready to ship something great?</h1>
        <p class="muted">Everything you do here is saved the moment you do it.</p>
        <div class="row wrapx"><span class="chip br">${esc(roleLabel())}</span><span class="chip">${ME.events.length} production${ME.events.length === 1 ? '' : 's'}</span></div></div>
      <div class="stage" style="max-width:420px;margin:auto"><img class="mascot fade" src="assets/art/wave.webp" alt="Waving ZICA student mascot" width="900" height="667"></div>
    </section>
    <h2 style="margin:18px 0 14px">Your portals</h2>
    <div class="grid2" id="portals">${ME.events.map(worldCard).join('')}
      <a class="pc ex pop" href="${CFG.exam}" target="_blank" rel="noopener"><span class="tag">EXAMS</span><h3>Exam portal</h3><span class="muted">Eligibility, booking and results. Same Google sign-in, no new password.</span><span class="btn sm ghost" style="margin-top:auto;align-self:flex-start;background:#ffffff26;color:#fff;box-shadow:none">Open exams ↗</span></a>
      ${locked.map((e) => `<a class="pc dash pop" href="#/request"><span class="chip">New production?</span><h3>${esc(shortName(e))}</h3><span class="muted">You are not part of this one yet. Tap once and the Academic Head decides.</span><span class="btn sm" style="margin-top:auto;align-self:flex-start">Request access</span></a>`).join('')}
    </div>
    <div class="card" style="margin-top:22px"><div class="eyebrow">Coming next</div><h3 style="margin:8px 0 4px">Uploads, timers and team chat</h3><p class="muted" style="margin:0">Your current portal keeps handling these until the switch. Nothing is lost, and nothing here changes your work.</p></div>
  </div>`, () => { wireTop(); loadHomes(); });
}

async function loadHomes() {
  await Promise.all(ME.events.map(async (ev) => { if (HOMES[ev.id]) return; const { data } = await sb.rpc('prod_event_home', { p_event: ev.id }); if (data?.ok) HOMES[ev.id] = data; }));
  if (location.hash === '' || location.hash === '#/' || location.hash === '#') { const p = $('#portals'); if (p) { $$('.pc[href^="#/e/"]', p).forEach((a) => { const id = decodeURIComponent(a.getAttribute('href').slice(4)); const ev = ME.events.find((e) => e.id === id); if (ev && HOMES[id]) a.outerHTML = worldCard(ev).replace('pop', ''); }); countUps(p); } }
}

async function viewEvent(id) {
  const ev = ME.events.find((e) => e.id === id); if (!ev) { location.hash = '#/'; return; }
  const k = kindOf(ev); setWorld(k); viewLoading(k === '2d' ? 'Rolling camera…' : 'Loading mission data…');
  let h = HOMES[id]; if (!h) { const { data, error } = await sb.rpc('prod_event_home', { p_event: id }); if (error || !data?.ok) { toast('Could not load this production.'); location.hash = '#/'; return; } h = HOMES[id] = data; }
  const t = h.totals || {}, staff = h.cap !== 'student';
  const tiles = staff
    ? [['Assets', t.assets], ['Approved', t.approved], ['In progress', t.inprogress], ['Waiting for a student', t.todo]]
    : [['My assets', h.mine.length], ['Approved', h.mine.filter((m) => m.status === 'Complete').length], ['Under review', h.mine.filter((m) => m.status === 'Submitted').length], ['Sent back', h.mine.filter((m) => m.status === 'Send Back').length]];
  const mineHtml = h.mine.length ? h.mine.map((m) => {
    const st = { Complete: ['ok', 'Approved'], Submitted: ['br', 'In review'], 'In Progress': ['br', 'In progress'], Assigned: ['', 'Assigned'], 'Send Back': ['warn', 'Sent back'] }[m.status] || ['', m.status];
    return `<div class="card hover pop"><div class="thumb" style="${m.thumb ? `background-image:url('${esc(m.thumb)}')` : ''}">${m.thumb ? '' : esc((m.asset_id || '').slice(0, 8))}</div>
      <div class="row" style="margin:12px 0 6px"><h3 style="flex:1">${esc(m.name || m.asset_id)}</h3><span class="chip ${st[0]}">${esc(st[1])}</span></div>
      <div class="muted" style="font-size:13px;margin-bottom:10px">${esc(m.category || '')}${m.stage ? ' · ' + esc(m.stage) : ''}</div>
      <div class="bar"><b data-w="${pct(m.progress)}"></b></div></div>`; }).join('')
    : `<div class="card" style="grid-column:1/-1;text-align:center;padding:40px"><img src="assets/art/${k === '2d' ? 'wave' : 'vr3d'}.webp" alt="" width="120" style="margin-bottom:10px"><h3>Nothing assigned to you yet</h3><p class="muted" style="margin:6px 0 0">When your faculty gives you a scene or an asset, it shows up here.</p></div>`;
  const teamHtml = staff ? `<h2 style="margin:30px 0 12px">${k === '2d' ? 'The crew' : 'Squad status'}</h2><div class="card" style="overflow-x:auto"><table class="tbl"><thead><tr><th>Student</th><th>Working on</th><th>In review</th><th>Approved</th></tr></thead><tbody>${(h.team || []).map((r) => `<tr><td><b>${esc(r.name)}</b></td><td>${r.active}</td><td>${r.submitted}</td><td>${r.done}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">No assignments yet.</td></tr>'}</tbody></table></div>` : '';
  show(`<div class="wrap">${topbar('home')}
    <section class="banner pop"><span class="claq">${k === '2d' ? 'SCENE 01 · TAKE 01' : 'MISSION BRIEF // LIVE'}</span>
      <div class="row wrapx" style="gap:24px;align-items:flex-end"><div style="flex:1;min-width:260px"><span class="eyebrow">${k === '2d' ? 'Movie Fiesta' : 'War Room'}</span>
        <h1 style="margin:8px 0 8px;color:#fff">${esc(ev.name)}</h1><div style="opacity:.9;max-width:52ch">${esc(ev.description || (k === '2d' ? 'From storyboard to screen. Make the film together.' : 'Build a brand from scratch, asset by asset.'))}</div>
        <div class="row wrapx" style="margin-top:14px"><span class="chip" style="color:#fff;border-color:#fff5;background:#0003">${esc(h.cap === 'student' ? 'Student' : h.cap === 'viewer' ? 'View only' : h.cap === 'faculty' ? 'Faculty' : 'Academic Head')}</span>${ev.end ? `<span class="chip" style="color:#fff;border-color:#fff5;background:#0003">Ends ${esc(new Date(ev.end).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }))}</span>` : ''}</div></div>
        <img class="mascot" src="assets/art/${k === '2d' ? 'hero-login' : 'vr3d'}.webp" alt="" style="width:${k === '2d' ? '260px' : '150px'}"></div></section>
    <div class="grid2" style="margin-top:20px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${tiles.map(([l, n]) => `<div class="card stat pop"><div class="hud">${esc(l)}</div><div class="n" data-n="${+n || 0}">0</div></div>`).join('')}</div>
    <h2 style="margin:30px 0 12px">${staff ? 'Overview' : (k === '2d' ? 'My scenes and assets' : 'My assets')}</h2>
    ${staff ? '' : `<div class="grid2" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${mineHtml}</div>`}
    ${teamHtml}
    <div class="card" style="margin-top:26px"><div class="eyebrow">Arriving next</div><p class="muted" style="margin:8px 0 0">Uploads with a live percentage bar, the timer, team chat and e-mail alerts are being moved over now. Until the switch, keep using the current portal for those.</p></div>
  </div>`, wireTop);
}

async function viewAdmin() {
  setWorld(null); viewLoading('Opening the control room…');
  const { data, error } = await sb.rpc('prod_admin_overview');
  if (error || !data?.ok) { toast('Admins only.'); location.hash = '#/'; return; }
  const can = ME.role === 'admin';
  const rq = data.requests.length ? data.requests.map((r) => `<div class="rq pop" data-id="${r.id}"><span class="av">${esc(initials(r.name || r.email))}</span>
    <div style="flex:1;min-width:200px"><b>${esc(r.name || r.email)}</b><div class="muted" style="font-size:13px;word-break:break-all">${esc(r.email)}</div>
    <div style="font-size:13px;margin-top:4px">Wants <b>${esc(r.role)}</b> access to <b>${esc(r.event_name || 'a production')}</b>${r.note ? ` · “${esc(r.note)}”` : ''}</div></div>
    ${can ? `<button class="btn ok sm" data-act="approve">Approve</button><button class="btn ghost sm" data-act="reject">Reject</button><button class="btn ghost sm" data-act="ignore">Ignore</button>` : ''}</div>`).join('')
    : `<div style="text-align:center;padding:26px"><img src="assets/art/thumbsup.webp" alt="" width="110"><h3 style="margin-top:8px">Nobody is waiting</h3><p class="muted" style="margin:4px 0 0">New sign-ins that ask for access appear here.</p></div>`;
  show(`<div class="wrap">${topbar('admin')}
    <div class="eyebrow" style="margin-top:14px">${can ? 'Academic Head' : 'Management'}</div><h1 style="margin:6px 0 18px;font-size:clamp(30px,4vw,44px)">${can ? 'Control room' : 'Overview'}</h1>
    <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
      <div class="card stat"><div class="hud">Waiting for you</div><div class="n" data-n="${data.requests.length}">0</div></div>
      ${data.events.map((e) => `<div class="card stat" style="border-top:4px solid var(--brand)"><div class="hud">${esc(shortName(e))}</div><div class="n" data-n="${e.students}">0</div><div class="muted" style="font-size:13px">students · ${e.approved}/${e.assets} assets approved</div></div>`).join('')}
    </div>
    <div class="grid2" style="margin-top:20px;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));align-items:start">
      <div class="card"><div class="row"><h2 style="flex:1">Access requests</h2><span class="chip br">Approve · Reject · Ignore</span></div><p class="muted" style="margin:6px 0 14px">People who signed in with Google but are not approved yet. They see nothing until you decide.</p><div style="display:grid;gap:12px" id="rqs">${rq}</div></div>
      <div class="card"><h2>Who sees what</h2><div style="display:grid;gap:12px;margin-top:12px;font-size:14px">
        <div class="row"><span class="chip br" style="min-width:96px;justify-content:center">Admin</span><span>Everything, including exam photos and videos. Your 3 accounts only.</span></div>
        <div class="row"><span class="chip" style="min-width:96px;justify-content:center">Faculty</span><span>Only the productions and batches you allow. Never exam material.</span></div>
        <div class="row"><span class="chip ok" style="min-width:96px;justify-content:center">Student</span><span>Only the productions they are approved for, and their own work.</span></div>
        <div class="row"><span class="chip" style="min-width:96px;justify-content:center">Management</span><span>View only. No controls.</span></div></div></div>
    </div></div>`, () => {
    wireTop();
    $$('#rqs [data-act]').forEach((b) => b.addEventListener('click', async () => {
      const row = b.closest('.rq'); const act = b.dataset.act; $$('button', row).forEach((x) => { x.disabled = true; });
      const { data: r, error: er } = await sb.rpc('prod_admin_decide', { p_id: +row.dataset.id, p_decision: act });
      if (er || !r?.ok) { toast(r?.error || 'Something went wrong. Please try again.'); $$('button', row).forEach((x) => { x.disabled = false; }); return; }
      const bb = b.getBoundingClientRect(); if (act === 'approve') confetti(bb.left + 30, bb.top);
      row.style.transition = '.4s'; row.style.opacity = '0'; row.style.transform = 'translateX(30px)'; setTimeout(() => row.remove(), 400);
      toast(act === 'approve' ? 'Approved. They can open it now.' : act === 'reject' ? 'Rejected.' : 'Ignored.');
    }));
  });
}

/* ---------- routing ---------- */
async function load() {
  const { data, error } = await sb.rpc('prod_me'); if (error || !data?.ok) throw error || new Error('me failed');
  ME = data;
}
async function route() {
  backdrop();
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { ME = null; return viewLogin(); }
  if (!ME) { viewLoading(); try { await load(); } catch (e) { return viewLogin('We could not reach the portal. Check your internet and try again.'); } }
  if (ME.role === 'none') return viewGate();
  const h = location.hash || '#/';
  if (h.startsWith('#/e/')) return viewEvent(decodeURIComponent(h.slice(4)));
  if (h === '#/admin' && (ME.role === 'admin' || ME.role === 'viewer')) return viewAdmin();
  if (h === '#/request') return viewGate();
  return viewHome();
}
addEventListener('hashchange', route);
sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN' && !ME) route(); if (ev === 'SIGNED_OUT') { ME = null; route(); } });
route();
