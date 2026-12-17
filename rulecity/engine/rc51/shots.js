// =====================================================================
// RC51 – In a town where every time you sneeze, a random object turns to gold (baker's bread, mailman's bike, grandma's false teeth; janitor Gus is allergic to roses at the queen's museum gala – the queen's dog turns gold, the fire alarm turns gold and rings; lights out, a masked thief steals the royal crown – chase through the dinosaur hall, past the mummy, down the golden stairs; Gus sneezes the escape van into solid gold – twist: the thief runs into the flower garden, is allergic too and sneezes himself into a golden statue; Gus is knighted). Timed to rc51/words.json (voice atempo 1.2)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, checkerTex, room, picture } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const arc = (a, b, h, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(Math.PI * clamp(u)) * h, lerp(a.z, b.z, u));
const GOLDC = new THREE.Color(0xffc531);

// ---------- gold effect ----------
// k: 0..1 uniform, or sweep = world y below which meshes are gold (statue creep)
function goldify(obj, k, sweep) {
  obj.updateMatrixWorld(true);
  obj.traverse(m => {
    if (!m.isMesh || Array.isArray(m.material)) return;
    let u = m.userData.gu;
    if (!u) { const mat = m.material.clone(); m.material = mat; const wp = new THREE.Vector3(); m.getWorldPosition(wp); u = m.userData.gu = { c: mat.color.clone(), r: mat.roughness ?? 1, me: mat.metalness ?? 0, y: wp.y, std: !!mat.isMeshStandardMaterial }; }
    const kk = sweep !== undefined ? clamp((sweep - u.y) / 1.0) : k; const mat = m.material;
    mat.color.copy(u.c).lerp(GOLDC, kk);
    if (u.std) { mat.metalness = lerp(u.me, .55, kk); mat.roughness = lerp(u.r, .22, kk); mat.emissive.setHex(0x7a4f00); mat.emissiveIntensity = kk * .5; }
  });
}
function sparkles(scene, n = 30, col = 0xfff36b) {
  const r = rng(4); const ps = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.2, 0), new THREE.MeshBasicMaterial({ color: col, transparent: true })); scene.add(m); ps.push({ m, a: r() * 7, r: .6 + r() * 1.8, sp: 1 + r() * 2, h: r() }); }
  return (T, x, y, z, k = 1, s = 1) => ps.forEach(p => { const a = p.a + T * p.sp; const u = (T * .7 + p.h) % 1; p.m.position.set(x + Math.cos(a) * p.r * s, y + u * 3 * s, z + Math.sin(a) * p.r * s); p.m.material.opacity = k * (1 - u); p.m.visible = k > .01; p.m.rotation.y = T * 4; p.m.scale.setScalar(s); });
}
// sneeze burst: white puffs from origin along dir
function sneezeFX(scene, n = 16) {
  const r = rng(n + 3); const ps = [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.35, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return { m, s: V(r() - .5, r() - .5, r() - .5), v: .7 + r() * .6 }; });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .1, 8, 32), new THREE.MeshBasicMaterial({ color: 0xfff3a0, transparent: true })); ring.visible = false; scene.add(ring);
  return (T, t0, o, d, k = 1) => { const u = (T - t0) / .7; const on = u > 0 && u < 1;
    ps.forEach(p => { p.m.visible = on; if (!on) return; const dist = easeOut(u) * 7 * p.v * k; p.m.position.set(o.x + d.x * dist + p.s.x * u * 3 * k, o.y + d.y * dist + p.s.y * u * 3 * k, o.z + d.z * dist + p.s.z * u * 3 * k); p.m.scale.setScalar((.5 + u * 1.5) * k); p.m.material.opacity = 1 - u; });
    ring.visible = on; if (on) { ring.position.set(o.x + d.x * u * 3, o.y + d.y * u * 3, o.z + d.z * u * 3); ring.lookAt(ring.position.clone().add(d)); ring.scale.setScalar((.5 + u * 6) * k); ring.material.opacity = 1 - u; } };
}
function pollen(scene, n = 60) {
  const r = rng(9); const pos = new Float32Array(n * 3); const base = [...Array(n)].map(() => [r() - .5, r(), r() - .5, .5 + r()]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffe14a, size: .22, transparent: true, opacity: .95 })); pts.frustumCulled = false; scene.add(pts);
  return (T, a, b, w = 4) => { base.forEach(([x, y, z, sp], i) => { const u = (T * .25 * sp + y) % 1; pos[i * 3] = lerp(a.x, b.x, u) + x * w * (1 - u) + Math.sin(T * 2 + i) * .3; pos[i * 3 + 1] = lerp(a.y, b.y, u) + Math.sin(T * 3 + i) * .4; pos[i * 3 + 2] = lerp(a.z, b.z, u) + z * w * (1 - u); }); geo.attributes.position.needsUpdate = true; };
}

// ---------- characters ----------
function gus(f = 'happy') {
  const c = makeChar({ skin: SKINS.tan, shirt: 0x4f9a72, sleeve: 0x4f9a72, pants: 0x2f6b4f, hair: 'cap', capColor: 0x2f5a44, face: f, mustache: true, shoes: 0x3a2a1a });
  box(c.hips, 2.06, 1.2, 1.06, 0x3d8560, 0, .65, 0, .08); box(c.hips, .5, .5, .1, 0xffd23a, .45, 1.5, .54, .04);
  c.nose = box(c.head, .34, .3, .3, 0xff7b7b, 0, .52, .72, .12);
  const mop = new THREE.Group(); mop.position.set(0, -1.75, .2); c.armR.add(mop); box(mop, .18, 6, .18, 0x8a5a35, 0, 1.2, 0, .05); const mh = box(mop, 1.2, .7, .6, 0xdedede, 0, -1.9, 0, .25); c.mop = mop; mop.visible = false;
  return c;
}
function mopPose(c, T) { idlePose(c, T, .3); c.mop.visible = true; c.armR.rotation.x = -.5 + Math.sin(T * 6) * .25; c.armL.rotation.x = -.7 + Math.sin(T * 6) * .25; c.armL.rotation.z = .5; c.mop.rotation.x = .5 - Math.sin(T * 6) * .2; c.hips.rotation.y = Math.sin(T * 6) * .15; }
function queen(f = 'happy') {
  const c = makeChar({ skin: SKINS.pale, shirt: 0x8e3fc9, sleeve: 0x8e3fc9, dress: 0x8e3fc9, pants: 0x8e3fc9, hair: 'bun', hairColor: 0xeeeeee, face: f, shoes: 0xffd23a });
  const cr = crown(.75); cr.position.set(0, 1.55, 0); c.head.add(cr); c.crown = cr;
  const cape = box(c.hips, 2.4, 3.6, .25, 0xd6332f, 0, .3, -.62, .1); box(c.hips, 2.5, .45, 1.2, 0xffffff, 0, 1.95, 0, .2);
  return c;
}
function crown(s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); const gm = M(0xffc531, { metalness: .55, roughness: .25, emissive: 0x7a4f00, emissiveIntensity: .5 }); const ring = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, .5, 16, 1, true), gm); ring.material.side = THREE.DoubleSide; g.add(ring); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(.2, .6, 6), gm); sp.position.set(Math.cos(a) * .8, .5, Math.sin(a) * .8); g.add(sp); const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.14), M([0xff2d55, 0x2fa3ff, 0x3dd16b][i % 3], { emissive: [0xff2d55, 0x2fa3ff, 0x3dd16b][i % 3], emissiveIntensity: .6 })); gem.position.set(Math.cos(a) * .88, .05, Math.sin(a) * .88); g.add(gem); } return g; }
function thief(f = 'grin') {
  const c = makeChar({ skin: SKINS.light, shirt: 0x222222, sleeve: 0x222222, pants: 0x111111, hair: 'bald', face: f, shoes: 0x111111 });
  [0, 1, 2].forEach(i => box(c.hips, 2.04, .28, 1.04, 0xf2f2f2, 0, .55 + i * .6, 0, .04));
  box(c.head, 1.42, .55, 1.42, 0x1b1b1b, 0, 1.3, 0, .2); box(c.head, .5, .35, .5, 0x1b1b1b, 0, 1.7, 0, .15);
  const mk = box(c.head, 1.38, .34, .1, 0x1b1b1b, 0, .82, .68, .05); [-.3, .3].forEach(x => box(c.head, .26, .2, .05, 0xffffff, x, .82, .74, .03));
  const bag = box(c.hips, 1.4, 1.6, .7, 0x6d4c41, 0, 1, -.85, .2);
  c.nose = box(c.head, .3, .26, .26, 0xf0b8a0, 0, .5, .72, .1);
  return c;
}
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], sleeve: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function guest(f = 'happy', i = 0) { const c = townie(f, i, { shirt: [0x2b2b2b, 0xe94b3c, 0x2f7bd8, 0xff5fa2][i % 4], tie: i % 2 ? undefined : 0xe94b3c, dress: i % 2 ? [0xff5fa2, 0x3fae6a, 0xf0b23a][i % 3] : undefined }); return c; }
function baker(f = 'grin') { const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x2b2b2b, hair: 'bald', face: f, mustache: true }); box(c.head, 1.2, 1.3, 1.2, 0xffffff, 0, 2.0, 0, .3); box(c.head, 1.5, .3, 1.5, 0xffffff, 0, 1.4, 0, .1); return c; }
function mailman(f = 'grin') { const c = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, mustache: true }); box(c.hips, .5, 1.4, 1.2, 0x8a5a35, -1.35, .4, 0, .15); return c; }
function grandma(f = 'happy') { return makeChar({ skin: SKINS.pale, shirt: 0x9b6bd6, sleeve: 0x9b6bd6, dress: 0x9b6bd6, pants: 0x9b6bd6, hair: 'bun', hairColor: 0xdddddd, face: f, shoes: 0x6d4c41 }); }
function dog(parent, col = 0xe8a050) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.6, 1.2, 3, col, 0, 1.2, 0, .3); box(g, 1.3, .6, 2.4, 0xffffff, 0, .75, .1, .25); const h = new THREE.Group(); h.position.set(0, 1.9, 1.7); g.add(h); box(h, 1.3, 1.2, 1.3, col, 0, 0, 0, .3); box(h, .7, .5, .6, 0xffffff, 0, -.2, .8, .15); box(h, .3, .25, .2, 0x111111, 0, 0, 1.12, .05);
  [-.35, .35].forEach(x => { box(h, .2, .2, .1, 0x111111, x, .25, .66, .03); const e = box(h, .4, .8, .3, col, x * 1.6, .85, -.1, .1); e.rotation.z = x * .8; });
  box(g, 1.65, .3, .3, 0xe94b3c, 0, 1.75, 1.3, .1); box(g, .3, .3, .1, 0xffd23a, 0, 1.55, 1.48, .05);
  [[-.5, 1], [.5, 1], [-.5, -1], [.5, -1]].forEach(([x, z]) => box(g, .4, .8, .4, col, x, .4, z, .1));
  const tail = box(g, .25, .25, 1.1, col, 0, 1.6, -1.8, .1); tail.rotation.x = .6;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData = { h, tail }; return g;
}
function dogWag(d, T, k = 1) { d.userData.tail.rotation.y = Math.sin(T * 20) * .6 * k; d.userData.h.rotation.z = Math.sin(T * 5) * .1 * k; }

// ---------- poses ----------
function sneezePose(c, u) { // u = seconds relative to the sneeze
  idlePose(c, 0, .2);
  if (u < -.7 || u > .6) return;
  if (u < 0) { const k = ease(seg(u, -.7, 0)); c.head.rotation.x = -.55 * k; c.hips.rotation.x = -.2 * k; c.armL.rotation.x = c.armR.rotation.x = -.7 * k; c.armL.rotation.z = -.4 * k; c.armR.rotation.z = .4 * k; }
  else { const k = 1 - seg(u, 0, .6); c.head.rotation.x = .5 * k; c.hips.rotation.x = .35 * k; c.armL.rotation.x = c.armR.rotation.x = .3 * k; }
}
function shockPose(c, T) { idlePose(c, T, .3); c.armL.rotation.z = -2.3; c.armR.rotation.z = 2.3; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5 + Math.sin(T * 10) * .1; }
function jumpPose(c, k = 1) { resetPose(c); c.legL.rotation.x = -1.3 * k; c.legR.rotation.x = -.5 * k; c.armL.rotation.z = -2.5 * k; c.armR.rotation.z = 2.5 * k; }
function holdPose(c, T) { idlePose(c, T, .3); c.armL.rotation.x = -1.3; c.armR.rotation.x = -1.3; c.armL.rotation.z = .3; c.armR.rotation.z = -.3; }
function sitPose(c) { resetPose(c); c.legL.rotation.x = -HALF; c.legR.rotation.x = -HALF; }

// ---------- props ----------
function bike(parent) { const g = new THREE.Group(); parent.add(g); const wm = M(0x1a1a1a); [-1.3, 1.3].forEach(x => { const w = new THREE.Mesh(new THREE.TorusGeometry(.85, .13, 8, 22), wm); w.position.set(x, .95, 0); g.add(w); box(g, .12, .12, .3, 0x9aa0a8, x, .95, 0, .03); });
  const fr = [[0, 1.6, 2.6, 0], [-.6, 1.3, 1.6, .9], [.7, 1.4, 1.6, -.9]]; fr.forEach(([x, y, l, r]) => { const b = box(g, l, .18, .18, 0xe94b3c, x, y, 0, .05); b.rotation.z = r; }); box(g, .9, .2, .5, 0x2b2b2b, -.6, 2.15, 0, .08); box(g, .18, .9, .18, 0xe94b3c, 1.25, 2.0, 0, .05); box(g, .18, .18, 1.4, 0x2b2b2b, 1.3, 2.45, 0, .05);
  box(g, 1.2, .8, 1.0, 0x8a5a35, 1.6, 1.9, 0, .1); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function loaf(parent) { const g = new THREE.Group(); parent.add(g); box(g, 1.6, .75, .8, 0xd38f45, 0, 0, 0, .35); [-.45, 0, .45].forEach(x => box(g, .12, .1, .7, 0xf3d29a, x, .36, 0, .04)); return g; }
function teeth(parent) { const g = new THREE.Group(); parent.add(g); box(g, 1.1, .28, .7, 0xff8fab, 0, 0, 0, .12); for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .35; box(g, .18, .26, .14, 0xffffff, Math.sin(a) * .5, .2, Math.cos(a) * .32, .04); } return g; }
function rose(parent, x, y, z, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); const st = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1.4, 5), M(0x2f8a3c)); st.position.y = .7; g.add(st); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.32, 0), M(0xe8203f, { flatShading: true })); b.position.y = 1.45; g.add(b); const l = box(g, .35, .06, .18, 0x3fae4a, .15, .7, 0, .03); l.rotation.z = .5; return g; }
function vase(parent, x, z, s = 1, n = 7) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const v = new THREE.Mesh(new THREE.CylinderGeometry(.7, .5, 1.6, 12), M(0x2f7bd8, { roughness: .3 })); v.position.y = 3.8; g.add(v); box(g, 1.6, 3, 1.6, 0xf2ead8, 0, 1.5, 0, .08); const r = rng(n + x * 3); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; rose(g, Math.cos(a) * .35, 4.2, Math.sin(a) * .35, 1 + r() * .3).rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35); } return g; }
function rosebush(parent, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 1), M(0x2f8a3c, { flatShading: true })); b.position.y = 1.3; b.scale.y = .8; g.add(b); const r = rng(Math.floor(x * 7 + z * 3 + 50)); for (let i = 0; i < 9; i++) { const a = r() * 7, e = r() * 1.2; const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.3, 0), M([0xe8203f, 0xff5fa2, 0xffd23a][i % 3], { flatShading: true })); f.position.set(Math.cos(a) * 1.45 * Math.cos(e * .6), 1.3 + Math.sin(e) * 1.1, Math.sin(a) * 1.45 * Math.cos(e * .6)); g.add(f); } return g; }
function fireAlarm(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); box(g, 1.8, 2.4, .5, 0xd6332f, 0, 0, 0, .15); const bell = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .4, 20), M(0xd6332f, { roughness: .4 })); bell.rotation.x = HALF; bell.position.set(0, 2.1, .2); g.add(bell); const sg = sign('FIRE', 1.5, .6, '#ffffff', '#d6332f', { border: '#d6332f' }); sg.position.set(0, -.6, .3); g.add(sg); const lt = new THREE.Mesh(new THREE.SphereGeometry(.4, 12, 8), new THREE.MeshStandardMaterial({ color: 0xff3030, emissive: 0xff0000, emissiveIntensity: 0 })); lt.position.set(0, .5, .35); g.add(lt); const pl = new THREE.PointLight(0xff2020, 0, 40); pl.position.set(0, 1, 3); g.add(pl); return { g, bell, lt, pl }; }
function displayCase(parent, x, z, withCrown = true) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, 3, 3.4, 3, 0x2b2b2b, 0, 1.7, 0, .1); box(g, 3.2, .3, 3.2, 0xffd23a, 0, 3.45, 0, .05); const gl = box(g, 2.8, 2.8, 2.8, M(0xbfe6ff, { transparent: true, opacity: .25, roughness: .05 }), 0, 5, 0, .05); const cr = crown(1); cr.position.set(0, 4.3, 0); g.add(cr); cr.visible = withCrown; const cu = box(g, 1.8, .3, 1.8, 0xd6332f, 0, 3.75, 0, .1); return { g, gl, cr }; }
function dino(parent, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const bm = M(0xf1e6c8, { roughness: .8 });
  for (let i = 0; i < 14; i++) { const t = i / 13; const b = box(g, .9, .7, .7, bm, lerp(-7, 6, t), 8 + Math.sin(t * Math.PI) * 1.5 - (t > .8 ? (t - .8) * 6 : 0) - (t < .2 ? (.2 - t) * 8 : 0), 0, .2); }
  for (let i = 0; i < 6; i++) { const x0 = -2 + i * .9; const rb = new THREE.Mesh(new THREE.TorusGeometry(1.4 - Math.abs(i - 2.5) * .15, .12, 6, 16, Math.PI), bm); rb.position.set(x0, 8.6, 0); rb.rotation.set(0, HALF, Math.PI); g.add(rb); }
  const sk = new THREE.Group(); sk.position.set(7, 9.3, 0); g.add(sk); box(sk, 3, 1.6, 1.4, bm, .8, 0, 0, .3); const jaw = box(sk, 2.6, .5, 1.2, bm, 1, -1, 0, .2); for (let i = 0; i < 5; i++) box(sk, .14, .35, .14, 0xffffff, .1 + i * .5, -.75, .55, .03); box(sk, .4, .4, .2, 0x2b2b2b, .6, .3, .72, .05);
  [[-1.5, 1], [2, 1]].forEach(([lx]) => [-1, 1].forEach(sd => { box(g, .6, 4, .6, bm, lx, 5.2, sd * .8, .2); box(g, .55, 3.4, .55, bm, lx + .6, 1.8, sd * .8, .2); box(g, 1.4, .4, .9, bm, lx + 1, .2, sd * .8, .1); }));
  box(g, 1.2, 5.6, 1.2, 0x9aa0a8, 0, 2.8, -2.5, .1); box(g, 16, .5, 6, 0x6d4c41, 0, .25, 0, .1);
  const pl = sign('T-REX', 3, 1, '#2b2b2b', '#ffd23a', { border: '#ffd23a' }); pl.position.set(-4, 1.2, 3.1); g.add(pl); return { g, sk, jaw }; }
function mummyCase(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, 3.4, 7.2, 1.6, 0xd9a520, 0, 3.6, -.6, .5); box(g, 2.6, 2, .3, 0x2f7bd8, 0, 5.8, .25, .3); box(g, 2.2, 1.6, .2, 0xf3d29a, 0, 5.9, .4, .3);
  const m = makeChar({ skin: 0xe8dcc0, shirt: 0xe8dcc0, sleeve: 0xe8dcc0, pants: 0xe8dcc0, hair: 'bald', face: 'shock', shoes: 0xe8dcc0 }); m.g.position.set(0, 0, 1.1); g.add(m.g); for (let i = 0; i < 6; i++) box(m.hips, 2.08, .1, 1.08, 0xc9b994, 0, .3 + i * .55, 0, .02); box(m.head, 1.34, .1, 1.34, 0xc9b994, 0, .3, 0, .02); box(m.head, 1.34, .1, 1.34, 0xc9b994, 0, 1.05, 0, .02); return { g, m }; }
function van(parent) { const g = vehicle(parent, 0x3a3f48, 10, true); const sg = sign('TOTALLY NORMAL VAN', 7, 1.3, '#ffffff', '#2b2b2b', { border: '#2b2b2b' }); sg.position.set(-.6, 2.6, 1.86); g.add(sg); const sg2 = sg.clone(); sg2.rotation.y = Math.PI; sg2.position.z = -1.86; g.add(sg2); g.traverse(m => { if (m.isMesh && m.geometry.type === 'CylinderGeometry') m.userData.wheel = true; }); return g; }
function spinWheels(v, a) { v.children.forEach(m => { if (m.userData.wheel) m.rotation.y = a; }); }
function chandelier(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const gm = M(0xffc531, { metalness: .5, roughness: .3, emissive: 0x7a4f00, emissiveIntensity: .5 }); const r = new THREE.Mesh(new THREE.TorusGeometry(3, .2, 8, 24), gm); r.rotation.x = HALF; g.add(r); box(g, .2, 4, .2, gm, 0, 2, 0, .05); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), M(0xffffff, { emissive: 0xfff2b0, emissiveIntensity: 1 })); b.position.set(Math.cos(a) * 3, .4, Math.sin(a) * 3); g.add(b); } return g; }

// ---------- sets ----------
// museum hall: x -35..35, z -30..30, h 22; red carpet along z at x 0
function museum(o = {}) {
  const sh = makeShell({ sky: 0x1a1420, fog: null, shadowSize: 40, sun: o.sun ?? 1.7, hemi: o.hemi ?? 1.35 }); const { scene } = sh;
  const ft = checkerTex('#f4efe4', '#c9bfae', 14); ft.repeat.set(4, 4); room(scene, 70, 60, 22, o.wall ?? 0xe9d9bf, new THREE.MeshStandardMaterial({ map: ft, roughness: .35 }));
  patch(scene, 0, 0, 8, 60, 0xb5212f, .03); patch(scene, 0, 0, 8.6, 60, 0xffd23a, .025);
  for (let i = -3; i <= 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.1, 22, 16), M(0xf6f0e2)); c.position.set(i * 10, 11, -27); c.castShadow = true; scene.add(c); box(scene, 2.8, .8, 2.8, 0xe2d6bd, i * 10, .4, -27, .1); box(scene, 2.8, .8, 2.8, 0xe2d6bd, i * 10, 21.6, -27, .1); }
  const pics = [['#4f7fd9', '#ffd23a'], ['#3fae6a', '#ff8fab'], ['#e8503f', '#ffffff']];
  [-15, 5, 25].forEach((x, i) => picture(scene, x - 10, 11, -29.7, 6, 7.5, (g, w, h) => { g.fillStyle = pics[i][0]; g.fillRect(0, 0, w, h); g.fillStyle = pics[i][1]; g.beginPath(); g.arc(w / 2, h * .42, w * .22, 0, 7); g.fill(); g.fillRect(w * .25, h * .62, w * .5, h * .4); }));
  const banner = sign('ROYAL MUSEUM', 18, 3, '#7a0018', '#ffd23a', { border: '#ffd23a' }); banner.position.set(0, 18.5, -29.6); scene.add(banner);
  if (o.chand !== false) chandelier(scene, 0, 16.5, -4);
  if (o.vases !== false) [[-9, -12], [9, -12], [-9, 8], [9, 8], [-20, -2], [20, -2]].forEach(([x, z]) => vase(scene, x, z, 1));
  const lights = [[-14, -10], [14, -10], [0, 8]].map(([x, z]) => { const l = new THREE.PointLight(0xffd9a0, o.pl ?? 140, 50); l.position.set(x, 14, z); scene.add(l); return l; });
  return { sh, scene, lights, dark(k) { sh.sun.intensity = lerp(o.sun ?? 1.7, .05, k); sh.hemi.intensity = lerp(o.hemi ?? 1.35, .12, k); lights.forEach(l => l.intensity = lerp(o.pl ?? 140, 0, k)); } };
}
function dayTown(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 420], shadowSize: o.ss ?? 40 }); const { scene } = sh; ground(scene, 0x6fc25a, 1200); patch(scene, 0, o.roadZ ?? 0, 1200, 12, 0x8f98a3, .03); patch(scene, 0, (o.roadZ ?? 0) - 8, 1200, 4, 0xd8d8d8, .035);
  const r = rng(o.seed ?? 3); for (let i = -8; i <= 8; i++) building(scene, i * 17, o.farZ ?? -22, 13, 9 + r() * 14, 12, COLS[(i + 16) % 8]);
  for (let i = -6; i <= 6; i++) tree(scene, i * 17 + 8, -13, 0x4fae4a, 1);
  return { sh, scene };
}
function nightStreet(o = {}) {
  const sh = makeShell({ sky: 0x24305a, fog: [90, 320], shadowSize: o.ss ?? 40, sun: 1.6, hemi: 1.1 }); const { scene } = sh; sh.hemi.color.setHex(0xbfd0ff); sh.sun.color.setHex(0xdfe6ff);
  ground(scene, 0x3f6e4a, 1200); patch(scene, 0, 6, 1200, 14, 0x4a4f58, .03); patch(scene, 0, -3, 1200, 4, 0xbfbfbf, .035);
  // museum facade
  const f = new THREE.Group(); f.position.set(o.fx ?? 0, 0, -16); scene.add(f); box(f, 44, 16, 12, 0xe9d9bf, 0, 8, -2, .1); box(f, 46, 1.2, 14, 0xd8c8a8, 0, 16.6, -2, .1);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 5, 3, 1), M(0xe9d9bf)); ped.rotation.set(HALF, 0, HALF); ped.scale.set(1, 1, .28); ped.position.set(0, 18.4, 3.2); f.add(ped);
  for (let i = -4; i <= 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1, 14, 14), M(0xf6f0e2)); c.position.set(i * 4.8, 7.6, 5.2); c.castShadow = true; f.add(c); }
  box(f, 6, 8, .4, 0x6b3a1f, 0, 4, 4.1, .05); const dl = new THREE.PointLight(0xffd9a0, 80, 30); dl.position.set(0, 5, 8); f.add(dl);
  const sg = sign('ROYAL MUSEUM', 16, 2.4, '#7a0018', '#ffd23a', { border: '#ffd23a' }); sg.position.set(0, 14.6, 5.4); f.add(sg);
  box(f, 30, 1, 4, 0xd8c8a8, 0, .5, 7, .1);
  for (let i = -5; i <= 5; i++) lamp(scene, i * 14 + 4, -1);
  const mn = new THREE.Mesh(new THREE.SphereGeometry(10, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff6c8, fog: false })); mn.position.set(-80, 120, -300); scene.add(mn);
  return { sh, scene, facade: f };
}
function garden(o = {}) {
  const sh = makeShell({ sky: 0x2c3f7a, fog: [70, 260], shadowSize: o.ss ?? 35, sun: 1.8, hemi: 1.25 }); const { scene } = sh; sh.hemi.color.setHex(0xcfdcff); sh.sun.color.setHex(0xe6ecff);
  ground(scene, 0x4f9a4a, 1200); patch(scene, 0, 0, 1200, 5, 0xd9c59a, .03);
  const r = rng(o.seed ?? 6); for (let i = -14; i <= 14; i++) { rosebush(scene, i * 5 + r() * 2, -7 - r() * 3, .9 + r() * .4); rosebush(scene, i * 5 + 2 + r() * 2, 7 + r() * 3, .9 + r() * .4); }
  for (let i = -6; i <= 6; i++) { box(scene, 8, 3.5, 2.5, 0x2f7a3a, i * 13, 1.75, -16, .4); }
  for (let i = -4; i <= 4; i++) lamp(scene, i * 18 + 3, -4);
  const mn = new THREE.Mesh(new THREE.SphereGeometry(10, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff6c8, fog: false })); mn.position.set(60, 110, -240); scene.add(mn);
  const sg = sign('ROSE GARDEN', 8, 1.6, '#3fae6a', '#ffffff'); sg.position.set(o.signX ?? -6, 3.4, -3.5); scene.add(sg); box(scene, .3, 3, .3, 0x6b4a2f, o.signX ?? -6, 1.5, -3.6, .05);
  return { sh, scene };
}

// ======================= SHOTS =======================
export const TOTAL = 67.6;

// 1 HOOK – flash-forward: Gus mid-sneeze, the queen's dog freezing into shiny gold, queen screams
S(0, 1.73, () => {
  const { sh, scene } = museum(); const g = gus('shock'); g.g.position.set(-2.2, 0, 2); g.g.rotation.y = .8; scene.add(g.g); const d = dog(scene); d.position.set(2, 0, 3.5); d.rotation.y = -.9; d.scale.setScalar(.8);
  const q = queen('shock'); q.g.position.set(5.5, 0, -1); q.g.rotation.y = -.5; scene.add(q.g); const sp = sparkles(scene, 40); const fx = sneezeFX(scene);
  return { ...sh, update(T) {
    sneezePose(g, T - .08); shockPose(q, T); goldify(d, ease(seg(T, -.6, .3))); sp(T, 2, 1, 3.5, 1, 1.2); fx(T, .08, V(-1.5, 4.6, 2.6), V(.8, -.2, .3).normalize());
    const u = easeOut(seg(T, 0, 1.73)); look(sh.camera, lerp(6, 3.5, u), lerp(3.2, 3.8, u), lerp(15, 12, u), .5, 2.6, 2, shake(T, 0, .35, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'GOLD DOG?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .4 };
  } };
});
// 2 …the queen's dog into solid gold – orbit around the gleaming gold dog
S(1.73, 3.30, () => {
  const { sh, scene } = museum({ vases: false }); const d = dog(scene); d.scale.setScalar(.9); goldify(d, 1); const sp = sparkles(scene, 40);
  const q = queen('shock'); q.g.position.set(-3.5, 0, -4); q.g.rotation.y = .5; scene.add(q.g);
  return { ...sh, update(T) {
    sp(T, 0, 1, 0, 1, 1.4); shockPose(q, T); const u = ease(seg(T, 1.73, 3.3)); const a = lerp(-.4, .9, u);
    look(sh.camera, Math.sin(a) * 8, lerp(2.4, 3.6, u), Math.cos(a) * 8, 0, 1.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 1.75, "THE QUEEN'S DOG!", '#ffffff', .13, true, .5).concat(P(T, 2.3, 'SOLID GOLD!', '#ffd23a', .13, true)), punch: T > 2.25 ? 2.3 : 1.75 };
  } };
});
// 3 …wait till you see what happens to the thief! – dark hall, masked thief sprints at camera with the crown, flashlight sweeps
S(3.30, 5.39, () => {
  const m = museum({ vases: false }); const { sh, scene } = m; m.dark(.8); const t = thief('grin'); scene.add(t.g); const cr = crown(.9); scene.add(cr);
  const spot = new THREE.SpotLight(0xffffff, 900, 80, .35, .5); spot.position.set(10, 12, 20); scene.add(spot); scene.add(spot.target);
  return { ...sh, update(T) {
    const z = lerp(-20, 4, seg(T, 3.3, 5.39)); t.g.position.set(0, 0, z); runPose(t, T * 13); t.armR.rotation.x = -2.6; t.g.updateMatrixWorld(true); cr.position.copy(t.armR.localToWorld(V(0, -2.2, 0))); cr.rotation.y = T * 3;
    spot.target.position.set(Math.sin(T * 2) * 3, 2, z); spot.position.set(8 + Math.sin(T) * 3, 14, z + 16);
    look(sh.camera, 2, 3.2, z + 11, 0, 3.4, z, .05, T); sh.focus(0, 0, z);
    return { popups: P(T, 3.47, 'WAIT...', '#ffffff', .13, true, 1.1).concat(P(T, 4.63, 'THE THIEF?!', '#ff3a3a', .13, true)), punch: T > 4.6 ? 4.63 : 3.47, vignette: .5 };
  } };
});
// 4 In a town where… – sunny aerial over the town
S(5.39, 6.60, () => {
  const { sh, scene } = dayTown({ seed: 4, ss: 90 });
  return { ...sh, update(T) {
    const u = ease(seg(T, 5.39, 6.6)); look(sh.camera, lerp(-50, -25, u), lerp(60, 45, u), lerp(80, 60, u), 0, 6, -10, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.4, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 5.4 };
  } };
});
// 5 …every time you sneeze, a random object turns to gold! – man sneezes, the park bench next to him turns gold
S(6.60, 8.93, () => {
  const { sh, scene } = dayTown({ seed: 5 }); const c = townie('shock', 2); c.g.position.set(-2.2, 0, 4); c.g.rotation.y = .9; scene.add(c.g); const b = bench(scene, 2.8, 4.5, -.3); const sp = sparkles(scene, 30); const fx = sneezeFX(scene);
  const hy = makeChar; // noop to keep linter quiet
  return { ...sh, update(T) {
    const ts = 6.95; sneezePose(c, T - ts); fx(T, ts, V(-1.5, 4.6, 4.5), V(.9, -.2, .1).normalize()); const k = ease(seg(T, 7.4, 8.0)); goldify(b, k); sp(T, 2.8, 1, 4.5, k, 1.3);
    if (T > 8.1) { c.setFace('grin'); cheerPose(c, T); }
    const u = ease(seg(T, 6.6, 8.93)); look(sh.camera, lerp(-3, 4, u), lerp(4, 4.6, u), lerp(16, 14, u), .5, 2.6, 4, shake(T, ts, .2, .4), T); sh.focus(0, 0, 4);
    return { popups: P(T, 6.63, 'SNEEZE...', '#ffffff', .13, true, .9).concat(P(T, 7.53, 'RANDOM OBJECT...', '#ffffff', .13, true, .84)).concat(P(T, 8.37, 'GOLD!', '#ffd23a', .13, true)), punch: T > 8.3 ? 8.37 : T > 7.5 ? 7.53 : 6.63 };
  } };
});
// 6 The baker sneezes, and his bread turns gold
S(8.93, 11.10, () => {
  const { sh, scene } = dayTown({ seed: 6, farZ: -14 }); const bk = baker('happy'); bk.g.position.set(0, 0, 2); bk.g.rotation.y = .3; scene.add(bk.g); const l = loaf(scene); const sp = sparkles(scene, 30); const fx = sneezeFX(scene);
  const sg = sign('BAKERY', 8, 2, '#ffffff', '#b5452f', { border: '#b5452f' }); sg.position.set(0, 7.5, -7.9); scene.add(sg);
  return { ...sh, update(T) {
    const ts = 9.6; sneezePose(bk, T - ts); bk.armL.rotation.x = -1.2; bk.armR.rotation.x = -1.2; bk.g.updateMatrixWorld(true); const hp = bk.armL.localToWorld(V(1.5, -1.6, .3)); l.position.copy(hp); l.position.y += .2; l.rotation.y = bk.g.rotation.y;
    fx(T, ts, bk.head.localToWorld(V(0, .5, .9)), V(.2, -.1, 1).normalize()); const k = ease(seg(T, 10.3, 10.8)); goldify(l, k); sp(T, l.position.x, l.position.y - .5, l.position.z, k, .8); if (k > .9) bk.setFace('shock');
    const u = ease(seg(T, 8.93, 11.1)); look(sh.camera, lerp(5, 2.5, u), lerp(4.6, 4.2, u), lerp(12, 9, u), 0, 3.6, 2, shake(T, ts, .2, .4), T); sh.focus(0, 0, 2);
    return { popups: P(T, 9.0, 'THE BAKER...', '#ffffff', .13, true, 1.6).concat(P(T, 10.67, 'GOLD BREAD!', '#ffd23a', .13, true)), punch: T > 10.6 ? 10.67 : 9.0 };
  } };
});
// 7 The mailman sneezes, and his bike turns gold
S(11.10, 13.47, () => {
  const { sh, scene } = dayTown({ seed: 7 }); const m = mailman('happy'); m.g.position.set(-1.5, 0, 3.4); m.g.rotation.y = .4; scene.add(m.g); const bk = bike(scene); bk.position.set(1.6, 0, 3); const sp = sparkles(scene, 34); const fx = sneezeFX(scene);
  return { ...sh, update(T) {
    const ts = 11.85; sneezePose(m, T - ts); fx(T, ts, m.head.localToWorld(V(0, .5, .9)), V(.5, -.1, .8).normalize()); const k = ease(seg(T, 12.5, 13.0)); goldify(bk, k); sp(T, 1.6, .5, 3, k, 1.4); if (k > .9) { m.setFace('shock'); shockPose(m, T); }
    const u = ease(seg(T, 11.1, 13.47)); look(sh.camera, lerp(-4, 3, u), lerp(3.5, 4.5, u), lerp(14, 13, u), .5, 2.4, 3, shake(T, ts, .2, .4), T); sh.focus(0, 0, 3);
    return { popups: P(T, 11.2, 'THE MAILMAN...', '#ffffff', .13, true, 1.65).concat(P(T, 12.87, 'GOLD BIKE!', '#ffd23a', .13, true)), punch: T > 12.8 ? 12.87 : 11.2 };
  } };
});
// 8 Grandma sneezes… and her false teeth turn gold! – teeth shoot out, spin into camera, gold
S(13.47, 16.20, () => {
  const { sh, scene } = dayTown({ seed: 8 }); const g = grandma('happy'); g.g.position.set(0, 0, 2); scene.add(g.g); const tt = teeth(scene); const sp = sparkles(scene, 30); const fx = sneezeFX(scene); const bn = bench(scene, -4, 1, .3);
  return { ...sh, update(T) {
    const ts = 14.1; sneezePose(g, T - ts); g.g.updateMatrixWorld(true); const mouth = g.head.localToWorld(V(0, .45, .8));
    const u = seg(T, ts, 15.3); if (u <= 0) { tt.position.copy(mouth); tt.visible = false; } else { tt.visible = true; tt.position.copy(arc(mouth, V(1.2, 4.6, 5.5), 2.2, easeOut(u))); tt.rotation.set(-.3 + Math.sin(T * 9) * .2 * (1 - u), T * 7 * (1 - u), 0); }
    const k = ease(seg(T, 15.2, 15.6)); goldify(tt, k); sp(T, tt.position.x, tt.position.y - 1, tt.position.z, k, .7); if (T > 15) { g.setFace('shock'); shockPose(g, T); }
    const cu = ease(seg(T, 13.47, 16.2)); look(sh.camera, lerp(-2, .8, cu), lerp(4.6, 4.6, cu), lerp(10, 11.5, cu), lerp(0, .8, cu), lerp(3.8, 4.2, cu), lerp(2, 7, cu), shake(T, ts, .2, .4), T); sh.focus(0, 0, 2);
    return { popups: P(T, 13.5, 'GRANDMA...', '#ff8fab', .13, true, 1.95).concat(P(T, 15.47, 'GOLD TEETH!', '#ffd23a', .13, true)), punch: T > 15.4 ? 15.47 : 13.5 };
  } };
});
// 9 Gus is the janitor at the royal museum – Gus mopping the marble hall, ROYAL MUSEUM banner
S(16.20, 18.37, () => {
  const { sh, scene } = museum(); const g = gus('happy'); g.g.position.set(0, 0, -6); g.g.rotation.y = .3; scene.add(g.g); box(scene, 1.4, 1.2, 1.4, 0xf0b23a, 2.6, .6, -5.4, .2);
  return { ...sh, update(T) {
    mopPose(g, T); g.g.position.x = Math.sin(T * 1.5) * .6;
    const u = ease(seg(T, 16.2, 18.37)); look(sh.camera, lerp(5, -1, u), lerp(4.5, 7, u), lerp(10, 12, u), 0, lerp(3.6, 8, u), -10, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 16.22, 'GUS', '#3dd16b', .13, true, .6).concat(P(T, 16.83, 'THE JANITOR', '#ffffff', .13, true, .84)).concat(P(T, 17.67, 'ROYAL MUSEUM', '#ffd23a', .13, true)), punch: T > 17.6 ? 17.67 : T > 16.8 ? 16.83 : 16.22 };
  } };
});
// 10 Tonight is the queen's big gala – queen walks the red carpet, guests clap, chandelier
S(18.37, 20.17, () => {
  const { sh, scene } = museum(); const q = queen('happy'); scene.add(q.g); const d = dog(scene); d.scale.setScalar(.55);
  const gs = [0, 1, 2, 3, 4, 5].map(i => { const c = guest('happy', i); c.g.position.set((i % 2 ? 1 : -1) * (6 + (i >> 1) * 2.4), 0, -6 + (i >> 1) * 5); c.g.rotation.y = (i % 2 ? -1 : 1) * 1.2; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const z = lerp(-14, -2, seg(T, 18.37, 20.17)); q.g.position.set(0, 0, z); runPose(q, T * 6, .25); d.position.set(1.8, 0, z + .5); dogWag(d, T);
    gs.forEach((c, i) => { idlePose(c, T + i); const k = Math.sin(T * 14 + i); c.armL.rotation.x = -1.3; c.armR.rotation.x = -1.3; c.armL.rotation.y = .5 + k * .3; c.armR.rotation.y = -.5 - k * .3; });
    const u = ease(seg(T, 18.37, 20.17)); look(sh.camera, lerp(-3, 2, u), lerp(9, 5.5, u), z + lerp(16, 12, u), 0, 3.5, z, 0, T); sh.focus(0, 0, z);
    return { popups: P(T, 18.4, 'TONIGHT...', '#ffffff', .13, true, 1.0).concat(P(T, 19.43, 'ROYAL GALA!', '#ffd23a', .13, true)), punch: T > 19.4 ? 19.43 : 18.4 };
  } };
});
// 11 But Gus is allergic to flowers – close-up: Gus's red nose twitches and swells
S(20.17, 22.00, () => {
  const { sh, scene } = museum(); const g = gus('tired'); g.g.position.set(0, 0, 0); scene.add(g.g);
  return { ...sh, update(T) {
    idlePose(g, T, .2); const k = seg(T, 20.4, 21.9); g.nose.scale.setScalar(1 + k * .9 + Math.sin(T * 30) * .08 * k); g.head.rotation.x = -k * .15; g.nose.position.y = .52 + Math.sin(T * 25) * .03 * k;
    const u = ease(seg(T, 20.17, 22)); look(sh.camera, lerp(1.5, .5, u), 4.75, lerp(7, 4.8, u), 0, 4.65, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 20.2, 'BUT...', '#ffffff', .13, true, .45).concat(P(T, 20.67, 'ALLERGIC!', '#ff7b7b', .13, true)), punch: T > 20.6 ? 20.67 : 20.2 };
  } };
});
// 12 …and the museum is full of roses! – vases of roses everywhere, pollen drifts to Gus's nose
S(22.00, 23.50, () => {
  const { sh, scene } = museum(); const g = gus('shock'); g.g.position.set(-3, 0, 4); g.g.rotation.y = .6; scene.add(g.g); vase(scene, 0, 2, 1.1); vase(scene, 3, -2, 1); vase(scene, -5, -3, 1.2); const pl = pollen(scene);
  return { ...sh, update(T) {
    idlePose(g, T, .2); g.nose.scale.setScalar(1.9 + Math.sin(T * 30) * .1); pl(T, V(0, 5, 2), V(-3, 4.6, 4.8), 3);
    const u = ease(seg(T, 22, 23.5)); look(sh.camera, lerp(6, 3, u), lerp(7, 5.5, u), lerp(14, 13, u), -1, 4.2, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 22.73, 'ROSES!', '#ff3a5a', .13, true), punch: 22.73 };
  } };
});
// 13 Achoo! – giant sneeze, puff cloud + shockwave
S(23.50, 24.33, () => {
  const { sh, scene } = museum(); const g = gus('shock'); g.g.position.set(0, 0, 0); g.g.rotation.y = -.5; scene.add(g.g); const fx = sneezeFX(scene, 22);
  return { ...sh, update(T) {
    sneezePose(g, T - 23.55); g.nose.scale.setScalar(1.9); g.g.updateMatrixWorld(true); fx(T, 23.55, g.head.localToWorld(V(0, .5, .9)), V(-.45, -.1, .9).normalize(), 1.3);
    look(sh.camera, lerp(-4, -4.6, seg(T, 23.5, 24.33)), 4.4, 8, 0, 4.2, 0, shake(T, 23.55, .45, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, 23.5, 'ACHOO!', '#ffffff', .13, true), punch: 23.52, speed: .7 };
  } };
});
// 14 The queen's little dog turns gold! – the corgi freezes into gold, queen gasps
S(24.33, 26.30, () => {
  const { sh, scene } = museum(); const q = queen('shock'); q.g.position.set(-2.5, 0, -1); q.g.rotation.y = .5; scene.add(q.g); const d = dog(scene); d.position.set(1.6, 0, 1); d.rotation.y = -.7; d.scale.setScalar(.7); const sp = sparkles(scene, 40);
  return { ...sh, update(T) {
    const k = ease(seg(T, 24.7, 25.7)); goldify(d, k); dogWag(d, T, 1 - k); sp(T, 1.6, .6, 1, k, 1.1); if (k > .5) shockPose(q, T); else idlePose(q, T);
    const u = ease(seg(T, 24.33, 26.3)); look(sh.camera, lerp(2, -1, u), lerp(3.5, 4.5, u), lerp(11, 10, u), 0, 2.6, 0, shake(T, 25.7, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 24.35, "THE QUEEN'S DOG...", '#ffffff', .13, true, 1.35).concat(P(T, 25.7, 'GOLD!', '#ffd23a', .13, true)), punch: T > 25.65 ? 25.7 : 24.35 };
  } };
});
// 15 Achoo! – second sneeze, low angle, guests blown back
S(26.30, 27.10, () => {
  const { sh, scene } = museum(); const g = gus('shock'); g.g.rotation.y = .4; scene.add(g.g); const fx = sneezeFX(scene, 22); const gs = [0, 1, 2].map(i => { const c = guest('shock', i + 2); c.g.position.set(3 + i * 2, 0, -5 - i); c.g.rotation.y = -.6; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    sneezePose(g, T - 26.35); g.nose.scale.setScalar(1.9); g.g.updateMatrixWorld(true); fx(T, 26.35, g.head.localToWorld(V(0, .5, .9)), V(.4, -.1, -.9).normalize(), 1.3);
    gs.forEach((c, i) => { const k = seg(T, 26.5 + i * .05, 26.8); shockPose(c, T); c.g.rotation.x = -k * .4; });
    look(sh.camera, 4, 1.4, 7, 0, 4.4, -1, shake(T, 26.35, .45, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, 26.3, 'ACHOO!', '#ffffff', .13, true), punch: 26.32, speed: .7 };
  } };
});
// 16 The fire alarm turns gold and starts ringing! – alarm on the column goes gold, bell shakes, red light, guests run
S(27.10, 29.33, () => {
  const { sh, scene } = museum(); const fa = fireAlarm(scene, 6, 6, -25.7); const sp = sparkles(scene, 30);
  const gs = [0, 1, 2, 3].map(i => { const c = guest('shock', i); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const k = ease(seg(T, 27.6, 28.1)); goldify(fa.g, k); sp(T, 6, 4.5, -25, k, 1.2); const ring = T > 28.27; fa.bell.rotation.z = ring ? Math.sin(T * 60) * .15 : 0; fa.g.position.x = 6 + (ring ? Math.sin(T * 70) * .05 : 0);
    const fl = ring ? (Math.sin(T * 14) > 0 ? 1 : .1) : 0; fa.lt.material.emissiveIntensity = fl * 3; fa.pl.intensity = fl * 160;
    gs.forEach((c, i) => { const x = [-15, -11, 11, 15][i] + (ring ? (T - 28.27) * 9 * (i % 2 ? 1 : -1) : 0); c.g.position.set(x, 0, -21 + i * 1.5); c.g.rotation.y = ring ? (i % 2 ? HALF : -HALF) : Math.PI * .9; if (ring) runPose(c, T * 13 + i); else idlePose(c, T); });
    const u = ease(seg(T, 27.1, 29.33)); look(sh.camera, lerp(2, 0, u), lerp(7, 6, u), lerp(-8, -4, u), lerp(6, 3, u), lerp(6.5, 5, u), -25.7, ring ? .12 : 0, T); sh.focus(0, 0, -20);
    return { popups: P(T, 27.3, 'FIRE ALARM...', '#ffffff', .13, true, 1.35).concat(P(T, 28.67, 'RING RING!', '#ff3a3a', .13, true)), punch: T > 28.6 ? 28.67 : 27.3, flash: fl * .08, flashColor: '255,0,0' };
  } };
});
// 17 CTA 1 – Comment "ACHOO" – Gus points at the viewer, golden dog beside him
S(29.33, 31.87, () => {
  const { sh, scene } = museum(); const g = gus('grin'); scene.add(g.g); const d = dog(scene); d.position.set(2.8, 0, 1); d.scale.setScalar(.6); d.rotation.y = -.4; goldify(d, 1); const sp = sparkles(scene, 20);
  return { ...sh, update(T) {
    pointPose(g, T); g.nose.scale.setScalar(1.6); sp(T, 2.8, .4, 1, 1, .8); if (T > 30.9 && T < 31.3) { sneezePose(g, (T - 31.05)); }
    const u = ease(seg(T, 29.33, 31.87)); look(sh.camera, lerp(1.5, .5, u), lerp(4.2, 4.6, u), lerp(10.5, 9.5, u), .8, 3.6, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 29.33, text: 'COMMENT "ACHOO"', sub: 'do you sneeze a lot?' }, popups: P(T, 29.67, 'ACHOO!', '#ffd23a', .13, true), punch: 29.35 };
  } };
});
// 18 Then the lights go out. – chandelier flickers, hall goes black, glowing eyes
S(31.87, 33.27, () => {
  const m = museum(); const { sh, scene } = m; const gs = [0, 1, 2].map(i => { const c = guest('shock', i); c.g.position.set(-4 + i * 4, 0, -4); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const fl = T < 32.6 ? (Math.sin(T * 50) > .3 ? 0 : .5) : 1; m.dark(T < 32.3 ? 0 : fl); gs.forEach((c, i) => shockPose(c, T + i));
    const u = ease(seg(T, 31.87, 33.27)); look(sh.camera, 0, lerp(5, 9, u), lerp(14, 16, u), 0, lerp(4, 12, u), -6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 32.33, 'LIGHTS OUT!', '#ffffff', .13, true), punch: 32.33, vignette: T > 32.6 ? .6 : .2 };
  } };
});
// 19 A masked thief grabs the royal crown – flashlight on the display case, thief lifts the crown
S(33.27, 34.93, () => {
  const m = museum({ vases: false }); const { sh, scene } = m; m.dark(.85); const dc = displayCase(scene, 0, -10); const t = thief('grin'); t.g.position.set(0, 0, -12.6); scene.add(t.g);
  const spot = new THREE.SpotLight(0xffffff, 1200, 60, .3, .4); spot.position.set(6, 16, 4); spot.target.position.set(0, 4.5, -9); scene.add(spot); scene.add(spot.target);
  return { ...sh, update(T) {
    const u = ease(seg(T, 33.9, 34.6)); idlePose(t, T, .2); t.armL.rotation.x = t.armR.rotation.x = -lerp(1.3, 2.9, u); dc.gl.position.y = 5 + u * 3.2; dc.cr.position.y = 4.3 + u * 2.6; dc.cr.position.z = -u * 1.4; if (u > .9) t.setFace('happy');
    const cu = ease(seg(T, 33.27, 34.93)); look(sh.camera, lerp(5, 2.5, cu), lerp(6.5, 6, cu), lerp(2, 0, cu), 0, 5, -11, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 33.4, 'MASKED THIEF!', '#ff3a3a', .13, true, 1.25).concat(P(T, 34.67, 'THE CROWN!', '#ffd23a', .13, true)), punch: T > 34.6 ? 34.67 : 33.4, vignette: .45 };
  } };
});
// 20 …and runs to his van! – thief bursts out of the museum doors toward a "totally normal van"
S(34.93, 36.27, () => {
  const { sh, scene } = nightStreet(); const t = thief('grin'); scene.add(t.g); const cr = crown(.9); scene.add(cr); const v = van(scene); v.position.set(12, 0, 8);
  return { ...sh, update(T) {
    const u = seg(T, 34.93, 36.27); const p = V(lerp(0, 8.5, u), 0, lerp(-10, 5, u)); t.g.position.copy(p); t.g.rotation.y = Math.atan2(8.5, 15); runPose(t, T * 14); t.armR.rotation.x = -2.6; t.g.updateMatrixWorld(true); cr.position.copy(t.armR.localToWorld(V(0, -2.2, 0)));
    const cu = ease(u); look(sh.camera, lerp(-8, -4, cu), lerp(5, 4.5, cu), lerp(18, 20, cu), p.x + 2, 3, p.z, .05, T); sh.focus(p.x, 0, p.z);
    return { popups: P(T, 35.6, 'TO THE VAN!', '#ffffff', .13, true), punch: 35.6, speed: .4 };
  } };
});
// 21 Gus chases him through the dinosaur hall – side tracking past a T-rex skeleton, the jaw snaps
S(36.27, 38.03, () => {
  const { sh, scene } = museum({ vases: false, chand: false, sun: 1.2, hemi: 1.0, pl: 90 }); const dn = dino(scene, 4, -10, 1.1); const t = thief('grin'); const g = gus('determined'); scene.add(t.g); scene.add(g.g); const cr = crown(.9); scene.add(cr);
  return { ...sh, update(T) {
    const x = lerp(-18, 16, seg(T, 36.27, 38.03)); t.g.position.set(x + 4, 0, 2); g.g.position.set(x - 1, 0, 2); t.g.rotation.y = g.g.rotation.y = HALF; runPose(t, T * 14); runPose(g, T * 14 + 1); g.mop.visible = true; g.armR.rotation.x = -1.8;
    t.armR.rotation.x = -2.6; t.g.updateMatrixWorld(true); cr.position.copy(t.armR.localToWorld(V(0, -2.2, 0))); dn.jaw.rotation.z = -Math.abs(Math.sin(T * 6)) * .4;
    look(sh.camera, x + 1, 5, 17, x + 1.5, 4.5, -2, .06, T); sh.focus(x, 0, 0);
    return { popups: P(T, 36.53, 'CHASE!', '#ffffff', .13, true, .67).concat(P(T, 37.2, 'DINOSAUR HALL!', '#9fe0ff', .13, true)), punch: T > 37.15 ? 37.2 : 36.53, speed: .6 };
  } };
});
// 22 …past the mummy – the mummy pops its arms out as they run by
S(38.03, 38.83, () => {
  const { sh, scene } = museum({ vases: false, chand: false, wall: 0xd9b98a, sun: 1.2, hemi: 1.0, pl: 90 }); const mc = mummyCase(scene, 0, -6); const t = thief('shock'); const g = gus('determined'); scene.add(t.g); scene.add(g.g);
  return { ...sh, update(T) {
    const x = lerp(-9, 9, seg(T, 38.03, 38.83)); t.g.position.set(x + 3, 0, 0); g.g.position.set(x - 1.5, 0, 0); t.g.rotation.y = g.g.rotation.y = HALF; runPose(t, T * 14); runPose(g, T * 14 + 1);
    const k = ease(seg(T, 38.2, 38.5)); idlePose(mc.m, T, .2); mc.m.armL.rotation.x = mc.m.armR.rotation.x = -HALF * k; mc.m.head.rotation.z = Math.sin(T * 10) * .2 * k;
    look(sh.camera, x * .4, 4, 13, x * .5, 4, -3, .05, T); sh.focus(0, 0, -3);
    return { popups: P(T, 38.3, 'MUMMY!', '#f3d29a', .13, true), punch: 38.3, speed: .5 };
  } };
});
// 23 …and down the gold– golden stairs! – both slide down a grand golden staircase
S(38.83, 40.47, () => {
  const { sh, scene } = museum({ vases: false, chand: false }); const gm = M(0xffc531, { metalness: .55, roughness: .22, emissive: 0x7a4f00, emissiveIntensity: .5 });
  for (let i = 0; i < 14; i++) box(scene, 12, .8 * (14 - i), 1.6, gm, 0, .4 * (14 - i), -14 + i * 1.6, .05); [-6.4, 6.4].forEach(x => { const r = box(scene, .5, .5, 23, gm, x, 7.5, -3.5, .2); r.rotation.x = -.46; });
  const t = thief('shock'); const g = gus('determined'); scene.add(t.g); scene.add(g.g);
  return { ...sh, update(T) {
    const u = seg(T, 38.83, 40.47); const zt = lerp(-11, 9, u), zg = lerp(-14, 5, u); const h = z => Math.max(0, .8 * (14 - (z + 14) / 1.6)) + .1;
    t.g.position.set(1.5, h(zt), zt); g.g.position.set(-1.5, h(zg), zg); runPose(t, T * 16); runPose(g, T * 16 + 1); t.g.rotation.y = g.g.rotation.y = 0; g.mop.visible = true; g.armR.rotation.x = -1.6;
    look(sh.camera, 6, lerp(13, 6, u), zt + 12, 0, lerp(8, 3, u), zt - 2, .06, T); sh.focus(0, 0, zt);
    return { popups: P(T, 39.47, 'GOLDEN STAIRS!', '#ffd23a', .13, true), punch: 39.47, speed: .5 };
  } };
});
// 24 The thief jumps into his van – leaps through the side door, engine starts
S(40.47, 41.93, () => {
  const { sh, scene } = nightStreet({ fx: -20 }); const v = van(scene); v.position.set(0, 0, 8); const t = thief('grin'); scene.add(t.g);
  return { ...sh, update(T) {
    const u = seg(T, 40.8, 41.4); t.g.position.copy(arc(V(-8, 0, 12), V(-1, 2, 8.6), 3, ease(u))); t.g.rotation.y = HALF; if (u < 1) { if (u > 0) jumpPose(t); else runPose(t, T * 14); } t.g.visible = u < .97;
    v.position.x = Math.sin(T * 40) * (T > 41.4 ? .05 : 0);
    const cu = ease(seg(T, 40.47, 41.93)); look(sh.camera, lerp(-6, -3, cu), lerp(4, 5, cu), lerp(24, 22, cu), -1.5, 3, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 40.87, 'JUMP IN!', '#ffffff', .13, true), punch: 40.87 };
  } };
});
// 25 Gus takes a deep breath… – low push-in, chest swells, nose glows
S(41.93, 43.43, () => {
  const { sh, scene } = nightStreet(); const g = gus('determined'); g.g.position.set(0, 0, 4); g.g.rotation.y = .4; scene.add(g.g); const pl = pollen(scene, 40);
  return { ...sh, update(T) {
    const k = ease(seg(T, 42.1, 43.3)); idlePose(g, T, .1); g.hips.scale.set(1 + k * .25, 1 + k * .12, 1 + k * .3); g.head.rotation.x = -.5 * k; g.armL.rotation.z = -.6 * k; g.armR.rotation.z = .6 * k; g.nose.scale.setScalar(1.6 + k * .8);
    pl(T, V(-6, 6, 8), g.head.localToWorld(V(0, .5, .9)), 5);
    const u = ease(seg(T, 41.93, 43.43)); look(sh.camera, lerp(3, 1.5, u), lerp(2.5, 3.6, u), lerp(14, 9.5, u), 0, 4.4, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 42.47, 'DEEP BREATH...', '#ffffff', .13, true), punch: 42.47, vignette: .4 };
  } };
});
// 26 …and sneezes! – mega sneeze toward the van, gold shockwave
S(43.43, 44.33, () => {
  const { sh, scene } = nightStreet(); const g = gus('shock'); g.g.position.set(-4, 0, 10); g.g.rotation.y = HALF; scene.add(g.g); const v = van(scene); v.position.set(7.5, 0, 9); const fx = sneezeFX(scene, 26);
  return { ...sh, update(T) {
    sneezePose(g, T - 43.5); g.nose.scale.setScalar(2); g.g.updateMatrixWorld(true); fx(T, 43.5, g.head.localToWorld(V(0, .5, .9)), V(1, -.15, 0).normalize(), 1.8);
    look(sh.camera, 0, 4.5, 30, 0, 3.6, 9, shake(T, 43.5, .5, .6), T); sh.focus(0, 0, 9);
    return { popups: P(T, 43.45, 'ACHOO!!!', '#ffd23a', .13, true), punch: 43.47, speed: .9, flash: T > 43.5 && T < 43.6 ? .5 : 0 };
  } };
});
// 27 The van turns into solid gold and can't move! – gold sweeps over the van, wheels spin, smoke, thief bangs the window
S(44.33, 46.87, () => {
  const { sh, scene } = nightStreet(); const v = van(scene); v.position.set(0, 0, 8); const sp = sparkles(scene, 50); const t = thief('shock'); t.g.position.set(3.2, 1.2, 8); t.g.rotation.y = HALF; t.g.scale.setScalar(.85); v.add; scene.add(t.g);
  const smoke = [...Array(14)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.6, 8, 6), new THREE.MeshBasicMaterial({ color: 0xbfc4cc, transparent: true })); scene.add(m); return m; });
  return { ...sh, update(T) {
    const k = ease(seg(T, 44.4, 45.3)); goldify(v, k); sp(T, 0, 1, 8, k, 3.2); spinWheels(v, T * 30); v.position.x = Math.sin(T * 50) * .04;
    smoke.forEach((m, i) => { const a = (T * 1.2 + i / 14) % 1; m.visible = T > 45.4; m.position.set(-4 + (i % 2 ? .5 : -.5) - a * 3, .6 + a * 3, 8 + (i % 3 - 1) * 1.6); m.scale.setScalar(.5 + a * 1.5); m.material.opacity = (1 - a) * .7; });
    idlePose(t, T); t.armL.rotation.x = t.armR.rotation.x = -1.6 + Math.sin(T * 16) * .3; t.visible = true;
    const u = ease(seg(T, 44.33, 46.87)); look(sh.camera, lerp(14, 6, u), lerp(5, 7, u), lerp(20, 22, u), 0, 3, 8, shake(T, 46.2, .15, .3), T); sh.focus(0, 0, 8);
    return { popups: P(T, 44.45, 'SOLID GOLD VAN!', '#ffd23a', .13, true, 1.7).concat(P(T, 46.2, "CAN'T MOVE!", '#ff3a3a', .13, true)), punch: T > 46.15 ? 46.2 : 44.45 };
  } };
});
// 28 CTA 2 – Follow now! – Gus stands on the gold van roof, waves at the viewer
S(46.87, 49.33, () => {
  const { sh, scene } = nightStreet(); const v = van(scene); v.position.set(0, 0, 8); goldify(v, 1); const g = gus('grin'); g.g.position.set(0, 6.6, 8); g.g.rotation.y = .3; scene.add(g.g); const sp = sparkles(scene, 40);
  return { ...sh, update(T) {
    sp(T, 0, 2, 8, 1, 3); idlePose(g, T); g.armR.rotation.z = 2.5 + Math.sin(T * 14) * .4; g.armL.rotation.z = -.4;
    const u = ease(seg(T, 46.87, 49.33)); const a = lerp(-.3, .4, u); look(sh.camera, Math.sin(a) * 14, 10.5, 8 + Math.cos(a) * 14, 0, 9.4, 8, 0, T); sh.focus(0, 0, 8);
    return { cta: { kind: 'follow', t0: 46.87, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 46.87 };
  } };
});
// 29 The thief runs away on foot – climbs out of the window and sprints off with the crown
S(49.33, 50.80, () => {
  const { sh, scene } = nightStreet({ fx: 20 }); const v = van(scene); v.position.set(0, 0, 8); goldify(v, 1); const t = thief('determined'); scene.add(t.g); const cr = crown(.9); scene.add(cr);
  return { ...sh, update(T) {
    const u = seg(T, 49.33, 49.8); const r = seg(T, 49.8, 50.8);
    if (u < 1) { t.g.position.copy(arc(V(1, 3.5, 10), V(-2, 0, 13), 1.5, u)); jumpPose(t, .7); } else { t.g.position.set(-2 - r * 14, 0, 13); runPose(t, T * 15); }
    t.g.rotation.y = -HALF; t.armR.rotation.x = -2.6; t.g.updateMatrixWorld(true); cr.position.copy(t.armR.localToWorld(V(0, -2.2, 0)));
    const cu = ease(seg(T, 49.33, 50.8)); look(sh.camera, lerp(6, -4, cu), 4, 26, lerp(0, -10, cu), 3, 11, 0, T); sh.focus(-5, 0, 10);
    return { popups: P(T, 50.47, 'ON FOOT!', '#ffffff', .13, true), punch: 50.47, speed: .3 };
  } };
});
// 30 He sprints into the flower garden… – fast front tracking through rose bushes
S(50.80, 52.51, () => {
  const { sh, scene } = garden({ signX: 4 }); const t = thief('determined'); scene.add(t.g); const cr = crown(.9); scene.add(cr);
  return { ...sh, update(T) {
    const x = lerp(-30, 2, seg(T, 50.8, 52.51)); t.g.position.set(x, 0, 0); t.g.rotation.y = HALF; runPose(t, T * 15); t.armR.rotation.x = -2.6; t.g.updateMatrixWorld(true); cr.position.copy(t.armR.localToWorld(V(0, -2.2, 0)));
    look(sh.camera, x + 9, 3.5, 6, x, 3.2, 0, .05, T); sh.focus(x, 0, 0);
    return { popups: P(T, 51.57, 'FLOWER GARDEN!', '#ff5fa2', .13, true), punch: 51.57, speed: .6 };
  } };
});
// 31 …and stops. – thief skids to a stop among the roses, dramatic hold
S(52.51, 53.51, () => {
  const { sh, scene } = garden(); const t = thief('shock'); t.g.position.set(0, 0, 0); t.g.rotation.y = .6; scene.add(t.g); const cr = crown(.9); scene.add(cr); const pl = pollen(scene, 50);
  return { ...sh, update(T) {
    idlePose(t, T, .1); t.armR.rotation.x = -.9; t.g.updateMatrixWorld(true); cr.position.copy(t.armR.localToWorld(V(0, -2.2, .2))); pl(T, V(0, 2, -6), V(0, 4.6, .8), 6);
    const u = ease(seg(T, 52.51, 53.51)); look(sh.camera, lerp(5, 4, u), lerp(3, 3.6, u), lerp(12, 10, u), 0, 3.4, 0, shake(T, 52.73, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 52.73, 'STOP.', '#ffffff', .13, true), punch: 52.73, vignette: .55 };
  } };
});
// 32 His nose starts to tickle. – extreme close-up, pollen swirls into the nose, nose twitches
S(53.51, 54.97, () => {
  const { sh, scene } = garden(); const t = thief('tired'); t.g.position.set(0, 0, 0); scene.add(t.g); const pl = pollen(scene, 50);
  return { ...sh, update(T) {
    idlePose(t, T, .1); const k = seg(T, 53.8, 54.9); t.nose.scale.setScalar(1 + k * .8 + Math.sin(T * 32) * .1 * k); t.head.rotation.x = -k * .2; t.g.updateMatrixWorld(true); pl(T, V(2, 4, 3), t.head.localToWorld(V(0, .5, .8)), 2);
    const u = ease(seg(T, 53.51, 54.97)); look(sh.camera, lerp(1.2, .4, u), 4.8, lerp(5.4, 4.2, u), 0, 4.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 54.2, 'TICKLE...', '#ffe14a', .13, true), punch: 54.2, vignette: .6 };
  } };
});
// 33 The thief is allergic too! – shock face, eyes water, crown shakes
S(54.97, 56.37, () => {
  const { sh, scene } = garden(); const t = thief('shock'); t.g.position.set(0, 0, 0); t.g.rotation.y = -.3; scene.add(t.g); const cr = crown(.9); scene.add(cr);
  return { ...sh, update(T) {
    shockPose(t, T); t.nose.scale.setScalar(1.8 + Math.sin(T * 30) * .1); sneezePose; t.g.updateMatrixWorld(true); cr.position.copy(t.armR.localToWorld(V(0, -2.2, 0))); cr.rotation.z = Math.sin(T * 30) * .2;
    const u = ease(seg(T, 54.97, 56.37)); look(sh.camera, lerp(-3, -1, u), lerp(4, 4.6, u), lerp(11, 9, u), 0, 4.2, 0, shake(T, 55.33, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 55.33, 'ALLERGIC TOO!', '#ff3a3a', .13, true), punch: 55.33 };
  } };
});
// 34 Achoo! – the thief sneezes
S(56.37, 57.07, () => {
  const { sh, scene } = garden(); const t = thief('shock'); t.g.rotation.y = .5; scene.add(t.g); const fx = sneezeFX(scene, 22);
  return { ...sh, update(T) {
    sneezePose(t, T - 56.42); t.nose.scale.setScalar(1.8); t.g.updateMatrixWorld(true); fx(T, 56.42, t.head.localToWorld(V(0, .5, .9)), V(.5, -.1, .85).normalize(), 1.4);
    look(sh.camera, 5, 4.2, 8, 0, 4, 0, shake(T, 56.42, .45, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, 56.37, 'ACHOO!', '#ffffff', .13, true), punch: 56.39, speed: .7 };
  } };
});
// 35 He turns himself into a golden statue! – gold creeps up from the shoes to the head, freezes mid-sneeze
S(57.07, 59.27, () => {
  const { sh, scene } = garden(); const t = thief('shock'); t.g.rotation.y = .3; scene.add(t.g); const cr = crown(.9); scene.add(cr); const sp = sparkles(scene, 50);
  return { ...sh, update(T) {
    if (!t.g.userData.posed) { sneezePose(t, .05); t.armR.rotation.x = -2.4; t.g.userData.posed = true; } t.g.updateMatrixWorld(true); cr.position.copy(t.armR.localToWorld(V(0, -2.2, 0)));
    const sw = lerp(-.5, 8.5, ease(seg(T, 57.3, 58.6))); goldify(t.g, 0, sw); sp(T, 0, Math.max(0, sw - 2), 0, seg(T, 57.3, 57.6), 1.3);
    const u = ease(seg(T, 57.07, 59.27)); look(sh.camera, lerp(4, 7, u), lerp(2, 5, u), lerp(9, 11, u), 0, lerp(2, 4, u), 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 57.2, 'HE TURNS...', '#ffffff', .13, true, 1.09).concat(P(T, 58.29, 'GOLDEN STATUE!', '#ffd23a', .13, true)), punch: T > 58.25 ? 58.29 : 57.2 };
  } };
});
// 36 Now the statue stands in the museum – golden thief on a pedestal, guests take photos
S(59.27, 60.83, () => {
  const { sh, scene } = museum(); box(scene, 3.4, 2, 3.4, 0x2b2b2b, 0, 1, -6, .1); const t = thief('shock'); t.g.position.set(0, 2, -6); t.g.rotation.y = .2; scene.add(t.g); sneezePose(t, .05); goldify(t.g, 1);
  const pl = sign('THE THIEF', 3, .8, '#ffd23a', '#2b2b2b', { border: '#2b2b2b' }); pl.position.set(0, 1.2, -4.25); scene.add(pl);
  const gs = [0, 1, 2, 3].map(i => { const c = guest('love', i); c.g.position.set([-6.5, -4, 4, 6.5][i], 0, 0 + (i % 2)); c.g.rotation.y = Math.PI + (i < 2 ? .5 : -.5); scene.add(c.g); return c; }); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    gs.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.x = c.armR.rotation.x = -1.4; }); sp(T, 0, 3, -6, 1, 1.4); const fl = (T * 2.3) % 1 < .08 ? .3 : 0;
    const u = ease(seg(T, 59.27, 60.83)); look(sh.camera, lerp(4, 1.5, u), lerp(8, 7, u), lerp(11, 10, u), 0, 4.8, -6, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 60.37, 'IN THE MUSEUM!', '#ffd23a', .13, true), punch: 60.37, flash: fl };
  } };
});
// 37 …and the queen made Gus a knight. – queen taps Gus's shoulders with a sword, confetti
S(60.83, 62.60, () => {
  const { sh, scene } = museum(); const q = queen('happy'); q.g.position.set(2.2, 0, -1); q.g.rotation.y = -HALF * .8; scene.add(q.g); const g = gus('love'); g.g.position.set(-1.6, 0, 0); g.g.rotation.y = HALF * .6; scene.add(g.g);
  const sw = new THREE.Group(); q.armR.add(sw); sw.position.set(0, -1.9, 0); box(sw, .25, 4, .1, 0xdfe6ee, 0, -2, 0, .03); box(sw, 1.2, .25, .25, 0xffc531, 0, 0, 0, .05);
  const d = dog(scene); d.position.set(4, 0, 2); d.scale.setScalar(.55); d.rotation.y = -.6; goldify(d, 1); const cf = confettiSystem(scene, 60, V(0, 9, 0));
  return { ...sh, update(T) {
    idlePose(q, T, .2); q.armR.rotation.x = -1.7 + Math.sin(T * 5) * .25; q.armR.rotation.z = .5;
    idlePose(g, T, .2); g.hips.position.y = 1.3; g.legL.rotation.x = -HALF; g.legR.rotation.x = .3; if (T > 62.0) { g.hips.position.y = 2; cheerPose(g, T); }
    cf(Math.max(0, T - 62.0));
    const u = ease(seg(T, 60.83, 62.6)); look(sh.camera, lerp(-1, 1, u), lerp(4.2, 4.6, u), lerp(12, 11, u), .2, 3.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 60.85, 'THE QUEEN...', '#ffffff', .13, true, 1.15).concat(P(T, 62.03, 'SIR GUS!', '#ffd23a', .13, true)), punch: T > 62 ? 62.03 : 60.85 };
  } };
});
// 38 Would you want this power? – Gus with the knight's sash turns to the viewer
S(62.60, 63.77, () => {
  const { sh, scene } = museum(); const g = gus('grin'); scene.add(g.g); const s = box(g.hips, .4, 2.4, 1.08, 0x2f7bd8, 0, 1.0, 0, .05); s.rotation.z = .6; const sp = sparkles(scene, 24);
  return { ...sh, update(T) {
    idlePose(g, T); g.armL.rotation.z = -1.0; g.armR.rotation.z = 1.0; g.armL.rotation.x = -.6; g.armR.rotation.x = -.6; g.head.rotation.z = Math.sin(T * 3) * .12; sp(T, 0, 3, 0, 1, 2);
    const u = ease(seg(T, 62.6, 63.77)); look(sh.camera, lerp(.8, -.4, u), 4.4, lerp(10.5, 9.5, u), 0, 3.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 62.62, 'WOULD YOU WANT THIS POWER?', '#ffd23a', .13, true), punch: 62.62 };
  } };
});
// 39 Follow for part two! – crane up over the gala, golden statue, confetti, end card
S(63.77, 67.6, () => {
  const { sh, scene } = museum(); box(scene, 3.4, 2, 3.4, 0x2b2b2b, 0, 1, -8, .1); const t = thief('shock'); t.g.position.set(0, 2, -8); scene.add(t.g); sneezePose(t, .05); goldify(t.g, 1);
  const g = gus('grin'); g.g.position.set(-2.5, 0, -2); scene.add(g.g); const q = queen('happy'); q.g.position.set(2.5, 0, -2); scene.add(q.g); const d = dog(scene); d.position.set(4.5, 0, -1); d.scale.setScalar(.55); goldify(d, 1);
  const gs = [0, 1, 2, 3, 4, 5].map(i => { const c = guest('grin', i); c.g.position.set(-10 + i * 4, 0, 4 + (i % 2) * 2); scene.add(c.g); return c; }); const cf = confettiSystem(scene, 80, V(0, 14, -2));
  return { ...sh, update(T) {
    cheerPose(g, T); cheerPose(q, T + .3); gs.forEach((c, i) => cheerPose(c, T + i * .2)); cf((T - 63.8) % 2.6);
    const u = seg(T, 63.77, 67.6); look(sh.camera, lerp(8, 5, u), lerp(6, 13, u), lerp(20, 24, u), 0, 4, -3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 63.79, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.1), endcard: T - 64.8, punch: 63.79 };
  } };
});
