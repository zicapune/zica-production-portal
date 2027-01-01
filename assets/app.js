// ZICA Production Portal · front end (GitHub Pages + Supabase). No data lives in this file.
import { sceneFx, tiltAll, sound } from './nexus.js?v=90';
const CFG = {
  url: 'https://nyqqfzdxzelweyztqoad.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im55cXFmemR4emVsd2V5enRxb2FkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI5NTU5MDMsImV4cCI6MjEwODUzMTkwM30.1o1oSCLwLcVigSszc-LmFhotoifcVcjjScff7kjn5a4',
};
// Same storage key as the exam portal => one real sign-in for both (same Supabase project, same site address).
const sb = window.supabase.createClient(CFG.url, CFG.key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: 'zp-exams-auth' },
});
/* Shot thumbnails that live on Google Drive are stored as "gd!<fileId>"; turn them into Drive's light thumbnail picture. */
{ const GDR = /https:\/\/[^"']*?\/portal-media\/f\/gd!([\w-]+)/g, GHR = /https:\/\/[^"']*?\/portal-media\/f\/gh:([\w./-]+)/g, _rpc = sb.rpc.bind(sb);
  sb.rpc = (fn, a, o) => _rpc(fn, a, o).then((r) => { if (r && r.data != null) { const s = JSON.stringify(r.data); if (s.indexOf('/f/gd!') > -1 || s.indexOf('/f/gh:') > -1) r.data = JSON.parse(s.replace(GDR, 'https://drive.google.com/thumbnail?id=$1&sz=w640').replace(GHR, '$1')); } return r; }); }

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app');
let ME = null, HOMES = {};
/* ---------- preview: the Academic Head looks at a production as a faculty member or a student (read-only) ---------- */
let PREVIEW = null, PEOPLE = null;
const PV_READ = new Set(['prod_archived', 'prod_assets', 'prod_event_home', 'prod_feed', 'prod_final_overview', 'prod_final_state', 'prod_leaderboard', 'prod_lib_comments', 'prod_library', 'prod_live', 'prod_my_cards', 'prod_my_time_detail', 'prod_my_work', 'prod_people', 'prod_qa_queue', 'prod_roster', 'prod_shot_history', 'prod_shots_list', 'prod_timer_state', 'prod_sticker_list', 'prod_person', 'prod_lz_p3', 'prod_lz_gdd', 'prod_lz_gdd_history', 'prod_lz_daily', 'prod_lz_show_get', 'prod_my_media']);
const PV_PASS = new Set(['prod_admin_people', 'prod_me']);
const _rpc = sb.rpc.bind(sb);
sb.rpc = (fn, args) => (!PREVIEW || PV_PASS.has(fn)) ? _rpc(fn, args)
  : PV_READ.has(fn) ? _rpc('prod_preview', { p_email: PREVIEW.email, p_fn: fn, p_args: args || {} })
  : Promise.resolve({ data: { ok: false, error: 'Preview only. Nothing is saved.' }, error: null });
async function ensurePeople(force) { if (!PEOPLE || force) { const { data } = await sb.rpc('prod_admin_people'); PEOPLE = data?.ok ? data : null; } return PEOPLE; }
function pvOptions(evId) {
  const P = PEOPLE; if (!P) return '';
  const fac = P.faculty.filter((u) => u.status === 'Active' && u.events.includes(evId)), stu = P.students.filter((u) => u.events.includes(evId));
  return `${fac.length ? `<optgroup label="Faculty">${fac.map((u) => `<option value="${esc(u.email)}">${esc(u.name)}</option>`).join('')}</optgroup>` : ''}${stu.length ? `<optgroup label="Students">${stu.map((u) => `<option value="${esc(u.email)}">${esc(u.name)}</option>`).join('')}</optgroup>` : ''}`;
}
function pvBar(id) {
  if (!PREVIEW) return '';
  return `<div class="pvbar"><span>👁 <b>Preview</b> · you are seeing this as <b>${esc(PREVIEW.name)}</b> (${esc(PREVIEW.role)})</span><span class="pvnote">Read-only. Nothing you click here is saved or sent.</span><select id="pvSwitch" aria-label="Switch preview"><option value="">Switch to…</option>${pvOptions(id)}</select><a class="btn sm" href="#/e/${esc(id)}">Exit preview</a></div><a class="pvfab" href="#/e/${esc(id)}">👁 Exit preview</a>`;
}
async function pvWire(id, offer) {
  $('#pvSwitch')?.addEventListener('change', (e) => { if (e.target.value) location.hash = '#/e/' + id + '/as/' + encodeURIComponent(e.target.value); });
  const host = $('#pvHost'); if (!offer || !host) return;
  const P = await ensurePeople(); if (!P || CUR_EV !== id || !$('#pvHost')) return;
  host.innerHTML = `<select class="pvsel" id="pvPick" aria-label="View as"><option value="">👁 View as…</option>${pvOptions(id)}</select>`;
  $('#pvPick').addEventListener('change', (e) => { if (e.target.value) location.hash = '#/e/' + id + '/as/' + encodeURIComponent(e.target.value); });
}

/* ---------- small helpers ---------- */
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
const SUN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5"/></svg>';
const MOON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>';
const isDark = () => document.body.classList.contains('dark');
const themeIco = () => (isDark() ? SUN : MOON);
function applyTheme(t) { document.body.classList.toggle('dark', t === 'dark'); $$('.tbtn').forEach((b) => { b.innerHTML = themeIco(); }); const m = $('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#16132A' : '#FFD23F'; }
applyTheme(lsGet('zp-theme2') || 'bright');
function toggleTheme() { const t = isDark() ? 'bright' : 'dark'; lsSet('zp-theme2', t); applyTheme(t); }
function toast(msg) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = msg; requestAnimationFrame(() => t.classList.add('show')); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 3200); }
function confetti(x, y) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const cols = ['#FFD23F', '#FF6A00', '#5BC8F5', '#B794F6', '#6EE08A', '#2E7DFF'];
  for (let i = 0; i < 28; i++) {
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
const kindOf = (ev) => (/level zero/i.test(ev.name || '') ? 'lz' : /2d|movie|film/i.test(ev.name || '') ? '2d' : '3d');
const shortName = (ev) => (ev.name || '').split(/[–·]/)[0].trim();
const initials = (n) => (n || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '');
const dateInput = (iso) => (iso ? new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) : '');
const imgBanner = (ev) => (kindOf(ev) === '2d' ? ev.banner || ev.poster || ev.background : ev.background || ev.poster || ev.banner) || '';
const imgCard = (ev) => (kindOf(ev) === '2d' ? ev.banner || ev.poster || ev.background : ev.poster || ev.background || ev.banner) || '';
const cssUrl = (u) => (u ? `background-image:url('${esc(u)}')` : '');
const GLOGO = '<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
const lockup = () => '<div class="lock"><img class="lk-d" src="assets/brand/zica-lockup-white.png" alt="ZICA Pune"><img class="lk-b" src="assets/brand/zica-lockup-dark.png" alt="ZICA Pune"></div>';

function setWorld(kind) { document.body.classList.remove('w-2d', 'w-3d', 'w-nx', 'w-lz'); if (kind) document.body.classList.add('w-' + kind); filmWorld(kind === '2d'); }
/* ---------- 2D War Room: the page plays the film. Eight story chapters behind the page, one fading into the next as you scroll ---------- */
const W2D = 'assets/w2d/', W2V = 'v=68';
const CH2D = [['dawn', 'SH010 · The village wakes'], ['home', 'SH100 · Night at the gate'], ['bonfire', 'SH130 · A light in the house, a watcher in the dark'], ['jeep', 'SH240 · Morning at the gate'],
  ['morning', 'SH300 · The quiet courtyard'], ['run', 'SH400 · Mithu’s warning reaches school'], ['brave', 'SH500 · The run home'], ['together', 'SH720 · Together again']];
const EM2D = { 'Storyboard': 'storyboard', 'Character Design': 'character', 'Background Design': 'background', 'Staging': 'staging', 'Animation': 'animation', 'Rigging': 'rigging', 'Lip Sync & Facial Expression': 'lipsync', 'Prop Design': 'props', 'Camera & Compositing': 'camera', 'Sound / SFX': 'sound', 'VFX': 'vfx', 'Expression Sheet': 'expressions' };
const em2d = (cat, cls = 'em2d') => EM2D[cat] ? `<img class="${cls}" src="${W2D}em_${EM2D[cat]}.webp?${W2V}" alt="" loading="lazy">` : '';
const is2d = () => { const ev = ME?.events?.find((e) => e.id === CUR_EV); return !!ev && kindOf(ev) === '2d'; };
let FILM = null;
function filmWorld(want) {
  if (!want) { if (FILM) { removeEventListener('scroll', FILM.on); removeEventListener('resize', FILM.on); removeEventListener('pointermove', FILM.mv); FILM.el.remove(); FILM = null; } return; }
  if (FILM) return;
  const el = document.createElement('div'); el.id = 'film2d'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = CH2D.map((x, i) => `<i data-i="${i}"></i>`).join('') + '<b class="f2cap"></b>';
  document.body.prepend(el);
  const L = [...el.querySelectorAll('i')], cap = el.querySelector('.f2cap'), RMo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mx = 0, raf = 0, lastC = -1;
  const load = (i) => { const d = L[i]; if (d && !d.dataset.ok) { d.dataset.ok = 1; d.style.backgroundImage = `url('${W2D}ch_${CH2D[i][0]}.webp?${W2V}'), url('${W2D}ch_${CH2D[i][0]}_s.webp?${W2V}')`; } };
  const paint = () => {
    raf = 0; const max = Math.max(1, document.documentElement.scrollHeight - innerHeight), p = Math.min(1, Math.max(0, scrollY / max)), c = p * (L.length - 1);
    L.forEach((d, i) => { const k = Math.max(0, 1 - Math.abs(c - i)); if (Math.abs(c - i) < 1.6) load(i);
      d.style.opacity = k.toFixed(3); d.style.visibility = k > 0.001 ? 'visible' : 'hidden';
      if (!RMo && k > 0) d.style.transform = `translate3d(${(mx * -12).toFixed(1)}px, ${((i - c) * 7).toFixed(2)}vh, 0) scale(${(1.1 - k * 0.03).toFixed(3)})`; });
    const ci = Math.round(c); if (ci !== lastC) { lastC = ci; cap.classList.remove('on'); setTimeout(() => { cap.textContent = '🎬 ' + CH2D[ci][1] + ' · painted by our students'; cap.classList.add('on'); }, 180); }
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
  const mv = (e) => { mx = e.clientX / innerWidth - 0.5; on(); };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', on, { passive: true });
  if (!matchMedia('(hover:none)').matches && !RMo) addEventListener('pointermove', mv, { passive: true });
  FILM = { el, on, mv }; load(0); load(1); paint(); setTimeout(on, 800); setTimeout(on, 2500);
}
/* ---------- credit footer: made for ZICA Pune Kothrud, links editable by the Academic Head ---------- */
let CREDIT = null;
const CRI = {
  web: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9c-2.6-2.8-3.9-5.8-3.9-9S9.4 5.8 12 3z"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
  ig: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/></svg>',
  yt: '<svg viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></svg>',
  li: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.4-2.6S16 11.4 16 13v3"/></svg>',
  fb: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M13.2 21v-7.3h2.3l.4-2.7h-2.7V9.4c0-.8.3-1.4 1.4-1.4h1.4V5.6a17 17 0 0 0-2.1-.1c-2.1 0-3.4 1.3-3.4 3.6V11H8.2v2.7h2.3V21"/></svg>' };
const CRN = { web: 'Website', mail: 'Email', ig: 'Instagram', yt: 'YouTube', li: 'LinkedIn', fb: 'Facebook' };
function crIcons(g, who) {
  return ['web', 'mail', 'yt', 'ig', 'li', 'fb'].filter((k) => g && g[k]).map((k) => { const v = String(g[k]);
    const href = k === 'mail' ? 'mailto:' + v : /^https:\/\//i.test(v) ? v : ''; if (!href) return '';
    return `<a class="zci" href="${esc(href)}" ${k === 'mail' ? '' : 'target="_blank" rel="noopener noreferrer"'} title="${esc(who + ' · ' + CRN[k] + (k === 'mail' ? ': ' + v : ''))}" aria-label="${esc(who + ' ' + CRN[k])}">${CRI[k]}</a>`; }).join('');
}
function creditHTML(mini) {
  const c = CREDIT || {}, org = crIcons(c.org, 'ZICA Pune Kothrud'), me = crIcons(c.me, 'Chaitanya Jadkar');
  if (mini) return `<div class="ics">${org}${me ? '<i></i>' + me : ''}</div><div class="t"><span>Designed &amp; developed for <b>ZICA Pune Kothrud</b></span><span>by Chaitanya Jadkar · Academic Head</span></div><b class="cc" aria-hidden="true">©</b>`;
  return `<div class="zc-org"><p>Designed &amp; developed for</p><b>ZICA Pune Kothrud</b><div class="zc-ics">${org}</div></div>
    <div class="zc-sep"><i></i><span>by</span><i></i></div>
    <div class="zc-me"><b>Chaitanya Jadkar</b><p>Academic Head</p><div class="zc-ics">${me}</div></div>
    <p class="zc-note">All content and student work © ${new Date().getFullYear()} ZICA Pune Kothrud and the respective students.</p>`;
}
function paintCredit() { $$('.zcred').forEach((f) => { f.innerHTML = creditHTML(false); }); const m = $('#zcmini'); if (m) m.innerHTML = creditHTML(true); }
async function loadCredit(force) { if (CREDIT && !force) return CREDIT; try { const { data } = await sb.rpc('prod_site_credit'); CREDIT = data || {}; } catch (e) { CREDIT = CREDIT || {}; } paintCredit(); return CREDIT; }
function creditMini(on) { let m = $('#zcmini'); if (!on) { m?.remove(); return; } if (!m) { m = document.createElement('div'); m.id = 'zcmini'; m.tabIndex = 0; m.setAttribute('aria-label', 'Credits'); document.body.appendChild(m); } m.innerHTML = creditHTML(true); loadCredit(); }
/* keep the portal's pictures on the device after the first visit (pictures only; code always loads fresh) */
try { if ('serviceWorker' in navigator && location.protocol === 'https:') { const reg = () => navigator.serviceWorker.register('sw.js').catch(() => {}); if (document.readyState === 'complete') setTimeout(reg, 1500); else addEventListener('load', () => setTimeout(reg, 1500)); } } catch (e) { /* optional */ }
function show(html, after) { app.innerHTML = `<div class="cut">${html}<footer class="zcred">${CREDIT ? creditHTML(false) : ''}</footer></div>`; if (!CREDIT) loadCredit(); window.scrollTo(0, 0); if (after) after(); countUps(app); }

/* ---------- shell ---------- */
const roleLabel = () => ({ admin: 'Academic Head', faculty: 'Faculty', student: 'Student', viewer: 'Management · view only', none: 'Not approved yet' }[ME.role] || '');
function topbar(active) {
  const admin = ME && (ME.role === 'admin' || ME.role === 'viewer');
  const av = ME.avatar ? `<img src="${esc(ME.avatar)}" alt="" referrerpolicy="no-referrer">` : esc(initials(ME.name));
  const links = `<a href="#/" class="${active === 'home' ? 'on' : ''}">Home</a>${admin ? `<a href="#/admin" class="${active === 'admin' ? 'on' : ''}">${ME.role === 'viewer' ? 'Overview' : 'Admin'}</a>` : ''}`;
  return `<header class="top"><div class="in">
      <a href="https://zicapune.github.io/zica-pune-portal/exams/dashboard.html" aria-label="Back to your ZICA dashboard" title="Back to your ZICA dashboard" class="zbrand"><img class="zb-d" src="assets/brand/zica-horizontal-dark.png" alt="ZICA"><img class="zb-b" src="assets/brand/zica-lockup-dark.png" alt="ZICA"></a><a href="#/" class="ztag" aria-label="Production Portal home">Production<b>Portal</b></a>
      <nav class="nav" aria-label="Main">${links}</nav><div class="sp"></div>
      <span id="zsw"></span>
      <button class="ic tbtn" id="themeBtn" aria-label="Switch between bright and dark" title="Bright / dark">${themeIco()}</button>
      <button class="av" id="avBtn" aria-label="Account menu">${av}</button></div></header>
    <div class="menu" id="menu"><div class="who"><b>${esc(ME.name)}</b><span>${esc(ME.email)}</span><div style="margin-top:8px"><span class="chip br">${esc(roleLabel())}</span></div></div>
      <button id="outBtn">Sign out</button></div>
    ${admin ? `<nav class="tabbar" aria-label="Main">${links}</nav>` : ''}`;
}
function wireTop() {
  // Same backend as the rest of ZICA, so a preview started on the dashboard
  // is still running here. Without this bar a student-view session had no
  // way back from the Production Portal at all.
  if (window.ZicaPreview) {
    sb.rpc('acad_whoami').then(({ data }) => {
      try { ZicaPreview.show(data || {}, sb); } catch (e) {}
    }).catch(() => {});
  }
  // the way back to the rest of ZICA: dashboard, notes, exams, syllabus
  if (window.ZicaSwitch && $('#zsw')) {
    const role = ({ admin: 'admin', viewer: 'management', faculty: 'faculty', student: 'student' })[ME?.role] || 'student';
    ZicaSwitch.mount({ here: 'production', role, into: $('#zsw') });
  }
  $('#themeBtn')?.addEventListener('click', toggleTheme);
  $('#avBtn')?.addEventListener('click', (e) => { e.stopPropagation(); $('#menu').classList.toggle('open'); });
  document.addEventListener('click', () => $('#menu')?.classList.remove('open'), { once: true });
  $('#outBtn')?.addEventListener('click', async () => { await sb.auth.signOut(); history.replaceState(null, '', location.pathname); ME = null; HOMES = {}; chatDestroy(); setWorld(null); route(); });
}

/* ---------- views ---------- */
function viewLoading(msg = 'Warming up the portal…') { show(`<div style="min-height:80vh;display:grid;place-items:center;text-align:center"><div><div style="font:800 13px var(--body);letter-spacing:.14em;text-transform:uppercase">${esc(msg)}</div><div class="bar" style="width:240px;margin:14px auto 0"><b data-w="100" style="transition-duration:2.4s"></b></div></div></div>`); }

function viewLogin(err) {
  setWorld(null); chatDestroy();
  show(`<div class="wrap" style="padding-top:14px">
    <div class="row"><div class="sp"></div><button class="ic tbtn" id="themeBtn" aria-label="Switch between bright and dark">${themeIco()}</button></div>
    <section class="hero tall">
      <div class="copy">
        ${lockup()}
        <span class="eyebrow">Production Portal</span>
        <h1>Where your best work gets made.</h1>
        <p class="muted">3D War Room and 2D Movie Fiesta, in one place. Sign in with the Google account ZICA already knows you by.</p>
        <div class="row wrapx"><button class="btn gbtn" id="gBtn">${GLOGO}<span>Continue with Google</span></button></div>
        ${err ? `<div class="chip bad" role="alert">${esc(err)}</div>` : ''}
        <div class="hint">Only students and faculty approved by the Academic Head get in. New here? Sign in, then tap “Request access”.</div>
      </div>
      <div class="burst"><img class="mascot" src="assets/art/hero-login.webp" alt="ZICA student mascot at a drawing tablet with his robot buddy" width="900" height="643"></div>
    </section></div>`, () => {
    $('#themeBtn').addEventListener('click', toggleTheme);
    $('#gBtn').addEventListener('click', async (e) => {
      e.currentTarget.innerHTML = '<span class="sp2" style="border-color:#0003;border-top-color:#1B1B2F"></span><span>Opening Google…</span>'; e.currentTarget.disabled = true;
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } });
      if (error) viewLogin('Could not start Google sign-in. Please try again.');
    });
  });
}

function viewGate() {
  setWorld(null); chatDestroy();
  const suspended = ME.role === 'none' && ME.user_status && ME.user_status !== 'Active';
  const joined = ME.role !== 'none';
  const pend = (ME.requests || []).filter((r) => r.status === 'Pending');
  const taken = new Set(pend.map((r) => r.event_id));
  let sel = null, roleWanted = 'Student';
  const opts = (ME.all_events || []).map((e) => {
    const k = kindOf({ name: e.name });
    return `<button class="opt" data-id="${esc(e.id)}" style="--c:${esc(e.color || '#FF6A00')}" ${taken.has(e.id) ? 'disabled' : ''}><span class="dot"></span><b>${esc(shortName(e))}</b><span class="muted" style="font-size:13px">${taken.has(e.id) ? 'Request sent · waiting for approval' : k === '2d' ? 'From storyboard to screen' : k === 'lz' ? 'The Unreal game production lab' : 'Build a brand from scratch'}</span></button>`;
  }).join('');
  show(`${topbar('home')}<div class="wrap"><section class="hero">
    <div class="copy">
      <span class="eyebrow">${suspended ? 'Access on hold' : joined ? 'Join another production' : 'Almost in'}</span>
      <h1>Hi ${esc(ME.name.split(' ')[0])}, ${suspended ? 'your access is on hold.' : joined ? 'pick the production you want to join.' : 'you are signed in.'}</h1>
      ${suspended ? `<p class="muted">Please speak to the Academic Head. Nothing was deleted.</p>` : `<p class="muted">The Production Portal opens only for people approved by the Academic Head. Tell us which production you belong to and we will take it from there.</p>
      <div class="pick" id="pick">${opts}</div>
      <div class="row wrapx"><span class="muted" style="font-weight:800">I am a</span><button class="chip br" data-role="Student">Student</button><button class="chip" data-role="Faculty">Faculty</button></div>
      <input id="note" maxlength="300" placeholder="Optional note, e.g. batch name or faculty you work with" aria-label="Optional note">
      <div class="row wrapx"><button class="btn" id="reqBtn" disabled>Request access</button><span class="hint" id="reqHint">Choose a production first.</span></div>
      ${pend.length ? `<div class="chip warn">${pend.length} request${pend.length > 1 ? 's' : ''} waiting for the Academic Head</div>` : ''}`}
    </div>
    <div class="burst"><img class="mascot" src="assets/art/wave.webp" alt="Waving ZICA student mascot" width="900" height="667"></div>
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

/* ---------- ZICA NEXUS: the connected front door (after Google sign-in) ---------- */
const NX = { img: (k) => `assets/nexus/portal_${k === 'lz' ? 'levelzero' : k}.webp` };
const NX_SOON = [   // portals that are being built: visible, but not open yet (no data, no request button)
  { id: 'soon-design', name: 'Design Lab', art: 'design', line: 'Graphic design and UI/UX production', tag: 'Opening soon' },
];
function nxTile(o, i) {
  const bob = (5 + (i % 4) * 0.7).toFixed(1) + 's', d = (0.08 + i * 0.09).toFixed(2) + 's';
  const lock = o.lock ? '<span class="nxp-lk" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>' : '';
  const inner = `<span class="nxp-fl"><span class="nxp-glow"></span><span class="nxp-i"><img src="${esc(o.img)}" alt="" width="320" height="320" draggable="false">${lock}</span></span>
    <b class="nxp-n">${esc(o.name)}</b><span class="nxp-s">${o.sub}</span>`;
  const st = `style="--d:${d};--bob:${bob}"`;
  if (o.href) return `<a class="nxp" href="${esc(o.href)}" data-go="1" ${st}>${inner}</a>`;
  return `<button type="button" class="nxp lock${o.soon ? ' soon' : ''}" ${o.req ? `data-req="${esc(o.req)}"` : ''} ${o.soon ? 'data-soon="1"' : ''} ${st}>${inner}</button>`;
}
function nxWant() { return lsGet('zp-nxsnd') !== '0'; }
function viewHome() {
  setWorld('nx');
  const hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const open = new Set(ME.events.map((e) => e.id)), pend = new Set((ME.requests || []).filter((r) => r.status === 'Pending').map((r) => r.event_id));
  const locked = (ME.all_events || []).filter((e) => !open.has(e.id) && ME.role !== 'viewer');
  const who = { student: 'Student', faculty: 'Faculty', admin: 'Academic Head', viewer: 'View only' };
  const mine = ME.events.map((ev, i) => nxTile({ href: `#/e/${ev.id}`, name: shortName(ev), img: NX.img(kindOf(ev)), sub: `<span class="nxd"></span>${esc(who[ev.cap] || roleLabel())} · <em data-nxp="${esc(ev.id)}">entering…</em>` }, i));
  const find = [
    ...locked.map((e) => nxTile({ lock: 1, req: e.id, name: shortName(e), img: NX.img(kindOf({ name: e.name })), sub: pend.has(e.id) ? '<span class="nxc warn">Waiting for approval</span>' : '<span class="nxc">Request access</span>' }, 0)),
    ...NX_SOON.map((o) => nxTile({ lock: 1, soon: 1, name: o.name, img: NX.img(o.art), sub: `<span class="nxc dim">Opening soon</span>` }, 0)),
  ].map((h, i) => h.replace(/--d:[^;]+;--bob:[^"]+/, `--d:${(0.4 + i * 0.1).toFixed(2)}s;--bob:${(5.4 + (i % 3) * 0.8).toFixed(1)}s`));
  show(`${topbar('home')}<section class="nx" id="nx" aria-label="ZICA NEXUS">
    <div class="nx-l nx-world" data-depth="24" style="background-image:url('assets/nexus/world.webp')"></div>
    <span class="nx-shaft s1"></span><span class="nx-shaft s2"></span><canvas class="nxfx" aria-hidden="true"></canvas>
    <div class="nx-in" data-depth="-7" data-sc="1">
      <div class="nx-hd"><div><span class="nx-eb">ZICA NEXUS</span><h1>${esc(greet)}, ${esc(ME.name.split(' ')[0])}.<br><span>Choose your world.</span></h1></div>
        <div class="nx-tools"><button type="button" class="nxb" id="nxSnd" aria-pressed="${nxWant()}" title="Soft sounds on or off">${nxWant() ? '🔊' : '🔇'}<span>Sound</span></button>${ME.role === 'admin' ? '<button type="button" class="nxb nxrq" id="nxReq" hidden>Requests <b id="nxReqN">0</b></button>' : ''}${ME.role === 'admin' || ME.role === 'viewer' ? `<a class="nxb" href="#/admin">${ME.role === 'viewer' ? 'Overview' : 'Control room'}</a>` : ''}</div></div>
      <h2 class="nx-sec">Your portals <i>${ME.events.length}</i></h2>
      <div class="nx-row">${mine.join('') || '<p class="nx-empty">You are not inside a production yet. Pick one below and ask for access.</p>'}</div>
      ${find.length ? `<h2 class="nx-sec dim">Discover <i>ask for access, the Academic Head decides</i></h2><div class="nx-row small">${find.join('')}</div>` : ''}
      <p class="nx-foot"><a href="#/classic">Classic home</a></p>
    </div>
    <div class="nx-l nx-depth" data-depth="62" style="background-image:url('assets/nexus/depth.webp')"></div>
  </section>`, () => {
    wireTop(); const root = $('#nx'); LIVE.fx = sceneFx(root); tiltAll(root, '.nxp'); chatSync();
    // Sound is on unless the person switched it off. Browsers only allow audio after the first tap or click, so it wakes up then.
    if (nxWant()) { const wake = (e) => { if (!e.target.closest('#nxSnd')) sound.set(true); removeEventListener('pointerdown', wake, true); removeEventListener('keydown', wake, true); }; addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true); }
    root.addEventListener('pointerover', (e) => { const t = e.target.closest('.nxp'); if (t && !t.contains(e.relatedTarget)) sound.hover(); });
    root.addEventListener('click', (e) => {
      const sn = e.target.closest('#nxSnd'); if (sn) { const v = !nxWant(); sound.set(v); lsSet('zp-nxsnd', v ? '1' : '0'); sn.firstChild.textContent = v ? '🔊' : '🔇'; sn.setAttribute('aria-pressed', v); sound.click(); return; }
      const go = e.target.closest('a.nxp[data-go]'); if (go) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); sound.click(); root.classList.add('nx-go'); go.classList.add('go'); setTimeout(() => { location.hash = go.getAttribute('href'); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520); return; }
      const rq = e.target.closest('[data-req]'); if (rq) { if (pend.has(rq.dataset.req)) { sound.soft(); toast('Request sent. Waiting for the Academic Head to approve.'); return; } nxRequest(ME.all_events.find((x) => x.id === rq.dataset.req)); return; }
      if (e.target.closest('[data-soon]')) { sound.soft(); toast('This portal is opening soon.'); }
    });
    nxProgress(); if (ME.role === 'admin') nxRequests();
  });
}
// access requests: the Academic Head picks how someone gets in (student, faculty, or look-only guest), or says no
const DECIDE = [['approve_student', 'Approve as Student'], ['approve_faculty', 'Approve as Faculty'], ['approve_viewer', 'Approve as Viewer (guest, look only)'], ['reject', 'Reject'], ['ignore', 'Ignore']];
const decHtml = (r) => { const w = /faculty/i.test(r.role || r.role_wanted || '') ? 'approve_faculty' : 'approve_student';
  return `<div class="row wrapx dec" style="gap:6px;align-items:center"><select class="dsel" aria-label="Decision">${DECIDE.map(([v, l]) => `<option value="${v}"${v === w ? ' selected' : ''}>${l}</option>`).join('')}</select><button class="btn ok sm" data-act="go">Confirm</button></div>`; };
const decAct = (b) => (b.dataset.act === 'go' ? b.closest('[data-id], .rq')?.querySelector('.dsel')?.value : b.dataset.act) || 'ignore';
const decMsg = (a) => ({ approve_student: 'Approved as a student. They can open it now.', approve_faculty: 'Approved as faculty.', approve_viewer: 'Approved as a viewer: they can look around but not change anything.', reject: 'Rejected.', ignore: 'Ignored.' }[a] || 'Done.');
async function nxRequests() {   // the Academic Head sees who is waiting the moment NEXUS opens, and decides right here
  const { data } = await sb.rpc('prod_admin_overview'); const L = data?.requests || [], b = $('#nxReq'); if (!b) return;
  b.hidden = !L.length; $('#nxReqN').textContent = L.length;
  b.onclick = () => modal(`<h3 style="margin:0 0 10px">Waiting for you · <span id="rqN">${L.length}</span></h3><div id="rqL" style="display:grid;gap:10px">${L.map((r) => `<div class="rq" data-id="${r.id}" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:200px"><b>${esc(r.name || r.email)}</b><div class="muted" style="font-size:13px;word-break:break-all">${esc(r.email)}</div><div style="font-size:13px;margin-top:2px">Wants <b>${esc(r.role)}</b> access to <b>${esc(r.event_name || 'a production')}</b>${r.note ? ` · “${esc(r.note)}”` : ''}</div></div>${decHtml(r)}</div>`).join('')}</div><p class="muted" style="font-size:13px;margin:12px 0 0">Everything else is in the <a href="#/admin">Control room</a>.</p>`, (o) => {
    $$('[data-act]', o).forEach((x) => x.addEventListener('click', async () => {
      const row = x.closest('[data-id]'), act = decAct(x); $$('button,select', row).forEach((y) => { y.disabled = true; });
      const { data: r, error } = await sb.rpc('prod_admin_decide', { p_id: +row.dataset.id, p_decision: act });
      if (error || !r?.ok) { toast(r?.error || 'Something went wrong. Please try again.'); $$('button,select', row).forEach((y) => { y.disabled = false; }); return; }
      if (act.startsWith('approve')) { const bb = x.getBoundingClientRect(); confetti(bb.left + 30, bb.top); }
      row.remove(); const n = $$('[data-id]', o).length; $('#rqN', o).textContent = n; $('#nxReqN') && ($('#nxReqN').textContent = n); if (!n && $('#nxReq')) $('#nxReq').hidden = true;
      toast(decMsg(act));
    }));
  });
}
async function nxProgress() {
  await Promise.all(ME.events.map(async (ev) => { if (!HOMES[ev.id]) { const { data } = await sb.rpc('prod_event_home', { p_event: ev.id }); if (data?.ok) HOMES[ev.id] = data; } const h = HOMES[ev.id], el = $(`[data-nxp="${ev.id}"]`); if (el) el.textContent = h?.totals?.assets ? `${h.totals.approved} of ${h.totals.assets} assets approved` : 'ready'; }));
}
function nxRequest(ev) {
  if (!ev) return; const k = kindOf({ name: ev.name }); let role = 'Student';
  modal(`<div class="nxm"><img src="${esc(NX.img(k))}" alt="" width="150" height="150"><div><span class="nx-eb">LOCKED PORTAL</span><h3>${esc(shortName(ev))}</h3><p class="muted" style="margin:2px 0 0">${esc(k === '2d' ? 'From storyboard to screen' : k === 'lz' ? 'The Unreal game production lab' : 'Build a brand from scratch')}</p></div></div>
    <p class="muted" style="margin:12px 0 8px;font-size:14px">Details open once the Academic Head approves you. Tell us who you are and we take it from there.</p>
    <div class="row wrapx" style="gap:8px"><span class="muted" style="font-weight:800">I am a</span><button class="chip br" data-role="Student">Student</button><button class="chip" data-role="Faculty">Faculty</button></div>
    <input id="nxNote" maxlength="300" placeholder="Optional note, e.g. batch name" aria-label="Optional note" style="margin:10px 0">
    <div class="row wrapx" style="gap:8px"><button class="btn" id="nxGo">Request access</button><button class="btn ghost" data-x>Not now</button></div>`, (o, close) => {
    $$('[data-role]', o).forEach((b) => b.addEventListener('click', () => { role = b.dataset.role; $$('[data-role]', o).forEach((x) => x.classList.toggle('br', x === b)); }));
    $('#nxGo', o).addEventListener('click', async (e) => {
      const btn = e.currentTarget; btn.disabled = true; btn.textContent = 'Sending…';
      const { data, error } = await sb.rpc('prod_request_access', { p_event: ev.id, p_role: role, p_note: $('#nxNote', o).value });
      if (error || !data?.ok) { toast('Could not send. Please try again.'); btn.disabled = false; btn.textContent = 'Request access'; return; }
      sound.click(); close(); toast(data.already ? 'You already have access. Refreshing…' : 'Request sent. The Academic Head has been notified.'); await load(); route();
    });
  });
}

function worldCard(ev, i) {
  const k = kindOf(ev), h = HOMES[ev.id];
  const done = h ? pct(h.totals && h.totals.assets ? (h.totals.approved / h.totals.assets) : 0) : 0;
  const line = ev.cap === 'student' ? 'Your work, your pace' : ev.cap === 'faculty' ? 'Review and guide' : ev.cap === 'viewer' ? 'View only' : 'All yours';
  return `<a class="card pc hover pop" data-ev="${esc(ev.id)}" href="#/e/${esc(ev.id)}" style="animation-delay:${(i || 0) * 70}ms"><div class="pic" style="${cssUrl(imgCard(ev))}"><span class="chip ${k === '2d' ? 'br' : 'glass'}">LIVE · ${k.toUpperCase()}</span></div>
    <div class="body"><h3>${esc(shortName(ev))}</h3><span class="muted" style="font-size:14px">${esc(k === '2d' ? 'From storyboard to screen' : k === 'lz' ? 'The Unreal game production lab' : 'Build a brand from scratch')} · ${esc(line)}</span>
    <div style="margin-top:6px"><div class="bar"><b data-w="${done}"></b></div><div class="muted" style="margin-top:8px;font-size:13px;font-weight:700">${h ? `${h.totals.approved} of ${h.totals.assets} assets approved` : 'Loading progress…'}</div></div></div></a>`;
}

function viewHomeClassic() {
  setWorld(null);
  const hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const open = new Set(ME.events.map((e) => e.id));
  const locked = (ME.all_events || []).filter((e) => !open.has(e.id) && ME.role !== 'viewer');
  show(`${topbar('home')}<div class="wrap">
    <section class="hero" style="padding:6px 0 0">
      <div class="copy"><span class="eyebrow">${esc(greet)}</span><h1>Hi ${esc(ME.name.split(' ')[0])}, ready to ship something great?</h1>
        <p class="muted">Everything you do here is saved the moment you do it.</p>
        <div class="row wrapx"><span class="chip br">${esc(roleLabel())}</span><span class="chip">${ME.events.length} production${ME.events.length === 1 ? '' : 's'}</span></div></div>
      <div class="burst" style="max-width:340px"><img class="mascot" src="assets/art/wave.webp" alt="Waving ZICA student mascot" width="900" height="667"></div>
    </section>
    <span class="sec" data-c="2">Your portals</span>
    <div class="grid" id="portals">${ME.events.map(worldCard).join('')}
      ${locked.map((e) => `<a class="card pc dash hover pop" href="#/request"><div class="body"><span class="chip" style="justify-self:start">New production?</span><h3>${esc(shortName(e))}</h3><span class="muted">You are not part of this one yet. Tap once and the Academic Head decides.</span><span class="btn sm" style="margin-top:6px;justify-self:start">Request access</span></div></a>`).join('')}
    </div></div>`, () => { wireTop(); loadHomes(); chatSync(); });
}

async function loadHomes() {
  await Promise.all(ME.events.map(async (ev) => { if (HOMES[ev.id]) return; const { data } = await sb.rpc('prod_event_home', { p_event: ev.id }); if (data?.ok) HOMES[ev.id] = data; }));
  const p = $('#portals'); if (!p || (location.hash && location.hash !== '#/' && location.hash !== '#')) return;
  ME.events.forEach((ev, i) => { const a = $(`.pc[data-ev="${ev.id}"]`, p); if (a && HOMES[ev.id]) { const t = document.createElement('div'); t.innerHTML = worldCard(ev, i).replace(' pop"', '"'); a.replaceWith(t.firstElementChild); } });
  countUps(p);
}

/* ---------- live bits: presence + work timer (per event page) ---------- */
const LIVE = { t: [] };
function stopLive() { creditMini(false); if (LIVE.fx) { LIVE.fx(); LIVE.fx = null; } if (LIVE.lz) { LIVE.lz(); LIVE.lz = null; } LIVE.t.forEach(clearInterval); LIVE.t = []; if (LIVE.vis) { document.removeEventListener('visibilitychange', LIVE.vis); LIVE.vis = null; } }
const fmtMin = (m) => { m = +m || 0; const h = Math.floor(m / 60), mm = Math.round(m % 60); return h ? `${h}h ${mm}m` : `${mm}m`; };
const clock = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60].map((x) => String(x).padStart(2, '0')).join(':'); };
const pubUrl = (path) => /^gd:/.test(path) ? `https://drive.google.com/file/d/${path.slice(3)}/preview` : /^gh:/.test(path) ? path.slice(3) : /^https?:/.test(path) ? path : `${CFG.url}/storage/v1/object/public/portal-media/${path}`;

let SRVOFF = 0;
const firstName = (n) => String(n || '').split(/\s+/)[0] || '';
function tickAll() {
  const now = Date.now() + SRVOFF;
  $$('.lclock').forEach((e) => { e.textContent = clock(now - +e.dataset.s); });
  $$('.tclock').forEach((e) => { const b = +e.dataset.base || 0, st = e.dataset.start ? +e.dataset.start : 0; e.textContent = clock(b + (st ? now - st : 0)); });
  if (!(now % 60000 < 1100)) {} else $$('[data-mot]').forEach((m) => { const t = motLine(m.dataset.mot, +m.dataset.st, now); if (m.textContent !== t) { m.classList.remove('in'); void m.offsetWidth; m.textContent = t; m.classList.add('in'); } });
}
async function liveCrew(id, staff) {
  let LS = null;
  const ini = (n) => (n || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const paint = () => {
    const box = $('#liveBox'); if (!box || !LS) return;
    const MAXC = 8, chips = LS.running.slice(0, MAXC).map((r) => `<div class="wchip${r.mine ? ' me' : ''}"><span class="lav">${esc(ini(r.name))}</span><span>${r.mine ? 'You' : esc(firstName(r.name))} · ${esc(nice(r.asset_name, r.asset_id))}${r.stage ? ' · ' + esc(r.stage) : ''}</span><b class="lclock" data-s="${+r.started}">00:00:00</b></div>`).join('') + (LS.running.length > MAXC ? `<div class="wchip more">+${LS.running.length - MAXC} more</div>` : '');
    box.innerHTML = `<div class="strip"><span class="sl"><i class="live"></i>Working now${LS.running.length ? ' (' + LS.running.length + ')' : ''}</span><div class="chips">${chips || '<span class="muted" style="font-size:13px;font-weight:700">Nobody is on the clock yet. Start a step to be first!</span>'}</div></div>`;
    if (staff) $$('#crewTbl tr[data-name]').forEach((tr) => {
      const c = LS.crew.find((x) => x.name === tr.dataset.name); if (!c) return; const run = LS.running.some((r) => r.email === c.email), on = c.seen && LS.now - c.seen < 120000;
      $('.cs', tr).innerHTML = run ? '<span class="chip ok"><i class="live"></i>On the clock</span>' : on ? '<span class="chip br">Online</span>' : '<span class="chip">Offline</span>';
      $('.ct', tr).textContent = fmtMin(c.today); $('.cl', tr).textContent = fmtMin(c.total);
    });
    tickAll();
  };
  const load = async () => { const { data } = await sb.rpc('prod_live', { p_event: id }); if (data?.ok && CUR_EV === id) { LS = data; SRVOFF = data.now - Date.now(); paint(); } };
  await load(); LIVE.t.push(setInterval(load, 10000));
  return load;
}
/* Forgotten timers: 2 h without a click on the portal -> "Still working?"; no answer in 10 min -> paused at the moment we asked.
   (Closed page / sleeping computer -> the server pauses at the last heartbeat after 5 min; every timer stops at 9 pm.) */
const IDLE = { last: Date.now(), ask: 0, box: null, title: '' };
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((t) => addEventListener(t, () => { if (!IDLE.ask) IDLE.last = Date.now(); }, { passive: true }));
function idleWatch(id) {
  IDLE.last = Date.now(); IDLE.ask = 0;
  sb.rpc('prod_my_autopause', { p_event: id }).then(({ data }) => { if (data?.ok && data.list?.length && CUR_EV === id) autoPausedModal(id, data.list); });
  const stopAsk = () => { IDLE.ask = 0; IDLE.last = Date.now(); if (IDLE.box) { IDLE.box.remove(); IDLE.box = null; } if (IDLE.title) { document.title = IDLE.title; IDLE.title = ''; } };
  const chk = async () => {
    const run = $('.tclock[data-start]'); if (!run) { if (IDLE.ask) stopAsk(); return; }
    const now = Date.now();
    if (!IDLE.ask && now - IDLE.last > 2 * 3600e3) {
      IDLE.ask = now; IDLE.title = document.title; const nm = $('h3', run.closest('[data-asset]'))?.textContent || 'your asset';
      IDLE.box = modal(`<div class="recg"><span class="eyebrow">STILL THERE?</span><h3>⏱ Still working on ${esc(nm)}?</h3>
        <p class="muted">Your timer has been running for 2 hours without a click on the portal. If you don’t answer in 10 minutes, it pauses at ${new Date(now).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })} so idle time is not counted.</p>
        <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn ghost" id="idP">Pause now</button><button class="btn ok" id="idY">Yes, keep it running</button></div></div>`, (o, close) => {
        $('#idY', o).addEventListener('click', () => { close(); stopAsk(); toast('Great, the timer keeps going. Keep recording!'); });
        $('#idP', o).addEventListener('click', async () => { close(); stopAsk(); await sb.rpc('prod_stage_pause', { p_event: id }); await mineRefresh(id); pauseNudge(run.closest('[data-asset]')); });
      });
      let f = 0; const fl = setInterval(() => { if (!IDLE.ask) { clearInterval(fl); return; } document.title = (f++ % 2 ? '⏱ Still working? · ' : '') + IDLE.title; }, 1500); LIVE.t.push(fl);
    } else if (IDLE.ask && now - IDLE.ask > 10 * 60e3) {
      const at = IDLE.ask; stopAsk();
      const { data } = await sb.rpc('prod_timer_pause_at', { p_event: id, p_at: new Date(at).toISOString(), p_reason: 'idle' });
      await mineRefresh(id); if (data?.paused) autoPausedModal(id, [{ name: $('h3', run.closest('[data-asset]'))?.textContent || '', asset: run.closest('[data-asset]')?.dataset.asset, at, reason: 'idle' }]);
    }
  };
  LIVE.t.push(setInterval(chk, 30000));
}
async function liveInit(id, h) {
  stopLive();
  const staff = h.cap !== 'student';
  const beat = async () => {
    if (document.hidden && !$('.tclock[data-start]')) return;   // a running stage timer keeps the heartbeat alive even in a background tab
    const { data } = await sb.rpc('prod_beat', { p_event: id }); const el = $('#online'); if (!el || !data?.ok) return;
    const on = data.online || [], f = on.filter((x) => x.role === 'faculty').length, a = on.filter((x) => x.role === 'admin').length, st = on.filter((x) => x.role === 'student').length;
    el.innerHTML = `<span class="chip glass"><i class="live"></i>${a ? 'Academic Head online · ' : ''}${f} faculty · ${st} student${st === 1 ? '' : 's'} online</span>`;
  };
  beat(); LIVE.t.push(setInterval(beat, 25000)); LIVE.t.push(setInterval(tickAll, 1000)); tickAll();
  if (!staff && !PREVIEW) idleWatch(id);
  const reload = await liveCrew(id, staff);
  LIVE.vis = () => { if (!document.hidden) { beat(); reload(); } }; document.addEventListener('visibilitychange', LIVE.vis);
}

/* ---------- floating comic chat (robot launcher) ---------- */
const EMOJIS = ['😀', '😂', '🥹', '😍', '😎', '🤔', '👍', '👏', '🙌', '🔥', '🎉', '💯', '❤️', '✨', '🎨', '🎬', '🖌️', '🧊', '🚀', '😴', '😭', '🙏'];
const REACTS = ['👍', '❤️', '🔥', '😂', '🎉', '👏'];
const SENDI = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';
const PICI = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/></svg>';
const TRAYHELP = '<p class="muted trn">Add .webp or .png stickers saved on your phone (Files, Downloads or a sticker-maker app), or turn any picture into one. Stickers inside WhatsApp itself cannot be read by a website, so export them to your gallery first.</p>';
const STKI = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3H7a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h6l8-8V7a4 4 0 0 0-4-4z"/><path d="M21 13h-4a4 4 0 0 0-4 4v4"/><path d="M8.5 9.5h.01M14.5 9.5h.01"/><path d="M8.5 14c1 1 2.5 1.2 3.5.8"/></svg>';
const CH = { stage: [], stk: null, ev: null, after: 0, msgs: [], reacts: {}, can: true, byId: {}, ment: {}, evs: [], people: [], tag: {}, open: false, unread: 0, seen: 0, sig: '', timer: null, tick: 0, cap: '' };

function chatEvents() { return CH.evs || []; }
function chatDestroy() { clearTimeout(CH.callT); clearInterval(CH.timer); CH.timer = null; CH.ev = null; CH.open = false; CH.evs = []; $('#chatRoot')?.remove(); }
function chatMount() {
  if ($('#chatRoot')) return;
  const r = document.createElement('div'); r.id = 'chatRoot';
  r.innerHTML = `<div class="chint" id="chHint" hidden><button aria-label="Dismiss">×</button><b>Hi there!</b>Chat with the crew right here.</div>
    <section class="cpanel" id="chPanel" aria-label="Team chat" hidden><i class="cfrm" aria-hidden="true"></i>
      <div class="chead"><span class="ava"><img src="assets/art/robot.webp" alt=""></span><div class="t"><b id="chTitle">Crew chat</b><span id="chSub"></span></div><button class="x" id="chMin" aria-label="Minimise chat" title="Minimise">–</button></div>
      <div class="msgs" id="chMsgs" aria-live="polite"></div>
      <div class="cfoot"><div class="bar cup" id="chUp" hidden><b style="width:0"></b></div>
        <div id="chRO" class="cro muted" hidden>You can read this chat but not post in it.</div>
        <div class="stage2" id="chStage" hidden></div>
        <div id="chFoot" class="composer"><div class="pop2" id="tagPop" hidden></div><div class="pop2 em" id="emPop" hidden></div><div class="pop2 trayp" id="stPop" hidden></div>
          <button class="ic2" id="emBtn" aria-label="Add emoji">☺</button><button class="ic2" id="stBtn" aria-label="Stickers" title="Stickers">${STKI}</button><button class="ic2" id="imBtn" aria-label="Add pictures" title="Pictures">${PICI}</button><input type="file" id="imFile" accept="image/*" multiple hidden style="display:none"><input type="file" id="stFile" accept="image/*" multiple hidden style="display:none">
          <textarea id="chIn" rows="1" maxlength="1000" placeholder="Message… (@ tags)" aria-label="Message"></textarea><button class="send" id="chSend" aria-label="Send">${SENDI}</button></div></div>
    </section>
    <button class="cfab" id="chFab" aria-label="Open team chat" title="Chat with the crew"><img src="assets/art/robot.webp" alt="" width="84" height="84"><span class="badge" id="chBadge" hidden>0</span></button>`;
  document.body.appendChild(r);
  $('#chFab').addEventListener('click', () => chatOpen(!CH.open));
  $('#chMin').addEventListener('click', () => chatOpen(false));
  $('#chHint button').addEventListener('click', () => { $('#chHint').hidden = true; if ($('#chatRoot.lz')) CH.callOff = true; else lsSet('zp-chint', '1'); });
  $('#chHint').addEventListener('click', (e) => { if (!e.target.closest('button')) chatOpen(true); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && CH.open) chatOpen(false); });
  chatWire();
  CH.timer = setInterval(() => { if (document.hidden || !CH.ev) return; if (!CH.open && ++CH.tick % 3) return; chatPoll(false); }, 4000);
  if (!lsGet('zp-chint')) { setTimeout(() => { if (!CH.open && $('#chHint')) { $('#chHint').hidden = false; setTimeout(() => { if ($('#chHint')) $('#chHint').hidden = true; }, 9000); } }, 1800); }
  if (lsGet('zp-chat-open') === '1' && innerWidth > 860) chatOpen(true);
}
function chatOpen(on) {
  CH.open = on; const root = $('#chatRoot'); if (!root) return;
  root.classList.toggle('open', on); $('#chPanel').hidden = !on; if (on) $('#chHint').hidden = true;
  lsSet('zp-chat-open', on ? '1' : '0');
  $('#chFab').setAttribute('aria-label', on ? 'Close team chat' : 'Open team chat');
  if (on) { CH.unread = 0; CH.seen = Math.max(CH.seen, CH.after); if (CH.ev) lsSet('zp-seen-' + CH.ev, String(CH.seen)); chatBadge(); const b = $('#chMsgs'); b.scrollTop = b.scrollHeight; CH.sig = ''; chatPaint(true); if (innerWidth > 860) $('#chIn')?.focus(); }
}
// Level Zero: the robot pipes up now and then (never while the chat is open, at most 6 times a visit)
const CALL = ['Say hi to your crew 👋', 'Stuck on a level? Ask the batch.', 'Drop a ref, get feedback in minutes.', 'Your crew is online · jump in.', 'Share today’s win with the crew.', 'Need a teammate? Shout here.'];
function chatCallout(on) {
  clearTimeout(CH.callT); CH.callT = 0; if (!on) return; let n = 0;
  const go = (wait) => { CH.callT = setTimeout(() => { const h = $('#chHint'); if (!h || !$('#chatRoot.lz')) return; if (!CH.open && !CH.callOff && !document.hidden) { h.querySelector('b').textContent = CH.unread ? `${CH.unread} NEW MESSAGE${CH.unread > 1 ? 'S' : ''}` : 'COMMS ONLINE'; h.lastChild.textContent = CALL[n % CALL.length]; h.hidden = false; n++; setTimeout(() => { if ($('#chHint')) $('#chHint').hidden = true; }, 8000); } if (n < 6) go(150000); }, wait); };
  go(15000);
}
function chatBadge() { const b = $('#chBadge'); if (!b) return; b.hidden = !CH.unread; b.textContent = CH.unread > 99 ? '99+' : CH.unread; }
function chatHead() {
  const evs = chatEvents(), ev = evs.find((e) => e.id === CH.ev); if (!ev) return;
  const k = kindOf(ev); $('#chTitle').textContent = k === 'lz' ? 'Crew comms' : k === '2d' ? 'Crew chat' : 'Squad chat';
  const root = $('#chatRoot'); root?.classList.toggle('lz', k === 'lz'); const bud = k === 'lz' ? 'assets/lz/chat_buddy.webp' : 'assets/art/robot.webp';
  $$('#chatRoot .chead .ava img, #chFab img').forEach((im) => { if (im.dataset.src === bud) return; im.dataset.src = bud; im.onerror = () => { im.onerror = null; im.src = 'assets/art/robot.webp'; }; im.src = bud; });
  const fab = $('#chFab'); if (fab) { let th = fab.querySelector('.thr'); if (k === 'lz' && !th) fab.insertAdjacentHTML('beforeend', '<span class="thr" aria-hidden="true"><i style="left:31%"><b></b></i><i style="left:69%"><b></b></i></span>'); else if (k !== 'lz' && th) th.remove(); }
  const hi = $('#chHint'); if (hi) { hi.querySelector('b').textContent = k === 'lz' ? 'COMMS ONLINE' : 'Hi there!'; hi.lastChild.textContent = k === 'lz' ? 'Talk to your Level Zero crew here.' : 'Chat with the crew right here.'; }
  chatCallout(k === 'lz');
  $('#chSub').innerHTML = evs.length > 1 ? `<select id="chEv" aria-label="Choose production">${evs.map((e) => `<option value="${esc(e.id)}" ${e.id === CH.ev ? 'selected' : ''}>${esc(shortName(e))}</option>`).join('')}</select>` : esc(shortName(ev));
  $('#chEv')?.addEventListener('change', (e) => chatSetEvent(e.target.value));
}
async function chatSetEvent(id) {
  if (!id || CH.ev === id || !chatEvents().some((e) => e.id === id)) return;
  CH.ev = id; lsSet('zp-chat-ev', id); Object.assign(CH, { after: 0, msgs: [], reacts: {}, sig: '', tag: {}, unread: 0, people: [], byId: {}, ment: {}, tick: 0 });
  const stored = lsGet('zp-seen-' + id); CH.seen = stored === null ? -1 : +stored;
  const ev = chatEvents().find((e) => e.id === id); CH.cap = ev?.cap || '';
  chatHead(); chatBadge(); const box = $('#chMsgs'); if (box) box.innerHTML = '<div class="muted" style="text-align:center;padding:40px 10px;font-weight:700">Loading messages…</div>';
  sb.rpc('prod_people', { p_event: id }).then(({ data }) => { if (CH.ev !== id) return; CH.people = data || []; CH.byId = Object.fromEntries(CH.people.map((x) => [x.id, x])); CH.sig = ''; chatPaint(); });
  await chatPoll(true);
}
const HEAD_IDS = ['4243df18', 'ac8db649', 'c20004bf', 'U001'];   // every Academic Head account is one person in chat
function chatText(t) { return esc(t).replace(/@\[([A-Za-z0-9_-]+)\]/g, (m, uid) => { const hd = HEAD_IDS.includes(uid); return `<span class="mention${hd && ME?.role === 'admin' ? ' me' : ''}">@${esc(hd ? 'Chaitanya sir' : (CH.byId[uid]?.name || CH.ment[uid] || 'someone'))}</span>`; }).replace(/\n/g, '<br>'); }
/* chat photos live in the PRIVATE prod-chat bucket: shown through signed URLs, signed in one batch per paint and cached for the session */
const SIGN = {}; let SIGNQ = null;
function chatImgUrl(path) { const s = SIGN[path]; if (s && s.exp > Date.now() + 60e3) return s.url; (SIGNQ ||= new Set()).add(path); clearTimeout(chatImgUrl.t); chatImgUrl.t = setTimeout(signFlush, 0); return s ? s.url : ''; }
async function signFlush() {
  const L = [...(SIGNQ || [])]; SIGNQ = null; if (!L.length) return;
  try { const { data, error } = await sb.storage.from('prod-chat').createSignedUrls(L, 3600); if (error) throw error;
    (data || []).forEach((r, i) => { const p = r.path || L[i], ok = r.signedUrl && !r.error; SIGN[p] = { url: ok ? r.signedUrl : pubUrl(p), exp: Date.now() + (ok ? 3500e3 : 6 * 3600e3) }; });   // not found in prod-chat = an older photo still in portal-media
  } catch (e) { L.forEach((p) => { if (!SIGN[p]) SIGN[p] = { url: '', exp: Date.now() + 30e3 }; }); }
  CH.sig = ''; chatPaint();
}
function imgOne(line) { const [path, name] = String(line).split('|'); if (/^chat\//.test(path)) { const u = chatImgUrl(path); return u ? `<a href="${esc(u)}" target="_blank" rel="noopener"><img class="cimg" loading="lazy" src="${esc(u)}" alt="${esc(name || 'picture')}"></a>` : '<span class="cimg cwait" aria-label="Loading picture"></span>'; } return `<a class="muted" target="_blank" rel="noopener" href="https://drive.google.com/file/d/${esc(path)}/view">📷 ${esc(name || 'picture')}</a>`; }
function chatBubble(m) {
  let body;
  if (m.kind === 'img') { const L = String(m.text).split('\n').filter(Boolean); body = L.length > 1 ? `<div class="calb n${Math.min(L.length, 4)}">${L.map((l) => imgOne(l)).join('')}</div>` : imgOne(L[0] || ''); }
  else if (m.kind === 'sticker') body = `<img class="cstk" loading="lazy" src="${esc(pubUrl(m.text))}" alt="sticker">${m.mine ? '' : `<button class="stsave" data-save="${esc(m.text)}" title="Save to my stickers" aria-label="Save to my stickers">+ Save</button>`}`;
  else body = chatText(m.text);
  const rs = (CH.reacts[m.id] || []).map((r) => `<button class="rx ${r.mine ? 'me' : ''}" data-m="${esc(m.id)}" data-e="${esc(r.e)}">${r.e} ${r.n}</button>`).join('');
  const del = (m.mine || CH.cap === 'admin') ? `<button class="mdel" data-del="${esc(m.id)}" aria-label="Delete message" title="Delete">×</button>` : '';
  return `<div class="msg ${m.mine ? 'mine' : ''}" data-id="${esc(m.id)}"><div class="bub${m.kind === 'sticker' ? ' stkb' : ''}">${m.mine ? '' : `<div class="who">${esc(m.name)}${m.role !== 'student' ? ` <i class="rl">${m.role === 'admin' ? 'Academic Head' : 'Faculty'}</i>` : ''}</div>`}${body}<div class="meta">${new Date(m.time_ms).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}${del}</div></div>
    <div class="rxs">${rs}${CH.can ? `<span class="rxadd"><button class="rx add" aria-label="React">☺</button><span class="rxpick">${REACTS.map((e) => `<button data-m="${esc(m.id)}" data-e="${e}">${e}</button>`).join('')}</span></span>` : ''}</div></div>`;
}
function chatPaint(force) {
  const box = $('#chMsgs'); if (!box || (!CH.open && !force)) return;
  const sig = JSON.stringify([CH.msgs.map((m) => m.id), CH.reacts, CH.can, Object.keys(CH.byId).length, Object.keys(CH.ment).length, Math.floor(Date.now() / 3000e3)]);   // repaints every 50 min so signed photo URLs are renewed before they expire if (sig === CH.sig) return; CH.sig = sig;
  const near = box.scrollHeight - box.scrollTop - box.clientHeight < 90;
  box.innerHTML = CH.msgs.length ? CH.msgs.map(chatBubble).join('') : `<div class="muted chempty" style="text-align:center;padding:40px 10px;font-weight:700">${$('#chatRoot.lz') ? '<img src="assets/lz/chat_empty.webp" alt="" onerror="this.remove()">' : ''}No messages yet. Say hi 👋</div>`;
  if (near) box.scrollTop = box.scrollHeight;
}
async function chatPoll(first) {
  const id = CH.ev; if (!id) return;
  const { data } = await sb.rpc('prod_chat_list', { p_event: id, p_after: first ? 0 : CH.after }); if (!data?.ok || CH.ev !== id) return;
  CH.can = data.can_post; CH.reacts = data.reacts || {}; Object.assign(CH.ment, data.mentions || {}); const seen = new Set(CH.msgs.map((m) => m.id)); const fresh = [];
  (data.messages || []).forEach((m) => { if (!seen.has(m.id)) { CH.msgs.push(m); fresh.push(m); } CH.after = Math.max(CH.after, m.time_ms); });
  CH.msgs = CH.msgs.slice(-150);
  if (CH.seen < 0) { CH.seen = CH.after; lsSet('zp-seen-' + id, String(CH.seen)); }   // first ever visit: nothing counts as unread
  if (CH.open) { CH.seen = Math.max(CH.seen, CH.after); lsSet('zp-seen-' + id, String(CH.seen)); }
  else { const n = CH.msgs.filter((m) => m.time_ms > CH.seen && !m.mine && m.kind !== 'poke').length; if (n > CH.unread && !first) $('#chFab')?.classList.add('ping'), setTimeout(() => $('#chFab')?.classList.remove('ping'), 3000); CH.unread = n; chatBadge(); }
  $('#chFoot').hidden = !CH.can; $('#chRO').hidden = CH.can; chatPaint(); if (first && CH.open) { const b = $('#chMsgs'); b.scrollTop = b.scrollHeight; }
}
function chatWire() {
  const box = $('#chMsgs'), inp = $('#chIn'), send = $('#chSend');
  box.addEventListener('click', async (e) => {
    const r = e.target.closest('[data-e]'); const d = e.target.closest('[data-del]');
    if (r) { await sb.rpc('prod_chat_react', { p_msg: r.dataset.m, p_emoji: r.dataset.e }); CH.sig = ''; await chatPoll(false); }
    if (d) { await sb.rpc('prod_chat_delete', { p_msg: d.dataset.del }); CH.msgs = CH.msgs.filter((m) => m.id !== d.dataset.del); CH.sig = ''; chatPaint(); }
  });
  const doSend = async (kind, text) => {
    send.disabled = true; const { data } = await sb.rpc('prod_chat_send', { p_event: CH.ev, p_text: text, p_kind: kind }); send.disabled = false;
    if (!data?.ok) { toast(data?.error || 'Could not send.'); return false; } await chatPoll(false); box.scrollTop = box.scrollHeight; return true;
  };
  const sendText = async () => {
    let t = inp.value.trim(); if (!t && !CH.stage.length) return;
    if (CH.stage.length) { send.disabled = true; const ok = await sendStage(); send.disabled = false; if (!ok) return; if (!t) return; } Object.entries(CH.tag).sort((a, b) => b[0].length - a[0].length).forEach(([n, uid]) => { t = t.split('@' + n).join('@[' + uid + ']'); });
    if (await doSend('text', t)) { inp.value = ''; CH.tag = {}; inp.style.height = ''; }
  };
  send.addEventListener('click', sendText);
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendText(); } });
  inp.addEventListener('input', () => {
    inp.style.height = 'auto'; inp.style.height = Math.min(110, inp.scrollHeight) + 'px';
    const m = inp.value.slice(0, inp.selectionStart).match(/@([^\s@]{0,20})$/); const pop = $('#tagPop');
    if (!m) { pop.hidden = true; return; }
    const q = m[1].toLowerCase(), list = CH.people.filter((x) => x.name.toLowerCase().includes(q)).slice(0, 6);
    pop.hidden = !list.length; pop.innerHTML = list.map((x) => `<button data-u="${esc(x.id)}" data-n="${esc(x.name)}">${esc(x.name)} <i>${esc(x.role)}</i></button>`).join('');
  });
  $('#tagPop').addEventListener('click', (e) => {
    const b = e.target.closest('[data-u]'); if (!b) return; const pos = inp.selectionStart, before = inp.value.slice(0, pos).replace(/@([^\s@]{0,20})$/, '@' + b.dataset.n + ' ');
    inp.value = before + inp.value.slice(pos); CH.tag[b.dataset.n] = b.dataset.u; $('#tagPop').hidden = true; inp.focus();
  });
  $('#emBtn').addEventListener('click', () => { $('#emPop').hidden = !$('#emPop').hidden; });
  $('#emPop').innerHTML = EMOJIS.map((e) => `<button>${e}</button>`).join('');
  $('#emPop').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; inp.value += b.textContent; inp.focus(); });
  /* pictures: pick several (or paste), see them in a strip, send as one album */
  const stripe = () => {
    const el = $('#chStage'); el.hidden = !CH.stage.length;
    el.innerHTML = CH.stage.map((x, i) => `<span class="sg"><img src="${x.url}" alt=""><button data-rm="${i}" aria-label="Remove">×</button></span>`).join('') + (CH.stage.length < 10 ? '<button class="sgadd" data-add="1" aria-label="Add more">+</button>' : '');
  };
  const stageAdd = (files) => {
    const imgs = [...files].filter((f) => /^image\//.test(f.type)); if (files.length && !imgs.length) toast('Please choose pictures.');
    imgs.slice(0, 10 - CH.stage.length).forEach((f) => CH.stage.push({ f, url: URL.createObjectURL(f) })); if (CH.stage.length + imgs.length > 10 && imgs.length) toast('Up to 10 pictures at a time.'); stripe();
  };
  const stageClear = () => { CH.stage.forEach((x) => URL.revokeObjectURL(x.url)); CH.stage = []; stripe(); };
  $('#chStage').addEventListener('click', (e) => { const r = e.target.closest('[data-rm]'), a = e.target.closest('[data-add]'); if (r) { URL.revokeObjectURL(CH.stage[+r.dataset.rm].url); CH.stage.splice(+r.dataset.rm, 1); stripe(); } if (a) $('#imFile').click(); });
  $('#imBtn').addEventListener('click', () => { $('#stPop').hidden = true; $('#imFile').click(); });
  $('#imFile').addEventListener('change', (e) => { const fs = [...e.target.files]; e.target.value = ''; stageAdd(fs); inp.focus(); });
  inp.addEventListener('paste', (e) => { const fs = [...(e.clipboardData?.files || [])].filter((f) => /^image\//.test(f.type)); if (fs.length) { e.preventDefault(); stageAdd(fs); } });
  const prep = async (f, kind) => {   // returns {blob, ext, ct}
    const keep = (kind === 'stk' ? /image\/(webp|png|gif)/ : /image\/gif/).test(f.type) && f.size <= (kind === 'stk' ? 700 * 1024 : 6 * 1024 * 1024);
    if (keep) return { blob: f, ext: f.type.split('/')[1], ct: f.type };      // keeps animation + transparency
    const bmp = await createImageBitmap(f), max = kind === 'stk' ? 512 : 1280, sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc); const cx = cv.getContext('2d');
    if (kind !== 'stk') { cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); } cx.drawImage(bmp, 0, 0, cv.width, cv.height);
    if (kind === 'stk') { let b = await new Promise((r) => cv.toBlob(r, 'image/webp', 0.9)); if (b && b.type === 'image/webp') return { blob: b, ext: 'webp', ct: 'image/webp' }; b = await new Promise((r) => cv.toBlob(r, 'image/png')); return { blob: b, ext: 'png', ct: 'image/png' }; }
    return { blob: await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.82)), ext: 'jpg', ct: 'image/jpeg' };
  };
  const upload = async (f, kind) => {
    const { blob, ext, ct } = await prep(f, kind); const path = `chat/${CH.ev}/${kind === 'stk' ? 's-' : ''}${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await sb.storage.from(kind === 'stk' ? 'portal-media' : 'prod-chat').upload(path, blob, { contentType: ct }); if (error) throw error; return { path, size: blob.size };   // photos → private prod-chat; stickers stay public (a sticker tray is reused across every production)
  };
  const sendStage = async () => {
    const prog = $('#chUp'), bar = prog.firstElementChild, items = CH.stage.slice(), lines = []; prog.hidden = false; bar.style.width = '6%';
    try {
      for (let i = 0; i < items.length; i++) { const u = await upload(items[i].f, 'img'); lines.push(`${u.path}|${items[i].f.name.slice(0, 50).replace(/[|\n]/g, ' ')}|${u.size}`); bar.style.width = Math.round(((i + 1) / items.length) * 90) + '%'; }
      if (!(await doSend('img', lines.join('\n')))) throw new Error('send');
      stageClear(); toast(items.length > 1 ? items.length + ' pictures sent.' : 'Picture sent.'); return true;
    } catch (er) { toast('Could not upload. Check your connection and try again.'); return false; }
    finally { bar.style.width = '100%'; setTimeout(() => { prog.hidden = true; bar.style.width = '0'; }, 500); }
  };
  /* stickers: your own tray, from any picture on your phone (WhatsApp-style) */
  const tray = async (force) => {
    if (CH.stk === null || force) { const { data } = await sb.rpc('prod_sticker_list'); CH.stk = data || []; }
    $('#stPop').innerHTML = `<div class="trh"><b>My stickers</b><span class="muted">Tap to send</span></div><div class="trg"><button class="tradd" data-new="1" aria-label="Add stickers from your phone"><span>+</span>Add</button>${CH.stk.map((x) => `<span class="tri"><button data-send="${esc(x.path)}" aria-label="Send sticker"><img loading="lazy" src="${esc(pubUrl(x.path))}" alt=""></button><i data-del="${esc(x.id)}" role="button" aria-label="Remove sticker">×</i></span>`).join('')}</div>${CH.stk.length ? '' : TRAYHELP}`;
  };
  $('#stBtn').addEventListener('click', async () => { const p = $('#stPop'); $('#emPop').hidden = true; p.hidden = !p.hidden; if (!p.hidden) { await tray(); } });
  $('#emBtn').addEventListener('click', () => { $('#stPop').hidden = true; });
  $('#stPop').addEventListener('click', async (e) => {
    const sn = e.target.closest('[data-send]'), nw = e.target.closest('[data-new]'), dl = e.target.closest('[data-del]');
    if (nw) { $('#stFile').click(); return; }
    if (dl) { await sb.rpc('prod_sticker_delete', { p_id: dl.dataset.del }); await tray(true); return; }
    if (sn && (await doSend('sticker', sn.dataset.send))) $('#stPop').hidden = true;
  });
  $('#stFile').addEventListener('change', async (e) => {
    const fs = [...e.target.files].filter((f) => /^image\//.test(f.type)).slice(0, 20); e.target.value = ''; if (!fs.length) return; let n = 0, bad = 0;
    for (const f of fs) { try { const u = await upload(f, 'stk'); const { data } = await sb.rpc('prod_sticker_add', { p_path: u.path, p_label: f.name.replace(/\.[^.]+$/, '').slice(0, 40) }); if (data?.ok) n++; else { bad++; if (data?.error) toast(data.error); } } catch (er) { bad++; } }
    toast(n ? `${n} sticker${n > 1 ? 's' : ''} added.` + (bad ? ` ${bad} failed.` : '') : 'Could not add that sticker.'); await tray(true);
  });
  box.addEventListener('click', async (e) => { const sv = e.target.closest('[data-save]'); if (!sv) return; const { data } = await sb.rpc('prod_sticker_add', { p_path: sv.dataset.save, p_label: 'saved' }); toast(data?.ok ? (data.dup ? 'Already in your stickers.' : 'Saved to your stickers.') : (data?.error || 'Could not save.')); CH.stk = null; });
}
function chatSync(preferId) {
  // Each production has its own chat. On a production page you only ever see that production's chat.
  // On the home / admin pages only staff (several productions) get a chooser; a student gets none there.
  const all = ME && ME.role !== 'none' ? ME.events || [] : [];
  const staff = all.some((e) => e.cap && e.cap !== 'student');
  CH.evs = preferId ? all.filter((e) => e.id === preferId) : (staff ? all : (all.length === 1 ? all : []));
  if (!CH.evs.length) { chatDestroy(); return; }
  chatMount();
  const want = preferId && CH.evs.some((e) => e.id === preferId) ? preferId : (CH.ev && CH.evs.some((e) => e.id === CH.ev) ? CH.ev : (CH.evs.some((e) => e.id === lsGet('zp-chat-ev')) ? lsGet('zp-chat-ev') : CH.evs[0].id));
  if (!CH.ev) { chatSetEvent(want); } else if (CH.ev !== want) { chatSetEvent(want); } else chatHead();
}

/* ---------- uploads: Drive through the helper script, live % bar ---------- */
const fmtSize = (b) => { b = +b || 0; return b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' GB' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; };
const driveView = (id) => (String(id).startsWith('gh:') ? String(id).slice(3) : `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`);
async function bridge(action, body) {
  if (PREVIEW) throw new Error('Preview only. Nothing is saved.');
  const url = ME?.bridge; if (!url) throw new Error('Uploads are not switched on yet.');
  const { data: { session } } = await sb.auth.getSession(); if (!session) throw new Error('Please sign in again.');
  let res; try { res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token: session.access_token, ...body }) }); } catch (e) { throw new Error('Could not reach the upload helper. Check your internet.'); }
  let j; try { j = await res.json(); } catch (e) { throw new Error('The upload helper did not answer properly. Try again in a minute.'); }
  if (!j.ok) throw new Error(j.error || 'Something went wrong.'); return j;
}
async function saveUrl(url, name) {          // real download for a file kept in storage (a plain link with download= is ignored across sites)
  try { const r = await fetch(url); if (!r.ok) throw new Error('x'); const b = await r.blob(); const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'application/pdf': 'pdf' }[b.type] || ''; saveBlob(b, name + (ext && !/\.[A-Za-z0-9]{2,4}$/.test(name) ? '.' + ext : '')); }
  catch (e) { toast('File not found. It will be added again soon.'); }
}
const GONE = new Set(['1cAVzC9TsQT0ZmELp4zlFzXk3xrbOD7s6', '1vAhwP89jxe9GB7KdNdOaYLsLXQ7vpk-Y']);   // two Drive files that were deleted and will be uploaded again
function putDirect(session, file, onP) {
  return new Promise((resolve, reject) => { const x = new XMLHttpRequest(); x.open('PUT', session); x.upload.onprogress = (e) => { if (e.lengthComputable) onP(e.loaded, e.total); };
    x.onload = () => (x.status >= 200 && x.status < 300 ? resolve(true) : reject(new Error('direct ' + x.status))); x.onerror = () => reject(new Error('direct blocked')); x.send(file); });
}
// resumable: 8 MB pieces; if the network drops, ask Drive how much arrived and carry on from there (up to 6 retries per piece)
function xput(session, body, range) {
  return new Promise((resolve, reject) => { const x = new XMLHttpRequest(); x.open('PUT', session); x.setRequestHeader('Content-Range', range);
    x.onload = () => resolve({ code: x.status, range: x.getResponseHeader('Range') }); x.onerror = () => reject(new Error('network')); x.send(body); });
}
async function putChunked(session, file, onP) {
  const STEP = 8 * 1024 * 1024, total = file.size; let pos = 0, tries = 0;
  while (pos < total) {
    const end = Math.min(total, pos + STEP);
    try {
      const r = await xput(session, file.slice(pos, end), `bytes ${pos}-${end - 1}/${total}`);
      if (r.code === 200 || r.code === 201) { onP(total, total); return true; }
      if (r.code !== 308) throw new Error('drive ' + r.code);
      const m = /bytes=0-(\d+)/.exec(r.range || ''); pos = m ? +m[1] + 1 : end; tries = 0; onP(pos, total);
    } catch (e) {
      if (++tries > 6) throw new Error('The connection kept dropping. Try again on better Wi-Fi.');
      await new Promise((ok) => setTimeout(ok, 1500 * tries));
      try { const q = await xput(session, null, `bytes */${total}`); if (q.code === 200 || q.code === 201) { onP(total, total); return true; } const m = /bytes=0-(\d+)/.exec(q.range || ''); if (q.code === 308) pos = m ? +m[1] + 1 : (q.range ? pos : 0); } catch (e2) { /* still offline: retry the same piece */ }
    }
  }
  return true;
}
async function putProxy(session, file, onP) {
  const STEP = 2 * 1024 * 1024; let pos = 0;
  while (pos < file.size) {
    const end = Math.min(file.size, pos + STEP), u8 = new Uint8Array(await file.slice(pos, end).arrayBuffer()); let bin = '';
    for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    await bridge('chunk', { session, start: pos, total: file.size, data: btoa(bin) }); pos = end; onP(pos, file.size);
  }
}
async function doUpload({ kind, event, asset, file, link, note, onP }) {
  const mime = file ? (file.type || 'application/octet-stream') : '';
  if (!file) return bridge('finish', { kind, event, asset, link, note });
  const base = { kind, event, asset, fileName: file.name, mime, size: file.size };
  let st = await bridge('start', base);
  const fin = (x) => bridge('finish', { ...base, name: x.name, version: x.version, startedAt: x.startedAt, link, note });
  try { await putDirect(st.session, file, onP); }
  catch (e) {
    try { return await fin(st); } catch (e2) { /* the file really is not there: use the slower, safer route */ }
    st = await bridge('start', base); await putProxy(st.session, file, onP);
  }
  onP(file.size, file.size); return fin(st);
}
function uploadUi(box, file, run) {   // shows the live bar inside `box` (.upprog) while run() works
  const prog = $('.upprog', box), bar = $('.bar b', prog), txt = $('.upt', prog), t0 = Date.now(); prog.hidden = false; bar.style.transition = 'width .25s linear'; bar.style.width = '0%';
  const warn = (e) => { e.preventDefault(); e.returnValue = ''; }; addEventListener('beforeunload', warn);
  const onP = (l, t) => { const p = Math.min(100, Math.round(l / t * 100)), sp = l / Math.max(1, (Date.now() - t0) / 1000); bar.style.width = p + '%'; txt.textContent = p >= 100 ? 'Finishing up… saving and sending alerts' : `${p}% · ${fmtSize(l)} of ${fmtSize(t)} · ${fmtSize(sp)}/s`; };
  onP(0, file.size);
  return run(onP).finally(() => removeEventListener('beforeunload', warn));
}
/* Level Zero: finishing a step needs proof from Unreal (an in-engine screenshot or a short clip). It is saved to Drive with the asset, named like every other upload. */
function lzRoad(h, cards, staff) {   // where the batch is on the road from ideas to the finished game
  const a = (h.totals || {}).assets || 0, sub = cards.some((m) => m.status === 'Submitted'), started = cards.some((m) => (m.progress || 0) > 0 || m.status === 'In Progress');
  const at = !a ? 0 : staff ? 2 : !cards.length ? 1 : sub ? 4 : started ? 3 : 2;
  const S = [['💡', 'Ideas & reactions', 'Drop ideas, react to every idea'], ['⭐', 'Greenlight', 'Faculty approve the most loved'], ['🎨', 'Final look', 'Reference sheet, approved first'], ['🛠', 'Build & prove', 'Maya / Blender / Unreal + in-engine proof'], ['✅', 'Review', 'Approved or sent back with notes'], ['🏆', 'Showcase', 'The finished game, credits, badges']];
  const G = [
    [['Drop at least 3 ideas on the Idea Map (pictures, sketches, AI tests, videos).', 'React ♥ to every idea from your batch: the most loved get approved first.', 'Tell your game story at the 🔥 Story Campfire.'], 'Faculty greenlight the most loved ideas. Each one becomes an asset on the production tree.'],
    [['Open a greenlit idea on the Idea Map (the tree) and press <b>I want to build this</b> to opt in.', 'Pick ideas that fit your paths: modelling, texturing, level design…', 'Keep writing the 📜 Game Design Doc with the batch.'], 'Faculty assign each asset to students who opted in. If nobody is picked within 24 hours, the best-fitting students who opted in get it automatically. You get an e-mail with the mission.'],
    [['Step 1 of every asset is the <b>reference sheet</b>: the final look (front, side, colours, materials). Use the <a href="assets/lz/refsheet_template.png" target="_blank" rel="noopener" download>⬇ template</a> (<a href="assets/lz/refsheet_template.pdf" target="_blank" rel="noopener">PDF</a>).', 'Upload it in your mission card. Faculty approve it or ask for changes.'], 'Once the reference sheet is approved, the production steps unlock.'],
    [['Start the timer, work in Maya / Blender, bring it into Unreal.', 'Finish a step → press Done and upload an <b>Unreal proof</b> (screenshot or short video).', 'Post your 🗓 Daily every day you work.'], 'Faculty review each step. From Alpha, the batch shares playtest builds and hunts bugs.'],
    [['Check the notes on anything sent back, fix it and submit again.', 'Report bugs you find in playtest builds; fix the ones given to you.'], 'Approved assets go into the final level for the showcase.'],
    [['Play the final build, check your name in the credits.'], 'The showcase page goes public with the game, the trailer and the team.']];
  const g = G[at] || G[0];
  return `<section class="card lzroad"><span class="eyebrow">THE ROAD TO THE GAME</span><ol>${S.map(([e, t, d], i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"><i>${i < at ? '✓' : e}</i><b>${t}</b><small>${d}</small>${i === at ? '<em>YOU ARE HERE</em>' : ''}</li>`).join('')}</ol>
    ${staff ? '' : `<div class="lznow"><div><span>WHAT YOU DO NOW</span><ul>${g[0].map((x) => `<li>${x}</li>`).join('')}</ul></div><div class="then"><span>THEN</span><p>${g[1]}</p></div></div>`}</section>`;
}
/* ---------- Level Zero · Phase 3: milestones, playtest builds, bug board ---------- */
const LZ_BST = [['open', 'Open', '#ff6b6b'], ['fixing', 'Fixing', '#ffb347'], ['fixed', 'Fixed', '#46d39a'], ['closed', 'Closed', '#8b9aa6']];
const LZ_SEV = { low: ['Low', '#7fd8e6'], medium: ['Medium', '#ffb347'], high: ['High', '#ff7a1a'], blocker: ['Blocker', '#ff4d6d'] };
const lzDay = (d) => { const t = new Date(String(d).slice(0, 10) + 'T12:00:00'); return isNaN(t) ? '' : t.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); };
const lzDiff = (a, b) => Math.round((Date.parse(String(a).slice(0, 10)) - Date.parse(String(b).slice(0, 10))) / 864e5);
async function lzBuildUpload(id, file, meta, onP) {
  const base = { kind: 'build', event: id, fileName: file.name, mime: file.type || 'application/octet-stream', size: file.size };
  let st = await bridge('start', base);
  const fin = (x) => bridge('finish', { ...base, name: x.name, startedAt: x.startedAt, meta });
  try { await putDirect(st.session, file, onP); }
  catch (e) { try { return await fin(st); } catch (e2) { /* not there: slower route */ } st = await bridge('start', base); await putProxy(st.session, file, onP); }
  onP(file.size, file.size); return fin(st);
}
// Level Zero idea videos go straight from the browser to Google Drive (up to 1 GB), the bridge files them and records the idea
async function lzIdeaVideo(id, file, meta, onP) {
  const base = { kind: 'ideavid', event: id, fileName: file.name, mime: file.type || 'video/mp4', size: file.size };
  let st = await bridge('start', base);
  const fin = (x) => bridge('finish', { ...base, name: x.name, startedAt: x.startedAt, meta });
  try { await putChunked(st.session, file, onP); }
  catch (e) { if (/kept dropping/.test(e.message)) throw e; try { return await fin(st); } catch (e2) { /* not there: slower route */ } st = await bridge('start', base); await putProxy(st.session, file, onP); }
  onP(file.size, file.size); return fin(st);
}
// Academic Head / faculty: reference sheet image (full quality) or brief PDF for a Level Zero asset, straight to Drive
async function lzRefUp(id, asset, refKind, file, onP) {
  const base = { kind: 'lzref', event: id, asset, refKind, fileName: file.name, mime: file.type || (refKind === 'pdf' ? 'application/pdf' : 'image/png'), size: file.size };
  const st = await bridge('start', base);
  await putChunked(st.session, file, onP); onP(file.size, file.size);
  return bridge('finish', { ...base, name: st.name, startedAt: st.startedAt });
}
const gdDown = (id) => (String(id).startsWith('gh:') ? String(id).slice(3) : `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`);
async function lzShrink(file) {   // bug screenshots: max 1600 px, jpeg
  const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
}
const LZ_HELP = {
  prod: ['How this tab works', ['<b>Milestones</b> are the dates for the whole batch. The orange dot is the next one; tap any dot to see what it means.', '<b>Playtest builds</b> start at Alpha: in Unreal use <i>Platforms → Windows → Package Project</i>, zip the folder, then <b>⬆ Share a build</b>. Everyone downloads it and plays for 10 minutes.', '<b>Bug board</b>: found something broken? <b>🐞 Report a bug</b> with a screenshot. If a bug is given to you, press <b>I am fixing it</b>, then <b>Mark fixed</b>.']],
  gdd: ['How the Game Design Doc works', ['Pick a section and tap <b>✎ Write</b>. Use the drop-downs; type only where you need to.', 'Anyone in the batch can improve any section. Every earlier version is kept (🕘), so nothing is ever lost.', 'When the batch agrees, faculty press <b>🔒 Agree</b>. Start with <b>The pitch</b> and <b>Genre</b> before Story lock; finish <b>Scope</b> before the vertical slice.']],
  daily: ['How the Daily wall works', ['Every day you work on the game, post one short daily before you leave: what you did, a screenshot from Unreal or Maya, what is next, and anything stopping you.', 'Faculty answer with ✅ Good or 🔁 Redo (you get an e-mail with what to change).', 'The best screenshots get a ⭐ and go into the public showcase.']],
  show: ['How credits and the showcase work', ['Your credit fills itself: your hero, your paths as your role, and every asset you build.', 'At the end, the Academic Head publishes a showcase page with the game, the trailer and the team.', 'Nothing here to do yet. Build well, post your dailies, and your name will be on it.']],
};
const lzHelp = (k) => { const h = LZ_HELP[k]; if (!h) return ''; let seen = false; try { seen = localStorage.getItem('lz-help-' + k) === '1'; localStorage.setItem('lz-help-' + k, '1'); } catch (e) { /* ok */ }
  return `<details class="lzhelp" ${seen ? '' : 'open'}><summary>❓ ${h[0]}</summary><ol>${h[1].map((x) => `<li>${x}</li>`).join('')}</ol></details>`; };
const LZ_TABS = [['prod', '🎯 Milestones · builds · bugs'], ['gdd', '📜 Game Design Doc'], ['daily', '🗓 Daily wall'], ['show', '🎬 Credits & showcase']];
const lzAgo = (t) => { const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : lzDay(t); };
const lzAva = (h) => `<img class="lzava" src="assets/lz/avp${+h || 0}.webp" alt="" onerror="this.style.visibility='hidden'">`;
async function lzP3Init(id, staff) {
  const root = $('#lzP3'); if (!root) return;
  let TAB = (() => { try { return sessionStorage.getItem('lz-tab') || 'prod'; } catch (e) { return 'prod'; } })();
  root.innerHTML = `<nav class="lztabs">${LZ_TABS.map(([k, n]) => `<button data-tab="${k}" class="${k === TAB ? 'on' : ''}">${n}</button>`).join('')}</nav><div id="lzPane"></div>`;
  const box = $('#lzPane', root);
  const lzSeen = (sec) => { if (!PREVIEW) sb.rpc('prod_lz_seen', { p_event: id, p_sec: sec }).catch(() => {}); };
  const tabs = { prod: () => { lzSeen('room'); return load(); }, gdd: () => { lzSeen('gdd'); return lzGdd(id, staff, box); }, daily: () => { lzSeen('daily'); return lzDaily(id, staff, box); }, show: () => lzShow(id, staff, box) };
  root.querySelector('.lztabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; TAB = b.dataset.tab; try { sessionStorage.setItem('lz-tab', TAB); } catch (er) { /* fine */ } root.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === b)); box.innerHTML = '<p class="muted" style="padding:14px">Loading…</p>'; box.dataset.tab = TAB; tabs[TAB](); });
  box.dataset.tab = TAB;
  let D = null, F = 'all';
  const ro = () => { if (PREVIEW) { toast('Preview only. Nothing is saved.'); return true; } return false; };
  const call = async (fn, a) => { if (ro()) return null; const { data, error } = await sb.rpc(fn, a); if (error || !data?.ok) { toast(data?.error || 'That did not work. Please try again.'); return null; } return data; };
  let load = async () => { const { data, error } = await sb.rpc('prod_lz_p3', { p_event: id }); if (error || !data?.ok) { box.innerHTML = ''; return; } D = data; paint(); };
  const admin = () => D.cap === 'admin', can = () => ['student', 'faculty', 'admin'].includes(D.cap);
  function paint() {
    const M = D.milestones.filter((m) => m.due), T = D.today, first = M[0]?.due || T, last = M[M.length - 1]?.due || T, span = Math.max(1, lzDiff(last, first));
    const pc = (d) => Math.max(0, Math.min(100, lzDiff(d, first) / span * 100)), next = M.find((m) => !m.done && m.due >= T), fin = M[M.length - 1];
    const left = (d) => { const n = lzDiff(d, T); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n > 1 ? `in ${n} days` : `${-n} days late`; };
    const cols = LZ_BST.map(([k]) => D.bugs.filter((b) => (k === 'closed' ? ['closed', 'wontfix'].includes(b.status) : b.status === k) && (F === 'all' || b.mine || b.for_me)));
    box.innerHTML = lzHelp('prod') + `<section class="card lzms"><div class="lzh"><span class="eyebrow">MILESTONES · ${esc(lzDay(first))} → ${esc(lzDay(last))}</span>${admin() ? '<button class="btn sm ghost" data-ms-edit>✎ Edit dates</button>' : ''}</div>
      ${next ? `<div class="msnext"><b>${esc(next.title)}</b> ${esc(left(next.due))}<small>${esc(lzDay(next.due))} · ${esc(next.about || '')}</small>${fin && fin !== next ? `<em>${esc(fin.title)} ${esc(left(fin.due))}</em>` : ''}</div>` : '<div class="msnext"><b>Every milestone is reached.</b></div>'}
      <div class="mstrack"><i class="msline"><i style="width:${pc(T)}%"></i></i><span class="mstoday" style="left:${pc(T)}%"><em>TODAY</em></span>
      ${M.map((m, i) => `<button class="msdot ${m.done ? 'done' : m === next ? 'next' : m.due < T ? 'late' : ''} ${i % 2 ? 'dn' : 'up'}" style="left:${pc(m.due)}%" data-ms="${esc(m.key)}"><i>${m.done ? '✓' : ''}</i><b>${esc(m.title)}</b><small>${esc(lzDay(m.due))}</small></button>`).join('')}</div></section>
      <section class="card lzbuilds"><div class="lzh"><span class="eyebrow">PLAYTEST BUILDS · ${D.builds.length}</span>${can() ? '<button class="btn sm pri" data-b-add>⬆ Share a build</button>' : ''}</div>
      ${D.builds.length ? `<div class="blist">${D.builds.map((b) => `<div class="bcard"><div class="bv">v${b.version}</div><div class="bi"><b>${esc(b.title)}</b><small>${esc(b.by)} · ${esc(lzDay(b.at))}${b.milestone ? ' · ' + esc((D.milestones.find((m) => m.key === b.milestone) || {}).title || '') : ''}${b.size ? ' · ' + fmtSize(b.size) : ''}</small>${b.notes ? `<p>${esc(b.notes)}</p>` : ''}</div>
        <div class="ba"><a class="btn sm pri" target="_blank" rel="noopener" href="${esc(b.file ? 'https://drive.google.com/file/d/' + b.file + '/view' : b.link)}">▶ ${b.file ? 'Download' : 'Open'}</a>${can() ? `<button class="btn sm" data-bug-for="${b.id}">🐞 Report bug</button>` : ''}${b.bugs ? `<span class="bbug">${b.bugs} open bug${b.bugs > 1 ? 's' : ''}</span>` : ''}${b.mine || staff ? `<button class="btn sm ghost" data-b-del="${b.id}" title="Remove">✕</button>` : ''}</div></div>`).join('')}</div>`
        : `<p class="muted lzempty2">No build yet. At <b>${esc((M.find((m) => m.key === 'alpha') || {}).title || 'Alpha')}</b> the first playable build goes here: package the game in Unreal (Platforms → Windows → Package Project), zip the folder and share it. Everyone plays it and reports bugs.</p>`}</section>
      <section class="card lzbugs"><div class="lzh"><span class="eyebrow">BUG BOARD · ${D.bugs.filter((b) => ['open', 'fixing'].includes(b.status)).length} OPEN</span><span class="row" style="gap:6px"><button class="chip ${F === 'all' ? 'on' : ''}" data-f="all">All</button><button class="chip ${F === 'mine' ? 'on' : ''}" data-f="mine">Mine</button>${can() ? '<button class="btn sm pri" data-bug-add>🐞 Report a bug</button>' : ''}</span></div>
      ${(() => { const P = {}; D.bugs.forEach((g) => { if (g.status !== 'wontfix') { (P[g.by_key] = P[g.by_key] || { n: g.by, f: 0, x: 0 }).f++; } if (g.to_key && ['fixed', 'closed'].includes(g.status)) { (P[g.to_key] = P[g.to_key] || { n: g.to, f: 0, x: 0 }).x++; } });
        const L = Object.entries(P).map(([k, v]) => ({ k, ...v, pts: v.f + v.x * 2 })).sort((a, b) => b.pts - a.pts).slice(0, 5);
        return L.length ? `<div class="bhunt"><span>🏆 BUG HUNTERS</span>${L.map((x, i) => `<b class="${x.k === D.me ? 'me' : ''}">${['🥇', '🥈', '🥉', '4', '5'][i]} ${esc(x.n)} <small>${x.f} found · ${x.x} fixed · ${x.pts} pts</small></b>`).join('')}<em>found = 1 pt · fixed = 2 pts · 3 real bugs = 🐞 badge</em></div>` : ''; })()}
      <div class="kan">${LZ_BST.map(([k, n, c], i) => `<div class="kcol" style="--k:${c}"><p>${n} <b>${cols[i].length}</b></p>${cols[i].map((g) => `<button class="kbug" data-bug="${g.id}" style="--s:${LZ_SEV[g.severity][1]}">${g.shot ? `<span class="kth" style="background-image:url('${esc(pubUrl(g.shot))}')"></span>` : ''}<b>${esc(g.title)}</b><small>#${g.id} · ${esc(LZ_SEV[g.severity][0])}${g.status === 'wontfix' ? ' · won’t fix' : ''}</small><small>${esc(g.by)} → ${g.to ? esc(g.to) : '<i>nobody yet</i>'}</small>${g.for_me && ['open', 'fixing'].includes(g.status) ? '<em>FOR YOU</em>' : ''}</button>`).join('') || '<span class="kno">—</span>'}</div>`).join('')}</div></section>`;
  }
  function msEdit() {
    const M = D.milestones;
    modal(`<span class="eyebrow">MILESTONES</span><h3>Edit the timeline</h3><div class="msed">${M.map((m, i) => `<div class="mse" data-k="${esc(m.key)}" data-i="${i}"><input class="in" data-f="title" value="${esc(m.title)}" maxlength="40"><input class="in" type="date" data-f="due" value="${esc(m.due || '')}"><input class="in" data-f="about" value="${esc(m.about || '')}" maxlength="160" placeholder="What it means"></div>`).join('')}</div>
      <p class="muted" style="font-size:13px">Students get an e-mail 3 days before each milestone and on the day (the final delivery also 7 days before).</p><div class="row" style="justify-content:flex-end;gap:8px"><button class="btn ghost" data-x>Cancel</button><button class="btn pri" data-go>Save</button></div>`, (o, close) => {
      $('[data-go]', o).onclick = async () => { const items = [...o.querySelectorAll('.mse')].map((r) => ({ key: r.dataset.k, sort: +r.dataset.i + 1, title: $('[data-f=title]', r).value, due: $('[data-f=due]', r).value, about: $('[data-f=about]', r).value })); if (await call('prod_lz_ms_save', { p_event: id, p_items: items })) { close(); toast('Timeline saved.'); load(); } };
    });
  }
  function msOpen(k) {
    const m = D.milestones.find((x) => x.key === k); if (!m) return;
    modal(`<span class="eyebrow">MILESTONE</span><h3>${esc(m.title)}</h3><p><b>${esc(lzDay(m.due))}</b></p><p class="muted">${esc(m.about || '')}</p>
      <div class="row" style="justify-content:flex-end;gap:8px"><button class="btn ghost" data-x>Close</button>${staff ? `<button class="btn ${m.done ? '' : 'pri'}" data-go>${m.done ? 'Mark not reached' : '✓ Mark reached'}</button>` : ''}</div>`, (o, close) => {
      const g = $('[data-go]', o); if (g) g.onclick = async () => { if (await call('prod_lz_ms_done', { p_event: id, p_key: k, p_on: !m.done })) { close(); load(); } };
    });
  }
  function buildAdd() {
    const nx = D.milestones.find((m) => !m.done && m.due >= D.today);
    modal(`<span class="eyebrow">PLAYTEST BUILD</span><h3>Share a build</h3>
      <label class="fl">Name<input class="in" id="bT" maxlength="60" placeholder="e.g. Alpha playtest"></label>
      <label class="fl">What changed<textarea class="in" id="bN" rows="2" maxlength="600" placeholder="New cryo hall, jetpack works, lights baked"></textarea></label>
      <label class="fl">For milestone<select class="in" id="bM"><option value="">—</option>${D.milestones.map((m) => `<option value="${esc(m.key)}" ${nx && nx.key === m.key ? 'selected' : ''}>${esc(m.title)}</option>`).join('')}</select></label>
      <div class="bsrc"><label class="btn upBtn">📦 Upload the zip (up to 2 GB)<input type="file" id="bF" hidden accept=".zip,.7z,.rar,.exe,.apk"></label><span class="muted">or</span><input class="in" id="bL" placeholder="paste a Drive / WeTransfer link (bigger builds)"></div>
      <small class="muted" id="bFn"></small><div class="upprog" hidden><div class="bar"><b></b></div><span class="upt"></span></div>
      <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn ghost" data-x>Cancel</button><button class="btn pri" data-go>Share with the batch</button></div>`, (o, close) => {
      const fi = $('#bF', o); fi.onchange = () => { const f = fi.files[0]; $('#bFn', o).textContent = f ? `${f.name} · ${fmtSize(f.size)}${f.size > 2147483648 ? ' · too big: use a link instead' : ''}` : ''; if (f && !$('#bT', o).value) $('#bT', o).value = f.name.replace(/\.[^.]+$/, '').slice(0, 60); };
      $('[data-go]', o).onclick = async (e) => {
        if (ro()) return; const f = fi.files[0], lk = $('#bL', o).value.trim(), meta = { title: $('#bT', o).value.trim(), notes: $('#bN', o).value.trim(), milestone: $('#bM', o).value };
        if (!meta.title) return toast('Give the build a name.'); if (!f && !lk) return toast('Upload the zip or paste a link.');
        if (f && f.size > 2147483648) return toast('Over 2 GB: paste a link instead.');
        e.target.disabled = true;
        try {
          if (f) await uploadUi(o, f, (onP) => lzBuildUpload(id, f, meta, onP)); else if (!(await call('prod_lz_build_add', { p_event: id, p_meta: { ...meta, link: lk } }))) { e.target.disabled = false; return; }
          close(); toast('Build shared. The batch gets an e-mail within 5 minutes.'); load();
        } catch (er) { e.target.disabled = false; $('.upprog', o).hidden = true; toast(er.message || 'Upload failed. Try again.'); }
      };
    });
  }
  function bugAdd(build) {
    const bl = D.builds; let sev = 'medium', shot = null;
    modal(`<span class="eyebrow">BUG BOARD</span><h3>Report a bug</h3>
      <label class="fl">What is wrong<input class="in" id="gT" maxlength="90" placeholder="Player falls through the lab floor"></label>
      <label class="fl">How to see it<textarea class="in" id="gS" rows="3" maxlength="1200" placeholder="Walk to the green tank and jump twice"></textarea></label>
      <div class="fl">How bad<div class="sevs">${Object.entries(LZ_SEV).map(([k, [n, c]]) => `<button class="sev ${k === sev ? 'on' : ''}" data-sev="${k}" style="--c:${c}">${n}</button>`).join('')}</div></div>
      <div class="row wrapx" style="gap:10px"><label class="fl" style="flex:1">Build<select class="in" id="gB"><option value="">— not about a build —</option>${bl.map((b) => `<option value="${b.id}" ${String(build || '') === String(b.id) ? 'selected' : ''}>v${b.version} · ${esc(b.title)}</option>`).join('')}</select></label>
      <label class="fl" style="flex:1">Who should fix it<select class="in" id="gA"><option value="">the build’s owner / decide later</option>${D.people.map((p) => `<option value="${esc(p.k)}">${esc(p.name)}</option>`).join('')}</select></label></div>
      <label class="btn upBtn" style="width:100%">📸 Add a screenshot (optional)<input type="file" id="gF" accept="image/*" hidden></label><small class="muted" id="gFn"></small>
      <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn ghost" data-x>Cancel</button><button class="btn pri" data-go>Report</button></div>`, (o, close) => {
      o.addEventListener('click', (e) => { const s = e.target.closest('[data-sev]'); if (s) { sev = s.dataset.sev; o.querySelectorAll('.sev').forEach((x) => x.classList.toggle('on', x === s)); } });
      $('#gF', o).onchange = () => { shot = $('#gF', o).files[0] || null; $('#gFn', o).textContent = shot ? shot.name : ''; };
      $('[data-go]', o).onclick = async (e) => {
        if (ro()) return; const title = $('#gT', o).value.trim(); if (!title) return toast('Say in a few words what is wrong.'); e.target.disabled = true;
        let path = null;
        if (shot) { try { const blob = await lzShrink(shot); path = `lz/${id}/bug_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}.jpg`; const { error } = await sb.storage.from('portal-media').upload(path, blob, { contentType: 'image/jpeg', upsert: false }); if (error) throw error; } catch (er) { path = null; toast('The screenshot did not upload; reporting without it.'); } }
        if (await call('prod_lz_bug_add', { p_event: id, p_bug: { title, steps: $('#gS', o).value.trim(), severity: sev, build: $('#gB', o).value, to: $('#gA', o).value, shot: path } })) { close(); toast('Bug reported. The fixer gets an e-mail.'); load(); } else e.target.disabled = false;
      };
    });
  }
  function bugOpen(gid) {
    const g = D.bugs.find((x) => String(x.id) === String(gid)); if (!g) return; const b = D.builds.find((x) => x.id === g.build), act = [];
    const live = ['open', 'fixing'].includes(g.status);
    if (live && (g.for_me || staff)) { if (g.status === 'open') act.push(['fixing', '🛠 I am fixing it', '']); act.push(['fixed', '✓ Mark fixed', 'pri']); }
    if (live && !g.to && !staff) act.push(['take', '🙋 I’ll fix it', 'pri']);
    if (!live && (g.mine || g.for_me || staff)) act.push(['open', '↺ Reopen', '']);
    if (g.status !== 'closed' && (g.mine || staff)) act.push(['closed', 'Close', '']);
    if (staff && live) act.push(['wontfix', 'Won’t fix', 'ghost']);
    if ((g.mine && g.status === 'open') || staff) act.push(['delete', 'Remove', 'ghost']);
    modal(`<span class="eyebrow" style="color:${LZ_SEV[g.severity][1]}">BUG #${g.id} · ${esc(LZ_SEV[g.severity][0].toUpperCase())} · ${esc((LZ_BST.find((x) => x[0] === g.status) || ['', 'Won’t fix'])[1].toUpperCase())}</span><h3>${esc(g.title)}</h3>
      <p class="muted">${esc(g.by)} → ${g.to ? esc(g.to) : 'nobody yet'} · ${esc(lzDay(g.at))}${b ? ' · build v' + b.version + ' ' + esc(b.title) : ''}</p>
      ${g.steps ? `<p style="white-space:pre-wrap">${esc(g.steps)}</p>` : ''}${g.shot ? `<a href="${esc(pubUrl(g.shot))}" target="_blank" rel="noopener"><img class="bshot" src="${esc(pubUrl(g.shot))}" alt="Screenshot"></a>` : ''}
      ${g.note ? `<p class="bnote"><b>Fixer’s note:</b> ${esc(g.note)}</p>` : ''}
      ${staff ? `<label class="fl">Hand it to<select class="in" id="gTo"><option value="">${g.to ? esc(g.to) : '— choose —'}</option>${D.people.map((p) => `<option value="${esc(p.k)}">${esc(p.name)}</option>`).join('')}</select></label>` : ''}
      ${act.some((a) => a[0] === 'fixed') ? '<label class="fl">Note for the reporter (optional)<input class="in" id="gN" maxlength="400" placeholder="Added collision to the floor tiles"></label>' : ''}
      <div class="row wrapx" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn ghost" data-x>Close</button>${act.map(([k, n, c]) => `<button class="btn ${c}" data-a="${k}">${n}</button>`).join('')}</div>`, (o, close) => {
      const to = $('#gTo', o); if (to) to.onchange = async () => { if (to.value && await call('prod_lz_bug_set', { p_event: id, p_id: g.id, p_to: to.value })) { close(); toast('Handed over. They get an e-mail.'); load(); } };
      o.addEventListener('click', async (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
        const args = a === 'take' ? { p_event: id, p_id: g.id, p_status: 'fixing', p_to: D.me } : { p_event: id, p_id: g.id, p_status: a, p_note: $('#gN', o)?.value || null };
        if (await call('prod_lz_bug_set', args)) { close(); toast(a === 'fixed' ? 'Marked fixed. The reporter gets an e-mail.' : a === 'delete' ? 'Removed.' : 'Saved.'); load(); } });
    });
  }
  box.addEventListener('click', async (e) => {
    if (box.dataset.tab !== 'prod') return;
    const t = e.target.closest('[data-ms-edit],[data-ms],[data-b-add],[data-b-del],[data-bug-for],[data-bug-add],[data-bug],[data-f]'); if (!t || !D) return;
    if (t.matches('[data-ms-edit]')) msEdit(); else if (t.matches('[data-ms]')) msOpen(t.dataset.ms); else if (t.matches('[data-b-add]')) buildAdd();
    else if (t.matches('[data-b-del]')) { if (confirm('Remove this build from the list? (The file stays in Drive.)') && await call('prod_lz_build_delete', { p_event: id, p_id: +t.dataset.bDel })) load(); }
    else if (t.matches('[data-bug-for]')) bugAdd(t.dataset.bugFor); else if (t.matches('[data-bug-add]')) bugAdd(''); else if (t.matches('[data-bug]')) bugOpen(t.dataset.bug);
    else if (t.matches('[data-f]')) { F = t.dataset.f; paint(); }
  });
  const _load = load; load = async () => { if (box.dataset.tab === 'prod') return _load(); };
  tabs[TAB]();
}
/* Phase 4 · Game Design Doc */
const GDD_F = {
  pitch: [['Who you play', 't', 'A lone scientist, a thief, a robot…'], ['Where', 't', 'A flooded jungle lab'], ['What you must do', 't', 'Reach the radio tower before the pods wake up'], ['One-line pitch', 'a', 'Put the three together in one sentence a stranger understands']],
  genre: [['Genre', 's', ['Action-adventure', 'Exploration', 'Puzzle', 'Horror', 'Platformer', 'Stealth', 'Shooter', 'Racing', 'Story walk']], ['Camera', 's', ['Third person', 'First person', 'Top-down', 'Side view']],
    ['Mood', 'm', ['Tense', 'Mysterious', 'Hopeful', 'Dark', 'Epic', 'Calm', 'Funny', 'Lonely']], ['Feels like', 't', 'Two or three games or films, e.g. Subnautica, Control']],
  story: [['Start', 'a', 'How does it begin? Who, where, what do they want?'], ['Wall', 'a', 'What stops the hero?'], ['Twist', 'a', 'What surprise changes everything?'], ['Ending', 'a', 'How does it end?']],
  world: [['Setting', 's', ['Sci-fi lab', 'Jungle ruins', 'Space station', 'City streets', 'Desert outpost', 'Ice cave', 'Volcano', 'Fantasy village', 'Underwater base']], ['Time of day', 's', ['Dawn', 'Day', 'Sunset', 'Night', 'Storm']],
    ['Areas in order', 'a', '1. Entrance hall\n2. Cryo room\n3. Radio tower']],
  hero: [['Hero name', 't', 'Dr. Mira'], ['Move', 's', ['WASD + mouse', 'Arrow keys', 'Gamepad']], ['Jump', 's', ['Space', 'No jump']], ['Interact', 's', ['E', 'F', 'Left click']],
    ['Special ability', 't', 'Jetpack boost on Shift'], ['Fail state', 's', ['Health bar', 'One hit and restart', 'Timer runs out', 'No fail (story only)']]],
  loop: [['Main actions', 'm', ['Explore', 'Collect', 'Solve puzzles', 'Fight', 'Sneak', 'Escape', 'Build', 'Talk']], ['The loop', 'a', 'Find a key card → open a door → new area → repeat'], ['You win when', 't', 'You reach the radio tower'], ['You lose when', 't', 'Health reaches zero']],
  art: [['Style', 's', ['Realistic', 'Stylised', 'Low-poly', 'Cel-shaded']], ['Lighting mood', 's', ['Moody cinematic', 'Bright daylight', 'Neon night', 'Foggy and soft', 'Warm sunset']], ['Palette', 't', 'Teal, orange, deep blue'], ['References', 'a', 'Links to Pinterest / ArtStation boards']],
  audio: [['Music', 's', ['Ambient', 'Orchestral', 'Synth / electronic', 'Silent and tense', 'No music']], ['Key sounds', 'a', 'Water drips, alarm, jetpack'], ['Voice', 's', ['None', 'A few lines', 'Narrator']]],
  scope: [['MUST (by the final date)', 'a', 'Three rooms, the jetpack, one door puzzle'], ['NICE (if time allows)', 'a', 'Water shader, a second puzzle'], ['CUT (parked for now)', 'a', 'Boss fight, multiplayer']],
};
const gddFields = (k) => [...(GDD_F[k] || []), ['Notes', 'a', 'Anything else']];
function gddParse(k, body) {   // "Label: value" blocks back into fields; text before any label goes to Notes
  const F = gddFields(k), V = {}; let cur = 'Notes'; const lines = String(body || '').split('\n');
  for (const ln of lines) { const f = F.find(([l]) => ln.startsWith(l + ':')); if (f) { cur = f[0]; V[cur] = ln.slice(f[0].length + 1).trim(); } else V[cur] = (V[cur] ? V[cur] + '\n' : '') + ln; }
  Object.keys(V).forEach((x) => (V[x] = V[x].trim())); return V;
}
const gddCompose = (k, V) => gddFields(k).filter(([l]) => (V[l] || '').trim()).map(([l]) => `${l}: ${V[l].trim()}`).join('\n');
const gddShow = (k, body) => { const F = gddFields(k); return esc(body || '').split('\n').map((ln) => { const f = F.find(([l]) => ln.startsWith(esc(l) + ':')); return f ? `<b class="gl">${esc(f[0])}</b>${ln.slice(esc(f[0]).length + 1)}` : ln; }).join('\n'); };
async function lzGdd(id, staff, box) {
  const { data: G, error } = await sb.rpc('prod_lz_gdd', { p_event: id });
  if (box.dataset.tab !== 'gdd') return;
  if (error || !G?.ok) { box.innerHTML = '<p class="muted">The design doc could not load.</p>'; return; }
  const can = ['student', 'faculty', 'admin'].includes(G.cap), done = G.sections.filter((x) => (x.body || '').trim()).length, locked = G.sections.filter((x) => x.locked).length;
  const st = G.story, cats = { env: 'Environment', chr: 'Characters', prp: 'Props', bp: 'Blueprints', lfx: 'Lighting & VFX', ui: 'UI', sty: 'Style' };
  const why = `<section class="card gwhy"><div class="gwl"><span class="eyebrow">WHY THE GDD MATTERS</span><h3>One plan the whole batch builds from</h3>
      <p>Studios plan a game before they build it. The Game Design Doc turns the approved story into that plan: the levels, the hero, what the player does, the look and the sound. <b>Every asset and reference sheet comes from it</b>, so read it before you start, and build what it says.</p>
      <div class="gwf">${[['step_story', 'Story', 'approved at the Campfire'], ['step_gdd', 'GDD', 'the plan we follow'], ['step_assets', 'Assets', 'a reference sheet each'], ['step_build', 'Build', 'in Unreal, step by step']].map(([i, t, s2], n) => `${n ? '<i>›</i>' : ''}<span><img src="assets/lz/${i}.webp" alt=""><b>${t}</b><small>${s2}</small></span>`).join('')}</div></div>
      <div class="gwr"><a class="btn pri" href="assets/lz/Level_Zero_GDD_Guide.pdf?v=90" target="_blank" rel="noopener" download>⬇ GDD guide (PDF)</a><small>4 pages · what each section means, with examples, a checklist and a glossary</small></div></section>`;
  box.innerHTML = lzHelp('gdd') + why + `<section class="card gddhead"><div class="lzh"><span class="eyebrow">GAME DESIGN DOC · ${done} OF ${G.sections.length} WRITTEN · ${locked} AGREED</span></div>
    <div class="gbar"><i style="width:${Math.round(done / G.sections.length * 100)}%"></i><i class="lk" style="width:${Math.round(locked / G.sections.length * 100)}%"></i></div>
    <p class="muted">One document the whole batch writes together. Anyone can write or improve a section; every version is kept. Faculty lock a section when the batch agrees on it.</p></section>
    <div class="gddgrid">${G.sections.map((x) => `<section class="card gsec ${x.locked ? 'locked' : ''} ${(x.body || '').trim() ? '' : 'empty'}" data-k="${esc(x.key)}">
      <div class="gst"><b>${esc(x.title)}</b>${x.locked ? '<span class="glk">🔒 AGREED</span>' : ''}</div>${x.locked ? '<div class="gseal"><img src="assets/lz/seal_approved.webp" alt=""><span><b>Approved</b>Follow this section as written</span></div>' : ''}
      ${(x.body || '').trim() ? `<div class="gbody">${gddShow(x.key, x.body)}</div>` : `<p class="ghint">${esc(x.hint || '')}</p>`}
      ${x.key === 'story' ? (st ? `<div class="gstory"><span>${st.locked ? '🔥 LOCKED AT THE CAMPFIRE' : '🔥 MOST LOVED CAMPFIRE STORY'} · by ${esc(st.by || '')}</span><b>${esc(st.title || '')}</b><small>${[['Hero', st.hero], ['World', st.world], ['Goal', st.goal], ['Wall', st.wall], ['Twist', st.twist], ['Ending', st.ending]].filter((r) => r[1]).map((r) => `<em>${r[0]}</em> ${esc(r[1])}`).join('<br>')}</small></div>` : '<div class="gstory"><span>🔥 NO CAMPFIRE STORY YET</span><small>Tell one at the Story Campfire on the Idea Map.</small></div>') : ''}
      <div class="gft"><small>${x.by ? `${esc(x.by)} · ${esc(lzAgo(x.at))}` : 'not written yet'}${x.edits ? ` · ${x.edits} earlier version${x.edits > 1 ? 's' : ''}` : ''}</small><span>
        ${x.edits ? `<button class="btn sm ghost" data-gh="${esc(x.key)}">🕘</button>` : ''}${staff ? `<button class="btn sm ghost" data-gl="${esc(x.key)}">${x.locked ? '🔓 Unlock' : '🔒 Agree'}</button>` : ''}${can && (!x.locked || staff) ? `<button class="btn sm pri" data-ge="${esc(x.key)}">✎ ${(x.body || '').trim() ? 'Edit' : 'Write'}</button>` : ''}</span></div></section>`).join('')}
    <section class="card gsec gauto"><div class="gst"><b>Asset list</b><span class="glk auto">AUTO</span></div>
      <p class="ghint">Fills itself from greenlit ideas and production assets.</p>
      ${G.assets.length ? `<div class="glist">${G.assets.map((a) => `<div><b>${esc(a.name)}</b><small>${esc(a.cat || '')} · ${esc(a.stage || a.status || '')}${a.crew ? ' · ' + esc(a.crew) : ''}${a.due ? ' · due ' + esc(lzDay(a.due)) : ''}</small></div>`).join('')}</div>` : ''}
      ${G.ideas.length ? `<p class="gsub">Greenlit ideas</p><div class="glist">${G.ideas.map((i) => `<div><b>${esc(i.title)}</b><small>${esc(cats[i.cat] || i.cat || '')} · ${esc(i.by || '')}</small></div>`).join('')}</div>` : ''}
      ${!G.assets.length && !G.ideas.length ? '<p class="muted">Nothing greenlit yet. Approve ideas on the Idea Map and they appear here.</p>' : ''}</section></div>`;
  const sec = (k) => G.sections.find((x) => x.key === k);
  const save = async (k, body) => { if (PREVIEW) return toast('Preview only. Nothing is saved.'); const { data } = await sb.rpc('prod_lz_gdd_save', { p_event: id, p_key: k, p_body: body }); if (!data?.ok) { toast(data?.error || 'Could not save.'); return false; } toast('Saved. Every earlier version is kept.'); lzGdd(id, staff, box); return true; };
  try { if (G.cap === 'student' && !localStorage.getItem('lz-gdd-why1')) { localStorage.setItem('lz-gdd-why1', '1');
    const m = document.createElement('div'); m.className = 'gwmodal'; m.innerHTML = `<div class="gwbox" role="dialog" aria-label="Why the GDD matters"><img src="assets/lz/step_gdd.webp" alt=""><span class="eyebrow">BEFORE YOU BUILD</span><h3>This is the plan we all follow</h3>
      <p>The Game Design Doc is filled from the approved story. Every asset and reference sheet comes from it, so a quick read now saves you from building the wrong thing later.</p>
      <div class="row"><a class="btn pri" href="assets/lz/Level_Zero_GDD_Guide.pdf?v=90" target="_blank" rel="noopener" download>⬇ Read the GDD guide</a><button class="btn" data-ok>Got it, show me the GDD</button></div></div>`;
    document.body.appendChild(m); m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-ok]')) m.remove(); }); } } catch (e) { /* storage off: no popup */ }
  box.onclick = async (e) => {
    if (box.dataset.tab !== 'gdd') return;
    const ed = e.target.closest('[data-ge]'), lk = e.target.closest('[data-gl]'), hi = e.target.closest('[data-gh]');
    if (ed) { const x = sec(ed.dataset.ge), V = gddParse(x.key, x.body), F = gddFields(x.key);
      const fld = ([l, t, o], i) => { const v = V[l] || '', ph = typeof o === 'string' ? o : '';
        if (t === 's') { const opts = o.includes(v) || !v ? o : [v, ...o]; return `<label class="fl">${esc(l)}<select class="in" data-i="${i}"><option value="">— choose —</option>${opts.map((x2) => `<option ${x2 === v ? 'selected' : ''}>${esc(x2)}</option>`).join('')}<option value="__o">Something else…</option></select><input class="in gother" data-o="${i}" hidden placeholder="Type your own"></label>`; }
        if (t === 'm') { const on = v.split(',').map((y) => y.trim()).filter(Boolean); return `<div class="fl">${esc(l)} <small class="muted">(pick any)</small><div class="gchips" data-i="${i}">${[...new Set([...o, ...on])].map((x2) => `<button type="button" class="gch ${on.includes(x2) ? 'on' : ''}">${esc(x2)}</button>`).join('')}</div></div>`; }
        if (t === 'a') return `<label class="fl">${esc(l)}<textarea class="in" rows="${l === 'Notes' ? 2 : 3}" data-i="${i}" placeholder="${esc(ph)}">${esc(v)}</textarea></label>`;
        return `<label class="fl">${esc(l)}<input class="in" data-i="${i}" value="${esc(v)}" placeholder="${esc(ph)}"></label>`; };
      modal(`<span class="eyebrow">GAME DESIGN DOC</span><h3>${esc(x.title)}</h3><p class="ginst">${esc(x.hint || '')} Fill what you know and leave the rest empty: anyone can add more later.</p>
        ${x.key === 'story' && G.story ? '<button class="btn sm" data-cf type="button">🔥 Copy from the campfire story</button>' : ''}<div class="gform">${F.map(fld).join('')}</div>
        <div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn ghost" data-x>Cancel</button><button class="btn pri" data-go>Save</button></div>`, (o, close) => {
        o.addEventListener('change', (ev) => { const sl = ev.target.closest('select[data-i]'); if (sl) $(`[data-o="${sl.dataset.i}"]`, o).hidden = sl.value !== '__o'; });
        o.addEventListener('click', (ev) => { const c = ev.target.closest('.gch'); if (c) c.classList.toggle('on');
          if (ev.target.closest('[data-cf]')) { const t = G.story, set = (l, v) => { const i = F.findIndex((f) => f[0] === l); const el = $(`[data-i="${i}"]`, o); if (el && v && !el.value) el.value = v; };
            set('Start', [t.hero, t.world && 'in ' + t.world, t.goal && 'wants to ' + t.goal].filter(Boolean).join(' ')); set('Wall', t.wall); set('Twist', t.twist); set('Ending', t.ending); } });
        $('[data-go]', o).onclick = async () => { const W = {};
          F.forEach(([l, t], i) => { const el = $(`[data-i="${i}"]`, o); if (!el) return;
            W[l] = t === 'm' ? [...el.querySelectorAll('.gch.on')].map((b) => b.textContent).join(', ') : t === 's' && el.value === '__o' ? ($(`[data-o="${i}"]`, o).value || '') : el.value; });
          if (await save(x.key, gddCompose(x.key, W))) close(); }; }); }
    if (lk) { if (PREVIEW) return toast('Preview only. Nothing is saved.'); const x = sec(lk.dataset.gl); const { data } = await sb.rpc('prod_lz_gdd_lock', { p_event: id, p_key: x.key, p_on: !x.locked }); if (data?.ok) lzGdd(id, staff, box); else toast(data?.error || 'Could not change.'); }
    if (hi) { const x = sec(hi.dataset.gh); const { data } = await sb.rpc('prod_lz_gdd_history', { p_event: id, p_key: x.key });
      modal(`<span class="eyebrow">EARLIER VERSIONS</span><h3>${esc(x.title)}</h3><div class="ghist">${(data?.items || []).map((v, i) => `<div><small>${esc(v.by)} · ${esc(lzAgo(v.at))}</small><p>${esc(v.body || '(empty)')}</p>${(!x.locked || staff) && v.body ? `<button class="btn sm" data-r="${i}">↺ Bring this back</button>` : ''}</div>`).join('') || '<p class="muted">No earlier versions.</p>'}</div><div class="row" style="justify-content:flex-end"><button class="btn ghost" data-x>Close</button></div>`,
        (o, close) => o.addEventListener('click', async (ev) => { const r = ev.target.closest('[data-r]'); if (r && await save(x.key, data.items[+r.dataset.r].body)) close(); })); }
  };
}
/* Phase 4 · Daily review wall */
async function lzDaily(id, staff, box, days = 7) {
  const { data: W, error } = await sb.rpc('prod_lz_daily', { p_event: id, p_days: days });
  if (box.dataset.tab !== 'daily') return;
  if (error || !W?.ok) { box.innerHTML = '<p class="muted">The daily wall could not load.</p>'; return; }
  const mine = W.posts.find((p) => p.mine && p.day === W.today), canPost = ['student', 'faculty', 'admin'].includes(W.cap) && !staff;
  const byDay = {}; W.posts.forEach((p) => (byDay[p.day] = byDay[p.day] || []).push(p));
  const dayName = (d) => { const n = lzDiff(W.today, d); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : lzDay(d); };
  const RV = { good: ['✅', 'Good work'], redo: ['🔁', 'Redo'], seen: ['👁', 'Seen'] };
  box.innerHTML = lzHelp('daily') + `${canPost ? `<section class="card dme ${mine ? 'posted' : ''}"><div class="lzh"><span class="eyebrow">MY DAILY · ${esc(lzDay(W.today).toUpperCase())}</span>${mine ? `<span class="dok">${mine.review ? RV[mine.review][0] + ' ' + RV[mine.review][1] : '✓ Posted'}</span>` : '<span class="dnew">NOT POSTED YET</span>'}</div>
      ${mine?.review === 'redo' ? `<p class="dredo">🔁 ${esc(mine.rby || 'Faculty')}: ${esc(mine.note || 'Please redo and post again.')}</p>` : ''}
      <div class="dform"><label class="fl">What I did today *<textarea class="in" id="dD" rows="2" placeholder="Modelled the cryo door, UVs half done">${esc(mine?.did || '')}</textarea></label>
      <label class="fl">Next<input class="in" id="dN" value="${esc(mine?.next || '')}" placeholder="Finish UVs, start texturing"></label>
      <label class="fl">Anything stopping you?<input class="in" id="dB" value="${esc(mine?.blocker || '')}" placeholder="Leave empty if nothing"></label>
      <div class="row wrapx" style="gap:8px;align-items:center"><label class="btn upBtn">📸 ${mine?.shot ? 'Change the' : 'Add a'} screenshot from Unreal / Maya<input type="file" id="dF" accept="image/*" hidden></label><small class="muted" id="dFn">${mine?.shot ? 'picture attached' : ''}</small><span style="flex:1"></span><button class="btn pri" id="dGo">${mine ? 'Update my daily' : 'Post my daily'}</button></div></div></section>` : ''}
    ${staff && W.missing ? `<section class="card dmiss"><span class="eyebrow">NOT POSTED TODAY · ${W.missing.length}</span><div>${W.missing.map((n) => `<span class="chip">${esc(n)}</span>`).join('') || '<b>Everyone posted. 🎉</b>'}</div></section>` : ''}
    <section class="card dwall"><div class="lzh"><span class="eyebrow">DAILY WALL · LAST ${days} DAYS · ${W.posts.length} POSTS</span><span class="row" style="gap:6px"><button class="chip ${days === 7 ? 'on' : ''}" data-days="7">7 days</button><button class="chip ${days === 30 ? 'on' : ''}" data-days="30">30 days</button></span></div>
      ${Object.keys(byDay).length ? Object.entries(byDay).map(([d, ps]) => `<p class="dday">${esc(dayName(d))} <small>${ps.length} post${ps.length > 1 ? 's' : ''}</small></p><div class="dgrid">${ps.map((p) => `<article class="dpost rv-${p.review || 'none'}" data-id="${p.id}">
        <header>${lzAva(p.hero)}<div><b>${esc(p.name)}</b><small>${esc(lzAgo(p.at))}</small></div>${p.review ? `<span class="rvb" title="${esc(p.rby || '')}">${RV[p.review][0]}</span>` : ''}${p.showcase ? '<span class="rvb sc" title="In the showcase">⭐</span>' : ''}</header>
        ${p.shot ? `<a class="dshot" href="${esc(pubUrl(p.shot))}" target="_blank" rel="noopener" style="background-image:url('${esc(pubUrl(p.shot))}')"></a>` : ''}
        <p>${esc(p.did)}</p>${p.next ? `<p class="dnx"><em>Next</em> ${esc(p.next)}</p>` : ''}${p.blocker ? `<p class="dbl"><em>Stuck</em> ${esc(p.blocker)}</p>` : ''}${p.note ? `<p class="dnote"><em>${esc(p.rby || 'Faculty')}</em> ${esc(p.note)}</p>` : ''}
        ${staff ? `<footer><button class="btn sm ${p.review === 'good' ? 'pri' : ''}" data-rv="good">✅ Good</button><button class="btn sm ${p.review === 'redo' ? 'pri' : ''}" data-rv="redo">🔁 Redo</button>${p.shot ? `<button class="btn sm ${p.showcase ? 'pri' : 'ghost'}" data-sc>⭐ Showcase</button>` : ''}</footer>` : ''}</article>`).join('')}</div>`).join('')
        : '<p class="muted">Nobody has posted yet. One short post a day: what you did, a screenshot, what is next. Faculty review it here.</p>'}</section>`;
  let shot = null; const fi = $('#dF', box); if (fi) fi.onchange = () => { shot = fi.files[0] || null; $('#dFn', box).textContent = shot ? shot.name : ''; };
  const go = $('#dGo', box); if (go) go.onclick = async () => {
    if (PREVIEW) return toast('Preview only. Nothing is saved.'); const did = $('#dD', box).value.trim(); if (!did) return toast('Write what you did today.'); go.disabled = true;
    let path = null; if (shot) { try { const blob = await lzShrink(shot); path = `lz/${id}/day_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}.jpg`; const { error: er } = await sb.storage.from('portal-media').upload(path, blob, { contentType: 'image/jpeg' }); if (er) throw er; } catch (er) { path = null; toast('The picture did not upload; posting without it.'); } }
    const { data } = await sb.rpc('prod_lz_daily_post', { p_event: id, p_post: { did, next: $('#dN', box).value, blocker: $('#dB', box).value, shot: path } });
    if (!data?.ok) { go.disabled = false; return toast(data?.error || 'Could not post.'); } toast('Posted. Faculty will review it.'); lzDaily(id, staff, box, days);
  };
  box.onclick = async (e) => {
    if (box.dataset.tab !== 'daily') return;
    const dd = e.target.closest('[data-days]'); if (dd) return lzDaily(id, staff, box, +dd.dataset.days);
    const rv = e.target.closest('[data-rv],[data-sc]'); if (!rv) return; if (PREVIEW) return toast('Preview only. Nothing is saved.');
    const p = W.posts.find((x) => String(x.id) === rv.closest('[data-id]').dataset.id);
    const send = async (a) => { const { data } = await sb.rpc('prod_lz_daily_review', a); if (!data?.ok) return toast(data?.error || 'Could not save.'); lzDaily(id, staff, box, days); };
    if (rv.matches('[data-sc]')) return send({ p_event: id, p_id: p.id, p_review: null, p_note: null, p_showcase: !p.showcase });
    if (rv.dataset.rv === 'good') return send({ p_event: id, p_id: p.id, p_review: p.review === 'good' ? '' : 'good', p_note: null });
    modal(`<span class="eyebrow">DAILY WALL</span><h3>Ask ${esc(p.name)} to redo</h3><label class="fl">What should change? (they get an e-mail)<input class="in" id="rN" maxlength="400" placeholder="Show the door in Unreal with lighting, not only in Maya"></label>
      <div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn ghost" data-x>Cancel</button><button class="btn pri" data-go>Send</button></div>`, (o, close) => { $('[data-go]', o).onclick = async () => { close(); send({ p_event: id, p_id: p.id, p_review: 'redo', p_note: $('#rN', o).value }); }; });
  };
}
/* Phase 4 · Credits and showcase */
async function lzShow(id, staff, box) {
  const { data: S, error } = await sb.rpc('prod_lz_show_get', { p_event: id });
  if (box.dataset.tab !== 'show') return;
  if (error || !S?.ok) { box.innerHTML = '<p class="muted">The showcase could not load.</p>'; return; }
  const url = location.origin + location.pathname.replace(/[^/]*$/, '') + 'showcase.html', ad = S.admin;
  box.innerHTML = lzHelp('show') + `<section class="card shhead"><div class="lzh"><span class="eyebrow">SHOWCASE PAGE · ${S.published ? '<b class="pub">LIVE FOR EVERYONE</b>' : 'NOT PUBLISHED YET'}</span><a class="btn sm pri" href="showcase.html" target="_blank" rel="noopener">Open the showcase ↗</a></div>
      <p class="muted">${S.published ? 'Anyone with the link can see it, no sign-in needed: ' + esc(url) : 'Only faculty can open it now (as a draft). When the game is ready, the Academic Head publishes it and you share the link.'} It shows names and roles only, never e-mail addresses.</p>
      ${ad ? `<div class="shform"><label class="fl">Game title<input class="in" id="sT" maxlength="60" value="${esc(S.title || '')}"></label><label class="fl">Tagline<input class="in" id="sG" maxlength="140" value="${esc(S.tagline || '')}"></label>
        <label class="fl">Trailer (YouTube or Drive link)<input class="in" id="sV" value="${esc(S.trailer || '')}" placeholder="https://"></label><label class="fl">Play / download link<input class="in" id="sP" value="${esc(S.play || '')}" placeholder="https://"></label>
        <label class="fl" style="grid-column:1/-1">Crew line (mentors, thanks)<input class="in" id="sC" maxlength="300" value="${esc(S.crew || '')}" placeholder="Mentor: Mr. Chetan Nikam · Academic Head: Chaitanya Jadkar"></label></div>
        <div class="row wrapx" style="gap:10px;align-items:center;justify-content:space-between"><label class="shpub"><input type="checkbox" id="sPub" ${S.published ? 'checked' : ''}> Published: anyone with the link can see it</label><button class="btn pri" id="sGo">Save showcase</button></div>` : ''}
      <p class="muted" style="margin-top:8px">Gallery: greenlit idea art + daily-wall screenshots faculty marked ⭐ (${S.shots} so far).</p></section>
    <section class="card roll"><span class="eyebrow">CREDITS · ${S.credits.filter((c) => !c.hidden).length} DEVELOPERS</span>
      <div class="rgrid">${S.credits.map((c) => `<div class="rc ${c.hidden ? 'hid' : ''}" data-k="${esc(c.k)}">${lzAva(c.hero)}<div><b>${esc(c.name)}</b>${ad ? `<input class="in rrole" value="${esc(c.role || '')}" placeholder="${esc(c.auto || 'Game developer')}">` : `<small>${esc(c.role)}</small>`}
        <small>${c.built.length ? 'Built: ' + c.built.map(esc).join(', ') : `${c.ideas} idea${c.ideas === 1 ? '' : 's'}${c.greenlit ? ' · ' + c.greenlit + ' greenlit' : ''}`}</small></div>${ad ? `<label class="rhide" title="Hide from the credits"><input type="checkbox" ${c.hidden ? 'checked' : ''}> hide</label>` : ''}</div>`).join('') || '<p class="muted">Credits fill in as students join Level Zero.</p>'}</div></section>`;
  const go = $('#sGo', box); if (go) go.onclick = async () => {
    if (PREVIEW) return toast('Preview only. Nothing is saved.');
    const meta = { title: $('#sT', box).value, tagline: $('#sG', box).value, trailer: $('#sV', box).value.trim(), play: $('#sP', box).value.trim(), crew: $('#sC', box).value, published: $('#sPub', box).checked,
      credits: [...box.querySelectorAll('.rc')].map((r) => ({ k: r.dataset.k, role: $('.rrole', r)?.value || '', hidden: !!$('.rhide input', r)?.checked })) };
    if (meta.published && !S.published && !confirm('Publish the showcase? Anyone with the link will see the game, the names and roles of the students who are not hidden.')) return;
    const { data } = await sb.rpc('prod_lz_show_save', { p_event: id, p_meta: meta }); if (!data?.ok) return toast(data?.error || 'Could not save.'); toast('Showcase saved.'); lzShow(id, staff, box);
  };
}
function lzProof(id, asset, stage, go) {
  modal(`<div class="lzproof"><span class="eyebrow">UNREAL PROOF</span><h3>Show “${esc(stage)}” working in Unreal</h3>
    <p class="muted">Attach an in-engine screenshot or a short screen recording of this step (viewport, level or play mode). It goes to Drive with your asset and your faculty sees it in review.</p>
    <label class="btn upBtn" style="width:100%">📸 Choose screenshot or clip<input type="file" accept="image/*,video/*" hidden></label>
    <div class="upprog" hidden><div class="bar"><b></b></div><span class="upt"></span></div>
    <p class="muted" style="font-size:13px;margin:10px 0 0">Tip: in Unreal press <b>F9</b> in the viewport for a screenshot (saved in Saved/Screenshots), or use Win + G to record a clip.</p>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" data-x>Not now</button></div></div>`, (o, close) => {
    const inp = $('input[type=file]', o);
    inp.addEventListener('change', async () => {
      const file = inp.files[0]; if (!file) return; if (!/^(image|video)\//.test(file.type)) { toast('Please choose a screenshot (image) or a clip (video).'); return; }
      const lbl = $('.upBtn', o); lbl.style.pointerEvents = 'none'; lbl.style.opacity = '.6';
      try { await uploadUi(o, file, (onP) => doUpload({ kind: 'asset', event: id, asset, file, note: `Unreal proof · ${stage}`, onP })); close(); toast('Proof saved. Finishing the step…'); go(); }
      catch (er) { lbl.style.pointerEvents = ''; lbl.style.opacity = ''; $('.upprog', o).hidden = true; toast(er.message || 'Upload failed. Try again.'); }
    });
  });
}
function modal(html, wire) {
  const o = document.createElement('div'); o.className = 'mdl'; o.innerHTML = `<div class="mbox" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(o);
  const close = () => o.remove(); o.addEventListener('click', (e) => { if (e.target === o || e.target.closest('[data-x]')) close(); });
  document.addEventListener('keydown', function esc_(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc_); } }); wire?.(o, close); return o;
}
async function preview(id, name) {
  await ensureAccess(id);
  modal(`<div class="row" style="margin-bottom:10px"><b style="flex:1;word-break:break-word">${esc(name || 'Preview')}</b><a class="btn sm ghost" href="${esc(driveView(id))}" target="_blank" rel="noopener">Open in Drive ↗</a><button class="btn sm" data-x>Close</button></div>
    <iframe class="pv" src="https://drive.google.com/file/d/${encodeURIComponent(id)}/preview" allow="autoplay" title="Preview"></iframe>
    <p class="muted" style="font-size:12px;margin:8px 0 0">If Google says you need access, sign in to Google with your approved e-mail or ask your faculty.</p>`);
}
const acceptFor = (cat) => (/storyboard/i.test(cat || '') ? '.zip,.jpg,.jpeg,.png,application/zip,image/jpeg,image/png' : '');
const hintFor = (cat) => (/storyboard/i.test(cat || '') ? 'ZIP, JPG or PNG' : 'Any file: zip, image, video, PDF');
/* Screen recordings + turnaround / promo videos for an asset: straight from the browser to Drive (10_Recordings), recorded by the bridge */
let MEDIA = { req: [], by: {} };
const MK = { rec: '🎥 Screen recording', turn: '🔄 Turnaround video', promo: '🎬 Promo video' };
async function mediaUp(id, asset, mk, file, onP) {
  const mime = file.type || (/\.(mp4|mov|mkv|webm|avi|m4v|wmv)$/i.test(file.name) ? 'video/mp4' : '');
  if (!/^video\//.test(mime)) throw new Error('Please choose a video file (MP4, MOV, MKV…).');
  const base = { kind: 'media', event: id, asset, mediaKind: mk, fileName: file.name, mime, size: file.size };
  let st = await bridge('start', base);
  const fin = (x) => bridge('finish', { ...base, name: x.name, startedAt: x.startedAt });
  try { await putChunked(st.session, file, onP); }
  catch (e) { if (/kept dropping/.test(e.message)) throw e; try { return await fin(st); } catch (e2) { /* not there: slower route */ } st = await bridge('start', base); await putProxy(st.session, file, onP); }
  onP(file.size, file.size); return fin(st);
}
function mediaHtml(c) {
  const m = MEDIA.by[c.asset_id] || {}, req = MEDIA.req || [], vid = req.includes('turn');
  const B = (k, has, label) => `<button class="btn sm ${has ? 'ok' : 'ghost'}" data-media="${k}">${has ? '✓ ' : '＋ '}${label}</button>`;
  return `<div class="mrow"><span class="mlab"><i class="recdot2"></i>Recordings <b>${m.rec || 0}</b>${m.rec_today ? ' · today ✓' : ''}</span>
    ${B('rec', false, m.rec_today ? 'Another recording' : 'Today’s recording')}${vid ? B('turn', m.turn > 0, 'Turnaround') + B('promo', m.promo > 0, 'Promo video') : ''}
    <input type="file" class="mfile" accept="video/*,.mkv,.mov" hidden><div class="upprog" hidden><div class="bar"><b></b></div><div class="upt"></div></div>
    <small class="muted mnote">${vid ? 'Needed before your last step: at least one screen recording, the turnaround (10–15 s, 360°) and the promo video (20–40 s).' : 'Needed before your last step: at least one screen recording of your work on this asset.'} Over 2 GB? Hand it in on a pen drive.</small></div>`;
}
function mediaPick(card, mk) { const i = $('.mfile', card); if (!i) return; i.dataset.mk = mk; i.click(); }
function recGate(go) {   // before every Start: the student confirms the screen recording is running
  modal(`<div class="recg"><span class="eyebrow">BEFORE YOU START</span><h3>🎥 Is your screen recording ON?</h3>
    <p class="muted">Start your recorder first: <b>Win + G</b> (Xbox Game Bar → Capture → Record, or <b>Win + Alt + R</b>) or <b>OBS Studio</b> (free, best for long sessions). Record whatever you work in (Maya, Blender, Animate, Substance, Unreal or an AI tool). Partial sessions are fine, no editing needed.</p>
    <p class="muted" style="margin-top:6px">⏱ The timer pauses itself after <b>2 hours with no click on the portal</b>. Pop back in now and then: click anything or refresh the page to keep it running, and check the timer is still on.</p>
    <p class="muted" style="margin-top:6px">Your recordings are required to finish an asset. They build your portfolio and promote the production and ZICA.</p>
    <label class="recok"><input type="checkbox" id="recOk"> Yes, my screen recording is ON</label>
    <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn ghost" data-x>Not yet</button><button class="btn ok" id="recGo" disabled>Start the timer</button></div></div>`, (o, close) => {
    const cb = $('#recOk', o), b = $('#recGo', o); cb.addEventListener('change', () => { b.disabled = !cb.checked; });
    b.addEventListener('click', () => { close(); go(); });
  });
}
function pauseNudge(card) {
  modal(`<div class="recg"><span class="eyebrow">TIMER PAUSED</span><h3>⏸ Pause your screen recording too</h3>
    <p class="muted">Done for today? Upload today’s recording for <b>${esc(nice(card?.dataset.name || $('h3', card)?.textContent || '', card?.dataset.asset))}</b> now, so nothing gets lost.</p>
    <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn ghost" data-x>Later</button><button class="btn pri" id="pnUp">⬆ Upload today’s recording</button></div></div>`, (o, close) => {
    $('#pnUp', o).addEventListener('click', () => { close(); if (card) mediaPick(card, 'rec'); });
  });
}
function needModal(card, need) {
  modal(`<div class="recg"><span class="eyebrow">ALMOST THERE</span><h3>Upload these to finish the last step</h3>
    <p class="muted">They are required for every asset: they prove your process, build your portfolio and promote the production and ZICA.</p>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">${need.map((k) => `<button class="btn pri" data-need="${k}">⬆ ${MK[k] || k}</button>`).join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" data-x>Later</button></div></div>`, (o, close) => {
    $$('[data-need]', o).forEach((b) => b.addEventListener('click', () => { close(); mediaPick(card, b.dataset.need); }));
  });
}
const APR = { offline: 'the portal was closed or the computer went to sleep', night: 'every timer stops at 9 pm', idle: 'nobody answered “Still working?”' };
function autoPausedModal(id, list) {
  const tm = (t) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  modal(`<div class="recg"><span class="eyebrow">WHILE YOU WERE AWAY</span><h3>⏸ Your timer was paused automatically</h3>
    <ul class="aplist">${list.slice(0, 4).map((x) => `<li><b>${esc(nice(x.name, x.asset))}</b>${x.stage ? ' · ' + esc(x.stage) : ''}<br><small class="muted">at ${esc(tm(x.at))}, because ${APR[x.reason] || 'it was left running'}</small></li>`).join('')}</ul>
    <p class="muted">Idle time is not counted. If you kept working offline (in Maya, Blender or Animate), add that time yourself.</p>
    <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn ghost" data-x>OK</button><button class="btn pri" id="apLog">＋ Log time I already spent</button></div></div>`, (o, close) => {
    $('#apLog', o).addEventListener('click', () => { close(); logTimeModal(id); });
  });
}
async function mineRefresh(id) {
  const ev = ME.events.find((e) => e.id === id), k = ev ? kindOf(ev) : '3d';
  const [cr, wr, mr] = await Promise.all([sb.rpc('prod_my_cards', { p_event: id }), sb.rpc('prod_my_work', { p_event: id }), sb.rpc('prod_my_media', { p_event: id })]); if (mr.data?.ok) MEDIA = mr.data;
  const g = $('#mineGrid'); if (CUR_EV !== id || !g || !cr.data?.ok) return; if (cr.data.now) SRVOFF = cr.data.now - Date.now();
  const open = new Set($$('details[open]', g).map((d) => d.closest('[data-asset]')?.dataset.asset + '|' + ($('summary', d)?.textContent || '').slice(0, 8)));
  const dt = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) : '');
  g.innerHTML = cardsHtml(cr.data.cards, wr.data?.work || {}, k, !!ME.bridge, dt);
  $$('details', g).forEach((d) => { if (open.has(d.closest('[data-asset]')?.dataset.asset + '|' + ($('summary', d)?.textContent || '').slice(0, 8))) d.open = true; });
  $$('.card.pop', g).forEach((c) => { c.style.animation = 'none'; });
  $$('.bar b[data-w]', g).forEach((b) => { b.style.width = b.dataset.w + '%'; });
  const cs = cr.data.cards, t = $$('.tiles .stat .n'), vals = [cs.length, cs.filter((m) => m.status === 'Complete').length, cs.filter((m) => m.status === 'Submitted').length, cs.filter((m) => m.status === 'Send Back').length];
  vals.forEach((v, i) => { if (t[i]) t[i].textContent = v; });
  tickAll();
}
async function refreshEvent(id) { const y = scrollY; delete HOMES[id]; await viewEvent(id, y); }

/* ---------- student asset cards: step tiles with their own timers ---------- */
const STATUS_UI = { Complete: ['ok', 'Approved'], Submitted: ['br', 'In review'], 'In Progress': ['br', 'In progress'], Assigned: ['', 'Not started'], 'Send Back': ['warn', 'Sent back'], Rejected: ['bad', 'Not accepted'] };
const MOT = {"h0": ["Fresh timer, fresh vertices. Let's make the reference sheet proud.", "Every great game asset started exactly like this: one clean box.", "Recording on, focus on. This is where portfolios are born.", "Start simple, think big. The details will follow you.", "Good shapes first. Fancy details can wait their turn.", "Today's hour is tomorrow's showreel.", "The best artists you admire once opened a blank scene too.", "Small steps, clean topology, big future.", "Breathe in, block out. You've got this.", "Make it read from far away first. Then make it beautiful up close."], "h1": ["One hour in. Your future portfolio just looked up.", "Edge loops don't place themselves. Luckily, you do.", "Steady progress beats perfect plans. Keep going.", "Halfway to something you'll be proud to show.", "Check your silhouette, then smile at it.", "You're building a piece of a real game. That's rare. Enjoy it.", "Quick check: does it still match the reference sheet? Good.", "Focus mode suits you.", "Every clean edge is a promise kept to the player.", "Keep the triangles honest and the ideas bold."], "h2": ["Two hours. Stretch, sip some water, then show that UV map who's in charge.", "Somewhere, a studio recruiter just felt a good disturbance.", "This is the part where average artists stop. You're not average.", "Rest your eyes for 20 seconds. Your asset will wait for you.", "Name your files properly today, thank yourself tomorrow.", "Your consistency is quietly becoming your superpower.", "Save now. Seriously. Then carry on being brilliant.", "Great work is mostly patience wearing headphones.", "Look at it from a fresh angle. Literally: orbit around it.", "You're closer to done than it feels."], "h3": ["Three hours of focus. That's not a timer, that's a reputation.", "Legendary stamina. Take a short break, you've earned it.", "Save. Save again. Then continue being brilliant.", "Quality like this is why players notice the little things.", "Long sessions build real skill. Short breaks keep it sharp.", "Water, stretch, quick walk. Then finish strong.", "The game is lucky to have you building this.", "Hard work today, easy confidence on submission day.", "Proud of the effort. Make sure the file is backed up too.", "You've put in serious hours. Let the work show it."], "late": ["It's getting late. Save your file, the timer stops at 9 pm.", "Evening shift hero. Save, back up, and wrap up by 9.", "Great day's work. Save it before 9 pm and rest well.", "Night mode: steady hands, saved files, early finish."]};
function motLine(key, started, now) { const ist = new Date(now + 5.5 * 3600e3), h = Math.floor((now - started) / 3600e3), pool = ist.getUTCHours() >= 20 ? MOT.late : MOT[h <= 0 ? 'h0' : h === 1 ? 'h1' : h === 2 ? 'h2' : 'h3'], seed = [...String(key)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) + h * 7 + (ist.getUTCHours() >= 20 ? 3 : 0); return pool[seed % pool.length]; }   // one line per hour of the running timer, different per student and asset
const LZPH = { Modelling: ['Blockout', 'High-poly Modelling', 'Low-poly & Retopology', 'UV Unwrap', 'Sculpt / High-poly', 'Sculpt', 'Retopology', 'Hair Blockout', 'Hair Sculpt / Groom', 'Hair Cards'], 'Texturing & Materials': ['Bake Maps', 'PBR Texturing', 'Material Setup', 'Hair Textures'],
  'Rigging & Animation': ['Pivots & Rig', 'Open / Close Animation', 'Rigging & Skinning', 'Animation', 'Facial Blendshapes', 'Skin to Rig', 'Fit to Sockets', 'Skeleton & Control Rig', 'Assemble All Parts', 'Skin Weights & Physics', 'Animation Set'], 'In-Engine': ['In-Engine Setup', 'In-Engine Character Blueprint'] };
const LZPHE = { Modelling: '🧱', 'Texturing & Materials': '🎨', 'Rigging & Animation': '🦴', 'In-Engine': '🎮' };
const lzPhase = (st) => Object.keys(LZPH).find((p) => LZPH[p].includes(st)) || null;
function stageHtml(c, s, locked) {
  const mine = !c.mine.length || c.mine.includes(s.name), holder = c.holders?.[s.name];
  const redo = s.status === 'done' && s.reopened && mine && !locked, run = !!s.running;
  const A = (act, label, cls = '') => `<button class="btn sm ${cls}" data-act="${act}" data-stage="${esc(s.name)}">${label}</button>`;
  let cls = 'stage', ctl = '';
  if ((redo && run) || (!redo && run)) cls += ' st-active'; else if (redo) cls += ' st-redo'; else if (s.status === 'done') cls += ' st-done'; else if (s.status === 'locked' || !mine) cls += ' st-locked';
  if (locked) ctl = s.status === 'done' ? '<span class="hint">✓ Done</span>' : '';
  else if (s.status === 'locked') ctl = `<span class="hint">${mine ? 'Locked' : (holder ? 'Locked · ' + esc(firstName(holder)) + '’s' : 'Locked')}</span>`;
  else if (redo) ctl = run ? A('pause', 'Pause', 'ghost') + A('done', 'Done', 'ok') : '<span class="hint warn">QA: redo</span><span class="bt2">' + A('start', 'Redo') + A('done', 'Done', 'ok') + '</span>';
  else if (s.status === 'done') ctl = `<span class="hint">✓ Done${s.by ? ' · ' + esc(firstName(s.by)) : ''}</span>`;
  else if (!mine) ctl = `<span class="hint">${holder ? 'With ' + esc(firstName(holder)) : 'Open · not assigned'}</span>`;
  else if (run) ctl = A('pause', 'Pause', 'ghost') + A('done', 'Done', 'ok');
  else ctl = A('start', s.status === 'in_progress' ? 'Resume' : 'Start') + (s.status === 'in_progress' ? A('done', 'Done', 'ok') : '');
  if (mine && !locked && s.status !== 'locked' && !run) ctl += `<button class="fixt" data-fixt="${esc(c.asset_id)}" data-stage="${esc(s.name)}" title="Timer paused by itself or forgot to start it? Add the time here">✎ Correct my time</button>`;
  return `<div class="${cls}"><div class="sn">${esc(s.name)}</div><div class="tclock" data-base="${Math.round((+s.minutes || 0) * 60000)}"${run ? ` data-start="${+s.started}"` : ''}>00:00:00</div>${run ? '<span class="recdot" title="Is your screen recording on?">● REC?</span>' : ''}<div class="sc">${ctl}</div>${run ? `<p class="mot" data-mot="${esc(c.asset_id + '|' + s.name + '|' + (ME?.email || ''))}" data-st="${+s.started}">${esc(motLine(c.asset_id + '|' + s.name + '|' + (ME?.email || ''), +s.started, Date.now()))}</p>` : ''}</div>`;
}
function cardsHtml(cards, work, k, canUp, dt) {
  if (!cards.length && k === 'lz') return `<div class="card lzempty" style="grid-column:1/-1"><img src="assets/nexus/portal_levelzero.webp" alt="" width="96"><div><h3>No missions yet. Your first one is coming.</h3><p class="muted">Missions arrive here when the faculty approve the most loved ideas and assign them. Help that happen: drop ideas, react to every idea from the batch, tell your story at the campfire, then ask for the approved asset you want to build.</p><div class="row wrapx" style="gap:8px;margin-top:10px"><a class="btn" href="#/e/${esc(CUR_EV)}">‹ Back to the Idea Map</a></div></div></div>`;
  if (!cards.length) return `<div class="card" style="grid-column:1/-1;text-align:center;padding:30px 20px"><img src="${k === '2d' ? `${W2D}mithu_sleep.webp?${W2V}` : 'assets/art/vr3d.webp'}" alt="" width="100" style="margin-bottom:8px"><h3>Nothing assigned to you yet</h3><p class="muted" style="margin:6px 0 0">When your faculty gives you a scene or an asset, it shows up here.</p></div>`;
  return cards.map((c, i) => {
    const st = STATUS_UI[c.status] || ['', c.status], w = work[c.asset_id] || { subs: [] }, subs = w.subs || [];
    const SH = k === 'lz' && c.mine.length ? c.stages.filter((s) => c.mine.includes(s.name)) : c.stages;   // Level Zero: you see only the steps of your phase
    const myPh = k === 'lz' && c.mine.length ? [...new Set(SH.map((s) => lzPhase(s.name)).filter(Boolean))] : [], restPh = k === 'lz' && c.mine.length ? [...new Set(c.stages.filter((s) => !c.mine.includes(s.name)).map((s) => lzPhase(s.name)).filter((p) => p && !myPh.includes(p)))] : [];
    const locked = c.status === 'Submitted' || c.status === 'Complete', total = SH.length, done = SH.filter((s) => s.status === 'done' && !s.reopened).length, auto = total ? Math.round(done / total * 100) : 0;
    const sumMin = SH.reduce((a, s) => a + (+s.minutes || 0), 0);   // time on your own phase
    const due = c.due ? new Date(c.due) : null, dl = due && !isNaN(due) ? Math.ceil((due - Date.now()) / 86400000) : null;
    const dueHtml = dl === null ? '' : `<span class="chip ${dl < 0 ? 'bad' : dl <= 2 ? 'warn' : ''}">📅 ${dl < 0 ? 'Overdue since ' : dl === 0 ? 'Due today ' : dl === 1 ? 'Due tomorrow ' : 'Due '}${esc(dt(c.due))}</span>`;
    const shot = k === '2d' ? ((c.name || '').match(/SH\d{3}/) || [])[0] : null, stp = k === '2d' ? { Complete: 'approved', Approved: 'approved', Submitted: 'in_review', 'Send Back': 'revisions', Rejected: 'revisions' }[c.status] : null;
    return `<div class="card stripe pop acard${k === '2d' ? ' a2d' : ''}" data-asset="${esc(c.asset_id)}" data-cat="${esc(c.category || '')}" style="--tc:var(--c${(i % 6) + 1});animation-delay:${i * 40}ms">${stp ? `<img class="stamp2d" src="${W2D}stamp_${stp}.webp?${W2V}" alt="">` : ''}
      <div class="ahead">${k === '2d' && !c.thumb ? `<div class="thumb sc2d">${em2d(c.category, 'em')}<b>${esc(shot || c.asset_id)}</b><small>${esc((c.category || '').replace(' Design', ''))}</small></div>` : `<div class="thumb" style="${c.thumb ? `background-image:url('${esc(c.thumb)}')` : ''}">${c.thumb ? '' : esc(c.asset_id)}</div>`}
        <div style="min-width:0"><div class="row" style="align-items:flex-start;gap:8px"><h3 style="flex:1">${esc(nice(c.name, c.asset_id))}</h3><span class="chip ${st[0]}">${esc(st[1])}</span></div>
          <div class="muted" style="font-size:12px;font-weight:700;margin-top:3px">${esc(c.asset_id)} · ${esc(c.category || '')}</div>
          <div class="row wrapx" style="gap:6px;margin-top:8px">${dueHtml}${sumMin > 0 ? `<span class="chip">⏱ ${fmtMin(sumMin)} so far</span>` : ''}</div></div></div>
      ${c.qa ? `<div class="callout"><b>${c.status === 'Rejected' ? 'Faculty note' : 'Feedback from QA'}</b>${esc(c.qa)}</div>` : ''}
      ${myPh.length ? `<div class="phstrip" role="list" aria-label="Jobs on this asset">${[...myPh, ...restPh].map((p) => myPh.includes(p) ? `<span class="on" role="listitem">${LZPHE[p]} ${esc(p)} <em>YOUR JOB</em></span>` : `<span class="lk" role="listitem" title="Separate job. Locked until your part passes QA.">🔒 ${LZPHE[p]} ${esc(p)}</span>`).join('')}</div>` : ''}
      <div class="stg">${SH.map((s) => stageHtml(c, s, locked)).join('')}</div>
      ${restPh.length ? `<p class="phnext">🔒 <b>Don't start ${esc(restPh[0])} on your own.</b> ${restPh.map((p) => `${LZPHE[p]} ${esc(p)}`).join(' · ')} ${restPh.length > 1 ? 'are separate jobs' : 'is a separate job'}: once your part passes QA, open this asset on the map and press <b>Ask for ${esc(restPh[0])}</b>.${restPh.includes('Texturing & Materials') ? ' Texturing follows the ⭐ Master Material Library (P024): one of you leads it, ask for that job on the map.' : ''}</p>` : ''}
      <div class="plab"><span>Progress from steps done</span><b>${auto}%</b></div><div class="bar"><b data-w="${auto}"></b></div>
      ${c.status === 'Complete' ? '' : mediaHtml(c)}
      ${c.status === 'Submitted' ? '<div class="muted" style="font-size:13px;margin-top:10px;font-weight:700">With faculty for review. You will see the result here.</div>' : ''}
      ${c.status === 'Complete' ? '' : `<details class="subs sbx"${k === 'lz' || auto >= 100 || c.qa ? ' open' : ''}><summary>${k === 'lz' ? '⬆ Upload your model &amp; update progress' : 'Update progress &amp; submit work'}</summary>
        <div class="plab" style="margin-top:8px"><span>Your own estimate</span><b class="pval">${Math.round(c.progress || 0)}%</b></div>
        <div class="row" style="gap:8px"><input type="range" class="prog" min="0" max="100" value="${Math.round(c.progress || 0)}" aria-label="Your own estimate"><button class="btn sm ghost" data-prog>Update</button></div>
        <div class="up"><input type="file" hidden ${acceptFor(c.category) ? `accept="${acceptFor(c.category)}"` : ''}><button class="btn sm upBtn" ${canUp ? '' : 'disabled'}>⬆ ${(k === 'lz' || k === '3d') && done < total ? 'Upload work in progress' : subs.length ? 'Upload a new version' : 'Upload &amp; submit for QA'}</button><span class="muted" style="font-size:12px;font-weight:700">${!canUp ? 'Uploads switch on soon' : (k === 'lz' || k === '3d') && done < total ? 'Saves your progress for faculty. Your steps stay open; the upload after your last step goes to QA.' : esc(hintFor(c.category))}</span>
          <div class="upprog" hidden><div class="bar"><b></b></div><div class="upt"></div></div></div></details>`}
      <div class="alinks">${c.lzrefs?.image ? `<a class="lnk" href="${esc(gdDown(c.lzrefs.image.id))}" target="_blank" rel="noopener">⬇ Reference sheet (full quality${c.lzrefs.image.v > 1 ? ', v' + c.lzrefs.image.v : ''})</a> <a class="lnk" href="${esc(driveView(c.lzrefs.image.id))}" target="_blank" rel="noopener">View ↗</a>` : ''}${c.lzrefs?.pdf ? ` <a class="lnk" href="${esc(gdDown(c.lzrefs.pdf.id))}" target="_blank" rel="noopener">⬇ Brief PDF${c.lzrefs.pdf.v > 1 ? ' v' + c.lzrefs.pdf.v : ''}</a>` : ''}${c.ref && !c.lzrefs?.image ? `<button class="lnk" data-dlref="${esc(c.ref)}" data-nm="${esc(c.asset_id + '_' + nice(c.name, c.asset_id).replace(/\s+/g, '_') + '_reference')}">⬇ Reference sheet</button>` : ''}
        ${subs.length ? `<details class="subs"><summary>📁 My uploads (${subs.length})</summary>${subs.map((u) => `<div class="sub"><span>v${u.v || 1} · ${esc(dt(u.at))}${u.size ? ' · ' + fmtSize(u.size) : ''}</span><span><button class="lnk" data-pv="${esc(u.file_id)}" data-nm="${esc(u.name || 'Upload')}">Preview</button> <a href="${esc(driveView(u.file_id))}" target="_blank" rel="noopener">Download ↗</a></span></div>`).join('')}</details>` : ''}</div>
    </div>`; }).join('');
}

/* ---------- event page ---------- */

/* ---------- names, Drive access, activity feed, achievements, asset library, roster ---------- */
const nice = (n, id) => { let t = String(n || id || ''); if (id && t.indexOf(id) === 0) t = t.slice(id.length); t = t.replace(/\.[A-Za-z0-9]{2,4}$/, '').replace(/_v\d+$/i, '').replace(/^[_\s-]+/, '').replace(/_/g, ' ').trim(); return t || String(id || n || ''); };
const fmtH = (h) => { h = +h || 0; return h < 1 ? Math.round(h * 60) + ' min' : (Math.round(h * 10) / 10) + ' h'; };
const ACCESS = new Set(); let CUR_EV = null, EPOCH = 0;   // every page change bumps EPOCH; late answers from an earlier page are dropped, so one event can never paint into another
async function ensureAccess(fileId) {          // the helper shares an old Drive file with this person (only if the database says it is theirs to see)
  if (!fileId || ACCESS.has(fileId) || !ME?.bridge || !CUR_EV) return;
  try { await bridge('access', { event: CUR_EV, file: fileId }); ACCESS.add(fileId); } catch (e) { /* the file may already be shared, or the helper is an older version: just try opening it */ }
}
async function openFile(fileId, url) {         // opens the tab straight away (pop-up blockers), then points it at Drive once access is ready
  if (GONE.has(fileId)) { toast('File not found. It will be added again soon.'); return; }
  const w = window.open('', '_blank'); if (w) w.document.write('<p style="font:16px system-ui;padding:30px">Getting your access…</p>');
  await ensureAccess(fileId); const u = url || driveView(fileId); if (w) w.location.href = u; else location.href = u;
}
const dayTime = (t) => { const d = new Date(t), now = new Date(), same = d.toDateString() === now.toDateString(); const hm = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }); return same ? hm : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) + ' · ' + hm; };
const pk = (arr, seed) => arr[Math.abs(seed | 0) % arr.length];

function actMsg(it) {
  const n = it.name || 'Someone', a = it.asset ? nice(it.asset) : 'an asset', st = it.stage ? ' — ' + it.stage : '', sd = it.id || it.t, to = it.to_name || '', cnt = it.count > 1;
  switch (it.type) {
    case 'started': return { k: 'info', t: pk([`▶ ${n} just started working on ${a}${st}`, `▶ ${n} is on it: ${a}${st}`, `▶ ${n} pressed Start on ${a}${st}. The clock is ticking`], sd) };
    case 'paused': return { k: 'info', t: pk([`⏸ ${n} paused ${a}. A well-earned breather`, `⏸ ${n} is taking a quick break from ${a}`, `⏸ ${a} is resting while ${n} recharges`], sd) };
    case 'stage_done': return { k: 'cheer', t: pk([`✅ ${n} finished “${it.stage}” on ${a}`, `✅ “${it.stage}” done by ${n} (${a})`, `✅ ${n} just ticked off “${it.stage}”: ${a}`], sd) };
    case 'all_done': return { k: 'cheer', t: pk([`🎉 ${n} completed every step of ${a}!`, `🎉 ${a}: all steps done by ${n}. Applause!`, `🎉 ${n} has crossed the finish line on ${a}`], sd) };
    case 'interest': return it.stage === 'collab-ask' ? { k: 'info', t: `🤝 ${n} is open to sharing ${a} with another student` } : { k: 'info', t: pk([`💡 ${n} showed interest in ${a}`, `💡 ${n} raised a hand for ${a}. Nice initiative`], sd) };
    case 'event_extended': return { k: 'cheer', t: `📅 Good news: the event now runs until ${it.asset || 'a later date'}. More time, more glory!` };
    case 'staff_joined': return { k: 'cheer', t: `🎓 ${a} (Faculty) just joined this event. Let the work do the talking!` };
    case 'assets_added': return { k: 'cheer', t: pk([`🆕 ${n} added ${cnt ? it.count + ' new assets' : 'a new asset'}. Show your interest!`, `🆕 Fresh on the board: ${cnt ? it.count + ' new assets' : 'a new asset'} from ${n}`], sd) };
    case 'submitted': return { k: 'info', t: pk([`📤 ${n} submitted ${a} for QA. Fingers crossed!`, `📤 ${a} is now in the QA queue, sent in by ${n}`, `📤 ${n} hit Submit on ${a}. The review begins`], sd) };
    case 'assigned': return it.forMe ? { k: 'cheer', t: `📌 New for you: ${cnt ? it.count + ' assets' : a}. Open My assets to get started` } : { k: 'info', t: `${n} assigned ${cnt ? it.count + ' assets' : a}${to ? ' to ' + to : ''}` };
    case 'unassigned': return it.forMe ? { k: 'info', t: `↩ ${a}${it.stage ? ' (' + it.stage + ')' : ''} was released from you by ${n}` } : { k: 'info', t: `${n} released ${a}${it.stage ? ' (' + it.stage + ')' : ''}${to ? ' from ' + to : ''}` };
    case 'approved': return { k: 'cheer', t: pk([`🏆 ${a}${to ? ' by ' + to : ''} passed QA. Approved by ${n}. This is what great work looks like!`, `🏆 ${n} approved ${a}${to ? ' by ' + to : ''}. Another one for the final film!`, `🏆 QA approved: ${a}${to ? ' by ' + to : ''}. Inspiring work`], sd) };
    case 'collab': return it.forMe ? { k: 'cheer', t: `🤝 You were added as a collaborator on ${a}${it.stage ? ' (with ' + it.stage + ')' : ''}` } : { k: 'info', t: `🤝 ${n} added ${to || 'a student'} as a collaborator on ${a}` };
    case 'deadline': return it.stage && it.stage !== 'removed' ? { k: 'info', t: it.forMe ? `📅 Deadline for ${a}: ${it.stage}. Plan your steps around it` : `📅 ${n} set the deadline for ${a} to ${it.stage}` } : { k: 'info', t: `📅 The deadline for ${a} was removed` };
    case 'archived': return { k: 'info', t: it.forMe ? `🗄 ${a} was archived. It is off your list (your logged time is safe)` : `🗄 ${n} archived ${a}` };
    case 'asset_comment': return { k: 'info', t: it.forMe ? `💬 ${n} left a comment on your asset ${a}. See it in the Asset library` : `💬 ${n} commented on ${a}` };
    case 'sent_back': case 'rejected': return { k: 'info', t: it.forMe ? `✏ ${a} was sent back by QA. Press Start / Redo on the step you are fixing` : `${n} sent ${a} back${to ? ' to ' + to : ''}` };
  }
  return null;
}
let FEED = null;
const FPAGE = 6;
function feedPaint() {
  const box = $('#feedBox'); if (!box || !FEED) return;
  const all = FEED.items.map((it) => ({ it, m: actMsg(it) })).filter((x) => x.m).reverse();
  const off = Math.min(FEED.off, Math.max(0, all.length - 1)), page = all.slice(off, off + FPAGE), older = all.length > off + FPAGE || FEED.more;
  box.innerHTML = `<div class="xh"><b>Live activity</b><span class="chip ok"><i class="live"></i>${off ? 'Earlier' : 'Live'}</span></div>` +
    (all.length ? `<div class="frows">${page.map((x) => `<div class="frow ${x.m.k}"><span class="ft">${esc(dayTime(x.it.t))}</span>${x.it.th ? `<img class="fth" loading="lazy" src="${esc(x.it.th)}" alt="">` : ''}<span class="fx">${esc(x.m.t)}</span></div>`).join('')}</div>`
      : '<p class="muted" style="margin:6px 0 0;font-weight:700">Quiet for now. The next Start, Pause or Done shows up here by itself.</p>') +
    `<div class="fnav"><button class="btn sm ghost" data-fe="older" ${older ? '' : 'disabled'}>${FEED.busy ? 'Loading…' : older ? '↑ Earlier' : 'That is the beginning'}</button>${off ? `<button class="btn sm" data-fe="live">↓ Go live${off ? ` (${Math.ceil(off / FPAGE)} page${off > FPAGE ? 's' : ''} newer)` : ''}</button>` : ''}</div>`;
}
async function feedInit(id) {
  const box = $('#feedBox'); if (!box) return; FEED = { ev: id, items: [], off: 0, more: false, since: -1, busy: false }; box.innerHTML = '<div class="xh"><b>Live activity</b></div><p class="muted" style="margin:6px 0 0">Loading…</p>';
  const add = (list) => { const seen = new Set(FEED.items.map((i) => i.id)); const fresh = list.filter((i) => !seen.has(i.id)); FEED.items = FEED.items.concat(fresh).sort((a, b) => a.t - b.t); return fresh; };
  const poll = async () => {
    if (FEED.ev !== id || FEED.busy || (document.hidden && FEED.since >= 0)) return; FEED.busy = true;
    const { data } = await sb.rpc('prod_feed', { p_event: id, p_since: FEED.since }); FEED.busy = false; if (!data?.ok || FEED.ev !== id) return;
    if (data.init) { FEED.items = []; add(data.items); FEED.more = data.more; FEED.since = FEED.items.length ? FEED.items[FEED.items.length - 1].t : data.now; }
    else {
      const fresh = add(data.items); if (data.items.length) FEED.since = Math.max(FEED.since, ...data.items.map((i) => i.t));
      if (FEED.off > 0) FEED.off += fresh.filter((i) => actMsg(i)).length;
      if (fresh.some((i) => i.forMe && ['assigned', 'unassigned', 'collab', 'deadline', 'archived', 'sent_back', 'rejected', 'approved'].includes(i.type)) && $('#mineGrid')) mineRefresh(id);
      const pops = fresh.filter((i) => !i.mine && actMsg(i)); pops.slice(0, 3).forEach((i, n) => setTimeout(() => toast(actMsg(i).t), n * 3000)); if (pops.length > 3) setTimeout(() => toast(`…and ${pops.length - 3} more updates from the team`), 9000);
    }
    feedPaint();
  };
  box.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-fe]'); if (!b || !FEED) return;
    if (b.dataset.fe === 'live') { FEED.off = 0; feedPaint(); return; }
    const total = FEED.items.filter((i) => actMsg(i)).length;
    if (FEED.off + FPAGE < total) { FEED.off += FPAGE; feedPaint(); return; }
    if (!FEED.more || FEED.busy) return; FEED.busy = true; feedPaint();
    const { data } = await sb.rpc('prod_feed', { p_event: id, p_before: FEED.items[0]?.t || 0, p_limit: 30 }); FEED.busy = false;
    if (data?.ok) { add(data.items); FEED.more = data.more; FEED.off += FPAGE; } feedPaint();
  });
  await poll(); LIVE.t.push(setInterval(poll, 15000)); return poll;
}

async function achInit(id, k) {
  const box = $('#achBox'); if (!box) return; let D = null, all = false;
  const paint = () => {
    if (!D) return; const list = D.list || [], me = D.me || [];
    const head = `<div class="xh"><b>🏆 Achievements</b><span class="muted" style="font-weight:800;font-size:13px">Team total ${esc(fmtH(D.totalHours))}</span></div>`;
    if (!list.length) { box.innerHTML = head + '<p class="muted" style="margin:6px 0 0;font-weight:700">Nobody has logged time yet. The first Start button makes history.</p>'; return; }
    const max = Math.max(0.1, ...list.map((r) => +r.hours || 0)), medals = ['🥇', '🥈', '🥉'], mi = list.findIndex((r) => me.includes(r.id)), mine = mi >= 0 ? list[mi] : null;
    const rows = list.slice(0, all ? list.length : 8).map((r, i) => `<div class="arow${me.includes(r.id) ? ' me' : ''}"><span class="ach-r">${medals[i] || i + 1}</span><span class="ach-n">${esc(r.name)}</span><span class="ach-b"><i style="width:${Math.max(3, Math.round((+r.hours || 0) / max * 100))}%"></i></span><span class="ach-v">${esc(fmtH(r.hours))}</span></div>`).join('');
    const subs = list.filter((r) => r.submitted > 0 || r.final).sort((a, b) => (b.approved - a.approved) || (b.submitted - a.submitted));
    const subRows = subs.map((r) => `<div class="asub"><span class="ach-n">${esc(r.name)}</span>${r.approved ? `<span class="chip ok">🏆 ${r.approved} approved</span>` : ''}${r.submitted - r.approved > 0 ? `<span class="chip br">📤 ${r.submitted - r.approved} in QA</span>` : ''}${r.final ? '<span class="chip">📦 Final in</span>' : ''}</div>`).join('');
    box.innerHTML = head + (mine ? `<p class="ame">You: <b>${esc(fmtH(mine.hours))}</b> logged · #${mi + 1} of ${list.length}${mi ? '. Keep your timer honest and the bar will follow.' : '. Top of the board!'}</p>` : '') +
      `<div class="asec">Hours dedicated</div>${rows}${HOMES[id]?.cap === 'student' ? '<button class="btn sm ghost" data-hrs="1" style="margin:8px 0 0 8px" title="Timer ran while you were away? Lower your time to what you really worked.">⏱ Correct my hours</button>' : ''}${list.length > 8 ? `<button class="btn sm ghost" data-ach="more" style="margin-top:8px">${all ? 'Show top 8' : 'Show everyone (' + list.length + ')'}</button>` : ''}` +
      `<div class="asec">Submissions</div>${subRows || '<p class="muted" style="margin:0;font-weight:700">No submissions yet. The first one gets the confetti.</p>'}` +
      (D.finalApplies ? `<p style="font-size:13px;margin:10px 0 0"><b>Final submissions:</b> ${list.filter((r) => r.final).length} of ${list.length} in</p>` : '');
  };
  box.addEventListener('click', (e) => { if (e.target.closest('[data-ach]')) { all = !all; paint(); } if (e.target.closest('[data-hrs]')) hoursModal(id); });
  const load = async () => { if (document.hidden && D) return; const { data } = await sb.rpc('prod_leaderboard', { p_event: id }); if (data?.ok && CUR_EV === id) { D = data; paint(); } };
  box.innerHTML = '<div class="xh"><b>🏆 Achievements</b></div><p class="muted" style="margin:6px 0 0">Loading…</p>'; await load(); LIVE.t.push(setInterval(load, 60000));
}

async function libInit(id, k) {
  const box = $('#libBox'); if (!box) return; let L = null;
  const paint = () => {
    const list = L.list || []; const c = $('#libCount'); if (c) c.textContent = list.length ? list.length : '';
    box.innerHTML = list.length ? list.map((x, i) => `<div class="lcard pop" style="animation-delay:${Math.min(i, 8) * 30}ms"><div class="lth" style="${x.th ? `background-image:url('${esc(x.th)}')` : ''}">${x.th ? '' : '🎨'}</div>
        <div class="ln" title="${esc(nice(x.name, x.id))}">${esc(nice(x.name, x.id))}</div><div class="lby">by ${esc((x.by || []).join(', ') || 'the team')}</div>
        <div class="lmeta">${esc(x.category || '')}${x.at ? ' · ' + esc(new Date(x.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })) : ''}</div>
        <div class="lact">${x.file ? `<button class="btn sm ghost" data-lv="${esc(x.file)}" data-nm="${esc(nice(x.name, x.id))}">Preview</button><button class="btn sm ghost" data-ld="${esc(x.file)}" title="Download the latest upload">⬇ Latest upload</button>` : '<span class="muted" style="font-size:12px">no file</span>'}${x.ref ? `<button class="btn sm ghost" data-lr="${esc(x.ref)}" data-nm="${esc(x.id + '_' + nice(x.name, x.id).replace(/\s+/g, '_') + '_reference')}" title="Download the reference sheet">⬇ Reference</button>` : ''}<button class="btn sm ghost" data-lc="${esc(x.id)}" aria-label="Comments">💬 ${x.comments || 0}</button></div></div>`).join('')
      : '<div class="card" style="text-align:center;padding:22px;grid-column:1/-1"><p class="muted" style="margin:0;font-weight:700">Nothing approved yet. The first asset that passes QA lands here, with its maker’s name on it. 🏆</p></div>';
  };
  const load = async () => { const { data } = await sb.rpc('prod_library', { p_event: id }); if (data?.ok && CUR_EV === id) { L = data; paint(); } };
  box.addEventListener('click', async (e) => {
    const v = e.target.closest('[data-lv]'), d = e.target.closest('[data-ld]'), c = e.target.closest('[data-lc]'), lr = e.target.closest('[data-lr]');
    if (lr) { saveUrl(lr.dataset.lr, lr.dataset.nm); return; }
    if (v) { preview(v.dataset.lv, v.dataset.nm); return; }
    if (d) { openFile(d.dataset.ld, `https://drive.google.com/uc?export=download&id=${encodeURIComponent(d.dataset.ld)}`); return; }
    if (c) {
      const x = L.list.find((y) => y.id === c.dataset.lc); const draw = (list) => { const h = $('#lcList'); if (!h) return; h.innerHTML = list.length ? list.map((m) => `<div class="lci${m.mine ? ' mine' : ''}"><div class="lcw"><b>${m.mine ? 'You' : esc(m.name || '')}</b>${m.staff ? '<span class="chip">staff</span>' : ''}<span class="muted">${esc(dayTime(m.t))}</span>${(m.mine || L.admin) ? `<i data-cd="${esc(m.id)}" role="button" aria-label="Delete comment">✕</i>` : ''}</div><div>${esc(m.text)}</div></div>`).join('') : '<p class="muted" style="margin:0;font-weight:700">No comments yet. Be the first.</p>'; h.scrollTop = h.scrollHeight; };
      let cur = []; const o = modal(`<div class="row" style="margin-bottom:6px"><b style="flex:1;word-break:break-word">💬 ${esc(nice(x.name, x.id))}</b><button class="btn sm" data-x>Close</button></div><p class="muted" style="font-size:13px;margin:0 0 8px">by ${esc((x.by || []).join(', ') || 'the team')}. Spotted something, or want to cheer? Say it kindly and specifically.</p>
        <div id="lcList" class="lcl"><p class="muted" style="margin:0">Loading…</p></div>${L.can_comment ? '<div class="row" style="gap:8px;margin-top:10px"><input id="lcIn" maxlength="500" placeholder="Write a comment…" aria-label="Comment" style="flex:1"><button class="btn sm" id="lcGo">Post</button></div>' : ''}<div id="lcWarn" class="muted" style="font-size:12px;margin-top:6px"></div>`);
      const r = await sb.rpc('prod_lib_comments', { p_event: id, p_asset: x.id }); cur = r.data?.list || []; draw(cur);
      const post = async () => { const inp = $('#lcIn', o); const t = inp.value.trim(); if (!t) return; inp.value = ''; const { data } = await sb.rpc('prod_lib_comment_add', { p_event: id, p_asset: x.id, p_text: t }); if (data?.ok) { cur.push(data.comment); x.comments = (x.comments || 0) + 1; draw(cur); paint(); } else $('#lcWarn', o).textContent = data?.error || 'Could not post.'; };
      $('#lcGo', o)?.addEventListener('click', post); $('#lcIn', o)?.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); post(); } });
      o.addEventListener('click', async (ev) => { const dl = ev.target.closest('[data-cd]'); if (!dl || !confirm('Delete this comment?')) return; await sb.rpc('prod_lib_comment_delete', { p_id: dl.dataset.cd }); cur = cur.filter((m) => m.id !== dl.dataset.cd); x.comments = Math.max(0, (x.comments || 1) - 1); draw(cur); paint(); });
    }
  });
  box.innerHTML = '<div class="muted" style="font-weight:700;padding:6px">Loading the library…</div>'; await load(); LIVE.t.push(setInterval(load, 90000));
}

async function rosterInit(id) {
  const box = $('#rosterBox'); if (!box) return; const list = await getRoster(id); if (CUR_EV !== id) return; if (!list) { box.remove(); return; } const adm = HOMES[id]?.cap === 'admin';
  const ago = (ms) => { if (!ms) return '—'; const m = Math.round((Date.now() - ms) / 60000); return m < 2 ? 'now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
  box.innerHTML = `<details class="card roster"><summary><b>Class roster</b> <span class="muted">(${list.length} students)</span></summary><div class="tblw"><table class="tbl"><thead><tr><th>Student</th><th>Assets</th><th>Instructions read</th><th>Last seen</th><th>E-mails sent</th>${adm ? '<th>Send</th>' : ''}</tr></thead><tbody>${list.map((r) => `<tr><td><b>${esc(r.name)}</b><div class="muted" style="font-size:12px">${esc(r.email)}</div></td>
    <td>${r.assets.length ? `<b>${r.assets.length}</b> · ${r.assets.slice(0, 6).map((a) => `<span class="chip" title="${esc(a.status)}">${esc(a.id)}</span>`).join(' ')}${r.assets.length > 6 ? ' +' + (r.assets.length - 6) : ''}` : '<span class="muted">none yet</span>'}</td>
    <td>${r.ack ? '✓' : '<span class="muted">—</span>'}</td><td>${esc(ago(r.seen))}</td><td class="muted" style="font-size:12px">Remind ${r.mails.Reminder} · Motivate ${r.mails.Motivation} · Congrats ${r.mails.Congratulations}</td>${adm ? `<td class="nb"><button class="btn sm ghost" data-ng="Reminder" data-em="${esc(r.email)}">Remind</button><button class="btn sm ghost" data-ng="Motivation" data-em="${esc(r.email)}">Motivate</button><button class="btn sm ghost" data-ng="Congratulations" data-em="${esc(r.email)}">Congrats</button></td>` : ''}</tr>`).join('')}</tbody></table></div></details>`;
  box.onclick = (e) => { const b = e.target.closest('[data-ng]'); if (b) nudgeModal(id, list.find((z) => z.email === b.dataset.em), b.dataset.ng); };
}

/* ---------- assets: staff manager, student board, e-mails, hour corrections ---------- */
const ROS = {};
async function getRoster(id) { if (!(id in ROS)) { const { data } = await sb.rpc('prod_roster', { p_event: id }); ROS[id] = data?.ok ? data.list : null; } return ROS[id]; }
const dueTxt = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) : '');
const stageOf = (x) => (x.approved ? ['ok', 'Approved'] : !x.holders.length ? ['', 'Open'] : x.holders.some((h) => h.status === 'Submitted') ? ['br', 'In review'] : x.holders.some((h) => h.status === 'Send Back') ? ['warn', 'Sent back'] : x.holders.some((h) => h.status === 'In Progress') ? ['br', 'In progress'] : ['', 'Assigned']);
async function mailAfter(ev, kind, body) {
  if ((kind === 'assign' || kind === 'deadline') && kindOf((ME.events || []).find((x) => x.id === ev) || {}) === 'lz') { toast('Saved. The student gets the e-mail within 5 minutes.'); return; }   // Level Zero: the database queue sends these
  try { const r = await bridge('mail', { event: ev, kind, ...body }); toast(r.off ? 'Saved. E-mails are switched off for this production.' : r.mailed ? `E-mail sent (${r.mailed}).` : 'Saved. No e-mail needed.'); }
  catch (e) { toast('Saved. The e-mail did not go: ' + (e.message || 'helper not reachable')); }
}
const rpcDo = async (fn, args) => { const { data, error } = await sb.rpc(fn, args); if (error || !data?.ok) { toast(data?.error || 'That did not work. Please try again.'); return null; } return data; };

async function amInit(id, k, staff) {
  const box = $('#amBox'); if (!box) return;
  let A = null, ST = null; const f = { q: '', st: 'all', sel: new Set() };
  const admin = () => A?.cap === 'admin';
  const people = async () => (await getRoster(id)) || [];
  const load = async () => { const { data } = await sb.rpc('prod_assets', { p_event: id }); if (data?.ok && CUR_EV === id) { A = data; paint(); } };
  const matches = (x) => { const [, lb] = stageOf(x); const q = f.q.toLowerCase(); return (!q || (x.id + ' ' + nice(x.name, x.id) + ' ' + x.category + ' ' + x.holders.map((h) => h.name).join(' ')).toLowerCase().includes(q)) && (f.st === 'all' || (f.st === 'open' && lb === 'Open') || (f.st === 'work' && ['In progress', 'Assigned', 'Sent back'].includes(lb)) || (f.st === 'review' && lb === 'In review') || (f.st === 'done' && lb === 'Approved')); };
  const rowHtml = (x) => {
    const [cl, lb] = stageOf(x), ad = admin(), int = x.interest;
    const holders = x.holders.map((h) => `<button class="hchip" ${ad ? `data-hold="${esc(h.aid)}"` : 'disabled'} title="${ad ? 'Manage' : ''}">${h.collab ? '🤝 ' : ''}${esc(h.mine ? 'You' : h.name)}${h.stages ? ` <i>${h.stages.length} step${h.stages.length > 1 ? 's' : ''}</i>` : ''}</button>`).join('');
    const nInt = Array.isArray(int) ? int.length : 0;
    return `<div class="arowc${f.sel.has(x.id) ? ' sel' : ''}" data-id="${esc(x.id)}">
      ${ad && !x.holders.length ? `<label class="selb"><input type="checkbox" data-sel="${esc(x.id)}" ${f.sel.has(x.id) ? 'checked' : ''} aria-label="Select ${esc(x.id)}"></label>` : ''}
      <div class="athumb" style="${x.th ? `background-image:url('${esc(x.th)}')` : ''}">${x.th ? '' : esc(x.id)}</div>
      <div class="ainfo"><div class="at1"><b>${esc(x.id)}</b> · ${esc(nice(x.name, x.id))}</div>
        <div class="at2"><span class="chip ${cl}">${lb}</span>${x.due ? `<span class="chip">📅 ${esc(dueTxt(x.due))}</span>` : ''}${x.ref ? `<button class="chip lnk" data-dlref="${esc(x.ref)}" data-nm="${esc(x.id + '_' + nice(x.name, x.id).replace(/\s+/g, '_') + '_reference')}" title="Download the reference sheet">⬇ Reference</button>` : ''}${x.file ? `<button class="chip lnk" data-dlf="${esc(x.file)}" title="${esc(x.fname || 'Latest upload')}">⬇ Latest upload</button><button class="chip lnk" data-pvf="${esc(x.file)}" data-nm="${esc(nice(x.name, x.id))}">👁 Preview</button>` : ''}${nInt ? `<button class="chip lnk" data-int="${esc(x.id)}">💡 ${nInt} interested</button>` : ''}${holders}</div></div>
      ${ad ? `<div class="aact"><button class="btn sm" data-asg="${esc(x.id)}">${x.holders.length ? 'Assign more' : 'Assign'}</button><button class="btn sm ghost" data-dl="${esc(x.id)}" title="Deadline" aria-label="Deadline">📅</button><button class="btn sm ghost" data-col="${esc(x.id)}" title="Add a collaborator" aria-label="Collaborator">🤝</button><button class="btn sm ghost" data-ref="${esc(x.id)}" title="Replace reference sheet" aria-label="Reference sheet">📎</button><button class="btn sm ghost" data-arc="${esc(x.id)}" title="Archive" aria-label="Archive">🗄</button></div>` : ''}</div>`;
  };
  const paint = () => {
    if (!A) return; const ad = admin(), list = A.list, vis = list.filter(matches), cats = [...new Set(vis.map((x) => x.category))];
    const cnt = (st) => list.filter((x) => { const lb = stageOf(x)[1]; return st === 'all' || (st === 'open' && lb === 'Open') || (st === 'work' && ['In progress', 'Assigned', 'Sent back'].includes(lb)) || (st === 'review' && lb === 'In review') || (st === 'done' && lb === 'Approved'); }).length;
    const chips = [['all', 'All'], ['open', 'Open'], ['work', 'In progress'], ['review', 'In review'], ['done', 'Approved']].map(([v, l]) => `<button class="fchip${f.st === v ? ' on' : ''}" data-fs="${v}">${l} <b>${cnt(v)}</b></button>`).join('');
    const sc = $('#amSearch')?.value; const focus = document.activeElement?.id === 'amSearch';
    $('#amList').innerHTML = vis.length ? cats.map((c) => `<div class="acat"><h4>${is2d() ? em2d(c) : ''}${esc(c)} <span class="muted">${vis.filter((x) => x.category === c).length}</span></h4><div class="agrid">${vis.filter((x) => x.category === c).map(rowHtml).join('')}</div></div>`).join('') : '<div class="card" style="text-align:center;padding:20px"><p class="muted" style="margin:0;font-weight:700">Nothing matches. Try another filter.</p></div>';
    $('#amChips').innerHTML = chips;
    const bar = $('#amBulk'); bar.hidden = !(ad && f.sel.size);
    if (ad && f.sel.size) bar.querySelector('b').textContent = f.sel.size + ' selected';
  };
  const bulkOpts = async () => (await people()).map((p) => `<option value="${esc(p.email)}">${esc(p.name)}</option>`).join('');
  box.innerHTML = `<div class="amtools"><input id="amSearch" placeholder="Search assets or people…" aria-label="Search assets"><div class="fchips" id="amChips"></div></div>
    <div class="bulkbar" id="amBulk" hidden><b></b><select id="amBulkWho" aria-label="Student"></select><button class="btn sm" id="amBulkGo">Assign selected</button><button class="btn sm ghost" id="amBulkClr">Clear</button></div>
    <div id="amList"><div class="muted" style="font-weight:700;padding:8px">Loading assets…</div></div>
    <details class="card roster" id="amArch" style="margin-top:14px" hidden><summary><b>Archived assets</b> <span class="muted" id="amArchN"></span></summary><div id="amArchList" style="margin-top:10px"></div></details>`;
  $('#amSearch').addEventListener('input', (e) => { f.q = e.target.value; paint(); $('#amSearch').focus(); });
  $('#amChips').addEventListener('click', (e) => { const b = e.target.closest('[data-fs]'); if (b) { f.st = b.dataset.fs; paint(); } });
  $('#amClr, #amBulkClr', box); $('#amBulkClr').addEventListener('click', () => { f.sel.clear(); paint(); });
  $('#amBulkGo').addEventListener('click', async () => { const who = $('#amBulkWho').value; if (!who || !f.sel.size) return; if (!confirm(`Give ${f.sel.size} asset(s) to this student? (No e-mail is sent for bulk assignment.)`)) return;
    const r = await rpcDo('prod_bulk_assign', { p_event: id, p_email: who, p_assets: [...f.sel] }); if (r) { toast(`${r.assigned.length} assigned to ${r.student}${r.skipped.length ? `, ${r.skipped.length} skipped (already held)` : ''}.`); f.sel.clear(); await load(); } });

  const holdModal = (x, h) => {
    const steps = h.stages || x.ord;
    modal(`<div class="row" style="margin-bottom:8px"><b style="flex:1">${esc(h.name)} on ${esc(nice(x.name, x.id))}</b><button class="btn sm" data-x>Close</button></div>
      <p class="muted" style="margin:0 0 10px;font-size:13px">${h.collab ? 'Collaborator. ' : ''}Time already logged and steps already finished are kept. Released steps go back to the open list.</p>
      <div style="display:grid;gap:6px">${steps.map((s) => `<div class="hrow"><span style="flex:1"><b>${esc(s)}</b> <span class="muted">${esc(x.sp?.[s] === 'done' ? '· done' : x.sp?.[s] === 'in_progress' ? '· in progress' : '')}</span></span><button class="btn sm ghost" data-rs="${esc(s)}">Release step</button></div>`).join('')}</div>
      <div class="row" style="margin-top:14px;gap:8px">${h.collab ? `<button class="btn sm" data-rc>Remove collaborator</button>` : `<button class="btn sm" data-ra>Release everything from ${esc(h.name.split(' ')[0])}</button>`}</div>`, (o, close) => {
      o.addEventListener('click', async (e) => {
        const rs = e.target.closest('[data-rs]'), ra = e.target.closest('[data-ra]'), rc = e.target.closest('[data-rc]');
        if (rs && confirm(`Take "${rs.dataset.rs}" back from ${h.name}?`)) { const r = await rpcDo('prod_unassign_stage', { p_assignment: h.aid, p_stage: rs.dataset.rs }); if (r) { close(); toast('Step released.'); load(); } }
        if (ra && confirm(`Take ALL of this asset back from ${h.name}? Their logged time stays on record.`)) { const r = await rpcDo('prod_unassign', { p_assignment: h.aid }); if (r) { close(); toast('Released.'); load(); } }
        if (rc && confirm(`Remove ${h.name} as collaborator?`)) { const r = await rpcDo('prod_remove_collab', { p_assignment: h.aid }); if (r) { close(); toast('Collaborator removed.'); load(); } }
      });
    });
  };
  const assignModal = async (x) => {
    const claimed = {}; x.holders.forEach((h) => (h.stages || x.ord).forEach((s) => { if (!h.collab) claimed[s] = h.name; }));
    const ppl = await people();
    modal(`<div class="row" style="margin-bottom:8px"><b style="flex:1">Assign ${esc(nice(x.name, x.id))}</b><button class="btn sm" data-x>Close</button></div>
      <label class="muted" style="font-weight:800;font-size:12px">STUDENT</label><select id="asWho" style="width:100%;margin:4px 0 12px"><option value="">Choose a student…</option>${ppl.map((p) => `<option value="${esc(p.email)}">${esc(p.name)}${p.assets.length ? ` (${p.assets.length} assets)` : ''}</option>`).join('')}</select>
      <label class="muted" style="font-weight:800;font-size:12px">STEPS (leave all unticked to give the whole asset${x.holders.length ? ', or everything still open' : ''})</label>
      <div style="display:grid;gap:4px;margin:6px 0 14px">${x.ord.map((s) => { const held = claimed[s], dn = x.sp?.[s] === 'done'; return `<label class="stk2"><input type="checkbox" value="${esc(s)}" ${held || dn ? 'disabled' : ''} ${dn ? 'checked' : ''}> ${esc(s)}${dn ? ' <span class="muted">· done</span>' : held ? ` <span class="muted">· with ${esc(held)}</span>` : ''}</label>`; }).join('')}</div>
      <button class="btn" id="asGo">Assign</button>`, (o, close) => {
      $('#asGo', o).addEventListener('click', async () => {
        const who = $('#asWho', o).value; if (!who) { toast('Choose a student first.'); return; }
        const st = $$('input[type=checkbox]:checked:not(:disabled)', o).map((c) => c.value); $('#asGo', o).disabled = true;
        const r = await rpcDo('prod_assign', { p_event: id, p_asset: x.id, p_email: who, p_stages: st }); $('#asGo', o).disabled = false;
        if (r) { close(); toast(`Assigned to ${r.student}. Sending e-mail…`); load(); mailAfter(id, 'assign', { asset: x.id, email: who }); }
      });
    });
  };
  const dlModal = (x) => modal(`<div class="row" style="margin-bottom:8px"><b style="flex:1">Deadline · ${esc(nice(x.name, x.id))}</b><button class="btn sm" data-x>Close</button></div>
      <p class="muted" style="margin:0 0 10px;font-size:13px">Applies to the asset and everyone on it. They get an e-mail.${x.due ? ' Current: ' + esc(dueTxt(x.due)) + '.' : ''}</p>
      <input type="date" id="dlDate" min="${new Date().toISOString().slice(0, 10)}" style="width:100%;margin-bottom:8px"><input id="dlNote" maxlength="300" placeholder="Optional note for the students" style="width:100%;margin-bottom:12px">
      <div class="row" style="gap:8px"><button class="btn" id="dlGo">Set deadline</button>${x.due ? '<button class="btn ghost" id="dlClr">Remove deadline</button>' : ''}</div>`, (o, close) => {
    const go = async (d) => { const r = await rpcDo('prod_set_deadline', { p_event: id, p_asset: x.id, p_date: d }); if (r) { close(); toast(d ? 'Deadline set.' : 'Deadline removed.'); load(); if (r.holders) mailAfter(id, 'deadline', { asset: x.id, note: $('#dlNote', o).value }); } };
    $('#dlGo', o).addEventListener('click', () => { const d = $('#dlDate', o).value; if (!d) { toast('Pick a date first.'); return; } go(d); }); $('#dlClr', o)?.addEventListener('click', () => go(''));
  });
  const colModal = async (x) => {
    const ppl = (await people()).filter((p) => !x.holders.some((h) => h.email === p.email));
    modal(`<div class="row" style="margin-bottom:8px"><b style="flex:1">Add a collaborator · ${esc(nice(x.name, x.id))}</b><button class="btn sm" data-x>Close</button></div>
      <p class="muted" style="margin:0 0 10px;font-size:13px">The asset shows on both students' pages and is submitted once for everyone.</p>
      <select id="coWho" style="width:100%;margin-bottom:12px"><option value="">Choose a student…</option>${ppl.map((p) => `<option value="${esc(p.email)}">${esc(p.name)}</option>`).join('')}</select><button class="btn" id="coGo">Add collaborator</button>`, (o, close) => {
      $('#coGo', o).addEventListener('click', async () => { const who = $('#coWho', o).value; if (!who) { toast('Choose a student first.'); return; } const r = await rpcDo('prod_add_collab', { p_event: id, p_asset: x.id, p_email: who }); if (r) { close(); toast(`${r.student} added. Sending e-mail…`); load(); mailAfter(id, 'assign', { asset: x.id, email: who }); } });
    });
  };
  const refModal = (x) => modal(`<div class="row" style="margin-bottom:8px"><b style="flex:1">New reference sheet · ${esc(nice(x.name, x.id))}</b><button class="btn sm" data-x>Close</button></div>
      <p class="muted" style="margin:0 0 10px;font-size:13px">Students download the new one from their asset card. Everyone on the asset gets an e-mail and a chat note. Image or PDF, up to 25 MB.</p>
      <input type="file" id="rfFile" accept="image/*,.pdf" style="width:100%;margin-bottom:8px"><input id="rfNote" maxlength="300" placeholder="Optional note" style="width:100%;margin-bottom:12px"><button class="btn" id="rfGo">Replace reference sheet</button>`, (o, close) => {
    $('#rfGo', o).addEventListener('click', async () => {
      const fl = $('#rfFile', o).files[0]; if (PREVIEW) { toast('Preview only. Nothing is saved.'); return; } if (!fl) { toast('Choose a file first.'); return; } if (fl.size > 25 * 1024 * 1024) { toast('That file is over 25 MB. Please shrink it.'); return; }
      const ext = (/\.([A-Za-z0-9]{1,5})$/.exec(fl.name) || [, 'png'])[1].toLowerCase(), key = `REF-${x.id}-${Date.now().toString(36)}.${ext}`; const b = $('#rfGo', o); b.disabled = true; b.textContent = 'Uploading…';
      const { error } = await sb.storage.from('portal-media').upload('f/' + key, fl, { contentType: fl.type || 'application/octet-stream' });
      if (error) { toast('Upload failed. Please try again.'); b.disabled = false; b.textContent = 'Replace reference sheet'; return; }
      const r = await rpcDo('prod_replace_reference', { p_event: id, p_asset: x.id, p_key: key, p_note: $('#rfNote', o).value }); if (!r) { b.disabled = false; b.textContent = 'Replace reference sheet'; return; }
      close(); toast('Reference sheet replaced. Sending e-mail…'); load(); if (x.holders.length) mailAfter(id, 'refsheet', { asset: x.id, note: $('#rfNote', o)?.value || '' });
    });
  });
  const arcAsk = async (x) => {
    const why = prompt(`Archive ${nice(x.name, x.id)}?\nIt leaves everyone's list, timers stop, logged time is kept. You can restore it later.\n\nReason (optional):`); if (why === null) return;
    const mails = x.holders.map((h) => h.email).filter(Boolean); const r = await rpcDo('prod_archive', { p_event: id, p_asset: x.id, p_reason: why }); if (!r) return;
    toast('Archived.'); load(); loadArch(); if (mails.length) mailAfter(id, 'archive', { asset: x.id, assets: mails, note: why });
  };
  const loadArch = async () => { const r = await rpcDo('prod_archived', { p_event: id }); if (!r) return; $('#amArch').hidden = !r.list.length; $('#amArchN').textContent = `(${r.list.length})`; $('#amArchList').innerHTML = r.list.map((a) => `<div class="hrow"><span style="flex:1"><b>${esc(a.id)}</b> · ${esc(nice(a.name, a.id))} <span class="muted">${esc(a.category)}</span></span><button class="btn sm ghost" data-rs2="${esc(a.id)}">Restore</button></div>`).join(''); };
  $('#amArchList').addEventListener('click', async (e) => { const b = e.target.closest('[data-rs2]'); if (!b) return; const r = await rpcDo('prod_restore', { p_event: id, p_asset: b.dataset.rs2 }); if (r) { toast('Restored as an open asset.'); load(); loadArch(); } });
  box.addEventListener('click', (e) => {
    const g = (a) => e.target.closest(`[${a}]`), find = (aid) => A.list.find((y) => y.id === aid);
    const dr = g('data-dlref'); if (dr) { saveUrl(dr.dataset.dlref, dr.dataset.nm); return; }
    const df = g('data-dlf'); if (df) { openFile(df.dataset.dlf, `https://drive.google.com/uc?export=download&id=${encodeURIComponent(df.dataset.dlf)}`); return; }
    const pf = g('data-pvf'); if (pf) { preview(pf.dataset.pvf, pf.dataset.nm); return; }
    const h = g('data-hold'); if (h) { const x = find(h.closest('.arowc').dataset.id), hd = x.holders.find((q) => q.aid === h.dataset.hold); holdModal(x, hd); return; }
    const sel = g('data-sel'); if (sel) { sel.checked ? f.sel.add(sel.dataset.sel) : f.sel.delete(sel.dataset.sel); paint(); return; }
    const a = g('data-asg'); if (a) { assignModal(find(a.dataset.asg)); return; }
    const d = g('data-dl'); if (d) { dlModal(find(d.dataset.dl)); return; }
    const c = g('data-col'); if (c) { colModal(find(c.dataset.col)); return; }
    const r = g('data-ref'); if (r) { refModal(find(r.dataset.ref)); return; }
    const ar = g('data-arc'); if (ar) { arcAsk(find(ar.dataset.arc)); return; }
    const it = g('data-int'); if (it) { const x = find(it.dataset.int); modal(`<div class="row" style="margin-bottom:8px"><b style="flex:1">💡 Interested in ${esc(nice(x.name, x.id))}</b><button class="btn sm" data-x>Close</button></div><div style="display:grid;gap:8px">${x.interest.map((i) => `<div class="lci"><b>${esc(i.name)}</b>${i.collab ? ' <span class="chip">open to sharing</span>' : ''}<div class="muted" style="font-size:13px">${i.skills.length ? esc(i.skills.join(', ')) : 'any step'}</div></div>`).join('')}</div>`); }
  });
  await load(); if (admin()) { $('#amBulkWho').innerHTML = '<option value="">Assign to…</option>' + (await bulkOpts()); loadArch(); } LIVE.t.push(setInterval(() => { if (!document.hidden && !document.querySelector('.mdl')) load(); }, 60000));
}

async function boardInit(id, k) {
  const box = $('#abBox'); if (!box) return; let A = null; const f = { q: '', all: false };
  const load = async () => { const { data } = await sb.rpc('prod_assets', { p_event: id }); if (data?.ok && CUR_EV === id) { A = data; paint(); } };
  const paint = () => {
    const q = f.q.toLowerCase(), list = A.list.filter((x) => !x.approved && (f.all || !x.holders.length) && (!q || (x.id + ' ' + nice(x.name, x.id) + ' ' + x.category).toLowerCase().includes(q)));
    const open = A.list.filter((x) => !x.approved && !x.holders.length).length;
    $('#abHead').innerHTML = `<input id="abSearch" placeholder="Search assets…" aria-label="Search assets" value="${esc(f.q)}"><div class="fchips"><button class="fchip${f.all ? '' : ' on'}" data-ab="open">Open <b>${open}</b></button><button class="fchip${f.all ? ' on' : ''}" data-ab="all">Everything</button></div>`;
    const cats = [...new Set(list.map((x) => x.category))];
    $('#abList').innerHTML = list.length ? cats.map((c) => `<div class="acat"><h4>${is2d() ? em2d(c) : ''}${esc(c)} <span class="muted">${list.filter((x) => x.category === c).length}</span></h4><div class="agrid">${list.filter((x) => x.category === c).map((x) => { const [cl, lb] = stageOf(x), mine = x.interest && x.interest.skills; return `<div class="arowc" data-id="${esc(x.id)}"><div class="athumb" style="${x.th ? `background-image:url('${esc(x.th)}')` : ''}">${x.th ? '' : esc(x.id)}</div><div class="ainfo"><div class="at1"><b>${esc(x.id)}</b> · ${esc(nice(x.name, x.id))}</div><div class="at2"><span class="chip ${cl}">${lb}</span>${x.holders.map((h) => `<span class="chip">${h.collab ? '🤝 ' : ''}${esc(h.mine ? 'You' : h.name)}</span>`).join('')}${x.due ? `<span class="chip">📅 ${esc(dueTxt(x.due))}</span>` : ''}</div></div>${!x.holders.length ? `<div class="aact"><button class="btn sm${mine ? ' ghost' : ''}" data-int="${esc(x.id)}">${mine ? '💡 Interested ✓' : '💡 I’m interested'}</button></div>` : ''}</div>`; }).join('')}</div></div>`).join('') : '<div class="card" style="text-align:center;padding:20px"><p class="muted" style="margin:0;font-weight:700">Nothing open right now. New assets show up here the moment they are added.</p></div>';
  };
  box.innerHTML = '<div id="abHead" class="amtools"></div><div id="abList"><div class="muted" style="font-weight:700;padding:8px">Loading…</div></div>';
  box.addEventListener('input', (e) => { if (e.target.id === 'abSearch') { f.q = e.target.value; const pos = e.target.selectionStart; paint(); const i = $('#abSearch'); i.focus(); i.setSelectionRange(pos, pos); } });
  box.addEventListener('click', (e) => {
    const t = e.target.closest('[data-ab]'); if (t) { f.all = t.dataset.ab === 'all'; paint(); return; }
    const b = e.target.closest('[data-int]'); if (!b) return; const x = A.list.find((y) => y.id === b.dataset.int), opts = x.ord.filter((s) => !/approved/i.test(s)), mine = x.interest || { skills: [], collab: false };
    modal(`<div class="row" style="margin-bottom:8px"><b style="flex:1">💡 ${esc(nice(x.name, x.id))}</b><button class="btn sm" data-x>Close</button></div>
      <p class="muted" style="margin:0 0 10px;font-size:13px">Tell the Academic Head which steps you would like. It is a signal, not a booking.</p>
      <div style="display:grid;gap:4px;margin-bottom:10px">${opts.map((s) => `<label class="stk2"><input type="checkbox" value="${esc(s)}" ${mine.skills.includes(s) ? 'checked' : ''}> ${esc(s)}</label>`).join('')}</div>
      <label class="stk2" style="margin-bottom:14px"><input type="checkbox" id="inCol" ${mine.collab ? 'checked' : ''}> I am happy to share this asset with another student</label>
      <div class="row" style="gap:8px"><button class="btn" id="inGo">Save</button>${x.interest ? '<button class="btn ghost" id="inClr">Remove my interest</button>' : ''}</div>`, (o, close) => {
      const save = async (sk, col) => { const r = await rpcDo('prod_interest', { p_event: id, p_asset: x.id, p_skills: sk, p_collab: col }); if (r) { close(); toast(r.cleared ? 'Interest removed.' : 'Noted. The Academic Head can see it.'); load(); } };
      $('#inGo', o).addEventListener('click', () => { const sk = $$('input[type=checkbox][value]:checked', o).map((c) => c.value), col = $('#inCol', o).checked; if (!sk.length && !col) { toast('Tick at least one step.'); return; } save(sk, col); });
      $('#inClr', o)?.addEventListener('click', () => save([], false));
    });
  });
  await load(); LIVE.t.push(setInterval(() => { if (!document.hidden && !document.querySelector('.mdl')) load(); }, 60000));
}

function nudgeModal(id, p, kind) {
  const verb = { Reminder: 'Remind', Motivation: 'Motivate', Congratulations: 'Congratulate' }[kind];
  const o = modal(`<div class="row" style="margin-bottom:8px"><b style="flex:1">${verb} ${esc(p.name)}</b><button class="btn sm" data-x>Close</button></div><p class="muted" style="margin:0 0 10px;font-size:13px" id="ngHint">Loading their work…</p><div id="ngItems" style="display:grid;gap:6px"></div>
    <input id="ngNote" maxlength="300" placeholder="Optional note to include" style="width:100%;margin:12px 0"><button class="btn" id="ngGo">Send ${verb.toLowerCase()} e-mail</button>`, (o2, close) => {
    $('#ngGo', o2).addEventListener('click', async () => {
      const ids = $$('.ngc[aria-pressed=true]', o2).map((c) => c.dataset.id); const b = $('#ngGo', o2); b.disabled = true; b.textContent = 'Sending…';
      try { const r = await bridge('mail', { event: id, kind, email: p.email, assets: ids, note: $('#ngNote', o2).value }); close(); toast(r.mailed ? `${verb} e-mail sent to ${p.name}${ids.length ? ` (${ids.length} asset${ids.length > 1 ? 's' : ''})` : ' (overall)'}.` : `${p.name} has unsubscribed from e-mails, so nothing was sent.`); const rr = ROS[id]; if (rr) { const q = rr.find((z) => z.email === p.email); if (q && r.mailed) q.mails[kind]++; rosterInit(id); } }
      catch (e) { toast(e.message || 'The e-mail did not go.'); b.disabled = false; b.textContent = `Send ${verb.toLowerCase()} e-mail`; }
    });
    o2.addEventListener('click', (e) => { const c = e.target.closest('.ngc'); if (c) c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
  });
  sb.rpc('prod_nudge_context', { p_event: id, p_email: p.email }).then(({ data }) => { const items = data?.ok ? data.items : []; $('#ngHint', o).textContent = items.length ? 'Tap the assets this e-mail should mention. Tick none and it goes out as one overall e-mail.' : 'No assets yet. It will be a general e-mail.';
    $('#ngItems', o).innerHTML = items.map((i) => `<button type="button" class="ngc" aria-pressed="false" data-id="${esc(i.assetId)}"><b>${esc(i.assetName)}</b><span class="muted">${i.stepsDone}/${i.stepsTotal} steps${i.stage ? ' · now: ' + esc(i.stage) : ''} · ${esc(i.state)}</span></button>`).join(''); });
}

/* students add time they already spent before starting the timer (marked self-reported) */
document.addEventListener('click', (e) => { if (e.target.closest('[data-logt]') && CUR_EV) logTimeModal(CUR_EV); const fx = e.target.closest('[data-fixt]'); if (fx && CUR_EV) { e.preventDefault(); e.stopPropagation(); logTimeModal(CUR_EV, fx.dataset.fixt, fx.dataset.stage); } });
async function logTimeModal(id, preA, preS) {
  const TT = preA ? '✎ Correct my time' : '＋ Log time I already spent';
  const o = modal('<div class="row" style="margin-bottom:8px"><b style="flex:1">＋ Log time I already spent</b><button class="btn sm" data-x>Close</button></div><p class="muted" style="font-size:13px;margin:0">Loading your assets…</p>');
  const { data } = await sb.rpc('prod_my_time_detail', { p_event: id }); const box = $('.mbox', o), as = data?.ok ? data.assets : [];
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10), min = new Date(Date.now() + 5.5 * 3600e3 - 45 * 864e5).toISOString().slice(0, 10);
  if (!as.length) { box.innerHTML = '<div class="row" style="margin-bottom:8px"><b style="flex:1">＋ Log time I already spent</b><button class="btn sm" data-x>Close</button></div><p class="muted" style="margin:0">Nothing is assigned to you yet. When faculty assign you an asset or a scene, you can log the time you already spent on it here.</p>'; return; }
  box.innerHTML = `<div class="row" style="margin-bottom:8px"><b style="flex:1">${TT}</b><button class="btn sm" data-x>Close</button></div>
    <p class="muted" style="font-size:13px;margin:0 0 12px">${preA ? 'Did the timer pause by itself, or did you forget to start it? Add the missing time for this step.' : 'Worked on it before you started the timer?'} Add that time here, one day at a time. It counts on the hours board and is marked <b>self-reported</b> so faculty can see it. From now on, press <b>▶ Start</b> while you work.</p>
    <div class="lgf"><label>Asset or scene<select id="lgA">${as.map((a) => `<option value="${esc(a.assetId)}">${esc(a.name)}</option>`).join('')}</select></label>
    <label>Step<select id="lgS"></select></label>
    <label>Day<input id="lgD" type="date" value="${today}" min="${min}" max="${today}"></label>
    <label>Time spent<input id="lgT" placeholder="h:mm, e.g. 2:30" inputmode="numeric"></label></div>
    <textarea id="lgN" rows="2" maxlength="200" placeholder="What did you do? (required) e.g. cleaned up the key poses" style="width:100%;margin:10px 0"></textarea>
    <button class="btn" id="lgGo">Add this time</button><p class="muted" id="lgOk" style="font-size:12.5px;margin:10px 0 0"></p>`;
  const fill = () => { const a = as.find((x) => x.assetId === $('#lgA', o).value); $('#lgS', o).innerHTML = (a?.stages || []).map((st) => `<option>${esc(st.name)}</option>`).join(''); };
  if (preA && as.some((x) => x.assetId === preA)) $('#lgA', o).value = preA; fill(); if (preS) $('#lgS', o).value = preS; $('#lgA', o).addEventListener('change', fill);
  $('#lgGo', o).addEventListener('click', async () => {
    const v = String($('#lgT', o).value || '').trim(), m = /^(\d{1,2}):(\d{1,2})$/.exec(v), mins = m ? +m[1] * 60 + +m[2] : (/^\d+(\.\d+)?$/.test(v) ? Math.round(+v * 60) : NaN);
    if (!(mins >= 5)) { toast('Type the time as h:mm, for example 2:30.'); return; }
    const r = await rpcDo('prod_log_past_time', { p_event: id, p_asset: $('#lgA', o).value, p_stage: $('#lgS', o).value, p_minutes: mins, p_day: $('#lgD', o).value, p_note: $('#lgN', o).value });
    if (r) { $('#lgOk', o).textContent = `✓ Added ${Math.floor(mins / 60)}h ${mins % 60}m on ${$('#lgS', o).value}. Add another day if you like.`; $('#lgT', o).value = ''; $('#lgN', o).value = ''; mineRefresh(id); }
  });
}
async function hoursModal(id) {
  const o = modal('<div class="row" style="margin-bottom:8px"><b style="flex:1">⏱ Correct my hours</b><button class="btn sm" data-x>Close</button></div><p class="muted" style="font-size:13px;margin:0">Loading your time…</p>');
  const { data } = await sb.rpc('prod_my_time_detail', { p_event: id }); const box = $('.mbox', o), as = data?.ok ? data.assets : [], fmt = (m) => `${Math.floor(Math.round(m) / 60)}:${String(Math.round(m) % 60).padStart(2, '0')}`;
  const parse = (v) => { v = String(v || '').trim(); let m = /^(\d+):(\d{1,2})$/.exec(v); if (m) return +m[1] * 60 + +m[2]; return /^\d+(\.\d+)?$/.test(v) ? +v : NaN; };
  box.innerHTML = `<div class="row" style="margin-bottom:8px"><b style="flex:1">⏱ Correct my hours</b><button class="btn sm" data-x>Close</button></div>
    <p class="muted" style="font-size:13px;margin:0 0 10px"><b>This is the time recorded on your steps.</b> If you stayed away with the portal open, bring the number down to what you really worked. You can only lower a time, never raise it. A running timer must be paused first.</p>
    ${as.length ? as.map((a, ai) => `<div class="hrs-a"><b>${esc(a.name)}</b> <span class="muted">${esc(a.assetId)}</span>${a.stages.map((s, si) => `<div class="hrow"><span style="flex:1">${esc(s.name)}</span><span class="muted">${fmt(s.minutes)}</span><span>→</span>${s.running ? '<span class="chip br">timer running</span>' : `<input class="hin" data-a="${esc(a.assetId)}" data-s="${esc(s.name)}" data-cur="${s.minutes}" value="${fmt(s.minutes)}" inputmode="numeric" aria-label="New time for ${esc(s.name)} (h:mm)">`}</div>`).join('')}</div>`).join('') +
      '<p class="muted" style="font-size:12px;margin:10px 0 4px">Type the new time as <b>h:mm</b> (for example 2:30). Leave a row as it is to keep it.</p><textarea id="hrWhy" rows="2" maxlength="200" placeholder="Why? (required) e.g. I left the portal open while I was away" style="width:100%;margin-bottom:10px"></textarea><button class="btn" id="hrGo">Save corrections</button>' : '<p class="muted" style="margin:0;font-weight:700">No logged time to correct yet.</p>'}`;
  $('#hrGo', o)?.addEventListener('click', async () => {
    const ch = $$('.hin', o).map((i) => ({ assetId: i.dataset.a, stage: i.dataset.s, cur: +i.dataset.cur, nm: parse(i.value) })).filter((c) => !isNaN(c.nm) && c.nm < c.cur - 0.01).map((c) => ({ assetId: c.assetId, stage: c.stage, newMinutes: c.nm }));
    if (!ch.length) { toast('Nothing lowered. You can only reduce a time.'); return; } const r = await rpcDo('prod_reduce_my_time', { p_event: id, p_changes: ch, p_reason: $('#hrWhy', o).value }); if (r) { $('.mdl')?.remove(); toast(`Done. ${r.removedMinutes} minutes removed from ${r.changed} step${r.changed > 1 ? 's' : ''}.`); mineRefresh(id); }
  });
}

/* ---------- Shots: animation, BG, layout and SFX work for each student ---------- */
const SH_ST = ['Not Started', 'In Progress', 'In Review', 'Revisions', 'Approved'];
const SH_DEPT = ['Animation', 'BG', 'Layout', 'SFX'];
const shd = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—');
const shTone = (v) => (v === 'Approved' ? 'ok' : v === 'Revisions' ? 'warn' : v === 'Not Started' ? '' : 'br');
const shDue = (s) => {
  if (s.overall === 'Completed') return '<span class="chip ok">Approved</span>';
  if (s.days_left == null) return '';
  if (s.days_left < 0) return `<span class="chip bad">${-s.days_left} d late</span>`;
  if (s.days_left === 0) return '<span class="chip warn">Due today</span>';
  return `<span class="chip${s.days_left <= 3 ? ' warn' : ''}">${s.days_left} d left</span>`;
};
const SH_OV = { Completed: ['ok', 'Approved'], Overdue: ['bad', 'Late'], 'In Progress': ['br', 'In progress'], 'Not Started': ['', 'Not started'] };
const SH_PRI = { High: 0, Medium: 1, Low: 2 };
const shNat = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true });
const SH_G = { stage: 'Stages', prog: 'Progress', sched: 'Schedule' };
const SH_GTIP = { stage: 'The work steps. Click to fold or unfold.', prog: 'Worked out by the portal: percent done, days left, overall state. Click to fold or unfold.', sched: 'Dates and priority. Click to fold or unfold.' };
const SH_SUB = { anim: { stage: 'Posing · Animation', prog: 'Progress · Left · Overall', sched: 'Assigned · Deadline · Priority' }, other: { stage: 'Status', prog: 'Progress · Left · Overall', sched: 'Assigned · Deadline · Priority' } };
const SH_DEF = {
  anim: [['code', 'Shot', 'Shot ID.'], ['th', 'Pic', 'Picture of the shot. Click it to add or change one.'], ['artist', 'Artist', 'The student working on this shot.'], ['seq', 'Scene', 'The sequence the shot belongs to, for example SQ01.'], ['desc', 'Description', 'What happens in the shot.'],
    ['posing', 'Posing', 'Key poses and blocking.', 'stage'], ['anim', 'Animation', 'The motion pass on top of the poses.', 'stage'],
    ['progress', 'Progress', 'Percent done, worked out from the stages and their weights.', 'prog'], ['left', 'Left', 'Days left to the deadline.', 'prog'], ['overall', 'Overall', 'Not started, In progress, Late or Approved.', 'prog'],
    ['assigned', 'Assigned', 'The day the shot was given to the artist.', 'sched'], ['deadline', 'Deadline', 'The day it is due.', 'sched'], ['priority', 'Priority', 'High, Medium or Low.', 'sched'],
    ['remarks', 'Remarks', 'Faculty note. It also shows in the faculty sheet.']],
  other: [['code', 'Shot', 'Shot ID.'], ['th', 'Pic', 'Picture of the shot. Click it to add or change one.'], ['dept', 'Dept', 'BG, Layout or SFX.'], ['artist', 'Artist', 'The student working on this shot.'], ['desc', 'Description', 'What the shot needs.'],
    ['status', 'Status', 'Where the work stands.', 'stage'],
    ['progress', 'Progress', 'Percent done, worked out from the status.', 'prog'], ['left', 'Left', 'Days left to the deadline.', 'prog'], ['overall', 'Overall', 'Not started, In progress, Late or Approved.', 'prog'],
    ['assigned', 'Assigned', 'The day the shot was given to the artist.', 'sched'], ['deadline', 'Deadline', 'The day it is due.', 'sched'], ['priority', 'Priority', 'High, Medium or Low.', 'sched'],
    ['remarks', 'Remarks', 'Faculty note. It also shows in the faculty sheet.']],
};
const slug = (v) => String(v || 'none').replace(/\s+/g, '');
const toneCls = (kk, v) => (kk === 'priority' ? 'pri-' : 'sts-') + slug(v);
const SH_SORTABLE = ['code', 'artist', 'deadline', 'priority', 'progress', 'left', 'overall', 'dept', 'seq'];
function saveBlob(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
const shCard = (s, can, student) => {
  const tr = s.dept === 'Animation' ? [['Posing', 'posing', s.posing], ['Animation', 'anim', s.anim]] : [['Status', 'status', s.status]];
  const dates = s.assigned || s.deadline ? `${shd(s.assigned)} → ${shd(s.deadline)}` : 'No dates yet';
  return `<div class="shc2${s.archived ? ' arch' : ''}" data-sid="${s.id}">
    <div class="sth" style="${s.th ? `background-image:url('${esc(s.th)}')` : ''}">${s.th ? '' : '🎬'}</div>
    <div class="sbd">
      <div class="sh1"><b>${esc(s.code)}</b><span class="chip">${esc(s.dept)}</span>${s.priority ? `<span class="chip ${s.priority === 'High' ? 'bad' : s.priority === 'Low' ? '' : 'warn'}">${esc(s.priority)}</span>` : ''}${s.archived ? '<span class="chip">Archived</span>' : shDue(s)}${s.ready ? `<span class="chip br" title="${esc(s.ready_note || '')}">✋ Ready</span>` : ''}</div>
      <div class="sh2" title="${esc(s.desc || '')}">${esc(s.desc || 'No description')}${s.seq ? ` <span class="muted">· ${esc(s.seq)}</span>` : ''}</div>
      <div class="sh3"><span class="muted">${esc(dates)}</span>${s.remarks ? `<span class="shrm" title="${esc(s.remarks)}">💬 ${esc(s.remarks)}</span>` : ''}</div>
      <div class="sh4">${tr.map(([l, key, v]) => can ? `<label><span>${l}</span><select class="shin ${toneCls(key, v)}" data-k="${key}" data-id="${s.id}" aria-label="${l}">${SH_ST.map((o) => `<option${o === v ? ' selected' : ''} class="${toneCls(key, o)}">${o}</option>`).join('')}</select></label>` : `<span class="chip ${shTone(v)}" title="${l}">${l}: ${esc(v)}</span>`).join('')}</div>
      <div class="shp thin" title="${s.progress}%"><i style="width:${s.progress}%"></i><em>${s.progress}%</em></div>
      ${student ? `<div class="sh5">${s.overall === 'Completed' ? '' : s.ready ? '<span class="muted" style="font-weight:700;font-size:13px">Waiting for your faculty to review</span>' : `<button class="btn sm" data-sready="${s.id}">✋ Ready for review</button>`}</div>` : ''}
    </div>${can ? `<button class="sedit" data-sedit="${s.id}" aria-label="Edit ${esc(s.code)}" title="Edit">✎</button>` : ''}</div>`;
};

async function shotsInit(id, k, staff) {
  const box = $('#shBox'); if (!box) return;
  const cap = HOMES[id]?.cap, can = cap === 'admin' || cap === 'faculty', seeAll = can || cap === 'viewer', student = cap === 'student';
  let D = null, SIG = '', syncMsg = '', picFor = 0, kt = null; const PP = {};
  const G = Object.assign({ stage: true, prog: false, sched: false }, (() => { try { return JSON.parse(lsGet('zp-shgrp') || '{}'); } catch (e) { return {}; } })());
  const f = { q: '', dept: '', late: false, who: '', arch: false, view: lsGet('zp-shview') || 'table', sort: { k: 'code', d: 1 } };
  const loadPerson = async (em) => { const { data } = await sb.rpc('prod_person', { p_event: id, p_email: em }); if (CUR_EV === id && data?.ok) { PP[em] = data; if (f.who === em) paint(); } };
  const load = async () => {
    const { data } = await sb.rpc('prod_shots_list', { p_event: id }); if (!data?.ok || CUR_EV !== id) return;
    if (cap === 'admin' && !PREVIEW) { const sy = await sb.rpc('prod_sync_status'); data.sync = sy.data?.ok ? sy.data : null; } if (CUR_EV !== id) return;
    const sig = JSON.stringify([data.rows, data.config, data.people, data.sync]); if (D && sig === SIG) return;   // nothing changed: do not repaint (keeps the table where you scrolled it)
    SIG = sig; D = data; paint(); if (f.who) loadPerson(f.who);
  };
  const busyIn = () => { const ae = document.activeElement; return document.hidden || !!document.querySelector('.mdl') || !!(ae && box.contains(ae) && /INPUT|SELECT|TEXTAREA/.test(ae.tagName)); };
  const setSync = (m) => { syncMsg = m; const e = $('#shSyncDot'); if (e) e.textContent = m; };
  const kick = () => {       // a few seconds after a save, ask the helper to update the sheets and to read back any edits made in the sheet
    if (!can || PREVIEW || !ME?.bridge) return; clearTimeout(kt); setSync('Sheet: updating…');
    kt = setTimeout(async () => { try { const r = await bridge('sync', {}); setSync(r.busy ? 'Sheet: will update in a moment' : '✓ Sheet is up to date'); if (!busyIn()) load(); } catch (e) { setSync('Sheet: will retry within 5 minutes'); } }, 2500);
  };
  const put = (row) => { const i = D.rows.findIndex((r) => r.id === row.id); if (i >= 0) D.rows[i] = row; else D.rows.push(row); paint(); if (f.who) loadPerson(f.who); kick(); };
  const putQuiet = (row) => {   // an edit made inside the table: only the changed row is refreshed, so scrolling and typing are never disturbed
    const i = D.rows.findIndex((r) => r.id === row.id); if (i >= 0) D.rows[i] = row; else { put(row); return; }
    const tr = box.querySelector(`tr[data-sid="${row.id}"]`); if (!tr || f.view !== 'table') { paint(); kick(); return; }
    const cols = visibleCols(row.dept === 'Animation' ? 'anim' : 'other'); if (tr.children.length !== cols.length + (can ? 1 : 0)) { paint(); kick(); return; }
    cols.forEach((c, n) => { const td = tr.children[n]; if (!td.contains(document.activeElement)) td.innerHTML = cell(row, c.k); });
    tr.classList.toggle('arch', !!row.archived); const sm = $('.shsum', box); if (sm) sm.innerHTML = sumHtml(); if (f.who) loadPerson(f.who); kick();
  };
  const filtered = () => D.rows.filter((r) => (f.arch || !r.archived) && (!f.dept || r.dept === f.dept) && (!f.late || r.overall === 'Overdue') && (!f.who || r.artist === f.who) && (!f.q || (r.code + ' ' + (r.artist_name || '') + ' ' + (r.desc || '') + ' ' + (r.seq || '') + ' ' + (r.remarks || '')).toLowerCase().includes(f.q.toLowerCase())));
  const sortRows = (rows) => {
    const { k: sk, d } = f.sort, v = (r) => sk === 'artist' ? (r.artist_name || '~') : sk === 'deadline' ? (r.deadline || '9999') : sk === 'priority' ? (SH_PRI[r.priority] ?? 3) : sk === 'progress' ? r.progress : sk === 'left' ? (r.days_left ?? 9999) : sk === 'overall' ? ['Overdue', 'In Progress', 'Not Started', 'Completed'].indexOf(r.overall) : sk === 'dept' ? r.dept : r.code;
    return [...rows].sort((a, b) => { const x = v(a), y = v(b); return ((typeof x === 'number' ? x - y : shNat(x, y)) * d) || shNat(a.code, b.code); });
  };
  const opts = (list, cur, blank, kk) => (blank ? '<option value="">—</option>' : '') + list.map((o) => `<option${o === cur ? ' selected' : ''}${kk ? ` class="${toneCls(kk, o)}"` : ''}>${o}</option>`).join('');
  const peopleSel = (sel) => '<option value="">Unassigned</option>' + (D.people || []).map((p) => `<option value="${esc(p.email)}"${p.email === sel ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
  const visibleCols = (kind) => { const out = [], seen = {}; SH_DEF[kind].forEach(([k, l, tip, g]) => { if (!g || G[g]) out.push({ k, l, tip, g }); else if (!seen[g]) { seen[g] = 1; out.push({ k: 'g:' + g, l: SH_G[g], tip: SH_GTIP[g], g, sum: true, sub: SH_SUB[kind][g] }); } }); return out; };
  const selTag = (s, kk, v, list, blank) => `<select class="shin ${toneCls(kk, v)}" data-id="${s.id}" data-k="${kk}" aria-label="${kk}">${opts(list, v, blank, kk)}</select>`;
  const cell = (s, c) => {
    const ed = (kk, extra = '') => `class="shin" data-id="${s.id}" data-k="${kk}" ${extra}`;
    switch (c) {
      case 'code': return `<b>${esc(s.code)}</b>${s.ready ? ' <span class="chip br" title="Student says it is ready">✋</span>' : ''}`;
      case 'th': { const st = s.th ? `style="background-image:url('${esc(s.th)}')"` : ''; return can ? `<button class="sthc" data-pic="${s.id}" ${st} title="${s.th ? 'Change the picture' : 'Add a picture'}" aria-label="Picture of ${esc(s.code)}">${s.th ? '' : '＋'}</button>` : `<span class="sthc ro" ${st}>${s.th ? '' : '🎬'}</span>`; }
      case 'dept': return esc(s.dept);
      case 'artist': return can ? `<select ${ed('artist')}>${peopleSel(s.artist)}</select>` : esc(s.artist_name || '—');
      case 'seq': return can ? `<input ${ed('seq', 'maxlength="40" style="width:64px"')} value="${esc(s.seq || '')}">` : esc(s.seq || '');
      case 'desc': return can ? `<input ${ed('desc', 'maxlength="200"')} value="${esc(s.desc || '')}" style="min-width:190px">` : esc(s.desc || '');
      case 'assigned': return can ? `<input type="date" ${ed('assigned')} value="${esc(s.assigned || '')}">` : esc(shd(s.assigned));
      case 'deadline': return can ? `<input type="date" ${ed('deadline')} value="${esc(s.deadline || '')}">` : esc(shd(s.deadline));
      case 'priority': return can ? selTag(s, 'priority', s.priority, ['High', 'Medium', 'Low'], true) : (s.priority ? `<span class="chip ${s.priority === 'High' ? 'bad' : s.priority === 'Low' ? 'ok' : 'warn'}">${esc(s.priority)}</span>` : '');
      case 'posing': case 'anim': case 'status': { const v = s[c]; return can ? selTag(s, c, v, SH_ST) : `<span class="chip ${shTone(v)}">${esc(v)}</span>`; }
      case 'progress': return `<div class="shp thin" title="${s.progress}%"><i style="width:${s.progress}%"></i><em>${s.progress}%</em></div>`;
      case 'left': return s.archived ? '<span class="chip">Archived</span>' : shDue(s);
      case 'overall': { const o = SH_OV[s.overall] || ['', s.overall]; return `<span class="chip ${o[0]}">${esc(o[1])}</span>`; }
      case 'remarks': return can ? `<input ${ed('remarks', 'maxlength="200"')} value="${esc(s.remarks || '')}" style="min-width:150px">` : esc(s.remarks || '');
      case 'g:stage': return s.dept === 'Animation' ? `<span class="chip ${shTone(s.posing)}" title="Posing: ${esc(s.posing)}">Pose · ${esc(s.posing)}</span> <span class="chip ${shTone(s.anim)}" title="Animation: ${esc(s.anim)}">Anim · ${esc(s.anim)}</span>` : `<span class="chip ${shTone(s.status)}">${esc(s.status)}</span>`;
      case 'g:prog': { const o = SH_OV[s.overall] || ['', s.overall]; return `<span class="shsm"><span class="shp thin" title="${s.progress}%"><i style="width:${s.progress}%"></i><em>${s.progress}%</em></span><span class="chip ${o[0]}">${esc(o[1])}</span>${s.archived ? '' : shDue(s)}</span>`; }
      case 'g:sched': return `<span class="muted">${esc(shd(s.assigned))} → ${esc(shd(s.deadline))}</span>${s.priority ? ` <span class="chip ${s.priority === 'High' ? 'bad' : s.priority === 'Low' ? 'ok' : 'warn'}">${esc(s.priority)}</span>` : ''}`;
    }
    return '';
  };
  const headHtml = (cols) => {
    let r1 = '', r2 = '', i = 0; const sortAttr = (c) => (SH_SORTABLE.includes(c.k) ? ` sortable" data-sort="${c.k}` : ''), arrow = (c) => (f.sort.k === c.k ? (f.sort.d > 0 ? ' ▲' : ' ▼') : '');
    while (i < cols.length) {
      const c = cols[i];
      if (!c.g) { r1 += `<th rowspan="2" class="${c.k === 'code' ? 'stk ' : ''}${sortAttr(c)}" title="${esc(c.tip)}">${c.l}${arrow(c)}</th>`; i++; }
      else if (c.sum) { r1 += `<th rowspan="2" class="gh gc g-${c.g}" data-grp="${c.g}" title="${esc(c.tip)}">▸ ${c.l}<small>${esc(c.sub)}</small></th>`; i++; }
      else { let j = i; while (j < cols.length && cols[j].g === c.g && !cols[j].sum) j++; r1 += `<th colspan="${j - i}" class="gh go g-${c.g}" data-grp="${c.g}" title="${esc(SH_GTIP[c.g])}">▾ ${SH_G[c.g]}</th>`; for (let m = i; m < j; m++) r2 += `<th class="g-${c.g}${sortAttr(cols[m])}" title="${esc(cols[m].tip)}">${cols[m].l}${arrow(cols[m])}</th>`; i = j; }
    }
    return `<tr>${r1}${can ? '<th rowspan="2"></th>' : ''}</tr>${r2 ? `<tr>${r2}</tr>` : ''}`;
  };
  const tableHtml = (rows, kind, title) => {
    if (!rows.length) return '';
    const cols = visibleCols(kind);
    return `${title ? `<h4 class="shth">${title} <span class="muted">${rows.length}</span></h4>` : ''}<div class="card tblw shtw"><table class="tbl sht"><thead>${headHtml(cols)}</thead><tbody>${sortRows(rows).map((s) => `<tr data-sid="${s.id}"${s.archived ? ' class="arch"' : ''}>${cols.map((c) => `<td class="${c.k === 'code' ? 'stk' : ''}">${cell(s, c.k)}</td>`).join('')}${can ? `<td><button class="sedit sm" data-sedit="${s.id}" aria-label="Edit ${esc(s.code)}" title="Edit, history, picture">✎</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
  };
  const legendHtml = () => { const w = D.config?.weights || { posing: 0.4, animation: 0.6 };
    return `<details class="shleg"><summary>ⓘ How to read this table</summary><div class="shlg">
      <p><b>Always visible</b> · <b>Shot</b> the shot ID · <b>Pic</b> the shot picture (click to upload) · <b>Artist</b> who works on it · <b>Scene</b> its sequence · <b>Description</b> what happens.</p>
      <p><b>▾ Stages</b> · <b>Posing</b> key poses and blocking · <b>Animation</b> the motion pass · for BG, Layout and SFX one <b>Status</b>. Each goes Not Started → In Progress → In Review → Revisions → Approved.</p>
      <p><b>▸ Progress</b> (worked out by the portal) · <b>Progress</b> percent done (posing ${Math.round(w.posing * 100)}% + animation ${Math.round(w.animation * 100)}% for animation shots) · <b>Left</b> days to the deadline · <b>Overall</b> Not started, In progress, Late or Approved.</p>
      <p><b>▸ Schedule</b> · <b>Assigned</b> the day it was given · <b>Deadline</b> the day it is due · <b>Priority</b> High, Medium or Low.</p>
      <p><b>Remarks</b> a faculty note. Click a group title to fold or unfold it. What you change here reaches the faculty sheet within seconds, and what is changed in the sheet comes back here.</p></div></details>`; };
  const personHtml = () => {
    const P = PP[f.who]; if (!P) return '<div class="card pperson"><p class="muted" style="margin:0;font-weight:700">Loading…</p></div>';
    const sh = P.shots.filter((s) => !s.archived), av = sh.length ? Math.round(sh.reduce((a, s) => a + s.progress, 0) / sh.length) : 0, mins = P.assets.reduce((a, x) => a + (+x.minutes || 0), 0);
    return `<div class="card pperson"><div class="xh"><b>${esc(P.name)}</b><span class="muted" style="font-size:13px;font-weight:800">${sh.length} shot${sh.length === 1 ? '' : 's'} · avg ${av}% · ${P.assets.length} asset${P.assets.length === 1 ? '' : 's'} · ${fmtMin(mins)} logged</span><button class="btn sm ghost" data-pclear>Show everyone</button></div>
      <div class="pcols"><div><h5>Shots</h5>${sh.map((s) => { const o = SH_OV[s.overall] || ['', s.overall]; return `<div class="prow"><span class="sth mini" style="${s.th ? `background-image:url('${esc(s.th)}')` : ''}">${s.th ? '' : '🎬'}</span><b>${esc(s.code)}</b><span class="pdesc">${esc(s.desc || '')}</span><span class="chip ${o[0]}">${esc(o[1])}</span><em>${s.progress}%</em></div>`; }).join('') || '<p class="muted" style="margin:0;font-weight:700">No shots yet.</p>'}</div>
      <div><h5>Assets</h5>${P.assets.map((x) => { const st = STATUS_UI[x.status] || ['', x.status]; return `<div class="prow"><span class="sth mini" style="${x.th ? `background-image:url('${esc(x.th)}')` : ''}">${x.th ? '' : '🎨'}</span><b>${esc(x.id)}</b><span class="pdesc">${esc(nice(x.name, x.id))}</span><span class="chip ${st[0]}">${esc(st[1])}</span>${x.due ? `<span class="muted" style="font-size:12px">📅 ${esc(dueTxt(x.due))}</span>` : ''}${x.file ? `<button class="chip lnk" data-dlf="${esc(x.file)}" title="Download the latest upload">⬇</button>` : ''}</div>`; }).join('') || '<p class="muted" style="margin:0;font-weight:700">No assets yet.</p>'}</div></div></div>`;
  };
  const sumHtml = () => { const all = D.rows.filter((r) => !r.archived), n = (o) => all.filter((r) => r.overall === o).length, avg = all.length ? Math.round(all.reduce((a, r) => a + r.progress, 0) / all.length) : 0;
    return `<span class="chip">${all.length} shots</span><span class="chip ok">${n('Completed')} approved</span><span class="chip br">${n('In Progress')} in progress</span><span class="chip${n('Overdue') ? ' bad' : ''}">${n('Overdue')} late</span><span class="chip">avg ${avg}%</span>`; };
  const paint = () => {
    if (!D) return;
    const all = D.rows.filter((r) => !r.archived), rows = filtered(), nArch = D.rows.length - all.length;
    if (!D.rows.length && !can) { box.innerHTML = ''; return; }
    const depts = SH_DEPT.filter((d) => D.rows.some((r) => r.dept === d)), pend = D.config?.pending;
    const cnt = {}; all.forEach((r) => { cnt[r.artist] = (cnt[r.artist] || 0) + 1; });
    let body = '';
    const sc = [...box.querySelectorAll('.shtw')].map((w) => w.scrollLeft), y0 = window.scrollY;
    if (seeAll && f.view === 'table') body = tableHtml(rows.filter((r) => r.dept === 'Animation'), 'anim', depts.includes('Animation') && rows.some((r) => r.dept !== 'Animation') ? 'Animation' : '') + tableHtml(rows.filter((r) => r.dept !== 'Animation'), 'other', rows.some((r) => r.dept === 'Animation') ? 'BG · Layout · SFX' : '') || '<p class="muted" style="font-weight:700">No shots match.</p>';
    else if (seeAll) {
      const by = {}; sortRows(rows).forEach((r) => { (by[r.artist_name || 'Unassigned'] = by[r.artist_name || 'Unassigned'] || []).push(r); });
      body = Object.keys(by).sort().map((a) => { const L = by[a].filter((r) => !r.archived), av = L.length ? Math.round(L.reduce((x, r) => x + r.progress, 0) / L.length) : 0; return `<div class="shg"><h4>${esc(a)} <span class="muted">${L.length} shot${L.length === 1 ? '' : 's'} · ${av}%</span></h4><div class="shgrid">${by[a].map((r) => shCard(r, can, false)).join('')}</div></div>`; }).join('') || '<p class="muted" style="font-weight:700">No shots match.</p>';
    } else {
      const open = rows.filter((r) => r.overall !== 'Completed'), done = rows.filter((r) => r.overall === 'Completed');
      body = `<div class="shgrid">${open.map((r) => shCard(r, false, true)).join('') || '<p class="muted" style="font-weight:700;grid-column:1/-1">Nothing waiting on you right now.</p>'}</div>${done.length ? `<details class="shdone"><summary>Approved shots (${done.length})</summary><div class="shgrid">${done.map((r) => shCard(r, false, true)).join('')}</div></details>` : ''}`;
    }
    const q = $('#shQ'), keep = q && document.activeElement === q ? q.selectionStart : -1;
    box.innerHTML = `<span class="sec" data-c="4">${seeAll ? 'Shots' : 'My shots'}</span>
      <div class="shbar"><div class="shsum">${sumHtml()}</div>${can ? `<span class="muted shsyncd" id="shSyncDot">${esc(syncMsg)}</span>` : ''}
        ${seeAll ? `<div class="shtools"><input id="shQ" placeholder="Search shots…" aria-label="Search shots" value="${esc(f.q)}"><select id="shWho" aria-label="Student"><option value="">Everyone</option>${(D.people || []).map((p) => `<option value="${esc(p.email)}"${p.email === f.who ? ' selected' : ''}>${esc(p.name)}${cnt[p.email] ? ` (${cnt[p.email]})` : ''}</option>`).join('')}</select>
          <div class="fchips"><button class="chip${f.dept === '' ? ' br' : ''}" data-sd="">All</button>${depts.map((d) => `<button class="chip${f.dept === d ? ' br' : ''}" data-sd="${d}">${d}</button>`).join('')}<button class="chip${f.late ? ' bad' : ''}" data-late="1">Late only</button>${nArch ? `<button class="chip${f.arch ? ' br' : ''}" data-arch="1">Archived ${nArch}</button>` : ''}</div>
          <div class="seg" role="group" aria-label="View"><button class="${f.view === 'table' ? 'on' : ''}" data-sv="table">Table</button><button class="${f.view === 'cards' ? 'on' : ''}" data-sv="cards">Cards</button></div>
          ${can ? `<button class="btn sm" id="shAdd">+ Add shot</button><button class="btn sm ghost" id="shCfg">Weights</button>` : ''}<button class="btn sm ghost" id="shCsv" title="Open in Excel or Google Sheets">⬇ CSV</button></div>` : ''}</div>
      ${cap === 'admin' && !PREVIEW ? syncLine() : ''}
      ${pend && cap === 'admin' && !PREVIEW ? `<div class="callout"><b>Weights waiting for you</b> · posing ${Math.round(pend.weights.posing * 100)}% / animation ${Math.round(pend.weights.animation * 100)}% proposed by ${esc(D.config.pending_by || 'faculty')}<div class="row" style="gap:8px;margin-top:8px"><button class="btn sm ok" data-cd="1">Approve</button><button class="btn sm ghost" data-cd="0">Decline</button></div></div>` : ''}
      ${pend && cap === 'faculty' ? '<div class="callout"><b>Your new weights are waiting for the Academic Head to approve.</b></div>' : ''}
      ${can ? '<input type="file" id="shPicIn" accept="image/*" hidden>' : ''}${seeAll && f.view === 'table' ? legendHtml() : ''}${seeAll && f.who ? personHtml() : ''}${body}`;
    box.querySelectorAll('.shtw').forEach((w, i) => { if (sc[i]) w.scrollLeft = sc[i]; }); if (Math.abs(window.scrollY - y0) > 2) window.scrollTo(0, y0);
    if (keep >= 0) { const q2 = $('#shQ'); if (q2) { q2.focus(); q2.setSelectionRange(keep, keep); } }
  };
  const syncLine = () => {
    const T = D.sync?.targets || [], ago = (t) => { const m = Math.round((Date.now() - new Date(t).getTime()) / 60000); return m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
    const one = (name, key) => { const t = T.find((x) => x.target === key); return !t ? `${name}: not synced yet` : t.last_error ? `<span style="color:var(--bad)">${name}: ⚠ ${esc(t.last_error.slice(0, 80))}</span>` : `${name}: synced ${t.last_ok_at ? esc(ago(t.last_ok_at)) : 'never'} ✓`; };
    return `<div class="row wrapx muted" style="gap:12px;margin:0 0 12px;font-size:13px;font-weight:700">${one('Faculty sheet', 'faculty')} · ${one('Admin sheet', 'admin')}<button class="btn sm ghost" id="shSync">Sync sheets now</button></div>`;
  };
  const save = async (sid, patch) => { const r = await rpcDo('prod_shot_save', { p_event: id, p: { id: sid, ...patch } }); if (r) putQuiet(r.shot); else { SIG = ''; load(); } return r; };
  const uploadThumb = async (sid, fl) => {
    if (PREVIEW) { toast('Preview only. Nothing is saved.'); return null; } if (!fl) return null;
    if (!/^image\//.test(fl.type || '') && !/\.(png|jpe?g|webp|gif)$/i.test(fl.name)) { toast('Please choose a picture (PNG, JPG or WEBP).'); return null; }
    if (fl.size > 8 * 1024 * 1024) { toast('That picture is over 8 MB. Please shrink it.'); return null; }
    const ext = (/\.([A-Za-z0-9]{1,5})$/.exec(fl.name) || [, 'jpg'])[1].toLowerCase(), key = `SHOT-${sid}-${Date.now().toString(36)}.${ext}`;
    const { error } = await sb.storage.from('portal-media').upload('f/' + key, fl, { contentType: fl.type || 'image/jpeg' });
    if (error) { toast('Upload failed. Please try again.'); return null; }
    const r = await rpcDo('prod_shot_thumb', { p_event: id, p_id: sid, p_key: key }); if (r) { put(r.shot); toast('Picture saved.'); } return r;
  };
  const editModal = (s) => {
    const nw = !s; const v = s || { dept: f.dept || 'Animation', code: '', artist: f.who || '', seq: '', desc: '', assigned: '', deadline: '', priority: 'Medium', remarks: '' };
    modal(`<h3 style="margin-bottom:10px">${nw ? 'Add a shot' : 'Edit ' + esc(v.code)}</h3>
      <div class="shform">
        ${nw ? '' : `<div class="wide shpic"><div class="sth big" id="sfTh" style="${v.th ? `background-image:url('${esc(v.th)}')` : ''}">${v.th ? '' : '🎬'}</div><div style="display:grid;gap:6px"><span class="muted" style="font-size:12px;font-weight:800">PICTURE (storyboard frame, up to 8 MB)</span><div class="row" style="gap:8px"><input type="file" id="sfPic" accept="image/*" hidden><button class="btn sm ghost" id="sfPicBtn">${v.th ? 'Change picture' : 'Add picture'}</button>${v.th ? '<button class="btn sm ghost" id="sfPicRm">Remove</button>' : ''}</div></div></div>`}
        <label>Department<select id="sfDept"${nw ? '' : ' disabled'}>${SH_DEPT.map((d) => `<option${d === v.dept ? ' selected' : ''}>${d}</option>`).join('')}</select></label>
        <label>Shot ID<input id="sfCode" maxlength="30" value="${esc(v.code)}" placeholder="SH230"${nw ? '' : ' disabled'}></label>
        <label>Artist<select id="sfArt">${peopleSel(v.artist)}</select></label>
        <label>Scene / sequence<input id="sfSeq" maxlength="40" value="${esc(v.seq || '')}" placeholder="SQ01"></label>
        <label class="wide">Description<input id="sfDesc" maxlength="200" value="${esc(v.desc || '')}"></label>
        <label>Assigned<input type="date" id="sfAsg" value="${esc(v.assigned || '')}"></label>
        <label>Deadline<input type="date" id="sfDl" value="${esc(v.deadline || '')}"></label>
        <label>Priority<select id="sfPri">${['High', 'Medium', 'Low'].map((p) => `<option${p === v.priority ? ' selected' : ''}>${p}</option>`).join('')}</select></label>
        <label data-sta>Posing<select id="sfPos">${opts(SH_ST, v.posing || 'Not Started')}</select></label>
        <label data-sta>Animation<select id="sfAni">${opts(SH_ST, v.anim || 'Not Started')}</select></label>
        <label data-stb>Status<select id="sfSta">${opts(SH_ST, v.status || 'Not Started')}</select></label>
        <label>Remarks<input id="sfRem" maxlength="200" value="${esc(v.remarks || '')}"></label>
      </div>
      <div class="row wrapx" style="gap:8px;margin-top:14px"><button class="btn" id="sfGo">Save</button>${nw ? '' : `<button class="btn ghost" id="sfHist">History and undo</button><button class="btn ghost" id="sfArc">${v.archived ? 'Restore' : 'Archive'}</button>`}<button class="btn ghost" data-x>Cancel</button></div><div id="sfHl"></div>`, (o, close) => {
      $('#sfGo', o).addEventListener('click', async (e) => {
        const b = e.currentTarget; const isA = $('#sfDept', o).value === 'Animation'; const p = { ...(isA ? { posing: $('#sfPos', o).value, anim: $('#sfAni', o).value } : { status: $('#sfSta', o).value }), artist: $('#sfArt', o).value, seq: $('#sfSeq', o).value, desc: $('#sfDesc', o).value, assigned: $('#sfAsg', o).value, deadline: $('#sfDl', o).value, priority: $('#sfPri', o).value, remarks: $('#sfRem', o).value };
        if (nw) { p.code = $('#sfCode', o).value.trim(); p.dept = $('#sfDept', o).value; if (!p.code) { toast('Give the shot an ID.'); return; } } else p.id = v.id;
        b.disabled = true; const r = await rpcDo('prod_shot_save', { p_event: id, p }); b.disabled = false; if (r) { put(r.shot); close(); toast(nw ? 'Shot added.' : 'Saved.'); }
      });
      const showSt = () => { const a = $('#sfDept', o).value === 'Animation'; $$('[data-sta]', o).forEach((x) => { x.style.display = a ? '' : 'none'; }); $$('[data-stb]', o).forEach((x) => { x.style.display = a ? 'none' : ''; }); }; showSt(); $('#sfDept', o).addEventListener('change', showSt);
      const setPic = async (key) => { const r = await rpcDo('prod_shot_thumb', { p_event: id, p_id: v.id, p_key: key }); if (r) { put(r.shot); close(); toast(key ? 'Picture saved.' : 'Picture removed.'); } };
      $('#sfPicBtn', o)?.addEventListener('click', () => $('#sfPic', o).click());
      $('#sfPic', o)?.addEventListener('change', async (e) => { const fl = e.target.files[0]; if (!fl) return; const b = $('#sfPicBtn', o); b.disabled = true; b.textContent = 'Uploading…'; const r = await uploadThumb(v.id, fl); if (r) close(); else { b.disabled = false; b.textContent = v.th ? 'Change picture' : 'Add picture'; } });
      $('#sfPicRm', o)?.addEventListener('click', () => setPic(''));
      $('#sfArc', o)?.addEventListener('click', async () => { const r = await rpcDo('prod_shot_archive', { p_event: id, p_id: v.id, p_on: !v.archived }); if (r) { put(r.shot); close(); toast(v.archived ? 'Restored.' : 'Archived. You can restore it any time.'); } });
      $('#sfHist', o)?.addEventListener('click', async () => {
        const r = await rpcDo('prod_shot_history', { p_event: id, p_id: v.id }); if (!r) return;
        const lab = { create: 'Added', edit: 'Edited', archive: 'Archived', restore: 'Restored', undo: 'Undone', ready: 'Marked ready', import: 'Imported' };
        $('#sfHl', o).innerHTML = `<div class="shhist">${r.rows.map((h) => `<div class="hrow"><span style="flex:1"><b>${esc(lab[h.action] || h.action)}</b> · ${esc(h.by)} · ${esc(new Date(h.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</span>${h.undo ? `<button class="btn sm ghost" data-un="${h.id}">Undo</button>` : ''}</div>`).join('') || '<p class="muted">No history yet.</p>'}</div>`;
        $$('[data-un]', o).forEach((b) => b.addEventListener('click', async () => { const u = await rpcDo('prod_shot_undo', { p_event: id, p_hist: +b.dataset.un }); if (u) { put(u.shot); close(); toast('Undone.'); } }));
      });
    });
  };
  const cfgModal = () => {
    const w = D.config?.weights || { posing: 0.4, animation: 0.6 }, sc = D.config?.scores || {};
    modal(`<h3 style="margin-bottom:6px">Progress weights</h3><p class="muted" style="margin:0 0 12px">How much each part counts for an animation shot, and how complete each status is. ${cap === 'admin' ? 'Saved straight away.' : 'Your change goes to the Academic Head to approve.'}</p>
      <div class="shform"><label>Posing %<input type="number" id="cwP" min="0" max="100" value="${Math.round(w.posing * 100)}"></label><label>Animation %<input type="number" id="cwA" min="0" max="100" value="${Math.round(w.animation * 100)}"></label>
      ${SH_ST.map((s, i) => `<label>${s} counts as %<input type="number" class="cws" data-s="${s}" min="0" max="100" value="${Math.round((sc[s] ?? [0, 0.5, 0.8, 0.6, 1][i]) * 100)}"></label>`).join('')}</div>
      <div class="row" style="gap:8px;margin-top:14px"><button class="btn" id="cwGo">${cap === 'admin' ? 'Save' : 'Send for approval'}</button><button class="btn ghost" data-x>Cancel</button></div>`, (o, close) => {
      $('#cwGo', o).addEventListener('click', async () => {
        const scores = {}; $$('.cws', o).forEach((i) => { scores[i.dataset.s] = (+i.value || 0) / 100; });
        const r = await rpcDo('prod_shot_config_propose', { p_event: id, p_weights: { posing: (+$('#cwP', o).value || 0) / 100, animation: (+$('#cwA', o).value || 0) / 100 }, p_scores: scores });
        if (r) { close(); toast(r.applied ? 'Saved. Progress updated.' : 'Sent to the Academic Head.'); load(); }
      });
    });
  };
  const csv = () => {
    const rows = sortRows(filtered()), q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const head = ['Shot', 'Department', 'Artist', 'Scene', 'Description', 'Assigned', 'Deadline', 'Priority', 'Posing', 'Animation', 'Status', 'Progress %', 'Days left', 'Overall', 'Remarks'];
    const lines = [head.map(q).join(',')].concat(rows.map((r) => [r.code, r.dept, r.artist_name, r.seq, r.desc, r.assigned, r.deadline, r.priority, r.dept === 'Animation' ? r.posing : '', r.dept === 'Animation' ? r.anim : '', r.dept === 'Animation' ? '' : r.status, r.progress, r.days_left, SH_OV[r.overall]?.[1] || r.overall, r.remarks].map(q).join(',')));
    saveBlob(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), `ZICA_shots_${new Date().toISOString().slice(0, 10)}.csv`);
  };
  box.addEventListener('change', (e) => {
    if (e.target.id === 'shWho') { f.who = e.target.value; if (f.who && !PP[f.who]) loadPerson(f.who); paint(); return; }
    if (e.target.id === 'shPicIn') { const fl = e.target.files[0]; e.target.value = ''; if (fl && picFor) uploadThumb(picFor, fl); return; }
    const s = e.target.closest('.shin'); if (s) { const kk = s.dataset.k; if (kk === 'priority' || kk === 'posing' || kk === 'anim' || kk === 'status') s.className = s.className.replace(/\b(pri|sts)-\S+/g, '').trim() + ' ' + toneCls(kk, s.value); save(+s.dataset.id, { [kk]: s.value }); }
  });
  box.addEventListener('input', (e) => { if (e.target.id === 'shQ') { f.q = e.target.value; paint(); } });
  box.addEventListener('click', async (e) => {
    const sd = e.target.closest('[data-sd]'); if (sd) { f.dept = sd.dataset.sd; paint(); return; }
    if (e.target.closest('[data-late]')) { f.late = !f.late; paint(); return; }
    if (e.target.closest('[data-arch]')) { f.arch = !f.arch; paint(); return; }
    if (e.target.closest('[data-pclear]')) { f.who = ''; paint(); return; }
    const gp = e.target.closest('[data-grp]'); if (gp) { const g = gp.dataset.grp; G[g] = !G[g]; lsSet('zp-shgrp', JSON.stringify(G)); paint(); return; }
    const pc = e.target.closest('[data-pic]'); if (pc) { if (PREVIEW) { toast('Preview only. Nothing is saved.'); return; } picFor = +pc.dataset.pic; $('#shPicIn')?.click(); return; }
    const sv = e.target.closest('[data-sv]'); if (sv) { f.view = sv.dataset.sv; lsSet('zp-shview', f.view); paint(); return; }
    const so = e.target.closest('[data-sort]'); if (so) { const kk = so.dataset.sort; f.sort = { k: kk, d: f.sort.k === kk ? -f.sort.d : 1 }; paint(); return; }
    if (e.target.closest('#shCsv')) { csv(); return; }
    const dl = e.target.closest('[data-dlf]'); if (dl) { openFile(dl.dataset.dlf, `https://drive.google.com/uc?export=download&id=${encodeURIComponent(dl.dataset.dlf)}`); return; }
    if (e.target.closest('#shAdd')) { editModal(null); return; }
    if (e.target.closest('#shCfg')) { cfgModal(); return; }
    if (e.target.closest('#shSync')) { const b = e.target.closest('#shSync'); b.disabled = true; b.textContent = 'Syncing…'; try { const r = await bridge('sync', { force: true }); toast(r?.ok ? (r.busy ? 'A sync is already running.' : 'Sheets are up to date.') : 'Sync did not work. Try again in a minute.'); } catch (err) { toast(String(err.message || 'Sync did not work.').slice(0, 120)); } SIG = ''; load(); return; }
    const ed = e.target.closest('[data-sedit]'); if (ed) { editModal(D.rows.find((r) => r.id === +ed.dataset.sedit)); return; }
    const cd = e.target.closest('[data-cd]'); if (cd) { const r = await rpcDo('prod_shot_config_decide', { p_event: id, p_ok: cd.dataset.cd === '1' }); if (r) { toast(cd.dataset.cd === '1' ? 'Approved. Progress updated.' : 'Declined.'); load(); } return; }
    const rd = e.target.closest('[data-sready]'); if (rd) {
      const s = D.rows.find((r) => r.id === +rd.dataset.sready);
      modal(`<h3 style="margin-bottom:6px">${esc(s.code)} is ready?</h3><p class="muted" style="margin:0 0 10px">Your faculty gets a tick to review it. They decide the status, not you.</p><textarea id="rdNote" rows="3" maxlength="300" placeholder="Optional note, e.g. “v3 uploaded to Drive”"></textarea><div class="row" style="gap:8px;margin-top:12px"><button class="btn" id="rdGo">Tell my faculty</button><button class="btn ghost" data-x>Not yet</button></div>`, (o, close) => {
        $('#rdGo', o).addEventListener('click', async (ev) => { ev.currentTarget.disabled = true; const r = await rpcDo('prod_shot_ready', { p_event: id, p_id: s.id, p_note: $('#rdNote', o).value }); if (r) { put(r.shot); close(); toast('Your faculty will see it.'); } else ev.currentTarget.disabled = false; });
      });
    }
  });
  await load(); LIVE.t.push(setInterval(() => { if (!busyIn()) load(); }, 30000));
}
function xtraInit(id, k, staff) { CUR_EV = id; shotsInit(id, k, staff); feedInit(id); achInit(id, k); libInit(id, k); if (staff) { amInit(id, k, true); rosterInit(id); } else boardInit(id, k); }

async function viewEvent(id, keepY) {
  const ep = EPOCH; CUR_EV = id;
  const ev = ME.events.find((e) => e.id === id); if (!ev) { location.hash = '#/'; return; }
  const k = kindOf(ev); setWorld(k); if (keepY === undefined) viewLoading(k === '2d' ? 'Rolling camera…' : 'Loading mission data…');
  const need = !HOMES[id];
  const [hr, wr, qr, cr, tr, mr] = await Promise.all([
    need ? sb.rpc('prod_event_home', { p_event: id }) : Promise.resolve({ data: HOMES[id] }),
    sb.rpc('prod_my_work', { p_event: id }), sb.rpc('prod_qa_queue', { p_event: id }), sb.rpc('prod_my_cards', { p_event: id }), sb.rpc('prod_timer_state', { p_event: id }), sb.rpc('prod_my_media', { p_event: id })]);
  if (ep !== EPOCH) return; MEDIA = mr.data?.ok ? mr.data : { req: [], by: {} }; const h = hr.data; if (!h?.ok) { toast('Could not load this production.'); location.hash = '#/'; return; } HOMES[id] = h;
  const t = h.totals || {}, staff = h.cap !== 'student', work = wr.data?.work || {}, Q = staff && qr.data?.ok ? qr.data : null, cards = !staff && cr.data?.ok ? cr.data.cards : [], today = tr.data?.ok ? tr.data.today_min : 0;
  if (cr.data?.now) SRVOFF = cr.data.now - Date.now();
  let FS = null; if (k === '3d') { const r = staff ? await sb.rpc('prod_final_overview', { p_event: id }) : await sb.rpc('prod_final_state', { p_event: id }); FS = r.data?.ok ? r.data : null; }
  if (CUR_EV !== id) return;
  const canUp = !!ME.bridge && !PREVIEW, tiles = staff
    ? [['Assets', t.assets], ['Approved', t.approved], ['In progress', t.inprogress], ['Waiting for review', Q ? Q.queue.length : 0]]
    : [['My assets', cards.length], ['Approved', cards.filter((m) => m.status === 'Complete').length], ['Under review', cards.filter((m) => m.status === 'Submitted').length], ['Sent back', cards.filter((m) => m.status === 'Send Back').length], ['My time today', fmtMin(today)]];
  const dt = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) : '');
  const mineHtml = cardsHtml(cards, work, k, canUp, dt);

  const qHtml = Q ? `<span class="sec" data-c="4">Waiting for review (${Q.queue.length})</span>${Q.queue.length ? `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr))">${Q.queue.map((x, i) => `<div class="card stripe qcard pop" data-asset="${esc(x.asset_id)}" data-name="${esc(x.name || x.asset_id)}" style="--tc:var(--c${(i % 6) + 1});animation-delay:${i * 30}ms">
        <div class="thumb" style="${x.thumb ? `background-image:url('${esc(x.thumb)}')` : ''}">${x.thumb ? '' : esc(x.asset_id)}</div>
        <h3 style="margin:10px 0 2px">${esc(nice(x.name, x.asset_id))}</h3><div class="muted" style="font-size:13px;font-weight:700">${esc((x.students || []).join(', '))}${x.version ? ' · v' + x.version : ''}${x.at ? ' · ' + esc(dt(x.at)) : ''}</div>
        <div class="row wrapx" style="margin-top:10px;gap:8px">${x.file_id ? `<button class="btn sm ghost" data-pv="${esc(x.file_id)}" data-nm="${esc(x.file_name || x.name)}">Preview</button><a class="btn sm ghost" href="${esc(driveView(x.file_id))}" target="_blank" rel="noopener">Drive ↗</a>` : '<span class="muted">No file recorded</span>'}</div>
        ${Q.can_review ? `<div class="rvbtns"><button class="btn ok sm" data-rv="Approved">Approve</button><button class="btn sm" data-rv="Send Back" style="--btn:#FFB300;color:#1B1B2F">Send back</button><button class="btn ghost sm" data-rv="Rejected">Reject</button></div>` : ''}</div>`).join('')}</div>` : `<div class="card" style="text-align:center;padding:26px"><img src="assets/art/thumbsup.webp" alt="" width="90"><h3 style="margin-top:6px">All caught up</h3><p class="muted" style="margin:4px 0 0">Nothing is waiting for review.</p></div>`}
      ${Q.recent.length ? `<details class="card subs" style="margin-top:14px"><summary>Recently reviewed (${Q.recent.length})</summary>${Q.recent.map((r) => `<div class="sub"><span><b>${esc(r.name || r.asset_id)}</b> · ${esc(r.decision)} by ${esc(r.by)}${r.comments ? ` · “${esc(r.comments)}”` : ''}</span><span class="muted">${esc(dt(r.at))}</span></div>`).join('')}</details>` : ''}` : '';

  const finalStu = (FS && !staff) ? (() => {
    const s = FS.state, can = s === 'none' || s === 'approved';
    const done = s !== 'none' ? `<div class="callout ok"><b>Submitted ${esc(dt(FS.at))}</b>${esc(FS.file_name || 'Drive link')}${FS.link ? ` · <a href="${esc(FS.link)}" target="_blank" rel="noopener">link</a>` : ''}${FS.count > 1 ? ` · version ${FS.count}` : ''}</div>` : '';
    return `<span class="sec" data-c="3">Final submission</span><div class="card" id="finalCard">${done}
      ${can ? `<p class="muted" style="margin:6px 0 12px">${s === 'approved' ? 'Your resubmit was approved. ' : ''}Put everything in <b>one ZIP</b> (any size) and/or paste a Drive link. It is saved to Drive with your name.</p>
        <div class="up"><input type="file" id="finFile" hidden accept=".zip,application/zip,application/x-zip-compressed"><button class="btn sm ghost" id="finPick" ${canUp ? '' : 'disabled'}>Choose ZIP</button><span class="muted" id="finName" style="font-size:13px;font-weight:700">${canUp ? 'No file chosen' : 'Uploads switch on soon'}</span></div>
        <input id="finLink" placeholder="Optional: Google Drive link (https://…)" style="margin:10px 0" aria-label="Drive link"><input id="finNote" placeholder="Optional note for your faculty" aria-label="Note">
        <div class="upprog" id="finProg" hidden><div class="bar"><b></b></div><div class="upt"></div></div>
        <button class="btn" id="finSend" style="margin-top:12px" ${canUp ? '' : 'disabled'}>📦 Submit final work</button>`
      : s === 'pending' ? '<p class="muted" style="margin:6px 0 0;font-weight:700">Your resubmit request is waiting for the Academic Head.</p>'
      : `<p class="muted" style="margin:6px 0 12px">Your final work is locked after submitting. Need to change it? Ask for a resubmit.${s === 'declined' ? ' (Your last request was declined.)' : ''}</p><button class="btn sm ghost" id="finReq">Request resubmit</button>`}</div>`; })() : '';
  const finalStaff = (FS && staff) ? `<span class="sec" data-c="3">Final submissions</span>${FS.requests.length ? `<div class="card" style="margin-bottom:14px"><b>Resubmit requests</b><div style="display:grid;gap:10px;margin-top:10px">${FS.requests.map((r) => `<div class="rq" data-req="${esc(r.id)}"><div style="flex:1;min-width:180px"><b>${esc(r.name)}</b><div class="muted" style="font-size:13px">${esc(r.reason || 'No reason given')}</div></div>${FS.can_decide ? '<button class="btn ok sm" data-fr="1">Approve</button><button class="btn ghost sm" data-fr="0">Decline</button>' : ''}</div>`).join('')}</div></div>` : ''}
    <div class="card tblw"><table class="tbl"><thead><tr><th>Student</th><th>Submitted</th><th>File</th><th>Note</th></tr></thead><tbody>${FS.latest.map((f) => `<tr><td><b>${esc(f.name)}</b>${f.count > 1 ? ` <span class="chip">v${f.count}</span>` : ''}</td><td>${esc(dt(f.at))}</td><td>${f.file_id ? `<button class="lnk" data-pv="${esc(f.file_id)}" data-nm="${esc(f.file_name)}">Preview</button> <a href="${esc(driveView(f.file_id))}" target="_blank" rel="noopener">Drive ↗</a>` : ''}${f.link ? ` <a href="${esc(f.link)}" target="_blank" rel="noopener">Link ↗</a>` : ''}</td><td class="muted">${esc(f.note || '')}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Nobody has submitted yet.</td></tr>'}</tbody></table></div>` : '';

  const teamHtml = staff ? `<span class="sec" data-c="3">${k === '2d' ? 'The crew' : 'Squad status'}</span><div class="card tblw"><table class="tbl" id="crewTbl"><thead><tr><th>Student</th><th>Now</th><th>Today</th><th>Total time</th><th>Working on</th><th>In review</th><th>Approved</th></tr></thead><tbody>${(h.team || []).map((r) => `<tr data-name="${esc(r.name)}"><td><b>${esc(r.name)}</b></td><td class="cs"><span class="chip">…</span></td><td class="ct">–</td><td class="cl">–</td><td>${r.active}</td><td>${r.submitted}</td><td>${r.done}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">No assignments yet.</td></tr>'}</tbody></table></div>` : '';
  const DUO = '<div class="duo"><section class="card xcard" id="feedBox"></section><section class="card xcard" id="achBox"></section></div>';
  const LIB = '<span class="sec" data-c="2">Asset library <span class="cnt" id="libCount"></span></span><div class="libgrid" id="libBox"></div>';
  const ended = ev.end && new Date(ev.end) < new Date();
  const endChip = ev.end ? `<span class="chip glass">${ended ? 'Ended' : 'Ends'} ${esc(fmtDate(ev.end))}</span>` : '';
  show(`${topbar('home')}${pvBar(id)}<div class="wrap">
    <section class="banner pop"><div class="bg" style="${k === 'lz' ? "background-image:url('assets/lz/lz_room.webp')" : k === '2d' ? `background-image:url('${W2D}ch_dawn.webp?${W2V}')` : cssUrl(imgBanner(ev))}"></div><div class="shade"></div>
      ${k === '2d' ? '<div class="film t"></div><div class="film b"></div>' : ''}${k === 'lz' ? '<a class="btn lzback" href="#/e/' + esc(id) + '">‹ Back to the Idea Map</a>' : ''}
      <span class="claq">${k === '2d' ? 'SCENE 01 · TAKE 01' : k === 'lz' ? 'PRODUCTION BAY · LIVE' : 'MISSION BRIEF · LIVE'}</span>
      <div class="bcopy"><span class="eyebrow">${k === '2d' ? 'Movie Fiesta' : k === 'lz' ? 'Level Zero · production room' : 'War Room'}</span>
        <h1>${esc(ev.name)}</h1><div class="desc">${esc(ev.description || (k === '2d' ? 'From storyboard to screen. Make the film together.' : k === 'lz' ? 'Your missions, timers, uploads and reviews. Build the game together, one step at a time.' : 'Build a brand from scratch, asset by asset.'))}</div>
        <div class="row wrapx" style="margin-top:6px;gap:8px"><span class="chip glass">${esc(h.cap === 'student' ? 'Student' : h.cap === 'viewer' ? 'View only' : h.cap === 'faculty' ? 'Faculty' : 'Academic Head')}</span>${endChip}<span id="online"></span><span id="pvHost"></span></div></div>
      <div class="mascotrow"><img class="mascot${k === '2d' ? ' mithu' : ''}" src="${k === 'lz' ? 'assets/nexus/portal_levelzero.webp' : k === '2d' ? `${W2D}mithu_wave.webp?${W2V}` : 'assets/art/vr3d.webp'}" alt="${k === '2d' ? 'Mithu the parrot' : ''}">${k === '2d' ? '<i class="shad"></i>' : ''}</div>
    </section>
    ${k === 'lz' ? lzRoad(h, cards, staff) + '<div id="lzP3"></div>' : ''}<div id="liveBox"></div>
    <div class="grid tiles" style="margin-top:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))">${tiles.map(([l, n], i) => `<div class="card stripe stat pop" style="--tc:var(--c${[1, 2, 4, 5, 3][i]});animation-delay:${i * 50}ms"><div class="l">${esc(l)}</div><div class="n"${typeof n === 'number' ? ` data-n="${+n || 0}"` : ''}>${typeof n === 'number' ? 0 : esc(n)}</div></div>`).join('')}</div>
    <div class="evgrid solo"><div class="main" id="evMain">
      ${staff ? `${DUO}${qHtml}${LIB}<div id="shBox"></div><span class="sec" data-c="5">Assets</span><div id="amBox"></div>${finalStaff}${teamHtml}<div id="rosterBox" style="margin-top:20px"></div>`
        : `${DUO}<span class="sec" data-c="1">${k === '2d' ? 'My scenes and assets' : 'My assets'}</span><div class="logt"><button class="btn sm" data-logt title="Worked on something before the timer existed? Add that time here.">＋ Log time I already spent</button><span class="muted">Already worked on a BG, staging or animation? Add the hours so they count on the board.</span></div><div class="grid mine" id="mineGrid">${mineHtml}</div><div id="shBox"></div>${finalStu}${LIB}<span class="sec" data-c="5">Asset board</span><div id="abBox"></div>`}
    </div></div>
  </div>`, () => { wireTop(); liveInit(id, h); xtraInit(id, k, staff); if (k === 'lz') lzP3Init(id, staff); if (PREVIEW) chatDestroy(); else chatSync(id); pvWire(id, !PREVIEW && ME.role === 'admin'); wireEvent(id, k, FS); if (keepY) window.scrollTo(0, keepY); });
}

function wireEvent(id, k, FS) {
  const main = $('#evMain'); if (!main) return;
  main.addEventListener('input', (e) => { if (e.target.classList.contains('prog')) $('.pval', e.target.closest('.sbx')).textContent = e.target.value + '%'; });
  main.addEventListener('click', async (e) => {
    const act = e.target.closest('[data-act]'); if (act) {
      const card = act.closest('[data-asset]'), btns = $$('.stg button', card);
      if (act.dataset.act === 'start' && !act.dataset.recok) { recGate(() => { act.dataset.recok = '1'; act.click(); }); return; }
      if (k === 'lz' && act.dataset.act === 'done' && !act.dataset.proved && lzPhase(act.dataset.stage) === 'In-Engine') { lzProof(id, card.dataset.asset, act.dataset.stage, () => { act.dataset.proved = '1'; act.click(); }); return; }   // Level Zero: show it working in Unreal before a step is finished
      btns.forEach((x) => { x.disabled = true; });
      const a = act.dataset.act, rpc = a === 'start' ? sb.rpc('prod_stage_start', { p_event: id, p_asset: card.dataset.asset, p_stage: act.dataset.stage })
        : a === 'pause' ? sb.rpc('prod_stage_pause', { p_event: id }) : sb.rpc('prod_stage_done', { p_event: id, p_asset: card.dataset.asset, p_stage: act.dataset.stage });
      const { data } = await rpc; if (!data?.ok) { if (data?.need?.length) needModal(card, data.need); else toast(data?.error || 'Could not do that.'); btns.forEach((x) => { x.disabled = false; }); return; }
      if (a === 'done') { const r = act.getBoundingClientRect(); confetti(r.left + 20, r.top); toast(data.all_done ? 'All steps done! Now upload your work to submit.' : 'Step done. Nice work!'); }
      else toast(a === 'start' ? 'Timer running. Keep your screen recording on.' : 'Paused. Your time is saved.');
      await mineRefresh(id); if (a === 'pause') pauseNudge($(`[data-asset="${CSS.escape(card.dataset.asset)}"]`, main) || card); return;
    }
    const md = e.target.closest('[data-media]'); if (md) { mediaPick(md.closest('[data-asset]'), md.dataset.media); return;
    }
    const pg = e.target.closest('[data-prog]'); if (pg) {
      const card = pg.closest('[data-asset]'), v = +$('.prog', card).value; pg.disabled = true;
      const { data } = await sb.rpc('prod_set_progress', { p_event: id, p_asset: card.dataset.asset, p_value: v }); pg.disabled = false; toast(data?.ok ? 'Progress saved.' : 'Could not save.'); return;
    }
    const pv = e.target.closest('[data-pv]'); if (pv) { preview(pv.dataset.pv, pv.dataset.nm); return; }
    const dr = e.target.closest('[data-dlref]'); if (dr) { saveUrl(dr.dataset.dlref, dr.dataset.nm); return; }
    const dl = e.target.closest('a[href^="https://drive.google.com/file/d/"]'); if (dl && !dl.dataset.raw) { e.preventDefault(); openFile(decodeURIComponent(dl.getAttribute('href').split('/d/')[1].split('/')[0])); return; }
    const ub = e.target.closest('.upBtn'); if (ub) { $('input[type=file]', ub.closest('.up')).click(); return; }
    const rv = e.target.closest('[data-rv]'); if (rv) { reviewDialog(id, rv.closest('.qcard'), rv.dataset.rv); return; }
    const fr = e.target.closest('[data-fr]'); if (fr) {
      const row = fr.closest('[data-req]'); $$('button', row).forEach((x) => { x.disabled = true; });
      const { data } = await sb.rpc('prod_final_resolve', { p_request: row.dataset.req, p_approve: fr.dataset.fr === '1' });
      if (!data?.ok) { toast(data?.error || 'Could not save.'); $$('button', row).forEach((x) => { x.disabled = false; }); return; }
      toast(fr.dataset.fr === '1' ? 'Approved. The student can resubmit.' : 'Declined.'); row.remove(); return;
    }
    if (e.target.id === 'finPick') $('#finFile').click();
    if (e.target.id === 'finReq') {
      modal(`<h3 style="margin-bottom:8px">Request a resubmit</h3><p class="muted" style="margin:0 0 10px">Tell the Academic Head why, in a line.</p><textarea id="rqWhy" rows="3" maxlength="300" placeholder="e.g. I found a texture mistake"></textarea><div class="row" style="margin-top:12px;justify-content:flex-end;gap:8px"><button class="btn ghost sm" data-x>Cancel</button><button class="btn sm" id="rqGo">Send request</button></div>`, (o, close) => {
        $('#rqGo', o).addEventListener('click', async (ev2) => { ev2.currentTarget.disabled = true; const { data } = await sb.rpc('prod_final_request', { p_event: id, p_reason: $('#rqWhy', o).value }); if (!data?.ok) { toast(data?.error || 'Could not send.'); ev2.currentTarget.disabled = false; return; } close(); toast('Request sent. The Academic Head will decide.'); refreshEvent(id); });
      });
    }
    if (e.target.id === 'finSend') {
      const file = $('#finFile').files[0], link = $('#finLink').value.trim(), note = $('#finNote').value.trim(); if (!file && !link) { toast('Choose a ZIP or paste a Drive link.'); return; }
      const btn = e.target; btn.disabled = true; const box = $('#finalCard');
      try { const run = (onP) => doUpload({ kind: 'final', event: id, asset: '', file, link, note, onP }); if (file) { const p = $('#finProg'); await uploadUi(box, file, run); void p; } else await run(() => {});
        const r = btn.getBoundingClientRect(); confetti(r.left + 40, r.top); toast('Final work submitted. Thank you!'); refreshEvent(id);
      } catch (er) { btn.disabled = false; toast(er.message); $('#finProg') && ($('#finProg').hidden = true); }
    }
  });
  main.addEventListener('change', async (e) => {
    if (e.target.id === 'finFile') { $('#finName').textContent = e.target.files[0] ? `${e.target.files[0].name} · ${fmtSize(e.target.files[0].size)}` : 'No file chosen'; return; }
    if (e.target.classList.contains('mfile')) {
      const mi = e.target, card = mi.closest('[data-asset]'), file = mi.files[0], mk = mi.dataset.mk || 'rec'; mi.value = ''; if (!file || !card) return;
      const box = mi.closest('.mrow'); $$('[data-media]', box).forEach((b) => { b.disabled = true; });
      try { await uploadUi(box, file, (onP) => mediaUp(id, card.dataset.asset, mk, file, onP)); const r = box.getBoundingClientRect(); confetti(r.left + 40, r.top); toast((MK[mk] || 'Video') + ' saved. Thank you!'); await mineRefresh(id); }
      catch (er) { $$('[data-media]', box).forEach((b) => { b.disabled = false; }); $('.upprog', box).hidden = true; toast(er.message || 'Upload failed. Try again.'); }
      return;
    }
    const inp = e.target; if (inp.type !== 'file' || !inp.closest('.up')) return;
    const card = inp.closest('[data-asset]'), file = inp.files[0]; inp.value = ''; if (!file || !card) return;
    const up = inp.closest('.up'), btn = $('.upBtn', up); btn.disabled = true;
    try { await uploadUi(up, file, (onP) => doUpload({ kind: 'asset', event: id, asset: card.dataset.asset, file, onP }));
      const r = btn.getBoundingClientRect(); confetti(r.left + 40, r.top); toast(/Upload work in progress/.test(btn.textContent) ? 'Saved. Your steps stay open, keep going.' : 'Uploaded. Your faculty has been alerted.'); refreshEvent(id);
    } catch (er) { btn.disabled = false; $('.upprog', up).hidden = true; toast(er.message); }
  });
}

function reviewDialog(eventId, card, decision) {
  const name = card.dataset.name, asset = card.dataset.asset, need = decision !== 'Approved';
  const verb = { Approved: 'Approve', 'Send Back': 'Send back', Rejected: 'Reject' }[decision];
  modal(`<h3 style="margin-bottom:4px">${verb}: ${esc(name)}</h3><p class="muted" style="margin:0 0 10px">${need ? 'Add a short note. The student sees it and gets it by e-mail.' : 'Optional note for the student.'}</p>
    <textarea id="rvNote" rows="4" maxlength="800" placeholder="${need ? 'What should they fix?' : 'Nice work!'}"></textarea>
    <div class="row" style="margin-top:12px;justify-content:flex-end;gap:8px"><button class="btn ghost sm" data-x>Cancel</button><button class="btn ${decision === 'Approved' ? 'ok' : ''} sm" id="rvGo">${verb}</button></div>`, (o, close) => {
    $('#rvNote', o).focus();
    $('#rvGo', o).addEventListener('click', async (e) => {
      const b = e.currentTarget, note = $('#rvNote', o).value.trim(); if (need && !note) { toast('Please add a short note first.'); return; }
      b.disabled = true; const { data } = await sb.rpc('prod_qa_review', { p_event: eventId, p_asset: asset, p_decision: decision, p_comment: note });
      if (!data?.ok) { toast(data?.error || 'Could not save the review.'); b.disabled = false; return; }
      close(); if (decision === 'Approved') { const r = card.getBoundingClientRect(); confetti(r.left + 60, r.top + 40); }
      card.style.transition = '.35s'; card.style.opacity = '0'; card.style.transform = 'scale(.96)'; setTimeout(() => refreshEvent(eventId), 380);
      toast(decision === 'Approved' ? 'Approved. Telling the student…' : decision === 'Send Back' ? 'Sent back. Telling the student…' : 'Rejected. Telling the student…');
      if (ME.bridge) bridge('notify', { event: eventId, asset }).then((r) => toast(r.mailed ? `Student e-mailed${r.mailed > 1 ? ` (+${r.mailed - 1} teammates)` : ''}.` : 'Saved. No e-mail was sent (switched off or unsubscribed).')).catch(() => toast('Saved. The e-mail could not be sent right now.'));
    });
  });
}

/* ---------- admin: Control room ---------- */
async function viewAdmin() {
  setWorld(null); viewLoading('Opening the control room…');
  const [ov, P0] = await Promise.all([sb.rpc('prod_admin_overview'), ensurePeople(true)]);
  const data = ov.data; if (ov.error || !data?.ok) { toast('Admins only.'); location.hash = '#/'; return; }
  const can = ME.role === 'admin', P = P0 || { events: [], faculty: [], staff_only: [], students: [], admins: [], viewers: [], links: {} }, L = P.links || {};
  const evOf = (eid) => P.events.find((e) => e.id === eid) || { id: eid, name: eid };
  const rq = data.requests.length ? data.requests.map((r) => `<div class="rq pop" data-id="${r.id}"><span class="av" style="cursor:default">${esc(initials(r.name || r.email))}</span>
    <div style="flex:1;min-width:200px"><b>${esc(r.name || r.email)}</b><div class="muted" style="font-size:13px;word-break:break-all">${esc(r.email)}</div>
    <div style="font-size:13px;margin-top:4px">Wants <b>${esc(r.role)}</b> access to <b>${esc(r.event_name || 'a production')}</b>${r.note ? ` · “${esc(r.note)}”` : ''}</div></div>
    ${can ? decHtml(r) : ''}</div>`).join('')
    : `<p class="muted" style="margin:0;font-weight:700">Nobody is waiting. New sign-ins that ask for access appear here.</p>`;
  const facOf = (eid) => P.faculty.filter((u) => u.status === 'Active' && u.events.includes(eid));
  const prods = (ME.events || []).map((e) => { const ov2 = data.events.find((x) => x.id === e.id) || {}; return `<div class="pcard" data-ev="${esc(e.id)}">
      <div class="row" style="gap:10px;align-items:flex-start"><div style="flex:1;min-width:0"><b style="font-size:17px">${esc(shortName(e))}</b>
        <div class="muted" style="font-size:13px;font-weight:700">${ov2.students ?? 0} students · ${ov2.approved ?? 0}/${ov2.assets ?? 0} assets approved · ${e.end ? (new Date(e.end) < new Date() ? 'ended ' : 'ends ') + esc(fmtDate(e.end)) : 'no end date'}</div></div>
        <a class="btn sm" href="#/e/${esc(e.id)}">Open</a></div>
      <div class="pf" data-pf="${esc(e.id)}"></div>
      ${can ? `<div class="row wrapx" style="gap:8px;align-items:flex-end;margin-top:10px"><label style="font-size:12px;font-weight:800">End date<input type="date" value="${esc(dateInput(e.end))}" style="min-height:38px;padding:4px 10px;margin-top:3px;width:auto"></label><button class="btn sm ghost" data-save="${esc(e.id)}">Save date</button>
        <select class="pvsel" data-pvev="${esc(e.id)}" aria-label="View as"><option value="">👁 View as…</option>${pvOptions(e.id)}</select></div>` : ''}</div>`; }).join('');
  const facCard = (u) => `<div class="fac${u.status !== 'Active' ? ' off' : ''}" data-em="${esc(u.email)}">
      <span class="av" style="cursor:default">${esc(initials(u.name))}</span>
      <div class="fi"><div><b>${esc(u.name)}</b>${u.viewer ? ' <span class="chip">Management view</span>' : ''}${u.status !== 'Active' ? ' <span class="chip warn">Paused</span>' : ''}</div>
        <div class="muted" style="font-size:12px;word-break:break-all">${esc(u.email)} · ${u.last_login ? 'last seen ' + esc(fmtDate(u.last_login)) : 'never signed in'}</div>
        <div class="fchips" style="margin-top:6px">${P.events.map((ev) => { const on = u.events.includes(ev.id); return `<button class="chip${on ? ' ok' : ''}" ${can ? `data-tg="${esc(ev.id)}" data-on="${on ? 1 : 0}"` : 'disabled'} title="${on ? 'Has access. Click to remove.' : 'No access. Click to give.'}">${on ? '✓' : '+'} ${esc(shortName(ev))}</button>`; }).join('')}</div></div>
      ${can ? `<div class="fa"><button class="btn sm ghost" data-fpv>👁 Preview</button><button class="btn sm ghost" data-fst="${u.status === 'Active' ? 0 : 1}">${u.status === 'Active' ? 'Pause access' : 'Resume'}</button></div>` : ''}</div>`;
  const staffOnly = P.staff_only.map((s) => { const ev = P.events.find((e) => e.id === s.event_id); return `<div class="fac off"><span class="av" style="cursor:default">${esc(initials(s.name))}</span><div class="fi"><div><b>${esc(s.name)}</b> <span class="chip">Listed, no portal login</span></div><div class="muted" style="font-size:12px;word-break:break-all">${esc(s.email)} · ${esc(s.note || '')}</div></div>${can && ev ? `<div class="fa"><button class="btn sm" data-give="${esc(s.email)}" data-nm="${esc(s.name)}" data-ev="${esc(ev.id)}">Give faculty access to ${esc(shortName(ev))}</button></div>` : ''}</div>`; }).join('');
  const link = (href, label, sub) => href ? `<a class="lkrow" href="${esc(href)}" target="_blank" rel="noopener"><b>${esc(label)}</b><span class="muted">${esc(sub)}</span><i>↗</i></a>` : '';
  show(`${topbar('admin')}<div class="wrap">
    <div class="eyebrow">${can ? 'Academic Head' : 'Management'}</div><h1 style="margin:8px 0 18px">${can ? 'Control room' : 'Overview'}</h1>
    <div class="grid cr-tiles">
      <div class="card stripe stat" style="--tc:var(--c1)"><div class="l">Waiting for you</div><div class="n" data-n="${data.requests.length}">0</div></div>
      <div class="card stripe stat" style="--tc:var(--c2)"><div class="l">Faculty</div><div class="n" data-n="${P.faculty.filter((u) => u.status === 'Active').length}">0</div></div>
      ${data.events.map((e, i) => `<div class="card stripe stat" style="--tc:var(--c${i + 3})"><div class="l">${esc(shortName(e))}</div><div class="n" data-n="${e.students}">0</div><div class="muted" style="font-size:12px;font-weight:700">students · ${e.approved}/${e.assets} approved</div></div>`).join('')}
    </div>
    <div class="grid cr-cols">
      <div>
        <span class="sec" data-c="3">Productions</span><div class="card"><div style="display:grid;gap:14px" id="prods">${prods}</div></div>
        <span class="sec" data-c="2">Faculty</span><div class="card"><p class="muted" style="margin:0 0 12px;font-size:13px">${can ? 'Tap a production to give or take away access. Faculty see only the productions ticked here.' : 'Who has access to which production.'}</p><div id="facList" style="display:grid;gap:12px"></div>${staffOnly ? `<div style="display:grid;gap:12px;margin-top:12px" id="staffOnly">${staffOnly}</div>` : ''}${can ? '<button class="btn sm" id="facAdd" style="margin-top:14px">+ Add faculty</button>' : ''}</div>
      </div>
      <div>
        <span class="sec" data-c="4">Waiting for you</span><div class="card"><div style="display:grid;gap:12px" id="rqs">${rq}</div></div>
        ${can && L.LinkAdminSheet ? `<span class="sec" data-c="5">Sheets and links</span><div class="card"><div class="lklist">${link(L.LinkAdminSheet, 'Admin sheet', 'ZICA Production Portal · private, all data')}${link(L.LinkFacultySheet, 'Faculty workbook', 'Artist Production Tracker · shots, same data as the portal')}${link(L.LinkAuditTab, 'File Audit', 'Where every Drive file sits')}${link(L.LinkBridgeScript, 'Bridge script', 'Apps Script editor · ZICA Bridge')}${link(location.origin + location.pathname, 'Live portal', 'This site')}</div><div id="syncBox" class="muted" style="font-size:13px;font-weight:700;margin-top:12px"></div></div>` : ''}
        ${can ? `<span class="sec" data-c="5">Footer credit links</span><div class="card" id="crEd"><p class="muted" style="margin:0 0 10px;font-size:13px">Shown at the bottom of every page: “Designed &amp; developed for ZICA Pune Kothrud · by Chaitanya Jadkar, Academic Head”. An empty box hides that icon. Links must start with https://</p>
          <div class="crgrid">${[['org', 'ZICA Pune Kothrud'], ['me', 'Chaitanya Jadkar']].map(([g, t]) => `<div><b>${t}</b>${['web', 'mail', 'yt', 'ig', 'li', 'fb'].filter((k) => !(g === 'me' && k === 'web')).map((k) => `<label class="crrow"><span>${CRN[k]}</span><input data-cr="${g}.${k}" placeholder="${k === 'mail' ? 'name@gmail.com' : 'https://…'}"></label>`).join('')}</div>`).join('')}</div>
          <div class="row" style="gap:8px;margin-top:10px"><button class="btn ok sm" id="crSave">Save footer links</button><span class="muted" id="crMsg" style="font-size:13px;font-weight:700"></span></div></div>` : ''}
        <span class="sec" data-c="4">Who sees what</span><div class="card who3">
        <div class="row"><span class="chip br">Admin</span><span>Everything, including exam photos and videos. ${P.admins ? P.admins.length : 3} accounts only.</span></div>
        <div class="row"><span class="chip">Faculty</span><span>Only the productions ticked above. Never exam material, never the Admin sheet.</span></div>
        <div class="row"><span class="chip ok">Student</span><span>Only the productions they are approved for, and their own work.</span></div>
        <div class="row"><span class="chip">Management</span><span>View only. No controls.${P.viewers?.length ? ' (' + P.viewers.map(esc).join(', ') + ')' : ''}</span></div></div>
      </div>
    </div></div>`, () => {
    wireTop(); chatSync();
    if ($('#crEd')) { loadCredit(true).then((c) => { $$('[data-cr]').forEach((i) => { const [g, k] = i.dataset.cr.split('.'); i.value = (c[g] || {})[k] || ''; }); });
      $('#crSave').onclick = async () => { const v = { org: {}, me: {} }; $$('[data-cr]').forEach((i) => { const [g, k] = i.dataset.cr.split('.'); v[g][k] = i.value.trim(); });
        $('#crSave').disabled = true; const { data, error } = await sb.rpc('prod_site_credit_set', { p_v: v }); $('#crSave').disabled = false;
        if (error || !data?.ok) { $('#crMsg').textContent = data?.error || 'Could not save.'; return; } CREDIT = data.v; paintCredit(); $('#crMsg').textContent = 'Saved. The footer is updated everywhere.'; }; }
    const paintPeople = () => {
      $('#facList').innerHTML = P.faculty.map(facCard).join('') || '<p class="muted" style="margin:0;font-weight:700">No faculty yet.</p>';
      $$('#prods [data-pf]').forEach((d) => { const names = facOf(d.dataset.pf).map((u) => u.name); d.innerHTML = `<span class="muted" style="font-size:13px;font-weight:700">Faculty: ${names.length ? esc(names.join(', ')) : 'nobody yet'}</span>`; });
    };
    paintPeople();
    $$('#rqs [data-act]').forEach((b) => b.addEventListener('click', async () => {
      const row = b.closest('.rq'); const act = decAct(b); $$('button,select', row).forEach((x) => { x.disabled = true; });
      const { data: r, error: er } = await sb.rpc('prod_admin_decide', { p_id: +row.dataset.id, p_decision: act });
      if (er || !r?.ok) { toast(r?.error || 'Something went wrong. Please try again.'); $$('button,select', row).forEach((x) => { x.disabled = false; }); return; }
      const bb = b.getBoundingClientRect(); if (act.startsWith('approve')) confetti(bb.left + 30, bb.top);
      row.style.transition = '.4s'; row.style.opacity = '0'; row.style.transform = 'translateX(30px)'; setTimeout(() => row.remove(), 400);
      toast(decMsg(act));
    }));
    $('#prods').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-save]'); if (!b) return;
      const row = b.closest('.pcard'), d = $('input[type=date]', row).value; if (!d) { toast('Pick a date first.'); return; }
      b.disabled = true; const { data: r } = await sb.rpc('prod_admin_set_end', { p_event: b.dataset.save, p_end: d }); b.disabled = false;
      if (!r?.ok) { toast(r?.error || 'Could not save the date.'); return; }
      const ev = ME.events.find((x) => x.id === b.dataset.save); if (ev) ev.end = r.end; delete HOMES[b.dataset.save];
      const bb = b.getBoundingClientRect(); confetti(bb.left + 30, bb.top); toast('End date saved: ' + fmtDate(r.end));
    });
    $('#prods').addEventListener('change', (e) => { const s = e.target.closest('[data-pvev]'); if (s && s.value) location.hash = '#/e/' + s.dataset.pvev + '/as/' + encodeURIComponent(s.value); });
    $('#facList').addEventListener('click', async (e) => {
      const row = e.target.closest('.fac'); if (!row) return; const u = P.faculty.find((x) => x.email === row.dataset.em); if (!u) return;
      const tg = e.target.closest('[data-tg]'), st = e.target.closest('[data-fst]'), pv = e.target.closest('[data-fpv]');
      if (tg) {
        const on = tg.dataset.on === '1', ev = evOf(tg.dataset.tg);
        if (!confirm(`${on ? 'Take away' : 'Give'} ${u.name}'s access to ${shortName(ev)}?`)) return;
        tg.disabled = true; const r = await rpcDo('prod_admin_faculty_set', { p_email: u.email, p_event: ev.id, p_on: !on }); if (!r) { tg.disabled = false; return; }
        u.events = r.events; u.all = false; toast(on ? 'Access removed.' : 'Access given.'); paintPeople(); return;
      }
      if (st) { const on = st.dataset.fst === '1'; if (!confirm(`${on ? 'Resume' : 'Pause'} ${u.name}'s portal access?`)) return; const r = await rpcDo('prod_admin_faculty_status', { p_email: u.email, p_active: on }); if (r) { u.status = r.status; toast(on ? 'Resumed.' : 'Paused. They can no longer open the portal.'); paintPeople(); } return; }
      if (pv) { if (!u.events.length || u.status !== 'Active') { toast('Give them a production first.'); return; } location.hash = '#/e/' + u.events[0] + '/as/' + encodeURIComponent(u.email); }
    });
    const addModal = (pre = {}) => modal(`<h3 style="margin-bottom:6px">${pre.email ? 'Give faculty access' : 'Add faculty'}</h3><p class="muted" style="margin:0 0 12px;font-size:13px">They sign in with this Google account. They see only the production you choose.</p>
      <div class="shform"><label class="wide">Name<input id="fnName" maxlength="80" value="${esc(pre.name || '')}" placeholder="e.g. Mr. Full Name"></label><label class="wide">Google e-mail<input id="fnMail" type="email" value="${esc(pre.email || '')}" placeholder="name@gmail.com"${pre.email ? ' readonly' : ''}></label>
      <label class="wide">Production<select id="fnEv">${P.events.map((ev) => `<option value="${esc(ev.id)}"${ev.id === pre.ev ? ' selected' : ''}>${esc(shortName(ev))}</option>`).join('')}</select></label></div>
      <div class="row" style="gap:8px;margin-top:14px"><button class="btn" id="fnGo">Add</button><button class="btn ghost" data-x>Cancel</button></div>`, (o, close) => {
      $('#fnGo', o).addEventListener('click', async (e) => { const b = e.currentTarget; b.disabled = true; const r = await rpcDo('prod_admin_faculty_add', { p_email: $('#fnMail', o).value, p_name: $('#fnName', o).value, p_event: $('#fnEv', o).value }); if (!r) { b.disabled = false; return; } close(); toast('Added. They can sign in now.'); viewAdmin(); });
    });
    $('#facAdd')?.addEventListener('click', () => addModal());
    $('#staffOnly')?.addEventListener('click', (e) => { const g = e.target.closest('[data-give]'); if (g) addModal({ email: g.dataset.give, name: g.dataset.nm, ev: g.dataset.ev }); });
    if (can && $('#syncBox')) sb.rpc('prod_sync_status').then(({ data: sy }) => {
      const box = $('#syncBox'); if (!box) return; const T = sy?.targets || [], ago = (t) => { const m = Math.round((Date.now() - new Date(t).getTime()) / 60000); return m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
      box.innerHTML = ['faculty', 'admin'].map((key) => { const t = T.find((x) => x.target === key), nm = key === 'faculty' ? 'Faculty workbook' : 'Admin sheet'; return !t ? `${nm}: not synced yet` : t.last_error ? `<span style="color:var(--bad)">${nm}: ⚠ ${esc(String(t.last_error).slice(0, 90))}</span>` : `${nm}: synced ${t.last_ok_at ? esc(ago(t.last_ok_at)) : 'never'} ✓`; }).join('<br>') + '<div><button class="btn sm ghost" id="crSync" style="margin-top:8px">Sync sheets now</button></div>';
      $('#crSync').addEventListener('click', async (e) => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Syncing…'; try { const r = await bridge('sync', { force: true }); toast(r?.busy ? 'A sync is already running.' : 'Sheets are up to date.'); } catch (er) { toast(String(er.message || 'Sync did not work.').slice(0, 120)); } b.disabled = false; b.textContent = 'Sync sheets now'; });
    });
  });
}

/* ---------- routing ---------- */
async function load() {
  const { data, error } = await sb.rpc('prod_me'); if (error || !data?.ok) throw error || new Error('me failed');
  ME = data;
}
async function viewLevelZero(ev, ep) {
  setWorld('nx'); show(`${topbar('home')}<section class="nx" style="display:grid;place-items:center"><p class="nx-eb">ENTERING LEVEL ZERO…</p></section>`);
  try {
    const m = await import('./levelzero.js?v=102'); if (ep !== EPOCH) return;
    const stop = await m.mount({ sb, event: ev, pubUrl, driveUp: (f, meta, onP) => lzIdeaVideo(ev.id, f, meta, onP), refUp: (asset, kind, f, onP) => lzRefUp(ev.id, asset, kind, f, onP), onExit: () => { LIVE.lz = null; location.hash = '#/'; } });
    if (ep !== EPOCH) { stop(); return; } LIVE.lz = stop; creditMini(true); if (PREVIEW) chatDestroy(); else chatSync(ev.id);
  } catch (e) { console.error('Level Zero', e); toast('Level Zero could not open. Please refresh.'); }
}
async function route() {
  stopLive(); EPOCH++; const ep = EPOCH;
  const em = (location.hash || '').match(/^#\/e\/([^/]+)(?:\/as\/(.+))?$/); CUR_EV = em ? decodeURIComponent(em[1]) : null;
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { ME = null; PREVIEW = null; return viewLogin(); }
  if (!ME) { viewLoading(); try { await load(); } catch (e) { return viewLogin('We could not reach the portal. Check your internet and try again.'); } }
  if (ME.role === 'none') return viewGate();
  const h = location.hash || '#/';
  let want = null;   // read-only "view as" for the Academic Head
  if (em && em[2] && ME.role === 'admin') {
    const P = await ensurePeople(); if (ep !== EPOCH) return; const mail = decodeURIComponent(em[2]).toLowerCase(), fac = P?.faculty.find((x) => x.email === mail), u = fac || P?.students.find((x) => x.email === mail);
    if (!u) { toast('Could not open that preview.'); location.hash = '#/e/' + em[1]; return; }
    want = { email: u.email, name: u.name, role: fac ? 'Faculty' : 'Student' };
  }
  if ((PREVIEW?.email || '') !== (want?.email || '')) { HOMES = {}; Object.keys(ROS).forEach((k) => delete ROS[k]); }
  PREVIEW = want;
  if (em) { const id = decodeURIComponent(em[1]), ev = (ME.events || []).find((x) => x.id === id); if (ev && kindOf(ev) === 'lz' && !em[2]) return viewLevelZero(ev, ep); return viewEvent(id); }
  if (h === '#/admin' && (ME.role === 'admin' || ME.role === 'viewer')) return viewAdmin();
  if (h === '#/request') return viewGate();
  if (h === '#/lz-work') { const lz = (ME.events || []).find((x) => kindOf(x) === 'lz'); if (lz) return viewEvent(lz.id); }
  if (h === '#/classic') return viewHomeClassic();
  return viewHome();
}
addEventListener('hashchange', route);
sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN' && !ME) route(); if (ev === 'SIGNED_OUT') { ME = null; chatDestroy(); route(); } });
route();
