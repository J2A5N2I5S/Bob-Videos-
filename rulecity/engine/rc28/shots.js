// RC28 – In a town where your height changes with your grades (Noah gets an F and becomes a giant – Ruby gave it to him on purpose). Timed to rc28/words.json (voice atempo 1.08)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, dustSystem, COP, picture } from '../kit.js';

export const TOTAL = 64.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.2;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
const G = 4.5; // giant scale
const NOAH = { skin: SKINS.tan, shirt: 0x3dd16b, pants: 0x23314d, hair: 'side', hairColor: 0x2a1d14, shoes: 0xffffff, face: 'happy' };
const RUBY = { skin: SKINS.brown, shirt: 0xff5fa2, pants: 0x6d4c41, hair: 'long', hairColor: 0x111111, shoes: 0xffd23a, glasses: true, face: 'happy' };

// ---------- characters ----------
function noah(f = 'happy') { const c = makeChar({ ...NOAH, face: f }); box(c.torso, .6, .55, .12, 0x2a9d4f, .45, -.1, .53, .04); return c; }
function ruby(f = 'happy') { return makeChar({ ...RUBY, face: f }); }
function kid(f = 'shock') { return randomChar(f); }
function cop(f = 'shock') { const c = COP(); c.setFace(f); return c; }
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
function panicRun(c, T, sp = 17) { runPose(c, T * sp, 1.1); c.armL.rotation.z = -2.3 + Math.sin(T * 20) * .3; c.armR.rotation.z = 2.3 - Math.sin(T * 20) * .3; c.armL.rotation.x = c.armR.rotation.x = 0; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.armR.rotation.z = .15 + Math.sin(T * 8) * .05; }
function wavePose(c, T) { idlePose(c, T, .3); c.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; }
function holdPose(c, T) { idlePose(c, T, .2); c.armR.rotation.x = -1.3; c.armL.rotation.x = -1.3; c.armL.rotation.z = .3; c.armR.rotation.z = -.3; }

// ---------- props ----------
function paperTex(grade, col = '#e53935') {
  return canvasTex(256, 330, g => { g.fillStyle = '#fffdf5'; g.fillRect(0, 0, 256, 330); g.strokeStyle = '#9fc4ff'; g.lineWidth = 3; for (let y = 60; y < 330; y += 22) { g.beginPath(); g.moveTo(14, y); g.lineTo(242, y); g.stroke(); }
    g.fillStyle = '#333'; g.font = `600 22px ${FONT}`; g.fillText('MATH TEST', 16, 36); g.strokeStyle = col; g.lineWidth = 9; g.beginPath(); g.arc(128, 190, 95, 0, 7); g.stroke();
    g.fillStyle = col; g.font = `700 150px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(grade, 128, 198); });
}
function paper(parent, grade, w = 2, col) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 1.29), new THREE.MeshStandardMaterial({ map: paperTex(grade, col), side: THREE.DoubleSide, roughness: .8 })); m.castShadow = true; parent.add(m); return m; }
function debris(scene, n, origin, cols = [0xd6332f, 0xb02a24, 0xf2f2f2, 0xe8dcc0], spread = 14) {
  const r = rng(n + 5); const ps = [];
  for (let i = 0; i < n; i++) { const s = .8 + r() * 1.8; const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * .5, s), M(cols[i % cols.length])); m.castShadow = true; m.visible = false; scene.add(m); ps.push({ m, v: new THREE.Vector3((r() - .5) * spread, 8 + r() * 14, (r() - .5) * spread), s: new THREE.Vector3(r() * 6, r() * 6, r() * 6) }); }
  return (t) => ps.forEach(p => { if (t < 0) { p.m.visible = false; return; } p.m.visible = true; p.m.position.set(origin.x + p.v.x * t, Math.max(.3, origin.y + p.v.y * t - 9 * t * t), origin.z + p.v.z * t); p.m.rotation.set(p.s.x * t, p.s.y * t, p.s.z * t); });
}
function splash(scene, n, origin) {
  const r = rng(31); const ps = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.5 + r() * .6, 0), new THREE.MeshStandardMaterial({ color: i % 3 ? 0x4fc3ff : 0xe6f7ff, transparent: true, opacity: .85, flatShading: true })); m.visible = false; scene.add(m); ps.push({ m, v: new THREE.Vector3((r() - .5) * 18, 6 + r() * 12, (r() - .5) * 18) }); }
  return (t) => ps.forEach(p => { if (t < 0 || t > 1.6) { p.m.visible = false; return; } p.m.visible = true; p.m.position.set(origin.x + p.v.x * t, Math.max(.1, origin.y + p.v.y * t - 11 * t * t), origin.z + p.v.z * t); p.m.material.opacity = .85 * (1 - t / 1.6); });
}
function school(scene, x = 0, z = -8, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 34, 13, 14, 0xf2c230, 0, 6.5, 0, .2); box(g, 35, 1, 15, 0xffffff, 0, 13.3, 0, .1);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) if (!(r === 0 && (c === 2 || c === 3))) box(g, 3, 2.6, .3, M(0x9fd2ff, { roughness: .2 }), -13 + c * 5.2, 4 + r * 5, 7.05, .05);
  box(g, 5, 6, .3, 0x8a4b20, 0, 3, 7.05, .1);
  const sg = sign('SCHOOL', 12, 2.4, '#d6332f', '#ffffff'); sg.position.set(0, 10.2, 7.2); g.add(sg);
  const roof = []; if (opts.roof !== false) for (let i = 0; i < 6; i++) roof.push(box(g, 5.6, 1.2, 14, 0xd6332f, -14 + i * 5.6, 14.2, 0, .1));
  const bell = new THREE.Group(); bell.position.set(12, 14, 0); g.add(bell); box(bell, 3, 4, 3, 0xffffff, 0, 2, 0, .1); const roofT = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.5, 4), M(0xd6332f)); roofT.position.y = 5.2; roofT.rotation.y = Math.PI / 4; bell.add(roofT);
  return { g, roof };
}
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: o.fog ?? [160, 520], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.groundC ?? 0x7cc66a, 1400); patch(scene, 0, 14, 1400, 9, 0x5a5f6a, .02); for (let i = -60; i < 60; i++) patch(scene, i * 6, 14, 2.6, .35, 0xffffff, .03);
  if (o.back !== false) for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, o.backZ ?? -4, 11.5, 12 + (i * 5) % 10, 10, COLS[(i + (o.seed ?? 0)) % COLS.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 48, 13, 12 + (i * 3) % 8, 10, COLS[(i + 3) % COLS.length]);
  if (o.trees !== false) [-36, -11, 14, 39].forEach(x => tree(scene, x, 8.5, 0x4fbf5a, .8));
  return { sh, scene };
}
function waterTower(scene, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const top = new THREE.Group(); g.add(top);
  [[-3, -3], [3, -3], [-3, 3], [3, 3]].forEach(([a, b]) => box(top, .6, 16, .6, 0x8d6e63, a, 8, b, .05));
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 7, 24), M(0x8ecae6)); tank.position.y = 19.5; tank.castShadow = true; top.add(tank);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(5.4, 3, 24), M(0x2f7bd8)); cap.position.y = 24.5; cap.castShadow = true; top.add(cap);
  const sg = sign('WATER', 6, 1.6, '#2f7bd8', '#ffffff'); sg.position.set(0, 19.5, 5.1); top.add(sg);
  return { g, top };
}
function heli(scene) {
  const g = new THREE.Group(); scene.add(g);
  const body = rbox(7, 3.6, 3.6, 0x2850b8, .9); body.position.y = 0; g.add(body); box(g, 3, 2.2, 3.7, M(0x9fd2ff, { roughness: .2 }), 2.4, .5, 0, .4);
  box(g, 7, .9, .9, 0x2850b8, -6, .6, 0, .2); box(g, .4, 2.6, .9, 0xffffff, -9.3, 1.6, 0, .1);
  [-1.2, 1.2].forEach(z => box(g, 6, .3, .3, 0x222222, 0, -2.4, z, .05));
  const sg = sign('POLICE', 4, 1.1, '#2850b8', '#ffffff', { border: 'rgba(0,0,0,0)' }); sg.position.set(-.8, -.2, 1.85); g.add(sg);
  const rotor = new THREE.Group(); rotor.position.set(0, 2.4, 0); g.add(rotor); box(rotor, 18, .15, .8, 0x222222, 0, 0, 0, .05); box(rotor, .8, .15, 18, 0x222222, 0, 0, 0, .05);
  const lt = box(g, .9, .4, .9, M(0xff2020, { emissive: 0xff0000, emissiveIntensity: 2 }), 0, 2, 0, .1);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(5, 22, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff6c0, transparent: true, opacity: .18, side: THREE.DoubleSide, depthWrite: false })); beam.position.set(2, -12, 0); g.add(beam);
  return { g, rotor, lt, beam };
}
function skateboard(parent) { const b = new THREE.Group(); parent.add(b); box(b, 1.4, .15, 3.6, 0xff4f9a, 0, .45, 0, .08); [[-.5, -1.2], [.5, -1.2], [-.5, 1.2], [.5, 1.2]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .2, 10), M(0xffd23a)); w.rotation.z = Math.PI / 2; w.position.set(x, .22, z); b.add(w); }); return b; }
function riverBridge(scene, o = {}) {
  const river = new THREE.Mesh(new THREE.PlaneGeometry(1400, 36), new THREE.MeshStandardMaterial({ color: 0x3f8fd8, roughness: .3, metalness: .1 })); river.rotation.x = -Math.PI / 2; river.position.set(0, .08, 0); scene.add(river);
  [-18.5, 18.5].forEach(z => box(scene, 1400, 1, 1.5, 0x9a8f80, 0, .3, z, .05));
  const L = new THREE.Group(), Rg = new THREE.Group(); L.position.set(0, 6, -18); Rg.position.set(0, 6, 18); scene.add(L); scene.add(Rg);
  box(L, 10, 1.2, 18, 0x8d6e63, 0, 0, 9, .1); box(Rg, 10, 1.2, 18, 0x8d6e63, 0, 0, -9, .1);
  [-4.8, 4.8].forEach(x => { box(L, .4, 1.6, 18, 0x6d4c41, x, 1.3, 9, .05); box(Rg, .4, 1.6, 18, 0x6d4c41, x, 1.3, -9, .05); });
  [-6, 6].forEach(z => box(scene, 2, 6, 2, 0x777777, 0, 2.6, z * 2.2, .1));
  const crack = box(scene, 10.2, .2, .5, M(0x111111), 0, 6.65, 0, .02);
  return { L, Rg, crack, river };
}

// ======================= SHOTS =======================
// 1 HOOK – giant Noah's head bursts through the school roof, kids stare up
S(0, 1.5, () => {
  const { sh, scene } = town({ seed: 1, shadow: 60, backZ: -40 }); const camera = sh.camera; const sc = school(scene, 0, -10, { roof: false }); const n = noah('shock'); n.g.scale.setScalar(G); n.g.position.set(0, 0, -10); scene.add(n.g);
  const db = debris(scene, 40, new THREE.Vector3(0, 15, -8)); const ks = [-6, -2, 3, 7].map((x, i) => { const c = kid('shock'); c.g.position.set(x * 1.4, 0, 6 + (i % 2) * 2); c.g.rotation.y = Math.PI; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    idlePose(n, T, .4); n.armL.rotation.z = -1.0; n.armR.rotation.z = 1.0; db(T + .05); ks.forEach((c, i) => { idlePose(c, T + i, .2); c.head.rotation.x = -.4; c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
    const k = easeOut(seg(T, 0, 1.5)); look(camera, lerp(3, 1, k), lerp(2, 3, k), lerp(24, 19, k), 0, lerp(17, 20, k), -10, .25, T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'TALLER THAN SCHOOL!', '#ffd23a', .13, true), punch: 0, speed: .6, vignette: .2 };
  } };
});
// 2 his giant face from close – shock
S(1.5, 2.6, () => {
  const { sh, scene } = town({ seed: 2, shadow: 60, backZ: -40 }); const camera = sh.camera; school(scene, 0, -10, { roof: false }); const n = noah('shock'); n.g.scale.setScalar(G); n.g.position.set(0, 0, -10); scene.add(n.g); const db = debris(scene, 24, new THREE.Vector3(0, 15, -8));
  return { ...sh, update(T) {
    idlePose(n, T, .3); n.head.rotation.y = Math.sin(T * 3) * .3; db(T - 1.5 + .6);
    const k = ease(seg(T, 1.5, 2.6)); look(camera, lerp(-8, -4, k), 19, lerp(14, 8, k), 0, 21.5, -10, .15, T); sh.focus(0, 10, -10);
    return { popups: P(T, 1.55, 'GIANT KID!', '#ff2d55', .13, true), punch: 1.52, speed: .3 };
  } };
});
// 3 mystery – a red F test spinning in a spotlight, a small shadow with a red pen
S(2.6, 4.6, () => {
  const sh = makeShell({ sky: 0x141a3a, fog: [30, 120], sun: .5, hemi: .55, shadowSize: 16 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x2d3040);
  const p = paper(scene, 'F', 4); p.position.set(0, 6, 2); const r = ruby('grin'); r.g.position.set(-4.5, 0, -1); r.g.rotation.y = .5; scene.add(r.g); const pen = box(r.armR, .25, 1.8, .25, 0xe53935, 0, -2.2, .4, .05);
  const sl = new THREE.SpotLight(0xffe7a0, 400, 40, .35, .6); sl.position.set(0, 16, 10); sl.target = p; scene.add(sl);
  return { ...sh, update(T) {
    p.rotation.y = Math.sin((T - 2.6) * 2.4) * .6; p.position.y = 6 + Math.sin(T * 3) * .3; idlePose(r, T, .2); r.armR.rotation.x = -1.2;
    const c = ease(seg(T, 2.6, 4.6)); look(camera, lerp(3, 1, c), lerp(5, 6.4, c), lerp(18, 11, c), 0, 5.6, 1, 0, T); sh.focus(0, 0, 1);
    return { popups: P(T, 3.35, 'WHO GAVE THAT GRADE?', '#ff2d55', .13, true), punch: 2.62, vignette: .6 };
  } };
});
// 4 In a town where your height changes with your grades – kids of every size
S(4.6, 7.3, () => {
  const { sh, scene } = town({ seed: 4 }); const camera = sh.camera; const sizes = [.3, .55, 1, 1.7, 2.8];
  const ks = sizes.map((s, i) => { const c = kid('happy'); c.g.scale.setScalar(s); c.g.position.set(-14 + i * 7, 0, 12); scene.add(c.g); const pg = paper(c.armR, ['A+', 'A', 'B', 'D', 'F'][i], 1.2, i > 2 ? '#e53935' : '#1e9e4a'); pg.position.set(0, -2.4, .7); pg.rotation.x = 1.4; return c; });
  return { ...sh, update(T) {
    ks.forEach((c, i) => { idlePose(c, T + i, .3); c.armR.rotation.x = -1.4; });
    const sw = T > 6.0; const k = ease(seg(T, sw ? 6.0 : 4.6, sw ? 7.3 : 6.0));
    if (!sw) look(camera, 0, lerp(34, 12, k), lerp(50, 40, k), 0, 5, 10, 0, T); else look(camera, lerp(-18, -8, k), 4, lerp(24, 26, k), 0, 6, 12, 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 4.7, 'IN A TOWN...', '#ffffff', .13, true, .9).concat(P(T, 5.6, 'GRADES = HEIGHT!', '#ffd23a', .13, true)), punch: sw ? 6.0 : 4.62 };
  } };
});
// 5 Straight A's? You shrink.
S(7.3, 8.8, () => {
  const { sh, scene } = town({ seed: 5 }); const camera = sh.camera; const c = makeChar({ skin: SKINS.light, shirt: 0x8e44ad, pants: 0x2b2b2b, hair: 'bun', hairColor: 0xf2c26b, glasses: true, face: 'happy' }); c.g.position.set(0, 0, 12); scene.add(c.g);
  const pg = paper(c.armR, 'A+', 1.4, '#1e9e4a'); pg.position.set(0, -2.5, .7); pg.rotation.x = 1.5; const fx = dustSystem(scene, 16, 0xfff3a0);
  return { ...sh, update(T) {
    const s = lerp(1, .28, easeIn(seg(T, 7.6, 8.3))); c.g.scale.setScalar(s); idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.setFace(T > 8.1 ? 'shock' : 'happy'); fx(T - 8.1, 0, 12);
    const k = ease(seg(T, 7.3, 8.8)); look(camera, lerp(3, 1, k), lerp(5, 2.0, k), lerp(23, 17, k), 0, lerp(4, 1.2, k), 12, 0, T); sh.focus(0, 0, 12);
    return { popups: P(T, 7.35, 'STRAIGHT A\'S?', '#1e9e4a', .13, true, .8).concat(P(T, 8.15, 'SHRINK!', '#4fc3ff', .13, true)), punch: 8.15 };
  } };
});
// 6 Fail a test? You grow!
S(8.8, 10.5, () => {
  const { sh, scene } = town({ seed: 6 }); const camera = sh.camera; const c = makeChar({ skin: SKINS.pale, shirt: 0xff7f50, pants: 0x3b5bdb, hair: 'spiky', hairColor: 0xc0392b, face: 'happy' }); c.g.position.set(0, 0, 10); scene.add(c.g);
  const pg = paper(c.armR, 'F', 1.4); pg.position.set(0, -2.5, .7); pg.rotation.x = 1.5; const fx = dustSystem(scene, 20);
  return { ...sh, update(T) {
    const s = lerp(1, 3.6, easeOut(seg(T, 9.7, 10.4))); c.g.scale.setScalar(s); idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.setFace(T > 9.7 ? 'shock' : 'tired'); fx(T - 9.75, 0, 10);
    const k = ease(seg(T, 8.8, 10.5)); look(camera, lerp(2, 4, k), lerp(5, 10, k), lerp(20, 52, k), 0, lerp(4.5, 11, k), 10, shake(T, 9.75, .5), T); sh.focus(0, 0, 10);
    return { popups: P(T, 8.85, 'FAIL A TEST?', '#e53935', .13, true, .9).concat(P(T, 9.9, 'GROW!', '#ffd23a', .13, true)), punch: 9.9 };
  } };
});
// 7 the class genius rides a skateboard like a limo
S(10.5, 13.1, () => {
  const { sh, scene } = town({ seed: 7 }); const camera = sh.camera; const gw = new THREE.Group(); gw.scale.setScalar(.25); scene.add(gw);
  const gn = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x1d1f26, tie: 0xe53935, pants: 0x1d1f26, hair: 'tophat', glasses: true, face: 'grin' }); gw.add(gn.g); const sb = skateboard(gw); gn.g.position.y = .55;
  const feet = [0, 1].map(i => { const c = kid('neutral'); c.g.position.set(-6 + i * 12, 0, 8.5); c.g.rotation.y = Math.PI / 2; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const x = -6 + (T - 10.5) * 4; gw.position.set(x, 0, 11); gw.rotation.y = Math.PI / 2; idlePose(gn, T, .2); gn.armR.rotation.z = 2.4; gn.hips.rotation.y = .3;
    feet.forEach((c, i) => { c.g.position.x = -8 + i * 13 + (T - 10.5) * 2; runPose(c, T * 8, .6); });
    const sw = T > 12.0; const k = ease(seg(T, sw ? 12.0 : 10.5, sw ? 13.1 : 12.0));
    if (!sw) look(camera, x + lerp(4, 2.5, k), .6, 14.5, x, .8, 11, 0, T); else look(camera, x + 1.6, 1.0, 12.4, x, 1.1, 11, 0, T); sh.focus(x, 0, 11);
    return { popups: P(T, 10.8, 'CLASS GENIUS', '#b388ff', .13, true, 1.3).concat(P(T, 12.4, 'LIMO!', '#ffd23a', .13, true)), punch: sw ? 12.0 : 10.52 };
  } };
});
// 8 the principal is the size of an ant
S(13.1, 15.5, () => {
  const sh = makeShell({ sky: 0xf5ead2, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 14 }); const { scene } = sh; const camera = sh.camera; room(scene, 30, 24, 14, 0xd8c3a0, M(0x9b6b43));
  box(scene, 16, 5, 8, 0x6d3b1f, 0, 2.5, 0, .15); const np = sign('PRINCIPAL', 5, 1.2, '#1d1f26', '#ffd23a'); np.position.set(-3, 5.6, 2.6); np.rotation.x = -.3; scene.add(np);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(.9, .8, 1.9, 16), M(0xffffff)); mug.position.set(4, 5.95, 1); mug.castShadow = true; scene.add(mug); box(scene, 6, .35, .35, 0xffd23a, 1.5, 5.2, 2.6, .05);
  const pr = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x34495e, tie: 0x2f7bd8, pants: 0x34495e, hair: 'bald', mustache: true, glasses: true, face: 'angry' }); pr.g.scale.setScalar(.1); pr.g.position.set(1.4, 5, 1.6); scene.add(pr.g);
  const ant = new THREE.Group(); ant.position.set(2.2, 5.05, 1.7); scene.add(ant); [0, .14, .28].forEach((x, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(i === 1 ? .07 : .09, 10, 8), M(0x1a1a1a)); s.position.set(x, .1, 0); ant.add(s); });
  return { ...sh, update(T) {
    idlePose(pr, T, .3); pr.armR.rotation.z = 2.4 + Math.sin(T * 9) * .3; ant.position.x = 2.2 - (T - 13.1) * .08;
    const k = ease(seg(T, 13.1, 14.6)); look(camera, lerp(0, 2.2, k), lerp(11, 6.0, k), lerp(16, 4.8, k), lerp(0, 1.9, k), lerp(5, 5.35, k), lerp(0, 1.6, k), 0, T); sh.focus(0, 5, 0);
    return { popups: P(T, 13.6, 'THE PRINCIPAL', '#4fc3ff', .13, true, 1.05).concat(P(T, 14.7, 'ANT SIZE!', '#ff2d55', .13, true)), punch: T > 14.7 ? 14.7 : 13.12 };
  } };
});
// 9 Noah – perfectly normal, B's in everything
S(15.5, 18.2, () => {
  const { sh, scene } = town({ seed: 9 }); const camera = sh.camera; const n = noah('happy'); n.g.position.set(0, 0, 10); scene.add(n.g);
  const rc = sign('B  B  B  B', 4, 1.6, '#ffffff', '#2f7bd8', { border: '#2f7bd8' }); rc.position.set(0, -2.3, .7); rc.rotation.x = 1.0; n.armL.add(rc);
  return { ...sh, update(T) {
    wavePose(n, T); n.armL.rotation.x = -1.0; n.armL.rotation.z = .3; n.setFace(T > 17.1 ? 'grin' : 'happy');
    const sw = T > 17.1; const k = ease(seg(T, sw ? 17.1 : 15.5, sw ? 18.2 : 17.1));
    if (!sw) look(camera, lerp(-6, -2, k), 5, lerp(22, 16, k), 0, 4.2, 10, 0, T); else look(camera, lerp(3, 1, k), 4.4, lerp(19, 16.5, k), 0, 3.6, 10, 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 15.6, 'NOAH', '#3dd16b', .13, true, .7).concat(P(T, 16.3, 'PERFECTLY NORMAL', '#ffffff', .13, true, .85)).concat(P(T, 17.2, 'B\'S IN EVERYTHING', '#4fc3ff', .13, true)), punch: sw ? 17.1 : 15.52 };
  } };
});
// 10 Ruby – only A's, rides in his pocket
S(18.2, 21.8, () => {
  const { sh, scene } = town({ seed: 10 }); const camera = sh.camera; const n = noah('happy'); n.g.position.set(0, 0, 10); scene.add(n.g);
  const r = ruby('grin'); r.g.scale.setScalar(.16); r.g.position.set(.45, -.75, .62); n.torso.add(r.g); const ap = paper(r.armL, 'A+', 1.2, '#1e9e4a'); ap.position.set(0, -2.4, .7); ap.rotation.x = 1.5;
  return { ...sh, update(T) {
    const walk = T > 20.3; if (walk) { runPose(n, T * 7, .4); n.g.position.x = (T - 20.3) * 2; } else idlePose(n, T, .2); wavePose(r, T); r.armL.rotation.x = -1.5;
    const k = ease(seg(T, walk ? 20.3 : 18.2, walk ? 21.8 : 20.3)); const x = n.g.position.x;
    if (!walk) look(camera, lerp(1.6, .9, k), lerp(4.0, 3.2, k), lerp(14.5, 13.4, k), .45, 3.15, 10.6, 0, T); else look(camera, x + lerp(-4, -6, k), 5, 20, x, 3.6, 10, 0, T); sh.focus(x, 0, 10);
    return { popups: P(T, 18.85, 'RUBY', '#ff5fa2', .13, true, .95).concat(P(T, 19.85, 'ONLY A\'S!', '#1e9e4a', .13, true, 1.2)).concat(P(T, 21.05, 'POCKET RIDE!', '#ffd23a', .13, true)), punch: walk ? 20.3 : 18.22 };
  } };
});
// 11 one day – the teacher lets Ruby grade the math tests
S(21.8, 24.6, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 16 }); const { scene } = sh; const camera = sh.camera; room(scene, 30, 22, 14, 0xffe3b3, M(0xc98d5a));
  picture(scene, 0, 8, -10.9, 14, 6, g => { g.fillStyle = '#1f4d3a'; g.fillRect(0, 0, 256, 110); g.fillStyle = '#fff'; g.font = `700 40px ${FONT}`; g.textAlign = 'center'; g.fillText('MATH TEST', 128, 45); g.fillText('GRADER: RUBY', 128, 92); });
  box(scene, 12, 4, 5, 0x8d5a3b, 0, 2, 0, .1); for (let i = 0; i < 12; i++) { const p = paper(scene, '', 2.2); p.rotation.x = -Math.PI / 2; p.rotation.z = i * .2; p.position.set(-2.5, 4.05 + i * .07, .3); }
  const t = makeChar({ skin: SKINS.light, shirt: 0x8e44ad, pants: 0x2b2b2b, hair: 'bun', hairColor: 0x5a3825, glasses: true, face: 'happy' }); t.g.position.set(-5, 0, -4); t.g.rotation.y = .5; scene.add(t.g);
  const r = ruby('grin'); r.g.scale.setScalar(.2); r.g.position.set(1, 4, .8); scene.add(r.g); box(r.armR, .3, 2.6, .3, 0xe53935, 0, -2.6, .5, .05);
  return { ...sh, update(T) {
    idlePose(t, T, .3); t.armR.rotation.x = -1.2; idlePose(r, T, .3); r.armR.rotation.x = -1.0 + Math.sin(T * 12) * .3;
    const sw = T > 23.0; const k = ease(seg(T, sw ? 23.0 : 21.8, sw ? 24.6 : 23.0));
    if (!sw) look(camera, lerp(6, 3, k), 9, lerp(20, 16, k), -1, 4, 0, 0, T); else look(camera, lerp(2.4, 1.8, k), 5, lerp(3.6, 2.8, k), .6, 4.4, .8, 0, T); sh.focus(0, 4, 0);
    return { popups: P(T, 21.9, 'ONE DAY...', '#ffffff', .13, true, 1.0).concat(P(T, 23.1, 'RUBY GRADES THE TESTS', '#ff5fa2', .13, true)), punch: sw ? 23.0 : 21.82 };
  } };
});
// 12 Noah gets his test back... a big red F
S(24.6, 27.3, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 16 }); const { scene } = sh; const camera = sh.camera; room(scene, 30, 22, 14, 0xffe3b3, M(0xc98d5a));
  const n = noah('happy'); n.g.position.set(0, 0, 2); scene.add(n.g); box(scene, 5, 3.4, 3, 0xd9a05b, 0, 1.7, 4.2, .1);
  const p = paper(scene, 'F', 2.4);
  return { ...sh, update(T) {
    holdPose(n, T); const flip = easeOut(seg(T, 26.4, 26.7)); p.position.set(0, 5.2, 4.6); p.rotation.set(-.25, Math.PI * (1 - flip), 0); n.setFace(T > 26.6 ? 'shock' : 'happy');
    const sw = T > 26.5; const k = ease(seg(T, sw ? 26.5 : 24.6, sw ? 27.3 : 26.5));
    if (!sw) look(camera, lerp(-6, -3, k), 7, lerp(16, 13, k), 0, 4.8, 2, 0, T); else look(camera, 0, 5.4, lerp(10, 8.2, k), 0, 5.2, 4.6, shake(T, 26.6, .15), T); sh.focus(0, 0, 2);
    return { popups: P(T, 24.7, 'NOAH GETS...', '#ffffff', .13, true, 1.6).concat(P(T, 26.6, 'BIG RED F!', '#e53935', .13, true)), punch: sw ? 26.6 : 24.62, vignette: T < 26.5 ? .35 : 0 };
  } };
});
// 13a he grows inside the classroom – desks fly, his head hits the ceiling
S(27.3, 28.7, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 18 }); const { scene } = sh; const camera = sh.camera; room(scene, 34, 26, 14, 0xffe3b3, M(0xc98d5a));
  picture(scene, 0, 8, -12.9, 14, 6, g => { g.fillStyle = '#1f4d3a'; g.fillRect(0, 0, 256, 110); g.fillStyle = '#fff'; g.font = `700 44px ${FONT}`; g.textAlign = 'center'; g.fillText('MATH TEST', 128, 60); });
  const n = noah('shock'); n.g.position.set(0, 0, -2); scene.add(n.g); const desks = [-8, 8, -8, 8].map((x, i) => box(scene, 4, 2.6, 2.4, 0xd9a05b, x, 1.3, -4 + Math.floor(i / 2) * 6, .1));
  const ks = [-9, 9].map(x => { const c = kid('shock'); c.g.position.set(x, 0, 4); c.g.rotation.y = x < 0 ? .7 : -.7; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const s = lerp(1, 2.35, easeOut(seg(T, 27.4, 28.6))); n.g.scale.setScalar(s); idlePose(n, T, .3); n.armL.rotation.z = -.9; n.armR.rotation.z = .9;
    desks.forEach((d, i) => { const u = seg(T, 27.7, 28.4); d.position.x = (i % 2 ? 8 : -8) * (1 + u * .5); d.rotation.z = (i % 2 ? -1 : 1) * u * 1.2; }); ks.forEach((c, i) => { idlePose(c, T + i, .2); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
    const k = ease(seg(T, 27.3, 28.7)); look(camera, lerp(3, 1, k), lerp(5, 4, k), lerp(18, 24, k), 0, lerp(5, 8.5, k), -2, .12, T); sh.focus(0, 0, 0);
    return { popups: P(T, 27.4, 'GROWING!', '#ffd23a', .13, true), punch: 27.32 };
  } };
});
// 13b outside – his head smashes through the roof
S(28.7, 30.4, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [160, 520], sun: 2.6, hemi: 1.25, shadowSize: 50 }); const { scene } = sh; const camera = sh.camera;
  ground(scene, 0x7cc66a, 1400); patch(scene, 0, 14, 1400, 9, 0x5a5f6a, .02); for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, -40, 13, 12 + (i * 3) % 8, 10, COLS[(i + 3) % COLS.length]);
  const sc = school(scene, 0, -6); const n = noah('shock'); n.g.position.set(0, 0, -6); scene.add(n.g); const db = debris(scene, 46, new THREE.Vector3(0, 15, -6));
  const ks = [-8, -3, 4, 9].map(x => { const c = kid('shock'); c.g.position.set(x, 0, 12); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const s = lerp(2.35, G, easeOut(seg(T, 28.8, 29.7))); n.g.scale.setScalar(s); idlePose(n, T, .3); n.armL.rotation.z = -.9; n.armR.rotation.z = .9;
    const hit = T > 29.62; sc.roof.forEach((r, i) => r.visible = !(hit && i > 1 && i < 4)); db(hit ? T - 29.62 : -1); ks.forEach((c, i) => { idlePose(c, T + i, .2); c.head.rotation.x = -.3; c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; });
    const k = ease(seg(T, 28.7, 30.4)); look(camera, lerp(-6, -2, k), lerp(5, 8, k), lerp(34, 42, k), 0, lerp(11, 16, k), -6, shake(T, 29.62, .9, .8), T); sh.focus(0, 0, 0);
    return { popups: P(T, 29.62, 'SMASH!', '#ff2d55', .13, true), punch: hit ? 29.62 : 28.72, speed: hit ? .5 : 0 };
  } };
});
// 14 CTA comment – giant Noah looks down and points at the viewer
S(30.4, 32.9, () => {
  const { sh, scene } = town({ seed: 14, shadow: 60, back: false }); const camera = sh.camera; for (let i = 0; i < 10; i++) building(scene, -60 + i * 13, -30, 11.5, 12 + (i * 5) % 10, 10, COLS[(i + 2) % COLS.length]);
  const n = noah('grin'); n.g.scale.setScalar(G); n.g.position.set(0, 0, -6); scene.add(n.g);
  return { ...sh, update(T) {
    pointPose(n, T); n.head.rotation.x = .25;
    const k = ease(seg(T, 30.4, 32.9)); look(camera, lerp(-6, 4, k), lerp(10, 12, k), lerp(46, 40, k), 0, lerp(15, 17, k), -6, 0, T); sh.focus(0, 0, -6);
    return { cta: { kind: 'comment', t0: 30.45, text: 'COMMENT "GIANT"', sub: 'would you fail on purpose?' }, popups: P(T, 31.75, 'FAIL ON PURPOSE?', '#ffd23a', .13, true), punch: 30.42 };
  } };
});
// 15 Noah panics and runs through town (buildings up to his knees)
S(32.9, 34.6, () => {
  const { sh, scene } = town({ seed: 15, shadow: 70, front: false }); const camera = sh.camera; const n = noah('shock'); n.g.scale.setScalar(G); n.g.rotation.y = Math.PI / 2; scene.add(n.g);
  const cars = [0, 1, 2].map(i => { const g = new THREE.Group(); scene.add(g); vehicle(g, [0xe94b3c, 0x2f7bd8, 0xf2c230][i], 8); g.position.set(-20 + i * 22, 0, 22); return g; }); const dust = dustSystem(scene, 18, 0xd9cbb0);
  return { ...sh, update(T) {
    const x = -20 + (T - 32.9) * 22; n.g.position.set(x, 0, 12); panicRun(n, T, 11);
    cars.forEach((g, i) => g.position.y = Math.abs(Math.sin(T * 11 + i)) * .8); dust((T - 32.9) % .7 * 1.7, x, 12);
    const k = ease(seg(T, 32.9, 34.6)); look(camera, x + 26, lerp(10, 14, k), 74, x, 17, 10, .3, T); sh.focus(x, 0, 12);
    return { popups: P(T, 33.35, 'PANIC!', '#ff2d55', .13, true), punch: 32.92, speed: .6 };
  } };
});
// 16 every step shakes the town – giant feet slam right next to the camera
S(34.6, 36.2, () => {
  const { sh, scene } = town({ seed: 16, shadow: 60, backZ: -60, front: false }); const camera = sh.camera; const n = noah('shock'); n.g.scale.setScalar(G); scene.add(n.g); const dust = dustSystem(scene, 22, 0xd9cbb0);
  const cars = [-8, 8].map((x, i) => { const g = new THREE.Group(); scene.add(g); vehicle(g, i ? 0x3dd16b : 0xff7f50, 8); g.position.set(x, 0, 30); g.rotation.y = Math.PI / 2; return g; });
  const ppl = [-9, 9].map(x => { const c = kid('shock'); c.g.position.set(x, 0, 34); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const z = -24 + (T - 34.6) * 18; n.g.position.set(0, 0, z); runPose(n, T * 7.5, 1); n.armL.rotation.z = -1.4; n.armR.rotation.z = 1.4;
    const step = [34.8, 35.5].some(s => T > s && T < s + .35); cars.forEach((g, i) => g.position.y = step ? Math.abs(Math.sin(T * 30 + i)) * 1.6 : 0); ppl.forEach((c, i) => { idlePose(c, T + i); c.g.position.y = step ? Math.abs(Math.sin(T * 25 + i)) * 1.0 : 0; c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
    dust(T > 35.5 ? T - 35.5 : T - 34.8, 0, z + 6); const sk = shake(T, 34.8, .9, .4) + shake(T, 35.5, 1.1, .45);
    look(camera, 0, 2.2, 48, 0, 12, z, sk, T); sh.focus(0, 0, z + 10);
    return { popups: P(T, 34.8, 'BOOM!', '#ffd23a', .13, true, .6).concat(P(T, 35.5, 'BOOM!!', '#ff2d55', .13, true)), punch: T > 35.5 ? 35.5 : 34.8 };
  } };
});
// 17 he knocks over the water tower – splash!
S(36.2, 37.8, () => {
  const { sh, scene } = town({ seed: 17, shadow: 60, backZ: -30, front: false }); const camera = sh.camera; const wt = waterTower(scene, 6, 8); const n = noah('shock'); n.g.scale.setScalar(G); n.g.rotation.y = Math.PI / 2; scene.add(n.g); const sp = splash(scene, 60, new THREE.Vector3(22, 2, 8));
  return { ...sh, update(T) {
    const x = -30 + (T - 36.2) * 20; n.g.position.set(x, 0, 2); panicRun(n, T, 11);
    const tip = easeIn(seg(T, 36.85, 37.45)); wt.g.rotation.z = -tip * 1.45; sp(T - 37.45);
    const k = ease(seg(T, 36.2, 37.8)); look(camera, lerp(-4, 10, k), 8, 62, lerp(0, 12, k), 13, 4, shake(T, 37.45, .9, .5), T); sh.focus(4, 0, 6);
    return { popups: P(T, 36.3, 'WATER TOWER!', '#4fc3ff', .13, true, 1.1).concat(P(T, 37.45, 'SPLASH!', '#ffffff', .13, true)), punch: T > 37.45 ? 37.45 : 36.22, speed: .3 };
  } };
});
// 18 a police helicopter chases him
S(37.8, 39.7, () => {
  const { sh, scene } = town({ seed: 18, shadow: 70, sky: 0x8ccbf0, backZ: -40 }); const camera = sh.camera; const h = heli(scene); const n = noah('shock'); n.g.scale.setScalar(G); n.g.rotation.y = Math.PI / 2; scene.add(n.g);
  return { ...sh, update(T) {
    const x = (T - 37.8) * 16; n.g.position.set(x + 30, 0, -10); panicRun(n, T, 10); h.g.position.set(x + 4, 24 + Math.sin(T * 3), 18); h.g.rotation.z = -.18; h.rotor.rotation.y = T * 40; h.lt.material.emissive.setHex(Math.sin(T * 20) > 0 ? 0xff0000 : 0x0040ff);
    const k = ease(seg(T, 37.8, 39.7)); look(camera, x + lerp(-14, -8, k), 22, 44, x + 12, 20, 6, .15, T); sh.focus(x + 20, 0, 0);
    return { popups: P(T, 38.1, 'POLICE HELICOPTER!', '#4fc3ff', .13, true), punch: 37.82, speed: .3 };
  } };
});
// 19 CTA follow – Noah runs toward the camera pointing, helicopter behind
S(39.7, 42.0, () => {
  const { sh, scene } = town({ seed: 19, shadow: 70, back: false }); const camera = sh.camera; for (let i = 0; i < 14; i++) building(scene, -84 + i * 13, -120, 11.5, 14 + (i * 5) % 10, 10, COLS[i % COLS.length]); const h = heli(scene); const n = noah('grin'); n.g.scale.setScalar(G); scene.add(n.g);
  return { ...sh, update(T) {
    const z = -70 + (T - 39.7) * 12; n.g.position.set(0, 0, z); runPose(n, T * 6, .8); n.armR.rotation.x = -1.6; n.armR.rotation.z = 0; h.g.position.set(12, 30 + Math.sin(T * 3), z - 22); h.g.rotation.y = -Math.PI / 2; h.rotor.rotation.y = T * 40; h.lt.material.emissive.setHex(Math.sin(T * 20) > 0 ? 0xff0000 : 0x0040ff);
    look(camera, 4, 14, z + 62, 0, 17, z, .08, T); sh.focus(0, 0, z);
    return { cta: { kind: 'follow', t0: 39.75, text: 'FOLLOW NOW!', sub: 'part 2 is even bigger' }, popups: P(T, 41.35, 'EVEN BIGGER!', '#ffd23a', .13, true), punch: 39.72, speed: .3 };
  } };
});
// 20 but then... crack! the old bridge breaks
S(42.0, 44.5, () => {
  const { sh, scene } = town({ seed: 20, back: false, front: false, trees: false, groundC: 0x6fbf5a }); const camera = sh.camera; const rb = riverBridge(scene); [-40, -26, 26, 40].forEach(x => tree(scene, x, -30, 0x4fbf5a, 1)); for (let i = 0; i < 8; i++) building(scene, -60 + i * 17, -70, 12, 12 + (i * 5) % 9, 10, COLS[i % COLS.length]);
  const db = debris(scene, 12, new THREE.Vector3(0, 4, 0), [0x8d6e63, 0x6d4c41, 0x777777], 8); const sp = splash(scene, 40, new THREE.Vector3(0, .5, 0));
  return { ...sh, update(T) {
    const br = easeIn(seg(T, 43.9, 44.4)); rb.L.rotation.x = br * .55; rb.Rg.rotation.x = -br * .55; rb.crack.visible = T > 42.8 && T < 43.9; rb.crack.scale.x = 1 + Math.sin(T * 30) * .05; db(T > 43.9 ? T - 43.9 : -1); sp(T - 44.2);
    const sw = T > 42.8; const k = ease(seg(T, sw ? 42.8 : 42.0, sw ? 44.5 : 42.8));
    if (!sw) look(camera, lerp(40, 34, k), 18, lerp(30, 26, k), 0, 4, 0, 0, T); else look(camera, lerp(16, 12, k), 9, lerp(14, 12, k), 0, 6, 0, shake(T, 42.8, .4) + shake(T, 43.9, .7), T); sh.focus(0, 0, 0);
    return { popups: P(T, 42.05, 'BUT THEN...', '#ffffff', .13, true, .75).concat(P(T, 42.8, 'CRACK!', '#ff2d55', .13, true, 1.1)).concat(P(T, 43.9, 'BRIDGE BREAKS!', '#ffd23a', .13, true)), punch: T > 43.9 ? 43.9 : T > 42.8 ? 42.8 : 42.02, vignette: T < 42.8 ? .3 : 0 };
  } };
});
// 21 the tiny genius school bus rolls toward the river
S(44.5, 47.2, () => {
  const { sh, scene } = town({ seed: 21, back: false, front: false, trees: false, groundC: 0x6fbf5a }); const camera = sh.camera; const rb = riverBridge(scene); rb.L.rotation.x = .55; rb.Rg.rotation.x = -.55; rb.crack.visible = false;
  const bus = new THREE.Group(); scene.add(bus); vehicle(bus, 0xf2c230, 14, true); bus.scale.setScalar(.35); const bs = sign('GENIUS SCHOOL', 9, 1.4, '#1d1f26', '#ffd23a'); bs.position.set(0, 2.6, 1.9); bus.children[0].add(bs);
  const kids = [0, 1, 2, 3].map(i => { const c = kid('shock'); c.g.scale.setScalar(.45); c.g.position.set(-4.6 + i * 2.1, 2.1, 0); c.legL.visible = c.legR.visible = false; bus.children[0].add(c.g); return c; });
  return { ...sh, update(T) {
    const u = easeIn(seg(T, 44.5, 47.2)); const z = lerp(-38, -10, u); bus.position.set(0, 6.6 + Math.abs(Math.sin(T * 14)) * .05 - (z > -18 ? (z + 18) * .55 * Math.sin(.55) : 0), z); bus.rotation.y = -Math.PI / 2; bus.rotation.z = z > -18 ? -.5 : 0;
    kids.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
    const sw = T > 46.0; const k = ease(seg(T, sw ? 46.0 : 44.5, sw ? 47.2 : 46.0));
    if (!sw) look(camera, 4, 8.2, z + lerp(9, 7, k), 0, 7.4, z, .05, T); else look(camera, lerp(14, 10, k), 5, 4, 0, 6, z, .1, T); sh.focus(0, 0, z);
    return { popups: P(T, 44.75, 'TINY GENIUS BUS!', '#ffd23a', .13, true, 1.25).concat(P(T, 46.05, 'THE RIVER!', '#4fc3ff', .13, true)), punch: sw ? 46.0 : 44.52, speed: .4 };
  } };
});
// 22 Noah dives... and catches the bus with one hand!
S(47.2, 50.2, () => {
  const { sh, scene } = town({ seed: 22, back: false, front: false, trees: false, groundC: 0x6fbf5a, shadow: 70 }); const camera = sh.camera; const rb = riverBridge(scene); rb.L.rotation.x = .55; rb.Rg.rotation.x = -.55; rb.crack.visible = false;
  for (let i = 0; i < 8; i++) building(scene, -60 + i * 17, -80, 12, 12 + (i * 5) % 9, 10, COLS[i % COLS.length]);
  const bus = new THREE.Group(); scene.add(bus); vehicle(bus, 0xf2c230, 14, true); bus.scale.setScalar(.35);
  const n = noah('determined'); n.g.scale.setScalar(G); scene.add(n.g); const hand = new THREE.Vector3(); const sp = splash(scene, 50, new THREE.Vector3(0, .5, 4));
  return { ...sh, update(T) {
    const d = easeOut(seg(T, 47.3, 48.3)); n.g.position.set(lerp(-46, -14, d), Math.sin(d * Math.PI) * 9, 0); n.g.rotation.set(0, Math.PI / 2, 0); if (T < 48.3) runPose(n, T * 6, .6); else resetPose(n);
    n.hips.rotation.x = .45 * d; n.armR.rotation.x = -.9; n.armR.rotation.z = 0; n.armL.rotation.z = -1.6 * d;
    n.g.updateMatrixWorld(true); n.armR.localToWorld(hand.set(0, -2.2, 0));
    if (T < 48.3) { const f = easeIn(seg(T, 47.2, 48.3)); bus.position.set(lerp(0, hand.x, f), lerp(6.8, hand.y + .8, f), lerp(-4, hand.z, f)); bus.rotation.set(0, -Math.PI / 2, -.5 - f * .8); } else { bus.position.copy(hand); bus.position.y += .8; bus.rotation.set(0, Math.PI / 2, Math.sin(T * 6) * .05); }
    sp(T - 48.3); n.setFace(T > 49.4 ? 'grin' : 'determined');
    const sw = T > 48.9; const k = ease(seg(T, sw ? 48.9 : 47.2, sw ? 50.2 : 48.9));
    if (!sw) look(camera, lerp(-20, -12, k), 11, 64, lerp(-24, -10, k), 10, 0, shake(T, 48.3, .6), T); else look(camera, hand.x + lerp(9, 7, k), hand.y + 4, hand.z + lerp(20, 17, k), hand.x - 2, hand.y + 2, hand.z, 0, T); sh.focus(-10, 0, 0);
    return { popups: P(T, 47.3, 'DIVE!', '#ff2d55', .13, true, 1.0).concat(P(T, 48.35, 'CATCH!', '#ffd23a', .13, true, 1.1)).concat(P(T, 49.5, 'ONE HAND!', '#3dd16b', .13, true)), punch: T > 48.3 ? 48.3 : 47.22, speed: T < 48.3 ? .6 : 0 };
  } };
});
// 23 the whole town cheers
S(50.2, 51.7, () => {
  const { sh, scene } = town({ seed: 23, shadow: 60, sky: 0xffd6a8, backZ: -30 }); const camera = sh.camera; const n = noah('grin'); n.g.scale.setScalar(G); n.g.position.set(0, 0, -6); scene.add(n.g);
  const crowd = []; for (let i = 0; i < 10; i++) { const c = i % 4 === 0 ? cop('grin') : kid('grin'); c.g.position.set(-14 + (i % 5) * 7, 0, 14 + Math.floor(i / 5) * 4); scene.add(c.g); crowd.push(c); } const cf = confettiSystem(scene, 70, new THREE.Vector3(0, 14, 10));
  return { ...sh, update(T) {
    cheerPose(n, T); crowd.forEach((c, i) => cheerPose(c, T + i)); cf(T - 50.2);
    const k = ease(seg(T, 50.2, 51.7)); look(camera, lerp(-10, 6, k), 6, lerp(40, 38, k), 0, 13, -2, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 50.3, 'HERO!', '#ffd23a', .13, true), punch: 50.22 };
  } };
});
// 24 Ruby climbs onto his shoulder (whisper)
S(51.7, 53.9, () => {
  const { sh, scene } = town({ seed: 24, shadow: 40, sky: 0xffc9a0, sun: 1.8 }); const camera = sh.camera; const n = noah('happy'); n.g.position.set(0, 0, 10); scene.add(n.g); const r = ruby('grin'); r.g.scale.setScalar(.16); n.hips.add(r.g);
  return { ...sh, update(T) {
    idlePose(n, T, .2); n.head.rotation.y = .35; const u = ease(seg(T, 51.8, 53.1)); r.g.position.set(lerp(.9, .75, u), lerp(.3, 2.05, u), lerp(.52, 0, u)); r.g.rotation.y = u > .9 ? -.6 : 0; runPose(r, T * 10, u < 1 ? .6 : 0); if (u >= 1) wavePose(r, T);
    const k = ease(seg(T, 51.7, 53.9)); look(camera, lerp(2.6, 2.0, k), lerp(4.0, 4.6, k), lerp(14.6, 13.4, k), .6, lerp(3.4, 4.2, k), 10, 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 51.8, 'RUBY...', '#ff5fa2', .13, true, 1.1).concat(P(T, 52.95, 'ON HIS SHOULDER', '#ffffff', .13, true)), punch: 51.72, vignette: .5 };
  } };
});
// 25 flashback: that morning she saw the crack – then she wrote the F on purpose
S(53.9, 57.9, () => {
  const { sh, scene } = town({ seed: 25, back: false, front: false, trees: false, groundC: 0x6fbf5a, sky: 0xffb38a, sun: 1.6 }); const camera = sh.camera; const rb = riverBridge(scene); rb.crack.material.emissive = new THREE.Color(0xff2020); rb.crack.material.emissiveIntensity = 1.5;
  const r = ruby('shock'); r.g.position.set(1, 6.6, -6); r.g.rotation.y = .15; scene.add(r.g);
  const d = new THREE.Group(); d.position.set(0, -50, 0); scene.add(d); box(d, 14, 4, 6, 0x8d5a3b, 0, 2, 0, .1); const p = paper(d, 'F', 3.2); p.rotation.x = -Math.PI / 2 + .25; p.position.set(1.6, 4.3, .5); const r2 = ruby('grin'); r2.g.scale.setScalar(.3); r2.g.position.set(-1.5, 4, .6); d.add(r2.g); box(r2.armR, .3, 2.6, .3, 0xe53935, 0, -2.6, .5, .05);
  return { ...sh, update(T) {
    idlePose(r, T, .2); r.armR.rotation.x = -1.5; idlePose(r2, T, .2); r2.armR.rotation.x = -1.3 + Math.sin(T * 14) * .3; rb.crack.material.emissiveIntensity = 1 + Math.sin(T * 10) * .8;
    const sw = T > 55.9; const k = ease(seg(T, sw ? 55.9 : 53.9, sw ? 57.9 : 55.9));
    if (!sw) look(camera, lerp(6, 4, k), lerp(11, 10, k), lerp(10, 7, k), 1, 7.8, -3, 0, T); else look(camera, -.5, -50 + lerp(9.5, 8.5, k), lerp(10, 8.5, k), 0, -50 + 4.3, .5, 0, T); sh.focus(0, sw ? -50 : 0, 0);
    return { popups: P(T, 54.0, 'THAT MORNING...', '#ffffff', .13, true, .8).concat(P(T, 54.8, 'SHE SAW THE CRACK!', '#ff2d55', .13, true, 1.1)).concat(P(T, 56.85, 'F ON PURPOSE!', '#ffd23a', .13, true)), punch: T > 56.85 ? 56.85 : sw ? 55.9 : 53.92, vignette: .45 };
  } };
});
// 26 end – giant Noah at sunset with Ruby on his shoulder, holding the tiny bus
S(57.9, 64.0, () => {
  const { sh, scene } = town({ seed: 26, shadow: 60, sky: 0xffc9a0, sun: 2.0, backZ: -40, front: false }); const camera = sh.camera; const n = noah('grin'); n.g.scale.setScalar(G); n.g.position.set(0, 0, -4); scene.add(n.g); const r = ruby('grin'); r.g.scale.setScalar(.16); r.g.position.set(.75, 2.05, 0); n.hips.add(r.g);
  const bus = new THREE.Group(); vehicle(bus, 0xf2c230, 14, true); bus.scale.setScalar(.35 / G); bus.position.set(0, -2.6, .6); n.armL.add(bus);
  return { ...sh, update(T) {
    idlePose(n, T, .3); n.armL.rotation.x = -1.3; n.armL.rotation.z = .2; n.armR.rotation.z = 2.5 + Math.sin(T * 6) * .25; wavePose(r, T);
    const u = ease(seg(T, 57.9, 64)); look(camera, lerp(-18, 14, u), lerp(14, 18, u), lerp(46, 44, u), 0, 15, -4, 0, T); sh.focus(0, 0, 0);
    return { endcard: T - 60.1, popups: P(T, 58.2, 'WOULD YOU FAIL?', '#ffd23a', .3, false, 5.8), punch: 57.92 };
  } };
});
