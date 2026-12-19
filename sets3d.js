// Reusable 3D Filipino Location Sets (sets3d.js)
// Import inside web/story.js: import * as SETS from './sets3d.js';
// Every set places its floor at y = 0.055 (above the barangay asphalt road) and encloses the camera
// so non-street narration scenes (school, hospital, indoor house, kitchen, wedding, farm) look 100% authentic.

export function makeCanvasPlane(THREE, w, h, drawFn, cw = 512) {
  const cv = document.createElement('canvas');
  cv.width = cw;
  cv.height = Math.max(64, Math.round(cw * (h / w)));
  const ctx = cv.getContext('2d');
  drawFn(ctx, cv.width, cv.height);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
}

// 1. Filipino Public School Classroom (Silid-Aralan)
export function makeClassroomSet(THREE, kit, toon, {
  title = 'CAREER DAY — BIYERNES',
  subtitle = 'Ano ang pangarap mo?',
  list = '• Doktor   • Nurse   • Engineer',
} = {}) {
  const g = new THREE.Group();
  const floor = makeCanvasPlane(THREE, 10, 8, (ctx, W, H) => {
    ctx.fillStyle = '#d9ccb6'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(130,115,92,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i <= 16; i++) {
      ctx.beginPath(); ctx.moveTo(i * W / 16, 0); ctx.lineTo(i * W / 16, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * H / 16); ctx.lineTo(W, i * H / 16); ctx.stroke();
    }
  });
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.055, -0.2); g.add(floor);

  const backWall = makeCanvasPlane(THREE, 10, 4.4, (ctx, W, H) => {
    ctx.fillStyle = '#f3ebd8'; ctx.fillRect(0, 0, W, H * 0.62);
    ctx.fillStyle = '#97b59a'; ctx.fillRect(0, H * 0.62, W, H * 0.38);
    ctx.fillStyle = '#6c5238'; ctx.fillRect(0, H * 0.61, W, 12);
  });
  backWall.position.set(0, 2.2, -1.65); g.add(backWall);

  const sideMat = toon({ color: '#ede3cc' });
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.4, 7.0), sideMat);
  leftWall.position.set(-4.2, 2.2, 0.6); g.add(leftWall);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.4, 7.0), sideMat);
  rightWall.position.set(4.2, 2.2, 0.6); g.add(rightWall);

  const boardFrame = new THREE.Mesh(kit.tbox(2.74, 1.24, 0.06, 1), kit.mat.beam());
  boardFrame.position.set(0, 1.72, -1.60); g.add(boardFrame);
  const board = makeCanvasPlane(THREE, 2.60, 1.10, (ctx, W, H) => {
    ctx.fillStyle = '#254a36'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(24, 18, W - 48, H - 36);
    ctx.fillStyle = '#f5f2e6'; ctx.textAlign = 'center';
    ctx.font = 'bold 34px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText(title, W / 2, 64);
    ctx.strokeStyle = 'rgba(255,245,200,0.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(80, 78); ctx.lineTo(W - 80, 78); ctx.stroke();
    ctx.fillStyle = '#ffe58f'; ctx.font = 'italic 26px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText(subtitle, W / 2, 124);
    ctx.fillStyle = '#e8f0e8'; ctx.font = '21px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText(list, W / 2, 170);
  });
  board.position.set(0, 1.72, -1.56); g.add(board);
  const ledge = new THREE.Mesh(kit.tbox(2.74, 0.06, 0.14, 1), kit.mat.beam());
  ledge.position.set(0, 1.10, -1.55); g.add(ledge);

  // Philippine Flag (shifted clear of chalkboard text)
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 14), kit.mat.beam());
  fBase.position.set(-1.95, 0.06, -1.35); g.add(fBase);
  const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 10), kit.mat.beam());
  fPole.position.set(-1.95, 1.16, -1.35); g.add(fPole);
  const phFlag = makeCanvasPlane(THREE, 0.62, 0.35, (ctx, W, H) => {
    ctx.fillStyle = '#0038a8'; ctx.fillRect(0, 0, W, H / 2);
    ctx.fillStyle = '#ce1126'; ctx.fillRect(0, H / 2, W, H / 2);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.42, H / 2); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fcd116'; ctx.beginPath(); ctx.arc(W * 0.15, H / 2, H * 0.16, 0, Math.PI * 2); ctx.fill();
  });
  phFlag.position.set(-1.62, 1.98, -1.34); g.add(phFlag);
  return g;
}

// 2. Filipino Public School Campus & Covered Court (Paaralan / Quadrangle)
export function makeSchoolCampusSet(THREE, kit, toon, {
  schoolName = 'MABABANG PAARALAN NG SAN ISIDRO',
} = {}) {
  const g = new THREE.Group();
  const court = makeCanvasPlane(THREE, 14, 10, (ctx, W, H) => {
    ctx.fillStyle = '#cfc8bc'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#2b558c'; ctx.lineWidth = 6; ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = 'rgba(242,193,78,0.75)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(W / 2, H * 0.65, 72, 0, Math.PI * 2); ctx.stroke();
  });
  court.rotation.x = -Math.PI / 2; court.position.set(0, 0.055, 0.2); g.add(court);

  const bldg = makeCanvasPlane(THREE, 12.5, 4.4, (ctx, W, H) => {
    ctx.fillStyle = '#f4ecd8'; ctx.fillRect(0, 0, W, H * 0.66);
    ctx.fillStyle = '#5a8ab5'; ctx.fillRect(0, H * 0.66, W, H * 0.34);
    ctx.fillStyle = '#365b80'; ctx.fillRect(0, H * 0.65, W, 6);
    ctx.fillStyle = '#2e6b46'; ctx.fillRect(0, 0, W, H * 0.16);
    ctx.fillStyle = '#1e4a30'; ctx.fillRect(0, H * 0.15, W, 5);
    ctx.fillStyle = '#1f3e6e'; ctx.fillRect(W * 0.20, H * 0.18, W * 0.60, H * 0.13);
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 3; ctx.strokeRect(W * 0.20 + 3, H * 0.18 + 3, W * 0.60 - 6, H * 0.13 - 6);
    ctx.fillStyle = '#fff9e8'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(schoolName, W / 2, H * 0.265);
    for (const wx of [0.08, 0.22, 0.36, 0.54, 0.68, 0.82]) {
      ctx.fillStyle = '#5c4028'; ctx.fillRect(W * wx, H * 0.36, W * 0.10, H * 0.24);
      ctx.fillStyle = '#a8cce0'; ctx.fillRect(W * wx + 4, H * 0.36 + 4, W * 0.10 - 8, H * 0.24 - 8);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5;
      for (let j = 1; j < 6; j++) {
        const ly = H * 0.36 + j * (H * 0.24) / 6;
        ctx.beginPath(); ctx.moveTo(W * wx + 4, ly); ctx.lineTo(W * wx + W * 0.10 - 4, ly); ctx.stroke();
      }
    }
  });
  bldg.position.set(0, 2.2, -2.35); g.add(bldg);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 3.6, 10), toon({ color: '#dce2e8', shiny: 0.7 }));
  pole.position.set(2.35, 1.8, -1.65); g.add(pole);
  const flag = makeCanvasPlane(THREE, 0.92, 0.50, (ctx, W, H) => {
    ctx.fillStyle = '#0038a8'; ctx.fillRect(0, 0, W, H / 2);
    ctx.fillStyle = '#ce1126'; ctx.fillRect(0, H / 2, W, H / 2);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.42, H / 2); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fcd116'; ctx.beginPath(); ctx.arc(W * 0.15, H / 2, H * 0.16, 0, Math.PI * 2); ctx.fill();
  });
  flag.position.set(2.82, 3.25, -1.64); g.add(flag);

  const colors = ['#e63946', '#f4a261', '#2a9d8f', '#264653', '#e9c46a', '#457b9d'];
  for (let i = 0; i < 12; i++) {
    const bx = -2.2 + i * 0.40;
    const tri = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 3), toon({ color: colors[i % colors.length] }));
    tri.rotation.z = Math.PI;
    tri.position.set(bx, 3.05 - 0.12 * Math.sin((i / 11) * Math.PI), -1.42);
    g.add(tri);
  }
  return g;
}

// 3. Filipino Hospital / ER Room (Ospital / Ward)
export function makeHospitalRoomSet(THREE, kit, toon, { roomLabel = 'EMERGENCY WARD' } = {}) {
  const g = new THREE.Group();
  const floor = makeCanvasPlane(THREE, 10, 8, (ctx, W, H) => {
    ctx.fillStyle = '#dde6eb'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(130,155,170,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i <= 14; i++) {
      ctx.beginPath(); ctx.moveTo(i * W / 14, 0); ctx.lineTo(i * W / 14, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * H / 14); ctx.lineTo(W, i * H / 14); ctx.stroke();
    }
  });
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.055, -0.2); g.add(floor);

  const backWall = makeCanvasPlane(THREE, 10, 4.4, (ctx, W, H) => {
    ctx.fillStyle = '#f2f7fa'; ctx.fillRect(0, 0, W, H * 0.64);
    ctx.fillStyle = '#a8cedb'; ctx.fillRect(0, H * 0.64, W, H * 0.36);
    ctx.fillStyle = '#2c6c8a'; ctx.fillRect(W * 0.32, H * 0.16, W * 0.36, H * 0.11);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(roomLabel, W / 2, H * 0.235);
    // Red cross symbol
    ctx.fillStyle = '#d63e3e';
    ctx.fillRect(W * 0.18 - 8, H * 0.18, 16, 44);
    ctx.fillRect(W * 0.18 - 22, H * 0.18 + 14, 44, 16);
  });
  backWall.position.set(0, 2.2, -1.65); g.add(backWall);

  // Hospital bed + IV drip pole
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.95), toon({ color: '#eef4f8' }));
  bed.position.set(-0.2, 0.52, -1.05); g.add(bed);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.44, 0.97), toon({ color: '#7cb5d1' }));
  blanket.position.set(0.12, 0.53, -1.05); g.add(blanket);
  const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 2.0, 8), toon({ color: '#c4cdd4', shiny: 0.8 }));
  ivPole.position.set(0.95, 1.05, -1.10); g.add(ivPole);
  const ivBag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.06), toon({ color: '#e6f7ff', shiny: 0.6 }));
  ivBag.position.set(0.86, 1.85, -1.10); g.add(ivBag);
  return g;
}

// 4. Filipino Home Interior / Sala / Dining Room (Loob ng Bahay)
export function makeInteriorRoomSet(THREE, kit, toon, {
  wallCol = '#f2e5cf',
  wainscotCol = '#b88f64',
  photoLabel = 'PAMILYA',
} = {}) {
  const g = new THREE.Group();
  const floor = makeCanvasPlane(THREE, 10, 8, (ctx, W, H) => {
    ctx.fillStyle = '#8c623d'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(56,36,18,0.45)'; ctx.lineWidth = 3;
    for (let i = 0; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(0, i * H / 16); ctx.lineTo(W, i * H / 16); ctx.stroke(); }
  });
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.055, -0.2); g.add(floor);

  const backWall = makeCanvasPlane(THREE, 10, 4.4, (ctx, W, H) => {
    ctx.fillStyle = wallCol; ctx.fillRect(0, 0, W, H * 0.64);
    ctx.fillStyle = wainscotCol; ctx.fillRect(0, H * 0.64, W, H * 0.36);
    ctx.fillStyle = '#5c3c22'; ctx.fillRect(0, H * 0.63, W, 10);
    // Framed family photo
    ctx.fillStyle = '#5c3c22'; ctx.fillRect(W * 0.42, H * 0.22, W * 0.16, H * 0.24);
    ctx.fillStyle = '#fff9eb'; ctx.fillRect(W * 0.43, H * 0.24, W * 0.14, H * 0.20);
    ctx.fillStyle = '#7a5a3a'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(photoLabel, W / 2, H * 0.36);
  });
  backWall.position.set(0, 2.2, -1.65); g.add(backWall);
  return g;
}

// 5. Filipino Kitchen / Bakery / Restaurant (Kusina / Panaderya)
export function makeKitchenBakerySet(THREE, kit, toon, { signText = 'KUSINA' } = {}) {
  const g = new THREE.Group();
  const floor = makeCanvasPlane(THREE, 10, 8, (ctx, W, H) => {
    const s = W / 12;
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#e6ded0' : '#c9bca8';
      ctx.fillRect(x * s, y * s, s, s);
    }
  });
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.055, -0.2); g.add(floor);

  const backWall = makeCanvasPlane(THREE, 10, 4.4, (ctx, W, H) => {
    ctx.fillStyle = '#fff5e4'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(180,155,130,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i <= 20; i++) {
      ctx.beginPath(); ctx.moveTo(i * W / 20, H * 0.4); ctx.lineTo(i * W / 20, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, H * 0.4 + i * 16); ctx.lineTo(W, H * 0.4 + i * 16); ctx.stroke();
    }
    ctx.fillStyle = '#7c4a2d'; ctx.fillRect(W * 0.34, H * 0.16, W * 0.32, H * 0.12);
    ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(signText, W / 2, H * 0.24);
  });
  backWall.position.set(0, 2.2, -1.65); g.add(backWall);

  const counter = new THREE.Mesh(kit.tbox(3.4, 0.85, 0.72, 1), toon({ color: '#d8dee3', shiny: 0.7 }));
  counter.position.set(0, 0.48, -1.15); g.add(counter);
  return g;
}

// 6. Wedding Church / Reception Venue (Simbahan / Kasal)
export function makeWeddingVenueSet(THREE, kit, toon, { coupleText = 'CONGRATULATIONS' } = {}) {
  const g = new THREE.Group();
  const floor = makeCanvasPlane(THREE, 12, 9, (ctx, W, H) => {
    ctx.fillStyle = '#efe9dc'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#b83b4a'; ctx.fillRect(W * 0.40, 0, W * 0.20, H);
    ctx.fillStyle = '#e8c468'; ctx.fillRect(W * 0.39, 0, 6, H); ctx.fillRect(W * 0.60, 0, 6, H);
  });
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.055, 0.0); g.add(floor);

  const backdrop = makeCanvasPlane(THREE, 10, 4.4, (ctx, W, H) => {
    ctx.fillStyle = '#f8f2e6'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#d9b15f'; ctx.lineWidth = 10; ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.fillStyle = '#c9a050'; ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(coupleText, W / 2, H * 0.25);
  });
  backdrop.position.set(0, 2.2, -2.0); g.add(backdrop);

  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.14, 10, 28, Math.PI), toon({ color: '#f5dce0' }));
  arch.position.set(0, 1.35, -1.65); g.add(arch);
  return g;
}

// 7. Rural Rice Farm / Bukid (Palayan)
export function makeFarmFieldSet(THREE, kit, toon) {
  const g = new THREE.Group();
  const paddy = makeCanvasPlane(THREE, 16, 12, (ctx, W, H) => {
    ctx.fillStyle = '#7ba145'; ctx.fillRect(0, 0, W, H);
    // Warm dirt pilapil path across the center
    ctx.fillStyle = '#a38256'; ctx.fillRect(0, H * 0.42, W, H * 0.18);
    ctx.strokeStyle = '#5e8030'; ctx.lineWidth = 4;
    for (let i = 0; i < 24; i++) {
      ctx.beginPath(); ctx.moveTo(0, i * H / 24); ctx.lineTo(W, i * H / 24); ctx.stroke();
    }
  });
  paddy.rotation.x = -Math.PI / 2; paddy.position.set(0, 0.055, 0.0); g.add(paddy);
  return g;
}
