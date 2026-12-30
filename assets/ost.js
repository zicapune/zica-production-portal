/* LEVEL ZERO · Original Soundtrack player (album page, game guide, floating mini-player, share page, bulk zips).
   Lives on document.body so the music keeps playing while people move around the portal. */
import { ic } from './icons.js?v=83';
const BASE = new URL('./ost/', import.meta.url).href;
export const ALBUM = {
  title: 'Path to Oblivion', sub: 'Original Game Soundtrack',
  crew: ['Srija', 'Archana', 'Aryan', 'Nayan', 'Pranav', 'Raghuraj', 'Rajnandini', 'Rishi', 'Rohit', 'Sagar'],
  artist: 'ThinkforBetter', ig: 'https://www.instagram.com/thinkforbetter/', year: 2026,
  cover: BASE + 'cover_600.jpg', coverBig: BASE + 'cover.jpg', tall: BASE + 'cover_tall.jpg', zip: BASE + 'Path_to_Oblivion_OST_ThinkforBetter.zip', share: BASE + 'listen.html', guide: BASE + 'LZ_Make_Your_Own_Game_Music.pdf'
};
ALBUM.full = `${ALBUM.title} (${ALBUM.crew.join(', ')})`;
const TY = { loop: ['LOOP', '#43d6e8'], layer: ['LAYER', '#7fb8ff'], intro: ['INTRO', '#c79bff'], amb: ['AMBIENCE', '#8fd6b0'], sting: ['STING', '#ff8fa8'] };
export const TRACKS = [
  ['Steel Perimeter', 'MUS_LZ_MainMenu', 'loop', 60, 'Title screen and pause menu.', 'Main Menu widget → Event Construct → Play Sound 2D (looping). On "Start game" → Fade Out 1.5 s.', 'The logo over a dead, frozen city. The first thing a stranger ever hears from our game.'],
  ['Emergency Release', 'MUS_LZ_Wake_Emergency', 'intro', 59, 'The very first scene: waking in the pod while the facility shakes.', 'Level Blueprint → BeginPlay → play once. When the pod glass finishes rolling open → crossfade 2 s into Gravity of Iron (L3) + Concrete Under Tension.', 'Muffled heartbeat. Eyes open. An alarm you cannot place. The glass rolls away and AxoN\'s light finds your face.'],
  ['Beneath the Steel', 'MUS_LZ_L0_Stillness', 'layer', 30, 'Layer 0 · the quiet after danger: safe rooms, save points, after the escape.', 'Trigger Box "Calm" → Set Intensity 0 (fade 3 s).', 'Dust settling after the quake. He leans on a cold wall and breathes. Alive… but where?'],
  ['Perimeter Breach', 'MUS_LZ_L1_Unease', 'layer', 58, 'Layer 1 · exploring the unknown: empty corridors, first steps into a new area.', 'Trigger Box "Explore" → Set Intensity 1.', 'Every door could be the way out. Every door could be the reason everyone left.'],
  ['The Unlocked Bulkhead', 'AMB_LZ_Dark_Corridor', 'amb', 57, 'Ambience bed for dark corridors. Plays UNDER the music, never instead of it.', 'Ambient Sound actor in the corridor, Looping, attenuation 15 m, volume about −12 dB.', 'A drip. A far clank. Something moved two rooms away, and it was not you.'],
  ['Waiting For The Lock', 'MUS_LZ_L2_Puzzle_A', 'layer', 58, 'Layer 2 · Part A · while a puzzle is active (door codes, power routing, the vault).', 'Puzzle area → Set Intensity 2. Alternate Part A → Part B → Part A on every loop so long puzzles never sound repetitive.', 'Fingers on a dead keypad. AxoN hums a guess. The clock in your head keeps ticking.'],
  ['Secondary Security', 'MUS_LZ_L2_Puzzle_B', 'layer', 29, 'Layer 2 · Part B · the same puzzle mood, a second variation.', 'Use with Part A in a Sound Cue: Random (no repeats) or Concatenator A → B.', 'Second attempt. Different pattern. Same pressure.'],
  ['The Heavy Bolt', 'STG_LZ_Puzzle_Solved', 'sting', 58, 'One-shot when a puzzle is solved or a big door unlocks.', 'On Solved → Play Sound 2D once, duck the music −6 dB for 3 s. In game use the first 5 s (short cut comes in the Unreal pack).', 'A heavy bolt slides. Progress, not victory. Something on the other side heard it too.'],
  ['The Sterile Corridor', 'MUS_LZ_Lab_Awe', 'loop', 59, 'The beautiful, brightly lit research lab. Its own track, outside the layers.', 'Trigger Box "Lab" → crossfade 3 s to this track; leaving the lab returns to the layer the player was in.', 'White light, glass tanks, perfect order. Too clean for a place everyone fled.'],
  ['Gravity of Iron', 'MUS_LZ_L3_Threat', 'layer', 30, 'Layer 3 · danger is present: dark places, a threat nearby, the quake begins.', 'Trigger Box "Danger" or a threat event → Set Intensity 3.', 'The floor groans. Lights flicker. You are not alone in the dark.'],
  ['Concrete Under Tension', 'AMB_LZ_Collapse_Loop', 'amb', 60, 'Ambience for the collapse and earthquake sequence, under the music.', 'Start with the quake event together with camera shake; stop when the player leaves the collapsing zone.', 'Concrete cracking above your head. Metal bending. The room is counting down.'],
  ['The Iron Breach', 'STG_LZ_Danger_Hit', 'sting', 59, 'One-shot shock: glass shatters, the quake hits, a jump scare.', 'Play Sound 2D once on the event. In game use the first 2–4 s.', 'The glass wall bursts. Everything you thought was solid, is not.'],
  ['Iron Pursuit', 'MUS_LZ_L4_Chase', 'layer', 59, 'Layer 4 · run: escapes, collapse chase, a timer running out.', 'Chase start → Set Intensity 4. Chase end → Set Intensity 0 and play Breath In The Dark.', 'Run. AxoN screams directions. The ceiling falls one step behind you.'],
  ['Breath In The Dark', 'STG_LZ_Potion_Relief', 'sting', 58, 'Drinking the stamina potion; the first relief after the escape.', 'On potion used → play once, then fade the music to Intensity 0.', 'Cold glass, a bitter taste, then warmth spreads. For one breath, the world is quiet.'],
  ['Under The Iron Weight', 'STG_LZ_Game_Over', 'sting', 59, 'Death / game over.', 'On player death → stop all music (0.5 s), play once, then show the Retry menu.', 'Silence. Then the theme falls apart. Try again.']
].map(([title, tech, type, dur, use, bp, imagine], i) => ({ n: i + 1, title, tech, type, dur, use, bp, imagine, src: `${BASE}tracks/${String(i + 1).padStart(2, '0')}_${tech}.mp3`, art: `${BASE}covers/${String(i + 1).padStart(2, '0')}.jpg`, thumb: `${BASE}covers/${String(i + 1).padStart(2, '0')}_s.jpg` }));
const fileName = (t) => `${String(t.n).padStart(2, '0')} ${t.title} (${t.tech}) - ThinkforBetter.mp3`;

const CSS = `
.ost,.ostm{--bg:#050b14;--p:#0b1626;--l:rgba(140,220,240,.18);--i:#eaf6fc;--m:#93aec0;--a:#43d6e8;font:14px/1.5 Inter,system-ui,sans-serif;color:var(--i);-webkit-tap-highlight-color:transparent}
.ost{position:fixed;inset:0;z-index:2147482000;background:var(--bg);overflow:hidden;display:flex;flex-direction:column;animation:ostIn .25s ease}
.ost-bg{position:absolute;inset:-60px;z-index:-1;pointer-events:none}.ost-bg i{position:absolute;inset:0;background:var(--art) center 30%/cover no-repeat;filter:blur(30px) saturate(1.15);opacity:0;transition:opacity 1.2s ease}.ost-bg i.on{opacity:.9}.ost-bg::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,11,20,.3),rgba(5,11,20,.78) 55%,#050b14 92%)}
@keyframes ostIn{from{opacity:0;transform:translateY(12px)}}
.ost button{font:inherit;color:inherit;cursor:pointer}
.ost-top{display:flex;align-items:center;gap:10px;padding:14px clamp(16px,5vw,80px);border-bottom:1px solid var(--l)}
.ost-top h1{margin:0;font:700 15px/1 "Chakra Petch",Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--a);flex:1}
.ost-tab{background:none;border:1px solid var(--l);border-radius:999px;padding:7px 14px;font-weight:600;color:var(--m)!important}
.ost-tab .sm{display:none}.ost-tab.on{background:var(--a);border-color:var(--a);color:#04202a!important}
.ost-ic{width:38px;height:38px;border-radius:50%;border:1px solid var(--l);background:rgba(255,255,255,.04);display:grid;place-items:center;font-size:16px}
.ost-ic:hover{border-color:var(--a)}
.ost-body{flex:1;overflow:auto;padding:clamp(20px,3vw,40px) clamp(16px,5vw,80px) 130px}
.ost-hero{display:grid;grid-template-columns:clamp(180px,17vw,240px) 1fr;gap:clamp(16px,3vw,34px);align-items:end;max-width:1100px;margin:0 auto 22px}
.ost-hero img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:14px;box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 0 1px var(--l);display:block}
.ost-tot span{white-space:nowrap}.ost-tot .ico{vertical-align:-2px}.ost-k{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--a);font-weight:700}
.ost-hero h2{margin:6px 0 6px;font:700 clamp(28px,3.4vw,48px)/1.05 "Chakra Petch",Inter,sans-serif}
.ost-crew{color:var(--m);margin:0 0 10px}.ost-crew b{color:var(--i);font-weight:600}
.ost-by{margin:0 0 16px;color:var(--m);font-size:11.5px;opacity:.8}.ost-by a{color:var(--m);font-weight:600;text-decoration:none}.ost-by a:hover{color:var(--a)}
.ost-acts{display:flex;flex-wrap:wrap;gap:8px}
.ost-btn{border:1px solid var(--l);background:rgba(255,255,255,.05);border-radius:999px;padding:9px 16px;font-weight:600;text-decoration:none;color:var(--i);display:inline-flex;align-items:center;gap:7px}
.ost-btn:hover{border-color:var(--a)}.ost-btn.pri{background:var(--a);border-color:var(--a);color:#04202a}
.ost-list{max-width:1100px;margin:0 auto;border-top:1px solid var(--l)}
.ost-row{display:grid;grid-template-columns:34px 1fr auto auto 40px;gap:12px;align-items:center;padding:9px 10px;border-radius:10px;cursor:pointer}
.ost-row:hover{background:rgba(67,214,232,.07)}.ost-row.on{background:rgba(67,214,232,.13)}
.ost-row .nn{color:var(--m);text-align:center;font-variant-numeric:tabular-nums}.ost-row.on .nn{color:var(--a)}
.ost-row .tr{display:flex;align-items:center;gap:12px;min-width:0}.ost-row .tr img{width:42px;height:42px;border-radius:6px;flex:none;object-fit:cover;box-shadow:0 4px 12px rgba(0,0,0,.4)}.ost-row .tr span{min-width:0}
.ost-card .gcv{width:100%;aspect-ratio:16/9;object-fit:cover;object-position:center 60%;border-radius:10px;margin-bottom:4px}
.ost-row b{display:block;font-weight:600}.ost-row.on b{color:var(--a)}.ost-row small{color:var(--m);font:500 11.5px/1.3 ui-monospace,Consolas,monospace;letter-spacing:.02em}
.ost-ty{font-size:10px;font-weight:800;letter-spacing:.12em;padding:3px 8px;border-radius:999px;border:1px solid var(--c);color:var(--c)}
.ost-du{color:var(--m);font-variant-numeric:tabular-nums}
.ost-dl{width:32px;height:32px;border-radius:50%;border:1px solid transparent;display:grid;place-items:center;color:var(--m);text-decoration:none}
.ost-dl:hover{border-color:var(--a);color:var(--a)}
.ost-alb{max-width:1240px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr) clamp(300px,26vw,360px);gap:clamp(28px,3.5vw,56px);align-items:start}
.ost-alb .ost-hero,.ost-alb .ost-list,.ost-alb .ost-mk,.ost-alb .ost-note{max-width:none}
.ost-np{position:sticky;top:4px;display:flex;flex-direction:column;gap:14px;padding:16px;border-radius:20px;background:rgba(8,16,28,.55);border:1px solid var(--l);backdrop-filter:blur(10px)}
.np-x{display:none}
.np-art{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .5s cubic-bezier(.2,.8,.2,1);box-shadow:0 30px 70px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.06)}
.np-art.tl{transition:transform .08s linear}
.np-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.np-art .np-b{opacity:0;transform:scale(1.04);transition:opacity .6s ease,transform .9s ease}.np-art .np-b.in{opacity:1;transform:scale(1)}
.np-glare{position:absolute;inset:0;background:radial-gradient(circle at var(--gx,50%) var(--gy,0%),rgba(255,255,255,.16),transparent 55%);opacity:0;transition:opacity .3s}.np-art.tl .np-glare{opacity:1}
.np-row{display:flex;align-items:flex-start;gap:8px}.np-row>div{flex:1;min-width:0}
.np-t{margin:2px 0 2px;font:700 22px/1.15 "Chakra Petch",Inter,sans-serif}.np-s{color:var(--m);font:500 12px ui-monospace,Consolas,monospace}
.np-im{margin:0;color:#cfe0ea;font-style:italic;font-size:13.5px;line-height:1.55}
.np-meta .ost-lk{min-width:40px}
@media (max-width:1099px){.ost-alb{grid-template-columns:1fr}.ost-np{display:none}
 .ost.npopen .ost-np{display:flex;position:fixed;inset:0 0 var(--barh,150px) 0;z-index:3;border-radius:0;border:0;padding:52px 22px 10px;background:radial-gradient(120% 70% at 50% 20%,#102338,#050b14 70%);backdrop-filter:none;overflow:auto;justify-content:center}
 .ost.npopen .np-art{width:min(86vw,520px);align-self:center}
 .ost.npopen .np-meta{width:min(86vw,520px);align-self:center}
 .ost.npopen .np-x{display:grid;place-items:center;position:absolute;top:10px;left:50%;transform:translateX(-50%);width:44px;height:34px;border-radius:999px;border:0;background:rgba(255,255,255,.08);color:var(--i)}
 .ost-now img,.ost-now div{cursor:pointer}}
@media (prefers-reduced-motion: reduce){.np-art,.np-art .np-b,.ost-bg i{transition:none}}
.ost-mk{max-width:1100px;margin:18px auto 0;display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:16px 18px;border-radius:14px;border:1px solid rgba(255,154,60,.55);background:linear-gradient(100deg,rgba(255,154,60,.16),rgba(67,214,232,.06))}.ost-mk>div{flex:1 1 320px;min-width:0}.ost-mk .ost-k{color:#ffb066;margin:0 0 2px}.ost-mk b{display:block;font-size:16px}.ost-mk span{color:var(--m);font-size:13px}.ost-guide .ost-mk{margin:6px 0 4px}
.ost-note{max-width:1100px;margin:22px auto 0;padding:16px 18px;border:1px solid var(--l);border-radius:14px;background:rgba(255,255,255,.03);color:var(--m)}
.ost-note b{color:var(--i)}
.ost-bar{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:14px;align-items:center;padding:12px clamp(16px,5vw,80px);background:rgba(5,11,20,.92);backdrop-filter:blur(14px);border-top:1px solid var(--l)}
.ost-now{display:flex;gap:12px;align-items:center;min-width:0}.ost-now img{width:46px;height:46px;border-radius:8px}
.ost-now div{min-width:0}.ost-now b,.ost-now small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ost-now small{color:var(--m);font-size:12px}
.ost-ctl{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:min(460px,46vw)}
.ost-bts{display:flex;align-items:center;gap:10px}
.ost-bts button{background:none;border:0;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:var(--m);font-size:15px}
.ost-bts button:hover{color:var(--i)}.ost-bts button.on{color:var(--a)}
.ost-bts .pp{width:44px;height:44px;background:var(--i);color:#04202a;font-size:16px}.ost-bts .pp:hover{transform:scale(1.05);color:#04202a}
.ost-seek{display:flex;align-items:center;gap:8px;width:100%;font-size:11.5px;color:var(--m);font-variant-numeric:tabular-nums}
.ost input[type=range]{-webkit-appearance:none;appearance:none;flex:1;min-width:60px;height:4px!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;box-shadow:none!important;background-color:transparent;border-radius:4px;background:linear-gradient(var(--a),var(--a)) 0/var(--v,0%) 100% no-repeat,rgba(255,255,255,.18);outline:none}
.ost input[type=range]::-moz-range-thumb{width:12px;height:12px;border:0;border-radius:50%;background:#eaf6fc}.ost input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:var(--i)}
.ost-rt{display:flex;justify-content:flex-end;align-items:center;gap:8px}.ost-rt input{max-width:110px}

.ost-guide{max-width:1040px;margin:0 auto}
.ost-guide h2{font:700 26px/1.1 "Chakra Petch",Inter,sans-serif;margin:0 0 6px}.ost-guide h3{font:700 13px/1 Inter;letter-spacing:.16em;text-transform:uppercase;color:var(--a);margin:28px 0 10px}
.ost-guide p{color:var(--m);margin:0 0 10px}.ost-guide p b{color:var(--i)}
.ost-gg{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.ost-card{border:1px solid var(--l);border-radius:14px;padding:14px 16px;background:rgba(255,255,255,.03);display:flex;flex-direction:column;gap:6px}
.ost-card header{display:flex;align-items:center;gap:10px}.ost-card header b{flex:1;font-size:15px}
.ost-card .tc{font:500 11.5px ui-monospace,Consolas,monospace;color:var(--m)}
.ost-card dl{margin:4px 0 0;display:grid;gap:6px}.ost-card dt{font-size:10.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--a)}.ost-card dd{margin:0;color:var(--i);font-size:13.2px}
.ost-card dd.im{color:#cfe0ea;font-style:italic}
.ost-pl{align-self:flex-start;margin-top:4px}
.ost-lay{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:8px 0 6px}.ost-lay div{border-radius:10px;padding:10px;background:linear-gradient(180deg,rgba(67,214,232,var(--o)),rgba(67,214,232,.03));border:1px solid var(--l);font-size:12.5px}.ost-lay b{display:block}
.ost-code{font:12.5px/1.6 ui-monospace,Consolas,monospace;background:#03080f;border:1px solid var(--l);border-radius:10px;padding:12px 14px;color:#cfe8f2;white-space:pre-wrap}
.ostm{position:fixed;left:16px;bottom:70px;z-index:2147481000;display:flex;align-items:center;gap:10px;padding:8px 10px 8px 8px;border-radius:14px;background:rgba(6,14,24,.94);backdrop-filter:blur(12px);border:1px solid var(--l);box-shadow:0 18px 50px rgba(0,0,0,.55);max-width:min(380px,calc(100vw - 32px));animation:ostIn .2s ease}
.ostm img{width:44px;height:44px;border-radius:8px;cursor:pointer}.ostm .t{min-width:0;flex:1;cursor:pointer}.ostm .t b,.ostm .t small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ostm .t small{color:var(--m);font-size:11.5px}
.ostm button{background:none;border:0;color:var(--i);width:32px;height:32px;border-radius:50%;font-size:14px;cursor:pointer}.ostm button:hover{background:rgba(255,255,255,.08)}
.ostm .pg{position:absolute;left:10px;right:10px;bottom:3px;height:2px;border-radius:2px;background:rgba(255,255,255,.12);overflow:hidden}.ostm .pg i{display:block;height:100%;width:0;background:var(--a)}
.ost-toast{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:2147483000;background:#0e2233;border:1px solid var(--a);color:#eaf6fc;padding:10px 16px;border-radius:999px;font:600 13px Inter,sans-serif}
.ost .ico{display:block;flex:none}.ost-btn .ico,.ost-tab .ico,.ost-top h1 .ico{display:inline-block;vertical-align:-3px}.ost-tab{display:inline-flex;align-items:center;gap:6px}.ost-top h1{display:flex;align-items:center;gap:8px}
.ost-pc{display:inline-flex;align-items:center;gap:4px;color:var(--m);font-size:11.5px;font-variant-numeric:tabular-nums;min-width:44px;justify-content:flex-end}
.ost-mu{background:none;border:0;color:var(--m);width:34px;height:34px;border-radius:50%;display:grid;place-items:center}.ost-mu:hover{color:var(--i)}
.ostm button{display:grid;place-items:center}.ostm .mpp{background:#eaf6fc;color:#04202a}.ostm .mpp:hover{background:#fff}
.ost-row{grid-template-columns:34px 1fr auto auto auto auto 40px}
.ost-lk{display:inline-flex;align-items:center;gap:5px;background:none;border:0;color:var(--m);padding:6px;border-radius:999px;font:600 12px Inter,sans-serif;font-variant-numeric:tabular-nums;min-width:44px;justify-content:center}.ost-lk i{font-style:normal;min-width:1ch}.ost-lk:hover{color:#ff6f91}.ost-lk.on{color:#ff4d6d}.ost-lk.on svg{fill:#ff4d6d}.ost-lk.pop svg{animation:lkpop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes lkpop{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}.ost-now .ost-lk{min-width:0;margin-left:2px}
@media (max-width:760px){.ost-top{padding:10px 12px;gap:6px}.ost-top h1{font-size:0;gap:0;flex:0 0 auto;margin-right:auto}.ost-top h1 .ico{width:20px;height:20px}.ost-tab{padding:7px 11px;font-size:13px;white-space:nowrap}.ost-ic{width:36px;height:36px}.ost-body{padding:16px 16px 190px}.ost-hero{gap:14px}.ost-hero img{max-width:200px}.ost-acts .ost-btn{padding:8px 13px;font-size:13px}.ost-mk{padding:14px}.ost-pc{display:none}.ost .ost-row{grid-template-columns:28px 1fr auto auto 34px}.ost-tab .lg{display:none}.ost-tab .sm{display:inline}.ost-bar{background:#050b14}.ost-body{padding-bottom:170px}.ost-hero{grid-template-columns:1fr}.ost-hero img{max-width:240px}.ost-row{grid-template-columns:28px 1fr auto 34px}.ost-row .ost-du{display:none}.ost-bar{grid-template-columns:1fr;gap:8px}.ost-rt{display:none}.ost-ctl{min-width:0}.ost-lay{grid-template-columns:1fr 1fr}}
`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = (s) => !isFinite(s) ? '0:00' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let A = null, IDX = -1, LOOP = 0, SHUF = false, OPEN = null, MINI = null, CAN = false, STANDALONE = false, RPC = null, COUNTS = {}, LIKES = {}, MINE = new Set(), BEAT = 0;
const DEV = (() => { try { let d = localStorage.getItem('pto-dev'); if (!d) { d = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join(''); localStorage.setItem('pto-dev', d); } return d; } catch (e) { return null; } })();
const NF = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }), cnum = (n) => (n < 10000 ? String(n) : NF.format(n));
const times = (n) => `${cnum(n)} time${n === 1 ? '' : 's'}`;
let LSN = { acc: 0, last: null, done: false };   // one listen = 25% of the track really heard; every loop or replay is a new listen
function listenTick() { if (!A || A.paused || IDX < 0) { LSN.last = null; return; } const ct = A.currentTime, d = ct - (LSN.last ?? ct); LSN.last = ct; if (d > 0 && d < 1.5) LSN.acc += d; const du = isFinite(A.duration) && A.duration ? A.duration : TRACKS[IDX].dur; if (!LSN.done && LSN.acc >= du * 0.25) { LSN.done = true; const n = TRACKS[IDX].n; logPlay(n, false); COUNTS[String(n)] = (+COUNTS[String(n)] || 0) + 1; paintCounts(); } }
const logPlay = (n, beat) => { if (!RPC) return; try { RPC('prod_ost_play', { p_track: n, p_beat: !!beat }); } catch (e) { /* ok */ } };
async function loadCounts() { if (!RPC) return; try { const r = await RPC('prod_ost_counts', { p_dev: DEV }); const d = r && r.data; if (d) { COUNTS = d.plays || {}; LIKES = d.likes || {}; MINE = new Set((d.mine || []).map(Number)); paintCounts(); } } catch (e) { /* ok */ } }
async function like(n, btn) {
  if (!RPC) return; const was = MINE.has(n); was ? MINE.delete(n) : MINE.add(n); LIKES[String(n)] = Math.max(0, (+LIKES[String(n)] || 0) + (was ? -1 : 1)); paintCounts(); if (!was && btn) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); }
  try { const r = await RPC('prod_ost_like', { p_track: n, p_dev: DEV }); const d = r && r.data; if (d && d.ok && typeof d.liked === 'boolean') { d.liked ? MINE.add(n) : MINE.delete(n); if (typeof d.n === 'number') LIKES[String(n)] = d.n; paintCounts(); } } catch (e) { /* keep the optimistic state */ }
}
function paintCounts() { if (!OPEN) return;
  OPEN.querySelectorAll('.ost-row').forEach((r) => { const k = String(+r.dataset.i + 1), n = +COUNTS[k] || 0, l = +LIKES[k] || 0, el = r.querySelector('.ost-pc'), lk = r.querySelector('.ost-lk');
    if (el) { el.innerHTML = n ? `${ic('headphones', 12)}${cnum(n)}` : ''; el.title = n ? `Listened ${times(n)}` : ''; }
    if (lk) { const on = MINE.has(+k); lk.classList.toggle('on', on); lk.setAttribute('aria-pressed', on); lk.title = on ? 'Liked · tap to unlike' : 'Like this track'; lk.querySelector('i').textContent = l ? cnum(l) : ''; lk.title = (on ? 'Liked · tap to unlike' : 'Like this track') + (l ? ` · ${l} like${l === 1 ? '' : 's'}` : ''); } });
  const t = Object.values(COUNTS).reduce((a, b) => a + (+b || 0), 0), lt = Object.values(LIKES).reduce((a, b) => a + (+b || 0), 0), h = OPEN.querySelector('.ost-tot'); if (h) h.innerHTML = (t ? ` · <span title="${t} listens across the portal and the share link">${ic('headphones', 12)} ${cnum(t)} listen${t === 1 ? '' : 's'}</span>` : '') + (lt ? ` · <span title="${lt} likes">${ic('heart', 12)} ${cnum(lt)} like${lt === 1 ? '' : 's'}</span>` : '');
  OPEN.querySelectorAll('[data-like-cur]').forEach((cl) => { const on = IDX >= 0 && MINE.has(IDX + 1); if (cl.closest('.ost-now')) cl.hidden = IDX < 0 || !RPC; cl.classList.toggle('on', on); cl.setAttribute('aria-pressed', on); });
}
function css() { if (document.getElementById('ostcss')) return; const s = document.createElement('style'); s.id = 'ostcss'; s.textContent = CSS; document.head.appendChild(s); }
function toast(t) { const d = document.createElement('div'); d.className = 'ost-toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
function audio() {
  if (A) return A; A = new Audio(); A.preload = 'metadata';
  A.addEventListener('timeupdate', () => { listenTick(); paint(); }); A.addEventListener('play', paint); A.addEventListener('pause', paint); A.addEventListener('loadedmetadata', paint);
  A.addEventListener('ended', () => { if (LOOP === 2) { LSN = { acc: 0, last: null, done: false }; A.currentTime = 0; A.play(); } else next(true); });
  if ('mediaSession' in navigator) { const ms = navigator.mediaSession; ms.setActionHandler('play', () => A.play()); ms.setActionHandler('pause', () => A.pause()); ms.setActionHandler('previoustrack', prev); ms.setActionHandler('nexttrack', () => next()); }
  return A;
}
function play(i) {
  audio(); if (i === IDX && A.src) { A.paused ? A.play() : A.pause(); return; }
  IDX = (i + TRACKS.length) % TRACKS.length; const t = TRACKS[IDX]; A.src = t.src; A.play().catch(() => {});
  LSN = { acc: 0, last: null, done: false };
  clearInterval(BEAT); BEAT = setInterval(() => { if (A && !A.paused && IDX >= 0) logPlay(TRACKS[IDX].n, true); }, 60000);
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: ALBUM.artist, album: ALBUM.title, artwork: [{ src: t.art, sizes: '1200x1200', type: 'image/jpeg' }] });
  paint(true); paintCounts();
}
function next(auto) {
  if (IDX < 0) return play(0);
  if (SHUF) { let j; do j = Math.floor(Math.random() * TRACKS.length); while (j === IDX && TRACKS.length > 1); return play(j); }
  if (auto && IDX === TRACKS.length - 1 && LOOP === 0) { A.pause(); A.currentTime = 0; return paint(); }
  play(IDX + 1);
}
function prev() { if (IDX < 0) return play(0); if (A.currentTime > 3) { A.currentTime = 0; LSN = { acc: 0, last: null, done: false }; return; } play(IDX - 1); }
const cur = () => TRACKS[IDX] || TRACKS[0];
function paint(full) {
  const t = cur(), on = A && !A.paused, ct = A ? A.currentTime : 0, du = A && isFinite(A.duration) ? A.duration : t.dur, pc = du ? ct / du * 100 : 0;
  if (OPEN) {
    const q = (s) => OPEN.querySelector(s);
    if (full !== false) OPEN.querySelectorAll('.ost-row').forEach((r) => r.classList.toggle('on', +r.dataset.i === IDX));
    q('.ost-now b').textContent = IDX < 0 ? 'Press play' : t.title; const ni = q('.ost-now img'); if (ni && IDX >= 0 && ni.dataset.t !== t.art) { ni.src = t.thumb; ni.dataset.t = t.art; } q('.ost-now small').textContent = IDX < 0 ? ALBUM.title : t.tech;
    q('[data-k=pp]').innerHTML = ic(on ? 'pause' : 'play', 20); q('[data-k=pp]').title = on ? 'Pause' : 'Play';
    const sk = q('.ost-seek input'); if (!sk.matches(':active')) { sk.value = pc; sk.style.setProperty('--v', pc + '%'); }
    q('.ost-seek .a').textContent = mmss(ct); q('.ost-seek .b').textContent = mmss(du);
    q('[data-k=sh]').classList.toggle('on', SHUF); const lp = q('[data-k=lp]'); lp.classList.toggle('on', LOOP > 0); lp.innerHTML = ic(LOOP === 2 ? 'repeat-1' : 'repeat', 18); lp.title = ['Loop off', 'Loop album', 'Loop this track'][LOOP];
    npPaint(t);
    const hp = q('[data-k=hp]'); if (hp) hp.innerHTML = on ? ic('pause', 16) + ' Pause' : ic('play', 16) + ' Play album';
    const mu = q('[data-k=mu]'); if (mu) mu.innerHTML = ic(A && (A.muted || A.volume === 0) ? 'volume-x' : 'volume-2', 18);
  }
  if (MINI) {
    MINI.querySelector('b').textContent = t.title; const mi = MINI.querySelector('img'); if (mi && mi.dataset.t !== t.art) { mi.src = t.thumb; mi.dataset.t = t.art; } MINI.querySelector('small').textContent = t.tech;
    MINI.querySelector('[data-k=pp]').innerHTML = ic(on ? 'pause' : 'play', 18); MINI.querySelector('.pg i').style.width = pc + '%';
  }
}
function npPaint(t) {
  if (!OPEN || IDX < 0) return; const np = OPEN.querySelector('.ost-np');
  if (np && np.dataset.t !== t.art) { np.dataset.t = t.art;
    const a = np.querySelector('.np-a'), b = np.querySelector('.np-b'); b.onload = () => { b.classList.add('in'); setTimeout(() => { a.src = t.art; b.classList.remove('in'); }, 650); }; b.src = t.art;
    np.querySelector('.np-k').textContent = `Track ${String(t.n).padStart(2, '0')} · ${TY[t.type][0]}`; np.querySelector('.np-t').textContent = t.title; np.querySelector('.np-s').textContent = t.tech; np.querySelector('.np-im').textContent = t.imagine; }
  const bg = OPEN.querySelectorAll('.ost-bg i'); if (bg.length === 2 && OPEN.dataset.bg !== t.art) { OPEN.dataset.bg = t.art; const on = bg[0].classList.contains('on') ? 1 : 0; bg[on].style.setProperty('--art', `url('${t.art}')`); bg[on].classList.add('on'); bg[1 - on].classList.remove('on'); }
  OPEN.querySelectorAll('[data-like-cur]').forEach((cl) => { const on = MINE.has(t.n); cl.hidden = !RPC; cl.classList.toggle('on', on); cl.setAttribute('aria-pressed', on); });
}
function rowsHTML() {
  return TRACKS.map((t, i) => `<div class="ost-row" data-i="${i}" role="button" tabindex="0"><span class="nn">${t.n}</span><span class="tr"><img src="${esc(t.thumb)}" alt="" loading="lazy"><span><b>${esc(t.title)}</b><small>${esc(t.tech)}</small></span></span>
    <span class="ost-ty" style="--c:${TY[t.type][1]}">${TY[t.type][0]}</span><span class="ost-pc"></span>${RPC ? `<button class="ost-lk" data-like="${t.n}" aria-label="Like ${esc(t.title)}" aria-pressed="false">${ic('heart', 18)}<i></i></button>` : '<span></span>'}<span class="ost-du">${mmss(t.dur)}</span>
    ${CAN ? `<a class="ost-dl" href="${esc(t.src)}" download="${esc(fileName(t))}" title="Download this track" data-dl>${ic('download', 16)}</a>` : '<span></span>'}</div>`).join('');
}
function npHTML() { return `<aside class="ost-np" aria-label="Now playing"><button class="np-x" data-k="npx" aria-label="Close now playing">${ic('chevron-down', 22)}</button><div class="np-art" data-tilt><img class="np-a" src="${esc(ALBUM.coverBig)}" alt=""><img class="np-b" alt=""><i class="np-glare"></i></div><div class="np-meta"><p class="ost-k np-k">Album · ${esc(ALBUM.title)}</p><div class="np-row"><div><h3 class="np-t">Press play</h3><small class="np-s">${TRACKS.length} tracks</small></div>${RPC ? `<button class="ost-lk" data-like-cur aria-label="Like this track">${ic('heart', 22)}</button>` : ''}</div><p class="np-im">${esc(ALBUM.sub)} · the sound of the facility.</p></div></aside>`; }
function albumHTML() {
  return `<div class="ost-alb"><div class="ost-main"><div class="ost-hero"><img src="${esc(ALBUM.cover)}" alt="${esc(ALBUM.title)} album cover"><div>
      <p class="ost-k">Album · ${TRACKS.length} tracks · ${ALBUM.year}<span class="ost-tot"></span></p><h2>${esc(ALBUM.title)}</h2>
      <p class="ost-crew">${esc(ALBUM.sub)} · <b>${ALBUM.crew.map(esc).join(', ')}</b></p>
      <p class="ost-by">LEVEL ZERO · ZICA Pune · music <a href="${ALBUM.ig}" target="_blank" rel="noopener">${ALBUM.artist}</a></p>
      <div class="ost-acts"><button class="ost-btn pri" data-k="hp">${ic('play', 16)} Play album</button><button class="ost-btn" data-k="shp">${ic('shuffle', 16)} Shuffle</button>
      ${CAN ? `<a class="ost-btn" href="${esc(ALBUM.zip)}" download>${ic('download', 16)} Download album (zip)</a>` : ''}<button class="ost-btn" data-k="share" title="Share a listen-only link">${ic('share-2', 16)} Share to listen</button>
      ${STANDALONE ? '' : `<button class="ost-btn" data-k="guide">${ic('book-open', 16)} How to use it in the game</button>`}</div></div></div>
    <div class="ost-list">${rowsHTML()}</div>
    ${STANDALONE ? '' : `<div class="ost-mk"><div><p class="ost-k">Make your own background music</p><b>Want to add a track to Path to Oblivion?</b><span>Follow the one-page guide: pick a moment, write the prompt, keep our sound, share it. Approved tracks join this album with your name.</span></div><a class="ost-btn pri" href="${esc(ALBUM.guide)}" download="LZ_Make_Your_Own_Game_Music.pdf">${ic('file-down', 16)} Download the guide (PDF)</a><a class="ost-btn" href="${esc(ALBUM.guide)}" target="_blank" rel="noopener">${ic('external-link', 16)} Open</a></div>`}
    <div class="ost-note"><b>Why a soundtrack matters.</b> A game reaches people through every part of it, and music travels the furthest. People save soundtracks, play them while they work, and tell friends "I got this from <b>${esc(ALBUM.title)}</b>". Every listen brings someone back to the game you are building. These are the <b>final tracks</b>: listen with headphones, feel each one, and picture where it plays.</div></div>${npHTML()}</div>`;
}
function guideHTML() {
  return `<div class="ost-guide"><p class="ost-k">For the Level Zero team</p><h2>How this music works in the game</h2>
    <p>This album is not background noise. Each track has <b>one job</b> in <b>${esc(ALBUM.title)}</b>. Play a track, read its job, then close your eyes and imagine the scene. When you build Blueprints, you will know exactly which sound belongs where.</p>
    <div class="ost-mk"><div><p class="ost-k">Make your own background music</p><b>Want to add a track to Path to Oblivion?</b><span>Follow the one-page guide: pick a moment, write the prompt, keep our sound, share it. Approved tracks join this album with your name.</span></div><a class="ost-btn pri" href="${esc(ALBUM.guide)}" download="LZ_Make_Your_Own_Game_Music.pdf">${ic('file-down', 16)} Download the guide (PDF)</a><a class="ost-btn" href="${esc(ALBUM.guide)}" target="_blank" rel="noopener">${ic('external-link', 16)} Open</a></div>
    <h3>1 · The intensity layers</h3>
    <p>Five layers share one theme (D minor, 90 BPM), so the game can slide between them without the music "restarting". Calm rooms sit low, danger pushes it up, and it falls back when the player is safe.</p>
    <div class="ost-lay">${[[0,'Beneath the Steel','quiet after danger'],[1,'Perimeter Breach','exploring'],[2,'Waiting For The Lock + Secondary Security','puzzle'],[3,'Gravity of Iron','threat'],[4,'Iron Pursuit','chase']].map(([n, t, w]) => `<div style="--o:${0.08 + n * 0.08}"><small>L${n} · ${w}</small><b>${t}</b></div>`).join('')}</div>
    <p><b>Simple way (start here):</b> one music Audio Component on the player. Each room has a Trigger Box that says which track to use: Fade Out the old one (2 s), Fade In the new one (2 s).</p>
    <div class="ost-code">Trigger Box (room) → On Actor Begin Overlap (Player)
  → Music Manager: Set Intensity (0–4)
      → Fade Out current (2.0 s)  → Set Sound (layer track) → Fade In (2.0 s)
Story events (glass breaks, puzzle solved, potion, death) → Play Sound 2D (sting) once</div>
    <p><b>Pro way (later):</b> start all layers together at volume 0 and only change their volumes, so the beat never jumps. That needs loops cut to the same bar length. Ask the Academic Head for the Unreal pack (48 kHz WAV loops plus short sting cuts).</p>
    <h3>2 · Every track, its job, and the scene to imagine</h3>
    <div class="ost-gg">${TRACKS.map((t, i) => `<div class="ost-card"><img class="gcv" src="${esc(t.thumb)}" data-big="${esc(t.art)}" alt="" loading="lazy"><header><span class="ost-ty" style="--c:${TY[t.type][1]}">${TY[t.type][0]}</span><b>${t.n} · ${esc(t.title)}</b></header><span class="tc">${esc(t.tech)}</span>
      <dl><dt>When it plays</dt><dd>${esc(t.use)}</dd><dt>Blueprint</dt><dd>${esc(t.bp)}</dd><dt>Imagine</dt><dd class="im">${esc(t.imagine)}</dd></dl><button class="ost-btn ost-pl" data-play="${i}">${ic('headphones', 16)} Listen while you read</button></div>`).join('')}</div>
    <h3>3 · The opening scene, in order</h3>
    <div class="ost-code">Emergency Release (wake in the pod)
  → glass rolls open → Gravity of Iron (L3) + Concrete Under Tension (ambience)
  → glass wall breaks → The Iron Breach (sting)
  → run with AxoN → Iron Pursuit (L4)
  → out of the room → Breath In The Dark (potion sting) → Beneath the Steel (L0)
  → explore → Perimeter Breach (L1) + The Unlocked Bulkhead (dark corridors)</div>
    <div class="ost-note"><b>Naming in Unreal:</b> import as <b>SW_</b> + the technical name (e.g. SW_MUS_LZ_L4_Chase), and make Sound Cues as <b>SC_</b>. Keep the song titles for credits, the trailer and the YouTube album.</div></div>`;
}
export function open(opts = {}) {
  css(); CAN = !!opts.canDownload; STANDALONE = !!opts.standalone; if (opts.rpc) RPC = opts.rpc; if (MINI) { MINI.remove(); MINI = null; }
  if (OPEN) OPEN.remove();
  const d = document.createElement('div'); d.className = 'ost'; d.style.setProperty('--art', `url('${innerWidth < innerHeight ? ALBUM.tall : ALBUM.coverBig}')`); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', ALBUM.title + ' soundtrack');
  d.innerHTML = `<div class="ost-bg"><i class="on" style="--art:url('${esc(innerWidth < innerHeight ? ALBUM.tall : ALBUM.coverBig)}')"></i><i></i></div><div class="ost-top"><h1>${ic('audio-lines', 16)} Original soundtrack</h1>${STANDALONE ? '' : `<button class="ost-tab on" data-tab="a">${ic('list-music', 15)} Album</button><button class="ost-tab" data-tab="g">${ic('book-open', 15)} <span class="lg">How to use it in the game</span><span class="sm">Game guide</span></button>`}
      ${STANDALONE ? '' : `<button class="ost-ic" data-k="min" title="Minimise · keeps playing while you explore">${ic('chevron-down', 20)}</button><button class="ost-ic" data-k="x" title="Close and stop the music">${ic('x', 18)}</button>`}</div>
    <div class="ost-body">${opts.tab === 'g' ? guideHTML() : albumHTML()}</div>
    <div class="ost-bar"><div class="ost-now"><img src="${esc(ALBUM.cover)}" alt=""><div><b></b><small></small></div><button class="ost-lk" data-like-cur hidden aria-label="Like this track">${ic('heart', 18)}</button></div>
      <div class="ost-ctl"><div class="ost-bts"><button data-k="sh" title="Shuffle">${ic('shuffle', 18)}</button><button data-k="pv" title="Previous">${ic('skip-back', 20)}</button><button class="pp" data-k="pp">${ic('play', 20)}</button><button data-k="nx" title="Next">${ic('skip-forward', 20)}</button><button class="ost-lp" data-k="lp" title="Loop">${ic('repeat', 18)}</button></div>
        <div class="ost-seek"><span class="a">0:00</span><input type="range" min="0" max="100" step="0.1" value="0" aria-label="Seek"><span class="b">0:00</span></div></div>
      <div class="ost-rt"><button class="ost-mu" data-k="mu" title="Mute">${ic('volume-2', 18)}</button><input type="range" min="0" max="1" step="0.01" value="${A ? A.volume : 1}" style="--v:${(A ? A.volume : 1) * 100}%" aria-label="Volume" data-vol>${STANDALONE ? '' : `<button class="ost-ic" data-k="min" title="Minimise · keeps playing">${ic('chevron-down', 20)}</button>`}</div></div>`;
  document.body.appendChild(d); OPEN = d; audio();
  d.addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]')?.dataset.k, tab = e.target.closest('[data-tab]'), row = e.target.closest('.ost-row'), pl = e.target.closest('[data-play]');
    if (e.target.closest('[data-dl]')) return;
    const lb = e.target.closest('[data-like]'); if (lb) { e.stopPropagation(); return like(+lb.dataset.like, lb); }
    if (e.target.closest('[data-like-cur]')) { if (IDX >= 0) like(IDX + 1, e.target.closest('[data-like-cur]')); return; }
    if (tab) { d.querySelectorAll('.ost-tab').forEach((b) => b.classList.toggle('on', b === tab)); d.querySelector('.ost-body').innerHTML = tab.dataset.tab === 'g' ? guideHTML() : albumHTML(); d.querySelector('.ost-body').scrollTop = 0; paint(); if (IDX >= 0) { const np = d.querySelector('.ost-np'); if (np) np.dataset.t = ''; npPaint(TRACKS[IDX]); } return paintCounts(); }
    if (row) return play(+row.dataset.i); if (pl) return play(+pl.dataset.play);
    if (k === 'pp' || k === 'hp') return IDX < 0 ? play(0) : (A.paused ? A.play() : A.pause());
    if (k === 'nx') return next(); if (k === 'pv') return prev();
    if (k === 'sh') { SHUF = !SHUF; return paint(); } if (k === 'shp') { SHUF = true; return play(Math.floor(Math.random() * TRACKS.length)); }
    if (k === 'lp') { LOOP = (LOOP + 1) % 3; return paint(); }
    if (k === 'guide') return d.querySelector('[data-tab=g]')?.click();
    if (k === 'share') return share();
    if (k === 'mu') { A.muted = !A.muted; return paint(); }
    if (k === 'npx') return d.classList.remove('npopen');
    if (e.target.closest('.ost-now img, .ost-now div') && IDX >= 0 && innerWidth < 1100) { if (!d.querySelector('.ost-np')) { d.querySelector('[data-tab=a]')?.click(); } d.style.setProperty('--barh', (d.querySelector('.ost-bar')?.offsetHeight || 150) + 'px'); d.classList.add('npopen'); npPaint(TRACKS[IDX]); return; }
    if (k === 'min') return minimise(); if (k === 'x') return close();
  });
  d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.classList.contains('ost-row')) play(+e.target.dataset.i); });
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.addEventListener('pointermove', (e) => { if (RM || e.pointerType !== 'mouse') return; const art = e.target.closest('[data-tilt]'); if (!art) return; const r = art.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; art.style.setProperty('--rx', (-y * 9).toFixed(2) + 'deg'); art.style.setProperty('--ry', (x * 11).toFixed(2) + 'deg'); art.style.setProperty('--gx', (x * 100 + 50).toFixed(0) + '%'); art.style.setProperty('--gy', (y * 100 + 50).toFixed(0) + '%'); art.classList.add('tl'); });
  d.addEventListener('pointerout', (e) => { const art = e.target.closest && e.target.closest('[data-tilt]'); if (art && !art.contains(e.relatedTarget)) { art.classList.remove('tl'); art.style.setProperty('--rx', '0deg'); art.style.setProperty('--ry', '0deg'); } });
  const sk = d.querySelector('.ost-seek input'); sk.addEventListener('input', () => { sk.style.setProperty('--v', sk.value + '%'); if (A && isFinite(A.duration)) A.currentTime = sk.value / 100 * A.duration; });
  const vo = d.querySelector('[data-vol]'); vo.addEventListener('input', () => { A.volume = +vo.value; vo.style.setProperty('--v', vo.value * 100 + '%'); });
  if (!STANDALONE) { OPEN._esc = (e) => { if (e.key === 'Escape') minimise(); }; document.addEventListener('keydown', OPEN._esc); }
  paint(); loadCounts(); if (opts.autoplay && IDX < 0) play(0);
}
export function minimise() {
  if (OPEN) { document.removeEventListener('keydown', OPEN._esc); OPEN.remove(); OPEN = null; }
  if (!A || IDX < 0) return; if (MINI) return paint();
  css(); const m = document.createElement('div'); m.className = 'ostm';
  m.innerHTML = `<img src="${esc(ALBUM.cover)}" alt="" data-k="up" title="Open the full player"><div class="t" data-k="up"><b></b><small></small></div><button data-k="pv" title="Previous">${ic('skip-back', 18)}</button><button data-k="pp" class="mpp">${ic('play', 18)}</button><button data-k="nx" title="Next">${ic('skip-forward', 18)}</button><button data-k="up" title="Open the full player">${ic('maximize-2', 16)}</button><button data-k="x" title="Stop and close">${ic('x', 16)}</button><span class="pg"><i></i></span>`;
  document.body.appendChild(m); MINI = m;
  m.addEventListener('click', (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (k === 'pp') A.paused ? A.play() : A.pause(); if (k === 'nx') next(); if (k === 'pv') prev(); if (k === 'up') open({ canDownload: CAN, standalone: STANDALONE }); if (k === 'x') close(); });
  paint();
}
export function close() { if (A) A.pause(); if (OPEN) { document.removeEventListener('keydown', OPEN._esc); OPEN.remove(); OPEN = null; } if (MINI) { MINI.remove(); MINI = null; } }
async function share() {
  const u = ALBUM.share, text = `${ALBUM.title} · Original Game Soundtrack by ${ALBUM.artist}. Made for the LEVEL ZERO game at ZICA Pune.`;
  try { if (navigator.share) { await navigator.share({ title: ALBUM.title + ' OST', text, url: u }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(u); toast('Listen-only link copied · paste it anywhere'); } catch (e) { prompt('Copy this listen-only link:', u); }
}
/* ---------- bulk downloads: zip many files in the browser ---------- */
let ZL = null;
function jszip() { if (window.JSZip) return Promise.resolve(window.JSZip); return ZL || (ZL = new Promise((res, rej) => { const s = document.createElement('script'); s.src = new URL('./vendor/jszip.min.js', import.meta.url).href; s.onload = () => res(window.JSZip); s.onerror = rej; document.head.appendChild(s); })); }
export async function zipDownload(name, files, onProgress) {
  const JSZip = await jszip(), z = new JSZip(); let ok = 0, miss = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i]; onProgress?.(i, files.length);
    try { const r = await fetch(f.url, { mode: 'cors' }); if (!r.ok) throw 0; z.file(f.name, await r.blob()); ok++; } catch (e) { miss.push(f.name); }
  }
  if (miss.length) z.file('_not_included.txt', 'These files could not be added (they live on Google Drive, or the connection dropped). Open them from the portal instead:\n\n' + miss.join('\n'));
  z.file('_about.txt', `${name}\nDownloaded from the ZICA Production Portal · LEVEL ZERO\n${new Date().toLocaleString('en-IN')}\nFor reference and learning inside the Level Zero team. Please do not repost without credit.`);
  onProgress?.(files.length, files.length, 'zip');
  const blob = await z.generateAsync({ type: 'blob', compression: 'STORE' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name.replace(/[^\w .()-]+/g, '_') + '.zip'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  return { ok, miss: miss.length };
}
export function isPlaying() { return !!(A && !A.paused); }
