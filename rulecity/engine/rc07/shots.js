// RC07 – In a town where gravity switches off for ten seconds every hour (English, timed to rc07/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, checkerTex } from '../kit.js';

export const TOTAL = 67.4;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });

const COLS = [0x2fa3a8, 0xe2725b, 0xf0b23a, 0x9b6bd6, 0x3fae6a, 0x4f7fd9, 0xe8503f];
const SAM = { skin: SKINS.light, shirt: 0xff7f50, pants: 0x1e824c, hair: 'cap', capColor: 0xff7f50, shoes: 0xffffff, face: 'happy' };
const P = (T, t0, text, color, y = .14, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

// ---------- helpers ----------
function parcel(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.6 * s, 1.2 * s, 1.2 * s, 0xc8955a, 0, 0, 0, .06); box(g, .3 * s, 1.24 * s, 1.24 * s, 0xe8d8a0, 0, 0, 0, .02); box(g, 1.64 * s, .2 * s, 1.24 * s, 0xe8d8a0, 0, .3 * s, 0, .02);
  return g;
}
function bike(parent) {
  const g = new THREE.Group(); parent.add(g);
  [-1.7, 1.7].forEach(x => { const w = new THREE.Mesh(new THREE.TorusGeometry(1, .14, 8, 20), M(0x222222)); w.position.set(x, 1, 0); w.castShadow = true; g.add(w); });
  const f1 = box(g, 3.2, .22, .22, 0x2f7bd8, 0, 1.6, 0, .05); const f2 = box(g, .22, 1.4, .22, 0x2f7bd8, -.6, 2.1, 0, .05);
  box(g, .9, .2, .5, 0x222222, -.6, 2.85, 0, .08); box(g, .22, 1.6, .22, 0x2f7bd8, 1.6, 2.2, 0, .05); box(g, .2, .2, 1.6, 0x222222, 1.6, 3, 0, .05);
  const basket = box(g, 1.4, .9, 1.4, 0xb5853a, 2.4, 2.6, 0, .05); return g;
}
function seagull(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.6, .7, .7, 0xffffff, 0, 0, 0, .25); box(g, .6, .6, .6, 0xffffff, .9, .3, 0, .2); box(g, .5, .16, .2, 0xffa020, 1.35, .25, 0, .05);
  box(g, .1, .12, .05, 0x111111, 1.05, .45, .3, .02); box(g, .1, .12, .05, 0x111111, 1.05, .45, -.3, .02);
  const wl = new THREE.Group(); wl.position.set(0, .2, .35); g.add(wl); box(wl, 1, .1, 2.2, 0xbfc5cc, 0, 0, 1.1, .04);
  const wr = new THREE.Group(); wr.position.set(0, .2, -.35); g.add(wr); box(wr, 1, .1, 2.2, 0xbfc5cc, 0, 0, -1.1, .04);
  g.userData.flap = t => { wl.rotation.x = Math.sin(t * 14) * .7; wr.rotation.x = -Math.sin(t * 14) * .7; };
  return g;
}
function dog(parent, col = 0xc8955a) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 2.2, 1.1, 1.1, col, 0, 1.3, 0, .25); const hd = box(g, 1.1, 1.1, 1.1, col, 1.3, 2.0, 0, .3);
  box(g, .35, .7, .2, 0x6b4a2f, 1.1, 2.5, .5, .08); box(g, .35, .7, .2, 0x6b4a2f, 1.1, 2.5, -.5, .08);
  box(g, .3, .25, .3, 0x111111, 1.9, 2.0, 0, .08); box(g, .12, .16, .05, 0x111111, 1.86, 2.3, .25, .02); box(g, .12, .16, .05, 0x111111, 1.86, 2.3, -.25, .02);
  const tail = box(g, .2, .9, .2, col, -1.2, 1.9, 0, .08); tail.rotation.z = .6;
  [[-.7, .35], [.7, .35], [-.7, -.35], [.7, -.35]].forEach(([x, z]) => box(g, .35, .8, .35, col, x, .4, z, .08));
  g.userData.tail = tail; return g;
}
function hayTruck(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 3.6, 3.6, 3.8, 0xe8503f, 4.2, 2.6, 0, .3); box(g, 1, 1.4, 3.6, M(0x9fd2ff, { roughness: .2 }), 6.0, 3.3, 0, .1);
  box(g, 8, .6, 4, 0x6b4a2f, -1.8, 1.4, 0, .1);
  const hay = new THREE.Group(); g.add(hay); for (let i = 0; i < 10; i++) box(hay, 2.2, 1.6, 1.6, 0xf2d06b, -5 + (i % 5) * 1.7, 2.4 + Math.floor(i / 5) * 1.1, -.9 + (i % 2) * 1.8, .4);
  [[-4.5, 2.1], [4, 2.1], [-4.5, -2.1], [4, -2.1]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .6, 16), M(0x1a1a1a)); w.rotation.x = Math.PI / 2; w.position.set(x, 1, z); g.add(w); });
  return g;
}
function clockTower(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(9, 34, 9), M(0xd8c3a0)); b.position.y = 17; b.castShadow = b.receiveShadow = true; g.add(b);
  [[-4.2, -4.2], [4.2, -4.2], [-4.2, 4.2], [4.2, 4.2]].forEach(([a, c]) => box(g, 1.2, 6, 1.2, 0xb59a70, a, 37, c, .1));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.5, 7, 4), M(0x2f5bd8)); roof.position.y = 43.5; roof.rotation.y = Math.PI / 4; g.add(roof);
  box(g, 10, .8, 10, 0xb59a70, 0, 34.2, 0, .1);
  const bell = new THREE.Group(); bell.position.set(0, 39.5, 0); g.add(bell);
  const bm = new THREE.Mesh(new THREE.CylinderGeometry(1, 2, 2.6, 16, 1, true), M(0xffcc33, { metalness: .6, roughness: .3, side: THREE.DoubleSide })); bm.position.y = -1.3; bell.add(bm);
  const face = canvasTex(256, 256, gg => { gg.fillStyle = '#fffaf0'; gg.beginPath(); gg.arc(128, 128, 124, 0, 7); gg.fill(); gg.lineWidth = 10; gg.strokeStyle = '#333'; gg.stroke(); gg.fillStyle = '#222'; gg.font = `700 34px ${FONT}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; gg.fillText(String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); } });
  const fm = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), new THREE.MeshStandardMaterial({ map: face })); fm.position.set(0, 28, 4.52); g.add(fm);
  const hand = (len, w, col) => { const p = new THREE.Group(); p.position.set(0, 28, 4.65); g.add(p); box(p, w, len, .12, col, 0, len / 2 - .3, 0, .03); return p; };
  const hH = hand(2.0, .38, 0x111111), mH = hand(3.0, .24, 0x333333);
  g.userData = { bell, setTime(h, m) { mH.rotation.z = -m / 60 * Math.PI * 2; hH.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; } };
  return g;
}
function fountain(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.8, 1.2, 24), M(0xcfcfcf)); rim.position.y = .6; rim.castShadow = rim.receiveShadow = true; g.add(rim);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, .2, 24), M(0x3aa0e8, { roughness: .2 })); w.position.y = 1.15; g.add(w);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.5, .7, 3, 12), M(0xcfcfcf)); col.position.y = 2.2; g.add(col);
  const drops = []; for (let i = 0; i < 16; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.35 + (i % 3) * .1, 10, 8), M(0x6fc3ff, { roughness: .1, transparent: true, opacity: .85 })); g.add(d); drops.push(d); }
  g.userData.drops = (T, fl) => drops.forEach((d, i) => { const a = i * 2.4; if (fl > 0) d.position.set(Math.cos(a) * (1 + i % 3), 2 + fl * (2 + (i * 1.7) % 6) + Math.sin(T * 2 + i) * .3, Math.sin(a) * (1 + i % 3)); else { const u = (T * .9 + i / 16) % 1; d.position.set(Math.cos(a) * u * 3, 3.8 + Math.sin(u * Math.PI) * 2 - u * 2.3, Math.sin(a) * u * 3); } });
  return g;
}
function floatPose(c, t, k = 1) {
  resetPose(c); c.armL.rotation.z = -1.2 * k - Math.sin(t * 3) * .3; c.armR.rotation.z = 1.2 * k + Math.sin(t * 3) * .3;
  c.legL.rotation.x = Math.sin(t * 2.4) * .5 * k; c.legR.rotation.x = -Math.sin(t * 2.4) * .5 * k; c.legL.rotation.z = -.25 * k; c.legR.rotation.z = .25 * k;
}
function swimPose(c, t) {
  resetPose(c); c.armL.rotation.x = -t * 7; c.armR.rotation.x = -t * 7 + Math.PI; c.legL.rotation.x = Math.sin(t * 12) * .5; c.legR.rotation.x = -Math.sin(t * 12) * .5;
}
function rideBike(c) { resetPose(c); c.legL.rotation.x = -1.2; c.legR.rotation.x = -.6; c.armL.rotation.x = c.armR.rotation.x = -1.4; c.hips.rotation.x = .3; }
// countdown, story-timed
const TK = [[26.0, 10], [36.6, 7], [40.0, 4], [46.24, 0]];
function tval(T) { for (let i = 1; i < TK.length; i++) { const [a, va] = TK[i - 1], [b, vb] = TK[i]; if (T <= b) return lerp(va, vb, clamp((T - a) / (b - a))); } return 0; }
function timerPop(T) {
  if (T < 26.0 || T > 46.24) return [];
  const n = Math.ceil(tval(T) - 1e-6); let t0 = T; while (t0 > 26.0 && Math.ceil(tval(t0 - .02) - 1e-6) === n) t0 -= .02;
  return [{ text: n >= 10 ? '0:10' : `0:0${n}`, color: n <= 3 ? '#ff4040' : '#ffffff', y: .86, t0 }];
}

// ---------- town world (plaza, tower, rooftops) ----------
function townWorld(o = {}) {
  const sh = makeShell({ shadowSize: o.shadow ?? 45, sky: 0x9fd6f7, fog: [160, 520] }); const { scene } = sh;
  ground(scene, 0xcbb894, 1200);
  patch(scene, 0, 16, 1200, 10, 0x5f6670, .02); for (let x = -400; x < 400; x += 8) patch(scene, x, 16, 3.5, .35, 0xffffff, .03);
  const blds = [];
  for (let i = 0; i < 9; i++) { if (i === 4) continue; const x = -48 + i * 12; const h = 14 + (i * 5) % 8; blds.push(building(scene, x, -12, 11, h, 11, COLS[i % 7])); if (i % 2 === 0) { box(scene, 1.6, 3, 1.6, 0x8a4a3a, x + 2.5, h + 2, -10, .1); } }
  for (let i = 0; i < 10; i++) building(scene, -60 + i * 13, 52, 12, 12 + (i * 3) % 9, 10, COLS[(i + 3) % 7]);
  const tower = clockTower(scene, 0, -26);
  const fnt = fountain(scene, 0, 2);
  [[-22, 6], [22, 6], [-40, 40], [40, 40]].forEach(([x, z]) => tree(scene, x, z, 0x3fae4a, 1));
  lamp(scene, -12, 10); lamp(scene, 12, 10); bench(scene, -9, 6, .3); bench(scene, 9, 6, -.3);
  return { sh, scene, tower, fnt };
}

// ---------- 1. Hook: floating town (0 - 3.85) ----------
S(0, 3.85, () => {
  const W = townWorld(); const { sh, scene } = W; const camera = sh.camera;
  W.tower.userData.setTime(3, 0);
  const things = []; const r = rng(3);
  for (let i = 0; i < 7; i++) { const c = randomChar(['shock', 'grin', 'happy', 'shock', 'love', 'grin', 'shock'][i]); c.g.position.set(-12 + i * 4, 0, 8 + (i % 3) * 3); scene.add(c.g); things.push({ o: c.g, c, h: 3 + r() * 6, sp: r() * 2, x: c.g.position.x }); }
  const car = vehicle(scene, 0xe8503f, 8); car.position.set(12, 0, 16); things.push({ o: car, h: 5, sp: .5, x: 12, rot: .4 });
  for (let i = 0; i < 6; i++) { const p = parcel(scene, .8); p.position.set(-8 + i * 3, 0, 4); things.push({ o: p, h: 8 + i, sp: i, x: p.position.x, rot: 1.5 }); }
  return {
    ...sh, update(T) {
      things.forEach((t, i) => { const k = easeOut(seg(T, .1 + i * .08, 2.5 + i * .08)); t.o.position.y = k * t.h + Math.sin(T * 1.5 + t.sp) * .4; if (t.rot) t.o.rotation.set(T * t.rot * .3, T * t.rot * .2, Math.sin(T + i) * .3); if (t.c) { floatPose(t.c, T + i); t.o.rotation.z = Math.sin(T + i) * .4; } });
      const k = ease(T / 3.85); look(camera, lerp(0, 3, k), lerp(6, 12, k), lerp(40, 34, k), 0, lerp(6, 9, k), 6);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, .3, 'NO GRAVITY!', '#7fd0ff', .14, true), ...P(T, 2.1, '10 SECONDS!', '#ffd23a', .25)] };
    }
  };
});

// ---------- 2. Everything is tied down (3.85 - 5.5) ----------
S(3.85, 5.5, () => {
  const W = townWorld({ shadow: 20 }); const { sh, scene } = W; const camera = sh.camera;
  const can = new THREE.Mesh(new THREE.CylinderGeometry(.8, .7, 2, 12), M(0x3fae6a)); can.position.set(-3, 1, 9); scene.add(can);
  const ropes = []; const rope = (a, b) => { const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, d.length(), 6), M(0xd9b56a)); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); scene.add(m); ropes.push(m); };
  [[-3.6, 2, 9.4], [-2.4, 2, 8.6]].forEach(p => rope(new THREE.Vector3(...p), new THREE.Vector3(p[0] + (p[0] < -3 ? -1.4 : 1.4), 0, p[2] + .8)));
  const man = randomChar('calm', { shirt: 0x9b6bd6 }); man.g.position.set(1.5, 0, 9); scene.add(man.g);
  const belt = box(man.hips, 2.2, .3, 1.2, 0x222222, 0, .3, 0, .05); rope(new THREE.Vector3(1.5, 2.2, 9.5), new THREE.Vector3(1.5, 0, 11.5)); box(scene, .8, .5, .8, 0x777777, 1.5, .25, 11.5, .05);
  const hat = box(scene, 1.4, .6, 1.4, 0x111111, 1.5, 0, 9);
  return {
    ...sh, update(T) {
      idlePose(man, T); man.armR.rotation.z = 2.2 + Math.sin(T * 8) * .3; man.setFace('calm');
      can.rotation.z = Math.sin(T * 6) * .05; hat.position.y = 5.4 + Math.sin(T * 3) * .1; hat.visible = false;
      const k = ease(seg(T, 3.85, 5.5)); look(camera, lerp(-7, -5, k), lerp(5, 5.5, k), lerp(23, 20, k), -.5, 3.2, 9);
      sh.focus(0, 0, 9);
      return { popups: P(T, 4.1, 'TIED DOWN!', '#d9b56a', .14, true) };
    }
  };
});

// ---------- 3. Cars have anchors (5.5 - 6.82) ----------
S(5.5, 6.82, () => {
  const W = townWorld({ shadow: 20 }); const { sh, scene } = W; const camera = sh.camera;
  const car = vehicle(scene, 0x4f7fd9, 8); car.position.set(0, 0, 16);
  const anc = new THREE.Group(); scene.add(anc); anc.position.set(-6.5, 0, 17.5); const am = M(0x555a60, { metalness: .5, roughness: .4 });
  box(anc, .4, 3, .4, am, 0, 1.6, 0, .05); box(anc, 2.6, .4, .4, am, 0, .4, 0, .1); box(anc, .4, .9, .4, am, -1.2, .8, 0, .05).rotation.z = -.5; box(anc, .4, .9, .4, am, 1.2, .8, 0, .05).rotation.z = .5;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.4, .1, 6, 12), am); ring.position.set(0, 3.3, 0); anc.add(ring);
  for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(.25, .07, 6, 10), am); l.position.set(-6.5 + i * .35, 3.3 - i * .05, 17.5 - i * .05); l.rotation.y = i % 2 ? Math.PI / 2 : 0; scene.add(l); }
  return {
    ...sh, update(T) {
      car.position.y = Math.abs(Math.sin(T * 3)) * .15;
      const k = ease(seg(T, 5.5, 6.82)); look(camera, lerp(-13, -11, k), lerp(5, 5.5, k), lerp(32, 30, k), -4, 2.2, 16.5);
      sh.focus(-2, 0, 16);
      return { popups: P(T, 5.65, 'ANCHORS!', '#c0c8d0', .14, true) };
    }
  };
});

// ---------- 4. Dogs wear seatbelts (6.82 - 8.35) ----------
S(6.82, 8.35, () => {
  const W = townWorld({ shadow: 15 }); const { sh, scene } = W; const camera = sh.camera;
  const d = dog(scene); d.position.set(0, 0, 9); d.rotation.y = -.4;
  const post = box(scene, .5, 3.5, .5, 0x8a5a3a, -2.5, 1.75, 9, .05);
  const strap = box(d, .3, 1.2, 1.25, 0x2f7bd8, 0, 1.3, 0, .05); const strap2 = box(d, 2.0, .3, 1.25, 0x2f7bd8, -.1, 1.55, 0, .05);
  const buckle = box(d, .4, .4, .2, 0xc0c0c0, .1, 1.6, .65, .05);
  return {
    ...sh, update(T) {
      d.userData.tail.rotation.z = .6 + Math.sin(T * 18) * .5; d.position.y = Math.abs(Math.sin(T * 8)) * .2;
      const k = ease(seg(T, 6.82, 8.35)); look(camera, lerp(3, 2, k), lerp(3.5, 3.2, k), lerp(16, 12, k), -.3, 1.8, 9);
      sh.focus(0, 0, 9);
      return { popups: P(T, 7.4, 'SEATBELT!', '#2f7bd8', .14, true) };
    }
  };
});

// ---------- 5. Homework in a cage (8.35 - 10.55) ----------
S(8.35, 10.55, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.5, hemi: 1.3, shadowSize: 15 }); const { scene, camera } = sh;
  room(scene, 30, 24, 12, 0xbfe6c8, M(0xc8a070, { roughness: .9 }));
  const board = box(scene, 12, 5, .2, 0x2a5a3a, 0, 6.5, -11.8, .05); const t = sign('HOMEWORK', 7, 1.6, '#2a5a3a', '#ffffff', { border: '#2a5a3a' }); t.position.set(0, 7.5, -11.6); scene.add(t);
  box(scene, 4, .3, 2.5, 0x8a5a3a, 0, 3, -2, .05); box(scene, 3.6, 3, 2, 0x8a5a3a, 0, 1.5, -2, .1);
  const cage = new THREE.Group(); scene.add(cage); cage.position.set(0, 3.15, -2); const bm = M(0x999999, { metalness: .6, roughness: .3 });
  for (let i = 0; i < 7; i++) { box(cage, .08, 2.4, .08, bm, -1.2 + i * .4, 1.2, .9, .02); box(cage, .08, 2.4, .08, bm, -1.2 + i * .4, 1.2, -.9, .02); }
  for (let i = 0; i < 5; i++) { box(cage, .08, 2.4, .08, bm, -1.2, 1.2, -.9 + i * .45, .02); box(cage, .08, 2.4, .08, bm, 1.2, 1.2, -.9 + i * .45, .02); }
  box(cage, 2.6, .12, 2, bm, 0, 2.4, 0, .02); const lock = box(cage, .5, .6, .3, 0xffcc33, 0, 1.2, 1.0, .08);
  const papers = []; for (let i = 0; i < 5; i++) { const p = box(cage, .9, .04, 1.1, 0xffffff, 0, .4, 0, .01); papers.push(p); }
  const teacher = makeChar({ skin: SKINS.tan, shirt: 0xe2725b, dress: 0x2f4a6a, pants: 0x2f4a6a, hair: 'bun', hairColor: 0x5a3825, glasses: true, face: 'determined' }); scene.add(teacher.g); teacher.g.position.set(3.4, 0, -1); teacher.g.rotation.y = -1.2;
  return {
    ...sh, update(T) {
      idlePose(teacher, T); teacher.armR.rotation.x = -1.4; teacher.armR.rotation.z = Math.sin(T * 10) * .2; teacher.setFace(T > 9.8 ? 'grin' : 'determined');
      papers.forEach((p, i) => { p.position.set(Math.sin(T * 2 + i) * .6, .6 + i * .32 + Math.sin(T * 3 + i * 2) * .15, Math.cos(T * 2.3 + i) * .4); p.rotation.set(Math.sin(T * 3 + i) * .6, T + i, Math.cos(T * 2 + i) * .5); });
      lock.rotation.z = T > 9.8 ? 0 : .5;
      const k = ease(seg(T, 8.35, 10.55)); look(camera, lerp(-2, -1, k), lerp(5.5, 5, k), lerp(9, 6.5, k), .5, 4.2, -2);
      sh.focus(0, 0, -2);
      return { popups: P(T, 9.8, 'LOCKED!', '#ffcc33', .14, true) };
    }
  };
});

// ---------- 6. Grandma's soup with a lid and a straw (10.55 - 13.2) ----------
S(10.55, 13.2, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.5, hemi: 1.3, shadowSize: 15 }); const { scene, camera } = sh;
  const ft = checkerTex('#ffffff', '#e8a0a0', 10); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0xfff0c8, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 6, .3, 4, 0xffffff, 0, 3, 0, .05); box(scene, .5, 3, .5, 0x8a5a3a, 0, 1.5, 0, .05);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1, .7, .8, 20), M(0x4f7fd9)); bowl.position.set(0, 3.55, .8); scene.add(bowl);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, .15, 20), M(0xc0c0c0, { metalness: .6, roughness: .3 })); lid.position.set(0, 4.0, .8); scene.add(lid);
  const straw = box(scene, .14, 2.4, .14, 0xff5fa2, .3, 5, .8, .05); straw.rotation.z = -.25;
  const gm = makeChar({ skin: SKINS.pale, shirt: 0x9b6bd6, dress: 0x9b6bd6, pants: 0x9b6bd6, hair: 'bun', hairColor: 0xdddddd, glasses: true, face: 'calm' }); scene.add(gm.g); gm.g.position.set(1.2, 0, -2.4);
  return {
    ...sh, update(T) {
      resetPose(gm); gm.armR.rotation.x = -1.2; gm.setFace(T > 12.5 ? 'grin' : 'calm'); gm.head.rotation.x = T > 12.0 ? .25 : 0; gm.g.position.z = -2.4 + (T > 12.0 ? .5 : 0);
      const k = ease(seg(T, 10.55, 13.2)); look(camera, lerp(-3, -2, k), lerp(5.5, 5, k), lerp(10, 7.5, k), .4, 4.4, 0);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 11.75, 'LID!', '#c0c0c0', .14, true, .8), ...P(T, 12.55, '+ STRAW!', '#ff5fa2', .14, true)] };
    }
  };
});

// ---------- 7. The bell rings, town floats like popcorn (13.2 - 17.9) ----------
S(13.2, 17.9, () => {
  const W = townWorld(); const { sh, scene, tower } = W; const camera = sh.camera; tower.userData.setTime(2, 0);
  const ppl = []; const r = rng(17); for (let i = 0; i < 14; i++) { const c = randomChar('happy'); c.g.position.set(-14 + (i % 7) * 4.6, 0, 6 + Math.floor(i / 7) * 5); scene.add(c.g); ppl.push({ c, t0: 15.6 + r() * 1.6, h: 4 + r() * 6 }); }
  return {
    ...sh, update(T) {
      tower.userData.bell.rotation.z = T > 14.7 ? Math.sin((T - 14.7) * 7) * .5 * Math.exp(-(T - 14.7) * .4) : 0;
      ppl.forEach((p, i) => { const u = T - p.t0; if (u < 0) { idlePose(p.c, T + i); p.c.g.position.y = 0; p.c.setFace(T > 14.8 ? 'shock' : 'happy'); p.c.g.rotation.set(0, 0, 0); } else { floatPose(p.c, T + i); p.c.g.position.y = easeOut(u / .5) * p.h * .6 + u * 1.2; p.c.g.rotation.z = Math.sin(T * 2 + i) * .5; p.c.setFace('grin'); } });
      if (T < 15.6) { const k = ease(seg(T, 13.2, 15.6)); look(camera, lerp(0, 0, k), lerp(24, 30, k), lerp(-2, -6, k), 0, lerp(30, 36, k), -26); }
      else { const k = ease(seg(T, 15.6, 17.9)); look(camera, lerp(-3, 2, k), lerp(5, 9, k), lerp(34, 30, k), 0, lerp(5, 8, k), 8); }
      sh.focus(0, 0, 4);
      return { popups: [...P(T, 14.75, 'DING DONG!', '#ffcc33', .14, true, .9), ...P(T, 16.4, 'POPCORN!', '#ffffff', .14, true)] };
    }
  };
});

// ---------- 8. Sam, the late delivery kid (17.9 - 23.5) ----------
S(17.9, 23.5, () => {
  const W = townWorld({ shadow: 25 }); const { sh, scene } = W; const camera = sh.camera;
  const bk = bike(scene); const sam = makeChar(SAM); bk.add(sam.g); sam.g.position.set(-.6, .4, 0); sam.g.rotation.y = Math.PI / 2;
  const boxes = [0, 1, 2].map(i => { const p = parcel(bk, .55); p.position.set(2.4, 3.2 + i * .62, 0); p.rotation.y = i * .4; return p; });
  return {
    ...sh, update(T) {
      rideBike(sam); const ph = T * 10; sam.legL.rotation.x = -1.2 + Math.sin(ph) * .5; sam.legR.rotation.x = -1.2 - Math.sin(ph) * .5;
      const x = -60 + (T - 17.9) * 10.5; bk.position.set(x, 0, 16);
      sam.setFace(T > 22.6 ? 'shock' : 'happy');
      if (T < 21.2) { const k = ease(seg(T, 17.9, 21.2)); look(camera, x + lerp(10, 6, k), lerp(5, 4.5, k), 16 + lerp(14, 10, k), x + 1, 3.3, 16); }
      else { look(camera, x + 4, 4.6, 16 + 9, x, 3.8, 16, .04, T); }
      sh.focus(x, 0, 16);
      const pop = []; if (T > 18.9) pop.push({ text: 'SAM', color: '#ff7f50', y: .14, t0: 18.9, big: true }); if (T > 20.3 && T < 22.6) pop.push({ text: 'DELIVERY KID', color: '#ffffff', y: .25, t0: 20.3 }); if (T > 22.6) pop.push({ text: 'LATE!', color: '#ff4040', y: .25, t0: 22.6, big: true });
      return { popups: pop, speed: .3 };
    }
  };
});

// ---------- 9. Three o'clock, the bell rings (23.5 - 25.85) ----------
S(23.5, 25.85, () => {
  const W = townWorld(); const { sh, tower } = W; const camera = sh.camera;
  return {
    ...sh, update(T) {
      const m = T < 23.9 ? 59 : 0; tower.userData.setTime(m === 59 ? 2 : 3, m);
      tower.userData.bell.rotation.z = T > 24.95 ? Math.sin((T - 24.95) * 7) * .55 : 0;
      if (T < 24.8) look(camera, 0, 28, -10, 0, 28, -21.5, T > 23.9 && T < 24.1 ? .15 : 0, T);
      else { const k = ease(seg(T, 24.8, 25.85)); look(camera, 0, lerp(30, 34, k), lerp(-8, -4, k), 0, 38, -26, .12, T); }
      sh.focus(0, 20, -26);
      return { popups: [...P(T, 23.9, '3:00', '#ffffff', .14, true, .9), ...P(T, 25.0, 'DONG!', '#ffcc33', .14, true)] };
    }
  };
});

// ---------- 10-21: the big float (25.85 - end) ----------
const C = { chim: new THREE.Vector3(-21.5, 21, -10), b1: new THREE.Vector3(-8, 25, -4), b2: new THREE.Vector3(2, 12, 2), b3: new THREE.Vector3(1.2, 29, -19.8), truck: new THREE.Vector3(0, 0, -16) };
function flight(variant) {
  return () => {
    const W = townWorld({ shadow: 50 }); const { sh, scene, tower, fnt } = W; const camera = sh.camera;
    const bk = bike(scene); const sam = makeChar(SAM); scene.add(sam.g);
    const b = [0, 1, 2].map(() => parcel(scene, .55));
    const gull = seagull(scene); gull.visible = false;
    const truck = hayTruck(scene); truck.position.copy(C.truck); truck.visible = false;
    const ppl = []; const r = rng(23); for (let i = 0; i < 10; i++) { const c = randomChar('grin'); scene.add(c.g); ppl.push({ c, x: -16 + (i % 5) * 8, z: 8 + Math.floor(i / 5) * 8, h: 3 + r() * 9, s: r() * 6 }); }
    const label = sign('DELIVER TO:\nTHE MOON', 2.6, 1.6, '#ffffff', '#111111', { border: '#e8503f' }); label.visible = false; scene.add(label);
    return {
      ...sh, update(T) {
        let out = {}; ppl.forEach(p => p.c.g.visible = variant !== 'fountain'); bk.visible = variant !== 'end';
        const fl = T > 26.0 && T < 46.24 ? 1 : 0; const fk = fl ? easeOut(seg(T, 26.0, 27.5)) : 0;
        tower.userData.setTime(3, Math.min(10, (T - 26) * .3)); tower.userData.bell.rotation.z = 0;
        fnt.userData.drops(T, fl ? easeOut(seg(T, 26, 30)) : 0);
        ppl.forEach((p, i) => { if (fl || T < 26) { const k = fl ? fk : 0; p.c.g.position.set(p.x + Math.sin(T * .5 + i) * k, k * p.h + Math.sin(T * 1.3 + p.s) * .5 * k, p.z); floatPose(p.c, T + i, k); p.c.g.rotation.z = Math.sin(T + i) * .5 * k; p.c.setFace(k ? 'grin' : 'happy'); } else { const u = T - 46.24; const y = Math.max(0, p.h - u * u * 30); p.c.g.position.y = y; resetPose(p.c); p.c.setFace(y > 0 ? 'shock' : 'tired'); p.c.armL.rotation.z = -2.6; p.c.armR.rotation.z = 2.6; p.c.g.rotation.z = 0; } });
        bk.position.set(0, 0, 16); bk.rotation.set(0, 0, 0); sam.g.rotation.set(0, Math.PI / 2, 0); sam.setFace('shock');
        b.forEach((p, i) => { p.position.set(2.4, 3.2 + i * .62, 16); p.rotation.set(0, i * .4, 0); });
        if (variant === 'lift') {
          const u = easeOut(seg(T, 26.0, 27.3)); bk.position.y = u * 2.5; bk.rotation.z = u * .3; sam.g.position.set(-.6, .4 + u * 4.5, 16); floatPose(sam, T); sam.g.rotation.z = u * .6;
          b.forEach((p, i) => { p.position.y = 3.2 + i * .62 + u * (3 + i); p.rotation.set(T * .5 * u, i + T * .3 * u, 0); });
          look(camera, 9, 4 + u * 2, 30, 0, 3.5 + u * 3, 16, T > 25.9 && T < 26.2 ? .2 : 0, T); sh.focus(0, 0, 16);
          out = { popups: P(T, 26.0, 'GRAVITY IS GONE!', '#7fd0ff', .14, true), flash: T > 25.95 && T < 26.1 ? .5 : 0, flashColor: '160,200,255' };
        } else if (variant === 'drift') {
          bk.position.y = 2.5 + (T - 27.3) * .5; bk.rotation.z = .3 + (T - 27.3) * .1; sam.g.position.set(-.6, 4.9 + (T - 27.3) * .4, 16); floatPose(sam, T); sam.g.rotation.z = .6;
          const u = ease(seg(T, 27.3, 31.3)); const st = [new THREE.Vector3(2.4, 6.2, 16), new THREE.Vector3(2.4, 7.8, 16), new THREE.Vector3(2.4, 9.4, 16)];
          [C.b1, C.b2.clone().add(new THREE.Vector3(0, 6, 0)), C.b3.clone().add(new THREE.Vector3(0, -6, 6))].forEach((e, i) => { b[i].position.lerpVectors(st[i], e, u * (i === 1 ? .8 : 1)); b[i].rotation.set(T * .7, T * .5 + i, T * .3); });
          look(camera, lerp(12, 16, u), lerp(6, 26, u), lerp(32, 38, u), lerp(1, -2, u), lerp(6, 20, u), lerp(14, -2, u)); sh.focus(0, 10, 0);
          out = { popups: P(T, 28.3, 'PACKAGES!', '#c8955a', .14, true) };
        } else {
          bk.position.set(4, 7, 20); bk.rotation.z = 1.2;
          b[1].position.copy(C.b2).add(new THREE.Vector3(0, 6 - fk * 0, 0)); b[1].rotation.set(T * .7, T * .5, 0);
          b[0].position.copy(C.b1); b[0].rotation.set(T * .7, T * .5 + 1, 0);
          b[2].position.copy(C.b3); b[2].rotation.set(T * .4, T * .3, 0);
          if (variant === 'chimney') {
            const u = seg(T, 31.3, 33.7); const kick = T > 31.75;
            const p = kick ? new THREE.Vector3().lerpVectors(C.chim.clone().add(new THREE.Vector3(1, 1.6, 0)), C.b1.clone().add(new THREE.Vector3(-2.5, -.8, 0)), ease(seg(T, 31.75, 33.7))) : C.chim.clone().add(new THREE.Vector3(-1.2 + seg(T, 31.3, 31.75) * 2.2, 1.6, 0));
            sam.g.position.copy(p).add(new THREE.Vector3(0, -2.4, 0)); sam.g.rotation.set(0, Math.PI / 2 - .3, kick ? -.9 : 0);
            if (!kick) { floatPose(sam, T); sam.legL.rotation.x = -1.4; } else if (T < 32.6) { resetPose(sam); sam.legL.rotation.x = .8; sam.legR.rotation.x = .8; sam.armL.rotation.x = sam.armR.rotation.x = -2.8; } else swimPose(sam, T);
            sam.setFace('determined');
            look(camera, p.x + 4, p.y + 3, p.z + 15, p.x + 1, p.y - 1, p.z); sh.focus(p.x, 10, p.z);
            out = { popups: [...P(T, 31.6, 'KICK!', '#ffd23a', .14, true, .9), ...P(T, 32.65, 'SWIM!', '#7fd0ff', .14, true)] };
          } else if (variant === 'gull') {
            const got = T > 34.6; const p = new THREE.Vector3().lerpVectors(C.b1.clone().add(new THREE.Vector3(-2.5, -.8, 0)), C.b1.clone().add(new THREE.Vector3(-1.1, -.6, 0)), ease(seg(T, 33.7, 34.6)));
            if (got) p.add(new THREE.Vector3((T - 34.6) * .8, (T - 34.6) * .3, 0));
            sam.g.position.copy(p).add(new THREE.Vector3(0, -2.4, 0)); sam.g.rotation.set(0, Math.PI / 2, -1.0);
            swimPose(sam, T); if (T > 34.3) { resetPose(sam); sam.armL.rotation.x = sam.armR.rotation.x = -2.9; sam.legL.rotation.x = .3; }
            sam.setFace(got ? 'grin' : 'determined');
            if (got) { b[0].position.copy(sam.g.position).add(new THREE.Vector3(2.0, 2.3, 0)).add(new THREE.Vector3(0, 0, 0)); }
            gull.visible = true; const gx = lerp(C.b1.x + 14, C.b1.x + 1.4, ease(seg(T, 33.7, 34.65))); const gy = C.b1.y + (got ? (T - 34.65) * 4 : 0);
            gull.position.set(got ? gx + (T - 34.65) * 6 : gx, gy, C.b1.z); gull.rotation.y = got ? 0 : Math.PI; gull.rotation.z = got ? .5 : 0; gull.userData.flap(T); gull.scale.setScalar(1.4);
            look(camera, C.b1.x + 2, C.b1.y + 1.5, C.b1.z + 13, C.b1.x + .5, C.b1.y - .5, C.b1.z); sh.focus(C.b1.x, 10, C.b1.z);
            out = { popups: [...P(T, 34.0, 'SEAGULL!', '#ffffff', .14, true, .65), ...P(T, 34.75, 'GOT IT!', '#3dd16b', .14, true)] };
          } else if (variant === 'seven' || variant === 'four') {
            const a = variant === 'seven' ? 36.4 : 39.9, e = variant === 'seven' ? 37.6 : 41.05;
            const from = variant === 'seven' ? C.b1.clone().add(new THREE.Vector3(1, -.5, 0)) : C.b2.clone().add(new THREE.Vector3(0, .5, 0));
            const to = variant === 'seven' ? C.b2.clone().add(new THREE.Vector3(-3, 4, 0)) : C.b3.clone().add(new THREE.Vector3(0, -8, 6));
            const p = new THREE.Vector3().lerpVectors(from, to, seg(T, a, e)); sam.g.position.copy(p).add(new THREE.Vector3(0, -2.4, 0)); sam.g.rotation.set(variant === 'seven' ? .6 : -.6, Math.PI / 2 + .6, -1.1); swimPose(sam, T); sam.setFace('determined');
            b[0].position.copy(sam.g.position).add(new THREE.Vector3(0, 2.2, 1.2)); if (variant === 'four') { b[1].position.copy(sam.g.position).add(new THREE.Vector3(0, 2.2, -1.2)); }
            look(camera, p.x + 14, p.y + 4, p.z + 22, p.x, p.y, p.z); sh.focus(p.x, 10, p.z);
            out = { popups: P(T, a + .1, variant === 'seven' ? '7 SECONDS!' : '4 SECONDS!', variant === 'seven' ? '#ffd23a' : '#ff8a3a', .14, true), speed: .3 };
          } else if (variant === 'fountain') {
            const s0 = C.b2.clone().add(new THREE.Vector3(-3, 4, 0)); const p = new THREE.Vector3().lerpVectors(s0, C.b2.clone().add(new THREE.Vector3(-1.2, .4, 0)), ease(seg(T, 37.6, 38.6)));
            if (T > 38.6) p.add(new THREE.Vector3((T - 38.6) * .6, (T - 38.6) * .8, 0));
            sam.g.position.copy(p).add(new THREE.Vector3(0, -2.4, 0)); sam.g.rotation.set(0, Math.PI / 2, -1.3); swimPose(sam, T); sam.setFace(T > 38.6 ? 'grin' : 'determined');
            if (T > 38.4) { resetPose(sam); sam.armL.rotation.x = sam.armR.rotation.x = -2.9; }
            b[0].position.copy(sam.g.position).add(new THREE.Vector3(.3, 2.0, 1.3));
            if (T > 38.6) b[1].position.copy(sam.g.position).add(new THREE.Vector3(2.0, 2.3, -.4));
            const k = ease(seg(T, 37.6, 39.9)); look(camera, lerp(10, 8, k), lerp(5, 7, k), lerp(20, 17, k), 1, lerp(9, 11, k), 2); sh.focus(0, 6, 2);
            out = { popups: [...P(T, 38.4, 'CATCH!', '#3dd16b', .14, true)].concat(P(T, 39.1, 'FLOATING WATER!', '#7fd0ff', .25)) };
          } else if (variant === 'stretch') {
            const s0 = C.b3.clone().add(new THREE.Vector3(0, -8, 6)); const reach = C.b3.clone().add(new THREE.Vector3(0, -2.6, 2.4));
            const p = new THREE.Vector3().lerpVectors(s0, reach, ease(seg(T, 41.05, 43.6)));
            sam.g.position.copy(p).add(new THREE.Vector3(0, -2.4, 0)); sam.g.rotation.set(-.4, Math.PI, 0); sam.setFace('determined');
            if (T < 43.6) swimPose(sam, T); else { resetPose(sam); const s = Math.sin((T - 43.6) * 2.2); sam.armR.rotation.x = -3.0; sam.armR.rotation.z = 0; sam.armL.rotation.z = -1.2; sam.hips.position.y = 2 + Math.max(0, s) * .25; sam.armR.scale.y = 1 + Math.max(0, s) * .35; sam.setFace('shock'); }
            b[2].position.copy(C.b3).add(new THREE.Vector3(0, (T - 41.05) * .12, -(T - 41.05) * .05)); b[2].rotation.set(T * .4, T * .3, 0);
            b[0].position.copy(sam.g.position).add(new THREE.Vector3(-1.4, 2.2, .3)); b[1].position.copy(sam.g.position).add(new THREE.Vector3(1.4, 2.2, .3));
            if (T < 42.8) { const k = ease(seg(T, 41.05, 42.8)); look(camera, lerp(14, 9, k), lerp(16, 24, k), lerp(14, 2, k), 0, lerp(22, 27, k), -19); }
            else { const k = ease(seg(T, 42.8, 45.8)); look(camera, lerp(11, 9, k), lerp(27, 28, k), lerp(-12, -13.5, k), .6, 28.4, -19.4); }
            sh.focus(0, 20, -20);
            out = { popups: [...P(T, 41.2, 'THE LAST BOX!', '#c8955a', .14)].filter(() => T < 43.6).concat(P(T, 43.7, 'STREEETCH!', '#ffd23a', .14, true)), vignette: T > 43.6 ? .35 : 0 };
          } else if (variant === 'fall') {
            const p0 = C.b3.clone().add(new THREE.Vector3(0, -2.6, 2.4)); const u = Math.max(0, T - 46.24); const y = Math.max(C.truck.y + 4.5, p0.y - u * u * 9);
            sam.g.position.set(lerp(p0.x, C.truck.x - 1, seg(T, 46.24, 47.8)), y - 2.4, lerp(p0.z, C.truck.z, seg(T, 46.24, 47.8))); sam.g.rotation.set(.3, Math.PI, Math.sin(T * 9) * .3);
            resetPose(sam); sam.armL.rotation.z = -2.6 - Math.sin(T * 20) * .3; sam.armR.rotation.z = 2.6 + Math.sin(T * 20) * .3; sam.legL.rotation.x = Math.sin(T * 18) * .6; sam.legR.rotation.x = -Math.sin(T * 18) * .6; sam.setFace('shock');
            b[2].position.set(C.b3.x, Math.max(10, C.b3.y + .7 - u * u * 6), C.b3.z); b[0].position.copy(sam.g.position).add(new THREE.Vector3(-2, 3.2, 0)); b[1].position.copy(sam.g.position).add(new THREE.Vector3(2, 3.5, 0));
            truck.visible = true;
            if (T < 46.6) look(camera, 6, 27, -12, 1, 28, -19, .15, T); else look(camera, 12, 4, 6, sam.g.position.x, sam.g.position.y + 2, sam.g.position.z, .05, T);
            sh.focus(0, 10, -16);
            out = { popups: P(T, 46.25, 'GRAVITY IS BACK!', '#ff4040', .14, true), speed: T > 46.4 ? .8 : 0, flash: T > 46.24 && T < 46.4 ? .5 : 0, flashColor: '255,120,120' };
          } else if (variant === 'hay') {
            truck.visible = true; const land = T > 48.7;
            const sp = C.truck.clone().add(new THREE.Vector3(-2, 3.4, 0));
            sam.g.position.set(sp.x, land ? sp.y - .6 : sp.y + (48.7 - T) * 14, sp.z); sam.g.rotation.set(-.6, Math.PI / 2, 0);
            resetPose(sam); sam.legL.rotation.x = sam.legR.rotation.x = -1.4; sam.armL.rotation.z = -1.6; sam.armR.rotation.z = 1.6; sam.setFace(T > 52.0 ? 'grin' : land ? 'tired' : 'shock');
            if (T > 52.0) { sam.armL.rotation.z = -2.6; sam.armR.rotation.z = 2.6; }
            const bonk = 50.5; const head = sam.g.position.clone().add(new THREE.Vector3(0, 4.3, 0));
            b[2].position.set(head.x + .3, T < bonk ? head.y + (bonk - T) * 9 : head.y + .7, head.z); b[2].rotation.set(T < bonk ? T * 2 : .2, T < bonk ? T : .3, 0);
            b[0].position.set(sp.x - 2.4, 4.2, sp.z + 1.2); b[1].position.set(sp.x + 1.6, 4.2, sp.z - 1.2);
            const hay = W.scene; // hay puff
            if (T < 50.0) look(camera, sp.x + 10, 6, sp.z + 14, sp.x, 4, sp.z, land && T < 49.1 ? .25 : 0, T);
            else { const k = ease(seg(T, 50.0, 53.05)); look(camera, sp.x + lerp(5, 7, k), lerp(6.5, 8, k), sp.z + lerp(7, 11, k), sp.x, 5.5, sp.z, T > bonk && T < bonk + .3 ? .2 : 0, T); }
            sh.focus(sp.x, 0, sp.z);
            const pop = []; if (land && T < 50.4) pop.push({ text: 'HAY!', color: '#f2d06b', y: .14, t0: 48.7, big: true }); if (T > bonk && T < 52.0) pop.push({ text: 'BONK!', color: '#ff4040', y: .14, t0: bonk, big: true }); if (T > 52.0) pop.push({ text: 'HE MADE IT!', color: '#3dd16b', y: .14, t0: 52.0, big: true });
            out = { popups: pop };
          } else if (variant === 'label') {
            truck.visible = true; const sp = C.truck.clone().add(new THREE.Vector3(-2, 2.8, 0));
            sam.g.position.copy(sp); sam.g.rotation.set(-.3, Math.PI / 2 - .4, 0); resetPose(sam); sam.legL.rotation.x = sam.legR.rotation.x = -1.4; sam.armL.rotation.x = sam.armR.rotation.x = -1.5; sam.setFace(T > 55.4 ? 'shock' : 'happy');
            const hold = sam.g.position.clone().add(new THREE.Vector3(1.6, 3.8, 1.1)); b[2].position.copy(hold); b[2].rotation.set(0, -.4 + Math.PI / 2, 0); b[2].scale.setScalar(1.2);
            label.visible = true; label.position.copy(hold).add(new THREE.Vector3(.5, .1, .65)); label.rotation.y = -.4 + .5; label.scale.setScalar(.45);
            b[0].position.set(sp.x - 2.4, 4.2, sp.z + 1.2); b[1].position.set(sp.x + 1.6, 4.2, sp.z - 1.2);
            if (T < 54.9) { const k = ease(seg(T, 53.05, 54.9)); look(camera, sp.x + lerp(9, 6, k), lerp(6, 6.5, k), sp.z + lerp(8, 6, k), hold.x - .5, hold.y - .3, hold.z); }
            else { const k = ease(seg(T, 54.9, 56.9)); look(camera, label.position.x + lerp(1.7, 1.3, k), label.position.y + .2, label.position.z + lerp(2.6, 2.0, k), label.position.x, label.position.y, label.position.z); }
            sh.focus(sp.x, 0, sp.z);
            out = { popups: P(T, 56.4, 'THE MOON?!', '#ffd23a', .14, true), vignette: .35 };
          } else if (variant === 'clock') {
            const k2 = ease(seg(T, 59.2, 61.4)); tower.userData.setTime(3 + k2 * .95, 10 + k2 * 47);
            truck.visible = true; sam.g.position.copy(C.truck).add(new THREE.Vector3(-2, 2.8, 0)); sam.g.rotation.set(0, Math.PI, 0); resetPose(sam); sam.legL.rotation.x = sam.legR.rotation.x = -1.4; sam.head.rotation.x = -.5; sam.setFace('shock');
            b.forEach((p, i) => p.position.set(-3 + i * 1.5, 4.2, -16 + (i % 2)));
            if (T < 58.6) { const k = ease(seg(T, 56.9, 58.6)); look(camera, lerp(6, 3, k), lerp(4, 5, k), lerp(-4, -6, k), 0, lerp(8, 20, k), -20); }
            else look(camera, 0, 28, -11, 0, 28, -21.5, T > 60.4 ? .05 : 0, T);
            sh.focus(0, 10, -20);
            out = { popups: P(T, 59.4, 'TICK... TOCK...', '#ffffff', .14).filter(() => T < 60.5).concat(P(T, 60.5, 'NOT AGAIN!', '#ff4040', .14, true)), vignette: .3 };
          } else {
            // end: Sam floats up again with the moon box
            tower.userData.setTime(4, 0); const u = Math.max(0, T - 61.5);
            sam.g.position.set(0, 2 + u * 1.6, 8); floatPose(sam, T); sam.setFace('grin'); sam.g.rotation.set(0, 0, Math.sin(T) * .2);
            b[2].position.copy(sam.g.position).add(new THREE.Vector3(1.8, 4.6, .6)); b[2].scale.setScalar(1.2); b[0].position.set(-6, 5 + u, 6); b[1].position.set(6, 7 + u * .8, 6);
            ppl.forEach((p, i) => { p.c.g.position.y = 1 + u * (1 + (i % 3) * .5); floatPose(p.c, T + i); p.c.setFace('grin'); });
            fnt.userData.drops(T, 1);
            const k = ease(seg(T, 61.5, TOTAL)); look(camera, lerp(0, 0, k), lerp(6, 12, k), lerp(26, 32, k), 0, lerp(6, 11, k), 6);
            sh.focus(0, 0, 6);
            out = { endcard: T - 64.2, popups: T < 64.2 ? [{ text: 'FLOAT OR STAY?', color: '#7fd0ff', y: .14, t0: 61.6 }] : [] };
          }
        }
        out.popups = [...(out.popups || []), ...timerPop(T)];
        return out;
      }
    };
  };
}
S(25.85, 27.3, flight('lift'));
S(27.3, 31.3, flight('drift'));
S(31.3, 33.7, flight('chimney'));
S(33.7, 36.4, flight('gull'));
S(36.4, 37.6, flight('seven'));
S(37.6, 39.9, flight('fountain'));
S(39.9, 41.05, flight('four'));
S(41.05, 45.8, flight('stretch'));
S(45.8, 47.8, flight('fall'));
S(47.8, 53.05, flight('hay'));
S(53.05, 56.9, flight('label'));
S(56.9, 61.5, flight('clock'));
S(61.5, TOTAL, flight('end'));
