// RC08 – In a town where you can only walk backwards (English, timed to rc08/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, COP, pick, confettiSystem, room, checkerTex } from '../kit.js';

export const TOTAL = 70.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });
const P = (T, t0, text, color, y = .14, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0xf0b23a, 0x4f7fd9, 0xe2725b, 0x3fae6a, 0x9b6bd6, 0x2fa3a8, 0xe8503f];
const FELIX = { skin: SKINS.tan, shirt: 0xf2c230, pants: 0x3b5bdb, hair: 'curly', hairColor: 0x2a1d14, shoes: 0xff5fa2, face: 'happy' };
const MAYOR = { skin: SKINS.brown, shirt: 0x7a1f3d, pants: 0x222222, dress: 0x7a1f3d, hair: 'tophat', shoes: 0x111111, face: 'calm', vest: 0x111111 };

// ---------- helpers ----------
function backWalk(c, T, sp = 9, k = .55) { runPose(c, -T * sp, k); c.hips.rotation.x = -.08; c.head.rotation.x = 0; }
function mirror(c) { // rear-view mirror on the shoulder
  const g = new THREE.Group(); g.position.set(1.1, 4.1, 0); c.hips.add(g);
  box(g, .12, 1.0, .12, 0x333333, 0, .5, 0, .03);
  box(g, .9, .6, .12, 0x222222, 0, 1.2, .1, .06);
  box(g, .76, .46, .05, M(0xcfe9ff, { metalness: .8, roughness: .08 }), 0, 1.2, .18, .02);
  return g;
}
function stroller(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 2.6, 1.4, 1.6, 0x5ab0ff, 0, 1.9, 0, .3);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 10, 0, Math.PI, 0, Math.PI / 2), M(0x2f7bd8, { side: THREE.DoubleSide })); hood.rotation.z = Math.PI / 2; hood.rotation.y = Math.PI / 2; hood.position.set(-.8, 2.5, 0); hood.scale.set(1, 1.1, .8); g.add(hood);
  const wheels = []; [[-1, .8], [1, .8], [-1, -.8], [1, -.8]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(.5, .14, 8, 16), M(0x222222)); w.position.set(x, .6, z); g.add(w); wheels.push(w); });
  box(g, .12, 1.6, .12, 0xc0c0c0, 1.4, 2.8, 0, .04).rotation.z = -.4; box(g, .2, .2, 1.8, 0x222222, 1.75, 3.5, 0, .06);
  const baby = makeChar({ skin: SKINS.pale, shirt: 0xffd6e8, pants: 0xffd6e8, hair: 'bald', face: 'happy' }); baby.g.scale.setScalar(.36); baby.g.position.set(.1, 1.7, 0); baby.g.rotation.y = Math.PI / 2; g.add(baby.g);
  g.userData = { baby, roll: d => wheels.forEach(w => w.rotation.z = -d / .5) };
  return g;
}
function pillowLamp(parent, x, z) { lamp(parent, x, z); box(parent, 1.2, 2.4, 1.2, 0xffffff, x, 2.6, z, .5); box(parent, 1.25, .3, 1.25, 0xff9ac0, x, 2.6, z, .1); }
function mailbox(parent, x, z, col, num) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, .3, 2.6, .3, 0x6b4a2f, 0, 1.3, 0, .05); box(g, 1.2, 1, 1.6, col, 0, 3, 0, .3);
  const s = sign(String(num), 1.0, .7, '#ffffff', '#111111', { border: '#111111' }); s.position.set(0, 3, .82); g.add(s); return g;
}
function fruitStand(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 5, .4, 2.6, 0x8a5a3a, 0, 2.4, 0, .06); [-2.2, 2.2].forEach(x => box(g, .3, 2.4, .3, 0x6b4a2f, x, 1.2, 0, .04));
  const aw = box(g, 5.6, .3, 3.2, 0xe8503f, 0, 5, 0, .05); [-2.4, 2.4].forEach(x => box(g, .2, 2.6, .2, 0xf2f2f2, x, 3.7, -1.2, .04));
  const fruits = []; const r = rng(4); const cols = [0xff3b30, 0xffa020, 0xffd23a, 0x3dd16b, 0x9b3bd6];
  for (let i = 0; i < 18; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.32, 10, 8), M(cols[i % 5])); const p = new THREE.Vector3(-2 + (i % 6) * .8, 2.9 + Math.floor(i / 6) * .35, -.6 + (Math.floor(i / 6)) * .5); f.position.copy(p); f.castShadow = true; g.add(f); fruits.push({ f, p, v: new THREE.Vector3((r() - .5) * 10, 5 + r() * 8, (r() - .2) * 8) }); }
  g.userData.burst = (u) => fruits.forEach(o => { if (u < 0) { o.f.position.copy(o.p); return; } const y = o.p.y + o.v.y * u - 12 * u * u; o.f.position.set(o.p.x + o.v.x * u, Math.max(.3, y), o.p.z + o.v.z * u); });
  return g;
}
function fountain(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.8, 1.2, 24), M(0xcfcfcf)); rim.position.y = .6; rim.castShadow = rim.receiveShadow = true; g.add(rim);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, .2, 24), M(0x3aa0e8, { roughness: .2 })); w.position.y = 1.15; g.add(w);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.5, .7, 3, 12), M(0xcfcfcf)); col.position.y = 2.2; g.add(col);
  const drops = []; for (let i = 0; i < 22; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), M(0x6fc3ff, { roughness: .1, transparent: true, opacity: .85 })); g.add(d); drops.push(d); }
  g.userData.drops = (T, splash = -1) => drops.forEach((d, i) => { const a = i * 2.4; if (splash >= 0 && i > 10) { const u = splash; d.position.set(Math.cos(a) * (1 + u * 6), 1.2 + u * 9 - u * u * 14, Math.sin(a) * (1 + u * 6)); d.visible = d.position.y > .5; } else { d.visible = true; const u = (T * .9 + i / 22) % 1; d.position.set(Math.cos(a) * u * 3, 3.8 + Math.sin(u * Math.PI) * 2 - u * 2.3, Math.sin(a) * u * 3); } });
  return g;
}
function alarmPole(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, .4, 8, .4, 0x555a60, 0, 4, 0, .05);
  const l = box(g, 1.2, 1.2, 1.2, new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: 0 }), 0, 8.4, 0, .3);
  g.userData.blink = k => { l.material.emissiveIntensity = k * 3; };
  return g;
}
function chain(parent) { // golden mayor chain
  const g = new THREE.Group(); parent.add(g);
  const t = new THREE.Mesh(new THREE.TorusGeometry(1.05, .13, 8, 24), M(0xffcc33, { metalness: .8, roughness: .25 })); t.rotation.x = Math.PI / 2 - .35; g.add(t);
  const med = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .12, 20), M(0xffcc33, { metalness: .8, roughness: .2 })); med.rotation.x = Math.PI / 2; med.position.set(0, -.45, .75); g.add(med);
  return g;
}

// ---------- worlds ----------
function townWorld(o = {}) {
  const sh = makeShell({ shadowSize: o.shadow ?? 40, sky: 0xa6dcff, fog: [150, 480] }); const { scene } = sh;
  ground(scene, 0xd8c9a8, 1200);
  patch(scene, 0, 14, 1200, 10, 0x5f6670, .02); for (let x = -400; x < 400; x += 8) patch(scene, x, 14, 3.5, .35, 0xffffff, .03);
  for (let i = 0; i < 14; i++) { const x = -78 + i * 12; building(scene, x, -12, 11, 13 + (i * 7) % 9, 10, COLS[i % 7]); }
  for (let i = 0; i < 12; i++) building(scene, -70 + i * 13, 44, 12, 12 + (i * 3) % 9, 10, COLS[(i + 3) % 7]);
  [-30, -6, 18, 42].forEach(x => tree(scene, x, -3, 0x3fae4a, .9));
  const nf = sign('NO WALKING\nFORWARD!', 6, 3.2, '#d6332f', '#ffffff'); nf.position.set(-14, 7, -5.8); scene.add(nf); box(scene, .3, 6, .3, 0x333333, -14, 3, -6, .04);
  return { sh, scene };
}
function hillWorld() {
  const sh = makeShell({ shadowSize: 60, sky: 0xa6dcff, fog: [160, 500] }); const { scene } = sh;
  ground(scene, 0x7cc35a, 1200).position.y = -8;
  const plat = new THREE.Mesh(new THREE.BoxGeometry(300, 8, 200), M(0xd8c9a8)); plat.position.set(-150, -4, 0); plat.receiveShadow = true; scene.add(plat);
  const L = Math.hypot(40, 8); const ramp = new THREE.Mesh(new THREE.PlaneGeometry(L, 12), M(0x5f6670, { roughness: .95 })); ramp.rotation.x = -Math.PI / 2; ramp.rotation.y = 0; ramp.position.set(20, -4, 0); ramp.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -Math.atan2(8, 40)); ramp.receiveShadow = true; scene.add(ramp);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(L, 200), M(0x6cb84a, { roughness: .95 })); grass.rotation.x = -Math.PI / 2; grass.position.set(20, -4.05, 0); grass.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -Math.atan2(8, 40)); grass.receiveShadow = true; scene.add(grass);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(22, 400), M(0x2e8fe0, { roughness: .15 })); river.rotation.x = -Math.PI / 2; river.position.set(52, -7.9, 0); scene.add(river);
  patch(scene, 41.5, 0, 1.2, 400, 0xcbb894, -7.92);
  for (let i = 0; i < 8; i++) building(scene, -14 - i * 12, -18, 10, 12 + (i * 5) % 8, 10, COLS[i % 7]);
  for (let i = 0; i < 6; i++) building(scene, -14 - i * 12, 20, 10, 10 + (i * 3) % 7, 10, COLS[(i + 2) % 7]);
  for (let i = 0; i < 5; i++) { const t = tree(scene, 75 + i * 8, -20 + i * 10, 0x3fae4a, 1); t.position.y = -8; }
  const hs = sign('RIVER', 3.4, 1.3, '#2e8fe0', '#ffffff'); hs.position.set(38, -4, -8); hs.rotation.y = -.5; scene.add(hs); box(scene, .2, 3, .2, 0x333333, 38, -6.5, -8.1, .03);
  return { sh, scene };
}
const hillY = x => x <= 0 ? 0 : x >= 40 ? -8 : -x * 8 / 40;

// ---------- 1. Hook: everyone walks backwards (0 - 4.72) ----------
S(0, 4.72, () => {
  const W = townWorld(); const { sh, scene } = W; const camera = sh.camera;
  const ppl = []; for (let i = 0; i < 9; i++) { const c = randomChar(['happy', 'calm', 'grin', 'happy', 'calm', 'happy', 'grin', 'calm', 'happy'][i]); scene.add(c.g); mirror(c); ppl.push({ c, x: -20 + i * 5, z: 2 + (i % 3) * 3.2, d: i % 2 ? 1 : -1 }); }
  return {
    ...sh, update(T) {
      ppl.forEach((p, i) => { const x = p.x + p.d * T * 1.8; p.c.g.position.set(x, 0, p.z); p.c.g.rotation.y = p.d > 0 ? -Math.PI / 2 : Math.PI / 2; backWalk(p.c, T + i); });
      const k = ease(T / 4.72); look(camera, lerp(-4, 4, k), lerp(9, 6, k), lerp(34, 26, k), 0, 4, 2);
      sh.focus(0, 0, 4);
      return { popups: [...P(T, .3, 'BACKWARDS ONLY!', '#ffd23a', .14, true), ...P(T, 2.9, 'FORWARD = ILLEGAL', '#ff4040', .25)] };
    }
  };
});

// ---------- 2. Mirrors on shoulders (4.72 - 8.24) ----------
S(4.72, 8.24, () => {
  const W = townWorld({ shadow: 18 }); const { sh, scene } = W; const camera = sh.camera;
  const c = randomChar('calm', { shirt: 0x2fa3a8, hair: 'bun', hairColor: 0x8a4b20 }); scene.add(c.g); mirror(c);
  const c2 = randomChar('happy', { shirt: 0xff7f50 }); scene.add(c2.g); mirror(c2);
  return {
    ...sh, update(T) {
      const x = -4 + (T - 4.72) * 1.6; c.g.position.set(x, 0, 6); c.g.rotation.y = -Math.PI / 2; backWalk(c, T); c.head.rotation.y = -.5; c.head.rotation.x = -.15;
      c2.g.position.set(x - 6, 0, 2); c2.g.rotation.y = -Math.PI / 2; backWalk(c2, T + 1);
      const k = ease(seg(T, 4.72, 8.24)); look(camera, x + lerp(9, 6, k), lerp(7, 6.6, k), 6 + lerp(-6, -3, k), x + .8, 5.6, 6);
      sh.focus(x, 0, 6);
      return { popups: P(T, 5.5, 'SHOULDER MIRRORS!', '#cfe9ff', .14, true) };
    }
  };
});

// ---------- 3. Pillows on lamp posts (8.24 - 12.2) ----------
S(8.24, 12.2, () => {
  const W = townWorld({ shadow: 18 }); const { sh, scene } = W; const camera = sh.camera;
  pillowLamp(scene, 0, 6); pillowLamp(scene, 12, 6);
  const c = randomChar('happy', { shirt: 0x9b6bd6, hair: 'spiky' }); scene.add(c.g); mirror(c);
  return {
    ...sh, update(T) {
      const hitT = 10.6; let x;
      if (T < hitT) { x = -7 + (T - 8.24) * (6.1 / (hitT - 8.24)); backWalk(c, T); c.setFace('happy'); }
      else { const u = T - hitT; x = -.9 - Math.sin(Math.min(u, .5) / .5 * Math.PI) * .6 - Math.min(u, .5) * .4; resetPose(c); c.hips.rotation.z = Math.sin(u * 14) * .12 * Math.exp(-u * 3); c.setFace(u < .8 ? 'shock' : 'grin'); c.armL.rotation.z = -.4; c.armR.rotation.z = .4; }
      c.g.position.set(x - 1.3, 0, 6); c.g.rotation.y = -Math.PI / 2; c.g.rotation.y = Math.PI / 2;
      // walking backwards toward +x: face -x
      c.g.position.x = T < hitT ? -9 + (T - 8.24) * (7.2 / (hitT - 8.24)) : -1.8 - Math.sin(Math.min(T - hitT, .4) / .4 * Math.PI) * .8;
      const k = ease(seg(T, 8.24, 12.2)); look(camera, lerp(-2, 1, k), lerp(5.5, 5, k), lerp(20, 15, k), -1.5, 3.4, 6, T > hitT && T < hitT + .3 ? .15 : 0, T);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, 8.9, 'PILLOWS!', '#ffffff', .14, true, 1.65), ...P(T, hitT, 'BONK!', '#ff9ac0', .14, true)] };
    }
  };
});

// ---------- 4. Mail lady, wrong house (12.2 - 15.45) ----------
S(12.2, 15.45, () => {
  const W = townWorld({ shadow: 20 }); const { sh, scene } = W; const camera = sh.camera;
  const boxes = [mailbox(scene, -6, 3, 0x2f7bd8, 12), mailbox(scene, 0, 3, 0xe8503f, 14), mailbox(scene, 6, 3, 0x3fae6a, 16)];
  const ml = makeChar({ skin: SKINS.light, shirt: 0x4f7fd9, pants: 0x23314d, hair: 'cap', capColor: 0x2f5bd8, face: 'happy' }); scene.add(ml.g); mirror(ml);
  const bag = box(ml.hips, .9, 1.1, 1.4, 0x8a5a3a, 1.2, .6, 0, .2);
  const letter = box(scene, .9, .6, .06, 0xffffff, 0, 0, 0, .02); const s1 = sign('TO: No. 16', 3, 1, '#ffffff', '#111111', { border: '#e8503f' }); s1.scale.setScalar(.33); letter.add(s1); s1.position.z = .05;
  return {
    ...sh, update(T) {
      const stopT = 13.6; const x = T < stopT ? -8 + (T - 12.2) * 5.5 : -8 + (stopT - 12.2) * 5.5;
      ml.g.position.set(x, 0, 6.2); ml.g.rotation.y = Math.PI / 2 + (T > stopT ? .0 : 0);
      if (T < stopT) backWalk(ml, T); else { resetPose(ml); ml.armL.rotation.x = -2.1; ml.setFace(T > 14.5 ? 'grin' : 'happy'); }
      // letter drops into mailbox 14 (wrong) from her hand behind her back
      const hand = new THREE.Vector3(x - 1.5, 3.2, 6.2);
      const u = seg(T, 13.9, 14.5); letter.position.lerpVectors(hand, new THREE.Vector3(0, 3.2, 3.6), ease(u)); letter.rotation.set(0, 0, 0); letter.visible = T < 14.55;
      const k = ease(seg(T, 12.2, 15.45)); look(camera, lerp(4, 2, k), lerp(6, 5.4, k), lerp(20, 16, k), lerp(-1, 0, k), 3, 4);
      sh.focus(0, 0, 4);
      return { popups: P(T, 14.55, 'WRONG HOUSE!', '#ff4040', .14, true) };
    }
  };
});

// ---------- 5. Dates back to back (15.45 - 19.5) ----------
S(15.45, 19.5, () => {
  const sh = makeShell({ sky: 0xffd6b0, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 15 }); const { scene, camera } = sh;
  const ft = checkerTex('#ffffff', '#ff9ac0', 10); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0xffe6ef, new THREE.MeshStandardMaterial({ map: ft }));
  const tb = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, .2, 24), M(0xffffff)); tb.position.set(0, 3, 0); scene.add(tb); box(scene, .3, 3, .3, 0x333333, 0, 1.5, 0, .05);
  const candle = box(scene, .3, .9, .3, 0xfff6e0, 0, 3.55, 0, .05); const flame = new THREE.Mesh(new THREE.SphereGeometry(.15, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb030 })); flame.position.set(0, 4.15, 0); scene.add(flame);
  const rose = box(scene, .12, 1.0, .12, 0x2f8a3a, .8, 3.6, .3, .03); const rb = box(scene, .4, .4, .4, 0xe8203a, .8, 4.15, .3, .15);
  const a = makeChar({ skin: SKINS.light, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'side', hairColor: 0x5a3825, face: 'happy', tie: 0xe8203a });
  const b = makeChar({ skin: SKINS.tan, shirt: 0xff5fa2, pants: 0xff5fa2, dress: 0xff5fa2, hair: 'long', hairColor: 0x2a1d14, face: 'love' });
  [a, b].forEach((c, i) => { scene.add(c.g); const ch = new THREE.Group(); scene.add(ch); box(ch, 2.2, .3, 2.2, 0x8a5a3a, 0, 2.2, 0, .05); box(ch, 2.2, 2.4, .3, 0x8a5a3a, 0, 3.4, i ? 1.1 : -1.1, .05); [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]].forEach(([x, z]) => box(ch, .2, 2.2, .2, 0x6b4a2f, x, 1.1, z, .03)); ch.position.set(0, 0, i ? -3.2 : 3.2); c.g.position.set(0, .25, i ? -3.2 : 3.2); c.g.rotation.y = i ? Math.PI : 0; });
  return {
    ...sh, update(T) {
      [a, b].forEach((c, i) => { resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -1.5; c.hips.position.y = 1.1; c.g.position.y = .9; c.head.rotation.y = Math.sin(T * 1.5 + i) * .35; });
      a.armR.rotation.x = -1.2 + Math.sin(T * 3) * .1; a.setFace(T > 18 ? 'tired' : 'happy'); b.setFace(T > 18 ? 'tired' : 'love');
      flame.scale.y = 1 + Math.sin(T * 20) * .2;
      const k = ease(seg(T, 15.45, 19.5)); look(camera, lerp(14, 12, k), lerp(6, 7, k), lerp(4, 2, k), 0, 3.6, 0);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 16.3, 'DATE NIGHT', '#ff5fa2', .14, true, 1.6), ...P(T, 17.9, 'BACK TO BACK!', '#ffffff', .14, true)] };
    }
  };
});

// ---------- 6. Felix, the backwards pro (19.5 - 26.05) ----------
S(19.5, 26.05, () => {
  const W = townWorld({ shadow: 25 }); const { sh, scene } = W; const camera = sh.camera;
  const f = makeChar(FELIX); scene.add(f.g); mirror(f);
  const cones = []; for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.5, 12), M(0xff7f20)); c.position.set(-10 + i * 5, .75, 6 + (i % 2 ? 1.4 : -1.4)); c.castShadow = true; scene.add(c); cones.push(c); }
  const fans = []; for (let i = 0; i < 4; i++) { const c = randomChar('grin'); c.g.position.set(-6 + i * 5, 0, 0); scene.add(c.g); fans.push(c); }
  return {
    ...sh, update(T) {
      const u = T - 19.5; const x = -14 + u * 4.2; const z = 6 + Math.sin(u * 3.2) * 1.4;
      f.g.position.set(x, 0, z); f.g.rotation.y = -Math.PI / 2 + Math.cos(u * 3.2) * .3;
      if (T > 24.6) { f.g.rotation.y += (T - 24.6) * 8; }
      backWalk(f, T, 11, .7); f.setFace(T > 23.0 ? 'grin' : 'happy');
      if (T > 25.3) { cheerPose(f, T); }
      fans.forEach((c, i) => { if (T > 24.8) cheerPose(c, T + i); else idlePose(c, T + i); c.g.rotation.y = .3; });
      if (T < 22.1) { const k = ease(seg(T, 19.5, 22.1)); look(camera, x + lerp(-10, -7, k), lerp(4, 4.5, k), z + lerp(10, 9, k), x, 3.6, z); }
      else { const k = ease(seg(T, 22.1, 26.05)); look(camera, x + lerp(7, 5, k), lerp(6, 5, k), z + lerp(14, 11, k), x, 3.4, z); }
      sh.focus(x, 0, z);
      return { popups: [...P(T, 20.5, 'FELIX', '#f2c230', .14, true, 4.9), ...P(T, 22.9, 'BACKWARDS PRO', '#ffffff', .25, false, 2.6), ...P(T, 25.5, '10/10!', '#3dd16b', .25, true)] };
    }
  };
});

// ---------- 7-10 + 13: the hill (stroller) ----------
const SX = (T) => { // stroller x position along the hill
  if (T < 27.2) return -6;
  if (T < 30.65) { const u = T - 27.2; return -6 + u * u * 1.6 + u * 1.5; }
  // continues slower (camera time), reaches ~39 at 50.0
  const base = -6 + 3.45 * 3.45 * 1.6 + 3.45 * 1.5; return Math.min(39.2, base + (T - 30.65) * 1.05);
};
function hillShot(variant) {
  return () => {
    const W = hillWorld(); const { sh, scene } = W; const camera = sh.camera;
    const st = stroller(scene);
    const f = makeChar(FELIX); scene.add(f.g); mirror(f);
    const mom = makeChar({ skin: SKINS.dark, shirt: 0x16a085, pants: 0x23314d, hair: 'bun', hairColor: 0x111111, face: 'shock' }); scene.add(mom.g); mirror(mom);
    const crowd = []; for (let i = 0; i < 7; i++) { const c = randomChar('happy'); scene.add(c.g); mirror(c); crowd.push(c); }
    const poles = [alarmPole(scene, -12, -7), alarmPole(scene, 6, 8), alarmPole(scene, 22, -8)]; poles.forEach(p => p.visible = false);
    return {
      ...sh, update(T) {
        let out = {};
        const sx = SX(T); st.position.set(sx, hillY(sx) + (sx > 0 && sx < 40 ? 0 : 0), 0); st.rotation.z = sx > 0 && sx < 40 ? -Math.atan2(8, 40) : 0; st.userData.roll(sx); st.rotation.y = Math.PI;
        st.userData.baby.setFace(T > 51.2 ? 'grin' : T > 28 ? 'shock' : 'happy');
        mom.g.position.set(-10, 0, 2.5); mom.g.rotation.y = -Math.PI / 2;
        crowd.forEach((c, i) => { c.g.position.set(-22 + (i % 4) * 4, 0, -5 + Math.floor(i / 4) * 9); c.g.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2; });
        if (variant === 'roll') {
          resetPose(mom); mom.armL.rotation.x = -1.4; mom.armR.rotation.x = -1.4; mom.setFace(T > 27.4 ? 'shock' : 'happy'); if (T > 27.4) { mom.armL.rotation.x = -2.8; mom.armR.rotation.x = -2.8; }
          crowd.forEach((c, i) => idlePose(c, T + i)); f.g.position.set(-30, 0, 4);
          if (T < 28.9) { const k = ease(seg(T, 26.05, 28.9)); look(camera, lerp(-18, -16, k), lerp(5, 6, k), lerp(10, 12, k), lerp(-9, -4, k), 3, 1); }
          else { look(camera, sx + 6, hillY(sx) + 4, 12, sx + 2, hillY(sx) + 1, 0); }
          sh.focus(sx, -2, 0);
          out = { popups: [...P(T, 27.3, 'OH NO!', '#ff4040', .14, true, 1.6), ...P(T, 29.4, 'THE RIVER!', '#2e8fe0', .14, true)], speed: T > 28.9 ? .5 : 0 };
        } else if (variant === 'slow') {
          crowd.forEach((c, i) => { resetPose(c); c.setFace('shock'); c.g.rotation.y = (i % 2 ? Math.PI / 2 : -Math.PI / 2) + Math.min(.6, (T - 30.65) * .15) * (i % 2 ? 1 : -1); c.armL.rotation.z = -.6; c.armR.rotation.z = .6; c.g.position.set(-14 + (i % 4) * 3.5, 0, -2 + Math.floor(i / 4) * 5); });
          resetPose(mom); mom.armL.rotation.x = mom.armR.rotation.x = -2.8; mom.g.rotation.y = -Math.PI / 2 + Math.min(.4, (T - 30.65) * .1);
          f.g.position.set(-30, 0, 4);
          const k = ease(seg(T, 30.65, 34.2)); look(camera, lerp(-6, -8, k), lerp(6, 6.5, k), lerp(19, 21, k), -9, 3.4, 0);
          sh.focus(-10, 0, 0);
          out = { popups: [...P(T, 31.2, 'TURNING...', '#ffffff', .14, false, 1.6), ...P(T, 32.9, 'TOO SLOW!', '#ff4040', .14, true)] };
        } else if (variant === 'breath') {
          f.g.position.set(-8, 0, 6); const turn = ease(seg(T, 35.9, 36.9)); f.g.rotation.y = lerp(-Math.PI / 2 + Math.PI, Math.PI / 2, turn) - Math.PI / 2 + Math.PI / 2;
          f.g.rotation.y = lerp(-Math.PI / 2, Math.PI / 2, turn); // from facing -x (backwards to the river) to facing +x
          resetPose(f); const br = Math.sin(seg(T, 34.3, 35.9) * Math.PI); f.hips.scale.set(1 + br * .08, 1 + br * .05, 1 + br * .08); f.setFace(T < 35.9 ? 'calm' : 'determined');
          crowd.forEach((c, i) => { resetPose(c); c.setFace('shock'); });
          if (T < 35.9) look(camera, -8 - 9.5, 5.8, 6 + 3.5, -8, 4.6, 6); else { const k = ease(seg(T, 35.9, 37.42)); look(camera, lerp(-2, 2, k), lerp(5.2, 4.6, k), lerp(11, 7, k), -8, 4.6, 6, T > 36.7 ? .05 : 0, T); }
          sh.focus(-8, 0, 6);
          out = { popups: [...P(T, 35.0, 'DEEP BREATH...', '#cfe9ff', .14, false, .9), ...P(T, 36.7, 'FORWARD?!', '#ff4040', .14, true)], vignette: .35 };
        } else if (variant === 'steps') {
          let x; if (T < 38.4) x = -8 + easeOut(seg(T, 37.42, 37.9)) * 2.2; else if (T < 39.6) x = -5.8 + easeOut(seg(T, 38.48, 38.95)) * 2.2; else x = -3.6 + (T - 39.6) * 9;
          f.g.position.set(x, hillY(x), 6); f.g.rotation.y = Math.PI / 2; f.g.rotation.z = x > 0 ? -Math.atan2(8, 40) * .5 : 0;
          if (T < 39.6) { runPose(f, (T - 37.42) * 6, .5); f.setFace('determined'); } else { runPose(f, T * 14, 1); f.setFace('determined'); }
          crowd.forEach((c, i) => { resetPose(c); c.setFace('shock'); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
          if (T < 39.6) look(camera, x + 8, 3.6, 6 + 5, x, 3, 6); else look(camera, x - 7, hillY(x) + 4, 6 + 7, x + 2, hillY(x) + 3, 6, .04, T);
          sh.focus(x, 0, 6);
          out = { popups: [...P(T, 37.5, 'ONE STEP', '#ffffff', .14, true, .95), ...P(T, 38.5, 'TWO STEPS', '#ffffff', .14, true, 1.1), ...P(T, 39.9, 'SPRINT!', '#ffd23a', .14, true)], speed: T > 39.6 ? .8 : 0 };
        } else if (variant === 'save') {
          poles.forEach(p => { p.visible = true; p.userData.blink(.3); });
          const fx = T < 49.6 ? lerp(30, 38.4, ease(seg(T, 48.24, 49.6))) : 38.4;
          f.g.position.set(fx, hillY(fx), -2.6); f.g.rotation.y = Math.PI / 2; f.g.rotation.z = fx < 40 ? -Math.atan2(8, 40) : 0;
          if (T < 49.6) { runPose(f, T * 14, 1); f.setFace('determined'); } else { resetPose(f); f.armL.rotation.x = -1.6; f.armR.rotation.x = -1.6; f.hips.rotation.x = .3; f.setFace(T > 51.2 ? 'grin' : 'shock'); }
          const sxx = T < 49.6 ? SX(T) : 38.9; st.position.set(sxx, hillY(sxx), 0); st.userData.roll(sxx);
          if (T > 49.6) { st.rotation.z = -Math.atan2(8, 40) + Math.sin((T - 49.6) * 10) * .05 * Math.exp(-(T - 49.6) * 2); }
          if (T < 49.6) { const k = ease(seg(T, 48.24, 49.6)); look(camera, lerp(28, 34, k), lerp(-1, -3, k), lerp(16, 12, k), lerp(34, 39, k), -5, 1, .05, T); }
          else { const k = ease(seg(T, 49.6, 52.45)); look(camera, lerp(32.5, 33.5, k), lerp(-3.6, -4, k), lerp(8, 6.5, k), 38.6, -5.3, -.4, T < 49.9 ? .12 : 0, T); }
          sh.focus(38, -8, 0);
          out = { popups: [...P(T, 49.7, 'ONE INCH!', '#ff4040', .14, true, 1.5), ...P(T, 51.3, 'SAVED!', '#3dd16b', .14, true)], speed: T < 49.6 ? .6 : 0 };
        }
        return out;
      }
    };
  };
}
S(26.05, 30.65, hillShot('roll'));
S(30.65, 34.2, hillShot('slow'));
S(34.2, 37.42, hillShot('breath'));
S(37.42, 40.85, hillShot('steps'));

// ---------- 11. Alarms + Backwards Police (40.85 - 45.0) ----------
S(40.85, 45.0, () => {
  const W = townWorld({ shadow: 35 }); const { sh, scene } = W; const camera = sh.camera;
  const poles = [alarmPole(scene, -20, 2), alarmPole(scene, 0, 2), alarmPole(scene, 20, 2)];
  const cops = []; for (let i = 0; i < 4; i++) { const c = COP(); scene.add(c.g); mirror(c); cops.push(c); }
  const f = makeChar(FELIX); scene.add(f.g); mirror(f);
  return {
    ...sh, update(T) {
      const bl = Math.sin(T * 18) > 0 ? 1 : .1; poles.forEach(p => p.userData.blink(bl));
      const fx = 10 + (T - 40.85) * 9; f.g.position.set(fx, 0, 8); f.g.rotation.y = Math.PI / 2; runPose(f, T * 14, 1); f.setFace('determined');
      cops.forEach((c, i) => { const x = -6 + (T - 40.85) * 5.5 - i * 3.5; c.g.position.set(x, 0, 6 + (i % 2) * 3.5); c.g.rotation.y = -Math.PI / 2; backWalk(c, T * 1.3 + i, 13, .75); c.head.rotation.y = -.8; });
      if (T < 42.55) { const k = ease(seg(T, 40.85, 42.55)); look(camera, lerp(-4, 0, k), lerp(14, 12, k), lerp(26, 30, k), 4, 6, 4, .08, T); }
      else { const cx = -6 + (T - 40.85) * 5.5; const k = ease(seg(T, 42.55, 45)); look(camera, cx + lerp(9, 7, k), 5.5, 7 + lerp(12, 10, k), cx - 3, 3.5, 7); }
      sh.focus(0, 0, 6);
      return { popups: [...P(T, 41.0, 'ALARM!', '#ff4040', .14, true, 1.6), ...P(T, 42.7, 'BACKWARDS POLICE!', '#4f7fd9', .14, true)], flash: bl > .5 ? .12 : 0, flashColor: '255,40,40' };
    }
  };
});

// ---------- 12. Crashes (45.0 - 48.24) ----------
S(45.0, 48.24, () => {
  const W = townWorld({ shadow: 30 }); const { sh, scene } = W; const camera = sh.camera;
  const fs = fruitStand(scene); fs.position.set(0, 0, 6);
  const fn = fountain(scene, 18, 6);
  const cops = []; for (let i = 0; i < 3; i++) { const c = COP(); scene.add(c.g); mirror(c); cops.push(c); }
  return {
    ...sh, update(T) {
      let out = {};
      if (T < 46.6) { // cop 0 crashes fruit stand
        fs.userData.burst(T > 45.45 ? T - 45.45 : -1);
        const c = cops[0]; const x = T < 45.45 ? -6 + (T - 45) * 9 : -2.2 + Math.min(.6, (T - 45.45)) * 1.5; c.g.position.set(x, 0, 6.3); c.g.rotation.y = -Math.PI / 2;
        if (T < 45.45) backWalk(c, T, 13, .75); else { resetPose(c); c.g.rotation.z = Math.min(1.4, (T - 45.45) * 5); c.setFace('shock'); }
        cops[1].g.visible = cops[2].g.visible = false;
        look(camera, 4, 5, 18, 0, 3, 6, T > 45.45 && T < 45.8 ? .2 : 0, T); sh.focus(0, 0, 6);
        out = { popups: P(T, 45.45, 'SPLAT!', '#ff3b30', .14, true) };
      } else if (T < 47.55) { // cop 1 into fountain
        fs.visible = false; fn.userData.drops(T, T > 46.95 ? T - 46.95 : -1);
        const c = cops[1]; const x = T < 46.95 ? 9 + (T - 46.6) * 14 : 13.5 + Math.min(1, (T - 46.95)) * 2; c.g.position.set(x, T > 46.95 ? Math.max(1.3, 2 - (T - 46.95) * 4) : 0, 6); c.g.rotation.y = -Math.PI / 2;
        if (T < 46.95) backWalk(c, T, 13, .75); else { resetPose(c); c.g.rotation.z = -Math.min(1.5, (T - 46.95) * 6); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.setFace('shock'); }
        cops[0].g.visible = cops[2].g.visible = false;
        look(camera, 20, 6, 20, 16, 2.5, 6, T > 46.95 && T < 47.3 ? .2 : 0, T); sh.focus(16, 0, 6);
        out = { popups: P(T, 46.95, 'SPLASH!', '#6fc3ff', .14, true) };
      } else { // two cops bump into each other
        fs.visible = false; fn.visible = false; cops[1].g.visible = false;
        const meet = 47.85; [cops[0], cops[2]].forEach((c, i) => { c.g.visible = true; const d = i ? 1 : -1; const x = T < meet ? 30 + d * (1.5 + (meet - T) * 10) : 30 + d * (1.5 + Math.min(.8, (T - meet) * 3)); c.g.position.set(x, 0, 6); c.g.rotation.y = d > 0 ? -Math.PI / 2 : Math.PI / 2; if (T < meet) backWalk(c, T + i, 13, .75); else { resetPose(c); c.g.rotation.z = d * Math.min(1.45, (T - meet) * 5); c.setFace('tired'); } });
        look(camera, 30, 4.5, 16, 30, 2.6, 6, T > meet && T < meet + .3 ? .25 : 0, T); sh.focus(30, 0, 6);
        out = { popups: P(T, meet, 'BONK!', '#ffd23a', .14, true) };
      }
      return out;
    }
  };
});
S(48.24, 52.45, hillShot('save'));

// ---------- 14. Black car + mayor (52.45 - 58.35) ----------
S(52.45, 58.35, () => {
  const W = hillWorld(); const { sh, scene } = W; const camera = sh.camera;
  const f = makeChar(FELIX); scene.add(f.g); mirror(f); const st = stroller(scene);
  const car = vehicle(scene, 0x151515, 12); const m = makeChar(MAYOR); scene.add(m.g);
  const sash = box(m.hips, .5, 2.2, .1, 0xffcc33, 0, 1.0, .56, .03); sash.rotation.z = .6;
  return {
    ...sh, update(T) {
      // Felix with stroller at the bottom near the river (y=-8)
      f.g.position.set(36, -8, 3); f.g.rotation.y = -Math.PI / 2 + (T > 54.6 ? Math.min(Math.PI, (T - 54.6) * 4) * 0 : 0); resetPose(f); f.armL.rotation.x = f.armR.rotation.x = -1.3; f.setFace(T > 54 ? 'shock' : 'grin');
      st.position.set(33.5, -8, 3); st.rotation.y = Math.PI; st.userData.baby.setFace('grin');
      const cx = T < 54.3 ? lerp(60, 26, easeOut(seg(T, 52.45, 54.3))) : 26; car.position.set(cx, -8, -6); car.rotation.y = 0;
      let mx = 25, mz = -2.6; if (T > 55.6) { mz = -2.6 + Math.min(4.5, (T - 55.6) * 1.8); mx = 25 + Math.min(6, (T - 55.6) * 2.2); }
      m.g.position.set(mx, -8, mz); m.g.visible = T > 55.5; m.g.rotation.y = Math.atan2(36 - mx, 3 - mz);
      if (T > 55.6) runPose(m, (T - 55.6) * 7, .45); m.setFace('calm');
      if (T < 55.4) { const k = ease(seg(T, 52.45, 55.4)); look(camera, lerp(40, 41, k), lerp(-4, -3.5, k), lerp(16, 15, k), lerp(34, 30, k), -5, -1); }
      else { const k = ease(seg(T, 55.4, 58.35)); look(camera, lerp(34, 36, k), lerp(-3.5, -3, k), lerp(10, 12, k), mx + 1, -4.8, mz); }
      sh.focus(30, -8, 0);
      return { popups: [...P(T, 53.6, 'BLACK CAR...', '#ffffff', .14, false, 2.1), ...P(T, 55.8, 'THE MAYOR!', '#ffcc33', .14, true, 1.6), ...P(T, 57.4, 'WALKING FORWARD?!', '#ff4040', .14, true)], vignette: .25 };
    }
  };
});

// ---------- 15. Mayor whispers (58.35 - 61.25) ----------
S(58.35, 61.25, () => {
  const W = hillWorld(); const { sh, scene } = W; const camera = sh.camera;
  const f = makeChar(FELIX); scene.add(f.g); mirror(f); const m = makeChar(MAYOR); scene.add(m.g);
  const sash = box(m.hips, .5, 2.2, .1, 0xffcc33, 0, 1.0, .56, .03); sash.rotation.z = .6;
  return {
    ...sh, update(T) {
      f.g.position.set(36, -8, 3); f.g.rotation.y = -Math.PI / 2; resetPose(f); f.setFace('shock');
      m.g.position.set(32, -8, 3); m.g.rotation.y = Math.PI / 2; idlePose(m, T); m.setFace(T > 60.2 ? 'grin' : 'happy'); m.armR.rotation.x = -.6;
      const k = ease(seg(T, 58.35, 61.25)); look(camera, lerp(35.8, 35.2, k), lerp(-3, -3.2, k), lerp(10, 8.5, k), 32.8, -3.8, 3);
      sh.focus(34, -8, 3);
      return { popups: [...P(T, 58.5, '30 YEARS...', '#ffffff', .14, true)], vignette: .5 };
    }
  };
});

// ---------- 16. Golden chain, new mayor (61.25 - 65.22) ----------
S(61.25, 65.22, () => {
  const W = hillWorld(); const { sh, scene } = W; const camera = sh.camera;
  const f = makeChar(FELIX); scene.add(f.g); mirror(f); const m = makeChar(MAYOR); scene.add(m.g);
  const sash = box(m.hips, .5, 2.2, .1, 0xffcc33, 0, 1.0, .56, .03); sash.rotation.z = .6;
  const ch = chain(scene); const conf = confettiSystem(scene, 70, new THREE.Vector3(36, -6, 3));
  const crowd = []; for (let i = 0; i < 6; i++) { const c = randomChar('grin'); scene.add(c.g); mirror(c); c.g.position.set(26 + i * 2.2, -8, -4 - (i % 2) * 2.4); crowd.push(c); }
  return {
    ...sh, update(T) {
      f.g.position.set(36, -8, 3); f.g.rotation.y = -Math.PI / 2 + Math.min(Math.PI / 2, seg(T, 63.6, 64.2) * Math.PI / 2) * .8; resetPose(f);
      m.g.position.set(33.2, -8, 3); m.g.rotation.y = Math.PI / 2; resetPose(m); m.setFace('grin');
      const neck = new THREE.Vector3(36, -8 + 4.05, 3); const u = ease(seg(T, 61.6, 62.9));
      ch.position.set(lerp(34.2, neck.x, u), lerp(neck.y + 2.2, neck.y, u) + Math.sin(u * Math.PI) * 1, 3); ch.rotation.y = f.g.rotation.y;
      if (T < 62.9) { m.armL.rotation.x = m.armR.rotation.x = -2.0 + u * .5; f.setFace('shock'); } else { cheerPose(f, T); f.setFace('grin'); m.armR.rotation.z = 2.4; }
      conf(T > 63.7 ? T - 63.7 : -1);
      crowd.forEach((c, i) => { if (T > 63.7) cheerPose(c, T + i); else idlePose(c, T + i); c.g.rotation.y = .3; });
      if (T < 63.6) { const k = ease(seg(T, 61.25, 63.6)); look(camera, lerp(32.5, 33.5, k), lerp(-2.6, -3, k), lerp(13, 11, k), 35, -4.3, 3); }
      else { const k = ease(seg(T, 63.6, 65.22)); look(camera, lerp(35, 34, k), lerp(-3, -1.5, k), lerp(14, 19, k), 35, -4, 2); }
      sh.focus(34, -8, 3);
      return { popups: [...P(T, 62.1, 'GOLDEN CHAIN!', '#ffcc33', .14, true, 2.5), ...P(T, 64.6, 'NEW MAYOR!', '#ffcc33', .14, true)] };
    }
  };
});

// ---------- 17. End: Mayor Felix + question (65.22 - end) ----------
S(65.22, TOTAL, () => {
  const W = townWorld({ shadow: 30 }); const { sh, scene } = W; const camera = sh.camera;
  box(scene, 8, 1.2, 5, 0xc0392b, 0, .6, 6, .1);
  const f = makeChar(FELIX); scene.add(f.g); const ch = chain(f.hips); ch.position.set(0, 2.05, 0);
  const crowd = []; for (let i = 0; i < 10; i++) { const c = randomChar('grin'); scene.add(c.g); c.g.position.set([-15, -9, 9, 15, -21][i % 5], 0, 13 + Math.floor(i / 5) * 4); c.g.rotation.y = Math.PI; crowd.push(c); }
  const conf = confettiSystem(scene, 70, new THREE.Vector3(0, 8, 6));
  const ban = sign('MAYOR FELIX', 10, 2, '#ffcc33', '#7a1f3d'); ban.position.set(0, 11, 2); scene.add(ban); [-4.6, 4.6].forEach(x => box(scene, .3, 11, .3, 0x333333, x, 5.5, 1.9, .04));
  return {
    ...sh, update(T) {
      f.g.position.set(0, 1.2, 6); f.g.rotation.y = 0; cheerPose(f, T * .6); f.setFace('grin');
      crowd.forEach((c, i) => cheerPose(c, T + i)); conf(((T - 65.22) % 2.2));
      const k = ease(seg(T, 65.22, TOTAL)); look(camera, 0, lerp(9.5, 11, k), lerp(24, 29, k), 0, 5.6, 6);
      sh.focus(0, 0, 6);
      return { endcard: T - 66.75, popups: T < 66.75 ? [{ text: 'YOUR FIRST RULE?', color: '#ffcc33', y: .14, t0: 65.3, big: true }] : [] };
    }
  };
});
