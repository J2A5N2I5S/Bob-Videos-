// RC13 – In a town where grandmas are the police (English, timed to rc13/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, checkerTex, picture } from '../kit.js';

export const TOTAL = 64.4;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });
const P = (T, t0, text, color, y = .14, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const KAI = { skin: SKINS.dark, shirt: 0xff7f50, pants: 0x2b2b2b, hair: 'spiky', hairColor: 0x111111, shoes: 0xff3b30, face: 'grin' };
const COLS = [0xf6a5c0, 0x9fd8c8, 0xffd27a, 0xb8a8ff, 0xff9a7a, 0x8fc8ff, 0xc8e88a];
const GREYS = [0xdcdcdc, 0xf2f2f2, 0xc8c8c8, 0xb8b8c8];

// ---------- helpers ----------
function granny(o = {}) {
  const r = o.rose;
  const c = makeChar({ skin: o.skin ?? pick([SKINS.light, SKINS.tan, SKINS.brown, SKINS.pale, SKINS.dark]), shirt: r ? 0x1b2a6b : 0x2f5fc8, pants: 0x1b2440, dress: r ? 0x1b2a6b : 0x2f5fc8, hair: 'bun', hairColor: o.hairColor ?? pick(GREYS), glasses: !r, badge: true, tie: r ? 0xffd23a : undefined, face: o.face ?? 'angry', shoes: 0x3a2a20 });
  const hat = new THREE.Group(); hat.position.set(0, 1.85, .05); c.head.add(hat);
  box(hat, 1.5, .45, 1.5, r ? 0x111a4a : 0x1b2a6b, 0, 0, 0, .1); box(hat, 1.45, .1, .7, 0x111111, 0, -.2, .8, .04); box(hat, .4, .35, .1, 0xffd23a, 0, .05, .76, .03);
  if (r) box(hat, 1.54, .14, 1.54, 0xffd23a, 0, -.12, 0, .04);
  c.hat = hat; return c;
}
function sitPose(c) { resetPose(c); c.legL.rotation.x = -1.45; c.legR.rotation.x = -1.45; c.armL.rotation.x = -1.2; c.armR.rotation.x = -1.2; }
function scooter(parent, withCop = true, o = {}) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.9, .5, 3.6, o.col ?? 0xf2f2f2, 0, .8, 0, .2);
  [[-.85, 1.3], [.85, 1.3], [-.85, -1.3], [.85, -1.3]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .35, 14), M(0x1a1a1a)); w.rotation.z = Math.PI / 2; w.position.set(x, .45, z); w.castShadow = true; g.add(w); });
  box(g, 1.6, .5, 1.4, 0x2b2b2b, 0, 1.9, -.7, .15); box(g, 1.6, 1.4, .3, 0x2b2b2b, 0, 2.6, -1.35, .12);
  box(g, .25, 1.8, .25, 0x888888, 0, 1.8, 1.4, .05); box(g, 1.6, .2, .2, 0x333333, 0, 2.7, 1.4, .05);
  box(g, 1.3, .8, .8, 0xc8a060, 0, 2.0, 1.85, .08); // basket
  box(g, .15, 1.6, .15, 0x888888, -.6, 3.4, -1.35, .03);
  const red = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2020 })); red.position.set(-.6, 4.3, -1.35); g.add(red);
  const blue = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0x2040ff })); blue.position.set(-.6, 4.3, -1.35); g.add(blue);
  let c = null; if (withCop) { c = granny(o); c.g.position.set(0, .1, -.6); g.add(c.g); }
  g.userData = { c, siren(T) { const on = Math.sin(T * 16) > 0; red.visible = on; blue.visible = !on; }, pose(T) { if (c) { sitPose(c); c.hips.position.y = 2 + Math.abs(Math.sin(T * 9)) * .06; } } };
  return g;
}
function skateboard(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.1, .15, 3.0, 0x16a085, 0, .45, 0, .06);
  [[-.4, 1.0], [.4, 1.0], [-.4, -1.0], [.4, -1.0]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .18, 10), M(0xffd23a)); w.rotation.z = Math.PI / 2; w.position.set(x, .18, z); g.add(w); });
  return g;
}
function skatePose(c, T, k = 1) { resetPose(c); c.hips.position.y = 2.45 - .15 + Math.sin(T * 6) * .05; c.hips.rotation.y = .5; c.head.rotation.y = -.5; c.legL.rotation.x = .25; c.legR.rotation.x = -.25; c.armL.rotation.z = -1.1 * k; c.armR.rotation.z = 1.1 * k; c.hips.rotation.x = .1; }
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xa8dcff, fog: [150, 480], shadowSize: o.shadow ?? 40 }); const { scene } = sh;
  ground(scene, 0xe6dcc6, 1200); patch(scene, 0, 14, 1200, 10, 0x666d78, .02);
  for (let x = -300; x < 300; x += 8) patch(scene, x, 14, 3.5, .35, 0xffffff, .03);
  for (let i = 0; i < 16; i++) building(scene, -90 + i * 12, -12, 11, 11 + (i * 5) % 8, 10, COLS[i % 7]);
  for (let i = 0; i < 14; i++) building(scene, -84 + i * 13, 44, 12, 11 + (i * 3) % 8, 10, COLS[(i + 3) % 7]);
  [-34, -10, 14, 38].forEach(x => tree(scene, x, -3, 0x5fbf4a, .9));
  return { sh, scene };
}
function cookie(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .22, 20), M(0xd99a4a)); c.rotation.x = Math.PI / 2; c.castShadow = true; g.add(c);
  [[.3, .3], [-.35, .1], [.05, -.4], [-.1, .45], [.45, -.2]].forEach(([x, y]) => box(g, .18, .18, .1, 0x4a2a1a, x, y, .12, .04));
  return g;
}
function needles(scene, n = 14) {
  const r = rng(12); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.4, 6), M(pick([0xff5fa2, 0x7fd0ff, 0xffd23a]))); const ball = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), M(0xffffff)); ball.position.y = 1.2; m.add(ball); scene.add(m); ps.push({ m, o: r(), y: 2 + r() * 5, z: (r() - .5) * 8, s: r() * 10 }); }
  return (T, x0, x1, on = true) => ps.forEach(p => { p.m.visible = on; if (!on) return; const u = (T * .9 + p.o) % 1; p.m.position.set(lerp(x0, x1, u), p.y + Math.sin(u * Math.PI) * 2, p.z); p.m.rotation.set(p.s * T, 0, Math.PI / 2 + p.s * T * .5); });
}
function yarn(parent, x, y, z, col) { const m = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 10), M(col)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; }
function trafficLight(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, .35, 8, .35, 0x333333, 0, 4, 0, .05); box(g, 1.4, 3.6, 1, 0x222222, 0, 9.4, 0, .15);
  const ls = [0xff2020, 0xffb020, 0x20ff60].map((c, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.42, 12, 8), new THREE.MeshStandardMaterial({ color: 0x333333, emissive: c, emissiveIntensity: i === 0 ? 2.5 : 0 })); m.position.set(0, 10.6 - i * 1.15, .45); g.add(m); return m; });
  return g;
}
function bakery(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, 14, 11, 8, 0xffd6a0, 0, 5.5, 0, .1);
  const aw = new THREE.Mesh(new THREE.BoxGeometry(14, .3, 3), [M(0xe8403a), M(0xe8403a), M(0xffffff), M(0xe8403a), M(0xe8403a), M(0xe8403a)]); aw.position.set(0, 7.2, 5.3); aw.rotation.x = .3; g.add(aw);
  const s = sign('BAKERY', 7, 1.6, '#e8403a', '#ffffff'); s.position.set(0, 9.3, 4.15); g.add(s);
  box(g, 8, .6, 2, 0xffffff, -1, 2.3, 4.6, .1); // display shelf
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.6), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .25 })); glass.position.set(-1, 4.3, 5.75); g.add(glass);
  return g;
}

// ---------- 1. Hook: grandma police (0 - 4.6) ----------
S(0, 4.6, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const sc = []; [-6, -2, 2, 6].forEach((x, i) => { const s = scooter(scene); s.position.set(x, 0, 8 + Math.abs(x) * .3); s.rotation.y = -x * .04; sc.push(s); });
  const kid = makeChar({ skin: SKINS.light, shirt: 0x3dd16b, pants: 0x23314d, hair: 'side', face: 'shock' }); kid.g.position.set(6, 0, 13); kid.g.rotation.y = Math.PI + .5; scene.add(kid.g);
  return {
    ...sh, update(T) {
      sc.forEach((s, i) => { s.userData.siren(T + i * .2); s.userData.pose(T); const c = s.userData.c; c.setFace(T > 2.2 ? 'angry' : 'calm'); c.armR.rotation.x = T > 2.2 ? -2.6 : -1.2; s.position.z = 8 + Math.abs(s.position.x) * .3 + easeOut(seg(T, 0, 1.2)) * 2 - 2; });
      idlePose(kid, T); kid.armL.rotation.z = -.5; kid.armR.rotation.z = .5;
      const k = ease(seg(T, 0, 4.6)); look(camera, lerp(6, -3, k), lerp(4, 6, k), lerp(28, 24, k), 0, 3.5, 8);
      sh.focus(0, 0, 8);
      return { popups: [...P(T, .2, 'GRANDMA POLICE', '#7fd0ff', .13, true, 2.0), ...P(T, 2.3, 'NO ESCAPE!', '#ff3b30', .13, true)] };
    }
  };
});

// ---------- 2. Grandmas see everything (4.6 - 6.75) ----------
S(4.6, 6.75, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  // balcony on a building
  box(scene, 8, .4, 3, 0xffffff, 0, 9, -5.3, .1); box(scene, 8, 1.4, .2, 0xffffff, 0, 9.9, -3.9, .05);
  const g = granny({ face: 'angry' }); g.g.position.set(0, 9.2, -5); scene.add(g.g);
  const bino = new THREE.Group(); g.head.add(bino); bino.position.set(0, .8, .9); [-.3, .3].forEach(x => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, .8, 12), M(0x111111)); m.rotation.x = Math.PI / 2; m.position.x = x; bino.add(m); });
  const eyeT = canvasTex(256, 128, c => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(128, 64, 120, 58, 0, 0, 7); c.fill(); c.fillStyle = '#2f7bd8'; c.beginPath(); c.arc(128, 64, 40, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(128, 64, 20, 0, 7); c.fill(); });
  return {
    ...sh, update(T) {
      idlePose(g, T); g.armL.rotation.x = -2.4; g.armR.rotation.x = -2.4; g.armL.rotation.z = .3; g.armR.rotation.z = -.3; g.head.rotation.y = Math.sin(T * 2.5) * .6;
      const k = ease(seg(T, 4.6, 6.75)); look(camera, lerp(0, 1, k), lerp(9, 11.5, k), lerp(14, 3, k), 0, 11.5, -5);
      sh.focus(0, 9, -5);
      return { popups: [...P(T, 4.75, 'THEY SEE', '#ffffff', .13, true), ...P(T, 5.4, 'EVERYTHING', '#ffd23a', .23, true)] };
    }
  };
});

// ---------- 3. Litter -> scarf (6.75 - 11.0) ----------
S(6.75, 11.0, () => {
  const W = town({ shadow: 20 }); const { sh, scene } = W; const camera = sh.camera;
  const guy = makeChar({ skin: SKINS.tan, shirt: 0xf2c230, pants: 0x3b5bdb, hair: 'default', hairColor: 0x8a4b20, face: 'grin', glasses: true }); guy.g.position.set(0, 0, 6); scene.add(guy.g);
  const can = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .8, 12), M(0xe8403a, { metalness: .5, roughness: .3 })); can.castShadow = true; scene.add(can);
  const gm = granny({ face: 'angry' }); scene.add(gm.g);
  const scarf = new THREE.Group(); guy.hips.add(scarf); box(scarf, 2.3, .6, 1.3, 0xff5fa2, 0, 2.05, 0, .2); box(scarf, .6, 1.6, .25, 0xff5fa2, .5, 1.3, .6, .1); for (let i = 0; i < 3; i++) box(scarf, 2.32, .14, 1.32, 0xffffff, 0, 1.85 + i * .2, 0, .05);
  const sm = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .8 })); scene.add(m); sm.push(m); }
  return {
    ...sh, update(T) {
      idlePose(guy, T); guy.g.rotation.y = .3;
      const dropT = 7.3; if (T < dropT) { can.position.set(1.7, 2.6, 6.6); guy.armR.rotation.x = -.6; } else { const t = T - dropT; can.position.set(1.7 + t * 1.2, Math.max(.3, 2.6 - 9 * t * t), 6.6 + t); can.rotation.z = t * 6; }
      const app = 8.55; gm.g.visible = T > app; gm.g.position.set(-2.4, 0, 3.6); gm.g.rotation.y = .6; idlePose(gm, T); gm.armR.rotation.x = -1.6; gm.setFace('angry');
      sm.forEach((m, i) => { const t = T - app; m.visible = t > 0 && t < .8; const a = i / 8 * Math.PI * 2; m.position.set(-2.4 + Math.cos(a) * t * 4, 2.5 + Math.sin(a) * t * 3, 3.6); m.material.opacity = .8 * (1 - t / .8); });
      guy.setFace(T > app ? 'shock' : 'grin'); if (T > app) { guy.armL.rotation.z = -.6; guy.armR.rotation.z = .6; }
      scarf.visible = T > 10.1; scarf.scale.setScalar(T > 10.1 ? easeOut(seg(T, 10.1, 10.35)) : 0.01);
      const k = ease(seg(T, 6.75, 11.0)); look(camera, lerp(5, 1, k), lerp(5, 5.5, k), lerp(18, 15, k), 0, 3.6, 5);
      sh.focus(0, 0, 5);
      return { popups: [...P(T, 7.0, 'LITTER?', '#ffffff', .13, true, 1.5), ...P(T, 8.6, 'GRANDMA!', '#ff3b30', .13, true, 1.5), ...P(T, 10.15, 'SCARF!', '#ff5fa2', .13, true)] };
    }
  };
});

// ---------- 4. Red light (11.0 - 12.4) ----------
S(11.0, 12.4, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const tl = trafficLight(scene, 6, 9);
  const car = vehicle(scene, 0x2f7bd8, 9); car.rotation.y = 0;
  const drv = makeChar({ skin: SKINS.light, shirt: 0x34495e, hair: 'side', face: 'grin' }); car.add(drv.g); drv.g.position.set(-.4, .2, 0); drv.g.scale.setScalar(.8); drv.g.rotation.y = Math.PI / 2;
  const sc = scooter(scene); sc.rotation.y = Math.PI / 2;
  return {
    ...sh, update(T) {
      const u = seg(T, 11.0, 11.9); const cx = lerp(-6, 9, easeOut(u)); car.position.set(cx, 0, 14);
      sc.position.set(lerp(-20, cx - 8, easeOut(seg(T, 11.3, 12.2))), 0, 16); sc.userData.siren(T); sc.userData.pose(T);
      drv.setFace(T > 11.8 ? 'shock' : 'grin');
      look(camera, lerp(14, 16, u), 5, 28, 6, 4, 12);
      sh.focus(4, 0, 12);
      return { popups: [...P(T, 11.1, 'RED LIGHT?', '#ff3b30', .13, true)] };
    }
  };
});

// ---------- 5. Three bowls of soup (12.4 - 15.15) ----------
S(12.4, 15.15, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.5, hemi: 1.3, shadowSize: 12 }); const { scene, camera } = sh;
  const ft = checkerTex('#ffffff', '#e8403a', 10); ft.repeat.set(3, 3); room(scene, 26, 22, 11, 0xfff2d6, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 7, .4, 4, 0xffffff, 0, 3.4, 0, .1); box(scene, 5.5, 3.2, 3, 0xc8a070, 0, 1.6, 0, .05);
  const drv = makeChar({ skin: SKINS.light, shirt: 0x34495e, hair: 'side', face: 'tired' }); drv.g.position.set(0, -.6, -3); scene.add(drv.g);
  const bowls = [-2, 0, 2].map((x, i) => { const g = new THREE.Group(); g.position.set(x, 3.6, .6); scene.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(.9, .55, .7, 18), M(0xffffff)); b.position.y = .35; b.castShadow = true; g.add(b); const s = new THREE.Mesh(new THREE.CylinderGeometry(.82, .82, .05, 18), M(0xff9a3a)); s.position.y = .62; g.add(s); return { g, s }; });
  const gm = granny({ face: 'calm' }); gm.g.position.set(4.2, 0, -1); gm.g.rotation.y = -.9; scene.add(gm.g);
  const spoon = box(scene, .2, .2, 1.4, 0xcccccc, 0, 0, 0, .05);
  return {
    ...sh, update(T) {
      resetPose(drv); drv.armR.rotation.x = -1.4 - Math.abs(Math.sin(T * 6)) * .5; drv.setFace(T > 14.0 ? 'tired' : 'shock');
      const n = Math.min(3, Math.floor(seg(T, 13.7, 15.0) * 3)); bowls.forEach((b, i) => { b.s.visible = i >= n; });
      spoon.position.set(1.6, 4.2 + Math.abs(Math.sin(T * 6)) * .8, -1.2);
      idlePose(gm, T); gm.armL.rotation.z = -.4; gm.setFace('calm'); gm.armR.rotation.x = -1.4;
      const k = ease(seg(T, 12.4, 15.15)); look(camera, lerp(-2, 2, k), lerp(7.5, 8, k), lerp(12, 10, k), 0, 4.6, -1);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 12.5, 'PULLED OVER', '#ffffff', .13, true, 1.3), ...P(T, 13.8, '3 BOWLS OF SOUP', '#ff9a3a', .13, true)] };
    }
  };
});

// ---------- 6. Police cars are scooters (15.15 - 17.5) ----------
S(15.15, 17.5, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const sc = scooter(scene); sc.rotation.y = Math.PI / 2;
  const sc2 = scooter(scene); sc2.rotation.y = Math.PI / 2;
  return {
    ...sh, update(T) {
      const x = lerp(-10, 14, seg(T, 15.15, 17.5)); sc.position.set(x, 0, 12); sc2.position.set(x - 6, 0, 15);
      [sc, sc2].forEach((s, i) => { s.userData.siren(T + i * .3); s.userData.pose(T); s.userData.c.setFace('determined'); s.userData.c.head.rotation.y = -.6; });
      look(camera, x + 4, 3.5, 22, x - 1, 3, 12);
      sh.focus(x, 0, 12);
      return { speed: .6, popups: [...P(T, 15.25, 'POLICE CARS:', '#ffffff', .13, true, 1.0), ...P(T, 16.2, 'SCOOTERS!', '#7fd0ff', .13, true)] };
    }
  };
});

// ---------- 7. Jail = cozy living room (17.5 - 21.85) ----------
S(17.5, 21.85, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.3, hemi: 1.2, shadowSize: 14 }); const { scene, camera } = sh;
  const ft = checkerTex('#c8a070', '#b08858', 8); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0xf6c8d8, new THREE.MeshStandardMaterial({ map: ft }));
  // fireplace
  box(scene, 7, 6, 1.6, 0xb5452f, 0, 3, -11.2, .1); box(scene, 4, 3, 1, 0x1a1a1a, 0, 1.6, -10.6, .1);
  const fire = new THREE.PointLight(0xff8a30, 40, 16); fire.position.set(0, 2, -9); scene.add(fire);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(.9, 2, 8), new THREE.MeshBasicMaterial({ color: 0xffa030 })); fl.position.set(0, 1.4, -10.3); scene.add(fl);
  const bars = new THREE.Group(); scene.add(bars); for (let i = 0; i < 7; i++) box(bars, .25, 12, .25, 0x888888, -11 + i * .9, 6, -6, .05);
  const s = sign('JAIL', 4, 1.3, '#1b2a6b', '#ffffff'); s.position.set(-8.5, 9, -11.8); scene.add(s);
  const pr = []; [[-3.5, -2], [0, -1.2], [3.5, -2]].forEach(([x, z], i) => { const c = makeChar({ skin: pick([SKINS.light, SKINS.brown, SKINS.tan]), shirt: [0x3fae6a, 0xffd23a, 0x9b6bd6][i], pants: 0x23314d, hair: pick(['spiky', 'side', 'curly']), face: 'tired' }); c.g.position.set(x, -.6, z); scene.add(c.g); pr.push(c); });
  const sw = pr.map((c, i) => { const m = new THREE.Group(); c.hips.add(m); m.position.set(0, .4, 1.4); box(m, 1.6, 1.2, .2, [0xff5fa2, 0x7fd0ff, 0xffd23a][i], 0, 0, 0, .1); return m; });
  const balls = [yarn(scene, -3.5, .5, .5, 0xff5fa2), yarn(scene, 0, .5, 1.3, 0x7fd0ff), yarn(scene, 3.5, .5, .5, 0xffd23a)];
  const gm = granny({ face: 'calm' }); gm.g.position.set(7, -.4, 2); gm.g.rotation.y = -1.0; scene.add(gm.g);
  return {
    ...sh, update(T) {
      pr.forEach((c, i) => { resetPose(c); c.legL.rotation.x = -1.4; c.legR.rotation.x = -1.4; c.armL.rotation.x = -1.3 + Math.sin(T * 10 + i) * .15; c.armR.rotation.x = -1.3 - Math.sin(T * 10 + i) * .15; c.setFace(T > 20.2 ? 'shock' : 'tired'); });
      sw.forEach((m, i) => m.scale.set(1, .4 + seg(T, 17.6, 21.8) * .9, 1));
      fire.intensity = 40 + Math.sin(T * 17) * 10; fl.scale.y = 1 + Math.sin(T * 13) * .15;
      resetPose(gm); gm.legL.rotation.x = -1.4; gm.legR.rotation.x = -1.4; gm.hips.rotation.x = Math.sin(T * 2) * .1; gm.setFace('calm');
      const k = ease(seg(T, 17.5, 21.85)); look(camera, lerp(-6, 4, k), lerp(9, 7, k), lerp(16, 13, k), 0, 3, -2);
      sh.focus(0, 0, -2);
      return { popups: [...P(T, 17.6, 'THE JAIL', '#ffffff', .13, true, 1.6), ...P(T, 19.3, 'KNIT SWEATERS', '#ff5fa2', .13, true, 1.6), ...P(T, 20.9, 'SAY SORRY!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 8. Kai (21.85 - 24.7) ----------
S(21.85, 24.7, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const k = makeChar(KAI); k.g.position.set(0, 0, 8); scene.add(k.g);
  const sb = skateboard(scene);
  return {
    ...sh, update(T) {
      idlePose(k, T); k.setFace(T > 23.0 ? 'determined' : 'grin'); k.armR.rotation.x = -1.5; k.armR.rotation.z = .3; k.armL.rotation.z = -.4; k.hips.rotation.y = -.15;
      sb.position.set(2.2, 3.4, 8.8); sb.rotation.set(0, 0, 0); sb.rotation.x = Math.PI / 2 - .2; sb.rotation.z = .15; sb.position.y = 2.6 + 1.5 * 0;
      sb.position.set(2.3, 2.0, 8.6);
      const kk = ease(seg(T, 21.85, 24.7)); look(camera, lerp(-3, 1, kk), lerp(5, 5.8, kk), lerp(19, 15, kk), .6, 4.2, 8);
      sh.focus(0, 0, 8);
      return { popups: [...P(T, 21.95, 'KAI', '#ff7f50', .13, true, 1.4), ...P(T, 23.4, 'FASTER THAN GRANDMAS?', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 9. Skating through the square past NO SKATING (24.7 - 28.75) ----------
S(24.7, 28.75, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  patch(scene, 0, 5, 80, 16, 0xd8c8a8, .025);
  const ns = new THREE.Group(); ns.position.set(8, 0, 2); scene.add(ns); box(ns, .3, 5, .3, 0x666666, 0, 2.5, 0, .05); const s = sign('NO\nSKATING', 3.6, 2.6, '#ffffff', '#e8403a', { border: '#e8403a' }); s.position.set(0, 5.6, 0); ns.add(s);
  const k = makeChar(KAI); scene.add(k.g); const sb = skateboard(scene);
  const ppl = []; [[-14, 0], [-4, -1], [14, 0], [22, -1]].forEach(([x, z]) => { const c = randomChar('shock'); c.g.position.set(x, 0, z); scene.add(c.g); ppl.push(c); });
  const r = rng(2); const pigeons = []; for (let i = 0; i < 6; i++) { const m = box(scene, .7, .5, .5, 0x8c96a8, 0, 0, 0, .15); pigeons.push({ m, x: -2 + r() * 6, z: 6 + r() * 2 }); }
  return {
    ...sh, update(T) {
      const u = seg(T, 24.7, 28.75); const x = lerp(-24, 24, u);
      sb.position.set(x, 0, 7); sb.rotation.y = Math.PI / 2; k.g.position.set(x, 0, 7); k.g.rotation.y = Math.PI / 2; skatePose(k, T); k.setFace(T > 27.4 ? 'grin' : 'determined');
      if (T > 27.5) { k.armR.rotation.z = 2.8; }
      ppl.forEach(c => { resetPose(c); c.g.rotation.y = Math.atan2(x - c.g.position.x, 7 - c.g.position.z); c.armL.rotation.z = -.7; c.armR.rotation.z = .7; });
      pigeons.forEach((p, i) => { const fly = x > p.x - 4; const t = Math.max(0, x - (p.x - 4)) * .15; p.m.position.set(p.x + t * 2, .3 + (fly ? t * 3 : 0), p.z - (fly ? t * 2 : 0)); });
      look(camera, x - 2, 3.5, 18, x + 1.5, 3, 6);
      sh.focus(x, 0, 6);
      return { speed: .7, popups: [...P(T, 24.85, 'SKATING!', '#7fd0ff', .13, true, 2.6), ...P(T, 27.6, 'NO SKATING?', '#ff3b30', .13, true)] };
    }
  };
});

// ---------- 10. Grabbed the last cookie (28.75 - 31.45) ----------
S(28.75, 31.45, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const bk = bakery(scene, 0, -2);
  const ck = cookie(scene, .9); const label = sign('LAST ONE!', 2.6, .8, '#ffd23a', '#7a4a00'); label.position.set(-1, 3.0, 3.75); scene.add(label);
  const k = makeChar(KAI); scene.add(k.g); const sb = skateboard(scene);
  return {
    ...sh, update(T) {
      const u = seg(T, 28.8, 30.8); const x = lerp(-14, 10, u);
      k.g.position.set(x, 0, 7); k.g.rotation.y = Math.PI / 2; sb.position.set(x, 0, 7); sb.rotation.y = Math.PI / 2; skatePose(k, T);
      const grabT = 29.8; const grabbed = T > grabT;
      if (Math.abs(x - (-1)) < 3) { k.armL.rotation.z = 0; k.armL.rotation.x = -1.6; k.hips.rotation.y = -.3; }
      if (!grabbed) { ck.position.set(-1, 3.3, 3.2); ck.rotation.set(0, 0, T); } else { ck.position.set(x + .3, 4.8, 7.9); ck.rotation.set(0, T * 4, 0); k.armL.rotation.x = -2.8; k.setFace('grin'); }
      const kk = ease(seg(T, 28.75, 31.45)); look(camera, lerp(-6, 6, kk), lerp(6, 7, kk), lerp(22, 23, kk), lerp(-4, 4, kk), 4, 4);
      sh.focus(0, 0, 4);
      return { popups: [...P(T, 28.9, 'LAST COOKIE', '#ffd23a', .13, true, 1.1), ...P(T, 29.85, 'GRABBED!', '#ff7f50', .13, true)] };
    }
  };
});

// ---------- 11. Big mistake – 50 grandmas turn (31.45 - 35.6) ----------
S(31.45, 35.6, () => {
  const W = town({ shadow: 40 }); const { sh, scene } = W; const camera = sh.camera;
  const gs = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const g = granny({ face: 'calm' }); g.g.position.set(-15 + i * 5 + (r % 2) * 2.5, 0, -2 + r * 4); scene.add(g.g); gs.push(g); }
  const k = makeChar(KAI); k.g.position.set(0, 0, 22); scene.add(k.g); const sb = skateboard(scene); sb.position.set(0, 0, 22); sb.rotation.y = Math.PI / 2;
  const ck = cookie(scene, .5);
  return {
    ...sh, update(T) {
      const turn = 32.8 + 0; gs.forEach((g, i) => { idlePose(g, T + i); const u = easeOut(seg(T, turn + (i % 5) * .05, turn + .35 + (i % 5) * .05)); g.g.rotation.y = lerp(Math.PI, Math.atan2(0 - g.g.position.x, 22 - g.g.position.z), u); g.setFace(u > .5 ? 'angry' : 'calm'); });
      resetPose(k); k.hips.position.y = 2.3; k.setFace(T > 31.6 ? 'shock' : 'grin'); k.g.rotation.y = Math.PI; k.armL.rotation.x = -1.6; ck.position.set(1.4, 4.4, 21.2);
      let cp; if (T < 32.8) { const kk = ease(seg(T, 31.45, 32.8)); cp = [lerp(3, 2, kk), 5, lerp(32, 30, kk), 0, 4, 20]; }
      else { const kk = ease(seg(T, 32.8, 35.6)); cp = [lerp(-2, 2, kk), lerp(6, 9, kk), lerp(30, 34, kk), 0, 2.5, 6]; }
      look(camera, ...cp, T > 32.8 && T < 33.4 ? .2 : 0, T); sh.focus(0, 0, 8);
      return { popups: [...P(T, 31.55, 'BIG MISTAKE', '#ff3b30', .13, true, 1.25), ...P(T, 32.85, '50 GRANDMAS', '#7fd0ff', .13, true)] };
    }
  };
});

// ---------- 12. Sirens! Scooters! Needles! (35.6 - 38.6) ----------
S(35.6, 38.6, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const k = makeChar(KAI); scene.add(k.g); const sb = skateboard(scene);
  const scs = []; for (let i = 0; i < 6; i++) { const s = scooter(scene); s.rotation.y = Math.PI / 2; scs.push(s); }
  const nd = needles(scene, 14);
  return {
    ...sh, update(T) {
      const x = lerp(-10, 30, seg(T, 35.6, 38.6));
      k.g.position.set(x, 0, 12); k.g.rotation.y = Math.PI / 2; sb.position.set(x, 0, 12); sb.rotation.y = Math.PI / 2; skatePose(k, T * 2); k.setFace('shock'); k.head.rotation.y = -1.2;
      scs.forEach((s, i) => { s.position.set(x - 9 - (i % 3) * 5, 0, 9 + Math.floor(i / 3) * 5 + (i % 2)); s.userData.siren(T + i * .2); s.userData.pose(T); const c = s.userData.c; c.setFace('angry'); c.armR.rotation.x = T > 37.2 ? -2.8 + Math.sin(T * 12) * .3 : -1.2; });
      nd(T, x - 10, x + 2, T > 37.2);
      look(camera, x - 2, 4.5, 32, x - 3.5, 3.5, 11, .08, T);
      sh.focus(x - 4, 0, 11);
      return { speed: .8, popups: [...P(T, 35.7, 'SIRENS!', '#ff3b30', .13, true, .75), ...P(T, 36.4, 'SCOOTERS!', '#7fd0ff', .13, true, .85), ...P(T, 37.25, 'FLYING NEEDLES!', '#ff5fa2', .13, true)] };
    }
  };
});

// ---------- 13. Jump over fruit stand (38.6 - 40.35) ----------
S(38.6, 40.35, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const st = new THREE.Group(); st.position.set(0, 0, 10); scene.add(st);
  box(st, 6, 2.6, 3, 0x8a5a3a, 0, 1.3, 0, .1);
  const r = rng(6); for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.4, 10, 8), M([0xff3b30, 0xffa030, 0x9cff4a, 0xffe040][i % 4])); m.position.set(-2.5 + (i % 8) * .7, 2.9 + Math.floor(i / 8) * .3, -1 + Math.floor(i / 8) * .8); st.add(m); }
  const aw = box(st, 6.6, .3, 3.4, 0x3fae6a, 0, 6, -.6, .05); [-3, 3].forEach(x => box(st, .2, 6, .2, 0x666666, x, 3, -1.5, .03));
  const k = makeChar(KAI); scene.add(k.g); const sb = skateboard(scene);
  const vendor = makeChar({ skin: SKINS.brown, shirt: 0xffffff, pants: 0x23314d, hair: 'bald', mustache: true, face: 'shock' }); vendor.g.position.set(1.5, 0, 6.5); scene.add(vendor.g);
  return {
    ...sh, update(T) {
      const u = seg(T, 38.6, 40.35); const x = lerp(-14, 14, u); const air = clamp(1 - Math.pow((x / 7), 2), 0, 1);
      const y = air * 5.0;
      k.g.position.set(x, y, 10); k.g.rotation.y = Math.PI / 2; sb.position.set(x, y, 10); sb.rotation.y = Math.PI / 2; sb.rotation.z = air > 0 ? -Math.sin(u * 30) * .3 : 0;
      skatePose(k, T); if (air > 0) { k.legL.rotation.x = -.8; k.legR.rotation.x = -.8; k.armL.rotation.z = -2.6; k.armR.rotation.z = 2.6; } k.setFace(air > 0 ? 'grin' : 'determined');
      idlePose(vendor, T); vendor.armL.rotation.z = -2.6; vendor.armR.rotation.z = 2.6; vendor.g.rotation.y = Math.PI * 0;
      look(camera, x * .3, 5, 30, x * .6, 6, 10);
      sh.focus(0, 0, 10);
      return { popups: [...P(T, 38.7, 'JUMP!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 14. Grind down a railing (40.35 - 41.5) ----------
S(40.35, 41.5, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  // stairs
  for (let i = 0; i < 8; i++) box(scene, 8, 1 + i * .7, 1.6, 0xd8d0c0, -i * 1.6, (1 + i * .7) / 2, 6, .05);
  const rail = new THREE.Group(); rail.position.set(-5.6, 0, 8.6); scene.add(rail);
  const len = Math.hypot(12.8, 5); const bar = box(rail, len, .25, .25, 0xffd23a, 0, 0, 0, .05); rail.rotation.z = -Math.atan2(5, 12.8); rail.position.y = 5.0;
  [-4, 0, 4].forEach(x => { box(scene, .2, 2.4, .2, 0x888888, x - 5.6, 3.6 + (-x / 12.8) * 5 - 1.2, 8.6, .03); });
  const k = makeChar(KAI); scene.add(k.g); const sb = skateboard(scene);
  const sp = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.15, 0), new THREE.MeshBasicMaterial({ color: 0xffe080 })); scene.add(m); sp.push(m); }
  return {
    ...sh, update(T) {
      const u = seg(T, 40.35, 41.5); const x = lerp(-12, 2, u); const y = 5.0 + 2.5 + (-(x + 5.6) / 12.8) * 5 - .3;
      k.g.position.set(x, y - .45, 8.6); k.g.rotation.y = Math.PI / 2; sb.position.set(x, y - .45, 8.6); sb.rotation.set(0, Math.PI / 2, 0); sb.rotation.x = 0; sb.rotation.order = 'YXZ'; sb.rotation.x = Math.atan2(5, 12.8);
      skatePose(k, T); k.setFace('determined');
      sp.forEach((m, i) => { const a = (T * 20 + i) % 1; m.position.set(x - a * 2, y - .4 + Math.sin(i * 3) * a, 8.6 + Math.cos(i * 2) * a); });
      look(camera, x + 2, y + 2, 24, x, y + 2, 8.6);
      sh.focus(x, 0, 8);
      return { speed: .6, popups: [...P(T, 40.4, 'GRIND!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 15. Dove into a laundry basket (41.5 - 43.45) ----------
S(41.5, 43.45, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const bk = new THREE.Group(); bk.position.set(0, 0, 8); scene.add(bk);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.2, 3, 20, 1, true), M(0xd8b070, { side: THREE.DoubleSide })); b.position.y = 1.5; b.castShadow = true; bk.add(b);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, .2, 20), M(0xc8a060)); bot.position.y = .1; bk.add(bot);
  const cloth = []; [0xff5fa2, 0x7fd0ff, 0xffffff, 0xffd23a, 0x9cff9c].forEach((c, i) => cloth.push(box(bk, 1.6, .6, 1.2, c, (i - 2) * .7, 2.6, (i % 2 - .5) * 1.2, .25)));
  const line = box(scene, 30, .08, .08, 0xffffff, 0, 9, 4, .02);
  const k = makeChar(KAI); scene.add(k.g); const sb = skateboard(scene);
  const flying = []; for (let i = 0; i < 6; i++) flying.push(box(scene, 1.4, .3, 1.0, [0xff5fa2, 0x7fd0ff, 0xffffff][i % 3], 0, 0, 0, .1));
  return {
    ...sh, update(T) {
      const u = seg(T, 41.5, 42.5); const x = lerp(-12, 0, u); const y = u < 1 ? Math.sin(u * Math.PI) * 5 + (1 - u) * 0 : 0;
      const inBasket = T > 42.5;
      k.g.visible = !inBasket; if (!inBasket) { k.g.position.set(x, y + (u > .5 ? -u * 2 : 0), 8); k.g.rotation.set(0, Math.PI / 2, 0); resetPose(k); k.armL.rotation.z = -2.9; k.armR.rotation.z = 2.9; k.hips.rotation.x = u * 1.4; k.setFace('shock'); }
      sb.position.set(lerp(-12, 6, seg(T, 41.5, 43.2)), 0, 9.5); sb.rotation.y = Math.PI / 2;
      flying.forEach((m, i) => { const t = T - 42.5; m.visible = t > 0; const a = i / 6 * Math.PI * 2; m.position.set(Math.cos(a) * t * 4, Math.max(.2, 3 + 7 * t - 9 * t * t), 8 + Math.sin(a) * t * 4); m.rotation.set(t * 5, t * 3, 0); });
      bk.scale.set(1 + (inBasket ? Math.max(0, .2 - (T - 42.5)) : 0), 1, 1);
      const kk = ease(seg(T, 41.5, 43.45)); look(camera, lerp(-4, 2, kk), lerp(5, 7, kk), lerp(20, 16, kk), 0, 2.5, 8);
      sh.focus(0, 0, 8);
      return { popups: [...P(T, 41.6, 'DIVE!', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 16. Silence... peek (43.45 - 46.0) ----------
S(43.45, 46.0, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const bk = new THREE.Group(); bk.position.set(0, 0, 8); scene.add(bk);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.2, 3, 20, 1, true), M(0xd8b070, { side: THREE.DoubleSide })); b.position.y = 1.5; bk.add(b);
  const lid = box(bk, 4.4, .4, 3.4, 0xff5fa2, 0, 3.2, 0, .2);
  const k = makeChar(KAI); k.g.position.set(0, -2.2, 8); scene.add(k.g);
  return {
    ...sh, update(T) {
      const peek = easeOut(seg(T, 44.9, 45.6)); k.g.position.y = -4.2 + peek * 1.9; resetPose(k); k.setFace(peek > .5 ? 'shock' : 'neutral'); k.head.rotation.y = Math.sin(T * 4) * .5 * peek;
      lid.position.y = 3.2 + peek * 1.6; lid.rotation.z = peek * .3;
      const kk = ease(seg(T, 43.45, 46.0)); look(camera, lerp(-6, -1, kk), lerp(6, 4.4, kk), lerp(20, 13, kk), 0, 3, 8);
      sh.focus(0, 0, 8);
      return { vignette: .45, popups: [...P(T, 43.6, 'SILENCE...', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 17. Grandma Rose, police chief, holding the cookie (46.0 - 50.1) ----------
S(46.0, 50.1, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const rose = granny({ rose: true, skin: SKINS.dark, hairColor: 0xf2f2f2, face: 'angry' }); rose.g.position.set(0, 0, 3.5); scene.add(rose.g);
  const ck = cookie(scene, .55);
  const bk = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.2, 3, 20, 1, true), M(0xd8b070, { side: THREE.DoubleSide })); bk.position.set(0, 1.5, 8); scene.add(bk);
  const k = makeChar(KAI); k.g.position.set(0, -2.3, 8); k.g.rotation.y = Math.PI; scene.add(k.g);
  const back = []; for (let i = 0; i < 8; i++) { const g = granny({ face: 'angry' }); g.g.position.set(-10 + i * 2.8, 0, -2 - (i % 2) * 2); scene.add(g.g); back.push(g); }
  return {
    ...sh, update(T) {
      idlePose(rose, T); rose.armR.rotation.x = -1.6; rose.armL.rotation.z = -.3; rose.setFace(T > 48.0 ? 'determined' : 'angry');
      ck.position.set(1.5, 4.3, 4.8); ck.rotation.set(0, 0, T * .5);
      resetPose(k); k.setFace('shock');
      back.forEach((g, i) => { idlePose(g, T + i); g.armL.rotation.z = -.3; });
      let cp; if (T < 47.9) { const kk = ease(seg(T, 46.0, 47.9)); cp = [lerp(0, .5, kk), lerp(3.5, 4.5, kk), lerp(10, 11.5, kk), 0, lerp(3.5, 5.5, kk), 3.5]; }
      else { const kk = ease(seg(T, 47.9, 50.1)); cp = [lerp(1, 2.2, kk), 5.4, lerp(10.5, 9.5, kk), .4, 5.2, 3.5]; }
      look(camera, ...cp); sh.focus(0, 0, 4);
      return { popups: [...P(T, 46.6, 'GRANDMA ROSE', '#ffd23a', .13, true, 1.4), ...P(T, 48.0, 'POLICE CHIEF', '#7fd0ff', .13, true)] };
    }
  };
});

// ---------- 18. She smiled – "like your grandpa" (50.1 - 55.72) ----------
S(50.1, 55.72, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const rose = granny({ rose: true, skin: SKINS.dark, hairColor: 0xf2f2f2, face: 'calm' }); rose.g.position.set(-2.2, 0, 6); rose.g.rotation.y = .9; scene.add(rose.g);
  const k = makeChar(KAI); k.g.position.set(2.4, 0, 6.6); k.g.rotation.y = -.9; scene.add(k.g);
  const ph = new THREE.Group(); scene.add(ph);
  const pt = canvasTex(256, 320, g => { g.fillStyle = '#f6e7c8'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#9fd6f7'; g.fillRect(16, 16, 224, 230); g.fillStyle = '#6a432a'; g.fillRect(104, 60, 48, 46); g.fillStyle = '#ff7f50'; g.fillRect(96, 106, 64, 60); g.fillStyle = '#2b2b2b'; g.fillRect(100, 166, 24, 50); g.fillRect(132, 166, 24, 50); g.fillStyle = '#ffffff'; g.fillRect(64, 112, 32, 16); g.fillRect(160, 112, 32, 16); g.fillStyle = '#16a085'; g.fillRect(70, 216, 116, 12); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(88, 234, 8, 0, 7); g.arc(168, 234, 8, 0, 7); g.fill(); g.fillStyle = '#111'; g.fillRect(112, 76, 6, 8); g.fillRect(138, 76, 6, 8); g.fillStyle = '#5a3825'; g.font = `700 40px ${FONT}`; g.textAlign = 'center'; g.fillText('GRANDPA', 128, 292); });
  box(ph, 2.8, 3.4, .2, 0xc8963e, 0, 0, 0, .05); const pm = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.1), new THREE.MeshStandardMaterial({ map: pt })); pm.position.z = .11; ph.add(pm);
  return {
    ...sh, update(T) {
      idlePose(rose, T); rose.setFace(T > 51.9 ? 'happy' : 'calm');
      const show = T > 53.3; rose.armR.rotation.x = show ? -1.7 : -.2; ph.visible = show; ph.position.set(-.6, 4.4, 8.2); ph.rotation.y = .25; ph.scale.setScalar(easeOut(seg(T, 53.3, 53.6)) + .001);
      idlePose(k, T); k.setFace(T > 50.6 ? (show ? 'shock' : 'neutral') : 'shock');
      let cp; if (!show) { const kk = ease(seg(T, 50.1, 53.3)); cp = [lerp(0, -.5, kk), 5.5, lerp(22, 19, kk), 0, 4.2, 6]; }
      else { const kk = ease(seg(T, 53.3, 55.72)); cp = [lerp(0, .3, kk), 5, lerp(14, 12.5, kk), -.4, 4.5, 7]; }
      look(camera, ...cp); sh.focus(0, 0, 6);
      return { popups: [...P(T, 50.2, 'NO ARREST?!', '#ffffff', .13, true, 1.9), ...P(T, 52.2, 'SHE SMILED...', '#ffd23a', .13, true, 1.1), ...P(T, 53.4, 'LIKE YOUR GRANDPA', '#ff7f50', .13, true)] };
    }
  };
});

// ---------- 19. She was his grandma! (55.72 - 57.9) ----------
S(55.72, 57.9, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const rose = granny({ rose: true, skin: SKINS.dark, hairColor: 0xf2f2f2, face: 'love' }); rose.g.position.set(-1.25, 0, 6); rose.g.rotation.y = 1.0; scene.add(rose.g);
  const k = makeChar(KAI); k.g.position.set(1.25, 0, 6); k.g.rotation.y = -1.0; scene.add(k.g);
  const hT = canvasTex(128, 128, g => { g.fillStyle = '#ff3b6b'; g.beginPath(); g.moveTo(64, 110); g.bezierCurveTo(-10, 60, 20, 0, 64, 36); g.bezierCurveTo(108, 0, 138, 60, 64, 110); g.fill(); });
  const hs = []; for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: hT, transparent: true, depthWrite: false })); scene.add(s); hs.push(s); }
  const conf = confettiSystem(scene, 40, new THREE.Vector3(0, 6, 6));
  return {
    ...sh, update(T) {
      [rose, k].forEach((c, i) => { resetPose(c); c.armL.rotation.x = -1.4; c.armR.rotation.x = -1.4; c.armL.rotation.z = .5; c.armR.rotation.z = -.5; c.setFace('love'); c.hips.position.y = 2 + Math.abs(Math.sin(T * 6)) * .1; });
      hs.forEach((s, i) => { const u = (T * .5 + i / 8) % 1; s.position.set(Math.sin(i * 2.3) * 3, 4 + u * 6, 6 + Math.cos(i * 1.7)); s.scale.setScalar(.8); s.material.opacity = Math.min(1, u * 5, (1 - u) * 4); });
      conf(T - 55.8);
      const kk = ease(seg(T, 55.72, 57.9)); look(camera, lerp(0, 1, kk), lerp(5, 5.5, kk), lerp(15, 13, kk), 0, 4.2, 6);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, 55.8, 'HIS GRANDMA!', '#ff5fa2', .13, true)] };
    }
  };
});

// ---------- 20. End – question (57.9 - end) ----------
S(57.9, TOTAL, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const k = makeChar(KAI); scene.add(k.g); const sb = skateboard(scene);
  const scs = []; for (let i = 0; i < 4; i++) { const s = scooter(scene); s.rotation.y = Math.PI / 2; scs.push(s); }
  const rose = scooter(scene, true, { rose: true, skin: SKINS.dark, hairColor: 0xf2f2f2 }); rose.rotation.y = Math.PI / 2;
  return {
    ...sh, update(T) {
      const x = lerp(-12, 8, seg(T, 57.9, TOTAL));
      k.g.position.set(x, 0, 12); k.g.rotation.y = Math.PI / 2; sb.position.set(x, 0, 12); sb.rotation.y = Math.PI / 2; skatePose(k, T); k.setFace('grin'); k.armR.rotation.z = 2.8;
      rose.position.set(x - 5, 0, 9); rose.userData.siren(T); rose.userData.pose(T); rose.userData.c.setFace('happy');
      scs.forEach((s, i) => { s.position.set(x - 10 - i * 4, 0, 8 + (i % 2) * 5); s.userData.siren(T + i * .3); s.userData.pose(T); s.userData.c.setFace('grin'); });
      look(camera, x + 2, 6, 30, x - 3, 3.5, 10);
      sh.focus(x - 3, 0, 10);
      return { endcard: T - 59.85, popups: T < 59.85 ? [{ text: 'WOULD YOU DARE?', color: '#ffd23a', y: .14, t0: 57.95, big: true }] : [] };
    }
  };
});
