// Hindi Pala Ako Ang Tamang Rason — Upgraded 3D Cinematic Edition (11 scenes, rich props, full 3D actions & lighting)
import * as SETS from './sets3d.js';
import { focusCam } from './focuscam.js';
import { stepFrames } from './events.js';
import { M, clamp, ramp, lerp } from './motion.js';
import LIPS from './lips_data.js';
import { talk } from './lips.js';

export const FPS = 30;
export const TOTAL = 8139;
export const GROUND_Y = 0;

// Warm golden vignette for the road-trip & kitchen montage
if (typeof window !== 'undefined') {
  window.FLASHBACK_RANGES = [[5800, 6375]];
}

// ---------- 11 Rich, Story-Matched Scenes ----------
export const SHOTS = [
  { id: 'sala_waiting',       a: 0,    b: 975,  light: 'eveningWarm' },
  { id: 'office_excuse',      a: 976,  b: 1535, light: 'officeLamp' },
  { id: 'anniversary_dinner', a: 1536, b: 2720, light: 'anniversaryGlow' },
  { id: 'lonely_mirror',      a: 2721, b: 3290, light: 'twilightBlue' },
  { id: 'rainy_goodbye',      a: 3291, b: 4475, light: 'rainyNight' },
  { id: 'bedroom_scroll',     a: 4476, b: 5010, light: 'nightBlue' },
  { id: 'phone_post_reveal',  a: 5011, b: 5799, light: 'nightBlue' },
  { id: 'montage_roadtrip',   a: 5800, b: 5925, light: 'sunriseGold' },
  { id: 'montage_kitchen',    a: 5926, b: 6375, light: 'kitchenGold' },
  { id: 'quiet_realization',  a: 6376, b: 7545, light: 'deepMidnightBlue' },
  { id: 'screen_off_closure', a: 7546, b: 8138, light: 'moonlightClosure' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- 10 Distinct Cinematic Lighting Moods ----------
export const LIGHTS = {
  eveningWarm: {
    az: 132, el: 40, sun: '#ffdca8', sunI: 1.90, sky: '#cbbeb4', ground: '#645244', hemi: 1.02,
    fog: '#d2c6bc', fogNear: 48, fogFar: 480, skyTop: '#4e5872', skyHor: '#cbb8a8',
    sunDisc: '#ffdca8', sunSize: 0, sat: 0.98, shadow: '#b2a6b8', shadowExt: 16, cast: '#92889c',
    vig: 0.30,
  },
  officeLamp: {
    az: 215, el: 34, sun: '#ffd294', sunI: 1.85, sky: '#6078a0', ground: '#343c4c', hemi: 0.85,
    fog: '#3d4c66', fogNear: 40, fogFar: 420, skyTop: '#162038', skyHor: '#3a4a68',
    sunDisc: '#000000', sunSize: 0, sat: 0.94, shadow: '#68789a', shadowExt: 16, cast: '#4c5c80',
    vig: 0.38, night: 0.14, sunColCard: '#ffe2b8',
  },
  anniversaryGlow: {
    az: 155, el: 32, sun: '#ffc882', sunI: 2.05, sky: '#deb896', ground: '#6e5240', hemi: 1.05,
    fog: '#d8ba9e', fogNear: 46, fogFar: 460, skyTop: '#584e74', skyHor: '#deb692',
    sunDisc: '#ffd48a', sunSize: 0, sat: 1.06, shadow: '#ba9ea8', shadowExt: 16, cast: '#9a7e8a',
    vig: 0.32,
  },
  twilightBlue: {
    az: 145, el: 28, sun: '#a8bce0', sunI: 1.35, sky: '#6c7ea4', ground: '#3a4052', hemi: 0.88,
    fog: '#5e6e8e', fogNear: 42, fogFar: 440, skyTop: '#263252', skyHor: '#687898',
    sunDisc: '#000000', sunSize: 0, sat: 0.84, shadow: '#7c8cb0', shadowExt: 16, cast: '#5e6e94',
    vig: 0.40, night: 0.14, sunColCard: '#d4e2fa',
  },
  rainyNight: {
    az: 122, el: 18, sun: '#8ea8d4', sunI: 0.95, sky: '#3a4a6a', ground: '#222732', hemi: 0.66,
    fog: '#2e3a50', fogNear: 20, fogFar: 300, skyTop: '#11182b', skyHor: '#34425c',
    sunDisc: '#000000', sunSize: 0, sat: 0.84, shadow: '#606e92', shadowExt: 22, cast: '#404c6c',
    vig: 0.40, lightsOn: 1, night: 0.16, sunColCard: '#ffe0b0',
  },
  nightBlue: {
    az: 140, el: 35, sun: '#a8c8f2', sunI: 1.20, sky: '#506a94', ground: '#2c3648', hemi: 0.84,
    fog: '#32425e', fogNear: 40, fogFar: 420, skyTop: '#141d34', skyHor: '#344868',
    sunDisc: '#000000', sunSize: 0, sat: 0.88, shadow: '#6c80a8', shadowExt: 16, cast: '#4e6084',
    vig: 0.38, night: 0.16, sunColCard: '#cde4ff',
  },
  sunriseGold: {
    az: 192, el: 14, sun: '#ffb45e', sunI: 2.40, sky: '#f8cc92', ground: '#7a5c42', hemi: 1.05,
    fog: '#f4c68e', fogNear: 38, fogFar: 520, skyTop: '#4e6ea8', skyHor: '#facb90',
    sunDisc: '#ffe496', sunSize: 0.0065, sat: 1.12, shadow: '#d8b498', shadowExt: 24, cast: '#b08e78',
    vig: 0.30,
  },
  kitchenGold: {
    az: 125, el: 50, sun: '#fff0d4', sunI: 2.30, sky: '#f4e4cc', ground: '#947e66', hemi: 1.26,
    fog: '#f4e8d4', fogNear: 50, fogFar: 500, skyTop: '#7aa4d6', skyHor: '#f4e4c8',
    sunDisc: '#fff4d0', sunSize: 0, sat: 1.12, shadow: '#d0bea8', shadowExt: 16, cast: '#b8a692',
    vig: 0.22,
  },
  deepMidnightBlue: {
    az: 148, el: 30, sun: '#98bce8', sunI: 1.10, sky: '#445e88', ground: '#242e40', hemi: 0.78,
    fog: '#283650', fogNear: 36, fogFar: 400, skyTop: '#0e1628', skyHor: '#283854',
    sunDisc: '#000000', sunSize: 0, sat: 0.84, shadow: '#60749c', shadowExt: 16, cast: '#425478',
    vig: 0.44, night: 0.18, sunColCard: '#c6e0ff',
  },
  moonlightClosure: {
    az: 110, el: 26, sun: '#b8d2f4', sunI: 1.05, sky: '#465c84', ground: '#242c3c', hemi: 0.76,
    fog: '#2a3852', fogNear: 36, fogFar: 420, skyTop: '#101a30', skyHor: '#2e4060',
    sunDisc: '#e2eeff', sunSize: 0.003, sat: 0.86, shadow: '#6478a0', shadowExt: 16, cast: '#46587c',
    vig: 0.42, night: 0.18, sunColCard: '#d0e4ff',
  },
};
export const lightFor = (S) => LIGHTS[S.light] || LIGHTS.eveningWarm;

// ---------- 4 Walk Configurations (shared between walkPath & stepFrames SFX) ----------
const WALK_MIRROR   = { f0: 2740, f1: 2920, from: [0.65, 0.055, -0.45], to: [-0.45, 0.055, -0.82], run: false, s: 0.96, stride: 0.34 };
const WALK_GOODBYE  = { f0: 4230, f1: 4470, from: [-3.1, 0, -2.45],     to: [0.9, 0, -1.15],       run: false, s: 0.96, stride: 0.38 };
const WALK_ROADTRIP = { f0: 5805, f1: 5865, from: [-1.25, 0, -0.95],    to: [-0.42, 0, -0.95],     run: false, s: 1.0,  stride: 0.40 };
const WALK_WINDOW   = { f0: 7630, f1: 7810, from: [0.0, 0.055, -0.46],  to: [-0.85, 0.055, -1.05], run: false, s: 0.96, stride: 0.34 };

// ---------- Custom 3D Location Sets ----------
// 1. Late-Night Office Set (Liam's workplace)
function makeOfficeSet(THREE, kit, toon) {
  const g = new THREE.Group();
  const floor = SETS.makeCanvasPlane(THREE, 10, 8, (ctx, W, H) => {
    ctx.fillStyle = '#5c6470'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(30,36,46,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i <= 14; i++) {
      ctx.beginPath(); ctx.moveTo(i * W / 14, 0); ctx.lineTo(i * W / 14, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * H / 14); ctx.lineTo(W, i * H / 14); ctx.stroke();
    }
  });
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.055, -0.2); g.add(floor);

  const backWall = SETS.makeCanvasPlane(THREE, 10, 4.4, (ctx, W, H) => {
    ctx.fillStyle = '#3a4659'; ctx.fillRect(0, 0, W, H);
    // Large dark office window with city skyline lights
    ctx.fillStyle = '#151e30'; ctx.fillRect(W * 0.14, H * 0.12, W * 0.72, H * 0.48);
    // City buildings silhouette + tiny warm office lights
    const bldgs = [[0.18, 0.24, 0.08], [0.27, 0.30, 0.09], [0.38, 0.20, 0.07], [0.50, 0.28, 0.10], [0.64, 0.22, 0.08], [0.74, 0.26, 0.09]];
    for (const [bx, bh, bw] of bldgs) {
      ctx.fillStyle = '#0d1422';
      ctx.fillRect(W * bx, H * (0.60 - bh), W * bw, H * bh);
      ctx.fillStyle = '#ffd98a';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
        if ((r + c) % 2 === 0) ctx.fillRect(W * bx + 6 + c * 11, H * (0.60 - bh) + 10 + r * 14, 6, 8);
      }
    }
    ctx.strokeStyle = '#526078'; ctx.lineWidth = 8;
    ctx.strokeRect(W * 0.14, H * 0.12, W * 0.72, H * 0.48);
  });
  backWall.position.set(0, 2.2, -1.65); g.add(backWall);

  const sideMat = toon({ color: '#333e50' });
  const lw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.4, 7.0), sideMat); lw.position.set(-4.0, 2.2, 0.6); g.add(lw);
  const rw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.4, 7.0), sideMat); rw.position.set(4.0, 2.2, 0.6); g.add(rw);

  // Office desk + glowing laptop + stacked folders + warm desk lamp + coffee mug
  const deskTop = new THREE.Mesh(kit.tbox(1.75, 0.07, 0.82, 1), kit.mat.planks());
  deskTop.position.set(0, 0.78, -0.78); g.add(deskTop);
  for (const lx of [-0.78, 0.78]) {
    const panel = new THREE.Mesh(kit.tbox(0.07, 0.76, 0.76, 1), kit.mat.beam());
    panel.position.set(lx, 0.40, -0.78); g.add(panel);
  }
  // Laptop
  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.25), toon({ color: '#cfd6e0', shiny: 0.8 }));
  lapBase.position.set(-0.08, 0.83, -0.78); g.add(lapBase);
  const lapLid = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.018), toon({ color: '#bcc4d0', shiny: 0.8 }));
  lapLid.position.set(-0.08, 0.94, -0.90); lapLid.rotation.x = -0.18; g.add(lapLid);
  const lapScr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.20), new THREE.MeshBasicMaterial({ color: '#c8e0ff' }));
  lapScr.position.set(-0.08, 0.94, -0.888); lapScr.rotation.x = -0.18; g.add(lapScr);
  // Folder stack
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.32), toon({ color: ['#d8b882', '#7a9ec2', '#d28678'][i] }));
    f.position.set(0.55, 0.835 + i * 0.038, -0.82); f.rotation.y = (i - 1) * 0.12; g.add(f);
  }
  // Warm desk lamp
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.03, 12), toon({ color: '#2b3240' }));
  lBase.position.set(-0.62, 0.83, -0.92); g.add(lBase);
  const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.38, 8), toon({ color: '#8e98a8', shiny: 0.7 }));
  lStem.position.set(-0.62, 1.02, -0.92); g.add(lStem);
  const lShade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 12), toon({ color: '#e6b85c' }));
  lShade.position.set(-0.56, 1.22, -0.88); lShade.rotation.z = -0.45; g.add(lShade);
  const lBulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2be' }));
  lBulb.position.set(-0.53, 1.18, -0.86); g.add(lBulb);
  // Coffee mug
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.095, 12), toon({ color: '#e8e4dc', shiny: 0.6 }));
  mug.position.set(0.28, 0.87, -0.64); g.add(mug);
  return g;
}

// 2. Upgraded Mara's Dark Bedroom Set (bed, moonlit window, nightstand, lamp, wall mirror)
function makeBedroomSet(THREE, kit, toon) {
  const g = new THREE.Group();
  const floor = SETS.makeCanvasPlane(THREE, 10, 8, (ctx, W, H) => {
    ctx.fillStyle = '#4e3c30'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(30,22,16,0.5)'; ctx.lineWidth = 3;
    for (let i = 0; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(0, i * H / 16); ctx.lineTo(W, i * H / 16); ctx.stroke(); }
  });
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.055, -0.2); g.add(floor);

  const backWall = SETS.makeCanvasPlane(THREE, 10, 4.4, (ctx, W, H) => {
    ctx.fillStyle = '#33425c'; ctx.fillRect(0, 0, W, H * 0.68);
    ctx.fillStyle = '#253146'; ctx.fillRect(0, H * 0.68, W, H * 0.32);
    ctx.fillStyle = '#1b2435'; ctx.fillRect(0, H * 0.67, W, 10);
    // Moonlit night window on left
    ctx.fillStyle = '#1a2234'; ctx.fillRect(W * 0.12, H * 0.15, W * 0.22, H * 0.36);
    ctx.fillStyle = '#101a2e'; ctx.fillRect(W * 0.13, H * 0.17, W * 0.20, H * 0.32);
    // Moon + soft halo + stars
    ctx.fillStyle = 'rgba(210,230,255,0.18)';
    ctx.beginPath(); ctx.arc(W * 0.27, H * 0.25, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e6f0ff';
    ctx.beginPath(); ctx.arc(W * 0.27, H * 0.25, 13, 0, Math.PI * 2); ctx.fill();
    for (const [sx, sy] of [[0.16, 0.23], [0.20, 0.33], [0.29, 0.39], [0.18, 0.42], [0.24, 0.20]]) {
      ctx.beginPath(); ctx.arc(W * sx, H * sy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#3c4a62'; ctx.lineWidth = 6;
    ctx.strokeRect(W * 0.12, H * 0.15, W * 0.22, H * 0.36);
    ctx.beginPath();
    ctx.moveTo(W * 0.23, H * 0.15); ctx.lineTo(W * 0.23, H * 0.51);
    ctx.moveTo(W * 0.12, H * 0.33); ctx.lineTo(W * 0.34, H * 0.33);
    ctx.stroke();

    // Framed wall mirror on center-left (used in lonely_mirror scene!)
    ctx.fillStyle = '#6b4c32'; ctx.fillRect(W * 0.41, H * 0.17, W * 0.14, H * 0.34);
    const mGrad = ctx.createLinearGradient(W * 0.42, H * 0.19, W * 0.54, H * 0.49);
    mGrad.addColorStop(0, '#9cb4d4'); mGrad.addColorStop(0.5, '#c6d8ee'); mGrad.addColorStop(1, '#7a92b4');
    ctx.fillStyle = mGrad; ctx.fillRect(W * 0.42, H * 0.19, W * 0.12, H * 0.30);
    // Mirror diagonal glint
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(W * 0.43, H * 0.27); ctx.lineTo(W * 0.49, H * 0.20); ctx.stroke();
  });
  backWall.position.set(0, 2.2, -1.65); g.add(backWall);

  const sideMat = toon({ color: '#2b384e' });
  const lw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.4, 7.0), sideMat); lw.position.set(-4.0, 2.2, 0.6); g.add(lw);
  const rw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.4, 7.0), sideMat); rw.position.set(4.0, 2.2, 0.6); g.add(rw);

  // Wooden bed with cozy blanket & 2 pillows
  const headboard = new THREE.Mesh(kit.tbox(1.95, 1.05, 0.10, 1), kit.mat.beam());
  headboard.position.set(0.0, 0.62, -1.48); g.add(headboard);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.38, 1.45), toon({ color: '#c8d2e2' }));
  mattress.position.set(0.0, 0.26, -0.78); g.add(mattress);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.32, 0.92), toon({ color: '#4c668a' }));
  blanket.position.set(0.0, 0.29, -0.52); g.add(blanket);
  for (const px of [-0.42, 0.38]) {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.34), toon({ color: '#e6ecf5' }));
    pillow.position.set(px, 0.52, -1.24); g.add(pillow);
  }
  // Nightstand + bedside lamp + alarm clock
  const stand = new THREE.Mesh(kit.tbox(0.46, 0.52, 0.42, 1), kit.mat.planks());
  stand.position.set(1.26, 0.32, -1.28); g.add(stand);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.16, 10), toon({ color: '#8a6c4c' }));
  lampBase.position.set(1.26, 0.66, -1.32); g.add(lampBase);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.18, 12), toon({ color: '#d8cfb8' }));
  lampShade.position.set(1.26, 0.82, -1.32); g.add(lampShade);
  return g;
}

// ---------- Rich Custom 3D Props ----------
function makeWoodenTable(THREE, kit) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(kit.tbox(1.46, 0.07, 0.82, 1), kit.mat.planks());
  top.position.y = 0.75; g.add(top);
  for (const [lx, lz] of [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]]) {
    const leg = new THREE.Mesh(kit.tbox(0.07, 0.74, 0.07, 1), kit.mat.beam());
    leg.position.set(lx, 0.37, lz); g.add(leg);
  }
  return g;
}

function makeWoodenChair(THREE, kit) {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(kit.tbox(0.46, 0.05, 0.44, 1), kit.mat.planks());
  seat.position.y = 0.44; g.add(seat);
  const back = new THREE.Mesh(kit.tbox(0.46, 0.46, 0.05, 1), kit.mat.planks());
  back.position.set(0, 0.70, -0.20); g.add(back);
  for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) {
    const leg = new THREE.Mesh(kit.tbox(0.045, 0.44, 0.045, 1), kit.mat.beam());
    leg.position.set(lx, 0.22, lz); g.add(leg);
  }
  return g;
}

function makeDinnerSpread(THREE, toon) {
  const g = new THREE.Group();
  for (const px of [-0.36, 0.36]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.025, 16), toon({ color: '#f2eee6', shiny: 0.6 }));
    p.position.set(px, 0.015, 0); g.add(p);
    const food = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), toon({ color: '#b8683c' }));
    food.scale.set(1.2, 0.45, 1.0); food.position.set(px, 0.038, 0); g.add(food);
  }
  // Center soup bowl + water glasses
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.09, 14), toon({ color: '#d87a4a', shiny: 0.5 }));
  bowl.position.set(0, 0.045, -0.10); g.add(bowl);
  for (const gx of [-0.18, 0.18]) {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.11, 10), toon({ color: '#d4e8f8', shiny: 0.8 }));
    glass.position.set(gx, 0.055, 0.16); g.add(glass);
  }
  return g;
}

function makeWallClock11PM(THREE, toon) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 20), toon({ color: '#5c4028' }));
  rim.rotation.x = Math.PI / 2; g.add(rim);
  const face = SETS.makeCanvasPlane(THREE, 0.42, 0.42, (ctx, W, H) => {
    ctx.fillStyle = '#faf4e6'; ctx.beginPath(); ctx.arc(W / 2, H / 2, W * 0.48, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#332820'; ctx.lineWidth = 6;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.cos(a) * W * 0.36, H / 2 + Math.sin(a) * H * 0.36);
      ctx.lineTo(W / 2 + Math.cos(a) * W * 0.43, H / 2 + Math.sin(a) * H * 0.43);
      ctx.stroke();
    }
    // 11:00 PM hands!
    ctx.lineCap = 'round'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2 - W * 0.14, H / 2 - H * 0.22); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2, H / 2 - H * 0.34); ctx.stroke();
  }, 256);
  face.position.z = 0.03; g.add(face);
  return g;
}

function makeAnniversaryCakeAndGift(THREE, toon) {
  const g = new THREE.Group();
  // Small celebration cake with glowing candle
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.03, 16), toon({ color: '#f4efe6', shiny: 0.6 }));
  stand.position.y = 0.015; g.add(stand);
  const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.11, 16), toon({ color: '#f5d2d8' }));
  cake.position.y = 0.085; g.add(cake);
  const icing = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 16), toon({ color: '#fff8fa' }));
  icing.position.y = 0.135; g.add(icing);
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.07, 8), toon({ color: '#ff7084' }));
  candle.position.y = 0.18; g.add(candle);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffe47a' }));
  flame.scale.set(0.8, 1.5, 0.8); flame.position.y = 0.23; g.add(flame);

  // Small wrapped anniversary gift box with ribbon beside cake
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.16), toon({ color: '#d85c6c' }));
  box.position.set(0.28, 0.06, 0.04); g.add(box);
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.125, 0.03), toon({ color: '#f5d26a' }));
  rib1.position.set(0.28, 0.06, 0.04); g.add(rib1);
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.125, 0.165), toon({ color: '#f5d26a' }));
  rib2.position.set(0.28, 0.06, 0.04); g.add(rib2);
  g.userData.flame = flame;
  return g;
}

function makeSuitcase(THREE, toon) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.14), toon({ color: '#7a523c' }));
  body.position.y = 0.13; g.add(body);
  const strap1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.265, 0.145), toon({ color: '#4c3222' }));
  strap1.position.set(-0.10, 0.13, 0); g.add(strap1);
  const strap2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.265, 0.145), toon({ color: '#4c3222' }));
  strap2.position.set(0.10, 0.13, 0); g.add(strap2);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 12, Math.PI), toon({ color: '#4c3222' }));
  handle.position.set(0, 0.26, 0); g.add(handle);
  return g;
}

function makeBouquet(THREE, toon) {
  const g = new THREE.Group();
  const wrap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 10), toon({ color: '#d8b48a' }));
  wrap.rotation.x = Math.PI; wrap.position.y = 0.18; g.add(wrap);
  const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 14), toon({ color: '#d84e5e' }));
  ribbon.rotation.x = Math.PI / 2; ribbon.position.y = 0.18; g.add(ribbon);
  for (const [fx, fy, fz] of [[0, 0.38, 0], [-0.09, 0.35, 0.05], [0.09, 0.35, 0.05], [0, 0.36, -0.08], [-0.06, 0.37, -0.05]]) {
    const petals = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 12), toon({ color: '#f7c538' }));
    petals.rotation.x = 0.55; petals.position.set(fx, fy, fz); g.add(petals);
    const center = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 10), toon({ color: '#4a2e18' }));
    center.rotation.x = 0.55; center.position.set(fx, fy + 0.006, fz + 0.008); g.add(center);
  }
  return g;
}

function makeKitchenCookware(THREE, toon) {
  const g = new THREE.Group();
  // Simmering pot
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.13, 14), toon({ color: '#c4ccd4', shiny: 0.8 }));
  pot.position.set(-0.55, 0.065, -0.06); g.add(pot);
  // Warm served plate in center
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.025, 16), toon({ color: '#f6f2ea', shiny: 0.6 }));
  plate.position.set(0.05, 0.014, 0.06); g.add(plate);
  const meal = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), toon({ color: '#c87238' }));
  meal.scale.set(1.25, 0.48, 1.0); meal.position.set(0.05, 0.04, 0.06); g.add(meal);
  // Fruit basket on right
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.10, 0.10, 12), toon({ color: '#a87c4c' }));
  basket.position.set(0.62, 0.05, -0.04); g.add(basket);
  for (const [fx, fz, col] of [[0.58, -0.02, '#e25248'], [0.66, -0.06, '#f4b838'], [0.61, -0.08, '#74b84c']]) {
    const fr = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), toon({ color: col }));
    fr.position.set(fx, 0.11, fz); g.add(fr);
  }
  return g;
}

function makeSmallPhone(THREE, toon) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.17, 0.015), toon({ color: '#1b202b', shiny: 0.7 }));
  g.add(body);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.078, 0.15), new THREE.MeshBasicMaterial({ color: '#c4dcff' }));
  glow.position.z = 0.009; g.add(glow);
  g.userData.glow = glow;
  return g;
}

// Large diegetic 3D Glowing Smartphone showing Liam's Social Media Post!
function makeSocialPhone(THREE, toon) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.84, 0.03), toon({ color: '#161922', shiny: 0.8 }));
  g.add(frame);

  const screen = SETS.makeCanvasPlane(THREE, 0.42, 0.76, (ctx, W, H) => {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f2f4f8'; ctx.fillRect(0, 0, W, 62);
    ctx.fillStyle = '#1d2432'; ctx.font = 'bold 24px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Social Feed', 24, 42);

    ctx.fillStyle = '#3d6ea8';
    ctx.beginPath(); ctx.arc(54, 108, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('L', 54, 117);
    ctx.fillStyle = '#181e29'; ctx.font = 'bold 26px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Liam Santos', 96, 104);
    ctx.fillStyle = '#6c768a'; ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('2h ago · Public', 96, 132);

    ctx.fillStyle = '#1c222e'; ctx.font = '23px system-ui, sans-serif';
    ctx.fillText('Salamat sa pagiging pahinga ko', 26, 180);
    ctx.fillText('araw-araw. Hindi ako mapapagod', 26, 212);
    ctx.fillText('mag-effort at maglaan ng oras', 26, 244);
    ctx.fillText("para sa'yo. Mahal na mahal kita!", 26, 276);

    const px = 24, py = 304, pw = W - 48, ph = 390;
    const grad = ctx.createLinearGradient(0, py, 0, py + ph);
    grad.addColorStop(0, '#ffd48a'); grad.addColorStop(1, '#f49b6c');
    ctx.fillStyle = grad; ctx.fillRect(px, py, pw, ph);

    ctx.fillStyle = '#3b649c'; ctx.fillRect(px + 92, py + 215, 76, 150);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1b1e26'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(px + 130, py + 160, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e222c';
    ctx.beginPath(); ctx.arc(px + 130, py + 140, 46, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1b1e26'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(px + 114, py + 158, 7, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + 146, py + 158, 7, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + 130, py + 172, 16, 0, Math.PI); ctx.stroke();

    ctx.fillStyle = '#e37b8e'; ctx.fillRect(px + 224, py + 225, 74, 140);
    ctx.fillStyle = '#241e22';
    ctx.beginPath(); ctx.arc(px + 260, py + 172, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1b1e26'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(px + 260, py + 170, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + 245, py + 168, 6, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + 275, py + 168, 6, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + 260, py + 182, 14, 0, Math.PI); ctx.stroke();

    ctx.fillStyle = '#d4a66a';
    ctx.beginPath(); ctx.moveTo(px + 174, py + 245); ctx.lineTo(px + 216, py + 245); ctx.lineTo(px + 195, py + 310); ctx.closePath(); ctx.fill();
    for (const [bx, by] of [[182, 232], [206, 232], [194, 214]]) {
      ctx.fillStyle = '#ffd13b'; ctx.beginPath(); ctx.arc(px + bx, py + by, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4c2e16'; ctx.beginPath(); ctx.arc(px + bx, py + by, 8, 0, Math.PI * 2); ctx.fill();
    }

    ctx.strokeStyle = '#e0e4ec'; ctx.lineWidth = 3; ctx.strokeRect(px, py, pw, ph);
    ctx.fillStyle = '#e03c4e'; ctx.font = 'bold 26px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('♥  248   ·   42 Comments', 28, 742);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === 0 ? '#2b70e4' : '#cbd2de';
      ctx.beginPath(); ctx.arc(W / 2 - 24 + i * 16, 782, 5, 0, Math.PI * 2); ctx.fill();
    }
  }, 512);
  screen.position.z = 0.017;
  g.add(screen);
  return g;
}

// ---------- 3D Sets & Story Props ----------
export const PROPS = {
  salaSet: {
    make: ({ THREE, kit, toon }) => SETS.makeInteriorRoomSet(THREE, kit, toon, {
      wallCol: '#ede3d4', wainscotCol: '#a68766', photoLabel: 'HOME',
    }),
    at: (o, f) => {
      const id = shotAt(f).id;
      o.visible = (id === 'sala_waiting' || id === 'anniversary_dinner');
    },
  },
  officeSet: {
    make: ({ THREE, kit, toon }) => makeOfficeSet(THREE, kit, toon),
    at: (o, f) => { o.visible = (shotAt(f).id === 'office_excuse'); },
  },
  bedroomSet: {
    make: ({ THREE, kit, toon }) => makeBedroomSet(THREE, kit, toon),
    at: (o, f) => {
      const id = shotAt(f).id;
      o.visible = (id === 'lonely_mirror' || id === 'bedroom_scroll' || id === 'phone_post_reveal' || id === 'quiet_realization' || id === 'screen_off_closure');
    },
  },
  kitchenSet: {
    make: ({ THREE, kit, toon }) => SETS.makeKitchenBakerySet(THREE, kit, toon, { signText: 'KUSINA' }),
    at: (o, f) => { o.visible = (shotAt(f).id === 'montage_kitchen'); },
  },
  wallClock: {
    make: ({ THREE, toon }) => makeWallClock11PM(THREE, toon),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'sala_waiting');
      o.position.set(0.88, 2.02, -1.58);
    },
  },
  diningTable: {
    make: ({ THREE, kit }) => makeWoodenTable(THREE, kit),
    at: (o, f) => {
      const id = shotAt(f).id;
      o.visible = (id === 'sala_waiting' || id === 'anniversary_dinner');
      o.position.set(id === 'anniversary_dinner' ? 0.0 : -0.22, 0.055, -0.78);
    },
  },
  maraChair: {
    make: ({ THREE, kit }) => makeWoodenChair(THREE, kit),
    at: (o, f) => {
      const id = shotAt(f).id;
      o.visible = (id === 'sala_waiting' || id === 'anniversary_dinner');
      o.position.set(id === 'anniversary_dinner' ? -0.52 : -0.58, 0.055, -1.16);
      o.rotation.y = 0.18;
    },
  },
  liamChair: {
    make: ({ THREE, kit }) => makeWoodenChair(THREE, kit),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'anniversary_dinner');
      o.position.set(0.52, 0.055, -1.16); o.rotation.y = -0.18;
    },
  },
  dinnerSpread: {
    make: ({ THREE, toon }) => makeDinnerSpread(THREE, toon),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'sala_waiting');
      o.position.set(-0.22, 0.84, -0.78);
    },
  },
  anniversaryCake: {
    make: ({ THREE, toon }) => makeAnniversaryCakeAndGift(THREE, toon),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'anniversary_dinner');
      o.position.set(-0.08, 0.84, -0.78);
      // Gentle flickering candle flame
      const flk = 0.92 + 0.14 * Math.sin(f * 0.45);
      o.userData.flame.scale.set(0.8 * flk, 1.5 * flk, 0.8 * flk);
    },
  },
  kitchenCookware: {
    make: ({ THREE, toon }) => makeKitchenCookware(THREE, toon),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'montage_kitchen');
      o.position.set(0.0, 0.91, -1.0);
    },
  },
  suitcaseProp: {
    make: ({ THREE, toon }) => makeSuitcase(THREE, toon),
    at: (o, f) => {
      const id = shotAt(f).id;
      o.visible = (id === 'rainy_goodbye');
      if (f < WALK_GOODBYE.f0) {
        const stepU = M.smooth(ramp(f, 3920, 4150));
        o.position.set(-2.72, 0.0, lerp(-2.95, -2.45, stepU));
      } else {
        const u = clamp((f - WALK_GOODBYE.f0) / (WALK_GOODBYE.f1 - WALK_GOODBYE.f0), 0, 1);
        o.position.set(lerp(WALK_GOODBYE.from[0], WALK_GOODBYE.to[0], u) + 0.22, 0.42, lerp(WALK_GOODBYE.from[2], WALK_GOODBYE.to[2], u) + 0.05);
      }
    },
  },
  bouquetProp: {
    make: ({ THREE, toon }) => makeBouquet(THREE, toon),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'montage_roadtrip');
      const u = clamp((f - WALK_ROADTRIP.f0) / (WALK_ROADTRIP.f1 - WALK_ROADTRIP.f0), 0, 1);
      o.position.set(lerp(-1.05, -0.05, u), 0.92, -0.82);
    },
  },
  smallPhone: {
    make: ({ THREE, toon }) => makeSmallPhone(THREE, toon),
    at: (o, f) => {
      const id = shotAt(f).id;
      if (id === 'sala_waiting') {
        o.visible = true; o.position.set(-0.42, 0.92, -0.86); o.rotation.set(-0.5, 0.2, 0);
        o.userData.glow.material.color.set('#c4dcff');
      } else if (id === 'anniversary_dinner') {
        o.visible = true; o.position.set(0.42, 0.96, -0.96); o.rotation.set(-0.45, -0.35, 0);
        o.userData.glow.material.color.set('#c4dcff');
      } else if (id === 'bedroom_scroll' || id === 'quiet_realization') {
        o.visible = true;
        const lowerU = M.smooth(ramp(f, 7230, 7310));
        o.position.set(0.05, lerp(0.95, 0.72, lowerU), -0.15); o.rotation.set(-0.35, 0, 0);
        o.userData.glow.material.color.set('#c4dcff');
      } else if (id === 'screen_off_closure') {
        o.visible = true; o.position.set(0.08, 0.49, -0.25); o.rotation.set(-1.45, 0, 0);
        o.userData.glow.material.color.set('#141820');
      } else {
        o.visible = false;
      }
    },
  },
  socialPhone: {
    make: ({ THREE, toon }) => makeSocialPhone(THREE, toon),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'phone_post_reveal');
      const swipeU = M.smooth(ramp(f, 5710, 5785));
      o.position.set(-swipeU * 0.08, 1.24, -0.35);
      o.rotation.set(-0.04, swipeU * 0.08, 0);
    },
  },
};

// ---------- Focus Camera (36+ smooth storytelling cues aligned to words.json) ----------
const walkGoodbyeAt = (f) => {
  const u = clamp((f - WALK_GOODBYE.f0) / (WALK_GOODBYE.f1 - WALK_GOODBYE.f0), 0, 1);
  return [lerp(WALK_GOODBYE.from[0], WALK_GOODBYE.to[0], u), 1.12, lerp(WALK_GOODBYE.from[2], WALK_GOODBYE.to[2], u)];
};
const walkWindowAt = (f) => {
  const u = clamp((f - WALK_WINDOW.f0) / (WALK_WINDOW.f1 - WALK_WINDOW.f0), 0, 1);
  return [lerp(WALK_WINDOW.from[0], WALK_WINDOW.to[0], u), 1.24, lerp(WALK_WINDOW.from[2], WALK_WINDOW.to[2], u)];
};

export const FOCUS = focusCam([
  // Scene 1: Sala Waiting (Cooling Dinner + 11 PM Clock)
  { f: 0,    scene: 'sala_waiting', at: [0.0, 1.25, -0.82], size: 4.2, az: 0, el: 8 },
  { f: 582,  at: [-0.55, 1.18, -0.95], size: 2.5, az: 8, el: 7, say: 'mensahe' },
  { f: 806,  at: [-0.35, 1.05, -0.82], size: 2.4, az: 6, el: 10, say: 'hapag-kainan' },

  // Scene 2: Liam's Late-Night Office Desk
  { f: 976,  scene: 'office_excuse', at: [0.0, 1.22, -0.85], size: 3.4, az: -6, el: 8 },
  { f: 1210, at: [-0.08, 1.28, -0.92], size: 2.2, az: -10, el: 7, say: 'Pagod' },

  // Scene 3: 2nd Anniversary Candlelit Dinner
  { f: 1536, scene: 'anniversary_dinner', at: [0.0, 1.20, -0.88], size: 3.8, az: 0, el: 8 },
  { f: 1698, at: [-0.46, 1.32, -0.98], size: 2.4, az: 10, el: 7, say: 'update' },
  { f: 2129, at: [0.46, 1.24, -0.98], size: 2.3, az: -10, el: 7, say: 'cellphone' },
  { f: 2276, at: [0.46, 1.28, -0.98], size: 2.2, az: -8, el: 7, say: 'showy' },

  // Scene 4: Lonely Twilight Mirror Room
  { f: 2721, scene: 'lonely_mirror', at: [0.0, 1.25, -0.85], size: 3.6, az: 4, el: 8 },
  { f: 2811, at: [-0.42, 1.32, -0.85], size: 2.4, az: 6, el: 7, say: 'lumiit' },

  // Scene 5: Rainy Night Goodbye
  { f: 3291, scene: 'rainy_goodbye', at: [-2.8, 1.5, -4.2], size: 5.8, az: 10, el: 10 },
  { f: 3918, at: [-3.1, 1.32, -2.95], size: 3.0, az: 8, el: 8, say: 'pinto' },
  { f: 4214, at: [-3.1, 1.30, -2.45], size: 2.4, az: 6, el: 7, say: 'pilitin' },
  { f: 4350, at: walkGoodbyeAt, size: 3.4, az: 10, el: 9 },
  { f: 4465, at: walkGoodbyeAt, size: 3.8, az: 12, el: 9 },

  // Scene 6: Bedroom Scroll
  { f: 4476, scene: 'bedroom_scroll', at: [0.0, 1.18, -0.65], size: 3.8, az: 0, el: 8 },
  { f: 4701, at: [0.0, 1.15, -0.45], size: 2.6, az: 4, el: 7, say: 'kama' },
  { f: 4846, at: [0.0, 1.22, -0.42], size: 2.0, az: 2, el: 6, say: 'post' },

  // Scene 7: Diegetic Social Phone Reveal
  { f: 5011, scene: 'phone_post_reveal', at: [0.0, 1.24, -0.35], size: 1.05, az: 0, el: 2 },
  { f: 5062, at: [0.0, 1.22, -0.35], size: 0.98, az: 0, el: 2, say: 'nakangiti' },
  { f: 5264, at: [0.0, 1.18, -0.35], size: 0.92, az: 0, el: 2, say: 'bulaklak' },
  { f: 5468, at: [0.0, 1.34, -0.35], size: 0.92, az: 0, el: 2, say: 'caption' },
  { f: 5739, at: [0.0, 1.24, -0.35], size: 1.02, az: 0, el: 2, say: 'ini-swipe' },

  // Scene 8: Golden Sunrise Road Trip Montage
  { f: 5800, scene: 'montage_roadtrip', at: [0.0, 1.28, -1.0], size: 3.8, az: 10, el: 8 },
  { f: 5858, at: [0.0, 1.25, -1.0], size: 3.4, az: 8, el: 8, say: 'road' },

  // Scene 9: Bright Kitchen Montage
  { f: 5926, scene: 'montage_kitchen', at: [0.0, 1.25, -0.75], size: 3.6, az: 0, el: 8 },
  { f: 6013, at: [0.0, 1.22, -0.75], size: 3.0, az: 4, el: 8, say: 'kusina' },
  { f: 6142, at: [0.0, 1.25, -0.75], size: 2.8, az: -4, el: 7, say: 'oras' },

  // Scene 10: Quiet Realization
  { f: 6376, scene: 'quiet_realization', at: [0.0, 1.22, -0.45], size: 2.35, az: 4, el: 6 },
  { f: 6550, at: [0.0, 1.20, -0.45], size: 2.1, az: 2, el: 6, say: 'screen' },
  { f: 6778, at: [0.0, 1.22, -0.45], size: 2.0, az: 0, el: 6, say: 'abala' },
  { f: 7171, at: [0.0, 1.24, -0.45], size: 1.95, az: 0, el: 5, say: 'Huminga' },
  { f: 7381, at: [0.0, 1.24, -0.45], size: 1.85, az: 0, el: 5, say: 'Kaya' },

  // Scene 11: Screen Off & Moonlit Window Closure
  { f: 7546, scene: 'screen_off_closure', at: [0.0, 1.22, -0.45], size: 2.2, az: 0, el: 6, say: 'Pinatay' },
  { f: 7818, at: walkWindowAt, size: 3.0, az: 4, el: 7, say: 'kulang' },
  { f: 8127, at: [-0.65, 1.32, -1.05], size: 3.8, az: 6, el: 8, say: 'ibigay' },
], { total: TOTAL });

export const camAt = FOCUS.cam3d;
export const dofAt = FOCUS.dof;

// ---------- Reactive 3D World State ----------
export const worldAt = (f) => {
  const id = shotAt(f).id;
  if (id === 'rainy_goodbye') {
    const doorU = M.smooth(ramp(f, 3860, 3940));
    return {
      wind: 1.15, gust: 0.45, rain: 0.85,
      lightning: (f === 3340 || f === 3341) ? 0.16 : 0,
      doorOpen: doorU * 0.78, winOpen: 0.2, shutterOpen: 0.1, lightsOn: 1, streetLamps: 1,
      jeep: { x: -45, z: 0.6, dist: 0, engine: 0 },
    };
  }
  if (id === 'montage_roadtrip') {
    return {
      wind: 0.55, gust: 0.12, rain: 0, doorOpen: 0.2, winOpen: 0.85,
      shutterOpen: 0.85, lightsOn: 0,
      jeep: { x: 2.2, z: -2.4, dist: 0, engine: 0.3 },
    };
  }
  return {
    wind: 0.2, gust: 0, rain: 0, doorOpen: 0, winOpen: 0.5,
    shutterOpen: 0.5, lightsOn: 0,
    jeep: { x: -45, z: 0.6, dist: 0, engine: 0 },
  };
};

// ---------- Actors (Rich 3D Skeleton Actions + faceTrack + Lip Sync) ----------
let tracks = null;
function getTracks(T) {
  if (tracks) return tracks;
  tracks = {
    mara: T.faceTrack([
      { f: 0,    mix: { tender: 0.4, longing: 0.3 } },
      { f: 730,  mix: { longing: 0.5, sadness: 0.3 } },
      { f: 1536, mix: { smile: 0.55, tender: 0.45 } },
      { f: 2190, mix: { sadness: 0.55, longing: 0.4 } },
      { f: 2721, mix: { sadness: 0.6, tired: 0.35, longing: 0.3 } },
      { f: 3291, mix: { sadness: 0.5, tired: 0.4, tender: 0.2 } },
      { f: 4476, mix: { neutral: 0.7, tired: 0.3 } },
      { f: 4775, mix: { surprise: 0.4, worry: 0.35 } },
      { f: 6376, mix: { longing: 0.65, sadness: 0.45, tired: 0.2 } },
      { f: 7550, mix: { tender: 0.45, longing: 0.4, relief: 0.3 } },
    ], { seed: 101 }),
    liam: T.faceTrack([
      { f: 0,    mix: { tired: 0.55, neutral: 0.45 } },
      { f: 976,  mix: { tired: 0.65, worry: 0.2 } },
      { f: 1536, mix: { neutral: 0.7, tired: 0.3 } },
      { f: 5800, mix: { joy: 0.85, tender: 0.45 } },
      { f: 5926, mix: { joy: 0.8, tender: 0.55 } },
    ], { seed: 202 }),
    newGf: T.faceTrack([
      { f: 5800, mix: { joy: 0.9, kilig: 0.45 } },
    ], { seed: 303 }),
  };
  return tracks;
}

function makeActor(who, key, x, y, z, s, seed, pose, fl, lipData, T, extra = {}) {
  return {
    key: `${key}-${Math.floor(pose?.f ?? 0)}`,
    fresh: true,
    x, y, z, s,
    draw: (p, ctx) => {
      const o = T.withFace({ seed, pose, ...extra, ...ctx }, fl);
      if (lipData) o.face = talk(o.face, lipData);
      T.romanFront(p, who, o);
    },
  };
}

export const actorsAt = (f, T) => {
  const tr = getTracks(T);
  const id = shotAt(f).id;
  const out = [];

  if (id === 'sala_waiting') {
    const pMara = T.pose('sit', { f, seed: 101, seatY: 0.44, yaw: 16, L: 'lap', R: f > 600 ? 'cheek' : 'belly' });
    out.push(makeActor('ateMika', 'mara', -0.58, 0.055, -1.12, 0.96, 101, pMara, tr.mara(f), null, T));
    return out;
  }

  if (id === 'office_excuse') {
    const pLiam = T.pose('bend', { f, seed: 202, amount: 0.22, yaw: -16, L: 'reach', R: f > 1200 ? 'temple' : 'reach' });
    out.push(makeActor('binata', 'liam', -0.05, 0.055, -1.25, 1.0, 202, pLiam, tr.liam(f), LIPS.liam?.[f], T, { lightDir: [-0.6, 0.7, 0.4] }));
    return out;
  }

  if (id === 'anniversary_dinner') {
    // Mara stands up excitedly hoping for a photo, then slowly sits back down disappointed!
    let pMara;
    if (f < 1640) {
      pMara = T.pose('sitDown', { u: 1 - M.smooth(ramp(f, 1550, 1630)), seatY: 0.44, yaw: 24, L: 'hang', R: 'reach' });
    } else if (f < 2285) {
      pMara = T.pose('stand', { f, seed: 101, yaw: 26, L: 'hang', R: f < 2180 ? 'reach' : 'cross' });
    } else {
      pMara = T.pose('sitDown', { u: M.smooth(ramp(f, 2290, 2380)), seatY: 0.44, yaw: 18, L: 'lap', R: 'lap' });
    }
    const pLiam = T.pose('sit', { f, seed: 202, seatY: 0.44, yaw: -22, L: 'lap', R: 'belly' });
    out.push(makeActor('ateMika', 'mara', -0.52, 0.055, -1.12, 0.96, 101, pMara, tr.mara(f), null, T));
    out.push(makeActor('binata', 'liam', 0.52, 0.055, -1.12, 1.0, 202, pLiam, tr.liam(f), LIPS.liam?.[f], T));
    return out;
  }

  if (id === 'lonely_mirror') {
    if (f <= WALK_MIRROR.f1) {
      const w = T.walkPath(f, WALK_MIRROR);
      out.push(makeActor('ateMika', 'mara', w.x, w.y, w.z, 0.96, 101, w.pose, tr.mara(f), null, T));
    } else {
      const pMara = T.pose('stand', { f, seed: 101, yaw: -14, L: 'cross', R: f > 3020 ? 'cheek' : 'cross' });
      out.push(makeActor('ateMika', 'mara', -0.45, 0.055, -0.82, 0.96, 101, pMara, tr.mara(f), null, T));
    }
    return out;
  }

  if (id === 'rainy_goodbye') {
    if (f < WALK_GOODBYE.f0) {
      const stepU = M.smooth(ramp(f, 3920, 4150));
      const pMara = T.pose('stand', { f, seed: 101, yaw: 14, L: 'cross', R: 'hang' });
      out.push(makeActor('ateMika', 'mara', -3.1, 0, lerp(-2.95, -2.45, stepU), 0.96, 101, pMara, tr.mara(f), LIPS.mara?.[f], T, { lightDir: [0.3, 0.7, 0.6] }));
    } else {
      const w = T.walkPath(f, WALK_GOODBYE);
      out.push(makeActor('ateMika', 'mara', w.x, w.y, w.z, 0.96, 101, w.pose, tr.mara(f), LIPS.mara?.[f], T, { lightDir: [0.3, 0.7, 0.6] }));
    }
    return out;
  }

  if (id === 'bedroom_scroll' || id === 'quiet_realization') {
    const lowerU = M.smooth(ramp(f, 7230, 7310));
    const pMara = T.pose('sit', { f, seed: 101, seatY: 0.45, yaw: 8, L: 'belly', R: lowerU > 0.5 ? 'lap' : 'belly' });
    out.push(makeActor('ateMika', 'mara', 0.0, 0.055, -0.46, 0.96, 101, pMara, tr.mara(f), LIPS.mara?.[f], T, { lightDir: [0.0, 0.2, 1.0] }));
    return out;
  }

  if (id === 'phone_post_reveal') {
    return out;
  }

  if (id === 'montage_roadtrip') {
    if (f <= WALK_ROADTRIP.f1) {
      const w = T.walkPath(f, WALK_ROADTRIP);
      out.push(makeActor('binata', 'liam', w.x, w.y, w.z, 1.0, 202, w.pose, tr.liam(f), null, T));
    } else {
      const pLiam = T.pose('stand', { f, seed: 202, yaw: 24, L: 'hang', R: 'reach' });
      out.push(makeActor('binata', 'liam', -0.42, 0, -0.95, 1.0, 202, pLiam, tr.liam(f), null, T));
    }
    const pGf = T.pose('stand', { f, seed: 303, yaw: -22, L: 'belly', R: 'wave', wv: f * 0.22 });
    out.push(makeActor('dalaga', 'newGf', 0.42, 0, -0.95, 0.96, 303, pGf, tr.newGf(f), null, T));
    return out;
  }

  if (id === 'montage_kitchen') {
    const pLiam = T.pose('bend', { f, seed: 202, amount: 0.16, yaw: 20, L: 'reach', R: 'reach' });
    const pGf = T.pose('stand', { f, seed: 303, yaw: -28, L: 'cheek', R: 'wave', wv: f * 0.14 });
    out.push(makeActor('binata', 'liam', -0.42, 0.055, -1.32, 1.0, 202, pLiam, tr.liam(f), null, T));
    out.push(makeActor('dalaga', 'newGf', 0.46, 0.055, -0.58, 0.96, 303, pGf, tr.newGf(f), null, T));
    return out;
  }

  // Scene 11: Screen Off -> Stand Up -> Walk Gently to Moonlit Window
  if (f < 7630) {
    const pStandUp = T.pose('sitDown', { u: 1 - M.smooth(ramp(f, 7560, 7625)), seatY: 0.45, yaw: 6, L: 'lap', R: 'lap' });
    out.push(makeActor('ateMika', 'mara', 0.0, 0.055, -0.46, 0.96, 101, pStandUp, tr.mara(f), null, T, { lightDir: [-0.6, 0.6, 0.5] }));
  } else if (f <= WALK_WINDOW.f1) {
    const w = T.walkPath(f, WALK_WINDOW);
    out.push(makeActor('ateMika', 'mara', w.x, w.y, w.z, 0.96, 101, w.pose, tr.mara(f), null, T, { lightDir: [-0.6, 0.6, 0.5] }));
  } else {
    const pWin = T.pose('lean', { f, seed: 101, dir: -1, yaw: -28, L: 'cross', R: 'cross' });
    out.push(makeActor('ateMika', 'mara', -0.85, 0.055, -1.05, 0.96, 101, pWin, tr.mara(f), null, T, { lightDir: [-0.6, 0.6, 0.5] }));
  }
  return out;
};

export const fxAt = () => [];

// ---------- Real Recorded Sound Effects (with super-soft wind gain!) ----------
export const EVENTS = [
  { f: 500,  sound: 'clock_tick', kind: 'bed', end: 960, gain: 0.45, what: 'orasan habang naghihintay sa hapag-kainan' },
  { f: 1020, sound: 'keyboard_typing', kind: 'bed', end: 1190, gain: 0.32, what: 'pagta-type ni Liam sa laptop sa opisina' },
  { f: 2400, sound: 'wind', kind: 'bed', end: 3280, gain: 0.06, what: 'mahinang hangin sa dapithapon' },
  ...stepFrames(WALK_MIRROR).map((f, i) => ({ f, sound: 'footsteps', nth: i, dur: 0.24, gain: 0.40, what: 'lakad ni Mara papunta sa salamin' })),
  { f: 3291, sound: 'rain', kind: 'bed', end: 4475, gain: 0.55, what: 'maulang gabi ng tahimik na paalam' },
  { f: 3880, sound: 'door_wood_creaks', gain: 0.70, what: 'marahang pagbukas ng pinto' },
  ...stepFrames(WALK_GOODBYE).map((f, i) => ({ f, sound: 'footsteps', nth: i, dur: 0.28, gain: 0.50, what: 'tahimik na lakad ni Mara palayo' })),
  { f: 4476, sound: 'crickets', kind: 'bed', end: 5799, gain: 0.35, what: 'tahimik na gabi ng Sabado' },
  { f: 5735, sound: 'mouse_click', gain: 0.45, what: 'pag-swipe ng litrato sa phone' },
  { f: 5800, sound: 'chirping_birds', kind: 'bed', end: 6375, gain: 0.42, what: 'maliwanag na umaga sa road trip at kusina' },
  ...stepFrames(WALK_ROADTRIP).map((f, i) => ({ f, sound: 'footsteps', nth: i, dur: 0.25, gain: 0.42, what: 'masayang lakad ni Liam may dalang bulaklak' })),
  { f: 6376, sound: 'crickets', kind: 'bed', end: 7545, gain: 0.32, what: 'katahimikan sa madilim na kuwarto' },
  { f: 7552, sound: 'mouse_click', gain: 0.50, what: 'pagpatay ng screen ng cellphone' },
  ...stepFrames(WALK_WINDOW).map((f, i) => ({ f, sound: 'footsteps', nth: i, dur: 0.24, gain: 0.38, what: 'marahang lakad ni Mara papunta sa bintana' })),
  { f: 7555, sound: 'wind', kind: 'bed', end: 8138, gain: 0.05, what: 'napakahinang hangin ng gabi sa pagtatapos' },
];
