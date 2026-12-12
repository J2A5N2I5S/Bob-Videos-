// RC35 – In a town where every pet grows giant when it gets hungry (Max forgets to feed hamster Peanut; giant Peanut rolls through downtown in his wheel, eats a bus – Max throws a giant sunflower seed from a crane – twist: the mayor forgot his goldfish). Timed to rc35/words.json (voice atempo 1.15)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, dustSystem, room } from '../kit.js';

export const TOTAL = 68.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;

// ---------- characters ----------
function maxKid(f = 'happy') { const c = makeChar({ skin: SKINS.tan, shirt: 0xe94b3c, pants: 0x3b5bdb, hair: 'curly', hairColor: 0x5a3220, shoes: 0xf5f5f5, face: f }); box(c.torso, 1.2, .5, .1, 0xffd23a, 0, .4, .53, .03); return c; }
function mayor(f = 'happy') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x23314d, sleeve: 0x23314d, tie: 0xffd23a, pants: 0x23314d, hair: 'tophat', mustache: true, face: f }); const sash = box(c.torso, .4, 2.4, .1, 0xd6332f, 0, 0, .54, .04); sash.rotation.z = -.6; return c; }
function cop() { return makeChar({ skin: pick(Object.values(SKINS)), shirt: 0x2850b8, pants: 0x1b2440, hair: 'cap', capColor: 0x1b2a6b, badge: true, face: 'shock' }); }

// blocky hamster, ~3.6 units tall at scale 1, faces +z
function hamster() {
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body); const OR = 0xf0a24a, WH = 0xfff4e2, PK = 0xff9fb2;
  box(body, 3.2, 2.6, 3.4, OR, 0, 1.9, 0, .7); box(body, 2.2, 1.9, .3, WH, 0, 1.7, 1.62, .4);
  const head = new THREE.Group(); head.position.set(0, 3.0, 1.2); body.add(head);
  box(head, 2.6, 2.1, 2.1, OR, 0, .4, 0, .6); box(head, 1.6, .9, .4, WH, 0, -.05, 1.0, .3);
  const cheeks = [-1, 1].map(s => { const c = box(head, 1.0, 1.0, 1.0, WH, s * 1.05, -.05, .5, .4); return c; });
  [-1, 1].forEach(s => { const e = box(head, .8, .8, .3, OR, s * .85, 1.65, -.3, .2); box(e, .5, .5, .1, PK, 0, 0, .15, .1); });
  const eyes = [-1, 1].map(s => { const e = box(head, .42, .52, .12, 0x111111, s * .55, .75, 1.06, .1); box(e, .14, .14, .05, 0xffffff, .08, .12, .07, .03); return e; });
  box(head, .38, .28, .2, PK, 0, .32, 1.17, .1);
  const jaw = new THREE.Group(); jaw.position.set(0, -.25, .9); head.add(jaw); box(jaw, 1.0, .35, .5, 0x7a2b2b, 0, -.1, 0, .12); box(jaw, .38, .3, .1, 0xffffff, 0, .12, .28, .03);
  const feet = [[-1, 1.2], [1, 1.2], [-1, -1.1], [1, -1.1]].map(([x, z]) => box(body, .8, .6, .9, PK, x * 1.05, .3, z, .25));
  const paws = [-1, 1].map(s => box(body, .6, .7, .5, PK, s * .65, 2.0, 1.85, .2));
  const tail = box(body, .4, .4, .4, OR, 0, 1.3, -1.8, .15);
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData = { body, head, cheeks, jaw, feet, paws, eyes };
  return g;
}
function hamAnim(h, T, o = {}) { const u = h.userData; const ch = o.chew ? Math.abs(Math.sin(T * 14)) : 0; u.jaw.position.y = -.25 - ch * .35 - (o.open ?? 0) * .5; u.cheeks.forEach(c => c.scale.setScalar(1 + (o.puff ?? 0) * .7 + ch * .1)); u.body.position.y = o.hop ? Math.abs(Math.sin(T * 8)) * .4 : Math.sin(T * 3) * .05; u.head.rotation.x = o.nod ? Math.sin(T * 9) * .15 : 0; u.head.rotation.z = o.tilt ?? 0; u.feet.forEach((f, i) => { f.position.y = .3 + (o.run ? Math.max(0, Math.sin(T * 16 + i * 1.6)) * .5 : 0); }); u.paws.forEach((p, i) => { p.position.y = 2.0 + (o.paw ? Math.sin(T * 12 + i * 3) * .3 : 0); }); u.eyes.forEach(e => e.scale.y = o.angry ? .55 : 1); }
function goldfish() {
  const g = new THREE.Group(); const OR = 0xff7a1a, L = 0xffb347;
  box(g, 4.2, 3.2, 2.2, OR, 0, 0, 0, .9); box(g, 1.6, 2.2, 1.9, L, 1.9, -.1, 0, .6);
  const tail = new THREE.Group(); tail.position.set(-2.2, 0, 0); g.add(tail); const t1 = box(tail, 1.8, 1.6, .25, L, -.8, .7, 0, .3); t1.rotation.z = .5; const t2 = box(tail, 1.8, 1.6, .25, L, -.8, -.7, 0, .3); t2.rotation.z = -.5;
  const fin = box(g, 1.8, 1.2, .2, L, -.2, 1.9, 0, .3); fin.rotation.z = -.3;
  [-1, 1].forEach(s => { const e = box(g, .9, .9, .2, 0xffffff, 1.6, .55, s * 1.1, .3); box(e, .5, .55, .12, 0x111111, .15, -.05, s * .1, .15); });
  const mouth = box(g, .4, .6, .9, 0x8a1f1f, 2.75, -.4, 0, .2);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData = { tail, mouth }; return g;
}
function cat() {
  const g = new THREE.Group(); const C = 0x9aa3ad, D = 0x6c7a8a;
  box(g, 2.2, 2.4, 3.6, C, 0, 1.6, 0, .6); const h = new THREE.Group(); h.position.set(0, 3.2, 1.4); g.add(h); box(h, 2.4, 2.0, 2.0, C, 0, .4, 0, .5);
  [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.1, 4), M(D)); e.position.set(s * .75, 1.8, 0); h.add(e); });
  [-1, 1].forEach(s => { const e = box(h, .45, .6, .1, 0x8cff5a, s * .55, .6, 1.02, .1); box(e, .12, .45, .05, 0x111111, 0, 0, .06, .02); });
  box(h, .35, .25, .1, 0xff9fb2, 0, .15, 1.04, .05);
  const tail = box(g, .5, 3.2, .5, D, 0, 2.6, -2, .2); tail.rotation.x = -.4;
  [[-1, 1.2], [1, 1.2], [-1, -1.2], [1, -1.2]].forEach(([x, z]) => box(g, .6, .8, .6, D, x * .7, .4, z, .2));
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData.tail = tail; return g;
}
function parrot() {
  const g = new THREE.Group(); box(g, 2, 1.8, 3.2, 0x2fbf5a, 0, 0, 0, .6); box(g, 1.7, 1.7, 1.6, 0xe94b3c, 0, .6, 2.0, .5); box(g, .5, .6, .8, 0xffd23a, 0, .3, 3.0, .15); box(g, 1.4, .3, 2.4, 0x2f7bd8, 0, -.1, -2.6, .1);
  [-1, 1].forEach(s => { const e = box(g, .1, .35, .35, 0x111111, s * .86, .9, 2.3, .05); });
  const wl = new THREE.Group(), wr = new THREE.Group(); wl.position.set(-1, .4, 0); wr.position.set(1, .4, 0); g.add(wl); g.add(wr); box(wl, 4, .25, 2.2, 0x2fbf5a, -2, 0, 0, .1); box(wr, 4, .25, 2.2, 0x2fbf5a, 2, 0, 0, .1); box(wl, 1.5, .26, 2.0, 0xffd23a, -3.4, 0, -.1, .1); box(wr, 1.5, .26, 2.0, 0xffd23a, 3.4, 0, -.1, .1);
  g.userData.flap = T => { wl.rotation.z = Math.sin(T * 6) * .6; wr.rotation.z = -Math.sin(T * 6) * .6; }; return g;
}
function dog() {
  const g = new THREE.Group(); const col = 0xc98b4a;
  box(g, 2.4, 1.2, 1.1, col, 0, 1.6, 0, .25); box(g, 1.1, 1.1, 1.1, col, 1.4, 2.4, 0, .25); box(g, .5, .4, .6, 0x2b2b2b, 2.0, 2.3, 0, .1);
  box(g, .25, .6, .5, 0x6b3f20, 1.2, 3.0, .45, .08); box(g, .25, .6, .5, 0x6b3f20, 1.2, 3.0, -.45, .08);
  [.3, -.3].forEach(z => { const e = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), M(0x111111)); e.position.set(1.96, 2.6, z); g.add(e); });
  [[.8, .35], [.8, -.35], [-.8, .35], [-.8, -.35]].forEach(([x, z]) => box(g, .35, 1.1, .35, col, x, .65, z, .08));
  const tail = box(g, .25, .9, .25, col, -1.3, 2.3, 0, .08); tail.rotation.z = .7; g.userData.tail = tail;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
// ---------- props ----------
function wheel(R = 14) {
  const g = new THREE.Group(); const rot = new THREE.Group(); rot.position.y = R; g.add(rot);
  [-1, 1].forEach(s => { const t = new THREE.Mesh(new THREE.TorusGeometry(R, .45, 8, 40), M(0x4fc3ff, { metalness: .3, roughness: .4 })); t.position.z = s * R * .45; t.castShadow = true; rot.add(t); for (let i = 0; i < 8; i++) { const sp = box(rot, .35, R * 2, .35, 0x9be7ff, 0, 0, s * R * .45, .05); sp.rotation.z = i / 8 * Math.PI; } });
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; const r = box(rot, .3, .3, R * .9, 0xd0f4ff, Math.cos(a) * R, Math.sin(a) * R, 0, .05); }
  box(rot, 1.2, 1.2, R * .95, 0xffd23a, 0, 0, 0, .2);
  g.userData.rot = rot; return g;
}
function cage(s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); box(g, 6, .4, 4, 0x2f7bd8, 0, .2, 0, .1); const bars = []; for (let i = 0; i < 12; i++) { const x = -2.8 + (i % 6) * 1.12, z = i < 6 ? 1.9 : -1.9; bars.push(box(g, .12, 4, .12, 0xd8dde3, x, 2.2, z, .02)); } [-2.9, 2.9].forEach(x => { for (let k = 0; k < 4; k++) bars.push(box(g, .12, 4, .12, 0xd8dde3, x, 2.2, -1.4 + k * .95, .02)); }); const top = box(g, 6, .25, 4, 0xd8dde3, 0, 4.2, 0, .05); g.userData = { bars, top }; return g; }
function house(scene, x, z, col = 0xffd166) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); building(g, 0, 0, 14, 10, 12, col); const roof = new THREE.Group(); roof.position.set(0, 10.6, 0); g.add(roof); [-1, 1].forEach(s => { const r = box(roof, 8.6, .7, 13.5, 0xd6332f, s * 3.6, 2.2, 0, .15); r.rotation.z = -s * .55; }); box(g, 2.6, 4.2, .3, 0x8a5a35, 0, 2.1, 6.05, .05); g.userData.roof = roof; return g; }
function seed(s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ map: canvasTex(128, 64, c => { c.fillStyle = '#2b2b2b'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#f2f2f2'; for (let i = 0; i < 8; i++) c.fillRect(i * 16 + 4, 0, 5, 64); }), roughness: .6 })); m.scale.set(.75, 1.7, .45); m.castShadow = true; g.add(m); return g; }
function bike(parent) { const g = new THREE.Group(); parent.add(g); const ws = [-1.6, 1.6].map(x => { const w = new THREE.Mesh(new THREE.TorusGeometry(1, .15, 8, 24), M(0x1a1a1a)); w.position.set(x, 1, 0); g.add(w); return w; }); box(g, 3.4, .25, .25, 0xff2d55, 0, 1.9, 0, .05).rotation.z = .1; box(g, .25, 1.6, .25, 0xff2d55, -.6, 1.8, 0, .05); box(g, .25, 1.6, .25, 0xff2d55, 1.4, 2.0, 0, .05); box(g, 1, .3, .6, 0x222222, -.6, 2.6, 0, .1); box(g, .2, .2, 1.6, 0x222222, 1.5, 2.9, 0, .05); g.userData.ws = ws; return g; }
function crane(scene, x, z, h = 40) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); for (let y = 0; y < h; y += 4) { box(g, 2.6, .3, .3, 0xffc928, 0, y + 2, 1.2, .02); box(g, 2.6, .3, .3, 0xffc928, 0, y + 2, -1.2, .02); box(g, .3, .3, 2.6, 0xffc928, 1.2, y + 2, 0, .02); box(g, .3, .3, 2.6, 0xffc928, -1.2, y + 2, 0, .02); } [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([a, b]) => box(g, .4, h, .4, 0xffc928, a, h / 2, b, .05)); box(g, 30, 1.4, 1.4, 0xffc928, 8, h + .7, 0, .1); box(g, 4, 3, 3, 0xff8a00, -6, h - 1, 0, .2); box(g, 3, 2.6, 2.6, 0x4f7fd9, 0, h + 2.4, 0, .2); return g; }
function candyFactory(scene, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); building(g, 0, 0, 30, 16, 16, 0xff8fc8); [-10, 0, 10].forEach((px, i) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 10, 16), M([0xffd23a, 0x8ecae6, 0x95d5b2][i])); c.position.set(px, 21, -3); c.castShadow = true; g.add(c); }); const s = sign('CANDY FACTORY', 20, 3.4, '#ff2d55', '#ffffff'); s.position.set(0, 12, 8.3); g.add(s); for (let i = 0; i < 3; i++) { const l = new THREE.Group(); l.position.set(-9 + i * 9, 18 + 1, 9); g.add(l); const st = box(l, .4, 6, .4, 0xffffff, 0, 0, 0, .05); const cd = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, .6, 24), M([0xff5fa2, 0x4fc3ff, 0xffd23a][i])); cd.rotation.x = HALF; cd.position.y = 4; l.add(cd); } return g; }
function cityHall(scene, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); box(g, 24, 12, 14, 0xf2ece0, 0, 6, 0, .1); for (let i = 0; i < 6; i++) box(g, 1.2, 10, 1.2, 0xffffff, -10 + i * 4, 5, 7.4, .1); box(g, 26, 1.6, 15, 0xd8cdb8, 0, 12.8, 0, .1); const d = new THREE.Mesh(new THREE.SphereGeometry(5, 20, 12, 0, Math.PI * 2, 0, HALF), M(0x8ecae6)); d.position.y = 13.6; d.castShadow = true; g.add(d); const sg = sign('CITY HALL', 12, 2, '#23314d', '#ffd23a'); sg.position.set(0, 12.8, 7.7); g.add(sg); return g; }
function tv(scene, x, z) { box(scene, 8, 5, .5, 0x111111, x, 6, z, .1); const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 150, g => { g.fillStyle = '#1b6dff'; g.fillRect(0, 0, 256, 150); g.fillStyle = '#7dff6a'; g.fillRect(0, 110, 256, 40); g.fillStyle = '#ff3b3b'; g.fillRect(60, 70, 26, 40); g.fillStyle = '#ffd23a'; g.fillRect(150, 50, 30, 30); g.fillStyle = '#fff'; g.font = `700 22px ${FONT}`; g.fillText('LEVEL 99', 70, 30); }) })); scr.position.set(x, 6, z + .26); scene.add(scr); box(scene, 6, 2.5, 2, 0x6d4c41, x, 1.25, z + .3, .1); }
function bowl(parent, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(.9, .6, .5, 16, 1, true), M(0xff5fa2, { side: THREE.DoubleSide })); b.position.y = .25; g.add(b); const f = new THREE.Mesh(new THREE.CircleGeometry(.6, 16), M(0xf3e1c8)); f.rotation.x = -HALF; f.position.y = .03; g.add(f); return g; }
function policeCar(scene) { const c = vehicle(scene, 0xffffff, 9); box(c, 9.1, .8, 3.7, 0x2850b8, 0, 1.6, 0, .1); const l1 = box(c, .8, .5, 1.2, 0xff2020, -.4, 4.4, -.7, .1), l2 = box(c, .8, .5, 1.2, 0x2050ff, -.4, 4.4, .7, .1); c.userData.lights = [l1, l2]; return c; }
function sirenBlink(c, T) { const k = Math.sin(T * 18) > 0; c.userData.lights[0].material = M(k ? 0xff4040 : 0x661010, { emissive: k ? 0xff0000 : 0, emissiveIntensity: k ? 1.5 : 0 }); c.userData.lights[1].material = M(!k ? 0x4060ff : 0x101a66, { emissive: !k ? 0x2040ff : 0, emissiveIntensity: !k ? 1.5 : 0 }); }
function lake(scene, x, z, r = 40) { const w = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ color: 0x2f8fd8, roughness: .15, metalness: .1 })); w.rotation.x = -HALF; w.position.set(x, .08, z); w.receiveShadow = true; scene.add(w); const rings = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(1, 1.5, 40), new THREE.MeshBasicMaterial({ color: 0xd8f4ff, transparent: true, side: THREE.DoubleSide })); m.rotation.x = -HALF; m.position.set(x, .12, z); scene.add(m); rings.push(m); } return (T, k = 1, cx = x, cz = z) => rings.forEach((m, i) => { const u = ((T * .7 + i / 4) % 1); m.position.set(cx, .12, cz); m.scale.setScalar(1 + u * 18 * k); m.material.opacity = (1 - u) * k; m.visible = k > 0; }); }
function splash(scene, n = 30) { const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.4 + r() * .5, 0), new THREE.MeshStandardMaterial({ color: 0xbfe9ff, transparent: true, opacity: .85 })); m.visible = false; scene.add(m); ps.push({ m, v: new THREE.Vector3((r() - .5) * 14, 8 + r() * 14, (r() - .5) * 14) }); } return (t, x, y, z) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 2; if (!m.visible) return; m.position.set(x + v.x * t, Math.max(0, y + v.y * t - 12 * t * t), z + v.z * t); }); }
function crumbs(scene, n = 20, col = [0xffd23a, 0xf2c230, 0x2b2b2b]) { const r = rng(n + 3); const ps = []; for (let i = 0; i < n; i++) { const m = box(scene, .5 + r(), .5 + r(), .5 + r(), col[i % col.length], 0, 0, 0, .05); m.visible = false; ps.push({ m, v: new THREE.Vector3((r() - .5) * 12, 3 + r() * 9, 4 + r() * 8) }); } return (t, x, y, z) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.6; if (!m.visible) return; m.position.set(x + v.x * t, y + v.y * t - 10 * t * t, z + v.z * t); m.rotation.set(t * 6, t * 5, 0); }); }

// ---------- environments ----------
function city(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.grass ?? 0x7cc66a, 1400); patch(scene, 0, 0, 1400, 15, 0x5a5f6a); for (let x = -200; x < 200; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  patch(scene, 0, -10, 1400, 5, 0xc9c3b6, .03); patch(scene, 0, 10, 1400, 5, 0xc9c3b6, .03);
  const seed = o.seed ?? 0;
  for (let i = 0; i < 34; i++) if (!(o.gap && Math.abs(-210 + i * 12.5) < (o.gapW ?? 14))) building(scene, -210 + i * 12.5, -19, 11.5, (o.tall ?? 11) + ((i * 7 + seed) % 12), 10, COLS[(i + seed) % COLS.length]);
  if (o.front) for (let i = 0; i < 34; i++) building(scene, -210 + i * 12.5, 21, 11.5, 11 + ((i * 5 + seed) % 10), 10, COLS[(i + 3 + seed) % COLS.length]);
  for (let x = -120; x < 120; x += 24) { tree(scene, x + 6, -12.5, 0x5bbf4a, .8); lamp(scene, x + 18, -11); }
  let crowd = () => {};
  if (o.crowd) { const r = rng(seed + 9); const cs = []; for (let i = 0; i < o.crowd; i++) { const c = randomChar(pick(['happy', 'grin', 'shock'])); c.g.position.set((o.cx0 ?? -40) + i * ((o.cx1 ?? 40) - (o.cx0 ?? -40)) / o.crowd + r() * 2, 0, (o.cz ?? -9.5) - r() * 2); c.g.rotation.y = (o.cry ?? 0) + r() * .4 - .2; scene.add(c.g); cs.push({ c, ph: r() * 6 }); } crowd = (T, mode = 0) => cs.forEach(({ c, ph }) => { if (mode === 3) { runPose(c, T * 12 + ph); c.setFace('shock'); } else if (mode === 2) { idlePose(c, T + ph, .3); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.setFace('shock'); } else if (mode === 1) cheerPose(c, T + ph); else idlePose(c, T + ph, .5); }); }
  return { sh, scene, crowd };
}
function inside(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xfff3e6, fog: null, sun: o.sun ?? 1.6, hemi: o.hemi ?? 1.1, shadowSize: 18 }); const { scene } = sh;
  room(scene, 40, 30, 16, o.wall ?? 0xbfe3ff, M(o.floor ?? 0xd8b48a));
  const lt = new THREE.PointLight(0xfff0d0, 260, 60); lt.position.set(0, 13, 6); scene.add(lt);
  box(scene, 10, 6, .2, 0xffffff, -10, 9, -14.9, .05); // window
  return { sh, scene, lt };
}
function park(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [150, 480], shadowSize: 50, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh; ground(scene, 0x7cc66a, 1400);
  const r = rng(o.seed ?? 5); for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = 48 + r() * 40; tree(scene, Math.cos(a) * d, Math.sin(a) * d - 20, 0x5bbf4a, 1 + r() * .5); }
  return { sh, scene };
}

// ======================= SHOTS =======================
// 1 HOOK – giant hamster downtown with a bus half in its mouth, low angle
S(0, 1.77, () => {
  const { sh, scene, crowd } = city({ seed: 1, crowd: 8, cx0: -14, cx1: 14, cz: 9, cry: Math.PI }); const camera = sh.camera; const h = hamster(); h.scale.setScalar(5.5); h.position.set(0, 0, -6); scene.add(h); const bus = vehicle(scene, 0xf2c230, 14, true); const cr = crumbs(scene, 24);
  return { ...sh, update(T) {
    hamAnim(h, T, { chew: true, puff: .6 }); const u = seg(T, 0, 1.77); bus.position.set(0, 12.5 + Math.sin(T * 14) * .4, 10 - u * 2); bus.rotation.set(0, HALF, -.25); bus.scale.setScalar(1 - u * .3); cr(T % .8, 0, 14, 8); crowd(T, 2);
    const k = easeOut(u); look(camera, lerp(-10, 4, k), lerp(3, 5, k), lerp(52, 46, k), 0, lerp(12, 14, k), -4, shake(T, 0, .5, .8), T); sh.focus(0, 0, -4);
    return { popups: P(T, .05, 'HE ATE A BUS?!', '#ffd23a', .13, true), punch: 0, vignette: .2 };
  } };
});
// 2 close-up: stuffed cheeks, bus tail sticking out
S(1.77, 3.13, () => {
  const { sh, scene } = city({ seed: 2 }); const camera = sh.camera; const h = hamster(); h.scale.setScalar(5.5); h.position.set(0, 0, -6); scene.add(h); const bus = vehicle(scene, 0xf2c230, 14, true);
  return { ...sh, update(T) {
    hamAnim(h, T, { chew: true, puff: 1 }); const u = seg(T, 1.77, 3.13); bus.position.set(0, 13, lerp(8, 6, u)); bus.rotation.set(0, HALF, .15); bus.scale.setScalar(.6);
    const k = ease(u); look(camera, lerp(10, 4, k), 17, lerp(34, 28, k), 0, 15, 0, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 1.8, 'A WHOLE BUS!', '#ffffff', .13, true), punch: 1.8 };
  } };
});
// 3 …still hungry! – hamster leans to camera, mouth open, angry eyes
S(3.13, 3.96, () => {
  const { sh, scene } = city({ seed: 3 }); const camera = sh.camera; const h = hamster(); h.scale.setScalar(5.5); h.position.set(0, 0, -6); scene.add(h);
  return { ...sh, update(T) {
    hamAnim(h, T, { open: 1, angry: true, paw: true }); h.userData.body.rotation.x = .2 * easeOut(seg(T, 3.13, 3.5));
    look(camera, 0, 17, lerp(36, 27, easeOut(seg(T, 3.13, 3.96))), 0, 16, 0, shake(T, 3.15, .4), T); sh.focus(0, 0, -6);
    return { popups: P(T, 3.15, 'STILL HUNGRY!', '#ff2d55', .13, true), punch: 3.15, vignette: .35 };
  } };
});
// 4 In a town where every pet… – street with people and pets
S(3.96, 5.5, () => {
  const { sh, scene, crowd } = city({ seed: 4, crowd: 8, cx0: -16, cx1: 16 }); const camera = sh.camera; const d = dog(); d.position.set(-4, 0, -3); scene.add(d); const c = cat(); c.scale.setScalar(.6); c.position.set(5, 0, -4); scene.add(c); const hm = hamster(); hm.scale.setScalar(.35); hm.position.set(0, 0, -2); scene.add(hm);
  return { ...sh, update(T) {
    crowd(T, 0); d.userData.tail.rotation.z = .7 + Math.sin(T * 14) * .4; c.userData.tail.rotation.z = Math.sin(T * 3) * .3; hamAnim(hm, T, { hop: true });
    const u = ease(seg(T, 3.96, 5.5)); look(camera, lerp(-14, 8, u), lerp(10, 6, u), 20, 0, 2, -3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.98, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 3.98 };
  } };
});
// 5 …grows giant when it gets hungry – dog swells next to its tiny owner
S(5.5, 7.06, () => {
  const { sh, scene } = city({ seed: 5 }); const camera = sh.camera; const d = dog(); d.position.set(0, 0, -2); scene.add(d); const ow = randomChar('shock'); ow.g.position.set(5, 0, 3); ow.g.rotation.y = -.8; scene.add(ow.g); const ds = dustSystem(scene, 16);
  return { ...sh, update(T) {
    const g = easeOut(seg(T, 5.6, 6.6)); d.scale.setScalar(1 + g * 6); d.userData.tail.rotation.z = .7 + Math.sin(T * 14) * .4; idlePose(ow, T); ow.armL.rotation.z = -2.6; ow.armR.rotation.z = 2.6; ds(T - 5.7, 0, -2);
    look(camera, lerp(18, 30, g), lerp(5, 12, g), lerp(26, 46, g), 0, lerp(3, 10, g), -2, shake(T, 5.7, .3, 1), T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.52, 'PETS GROW GIANT!', '#ffd23a', .13, true), punch: 5.52 };
  } };
});
// 6 Breakfast five minutes late? – kitchen clock + empty bowl
S(7.06, 8.35, () => {
  const { sh, scene } = inside({ wall: 0xfff1c9 }); const camera = sh.camera; const b = bowl(scene, 0, 0, 3); const ck = new THREE.Mesh(new THREE.CircleGeometry(2.6, 30), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#222'; g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 40); g.stroke(); g.strokeStyle = '#e63946'; g.beginPath(); g.moveTo(128, 128); g.lineTo(150, 50); g.stroke(); }) })); ck.position.set(0, 9, -14.8); scene.add(ck);
  return { ...sh, update(T) {
    const k = ease(seg(T, 7.06, 8.35)); look(camera, 0, lerp(9, 4, k), lerp(8, 10, k), 0, lerp(9, 1, k), lerp(-14, 0, k), 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.08, '5 MINUTES LATE?', '#ff2d55', .13, true), punch: 7.08 };
  } };
});
// 7 Your cat is bigger than your house
S(8.35, 10.3, () => {
  const { sh, scene, crowd } = city({ seed: 7, crowd: 4, cx0: 6, cx1: 18, cz: 6 }); const camera = sh.camera; house(scene, 0, -2); const c = cat(); c.scale.setScalar(5); c.position.set(-2, 11, -6); c.rotation.y = .4; scene.add(c);
  return { ...sh, update(T) {
    c.userData.tail.rotation.z = Math.sin(T * 3) * .4; crowd(T, 2); const u = ease(seg(T, 8.35, 10.3));
    look(camera, lerp(30, 18, u), lerp(8, 14, u), lerp(36, 44, u), 0, 14, -4, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 8.37, 'YOUR CAT...', '#ffffff', .13, true, .8).concat(P(T, 9.04, 'BIGGER THAN YOUR HOUSE!', '#ffd23a', .13, true)), punch: T > 9 ? 9.04 : 8.37 };
  } };
});
// 8 goldfish needs the whole swimming pool – splash
S(10.3, 12.52, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [150, 480], shadowSize: 40 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0xf2e6d8, 800); box(scene, 26, 1, 16, 0xffffff, 0, -.3, 0, .1); const w = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), M(0x3ec6ff, { roughness: .1 })); w.rotation.x = -HALF; w.position.y = .25; scene.add(w); const f = goldfish(); f.scale.setScalar(2.6); scene.add(f); const sp = splash(scene, 36); [-8, 8].forEach(x => { const u = box(scene, 2, 3, 2, 0xff5fa2, x, 1.5, 11, .3); });
  return { ...sh, update(T) {
    const u = seg(T, 10.4, 11.2); f.position.set(0, lerp(-2, 5, easeOut(u)) + Math.sin(T * 4) * .3, 0); f.rotation.z = Math.sin(T * 3) * .15; f.userData.tail.rotation.y = Math.sin(T * 10) * .5; sp(T - 10.5, 0, 1, 0);
    const k = ease(seg(T, 10.3, 12.52)); look(camera, lerp(-20, 14, k), 14, 26, 0, 4, 0, shake(T, 10.5, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 10.5, 'THE WHOLE POOL!', '#4fc3ff', .13, true), punch: 10.5 };
  } };
});
// 9 parrot blocks out the sun – giant shadow over the crowd
S(12.52, 15.1, () => {
  const { sh, scene, crowd } = city({ seed: 9, crowd: 10, cx0: -18, cx1: 18, cz: 4 }); const camera = sh.camera; const p = parrot(); p.scale.setScalar(6); scene.add(p);
  return { ...sh, update(T) {
    const u = seg(T, 12.52, 15.1); p.position.set(lerp(-60, 30, u), 30, -4); p.rotation.y = HALF; p.userData.flap(T); crowd(T, 2); sh.sun.intensity = lerp(2.6, .5, seg(T, 13.6, 14.4)); sh.hemi.intensity = lerp(1.25, .55, seg(T, 13.6, 14.4));
    look(camera, 0, 5, 72, p.position.x * .6, 22, -4, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 12.55, 'HUNGRY PARROT!', '#3dd16b', .13, true, 1.85).concat(P(T, 14.44, 'NO MORE SUN!', '#ffd23a', .13, true)), punch: T > 14.4 ? 14.44 : 12.55, vignette: lerp(0, .5, seg(T, 13.6, 14.4)) };
  } };
});
// 10 Max has a tiny hamster… – Max's room, waves
S(15.1, 16.35, () => {
  const { sh, scene } = inside(); const camera = sh.camera; const m = maxKid('grin'); m.g.position.set(-2, 0, 0); scene.add(m.g); box(scene, 6, 3, 4, 0xffffff, 4, 1.5, -1, .1); const cg = cage(.6); cg.position.set(4, 3, -1); scene.add(cg); const h = hamster(); h.scale.setScalar(.35); h.position.set(4, 3.25, -1); scene.add(h);
  return { ...sh, update(T) {
    idlePose(m, T, .3); m.armR.rotation.z = 2.5 + Math.sin(T * 10) * .35; hamAnim(h, T, { hop: true });
    const k = ease(seg(T, 15.1, 16.35)); look(camera, lerp(-4, 0, k), 6, lerp(16, 13, k), 1, 4.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 15.12, 'THIS IS MAX', '#ff5fa2', .13, true), punch: 15.12 };
  } };
});
// 11 …named Peanut – close-up tiny hamster in cage
S(16.35, 17.32, () => {
  const { sh, scene } = inside(); const camera = sh.camera; box(scene, 6, 3, 4, 0xffffff, 0, 1.5, 0, .1); const cg = cage(.6); cg.position.set(0, 3, 0); scene.add(cg); const h = hamster(); h.scale.setScalar(.35); h.position.set(0, 3.25, .2); scene.add(h);
  return { ...sh, update(T) {
    hamAnim(h, T, { nod: true, paw: true }); h.rotation.y = Math.sin(T * 2) * .3;
    const k = easeOut(seg(T, 16.35, 17.32)); look(camera, lerp(2, .4, k), 4.6, lerp(6, 3.6, k), 0, 4, 0, 0, T); sh.focus(0, 3, 0);
    return { popups: P(T, 16.63, 'PEANUT!', '#ffd23a', .13, true), punch: 16.63 };
  } };
});
// 12 Max playing video games all day – TV glow, couch
S(17.32, 19.18, () => {
  const { sh, scene, lt } = inside({ hemi: .6 }); lt.intensity = 80; const camera = sh.camera; tv(scene, 0, -12); box(scene, 10, 2.2, 3.5, 0x7b5bd6, 0, 1.1, 2, .3); box(scene, 10, 3, 1, 0x7b5bd6, 0, 2.6, 3.6, .3); const m = maxKid('determined'); m.g.position.set(0, .6, 2); m.g.rotation.y = Math.PI; scene.add(m.g); const pad = box(scene, 1.4, .4, .7, 0x222222, 0, 0, 0, .1); const glow = new THREE.PointLight(0x4f8bff, 160, 30); glow.position.set(0, 6, -9); scene.add(glow);
  return { ...sh, update(T) {
    resetPose(m); m.hips.position.y = 2.4; m.legL.rotation.x = -1.4; m.legR.rotation.x = -1.4; m.armL.rotation.x = -1.1 + Math.sin(T * 20) * .1; m.armR.rotation.x = -1.1 - Math.sin(T * 22) * .1; glow.intensity = 140 + Math.sin(T * 17) * 60; const wp = new THREE.Vector3(); m.armR.getWorldPosition(wp); pad.position.set(0, wp.y - 1, wp.z - 1.4);
    const k = ease(seg(T, 17.32, 19.18)); look(camera, lerp(-10, -5, k), 8, lerp(13, 10, k), 0, 5, -5, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 17.4, 'VIDEO GAMES...', '#4fc3ff', .13, true, 1.2).concat(P(T, 18.64, 'ALL DAY!', '#ffffff', .13, true)), punch: T > 18.6 ? 18.64 : 17.4, vignette: .3 };
  } };
});
// 13 …forgot to feed him – empty bowl, Peanut starts swelling
S(19.18, 20.59, () => {
  const { sh, scene } = inside(); const camera = sh.camera; box(scene, 8, 3, 5, 0xffffff, 0, 1.5, 0, .1); const cg = cage(.9); cg.position.set(0, 3, 0); scene.add(cg); const b = bowl(scene, 1.6, .8, 1); b.position.y = 3.2; const h = hamster(); h.position.set(-.6, 3.25, 0); scene.add(h);
  return { ...sh, update(T) {
    const g = easeIn(seg(T, 19.6, 20.59)); h.scale.setScalar(.45 + g * .45); hamAnim(h, T, { angry: T > 19.9, puff: g }); h.position.x = -.6 + Math.sin(T * 40) * .05 * g;
    look(camera, 3, 6, 7, 0, 4, 0, shake(T, 20.1, .1, .5), T); sh.focus(0, 3, 0);
    return { popups: P(T, 19.2, 'EMPTY BOWL!', '#ff2d55', .13, true, .8).concat(P(T, 19.83, 'HE FORGOT TO FEED HIM!', '#ffffff', .13, true)), punch: T > 19.8 ? 19.83 : 19.2, vignette: .3 };
  } };
});
// 14 Crack! – cage bars burst, hamster grows huge in the room
S(20.59, 21.91, () => {
  const { sh, scene } = inside(); const camera = sh.camera; const cg = cage(.9); cg.position.set(0, 0, 0); scene.add(cg); const h = hamster(); scene.add(h); const r = rng(14); const vs = cg.userData.bars.map(() => new THREE.Vector3((r() - .5) * 20, 6 + r() * 10, (r() - .5) * 20)); cg.userData.bars.forEach(b => { b.userData.x0 = b.position.x; b.userData.z0 = b.position.z; });
  return { ...sh, update(T) {
    const g = easeOut(seg(T, 20.6, 21.5)); h.scale.setScalar(.9 + g * 3.2); hamAnim(h, T, { angry: true, open: .6 }); const t = Math.max(0, T - 20.62);
    cg.userData.bars.forEach((b, i) => { const v = vs[i]; if (t > 0) { b.position.set(b.userData.x0 + v.x * t * .5, 2.2 + v.y * t - 9 * t * t, b.userData.z0 + v.z * t * .5); b.rotation.set(t * 8, t * 3, t * 5); } }); cg.userData.top.position.y = 4.2 + t * 14;
    look(camera, 8, lerp(6, 10, g), lerp(16, 36, g), 0, 4 + g * 4, 0, shake(T, 20.62, .6, .8), T); sh.focus(0, 0, 0);
    return { popups: P(T, 20.62, 'CRACK!', '#ff2d55', .13, true), punch: 20.62 };
  } };
});
// 15 the roof flies off the house – exterior, giant head pops out
S(21.91, 24.45, () => {
  const { sh, scene, crowd } = city({ seed: 15, crowd: 6, cx0: -18, cx1: 18, cz: 9, cry: Math.PI }); const camera = sh.camera; const hs = house(scene, 0, -2); const h = hamster(); h.position.set(0, 0, -2); scene.add(h); const ds = dustSystem(scene, 20);
  return { ...sh, update(T) {
    const g = easeOut(seg(T, 21.95, 22.9)); h.scale.setScalar(2.5 + g * 3.5); hamAnim(h, T, { angry: true, paw: true, open: .5 }); const t = Math.max(0, T - 22.6); const rf = hs.userData.roof; rf.position.set(t * 6, 10.6 + t * 22 - 6 * t * t, t * 4); rf.rotation.set(t * 2, t, t * 1.5); ds(T - 22.6, 0, -2); crowd(T, 2);
    const k = ease(seg(T, 21.91, 24.45)); look(camera, lerp(-10, 8, k), lerp(8, 12, k), lerp(46, 52, k), 0, 14, -2, shake(T, 22.6, .5, 1), T); sh.focus(0, 0, -2);
    return { popups: P(T, 22.0, 'BOOM!', '#ffd23a', .13, true, .9).concat(P(T, 22.92, 'THE ROOF FLIES OFF!', '#ffffff', .13, true)), punch: T > 22.88 ? 22.92 : 22.0 };
  } };
});
// 16 CTA 1 – Max points at the viewer, giant Peanut behind him
S(24.45, 26.16, () => {
  const { sh, scene } = city({ seed: 16 }); const camera = sh.camera; const m = maxKid('shock'); m.g.position.set(0, 0, 6); scene.add(m.g); const h = hamster(); h.scale.setScalar(6); h.position.set(7, 0, -26); h.rotation.y = -.3; scene.add(h); house(scene, -14, -16, 0x95d5b2);
  return { ...sh, update(T) {
    idlePose(m, T, .3); m.armR.rotation.x = -1.55 + Math.sin(T * 8) * .06; hamAnim(h, T, { chew: true, paw: true });
    const k = ease(seg(T, 24.45, 26.16)); look(camera, lerp(-2, 2, k), 5, lerp(18, 16, k), 0, lerp(6, 8, k), 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 24.47, text: 'COMMENT "SNACK"', sub: 'would you feed him?' }, popups: P(T, 24.47, 'YOUR TURN!', '#ffd23a', .13, true), punch: 24.47 };
  } };
});
// 17 Peanut jumps into his giant wheel
S(26.16, 27.58, () => {
  const { sh, scene } = city({ seed: 17 }); const camera = sh.camera; const w = wheel(14); w.position.set(0, 0, -2); w.rotation.y = HALF; scene.add(w); const h = hamster(); h.scale.setScalar(4.2); scene.add(h);
  return { ...sh, update(T) {
    const u = seg(T, 26.2, 27.1); h.position.set(lerp(-22, 0, u), 18 * 4 * u * (1 - u), -2); h.rotation.y = HALF; hamAnim(h, T, { run: u < 1 }); w.userData.rot.rotation.z = -Math.max(0, T - 27.1) * 3;
    look(camera, lerp(-6, 4, ease(seg(T, 26.16, 27.58))), 12, 46, -4, 12, -2, shake(T, 27.1, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 26.2, 'JUMP!', '#ffffff', .13, true, .95).concat(P(T, 27.2, 'GIANT WHEEL!', '#4fc3ff', .13, true)), punch: T > 27.15 ? 27.2 : 26.2 };
  } };
});
// 18 …rolls straight into downtown – wheel rolling toward camera down the street
S(27.58, 29.73, () => {
  const { sh, scene, crowd } = city({ seed: 18, front: true, crowd: 10, cx0: -30, cx1: 30, cz: 12, cry: Math.PI }); const camera = sh.camera; const w = wheel(14); scene.add(w); const h = hamster(); h.scale.setScalar(4.2); scene.add(h); const ds = dustSystem(scene, 20);
  return { ...sh, update(T) {
    const u = T - 27.58; const x = -60 + u * 28; w.position.set(x, 0, 0); w.rotation.y = 0; w.userData.rot.rotation.z = -x / 14; h.position.set(x, .6, 0); h.rotation.y = HALF; hamAnim(h, T, { run: true }); ds((u * 2) % 1.2, x - 6, 0); crowd(T, 3);
    look(camera, x + 30, 7, 13, x, 12, 0, .15, T); sh.focus(x, 0, 0);
    return { popups: P(T, 27.6, 'ROLLING...', '#ffffff', .13, true, 1.05).concat(P(T, 28.7, 'INTO DOWNTOWN!', '#ffd23a', .13, true)), punch: T > 28.65 ? 28.7 : 27.6, speed: .5 };
  } };
});
// 19 Cars fly – cars launched into the air by the wheel
S(29.73, 30.33, () => {
  const { sh, scene } = city({ seed: 19 }); const camera = sh.camera; const r = rng(19); const cars = []; for (let i = 0; i < 5; i++) { const c = vehicle(scene, COLS[i] ^ 0x202020, 8); cars.push({ c, x: -12 + i * 6, v: new THREE.Vector3((r() - .5) * 10, 18 + r() * 10, (r() - .5) * 10), s: r() * 6 }); }
  return { ...sh, update(T) {
    cars.forEach(({ c, x, v, s }) => { const t = Math.max(0, T - 29.73 + .1); c.position.set(x + v.x * t, v.y * t - 6 * t * t, v.z * t); c.rotation.set(t * s, t * 2, t * s * .7); });
    look(camera, 0, 6, 34, 0, 9, 0, shake(T, 29.74, .5, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, 29.75, 'CARS FLY!', '#ff2d55', .13, true), punch: 29.75, speed: .5 };
  } };
});
// 20 Police sirens everywhere – police cars chasing the wheel
S(30.33, 31.95, () => {
  const { sh, scene } = city({ seed: 20, front: true }); const camera = sh.camera; const w = wheel(14); scene.add(w); const h = hamster(); h.scale.setScalar(4.2); scene.add(h); const pcs = [0, 1, 2].map(() => policeCar(scene));
  return { ...sh, update(T) {
    const u = T - 30.33; const x = u * 26; w.position.set(x + 30, 0, 0); w.userData.rot.rotation.z = -x / 14; h.position.set(x + 30, .6, 0); h.rotation.y = HALF; hamAnim(h, T, { run: true });
    pcs.forEach((c, i) => { c.position.set(x - i * 12, 0, (i - 1) * 4); sirenBlink(c, T + i * .3); });
    look(camera, x - 22, 7, 13, x + 6, 6, 0, .15, T); sh.focus(x, 0, 0);
    return { popups: P(T, 30.35, 'POLICE!', '#4fc3ff', .13, true), punch: 30.35, speed: .4 };
  } };
});
// 21 He grabs the bus and eats it like a cracker
S(31.95, 34.23, () => {
  const { sh, scene, crowd } = city({ seed: 21, crowd: 6, cx0: -20, cx1: 20, cz: 9, cry: Math.PI }); const camera = sh.camera; const h = hamster(); h.scale.setScalar(5.5); h.position.set(0, 0, -6); scene.add(h); const bus = vehicle(scene, 0xf2c230, 14, true); const cr = crumbs(scene, 26);
  return { ...sh, update(T) {
    const lift = easeOut(seg(T, 32.0, 32.7)); const bite = T > 33.0; bus.position.set(lerp(-14, 0, lift), lerp(0, 12.5, lift), lerp(4, 8, lift)); bus.rotation.set(0, HALF * lift, -.3 * lift); if (T > 33.4) bus.scale.set(1, 1, Math.max(.2, 1 - (T - 33.4) * .9)); hamAnim(h, T, { chew: bite, open: !bite ? lift : 0, puff: bite ? .6 : 0 }); cr(T - 33.05, 0, 17, 2); cr; crowd(T, 2);
    const k = ease(seg(T, 31.95, 34.23)); look(camera, lerp(16, 6, k), lerp(8, 14, k), lerp(34, 26, k), 0, 13, -2, shake(T, 33.05, .4), T); sh.focus(0, 0, -4);
    return { popups: P(T, 31.97, 'HE GRABS THE BUS...', '#ffffff', .13, true, 1.1).concat(P(T, 33.08, 'CRUNCH!', '#ffd23a', .13, true)), punch: T > 33.0 ? 33.08 : 31.97 };
  } };
});
// 22 Max jumps on his bike – side view, pedalling fast
S(34.23, 35.48, () => {
  const { sh, scene } = city({ seed: 22 }); const camera = sh.camera; const rig = new THREE.Group(); scene.add(rig); const bk = bike(rig); const m = maxKid('determined'); m.g.position.set(-.4, .2, 0); m.g.rotation.y = HALF; rig.add(m.g); const sd = seed(1.2); sd.position.set(-.8, 6.6, -1.6); sd.rotation.z = 1.2; rig.add(sd);
  return { ...sh, update(T) {
    const jump = easeOut(seg(T, 34.23, 34.6)); const u = Math.max(0, T - 34.6); rig.position.set(u * 14, 0, 0); m.g.position.y = .2 + (1 - jump) * 2; resetPose(m); m.hips.position.y = 2.2; m.legL.rotation.x = -1 + Math.sin(T * 18) * .6; m.legR.rotation.x = -1 - Math.sin(T * 18) * .6; m.armR.rotation.x = -1.3; m.armL.rotation.z = -2.8; bk.userData.ws.forEach(w => w.rotation.z = -T * 12);
    look(camera, rig.position.x + 2, 4, 13, rig.position.x + 1, 3.8, 0, 0, T); sh.focus(rig.position.x, 0, 0);
    return { popups: P(T, 34.25, 'MAX TO THE RESCUE!', '#ff5fa2', .13, true), punch: 34.25 };
  } };
});
// 23 …with the only food he has – fast tracking shot
S(35.48, 36.87, () => {
  const { sh, scene } = city({ seed: 23 }); const camera = sh.camera; const rig = new THREE.Group(); scene.add(rig); const bk = bike(rig); const m = maxKid('determined'); m.g.position.set(-.4, .2, 0); m.g.rotation.y = HALF; rig.add(m.g); const sd = seed(1.2); sd.position.set(-.8, 6.6, -1.6); sd.rotation.z = 1.2; rig.add(sd);
  return { ...sh, update(T) {
    const u = T - 35.48; rig.position.set(u * 22, 0, 2); resetPose(m); m.hips.position.y = 2.2; m.legL.rotation.x = -1 + Math.sin(T * 18) * .6; m.legR.rotation.x = -1 - Math.sin(T * 18) * .6; m.armR.rotation.x = -1.3; m.armL.rotation.z = -2.8; bk.userData.ws.forEach(w => w.rotation.z = -T * 14);
    look(camera, rig.position.x + 11, 4.5, 6, rig.position.x, 4.5, 2, .1, T); sh.focus(rig.position.x, 0, 0);
    return { popups: P(T, 35.5, 'THE ONLY FOOD HE HAS...', '#ffffff', .13, true), punch: 35.5, speed: .6 };
  } };
});
// 24 one giant sunflow– sunflower seed! – seed hero close-up
S(36.87, 39.44, () => {
  const { sh, scene } = city({ seed: 24 }); const camera = sh.camera; const m = maxKid('grin'); scene.add(m.g); const sd = seed(1.6); scene.add(sd); const sp = []; for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.18, 0), new THREE.MeshBasicMaterial({ color: [0xffffff, 0xffe066][i % 2] })); scene.add(s); sp.push(s); }
  return { ...sh, update(T) {
    idlePose(m, T, .2); m.armR.rotation.z = 2.95; m.armL.rotation.z = -2.95; sd.position.set(0, 9.6, .3); sd.rotation.y = T * 1.5; sp.forEach((s, i) => { const a = i / 16 * 6.28 + T * 2; s.position.set(Math.cos(a) * 2.6, 9.6 + Math.sin(a * 2) * 2.4, Math.sin(a) * 1.2 + .5); });
    const k = ease(seg(T, 36.87, 39.44)); look(camera, lerp(5, -3, k), lerp(5, 8.5, k), lerp(14, 8, k), 0, lerp(6, 9, k), 0, shake(T, 38.33, .15), T); sh.focus(0, 0, 0);
    return { popups: P(T, 37.36, 'SUNFLOW-', '#ffd23a', .13, true, .97).concat(P(T, 38.33, 'SUNFLOWER SEED!', '#ffd23a', .13, true)), punch: T > 38.3 ? 38.33 : 36.89 };
  } };
});
// 25 The wheel is rolling right toward the candy factory
S(39.44, 41.88, () => {
  const { sh, scene } = city({ seed: 25, gap: true, gapW: 24 }); const camera = sh.camera; candyFactory(scene, 0, -24); const w = wheel(14); scene.add(w); const h = hamster(); h.scale.setScalar(4.2); scene.add(h);
  return { ...sh, update(T) {
    const u = T - 39.44; const z = 70 - u * 18; w.position.set(0, 0, z); w.rotation.y = -HALF; w.userData.rot.rotation.z = z / 14; h.position.set(0, .6, z); h.rotation.y = Math.PI; hamAnim(h, T, { run: true });
    const k = ease(seg(T, 39.44, 41.88)); look(camera, lerp(30, 20, k), lerp(20, 26, k), z + 40, 0, 12, z - 30, .1, T); sh.focus(0, 0, z - 10);
    return { popups: P(T, 39.46, 'TOWARD...', '#ffffff', .13, true, 1.36).concat(P(T, 40.84, 'THE CANDY FACTORY!', '#ff5fa2', .13, true)), punch: T > 40.8 ? 40.84 : 39.46, vignette: .25 };
  } };
});
// 26 CTA 2 – Max on the bike points at the viewer
S(41.88, 44.24, () => {
  const { sh, scene } = city({ seed: 26 }); const camera = sh.camera; const rig = new THREE.Group(); scene.add(rig); rig.rotation.y = .3; const bk = bike(rig); const m = maxKid('grin'); m.g.position.set(-.4, .2, 0); m.g.rotation.y = HALF; rig.add(m.g); const w = wheel(14); w.position.set(-50, 0, -6); scene.add(w); const h = hamster(); h.scale.setScalar(4.2); scene.add(h);
  return { ...sh, update(T) {
    const u = T - 41.88; rig.position.set(u * 6, 0, 0); resetPose(m); m.hips.position.y = 2.2; m.legL.rotation.x = -1 + Math.sin(T * 12) * .6; m.legR.rotation.x = -1 - Math.sin(T * 12) * .6; m.armL.rotation.x = -1.3; m.armR.rotation.z = 1.2; m.armR.rotation.y = -1.2; m.head.rotation.y = -1.0; bk.userData.ws.forEach(ww => ww.rotation.z = -T * 8);
    w.position.x = -50 + u * 8; w.userData.rot.rotation.z = -w.position.x / 14; h.position.set(w.position.x, .6, -6); h.rotation.y = HALF; hamAnim(h, T, { run: true });
    look(camera, rig.position.x + 6, 5.5, 11, rig.position.x + .5, 5, 0, 0, T); sh.focus(rig.position.x, 0, 0);
    return { cta: { kind: 'follow', t0: 41.9, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' }, popups: P(T, 43.3, 'EVEN CRAZIER!', '#ffd23a', .13, true), punch: T > 43.25 ? 43.3 : 41.9 };
  } };
});
// 27 Max climbs the crane
S(44.24, 45.46, () => {
  const { sh, scene } = city({ seed: 27 }); const camera = sh.camera; crane(scene, 0, -2, 40); const m = maxKid('determined'); m.g.rotation.y = Math.PI; scene.add(m.g);
  return { ...sh, update(T) {
    const u = T - 44.24; const y = u * 8; m.g.position.set(0, y, -.4); resetPose(m); const s = Math.sin(T * 12); m.armL.rotation.x = -2.8 + s * .4; m.armR.rotation.x = -2.8 - s * .4; m.legL.rotation.x = -.8 + s * .5; m.legR.rotation.x = -.8 - s * .5;
    look(camera, 8, y + 2, 16, 0, y + 4, -1, 0, T); sh.focus(0, y, 0);
    return { popups: P(T, 44.26, 'CLIMB!', '#ffd23a', .13, true), punch: 44.26 };
  } };
});
// 28 higher and higher – top of the crane, wheel tiny below
S(45.46, 46.82, () => {
  const { sh, scene } = city({ seed: 28, front: true }); const camera = sh.camera; crane(scene, 0, -2, 40); const m = maxKid('determined'); scene.add(m.g); const w = wheel(14); scene.add(w); const h = hamster(); h.scale.setScalar(4.2); scene.add(h);
  return { ...sh, update(T) {
    const u = T - 45.46; m.g.position.set(10, 41.4, 0); idlePose(m, T, .3); m.head.rotation.x = .5; w.position.set(-40 + u * 10, 0, 6); w.userData.rot.rotation.z = -w.position.x / 14; h.position.set(w.position.x, .6, 6); h.rotation.y = HALF; hamAnim(h, T, { run: true });
    const k = ease(seg(T, 45.46, 46.82)); look(camera, lerp(30, 22, k), lerp(30, 52, k), 30, 0, lerp(20, 36, k), 0, 0, T); sh.focus(0, 20, 0);
    return { popups: P(T, 45.48, 'HIGHER...', '#ffffff', .13, true, .37).concat(P(T, 45.84, 'AND HIGHER!', '#ffd23a', .13, true)), punch: T > 45.8 ? 45.84 : 45.48 };
  } };
});
// 29 Three… two… one! – close-up, Max winds up the throw
S(46.82, 48.17, () => {
  const { sh, scene } = city({ seed: 29 }); const camera = sh.camera; crane(scene, 0, -2, 40); const m = maxKid('determined'); m.g.position.set(10, 41.4, 0); scene.add(m.g); const sd = seed(1.3); scene.add(sd);
  return { ...sh, update(T) {
    idlePose(m, T, .2); const w = ease(seg(T, 46.82, 48.0)); m.armR.rotation.z = 1.5 + w * 1.4; m.armR.rotation.x = .6 * w; m.hips.rotation.y = .3 * w; const wp = new THREE.Vector3(); m.armR.getWorldPosition(wp); sd.position.set(wp.x + .3, wp.y + 2 * (1 - w) + 2.2 * w, wp.z + 1); sd.rotation.z = 1;
    look(camera, 14, 46, 9, 10, 45.5, 0, shake(T, 47.69, .2), T); sh.focus(10, 40, 0);
    return { popups: P(T, 46.84, '3...', '#ffffff', .2, true, .26).concat(P(T, 47.1, '2...', '#ffd23a', .2, true, .58)).concat(P(T, 47.69, '1!', '#ff2d55', .2, true)), punch: T > 47.65 ? 47.69 : T > 47.08 ? 47.1 : 46.84, vignette: .3 };
  } };
});
// 30 He throws the seed! – seed arcs down toward the wheel
S(48.17, 49.32, () => {
  const { sh, scene } = city({ seed: 30 }); const camera = sh.camera; crane(scene, 0, -2, 40); const m = maxKid('grin'); m.g.position.set(10, 41.4, 0); scene.add(m.g); const sd = seed(1.6); scene.add(sd);
  return { ...sh, update(T) {
    idlePose(m, T, .2); m.armR.rotation.x = -2.2; m.armR.rotation.z = .4; const u = seg(T, 48.2, 49.32); sd.position.set(lerp(11, -10, u), 46 - 30 * u + 12 * Math.sin(u * Math.PI), lerp(1, 8, u)); sd.rotation.set(T * 10, T * 6, 0);
    look(camera, sd.position.x + 12, sd.position.y + 4, sd.position.z + 14, sd.position.x, sd.position.y, sd.position.z, 0, T); sh.focus(sd.position.x, 20, 0);
    return { popups: P(T, 48.42, 'THROW!', '#ffd23a', .13, true), punch: 48.42, speed: .7 };
  } };
});
// 31 Peanut catches it, crunch…
S(49.32, 51.13, () => {
  const { sh, scene, crowd } = city({ seed: 31, crowd: 8, cx0: -24, cx1: 24, cz: 10, cry: Math.PI }); const camera = sh.camera; const h = hamster(); h.scale.setScalar(5.5); h.position.set(0, 0, -6); scene.add(h); const sd = seed(1.6); scene.add(sd); const cr = crumbs(scene, 22, [0x2b2b2b, 0xf2f2f2]);
  return { ...sh, update(T) {
    const u = seg(T, 49.32, 49.9); sd.position.set(lerp(-8, 0, u), lerp(34, 18, u), lerp(2, 2, u)); sd.rotation.set(T * 10, T * 6, 0); sd.visible = T < 49.95; hamAnim(h, T, { open: T < 49.95 ? u : 0, chew: T > 50.25, puff: T > 49.95 ? .8 : 0, paw: true }); cr(T - 50.3, 0, 17, 2); crowd(T, 2);
    const k = ease(seg(T, 49.32, 51.13)); look(camera, lerp(-10, 4, k), lerp(14, 20, k), lerp(32, 22, k), 0, 17, -4, shake(T, 50.3, .35), T); sh.focus(0, 0, -4);
    return { popups: P(T, 49.7, 'CATCH!', '#ffffff', .13, true, .58).concat(P(T, 50.3, 'CRUNCH!', '#ffd23a', .13, true)), punch: T > 50.25 ? 50.3 : 49.7 };
  } };
});
// 32 …and shrinks back to tiny Peanut
S(51.13, 52.73, () => {
  const { sh, scene, crowd } = city({ seed: 32, crowd: 8, cx0: -24, cx1: 24, cz: 10, cry: Math.PI }); const camera = sh.camera; const h = hamster(); h.position.set(0, 0, -6); scene.add(h); const sp = []; for (let i = 0; i < 20; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.4, 0), new THREE.MeshBasicMaterial({ color: [0xffffff, 0xffe066, 0xff8fc8][i % 3] })); scene.add(s); sp.push(s); }
  return { ...sh, update(T) {
    const g = easeIn(seg(T, 51.2, 52.4)); const sc = lerp(5.5, .35, g); h.scale.setScalar(sc); h.rotation.y = g * Math.PI * 4; hamAnim(h, T, { chew: g < .5 }); crowd(T, 2); sp.forEach((s, i) => { const a = i / 20 * 6.28 + T * 4; s.position.set(Math.cos(a) * (2 + sc * 2), sc * 2 + Math.sin(a * 3) * sc, -6 + Math.sin(a) * (2 + sc * 2)); s.visible = g > 0 && g < 1; });
    look(camera, 0, lerp(16, 3, g), lerp(40, 14, g), 0, lerp(14, 1, g), -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 51.27, 'SHRINK!', '#ff8fc8', .13, true), punch: 51.27 };
  } };
});
// 33 right into Max's hand – close-up
S(52.73, 53.98, () => {
  const { sh, scene } = city({ seed: 33 }); const camera = sh.camera; const m = maxKid('love'); m.g.position.set(0, 0, 0); scene.add(m.g); const h = hamster(); h.scale.setScalar(.3); scene.add(h);
  return { ...sh, update(T) {
    idlePose(m, T, .2); m.armR.rotation.x = -1.4; m.armL.rotation.x = -1.4; m.armL.rotation.z = .25; m.armR.rotation.z = -.25; const u = easeOut(seg(T, 52.73, 53.2)); h.position.set(0, lerp(9, 4.6, u), 2.0); h.rotation.y = 0; hamAnim(h, T, { nod: true, paw: true });
    look(camera, lerp(3, 1, seg(T, 52.73, 53.98)), 6, 7, 0, 5.4, 1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 52.75, 'SAFE!', '#ff5fa2', .13, true), punch: 52.75 };
  } };
});
// 34 Everybody cheers! – confetti
S(53.98, 55.23, () => {
  const { sh, scene, crowd } = city({ seed: 34, crowd: 12, cx0: -18, cx1: 18, cz: -2 }); const camera = sh.camera; const m = maxKid('grin'); m.g.position.set(0, 0, 4); scene.add(m.g); const h = hamster(); h.scale.setScalar(.3); scene.add(h); const cf = confettiSystem(scene, 70, new THREE.Vector3(0, 14, 0));
  return { ...sh, update(T) {
    cheerPose(m, T); crowd(T, 1); cf(T - 54.0); const wp = new THREE.Vector3(); m.armR.getWorldPosition(wp); h.position.set(wp.x + .4, wp.y + 1.6, wp.z); hamAnim(h, T, {});
    const k = ease(seg(T, 53.98, 55.23)); look(camera, lerp(-6, 6, k), 7, 18, 0, 5, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 54.0, 'YAAAY!', '#ffd23a', .13, true), punch: 54.0 };
  } };
});
// 35 But wait… why is the lake shaking? – dark lake, ripples
S(55.23, 57.67, () => {
  const { sh, scene } = park({ seed: 35, sky: 0x6c8fb8, sun: 1.0, hemi: .7 }); const camera = sh.camera; const rp = lake(scene, 0, -20, 40); const bub = []; for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd8f4ff, transparent: true, opacity: .8 })); scene.add(b); bub.push(b); } const r = rng(35); const bo = bub.map(() => [(r() - .5) * 10, (r() - .5) * 10, r()]);
  return { ...sh, update(T) {
    const k = seg(T, 55.8, 57.6); rp(T, .4 + k); bub.forEach((b, i) => { const [x, z, p] = bo[i]; const y = ((T * 1.5 + p) % 1) * 1.5; b.position.set(x, y, -20 + z); b.visible = T > 56.1; });
    const s = shake(T, 56.14, .25, 1.6); look(camera, lerp(0, 4, k), lerp(10, 7, k), lerp(30, 22, k), 0, 2, -20, s, T); sh.focus(0, 0, -20);
    return { popups: P(T, 55.25, 'BUT WAIT...', '#ffffff', .13, true, .88).concat(P(T, 56.14, 'THE LAKE IS SHAKING?!', '#4fc3ff', .13, true)), punch: T > 56.1 ? 56.14 : 55.25, vignette: .6 };
  } };
});
// 36 The mayor forgot something too – mayor with empty fish food can, guilty
S(57.67, 59.73, () => {
  const { sh, scene } = park({ seed: 36, sky: 0x6c8fb8, sun: 1.0, hemi: .7 }); const camera = sh.camera; lake(scene, 0, -30, 30); const my = mayor('shock'); my.g.position.set(0, 0, 4); scene.add(my.g); const can = new THREE.Group(); my.armR.add(can); can.position.set(0, -2.2, .4); const cy = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 1, 14), M(0xff7a1a)); can.add(cy); const lb = sign('FISH\nFOOD', .95, .7, '#ffffff', '#ff7a1a'); lb.position.set(0, 0, .46); can.add(lb);
  return { ...sh, update(T) {
    idlePose(my, T, .2); my.armR.rotation.x = -1.3; my.head.rotation.y = Math.sin(T * 6) * .3 * seg(T, 58.2, 59.7);
    const k = ease(seg(T, 57.67, 59.73)); look(camera, lerp(4, 1.5, k), 6.4, lerp(15, 12, k), 0, 6.2, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 57.69, 'THE MAYOR...', '#ffffff', .13, true, .8).concat(P(T, 58.5, 'FORGOT SOMETHING!', '#ff2d55', .13, true)), punch: T > 58.45 ? 58.5 : 57.69, vignette: .45 };
  } };
});
// 37 His goldfish! – giant goldfish bursts from the lake
S(59.73, 60.71, () => {
  const { sh, scene } = park({ seed: 37, sky: 0x7a9fc8 }); const camera = sh.camera; lake(scene, 0, -20, 40); const f = goldfish(); f.scale.setScalar(9); scene.add(f); const sp = splash(scene, 50);
  return { ...sh, update(T) {
    const u = easeOut(seg(T, 59.73, 60.4)); f.position.set(0, lerp(-14, 14, u), -20); f.rotation.set(0, -HALF + .4, .4 * (1 - u)); f.userData.tail.rotation.y = Math.sin(T * 10) * .5; sp(T - 59.8, 0, 2, -20);
    look(camera, 6, 6, 40, 0, lerp(6, 16, u), -20, shake(T, 59.8, .6, .8), T); sh.focus(0, 0, -20);
    return { popups: P(T, 59.75, 'HIS GOLDFISH!', '#ff7a1a', .13, true), punch: 59.75 };
  } };
});
// 38 rising out of the lake, bigger than city hall
S(60.71, 63.44, () => {
  const { sh, scene } = park({ seed: 38, sky: 0x9fc4e8 }); const camera = sh.camera; lake(scene, -16, -30, 40); cityHall(scene, 30, -20, 1); const f = goldfish(); f.scale.setScalar(11); scene.add(f); const cr = []; for (let i = 0; i < 6; i++) { const c = randomChar('shock'); c.g.position.set(14 + i * 4, 0, 4); c.g.rotation.y = Math.PI + .5; scene.add(c.g); cr.push(c); }
  return { ...sh, update(T) {
    const u = seg(T, 60.71, 63.44); f.position.set(-16, 22 + u * 8 + Math.sin(T * 2) * .8, -30); f.rotation.set(0, -.3, .15); f.userData.tail.rotation.y = Math.sin(T * 8) * .5; cr.forEach((c, i) => { idlePose(c, T + i, .2); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.head.rotation.x = -.4; });
    const k = ease(u); look(camera, lerp(50, 34, k), lerp(8, 12, k), lerp(80, 96, k), -2, 22, -24, 0, T); sh.focus(0, 0, -20);
    return { popups: P(T, 60.73, 'RISING...', '#ffffff', .13, true, 1.35).concat(P(T, 62.1, 'BIGGER THAN CITY HALL!', '#ffd23a', .13, true)), punch: T > 62.05 ? 62.1 : 60.73 };
  } };
});
// 39 Who should feed the giant goldfish? – Max & Peanut look up, fish looming
S(63.44, 65.18, () => {
  const { sh, scene } = park({ seed: 39, sky: 0xffb38a }); const camera = sh.camera; lake(scene, 0, -40, 34); const m = maxKid('shock'); m.g.position.set(0, 0, 4); scene.add(m.g); const h = hamster(); h.scale.setScalar(.3); scene.add(h); const f = goldfish(); f.scale.setScalar(8); f.position.set(0, 26, -60); f.rotation.y = -HALF; scene.add(f);
  return { ...sh, update(T) {
    idlePose(m, T, .2); m.head.rotation.x = -.4; m.armL.rotation.x = -1.3; const wp = new THREE.Vector3(); m.armL.getWorldPosition(wp); h.position.set(wp.x, wp.y - 1.2, wp.z + 1); hamAnim(h, T, { tilt: Math.sin(T * 4) * .2 }); f.userData.mouth.scale.y = 1 + Math.abs(Math.sin(T * 5)) * .8; f.position.y = 26 + Math.sin(T * 2);
    const k = ease(seg(T, 63.44, 65.18)); look(camera, lerp(3, 0, k), lerp(4, 3, k), lerp(12, 14, k), 0, lerp(6, 16, k), -10, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 63.46, 'WHO FEEDS IT?', '#ffd23a', .13, true), punch: 63.46 };
  } };
});
// 40 end – goldfish looms over the sunset town, end card
S(65.18, 68.0, () => {
  const { sh, scene, crowd } = city({ seed: 40, crowd: 12, cx0: -20, cx1: 20, cz: 2, sky: 0xffb38a }); const camera = sh.camera; const f = goldfish(); f.scale.setScalar(10); f.rotation.y = -HALF; scene.add(f); const m = maxKid('shock'); m.g.position.set(0, 0, 6); scene.add(m.g);
  return { ...sh, update(T) {
    f.position.set(0, 34 + Math.sin(T * 2) * 1.2, -80); f.userData.tail.rotation.y = Math.sin(T * 6) * .5; f.userData.mouth.scale.y = 1 + Math.abs(Math.sin(T * 4)) * .8; crowd(T, 2); idlePose(m, T, .2); m.armL.rotation.z = -2.6; m.armR.rotation.z = 2.6;
    const k = ease(seg(T, 65.18, 68.0)); look(camera, lerp(-6, 6, k), lerp(5, 8, k), lerp(24, 26, k), 0, 18, -10, 0, T); sh.focus(0, 0, 0);
    return { endcard: T - 66.3, popups: P(T, 65.2, 'FOLLOW FOR PART 2!', '#ffd23a', .3, false, 1.1), punch: 65.2 };
  } };
});
