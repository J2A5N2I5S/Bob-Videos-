import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, treadmill, blitzer, makeShell, look } from './lib.js';

export const EN = location.search.includes('lang=en');
const tr = (de, en) => EN ? en : de;
const R = rng(7);
const SHIRTS = [0xe94b3c, 0x2f7bd8, 0xf2c230, 0x8e44ad, 0x16a085, 0xff7f50, 0xff5fa2, 0x3dd16b, 0xffffff, 0x34495e];
const PANTS = [0x23314d, 0x2b2b2b, 0x3b5bdb, 0x6d4c41, 0x1e824c];
const HAIRS = ['spiky', 'curly', 'bun', 'long', 'side', 'default', 'bald'];
const HAIRC = [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b, 0xc0392b, 0x5a3825];
const SK = Object.values(SKINS);
const pick = a => a[Math.floor(R() * a.length)];
export function randomChar(face = 'happy', extra = {}) {
  return makeChar({ skin: pick(SK), shirt: pick(SHIRTS), pants: pick(PANTS), hair: pick(HAIRS), hairColor: pick(HAIRC), face, glasses: R() < .2, ...extra });
}
const TIM = { skin: SKINS.light, shirt: 0x2fbf5a, pants: 0x23314d, hair: 'spiky', hairColor: 0x5a3220, shoes: 0xf5f5f5, face: 'happy' };
const COP = () => makeChar({ skin: pick(SK), shirt: 0x2850b8, pants: 0x1b2440, hair: 'cap', capColor: 0x1b2a6b, badge: true, face: 'angry', mustache: R() < .5 });

function checkerTex(a = '#ffffff', b = '#1d1f26', n = 8) {
  const t = canvasTex(256, 256, g => { const s = 256 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function room(scene, w, d, h, wall, floorMat) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  const wm = M(wall, { roughness: .9 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wm); back.position.set(0, h / 2, -d / 2); back.receiveShadow = true; scene.add(back);
  const l = new THREE.Mesh(new THREE.PlaneGeometry(d, h), wm); l.rotation.y = Math.PI / 2; l.position.set(-w / 2, h / 2, 0); l.receiveShadow = true; scene.add(l);
  const r = new THREE.Mesh(new THREE.PlaneGeometry(d, h), wm); r.rotation.y = -Math.PI / 2; r.position.set(w / 2, h / 2, 0); r.receiveShadow = true; scene.add(r);
  const c = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M(0xf4f4f4)); c.rotation.x = Math.PI / 2; c.position.y = h; scene.add(c);
}
function picture(scene, x, y, z, w, h, draw, ry = 0) {
  const t = canvasTex(256, Math.round(256 * h / w), draw);
  const fr = box(scene, w + .5, h + .5, .2, 0xc8963e, x, y, z, .05); fr.rotation.y = ry;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t })); p.position.set(x, y, z); p.rotation.y = ry; p.translateZ(.12); scene.add(p);
}
function townBlock(scene, seed = 1, opts = {}) {
  const r = rng(seed); const cols = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6];
  return { r, cols };
}
function confettiSystem(scene, n, origin, colors = [0xff4f7b, 0xffd23a, 0x4fc3ff, 0x7dff6a, 0xffffff]) {
  const r = rng(99); const parts = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.35, .08, .25), M(colors[i % colors.length])); m.visible = false; scene.add(m); parts.push({ m, v: new THREE.Vector3((r() - .5) * 16, 8 + r() * 12, (r() - .5) * 16), s: new THREE.Vector3(r() * 9, r() * 9, r() * 9) }); }
  return (t) => { for (const p of parts) { if (t < 0) { p.m.visible = false; continue; } p.m.visible = true; p.m.position.set(origin.x + p.v.x * t, origin.y + p.v.y * t - 9 * t * t * .8, origin.z + p.v.z * t); if (p.m.position.y < .05) p.m.position.y = .05; p.m.rotation.set(p.s.x * t, p.s.y * t, p.s.z * t); } };
}
function dustSystem(scene, n = 24, col = 0xd9cbb0) {
  const r = rng(5); const parts = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .8, flatShading: true })); m.visible = false; scene.add(m); parts.push({ m, a: r() * Math.PI * 2, sp: 3 + r() * 6, up: 1 + r() * 3 }); }
  return (t, x, z) => { for (const p of parts) { if (t < 0 || t > 1.2) { p.m.visible = false; continue; } p.m.visible = true; const k = easeOut(t / 1.2); p.m.position.set(x + Math.cos(p.a) * p.sp * k, .4 + p.up * k, z + Math.sin(p.a) * p.sp * k); p.m.scale.setScalar(.7 + k * .8); p.m.material.opacity = .8 * (1 - t / 1.2); } };
}
function trailPuffs(scene, n = 14) {
  const parts = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.45, 0), new THREE.MeshStandardMaterial({ color: 0xe8e2d4, transparent: true, opacity: .7, flatShading: true })); scene.add(m); parts.push(m); }
  return (t, posFn, period = .08) => { parts.forEach((m, i) => { const age = (t % (period * n)) + i * period; const a = age % (period * n); const p = posFn(t - a); m.position.set(p.x, .4 + a * 2, p.z); m.scale.setScalar(.6 + a * 3); m.material.opacity = Math.max(0, .7 - a * 1.2); }); };
}

// =====================================================================
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build });

// ---------- 1. Town square: everyone runs ----------
S(0, 6.84, () => {
  const sh = makeShell({ shadowSize: 45 }); const { scene, camera } = sh;
  ground(scene, 0x8e97a2); patch(scene, 0, 0, 70, 70, 0x9aa3ad, .01);
  [[-30, -30], [30, -30], [-30, 30], [30, 30]].forEach(([x, z]) => patch(scene, x, z, 22, 22, 0x5bbf4a));
  // fountain
  const f1 = new THREE.Mesh(new THREE.CylinderGeometry(7, 7.5, 1.4, 40), M(0x4b8fe0)); f1.position.y = .7; f1.castShadow = f1.receiveShadow = true; scene.add(f1);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(6.3, 6.3, .2, 40), M(0x7fd3ff, { roughness: .15 })); w.position.y = 1.35; scene.add(w);
  const f2 = new THREE.Mesh(new THREE.CylinderGeometry(.8, 1.1, 4, 16), M(0xf2f2f2)); f2.position.y = 2.5; f2.castShadow = true; scene.add(f2);
  const heart = new THREE.Mesh(new THREE.OctahedronGeometry(1.6, 0), M(0xe6334d)); heart.position.y = 5.3; heart.castShadow = true; scene.add(heart);
  const jets = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.25, 8, 6), M(0xbfe9ff, { roughness: .1 })); scene.add(m); jets.push(m); }
  // buildings
  const cols = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6];
  for (let i = 0; i < 7; i++) building(scene, -60 + i * 20, -58, 18, 22 + (i * 7) % 16, 14, cols[i]);
  for (let i = 0; i < 5; i++) { building(scene, -58, -30 + i * 18, 14, 18 + (i * 5) % 12, 16, cols[(i + 3) % 7]); building(scene, 58, -30 + i * 18, 14, 20 + (i * 3) % 14, 16, cols[(i + 5) % 7]); }
  [[-22, -22, 0xf0a030], [22, -22, 0xf2c230], [-24, 20, 0x3fae4a], [24, 22, 0xe0702a], [-36, -4, 0xf2c230], [36, 4, 0xf0a030], [0, -40, 0x3fae4a]].forEach(([x, z, c]) => tree(scene, x, z, c, 1.1));
  [[-12, -18], [12, -18], [-18, 10], [18, 10]].forEach(([x, z]) => lamp(scene, x, z));
  bench(scene, -26, 0, Math.PI / 2); bench(scene, 26, -6, -Math.PI / 2);
  const sg = sign(tr('STEHEN BLEIBEN\n= 1000 €', 'NO STOPPING!\n$1000 FINE'), 9, 4.5); sg.position.set(7, 7.5, 16); sg.rotation.y = -.25; scene.add(sg);
  box(scene, .4, 6, .4, 0x333333, 7, 3, 15.8, .05);
  // runners
  const runners = []; for (let i = 0; i < 18; i++) { const c = randomChar(R() < .5 ? 'grin' : 'happy'); scene.add(c.g); runners.push({ c, r: 11 + (i % 4) * 3.2 + R(), sp: (.42 + R() * .25) * (i % 5 === 0 ? -1 : 1), a0: R() * 6.28, ph: R() * 6 }); }
  return {
    ...sh, update(t) {
      for (const o of runners) { const a = o.a0 + t * o.sp; const x = Math.cos(a) * o.r, z = Math.sin(a) * o.r; o.c.g.position.set(x, 0, z); o.c.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a)) * (o.sp > 0 ? 1 : -1) + (o.sp > 0 ? 0 : Math.PI); runPose(o.c, o.ph + t * 12, 1); }
      // proper facing: tangent direction
      for (const o of runners) { const a = o.a0 + t * o.sp; const dx = -Math.sin(a) * Math.sign(o.sp), dz = Math.cos(a) * Math.sign(o.sp); o.c.g.rotation.y = Math.atan2(dx, dz); }
      heart.rotation.y = t * 1.5; jets.forEach((j, i) => { const a = i / 10 * 6.28; const k = ((t * 1.3 + i * .1) % 1); j.position.set(Math.cos(a) * (1 + k * 4), 5 + k * 3 - k * k * 6, Math.sin(a) * (1 + k * 4)); });
      const k = ease(t / 6.84);
      look(camera, lerp(10, -3, k), lerp(46, 10, k), lerp(62, 40, k), 0, lerp(0, 4, k), lerp(0, 4, k));
      sh.focus(0, 0, 5);
      return {};
    }
  };
});

// ---------- 2. Tim runs past Büro / Bäcker / WC ----------
S(6.84, 9.84, () => {
  const sh = makeShell(); const { scene, camera } = sh;
  ground(scene, 0x8e97a2); patch(scene, 30, -6, 200, 10, 0xc7c2b8);
  const shops = [[tr('BÜRO','OFFICE'), 9, 0x4f7fd9], [tr('BÄCKER','BAKERY'), 19, 0xf0b23a], [tr('WC','TOILET'), 33, 0x2fa3a8]];
  const cols = [0xe8503f, 0x3fae6a, 0x9b6bd6, 0xe2725b];
  for (let i = -2; i < 12; i++) building(scene, i * 9, -18, 8.6, 14 + (i * 7 % 6), 12, cols[(i + 8) % 4]);
  shops.forEach(([n, x, c]) => { box(scene, 8, 9, 1, c, x, 4.5, -11.6, .1); box(scene, 3, 5.5, .3, 0x5b3b22, x, 2.75, -11, .05); const s = sign(n, 6, 2.2, '#ffffff', '#222222', { border: '#222' }); s.position.set(x, 8.2, -10.9); scene.add(s); });
  [-6, 13, 25, 40].forEach((x, i) => tree(scene, x, -8, [0xf0a030, 0x3fae4a, 0xf2c230, 0xe0702a][i]));
  const tim = makeChar(TIM); scene.add(tim.g); tim.g.rotation.y = Math.PI / 2;
  const bread = box(tim.armR, .6, .6, 2.6, 0xd99a4e, 0, -2, .6, .25); bread.visible = false;
  const others = []; for (let i = 0; i < 5; i++) { const c = randomChar('grin'); scene.add(c.g); others.push({ c, x0: -10 + i * 9, z: -5 - (i % 2) * 2.5, sp: 8 + R() * 6, dir: i % 2 ? -1 : 1 }); }
  return {
    ...sh, update(t) {
      const x = t * 14; tim.g.position.set(x, 0, 0); runPose(tim, t * 15, 1.1);
      tim.setFace(t > 2.2 ? 'grin' : 'determined');
      bread.visible = t > 1.25; if (bread.visible) tim.armR.rotation.x = -1.2;
      for (const o of others) { o.c.g.position.set(o.x0 + o.dir * o.sp * t, 0, o.z); o.c.g.rotation.y = o.dir * Math.PI / 2; runPose(o.c, t * 13 + o.x0, 1); }
      look(camera, x + 2, 4.5, 14, x + 1.5, 4.2, -3, .05, t); sh.focus(x, 0, 0);
      return { speed: .35 };
    }
  };
});

// ---------- 3. Oma Erna overtakes the bus ----------
S(9.84, 13.68, () => {
  const sh = makeShell({ shadowSize: 50 }); const { scene, camera } = sh;
  ground(scene, 0x6f7782); patch(scene, 60, 8, 400, 6, 0xc7c2b8); patch(scene, 60, -14, 400, 8, 0x5bbf4a);
  for (let i = 0; i < 40; i++) box(scene, 3, .05, .4, 0xffffff, -40 + i * 7, .03, -3.5, .01);
  const cols = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9];
  for (let i = -3; i < 22; i++) building(scene, i * 12, -30, 11, 16 + (i * 5 % 10), 12, cols[(i + 15) % 5]);
  for (let i = -3; i < 22; i++) if (i % 2 === 0) tree(scene, i * 12 + 4, -14, [0xf0a030, 0x3fae4a, 0xf2c230][(i + 9) % 3]);
  const bus = vehicle(scene, 0xf2c230, 16, true); bus.position.z = -6;
  const bs = sign(tr('LINIE 7','LINE 7'), 4, 1.2, '#222', '#ffd23a'); bs.position.set(8.1, 5.8, -6); bs.rotation.y = Math.PI / 2; scene.add(bs);
  const oma = makeChar({ skin: SKINS.pale, shirt: 0xe86aa0, pants: 0x7a4fb5, hair: 'bun', hairColor: 0xdedede, glasses: true, face: 'determined', shoes: 0xffffff });
  scene.add(oma.g); oma.g.rotation.y = Math.PI / 2;
  const walker = new THREE.Group(); scene.add(walker);
  [[-1.3, 0], [1.3, 0]].forEach(([z]) => { box(walker, .2, 3.4, .2, 0xbfc5cc, 0, 1.7, z, .05); box(walker, 1.4, .2, .2, 0xbfc5cc, -.6, 3.3, z, .05); box(walker, .2, 3.4, .2, 0xbfc5cc, -1.2, 1.7, z, .05); });
  box(walker, .2, .2, 2.8, 0xbfc5cc, 0, 2.2, 0, .05);
  const puffs = trailPuffs(scene);
  return {
    ...sh, update(t) {
      const bx = 6 + t * 10, ox = -10 + t * 17.5;
      bus.position.x = bx; bus.position.y = Math.sin(t * 20) * .05;
      oma.g.position.set(ox, 0, 6); runPose(oma, t * 17, 1.15); oma.armL.rotation.x = oma.armR.rotation.x = -1.3;
      oma.setFace(ox > bx + 2 ? 'grin' : 'determined');
      walker.position.set(ox + 2.6, Math.abs(Math.sin(t * 17)) * .6, 6);
      puffs(t, (tt) => ({ x: -10 + tt * 17.5 - 1, z: 6 }));
      const cx = lerp(-2, 3, t / 3.84) + t * 14;
      look(camera, cx, 4, 26, cx + 2, 3.5, 0, .08, t); sh.focus(cx, 0, 0);
      const pass = ox > bx + 8;
      return { speed: .5, popups: pass ? [{ text: tr('ÜBERHOLT!','OVERTAKEN!'), color: '#ffd23a', y: .26, t0: 12.7 }] : [] };
    }
  };
});

// ---------- 4. Restaurant on treadmills ----------
S(13.68, 17.58, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 20 }); const { scene, camera } = sh;
  const ft = checkerTex(); ft.repeat.set(5, 5);
  room(scene, 36, 30, 16, 0x48b8ae, new THREE.MeshStandardMaterial({ map: ft, roughness: .6 }));
  box(scene, 36, 4, .3, 0xd6332f, 0, 2, -14.8, .05);
  box(scene, 16, 7, .2, M(0xbfe3ff, { roughness: .2 }), 0, 9, -14.9, .05);
  picture(scene, -14, 9, -14.7, 4, 3, (g, w, h) => { g.fillStyle = '#ffe6ef'; g.fillRect(0, 0, w, h); g.fillStyle = '#e6334d'; g.font = `700 ${h * .7}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♥', w / 2, h / 2); });
  [-6, 0, 6].forEach(x => { box(scene, .1, 5, .1, 0x222222, x, 13.5, -2, .02); const sh2 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.4, 16, 1, true), M(0xf29b4b, { side: THREE.DoubleSide })); sh2.position.set(x, 10.7, -2); scene.add(sh2); const pl = new THREE.PointLight(0xffd9a0, 40, 25); pl.position.set(x, 10, -2); scene.add(pl); });
  const tm1 = treadmill(scene, 0, -5.2, 0), tm2 = treadmill(scene, 0, 5.2, Math.PI);
  const table = new THREE.Group(); scene.add(table);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, .25, 32), M(0xffffff)); top.position.y = 4.3; top.castShadow = top.receiveShadow = true; table.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, 4.3, 12), M(0x999999)); leg.position.y = 2.15; table.add(leg);
  [[-.8, 1], [.8, -1]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.9, .7, .15, 20), M(0xf7f7f7)); p.position.set(x, 4.5, z); table.add(p); box(table, .6, .35, .6, 0xe0702a, x, 4.7, z, .15); });
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .8, 10), M(0xfff0d0)); candle.position.set(0, 4.85, 0); table.add(candle);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(.15, 8, 6), M(0xffc040, { emissive: 0xffa020, emissiveIntensity: 2 })); flame.position.set(0, 5.35, 0); table.add(flame);
  const a = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'curly', hairColor: 0x111111, face: 'happy' });
  const b = makeChar({ skin: SKINS.light, shirt: 0xff5fa2, pants: 0x3b5bdb, hair: 'long', hairColor: 0xf2c26b, face: 'love' });
  a.g.position.set(0, .55, -6.2); b.g.position.set(0, .55, 6.2); b.g.rotation.y = Math.PI; scene.add(a.g, b.g);
  const fork = box(a.armR, .15, .15, 1.6, 0xcccccc, 0, -1.9, .6, .05);
  const waiter = makeChar({ skin: SKINS.tan, shirt: 0xffffff, pants: 0x111111, tie: 0x111111, hair: 'side', face: 'grin' }); scene.add(waiter.g);
  const tray = box(waiter.g, 2.4, .15, 2.4, 0xcccccc, 0, 5.2, 1.4, .05); box(waiter.g, .8, .8, .8, 0xd6332f, 0, 5.7, 1.4, .3);
  return {
    ...sh, update(t) {
      runPose(a, t * 13, .85); runPose(b, t * 13 + 1.3, .85);
      a.armR.rotation.x = -1.3 + Math.sin(t * 9) * .4; b.armL.rotation.x = -1.1 + Math.sin(t * 9 + 1) * .4;
      a.setFace(Math.sin(t * 2) > 0 ? 'happy' : 'grin');
      const wx = -16 + ((t * 11) % 32); waiter.g.position.set(wx, 0, -10); waiter.g.rotation.y = Math.PI / 2; runPose(waiter, t * 14, 1); waiter.armL.rotation.x = waiter.armR.rotation.x = -1.5;
      flame.scale.setScalar(1 + Math.sin(t * 30) * .2);
      const ang = lerp(.65, .95, ease(t / 3.9));
      look(camera, Math.sin(ang) * 21, lerp(9, 7.5, t / 3.9), Math.cos(ang) * 21, 0, 4.5, 0); sh.focus(0, 0, 0);
      return {};
    }
  };
});

// ---------- 5. Sleeping while running ----------
S(17.58, 19.76, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: .5, hemi: .45, shadowSize: 18 }); const { scene, camera } = sh;
  sh.sun.color.setHex(0x9fb8ff);
  room(scene, 30, 26, 15, 0x1f3f9a, M(0x8a5a3a, { roughness: .8 }));
  const win = box(scene, 8, 6, .2, M(0x0b1640), -5, 8.5, -12.9, .05);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.2, 20, 14), M(0xfff8d6, { emissive: 0xfff2b0, emissiveIntensity: 1 })); moon.position.set(-3, 9.5, -12.7); scene.add(moon);
  picture(scene, 7, 9, -12.8, 4, 3, (g, w, h) => { g.fillStyle = '#ffe6ef'; g.fillRect(0, 0, w, h); g.fillStyle = '#e6334d'; g.font = `700 ${h * .7}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♥', w / 2, h / 2); });
  const tm = treadmill(scene, 0, 0, 0);
  box(scene, 2.4, .6, 1.4, 0xffffff, 0, 4.9, 2.4, .25); // pillow on display
  box(scene, 2.8, 2.2, 2.8, 0x6b4a2f, 6, 1.1, -3, .1);
  const lampL = new THREE.PointLight(0xffc27a, 60, 22); lampL.position.set(6, 5, -3); scene.add(lampL);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(1, 1.2, 14, 1, true), M(0xffe2a8, { emissive: 0xffc070, emissiveIntensity: .8, side: THREE.DoubleSide })); shade.position.set(6, 3.6, -3); scene.add(shade);
  const sl = makeChar({ skin: SKINS.light, shirt: 0x8fc4ff, sleeve: 0x8fc4ff, pants: 0x8fc4ff, hair: 'nightcap', face: 'sleep', shoes: 0xffffff });
  sl.g.position.set(0, .55, -.6); scene.add(sl.g);
  const zTex = canvasTex(128, 128, g => { g.fillStyle = '#ffffff'; g.font = `700 110px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#1b2a6b'; g.strokeText('Z', 64, 64); g.fillText('Z', 64, 64); });
  const zs = []; for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true })); scene.add(s); zs.push(s); }
  return {
    ...sh, update(t) {
      runPose(sl, t * 8, .6); sl.head.rotation.x = .25 + Math.sin(t * 4) * .08; sl.head.rotation.z = Math.sin(t * 2) * .12;
      sl.armL.rotation.x = sl.armR.rotation.x = -1.4; // sleepwalker arms
      zs.forEach((s, i) => { const k = ((t * .6 + i * .25) % 1); s.position.set(1.2 + k * 2.5 + Math.sin(k * 6) * .3, 8 + k * 4, -.4); s.scale.setScalar(.8 + k * 1.2); s.material.opacity = 1 - k; });
      const k = ease(t / 2.18);
      look(camera, lerp(12, 8.5, k), lerp(7, 6.5, k), lerp(5, 2.5, k), 0, 4.8, -.6); sh.focus(0, 0, 0);
      return { vignette: .5 };
    }
  };
});

// ---------- 6. Ramps instead of traffic lights ----------
S(19.76, 22.51, () => {
  const sh = makeShell({ shadowSize: 45 }); const { scene, camera } = sh;
  ground(scene, 0x6f7782); patch(scene, 0, 12, 300, 8, 0xc7c2b8); patch(scene, 0, -12, 300, 8, 0xc7c2b8);
  for (let i = 0; i < 8; i++) box(scene, 1.2, .05, 12, 0xffffff, -9 + i * 2.6, .03, 0, .01); // crosswalk
  const cols = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0x9b6bd6];
  for (let i = -5; i < 6; i++) { building(scene, i * 14, -30, 13, 18 + (i * 7 % 10 + 10) % 10, 12, cols[(i + 6) % 6]); building(scene, i * 14, 34, 13, 18, 12, cols[(i + 9) % 6]); }
  const ramp = (z, dir) => { const geo = new THREE.BoxGeometry(6, .5, 7); const m = new THREE.Mesh(geo, M(0xff7a1a)); m.position.set(0, 1.4, z); m.rotation.x = dir * .38; m.castShadow = m.receiveShadow = true; scene.add(m); box(scene, 6, 2.6, .4, 0xf2f2f2, 0, 1.3, z - dir * 3.2, .05); const st = sign(tr('SCHANZE','RAMP'), 4, 1.2, '#ff7a1a', '#fff'); st.position.set(-4.5, 3.5, z); st.rotation.y = .6; scene.add(st); };
  ramp(10.5, -1); ramp(-10.5, 1);
  const cars = [[0xd6332f, -1], [0x2f7bd8, 1], [0xffffff, -1], [0x3fae6a, 1]].map(([c, d], i) => { const v = vehicle(scene, c, 8); v.userData = { d, x0: i * 22 - 30, z: d * 3.5 }; if (d < 0) v.rotation.y = Math.PI; return v; });
  const jumpers = []; for (let i = 0; i < 6; i++) { const c = randomChar(i % 2 ? 'grin' : 'shock'); scene.add(c.g); jumpers.push({ c, off: i * .45, x: -2 + (i % 3) * 2 }); }
  return {
    ...sh, update(t) {
      for (const v of cars) { const u = v.userData; v.position.set(((u.x0 + u.d * t * 22 + 200) % 140) - 70, 0, u.z); }
      for (const j of jumpers) {
        const p = ((t + j.off) % 1.6) / 1.6; // cycle
        const z = lerp(20, -20, p); let y = 0; const c = j.c;
        if (z < 10 && z > -10) { const q = (10 - z) / 20; y = 2.5 + Math.sin(q * Math.PI) * 9; }
        else if (z <= 13.5 && z >= 10) y = (13.5 - z) / 3.5 * 2.5; else if (z >= -13.5 && z <= -10) y = (z + 13.5) / 3.5 * 2.5;
        c.g.position.set(j.x, y, z); c.g.rotation.y = Math.PI;
        if (y > 2.6) { resetPose(c); c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; c.legL.rotation.x = -.8; c.legR.rotation.x = .6; c.hips.rotation.x = -.3; } else runPose(c, t * 15 + j.off * 5, 1);
      }
      const k = t / 2.75;
      look(camera, lerp(-28, -24, k), lerp(7, 8, k), lerp(20, 24, k), 0, 5.5, 0, .06, t); sh.focus(0, 0, 0);
      return { speed: .25 };
    }
  };
});

// ---------- 7. Tim stumbles (slow motion) ----------
S(22.51, 26.04, () => {
  const sh = makeShell(); const { scene, camera } = sh;
  ground(scene, 0xc7c2b8); patch(scene, 0, -12, 300, 10, 0x6f7782);
  const cols = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9];
  for (let i = -6; i < 6; i++) building(scene, 18, i * 12, 12, 16 + (i * 5 % 8 + 8) % 8, 11, cols[(i + 10) % 5], {});
  [-20, -4, 12].forEach(z => tree(scene, 8, z, 0x3fae4a));
  const stone = box(scene, 1, .6, 1, 0x8a8f99, 0, .3, 6, .2);
  const bz = blitzer(scene, -7, 12, Math.PI * .75);
  const tim = makeChar(TIM); scene.add(tim.g);
  // time remap: slow-mo between 0.6 and 1.8
  const remap = t => t < .6 ? t : t < 1.8 ? .6 + (t - .6) * .3 : .96 + (t - 1.8);
  const dust = dustSystem(scene);
  return {
    ...sh, update(t) {
      const tt = remap(t);
      const tripT = .72; let z, fall = 0;
      if (tt < tripT) { z = -6 + tt * 16; runPose(tim, tt * 15, 1.1); tim.setFace('happy'); tim.g.rotation.x = 0; tim.g.position.y = 0; }
      else {
        const u = tt - tripT; z = -6 + tripT * 16 + Math.min(u, .55) * 12; fall = easeIn(clamp(u / .45));
        resetPose(tim); tim.setFace('shock');
        tim.armL.rotation.x = -2.6 * fall; tim.armR.rotation.x = -2.6 * fall; tim.legL.rotation.x = .5 * fall; tim.legR.rotation.x = -.3;
        tim.g.rotation.x = fall * 1.45; tim.g.position.y = Math.sin(clamp(u / .45) * Math.PI) * 1.2 + fall * .7;
      }
      tim.g.position.z = z;
      dust(tt - tripT - .45, 0, z + 2.5);
      const k = ease(seg(t, 0, 1.6));
      look(camera, lerp(9, 10, k), lerp(4, 4.5, k), lerp(4, 20, k), 0, lerp(3.5, 1.5, k), z + 1, 0, t); sh.focus(0, 0, z);
      const pops = t > 1.8 ? [{ text: tr('1 SEKUNDE','1 SECOND'), color: '#ffd23a', y: .24, t0: 24.31 }] : [];
      return { vignette: t > .6 && t < 1.8 ? .55 : 0, popups: pops };
    }
  };
});

// ---------- 8. The blitzer beeps: -1000 € ----------
S(26.04, 28.88, () => {
  const sh = makeShell(); const { scene, camera } = sh;
  ground(scene, 0xc7c2b8); patch(scene, 0, -12, 300, 10, 0x6f7782);
  const cols = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9];
  for (let i = -6; i < 6; i++) building(scene, 18, i * 12, 12, 16, 11, cols[(i + 10) % 5]);
  const bz = blitzer(scene, -7, 12, Math.PI * .75);
  const tim = makeChar(TIM); scene.add(tim.g); tim.g.position.set(0, 0, 7); tim.g.rotation.y = -.4;
  return {
    ...sh, update(t) {
      const T = 26.04 + t;
      const fl = T > 26.56 && T < 27.1 ? (Math.sin((T - 26.56) * 40) > 0 ? 1 : .2) : 0;
      bz.userData.setFlash(fl);
      if (T < 27.15) {
        resetPose(tim); tim.g.rotation.x = 0; tim.setFace('neutral');
        tim.hips.rotation.x = .2;
        look(camera, -3, 6.5, 19, -7, 6.2, 12, 0, t); sh.focus(-7, 0, 12);
      } else {
        tim.setFace('shock'); resetPose(tim); const u = T - 27.15;
        tim.armL.rotation.z = -2.6; tim.armR.rotation.z = 2.6; tim.hips.position.y = 2 + Math.abs(Math.sin(u * 14)) * .3 * Math.max(0, 1 - u);
        const k = easeOut(u / 1.2);
        look(camera, lerp(-1, -.6, k), lerp(5.5, 5.2, k), lerp(16, 11.5, k), 0, 4.8, 7, Math.max(0, .25 - u * .2), t); sh.focus(0, 0, 7);
      }
      return { flash: T > 26.56 && T < 26.75 ? 1 - (T - 26.56) / .19 : 0, flashColor: '255,255,255', popups: T > 27.2 ? [{ text: tr('-1000 €','-$1000'), color: '#ff3030', y: .2, t0: 27.2, big: true }] : [] };
    }
  };
});

// ---------- 9. Tim runs, police chase ----------
S(28.88, 33.96, () => {
  const sh = makeShell({ shadowSize: 40 }); const { scene, camera } = sh;
  ground(scene, 0x6f7782); patch(scene, 12, 60, 6, 600, 0xc7c2b8); patch(scene, -12, 60, 6, 600, 0xc7c2b8);
  const cols = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0x9b6bd6];
  for (let i = -4; i < 26; i++) { building(scene, 24, i * 11, 10, 14 + (i * 7 % 12 + 12) % 12, 10.4, cols[(i + 12) % 6]); building(scene, -24, i * 11, 10, 14 + (i * 5 % 10 + 10) % 10, 10.4, cols[(i + 15) % 6]); }
  for (let i = -4; i < 26; i++) if (i % 2 === 0) { lamp(scene, 15, i * 11 + 5); lamp(scene, -15, i * 11); }
  for (let i = 0; i < 40; i++) box(scene, .4, .05, 3, 0xffffff, 0, .03, -20 + i * 8, .01);
  const tim = makeChar({ ...TIM, face: 'determined' }); scene.add(tim.g);
  const cops = [COP(), COP()]; cops.forEach(c => scene.add(c.g));
  const puffs = trailPuffs(scene);
  return {
    ...sh, update(t) {
      const T = 28.88 + t;
      const fast = T > 30.48; const sp = fast ? 24 : 10;
      const z = T < 30.2 ? 0 : T < 30.48 ? (T - 30.2) * 10 : 2.8 + (T - 30.48) * 24;
      tim.g.position.set(0, 0, z); runPose(tim, t * (fast ? 20 : 13), fast ? 1.2 : 1);
      tim.setFace(T < 30.2 ? 'shock' : 'determined');
      if (T < 30.2) { tim.g.rotation.y = Math.sin(t * 3) * .6; resetPose(tim); tim.head.rotation.y = Math.sin(t * 6) * .6; tim.g.position.z = 0; }
      else tim.g.rotation.y = 0;
      const zt = tim.g.position.z;
      cops.forEach((c, i) => { const cz = T < 32.5 ? -100 : zt - 26 + (T - 32.5) * 10 - i * 3; c.g.position.set(i ? -3 : 3, 0, cz); runPose(c, t * 19 + i, 1.2); c.armR.rotation.x = -2.5 + Math.sin(t * 20) * .3; });
      if (fast) puffs(t, (tt) => ({ x: 0, z: 2.8 + (tt - 1.6) * 24 - 1.5 }));
      let cp;
      if (T < 32.6) cp = [lerp(4, 2, seg(T, 28.9, 30.5)), lerp(5, 2.8, seg(T, 28.9, 31)), zt + lerp(14, 10, seg(T, 28.9, 31))];
      else cp = [5, 7, zt + 14];
      look(camera, cp[0], cp[1], cp[2], 0, T < 32.6 ? 3.5 : 3, zt - (T < 32.6 ? 0 : 10), fast ? .12 : 0, t); sh.focus(0, 0, zt - 8);
      return { speed: fast ? 1 : 0 };
    }
  };
});

// ---------- 10. Over benches, through the park ----------
S(33.96, 35.44, () => {
  const sh = makeShell({ shadowSize: 40 }); const { scene, camera } = sh;
  ground(scene, 0x5bbf4a); patch(scene, 30, 0, 300, 6, 0xd8c9a8);
  bench(scene, 6, 0, Math.PI / 2, 0xb5452f);
  for (let i = -2; i < 14; i++) { tree(scene, i * 7, -12 - (i % 2) * 4, [0xf0a030, 0x3fae4a, 0xf2c230, 0xe0702a][(i + 4) % 4], 1.1); if (i % 2) tree(scene, i * 7 + 3, 14, [0x3fae4a, 0xf0a030][(i + 2) % 2]); }
  const tim = makeChar({ ...TIM, face: 'determined' }); scene.add(tim.g); tim.g.rotation.y = Math.PI / 2;
  const cops = [COP(), COP()]; cops.forEach(c => { scene.add(c.g); c.g.rotation.y = Math.PI / 2; });
  const jumpY = (x, bx) => { const d = x - (bx - 4); return d > 0 && d < 8 ? Math.sin(d / 8 * Math.PI) * 4.2 : 0; };
  return {
    ...sh, update(t) {
      const x = -6 + t * 20; tim.g.position.set(x, jumpY(x, 6), 0);
      if (tim.g.position.y > .1) { resetPose(tim); tim.legL.rotation.x = -1.2; tim.legR.rotation.x = .7; tim.armL.rotation.x = -2; tim.armR.rotation.x = .8; tim.hips.rotation.x = .35; } else runPose(tim, t * 20, 1.2);
      cops.forEach((c, i) => {
        const cx = -22 + t * 20 - i * 5; let y = jumpY(cx, 6);
        c.g.position.set(cx, 0, i ? -1.6 : 1.6); c.g.rotation.set(0, Math.PI / 2, 0);
        if (i === 1 && cx > 1.2) { // trips over bench and tumbles
          const u = clamp((cx - 1.2) / 10); c.g.position.y = Math.sin(u * Math.PI) * 3 + 0; c.g.rotation.z = -u * Math.PI * 2; resetPose(c); c.setFace('shock'); c.armL.rotation.z = -2; c.armR.rotation.z = 2;
        } else if (y > .1) { c.g.position.y = y; resetPose(c); c.legL.rotation.x = -1; c.armL.rotation.x = -2; }
        else { runPose(c, t * 19 + i, 1.2); c.setFace('angry'); }
      });
      look(camera, x + 2, 3.5, 17, x - 1, 3.5, 0, .1, t); sh.focus(x, 0, 0);
      return { speed: .6 };
    }
  };
});

// ---------- 11. Through a wedding ----------
S(35.44, 36.92, () => {
  const sh = makeShell({ shadowSize: 30 }); const { scene, camera } = sh;
  ground(scene, 0x5bbf4a); patch(scene, 0, 0, 7, 120, 0xffffff, .02);
  // arch
  const arch = new THREE.Mesh(new THREE.TorusGeometry(6, .5, 10, 30, Math.PI), M(0xffffff)); arch.position.set(0, 0, 0); arch.castShadow = true; scene.add(arch);
  for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; const h = new THREE.Mesh(new THREE.OctahedronGeometry(.6), M(i % 2 ? 0xff5fa2 : 0xff9ec4)); h.position.set(Math.cos(a) * 6, Math.sin(a) * 6, .5); scene.add(h); }
  for (let r = 0; r < 3; r++) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { box(scene, 2, 1.6, 2, 0xffffff, s * (6 + k * 3), .8, 8 + r * 4, .1); const g = randomChar('happy'); g.g.position.set(s * (6 + k * 3), 0, 8 + r * 4); g.g.rotation.y = Math.PI; scene.add(g.g); g.hips.position.y = 1.2; g.legL.rotation.x = g.legR.rotation.x = -1.5; }
  const bride = makeChar({ skin: SKINS.tan, shirt: 0xffffff, pants: 0xffffff, dress: 0xffffff, hair: 'veil', hairColor: 0x3a2312, face: 'love', shoes: 0xffffff });
  const groom = makeChar({ skin: SKINS.light, shirt: 0x222222, pants: 0x222222, tie: 0xd6332f, hair: 'tophat', face: 'happy' });
  bride.g.position.set(-2.4, 0, 1); groom.g.position.set(2.4, 0, 1); bride.g.rotation.y = groom.g.rotation.y = Math.PI; scene.add(bride.g, groom.g);
  const cake = new THREE.Group(); box(cake, 2, 1, 2, 0xffffff, 0, .5, 0, .2); box(cake, 1.4, .9, 1.4, 0xffd6e8, 0, 1.4, 0, .2); box(cake, .8, .8, .8, 0xffffff, 0, 2.2, 0, .2); scene.add(cake);
  const tbl = box(scene, 3, 3, 2, 0xffffff, 6, 1.5, -2, .1);
  const tim = makeChar({ ...TIM, face: 'shock' }); scene.add(tim.g);
  const conf = confettiSystem(scene, 70, new THREE.Vector3(0, 4, 1));
  return {
    ...sh, update(t) {
      const z = -14 + t * 22; tim.g.position.set(0, 0, z); runPose(tim, t * 20, 1.2);
      const hit = t > .62;
      [bride, groom].forEach((c, i) => { if (hit) { const u = t - .62; resetPose(c); c.setFace('shock'); c.g.rotation.z = (i ? -1 : 1) * Math.min(u * 3, .5); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; } else idlePose(c, t); });
      conf(hit ? t - .62 : -1);
      const u = Math.max(0, t - .62); cake.position.set(6 + u * 3, 3 + u * 10 - u * u * 9, -2); cake.rotation.set(u * 6, 0, u * 4);
      look(camera, 3, 4, 22, 0, 3.5, lerp(0, 3, t), hit ? .15 : 0, t); sh.focus(0, 0, 0);
      return { speed: .5, popups: hit ? [{ text: 'SORRY!', color: '#ff5fa2', y: .25, t0: 35.44 + .62 }] : [] };
    }
  };
});

// ---------- 12. City limit + jump ----------
S(36.92, 40.72, () => {
  const sh = makeShell({ shadowSize: 40, fog: [60, 220] }); const { scene, camera } = sh;
  ground(scene, 0x5bbf4a); patch(scene, 0, -40, 10, 200, 0x6f7782);
  // ditch / river ahead at z = 30..38
  const river = new THREE.Mesh(new THREE.PlaneGeometry(200, 8), M(0x3f9be6, { roughness: .1 })); river.rotation.x = -Math.PI / 2; river.position.set(0, .05, 34); scene.add(river);
  patch(scene, 0, 70, 200, 60, 0x7ed36a, .03);
  const ss = sign(tr('STADTGRENZE','CITY LIMIT'), 9, 3, '#ffd23a', '#111111', { border: '#111' }); ss.position.set(7, 5.5, 26); ss.rotation.y = Math.PI; scene.add(ss);
  box(scene, .4, 5, .4, 0x9aa0a8, 7, 2.5, 26, .05);
  for (let i = 0; i < 10; i++) tree(scene, -16 - (i % 3) * 6, -30 + i * 9, [0x3fae4a, 0xf0a030, 0xf2c230][i % 3]);
  for (let i = 0; i < 6; i++) tree(scene, 18 + (i % 2) * 6, -20 + i * 8, [0xe0702a, 0x3fae4a][i % 2]);
  const tim = makeChar({ ...TIM, face: 'determined' }); scene.add(tim.g);
  const cops = [COP(), COP()]; cops.forEach(c => scene.add(c.g));
  // jump at T=39.84 -> t=2.92 ; slow mo after
  return {
    ...sh, update(t) {
      const T = 36.92 + t; const tj = 2.92;
      let z, y = 0;
      if (t < tj) { z = -20 + t * 16; runPose(tim, t * (t > 2.2 ? 22 : 16), 1.2); tim.g.rotation.x = 0; }
      else { const u = (t - tj) * .45; z = -20 + tj * 16 + u * 22; y = Math.sin(clamp(u / 1.1) * Math.PI) * 9; resetPose(tim); tim.setFace('grin'); tim.armL.rotation.z = -2.6; tim.armR.rotation.z = 2.6; tim.legL.rotation.x = -1.2; tim.legR.rotation.x = .9; tim.hips.rotation.x = -.2; }
      tim.g.position.set(0, y, z);
      cops.forEach((c, i) => { const cz = Math.min(-34 + t * 16 - i * 3, 22 - i * 2); c.g.position.set(i ? -2.5 : 2.5, 0, cz); if (cz < 22 - i * 2) { runPose(c, t * 18 + i, 1.1); c.setFace('angry'); } else { resetPose(c); c.setFace('shock'); c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; } });
      let cp;
      if (t < 1.6) { cp = [-6, 5, -22 + t * 12]; look(camera, cp[0], cp[1], cp[2], 0, 4, z + 10, .05, t); }
      else if (t < tj) { look(camera, 3, 3.2, z - 11, 0, 3.5, z + 6, .12, t); }
      else { look(camera, 10, 3, z - 4, 0, y + 3, z, 0, t); }
      sh.focus(0, 0, z);
      return { speed: t > 2 && t < tj ? 1 : 0, vignette: t > tj ? .4 : 0 };
    }
  };
});

// ---------- 13-15. The other side ----------
function otherSide(variant) {
  return () => {
    const sh = makeShell({ shadowSize: 35, sky: 0xaee0ff }); const { scene, camera } = sh;
    ground(scene, 0x7ed36a); patch(scene, 0, -30, 200, 8, 0x3f9be6, .03);
    for (let i = 0; i < 12; i++) tree(scene, -40 + i * 8, 40 + (i % 3) * 5, [0x3fae4a, 0xf2c230, 0xf0a030][i % 3], 1.2);
    const cols = [0xff9ec4, 0x9fd3ff, 0xfff1a8, 0xb9f2c0];
    for (let i = 0; i < 4; i++) building(scene, -30 + i * 20, 60, 16, 12, 12, [0xf2f2f2, 0xffe2c4, 0xd6f0ff, 0xffd6e8][i]);
    // loungers + umbrellas
    [[-12, 6], [12, 10]].forEach(([x, z], i) => { box(scene, 3, .5, 6, cols[i], x, 1.2, z, .2); box(scene, 3, .5, 2.6, cols[i], x, 2.1, z - 3, .2); const p = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 8, 8), M(0xffffff)); p.position.set(x + 2.5, 4, z); scene.add(p); const u = new THREE.Mesh(new THREE.ConeGeometry(4, 1.6, 12), M(i ? 0xff5f5f : 0x4fb8ff)); u.position.set(x + 2.5, 8, z); u.castShadow = true; scene.add(u); });
    const bz = blitzer(scene, 4.5, -7, -0.5);
    const rs = sign(tr('RENNEN\n= 1000 €','NO RUNNING!\n$1000 FINE'), 8, 5, '#d6332f', '#fff'); rs.position.set(-10, 7.5, -12); rs.rotation.y = .5; scene.add(rs);
    box(scene, .4, 6, .4, 0x333333, -10, 3, -12.2, .05);
    const chill = []; const spots = [[-8, 10], [-4, 18], [6, 16], [14, 2], [-15, -2], [3, 26], [-12, 26], [16, 22]];
    spots.forEach(([x, z], i) => { const c = randomChar('calm'); c.g.position.set(x, 0, z); c.g.rotation.y = Math.PI + (i % 3 - 1) * .5; scene.add(c.g); chill.push(c); if (i % 3 === 0) box(c.armR, .5, .7, .5, 0xffffff, 0, -1.9, .3, .1); });
    const tim = makeChar({ ...TIM, face: 'grin' }); scene.add(tim.g);
    const dust = dustSystem(scene, 30);
    const cops = [COP(), COP()]; cops.forEach((c, i) => { c.g.position.set(-9 + i * 16, 0, -37); c.g.rotation.y = 0; scene.add(c.g); });
    return {
      ...sh, update(t) {
        const T = variant.t0 + t;
        chill.forEach((c, i) => { idlePose(c, T + i, .6); if (i % 3 === 0) c.armR.rotation.x = -1.4 - Math.max(0, Math.sin(T * 1.5 + i)) * .6; });
        let out = {};
        if (variant.k === 'land') {
          // land at T=40.88
          const lt = T - 40.72; const tl = .2;
          if (lt < tl) { tim.g.position.set(0, (1 - lt / tl) * 7, -14 + lt * 15); resetPose(tim); tim.armL.rotation.z = -2.6; tim.armR.rotation.z = 2.6; tim.g.rotation.y = 0; }
          else if (T < 44.88) { tim.g.position.set(0, 0, -11 + Math.min(lt - tl, .3) * 4); const sq = Math.max(0, 1 - (lt - tl) * 4); tim.hips.position.y = 2 - sq * .6; runPose(tim, T * 14, T > 41.6 ? .55 : .9); tim.g.rotation.y = Math.sin(T * 1.2) * .25; tim.setFace(T > 41.7 ? 'shock' : 'grin'); }
          else if (T < 46.5) { tim.g.position.set(0, 0, -9.8); resetPose(tim); tim.setFace(T > 45.6 ? 'calm' : 'neutral'); tim.g.rotation.y = 0; const u = T - 44.88; tim.hips.rotation.x = Math.max(0, .3 - u * .4); }
          else { tim.g.position.set(0, 0, -9.8); tim.g.rotation.y = 0; resetPose(tim); tim.setFace('calm'); const br = Math.sin((T - 46.5) * 3.2); tim.torso.scale.set(1 + br * .04, 1 + br * .06, 1 + br * .06); tim.armL.rotation.z = -.2 - br * .1; tim.armR.rotation.z = .2 + br * .1; tim.head.rotation.x = -.15 - br * .1; tim.hips.position.y = 2 + br * .05; }
          dust(lt - tl, 0, -11);
          if (T < 41.7) look(camera, 6, 3, 2, 0, 3.5, -11, lt > tl && lt < tl + .5 ? .3 : 0, t);
          else if (T < 44.4) { const k = ease(seg(T, 41.7, 44.2)); look(camera, lerp(0, 3, k), lerp(9, 11, k), lerp(-26, -30, k), lerp(0, 0, k), 3, 12); }
          else { const k = ease(seg(T, 44.4, 47.6)); look(camera, lerp(4, 2, k), lerp(5, 4.5, k), lerp(4, -3, k), 0, 4.2, -11); }
          sh.focus(0, 0, 0);
        } else if (variant.k === 'beep') {
          tim.g.position.set(0, 0, -10.8);
          const b1 = T > 47.84 && T < 48.5; const b2 = T > 51.12 && T < 51.7;
          bz.userData.setFlash(b1 || b2 ? (Math.sin(T * 50) > 0 ? 1 : .2) : 0);
          resetPose(tim);
          if (T < 47.84) { tim.setFace('calm'); }
          else if (T < 49.5) { tim.setFace('shock'); const u = T - 47.84; tim.g.rotation.y = -Math.min(u * 3, 1) * 1.2; tim.hips.position.y = 2 + Math.abs(Math.sin(u * 12)) * .4 * Math.max(0, 1 - u); }
          else { tim.setFace('shock'); tim.g.rotation.y = -1.2 + ease(seg(T, 49.5, 50)) * 1.2; tim.armL.rotation.z = -2.6; tim.armR.rotation.z = 2.6; }
          if (T > 52.04) { runPose(tim, T * 20, 1.2); tim.setFace('shock'); tim.armL.rotation.z = -2.6; tim.armR.rotation.z = 2.6; }
          if (T < 47.84) look(camera, 2, 4.5, -3, 0, 4.2, -10.8);
          else if (T < 49.5) look(camera, -2, 5.2, 3, 2, 5, -9, .15, t);
          else if (T < 50.6) { const k = easeOut(seg(T, 49.5, 50.6)); look(camera, lerp(-1, -.5, k), 4.9, lerp(-2, -6.5, k), 0, 4.8, -10.8); }
          else if (T < 52.04) { const k = easeOut(seg(T, 50.6, 51.2)); look(camera, lerp(-2, -6, k), lerp(5, 7.5, k), lerp(-4, -3, k), lerp(0, -10, k), lerp(4.8, 7.5, k), lerp(-10.8, -12, k), T > 51.12 ? .15 : 0, t); }
          else { look(camera, 1, 4.6, -5, 0, 4.4, -10.8, .2, t); }
          sh.focus(0, 0, -6);
          out = { flash: T > 47.84 && T < 48 ? .9 : 0, flashColor: '255,40,40', popups: [] };
          if (T > 51.12) out.popups.push({ text: tr('-1000 €','-$1000'), color: '#ff3030', y: .2, t0: 51.12, big: true });
          if (T > 51.84) out.popups.push({ text: tr('FÜRS RENNEN?!','FOR RUNNING?!'), color: '#ffd23a', y: .3, t0: 51.84 });
          // police arriving through the fields in background
          cops.forEach((c, i) => { c.armR.rotation.x = -2.6 + Math.sin(T * 12 + i) * .4; });
        } else {
          // end: Tim shrugging, then waving
          tim.g.position.set(0, 0, -10.8); resetPose(tim); tim.g.rotation.y = 0;
          if (T < 54.4) { tim.setFace('neutral'); const s = Math.min(1, (T - 52.72) * 4); tim.armL.rotation.z = -.9 * s; tim.armR.rotation.z = .9 * s; tim.armL.rotation.x = tim.armR.rotation.x = -.6 * s; tim.head.rotation.z = .2 * s; }
          else { tim.setFace('grin'); tim.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; tim.hips.position.y = 2 + Math.abs(Math.sin(T * 5)) * .25; }
          const k = ease(seg(T, 52.72, 60.6));
          look(camera, lerp(-2, 2, k), lerp(5, 6, k), lerp(4, 2, k), 0, lerp(4.2, 5.5, k), -10.8);
          sh.focus(0, 0, -6);
          out = { endcard: T > 54.4 ? T - 54.4 : -1 };
        }
        return out;
      }
    };
  };
}
S(40.72, 47.6, otherSide({ k: 'land', t0: 40.72 }));
S(47.6, 52.72, otherSide({ k: 'beep', t0: 47.6 }));
S(52.72, 60.6, otherSide({ k: 'end', t0: 52.72 }));
export const TOTAL = 60.6;
