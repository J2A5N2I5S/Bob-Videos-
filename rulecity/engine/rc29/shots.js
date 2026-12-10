// RC29 – In a town where every wish you say out loud comes true, but backwards (Mila wishes "no more homework", the school floats away, hot-air balloon chase – Mrs. Grumble made the same wish). Timed to rc29/words.json (voice atempo 1.12)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, dustSystem, picture } from '../kit.js';

export const TOTAL = 68.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.2;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
const MILA = { skin: SKINS.light, shirt: 0xffd23a, pants: 0x3b5bdb, hair: 'long', hairColor: 0xc0392b, shoes: 0xff5fa2, face: 'happy' };
const GRUM = { skin: SKINS.pale, shirt: 0x6d4c41, vest: 0x34495e, pants: 0x2b2b2b, hair: 'bun', hairColor: 0x9a9a9a, glasses: true, face: 'angry' };

// ---------- characters ----------
function mila(f = 'happy') { const c = makeChar({ ...MILA, face: f }); box(c.torso, 1.2, .5, .12, 0xff5fa2, 0, .2, .53, .04); return c; }
function grumble(f = 'angry') { return makeChar({ ...GRUM, face: f }); }
function kid(f = 'shock') { return randomChar(f); }
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.armR.rotation.z = .15 + Math.sin(T * 8) * .05; }
function upPose(c, T) { idlePose(c, T, .2); c.head.rotation.x = -.45; c.armR.rotation.z = 2.7; c.armR.rotation.x = -.3; }
function shoutPose(c, T) { resetPose(c); const s = Math.sin(T * 16); c.armL.rotation.z = -2.5 - s * .2; c.armR.rotation.z = 2.5 + s * .2; c.head.rotation.x = -.2; c.hips.position.y = 2 + Math.abs(s) * .3; }
function shockPose(c, T) { idlePose(c, T, .2); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; }

// ---------- props ----------
function school(parent, x = 0, z = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, 34, 13, 14, 0xf2c230, 0, 6.5, 0, .2); box(g, 35, 1, 15, 0xffffff, 0, 13.3, 0, .1);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) if (!(r === 0 && (c === 2 || c === 3))) box(g, 3, 2.6, .3, M(0x9fd2ff, { roughness: .2 }), -13 + c * 5.2, 4 + r * 5, 7.05, .05);
  box(g, 5, 6, .3, 0x8a4b20, 0, 3, 7.05, .1);
  const sg = sign('SCHOOL', 12, 2.4, '#d6332f', '#ffffff'); sg.position.set(0, 10.2, 7.2); g.add(sg);
  for (let i = 0; i < 6; i++) box(g, 5.6, 1.2, 14, 0xd6332f, -14 + i * 5.6, 14.2, 0, .1);
  const bell = new THREE.Group(); bell.position.set(12, 14, 0); g.add(bell); box(bell, 3, 4, 3, 0xffffff, 0, 2, 0, .1); const roofT = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.5, 4), M(0xd6332f)); roofT.position.y = 5.2; roofT.rotation.y = Math.PI / 4; bell.add(roofT);
  return g;
}
// flying school = school + chunk of earth under it
function flyingSchool(parent, chunk = true) {
  const g = new THREE.Group(); parent.add(g); school(g, 0, 0);
  if (chunk) {
    box(g, 38, 1.2, 18, 0x6fbf5a, 0, -.6, 0, .2);
    const e = new THREE.Mesh(new THREE.ConeGeometry(15, 14, 7), M(0x8a5a35, { flatShading: true, roughness: .95 })); e.rotation.x = Math.PI; e.scale.set(1.3, 1, .7); e.position.y = -8; e.castShadow = true; g.add(e);
    for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + (i % 3) * .5, 0), M(0x6b4a2f, { flatShading: true })); r.position.set(-12 + i * 5, -3 - (i % 2) * 3, (i % 3 - 1) * 4); g.add(r); }
  }
  return g;
}
function hole(scene, x, z) { const h = new THREE.Mesh(new THREE.CircleGeometry(1, 24), M(0x3a2414)); h.rotation.x = -Math.PI / 2; h.scale.set(20, 10, 1); h.position.set(x, .05, z); scene.add(h); return h; }
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: o.fog ?? [160, 520], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.groundC ?? 0x7cc66a, 1400); if (o.road !== false) { patch(scene, 0, 14, 1400, 9, 0x5a5f6a, .02); for (let i = -60; i < 60; i++) patch(scene, i * 6, 14, 2.6, .35, 0xffffff, .03); }
  if (o.back !== false) for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, o.backZ ?? -4, 11.5, 12 + (i * 5) % 10, 10, COLS[(i + (o.seed ?? 0)) % COLS.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 48, 13, 12 + (i * 3) % 8, 10, COLS[(i + 3) % COLS.length]);
  if (o.trees !== false) [-36, -11, 14, 39].forEach(x => tree(scene, x, 8.5, 0x4fbf5a, .8));
  return { sh, scene };
}
function city(scene, seed = 3, n = 60, spread = 200) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = (r() - .5) * spread, z = (r() - .5) * spread; const h = 8 + r() * 26; building(scene, x, z, 9 + r() * 5, h, 9 + r() * 5, COLS[i % COLS.length]); } }
function balloon(parent) {
  const g = new THREE.Group(); parent.add(g);
  const tex = canvasTex(256, 128, (c) => { const cols = ['#ff4f7b', '#ffd23a', '#4fc3ff', '#7dff6a']; for (let i = 0; i < 16; i++) { c.fillStyle = cols[i % 4]; c.fillRect(i * 16, 0, 16, 128); } });
  const env = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 18), new THREE.MeshStandardMaterial({ map: tex, roughness: .6 })); env.scale.set(1, 1.18, 1); env.position.y = 9.5; env.castShadow = true; g.add(env);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.6, .9, 2.2, 16), M(0xff4f7b)); neck.position.y = 4.9; g.add(neck);
  box(g, 2.8, 1.8, 2.8, 0x9b6b43, 0, .9, 0, .15); box(g, 3.0, .3, 3.0, 0x6d4c41, 0, 1.85, 0, .08);
  [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].forEach(([x, z]) => { const r = box(g, .08, 3.6, .08, 0x5a3825, x * .9, 3.6, z * .9, .02); r.rotation.z = -x * .08; r.rotation.x = z * .08; });
  const fire = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.2, 10), new THREE.MeshBasicMaterial({ color: 0xffa020 })); fire.position.y = 4.2; fire.rotation.x = Math.PI; g.add(fire);
  return { g, fire };
}
function cloud(parent, x, y, z, s = 1, col = 0xffffff) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); const m = M(col, { flatShading: true, roughness: 1 }); [[0, 0, 0, 3], [2.8, -.4, .4, 2.2], [-2.8, -.3, -.2, 2.4], [1, 1.4, -.5, 2], [-1.2, 1.1, .5, 1.8]].forEach(([a, b, c, r]) => { const q = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); q.position.set(a, b, c); g.add(q); }); return g; }
function bird(parent) { const g = new THREE.Group(); parent.add(g); box(g, 1.4, .7, .7, 0x34495e, 0, 0, 0, .2); box(g, .5, .5, .5, 0x34495e, .8, .25, 0, .15); box(g, .3, .15, .2, 0xffa020, 1.15, .2, 0, .03); const wl = new THREE.Group(), wr = new THREE.Group(); g.add(wl); g.add(wr); box(wl, .8, .1, 1.4, 0x2c3e50, 0, 0, .7, .04); box(wr, .8, .1, 1.4, 0x2c3e50, 0, 0, -.7, .04); return { g, wl, wr }; }
function kite(parent, col = '#ff4f7b') { const g = new THREE.Group(); parent.add(g); const t = canvasTex(128, 128, c => { c.fillStyle = col; c.fillRect(0, 0, 128, 128); c.fillStyle = '#ffffff'; c.fillRect(60, 0, 8, 128); c.fillRect(0, 60, 128, 8); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide })); m.rotation.z = Math.PI / 4; g.add(m); const tail = box(g, .08, 5, .08, 0xffffff, 0, -4.2, 0, .02); return g; }
function sparkles(scene, n = 40, col = [0xffe066, 0xffffff, 0xff8fe0, 0x8fe3ff]) {
  const r = rng(n * 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.25 + r() * .25, 0), new THREE.MeshBasicMaterial({ color: col[i % col.length] })); scene.add(m); ps.push({ m, a: r() * 6.28, rr: 1 + r() * 3, h: r() * 6, sp: 1 + r() * 2 }); }
  return (T, x, y, z, k = 1) => ps.forEach(p => { p.m.visible = k > 0; const a = p.a + T * p.sp * 2; p.m.position.set(x + Math.cos(a) * p.rr * k, y + ((p.h + T * p.sp * 2) % 6) * k, z + Math.sin(a) * p.rr * k); p.m.rotation.set(T * 3, T * 4, 0); p.m.scale.setScalar(k); });
}
function debris(scene, n, origin, cols = [0x8a5a35, 0x6b4a2f, 0x6fbf5a, 0x9a8f80], spread = 20) {
  const r = rng(n + 5); const ps = [];
  for (let i = 0; i < n; i++) { const s = .8 + r() * 1.8; const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * .6, s), M(cols[i % cols.length])); m.castShadow = true; m.visible = false; scene.add(m); ps.push({ m, v: new THREE.Vector3((r() - .5) * spread, 6 + r() * 14, (r() - .5) * spread), s: new THREE.Vector3(r() * 6, r() * 6, r() * 6) }); }
  return (t) => ps.forEach(p => { if (t < 0) { p.m.visible = false; return; } p.m.visible = true; p.m.position.set(origin.x + p.v.x * t, Math.max(.3, origin.y + p.v.y * t - 9 * t * t), origin.z + p.v.z * t); p.m.rotation.set(p.s.x * t, p.s.y * t, p.s.z * t); });
}
function falling(scene, n, area, mk, seed = 4) { const r = rng(seed); const ps = []; for (let i = 0; i < n; i++) { const m = mk(i); scene.add(m); ps.push({ m, x: (r() - .5) * area, z: (r() - .5) * area * .6, o: r() * 10, sp: 6 + r() * 6, s: r() * 5 }); } return (T, cx, cz, top = 22) => ps.forEach(p => { const y = top - ((T * p.sp + p.o * 3) % top); p.m.position.set(cx + p.x, y, cz + p.z); p.m.rotation.set(T * p.s, T * p.s * .7, 0); }); }
function classroom(sh, board = 'MATH TEST') {
  const { scene } = sh; room(scene, 34, 26, 14, 0xffe3b3, M(0xc98d5a));
  picture(scene, 0, 8, -12.9, 14, 6, g => { g.fillStyle = '#1f4d3a'; g.fillRect(0, 0, 256, 110); g.fillStyle = '#fff'; g.font = `700 40px ${FONT}`; g.textAlign = 'center'; g.fillText(board, 128, 50); g.font = `600 22px ${FONT}`; g.fillText('2 + 2 x 7 = ?', 128, 88); });
  const desks = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) desks.push(box(scene, 4, 2.6, 2.4, 0xd9a05b, -9 + c * 9, 1.3, -1 + r * 6, .1));
  return desks;
}

// ======================= SHOTS =======================
// 1 HOOK – the school floats high in the sky, a crater below, Mila points up in shock
S(0, 1.5, () => {
  const { sh, scene } = town({ seed: 1, shadow: 60, backZ: -50 }); const camera = sh.camera; hole(scene, 0, -12); const fs = flyingSchool(scene); const db = debris(scene, 36, new THREE.Vector3(0, 2, -12));
  const m = mila('shock'); m.g.position.set(-3, 0, 10); m.g.rotation.y = Math.PI * .9; scene.add(m.g); const ks = [4, 8].map((x, i) => { const c = kid('shock'); c.g.position.set(x, 0, 11 + i); c.g.rotation.y = Math.PI; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    fs.position.set(0, 26 + T * 4, -12); fs.rotation.z = Math.sin(T * 2) * .05; db(T + .3); upPose(m, T); ks.forEach((c, i) => { shockPose(c, T + i); c.head.rotation.x = -.4; });
    const k = easeOut(seg(T, 0, 1.5)); look(camera, lerp(5, 2, k), lerp(2.5, 3.5, k), lerp(40, 36, k), 0, lerp(17, 21, k), -10, .2, T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'SCHOOL FLEW AWAY!', '#ffd23a', .13, true), punch: 0, speed: .6, vignette: .2 };
  } };
});
// 2 the school roars up past the camera
S(1.5, 2.9, () => {
  const sh = makeShell({ sky: 0x8fd0f7, fog: [120, 400], shadowSize: 50 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 1400); city(scene, 2, 50, 260);
  const fs = flyingSchool(scene); const cl = [cloud(scene, -20, 70, -30, 2), cloud(scene, 25, 80, -10, 1.6)];
  return { ...sh, update(T) {
    const u = T - 1.5; fs.position.set(0, 40 + u * 18, -10); fs.rotation.y = u * .3;
    look(camera, 30, 52 + u * 10, 30, 0, 50 + u * 16, -10, .3, T); sh.focus(0, 40, -10);
    return { popups: P(T, 1.55, 'FLY AWAY!', '#4fc3ff', .13, true), punch: 1.52, speed: .5 };
  } };
});
// 3 mystery – a silhouette on a roof in the dark, eating popcorn
S(2.9, 5.0, () => {
  const sh = makeShell({ sky: 0x141a3a, fog: [30, 120], sun: .45, hemi: .45, shadowSize: 16 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x22263a);
  box(scene, 16, 1, 10, 0x553333, 0, 7.5, 0, .1); box(scene, 15, 7, 9, 0x3a3f58, 0, 3.5, 0, .1);
  const g = grumble('grin'); g.g.position.set(0, 8, 0); g.g.rotation.y = Math.PI; scene.add(g.g); const pc = box(g.armR, .9, 1.1, .9, 0xff3b3b, 0, -2.2, .3, .1);
  const sl = new THREE.SpotLight(0xffe7a0, 500, 50, .32, .6); sl.position.set(0, 26, 8); sl.target = g.g; scene.add(sl);
  return { ...sh, update(T) {
    idlePose(g, T, .2); g.armR.rotation.x = -1.2; g.armL.rotation.x = -1.4 - Math.abs(Math.sin(T * 6)) * .6;
    const c = ease(seg(T, 2.9, 5.0)); look(camera, lerp(5, 2, c), lerp(9, 11, c), lerp(-18, -11, c), 0, 10.5, 0, 0, T); sh.focus(0, 8, 0);
    return { popups: P(T, 3.6, 'WHO ELSE WISHED?', '#ff2d55', .13, true), punch: 2.92, vignette: .6 };
  } };
});
// 4 In a town where every wish you say out loud comes true – wishing kids, sparkles everywhere
S(5.0, 7.8, () => {
  const { sh, scene } = town({ seed: 4 }); const camera = sh.camera; const sp = sparkles(scene, 50);
  const ks = [0, 1, 2, 3].map(i => { const c = kid('happy'); c.g.position.set(-12 + i * 8, 0, 12); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    ks.forEach((c, i) => { shoutPose(c, T + i * .3); }); sp(T, 0, 2, 12, 1.4 + Math.sin(T) * .2);
    const sw = T > 6.5; const k = ease(seg(T, sw ? 6.5 : 5.0, sw ? 7.8 : 6.5));
    if (!sw) look(camera, 0, lerp(30, 10, k), lerp(46, 34, k), 0, 4, 10, 0, T); else look(camera, lerp(-16, -6, k), 4, lerp(22, 24, k), 0, 5, 12, 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 5.06, 'IN A TOWN...', '#ffffff', .13, true, 1.0).concat(P(T, 6.14, 'WISHES COME TRUE', '#ffd23a', .13, true)), punch: sw ? 6.5 : 5.02 };
  } };
});
// 5 ...but BACKWARDS – the whole town spins upside down
S(7.8, 8.8, () => {
  const { sh, scene } = town({ seed: 5 }); const camera = sh.camera; const c = kid('shock'); c.g.position.set(0, 0, 12); scene.add(c.g); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    shockPose(c, T); sp(T, 0, 1, 12, 1);
    look(camera, 0, 5, 26, 0, 5, 12, 0, T); camera.rotateZ(easeOut(seg(T, 7.85, 8.6)) * Math.PI); sh.focus(0, 0, 12);
    return { popups: P(T, 7.93, 'BACKWARDS!', '#ff2d55', .13, true), punch: 7.93, speed: .6 };
  } };
});
// 6 wish for a sunny day? it snows ice cubes
S(8.8, 11.2, () => {
  const { sh, scene } = town({ seed: 6, sky: 0xbfe6ff }); const camera = sh.camera; const c = makeChar({ skin: SKINS.tan, shirt: 0xff7f50, pants: 0x3b5bdb, hair: 'curly', hairColor: 0x111111, glasses: true, face: 'happy' }); c.g.position.set(0, 0, 12); scene.add(c.g);
  const um = new THREE.Group(); um.position.set(3.5, 0, 11); scene.add(um); box(um, .2, 7, .2, 0xffffff, 0, 3.5, 0, .05); const top = new THREE.Mesh(new THREE.ConeGeometry(4, 1.6, 8), M(0xff4f7b)); top.position.y = 7.4; um.add(top);
  const iceM = M(0xbfefff, { transparent: true, opacity: .85, roughness: .1 }); const iceArr = []; const ice = falling(scene, 60, 30, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(.8, .8, .8), iceM); m.castShadow = true; iceArr.push(m); return m; });
  return { ...sh, update(T) {
    const snowing = T > 9.95; ice(T, 0, 12); iceArr.forEach(m => m.visible = snowing); if (!snowing) { idlePose(c, T, .3); c.armR.rotation.z = 2.5; } else { shockPose(c, T); c.setFace('shock'); }
    const sw = snowing; const k = ease(seg(T, sw ? 9.95 : 8.8, sw ? 11.2 : 9.95));
    if (!sw) look(camera, lerp(-6, -3, k), 4, lerp(18, 15, k), 0, 3.6, 12, 0, T); else look(camera, lerp(6, 3, k), lerp(9, 6, k), lerp(24, 20, k), 0, 4, 12, shake(T, 9.95, .2), T); sh.focus(0, 0, 12);
    return { popups: P(T, 8.85, 'WISH: SUNNY DAY', '#ffd23a', .13, true, 1.1).concat(P(T, 10.0, 'ICE CUBES!', '#4fc3ff', .13, true)), punch: sw ? 9.95 : 8.82 };
  } };
});
// 7 wish to be rich? your money flies away
S(11.2, 13.5, () => {
  const { sh, scene } = town({ seed: 7 }); const camera = sh.camera; const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x1d1f26, tie: 0xe53935, pants: 0x1d1f26, hair: 'tophat', mustache: true, face: 'grin' }); c.g.position.set(0, 0, 12); scene.add(c.g);
  const stack = box(c.armR, 1.4, .8, .8, 0x3dbb5a, 0, -2.2, .5, .05); const r = rng(77); const bills = []; for (let i = 0; i < 40; i++) { const b = box(scene, 1.2, .05, .6, 0x3dbb5a, 0, 0, 0, .02); bills.push({ b, v: new THREE.Vector3((r() - .5) * 8, 6 + r() * 8, (r() - .5) * 6), s: r() * 8 }); }
  return { ...sh, update(T) {
    const fly = T > 12.6; idlePose(c, T, .3); c.armR.rotation.x = -1.3; if (fly) { c.setFace('shock'); c.armL.rotation.z = -2.4; }
    stack.visible = !fly; bills.forEach(o => { const u = T - 12.6; o.b.visible = fly; if (fly) { o.b.position.set(1.5 + o.v.x * u, 4 + o.v.y * u * .6, 13 + o.v.z * u); o.b.rotation.set(o.s * u, o.s * u * .5, o.s * u * .3); } });
    const sw = fly; const k = ease(seg(T, sw ? 12.6 : 11.2, sw ? 13.5 : 12.6));
    if (!sw) look(camera, lerp(4, 2, k), 4.5, lerp(17, 14, k), 0, 4.2, 12, 0, T); else look(camera, lerp(-3, -6, k), 6.5, lerp(24, 28, k), 0, 5.5, 12, 0, T); sh.focus(0, 0, 12);
    return { popups: P(T, 11.25, 'WISH: RICH', '#3dd16b', .13, true, 1.2).concat(P(T, 12.45, 'MONEY FLIES AWAY!', '#ffd23a', .13, true)), punch: sw ? 12.6 : 11.22, speed: fly ? .4 : 0 };
  } };
});
// 8 wished to be famous... now nobody can see him (red carpet, he fades away)
S(13.5, 16.6, () => {
  const { sh, scene } = town({ seed: 8, sky: 0x2a2f55, sun: 1.2, hemi: .9 }); const camera = sh.camera; patch(scene, 0, 12, 6, 40, 0xd6332f, .05);
  const c = makeChar({ skin: SKINS.brown, shirt: 0xb388ff, pants: 0x1d1f26, hair: 'spiky', hairColor: 0xf2c26b, glasses: true, face: 'grin' }); c.g.position.set(0, 0, 12); scene.add(c.g);
  const mats = []; c.g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; mats.push(o.material); } });
  const cams = [-6, 6, -7, 7].map((x, i) => { const p = makeChar({ skin: pick([SKINS.light, SKINS.tan]), shirt: 0x34495e, pants: 0x2b2b2b, hair: 'cap', face: 'happy' }); p.g.position.set(x * (i > 1 ? 1 : .8), 0, i > 1 ? 4 : 8.5); p.g.rotation.y = x < 0 ? .9 : -.9; scene.add(p.g); box(p.armR, .9, .7, .7, 0x111111, 0, -1.9, .5, .05); return p; });
  return { ...sh, update(T) {
    const fade = 1 - easeIn(seg(T, 15.0, 16.0)); mats.forEach(m => m.opacity = Math.max(0, fade)); c.g.visible = fade > .02; if (T < 15) { idlePose(c, T, .3); c.armR.rotation.z = 2.5; } else { shockPose(c, T); c.setFace('shock'); }
    cams.forEach((p, i) => { idlePose(p, T + i, .2); p.armR.rotation.x = -1.4; p.armL.rotation.x = -1.3; if (T > 15.6) p.head.rotation.y = Math.sin(T * 6 + i) * .6; });
    const flash = T < 15 && (Math.sin(T * 23) > .85) ? .45 : 0;
    const sw = T > 15.0; const k = ease(seg(T, sw ? 15.0 : 13.5, sw ? 16.6 : 15.0));
    if (!sw) look(camera, lerp(-5, -2, k), 4.4, lerp(25, 20, k), 0, 4, 12, 0, T); else look(camera, lerp(3, 1, k), 4.4, lerp(22, 19, k), 0, 4, 12, 0, T); sh.focus(0, 0, 12);
    return { popups: P(T, 13.6, 'WISH: FAMOUS', '#b388ff', .13, true, 1.6).concat(P(T, 15.35, 'NOBODY SEES HIM!', '#ffffff', .13, true)), punch: sw ? 15.0 : 13.52, flash };
  } };
});
// 9 Mila knows the rule – she never wishes out loud (hand over her mouth)
S(16.6, 19.4, () => {
  const { sh, scene } = town({ seed: 9 }); const camera = sh.camera; const m = mila('happy'); m.g.position.set(0, 0, 12); scene.add(m.g);
  const rs = sign('WISH RULES:\nSAY IT = BACKWARDS!', 7, 3.6, '#ffffff', '#d6332f', { border: '#d6332f' }); rs.position.set(-5.5, 5, 9); scene.add(rs); box(scene, .3, 5, .3, 0x555555, -5.5, 2, 8.8, .05);
  return { ...sh, update(T) {
    idlePose(m, T, .3); const hush = T > 17.9; if (hush) { m.armR.rotation.x = -2.75; m.armR.rotation.z = -.45; m.setFace('calm'); } else { m.armR.rotation.z = 2.4 + Math.sin(T * 9) * .3; }
    const sw = hush; const k = ease(seg(T, sw ? 17.9 : 16.6, sw ? 19.4 : 17.9));
    if (!sw) look(camera, lerp(-8, -4, k), 5, lerp(22, 18, k), -1.5, 4.2, 11, 0, T); else look(camera, lerp(2.5, 1.5, k), 4.8, lerp(20, 18.5, k), 0, 4.2, 12, 0, T); sh.focus(0, 0, 12);
    return { popups: P(T, 16.65, 'MILA', '#ffd23a', .13, true, .75).concat(P(T, 17.4, 'KNOWS THE RULE', '#ffffff', .13, true, .6)).concat(P(T, 18.1, 'NEVER OUT LOUD!', '#ff2d55', .13, true)), punch: sw ? 17.9 : 16.62 };
  } };
});
// 10 today is the big math test
S(19.4, 21.2, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 18 }); const { scene } = sh; const camera = sh.camera; classroom(sh);
  const ks = [-9, 0, 9].map((x, i) => { const c = i === 1 ? mila('tired') : kid('tired'); c.g.position.set(x, 0, 1.2); c.g.rotation.y = Math.PI; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    ks.forEach((c, i) => { idlePose(c, T + i, .2); c.head.rotation.x = .2; });
    const k = ease(seg(T, 19.4, 21.2)); look(camera, lerp(4, 5, k), lerp(8, 10, k), lerp(14, 9, k), 0, lerp(5.5, 7.8, k), -12, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 19.75, 'TODAY...', '#ffffff', .13, true, .55).concat(P(T, 20.3, 'BIG MATH TEST!', '#ff2d55', .13, true)), punch: T > 20.3 ? 20.3 : 19.42 };
  } };
});
// 11 Mrs. Grumble – the strictest teacher in town (ruler slaps the desk)
S(21.2, 23.7, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 18 }); const { scene } = sh; const camera = sh.camera; classroom(sh);
  const g = grumble('angry'); g.g.position.set(0, 0, -7); scene.add(g.g); const rul = box(g.armR, .25, .12, 3.4, 0xffd23a, 0, -2.2, 1.5, .03); box(scene, 8, 3.4, 3, 0x8d5a3b, 0, 1.7, -4.5, .1);
  return { ...sh, update(T) {
    idlePose(g, T, .2); const slap = [22.3, 23.05].some(s => T > s && T < s + .2); g.armR.rotation.x = slap ? -.6 : -1.6 - Math.sin(T * 4) * .2;
    const sw = T > 22.35; const k = ease(seg(T, sw ? 22.35 : 21.2, sw ? 23.7 : 22.35));
    if (!sw) look(camera, lerp(-6, -3, k), 5, lerp(8, 4, k), 0, 4.8, -7, 0, T); else look(camera, lerp(2, 1, k), 6.2, lerp(2.5, 1, k), 0, 5.0, -7, shake(T, 23.05, .15, .3), T); sh.focus(0, 0, -5);
    return { popups: P(T, 21.25, 'MRS. GRUMBLE', '#b07a4a', .13, true, 1.0).concat(P(T, 22.25, 'STRICTEST TEACHER!', '#ff2d55', .13, true)), punch: sw ? 22.35 : 21.22 };
  } };
});
// 12 Mila forgets... and stands up to shout
S(23.7, 25.1, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 18 }); const { scene } = sh; const camera = sh.camera; classroom(sh);
  const m = mila('tired'); m.g.position.set(0, 0, 1.2); scene.add(m.g); const ks = [-9, 9].map(x => { const c = kid('neutral'); c.g.position.set(x, 0, 1.2); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const up = easeOut(seg(T, 24.35, 24.75)); idlePose(m, T, .2); m.g.position.y = up * 1.2; if (up > .5) { shoutPose(m, T); m.setFace('shock'); } ks.forEach((c, i) => { idlePose(c, T + i, .2); if (up > .5) c.head.rotation.y = i ? .7 : -.7; });
    const k = ease(seg(T, 23.7, 25.1)); look(camera, lerp(5, 2, k), lerp(4, 5, k), lerp(16, 12, k), 0, 4.5, 1, 0, T); sh.focus(0, 0, 1);
    return { popups: P(T, 23.75, 'MILA FORGETS...', '#ffd23a', .13, true), punch: T > 24.54 ? 24.54 : 23.72 };
  } };
});
// 13 "I wish there was no more homework!" – sparkles swirl around her
S(25.1, 27.0, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 18 }); const { scene } = sh; const camera = sh.camera; classroom(sh); const sp = sparkles(scene, 60);
  const m = mila('shock'); m.g.position.set(0, 1.2, 1.2); scene.add(m.g);
  return { ...sh, update(T) {
    shoutPose(m, T); sp(T, 0, 1.2, 1.2, easeOut(seg(T, 25.3, 26.2)) * 1.6);
    const k = ease(seg(T, 25.1, 27.0)); look(camera, lerp(1.5, -1.5, k), lerp(5.6, 6.2, k), lerp(9, 11.5, k), 0, 5.6, 1.2, .05, T); sh.focus(0, 0, 1);
    return { popups: P(T, 25.15, '"NO MORE HOMEWORK!"', '#ffffff', .13, true), punch: 25.14, vignette: .25 };
  } };
});
// 14 the ground shakes – classroom rattles, desks jump
S(27.0, 28.9, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 18 }); const { scene } = sh; const camera = sh.camera; const desks = classroom(sh);
  const m = mila('shock'); m.g.position.set(0, 0, 4); scene.add(m.g); const g = grumble('shock'); g.g.position.set(-6, 0, -8); g.g.rotation.y = .4; scene.add(g.g);
  return { ...sh, update(T) {
    desks.forEach((d, i) => { d.position.y = 1.3 + Math.abs(Math.sin(T * 22 + i)) * .8; d.rotation.z = Math.sin(T * 18 + i) * .15; }); shockPose(m, T); m.g.position.y = Math.abs(Math.sin(T * 20)) * .4; shockPose(g, T + 1);
    const k = ease(seg(T, 27.0, 28.9)); look(camera, lerp(-8, 6, k), 6, lerp(16, 14, k), 0, 4, 0, .45, T); sh.focus(0, 0, 0);
    return { popups: P(T, 27.3, 'SHAKE!', '#ff2d55', .13, true), punch: 27.02, speed: .3 };
  } };
});
// 15 the whole school rips out of the ground and floats into the sky
S(28.9, 31.2, () => {
  const { sh, scene } = town({ seed: 15, shadow: 70, backZ: -50 }); const camera = sh.camera; const fs = flyingSchool(scene); const hl = hole(scene, 0, -10); const db = debris(scene, 50, new THREE.Vector3(0, 1, -10), undefined, 30);
  const ks = [-10, -4, 4, 10].map(x => { const c = kid('shock'); c.g.position.set(x, 0, 14); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const u = easeIn(seg(T, 28.95, 31.2)); fs.position.set(0, 8.2 + u * 22 + Math.min(1, (T - 28.95) * 4) * 0, -10); fs.position.y = (T < 28.95 ? 8 : 8 + (T - 28.95) * (T - 28.95) * 5 + (T - 28.95) * 3); fs.rotation.z = Math.sin(T * 5) * .04; hl.visible = T > 28.95; db(T > 28.95 ? T - 28.95 : -1);
    ks.forEach((c, i) => { shockPose(c, T + i); c.head.rotation.x = -.3; });
    const sw = T > 29.9; const k = ease(seg(T, sw ? 29.9 : 28.9, sw ? 31.2 : 29.9));
    if (!sw) look(camera, lerp(-10, -6, k), 4, 46, 0, 9, -10, shake(T, 28.95, .9, .9), T); else look(camera, lerp(18, 10, k), 3, lerp(40, 34, k), 0, fs.position.y * .8 + 4, -10, .15, T); sh.focus(0, 0, 0);
    return { popups: P(T, 28.95, 'RIIIP!', '#ff2d55', .13, true, 1.0).concat(P(T, 29.95, 'INTO THE SKY!', '#4fc3ff', .13, true)), punch: sw ? 29.9 : 28.95, speed: T > 28.95 ? .4 : 0 };
  } };
});
// 16 CTA comment – Mila points at the viewer, the school floats behind her
S(31.2, 33.8, () => {
  const { sh, scene } = town({ seed: 16, backZ: -60 }); const camera = sh.camera; const fs = flyingSchool(scene); fs.scale.setScalar(.6); const m = mila('grin'); m.g.position.set(0, 0, 12); scene.add(m.g);
  return { ...sh, update(T) {
    pointPose(m, T); fs.position.set(-10, 38 + (T - 31.2) * 2, -60); fs.rotation.y = T * .3;
    const k = ease(seg(T, 31.2, 33.8)); look(camera, lerp(-2, 2, k), lerp(3.5, 4.2, k), lerp(24, 21, k), lerp(-1, 0, k), 5.6, 0, 0, T); sh.focus(0, 0, 12);
    return { cta: { kind: 'comment', t0: 31.3, text: 'COMMENT "FLY"', sub: 'would you make that wish?' }, popups: P(T, 32.5, 'MAKE THAT WISH?', '#ffd23a', .13, true), punch: 31.22 };
  } };
});
// 17 Mila jumps into a hot-air balloon at the fair, it lifts off
S(33.8, 36.0, () => {
  const { sh, scene } = town({ seed: 17, road: false, front: false, backZ: -40 }); const camera = sh.camera; const b = balloon(scene); b.g.position.set(0, 0, 8);
  const tents = [-14, 14].map((x, i) => { const t = new THREE.Mesh(new THREE.ConeGeometry(5, 6, 8), M(i ? 0x4fc3ff : 0xff4f7b)); t.position.set(x, 3, 0); t.castShadow = true; scene.add(t); return t; });
  const m = mila('determined'); scene.add(m.g);
  return { ...sh, update(T) {
    const j = seg(T, 34.2, 34.8); const lift = easeIn(seg(T, 35.0, 36.0)) * 8; b.g.position.y = lift; b.fire.scale.setScalar(1 + Math.sin(T * 30) * .3);
    if (j < 1) { m.g.scale.setScalar(1); m.g.position.set(lerp(-8, 0, j), Math.sin(j * Math.PI) * 5 + j * 0, lerp(12, 8, j)); runPose(m, T * 12, 1); m.g.rotation.y = .9; }
    else { m.g.scale.setScalar(.6); m.g.position.set(0, lift + .4, 8); m.g.rotation.y = 0; shoutPose(m, T); }
    const sw = T > 34.85; const k = ease(seg(T, sw ? 34.85 : 33.8, sw ? 36.0 : 34.85));
    if (!sw) look(camera, lerp(-14, -10, k), 5, 26, -2, 4, 9, 0, T); else look(camera, lerp(6, 4, k), 4 + lift * .8, lerp(18, 16, k), 0, 4 + lift, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 33.9, 'MILA JUMPS!', '#ffd23a', .13, true, 1.0).concat(P(T, 34.9, 'HOT-AIR BALLOON!', '#ff4f7b', .13, true)), punch: sw ? 34.85 : 33.82 };
  } };
});
// 18 the chase over the city – balloon behind the flying school
S(36.0, 37.9, () => {
  const sh = makeShell({ sky: 0x8fd0f7, fog: [140, 420], shadowSize: 60 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 1400); city(scene, 18, 90, 300);
  const fs = flyingSchool(scene); fs.scale.setScalar(.7); const b = balloon(scene); [cloud(scene, -30, 55, -40, 2), cloud(scene, 40, 60, 20, 1.8), cloud(scene, 0, 70, 60, 2.2)];
  const m = mila('determined'); m.g.scale.setScalar(.6); b.g.add(m.g); m.g.position.y = .4;
  return { ...sh, update(T) {
    const u = T - 36.0; const x = u * 14; fs.position.set(x + 40, 52 + Math.sin(T * 2) * 1.5, 0); fs.rotation.y = -.3; b.g.position.set(x, 46 + Math.sin(T * 3), 6); shoutPose(m, T); m.armR.rotation.x = -1.5; m.armR.rotation.z = 0;
    const k = ease(seg(T, 36.0, 37.9)); look(camera, x - 18, 52, 30, x + 14, 48, 0, .1, T); sh.focus(x + 20, 40, 0);
    return { popups: P(T, 36.2, 'THE CHASE!', '#ffd23a', .13, true), punch: 36.02, speed: .4 };
  } };
});
// 19 birds and kites zoom past the balloon
S(37.9, 39.5, () => {
  const sh = makeShell({ sky: 0x8fd0f7, fog: [140, 420], shadowSize: 30 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 1400); city(scene, 19, 80, 300);
  const b = balloon(scene); b.g.position.set(0, 46, 0); const m = mila('shock'); m.g.scale.setScalar(.6); m.g.position.y = .4; b.g.add(m.g);
  const birds = [0, 1, 2, 3, 4, 5].map(i => { const q = bird(scene); q.g.scale.setScalar(1.3); return q; }); const kites = ['#ff4f7b', '#4fc3ff', '#7dff6a'].map(c => kite(scene, c));
  cloud(scene, -20, 60, -30, 2);
  return { ...sh, update(T) {
    const u = T - 37.9; b.g.position.y = 46 + Math.sin(T * 3) * .5 + (T > 38.5 ? -easeOut(seg(T, 38.5, 39.0)) * 2 : 0); shockPose(m, T);
    birds.forEach((q, i) => { q.g.position.set(-30 + u * 34 + i * 3, 50 + (i % 3) * 2.2, 3 + (i % 2) * 2.5); q.g.rotation.y = 0; const f = Math.sin(T * 30 + i) * .8; q.wl.rotation.x = f; q.wr.rotation.x = -f; });
    kites.forEach((k2, i) => { k2.visible = T > 38.35; k2.position.set(28 - (u - .45) * 30 + i * 4, 52 - i * 3 + Math.sin(T * 4 + i), -2 + i * 3); k2.rotation.z = Math.sin(T * 3 + i) * .3; });
    look(camera, 6, 50, 20, 0, 50, 0, .12, T); sh.focus(0, 46, 0);
    return { popups: P(T, 37.95, 'BIRDS!', '#ffffff', .13, true, .5).concat(P(T, 38.45, 'KITES!', '#ff4f7b', .13, true)), punch: T > 38.45 ? 38.45 : 37.92, speed: .5 };
  } };
});
// 20 a giant billboard – she dodges!
S(39.5, 41.8, () => {
  const sh = makeShell({ sky: 0x8fd0f7, fog: [140, 420], shadowSize: 40 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 1400); city(scene, 20, 70, 300);
  building(scene, 0, -20, 20, 30, 16, 0x8ecae6); const bb = sign('EAT MORE\nBROCCOLI!', 26, 12, '#3dd16b', '#ffffff'); bb.position.set(0, 39, -20); scene.add(bb); [-9, 9].forEach(x => box(scene, .8, 4, .8, 0x555555, x, 32, -20, .05));
  const b = balloon(scene); const m = mila('shock'); m.g.scale.setScalar(.6); m.g.position.y = .4; b.g.add(m.g);
  return { ...sh, update(T) {
    const u = T - 39.5; const z = 20 - u * 14; const dodge = easeOut(seg(T, 40.4, 41.0)) * 16; b.g.position.set(0, 33 + dodge, z); b.g.rotation.z = Math.sin(seg(T, 40.4, 41.2) * Math.PI) * -.4; if (dodge > 1) shoutPose(m, T); else shockPose(m, T);
    const sw = T > 40.5; const k = ease(seg(T, sw ? 40.5 : 39.5, sw ? 41.8 : 40.5));
    if (!sw) look(camera, 10, 38, z + 26, 0, 38, z - 10, .1, T); else look(camera, lerp(30, 24, k), 44, z + lerp(10, 6, k), 0, b.g.position.y + 5, z, .15, T); sh.focus(0, 30, -10);
    return { popups: P(T, 39.6, 'GIANT BILLBOARD!', '#3dd16b', .13, true, 1.0).concat(P(T, 40.6, 'DODGE!', '#ffd23a', .13, true)), punch: sw ? 40.5 : 39.52, speed: .3 };
  } };
});
// 21 CTA follow – balloon flies toward the camera, Mila points
S(41.8, 44.2, () => {
  const sh = makeShell({ sky: 0x8fd0f7, fog: [140, 420], shadowSize: 30 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 1400); city(scene, 21, 80, 300);
  const fs = flyingSchool(scene); fs.scale.setScalar(.6); fs.position.set(25, 70, -90); const b = balloon(scene); const m = mila('grin'); m.g.scale.setScalar(.6); m.g.position.y = .4; b.g.add(m.g); cloud(scene, -30, 62, -60, 2.4);
  return { ...sh, update(T) {
    const u = T - 41.8; b.g.position.set(0, 46 + Math.sin(T * 3) * .4, -6 + u * 3); pointPose(m, T); fs.rotation.y = T * .2;
    look(camera, 1.5, 48.6, b.g.position.z + 9, 0, 48.2, b.g.position.z, 0, T); sh.focus(0, 46, 0);
    return { cta: { kind: 'follow', t0: 41.95, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' }, popups: P(T, 43.2, 'EVEN CRAZIER!', '#ffd23a', .13, true), punch: 41.82 };
  } };
});
// 22 the school floats straight into the storm clouds – lightning
S(44.2, 47.1, () => {
  const sh = makeShell({ sky: 0x4a5068, fog: [80, 300], sun: 1.0, hemi: .8, shadowSize: 40 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x55804a, 1400); city(scene, 22, 60, 300);
  const fs = flyingSchool(scene); fs.scale.setScalar(.7); const cl = []; for (let i = 0; i < 10; i++) cl.push(cloud(scene, -40 + i * 9, 78 + (i % 3) * 4, -20 + (i % 2) * 10, 2.6, 0x3a3f50));
  const bolt = new THREE.Group(); scene.add(bolt); [[0, 0, .3], [1.5, -5, -.4], [-.5, -10, .3], [1, -15, -.3]].forEach(([x, y, r]) => { const s = box(bolt, .6, 5.5, .6, M(0xfff6a0, { emissive: 0xfff6a0, emissiveIntensity: 3 }), x, y, 0, .05); s.rotation.z = r; });
  return { ...sh, update(T) {
    const u = T - 44.2; fs.position.set(0, 52 + u * 4, -10); fs.rotation.z = Math.sin(T * 4) * .08; const L = [45.5, 46.3].some(s => T > s && T < s + .15); bolt.visible = L; bolt.position.set(-12, 76, -6);
    const sw = T > 45.9; const k = ease(seg(T, sw ? 45.9 : 44.2, sw ? 47.1 : 45.9));
    if (!sw) look(camera, lerp(-30, -24, k), 46, 50, 0, 60, -10, .1, T); else look(camera, 0, 56, lerp(40, 34, k), 0, 70, -10, .2, T); sh.focus(0, 50, -10);
    return { popups: P(T, 44.35, 'BUT...', '#ffffff', .13, true, 1.6).concat(P(T, 46.15, 'STORM CLOUDS!', '#b0b8d0', .13, true)), punch: T > 45.9 ? 45.9 : 44.22, flash: L ? .55 : 0, vignette: .45 };
  } };
});
// 23 Mila thinks fast and screams the new wish
S(47.1, 50.9, () => {
  const sh = makeShell({ sky: 0x5a6078, fog: [80, 300], sun: 1.2, hemi: .9, shadowSize: 20 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x55804a, 1400); city(scene, 23, 60, 300);
  const b = balloon(scene); b.g.position.set(0, 50, 0); const m = mila('determined'); m.g.scale.setScalar(.6); m.g.position.y = .4; b.g.add(m.g); const sp = sparkles(scene, 50); [cloud(scene, -14, 62, -16, 2.2, 0x3a3f50), cloud(scene, 16, 60, -20, 2, 0x3a3f50)];
  return { ...sh, update(T) {
    b.g.position.y = 50 + Math.sin(T * 3) * .4; b.g.rotation.z = Math.sin(T * 2) * .05;
    if (T < 48.0) { idlePose(m, T, .2); m.armR.rotation.x = -2.4; m.armR.rotation.z = .6; m.setFace('determined'); } else { shoutPose(m, T); m.setFace('shock'); }
    sp(T, 0, 51.5, 0, T > 48.8 ? easeOut(seg(T, 48.8, 49.6)) * 1.4 : 0);
    const sw = T > 48.7; const k = ease(seg(T, sw ? 48.7 : 47.1, sw ? 50.9 : 48.7));
    if (!sw) look(camera, lerp(3, 1.5, k), 53, lerp(9, 6.5, k), 0, 52.5, 0, 0, T); else look(camera, lerp(-6, 6, k), 53.5, lerp(12, 13, k), 0, 53, 0, .08, T); sh.focus(0, 50, 0);
    return { popups: P(T, 47.2, 'THINK FAST!', '#ffd23a', .13, true, 1.5).concat(P(T, 48.8, '"FLY AWAY FOREVER!"', '#ffffff', .13, true)), punch: sw ? 48.79 : 47.12, vignette: .3 };
  } };
});
// 24 BACKWARDS! – the school drops out of the sky
S(50.9, 52.6, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [140, 420], shadowSize: 50 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 1400); city(scene, 24, 80, 300);
  const fs = flyingSchool(scene); fs.scale.setScalar(.7);
  return { ...sh, update(T) {
    const u = Math.max(0, T - 51.4); fs.position.set(0, 70 - u * u * 22, -10); fs.rotation.z = Math.sin(T * 9) * .05 * (u > 0 ? 1 : 0);
    look(camera, 26, 60 - u * 8, 40, 0, 62 - u * 12, -10, T > 51.4 ? .25 : 0, T); camera.rotateZ((1 - easeOut(seg(T, 50.95, 51.4))) * Math.PI); sh.focus(0, 50, -10);
    return { popups: P(T, 51.0, 'BACKWARDS!', '#ff2d55', .13, true, 1.25).concat(P(T, 52.25, 'DROP!', '#ffd23a', .13, true)), punch: T > 52.29 ? 52.29 : 50.98, speed: T > 51.4 ? .7 : .3 };
  } };
});
// 25 ...and it lands perfectly back in its spot
S(52.6, 54.6, () => {
  const { sh, scene } = town({ seed: 25, shadow: 70, backZ: -50 }); const camera = sh.camera; const fs = flyingSchool(scene, false); const dust = dustSystem(scene, 30, 0xd9cbb0); const d2 = dustSystem(scene, 30, 0xd9cbb0);
  const ks = [-10, -4, 4, 10].map(x => { const c = kid('shock'); c.g.position.set(x, 0, 16); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const f = easeIn(seg(T, 52.6, 53.9)); fs.position.set(0, lerp(40, 0, f), -10); const landed = T > 53.9; dust(T - 53.9, -10, -4); d2(T - 53.9, 10, -4);
    ks.forEach((c, i) => { if (landed) { cheerPose(c, T + i); c.setFace('grin'); } else { shockPose(c, T + i); c.head.rotation.x = -.3; } c.g.position.y = T > 53.9 && T < 54.2 ? .8 : 0; });
    const k = ease(seg(T, 52.6, 54.6)); look(camera, lerp(-12, -6, k), 5, lerp(50, 44, k), 0, lerp(16, 8, k), -10, shake(T, 53.9, 1.0, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 52.8, 'LANDS...', '#ffffff', .13, true, 1.1).concat(P(T, 53.93, 'PERFECTLY!', '#3dd16b', .13, true)), punch: landed ? 53.93 : 52.62 };
  } };
});
// 26 the whole town cheers, Mila lands the balloon
S(54.6, 56.3, () => {
  const { sh, scene } = town({ seed: 26, shadow: 60, sky: 0xffd6a8, backZ: -40 }); const camera = sh.camera; school(scene, 0, -18);
  const m = mila('grin'); m.g.position.set(0, 0, 10); scene.add(m.g); const crowd = []; for (let i = 0; i < 10; i++) { const c = kid('grin'); c.g.position.set(-14 + (i % 5) * 7, 0, 14 + Math.floor(i / 5) * 4); scene.add(c.g); crowd.push(c); } const cf = confettiSystem(scene, 70, new THREE.Vector3(0, 12, 10));
  const b = balloon(scene); b.g.position.set(-10, 0, 4);
  return { ...sh, update(T) {
    cheerPose(m, T); crowd.forEach((c, i) => cheerPose(c, T + i)); cf(T - 54.6); m.g.position.y = Math.abs(Math.sin(T * 7)) * .8;
    const k = ease(seg(T, 54.6, 56.3)); look(camera, lerp(-10, 6, k), 6, lerp(34, 30, k), 0, 6, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 54.7, 'HOORAY!', '#ffd23a', .13, true), punch: 54.62 };
  } };
});
// 27 whisper – Mila sees Mrs. Grumble on the roof... eating popcorn
S(56.3, 59.9, () => {
  const { sh, scene } = town({ seed: 27, shadow: 50, sky: 0xffc9a0, sun: 1.8, backZ: -50 }); const camera = sh.camera; school(scene, 0, -10);
  const m = mila('shock'); m.g.position.set(-3, 0, 12); m.g.rotation.y = Math.PI * .85; scene.add(m.g);
  const g = grumble('grin'); g.g.position.set(-6, 14.8, -8); scene.add(g.g); const pc = box(g.armR, 1.1, 1.3, 1.1, 0xff3b3b, 0, -2.2, .5, .1); for (let i = 0; i < 5; i++) box(g.armR, .35, .3, .35, 0xfff6c0, (i - 2) * .22, -1.45, .5 + (i % 2) * .2, .1);
  const kern = []; for (let i = 0; i < 8; i++) kern.push(box(scene, .35, .3, .35, 0xfff6c0, 0, 0, 0, .1));
  return { ...sh, update(T) {
    upPose(m, T); m.armR.rotation.z = 0; m.armR.rotation.x = -2.4; idlePose(g, T, .2); g.armR.rotation.x = -1.1; g.armL.rotation.x = -1.6 - Math.abs(Math.sin(T * 7)) * .9; g.armL.rotation.z = .5;
    kern.forEach((q, i) => { const a = ((T * 1.5 + i * .13) % 1); q.position.set(-6 + Math.sin(i) * 1.5, 18 + a * 2 - a * a * 6, -6.5 + Math.cos(i) * .5); q.visible = T > 58.8; });
    const sw = T > 57.25; const k = ease(seg(T, sw ? 57.25 : 56.3, sw ? 59.9 : 57.25));
    if (!sw) look(camera, lerp(3, 1, k), 4, lerp(24, 22, k), -4, 10, -6, 0, T); else look(camera, lerp(0, -3, k), lerp(17, 18.5, k), lerp(4, 1, k), -6, 19, -8, 0, T); sh.focus(-4, 10, -6);
    return { popups: P(T, 56.6, 'BUT THEN...', '#ffffff', .13, true, .7).concat(P(T, 57.3, 'MRS. GRUMBLE?!', '#b07a4a', .13, true, 1.5)).concat(P(T, 58.9, 'EATING POPCORN!', '#ff3b3b', .13, true)), punch: T > 58.86 ? 58.86 : sw ? 57.25 : 56.32, vignette: .5 };
  } };
});
// 28 flashback: she made the same wish – a mountain of homework to grade
S(59.9, 64.1, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.4, hemi: 1.2, shadowSize: 18 }); const { scene } = sh; const camera = sh.camera; classroom(sh, 'GRADE ME!');
  const g = grumble('tired'); g.g.position.set(0, 0, -4); scene.add(g.g); box(scene, 18, 3.4, 4, 0x8d5a3b, 0, 1.7, -1, .1);
  const piles = []; for (let p = 0; p < 4; p++) for (let i = 0; i < 30; i++) { const s = box(scene, 2.2, .12, 2.8, 0xfffdf5, [-7, -4.3, 4.3, 7][p], 3.5 + i * .14, -1, .02); s.rotation.y = Math.sin(i * 3 + p) * .15; piles.push(s); }
  const sp = sparkles(scene, 50);
  return { ...sh, update(T) {
    idlePose(g, T, .2); if (T > 60.6 && T < 61.6) { shoutPose(g, T); g.setFace('grin'); } else g.setFace(T > 61.6 ? 'angry' : 'tired');
    sp(T, 0, 1, -4, T > 60.7 && T < 61.7 ? 1.4 : 0);
    const sw = T > 61.65; const k = ease(seg(T, sw ? 61.65 : 59.9, sw ? 64.1 : 61.65));
    if (!sw) look(camera, lerp(4, 2, k), 6, lerp(14, 10, k), 0, 5.4, -3, 0, T); else look(camera, lerp(-8, -4, k), lerp(9, 10, k), lerp(8, 6, k), 0, 6.5, -1, 0, T); sh.focus(0, 0, -2);
    return { popups: P(T, 60.05, 'FLASHBACK...', '#ffffff', .13, true, .65).concat(P(T, 60.7, 'SAME WISH!', '#ffd23a', .13, true, 1.0)).concat(P(T, 62.4, 'HATES GRADING!', '#ff2d55', .13, true)), punch: T > 62.43 ? 62.43 : sw ? 61.65 : 59.92, vignette: .4 };
  } };
});
// 29 end – Mila and Mrs. Grumble on the school roof at sunset sharing popcorn
S(64.1, 68.0, () => {
  const { sh, scene } = town({ seed: 29, shadow: 50, sky: 0xffb38a, sun: 1.8, backZ: -40 }); const camera = sh.camera; school(scene, 0, -10);
  const m = mila('grin'); m.g.position.set(-2, 14.8, -6); scene.add(m.g); const g = grumble('grin'); g.g.position.set(2.5, 14.8, -6); scene.add(g.g); box(g.armL, 1.1, 1.3, 1.1, 0xff3b3b, 0, -2.2, .5, .1); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    cheerPose(m, T); idlePose(g, T, .2); g.armL.rotation.x = -1.1; g.armR.rotation.z = 2.5 + Math.sin(T * 6) * .25; sp(T, 0, 14, -6, 1.2);
    const u = ease(seg(T, 64.1, 68)); look(camera, lerp(-14, 12, u), lerp(16, 20, u), lerp(24, 22, u), 0, 17, -6, 0, T); sh.focus(0, 10, -6);
    return { endcard: T - 64.6, popups: P(T, 64.15, 'WHAT WOULD YOU WISH?', '#ffd23a', .3, false, 3.8), punch: 64.12 };
  } };
});
