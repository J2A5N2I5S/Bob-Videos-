// RC61 – In a town where your pet becomes the boss of the house for one day a year (mailman's dog makes him fetch the newspaper with his mouth, grandpa's parrot makes him say everything twice, a goldfish turns the living room into a giant fish tank; Boss Day: Lucy's cat Mister Whiskers wakes her at 5 AM by sitting on her face, breakfast is tuna, the bathtub is a fish tank; he points a laser at the door – Lucy chases the red dot out of the house, down the street, onto a robot vacuum, into the mall, past the shoe store, up the escalator the wrong way, through the fountain, security guards chase her; the dot jumps onto a giant cake in the bakery, she jumps face first into the frosting, lights out – twist: SURPRISE, the whole town is there, Mister Whiskers planned a birthday party for Lucy all day, the laser was just to get her there). Timed to rc61/words.json (voice atempo 1.22)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, sign, ground, patch, vehicle, makeShell, look, room, checkerTex, confettiSystem } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2, PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WP = (o) => o.getWorldPosition(V(0, 0, 0));

// ---------- pets (from rc44) ----------
function parrot(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const body = new THREE.Group(); g.add(body);
  box(body, 1.2, 1.6, 1.1, 0x3dd16b, 0, 0, 0, .4); box(body, .9, 1.0, .2, 0xffd23a, 0, -.15, .5, .2);
  const head = new THREE.Group(); head.position.set(0, 1.2, .1); body.add(head);
  box(head, 1.1, 1.0, 1.0, 0x3dd16b, 0, 0, 0, .35); box(head, .5, .25, .2, 0xff4f4f, 0, .55, -.1, .08);
  [-.36, .36].forEach(x => { box(head, .3, .3, .1, 0xffffff, x, .12, .5, .08); box(head, .15, .15, .05, 0x111111, x, .12, .56, .04); });
  const beakU = box(head, .45, .3, .5, 0xffa020, 0, -.05, .68, .12); const beakL = new THREE.Group(); beakL.position.set(0, -.22, .5); head.add(beakL); box(beakL, .38, .16, .4, 0xff8a00, 0, 0, .14, .06);
  const wl = new THREE.Group(); wl.position.set(-.62, .4, 0); body.add(wl); box(wl, .2, 1.3, 1.0, 0x1ea84f, 0, -.5, 0, .1); box(wl, .22, .4, .9, 0x2f7bd8, 0, -1.05, 0, .08);
  const wr = new THREE.Group(); wr.position.set(.62, .4, 0); body.add(wr); box(wr, .2, 1.3, 1.0, 0x1ea84f, 0, -.5, 0, .1); box(wr, .22, .4, .9, 0x2f7bd8, 0, -1.05, 0, .08);
  const tail = box(body, .5, 1.4, .2, 0xe94b3c, 0, -1.3, -.5, .1); tail.rotation.x = -.5;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, body, head, beakL, wl, wr,
    flap(T, k = 1) { const a = Math.sin(T * 26) * 1.1 * k; wl.rotation.z = -.4 - a - .6; wr.rotation.z = .4 + a + .6; },
    fold() { wl.rotation.z = 0; wr.rotation.z = 0; },
    talk(T, k = 1) { beakL.rotation.x = Math.abs(Math.sin(T * 16)) * .7 * k; } };
}
function dog(parent, o = {}) {
  const col = o.col ?? 0xc68642, ear = o.ear ?? 0x7a4a24;
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(o.s ?? 1);
  const body = new THREE.Group(); body.position.y = 2.1; g.add(body);
  box(body, 2.2, 1.7, 3.6, col, 0, 0, 0, .35);
  const head = new THREE.Group(); head.position.set(0, 1.1, 2.0); body.add(head);
  box(head, 1.9, 1.7, 1.7, col, 0, .3, 0, .35);
  box(head, 1.1, .8, 1.0, 0xf3dcc0, 0, -.05, 1.1, .25);
  box(head, .45, .35, .3, 0x1b1b1b, 0, .25, 1.62, .12);
  const mouth = box(head, .8, .12, .1, 0x5a1a1a, 0, -.3, 1.62, .03);
  [-.5, .5].forEach(x => { box(head, .32, .4, .1, 0x1b1b1b, x, .65, .86, .08); box(head, .12, .12, .05, 0xffffff, x - .06, .76, .92, .03); });
  const ears = [-1, 1].map(sx => { const e = new THREE.Group(); e.position.set(sx * .95, .9, -.1); head.add(e); box(e, .35, 1.2, .8, ear, sx * .1, -.5, 0, .15); return e; });
  const legs = []; [[-.7, 1.2], [.7, 1.2], [-.7, -1.2], [.7, -1.2]].forEach(([x, z]) => { const p = new THREE.Group(); p.position.set(x, -.6, z); body.add(p); box(p, .65, 1.5, .65, col, 0, -.65, 0, .2); legs.push(p); });
  const tail = new THREE.Group(); tail.position.set(0, .6, -1.8); body.add(tail); box(tail, .35, .35, 1.4, col, 0, .4, -.5, .15).rotation.x = .7;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, body, head, mouth, tail,
    idle(T) { tail.rotation.y = Math.sin(T * 14) * .6; head.rotation.z = Math.sin(T * 2) * .06; },
    bark(T) { mouth.scale.y = 1 + Math.abs(Math.sin(T * 18)) * 4; head.rotation.x = -Math.abs(Math.sin(T * 9)) * .2; } };
}
function cat(parent, o = {}) {
  const col = o.col ?? 0x8d8d8d; const g = new THREE.Group(); parent.add(g); g.scale.setScalar(o.s ?? 1);
  const body = new THREE.Group(); body.position.y = 1.3; g.add(body);
  const b = box(body, 1.6, 1.3, 2.6, col, 0, 0, 0, .4); if (o.fat) b.scale.set(1.5, 1.4, 1.1);
  const head = new THREE.Group(); head.position.set(0, .9 + (o.fat ? .3 : 0), 1.4); body.add(head);
  box(head, 1.5, 1.3, 1.3, col, 0, .2, 0, .35);
  [-.5, .5].forEach(x => { const e = box(head, .45, .55, .3, col, x, 1.05, 0, .08); e.rotation.z = x > 0 ? -.3 : .3; box(head, .32, .32, .05, 0x7dff6a, x, .45, .66, .08); box(head, .1, .26, .06, 0x111111, x, .45, .69, .03); });
  box(head, .3, .2, .1, 0xff8fab, 0, .1, .68, .04); const mouth = box(head, .5, .1, .06, 0x5a1a1a, 0, -.15, .68, .03);
  if (o.stripes) for (let i = 0; i < 3; i++) box(body, (o.fat ? 2.45 : 1.65), .2, .3, o.stripes, 0, .55, -.7 + i * .7, .05);
  const tail = box(body, .3, .3, 2, col, .5, .5, -1.7, .12); tail.rotation.set(.9, 0, .3);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, body, head, mouth, tail, talk(T, k = 1) { mouth.scale.y = 1 + Math.abs(Math.sin(T * 16)) * 4 * k; }, idle(T) { tail.rotation.z = .3 + Math.sin(T * 3) * .3; } };
}
function fishBowl(parent) {
  const g = new THREE.Group(); parent.add(g);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(1.6, 28, 20), new THREE.MeshStandardMaterial({ color: 0x9fe7ff, transparent: true, opacity: .35, roughness: .05 })); bowl.position.y = 1.6; g.add(bowl);
  const water = new THREE.Mesh(new THREE.SphereGeometry(1.45, 28, 20, 0, Math.PI * 2, Math.PI * .3, Math.PI * .7), new THREE.MeshStandardMaterial({ color: 0x3fa9f5, transparent: true, opacity: .45 })); water.position.y = 1.6; g.add(water);
  const fish = new THREE.Group(); fish.position.y = 1.5; g.add(fish); box(fish, 1.0, .7, .45, 0xff8c1a, 0, 0, 0, .25); const tl = box(fish, .5, .7, .14, 0xff6a00, -.7, 0, 0, .1); box(fish, .12, .12, .5, 0x111111, .3, .12, 0, .04);
  const bubbles = []; for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.12 + (i % 3) * .05, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .8 })); g.add(b); bubbles.push(b); }
  return { g, fish, tl, anim(T) { fish.position.x = Math.sin(T * 1.5) * .5; fish.rotation.y = Math.cos(T * 1.5) > 0 ? 0 : Math.PI; tl.rotation.y = Math.sin(T * 12) * .5; bubbles.forEach((b, i) => { const a = (T * .8 + i / 6) % 1; b.position.set(fish.position.x * .8 + .5, 1.6 + a * 2.6, .3); b.visible = a < .95; }); } };
}

// ---------- characters ----------
function lucy(f = 'happy', pj = false) { return makeChar({ skin: SKINS.light, shirt: pj ? 0x9fd6f7 : 0xff5fa2, sleeve: pj ? 0x9fd6f7 : 0xff5fa2, pants: pj ? 0x9fd6f7 : 0x3b5bdb, hair: 'long', hairColor: 0x8a4b20, face: f, shoes: pj ? 0xffffff : 0xf2c230 }); }
function crownObj(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const gm = M(0xffc928, { metalness: .6, roughness: .3, emissive: 0x6a4a00, emissiveIntensity: .35 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .4, 12, 1, true), gm); b.material.side = THREE.DoubleSide; g.add(b); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const cn = new THREE.Mesh(new THREE.ConeGeometry(.14, .4, 6), gm); cn.position.set(Math.cos(a) * .45, .36, Math.sin(a) * .45); g.add(cn); } return g; }
function partyHat(head, col = 0xff5fa2, y = 1.95) { const h = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.3, 12), M(col)); h.position.set(.2, y, 0); h.rotation.z = -.2; head.add(h); const p = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), M(0xffffff)); p.position.set(.33, y + .65, 0); head.add(p); return h; }
// Mister Whiskers: fat orange striped cat with crown, bow tie and a laser paw
function whiskers(parent, s = 1.3, o = {}) {
  const c = cat(parent, { col: 0xff9a3c, stripes: 0xd2691e, fat: true, s });
  c.crown = crownObj(c.head, 1); c.crown.position.set(0, 1.45, -.1); c.crown.visible = o.crown !== false;
  box(c.body, .8, .32, .2, 0x111111, 0, .55, 2.05, .06); box(c.body, .22, .22, .24, 0xd6332f, 0, .55, 2.07, .04);
  const paw = new THREE.Group(); paw.position.set(.75, -.1, 1.7); c.body.add(paw); box(paw, .5, 1.0, .5, 0xff9a3c, 0, -.4, 0, .2);
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .9, 8), M(0x333a44, { metalness: .5 })); pen.rotation.x = HALF; pen.position.set(0, -.85, .35); paw.add(pen);
  const tip = new THREE.Object3D(); tip.position.set(0, -.85, .82); paw.add(tip); c.paw = paw; c.tip = tip; paw.visible = o.paw !== false;
  if (o.hat) c.hat = partyHat(c.head, 0x3dd16b, 1.55);
  return c;
}
function mailman(f = 'grin') { const c = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, mustache: true }); box(c.hips, .5, 1.4, 1.5, 0x8a5a35, -1.35, .5, 0, .15); return c; }
function grandpa(f = 'grin') { return makeChar({ skin: SKINS.light, shirt: 0x9b6bd6, sleeve: 0x9b6bd6, vest: 0x6d4c41, pants: 0x6d4c41, hair: 'bald', mustache: true, face: f, shoes: 0x8a5a35 }); }
function townie(f = 'happy', i = 0) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f }); }
function guard(f = 'angry', i = 0) { const c = makeChar({ skin: [SKINS.tan, SKINS.dark][i % 2], shirt: 0x2b2b2b, pants: 0x1d1f26, hair: 'cap', capColor: 0x111111, badge: true, face: f, mustache: i === 0 }); return c; }
function vacPose(c, T, k = 1) { resetPose(c); c.legL.rotation.z = -.25; c.legR.rotation.z = .25; c.armL.rotation.z = -1.1 - Math.sin(T * 6) * .2 * k; c.armR.rotation.z = 1.1 + Math.sin(T * 6 + 1) * .2 * k; c.hips.rotation.x = .25; c.hips.position.y = 1.85; }
function crawlPose(c, T) { resetPose(c); c.g.rotation.order = 'YXZ'; c.g.rotation.x = 1.15; c.armL.rotation.x = -1.2 + Math.sin(T * 8) * .3; c.armR.rotation.x = -1.2 - Math.sin(T * 8) * .3; c.legL.rotation.x = -1.4; c.legR.rotation.x = -1.4; c.head.rotation.x = -1.0; }
function jumpPose(c, k = 1) { resetPose(c); c.armL.rotation.x = -2.8 * k; c.armR.rotation.x = -2.8 * k; c.legL.rotation.x = .5 * k; c.legR.rotation.x = .3 * k; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.armR.rotation.z = .15; }
function sleepFlail(c, T, k) { resetPose(c); c.armL.rotation.z = -1.5 - Math.sin(T * 14) * .8 * k; c.armR.rotation.z = 1.5 + Math.sin(T * 13 + 1) * .8 * k; c.legL.rotation.x = Math.sin(T * 12) * .5 * k; c.legR.rotation.x = -Math.sin(T * 12) * .5 * k; }

// ---------- props / FX ----------
function vacuum(parent) { const g = new THREE.Group(); parent.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, .5, 28), M(0x2b2f3a, { roughness: .4 })); b.position.y = .3; b.castShadow = true; g.add(b); const t = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .1, 28), M(0x5a6070, { metalness: .4, roughness: .3 })); t.position.y = .58; g.add(t); const r = new THREE.Mesh(new THREE.TorusGeometry(1.0, .07, 6, 28), new THREE.MeshBasicMaterial({ color: 0x4fe3ff })); r.rotation.x = HALF; r.position.y = .64; g.add(r); box(g, 1.6, .3, .3, 0x111111, 0, .3, 1.55, .1); const br = new THREE.Group(); br.position.set(1.2, .1, 1.1); g.add(br); [0, 1, 2].forEach(i => { const m = box(br, .9, .06, .12, 0xdddddd, 0, 0, 0, .02); m.rotation.y = i * 2.1; }); g.userData.br = br; return g; }
function laserDot(scene) { const g = new THREE.Group(); scene.add(g); const a = new THREE.Mesh(new THREE.CircleGeometry(.35, 20), new THREE.MeshBasicMaterial({ color: 0xff1030, fog: false })); g.add(a); const b = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), new THREE.MeshBasicMaterial({ color: 0xff3050, transparent: true, opacity: .35, fog: false, depthWrite: false })); b.position.z = -.01; g.add(b); g.rotation.x = -HALF; return g; }
function beam(scene) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 6), new THREE.MeshBasicMaterial({ color: 0xff1030, transparent: true, opacity: .75, fog: false })); scene.add(m); return (a, b) => { const d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }; }
function newspaper(parent) { const g = new THREE.Group(); parent.add(g); box(g, 1.6, 1.1, .1, 0xf4f1e8, 0, 0, 0, .02); [-.25, 0, .25].forEach(y => box(g, 1.2, .08, .12, 0x555555, 0, y, 0, .01)); return g; }
function bigCake(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); let y = 0; [[5, 3, 0xff8fab], [3.8, 2.6, 0xffffff], [2.6, 2.2, 0xff5fa2]].forEach(([r, h, c], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), M(c)); m.position.y = y + h / 2; m.castShadow = m.receiveShadow = true; g.add(m); const d = new THREE.Mesh(new THREE.TorusGeometry(r, .3, 8, 32), M(0xffffff)); d.rotation.x = HALF; d.position.y = y + h; g.add(d); y += h; }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const ch = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), M(0xe8322c)); ch.position.set(Math.cos(a) * 1.8, y + .3, Math.sin(a) * 1.8); g.add(ch); } g.userData.top = y; return g; }
function fishBig(parent, s = 1, col = 0xff8c1a) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); box(g, 3, 2, 1.2, col, 0, 0, 0, .5); const tl = new THREE.Group(); tl.position.x = -1.5; g.add(tl); box(tl, 1.2, 1.8, .2, 0xff6a00, -.5, 0, 0, .1); box(g, .8, .5, .15, 0xff6a00, 0, 1.1, 0, .1); [-1, 1].forEach(z => { box(g, .45, .45, .1, 0xffffff, 1.0, .35, z * .62, .1); box(g, .22, .22, .06, 0x111111, 1.1, .35, z * .67, .05); }); box(g, .3, .15, .8, 0xc8501a, 1.5, -.3, 0, .05); g.userData.tl = tl; return g; }
function bubbles(scene, n = 30, box3 = [20, 12, 16], y0 = 0) { const r = rng(n); const bs = []; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.15 + r() * .25, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .7 })); scene.add(b); bs.push({ b, x: (r() - .5) * box3[0], z: (r() - .5) * box3[2], p: r() }); } return (T) => bs.forEach(({ b, x, z, p }) => { const a = (T * .25 + p) % 1; b.position.set(x + Math.sin(T * 2 + p * 9) * .3, y0 + a * box3[1], z); }); }
function splashFX(scene, n = 30) { const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.25 + r() * .3, 8, 6), new THREE.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: .85 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 10, 5 + r() * 8, (r() - .5) * 10) }); } return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.3; if (!m.visible) return; m.position.set(o.x + v.x * t, Math.max(.2, o.y + v.y * t - 12 * t * t), o.z + v.z * t); }); }
function frostFX(scene, n = 22) { const r = rng(n + 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.4 + r() * .4, 0), M([0xff8fab, 0xffffff, 0xff5fa2][i % 3], { flatShading: true })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 14, 4 + r() * 9, (r() - .5) * 10) }); } return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.5; if (!m.visible) return; m.position.set(o.x + v.x * t, Math.max(.3, o.y + v.y * t - 11 * t * t), o.z + v.z * t); m.rotation.set(t * 5, t * 4, 0); }); }

// ---------- sets ----------
function home(kind = 'living', o = {}) {
  const sh = makeShell({ sky: 0xbfe3ff, fog: null, shadowSize: 22, sun: o.sun ?? 1.5, hemi: o.hemi ?? 1.5 }); const { scene } = sh; sh.focus(0, 0, 0);
  const wall = { living: 0xffe0a8, bed: 0xd8c8ff, kitchen: 0xc8f0d0, bath: 0xbfe9ff }[kind] ?? 0xffe0a8;
  const fl = kind === 'bath' || kind === 'kitchen' ? new THREE.MeshStandardMaterial({ map: (() => { const t = checkerTex('#ffffff', '#9fc8e8', 8); t.repeat.set(4, 4); return t; })(), roughness: .6 }) : M(0xb07a48, { roughness: .9 });
  room(scene, 30, 26, 14, wall, fl);
  const pl = new THREE.PointLight(0xfff0d0, 50, 60); pl.position.set(0, 11, 6); scene.add(pl);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.MeshBasicMaterial({ map: canvasTex(128, 96, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, kind === 'bed' ? '#ff9a6a' : '#7fc8ff'); gr.addColorStop(1, kind === 'bed' ? '#ffd88a' : '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.fillRect(W / 2 - 2, 0, 4, H); g.fillRect(0, H / 2 - 2, W, 4); }) })); win.position.set(-7, 8, -12.9); scene.add(win); box(scene, 7.6, .4, .5, 0xffffff, -7, 5.3, -12.8, .05);
  const out = { sh, scene };
  if (kind === 'living') {
    box(scene, 12, 2, 4, 0x4f7fd9, 4, 1, -10.5, .4); box(scene, 12, 3.4, 1.2, 0x4f7fd9, 4, 2.4, -12.2, .4); [-1, 1].forEach(s => box(scene, 1.2, 2.8, 4, 0x3f6fc9, 4 + s * 6, 1.4, -10.5, .4));
    const rug = patch(scene, 0, -2, 14, 10, 0xff8fab, .03);
    const th = new THREE.Group(); th.position.set(-6, 0, -6); th.rotation.y = .5; scene.add(th); box(th, 4.2, 2, 3.6, 0xd6332f, 0, 1, 0, .4); box(th, 4.2, 5.4, 1, 0xd6332f, 0, 3.4, -1.4, .4); [-1, 1].forEach(s => box(th, .8, 3, 3.6, 0xb5262a, s * 2.2, 1.6, 0, .3)); box(th, 4.4, .4, 1.1, 0xffc928, 0, 6.2, -1.4, .1); out.throne = th;
    const door = new THREE.Group(); door.position.set(10, 0, -12.85); scene.add(door); box(door, 4.6, 8.6, .3, 0xffffff, 0, 4.3, 0, .05); const dp = box(door, 4, 8, .3, 0x8a5a35, 0, 4, .1, .08); box(door, .3, .3, .5, 0xffc928, 1.4, 4, .3, .1); out.door = door; out.doorPanel = dp;
    const tvs = box(scene, 6, 3.6, .3, 0x111111, -9.5, 6.5, -12.7, .05);
  }
  if (kind === 'bed') {
    const bed = new THREE.Group(); bed.position.set(0, 0, -5); scene.add(bed); box(bed, 6, 1.6, 10, 0xffffff, 0, .8, 0, .1); box(bed, 5.8, .6, 9.6, 0xfff4f8, 0, 1.9, 0, .2); box(bed, 6, .5, 5.6, 0xff8fab, 0, 2.35, 2.1, .2); box(bed, 6.2, 4.6, .6, 0xff5fa2, 0, 2.3, -4.9, .2); box(bed, 3, .9, 1.8, 0xffffff, 0, 2.6, -3.6, .35); out.bed = bed;
    const ns = new THREE.Group(); ns.position.set(5, 0, -8); scene.add(ns); box(ns, 2.4, 2.6, 2.4, 0xffffff, 0, 1.3, 0, .1); const clk = sign('5:00', 1.8, 1.1, '#111111', '#ff2d2d', { border: '#333' }); clk.position.set(0, 3.2, .4); clk.rotation.y = -.3; ns.add(clk);
    const cal = sign('DECEMBER\n30\nBOSS DAY', 4.4, 5, '#ffffff', '#d6332f', { border: '#d6332f' }); cal.position.set(7, 8, -12.8); scene.add(cal); out.cal = cal;
  }
  if (kind === 'kitchen') {
    box(scene, 26, 4, 3.4, 0xffffff, 0, 2, -11.2, .1); box(scene, 26.4, .4, 3.8, 0x8a8f99, 0, 4.2, -11.2, .05); box(scene, 4, 10, 3.6, 0xdfe6ee, 10, 5, -11, .2); box(scene, 26, 3, 1.6, 0xffffff, 0, 10.5, -12, .1);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, .8, .6, 18), M(0xd6332f)); bowl.position.set(1.5, .3, -2); scene.add(bowl); const tuna = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .1, 18), M(0xf2b8a0)); tuna.position.set(1.5, .58, -2); scene.add(tuna); out.bowl = bowl;
    const can = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, .7, 16), M(0x4f7fd9, { metalness: .5 })); scene.add(can); out.can = can; const lb = sign('TUNA', 1.2, .5, '#4f7fd9', '#ffffff'); can.add(lb); lb.position.z = .62;
  }
  if (kind === 'bath') {
    const tub = new THREE.Group(); tub.position.set(0, 0, -6); scene.add(tub); box(tub, 12, 3.4, 6, 0xffffff, 0, 1.7, 0, .6); const wtr = new THREE.Mesh(new THREE.BoxGeometry(11, .4, 5), new THREE.MeshStandardMaterial({ color: 0x3fc6ff, transparent: true, opacity: .8, emissive: 0x0a5a8a, emissiveIntensity: .3 })); wtr.position.y = 3.3; tub.add(wtr);
    box(tub, .4, 2.4, .4, 0xc8ccd4, 4.8, 4.4, -2.6, .1); box(tub, .4, .4, 1.4, 0xc8ccd4, 4.8, 5.6, -2, .1);
    out.fish = [0, 1, 2, 3, 4].map(i => { const f = fishBig(tub, .4, [0xff8c1a, 0xffd23a, 0x4fc3ff, 0xff5fa2, 0x3dd16b][i]); return f; }); out.tub = tub;
  }
  if (o.tank) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(29.8, 13.8, 25.8), new THREE.MeshStandardMaterial({ color: 0x3fa9f5, transparent: true, opacity: .32, side: THREE.BackSide, depthWrite: false })); w.position.y = 6.9; scene.add(w);
    sh.hemi.color.setHex(0xa8e0ff); scene.background = new THREE.Color(0x3fa9f5);
    const weeds = []; for (let i = 0; i < 8; i++) { const wd = box(scene, .4, 4 + (i % 3), .4, 0x3dd16b, -13 + i * 3.6, 2.2, -12 + (i % 2) * 2, .15); weeds.push(wd); }
    out.bub = bubbles(scene, 30, [28, 14, 22], 0);
  }
  return out;
}
function house(scene, x, z, col, face = 1) { building(scene, x, z, 12, 9, 12, col); const rf = new THREE.Group(); rf.position.set(x, 9.8, z); scene.add(rf); [-1, 1].forEach(s => { const r = box(rf, 12.8, .6, 7.4, 0x8a3a2a, 0, 1.6, s * 3.0, .1); r.rotation.x = s * .55; }); const d = box(scene, .3, 5, 2.8, 0x8a5a35, x - face * 6.05, 2.5, z, .05); return d; }
function street(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 380], shadowSize: o.ss ?? 36 }); const { scene } = sh;
  ground(scene, 0x6cc05a, 1600); patch(scene, 0, 0, 12, 1600, 0x4a5060); for (let z = -400; z < 120; z += 8) patch(scene, 0, z, .35, 3.5, 0xffffff, .04); patch(scene, -8.5, 0, 5, 1600, 0xd8d2c4, .03); patch(scene, 8.5, 0, 5, 1600, 0xd8d2c4, .03);
  let lucyDoor = null;
  for (let i = 0; i < 12; i++) { const z = 60 - i * 22; const d1 = house(scene, -19, z, COLS[i % 8], -1); house(scene, 19, z, COLS[(i + 4) % 8], 1); if (i === 3) lucyDoor = { x: -12.9, z }; if (i % 2 === 0) { tree(scene, -12, z + 11, 0x3fae6a, .9); tree(scene, 12, z - 11, 0x3fae6a, .9); } else { lamp(scene, -11, z + 11); lamp(scene, 11, z - 11); } }
  return { sh, scene, lucyDoor };
}
const SHOPS = ['SHOES', 'TOYS', 'PET SHOP', 'BOOKS', 'CANDY', 'GAMES', 'HATS', 'FLOWERS', 'MUSIC', 'SPORTS', 'PIZZA', 'SOCKS'];
function mall(o = {}) {
  const sh = makeShell({ sky: 0xeaf4ff, fog: [110, 330], shadowSize: o.ss ?? 40, sun: 2.2, hemi: 1.6 }); const { scene } = sh; sh.camera.far = 700; sh.camera.updateProjectionMatrix();
  const ft = checkerTex('#fff6fa', '#e8dcf4', 8); ft.repeat.set(6, 50); const fl = new THREE.Mesh(new THREE.PlaneGeometry(64, 440), new THREE.MeshStandardMaterial({ map: ft, roughness: .35 })); fl.rotation.x = -HALF; fl.position.z = -150; fl.receiveShadow = true; scene.add(fl);
  for (let i = 0; i < 12; i++) { const z = 50 - i * 22; [-1, 1].forEach(s => { const j = i * 2 + (s > 0 ? 1 : 0); const col = COLS[j % 8]; box(scene, 8, 10, 20, col, s * 26, 5, z, .1); box(scene, 8, 10, 20, COLS[(j + 3) % 8], s * 26, 17.5, z, .1); const gl = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), M(0xbfe9ff, { emissive: 0x2a5a7a, emissiveIntensity: .25, roughness: .1 })); gl.position.set(s * 21.95, 4, z); gl.rotation.y = -s * HALF; scene.add(gl); const sg = sign(SHOPS[(i + (s > 0 ? 6 : 0)) % 12], 14, 2.6, ['#d6332f', '#2f7bd8', '#3fae6a', '#9b6bd6', '#ff7f50', '#16a085'][j % 6], '#ffffff'); sg.position.set(s * 21.8, 9, z); sg.rotation.y = -s * HALF; scene.add(sg); const g2 = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), M(0xbfe9ff, { emissive: 0x2a5a7a, emissiveIntensity: .25, roughness: .1 })); g2.position.set(s * 21.95, 17, z); g2.rotation.y = -s * HALF; scene.add(g2); }); }
  [-1, 1].forEach(s => { box(scene, 6, .8, 300, 0xf4f4f4, s * 19, 12.4, -80, .05); const rail = new THREE.Mesh(new THREE.PlaneGeometry(300, 2), new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: .45, side: THREE.DoubleSide })); rail.rotation.y = HALF; rail.position.set(s * 16.1, 13.8, -80); scene.add(rail); box(scene, .3, .3, 300, 0xc8ccd4, s * 16.1, 14.9, -80, .05); });
  for (let z = 40; z > -240; z -= 20) box(scene, 50, .6, .6, 0xffffff, 0, 26, z, .05);
  for (let z = 30; z > -130; z -= 40) [-1, 1].forEach(s => { const pt = box(scene, 2.4, 1.6, 2.4, 0xffffff, s * 12, .8, z, .2); tree(scene, s * 12, z, 0x3fae6a, .55); });
  // fountain
  const fo = new THREE.Group(); fo.position.set(0, 0, -64); scene.add(fo); const bs = new THREE.Mesh(new THREE.CylinderGeometry(7, 7.4, 1.4, 32, 1, true), M(0xffffff)); bs.material.side = THREE.DoubleSide; bs.position.y = .7; fo.add(bs); const wd = new THREE.Mesh(new THREE.CircleGeometry(6.9, 32), M(0x3fc6ff, { emissive: 0x0a5a8a, emissiveIntensity: .4, roughness: .05 })); wd.rotation.x = -HALF; wd.position.y = 1.0; fo.add(wd); const col = new THREE.Mesh(new THREE.CylinderGeometry(.6, .9, 4, 12), M(0xffffff)); col.position.y = 2; fo.add(col); const jet = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: .55 })); jet.rotation.x = PI; jet.position.y = 6.5; fo.add(jet);
  // escalator (bottom at z -96, top at z -116, y 12.4)
  const esc = new THREE.Group(); esc.position.set(-11, 6.2, -106); scene.add(esc); const L = Math.hypot(20, 12.4), A = Math.atan2(12.4, 20);
  const stTex = canvasTex(64, 256, (g, W, H) => { g.fillStyle = '#6a7080'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a3f4a'; for (let i = 0; i < 16; i++) g.fillRect(0, i * 16, W, 4); }); stTex.wrapS = stTex.wrapT = THREE.RepeatWrapping; stTex.repeat.set(1, 6);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5, .4, L), [M(0x8a8f99), M(0x8a8f99), new THREE.MeshStandardMaterial({ map: stTex }), M(0x8a8f99), M(0x8a8f99), M(0x8a8f99)]); deck.rotation.x = A; deck.receiveShadow = true; esc.add(deck);
  [-1, 1].forEach(s => { const sd = box(esc, .5, 2.4, L, 0xc8ccd4, s * 2.8, 1.0, 0, .1); sd.rotation.x = A; const hr = box(esc, .4, .3, L, 0x111111, s * 2.8, 2.3, 0, .1); hr.rotation.x = A; });
  box(scene, 9, 12.4, 10, 0xf4f4f4, -12.5, 6.2, -121, .05); const es = sign('DOWN ONLY', 6, 1.6, '#d6332f', '#ffffff'); es.position.set(-11, 15.8, -116.2); scene.add(es);
  const escY = (z) => clamp((-96 - z) / 20, 0, 1) * 12.4;
  // entrance (z 63) with sliding glass doors
  [-1, 1].forEach(s => box(scene, 26, 26, 1, 0xf4f4f4, s * 19, 13, 63.5, .05)); box(scene, 12, 16, 1, 0xf4f4f4, 0, 18, 63.5, .05); const dl = []; [-1, 1].forEach(s => { const d = new THREE.Mesh(new THREE.BoxGeometry(6, 10, .3), new THREE.MeshStandardMaterial({ color: 0xbfe9ff, transparent: true, opacity: .5, roughness: .05 })); d.position.set(s * 3, 5, 62.8); scene.add(d); dl.push(d); }); const en = sign('CITY MALL', 16, 3, '#2f7bd8', '#ffffff'); en.position.set(0, 13, 62.8); en.rotation.y = PI; scene.add(en);
  // bakery + cake
  box(scene, 40, 14, 6, 0xffc7d6, 0, 7, -156, .1); const bk = sign('BAKERY', 14, 3, '#ff5fa2', '#ffffff'); bk.position.set(0, 12, -152.8); scene.add(bk); const bw = new THREE.Mesh(new THREE.PlaneGeometry(24, 7), M(0xfff0c8, { emissive: 0x6a5a2a, emissiveIntensity: .3 })); bw.position.set(0, 4.5, -152.9); scene.add(bw);
  const ck = bigCake(scene, 1); ck.position.set(0, 0, -140);
  const out = { sh, scene, fo, esc, stTex, escY, cake: ck, doors: dl };
  if (o.party) {
    const bn = sign('HAPPY BIRTHDAY LUCY!', 26, 3.4, '#ffd23a', '#d6332f', { border: '#d6332f' }); bn.position.set(0, 19, -128); scene.add(bn);
    const r = rng(8); const crowd = []; for (let i = 0; i < 16; i++) { const a = -PI * .95 + i / 15 * PI * .9; const rad = 12 + (i % 2) * 3.5; const c = townie('grin', i); c.g.position.set(Math.cos(a) * rad, 0, -140 - Math.sin(a) * rad * .55 - 2); c.g.lookAt(0, 0, -120); scene.add(c.g); partyHat(c.head, COLS[i % 8]); crowd.push(c); } out.crowd = crowd;
    const bl = []; for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), M(COLS[i % 8], { roughness: .3 })); b.scale.y = 1.2; b.position.set((r() - .5) * 40, 14 + r() * 8, -130 - r() * 20); scene.add(b); bl.push(b); } out.balloons = bl;
  }
  out.setDark = (k) => { sh.hemi.intensity = 1.6 * (1 - k * .92); sh.sun.intensity = 2.2 * (1 - k * .97); scene.background = new THREE.Color(0xeaf4ff).lerp(new THREE.Color(0x05060c), k); if (scene.fog) scene.fog.color.copy(scene.background); };
  return out;
}

// ======================= SHOTS =======================
export const TOTAL = 68.2;
const onVac = (c, v, T, k = 1) => { c.g.position.set(v.position.x, v.position.y + .62, v.position.z); c.g.rotation.y = v.rotation.y; vacPose(c, T, k); v.userData.br.rotation.y = T * 30; };
function frost(c) { box(c.head, .75, .32, .2, 0xff8fab, -.2, 1.08, .68, .1); box(c.head, .4, .3, .2, 0xffffff, .38, .3, .69, .1); box(c.head, .6, .5, .5, 0xff8fab, .3, 1.5, .3, .2); }

// 1 HOOK – Lucy rides a robot vacuum through the mall chasing a laser dot, guards behind
S(0, 1.31, () => {
  const { sh, scene } = mall({}); const v = vacuum(scene); const c = lucy('shock'); scene.add(c.g); const d = laserDot(scene); const gs = [0, 1].map(i => { const g = guard('angry', i); scene.add(g.g); return g; });
  return { ...sh, update(T) {
    const z = 30 - T * 14; v.position.set(Math.sin(T * 3) * 1.2, 0, z); v.rotation.y = PI + Math.sin(T * 3) * .2; onVac(c, v, T); d.position.set(Math.sin(T * 5) * 2, .06, z - 7);
    gs.forEach((g, i) => { g.g.position.set(-3 + i * 6, 0, z + 9 + i * 2); g.g.rotation.y = PI; runPose(g, T * 13 + i); g.armR.rotation.x = -2.6; });
    look(sh.camera, 3, 3.2, z - 10, 0, 3.6, z + 1, shake(T, 0, .25, .5), T); sh.focus(0, 0, z);
    return { popups: P(T, .05, 'WAIT, WHAT?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .8 };
  } };
});
// 2 …a red laser dot – low close-up, dot racing over the tiles, vacuum behind
S(1.31, 2.43, () => {
  const { sh, scene } = mall({}); const v = vacuum(scene); const c = lucy('determined'); scene.add(c.g); const d = laserDot(scene);
  return { ...sh, update(T) {
    const t = T - 1.31, z = 10 - t * 12; d.position.set(Math.sin(T * 6) * 1.5, .06, z - 5); v.position.set(0, 0, z); v.rotation.y = PI; onVac(c, v, T);
    look(sh.camera, 3, 2.4, z - 13, d.position.x * .4, 2.2, z - 3, 0, T); sh.focus(0, 0, z);
    return { popups: P(T, 1.4, 'LASER DOT!', '#ff2d55', .13, true), punch: 1.4, speed: .5 };
  } };
});
// 3 …through the mall on a robot vacuum – wide side view, shoppers jump aside
S(2.43, 4.42, () => {
  const { sh, scene } = mall({}); const v = vacuum(scene); const c = lucy('shock'); scene.add(c.g); const d = laserDot(scene); const ps = [0, 1, 2, 3].map(i => { const p = townie('shock', i + 2); p.g.position.set(-4 + (i % 2) * 8, 0, 4 - i * 9); scene.add(p.g); return p; });
  return { ...sh, update(T) {
    const t = T - 2.43, z = 14 - t * 15; v.position.set(0, 0, z); v.rotation.y = PI; onVac(c, v, T); d.position.set(0, .06, z - 6);
    ps.forEach((p, i) => { const k = clamp((p.g.position.z - z + 4) / 3); resetPose(p); p.g.position.y = Math.sin(k * PI) * 2.5; p.armL.rotation.z = -2.6 * k; p.armR.rotation.z = 2.6 * k; p.g.position.x = -4 - (i % 2) * 2 - 4 * k; });
    look(sh.camera, 15, 6, z + 2, 0, 3, z - 1, 0, T); sh.focus(0, 0, z);
    return { popups: P(T, 2.5, 'THE MALL!', '#ffffff', .13, true, .85).concat(P(T, 3.38, 'ROBOT VACUUM!', '#4fe3ff', .13, true)), punch: T > 3.3 ? 3.38 : 2.5, speed: .4 };
  } };
});
// 4 And her cat is holding the laser! – Mister Whiskers on the balcony, beam down to the dot
S(4.42, 6.22, () => {
  const { sh, scene } = mall({}); const w = whiskers(scene, 1.3); const d = laserDot(scene); const bm = beam(scene);
  return { ...sh, update(T) {
    const t = T - 4.42; w.g.position.set(-17.5, 12.8, -20); w.g.rotation.y = HALF; w.idle(T); w.paw.rotation.x = -1.3; w.head.rotation.y = Math.sin(T * 2) * .15;
    d.position.set(-2 + Math.sin(T * 4) * 3, .06, -12 - t * 4); bm(WP(w.tip), d.position);
    const u = ease(seg(T, 4.42, 6.22)); look(sh.camera, lerp(-4, -7, u), lerp(10, 12, u), lerp(-6, -10, u), -17, 14, -20, shake(T, 4.79, .15, .3), T); sh.focus(-12, 6, -18);
    return { popups: P(T, 4.79, 'THE CAT?!', '#ffd23a', .13, true), punch: 4.79 };
  } };
});
// 5 In a town where your pet becomes the boss – street: a dog walks his human, a cat carried on a pillow
S(6.22, 7.61, () => {
  const { sh, scene } = street({}); const dg = dog(scene, { s: 1.1 }); const p = townie('tired', 3); scene.add(p.g); const q = townie('calm', 5); scene.add(q.g); const ct = cat(q.armR, { col: 0x8d8d8d, s: .5 }); ct.g.position.set(0, -2.2, 1.0); const cr = crownObj(ct.head, .8); cr.position.y = 1.3; const lsh = beam(scene);
  return { ...sh, update(T) {
    const t = T - 6.22; dg.g.position.set(-8, 0, 6 - t * 7); dg.g.rotation.y = PI; dg.idle(T); dg.body.position.y = 2.1 + Math.abs(Math.sin(T * 12)) * .3;
    p.g.position.set(-8.5, 0, 12 - t * 7); p.g.rotation.y = PI; runPose(p, T * 12, .8); p.armR.rotation.x = -1.4; p.hips.rotation.x = -.3;
    lsh(V(-8.5 + 1.5, 3.2, 12 - t * 7 - 1.2), V(-8, 3.4, 6 - t * 7 - 1));
    q.g.position.set(-6, 0, -2 - t * 2); q.g.rotation.y = PI; resetPose(q); q.armR.rotation.x = -1.4; q.legL.rotation.x = Math.sin(T * 8) * .4; q.legR.rotation.x = -Math.sin(T * 8) * .4;
    look(sh.camera, 4, 5, lerp(10, 4, t / 1.4), -7, 3, -2, 0, T); sh.focus(-6, 0, 2);
    return { popups: P(T, 6.3, 'IN A TOWN WHERE...', '#ffffff', .13, true) };
  } };
});
// 6 …the boss of the house for one day a year – Mister Whiskers on his throne
S(7.61, 9.71, () => {
  const { sh, scene, throne } = home('living'); const w = whiskers(scene, 1.3, { paw: false });
  return { ...sh, update(T) {
    w.g.position.set(-6, 2, -6); w.g.rotation.y = .5; w.idle(T); w.head.rotation.y = .3 + Math.sin(T * 1.5) * .1;
    const u = ease(seg(T, 7.61, 9.71)); look(sh.camera, lerp(0, -2, u), lerp(7, 5.5, u), lerp(8, 3, u), -6, 4, -6, shake(T, 8.53, .12, .3), T);
    return { popups: P(T, 7.65, 'PET IS BOSS!', '#ffd23a', .13, true, .88).concat(P(T, 8.53, 'ONE DAY A YEAR', '#ff8fab', .13, true)), punch: T > 8.5 ? 8.53 : 7.65 };
  } };
});
// 7 The mailman's dog… – the dog points, the mailman crawls
S(9.71, 11.21, () => {
  const { sh, scene } = street({}); const dg = dog(scene, { col: 0xc8955a }); const m = mailman('tired'); scene.add(m.g); const np = newspaper(scene);
  return { ...sh, update(T) {
    const t = T - 9.71; dg.g.position.set(8.5, 0, -6); dg.g.rotation.y = PI * .85; dg.bark(T); np.position.set(7 + t * .5, .6, 4); np.rotation.set(-HALF, 0, .3);
    m.g.position.set(9, 0, 4 - t * 1.5); m.g.rotation.y = PI; crawlPose(m, T);
    const u = ease(seg(T, 9.71, 11.21)); look(sh.camera, lerp(0, 1, u), 4.5, lerp(9, 7, u), 8.5, 1.8, -1, 0, T); sh.focus(8, 0, 0);
    return { popups: P(T, 9.87, "MAILMAN'S DOG!", '#ffd23a', .13, true), punch: 9.87 };
  } };
});
// 8 …fetch the newspaper with his mouth – close-up
S(11.21, 12.66, () => {
  const { sh, scene } = street({}); const m = mailman('grin'); scene.add(m.g); const np = newspaper(m.head); np.position.set(0, .3, .95); np.rotation.x = -HALF + .2; const dg = dog(scene, { col: 0xc8955a });
  return { ...sh, update(T) {
    const t = T - 11.21; m.g.position.set(9, 0, 2 - t * 1.2); m.g.rotation.y = PI * .9; crawlPose(m, T); m.head.rotation.x = -1.3;
    dg.g.position.set(12, 0, 8); dg.g.rotation.y = PI; dg.idle(T);
    const hp = WP(m.head); look(sh.camera, hp.x - 3, hp.y + 1.6, hp.z - 6, hp.x, hp.y + .9, hp.z, 0, T); sh.focus(9, 0, 0);
    return { popups: P(T, 12.0, 'WITH HIS MOUTH!', '#ffffff', .13, true), punch: 12.0 };
  } };
});
// 9 Grandpa's parrot makes him repeat everything twice
S(12.66, 14.43, () => {
  const { sh, scene } = home('living'); const gp = grandpa('tired'); scene.add(gp.g); const pr = parrot(gp.hips, .6); pr.g.position.set(1.5, 2.9, 0);
  return { ...sh, update(T) {
    gp.g.position.set(2, 0, -4); gp.g.rotation.y = -.25; idlePose(gp, T, .4); pr.talk(T, T > 13.1 ? 1 : 0); pr.flap(T, T > 13.7 ? .6 : 0); pr.head.rotation.y = -.6;
    const u = ease(seg(T, 12.66, 14.43)); look(sh.camera, lerp(5, 3.5, u), 5.5, lerp(9, 6, u), 2.4, 4.6, -4, 0, T);
    return { popups: P(T, 12.7, "GRANDPA'S PARROT", '#3dd16b', .13, true, 1.0).concat(P(T, 13.74, 'REPEAT!', '#ffd23a', .13, true)), punch: T > 13.7 ? 13.74 : 12.7 };
  } };
});
// 10 "twice. Everything twice!" – grandpa says it again, parrot squawks
S(14.43, 16.26, () => {
  const { sh, scene } = home('living'); const gp = grandpa('angry'); scene.add(gp.g); const pr = parrot(gp.hips, .6); pr.g.position.set(1.5, 2.9, 0);
  return { ...sh, update(T) {
    gp.g.position.set(2, 0, -4); gp.g.rotation.y = .3; idlePose(gp, T, .3); gp.armL.rotation.z = -.6 - Math.abs(Math.sin(T * 6)) * .5; if (T > 15.0) gp.setFace('shock'); pr.talk(T); pr.flap(T, .8);
    const near = T > 15.02; look(sh.camera, near ? 0 : -3, near ? 5.2 : 6, near ? 4.5 : 8, 2, 4.8, -4, shake(T, 15.02, .15, .3), T);
    return { popups: P(T, 14.45, 'TWICE!', '#ffd23a', .13, true, .55).concat(P(T, 15.02, 'TWICE!', '#ff8fab', .13, true, .55)).concat(P(T, 15.57, 'TWICE!!', '#ffffff', .13, true)), punch: T > 15.5 ? 15.57 : T > 15 ? 15.02 : 14.45 };
  } };
});
// 11 A goldfish turned the living room into a giant fish tank – underwater room
S(16.26, 17.87, () => {
  const { sh, scene, bub } = home('living', { tank: true }); const f = fishBig(scene, 1.4); const ps = [1, 4].map(i => { const p = townie('shock', i); scene.add(p.g); return p; });
  return { ...sh, update(T) {
    const t = T - 16.26; f.position.set(8 - t * 5, 6 + Math.sin(T * 2) * .6, -3); f.rotation.y = PI; f.userData.tl.rotation.y = Math.sin(T * 10) * .5; bub(T);
    ps.forEach((p, i) => { p.g.position.set(-4 + i * 7, 3 + i * 2 + Math.sin(T * 2 + i) * .5, -6); p.g.rotation.set(.3, i ? -.4 : .4, Math.sin(T + i) * .3); resetPose(p); p.armL.rotation.z = -1.4 - Math.sin(T * 4 + i) * .5; p.armR.rotation.z = 1.4 + Math.sin(T * 4 + i) * .5; p.legL.rotation.x = Math.sin(T * 5) * .5; p.legR.rotation.x = -Math.sin(T * 5) * .5; });
    look(sh.camera, lerp(-2, 1, t / 1.6), 6, 10, 2, 6, -4, 0, T);
    return { popups: P(T, 16.52, 'GOLDFISH!', '#ff8c1a', .13, true), punch: 16.52 };
  } };
});
// 12 …into a giant fish tank! – fish swims at the camera
S(17.87, 19.51, () => {
  const { sh, scene, bub } = home('living', { tank: true }); const f = fishBig(scene, 1.6); const gp = grandpa('shock'); scene.add(gp.g);
  return { ...sh, update(T) {
    const t = T - 17.87; f.position.set(-1 + t * .5, 6.5, -8 + t * 6); f.rotation.y = -HALF + Math.sin(T * 3) * .2; f.userData.tl.rotation.y = Math.sin(T * 10) * .5; bub(T);
    gp.g.position.set(5, 4 + Math.sin(T * 2), -7); gp.g.rotation.z = .3; resetPose(gp); gp.armL.rotation.z = -2.2; gp.armR.rotation.z = 2.2;
    look(sh.camera, 0, 6.5, 11, 0, 6.5, 0, 0, T);
    return { popups: P(T, 18.25, 'GIANT FISH TANK!', '#4fc3ff', .13, true), punch: 18.25 };
  } };
});
// 13 Today is Boss Day – calendar on the bedroom wall
S(19.51, 21.11, () => {
  const { sh, scene } = home('bed');
  return { ...sh, update(T) {
    const u = easeOut(seg(T, 19.51, 20.3)); look(sh.camera, lerp(2, 6.6, u), lerp(6, 7.4, u), lerp(6, -4, u), 7, 6.6, -12.8, shake(T, 20.07, .1, .3), T);
    return { popups: P(T, 20.07, 'BOSS DAY!', '#d6332f', .13, true), punch: 20.07 };
  } };
});
// 14 …Lucy's cat, Mister Whiskers – on the headboard
S(21.11, 22.14, () => {
  const { sh, scene, bed } = home('bed'); const w = whiskers(scene, 1.1, { paw: false });
  return { ...sh, update(T) {
    w.g.position.set(0, 4.6, -9.9); w.g.rotation.y = 0; w.idle(T); w.head.rotation.x = -.2;
    const u = ease(seg(T, 21.11, 22.14)); look(sh.camera, lerp(3, 1.5, u), 6.6, lerp(-1, -3, u), 0, 6.6, -9.9, 0, T);
    return { popups: P(T, 21.31, 'MISTER WHISKERS', '#ffd23a', .13, true), punch: 21.31 };
  } };
});
// 15 …wakes her up at five in the morning – Lucy asleep, clock 5:00
S(22.14, 23.67, () => {
  const { sh, scene } = home('bed'); const c = lucy('sleep', true); scene.add(c.g); const w = whiskers(scene, 1.1, { paw: false });
  return { ...sh, update(T) {
    c.g.position.set(0, 2.75, -2.2); c.g.rotation.set(-HALF, 0, 0); resetPose(c);
    const t = T - 22.14; w.g.position.set(lerp(0, 0, t), 4.6 - easeIn(seg(T, 23.0, 23.6)) * 1.0, -9.9 + easeIn(seg(T, 23.0, 23.6)) * 2); w.idle(T);
    const near = T > 22.75; look(sh.camera, near ? 3.5 : 4, near ? 4.6 : 9, near ? -4.5 : 4, near ? 5 : 0, near ? 2.4 : 3, near ? -7.6 : -6, 0, T);
    return { popups: P(T, 22.75, '5 AM!', '#ff2d2d', .13, true), punch: 22.75 };
  } };
});
// 16 …by sitting on her face!
S(23.67, 25.05, () => {
  const { sh, scene } = home('bed'); const c = lucy('shock', true); scene.add(c.g); const w = whiskers(scene, 1.1, { paw: false });
  return { ...sh, update(T) {
    c.g.position.set(0, 2.75, -2.2); c.g.rotation.set(-HALF, 0, 0); sleepFlail(c, T, T > 24.26 ? 1 : .3);
    const hp = WP(c.head); w.g.position.set(hp.x, hp.y + .3 + Math.abs(Math.sin(T * 7)) * .15, hp.z - 1.6); w.g.rotation.y = .4; w.idle(T);
    const u = ease(seg(T, 23.67, 25.05)); look(sh.camera, lerp(5.5, 4.5, u), lerp(9, 8, u), lerp(4, 2.5, u), 0, 3.6, -6.6, shake(T, 24.26, .2, .4), T);
    return { popups: P(T, 24.26, 'ON HER FACE!', '#ffd23a', .13, true), punch: 24.26 };
  } };
});
// 17 Rule one: breakfast is tuna
S(25.05, 26.95, () => {
  const { sh, scene, can } = home('kitchen'); const c = lucy('tired', true); scene.add(c.g); const w = whiskers(scene, 1.0, { paw: false });
  return { ...sh, update(T) {
    c.g.position.set(4.5, 0, -2); c.g.rotation.y = -HALF; idlePose(c, T, .2); c.armR.rotation.x = -1.3; const hp = WP(c.armR); can.position.set(hp.x - 1.9, hp.y - .2, hp.z); can.rotation.z = T > 25.8 ? -1.6 : -.3;
    w.g.position.set(-1.5, 0, -2); w.g.rotation.y = HALF; w.idle(T); w.head.rotation.x = T > 26.3 ? .5 + Math.sin(T * 14) * .1 : 0;
    const u = ease(seg(T, 25.05, 26.95)); look(sh.camera, lerp(1, 2, u), lerp(7, 6.5, u), lerp(16, 14.5, u), 1.8, 2.8, -2, 0, T);
    return { popups: P(T, 25.08, 'RULE 1', '#ffffff', .13, true, .75).concat(P(T, 25.84, 'TUNA!', '#4f7fd9', .13, true)), punch: T > 25.8 ? 25.84 : 25.08 };
  } };
});
// 18 Rule two: the bathtub is now a fish tank
S(26.95, 29.25, () => {
  const { sh, scene, fish, tub } = home('bath'); const c = lucy('shock', true); scene.add(c.g);
  return { ...sh, update(T) {
    fish.forEach((f, i) => { const a = ((T * .9 + i * .21) % 1); f.position.set(-4 + i * 2, 3.4 + Math.sin(a * PI) * 4, Math.sin(i * 2) * 1.2); f.rotation.set(0, i % 2 ? 0 : PI, (a - .5) * 2 * (i % 2 ? -1 : 1)); f.userData.tl.rotation.y = Math.sin(T * 14) * .6; });
    c.g.position.set(2.6, 0, 2); c.g.rotation.y = -.5; resetPose(c); c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4;
    const u = ease(seg(T, 26.95, 29.25)); look(sh.camera, lerp(-3, -1, u), lerp(8, 7, u), lerp(11, 10, u), 1.5, 3.5, -4, shake(T, 28.52, .12, .3), T);
    return { popups: P(T, 26.97, 'RULE 2', '#ffffff', .13, true, 1.5).concat(P(T, 28.52, 'FISH TANK!', '#4fc3ff', .13, true)), punch: T > 28.5 ? 28.52 : 26.97 };
  } };
});
// 19 CTA 1 – Mister Whiskers on his throne points at the viewer
S(29.25, 32.0, () => {
  const { sh, scene } = home('living'); const w = whiskers(scene, 1.3, { paw: true });
  return { ...sh, update(T) {
    w.g.position.set(-6, 2, -6); w.g.rotation.y = .5; w.idle(T); w.paw.rotation.x = -1.5 + Math.sin(T * 8) * .1; w.talk(T, T > 29.6 && T < 30.1 ? 1 : 0); w.head.rotation.y = .1;
    const u = ease(seg(T, 29.25, 32.0)); const tx = -6 + Math.sin(.5) * 2, tz = -6 + Math.cos(.5) * 2; look(sh.camera, tx + Math.sin(.5) * lerp(9, 8, u) + lerp(-1, 1, u), 5.8, tz + Math.cos(.5) * lerp(9, 8, u), -6, 3.3, -6, 0, T);
    return { popups: P(T, 29.61, 'MEOW!', '#ffd23a', .13, true), punch: 29.61, cta: { kind: 'comment', t0: 29.3, text: 'COMMENT "MEOW"', sub: 'is your pet the boss?' } };
  } };
});
// 20 Then Mister Whiskers points a laser at the door
S(32.0, 34.49, () => {
  const { sh, scene, door } = home('living'); const w = whiskers(scene, 1.3); const d = laserDot(scene); const bm = beam(scene); const c = lucy('neutral'); scene.add(c.g); c.g.visible = false;
  return { ...sh, update(T) {
    w.g.position.set(-6, 2, -6); w.g.rotation.y = .9; w.idle(T); w.paw.rotation.x = -1.5;
    const on = T > 33.3; d.visible = on; d.rotation.x = 0; d.scale.setScalar(1.8); d.position.set(9.6, 5.2 + Math.sin(T * 9) * .2, -12.5); if (on) bm(WP(w.tip), d.position); else bm(V(0, -50, 0), V(0, -51, 0));
    c.g.position.set(5, 0, -3); c.g.rotation.y = T > 33.6 ? 2.6 : -1.4; idlePose(c, T, .3); if (T > 33.6) c.setFace('shock');
    if (T < 33.3) { const u = ease(seg(T, 32.0, 33.3)); look(sh.camera, lerp(.5, -.5, u), 6, lerp(5, 3.5, u), -6, 3.6, -6, 0, T); } else look(sh.camera, 1, 6, 5, 8.5, 4.4, -11, shake(T, 33.38, .1, .3), T);
    return { popups: P(T, 33.38, 'LASER!', '#ff2d55', .13, true), punch: 33.38 };
  } };
});
// 21 Lucy has to chase the red dot!
S(34.49, 36.2, () => {
  const { sh, scene } = home('living'); const c = lucy('determined'); scene.add(c.g); const d = laserDot(scene);
  return { ...sh, update(T) {
    const t = T - 34.49; d.position.set(lerp(-2, 9, t / 1.7) + Math.sin(T * 10) * .8, .05, lerp(4, -11, t / 1.7)); c.g.position.set(lerp(-6, 6, t / 1.7), 0, lerp(8, -7, t / 1.7)); c.g.lookAt(d.position.x, 0, d.position.z); runPose(c, T * 14); c.hips.rotation.x = .5; c.armL.rotation.x = -2; c.armR.rotation.x = -2;
    look(sh.camera, c.g.position.x - 6, 4.5, c.g.position.z + 9, c.g.position.x + 2, 2.5, c.g.position.z - 3, 0, T);
    return { popups: P(T, 35.08, 'CHASE THE DOT!', '#ff2d55', .13, true), punch: 35.08, speed: .3 };
  } };
});
// 22 Out of the house – Lucy bursts out of the front door
S(36.2, 37.51, () => {
  const { sh, scene, lucyDoor } = street({}); const c = lucy('determined'); scene.add(c.g); const d = laserDot(scene); const z0 = lucyDoor.z;
  return { ...sh, update(T) {
    const t = T - 36.2; const k = t / 1.3; c.g.position.set(lerp(-12.5, -8, Math.min(1, k * 2)), 0, z0 - Math.max(0, k - .5) * 8); c.g.rotation.y = k < .5 ? HALF : PI; runPose(c, T * 14);
    d.position.set(-8 + Math.sin(T * 7) * .6, .06, c.g.position.z - 4);
    look(sh.camera, 6, 4, z0 + 9, -9, 3, z0 - 1, shake(T, 36.22, .2, .3), T); sh.focus(-10, 0, z0);
    return { popups: P(T, 36.22, 'OUT!', '#ffd23a', .13, true, .76).concat(P(T, 36.98, 'THE STREET!', '#ffffff', .13, true)), punch: T > 36.9 ? 36.98 : 36.22, flash: T < 36.3 ? .5 : 0 };
  } };
});
// 23 …onto a robot vacuum – she jumps on and zooms off
S(37.51, 38.69, () => {
  const { sh, scene } = street({}); const v = vacuum(scene); const c = lucy('grin'); scene.add(c.g); const d = laserDot(scene);
  return { ...sh, update(T) {
    const t = T - 37.51; const go = Math.max(0, t - .45); v.position.set(-8.5, 0, -30 - go * go * 14); v.rotation.y = PI;
    if (t < .45) { const u = t / .45; c.g.position.set(-8.5, Math.sin(u * PI) * 2.5 + u * .62, -24 - u * 6); c.g.rotation.y = PI; jumpPose(c, Math.sin(u * PI)); } else onVac(c, v, T);
    d.position.set(-8.5, .06, v.position.z - 6);
    look(sh.camera, 6, 3.5, -26 - go * 8, -8.5, 2.5, -30 - go * 10, 0, T); sh.focus(-8, 0, -30);
    return { popups: P(T, 37.97, 'ROBOT VACUUM!', '#4fe3ff', .13, true), punch: 37.97, speed: t > .5 ? .6 : 0 };
  } };
});
// 24 …straight into the mall! – through the sliding doors
S(38.69, 39.87, () => {
  const { sh, scene, doors } = mall({}); const v = vacuum(scene); const c = lucy('grin'); scene.add(c.g);
  return { ...sh, update(T) {
    const t = T - 38.69; const z = 72 - t * 16; v.position.set(0, 0, z); v.rotation.y = PI; onVac(c, v, T); const o = clamp((72 - z) / 8); doors.forEach((d, i) => d.position.x = (i ? 1 : -1) * (3 + o * 6));
    look(sh.camera, 4, 4, 40, 0, 4, z, 0, T); sh.focus(0, 0, 50);
    return { popups: P(T, 39.54, 'INTO THE MALL!', '#2f7bd8', .13, true), punch: 39.54, speed: .4 };
  } };
});
// 25 Past the shoe store – shoe boxes fly
S(39.87, 40.98, () => {
  const { sh, scene } = mall({}); const v = vacuum(scene); const c = lucy('grin'); scene.add(c.g); const r = rng(4); const bx = Array.from({ length: 10 }, (_, i) => { const b = box(scene, 1.4, .8, 1, COLS[i % 8], 0, 0, 0, .05); return { b, v: V((r() - .5) * 6, 4 + r() * 5, (r() - .5) * 6), x: -18 + r() * 3, z: 46 + r() * 8 }; });
  return { ...sh, update(T) {
    const t = T - 39.87; const z = 58 - t * 14; v.position.set(-15, 0, z); v.rotation.y = PI; onVac(c, v, T);
    bx.forEach(({ b, v: vv, x, z: bz }) => { const k = Math.max(0, t - .2); b.position.set(x + vv.x * k, Math.max(.4, .4 + vv.y * k - 10 * k * k), bz + vv.z * k); b.rotation.set(k * 4, k * 3, 0); });
    look(sh.camera, -3, 4, z - 8, -17, 4.5, z + 2, 0, T); sh.focus(-15, 0, z);
    return { popups: P(T, 40.23, 'SHOE STORE!', '#d6332f', .13, true), punch: 40.23, speed: .4 };
  } };
});
// 26 …up the escalator the wrong way – steps roll down, she rides up
S(40.98, 42.88, () => {
  const { sh, scene, stTex, escY } = mall({}); const v = vacuum(scene); const c = lucy('determined'); scene.add(c.g); const gs = [0].map(i => { const g = townie('shock', 6); scene.add(g.g); return g; });
  return { ...sh, update(T) {
    const t = T - 40.98; stTex.offset.y = -T * 1.5; const z = -96 - Math.min(20, t * 9 + Math.sin(T * 9) * .6); v.position.set(-11, escY(z) + .25, z); v.rotation.set(.55, PI, 0); onVac(c, v, T, 1.4); c.g.rotation.x = 0; c.g.position.y = v.position.y + .62;
    gs[0].g.position.set(-11, escY(-112) + .3, -112); gs[0].g.rotation.y = 0; resetPose(gs[0]); gs[0].armL.rotation.z = -2.5; gs[0].armR.rotation.z = 2.5;
    look(sh.camera, 2, lerp(5, 12, t / 1.9), z + 11, -11, v.position.y + 3, z - 2, 0, T); sh.focus(-11, 6, z);
    return { popups: P(T, 41.0, 'ESCALATOR!', '#ffffff', .13, true, 1.2).concat(P(T, 42.23, 'WRONG WAY!', '#ff2d55', .13, true)), punch: T > 42.2 ? 42.23 : 41.0 };
  } };
});
// 27 …through the fountain, splash!
S(42.88, 44.44, () => {
  const { sh, scene } = mall({}); const v = vacuum(scene); const c = lucy('shock'); scene.add(c.g); const sp = splashFX(scene, 40);
  return { ...sh, update(T) {
    const t = T - 42.88; const z = -50 - t * 18; const inF = z < -56.5 && z > -71.5; const hop = z < -55 && z > -58.5 ? Math.sin((-55 - z) / 3.5 * PI) * 1.5 : 0; v.position.set(0, inF ? 1.0 + Math.max(0, hop) : Math.max(0, hop), z); v.rotation.y = PI; onVac(c, v, T, 1.5); sp(T - 43.61, V(0, 1.5, -58));
    if (T > 43.61) c.setFace('grin');
    look(sh.camera, 15, 5, z + 4, 0, 3, z - 1, shake(T, 43.61, .25, .5), T); sh.focus(0, 0, -64);
    return { popups: P(T, 43.61, 'SPLASH!', '#4fc3ff', .13, true), punch: 43.61, speed: .3 };
  } };
});
// 28 The security guards chase her!
S(44.44, 45.97, () => {
  const { sh, scene } = mall({}); const v = vacuum(scene); const c = lucy('grin'); scene.add(c.g); const gs = [0, 1, 2].map(i => { const g = guard('angry', i); scene.add(g.g); return g; });
  return { ...sh, update(T) {
    const t = T - 44.44; const z = -70 - t * 13; v.position.set(4, 0, z); v.rotation.y = PI; onVac(c, v, T);
    gs.forEach((g, i) => { g.g.position.set(-5 + i * 3, 0, z + 7 + (i % 2) * 2); g.g.rotation.y = PI; runPose(g, T * 14 + i); g.armR.rotation.x = -2.8; g.setFace(i === 1 ? 'shock' : 'angry'); });
    look(sh.camera, 9, 4, z - 10, -1, 3.5, z + 4, 0, T); sh.focus(0, 0, z);
    return { popups: P(T, 44.66, 'SECURITY!', '#ffd23a', .13, true), punch: 44.66, speed: .5 };
  } };
});
// 29 CTA 2 – Lucy turns to the viewer while riding
S(45.97, 48.26, () => {
  const { sh, scene } = mall({}); const v = vacuum(scene); const c = lucy('grin'); scene.add(c.g);
  return { ...sh, update(T) {
    const t = T - 45.97; const z = -88 - t * 9; v.position.set(-3, 0, z); v.rotation.y = PI; onVac(c, v, T, .5); c.g.rotation.y = lerp(0, .5, clamp(t * 3)); c.armR.rotation.x = -1.6; c.armR.rotation.z = .1;
    look(sh.camera, -1.5, 5.6, z + 9, -3, 4.2, z, 0, T); sh.focus(-3, 0, z);
    return { cta: { kind: 'follow', t0: 46.0, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 46.0, 'FOLLOW!', '#ff2d55', .13, true), punch: 46.0, speed: .2 };
  } };
});
// 30 The dot jumps onto a giant cake in the bakery
S(48.26, 49.67, () => {
  const { sh, scene, cake } = mall({}); const d = laserDot(scene);
  return { ...sh, update(T) {
    const t = T - 48.26; const u = clamp((t - .25) / .9); const h = cake.userData.top; d.position.set(lerp(3, 0, u), .06 + Math.sin(u * PI) * 6 + u * h, lerp(-128, -140, u));
    look(sh.camera, lerp(9, 7, t), lerp(5, 9, t), -118, 0, lerp(3, 7, t), -138, 0, T); sh.focus(0, 0, -140);
    return { popups: P(T, 48.66, 'BOING!', '#ff2d55', .13, true, .9).concat(P(T, 49.33, 'GIANT CAKE!', '#ff8fab', .13, true)), punch: T > 49.3 ? 49.33 : 48.66 };
  } };
});
// 31 Lucy stops and looks up at the cake
S(49.67, 50.67, () => {
  const { sh, scene, cake } = mall({}); const v = vacuum(scene); const c = lucy('determined'); scene.add(c.g); const d = laserDot(scene);
  return { ...sh, update(T) {
    const t = T - 49.67; v.position.set(0, 0, -124 - easeOut(clamp(t / .5)) * 2); v.rotation.y = PI; onVac(c, v, T, .3); c.head.rotation.x = .5; d.position.set(Math.sin(T * 6) * .5, cake.userData.top + .08, -140);
    look(sh.camera, 3.5, 3, -111, 0, 5.5, -136, 0, T); sh.focus(0, 0, -134);
    return { popups: P(T, 49.97, 'BAKERY!', '#ff5fa2', .13, true), punch: 49.97 };
  } };
});
// 32 Lucy dives… – slow-motion leap
S(50.67, 51.54, () => {
  const { sh, scene } = mall({}); const v = vacuum(scene); const c = lucy('determined'); scene.add(c.g);
  return { ...sh, update(T) {
    const u = seg(T, 50.67, 51.6); v.position.set(0, 0, -126); v.rotation.y = PI; c.g.position.set(0, 1 + Math.sin(u * PI * .8) * 7 + u * 3, lerp(-126, -134, u)); c.g.rotation.set(-lerp(.2, 1.3, u), PI, 0); jumpPose(c, 1);
    const hp = WP(c.hips); look(sh.camera, 19, hp.y + 1.5, hp.z + 2, 0, hp.y, hp.z, 0, T); sh.focus(0, 0, -134);
    return { popups: P(T, 50.82, 'JUMP!', '#ffd23a', .13, true), punch: 50.82, vignette: .3 };
  } };
});
// 33 …and lands face first in the frosting – SPLAT
S(51.54, 53.18, () => {
  const { sh, scene, cake } = mall({}); const c = lucy('shock'); scene.add(c.g); frost(c); const fx = frostFX(scene, 26);
  return { ...sh, update(T) {
    const h = cake.userData.top; const u = easeIn(seg(T, 51.54, 51.74)); c.g.position.set(0, lerp(10, h + .25, u), lerp(-136, -143.2, u)); c.g.rotation.set(HALF, 0, 0); resetPose(c); c.legL.rotation.x = -.3 + Math.sin(T * 10) * .3 * (T > 52.3 ? 1 : 0); c.legR.rotation.x = .3 - Math.sin(T * 10) * .3 * (T > 52.3 ? 1 : 0); c.armL.rotation.z = -1.4; c.armR.rotation.z = 1.4;
    fx(T - 51.74, V(0, h + .5, -139));
    look(sh.camera, 6, h + 6, -131, 0, h, -140, shake(T, 51.74, .35, .5), T); sh.focus(0, 0, -140);
    return { popups: P(T, 51.74, 'SPLAT!', '#ff8fab', .13, true), punch: 51.74 };
  } };
});
// 34 The lights go out
S(53.18, 54.43, () => {
  const s = mall({}); const { sh, scene, cake } = s; const c = lucy('shock'); scene.add(c.g); frost(c);
  return { ...sh, update(T) {
    const h = cake.userData.top; c.g.position.set(1.5, 0, -132); c.g.rotation.y = .3; resetPose(c); c.head.rotation.y = Math.sin(T * 3) * .4; const k = easeIn(seg(T, 53.6, 53.9)); s.setDark(k);
    look(sh.camera, 4, 5, -122, 1, 4.5, -134, 0, T); sh.focus(0, 0, -134);
    return { popups: P(T, 53.44, 'LIGHTS OUT!', '#c9b6ff', .13, true), vignette: .4 + k * .4 };
  } };
});
// 35 Then… – darkness, two glowing cat eyes
S(54.43, 55.32, () => {
  const s = mall({}); const { sh, scene } = s; s.setDark(1); const eyes = new THREE.Group(); scene.add(eyes); [-1, 1].forEach(x => { const e = new THREE.Mesh(new THREE.BoxGeometry(.7, .8, .1), new THREE.MeshBasicMaterial({ color: 0x7dff6a, fog: false })); e.position.x = x * .8; eyes.add(e); const p = new THREE.Mesh(new THREE.BoxGeometry(.18, .66, .12), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false })); p.position.set(x * .8, 0, .02); eyes.add(p); });
  return { ...sh, update(T) {
    eyes.position.set(0, 5, -130); const bl = Math.abs(T - 54.95) < .07; eyes.scale.set(1, bl ? .1 : 1, 1);
    look(sh.camera, 0, 5, lerp(-121, -123, seg(T, 54.43, 55.32)), 0, 5, -130, 0, T);
    return { popups: P(T, 54.45, 'THEN...', '#c9b6ff', .13, true), vignette: .8 };
  } };
});
// 36 SURPRISE! – lights on, the whole town is there
S(55.32, 57.35, () => {
  const s = mall({ party: true }); const { sh, scene, crowd, balloons, cake } = s; const c = lucy('shock'); scene.add(c.g); frost(c); const cf = confettiSystem(scene, 80, V(0, 14, -132));
  return { ...sh, update(T) {
    const t = T - 55.32; c.g.position.set(1.5, 0, -130); c.g.rotation.y = .2; resetPose(c); c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; crowd.forEach((p, i) => cheerPose(p, T + i * .3)); balloons.forEach((b, i) => b.position.y += Math.sin(T * 2 + i) * .02); cf(t);
    const u = easeOut(seg(T, 55.32, 57.35)); look(sh.camera, lerp(3, 6, u), lerp(5, 9, u), lerp(-121, -110, u), 0, lerp(5, 7, u), -134, shake(T, 55.32, .3, .5), T); sh.focus(0, 0, -134);
    return { popups: P(T, 55.32, 'SURPRISE!', '#ffd23a', .13, true, 1.25).concat(P(T, 56.52, 'THE WHOLE TOWN!', '#ffffff', .13, true)), punch: T > 56.4 ? 56.52 : 55.32, flash: T < 55.45 ? .9 : 0 };
  } };
});
// 37 Mister Whiskers was planning… – the cat with a party hat on a gift box
S(57.35, 58.95, () => {
  const s = mall({ party: true }); const { sh, scene, crowd } = s; const gift = new THREE.Group(); gift.position.set(6, 0, -131); scene.add(gift); box(gift, 3.4, 2.2, 3.4, 0x2f7bd8, 0, 1.1, 0, .1); box(gift, .5, 2.25, 3.45, 0xffd23a, 0, 1.1, 0, .05); box(gift, 3.45, 2.25, .5, 0xffd23a, 0, 1.1, 0, .05);
  const w = whiskers(scene, 1.1, { paw: false, hat: true, crown: false }); const pl = sign('PARTY\nPLAN', 2.2, 2.4, '#ffffff', '#d6332f', { border: '#d6332f' }); pl.position.set(4.3, 1.2, -129.2); pl.rotation.set(-.2, .3, 0); scene.add(pl);
  return { ...sh, update(T) {
    w.g.position.set(6, 2.2, -131); w.g.rotation.y = -.3; w.idle(T); w.head.rotation.z = Math.sin(T * 3) * .1; crowd.forEach((p, i) => cheerPose(p, T + i * .3));
    const u = ease(seg(T, 57.35, 58.95)); look(sh.camera, lerp(3.5, 4, u), 4.6, lerp(-122, -124, u), 5.6, 3.6, -131, 0, T); sh.focus(4, 0, -131);
    return { popups: P(T, 57.4, 'MISTER WHISKERS', '#ffd23a', .13, true, .66).concat(P(T, 58.07, 'HE PLANNED IT!', '#3dd16b', .13, true)), punch: T > 58 ? 58.07 : 57.4 };
  } };
});
// 38 …a surprise birthday party for Lucy all day! – wide party
S(58.95, 60.66, () => {
  const s = mall({ party: true, ss: 50 }); const { sh, scene, crowd, balloons } = s; const m = mailman('grin'); scene.add(m.g); partyHat(m.head, 0xffd23a); const dg = dog(scene, { col: 0xc8955a }); const gp = grandpa('grin'); scene.add(gp.g); const pr = parrot(gp.hips, .6); pr.g.position.set(1.5, 2.9, 0); const c = lucy('love'); scene.add(c.g); frost(c); const cf = confettiSystem(scene, 60, V(0, 16, -128));
  return { ...sh, update(T) {
    const t = T - 58.95; crowd.forEach((p, i) => cheerPose(p, T + i * .3)); m.g.position.set(-7, 0, -124); m.g.rotation.y = .5; cheerPose(m, T); dg.g.position.set(-10, 0, -121); dg.g.rotation.y = .8; dg.idle(T); gp.g.position.set(8, 0, -124); gp.g.rotation.y = -.5; cheerPose(gp, T + 1); pr.flap(T); pr.talk(T);
    c.g.position.set(0, 0, -128); cheerPose(c, T); cf(t + .5);
    const a = lerp(-.5, .4, ease(seg(T, 58.95, 60.66))); look(sh.camera, Math.sin(a) * 24, 9, -128 + Math.cos(a) * 24, 0, 6, -132, 0, T); sh.focus(0, 0, -130);
    return { popups: P(T, 58.95, 'BIRTHDAY PARTY!', '#ff5fa2', .13, true, .66).concat(P(T, 59.61, 'FOR LUCY!', '#ffd23a', .13, true)), punch: T > 59.5 ? 59.61 : 58.95 };
  } };
});
// 39 The laser was just to get her here – Lucy hugs the cat, laser clicks off
S(60.66, 62.38, () => {
  const s = mall({ party: true }); const { sh, scene, crowd } = s; const c = lucy('love'); scene.add(c.g); frost(c); const w = whiskers(c.hips, .6, { hat: true, crown: false }); w.g.position.set(0, -.5, 1.4); const d = laserDot(scene); const bm = beam(scene);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, -128); c.g.rotation.y = .3; resetPose(c); c.armL.rotation.x = -1.2; c.armR.rotation.x = -1.2; c.armL.rotation.z = .5; c.armR.rotation.z = -.5; c.hips.rotation.y = Math.sin(T * 3) * .15; w.idle(T); w.paw.rotation.x = -1.4;
    const on = T < 61.3; d.visible = on; d.position.set(3, .06, -122); if (on) bm(WP(w.tip), d.position); else bm(V(0, -50, 0), V(0, -51, 0)); crowd.forEach((p, i) => cheerPose(p, T + i * .3));
    look(sh.camera, 4, 6.5, -118.5, .6, 4.2, -128, 0, T); sh.focus(0, 0, -128);
    return { popups: P(T, 60.79, 'JUST A TRICK!', '#ff2d55', .13, true, .9).concat(P(T, 61.57, 'CLICK!', '#ffffff', .13, true)), punch: T > 61.5 ? 61.57 : 60.79 };
  } };
});
// 40 question + end card
S(62.38, TOTAL, () => {
  const s = mall({ party: true }); const { sh, scene, crowd, balloons } = s; const c = lucy('grin'); scene.add(c.g); frost(c); const w = whiskers(c.hips, .6, { hat: true, crown: false, paw: false }); w.g.position.set(0, -.5, 1.4); const cf = confettiSystem(scene, 50, V(0, 16, -126));
  return { ...sh, update(T) {
    c.g.position.set(0, 0, -128); resetPose(c); c.armL.rotation.x = -1.2; c.armR.rotation.x = -1.2; c.armL.rotation.z = .5; c.armR.rotation.z = -.5; c.hips.position.y = 2 + Math.abs(Math.sin(T * 4)) * .3; w.idle(T); crowd.forEach((p, i) => cheerPose(p, T + i * .3)); cf((T - 62.38) % 2.5);
    const u = ease(seg(T, 62.38, 65)); look(sh.camera, lerp(2, 0, u), 6.5, lerp(-117.5, -115.5, u), 0, 4.4, -128, 0, T); sh.focus(0, 0, -128);
    const end = T > 65.15;
    return { popups: end ? [] : P(T, 62.38, 'OBEY', '#ffd23a', .13, true, .74).concat(P(T, 63.12, 'YOUR PET?', '#ff8fab', .13, true)), punch: T > 63 ? 63.12 : 62.38, endcard: end ? T - 65.15 : undefined };
  } };
});
