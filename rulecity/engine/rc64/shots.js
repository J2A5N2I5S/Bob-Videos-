// RC64 – In a town where the last person to finish dinner has to wash every dish in town (mailman eats his soup in two seconds, kids slurp spaghetti like vacuum cleaners, dogs eat with a stopwatch; Grandpa Lou, the slowest eater in history – one pea, chew chew chew; the siren: dinner is over, one meatball left; trucks dump a dish mountain taller than the clock tower; Lou pours the whole bottle of soap – BLOOP – a soap flood rolls through town, cars float, the mayor in his bathtub, the baker on a pizza tray; Lou dish-surfs down Main Street, past the bakery, under the bridge, over the fountain, the wave crashes into the park and every dish is sparkling clean – twist: Lou eats slowly on purpose, he loves bubble baths). Timed to rc64/words.json (voice atempo 1.26)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, sign, ground, patch, vehicle, makeShell, look, confettiSystem } from '../kit.js';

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
const FH = 1.4; // flood surface height

// ---------- characters ----------
function lou(f = 'happy') {
  const c = makeChar({ skin: SKINS.pale, shirt: 0x8ecae6, vest: 0xa0522d, pants: 0x7f8c8d, hair: 'bald', face: f, mustache: true, shoes: 0x5a3825 });
  box(c.head, .28, .55, 1.0, 0xf2f2f2, -.7, 1.0, -.1, .1); box(c.head, .28, .55, 1.0, 0xf2f2f2, .7, 1.0, -.1, .1); box(c.head, 1.45, .45, .28, 0xf2f2f2, 0, 1.0, -.62, .1);
  box(c.head, .42, .12, .08, 0xf2f2f2, -.3, 1.12, .69, .03); box(c.head, .42, .12, .08, 0xf2f2f2, .3, 1.12, .69, .03);
  box(c.hips, .9, .14, .1, 0xffd23a, -.45, 1.55, .56, .02); // napkin? small pocket
  return c;
}
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function kid(f = 'grin', i = 0, s = .65) { const c = townie(f, i + 2); c.g.scale.setScalar(s); return c; }
function mailman(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, shoes: 0x8a5a35 }); box(c.hips, .5, 1.4, 1.5, 0x8a5a35, -1.35, .5, 0, .15); return c; }
function mayor(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0x8e44ad, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true, tie: 0xffd23a }); const sash = box(c.hips, .4, 2.4, 1.08, 0xffd23a, 0, 1.0, 0, .05); sash.rotation.z = .6; return c; }
function baker(f = 'grin') { const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, pants: 0x2b2b2b, hair: 'bald', face: f, shoes: 0x2b2b2b }); box(c.head, 1.3, .3, 1.3, 0xffffff, 0, 1.4, 0, .1); const t = new THREE.Mesh(new THREE.CylinderGeometry(.85, .65, 1.1, 14), M(0xffffff)); t.position.y = 2.05; c.head.add(t); box(c.hips, 1.9, 1.6, .1, 0xf0f0f0, 0, .6, .55, .04); return c; }
function dog() {
  const g = new THREE.Group(); const fur = 0xd9a05b;
  box(g, 1.4, 1.2, 2.6, fur, 0, 1.4, 0, .3); const head = new THREE.Group(); head.position.set(0, 2.2, 1.5); g.add(head); box(head, 1.2, 1.1, 1.1, fur, 0, 0, 0, .3); box(head, .7, .5, .6, 0xf3d2b0, 0, -.25, .6, .15); box(head, .25, .2, .1, 0x111111, 0, -.05, .92, .04);
  [-.3, .3].forEach(x => { box(head, .16, .2, .06, 0x111111, x, .2, .56, .03); box(head, .35, .7, .2, 0x8a5a35, x * 2, .35, -.2, .08); });
  [[-.45, .9], [.45, .9], [-.45, -.9], [.45, -.9]].forEach(([x, z]) => box(g, .4, .9, .4, fur, x, .45, z, .1));
  const tail = box(g, .25, .25, 1, fur, 0, 1.8, -1.6, .08); tail.rotation.x = .7;
  return { g, head, tail };
}

// poses
function sitPose(c) { resetPose(c); c.legL.rotation.x = -HALF; c.legR.rotation.x = -HALF; }
function surfPose(c, T) { resetPose(c); c.legL.rotation.z = -.3; c.legR.rotation.z = .3; c.armL.rotation.z = -1.3 + Math.sin(T * 5) * .2; c.armR.rotation.z = 1.3 - Math.sin(T * 5 + 1) * .2; c.hips.position.y = 1.85 + Math.sin(T * 4) * .08; c.hips.rotation.z = Math.sin(T * 3) * .08; }
function shockPose(c, T) { idlePose(c, T, .3); c.armL.rotation.z = -2.3; c.armR.rotation.z = 2.3; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55 + Math.sin(T * 10) * .06; }
function eatPose(c, T, sp = 1) { sitPose(c); c.armR.rotation.x = -1.2 - Math.abs(Math.sin(T * 6 * sp)) * .9; c.armL.rotation.x = -.9; }
function chew(c, T, k = 1, sp = 9) { const s = Math.max(0, Math.sin(T * sp)); c.faceMesh.scale.y = 1 - k * .14 * s; c.faceMesh.position.y = .66 - k * .05 * s; c.head.rotation.x = k * .05 * s; }

// ---------- props / FX ----------
const foamM = () => new THREE.MeshStandardMaterial({ color: 0xf6fcff, roughness: .3, emissive: 0xa8dcff, emissiveIntensity: .14 });
function plate(parent, r = 1, dirty = 0, col = 0x4f7fd9) {
  const g = new THREE.Group(); parent.add(g);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .78, r * .16, 28), M(0xffffff, { roughness: .25 })); p.castShadow = true; p.receiveShadow = true; g.add(p);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * .92, r * .05, 6, 28), M(col)); rim.rotation.x = HALF; rim.position.y = r * .085; g.add(rim);
  if (dirty) { const r2 = rng(Math.round(r * 100)); for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(r * (.15 + r2() * .2), 10), M([0xb5652b, 0xd6332f, 0x8a5a35][i])); s.rotation.x = -HALF; s.position.set((r2() - .5) * r, r * .09, (r2() - .5) * r); g.add(s); } }
  return g;
}
function bowl(parent, r = 1, soup = 0xf0a030) { const g = new THREE.Group(); parent.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .6, r * .8, 20, 1, true), M(0xffffff, { side: THREE.DoubleSide })); b.position.y = r * .4; g.add(b); box(g, r * 1.2, .1, r * 1.2, 0xffffff, 0, .05, 0, .3); const s = new THREE.Mesh(new THREE.CircleGeometry(r * .95, 20), M(soup)); s.rotation.x = -HALF; s.position.y = r * .7; g.add(s); g.userData.soup = s; return g; }
function fork(parent) { const g = new THREE.Group(); parent.add(g); box(g, .12, 1.5, .06, 0xd8dde6, 0, 0, 0, .02); for (let i = -1; i <= 1; i++) box(g, .04, .45, .04, 0xd8dde6, i * .06, .95, 0, .01); return g; }
function stopwatch(parent, r = .8) {
  const g = new THREE.Group(); parent.add(g); const t = canvasTex(128, 128, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.fillRect(64 + Math.sin(a) * 48 - 3, 64 - Math.cos(a) * 48 - 6, 6, 12); } });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.15, r * .4, 24), M(0xe8322c)); body.rotation.x = HALF; g.add(body);
  const f = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 })); f.position.z = r * .21; g.add(f);
  box(g, r * .35, r * .4, r * .35, 0xd8dde6, 0, r * 1.35, 0, .05); const hand = new THREE.Group(); hand.position.z = r * .25; g.add(hand); box(hand, r * .08, r * .8, .03, 0xd6332f, 0, r * .38, 0, .01);
  g.userData.set = (k) => { hand.rotation.z = -k * PI * 2; }; return g;
}
function table(scene, x, z, w, d = 3.4, y = 2.75) { box(scene, w, .3, d, 0xffffff, x, y, z, .05); box(scene, w + .2, .9, .05, 0xe8322c, x, y - .4, z + d / 2, .02); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(scene, .3, y, .3, 0x8a5a35, x + a * (w / 2 - .4), y / 2, z + b * (d / 2 - .4), .05)); return y + .15; }
function chair(scene, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(g, 2, .3, 2, 0x8a5a35, 0, 1.45, 0, .05); box(g, 2, 2.6, .3, 0x8a5a35, 0, 2.9, -.9, .05); [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]].forEach(([a, b]) => box(g, .25, 1.45, .25, 0x6d4c41, a, .72, b, .03)); return g; }
function seat(scene, c, x, z, ry = 0) { chair(scene, x, z, ry); c.g.position.set(x, .3, z); c.g.rotation.y = ry; scene.add(c.g); sitPose(c); }
// iridescent bubbles rising
function bubbles(scene, n = 30, s = 1) { const r = rng(n * 7); const mats = [0xcfefff, 0xffd6f5, 0xd6ffe8].map(c => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: .5, roughness: .05, metalness: .2, emissive: c, emissiveIntensity: .15 })); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mats[i % 3]); scene.add(m); ps.push({ m, a: r() * 6.28, rr: r(), h: r(), sz: .3 + r() * .7, sp: .5 + r() }); } return (T, x, y, z, w = 6, h = 8, k = 1) => ps.forEach(p => { p.m.visible = k > 0; const u = (p.h + T * p.sp * .25) % 1; p.m.position.set(x + Math.cos(p.a + T * .5) * p.rr * w, y + u * h, z + Math.sin(p.a + T * .5) * p.rr * w); p.m.scale.setScalar(p.sz * s * k * (1 - u * .3)); }); }
function sparkles(scene, n = 30, col = [0xffe066, 0xffffff, 0x8fe3ff]) { const r = rng(n * 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.25 + r() * .25, 0), new THREE.MeshBasicMaterial({ color: col[i % col.length] })); scene.add(m); ps.push({ m, a: r() * 6.28, rr: 1 + r() * 3, h: r() * 6, sp: 1 + r() * 2 }); } return (T, x, y, z, k = 1, w = 1) => ps.forEach(p => { p.m.visible = k > 0; const a = p.a + T * p.sp * 2; p.m.position.set(x + Math.cos(a) * p.rr * w * k, y + ((p.h + T * p.sp * 2) % 6) * k, z + Math.sin(a) * p.rr * w * k); p.m.rotation.set(T * 3, T * 4, 0); p.m.scale.setScalar(k); }); }
// foam wave front facing +x, centred at x=0, spans z ±w/2, height h; tick(T) jiggles
function foamWave(scene, w = 40, h = 16, depth = 30) {
  const g = new THREE.Group(); scene.add(g); const r = rng(11); const geo = new THREE.IcosahedronGeometry(1, 1); const items = [];
  for (let z = -w / 2; z <= w / 2; z += 2.6) for (let y = 0; y <= h; y += 2.4) { const u = y / h; const fx = Math.sin(u * PI * .85) * 4 - (u > .85 ? (u - .85) * 20 : 0); for (let x = fx; x > fx - depth; x -= 3.2) { const s = 1.8 + r() * 1.6 + (x === fx ? .4 : 0); items.push({ p: V(x + (r() - .5), y + (r() - .5), z + (r() - .5)), s, ph: r() * 6 }); } }
  const im = new THREE.InstancedMesh(geo, foamM(), items.length); im.castShadow = true; im.receiveShadow = true; g.add(im); const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V(1, 1, 1);
  const tick = (T) => { items.forEach((it, i) => { const k = it.s * (1 + Math.sin(T * 4 + it.ph) * .08); sc.set(k, k, k); mm.compose(V(it.p.x + Math.sin(T * 3 + it.ph) * .2, it.p.y, it.p.z), q, sc); im.setMatrixAt(i, mm); }); im.instanceMatrix.needsUpdate = true; };
  tick(0); return { g, tick };
}
// flood surface across the whole street, with lumpy foam blobs
function flood(scene, y = FH, size = 900) {
  const t = canvasTex(256, 256, c => { c.fillStyle = '#e8f7ff'; c.fillRect(0, 0, 256, 256); const r = rng(3); for (let i = 0; i < 60; i++) { c.strokeStyle = 'rgba(120,190,240,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(r() * 256, r() * 256, 6 + r() * 18, 0, 7); c.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(90, 90);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: t, roughness: .35, emissive: 0x9fd8ff, emissiveIntensity: .12 })); m.rotation.x = -HALF; m.position.y = y; m.receiveShadow = true; scene.add(m);
  const r = rng(21); const geo = new THREE.IcosahedronGeometry(1, 1); const n = 160; const im = new THREE.InstancedMesh(geo, foamM(), n); im.castShadow = true; scene.add(im); const its = []; for (let i = 0; i < n; i++) its.push({ x: (r() - .5) * 300, z: (r() - .5) * 40, s: .8 + r() * 1.6, ph: r() * 6 });
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion();
  return (T, cx = 0, drift = 6) => { its.forEach((it, i) => { let x = ((it.x + T * drift) % 300 + 300) % 300 - 150 + cx; const s = it.s * (1 + Math.sin(T * 3 + it.ph) * .1); mm.compose(V(x, y + s * .25, it.z), q, V(s, s * .6, s)); im.setMatrixAt(i, mm); }); im.instanceMatrix.needsUpdate = true; t.offset.x = -T * .02; };
}
// a heap of dishes (instanced plates) shaped like a cone; clean: 0 dirty .. 1 sparkling
function dishMountain(scene, x, z, H = 46, R = 15, n = 900) {
  const r = rng(77); const geo = new THREE.CylinderGeometry(1.1, .85, .22, 16); const mat = new THREE.MeshStandardMaterial({ roughness: .3 }); const im = new THREE.InstancedMesh(geo, mat, n); im.castShadow = true; im.receiveShadow = true; scene.add(im);
  const dirtyC = [0xd9c49a, 0xc8a27a, 0xe0d0b0, 0xffffff, 0xd6a070, 0xc9875a].map(c => new THREE.Color(c)); const cleanC = new THREE.Color(0xffffff); const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); const items = [];
  for (let i = 0; i < n; i++) { const y = Math.pow(r(), .8) * H; const rr = (1 - y / H) * R * Math.sqrt(r()); const a = r() * 6.28; items.push({ p: V(x + Math.cos(a) * rr, y + .2, z + Math.sin(a) * rr), e: [(r() - .5) * 1.6, r() * 6, (r() - .5) * 1.6], c: dirtyC[i % 6], s: .8 + r() * .8 }); }
  items.forEach((it, i) => { e.set(...it.e); q.setFromEuler(e); mm.compose(it.p, q, V(it.s, it.s, it.s)); im.setMatrixAt(i, mm); im.setColorAt(i, it.c); });
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
  return { im, clean(k) { items.forEach((it, i) => im.setColorAt(i, it.c.clone().lerp(cleanC, k))); im.instanceColor.needsUpdate = true; mat.emissive.setHex(0xffffff); mat.emissiveIntensity = .25 * k; } };
}
function clockFace(parent, r = 3) { const g = new THREE.Group(); parent.add(g); const t = canvasTex(256, 256, (c) => { c.fillStyle = '#d4a030'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.fillStyle = '#2b2b2b'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.fillRect(128 + Math.sin(a) * 90 - 5, 128 - Math.cos(a) * 90 - 10, 10, 20); } });
  const f = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: t, roughness: .5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .2 })); g.add(f);
  const hh = new THREE.Group(); hh.position.z = .1; g.add(hh); box(hh, .1 * r, .53 * r, .1, 0x111111, 0, .23 * r, 0, .04); const mh = new THREE.Group(); mh.position.z = .15; g.add(mh); box(mh, .07 * r, .8 * r, .1, 0xd6332f, 0, .37 * r, 0, .03);
  g.userData.set = (h, min) => { mh.rotation.z = -min / 60 * PI * 2; hh.rotation.z = -((h % 12) + min / 60) / 12 * PI * 2; }; g.userData.set(8, 0); return g; }
function clockTower(scene, x, z) { box(scene, 9, 34, 9, 0xb07a45, x, 17, z, .1); box(scene, 10, 1, 10, 0xe8dcc0, x, 34.5, z, .1); const r = new THREE.Mesh(new THREE.ConeGeometry(7.5, 8, 4), M(0x3f6fa8)); r.position.set(x, 39, z); r.rotation.y = PI / 4; r.castShadow = true; scene.add(r); const ck = clockFace(scene, 3.6); ck.position.set(x, 28, z + 4.56); return ck; }
function house(scene, x, z, col = 0xf0b23a) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, 14, 10, 10, col, 0, 5, 0, .1); const roof = new THREE.Mesh(new THREE.ConeGeometry(10.5, 6, 4), M(0xc0392b)); roof.rotation.y = PI / 4; roof.position.y = 13; roof.scale.set(1, 1, .75); roof.castShadow = true; g.add(roof); box(g, 3, 5.4, .3, 0x6d4c41, -3.5, 2.7, 5.05, .05); const win = box(g, 4.2, 3.4, .3, 0x203048, 3, 6, 5.05, .05); box(g, 4.8, .35, .5, 0xffffff, 3, 4.2, 5.2, .05); const sg = sign("LOU'S HOUSE", 6, 1.3, '#ffffff', '#c0392b', { border: '#c0392b' }); sg.position.set(-3.5, 6.4, 5.25); g.add(sg); return { g, win: V(x + 3, 6, z + 5.2) }; }
function siren(scene, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, .5, 12, .5, 0x9aa0a8, 0, 6, 0, .05); box(g, 2.2, 1.6, 1.6, 0x555b66, 0, 12.6, 0, .2); const horn = new THREE.Mesh(new THREE.ConeGeometry(1, 1.8, 16, 1, true), M(0x9aa0a8, { side: THREE.DoubleSide })); horn.rotation.x = -HALF; horn.position.set(0, 12.6, 1.6); g.add(horn); const lamp = new THREE.Mesh(new THREE.SphereGeometry(.8, 12, 8), new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: 1 })); lamp.position.y = 14; g.add(lamp); const pl = new THREE.PointLight(0xff2020, 0, 40); pl.position.set(0, 14, 2); g.add(pl); return (T) => { const k = Math.max(0, Math.sin(T * 14)); lamp.material.emissiveIntensity = .3 + k * 2; pl.intensity = k * 300; }; }
function dumpTruck(scene, col = 0xf0b23a) { const g = new THREE.Group(); scene.add(g); box(g, 4, 4.4, 4, col, 4, 3.2, 0, .3); box(g, .2, 1.6, 3.4, M(0x9fd2ff, { roughness: .2 }), 6, 4, 0, .05); box(g, 12, .8, 4, 0x555b66, -1, 1.6, 0, .1); [[4.5, 2.1], [-4, 2.1], [4.5, -2.1], [-4, -2.1]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .7, 16), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(x, 1.1, z); g.add(w); }); const bed = new THREE.Group(); bed.position.set(-7, 2.2, 0); g.add(bed); box(bed, 9, .4, 4.2, 0x9aa0a8, 4.5, 0, 0, .05); box(bed, 9, 2.4, .3, 0x9aa0a8, 4.5, 1.2, 2, .05); box(bed, 9, 2.4, .3, 0x9aa0a8, 4.5, 1.2, -2, .05); box(bed, .3, 2.4, 4.2, 0x9aa0a8, 9, 1.2, 0, .05); const r = rng(4); for (let i = 0; i < 20; i++) { const p = plate(bed, .9, 1, COLS[i % 8]); p.position.set(1 + r() * 7, 1 + r() * 1.6, (r() - .5) * 3); p.rotation.set(r() * 2, r() * 6, r() * 2); } return { g, bed }; }
function soapBottle(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.1, 3.4, 16), new THREE.MeshStandardMaterial({ color: 0x3dd16b, transparent: true, opacity: .85, roughness: .1 })); b.position.y = 1.7; g.add(b); box(g, .6, .8, .6, 0xffffff, 0, 3.8, 0, .1); const lab = sign('SOAP', 1.6, 1, '#ffffff', '#16a085', { border: '#16a085' }); lab.position.set(0, 1.7, 1.08); g.add(lab); return g; }
function bathtub(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); box(g, 7, 2.6, 3.6, 0xffffff, 0, 1.6, 0, .9); box(g, 6.4, .2, 3.0, 0x8fd8ff, 0, 2.85, 0, .05); [[-2.8, 1.4], [2.8, 1.4], [-2.8, -1.4], [2.8, -1.4]].forEach(([x, z]) => box(g, .5, .6, .5, 0xffd23a, x, .3, z, .2)); return g; }
function duck(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), M(0xffd23a)); b.scale.set(1.2, .8, 1); b.position.y = .6; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(.6, 14, 10), M(0xffd23a)); h.position.set(.8, 1.5, 0); g.add(h); box(g, .5, .2, .4, 0xff7f20, 1.4, 1.4, 0, .08); [-.25, .25].forEach(z => box(g, .1, .14, .1, 0x111111, 1.1, 1.7, z, .03)); return g; }
function tray(parent) { const g = new THREE.Group(); parent.add(g); const t = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, .2, 28), M(0xd8dde6, { metalness: .6, roughness: .25 })); g.add(t); const pz = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, .2, 24), M(0xf0b23a)); pz.position.y = .15; g.add(pz); for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .1, 10), M(0xd6332f)); const a = i / 6 * PI * 2; p.position.set(Math.cos(a) * 1.2, .3, Math.sin(a) * 1.2); g.add(p); } return g; }
function hoseFX(scene, n = 30) { const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.18, 6, 4), new THREE.MeshStandardMaterial({ color: 0x8fd8ff, transparent: true, opacity: .8 })); scene.add(m); ps.push(m); } return (T, a, dir) => ps.forEach((m, i) => { const u = ((T * 2.5) + i / n) % 1; m.position.copy(a).addScaledVector(dir, u * 9).add(V(0, -u * u * 3, 0)); m.scale.setScalar(.6 + u * 1.2); }); }
function splashFX(scene, n = 40) { const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6 + r() * .8, 0), foamM()); scene.add(m); ps.push({ m, v: V((r() - .5) * 14, 8 + r() * 12, (r() - .5) * 14) }); } return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.6; m.position.set(o.x + v.x * t, Math.max(o.y, o.y + v.y * t - 12 * t * t), o.z + v.z * t); }); }

// ---------- sets ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [140, 460], shadowSize: o.ss ?? 40 }); const { scene } = sh; sh.camera.far = 900; sh.camera.updateProjectionMatrix(); ground(scene, 0x6fc25a, 1400);
  patch(scene, 0, 0, 1400, 14, 0x5a5f6a, .03); for (let i = -90; i < 90; i++) patch(scene, i * 7, 0, 3, .35, 0xffffff, .04); patch(scene, 0, -9, 1400, 4, 0xd8d8d8, .035); patch(scene, 0, 9, 1400, 4, 0xd8d8d8, .035);
  const r = rng(o.seed ?? 3); for (let i = -14; i <= 14; i++) { if (o.gap && Math.abs(i * 17 - (o.gapX ?? 0)) < o.gap) continue; building(scene, i * 17, -24, 13, 9 + r() * 14, 12, COLS[(i + 16) % 8]); }
  if (o.trees !== false) for (let i = -12; i <= 12; i++) { if (o.gap && Math.abs(i * 17 + 8 - (o.gapX ?? 0)) < o.gap) continue; tree(scene, i * 17 + 8, -14, 0x4fae4a, 1); }
  if (o.front) for (let i = -14; i <= 14; i++) building(scene, i * 17 + 6, o.front, 13, 9 + r() * 10, 12, COLS[(i + 19) % 8]);
  for (let i = -6; i <= 6; i++) lamp(scene, i * 24 + 4, -11);
  return { sh, scene };
}
function bakery(scene, x, z = -14) { box(scene, 16, 12, 10, 0xff8fab, x, 6, z, .2); box(scene, 17, 1, 11, 0xffffff, x, 12.4, z, .1); const sg = sign('BAKERY', 10, 2.4, '#ffffff', '#d6332f', { border: '#d6332f' }); sg.position.set(x, 9.6, z + 5.2); scene.add(sg); for (let i = 0; i < 5; i++) { const m = box(scene, 3.2, 1.2, 1, i % 2 ? 0xffffff : 0xd6332f, x - 6.4 + i * 3.2, 7.4, z + 5.6, .05); m.rotation.x = .4; } box(scene, 9, 4, .3, M(0xcfefff, { roughness: .1 }), x - 2, 3.4, z + 5.1, .05); }
function bridge(scene, x) { const c = 0xb07a45; box(scene, 6, 2, 40, c, x, 12, 0, .1); box(scene, 6.4, .8, 40, 0xe8dcc0, x, 13.4, 0, .05); [-11, 11].forEach(z => box(scene, 5, 11, 4, c, x, 5.5, z, .1)); }
function fountain(scene, x, z = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.4, 1.6, 28), M(0xd8d8d8)); b.position.y = .8; g.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1, 4, 14), M(0xd8d8d8)); c.position.y = 3; g.add(c); const top = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 1.4, .6, 20), M(0xd8d8d8)); top.position.y = 5; g.add(top); const w = new THREE.Mesh(new THREE.ConeGeometry(2, 3, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0x8fd8ff, transparent: true, opacity: .6 })); w.position.y = 6.6; g.add(w); return g; }
function kitchen() {
  const sh = makeShell({ sky: 0xfff1e0, fog: null, shadowSize: 20, sun: 1.6, hemi: 1.3 }); const { scene } = sh;
  const ft = canvasTex(256, 256, g => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#ffffff' : '#8fd8ff'; g.fillRect(i * 32, j * 32, 32, 32); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 3);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), new THREE.MeshStandardMaterial({ map: ft, roughness: .6 })); f.rotation.x = -HALF; f.receiveShadow = true; scene.add(f);
  box(scene, 30, 14, .3, 0xfff3b0, 0, 7, -12, .05); box(scene, .3, 14, 24, 0xfff3b0, -15, 7, 0, .05); box(scene, .3, 14, 24, 0xfff3b0, 15, 7, 0, .05);
  const pt = new THREE.PointLight(0xffffff, 240, 60); pt.position.set(0, 11, 6); scene.add(pt);
  box(scene, 24, 3.4, 3.5, 0xffffff, 0, 1.7, -10, .1); box(scene, 24.4, .3, 3.9, 0x8a5a35, 0, 3.55, -10, .05); box(scene, 5, .2, 2.6, 0x9aa0a8, 0, 3.72, -10, .05); box(scene, .4, 2, .4, 0xd8dde6, 0, 4.7, -11.2, .05); box(scene, .3, .3, 1.4, 0xd8dde6, 0, 5.6, -10.6, .05);
  box(scene, 6, 4, .3, 0x203048, 0, 9, -11.8, .05); // window
  return { sh, scene };
}
function park(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 420], shadowSize: o.ss ?? 40 }); const { scene } = sh; sh.camera.far = 900; sh.camera.updateProjectionMatrix(); ground(scene, 0x6fc25a, 1200);
  const r = rng(9); for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = 24 + r() * 40; tree(scene, Math.cos(a) * d, Math.sin(a) * d - 10, [0x4fae4a, 0x3d9a42, 0x6fc25a][i % 3], 1.2); }
  for (let i = -8; i <= 8; i++) building(scene, i * 17, -80, 14, 12 + r() * 18, 12, COLS[(i + 16) % 8]);
  return { sh, scene };
}

// ======================= SHOTS =======================
export const TOTAL = 69.1;
// surfer world position along the street at time T (moves +x)
const SX = (T, x0 = 0, sp = 16) => x0 + T * sp;
function surfRig(scene, plateR = 2.6) { const c = lou('grin'); const pl = plate(scene, plateR, 1); scene.add(c.g); return { c, pl, place(x, T, z = 2) { const y = FH + .25 + Math.sin(T * 4) * .25; pl.position.set(x, y, z); pl.rotation.set(Math.sin(T * 3) * .08, 0, -.12 + Math.sin(T * 2.5) * .06); c.g.position.set(x, y + .1 - .2, z); c.g.rotation.y = .25; surfPose(c, T); c.g.rotation.z = pl.rotation.z; } }; }

// 1 HOOK – Grandpa surfs a giant plate toward the camera, soap tsunami behind
S(0, 1.6, () => {
  const { sh, scene } = town({ seed: 4 }); const fl = flood(scene); const R = surfRig(scene); const wv = foamWave(scene, 44, 18); const bb = bubbles(scene, 24, 1.2);
  return { ...sh, update(T) {
    const x = SX(T, 0); R.place(x, T); R.c.setFace(T < .6 ? 'shock' : 'grin'); fl(T, x); wv.g.position.set(x - 14 + Math.sin(T * 2) * .5, 0, 0); wv.tick(T); bb(T, x - 6, 2, 2, 10, 14);
    look(sh.camera, x + lerp(13, 9, T / 1.6), 4.2, 9, x - 1, 6.5, 1, shake(T, .02, .4, .6), T); sh.focus(x, 0, 0);
    return { popups: P(T, .05, 'GRANDPA?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .7 : 0, speed: .6 };
  } };
});
// 2 …surfing down Main Street on a giant plate – side tracking
S(1.6, 3.1, () => {
  const { sh, scene } = town({ seed: 5 }); const fl = flood(scene); const R = surfRig(scene); const wv = foamWave(scene, 44, 16);
  return { ...sh, update(T) {
    const x = SX(T, 40); R.place(x, T); fl(T, x); wv.g.position.set(x - 20, 0, 0); wv.tick(T);
    look(sh.camera, x + 2, 5, 22, x - 3, 4.5, 1, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 1.65, 'MAIN STREET!', '#4fc3ff', .13, true, .8).concat(P(T, 2.2, 'GIANT PLATE!', '#ffffff', .13, true)), punch: T > 2.1 ? 2.2 : 1.65, speed: .4 };
  } };
});
// 3 …and a soap tsunami is right behind him! – low angle, wave towering
S(3.1, 5.1, () => {
  const { sh, scene } = town({ seed: 6 }); const fl = flood(scene); const R = surfRig(scene); const wv = foamWave(scene, 50, 26); const bb = bubbles(scene, 30, 1.6);
  return { ...sh, update(T) {
    const x = SX(T, 80); R.place(x, T); R.c.setFace(T > 4 ? 'shock' : 'grin'); fl(T, x); const wx = x - 13 + seg(T, 3.1, 5.1) * 3; wv.g.position.set(wx, 0, 0); wv.tick(T); bb(T, wx, 4, 0, 14, 22);
    look(sh.camera, x + 10, 2.6, 12, x - 4, 11, 0, shake(T, 3.4, .25, 1.2), T); sh.focus(x, 0, 0);
    return { popups: P(T, 3.37, 'SOAP TSUNAMI!', '#8fe3ff', .13, true), punch: 3.37, speed: .5 };
  } };
});
// 4 In a town where… – long outdoor dinner table, everyone eating fast
function dinnerSet(o = {}) {
  const { sh, scene } = town({ seed: o.seed ?? 7, sky: o.sky }); const ty = table(scene, 0, 2, 34); const eaters = [];
  for (let i = 0; i < 7; i++) { const c = i === o.louAt ? lou('calm') : townie('happy', i); seat(scene, c, -15 + i * 5, -.4, 0); eaters.push(c); const p = plate(scene, 1, 1, COLS[i]); p.position.set(-15 + i * 5, ty + .1, 2.3); }
  return { sh, scene, eaters, ty };
}
S(5.1, 6.6, () => {
  const d = dinnerSet(); const { sh } = d;
  return { ...sh, update(T) {
    d.eaters.forEach((c, i) => { eatPose(c, T + i, 1.6); chew(c, T + i, 1, 14); c.setFace(i % 2 ? 'grin' : 'happy'); });
    const u = ease(seg(T, 5.1, 6.6)); look(sh.camera, lerp(-10, 6, u), 7, 13, lerp(-8, 6, u), 4.4, 1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.13, 'IN A TOWN WHERE...', '#ffffff', .13, true) };
  } };
});
// 5 …the last person to finish dinner… – finger points at the last one
S(6.6, 7.2, () => {
  const d = dinnerSet({ seed: 8 }); const { sh, scene } = d; const m = mayor('angry'); scene.add(m.g);
  return { ...sh, update(T) {
    d.eaters.forEach((c, i) => { eatPose(c, T + i, 1.6); chew(c, T + i, 1, 14); }); m.g.position.set(4, 0, 6.5); m.g.rotation.y = PI * .9; pointPose(m, T);
    look(sh.camera, 9, 7, 15, 2, 4.2, 1, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 6.62, 'LAST ONE...', '#ff5fa2', .13, true) };
  } };
});
// 6 …has to wash every dish in town! – poor guy at a sink, dishes stacked to the ceiling
S(7.2, 8.7, () => {
  const k = kitchen(); const { sh, scene } = k; const c = townie('tired', 5); scene.add(c.g); const stacks = []; const r = rng(3);
  for (let s = 0; s < 6; s++) for (let i = 0; i < 26; i++) { const p = plate(scene, .9, 1, COLS[(s + i) % 8]); p.position.set(-9 + s * 3.6 + (s > 2 ? 1.5 : -1.5), 3.8 + i * .32, -10 + (r() - .5) * .2); p.rotation.y = r() * 6; stacks.push(p); }
  const sp = bubbles(scene, 14, .5);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, -7); c.g.rotation.y = PI; idlePose(c, T, .3); c.armL.rotation.x = c.armR.rotation.x = -1.2 + Math.sin(T * 16) * .3; sp(T, 0, 3.8, -10, 2, 4);
    stacks.forEach((p, i) => { p.position.x += Math.sin(T * 9 + i) * .004; });
    const u = ease(seg(T, 7.2, 8.7)); look(sh.camera, lerp(5, 2, u), lerp(6, 9, u), lerp(8, 10, u), 0, lerp(5, 9, u), -9, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 7.25, 'WASH...', '#4fc3ff', .13, true, .5).concat(P(T, 7.7, 'EVERY DISH!', '#ffffff', .13, true)), punch: T > 7.6 ? 7.7 : 7.25 };
  } };
});
// 7 The mailman eats his soup in two seconds – he drinks the bowl in one gulp, stopwatch
S(8.7, 10.8, () => {
  const { sh, scene } = town({ seed: 9 }); const ty = table(scene, 0, 2.6, 8); const m = mailman('happy'); seat(scene, m, 0, .2, 0); const b = bowl(scene, 1.1); const sw = stopwatch(scene, 1);
  return { ...sh, update(T) {
    const t = T - 9.4; const k = clamp(t / 1.2);
    resetPose(m); sitPose(m); m.armL.rotation.x = m.armR.rotation.x = -1.6 - k * .9 * (t > 0 ? 1 : 0); m.armL.rotation.z = .4; m.armR.rotation.z = -.4; m.head.rotation.x = -k * .35;
    const hd = WP(m.head); b.position.set(0, t > 0 ? lerp(ty, hd.y + .2, easeOut(seg(t, 0, .25))) : ty, t > 0 ? lerp(2.6, 1.6, easeOut(seg(t, 0, .25))) : 2.6); b.rotation.x = t > 0 ? -k * 1.4 : 0; b.userData.soup.visible = k < .95;
    m.setFace(T > 10.3 ? 'grin' : 'happy'); sw.position.set(2.4, 6.6, 2.2); sw.userData.set(clamp((T - 9.4) / 1.4) * .5);
    const u = ease(seg(T, 8.7, 10.8)); look(sh.camera, lerp(-5, -2.5, u), 6.6, lerp(13, 11.5, u), .5, 5.2, 1, shake(T, 10.1, .12, .3), T); sw.lookAt(sh.camera.position); sh.focus(0, 0, 1);
    return { popups: P(T, 8.75, 'THE MAILMAN', '#2f7bd8', .13, true, 1.3).concat(P(T, 10.1, 'TWO SECONDS!', '#ffd23a', .13, true)), punch: T > 10 ? 10.1 : 8.75 };
  } };
});
// 8 Kids slurp spaghetti like vacuum cleaners – three kids, strands vanishing
S(10.8, 12.8, () => {
  const { sh, scene } = town({ seed: 10 }); const ty = table(scene, 0, 2.6, 14); const ks = [0, 1, 2].map(i => { const c = kid('grin', i, .85); c.g.position.set(-4 + i * 4, 0, .6); scene.add(c.g); return c; });
  const strands = []; ks.forEach((c, i) => { const p = plate(scene, 1.1, 0, COLS[i + 3]); p.position.set(-4 + i * 4, ty + .1, 2.8); for (let j = 0; j < 4; j++) { const s = box(scene, .1, 1, .1, 0xf2c26b, 0, 0, 0, .03); strands.push({ s, i, j }); } });
  return { ...sh, update(T) {
    ks.forEach((c, i) => { resetPose(c); c.armL.rotation.x = c.armR.rotation.x = -1.3; c.armL.rotation.z = .3; c.armR.rotation.z = -.3; c.head.rotation.x = .1 + Math.sin(T * 20 + i) * .05; });
    strands.forEach(({ s, i, j }) => { const mouth = WP(ks[i].head).add(V(0, .2, .55)); const base = V(-4 + i * 4 + (j - 1.5) * .3, ty + .3, 2.8); const u = (T * 1.6 + j * .25 + i * .3) % 1; const top = mouth; const bot = base.clone().lerp(mouth, u); const L = top.distanceTo(bot); s.position.copy(top.clone().add(bot).multiplyScalar(.5)); s.scale.set(1, Math.max(.05, L), 1); s.lookAt(top); s.rotateX(HALF); });
    const u = ease(seg(T, 10.8, 12.8)); look(sh.camera, lerp(4, -2, u), 6, lerp(17, 18, u), 0, 3.9, 1, 0, T); sh.focus(0, 0, 1);
    return { popups: P(T, 11.0, 'SLURRRP!', '#ffd23a', .13, true, .85).concat(P(T, 11.9, 'VACUUM CLEANERS!', '#ff5fa2', .13, true)), punch: T > 11.8 ? 11.9 : 11.0, speed: .25 };
  } };
});
// 9 Even the dogs eat with a stopwatch!
S(12.8, 14.45, () => {
  const { sh, scene } = town({ seed: 11 }); const d = dog(); scene.add(d.g); const b = bowl(scene, 1, 0x8a5a35); const sw = stopwatch(scene, .6);
  return { ...sh, update(T) {
    d.g.position.set(0, 0, 1); d.g.rotation.y = .5; d.head.rotation.x = .5 + Math.abs(Math.sin(T * 18)) * .3; d.tail.rotation.y = Math.sin(T * 20) * .6; b.position.set(.9, 0, 2.6); b.userData.soup.position.y = .7 - seg(T, 12.9, 14.2) * .5;
    sw.position.set(-1.1, 4.3, 2.2); sw.userData.set(T * .8);
    const u = ease(seg(T, 12.8, 14.45)); look(sh.camera, lerp(-4, -2, u), lerp(3.5, 4.5, u), lerp(9, 8, u), 0, 2.4, 1.5, 0, T); sw.lookAt(sh.camera.position); sh.focus(0, 0, 1);
    return { popups: P(T, 12.85, 'EVEN DOGS!', '#ffffff', .13, true, .8).concat(P(T, 13.65, 'STOPWATCH!', '#e8322c', .13, true)), punch: T > 13.6 ? 13.65 : 12.85 };
  } };
});
// 10 But Grandpa Lou… – meet Lou, napkin on, calm
function louTable(o = {}) { const { sh, scene } = town({ seed: o.seed ?? 12, sky: o.sky }); const ty = table(scene, 0, 2.6, 8); const c = lou(o.f ?? 'calm'); seat(scene, c, 0, .2, 0); const p = plate(scene, 1.3, 0, 0x3fae6a); p.position.set(0, ty + .1, 2.7); const fk = fork(c.armR); fk.position.set(0, -2.1, .4); fk.rotation.x = -HALF * .2; return { sh, scene, c, p, fk, ty }; }
S(14.45, 16.0, () => {
  const L = louTable(); const { sh, c } = L; const sn = sparkles(L.scene, 12);
  return { ...sh, update(T) {
    sitPose(c); c.armR.rotation.x = -1.3; c.armL.rotation.x = -.8; chew(c, T, .6, 3); sn(T, 0, 4, 1, seg(T, 14.6, 14.9), 1.4);
    const u = ease(seg(T, 14.45, 16)); look(sh.camera, lerp(4, 1.5, u), 6.4, lerp(14, 10.5, u), 0, 4.8, 0, 0, T); sh.focus(0, 0, 1);
    return { popups: P(T, 14.6, 'GRANDPA LOU', '#a0522d', .13, true), punch: 14.6 };
  } };
});
// 11 …the slowest eater in history – a snail overtakes his fork; time-lapse sky behind
S(16.0, 17.1, () => {
  const L = louTable({ seed: 13 }); const { sh, scene, c } = L; const sn = new THREE.Group(); scene.add(sn); const sh1 = new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 10), M(0xc0392b)); sh1.position.y = .55; sn.add(sh1); box(sn, 1.3, .3, .5, 0x9bd16b, 0, .15, 0, .1);
  return { ...sh, update(T) {
    sitPose(c); c.armR.rotation.x = -1.3 - seg(T, 16, 17.1) * .2; chew(c, T, .5, 2); sn.scale.setScalar(.6); sn.position.set(-2.4 + (T - 16) * 1.5, L.ty + .1, 3.8);
    look(sh.camera, 2.5 + Math.sin(T) * .3, 6.4, 10, 0, 4.4, 1.5, 0, T); sh.focus(0, 0, 1);
    return { popups: P(T, 16.05, 'SLOWEST EVER!', '#4fc3ff', .13, true), punch: 16.05 };
  } };
});
// 12 One pea. – extreme close-up of a single green pea on the fork
S(17.1, 18.0, () => {
  const L = louTable({ seed: 13 }); const { sh, scene, c, fk } = L; fk.visible = false; const f2 = fork(scene); const pea = new THREE.Mesh(new THREE.SphereGeometry(.26, 14, 10), M(0x3dd16b)); f2.add(pea); pea.position.set(0, 1.3, 0);
  return { ...sh, update(T) {
    sitPose(c); c.armR.rotation.x = -1.9; c.setFace('calm'); const hd = WP(c.head); f2.position.set(hd.x + .9, hd.y - .4 + seg(T, 17.1, 17.9) * .3, hd.z + 1.6); f2.rotation.z = .25;
    const pp = WP(pea); look(sh.camera, hd.x + 1.6, hd.y + .9, hd.z + 6.5, (pp.x + hd.x) / 2, (pp.y + hd.y + .7) / 2, hd.z + .8, 0, T); sh.focus(0, 0, 1);
    return { popups: P(T, 17.15, 'ONE PEA.', '#3dd16b', .13, true), punch: 17.15 };
  } };
});
// 13 Chew. Chew. Chew. – clock hands race, sun sets in time-lapse
S(18.0, 20.0, () => {
  const L = louTable({ seed: 14 }); const { sh, scene, c } = L; const ck = clockFace(scene, 2.4); ck.position.set(-4.6, 8.4, -1); const sky = new THREE.Color();
  return { ...sh, update(T) {
    sitPose(c); c.armR.rotation.x = -1.3; chew(c, T, 1.2, 5.5); c.setFace('calm'); ck.userData.set(5 + (T - 18) * 1.5, (T - 18) * 300);
    const k = seg(T, 18, 20); sky.setHex(0x9fd6f7).lerp(new THREE.Color(0xff9a5a), k); scene.background = sky; scene.fog.color = sky;
    const i = T < 18.76 ? 0 : T < 19.52 ? 1 : 2; const pos = [[2.5, 5.6, 8], [-2.5, 5.2, 7.5], [0, 5.4, 6.8]][i]; look(sh.camera, pos[0], pos[1] + .6, pos[2] + 2, -.6, 5.0, 0, shake(T, [18, 18.76, 19.52][i], .1, .25), T); sh.focus(0, 0, 1);
    return { popups: P(T, 18.0, 'CHEW.', '#ffffff', .13, true, .7).concat(P(T, 18.76, 'CHEW..', '#ffd23a', .13, true, .7), P(T, 19.52, 'CHEW...', '#ff8a2a', .13, true)), punch: [18, 18.76, 19.52][i] };
  } };
});
// 14 Tonight the siren rings – red siren on a pole
S(20.0, 21.35, () => {
  const { sh, scene } = town({ seed: 15, sky: 0xff9a5a }); const sr = siren(scene, 0, 2); const cs = [0, 1, 2].map(i => { const c = townie('shock', i + 2); c.g.position.set(-5 + i * 5, 0, 7); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    sr(T); cs.forEach((c, i) => shockPose(c, T + i));
    const u = ease(seg(T, 20, 21.35)); look(sh.camera, lerp(-6, 4, u), lerp(6, 10, u), 22, 0, lerp(9, 11, u), 2, shake(T, 20.5, .3, .8), T); sh.focus(0, 0, 2);
    return { popups: P(T, 20.05, 'TONIGHT...', '#ffffff', .13, true, .8).concat(P(T, 20.85, 'SIREN!', '#e8322c', .13, true)), punch: T > 20.8 ? 20.85 : 20.05, flash: Math.max(0, Math.sin(T * 14)) * .18, flashColor: '255,40,40' };
  } };
});
// 15 dinner is over! – everyone jumps up cheering
S(21.35, 22.45, () => {
  const d = dinnerSet({ seed: 16, louAt: 3, sky: 0xff9a5a }); const { sh } = d;
  return { ...sh, update(T) {
    d.eaters.forEach((c, i) => { if (i === 3) { eatPose(c, T, .2); chew(c, T, .8, 4); return; } cheerPose(c, T + i); c.g.position.y = Math.max(0, Math.sin((T + i) * 8)) * .6 + .6; c.setFace('grin'); });
    look(sh.camera, Math.sin(T * 2) * 2, 7.5, 14, 0, 4.4, 1, shake(T, 21.4, .25, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 21.4, 'DINNER IS OVER!', '#e8322c', .13, true), punch: 21.4 };
  } };
});
// 16 Everyone drops their forks… – forks clatter onto the plates (close)
S(22.45, 23.6, () => {
  const d = dinnerSet({ seed: 16, louAt: 3, sky: 0xff9a5a }); const { sh, scene } = d; const fks = [0, 1, 2, 4, 5].map(i => { const f = fork(scene); return { f, x: -15 + i * 5 }; });
  return { ...sh, update(T) {
    d.eaters.forEach((c, i) => { if (i === 3) { eatPose(c, T, .2); chew(c, T, .8, 4); return; } idlePose(c, T, .2); sitPose(c); c.armL.rotation.z = -.6; c.armR.rotation.z = .6; c.setFace('happy'); });
    fks.forEach(({ f, x }, i) => { const t = clamp((T - 22.5 - i * .08) / .4); f.position.set(x + .6, lerp(5.5, d.ty + .2, easeIn(t)), 2.4); f.rotation.set(0, 0, t < 1 ? t * 4 : HALF); });
    look(sh.camera, -7, 5.4, 9, -4, 3.6, 1.5, shake(T, 22.9, .1, .3), T); sh.focus(-5, 0, 1);
    return { popups: P(T, 22.5, 'CLANG!', '#ffffff', .13, true, .6).concat(P(T, 23.1, 'FORKS DOWN!', '#ffd23a', .13, true)), punch: T > 23 ? 23.1 : 22.5 };
  } };
});
// 17 …and Grandpa still has one meatball left. – push in on the lonely meatball, everyone stares
S(23.6, 25.85, () => {
  const L = louTable({ seed: 16, sky: 0xff9a5a, f: 'shock' }); const { sh, scene, c, ty } = L; const mb = new THREE.Mesh(new THREE.SphereGeometry(.45, 14, 10), M(0x8a4b20, { roughness: .8 })); mb.position.set(0, ty + .55, 2.7); scene.add(mb); const sauce = new THREE.Mesh(new THREE.CircleGeometry(.6, 12), M(0xd6332f)); sauce.rotation.x = -HALF; sauce.position.set(0, ty + .25, 2.7); scene.add(sauce);
  const st = [0, 1, 2, 3].map(i => { const t = townie('angry', i + 4); t.g.position.set([-6, 6, -4, 4][i], 0, [1, 1, -4, -4][i]); t.g.lookAt(0, 0, 2); scene.add(t.g); return t; });
  return { ...sh, update(T) {
    sitPose(c); c.armR.rotation.x = -1.2; c.armL.rotation.x = -.8; st.forEach((t, i) => pointPose(t, T + i));
    const u = ease(seg(T, 23.6, 25.85)); if (T < 24.9) look(sh.camera, lerp(5, 3, u), lerp(9, 6.8, u), lerp(16, 11, u), 0, 4.6, 1, 0, T); else look(sh.camera, 1.2, ty + 1.6, 5.8, 0, ty + .9, 2.7, shake(T, 24.9, .08, .3), T); sh.focus(0, 0, 1);
    return { popups: P(T, 23.65, 'STILL EATING?!', '#ffffff', .13, true, 1.2).concat(P(T, 24.9, 'ONE MEATBALL!', '#e8322c', .13, true)), punch: T > 24.8 ? 24.9 : 23.65, vignette: .3 };
  } };
});
// 18 Trucks dump a mountain of dirty dishes… – dump trucks tilt, dishes rain down
S(25.85, 27.4, () => {
  const { sh, scene } = town({ seed: 17, sky: 0xffb27a }); const h = house(scene, -10, -12); const trs = [0, 1].map(i => { const t = dumpTruck(scene, [0xf0b23a, 0xe8503f][i]); t.g.position.set(8 + i * 14, 0, 2 + i * 3); t.g.rotation.y = PI; return t; }); const mt = dishMountain(scene, 4, -4, 10, 6, 220); const r = rng(5); const fall = []; for (let i = 0; i < 26; i++) { const p = plate(scene, .9, 1, COLS[i % 8]); fall.push({ p, v: V(-2 - r() * 4, 3 + r() * 4, (r() - .5) * 4), d: r() * .6 }); }
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 25.9, 26.5)); trs.forEach(t => t.bed.rotation.z = -k * .75);
    fall.forEach(({ p, v, d }) => { const t = ((T - 26.1 + d) % .9); p.visible = T > 26.1; const o = V(9, 6, 3); p.position.set(o.x + v.x * t * 2, Math.max(.2, o.y + v.y * t - 14 * t * t), o.z + v.z * t); p.rotation.set(t * 8, t * 5, 0); });
    const u = ease(seg(T, 25.85, 27.4)); look(sh.camera, lerp(28, 22, u), lerp(8, 14, u), lerp(24, 28, u), 6, 4, -1, shake(T, 26.5, .2, .6), T); sh.focus(4, 0, 0);
    return { popups: P(T, 25.9, 'TRUCKS!', '#f0b23a', .13, true, .7).concat(P(T, 26.6, 'DIRTY DISHES!', '#c9875a', .13, true)), punch: T > 26.5 ? 26.6 : 25.9 };
  } };
});
// 19 …in front of his house, taller than the clock tower! – crane up the dish mountain
function mountainSet(o = {}) { const { sh, scene } = town({ seed: 18, sky: o.sky ?? 0xffb27a, gap: 30, gapX: 10 }); const h = house(scene, -12, -12); const ck = clockTower(scene, 30, -22); const mt = dishMountain(scene, 10, -14, 50, 16, 1100); return { sh, scene, h, ck, mt }; }
S(27.4, 29.65, () => {
  const ms = mountainSet(); const { sh, scene } = ms; const c = lou('shock'); scene.add(c.g);
  return { ...sh, update(T) {
    c.g.position.set(-4, 0, 6); c.g.rotation.y = -.4; shockPose(c, T);
    const u = ease(seg(T, 27.4, 29.5)); look(sh.camera, lerp(-6, -20, u), lerp(4, 30, u), lerp(20, 60, u), lerp(-2, 14, u), lerp(5, 30, u), lerp(4, -14, u), 0, T); sh.focus(8, 0, -8);
    return { popups: P(T, 27.45, 'A MOUNTAIN!', '#ffffff', .13, true, .8).concat(P(T, 28.3, 'TALLER THAN...', '#ffd23a', .13, true, .8), P(T, 28.9, 'THE CLOCK TOWER!', '#4fc3ff', .13, true)), punch: T > 28.85 ? 28.9 : T > 28.25 ? 28.3 : 27.45 };
  } };
});
// 20 CTA 1 – Lou points at the viewer, the dish mountain behind
S(29.65, 31.65, () => {
  const ms = mountainSet(); const { sh, scene } = ms; const c = lou('determined'); scene.add(c.g);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 8); c.g.rotation.y = .1; pointPose(c, T); c.setFace(T > 30.8 ? 'grin' : 'determined');
    const u = ease(seg(T, 29.65, 31.65)); look(sh.camera, lerp(3, 1.5, u), 6.4, lerp(19, 17.5, u), .5, 3.6, 8, 0, T); sh.focus(0, 0, 4);
    return { cta: { kind: 'comment', t0: 29.7, text: 'COMMENT "DISHES"', sub: 'would you run away?' }, popups: P(T, 29.68, 'COMMENT!', '#ff5fa2', .13, true), punch: 29.68 };
  } };
});
// 21 Lou grabs the hose…
S(31.65, 33.4, () => {
  const ms = mountainSet(); const { sh, scene } = ms; const c = lou('determined'); scene.add(c.g); const hs = hoseFX(scene, 40); const hose = box(c.armR, .35, .35, 2, 0x3fae6a, 0, -2.1, .8, .1);
  return { ...sh, update(T) {
    c.g.position.set(-2, 0, 6); c.g.rotation.y = -2.2; idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.armL.rotation.x = -1.3; const tip = WP(hose).add(V(0, 0, 0)); const dir = V(10, -5, -16).normalize().add(V(0, .35, 0)).normalize(); hs(T, tip, dir);
    const u = ease(seg(T, 31.65, 33.4)); look(sh.camera, lerp(-12, -9, u), lerp(7, 9, u), lerp(16, 20, u), 2, 6, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 31.7, 'THE HOSE!', '#3fae6a', .13, true, .9).concat(P(T, 32.65, 'AND...', '#ffffff', .13, true)), punch: T > 32.6 ? 32.65 : 31.7 };
  } };
});
// 22 …and pours in the whole bottle of soap. – giant bottle upside down, green glug
S(33.4, 34.75, () => {
  const ms = mountainSet(); const { sh, scene } = ms; const c = lou('grin'); scene.add(c.g); const b = soapBottle(scene, 2); const stream = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 1, 10), new THREE.MeshStandardMaterial({ color: 0x3dd16b, transparent: true, opacity: .8 })); scene.add(stream);
  return { ...sh, update(T) {
    c.g.position.set(-1, 0, 8); c.g.rotation.y = -2.4; idlePose(c, T, .3); c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9;
    const k = easeOut(seg(T, 33.4, 33.8)); b.position.set(4, 18, -4); b.rotation.z = PI * .85 * k; const L = 18 * k; stream.position.set(4 + 1.5 * k, 18 - L / 2 - 2, -4); stream.scale.set(1, Math.max(.01, L), 1);
    look(sh.camera, -8, 10, 22, 2, 12, -4, 0, T); sh.focus(2, 0, -4);
    return { popups: P(T, 33.5, 'WHOLE BOTTLE!', '#3dd16b', .13, true), punch: 33.5 };
  } };
});
// 23 Bloop! – one huge bubble pops up out of the dishes
S(34.75, 35.75, () => {
  const ms = mountainSet(); const { sh, scene } = ms; const bub = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: .55, roughness: .02, metalness: .3, emissive: 0xff9fe8, emissiveIntensity: .2 })); scene.add(bub);
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 34.75, 35.1)); const s = 9 * k * (1 + Math.sin(clamp((T - 34.75) / .4) * PI) * .2); bub.scale.setScalar(Math.max(.01, s)); bub.position.set(10, 46 + s * .6, -14);
    look(sh.camera, -4, 36, 30, 10, 47, -14, shake(T, 34.8, .25, .4), T); sh.focus(10, 30, -14);
    return { popups: P(T, 34.8, 'BLOOP!', '#ff8fe0', .13, true), punch: 34.8 };
  } };
});
// 24 The bubbles grow, and grow… – foam swallows the mountain
S(35.75, 37.0, () => {
  const ms = mountainSet(); const { sh, scene } = ms; const wv = foamWave(scene, 40, 20, 26); const bb = bubbles(scene, 40, 2);
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 35.75, 37)); wv.g.position.set(16, 0, -14); wv.g.scale.set(.4 + k * .9, .3 + k * 2.2, .4 + k * .9); wv.tick(T); bb(T, 10, 10, -14, 18, 40, 1);
    const u = ease(seg(T, 35.75, 37)); look(sh.camera, lerp(-26, -40, u), lerp(20, 34, u), lerp(60, 80, u), 10, lerp(20, 30, u), -14, 0, T); sh.focus(10, 0, -14);
    return { popups: P(T, 35.8, 'GROW...', '#ffffff', .13, true, .55).concat(P(T, 36.4, 'AND GROW!', '#8fe3ff', .13, true)), punch: T > 36.35 ? 36.4 : 35.8 };
  } };
});
// 25 …and explode out the window! – foam bursts from Lou's window
S(37.0, 37.85, () => {
  const ms = mountainSet(); const { sh, scene, h } = ms; const sp = splashFX(scene, 46);
  return { ...sh, update(T) {
    sp(T - 37.05, h.win); look(sh.camera, h.win.x + 6, 7, h.win.z + 18, h.win.x, 8, h.win.z, shake(T, 37.05, .35, .6), T); sh.focus(h.win.x, 0, h.win.z);
    return { popups: P(T, 37.05, 'BOOM!', '#ff8fe0', .13, true), punch: 37.05, flash: T < 37.15 ? .5 : 0 };
  } };
});
// 26 A soap flood rolls through the town! – aerial: white wave fills Main Street
S(37.85, 39.65, () => {
  const { sh, scene } = town({ seed: 19 }); const wv = foamWave(scene, 30, 12, 140); const cars = [0, 1, 2, 3].map(i => { const v = vehicle(scene, COLS[i * 2], 8); v.position.set(i * 22 - 10, 0, i % 2 ? 3.5 : -3.5); return v; });
  return { ...sh, update(T) {
    const t = T - 37.85; const wx = -30 + t * 24; wv.g.position.set(wx, 0, 0); wv.tick(T); cars.forEach((v, i) => { if (v.position.x < wx + 4) { v.position.y = FH + 2 + Math.sin(T * 3 + i); v.rotation.z = Math.sin(T * 2 + i) * .4; v.position.x = wx + 3 + i * .5; } });
    look(sh.camera, wx - 30, 46, 46, wx + 24, 0, 0, 0, T); sh.focus(wx, 0, 0);
    return { popups: P(T, 37.9, 'SOAP FLOOD!', '#8fe3ff', .13, true), punch: 37.9, speed: .3 };
  } };
});
// 27 Cars float – cars bob on the foam like rubber ducks
S(39.65, 40.45, () => {
  const { sh, scene } = town({ seed: 20 }); const fl = flood(scene); const cars = [0, 1, 2].map(i => { const v = vehicle(scene, COLS[i * 3], 8); return v; }); const bb = bubbles(scene, 20, 1);
  return { ...sh, update(T) {
    fl(T, 0); cars.forEach((v, i) => { v.position.set(-8 + i * 8, FH - .4 + Math.sin(T * 3 + i * 2) * .6, i === 1 ? -2 : 3); v.rotation.set(Math.sin(T * 2 + i) * .2, i, Math.sin(T * 2.5 + i) * .25); }); bb(T, 0, 2, 0, 10, 8);
    look(sh.camera, 2, 7, 22, 0, 3, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 39.7, 'CARS FLOAT!', '#ffffff', .13, true), punch: 39.7 };
  } };
});
// 28 …the mayor floats away in his bathtub
S(40.45, 41.95, () => {
  const { sh, scene } = town({ seed: 21 }); const fl = flood(scene); const tub = new THREE.Group(); scene.add(tub); bathtub(tub, 1); const m = mayor('shock'); tub.add(m.g); sitPose(m); m.g.position.set(-.8, .9, 0); m.g.rotation.y = HALF * .3; const dk = duck(tub, .6); dk.position.set(2.2, 2.9, .6); const bb = bubbles(scene, 18, .6);
  return { ...sh, update(T) {
    fl(T, 0); const t = T - 40.45; tub.position.set(-4 + t * 4, FH - .8 + Math.sin(T * 3) * .3, 0); tub.rotation.set(Math.sin(T * 2) * .1, Math.sin(T) * .3, Math.sin(T * 2.4) * .12); sitPose(m); m.armL.rotation.z = -2.6 + Math.sin(T * 10) * .3; m.armR.rotation.z = 2.6 - Math.sin(T * 10) * .3; bb(T, tub.position.x, 3, 0, 3, 5);
    look(sh.camera, tub.position.x + 3, 6.5, 13, tub.position.x, 4.4, 0, 0, T); sh.focus(tub.position.x, 0, 0);
    return { popups: P(T, 40.5, 'THE MAYOR!', '#8e44ad', .13, true, .8).concat(P(T, 41.2, 'BATHTUB!', '#ffffff', .13, true)), punch: T > 41.1 ? 41.2 : 40.5 };
  } };
});
// 29 …the baker surfs on a pizza tray!
S(41.95, 43.7, () => {
  const { sh, scene } = town({ seed: 22, gap: 12, gapX: 34 }); bakery(scene, 34); const fl = flood(scene); const b = baker('grin'); scene.add(b.g); const tr = tray(scene); const wv = foamWave(scene, 40, 8);
  return { ...sh, update(T) {
    const x = (T - 41.95) * 13; fl(T, x); tr.position.set(x, FH + .2 + Math.sin(T * 4) * .2, 2); tr.rotation.z = -.1 + Math.sin(T * 3) * .08; b.g.position.set(x, tr.position.y - .1, 2); b.g.rotation.y = .2; surfPose(b, T); wv.g.position.set(x - 14, 0, 0); wv.tick(T);
    look(sh.camera, x + 8, 4.5, 12, x - 1, 5, 1, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 42.0, 'THE BAKER!', '#ffffff', .13, true, .8).concat(P(T, 42.8, 'PIZZA SURF!', '#f0b23a', .13, true)), punch: T > 42.7 ? 42.8 : 42.0, speed: .3 };
  } };
});
// 30 Lou jumps on the biggest plate – leap from the porch onto a huge plate
S(43.7, 45.15, () => {
  const { sh, scene } = town({ seed: 23 }); const fl = flood(scene); const c = lou('determined'); scene.add(c.g); const pl = plate(scene, 3, 1, 0xe8322c); const wv = foamWave(scene, 44, 14);
  return { ...sh, update(T) {
    fl(T, 0); const t = clamp((T - 43.85) / .8); pl.position.set(2, FH + .25 + Math.sin(T * 4) * .2, 2); pl.rotation.z = -.1;
    c.g.position.set(lerp(-6, 2, t), lerp(9, pl.position.y - .1, t) + Math.sin(t * PI) * 5, 2); c.g.rotation.y = .3; if (t < 1) { resetPose(c); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.legL.rotation.x = -.6; c.legR.rotation.x = .4; c.g.rotation.z = -t * .4; } else { surfPose(c, T); c.g.rotation.z = 0; } c.setFace(t < 1 ? 'determined' : 'grin');
    wv.g.position.set(-22 + (T - 43.7) * 4, 0, 0); wv.tick(T);
    look(sh.camera, 8, 6, 20, 0, 6, 1, shake(T, 44.65, .25, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 43.75, 'JUMP!', '#ff5fa2', .13, true, .9).concat(P(T, 44.7, 'BIGGEST PLATE!', '#ffffff', .13, true)), punch: T > 44.6 ? 44.7 : 43.75 };
  } };
});
// 31 …and dish-surfs down Main Street! – chase cam behind, wave towering
S(45.15, 46.65, () => {
  const { sh, scene } = town({ seed: 24 }); const fl = flood(scene); const R = surfRig(scene, 3); const wv = foamWave(scene, 50, 20); const bb = bubbles(scene, 24, 1.2);
  return { ...sh, update(T) {
    const x = SX(T - 45.15, 0, 18); R.place(x, T); fl(T, x); wv.g.position.set(x - 16, 0, 0); wv.tick(T); bb(T, x - 8, 2, 0, 12, 16);
    look(sh.camera, x + 14, 3.4, 4, x - 4, 6, 1.5, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 45.2, 'DISH SURFING!', '#8fe3ff', .13, true), punch: 45.2, speed: .7 };
  } };
});
// 32 CTA 2 – Lou waves at the camera while surfing
S(46.65, 48.8, () => {
  const { sh, scene } = town({ seed: 25 }); const fl = flood(scene); const R = surfRig(scene, 3); const wv = foamWave(scene, 50, 16);
  return { ...sh, update(T) {
    const x = SX(T - 46.65, 60, 15); R.place(x, T); R.c.armR.rotation.z = 2.6 + Math.sin(T * 12) * .3; R.c.g.rotation.y = 0; fl(T, x); wv.g.position.set(x - 17, 0, 0); wv.tick(T);
    look(sh.camera, x + 1.5, 7.6, 16, x, 4.4, 2, 0, T); sh.focus(x, 0, 0);
    return { cta: { kind: 'follow', t0: 46.7, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 46.68, 'FOLLOW!', '#ff2d55', .13, true), punch: 46.68 };
  } };
});
// 33 Past the bakery… – whoosh past the bakery front
S(48.8, 49.6, () => {
  const { sh, scene } = town({ seed: 26, gap: 12, gapX: 20 }); bakery(scene, 20); const fl = flood(scene); const R = surfRig(scene, 3); const b = baker('shock'); b.g.position.set(24, FH, -8); scene.add(b.g);
  return { ...sh, update(T) {
    const x = SX(T - 48.8, 10, 18); R.place(x, T); fl(T, x); shockPose(b, T);
    look(sh.camera, x + 7, 6, 14, x + 2, 6, -4, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 48.85, 'BAKERY!', '#ff8fab', .13, true), punch: 48.85, speed: .6 };
  } };
});
// 34 …under the bridge… – ducking under the bridge
S(49.6, 50.2, () => {
  const { sh, scene } = town({ seed: 27 }); bridge(scene, 14); const fl = flood(scene); const R = surfRig(scene, 3);
  return { ...sh, update(T) {
    const x = SX(T - 49.6, 4, 18); R.place(x, T); R.c.hips.position.y = 1.4; fl(T, x);
    look(sh.camera, x + 13, 5, 17, x + 4, 8, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 49.62, 'UNDER!', '#ffffff', .13, true), punch: 49.62, speed: .7 };
  } };
});
// 35 …over the fountain! – big jump over the fountain
S(50.2, 51.1, () => {
  const { sh, scene } = town({ seed: 28 }); fountain(scene, 10, 2); const fl = flood(scene); const R = surfRig(scene, 3);
  return { ...sh, update(T) {
    const t = T - 50.2; const x = 2 + t * 18; R.place(x, T); const j = Math.sin(clamp(t / .9) * PI) * 8; R.pl.position.y += j; R.c.g.position.y += j; R.pl.rotation.z = .3 * Math.cos(clamp(t / .9) * PI); fl(T, x);
    look(sh.camera, 10, 5, 20, x, 7 + j * .5, 1, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 50.25, 'FOUNTAIN JUMP!', '#4fc3ff', .13, true), punch: 50.25, speed: .5 };
  } };
});
// 36 The wave crashes into the park – huge splash
S(51.1, 52.4, () => {
  const { sh, scene } = park(); const wv = foamWave(scene, 60, 22); const sp = splashFX(scene, 60); const dishes = []; const r = rng(4);
  return { ...sh, update(T) {
    const t = T - 51.1; const wx = -40 + t * 26; wv.g.position.set(wx, 0, -10); wv.g.scale.y = Math.max(.15, 1 - seg(t, .7, 1.3) * .8); wv.tick(T); sp(t - .6, V(0, 0, -10));
    look(sh.camera, 26, 12, 40, -4, 8, -10, shake(T, 51.7, .45, .8), T); sh.focus(0, 0, -10);
    return { popups: P(T, 51.75, 'SPLASH!', '#8fe3ff', .13, true), punch: 51.75, flash: T > 51.7 && T < 51.85 ? .6 : 0 };
  } };
});
// 37 …and every single dish comes out spar– sparkling clean!
function cleanField(scene, k) { const mt = dishMountain(scene, 0, -12, 14, 22, 700); mt.clean(1); return mt; }
S(52.4, 54.3, () => {
  const { sh, scene } = park(); cleanField(scene); const sp = sparkles(scene, 50); const c = lou('grin'); scene.add(c.g); const pl = plate(scene, 3, 0, 0xe8322c); const fl = flood(scene, .25);
  return { ...sh, update(T) {
    fl(T, 0, 1); c.g.position.set(0, .4, 8); pl.position.set(0, .35, 8); cheerPose(c, T); sp(T, 0, 2, -4, 1, 5);
    const u = ease(seg(T, 52.4, 54.3)); look(sh.camera, lerp(-12, 8, u), lerp(14, 9, u), lerp(30, 24, u), 0, 4, -2, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 52.45, 'EVERY DISH...', '#ffffff', .13, true) };
  } };
});
S(54.3, 55.5, () => {
  const { sh, scene } = park(); cleanField(scene); const sp = sparkles(scene, 60); const p = plate(scene, 2.4, 0, 0x4f7fd9);
  return { ...sh, update(T) {
    p.position.set(0, 4, 2); p.rotation.set(1.2, T * 2, 0); sp(T, 0, 1, 2, 1, 1.4);
    look(sh.camera, 0, 6.5, 14, 0, 4, 2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 54.35, 'SPARKLING CLEAN!', '#ffe066', .13, true), punch: 54.35, flash: T < 54.45 ? .3 : 0 };
  } };
});
// 38 The whole town cheers!
S(55.5, 56.9, () => {
  const { sh, scene } = park(); cleanField(scene); const cf = confettiSystem(scene, 60, V(0, 14, 0)); const crowd = []; for (let i = 0; i < 14; i++) { const c = i === 6 ? lou('grin') : townie('grin', i); c.g.position.set(-12 + (i % 7) * 4, 0, 6 - Math.floor(i / 7) * 5); scene.add(c.g); crowd.push(c); }
  return { ...sh, update(T) {
    crowd.forEach((c, i) => { cheerPose(c, T + i * .3); c.g.position.y = Math.max(0, Math.sin(T * 7 + i)) * 1.2; }); cf((T - 55.5) % 2);
    const u = ease(seg(T, 55.5, 56.9)); look(sh.camera, lerp(-6, 6, u), 8, 26, 0, 4, 2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 55.55, 'HOORAY!', '#ffd23a', .13, true), punch: 55.55 };
  } };
});
// 39 But then… – music dips, slow push on the mayor (wet, shocked)
S(56.9, 57.75, () => {
  const { sh, scene } = park(); cleanField(scene); const m = mayor('calm'); scene.add(m.g);
  return { ...sh, update(T) {
    m.g.position.set(0, 0, 6); m.g.rotation.y = -.2; idlePose(m, T, .2);
    const u = ease(seg(T, 56.9, 57.75)); look(sh.camera, 1, 6, lerp(20, 17, u), 0, 4.9, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 56.93, 'BUT THEN...', '#bbbbbb', .13, true), vignette: .55 };
  } };
});
// 40 …the mayor sees Lou… – mayor's shocked face, whip-pan
S(57.75, 58.8, () => {
  const { sh, scene } = park(); cleanField(scene); const m = mayor('shock'); scene.add(m.g);
  return { ...sh, update(T) {
    m.g.position.set(0, 0, 6); m.g.rotation.y = .5; shockPose(m, T);
    look(sh.camera, -2, 6, 17, 0, 4.9, 6, shake(T, 58.4, .15, .3), T); sh.focus(0, 0, 6);
    return { popups: P(T, 58.4, 'LOU?!', '#ffffff', .13, true), punch: 58.4, vignette: .45 };
  } };
});
// 41 …smiling in a giant bubble bath. – reveal: giant tub of foam with Lou and a rubber duck
function bathSet() {
  const { sh, scene } = park(); cleanField(scene); const tub = new THREE.Group(); tub.position.set(0, 0, -2); scene.add(tub); bathtub(tub, 2.6); const c = lou('love'); tub.add(c.g); sitPose(c); c.g.position.set(-2, 4.2, .6); c.g.scale.setScalar(1.4); c.g.rotation.y = .2;
  const foam = []; const r = rng(8); for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), foamM()); const x = (r() - .5) * 16, z = (r() - .5) * 7.4; if (Math.abs(x + 2) < 2.6 && z > -1.6) continue; m.position.set(x, 7.4 + r() * 1.6, z); m.scale.setScalar(1 + r() * 1.3); tub.add(m); foam.push(m); }
  const dk = duck(tub, 1.4); dk.position.set(4, 7.6, 1.5); dk.rotation.y = -2.4; const bb = bubbles(scene, 36, 1.2);
  return { sh, scene, tub, c, foam, dk, bb };
}
S(58.8, 60.7, () => {
  const B = bathSet(); const { sh, c } = B;
  return { ...sh, update(T) {
    sitPose(c); c.armL.rotation.z = -2.2; c.armR.rotation.z = 2.2; c.armL.rotation.x = c.armR.rotation.x = -.3; c.setFace('happy'); B.foam.forEach((m, i) => m.position.y += Math.sin(T * 3 + i) * .004); B.dk.position.y = 7.6 + Math.sin(T * 3) * .2; B.bb(T, 0, 8, -2, 9, 14);
    const u = ease(seg(T, 58.8, 60.7)); look(sh.camera, lerp(20, 3, u), lerp(24, 13, u), lerp(46, 17, u), -2.5, lerp(8, 9.5, u), -1.5, 0, T); sh.focus(0, 0, -2);
    return { popups: P(T, 59.5, 'BUBBLE BATH!', '#ff8fe0', .13, true), punch: 59.5 };
  } };
});
// 42 Grandpa eats slowly on purpose! – close: Lou winks with the one meatball on a fork
S(60.7, 62.35, () => {
  const B = bathSet(); const { sh, c } = B; const fk = fork(c.armR); fk.position.set(0, -2.1, .4); const mb = new THREE.Mesh(new THREE.SphereGeometry(.3, 12, 10), M(0x8a4b20)); fk.add(mb); mb.position.y = 1.2;
  return { ...sh, update(T) {
    sitPose(c); c.armR.rotation.x = -1.9; c.armR.rotation.z = -.3; c.armL.rotation.z = -2.4; chew(c, T, .7, 4); c.setFace(T > 61.5 ? 'grin' : 'happy'); B.bb(T, -4, 9, -2, 4, 8);
    const hd = WP(c.head); look(sh.camera, hd.x + 3.5, hd.y + 1.6, hd.z + 9, hd.x + .6, hd.y + .2, hd.z, 0, T); sh.focus(hd.x, 0, hd.z);
    return { popups: P(T, 60.75, 'ON PURPOSE!', '#ffd23a', .13, true), punch: 60.75 };
  } };
});
// 43 He just loves bubble baths! – hearts of bubbles, duck bobbing
S(62.35, 63.8, () => {
  const B = bathSet(); const { sh, c } = B; const sp = sparkles(B.scene, 30, [0xff8fe0, 0xffffff, 0x8fe3ff]);
  return { ...sh, update(T) {
    sitPose(c); c.armL.rotation.z = -2.6 + Math.sin(T * 6) * .2; c.armR.rotation.z = 2.6 - Math.sin(T * 6) * .2; c.setFace('love'); B.bb(T, 0, 8, -2, 8, 14); sp(T, -5.2, 10, -2, 1, 1.4); B.dk.rotation.y = -2.4 + Math.sin(T * 2) * .4;
    const u = ease(seg(T, 62.35, 63.8)); look(sh.camera, lerp(-3, 1, u), 12.5, 16, -2, 9.5, -1.4, 0, T); sh.focus(0, 0, -2);
    return { popups: P(T, 62.4, 'LOVES BUBBLES!', '#ff8fe0', .13, true), punch: 62.4 };
  } };
});
// 44 Would you eat slow or fast? – split: Lou slow vs mailman fast
S(63.8, 65.2, () => {
  const { sh, scene } = town({ seed: 29 }); const ty = table(scene, 0, 2.6, 14); const l = lou('calm'); seat(scene, l, -2.6, .2, 0); const m = mailman('grin'); seat(scene, m, 2.6, .2, 0); const p1 = plate(scene, 1.2, 0, 0x3fae6a); p1.position.set(-2.6, ty + .1, 2.7); const b = bowl(scene, 1.1); b.position.set(2.6, ty, 2.7);
  return { ...sh, update(T) {
    eatPose(l, T, .25); chew(l, T, 1, 3); eatPose(m, T, 3); chew(m, T, 1, 22);
    const u = ease(seg(T, 63.8, 65.2)); look(sh.camera, 0, lerp(7, 6.6, u), lerp(15, 13.5, u), 0, 4.6, 1, 0, T); sh.focus(0, 0, 1);
    return { popups: P(T, 63.85, 'SLOW...', '#4fc3ff', .13, true, .6).concat(P(T, 64.5, 'OR FAST?', '#ff5fa2', .13, true)), punch: T > 64.45 ? 64.5 : 63.85 };
  } };
});
// 45 Follow for part two! + end card – Lou waves from the bubble bath
S(65.2, TOTAL, () => {
  const B = bathSet(); const { sh, scene, c } = B; const cf = confettiSystem(scene, 50, V(0, 18, -2));
  return { ...sh, update(T) {
    sitPose(c); c.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; c.armL.rotation.z = -1.2; c.setFace('grin'); B.bb(T, 0, 8, -2, 9, 14); cf((T - 65.2) % 2.5); B.dk.position.y = 7.6 + Math.sin(T * 3) * .2;
    const hd = WP(c.head); const u = ease(seg(T, 65.2, 68)); look(sh.camera, hd.x + lerp(2, 5, u), hd.y + lerp(3, 6, u), hd.z + lerp(12, 22, u), hd.x + 1, hd.y + 1, hd.z, 0, T); sh.focus(0, 0, -2);
    const end = T > 66.1;
    return { popups: end ? [] : P(T, 65.22, 'FOLLOW!', '#ff2d55', .13, true), punch: T < 65.8 ? 65.22 : undefined, endcard: end ? T - 66.1 : undefined };
  } };
});
