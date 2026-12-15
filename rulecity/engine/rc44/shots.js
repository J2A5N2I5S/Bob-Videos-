// =====================================================================
// RC44 – In a town where every pet shouts your secrets out loud at noon (shy Lena, parrot Kiwi knows she sleeps with teddy "Mister Fluffles"; at 11:59 Kiwi flies to school, bike chase through the market, fruit-stand jump, fire ladder, hot-air-balloon rope; Lena grabs the beak just in time – twist: Max's fat cat shouts that Max, the coolest boy in school, sleeps with a teddy too). Timed to rc44/words.json (voice atempo 1.15)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, dustSystem, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const pop = (T, t0, d = .35) => { const u = seg(T, t0, t0 + d); return u <= 0 ? 0.001 : u < .7 ? easeOut(u / .7) * 1.25 : lerp(1.25, 1, (u - .7) / .3); };

// ---------- characters ----------
function lena(f = 'calm') { const c = makeChar({ skin: SKINS.light, shirt: 0x9b6bd6, pants: 0x3b5bdb, hair: 'long', hairColor: 0xc0392b, face: f, shoes: 0xff8fab }); c.g.scale.setScalar(.78); return c; }
function max(f = 'happy') { const c = makeChar({ skin: SKINS.tan, shirt: 0x111111, pants: 0x3b5bdb, hair: 'cap', capColor: 0xe94b3c, face: f, shoes: 0xffffff }); c.g.scale.setScalar(.82); box(c.hips, 2.06, .5, 1.06, 0xffd23a, 0, 1.3, 0, .1); return c; }
function baker(f = 'shock') { const c = makeChar({ skin: SKINS.pale, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x6d4c41, hair: 'bald', face: f, mustache: true }); box(c.head, 1.3, 1.0, 1.3, 0xffffff, 0, 1.75, 0, .3); box(c.head, 1.5, .3, 1.5, 0xffffff, 0, 1.35, 0, .1); return c; }
function mayor(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x2b2b2b, tie: 0xe94b3c, pants: 0x2b2b2b, hair: 'bald', face: f, mustache: true }); const wig = new THREE.Group(); wig.position.y = 1.4; c.head.add(wig); for (let i = 0; i < 7; i++) box(wig, .55, .5, .55, 0xf2c26b, -.55 + (i % 4) * .37, (i > 3 ? .25 : 0), (i > 3 ? -.2 : .2), .22); box(wig, 1.45, .35, 1.45, 0xf2c26b, 0, -.05, 0, .15); c.wig = wig; return c; }
function granny(f = 'calm') { const c = makeChar({ skin: SKINS.pale, shirt: 0xcdb4db, pants: 0x6d4c41, dress: 0x4fc3ff, hair: 'bun', hairColor: 0xe8e8e8, face: f, shoes: 0x6d4c41 }); c.g.scale.setScalar(.8); return c; }
function kid(f = 'happy', i = 0) { const c = makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[i % COLS.length], pants: [0x23314d, 0x2b2b2b, 0x3b5bdb][i % 3], hair: ['spiky', 'curly', 'long', 'side', 'default', 'bun', 'cap'][i % 7], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], capColor: COLS[(i + 3) % COLS.length], face: f }); c.g.scale.setScalar(.74 + (i % 3) * .03); return c; }
function blush(c, k = 1) { c.head.children[0].material = k > .5 ? M(0xff6b6b) : M(SKINS.tan); }

// ---------- pets ----------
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
function teddy(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const c = 0xb5773a;
  box(g, 1.2, 1.3, .9, c, 0, .65, 0, .4); box(g, .7, .7, .1, 0xf3dcc0, 0, .6, .45, .3);
  box(g, 1.1, 1.0, .9, c, 0, 1.75, 0, .4); [-.45, .45].forEach(x => { box(g, .4, .4, .3, c, x, 2.3, 0, .15); box(g, .13, .13, .05, 0x111111, x * .5, 1.85, .46, .04); });
  box(g, .45, .32, .2, 0xf3dcc0, 0, 1.55, .45, .1); box(g, .18, .12, .05, 0x111111, 0, 1.62, .56, .03);
  [-.7, .7].forEach(x => box(g, .35, .8, .4, c, x, .9, .1, .15)); [-.35, .35].forEach(x => box(g, .45, .4, .6, c, x, .2, .25, .15));
  const bow = box(g, .6, .2, .2, 0xff2d55, 0, 1.25, .48, .06);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
function bubble(text, w = 7, h = 2.2) { const s = sign(text, w, h, '#ffffff', '#111111', { border: '#111111' }); const tl = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.1, 3), M(0xffffff)); tl.position.set(-w * .3, -h / 2 - .4, 0); tl.rotation.z = Math.PI; s.add(tl); return s; }
function face(o, cam) { o.lookAt(cam.position); }

// ---------- props ----------
function clockFace() {
  return canvasTex(256, 256, g => { g.fillStyle = '#fff8dc'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#3a2a1a'; g.stroke(); g.fillStyle = '#3a2a1a'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(String(i), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); } });
}
function clockTower(scene, x = 0, z = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 10, 30, 10, 0xc9a77a, 0, 15, 0, .2); box(g, 11, 1, 11, 0x8a6a4a, 0, 30.5, 0, .1);
  for (let i = 0; i < 6; i++) box(g, 10.2, .4, 10.2, 0xb08f64, 0, 4 + i * 4.5, 0, .05);
  const fc = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), new THREE.MeshStandardMaterial({ map: clockFace(), emissive: 0xfff2b0, emissiveIntensity: .35 })); fc.position.set(0, 24, 5.06); g.add(fc);
  const hourH = new THREE.Group(); hourH.position.set(0, 24, 5.2); g.add(hourH); box(hourH, .35, 2.0, .12, 0x1a1a1a, 0, .9, 0, .04);
  const minH = new THREE.Group(); minH.position.set(0, 24, 5.3); g.add(minH); box(minH, .25, 3.0, .12, 0x1a1a1a, 0, 1.4, 0, .04);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.5, 7, 4), M(0x2f7bd8, { flatShading: true })); roof.rotation.y = Math.PI / 4; roof.position.y = 34.5; roof.castShadow = true; g.add(roof);
  const bell = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.2, 16, 1, true), M(0xffd23a, { metalness: .6, roughness: .3, side: THREE.DoubleSide })); bell.position.set(0, 29, 5.6); g.add(bell);
  // minutes: 0..60 (59 = 11:59)
  g.userData.set = (hh, mm) => { minH.rotation.z = -mm / 60 * Math.PI * 2; hourH.rotation.z = -((hh % 12) + mm / 60) / 12 * Math.PI * 2; };
  return { g, bell };
}
function school(scene, x = 0, z = -8) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 34, 15, 14, 0xf2c230, 0, 7.5, 0, .2); box(g, 35, 1, 15, 0xffffff, 0, 15.3, 0, .1);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) if (!(r === 0 && (c === 2 || c === 3))) box(g, 3, 2.6, .3, M(0x9fd2ff, { roughness: .2 }), -13 + c * 5.2, 4.5 + r * 5.5, 7.05, .05);
  box(g, 5, 6, .3, 0x8a4b20, 0, 3, 7.05, .1);
  const sg = sign('SCHOOL', 12, 2.4, '#d6332f', '#ffffff'); sg.position.set(0, 12.5, 7.2); g.add(sg);
  const bellBox = box(g, 1.4, 1.4, .6, 0xd6332f, 8, 9.5, 7.3, .3); const bell = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .4, 20), M(0xffd23a, { metalness: .6, roughness: .3 })); bell.rotation.x = HALF; bell.position.set(8, 9.5, 7.7); g.add(bell);
  // fire ladder on the right side
  const lad = new THREE.Group(); lad.position.set(17.4, 0, 3); g.add(lad); [-.8, .8].forEach(a => box(lad, .25, 16, .25, 0xd6332f, 0, 8, a, .04)); for (let i = 0; i < 15; i++) box(lad, .2, .2, 1.6, 0xd6332f, 0, 1 + i * 1.05, 0, .04);
  return { g, bell, top: 15.8 };
}
function brickWall(scene, x, z, w = 30, h = 3.2) { const t = canvasTex(256, 64, c => { c.fillStyle = '#b5452f'; c.fillRect(0, 0, 256, 64); c.strokeStyle = '#e8d8c8'; c.lineWidth = 3; for (let r = 0; r < 4; r++) { c.beginPath(); c.moveTo(0, r * 16); c.lineTo(256, r * 16); c.stroke(); for (let k = 0; k < 8; k++) { const xx = k * 32 + (r % 2) * 16; c.beginPath(); c.moveTo(xx, r * 16); c.lineTo(xx, r * 16 + 16); c.stroke(); } } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(w / 8, 1); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.2), new THREE.MeshStandardMaterial({ map: t })); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; scene.add(m); box(scene, w + .4, .4, 1.5, 0xcfc4b5, x, h + .2, z, .05); return m; }
function balloon(parent) {
  const g = new THREE.Group(); parent.add(g);
  const tex = canvasTex(256, 128, (c) => { const cols = ['#ff4f7b', '#ffd23a', '#4fc3ff', '#7dff6a']; for (let i = 0; i < 16; i++) { c.fillStyle = cols[i % 4]; c.fillRect(i * 16, 0, 16, 128); } });
  const env = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 18), new THREE.MeshStandardMaterial({ map: tex, roughness: .6 })); env.scale.set(1, 1.18, 1); env.position.y = 9.5; env.castShadow = true; g.add(env);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.6, .9, 2.2, 16), M(0xff4f7b)); neck.position.y = 4.9; g.add(neck);
  box(g, 2.8, 1.8, 2.8, 0x9b6b43, 0, .9, 0, .15); box(g, 3.0, .3, 3.0, 0x6d4c41, 0, 1.85, 0, .08);
  [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].forEach(([x, z]) => { const r = box(g, .08, 3.6, .08, 0x5a3825, x * .9, 3.6, z * .9, .02); r.rotation.z = -x * .08; r.rotation.x = z * .08; });
  const fire = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.2, 10), new THREE.MeshBasicMaterial({ color: 0xffa020 })); fire.position.y = 4.2; fire.rotation.x = Math.PI; g.add(fire);
  const rope = box(g, .14, 10, .14, 0xc8a165, 1.2, -4.2, 1.2, .03);
  return { g, fire, rope };
}
function cloud(parent, x, y, z, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); const m = M(0xffffff, { flatShading: true, roughness: 1, emissive: 0xffffff, emissiveIntensity: .25 }); [[0, 0, 0, 3], [3, -.5, .5, 2.2], [-3, -.6, -.3, 2.3], [1.2, 1.6, 0, 2], [-1.5, 1.2, .5, 1.8]].forEach(([a, b, c, r]) => { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); k.position.set(a, b, c); g.add(k); }); return g; }
function stall(parent, x, z, col, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, 5.4, 2.2, 2.6, 0xa0522d, 0, 1.1, 0, .1);
  const stripes = canvasTex(128, 32, c => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#' + col.toString(16).padStart(6, '0'); c.fillRect(i * 16, 0, 16, 32); } });
  const aw = new THREE.Mesh(new THREE.BoxGeometry(6, .25, 3.4), new THREE.MeshStandardMaterial({ map: stripes })); aw.position.set(0, 5.4, .3); aw.rotation.x = .15; aw.castShadow = true; g.add(aw);
  [-2.6, 2.6].forEach(a => box(g, .2, 5.4, .2, 0x666666, a, 2.7, 1.3, .04));
  const fr = [0xff3b3b, 0xffa500, 0xffe135, 0x7cfc00, 0x8a2be2]; const fruits = [];
  for (let i = 0; i < 10; i++) fruits.push(box(g, .6, .6, .6, fr[(i * 3) % 5], -2 + (i % 5), 2.5 + Math.floor(i / 5) * .4, -.4 + Math.floor(i / 5) * .8, .15));
  return { g, fruits };
}
function bike(parent) {
  const g = new THREE.Group(); parent.add(g); const wh = [];
  [-1.5, 1.5].forEach(x => { const w = new THREE.Mesh(new THREE.TorusGeometry(1, .16, 8, 20), M(0x1a1a1a)); w.position.set(x, 1, 0); w.castShadow = true; g.add(w); const sp = box(g, 1.8, .1, .1, 0xcccccc, x, 1, 0, .02); wh.push(w, sp); });
  const f1 = box(g, 3.2, .25, .25, 0xff2d55, 0, 2.1, 0, .06); const f2 = box(g, .25, 1.4, .25, 0xff2d55, -.6, 1.5, 0, .06); f2.rotation.z = .4; const f3 = box(g, .25, 1.5, .25, 0xff2d55, 1.3, 1.6, 0, .06); f3.rotation.z = -.3;
  box(g, 1, .25, .6, 0x222222, -.7, 2.4, 0, .08); box(g, .2, .2, 1.8, 0x222222, 1.5, 2.6, 0, .05); box(g, 1.2, .8, 1.2, 0xffd23a, 2.0, 2.3, 0, .12);
  g.userData.spin = (T) => wh.forEach((w, i) => { if (i % 2) w.rotation.z = -T * 12; });
  return g;
}
function ride(c) { resetPose(c); c.legL.rotation.x = -1.3; c.legR.rotation.x = -1.0; c.armL.rotation.x = -1.3; c.armR.rotation.x = -1.3; c.hips.rotation.x = .35; }
function pedal(c, T) { c.legL.rotation.x = -1.2 + Math.sin(T * 14) * .5; c.legR.rotation.x = -1.2 - Math.sin(T * 14) * .5; }

// ---------- sets ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [90, 320], shadowSize: o.shadow ?? 45, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, 0x6fbf5a, 1400); patch(scene, 0, 0, 1400, 14, 0x5a606b); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  patch(scene, 0, -10, 1400, 6, 0xd8d2c4, .03); patch(scene, 0, 10, 1400, 6, 0xd8d2c4, .03);
  for (let i = 0; i < 26; i++) { const x = -160 + i * 12.5; if (o.gap && Math.abs(x) < o.gap) continue; building(scene, x, -20, 11.5, 10 + ((i * 7 + (o.seed ?? 0)) % 13), 10, COLS[(i + (o.seed ?? 0)) % COLS.length]); if (o.both) building(scene, x + 6, 40, 11.5, 9 + ((i * 5) % 10), 10, COLS[(i + 3) % COLS.length]); }
  for (let x = -150; x < 150; x += 20) { tree(scene, x + 5, -12.5, 0x3fae6a, .8); lamp(scene, x + 15, -11); }
  return { sh, scene };
}
function schoolSet(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [90, 320], shadowSize: 50, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, 0x6fbf5a, 1400); patch(scene, 0, 8, 60, 30, 0xd8d2c4, .02); const sc = school(scene, 0, -8);
  for (let i = 0; i < 6; i++) building(scene, -70 + i * 26, -40, 14, 14 + (i * 5) % 9, 10, COLS[(i + 2) % COLS.length]);
  tree(scene, -22, 2, 0x3fae6a, .9); tree(scene, -32, 6, 0x3fae6a, .9);
  return { sh, scene, sc };
}
function bedroom(o = {}) {
  const sh = makeShell({ sky: 0xfff0e0, fog: null, shadowSize: 20, sun: 1.6, hemi: 1.4 }); const { scene } = sh;
  room(scene, 24, 20, 12, 0xffd6e8, M(0xc8955a, { roughness: .8 }));
  const bedG = new THREE.Group(); bedG.position.set(-4, 0, -4); scene.add(bedG); box(bedG, 5, 1.4, 8, 0xffffff, 0, .7, 0, .1); box(bedG, 4.8, .6, 7.6, 0xffffff, 0, 1.6, 0, .2); box(bedG, 4.9, .5, 4.6, 0x9b6bd6, 0, 1.95, 1.4, .2); box(bedG, 5, 3.6, .5, 0xff8fab, 0, 1.8, -4, .15); box(bedG, 2.8, .7, 1.4, 0xffffff, 0, 2.2, -2.8, .3);
  const win = box(scene, 6, 5, .3, M(0x9fd6f7, { emissive: 0x9fd6f7, emissiveIntensity: .5 }), 5, 6.5, -9.8, .05); box(scene, 6.6, .4, .5, 0xffffff, 5, 3.9, -9.6, .05); box(scene, .3, 5, .4, 0xffffff, 5, 6.5, -9.7, .03);
  const perch = new THREE.Group(); perch.position.set(6, 0, -6); scene.add(perch); box(perch, .3, 6, .3, 0x8a5a35, 0, 3, 0, .05); box(perch, 2.4, .3, .3, 0x8a5a35, 0, 6, 0, .05);
  const pic = sign('LENA', 3.6, 1.4, '#ff8fab', '#ffffff'); pic.position.set(-4, 7.5, -9.8); scene.add(pic);
  return { sh, scene, bedG, perch };
}
function skySet(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x8fd0ff, fog: [120, 420], shadowSize: 30 }); const { scene } = sh;
  const low = new THREE.Group(); low.position.y = -60; scene.add(low); ground(low, 0x6fbf5a, 1400);
  for (let i = 0; i < 40; i++) building(low, -200 + (i % 10) * 40, -120 + Math.floor(i / 10) * 60, 16, 14 + (i * 7) % 20, 16, COLS[i % COLS.length]);
  const r = rng(4); const cl = []; for (let i = 0; i < 16; i++) cl.push(cloud(scene, (r() - .5) * 120, -10 + r() * 30, -20 - r() * 70, 1 + r() * 1.5));
  return { sh, scene, cl };
}
function marketSet(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 320], shadowSize: 45 }); const { scene } = sh;
  ground(scene, 0xd8d2c4, 1400); patch(scene, 0, 0, 1400, 10, 0xc9bfae, .02);
  const st = []; for (let i = 0; i < 14; i++) st.push(stall(scene, -60 + i * 9, -9, COLS[i % COLS.length]));
  for (let i = 0; i < 18; i++) building(scene, -120 + i * 13, -24, 12, 10 + (i * 7) % 10, 9, COLS[(i + 2) % COLS.length]);
  return { sh, scene, st };
}
function crowd(scene, n, x0, dx, z, ry, f = 'happy', seed = 0, dz = 1.6) { const a = []; for (let i = 0; i < n; i++) { const c = kid(f, i + seed); c.g.position.set(x0 + i * dx, 0, z + (i % 2) * dz); c.g.rotation.y = ry; scene.add(c.g); a.push(c); } return a; }

// ======================= SHOTS =======================
export const TOTAL = 65.5;

// 1 HOOK – flash-forward: Kiwi swoops at the camera over the schoolyard, beak wide open, kids scream
S(0, 1.25, () => {
  const { sh, scene, sc } = schoolSet(); const k = parrot(scene, 1.6); const cr = crowd(scene, 6, -9, 3.6, 4, 0, 'shock', 1);
  return { ...sh, update(T) {
    k.flap(T); k.talk(T, 1.4); const u = seg(T, 0, 1.25); k.g.position.set(lerp(-3, 1, u), lerp(12, 8, u), lerp(-2, 14, u)); k.g.rotation.set(.3, 0, Math.sin(T * 6) * .2);
    cr.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.head.rotation.x = -.4; });
    look(sh.camera, 1, 6, 26, lerp(-1, 1, u), lerp(9, 7, u), 0, shake(T, 0, .5, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'THIS PARROT...', '#3dd16b', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .6 };
  } };
});
// 2 …is about to ruin a girl's whole life – Lena, horrified close-up, hands on cheeks
S(1.25, 2.95, () => {
  const { sh, scene, sc } = schoolSet(); const l = lena('shock'); l.g.position.set(0, 0, 6); scene.add(l.g);
  return { ...sh, update(T) {
    idlePose(l, T); l.armL.rotation.z = -2.5; l.armR.rotation.z = 2.5; l.g.position.x = Math.sin(T * 40) * .05;
    const k = ease(seg(T, 1.25, 2.95)); look(sh.camera, lerp(-2, 1, k), 4.6, lerp(15, 12, k), 0, 4.4, 6, shake(T, 1.6, .15, .3), T); sh.focus(0, 0, 6);
    return { popups: P(T, 1.25, 'RUINS HER LIFE?!', '#ff2d55', .13, true), punch: 1.27, vignette: .35 };
  } };
});
// 3 In a town where… – aerial over the town and its clock tower
S(2.95, 4.05, () => {
  const { sh, scene } = town({ seed: 3, both: true, gap: 8 }); const ct = clockTower(scene, 0, -22); ct.g.userData.set(11, 55);
  return { ...sh, update(T) {
    const k = ease(seg(T, 2.95, 4.05)); look(sh.camera, lerp(-30, -12, k), lerp(46, 34, k), lerp(50, 40, k), 0, 18, -18, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 2.98, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 3.0 };
  } };
});
// 4 …every pet shouts your secrets out loud at noon – a line of pets on the sidewalk: dog, cat, parrot, all mouths open
S(4.05, 6.35, () => {
  const { sh, scene } = town({ seed: 5 }); const d = dog(scene, { s: .9 }); d.g.position.set(-3.6, 0, 6); d.g.rotation.y = .3; const c = cat(scene, { col: 0xf2f2f2, s: 1.1 }); c.g.position.set(0, 0, 6.5); const p = parrot(scene, 1.1); p.g.position.set(3.6, 3.8, 6.5); const perch = box(scene, .3, 3, .3, 0x8a5a35, 3.6, 1.5, 6.3, .05); box(scene, 2, .25, .3, 0x8a5a35, 3.6, 2.9, 6.3, .05);
  const b1 = bubble('!!!', 3.2, 1.8); scene.add(b1); const b2 = bubble('SECRET!', 5, 1.8); scene.add(b2);
  return { ...sh, update(T) {
    d.idle(T); d.bark(T); c.talk(T); p.fold(); p.talk(T); p.g.position.y = 3.8 + Math.abs(Math.sin(T * 8)) * .2;
    b1.position.set(-3.6, 7.5, 8); b1.scale.setScalar(pop(T, 4.3, .3)); b2.position.set(2.5, 8.6, 7); b2.scale.setScalar(pop(T, 4.8, .3)); face(b1, sh.camera); face(b2, sh.camera);
    const k = ease(seg(T, 4.05, 6.35)); look(sh.camera, lerp(-3, 3, k), 5, lerp(25, 23, k), 0, 4, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 4.07, 'PETS SHOUT SECRETS!', '#ffd23a', .13, true, 1.5).concat(P(T, 5.6, 'AT NOON!', '#ff2d55', .13, true)), punch: T > 5.58 ? 5.6 : 4.09 };
  } };
});
// 5 At twelve o'clock… – the clock tower hands snap to 12, the bell swings
S(6.35, 8.45, () => {
  const { sh, scene } = town({ seed: 3, gap: 8 }); const ct = clockTower(scene, 0, -22);
  return { ...sh, update(T) {
    const m = T < 6.6 ? 59.5 : 60; ct.g.userData.set(T < 6.6 ? 11 : 12, m % 60); ct.bell.rotation.z = T > 6.6 ? Math.sin(T * 9) * .5 : 0;
    const k = ease(seg(T, 6.35, 8.45)); look(sh.camera, lerp(4, -3, k), lerp(16, 22, k), lerp(14, 8, k), 0, 25, -17, shake(T, 6.6, .35, .5), T); sh.focus(0, 20, -17);
    return { popups: P(T, 6.5, "12 O'CLOCK!", '#ffffff', .13, true), punch: 6.6, flash: T > 6.6 && T < 6.7 ? .4 : 0 };
  } };
});
// 6 …the baker's dog barks: "He drops the bread on the floor!" – baker freezes with a dropped baguette
S(8.45, 10.05, () => {
  const { sh, scene } = town({ seed: 8 }); const shop = sign('BAKERY', 9, 2, '#e2725b'); shop.position.set(0, 8.5, -14.6); scene.add(shop);
  const b = baker('shock'); b.g.position.set(-2.5, 0, 3); b.g.rotation.y = .4; scene.add(b.g); const d = dog(scene, { s: .8, col: 0xf2f2f2, ear: 0x8a5a35 }); d.g.position.set(4, 0, 4); d.g.rotation.y = -.7;
  const bread = box(scene, 3, .7, .7, 0xd99a50, 0, 0, 0, .3); const bb = bubble('HE DROPS THE BREAD!', 8, 2); scene.add(bb);
  return { ...sh, update(T) {
    idlePose(b, T); b.armL.rotation.z = -2.2; b.armR.rotation.z = 2.2; d.idle(T); d.bark(T);
    const u = easeIn(seg(T, 8.6, 9.2)); bread.position.set(-1, lerp(3.6, .4, u), 4.6); bread.rotation.set(0, .3, u * 1.4);
    bb.position.set(2.5, 7.6, 5); bb.scale.setScalar(pop(T, 8.5, .3)); face(bb, sh.camera);
    const k = ease(seg(T, 8.45, 10.05)); look(sh.camera, lerp(3, 0, k), 4.5, lerp(19, 16, k), .5, 4, 3, shake(T, 9.2, .2, .3), T); sh.focus(0, 0, 3);
    return { popups: P(T, 8.5, 'WOOF!', '#ffffff', .13, true), punch: 9.2 };
  } };
});
// 7 The mayor's goldfish bubbles: "He wears a wig!" – the wig pops off the mayor's head
S(10.05, 12.7, () => {
  const { sh, scene } = town({ seed: 10 }); const pod = box(scene, 8, 2.4, 3, 0x2b2b2b, 0, 1.2, 1, .1); const sg = sign('MAYOR', 6, 1.4, '#ffd23a', '#2b2b2b'); sg.position.set(0, 1.4, 2.6); scene.add(sg);
  const m = mayor('grin'); m.g.position.set(-1.5, 2.4, .5); scene.add(m.g); const fb = fishBowl(scene); fb.g.position.set(3, 2.4, 1.2); const bb = bubble('HE WEARS A WIG!', 7, 2); scene.add(bb);
  return { ...sh, update(T) {
    idlePose(m, T); fb.anim(T); m.armR.rotation.z = 1.2 + Math.sin(T * 5) * .2;
    const off = T > 12.17; const u = seg(T, 12.17, 12.7); m.wig.position.set(0, 1.4 + u * 4, u * 1.5); m.wig.rotation.set(u * 5, 0, u * 3); if (off) { m.setFace('shock'); m.armL.rotation.x = -2.8; }
    bb.position.set(4.5, 8.8, 2); bb.scale.setScalar(pop(T, 11.5, .3)); face(bb, sh.camera);
    const k = ease(seg(T, 10.05, 12.7)); look(sh.camera, lerp(6, 1, k), 6, lerp(18, 16, k), 1, 6, 1, shake(T, 12.17, .2, .3), T); sh.focus(0, 0, 1);
    return { popups: P(T, 10.1, "THE MAYOR'S GOLDFISH", '#ff8c1a', .13, true, 1.45).concat(P(T, 12.17, 'A WIG!', '#f2c26b', .13, true)), punch: T > 12.15 ? 12.17 : 10.12 };
  } };
});
// 8 And Grandma's cat screams: "She cheats at bingo!" – grandma at the bingo table hides extra cards
S(12.7, 15.7, () => {
  const sh = makeShell({ sky: 0xfff0e0, fog: null, shadowSize: 20, sun: 1.6, hemi: 1.4 }); const { scene } = sh; room(scene, 30, 24, 12, 0xbde0fe, M(0xc8955a));
  const ban = sign('BINGO NIGHT', 10, 2, '#9b6bd6'); ban.position.set(0, 8.5, -11.8); scene.add(ban); const tb = box(scene, 12, 2.6, 4, 0xffffff, 0, 1.3, 0, .1);
  const g = granny('grin'); g.g.position.set(0, 0, -3); scene.add(g.g); const cards = []; for (let i = 0; i < 6; i++) { const cd = new THREE.Group(); box(cd, 1.6, 1.2, .08, 0xffffff, 0, 0, 0, .03); box(cd, 1.4, .25, .1, 0xe94b3c, 0, .4, 0, .02); cd.position.set(-2.5 + (i % 3) * 2.2, 2.75, -1 + Math.floor(i / 3) * .3); scene.add(cd); cards.push(cd); }
  const c = cat(scene, { col: 0xbdbdbd, s: .9 }); c.g.position.set(4.5, 2.6, .4); c.g.rotation.y = -.5; const pl = [0, 1, 2].map(i => { const k = kid('shock', i + 3); k.g.position.set(-6 + i * 1.5 + (i == 2 ? 10 : 0), 0, 4.5); k.g.rotation.y = Math.PI; scene.add(k.g); return k; });
  const bb = bubble('SHE CHEATS AT BINGO!', 8.5, 2); scene.add(bb);
  return { ...sh, update(T) {
    idlePose(g, T); c.idle(T); if (T > 14.0) { c.talk(T); g.setFace('shock'); g.armL.rotation.x = -1.4; g.armR.rotation.x = -1.4; } else { g.armL.rotation.x = -.9; g.armR.rotation.x = -.9; }
    cards.forEach((cd, i) => { cd.position.y = 3.3 + (T > 14.2 ? seg(T, 14.2, 14.6) * (.8 + i * .25) : 0); face(cd, sh.camera); });
    pl.forEach((k, i) => idlePose(k, T + i));
    bb.position.set(3, 7.6, 1); bb.scale.setScalar(pop(T, 14.1, .3)); face(bb, sh.camera);
    const k = ease(seg(T, 12.7, 15.7)); look(sh.camera, lerp(-4, 2, k), 5.5, lerp(10, 9, k), 1, 4, -1, shake(T, 14.15, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 12.75, "GRANDMA'S CAT...", '#ffffff', .13, true, 1.4).concat(P(T, 14.15, 'BUSTED!', '#ff2d55', .13, true)), punch: T > 14.13 ? 14.15 : 12.77 };
  } };
});
// 9 Shy Lena has one big secret – Lena hides behind her hair at her front door, parrot on shoulder
S(15.7, 17.8, () => {
  const { sh, scene } = town({ seed: 12 }); const l = lena('calm'); l.g.position.set(0, 0, 4); scene.add(l.g); const k = parrot(l.g, .8); k.g.position.set(1.9, 5.6, 0);
  return { ...sh, update(T) {
    idlePose(l, T); l.head.rotation.x = .25; l.armL.rotation.x = -.5; l.armR.rotation.x = -.5; l.armL.rotation.z = .4; l.armR.rotation.z = -.4; k.fold(); k.head.rotation.y = Math.sin(T * 3) * .5;
    const k2 = ease(seg(T, 15.7, 17.8)); look(sh.camera, lerp(-5, -1.5, k2), lerp(5, 3.8, k2), lerp(15, 11, k2), 0, 3.4, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 15.75, 'SHY LENA', '#9b6bd6', .13, true, .85).concat(P(T, 16.6, 'ONE BIG SECRET...', '#ffffff', .13, true)), punch: T > 16.58 ? 16.6 : 15.77 };
  } };
});
// 10 She still sleeps with a teddy bear called Mister Fluffles – bedroom, Lena hugs the teddy in bed
S(17.8, 20.5, () => {
  const { sh, scene, bedG } = bedroom(); const l = lena('love'); scene.add(l.g); const td = teddy(scene, 1.3); const zz = [0, 1, 2].map(i => { const s = sign('Z', .9, .9, '#9b6bd6', '#ffffff'); scene.add(s); return s; });
  return { ...sh, update(T) {
    resetPose(l); l.g.rotation.set(-HALF, 0, 0); l.g.position.set(-4, 2.5, -1.2); l.armL.rotation.x = -1.3; l.armR.rotation.x = -1.3; l.armL.rotation.z = .6; l.armR.rotation.z = -.6;
    td.position.set(-4, 3.1, .5); td.rotation.set(-HALF + .3, 0, 0); td.scale.setScalar(1.3 * (T > 19.4 ? pop(T, 19.4, .3) : 1));
    zz.forEach((z, i) => { const a = (T * .6 + i / 3) % 1; z.position.set(-3 + a * 2, 4 + a * 4, -2); z.scale.setScalar(.5 + a); face(z, sh.camera); });
    const k = ease(seg(T, 17.8, 20.5)); look(sh.camera, lerp(4, 1, k), lerp(9, 7, k), lerp(9, 6, k), -4, 2.6, -.5, 0, T); sh.focus(-4, 0, 0);
    return { popups: P(T, 18.2, 'STILL SLEEPS WITH...', '#ffffff', .13, true, 1.2).concat(P(T, 19.4, 'MISTER FLUFFLES!', '#ff8fab', .13, true)), punch: T > 19.38 ? 19.4 : 18.22 };
  } };
});
// 11 And her parrot Kiwi knows it! – Kiwi on the perch, slowly turns its head, sly look
S(20.5, 22.3, () => {
  const { sh, scene, perch } = bedroom(); const k = parrot(scene, 1.4); k.g.position.set(6, 7.7, -6); const td = teddy(scene, 1.1); td.position.set(-4, 2.2, -2);
  return { ...sh, update(T) {
    k.fold(); k.head.rotation.y = lerp(-.9, .5, ease(seg(T, 20.6, 21.3))); k.g.rotation.y = -.4; if (T > 21.5) k.talk(T, .5);
    const kk = ease(seg(T, 20.5, 22.3)); look(sh.camera, lerp(2, 3.5, kk), 8, lerp(4, 2, kk), 6, 8, -6, shake(T, 21.2, .1, .3), T); sh.focus(4, 4, -5);
    return { popups: P(T, 21.18, 'KIWI KNOWS!', '#3dd16b', .13, true), punch: 21.2, vignette: .4 };
  } };
});
// 12 CTA 1 – Comment "TEDDY": Lena points at the viewer, holding Mister Fluffles
S(22.3, 24.6, () => {
  const { sh, scene } = bedroom(); const l = lena('happy'); l.g.position.set(1, 0, 1); scene.add(l.g); const td = teddy(l.armL, .7); td.position.set(0, -2.5, .6); td.rotation.y = Math.PI * .1;
  const k = parrot(scene, 1.2); k.g.position.set(6, 7.2, -6);
  return { ...sh, update(T) {
    idlePose(l, T); l.armR.rotation.x = -1.5; l.armL.rotation.x = -.9; k.fold(); k.head.rotation.y = Math.sin(T * 3) * .4;
    const kk = ease(seg(T, 22.3, 24.6)); look(sh.camera, lerp(1.5, .5, kk), 3.2, lerp(12, 11, kk), 1, 3.4, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 22.33, text: 'COMMENT "TEDDY"', sub: 'got a secret too?' }, punch: 22.33 };
  } };
});
// 13 It's 11:59 – extreme close-up of the clock tower, minute hand ticks
S(24.6, 26.0, () => {
  const { sh, scene } = town({ seed: 3, gap: 8 }); const ct = clockTower(scene, 0, -22);
  return { ...sh, update(T) {
    ct.g.userData.set(11, T < 25.1 ? 58 : 59);
    const k = ease(seg(T, 24.6, 26.0)); look(sh.camera, lerp(-2, 0, k), 24, lerp(-6, -9, k), 0, 24, -17, shake(T, 25.1, .2, .3), T); sh.focus(0, 20, -17);
    return { popups: P(T, 24.7, '11:59!', '#ff2d55', .13, true), punch: 25.1, vignette: .4 };
  } };
});
// 14 Kiwi flies out of the window, straight to the school! – Kiwi bursts out, Lena reaches after him
S(26.0, 28.55, () => {
  const { sh, scene } = bedroom(); const l = lena('shock'); l.g.position.set(-1, 0, -4); l.g.rotation.y = Math.PI * .8; scene.add(l.g); const k = parrot(scene, 1.5);
  return { ...sh, update(T) {
    idlePose(l, T); l.armR.rotation.x = -2.9; l.armL.rotation.x = -2.4; k.flap(T); const u = seg(T, 26.0, 27.8); k.g.position.set(lerp(1, 5, u), lerp(8, 6.8, u), lerp(-2, -9.6, u)); k.g.rotation.y = Math.PI * .9; k.g.visible = u < 1;
    const kk = ease(seg(T, 26.0, 28.55)); look(sh.camera, lerp(-3, -2, kk), 6, lerp(8, 6, kk), 3, 6, -8, 0, T); sh.focus(2, 0, -4);
    return { popups: P(T, 26.02, 'KIWI ESCAPES!', '#3dd16b', .13, true, 1.6).concat(P(T, 28.0, 'TO THE SCHOOL!', '#ffd23a', .13, true)), punch: T > 27.98 ? 28.0 : 26.04, speed: .3 };
  } };
});
// 15 Lena jumps on her bike, races through the market – side tracking shot along the stalls
S(28.55, 30.8, () => {
  const { sh, scene } = marketSet(); const bk = bike(scene); const l = lena('determined'); bk.add(l.g); l.g.position.set(-.6, .6, 0); l.g.scale.setScalar(.72 / .78 * .78); const k = parrot(scene, .9);
  const shop = crowd(scene, 6, -20, 9, -5.5, 0, 'shock', 2, 0);
  return { ...sh, update(T) {
    const x = -20 + (T - 28.55) * 14; bk.position.set(x, 0, 1); bk.userData.spin(T); ride(l); pedal(l, T); k.flap(T); k.g.position.set(x + 14, 9 + Math.sin(T * 4), -2); k.g.rotation.y = HALF;
    shop.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -2.4; });
    look(sh.camera, x - 1, 4.5, 15, x + 1.5, 3.5, 0, .05, T); sh.focus(x, 0, 0);
    return { popups: P(T, 28.6, "LENA'S BIKE!", '#9b6bd6', .13, true, 1.2).concat(P(T, 29.8, 'THROUGH THE MARKET!', '#ffffff', .13, true)), punch: T > 29.78 ? 29.8 : 28.62, speed: .5 };
  } };
});
// 16 …flies over a fruit stand – bike jumps over a stall, fruit explodes in the air
S(30.8, 32.1, () => {
  const { sh, scene } = marketSet(); const fs = stall(scene, 0, 1, 0xff4f7b, HALF); const bk = bike(scene); const l = lena('shock'); bk.add(l.g); l.g.position.set(-.6, .6, 0);
  const fr = []; const fc = [0xff3b3b, 0xffa500, 0xffe135, 0x7cfc00, 0x8a2be2]; for (let i = 0; i < 18; i++) fr.push(box(scene, .6, .6, .6, fc[i % 5], 0, 0, 0, .15));
  return { ...sh, update(T) {
    const u = seg(T, 30.8, 32.1); const x = lerp(-12, 12, u); const y = Math.max(0, Math.sin(seg(T, 31.0, 31.9) * Math.PI) * 6); bk.position.set(x, y, 1); bk.rotation.z = (y > 0 ? (.5 - seg(T, 31.0, 31.9)) * .7 : 0); bk.userData.spin(T); ride(l); if (y > 0) { l.armL.rotation.x = -2.8; l.setFace('shock'); } else pedal(l, T);
    fs.fruits.forEach(f => f.visible = T < 31.4); fr.forEach((f, i) => { const t = T - 31.4; f.visible = t > 0; const a = i * 2.4; f.position.set(Math.cos(a) * (2 + i % 4) * t * 2, 3 + (6 + i % 5) * t - 9 * t * t, 1 + Math.sin(a) * 3 * t); f.rotation.set(t * 8, t * 6, 0); });
    look(sh.camera, lerp(-6, 4, u), 4.5, 17, x * .6, 4, 1, shake(T, 31.4, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 30.85, 'OVER THE FRUIT!', '#ffa500', .13, true), punch: 31.4, speed: .4 };
  } };
});
// 17 …and climbs the fire ladder to the roof – low angle up the school wall
S(32.1, 33.85, () => {
  const { sh, scene, sc } = schoolSet(); const l = lena('determined'); scene.add(l.g); const bk = bike(scene); bk.position.set(21, 0, -2); bk.rotation.z = HALF * .9;
  return { ...sh, update(T) {
    const u = seg(T, 32.1, 33.85); resetPose(l); const s = Math.sin(T * 12); l.armL.rotation.x = -2.8 + s * .4; l.armR.rotation.x = -2.8 - s * .4; l.legL.rotation.x = -.6 + s * .5; l.legR.rotation.x = -.6 - s * .5; l.g.position.set(18.3, lerp(1, 9, u), -5); l.g.rotation.y = -HALF;
    look(sh.camera, 26, 2, 6, 18, lerp(6, 12, u), -5, 0, T); sh.focus(18, 6, -5);
    return { popups: P(T, 32.5, 'FIRE LADDER!', '#d6332f', .13, true), punch: 32.52 };
  } };
});
// 18 Kiwi flaps onto a hot air bal– balloon! – on the school roof a balloon lifts off, Kiwi lands on the basket
S(33.85, 36.55, () => {
  const { sh, scene, sc } = schoolSet(); const bl = balloon(scene); const k = parrot(scene, 1); const l = lena('shock'); scene.add(l.g);
  return { ...sh, update(T) {
    const lift = easeIn(seg(T, 35.4, 36.55)) * 5; bl.g.position.set(4, sc.top + lift, -8); bl.fire.scale.setScalar(1 + Math.sin(T * 30) * .2); bl.rope.visible = T > 35.4;
    const u = seg(T, 33.9, 34.8); if (u < 1) { k.flap(T); k.g.position.set(lerp(-14, 4, u), lerp(24, sc.top + 2.6, u), -8 + 1.2); } else { k.fold(); k.talk(T, .4); k.g.position.set(4, sc.top + 2.6 + lift, -8 + 1.3); }
    idlePose(l, T); l.g.position.set(14, sc.top, -4); l.g.rotation.y = -1.2; l.armR.rotation.x = -2.6;
    const kk = ease(seg(T, 33.85, 36.55)); look(sh.camera, lerp(16, 10, kk), lerp(22, 24, kk), lerp(14, 16, kk), 6, sc.top + 4 + lift * .6, -7, 0, T); sh.focus(6, sc.top, -7);
    return { popups: P(T, 34.0, 'KIWI FLAPS ONTO...', '#3dd16b', .13, true, 1.6).concat(P(T, 35.7, 'A HOT AIR BALLOON!', '#ff4f7b', .13, true)), punch: T > 35.68 ? 35.7 : 34.02 };
  } };
});
// 19 Lena grabs the rope and rises up after him – she leaps and catches the dangling rope, roof drops away
S(36.55, 38.85, () => {
  const { sh, scene, sc } = schoolSet(); const bl = balloon(scene); const l = lena('determined'); scene.add(l.g); const k = parrot(bl.g, 1); k.g.position.set(0, 2.6, 1.3);
  return { ...sh, update(T) {
    const rise = 5 + easeIn(seg(T, 36.8, 38.85)) * 14; bl.g.position.set(4, sc.top + rise, -8); bl.fire.scale.setScalar(1 + Math.sin(T * 30) * .2); k.fold(); k.talk(T, .3);
    const j = seg(T, 36.55, 36.9); resetPose(l); l.armL.rotation.x = -3; l.armR.rotation.x = -3; if (j < 1) { l.g.position.set(lerp(9, 5.2, j), sc.top + Math.sin(j * Math.PI) * 2, -6.8); } else { l.g.position.set(5.2, Math.max(sc.top, sc.top + rise - 14), -6.8); l.legL.rotation.x = Math.sin(T * 6) * .4; l.legR.rotation.x = -Math.sin(T * 6) * .4; }
    const cy = sc.top + Math.max(0, rise - 14) / 2 + rise / 2; look(sh.camera, 18, cy + 2, 22, 4, cy, -7, .04, T); sh.focus(4, cy, -7);
    return { popups: P(T, 36.9, 'GRABS THE ROPE!', '#ffffff', .13, true), punch: 36.92, speed: .3 };
  } };
});
// 20 CTA 2 – Follow now: Lena dangling high over the town, clouds rushing past
S(38.85, 41.4, () => {
  const { sh, scene, cl } = skySet(); const bl = balloon(scene); bl.g.position.set(0, 6, 0); const l = lena('determined'); scene.add(l.g); const k = parrot(bl.g, 1); k.g.position.set(0, 2.6, 1.3);
  return { ...sh, update(T) {
    bl.fire.scale.setScalar(1 + Math.sin(T * 30) * .2); k.fold(); resetPose(l); l.armL.rotation.x = -3; l.armR.rotation.x = -3; l.g.position.set(1.2, 6 - 11.6, 1.2); l.legL.rotation.x = Math.sin(T * 5) * .4; l.legR.rotation.x = -Math.sin(T * 5) * .4; l.g.rotation.y = Math.sin(T) * .3;
    cl.forEach((c, i) => { c.position.y = ((-10 + i * 2.1 + (T - 38.85) * 6) % 40) - 10; });
    const kk = ease(seg(T, 38.85, 41.4)); look(sh.camera, lerp(4, -3, kk), -1, 18, 0, 0, 0, .03, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'follow', t0: 38.9, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 38.9 };
  } };
});
// 21 The bell rings – the school bell shakes, sound rings
S(41.4, 42.35, () => {
  const { sh, scene, sc } = schoolSet(); const rings = [0, 1, 2].map(i => { const r = new THREE.Mesh(new THREE.TorusGeometry(1.5, .08, 6, 30), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(r); return r; });
  return { ...sh, update(T) {
    sc.bell.position.x = 8 + Math.sin(T * 60) * .1; rings.forEach((r, i) => { const a = ((T - 41.45) * 2 + i / 3) % 1; r.visible = T > 41.45; r.position.set(8, 9.5, -.3); r.scale.setScalar(1 + a * 3); r.material.opacity = 1 - a; });
    look(sh.camera, 4, 8, 14, 8, 9.5, -1, shake(T, 41.5, .15, .8), T); sh.focus(8, 9, -2);
    return { popups: P(T, 41.5, 'RIIING!', '#ffd23a', .13, true), punch: 41.5 };
  } };
});
// 22 Twelve o'clock. – clock tower hands snap to twelve, red flash
S(42.35, 43.25, () => {
  const { sh, scene } = town({ seed: 3, gap: 8 }); const ct = clockTower(scene, 0, -22);
  return { ...sh, update(T) {
    ct.g.userData.set(T < 42.5 ? 11 : 12, T < 42.5 ? 59.5 : 0); ct.bell.rotation.z = Math.sin(T * 9) * .5;
    look(sh.camera, 0, 24, lerp(-4, -8, seg(T, 42.35, 43.25)), 0, 24, -17, shake(T, 42.5, .3, .4), T); sh.focus(0, 20, -17);
    return { popups: P(T, 42.4, '12:00!', '#ff2d55', .13, true), punch: 42.5, flash: T > 42.5 && T < 42.6 ? .35 : 0, flashColor: '255,80,80' };
  } };
});
// 23 The whole school looks up – schoolyard full of kids, all heads tilt to the sky
S(43.25, 44.65, () => {
  const { sh, scene, sc } = schoolSet(); const cr = []; for (let i = 0; i < 18; i++) { const c = kid('shock', i); c.g.position.set(-15 + (i % 9) * 3.6, 0, 2 + Math.floor(i / 9) * 4); c.g.rotation.y = (i % 3 - 1) * .3; scene.add(c.g); cr.push(c); }
  return { ...sh, update(T) {
    cr.forEach((c, i) => { idlePose(c, T + i); c.head.rotation.x = -seg(T, 43.3 + i * .02, 43.7 + i * .02) * .6; if (i % 3 === 0) c.armR.rotation.x = -2.8; });
    const k = ease(seg(T, 43.25, 44.65)); look(sh.camera, 0, lerp(30, 34, k), lerp(32, 26, k), 0, 2, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 43.3, 'EVERYONE LOOKS UP!', '#ffffff', .13, true), punch: 43.32 };
  } };
});
// 24 Kiwi opens his beak… – close-up on the basket, beak slowly opening
S(44.65, 45.95, () => {
  const { sh, scene, cl } = skySet(); const bl = balloon(scene); const k = parrot(bl.g, 1.3); k.g.position.set(0, 2.7, 1.3);
  return { ...sh, update(T) {
    k.fold(); k.beakL.rotation.x = seg(T, 44.9, 45.6) * .9; k.head.rotation.x = -.2;
    const kk = ease(seg(T, 44.65, 45.95)); look(sh.camera, lerp(1.5, .5, kk), 5, lerp(9, 7, kk), 0, 4.6, 1.3, 0, T); sh.focus(0, 2, 0);
    return { popups: P(T, 44.7, 'KIWI OPENS HIS BEAK...', '#3dd16b', .13, true), punch: 44.7, vignette: .45 };
  } };
});
// 25 …and Lena grabs it just in time! – Lena's hand clamps the beak shut, she dangles from the basket
S(45.95, 47.75, () => {
  const { sh, scene } = skySet(); const bl = balloon(scene); const k = parrot(bl.g, 1.3); k.g.position.set(0, 2.7, 1.3); const l = lena('determined'); bl.g.add(l.g); l.g.scale.setScalar(.78);
  return { ...sh, update(T) {
    k.fold(); const got = T > 46.3; k.beakL.rotation.x = got ? 0 : .9; k.head.rotation.x = -.2; resetPose(l); const u = seg(T, 45.95, 46.3); l.g.position.set(.6, lerp(-3, -2.2, u), 2.4); l.armR.rotation.x = -3; l.armL.rotation.x = got ? -2.6 : -3; l.armL.rotation.z = got ? -.2 : 0; l.legL.rotation.x = Math.sin(T * 6) * .5; l.legR.rotation.x = -Math.sin(T * 6) * .5;
    const kk = ease(seg(T, 45.95, 47.75)); look(sh.camera, lerp(-3, -1.5, kk), 4, lerp(11, 10, kk), 0, 2.5, 1.5, shake(T, 46.3, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 46.3, 'GOT IT!', '#9b6bd6', .13, true, .7).concat(P(T, 47.0, 'JUST IN TIME!', '#ffffff', .13, true)), punch: T > 46.98 ? 47.0 : 46.3 };
  } };
});
// 26 But then… – freeze, everything darkens, kids frozen below
S(47.75, 48.6, () => {
  const { sh, scene, sc } = schoolSet({ sun: 1.0, hemi: .55 }); const cr = crowd(scene, 8, -12, 3.4, 4, 0, 'neutral', 5);
  return { ...sh, update(T) {
    cr.forEach((c, i) => { idlePose(c, 1); c.head.rotation.x = -.5; });
    look(sh.camera, lerp(-2, 2, seg(T, 47.75, 48.6)), 8, 24, 0, 6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 47.77, 'BUT THEN...', '#ffffff', .13, true), vignette: .8, punch: 47.77 };
  } };
});
// 27 …a fat cat on the school wall clears its throat – a huge orange cat on the brick wall, chest puffed
S(48.6, 51.0, () => {
  const { sh, scene, sc } = schoolSet(); brickWall(scene, 0, 10, 30); const c = cat(scene, { col: 0xff9a3c, fat: true, stripes: 0xd9701a, s: 1.4 }); c.g.position.set(0, 3.6, 10); c.g.rotation.y = 0;
  return { ...sh, update(T) {
    c.idle(T); c.body.scale.setScalar(1 + (T > 49.9 ? Math.sin(seg(T, 49.9, 50.6) * Math.PI) * .12 : 0)); if (T > 50.0 && T < 50.8) c.talk(T, .6);
    const k = ease(seg(T, 48.6, 51.0)); look(sh.camera, lerp(5, 2, k), lerp(4, 6, k), lerp(26, 20, k), 0, 5.5, 10, 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 48.65, 'A FAT CAT...', '#ff9a3c', .13, true, 1.3).concat(P(T, 49.95, 'AHEM!', '#ffffff', .13, true)), punch: T > 49.93 ? 49.95 : 48.67 };
  } };
});
// 28 It's the cat of Max, the coolest boy in school – Max leans on the wall, kids swoon around him
S(51.0, 54.05, () => {
  const { sh, scene, sc } = schoolSet(); brickWall(scene, 0, 10, 30); const c = cat(scene, { col: 0xff9a3c, fat: true, stripes: 0xd9701a, s: 1.4 }); c.g.position.set(-4, 3.6, 10);
  const m = max('happy'); m.g.position.set(2.5, 0, 12.5); scene.add(m.g); const fans = [0, 1, 2, 3].map(i => { const k = kid('love', i + 7); k.g.position.set([-8, -5.5, 7, 9.5][i], 0, 11.5); k.g.rotation.y = i > 1 ? -.9 : .9; scene.add(k.g); return k; });
  return { ...sh, update(T) {
    c.idle(T); idlePose(m, T); m.armL.rotation.z = -.3; m.armR.rotation.x = -.4; m.hips.rotation.z = -.08; fans.forEach((k, i) => cheerPose(k, T + i * .2));
    const k = ease(seg(T, 51.0, 54.05)); look(sh.camera, lerp(-3, 2, k), 4.5, lerp(26, 24, k), 0, 4, 12, 0, T); sh.focus(0, 0, 12);
    return { popups: P(T, 51.4, "MAX'S CAT...", '#ff9a3c', .13, true, 1.2).concat(P(T, 52.6, 'THE COOLEST BOY!', '#ffd23a', .13, true)), punch: T > 52.58 ? 52.6 : 51.42 };
  } };
});
// 29 "Max sleeps with a teddy bear too!" – the cat yells, a giant bubble with a teddy pops up
S(54.05, 55.8, () => {
  const { sh, scene, sc } = schoolSet(); brickWall(scene, 0, 10, 30); const c = cat(scene, { col: 0xff9a3c, fat: true, stripes: 0xd9701a, s: 1.4 }); c.g.position.set(0, 3.6, 10); const bb = bubble('MAX HAS A TEDDY!', 8, 2.2); scene.add(bb); const td = teddy(scene, 1.1);
  return { ...sh, update(T) {
    c.talk(T, 1.3); c.idle(T); c.head.rotation.x = -.15; bb.position.set(2.5, 10.4, 11); bb.scale.setScalar(pop(T, 54.1, .3)); face(bb, sh.camera); td.position.set(-3, 8.2, 11); td.scale.setScalar(1.1 * pop(T, 55.0, .3)); td.rotation.y = Math.sin(T * 4) * .4;
    const k = ease(seg(T, 54.05, 55.8)); look(sh.camera, 1, lerp(5, 6, k), lerp(20, 17, k), .5, 7, 10, shake(T, 54.1, .3, .4), T); sh.focus(0, 0, 10);
    return { popups: P(T, 54.1, 'MAX HAS A TEDDY TOO!', '#ff2d55', .13, true), punch: 54.1, flash: T < 54.2 ? .35 : 0 };
  } };
});
// 30 Everybody gasps! – whip pan across shocked kids' faces
S(55.8, 57.05, () => {
  const { sh, scene, sc } = schoolSet(); const cr = []; for (let i = 0; i < 12; i++) { const c = kid('shock', i + 2); c.g.position.set(-14 + i * 2.6, 0, 6 + (i % 2) * 1.5); scene.add(c.g); cr.push(c); }
  return { ...sh, update(T) {
    cr.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.x = -2.3; c.armR.rotation.x = -2.3; c.armL.rotation.z = .5; c.armR.rotation.z = -.5; c.hips.position.y = 2 + Math.abs(Math.sin(T * 8 + i)) * .2; });
    const u = ease(seg(T, 55.8, 57.05)); look(sh.camera, lerp(-12, 12, u), 4, 18, lerp(-10, 10, u), 4, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 55.86, 'GASP!', '#ffffff', .13, true), punch: 55.86, speed: .4 };
  } };
});
// 31 Max turns red… and waves at Lena – Max's head turns tomato red, he waves shyly; Lena (landed) blushes
S(57.05, 59.3, () => {
  const { sh, scene, sc } = schoolSet(); const m = max('love'); m.g.position.set(2.0, 0, 6); m.g.rotation.y = -.5; scene.add(m.g); const l = lena('love'); l.g.position.set(-2.2, 0, 6.5); l.g.rotation.y = .5; scene.add(l.g); const k = parrot(l.g, .8); k.g.position.set(1.9, 5.6, 0);
  return { ...sh, update(T) {
    idlePose(m, T); idlePose(l, T); k.fold(); blush(m, seg(T, 57.4, 57.6)); if (T > 58.2) { m.armR.rotation.z = 2.5 + Math.sin(T * 10) * .3; } l.armL.rotation.x = -.6; l.armR.rotation.x = -.6;
    const kk = ease(seg(T, 57.05, 59.3)); look(sh.camera, lerp(3, 0, kk), 4, lerp(19, 17, kk), lerp(1, 0, kk), 3.6, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 57.15, 'MAX TURNS RED...', '#ff6b6b', .13, true, 1.25).concat(P(T, 58.4, '...AND WAVES!', '#ffffff', .13, true)), punch: T > 58.38 ? 58.4 : 57.45 };
  } };
});
// 32 Should Lena tell Max about Mister Fluffles? – VS-style face-off with both teddies between them
S(59.3, 61.4, () => {
  const { sh, scene, sc } = schoolSet(); const m = max('happy'); m.g.position.set(2.0, 0, 6); m.g.rotation.y = -.6; scene.add(m.g); blush(m, 1); const l = lena('calm'); l.g.position.set(-2.0, 0, 6); l.g.rotation.y = .6; scene.add(l.g); const t1 = teddy(l.armR, .6); t1.position.set(0, -2.5, .6); const t2 = teddy(m.armL, .55); t2.position.set(0, -2.5, .6); const q = sign('?', 1.6, 1.6, '#ff2d55'); q.position.set(0, 6.5, 6.5); scene.add(q);
  return { ...sh, update(T) {
    idlePose(m, T); idlePose(l, T); l.armR.rotation.x = -.8; m.armL.rotation.x = -.8; q.scale.setScalar(pop(T, 59.4, .3) * (1 + Math.sin(T * 8) * .05));
    const kk = ease(seg(T, 59.3, 61.4)); look(sh.camera, 0, 4, lerp(23, 20, kk), 0, 4, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 59.4, 'TELL MAX?', '#ffffff', .13, true, 1.0).concat(P(T, 60.4, 'ABOUT MR. FLUFFLES?', '#ff8fab', .13, true)), punch: T > 60.38 ? 60.4 : 59.42 };
  } };
});
// 33 end – Lena and Max walk off with their teddies, Kiwi and the fat cat argue on the wall; end card
S(61.4, 65.5, () => {
  const { sh, scene, sc } = schoolSet(); brickWall(scene, 0, 0, 30); const m = max('happy'); scene.add(m.g); blush(m, 1); const l = lena('happy'); scene.add(l.g); const t1 = teddy(l.armR, .6); t1.position.set(0, -2.5, .6); const t2 = teddy(m.armL, .55); t2.position.set(0, -2.5, .6);
  const c = cat(scene, { col: 0xff9a3c, fat: true, stripes: 0xd9701a, s: 1.1 }); c.g.position.set(3, 3.6, 0); c.g.rotation.y = -HALF; const k = parrot(scene, 1); k.g.position.set(-2, 5.6, 0); k.g.rotation.y = HALF; const cf = confettiSystem(scene, 40, V(0, 10, 4));
  return { ...sh, update(T) {
    const u = T - 61.4; [l, m].forEach((ch, i) => { runPose(ch, T * 7, .35); ch.g.position.set(-2 + i * 3.6 + u * .6, 0, 6); ch.g.rotation.y = .4; }); l.armR.rotation.x = -.8; m.armL.rotation.x = -.8;
    c.talk(T, .8); c.idle(T); k.fold(); k.talk(T); cf((T - 61.5) % 2.4);
    look(sh.camera, 1, 6, 22, 1, 4, 3, 0, T); sh.focus(0, 0, 3);
    return { popups: P(T, 61.43, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.2), endcard: T - 62.7, punch: 61.43 };
  } };
});
