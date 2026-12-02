// RC11 – In a town where you have to dance whenever music plays (English, timed to rc11/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, COP, pick, confettiSystem, room, checkerTex } from '../kit.js';

export const TOTAL = 64.6;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });
const P = (T, t0, text, color, y = .14, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0xff7fae, 0x7fd0ff, 0xffd23a, 0x9cff9c, 0xc39bff, 0xff9a5a, 0x5fd6c8];
const JAY = { skin: SKINS.brown, shirt: 0xff5fa2, pants: 0x23314d, hair: 'cap', capColor: 0x16a085, shoes: 0xffffff, face: 'happy' };
const GRANDPA = { skin: SKINS.brown, shirt: 0x8e6b3a, pants: 0x34495e, hair: 'bald', glasses: true, mustache: true, face: 'grin' };
const MAYOR = { skin: SKINS.light, shirt: 0x2b2b2b, sleeve: 0x2b2b2b, pants: 0x1b1b1b, tie: 0xffd23a, hair: 'tophat', mustache: true, face: 'happy' };

// ---------- helpers ----------
// dance styles 0 disco, 1 wave arms, 2 robot, 3 jump, 4 twist, 5 floss
function dance(c, T, style = 0, k = 1) {
  resetPose(c); const s = Math.sin(T * 9), q = Math.sin(T * 4.5);
  switch (style % 6) {
    case 0: c.armR.rotation.z = q > 0 ? 2.6 : .4; c.armR.rotation.x = q > 0 ? 0 : -.5; c.armL.rotation.z = -.3; c.armL.rotation.x = -.8; c.hips.rotation.z = q * .15; c.hips.position.y = 2 + Math.abs(s) * .25; c.legL.rotation.z = q > 0 ? -.3 : 0; break;
    case 1: c.armL.rotation.z = -2.2 + s * .5; c.armR.rotation.z = 2.2 - s * .5; c.hips.rotation.z = s * .12; c.head.rotation.z = -s * .15; c.hips.position.y = 2 + Math.abs(s) * .2; break;
    case 2: { const st = Math.floor(T * 4) % 4; c.armL.rotation.x = [-1.57, 0, -1.57, -.8][st]; c.armR.rotation.x = [0, -1.57, -.8, -1.57][st]; c.armL.rotation.z = st === 3 ? -.0 : 0; c.head.rotation.y = [.4, -.4, 0, .4][st]; c.hips.rotation.y = [.2, -.2, 0, 0][st]; break; }
    case 3: { const j = Math.abs(Math.sin(T * 6)); c.hips.position.y = 2 + j * 1.6; c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.legL.rotation.x = -j * .6; c.legR.rotation.x = -j * .6; break; }
    case 4: c.hips.rotation.y = s * .6; c.armL.rotation.x = -1.2; c.armR.rotation.x = -1.2; c.armL.rotation.z = .3; c.armR.rotation.z = -.3; c.legL.rotation.x = Math.max(0, -s) * -.4; c.legR.rotation.x = Math.max(0, s) * -.4; c.hips.position.y = 2 - Math.abs(s) * .3; break;
    case 5: c.armL.rotation.x = s * .9; c.armR.rotation.x = s * .9; c.armL.rotation.z = -.3; c.armR.rotation.z = .3; c.hips.rotation.y = -s * .25; c.hips.position.y = 2 + Math.abs(s) * .15; break;
  }
  if (k < 1) { /* partial */ }
}
const noteTex = canvasTex(128, 128, g => { g.fillStyle = '#ffffff'; g.strokeStyle = '#1a1a1a'; g.lineWidth = 8; g.beginPath(); g.ellipse(46, 96, 22, 16, -.4, 0, 7); g.fill(); g.stroke(); g.fillRect(62, 18, 10, 80); g.strokeRect(62, 18, 10, 80); g.beginPath(); g.moveTo(72, 18); g.quadraticCurveTo(110, 30, 100, 64); g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.stroke(); });
function notes(scene, n = 12, cols = [0xffd23a, 0xff5fa2, 0x7fd0ff, 0x9cff9c]) {
  const r = rng(17); const ps = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, color: cols[i % cols.length], transparent: true, depthWrite: false })); m.scale.setScalar(1.2); scene.add(m); ps.push({ m, o: r(), a: r() * 7, sp: .8 + r() * .6, w: (r() - .5) * 2 }); }
  // path(u, i) -> Vector3
  return (T, path, on = true) => ps.forEach((p, i) => { p.m.visible = on; if (!on) return; const u = (T * .35 * p.sp + p.o) % 1; const v = path(u, i, p); p.m.position.set(v.x + Math.sin(T * 3 + p.a) * .5, v.y + Math.cos(T * 2.6 + p.a) * .4, v.z); p.m.material.opacity = Math.min(1, u * 6, (1 - u) * 6); p.m.material.rotation = Math.sin(T * 4 + p.a) * .4; });
}
function speaker(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  box(g, 3, 4.6, 2.2, 0x222222, 0, 2.3, 0, .2);
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, .2, 24), M(0x555555)); c1.rotation.x = Math.PI / 2; c1.position.set(0, 1.5, 1.12); g.add(c1);
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .2, 20), M(0x555555)); c2.rotation.x = Math.PI / 2; c2.position.set(0, 3.5, 1.12); g.add(c2);
  g.userData.pulse = (T, on) => { const k = on ? 1 + Math.max(0, Math.sin(T * 18)) * .12 : 1; c1.scale.set(k, 1, k); c2.scale.set(k, 1, k); };
  return g;
}
function musicBox(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.6, .9, 1.1, 0xc0392b, 0, .45, 0, .08); box(g, 1.64, .12, 1.14, 0xffd23a, 0, .2, 0, .03);
  const lid = new THREE.Group(); lid.position.set(0, .9, -.55); g.add(lid); box(lid, 1.62, .25, 1.12, 0xc0392b, 0, .12, .56, .06); box(lid, .3, .1, .3, 0xffd23a, 0, .27, .56, .03);
  const glow = new THREE.PointLight(0xffd23a, 0, 8); glow.position.set(0, 1.2, 0); g.add(glow);
  const ballerina = box(g, .2, .5, .2, 0xff9ac0, 0, 1.0, 0, .05);
  g.userData = { lid, glow, ballerina, set(open, T) { lid.rotation.x = -open; glow.intensity = open * 25; ballerina.visible = open > .2; ballerina.rotation.y = T * 6; ballerina.position.y = .7 + open * .5; } };
  return g;
}
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fe0ff, fog: [150, 480], shadowSize: o.shadow ?? 40 }); const { scene } = sh;
  ground(scene, 0xe8d8b8, 1200); patch(scene, 0, 14, 1200, 10, 0x5f6670, .02);
  for (let x = -400; x < 400; x += 8) patch(scene, x, 14, 3.5, .35, 0xffffff, .03);
  for (let i = 0; i < 16; i++) building(scene, -90 + i * 12, -12, 11, 12 + (i * 5) % 9, 10, COLS[i % 7]);
  for (let i = 0; i < 14; i++) building(scene, -84 + i * 13, 44, 12, 12 + (i * 3) % 9, 10, COLS[(i + 3) % 7]);
  [-34, -10, 14, 38].forEach(x => tree(scene, x, -3, 0x3fae4a, .9));
  return { sh, scene };
}
function indoor(wall, a, b, o = {}) {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: o.sun ?? 1.6, hemi: o.hemi ?? 1.35, shadowSize: 15 }); const ft = checkerTex(a, b, 10); ft.repeat.set(3, 3); room(sh.scene, 30, 24, 12, wall, new THREE.MeshStandardMaterial({ map: ft })); return sh;
}
function headphones(c, col = 0xff3b6b) { box(c.head, 1.6, .2, .3, col, 0, 1.45, 0, .08); box(c.head, .25, .7, .7, col, -.72, .7, 0, .1); box(c.head, .25, .7, .7, col, .72, .7, 0, .1); }
function fountain(scene, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.3, 1.4, 28, 1, true), M(0xd8d8d8, { side: THREE.DoubleSide })); rim.position.y = .7; g.add(rim);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 4.9, .2, 28), M(0x4fb8f0, { roughness: .1 })); water.position.y = 1.1; g.add(water);
  box(g, 1, 3.5, 1, 0xd8d8d8, 0, 1.75, 0, .2); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1, .6, 20), M(0xd8d8d8)); bowl.position.y = 3.6; g.add(bowl);
  return g;
}
function splash(scene, n, o) {
  const r = rng(8); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.25 + r() * .2, 8, 6), M(0x8fd8ff, { roughness: .1 })); scene.add(m); ps.push({ m, v: new THREE.Vector3((r() - .5) * 8, 6 + r() * 6, (r() - .5) * 8) }); }
  return t => ps.forEach(p => { if (t < 0 || t > 1.4) { p.m.visible = false; return; } p.m.visible = true; p.m.position.set(o.x + p.v.x * t, o.y + p.v.y * t - 9 * t * t, o.z + p.v.z * t); });
}
function car(scene, col) { const v = vehicle(scene, col, 8); return v; }
function radioTower(scene, x, z, h = 40) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const red = 0xd6332f, wh = 0xf2f2f2;
  const n = 10; for (let i = 0; i < n; i++) { const w = lerp(5, 1.4, i / n), y = i * h / n; const col = i % 2 ? red : wh;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const leg = box(g, .3, h / n + .1, .3, col, a * w / 2, y + h / n / 2, b * w / 2, .03); });
    box(g, w, .2, .2, col, 0, y, w / 2, .02); box(g, w, .2, .2, col, 0, y, -w / 2, .02); box(g, .2, .2, w, col, w / 2, y, 0, .02); box(g, .2, .2, w, col, -w / 2, y, 0, .02); }
  box(g, 3, .4, 3, 0x888888, 0, h, 0, .05);
  const bl = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3030 })); bl.position.y = h + 2.5; g.add(bl); box(g, .2, 2.5, .2, 0x888888, 0, h + 1.2, 0, .03);
  return g;
}
function iceTruck(scene) {
  const g = new THREE.Group(); scene.add(g);
  box(g, 9, 5, 4, 0xffffff, 0, 3.5, 0, .4); box(g, 3, 3, 3.8, 0x7fd0ff, 4.6, 2.5, 0, .3);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.9, 2.4, 14), M(0xd9a050)); cone.position.set(-1, 7.2, 0); cone.rotation.x = Math.PI; g.add(cone);
  const sc = new THREE.Mesh(new THREE.SphereGeometry(1.0, 14, 10), M(0xff9ac0)); sc.position.set(-1, 8.8, 0); g.add(sc);
  const s = sign('ICE CREAM', 6, 1.4, '#ff9ac0', '#ffffff'); s.position.set(-1, 4.5, 2.05); g.add(s);
  [[-3, 2], [3, 2], [-3, -2], [3, -2]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .6, 16), M(0x1a1a1a)); w.rotation.x = Math.PI / 2; w.position.set(x, 1, z); g.add(w); });
  return g;
}
const RT = { x: 0, z: -40 }; // radio tower position

// ---------- 1. Hook: music = dance (0 - 5.9) ----------
S(0, 5.9, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const spk = speaker(scene, -7, 2, 1.2);
  const ppl = []; [[-3, 6], [1, 4], [5, 7], [-1, 10], [3.5, 11]].forEach(([x, z], i) => { const c = randomChar('grin'); c.g.position.set(x, 0, z); c.g.rotation.y = (i - 2) * .2; scene.add(c.g); ppl.push(c); });
  const nt = notes(scene, 12);
  return {
    ...sh, update(T) {
      const on = T < 3.0;
      spk.userData.pulse(T, on);
      ppl.forEach((c, i) => { if (on) { dance(c, T + i * .3, i); c.setFace('grin'); } else { idlePose(c, T); c.setFace(T > 3.4 ? 'calm' : 'tired'); c.hips.position.y = 2 - (T < 3.4 ? (3.4 - T) * .4 : 0); } });
      nt(T, (u, i) => new THREE.Vector3(-7 + u * (6 + i % 4 * 3), 5 + u * 5, 2 + (i % 3) * 3), on);
      const k = ease(T / 5.9); look(camera, lerp(3, -1, k), lerp(6, 6.5, k), lerp(32, 27, k), 0, 5, 6, on ? .04 : 0, T);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, .2, 'MUSIC = DANCE!', '#ffd23a', .13, true, 2.8), ...P(T, 3.05, 'SILENCE', '#ffffff', .13, true), ...P(T, 4.2, '= PRECIOUS', '#7fd0ff', .23, false)] };
    }
  };
});

// ---------- 2. Body just moves – groceries fly (5.9 - 9.6) ----------
S(5.9, 9.6, () => {
  const W = town({ shadow: 20 }); const { sh, scene } = W; const camera = sh.camera;
  const man = randomChar('calm', { shirt: 0x4f7fd9, hair: 'side', glasses: true }); man.g.position.set(0, 0, 6); scene.add(man.g);
  const bag = box(scene, 1.6, 1.8, 1.1, 0xc8a060, 0, 0, 0, .1);
  const items = [0xff3b30, 0xffd23a, 0x3fae4a, 0xffffff, 0xff9a3a].map((c, i) => box(scene, .6, .6, .6, c, 0, 0, 0, .2));
  const radio = box(scene, 2.4, 1.4, 1, 0x333333, 4, 3.2, 3, .2); box(scene, 3, 3.1, 1.4, 0x8a5a3a, 4, 1.55, 3, .05);
  const nt = notes(scene, 8);
  return {
    ...sh, update(T) {
      const on = T > 6.9;
      if (!on) { resetPose(man); man.armR.rotation.x = -.4; man.setFace('calm'); man.legL.rotation.x = Math.sin(T * 6) * .3; man.legR.rotation.x = -Math.sin(T * 6) * .3; }
      else { dance(man, T, 1); man.setFace(T > 7.6 ? 'shock' : 'grin'); }
      const hand = new THREE.Vector3(1.6, 2.6, 6.4);
      if (!on) { bag.position.copy(hand); items.forEach((m, i) => { m.position.set(1.4 + (i - 2) * .25, 3.6, 6.4); }); }
      else { const t = T - 6.9; bag.position.set(1.6 + t * 1.5, Math.max(.9, 2.6 + t * 3 - t * t * 6), 6.6); bag.rotation.z = -t * 3; items.forEach((m, i) => { m.position.set(1.4 + (i - 2) * t * 2, Math.max(.3, 3.6 + (6 + i) * t - 9 * t * t), 6.4 + (i % 2 ? 1 : -1) * t); m.rotation.set(t * 5, t * 3, 0); }); }
      nt(T, (u, i) => new THREE.Vector3(4 + (i % 3 - 1) * u * 4, 4 + u * 5, 3), on);
      const k = ease(seg(T, 5.9, 9.6)); look(camera, lerp(-3, 2, k), lerp(5.5, 6, k), lerp(20, 17, k), 1, 4.8, 5, on && T < 7.3 ? .1 : 0, T);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, 6.95, 'SONG ON!', '#ff5fa2', .13, true, 1.3), ...P(T, 8.3, 'NO MATTER WHAT', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 3. Surgeons dance (9.6 - 11.5) ----------
S(9.6, 11.5, () => {
  const sh = indoor(0xbfeee0, '#ffffff', '#cfe8e0'); const { scene, camera } = sh;
  box(scene, 4, .4, 9, 0xe0e0e0, 0, 3.2, 0, .1); box(scene, 1, 3, 1, 0x999999, 0, 1.5, 0, .1);
  const pat = makeChar({ skin: SKINS.light, shirt: 0x9fd6ff, pants: 0x9fd6ff, hair: 'curly', face: 'shock' }); scene.add(pat.g); pat.g.rotation.order = 'YXZ'; pat.g.rotation.x = -Math.PI / 2; pat.g.position.set(0, 3.9, 3.2);
  const lampG = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.2, 1, 20), M(0xffffff, { emissive: 0xffffee, emissiveIntensity: .8 })); lampG.position.set(0, 10.5, 0); scene.add(lampG);
  const docs = [-1, 1].map(s => { const d = makeChar({ skin: s < 0 ? SKINS.tan : SKINS.pale, shirt: 0x3fae8a, pants: 0x3fae8a, hair: 'cap', capColor: 0x3fae8a, face: 'grin' }); box(d.head, 1.0, .5, .1, 0x9fe0c8, 0, .45, .68, .04); scene.add(d.g); return d; });
  const spk = speaker(scene, -9, -9, .8);
  return {
    ...sh, update(T) {
      docs.forEach((d, i) => { d.g.position.set(i ? 3.4 : -3.4, 0, Math.sin(T * 3 + i * 3) * 1.5); d.g.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; dance(d, T + i, i ? 3 : 0); d.setFace('grin'); });
      spk.userData.pulse(T, true); pat.setFace('shock');
      const k = ease(seg(T, 9.6, 11.5)); look(camera, lerp(-2, 2, k), 10, lerp(19, 17, k), 0, 4.4, 0);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 9.75, 'SURGEONS', '#3fae8a', .13, true)] };
    }
  };
});

// ---------- 4. Bus driver (11.5 - 13.1) ----------
S(11.5, 13.1, () => {
  const W = town({ shadow: 30 }); const { sh, scene } = W; const camera = sh.camera;
  const bus = new THREE.Group(); scene.add(bus);
  box(bus, 16, 1.6, 4.6, 0xf2c230, 0, 1.6, 0, .3); box(bus, 16, 1.2, 4.6, 0xf2c230, 0, 7.4, 0, .3);
  box(bus, .5, 4.6, 4.6, 0xf2c230, -7.8, 4.7, 0, .1); for (let i = 0; i < 4; i++) box(bus, .4, 4.6, .4, 0xf2c230, -5 + i * 4, 4.7, 2.15, .05);
  box(bus, .4, 4.6, .4, 0xf2c230, 7.8, 4.7, 2.1, .05); box(bus, .4, 4.6, .4, 0xf2c230, 7.8, 4.7, -2.1, .05);
  box(bus, 16, 4.6, .3, 0xf2c230, 0, 4.7, -2.15, .05);
  [[-5, 2.4], [5, 2.4], [-5, -2.4], [5, -2.4]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .6, 16), M(0x1a1a1a)); w.rotation.x = Math.PI / 2; w.position.set(x, 1.1, z); bus.add(w); });
  const drv = makeChar({ skin: SKINS.dark, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x2f7bd8, face: 'grin' }); bus.add(drv.g); drv.g.position.set(5.5, .8, 0); drv.g.rotation.y = Math.PI / 2;
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(.8, .15, 8, 20), M(0x222222)); wheel.position.set(7, 4.6, 0); wheel.rotation.y = Math.PI / 2; bus.add(wheel);
  const pas = []; for (let i = 0; i < 3; i++) { const c = randomChar('shock'); bus.add(c.g); c.g.position.set(-4 + i * 3, .8, 0); c.g.rotation.y = .3; pas.push(c); }
  return {
    ...sh, update(T) {
      const x = -10 + (T - 11.5) * 8; bus.position.set(x, 0, 12 + Math.sin(T * 5) * 1.5); bus.rotation.y = Math.cos(T * 5) * .12; bus.rotation.x = Math.sin(T * 9) * .02;
      dance(drv, T, 1); drv.setFace('grin'); wheel.rotation.z = Math.sin(T * 5) * 1.5;
      pas.forEach((c, i) => { dance(c, T + i, 4 + i); c.setFace(i % 2 ? 'shock' : 'grin'); });
      look(camera, x + 4, 7, 32, x + 2, 4.5, 12);
      sh.focus(x, 0, 12);
      return { popups: [...P(T, 11.6, 'BUS DRIVERS', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 5. Wedding – day 3 (13.1 - 17.5) ----------
S(13.1, 17.5, () => {
  const sh = makeShell({ sky: 0xffc49a, fog: [120, 420], shadowSize: 25 }); const { scene, camera } = sh;
  ground(scene, 0x7fcf6a, 800);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(5, .5, 10, 30, Math.PI), M(0xffffff)); arch.position.set(0, 0, -6); scene.add(arch);
  for (let i = 0; i < 12; i++) { const a = i / 11 * Math.PI; const f = new THREE.Mesh(new THREE.SphereGeometry(.55, 10, 8), M([0xff9ac0, 0xffffff, 0xffd23a][i % 3])); f.position.set(Math.cos(a) * 5, Math.sin(a) * 5, -5.5); scene.add(f); }
  const day = sign('DAY 1', 4, 1.6, '#ffffff', '#ff5fa2', { border: '#ff5fa2' }); day.position.set(0, 9, -6); scene.add(day);
  const days = ['DAY 1', 'DAY 2', 'DAY 3'].map(t => { const s = sign(t, 4, 1.6, '#ffffff', '#ff5fa2', { border: '#ff5fa2' }); s.position.set(0, 7.3, -5.6); s.visible = false; scene.add(s); return s; }); day.visible = false;
  const bride = makeChar({ skin: SKINS.light, shirt: 0xffffff, pants: 0xffffff, dress: 0xffffff, hair: 'veil', hairColor: 0xf2c26b, face: 'grin' }); scene.add(bride.g);
  const groom = makeChar({ skin: SKINS.tan, shirt: 0x222222, sleeve: 0x222222, pants: 0x222222, tie: 0xffffff, hair: 'side', hairColor: 0x111111, face: 'grin' }); scene.add(groom.g);
  const guests = []; for (let i = 0; i < 6; i++) { const c = randomChar('grin'); c.g.position.set(-11 + (i % 3) * 3.2 + (i > 2 ? 15.8 : 0), 0, 4 + (i % 2) * 3); scene.add(c.g); guests.push(c); }
  const cake = new THREE.Group(); scene.add(cake); cake.position.set(9, 0, -3); box(cake, 3, 3, 2, 0xffffff, 0, 1.5, 0, .05); [1.2, .9, .6].forEach((r, i) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .8, 18), M(0xfff0f5)); c.position.y = 3.4 + i * .8; cake.add(c); });
  return {
    ...sh, update(T) {
      const d = Math.min(2, Math.floor(seg(T, 13.1, 16.0) * 3)); days.forEach((s, i) => s.visible = i === d);
      const tired = d / 2;
      const skyC = new THREE.Color([0xffc49a, 0x2a2f6a, 0xffd8a0][d]); scene.background = skyC; scene.fog.color = skyC; sh.sun.intensity = d === 1 ? 1.0 : 2.6;
      bride.g.position.set(-1.6, 0, 1); groom.g.position.set(1.6, 0, 1); bride.g.rotation.y = .4; groom.g.rotation.y = -.4;
      dance(bride, T, 1); dance(groom, T + .5, 0); bride.setFace(d === 2 ? 'tired' : 'grin'); groom.setFace(d === 2 ? 'tired' : 'grin');
      guests.forEach((c, i) => { dance(c, T + i, i + 2); c.setFace(d === 2 ? 'tired' : d === 1 ? 'happy' : 'grin'); c.g.rotation.y = i > 2 ? -.5 : .5; });
      const k = ease(seg(T, 13.1, 17.5)); look(camera, lerp(-2, 2, k), lerp(6, 6.5, k), lerp(19, 16, k), 0, 4.8, 1);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 13.3, 'WEDDING', '#ff9ac0', .13, true, 1.6), ...P(T, 15.0, '3 DAYS!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 6. Ice cream trucks illegal (17.5 - 19.0) ----------
S(17.5, 19.0, () => {
  const W = town({ shadow: 25 }); const { sh, scene } = W; const camera = sh.camera;
  const tr = iceTruck(scene); tr.position.set(0, 0, 4);
  const ban = sign('ILLEGAL', 7, 2, '#d6332f', '#ffffff'); ban.position.set(0, 4.5, 6.4); scene.add(ban);
  const cop = COP(); cop.g.position.set(6.5, 0, 8); cop.g.rotation.y = -.6; scene.add(cop.g);
  return {
    ...sh, update(T) {
      const st = easeOut(seg(T, 18.0, 18.25)); ban.scale.setScalar(st < 1 ? 2.2 - st * 1.2 : 1); ban.visible = T > 18.0; ban.rotation.z = -.15;
      idlePose(cop, T); cop.armR.rotation.x = -1.6; cop.armR.rotation.z = .2; cop.setFace('angry');
      const k = ease(seg(T, 17.5, 19.0)); look(camera, lerp(-3, -1, k), 6, lerp(22, 19, k), 0, 4.5, 4, T > 18 && T < 18.3 ? .15 : 0, T);
      sh.focus(0, 0, 4);
      return { popups: [...P(T, 17.6, 'ICE CREAM TRUCKS', '#ff9ac0', .13, true)] };
    }
  };
});

// ---------- 7. Headphones with nothing playing (19.0 - 22.4) ----------
S(19.0, 22.4, () => {
  const W = town({ shadow: 25 }); const { sh, scene } = W; const camera = sh.camera;
  const ppl = []; [[-6, 4, .3], [-1.5, 7, 0], [3, 5, -.3], [7, 8, -.5]].forEach(([x, z, ry], i) => { const c = randomChar('calm'); c.g.position.set(x, 0, z); c.g.rotation.y = ry; headphones(c, [0xff3b6b, 0x2f7bd8, 0xffd23a, 0x3fae4a][i]); scene.add(c.g); ppl.push(c); });
  const screen = sign('0:00 / 0:00\nSILENCE.mp3', 4, 2.4, '#111111', '#7dff6a', { border: '#7dff6a' }); scene.add(screen);
  return {
    ...sh, update(T) {
      ppl.forEach((c, i) => { idlePose(c, T + i); c.setFace(T > 21.0 ? 'calm' : 'happy'); c.legL.rotation.x = Math.sin(T * 5 + i) * .3; c.legR.rotation.x = -Math.sin(T * 5 + i) * .3; c.g.position.x += .02; });
      const sv = seg(T, 20.9, 21.2); screen.visible = sv > 0; screen.position.set(.5, 9.5, 7); screen.scale.setScalar(easeOut(sv));
      const k = ease(seg(T, 19.0, 22.4)); look(camera, lerp(-4, 2, k), lerp(6, 7, k), lerp(23, 19, k), 0, 5, 5);
      sh.focus(0, 0, 5);
      return { popups: [...P(T, 19.6, 'HEADPHONES...', '#ffffff', .13, true, 1.5), ...P(T, 21.1, 'NOTHING PLAYING', '#7dff6a', .32, true)] };
    }
  };
});

// ---------- 8. Jay finds music box in attic (22.4 - 26.1) ----------
S(22.4, 26.1, () => {
  const sh = indoor(0x8a6a4a, '#8a6a4a', '#7a5a3a', { sun: 1.0, hemi: 1.0 }); const { scene, camera } = sh;
  const beam1 = box(scene, 30, .8, .8, 0x5a3a20, 0, 10, -4, .05); const beam2 = box(scene, 30, .8, .8, 0x5a3a20, 0, 10, 4, .05);
  [[-8, -6, 3, 0xb5853a], [-10, -3, 2.4, 0xc8a060], [8, -7, 4, 0xa07040], [10, -2, 2, 0xc8a060], [-7, 2, 2.2, 0xb5853a]].forEach(([x, z, s, c]) => box(scene, s, s, s, c, x, s / 2, z, .1));
  const win = new THREE.Mesh(new THREE.CircleGeometry(2, 24), new THREE.MeshBasicMaterial({ color: 0xbfe6ff })); win.position.set(0, 7.5, -11.9); scene.add(win);
  const ray = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 4, 16, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: .15, depthWrite: false, side: THREE.DoubleSide })); ray.position.set(0, 4, -4); ray.rotation.x = -.9; scene.add(ray);
  const jay = makeChar(JAY); jay.g.position.set(0, 0, 3); scene.add(jay.g);
  const mb = musicBox(scene); mb.scale.setScalar(.9);
  const dust = []; const r = rng(2); for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.06, 4, 4), new THREE.MeshBasicMaterial({ color: 0xfff2c0 })); scene.add(m); dust.push({ m, x: (r() - .5) * 6, y: r() * 9, z: (r() - .5) * 6 - 3, s: r() * 7 }); }
  return {
    ...sh, update(T) {
      dust.forEach(p => p.m.position.set(p.x + Math.sin(T * .5 + p.s) * .4, p.y + Math.sin(T * .3 + p.s) * .5, p.z));
      const pick = seg(T, 22.6, 23.6);
      resetPose(jay); jay.setFace(T > 23.6 ? 'love' : 'happy');
      if (pick < 1) { jay.hips.rotation.x = .9 * Math.sin(pick * Math.PI); jay.armL.rotation.x = jay.armR.rotation.x = -1.5 * Math.sin(pick * Math.PI); mb.position.set(0, lerp(0, 2.4, ease(pick)), lerp(5.5, 5.2, pick)); }
      else { jay.armL.rotation.x = jay.armR.rotation.x = -1.3; jay.armL.rotation.z = .35; jay.armR.rotation.z = -.35; mb.position.set(0, 3.0, 5.3); }
      mb.userData.set(0, T); mb.rotation.y = .3;
      const k = ease(seg(T, 22.4, 26.1)); look(camera, lerp(4, 1.5, k), lerp(7, 6, k), lerp(17, 12, k), 0, lerp(4, 4.6, k), 3);
      sh.focus(0, 0, 0);
      return { vignette: .35, popups: [...P(T, 22.9, 'JAY', '#ff5fa2', .13, true, 1.0), ...P(T, 24.1, 'A MUSIC BOX?!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 9. Opens it – just a crack (26.1 - 28.8) ----------
S(26.1, 28.8, () => {
  const sh = indoor(0x8a6a4a, '#8a6a4a', '#7a5a3a', { sun: .7, hemi: .7 }); const { scene, camera } = sh;
  const jay = makeChar(JAY); jay.g.position.set(0, 0, 3); scene.add(jay.g);
  const mb = musicBox(scene); mb.position.set(0, 3.0, 5.3); mb.scale.setScalar(.9); mb.rotation.y = .3;
  const nt = notes(scene, 6);
  return {
    ...sh, update(T) {
      resetPose(jay); jay.armL.rotation.x = jay.armR.rotation.x = -1.3; jay.armL.rotation.z = .35; jay.armR.rotation.z = -.35; jay.setFace(T > 27.4 ? 'shock' : 'determined');
      const op = ease(seg(T, 26.4, 26.9)) * .35; mb.userData.set(op, T);
      nt(T, (u, i) => new THREE.Vector3(1.6 + u * (1 + i * .4), 3.6 + u * 3, 4.6), T > 26.9);
      const k = ease(seg(T, 26.1, 28.8)); look(camera, lerp(1.5, .5, k), lerp(5.8, 5, k), lerp(10, 8.8, k), 0, lerp(4.4, 4.0, k), 4.6, .02, T);
      sh.focus(0, 0, 3);
      return { vignette: .55, popups: [...P(T, 27.6, 'JUST A CRACK...', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 10. Melody out the window – town dances (28.8 - 32.7) ----------
S(28.8, 32.7, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const house = building(scene, -12, 2, 10, 13, 8, 0x9b6bd6); const roofP = new THREE.Mesh(new THREE.ConeGeometry(7.5, 4, 4), M(0x8a3a3a, { flatShading: true })); roofP.position.set(-12, 15, 2); roofP.rotation.y = Math.PI / 4; scene.add(roofP);
  const aw = new THREE.Mesh(new THREE.CircleGeometry(1.2, 20), new THREE.MeshBasicMaterial({ color: 0xffe9a0 })); aw.position.set(-12, 11, 6.02); scene.add(aw);
  const nt = notes(scene, 18);
  const ppl = []; for (let i = 0; i < 9; i++) { const c = randomChar('calm'); c.g.position.set(-4 + (i % 3) * 5 + (i > 5 ? 2 : 0), 0, 4 + Math.floor(i / 3) * 4); c.g.rotation.y = -.3 + (i % 3) * .3; scene.add(c.g); ppl.push(c); }
  return {
    ...sh, update(T) {
      nt(T, (u, i) => new THREE.Vector3(-12 + u * (8 + (i % 6) * 3), 11 + Math.sin(u * 3) * 2 - u * 3, 6 + u * (i % 3) * 3), true);
      const go = T > 31.0;
      ppl.forEach((c, i) => { if (go) { dance(c, T + i * .2, i); c.setFace('shock'); } else { idlePose(c, T + i); c.setFace('calm'); c.head.rotation.y = -.6; } });
      const k = ease(seg(T, 28.8, 32.7));
      if (!go) look(camera, lerp(-6, -2, k), lerp(11, 9, k), lerp(22, 26, k), lerp(-10, -4, k), 8, 4);
      else look(camera, 2, 8, 30, 2, 4.5, 8, .03, T);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, 29.2, 'IT ESCAPED!', '#ffd23a', .13, true, 1.6), ...P(T, 31.1, 'EVERYONE DANCES!', '#ff5fa2', .13, true)] };
    }
  };
});

// ---------- 11. Cars spin (32.7 - 34.8) ----------
S(32.7, 34.8, () => {
  const W = town({ shadow: 40 }); const { sh, scene } = W; const camera = sh.camera;
  const cars = [0xe8503f, 0x2f7bd8, 0x3fae6a].map((c, i) => { const v = car(scene, c); v.position.set([-5.5, 5.5, 0][i], 0, [10, 10, 18][i]); return v; });
  return {
    ...sh, update(T) {
      cars.forEach((v, i) => { v.rotation.y = T * (3 + i * .5) * (i % 2 ? -1 : 1); v.position.y = Math.abs(Math.sin(T * 6 + i)) * .5; });
      const k = ease(seg(T, 32.7, 34.8)); look(camera, lerp(-6, 6, k), 22, 44, 0, 2, 13);
      sh.focus(0, 0, 12);
      return { speed: .4, popups: [...P(T, 33.1, 'CARS SPIN!', '#7fd0ff', .13, true)] };
    }
  };
});

// ---------- 12. Police robot (34.8 - 36.6) ----------
S(34.8, 36.6, () => {
  const W = town({ shadow: 20 }); const { sh, scene } = W; const camera = sh.camera;
  const cops = []; for (let i = 0; i < 3; i++) { const c = COP(); c.g.position.set(-3.6 + i * 3.6, 0, 6 - (i % 2) * 2); scene.add(c.g); cops.push(c); }
  const pc = vehicle(scene, 0xffffff, 9); pc.position.set(4, 0, -1); pc.rotation.y = .3;
  const lb = box(pc, 2, .5, 1, 0x2850ff, -.4, 5.4, 0, .1);
  return {
    ...sh, update(T) {
      cops.forEach((c, i) => { dance(c, T + i * .25, 2); c.setFace('determined'); });
      lb.material = M(Math.floor(T * 6) % 2 ? 0x2850ff : 0xff2828);
      const k = ease(seg(T, 34.8, 36.6)); look(camera, lerp(-2, 2, k), 6, lerp(26, 23, k), 0, 4.8, 5);
      sh.focus(0, 0, 5);
      return { popups: [...P(T, 35.2, 'THE ROBOT!', '#7fd0ff', .13, true)] };
    }
  };
});

// ---------- 13. Mayor moonwalks into fountain (36.6 - 39.1) ----------
S(36.6, 39.1, () => {
  const W = town({ shadow: 25 }); const { sh, scene } = W; const camera = sh.camera;
  fountain(scene, 0, 2);
  const mayor = makeChar(MAYOR); scene.add(mayor.g); const sash = box(mayor.hips, 2.1, .4, 1.1, 0xd6332f, 0, 1.2, 0, .05); sash.rotation.z = .6;
  const sp = splash(scene, 30, new THREE.Vector3(0, 1.4, 4.5));
  return {
    ...sh, update(T) {
      const fall = 38.3; const u = seg(T, 36.6, fall);
      if (T < fall) { resetPose(mayor); const s = Math.sin(T * 8); mayor.legL.rotation.x = s * .25; mayor.legR.rotation.x = -s * .25; mayor.hips.rotation.x = -.1; mayor.armL.rotation.x = .5 + s * .3; mayor.armR.rotation.x = .5 - s * .3; mayor.g.position.set(0, 0, lerp(12, 6.2, u)); mayor.g.rotation.set(0, 0, 0); mayor.setFace('grin'); }
      else { const f = seg(T, fall, fall + .5); resetPose(mayor); mayor.g.position.set(0, lerp(0, .3, f), lerp(6.2, 4.2, f)); mayor.g.rotation.set(-f * 1.2, 0, 0); mayor.armL.rotation.z = -2.6; mayor.armR.rotation.z = 2.6; mayor.setFace('shock'); }
      sp(T > fall + .3 ? T - fall - .3 : -1);
      const k = ease(seg(T, 36.6, 39.1)); look(camera, lerp(10, 9, k), 7, lerp(16, 14, k), 0, 4, lerp(10, 6, k), T > fall + .3 && T < fall + .7 ? .15 : 0, T);
      sh.focus(0, 0, 5);
      return { popups: [...P(T, 37.1, 'MOONWALK', '#ffffff', .13, true, 1.2), ...P(T, 38.65, 'SPLASH!', '#4fb8f0', .13, true)] };
    }
  };
});

// ---------- 14. The box won't close (39.1 - 41.4) ----------
S(39.1, 41.4, () => {
  const W = town({ shadow: 20 }); const { sh, scene } = W; const camera = sh.camera;
  const jay = makeChar(JAY); jay.g.position.set(0, 0, 6); scene.add(jay.g);
  const mb = musicBox(scene); mb.scale.setScalar(.9);
  const nt = notes(scene, 10);
  return {
    ...sh, update(T) {
      resetPose(jay); const s = Math.sin(T * 14);
      jay.armL.rotation.x = -1.3; jay.armR.rotation.x = -1.9 + s * .4; jay.armL.rotation.z = .35; jay.armR.rotation.z = -.35; jay.hips.rotation.z = Math.sin(T * 9) * .1; jay.hips.position.y = 2 + Math.abs(Math.sin(T * 9)) * .2; jay.setFace('shock');
      mb.position.set(0, 2.5, 8.3); mb.rotation.y = .2; mb.userData.set(1.2 + s * .3, T);
      nt(T, (u, i) => new THREE.Vector3((i - 5) * u * 1.2, 4 + u * 6, 8.3 - u * 2), true);
      const k = ease(seg(T, 39.1, 41.4)); look(camera, lerp(-2, 1, k), lerp(7.5, 7, k), lerp(17, 15, k), 0, 5.0, 6, .05, T);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, 40.1, "WON'T CLOSE!", '#ff3b30', .13, true)] };
    }
  };
});

// ---------- 15. Conga chase (41.4 - 47.2) ----------
S(41.4, 47.2, () => {
  const W = town({ shadow: 40 }); const { sh, scene } = W; const camera = sh.camera;
  const jay = makeChar(JAY); scene.add(jay.g); const mb = musicBox(scene); mb.scale.setScalar(.7);
  const line = []; for (let i = 0; i < 12; i++) { const c = randomChar('angry'); scene.add(c.g); line.push(c); }
  const nt = notes(scene, 10);
  return {
    ...sh, update(T) {
      const x = -20 + (T - 41.4) * 7.5;
      jay.g.position.set(x, 0, 12); jay.g.rotation.y = Math.PI / 2 + Math.sin(T * 9) * .3; runPose(jay, T * 13); jay.armL.rotation.z = -2.4 + Math.sin(T * 9) * .3; jay.armL.rotation.x = 0; jay.setFace('shock');
      jay.hips.rotation.z = Math.sin(T * 9) * .15;
      mb.position.set(x + .8, 4.9 + Math.sin(T * 13) * .2, 12 - 1.6); mb.userData.set(1.1, T);
      line.forEach((c, i) => { const lx = x - 6 - i * 2.3; c.g.position.set(lx, 0, 12 + Math.sin(T * 3 - i * .5) * 1.5); c.g.rotation.y = Math.PI / 2; resetPose(c);
        const s = Math.sin(T * 9 + i * .4); c.legL.rotation.x = s * .7; c.legR.rotation.x = -s * .7; c.armL.rotation.x = -1.5; c.armR.rotation.x = -1.5; c.hips.position.y = 2 + Math.abs(s) * .3; c.hips.rotation.z = s * .12; c.setFace(i % 3 ? 'angry' : 'determined'); });
      nt(T, (u, i) => new THREE.Vector3(x - u * (5 + i * 2), 6 + u * 4, 11), true);
      const k = ease(seg(T, 41.4, 47.2));
      if (T < 44.2) look(camera, x + 6, 6, 28, x - 1.5, 4.5, 12);
      else look(camera, x - 14, 14, 34, x - 10, 4, 12);
      sh.focus(x - 8, 0, 12);
      return { speed: .35, popups: [...P(T, 41.6, 'RUN, JAY!', '#ff5fa2', .13, true, 2.4), ...P(T, 44.6, 'CONGA LINE!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 16. Radio tower – throw (47.2 - 50.6) ----------
S(47.2, 50.6, () => {
  const W = town({ shadow: 50 }); const { sh, scene } = W; const camera = sh.camera;
  radioTower(scene, RT.x, RT.z + 30, 40);
  const jay = makeChar(JAY); scene.add(jay.g); const mb = musicBox(scene); mb.scale.setScalar(.7);
  const TZ = RT.z + 30;
  return {
    ...sh, update(T) {
      const cu = ease(seg(T, 47.3, 48.7));
      if (T < 48.7) { const y = lerp(0, 40, cu); jay.g.position.set(0, y, TZ + 2.8); jay.g.rotation.y = Math.PI; resetPose(jay); const s = Math.sin(T * 14); jay.armL.rotation.x = -2.8 + s * .4; jay.armR.rotation.x = -2.8 - s * .4; jay.legL.rotation.x = -.6 + s * .5; jay.legR.rotation.x = -.6 - s * .5; jay.setFace('determined');
        mb.position.set(.6, y + 3, TZ + 2.0); mb.userData.set(1, T); look(camera, 14, y + 4, TZ + 26, 0, y + 4, TZ); }
      else { jay.g.position.set(0, 40.2, TZ); jay.g.rotation.y = 0; resetPose(jay); const th = seg(T, 48.8, 49.2); jay.armR.rotation.x = lerp(-.4, -3.0, th); jay.armR.rotation.z = .1; jay.setFace('determined');
        const fu = T - 49.1; if (fu < 0) mb.position.set(1.5, 43, TZ + .8); else mb.position.set(1.5 + fu * 2, 46 + fu * 16, TZ + .8 + fu * 3); mb.rotation.set(fu * 4, fu * 3, 0); mb.userData.set(1, T);
        const k = ease(seg(T, 48.7, 50.6)); look(camera, lerp(6, 3, k), lerp(47, 46, k), TZ + lerp(14, 20, k), 0, lerp(45, 48, k), TZ); }
      sh.focus(0, 40, TZ);
      return { popups: [...P(T, 47.4, 'CLIMB!', '#ffd23a', .13, true, 1.4), ...P(T, 49.1, 'BYE BYE!', '#ff5fa2', .13, true)] };
    }
  };
});

// ---------- 17. Silence – everyone collapsed (50.6 - 53.5) ----------
S(50.6, 53.5, () => {
  const W = town({ shadow: 30 }); const { sh, scene } = W; const camera = sh.camera;
  const ppl = []; for (let i = 0; i < 10; i++) { const c = randomChar('tired'); c.g.position.set(-12 + (i % 5) * 6, 0, 4 + Math.floor(i / 5) * 6); c.g.rotation.order = 'YXZ'; c.g.rotation.y = i * 1.3; scene.add(c.g); ppl.push(c); }
  return {
    ...sh, update(T) {
      const f = ease(seg(T, 51.9, 52.5));
      ppl.forEach((c, i) => { resetPose(c); c.g.rotation.x = -f * Math.PI / 2 * (i % 2 ? 1 : -1); c.g.position.y = f * .5; c.setFace(f > .5 ? 'sleep' : 'tired'); c.armL.rotation.z = -.4 - f; c.armR.rotation.z = .4 + f; });
      const k = ease(seg(T, 50.6, 53.5)); look(camera, lerp(0, 3, k), lerp(16, 22, k), lerp(26, 22, k), 0, 1, 7);
      sh.focus(0, 0, 7);
      return { popups: [...P(T, 50.9, 'SILENCE.', '#ffffff', .13, true, 99)] };
    }
  };
});

// ---------- 18. Someone whistling (53.5 - 57.4) ----------
S(53.5, 57.4, () => {
  const sh = makeShell({ sky: 0xffb070, fog: [120, 420], shadowSize: 25 }); const { scene, camera } = sh;
  ground(scene, 0x6fbf5a, 800);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(0x5aaf4a, { flatShading: true })); hill.position.set(0, -12, -10); hill.scale.set(1.4, 1, 1); scene.add(hill);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(10, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffe28a })); sun.position.set(0, 18, -120); scene.add(sun);
  const gp = makeChar(GRANDPA); scene.add(gp.g); gp.g.position.set(0, 7.9, -6);
  const lips = box(gp.head, .35, .35, .15, 0x6a2a1a, 0, .42, .74, .1);
  const nt = notes(scene, 8, [0xffffff]);
  return {
    ...sh, update(T) {
      idlePose(gp, T); gp.setFace('calm'); gp.armL.rotation.z = -.3; gp.armR.rotation.x = -.4; gp.hips.rotation.z = Math.sin(T * 3) * .06;
      nt(T, (u, i) => new THREE.Vector3(.4 + u * (i - 4) * 1.5, 14 + u * 6, -5.5 + u * 3), T > 55.6);
      const reveal = T > 55.4;
      if (!reveal) { const k = ease(seg(T, 53.5, 55.4)); look(camera, 0, lerp(4, 6, k), lerp(70, 50, k), 0, 9, -6); }
      else { const k = ease(seg(T, 55.4, 57.4)); look(camera, lerp(2, 1, k), 13, lerp(11, 8.5, k), 0, 11.6, -6); }
      sh.focus(0, 8, -6);
      return { vignette: .3, popups: [...P(T, 53.9, 'BUT THEN...', '#ffffff', .13, true, 1.6), ...P(T, 56.2, 'WHISTLING!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 19. End – question (57.4 - end) ----------
S(57.4, TOTAL, () => {
  const W = town(); const { sh, scene } = W; const camera = sh.camera;
  const jay = makeChar(JAY); jay.g.position.set(0, 0, 6); scene.add(jay.g);
  const ppl = []; [[-5, 3], [5, 3], [-8, 8], [8, 8], [-2.5, 10], [2.5, 10]].forEach(([x, z], i) => { const c = randomChar('grin'); c.g.position.set(x, 0, z); scene.add(c.g); ppl.push(c); });
  const nt = notes(scene, 14);
  return {
    ...sh, update(T) {
      dance(jay, T, 3); jay.setFace('shock');
      ppl.forEach((c, i) => { dance(c, T + i * .3, i); c.setFace(i % 2 ? 'grin' : 'shock'); });
      nt(T, (u, i) => new THREE.Vector3((i - 7) * 1.4, 2 + u * 12, 4 + (i % 3) * 3), true);
      const k = ease(seg(T, 57.4, TOTAL)); look(camera, lerp(-2, 2, k), lerp(5, 6, k), lerp(20, 24, k), 0, 4.6, 6);
      sh.focus(0, 0, 6);
      return { endcard: T - 58.95, popups: T < 58.95 ? [{ text: 'WHAT SONG MAKES YOU DANCE?', color: '#ffd23a', y: .14, t0: 57.5, big: true }] : [] };
    }
  };
});
