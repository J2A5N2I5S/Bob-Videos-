// =====================================================================
// RC41 – In a town where the last person to fall asleep controls everyone's dreams (insomniac kid Ezra stays up with hot chocolate and jumping jacks, is the last one awake and turns the town's dreams into a giant sky dodgeball game – twist: Grandma Mabel stayed awake even longer knitting, the balls turn into yarn, the court into her living room and everybody has to try on her sweaters). Timed to rc41/words.json (voice atempo 1.2)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, checkerTex, COP } from '../kit.js';

export const TOTAL = 65.2;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- characters ----------
function ezra(f = 'determined', cap = false) {
  return makeChar({ skin: SKINS.light, shirt: 0x2f7bd8, sleeve: 0x2f7bd8, pants: 0x2f7bd8, hair: cap ? 'nightcap' : 'spiky', hairColor: 0xc0392b, face: f, shoes: 0xffffff });
}
function mabel(f = 'grin') {
  const c = makeChar({ skin: SKINS.pale, shirt: 0xb5577a, sleeve: 0xb5577a, pants: 0x6d4c41, dress: 0x8e44ad, hair: 'bun', hairColor: 0xe0e0e0, glasses: false, face: f, shoes: 0x6d4c41 });
  return c;
}
function baker(f = 'tired') { const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x2b2b2b, hair: 'bald', mustache: true, face: f }); box(c.head, 1.42, .35, 1.42, 0xffffff, 0, 1.45, 0, .1); const t = new THREE.Mesh(new THREE.CylinderGeometry(.8, .68, 1.2, 14), M(0xffffff)); t.position.y = 2.2; c.head.add(t); return c; }
function mayor(f = 'tired') { return makeChar({ skin: SKINS.pale, shirt: 0xffffff, vest: 0x2b2b2b, tie: 0xe94b3c, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true }); }
function fireman(f = 'grin') { return makeChar({ skin: pick(Object.values(SKINS)), shirt: 0xd6332f, sleeve: 0xd6332f, pants: 0x2b2b2b, hair: 'cap', capColor: 0xffd23a, face: f, vest: 0xd6332f }); }
function grandpa(f = 'grin', i = 0) { return makeChar({ skin: [SKINS.pale, SKINS.brown, SKINS.tan][i % 3], shirt: [0x95d5b2, 0xf4a261, 0x8ecae6][i % 3], pants: 0x6d4c41, hair: 'bald', mustache: true, glasses: false, face: f, shoes: 0x6d4c41 }); }
function pajama(f = 'sleep', i = 0) { const cols = [0x8ecae6, 0xffafcc, 0x95d5b2, 0xffd166, 0xcdb4db]; return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: cols[i % 5], sleeve: cols[i % 5], pants: cols[i % 5], hair: 'nightcap', face: f, shoes: 0xffffff }); }
function scarf(c, col = 0xe94b3c) { box(c.hips, 2.3, .6, 1.3, col, 0, 2.05, 0, .2); box(c.head, 1.5, .5, 1.5, col, 0, .15, 0, .2); const t = box(c.hips, .6, 1.6, .25, col, .5, 1.3, .62, .1); return t; }
function sweater(c, col = 0xe94b3c) { box(c.hips, 2.14, 2.06, 1.12, col, 0, 1, 0, .14); for (let i = 0; i < 3; i++) box(c.hips, .3, .3, .05, 0xffffff, -.6 + i * .6, 1.2, .58, .05); box(c.hips, 2.16, .25, 1.14, 0x3dd16b, 0, .7, 0, .05); box(c.armL, 1.02, 1.25, 1.02, col, 0, -.45, 0, .12); box(c.armR, 1.02, 1.25, 1.02, col, 0, -.45, 0, .12); }
function throwPose(c, T, t0) { const u = seg(T, t0, t0 + .35); c.armR.rotation.x = u < .5 ? lerp(0, -2.8, u * 2) : lerp(-2.8, -1.0, (u - .5) * 2); c.hips.rotation.y = lerp(.4, -.3, u); }
function jumpJack(c, T, sp = 12) { resetPose(c); const s = (Math.sin(T * sp) + 1) / 2; c.armL.rotation.z = -.2 - s * 2.6; c.armR.rotation.z = .2 + s * 2.6; c.legL.rotation.z = -s * .45; c.legR.rotation.z = s * .45; c.hips.position.y = 2 + Math.abs(Math.sin(T * sp)) * .6; }
function skatePose(c, T) { resetPose(c); c.legL.rotation.x = Math.sin(T * 6) * .5; c.legR.rotation.x = -Math.sin(T * 6) * .5; c.hips.rotation.x = .3; c.armL.rotation.z = -1.1; c.armR.rotation.z = 1.1; }
function sleepPose(c, T) { resetPose(c); c.g.rotation.x = -HALF; c.hips.position.y = 2 + Math.sin(T * 2) * .05; c.armL.rotation.z = -.1; c.armR.rotation.z = .1; }

// ---------- props ----------
const ballTexCache = {};
function ballTex(col) { if (ballTexCache[col]) return ballTexCache[col]; const t = canvasTex(256, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, h * .45, w, h * .1); g.fillRect(w * .23, 0, w * .04, h); g.fillRect(w * .73, 0, w * .04, h); }); ballTexCache[col] = t; return t; }
function dodgeball(parent, r = .9, col = '#e94b3c') { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshStandardMaterial({ map: ballTex(col), roughness: .45 })); m.castShadow = true; parent.add(m); return m; }
const BALLC = ['#e94b3c', '#2f7bd8', '#ffd23a', '#3dd16b', '#ff5fa2'];
function yarn(parent, r = .9, col = 0xff5fa2) { const g = new THREE.Group(); parent.add(g); const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), M(col, { roughness: .95 })); s.castShadow = true; g.add(s); for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(r * 1.0, r * .07, 6, 24), M(new THREE.Color(col).multiplyScalar(.75).getHex(), { roughness: .95 })); t.rotation.set(i * .7, i * 1.3, i * .4); g.add(t); } const tail = box(g, .08, .08, r * 2.5, col, 0, -r * .6, r * 1.4, .02); return g; }
function mug(parent, x, y, z, col = 0xffffff) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(.5, .45, 1, 14), M(col)); c.position.y = .5; c.castShadow = true; g.add(c); const h = new THREE.Mesh(new THREE.TorusGeometry(.28, .08, 6, 12), M(col)); h.position.set(.55, .5, 0); g.add(h); const ch = new THREE.Mesh(new THREE.CylinderGeometry(.44, .44, .05, 14), M(0x6b3a1f)); ch.position.y = .95; g.add(ch); const cr = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), M(0xffffff)); cr.position.y = 1.05; cr.scale.y = .6; g.add(cr); return g; }
function clockFace(parent, r = 2, getT) {
  const g = new THREE.Group(); parent.add(g);
  const f = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.lineWidth = 14; c.strokeStyle = '#2b2f36'; c.stroke(); c.fillStyle = '#2b2f36'; c.font = `700 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); } });
  const d = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: f, roughness: .6 })); g.add(d);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * .08, 8, 40), M(0xffd23a, { metalness: .5, roughness: .3 })); g.add(rim);
  const hh = new THREE.Group(); hh.position.z = .05; g.add(hh); box(hh, r * .1, r * .5, .05, 0x111111, 0, r * .25, 0, .02);
  const mh = new THREE.Group(); mh.position.z = .1; g.add(mh); box(mh, r * .07, r * .78, .05, 0x111111, 0, r * .39, 0, .02);
  g.userData.set = (hours) => { hh.rotation.z = -hours / 12 * Math.PI * 2; mh.rotation.z = -hours * Math.PI * 2; };
  return g;
}
function bed(parent, x, z, col = 0x2f7bd8, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); box(g, 4, 1.4, 7.5, 0x8a5a35, 0, .7, 0, .1); box(g, 3.8, .6, 7.2, 0xffffff, 0, 1.6, 0, .2); box(g, 4.4, 3.6, .5, 0x8a5a35, 0, 1.8, -3.8, .15); box(g, 2.8, .6, 1.4, 0xffffff, 0, 2.1, -2.7, .3); const bl = box(g, 3.9, .4, 4.8, col, 0, 2.0, 1.1, .2); g.userData.blanket = bl; return g; }
function zzz(scene, n = 6, col = '#ffffff') {
  const t = canvasTex(128, 128, (c) => { c.font = `700 100px ${FONT}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = '#3a2a6a'; c.strokeText('Z', 64, 64); c.fillText('Z', 64, 64); });
  const mat = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }); const ps = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(mat.clone()); scene.add(s); ps.push(s); }
  return (T, o, sc = 1) => ps.forEach((s, i) => { const a = ((T * .6 + i / n) % 1); s.position.set(o.x + Math.sin(a * 6 + i) * 1.2 * sc, o.y + a * 5 * sc, o.z); s.scale.setScalar((.6 + a * 1.4) * sc); s.material.opacity = Math.sin(a * Math.PI); });
}
function stars(scene, n = 500, R = 250, col = 0xffffff) { const r = rng(8); const pos = []; for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, b = r() * Math.PI * .5; pos.push(Math.cos(a) * Math.cos(b) * R, Math.sin(b) * R + 5, Math.sin(a) * Math.cos(b) * R); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: 2.4, sizeAttenuation: false, fog: false })); scene.add(p); return p; }
function moon(scene, x, y, z, r = 8) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false })); m.position.set(x, y, z); scene.add(m); return m; }
function cloud(parent, x, y, z, s = 1, col = 0xffffff) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); const m = M(col, { roughness: 1, flatShading: true }); [[0, 0, 0, 2.2], [2, -.3, 0, 1.7], [-2, -.3, .2, 1.8], [.8, 1.1, 0, 1.6], [-1, .9, -.2, 1.5]].forEach(([a, b, c, r]) => { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); k.position.set(a, b, c); g.add(k); }); return g; }

// ---------- sets ----------
function nightTown(o = {}) {
  const sh = makeShell({ sky: 0x141a3a, fog: [90, 330], sun: .55, hemi: .55, shadowSize: 60 }); const { scene } = sh; sh.sun.color.setHex(0x9fb4ff); sh.hemi.color.setHex(0x8fa0ff);
  ground(scene, 0x2a5a3a, 1400); patch(scene, 0, 0, 1400, 15, 0x2a2e38); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xbbbbbb, .04);
  stars(scene); moon(scene, o.mx ?? 30, o.my ?? 70, o.mz ?? -180, 10);
  const wins = []; const r = rng(o.seed ?? 2);
  for (let i = 0; i < 24; i++) {
    const x = -150 + i * 12.5, h = 11 + ((i * 7 + (o.seed ?? 0)) % 14); building(scene, x, -19, 11.5, h, 10, new THREE.Color(COLS[i % COLS.length]).multiplyScalar(.55).getHex());
    for (let k = 0; k < 2; k++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2, 2.4), new THREE.MeshBasicMaterial({ color: 0xffe08a, fog: false })); w.position.set(x - 2.4 + k * 4.8, 4 + r() * (h - 7), -13.9); scene.add(w); wins.push(w); }
  }
  for (let x = -150; x < 150; x += 24) { tree(scene, x + 6, -12.5, 0x1f5a34, .8); lamp(scene, x + 18, -11); }
  return { sh, scene, wins };
}
function bedroom(o = {}) {
  const sh = makeShell({ sky: 0x1b1d3a, fog: null, sun: .5, hemi: .7, shadowSize: 22 }); const { scene } = sh;
  room(scene, 34, 30, 16, o.wall ?? 0x3f4f8a, M(0x8a5a35, { roughness: .8 }));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(7, 6), new THREE.MeshBasicMaterial({ color: 0x0d1230 })); win.position.set(-6, 9, -14.9); scene.add(win); box(scene, 7.6, .4, .4, 0xffffff, -6, 12.2, -14.8, .05); box(scene, 7.6, .4, .4, 0xffffff, -6, 5.8, -14.8, .05); box(scene, .4, 6.4, .4, 0xffffff, -6, 9, -14.8, .05);
  const mo = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0xfff3c4 })); mo.position.set(-4.4, 10.5, -14.85); scene.add(mo);
  const b = bed(scene, 7, -8, 0x2f7bd8); const ck = clockFace(scene, 2.2); ck.position.set(4, 11, -14.8);
  const lmp = new THREE.PointLight(0xffd08a, 60, 30); lmp.position.set(0, 8, 2); scene.add(lmp);
  box(scene, 3, 2.6, 2, 0x8a5a35, 1.5, 1.3, -11, .1); const desk = box(scene, 6, .4, 3, 0xb5452f, -6, 3, -4, .05); [-8.6, -3.4].forEach(x => box(scene, .35, 3, .35, 0x6d4c41, x, 1.5, -4, .05));
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(4, 5), new THREE.MeshStandardMaterial({ map: canvasTex(128, 160, (c, w, h) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e94b3c'; c.beginPath(); c.arc(64, 70, 40, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(20, 66, 88, 8); c.fillStyle = '#1b1b1b'; c.font = `700 22px ${FONT}`; c.textAlign = 'center'; c.fillText('DODGE!', 64, 140); }) })); ps.rotation.y = HALF; ps.position.set(-16.9, 8, -4); scene.add(ps);
  return { sh, scene, bed: b, clock: ck, lamp: lmp };
}
function dreamSky(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x6b3fb0, fog: [120, 420], sun: 2.0, hemi: 1.4, shadowSize: 40 }); const { scene } = sh; sh.hemi.color.setHex(0xffd6ff); sh.sun.color.setHex(0xfff0ff);
  stars(scene, 400, 260, 0xfff3a0);
  const court = new THREE.Group(); scene.add(court);
  const top = new THREE.Mesh(new THREE.BoxGeometry(40, 1.2, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 384, (c, w, h) => { c.fillStyle = '#3db6ff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, h - 24); c.beginPath(); c.moveTo(12, h / 2); c.lineTo(w - 12, h / 2); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 40, 0, 7); c.stroke(); }), roughness: .6 }));
  top.position.y = -.6; top.receiveShadow = true; court.add(top);
  const r = rng(o.seed ?? 5); for (let i = 0; i < 14; i++) cloud(court, (r() - .5) * 46, -2.5 - r() * 2, (r() - .5) * 66, 1.4 + r() * 1.2, [0xffffff, 0xffd6f5, 0xd6e8ff][i % 3]);
  for (let i = 0; i < 16; i++) cloud(scene, (r() - .5) * 300, -20 - r() * 40, -60 - r() * 200, 3 + r() * 4, [0xffc2ef, 0xd6c2ff, 0xffffff][i % 3]);
  const net = box(court, 40, 1.4, .3, M(0xffffff, { transparent: true, opacity: .7 }), 0, 1.2, 0, .05);
  return { sh, scene, court };
}
function livingRoom(o = {}) {
  const sh = makeShell({ sky: 0xffe8cc, fog: null, sun: 1.3, hemi: 1.3, shadowSize: 26 }); const { scene } = sh;
  room(scene, 44, 36, 18, 0xe8a87c, new THREE.MeshStandardMaterial({ map: (() => { const t = checkerTex('#b5452f', '#8a3a24', 6); t.repeat.set(5, 5); return t; })(), roughness: .9 }));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(9, 32), M(0xffd166, { roughness: 1 })); rug.rotation.x = -HALF; rug.position.set(0, .03, -2); scene.add(rug); const rug2 = new THREE.Mesh(new THREE.RingGeometry(6, 7, 32), M(0xe94b3c, { roughness: 1 })); rug2.rotation.x = -HALF; rug2.position.set(0, .04, -2); scene.add(rug2);
  box(scene, 10, 9, 3, 0x9a6440, 0, 4.5, -16.5, .2); box(scene, 6, 4.5, 1, 0x1b1b1b, 0, 2.6, -15, .1); const fire = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3, 8), new THREE.MeshBasicMaterial({ color: 0xff7f1a })); fire.position.set(0, 2.2, -14.6); scene.add(fire); const fl = new THREE.PointLight(0xff8a3a, 120, 40); fl.position.set(0, 3, -12); scene.add(fl);
  box(scene, 12, .5, 3.4, 0x6d4c41, 0, 9.2, -16, .05);
  [[-12, -6], [12, -6]].forEach(([x, z]) => { box(scene, 6, 2.4, 5, 0x3fae6a, x, 1.2, z, .4); box(scene, 6, 4.5, 1.3, 0x3fae6a, x, 3.2, z - 2.4, .4); box(scene, 1.2, 3.4, 5, 0x3fae6a, x - 3, 2, z, .4); box(scene, 1.2, 3.4, 5, 0x3fae6a, x + 3, 2, z, .4); });
  const pics = ['#ffafcc', '#8ecae6']; pics.forEach((p, i) => { const pc = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshStandardMaterial({ map: canvasTex(128, 96, (c, w, h) => { c.fillStyle = p; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 50, 20, 0, 7); c.fill(); }) })); pc.position.set(-12 + i * 24, 11, -17.9); scene.add(pc); box(scene, 4.4, 3.4, .2, 0xc8963e, -12 + i * 24, 11, -18, .05); });
  const ck = clockFace(scene, 1.6); ck.position.set(0, 13.5, -14.9); ck.userData.set(4.2);
  return { sh, scene, fire, fl };
}
function rockingChair(parent, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); const w = 0x8a3a24; box(g, 3.4, .4, 3, w, 0, 2, 0, .1); box(g, 3.4, 4.4, .4, w, 0, 4, -1.4, .1); [-1.5, 1.5].forEach(a => { const rk = new THREE.Mesh(new THREE.TorusGeometry(3, .18, 6, 20, 1.1), M(w)); rk.rotation.set(0, HALF, 0); rk.rotation.z = 0; rk.position.set(a, 3.1, 0); rk.rotation.x = Math.PI + .0; g.add(rk); box(g, .3, 2, .3, w, a, 1, 1.2, .05); box(g, .3, 2, .3, w, a, 1, -1.2, .05); }); box(g, 3.2, .5, 2.6, 0xff5fa2, 0, 2.4, .1, .2); return g; }
function needles(c) { const a = box(c.armL, .1, .1, 2.2, 0xcccccc, 0, -1.9, .6, .03); const b = box(c.armR, .1, .1, 2.2, 0xcccccc, 0, -1.9, .6, .03); a.rotation.y = .5; b.rotation.y = -.5; const k = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, .3), M(0xe94b3c, { roughness: 1 })); k.position.set(-.8, -2.6, .9); c.armR.add(k); }

// ======================= SHOTS =======================
// 1 HOOK – flash-forward: pajama townspeople in a purple dream sky, a giant dodgeball smashes toward camera
S(0, 1.33, () => {
  const { sh, scene, court } = dreamSky(); const ppl = []; for (let i = 0; i < 5; i++) { const c = pajama('sleep', i); c.g.position.set(-8 + i * 4, 0, -4 - (i % 2) * 4); c.g.rotation.y = Math.PI; scene.add(c.g); ppl.push(c); }
  const thr = pajama('sleep', 2); thr.g.position.set(0, 0, 10); scene.add(thr.g); const b = dodgeball(scene, 1.4, '#e94b3c'); const bs = []; for (let i = 0; i < 4; i++) bs.push(dodgeball(scene, .9, BALLC[i + 1]));
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; c.g.position.y = Math.abs(Math.sin(T * 4 + i)) * 2; });
    idlePose(thr, T); thr.armR.rotation.x = -2.2;
    const u = seg(T, 0, 1.33); b.position.set(lerp(0, 1, u), lerp(4, 6, u), lerp(-10, 18, easeIn(u))); b.rotation.set(T * 8, T * 6, 0);
    bs.forEach((m, i) => { const a = T * 2 + i * 1.6; m.position.set(Math.cos(a) * 10, 5 + Math.sin(a * 2) * 2, -6 + Math.sin(a) * 8); m.rotation.set(T * 5, T * 3, 0); });
    const k = easeOut(u); look(sh.camera, lerp(6, 3, k), lerp(12, 9, k), lerp(26, 22, k), 0, 4, -4, shake(T, 0, .5, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'THIS WHOLE TOWN...', '#ffffff', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .6 };
  } };
});
// 2 …is playing dodgeball… in their sleep! – bedroom, a sleeping man in bed throws a ball in his sleep
S(1.33, 3.32, () => {
  const { sh, scene, bed: bd } = bedroom({ wall: 0x34407a }); const c = pajama('sleep', 1); scene.add(c.g); const z = zzz(scene, 5); const b = dodgeball(scene, .8, '#ffd23a');
  return { ...sh, update(T) {
    bd.userData.blanket.visible = false; sleepPose(c, T); c.g.position.set(7, 2.6, -4.6); c.g.rotation.x = -HALF; c.armR.rotation.z = 1.2 + Math.sin(T * 9) * .8; c.armL.rotation.z = -1.2 - Math.sin(T * 9 + 1) * .8;
    z(T, V(7, 5, -9), .9); const u = ((T - 1.33) * 1.3) % 1; b.position.set(lerp(9, -4, u), 5 + Math.sin(u * Math.PI) * 5, lerp(-7, -2, u)); b.rotation.set(T * 6, T * 4, 0);
    const k = ease(seg(T, 1.33, 3.32)); look(sh.camera, lerp(-1, 2, k), lerp(10, 9, k), lerp(6, 3.5, k), 7, 3, -7, 0, T); sh.focus(6, 0, -8);
    return { popups: P(T, 1.35, 'PLAYING DODGEBALL...', '#ffd23a', .13, true, 1.3).concat(P(T, 2.67, '...IN THEIR SLEEP!', '#ff5fa2', .13, true)), punch: T > 2.65 ? 2.67 : 1.35 };
  } };
});
// 3 In a town where the last person to fall asleep… – night town, windows go dark one after another, one stays lit
S(3.32, 5.27, () => {
  const { sh, scene, wins } = nightTown({ seed: 1 }); const keep = 21;
  return { ...sh, update(T) {
    wins.forEach((w, i) => { w.visible = i === keep || T < 3.5 + ((i * 7) % 24) * .06; });
    const k = ease(seg(T, 3.32, 5.27)); look(sh.camera, lerp(-60, -20, k), lerp(26, 14, k), lerp(40, 26, k), lerp(-40, -6, k), 8, -16, 0, T); sh.focus(-20, 0, -10);
    return { popups: P(T, 3.33, 'IN A TOWN WHERE...', '#ffffff', .13, true, .9).concat(P(T, 4.1, 'THE LAST ONE ASLEEP...', '#ffd23a', .13, true)), punch: T > 4.08 ? 4.1 : 3.33 };
  } };
});
// 4 …controls everyone's dreams! – the crowned controller floats above the sleeping town with a giant remote, dream clouds rise
S(5.27, 6.8, () => {
  const { sh, scene } = nightTown({ seed: 4, mx: -20, my: 50 }); const c = makeChar({ skin: SKINS.brown, shirt: 0xffd23a, pants: 0x8e44ad, hair: 'curly', hairColor: 0x111111, face: 'grin' }); scene.add(c.g);
  box(c.head, 1.2, .4, 1.2, M(0xffd23a, { metalness: .6, roughness: .3 }), 0, 1.75, 0, .05); const rem = box(c.armR, .6, 1.4, .4, 0x2b2f36, 0, -2.1, .4, .1); box(c.armR, .3, .3, .1, M(0xff2d55, { emissive: 0xff2d55 }), 0, -1.8, .62, .05);
  const cls = []; for (let i = 0; i < 6; i++) cls.push(cloud(scene, -30 + i * 12, 0, -14, 1, [0xffc2ef, 0xd6c2ff, 0xc2f0ff][i % 3]));
  return { ...sh, update(T) {
    idlePose(c, T); c.armR.rotation.x = -1.4; c.g.position.set(0, 16 + Math.sin(T * 2) * .6, 0); cls.forEach((g, i) => { g.position.y = 10 + ((T - 5.27) * 6 + i * 2) % 12; });
    const k = ease(seg(T, 5.27, 6.8)); look(sh.camera, lerp(4, -3, k), lerp(14, 20, k), lerp(26, 20, k), 0, 17, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.28, 'CONTROLS EVERYONE\'S DREAMS!', '#c77dff', .13, true), punch: 5.28 };
  } };
});
// 5 Last week the baker stayed up late – bakery at night, yawning baker kneading under a lamp
S(6.8, 8.4, () => {
  const sh = makeShell({ sky: 0x2a2030, fog: null, sun: .5, hemi: .8, shadowSize: 20 }); const { scene } = sh; room(scene, 34, 28, 16, 0xf4c27a, new THREE.MeshStandardMaterial({ map: (() => { const t = checkerTex('#ffffff', '#e94b3c', 8); t.repeat.set(4, 4); return t; })() }));
  const b = baker('tired'); scene.add(b.g); box(scene, 10, 3, 4, 0x8a5a35, 0, 1.5, 3, .1); const dough = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), M(0xf1e6c8)); dough.position.set(0, 3.5, 3); dough.scale.y = .5; scene.add(dough);
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.TorusGeometry(.5, .25, 8, 16), M([0xff5fa2, 0xffd166, 0x8a5a35][i % 3])); d.rotation.x = HALF; d.position.set(-4 + i * 1.6, 3.3, 4.2); scene.add(d); }
  const ck = clockFace(scene, 1.6); ck.position.set(6, 10, -13.9); ck.userData.set(11.8); const lt = new THREE.PointLight(0xffd08a, 80, 30); lt.position.set(0, 9, 6); scene.add(lt);
  return { ...sh, update(T) {
    idlePose(b, T); b.armL.rotation.x = -1.1 + Math.sin(T * 8) * .2; b.armR.rotation.x = -1.1 - Math.sin(T * 8) * .2; b.head.rotation.x = -.2 + Math.sin(T * 3) * .1; dough.scale.x = 1 + Math.sin(T * 8) * .1;
    const k = ease(seg(T, 6.8, 8.4)); look(sh.camera, lerp(5, 2, k), lerp(7, 6.5, k), lerp(16, 12, k), 0, 4.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 6.81, 'THE BAKER STAYED UP...', '#ffd23a', .13, true), punch: 6.81 };
  } };
});
// 6 …and everybody dreamed of donuts – dream sky rains giant donuts, sleepers float happily
S(8.4, 9.9, () => {
  const { sh, scene } = dreamSky({ sky: 0xff9ecf }); const ppl = []; for (let i = 0; i < 4; i++) { const c = pajama('love', i); c.g.position.set(-6 + i * 4, 0, -2 - (i % 2) * 3); scene.add(c.g); ppl.push(c); }
  const ds = []; const r = rng(6); for (let i = 0; i < 22; i++) { const d = new THREE.Mesh(new THREE.TorusGeometry(1.2, .6, 10, 20), M([0xff5fa2, 0xffd166, 0x8a5a35, 0x8ecae6][i % 4])); scene.add(d); ds.push({ d, x: (r() - .5) * 30, z: -r() * 20 + 4, o: r() * 20, s: 4 + r() * 4 }); }
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { cheerPose(c, T + i); c.g.position.y = 1 + Math.sin(T * 3 + i) * .8; });
    ds.forEach(({ d, x, z, o, s }) => { d.position.set(x, 24 - ((T * s + o) % 26), z); d.rotation.set(T * 2 + o, T + o, 0); });
    const k = ease(seg(T, 8.4, 9.9)); look(sh.camera, lerp(-4, 4, k), 7, 22, 0, 6, -3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 9.23, 'DONUTS!', '#ff5fa2', .13, true), punch: 9.23 };
  } };
});
// 7 Then the mayor stayed up – mayor at his desk, stacks of papers, stamping
S(9.9, 11.73, () => {
  const sh = makeShell({ sky: 0x1b1d3a, fog: null, sun: .5, hemi: .7, shadowSize: 20 }); const { scene } = sh; room(scene, 34, 28, 16, 0x5a6b4a, M(0x6d4c41)); const m = mayor('tired'); scene.add(m.g); m.g.position.set(0, 0, -3);
  box(scene, 10, 3.2, 4, 0x6d3a1f, 0, 1.6, 0, .1); const stacks = []; [-4.2, -2.4, 2.4, 4.2].forEach((x, i) => { const h = 1.5 + (i % 2) * 1.5; stacks.push(box(scene, 1.6, h, 2, 0xffffff, x, 3.2 + h / 2, 0, .02)); });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshStandardMaterial({ map: canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#d6332f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `700 30px ${FONT}`; c.textAlign = 'center'; c.fillText('MAYOR', 64, 58); }) })); fl.position.set(-8, 9, -13.9); scene.add(fl);
  const lt = new THREE.PointLight(0xffe0a0, 70, 30); lt.position.set(0, 9, 4); scene.add(lt);
  return { ...sh, update(T) {
    idlePose(m, T); m.armR.rotation.x = -1.3 + Math.abs(Math.sin(T * 9)) * .7; m.head.rotation.x = .15;
    const k = ease(seg(T, 9.9, 11.73)); look(sh.camera, lerp(-3, -1, k), lerp(8, 7.5, k), lerp(14, 11, k), 0, 5.2, -3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 10.13, 'THE MAYOR STAYED UP...', '#ffffff', .13, true), punch: 10.13 };
  } };
});
// 8 …dreamed of taxes. Boring! – grey dream sky, paper rain, sleepers droop; BORING punch
S(11.73, 13.47, () => {
  const { sh, scene } = dreamSky({ sky: 0x8a8f99 }); const ppl = []; for (let i = 0; i < 5; i++) { const c = pajama('tired', i); c.g.position.set(-8 + i * 4, 0, -2 - (i % 2) * 3); scene.add(c.g); ppl.push(c); }
  const ps = []; const r = rng(8); for (let i = 0; i < 40; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshStandardMaterial({ map: canvasTex(64, 80, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#999'; for (let j = 0; j < 6; j++) c.fillRect(8, 10 + j * 10, 48, 4); c.fillStyle = '#d6332f'; c.font = `700 16px ${FONT}`; c.fillText('TAX', 16, 76); }), side: THREE.DoubleSide })); scene.add(p); ps.push({ p, x: (r() - .5) * 30, z: -r() * 16 + 4, o: r() * 20, s: 2 + r() * 2 }); }
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { idlePose(c, T + i, .3); c.head.rotation.x = .35; c.armL.rotation.z = -.05; c.armR.rotation.z = .05; });
    ps.forEach(({ p, x, z, o, s }) => { p.position.set(x + Math.sin(T * 2 + o) * 1.5, 22 - ((T * s + o) % 24), z); p.rotation.set(T + o, T * 1.3, Math.sin(T * 3 + o)); });
    const k = ease(seg(T, 11.73, 13.47)); const zoom = T > 12.43 ? easeOut(seg(T, 12.43, 12.7)) : 0; look(sh.camera, 0, lerp(8, 6, k), lerp(24, 20, k) - zoom * 6, 0, 4.5, -3, shake(T, 12.43, .4, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 11.75, 'TAXES...', '#cccccc', .13, true, .66).concat(P(T, 12.43, 'BORING!', '#ff5f5f', .13, true)), punch: T > 12.41 ? 12.43 : 11.75, vignette: .35 };
  } };
});
// 9 Ezra hasn't slept in three days – Ezra's bedroom, red eyes, wobbling, three crossed-out calendar days
S(13.47, 15.63, () => {
  const { sh, scene } = bedroom(); const e = ezra('tired'); e.g.position.set(-2, 0, -2); scene.add(e.g);
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e94b3c'; c.fillRect(0, 0, w, 26); c.strokeStyle = '#999'; c.lineWidth = 2; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) c.strokeRect(6 + i * 29, 32 + j * 30, 29, 30); c.strokeStyle = '#e94b3c'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { const x = 6 + i * 29, y = 32; c.beginPath(); c.moveTo(x + 4, y + 4); c.lineTo(x + 25, y + 26); c.moveTo(x + 25, y + 4); c.lineTo(x + 4, y + 26); c.stroke(); } }) })); cal.position.set(-11, 9, -14.85); scene.add(cal);
  return { ...sh, update(T) {
    idlePose(e, T); e.g.rotation.z = Math.sin(T * 3) * .1; e.head.rotation.z = Math.sin(T * 2.3) * .2;
    const sw = T > 14.53; if (!sw) { const k = ease(seg(T, 13.47, 14.53)); look(sh.camera, lerp(0, -1, k), 5.6, lerp(11, 8, k), -2, 4.9, -2, 0, T); }
    else { const k = ease(seg(T, 14.53, 15.63)); look(sh.camera, lerp(-4, -6, k), lerp(8, 9, k), lerp(6, 2, k), -11, 9, -14, 0, T); }
    sh.focus(0, 0, 0);
    return { popups: P(T, 13.48, 'EZRA', '#4fc3ff', .13, true, 1.05).concat(P(T, 14.53, '3 DAYS NO SLEEP!', '#ff5f5f', .13, true)), punch: T > 14.51 ? 14.53 : 13.48 };
  } };
});
// 10 Tonight he drinks four hot chocolates – mugs pop onto the desk one by one, Ezra gulps
S(15.63, 17.23, () => {
  const { sh, scene } = bedroom(); const e = ezra('grin'); e.g.position.set(-6, 0, -6.5); scene.add(e.g); const ms = [0, 1, 2, 3].map(i => mug(scene, -8.4 + i * 1.3 + (i > 1 ? 1.6 : 0), 3.2, -3.4, [0xffffff, 0xff5fa2, 0xffd166, 0x8ecae6][i])); const held = mug(e.armR, 0, -2.2, .6, 0xe94b3c); held.rotation.x = -HALF;
  return { ...sh, update(T) {
    idlePose(e, T); e.armR.rotation.x = -2.7 + Math.sin(T * 12) * .12; e.armR.rotation.z = .35; e.head.rotation.x = -.3;
    ms.forEach((m, i) => { const t0 = 16.0 + i * .25; m.scale.setScalar(T < t0 ? 0.001 : easeOut(seg(T, t0, t0 + .15)) * 1.2); });
    const k = ease(seg(T, 15.63, 17.23)); look(sh.camera, lerp(-4, -7, k), lerp(6.5, 6, k), lerp(8, 6, k), -6, 4.4, -5, 0, T); sh.focus(-6, 0, -3);
    return { popups: P(T, 16.27, '4 HOT CHOCOLATES!', '#c68b59', .13, true), punch: 16.27 };
  } };
});
// 11 …does fifty jumping jacks – fast jumping jacks, counter popup
S(17.23, 18.43, () => {
  const { sh, scene } = bedroom({ wall: 0x4a3f8a }); const e = ezra('determined'); scene.add(e.g); e.g.position.set(0, 0, -2);
  return { ...sh, update(T) {
    jumpJack(e, T, 16); const k = ease(seg(T, 17.23, 18.43)); look(sh.camera, lerp(5, -5, k), 5, 13, 0, 4.5, -2, 0, T); sh.focus(0, 0, 0);
    const n = Math.min(50, Math.floor(seg(T, 17.3, 18.3) * 50));
    return { popups: P(T, 17.4, `JUMPING JACKS: ${n}`, '#3dd16b', .13, false), punch: 17.4, speed: .4 };
  } };
});
// 12 …and stares at the clock – close-up of the wall clock, Ezra's wide eyes reflected
S(18.43, 19.6, () => {
  const { sh, scene, clock } = bedroom(); const e = ezra('shock'); e.g.position.set(4, 4, -8); e.g.rotation.y = Math.PI; scene.add(e.g);
  return { ...sh, update(T) {
    idlePose(e, T); clock.userData.set(11 + seg(T, 18.43, 19.6) * .9);
    const k = ease(seg(T, 18.43, 19.6)); look(sh.camera, 4 + lerp(1.5, .4, k), 11, lerp(-6, -8.6, k), 4, 11, -14.8, 0, T); sh.focus(4, 0, -10);
    return { popups: P(T, 18.43, 'STARES AT THE CLOCK...', '#ffffff', .13, true), punch: 18.45 };
  } };
});
// 13 Midnight. – clock hands snap to 12, flash, bells
S(19.6, 20.4, () => {
  const sh = makeShell({ sky: 0x10122a, fog: null, sun: .4, hemi: .6 }); const { scene } = sh; const ck = clockFace(scene, 5); stars(scene);
  return { ...sh, update(T) {
    ck.userData.set(T < 19.7 ? 11.95 : 12); ck.rotation.z = shake(T, 19.62, .15, .5); const k = easeOut(seg(T, 19.6, 20.4)); look(sh.camera, 0, 0, lerp(16, 12, k), 0, 0, 0, shake(T, 19.62, .3, .4), T);
    return { popups: P(T, 19.62, 'MIDNIGHT!', '#ffd23a', .13, true), punch: 19.62, vignette: .4 };
  } };
});
// 14 One o'clock. – clock spins to 1, tilted angle
S(20.4, 21.27, () => {
  const sh = makeShell({ sky: 0x0b0d22, fog: null, sun: .4, hemi: .6 }); const { scene } = sh; const ck = clockFace(scene, 5); stars(scene);
  return { ...sh, update(T) {
    ck.userData.set(12 + easeOut(seg(T, 20.4, 20.75))); ck.rotation.z = .25; const k = ease(seg(T, 20.4, 21.27)); look(sh.camera, lerp(-3, 3, k), lerp(-2, 1, k), 13, 0, 0, 0, 0, T);
    return { popups: P(T, 20.42, '1 O\'CLOCK!', '#ff9f1c', .13, true), punch: 20.42, vignette: .45 };
  } };
});
// 15 The whole town is snoring – night aerial, Zs rise from every house
S(21.27, 22.87, () => {
  const { sh, scene, wins } = nightTown({ seed: 7 }); const zs = []; for (let i = 0; i < 8; i++) zs.push({ f: zzz(scene, 4), x: -60 + i * 16 });
  return { ...sh, update(T) {
    wins.forEach((w, i) => w.visible = i === 37); zs.forEach(({ f, x }, i) => f(T + i * .3, V(x, 22, -19), 3.6));
    const k = ease(seg(T, 21.27, 22.87)); look(sh.camera, lerp(-40, 0, k), lerp(40, 34, k), 50, lerp(-30, 0, k), 12, -18, 0, T); sh.focus(-20, 0, -10);
    return { popups: P(T, 21.5, 'THE WHOLE TOWN IS SNORING!', '#a0c4ff', .13, true), punch: 22.13 };
  } };
});
// 16 Ezra is the last one awake! – push into the one lit window: Ezra cheers inside
S(22.87, 24.53, () => {
  const { sh, scene } = bedroom(); const e = ezra('grin'); e.g.position.set(0, 0, -4); scene.add(e.g); const cf = confettiSystem(scene, 40, V(0, 8, -4));
  return { ...sh, update(T) {
    cheerPose(e, T); cf(T - 23.6); const k = easeOut(seg(T, 22.87, 24.53)); look(sh.camera, lerp(-2, 0, k), lerp(9, 6, k), lerp(18, 10, k), 0, 5, -4, shake(T, 23.87, .25, .4), T); sh.focus(0, 0, -4);
    return { popups: P(T, 22.88, 'EZRA IS THE', '#ffffff', .13, true, .99).concat(P(T, 23.87, 'LAST ONE UP!', '#ffd23a', .13, true)), punch: T > 23.85 ? 23.87 : 22.88 };
  } };
});
// 17 CTA 1 – Ezra points at the viewer, mug in hand
S(24.53, 26.67, () => {
  const { sh, scene } = bedroom({ wall: 0x5a3f8a }); const e = ezra('grin'); e.g.position.set(0, 0, 0); scene.add(e.g); const hm = mug(e.armL, 0, -2.2, .6, 0xff5fa2);
  return { ...sh, update(T) {
    idlePose(e, T); e.armR.rotation.x = -1.55 + Math.sin(T * 8) * .08; e.armL.rotation.x = -.8; e.hips.position.y = 2 + Math.abs(Math.sin(T * 6)) * .15;
    const k = ease(seg(T, 24.53, 26.67)); look(sh.camera, lerp(2, -1, k), 5.4, lerp(12, 10, k), 0, 4.6, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 24.55, text: 'COMMENT "DREAM"', sub: 'would you stay up?' }, popups: P(T, 24.55, 'COMMENT!', '#4fc3ff', .13, true), punch: 24.55 };
  } };
});
// 18 Ezra closes his eyes… – falls back into bed, face switches to sleep
S(26.67, 28.13, () => {
  const { sh, scene, bed: bd } = bedroom(); const e = ezra('tired', true); scene.add(e.g); const z = zzz(scene, 4);
  return { ...sh, update(T) {
    const u = easeOut(seg(T, 26.8, 27.3)); idlePose(e, T); bd.userData.blanket.visible = false; e.g.position.set(7, lerp(0, 2.6, u), lerp(-1, -4.6, u)); e.g.rotation.x = -HALF * u; e.setFace(T > 27.4 ? 'sleep' : 'tired'); if (T > 27.4) z(T, V(7, 5, -9), .8);
    const k = ease(seg(T, 26.67, 28.13)); look(sh.camera, lerp(0, 3, k), lerp(9, 10, k), lerp(8, 3.5, k), 7, 3, -7, 0, T); sh.focus(7, 0, -8);
    return { popups: P(T, 27.4, 'EYES CLOSED...', '#c77dff', .13, true), punch: 27.4, vignette: .3 + seg(T, 27.4, 28.1) * .3 };
  } };
});
// 19 …and the dream begins! – camera flies up through swirling clouds, white flash
S(28.13, 29.2, () => {
  const { sh, scene } = dreamSky({ sky: 0x8a5ad6 }); const cls = []; const r = rng(19); for (let i = 0; i < 30; i++) cls.push(cloud(scene, (r() - .5) * 40, r() * 80, (r() - .5) * 40, 1.5 + r() * 2, [0xffffff, 0xffd6f5, 0xd6e8ff][i % 3]));
  return { ...sh, update(T) {
    const u = seg(T, 28.13, 29.2); look(sh.camera, Math.sin(T * 4) * 6, lerp(5, 70, easeIn(u)), Math.cos(T * 4) * 6, 0, lerp(30, 100, u), 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 28.13, 'THE DREAM BEGINS!', '#ffffff', .13, true), punch: 28.15, speed: 1, flash: T > 29.0 ? (T - 29.0) * 4 : 0 };
  } };
});
// 20 The sky turns into a giant dodgeball court! – epic wide of the floating court in the purple sky
S(29.2, 31.67, () => {
  const { sh, scene, court } = dreamSky(); const ppl = []; for (let i = 0; i < 8; i++) { const c = pajama('grin', i); c.g.position.set(-14 + (i % 4) * 9, 0, i < 4 ? -14 : 14); c.g.rotation.y = i < 4 ? 0 : Math.PI; scene.add(c.g); ppl.push(c); }
  const bs = BALLC.map(cl => dodgeball(scene, 1, cl));
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { runPose(c, T * 8 + i, .6); c.g.position.x += Math.sin(T * 3 + i) * .05; });
    bs.forEach((b, i) => { const a = ((T * .7 + i * .2) % 1); b.position.set(-12 + i * 6, 2 + Math.sin(a * Math.PI) * 9, lerp(-12, 12, (i % 2) ? a : 1 - a)); b.rotation.set(T * 5, T * 4, 0); });
    const k = ease(seg(T, 29.2, 31.67)); look(sh.camera, lerp(-50, -30, k), lerp(50, 30, k), lerp(60, 50, k), 0, 0, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 29.43, 'THE SKY BECOMES...', '#ffffff', .13, true, 1.1).concat(P(T, 30.57, 'A DODGEBALL COURT!', '#3db6ff', .13, true)), punch: T > 30.55 ? 30.57 : 29.43 };
  } };
});
// 21 Firefighters throw water balloons – firefighters hurl blue balloons, splash
S(31.67, 33.03, () => {
  const { sh, scene } = dreamSky({ seed: 21 }); const fs = [0, 1, 2].map(i => { const c = fireman('grin'); c.g.position.set(-5 + i * 5, 0, -2); scene.add(c.g); return c; });
  const bl = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.8, 14, 10), M(0x4fc3ff, { roughness: .2, transparent: true, opacity: .85 })); m.scale.y = 1.2; scene.add(m); bl.push(m); }
  return { ...sh, update(T) {
    fs.forEach((c, i) => { idlePose(c, T + i); throwPose(c, T, 31.75 + i * .3); });
    bl.forEach((m, i) => { const a = ((T - 31.67) * 1.2 + i / 6) % 1; m.position.set(-5 + (i % 3) * 5 + a * 2, 4 + Math.sin(a * Math.PI) * 4, lerp(-1, 20, a)); });
    const k = ease(seg(T, 31.67, 33.03)); look(sh.camera, lerp(4, 0, k), 6, lerp(19, 16, k), 0, 4, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 31.69, 'WATER BALLOONS!', '#4fc3ff', .13, true), punch: 31.69 };
  } };
});
// 22 Grandpas fly on pillows – grandpas surf past on flying pillows
S(33.03, 34.24, () => {
  const { sh, scene } = dreamSky({ seed: 22, sky: 0x7a4fc0 }); const gs = [0, 1, 2].map(i => { const c = grandpa('grin', i); scene.add(c.g); const p = box(c.g, 3.6, .9, 2.6, 0xffffff, 0, -.3, 0, .4); return c; });
  return { ...sh, update(T) {
    gs.forEach((c, i) => { resetPose(c); c.armL.rotation.z = -1.3; c.armR.rotation.z = 1.3; c.legL.rotation.x = .3; c.legR.rotation.x = -.3; const u = (T - 33.03) * 10 - i * 3; c.g.position.set(-9 + u, 4 + i * 2.5 + Math.sin(T * 3 + i) * .8, -2 - i * 4); c.g.rotation.set(0, HALF, Math.sin(T * 2 + i) * .15); });
    const k = ease(seg(T, 33.03, 34.24)); look(sh.camera, lerp(-6, 4, k), 8, 18, lerp(-4, 3, k), 7, -5, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 33.05, 'GRANDPAS ON PILLOWS!', '#ffffff', .13, true), punch: 33.05, speed: .5 };
  } };
});
// 23 …and the police dodge on roller skates – cops zig-zag dodging balls
S(34.24, 36.13, () => {
  const { sh, scene } = dreamSky({ seed: 23 }); const cs = [0, 1].map(i => { const c = COP(); c.setFace('shock'); scene.add(c.g); [c.legL, c.legR].forEach(l => { box(l, 1.1, .3, 1.5, 0xff5fa2, 0, -2.05, .1, .1); }); return c; }); const bs = [0, 1, 2].map(i => dodgeball(scene, .9, BALLC[i]));
  return { ...sh, update(T) {
    cs.forEach((c, i) => { skatePose(c, T + i); c.g.position.set(-3 + i * 6 + Math.sin(T * 4 + i * 2) * 3, Math.max(0, Math.sin(T * 6 + i)) * 1.2, -2 - i * 3); c.g.rotation.y = Math.cos(T * 4 + i * 2) * .6; });
    bs.forEach((b, i) => { const a = ((T - 34.24) * 1.4 + i / 3) % 1; b.position.set(lerp(-14, 14, a), 3 + i, -2 - i * 2); b.rotation.set(T * 6, 0, T * 4); });
    const k = ease(seg(T, 34.24, 36.13)); look(sh.camera, lerp(-6, 6, k), 6, lerp(16, 13, k), 0, 3.5, -3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 34.47, 'POLICE ON SKATES!', '#2f7bd8', .13, true), punch: 34.47 };
  } };
});
// 24 Ezra catches every ball – Ezra in nightcap snatches balls left and right
S(36.13, 37.47, () => {
  const { sh, scene } = dreamSky({ seed: 24 }); const e = ezra('determined', true); scene.add(e.g); const bs = [0, 1, 2].map(i => dodgeball(scene, .9, BALLC[i + 1])); const held = dodgeball(e.armR, .9, '#e94b3c'); held.position.set(0, -2.4, .5);
  return { ...sh, update(T) {
    idlePose(e, T); const ph = Math.floor((T - 36.13) / .42); e.armL.rotation.z = ph % 2 ? -1.6 : -.3; e.armR.rotation.x = -1.4; e.hips.rotation.y = ph % 2 ? .5 : -.5; e.g.position.x = ph % 2 ? -1 : 1;
    bs.forEach((b, i) => { const t0 = 36.13 + i * .42; const a = seg(T, t0 - .3, t0 + .1); b.visible = T < t0 + .1; b.position.set(lerp((i % 2 ? -14 : 14), (i % 2 ? -2.5 : 2.5), a), lerp(8, 4.2, a), lerp(-10, 0, a)); });
    const k = ease(seg(T, 36.13, 37.47)); look(sh.camera, lerp(2, -2, k), 5.4, lerp(11, 9, k), 0, 4.6, 0, shake(T, 36.55, .15, .25), T); sh.focus(0, 0, 0);
    return { popups: P(T, 36.43, 'CATCHES EVERY BALL!', '#ffd23a', .13, true), punch: 36.43 };
  } };
});
// 25 …flips over the clock tower – a dream clock tower floats; Ezra backflips over it
S(37.47, 38.6, () => {
  const { sh, scene } = dreamSky({ seed: 25, sky: 0x5a3fb0 }); const tw = new THREE.Group(); scene.add(tw); tw.position.set(0, -10, -8); box(tw, 6, 24, 6, 0xe9e1d0, 0, 12, 0, .2); const rf = new THREE.Mesh(new THREE.ConeGeometry(5, 7, 4), M(0x2f7bd8)); rf.position.y = 27.5; rf.rotation.y = Math.PI / 4; tw.add(rf); const ck = clockFace(tw, 2.3); ck.position.set(0, 20, 3.05); ck.userData.set(1.2);
  const e = ezra('grin', true); scene.add(e.g);
  return { ...sh, update(T) {
    const u = seg(T, 37.47, 38.5); resetPose(e); e.legL.rotation.x = -1.2; e.legR.rotation.x = -1.2; e.armL.rotation.z = -.8; e.armR.rotation.z = .8;
    e.g.position.set(0, 4 + Math.sin(u * Math.PI) * 18, lerp(2, -18, u)); e.g.rotation.x = -u * Math.PI * 2;
    const k = ease(u); look(sh.camera, 22, e.g.position.y + 3, e.g.position.z + 8, 0, e.g.position.y + 1, e.g.position.z - 1, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 37.49, 'BACKFLIP!', '#ff5fa2', .13, true), punch: 37.49, speed: .6 };
  } };
});
// 26 …and slams the winning thr– throw! – power throw, ball smashes the last player, confetti explosion
S(38.6, 40.5, () => {
  const { sh, scene } = dreamSky({ seed: 26 }); const e = ezra('determined', true); scene.add(e.g); e.g.position.set(0, 0, 6); e.g.rotation.y = Math.PI; const tgt = COP(); tgt.setFace('shock'); tgt.g.position.set(0, 0, -5); scene.add(tgt.g); const b = dodgeball(scene, 1.2, '#ffd23a'); const cf = confettiSystem(scene, 70, V(0, 4, -5));
  return { ...sh, update(T) {
    idlePose(e, T); throwPose(e, T, 39.45); idlePose(tgt, T); const hit = T > 39.95; if (hit) { tgt.g.position.set(0, Math.sin(seg(T, 39.95, 40.5) * Math.PI) * 5, -5 - (T - 39.95) * 14); tgt.g.rotation.x = -(T - 39.95) * 8; }
    const u = seg(T, 39.65, 39.95); b.visible = T > 39.6 && T < 40.0; b.position.set(0, lerp(5, 4, u), lerp(5, -4, u)); b.rotation.set(T * 12, 0, 0); cf(T - 39.95);
    const sw = T > 39.95; if (!sw) { const k = ease(seg(T, 38.6, 39.6)); look(sh.camera, lerp(30, 27, k), lerp(7, 8, k), lerp(3, 1, k), 0, 4, lerp(2, 1, k), 0, T); }
    else look(sh.camera, 16, 7, 2, 0, 4, -9, shake(T, 39.95, .5, .5), T);
    sh.focus(0, 0, 0);
    return { popups: P(T, 38.6, 'THE WINNING...', '#ffffff', .13, true, 1.07).concat(P(T, 39.67, 'THROW!!!', '#ffd23a', .13, true)), punch: T > 39.93 ? 39.95 : 38.62, speed: T > 39.6 && T < 40.1 ? 1 : 0 };
  } };
});
// 27 CTA 2 – Ezra holds the golden trophy and points at the viewer, confetti
S(40.5, 42.71, () => {
  const { sh, scene } = dreamSky({ seed: 27 }); const e = ezra('grin', true); scene.add(e.g); const tr = new THREE.Group(); e.armL.add(tr); tr.position.set(0, -2.4, .4); const gm = M(0xffd23a, { metalness: .6, roughness: .3, emissive: 0x664400, emissiveIntensity: .4 }); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.6, .3, 1, 14), gm); cup.position.y = .9; tr.add(cup); box(tr, .3, .6, .3, gm, 0, .2, 0, .05); const cf = confettiSystem(scene, 50, V(0, 12, -3));
  return { ...sh, update(T) {
    idlePose(e, T); e.armL.rotation.z = -2.6; e.armR.rotation.x = -1.55 + Math.sin(T * 8) * .08; cf((T - 40.5) % 2);
    const k = ease(seg(T, 40.5, 42.71)); look(sh.camera, lerp(-2, 1, k), 6, lerp(13, 11, k), 0, 5, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'follow', t0: 40.52, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 40.52, 'FOLLOW NOW!', '#ff2d55', .13, true), punch: 40.52 };
  } };
});
// 28 But suddenly, the dream starts to shake – red-tinted sky, court shakes, everybody wobbles
S(42.71, 44.73, () => {
  const { sh, scene, court } = dreamSky({ seed: 28, sky: 0x6b3fb0 }); const e = ezra('shock', true); scene.add(e.g); const ppl = [0, 1, 2].map(i => { const c = pajama('shock', i); c.g.position.set(-6 + i * 6, 0, -6); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const s = seg(T, 43.5, 44.7); court.position.set(Math.sin(T * 40) * .4 * s, Math.sin(T * 33) * .3 * s, 0); scene.background.setRGB(lerp(.42, .75, s), lerp(.25, .2, s), lerp(.69, .45, s));
    idlePose(e, T); e.armL.rotation.z = -1.4 - Math.sin(T * 20) * .3; e.armR.rotation.z = 1.4 + Math.sin(T * 20) * .3; e.g.position.copy(court.position); ppl.forEach((c, i) => { idlePose(c, T); c.g.rotation.z = Math.sin(T * 18 + i) * .2 * s; });
    const k = ease(seg(T, 42.71, 44.73)); look(sh.camera, lerp(3, -3, k), lerp(7, 5.5, k), lerp(16, 12, k), 0, 4.5, -2, shake(T, 44.13, .6, .6) + s * .15, T); sh.focus(0, 0, 0);
    return { popups: P(T, 42.77, 'BUT SUDDENLY...', '#ffffff', .13, true, 1.36).concat(P(T, 44.13, 'IT SHAKES!', '#ff5f5f', .13, true)), punch: T > 44.11 ? 44.13 : 42.77, vignette: .2 + s * .3 };
  } };
});
// 29 The balls turn into giant balls of yarn! – flying dodgeballs morph mid-air into fluffy yarn balls
S(44.73, 46.89, () => {
  const { sh, scene } = dreamSky({ seed: 29, sky: 0xc76b9e }); const bs = []; for (let i = 0; i < 5; i++) { const d = dodgeball(scene, 1.6, BALLC[i]); const y = yarn(scene, 1.6, [0xff5fa2, 0xffd166, 0x8ecae6, 0x95d5b2, 0xc77dff][i]); bs.push({ d, y }); } const e = ezra('shock', true); e.g.position.set(0, 0, 6); scene.add(e.g);
  return { ...sh, update(T) {
    idlePose(e, T); e.armL.rotation.z = -2.6; e.armR.rotation.z = 2.6;
    bs.forEach(({ d, y }, i) => { const p = V(-10 + i * 5, 8 + Math.sin(T * 2 + i) * 1.5, -6 - (i % 2) * 4); d.position.copy(p); y.position.copy(p); const m = seg(T, 45.6 + i * .12, 45.9 + i * .12); d.scale.setScalar(1 - m + .001); y.scale.setScalar(m * (1 + Math.sin(m * Math.PI) * .3) + .001); d.rotation.set(T * 3, T * 2, 0); y.rotation.set(T * 2, T * 3, 0); });
    const k = ease(seg(T, 44.73, 46.89)); look(sh.camera, lerp(-4, 4, k), lerp(5, 7, k), lerp(20, 17, k), 0, 7, -4, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 44.75, 'THE BALLS TURN INTO...', '#ffffff', .13, true, 1.2).concat(P(T, 45.97, 'BALLS OF YARN!', '#ff5fa2', .13, true)), punch: T > 45.95 ? 45.97 : 44.75 };
  } };
});
// 30 The court turns into a cozy living room! – flash, then cozy room with fireplace, Ezra confused on the rug
S(46.89, 48.67, () => {
  const { sh, scene, fire, fl } = livingRoom(); const e = ezra('shock', true); e.g.position.set(0, 0, 0); scene.add(e.g); const ys = [0, 1, 2].map(i => { const y = yarn(scene, 1.1, [0xff5fa2, 0xffd166, 0x8ecae6][i]); y.position.set(-6 + i * 6, 1.1, 4); return y; });
  return { ...sh, update(T) {
    idlePose(e, T); e.head.rotation.y = Math.sin(T * 5) * .6; fire.scale.y = 1 + Math.sin(T * 14) * .15; fl.intensity = 110 + Math.sin(T * 20) * 20; ys.forEach((y, i) => y.rotation.y = T + i);
    const k = ease(seg(T, 46.89, 48.67)); look(sh.camera, lerp(0, 3, k), lerp(14, 8, k), lerp(20, 16, k), 0, 4, -4, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 47.76, 'LIVING ROOM!', '#ffd166', .13, true), punch: 46.9, flash: T < 47.1 ? (47.1 - T) * 4 : 0 };
  } };
});
// 31 Everybody is wrapped in a scarf! – firefighters, cops, grandpas tangled in giant scarves
S(48.67, 50.4, () => {
  const { sh, scene } = livingRoom(); const ppl = [fireman('shock'), COP(), grandpa('shock', 1), ezra('angry', true)]; ppl.forEach((c, i) => { c.g.position.set(-6 + i * 4, 0, -1 + (i % 2) * 2); scene.add(c.g); scarf(c, [0xe94b3c, 0x3dd16b, 0xffd166, 0xff5fa2][i]); });
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -.05; c.armR.rotation.z = .05; c.g.position.y = Math.abs(Math.sin(T * 7 + i)) * .5; c.g.rotation.z = Math.sin(T * 7 + i) * .12; });
    const k = ease(seg(T, 48.67, 50.4)); look(sh.camera, lerp(6, -4, k), 5.5, lerp(16, 14, k), 0, 4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 49.3, 'SCARVES!', '#e94b3c', .13, true), punch: 48.69 };
  } };
});
// 32 Wait… who is controlling the dream now? – dark room, rocking chair from behind, needles clicking
S(50.4, 52.73, () => {
  const { sh, scene, fl } = livingRoom(); sh.hemi.intensity = .35; sh.sun.intensity = .3; const ch = rockingChair(scene, 0, -6, Math.PI); const m = mabel('grin'); m.g.position.set(0, 1.0, -6); m.g.rotation.y = Math.PI; scene.add(m.g); needles(m);
  return { ...sh, update(T) {
    resetPose(m); m.legL.rotation.x = -HALF; m.legR.rotation.x = -HALF; m.armL.rotation.x = -1 + Math.sin(T * 12) * .1; m.armR.rotation.x = -1 - Math.sin(T * 12) * .1; ch.rotation.x = Math.sin(T * 2) * .08; m.g.rotation.x = Math.sin(T * 2) * .08; fl.intensity = 60 + Math.sin(T * 17) * 15;
    const k = ease(seg(T, 50.4, 52.73)); look(sh.camera, lerp(3, 1.5, k), lerp(7, 6.5, k), lerp(8, 3, k), 0, 5, -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 50.42, 'WAIT...', '#ffffff', .13, true, .58).concat(P(T, 51.0, 'WHO CONTROLS THE DREAM?', '#c77dff', .13, true)), punch: T > 50.98 ? 51.0 : 50.42, vignette: .6 };
  } };
});
// 33 Grandma Mabel. – chair spins around: grandma grins, glasses flash
S(52.73, 53.9, () => {
  const { sh, scene, fl } = livingRoom(); sh.hemi.intensity = .6; const ch = rockingChair(scene, 0, -6, 0); const m = mabel('grin'); m.g.position.set(0, 1.0, -6); scene.add(m.g); needles(m);
  return { ...sh, update(T) {
    resetPose(m); m.legL.rotation.x = -HALF; m.legR.rotation.x = -HALF; m.armL.rotation.x = -1 + Math.sin(T * 12) * .1; m.armR.rotation.x = -1 - Math.sin(T * 12) * .1;
    const sp = easeOut(seg(T, 52.73, 53.05)); ch.rotation.y = Math.PI * (1 - sp); m.g.rotation.y = Math.PI * (1 - sp);
    const k = easeOut(seg(T, 52.73, 53.9)); look(sh.camera, 0, lerp(6, 5.8, k), lerp(4, 2.2, k) - 6 + 6, 0, 5.4, -6, shake(T, 53.05, .2, .3), T); sh.focus(0, 0, -6);
    return { popups: P(T, 52.75, 'GRANDMA MABEL!', '#ff5fa2', .13, true), punch: 53.05, vignette: .4 };
  } };
});
// 34 She stayed awake even longer, knitting all night – her house at night: lit window, clock says 4, endless scarf out of the window
S(53.9, 56.51, () => {
  const { sh, scene, wins } = nightTown({ seed: 9 }); wins.forEach(w => w.visible = false); const hs = new THREE.Group(); scene.add(hs); hs.position.set(0, 0, -6); box(hs, 12, 10, 8, 0xcdb4db, 0, 5, 0, .2); const rf = new THREE.Mesh(new THREE.ConeGeometry(9, 6, 4), M(0x8e44ad)); rf.rotation.y = Math.PI / 4; rf.position.y = 13; hs.add(rf);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.4), new THREE.MeshBasicMaterial({ color: 0xffe08a })); w.position.set(0, 6, 4.05); hs.add(w); const m = mabel('grin'); m.g.scale.setScalar(.7); m.g.position.set(0, 2.6, 3.3); hs.add(m.g); needles(m);
  const sc = []; for (let i = 0; i < 40; i++) { sc.push(box(scene, 1.2, .5, 1.2, [0xe94b3c, 0xffffff][Math.floor(i / 3) % 2], 0, 0, 0, .1)); }
  const ck = clockFace(scene, 1.4); ck.position.set(5, 9, -1.9);
  return { ...sh, update(T) {
    resetPose(m); m.armL.rotation.x = -1 + Math.sin(T * 14) * .15; m.armR.rotation.x = -1 - Math.sin(T * 14) * .15; ck.userData.set(1 + seg(T, 53.9, 56.5) * 3.2);
    sc.forEach((b, i) => { const s = i * .6; const L = (T - 53.9) * 8; b.visible = s < L; b.position.set(Math.sin(s * .5) * 1.2, Math.max(.3, 4 - s * .3), -2 + s * .9); });
    const k = ease(seg(T, 53.9, 56.51)); look(sh.camera, lerp(-10, 8, k), lerp(8, 7, k), lerp(20, 18, k), 0, 6, -2, 0, T); sh.focus(0, 0, -2);
    return { popups: P(T, 54.2, 'AWAKE EVEN LONGER!', '#ffd23a', .13, true, 1.13).concat(P(T, 55.33, 'KNITTING ALL NIGHT!', '#ff5fa2', .13, true)), punch: T > 55.31 ? 55.33 : 54.2 };
  } };
});
// 35 …everybody has to try on her new sweaters! – fashion line: everybody in matching itchy sweaters, Ezra grumpy, Mabel claps
S(56.51, 59.2, () => {
  const { sh, scene } = livingRoom(); const ppl = [fireman('tired'), COP(), ezra('angry', true), grandpa('tired', 2), pajama('tired', 3)]; ppl.forEach((c, i) => { c.g.position.set(-8 + i * 4, 0, -2); scene.add(c.g); sweater(c, [0xe94b3c, 0x2f7bd8, 0x3dd16b, 0xffd166, 0xff5fa2][i]); });
  const m = mabel('love'); m.g.position.set(10, 0, 3); m.g.rotation.y = -.7; scene.add(m.g);
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.x = -.6 + Math.sin(T * 9 + i) * .3; c.armR.rotation.x = -.6 - Math.sin(T * 9 + i) * .3; c.g.rotation.z = Math.sin(T * 6 + i) * .06; });
    idlePose(m, T); const cl = Math.abs(Math.sin(T * 10)); m.armL.rotation.x = -1.3; m.armR.rotation.x = -1.3; m.armL.rotation.z = .5 * cl; m.armR.rotation.z = -.5 * cl;
    const sw = T > 58.0; if (!sw) { const k = ease(seg(T, 56.51, 58.0)); look(sh.camera, lerp(-10, 0, k), 5.5, 15, lerp(-6, 0, k), 4.2, -2, 0, T); }
    else { const k = ease(seg(T, 58.0, 59.2)); look(sh.camera, lerp(4, 2, k), 5.6, lerp(9, 7, k), 0, 4.8, -2, 0, T); }
    sh.focus(0, 0, 0);
    return { popups: P(T, 57.33, 'EVERYBODY TRIES ON', '#ffffff', .13, true, 1.17).concat(P(T, 58.5, 'SWEATERS!', '#e94b3c', .13, true)), punch: T > 58.48 ? 58.5 : 56.53 };
  } };
});
// 36 Who would you want in charge, Ezra or Grandma? – split face-off: Ezra left, Mabel right, VS
S(59.2, 61.33, () => {
  const { sh, scene } = dreamSky({ seed: 36, sky: 0x8a5ad6 }); const e = ezra('determined', true); e.g.position.set(-2.6, 0, 0); e.g.rotation.y = .3; scene.add(e.g); const d = dodgeball(e.armR, .8, '#e94b3c'); d.position.set(0, -2.3, .5);
  const m = mabel('grin'); m.g.position.set(2.6, 0, 0); m.g.rotation.y = -.3; scene.add(m.g); const y = yarn(m.armL, .8, 0xff5fa2); y.position.set(0, -2.3, .5);
  return { ...sh, update(T) {
    idlePose(e, T); e.armR.rotation.x = -1.2; idlePose(m, T); m.armL.rotation.x = -1.2;
    const k = ease(seg(T, 59.2, 61.33)); look(sh.camera, 0, lerp(5, 5.4, k), lerp(18, 15.5, k), 0, 4.6, 0, shake(T, 60.23, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 59.22, 'WHO SHOULD BE IN CHARGE?', '#ffffff', .13, true, 1.0).concat(P(T, 60.23, 'EZRA OR GRANDMA?', '#ffd23a', .13, true)), punch: T > 60.21 ? 60.23 : 59.22 };
  } };
});
// 37 end – Grandma knits on the floating court while Ezra in a sweater bounces a yarn ball; end card
S(61.33, 65.2, () => {
  const { sh, scene } = dreamSky({ seed: 37 }); const ch = rockingChair(scene, 3, -2, -.4); const m = mabel('grin'); m.g.position.set(3, 1.0, -2); m.g.rotation.y = -.4; scene.add(m.g); needles(m);
  const e = ezra('tired', true); sweater(e, 0xe94b3c); e.g.position.set(-3, 0, 1); scene.add(e.g); const y = yarn(scene, .9, 0xffd166); const cf = confettiSystem(scene, 40, V(0, 10, -4));
  return { ...sh, update(T) {
    resetPose(m); m.legL.rotation.x = -HALF; m.legR.rotation.x = -HALF; m.armL.rotation.x = -1 + Math.sin(T * 12) * .1; m.armR.rotation.x = -1 - Math.sin(T * 12) * .1; ch.rotation.x = Math.sin(T * 2) * .08;
    idlePose(e, T); e.armR.rotation.x = -.8; y.position.set(-1.8, 1 + Math.abs(Math.sin(T * 4)) * 3, 2.5); y.rotation.x = T * 3; cf((T - 61.4) % 2.2);
    const k = ease(seg(T, 61.33, 65.2)); look(sh.camera, lerp(-6, 6, k), 7, 18, 0, 5, -1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 61.35, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, .8), endcard: T - 62.2, punch: 61.35 };
  } };
});
