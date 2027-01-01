// Level Zero · Facility Schematic — a JARVIS-style 3D hologram of the facility layout (draft from Srija's hand-drawn plan)
import * as THREE from './vendor/three/three.module.js';
import { EffectComposer } from './vendor/three/EffectComposer.js';
import { RenderPass } from './vendor/three/RenderPass.js';
import { UnrealBloomPass } from './vendor/three/UnrealBloomPass.js';
import { OutputPass } from './vendor/three/OutputPass.js';
import { ICO, ic } from './icons.js';
Object.assign(ICO, {   // extra Lucide icons (ISC licence, lucide.dev) for the floor plan
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  map: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
  mountain: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
  footprints: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>', 'chevron-right': '<path d="m9 18 6-6-6-6"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  'user-round': '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
});

// plan pixels (her drawing) → metres; origin at the atrium centre
const SURF = 45, S = 0.075, OX = 270, OY = 760, P = (x, y) => [(x - OX) * S, (y - OY) * S];
const C = { room: 0x43d6e8, hub: 0x7fe8ff, ring: 0x5fd0ff, lvl: 0xffb35c, bay: 0xff6f91, rock: 0x7c8fa8, dome: 0x4be39a, warn: 0xff5a4a, route: 0xffd36b, jet: 0xff9f45, sand: 0xffa860 };
const Z = [   // id, code, name, kind, shape, height, what happens, link
  { id: 'R1', code: '1', n: 'Wake-up Room', k: 'room', r: [185, 945, 255, 1040], h: 4, w: 'The pod stands in the bottom-left corner, its head against the wall. He wakes here in first person, steps out of the pod\'s right side and runs for the door on the right wall. Later he wakes here again for real, with the room aged and wrecked.', l: 'Room 01 · rough prop placement shown · 34 assets on the production tree' },
  { id: 'R1B', code: '1', n: 'Checkup Room', k: 'room', r: [310, 925, 380, 1010], h: 4, w: 'Side room across the corridor, from Srija\'s layout. What happens here is still open.' },
  { id: 'PAS', code: '1', n: 'Corridor', k: 'room', r: [258, 930, 306, 1022], h: 4, w: 'The short corridor from the wake-up room door to the atrium. The shutter slams shut behind them here.' },
  { id: 'LIFT', code: '✕', n: 'Collapsed Area', k: 'warn', c: [283, 1038, 20], h: 6, w: 'The part of the facility that caved in at the end of the corridor (Srija\'s collapsed area). The way back is blocked.' },
  { id: 'ATR', code: 'A', n: 'The Atrium', k: 'hub', oct: 180, h: 8, w: 'Octagonal hub with PCs, equipment and furniture. The centre sits 2–3 steps lower (+0.0 against +0.3).' },
  { id: '2A', code: '2A', n: 'Repair Workshop', k: 'ring', s: [-159, 26], h: 4, w: 'Repair workshop. AxoN\'s battery is found on this side.' },
  { id: '2B', code: '2B', n: 'Repair Workshop', k: 'ring', s: [177, 26], h: 4, w: 'Repair workshop.' },
  { id: '2C', code: '2C', n: 'Repair Workshop', k: 'ring', s: [-131, 26], h: 4, w: 'Repair workshop.' },
  { id: '3A', code: '3A', n: 'Potion Store', k: 'ring', s: [-21, 26], h: 4, w: 'Recovery potion store. Stamina is restored here.' },
  { id: '3B', code: '3B', n: 'Potion Lab', k: 'ring', s: [5, 26], h: 4, w: 'Recovery potion lab.' },
  { id: '3C', code: '3C', n: 'Potion Lab', k: 'ring', s: [-49, 26], h: 4, w: 'Recovery potion lab.' },
  { id: 'C4', code: '4', n: 'Corridor 2', k: 'room', r: [306, 290, 374, 588], h: 4.5, w: 'Corridor 2. Four level gates wait at its far end.' },
  { id: '5A', code: '5', n: 'Explore Lab', k: 'room', r: [230, 290, 305, 380], h: 4, w: 'Side room to explore.' },
  { id: '5B', code: '5', n: 'Explore Lab', k: 'room', r: [230, 382, 305, 500], h: 4, w: 'Side lab. The PC code is hidden here.' },
  { id: '5C', code: '5', n: 'Explore Room', k: 'room', r: [376, 290, 430, 378], h: 4, w: 'Side room to explore.' },
  { id: 'L6', code: '6', n: 'Level 6 · Toxic Flood', k: 'lvl', r: [386, 380, 500, 500], h: 6, w: 'Flooded lab with poisoned water. Teaches air and stamina control. Memory 1 returns.' },
  { id: 'L7', code: '7', n: 'Level 7 · Power Grid', k: 'lvl', r: [505, 355, 645, 520], h: 7, w: 'Align light rays with mirror prisms and fill 3 power cells. Teaches routing power and codes.' },
  { id: 'L8', code: '8', n: 'Level 8 · Silent Sentries', k: 'lvl', r: [650, 380, 750, 490], h: 6, w: 'Security drones with vision cones. Teaches stealth.' },
  { id: 'L9', code: '9', n: 'Level 9 · Flight Trial', k: 'lvl', r: [755, 410, 860, 525], h: 9, w: 'Jet-booster trial between floating pads. Then AxoN speaks in Dr. Silas\'s voice.' },
  { id: 'B10', code: '10', n: 'Jetpack Bay 1', k: 'bay', r: [865, 320, 975, 610], h: 9, w: 'Maintenance hangar at the chasm edge. The real jetpack, the one the VR trained him for.' },
  { id: 'CH', code: '~', n: 'The Chasm', k: 'void', r: [975, 280, 1395, 600], h: 45, w: 'A colossal cavern. The bridge has fallen, so the jetpack is the only way across.' },
  { id: 'F11', code: '11', n: 'Rock Facility', k: 'rock', r: [1045, 150, 1300, 245], h: 6, y: -9, w: 'Facility cut into the rock wall of the chasm.' },
  { id: 'F12', code: '12', n: 'Rock Facility', k: 'rock', r: [1150, 605, 1330, 665], h: 5, y: -22, w: 'Facility cut into the rock wall of the chasm.' },
  { id: 'B13', code: '13', n: 'Jetpack Bay 2', k: 'bay', r: [1395, 300, 1470, 600], h: 9, y: 36, w: 'Landing bay high up on the far wall of the chasm, just under the surface. The jetpack climbs about 35 m to reach it.' },
  { id: 'D14', code: '14', n: 'The Glass Dome', k: 'dome', c: [1472, 455, 125], h: 7.5, y: 45, w: 'On the Earth\'s surface, right above Bay 2: a sealed biodome, overgrown into a jungle. Silas\'s note: "You remembered. Now find me."' },
];
const BEATS = [
  ['01', 'EMERGENCY WAKE', 'R1', 'VR · first person. He opens his eyes in the pod, head against the wall. AxoN\'s light in his face, red alarms, "SECTOR B4 – EVACUATE".'],
  ['02', 'FOLLOW THE LIGHT', 'R1', 'VR · third person from here. He steps out of the pod\'s right side; AxoN leads him across the collapsing room to the door.'],
  ['03', 'NO WAY BACK', 'PAS', 'VR. Through the door into the short corridor. The shutter slams shut behind them.'],
  ['04', 'THE ATRIUM', 'ATR', 'VR. Safe for now, in the calm hub.'],
  ['05', 'HEALTH POTION', 'ATR', 'VR. He recovers at the medical kiosk.'],
  ['06', 'LOW BATTERY', 'ATR', 'VR. AxoN flickers, warns him and drops.'],
  ['07', 'AXON\'S BATTERY', 'ATR', 'VR. A new battery brings AxoN back.'],
  ['08', 'AUDIO LOGS', 'ATR', 'VR. The PC unlocks recorded messages. The January 15 target ends here.'],
  ['09', 'EXPLORE · THE CODE', '5B', 'VR. Side labs. The code for the level gates is hidden here.'],
  ['10', 'CORRIDOR 2', 'C4', 'VR. Four level gates wait at the end.'],
  ['11', 'LEVEL 6 · TOXIC FLOOD', 'L6', 'Teaches air and stamina control. One memory returns.'],
  ['12', 'LEVEL 7 · POWER GRID', 'L7', 'Bounce light rays, fill 3 power cells. Teaches routing power and codes.'],
  ['13', 'LEVEL 8 · SILENT SENTRIES', 'L8', 'Drones with vision cones. Teaches stealth.'],
  ['14', 'LEVEL 9 · FLIGHT TRIAL', 'L9', 'The jet-booster trial.'],
  ['15', 'THE GLITCH', 'L9', 'VR. The world breaks into pixels. It was all VR.'],
  ['16', 'WAKING FOR REAL', 'R1', 'REAL. The same room, aged and wrecked. The real Dr. Silas is there.', 1],
  ['17', 'JETPACK BAY 1', 'B10', 'REAL. The real jetpack, the one the VR trained him for.', 1],
  ['18', 'THE CHASM', 'CH', 'REAL. The bridge is gone. He flies across.', 1],
  ['19', 'JETPACK BAY 2', 'B13', 'REAL. Landing on the far side.', 1],
  ['20', 'THE GLASS DOME', 'D14', 'REAL. An overgrown biodome. What he finds here is still open.', 1],
  ['21', 'SEA OF DOMES', 'OUT', 'REAL. He bursts out into a windy desert full of domes. Credits roll as he walks toward the far signal.', 1],
];
// story pictures (Astra concept frames), linked to the room where they happen
const SP = 'assets/lz/story/';
const STORY = [
  ['2.01a', 'Emergency wake · first person', 'His eyes open: alarms, cracks, and a strange light', 'R1'],
  ['2.01b', 'Emergency wake · first person', 'Sitting up, he sees the warning', 'R1'],
  ['2.02a', 'Follow the light · third person', 'He climbs out and follows AxoN', 'R1'],
  ['2.02b', 'Follow the light · third person', 'The room breaks apart around them', 'R1'],
  ['2.03a', 'No way back', 'They dive out as the shutter slams', 'PAS'],
  ['2.03b', 'The corridor', 'Rubble one way, a glow the other', 'PAS'],
  ['2.04', 'The atrium', 'Safe for now, in the calm hub', 'ATR'],
  ['2.05', 'Health potion', 'He recovers at the medical kiosk', 'ATR'],
  ['2.06', 'Low battery', 'AxoN loses flight, speaks in broken words, then goes dark', 'ATR'],
  ['2.07', 'AxoN\'s battery', 'A new battery brings AxoN back', 'ATR'],
  ['2.08', 'Audio logs', 'The PC unlocks recorded messages', 'ATR'],
].map(([c, t, d, z]) => ({ c, t, d, z, f: `${SP}${c}.webp`, s: `${SP}${c}_s.webp` }));
// rough prop placement inside rooms (plan pixels, height in metres, y = height above the floor)
const PROPS = [   // wake-up room, placed from the approved room look (B-4 Recovery Cell 01) and the pod layout
  { z: 'R1', id: 'P020', n: 'Sleeping Pod (head to the wall)', r: [188, 1003, 214, 1038], h: 1.3, c: 0x7fe8ff },
  { z: 'R1', id: 'P021', n: 'Bedside Console', r: [216, 1022, 226, 1036], h: 1.0 },
  { z: 'R1', id: 'P001', n: 'Vitals Monitor', r: [187, 984, 197, 1000], h: 1.5 },
  { z: 'R1', id: 'P014', n: 'Wall Screen (EVACUATE)', r: [185, 960, 187, 980], y: 1.5, h: 0.8, c: 0xff5a4a },
  { z: 'R1', id: 'P007', n: 'Lab Counter', r: [188, 947, 216, 953], h: 0.95 },
  { z: 'R1', id: 'P013', n: 'Lab Analyser', r: [191, 948, 197, 952], y: 0.95, h: 0.35 },
  { z: 'R1', id: 'P017', n: 'Containers', r: [204, 947, 212, 951], y: 0.95, h: 0.3 },
  { z: 'R1', id: 'P008', n: 'Wall Shelves', r: [199, 945, 215, 948], y: 1.25, h: 0.35 },
  { z: 'R1', id: 'P006', n: 'Overhead Cabinets', r: [188, 945, 214, 949], y: 1.75, h: 0.7 },
  { z: 'R1', id: 'P022', n: 'Medical Dispenser Kiosk', r: [213, 956, 221, 963], h: 1.5 },
  { z: 'R1', id: 'P005', n: 'Tall Locker', r: [219, 946, 232, 953], h: 2.1 },
  { z: 'R1', id: 'P009', n: 'Softboard', r: [236, 945, 250, 946], y: 1.3, h: 0.9 },
  { z: 'R1', id: 'P003', n: 'Desk', r: [233, 947, 252, 955], h: 0.75 },
  { z: 'R1', id: 'P010', n: 'Computer Monitor', r: [238, 948, 246, 950], y: 0.75, h: 0.45 },
  { z: 'R1', id: 'P019', n: 'Hydroponic Planter', r: [234, 948, 237, 951], y: 0.75, h: 0.45, c: 0x4be39a },
  { z: 'R1', id: 'P016', n: 'Folders', r: [247, 948, 251, 951], y: 0.75, h: 0.3 },
  { z: 'R1', id: 'P004', n: 'Chair', r: [240, 958, 247, 965], h: 0.9 },
  { z: 'R1', id: 'E008', n: 'Sliding Door (exit)', r: [251, 959, 259, 984], h: 2.6, c: 0xff5a4a },
  { z: 'R1', id: 'E009', n: 'Door Access Panel', r: [248, 986, 251, 990], y: 1.1, h: 0.35, c: 0xff5a4a },
];
const ROUTE = [[218, 1015], [238, 990], [255, 971], [282, 968], [282, 925], [270, 860], [170, 840], [132, 898], [75, 770], [45, 772], [75, 770], [101, 662], [172, 591], [270, 568], [340, 585], [452, 690], [482, 679], [452, 690], [340, 585], [340, 470], [268, 470], [340, 460], [440, 450], [575, 450], [700, 450], [805, 465], [920, 465]];   // same order as plan 1.01
const FLIGHT = [[920, 465], [1060, 450], [1185, 440], [1320, 450], [1430, 455]];

const CSS = `
.lzp{position:fixed;inset:0;z-index:200;background:#020a12;color:#dff6ff;font:500 13px Inter,system-ui,sans-serif;overflow:hidden;opacity:0;transition:opacity .45s}
.lzp.on{opacity:1}.lzp canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}.lzp canvas:active{cursor:grabbing}
.lzp::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(120,230,255,.035) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.7));mix-blend-mode:screen}
.lzp .brk{position:absolute;width:46px;height:46px;border:2px solid rgba(67,214,232,.55);pointer-events:none}.lzp .b1{left:14px;top:14px;border-right:0;border-bottom:0}.lzp .b2{right:14px;top:14px;border-left:0;border-bottom:0}.lzp .b3{left:14px;bottom:14px;border-right:0;border-top:0}.lzp .b4{right:14px;bottom:14px;border-left:0;border-top:0}
.lzp .hd{position:absolute;left:34px;top:28px;z-index:3;pointer-events:none}.lzp .hd small{display:block;font:700 10.5px/1 Inter,sans-serif;letter-spacing:.32em;color:#43d6e8}
.lzp .hd h2{margin:6px 0 4px;font:800 clamp(20px,2.6vw,30px)/1 Inter,sans-serif;letter-spacing:.08em;text-shadow:0 0 18px rgba(67,214,232,.6)}.lzp .hd p{margin:0;color:#8fb3c4;font-size:12px}
.lzp .dft{display:inline-block;margin-top:8px;padding:4px 10px;border:1px solid rgba(255,179,92,.6);border-radius:999px;color:#ffcf8f;font:700 10.5px Inter,sans-serif;letter-spacing:.12em;background:rgba(255,160,60,.08)}
.lzp .x{position:absolute;right:30px;top:26px;z-index:4;width:42px;height:42px;border-radius:50%;border:1px solid rgba(67,214,232,.5);background:rgba(4,20,30,.7);color:#bff3ff;font-size:18px;cursor:pointer}
.lzp .x:hover{background:rgba(67,214,232,.2)}
.lzp .shr{position:absolute;right:84px;top:24px;z-index:4;cursor:pointer}
.lzp .acc{position:absolute;right:30px;top:90px;z-index:6;width:min(360px,calc(100vw - 40px));max-height:min(70vh,560px);display:flex;flex-direction:column;padding:16px;border-radius:16px;background:linear-gradient(160deg,rgba(8,30,42,.97),rgba(3,14,22,.97));border:1px solid rgba(255,211,107,.5);box-shadow:0 0 40px rgba(0,0,0,.6)}
.lzp .acc h4{margin:0 0 4px;font:800 15px Inter,sans-serif}.lzp .acc p{margin:0 0 10px;color:#8fb3c4;font-size:12px;line-height:1.45}.lzp .acc .ev{display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:10px;background:rgba(255,211,107,.08);font-weight:800;margin-bottom:8px}
.lzp .acc .bt{display:flex;gap:6px;margin-bottom:8px}.lzp .acc .bt button,.lzp .acc .sv{height:30px;padding:0 12px;border-radius:9px;border:1px solid rgba(67,214,232,.45);background:rgba(67,214,232,.08);color:#bff3ff;font:800 12px Inter,sans-serif;cursor:pointer}
.lzp .acc .ls{overflow:auto;flex:1;min-height:80px;border-top:1px solid rgba(67,214,232,.15);padding-top:6px}.lzp .acc label{display:flex;gap:10px;align-items:center;padding:6px 4px;border-radius:8px;cursor:pointer;font-size:13px}.lzp .acc label:hover{background:rgba(67,214,232,.07)}.lzp .acc label small{margin-left:auto;color:#6f93a3;font-size:11px}.lzp .acc input{width:16px;height:16px;accent-color:#ffd36b}
.lzp .acc .sv{margin-top:10px;background:linear-gradient(180deg,#ffd36b,#ffae3c);color:#2b1400;border:0;height:36px}
.lzp .dock{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);z-index:4;display:flex;gap:6px;padding:6px;border-radius:16px;background:rgba(3,16,26,.78);border:1px solid rgba(67,214,232,.35);backdrop-filter:blur(8px);box-shadow:0 0 30px rgba(67,214,232,.15)}
.lzp .dock button{min-width:74px;height:38px;border-radius:11px;border:0;background:transparent;color:#9fd9ea;font:800 12px Inter,sans-serif;letter-spacing:.14em;cursor:pointer}
.lzp .dock button:hover{background:rgba(67,214,232,.12)}.lzp .dock button[aria-pressed="true"]{background:linear-gradient(180deg,rgba(67,214,232,.35),rgba(67,214,232,.12));color:#fff;box-shadow:inset 0 0 0 1px rgba(127,232,255,.7),0 0 18px rgba(67,214,232,.35)}
.lzp .dock .sep{width:1px;background:rgba(67,214,232,.3);margin:4px 4px}
.lzp .dock button.real[aria-pressed="true"]{background:linear-gradient(180deg,rgba(255,140,60,.4),rgba(255,120,40,.12));box-shadow:inset 0 0 0 1px rgba(255,180,110,.8),0 0 18px rgba(255,140,60,.35)}
.lzp .hint{position:absolute;left:50%;bottom:78px;transform:translateX(-50%);z-index:3;color:#6f93a3;font-size:11.5px;letter-spacing:.06em;pointer-events:none;white-space:nowrap}
.lzp .lb{position:absolute;left:0;top:0;z-index:2;transform:translate(-50%,-100%);white-space:nowrap;pointer-events:auto;cursor:pointer;padding:3px 8px 3px 4px;border-radius:8px;background:rgba(2,14,22,.72);border:1px solid color-mix(in srgb,var(--c) 60%,transparent);color:#e6fbff;font:700 11px Inter,sans-serif;display:flex;gap:6px;align-items:center;transition:opacity .3s,box-shadow .2s}
.lzp .lb b{display:grid;place-items:center;min-width:20px;height:18px;padding:0 4px;border-radius:5px;background:var(--c);color:#02121b;font:900 10.5px Inter,sans-serif}
.lzp .lb.hot,.lzp .lb:hover{box-shadow:0 0 0 1px var(--c),0 0 16px var(--c)}.lzp .lb.mini span{display:none}.lzp .lb.off{opacity:0;pointer-events:none}
.lzp .lb.pl{font-size:10px;padding:2px 6px 2px 3px;opacity:.95}.lzp .lb.pl.off{opacity:0;pointer-events:none}.lzp .lb.pl b{min-width:0;height:15px;font-size:9.5px}
.lzp .ptip{position:absolute;z-index:7;max-width:min(280px,calc(100vw - 24px));padding:10px 12px;border-radius:12px;background:rgba(3,16,26,.95);border:1px solid rgba(127,232,255,.55);box-shadow:0 10px 30px rgba(0,0,0,.5);pointer-events:none;font-size:clamp(12px,1vw + 6px,14px)}
.lzp .ptip small{color:#43d6e8;font:800 10.5px Inter,sans-serif;letter-spacing:.14em}.lzp .ptip h5{margin:3px 0 5px;font:800 1.05em Inter,sans-serif}.lzp .ptip p{margin:0 0 5px;color:#c9e3ec;line-height:1.45}.lzp .ptip p b{color:#ffd36b}.lzp .ptip em{font-style:normal;color:#6f93a3;font-size:.85em}
.lzp .card .rtog{position:static;display:block;margin-top:10px;height:32px;padding:0 12px;border-radius:9px;border:1px solid rgba(67,214,232,.45);background:rgba(67,214,232,.08);color:#bff3ff;font:800 12px Inter,sans-serif;cursor:pointer}
.lzp .ico{display:block;flex:none}.lzp .acc[hidden],.lzp .ptip[hidden]{display:none}
.lzp .dock button{display:inline-flex;align-items:center;justify-content:center;gap:7px}.lzp .dock button .ico{opacity:.85}.lzp .dock button[aria-pressed="true"] .ico{opacity:1;filter:drop-shadow(0 0 6px rgba(127,232,255,.8))}
.lzp .x{display:grid;place-items:center}.lzp .card>button:first-child{display:grid;place-items:center;width:28px;height:28px;border-radius:50%}.lzp .card>button:first-child:hover{background:rgba(255,255,255,.08);color:#fff}
.lzp .wr button{display:grid;place-items:center}
.lzp .shr{display:flex;flex-direction:column;align-items:center;gap:2px;height:auto;padding:6px 12px 5px;border-radius:14px;border:1px solid rgba(67,214,232,.45);background:rgba(3,16,26,.8);color:#e6fbff;backdrop-filter:blur(8px)}
.lzp .shr .shi{color:#43d6e8;display:grid;place-items:center}.lzp .shr b{font:800 10px/1 Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#7fe6f2}.lzp .shr:hover{background:rgba(67,214,232,.12)}
.lzp .card .rtog{display:inline-flex;align-items:center;gap:7px}
.lzp .ptip .pt{display:flex;gap:10px;align-items:flex-start}.lzp .ptip .pt>i{flex:none;width:64px;height:64px;border-radius:10px;background:#0b2130 center/cover no-repeat;border:1px solid rgba(127,232,255,.35);display:grid;place-items:center;color:#43d6e8}
.lzp .ptip .who{display:flex;align-items:center;gap:5px;margin-top:2px}.lzp .ptip .who .ico{color:#43d6e8}
.lzp .spn{position:absolute;left:24px;top:132px;bottom:96px;z-index:5;width:min(300px,calc(100vw - 48px));display:flex;flex-direction:column;border-radius:16px;background:linear-gradient(160deg,rgba(6,28,40,.93),rgba(2,12,20,.93));border:1px solid rgba(67,214,232,.4);box-shadow:0 0 30px rgba(0,0,0,.45);backdrop-filter:blur(8px);overflow:hidden}
.lzp .spn[hidden],.lzp .lbx[hidden]{display:none}
.lzp .spn header{display:flex;align-items:center;gap:10px;padding:12px 12px 10px;border-bottom:1px solid rgba(67,214,232,.18)}.lzp .spn .spi{color:#43d6e8;display:grid;place-items:center}
.lzp .spn header div{flex:1;min-width:0}.lzp .spn small{display:block;color:#43d6e8;font:800 10px Inter,sans-serif;letter-spacing:.2em}.lzp .spn b.spt{display:block;font:800 14px Inter,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lzp .spn .spall{height:26px;padding:0 10px;border-radius:8px;border:1px solid rgba(67,214,232,.45);background:rgba(67,214,232,.08);color:#bff3ff;font:800 11px Inter,sans-serif;cursor:pointer}
.lzp .spn .spx{width:28px;height:28px;display:grid;place-items:center;border:0;border-radius:50%;background:none;color:#8fb3c4;cursor:pointer}.lzp .spn .spx:hover{background:rgba(255,255,255,.08);color:#fff}
.lzp .spl{flex:1;overflow:auto;padding:10px;display:grid;gap:10px;align-content:start}
.lzp .spc{display:block;padding:0;border:1px solid rgba(67,214,232,.25);border-radius:12px;overflow:hidden;background:rgba(3,16,26,.7);color:#e6fbff;text-align:left;cursor:zoom-in;transition:border-color .2s,transform .2s}
.lzp .spc:hover{border-color:rgba(127,232,255,.8);transform:translateY(-2px)}.lzp .spc img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}
.lzp .spc span{display:block;padding:8px 10px 9px}.lzp .spc b{display:block;font:800 12px Inter,sans-serif}.lzp .spc em{display:block;font-style:normal;color:#8fb3c4;font-size:11.5px;line-height:1.35;margin-top:2px}
.lzp .lbx{position:absolute;inset:0;z-index:9;display:flex;align-items:center;justify-content:center;gap:10px;padding:20px;background:rgba(1,6,10,.88);backdrop-filter:blur(6px)}
.lzp .lbx figure{margin:0;max-width:min(1400px,88vw);display:grid;gap:10px}.lzp .lbx img{display:block;max-width:100%;max-height:78vh;border-radius:12px;border:1px solid rgba(127,232,255,.35);box-shadow:0 20px 60px rgba(0,0,0,.6)}
.lzp .lbx figcaption{color:#c9e3ec;font-size:13.5px;line-height:1.45}.lzp .lbx figcaption b{color:#fff}.lzp .lbx figcaption span{float:right;color:#6f93a3;font-weight:800}
.lzp .lbx>button{width:46px;height:46px;flex:none;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(67,214,232,.45);background:rgba(3,16,26,.8);color:#dff6ff;cursor:pointer}.lzp .lbx>button:hover{background:rgba(67,214,232,.18)}
.lzp .lbx .lbc{position:absolute;right:24px;top:22px}
@media (max-width:760px){.lzp .spn{left:12px;right:12px;width:auto;top:auto;bottom:128px;height:38vh}.lzp .lbx{padding:8px}.lzp .lbx>.lbp,.lzp .lbx>.lbn{position:absolute;bottom:18px}.lzp .lbx>.lbp{left:30%}.lzp .lbx>.lbn{right:30%}}
.lzp .lb.far{background:transparent;border-color:transparent;color:#ffd2a0;font-weight:800;letter-spacing:.14em}
.lzp .rl{position:absolute;z-index:2;transform:translate(-100%,-50%);color:#7fb3c6;font:700 10.5px Inter,sans-serif;letter-spacing:.08em;pointer-events:none;transition:opacity .4s}
.lzp .card{position:absolute;right:30px;top:96px;z-index:4;width:min(320px,calc(100vw - 60px));padding:16px 18px;border-radius:16px;background:linear-gradient(160deg,rgba(6,28,40,.92),rgba(2,12,20,.92));border:1px solid color-mix(in srgb,var(--c) 70%,transparent);box-shadow:0 0 34px color-mix(in srgb,var(--c) 30%,transparent);transform:translateX(30px);opacity:0;pointer-events:none;transition:.35s}
.lzp .card.on{transform:none;opacity:1;pointer-events:auto}.lzp .card small{color:var(--c);font:800 10.5px Inter,sans-serif;letter-spacing:.22em}.lzp .card h3{margin:6px 0 8px;font:800 18px Inter,sans-serif}
.lzp .card p{margin:0 0 8px;color:#b9d6e2;line-height:1.5}.lzp .card em{display:block;font-style:normal;color:#ffd58f;font-size:12px}.lzp .card button{position:absolute;right:10px;top:10px;border:0;background:none;color:#8fb3c4;font-size:16px;cursor:pointer}
.lzp .walk{position:absolute;left:50%;bottom:86px;transform:translate(-50%,20px);z-index:4;width:min(620px,calc(100vw - 40px));padding:14px 18px 12px;border-radius:16px;background:rgba(3,16,26,.86);border:1px solid rgba(255,211,107,.45);opacity:0;pointer-events:none;transition:.4s}
.lzp .walk.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}.lzp .walk.real{border-color:rgba(255,140,60,.7)}
.lzp .walk small{color:#ffd36b;font:800 10.5px Inter,sans-serif;letter-spacing:.22em}.lzp .walk.real small{color:#ff9f45}.lzp .walk h4{margin:4px 0 4px;font:800 19px Inter,sans-serif;letter-spacing:.04em}.lzp .walk p{margin:0;color:#c3dde7;line-height:1.45;min-height:38px}
.lzp .wr{display:flex;gap:8px;align-items:center;margin-top:10px}.lzp .wr button{height:32px;min-width:40px;border-radius:9px;border:1px solid rgba(255,211,107,.5);background:rgba(255,211,107,.08);color:#ffe3a1;font:800 13px Inter,sans-serif;cursor:pointer}
.lzp .dots{flex:1;display:flex;gap:4px}.lzp .dots i{flex:1;height:4px;border-radius:3px;background:rgba(255,255,255,.14);cursor:pointer}.lzp .dots i.on{background:#ffd36b;box-shadow:0 0 8px #ffd36b}.lzp .dots i.r{background:rgba(255,140,60,.25)}.lzp .dots i.r.on{background:#ff9f45;box-shadow:0 0 8px #ff9f45}
.lzp .boot{position:absolute;inset:0;z-index:5;display:grid;place-items:center;pointer-events:none;font:800 12px Inter,sans-serif;letter-spacing:.4em;color:#43d6e8;transition:opacity .6s}
@media (max-width:760px){.lzp .shr{top:auto;bottom:74px;right:16px}.lzp .acc{top:auto;bottom:118px;right:16px}.lzp .hd{left:20px;top:20px}.lzp .hd p{display:none}.lzp .dock{bottom:14px}.lzp .dock button{min-width:52px;font-size:11px;letter-spacing:.08em}.lzp .hint{display:none}.lzp .walk{bottom:70px}.lzp .card{top:auto;bottom:70px;right:50%;transform:translate(50%,30px)}.lzp .card.on{transform:translate(50%,0)}.lzp .lb span{display:none}}
`;

let LIVE = null;
export function open(root, opts = {}) {
  if (LIVE) return; const host = root || document.body;
  const el = document.createElement('div'); el.className = 'lzp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Facility schematic');
  el.innerHTML = `<style>${CSS}</style><i class="brk b1"></i><i class="brk b2"></i><i class="brk b3"></i><i class="brk b4"></i>
  <div class="hd"><small>PATH TO OBLIVION · LEVEL ZERO</small><h2>FACILITY SCHEMATIC</h2><p>Layout by Srija · matches plan 1.01 · facility 45 m below the surface · chasm 90 m deep · dome on the surface · 1 unit = 1 metre</p><span class="dft">DRAFT · TO BE CONFIRMED</span></div>
  <button class="x" type="button" aria-label="Close">${ic('x', 20)}</button>${opts.admin ? `<button class="shr" type="button" title="Choose who can see this floor plan"><span class="shi">${ic('users', 18)}</span><b>Who can see</b></button><div class="acc" hidden></div>` : ''}
  <div class="card"><button type="button" aria-label="Close card">${ic('x', 16)}</button><small></small><h3></h3><p></p><em></em><button type="button" class="rtog" hidden></button></div><div class="ptip" hidden role="tooltip"></div><aside class="spn" hidden aria-label="Story pictures"><header><span class="spi">${ic('image', 16)}</span><div><small>STORY PICS</small><b class="spt">All rooms</b></div><button type="button" class="spall" hidden>Show all</button><button type="button" class="spx" aria-label="Hide story pictures">${ic('x', 16)}</button></header><div class="spl"></div></aside><div class="lbx" hidden role="dialog" aria-label="Story picture"><button type="button" class="lbc" aria-label="Close">${ic('x', 20)}</button><button type="button" class="lbp" aria-label="Previous">${ic('chevron-left', 26)}</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="lbn" aria-label="Next">${ic('chevron-right', 26)}</button></div>
  <div class="walk"><small></small><h4></h4><p></p><div class="wr"><button type="button" data-w="-1" aria-label="Previous">${ic('chevron-left', 18)}</button><button type="button" data-w="p" aria-label="Play or pause">${ic('pause', 16)}</button><button type="button" data-w="1" aria-label="Next">›</button><div class="dots"></div></div></div>
  <div class="hint">Drag to rotate · right-drag or two fingers to pan · scroll or pinch to zoom · tap a room</div>
  <div class="dock" role="group" aria-label="View"><button type="button" data-v="iso" aria-pressed="true">${ic('box', 16)}<span>3D</span></button><button type="button" data-v="top">${ic('map', 16)}<span>TOP</span></button><button type="button" data-v="side">${ic('mountain', 16)}<span>SIDE</span></button><button type="button" data-v="walk">${ic('footprints', 16)}<span>WALK</span></button><span class="sep"></span><button type="button" data-props aria-pressed="true" title="Show or hide the props inside rooms">${ic('eye', 16)}<span>PROPS</span></button><button type="button" data-story aria-pressed="false" title="Story pictures for the room you pick">${ic('image', 16)}<span>STORY</span></button><button type="button" class="real" data-real aria-pressed="false" title="Real-world look">${ic('zap', 16)}<span>REAL</span></button></div>
  <div class="boot">INITIALISING HOLOGRAM</div>`;
  host.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
  const q = (s) => el.querySelector(s);

  // ---------- renderer ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setClearColor(0x020a12, 1); el.prepend(renderer.domElement);
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x020a12, 0.0042);
  const cam = new THREE.PerspectiveCamera(42, 1, 0.5, 2000);
  const comp = new EffectComposer(renderer); comp.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.75, 0.35, 0.3); comp.addPass(bloom); comp.addPass(new OutputPass());

  const add = (o, p = scene) => { p.add(o); return o; };
  const fillM = (c, o = 0.07) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const lineM = (c, o = 0.9) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending });
  const mats = [], PLANTS = [], propPick = [], OFFR = new Set(); let PROPSON = true;   // props can be hidden for all rooms or per room
  const AS = {}; (opts.assets || []).forEach((x) => { AS[x.id] = x; });   // every line material (for the REAL tint) and every plant (for the sway)
  const zoneObj = {}, pick = [];
  function solid(geo, c, key) {   // translucent body + glowing edges + brighter floor outline
    const g = new THREE.Group(); const f = new THREE.Mesh(geo, fillM(c)); f.userData.z = key; pick.push(f); g.add(f);
    const lm = lineM(c); mats.push({ m: lm, c: new THREE.Color(c) }); g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), lm)); return { g, f, lm };
  }
  const zcol = (k) => C[k] || C.room;

  // ---------- zones ----------
  const sectorShape = (a, w, r1, r2) => { const s = new THREE.Shape(), A = (a - w / 2) * Math.PI / 180, B = (a + w / 2) * Math.PI / 180;
    s.moveTo(Math.cos(A) * r1, -Math.sin(A) * r1); s.lineTo(Math.cos(A) * r2, -Math.sin(A) * r2); s.absarc(0, 0, r2, -A, -B, true); s.lineTo(Math.cos(B) * r1, -Math.sin(B) * r1); s.absarc(0, 0, r1, -B, -A, false); return s; };
  Z.forEach((z, i) => {
    const col = zcol(z.k), G = new THREE.Group(); let geo, cx = 0, cz = 0, top = z.h, y0 = z.y || 0;
    if (z.r) { const [a, b] = P(z.r[0], z.r[1]), [c, d] = P(z.r[2], z.r[3]); cx = (a + c) / 2; cz = (b + d) / 2;
      if (z.k === 'void') {   // the chasm: an open pit with a rough rim, deep walls and a fallen bridge
        const w = c - a, dd = d - b, rim = new THREE.Shape(), N = 40; for (let j = 0; j <= N; j++) { const t = j / N * Math.PI * 2, rr = 1 + 0.06 * Math.sin(t * 5) + 0.04 * Math.sin(t * 11); const x = Math.cos(t) * w / 2 * rr, y = Math.sin(t) * dd / 2 * rr; j ? rim.lineTo(x, y) : rim.moveTo(x, y); }
        geo = new THREE.ExtrudeGeometry(rim, { depth: 90, bevelEnabled: false, curveSegments: 4 }); geo.rotateX(Math.PI / 2); geo.translate(0, z.h, 0);
        const S1 = solid(geo, C.rock, z.id); S1.f.material.opacity = 0.035; S1.lm.opacity = 0.35; G.add(S1.g);
        const pts = []; for (let j = 0; j <= N; j++) { const t = j / N * Math.PI * 2, rr = 1 + 0.06 * Math.sin(t * 5) + 0.04 * Math.sin(t * 11); pts.push(new THREE.Vector3(Math.cos(t) * w / 2 * rr, 0.05, Math.sin(t) * dd / 2 * rr)); }
        const rm = lineM(C.jet, 1); mats.push({ m: rm, c: new THREE.Color(C.jet) }); G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), rm));
        for (let k = 1; k <= 5; k++) { const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x * (1 - k * 0.05), -k * 8.5, p.z * (1 - k * 0.05)))), lineM(C.rock, 0.5 - k * 0.07)); G.add(ring); }
        const bm = fillM(C.jet, 0.22), be = lineM(C.jet, 0.95); mats.push({ m: be, c: new THREE.Color(C.jet) });
        [[-w / 2 + 3.2, 0, 0, 0], [w / 2 - 3.2, 0, 0, 0], [-4, -11, 0.5, 0.3], [5, -17, -0.7, -0.2], [0.5, -26, 0.2, 0.9]].forEach(([x, y, rz, ry]) => { const bg = new THREE.BoxGeometry(x && !y ? 6.5 : 4.5, 0.5, 2.6); const m = new THREE.Mesh(bg, bm); m.position.set(x, y - 0.25, 0); m.rotation.set(0, ry, rz); G.add(m); const e = new THREE.LineSegments(new THREE.EdgesGeometry(bg), be); e.position.copy(m.position); e.rotation.copy(m.rotation); G.add(e); });
        G.position.set(cx, 0, cz); top = z.h;
      } else { geo = new THREE.BoxGeometry(c - a, z.h, d - b); geo.translate(0, z.h / 2, 0); const S1 = solid(geo, col, z.id); G.add(S1.g); G.position.set(cx, y0, cz);
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(c - a, d - b), fillM(col, 0.16)); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.03; G.add(fl); }
    } else if (z.oct) { const r = z.oct * S; geo = new THREE.CylinderGeometry(r, r, z.h, 8, 1, true); geo.rotateY(Math.PI / 8); geo.translate(0, z.h / 2, 0); const S1 = solid(geo, col, z.id); G.add(S1.g);
      const ri = r * 0.54, rim = new THREE.CylinderGeometry(ri, ri, 0.45, 8, 1, true); rim.rotateY(Math.PI / 8); rim.translate(0, -0.22, 0); const S2 = solid(rim, C.route, z.id); G.add(S2.g);
      const fl = new THREE.Mesh(new THREE.CircleGeometry(r, 8), fillM(col, 0.13)); fl.rotation.set(-Math.PI / 2, 0, Math.PI / 8); fl.position.y = 0.03; G.add(fl);
      const pit = new THREE.Mesh(new THREE.CircleGeometry(ri, 8), fillM(C.route, 0.12)); pit.rotation.set(-Math.PI / 2, 0, Math.PI / 8); pit.position.y = -0.44; G.add(pit);
      for (let k = 0; k < 3; k++) G.add(plant(Math.cos(k * 2.1) * ri * 0.55, Math.sin(k * 2.1) * ri * 0.55, 0.7, -0.44));
      const rt = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 1, 16), fillM(C.hub, 0.35)); rt.position.y = 0.05; G.add(rt);   // centre console
    } else if (z.s) { geo = new THREE.ExtrudeGeometry(sectorShape(z.s[0], z.s[1], 186 * S, 268 * S), { depth: z.h, bevelEnabled: false, curveSegments: 10 }); geo.rotateX(-Math.PI / 2); const S1 = solid(geo, col, z.id); G.add(S1.g);
      const m = (z.s[0]) * Math.PI / 180; cx = Math.cos(m) * 227 * S; cz = Math.sin(m) * 227 * S;
    } else if (z.c) { const [x, y] = P(z.c[0], z.c[1]), r = z.c[2] * S; cx = x; cz = y;
      if (z.k === 'dome') { const hy = 15.5 / r; geo = new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, hy, 1); const S1 = solid(geo, col, z.id); S1.g.children[1].geometry = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(r, 2).scale(1, hy, 1)); S1.g.children[1].geometry.computeBoundingSphere(); G.add(S1.g);
        const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); S1.lm.clippingPlanes = [clip]; renderer.localClippingEnabled = true; clip.constant = -y0;
        const fl = new THREE.Mesh(new THREE.CircleGeometry(r, 32), fillM(col, 0.14)); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.03; G.add(fl);
        for (let k = 0; k < 16; k++) { const a = k * 2.39996, rr = Math.sqrt((k + 0.5) / 16) * r * 0.78; G.add(plant(Math.cos(a) * rr, Math.sin(a) * rr, 0.9 + (k % 4) * 0.35)); }
        G.position.set(x, y0, y); top = r * hy;
      } else { geo = new THREE.CylinderGeometry(r, r, z.h, 24, 1, true); geo.translate(0, z.h / 2 - 3, 0); const S1 = solid(geo, col, z.id); G.add(S1.g); G.position.set(x, 0, y);
        const rub = fillM(C.warn, 0.35); for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35 + (k % 3) * 0.2), rub); b.position.set(Math.sin(k * 7) * r * 0.6, -1.5 + k * 0.35, Math.cos(k * 5) * r * 0.6); G.add(b); } }
    }
    if (z.s) G.position.set(0, 0, 0);
    G.userData.d = i; add(G); zoneObj[z.id] = { z, G, cx, cz, top: top + y0, base: y0 };
  });

  PROPS.forEach((p) => { const o = zoneObj[p.z]; if (!o) return; const [a, b] = P(p.r[0], p.r[1]), [c, d] = P(p.r[2], p.r[3]), col = p.c || 0xcfefff;
    const g = new THREE.BoxGeometry(Math.max(0.12, c - a), p.h, Math.max(0.12, d - b)); g.translate((a + c) / 2 - o.cx, (p.y || 0) + p.h / 2, (b + d) / 2 - o.cz);
    const pg = new THREE.Group(), mesh = new THREE.Mesh(g, fillM(col, 0.09)); mesh.userData.prop = p; propPick.push(mesh); pg.add(mesh); const lm = lineM(col, 0.95); mats.push({ m: lm, c: new THREE.Color(col) }); pg.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), lm)); o.G.add(pg); p.g = pg; p.mesh = mesh;
    p.v = new THREE.Vector3((a + c) / 2, (p.y || 0) + p.h + 0.25, (b + d) / 2); });
  // neon plants: stem, leaves and a glowing bulb that sway
  function plant(x, z, s = 1, y = 0) {
    const g = new THREE.Group(), hue = [0x4be39a, 0x39f5d0, 0x8dff6a, 0x43d6e8][Math.floor(Math.abs(x * 7 + z * 3)) % 4];
    const stem = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.15 * s, 1.1 * s, 0), new THREE.Vector3(-0.1 * s, 2.1 * s, 0.1 * s), new THREE.Vector3(0.05, 2.8 * s, 0)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(stem, 12, 0.05 * s, 5), fillM(hue, 0.6)));
    const lf = fillM(hue, 0.26); for (let k = 0; k < 5; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.5 * s, 8, 4), lf); l.scale.set(1, 0.14, 0.38); const p = stem.getPoint(0.3 + k * 0.14); l.position.copy(p); l.rotation.set(0, k * 1.9, 0.5); l.translateX(0.38 * s); g.add(l); }
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2 * s, 10, 8), fillM(0xeaffc8, 0.55)); bulb.position.copy(stem.getPoint(1)); g.add(bulb);
    g.position.set(x, y, z); g.userData.sway = Math.random() * 6; PLANTS.push(g); return g;
  }

  // ---------- route: the story path, with light pulses running along it ----------
  const toV = ([x, y], h = 1.1) => { const [a, b] = P(x, y); return new THREE.Vector3(a, h, b); };
  const walkC = new THREE.CatmullRomCurve3(ROUTE.map((p) => toV(p)), false, 'centripetal', 0.3);
  const flyPts = FLIGHT.map((p, i) => toV(p, [1.5, 9, 22, 33, 37.5][i])); const flyC = new THREE.CatmullRomCurve3(flyPts);
  const outC = new THREE.CatmullRomCurve3([toV([1430, 455], 37.5), toV([1472, 455], SURF + 1.5), toV([1600, 470], SURF + 3), toV([1750, 470], SURF + 0.6), toV([2100, 470], SURF + 0.6)]);
  const routeLine = (curve, c, n) => { const m = lineM(c, 0.55); mats.push({ m, c: new THREE.Color(c) }); add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(n)), m)); };
  routeLine(walkC, C.route, 300); routeLine(flyC, C.jet, 120); routeLine(outC, C.sand, 80);
  const PUL = [[walkC, C.route, 40], [flyC, C.jet, 16], [outC, C.sand, 12]].map(([curve, c, n]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const pm = new THREE.PointsMaterial({ color: c, size: 0.55, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }); add(new THREE.Points(g, pm)); return { curve, g, n }; });

  // ---------- outside: cliff face, desert dunes, the sea of domes and the signal ----------
  const cliffX = P(1545, 0)[0];
  const dune = new THREE.PlaneGeometry(360, 260, 90, 64); dune.rotateX(-Math.PI / 2); const dp = dune.attributes.position;
  for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), z = dp.getZ(i); dp.setY(i, SURF - 3 + Math.sin(x * 0.045) * 1.6 + Math.sin(z * 0.07 + x * 0.02) * 1.2 + Math.sin(x * 0.11 + z * 0.05) * 0.5); }
  dune.translate(cliffX + 180, 0, -8);
  const dm = lineM(C.sand, 0.1); mats.push({ m: dm, c: new THREE.Color(C.sand) }); add(new THREE.LineSegments(new THREE.WireframeGeometry(dune), dm));
  const domes = []; for (let k = 0; k < 18; k++) { const r = 5 + (k * 37 % 9), x = cliffX + 40 + (k * 53 % 250), z = -110 + (k * 71 % 200), dead = k % 4 === 1, broken = k % 5 === 2;
    const g = new THREE.SphereGeometry(r, 14, 7, 0, Math.PI * 2, 0, broken ? Math.PI / 3.2 : Math.PI / 2), c = dead ? 0x8a6a5a : broken ? C.warn : C.dome;
    const m = new THREE.LineSegments(new THREE.WireframeGeometry(g), lineM(c, dead ? 0.3 : 0.55)); m.position.set(x, SURF - 2.5, z); add(m); domes.push(m);
    if (!dead && !broken) { const gl = new THREE.Mesh(g, fillM(c, 0.08)); gl.position.copy(m.position); add(gl); } }
  const spire = new THREE.Group(); spire.position.set(cliffX + 290, SURF - 3, -30); add(spire);
  [[14, 18, 30], [9, 12, 34], [5, 8, 40], [2, 4, 30]].reduce((y, [a, b, h]) => { const g = new THREE.CylinderGeometry(a, b, h, 6, 1, true); g.translate(0, y + h / 2, 0); spire.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), lineM(C.hub, 0.7))); spire.add(new THREE.Mesh(g, fillM(C.hub, 0.05))); return y + h; }, 0);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 400, 8, 1, true), fillM(C.hub, 0.25)); beam.position.y = 334; spire.add(beam);
  const cliff = new THREE.PlaneGeometry(90, 95, 12, 12); const cp = cliff.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 0.3) * 1.5 + Math.cos(cp.getY(i) * 0.4) * 1.2);
  cliff.rotateY(Math.PI / 2); cliff.translate(cliffX, 0, -8); add(new THREE.LineSegments(new THREE.WireframeGeometry(cliff), lineM(C.rock, 0.12)));

  const surf = new THREE.Group(); add(surf);
  { const w = cliffX + 30, g = new THREE.PlaneGeometry(w, 110); g.rotateX(-Math.PI / 2); g.translate(w / 2 - 30, SURF, -12);
    surf.add(new THREE.Mesh(g, fillM(C.sand, 0.035))); const gh = new THREE.GridHelper(110, 22, C.sand, C.sand); gh.scale.set(w / 110, 1, 1); gh.position.set(w / 2 - 30, SURF + 0.02, -12); gh.material.transparent = true; gh.material.opacity = 0.07; gh.material.depthWrite = false; surf.add(gh);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), lineM(C.sand, 0.45)); surf.add(e); }
  // ---------- projector base, scan sweep, dust ----------
  const baseY = -47, base = new THREE.Group(); base.position.set(38, baseY, -12); add(base);
  [50, 65, 82, 100].forEach((r, i) => { const g = new THREE.RingGeometry(r, r + (i % 2 ? 0.4 : 1.2), 96, 1, 0, i % 2 ? Math.PI * 1.6 : Math.PI * 2); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, fillM(i % 2 ? C.route : C.room, 0.35 - i * 0.05)); m.userData.spin = (i % 2 ? -1 : 1) * (0.02 + i * 0.01); base.add(m); });
  const grid = new THREE.PolarGridHelper(100, 24, 10, 96, 0x134a5c, 0x0c3342); grid.material.transparent = true; grid.material.opacity = 0.5; base.add(grid);
  const floorGrid = new THREE.GridHelper(176, 88, 0x1b6f86, 0x0b2a36); floorGrid.position.set(38, -0.05, -12); floorGrid.material.transparent = true; floorGrid.material.opacity = 0.28; add(floorGrid);
  mats.forEach((x) => (x.o = x.m.opacity));
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(165, 100), fillM(C.room, 0.035)); sweep.rotation.x = -Math.PI / 2; sweep.position.set(38, 0, -12); add(sweep);
  const swE = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(165, 100)), lineM(C.room, 0.6)); sweep.add(swE);
  const NP = 700, dust = new THREE.BufferGeometry(), da = new Float32Array(NP * 3); for (let i = 0; i < NP; i++) { da[i * 3] = -31 + Math.random() * 150; da[i * 3 + 1] = -45 + Math.random() * 95; da[i * 3 + 2] = -56 + Math.random() * 75; }
  dust.setAttribute('position', new THREE.BufferAttribute(da, 3)); const dustM = new THREE.PointsMaterial({ color: C.room, size: 0.16, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }); add(new THREE.Points(dust, dustM));

  // ---------- labels (crisp HTML, clickable) and the depth ruler ----------
  const LB = Object.values(zoneObj).map((o) => { const d = document.createElement('div'); d.className = 'lb'; d.style.setProperty('--c', '#' + new THREE.Color(zcol(o.z.k === 'void' ? 'jet' : o.z.k)).getHexString()); d.innerHTML = `<b>${o.z.code}</b><span>${o.z.n}</span>`; d.onclick = (e) => { e.stopPropagation(); select(o.z.id, true); }; el.appendChild(d); return { d, o, v: new THREE.Vector3(o.cx, o.top + 0.8, o.cz) }; });
  PROPS.forEach((p) => { if (!p.v) return; const d = document.createElement('div'); d.className = 'lb mini pl'; d.style.setProperty('--c', '#' + new THREE.Color(p.c || 0xcfefff).getHexString()); d.innerHTML = `<b>${p.id}</b><span>${p.n}</span>`; el.appendChild(d); LB.push({ d, v: p.v, prop: p.z }); });
  [["EARTH'S SURFACE", new THREE.Vector3(-10, SURF + 2, -60)]].forEach(([t, v]) => { const d = document.createElement('div'); d.className = 'lb far'; d.textContent = t; el.appendChild(d); LB.push({ d, v, far: 1 }); });
  [['SEA OF DOMES', new THREE.Vector3(cliffX + 110, SURF + 14, -40)], ['THE SIGNAL', new THREE.Vector3(cliffX + 290, 150, -30)]].forEach(([t, v]) => { const d = document.createElement('div'); d.className = 'lb far'; d.textContent = t; el.appendChild(d); LB.push({ d, v, far: 1 }); });
  const RUL = [45, 30, 15, 0, -15, -30, -45].map((m) => { const d = document.createElement('div'); d.className = 'rl'; d.textContent = m === SURF ? 'SURFACE' : '−' + (SURF - m) + ' m'; el.appendChild(d); return { d, v: new THREE.Vector3(-28, m, 20) }; });
  const rulerG = new THREE.Group(); add(rulerG); const rulM = lineM(C.rock, 0.6); rulerG.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-27, SURF + 4, 20), new THREE.Vector3(-27, -46, 20)]), rulM));
  [45, 30, 15, 0, -15, -30, -45].forEach((m) => rulerG.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-27, m, 20), new THREE.Vector3(120, m, 20)]), lineM(m === SURF ? C.sand : C.rock, m === SURF ? 0.5 : m ? 0.08 : 0.25))));

  // ---------- camera rig: orbit around a target, tweened between views ----------
  const rig = { t: new THREE.Vector3(38, 0, -12), th: 0.6, ph: 0.95, r: 160, fov: 42 }, goal = { ...rig, t: rig.t.clone() };
  const VIEWS = { iso: { t: [40, 12, -12], th: 0.62, ph: 0.92, r: 190, fov: 42 }, top: { t: [38, 0, -12], th: 0, ph: 0.0008, r: 250, fov: 24 }, side: { t: [40, 2, -12], th: 0, ph: Math.PI / 2 - 0.04, r: 380, fov: 22 } };
  let view = 'iso', auto = true, tw = null;
  function setGoal(v, dur = 1400) { tw = { from: { t: rig.t.clone(), th: rig.th, ph: rig.ph, r: rig.r, fov: rig.fov }, to: v, s: performance.now(), d: dur }; }
  function goView(v) { view = v; $$('[data-v]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v))); q('.walk').classList.toggle('on', v === 'walk'); if (v !== 'walk') { WK.play = false; if (REALW) setReal(false); }
    if (v === 'walk') return beat(0); auto = v === 'iso'; const V = VIEWS[v], port = cam.aspect < 1, fk = port ? (v === 'top' ? 1.25 : Math.max(1, Math.sqrt(1.45 / cam.aspect))) : 1; setGoal({ t: new THREE.Vector3(...V.t), th: nearest(rig.th, port && v === 'top' ? Math.PI / 2 : V.th), ph: V.ph, r: V.r * fk, fov: V.fov }); }
  const nearest = (cur, t) => cur + ((((t - cur) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
  const $$ = (s) => [...el.querySelectorAll(s)];
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  function applyCam() { const sp = Math.sin(rig.ph); cam.position.set(rig.t.x + rig.r * sp * Math.sin(rig.th), rig.t.y + rig.r * Math.cos(rig.ph), rig.t.z + rig.r * sp * Math.cos(rig.th)); cam.up.set(0, 1, 0); cam.lookAt(rig.t); if (cam.fov !== rig.fov) { cam.fov = rig.fov; cam.updateProjectionMatrix(); } }

  // ---------- walkthrough ----------
  const WK = { i: 0, play: true, at: 0 }, dotsEl = q('.dots'); dotsEl.innerHTML = BEATS.map((b, i) => `<i class="${b[4] ? 'r' : ''}" data-b="${i}" title="${b[0]} ${b[1]}"></i>`).join('');
  let REALW = false; function setReal(on) { REALW = on; q('[data-real]').setAttribute('aria-pressed', String(on)); }
  function beat(i) { WK.i = (i + BEATS.length) % BEATS.length; WK.at = performance.now(); const b = BEATS[WK.i], w = q('.walk'); w.querySelector('small').textContent = `BEAT ${b[0]} / ${BEATS.length}${WK.i < 8 ? ' · JAN 15 TARGET' : ''}`; w.querySelector('h4').textContent = b[1]; w.querySelector('p').textContent = b[3]; w.classList.toggle('real', !!b[4]); setReal(!!b[4]);
    $$('.dots i').forEach((d, k) => d.classList.toggle('on', k <= WK.i)); q('[data-w="p"]').innerHTML = ic(WK.play ? 'pause' : 'play', 16); auto = false;
    let t, r = 30, ph = 1.0, th; if (b[2] === 'OUT') { t = new THREE.Vector3(cliffX + 40, SURF + 2, -8); r = 70; ph = 1.35; th = Math.PI / 2 + 0.35; }
    else { const o = zoneObj[b[2]]; t = new THREE.Vector3(o.cx, (o.base || 0) + Math.max(1, (o.top - (o.base || 0)) * 0.35), o.cz); r = b[2] === 'CH' ? 48 : b[2] === 'ATR' ? 30 : ['B10', 'B13', 'C4', 'D14'].includes(b[2]) ? 26 : ['R1', 'PAS'].includes(b[2]) ? 19 : 20; ph = b[2] === 'CH' ? 1.05 : ['R1', 'PAS'].includes(b[2]) ? 0.62 : 0.9; th = b[2] === 'CH' ? 0.5 : 0.35 + WK.i * 0.18; if (b[2] === 'LIFT') ph = 0.7; }
    setGoal({ t, th: nearest(rig.th, th), ph, r, fov: 46 }, 1800); select(b[2] === 'OUT' ? null : b[2], false); }

  // ---------- picking, info card, hover ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let SEL = null, HOV = null;
  function select(id, fly) { SEL = id; if (id && STORY.some((x) => x.z === id)) paintStory(id); const card = q('.card'); LB.forEach((l) => l.d.classList.toggle('hot', !!l.o && l.o.z.id === id)); if (!id) { card.classList.remove('on'); return; }
    const o = zoneObj[id], hx = '#' + new THREE.Color(zcol(o.z.k === 'void' ? 'jet' : o.z.k)).getHexString(); card.style.setProperty('--c', hx);
    card.querySelector('small').textContent = `ZONE ${o.z.code}`; card.querySelector('h3').textContent = o.z.n; card.querySelector('p').textContent = o.z.w; card.querySelector('em').textContent = o.z.l || ''; const has = PROPS.some((p) => p.z === id), rt = card.querySelector('.rtog'); rt.hidden = !has; if (has) { rt.dataset.z = id; rt.innerHTML = OFFR.has(id) ? `${ic('eye', 15)} Show props in this room` : `${ic('eye-off', 15)} Hide props in this room`; } card.classList.add('on');
    if (fly && view !== 'walk') { auto = false; setGoal({ t: new THREE.Vector3(o.cx, Math.max(1, o.top * 0.3), o.cz), th: rig.th, ph: view === 'top' ? VIEWS.top.ph : view === 'side' ? VIEWS.side.ph : Math.min(rig.ph, 1.0), r: Math.max(26, Math.min(rig.r, view === 'iso' ? 60 : 120)), fov: rig.fov }, 900); } }
  function hitProp(e) { const b = renderer.domElement.getBoundingClientRect(); ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(propPick.filter((m) => m.parent.visible && m.parent.parent.visible), false); return h.length ? h[0].object.userData.prop : null; }
  function propInfo(p) { const a = AS[p.id]; let who;
    if (!a) who = opts.assets ? 'Not on the production tree yet' : '';
    else if (a.status === 'Not Built') who = '⛔ Not to be built';
    else if ((a.team || []).length) who = a.team.map((m) => `<span class="who">${ic('user-round', 13)}<b>${H(m.name || '')}</b>${m.status ? ' · ' + H(m.status) : ''}</span>`).join('');
    else who = (a.interest || []).length ? `Open · ${a.interest.length} asked for it` : 'Open · nobody assigned yet';
    return `<div class="pt">${a && a.thumb ? `<i style="background-image:url('${H(a.thumb)}')"></i>` : `<i class="nt">${ic('box', 26)}</i>`}<div><small>${H(p.id)}${a && a.category ? ' · ' + H(a.category.replace(' & Materials', '').replace(' & Animation', '')) : ''}</small><h5>${H(((a && a.name) || p.n).replace(/^RC-[A-Z]\d{2}\s*/, ''))}</h5>${who ? `<p>${who}</p>` : ''}<em>Rough placement · to be confirmed</em></div></div>`; }
  const H = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function tip(e, p) { const t = q('.ptip'); if (!p) { t.hidden = true; return; } t.innerHTML = propInfo(p); t.hidden = false; const W = el.clientWidth, Hh = el.clientHeight, r = t.getBoundingClientRect(), x = Math.min(W - r.width - 12, e.clientX + 16), y = Math.min(Hh - r.height - 12, e.clientY + 16); t.style.left = Math.max(12, x) + 'px'; t.style.top = Math.max(12, y) + 'px'; }
  function hit(e) { const b = renderer.domElement.getBoundingClientRect(); ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(pick, false); return h.length ? h[0].object.userData.z : null; }

  // ---------- input: orbit, pan, zoom, pinch ----------
  const cv = renderer.domElement, ptr = new Map(); let drag = null, moved = 0, pinch = 0;
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey }; moved = 0; auto = false; tw = null; if (view === 'walk') { WK.play = false; q('[data-w="p"]').textContent = '▶'; }
    if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
  cv.addEventListener('pointermove', (e) => { if (!drag) { const pp = e.pointerType === 'mouse' ? hitProp(e) : null; tip(e, pp); if (pp) { cv.style.cursor = 'help'; return; } const id = hit(e); if (id !== HOV) { HOV = id; LB.forEach((l) => l.o && l.d.classList.toggle('hot', l.o.z.id === id || l.o.z.id === SEL)); cv.style.cursor = id ? 'pointer' : ''; } return; }
    const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) rig.r = THREE.MathUtils.clamp(rig.r * pinch / d, 12, 420); pinch = d; panBy(dx / 2, dy / 2); return; }
    if (drag.pan) panBy(dx, dy); else { rig.th -= dx * 0.0055; rig.ph = THREE.MathUtils.clamp(rig.ph - dy * 0.0045, 0.0008, Math.PI / 2 - 0.02); } });
  const up = (e) => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch = 0; if (!ptr.size) { if (moved < 6) { const pp = hitProp(e); if (pp) { tip(e, pp); return; } tip(e, null); const id = hit(e); select(id, !!id); } drag = null; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  function panBy(dx, dy) { const k = rig.r * 0.0016, right = new THREE.Vector3().setFromMatrixColumn(cam.matrix, 0), fwd = new THREE.Vector3().setFromMatrixColumn(cam.matrix, 1); if (rig.ph > 0.3) { fwd.set(-Math.sin(rig.th), 0, -Math.cos(rig.th)); } rig.t.addScaledVector(right, -dx * k).addScaledVector(fwd, dy * k); }
  cv.addEventListener('wheel', (e) => { e.preventDefault(); auto = false; tw = null; rig.r = THREE.MathUtils.clamp(rig.r * Math.exp(e.deltaY * 0.0011), 12, 420); }, { passive: false });

  // ---------- UI wiring ----------
  $$('[data-v]').forEach((b) => (b.onclick = () => goView(b.dataset.v)));
  q('[data-real]').onclick = () => setReal(!REALW);
  // ---------- story pictures: side panel that follows the room you pick ----------
  let SPON = true, SPFORCE = false, SPZ = null, SPLIST = [], LBI = 0; const spn = q('.spn'), lbx = q('.lbx');
  function paintStory(z) { if (z !== undefined) SPZ = STORY.some((x) => x.z === z) ? z : null; SPLIST = SPZ ? STORY.filter((x) => x.z === SPZ) : STORY;
    q('.spt').textContent = SPZ ? (zoneObj[SPZ]?.z.n || 'This room') : 'All rooms · in story order'; q('.spall').hidden = !SPZ;
    q('.spl').innerHTML = SPLIST.map((x, i) => `<button type="button" class="spc" data-i="${i}"><img src="${x.s}" alt="" loading="lazy"><span><b>${x.c} · ${H(x.t)}</b><em>${H(x.d)}</em></span></button>`).join('');
    spn.hidden = !SPON || (!SPZ && !SPFORCE); q('[data-story]').setAttribute('aria-pressed', String(SPON && !spn.hidden)); }
  function lb(i) { LBI = (i + SPLIST.length) % SPLIST.length; const x = SPLIST[LBI]; lbx.querySelector('img').src = x.f; lbx.querySelector('figcaption').innerHTML = `<b>${x.c} · ${H(x.t)}</b> ${H(x.d)} <span>${LBI + 1} / ${SPLIST.length}</span>`; lbx.hidden = false; }
  q('[data-story]').onclick = () => { if (spn.hidden) { SPON = true; SPFORCE = true; } else { SPON = false; } paintStory(); };
  q('.spx').onclick = () => { SPON = false; paintStory(); };
  q('.spall').onclick = () => { SPFORCE = true; paintStory(null); };
  q('.spl').addEventListener('click', (e) => { const b = e.target.closest('.spc'); if (b) lb(+b.dataset.i); });
  q('.lbc').onclick = () => { lbx.hidden = true; }; q('.lbp').onclick = () => lb(LBI - 1); q('.lbn').onclick = () => lb(LBI + 1); lbx.addEventListener('click', (e) => { if (e.target === lbx) lbx.hidden = true; });
  q('.card button').onclick = () => select(null);
  const paintProps = () => { PROPS.forEach((p) => { if (p.g) p.g.visible = PROPSON && !OFFR.has(p.z); }); q('[data-props]').setAttribute('aria-pressed', String(PROPSON)); q('[data-props] .ico').outerHTML = ic(PROPSON ? 'eye' : 'eye-off', 16); };
  q('[data-props]').onclick = () => { PROPSON = !PROPSON; paintProps(); tip({}, null); };
  q('.rtog').onclick = (e) => { const z = e.currentTarget.dataset.z; if (OFFR.has(z)) OFFR.delete(z); else OFFR.add(z); if (!OFFR.has(z)) PROPSON = true; paintProps(); e.currentTarget.innerHTML = OFFR.has(z) ? `${ic('eye', 15)} Show props in this room` : `${ic('eye-off', 15)} Hide props in this room`; };
  q('.walk').addEventListener('click', (e) => { const w = e.target.closest('[data-w]'), d = e.target.closest('[data-b]'); if (d) { WK.play = false; return beat(+d.dataset.b); } if (!w) return; if (w.dataset.w === 'p') { WK.play = !WK.play; WK.at = performance.now(); w.innerHTML = ic(WK.play ? 'pause' : 'play', 16); } else { WK.play = false; beat(WK.i + +w.dataset.w); } });
  const onKey = (e) => { if (!lbx.hidden) { if (e.key === 'Escape') lbx.hidden = true; if (e.key === 'ArrowRight') lb(LBI + 1); if (e.key === 'ArrowLeft') lb(LBI - 1); return; } if (e.key === 'Escape') close(); if (view === 'walk' && e.key === 'ArrowRight') beat(WK.i + 1); if (view === 'walk' && e.key === 'ArrowLeft') beat(WK.i - 1); };
  addEventListener('keydown', onKey);
  q('.x').onclick = close;
  if (opts.admin) { const acc = q('.acc'); q('.shr').onclick = async () => { if (!acc.hidden) { acc.hidden = true; return; } acc.hidden = false; acc.innerHTML = '<p>Loading…</p>';
    const { data } = await opts.rpc('prod_lz_plan', { p_event: opts.event }); if (!data?.ok) { acc.innerHTML = '<p>Could not load the list.</p>'; return; }
    const on = new Set(data.emails || []), H = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    acc.innerHTML = `<h4>Who can see this floor plan</h4><p>You always see it. Tick people to share it for review; they get the Floor plan button on the map.</p><label class="ev"><input type="checkbox" data-all ${data.all ? 'checked' : ''}> Everyone in Level Zero</label><div class="bt"><button type="button" data-sel="1">Select all</button><button type="button" data-sel="0">Select none</button></div><div class="ls">${(data.people || []).map((p) => `<label><input type="checkbox" data-em="${H(p.email)}" ${on.has(p.email) ? 'checked' : ''}> ${H(p.name || p.email)}<small>${H(p.role)}</small></label>`).join('') || '<p>Nobody has joined yet.</p>'}</div><button type="button" class="sv">Save</button>`;
    const all = acc.querySelector('[data-all]'), boxes = [...acc.querySelectorAll('[data-em]')], sync = () => boxes.forEach((b) => { b.disabled = all.checked; }); all.onchange = sync; sync();
    acc.querySelectorAll('[data-sel]').forEach((b) => (b.onclick = () => { all.checked = false; sync(); boxes.forEach((x) => { x.checked = b.dataset.sel === '1'; }); }));
    acc.querySelector('.sv').onclick = async (e) => { e.target.disabled = true; const r = await opts.rpc('prod_lz_plan_set', { p_event: opts.event, p_all: all.checked, p_emails: boxes.filter((b) => b.checked).map((b) => b.dataset.em) }); e.target.disabled = false;
      e.target.textContent = r.data?.ok ? (r.data.all ? 'Saved · everyone can see it' : `Saved · shared with ${r.data.n}`) : (r.data?.error || 'Could not save'); setTimeout(() => { e.target.textContent = 'Save'; }, 2200); }; }; }
  function size() { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); comp.setSize(w, h); bloom.resolution.set(w / 2, h / 2); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  paintStory(null);
  const ro = new ResizeObserver(size); ro.observe(el); size(); if (cam.aspect < 1) rig.r = 155 * Math.max(1, Math.sqrt(1.45 / cam.aspect));

  // ---------- frame loop ----------
  const TMPV = new THREE.Vector3(), t0 = performance.now(), tint = new THREE.Color(), amber = new THREE.Color(0xff8a3c); let raf = 0, realMix = 0;
  function frame(now) { raf = requestAnimationFrame(frame); const t = Math.max(0, (now - t0) / 1000);
    if (tw) { const k = Math.min(1, (now - tw.s) / tw.d), e = ease(k); rig.t.lerpVectors(tw.from.t, tw.to.t, e); rig.th = tw.from.th + (tw.to.th - tw.from.th) * e; rig.ph = tw.from.ph + (tw.to.ph - tw.from.ph) * e; rig.r = tw.from.r + (tw.to.r - tw.from.r) * e; rig.fov = tw.from.fov + (tw.to.fov - tw.from.fov) * e; if (k >= 1) tw = null; }
    else if (auto) rig.th += 0.0009;
    if (view === 'walk' && WK.play && now - WK.at > 6200) beat(WK.i + 1);
    applyCam();
    // build-up: zones rise one after another
    Object.values(zoneObj).forEach((o) => { const k = THREE.MathUtils.clamp((t - 0.4 - o.G.userData.d * 0.07) / 0.8, 0, 1), e = 1 - Math.pow(1 - k, 3); o.G.scale.y = Math.max(0.001, e); o.G.visible = k > 0; });
    const hotId = SEL || HOV; pick.forEach((f) => { f.material.opacity = f.userData.z === hotId ? (rig.r < 40 ? 0.05 : 0.16) : (f.userData.z === 'CH' ? 0.035 : 0.07); });
    PLANTS.forEach((p) => { p.rotation.z = Math.sin(t * 1.3 + p.userData.sway) * 0.06; p.rotation.x = Math.cos(t * 1.1 + p.userData.sway) * 0.04; });
    PUL.forEach(({ curve, g, n }, j) => { const a = g.attributes.position.array; for (let i = 0; i < n; i++) { const u = Math.min(0.9995, ((i / n) + t * (j === 1 ? 0.06 : 0.025)) % 1), p = curve.getPoint(u, TMPV); a[i * 3] = p.x; a[i * 3 + 1] = p.y + (j === 1 ? 0 : 0.05); a[i * 3 + 2] = p.z; } g.attributes.position.needsUpdate = true; });
    base.children.forEach((m) => { if (m.userData.spin) m.rotation.y += m.userData.spin * 0.016; });
    const sw = (t % 7) / 7; sweep.position.y = SURF + 5 - sw * 95; sweep.material.opacity = 0.035 * Math.sin(sw * Math.PI); swE.material.opacity = 0.5 * Math.sin(sw * Math.PI);
    const dp2 = dust.attributes.position.array; for (let i = 1; i < dp2.length; i += 3) { dp2[i] += 0.012; if (dp2[i] > SURF + 5) dp2[i] = -45; } dust.attributes.position.needsUpdate = true;
    beam.material.opacity = 0.18 + Math.sin(t * 2) * 0.07;
    realMix += ((REALW ? 1 : 0) - realMix) * 0.06; mats.forEach(({ m, c }, i) => { tint.copy(c).lerp(amber, realMix * 0.75); m.color.copy(tint); m.opacity = (x => REALW ? (Math.sin(t * 9 + i * 1.7) > 0.93 ? x * 0.15 : x * 0.85) : x)(mats[i].o ?? 0.9); }); dustM.color.copy(tint.setHex(C.room).lerp(amber, realMix)); bloom.strength = (0.75 - realMix * 0.15) * THREE.MathUtils.clamp(rig.r / 70, 0.3, 1);
    // labels follow their zones
    const W = el.clientWidth, H = el.clientHeight, v = new THREE.Vector3(), mini = view === 'walk' || rig.r > 118, focus = view === 'walk' ? (BEATS[WK.i] || [])[2] : null;
    LB.forEach((l) => { v.copy(l.v); v.project(cam); const off = !!((l.prop && ((l.prop !== hotId && l.prop !== focus) || !PROPSON || OFFR.has(l.prop))) || v.z > 1 || (!l.far && l.o && !l.o.G.visible) || (l.far && view === 'top')); l.d.classList.toggle('off', off); if (off) return; if (!l.prop) l.d.classList.toggle('mini', mini && !l.far && !(l.o && (l.o.z.id === hotId || l.o.z.id === focus))); l.d.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px) translate(-50%,-100%)`; });
    const showR = view === 'side'; RUL.forEach((r) => { v.copy(r.v).project(cam); r.d.style.opacity = showR ? 1 : 0; r.d.style.left = ((v.x + 1) / 2 * W) + 'px'; r.d.style.top = ((1 - v.y) / 2 * H) + 'px'; }); rulerG.visible = showR; surf.visible = view !== 'top';
    comp.render();
  }
  raf = requestAnimationFrame(frame); setTimeout(() => { const b = q('.boot'); if (b) b.style.opacity = 0; setTimeout(() => b && b.remove(), 700); }, 900);

  function close() { cancelAnimationFrame(raf); removeEventListener('keydown', onKey); ro.disconnect(); el.classList.remove('on'); setTimeout(() => { renderer.dispose(); comp.dispose?.(); scene.traverse((o) => { o.geometry?.dispose?.(); }); el.remove(); LIVE = null; }, 450); }
  LIVE = { close };
}
