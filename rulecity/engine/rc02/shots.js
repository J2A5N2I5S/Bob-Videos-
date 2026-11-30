// RC02 – Town of Runners, Part 2 (English, timed to rc02/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, blitzer, makeShell, look, randomChar, TIM, COP, pick, SK, confettiSystem, dustSystem, trailPuffs } from '../kit.js';

export const TOTAL = 67.6;
export const ENDTEXT = 'FOLLOW FOR PART 3!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });

const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6];
const REDCOP = () => makeChar({ skin: pick(SK), shirt: 0xc8322c, pants: 0x3a1414, hair: 'cap', capColor: 0x7a1010, badge: true, face: 'angry', mustache: Math.random() < .5 });
const MAYOR = () => makeChar({ skin: SKINS.pale, shirt: 0x2b2b2b, pants: 0x2b2b2b, tie: 0xd6332f, hair: 'tophat', mustache: true, face: 'shock' });

function grayCity(scene, x0 = -80, x1 = 80, z = -26) {
  ground(scene, 0x8e97a2);
  for (let x = x0, i = 0; x < x1; x += 13, i++) building(scene, x, z, 12, 16 + (i * 7) % 12, 12, COLS[i % 7]);
}
function greenTown(scene, x0 = -80, x1 = 80, z = -30) {
  for (let x = x0, i = 0; x < x1; x += 18, i++) building(scene, x, z, 14, 10, 12, [0xf2f2f2, 0xffe2c4, 0xd6f0ff, 0xffd6e8][i % 4]);
}
function lightbulb(parent) {
  const g = new THREE.Group(); parent.add(g);
  const b = new THREE.Mesh(new THREE.SphereGeometry(.7, 16, 12), M(0xfff27a, { emissive: 0xffe040, emissiveIntensity: 1.6 })); g.add(b);
  box(g, .55, .5, .55, 0x9aa0a8, 0, -.8, 0, .1);
  const l = new THREE.PointLight(0xfff0a0, 30, 12); g.add(l); return g;
}
function skateboard(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.6, .22, 4.4, 0xff4f7b, 0, .45, 0, .1);
  box(g, 1.2, .05, 3.6, 0x222222, 0, .58, 0, .02);
  [[-.6, 1.4], [.6, 1.4], [-.6, -1.4], [.6, -1.4]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .3, 12), M(0xffd23a)); w.rotation.z = Math.PI / 2; w.position.set(x, .22, z); g.add(w); });
  return g;
}
function skatePose(c, t, k = 1) {
  resetPose(c); c.legL.rotation.z = -.28; c.legR.rotation.z = .28;
  c.armL.rotation.z = -1.1 - Math.sin(t * 3) * .2 * k; c.armR.rotation.z = 1.1 + Math.sin(t * 3 + 1) * .2 * k;
  c.hips.position.y = 1.85 + Math.sin(t * 6) * .05; c.head.rotation.y = -1.2;
}
function snail(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, .9, .5, 3, 0xc9d97a, 0, .25, 0, .25);
  const sh = new THREE.Mesh(new THREE.TorusGeometry(.65, .45, 10, 20), M(0xd98a3a)); sh.position.set(0, 1.2, -.3); sh.rotation.y = Math.PI / 2; sh.castShadow = true; g.add(sh);
  [-.25, .25].forEach(x => { box(g, .1, .8, .1, 0xc9d97a, x, .9, 1.3, .03); const e = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), M(0x111111)); e.position.set(x, 1.35, 1.3); g.add(e); });
  g.scale.setScalar(1.3); return g;
}
function laughPose(c, T, i = 0) { resetPose(c); c.setFace('grin'); c.hips.rotation.x = -.25 + Math.sin(T * 16 + i) * .12; c.armL.rotation.x = c.armR.rotation.x = -.6; c.armL.rotation.z = -.5; c.armR.rotation.z = .5; c.hips.position.y = 2 + Math.abs(Math.sin(T * 16 + i)) * .2; }
function crawlPose(c, ph) {
  resetPose(c); c.hips.rotation.x = Math.PI / 2; c.hips.position.y = .62;
  const s = Math.sin(ph);
  c.armL.rotation.x = -Math.PI / 2 + s * .6; c.armR.rotation.x = -Math.PI / 2 - s * .6;
  c.legL.rotation.x = -s * .35; c.legR.rotation.x = s * .35; c.head.rotation.x = -.9;
}

// ---------- 1. Recap: Tim runs in the runner town (0 - 4.35) ----------
S(0, 4.35, () => {
  const sh = makeShell({ shadowSize: 40 }); const { scene, camera } = sh;
  grayCity(scene); patch(scene, 0, -10, 400, 12, 0xc7c2b8);
  for (let i = 0; i < 10; i++) tree(scene, -60 + i * 14, -15, COLS[i % 7] === 0x3fae6a ? 0x3fae4a : 0xf2c230);
  const sg = sign('NO STOPPING!\n$1000 FINE', 8, 4); sg.position.set(10, 7.5, -6); scene.add(sg); box(scene, .4, 6, .4, 0x333333, 10, 3, -6.2, .05);
  const tim = makeChar({ ...TIM, face: 'grin' }); scene.add(tim.g); tim.g.rotation.y = Math.PI / 2;
  const others = []; for (let i = 0; i < 7; i++) { const c = randomChar('grin'); scene.add(c.g); others.push({ c, x0: -24 + i * 8, z: -4 - (i % 3) * 3, sp: 9 + (i % 4) * 2 }); }
  return {
    ...sh, update(T) {
      const x = -6 + T * 9; tim.g.position.set(x, 0, 0); runPose(tim, T * 14, 1.1);
      others.forEach((o, i) => { o.c.g.position.set(o.x0 + T * o.sp, 0, o.z); o.c.g.rotation.y = Math.PI / 2; runPose(o.c, T * 13 + i, 1); });
      const k = ease(T / 4.35);
      look(camera, x + lerp(-6, 4, k), lerp(4, 5, k), lerp(12, 13, k), x + 1, 4, 0, .05, T); sh.focus(x, 0, 0);
      return { speed: .3, popups: T < 2.6 ? [{ text: 'PART 2', color: '#ffd23a', y: .2, t0: 0.05, big: true }] : [] };
    }
  };
});

// ---------- 2. Jump across the border (4.35 - 8.85) ----------
S(4.35, 8.85, () => {
  const sh = makeShell({ shadowSize: 45, sky: 0xaee0ff }); const { scene, camera } = sh;
  ground(scene, 0x8e97a2); patch(scene, 50, 0, 100, 200, 0x7ed36a, .02);
  box(scene, 1.2, .1, 200, 0xffd23a, 0, .05, 0, .02);
  for (let i = 0; i < 4; i++) building(scene, -60 + i * 14, -30, 12, 18 + i * 3, 12, COLS[i]);
  greenTown(scene, 12, 90);
  [[14, -12], [26, 8], [36, -8]].forEach(([x, z], i) => tree(scene, x, z, [0x3fae4a, 0xf2c230, 0xf0a030][i], 1.2));
  const s1 = sign('NO STOPPING!', 6, 2.4); s1.position.set(-8, 6, -8); s1.rotation.y = .3; scene.add(s1); box(scene, .3, 5, .3, 0x333333, -8, 2.5, -8.2, .05);
  const s2 = sign('NO RUNNING!\n$1000 FINE', 6, 3.4); s2.position.set(9, 6.5, -8); s2.rotation.y = -.3; scene.add(s2); box(scene, .3, 5, .3, 0x333333, 9, 2.5, -8.2, .05);
  const chill = []; [[14, 4], [18, -3], [22, 6]].forEach(([x, z], i) => { const c = randomChar('calm'); c.g.position.set(x, 0, z); c.g.rotation.y = -1.3; scene.add(c.g); chill.push(c); });
  const tim = makeChar({ ...TIM, face: 'grin' }); scene.add(tim.g); tim.g.rotation.y = Math.PI / 2;
  const dust = dustSystem(scene, 22);
  return {
    ...sh, update(T) {
      // run -> jump at 5.0 -> land at 6.4 -> walk frozen
      let x, y = 0;
      if (T < 5.0) { x = -14 + (T - 4.35) * 12; runPose(tim, T * 15, 1.1); tim.setFace('determined'); }
      else if (T < 6.4) { const u = (T - 5.0) / 1.4; x = -6.2 + u * 12; y = Math.sin(u * Math.PI) * 6; resetPose(tim); tim.armL.rotation.z = -2.5; tim.armR.rotation.z = 2.5; tim.legL.rotation.x = -.9; tim.legR.rotation.x = .5; tim.setFace('grin'); }
      else { x = 5.8 + Math.min(T - 6.4, .4) * 3; runPose(tim, T * 14, T > 7.0 ? .25 : .8); tim.setFace(T > 6.9 ? 'shock' : 'grin'); }
      tim.g.position.set(x, y, 0);
      chill.forEach((c, i) => { idlePose(c, T + i, .5); c.g.rotation.y = -1.6; });
      dust(T - 6.4, 6, 0);
      const k = ease(seg(T, 4.35, 8.85));
      look(camera, lerp(-8, 10, k), lerp(5, 6.5, k), lerp(16, 14, k), lerp(-4, 6, k), 3.5, 0, T > 6.4 && T < 6.8 ? .25 : 0, T); sh.focus(x, 0, 0);
      const pop = []; if (T > 6.64) pop.push({ text: 'NO RUNNING?!', color: '#ff4040', y: .2, t0: 6.64 });
      return { popups: pop, speed: T < 6.4 ? .4 : 0 };
    }
  };
});

// ---------- 3. Stuck on the border: both police + speed cameras (8.85 - 16.05) ----------
S(8.85, 16.05, () => {
  const sh = makeShell({ shadowSize: 40, sky: 0xaee0ff }); const { scene, camera } = sh;
  ground(scene, 0x8e97a2); patch(scene, 50, 0, 100, 200, 0x7ed36a, .02);
  box(scene, 1.2, .1, 200, 0xffd23a, 0, .05, 0, .02);
  for (let i = 0; i < 5; i++) building(scene, -70 + i * 13, -30, 12, 18 + i * 2, 12, COLS[i]);
  greenTown(scene, 14, 90);
  const bzL = blitzer(scene, -6, -6, .4), bzR = blitzer(scene, 6, -6, -.4);
  const tim = makeChar({ ...TIM, face: 'shock' }); scene.add(tim.g);
  const blue = [], red = [];
  for (let i = 0; i < 4; i++) { const c = COP(); scene.add(c.g); blue.push(c); const r = REDCOP(); scene.add(r.g); red.push(r); }
  return {
    ...sh, update(T) {
      tim.g.position.set(0, 0, 0); resetPose(tim);
      // cops close in from both sides
      const k = easeOut(seg(T, 8.85, 11.4));
      blue.forEach((c, i) => { c.g.position.set(lerp(-40, -9 - i * 2.4, k), 0, -2 + i * 2.6); c.g.rotation.y = Math.PI / 2; if (k < 1) runPose(c, T * 14 + i, 1); else { resetPose(c); c.armR.rotation.x = -1.6 + Math.sin(T * 10 + i) * .3; } });
      red.forEach((c, i) => { c.g.position.set(lerp(40, 9 + i * 2.4, k), 0, -2 + i * 2.6); c.g.rotation.y = -Math.PI / 2; if (k < 1) { resetPose(c); c.legL.rotation.x = Math.sin(T * 6 + i) * .35; c.legR.rotation.x = -Math.sin(T * 6 + i) * .35; } else { resetPose(c); c.armL.rotation.x = -1.6 + Math.sin(T * 10 + i) * .3; } });
      const runBeat = T > 12.04 && T < 13.3, stopBeat = T > 13.84 && T < 15.2;
      if (runBeat) { runPose(tim, (T - 12.04) * 16, .8); tim.g.position.x = (T - 12.04) * 1.2; tim.setFace('shock'); }
      else if (stopBeat) { resetPose(tim); tim.g.position.x = 0; tim.setFace('shock'); tim.armL.rotation.z = -2.5; tim.armR.rotation.z = 2.5; }
      else { tim.setFace(T < 12 ? 'shock' : 'tired'); tim.head.rotation.y = Math.sin(T * 3) * .7; }
      tim.g.rotation.y = runBeat ? Math.PI / 2 : 0;
      bzR.userData.setFlash(T > 12.2 && T < 12.9 ? (Math.sin(T * 50) > 0 ? 1 : .2) : 0);
      bzL.userData.setFlash(T > 14.0 && T < 14.7 ? (Math.sin(T * 50) > 0 ? 1 : .2) : 0);
      const a = lerp(-.5, .5, ease(seg(T, 8.85, 16.05)));
      look(camera, Math.sin(a) * 22, lerp(9, 7, ease(seg(T, 8.85, 16.05))), Math.cos(a) * 22, 0, 3.5, -2, runBeat || stopBeat ? .08 : 0, T); sh.focus(0, 0, 0);
      const pop = [];
      if (T > 12.2 && T < 13.6) pop.push({ text: '-$1000', color: '#ff3030', y: .2, t0: 12.2, big: true });
      if (T > 14.0) pop.push({ text: '-$1000', color: '#ff3030', y: .2, t0: 14.0, big: true });
      if (T > 14.8) pop.push({ text: 'AGAIN?!', color: '#ffd23a', y: .3, t0: 14.8 });
      return { popups: pop, flash: (T > 12.2 && T < 12.32) || (T > 14.0 && T < 14.12) ? .7 : 0, flashColor: '255,40,40' };
    }
  };
});

// ---------- 4. Third way -> crawling (16.05 - 19.64) ----------
S(16.05, 19.64, () => {
  const sh = makeShell({ shadowSize: 30, sky: 0xaee0ff }); const { scene, camera } = sh;
  ground(scene, 0x8e97a2); patch(scene, 50, 0, 100, 200, 0x7ed36a, .02); box(scene, 1.2, .1, 200, 0xffd23a, 0, .05, 0, .02);
  for (let i = 0; i < 5; i++) building(scene, -70 + i * 13, -30, 12, 18 + i * 2, 12, COLS[i]);
  greenTown(scene, 14, 90);
  const tim = makeChar({ ...TIM, face: 'determined' }); scene.add(tim.g);
  const bulb = lightbulb(scene); bulb.visible = false;
  return {
    ...sh, update(T) {
      if (T < 18.2) {
        tim.g.position.set(0, 0, 0); tim.g.rotation.y = 0; resetPose(tim); tim.armR.rotation.x = -2.2; tim.armR.rotation.z = .5; tim.head.rotation.z = .15; tim.setFace(T > 17.0 ? 'grin' : 'determined');
        bulb.visible = T > 17.0; const p = easeOut(seg(T, 17.0, 17.3)); bulb.position.set(0, 7.6, 0); bulb.scale.setScalar(p * (1 + Math.sin(T * 12) * .05));
        look(camera, 0, 5.5, lerp(13, 9, ease(seg(T, 16.05, 18.2))), 0, 5, 0); sh.focus(0, 0, 0);
      } else {
        bulb.visible = false;
        const u = T - 18.2; crawlPose(tim, u * 7); tim.g.rotation.y = 0; tim.g.position.set(0, 0, u * .6); tim.setFace('determined');
        look(camera, 5, 2.2, 6 + u * .6, 0, 1, u * .6); sh.focus(0, 0, 0);
      }
      return { popups: T > 17.0 && T < 18.2 ? [{ text: 'THIRD WAY?', color: '#7dff6a', y: .2, t0: 17.0 }] : [] };
    }
  };
});

// ---------- 5. A snail overtakes him (19.64 - 22.05) ----------
S(19.64, 22.05, () => {
  const sh = makeShell({ shadowSize: 20, sky: 0xaee0ff }); const { scene, camera } = sh;
  ground(scene, 0x8e97a2); patch(scene, 0, 0, 200, 4, 0xc7c2b8, .02);
  for (let i = 0; i < 8; i++) building(scene, -50 + i * 13, -24, 12, 16 + i * 2 % 6, 12, COLS[i % 7]);
  const tim = makeChar({ ...TIM, face: 'tired' }); scene.add(tim.g);
  const sn = snail(scene);
  return {
    ...sh, update(T) {
      const u = T - 19.64;
      crawlPose(tim, u * 4); tim.g.rotation.y = Math.PI / 2; tim.g.position.set(u * .5, 0, 0);
      sn.rotation.y = Math.PI / 2; sn.position.set(-5 + u * 3.2, 0, 1.6);
      tim.setFace(u > 1.2 ? 'shock' : 'tired');
      look(camera, -1 + u * 1.2, 2.4, 9.5, -1 + u * 1.6, 1.2, .8); sh.focus(0, 0, 0);
      const pop = []; if (u > .1) pop.push({ text: 'TOO SLOW!', color: '#ffd23a', y: .2, t0: 19.74 });
      return { popups: pop };
    }
  };
});

// ---------- 6. Hopping on one leg, cops laugh (22.05 - 25.35) ----------
S(22.05, 25.35, () => {
  const sh = makeShell({ shadowSize: 30, sky: 0xaee0ff }); const { scene, camera } = sh;
  ground(scene, 0x8e97a2); patch(scene, 50, 0, 100, 200, 0x7ed36a, .02); box(scene, 1.2, .1, 200, 0xffd23a, 0, .05, 0, .02);
  for (let i = 0; i < 5; i++) building(scene, -70 + i * 13, -30, 12, 18 + i * 2, 12, COLS[i]);
  greenTown(scene, 14, 90);
  const tim = makeChar({ ...TIM, face: 'determined' }); scene.add(tim.g);
  const cops = []; for (let i = 0; i < 6; i++) { const c = i % 2 ? COP() : REDCOP(); c.g.position.set(-9 + i * 3.6, 0, -9 - (i % 2) * 2); scene.add(c.g); cops.push(c); }
  return {
    ...sh, update(T) {
      const u = T - 22.05;
      resetPose(tim); tim.legL.rotation.x = -1.3; tim.armL.rotation.z = -1.4; tim.armR.rotation.z = 1.4 + Math.sin(T * 9) * .3;
      tim.g.position.set(-3 + u * 1.8, Math.abs(Math.sin(u * 7)) * 1.6, 0); tim.g.rotation.y = Math.PI / 2;
      tim.setFace(u > 1.8 ? 'tired' : 'determined');
      cops.forEach((c, i) => { c.g.rotation.y = 0; if (T > 23.7) laughPose(c, T, i); else { idlePose(c, T + i); c.setFace('angry'); } });
      if (T < 23.7) look(camera, -1 + u, 4.2, 11, u * 1.8 - 2, 3.4, 0);
      else { const k = ease(seg(T, 23.7, 25.35)); look(camera, lerp(9, 7, k), 5, lerp(-1, -3, k), lerp(-2, 0, k), 4, -10); }
      sh.focus(0, 0, -3);
      return { popups: T > 23.8 ? [{ text: 'HA HA HA!', color: '#ffffff', y: .2, t0: 23.8 }] : [] };
    }
  };
});

// ---------- 7. Rolling down the hill into the mayor (25.35 - 29.7) ----------
S(25.35, 29.7, () => {
  const sh = makeShell({ shadowSize: 40, sky: 0xaee0ff }); const { scene, camera } = sh;
  ground(scene, 0x7ed36a);
  const slopeAng = .32, L = 40;
  const hill = new THREE.Mesh(new THREE.BoxGeometry(14, 1, L), M(0x6cc35a)); hill.rotation.x = slopeAng; hill.position.set(0, Math.sin(slopeAng) * L / 2 - .4, -Math.cos(slopeAng) * L / 2); hill.receiveShadow = true; scene.add(hill);
  [[-10, -20], [10, -14], [-9, -6], [12, -30]].forEach(([x, z], i) => tree(scene, x, z, [0x3fae4a, 0xf2c230][i % 2], 1.1));
  greenTown(scene, -40, 60, -60);
  const mayor = MAYOR(); scene.add(mayor.g);
  const podium = new THREE.Group(); scene.add(podium); box(podium, 3, 3.4, 2, 0x8a5a3a, 0, 1.7, 0, .1);
  const tim = makeChar({ ...TIM, face: 'shock' });
  const pivot = new THREE.Group(); scene.add(pivot); pivot.add(tim.g); tim.g.rotation.z = Math.PI / 2; tim.g.position.set(2.6, 0, 0);
  const dust = dustSystem(scene, 26);
  const tHit = 28.0;
  return {
    ...sh, update(T) {
      resetPose(tim); tim.armL.rotation.z = -2.9; tim.armR.rotation.z = 2.9; tim.setFace(T > 27.6 ? 'shock' : 'tired');
      const u = clamp((T - 25.35) / (tHit - 25.35));
      const d = lerp(L - 4, -8, easeIn(u) * .5 + u * .5);
      if (T < tHit) { if (d > 0) pivot.position.set(0, Math.sin(slopeAng) * d + 1.0, -Math.cos(slopeAng) * d); else pivot.position.set(0, 1.0, -d); pivot.rotation.x = -d * 1.2; }
      else { const v = T - tHit; pivot.position.set(0, 1.0, 8 + Math.min(v, .3) * 2); pivot.rotation.x = 9.6 - Math.min(v, .3) * 4; }
      // mayor at bottom
      const v = T - tHit; mayor.g.position.set(0, 0, 10);
      if (v < 0) { idlePose(mayor, T); mayor.setFace(T > 27.2 ? 'shock' : 'neutral'); mayor.g.rotation.y = Math.PI; mayor.g.rotation.x = 0; }
      else { mayor.g.position.set(0, Math.max(0, v * 9 - v * v * 6), 10 + v * 4); mayor.g.rotation.x = -v * 5; mayor.setFace('shock'); mayor.armL.rotation.z = -2.6; mayor.armR.rotation.z = 2.6; }
      podium.position.set(-6, 0, 11);
      dust(v, 0, 9);
      if (T < 27.3) { const p = pivot.position; look(camera, 9, p.y + 4, p.z + 9, p.x, p.y, p.z); }
      else look(camera, 18, 6, 14, 0, 4, 11, v > 0 && v < .5 ? .35 : 0, T);
      sh.focus(0, 0, 4);
      const pop = []; if (v > 0) pop.push({ text: 'BONK!', color: '#ff7a1a', y: .22, t0: tHit, big: true }); if (v > .8) pop.push({ text: 'THE MAYOR!', color: '#ffffff', y: .32, t0: tHit + .8 });
      return { popups: pop, flash: v > 0 && v < .1 ? .8 : 0 };
    }
  };
});

// ---------- 8. A skateboard! (29.7 - 32.4) ----------
S(29.7, 32.4, () => {
  const sh = makeShell({ shadowSize: 20, sky: 0xaee0ff }); const { scene, camera } = sh;
  ground(scene, 0x8e97a2); greenTown(scene, -40, 60, -30); grayCity(scene, -120, -40, -28);
  const sb = skateboard(scene); sb.position.set(0, 0, 0); sb.rotation.y = .4;
  const glow = new THREE.PointLight(0xfff0a0, 0, 14); glow.position.set(0, 3, 2); scene.add(glow);
  const rays = []; for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(.35, 9), new THREE.MeshBasicMaterial({ color: 0xfff6b0, transparent: true, opacity: .0, side: THREE.DoubleSide, depthWrite: false })); r.position.set(0, .8, 0); r.rotation.z = i / 10 * Math.PI; scene.add(r); rays.push(r); }
  const tim = makeChar({ ...TIM, face: 'shock' }); tim.g.position.set(-1.5, 0, 9); tim.g.rotation.y = Math.PI + .2; scene.add(tim.g);
  return {
    ...sh, update(T) {
      const sOn = T > 31.28; glow.intensity = sOn ? 60 : 0;
      rays.forEach((r, i) => { r.material.opacity = sOn ? .35 : 0; r.rotation.z = i / 10 * Math.PI + T * .8; r.position.y = 1.2; r.lookAt(camera.position); r.rotateZ(i / 10 * Math.PI + T); });
      resetPose(tim); tim.setFace(T > 31.4 ? 'love' : 'shock'); tim.armL.rotation.z = -.5; tim.armR.rotation.z = .5; tim.armL.rotation.x = tim.armR.rotation.x = -.7;
      if (T < 31.28) { const k = ease(seg(T, 29.7, 31.2)); look(camera, lerp(-1, -2.5, k), 5.4, lerp(15, 13.5, k), -1.5, 5, 9); }
      else { const k = easeOut(seg(T, 31.28, 32.4)); look(camera, 3, lerp(5, 2.6, k), lerp(9, 5, k), 0, .8, 0); }
      sh.focus(0, 0, 4);
      return { popups: T > 31.44 ? [{ text: 'SKATEBOARD!', color: '#ff4f7b', y: .2, t0: 31.44, big: true }] : [], vignette: T < 31.28 ? .45 : .2 };
    }
  };
});

// ---------- 9. Not running, not stopping (32.4 - 35.95) ----------
S(32.4, 35.95, () => {
  const sh = makeShell({ shadowSize: 30, sky: 0xaee0ff }); const { scene, camera } = sh;
  ground(scene, 0x8e97a2); patch(scene, 50, 0, 100, 200, 0x7ed36a, .02); box(scene, 1.2, .1, 200, 0xffd23a, 0, .05, 0, .02);
  for (let i = 0; i < 5; i++) building(scene, -70 + i * 13, -30, 12, 18 + i * 2, 12, COLS[i]);
  greenTown(scene, 14, 90);
  const s1 = sign('NO STOPPING!', 6, 2.4); s1.position.set(-6, 6, -6); scene.add(s1); box(scene, .3, 5, .3, 0x333333, -6, 2.5, -6.2, .05);
  const s2 = sign('NO RUNNING!', 6, 2.4); s2.position.set(6, 6, -6); scene.add(s2); box(scene, .3, 5, .3, 0x333333, 6, 2.5, -6.2, .05);
  const bzL = blitzer(scene, -12, -4, .3), bzR = blitzer(scene, 12, -4, -.3);
  const sb = skateboard(scene); const tim = makeChar({ ...TIM, face: 'grin' }); scene.add(tim.g);
  const cops = []; for (let i = 0; i < 4; i++) { const c = i % 2 ? COP() : REDCOP(); c.g.position.set(-6 + i * 4, 0, -12); scene.add(c.g); cops.push(c); }
  return {
    ...sh, update(T) {
      const x = -12 + (T - 32.4) * 6.5;
      sb.position.set(x, 0, 0); sb.rotation.y = Math.PI / 2;
      tim.g.position.set(x, .55, 0); tim.g.rotation.y = 0; skatePose(tim, T); tim.head.rotation.y = 0;
      cops.forEach((c, i) => { idlePose(c, T + i); c.setFace(T > 34 ? 'shock' : 'angry'); c.head.rotation.y = clamp((x - c.g.position.x) * .08, -1, 1); });
      bzL.userData.setFlash(0); bzR.userData.setFlash(0);
      look(camera, x * .7, 4.5, 15, x * .8, 3.5, -2); sh.focus(x, 0, 0);
      const pop = [];
      if (T > 33.4) pop.push({ text: 'NOT RUNNING!', color: '#7dff6a', y: .18, t0: 33.4 });
      if (T > 35.0) pop.push({ text: 'NOT STOPPING!', color: '#7dff6a', y: .27, t0: 35.0 });
      return { popups: pop };
    }
  };
});

// ---------- 10-13. Main Street chase (35.95 - 50.85) ----------
function mainStreet(variant) {
  return () => {
    const sh = makeShell({ shadowSize: 40 }); const { scene, camera } = sh;
    ground(scene, 0x6f7782); patch(scene, 0, 14, 2000, 6, 0xc7c2b8, .02); patch(scene, 0, -14, 2000, 6, 0xc7c2b8, .02);
    for (let i = 0; i < 120; i++) box(scene, 3, .05, .4, 0xffffff, -200 + i * 7, .03, 0, .01);
    for (let i = -16; i < 70; i++) { building(scene, i * 13, -26, 12, 15 + ((i * 7) % 12 + 12) % 12, 12, COLS[(i + 70) % 7]); if (i % 2 === 0) building(scene, i * 13 + 6, 28, 12, 14, 12, COLS[(i + 73) % 7]); }
    for (let i = -16; i < 70; i += 3) lamp(scene, i * 13 + 4, -11);
    const ms = sign('MAIN STREET', 7, 1.8, '#1e7f3c', '#ffffff'); ms.position.set(30, 7.5, -12); scene.add(ms); box(scene, .3, 7, .3, 0x333333, 30, 3.5, -12.3, .05);
    const sb = skateboard(scene); const tim = makeChar({ ...TIM, face: 'grin' }); scene.add(tim.g);
    const blue = [], red = [];
    for (let i = 0; i < 5; i++) { const b = COP(); scene.add(b.g); blue.push(b); const r = REDCOP(); scene.add(r.g); red.push(r); }
    const conf = confettiSystem(scene, 0, new THREE.Vector3());
    const dust = dustSystem(scene, 30);
    const fence = new THREE.Group(); scene.add(fence);
    if (variant === 'grind') {
      for (let i = 0; i < 40; i++) box(fence, .3, 3, .3, 0x8a6a4a, 200 + i * 3, 1.5, 0, .05);
      box(fence, 120, .35, .35, 0xc0c0c0, 260, 3.1, 0, .05);
      const fs = sign('BORDER', 4, 1.4, '#ffd23a', '#222'); fs.position.set(206, 5, -.5); fence.add(fs);
    }
    const sparks = []; for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.18, .18, .18), M(0xffd23a, { emissive: 0xffa020, emissiveIntensity: 2 })); scene.add(m); m.visible = false; sparks.push({ m, a: i * 2.4, s: 3 + (i % 5) }); }
    return {
      ...sh, update(T) {
        let x = 0, y = 0, out = {};
        sparks.forEach(s => s.m.visible = false);
        if (variant === 'fly') {
          // 35.95 - 38.75 : jump on + fly
          const u = T - 35.95;
          x = u < .6 ? 0 : (u - .6) * 22 + (u - .6) * (u - .6) * 3;
          sb.position.set(x, 0, 0); sb.rotation.y = Math.PI / 2;
          if (u < .6) { const j = Math.sin(u / .6 * Math.PI); tim.g.position.set(-1.2 + u * 2, .55 + j * 2.5, 0); resetPose(tim); tim.armL.rotation.z = -2.4; tim.armR.rotation.z = 2.4; tim.setFace('determined'); }
          else { tim.g.position.set(x, .55, 0); skatePose(tim, T); tim.setFace('grin'); tim.head.rotation.y = 0; }
          tim.g.rotation.y = 0;
          blue.concat(red).forEach(c => c.g.visible = false);
          if (u < 1.0) look(camera, -6, 3, 9, 0, 2.5, 0); else { look(camera, x - 9, 4, 6, x + 3, 3, 0, .08, T); }
          sh.focus(x, 0, 0); out = { speed: u > .8 ? 1 : 0, popups: u > 1.3 ? [{ text: 'WHOOOSH!', color: '#4fc3ff', y: .2, t0: 37.25 }] : [] };
        } else if (variant === 'chase') {
          // 38.75 - 43.5 : 10 cops behind. Blue sprint, red speed-walk stiffly
          const u = T - 38.75; x = 60 + u * 16;
          sb.position.set(x, 0, 0); sb.rotation.y = Math.PI / 2; tim.g.position.set(x, .55, 0); tim.g.rotation.y = 0; skatePose(tim, T); tim.head.rotation.y = 1.0; tim.setFace(u > 2.4 ? 'grin' : 'shock');
          blue.forEach((c, i) => { c.g.visible = true; c.g.position.set(x - 14 - i * 2.5 + Math.sin(T * 3 + i) * 1.5, 0, -4 + i * 2); c.g.rotation.y = Math.PI / 2; runPose(c, T * 16 + i, 1.15); c.setFace('angry'); });
          red.forEach((c, i) => { c.g.visible = true; c.g.position.set(x - 22 - i * 2.2, 0, -5 + i * 2.4); c.g.rotation.y = Math.PI / 2; resetPose(c); const s = Math.sin(T * 14 + i); c.legL.rotation.x = s * .35; c.legR.rotation.x = -s * .35; c.armL.rotation.x = -s * .9; c.armR.rotation.x = s * .9; c.hips.rotation.z = s * .08; c.setFace('tired'); });
          if (T < 41.2) look(camera, x + 9, 5, 9, x - 10, 3, 0, .06, T); else look(camera, x - 30, 6, 14, x - 18, 3, 0, .05, T);
          sh.focus(x - 14, 0, 0);
          const pop = []; if (T > 41.5 && T < 43.5) pop.push({ text: "CAN'T STOP!", color: '#4fc3ff', y: .17, t0: 41.5 }); if (T > 42.9) pop.push({ text: "CAN'T RUN!", color: '#ff4040', y: .26, t0: 42.9 });
          out = { speed: .5, popups: pop };
        } else if (variant === 'bowl') {
          // 43.5 - 46.3 : blue cops crash into red cops, fly like pins
          const u = T - 43.5; const cx = 150; const hit = 1.0;
          blue.forEach((c, i) => { c.g.visible = true; const z = -4 + i * 2; c.setFace(u > hit ? 'shock' : 'angry');
            if (u < hit) { c.g.position.set(cx - 18 + u * 16 - i * .3, 0, z); c.g.rotation.set(0, Math.PI / 2, 0); runPose(c, T * 16 + i, 1.15); }
            else { const v = u - hit; c.g.position.set(cx - 2 + v * 6, Math.max(0, v * 14 - v * v * 14), z + (i - 2) * v * 3); c.g.rotation.set(v * (5 + i), Math.PI / 2, v * 4 * (i % 2 ? 1 : -1)); resetPose(c); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; } });
          red.forEach((c, i) => { c.g.visible = true; const z = -4.6 + i * 2.3; c.setFace(u > hit ? 'shock' : 'tired');
            if (u < hit) { c.g.position.set(cx + u * 1.2, 0, z); c.g.rotation.set(0, Math.PI / 2, 0); resetPose(c); }
            else { const v = u - hit; c.g.position.set(cx + 1 + v * 9, Math.max(0, v * 16 - v * v * 13), z + (i - 2) * v * 4); c.g.rotation.set(-v * (6 + i), Math.PI / 2, v * 5 * (i % 2 ? -1 : 1)); resetPose(c); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; } });
          sb.visible = false; tim.g.visible = false;
          look(camera, cx - 8, 5, 18, cx, 3.5, 0, u > hit && u < hit + .5 ? .4 : 0, T); sh.focus(cx, 0, 0);
          out = { flash: u > hit && u < hit + .1 ? .85 : 0, popups: u > hit + .05 ? [{ text: 'STRIKE!', color: '#ffd23a', y: .2, t0: 43.5 + hit + .05, big: true }] : [] };
        } else {
          // grind: 46.3 - 50.85  (grind along rail 46.6-48.1, jump, land in empty field at 48.9)
          const u = T - 46.3;
          if (u < .3) { x = 190 + u * 20; y = u / .3 * 2.6; }
          else if (u < 1.9) { x = 196 + (u - .3) * 20; y = 2.6; }
          else if (u < 2.6) { const v = (u - 1.9) / .7; x = 228 + v * 14; y = 2.6 + Math.sin(v * Math.PI) * 4 - v * 2.6; }
          else { x = 242 + Math.min(u - 2.6, 1.5) * 6; y = 0; }
          sb.position.set(x, y, 0); sb.rotation.y = Math.PI / 2; sb.rotation.z = u > 1.9 && u < 2.6 ? (u - 1.9) * 9 : 0;
          tim.g.position.set(x, y + .55, 0); tim.g.rotation.y = 0; skatePose(tim, T); tim.head.rotation.y = 0; tim.setFace(u > 2.6 ? 'grin' : 'determined');
          if (u > 1.9 && u < 2.6) { tim.armL.rotation.z = -2.5; tim.armR.rotation.z = 2.5; }
          blue.concat(red).forEach(c => c.g.visible = false);
          if (u > .3 && u < 1.9) sparks.forEach((s, i) => { const a = ((T * 7 + i * .13) % 1); s.m.visible = true; s.m.position.set(x - 1.5 - a * s.s, 3.1 + Math.sin(s.a) * a * 2 - a * a * 3, Math.cos(s.a) * a * 2); });
          dust(u - 2.6, x, 0);
          // empty field after the fence: hide buildings by covering with green ground ahead
          if (u < 2.0) look(camera, x - 6, 4.6, 8, x + 2, 3.5, 0, .06, T); else { const k = ease(seg(u, 2.0, 4.55)); look(camera, lerp(x - 6, x + 6, k), lerp(4.6, 6, k), lerp(8, 12, k), x, 3, 0); }
          sh.focus(x, 0, 0);
          out = { speed: u < 2.6 ? .6 : 0, popups: u > .5 && u < 2.2 ? [{ text: 'GRIIIND!', color: '#ffd23a', y: .2, t0: 46.8 }] : [] };
        }
        return out;
      }
    };
  };
}
S(35.95, 38.75, mainStreet('fly'));
S(38.75, 43.5, mainStreet('chase'));
S(43.5, 46.3, mainStreet('bowl'));

// grind shot uses its own scene: street on the left, empty field after the fence
S(46.3, 50.85, () => {
  const sh = makeShell({ shadowSize: 40, sky: 0xaee0ff }); const { scene, camera } = sh;
  ground(scene, 0x7ed36a); patch(scene, -60, 0, 120, 12, 0x6f7782, .02);
  for (let i = 0; i < 9; i++) building(scene, -110 + i * 13, -24, 12, 16 + (i * 5) % 10, 12, COLS[i % 7]);
  for (let i = 0; i < 26; i++) box(scene, .3, 3, .3, 0x8a6a4a, -6 + i * 2.6, 1.5, -1.6, .05);
  box(scene, 68, .35, .35, 0xc0c0c0, 27, 3.1, -1.6, .05);
  const fs = sign('BORDER', 4, 1.4, '#ffd23a', '#222'); fs.position.set(2, 5.4, -2); scene.add(fs);
  [[90, -20], [110, 14], [130, -30]].forEach(([x, z], i) => tree(scene, x, z, 0x3fae4a, 1.2));
  const sb = skateboard(scene); const tim = makeChar({ ...TIM, face: 'determined' }); scene.add(tim.g);
  const dust = dustSystem(scene, 30);
  const sparks = []; for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, .2), M(0xffd23a, { emissive: 0xffa020, emissiveIntensity: 2 })); scene.add(m); sparks.push({ m, a: i * 2.4, s: 2 + (i % 5) }); }
  return {
    ...sh, update(T) {
      const u = T - 46.3; let x, y, z = 0;
      if (u < .4) { x = -14 + u * 22; y = u / .4 * 3.3; z = -u / .4 * 1.6; }
      else if (u < 2.0) { x = -5.2 + (u - .4) * 22; y = 3.3; z = -1.6; }
      else if (u < 2.6) { const v = (u - 2.0) / .6; x = 30 + v * 16; y = 3.3 + Math.sin(v * Math.PI) * 4 - v * 3.3; z = -1.6 + v * 1.6; }
      else { x = 46 + Math.min(u - 2.6, 1.2) * 8 - Math.max(0, Math.min(u - 2.6, 1.2)) ** 2 * 3; y = 0; z = 0; }
      sb.position.set(x, y - (u > .4 && u < 2.0 ? .2 : 0), z); sb.rotation.set(0, Math.PI / 2 + (u > .4 && u < 2.0 ? .5 : 0), 0);
      if (u > 2.0 && u < 2.6) sb.rotation.x = (u - 2.0) * 10.5;
      tim.g.position.set(x, y + .55 - (u > .4 && u < 2.0 ? .2 : 0), z); tim.g.rotation.y = u > .4 && u < 2.0 ? .5 : 0; skatePose(tim, T); tim.head.rotation.y = 0;
      tim.setFace(u > 2.6 ? 'grin' : 'determined'); if (u > 2.0 && u < 2.6) { tim.armL.rotation.z = -2.6; tim.armR.rotation.z = 2.6; tim.legL.rotation.x = -.6; tim.legR.rotation.x = -.6; }
      sparks.forEach((s, i) => { const on = u > .4 && u < 2.0; s.m.visible = on; if (!on) return; const a = ((T * 6 + i * .137) % 1); s.m.position.set(x - 1 - a * s.s * 1.5, 3.3 + Math.sin(s.a) * a * 1.5 + a * 1.5 - a * a * 4, -1.6 + Math.cos(s.a) * a * 2); });
      dust(u - 2.6, 46, 0);
      if (u < 2.0) look(camera, x - 1, 5.5, 11, x + 1.5, 3.8, -1, .06, T);
      else { const k = ease(seg(u, 2.0, 4.55)); look(camera, lerp(x - 4, 60, k), lerp(5.5, 7, k), lerp(10, 16, k), x, 3, 0, u > 2.6 && u < 2.9 ? .25 : 0, T); }
      sh.focus(x, 0, 0);
      return { speed: u < 2.6 ? .6 : 0, popups: u > .5 && u < 2.4 ? [{ text: 'GRIIIND!', color: '#ffd23a', y: .2, t0: 46.8 }] : [] };
    }
  };
});

// ---------- 14-15. Empty field -> Tim Town (50.85 - 59.75) ----------
function field(variant) {
  return () => {
    const sh = makeShell({ shadowSize: 30, sky: variant === 'morning' || variant === 'end' ? 0xffc79a : 0xaee0ff, fog: [90, 300] }); const { scene, camera } = sh;
    if (variant === 'morning' || variant === 'end') { sh.sun.color.setHex(0xffc890); sh.hemi.color.setHex(0xffe0c0); }
    ground(scene, 0x7ed36a);
    for (let i = 0; i < 6; i++) building(scene, -150 + i * 13, -60, 12, 18, 12, COLS[i]);
    greenTown(scene, 90, 180, -60);
    [[-30, -30], [34, -26], [-40, 20], [44, 24]].forEach(([x, z], i) => tree(scene, x, z, [0x3fae4a, 0xf2c230][i % 2], 1.2));
    const tim = makeChar({ ...TIM, face: 'grin' }); scene.add(tim.g);
    const post = new THREE.Group(); scene.add(post); post.position.set(3.5, 0, -2);
    box(post, .45, 7, .45, 0x7a5230, 0, 3.5, 0, .05);
    const s1 = sign('WELCOME TO\nTIM TOWN', 7, 3.2, '#ffd23a', '#d6332f', { border: '#d6332f' }); s1.position.set(0, 6, .3); post.add(s1);
    const s2 = sign('LAW #1:\nNO CHASING!', 6, 2.6, '#ffffff', '#1d4ed8', { border: '#1d4ed8' }); s2.position.set(0, 2.9, .3); post.add(s2);
    const hammer = new THREE.Group(); tim.armR.add(hammer); box(hammer, .25, .25, 2, 0x7a5230, 0, -1.9, .8, .05); box(hammer, .7, .6, .9, 0x555b66, 0, -1.9, 1.8, .1);
    const crowd = [];
    if (variant === 'morning' || variant === 'end') {
      const r = rng(31);
      for (let i = 0; i < 54; i++) { const c = randomChar(r() < .5 ? 'happy' : 'shock'); const row = Math.floor(i / 9), col = i % 9; c.g.position.set(-16 + col * 4 + (row % 2) * 2 + (r() - .5), 0, -22 - row * 3.6); scene.add(c.g); crowd.push(c); }
      box(scene, 60, .1, .8, 0xd6332f, 0, .05, -18.5, .02);
    }
    const conf = confettiSystem(scene, 70, new THREE.Vector3(3.5, 8, -2));
    return {
      ...sh, update(T) {
        let out = {};
        hammer.visible = false; post.visible = true; s1.visible = true; s2.visible = true;
        if (variant === 'empty') {
          post.visible = false; tim.g.position.set(0, 0, 0); tim.g.rotation.y = Math.sin(T * 1.5) * .9; resetPose(tim); tim.setFace(T > 51.9 ? 'grin' : 'neutral'); tim.head.rotation.y = Math.sin(T * 2) * .4;
          const k = ease(seg(T, 50.85, 53.0)); look(camera, lerp(6, 16, k), lerp(4, 40, k), lerp(10, 30, k), 0, 2, 0);
          sh.focus(0, 0, 0);
          const pop = []; if (T > 51.0) pop.push({ text: 'NO TOWN.', color: '#ffffff', y: .18, t0: 51.0 }); if (T > 51.95) pop.push({ text: 'NO RULES.', color: '#ffd23a', y: .27, t0: 51.95 });
          out = { popups: pop };
        } else if (variant === 'sign') {
          // 53.0 - 59.75 : hammer, sign 1 at 54.5, sign 2 at 56.6, cheer
          tim.g.position.set(0, 0, 0); tim.g.rotation.y = .5;
          const rise = easeOut(seg(T, 53.1, 53.9)); post.position.y = -7 + rise * 7;
          s1.visible = T > 54.5; s2.visible = T > 56.6; s1.scale.setScalar(easeOut(seg(T, 54.5, 54.8))); s2.scale.setScalar(easeOut(seg(T, 56.6, 56.9)));
          if (T < 54.5) { resetPose(tim); hammer.visible = true; tim.armR.rotation.x = -2.6 + Math.abs(Math.sin(T * 9)) * 1.6; tim.setFace('determined'); }
          else if (T < 57.3) { cheerPose(tim, T); tim.setFace('grin'); }
          else { resetPose(tim); tim.setFace('calm'); tim.armR.rotation.x = -1.4; tim.armR.rotation.z = .3; tim.g.rotation.y = .9; }
          conf(T > 54.5 ? T - 54.5 : -1);
          if (T < 56.4) { const k = ease(seg(T, 53.0, 56.4)); look(camera, lerp(-8, -4, k), lerp(4, 5.5, k), lerp(10, 13, k), 2, 4.5, -2); }
          else { const k = ease(seg(T, 56.4, 59.75)); look(camera, lerp(1, 3, k), lerp(4, 4.2, k), lerp(13, 11, k), 2.5, 3.8, -2); }
          sh.focus(0, 0, 0);
        } else if (variant === 'morning') {
          // 59.75 - 63.6 : morning, crowd at border
          tim.g.position.set(0, 0, 0); post.position.y = 0;
          resetPose(tim); tim.g.rotation.y = Math.PI; tim.setFace('shock');
          if (T < 60.9) { tim.g.rotation.y = 0; tim.setFace('sleep'); tim.head.rotation.z = .3; tim.armL.rotation.z = -.2; tim.armR.rotation.x = -2.6; }
          else { const u = T - 60.9; tim.g.rotation.y = Math.PI * Math.min(1, u * 3); tim.hips.position.y = 2 + Math.abs(Math.sin(u * 14)) * .4 * Math.max(0, 1 - u); }
          crowd.forEach((c, i) => { idlePose(c, T + i, .8); c.armR.rotation.z = 2.4 + Math.sin(T * 8 + i) * .3; });
          if (T < 61.1) look(camera, 4, 4.8, 9, 0, 4.4, 0);
          else { const k = ease(seg(T, 61.1, 63.6)); look(camera, lerp(3, -2, k), lerp(5, 14, k), lerp(8, 16, k), 0, 3, lerp(-6, -18, k)); }
          sh.focus(0, 0, -10);
          out = { popups: T > 61.1 ? [{ text: '1000 PEOPLE?!', color: '#ffd23a', y: .2, t0: 61.2 }] : [], vignette: .2 };
        } else {
          // end 63.6 - 67.6
          tim.g.position.set(0, 0, 0); tim.g.rotation.y = .35; post.position.y = 0; cheerPose(tim, T); tim.setFace('grin');
          crowd.forEach((c, i) => { cheerPose(c, T + i * .3); });
          const k = ease(seg(T, 63.6, 67.6)); look(camera, lerp(-3, 3, k), lerp(5.5, 7, k), lerp(14, 16, k), 0, 4, -6);
          sh.focus(0, 0, -6);
          out = { endcard: T - 63.75 };
        }
        return out;
      }
    };
  };
}
S(50.85, 53.0, field('empty'));
S(53.0, 59.75, field('sign'));
S(59.75, 63.6, field('morning'));
S(63.6, TOTAL, field('end'));
