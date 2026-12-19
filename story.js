// Hindi Pala Ako Ang Tamang Rason — 3D Animated Tagalog Long-Form Short (8139 frames @ 30 fps)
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

// ---------- Shots (8 scenes, 100% matched to narration) ----------
export const SHOTS = [
  { id: 'sala_waiting',       a: 0,    b: 1535, light: 'eveningWarm' },
  { id: 'anniversary_excuse', a: 1536, b: 3280, light: 'duskIndoor' },
  { id: 'rainy_goodbye',      a: 3281, b: 4475, light: 'rainyNight' },
  { id: 'bedroom_scroll',     a: 4476, b: 5010, light: 'nightBlue' },
  { id: 'phone_post_reveal',  a: 5011, b: 5799, light: 'nightBlue' },
  { id: 'montage_roadtrip',   a: 5800, b: 5925, light: 'sunriseGold' },
  { id: 'montage_kitchen',    a: 5926, b: 6375, light: 'kitchenGold' },
  { id: 'quiet_realization',  a: 6376, b: 7545, light: 'nightBlue' },
  { id: 'screen_off_closure', a: 7546, b: 8138, light: 'screenOffDark' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- Lighting Presets ----------
export const LIGHTS = {
  eveningWarm: {
    az: 132, el: 44, sun: '#ffe3be', sunI: 1.85, sky: '#cfc5be', ground: '#6e5c4e', hemi: 1.05,
    fog: '#d8cfc6', fogNear: 50, fogFar: 500, skyTop: '#58627a', skyHor: '#d2c2b4',
    sunDisc: '#ffdca8', sunSize: 0, sat: 0.96, shadow: '#b8b0be', shadowExt: 16, cast: '#9a92a4',
    vig: 0.28,
  },
  duskIndoor: {
    az: 148, el: 38, sun: '#e8d0c0', sunI: 1.70, sky: '#b6c0d4', ground: '#625852', hemi: 1.02,
    fog: '#c4cad6', fogNear: 50, fogFar: 500, skyTop: '#4e5c78', skyHor: '#c4b8b8',
    sunDisc: '#f0cfa8', sunSize: 0, sat: 0.90, shadow: '#a8b0c4', shadowExt: 16, cast: '#8d95aa',
    vig: 0.30,
  },
  rainyNight: {
    az: 125, el: 18, sun: '#90aad2', sunI: 0.95, sky: '#3e4e6e', ground: '#242934', hemi: 0.68,
    fog: '#323e54', fogNear: 22, fogFar: 320, skyTop: '#141c30', skyHor: '#3a4862',
    sunDisc: '#000000', sunSize: 0, sat: 0.84, shadow: '#647296', shadowExt: 22, cast: '#424e6e',
    vig: 0.38, lightsOn: 1, night: 0.16, sunColCard: '#ffe0b0',
  },
  nightBlue: {
    az: 140, el: 35, sun: '#a8c8f2', sunI: 1.15, sky: '#506a94', ground: '#2c3648', hemi: 0.82,
    fog: '#32425e', fogNear: 40, fogFar: 420, skyTop: '#141d34', skyHor: '#344868',
    sunDisc: '#000000', sunSize: 0, sat: 0.88, shadow: '#6c80a8', shadowExt: 16, cast: '#4e6084',
    vig: 0.38, night: 0.18, sunColCard: '#cde4ff',
  },
  sunriseGold: {
    az: 192, el: 15, sun: '#ffb868', sunI: 2.35, sky: '#f6c88e', ground: '#785a42', hemi: 1.02,
    fog: '#f2c48c', fogNear: 38, fogFar: 500, skyTop: '#5672a8', skyHor: '#f8c88c',
    sunDisc: '#ffe292', sunSize: 0.006, sat: 1.08, shadow: '#d8b498', shadowExt: 24, cast: '#b08e78',
    vig: 0.34,
  },
  kitchenGold: {
    az: 125, el: 50, sun: '#fff0d4', sunI: 2.25, sky: '#f4e4cc', ground: '#947e66', hemi: 1.24,
    fog: '#f4e8d4', fogNear: 50, fogFar: 500, skyTop: '#7aa4d6', skyHor: '#f4e4c8',
    sunDisc: '#fff4d0', sunSize: 0, sat: 1.10, shadow: '#d0bea8', shadowExt: 16, cast: '#b8a692',
    vig: 0.24,
  },
  screenOffDark: {
    az: 145, el: 28, sun: '#8aa4cc', sunI: 0.85, sky: '#3c4e70', ground: '#222836', hemi: 0.68,
    fog: '#263248', fogNear: 36, fogFar: 400, skyTop: '#10182b', skyHor: '#283650',
    sunDisc: '#000000', sunSize: 0, sat: 0.80, shadow: '#58688c', shadowExt: 16, cast: '#3d4b6b',
    vig: 0.46, night: 0.22, sunColCard: '#b8d0f0',
  },
};
export const lightFor = (S) => LIGHTS[S.light] || LIGHTS.eveningWarm;

// ---------- Walk Configuration ----------
const WALK_GOODBYE = { f0: 4230, f1: 4470, from: [-3.1, 0, -2.5], to: [0.8, 0, -1.2], run: false, s: 0.96, stride: 0.38 };

// ---------- Custom 3D Bedroom Set (Mara's Dark Bedroom) ----------
function makeBedroomSet(THREE, kit, toon) {
  const g = new THREE.Group();
  // Dark wood floor at y = 0.055 (completely covers barangay asphalt road!)
  const floor = SETS.makeCanvasPlane(THREE, 10, 8, (ctx, W, H) => {
    ctx.fillStyle = '#4e3c30'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(30,22,16,0.5)'; ctx.lineWidth = 3;
    for (let i = 0; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(0, i * H / 16); ctx.lineTo(W, i * H / 16); ctx.stroke(); }
  });
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.055, -0.2); g.add(floor);

  // Cozy dark slate-blue bedroom back wall with night window
  const backWall = SETS.makeCanvasPlane(THREE, 10, 4.4, (ctx, W, H) => {
    ctx.fillStyle = '#33425c'; ctx.fillRect(0, 0, W, H * 0.68);
    ctx.fillStyle = '#253146'; ctx.fillRect(0, H * 0.68, W, H * 0.32);
    ctx.fillStyle = '#1b2435'; ctx.fillRect(0, H * 0.67, W, 10);
    // Night window on left
    ctx.fillStyle = '#1a2234'; ctx.fillRect(W * 0.14, H * 0.16, W * 0.20, H * 0.34);
    ctx.fillStyle = '#111b2e'; ctx.fillRect(W * 0.15, H * 0.18, W * 0.18, H * 0.30);
    // Subtle moon & stars
    ctx.fillStyle = '#dce8ff';
    ctx.beginPath(); ctx.arc(W * 0.28, H * 0.26, 12, 0, Math.PI * 2); ctx.fill();
    for (const [sx, sy] of [[0.18, 0.24], [0.22, 0.32], [0.30, 0.38], [0.19, 0.40]]) {
      ctx.beginPath(); ctx.arc(W * sx, H * sy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    // Window crossbars
    ctx.strokeStyle = '#3c4a62'; ctx.lineWidth = 6;
    ctx.strokeRect(W * 0.14, H * 0.16, W * 0.20, H * 0.34);
    ctx.beginPath();
    ctx.moveTo(W * 0.24, H * 0.16); ctx.lineTo(W * 0.24, H * 0.50);
    ctx.moveTo(W * 0.14, H * 0.33); ctx.lineTo(W * 0.34, H * 0.33);
    ctx.stroke();
  });
  backWall.position.set(0, 2.2, -1.65); g.add(backWall);

  // Side walls to enclose camera
  const sideMat = toon({ color: '#2b384e' });
  const lw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.4, 7.0), sideMat); lw.position.set(-4.0, 2.2, 0.6); g.add(lw);
  const rw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.4, 7.0), sideMat); rw.position.set(4.0, 2.2, 0.6); g.add(rw);

  // Wooden bed with cozy blanket & pillow
  const headboard = new THREE.Mesh(kit.tbox(1.95, 1.05, 0.10, 1), kit.mat.beam());
  headboard.position.set(0.0, 0.62, -1.48); g.add(headboard);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.38, 1.45), toon({ color: '#c8d2e2' }));
  mattress.position.set(0.0, 0.26, -0.78); g.add(mattress);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.32, 0.92), toon({ color: '#4c668a' }));
  blanket.position.set(0.0, 0.29, -0.52); g.add(blanket);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.34), toon({ color: '#e6ecf5' }));
  pillow.position.set(-0.42, 0.52, -1.24); g.add(pillow);

  // Nightstand on right with small unlit lamp
  const stand = new THREE.Mesh(kit.tbox(0.46, 0.52, 0.42, 1), kit.mat.planks());
  stand.position.set(1.26, 0.32, -1.28); g.add(stand);
  return g;
}

// ---------- Custom 3D Props ----------
function makeWoodenTable(THREE, kit) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(kit.tbox(1.40, 0.07, 0.78, 1), kit.mat.planks());
  top.position.y = 0.75; g.add(top);
  for (const [lx, lz] of [[-0.60, -0.30], [0.60, -0.30], [-0.60, 0.30], [0.60, 0.30]]) {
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

function makeDinnerPlates(THREE, toon) {
  const g = new THREE.Group();
  for (const px of [-0.32, 0.32]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.025, 16), toon({ color: '#f2eee6', shiny: 0.6 }));
    p.position.set(px, 0.015, 0); g.add(p);
    const food = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), toon({ color: '#b8683c' }));
    food.scale.set(1.2, 0.45, 1.0); food.position.set(px, 0.038, 0); g.add(food);
  }
  return g;
}

function makeBouquet(THREE, toon) {
  const g = new THREE.Group();
  const wrap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 10), toon({ color: '#d8b48a' }));
  wrap.rotation.x = Math.PI; wrap.position.y = 0.16; g.add(wrap);
  for (const [fx, fy, fz] of [[0, 0.34, 0], [-0.08, 0.32, 0.04], [0.08, 0.32, 0.04], [0, 0.33, -0.07]]) {
    const petals = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 12), toon({ color: '#f5c236' }));
    petals.rotation.x = 0.6; petals.position.set(fx, fy, fz); g.add(petals);
    const center = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.025, 10), toon({ color: '#4a2e18' }));
    center.rotation.x = 0.6; center.position.set(fx, fy + 0.005, fz + 0.008); g.add(center);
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
    // Clean modern dark-mode social post UI
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    // Top bar
    ctx.fillStyle = '#f2f4f8'; ctx.fillRect(0, 0, W, 62);
    ctx.fillStyle = '#1d2432'; ctx.font = 'bold 24px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Social Feed', 24, 42);

    // Profile row
    ctx.fillStyle = '#3d6ea8';
    ctx.beginPath(); ctx.arc(54, 108, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('L', 54, 117);
    ctx.fillStyle = '#181e29'; ctx.font = 'bold 26px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Liam Santos', 96, 104);
    ctx.fillStyle = '#6c768a'; ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('2h ago · Public', 96, 132);

    // Long grateful Tagalog caption
    ctx.fillStyle = '#1c222e'; ctx.font = '23px system-ui, sans-serif';
    ctx.fillText('Salamat sa pagiging pahinga ko', 26, 180);
    ctx.fillText('araw-araw. Hindi ako mapapagod', 26, 212);
    ctx.fillText('mag-effort at maglaan ng oras', 26, 244);
    ctx.fillText("para sa'yo. Mahal na mahal kita!", 26, 276);

    // Bright sunny photo card inside the post (Liam smiling wide with sunflowers + new girlfriend!)
    const px = 24, py = 304, pw = W - 48, ph = 390;
    const grad = ctx.createLinearGradient(0, py, 0, py + ph);
    grad.addColorStop(0, '#ffd48a'); grad.addColorStop(1, '#f49b6c');
    ctx.fillStyle = grad; ctx.fillRect(px, py, pw, ph);

    // Simple cute cartoon couple + big sunflower bouquet inside the photo!
    // Liam (left)
    ctx.fillStyle = '#3b649c'; ctx.fillRect(px + 92, py + 215, 76, 150);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1b1e26'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(px + 130, py + 160, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e222c';
    ctx.beginPath(); ctx.arc(px + 130, py + 140, 46, Math.PI, Math.PI * 2); ctx.fill();
    // Big happy smile
    ctx.strokeStyle = '#1b1e26'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(px + 114, py + 158, 7, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + 146, py + 158, 7, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + 130, py + 172, 16, 0, Math.PI); ctx.stroke();

    // New girlfriend (right)
    ctx.fillStyle = '#e37b8e'; ctx.fillRect(px + 224, py + 225, 74, 140);
    ctx.fillStyle = '#241e22';
    ctx.beginPath(); ctx.arc(px + 260, py + 172, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1b1e26'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(px + 260, py + 170, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + 245, py + 168, 6, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + 275, py + 168, 6, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + 260, py + 182, 14, 0, Math.PI); ctx.stroke();

    // Bouquet of sunflowers between them!
    ctx.fillStyle = '#d4a66a';
    ctx.beginPath(); ctx.moveTo(px + 174, py + 245); ctx.lineTo(px + 216, py + 245); ctx.lineTo(px + 195, py + 310); ctx.closePath(); ctx.fill();
    for (const [bx, by] of [[182, 232], [206, 232], [194, 214]]) {
      ctx.fillStyle = '#ffd13b'; ctx.beginPath(); ctx.arc(px + bx, py + by, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4c2e16'; ctx.beginPath(); ctx.arc(px + bx, py + by, 8, 0, Math.PI * 2); ctx.fill();
    }

    // Photo border & reactions bar
    ctx.strokeStyle = '#e0e4ec'; ctx.lineWidth = 3; ctx.strokeRect(px, py, pw, ph);
    ctx.fillStyle = '#e03c4e'; ctx.font = 'bold 26px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('♥  248   ·   42 Comments', 28, 742);
    // Swipe dots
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
      o.visible = (id === 'sala_waiting' || id === 'anniversary_excuse');
    },
  },
  bedroomSet: {
    make: ({ THREE, kit, toon }) => makeBedroomSet(THREE, kit, toon),
    at: (o, f) => {
      const id = shotAt(f).id;
      o.visible = (id === 'bedroom_scroll' || id === 'phone_post_reveal' || id === 'quiet_realization' || id === 'screen_off_closure');
    },
  },
  kitchenSet: {
    make: ({ THREE, kit, toon }) => SETS.makeKitchenBakerySet(THREE, kit, toon, { signText: 'KUSINA' }),
    at: (o, f) => { o.visible = (shotAt(f).id === 'montage_kitchen'); },
  },
  diningTable: {
    make: ({ THREE, kit }) => makeWoodenTable(THREE, kit),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'sala_waiting');
      o.position.set(-0.35, 0.055, -0.78);
    },
  },
  maraChair: {
    make: ({ THREE, kit }) => makeWoodenChair(THREE, kit),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'sala_waiting');
      o.position.set(-0.62, 0.055, -1.16); o.rotation.y = 0.15;
    },
  },
  dinnerPlates: {
    make: ({ THREE, toon }) => makeDinnerPlates(THREE, toon),
    at: (o, f) => {
      const id = shotAt(f).id;
      if (id === 'sala_waiting') {
        o.visible = true; o.position.set(-0.35, 0.84, -0.78);
      } else if (id === 'montage_kitchen') {
        o.visible = true; o.position.set(0.0, 0.91, -0.96);
      } else {
        o.visible = false;
      }
    },
  },
  bouquetProp: {
    make: ({ THREE, toon }) => makeBouquet(THREE, toon),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'montage_roadtrip');
      o.position.set(-0.08, 0.92, -0.82);
    },
  },
  smallPhone: {
    make: ({ THREE, toon }) => makeSmallPhone(THREE, toon),
    at: (o, f) => {
      const id = shotAt(f).id;
      if (id === 'sala_waiting' || id === 'anniversary_excuse') {
        o.visible = true;
        o.position.set(0.46, 1.02, -0.52); o.rotation.set(-0.45, -0.35, 0);
        o.userData.glow.material.color.set('#c4dcff');
      } else if (id === 'bedroom_scroll' || id === 'quiet_realization') {
        o.visible = true;
        const lowerU = M.smooth(ramp(f, 7230, 7310));
        o.position.set(0.05, lerp(0.95, 0.72, lowerU), -0.15);
        o.rotation.set(-0.35, 0, 0);
        o.userData.glow.material.color.set('#c4dcff');
      } else if (id === 'screen_off_closure') {
        o.visible = true;
        o.position.set(0.08, 0.62, -0.18); o.rotation.set(-1.1, 0, 0);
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
      o.position.set(0.0, 1.24, -0.35);
      o.rotation.set(-0.04, 0, 0);
    },
  },
};

// ---------- Focus Camera (slow, continuous storytelling cues aligned to words.json) ----------
const walkGoodbyeAt = (f) => {
  const u = clamp((f - WALK_GOODBYE.f0) / (WALK_GOODBYE.f1 - WALK_GOODBYE.f0), 0, 1);
  return [lerp(WALK_GOODBYE.from[0], WALK_GOODBYE.to[0], u), 1.12, lerp(WALK_GOODBYE.from[2], WALK_GOODBYE.to[2], u)];
};

export const FOCUS = focusCam([
  // Scene 1: Sala Waiting
  { f: 0,    scene: 'sala_waiting', at: [0.0, 1.15, -0.75], size: 4.0, az: 0, el: 8 },
  { f: 582,  at: [-0.55, 1.18, -0.95], size: 2.5, az: 8, el: 7, say: 'mensahe' },
  { f: 806,  at: [-0.42, 1.05, -0.82], size: 2.3, az: 6, el: 10, say: 'hapag-kainan' },
  { f: 1210, at: [0.52, 1.32, -0.62], size: 2.3, az: -10, el: 7, say: 'Pagod' },

  // Scene 2: Anniversary Excuse
  { f: 1536, scene: 'anniversary_excuse', at: [0.0, 1.25, -0.68], size: 3.6, az: 0, el: 8 },
  { f: 1698, at: [-0.42, 1.32, -0.62], size: 2.3, az: 10, el: 7, say: 'update' },
  { f: 2129, at: [0.45, 1.28, -0.62], size: 2.3, az: -10, el: 7, say: 'cellphone' },
  { f: 2276, at: [0.45, 1.32, -0.62], size: 2.2, az: -8, el: 7, say: 'showy' },
  { f: 2811, at: [-0.42, 1.30, -0.62], size: 2.2, az: 8, el: 7, say: 'lumiit' },

  // Scene 3: Rainy Goodbye
  { f: 3281, scene: 'rainy_goodbye', at: [-2.8, 1.5, -4.2], size: 6.0, az: 10, el: 10 },
  { f: 3321, at: [-2.8, 1.5, -4.2], size: 5.8, az: 10, el: 10, say: 'maulang' },
  { f: 3918, at: [-3.1, 1.32, -2.95], size: 3.0, az: 8, el: 8, say: 'pinto' },
  { f: 4214, at: [-3.1, 1.30, -2.45], size: 2.4, az: 6, el: 7, say: 'pilitin' },
  { f: 4350, at: walkGoodbyeAt, size: 3.4, az: 10, el: 9 },
  { f: 4465, at: walkGoodbyeAt, size: 3.8, az: 12, el: 9 },

  // Scene 4: Bedroom Scroll
  { f: 4476, scene: 'bedroom_scroll', at: [0.0, 1.18, -0.65], size: 3.8, az: 0, el: 8 },
  { f: 4701, at: [0.0, 1.15, -0.45], size: 2.6, az: 4, el: 7, say: 'kama' },
  { f: 4846, at: [0.0, 1.22, -0.42], size: 2.0, az: 2, el: 6, say: 'post' },

  // Scene 5: Diegetic Social Phone Reveal
  { f: 5011, scene: 'phone_post_reveal', at: [0.0, 1.24, -0.35], size: 1.05, az: 0, el: 2 },
  { f: 5062, at: [0.0, 1.22, -0.35], size: 0.98, az: 0, el: 2, say: 'nakangiti' },
  { f: 5264, at: [0.0, 1.18, -0.35], size: 0.92, az: 0, el: 2, say: 'bulaklak' },
  { f: 5468, at: [0.0, 1.34, -0.35], size: 0.92, az: 0, el: 2, say: 'caption' },
  { f: 5739, at: [0.0, 1.24, -0.35], size: 1.02, az: 0, el: 2, say: 'ini-swipe' },

  // Scene 6a: Golden Sunrise Road Trip Montage
  { f: 5800, scene: 'montage_roadtrip', at: [0.0, 1.28, -1.0], size: 3.8, az: 10, el: 8 },
  { f: 5858, at: [0.0, 1.25, -1.0], size: 3.4, az: 8, el: 8, say: 'road' },

  // Scene 6b: Bright Kitchen Montage
  { f: 5926, scene: 'montage_kitchen', at: [0.0, 1.25, -0.75], size: 3.6, az: 0, el: 8 },
  { f: 6013, at: [0.0, 1.22, -0.75], size: 3.0, az: 4, el: 8, say: 'kusina' },
  { f: 6142, at: [0.0, 1.25, -0.75], size: 2.8, az: -4, el: 7, say: 'oras' },

  // Scene 7: Quiet Realization
  { f: 6376, scene: 'quiet_realization', at: [0.0, 1.22, -0.45], size: 2.35, az: 4, el: 6 },
  { f: 6550, at: [0.0, 1.20, -0.45], size: 2.1, az: 2, el: 6, say: 'screen' },
  { f: 6778, at: [0.0, 1.22, -0.45], size: 2.0, az: 0, el: 6, say: 'abala' },
  { f: 7171, at: [0.0, 1.24, -0.45], size: 1.95, az: 0, el: 5, say: 'Huminga' },
  { f: 7381, at: [0.0, 1.24, -0.45], size: 1.85, az: 0, el: 5, say: 'Kaya' },

  // Scene 8: Screen Off Closure
  { f: 7546, scene: 'screen_off_closure', at: [0.0, 1.22, -0.45], size: 2.2, az: 0, el: 6, say: 'Pinatay' },
  { f: 7818, at: [0.0, 1.20, -0.52], size: 3.1, az: 2, el: 7, say: 'kulang' },
  { f: 8127, at: [0.0, 1.18, -0.58], size: 3.8, az: 4, el: 8, say: 'ibigay' },
], { total: TOTAL });

export const camAt = FOCUS.cam3d;
export const dofAt = FOCUS.dof;

// ---------- Reactive 3D World State ----------
export const worldAt = (f) => {
  const id = shotAt(f).id;
  if (id === 'rainy_goodbye') {
    const doorU = M.smooth(ramp(f, 3860, 3940));
    return {
      wind: 0.9, gust: 0.3, rain: 0.78, doorOpen: doorU * 0.75, winOpen: 0.2,
      shutterOpen: 0.1, lightsOn: 1, streetLamps: 1,
      jeep: { x: -45, z: 0.6, dist: 0, engine: 0 },
    };
  }
  if (id === 'montage_roadtrip') {
    return {
      wind: 0.5, gust: 0.1, rain: 0, doorOpen: 0.2, winOpen: 0.8,
      shutterOpen: 0.8, lightsOn: 0,
      jeep: { x: 2.2, z: -2.4, dist: 0, engine: 0.3 },
    };
  }
  return {
    wind: 0.2, gust: 0, rain: 0, doorOpen: 0, winOpen: 0.5,
    shutterOpen: 0.5, lightsOn: 0,
    jeep: { x: -45, z: 0.6, dist: 0, engine: 0 },
  };
};

// ---------- Actors (3D articulated skeleton + faceTrack + Lip Sync) ----------
let tracks = null;
function getTracks(T) {
  if (tracks) return tracks;
  tracks = {
    mara: T.faceTrack([
      { f: 0,    mix: { tender: 0.4, longing: 0.3 } },
      { f: 730,  mix: { longing: 0.5, sadness: 0.3 } },
      { f: 1210, mix: { sadness: 0.45, tender: 0.35 } },
      { f: 1640, mix: { smile: 0.45, tender: 0.4 } },
      { f: 2190, mix: { sadness: 0.55, longing: 0.4 } },
      { f: 3281, mix: { sadness: 0.5, tired: 0.4, tender: 0.2 } },
      { f: 4476, mix: { neutral: 0.7, tired: 0.3 } },
      { f: 4775, mix: { surprise: 0.35, worry: 0.35 } },
      { f: 6376, mix: { longing: 0.65, sadness: 0.45, tired: 0.2 } },
      { f: 7550, mix: { tender: 0.4, longing: 0.45, relief: 0.25 } },
    ], { seed: 101 }),
    liam: T.faceTrack([
      { f: 0,    mix: { tired: 0.55, neutral: 0.45 } },
      { f: 1536, mix: { neutral: 0.7, tired: 0.3 } },
      { f: 5800, mix: { joy: 0.85, tender: 0.45 } },
      { f: 5926, mix: { joy: 0.75, tender: 0.55 } },
    ], { seed: 202 }),
    newGf: T.faceTrack([
      { f: 5800, mix: { joy: 0.85, kilig: 0.4 } },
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
    const pMara = T.pose('sit', { f, seed: 101, seatY: 0.44, yaw: 20, L: 'lap', R: 'cheek' });
    const pLiam = T.pose('stand', { f, seed: 202, yaw: -32, L: 'hang', R: 'belly' });
    out.push(makeActor('ateMika', 'mara', -0.62, 0.055, -1.12, 0.96, 101, pMara, tr.mara(f), null, T));
    out.push(makeActor('binata', 'liam', 0.55, 0.055, -0.62, 1.0, 202, pLiam, tr.liam(f), LIPS.liam?.[f], T));
    return out;
  }

  if (id === 'anniversary_excuse') {
    const maraR = f < 2190 ? 'reach' : 'cross';
    const pMara = T.pose('stand', { f, seed: 101, yaw: 24, L: 'hang', R: maraR });
    const pLiam = T.pose('stand', { f, seed: 202, yaw: -18, L: 'hang', R: 'belly' });
    out.push(makeActor('ateMika', 'mara', -0.45, 0.055, -0.62, 0.96, 101, pMara, tr.mara(f), null, T));
    out.push(makeActor('binata', 'liam', 0.48, 0.055, -0.62, 1.0, 202, pLiam, tr.liam(f), LIPS.liam?.[f], T));
    return out;
  }

  if (id === 'rainy_goodbye') {
    if (f < WALK_GOODBYE.f0) {
      const stepU = M.smooth(ramp(f, 3920, 4150));
      const pMara = T.pose('stand', { f, seed: 101, yaw: 14, L: 'cross', R: 'cross' });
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
    return out; // Pure diegetic close-up on the glowing 3D smartphone screen
  }

  if (id === 'montage_roadtrip') {
    const pLiam = T.pose('stand', { f, seed: 202, yaw: 22, L: 'hang', R: 'belly' });
    const pGf = T.pose('stand', { f, seed: 303, yaw: -22, L: 'belly', R: 'wave', wv: f * 0.15 });
    out.push(makeActor('binata', 'liam', -0.42, 0, -0.95, 1.0, 202, pLiam, tr.liam(f), null, T));
    out.push(makeActor('dalaga', 'newGf', 0.42, 0, -0.95, 0.96, 303, pGf, tr.newGf(f), null, T));
    return out;
  }

  if (id === 'montage_kitchen') {
    const pLiam = T.pose('stand', { f, seed: 202, yaw: 20, L: 'reach', R: 'reach' });
    const pGf = T.pose('stand', { f, seed: 303, yaw: -28, L: 'cheek', R: 'hang' });
    out.push(makeActor('binata', 'liam', -0.42, 0.055, -1.32, 1.0, 202, pLiam, tr.liam(f), null, T));
    out.push(makeActor('dalaga', 'newGf', 0.46, 0.055, -0.58, 0.96, 303, pGf, tr.newGf(f), null, T));
    return out;
  }

  // Scene 8: Screen Off Closure
  const pMaraEnd = T.pose('sit', { f, seed: 101, seatY: 0.45, yaw: 6, L: 'lap', R: 'lap' });
  out.push(makeActor('ateMika', 'mara', 0.0, 0.055, -0.46, 0.96, 101, pMaraEnd, tr.mara(f), null, T));
  return out;
};

export const fxAt = () => [];

// ---------- Real Recorded Sound Effects (EVENTS) ----------
export const EVENTS = [
  { f: 500,  sound: 'clock_tick', kind: 'bed', end: 960, gain: 0.45, what: 'orasan habang naghihintay sa hapag-kainan' },
  { f: 2400, sound: 'wind', kind: 'bed', end: 3280, gain: 0.07, what: 'tahimik na hangin sa dapithapon' },
  { f: 3281, sound: 'rain', kind: 'bed', end: 4475, gain: 0.55, what: 'maulang gabi ng tahimik na paalam' },
  { f: 3880, sound: 'door_wood_creaks', gain: 0.70, what: 'marahang pagbukas ng pinto' },
  ...stepFrames(WALK_GOODBYE).map((f, i) => ({ f, sound: 'footsteps', nth: i, dur: 0.28, gain: 0.50, what: 'tahimik na lakad ni Mara palayo' })),
  { f: 4476, sound: 'crickets', kind: 'bed', end: 5799, gain: 0.35, what: 'tahimik na gabi ng Sabado' },
  { f: 5735, sound: 'mouse_click', gain: 0.45, what: 'pag-swipe ng litrato sa phone' },
  { f: 5800, sound: 'chirping_birds', kind: 'bed', end: 6375, gain: 0.42, what: 'maliwanag na umaga sa road trip at kusina' },
  { f: 6376, sound: 'crickets', kind: 'bed', end: 7545, gain: 0.32, what: 'katahimikan sa madilim na kuwarto' },
  { f: 7552, sound: 'mouse_click', gain: 0.50, what: 'pagpatay ng screen ng cellphone' },
  { f: 7555, sound: 'wind', kind: 'bed', end: 8138, gain: 0.06, what: 'payapang hangin ng gabi sa pagtatapos' },
];
