/* LEVEL ZERO · the Unreal batch's idea map.
   Rendered inside a shadow root, so its look never leaks into the rest of the portal (and the portal's styles never leak in).
   Data lives in Supabase (prod.lz_* tables, prod_lz_* functions); pictures and videos in the public portal-media bucket under lz/<event>/. */
import { openCampfire, mountFlame } from './campfire.js?v=90';
import { ic } from './icons.js?v=90';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const G = { leaf: '<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l8-8"/>', face: '<circle cx="12" cy="9" r="4.5"/><path d="M4.5 21c1-4 4-6 7.5-6s6.5 2 7.5 6"/>', cube: '<path d="M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10"/>', check: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h16M12 4v16"/>', bone: '<path d="M8 8l8 8"/><circle cx="6" cy="7" r="2"/><circle cx="7" cy="5" r="2"/><circle cx="18" cy="17" r="2"/><circle cx="17" cy="19" r="2"/>', run: '<circle cx="14" cy="4.5" r="2"/><path d="M9 21l3-6-3-3 3-4 3 3h3M12 15l3 2v4M3 11h4M2 15h5"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>', spark: '<path d="M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z"/>', nodes: '<rect x="2.5" y="4" width="7" height="5" rx="1"/><rect x="14.5" y="15" width="7" height="5" rx="1"/><path d="M9.5 6.5H12v11h2.5"/>', grid: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>', win: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M6 7h1"/>', pen: '<path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"/>', clap: '<path d="M4 10h16v10H4zM4 10l2-5h14l-2 5M9 5l-2 5M14 5l-2 5"/>', heart: '<path d="M12 20s-7.5-4.6-7.5-10.4A4.1 4.1 0 0 1 12 7.2a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>', wave: '<path d="M3 12c2.2-4 4.4 4 6.6 0s4.4 4 6.6 0 2.6-2 4.8-1"/>', nope: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', note: '<path d="M4 5h16v11H9l-5 4z"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>' };
const ico = (g) => `<svg class="i" viewBox="0 0 24 24">${G[g]}</svg>`;
/* hidden test switch for the living 3D world: ?world=1 turns it on (remembered on this device), ?world=0 turns it off. Students never load it. */
const WORLD_ON = (() => { try { const m = location.search.match(/[?&]world=([01])/); if (m) localStorage.setItem('zw-world', m[1]); return localStorage.getItem('zw-world') === '1'; } catch (e) { return false; } })();
const LITDIM = { island: [640, 475], island_crystal: [558, 560], island_desert: [556, 560], island_ice: [560, 560], island_jungle: [560, 560], island_lava: [557, 560], island_tech: [551, 560], av0: [489, 900], av1: [350, 900], av2: [528, 900], av3: [373, 900], av4: [376, 900], av5: [440, 900], av6: [420, 900], av7: [530, 900], av8: [490, 900], av9: [384, 900] };
const LITON = WORLD_ON && !(matchMedia('(hover:none)').matches || innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) < 4);
const litHTML = (cls, n) => { const d = LITDIM[n]; if (!LITON || !d) return ''; const st = `aspect-ratio:${d[0]}/${d[1]};--li:url('${new URL(`lz/lit/${n}.webp?v=90`, import.meta.url).href}')`; return `<i class="${cls} lit l" style="${st}"></i><i class="${cls} lit r" style="${st}"></i>`; };
const CATS = { env: { n: 'Environment', c: '#4be39a', g: 'leaf', k: 'corridor lab hall room environment level forest atrium jungle island tree world terrain interior station bay floor waterfall observatory hub city ruin cave street house village temple' },
  chr: { n: 'Characters & animation', c: '#ff7ab6', g: 'face', k: 'character hero bust head sculpt anatomy animation run cycle rig rigging cloth cape mannequin pose creature face walk villain npc' },
  prp: { n: 'Props & materials', c: '#ffb35c', g: 'cube', k: 'prop jetpack table desk crate weapon gun sword vehicle car gadget robot companion material texture sphere armor armour' },
  bp: { n: 'Blueprints & gameplay', c: '#43d6e8', g: 'nodes', k: 'blueprint gameplay mechanic controller puzzle door logic checklist plan sprint loop interaction console core level-design quest' },
  lfx: { n: 'Lighting & VFX', c: '#ffd65c', g: 'sun', k: 'light lighting vfx explosion fire niagara particle fog glow smoke magic' },
  ui: { n: 'UI & audio', c: '#a98bff', g: 'win', k: 'ui ux hud screen menu inventory audio sound soundscape music sfx' },
  sty: { n: 'Story & cinematics', c: '#ff8a5c', g: 'clap', k: 'story storyboard beats script cinematic camera edit timeline shot trailer cutscene' } };
const CK = Object.keys(CATS);
function guessCat(t, fb = 'env') { const w = String(t).toLowerCase(); let best = fb, bs = 0; CK.forEach((k) => { const s = CATS[k].k.split(' ').reduce((a, x) => a + (w.includes(x) ? x.length : 0), 0); if (s > bs) { bs = s; best = k; } }); return best; }
const TRACKS = [['concept', 'Concept art', 'pen', '#ff9a3c'], ['char', 'Character design', 'face', '#ff7ab6'], ['model', '3D modelling', 'cube', '#ffb35c'], ['tex', 'Texturing', 'check', '#d29bff'], ['env', 'Environment', 'leaf', '#4be39a'], ['rig', 'Rigging', 'bone', '#ff6f91'], ['anim', 'Animation', 'run', '#ff8a5c'], ['light', 'Lighting', 'sun', '#ffd65c'], ['vfx', 'VFX · Niagara', 'spark', '#ffcf4a'], ['bp', 'Blueprints', 'nodes', '#43d6e8'], ['level', 'Level design', 'grid', '#7fe0c5'], ['ui', 'UI / UX', 'win', '#a98bff']];
const TR = Object.fromEntries(TRACKS.map((t) => [t[0], { n: t[1], g: t[2], c: t[3] }]));
const HEROES = [[1, 'Shadow Coder', 'Turns impossible ideas into blueprints'], [2, 'Iron Vanguard', 'Builds worlds that never fall'], [3, 'Sky Pilot', 'Flies camera paths no one else can'], [4, 'Street Artist', 'Paints story onto every surface'], [5, 'Bolt', 'The loyal robot sidekick'], [6, 'Dune Nomad', 'Explores every corner of the level'], [7, 'Arcanist', 'Conjures light, fire and magic'], [8, 'Cyber Ronin', 'Swift, precise, silent animator'], [9, 'Neon Muralist', 'Paints story onto every surface']];
const STAT = { Art: ['concept', 'char', 'model', 'tex', 'env', 'light', 'ui'], Tech: ['model', 'rig', 'vfx', 'bp', 'level', 'ui'], Motion: ['rig', 'anim', 'vfx', 'light'], Story: ['concept', 'char', 'env', 'level', 'anim'] };
// Unreal syllabus topics (tracker IDs) behind each path: a gadget gains a level for every topic the student acknowledges
const TOPIC_PATHS = { concept: ['T15', 'T17', 'T45'], char: ['T27', 'T28'], model: ['T04', 'T36', 'T40', 'T44'], tex: ['T05', 'T06'], env: ['T13', 'T14', 'T16', 'T37', 'T38', 'T39'], rig: ['T28', 'T29'], anim: ['T29', 'T30', 'T31', 'T42'], light: ['T07', 'T08', 'T09', 'T10', 'T11'], vfx: ['T24', 'T41'], bp: ['T18', 'T19', 'T20', 'T21', 'T22', 'T23'], level: ['T15', 'T16', 'T32', 'T33', 'T34', 'T35'], ui: ['T25', 'T26'] };
let SPOTLIGHT = '';   // automatic: the creator whose ideas received the most "Love it" right now (none while nobody has any)
const CATKEY = { 'Environment': 'env', 'Characters & Animation': 'chr', 'Props & Materials': 'prp', 'Blueprints & Gameplay': 'bp', 'Lighting & VFX': 'lfx', 'UI & Audio': 'ui', 'Story & Cinematics': 'sty' };
const CAT_ICON = { env: 'env', chr: 'char', prp: 'model', bp: 'bp', lfx: 'light', ui: 'ui', sty: 'concept' };              // the 3D gadget that stands for each branch
const CAT_PATHS = { env: ['env', 'level', 'model'], chr: ['char', 'anim', 'rig', 'model'], prp: ['model', 'tex', 'concept'], bp: ['bp', 'level'], lfx: ['light', 'vfx'], ui: ['ui', 'concept'], sty: ['concept', 'level', 'anim'] };   // who fits an asset
// hello voices: free, built into every browser; the device decides the exact voice, these presets pick the closest one
const VOICES = [['Warm', 'f', 1.08, 1], ['Bright', 'f', 1.3, 1.05], ['Calm', 'f', 0.98, 0.94], ['Friendly', 'm', 1, 1], ['Deep', 'm', 0.78, 0.95], ['Energetic', 'm', 1.08, 1.1], ['Robot', 'r', 1.55, 1.02]];
const HERO_G = { 1: 3, 2: 4, 3: 0, 4: 3, 5: 6, 6: 0, 7: 3, 8: 2, 9: 1 };   // default hello voice for each hero: male heroes speak in a male voice, female in a female one, Bolt as a robot
function pickVoice(g) {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang) || /^hi/i.test(v.lang)), F = /female|zira|samantha|victoria|karen|moira|tessa|veena|heera|aria|jenny|sonia|libby|natasha|susan|hazel|neerja|swara/i, M = /\bmale|david|daniel|alex|fred|rishi|ravi|guy|ryan|george|mark|prabhat|thomas|madhur/i;
  const rank = (v) => (/en-IN/i.test(v.lang) ? 10 : 0) + (/natural|neural/i.test(v.name) ? 4 : 0) + (/online/i.test(v.name) ? 1 : 0);   // Indian English first so names sound right, then the most natural (Edge: Neerja / Prabhat Natural)
  const pref = vs.filter((v) => (g === 'f' ? F : M).test(v.name) && !(g === 'f' ? /\bmale/i : /female/i).test(v.name)).sort((a, b) => rank(b) - rank(a));
  return pref[0] || vs.sort((a, b) => rank(b) - rank(a))[0] || null;
}
if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); }
const KEYART = { 'Srija Mitra': 'assets/lz/ka_srija.webp', 'Nayan Jadhav': 'assets/lz/ka_nayan.webp' };   // creators' own key art, shown softly behind their ideas            // the featured creator (gold ring and light beam); change here to rotate it
const initials = (n) => String(n || '?').split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const ISL = { jungle: ['Jungle', '#3dffb5'], crystal: ['Crystal', '#c08bff'], desert: ['Desert', '#ffb347'], ice: ['Ice', '#9fe8ff'], lava: ['Lava', '#ff6a2a'], tech: ['Tech', '#2fe6ff'] };
const accOf = (p) => (p && p.isle && ISL[p.isle] ? ISL[p.isle][1] : p && p.paths && p.paths.length && TR[p.paths[0]] ? TR[p.paths[0]].c : '#ff9a3c');
function avaHTML(a) {
  if (a && a.hero) return `<span class="ava" style="--a:${accOf(a)}"><img src="assets/lz/avp${a.hero}.webp" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;background:radial-gradient(circle at 50% 30%,#1b4a5c,#06131d 75%)"></span>`;
  if (a && a.holo) return `<span class="ava pend"><img src="assets/lz/avp0.webp" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;background:#06131d;opacity:.8"></span>`;
  const st = a && a.star;
  return `<span class="ava pend"><svg viewBox="0 0 200 200"><defs><radialGradient id="g${Math.random().toString(36).slice(2, 7)}" cx=".35" cy=".3"></radialGradient></defs><circle cx="100" cy="100" r="100" fill="${st ? '#3a2208' : '#0b2a38'}"/><text x="100" y="121" text-anchor="middle" font-family="Chakra Petch,sans-serif" font-weight="700" font-size="64" fill="${st ? '#ffe2a6' : '#dff8ff'}">${esc(initials(a && a.name))}</text></svg></span>`;
}

export async function mount({ sb, event, pubUrl, onExit, sound, driveUp, refUp }) {
  const host = document.createElement('div'); host.id = 'lzhost'; document.body.appendChild(host);
  const R = host.attachShadow({ mode: 'open' });
  const tpl = await fetch('assets/levelzero.html?v=96').then((r) => r.text());
  R.innerHTML = `<link rel="stylesheet" href="assets/levelzero.css?v=98">${tpl}`;
  document.documentElement.style.overflow = 'hidden';
  const hudFit = () => { const t = R.querySelector('#top'), c = R.querySelector('#chips'); if (!t) return; host.style.setProperty('--th', Math.round(t.getBoundingClientRect().height) + 'px'); host.style.setProperty('--chh', Math.round(c ? c.getBoundingClientRect().height : 38) + 'px'); };
  const hudRO = new ResizeObserver(hudFit); requestAnimationFrame(() => { ['#top', '#chips'].forEach((q) => { const e = R.querySelector(q); if (e) hudRO.observe(e); }); hudFit(); });
  const $ = (s) => R.querySelector(s), $$ = (s, r = R) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, PORT = innerWidth < 760, TOUCH = matchMedia('(hover:none)').matches;
  // phones, tablets and small laptops get the light engine: same look, far less work per frame
  const LITE = TOUCH || PORT || (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) < 4; host.classList.toggle('lite', LITE);
  const url = (p) => (!p ? '' : p.startsWith('gh:') ? p.slice(3) : p.startsWith('gd:') ? `https://drive.google.com/file/d/${p.slice(3)}/preview` : p.startsWith('blob:') ? p : pubUrl(p));
  let alive = true, raf = 0, poll = 0;
  /* ---------- preview ("view as") for the Academic Head: the real map, seen through someone else's eyes. Nothing is saved. ---------- */
  let PV = null, pvToast = 0;
  const WR = new Set(['prod_lz_asset_add', 'prod_lz_promote', 'prod_lz_demote', 'prod_lz_assign', 'prod_interest', 'prod_unassign', 'prod_lz_voice', 'prod_lz_profile_save', 'prod_lz_idea_add', 'prod_lz_vote', 'prod_lz_note_add', 'prod_lz_idea_cat', 'prod_lz_approve', 'prod_lz_idea_edit', 'prod_lz_idea_delete', 'prod_lz_admin_link', 'prod_admin_decide', 'prod_lz_profile_extra', 'prod_lz_herocheck']);
  const rpc = (fn, a) => (PV && WR.has(fn) ? Promise.resolve({ data: fake(fn, a), error: null }) : sb.rpc(fn, a));
  function fake(fn, a) {
    if (!pvToast++) toast('Preview: this works exactly like the real thing, but nothing is saved.');
    if (fn === 'prod_lz_profile_save') { PV.me = { hero: a.p_hero, paths: a.p_paths, project: a.p_project ?? PV.me?.project }; return { ok: true, roster: PV.rid }; }
    if (fn === 'prod_lz_vote') { PV.votes[a.p_idea] = a.p_v || null; const it = ITEMS.find((x) => x.id === a.p_idea) || {}; return { ok: true, love: it.love, may: it.may, no: it.no }; }
    if (fn === 'prod_lz_approve' || fn === 'prod_lz_promote' || fn === 'prod_lz_demote') { PV.ok[a.p_idea] = fn !== 'prod_lz_demote' && a.p_on !== false; return { ok: true, asset: 'NEW' }; }
    if (fn === 'prod_lz_voice') { PV.voice = a.p_voice; return { ok: true }; }
    if (fn === 'prod_lz_note_add') { (PV.notes[a.p_idea] = PV.notes[a.p_idea] || []).push(a.p_body); return { ok: true }; }
    if (fn === 'prod_lz_idea_add') { a.p_items.forEach((x) => PV.extra.push({ ...x, id: 'pv' + Math.random().toString(36).slice(2, 8), who: PV.rid ? 'r' + PV.rid : 'uPREVIEW', name: PV.name, mine: true, ok: false, love: 0, may: 0, no: 0, my: null, notes: 0, at: new Date().toISOString() })); return { ok: true, added: a.p_items.length }; }
    return { ok: true };
  }
  function applyPV(s) {
    if (!PV) return s;
    const t = JSON.parse(JSON.stringify(s)), K = ['', 'love', 'may', 'no'], r = t.roster.find((x) => x.id === PV.rid);
    t.cap = PV.role; t.roster_me = PV.rid; t.myname = PV.name; t.others = t.others.filter((o) => !o.mine);
    t.roster.forEach((x) => { x.mine = x.id === PV.rid; });
    if (r && PV.me) { r.hero = PV.me.hero; r.paths = PV.me.paths; r.claimed = true; }
    t.me = PV.me || (r && r.hero ? { hero: r.hero, paths: r.paths, project: r.project } : null);
    if (PV.role === 'student' && !PV.rid && PV.me) t.others.push({ key: 'uPREVIEW', name: PV.name, hero: PV.me.hero, paths: PV.me.paths, mine: true });
    t.ideas.forEach((i) => { i.mine = !!PV.rid && i.who === 'r' + PV.rid; if (i.my) i[K[i.my]]--; const v = PV.votes[i.id]; i.my = v || null; if (v) i[K[v]]++; if (i.id in PV.ok) i.ok = PV.ok[i.id]; i.notes += (PV.notes[i.id] || []).length; });
    t.ideas.push(...PV.extra.map((x) => ({ ...x, my: PV.votes[x.id] || null, love: PV.votes[x.id] === 1 ? 1 : 0, may: PV.votes[x.id] === 2 ? 1 : 0, no: PV.votes[x.id] === 3 ? 1 : 0, ok: !!PV.ok[x.id] })));
    return t;
  }
  const toast = (t) => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; R.appendChild(d); setTimeout(() => d.remove(), 3200); };

  /* ---------- sound: follows the NEXUS sound switch; wakes on first tap ---------- */
  let ac = null, sOn = (() => { try { return localStorage.getItem('zp-nxsnd') !== '0'; } catch (e) { return true; } })();
  const tone = (f, d = 0.09, g = 0.03, t0 = 0, ty = 'sine') => { if (!sOn || !ac) return; const t = ac.currentTime + t0, o = ac.createOscillator(), v = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + d + 0.03); };
  const sfx = { hover: () => { tone(620, 0.08, 0.018); tone(930, 0.06, 0.009, 0.03); }, open: () => { tone(440, 0.16, 0.035, 0, 'triangle'); tone(880, 0.22, 0.03, 0.07); tone(1320, 0.3, 0.02, 0.14); }, love: () => { tone(660, 0.12, 0.035); tone(990, 0.2, 0.03, 0.08); }, may: () => tone(520, 0.15, 0.03), no: () => tone(220, 0.18, 0.035, 0, 'triangle'), rise: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 0.025, i * 0.09)); }, gad: () => { tone(880, 0.08, 0.025); tone(1320, 0.12, 0.02, 0.05); } };
  const wake = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no audio */ } } if (ac && ac.state === 'suspended') ac.resume(); };
  R.addEventListener('pointerdown', wake, true);
  const paintSnd = () => { $('#snd').setAttribute('aria-pressed', sOn); $('#snd').setAttribute('aria-label', sOn ? 'Sound on' : 'Sound off'); $('#snd').innerHTML = `<svg class="i" viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/>${sOn ? '<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`; };
  $('#snd').onclick = () => { sOn = !sOn; try { localStorage.setItem('zp-nxsnd', sOn ? '1' : '0'); } catch (e) { /* ok */ } paintSnd(); }; paintSnd();

  /* ---------- state ---------- */
  let ACK = {};   // roster id -> acknowledged topic ids (from the Unreal tracker, via the bridge)
  let STORIES = [], ASSETS = [], ELIG = [], VOICE = {}, SAYAS = {}, ISLE = {}, CLIPS = {}, MY_ISLE = null, MY_CLIP = null, CODE = {};   // production assets on the tree, students who can be assigned (staff only), hello voice per creator
  const myTopics = () => ACK[S?.roster_me] || [];
  const pathLv = (tp, k) => 1 + (TOPIC_PATHS[k] || []).filter((t) => tp.includes(t)).length;
  let BLD = { rows: [] }; const hmm = (m) => { m = Math.round(+m || 0); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; };
  let OSTL = { now: [], day: [], n: 0 }; const OSTN = ['', 'Steel Perimeter', 'Emergency Release', 'Beneath the Steel', 'Perimeter Breach', 'The Unlocked Bulkhead', 'Waiting For The Lock', 'Secondary Security', 'The Heavy Bolt', 'The Sterile Corridor', 'Gravity of Iron', 'Concrete Under Tension', 'The Iron Breach', 'Iron Pursuit', 'Breath In The Dark', 'Under The Iron Weight'];
  let S = null, CAP = 'student', CREATORS = [], ITEMS = [], FOCUS = null, FILTER = 'all', TICK = null, barT = 0, onBar = false, LIVEI = 0, liveT = 0, HC = null, hcT = 0, FEED = { events: [], online: [], working: [] }, beatN = 0;
  const PODS = {}; CK.forEach((k) => { PODS[k] = []; });
  const world = $('#world'), stage = $('#stage'), svg = $('#svg');
  /* the production tree is built from parts (base, trunk, branches, crown, rings) so it can grow taller with the work and stay narrow on phones */
  const TS = PORT ? 0.8 : 1, TB = -360, WT = 130 * TS, RGR = 92 * TS, RB = (PORT ? 230 : 300) * TS;
  let TREE_CY = -900, TREE_TOP = -1800;
  /* production phase: ideas rest folded on each island; "Open ideas" fans them out and the islands make room */
  const OPENI = new Set(); let ALLI = false; try { ALLI = sessionStorage.getItem('lz-ideas') === 'all'; JSON.parse(sessionStorage.getItem('lz-open') || '[]').forEach((x) => OPENI.add(x)); } catch (e) { /* ok */ }
  const isOpen = (c) => ALLI || OPENI.has(c.id), PREVP = {};
  const saveOpen = () => { try { sessionStorage.setItem('lz-ideas', ALLI ? 'all' : ''); sessionStorage.setItem('lz-open', JSON.stringify([...OPENI])); } catch (e) { /* ok */ } };
  const BR = CK.map((k) => ({ k, x: 0, y: 0, side: 0 }));
  const KIT = {   // measured on the source pictures (pixels of the full-size PNGs)
    trunk: { w: 887, h: 1774, l: 130, r: 755 }, base: { w: 1600, h: 900, stump: [616, 963], top: 6, socket: [760, 615] }, crown: { w: 1254, h: 1254, bot: 1230, l: 347, r: 883, tip: 29 },
    br: [{ img: 'tk_br1', w: 1774, h: 887, cap: [18, 74], at: [1766, 532], line: [[28, 74], [118, 123], [208, 216], [298, 274], [388, 352], [478, 421], [568, 457], [658, 482], [748, 480], [838, 461], [928, 424], [1018, 413], [1108, 427], [1198, 462], [1288, 510], [1378, 554], [1468, 585], [1558, 632], [1648, 642], [1738, 577], [1764, 532]] },
      { img: 'tk_br2', w: 1774, h: 887, cap: [145, 111], at: [1737, 605], line: [[155, 111], [245, 101], [335, 95], [425, 99], [515, 115], [605, 144], [695, 187], [785, 244], [875, 299], [965, 284], [1055, 348], [1145, 413], [1235, 457], [1325, 485], [1415, 512], [1505, 548], [1595, 592], [1685, 613], [1735, 605]] }] };
  const hueOf = (hex) => { const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
  const fmtD = (d) => { try { return new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); } catch (e) { return d; } };
  async function fetchAssets() {
    try { const { data } = await rpc('prod_lz_assets', { p_event: event.id }); ASSETS = (data?.assets || []).map((a) => ({ ...a, cat: CATKEY[a.category] || 'env' })); ELIG = data?.eligible || []; } catch (e) { ASSETS = []; }
    try { const { data } = await rpc('prod_lz_stories', { p_event: event.id }); STORIES = data?.stories || []; } catch (e) { /* the campfire is a bonus */ }
    try { const { data } = await rpc('prod_lz_voices', { p_event: event.id }); VOICE = data?.voices || {}; SAYAS = data?.sayas || {}; ISLE = data?.islands || {}; CLIPS = data?.clips || {}; MY_ISLE = data?.mine_island || null; MY_CLIP = data?.mine_clip || null; } catch (e) { /* ok */ }
  }
  async function fetchAcks() { try { const { data } = await rpc('prod_lz_acks', { p_event: event.id }); ACK = {}; (data?.acks || []).forEach((a) => { ACK[a.id ?? a.rid] = a.topics || []; }); } catch (e) { /* levels are a bonus */ } }
  async function fetchState() { const { data, error } = await rpc('prod_lz_state', { p_event: event.id }); if (error || !data?.ok) throw new Error(data?.error || error?.message || 'Could not open Level Zero'); if (!REAL) REAL = data.cap; return applyPV(data); }
  let REAL = null;

  function profileFor(who) {   // avatar + project for a creator key
    if (who.startsWith('r')) { const r = S.roster.find((x) => 'r' + x.id === who); return r || {}; }
    return S.others.find((o) => o.key === who) || {};
  }
  function buildCreators() {
    const by = new Map();
    S.ideas.forEach((d) => { if (!by.has(d.who)) by.set(d.who, { id: d.who, name: d.name, items: [] }); by.get(d.who).items.push(d); });
    const loves = (c) => c.items.reduce((a, x) => a + (x.love || 0), 0), top = Math.max(0, ...[...by.values()].map(loves));
    SPOTLIGHT = top > 0 ? ([...by.values()].find((c) => loves(c) === top) || {}).name || '' : '';
    const L = [...by.values()].map((c) => { const p = profileFor(c.id), st = c.name === SPOTLIGHT; return { ...c, star: st, loves: loves(c), av: { hero: p.hero, paths: p.paths, name: c.name, star: st, isle: ISLE[c.id] }, title: p.project || (c.items[0] && CATS[c.items[0].cat].n + ' ideas') }; });
    L.sort((a, b) => b.items.length - a.items.length);
    const si = L.findIndex((c) => c.star); if (si > 0) { const [s] = L.splice(si, 1); L.splice(Math.min(1, L.length), 0, s); }
    /* design rule: Srija's island on the far left, the Academic Head's right beside it, alone on the first row */
    let PAIR = 0;
    { const ak = (S.others.find((o) => /Academic Head/.test(o.name || '')) || {}).key, a = L.find((c) => c.id === ak) || L.find((c) => /Academic Head|^Chaitanya Jadkar/i.test(c.name || '')), b = L.find((c) => /^Srija\b/i.test(c.name || ''));
      if (b) { L.splice(L.indexOf(b), 1); if (a) L.splice(L.indexOf(a), 1); L.unshift(...(a ? [b, a] : [b])); PAIR = a ? 2 : 0; } }
    const per = PORT ? 5 : 4, hw = (c) => (PORT ? 118 : 146) + (isOpen(c) ? Math.max(1, Math.ceil(Math.ceil(c.items.length / 2) / per)) * (170 + 44) + 40 : 70);
    if (PORT) L.forEach((c, i) => { c.x = i % 2 ? 300 : -300; c.y = 360 + Math.floor(i / 2) * 800; });
    else { const rows = []; let i = 0; if (PAIR) { rows.push(L.slice(0, PAIR)); i = PAIR; } for (; i < L.length; i += 3) rows.push(L.slice(i, i + 3));
      const W0 = rows.map((row) => row.map(hw).reduce((a, h) => a + 2 * h, 0) + (row.length - 1) * 90), Wmax = Math.max(...W0);
      rows.forEach((row, r) => { const H = row.map(hw); let x = PAIR && r === 0 ? -Wmax / 2 : -W0[r] / 2;   // the first pair starts at the far left edge of the map
        row.forEach((c, k) => { x += H[k]; c.x = Math.round(x); c.y = 420 + r * 880; x += H[k] + 90; }); }); }
    L.forEach((c) => { const p = PREVP[c.id]; c.ax = p ? p[0] : c.x; c.ay = p ? p[1] : c.y; });   // islands glide to their new place
    return L;
  }
  function cardSize(it) { const a = (it.w || 4) / (it.h || 3), w = a > 1.25 ? 170 : a > 0.9 ? 132 : 108; const h = Math.min(170, Math.round(w / a)); return [Math.round(h * a), h]; }
  const thumb = (it) => url(it.thumb || it.path);
  const mediaHTML = (it, big) => (it.kind === 'video' && String(it.path).startsWith('gd:')
    ? (big ? `<iframe class="gdv" src="${esc(url(it.path))}" allow="autoplay; fullscreen" allowfullscreen title="${esc(it.t)}"></iframe>` : `<img src="${esc(thumb(it))}" alt="${esc(it.t)}" draggable="false" loading="lazy"><i class="gdplay">▶</i>`)
    : it.kind === 'video'
    ? (big ? `<video src="${esc(url(it.path))}" poster="${esc(thumb(it))}" muted loop playsinline controls autoplay preload="auto"></video>` : `<img src="${esc(thumb(it))}" alt="${esc(it.t)}" draggable="false" loading="lazy" decoding="async"><i class="gdplay">▶</i>`)   // cards show the poster: no video downloads until it is opened
    : `<img src="${esc(big ? url(it.path) : thumb(it))}" alt="${esc(it.t)}" draggable="false" loading="lazy" decoding="async">`);

  let SEEN = new Set();
  function clearWorld() { CREATORS.forEach((c) => { PREVP[c.id] = [c.ax ?? c.x, c.ay ?? c.y]; }); ITEMS.forEach((i) => SEEN.add(i.id)); $$('.cr,.it,.plate,.islw', world).forEach((e) => e.remove()); ITEMS = []; CK.forEach((k) => { PODS[k] = []; }); }
  function render(keepCam) {
    CODE = {}; [...S.ideas].filter((d) => typeof d.id === 'number').sort((a, b) => a.id - b.id).forEach((d, i) => { CODE[d.id] = 'IDEA-' + String(i + 1).padStart(3, '0'); });
    clearWorld(); CREATORS = buildCreators();
    CREATORS.forEach((c) => addCreator(c));
    podsFromAssets(); rail(); chips(); applyFilter(); nudge(); cta(); paintCF(); $('#boardB').hidden = !isStaff(); $('#planB').hidden = !PLANOK || !!PV; if (!planChk.done) planChk(); if (!render.once) { render.once = 1; setTimeout(heroCheck, 2500); setTimeout(newHero, 6000); } quests();
    if (FOCUS) { const f = ITEMS.find((x) => x.id === FOCUS.id); FOCUS = f || null; } paintBar();
    if (!keepCam) fitTo(ALLI ? bounds(1) : treeB());
  }
  function addCreator(c) {
    const el = document.createElement('div'); el.className = 'cr' + (c.star ? ' star' : ''); c.el = el;
    const ka = KEYART[c.name] || (c.items.find((x) => x.kind === 'image') ? thumb(c.items.find((x) => x.kind === 'image')) : '');
    if (ka) { const pl = document.createElement('div'); pl.className = 'plate'; c.pl = pl; pl.style.cssText = `background-image:url('${ka}');transform:translate(${c.x}px,${c.y}px)` + (KEYART[c.name] ? '' : ';filter:blur(6px) saturate(1.2);opacity:.3'); world.insertBefore(pl, world.firstChild.nextSibling); }
    const iw = document.createElement('div'); iw.className = 'islw'; iw.className = 'islw' + (c.av.isle ? ' new' : ''); iw.innerHTML = `<span class="isl"></span><img class="isle" src="assets/lz/${c.av.isle ? 'island_' + c.av.isle : 'island'}.webp" alt="">${litHTML('isle', c.av.isle ? 'island_' + c.av.isle : 'island')}`; world.insertBefore(iw, world.firstChild.nextSibling); c.isl = iw; const ph = (-Math.random() * 7).toFixed(2) + 's'; iw.style.setProperty('--ph', ph); el.style.setProperty('--ph', ph); if (c.av.isle) el.classList.add('onisle');
    const lv = ACK[c.id.slice(1)] && c.id[0] === 'r' ? 1 + ACK[c.id.slice(1)].length : 0;
    el.innerHTML = `<div class="cr-in"><div class="nplate"><div class="cr-n">${esc(c.name)}</div><div class="cr-p">${esc(c.title || '')}</div><div class="chips">${c.star ? '<span class="chip g">' + ico('star') + 'Spotlight · most loved</span>' : ''}<span class="chip">${c.items.length} idea${c.items.length === 1 ? '' : 's'}</span>${lv ? `<span class="chip g">Level ${lv}</span>` : ''}${c.av.hero ? '' : '<span class="chip">Avatar pending</span>'}</div>${c.items.length ? `<button type="button" class="ideab${isOpen(c) ? ' on' : ''}" data-ideas="${esc(c.id)}" aria-expanded="${isOpen(c)}"><span class="ib-g"></span>${isOpen(c) ? `✕ Fold ideas` : `<i>💡</i> Open ideas <b>${c.items.length}</b>`}</button>` : ''}</div>
      <div class="stand" data-c="${esc(c.id)}" style="--a:${accOf(c.av)}"><span class="aura"></span><span class="aring"></span>${c.av.hero ? `<img class="fig" src="assets/lz/av${c.av.hero}.webp" alt="${esc(c.name)}">${litHTML('fig', 'av' + c.av.hero)}` : `<img class="fig holo" src="assets/lz/av0.webp" alt=""><b class="ini">${esc(initials(c.name))}</b>`}<span class="bub"></span></div></div>`;
    el.querySelector('.stand').addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') { greet(c); heroCard(c, el.querySelector('.stand')); } });
    el.querySelector('.stand').addEventListener('pointerleave', () => heroCardOff());
    el.querySelector('.ideab')?.addEventListener('click', (e) => { e.stopPropagation(); if (moved) return; if (isOpen(c)) { if (ALLI) { ALLI = false; CREATORS.forEach((o) => o !== c && OPENI.add(o.id)); } OPENI.delete(c.id); } else OPENI.add(c.id); saveOpen(); sfx.rise(); render(true); paintIdeasAll(); flyTo(c.x, c.y, Math.min(cam.z, PORT ? 0.45 : 0.6)); });
    world.appendChild(el);
    const SZ = c.items.map((d) => cardSize(d)), per = PORT ? 5 : 4, slots = [];   // ideas stand in columns beside the hero, never over the face
    [-1, 1].forEach((sd) => { const idx = c.items.map((_, i) => i).filter((i) => (i % 2 ? -1 : 1) === sd), cols = [];
      idx.forEach((i, k) => { (cols[Math.floor(k / per)] = cols[Math.floor(k / per)] || []).push(i); });
      let off = PORT ? 118 : 146;
      cols.forEach((col, ci) => { const tot = col.reduce((a, i) => a + SZ[i][1] + 30, -30), wmax = Math.max(...col.map((i) => SZ[i][0])); let y = c.y - 40 - tot / 2 + (ci % 2) * 40;
        col.forEach((i, r) => { const [w, h] = SZ[i]; slots[i] = [c.x + sd * (off + w / 2 + (r % 2) * 10), y + h / 2]; y += h + 30; }); off += wmax + 44; }); });
    c.items.forEach((d, i) => {
      const it = { ...d, who: c }; [it.cw, it.ch] = SZ[i];
      it.bx = slots[i][0]; it.by = slots[i][1]; it.x = c.x; it.y = c.y;
      Object.assign(it, { ph: Math.random() * 6.28, fq: 0.5 + Math.random() * 0.4, s: 1, sv: 0, ts: 1, dx: 0, dy: 0, vx: 0, vy: 0, iz: 1, born: SEEN.has(it.id) ? 0 : performance.now() + 300 + ITEMS.length * 40 });
      const b = document.createElement('button'); b.type = 'button'; b.className = 'it'; b.style.setProperty('--c', CATS[it.cat].c); b.setAttribute('aria-label', `${it.t} by ${c.name}`);
      b.innerHTML = `<span class="rip"></span><span class="card" style="width:${it.cw}px;height:${it.ch}px">${mediaHTML(it)}<span class="sh" style="animation-delay:${(-Math.random() * 8).toFixed(1)}s"></span><span class="bdg"></span><span class="qr"><i data-q="1" title="Love it">${ico('heart')}</i><i data-q="2" title="Maybe">${ico('wave')}</i><i data-q="3" title="Not for us">${ico('nope')}</i></span><span class="cap">${esc(it.t)}<small>${CODE[it.id] ? esc(CODE[it.id]) + ' · ' : ''}${esc(CATS[it.cat].n)} · ${esc(it.src)}</small></span></span>`;
      b.style.transform = `translate(${c.x}px,${c.y}px) scale(.01)`; it.el = b; it.tuck = !isOpen(c); if (it.tuck) b.classList.add('tuck'); else if (OPENI.has(c.id) || ALLI) it.born = performance.now() + 60 + i * 45; world.appendChild(b); ITEMS.push(it); wireItem(it); paintCard(it);
    });
  }
  function wireItem(it) {
    const d = it.el, media = () => d.querySelector('img,video');
    d.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch' || ptr.size) return; hover(it, true); });
    d.addEventListener('pointerleave', (e) => { if (e.pointerType === 'touch') return; hover(it, false); });
    d.addEventListener('pointermove', (e) => { if (!it.hv) return; const r = d.querySelector('.card').getBoundingClientRect(), m = media(); if (m) m.style.transformOrigin = `${((e.clientX - r.left) / r.width * 100).toFixed(1)}% ${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`; });
    d.addEventListener('click', (e) => { const q = e.target.closest('[data-q]'); if (q) { e.stopPropagation(); if (CAP !== 'viewer') vote(it, +q.dataset.q); return; } if (moved) return; if (TOUCH && !it.hv) { ITEMS.forEach((x) => x !== it && x.hv && hover(x, false)); hover(it, true); return; } openView(it); });
  }
  function barClear() { FOCUS = null; ITEMS.forEach((x) => x.el.classList.remove('simon')); $('#notes').classList.remove('on'); paintBar(); }
  function barLater() { clearTimeout(barT); if (TOUCH) return; barT = setTimeout(() => { if (!alive || onBar || !FOCUS || FOCUS.hv || $('#notes').classList.contains('on') || R.activeElement?.closest?.('#bar,#notes')) return barLater(); barClear(); }, 5000); }
  function hover(it, on) {
    if (it.hv === on) return; it.hv = on; it.el.classList.toggle('hov', on); if (on) clearTimeout(barT); else if (FOCUS === it) barLater();
    if (on) { it.ts = Math.min(4, Math.max(2, 320 / (Math.max(it.cw, it.ch) * cam.z))); it.el.style.setProperty('--k', (1 / it.ts).toFixed(3)); setFocus(it); sfx.hover(); ripple(it); }
    else { it.ts = 1; it.iz = 1; const m = it.el.querySelector('img,video'); if (m) m.style.transform = ''; ripple(it); }
  }
  function ripple(it) { const r = document.createElement('span'); r.className = 'ring'; it.el.appendChild(r); setTimeout(() => r.remove(), 1100); }
  const isFav = (it) => { const t = it.love + it.may + it.no; return t >= 5 && it.love / t >= 0.6; };
  function paintCard(it) { $$('[data-q]', it.el).forEach((q) => q.classList.toggle('on', +q.dataset.q === it.my)); it.el.querySelector('.bdg').innerHTML = (it.my ? `<span class="myr r${it.my}" title="Your reaction">${['', '♥', '〜', '⊘'][it.my]} You</span>` : '') + (it.ok ? '<span class="gd">▲ In production</span>' : '') + (isFav(it) ? '<span class="fv" title="Batch favourite">♥ Fav</span>' : ''); it.el.classList.toggle('ok', !!it.ok); clearTimeout(paintCard.t); paintCard.t = setTimeout(() => { if (alive && S) quests(); }, 250); }

  /* ---------- production tree ---------- */
  const PWW = PORT ? 160 : 190, PHH = PORT ? 150 : 160;
  const LHW = {}; let LINV0 = 0;   // half the on-screen width of each branch label, in world units: asset cards start beyond it
  const perRow = (b, n) => (!b.side ? Math.min(4, Math.max(1, n)) : PORT ? 2 : n > 15 ? 6 : n > 8 ? 5 : n > 4 ? 4 : 3);
  function podPos(k, j) {   // asset cards hang beside their ring: outward on the sides, above the top ring
    const b = BR.find((x) => x.k === k), n = PODS[k].length, per = perRow(b, n);
    if (!b.side) { const col = j % per, row = Math.floor(j / per), cols = Math.min(per, n - row * per); return { x: (col - (cols - 1) / 2) * PWW, y: b.y - RGR - 100 - row * PHH }; }
    const col = j % per, row = Math.floor(j / per), rows = Math.ceil(n / per);
    return { x: b.x + b.side * (Math.max(RGR + 34, 150, (LHW[k] || 0) + 30) + PWW / 2 + col * PWW), y: b.y + 10 + (row - (rows - 1) / 2) * PHH };
  }
  let KITEL = null;
  function layoutTree(counts) {   // levels grow with the number of asset cards; phones get one branch per level
    const LV = PORT ? [['lfx'], ['ui'], ['prp'], ['bp'], ['env'], ['chr']] : [['lfx', 'ui'], ['prp', 'bp'], ['env', 'chr']];
    const st = WT / (KIT.trunk.r - KIT.trunk.l), sb = WT / (KIT.base.stump[1] - KIT.base.stump[0]), sc = WT / (KIT.crown.r - KIT.crown.l);
    let y = TB - 30 * TS, side = -1; const parts = [];
    LV.forEach((lv, li) => {
      const rows = Math.max(1, ...lv.map((k) => { const b = BR.find((x) => x.k === k), n = counts[k] || 0; return Math.ceil(n / perRow({ side: 1 }, n)) || 1; }));
      const h = Math.max(2 * RGR + 110 * TS, rows * PHH + 50);
      lv.forEach((k, j) => {
        const sd = lv.length === 2 ? (j ? 1 : -1) : (side = -side), vi = parts.length, kb = KIT.br[(li + j) % 2], len = RB * [1, 0.9, 1.08, 0.95, 1.04, 0.88][vi % 6], s = len / (kb.at[0] - kb.cap[0]);
        const th0 = [7, -3, 10, 2, -5, 5][vi % 6], rot = -sd * th0, rr = rot * Math.PI / 180, R = (dx, dy) => [dx * Math.cos(rr) - dy * Math.sin(rr), dx * Math.sin(rr) + dy * Math.cos(rr)];
        const ringY = y - h / 2, dCap = R(sd * len, (kb.cap[1] - kb.at[1]) * s), ax = sd * (WT / 2 - 34 * TS), ay = ringY + RGR * 0.25 - dCap[1];
        const b = BR.find((x) => x.k === k); Object.assign(b, { x: ax + dCap[0] + sd * RGR * 0.78, y: ringY, side: sd });
        parts.push({ t: 'br', kb, s, ax, ay, sd, k, rot, R });
      });
      y -= h;
    });
    const trunkTop = y - 20 * TS, crownTop = trunkTop + 6 - KIT.crown.bot * sc, tipY = crownTop + KIT.crown.tip * sc;
    const top = BR.find((b) => b.k === 'sty'); Object.assign(top, { x: 0, y: tipY - RGR * 0.35, side: 0 });
    const nTop = counts.sty || 0, topRows = Math.ceil(nTop / 4);
    TREE_TOP = top.y - RGR - (nTop ? 100 + (topRows - 1) * PHH + 90 : 40) - 80; TREE_CY = (TREE_TOP + TB + 300 * TS) / 2;
    return { st, sb, sc, trunkTop, crownTop, parts };
  }
  function drawTree(counts) {
    const G = layoutTree(counts || {}), { st, sb, sc } = G;
    if (KITEL) KITEL.forEach((e) => e.remove()); KITEL = [];
    const put = (el, before) => { if (before) world.insertBefore(el, svg); else world.appendChild(el); KITEL.push(el); return el; };
    const img = (src, css, cls) => { const e = document.createElement('img'); e.src = `assets/lz/${src}.webp`; e.alt = ''; e.draggable = false; e.className = 'tk ' + (cls || ''); e.style.cssText = css; return e; };
    // soft aura behind everything
    const aura = document.createElement('div'); aura.className = 'tk tkaura'; const ah = TB - G.trunkTop + 700 * TS; aura.style.cssText = `width:${1500 * TS}px;height:${ah}px;transform:translate(${-750 * TS}px,${G.trunkTop - 250 * TS}px)`; put(aura, true);
    // branches first: their cut ends tuck under the trunk, so no join is ever visible
    G.parts.forEach((q) => { const w = q.kb.w * q.s, ox = q.kb.at[0] * q.s, oy = q.kb.at[1] * q.s, hue = hueOf(CATS[q.k].c);
      ['', '_g'].forEach((g, i) => put(img(q.kb.img + g, `width:${w}px;transform-origin:${ox}px ${oy}px;transform:translate(${q.ax - ox}px,${q.ay - oy}px) rotate(${q.rot}deg)${q.sd > 0 ? ' scaleX(-1)' : ''}${i ? `;filter:hue-rotate(${Math.round(hue - 40)}deg) saturate(1.4) brightness(1.2)` : ''}`, i ? 'glo' : ''), true)); });
    // base
    const bx = -(KIT.base.stump[0] + KIT.base.stump[1]) / 2 * sb, by = TB - KIT.base.top * sb;
    ['', '_g'].forEach((g, i) => put(img('tk_base' + g, `width:${KIT.base.w * sb}px;transform:translate(${bx}px,${by}px)`, i ? 'glo' : ''), true));
    // trunk: overlapping pieces, each one fading in over the one below (and over the stump), so the repeats melt together
    const tw = KIT.trunk.w * st, th = KIT.trunk.h * st, tl = -WT / 2 - KIT.trunk.l * st, ov = th * 0.16, crH = (KIT.crown.bot - KIT.crown.tip) * sc, fadeC = crH * 0.16;
    const yb0 = TB + ov * 0.75, cTop = G.trunkTop - fadeC, stack = document.createElement('div'); stack.className = 'tk tkstack'; stack.style.cssText = `width:${tw}px;height:${yb0 - cTop}px;transform:translate(${tl}px,${cTop}px)`;
    const mask = `-webkit-mask-image:linear-gradient(to top,transparent 0,#000 ${ov.toFixed(1)}px);mask-image:linear-gradient(to top,transparent 0,#000 ${ov.toFixed(1)}px)`;
    for (let i = 0, bot = yb0 - cTop; bot > 0; i++, bot -= th - ov) ['tk_trunk', 'tk_trunk_g'].forEach((n, j) => { const e = document.createElement('img'); e.src = `assets/lz/${n}.webp`; e.alt = ''; e.draggable = false; e.className = j ? 'glo' : ''; e.style.cssText = `position:absolute;left:0;width:${tw}px;height:${th}px;top:${(bot - th).toFixed(1)}px;${mask}`; stack.appendChild(e); });
    put(stack, true);
    // crown fades in over the top of the trunk
    const cb = (KIT.crown.h - KIT.crown.bot) * sc, cm = `-webkit-mask-image:linear-gradient(to top,transparent ${cb.toFixed(1)}px,#000 ${(cb + fadeC).toFixed(1)}px);mask-image:linear-gradient(to top,transparent ${cb.toFixed(1)}px,#000 ${(cb + fadeC).toFixed(1)}px)`;
    ['', '_g'].forEach((g, i) => put(img('tk_crown' + g, `width:${KIT.crown.w * sc}px;transform:translate(${-(KIT.crown.l + KIT.crown.r) / 2 * sc}px,${G.crownTop}px);${cm}`, i ? 'glo' : ''), true));
    // rings with the category gadget inside
    const RW = (2 * RGR / 0.756) * (1213 / 1175);
    BR.forEach((b) => { put(img(b.side ? 'tk_ring_teal' : 'tk_ring_gold', `width:${RW}px;transform:translate(${b.x - RW / 2}px,${b.y - RW / 2 * (1233 / 1213)}px);--c:${CATS[b.k].c}`, 'tring'), true);
      const ic = img(`g_${CAT_ICON[b.k]}`, '', 'ricon'); ic.className = 'ricon'; ic.style.setProperty('--c', CATS[b.k].c); const w = RGR * 1.2; ic.style.cssText += `;width:${w}px;transform:translate(${b.x - w / 2}px,${b.y - w / 2}px)`; put(ic);
      const rb = document.createElement('button'); rb.type = 'button'; rb.className = 'rbtn'; rb.setAttribute('aria-label', 'Open ' + CATS[b.k].n); rb.style.cssText = `width:${RGR * 2}px;height:${RGR * 2}px;transform:translate(${b.x - RGR}px,${b.y - RGR}px);--c:${CATS[b.k].c}`; rb.onclick = () => { ringTip(null); if (!moved) catPanel(b.k); }; rb.onpointerenter = (e) => { if (e.pointerType !== 'touch') ringTip(b.k, rb); }; rb.onpointerleave = () => ringTip(null); put(rb); });
    // round dotted lights: up the trunk, then out along every branch to its ring
    const sm = (q) => { let d = `M${q[0][0].toFixed(1)},${q[0][1].toFixed(1)}`; for (let i = 0; i < q.length - 1; i++) { const p0 = q[Math.max(0, i - 1)], p1 = q[i], p2 = q[i + 1], p3 = q[Math.min(q.length - 1, i + 2)]; d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`; } return d; };
    const line = (d, c, i) => `<path class="tdots glo" d="${d}" stroke="${c}" style="animation-delay:${-i * 0.37}s"/><path class="tdots" d="${d}" stroke="#fff8e6" style="animation-delay:${-i * 0.37}s"/><path class="tspark" d="${d}" stroke="${c}" style="animation-delay:${-i * 0.61}s"/>`;
    let g = '<defs><filter id="dg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>' + line(`M0,${TB + 10} L0,${(G.crownTop + KIT.crown.tip * sc + 30).toFixed(1)}`, '#ffcf5a', 0);
    G.parts.forEach((q, i) => { const pts = [...q.kb.line].reverse().map(([px, py]) => { const v = q.R(-q.sd * (px - q.kb.at[0]) * q.s, (py - q.kb.at[1]) * q.s); return [q.ax + v[0], q.ay + v[1]]; }); const b = BR.find((x) => x.k === q.k); pts.push([b.x - q.sd * RGR * 0.95, b.y]); g += line(sm(pts), CATS[q.k].c, i + 1); });
    svg.innerHTML = g + '<g id="lnk"></g>';
    // the Story Campfire burns in the round pit at the front of the base
    const sx = bx + KIT.base.socket[0] * sb, sy = by + KIT.base.socket[1] * sb, ck = 0.66 * TS;
    const cp = document.createElement('button'); cp.type = 'button'; cp.className = 'cfportal'; cp.setAttribute('aria-label', 'Open the Story Campfire'); cp.style.transform = `translate(-50%,-100%) translate(${sx}px,${sy + 20 * TS + 58 * ck}px) scale(${ck.toFixed(3)})`;
    cp.innerHTML = `<span class="cfp-glow"></span><img class="cfp-pit" src="assets/lz/campfire_pit.webp" alt=""><canvas class="cfp-flame" width="240" height="320"></canvas><span class="cfp-sp"><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="cfp-holo"><i></i><i></i><i></i></span><span class="cfp-ping"></span><span class="cfp-ping two"></span><b>STORY CAMPFIRE</b><small id="cfpN"></small>`;
    cp.onclick = () => { if (!moved) openCF(); }; put(cp); FLAMEDRAW = mountFlame(cp.querySelector('.cfp-flame'));
    // a floating call-out above the fire that stays readable at any zoom
    const cc = document.createElement('button'); cc.type = 'button'; cc.className = 'cfcall'; cc.innerHTML = '<span class="cfc-in"><i>🔥</i><span><b id="cfcT">Tell your story</b><small id="cfcS">tap the campfire</small></span></span><em></em>';
    cc.onclick = () => { if (!moved) openCF(); }; put(cc); CFCALL = { el: cc, x: sx, y: sy + 20 * TS + 58 * ck - 235 * ck };
    if (!TREE_T) { const t = document.createElement('div'); t.className = 'ttl'; t.innerHTML = 'PRODUCTION TREE<small>Approved ideas grow here and become real assets the batch builds in Unreal</small>'; world.appendChild(t); TREE_T = t; }
    BR.forEach((b) => { if (!b.el) { const l = document.createElement('div'); l.className = 'blab'; l.style.setProperty('--c', CATS[b.k].c); world.appendChild(l); b.el = l; } });
    paintCF();
  }
  let TREE_T = null, FLAMEDRAW = null, CFCALL = null;
  function paintPaths() {   // every hero is connected to the tree by a soft trail of light on the water
    let g = svg.querySelector('#crp'); if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'crp'; svg.insertBefore(g, svg.firstChild.nextSibling); }
    g.innerHTML = CREATORS.map((c, i) => { const x0 = c.x, y0 = c.y + 150, x1 = Math.sign(c.x) * 60 * TS, y1 = TB + 260 * TS; return `<path class="tdots trail" d="M${x0},${y0} Q${((x0 + x1) / 2).toFixed(0)},${(Math.max(y0, y1) + 120).toFixed(0)} ${x1},${y1}" stroke="${c.star ? '#ffcf5a' : '#43d6e8'}" style="animation-delay:${-i * 0.5}s"/>`; }).join('');
  }
  function paintBranches() {
    BR.forEach((b) => { b.el.innerHTML = `${esc(CATS[b.k].n)}<b>${PODS[b.k].length}</b>`; });
    if (TREE_T) TREE_T.style.transform = `translate(-50%,-50%) translate(0px,${TREE_TOP}px)`;
  }
  function layoutPods(k) { PODS[k].forEach((p, j) => { const q = podPos(k, j); p.q = q; p.el.style.transform = `translate(${q.x}px,${q.y}px)`; }); }
  const assetThumb = (a) => (a.th ? url(a.th) : (ITEMS.find((x) => x.id === a.idea) ? thumb(ITEMS.find((x) => x.id === a.idea)) : ''));
  const shortName = (a) => String(a.name || '').replace(/^[A-Z]\d{3}_?/, '').replace(/_/g, ' ');
  const LEADS = ['P024', 'L001'];   // one-owner lead jobs: the material library and the room lighting
  function leadRibbon() {
    let b = $('#leadJob'); const open = ASSETS.filter((a) => LEADS.includes(a.id) && !(a.team || []).length);
    if (!open.length || CAP === 'viewer') { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'leadJob'; b.type = 'button'; b.className = 'hud leadjob'; R.appendChild(b);
      b.addEventListener('click', () => { const a = ASSETS.find((x) => LEADS.includes(x.id) && !(x.team || []).length); if (a) assetPanel(a); }); }
    b.innerHTML = `<span class="lj-s">⭐</span><span><b>Lead job${open.length > 1 ? 's' : ''} open</b><small>${open.map((a) => esc(a.id + ' ' + shortName(a))).join(' · ')}</small><em>${open.some((a) => a.id === 'P024') ? 'Everyone who models will need materials. One of you leads them: ask for it.' : 'One owner lights every room. Ask for it.'}</em></span>`;
  }
  function phStrip(a) {   // one coloured bar per phase: how far it is and who holds it
    const P = phasesOf(a); if (!P.length) return ''; const ss = stepState(a), cm = claimMap(a);
    return `<span class="phb">${P.map((p) => { const st = phSteps(a, p), dn = st.filter((x) => (ss[x] || {}).status === 'done').length, who = [...new Set(st.map((x) => cm[x]?.name).filter(Boolean))].map(first);
      return `<i style="--pc:${PHC[p]};--pf:${Math.round(dn / st.length * 100)}%" class="${who.length ? 'own' : ''}" title="${esc(p)} · ${dn}/${st.length} steps${who.length ? ' · ' + esc(who.join(', ')) : ' · open'}"></i>`; }).join('')}</span>`;
  }
  let PLANOK = false; async function planChk() { planChk.done = 1; try { const { data } = await sb.rpc('prod_lz_plan', { p_event: event.id }); PLANOK = !!data?.can; } catch (e) { PLANOK = false; } const b = $('#planB'); if (b) b.hidden = !PLANOK || !!PV; }   // floor plan: admin decides who can see it
  const NB = (a) => (a && a.status) === 'Not Built', NBWHY = 'Room lighting now comes from the LED strips built into the Wall Panel (E001) and Ceiling Panel (E004), plus hidden lights placed during the Lighting job. This separate fixture is no longer needed. It stays here for reference and can be restored if the room plan changes.';
  function addPod(a, fromIt) {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'pod' + (NB(a) ? ' nb' : ''); el.dataset.aid = a.id; el.style.setProperty('--c', CATS[a.cat].c); el.setAttribute('aria-label', `${a.id} ${shortName(a)}`);
    const team = (a.team || []).slice(0, 2);
    el.innerHTML = `<span class="pod-i"><span class="pimg" style="background-image:url('${esc(assetThumb(a))}')"></span><b>${esc(a.id)}</b><small>${esc(shortName(a))}</small>${phStrip(a)}${a.due ? `<em>⏱ ${esc(fmtD(a.due))}</em>` : ''}</span>${team.map((m, i) => `<img class="grd g${i}" src="assets/lz/av${m.hero || 0}.webp" alt="${esc(m.name)}" title="${esc(m.name)}">`).join('')}${(a.team || []).length ? '' : NB(a) ? '<span class="open nbt">⛔ Not to be built</span>' : (a.interest || []).length ? `<span class="want" title="Wants to build it: ${esc((a.interest || []).map((x) => first(x.name || '')).join(', '))}">🙋 ${(a.interest || []).length} want${(a.interest || []).length === 1 ? 's' : ''} it</span>` : LEADS.includes(a.id) ? '<span class="open lead">⭐ Lead job</span>' : '<span class="open">open</span>'}`;
    el.onclick = () => assetPanel(a);
    const pod = { a, el }; PODS[a.cat].push(pod); world.appendChild(el); layoutPods(a.cat);
    const q = pod.q;
    if (!fromIt || RM) return;
    el.style.transition = 'none'; el.style.transform = `translate(${fromIt.x}px,${fromIt.y}px) scale(.5)`; void el.offsetWidth; el.classList.add('fly'); sfx.rise();
    requestAnimationFrame(() => { el.style.transition = ''; el.style.transform = `translate(${q.x}px,${q.y}px) scale(1.25)`; });
    setTimeout(() => { el.classList.remove('fly'); el.style.transform = `translate(${q.x}px,${q.y}px)`; }, 1300);
    flyTo((fromIt.x + q.x) / 2, (fromIt.y + q.y) / 2, Math.min(cam.z, PORT ? 0.3 : 0.4));
  }
  function podsFromAssets(flyFrom) { try { leadRibbon(); } catch (e) { /* ok */ }
    $$('.pod', world).forEach((e) => e.remove()); CK.forEach((k) => { PODS[k] = []; });
    const L = [...ASSETS]; if (PV) ITEMS.filter((it) => it.ok && !L.some((a) => a.idea === it.id)).forEach((it) => L.push({ id: 'NEW', idea: it.id, name: it.t, cat: it.cat, team: [], interest: [], sp: null, preview: 1 }));
    const cnt = {}; L.forEach((a) => { cnt[a.cat] = (cnt[a.cat] || 0) + 1; }); const sig = JSON.stringify(cnt); if (sig !== drawTree.sig) { drawTree.sig = sig; drawTree(cnt); }
    L.forEach((a) => addPod(a, flyFrom && a.idea === flyFrom.id ? flyFrom : null)); paintBranches(); paintMissions(); paintPaths();
  }

  /* ---------- greet: a creator says hello in their chosen voice (free browser speech) ---------- */
  const said = {}; const heard = (() => { try { return new Set(JSON.parse(sessionStorage.getItem('lz-heard') || '[]')); } catch (e) { return new Set(); } })();
  let clipA = null;
  function say(text, vi) {
    if (!sOn || !('speechSynthesis' in window)) return;
    const p = VOICES[vi ?? 0] || VOICES[0], u = new SpeechSynthesisUtterance(text), v = pickVoice(p[1] === 'r' ? 'm' : p[1]);
    if (v) u.voice = v; u.pitch = p[2]; u.rate = p[3]; u.volume = 0.9;
    speechSynthesis.cancel(); speechSynthesis.speak(u);     // a new hello replaces the old one; a started sentence always finishes
  }
  function heroCardOff(now) { clearTimeout(hcT); hcT = setTimeout(() => { if (HC && !HC.matches(':hover')) HC.classList.remove('on'); }, now ? 0 : 380); }
  function heroCard(c, st) {
    clearTimeout(hcT); if (!HC) { HC = document.createElement('div'); HC.id = 'hcard'; HC.className = 'hud'; R.appendChild(HC); HC.addEventListener('pointerleave', () => heroCardOff()); HC.addEventListener('click', (e) => { const b = e.target.closest('[data-hc]'); if (!b || !HC._c) return; const cc = HC._c; heroCardOff(1); if (b.dataset.hc === 'board') profilePanel(cc); else { const xs = ITEMS.filter((i) => i.who === cc); if (xs.length) fitTo({ x0: Math.min(...xs.map((i) => i.bx)) - 120, x1: Math.max(...xs.map((i) => i.bx)) + 120, y0: Math.min(...xs.map((i) => i.by)) - 160, y1: Math.max(...xs.map((i) => i.by)) + 160 }); } }); }
    HC._c = c; const mine = ASSETS.filter((a) => (a.team || []).some((m) => m.name === c.name)), E = [...earned(c, mine)], hero = c.av.hero ? HEROES[c.av.hero - 1] : null, lv = ACK[c.id.slice(1)] && c.id[0] === 'r' ? 1 + ACK[c.id.slice(1)].length : 0, loves = c.items.reduce((a, x) => a + (x.love || 0), 0);
    HC.innerHTML = `<div class="hch"><b>${esc(c.name)}</b><span>${hero ? esc(hero[1]) + ' · ' + esc(hero[2]) : 'Hero not chosen yet'}</span></div>
      <div class="hcs"><span><b>${c.items.length}</b>ideas</span><span><b>${loves}</b>loves</span>${lv ? `<span><b>${lv}</b>level</span>` : ''}<span><b>${E.length}</b>badges</span></div>
      <div class="hcb">${E.length ? E.map((k) => { const b = BADGES.find((x) => x[0] === k); return b ? `<div class="hcbi" title="${esc(b[3] || '')}"><img src="assets/lz/badge_${k}.webp" alt="" onerror="this.replaceWith(Object.assign(document.createElement('i'),{textContent:'${b[1]}'}))"><span>${esc(b[2])}</span></div>` : ''; }).join('') : '<p>No badges yet · drop an idea to earn the first one</p>'}</div>
      <div class="hca"><button class="btn" data-hc="ideas">See their ideas</button><button class="btn" data-hc="board">Hero board</button></div>`;
    const r = st.getBoundingClientRect(), W = 300, right = r.right + 14 + W < innerWidth - 70; HC.style.left = (right ? r.right + 14 : Math.max(8, r.left - 14 - W)) + 'px'; HC.style.top = Math.max(150, Math.min(innerHeight - 330, r.top + r.height * 0.15)) + 'px'; HC.classList.add('on');
  }
  function greet(c) {
    const now = Date.now(); if (now - (said[c.id] || 0) < 6000) return; said[c.id] = now;
    const first = c.name.split(/\s+/)[0], mine = ASSETS.find((a) => (a.team || []).some((m) => m.name === c.name));
    const line = mine ? `Hi, I'm ${first}. I'm building ${shortName(mine)}. Come and see.` : c.items.length ? `Hi, I'm ${first}. Take a look at my ideas.` : `Hi, I'm ${first}.`;
    if (!heard.has(c.id)) {   // each hello is heard once per visit, then only the speech bubble shows
      heard.add(c.id); try { sessionStorage.setItem('lz-heard', JSON.stringify([...heard])); } catch (e) { /* ok */ }
      if (CLIPS[c.id] && sOn) { try { if (clipA) clipA.pause(); clipA = new Audio(url(CLIPS[c.id])); clipA.volume = 0.95; clipA.play().catch(() => {}); } catch (e) { /* ok */ } }
      else say(SAYAS[c.id] ? line.replace(first, SAYAS[c.id]) : line, VOICE[c.id] ?? HERO_G[c.av.hero] ?? 3);
    }
    const b = c.el.querySelector('.bub'); if (b) { b.textContent = line; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), 3200); }
  }
  /* ---------- approve = greenlight: the idea becomes a real production asset (its picture becomes the base reference) ---------- */
  async function promote(it) {
    let th = null, ref = null;
    if (!PV && String(it.path).startsWith('gh:')) {     // ideas loaded from the site itself: copy the picture into storage so the production room can show it
      const id = rid(), dir = `lz/${event.id}/`;
      if (it.kind === 'image') { const b = await fetch(url(it.path)).then((r) => r.blob()); ref = dir + id + '_ref.webp'; await put(ref, b, 'image/webp'); }
      const bt = await fetch(thumb(it)).then((r) => r.blob()), ext = it.kind === 'video' ? 'jpg' : 'webp'; th = dir + id + '_t.' + ext; await put(th, bt, it.kind === 'video' ? 'image/jpeg' : 'image/webp');
    }
    const { data } = await rpc('prod_lz_promote', { p_idea: it.id, p_thumb: th, p_ref: ref }); return data;
  }
  /* ---------- asset panel: see the asset, its steps and its team; staff assign from here ---------- */
  const stepsOf = (a) => { try { return Object.keys(JSON.parse(a.sp || '{}')); } catch (e) { return []; } };
  const stepState = (a) => { try { return JSON.parse(a.sp || '{}'); } catch (e) { return {}; } };
  const PHC = { Modelling: '#ffb35c', 'Texturing & Materials': '#d29bff', 'Rigging & Animation': '#ff6f91', 'In-Engine': '#43d6e8' };
  const PH = ['Modelling', 'Texturing & Materials', 'Rigging & Animation', 'In-Engine'], PHE = { Modelling: '🧱', 'Texturing & Materials': '🎨', 'Rigging & Animation': '🦴', 'In-Engine': '🎮' };
  const PHM = { Modelling: ['Blockout', 'High-poly Modelling', 'Low-poly & Retopology', 'UV Unwrap', 'Sculpt / High-poly', 'Sculpt', 'Retopology', 'Hair Blockout', 'Hair Sculpt / Groom', 'Hair Cards'], 'Texturing & Materials': ['Bake Maps', 'PBR Texturing', 'Material Setup', 'Hair Textures'],
    'Rigging & Animation': ['Pivots & Rig', 'Open / Close Animation', 'Rigging & Skinning', 'Animation', 'Facial Blendshapes', 'Skin to Rig', 'Fit to Sockets', 'Skeleton & Control Rig', 'Assemble All Parts', 'Skin Weights & Physics', 'Animation Set'], 'In-Engine': ['In-Engine Setup', 'In-Engine Character Blueprint'] };
  const phaseOf = (st) => PH.find((p) => PHM[p].includes(st)) || null;   // same list as prod.lz_phase on the server
  const phasesOf = (a) => PH.filter((p) => stepsOf(a).some((st) => phaseOf(st) === p));
  const phSteps = (a, p) => stepsOf(a).filter((st) => phaseOf(st) === p);
  const claimMap = (a) => { const all = stepsOf(a), c = {}; (a.team || []).forEach((m) => holds(m, all).forEach((st) => { c[st] = m; })); return c; };
  const freePh = (a) => { const c = claimMap(a), ss = stepState(a); return phasesOf(a).filter((p) => phSteps(a, p).some((st) => !c[st] && (ss[st] || {}).status !== 'done')); };
  const phOpen = (a, p) => { const P = phasesOf(a), i = P.indexOf(p), ss = stepState(a); if (i <= 0) return true; if (a.stage === 'QA') return false; return P.slice(0, i).every((q) => phSteps(a, q).every((st) => (ss[st] || {}).status === 'done')); };
  const askPh = (x) => { try { const j = JSON.parse(x.ph || '[]'); return j.find((v) => PH.includes(v)) || null; } catch (e) { return null; } };
  const openAsks = (a) => { const c = claimMap(a), P = phasesOf(a); return (a.interest || []).filter((x) => { if (!P.length) return !(a.team || []).length; const p = askPh(x) || P[0]; return !(a.team || []).some((m) => m.email && m.email === x.email && holds(m, stepsOf(a)).some((st) => phaseOf(st) === p)) && phSteps(a, p).some((st) => !c[st]); }); };
  const holdsPh = (m, all) => { const h = holds(m, all), P = PH.filter((p) => h.some((st) => phaseOf(st) === p)); return h.length === all.length ? 'All steps' : P.length ? P.join(' + ') : h.join(', '); };
  const holds = (m, all) => { let st = []; try { st = JSON.parse(m.stages || '[]'); } catch (e) { /* all */ } return st.length ? st : all; };
  const GH = (id) => (String(id).startsWith('gh:') ? String(id).slice(3) : null);   // sheets hosted on the portal site itself
  const gdT = (id) => GH(id) || `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w900`, gdD = (id) => GH(id) || `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`, gdV = (id) => GH(id) || `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;
  function refBox(a, staff) {
    const F = a.refs || {}, im = F.image, pdf = F.pdf, idea = ITEMS.find((x) => x.id === a.idea), by = (im || pdf) ? String((im || pdf).by || 'Chaitanya Jadkar').split(' · ')[0] : '';
    return `${by || idea ? `<p class="refby">${by ? `📐 Reference sheet by <b>${esc(by)}</b>` : ''}${by && idea ? ' · ' : ''}${idea ? `💡 idea by <b>${esc(String(idea.who?.name || '').split(' · ')[0])}</b>` : ''}</p>` : ''}<div class="refbox">${im ? `<a class="refprev" href="${esc(gdV(im.id))}" target="_blank" rel="noopener" title="Open the reference sheet"><img src="${esc(gdT(im.id))}" alt="Reference sheet" loading="lazy"><span>View full screen ↗</span></a>` : `<div class="refprev none"><b>📐</b><span>${staff ? 'Upload the reference sheet here' : 'Reference sheet coming from the Academic Head'}</span></div>`}
      <div class="refbtns">${im ? `<a class="btn pri" href="${esc(gdD(im.id))}" target="_blank" rel="noopener" download>${ic('download', 15)} Sheet image${im.v > 1 ? ' v' + im.v : ''} · full quality</a>` : ''}${pdf ? `<a class="btn" href="${esc(gdD(pdf.id))}" download="${esc(a.id + '_' + slug(shortName(a)) + '_ReferenceSheet.pdf')}">${ic('file-down', 15)} Download PDF${pdf.v > 1 ? ' v' + pdf.v : ''}</a><a class="btn" href="${esc(gdV(pdf.id))}" target="_blank" rel="noopener">${ic('external-link', 15)} Open PDF</a>` : ''}
      ${staff && !a.preview ? `<button class="btn" data-rup="image" title="Faculty and admin only">${ic('upload', 15)} ${im ? 'New version of the' : 'Upload'} reference image</button><button class="btn" data-rup="pdf" title="Faculty and admin only">${ic('upload', 15)} ${pdf ? 'New version of the' : 'Upload'} brief PDF</button><input type="file" hidden data-rf="image" accept="image/png,image/jpeg,image/webp"><input type="file" hidden data-rf="pdf" accept="application/pdf">` : ''}</div>
      <p class="rupp" hidden></p>${staff && !a.preview ? '<p class="hello-s" style="font-size:12px;margin:4px 0 0">Image = the full-quality sheet students zoom into · PDF = sheet + instructions. Uploading ticks step 1 and opens step 2 for the team. Files are kept in Drive › 09_Reference Sheets.</p>' : ''}</div>`;
  }
  function assetPanel(a) {
    if (a && /_OST$/.test(a.name || '')) return ost();
    const d = document.createElement('div'); d.className = 'rqp apn'; const all = stepsOf(a), ss = stepState(a), staff = isStaff();
    const PHPATH = { Modelling: ['model', 'char', 'env'], 'Texturing & Materials': ['tex', 'concept'], 'Rigging & Animation': ['rig', 'anim'], 'In-Engine': ['bp', 'level'] };
    const fits = (p) => (p.paths || []).some((k) => ((selPh && PHPATH[selPh]) || CAT_PATHS[a.cat] || []).includes(k));   // fit for the phase being assigned
    let showAll = false; const pick = new Set();
    const P = phasesOf(a); let selPh = freePh(a)[0] || null;
    const wantBtns = (meIn, iWant) => {   // students ask phase by phase: modelling first, the next phase once the previous one passed QA
      const team = a.team || [], mineH = team.filter((m) => m.me).flatMap((m) => holds(m, all)), my = (a.interest || []).find((x) => x.me), myPh = my ? askPh(my) : null;
      if (!P.length) return meIn ? '' : `<button class="btn ${iWant ? '' : 'pri'}" data-want="All steps" ${iWant ? 'disabled' : ''}>${iWant ? 'You asked to build this ✓' : 'I want to build this'}</button>`;
      const fp = freePh(a).filter((p) => !mineH.some((st) => phaseOf(st) === p)), open = fp.filter((p) => phOpen(a, p)), later = fp.filter((p) => !phOpen(a, p));
      return open.map((p) => (myPh || (my ? P[0] : null)) === p ? `<button class="btn" disabled>Asked for ${esc(p)} ✓</button>` : `<button class="btn pri" data-want="${esc(p)}">${p === P[0] ? 'I want to build this' : `${PHE[p]} Ask for ${esc(p)}`}</button>`).join('')
        + (later.length ? `<small class="phn">Next: ${later.map((p) => PHE[p] + ' ' + esc(p)).join(' · ')}. You can ask for these once the phase before passes QA.</small>` : '');
    };
    const paint = () => {
      const team = a.team || [], meIn = team.some((m) => m.me), iWant = (a.interest || []).some((x) => x.me);
      const elig = ELIG.filter((p) => showAll || fits(p) || (a.interest || []).some((x) => x.email === p.email)).sort((p, q) => (+(a.interest || []).some((x) => x.email === q.email) - +(a.interest || []).some((x) => x.email === p.email)) || (+fits(q) - +fits(p)));
      d.innerHTML = `<div><button class="btn x" data-x aria-label="Close">✕</button>
        <div class="aph" style="--c:${CATS[a.cat].c}"><div class="apimg" style="background-image:url('${esc(assetThumb(a))}')"></div>
          <div><span class="chip" style="--c:${CATS[a.cat].c}"><i></i>${esc(CATS[a.cat].n)}</span><h3>${esc(a.id)} · ${esc(shortName(a))}</h3>
          <p class="hello-s">${a.due ? `Deadline <b>${esc(fmtD(a.due))}</b> · ` : ''}${team.length ? `${team.length} on it` : 'Nobody assigned yet'}${(a.interest || []).length ? ` · ${(a.interest || []).length} interested` : ''}</p>
          <div class="row">${a.ref && !(a.refs || {}).image ? `<a class="btn" href="${esc(url(a.ref))}" target="_blank" rel="noopener" download>Idea picture</a>` : ''}${meIn ? '<button class="btn pri" data-work>Open my production room</button>' : ''}${!staff && CAP === 'student' && !a.preview && !NB(a) ? wantBtns(meIn, iWant) : ''}${CAP === 'admin' && !PV && !a.preview ? `<button class="btn sm ghost" data-nbt>${NB(a) ? '↺ Restore this asset' : '⛔ Mark not to be built'}</button>` : ''}</div></div></div>
        ${NB(a) ? `<div class="nbx"><b>⛔ Not to be built</b><p>${esc(NBWHY)}</p></div>` : ''}${refBox(a, staff)}<p class="fl">${CAP === 'student' && !PV ? '<button class="btn sm ghost" data-rules style="float:right;margin:0 0 6px 10px">📜 Studio rules</button>' : ''}<b>Step 1 is the reference sheet from the Academic Head.</b> The moment it is uploaded it ticks itself and the next step opens. Follow the steps in order; each one is checked before the next.${!team.length ? ' <b>Want it?</b> Press <b>I want to build this</b>. If faculty do not pick anyone within 24 hours, the best-fitting students who opted in get it automatically (max 2, steps split).' : ''}</p><div class="apcols ${staff && !a.preview ? 'two' : ''}"><div><p class="ah">Steps</p><ol class="stp">${all.map((st, i) => { const who = team.filter((m) => holds(m, all).includes(st)), sv = (ss[st] || {}).status || 'locked', ph = phaseOf(st), hd = ph && (i === 0 || phaseOf(all[i - 1]) !== ph) ? `<li class="phh" style="--pc:${PHC[ph]}"><b>${PHE[ph]} ${esc(ph)}</b><span>${phOpen(a, ph) ? (phSteps(a, ph).every((x) => (ss[x] || {}).status === 'done') ? '✓ Phase done' : 'Open') : '🔒 After the previous phase passes QA'}</span></li>` : ''; return `${hd}<li class="${sv}"><b>${esc(st)}${all.indexOf(st) === 0 ? '<i class="flk">From the Academic Head</i>' : ''}</b><span>${sv === 'done' ? '✓ Done' : sv === 'available' ? '● Open now' : '🔒 Locked'}</span><em>${who.map((m) => `<img src="assets/lz/avp${m.hero || 0}.webp" alt="">${esc(m.name.split(' ')[0])}`).join(' ') || '—'}</em></li>`; }).join('') || '<li><span>Steps appear once it is approved.</span></li>'}</ol>
        ${team.length ? `<p class="ah">Team guarding this asset</p><div class="team">${team.map((m) => `<div><img src="assets/lz/av${m.hero || 0}.webp" alt=""><b>${esc(m.name)}</b><small>${esc(holdsPh(m, all))}</small>${a.due ? `<em class="due">⏱ ${esc(fmtD(a.due))}</em>` : ''}${CAP === 'admin' && m.aid ? `<button class="btn sm" data-rel="${esc(m.aid)}">Release</button>` : ''}</div>`).join('')}</div>` : ''}
        </div><div>${staff && !a.preview ? `<p class="ah">Assign <span style="text-transform:none;letter-spacing:0;font-weight:600;color:var(--mut)">· shown: students whose avatar paths fit ${esc(selPh || CATS[a.cat].n)}, plus anyone who asked</span></p>
          <div class="elig">${elig.map((p) => `<button data-e="${esc(p.email)}" aria-pressed="${pick.has(p.email)}"><img src="assets/lz/avp${p.hero || 0}.webp" alt=""><b>${esc(p.name)}</b><small>${(() => { const x = (a.interest || []).find((y) => y.email === p.email); return x ? 'Asked: ' + esc(askPh(x) || P[0] || 'it') : fits(p) ? 'Fits their paths' : 'Other paths'; })()}</small></button>`).join('') || '<p class="hello-s">Nobody fits yet. Students appear here once they join Level Zero and pick paths.</p>'}</div>
          <label class="hello-s" style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" id="apAll" ${showAll ? 'checked' : ''} style="width:auto"> Show every joined student</label>
          ${(() => { if (!P.length) return `<p class="ah">Which steps</p><div class="stsel">${all.map((st) => `<label><input type="checkbox" data-st="${esc(st)}" checked> ${esc(st)}</label>`).join('')}</div>`;
            const cm = claimMap(a), asked = [...pick].map((em) => askPh((a.interest || []).find((x) => x.email === em) || {})).find(Boolean); const fp = freePh(a);
            if (!selPh || !P.includes(selPh)) selPh = asked && fp.includes(asked) ? asked : fp[0] || P[0];
            return `<p class="ah">Which phase</p><div class="phsel">${P.map((p) => `<button data-phs="${esc(p)}" style="--pc:${PHC[p]}" aria-pressed="${p === selPh}" ${fp.includes(p) ? '' : 'disabled title="Already taken or done"'}>${PHE[p]} ${esc(p)}</button>`).join('')}</div>
              <div class="stsel">${phSteps(a, selPh).map((st) => `<label${cm[st] ? ' class="off"' : ''}><input type="checkbox" data-st="${esc(st)}" ${cm[st] ? 'disabled' : 'checked'}> ${esc(st)}${cm[st] ? ' · ' + esc(first(cm[st].name)) : ''}</label>`).join('')}</div>
              <p class="hello-s" style="font-size:12px;margin:2px 0 6px">Students start with Modelling. Texturing & Materials, Rigging & Animation and In-Engine are given per asset when a student asks for them after QA. One Surfacing Lead keeps every texture consistent.</p>`; })()}
          <div class="row"><label class="hello-s">Deadline <input type="date" id="apDue" value="${esc(a.due || '')}" style="width:auto"></label><button class="btn pri" data-go ${pick.size ? '' : 'disabled'}>Assign ${pick.size > 1 ? 'together (' + pick.size + ')' : ''}</button></div>
          <p class="hello-s" style="font-size:12px">Pick two or more students to make it a collaboration: they share the whole asset, or split the steps you tick.</p>` : ''}
        </div></div>${a.preview ? '<p class="hello-s">Preview: in the real portal this becomes an asset with a code, steps and a team.</p>' : ''}</div>`;
      d.querySelector('#apAll')?.addEventListener('change', (e) => { showAll = e.target.checked; paint(); });
    };
    paint(); R.appendChild(d);
    d.addEventListener('change', async (e) => {
      const inp = e.target.closest('[data-rf]'); if (!inp || !inp.files[0]) return; const f = inp.files[0], kind = inp.dataset.rf, pr = d.querySelector('.rupp');
      if (f.size > 1024 * 1024 * 1024) return toast('That file is over 1 GB.'); pr.hidden = false; d.querySelectorAll('[data-rup]').forEach((b) => { b.disabled = true; });
      try { const r = await refUp(a.id, kind, f, (x, t) => { pr.textContent = `Uploading ${kind === 'pdf' ? 'brief PDF' : 'reference image'} to Drive · ${Math.floor(x / t * 100)}%`; }); if (r && r.ok === false) throw new Error(r.error || 'Upload failed');
        sfx.rise(); toast(`${kind === 'pdf' ? 'Brief PDF' : 'Reference sheet'} v${r.version || 1} is ready for ${a.id}. The team got a chat note.`); await fetchAssets(); Object.assign(a, ASSETS.find((x) => x.id === a.id) || {}); podsFromAssets(); paint(); }
      catch (er) { pr.textContent = 'Upload stopped: ' + (er.message || er); d.querySelectorAll('[data-rup]').forEach((b) => { b.disabled = false; }); }
    });
    d.addEventListener('click', async (e) => {
      if (e.target === d || e.target.closest('[data-x]')) { d.remove(); return; }
      const eb = e.target.closest('[data-e]'); if (eb) { const m = eb.dataset.e; pick.has(m) ? pick.delete(m) : pick.add(m); sfx.hover(); paint(); return; }
      if (e.target.closest('[data-work]')) { exit(); location.hash = '#/lz-work'; return; }
      const ru = e.target.closest('[data-rup]'); if (ru) { if (PV) return toast('Preview only. Nothing is saved.'); if (!refUp) return toast('Uploads are not available here.'); d.querySelector(`[data-rf="${ru.dataset.rup}"]`).click(); return; }
      const wb = e.target.closest('[data-want]'); if (wb) { const ph = wb.dataset.want || P[0] || 'All steps'; wb.disabled = true; const { data } = await rpc('prod_interest', { p_event: event.id, p_asset: a.id, p_skills: [ph], p_collab: false }); wb.disabled = false; if (data && data.ok === false) return toast(data.error || 'Could not save'); sfx.love(); toast(`Noted: ${ph}. Your request is in the chat and the faculty see your name first.`); a.interest = (a.interest || []).filter((x) => !x.me); a.interest.push({ me: true, name: 'You', ph: JSON.stringify([ph]) }); paint(); return; }
      if (e.target.closest('[data-rules]')) { d.remove(); return rulesCard(true); }
      const pb = e.target.closest('[data-phs]'); if (pb) { selPh = pb.dataset.phs; sfx.hover(); paint(); return; }
      if (e.target.closest('[data-nbt]')) { const on = !NB(a), { data } = await rpc('prod_lz_notbuilt', { p_event: event.id, p_asset: a.id, p_on: on }); if (!data?.ok) return toast(data?.error || 'Could not change that'); toast(on ? `${a.id} marked not to be built.` : `${a.id} restored.`); await fetchAssets(); Object.assign(a, ASSETS.find((x) => x.id === a.id) || {}); podsFromAssets(); paint(); return; }
      const rl = e.target.closest('[data-rel]'); if (rl) { const { data } = await rpc('prod_unassign', { p_assignment: rl.dataset.rel }); if (!data?.ok) return toast(data?.error || 'Could not release'); toast('Released.'); await fetchAssets(); Object.assign(a, ASSETS.find((x) => x.id === a.id) || {}); podsFromAssets(); paint(); return; }
      const go = e.target.closest('[data-go]'); if (go) {
        const st = $$('[data-st]', d).filter((x) => x.checked).map((x) => x.dataset.st); if (!st.length) return toast('Tick at least one step.');
        go.disabled = true; go.textContent = 'Assigning…';
        const { data } = await rpc('prod_lz_assign', { p_event: event.id, p_asset: a.id, p_emails: [...pick], p_stages: !P.length && st.length === all.length ? [] : st, p_due: d.querySelector('#apDue').value || null });
        if (!data?.ok) { toast(data?.error || 'Could not assign'); go.disabled = false; go.textContent = 'Assign'; return; }
        sfx.rise(); toast(`Assigned to ${(data.done || []).join(' and ')}.`); pick.clear(); await fetchAssets(); Object.assign(a, ASSETS.find((x) => x.id === a.id) || {}); podsFromAssets(); paint();
      }
    });
  }
  const PATHROLE = { model: '🧱 Modelling: props, room pieces and character parts', char: '🧱 Character modelling: heads, bodies and outfits for Kaizan and Dr. Silas', env: '🧱 Environment modelling: walls, floors, doors and lights of each room',
    tex: '🎨 Texturing & Materials, and the Surfacing Lead role (P024 Master Material Library)', concept: '🎨 Look and colour: texturing passes that keep the reference sheet\'s style', rig: '🦴 Rigging & skinning: characters and moving props',
    anim: '🦴 Animation: Kaizan, Dr. Silas, AxoN, the pod and the doors', light: '💡 Room lighting owner (L001 Room 01 Lighting)', vfx: '✨ Lighting & VFX: screens, holograms and effects',
    bp: '🎮 In-Engine & Blueprints: bringing assets into Unreal and making them work', level: '🎮 In-Engine & level: placing, dressing and testing the rooms in Unreal', ui: '🖥 UI & Audio: HUD, menus and the soundtrack in the game' };
  let RULES = null;
  async function rulesCard(force) {   // studio rules, version 1: every student reads and accepts once
    if (CAP !== 'student' || PV) return; if (!RULES) { try { const { data } = await rpc('prod_lz_rules', { p_event: event.id }); RULES = data || {}; } catch (e) { return; } }
    if (RULES.mine && !force) return; if (R.querySelector('.rules')) return;
    const paths = (S.me && S.me.paths) || [], fit = paths.map((k) => PATHROLE[k]).filter(Boolean), d = document.createElement('div'); d.className = 'rqp apn rules';
    const PD = { Modelling: 'Blockout → high-poly or sculpt → low-poly → UV', 'Texturing & Materials': 'Bake → PBR texture → Unreal material', 'Rigging & Animation': 'Characters and moving props only', 'In-Engine': 'Into Unreal: collision, LODs, sockets, placement' };
    d.innerHTML = `<div><button class="btn x" data-x aria-label="Close">✕</button><span class="eyebrow">LEVEL ZERO · STUDIO RULES</span><h3>We now work the way game studios work</h3>
      <p class="hello-s">Level Zero has been rebuilt on the game-industry pipeline: every asset has its own reference sheet, and each one moves through phases that can be given to you one at a time. This is how production trackers in game studios organise assets: one asset, one step after another, each step with its own artist.</p>
      <div class="rph">${PH.map((p) => `<span style="--pc:${PHC[p]}"><b>${PHE[p]} ${esc(p)}</b><small>${esc(PD[p])}</small></span>`).join('')}</div>
      ${fit.length ? `<p class="ah">From the paths you chose with your avatar, you fit</p><ul class="rfit">${fit.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="hello-s" style="font-size:12px">You can still ask for anything. Your paths just show the faculty where you shine.</p>` : ''}
      <p class="ah">The rules</p><ol class="rlist">
        <li>You are given <b>Modelling first</b>. Your production room shows only your phase.</li>
        <li>When your phase passes QA, the next phase opens on that asset. Open it on the map and <b>ask for it</b>; the faculty approve.</li>
        <li>The <b>reference sheet is the brief</b>: sizes, mesh names, triangle budget, cyan as the only glow.</li>
        <li>Textures use the <b>Master Material Library (P024)</b>. Lighting is done <b>per room by one owner (L001)</b>, so the whole game looks like one place.</li>
        <li>Tick <b>screen recording ON</b> before Start. The timer pauses after 2 hours with no click; fix missed time honestly with ✎ Correct my time.</li>
        <li>Upload work in progress any time. When every step of your phase is done, submit it for QA.</li>
        <li><b>Deadlines are real.</b> If you cannot make one, tell the faculty before the date, not after.</li>
        <li>Respect your teammates' phases: ask, never take. Say thank you in the chat.</li></ol>
      ${RULES.mine ? '<p class="hello-s">✓ You accepted these rules.</p>' : `<label class="recok"><input type="checkbox" id="ruOk"> I have read the studio rules and I'm in</label><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn pri" id="ruGo" disabled>👍 I'm in</button></div>`}</div>`;
    R.appendChild(d);
    d.addEventListener('click', async (e) => { if (e.target === d || e.target.closest('[data-x]')) return d.remove();
      const b = e.target.closest('#ruGo'); if (b) { b.disabled = true; const { data } = await rpc('prod_lz_rules', { p_event: event.id, p_ack: 1 }); if (!data?.ok) { b.disabled = false; return toast('Could not save. Try again.'); } RULES = data; sfx.love(); toast('Welcome to the studio. Let\'s build this game.'); d.remove(); } });
    d.addEventListener('change', (e) => { if (e.target.id === 'ruOk') d.querySelector('#ruGo').disabled = !e.target.checked; });
  }
  function paintIdeasAll() {   // one switch for every island's ideas
    let b = $('#ideasAll'); if (!b) { b = document.createElement('button'); b.id = 'ideasAll'; b.type = 'button'; b.className = 'hud ideasall'; R.appendChild(b);
      b.addEventListener('click', () => { ALLI = !ALLI; if (!ALLI) OPENI.clear(); saveOpen(); sfx.rise(); render(true); paintIdeasAll(); if (ALLI) fitTo(bounds(1)); else fitTo(treeB()); }); }
    const n = CREATORS.filter((c) => c.items.length).length, any = ALLI || CREATORS.some((c) => OPENI.has(c.id));
    b.innerHTML = `<span class="ia-i">💡</span><span><b>${ALLI ? 'Fold all ideas' : 'Show all ideas'}</b><small>${ALLI ? 'Back to the production view' : any ? 'Some islands are open' : `${n} islands · tap 💡 on an island to open one`}</small></span>`; b.setAttribute('aria-pressed', String(ALLI));
  }
  function treeB() {   // the production tree: branches and every asset tile
    const xs = [], ys = []; BR.forEach((b) => { xs.push(b.x); ys.push(b.y - 300); }); CK.forEach((k) => (PODS[k] || []).forEach((p) => { if (p.q) { xs.push(p.q.x); ys.push(p.q.y); } }));
    if (!xs.length) return bounds(); return { x0: Math.min(...xs) - 160, x1: Math.max(...xs) + 160, y0: Math.min(...ys) - 140, y1: Math.max(...ys) + 160 };
  }
  function sayPanel() {   // admins fix how each name is spoken in the hellos (stored, used on every device)
    const d = document.createElement('div'); d.className = 'rqp';
    d.innerHTML = `<div><h3>How names are spoken</h3><p class="hello-s">Type the name the way it sounds (for example <b>Shree-ja</b>), press ▶ to hear it, then Save. Every hello uses it.</p>${S.roster.map((r) => `<div class="rqr"><div><b>${esc(r.name)}</b><input data-sa="${r.id}" value="${esc(SAYAS['r' + r.id] || '')}" placeholder="${esc(r.name.split(' ')[0])}" maxlength="60" style="margin-top:4px"></div><div class="row"><button class="btn" data-tt="${r.id}" aria-label="Hear it">▶</button><button class="btn pri" data-sv="${r.id}">Save</button></div></div>`).join('')}<div class="row" style="justify-content:flex-end"><button class="btn" data-x>Close</button></div></div>`;
    R.appendChild(d);
    d.addEventListener('click', async (e) => {
      if (e.target === d || e.target.closest('[data-x]')) return d.remove();
      const t = e.target.closest('[data-tt]'), sv = e.target.closest('[data-sv]'), id = t ? t.dataset.tt : sv ? sv.dataset.sv : null; if (!id) return;
      const r = S.roster.find((x) => String(x.id) === id), v = d.querySelector(`[data-sa="${id}"]`).value.trim();
      if (t) { const was = sOn; sOn = true; say(`Hi, I'm ${v || r.name.split(' ')[0]}.`, VOICE['r' + id] ?? HERO_G[r.hero] ?? 3); sOn = was; return; }
      const { data } = await rpc('prod_lz_say_as', { p_event: event.id, p_roster: +id, p_text: v }); if (!data?.ok) return toast(data?.error || 'Could not save');
      if (v) SAYAS['r' + id] = v; else delete SAYAS['r' + id]; sfx.love(); toast(`Saved: ${r.name.split(' ')[0]} is now spoken as "${v || r.name.split(' ')[0]}".`);
    });
  }
  const stepInfo = (a) => { const all = stepsOf(a), ss = stepState(a), done = all.filter((x) => (ss[x] || {}).status === 'done').length; return { all, done, now: all.find((x) => (ss[x] || {}).status === 'available') }; };
  const BGUIDE = { sty: ['The game\'s story, script and cutscenes.', 'One-page story bible, beat sheet, shot list with storyboard frames, dialogue script.'],
    chr: ['Heroes, enemies and characters: modelled, rigged and animated.', 'Front / side / back views, face close-ups and expressions, details, colour palette, specs (triangles, texture size).'],
    env: ['The levels the player walks through: rooms, corridors, outdoor areas.', 'Mood board, top-down map with the player\'s path, modular piece list (4 m grid), scale (player 180 cm), lighting mood.'],
    prp: ['Objects the player sees or uses: consoles, crates, tools, pickups.', 'Front / side / top views with sizes in cm, materials, wear level, triangle budget.'],
    bp: ['Gameplay logic in Unreal Blueprints: doors, puzzles, pickups, enemy behaviour.', 'The mechanic in one line, a flowchart (input → logic → feedback), win / lose rules, a test checklist.'],
    lfx: ['Lighting per room (one lighting owner keeps every room consistent) and effects: sparks, fog, holograms.', 'Time of day, key / fill / rim colours, example frames; for VFX: trigger, frame thumbnails, duration.'],
    ui: ['Menus, HUD, icons, sound effects and music.', 'Layouts for HUD / menu / pause, fonts, colours, icon set, button states; sound list per action, music mood per area.'] };
  const STEPS = { env: ['Reference Sheet Received', 'Blockout', 'High-poly Modelling', 'Low-poly & Retopology', 'UV Unwrap', 'Bake Maps', 'PBR Texturing', 'Material Setup', 'In-Engine Setup'], chr: ['Reference Sheet Received', 'Blockout', 'Sculpt / High-poly', 'Retopology', 'UV Unwrap', 'Bake Maps', 'PBR Texturing', 'Material Setup', 'Rigging & Skinning', 'Animation', 'In-Engine Setup'],
    prp: ['Reference Sheet Received', 'Blockout', 'High-poly Modelling', 'Low-poly & Retopology', 'UV Unwrap', 'Bake Maps', 'PBR Texturing', 'Material Setup', 'In-Engine Setup'], bp: ['Spec Received', 'Prototype Blueprint', 'Hook UI, VFX & SFX', 'Playtest', 'Bug Fix & Polish'],
    lfx: ['Reference Sheet Received', 'Look-Dev & Mood', 'Lighting Pass', 'Post-Process & Grade', 'Optimise'], ui: ['Reference Sheet Received', 'Wireframe', 'Mockup', 'Export Art & Sounds', 'Build in UMG / Sound Cues', 'Hook in Blueprint', 'Test In-Game'], sty: ['Brief Received', 'Script', 'Storyboard', 'Animatic', 'Sequencer Layout', 'Final Render'] };
  let RT = null;
  function ringTip(k, el) {
    if (!k) { RT?.classList.remove('on'); return; } if (!RT) { RT = document.createElement('div'); RT.id = 'rtip'; RT.className = 'hud'; R.appendChild(RT); }
    const n = ASSETS.filter((a) => a.cat === k).length; RT.style.setProperty('--c', CATS[k].c);
    RT.innerHTML = `<b>${esc(CATS[k].n)}</b><p>${esc(BGUIDE[k][0])}</p><small>${n} asset${n === 1 ? '' : 's'} · ${STEPS[k].length - 1} steps after the ${k === 'sty' ? 'brief' : k === 'bp' ? 'spec' : 'reference sheet'} · click to open</small>`;
    const r = el.getBoundingClientRect(), W = 270; RT.style.left = Math.max(8, Math.min(innerWidth - W - 8, r.left + r.width / 2 - W / 2)) + 'px'; RT.style.top = Math.max(150, r.top - 118) + 'px'; RT.classList.add('on');
  }
  const canDl = () => CAP !== 'viewer' && !PV;
  const ost = (o = {}) => { seen('ost'); return import('./ost.js?v=90').then((m) => m.open({ canDownload: canDl(), rpc: (f, a) => rpc(f, a), ...o })); };
  const slug = (t) => String(t || '').replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '_').slice(0, 48) || 'file';
  async function bulk(btn, name, files) {
    if (!files.length) return toast('Nothing to download here yet.');
    const t = btn.textContent; btn.disabled = true;
    try { const m = await import('./ost.js?v=90'); const r = await m.zipDownload(name, files, (i, n, ph) => { btn.textContent = ph ? 'Zipping…' : `Collecting ${Math.min(i + 1, n)} of ${n}…`; }); toast(`${r.ok} file${r.ok === 1 ? '' : 's'} downloaded as one zip${r.miss ? ` · ${r.miss} on Google Drive are listed inside` : ''}.`); }
    catch (e) { toast('The download failed. Check the connection and try again.'); }
    btn.disabled = false; btn.textContent = t;
  }
  function dlSets(k, L) {   // what a branch can be downloaded as: reference sheets, every idea, the favourites
    const refs = L.flatMap((a) => { const F = a.refs || {}, nm = `${a.id}_${slug(shortName(a))}`; return [F.pdf && { name: `Reference sheets/${nm}_ReferenceSheet.pdf`, url: url(F.pdf.id) }, F.image && { name: `Reference sheets/${nm}_LookBoard.${String(F.image.id).split('.').pop().slice(0, 4) || 'webp'}`, url: url(F.image.id) }].filter(Boolean); });
    const pic = (i) => ({ name: `${CODE[i.id] || 'IDEA'}_${slug(i.t)}_by_${slug(first(i.who?.name || ''))}.${String(i.path).split('.').pop().slice(0, 4) || 'webp'}`, url: url(i.path) });
    const ideas = ITEMS.filter((i) => i.cat === k && i.path && !String(i.path).startsWith('gd:'));
    return [['refs', 'Reference sheets', refs], ['ideas', 'All ideas', ideas.map(pic)], ['fav', 'Favourite + approved ideas', ideas.filter((i) => isFav(i) || i.ok).map(pic)]];
  }
  function liveMarks() {   // live builders glow on their asset tiles in the tree
    const L = new Map(BLD.rows.filter((r) => r.live).map((r) => [r.asset, r]));
    R.querySelectorAll('.pod[data-aid]').forEach((el) => { const r = L.get(el.dataset.aid); el.classList.toggle('live', !!r); let b = el.querySelector('.plive'); if (r && !b) { b = document.createElement('span'); b.className = 'plive'; el.appendChild(b); } if (b) { if (r) b.textContent = `▶ ${first(r.n)} · ${r.stage || 'working'}`; else b.remove(); } });
  }
  function buildBoard() {   // everyone on a mission: who is live, which step, today's time, total, deadline
    const d = document.createElement('div'); d.className = 'rqp apn catp ndb'; let tk = 0;
    const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
    const card = (r) => { let st = {}; try { st = typeof r.steps === 'string' ? JSON.parse(r.steps) : (r.steps || {}); } catch (e) { st = {}; }
      const S = Object.entries(st), dn = S.filter(([, v]) => v.status === 'done').length, cur = S.find(([, v]) => v.status === 'in_progress')?.[0] || r.stage || '';
      const dl = r.due ? Math.ceil((new Date(r.due) - new Date(today)) / 864e5) : null, dt = dl === null ? '' : dl < 0 ? `<span class="ndd bad">Overdue ${-dl}d</span>` : dl === 0 ? '<span class="ndd warn">Due today</span>' : `<span class="ndd${dl <= 2 ? ' warn' : ''}">Due in ${dl}d</span>`;
      const th = /^gh:/.test(r.thumb || '') ? r.thumb.slice(3) : assetThumb({ id: r.asset, thumb: r.thumb });
      return `<div class="ndc${r.live ? ' live' : ''}"><div class="ndh"><img class="nda" src="assets/lz/avp${r.hero || 0}.webp" alt=""><div><b>${esc(first(r.n))}</b><small>${r.live ? `<span class="ndl">● LIVE</span> · ${esc(cur)}` : r.last ? `Last worked ${esc(ago(Date.parse(r.last)))}` : 'Not started yet'}</small></div>${dt}</div>
        ${r.live ? `<div class="ndtm">⏱ <span class="ndt" data-since="${Date.parse(r.since)}">0:00:00</span><small>on this session</small></div>` : ''}
        <button class="ndx" data-open="${esc(r.asset)}"><span class="apimg sm" style="background-image:url('${esc(th)}')"></span><span><b>${esc(r.asset)} · ${esc(shortName({ name: r.name, id: r.asset }))}</b><small>${esc(r.cat || '')}</small></span></button>
        <div class="nds">${S.map(([k, v]) => `<i class="${v.status === 'done' ? 'd' : v.status === 'in_progress' ? 'p' : ''}" title="${esc(k)}"></i>`).join('')}<em>${dn}/${S.length} steps</em></div>
        <div class="ndm"><span>Today <b>${hmm(r.today)}</b></span><span>Total <b>${hmm(r.mins)}</b></span></div></div>`; };
    const paint = () => { const L = BLD.rows, lv = L.filter((r) => r.live).length;
      d.innerHTML = `<div><button class="btn x" data-x aria-label="Close">✕</button><div class="cph"><img src="assets/lz/step_assets.webp" alt=""><div><h3>Now building</h3><p class="hello-s">${lv ? `${lv} working right now · ` : ''}${L.length} on missions. Every hour here becomes part of the game.</p></div></div>
        <div class="ndg">${L.length ? L.map(card).join('') : '<p class="cpempty">No missions yet.</p>'}</div></div>`; };
    const tick = () => { d.querySelectorAll('.ndt[data-since]').forEach((e) => { const s = Math.max(0, (Date.now() - +e.dataset.since) / 1000 | 0); e.textContent = `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }); };
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) { clearInterval(tk); return d.remove(); } const o = e.target.closest('[data-open]'); if (o) { clearInterval(tk); d.remove(); const a = ASSETS.find((x) => x.id === o.dataset.open); if (a) assetPanel(a); } });
    paint(); tick(); tk = setInterval(() => { if (!d.isConnected) return clearInterval(tk); tick(); }, 1000); R.appendChild(d); sfx.hover();
  }
  function assignBoard() {   // staff: every asset in one list, filter by interest / nobody yet / branch, assign in one tap
    if (!['faculty', 'admin'].includes(CAP) || PV) return;
    const d = document.createElement('div'); d.className = 'rqp apn catp asb'; let F = 'want', B = 'all', Q = '';
    const due0 = new Date(Date.now() + 5.5 * 3600e3 + 3 * 864e5).toISOString().slice(0, 10);
    const real = () => ASSETS.filter((a) => a.id !== 'NEW');
    const cnt = (f) => real().filter((a) => pass(a, f)).length;
    const pass = (a, f) => { const t = (a.team || []).length, w = (a.interest || []).length, { all, done } = stepInfo(a);
      return f === 'all' ? true : f === 'want' ? openAsks(a).length > 0 : f === 'nobody' ? !t && !w : f === 'open' ? !t : f === 'team' ? t > 0 && done < all.length : f === 'late' ? t > 0 && a.due && new Date(a.due) < new Date(new Date().toDateString()) && done < all.length : f === 'done' ? all.length && done === all.length : true; };
    const avatar = (p) => `<img src="assets/lz/avp${p.hero || 0}.webp" alt="">`;
    const rowH = (a) => { const want = openAsks(a), team = a.team || [], { all, done, now } = stepInfo(a), wE = new Set(want.map((x) => x.email)), P = phasesOf(a), fp = freePh(a), ph0 = (want.map(askPh).find((p) => fp.includes(p))) || fp[0];
      const others = ELIG.filter((p) => !wE.has(p.email) && !team.some((m) => m.email === p.email));
      return `<div class="asr" data-a="${esc(a.id)}"><button class="asi" data-open="${esc(a.id)}" title="Open the asset"><span class="apimg sm" style="background-image:url('${esc(assetThumb(a))}')"></span><span><b>${esc(a.id)} · ${esc(shortName(a))}</b><small style="color:${CATS[a.cat].c}">${esc(CATS[a.cat].n)}</small><small>${team.length ? (done === all.length && all.length ? '✓ Complete' : `${done}/${all.length} steps${now ? ' · now ' + esc(now) : ''}`) : 'Nobody assigned'}${a.due ? ' · ⏱ ' + esc(fmtD(a.due)) : ''}</small></span></button>
        <div class="asw">${team.length ? `<span class="asl">Team</span>${team.map((m) => `<span class="asp on">${avatar(m)}${esc(first(m.name))}</span>`).join('')}` : ''}
          ${want.length ? `<span class="asl wn">🙋 <span class="wc">${want.length}</span> ask${want.length === 1 ? 's' : ''} · tap to pick</span>${want.map((x) => `<button class="asp want" data-pick="${esc(x.email)}" aria-pressed="false" title="Select ${esc(x.name)}">${avatar(x)}${esc(first(x.name))}${P.length ? `<i class="asphi">${PHE[askPh(x) || P[0]] || ''}</i>` : ''}</button>`).join('')}` : ''}
          ${!team.length || (P.length && fp.length) ? `<select class="aso" aria-label="Pick another student"><option value="">${want.length ? '+ someone else' : '+ pick a student'}</option>${others.map((p) => `<option value="${esc(p.email)}">${esc(p.name)}${(p.paths || []).length ? ' · ' + esc(p.paths.join(', ')) : ''}</option>`).join('')}</select>` : ''}</div>
        ${team.length && !(P.length && fp.length) ? `<button class="btn sm" data-open="${esc(a.id)}">Open</button>` : `<div class="asg">${P.length ? `<select class="asph" aria-label="Phase">${fp.map((p) => `<option value="${esc(p)}"${p === ph0 ? ' selected' : ''}>${PHE[p]} ${esc(p)}</option>`).join('')}</select>` : ''}<input type="date" class="asd" value="${esc(a.due || due0)}" aria-label="Deadline"><button class="btn sm pri" data-go="${esc(a.id)}" disabled>Assign</button></div>`}</div>`; };
    const paint = () => {
      const L = real().filter((a) => pass(a, F) && (B === 'all' || a.cat === B) && (!Q || (a.id + ' ' + shortName(a)).toLowerCase().includes(Q)));
      const chip = (f, t) => `<button class="asf${F === f ? ' on' : ''}" data-f="${f}">${t} <i>${cnt(f)}</i></button>`;
      d.innerHTML = `<div><button class="btn x" data-x aria-label="Close">✕</button><div class="cph"><img src="assets/lz/step_assets.webp" alt=""><div><h3>Assign board</h3><p class="rul" data-rul>📜 Studio rules: loading…</p><p class="hello-s">Every Level Zero asset in one list. Tap the students who asked (or pick anyone), choose the phase, set the deadline, press Assign. Modelling goes first; texturing, rigging and in-engine are given per asset after QA.</p></div></div>
        <div class="asfl">${chip('want', '🙋 Has interest')}${chip('nobody', 'Nobody yet')}${chip('open', 'All unassigned')}${chip('team', 'In progress')}${chip('late', '⏰ Overdue')}${chip('done', '✓ Complete')}${chip('all', 'Everything')}</div>
        <div class="asfl"><select class="asb2" aria-label="Branch"><option value="all">All branches</option>${Object.keys(CATS).filter((k) => real().some((a) => a.cat === k)).map((k) => `<option value="${k}"${B === k ? ' selected' : ''}>${esc(CATS[k].n)}</option>`).join('')}</select><input class="asq" placeholder="Search P014, screen, pod…" value="${esc(Q)}" aria-label="Search"></div>
        <div class="asl2">${L.length ? L.map(rowH).join('') : `<p class="cpempty">Nothing here${F === 'want' ? ' yet: no student has asked for an unassigned asset. Their chat message is posted, give them a little time.' : '.'}</p>`}</div></div>`;
      const qi = d.querySelector('.asq'); if (Q) { qi.focus(); qi.setSelectionRange(Q.length, Q.length); }
      rpc('prod_lz_rules', { p_event: event.id }).then(({ data }) => { const L = data?.list || [], y = L.filter((x) => x.at), n = L.filter((x) => !x.at), el = d.querySelector('[data-rul]'); if (el) el.innerHTML = L.length ? `📜 Studio rules accepted: <b>${y.length}/${L.length}</b>${n.length ? ` · waiting for ${n.map((x) => esc(first(x.name))).join(', ')}` : ' · everyone is in 🎉'}` : ''; }).catch(() => {});
    };
    const picks = (r) => [...r.querySelectorAll('[data-pick][aria-pressed="true"]')].map((b) => b.dataset.pick).concat(r.querySelector('.aso')?.value ? [r.querySelector('.aso').value] : []);
    const sync = (r) => { const b = r.querySelector('[data-go]'); if (b) { const n = picks(r).length; b.disabled = !n; b.textContent = n > 1 ? `Assign ${n}` : 'Assign'; } };
    d.addEventListener('click', async (e) => {
      if (e.target === d || e.target.closest('[data-x]')) return d.remove();
      const f = e.target.closest('[data-f]'); if (f) { F = f.dataset.f; sfx.hover(); return paint(); }
      const o = e.target.closest('[data-open]'); if (o) { d.remove(); return assetPanel(ASSETS.find((x) => x.id === o.dataset.open)); }
      const pk = e.target.closest('[data-pick]'); if (pk) { pk.setAttribute('aria-pressed', pk.getAttribute('aria-pressed') !== 'true'); return sync(pk.closest('.asr')); }
      const go = e.target.closest('[data-go]'); if (go) { const r = go.closest('.asr'), em = picks(r); if (!em.length) return; go.disabled = true; go.textContent = 'Assigning…';
        const A = ASSETS.find((x) => x.id === go.dataset.go), phx = r.querySelector('.asph')?.value, cm = claimMap(A), stx = phx ? phSteps(A, phx).filter((x) => !cm[x]) : [];
        const { data } = await rpc('prod_lz_assign', { p_event: event.id, p_asset: go.dataset.go, p_emails: em, p_stages: stx, p_due: r.querySelector('.asd').value || null });
        if (!data?.ok) { toast(data?.error || 'Could not assign'); go.disabled = false; go.textContent = 'Assign'; return; }
        sfx.rise(); toast(`${go.dataset.go} assigned to ${(data.done || []).join(' and ')}.`); await fetchAssets(); paint(); }
    });
    d.addEventListener('change', (e) => { if (e.target.matches('.aso')) sync(e.target.closest('.asr')); if (e.target.matches('.asb2')) { B = e.target.value; paint(); } });
    d.addEventListener('input', (e) => { if (e.target.matches('.asq')) { Q = e.target.value.trim().toLowerCase(); clearTimeout(d._t); d._t = setTimeout(paint, 180); } });
    if (!cnt('want')) F = 'open';
    paint(); R.appendChild(d); sfx.hover();
  }
  function catPanel(k) {   // everything happening inside one branch, for everyone
    seen('assets');
    const L = ASSETS.filter((a) => a.cat === k), wait = ITEMS.filter((x) => x.cat === k && !x.ok).length, d = document.createElement('div'); d.className = 'rqp apn catp';
    const row = (a) => { const { all, done, now } = stepInfo(a); return `<button class="arow" data-a="${esc(a.id)}"><span class="apimg sm" style="background-image:url('${esc(assetThumb(a))}')"></span><span class="ainf"><b>${esc(a.id)} · ${esc(shortName(a))}</b><small>${done === all.length && all.length ? '✓ Complete' : now ? 'Now: ' + esc(now) : 'Waiting'}${a.due ? ' · ⏱ ' + esc(fmtD(a.due)) : ''} · ${done}/${all.length} steps</small><i class="pbar"><b style="width:${all.length ? Math.round(done / all.length * 100) : 0}%"></b></i></span><span class="ateam">${(a.team || []).map((m) => `<img src="assets/lz/avp${m.hero || 0}.webp" alt="" title="${esc(m.name)}">`).join('') || `<em>${(a.interest || []).length ? (a.interest || []).length + ' asked' : 'Open'}</em>`}</span></button>`; };
    d.innerHTML = `<div style="--c:${CATS[k].c}"><button class="btn x" data-x aria-label="Close">✕</button><div class="cph"><img src="assets/lz/g_${CAT_ICON[k]}.webp" alt=""><div><h3>${esc(CATS[k].n)}</h3><p class="hello-s">${L.length} asset${L.length === 1 ? '' : 's'} · ${L.filter((a) => (a.team || []).length).length} with a team · ${wait} idea${wait === 1 ? '' : 's'} waiting for approval</p></div></div>
      <details class="cpg"${L.length ? '' : ' open'}><summary>What happens in ${esc(CATS[k].n)}</summary><p><b>What it is:</b> ${esc(BGUIDE[k][0])}</p><p><b>The ${k === 'sty' ? 'brief' : k === 'bp' ? 'spec' : 'reference sheet'} from the Academic Head holds:</b> ${esc(BGUIDE[k][1])}</p><div class="cpst">${STEPS[k].map((st, i) => `<span><em>${i + 1}</em>${esc(st)}</span>`).join('<i>›</i>')}</div></details>
      ${(() => { const W = (FEED.working || []).filter((w) => L.some((a) => a.id === w.asset)); return W.length ? `<p class="cpw">▶ Working now: ${W.map((w) => `<b>${esc(first(w.n))}</b> · ${esc(w.stage || '')} ${esc(w.asset)}`).join(' &nbsp;·&nbsp; ')}</p>` : ''; })()}${['faculty', 'admin'].includes(CAP) && !PV ? `<form class="addas"><input name="n" maxlength="80" placeholder="New ${esc(CATS[k].n)} asset, e.g. ${esc(ADDEX[k] || 'Rusted cryo pod')}" aria-label="New asset name"><button class="btn primary" type="submit">＋ Add asset</button><small>Then upload its reference sheet (image + PDF). Students in this branch can opt in straight away.</small></form>` : ''}
      ${k === 'ui' ? `<div class="ostc"><button class="ostcb" data-ost><img src="assets/ost/cover_600.jpg" alt=""><span><small>Original soundtrack · 15 final tracks</small><b>Path to Oblivion</b><em>Music by ThinkforBetter · press play, then read how every track works in the game</em></span><i>▶</i></button><button class="btn" data-ostg>${ic('book-open', 15)} How to use it in the game</button><a class="btn" href="assets/ost/LZ_Make_Your_Own_Game_Music.pdf" download="LZ_Make_Your_Own_Game_Music.pdf" title="One-page guide by the Academic Head">${ic('file-down', 15)} Make your own music · guide</a></div>` : ''}
      ${(() => { if (!canDl()) return ''; const D = dlSets(k, L); return D.some((x) => x[2].length) ? `<div class="cpdl"><span>⬇ Download from ${esc(CATS[k].n)}</span>${D.filter((x) => x[2].length).map(([id, lb, f]) => `<button class="btn" data-dl="${id}">${lb} · ${f.length}</button>`).join('')}</div>` : ''; })()}
      ${L.length ? `<div class="alist">${L.map(row).join('')}</div>` : `<div class="cpempty"><img src="assets/lz/step_assets.webp" alt=""><p><b>No ${esc(CATS[k].n.toLowerCase())} assets yet.</b> ${CAP === 'student' ? 'The Academic Head is preparing the reference sheets from the approved story. When one lands here, open it and press <b>I want to build this</b>.' : 'Add the first one above, or approve an idea of this kind.'}</p></div>`}</div>`;
    R.appendChild(d); sfx.hover();
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) return d.remove();
      if (e.target.closest('[data-ost]')) { d.remove(); return ost(); } if (e.target.closest('[data-ostg]')) { d.remove(); return ost({ tab: 'g' }); }
      const dl = e.target.closest('[data-dl]'); if (dl) { const x = dlSets(k, L).find((z) => z[0] === dl.dataset.dl); return bulk(dl, `LEVEL ZERO - ${CATS[k].n.replace('&', 'and')} - ${x[1]}`, x[2]); }
      const r = e.target.closest('[data-a]'); if (r) { d.remove(); assetPanel(ASSETS.find((x) => x.id === r.dataset.a)); } });
    const fm = d.querySelector('.addas'); if (fm) fm.onsubmit = async (e) => {
      e.preventDefault(); const nm = fm.n.value.trim(), bt = fm.querySelector('button'); if (nm.length < 3) return toast('Give the asset a name first.');
      bt.disabled = true; bt.textContent = 'Adding…';
      const { data } = await rpc('prod_lz_asset_add', { p_event: event.id, p_cat: k, p_name: nm });
      if (!data?.ok) { bt.disabled = false; bt.textContent = '＋ Add asset'; return toast(data?.error || 'Could not add the asset.'); }
      await fetchAssets(); podsFromAssets(); d.remove(); sfx.rise(); toast(`${data.asset} added. Now upload its reference sheet.`);
      const na = ASSETS.find((x) => x.id === data.asset); if (na) assetPanel(na);
    };
  }
  const ADDEX = { env: 'Cryo hall corridor', chr: 'Lab guard robot', prp: 'Power cell', bp: 'Door keypad logic', lfx: 'Emergency red alarm light', ui: 'Pause menu', sty: 'Opening cutscene' };
  const BADGES = [['spark', '⚡', 'First spark', 'Drop your first idea on the map'], ['loved', '💗', 'Most loved', 'Have the most loved ideas, or a batch favourite'], ['storyteller', '🔥', 'Storyteller', 'Tell your first story at the Story Campfire'], ['canon', '👑', 'Canon', 'Your story becomes the story of the game'], ['ontime', '⏱', 'On time', 'Deliver an asset before its deadline'], ['firsttry', '💎', 'First try', 'Get a step approved on the first try'], ['team', '🤝', 'Team player', 'Finish an asset together with teammates'], ['pathmaster', '🧭', 'Path master', 'Acknowledge every topic of one path'], ['bughunter', '🐞', 'Bug hunter', 'Report or fix 3 real bugs in the playtest builds'],
    ['explorer', '🗺️', 'Explorer', 'Join Level Zero: pick your hero and your paths'], ['prolific', '🌟', 'Idea machine', 'Drop 5 or more ideas on the map'], ['catstar', '🏆', 'Category star', 'Own the most loved idea of a category'],
    ['voice', '💬', 'Campfire voice', 'Write 3 comments, replies or options at the Story Campfire'], ['forger', '⚗️', 'Story forger', 'Forge a remix story in the Story Forge']];
  function earned(c, mine) {
    const tp = ACK[c.id.slice(1)] || [], E = new Set();
    if (c.items.length) E.add('spark'); if (STORIES.some((x) => x.key === c.id)) E.add('storyteller'); if (STORIES.some((x) => x.key === c.id && x.locked)) E.add('canon'); if (c.star || c.items.some(isFav)) E.add('loved');
    if (mine.some((a) => (a.team || []).length > 1 && stepInfo(a).all.length && stepInfo(a).done === stepInfo(a).all.length)) E.add('team');
    if ((c.av.paths || []).some((k) => (TOPIC_PATHS[k] || []).length && TOPIC_PATHS[k].every((t) => tp.includes(t)))) E.add('pathmaster');
    if (c.av.hero) E.add('explorer'); if (c.items.length >= 5) E.add('prolific');
    if (CK.some((k) => { const top = S.ideas.filter((d) => d.cat === k).sort((a, b) => (b.love || 0) - (a.love || 0))[0]; return top && (top.love || 0) >= 2 && top.who === c.id; })) E.add('catstar');
    if (STORIES.reduce((n, x) => n + (x.comments || []).filter((m) => m.key === c.id).length + (x.alts || []).filter((a) => a.key === c.id).length, 0) >= 3) E.add('voice');
    if (STORIES.some((x) => x.key === c.id && x.remix && Object.keys(x.remix).length)) E.add('forger');
    if (STORIES.some((x) => x.locked && x.remix && Object.values(x.remix).some((v) => { const r = String(v); return r[0] === 'a' ? STORIES.some((y) => (y.alts || []).some((a) => 'a' + a.id === r && a.key === c.id)) : STORIES.find((y) => y.id === +r)?.key === c.id; }))) E.add('canon');
    const BG = (HUDM?.bugs || []); if (BG.filter((g) => g.by_key === c.id && g.status !== 'wontfix').length + BG.filter((g) => g.to_key === c.id && ['fixed', 'closed'].includes(g.status)).length >= 3) E.add('bughunter');
    return E;
  }
  function profilePanel(c) {   // the hero's board: who they are, what they are building, what they have earned
    const mine = ASSETS.filter((a) => (a.team || []).some((m) => m.name === c.name)), E = earned(c, mine), isle = c.av.isle || 'tech', ic = ISL[isle][1], hero = HEROES[(c.av.hero || 1) - 1], tp = ACK[c.id.slice(1)] || [], lv = c.id[0] === 'r' ? 1 + tp.length : 0, me = S.roster.find((r) => r.mine && 'r' + r.id === c.id);
    const d = document.createElement('div'); d.className = 'rqp prof'; d.style.setProperty('--ic', ic);
    d.innerHTML = `<div><button class="btn x" data-x aria-label="Close">✕</button>
      <div class="pfh"><div class="pfst"><span class="pfaura"></span>${c.av.hero ? `<img class="pffig" src="assets/lz/av${c.av.hero}.webp" alt="">` : '<img class="pffig holo" src="assets/lz/av0.webp" alt="">'}<img class="pfisl" src="assets/lz/island_${isle}.webp" alt=""></div>
        <div class="pfi"><p class="pfk">${c.av.hero ? esc(hero[1]) : 'Hero not chosen yet'} · ${esc(ISL[isle][0])} island</p><h3>${esc(c.name)}</h3>${lv ? `<p class="pflv">Level ${lv}</p>` : ''}
          <div class="pfs"><div><b>${c.items.length}</b>ideas</div><div><b>${c.loves}</b>♥ received</div><div><b>${c.items.filter((x) => x.ok).length}</b>approved</div><div><b>${mine.length}</b>assets</div><div><b>${STORIES.filter((x) => x.key === c.id).length}</b>stories</div><div><b>${E.size}/${BADGES.length}</b>badges</div></div>
          <div class="row">${(c.av.paths || []).map((k) => TR[k] ? `<span class="pfp" style="--c:${TR[k].c}"><img src="assets/lz/g_${k}.webp" alt="">${esc(TR[k].n)} <em>Lv ${pathLv(tp, k)}</em></span>` : '').join('')}</div>
          <div class="row">${CLIPS[c.id] || c.av.hero ? '<button class="btn" data-hi>🔊 Hear hello</button>' : ''}${me ? '<button class="btn pri" data-ed>Edit my hero</button>' : ''}</div></div></div>
      <p class="ah">Working on now</p>${mine.length ? `<div class="alist">${mine.map((a) => { const { all, done, now } = stepInfo(a), m = a.team.find((x) => x.name === c.name), h = holds(m, all); return `<button class="arow" data-a="${esc(a.id)}"><span class="apimg sm" style="background-image:url('${esc(assetThumb(a))}')"></span><span class="ainf"><b>${esc(a.id)} · ${esc(shortName(a))}</b><small>${h.length === all.length ? 'All steps' : esc(h.join(', '))}${now ? ' · now: ' + esc(now) : ''}${a.due ? ' · ⏱ ' + esc(fmtD(a.due)) : ''}</small><i class="pbar"><b style="width:${all.length ? Math.round(done / all.length * 100) : 0}%"></b></i></span></button>`; }).join('')}</div>` : `<p class="hello-s pfnone">Not assigned to an asset yet. ${(c.av.paths || []).length ? 'Faculty match students to assets by their paths.' : 'Picking paths helps the faculty match them to assets.'}</p>`}
      <p class="ah">Achievements · ${E.size} of ${BADGES.length}</p><div class="bgrid">${BADGES.map(([k, e, n, how]) => `<div class="bdge ${E.has(k) ? 'on' : ''}" title="${esc(how)}"><span class="hex" data-k="${k}"><img src="assets/lz/badge_${k}.webp" alt="" onerror="this.remove()"><i>${e}</i></span><b>${esc(n)}</b><small>${E.has(k) ? 'Earned' : esc(how)}</small></div>`).join('')}</div></div>`;
    R.appendChild(d); sfx.open ? sfx.open() : sfx.hover();
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) return d.remove(); if (e.target.closest('[data-ed]')) { d.remove(); return openAvatar(); } if (e.target.closest('[data-hi]')) { heard.delete(c.id); said[c.id] = 0; return greet(c); } const r = e.target.closest('[data-a]'); if (r) { d.remove(); assetPanel(ASSETS.find((x) => x.id === r.dataset.a)); } });
  }
  /* ---------- what to do next: a small rotating mission line ---------- */
  let ctaI = 0, ctaT = 0;
  $('#bar').addEventListener('click', (e) => { if (!e.target.closest('[data-tk]') || !TICK || !TICK[1]) return; TICK[1](); });
  function cta() {
    const b = cta;
    const mineN = CREATORS.find((c) => S.roster.some((r) => r.mine && 'r' + r.id === c.id))?.items.length || 0, open = ASSETS.filter((a) => !(a.team || []).length).length, wait = ITEMS.filter((x) => !x.ok).length;
    const M = isStaff() ? [[`★ ${wait} idea${wait === 1 ? '' : 's'} waiting for approval · hover one and press Approve`, null], open ? [`⚙ ${open} asset${open === 1 ? '' : 's'} need a team · tap a ring on the tree`, () => $('#ztree').click()] : null, [STORIES.length ? `🔥 ${STORIES.length} stor${STORIES.length === 1 ? 'y' : 'ies'} at the Story Campfire · read and react` : '🔥 The Story Campfire is open: the batch writes the story the game follows', () => openCF()]]
      : [ITEMS.some((i) => !i.mine && !i.my) ? [`♥ ${ITEMS.filter((i) => !i.mine && !i.my).length} ideas are waiting for your reaction · tap to see them`, () => { FILTER = 'todo'; chips(); applyFilter(); fitTo(bounds(1)); }] : null, mineN ? [`✦ You have ${mineN} idea${mineN === 1 ? '' : 's'} on the map · drop more any time`, () => $('#add').click()] : ['✦ Drop your first idea · earn the First spark badge', () => $('#add').click()], ['🎨 Approved ideas start with a reference sheet: the final look everyone builds from', () => howPanel()], open ? [`⚙ ${open} asset${open === 1 ? '' : 's'} need builders · open the tree and ask for one`, () => $('#ztree').click()] : null, [STORIES.length ? `🔥 ${STORIES.length} stor${STORIES.length === 1 ? 'y is' : 'ies are'} at the Story Campfire · tell yours` : '🔥 Tell the first story at the Story Campfire · earn the Storyteller badge', () => openCF(true)], ['🏆 Tap any hero to see their profile and badges', null]];
    M.splice(1, 0, ['♪ Path to Oblivion · the game soundtrack is out · tap to listen', () => ost()]);
    $('#add').classList.toggle('call', CAP === 'student' && !mineN);
    const L = M.filter(Boolean); b._m = L[ctaI++ % L.length]; TICK = b._m; if (!FOCUS) { paintBar(); const t = $('#bar .tkr'); if (t) { t.classList.remove('in'); void t.offsetWidth; t.classList.add('in'); } }
    clearTimeout(ctaT); ctaT = setTimeout(() => alive && cta(), 7000);
  }
  let CFO = null;
  async function openCF(compose) {
    seen(compose === 'forge' ? 'forge' : 'campfire');
    if (CFO) return; const people = {};
    S.roster.forEach((r) => { people['r' + r.id] = { name: r.name, hero: r.hero, ic: ISL[ISLE['r' + r.id]]?.[1] }; });
    (S.others || []).forEach((o) => { people[o.key] = { name: o.name, hero: o.hero, ic: ISL[ISLE[o.key]]?.[1] }; });
    CREATORS.forEach((c) => { if (!people[c.id]) people[c.id] = { name: c.name, hero: c.av.hero, ic: ISL[c.av.isle]?.[1] }; });
    const me = S.roster.find((r) => r.mine); if (me && S.me) people['r' + me.id].hero = S.me.hero;
    const ideas = mapIdeas(people);
    document.body.classList.add('lz-cf');
    CFO = await openCampfire({ sb, event, R, url, toast, people, ideas, myname: myName(), sound: () => sOn, preview: !!PV, compose, drop: () => new Promise((res) => { DROPCB = () => res(mapIdeas(people)); upv.classList.add('above'); $('#add').click(); }), onClose: (L) => { CFO = null; document.body.classList.remove('lz-cf'); STORIES = L || STORIES; paintCF(); cta(); } });
  }
  let DROPCB = null;
  function mapIdeas(people) {
    return [...S.ideas].sort((a, b) => (b.ok ? 1 : 0) - (a.ok ? 1 : 0) || (b.love || 0) - (a.love || 0)).map((d) => ({ id: d.id, code: CODE[d.id], t: d.t, thumb: url(d.thumb || d.path), kind: d.kind, cat: d.cat, love: d.love || 0, may: d.may || 0, no: d.no || 0, notes: d.notes || 0, by: people[d.who]?.name || '', ok: !!d.ok }));

  }
  function heroCheck() {
    if (CAP !== 'student' || PV || !S.me || !S.me.hero || S.me.check || $('#hcheck')) return; let seen = false; try { seen = sessionStorage.getItem('lz-hc') === '1'; sessionStorage.setItem('lz-hc', '1'); } catch (e) { /* ok */ } if (seen) return;   // once per visit, until answered
    const h = HEROES[S.me.hero - 1], d = document.createElement('div'); d.id = 'hcheck'; d.className = 'hud hcheck';
    d.innerHTML = `<img src="assets/lz/avp${S.me.hero}.webp" alt=""><div><b>Quick check: is ${esc(h[1])} really you?</b><span>Your hero stands on your island, speaks your hello and represents you to the whole batch. Every student picks the one that feels most like them. Here are all ${HEROES.length}:</span>
      <div class="hpick">${HEROES.map(([k, n]) => `<button data-h="${k}" title="${esc(n)}" aria-pressed="${k === S.me.hero}"><img src="assets/lz/avp${k}.webp" alt=""><small>${esc(n)}</small></button>`).join('')}</div>
      <div class="row"><button class="btn" data-k>Yes, keep ${esc(h[1])}</button><button class="btn pri" data-c>Change my hero</button></div></div>`;
    R.appendChild(d); const done = (ch) => { S.me.check = ch; rpc('prod_lz_herocheck', { p_event: event.id, p_choice: ch }); d.remove(); };
    d.addEventListener('click', (e) => { const hb = e.target.closest('[data-h]'); if (hb) { done('changed'); openAvatar(); draft.hero = +hb.dataset.h; if (!draft.vset) draft.voice = HERO_G[draft.hero] ?? 0; paintHS(); return; }
      if (e.target.closest('[data-k]')) { done('kept'); toast('Great. Your hero it is.'); } if (e.target.closest('[data-c]')) { done('changed'); openAvatar(); } });
  }
  /* ---------- faculty: the whole batch at a glance ---------- */
  async function boardPanel() {
    const { data } = await rpc('prod_lz_board', { p_event: event.id }); if (!data?.ok) return toast(data?.error || 'Could not load the batch board');
    const lovesOf = (nm) => ITEMS.filter((x) => x.who?.name === nm).reduce((s, x) => s + (x.love || 0), 0), stLoves = (nm) => STORIES.filter((s) => s.name === nm).reduce((t, s) => t + 2 * (s.love || 0) + (s.may || 0) - (s.no || 0), 0);
    const P = (data.people || []).map((p) => ({ ...p, score: lovesOf(p.name) + stLoves(p.name) })).sort((a, b) => (+!!b.joined - +!!a.joined) || b.score - a.score || b.ideas - a.ideas || b.reacted - a.reacted), joined = P.filter((p) => p.joined), wait = ITEMS.filter((x) => !x.ok).sort((a, b) => b.love - a.love || a.no - b.no), tot = data.total_ideas || 0;
    const topI = [...ITEMS].sort((a, b) => (b.love * 2 + b.may - b.no) - (a.love * 2 + a.may - a.no)).slice(0, 5), topS = [...STORIES].filter((s) => !s.example).sort((a, b) => (2 * b.love + b.may - b.no) - (2 * a.love + a.may - a.no)).slice(0, 3);
    const d = document.createElement('div'); d.className = 'rqp apn board';
    d.innerHTML = `<div><button class="btn x" data-x aria-label="Close">✕</button><h3>Batch board</h3>
      <div class="pfs"><div><b>${joined.length}/${P.length}</b>joined</div><div><b>${joined.filter((p) => p.hero).length}</b>heroes chosen</div><div><b>${tot}</b>ideas</div><div><b>${ITEMS.filter((x) => x.ok).length}</b>approved</div><div><b>${ASSETS.length}</b>assets</div><div><b>${STORIES.length}</b>stories</div></div>
      <div class="ranks"><div><p class="ah">🏆 Most-loved ideas</p>${topI.map((it, i) => `<button class="rk" data-it="${esc(it.id)}"><em>${i + 1}</em><span class="apimg sm" style="background-image:url('${esc(thumb(it))}')"></span><span class="ainf"><b>${esc(it.t)}</b><small>${esc(it.who.name)} · ${esc(CATS[it.cat].n)}</small></span><i style="color:var(--love)">♥ ${it.love}</i></button>`).join('')}</div>
        <div><p class="ah">🔥 Most-loved stories</p>${topS.map((st, i) => `<button class="rk" data-cf="1"><em>${i + 1}</em><span class="ainf"><b>${esc(st.title)}</b><small>${esc(String(st.name || '').split(' · ')[0])}</small></span><i style="color:var(--love)">♥ ${st.love || 0}</i><i>〜 ${st.may || 0}</i></button>`).join('') || '<p class="hello-s">No stories yet.</p>'}</div></div>
      <div class="apcols two"><div><p class="ah">Students · ranked by loves on their ideas and stories</p><div class="btbl">${P.map((p) => `<div class="brow ${p.joined ? '' : 'off'}"><em class="bk">${p.joined ? P.indexOf(p) + 1 : '–'}</em><img src="assets/lz/avp${p.hero || 0}.webp" alt=""><div><b>${esc(p.name)}</b><small>${p.joined ? `${p.hero ? esc(HEROES[p.hero - 1][1]) : 'no hero yet'} · ${p.paths} paths${p.island ? ' · ' + esc(ISL[p.island]?.[0] || '') + ' island' : ''}${p.hello ? ' · own hello' : ''}${p.check ? ` · hero check: ${p.check === 'kept' ? 'kept' : 'changed'}${p.check === 'changed' && p.hero_before && p.hero_before !== p.hero ? ' (was ' + esc(HEROES[p.hero_before - 1][1]) + ')' : ''}` : ''}` : 'not joined yet'}</small></div><span title="Ideas dropped">💡 ${p.ideas}</span><span title="Ideas they reacted to">♥ ${p.reacted}/${Math.max(0, tot - p.ideas)}</span><span title="Stories told">🔥 ${p.stories}</span></div>`).join('')}</div></div>
      <div><p class="ah">Waiting for approval · most loved first</p><div class="alist">${wait.slice(0, 30).map((it) => `<button class="arow" data-it="${esc(it.id)}"><span class="apimg sm" style="background-image:url('${esc(thumb(it))}')"></span><span class="ainf"><b>${esc(CODE[it.id] || '')} · ${esc(it.t)}</b><small>${esc(it.who.name)} · ${esc(CATS[it.cat].n)}</small></span><span class="votes"><i style="color:var(--love)">♥ ${it.love}</i> <i>〜 ${it.may}</i> <i>⊘ ${it.no}</i></span></button>`).join('') || '<p class="hello-s">Nothing waiting.</p>'}</div></div></div><div class="mbx" id="mbx"></div></div>`;
    R.appendChild(d); mailBox(d);
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) return d.remove(); const mk = e.target.closest('[data-mk]'); if (mk) { if (!mk.disabled) mailBox(d, { [mk.dataset.mk]: !mk.classList.contains('on') }); return; } if (e.target.closest('[data-cf]')) { d.remove(); openCF(); return; } const r = e.target.closest('[data-it]'); if (r) { d.remove(); let it = ITEMS.find((x) => String(x.id) === r.dataset.it); if (it && it.tuck) { OPENI.add(it.who.id); saveOpen(); render(true); paintIdeasAll(); it = ITEMS.find((x) => String(x.id) === r.dataset.it); } if (it) { flyTo(it.bx, it.by, PORT ? 0.7 : 0.9); setFocus(it); } } });
  }
  const MK = [['welcome', 'Welcome', 'Approved but not on the map yet · once'], ['assign', 'New mission', 'The moment an asset is assigned'], ['deadline', 'Deadline set', 'When a deadline is set or moved'], ['remind', 'Reminders', '2 days before and on the day · 9 am'],
    ['celebrate', 'Celebrations', 'Idea greenlit, story locked, idea loved by 3+'], ['digest', 'Monday briefing', 'Every Monday · 9 am'], ['nudge', 'React nudge', 'Polite · max every 4 days · 3+ ideas waiting'],
    ['milestone', 'Milestones', '3 days before and on the day · final also 7 days before'], ['builds', 'New build', 'To the batch when a playtest build is shared'], ['bugs', 'Bugs', 'Bug for you · your bug is fixed'], ['daily', 'Daily redo', 'When faculty ask for a redo on the Daily wall'], ['refcall', 'Builders wanted', 'Greenlit idea → students whose paths fit'], ['autoassign', 'Auto-assign after 24 h', 'Not an e-mail: best-fitting opt-ins get unpicked assets']];
  const MKN = { welcome: 'Welcome', assign: 'New mission', deadline: 'Deadline', remind2: '2 days left', remind0: 'Due today', greenlit: 'Greenlit', canon: 'Story locked', loved: 'Loved idea', digest: 'Monday briefing', nudge: 'React nudge', ms3: 'Milestone in 3 days', ms7: 'Final in 7 days', ms0: 'Milestone today', build: 'New build', bug: 'Bug for you', bugfix: 'Bug fixed', dredo: 'Daily redo', refcall: 'Builders wanted' };
  const agoT = (t) => { const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 60 ? `${Math.max(1, m)} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
  async function mailBox(d, set) {
    const box = d.querySelector('#mbx'); if (!box) return;
    if (set && PV) return toast('Preview only: nothing was changed.');
    const { data } = await rpc('prod_lz_mail_cfg', { p_event: event.id, p_set: set || null });
    if (!data?.ok) { if (set) toast(data?.error || 'Could not save'); box.innerHTML = ''; return; }
    if (set) toast('Saved.');
    const c = data.cfg || {}, ad = !!data.admin;
    box.innerHTML = `<p class="ah">✉ Student e-mails ${data.on ? '<em class="mon">on</em>' : '<em class="moff">switched off for this production</em>'}</p>
      <div class="mtg">${MK.map(([k, n, h]) => `<button class="mt ${c[k] ? 'on' : ''}" data-mk="${k}" ${ad ? '' : 'disabled'} title="${ad ? 'Tap to switch' : 'Only the Academic Head can switch these'}"><i></i><span><b>${n}</b><small>${esc(h)}</small></span></button>`).join('')}</div>
      <div class="apcols two"><div><p class="ah">Next up · ${(data.next || []).length}</p><div class="mlist">${(data.next || []).slice(0, 14).map((x) => `<div><b>${esc(MKN[x.kind] || x.kind)}</b><span>${esc(x.name)}</span></div>`).join('') || '<p class="hello-s">Nothing waiting.</p>'}</div>
      <p class="hello-s">The helper sends every 5 minutes between 8 am and 9 pm. Reminders wait for 9 am, the briefing for Monday 9 am. Nobody gets the same e-mail twice, and students who pressed “Stop these e-mails” get none.</p></div>
      <div><p class="ah">Recently sent</p><div class="mlist">${(data.sent || []).slice(0, 14).map((x) => `<div><b>${esc(MKN[x.kind] || x.kind)}</b><span>${esc(x.name)}</span><small>${esc(agoT(x.at))}</small></div>`).join('') || '<p class="hello-s">Nothing sent yet.</p>'}</div></div></div>`;
  }
  $('#boardB').onclick = boardPanel;
  $('#planB').onclick = () => import('./lzplan.js?v=101').then((m) => m.open(R, { admin: CAP === 'admin' && !PV, event: event.id, rpc: (f, a) => sb.rpc(f, a), assets: ASSETS.map((x) => ({ id: x.id, name: shortName(x), thumb: assetThumb(x), category: x.category, status: x.status, team: (x.team || []).map((mm) => ({ name: mm.name, status: mm.status })), interest: x.interest || [] })) })).catch((e) => console.error('floor plan', e));
  $('#prodB').onclick = () => { exit(); location.hash = '#/lz-work'; };
  // ---- the mission HUD: next milestone, today's daily, badges. Fixed on screen, never moves with the map
  let HUDM = null, HUDD = null, HUDG = null;
  liveSpin(); setTimeout(dock, 600); addEventListener('resize', () => { if (alive) dock(); });
  const seen = (sec) => { if (!PV) rpc('prod_lz_seen', { p_event: event.id, p_sec: sec }).catch(() => {}); };
  async function feedLoad() { if (!alive || document.hidden || PV) return; try { if (beatN++ % 2 === 0) rpc('prod_lz_beat', { p_event: event.id }); const { data } = await rpc('prod_lz_feed', { p_event: event.id }); try { const o = await rpc('prod_ost_live', { p_event: event.id }); if (o?.data) OSTL = o.data; } catch (e) { /* ok */ } try { const b = await rpc('prod_lz_builders', { p_event: event.id }); if (b?.data?.ok) { const was = JSON.stringify(BLD.rows.map((r) => [r.asset, r.live])); BLD = b.data; liveMarks(); if (was !== JSON.stringify(BLD.rows.map((r) => [r.asset, r.live]))) hud(); } } catch (e) { /* ok */ } if (data?.ok) { FEED = data; dock(); } } catch (e) { /* the feed is a bonus */ } }
  feedLoad(); const feedT = setInterval(() => { if (!alive) return clearInterval(feedT); feedLoad(); }, 30000);
  async function hudLoad() {
    try { const [m, d, g] = await Promise.all([sb.rpc('prod_lz_p3', { p_event: event.id }), sb.rpc('prod_lz_daily', { p_event: event.id, p_days: 1 }), sb.rpc('prod_lz_gdd', { p_event: event.id })]); HUDM = m.data?.ok ? m.data : null; HUDD = d.data?.ok ? d.data : null;
      const G = g.data?.sections || []; HUDG = { total: G.length, written: G.filter((x) => (x.body || '').trim()).length, locked: G.filter((x) => x.locked).length }; hud(); } catch (e) { /* optional */ }
  }
  function hud() {
    if (!S) return; try { orbs(); } catch (er) { /* decoration only */ }
    if (!HUDM) return;
    let h = $('#mhud'); if (!h) { h = document.createElement('div'); h.id = 'mhud'; h.className = 'hud mhud'; R.appendChild(h); h.addEventListener('click', hudClick); h.addEventListener('pointerover', (e) => { if (!TOUCH && e.target.closest('.lv')) liveList(true); }); h.addEventListener('pointerout', (e) => { if (!TOUCH && e.target.closest('.lv')) liveList(false); }); }
    const T = HUDM.today, M = (HUDM.milestones || []).filter((x) => x.due), next = M.find((x) => !x.done && x.due >= T), dd = next ? Math.round((Date.parse(next.due) - Date.parse(T)) / 864e5) : 0;
    const stu = CAP === 'student', posted = (HUDD?.posts || []).some((p) => p.mine && p.day === T), done = (HUDD?.posts || []).filter((p) => p.day === T).length, miss = (HUDD?.missing || []).length;
    const me = S.roster.find((r) => r.mine), mc = me && CREATORS.find((c) => c.id === 'r' + me.id), nb = mc ? earned(mc, ASSETS.filter((a) => (a.team || []).some((m) => m.name === mc.name))).size : 0;
    const openBugs = (HUDM.bugs || []).filter((g) => ['open', 'fixing'].includes(g.status)), myBugs = openBugs.filter((g) => g.for_me).length;
    const need = ASSETS.filter((a) => a.id !== 'NEW' && !(a.team || []).length && !(stu && (a.interest || []).some((x) => x.me)));
    const fmt = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const NS = nextStep();
    h.innerHTML = `<button class="mh nx" data-h="next" title="${esc(NS.tip)}"><span class="mk">NEXT STEP · ${NS.n} OF 5</span><b><img src="assets/lz/${NS.img}.webp" alt="">${esc(NS.t)}</b></button>${next ? `<button class="mh ms ${dd <= 3 ? 'hot' : ''}" data-h="ms" title="${esc(next.about || '')}"><span class="mk">NEXT MILESTONE</span><b>${esc(next.title)}</b><em>${dd === 0 ? 'TODAY' : dd === 1 ? 'tomorrow' : `<span class="lg">in </span>${dd}<span class="lg"> days</span><span class="sh">d</span>`}</em>
        <span class="mtr">${M.map((x) => `<i class="${x.done ? 'd' : x === next ? 'n' : ''}" title="${esc(x.title)} · ${esc(fmt(x.due))}"></i>`).join('<u></u>')}</span></button>` : ''}
      ${stu ? `<button class="mh dl ${posted ? 'ok' : 'todo'}" data-h="daily"><span class="mk">DAILY WALL</span><b><span class="mki">${ic(posted ? 'calendar-check' : 'calendar-check', 16)}</span><span class="lg"> ${posted ? 'Posted today' : 'Post today’s daily'}</span><span class="sh"> Daily</span></b></button>`
        : `<button class="mh dl" data-h="daily"><span class="mk">DAILY WALL</span><b><span class="mki">${ic('calendar-check', 16)}</span> ${done}<span class="lg"> posted${miss ? ` · ${miss} missing` : ''}</span></b></button>`}
      ${stu ? `<button class="mh bd" data-h="badge"><span class="mk">ACHIEVEMENTS</span><b><span class="mki">${ic('trophy', 16)}</span> ${nb}/${BADGES.length}<span class="lg"> badges</span></b></button>` : ''}
      ${(() => { const P = STORIES.flatMap((x) => ['world', 'hero', 'goal', 'wall', 'twist', 'end'].map((k) => { const q = (x.parts || {})[k] || {}; return { k, sc: 2 * (q.up || 0) + (q.may || 0) - (q.down || 0) - 2 * (q.rej || 0) }; })).filter((x) => x.sc > 0), n = new Set(P.map((x) => x.k)).size;
        return STORIES.length ? `<button class="mh fg" data-h="forge"><span class="mk">STORY FORGE</span><b><span class="mki">${ic('flask-conical', 16)}</span> ${n ? `${ic('crown', 14)} ${n} top part${n > 1 ? 's' : ''}` : 'mix the stories'}<span class="lg"> · play</span></b></button>` : ''; })()}
      ${BLD.rows.length ? (() => { const lv = BLD.rows.filter((r) => r.live).length; return `<button class="mh nw${lv ? ' on' : ''}" data-h="bld"><span class="mk">NOW BUILDING</span><b><span class="mki">${ic('hammer', 16)}</span> ${lv ? `${lv} live` : `${BLD.rows.length} on missions`}<span class="lg">${lv ? ` · ${BLD.rows.length} on missions` : ' · see who is building'}</span></b></button>`; })() : ''}
      ${need.length ? `<button class="mh nb" data-h="need"><span class="mk">BUILDERS WANTED</span><b><span class="mki">${ic('hard-hat', 16)}</span> ${need.length}<span class="lg"> ${stu ? 'to opt in' : 'unassigned'}</span></b></button>` : ''}
      ${myBugs || (!stu && openBugs.length) ? `<button class="mh bg" data-h="bugs"><span class="mk">BUG BOARD</span><b><span class="mki">${ic('bug', 16)}</span> ${stu ? myBugs : openBugs.length}<span class="lg"> ${stu ? 'for you' : 'open'}</span></b></button>` : ''}`;
  }
  /* ---------- the five steps from story to game, and where everyone is right now ---------- */
  const PHASES = [['step_story', 'Story', 'One story is approved at the Story Campfire.'], ['step_gdd', 'Game Design Doc', 'The approved story becomes the plan everyone follows.'],
    ['step_assets', 'Reference sheets', 'The Academic Head publishes a reference sheet for every asset.'], ['badge_explorer', 'Pick your asset', 'Students opt in; faculty assign the teams.'], ['step_build', 'Build', 'Start your timer, work step by step, submit for review.']];
  function nextStep() {
    const stu = CAP === 'student', locked = STORIES.some((x) => x.locked), G = HUDG || { total: 0, written: 0, locked: 0 }, gddOk = G.total && G.locked >= Math.min(3, G.total);
    const real = ASSETS.filter((a) => a.id !== 'NEW'), withRef = real.filter((a) => Object.keys(a.refs || {}).length), mine = real.filter((a) => (a.team || []).some((m) => m.me)), asked = real.filter((a) => (a.interest || []).some((x) => x.me));
    const ph = (n, t, tip) => ({ n, t, tip, img: PHASES[n - 1][0], go: n });
    if (!locked) return ph(1, stu ? 'Story lock · waiting for the final story' : 'Approve the final story', 'Production waits for one approved story.');
    if (!gddOk) return ph(2, stu ? 'Read the Game Design Doc' : 'Approve the Game Design Doc', 'The GDD is filled from the approved story. Everyone follows it.');
    if (!withRef.length) return ph(3, stu ? 'Reference sheets are on the way' : 'Upload the reference sheets', 'Each asset gets a front, side, back and top reference sheet.');
    if (stu && !mine.length) return ph(4, asked.length ? `You asked for ${asked.length} · waiting for faculty` : `${withRef.length} asset${withRef.length > 1 ? 's' : ''} ready · pick yours`, 'Open an asset and press “I want to build this”.');
    if (!stu && real.some((a) => !(a.team || []).length)) return ph(4, `${real.filter((a) => !(a.team || []).length).length} to assign`, 'Assign teams; students who opted in appear first.');
    return ph(5, stu ? `Build · ${mine.length} asset${mine.length > 1 ? 's' : ''} on you` : 'Production running', 'Start your timer on the step you are working on.');
  }
  function nextPanel() {
    const NS = nextStep(), stu = CAP === 'student', real = ASSETS.filter((a) => a.id !== 'NEW'), d = document.createElement('div'); d.className = 'rqp apn nxp';
    const cnt = (k) => { const L = real.filter((a) => a.cat === k); return { n: L.length, ref: L.filter((a) => Object.keys(a.refs || {}).length).length, team: L.filter((a) => (a.team || []).length).length }; };
    d.innerHTML = `<div><button class="btn x" data-x aria-label="Close">✕</button>
      <p class="eyebrow">FROM STORY TO GAME</p><h3>Where we are</h3>
      <ol class="nxs">${PHASES.map(([img, t, about], i) => `<li class="${i + 1 < NS.n ? 'd' : i + 1 === NS.n ? 'n' : ''}"><img src="assets/lz/${img}.webp" alt=""><div><b>${i + 1}. ${esc(t)}</b><small>${esc(about)}</small>${i + 1 === NS.n ? `<em>Now: ${esc(NS.t)}</em>` : ''}</div>${i + 1 < NS.n ? '<i>✓</i>' : ''}</li>`).join('')}</ol>
      <div class="nxgo">${NS.n === 1 ? '<button class="btn primary" data-go="story">🔥 Open the Story Campfire</button>' : ''}${NS.n <= 2 ? '<button class="btn" data-go="gdd">📜 Open the Game Design Doc</button>' : ''}<a class="btn" href="assets/lz/Level_Zero_GDD_Guide.pdf" target="_blank" rel="noopener" download>⬇ GDD guide (PDF)</a></div>
      <p class="eyebrow" style="margin-top:16px">ASSETS BY BRANCH</p>
      <div class="nxc">${CK.map((k) => { const c = cnt(k); return `<button data-c="${k}" style="--c:${CATS[k].c}"><img src="assets/lz/g_${CAT_ICON[k]}.webp" alt=""><b>${esc(CATS[k].n)}</b><small>${c.n ? `${c.n} asset${c.n > 1 ? 's' : ''} · ${c.ref} with a sheet · ${c.team} with a team` : stu ? 'Nothing yet · coming soon' : 'Empty · add the first asset'}</small></button>`; }).join('')}</div>
      ${real.length ? '' : `<p class="hello-s nxe">${stu ? 'Nothing is ready to build yet, and that is on purpose: every asset will come with a reference sheet made from the approved story, so you build the right thing the first time. You will get an email when your branch has one.' : 'No assets yet. Open a branch and use “＋ Add asset” to publish one with its reference sheet.'}</p>`}</div>`;
    R.appendChild(d); sfx.hover();
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('[data-x]')) return d.remove();
      const c = e.target.closest('[data-c]'); if (c) { d.remove(); catPanel(c.dataset.c); return; }
      const g = e.target.closest('[data-go]'); if (!g) return; d.remove();
      if (g.dataset.go === 'story') openCF(); else { try { sessionStorage.setItem('lz-tab', 'gdd'); } catch (er) { /* ok */ } warpExit('#/lz-work'); }
    });
  }
  const warpExit = (h) => { exit(); location.hash = h; };
  function orbs() {
    CREATORS.forEach((c) => { if (!c.el) return; const mine = ASSETS.filter((a) => (a.team || []).some((m) => m.name === c.name)), E = [...earned(c, mine)], st = c.el.querySelector('.stand'); if (!st) return;
      let o = c.el.querySelector('.orbs'); if (!o) { o = document.createElement('div'); o.className = 'orbs'; st.after(o); }
      const key = E.join(','); if (o.dataset.k === key) return; o.dataset.k = key;
      const R = PORT ? 92 : 108; o.innerHTML = E.slice(0, 8).map((k, i) => { const b = BADGES.find((x) => x[0] === k), sd = i % 2 ? 1 : -1, th = (34 + Math.floor(i / 2) * 15) * Math.PI / 180, x = sd * R * Math.sin(th), y = -18 - R * 1.05 * Math.cos(th); return b ? `<span class="orb" style="--i:${i};left:${x.toFixed(0)}px;top:${y.toFixed(0)}px" title="${esc(b[2])}"><img src="assets/lz/badge_${k}.webp" alt="" onerror="this.remove()"><i>${b[1]}</i></span>` : ''; }).join(''); });
  }
  const first = (n) => String(n || 'Someone').split(' · ')[0].split(' ')[0];
  const ago = (t) => { const d = Math.max(0, (Date.now() - t) / 1000); return d < 60 ? 'just now' : d < 3600 ? Math.floor(d / 60) + 'm ago' : d < 86400 ? Math.floor(d / 3600) + 'h ago' : Math.floor(d / 86400) + 'd ago'; };
  function clk(at) { const d = new Date(at); return isNaN(d) ? '' : d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', '').toLowerCase(); }
  function LIVE() {
    const F = [], P = (at, t, go, x) => { const n = Date.parse(at || ''); if (n > 0) F.push({ at: n, t, go, ...(x || {}) }); };
    (S?.ideas || []).forEach((d) => P(d.at, `${first(d.name)} dropped “${d.t}”`, ['idea', d.id], { n: d.name, sec: CATS[d.cat]?.n || '', c: CATS[d.cat]?.c, ic: d.kind === 'video' ? '🎬' : '💡' }));
    STORIES.forEach((st) => { P(st.at, `${first(st.name)} told the story “${st.title}”`, ['story'], { n: st.name, sec: 'Story Campfire', c: '#ff9a3c', ic: '🔥' }); (st.comments || []).forEach((c) => P(c.at, `${first(c.name)} talked about “${st.title}”`, ['story'], { n: c.name, sec: 'Story Campfire', c: '#ff9a3c', ic: '💬' })); (st.alts || []).forEach((x) => P(x.at, `${first(x.name)} suggested a new part for “${st.title}”`, ['story'], { n: x.name, sec: 'Story Campfire', c: '#ff9a3c', ic: '✍' })); });
    (HUDD?.posts || []).forEach((q) => P(q.at || q.created_at, `${first(q.name)} posted a daily update`, ['daily'], { n: q.name, sec: 'Daily wall', c: '#7fe6f2', ic: '📝' }));
    ASSETS.forEach((a) => Object.values(a.refs || {}).forEach((r) => P(r.at, `Reference ${r.name && /pdf$/i.test(r.name) ? 'brief' : 'sheet'} ready for ${a.id}`, ['asset', a.id], { n: 'Academic Head', sec: CATS[a.cat]?.n || '', c: CATS[a.cat]?.c, ic: '📐' })));
    const VERB = { started: ['▶', 'started'], stage_done: ['✓', 'finished'], submitted: ['📤', 'sent for review:'], approved: ['🏅', 'got approved:'], all_done: ['🏁', 'completed'] };
    (FEED.events || []).forEach((x) => { if (x.k === 'love') P(x.at, `${first(x.n)} loved ${first(x.o)}'s idea “${x.t}” · ${x.loves} of ${x.of} loves so far`, ['idea', x.idea], { n: x.n, sec: CATS[x.cat]?.n || '', c: CATS[x.cat]?.c, ic: '♥' });
      else if (x.k === 'visit' && !x.sec && x.role !== 'faculty') P(x.at, `${first(x.n)} came online 👋`, ['who', x.n], { n: x.n, sec: 'Online', c: '#46e08a', ic: '👋', key: 'on|' + x.n });
      else if (VERB[x.k]) { const a = ASSETS.find((y) => y.id === x.asset); P(x.at, `${first(x.n)} ${VERB[x.k][1]} ${x.stage && x.k !== 'all_done' ? x.stage + ' on ' : ''}${x.asset}${a ? ' · ' + shortName(a) : ''}`, ['asset', x.asset], { n: x.n, sec: a ? CATS[a.cat]?.n || '' : 'Production', c: a ? CATS[a.cat]?.c : '#ffcf5a', ic: VERB[x.k][0] }); } });
    const SEC = { campfire: ['🔥', 'sat at the Story Campfire', 'Story Campfire'], gdd: ['📜', 'read the Game Design Doc', 'Game Design Doc'], room: ['🛠', 'opened the Production room', 'Production room'], assets: ['📐', 'browsed the asset tree', 'Assets'], forge: ['⚗', 'played in the Story Forge', 'Story Forge'], daily: ['🗓', 'checked the Daily wall', 'Daily wall'], ost: ['🎵', 'is listening to the Path to Oblivion soundtrack', 'Soundtrack'] };
    const pick = (arr, k) => arr[Math.abs([...String(k)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7)) % arr.length];
    const FUN = { started: ['hit Start on {a} — let’s go!', 'is back at it on {a} 💪', 'fired up {a} ▶', 'started a session on {a}'], paused: ['took a breather from {a} ☕', 'paused {a} — progress saved', 'parked {a} for now'],
      stage_done: ['wrapped “{s}” on {a} ✓', 'nailed “{s}” on {a}', 'ticked off “{s}” on {a}'], submitted: ['sent {a} for review 📤'], approved: ['got {a} approved 🏅'], all_done: ['finished every step of {a} 🏁'] };
    (FEED.events || []).forEach((x) => {
      if (x.k === 'visit' && x.sec && SEC[x.sec]) P(x.at, `${first(x.n)}${x.role === 'faculty' ? ' (faculty)' : ''} ${SEC[x.sec][1]}`, ['sec', x.sec], { n: x.n, sec: SEC[x.sec][2], c: '#9fd8ff', ic: SEC[x.sec][0], key: 'sec|' + x.n + '|' + x.sec });
      else if (x.k === 'visit' && x.role === 'faculty') P(x.at, `${first(x.n)} (faculty) came online 🎓`, ['who', x.n], { n: x.n, sec: 'Online', c: '#46e08a', ic: '🎓', key: 'on|' + x.n });
      else if (x.k === 'paused') { const a = ASSETS.find((y) => y.id === x.asset); P(x.at, `${first(x.n)} ${pick(FUN.paused, x.at).replace('{a}', x.asset + (a ? ' · ' + shortName(a) : ''))}`, ['asset', x.asset], { n: x.n, sec: 'Production', c: '#ffcf5a', ic: '☕', key: 'ps|' + x.n + '|' + x.asset }); }
      else if (x.k === 'room' && FUN[x.ty]) P(x.at, `${first(x.n)} ${pick(FUN[x.ty], x.at + x.n).replace('{a}', x.an || x.asset || 'a shot').replace('{s}', x.stage || 'a step')}`, ['room', x.ev], { n: x.n, sec: x.ev, c: x.ev === '2D War Room' ? '#ffb347' : '#ff7a1a', ic: x.ty === 'started' ? '🎬' : x.ty === 'paused' ? '☕' : '✓', key: 'rm|' + x.n + '|' + x.ty + '|' + x.asset });
      else if (x.k === 'chat') P(x.at, `${first(x.n)}: “${x.t}”`, ['chat'], { n: x.n, sec: 'Level Zero chat', c: '#c49bff', ic: '💬', key: 'ch|' + x.at });
      else if (x.k === 'chatx') P(x.at, `${first(x.n)} is chatting in the ${x.ev}${x.c > 1 ? ` · ${x.c} messages` : ''}`, ['room', x.ev], { n: x.n, sec: x.ev, c: '#c49bff', ic: '💬', key: 'cx|' + x.n + '|' + x.ev }); });
    (OSTL.day || []).forEach((d) => P(d.at, `${first(d.n)} listened to the Path to Oblivion soundtrack 🎧`, ['ost'], { n: d.n, sec: 'Soundtrack', c: '#43d6e8', ic: '🎧', key: 'ost|' + d.n + '|' + d.k }));
    F.sort((a, b) => b.at - a.at);
    const out = [], seen = new Map();   // the same person doing the same thing again within 45 min shows once, with a count
    for (const x of F) { const k = x.key || x.t; const h = seen.get(k); if (h && h.at - x.at < 45 * 60e3) { h.rep = (h.rep || 1) + 1; continue; } seen.set(k, x); out.push(x); }
    out.forEach((x) => { if (x.rep > 1 && /^(ps|rm|sec|on)\|/.test(x.key || '')) x.t += ` (${x.rep} times)`; });
    return out.slice(0, 80);
  }
  function liveText() { const L = LIVE(); if (!L.length) return ''; const x = L[LIVEI % L.length]; return `${ago(x.at)} · ${x.t}`; }
  function liveSpin() { clearInterval(liveT); liveT = setInterval(() => { if (!alive) return clearInterval(liveT); const el = $('#mhud .lvm'); if (!el || document.hidden) return; LIVEI++; el.classList.remove('in'); void el.offsetWidth; el.textContent = liveText(); el.classList.add('in'); }, 4500); }
  function liveGo(x) { if (!x) return; if (x.go[0] === 'ost') return ost(); if (x.go[0] === 'idea') { let it = ITEMS.find((i) => i.id === x.go[1]); if (it && it.tuck) { OPENI.add(it.who.id); saveOpen(); render(true); paintIdeasAll(); it = ITEMS.find((i) => i.id === x.go[1]); } if (it) { flyTo(it.bx, it.by, Math.max(0.8, cam.z)); setFocus(it); setTimeout(() => { if (alive) openView(it); }, 650); } return; } if (x.go[0] === 'who') { const c = CREATORS.find((y) => y.name === x.go[1]); if (c) flyTo(c.x, c.y, Math.max(0.55, cam.z)); return; } if (x.go[0] === 'story') { openCF(); return; } if (x.go[0] === 'asset') { const a = ASSETS.find((y) => y.id === x.go[1]); if (a) assetPanel(a); } }
  let LVL = null, lvlT = 0;
  function dock() {   // docked on the right: always there, collapsible, scrollable
    if (!alive || !R) return;
    let D = $('#lvdock');
    if (!D) { D = document.createElement('aside'); D.id = 'lvdock'; D.className = 'hud';
      let min = innerWidth < 1100 || (CAP === 'student' && !!$('#quest') && !$('#quest').classList.contains('min')); try { const v = localStorage.getItem('lz-lvdock'); if (v) min = v === 'min'; } catch (e) { /* ok */ }
      D.classList.toggle('min', min); R.appendChild(D);
      D.addEventListener('click', (e) => {
        if (e.target.closest('[data-ost]')) return ost();
        if (e.target.closest('[data-dk]')) { D.classList.toggle('min'); if (!D.classList.contains('min')) { const q = $('#quest'); if (q && !q.classList.contains('min')) q.classList.add('min'); } setTimeout(dock, 30); try { localStorage.setItem('lz-lvdock', D.classList.contains('min') ? 'min' : 'open'); } catch (er) { /* ok */ } return; }
        const r = e.target.closest('[data-lv]'); if (r) { const x = LIVE()[+r.dataset.lv]; if (x && x.go[0] === 'sec') { if (x.go[1] === 'campfire') openCF(); else if (x.go[1] === 'forge') openCF('forge'); return; } if (x && (x.go[0] === 'room' || x.go[0] === 'chat')) return; liveGo(x); } }); }
    const L = LIVE(), on = FEED.online || [], wk = FEED.working || [], today = new Date().toDateString(); let lastDay = '';
    const fresh = L.filter((x) => Date.now() - x.at < 3600e3).length;
    D.innerHTML = `<button class="dkh" data-dk title="Show or hide live activity"><i class="ldot"></i><b>Live activity</b><span>${on.length ? `${on.length} online` : fresh ? `${fresh} new` : ''}</span><em>${D.classList.contains('min') ? '▾' : '▴'}</em></button>
      <div class="dkb"><div class="lvon"><span class="lvol">Online now</span>${on.length ? on.map((o) => `<span class="lvp${o.role === 'faculty' ? ' fac' : ''}" title="${esc(o.n)}"><img src="assets/lz/avp${o.hero || 0}.webp" alt="">${esc(first(o.n))}${o.role === 'faculty' ? ' 🎓' : ''}</span>`).join('') : '<em>Nobody right now · be the first 👋</em>'}</div>
      ${OSTL.now && OSTL.now.length ? `<div class="lvon ls" data-ost title="Open the soundtrack"><span class="lvol">${ic('headphones', 13)} Listening now · ${OSTL.n || OSTL.now.length}</span>${OSTL.now.slice(0, 6).map((w) => `<span class="lvp">${esc(first(w.n))} · ${esc(OSTN[w.track] || 'Path to Oblivion')}</span>`).join('')}</div>` : OSTL.n ? `<div class="lvon ls" data-ost><span class="lvol">${ic('headphones', 13)} ${OSTL.n} listening to the soundtrack</span></div>` : ''}
      ${wk.length ? `<div class="lvon wk"><span class="lvol">Working now</span>${wk.map((w) => `<span class="lvp">▶ ${esc(first(w.n))} · ${esc(w.stage || '')} ${esc(w.asset || '')}</span>`).join('')}</div>` : ''}
      <div class="lvs">${L.length ? L.map((x, i) => { const dd = new Date(x.at), day = dd.toDateString() === today ? 'Today' : dd.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }), hd = day !== lastDay ? `<p class="lvd">${esc(day)}</p>` : ''; lastDay = day;
        return `${hd}<button class="lvr" data-lv="${i}"><span class="lvi">${x.ic || '•'}</span><span class="lvt"><b>${esc(x.t)}</b><small><i style="--c:${x.c || '#43d6e8'}"></i>${esc(x.sec || '')} · ${ago(x.at)}</small></span><em class="lvc">${clk(x.at)}</em></button>`; }).join('') : '<p class="lvd">Quiet for now. Start a timer, drop an idea or say hi in chat.</p>'}</div></div>`;
    const hb = $('#mhud')?.getBoundingClientRect(), qb = $('#quest')?.getBoundingClientRect(), cb = $('#ctl')?.getBoundingClientRect(), dw = D.getBoundingClientRect().width || 300;
    if (cb && cb.width) D.style.right = Math.max(8, Math.round(innerWidth - cb.left + 12)) + 'px';
    const hr = hb ? Math.max(0, ...[...$('#mhud').children].map((c) => c.getBoundingClientRect().right)) : 0, dl = innerWidth - parseFloat(D.style.right || 0) - dw, fits = hb && dl > hr + 12 && !(qb && qb.height && qb.right > dl);
    const t = Math.round(fits ? hb.top : Math.max(hb ? hb.bottom : 100, qb && qb.height ? qb.bottom : 0) + 10);
    D.style.top = t + 'px'; D.style.maxHeight = Math.max(160, innerHeight - t - 160) + 'px'; const lv = $('.lvs', D); if (lv) lv.style.maxHeight = Math.max(90, innerHeight - t - 300) + 'px';
  }
  function liveList(open) {
    clearTimeout(lvlT); if (!open) { lvlT = setTimeout(() => { if (LVL && !LVL.matches(':hover') && !$('#mhud .lv')?.matches(':hover')) LVL.classList.remove('on'); }, 260); return; }
    const tile = $('#mhud .lv'); if (!tile) return; const L = LIVE();
    if (!LVL) { LVL = document.createElement('div'); LVL.id = 'lvl'; LVL.className = 'hud'; R.appendChild(LVL); LVL.addEventListener('pointerleave', () => liveList(false)); LVL.addEventListener('pointerenter', () => clearTimeout(lvlT));
      LVL.addEventListener('click', (e) => { const r = e.target.closest('[data-lv]'); if (r) { LVL.classList.remove('on'); liveGo(LIVE()[+r.dataset.lv]); } if (e.target.closest('[data-lvx]')) LVL.classList.remove('on'); }); }
    const today = new Date().toDateString(); let lastDay = '';
    const on = FEED.online || [], wk = FEED.working || [];
    LVL.innerHTML = `<div class="lvh"><b><i class="ldot"></i> Live activity</b><span>${L.length} latest · newest first</span><button class="btn sm" data-lvx aria-label="Close">✕</button></div>
      <div class="lvon"><span class="lvol">Online now</span>${on.length ? on.map((o) => `<span class="lvp" title="${esc(o.n)}"><img src="assets/lz/avp${o.hero || 0}.webp" alt="">${esc(first(o.n))}</span>`).join('') : '<em>Nobody right now · be the first 👋</em>'}</div>
      ${OSTL.now && OSTL.now.length ? `<div class="lvon ls" data-ost title="Open the soundtrack"><span class="lvol">${ic('headphones', 13)} Listening now · ${OSTL.n || OSTL.now.length}</span>${OSTL.now.slice(0, 6).map((w) => `<span class="lvp">${esc(first(w.n))} · ${esc(OSTN[w.track] || 'Path to Oblivion')}</span>`).join('')}</div>` : OSTL.n ? `<div class="lvon ls" data-ost><span class="lvol">${ic('headphones', 13)} ${OSTL.n} listening to the soundtrack</span></div>` : ''}
      ${wk.length ? `<div class="lvon wk"><span class="lvol">Working now</span>${wk.map((w) => `<span class="lvp">▶ ${esc(first(w.n))} · ${esc(w.stage || '')} ${esc(w.asset || '')}</span>`).join('')}</div>` : ''}<div class="lvs">${L.map((x, i) => { const dd = new Date(x.at), day = dd.toDateString() === today ? 'Today' : dd.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); const hd = day !== lastDay ? `<p class="lvd">${day}</p>` : ''; lastDay = day;
      return `${hd}<button class="lvr" data-lv="${i}"><span class="lvi">${x.ic || '•'}</span><span class="lvt"><b>${esc(x.t)}</b><small><i style="--c:${x.c || '#43d6e8'}"></i>${esc(x.sec || '')} · ${ago(x.at)}</small></span><em class="lvc">${clk(x.at)}</em></button>`; }).join('')}</div>`;
    const r = tile.getBoundingClientRect(), W = Math.min(380, innerWidth - 16); LVL.style.width = W + 'px'; LVL.style.left = Math.max(8, Math.min(innerWidth - W - 8, r.left)) + 'px'; LVL.style.top = (r.bottom + 6) + 'px'; LVL.style.maxHeight = (innerHeight - r.bottom - 24) + 'px'; LVL.classList.add('on');
  }
  function hudClick(e) {
    const k = e.target.closest('[data-h]')?.dataset.h; if (!k) return;
    if (k === 'live') { if (TOUCH || !LVL?.classList.contains('on')) liveList(true); else LVL.classList.remove('on'); return; }
    if (k === 'forge') { openCF('forge'); return; }
    if (k === 'next') { nextPanel(); return; }
    if (k === 'bld') return buildBoard();
    if (k === 'need' && ['faculty', 'admin'].includes(CAP) && !PV) return assignBoard();
    if (k === 'need') { const a = ASSETS.find((x) => x.id !== 'NEW' && !(x.team || []).length && !(CAP === 'student' && (x.interest || []).some((y) => y.me))); if (a) assetPanel(a); return; }
    if (k === 'badge') { const me = S.roster.find((r) => r.mine), mc = me && CREATORS.find((c) => c.id === 'r' + me.id); if (mc) profilePanel(mc); else openAvatar(); return; }
    try { sessionStorage.setItem('lz-tab', k === 'daily' ? 'daily' : 'prod'); } catch (er) { /* ok */ }
    exit(); location.hash = '#/lz-work';
  }
  function quests() {
    hud();
    let q = $('#quest'); if (CAP !== 'student' || PV) { if (q) q.remove(); return; }
    if (!q) { q = document.createElement('div'); q.id = 'quest'; q.className = 'hud quest'; R.appendChild(q); q.addEventListener('click', questClick); q.addEventListener('click', () => setTimeout(dock, 80)); try { if (localStorage.getItem('lz-qmin') === '1' || PORT) q.classList.add('min'); } catch (e) { /* ok */ } }
    const me = S.roster.find((r) => r.mine), key = me ? 'r' + me.id : '', mine = ITEMS.filter((i) => i.mine).length, others = ITEMS.filter((i) => !i.mine), reacted = others.filter((i) => i.my).length;
    let howSeen = false; try { howSeen = localStorage.getItem('lz-howseen') === '1'; } catch (e) { /* ok */ }
    const L = [['how', 'Read “How Level Zero works”', howSeen, ''], ['hero', 'Choose your hero and paths', !!(S.me && S.me.hero && (S.me.paths || []).length), ''], ['isle', 'Pick your island', !!MY_ISLE, ''], ['idea', 'Drop at least 3 ideas', mine >= 3, `${Math.min(mine, 3)}/3`], ['react', 'React to every idea from the batch', others.length > 0 && reacted >= others.length, `${reacted}/${others.length}`], ['story', 'Tell a story at the campfire', STORIES.some((x) => x.key === key), ''], ['ask', 'Ask to build an approved asset', ASSETS.some((a) => (a.interest || []).some((x) => x.me) || (a.team || []).some((m) => m.me)), ASSETS.length ? '' : 'after approval']];
    const n = L.filter((x) => x[2]).length, next = L.find((x) => !x[2]);
    setTimeout(dock, 50);
    q.innerHTML = `<button class="qh" data-qt><b>🎯 Your next steps</b><span>${n}/${L.length}</span><i class="qbar"><em style="width:${Math.round(n / L.length * 100)}%"></em></i></button>
      <ol>${L.map(([k, t, ok, sub]) => `<li class="${ok ? 'ok' : k === next?.[0] ? 'now' : ''}"><button data-q="${k}" ${ok ? 'tabindex="-1"' : ''}><i>${ok ? '✓' : ''}</i>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</button></li>`).join('')}</ol>`;
    $('#howB').classList.toggle('call', !howSeen);
  }
  function questClick(e) {
    if (e.target.closest('[data-qt]')) { const q = $('#quest'); q.classList.toggle('min'); try { localStorage.setItem('lz-qmin', q.classList.contains('min') ? '1' : '0'); } catch (er) { /* ok */ } return; }
    const b = e.target.closest('[data-q]'); if (!b) return; const k = b.dataset.q;
    if (k === 'how') howPanel(); else if (k === 'hero' || k === 'isle') openAvatar(); else if (k === 'idea') $('#add').click(); else if (k === 'react') { FILTER = 'todo'; chips(); applyFilter(); fitTo(bounds(1)); } else if (k === 'story') openCF(true); else if (k === 'ask') $('#ztree').click();
  }
  function paintCF() {
    const n = STORIES.length, e = $('#cfpN'); if (e) e.textContent = n ? `${n} stor${n === 1 ? 'y' : 'ies'} · tell yours` : 'tell the first story'; const b = $('#cfN'); if (b) { b.textContent = n; b.hidden = !n; }
    if (!S) return;
    const me = S.roster.find((r) => r.mine), told = !!me && STORIES.some((x) => x.key === 'r' + me.id), stu = CAP === 'student';
    const t = $('#cfcT'), sub = $('#cfcS');
    if (t) { t.textContent = stu && !told ? 'Tell your game story' : n ? 'Story Campfire' : 'Light the first story'; sub.textContent = stu && !told ? (n ? `${n} classmate${n === 1 ? '' : 's'} already did · tap here` : 'be the first · tap here') : n ? `${n} stor${n === 1 ? 'y' : 'ies'} · tap to read and react` : 'tap here'; CFCALL?.el.classList.toggle('hot', stu && !told); }
    $('#cfBtn').classList.toggle('call', stu && !told);
    if (stu && !told && !PV) cfNudge(n);
  }
  function cfNudge(n) {
    try { if (sessionStorage.getItem('lz-cfn')) return; sessionStorage.setItem('lz-cfn', '1'); } catch (e) { return; }
    let tries = 0; const show = () => {
      if ($('.hcheck') || $('.rqp') || $('#cfo:not([hidden])')) { if (++tries < 4) setTimeout(show, 20000); return; }
      const d = document.createElement('div'); d.className = 'cfnote';
      d.innerHTML = `<i class="cfn-f">🔥</i><div><b>The Story Campfire is lit</b><small>${n ? `${n} classmate${n === 1 ? ' has' : 's have'} told the story of the game. Add yours: hero, world, twist. Two minutes.` : 'Nobody has told the story of your game yet. Be the first: hero, world, twist. Two minutes.'}</small></div><div class="cfn-b"><button class="btn" data-n="x">Later</button><button class="btn pri" data-n="go">Tell my story</button></div>`;
      R.appendChild(d); requestAnimationFrame(() => d.classList.add('in'));
      d.addEventListener('click', (e) => { const k = e.target.closest('[data-n]')?.dataset.n; if (!k) return; d.remove(); if (k === 'go') { if (CFCALL) flyTo(CFCALL.x, CFCALL.y + 170 * TS, PORT ? 0.7 : 0.9); setTimeout(() => openCF(true), 700); } });
      setTimeout(() => d.isConnected && d.remove(), 25000);
    }; setTimeout(show, 14000);
  }
  $('#cfBtn').onclick = () => openCF();
  /* ---------- my missions (students) and the finish-your-profile nudge ---------- */
  function paintMissions() {
    const b = $('#miss'); if (!b) return; const mine = ASSETS.filter((a) => (a.team || []).some((m) => m.me));
    b.hidden = !mine.length || CAP !== 'student'; $('#missN').textContent = mine.length;
  }
  $('#miss').onclick = () => {
    const mine = ASSETS.filter((a) => (a.team || []).some((m) => m.me)), d = document.createElement('div'); d.className = 'rqp';
    d.innerHTML = `<div><h3>My missions · ${mine.length}</h3>${mine.map((a) => `<div class="rqr"><div style="display:flex;gap:10px;align-items:center"><span class="apimg sm" style="background-image:url('${esc(assetThumb(a))}')"></span><div><b>${esc(a.id)} · ${esc(shortName(a))}</b><small>${esc(CATS[a.cat].n)}${a.due ? ' · deadline ' + esc(a.due) : ''}</small></div></div><div class="row"><button class="btn" data-see="${esc(a.id)}">See on the tree</button></div></div>`).join('')}
      <p class="hello-s">Timers, uploads, versions and reviews live in your production room.</p><div class="row" style="justify-content:flex-end"><button class="btn" data-x>Close</button><button class="btn pri" data-work>Open my production room</button></div></div>`;
    R.appendChild(d);
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) return d.remove(); if (e.target.closest('[data-work]')) { exit(); location.hash = '#/lz-work'; return; } const s2 = e.target.closest('[data-see]'); if (s2) { d.remove(); const p = PODS[(ASSETS.find((x) => x.id === s2.dataset.see) || {}).cat]?.find((q) => q.a.id === s2.dataset.see); if (p) flyTo(p.q.x, p.q.y, 0.8); } });
  };
  function nudge() {
    const n = $('#nudge'); if (!n) return; const later = (() => { try { return sessionStorage.getItem('lz-later') === '1'; } catch (e) { return false; } })(), miss = CAP === 'student' && !PV && (!S.me || !(S.me.paths || []).length || (!MY_ISLE && !later));
    n.hidden = !miss; $('#me').classList.toggle('pulse', miss || (CAP === 'student' && !PV && !!S.me && !MY_ISLE));
    if (miss) n.innerHTML = S.me && (S.me.paths || []).length ? `<b>New for your hero</b><span>Choose your island (your glow follows it) and record your own hello.</span><button class="btn pri" id="nudgeGo">Update my avatar</button><button class="btn" id="nudgeLater">Later</button>` : `<b>Finish your hero</b><span>${S.me ? 'Pick at least one path, so the faculty can match you to assets.' : 'Choose your hero and your paths, so the faculty can match you to assets.'}</span><button class="btn pri" id="nudgeGo">Finish now</button>`;
    $('#nudgeGo')?.addEventListener('click', openAvatar);
    $('#nudgeLater')?.addEventListener('click', () => { try { sessionStorage.setItem('lz-later', '1'); } catch (e) { /* ok */ } n.hidden = true; toast('No rush. A dot stays on My avatar until you update it.'); });
  }

  /* ---------- the bar: reactions always in the same place ---------- */
  const isStaff = () => CAP === 'faculty' || CAP === 'admin';
  function setFocus(it) { if (FOCUS !== it) { FOCUS = it; $('#notes').classList.remove('on'); ITEMS.forEach((x) => x.el.classList.toggle('simon', x !== it && x.cat === it.cat)); } paintBar(); }
  function paintBar() {
    const b = $('#bar'), it = FOCUS;
    if (!it) { const m = TICK, hint = TOUCH ? 'Tap an idea: it grows and the reactions appear here' : 'Hover an idea to react · scroll to zoom · click to open it big'; b.className = 'hud empty tick';
      b.innerHTML = `<button class="tkr ${m && m[1] ? 'act' : ''}" data-tk="1"><span class="tkl">LIVE</span><span class="tkm">${esc(m ? m[0] : hint)}</span>${m && m[1] ? '<span class="tkgo">›</span>' : ''}</button><span class="tkh">${esc(hint)}</span>`; return; }
    const t = it.love + it.may + it.no || 1, cat = CATS[it.cat], ro = CAP === 'viewer'; b.className = 'hud'; b.style.setProperty('--c', cat.c);
    b.innerHTML = `<button id="bth" aria-label="Open large"><img src="${esc(thumb(it))}" alt=""></button>
    <div id="binfo"><b>${CODE[it.id] ? `<i class="icode">${esc(CODE[it.id])}</i>` : ''}${esc(it.t)}</b><div class="row"><span class="chip">${esc(it.who.name)}</span><span class="chip" style="--c:${cat.c}"><i></i>${esc(cat.n)}</span><span class="chip">${esc(it.src)}</span>${it.ok ? '<span class="chip g">In production</span>' : ''}${isFav(it) ? '<span class="chip" style="color:var(--love);border-color:var(--love)">Batch favourite</span>' : ''}</div>
    <div class="meter" title="${it.love} love it · ${it.may} maybe · ${it.no} not for us"><i style="width:${it.love / t * 100}%;background:var(--love)"></i><i style="width:${it.may / t * 100}%;background:var(--may)"></i><i style="width:${it.no / t * 100}%;background:var(--no)"></i></div>${rxLine(it.rx, myName())}</div>
    <div class="acts">${ro ? '' : `<button class="re l" data-r="1" aria-pressed="${it.my === 1}">${ico('heart')}Love it<span>${it.love}</span></button><button class="re m" data-r="2" aria-pressed="${it.my === 2}">${ico('wave')}Maybe<span>${it.may}</span></button><button class="re n" data-r="3" aria-pressed="${it.my === 3}">${ico('nope')}Not for us<span>${it.no}</span></button>`}
    ${isStaff() ? `<button class="re ap" data-ap="1" aria-pressed="${!!it.ok}">${ico('star')}${it.ok ? 'Approved' : 'Approve'}<span>${it.ok ? 'tap to undo' : 'for production'}</span></button>` : ''}${isStaff() || (it.mine && CAP !== 'viewer') ? `<select class="mvsel" data-mv="1" aria-label="Category" title="Category: change it if the guess is wrong">${CK.map((k) => `<option value="${k}" ${k === it.cat ? 'selected' : ''}>🏷 ${esc(CATS[k].n)}</option>`).join('')}</select>` : ''}
    <button class="re t" data-nt="1">${ico('note')}Comments<span>${it.notes}</span></button>${(it.mine && !it.ok) || CAP === 'admin' ? `<button class="re x" data-del="1">${ico('bin')}Remove<span>${CAP === 'admin' && !it.mine ? 'admin' : 'mine'}</span></button>` : ''}</div>`;
  }
  $('#bar').addEventListener('change', async (e) => { const s = e.target.closest('[data-mv]'); if (!s || !FOCUS) return; const it = FOCUS; const { data } = await rpc('prod_lz_idea_cat', { p_idea: it.id, p_cat: s.value }); if (!data?.ok) return toast(data?.error || 'Could not move it'); toast('Moved to ' + CATS[s.value].n); refresh(true); });
  $('#bar').addEventListener('click', async (e) => {
    const it = FOCUS; if (!it) return;
    if (e.target.closest('#bth')) return openView(it);
    const r = e.target.closest('[data-r]');
    if (r) return vote(it, +r.dataset.r);
    if (e.target.closest('[data-ap]')) {
      const b = e.target.closest('[data-ap]'); if (b.disabled) return; b.disabled = true;
      try {
        if (!it.ok) { const data = await promote(it); if (!data?.ok) { b.disabled = false; return toast(data?.error || 'Could not approve'); } it.ok = true; paintCard(it); await fetchAssets(); podsFromAssets(it); toast(`Approved as ${data.asset}. It now hangs on the Production Tree, ready to assign.`); }
        else { const { data } = await rpc('prod_lz_demote', { p_idea: it.id }); if (!data?.ok) { b.disabled = false; return toast(data?.error || 'Could not undo'); } it.ok = false; paintCard(it); await fetchAssets(); podsFromAssets(); toast('Approval undone.'); }
      } catch (er) { toast('Something went wrong: ' + (er.message || er)); }
      paintBar(); chips(); return;
    }
    if (e.target.closest('[data-nt]')) { $('#notes').classList.toggle('on'); paintNotes(); $('#nin').focus(); return; }
    if (e.target.closest('[data-del]')) { if (!e.target.closest('[data-del]').dataset.sure) { const b = e.target.closest('[data-del]'); b.dataset.sure = 1; b.querySelector('span').textContent = 'tap again'; return; } const { data } = await rpc('prod_lz_idea_delete', { p_idea: it.id }); if (!data?.ok) return toast(data?.error || 'Could not remove'); FOCUS = null; toast('Removed.'); refresh(true); }
  });
  function myName() { return S.roster.find((r) => r.mine)?.name || (PV ? PV.name : '') || S.myname || 'You'; }
  function rxLine(rx, me) { const g = [[1, '♥', 'l'], [2, '〜', 'm'], [3, '⊘', 'n']].map(([v, ic, c]) => { const L = (rx || []).filter((x) => x.v === v).map((x) => x.n === me ? 'You' : x.n.split(' · ')[0]); return L.length ? `<span class="${c}"><i>${ic}</i> ${esc(L.join(', '))}</span>` : ''; }).filter(Boolean); return g.length ? `<div class="rxw">${g.join('')}</div>` : '<div class="rxw none">No reactions yet · be the first</div>'; }
  async function vote(it, v) {
    const nv = it.my === v ? 0 : v, key = ['', 'love', 'may', 'no'], old = it.my;
    if (old) it[key[old]]--; it.my = nv || null; if (nv) it[key[nv]]++; { const nm = myName(); it.rx = (it.rx || []).filter((x) => x.n !== nm); if (nv) it.rx.push({ n: nm, v: nv }); } (nv === 1 ? sfx.love : nv === 2 ? sfx.may : nv === 3 ? sfx.no : sfx.hover)(); if (FOCUS === it) paintBar(); paintCard(it); chips();
    const { data, error } = await rpc('prod_lz_vote', { p_idea: it.id, p_v: nv });
    if (error || !data?.ok) { toast('Could not save your reaction. Try again.'); return refresh(true); }
    Object.assign(it, { love: data.love, may: data.may, no: data.no }); if (FOCUS === it) paintBar(); paintCard(it);
  }
  async function paintNotes() {
    const it = FOCUS; if (!it) return; $('#nlist').innerHTML = '<div style="color:var(--mut)">Loading…</div>';
    const { data } = await rpc('prod_lz_notes', { p_idea: it.id }); if (FOCUS !== it) return;
    const L = [...(data?.notes || []), ...((PV && PV.notes[it.id]) || []).map((t) => ({ by: PV.name, t }))];
    const one = (n, r) => `<div class="nt${r ? ' rp' : ''}">${n.hero ? `<img src="assets/lz/avp${n.hero}.webp" alt="">` : '<i class="ini"></i>'}<div><b>${esc(n.by)}${n.at ? ` <time>${esc(new Date(n.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).toLowerCase())}</time>` : ''}</b><span>${esc(n.t)}</span>${!r && n.id && CAP !== 'viewer' ? `<button class="nrep" data-rep="${n.id}" data-who="${esc(n.by)}">↩ Reply</button>` : ''}</div></div>`;
    $('#nlist').innerHTML = L.filter((n) => !n.parent).map((n) => one(n) + L.filter((r) => r.parent === n.id).map((r) => one(r, 1)).join('')).join('') || '<div style="color:var(--mut)">No comments yet. Encourage, suggest, ask.</div>';
  }
  let NREP = null; const nrep = (id, who) => { NREP = id; const t = $('#nrepto'); t.hidden = !id; t.innerHTML = id ? `↩ Replying to <b>${esc(who)}</b> <button data-nrx>✕</button>` : ''; if (id) $('#nin').focus(); };
  $('#nlist').addEventListener('click', (e) => { const b = e.target.closest('[data-rep]'); if (b) nrep(+b.dataset.rep, b.dataset.who); });
  $('#nrepto').addEventListener('click', (e) => { if (e.target.closest('[data-nrx]')) nrep(null); });
  $('#nadd').onclick = async () => { const v = $('#nin').value.trim(); if (!v || !FOCUS || CAP === 'viewer') return; const { data } = await rpc('prod_lz_note_add', { p_idea: FOCUS.id, p_body: v, p_parent: NREP }); if (!data?.ok) return toast('Could not save the comment'); $('#nin').value = ''; nrep(null); FOCUS.notes++; paintNotes(); paintBar(); $('#notes').classList.add('on'); };
  $('#nin').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#nadd').click(); });

  /* ---------- roster rail, chips ---------- */
  function rail() {
    const real = S.roster.map((r) => { const c = CREATORS.find((x) => x.id === 'r' + r.id), av = r.hero ? { hero: r.hero, paths: r.paths, name: r.name } : r.claimed ? { name: r.name, star: r.name === SPOTLIGHT } : { holo: 1 };
      return `<button class="mate${c || r.claimed ? '' : ' wait'}" ${c ? `data-go="${esc(c.id)}"` : r.mine ? 'data-go="me"' : ''}>${avaHTML(c && !r.hero ? { name: r.name, star: r.name === SPOTLIGHT } : av)}<b>${esc(r.name.split(' ')[0])}</b><small>${ACK[r.id] ? 'Lv ' + (1 + ACK[r.id].length) + ' · ' : ''}${c ? c.items.length + ' ideas' : r.mine ? 'you' : r.claimed ? 'joined' : 'not joined yet'}</small></button>`; }).join('');
    const oth = S.others.map((o) => { const c = CREATORS.find((x) => x.id === o.key); return `<button class="mate" ${CAP === 'admin' && !o.mine ? `data-link="${esc(o.key)}" data-name="${esc(o.name)}"` : c ? `data-go="${esc(c.id)}"` : o.mine ? 'data-go="me"' : ''}>${avaHTML(o.hero ? o : { name: o.name })}<b>${esc(o.mine ? 'You' : o.name.split(' ')[0])}</b><small>${c ? c.items.length + ' ideas' : 'faculty'}</small></button>`; }).join('');
    const n = S.roster.filter((r) => CREATORS.some((c) => c.id === 'r' + r.id)).length;
    const op = localStorage.getItem('lz-rail') === '1', tot = S.roster.length + S.others.length, rl = $('#rail');
    rl.classList.toggle('mini', !op);
    rl.innerHTML = `<button class="rlh" data-rt aria-expanded="${op}" title="${op ? 'Hide' : 'Show'} the members"><span class="rli">${ic('users', 20)}</span><b>Members</b><small>${tot}</small><i>${ic(op ? 'chevron-up' : 'chevron-down', 14)}</i></button>
      <div class="rlb"${op ? '' : ' hidden'}><p class="rls">Students<small>${n}/${S.roster.length} with ideas</small></p>${CAP === 'admin' && !PV ? '<button class="mate say" data-say>🔊<small>Name voices</small></button>' : ''}${real}${oth ? `<p class="rls">Faculty</p>${oth}` : ''}</div>`;
  }
  $('#rail').addEventListener('click', (e) => { if (e.target.closest('[data-rt]')) { localStorage.setItem('lz-rail', $('#rail').classList.contains('mini') ? '1' : '0'); sfx.hover(); return rail(); } if (e.target.closest('[data-say]')) return sayPanel(); const lk = e.target.closest('[data-link]'); if (lk && CAP === 'admin') return linkPanel(lk.dataset.link, lk.dataset.name); const b = e.target.closest('[data-go]'); if (!b) return; if (b.dataset.go === 'me') return openAvatar(); const c = CREATORS.find((x) => x.id === b.dataset.go); if (c) { flyTo(c.x, c.y, PORT ? 0.55 : 0.8); sfx.hover(); } });
  world.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b || moved) return; const c = CREATORS.find((x) => x.id === b.dataset.c); if (c) { flyTo(c.x, c.y, PORT ? 0.55 : 0.8); profilePanel(c); } });
  function linkPanel(key, name) {
    const free = S.roster.filter((r) => !r.claimed); if (!free.length) return toast('Every name in the batch list is already linked.');
    const d = document.createElement('div'); d.className = 'lnk';
    d.innerHTML = `<div><h3>Link ${esc(name)}</h3><p class="hello-s">Signed in under a Google name that did not match the batch list. Choose who this is.</p><select>${free.map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select><div style="display:flex;gap:8px;justify-content:flex-end;padding:0;background:none;box-shadow:none;width:auto"><button class="btn" data-x>Cancel</button><button class="btn pri" data-ok>Link</button></div></div>`;
    R.appendChild(d); d.addEventListener('click', async (e) => { if (e.target === d || e.target.closest('[data-x]')) return d.remove(); if (!e.target.closest('[data-ok]')) return;
      const { data } = await rpc('prod_lz_admin_link', { p_event: event.id, p_key: key, p_roster: +d.querySelector('select').value }); d.remove(); if (!data?.ok) return toast(data?.error || 'Could not link'); toast('Linked.'); refresh(true); });
  }
  function chips() {
    const cnt = Object.fromEntries(CK.map((k) => [k, ITEMS.filter((i) => i.cat === k).length]));
    const low = CK.slice().sort((a, b) => cnt[a] - cnt[b]).slice(0, 2).map((k) => CATS[k].n);
    const todo = ITEMS.filter((i) => !i.mine && !i.my).length, base = [['all', 'All ideas'], ...(CAP === 'viewer' ? [] : [['todo', `♥ Not reacted yet ${todo}`]]), ['fav', 'Batch favourites'], ['ok', 'In production'], ['vid', 'Videos'], ['mine', 'Mine']];
    const curL = (base.find((x) => x[0] === FILTER) || [0, CATS[FILTER]?.n || 'All ideas'])[1];
    $('#chips').innerHTML = `<button class="fbtn" data-ff title="Filter the ideas or the production"><b><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M3 5h18l-7 8.5V19l-4 2v-7.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>Filter</b><span class="fsep"></span><span class="fval">Showing: <em>${esc(String(curL).replace(/\s\d+$/, ''))}</em> ▾</span></button>` + base.map(([k, l]) => `<button data-f="${k}" aria-pressed="${FILTER === k}">${l}</button>`).join('') + CK.map((k) => `<button data-f="${k}" aria-pressed="${FILTER === k}" style="--c:${CATS[k].c}"><i></i>${esc(CATS[k].n)} ${cnt[k]}</button>`).join('') + `<button class="radar" tabindex="-1">Needs ideas: ${esc(low.join(', '))}</button>`; paintIdeasAll();
  }
  $('#chips').addEventListener('click', (e) => { if (e.target.closest('[data-ff]')) { $('#chips').classList.toggle('open'); return; } const b = e.target.closest('[data-f]'); if (!b) return; FILTER = b.dataset.f; chips(); applyFilter(); if (TOUCH) $('#chips').classList.remove('open'); });
  $('#chips').addEventListener('pointerleave', () => { if (!TOUCH) $('#chips').classList.remove('open'); });
  const fOk = (it) => FILTER === 'all' || (FILTER === 'todo' && !it.mine && !it.my) || (FILTER === 'fav' && isFav(it)) || (FILTER === 'ok' && it.ok) || (FILTER === 'vid' && it.kind === 'video') || (FILTER === 'mine' && it.mine) || FILTER === it.cat;
  function applyFilter() { ITEMS.forEach((it) => { const on = fOk(it); it.dim = !on; it.el.style.opacity = on ? 1 : 0.14; it.el.style.pointerEvents = on ? 'auto' : 'none'; });
    CK.forEach((k) => (PODS[k] || []).forEach((p) => { const a = p.a, it = ITEMS.find((x) => x.id === a.idea); const on = FILTER === 'all' || FILTER === 'ok' || FILTER === a.cat || (FILTER === 'mine' ? (a.team || []).some((m) => m.me) : it ? fOk(it) : false); p.el.style.opacity = on ? 1 : 0.18; })); }

  /* ---------- camera ---------- */
  let cam = { x: 0, y: 0, z: 0.4 }, tgt = { x: 0, y: 0, z: 0.4 }, moved = false;
  function bounds(isl) { const xs = [], ys = []; ITEMS.forEach((i) => { xs.push(i.bx); ys.push(i.by); }); if (!isl || !xs.length) BR.forEach((b) => { xs.push(b.x); ys.push(b.y - 300); }); return { x0: Math.min(...xs) - 160, x1: Math.max(...xs) + 160, y0: Math.min(...ys) - 100, y1: Math.max(...ys) + 200 }; }
  function fitTo(b) { const q = $('#quest'), qw = !PORT && q && !q.classList.contains('min') ? 290 : 0, W = innerWidth - (PORT ? 20 : 220) - qw, H = innerHeight - (PORT ? 420 : 250), z = Math.min(1, Math.max(0.1, Math.min(W / (b.x1 - b.x0), H / (b.y1 - b.y0)))); tgt = { x: -(b.x0 + b.x1) / 2 * z - qw / 2, y: -(b.y0 + b.y1) / 2 * z + (PORT ? -30 : 0), z }; }
  function flyTo(x, y, z) { tgt = { x: -x * z, y: -y * z, z }; }
  function zoomAt(f, cx, cy) { const z = Math.min(2.4, Math.max(0.1, tgt.z * f)), k = z / tgt.z, ox = cx - innerWidth / 2, oy = cy - innerHeight / 2; tgt = { x: ox - (ox - tgt.x) * k, y: oy - (oy - tgt.y) * k, z }; }
  stage.addEventListener('wheel', (e) => { e.preventDefault(); const t = e.target.closest('.it'), it = t && ITEMS.find((x) => x.el === t);
    if (it && it.hv) { it.iz = Math.min(5, Math.max(1, it.iz * Math.exp(-e.deltaY * 0.002))); const m = it.el.querySelector('img,video'); if (m) m.style.transform = `scale(${it.iz.toFixed(3)})`; return; }
    if (!e.ctrlKey && e.deltaMode === 0 && Math.abs(e.deltaX) > Math.abs(e.deltaY) + 1) { tgt.x -= e.deltaX; tgt.y -= e.deltaY; cam.x -= e.deltaX; cam.y -= e.deltaY; return; }   // sideways trackpad swipe pans; every mouse wheel zooms, on every PC
    zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });
  const ptr = new Map(); let last = null, pinch = 0;
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, on: 0 };
  stage.addEventListener('pointerdown', (e) => { ptr.set(e.pointerId, e); moved = false; last = { x: e.clientX, y: e.clientY }; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); } });
  const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = e.pointerType !== 'touch'; if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, e);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) { zoomAt(d / pinch, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); cam.z = tgt.z; } pinch = d; moved = true; return; }
    const dx = e.clientX - last.x, dy = e.clientY - last.y; if (Math.abs(dx) + Math.abs(dy) > 4 || moved) { if (!moved) { moved = true; stage.classList.add('pan'); ITEMS.forEach((x) => x.hv && hover(x, false)); } tgt.x += dx; tgt.y += dy; cam.x += dx; cam.y += dy; last = { x: e.clientX, y: e.clientY }; } };
  stage.addEventListener('click', (e) => { if (moved || !FOCUS || e.target.closest('.it,.pod,.stand,.cr,button,a,input,select,textarea')) return; clearTimeout(barT); barClear(); });
  $('#bar').addEventListener('pointerenter', () => { onBar = true; clearTimeout(barT); }); $('#bar').addEventListener('pointerleave', () => { onBar = false; if (FOCUS) barLater(); });
  const onUp = (e) => { ptr.delete(e.pointerId); pinch = 0; stage.classList.remove('pan'); setTimeout(() => { moved = false; }, 0); };
  addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  $('#zin').onclick = () => zoomAt(1.3, innerWidth / 2, innerHeight / 2); $('#zout').onclick = () => zoomAt(0.77, innerWidth / 2, innerHeight / 2); $('#zfit').onclick = () => fitTo(bounds()); $('#ztree').onclick = () => flyTo(0, TREE_CY - 60, Math.min(0.6, (innerWidth / 2 - (PORT ? 10 : 40)) / (PORT ? 520 : 1080), (innerHeight - 300) / (TB + 380 - TREE_TOP)));

  /* ---------- living loop ---------- */
  let px = 0, py = 0;
  let WORLD = null, WORLD_SUN = 9;
  if (WORLD_ON) import('./world.js?v=90').then(({ createWorld, PLACES }) => {
    if (!alive) return; const cv = document.createElement('canvas'); cv.id = 'zgl'; cv.setAttribute('aria-hidden', 'true'); $('#bg').after(cv);
    WORLD = createWorld(cv, { ...PLACES.map, arrive: true, input: () => ({ px, py, ox: cam.x * 0.02, oy: cam.y * 0.02 }), paused: () => !!R.querySelector('#cfo:not(.out)'),
      onReady: () => host.classList.add('gl'), onFail: () => host.classList.remove('gl'),
      onSun: (sn) => { const k = Math.round(sn * 50) / 50; if (k === WORLD_SUN) return; WORLD_SUN = k; const st = world.style; st.setProperty('--lL', (0.58 - k * 0.42).toFixed(2)); st.setProperty('--lR', (0.5 + k * 0.42).toFixed(2)); st.setProperty('--shx', (k * 12).toFixed(1) + 'px'); } });
  }).catch(() => { /* the painted map stays */ }); const bg = $('#bg'), fr = $('#front'), cv = $('#fx'), cx = cv.getContext('2d'), hcv = $('#hsfx'), hx = hcv.getContext('2d');
  const dust = Array.from({ length: LITE ? 14 : PORT ? 24 : 46 }, () => ({ x: Math.random(), y: Math.random(), z: 0.3 + Math.random() * 0.7, s: 4 + Math.random() * 12, ph: Math.random() * 6.28, k: Math.random() < 0.6, v: 0.004 + Math.random() * 0.01 }));
  const spr = (rgb) => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(0.35, `rgba(${rgb},.45)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return c; };
  const SP = [spr('255,170,90'), spr('110,225,245')];
  const size = () => { const d = LITE ? 1 : Math.min(devicePixelRatio || 1, 1.5); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); hcv.width = innerWidth; hcv.height = innerHeight; };
  size(); addEventListener('resize', size);
  let t0 = performance.now(), lnk = null, orb = 0, lastF = 0, wT = '', LG = null, LS = null, LI = null, simK = '';
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (document.hidden || (LITE && now - lastF < 32)) return; lastF = now;
    const dt = Math.min(0.05, (now - t0) / 1000); t0 = now; const T = now / 1000;
    cam.x += (tgt.x - cam.x) * 0.1; cam.y += (tgt.y - cam.y) * 0.1; cam.z += (tgt.z - cam.z) * 0.1;
    const wt = `translate(${cam.x.toFixed(1)}px,${cam.y.toFixed(1)}px) scale(${cam.z.toFixed(4)})`; if (wt !== wT) { world.style.transform = wt; wT = wt; }
    if (FLAMEDRAW) FLAMEDRAW(T, 0.62 + Math.min(5, STORIES.length) * 0.06 + Math.sin(T * 7) * 0.015);
    world.classList.toggle('far', cam.z < 0.38);
    const inv = Math.min(PORT ? 1.5 : 2.2, Math.max(1, 0.62 / cam.z)); CREATORS.forEach((c) => { c.ax += (c.x - c.ax) * 0.09; c.ay += (c.y - c.ay) * 0.09; if (Math.abs(c.x - c.ax) < 0.5) c.ax = c.x; if (Math.abs(c.y - c.ay) < 0.5) c.ay = c.y;
      const tr = `translate(${c.ax.toFixed(1)}px,${c.ay.toFixed(1)}px) scale(${inv.toFixed(3)})`; if (c._t !== tr) { c._t = tr; c.el.style.transform = tr; if (c.isl) c.isl.style.transform = tr; if (c.pl) c.pl.style.transform = `translate(${c.ax.toFixed(1)}px,${c.ay.toFixed(1)}px)`; } });
    if (CFCALL) CFCALL.el.style.transform = `translate(${CFCALL.x}px,${CFCALL.y}px) translate(-50%,-100%) scale(${Math.min(1.7, Math.max(0.5, 0.7 / cam.z)).toFixed(3)})`;
    const linv = Math.min(2.2, Math.max(0.3, 0.9 / cam.z)); BR.forEach((b) => { b.el.style.transform = `translate(${b.x}px,${b.y + RGR + 6}px) translate(-50%,0) scale(${linv.toFixed(3)})`; });
    if (!LINV0 || Math.abs(linv - LINV0) / LINV0 > 0.06) { LINV0 = linv; let ch = false; BR.forEach((b) => { if (!b.side || !b.el) return; const w = (b.el.offsetWidth || 0) / 2 * linv; if (Math.abs((LHW[b.k] || 0) - w) > 4) { LHW[b.k] = w; ch = true; } }); if (ch) CK.forEach((k) => { if (PODS[k] && PODS[k].length) layoutPods(k); }); }
    const nx = LITE ? 0 : (mouse.x / innerWidth - 0.5) * 2, ny = LITE ? 0 : (mouse.y / innerHeight - 0.5) * 2; if (!LITE) { px += (nx + Math.sin(T * 0.17) * 0.4 - px) * 0.08; py += (ny + Math.cos(T * 0.12) * 0.25 - py) * 0.08; }
    bg.style.transform = `translate3d(${(-px * 22 + cam.x * 0.02).toFixed(1)}px,${(-py * 12 + cam.y * 0.02).toFixed(1)}px,0) scale(1.08)`;
    fr.style.transform = `translate3d(${(-px * 58).toFixed(1)}px,${(-py * 30).toFixed(1)}px,0) scale(1.1)`;
    const mwx = (mouse.x - innerWidth / 2 - cam.x) / cam.z, mwy = (mouse.y - innerHeight / 2 - cam.y) / cam.z, RR = 230 / Math.max(cam.z, 0.5);
    if (!LG || !LG.isConnected) { lnk = R.getElementById('lnk'); if (lnk) { lnk.innerHTML = '<g></g><g></g>'; LG = lnk.firstChild; LS = lnk.lastChild; LI = null; } }
    if (LG && LI !== ITEMS) { LG.textContent = ''; ITEMS.forEach((it) => { it.pe = document.createElementNS('http://www.w3.org/2000/svg', 'path'); it.pe.setAttribute('class', 'dots'); it.pe.setAttribute('stroke', CATS[it.cat].c); LG.appendChild(it.pe); it._d = ''; }); LI = ITEMS; }
    ITEMS.forEach((it) => {
      if (it.tuck) { if (it.pe && it._d !== '0') { it._d = '0'; it.pe.setAttribute('opacity', '0'); } return; }
      const age = Math.min(1, Math.max(0, (now - it.born) / 900)), e = 1 - Math.pow(1 - age, 3), gx = it.who.ax - it.who.x, gy = it.who.ay - it.who.y;
      let fx = 0, fy = 0; if (mouse.on && !RM && !it.hv) { const ddx = it.bx + it.dx - mwx, ddy = it.by + it.dy - mwy, dd = Math.hypot(ddx, ddy); if (dd < RR && dd > 1) { const f = (1 - dd / RR) * 800; fx = ddx / dd * f; fy = ddy / dd * f; } }
      it.vx += (fx - it.dx * 38 - it.vx * 5.5) * dt; it.vy += (fy - it.dy * 38 - it.vy * 5.5) * dt; it.dx += it.vx * dt; it.dy += it.vy * dt;
      it.sv += ((it.ts - it.s) * 160 - it.sv * 10) * dt; it.s += it.sv * dt;
      const fl = RM || it.hv ? 0 : LITE ? 0.6 : 1, ox = Math.sin(T * it.fq + it.ph) * 5 * fl, oy = Math.cos(T * it.fq * 0.8 + it.ph) * 6 * fl, rot = Math.sin(T * it.fq * 0.7 + it.ph) * 1.2 * fl;
      const x = it.who.ax + (it.bx + it.dx + ox - it.who.x) * e, y = it.who.ay + (it.by + it.dy + oy - it.who.y) * e; it.x = x; it.y = y;
      const tr = `translate(${(x - it.cw / 2).toFixed(1)}px,${(y - it.ch / 2).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${(Math.max(0.01, e) * it.s).toFixed(3)})`; if (it._t !== tr) { it._t = tr; it.el.style.transform = tr; }
      const c = it.who; const sx0 = c.ax + Math.sign(x - c.ax || 1) * 62, sy0 = c.ay + 78, d = `M${sx0},${sy0} Q${((sx0 + x) / 2).toFixed(0)},${((sy0 + y) / 2 + 30).toFixed(0)} ${x.toFixed(0)},${y.toFixed(0)}|${(e * (it.dim ? 0.12 : 0.75)).toFixed(2)}`; if (it.pe && it._d !== d) { it._d = d; const k = d.indexOf('|'); it.pe.setAttribute('d', d.slice(0, k)); it.pe.setAttribute('opacity', d.slice(k + 1)); }
    });
    let L = ''; if (FOCUS && !FOCUS.dim) ITEMS.forEach((o) => { if (o !== FOCUS && o.cat === FOCUS.cat && !o.dim) L += `<path class="sim" d="M${FOCUS.x.toFixed(0)},${FOCUS.y.toFixed(0)} L${o.x.toFixed(0)},${o.y.toFixed(0)}" stroke="${CATS[o.cat].c}" opacity=".5"/>`; });
    if (LS && L !== simK) { simK = L; LS.innerHTML = L; }
    { cx.clearRect(0, 0, innerWidth, innerHeight); cx.globalCompositeOperation = 'lighter';
    dust.forEach((p) => { p.y -= p.v * dt * (0.6 + p.z); p.ph += dt * (0.6 + p.z); if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); } const X = p.x * innerWidth + Math.sin(p.ph) * 14 - px * 30 * p.z, Y = p.y * innerHeight - py * 18 * p.z, s = p.s * p.z; cx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(p.ph * 0.7)); cx.drawImage(SP[p.k ? 0 : 1], X - s / 2, Y - s / 2, s, s); });
    cx.globalAlpha = 1; }
    if ($('#avo').classList.contains('on')) {
      orb += dt * 0.45; const Gs = $$('.gad', $('#hsc')), F = $('#hsfig'), W = $('#hsc').clientWidth, Rr = Math.min(260, Math.max(F.clientWidth * 0.95, W * 0.28)), Hy = F.clientHeight * 0.42;
      Gs.forEach((g, i) => { const a = orb + i * Math.PI * 2 / Gs.length, sn = Math.sin(a), k = (sn + 1) / 2; g.style.transform = `translate(${(Math.cos(a) * Rr).toFixed(1)}px,${(sn * Rr * 0.2 - Hy).toFixed(1)}px) scale(${(0.62 + 0.42 * k).toFixed(3)})`; g.style.zIndex = sn > 0 ? 3 : 1; g.style.opacity = (0.35 + 0.65 * k).toFixed(2); g.style.filter = sn > 0 ? '' : `blur(${(1.6 * (1 - k)).toFixed(1)}px)`; });
      hx.clearRect(0, 0, innerWidth, innerHeight); hx.globalCompositeOperation = 'lighter';
      dust.forEach((p) => { const X = p.x * innerWidth + Math.sin(p.ph) * 14, Y = p.y * innerHeight, s = p.s * p.z * 1.3; hx.globalAlpha = 0.3 + 0.4 * Math.abs(Math.sin(p.ph * 0.7)); hx.drawImage(SP[p.k ? 0 : 1], X - s / 2, Y - s / 2, s, s); }); hx.globalAlpha = 1;
    }
  }

  /* ---------- viewer: deep zoom ---------- */
  let vz = { x: 0, y: 0, z: 1, w: 1, h: 1, z0: 1 }, cur = null;
  function openView(it) {
    cur = it; setFocus(it); sfx.open(); const vm = $('#vm'); vm.innerHTML = mediaHTML(it, true); $('#vbg').style.backgroundImage = `url('${thumb(it)}')`;
    $('#vt').innerHTML = `${CODE[it.id] ? `<i class="icode">${esc(CODE[it.id])}</i> ` : ''}${esc(it.t)}<small><span class="chip">${esc(it.who.name)}</span><span class="chip" style="--c:${CATS[it.cat].c}"><i></i>${esc(CATS[it.cat].n)}</span><span class="chip">${esc(it.src)}</span></small>`;
    $('#vmute').hidden = it.kind !== 'video' || String(it.path).startsWith('gd:'); $('#vmute').textContent = 'Sound off';
    $('#ov').classList.add('on'); $('#bar').style.zIndex = 45;
    const m = vm.firstElementChild, fit = () => { const V = $('#view').getBoundingClientRect(), w = m.naturalWidth || m.videoWidth || it.w || 1600, h = m.naturalHeight || m.videoHeight || it.h || 900, z = Math.min(V.width / w, V.height / h); m.style.width = w + 'px'; m.style.height = h + 'px'; vz = { x: -w * z / 2, y: -h * z / 2, z, w, h, z0: z }; paintVZ(); };
    if (m.tagName === 'IMG') { if (m.complete && m.naturalWidth) fit(); else m.onload = fit; } else { m.onloadedmetadata = fit; fit(); }
  }
  const paintVZ = () => { $('#vm').style.transform = `translate(${vz.x}px,${vz.y}px) scale(${vz.z})`; };
  function vzoom(f, cxp, cyp) { const V = $('#view').getBoundingClientRect(), ox = cxp - V.left - V.width / 2, oy = cyp - V.top - V.height / 2, z = Math.min(vz.z0 * 8, Math.max(vz.z0 * 0.6, vz.z * f)), k = z / vz.z; vz.x = ox - (ox - vz.x) * k; vz.y = oy - (oy - vz.y) * k; vz.z = z; paintVZ(); }
  $('#view').addEventListener('wheel', (e) => { e.preventDefault(); vzoom(Math.exp(-e.deltaY * 0.0018), e.clientX, e.clientY); }, { passive: false });
  const vp = new Map(); let vl = null, vpin = 0;
  let vdn = null;
  $('#view').addEventListener('click', (e) => { if (!vdn || Math.hypot(e.clientX - vdn.x, e.clientY - vdn.y) > 6) return; if (!e.target.closest('#vm img,#vm video')) closeView(); });
  $('#view').addEventListener('pointerdown', (e) => { vdn = { x: e.clientX, y: e.clientY }; vp.set(e.pointerId, e); vl = { x: e.clientX, y: e.clientY }; if (vp.size === 2) { const [a, b] = [...vp.values()]; vpin = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); } });
  $('#view').addEventListener('pointermove', (e) => { if (!vp.has(e.pointerId)) return; vp.set(e.pointerId, e); if (vp.size === 2) { const [a, b] = [...vp.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (vpin) vzoom(d / vpin, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); vpin = d; return; } vz.x += e.clientX - vl.x; vz.y += e.clientY - vl.y; vl = { x: e.clientX, y: e.clientY }; paintVZ(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((k) => $('#view').addEventListener(k, (e) => { vp.delete(e.pointerId); vpin = 0; }));
  $('#view').addEventListener('dblclick', () => { vz.x = -vz.w * vz.z0 / 2; vz.y = -vz.h * vz.z0 / 2; vz.z = vz.z0; paintVZ(); });
  $('#vmute').onclick = () => { const v = $('#vm video'); if (!v) return; v.muted = !v.muted; $('#vmute').textContent = v.muted ? 'Sound off' : 'Sound on'; };
  const closeView = () => { $('#ov').classList.remove('on'); $('#vm').innerHTML = ''; $('#bar').style.zIndex = ''; };
  $('#vx').onclick = closeView;
  const step = (d) => { const L = ITEMS.filter((x) => !x.dim), i = L.findIndex((x) => x.id === cur?.id); if (L.length) openView(L[(i + d + L.length) % L.length]); };
  $('#vprev').onclick = () => step(-1); $('#vnext').onclick = () => step(1);
  const onKey = (e) => {
    const t = e.composedPath()[0]; if (t && /INPUT|SELECT|TEXTAREA/.test(t.tagName)) return;
    if ($('#avo').classList.contains('on')) { if (e.key === 'ArrowRight') cycle(1); if (e.key === 'ArrowLeft') cycle(-1); return; }
    if (!$('#ov').classList.contains('on')) return; if (e.key === 'Escape') closeView(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1);
  };
  addEventListener('keydown', onKey);

  /* ---------- hero select (avatar) ---------- */
  let draft = { hero: 1, g: [] }, shown = 0;
  function paintHS() {
    const h = HEROES[draft.hero - 1];
    $('#isles').innerHTML = Object.entries(ISL).map(([k, [n, c]]) => `<button data-isl="${k}" aria-pressed="${draft.isle === k}" style="--c:${c}"><img src="assets/lz/island_${k}.webp" alt="">${n}</button>`).join('');
    $('#hsisl').src = `assets/lz/island_${draft.isle || 'tech'}.webp`; $('#hsc').style.setProperty('--ic', ISL[draft.isle || 'tech'][1]);
    paintRec();
    $('#heroes').innerHTML = HEROES.map(([k, n]) => `<button class="hero" data-h="${k}" aria-pressed="${draft.hero === k}"><img src="assets/lz/avp${k}.webp" alt=""><b>${esc(n)}</b></button>`).join('');
    if (shown !== draft.hero) { shown = draft.hero; const f = $('#hsfig'); $('#hsav').src = `assets/lz/av${h[0]}.webp`; f.classList.remove('warp'); void f.offsetWidth; f.classList.add('warp'); }
    $('#hcls').textContent = h[1]; $('#htag').textContent = h[2];
    $('#tracks').innerHTML = TRACKS.map(([k, n, g, c]) => `<button data-t="${k}" aria-pressed="${draft.g.includes(k)}" style="--c:${c}" title="${(TOPIC_PATHS[k] || []).filter((t) => myTopics().includes(t)).length} of ${(TOPIC_PATHS[k] || []).length} syllabus topics acknowledged"><img src="assets/lz/g_${k}.webp" alt="">${esc(n)}<em class="lv">Lv ${pathLv(myTopics(), k)}</em></button>`).join('');
    $('#acnt').textContent = draft.g.length ? `${draft.g.length} picked` : 'pick as many as you like';
    $('#voices').innerHTML = VOICES.map(([n, g], i) => `<button data-v="${i}" aria-pressed="${(draft.voice ?? 0) === i}">${g === 'f' ? 'Her' : g === 'r' ? 'Bot' : 'His'} · ${n}</button>`).join('');
    $('#stats').innerHTML = Object.entries(STAT).map(([k, L]) => { const v = Math.min(100, 20 + draft.g.filter((x) => L.includes(x)).length * 16); return `<div class="stat">${k}<i><b style="width:${v}%"></b></i><em>${v}</em></div>`; }).join('');
    $$('.gad', $('#hsc')).forEach((x) => { if (!draft.g.includes(x.dataset.k)) x.remove(); });
    draft.g.forEach((k) => { if (!$('#hsc').querySelector(`.gad[data-k="${k}"]`)) { const t = TR[k], e = document.createElement('span'); e.className = 'gad'; e.dataset.k = k; e.style.setProperty('--c', t.c); e.title = t.n; e.innerHTML = `<img src="assets/lz/g_${k}.webp" alt=""><b class="glv">Lv ${pathLv(myTopics(), k)}</b>`; e.style.setProperty('--s', (0.85 + Math.min(6, pathLv(myTopics(), k) - 1) * 0.06).toFixed(2)); $('#hsc').appendChild(e); } });
  }
  $('#voices').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; draft.voice = +b.dataset.v; draft.vset = 1; paintHS(); say(`Hi, I'm ${SAYAS['r' + (S.roster.find((r) => r.mine) || {}).id] || (S.roster.find((r) => r.mine)?.name || (PV ? PV.name : GN) || 'here').split(/\s+/)[0]}. Take a look at my ideas.`, draft.voice); });
  $('#heroes').addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b) return; draft.hero = +b.dataset.h; if (!draft.vset) draft.voice = HERO_G[draft.hero] ?? 0; sfx.gad(); paintHS(); });
  $('#isles').addEventListener('click', (e) => { const b = e.target.closest('[data-isl]'); if (!b) return; draft.isle = b.dataset.isl; sfx.gad(); paintHS(); });
  /* your own hello: 5 seconds from the microphone, kept in storage, played instead of the browser voice */
  let recM = null, recT = 0;
  function paintRec() {
    const r = $('#rec'), st = recM ? 'rec' : draft.clip || draft.clipUrl ? 'has' : 'none';
    r.innerHTML = st === 'rec' ? `<button class="btn pri" data-rs>■ Stop</button><span class="recdot">Recording… say “Hi, I'm …”</span>`
      : `<button class="btn" data-rr>${st === 'has' ? '● Record again' : '● Record my hello'}</button>${st === 'has' ? '<button class="btn" data-rp>▶ Play</button><button class="btn" data-rx>Use the voice above</button>' : '<span class="hello-s">Optional · 5 seconds</span>'}`;
  }
  $('#rec').addEventListener('click', async (e) => {
    if (e.target.closest('[data-rr]')) {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast('This browser cannot record. Try Chrome or Edge.');
      try { const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), ch = []; recM = new MediaRecorder(stream);
        recM.ondataavailable = (x) => { if (x.data.size) ch.push(x.data); };
        recM.onstop = () => { stream.getTracks().forEach((t) => t.stop()); const b = new Blob(ch, { type: recM.mimeType || 'audio/webm' }); recM = null; clearTimeout(recT); if (b.size > 2000) { draft.clip = b; draft.clipUrl = URL.createObjectURL(b); draft.clipOff = false; sfx.rise(); } paintRec(); };
        recM.start(); recT = setTimeout(() => recM && recM.stop(), 5500); paintRec();
      } catch (er) { toast('Microphone blocked. Allow it in the address bar and try again.'); }
      return;
    }
    if (e.target.closest('[data-rs]')) { if (recM) recM.stop(); return; }
    if (e.target.closest('[data-rp]')) { try { new Audio(draft.clipUrl || url(draft.clipPath)).play(); } catch (er) { /* ok */ } return; }
    if (e.target.closest('[data-rx]')) { draft.clip = null; draft.clipUrl = null; draft.clipPath = null; draft.clipOff = true; paintRec(); }
  });
  const cycle = (d) => { draft.hero = ((draft.hero - 1 + d + HEROES.length) % HEROES.length) + 1; sfx.gad(); paintHS(); };
  $('#hprev').onclick = () => cycle(-1); $('#hnext').onclick = () => cycle(1);
  $('#tracks').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; const k = b.dataset.t; draft.g = draft.g.includes(k) ? draft.g.filter((x) => x !== k) : [...draft.g, k]; sfx.gad(); paintHS(); });
  $('#avo').addEventListener('pointermove', (e) => { const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5; $('#hsbg').style.transform = `translate(${(-x * 30).toFixed(1)}px,${(-y * 16).toFixed(1)}px) scale(1.06)`; $('#hsfig').style.translate = `${(x * 14).toFixed(1)}px 0`; });
  let GN = '';
  function hello() {
    const full = S.roster.find((r) => r.mine)?.name || (PV ? PV.name : GN) || S.myname || '', first = full.split(/\s+/)[0] || 'there';
    $('#hello').textContent = S.me ? `Welcome back, ${first}` : `Hi ${first}, welcome to Level Zero`;
    $('#hellos').textContent = isStaff() ? 'Faculty view. Pick a hero too: it appears beside your notes and approvals.' : `Signed in as ${full}. Pick the hero that feels like you, and every path you are curious about. You can change them any time from My avatar.`;
  }
  function newHero() {   // a one-time 'new hero unlocked' card for everyone: they choose, nothing is changed for them
    if (!alive || PV || CAP === 'viewer' || $('#nhero') || $('#avo').classList.contains('on') || $('#hcheck')) return; try { if (localStorage.getItem('lz-new9')) return; localStorage.setItem('lz-new9', '1'); } catch (e) { return; }
    const d = document.createElement('div'); d.id = 'nhero'; d.className = 'hud'; d.innerHTML = `<img src="assets/lz/avp9.webp" alt=""><div><small>NEW HERO UNLOCKED</small><b>Neon Muralist</b><span>Paints story onto every surface</span></div><button class="btn pri" data-n="try">Try her on</button><button class="btn" data-n="no" aria-label="Close">✕</button>`;
    R.appendChild(d); sfx.rise?.(); d.addEventListener('click', (e) => { const k = e.target.closest('[data-n]')?.dataset.n; if (!k) return; d.remove(); if (k === 'try') { openAvatar(); draft.hero = 9; paintHS(); } }); setTimeout(() => d.remove(), 20000);
  }
  function openAvatar() { if (S.me) draft = { hero: S.me.hero, g: [...(S.me.paths || [])], voice: VOICE.mine ?? HERO_G[S.me.hero] ?? 0, vset: VOICE.mine != null, isle: MY_ISLE || 'tech', clipPath: MY_CLIP, clipUrl: MY_CLIP ? url(MY_CLIP) : null };
    else draft.isle = draft.isle || 'tech'; hello(); shown = 0; paintHS(); $('#hsfig').classList.remove('out'); $('#avo').classList.add('on'); }
  async function enter(skip) {
    if (skip) { $('#avo').classList.remove('on'); return; }
    const btn = $('#ago'); btn.disabled = true; btn.textContent = 'Saving…';
    const { data, error } = await rpc('prod_lz_profile_save', { p_event: event.id, p_hero: draft.hero, p_paths: draft.g, p_roster: null, p_project: null });
    btn.disabled = false; btn.textContent = 'Enter Level Zero';
    if (error || !data?.ok) { toast(data?.error || 'Could not save. Please try again.'); return; }
    if (draft.voice != null) rpc('prod_lz_voice', { p_event: event.id, p_voice: draft.voice });
    let clipPath = null;
    if (draft.clip && !PV) { const ext = /mp4/.test(draft.clip.type) ? 'mp4' : /ogg/.test(draft.clip.type) ? 'ogg' : 'webm'; clipPath = `lz/${event.id}/hello-${rid().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20) || Date.now()}.${ext}`; try { await put(clipPath, draft.clip, draft.clip.type || 'audio/webm'); } catch (er) { clipPath = null; toast('Your hello could not be uploaded; the browser voice is used for now.'); } }
    const ex = await rpc('prod_lz_profile_extra', { p_event: event.id, p_island: draft.isle || 'tech', p_clip: clipPath, p_clear_clip: !!draft.clipOff });
    if (ex.data?.ok && !PV) { MY_ISLE = draft.isle || 'tech'; if (clipPath) MY_CLIP = clipPath; if (draft.clipOff) MY_CLIP = null; draft.clip = null; }
    $('#hsfig').classList.add('out'); sfx.rise(); if (!S.me) setTimeout(() => toast(data.roster ? 'Your hero has joined the batch map.' : 'Saved. The Academic Head will match you to the batch list.'), 900);
    const first = !S.me; setTimeout(async () => { $('#avo').classList.remove('on'); await refresh(true); if (first && CAP === 'student') setTimeout(howPanel, 900); }, RM ? 0 : 650);
  }
  $('#ago').onclick = () => enter(false); $('#askip').onclick = () => enter(true); $('#me').onclick = openAvatar;
  const paintMe = () => { $('#meAva').innerHTML = avaHTML(S.me ? { hero: S.me.hero, paths: S.me.paths } : { name: S.myname }); };

  /* ---------- drop your ideas: pictures are resized in the browser, then go to storage ---------- */
  let picked = []; const upv = $('#upv'), dz = $('#drop');
  $('#add').onclick = () => { if (CAP === 'viewer') return toast('View-only access.'); if (S.me?.project && !$('#utitle').value) $('#utitle').value = S.me.project; upv.classList.add('on'); sfx.hover(); };
  $('#ucan').onclick = () => upv.classList.remove('on');
  const chk = () => { $('#ugo').disabled = !picked.length; const k = guessCat($('#utitle').value + ' ' + picked.map((p) => p.f.name).join(' ')), sl = $('#ucat'); if (!sl.options.length) sl.innerHTML = `<option value=""></option>${CK.map((x) => `<option value="${x}">${esc(CATS[x].n)}</option>`).join('')}`; sl.options[0].textContent = `✨ Auto: ${CATS[k].n} (guessed from your words)`; sl.style.borderColor = CATS[sl.value || k].c; };
  $('#ucat').addEventListener('change', () => chk()); chk();
  const take = (files) => {
    [...files].forEach((f) => { if (!/^(image|video)\//.test(f.type)) return; if (f.type.startsWith('video') && f.size > 1024 * 1024 * 1024) { toast(`${f.name} is over 1 GB. Trim or compress it first.`); return; } if (f.size > 30 * 1024 * 1024 && f.type.startsWith('image')) { toast(`${f.name} is too large.`); return; } picked.push({ f, url: URL.createObjectURL(f) }); });
    if (picked.length > 40) { picked = picked.slice(0, 40); toast('Up to 40 files at a time.'); }
    $('#th').innerHTML = picked.map((p) => `<div>${p.f.type.startsWith('video') ? `<video src="${p.url}" muted></video>` : `<img src="${p.url}" alt="">`}</div>`).join(''); chk();
  };
  $('#utitle').addEventListener('input', chk); $('#fin').addEventListener('change', (e) => { take(e.target.files); e.target.value = ''; });
  $('#usrc').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; $$('[data-v]', $('#usrc')).forEach((x) => x.setAttribute('aria-pressed', x === b)); });
  ['dragenter', 'dragover'].forEach((k) => dz.addEventListener(k, (e) => { e.preventDefault(); dz.classList.add('hov'); }));
  ['dragleave', 'drop'].forEach((k) => dz.addEventListener(k, (e) => { e.preventDefault(); dz.classList.remove('hov'); }));
  dz.addEventListener('drop', (e) => take(e.dataTransfer.files));
  const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const toBlob = (c, q) => new Promise((res) => c.toBlob(res, 'image/webp', q));
  async function shrink(src, max, q) { const c = document.createElement('canvas'), w = src.naturalWidth || src.videoWidth, h = src.naturalHeight || src.videoHeight, k = Math.min(1, max / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return { blob: await toBlob(c, q), w, h }; }
  const loadImg = (u) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
  const loadVid = (u) => new Promise((res, rej) => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 3); }; v.onseeked = () => res(v); v.onerror = rej; v.src = u; });
  async function put(path, blob, ct) { const { error } = await sb.storage.from('portal-media').upload(path, blob, { contentType: ct, upsert: false }); if (error) throw error; }
  $('#ugo').onclick = async () => {
    const btn = $('#ugo'), src = $('#usrc [aria-pressed=true]').dataset.v, project = $('#utitle').value.trim().slice(0, 120), base = guessCat(project + ' ' + picked.map((p) => p.f.name).join(' '));
    btn.disabled = true; const items = [], dir = `lz/${event.id}/`; let driveN = 0;
    try {
      for (let i = 0; i < picked.length; i++) {
        const p = picked[i], id = rid(); btn.textContent = `Uploading ${i + 1} of ${picked.length}…`;
        const own = guessCat(p.f.name, ''), cat = $('#ucat').value || own || base, t = p.f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 60);
        if (PV) { const im = p.f.type.startsWith('video') ? null : await loadImg(p.url); items.push({ t, cat, src, kind: p.f.type.startsWith('video') ? 'video' : 'image', path: p.url, thumb: p.f.type.startsWith('video') ? null : p.url, w: im ? im.naturalWidth : 16, h: im ? im.naturalHeight : 9 }); continue; }
        if (p.f.type.startsWith('video')) {
          const v = await loadVid(p.url), th = await shrink(v, 520, 0.8), ext = (p.f.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 4) || 'mp4';
          await put(dir + id + '_t.webp', th.blob, 'image/webp');
          const mb = (b) => (b / 1048576).toFixed(b > 104857600 ? 0 : 1), lab = `Video ${i + 1} of ${picked.length}`;
          let viaDrive = false;
          if (driveUp) { try { const r = await driveUp(p.f, { t, cat, src, thumb: dir + id + '_t.webp', w: th.w, h: th.h }, (done, tot) => { btn.textContent = `${lab} → Drive · ${Math.floor(done / tot * 100)}% (${mb(done)} of ${mb(tot)} MB)`; }); if (r && r.ok === false) throw new Error(r.error || 'Drive said no'); viaDrive = true; driveN++; } catch (e) { if (p.f.size > 40 * 1024 * 1024) throw new Error(`${p.f.name}: ${e.message || e}`); } }
          if (!viaDrive) { await put(dir + id + '.' + ext, p.f, p.f.type); items.push({ t, cat, src, kind: 'video', path: dir + id + '.' + ext, thumb: dir + id + '_t.webp', w: th.w, h: th.h }); }
        } else {
          const im = await loadImg(p.url), full = await shrink(im, 1800, 0.86), th = await shrink(im, 520, 0.8);
          await put(dir + id + '.webp', full.blob, 'image/webp'); await put(dir + id + '_t.webp', th.blob, 'image/webp');
          items.push({ t, cat, src, kind: 'image', path: dir + id + '.webp', thumb: dir + id + '_t.webp', w: full.w, h: full.h });
        }
      }
      let data = { ok: true, added: 0 }; if (items.length) { const r = await rpc('prod_lz_idea_add', { p_event: event.id, p_items: items }); if (r.error || !r.data?.ok) throw new Error(r.data?.error || r.error.message); data = r.data; }
      data.added = (data.added || 0) + driveN;
      if (project && S.me && !PV) await rpc('prod_lz_profile_save', { p_event: event.id, p_hero: S.me.hero, p_paths: S.me.paths || [], p_roster: null, p_project: project });
      upv.classList.remove('on'); sfx.rise(); toast(`${data.added} idea${data.added > 1 ? 's' : ''} launched. Next: the batch reacts, and the faculty greenlight the best ones.`);
      picked = []; $('#th').innerHTML = ''; chk(); await refresh(true); if (DROPCB) { const cb = DROPCB; DROPCB = null; upv.classList.remove('on', 'above'); cb(); }
      const mine = CREATORS.find((c) => c.items.some((x) => x.mine)); if (mine) flyTo(mine.x, mine.y, PORT ? 0.5 : 0.7);
    } catch (e) { toast('Upload stopped: ' + (e.message || e)); }
    btn.disabled = picked.length === 0; btn.textContent = 'Launch into the map';
  };

  /* ---------- load, refresh, exit ---------- */
  async function refresh(keepCam) {
    try { [S] = await Promise.all([fetchState(), fetchAcks(), fetchAssets()]); } catch (e) { return toast(e.message); }
    CAP = S.cap; $('#add').hidden = CAP === 'viewer'; paintMe();
    const so = (o) => Object.keys(o || {}).sort().map((k) => k + '=' + JSON.stringify(Array.isArray(o[k]) ? [...o[k]].sort() : o[k])).join(';');
    const sig = so(ACK) + '#' + ASSETS.map((a) => [a.id, a.due, (a.team || []).map((m) => m.name + m.hero).sort().join('+'), (a.interest || []).length].join(':')).sort().join('|') + '#' + S.ideas.map((d) => [d.id, d.cat, d.who, d.ok ? 1 : 0].join(':')).sort().join('|') + '#' + S.roster.map((r) => r.id + ':' + (r.hero || 0)).sort().join(',') + '#' + S.others.map((o) => o.key + ':' + (o.hero || 0)).sort().join(',') + '#' + so(ISLE);
    if (sig !== render.sig) { render.sig = sig; render(keepCam && ITEMS.length > 0); return; }
    S.ideas.forEach((d) => { const it = ITEMS.find((x) => x.id === d.id); if (!it) return; Object.assign(it, { love: d.love, may: d.may, no: d.no, my: d.my, rx: d.rx, notes: d.notes }); paintCard(it); });
    if (FOCUS && !$('#notes').classList.contains('on')) paintBar();
  }
  /* ---------- Academic Head: access requests without leaving Level Zero ---------- */
  let RQ = [];
  async function requests() {
    const { data } = await rpc('prod_admin_overview'); RQ = data?.requests || [];
    $('#lzReq').hidden = !RQ.length; $('#lzReqN').textContent = RQ.length;
  }
  function reqPanel() {
    const d = document.createElement('div'); d.className = 'rqp';
    const paint = () => { d.innerHTML = `<div><h3>Waiting for you · ${RQ.length}</h3>${RQ.map((r) => `<div class="rqr" data-id="${r.id}"><div><b>${esc(r.name || r.email)}</b><small>${esc(r.email)}</small><small>Wants ${esc(r.role)} access to ${esc(r.event_name || 'a production')}${r.note ? ' · “' + esc(r.note) + '”' : ''}</small></div><div class="row"><select class="dsel" aria-label="Decision">${[['approve_student', 'Approve as Student'], ['approve_faculty', 'Approve as Faculty'], ['approve_viewer', 'Approve as Viewer (look only)'], ['reject', 'Reject'], ['ignore', 'Ignore']].map(([v, l]) => `<option value="${v}"${v === (/faculty/i.test(r.role || '') ? 'approve_faculty' : 'approve_student') ? ' selected' : ''}>${l}</option>`).join('')}</select><button class="btn ok" data-act="go">Confirm</button></div></div>`).join('') || '<p class="hello-s">All clear. Nobody is waiting.</p>'}<div style="display:flex;justify-content:flex-end;padding:0;background:none;box-shadow:none;width:auto"><button class="btn" data-x>Close</button></div></div>`; };
    paint(); R.appendChild(d);
    d.addEventListener('click', async (e) => {
      if (e.target === d || e.target.closest('[data-x]')) { d.remove(); return; }
      const b = e.target.closest('[data-act]'); if (!b) return; const row = b.closest('[data-id]'), act = row.querySelector('.dsel')?.value || 'ignore'; $$('button,select', row).forEach((x) => { x.disabled = true; });
      const { data, error } = await rpc('prod_admin_decide', { p_id: +row.dataset.id, p_decision: act });
      if (error || !data?.ok) { toast(data?.error || 'Something went wrong. Please try again.'); $$('button,select', row).forEach((x) => { x.disabled = false; }); return; }
      if (act.startsWith('approve')) sfx.rise(); toast({ approve_student: 'Approved as a student.', approve_faculty: 'Approved as faculty.', approve_viewer: 'Approved as a viewer: look only.', reject: 'Rejected.' }[act] || 'Ignored.');
      RQ = RQ.filter((r) => String(r.id) !== row.dataset.id); paint(); $('#lzReq').hidden = !RQ.length; $('#lzReqN').textContent = RQ.length;
    });
  }
  $('#lzReq').onclick = reqPanel;
  /* ---------- how it works: the journey and what each category means, in plain words ---------- */
  const GUIDE = {
    env: ['The places of your game.', 'An abandoned lab corridor, a jungle atrium, a rooftop arena.', 'Landscape, foliage, Megascans, Nanite'],
    chr: ['Who lives in your world and how they move.', 'A hero concept, an enemy robot, a run cycle, facial expressions.', 'Mixamo or Blender import, Animation Blueprint, Sequencer'],
    prp: ['Things the player sees and touches.', 'A jetpack, a holo table, crates, a glowing door material.', 'Modelling, UVs, textures, material instances'],
    bp: ['The rules and logic of the game.', 'Pick up a key card to open a door, a timed puzzle, health and score, winning and losing.', 'Blueprint visual scripting'],
    lfx: ['Mood and magic.', 'A flickering emergency light, fog, sparks, a portal effect.', 'Lumen, light types, Niagara'],
    ui: ['Everything on the screen and everything you hear.', 'UI: health bar, ammo counter, minimap, pause menu, inventory, a "Press E to open" prompt. Audio: footsteps, a door hiss, background music.', 'UMG widgets, sound cues'],
    sty: ['Why the player cares.', 'An opening cutscene, a storyboard, a camera fly-through, a trailer.', 'Sequencer, Movie Render Queue'],
  };
  function howPanel() {
    try { localStorage.setItem('lz-howseen', '1'); } catch (e) { /* ok */ } $('#howB').classList.remove('call'); setTimeout(() => { if (alive) quests(); }, 50);
    const d = document.createElement('div'); d.className = 'rqp how';
    d.innerHTML = `<div><h3>How Level Zero works</h3>
      <ol class="steps"><li><b>Drop your ideas</b><span>Research pictures, sketches, AI explorations, short videos. Say where they come from. Every idea gets a code (IDEA-001…).</span></li><li><b>React to everyone's ideas</b><span>Love it, Maybe or Not for us, plus notes. The more the batch reacts, the faster the faculty can pick. Use the <em>Not reacted yet</em> filter to find the ones you missed.</span></li><li><b>Tell the story</b><span>At the Story Campfire, write the story the game follows. The most loved story leads; faculty lock the final one.</span></li><li><b>Faculty greenlight</b><span>The most loved ideas are approved and grow onto their branch of the Production Tree as assets with steps and a deadline. Ask for the ones you want to build.</span></li><li><b>Final look first</b><span>Step 1 of every asset is the reference sheet: the final design. Ideas are only suggestions; the approved reference sheet is what everyone builds from.</span></li><li><b>Build it</b><span>Model, rig and texture in Maya or Blender (upload .ma / .mb / .fbx / .blend with textures, zipped). Levels, blueprints, lighting and VFX in Unreal (zip the asset or level folder). Upload every version in your production room.</span></li><li><b>Prove it in Unreal</b><span>To finish a step, attach an in-engine screenshot or a short clip. Faculty review it: approved, or sent back with a note.</span></li><li><b>Ship and shine</b><span>Approved work earns badges, levels up your hero and goes into the final game and showcase.</span></li></ol>
      <p class="ah" style="margin-top:6px">What each category means</p>
      <div class="guide">${CK.map((k) => `<div style="--c:${CATS[k].c}"><b><i></i>${esc(CATS[k].n)}</b><span>${esc(GUIDE[k][0])}</span><small><em>Examples:</em> ${esc(GUIDE[k][1])}</small><small><em>In Unreal:</em> ${esc(GUIDE[k][2])}</small></div>`).join('')}</div>
      <div style="display:flex;justify-content:flex-end;padding:0;background:none;box-shadow:none;width:auto"><button class="btn pri" data-x>Got it</button></div></div>`;
    R.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) d.remove(); });
  }
  $('#howB').onclick = howPanel;
  function viewAsSetup() {
    if (REAL !== 'admin') return;
    const sel = $('#lzView'); sel.hidden = false;
    sel.innerHTML = `<option value="me">View as: Academic Head (you)</option><option value="fac">Faculty</option><option value="new">New student · first visit</option>${S.roster.map((r) => `<option value="r${r.id}">Student · ${esc(r.name)}</option>`).join('')}`;
    sel.onchange = () => setView(sel.value);
  }
  async function setView(v) {
    const r = v[0] === 'r' ? S.roster.find((x) => 'r' + x.id === v) : null;
    PV = v === 'me' ? null : { role: v === 'fac' ? 'faculty' : 'student', rid: r ? r.id : null, name: v === 'fac' ? 'Faculty preview' : v === 'new' ? 'New Student' : r.name, me: null, votes: {}, ok: {}, notes: {}, extra: [] };
    pvToast = 0; $('#lzView').value = v; FOCUS = null; $('#avo').classList.remove('on'); $('#notes').classList.remove('on');
    const b = $('#pvb'); b.hidden = !PV; if (PV) b.innerHTML = `<b>Preview</b> · seeing Level Zero as <b>${esc(PV.name)}</b> (${PV.role}) · nothing you do here is saved <button class="btn" id="pvx">Exit preview</button>`;
    if (PV) $('#pvx').onclick = () => setView('me');
    render.sig = ''; await refresh(false); $('#lzReq').hidden = !!PV || !RQ.length;
    if (!S.me && CAP === 'student') openAvatar();
  }
  const exit = () => { if (!alive) return; alive = false; WORLD?.stop(); hudRO.disconnect(); document.body.classList.remove('lz-cf'); cancelAnimationFrame(raf); clearInterval(poll); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); removeEventListener('keydown', onKey); removeEventListener('resize', size); host.remove(); document.documentElement.style.overflow = ''; };
  $('#lzBack').onclick = () => { exit(); onExit(); };

  drawTree();
  try { [S] = await Promise.all([fetchState(), fetchAcks(), fetchAssets()]); } catch (e) { $('#lzload').innerHTML = `<span>${esc(e.message)}<button class="btn" id="lzOut">Back to NEXUS</button></span>`; $('#lzOut').onclick = () => { exit(); onExit(); }; return exit; }
  CAP = S.cap; $('#add').hidden = CAP === 'viewer'; paintMe();
  try { const { data: { session } } = await sb.auth.getSession(); GN = session?.user?.user_metadata?.full_name || ''; } catch (e) { /* ok */ }
  render.sig = ''; await refresh(false);
  flyTo(0, TREE_CY + 200, PORT ? 0.3 : 0.4); cam = { ...tgt };
  setTimeout(() => { fitTo(ALLI ? bounds(1) : treeB()); }, 900);   // we are in production now: open on the tree
  $('#lzload').classList.add('off');
  hudLoad(); setInterval(() => { if (alive) hudLoad(); }, 300000);
  if (!S.me && CAP === 'student') openAvatar(); else setTimeout(() => rulesCard(false), 2500);   // only students meet the hero screen on arrival; staff go straight in (My avatar stays optional)
  if (CAP === 'admin') { requests(); viewAsSetup(); }
  raf = requestAnimationFrame(frame);
  poll = setInterval(() => { if (!document.hidden && !$('#ov').classList.contains('on') && !$('#upv').classList.contains('on') && !ITEMS.some((x) => x.hv)) refresh(true); if (CAP === 'admin' && !PV) requests(); }, 20000);
  return exit;
}
