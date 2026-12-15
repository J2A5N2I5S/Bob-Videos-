// =====================================================================
// RC45 – In a town where every elevator takes you to a random floor of a random building (office worker Wendy must bring the boss's birthday cake to floor 100: jungle floor + gorilla, pool floor + pizza floatie, zero-gravity floor, the elevator drops, she smashes the button with her nose and it shoots up like a rocket – twist: floor 100 is the elevator's own birthday party). Timed to rc45/words.json (voice atempo 1.15)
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
function wendy(f = 'determined') { const c = makeChar({ skin: SKINS.brown, shirt: 0xff7f50, pants: 0x2b2b2b, hair: 'bun', hairColor: 0x111111, face: f, shoes: 0xe94b3c }); box(c.hips, .5, 1.0, .1, 0xffffff, .55, 1.3, .53, .04); c.g.scale.setScalar(.8); return c; }
function boss(f = 'angry') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x2b2b2b, tie: 0xe94b3c, pants: 0x2b2b2b, hair: 'bald', face: f, mustache: true }); c.torso.scale.set(1.25, 1, 1.25); return c; }
function worker(f = 'happy', i = 0) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: [0xffffff, 0x8ecae6, 0xcdb4db, 0xffd166][i % 4], tie: COLS[i % COLS.length], pants: [0x23314d, 0x2b2b2b, 0x6d4c41][i % 3], hair: ['side', 'curly', 'long', 'spiky', 'default'][i % 5], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f }); }
function mailman(f = 'tired') { const c = makeChar({ skin: SKINS.tan, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1f3a8a, face: f }); box(c.head, 1.3, 1.5, .5, 0xf2f2f2, 0, -.62, .55, .25); const bag = box(c.hips, .5, 1.6, 1.6, 0x8a5a35, 1.25, .5, 0, .15); return c; }
function bather(f = 'shock') { const c = makeChar({ skin: SKINS.pale, shirt: SKINS.pale, sleeve: SKINS.pale, pants: SKINS.pale, hair: 'bald', face: f, mustache: true }); const capm = new THREE.Mesh(new THREE.SphereGeometry(.85, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xff8fab)); capm.position.y = 1.2; c.head.add(capm); return c; }
function gorilla(f = 'angry') {
  const c = makeChar({ skin: 0x8a7464, shirt: 0x2e2a28, sleeve: 0x2e2a28, pants: 0x2e2a28, shoes: 0x2e2a28, hair: 'default', hairColor: 0x2e2a28, face: f });
  c.torso.scale.set(1.45, 1.15, 1.4); box(c.hips, 1.6, 1.3, .2, 0x6a5a50, 0, 1.1, .66, .2); c.armL.scale.set(1.3, 1.35, 1.3); c.armR.scale.set(1.3, 1.35, 1.3); c.g.scale.setScalar(1.35); return c;
}
function holdPose(c, T, k = .3) { idlePose(c, T, k); c.armL.rotation.x = -1.25; c.armR.rotation.x = -1.25; c.armL.rotation.z = .15; c.armR.rotation.z = -.15; }
function swimPose(c, T) { resetPose(c); c.hips.rotation.x = 1.25; c.armL.rotation.x = -2.6 + Math.sin(T * 8) * .9; c.armR.rotation.x = -2.6 - Math.sin(T * 8) * .9; c.legL.rotation.x = Math.sin(T * 10) * .5; c.legR.rotation.x = -Math.sin(T * 10) * .5; c.head.rotation.x = -.8; }
function flailPose(c, T) { resetPose(c); c.armL.rotation.z = -2.3 - Math.sin(T * 20) * .5; c.armR.rotation.z = 2.3 + Math.sin(T * 20) * .5; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }

// ---------- props ----------
function cake(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, .14, 24), M(0xffd23a, { metalness: .5, roughness: .35 })); pl.position.y = .05; g.add(pl);
  const cols = [0xff8fab, 0xffffff, 0xff8fab]; let y = .1;
  [1.6, 1.2, .8].forEach((r, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .8, 22), M(cols[i], { roughness: .55 })); m.position.y = y + .4; m.castShadow = true; g.add(m); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + i; const d = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), M(COLS[(k + i) % COLS.length])); d.position.set(Math.cos(a) * r, y + .75, Math.sin(a) * r); g.add(d); } y += .8; });
  for (let k = 0; k < 3; k++) { const cd = box(g, .14, .6, .14, [0x4fc3ff, 0xffd23a, 0x3dd16b][k], -.35 + k * .35, y + .3, 0, .03); const fl = new THREE.Mesh(new THREE.ConeGeometry(.1, .3, 8), new THREE.MeshBasicMaterial({ color: 0xffb020 })); fl.position.set(-.35 + k * .35, y + .75, 0); g.add(fl); }
  return g;
}
function holdCake(c, s = .55) { const k = cake(s); k.position.set(0, .55, 1.8); c.hips.add(k); return k; }
function display(w = 2.4, h = 1.1) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); let cur = null;
  m.userData.set = (txt, col = '#ff3b3b') => { const k = txt + col; if (k === cur) return; cur = k; g.fillStyle = '#121212'; g.fillRect(0, 0, 256, 128); g.fillStyle = col; let fs = 92; g.font = `700 ${fs}px ${FONT}`; const w2 = g.measureText(txt).width; if (w2 > 230) { fs *= 230 / w2; g.font = `700 ${fs}px ${FONT}`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 68); t.needsUpdate = true; };
  m.userData.set('1'); return m;
}
// elevator cabin standing anywhere: front (doors) at local z=0, interior z in [-6,0], floor top y=.4
function elev(parent, o = {}) {
  const g = new THREE.Group(); parent.add(g); const sh = o.shell ?? 0x9aa3ad, inn = o.inner ?? 0xe8d2a8, met = 0xcfd5dc;
  box(g, .4, 9, 6.4, inn, -3.2, 4.5, -3, .05); box(g, .4, 9, 6.4, inn, 3.2, 4.5, -3, .05); box(g, 6.8, 9, .4, inn, 0, 4.5, -6.2, .05); box(g, 6.8, .4, 6.8, inn, 0, 9.2, -3, .05); box(g, 6.8, .4, 6.8, 0x6d4c41, 0, .2, -3, .05);
  box(g, 7.4, 1.6, .6, sh, 0, 8.7, .1, .1); box(g, .9, 9.4, .6, sh, -3.3, 4.7, .1, .1); box(g, .9, 9.4, .6, sh, 3.3, 4.7, .1, .1);
  const dl = box(g, 3.0, 7.9, .25, met, -1.5, 4.35, .05, .05), dr = box(g, 3.0, 7.9, .25, met, 1.5, 4.35, .05, .05);
  const disp = display(2.4, 1.0); disp.position.set(0, 8.7, .42); g.add(disp);
  box(g, .25, 2.6, 1.4, 0x333333, 2.9, 4.3, -1.3, .05); const btn = box(g, .2, .6, .6, M(0xff3b3b, { emissive: 0xff2020, emissiveIntensity: .3 }), 2.75, 4.6, -1.3, .1); for (let i = 0; i < 4; i++) box(g, .2, .3, .3, 0xdddddd, 2.75, 3.4 + (i % 2) * .5, -1.6 + Math.floor(i / 2) * .6, .05);
  const light = new THREE.PointLight(0xfff2d0, 70, 16, 2); light.position.set(0, 7.6, -3); g.add(light);
  const bulb = box(g, 2.4, .15, 1.2, M(0xffffff, { emissive: 0xfff2d0, emissiveIntensity: 1 }), 0, 8.95, -3, .03);
  return { g, disp, btn, light, bulb,
    open(k) { k = clamp(k); dl.position.x = -1.5 - k * 1.35; dr.position.x = 1.5 + k * 1.35; dl.scale.x = dr.scale.x = 1 - k * .9; },
    red(k) { light.color.setRGB(1, lerp(.95, .15, k), lerp(.8, .12, k)); bulb.material = k > .5 ? M(0xff2020, { emissive: 0xff2020, emissiveIntensity: 1 }) : M(0xffffff, { emissive: 0xfff2d0, emissiveIntensity: 1 }); },
    press(k) { btn.material = k > .5 ? M(0x3dff6a, { emissive: 0x3dff6a, emissiveIntensity: 1.2 }) : M(0xff3b3b, { emissive: 0xff2020, emissiveIntensity: .3 }); } };
}
// the elevator as a character (twist)
function buddy(parent, col = 0x9aa3ad, hat = 0xff5fa2, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const body = new THREE.Group(); g.add(body);
  box(body, 5, 8, 4, col, 0, 4, 0, .3); box(body, 5.2, 1.8, 4.2, 0x5a636d, 0, 7.3, 0, .2);
  const dl = box(body, 1.9, 5.2, .2, 0xcfd5dc, -.95, 3.1, 2.05, .05), dr = box(body, 1.9, 5.2, .2, 0xcfd5dc, .95, 3.1, 2.05, .05);
  box(body, 3.6, 5.0, .1, 0x5a1a1a, 0, 3.1, 1.98, .05);
  [-1.2, 1.2].forEach(x => { box(body, 1.1, 1.1, .2, 0xffffff, x, 7.3, 2.15, .2); box(body, .5, .6, .1, 0x111111, x, 7.25, 2.28, .1); });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 16), M(hat)); cone.position.set(.4, 9.6, 0); cone.rotation.z = -.15; body.add(cone); const pm = new THREE.Mesh(new THREE.SphereGeometry(.4, 10, 8), M(0xffffff)); pm.position.set(.65, 11.2, 0); body.add(pm);
  for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.TorusGeometry(1.15 - i * .32, .12, 6, 20), M(0xffd23a)); st.rotation.x = HALF; st.position.set(.4 - i * .07 * 0 + i * .07, 8.6 + i * .8, 0); body.add(st); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, body, mouth(k) { k = clamp(k); dl.position.x = -.95 - k * .9; dr.position.x = .95 + k * .9; dl.scale.x = dr.scale.x = 1 - k * .9; }, bounce(T, ph = 0) { body.position.y = Math.abs(Math.sin(T * 7 + ph)) * 1.2; body.rotation.z = Math.sin(T * 7 + ph) * .08; } };
}
function balloonB(parent, x, y, z, col) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), M(col, { roughness: .35 })); b.scale.set(1, 1.2, 1); g.add(b); box(g, .05, 3, .05, 0xffffff, 0, -2.6, 0, .01); return g; }
function puff(scene, col = 0xffffff, n = 16) { const r = rng(21); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 0), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .9, flatShading: true })); m.visible = false; scene.add(m); ps.push({ m, d: V(r() - .5, r() * .9, r() - .5).normalize(), s: 3 + r() * 4 }); } return (t, o, sc = 1) => ps.forEach(p => { p.m.visible = t > 0 && t < 1; if (!p.m.visible) return; const k = easeOut(t); p.m.position.set(o.x + p.d.x * p.s * k * sc, o.y + p.d.y * p.s * k * sc, o.z + p.d.z * p.s * k * sc); p.m.scale.setScalar((.6 + k * .9) * sc); p.m.material.opacity = .9 * (1 - t) * (1 - t); }); }
function sparks(scene, n = 40, col = [0xfff3a0, 0xffd23a, 0xffffff], g = 10) {
  const r = rng(n + 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.25, .25, .25), new THREE.MeshStandardMaterial({ color: col[i % col.length], emissive: col[i % col.length], emissiveIntensity: 1.1 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 12, 2 + r() * 9, (r() - .5) * 12) }); }
  return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.4; if (!m.visible) return; m.position.set(o.x + v.x * t, o.y + v.y * t - g * t * t, o.z + v.z * t); m.rotation.set(t * 5, t * 7, 0); });
}
function stars(scene, n = 500, R = 200) { const r = rng(8); const pos = []; for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, b = (r() - .3) * Math.PI * .8; pos.push(Math.cos(a) * Math.cos(b) * R, Math.sin(b) * R + 5, Math.sin(a) * Math.cos(b) * R); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false })); scene.add(p); return p; }
function bubble(text, w = 7, h = 2.2) { const s = sign(text, w, h, '#ffffff', '#111111', { border: '#111111' }); const tl = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.1, 3), M(0xffffff)); tl.position.set(-w * .3, -h / 2 - .4, 0); tl.rotation.z = Math.PI; s.add(tl); return s; }
function face(o, cam) { o.lookAt(cam.position); }
function pizzaFloat(parent) { const g = new THREE.Group(); parent.add(g); const t = new THREE.Mesh(new THREE.TorusGeometry(2.2, .75, 12, 28), M(0xe8a84a)); t.rotation.x = HALF; g.add(t); const top = new THREE.Mesh(new THREE.TorusGeometry(2.2, .55, 10, 28), M(0xffd23a)); top.rotation.x = HALF; top.position.y = .3; g.add(top); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const pe = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .12, 12), M(0xd6332f)); pe.position.set(Math.cos(a) * 2.2, .85, Math.sin(a) * 2.2); g.add(pe); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }

// ---------- sets ----------
function jungle(o = {}) {
  const sh = makeShell({ sky: 0xa8e6c8, fog: [50, 200], shadowSize: 40, sun: 2.4, hemi: 1.3 }); const { scene } = sh; ground(scene, 0x3f8f3a, 600);
  const r = rng(o.seed ?? 3);
  for (let i = 0; i < 46; i++) { const x = (r() - .5) * 110, z = -60 + r() * 75; if (Math.abs(x) < 9 && z > -16) continue; tree(scene, x, z, [0x2e9e48, 0x3fbf5a, 0x1f7a3a][i % 3], 1.3 + r() * 1.1); }
  for (let i = 0; i < 30; i++) { const x = (r() - .5) * 60, z = -20 + r() * 30; if (Math.abs(x) < 7) continue; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + r() * 1.4, 0), M([0x2e9e48, 0x47c05e][i % 2], { flatShading: true })); b.position.set(x, .6, z); b.castShadow = true; scene.add(b); }
  for (let i = 0; i < 10; i++) { const v = box(scene, .2, 10 + r() * 8, .2, 0x2f7a2f, -14 + i * 3.2, 20, -10 - r() * 6, .05); }
  return { sh, scene };
}
function lobby(o = {}) {
  const sh = makeShell({ sky: 0xf2efe8, fog: null, shadowSize: 30, sun: 1.6, hemi: 1.5 }); const { scene } = sh;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ color: 0xe9e2d6, roughness: .5 })); fl.rotation.x = -HALF; fl.receiveShadow = true; scene.add(fl);
  box(scene, 80, 22, 1, 0xd9c8a8, 0, 11, -7, .05);
  const els = [-9, 0, 9].map((x, i) => { const e = elev(scene); e.g.position.set(x, 0, -6.2); e.disp.userData.set(String([57, 3, 812][i])); return e; });
  return { sh, scene, els };
}
function office(o = {}) {
  const sh = makeShell({ sky: 0xf4f4f4, fog: null, shadowSize: 30, sun: 1.6, hemi: 1.45 }); const { scene } = sh; room(scene, 44, 34, 13, 0xcfe3f5, M(0xb8a58a, { roughness: .8 }));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = -15 + i * 10, z = -10 + j * 8; box(scene, 6, .4, 3.4, 0xffffff, x, 2.8, z, .05); [-2.6, 2.6].forEach(a => box(scene, .3, 2.6, 3, 0x888888, x + a, 1.3, z, .03)); box(scene, 2.6, 1.8, .2, 0x222831, x, 4.1, z - .8, .05); box(scene, 2.3, 1.5, .05, M(0x4fc3ff, { emissive: 0x2f7bd8, emissiveIntensity: .4 }), x, 4.1, z - .68, .02); }
  const sg = sign('FLOOR 100', 9, 2.2, '#2f7bd8', '#ffffff'); sg.position.set(0, 9.5, -16.8); scene.add(sg);
  return { sh, scene };
}
function town(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 420], shadowSize: 60 }); const { scene } = sh;
  ground(scene, 0x6fbf5a, 1400); patch(scene, 0, 0, 1400, 14, 0x5a606b); patch(scene, 0, 0, 14, 1400, 0x5a606b, .03);
  const r = rng(o.seed ?? 2); for (let i = 0; i < 40; i++) { const gx = (i % 8) - 3.5, gz = Math.floor(i / 8) - 2.5; const x = gx * 22 + (gx > 0 ? 6 : -6), z = gz * 24 + (gz > 0 ? 6 : -6); const h = 20 + r() * 45; building(scene, x, z, 14, h, 14, COLS[i % COLS.length]); }
  return { sh, scene };
}
function poolSet() {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 300], shadowSize: 40 }); const { scene } = sh;
  const tile = canvasTex(256, 256, g => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#c8d8e0'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(20, 20);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: tile })); fl.rotation.x = -HALF; fl.receiveShadow = true; scene.add(fl);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(30, 34), new THREE.MeshStandardMaterial({ color: 0x29b6f6, roughness: .1, metalness: .1, transparent: true, opacity: .9 })); water.rotation.x = -HALF; water.position.set(0, .08, 18); scene.add(water);
  box(scene, 31, .4, .8, 0xffffff, 0, .2, .8, .05);
  for (let i = 0; i < 4; i++) box(scene, .4, .2, 33, 0xffffff, -15 + i * 10, .12, 18, .02);
  const r = rng(6); for (let i = 0; i < 10; i++) building(scene, -90 + i * 20, -40, 16, 15 + r() * 30, 10, COLS[i % COLS.length]);
  for (let i = 0; i < 4; i++) tree(scene, -24 + (i % 2) * 48, 6 + i * 6, 0x3fae6a, 1);
  return { sh, scene, water };
}
function zeroG() {
  const sh = makeShell({ sky: 0x1b1340, fog: null, shadowSize: 30, sun: 1.6, hemi: 1.0 }); const { scene } = sh; stars(scene);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), M(0x3a2a6a)); fl.rotation.x = -HALF; fl.receiveShadow = true; scene.add(fl);
  for (let i = 0; i < 12; i++) box(scene, 120, .1, .3, M(0x7d5cff, { emissive: 0x7d5cff, emissiveIntensity: .8 }), 0, .06, -40 + i * 8, .02);
  const r = rng(11); const fl2 = []; for (let i = 0; i < 14; i++) { const m = box(scene, 1 + r() * 1.5, 1 + r() * 1.5, 1 + r() * 1.5, COLS[i % COLS.length], (r() - .5) * 40, 3 + r() * 16, -26 + r() * 18, .2); fl2.push({ m, sp: r() * 2 + .5, ph: r() * 6, y: m.position.y }); }
  const ch = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); box(g, 2, .3, 2, 0xe94b3c, 0, 0, 0, .05); box(g, 2, 2, .3, 0xe94b3c, 0, 1, -.9, .05); g.position.set(-12 + i * 12, 10 + i * 3, -12); scene.add(g); ch.push(g); }
  return { sh, scene, anim(T) { fl2.forEach(f => { f.m.position.y = f.y + Math.sin(T * f.sp + f.ph) * 1.2; f.m.rotation.set(T * f.sp * .4, T * f.sp * .3, 0); }); ch.forEach((g, i) => g.rotation.set(T * .5 + i, T * .3, i)); } };
}
function tower(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [150, 600], shadowSize: 60 }); const { scene } = sh; ground(scene, 0x6fbf5a, 1400);
  const t = canvasTex(128, 128, g => { g.fillStyle = '#5c87b8'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#a8d4ff'; g.fillRect(8, 8, 112, 112); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(8, 8, 112, 18); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 40);
  const b = new THREE.Mesh(new THREE.BoxGeometry(22, 160, 16), new THREE.MeshStandardMaterial({ map: t })); b.position.set(0, 80, -10); b.receiveShadow = true; scene.add(b); box(scene, 23, 1.5, 17, 0xf2f2f2, 0, 160.7, -10, .1);
  const sg = sign('100', 6, 3, '#ffd23a', '#2b2b2b'); sg.position.set(0, 154, -1.8); scene.add(sg);
  [-3.5, 3.5].forEach(x => box(scene, .6, 162, .6, 0x666c75, x, 81, -1.4, .05));
  for (let i = 0; i < 10; i++) building(scene, -100 + i * 22, -50, 16, 18 + (i * 13) % 30, 12, COLS[i % COLS.length]);
  const cap = elev(scene, { shell: 0xb0b8c2 }); cap.g.scale.setScalar(.85); cap.g.position.set(0, 0, 0);
  return { sh, scene, cap };
}
function party(o = {}) {
  const sh = makeShell({ sky: 0xffe6f2, fog: null, shadowSize: 30, sun: 1.7, hemi: 1.5 }); const { scene } = sh; room(scene, 60, 40, 16, 0xffd6e8, M(0xc8955a, { roughness: .8 }));
  const ban = sign('HAPPY BIRTHDAY!', 16, 3, '#9b6bd6', '#ffffff'); ban.position.set(0, 12, -19.6); scene.add(ban);
  const r = rng(5); const bl = []; for (let i = 0; i < 26; i++) bl.push(balloonB(scene, (r() - .5) * 50, 5 + r() * 9, -18 + r() * 22, [0xff4f7b, 0xffd23a, 0x4fc3ff, 0x7dff6a, 0x9b6bd6][i % 5]));
  const tb = box(scene, 10, 2.6, 4.5, 0xffffff, 0, 1.3, -2, .1);
  return { sh, scene, bl, tb };
}
function pBounce(bl, T) { bl.forEach((b, i) => { b.position.y += Math.sin(T * 2 + i) * .004; b.rotation.z = Math.sin(T * 1.5 + i) * .1; }); }

// ======================= SHOTS =======================
export const TOTAL = 67.0;

// 1 HOOK – flash-forward: Wendy is shot out of an elevator into the jungle, cake high, flying straight at the camera
S(0, 1.6, () => {
  const { sh, scene } = jungle(); const e = elev(scene); e.g.position.set(0, 0, -8); e.open(1); e.disp.userData.set('100?');
  const w = wendy('shock'); scene.add(w.g); const k = cake(.6); scene.add(k); const pf = puff(scene, 0xffffff, 14);
  return { ...sh, update(T) {
    const u = seg(T, 0, 1.6); flailPose(w, T); w.g.position.set(lerp(0, 1.2, u), 2.5 + Math.sin(u * Math.PI) * 4, lerp(-2.5, 9, u)); w.g.rotation.set(-.3 + u * .3, 0, Math.sin(T * 9) * .25);
    k.position.set(w.g.position.x + 1.6, w.g.position.y + 6.2, w.g.position.z + .5); k.rotation.z = Math.sin(T * 7) * .3; pf(u * 1.6, V(0, 4, -7));
    look(sh.camera, 1, 5.5, 18, lerp(0, 1, u), lerp(4.5, 6, u), 0, shake(T, 0, .5, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'SHOT INTO A JUNGLE?!', '#7dff6a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .7 };
  } };
});
// 2 …into a jungle! – she lands in the leaves, cake still safe, a gorilla rises behind her
S(1.6, 3.26, () => {
  const { sh, scene } = jungle({ seed: 4 }); const w = wendy('shock'); w.g.position.set(1.8, 0, 4); scene.add(w.g); const k = holdCake(w); const go = gorilla('angry'); go.g.position.set(-3.6, 0, -2); go.g.rotation.y = .35; scene.add(go.g); const ds = dustSystem(scene, 18, 0x5fbf4a);
  return { ...sh, update(T) {
    holdPose(w, T); w.armL.rotation.x = w.armR.rotation.x = -2.3; k.position.set(0, 3.2, .9); w.hips.position.y = 2 + Math.max(0, 1 - (T - 1.6) * 4) * 2;
    idlePose(go, T); const g2 = seg(T, 2.2, 2.6); go.g.position.y = lerp(-4, 0, easeOut(g2)); go.armL.rotation.x = go.armR.rotation.x = -1.2 + Math.sin(T * 18) * .5; ds(T - 1.65, 1.8, 4);
    const kk = ease(seg(T, 1.6, 3.26)); look(sh.camera, lerp(3, 1, kk), 5, lerp(19, 16, kk), 0, 4.5, 2, shake(T, 1.65, .3, .4), T); sh.focus(0, 0, 2);
    return { popups: P(T, 2.25, 'GORILLA?!', '#ff2d55', .13, true), punch: T > 2.2 ? 2.25 : 1.62, vignette: .3 };
  } };
});
// 3 In a town where… – aerial over the skyscrapers
S(3.26, 4.95, () => {
  const { sh, scene } = town({ seed: 2 });
  return { ...sh, update(T) {
    const k = ease(seg(T, 3.26, 4.95)); look(sh.camera, lerp(-60, -30, k), lerp(110, 80, k), lerp(90, 60, k), 0, 20, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.28, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 3.3 };
  } };
});
// 4 …every elevator takes you to a random floor – lobby, displays spin wildly
S(4.95, 7.24, () => {
  const { sh, scene, els } = lobby(); const ws = [0, 1, 2].map(i => { const c = worker('shock', i); c.g.position.set(-8 + i * 8, 0, 4); c.g.rotation.y = Math.PI; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    els.forEach((e, i) => e.disp.userData.set(String(Math.floor((T * 13 + i * 37) * 7.3) % 400 + 1), ['#ff3b3b', '#3dff6a', '#ffd23a'][i])); ws.forEach((c, i) => { idlePose(c, T + i); c.head.rotation.x = -.35; });
    const k = ease(seg(T, 4.95, 7.24)); look(sh.camera, lerp(-6, 6, k), 7, lerp(24, 20, k), 0, 6, -6, shake(T, 6.21, .2, .3), T); sh.focus(0, 0, -4);
    return { popups: P(T, 5.31, 'RANDOM FLOOR!', '#ffd23a', .13, true, .9).concat(P(T, 6.21, 'RANDOM BUILDING!', '#4fc3ff', .13, true)), punch: T > 6.2 ? 6.21 : 5.31 };
  } };
});
// 5 Press three – the doors open over a swimming pool, a businessman splashes in
S(7.24, 9.37, () => {
  const { sh, scene } = poolSet(); const e = elev(scene); e.g.position.set(0, 0, -2); e.disp.userData.set('3', '#3dff6a'); const m = worker('shock', 3); scene.add(m.g); const pf = puff(scene, 0xe0f7ff, 18);
  return { ...sh, update(T) {
    e.open(seg(T, 7.5, 7.9)); const u = seg(T, 7.95, 8.6); flailPose(m, T); m.g.position.set(0, u < 1 ? .4 + Math.sin(u * Math.PI) * 3 - u * 2.5 : -1.6, lerp(-3, 5, u)); m.g.rotation.x = u * .9;
    pf(seg(T, 8.6, 9.4), V(0, .3, 5.5), 1.2);
    const k = ease(seg(T, 7.24, 9.37)); look(sh.camera, lerp(10, 7, k), 6, lerp(18, 20, k), 0, 3.5, 1, shake(T, 8.6, .3, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.37, 'PRESS 3...', '#ffffff', .13, true, 1.0).concat(P(T, 8.6, 'POOL!', '#4fc3ff', .13, true)), punch: T > 8.58 ? 8.6 : 7.4 };
  } };
});
// 6 Press five – a stranger's bathroom: a man in the tub screams, rubber duck flies
S(9.37, 11.55, () => {
  const sh = makeShell({ sky: 0xeaf7fb, fog: null, shadowSize: 20, sun: 1.5, hemi: 1.5 }); const { scene } = sh;
  const tile = canvasTex(256, 256, g => { g.fillStyle = '#bfe8f2'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(4, 2);
  room(scene, 30, 24, 12, 0xbfe8f2, new THREE.MeshStandardMaterial({ map: tile }));
  const e = elev(scene); e.g.position.set(-7, 0, -5.5); e.g.rotation.y = .5; e.disp.userData.set('5', '#3dff6a'); const m = worker('shock', 1); m.g.position.set(-7.6, .4, -7.5); m.g.rotation.y = .5; scene.add(m.g);
  const tub = new THREE.Group(); tub.position.set(4, 0, 0); scene.add(tub); box(tub, 9, 2.6, 4.4, 0xffffff, 0, 1.3, 0, .6); const wat = box(tub, 8.2, .3, 3.6, M(0x9fe7ff), 0, 2.4, 0, .1);
  const b = bather('shock'); b.g.position.set(4.6, -1.2, 0); b.g.rotation.y = -.5; scene.add(b.g); const duck = new THREE.Group(); scene.add(duck); box(duck, .9, .7, 1.1, 0xffd23a, 0, 0, 0, .3); box(duck, .6, .6, .6, 0xffd23a, 0, .55, .35, .25); box(duck, .3, .15, .35, 0xff8a00, 0, .5, .75, .05);
  return { ...sh, update(T) {
    e.open(seg(T, 9.45, 9.9)); idlePose(m, T); m.armL.rotation.z = -2.6; m.armR.rotation.z = 2.6; idlePose(b, T); b.armL.rotation.z = -2.4 - Math.sin(T * 20) * .3; b.armR.rotation.z = 2.4; b.hips.position.y = 2 + Math.abs(Math.sin(T * 12)) * .4;
    const u = seg(T, 10.2, 11.4); duck.position.set(lerp(2.5, -2, u), 2.8 + Math.sin(u * Math.PI) * 5, lerp(0, 4, u)); duck.rotation.set(u * 6, u * 4, 0);
    const k = ease(seg(T, 9.37, 11.55)); look(sh.camera, lerp(2, -1, k), 6.5, lerp(17, 15, k), -1, 3.5, -2, shake(T, 10.3, .2, .3), T); sh.focus(0, 0, -2);
    return { popups: P(T, 9.4, 'PRESS 5...', '#ffffff', .13, true, .9).concat(P(T, 10.3, "STRANGER'S BATHROOM!", '#ff8fab', .13, true)), punch: T > 10.28 ? 10.3 : 9.42 };
  } };
});
// 7 The mailman has been lost for six years – long beard, cobwebs, letters, display shows "???"
S(11.55, 13.91, () => {
  const sh = makeShell({ sky: 0x2b2b33, fog: null, shadowSize: 20, sun: 1.2, hemi: 1.0 }); const { scene } = sh; const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M(0x4a4a55)); fl.rotation.x = -HALF; scene.add(fl);
  const e = elev(scene); e.open(1); e.disp.userData.set('???', '#ffd23a'); const m = mailman('tired'); m.g.position.set(0, .4, -3); scene.add(m.g);
  const lt = []; for (let i = 0; i < 9; i++) lt.push(box(scene, 1, .7, .05, 0xffffff, -2 + (i % 3) * 1.6, .55, -1.2 - Math.floor(i / 3) * .9, .02)); lt.forEach((l, i) => l.rotation.set(-HALF, 0, i));
  const web = []; for (let i = 0; i < 4; i++) { const wb = box(scene, .05, 2.6, .05, 0xffffff, -2.4 + i * .3, 7.6, -.3, .01); wb.rotation.z = -.6 + i * .3; web.push(wb); }
  const cal = sign('2020', 2.4, 1.4, '#ffffff', '#d6332f'); cal.position.set(-2.5, 6, -5.9); scene.add(cal);
  return { ...sh, update(T) {
    idlePose(m, T * .5, .5); m.head.rotation.z = Math.sin(T * 1.3) * .1; m.armR.rotation.x = -1.0;
    const k = ease(seg(T, 11.55, 13.91)); look(sh.camera, lerp(1.5, 0, k), lerp(5.5, 5, k), lerp(15, 10.5, k), 0, 4.3, -3, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 11.7, 'THE MAILMAN...', '#4fc3ff', .13, true, 1.2).concat(P(T, 12.94, 'LOST 6 YEARS!', '#ffd23a', .13, true)), punch: T > 12.9 ? 12.94 : 11.6, vignette: .35 };
  } };
});
// 8 Office worker Wendy has one job today – she bursts through the office, coffee and papers flying
S(13.91, 16.21, () => {
  const { sh, scene } = office(); const w = wendy('determined'); scene.add(w.g); const cw = [0, 1, 2].map(i => { const c = worker('happy', i + 1); c.g.position.set(-10 + i * 10, 0, -4 + (i % 2) * 1.5); scene.add(c.g); return c; });
  const ppr = []; for (let i = 0; i < 10; i++) ppr.push(box(scene, .9, .05, 1.2, 0xffffff, 0, 0, 0, .01));
  return { ...sh, update(T) {
    const u = seg(T, 13.91, 16.21); runPose(w, T * 13); w.g.position.set(lerp(-8, 5, u), 0, 6); w.g.rotation.y = HALF * .55;
    cw.forEach((c, i) => { idlePose(c, T + i); c.g.rotation.y = Math.atan2(w.g.position.x - c.g.position.x, 6 - c.g.position.z); });
    ppr.forEach((p, i) => { const a = (T * 1.5 + i / 10) % 1; p.position.set(w.g.position.x - 2 - a * 3 + (i % 3), 4 + Math.sin(a * Math.PI) * 4, 5 + (i % 4) - 1.5); p.rotation.set(a * 9 + i, a * 5, i); });
    look(sh.camera, w.g.position.x - 3, 6, 21, w.g.position.x, 3.8, 5, 0, T); sh.focus(w.g.position.x, 0, 4);
    return { popups: P(T, 14.44, 'WENDY', '#ff7f50', .13, true, 1.3).concat(P(T, 15.1, 'ONE JOB!', '#ffffff', .13, true)), punch: T > 15.05 ? 15.1 : 14.44, speed: .3 };
  } };
});
// 9 Bring the boss's birthday cake to floor one hundred – she lifts the giant cake, "FLOOR 100" sign
S(16.21, 18.5, () => {
  const { sh, scene } = office(); const w = wendy('determined'); w.g.position.set(0, 0, 0); scene.add(w.g); const k = holdCake(w, .65); const tag = sign('FOR BOSS', 3.6, 1.1, '#ffd23a', '#2b2b2b'); tag.position.set(0, 1.0, 1.7); k.add(tag); tag.scale.setScalar(1 / .65 * .55);
  return { ...sh, update(T) {
    holdPose(w, T); const up = easeOut(seg(T, 16.3, 16.8)); k.position.y = lerp(.55, 1.4, up); w.armL.rotation.x = w.armR.rotation.x = lerp(-1.25, -1.9, up);
    const kk = ease(seg(T, 16.21, 18.5)); look(sh.camera, lerp(-4, 2, kk), lerp(5, 8, kk), lerp(14, 16, kk), 0, lerp(5, 7, kk), lerp(0, -8, kk), 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 16.84, "BOSS'S CAKE", '#ff8fab', .13, true, .8).concat(P(T, 17.67, 'FLOOR 100!', '#4fc3ff', .13, true)), punch: T > 17.6 ? 17.67 : 16.84 };
  } };
});
// 10 One wrong floor, and she's fired! – the boss slams the desk, YOU'RE FIRED bubble
S(18.5, 20.38, () => {
  const { sh, scene } = office(); const b = boss('angry'); b.g.position.set(0, 0, 4); scene.add(b.g); box(scene, 9, 2.2, 3.5, 0x6d4c41, 0, 1.1, 7, .1); const bb = bubble("YOU'RE FIRED!", 7.5, 2); scene.add(bb);
  return { ...sh, update(T) {
    idlePose(b, T); b.armR.rotation.x = -1.6; b.armR.rotation.z = -.2; const sl = seg(T, 19.6, 19.75); b.armL.rotation.x = T > 19.6 ? lerp(-2.6, -1.0, sl) : -2.6 + Math.sin(T * 4) * .1;
    bb.position.set(2.6, 8.6, 4); bb.scale.setScalar(pop(T, 19.69, .3)); face(bb, sh.camera);
    const kk = ease(seg(T, 18.5, 20.38)); look(sh.camera, lerp(-2, 1, kk), 5.2, lerp(20, 16, kk), 0, 3.6, 4, shake(T, 19.69, .4, .5), T); sh.focus(0, 0, 4);
    return { popups: P(T, 18.55, 'ONE WRONG FLOOR...', '#ffffff', .13, true, 1.1).concat(P(T, 19.69, 'FIRED!', '#ff2d55', .13, true)), punch: T > 19.65 ? 19.69 : 18.55, vignette: .3 };
  } };
});
// 11 CTA 1 – Wendy turns to the camera in front of the elevator and points: Comment "STAIRS"
S(20.38, 23.06, () => {
  const { sh, scene, els } = lobby(); const w = wendy('happy'); w.g.position.set(0, 0, 3); scene.add(w.g); const k = holdCake(w, .5);
  const st = new THREE.Group(); st.position.set(-14, 0, 0); scene.add(st); for (let i = 0; i < 8; i++) box(st, 5, .8, 1.6, 0xb5452f, 0, .4 + i * .8, -i * 1.6, .05); const sg = sign('STAIRS', 4.6, 1.4, '#3dae6a', '#ffffff'); sg.position.set(-14, 9, -3); scene.add(sg);
  return { ...sh, update(T) {
    holdPose(w, T); w.armR.rotation.x = -1.6; w.armR.rotation.z = -.25 + Math.sin(T * 9) * .08; k.position.x = -.7; w.g.rotation.y = Math.sin(T * 2) * .1;
    els.forEach((e, i) => e.disp.userData.set(String(Math.floor(T * 3 + i * 41) * 17 % 300 + 1)));
    const kk = ease(seg(T, 20.38, 23.06)); look(sh.camera, lerp(-3, 0, kk), 5.5, lerp(16, 13, kk), -.5, 4.4, 3, 0, T); sh.focus(0, 0, 3);
    return { cta: { kind: 'comment', t0: 20.45, text: 'COMMENT "STAIRS"', sub: 'never taking the elevator?' }, punch: 20.42 };
  } };
});
// 12 Wendy presses one hundred – inside the cabin, finger on the big button
S(23.06, 24.45, () => {
  const sh = makeShell({ sky: 0xf2efe8, fog: null, shadowSize: 20, sun: 1.4, hemi: 1.4 }); const { scene } = sh; const e = elev(scene); e.open(.35); const w = wendy('determined'); w.g.position.set(-.3, .4, -2.6); w.g.rotation.y = HALF * .55; scene.add(w.g); const k = holdCake(w, .45);
  return { ...sh, update(T) {
    holdPose(w, T); w.armL.rotation.x = -1.6; w.armL.rotation.z = .1; k.position.x = .8; e.press(T > 23.72 ? 1 : 0); e.disp.userData.set('100', '#3dff6a');
    const kk = ease(seg(T, 23.06, 24.45)); look(sh.camera, lerp(-2.5, -1.5, kk), 5.2, lerp(9.5, 8, kk), 1.2, 4.3, -2, shake(T, 23.72, .1, .2), T); sh.focus(0, 0, -3);
    return { popups: P(T, 23.72, '100!', '#3dff6a', .13, true), punch: 23.72 };
  } };
});
// 13 Ding! A jungle floor – the doors open on the jungle
S(24.45, 26.12, () => {
  const { sh, scene } = jungle({ seed: 7 }); const e = elev(scene); e.g.position.set(0, 0, -2); e.disp.userData.set('100?'); const w = wendy('shock'); w.g.position.set(0, .4, -3); scene.add(w.g); const k = holdCake(w, .5);
  const br = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(.3, 1.2, 4), M(0xff3b8a)); scene.add(m); br.push(m); }
  return { ...sh, update(T) {
    holdPose(w, T); e.open(seg(T, 24.5, 24.95)); br.forEach((m, i) => { const a = T * 1.2 + i; m.position.set(Math.sin(a) * 9, 11 + Math.sin(a * 2) * 2, -6 + Math.cos(a) * 6); m.rotation.z = HALF; });
    const kk = ease(seg(T, 24.45, 26.12)); look(sh.camera, lerp(0, 3, kk), 4.5, lerp(13, 22, kk), 0, 4.5, -2, 0, T); sh.focus(0, 0, -2);
    return { popups: P(T, 24.48, 'DING!', '#ffd23a', .13, true, .6).concat(P(T, 25.18, 'JUNGLE FLOOR!', '#7dff6a', .13, true)), punch: T > 25.1 ? 25.18 : 24.48 };
  } };
});
// 14 A gorilla grabs the cake!
S(26.12, 27.58, () => {
  const { sh, scene } = jungle({ seed: 8 }); const w = wendy('shock'); w.g.position.set(-2.2, 0, 2); w.g.rotation.y = HALF * .7; scene.add(w.g); const go = gorilla('grin'); go.g.position.set(3.2, 0, 1); go.g.rotation.y = -HALF * .7; scene.add(go.g); const k = cake(.5); scene.add(k);
  return { ...sh, update(T) {
    holdPose(w, T); idlePose(go, T); const g = easeOut(seg(T, 26.64, 26.95)); go.armL.rotation.x = go.armR.rotation.x = lerp(-.3, -1.5, g);
    const hx = lerp(-2.2 + 1.3, 3.2 - 1.7, g); k.position.set(hx, 3.0 + g * .8, 2.6 - g * .9); if (T > 27.05) { k.position.y = 5 + Math.sin(T * 8) * .3; go.armL.rotation.x = go.armR.rotation.x = -2.9; }
    const kk = ease(seg(T, 26.12, 27.58)); look(sh.camera, lerp(-1, 1, kk), 5, lerp(17, 14, kk), .5, 4, 1.5, shake(T, 26.64, .3, .3), T); sh.focus(0, 0, 1);
    return { popups: P(T, 26.23, 'GORILLA!', '#ff2d55', .13, true, .7).concat(P(T, 26.99, 'MY CAKE!', '#ff8fab', .13, true)), punch: T > 26.6 ? 26.64 : 26.15 };
  } };
});
// 15 Wendy grabs it back and dives into the elevator
S(27.58, 29.88, () => {
  const { sh, scene } = jungle({ seed: 9 }); const e = elev(scene); e.g.position.set(-3, 0, -4); e.g.rotation.y = .5; e.open(1); e.disp.userData.set('100?'); const go = gorilla('shock'); go.g.position.set(6, 0, 1); go.g.rotation.y = -HALF; scene.add(go.g);
  const w = wendy('determined'); scene.add(w.g); const k = holdCake(w, .5);
  return { ...sh, update(T) {
    idlePose(go, T); go.armL.rotation.x = go.armR.rotation.x = -1.4; const yank = seg(T, 27.9, 28.2);
    const u = seg(T, 28.45, 29.4); if (T < 28.45) { holdPose(w, T); w.g.position.set(3.2, 0, 1.5); w.g.rotation.y = HALF; w.hips.rotation.z = -.3 * (1 - yank); }
    else { resetPose(w); w.hips.rotation.x = 1.3 * Math.min(1, u * 2); w.armL.rotation.x = w.armR.rotation.x = -2.8; k.position.set(0, .6, 3.4); w.g.position.set(lerp(3.2, -3.6, u), Math.sin(u * Math.PI) * 2.5, lerp(1.5, -5.5, u)); w.g.rotation.y = -HALF * 1.2; }
    e.open(1 - seg(T, 29.45, 29.8));
    const kk = ease(seg(T, 27.58, 29.88)); look(sh.camera, lerp(5, 1, kk), 6, lerp(20, 21, kk), lerp(3, -1, kk), 4, -1, shake(T, 28.45, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 27.9, 'MINE!', '#ffd23a', .13, true, .9).concat(P(T, 28.73, 'JUMP!', '#ffffff', .13, true)), punch: T > 28.7 ? 28.73 : 27.9, speed: T > 28.45 ? .5 : 0 };
  } };
});
// 16 Ding! A pool floor – doors open to the pool party
S(29.88, 31.48, () => {
  const { sh, scene } = poolSet(); const e = elev(scene); e.g.position.set(0, 0, -2); e.disp.userData.set('100?'); const w = wendy('shock'); w.g.position.set(0, .4, -3); scene.add(w.g); const k = holdCake(w, .5);
  const sw = [0, 1, 2].map(i => { const c = worker('happy', i + 2); c.g.position.set(-8 + i * 8, -3.6, 12 + i * 3); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    holdPose(w, T); e.open(seg(T, 29.9, 30.35)); sw.forEach((c, i) => { cheerPose(c, T + i); c.g.position.y = -3.4 + Math.sin(T * 3 + i) * .2; });
    const kk = ease(seg(T, 29.88, 31.48)); look(sh.camera, lerp(-3, 2, kk), lerp(6, 8, kk), lerp(14, 24, kk), 0, 3.5, -2, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 29.9, 'DING!', '#ffd23a', .13, true, .6).concat(P(T, 30.61, 'POOL FLOOR!', '#4fc3ff', .13, true)), punch: T > 30.55 ? 30.61 : 29.92 };
  } };
});
// 17 She surfs across on a pizza flo– floatie! – waves, splash trail, cake held high
S(31.48, 33.98, () => {
  const { sh, scene, water } = poolSet(); const pz = pizzaFloat(scene); const w = wendy('grin'); scene.add(w.g); const k = holdCake(w, .5); const pf = puff(scene, 0xe0f7ff, 14);
  const e2 = elev(scene); e2.g.position.set(0, 0, 35.5); e2.g.rotation.y = Math.PI; e2.open(1); e2.disp.userData.set('100?');
  return { ...sh, update(T) {
    const u = seg(T, 31.48, 33.98); pz.position.set(Math.sin(u * 3) * 4, .5 + Math.sin(T * 6) * .25, lerp(5, 30, u)); pz.rotation.set(Math.sin(T * 5) * .08, T * .5, Math.cos(T * 4) * .08);
    holdPose(w, T, .2); w.armL.rotation.x = w.armR.rotation.x = -2.6; k.position.set(0, 3.3, .6); w.legL.rotation.x = -.3; w.legR.rotation.x = .3; w.g.position.set(pz.position.x, pz.position.y + .5, pz.position.z); w.g.rotation.y = Math.PI + Math.sin(T * 3) * .3; w.hips.rotation.z = Math.sin(T * 5) * .15;
    pf((T * 2.2) % 1, V(pz.position.x, .3, pz.position.z - 3), .8);
    look(sh.camera, pz.position.x + 6, 7, pz.position.z - 14, pz.position.x, 3.5, pz.position.z, 0, T); sh.focus(pz.position.x, 0, pz.position.z);
    return { popups: P(T, 31.65, 'SURF!', '#4fc3ff', .13, true, .9).concat(P(T, 33.18, 'PIZZA FLOATIE!', '#ffd23a', .13, true)), punch: T > 33.1 ? 33.18 : 31.65, speed: .35 };
  } };
});
// 18 Ding! A zero gravity floor – the doors open, Wendy floats up off the floor
S(33.98, 36.10, () => {
  const z = zeroG(); const { sh, scene } = z; const e = elev(scene); e.g.position.set(0, 0, -2); e.open(1); e.disp.userData.set('100?'); const w = wendy('shock'); scene.add(w.g); const k = holdCake(w, .5);
  return { ...sh, update(T) {
    z.anim(T); const u = seg(T, 34.3, 36.1); holdPose(w, T); w.legL.rotation.x = Math.sin(T * 5) * .5; w.legR.rotation.x = -Math.sin(T * 5) * .5; w.g.position.set(0, .4 + easeOut(u) * 4, lerp(-3, 2, u)); w.g.rotation.set(0, 0, Math.sin(T * 2) * .3);
    const kk = ease(seg(T, 33.98, 36.1)); look(sh.camera, lerp(2, -2, kk), 6, 16, 0, lerp(4.5, 7, kk), -1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 34.0, 'DING!', '#ffd23a', .13, true, .6).concat(P(T, 34.82, 'ZERO GRAVITY!', '#b388ff', .13, true)), punch: T > 34.8 ? 34.82 : 34.0, flash: T > 34.0 && T < 34.08 ? .3 : 0 };
  } };
});
// 19 The cake floats away
S(36.10, 37.29, () => {
  const z = zeroG(); const { sh, scene } = z; const w = wendy('shock'); w.g.position.set(-2.5, 5, 0); scene.add(w.g); const k = cake(.5); scene.add(k);
  return { ...sh, update(T) {
    z.anim(T); resetPose(w); w.armR.rotation.x = -1.6 - Math.sin(T * 10) * .3; w.armL.rotation.z = -1.5; w.g.rotation.z = Math.sin(T * 2) * .2;
    const u = seg(T, 36.1, 37.29); k.position.set(lerp(-1, 4, u), lerp(8.5, 12, u), lerp(1.5, -1, u)); k.rotation.set(u * 1.4, u * 2, u * 1.1);
    look(sh.camera, 1, 8, 19, 1, 8.5, 0, 0, T); sh.focus(0, 5, 0);
    return { popups: P(T, 36.52, 'NOOO!', '#ff2d55', .13, true), punch: 36.15 };
  } };
});
// 20 Wendy swims through the air and catches it with her teeth
S(37.29, 39.86, () => {
  const z = zeroG(); const { sh, scene } = z; const w = wendy('determined'); scene.add(w.g); const k = cake(.5); scene.add(k);
  return { ...sh, update(T) {
    z.anim(T); const u = seg(T, 37.29, 39.1); swimPose(w, T); w.g.position.set(lerp(-9, 2.2, u), 8 + Math.sin(T * 3) * .4, 0); w.g.rotation.set(0, HALF, 0);
    if (T < 39.1) { k.position.set(3.6 + Math.sin(T) * .3, 9.3 + Math.sin(T * 2) * .3, 0); k.rotation.set(T * .6, T * .4, 0); } else { const hp = new THREE.Vector3(); w.head.getWorldPosition(hp); k.position.set(hp.x + 1.4, hp.y + .1, hp.z); k.rotation.set(0, 0, -.2); w.setFace('grin'); }
    look(sh.camera, w.g.position.x + 1.5, 9, 18, (w.g.position.x + 3.6) / 2, 8.5, 0, shake(T, 39.1, .25, .3), T); sh.focus(0, 5, 0);
    return { popups: P(T, 37.63, 'SWIM!', '#b388ff', .13, true, 1.3).concat(P(T, 39.16, 'WITH HER TEETH!', '#ffd23a', .13, true)), punch: T > 39.0 ? 39.1 : 37.35, speed: .3 };
  } };
});
// 21 CTA 2 – Wendy floats toward the camera with the cake in her teeth: FOLLOW NOW
S(39.86, 42.16, () => {
  const z = zeroG(); const { sh, scene } = z; const w = wendy('grin'); w.g.position.set(0, 3, 2); scene.add(w.g); const k = cake(.42); w.head.add(k); k.position.set(0, .1, 1.35);
  return { ...sh, update(T) {
    z.anim(T); resetPose(w); w.armR.rotation.x = -1.7 + Math.sin(T * 8) * .15; w.armL.rotation.z = -2.2; w.legL.rotation.x = Math.sin(T * 4) * .4; w.legR.rotation.x = -Math.sin(T * 4) * .4; w.g.rotation.z = Math.sin(T * 1.6) * .12; w.g.position.y = 3 + Math.sin(T * 2) * .4;
    const kk = ease(seg(T, 39.86, 42.16)); look(sh.camera, lerp(-2, 0, kk), 7.5, lerp(16, 13, kk), 0, 6.8, 2, 0, T); sh.focus(0, 3, 2);
    return { cta: { kind: 'follow', t0: 39.9, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 39.88 };
  } };
});
// 22 The elevator shakes. The lights go red.
S(42.16, 44.13, () => {
  const sh = makeShell({ sky: 0x1a1a22, fog: null, shadowSize: 20, sun: .5, hemi: .5 }); const { scene } = sh; const e = elev(scene); const w = wendy('shock'); w.g.position.set(0, .4, -3); scene.add(w.g); const k = holdCake(w, .45);
  return { ...sh, update(T) {
    holdPose(w, T); w.g.position.x = Math.sin(T * 40) * .15; const rd = T > 43.48 ? 1 : 0; e.red(rd); e.light.intensity = rd ? 90 + Math.sin(T * 20) * 40 : 70; e.disp.userData.set('100', rd ? '#ff3b3b' : '#3dff6a'); e.open(0);
    const sk = T < 43.48 ? .25 : .12; look(sh.camera, 0, 4.8, 10.5, 0, 4.2, -3, sk, T); sh.focus(0, 0, -3); e.open(.62);
    return { popups: P(T, 42.68, 'SHAKE!', '#ffffff', .13, true, .8).concat(P(T, 43.48, 'RED LIGHTS!', '#ff2d55', .13, true)), punch: T > 43.4 ? 43.48 : 42.68, vignette: rd ? .5 : .25, flash: rd && T < 43.6 ? .35 : 0, flashColor: '255,30,30' };
  } };
});
// 23 It drops! – outside view, the cabin falls down the glass tower, sparks
S(44.13, 44.94, () => {
  const { sh, scene, cap } = tower(); cap.disp.userData.set('99'); const sp = sparks(scene, 40);
  return { ...sh, update(T) {
    const u = seg(T, 44.13, 44.94); const y = lerp(120, 75, easeIn(u)); cap.g.position.set(0, y, -1); cap.red(1); sp((T - 44.13) % .6, V(0, y + 8, -1));
    look(sh.camera, 18, y - 6, 26, 0, y + 3, -1, .2, T); sh.focus(0, y, -1);
    return { popups: P(T, 44.24, 'IT DROPS!', '#ff2d55', .13, true), punch: 44.2, speed: .9 };
  } };
});
// 24 Ninety-nine, ninety-eight, ninety-seven! – display counts down, Wendy floats up off the floor in free fall
S(44.94, 47.10, () => {
  const sh = makeShell({ sky: 0x1a1a22, fog: null, shadowSize: 20, sun: .5, hemi: .5 }); const { scene } = sh; const e = elev(scene); e.open(.62); e.red(1); const w = wendy('shock'); scene.add(w.g); const k = holdCake(w, .45);
  return { ...sh, update(T) {
    const n = T < 45.61 ? '99' : T < 46.19 ? '98' : '97'; e.disp.userData.set(n); e.light.intensity = 90 + Math.sin(T * 20) * 40;
    flailPose(w, T); w.armL.rotation.x = w.armR.rotation.x = -1.3; w.g.position.set(0, .4 + 1.5 + Math.sin(T * 3) * .3, -3); w.g.rotation.z = Math.sin(T * 4) * .2;
    look(sh.camera, 0, lerp(7.5, 8.5, seg(T, 44.94, 47.1)), 11, 0, 7.2, -2, .15, T); sh.focus(0, 0, -3);
    const t0 = T < 45.61 ? 44.94 : T < 46.19 ? 45.61 : 46.19;
    return { popups: P(T, t0, n + '!', '#ff2d55', .13, true), punch: t0, vignette: .5, speed: .5 };
  } };
});
// 25 Wendy smashes the button with her nose – side view, she twists in the air, nose on the button, green flash
S(47.10, 48.81, () => {
  const sh = makeShell({ sky: 0x1a1a22, fog: null, shadowSize: 20, sun: .5, hemi: .6 }); const { scene } = sh; const e = elev(scene); e.open(1); e.red(1); const w = wendy('determined'); scene.add(w.g); const k = holdCake(w, .45);
  return { ...sh, update(T) {
    const u = easeOut(seg(T, 47.3, 47.83)); holdPose(w, T); w.g.position.set(lerp(-.5, 1.0, u), .4 + 1.2, -1.3); w.g.rotation.y = HALF; w.hips.rotation.x = lerp(0, .55, u); w.head.rotation.x = .3 * u;
    const pr = T > 48.31; e.press(pr ? 1 : 0); e.red(pr ? 0 : 1); e.disp.userData.set(pr ? 'UP!' : '96', pr ? '#3dff6a' : '#ff3b3b'); e.light.intensity = 90;
    look(sh.camera, -3.5, 5.8, 12, 1.2, 4.6, -1.3, shake(T, 48.31, .25, .3), T); sh.focus(0, 0, -2);
    return { popups: P(T, 47.44, 'SMASH!', '#ffd23a', .13, true, .8).concat(P(T, 48.31, 'NOSE BUTTON!', '#3dff6a', .13, true)), punch: T > 48.25 ? 48.31 : 47.44, flash: pr && T < 48.4 ? .4 : 0, flashColor: '60,255,100' };
  } };
});
// 26 The elevator shoots up like a rocket – fire trail up the tower
S(48.81, 50.64, () => {
  const { sh, scene, cap } = tower(); cap.disp.userData.set('UP!', '#3dff6a'); const fire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 9, 14), new THREE.MeshBasicMaterial({ color: 0xffa020 })); fire.rotation.x = Math.PI; scene.add(fire); const core = new THREE.Mesh(new THREE.ConeGeometry(1.2, 6, 12), new THREE.MeshBasicMaterial({ color: 0xfff3a0 })); core.rotation.x = Math.PI; scene.add(core); const pf = puff(scene, 0xdddddd, 20);
  return { ...sh, update(T) {
    const u = seg(T, 48.81, 50.64); const y = lerp(30, 150, easeIn(u)); cap.g.position.set(0, y, -1); fire.position.set(0, y - 4.5, -3.5); core.position.set(0, y - 3, -3.5); fire.scale.y = 1 + Math.sin(T * 40) * .15;
    pf((T * 2.5) % 1, V(0, y - 8, -3.5), 1.4);
    look(sh.camera, 14, lerp(20, 90, u), 24, 0, y, -1, .3, T); sh.focus(0, y, -1);
    return { popups: P(T, 49.43, 'LIKE A ROCKET!', '#ff7f1a', .13, true), punch: 49.43, speed: 1 };
  } };
});
// 27 Ding. Floor one hundred. – display shows 100 in gold
S(50.64, 52.52, () => {
  const sh = makeShell({ sky: 0xffe6f2, fog: null, shadowSize: 20, sun: 1.5, hemi: 1.4 }); const { scene } = sh; const wall = box(scene, 40, 20, 1, 0xffd6e8, 0, 10, -.8, .05); const e = elev(scene); e.disp.userData.set('100', '#ffd23a'); e.open(0);
  return { ...sh, update(T) {
    const kk = ease(seg(T, 50.64, 52.52)); look(sh.camera, 0, lerp(7, 8.4, kk), lerp(16, 6, kk), 0, lerp(6.5, 8.6, kk), 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 50.64, 'DING.', '#ffd23a', .13, true, .7).concat(P(T, 51.34, 'FLOOR 100', '#ffffff', .13, true)), punch: T > 51.3 ? 51.34 : 50.66 };
  } };
});
// 28 The doors open… – slow, Wendy inside holding the cake, dramatic
S(52.52, 53.76, () => {
  const { sh, scene } = party(); const e = elev(scene); e.g.position.set(0, 0, 14); e.g.rotation.y = 0; e.disp.userData.set('100', '#ffd23a'); const w = wendy('shock'); w.g.position.set(0, .4, 11); scene.add(w.g); const k = holdCake(w, .5);
  return { ...sh, update(T) {
    holdPose(w, T, .1); e.open(seg(T, 52.6, 53.6)); const kk = ease(seg(T, 52.52, 53.76)); look(sh.camera, 0, 5, lerp(27, 24, kk), 0, 4.5, 12, 0, T); sh.focus(0, 0, 12);
    return { popups: P(T, 52.94, 'THE DOORS OPEN...', '#ffffff', .13, true), vignette: .45 };
  } };
});
// 29 No boss. Only balloons. – Wendy's view: an empty party room, the boss's chair is empty
S(53.76, 55.79, () => {
  const { sh, scene, bl } = party(); const ch = new THREE.Group(); ch.position.set(0, 0, -7); scene.add(ch); box(ch, 3.4, .5, 3, 0x2b2b2b, 0, 2.2, 0, .1); box(ch, 3.4, 4, .5, 0x2b2b2b, 0, 4.3, -1.3, .1); const sg = sign('BOSS', 3, 1, '#ffd23a', '#2b2b2b'); sg.position.set(0, 5.5, -1); ch.add(sg);
  return { ...sh, update(T) {
    pBounce(bl, T); const kk = ease(seg(T, 53.76, 55.79)); look(sh.camera, lerp(-3, 3, kk), 5, lerp(16, 11, kk), 0, 6, -6, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 53.84, 'NO BOSS...', '#ffffff', .13, true, .9).concat(P(T, 54.89, 'ONLY BALLOONS', '#ff8fab', .13, true)), punch: T > 54.85 ? 54.89 : 53.8, vignette: .3 };
  } };
});
// 30 Every elevator in town is there, wearing a party hat! – they pop up from behind the table
S(55.79, 58.37, () => {
  const { sh, scene, bl, tb } = party(); tb.visible = false; const bs = []; const cols = [0x9aa3ad, 0x4f7fd9, 0xe8503f, 0x3fae6a, 0xf0b23a]; const hats = [0xff5fa2, 0x4fc3ff, 0xffd23a, 0x9b6bd6, 0x3dd16b];
  for (let i = 0; i < 5; i++) { const b = buddy(scene, cols[i], hats[i], .8); b.g.position.set(-12 + i * 6, 0, -8 + (i % 2) * 2); b.g.rotation.y = (2 - i) * .08; bs.push(b); } const cf = confettiSystem(scene, 50, V(0, 9, -4));
  return { ...sh, update(T) {
    pBounce(bl, T); bs.forEach((b, i) => { const up = easeOut(seg(T, 55.8 + i * .12, 56.2 + i * .12)); b.g.position.y = lerp(-8, 0, up); b.bounce(T, i); b.mouth(.5 + Math.sin(T * 9 + i) * .5); }); cf(T - 56.07);
    const kk = ease(seg(T, 55.79, 58.37)); look(sh.camera, lerp(0, -3, kk), 6.5, lerp(22, 19, kk), 0, 5, -7, shake(T, 56.07, .3, .4), T); sh.focus(0, 0, -6);
    return { popups: P(T, 56.07, 'SURPRISE!', '#ffd23a', .13, true, 1.2).concat(P(T, 57.29, 'PARTY HATS?!', '#ff5fa2', .13, true)), punch: T > 57.25 ? 57.29 : 56.07 };
  } };
});
// 31 It's the elevator's birthday! – Wendy's elevator gets a hat and a giant banner, confetti
S(58.37, 60.94, () => {
  const { sh, scene, bl, tb } = party(); tb.visible = false; const b = buddy(scene, 0x9aa3ad, 0xff5fa2, 1); b.g.position.set(0, 0, -6); const w = wendy('shock'); w.g.position.set(4.5, 0, 1); w.g.rotation.y = -.5; scene.add(w.g); const k = holdCake(w, .5);
  const ban = sign("ELEVATOR'S B-DAY!", 12, 2.4, '#ff5fa2', '#ffffff'); ban.position.set(0, 13.5, -5); scene.add(ban); const cf = confettiSystem(scene, 60, V(0, 12, -3));
  return { ...sh, update(T) {
    pBounce(bl, T); b.bounce(T); b.mouth(.4 + Math.sin(T * 8) * .4); holdPose(w, T); cf((T - 58.4) % 2.5);
    const kk = ease(seg(T, 58.37, 60.94)); look(sh.camera, lerp(5, 1, kk), 7, lerp(24, 20, kk), 1, 6.5, -3, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 58.68, "ELEVATOR'S", '#ffffff', .13, true, .8).concat(P(T, 59.48, 'BIRTHDAY!', '#ff5fa2', .13, true)), punch: T > 59.4 ? 59.48 : 58.68 };
  } };
});
// 32 And the cake was for him all along! – Wendy feeds the cake into his door-mouth, he chomps
S(60.94, 63.2, () => {
  const { sh, scene, bl, tb } = party(); tb.visible = false; const b = buddy(scene, 0x9aa3ad, 0xff5fa2, 1); b.g.position.set(0, 0, -6); const w = wendy('happy'); w.g.position.set(2.2, 0, -.5); w.g.rotation.y = -2.4; scene.add(w.g); const k = cake(.5); scene.add(k); const cf = confettiSystem(scene, 40, V(0, 10, -3));
  return { ...sh, update(T) {
    pBounce(bl, T); b.bounce(T * .3); idlePose(w, T); w.armL.rotation.x = w.armR.rotation.x = -1.8; const u = easeOut(seg(T, 61.0, 61.9)); k.position.set(lerp(2, 0, u), lerp(4.5, 3.2, u), lerp(-1.2, -3.7, u)); k.visible = T < 62.05;
    b.mouth(T < 61.9 ? 1 : T < 62.05 ? 1 - (T - 61.9) / .15 : Math.abs(Math.sin(T * 10)) * .3); cf(T - 62.05);
    look(sh.camera, -5, 7, 17, .8, 5, -3, shake(T, 62.05, .25, .3), T); sh.focus(0, 0, -3);
    return { popups: P(T, 61.0, 'FOR HIM?!', '#ffd23a', .13, true, 1.0).concat(P(T, 62.05, 'CHOMP!', '#ff2d55', .3, true, .6)).concat(P(T, 62.0, 'WOULD YOU RIDE IT?', '#ffffff', .13, true)), punch: T > 62.0 ? 62.05 : 61.0 };
  } };
});
// 33 Would you ride this elevator? Follow for part two! – everyone dances, end card
S(63.2, 67.0, () => {
  const { sh, scene, bl, tb } = party(); tb.visible = false; const bs = []; const cols = [0x4f7fd9, 0x9aa3ad, 0xe8503f]; const hats = [0x4fc3ff, 0xff5fa2, 0xffd23a];
  for (let i = 0; i < 3; i++) { const b = buddy(scene, cols[i], hats[i], .75); b.g.position.set(-7 + i * 7, 0, -9); bs.push(b); } const w = wendy('grin'); w.g.position.set(0, 0, 0); scene.add(w.g); const cf = confettiSystem(scene, 50, V(0, 12, -2));
  return { ...sh, update(T) {
    pBounce(bl, T); bs.forEach((b, i) => { b.bounce(T, i * 1.3); b.mouth(.5 + Math.sin(T * 6 + i) * .5); }); cheerPose(w, T); cf((T - 63.2) % 2.6);
    const kk = ease(seg(T, 63.2, 67)); look(sh.camera, lerp(-3, 3, kk), 7, 22, 0, 5.5, -4, 0, T); sh.focus(0, 0, -3);
    return { popups: [].concat(P(T, 63.25, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.2)), endcard: T - 64.4, punch: 63.22 };
  } };
});
