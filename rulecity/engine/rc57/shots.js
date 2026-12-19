// =====================================================================
// RC57 – In a town where your shoes decide where you walk (baker's boots march into the lake, mayor's slippers walk him back to bed, grandpa's sneakers run a marathon; mailman Rico must deliver the mayor's secret letter before noon, his old shoes break, he buys the cheapest pair – dancing shoes; tap dance up the fire ladder and across the rooftops, jump onto the busiest road, ballet between the cars, spin around the bus, leap over a taxi, kick open the bank door, breakdance past the guards, alarm + police chase, moonwalk across the square, up the city hall stairs, knee slide into the mayor's office at 12:00 – twist: the letter is from the mayor's long-lost grandma, the greatest dancer the town ever had: "find my dancing shoes and I will come home"; the door bursts open, Grandma is back and wants her shoes). Timed to rc57/words.json (voice atempo 1.25)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, checkerTex, room } from '../kit.js';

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
const pk = (T, ...ts) => { let r = ts[0]; ts.forEach(t => { if (T > t) r = t; }); return r; };
const GOLD = () => M(0xffc531, { metalness: .6, roughness: .28, emissive: 0x5a3a00, emissiveIntensity: .3 });

// ---------- fx ----------
function sparkles(scene, n = 30, col = 0xfff36b) {
  const r = rng(4); const ps = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.2, 0), new THREE.MeshBasicMaterial({ color: i % 3 ? col : 0xff4f7b, transparent: true })); scene.add(m); ps.push({ m, a: r() * 7, r: .6 + r() * 1.8, sp: 1 + r() * 2, h: r() }); }
  return (T, x, y, z, k = 1, s = 1) => ps.forEach(p => { const a = p.a + T * p.sp; const u = (T * .7 + p.h) % 1; p.m.position.set(x + Math.cos(a) * p.r * s, y + u * 3 * s, z + Math.sin(a) * p.r * s); p.m.material.opacity = k * (1 - u); p.m.visible = k > .01; p.m.rotation.y = T * 4; p.m.scale.setScalar(s); });
}
function sparks(scene, n = 30, cols = [0xfff27a, 0xffffff, 0xffb02e]) { const r = rng(11); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.25, 0), new THREE.MeshBasicMaterial({ color: cols[i % 3], fog: false })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 14, (r() - .2) * 14, (r() - .5) * 14) }); } return (t, o, s = 1) => ps.forEach(p => { p.m.visible = t > 0 && t < .8; if (!p.m.visible) return; p.m.position.set(o.x + p.v.x * t * s, o.y + (p.v.y * t - 9 * t * t) * s, o.z + p.v.z * t * s); p.m.scale.setScalar(s * (1 - t)); }); }
function splashFX(scene, n = 34, col = 0x8fd8ff) { const r = rng(5); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 0), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .85 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 10, 6 + r() * 10, (r() - .5) * 10) }); } return (t, o, s = 1) => ps.forEach(p => { p.m.visible = t > 0 && t < 1.3; if (!p.m.visible) return; p.m.position.set(o.x + p.v.x * t * s, Math.max(o.y - 1, o.y + (p.v.y * t - 14 * t * t) * s), o.z + p.v.z * t * s); }); }
function rings(scene, n = 3, col = 0xffd23a) { const rs = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .12, 6, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true })); m.visible = false; scene.add(m); rs.push(m); } return (T, t0, o, face, s = 1) => rs.forEach((m, i) => { const u = (T - t0 - i * .12) / .6; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.copy(o); m.lookAt(face); m.scale.setScalar((.5 + u * 3) * s); m.material.opacity = 1 - u; }); }
function speedTrail(scene, n = 10, col = 0xff4f7b) { const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.3, 0), new THREE.MeshBasicMaterial({ color: [col, 0xffd23a, 0xffffff][i % 3], transparent: true })); scene.add(m); ps.push(m); } return (T, posFn) => ps.forEach((m, i) => { const a = i * .05; const p = posFn(T - a); m.position.set(p.x, p.y + .3, p.z); m.material.opacity = .8 * (1 - i / n); m.scale.setScalar(1 - i / n * .6); }); }

// ---------- characters ----------
const shoeGold = () => M(0xffd23a, { metalness: .6, roughness: .25, emissive: 0x7a5200, emissiveIntensity: .6 });
function rico(f = 'happy', dance = true) {
  const c = makeChar({ skin: SKINS.tan, shirt: 0x7fb8ff, sleeve: 0x7fb8ff, pants: 0x23314d, hair: 'cap', capColor: 0x1d3f8a, face: f, shoes: dance ? 0xe8203f : 0x6d4c41 });
  box(c.hips, .5, 1.4, 1.6, 0x8a5a35, 1.15, .8, .2, .1); const st = box(c.hips, .3, 2.7, .1, 0x6d4a2a, 0, 1.15, .54, .03); st.rotation.z = .62;
  box(c.torso, .5, .35, .1, 0xffffff, .45, .45, .52, .03);
  c.flaps = [];
  [c.legL, c.legR].forEach(l => { if (dance) { box(l, .55, .28, .14, shoeGold(), 0, -1.6, .6, .04); box(l, 1.02, .14, 1.1, 0xffffff, 0, -1.98, .04, .04); } else { const fl = new THREE.Group(); fl.position.set(0, -1.98, .58); l.add(fl); box(fl, .98, .14, .9, 0x3a2a1a, 0, 0, .4, .03); c.flaps.push(fl); box(l, .3, .3, .2, SKINS.tan, .25, -1.8, .62, .05); } });
  return c;
}
function baker(f = 'shock') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x8a8f99, hair: 'bald', face: f, mustache: true, shoes: 0x5a3825 }); const h = new THREE.Mesh(new THREE.CylinderGeometry(.8, .7, 1.4, 16), M(0xffffff)); h.position.y = 2.05; c.head.add(h); const p = new THREE.Mesh(new THREE.SphereGeometry(.95, 16, 10), M(0xffffff)); p.position.y = 2.8; p.scale.y = .6; c.head.add(p); [c.legL, c.legR].forEach(l => box(l, 1.2, 1.3, 1.25, 0x5a3825, 0, -1.45, .08, .12)); box(c.hips, 1.8, 1.6, .1, 0xf4ecd8, 0, .9, .54, .04); return c; }
function mayor(f = 'happy') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x23314d, sleeve: 0x23314d, tie: 0xffd23a, pants: 0x23314d, hair: 'tophat', mustache: true, face: f, shoes: 0xff8fab }); const sash = box(c.torso, .4, 2.4, .1, 0xd6332f, 0, 0, .54, .04); sash.rotation.z = -.6; c.slip = [c.legL, c.legR].map(l => box(l, 1.25, .5, 1.4, 0xffb6d5, 0, -1.8, .15, .24)); return c; }
function mayorPj(f = 'sleep') { const c = makeChar({ skin: SKINS.light, shirt: 0x8fd0ff, sleeve: 0x8fd0ff, pants: 0x8fd0ff, hair: 'nightcap', mustache: true, face: f, shoes: 0xff8fab }); [c.legL, c.legR].forEach(l => box(l, 1.25, .5, 1.4, 0xffb6d5, 0, -1.8, .15, .24)); [0, 1, 2].forEach(i => box(c.torso, .2, .2, .1, 0xffffff, 0, .5 - i * .45, .52, .03)); return c; }
function grandpa(f = 'determined') { const c = makeChar({ skin: SKINS.pale, shirt: 0xff7f50, sleeve: SKINS.pale, pants: 0x3b5bdb, hair: 'bald', mustache: true, face: f, shoes: 0x3dd16b }); box(c.head, 1.36, .25, 1.36, 0xe94b3c, 0, 1.15, 0, .05); box(c.head, 1.0, .25, .3, 0xdddddd, 0, 1.05, -.6, .05); const n = sign('101', 1.2, .8, '#ffffff', '#111111', { border: '#e94b3c' }); n.position.set(0, .2, .55); c.torso.add(n); return c; }
function granny(f = 'grin', young = false) {
  const c = makeChar({ skin: SKINS.pale, shirt: 0xd6332f, sleeve: 0xd6332f, dress: 0xd6332f, pants: SKINS.pale, hair: young ? 'long' : 'bun', hairColor: young ? 0x3a2210 : 0xe0e0e0, face: f, shoes: young ? 0xe8203f : SKINS.pale });
  for (let i = 0; i < 7; i++) box(c.torso, .18, .18, .18, 0xffffff, -.55 + i * .18, .75 - Math.sin(i / 6 * Math.PI) * .35, .52, .08);
  const fl = box(c.head, .45, .45, .45, 0xff2d55, .55, 1.45, .3, .2); fl.rotation.z = .5;
  if (young) [c.legL, c.legR].forEach(l => box(l, .55, .28, .14, shoeGold(), 0, -1.6, .6, .04));
  return c;
}
function guard(f = 'angry') { return makeChar({ skin: SKINS.brown, shirt: 0x2b2b2b, sleeve: 0x2b2b2b, pants: 0x1b1b1b, hair: 'cap', capColor: 0x111111, badge: true, face: f, shoes: 0x111111 }); }
function cop(i = 0, f = 'angry') { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: 0x2850b8, sleeve: 0x2850b8, pants: 0x1b2440, hair: 'cap', capColor: 0x1b2a6b, badge: true, face: f, mustache: i % 2 === 0 }); }
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], sleeve: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }

// ---------- poses ----------
function tapPose(c, T, k = 1) { resetPose(c); const a = Math.sin(T * 16); c.legL.rotation.x = -Math.max(0, a) * .9 * k; c.legR.rotation.x = -Math.max(0, -a) * .9 * k; c.hips.position.y = 2 + Math.abs(a) * .25 * k; c.armL.rotation.z = -1.1 + a * .3 * k; c.armR.rotation.z = 1.1 + a * .3 * k; c.hips.rotation.y = Math.sin(T * 5) * .25 * k; c.head.rotation.z = Math.sin(T * 8) * .1 * k; }
function balletPose(c, T) { resetPose(c); c.legR.rotation.x = 1.35; c.legL.rotation.x = -.05; c.hips.rotation.x = .25; c.armL.rotation.z = -2.75 + Math.sin(T * 3) * .1; c.armR.rotation.z = 2.75 - Math.sin(T * 3) * .1; c.head.rotation.x = -.2; }
function pirouette(c, T) { resetPose(c); c.legR.rotation.x = -1.1; c.legR.rotation.z = .5; c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; c.hips.position.y = 2.25; }
function leapPose(c) { resetPose(c); c.legL.rotation.x = -1.45; c.legR.rotation.x = 1.35; c.armL.rotation.z = -1.7; c.armR.rotation.z = 1.7; c.armL.rotation.x = -.4; c.head.rotation.x = -.2; }
function marchPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 9); c.legL.rotation.x = -Math.max(0, s) * 1.4 * k; c.legR.rotation.x = -Math.max(0, -s) * 1.4 * k; c.armL.rotation.x = s * 1.1 * k; c.armR.rotation.x = -s * 1.1 * k; c.hips.position.y = 2 + Math.abs(s) * .15; }
function sleepwalk(c, T) { runPose(c, T * 6, .25); c.armL.rotation.x = c.armR.rotation.x = -1.5; c.armL.rotation.z = c.armR.rotation.z = 0; c.head.rotation.x = .15; }
function climbPose(c, T) { resetPose(c); const s = Math.sin(T * 14); c.armL.rotation.x = -2.6 + s * .5; c.armR.rotation.x = -2.6 - s * .5; c.legL.rotation.x = -.6 + s * .6; c.legR.rotation.x = -.6 - s * .6; }
function headspin(c, T) { resetPose(c); c.g.rotation.x = Math.PI; c.legL.rotation.z = -.9; c.legR.rotation.z = .9; c.armL.rotation.z = -.4; c.armR.rotation.z = .4; c.armL.rotation.x = c.armR.rotation.x = Math.PI * .95; c.legL.rotation.x = Math.sin(T * 10) * .3; c.legR.rotation.x = -Math.sin(T * 10) * .3; }
function moonPose(c, T) { resetPose(c); const s = Math.sin(T * 7); c.legL.rotation.x = s > 0 ? -.35 * s : 0; c.legR.rotation.x = s < 0 ? .35 * s : 0; c.hips.rotation.x = .12; c.armL.rotation.x = -.3 + s * .3; c.armR.rotation.x = -.3 - s * .3; c.head.rotation.y = Math.sin(T * 3.5) * .2; }
function slidePose(c, T) { resetPose(c); c.hips.position.y = 1.05; c.legL.rotation.x = c.legR.rotation.x = 1.45; c.hips.rotation.x = -.35; c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; }
function shockPose(c, T) { idlePose(c, T, .3); c.armL.rotation.z = -2.3; c.armR.rotation.z = 2.3; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55 + Math.sin(T * 10) * .08; }
function readPose(c, T) { idlePose(c, T, .2); c.armL.rotation.x = c.armR.rotation.x = -1.3; c.armL.rotation.z = .35; c.armR.rotation.z = -.35; c.head.rotation.x = .25; }
function fallPose(c, T) { resetPose(c); c.armL.rotation.z = -2.6 + Math.sin(T * 20) * .4; c.armR.rotation.z = 2.6 - Math.sin(T * 20) * .4; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }
function divaPose(c, T) { idlePose(c, T, .2); c.armL.rotation.z = -.9; c.armL.rotation.x = -.3; c.armR.rotation.x = -1.55; c.armR.rotation.z = .25; c.legR.rotation.x = -.35; c.legR.rotation.z = .25; c.hips.rotation.z = Math.sin(T * 4) * .05; }
function swingDance(c, T, ph = 0) { resetPose(c); const s = Math.sin(T * 9 + ph); c.hips.position.y = 2 + Math.abs(s) * .4; c.legL.rotation.x = -Math.max(0, s) * 1.1; c.legR.rotation.x = -Math.max(0, -s) * 1.1; c.armL.rotation.z = -2.2 + s * .5; c.armR.rotation.z = 1.2 - s * .5; c.hips.rotation.y = s * .3; }

// ---------- props ----------
function letter(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const t = canvasTex(256, 170, (c, w, h) => { c.fillStyle = '#d6332f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a1a1a'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h * .6); c.lineTo(w, 0); c.stroke(); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(w / 2, h * .6, 22, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.font = `700 30px ${FONT}`; c.textAlign = 'center'; c.fillText('TOP SECRET', w / 2, h * .92); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(3, 2, .08), [M(0xb52525), M(0xb52525), M(0xb52525), M(0xb52525), new THREE.MeshStandardMaterial({ map: t, emissive: 0x330000, emissiveIntensity: .4 }), M(0xb52525)]); m.castShadow = true; g.add(m); return g; }
function paper(parent, lines, w = 6, h = 7.5) { const t = canvasTex(400, 500, (c, W, H) => { c.fillStyle = '#fbf3dc'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(140,100,60,.25)'; c.lineWidth = 2; for (let y = 90; y < H; y += 46) { c.beginPath(); c.moveTo(20, y); c.lineTo(W - 20, y); c.stroke(); } c.fillStyle = '#2a1d6a'; c.textAlign = 'center'; lines.forEach((l, i) => { c.font = `700 ${l.s ?? 40}px ${FONT}`; c.fillText(l.t, W / 2, 80 + i * 70); }); c.fillStyle = '#ff2d55'; c.beginPath(); const x = W - 70, y = H - 60, s = 22; c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.6, y - s * .2, x - s * .7, y - s * 1.3, x, y - s * .45); c.bezierCurveTo(x + s * .7, y - s * 1.3, x + s * 1.6, y - s * .2, x, y + s * .9); c.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 })); parent.add(m); return m; }
function photo(parent) { const t = canvasTex(256, 320, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 200); gr.addColorStop(0, '#f3dca8'); gr.addColorStop(1, '#8a6a3a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#5a3a1a'; c.fillRect(0, h * .82, w, h * .18);
    c.fillStyle = '#b52525'; c.beginPath(); c.moveTo(w * .38, h * .38); c.lineTo(w * .62, h * .38); c.lineTo(w * .74, h * .7); c.lineTo(w * .26, h * .7); c.fill(); c.fillStyle = '#f3d2b0'; c.fillRect(w * .42, h * .18, w * .16, h * .16); c.fillStyle = '#3a2210'; c.fillRect(w * .4, h * .15, w * .2, h * .06); c.fillStyle = '#f3d2b0'; c.save(); c.translate(w * .62, h * .4); c.rotate(-.9); c.fillRect(0, 0, w * .2, 12); c.restore(); c.fillRect(w * .26, h * .4, 12, w * .18); c.fillRect(w * .42, h * .7, 12, h * .12); c.save(); c.translate(w * .55, h * .7); c.rotate(-.6); c.fillRect(0, 0, 12, h * .14); c.restore(); c.fillStyle = '#e8203f'; c.fillRect(w * .4, h * .81, 20, 10); c.fillRect(w * .66, h * .78, 20, 10);
    c.fillStyle = '#3a2a1a'; c.font = `700 30px ${FONT}`; c.textAlign = 'center'; c.fillText('1975', w / 2, h * .95); });
  const g = new THREE.Group(); parent.add(g); box(g, 4.4, 5.4, .3, GOLD(), 0, 0, 0, .1); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.8), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 })); m.position.z = .17; g.add(m); return g; }
function bed(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, 4.6, 1.6, 7.4, 0x8a5a35, 0, .8, 0, .15); box(g, 4.3, .8, 7, 0xffffff, 0, 2.0, 0, .2); box(g, 4.6, 3.6, .5, 0x8a5a35, 0, 1.8, -3.7, .15); box(g, 3, .7, 1.4, 0xf4ecd8, 0, 2.7, -2.7, .3); const bl = box(g, 4.4, .4, 4.6, 0x4f7fd9, 0, 2.45, 1.1, .15); g.userData = { bl, top: 2.4 }; return g; }
function lake(scene, x, z, r = 30) { const w = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ color: 0x2f8fd8, roughness: .15, metalness: .1 })); w.rotation.x = -HALF; w.position.set(x, .08, z); w.receiveShadow = true; scene.add(w); const rr = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(1, 1.5, 40), new THREE.MeshBasicMaterial({ color: 0xd8f4ff, transparent: true, side: THREE.DoubleSide })); m.rotation.x = -HALF; m.position.set(x, .12, z); scene.add(m); rr.push(m); } return (T, k = 1, cx = x, cz = z) => rr.forEach((m, i) => { const u = ((T * .7 + i / 4) % 1); m.position.set(cx, .12, cz); m.scale.setScalar(1 + u * 10 * k); m.material.opacity = (1 - u) * k; m.visible = k > 0; }); }
function ladder(parent, x, z, h) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); [-1, 1].forEach(s => box(g, .3, h, .3, 0x9aa0a8, s * 1.1, h / 2, 0, .05)); for (let y = 1; y < h; y += 1.2) box(g, 2.4, .18, .18, 0x9aa0a8, 0, y, 0, .03); return g; }
function taxi(parent) { const c = vehicle(parent, 0xffc531, 9); const s = sign('TAXI', 2.4, .9, '#111111', '#ffd23a'); s.position.set(-.4, 5.25, 0); s.rotation.y = HALF; c.add(s); const s2 = s.clone(); s2.rotation.y = -HALF; c.add(s2); for (let i = 0; i < 9; i++) box(c, .6, .3, 3.62, i % 2 ? 0x111111 : 0xffffff, -4 + i * .6, 2.3, 0, .02); return c; }
function policeCar(scene) { const c = vehicle(scene, 0xffffff, 9); box(c, 9.1, .8, 3.7, 0x2850b8, 0, 1.6, 0, .1); const l1 = box(c, .8, .5, 1.2, 0xff2020, -.4, 4.4, -.7, .1), l2 = box(c, .8, .5, 1.2, 0x2050ff, -.4, 4.4, .7, .1); c.userData.lights = [l1, l2]; return c; }
function sirenBlink(c, T) { const k = Math.sin(T * 18) > 0; c.userData.lights[0].material = M(k ? 0xff4040 : 0x661010, { emissive: k ? 0xff0000 : 0, emissiveIntensity: k ? 1.5 : 0 }); c.userData.lights[1].material = M(!k ? 0x4060ff : 0x101a66, { emissive: !k ? 0x2040ff : 0, emissiveIntensity: !k ? 1.5 : 0 }); }
function clockFace(parent, r = 3) { const g = new THREE.Group(); parent.add(g); const t = canvasTex(256, 256, (c) => { c.fillStyle = '#d4a030'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.fillStyle = '#2b2b2b'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillRect(128 + Math.sin(a) * 90 - 5, 128 - Math.cos(a) * 90 - 10, 10, 20); } });
  const f = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: t, roughness: .5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .2 })); g.add(f);
  const hh = new THREE.Group(); hh.position.z = .1; g.add(hh); box(hh, .1 * r, .53 * r, .1, 0x111111, 0, .23 * r, 0, .04); const mh = new THREE.Group(); mh.position.z = .15; g.add(mh); box(mh, .07 * r, .8 * r, .1, 0xd6332f, 0, .37 * r, 0, .03);
  g.userData.set = (h, min) => { mh.rotation.z = -min / 60 * Math.PI * 2; hh.rotation.z = -((h % 12) + min / 60) / 12 * Math.PI * 2; }; return g; }
function stall(scene, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, 12, 3.4, 4, 0x8a5a35, 0, 1.7, 0, .1); [-5.6, 5.6].forEach(px => box(g, .4, 9, .4, 0x6d4a2f, px, 4.5, 1.8, .05)); const aw = box(g, 12.6, .5, 5, 0xe94b3c, 0, 9.2, .8, .1); for (let i = 0; i < 6; i++) box(g, 1.05, .52, 5.05, 0xffffff, -5.25 + i * 2.1, 9.2, .8, .03);
  const sg = sign('SHOES $1', 8, 2, '#ffd23a', '#d6332f', { border: '#d6332f' }); sg.position.set(0, 10.8, 1.2); g.add(sg);
  const sh = []; for (let i = 0; i < 6; i++) { const col = [0x6d4c41, 0x2b2b2b, 0x3dd16b, 0x4f7fd9, 0xffffff, 0x9b6bd6][i]; [-.3, .3].forEach(o => box(g, .9, .5, 1.2, col, -4.6 + i * 1.6 + o * 1.4, 3.65, .6, .15)); }
  const red = new THREE.Group(); red.position.set(.2, 3.7, 1.2); g.add(red); [-.6, .6].forEach(o => { box(red, 1.0, .55, 1.4, M(0xe8203f, { emissive: 0x660000, emissiveIntensity: .5 }), o, 0, 0, .15); box(red, .5, .26, .12, shoeGold(), o, .05, .72, .04); });
  return { g, red }; }

// ---------- sets ----------
function town(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 420], shadowSize: o.ss ?? 40 }); const { scene } = sh; ground(scene, 0x6fc25a, 1200);
  patch(scene, 0, o.roadZ ?? 0, 1200, 12, 0x5a5f6a, .03); for (let i = -60; i < 60; i++) patch(scene, i * 7, o.roadZ ?? 0, 3, .35, 0xffffff, .04); patch(scene, 0, (o.roadZ ?? 0) - 8, 1200, 4, 0xd8d8d8, .035); patch(scene, 0, (o.roadZ ?? 0) + 8, 1200, 4, 0xd8d8d8, .035);
  const r = rng(o.seed ?? 3); for (let i = -8; i <= 8; i++) building(scene, i * 17, o.farZ ?? -24, 13, 9 + r() * 14, 12, COLS[(i + 16) % 8]);
  if (o.trees !== false) for (let i = -6; i <= 6; i++) tree(scene, i * 17 + 8, -14, 0x4fae4a, 1);
  if (o.front) for (let i = -8; i <= 8; i++) building(scene, i * 17 + 6, o.front, 13, 9 + r() * 10, 12, COLS[(i + 19) % 8]);
  return { sh, scene };
}
// rooftops: row of flat roofs along x at z 0 (top y = RT), city below, road at z 22
const RT = 18.8;
function roofs(o = {}) {
  const sh = makeShell({ sky: 0x8fd0f7, fog: [160, 520], shadowSize: o.ss ?? 40, sun: 2.6 }); const { scene } = sh; ground(scene, 0x8f98a3, 1400); patch(scene, 0, 22, 1400, 14, 0x5a5f6a, .03); for (let i = -80; i < 80; i++) patch(scene, i * 7, 22, 3, .35, 0xffffff, .04);
  for (let i = -6; i <= 6; i++) { building(scene, i * 14, 0, 12, 18, 12, COLS[(i + 12) % 8]); box(scene, 1.4, 2, 1.4, 0x9aa0a8, i * 14 + 3, RT + 1, -3, .1); box(scene, 2.6, 1.6, 2, 0x6d4a2f, i * 14 - 3, RT + .8, -4, .1); }
  const r = rng(o.seed ?? 6); for (let i = -10; i <= 10; i++) building(scene, i * 17, -45, 15, 28 + r() * 30, 14, COLS[(i + 21) % 8]);
  for (let i = -10; i <= 10; i++) building(scene, i * 17 + 8, 58, 15, 12 + r() * 10, 14, COLS[(i + 25) % 8]);
  const cars = o.cars ? [...Array(8)].map((_, i) => { const v = i % 3 === 0 ? vehicle(scene, 0xf2c230, 14, true) : vehicle(scene, COLS[i % 8], 9); const lane = i % 2 ? 18.5 : 25.5; v.rotation.y = i % 2 ? 0 : Math.PI; return { v, lane, sp: (i % 2 ? 1 : -1) * (14 + (i * 7) % 9), off: i * 31 }; }) : [];
  const traffic = (T) => cars.forEach(c => { const x = ((c.off + T * c.sp) % 260 + 260) % 260 - 130; c.v.position.set(x, 0, c.lane); });
  return { sh, scene, traffic };
}
// busy road along x (z 0, 16 wide), lanes z -4 (to +x) and +4 (to -x)
function road(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [150, 520], shadowSize: o.ss ?? 50 }); const { scene } = sh; ground(scene, 0x8f98a3, 1400); patch(scene, 0, 0, 1400, 16, 0x5a5f6a, .03); for (let i = -80; i < 80; i++) patch(scene, i * 7, 0, 3, .4, 0xffffff, .04);
  patch(scene, 0, -11, 1400, 6, 0xd8d8d8, .035); patch(scene, 0, 11, 1400, 6, 0xd8d8d8, .035);
  const r = rng(o.seed ?? 8); for (let i = -14; i <= 14; i++) { building(scene, i * 17, -26, 15, 22 + r() * 34, 14, COLS[(i + 28) % 8]); if (o.front !== false) building(scene, i * 17 + 8, 62, 15, 20 + r() * 30, 14, COLS[(i + 31) % 8]); }
  for (let i = -8; i <= 8; i++) lamp(scene, i * 16, -9.5);
  return { sh, scene };
}
function mkTraffic(scene, n = 8, skip = []) {
  const cars = []; for (let i = 0; i < n; i++) { if (skip.includes(i)) continue; const v = i === 3 ? taxi(scene) : vehicle(scene, [0xe8503f, 0x4f7fd9, 0x3fae6a, 0xffc531, 0x9b6bd6, 0xffffff, 0xff7f50, 0x2fa3a8][i % 8], 9); const lane = i % 2 ? -4 : 4; v.rotation.y = i % 2 ? 0 : Math.PI; cars.push({ v, lane, sp: (i % 2 ? 1 : -1) * (16 + (i * 5) % 8), off: i * 37 }); }
  return (T, gapX = null) => cars.forEach(c => { let x = ((c.off + T * c.sp) % 300 + 300) % 300 - 150; if (gapX !== null && Math.abs(x - gapX) < 7) x += Math.sign(x - gapX || 1) * 14; c.v.position.set(x, 0, c.lane); });
}
function bank(scene, x = 0, z = -6, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); const gm = GOLD();
  box(g, 22, 1, 12, 0xe8dcc0, 0, .5, 0, .1); box(g, 20, 12, 10, 0xf3ead2, 0, 7, -1, .1);
  for (let i = 0; i < 6; i++) { if (i === 2 || i === 3) continue; const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 11, 14), M(0xffffff)); c.position.set(-8.5 + i * 3.4, 6.5, 4.6); c.castShadow = true; g.add(c); }
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0, 13, 4, 4, 1), gm); roof.rotation.y = Math.PI / 4; roof.scale.z = .55; roof.position.set(0, 15, 1); roof.castShadow = true; g.add(roof);
  box(g, 22, 1.2, 11, gm, 0, 13, 0, .1);
  const sg = sign('CITY BANK', 12, 2.2, '#1d1f26', '#ffd23a', { border: '#ffd23a' }); sg.position.set(0, 13.1, 5.6); g.add(sg);
  box(g, 5, 7.2, .3, 0x2b1a10, 0, 4.6, 4.0, .05);
  const dp = new THREE.Group(); dp.position.set(0, 1, 4.25); g.add(dp); const door = box(dp, 4.4, 6.6, .35, 0x6d3b1f, 0, 3.3, 0, .1); box(dp, .5, .5, .2, gm, 1.4, 3.2, .25, .1);
  const alarms = [-9.6, 9.6].map(ax => { const a = new THREE.Mesh(new THREE.SphereGeometry(.8, 14, 10), new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: 0 })); a.position.set(ax, 12, 4.8); g.add(a); const l = new THREE.PointLight(0xff2020, 0, 40); l.position.set(ax, 12, 7); g.add(l); return { a, l }; });
  return { g, door: dp, alarm(k) { alarms.forEach(o => { o.a.material.emissiveIntensity = k * 3; o.l.intensity = k * 200; }); } };
}
function lobby(o = {}) {
  const sh = makeShell({ sky: 0x2a2a2a, fog: null, shadowSize: 30, sun: 1.4, hemi: 1.3 }); const { scene } = sh;
  room(scene, 50, 40, 20, 0xf3ead2, new THREE.MeshStandardMaterial({ map: (() => { const t = checkerTex('#f4f0e6', '#c9b48a', 8); t.repeat.set(5, 4); return t; })(), roughness: .3 }));
  const vd = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, .8, 32), GOLD()); vd.rotation.x = HALF; vd.position.set(0, 7.5, -19.5); scene.add(vd); const wh = new THREE.Mesh(new THREE.TorusGeometry(2, .3, 8, 24), M(0x5a3a00)); wh.position.set(0, 7.5, -19); scene.add(wh);
  [-14, 14].forEach(x => { const c = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 20, 16), M(0xffffff)); c.position.set(x, 10, -10); c.castShadow = true; scene.add(c); });
  box(scene, 14, 3.6, 3, 0x6d3b1f, -16, 1.8, -15, .1); box(scene, 14, 3.6, 3, 0x6d3b1f, 16, 1.8, -15, .1);
  const sg = sign('CITY BANK', 14, 2.4, '#1d1f26', '#ffd23a', { border: '#ffd23a' }); sg.position.set(0, 16.5, -19.7); scene.add(sg);
  const pl = new THREE.PointLight(0xfff0d0, 260, 60); pl.position.set(0, 15, 4); scene.add(pl);
  const red = new THREE.PointLight(0xff2020, 0, 70); red.position.set(0, 16, 0); scene.add(red);
  return { sh, scene, red };
}
function plaza(o = {}) {
  const { sh, scene } = town({ seed: o.seed ?? 12, roadZ: 30, farZ: -40, trees: false });
  const pv = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9b48a'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }); pv.wrapS = pv.wrapT = THREE.RepeatWrapping; pv.repeat.set(10, 10);
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.MeshStandardMaterial({ map: pv, roughness: .7 })); sq.rotation.x = -HALF; sq.position.set(0, .05, -6); sq.receiveShadow = true; scene.add(sq);
  const f = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.5, 1.6, 28), M(0xd8d8d8)); f.position.set(-16, .8, -16); f.castShadow = true; scene.add(f); const w = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, .2, 28), M(0x4fc3ff, { roughness: .1 })); w.position.set(-16, 1.55, -16); scene.add(w); const col = new THREE.Mesh(new THREE.CylinderGeometry(.6, .8, 5, 12), M(0xd8d8d8)); col.position.set(-16, 3, -16); scene.add(col);
  for (let i = 0; i < 6; i++) tree(scene, -40 + i * 16, -28, 0x4fae4a, 1.1);
  return { sh, scene };
}
function cityHall(parent, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); box(g, 24, 12, 14, 0xf2ece0, 0, 6, 0, .1); for (let i = 0; i < 6; i++) box(g, 1.2, 10, 1.2, 0xffffff, -10 + i * 4, 5, 7.4, .1); box(g, 26, 1.6, 15, 0xd8cdb8, 0, 12.8, 0, .1); const d = new THREE.Mesh(new THREE.SphereGeometry(5, 20, 12, 0, Math.PI * 2, 0, HALF), M(0x8ecae6)); d.position.y = 13.6; d.castShadow = true; g.add(d); const sg = sign('CITY HALL', 12, 2, '#23314d', '#ffd23a'); sg.position.set(0, 12.8, 7.7); g.add(sg); box(g, 4, 7, .3, 0x6d3b1f, 0, 3.5, 7.1, .05); return g; }
function hallSet() {
  const { sh, scene } = town({ seed: 21, roadZ: 26, farZ: -60, trees: false });
  box(scene, 34, 4, 20, 0xd8cdb8, 0, 2, -21, .1); const ch = cityHall(scene, 0, -22); ch.position.y = 4;
  for (let i = 0; i < 8; i++) box(scene, 14, (i + 1) * .5, .9, 0xe8e2d4, 0, (i + 1) * .25, -3.6 - i * .9, .03);
  return { sh, scene };
}
function office() {
  const sh = makeShell({ sky: 0x2a2a2a, fog: null, shadowSize: 30, sun: 1.3, hemi: 1.35 }); const { scene } = sh;
  const ft = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#b98a5a' : '#a8784a'; g.fillRect(0, i * 32, w, 32); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(5, 5);
  room(scene, 40, 32, 16, 0x2f5a8a, new THREE.MeshStandardMaterial({ map: ft, roughness: .4 }));
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), M(0xb5212f)); rug.rotation.x = -HALF; rug.position.set(0, .04, -4); scene.add(rug);
  const desk = new THREE.Group(); desk.position.set(0, 0, -9); scene.add(desk); box(desk, 12, .6, 5, 0x6d3b1f, 0, 2.3, 0, .1); box(desk, 12, 2.1, .4, 0x5a2f18, 0, 1.1, 2.3, .05); box(desk, .5, .9, .5, GOLD(), -4.5, 3.0, -.5, .1);
  const ck = clockFace(scene, 2.4); ck.position.set(0, 12, -15.85);
  const fl = sign('MAYOR', 5, 1.2, '#23314d', '#ffd23a'); fl.position.set(0, 1.2, -6.35); scene.add(fl);
  [-12, 12].forEach(x => { box(scene, .6, 10, .6, 0xd4a030, x, 5, -15.6, .1); const f = new THREE.Mesh(new THREE.PlaneGeometry(4, 7), M(0xffffff, { emissive: 0xbfe9ff, emissiveIntensity: .9 })); f.position.set(x - 3, 8, -15.9); scene.add(f); });
  // door on the left wall (x = -20), hinge side towards -z
  box(scene, .4, 10.4, 6.4, 0x5a2f18, -19.9, 5.2, 4, .05); const door = new THREE.Group(); door.position.set(-19.6, 0, 1); scene.add(door); box(door, .35, 9.6, 5.8, 0x8a5a35, 0, 4.8, 2.9, .1); box(door, .3, .5, .5, GOLD(), .3, 4.8, 5.2, .1);
  const light = new THREE.PointLight(0xffe8c0, 220, 60); light.position.set(0, 13, 4); scene.add(light);
  const doorLight = new THREE.PointLight(0xfff3c0, 0, 40); doorLight.position.set(-17, 6, 4); scene.add(doorLight);
  return { sh, scene, ck, door, doorLight };
}
function stageSet() {
  const sh = makeShell({ sky: 0x1a0d08, fog: [60, 160], shadowSize: 30, sun: .5, hemi: .7 }); const { scene } = sh; sh.hemi.color.setHex(0xffd9a0); scene.fog.color.setHex(0x1a0d08);
  ground(scene, 0x3a2210, 400); box(scene, 34, 2.2, 14, 0x8a5a35, 0, 1.1, -6, .1);
  const cm = M(0xb5212f, { roughness: .9 }); for (let i = 0; i < 12; i++) box(scene, 3, 22, 1, cm, -16.5 + i * 3, 11, -13 + (i % 2) * .4, .4);
  [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) box(scene, 3, 22, 1, cm, s * (15 - i * 2.4), 11, -2 + i * .3, .4); });
  const sg = sign('GRAND THEATER 1975', 16, 2.4, '#2b1a10', '#ffd23a', { border: '#ffd23a' }); sg.position.set(0, 19, -12.2); scene.add(sg);
  const spot = new THREE.SpotLight(0xfff0c8, 1200, 80, .32, .45); spot.position.set(0, 26, 10); spot.target.position.set(0, 2, -6); spot.castShadow = true; scene.add(spot); scene.add(spot.target);
  const crowd = []; for (let i = 0; i < 18; i++) { const c = townie('happy', i); c.g.position.set(-17 + (i % 9) * 4.2, 0, 6 + Math.floor(i / 9) * 3); c.g.rotation.y = Math.PI; scene.add(c.g); crowd.push(c); }
  return { sh, scene, crowd };
}
function clockTower(scene, x, z) { box(scene, 9, 34, 9, 0xb07a45, x, 17, z, .1); box(scene, 10, 1, 10, 0xe8dcc0, x, 34.5, z, .1); const r = new THREE.Mesh(new THREE.ConeGeometry(7.5, 8, 4), M(0x3f6fa8)); r.position.set(x, 39, z); r.rotation.y = Math.PI / 4; r.castShadow = true; scene.add(r); const ck = clockFace(scene, 3.6); ck.position.set(x, 28, z + 4.56); return ck; }

// ======================= SHOTS =======================
export const TOTAL = 68.7;

// 1 HOOK – flash-forward: Rico tap dancing on the edge of a rooftop, golden sparks
S(0, 1.60, () => {
  const { sh, scene } = roofs({ cars: true }); const r = rico('grin'); r.g.position.set(0, RT, 4); scene.add(r.g); const sp = sparkles(scene, 30); const fx = sparks(scene);
  return { ...sh, update(T) {
    tapPose(r, T, 1.2); sp(T, 0, RT, 4.6, 1, 1.2); fx((T * 2.67) % 1, V(0, RT + .3, 4.8), .5);
    const a = lerp(-.7, .35, ease(T / 1.6)); look(sh.camera, Math.sin(a) * 13, RT + 3.4, 4 + Math.cos(a) * 13, 0, RT + 3, 4, shake(T, 0, .35, .5) + .03, T); sh.focus(0, RT, 0);
    return { popups: P(T, .05, 'TAP DANCING?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .4 };
  } };
});
// 2 …on a rooftop – crane up to show how high he is
S(1.60, 2.43, () => {
  const { sh, scene, traffic } = roofs({ cars: true }); const r = rico('grin'); r.g.position.set(0, RT, 4); scene.add(r.g);
  return { ...sh, update(T) { tapPose(r, T); traffic(T); const u = ease(seg(T, 1.6, 2.43));
    look(sh.camera, lerp(14, 22, u), lerp(8, 4, u), lerp(34, 40, u), 0, lerp(16, 15, u), 3, 0, T); sh.focus(0, RT, 0);
    return { popups: P(T, 1.66, 'ON A ROOF!', '#ffffff', .13, true), punch: 1.66 }; } };
});
// 3 …wait till you see whose shoes he is wearing – low close-up of the glowing red shoes
S(2.43, 4.42, () => {
  const { sh, scene } = roofs(); const r = rico('grin'); r.g.position.set(0, RT, 4); scene.add(r.g); const sp = sparkles(scene, 26); const fx = sparks(scene, 20);
  return { ...sh, update(T) { tapPose(r, T, .9); r.g.rotation.y = .3; sp(T, 0, RT - .2, 4.4, 1, .8); fx((T * 2.67) % 1, V(.5, RT + .2, 4.8), .35); const u = ease(seg(T, 2.43, 4.42));
    look(sh.camera, lerp(5, 2.5, u), RT + 1.4, lerp(11, 8.6, u), 0, RT + 1.1, 4.2, shake(T, 3.3, .15, .3), T); sh.focus(0, RT, 0);
    return { popups: P(T, 2.6, 'WAIT...', '#ffffff', .13, true, .9).concat(P(T, 3.3, 'WHOSE SHOES?!', '#ff4f7b', .13, true)), punch: pk(T, 2.6, 3.3), vignette: .35 }; } };
});
// 4 In a town where… – aerial
S(4.42, 5.40, () => {
  const { sh, scene } = town({ seed: 4, ss: 90 });
  return { ...sh, update(T) { const u = ease(seg(T, 4.42, 5.4)); look(sh.camera, lerp(-50, -28, u), lerp(60, 46, u), lerp(80, 62, u), 0, 6, -10, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 4.45, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 4.45 }; } };
});
// 5 …your shoes decide where you walk – townies are pulled around by glowing shoes
S(5.40, 6.72, () => {
  const { sh, scene } = town({ seed: 5 }); const cs = [0, 1, 2, 3].map(i => { const c = townie(i % 2 ? 'shock' : 'grin', i + 2); scene.add(c.g); return c; }); const sp = sparkles(scene, 30, 0x7dff6a);
  return { ...sh, update(T) { const t = T - 5.4;
    cs[0].g.position.set(-9 + t * 4, 0, 8); cs[0].g.rotation.y = HALF; runPose(cs[0], T * 12);
    cs[1].g.position.set(-3, Math.abs(Math.sin(T * 7)) * 2.5, 6 - t * 2); cs[1].g.rotation.y = Math.PI; shockPose(cs[1], T);
    cs[2].g.position.set(3 - t * 3, 0, 9); cs[2].g.rotation.y = 0; marchPose(cs[2], T); cs[2].g.rotation.z = Math.sin(T * 6) * .15;
    cs[3].g.position.set(9, 0, 7); cs[3].g.rotation.y = T * 9; tapPose(cs[3], T);
    sp(T, 0, 0, 8, 1, 3);
    const u = ease(seg(T, 5.4, 6.72)); look(sh.camera, lerp(-4, 3, u), 5, lerp(28, 24, u), 0, 2.6, 7, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 5.47, 'YOUR SHOES DECIDE!', '#7dff6a', .13, true), punch: 5.47 }; } };
});
// 6 The baker's boots march him straight into the lake – SPLASH
S(6.72, 8.81, () => {
  const { sh, scene } = town({ seed: 6, roadZ: 40, farZ: -70, trees: false }); const rp = lake(scene, 0, -24, 18); const b = baker('shock'); scene.add(b.g); const spl = splashFX(scene); const bk = building(scene, 0, 14, 16, 10, 10, 0xffd9a0); const sg = sign('BAKERY', 8, 2, '#d6332f', '#ffffff'); sg.position.set(0, 7.5, 8.9); sg.rotation.y = Math.PI; scene.add(sg);
  for (let i = 0; i < 5; i++) tree(scene, -30 + i * 15, -46, 0x4fae4a, 1.2);
  return { ...sh, update(T) { const t = seg(T, 6.72, 8.5); const z = lerp(2, -10, t); const sink = seg(T, 8.4, 8.8);
    b.g.position.set(0, -sink * 6, z); b.g.rotation.y = Math.PI; if (sink > 0) fallPose(b, T); else marchPose(b, T, 1.2);
    spl(T - 8.48, V(0, .3, -10.5), 1); rp(T, T > 8.5 ? 1 : 0, 0, -10.5);
    const u = ease(seg(T, 6.72, 8.81)); look(sh.camera, lerp(20, 16, u), lerp(6, 9, u), lerp(8, -2, u), 0, 3, lerp(0, -9, u), shake(T, 8.5, .35, .4), T); sh.focus(0, 0, -6);
    return { popups: P(T, 6.85, 'THE BAKER...', '#ffffff', .13, true, 1.6).concat(P(T, 8.51, 'SPLASH!', '#4fc3ff', .13, true)), punch: pk(T, 6.85, 8.51) }; } };
});
// 7 The mayor's slippers walk him back to bed – sleepwalking down the street into a bed
S(8.81, 10.62, () => {
  const { sh, scene } = town({ seed: 7 }); const bd = bed(scene, 6, 9); bd.rotation.y = -HALF; bd.userData.bl.visible = false; const m = mayorPj('sleep'); scene.add(m.g);
  return { ...sh, update(T) { const t = seg(T, 8.81, 9.95);
    if (T < 9.95) { m.g.position.set(lerp(-8, 2.4, t), 0, 9); m.g.rotation.set(0, HALF, 0); sleepwalk(m, T); }
    else { const k = easeOut(seg(T, 9.95, 10.25)); resetPose(m); m.g.rotation.set(0, -HALF, 0); m.g.rotation.order = 'YXZ'; m.g.rotation.x = -HALF * k; m.g.position.set(lerp(2.4, 3.2, k), lerp(0, bd.userData.top + .5, k), 9); m.armL.rotation.z = -.3; m.armR.rotation.z = .3; }
    const u = ease(seg(T, 8.81, 10.62)); look(sh.camera, lerp(-6, 2, u), lerp(5, 7, u), lerp(24, 22, u), lerp(-2, 5, u), 3, 9, 0, T); sh.focus(2, 0, 9);
    return { popups: P(T, 8.9, 'THE MAYOR...', '#ffffff', .13, true, 1.0).concat(P(T, 9.86, 'BACK TO BED!', '#8fd0ff', .13, true)), punch: pk(T, 8.9, 9.86) }; } };
});
// 8 Grandpa's sneakers make him run a marathon – side tracking, speed lines
S(10.62, 12.35, () => {
  const { sh, scene } = town({ seed: 8 }); const g = grandpa(); g.g.rotation.y = HALF; scene.add(g.g); const tr = speedTrail(scene, 12, 0x3dd16b);
  const jog = [0, 1].map(i => { const c = townie('tired', i + 4); c.g.rotation.y = HALF; scene.add(c.g); return c; });
  return { ...sh, update(T) { const x = (T - 10.62) * 26 - 20; g.g.position.set(x, 0, 4); runPose(g, T * 22, 1.2); tr(T, t => V((t - 10.62) * 26 - 20, 1.2, 4));
    jog.forEach((c, i) => { c.g.position.set(-16 + (T - 10.62) * 6 + i * 6, 0, 1); runPose(c, T * 9, .7); });
    look(sh.camera, x - 6, 4.5, 20, x, 3.6, 4, .05, T); sh.focus(x, 0, 4);
    return { popups: P(T, 10.65, 'GRANDPA, 101!', '#ffffff', .13, true, 1.15).concat(P(T, 11.84, 'MARATHON!', '#3dd16b', .13, true)), punch: pk(T, 10.65, 11.84), speed: .6 }; } };
});
// 9 …every morning! – head-on, finish ribbon snaps
S(12.35, 13.50, () => {
  const { sh, scene } = town({ seed: 9 }); const g = grandpa('grin'); g.g.rotation.y = HALF; scene.add(g.g); const sg = sign('FINISH', 10, 2, '#ffffff', '#111111', { border: '#111111' }); sg.position.set(10, 11, 4); sg.rotation.y = HALF; scene.add(sg); [-1, 1].forEach(s => box(scene, .5, 12, .5, 0x9aa0a8, 10, 6, 4 + s * 6, .05));
  const rib = box(scene, .1, .2, 11, 0xff2d55, 10, 4.2, 4, .02); const cf = confettiSystem(scene, 40, V(10, 8, 4));
  return { ...sh, update(T) { const x = lerp(-8, 16, seg(T, 12.35, 13.5)); g.g.position.set(x, 0, 4); runPose(g, T * 22, 1.2); if (x > 10) rib.visible = false; cf(T - 12.95);
    look(sh.camera, 26, 4, -6, x, 3.5, 4, .05, T); sh.focus(x, 0, 4);
    return { popups: P(T, 12.4, 'EVERY MORNING!', '#ffd23a', .13, true), punch: 12.4, speed: .5 }; } };
});
// 10 Rico is a mailman – intro in front of the post office, old brown shoes
S(13.50, 15.00, () => {
  const { sh, scene } = town({ seed: 10 }); const po = building(scene, 0, -6, 16, 11, 8, 0xf2c230); const ps = sign('POST OFFICE', 10, 2, '#1d3f8a', '#ffffff'); ps.position.set(0, 9, -1.85); scene.add(ps);
  const r = rico('happy', false); r.g.position.set(0, 0, 4); scene.add(r.g);
  return { ...sh, update(T) { if (T < 14.2) { cheerPose(r, T); } else { idlePose(r, T); r.armR.rotation.z = 2.6 + Math.sin(T * 12) * .3; }
    const u = ease(seg(T, 13.5, 15)); look(sh.camera, lerp(-7, 3, u), lerp(4, 4.8, u), lerp(20, 15, u), 0, 4, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 13.5, 'RICO', '#ffd23a', .13, true, .7).concat(P(T, 14.18, 'THE MAILMAN', '#7fb8ff', .13, true)), punch: pk(T, 13.5, 14.18) }; } };
});
// 11 …must deliver the mayor's secret letter – the red TOP SECRET envelope
S(15.00, 16.45, () => {
  const { sh, scene } = town({ seed: 10 }); const r = rico('shock', false); r.g.position.set(0, 0, 4); scene.add(r.g); const l = letter(scene, 1); l.position.set(0, 3.0, 5.6); const sp = sparkles(scene, 20);
  return { ...sh, update(T) { readPose(r, T); r.head.rotation.x = .1; l.rotation.set(0, Math.sin(T * 2) * .15, Math.sin(T * 3) * .05); sp(T, 0, 3.4, 5.6, 1, .8);
    const u = ease(seg(T, 15, 16.45)); look(sh.camera, lerp(3, 1, u), lerp(4.6, 4.4, u), lerp(16, 12.5, u), 0, 4.1, 5, shake(T, 16.13, .12, .3), T); sh.focus(0, 0, 4);
    return { popups: P(T, 16.13, 'SECRET LETTER!', '#ff4f7b', .13, true), punch: 16.13 }; } };
});
// 12 …before noon – clock tower, minute hand racing to 12
S(16.45, 17.60, () => {
  const { sh, scene } = town({ seed: 11, front: false }); const ck = clockTower(scene, 0, -8);
  return { ...sh, update(T) { const m = lerp(30, 56, ease(seg(T, 16.45, 17.5))); ck.userData.set(11, m); const u = ease(seg(T, 16.45, 17.6));
    look(sh.camera, lerp(6, 3, u), lerp(6, 10, u), lerp(26, 20, u), 0, 26, -4, shake(T, 16.8, .1, .3), T); sh.focus(0, 0, -8);
    return { popups: P(T, 16.8, 'BEFORE NOON!', '#ffffff', .13, true), punch: 16.8 }; } };
});
// 13 But his old shoes are broken – low close-up, flapping sole
S(17.60, 19.01, () => {
  const { sh, scene } = town({ seed: 12 }); const r = rico('tired', false); r.g.rotation.y = HALF; scene.add(r.g);
  return { ...sh, update(T) { const x = lerp(-3, 2, seg(T, 17.6, 19)); r.g.position.set(x, 0, 4); runPose(r, T * 7, .55); r.flaps.forEach((f, i) => f.rotation.x = .35 + Math.sin(T * 14 + i * 3) * .35);
    look(sh.camera, x + 1.5, 2.4, 15, x, 1.9, 4, shake(T, 18.56, .12, .3), T); sh.focus(x, 0, 4);
    return { popups: P(T, 18.56, 'BROKEN!', '#ff3a3a', .13, true), punch: 18.56 }; } };
});
// 14 …so he buys the cheapest pair in town – the $1 shoe stall
S(19.01, 20.78, () => {
  const { sh, scene } = town({ seed: 13 }); const st = stall(scene, 0, -3); const k = townie('grin', 6, { mustache: true }); k.g.position.set(-3, 0, -6); scene.add(k.g); const r = rico('happy', false); r.g.position.set(4.5, 0, 6); r.g.rotation.y = Math.PI; scene.add(r.g); const sp = sparkles(scene, 20, 0xff4f7b);
  return { ...sh, update(T) { idlePose(k, T); k.armR.rotation.x = -1.2; if (T > 19.6) { pointPose(r, T); r.setFace('love'); } else idlePose(r, T); sp(T, .2, 3.4, -1.8, 1, .8);
    const u = ease(seg(T, 19.01, 20.78)); look(sh.camera, lerp(-9, -5, u), lerp(7, 6.2, u), lerp(17, 13, u), 1, 4.2, -1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 19.62, 'ONLY $1!', '#ffd23a', .13, true), punch: 19.62 }; } };
});
// 15 Dancing shoes! Big mistake. – the new shoes glow on his feet
S(20.78, 22.82, () => {
  const { sh, scene } = town({ seed: 13 }); const r = rico('grin'); r.g.position.set(0, 0, 4); scene.add(r.g); const sp = sparkles(scene, 36, 0xff4f7b); const fx = sparks(scene);
  return { ...sh, update(T) { if (T < 21.86) { cheerPose(r, T); } else { r.setFace('shock'); shockPose(r, T); r.head.rotation.x = .4; } sp(T, 0, 0, 4.4, 1, 1.1); fx(T - 21.86, V(0, .4, 4.8), .6);
    const u = ease(seg(T, 20.78, 22.82)); look(sh.camera, lerp(-6, -1.5, u), lerp(5, 2.4, u), lerp(16, 11, u), 0, lerp(4, 1.8, u), 4, shake(T, 21.86, .25, .4), T); sh.focus(0, 0, 4);
    return { popups: P(T, 20.8, 'DANCING SHOES!', '#ff4f7b', .13, true, 1.05).concat(P(T, 21.86, 'BIG MISTAKE...', '#ffffff', .13, true)), punch: pk(T, 20.8, 21.86), flash: T > 21.86 && T < 21.95 ? .4 : 0 }; } };
});
// 16 His feet start tapping. Tap, tap, tap! – feet go crazy, he flails
S(22.82, 24.83, () => {
  const { sh, scene } = town({ seed: 14 }); const r = rico('shock'); r.g.position.set(0, 0, 4); scene.add(r.g); const fx = sparks(scene, 24); const fx2 = sparks(scene, 24, [0xff4f7b, 0xffffff, 0xffd23a]);
  return { ...sh, update(T) { tapPose(r, T, 1.4); r.armL.rotation.z = -2.4 + Math.sin(T * 20) * .5; r.armR.rotation.z = 2.4 - Math.sin(T * 17) * .5; r.g.position.x = Math.sin(T * 4) * 1.2;
    const tt = pk(T, 22.0, 23.94, 24.06, 24.32); fx(T - tt, V(r.g.position.x - .4, .3, 4.6), .5); fx2(T - 23.94 - .12 * 0, V(r.g.position.x + .4, .3, 4.6), .4);
    const tp = [23.94, 24.06, 24.32].filter(t => T > t).length; const sc = [0, 1, 2].map(i => 1 - .05 * i);
    look(sh.camera, lerp(4, -3, seg(T, 22.82, 24.83)), 3.4, 13.5 - tp * .6, r.g.position.x, 2.7 - tp * .15, 4, shake(T, tt, .2, .25), T); sh.focus(0, 0, 4);
    return { popups: P(T, 22.98, 'FEET...', '#ffffff', .13, true, .9).concat(P(T, 23.94, 'TAP!', '#ffd23a', .13, true, .14)).concat(P(T, 24.08, 'TAP! TAP!', '#ff4f7b', .13, true, .26)).concat(P(T, 24.34, 'TAP! TAP! TAP!', '#7dff6a', .13, true)), punch: pk(T, 22.98, 23.94, 24.08, 24.34), speed: tp ? .4 : 0 }; } };
});
// 17 Up the fire ladder… – tap-climbing the side of a building
S(24.83, 25.98, () => {
  const { sh, scene } = roofs(); ladder(scene, -14, 6.3, RT + 1); const r = rico('shock'); r.g.rotation.y = Math.PI; scene.add(r.g);
  return { ...sh, update(T) { const k = seg(T, 24.83, 25.98); const y = lerp(0, RT - 4, k); r.g.position.set(-14, y, 7.2); climbPose(r, T);
    look(sh.camera, -4, y + 3.5, 22, -14, y + 3.5, 6, 0, T); sh.focus(-14, y, 6);
    return { popups: P(T, 25.0, 'FIRE LADDER!', '#ff7f50', .13, true), punch: 25.0, speed: .3 }; } };
});
// 18 …and across the rooftops! – leaps between roofs
S(25.98, 26.82, () => {
  const { sh, scene } = roofs(); const r = rico('grin'); scene.add(r.g); r.g.rotation.y = HALF; const tr = speedTrail(scene, 10);
  const pos = t => { const x = lerp(-16, 4, seg(t, 25.98, 26.82)); const gp = Math.round((x - 7) / 14) * 14 + 7; const d = x - gp; const air = Math.abs(d) < 3.5 ? Math.cos(d / 3.5 * HALF) * 2.5 : 0; return V(x, RT + air, 0); };
  return { ...sh, update(T) { const p = pos(T); r.g.position.copy(p); if (p.y > RT + .2) leapPose(r); else tapPose(r, T, 1.2); tr(T, pos);
    look(sh.camera, p.x - 4, RT + 6, 18, p.x + 2, RT + 2.5, 0, .05, T); sh.focus(p.x, RT, 0);
    return { popups: P(T, 26.08, 'ROOFTOPS!', '#ffd23a', .13, true), punch: 26.08, speed: .5 }; } };
});
// 19 CTA 1 – Comment "DANCE" – Rico dances toward the camera on the roof and points at the viewer
S(26.82, 28.99, () => {
  const { sh, scene, traffic } = roofs({ cars: true }); const r = rico('grin'); r.g.position.set(14, RT, 3); scene.add(r.g); const sp = sparkles(scene, 26);
  return { ...sh, update(T) { traffic(T); if (T < 27.6) tapPose(r, T, 1.1); else pointPose(r, T); r.g.rotation.y = Math.sin(T * 2) * .1; sp(T, 14, RT, 3.4, 1, 1);
    const a = lerp(.4, -.2, ease(seg(T, 26.82, 28.99))); look(sh.camera, 14 + Math.sin(a) * 11, RT + 5.2, 3 + Math.cos(a) * 11, 14, RT + 4.6, 3, 0, T); sh.focus(14, RT, 0);
    return { cta: { kind: 'comment', t0: 26.85, text: 'COMMENT "DANCE"', sub: 'would you wear them?' }, punch: 26.85 }; } };
});
// 20 Then the shoes jump down onto the busiest road in town – big arc off the roof into traffic
S(28.99, 31.49, () => {
  const { sh, scene, traffic } = roofs({ cars: true }); const r = rico('shock'); scene.add(r.g); r.g.rotation.y = 0; const tr = speedTrail(scene, 12);
  const pos = t => { const u = seg(t, 29.4, 30.6); return arc(V(0, RT, 5), V(0, 0, 22), 7, easeIn(u) * .3 + u * .7); };
  return { ...sh, update(T) { traffic(T); const p = pos(T); r.g.position.copy(p); if (T < 29.4) tapPose(r, T); else if (T < 30.6) fallPose(r, T); else { r.setFace('grin'); tapPose(r, T); } if (T > 29.4 && T < 30.7) tr(T, pos); else tr(T, () => V(0, -20, 0));
    const u = ease(seg(T, 28.99, 31.49)); look(sh.camera, lerp(32, 30, u), lerp(RT + 2, 6, u), lerp(20, 40, u), 0, lerp(RT, 2.5, u), lerp(5, 22, u), shake(T, 30.6, .4, .4), T); sh.focus(0, 8, 12);
    return { popups: P(T, 29.5, 'JUMP!', '#ffd23a', .13, true, .8).concat(P(T, 30.34, 'BUSIEST ROAD!', '#ffffff', .13, true)), punch: pk(T, 29.5, 30.34, 30.6) }; } };
});
// 21 Rico does bal– ballet between the cars – arabesque + pirouettes, cars whizz past
S(31.49, 33.66, () => {
  const { sh, scene } = road(); const tf = mkTraffic(scene, 10); const r = rico('calm'); r.g.position.set(0, 0, 0); scene.add(r.g); const sp = sparkles(scene, 24, 0xff8fab);
  return { ...sh, update(T) { tf(T); if (Math.sin(T * 1.4) > 0) { balletPose(r, T); r.g.rotation.y = HALF + Math.sin(T * 2) * .3; } else { pirouette(r, T); r.g.rotation.y = T * 14; } sp(T, 0, 0, 0, 1, 1.5);
    const a = lerp(-.9, .5, ease(seg(T, 31.49, 33.66))); look(sh.camera, Math.sin(a) * 18, 6, Math.cos(a) * 18, 0, 3.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 32.29, 'BALLET?!', '#ff8fab', .13, true), punch: 32.29 }; } };
});
// 22 A spin around the bus – circles the passing bus
S(33.66, 34.62, () => {
  const { sh, scene } = road(); const tf = mkTraffic(scene, 8, [0, 2]); const bus = vehicle(scene, 0xf2c230, 14, true); const r = rico('grin'); scene.add(r.g); const tr = speedTrail(scene, 12);
  return { ...sh, update(T) { tf(T); const bx = lerp(-6, 4, seg(T, 33.66, 34.62)); bus.position.set(bx, 0, 4); bus.rotation.y = Math.PI;
    const pos = t => { const a = (t - 33.66) * 6.5 - HALF; return V(lerp(-6, 4, seg(t, 33.66, 34.62)) + Math.cos(a) * 9.5, 0, 4 + Math.sin(a) * 5.5); }; const p = pos(T); r.g.position.copy(p); pirouette(r, T); r.g.rotation.y = T * 16; tr(T, pos);
    look(sh.camera, bx + 4, 16, 24, bx, 2.5, 4, 0, T); sh.focus(bx, 0, 4);
    return { popups: P(T, 33.79, 'SPIN!', '#ffd23a', .13, true), punch: 33.79, speed: .4 }; } };
});
// 23 …a leap over a taxi! – grand jeté over the yellow taxi
S(34.62, 35.95, () => {
  const { sh, scene } = road(); const tf = mkTraffic(scene, 8, [1, 3, 5, 7]); const tx = taxi(scene); const r = rico('grin'); r.g.rotation.y = HALF; scene.add(r.g); const tr = speedTrail(scene, 12);
  const pos = t => { const u = seg(t, 34.75, 35.55); return arc(V(-5, 0, -4), V(5, 0, -4), 7.5, u); };
  return { ...sh, update(T) { tf(T); tx.position.set((T - 35.15) * 30, 0, -4); const p = pos(T); r.g.position.copy(p); if (T > 34.75 && T < 35.55) leapPose(r); else tapPose(r, T); tr(T, pos);
    const u = ease(seg(T, 34.62, 35.95)); look(sh.camera, lerp(-3, 3, u), 4.5, 16, 0, 5, -4, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 34.75, 'LEAP!', '#ffd23a', .13, true), punch: 34.75, speed: T > 34.9 && T < 35.5 ? .5 : 0 }; } };
});
// 24 Honk! Honk! – head-on wall of cars, horn rings
S(35.95, 36.80, () => {
  const { sh, scene } = road({ front: false }); const cars = [-6, 0, 6].map((z, i) => { const v = i === 1 ? taxi(scene) : vehicle(scene, [0xe8503f, 0, 0x4f7fd9][i], 9); v.position.set(-2 - i * 2, 0, z); return v; });
  const rr = cars.map(() => rings(scene, 3, 0xffd23a));
  return { ...sh, update(T) { cars.forEach((c, i) => { c.position.y = Math.abs(Math.sin(T * 30 + i)) * .1; rr[i](T, i % 2 ? 36.27 : 35.95, V(c.position.x + 4.8, 2.5, c.position.z), V(40, 2.5, c.position.z), 1.2); });
    look(sh.camera, 18, 4, 4, 0, 3, 0, shake(T, pk(T, 35.95, 36.27), .25, .25), T); sh.focus(0, 0, 0);
    return { popups: P(T, 35.97, 'HONK!', '#ffd23a', .13, true, .3).concat(P(T, 36.29, 'HONK! HONK!', '#ff3a3a', .13, true)), punch: pk(T, 35.97, 36.29) }; } };
});
// 25 Then the shoes kick open the bank door – door flies in
S(36.80, 38.43, () => {
  const { sh, scene } = town({ seed: 15, roadZ: 18, farZ: -60, trees: false }); const b = bank(scene, 0, -6); const r = rico('determined'); r.g.rotation.y = Math.PI; scene.add(r.g); const fx = sparks(scene);
  return { ...sh, update(T) { const k = seg(T, 36.8, 37.38); r.g.position.set(0, 0, lerp(14, 1.5, k)); if (T < 37.38) tapPose(r, T); else { resetPose(r); r.legR.rotation.x = -1.4 * (1 - seg(T, 37.6, 38)); r.armL.rotation.z = -1.2; r.armR.rotation.z = 1.2; }
    const d = easeOut(seg(T, 37.38, 37.8)); b.door.rotation.x = -d * 1.45; b.door.position.z = 4.25 - d * 4; fx(T - 37.38, V(0, 2, -1.8), .8);
    const u = ease(seg(T, 36.8, 38.43)); look(sh.camera, lerp(8, 4, u), lerp(5, 6, u), lerp(26, 18, u), 0, 5, -2, shake(T, 37.38, .45, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 37.0, 'KICK!', '#ffd23a', .13, true, .8).concat(P(T, 37.86, 'THE BANK?!', '#ffffff', .13, true)), punch: pk(T, 37.0, 37.38, 37.86) }; } };
});
// 26 …and Rico breakdances right past the gua– – headspin on the marble floor
S(38.43, 39.80, () => {
  const { sh, scene } = lobby(); const r = rico('grin'); scene.add(r.g); const gs = [-7, 7].map((x, i) => { const g = guard('shock'); g.g.position.set(x, 0, -4); scene.add(g.g); return g; }); const sp = sparkles(scene, 26);
  return { ...sh, update(T) { headspin(r, T); r.g.position.set(lerp(-4, 3, seg(T, 38.43, 39.8)), 5.35, 2); r.g.rotation.y = T * 13; gs.forEach((g, i) => { shockPose(g, T + i); g.g.rotation.y = Math.atan2(r.g.position.x - g.g.position.x, 2 - (-4)); }); sp(T, r.g.position.x, 0, 2, 1, 1.4);
    const a = lerp(-.5, .3, ease(seg(T, 38.43, 39.8))); look(sh.camera, Math.sin(a) * 17, 6.5, 2 + Math.cos(a) * 17, 0, 3.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 38.85, 'BREAKDANCE!', '#7dff6a', .13, true), punch: 38.85 }; } };
});
// 27 …guards! – low angle on the guards, jaws dropped, Rico spins between them
S(39.80, 40.94, () => {
  const { sh, scene } = lobby(); const r = rico('grin'); scene.add(r.g); const gs = [-3.5, 3.5].map(x => { const g = guard('shock'); g.g.position.set(x, 0, -2); scene.add(g.g); return g; });
  return { ...sh, update(T) { headspin(r, T); r.g.position.set(lerp(-1, 2, seg(T, 39.8, 40.94)), 5.35, 3.5); r.g.rotation.y = T * 13; gs.forEach((g, i) => { shockPose(g, T); g.head.rotation.y = (i ? 1 : -1) * .5; });
    const u = ease(seg(T, 39.8, 40.94)); look(sh.camera, lerp(-2, 2, u), 2.2, 15, 0, 4.4, -2, shake(T, 40.54, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 40.54, 'GUARDS!', '#ffffff', .13, true), punch: 40.54 }; } };
});
// 28 The alarm goes off, the police chase him! – red alarm, police cars, cops run
S(40.94, 42.88, () => {
  const { sh, scene } = town({ seed: 15, roadZ: 18, farZ: -60, trees: false }); const b = bank(scene, 0, -6); b.door.rotation.x = -1.45; b.door.position.z = .25; const r = rico('grin'); r.g.rotation.y = 0; scene.add(r.g);
  const pc = [0, 1].map(i => { const c = policeCar(scene); c.position.set(i ? 30 : -30, 0, 18 + (i ? 3 : -3)); c.rotation.y = i ? 0 : Math.PI; return c; }); const cs = [0, 1, 2].map(i => { const c = cop(i); scene.add(c.g); return c; });
  return { ...sh, update(T) { const al = Math.sin(T * 14) > 0 ? 1 : 0; b.alarm(al); const t = T - 40.94; r.g.position.set(0, 0, 4 + t * 7); tapPose(r, T, 1.2);
    pc.forEach((c, i) => { c.position.x = (i ? 1 : -1) * Math.max(10, 30 - t * 22); sirenBlink(c, T); }); cs.forEach((c, i) => { c.g.position.set(-3 + i * 3, 0, 1 + t * 6 - i * .5); runPose(c, T * 13 + i, 1); });
    const u = ease(seg(T, 40.94, 42.88)); look(sh.camera, lerp(14, 8, u), lerp(10, 6, u), lerp(32, 34, u), 0, 4, lerp(4, 12, u), shake(T, 41.02, .2, .4), T); sh.focus(0, 0, 8);
    return { popups: P(T, 41.02, 'ALARM!', '#ff3a3a', .13, true, .75).concat(P(T, 41.79, 'POLICE!', '#4fa0ff', .13, true)), punch: pk(T, 41.02, 41.79), flash: al * .12, flashColor: '255,0,0' }; } };
});
// 29 CTA 2 – Follow now, part two is even crazier! – chase down the street toward the camera
S(42.88, 45.25, () => {
  const { sh, scene } = road(); const tf = mkTraffic(scene, 6); const r = rico('grin'); r.g.rotation.y = -HALF; scene.add(r.g); const cs = [0, 1, 2, 3].map(i => { const c = cop(i + 1); c.g.rotation.y = -HALF; scene.add(c.g); return c; }); const pc = policeCar(scene); pc.rotation.y = Math.PI; const tr = speedTrail(scene, 10);
  return { ...sh, update(T) { tf(T); const x = 30 - (T - 42.88) * 9; r.g.position.set(x, 0, -11); tapPose(r, T, 1.2); r.g.rotation.y = -HALF + Math.sin(T * 6) * .4; tr(T, t => V(30 - (t - 42.88) * 9, 0, -11));
    cs.forEach((c, i) => { c.g.position.set(x + 9 + i * 3, 0, -12 + (i % 2) * 2.4); runPose(c, T * 13 + i, 1); }); pc.position.set(x + 24, 0, -4); sirenBlink(pc, T);
    look(sh.camera, x - 12, 5, 0, x + 3, 3.6, -11, 0, T); sh.focus(x, 0, -11);
    return { cta: { kind: 'follow', t0: 42.9, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 42.9 }; } };
});
// 30 Rico moonwalks across the town square – cops slip behind him
S(45.25, 46.78, () => {
  const { sh, scene } = plaza(); const r = rico('calm'); r.g.rotation.y = -HALF; scene.add(r.g); const cs = [0, 1].map(i => { const c = cop(i + 2, 'shock'); c.g.rotation.y = -HALF; c.g.rotation.order = 'YXZ'; scene.add(c.g); return c; });
  return { ...sh, update(T) { const t = T - 45.25; const x = -6 + t * 5; r.g.position.set(x, 0, 0); moonPose(r, T);
    cs.forEach((c, i) => { const ts = 45.7 + i * .3; c.g.position.set(x + 7 + i * 3, 0, -1 + i * 2); if (T < ts) runPose(c, T * 12, 1); else { const k = easeOut(seg(T, ts, ts + .35)); resetPose(c); c.g.rotation.x = -HALF * k; c.g.position.y = k * 1.0; c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; c.legL.rotation.x = -1; } });
    look(sh.camera, x + 2, 5, 16, x + 2, 3, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 45.66, 'MOONWALK!', '#ffffff', .13, true), punch: 45.66 }; } };
});
// 31 …up the city hall stairs – tap hops up the steps
S(46.78, 48.19, () => {
  const { sh, scene } = hallSet(); const r = rico('grin'); r.g.rotation.y = Math.PI; scene.add(r.g);
  return { ...sh, update(T) { const k = seg(T, 46.78, 48.0); const z = lerp(2, -10.5, k); const step = clamp(Math.floor((-z - 3.15) / .9) + 1, 0, 8); r.g.position.set(0, step * .5 + Math.abs(Math.sin(T * 12)) * .6, z); tapPose(r, T);
    const u = ease(seg(T, 46.78, 48.19)); look(sh.camera, lerp(14, 9, u), lerp(5, 10, u), lerp(14, 6, u), 0, lerp(4, 8, u), lerp(-2, -10, u), 0, T); sh.focus(0, 4, -8);
    return { popups: P(T, 47.3, 'CITY HALL!', '#ffd23a', .13, true), punch: 47.3 }; } };
});
// 32 …and slides into the mayor's office at twelve o'clock sharp! – knee slide, clock hits 12
S(48.19, 50.71, () => {
  const { sh, scene, ck, door } = office(); const m = mayor('shock'); m.g.position.set(0, 0, -12); scene.add(m.g); const r = rico('grin'); scene.add(r.g); const fx = sparks(scene, 30); const cf = confettiSystem(scene, 40, V(0, 10, -12));
  return { ...sh, update(T) { door.rotation.y = 1.3; const k = easeOut(seg(T, 48.3, 49.3)); r.g.position.set(lerp(-16, -2, k), 0, lerp(4, -3, k)); r.g.rotation.y = HALF + .7 * k; if (T < 48.4) tapPose(r, T); else slidePose(r, T); idlePose(m, T); if (T > 49.54) shockPose(m, T);
    const mins = T < 49.54 ? 59 : 60; ck.userData.set(11, mins); fx(T - 49.54, V(0, 12, -15.5), .7); cf(T - 49.6);
    const u = ease(seg(T, 48.19, 50.71)); look(sh.camera, lerp(6, 3, u), lerp(7, 8.5, u), lerp(12, 10, u), lerp(-6, -1, u), lerp(4, 7.5, u), -6, shake(T, 49.54, .25, .4), T); sh.focus(0, 0, -6);
    return { popups: P(T, 48.3, 'SLIDE!', '#ffd23a', .13, true, 1.2).concat(P(T, 49.54, '12:00!', '#ff3a3a', .13, true)), punch: pk(T, 48.3, 49.54) }; } };
});
// 33 The mayor reads the secret letter – over Rico's shoulder
S(50.71, 52.28, () => {
  const { sh, scene } = office(); const m = mayor('neutral'); m.g.position.set(0, 0, -11); scene.add(m.g); const l = letter(scene, .8); l.position.set(0, 3.3, -9.4); l.rotation.y = Math.PI; const r = rico('happy'); r.g.position.set(3.5, 0, -3); r.g.rotation.y = Math.PI + .3; scene.add(r.g);
  return { ...sh, update(T) { readPose(m, T); idlePose(r, T); const u = ease(seg(T, 50.71, 52.28));
    look(sh.camera, lerp(4, 2, u), lerp(7, 6.2, u), lerp(9, 4, u), 0, 4.8, -11, 0, T); sh.focus(0, 0, -9);
    return { popups: P(T, 50.82, 'THE LETTER...', '#ffffff', .13, true), punch: 50.82, vignette: .25 }; } };
});
// 34 It is from his long lost grandma… – old photo slides out of the envelope
S(52.28, 54.08, () => {
  const { sh, scene } = office(); const ph = photo(scene); const l = letter(scene, 1.2); l.position.set(-2.5, 2.75, -8.6); l.rotation.x = -HALF;
  return { ...sh, update(T) { const k = easeOut(seg(T, 52.3, 53.0)); ph.position.set(lerp(-2.5, .8, k), 2.85 + k * .05, -8.6); ph.rotation.set(-HALF, 0, lerp(.3, -.1, k)); const u = ease(seg(T, 52.28, 54.08));
    look(sh.camera, lerp(.4, .8, u), lerp(9.7, 7.9, u), lerp(-4, -6.4, u), .6, 2.8, -8.7, 0, T); sh.focus(0, 0, -9);
    return { popups: P(T, 53.12, 'LONG LOST GRANDMA!', '#ffd23a', .13, true), punch: 53.12, vignette: .35 }; } };
});
// 35 …the greatest dancer this town ever had – memory: young grandma dancing on the 1975 stage
S(54.08, 56.32, () => {
  const { sh, scene, crowd } = stageSet(); const g = granny('grin', true); g.g.position.set(0, 2.2, -5); scene.add(g.g); const sp = sparkles(scene, 30); const cf = confettiSystem(scene, 50, V(0, 14, -5));
  return { ...sh, update(T) { swingDance(g, T); g.g.rotation.y = Math.sin(T * 3) * .6 + (T > 55.2 ? (T - 55.2) * 12 : 0); sp(T, 0, 2.2, -5, 1, 1.4); cf(T - 54.7); crowd.forEach((c, i) => cheerPose(c, T + i * .3));
    const u = ease(seg(T, 54.08, 56.32)); look(sh.camera, lerp(-4, 3, u), 10, lerp(17, 13.5, u), 0, 4.5, -5, 0, T); sh.focus(0, 2, -5);
    return { popups: P(T, 54.21, 'GREATEST DANCER!', '#ffd23a', .13, true), punch: 54.21, vignette: .55 }; } };
});
// 36 [whispering] Find my dancing shoes… – the handwritten letter, slow push
S(56.32, 57.56, () => {
  const { sh, scene } = office(); const p = paper(scene, [{ t: 'Dear Henry,', s: 38 }, { t: 'FIND MY', s: 52 }, { t: 'DANCING SHOES', s: 46 }, { t: 'and I will', s: 40 }, { t: 'COME HOME.', s: 50 }, { t: '- Grandma', s: 36 }], 5, 6.25); p.position.set(0, 7, -6); p.rotation.x = -.15;
  return { ...sh, update(T) { const u = ease(seg(T, 56.32, 57.56)); p.rotation.z = Math.sin(T * 1.5) * .03; look(sh.camera, lerp(.6, 0, u), lerp(6.4, 6.0, u), lerp(9, 7.5, u), 0, 5, -6, 0, T); sh.focus(0, 0, -6);
    return { vignette: .6 }; } };
});
// 37 …and I will come home. – the mayor's face, tears of joy
S(57.56, 58.75, () => {
  const { sh, scene } = office(); const m = mayor('calm'); m.g.position.set(0, 0, -11); scene.add(m.g);
  const tears = [-1, 1].map(s => { const t = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), M(0x8fd8ff, { emissive: 0x3fa0d0, emissiveIntensity: .6 })); m.head.add(t); t.userData.s = s; return t; });
  return { ...sh, update(T) { readPose(m, T); m.head.rotation.x = -.05; tears.forEach((t, i) => { const u = ((T * .9) + i * .5) % 1; t.position.set(t.userData.s * .35, .45 - u * .7, .7); });
    const u = ease(seg(T, 57.56, 58.75)); look(sh.camera, lerp(1.5, .5, u), lerp(5.6, 5.1, u), lerp(-1, -3.5, u), 0, 4.8, -11, 0, T); sh.focus(0, 0, -11);
    return { vignette: .55, popups: P(T, 58.11, 'COME HOME...', '#ffffff', .13, true) }; } };
});
// 38 The mayor looks down at Rico's feet… – mayor leans over the desk
S(58.75, 59.46, () => {
  const { sh, scene } = office(); const m = mayor('shock'); m.g.position.set(0, 0, -11); scene.add(m.g); const r = rico('happy'); r.g.position.set(1.5, 0, -3.5); r.g.rotation.y = Math.PI; scene.add(r.g);
  return { ...sh, update(T) { idlePose(m, T); const k = ease(seg(T, 58.75, 59.3)); m.hips.rotation.x = .35 * k; m.head.rotation.x = .5 * k; idlePose(r, T);
    look(sh.camera, -5, 7.5, 6, 0, 4, -8, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 58.85, 'LOOKS DOWN...', '#ffffff', .13, true), punch: 58.85 }; } };
});
// 39 …Rico's feet… – close-up of the glowing shoes
S(59.46, 60.27, () => {
  const { sh, scene } = office(); const r = rico('happy'); r.g.position.set(0, 0, 0); scene.add(r.g); const sp = sparkles(scene, 30); const fx = sparks(scene);
  return { ...sh, update(T) { idlePose(r, T); sp(T, 0, 0, .4, 1, .9); fx(T - 59.5, V(0, .4, .8), .4); const u = ease(seg(T, 59.46, 60.27));
    look(sh.camera, lerp(2.5, 1.2, u), 1.5, lerp(7.5, 5.5, u), 0, 1, .3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 59.6, 'THE SHOES!', '#ff4f7b', .13, true), punch: 59.6, vignette: .3 }; } };
});
// 40 …and the door bursts open! – door flies, blinding light
S(60.27, 61.76, () => {
  const { sh, scene, door, doorLight } = office(); const m = mayor('shock'); m.g.position.set(4, 0, -11); scene.add(m.g); const r = rico('shock'); r.g.position.set(2, 0, -2); r.g.rotation.y = -HALF; scene.add(r.g); const fx = sparks(scene, 30, [0xffffff, 0xfff27a, 0xffd23a]);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(6, 10), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); glow.rotation.y = HALF; glow.position.set(-19.95, 5, 4); scene.add(glow);
  return { ...sh, update(T) { const k = easeOut(seg(T, 60.8, 61.2)); door.rotation.y = k * 1.4; door.position.x = -19.6 + k * 5; door.position.z = 1 + k * 3; door.rotation.z = k * .5; doorLight.intensity = k * 400; fx(T - 60.8, V(-19, 5, 4), 1.2); shockPose(m, T); shockPose(r, T);
    look(sh.camera, 8, 6, 14, -12, 5, 2, shake(T, 60.8, .45, .5), T); sh.focus(-10, 0, 2);
    return { popups: P(T, 60.8, 'BOOM!', '#ffd23a', .13, true), punch: 60.8, flash: T > 60.8 && T < 61 ? .5 : 0 }; } };
});
// 41 Grandma is back, and she wants her shoes! – silhouette in the bright doorway, points at the shoes
S(61.76, 63.77, () => {
  const { sh, scene, door, doorLight } = office(); door.visible = false; doorLight.intensity = 380; const g = granny('determined'); g.g.position.set(-17.5, 0, 4); g.g.rotation.y = HALF; scene.add(g.g);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(6, 10), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); glow.rotation.y = HALF; glow.position.set(-19.95, 5, 4); scene.add(glow); const sp = sparkles(scene, 24);
  return { ...sh, update(T) { if (T < 62.9) { divaPose(g, T); } else { pointPose(g, T); g.armR.rotation.x = -1.2; g.setFace('angry'); } sp(T, -17.5, 0, 4, 1, 1.3);
    const u = ease(seg(T, 61.76, 63.77)); look(sh.camera, lerp(-6, -9, u), lerp(4, 4.8, u), lerp(12, 10.5, u), -17.5, 4.3, 4, shake(T, 62.98, .15, .3), T); sh.focus(-17, 0, 4);
    return { popups: P(T, 61.8, 'GRANDMA!', '#ff4f7b', .13, true, 1.15).concat(P(T, 62.98, 'MY SHOES!', '#ffd23a', .13, true)), punch: pk(T, 61.8, 62.98) }; } };
});
// 42 Would you give them back? Follow for part two! – grandma and Rico dance together, mayor cheers, end card
S(63.77, 68.70, () => {
  const { sh, scene } = office(); const g = granny('grin'); g.g.position.set(-3, 0, 0); scene.add(g.g); const r = rico('grin'); r.g.position.set(3, 0, 0); scene.add(r.g); const m = mayor('grin'); m.g.position.set(0, 0, -11); scene.add(m.g); const cf = confettiSystem(scene, 60, V(0, 12, -2)); const sp = sparkles(scene, 30);
  return { ...sh, update(T) { swingDance(g, T); swingDance(r, T, Math.PI); g.g.rotation.y = .5 + Math.sin(T * 3) * .3; r.g.rotation.y = -.5 - Math.sin(T * 3) * .3; cheerPose(m, T); cf((T - 63.8) % 3); sp(T, 0, 0, 0, 1, 2);
    const a = Math.sin(T * .6) * .3; look(sh.camera, Math.sin(a) * 12, 6.5, 2 + Math.cos(a) * 12, 0, 4.2, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 63.8, 'RETURN THEM?', '#ffd23a', .13, true, 1.8), endcard: T - 65.6, punch: 63.8 }; } };
});
