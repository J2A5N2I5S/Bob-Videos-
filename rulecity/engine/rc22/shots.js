// RC22 – In a town where whoever is last in line becomes mayor. Timed to rc22/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, dustSystem } from '../kit.js';

export const TOTAL = 69.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 2.6;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0xff6b6b, 0x4ecdc4, 0xffd166, 0x5e60ce, 0xf78c6b, 0x06d6a0, 0x118ab2, 0xef476f];
const MAX = { skin: SKINS.tan, shirt: 0xff7f2a, pants: 0x23314d, hair: 'cap', capColor: 0xd62828, shoes: 0xffffff, face: 'grin' };
const PICKLE = { skin: SKINS.pale, shirt: 0x6a994e, pants: 0x386641, hair: 'bun', hairColor: 0xcfcfcf, glasses: true, dress: 0x6a994e, shoes: 0x5a3825, face: 'determined' };
const MAIL = { skin: SKINS.brown, shirt: 0x8ecae6, pants: 0x1d3557, hair: 'cap', capColor: 0x1d3557, shoes: 0x111111, face: 'grin' };
const LOU = { skin: SKINS.light, shirt: 0xb08968, vest: 0x7f5539, pants: 0x6d4c41, hair: 'bald', mustache: true, glasses: true, shoes: 0x3a2a1a, face: 'happy' };
const BAKER = { skin: SKINS.light, shirt: 0xffffff, pants: 0xdddddd, hair: 'cap', capColor: 0xffffff, shoes: 0x777777, face: 'shock' };
const max = (f = 'grin') => makeChar({ ...MAX, face: f });
const pickle = (f = 'determined') => makeChar({ ...PICKLE, face: f });
const mail = (f = 'grin') => makeChar({ ...MAIL, face: f });
function lou(f = 'happy') { const c = makeChar({ ...LOU, face: f }); c.g.scale.setScalar(.72); return c; }

// ---------- helpers ----------
function textSprite(txt, col = '#ffffff', s = 1.5, w = 128) {
  const t = canvasTex(w, 128, g => { g.font = `700 ${w > 128 ? 80 : 100}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a2a4a'; g.strokeText(txt, w / 2, 70); g.fillStyle = col; g.fillText(txt, w / 2, 70); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.scale.set(s * w / 128, s, 1); return sp;
}
function skateboard(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.4, .2, 3.6, 0x3a86ff, 0, .55, 0, .09); box(g, 1.2, .05, 3.2, 0x222222, 0, .67, 0, .02);
  [[-.5, 1.2], [.5, 1.2], [-.5, -1.2], [.5, -1.2]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .25, 12), M(0xffd166)); w.rotation.z = Math.PI / 2; w.position.set(x, .25, z); w.castShadow = true; g.add(w); });
  return g;
}
function trashCan(parent) {
  const g = new THREE.Group(); parent.add(g);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.4, 4, 18), M(0x7d8597, { metalness: .3, roughness: .5 })); c.position.y = 2; c.castShadow = c.receiveShadow = true; g.add(c);
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.55 - i * .03, .07, 6, 24), M(0x5c677d)); r.rotation.x = Math.PI / 2; r.position.y = .8 + i * 1.3; g.add(r); }
  const lid = new THREE.Group(); lid.position.set(0, 4.05, 0); g.add(lid);
  const l = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, .25, 18), M(0x5c677d, { metalness: .3 })); l.castShadow = true; lid.add(l); box(lid, .8, .25, .25, 0x5c677d, 0, .25, 0, .05);
  return { g, lid };
}
function crown(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  const gold = M(0xffd166, { metalness: .6, roughness: .3, emissive: 0x6a4a00, emissiveIntensity: .3 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, .5, 16, 1, true), gold); b.material.side = THREE.DoubleSide; g.add(b);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const p = new THREE.Mesh(new THREE.ConeGeometry(.25, .6, 4), gold); p.position.set(Math.cos(a) * .8, .5, Math.sin(a) * .8); g.add(p); const j = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), M(0xef476f)); j.position.set(Math.cos(a) * .86, 0, Math.sin(a) * .86); g.add(j); }
  return g;
}
function baguette(parent) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.28, 2.6, 4, 10), M(0xd9a35b)); m.castShadow = true; parent.add(m); return m; }
function sash(c, col = 0xef476f) { const s = box(c.hips, .35, 2.4, 1.12, col, 0, 1.05, 0, .06); s.rotation.z = .65; return s; }
function cane(c) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 2.2, 8), M(0x5a3418)); m.position.set(0, -1.8, .3); c.armR.add(m); return m; }
function crownOn(c) { const cr = crown(c.head, .85); cr.position.set(0, 1.55, 0); return cr; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5 + Math.sin(T * 9) * .08; c.armR.rotation.z = .15; c.head.rotation.y = 0; }
function flailPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 16); c.armL.rotation.z = -2.2 - s * .5 * k; c.armR.rotation.z = 2.2 + s * .5 * k; c.legL.rotation.x = s * .7 * k; c.legR.rotation.x = -s * .7 * k; }
function backPose(c, T, k = .8) { runPose(c, -T * 9, k); c.hips.rotation.x = -.15; }
function tiptoe(c, T) { runPose(c, T * 6, .35); c.armL.rotation.z = -.6; c.armR.rotation.z = .6; c.armL.rotation.x = -.8; c.armR.rotation.x = -.8; c.hips.rotation.x = .3; c.hips.position.y = 2.2 + Math.abs(Math.sin(T * 6)) * .2; }
function skatePose(c, T) { resetPose(c); c.legL.rotation.x = .35; c.legR.rotation.x = -.35; c.armL.rotation.z = -1.1 + Math.sin(T * 4) * .1; c.armR.rotation.z = 1.1 - Math.sin(T * 4) * .1; c.hips.rotation.y = -.5; c.head.rotation.y = .5; c.hips.position.y = 2.4; }
// a queue of random people along a path fn(i) -> [x,z,ry]
function queue(scene, n, path, seed = 1, skip = []) {
  const out = [];
  for (let i = 0; i < n; i++) { if (skip.includes(i)) { out.push(null); continue; } const c = randomChar(pick(['happy', 'grin', 'determined', 'shock', 'neutral'])); const [x, z, ry] = path(i); c.g.position.set(x, 0, z); c.g.rotation.y = ry; scene.add(c.g); c.ph = i * .7; out.push(c); }
  return out.filter(Boolean);
}

// ---------- environments ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xa8e1ff, fog: o.fog ?? [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.ground ?? 0xcfe3a0, 1200); patch(scene, 0, 14, 1200, 9, 0x5f6673, .02);
  for (let i = -40; i < 40; i++) patch(scene, i * 6, 14, 2.6, .35, 0xffffff, .03);
  patch(scene, 0, 5, 1200, 8, 0xe3d9c6, .025);
  const cols = o.cols ?? COLS;
  for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -4, 11.5, 12 + (i * 5) % 10, 10, cols[(i + (o.seed ?? 0)) % cols.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 48, 13, 12 + (i * 3) % 8, 10, cols[(i + 2) % cols.length]);
  if (o.trees !== false) [-36, -11, 14, 39].forEach(x => { tree(scene, x, 9.5, 0x8ac926, .7); });
  if (o.lamps !== false) [-24, 2, 27].forEach(x => lamp(scene, x, 9.2));
  return { sh, scene };
}
// street with a long queue along the sidewalk (x direction), front at x=+front
function lineStreet(o = {}) {
  const T = town(o); const { scene } = T;
  const q = queue(scene, o.n ?? 26, i => [(o.front ?? 30) - i * 3.1, 6.5 + Math.sin(i * 1.7) * .4, Math.PI / 2], o.seed ?? 3, o.skip ?? []);
  return { ...T, q };
}
function bakeryFront(scene, x = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, -2); scene.add(g);
  box(g, 16, 11, 6, 0xffe5b4, 0, 5.5, 0, .1); box(g, 17, .8, 7, 0xb5835a, 0, 11.4, 0, .1);
  for (let k = 0; k < 8; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(2, .3, 3.4), M(k % 2 ? 0xffffff : 0xef476f)); st.position.set(-7 + k * 2, 7.6, 4.1); st.rotation.x = .35; st.castShadow = true; g.add(st); }
  const s = sign('BAKERY', 8, 2, '#7f5539', '#ffe5b4'); s.position.set(0, 9.4, 3.1); g.add(s);
  box(g, 3.6, 6, .3, 0x7f5539, -3, 3, 3.05, .05); box(g, 5, 3.6, .2, M(0x9fd2ff, { roughness: .1 }), 3.5, 4, 3.05, .05);
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.25, 1.6, 4, 8), M(0xd9a35b)); b.rotation.z = Math.PI / 2; b.position.set(1.8 + (i % 3) * .9, 2.6 + Math.floor(i / 3) * .5, 3.4); g.add(b); }
  return g;
}
function bakeryInside() {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.4, hemi: 1.55, shadowSize: 22 }); const { scene } = sh;
  room(scene, 30, 26, 12, 0xffe5b4, M(0xc9a27a, { roughness: .9 }));
  box(scene, 16, 3.4, 3, 0x7f5539, 0, 1.7, -4, .1); box(scene, 16.4, .3, 3.4, 0xf2e8cf, 0, 3.55, -4, .05);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.3, 1.8, 4, 8), M(0xd9a35b)); b.rotation.z = Math.PI / 2 + (i % 2) * .2; b.position.set(-6 + i * 1.5, 4.0, -4.3); b.castShadow = true; scene.add(b); }
  for (let r = 0; r < 3; r++) { box(scene, 14, .25, 1.6, 0x7f5539, 0, 6 + r * 2, -12.2, .05); for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.55, 10, 8), M(pick([0xd9a35b, 0xb5835a, 0xe9c46a]))); m.scale.y = .7; m.position.set(-6 + i * 2, 6.5 + r * 2, -12.1); scene.add(m); } }
  const s = sign('FRESH BREAD', 8, 1.8, '#ef476f', '#ffffff'); s.position.set(0, 12.2 - 1.6, -12.8); scene.add(s);
  return { sh, scene };
}
function busStopScene() {
  const T = town({ seed: 4 }); const { scene } = T;
  const st = new THREE.Group(); st.position.set(0, 0, 7.5); scene.add(st);
  box(st, 10, .3, 3.6, M(0x9fd2ff, { transparent: true, opacity: .6 }), 0, 6, 0, .05);
  [-4.8, 4.8].forEach(x => box(st, .3, 6, .3, 0x34495e, x, 3, -1.6, .05)); box(st, 10, 4, .15, M(0x9fd2ff, { transparent: true, opacity: .35 }), 0, 3.5, -1.7, .02);
  const s = sign('BUS STOP', 4.4, 1.3, '#118ab2', '#ffffff'); s.position.set(-7, 6, 0); st.add(s); box(st, .3, 6, .3, 0x34495e, -7, 3, -.2, .05);
  const bus = vehicle(scene, 0x06d6a0, 14, true);
  return { ...T, bus };
}

// ======================= SHOTS =======================
// 1. HOOK: stampede running toward camera, Max on skateboard in front
S(0, 1.5, () => {
  const { sh, scene } = town({ seed: 1 }); const camera = sh.camera;
  const crowd = []; const r = rng(4); for (let i = 0; i < 22; i++) { const c = randomChar(pick(['shock', 'grin', 'determined'])); c.g.rotation.y = Math.PI / 2; c.o = [-6 - (i % 6) * 3.5 - r() * 2, 8 + Math.floor(i / 6) * 2.6 + r()]; scene.add(c.g); crowd.push(c); }
  const m = max('determined'); scene.add(m.g); m.g.rotation.y = Math.PI / 2; const sb = skateboard(scene); sb.rotation.y = Math.PI / 2;
  const dust = dustSystem(scene, 20);
  return { ...sh, update(T) {
    const x = T * 16; crowd.forEach((c, i) => { c.g.position.set(x + c.o[0], 0, c.o[1]); runPose(c, T * 14 + i); });
    m.g.position.set(x + 4, .5, 11); skatePose(m, T); sb.position.set(x + 4, 0, 11); dust(T % 1.2, x - 10, 10);
    look(camera, x + 15, 3, 19, x - 2, 3.6, 10, .12, T); sh.focus(x, 0, 10);
    return { popups: P(T, .05, 'RUN TO THE BACK!', '#ffd166', .13, true), punch: 0, speed: .7, vignette: .2 };
  } };
});
// 2. one giant line – camera flies along the queue
S(1.5, 3.1, () => {
  const L = lineStreet({ seed: 2, n: 34, front: 60 }); const { sh } = L; const camera = sh.camera;
  return { ...sh, update(T) {
    L.q.forEach(c => idlePose(c, T + c.ph, .6));
    const u = ease(seg(T, 1.5, 3.1)); const x = lerp(60, -20, u); look(camera, x + 6, lerp(6, 14, u), 20, x - 12, 3, 6, 0, T); sh.focus(x, 0, 6);
    return { popups: P(T, 2.64, 'ONE GIANT LINE!', '#ffffff', .13, true), punch: 1.5, speed: .3 };
  } };
});
// 3. the line keeps going... heads turn back
S(3.1, 4.6, () => {
  const L = lineStreet({ seed: 3, n: 20, front: 20 }); const { sh, scene } = L; const camera = sh.camera;
  const dots = textSprite('...', '#ffffff', 2.4, 256); scene.add(dots);
  return { ...sh, update(T) {
    L.q.forEach((c, i) => { idlePose(c, T + c.ph, .3); c.head.rotation.y = -1.2 * seg(T, 3.2 + i * .05, 3.6 + i * .05); });
    dots.position.set(-12, 9 + Math.sin(T * 5) * .3, 6);
    const u = ease(seg(T, 3.1, 4.6)); look(camera, lerp(-30, -24, u), 4, lerp(14, 16, u), lerp(-10, 2, u), 3.5, 6, 0, T); sh.focus(-10, 0, 6);
    return { popups: P(T, 3.12, 'NO END?!', '#4ecdc4', .13, true), punch: 3.1 };
  } };
});
// 4. wait till you see who becomes mayor – empty mayor chair with '?'
S(4.6, 6.05, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.4, hemi: 1.5, shadowSize: 22 }); const { scene } = sh; const camera = sh.camera;
  room(scene, 30, 26, 12, 0x5e60ce, M(0x8d5a2b, { roughness: .9 }));
  const ch = new THREE.Group(); scene.add(ch); box(ch, 5, 1, 4, 0xd62828, 0, 2.4, 0, .2); box(ch, 5, 7, 1, 0xd62828, 0, 5, -1.8, .3); box(ch, 5.6, .5, 1.4, 0xffd166, 0, 8.6, -1.8, .2); [-2.6, 2.6].forEach(x => box(ch, .6, 2.6, 4, 0xffd166, x, 3, 0, .2));
  const cr = crown(scene, 1.4); const q = textSprite('?', '#ffd166', 4, 128); scene.add(q);
  const pl = sign('MAYOR', 6, 1.4, '#ffd166', '#5e60ce'); pl.position.set(0, 10.6, -2.2); scene.add(pl);
  return { ...sh, update(T) {
    cr.position.set(0, 3.6 + Math.sin(T * 3) * .2, 0); cr.rotation.y = T * 1.5; q.position.set(0, 7, 2.5); q.material.rotation = Math.sin(T * 5) * .2;
    const k = easeOut(seg(T, 4.6, 6.05)); look(camera, lerp(-4, 2, k), lerp(5, 6, k), lerp(20, 13, k), 0, 5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 4.96, 'WHO BECOMES MAYOR?', '#ffffff', .13, true), punch: 4.96, vignette: .35 };
  } };
});
// 5. In a town where whoever is last in line... – rule sign slams down
S(6.05, 7.65, () => {
  const L = lineStreet({ seed: 5, n: 10, front: 12 }); const { sh, scene } = L; const camera = sh.camera;
  const s = sign('LAST IN LINE\n= MAYOR', 12, 5, '#ef476f', '#ffffff'); scene.add(s); box(scene, .4, 6, .4, 0x34495e, -24, 3, 2.5, .05);
  return { ...sh, update(T) {
    L.q.forEach(c => idlePose(c, T + c.ph, .5)); const u = seg(T, 6.1, 6.45); s.position.set(-24, lerp(26, 8.5, easeIn(u)), 3); s.rotation.z = Math.sin(T * 20) * .05 * (1 - seg(T, 6.45, 7));
    const k = ease(seg(T, 6.05, 7.65)); look(camera, lerp(-14, -19, k), 6.5, 28, -22, 6.5, 4, T > 6.45 && T < 6.7 ? .2 : 0, T); sh.focus(-16, 0, 6);
    return { popups: P(T, 7.49, 'LAST = MAYOR!', '#ffd166', .13, true), punch: 6.45 };
  } };
});
// 6. becomes mayor – crown drops onto the last person
S(7.65, 9.25, () => {
  const L = lineStreet({ seed: 6, n: 8, front: 10 }); const { sh, scene } = L; const camera = sh.camera;
  const last = L.q[L.q.length - 1]; const cr = crown(scene, 1); const conf = confettiSystem(scene, 50, new THREE.Vector3(last.g.position.x, 9, 6.5));
  return { ...sh, update(T) {
    L.q.forEach(c => idlePose(c, T + c.ph, .5)); const u = seg(T, 7.8, 8.6); const p = last.g.position; cr.position.set(p.x, lerp(16, 6.35, easeIn(u)), p.z); cr.rotation.y = T * 3;
    if (T > 8.6) { cheerPose(last, T); last.setFace('grin'); } conf(T - 8.65);
    const k = ease(seg(T, 7.65, 9.25)); look(camera, p.x + lerp(9, 5, k), 5, p.z + lerp(13, 10, k), p.x, 5, p.z, 0, T); sh.focus(p.x, 0, p.z);
    return { popups: P(T, 8.69, 'MAYOR!', '#ffd166', .13, true), punch: 8.65, flash: T > 8.6 ? .3 * Math.exp(-(T - 8.6) * 6) : 0 };
  } };
});
// 7. At the bakery – people walking backwards out of the door
S(9.25, 10.75, () => {
  const { sh, scene } = town({ seed: 7, front: false, lamps: false }); const camera = sh.camera; bakeryFront(scene, 0);
  const ps = [0, 1, 2, 3].map(i => { const c = randomChar('shock'); c.g.position.set(-3 + i * 2.2, 0, 4); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    ps.forEach((c, i) => { const u = seg(T, 9.3 + i * .12, 10.7); c.g.position.z = lerp(4, 13, u); c.g.rotation.y = 0; backPose(c, T + i); });
    const k = ease(seg(T, 9.25, 10.75)); look(camera, lerp(-10, -6, k), 5, lerp(30, 27, k), 0, 5.5, 3, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 9.53, 'BAKERY', '#ffe5b4', .13, true), punch: 9.25 };
  } };
});
// 8. inside: nobody wants to be first – baker waits, customers push each other back
S(10.75, 11.95, () => {
  const I = bakeryInside(); const { sh, scene } = I; const camera = sh.camera;
  const b = makeChar(BAKER); b.g.position.set(0, 0, -7); scene.add(b.g);
  const cs = [0, 1, 2].map(i => { const c = randomChar(['angry', 'determined', 'shock'][i]); c.g.position.set([-6, 6, -3.4][i], 0, 2 + i * .5); c.g.rotation.y = Math.PI; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    idlePose(b, T, .3); b.armL.rotation.z = -.8; b.armR.rotation.z = .8;
    cs.forEach((c, i) => { c.g.position.z = 2 + i * 1.5 + seg(T, 10.8, 11.9) * 4; backPose(c, T + i, .6); c.armR.rotation.x = -1.3; c.armL.rotation.x = -1.3; c.g.rotation.y = Math.PI + Math.sin(T * 8 + i) * .2; });
    const k = ease(seg(T, 10.75, 11.95)); look(camera, lerp(2, -2, k), 10, lerp(19, 16, k), 0, 3.5, -4, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 11.21, 'FIRST? NO WAY!', '#ef476f', .13, true), punch: 11.21 };
  } };
});
// 9. At the bus stop – bus arrives, everyone shoves to the back
S(11.95, 13.4, () => {
  const B = busStopScene(); const { sh, scene, bus } = B; const camera = sh.camera;
  const ps = [0, 1, 2, 3, 4].map(i => { const c = randomChar('determined'); c.g.position.set(-6 + i * 3, 0, 9); c.g.rotation.y = Math.PI / 2; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const u = easeOut(seg(T, 11.95, 12.9)); bus.position.set(lerp(70, 2, u), 0, 14); bus.rotation.y = Math.PI;
    ps.forEach((c, i) => idlePose(c, T + i, .5));
    const k = ease(seg(T, 11.95, 13.4)); look(camera, lerp(16, 10, k), 5, 26, 2, 4, 9, T > 12.8 && T < 13 ? .15 : 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 12.25, 'BUS STOP', '#4ecdc4', .13, true), punch: 12.9 };
  } };
});
S(13.4, 14.85, () => {
  const B = busStopScene(); const { sh, scene, bus } = B; const camera = sh.camera; bus.position.set(2, 0, 14); bus.rotation.y = Math.PI;
  const ps = [0, 1, 2, 3, 4, 5].map(i => { const c = randomChar(pick(['angry', 'shock', 'determined'])); c.g.position.set(-2 + i * 2.4, 0, 9); c.g.rotation.y = Math.PI / 2; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    ps.forEach((c, i) => { c.g.position.x = -2 + i * 2.4 - seg(T, 13.45, 14.8) * (10 + i * 1.5); backPose(c, T + i); c.armL.rotation.x = -1.4; c.armR.rotation.x = -1.4; });
    const k = ease(seg(T, 13.4, 14.85)); look(camera, lerp(-14, -18, k), 5, lerp(22, 18, k), lerp(2, -6, k), 3.5, 9, .04, T); sh.focus(-4, 0, 9);
    return { popups: P(T, 13.53, 'PUSH TO THE BACK!', '#ffd166', .13, true), punch: 13.53, speed: .25 };
  } };
});
// 10. even the dogs line up behind their owners
function dog(parent, col = 0xc68642, s = .8) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  const body = new THREE.Group(); body.position.y = 2.1; g.add(body); box(body, 2, 1.6, 3.4, col, 0, 0, 0, .35);
  const head = new THREE.Group(); head.position.set(0, 1.1, 1.9); body.add(head); box(head, 1.8, 1.6, 1.6, col, 0, .3, 0, .35); box(head, 1, .7, .9, 0xf3dcc0, 0, -.05, 1.0, .25); box(head, .4, .3, .3, 0x1b1b1b, 0, .25, 1.5, .1);
  [-.5, .5].forEach(x => { box(head, .3, .38, .1, 0x1b1b1b, x, .65, .82, .08); box(head, .3, 1.1, .7, 0x7a4a24, x * 1.9, .3, -.1, .12); });
  const legs = []; [[-.6, 1.1], [.6, 1.1], [-.6, -1.1], [.6, -1.1]].forEach(([x, z]) => { const p = new THREE.Group(); p.position.set(x, -.6, z); body.add(p); box(p, .6, 1.5, .6, col, 0, -.65, 0, .2); legs.push(p); });
  const tail = box(body, .3, .3, 1.3, col, 0, .9, -2, .12); tail.rotation.x = .7;
  return { g, body, legs, tail, run(T) { const s = Math.sin(T * 16); legs[0].rotation.x = legs[3].rotation.x = s; legs[1].rotation.x = legs[2].rotation.x = -s; body.position.y = 2.1 + Math.abs(Math.cos(T * 16)) * .4; }, idle(T) { legs.forEach(l => l.rotation.x = 0); tail.rotation.y = Math.sin(T * 14) * .6; body.position.y = 2.1; } };
}
S(14.85, 17.05, () => {
  const { sh, scene } = town({ seed: 8 }); const camera = sh.camera;
  const pairs = []; for (let i = 0; i < 5; i++) { const c = randomChar('happy'); c.g.position.set(10 - i * 7, 0, 7); c.g.rotation.y = Math.PI / 2; scene.add(c.g); const d = dog(scene, pick([0xc68642, 0xf1e3c6, 0x6d4c41, 0x222222]), .7); d.g.position.set(10 - i * 7 - 3.4, 0, 7); d.g.rotation.y = Math.PI / 2; pairs.push([c, d]); }
  const late = dog(scene, 0xe9c46a, .7); late.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    pairs.forEach(([c, d], i) => { idlePose(c, T + i, .4); d.idle(T + i); });
    const u = seg(T, 15.2, 16.2); late.g.position.set(lerp(-40, -27.4, u), 0, 7); if (u < 1) late.run(T); else late.idle(T);
    const k = ease(seg(T, 14.85, 17.05)); look(camera, lerp(14, -6, k), lerp(5, 6, k), 20, lerp(6, -14, k), 2.5, 7, 0, T); sh.focus(-6, 0, 7);
    return { popups: P(T, 15.21, 'EVEN THE DOGS!', '#ffffff', .13, true), punch: 16.2 };
  } };
});
// 11. CTA comment – Max points at the viewer
S(17.05, 18.5, () => {
  const L = lineStreet({ seed: 9, n: 8, front: 18 }); const { sh, scene } = L; const camera = sh.camera;
  const m = max('grin'); m.g.position.set(-8, 0, 9.5); scene.add(m.g);
  return { ...sh, update(T) {
    L.q.forEach(c => idlePose(c, T + c.ph, .4)); pointPose(m, T);
    const u = seg(T, 17.05, 18.5); look(camera, lerp(-7.2, -7.6, u), 5.2, lerp(25, 22, u), -7.8, 4.6, 9.5); sh.focus(-8, 0, 9);
    return { popups: P(T, 17.61, 'LAST?', '#ffd166', .13, true), cta: { kind: 'comment', t0: 17.15, text: 'COMMENT "LAST"', sub: 'would you fight for the back?' }, punch: 17.61 };
  } };
});
S(18.5, 19.95, () => {
  const L = lineStreet({ seed: 9, n: 8, front: 18 }); const { sh, scene } = L; const camera = sh.camera;
  const m = max('grin'); m.g.position.set(-8, 0, 9.5); scene.add(m.g);
  return { ...sh, update(T) {
    L.q.forEach(c => idlePose(c, T + c.ph, .4)); pointPose(m, T); m.armL.rotation.z = -2.4 + Math.sin(T * 10) * .2;
    const u = seg(T, 18.5, 19.95); look(camera, lerp(-11, -10, u), 4.4, lerp(20, 19, u), -7.8, 4.6, 9.5); sh.focus(-8, 0, 9);
    return { cta: { kind: 'comment', t0: 17.15, text: 'COMMENT "LAST"', sub: 'would you fight for the back?' }, punch: 18.5, popups: P(T, 18.65, 'FIGHT FOR THE BACK!', '#ffffff', .13, true) };
  } };
});
// 12. Today is election day – banner + confetti
S(19.95, 21.45, () => {
  const L = lineStreet({ seed: 10, n: 14, front: 16 }); const { sh, scene } = L; const camera = sh.camera;
  const b = sign('ELECTION DAY!', 18, 3.6, '#5e60ce', '#ffd166'); b.position.set(0, 17, 1); scene.add(b);
  const conf = confettiSystem(scene, 80, new THREE.Vector3(0, 17, 6));
  return { ...sh, update(T) {
    L.q.forEach((c, i) => cheerPose(c, T + i * .3)); conf(T - 20.0);
    const k = ease(seg(T, 19.95, 21.45)); look(camera, lerp(-6, 6, k), lerp(8, 11, k), 34, 0, 9, 4, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 20.53, 'ELECTION DAY!', '#ffd166', .13, true), punch: 19.97 };
  } };
});
// 13. the whole town lines up – aerial sweep down the street
S(21.45, 23.3, () => {
  const L = lineStreet({ seed: 11, n: 40, front: 70 }); const { sh, scene } = L; const camera = sh.camera;
  return { ...sh, update(T) {
    L.q.forEach(c => idlePose(c, T + c.ph, .5));
    const u = ease(seg(T, 21.45, 23.3)); look(camera, lerp(80, 10, u), lerp(30, 22, u), 40, lerp(50, -20, u), 0, 6, 0, T); sh.focus(lerp(50, -20, u), 0, 6);
    return { popups: P(T, 21.81, 'THE WHOLE TOWN!', '#ffffff', .13, true), punch: 21.81 };
  } };
});
// 14. the most cro– crowded street – packed crowd, top down zoom
S(23.3, 25.5, () => {
  const { sh, scene } = town({ seed: 12 }); const camera = sh.camera; const r = rng(77);
  const cs = []; for (let i = 0; i < 44; i++) { const c = randomChar(pick(['shock', 'angry', 'grin', 'neutral'])); c.g.position.set(-22 + (i % 11) * 4 + r() * 1.2, 0, 4 + Math.floor(i / 11) * 3.2 + r()); c.g.rotation.y = Math.PI / 2 + (r() - .5) * .8; scene.add(c.g); cs.push(c); }
  return { ...sh, update(T) {
    cs.forEach((c, i) => { idlePose(c, T + i, .8); c.g.position.x += Math.sin(T * 6 + i) * .01; });
    const k = ease(seg(T, 23.3, 25.5)); look(camera, lerp(-6, 0, k), lerp(34, 22, k), lerp(30, 24, k), 0, 0, 9, T > 24.1 && T < 24.4 ? .25 : 0, T); sh.focus(0, 0, 9);
    return { popups: P(T, 24.13, 'SO CROWDED!', '#ef476f', .13, true), punch: 24.13 };
  } };
});
// 15. Max hides in a trash can at the very end
S(25.5, 27.95, () => {
  const L = lineStreet({ seed: 13, n: 6, front: 14, trees: false }); const { sh, scene } = L; const camera = sh.camera;
  const tc = trashCan(scene); tc.g.position.set(-7, 0, 6.5); const m = max('grin'); m.g.position.set(-7, 0, 6.5); m.g.rotation.y = -.45; scene.add(m.g);
  const arrow = textSprite('⬇', '#ffd166', 2.4, 128); scene.add(arrow);
  return { ...sh, update(T) {
    L.q.forEach(c => idlePose(c, T + c.ph, .4)); const peek = seg(T, 26.2, 26.6) - seg(T, 27.4, 27.7);
    tc.lid.position.set(peek * 2.2, 4.05 + peek * .6, 0); tc.lid.rotation.z = -peek * 1.1; resetPose(m); m.g.position.y = lerp(-3.6, -.1, peek); m.head.rotation.y = Math.sin(T * 4) * .4 * peek;
    arrow.position.set(-7, 9 + Math.sin(T * 6) * .4, 6.5); arrow.visible = T > 26.9;
    const k = ease(seg(T, 25.5, 27.95)); look(camera, lerp(-14, -12, k), lerp(6, 5, k), lerp(20, 16, k), -7, 3.6, 6.5, 0, T); sh.focus(-7, 0, 6.5);
    return { popups: [...P(T, 25.6, 'MAX', '#ff7f2a', .13, true, 0.75), ...P(T, 26.37, 'TRASH CAN?!', '#ffffff', .13, true)], punch: 26.37 };
  } };
});
// 16. He is last! – crown pops over the trash can
S(27.95, 29.45, () => {
  const L = lineStreet({ seed: 13, n: 6, front: 14, trees: false }); const { sh, scene } = L; const camera = sh.camera;
  const tc = trashCan(scene); tc.g.position.set(-7, 0, 6.5); tc.lid.position.set(2.2, 4.65, 0); tc.lid.rotation.z = -1.1; const m = max('grin'); m.g.position.set(-7, -.1, 6.5); m.g.rotation.y = .3; scene.add(m.g);
  const cr = crown(scene, 1); const conf = confettiSystem(scene, 40, new THREE.Vector3(-7, 8, 6.5));
  return { ...sh, update(T) {
    L.q.forEach(c => idlePose(c, T + c.ph, .4)); resetPose(m); m.armL.rotation.z = -2.7 + Math.sin(T * 12) * .2; m.armR.rotation.z = 2.7 - Math.sin(T * 12) * .2;
    const u = seg(T, 28.0, 28.6); cr.position.set(-7, lerp(13, 8.4, easeOut(u)) + Math.sin(T * 5) * .15, 6.5); cr.rotation.y = T * 2; conf(T - 28.6);
    const k = easeOut(seg(T, 27.95, 28.7)); look(camera, -7 + lerp(4, 1, k), lerp(5, 5.6, k), 6.5 + lerp(16, 9, k), -7, 5.2, 6.5, .08 * (1 - k), T); sh.focus(-7, 0, 6.5);
    return { popups: P(T, 28.61, 'HE IS LAST!', '#ffd166', .13, true), punch: 28.61, flash: T > 28.6 ? .35 * Math.exp(-(T - 28.6) * 6) : 0 };
  } };
});
// 17. But then Mrs. Pickle sneaks behind him
S(29.45, 31.85, () => {
  const L = lineStreet({ seed: 13, n: 6, front: 14, trees: false }); const { sh, scene } = L; const camera = sh.camera;
  const tc = trashCan(scene); tc.g.position.set(-7, 0, 6.5); tc.lid.position.set(2.2, 4.65, 0); tc.lid.rotation.z = -1.1; const m = max('shock'); m.g.position.set(-7, -.1, 6.5); m.g.rotation.y = -1; scene.add(m.g);
  const p = pickle(); scene.add(p.g); p.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    L.q.forEach(c => idlePose(c, T + c.ph, .4)); idlePose(m, T, .2); m.g.position.y = -.1;
    const u = seg(T, 29.5, 31.2); p.g.position.set(lerp(-22, -11, u), 0, 6.6); if (u < 1) tiptoe(p, T); else { idlePose(p, T, .2); p.setFace('grin'); }
    if (T > 31.2) m.head.rotation.y = -1;
    const k = ease(seg(T, 29.45, 31.85)); look(camera, lerp(-20, -10, k), 4.5, lerp(18, 20, k), lerp(-16, -9, k), 3.5, 6.5, 0, T); sh.focus(-10, 0, 6.5);
    return { popups: P(T, 30.05, 'MRS. PICKLE!', '#6a994e', .13, true), punch: 30.05, popups2: [] };
  } };
});
// 18. Then the mailman
S(31.85, 33.0, () => {
  const L = lineStreet({ seed: 14, n: 4, front: 2 }); const { sh, scene } = L; const camera = sh.camera;
  const p = pickle('grin'); p.g.position.set(-11, 0, 6.6); p.g.rotation.y = Math.PI / 2; scene.add(p.g);
  const ml = mail(); ml.g.rotation.y = Math.PI / 2; scene.add(ml.g); const bag = box(ml.hips, .6, 1.4, 1.4, 0x7f5539, -1.2, .8, 0, .1);
  const letters = []; for (let i = 0; i < 8; i++) { const l = box(scene, .8, .05, .5, 0xffffff, 0, 0, 0, .02); letters.push(l); }
  return { ...sh, update(T) {
    L.q.forEach(c => idlePose(c, T + c.ph, .4)); idlePose(p, T, .2);
    const u = seg(T, 31.85, 32.6); ml.g.position.set(lerp(-34, -15, u), 0, 6.6); if (u < 1) runPose(ml, T * 14); else { idlePose(ml, T, .2); ml.armR.rotation.z = 2.6; }
    letters.forEach((l, i) => { const t = (T - 31.9 - i * .08); l.visible = t > 0 && u < 1; l.position.set(ml.g.position.x - 1 - t * 4, 3 + Math.sin(t * 5 + i) * .8 + t * 1.5, 6.6 + Math.sin(i) * 1.5); l.rotation.set(t * 5, t * 3, i); });
    const k = ease(seg(T, 31.85, 33.0)); look(camera, lerp(-26, -20, k), 4, 19, lerp(-24, -14, k), 3.5, 6.6, .03, T); sh.focus(-16, 0, 6.6);
    return { popups: P(T, 32.13, 'THE MAILMAN!', '#8ecae6', .13, true), punch: 31.86, speed: u < 1 ? .3 : 0 };
  } };
});
// 19. Then a whole school bus!
S(33.0, 34.95, () => {
  const { sh, scene } = town({ seed: 15 }); const camera = sh.camera;
  const ml = mail(); ml.g.position.set(-4, 0, 6.6); ml.g.rotation.y = Math.PI / 2; scene.add(ml.g);
  const bus = vehicle(scene, 0xffc300, 14, true); const bs = sign('SCHOOL BUS', 6, 1.2, '#111111', '#ffc300'); bs.position.set(0, 6.3, 1.9); bus.add(bs);
  const kids = [0, 1, 2, 3].map(i => { const c = randomChar('grin'); c.g.scale.setScalar(.6); scene.add(c.g); c.g.rotation.y = Math.PI / 2; return c; });
  const dust = dustSystem(scene, 20);
  return { ...sh, update(T) {
    idlePose(ml, T, .2); if (T > 33.9) { ml.setFace('shock'); flailPose(ml, T, .5); }
    const u = easeOut(seg(T, 33.0, 33.9)); bus.position.set(lerp(-70, -18, u), 0, 13); dust(T - 33.85, -12, 13);
    kids.forEach((c, i) => { const v = seg(T, 34.1 + i * .12, 34.9); c.g.visible = v > 0; c.g.position.set(lerp(-14, -9 - i * 2, v), 0, lerp(11, 6.6, v)); runPose(c, T * 14 + i); });
    const k = ease(seg(T, 33.0, 34.95)); look(camera, lerp(-2, 4, k), 6, 32, -12, 4, 9, T > 33.85 && T < 34.1 ? .3 : 0, T); sh.focus(-10, 0, 9);
    return { popups: P(T, 33.81, 'SCHOOL BUS!', '#ffc300', .13, true), punch: 33.85 };
  } };
});
// 20. Everyone runs to the back!
S(34.95, 36.6, () => {
  const { sh, scene } = town({ seed: 16 }); const camera = sh.camera;
  const crowd = []; const r = rng(8); for (let i = 0; i < 26; i++) { const c = randomChar(pick(['shock', 'determined', 'angry'])); c.g.rotation.y = -Math.PI / 2; c.o = [i % 7 * 3 + r() * 2, 5 + Math.floor(i / 7) * 2.8 + r()]; scene.add(c.g); crowd.push(c); }
  return { ...sh, update(T) {
    const x = -(T - 34.95) * 15; crowd.forEach((c, i) => { c.g.position.set(x + c.o[0], 0, c.o[1]); runPose(c, T * 15 + i); });
    look(camera, x - 14, 4, 18, x + 6, 3.5, 8, .1, T); sh.focus(x, 0, 8);
    return { popups: P(T, 35.41, 'EVERYONE RUNS!', '#ffffff', .13, true), punch: 35.97, speed: .6 };
  } };
});
// 21. Max jumps on his skateboard
S(36.6, 38.05, () => {
  const { sh, scene } = town({ seed: 17 }); const camera = sh.camera;
  const m = max('determined'); scene.add(m.g); m.g.rotation.y = -Math.PI / 2; const sb = skateboard(scene); sb.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const j = seg(T, 37.0, 37.55); const MX = -2 - seg(T, 37.5, 38.05) * 8 + lerp(3, 0, j); const go = seg(T, 37.5, 38.05);
    sb.position.set(-2 - go * 8, 0, 8); m.g.position.set(-2 - go * 8 + lerp(3, 0, j), Math.sin(j * Math.PI) * 3 + j * .5, 8);
    if (j < 1) { runPose(m, T * 12, .7); m.armL.rotation.z = -2.5 * j; m.armR.rotation.z = 2.5 * j; } else skatePose(m, T);
    const k = ease(seg(T, 36.6, 38.05)); look(camera, MX + 2, 5, lerp(24, 21, k), MX, 4.5, 8, 0, T); sh.focus(-4, 0, 8);
    return { popups: P(T, 37.53, 'SKATEBOARD!', '#3a86ff', .13, true), punch: 37.55 };
  } };
});
// 22. races past them all
S(38.05, 39.65, () => {
  const L = lineStreet({ seed: 18, n: 30, front: 40 }); const { sh, scene } = L; const camera = sh.camera; L.q.forEach(c => c.g.rotation.y = -Math.PI / 2);
  const m = max('grin'); scene.add(m.g); m.g.rotation.y = -Math.PI / 2; const sb = skateboard(scene); sb.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    L.q.forEach((c, i) => { runPose(c, T * 12 + i, .8); c.g.position.x -= .08; });
    const x = 40 - (T - 38.05) * 34; m.g.position.set(x, .5, 10.5); skatePose(m, T); sb.position.set(x, 0, 10.5);
    look(camera, x - 10, 3.5, 17, x + 2, 3.5, 9, .08, T); sh.focus(x, 0, 9);
    return { popups: P(T, 38.69, 'ZOOM!', '#ffd166', .13, true), punch: 38.69, speed: .8 };
  } };
});
// 23. through the park
S(39.65, 41.25, () => {
  const sh = makeShell({ sky: 0xa8e1ff, fog: [120, 400], shadowSize: 45 }); const { scene } = sh; const camera = sh.camera;
  ground(scene, 0x7cc94f, 1200); const r = rng(31);
  for (let i = 0; i < 26; i++) tree(scene, -60 + r() * 120, -30 + r() * 70, pick([0x8ac926, 0x52b788, 0xf0a030]), .8 + r() * .5);
  const path = t => [Math.sin(t * .12) * 18, 30 - t * 2.4];
  for (let i = 0; i < 30; i++) { const [x, z] = path(i * 1.3); patch(scene, x, z, 4, 4, 0xe3d9c6, .02); }
  const q = queue(scene, 22, i => { const [x, z] = path(i * 1.5); return [x, z, Math.PI]; }, 31);
  const pond = patch(scene, 22, 0, 18, 12, 0x3fa9f5, .03);
  return { ...sh, update(T) {
    q.forEach(c => idlePose(c, T + c.ph, .5));
    const k = ease(seg(T, 39.65, 41.25)); look(camera, lerp(-30, -18, k), lerp(26, 30, k), lerp(50, 42, k), 0, 0, lerp(20, 0, k), 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 40.6, 'THROUGH THE PARK!', '#06d6a0', .13, true), punch: 39.66 };
  } };
});
// 24. over the bridge
S(41.25, 42.45, () => {
  const sh = makeShell({ sky: 0xa8e1ff, fog: [120, 400], shadowSize: 40 }); const { scene } = sh; const camera = sh.camera;
  ground(scene, 0x7cc94f, 1200); const river = patch(scene, 0, 0, 1200, 30, 0x2f8fd8, .05);
  box(scene, 60, 1.2, 8, 0xb5835a, 0, 4, 0, .1); [-1, 1].forEach(s => { box(scene, 60, .3, .3, 0x5a3418, 0, 6.6, s * 3.8, .05); for (let i = 0; i < 16; i++) box(scene, .3, 2.2, .3, 0x5a3418, -28 + i * 3.8, 5.6, s * 3.8, .05); });
  [-25, 0, 25].forEach(x => { const p = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.2, 4, 10), M(0x8d8d8d)); p.position.set(x, 2, 0); scene.add(p); });
  const q = queue(scene, 16, i => [24 - i * 3.3, Math.sin(i) * .8, -Math.PI / 2], 41); q.forEach(c => c.g.position.y = 4.6);
  const boat = new THREE.Group(); scene.add(boat); box(boat, 6, 1.4, 2.6, 0xef476f, 0, .7, 0, .3);
  return { ...sh, update(T) {
    q.forEach(c => { idlePose(c, T + c.ph, .5); c.g.position.y = 4.6; }); boat.position.set(-20 + (T - 41.25) * 6, 0, 10);
    const k = ease(seg(T, 41.25, 42.45)); look(camera, lerp(-10, 10, k), 3, 28, 0, 6, 0, 0, T); sh.focus(0, 4, 0);
    return { popups: P(T, 41.57, 'OVER THE BRIDGE!', '#ffffff', .13, true), punch: 41.57 };
  } };
});
// ring town (aerial): buildings in middle, a ring road with a queue around it
function ringTown(n = 70, gapDeg = 0, o = {}) {
  const sh = makeShell({ sky: 0xa8e1ff, fog: [200, 700], shadowSize: 70 }); const { scene } = sh;
  ground(scene, 0x8ac56a, 1600);
  const road = new THREE.Mesh(new THREE.RingGeometry(40, 50, 80), M(0x5f6673, { roughness: .95 })); road.rotation.x = -Math.PI / 2; road.position.y = .03; road.receiveShadow = true; scene.add(road);
  const walk = new THREE.Mesh(new THREE.RingGeometry(50, 55, 80), M(0xe3d9c6, { roughness: .95 })); walk.rotation.x = -Math.PI / 2; walk.position.y = .035; walk.receiveShadow = true; scene.add(walk);
  const r = rng(5);
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 6 + r() * 26; building(scene, Math.cos(a) * d, Math.sin(a) * d, 7 + r() * 4, 8 + r() * 18, 7 + r() * 4, pick(COLS)); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; tree(scene, Math.cos(a) * 62, Math.sin(a) * 62, 0x52b788, 1); }
  // bakery block at angle 0 (east)
  const bk = new THREE.Group(); bk.position.set(60, 0, 0); scene.add(bk); bk.rotation.y = -Math.PI / 2;
  box(bk, 12, 9, 6, 0xffe5b4, 0, 4.5, -2, .1); const s = sign('BAKERY', 8, 2, '#7f5539', '#ffe5b4'); s.position.set(0, 7.5, 1.1); bk.add(s);
  const q = []; const gap = gapDeg * Math.PI / 180;
  for (let i = 0; i < n; i++) { const a = gap / 2 + i / n * (Math.PI * 2 - gap); const c = randomChar(pick(['happy', 'grin', 'determined', 'neutral'])); c.g.position.set(Math.cos(a) * 52.5, 0, Math.sin(a) * 52.5); c.g.rotation.y = -a; scene.add(c.g); c.ph = i; c.a = a; q.push(c); }
  return { sh, scene, q };
}
// 25. ...and around the whole town (line growing around the ring)
S(42.45, 43.75, () => {
  const R = ringTown(60, 20); const { sh, q } = R; const camera = sh.camera;
  return { ...sh, update(T) {
    const grow = seg(T, 42.45, 43.5); q.forEach((c, i) => { c.g.visible = i / q.length < .55 + grow * .45; idlePose(c, T + c.ph, .4); });
    const a = lerp(.6, 2.2, ease(seg(T, 42.45, 43.75))); look(camera, Math.cos(a) * 110, 90, Math.sin(a) * 110, 0, 0, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 42.61, 'AROUND THE TOWN!', '#ffd166', .13, true), punch: 42.61 };
  } };
});
// 26. CTA follow – Max skating towards camera, pointing
S(43.75, 46.15, () => {
  const L = lineStreet({ seed: 19, n: 26, front: 50 }); const { sh, scene } = L; const camera = sh.camera; L.q.forEach(c => c.g.rotation.y = -Math.PI / 2);
  const m = max('grin'); scene.add(m.g); const sb = skateboard(scene); sb.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    L.q.forEach((c, i) => idlePose(c, T + i, .5));
    const x = 30 - (T - 43.75) * 9; m.g.position.set(x, .5, 10.5); m.g.rotation.y = -Math.PI / 2 + .9; skatePose(m, T); m.hips.rotation.y = 0; m.head.rotation.y = 0; m.armR.rotation.x = -1.5; m.armR.rotation.z = .15;
    sb.position.set(x, 0, 10.5);
    const sw = T > 45.0; look(camera, x - (sw ? 8 : 6), sw ? 5.5 : 4.6, sw ? 20 : 22, x + .5, 4.6, 10.5, 0, T); sh.focus(x, 0, 10);
    return { cta: { kind: 'follow', t0: 43.8, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' }, popups: P(T, 44.57, 'PART 2!', '#ff2d55', .13, true), punch: sw ? 45.0 : 43.76, speed: .2 };
  } };
});
// 27. Max is almost last again
S(46.15, 48.05, () => {
  const L = lineStreet({ seed: 20, n: 10, front: 10, trees: false }); const { sh, scene } = L; const camera = sh.camera; L.q.forEach(c => c.g.rotation.y = -Math.PI / 2);
  const m = max('determined'); scene.add(m.g); m.g.rotation.y = -Math.PI / 2; const sb = skateboard(scene); sb.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    L.q.forEach((c, i) => idlePose(c, T + i, .5));
    const x = lerp(24, -16, easeOut(seg(T, 46.15, 47.9))); m.g.position.set(x, .5, 10); skatePose(m, T); sb.position.set(x, 0, 10);
    look(camera, x - 5, 6, 24, x - 1, 3.5, 9, 0, T); sh.focus(x, 0, 8);
    return { popups: P(T, 46.85, 'ALMOST LAST...', '#ffd166', .13, true), punch: 46.17, speed: .3 };
  } };
});
// 28. when he sees something strange – Max stops, shocked, push in
S(48.05, 49.85, () => {
  const L = lineStreet({ seed: 21, n: 8, front: 30 }); const { sh, scene } = L; const camera = sh.camera; L.q.forEach(c => c.g.rotation.y = -Math.PI / 2);
  const m = max('shock'); scene.add(m.g); m.g.position.set(-8, .5, 10); m.g.rotation.y = -Math.PI / 2 + 1.2; const sb = skateboard(scene); sb.position.set(-8, 0, 10); sb.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    L.q.forEach((c, i) => idlePose(c, T + i, .5)); resetPose(m); m.hips.position.y = 2.4; m.armL.rotation.z = -.6; m.armR.rotation.z = .6; m.head.rotation.y = Math.sin(T * 3) * .3;
    const k = easeIn(seg(T, 48.05, 49.85)); look(camera, -8 + lerp(-14, -4, k) * .2 + 4, lerp(5, 5.6, k), 10 + lerp(18, 7, k), -8, 5.5, 10, .02 + .03 * k, T); sh.focus(-8, 0, 10);
    return { popups: P(T, 48.65, 'WAIT...', '#ffffff', .13, true), punch: 48.65, vignette: .35 };
  } };
});
// 29. The line is a giant circle – top-down rise
S(49.85, 52.25, () => {
  const R = ringTown(90, 0); const { sh, q } = R; const camera = sh.camera;
  return { ...sh, update(T) {
    q.forEach(c => idlePose(c, T + c.ph, .3));
    const k = easeOut(seg(T, 49.85, 51.6)); look(camera, 0, lerp(25, 170, k), lerp(70, 8, k), 0, 0, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 50.89, 'A GIANT CIRCLE!', '#ffd166', .13, true), punch: 50.89, flash: T > 51.6 ? .2 * Math.exp(-(T - 51.6) * 5) : 0 };
  } };
});
// 30. (whisper) the end of the line is touching the front – kids from the bus stand right behind Grandpa Lou at the bakery
S(52.25, 54.85, () => {
  const { sh, scene } = town({ seed: 22, front: false, lamps: false, trees: false }); const camera = sh.camera; bakeryFront(scene, 0);
  const l = lou('happy'); l.g.position.set(-1, 0, 5.4); l.g.rotation.y = Math.PI; scene.add(l.g); cane(l);
  const kid = randomChar('shock'); kid.g.scale.setScalar(.6); kid.g.position.set(-1, 0, 8.4); kid.g.rotation.y = Math.PI; scene.add(kid.g);
  const rest = queue(scene, 6, i => [-1 + Math.sin(i * .5) * 2, 11 + i * 2.8, Math.PI], 52);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, .12, 8, 40), M(0xffd166, { emissive: 0xffd166, emissiveIntensity: .6 })); ring.rotation.x = Math.PI / 2; scene.add(ring);
  return { ...sh, update(T) {
    idlePose(l, T, .2); idlePose(kid, T, .2); rest.forEach(c => idlePose(c, T + c.ph, .3));
    ring.position.set(-1, .2, 6.9); ring.scale.setScalar(1 + Math.sin(T * 4) * .08); ring.visible = T > 53.4;
    const k = ease(seg(T, 52.25, 54.85)); look(camera, lerp(10, 5, k), lerp(7, 5, k), lerp(16, 13, k), -1, 2.6, 6.8, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 53.21, 'THE END = THE FRONT', '#ffffff', .13, false), vignette: .5 };
  } };
});
// 31. and at the front stands tiny Grandpa Lou
S(54.85, 57.45, () => {
  const I = bakeryInside(); const { sh, scene } = I; const camera = sh.camera;
  const b = makeChar({ ...BAKER, face: 'happy' }); b.g.position.set(0, 0, -7); scene.add(b.g);
  const l = lou('happy'); l.g.position.set(0, 0, 0); l.g.rotation.y = Math.PI; scene.add(l.g); cane(l);
  return { ...sh, update(T) {
    idlePose(b, T, .3); idlePose(l, T, .2); if (T > 56.5) { l.g.rotation.y = lerp(Math.PI, Math.PI * 2, seg(T, 56.5, 56.9)); }
    const k = T < 56.4 ? ease(seg(T, 54.85, 56.4)) : 1; const p = easeOut(seg(T, 56.45, 56.75));
    look(camera, lerp(6, 3, k) * (1 - p), lerp(8, 4.5, k) - p * 1.2, lerp(14, 9, k) - p * 3.5, 0, lerp(3, 2.6, k), 0, T > 56.45 && T < 56.7 ? .12 : 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 56.49, 'GRANDPA LOU?!', '#ffd166', .13, true), punch: 56.49, vignette: T < 56.4 ? .35 : 0 };
  } };
});
// 32. who just wanted to buy bread
S(57.45, 59.35, () => {
  const I = bakeryInside(); const { sh, scene } = I; const camera = sh.camera;
  const l = lou('love'); l.g.position.set(0, 0, 0); scene.add(l.g); const bg = baguette(scene);
  const hearts = [0, 1, 2].map(i => { const h = textSprite('♥', '#ff2d55', 1.2, 128); scene.add(h); return h; });
  return { ...sh, update(T) {
    resetPose(l); l.armR.rotation.x = -1.3; l.armL.rotation.x = -1.3; l.hips.position.y = 2 + Math.abs(Math.sin(T * 6)) * .15;
    l.g.updateMatrixWorld(true); const v = new THREE.Vector3(); l.armR.localToWorld(v.set(0, -1.9, 0)); bg.position.copy(v).add(new THREE.Vector3(-.75, 0, 0)); bg.rotation.set(0, 0, Math.PI / 2);
    hearts.forEach((h, i) => { const u = (T * .7 + i / 3) % 1; h.position.set(-1 + i, 3.5 + u * 2.5, .5); h.material.opacity = 1 - u; });
    const k = ease(seg(T, 57.45, 59.35)); look(camera, lerp(-2, 2, k), 3.2, lerp(8, 7, k), 0, 2.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 58.57, 'JUST BREAD!', '#d9a35b', .13, true), punch: 58.58 };
  } };
});
// 33. He is first... and last!
S(59.35, 61.65, () => {
  const { sh, scene } = town({ seed: 23, front: false, lamps: false, trees: false }); const camera = sh.camera; bakeryFront(scene, 0);
  const l = lou('shock'); l.g.position.set(-1, 0, 5.4); scene.add(l.g); cane(l);
  const kid = randomChar('grin'); kid.g.scale.setScalar(.6); kid.g.position.set(-1, 0, 8.2); kid.g.rotation.y = Math.PI; scene.add(kid.g);
  const n1 = textSprite('#1', '#06d6a0', 2, 128); scene.add(n1); const nl = textSprite('LAST', '#ef476f', 1.6, 256); scene.add(nl);
  return { ...sh, update(T) {
    idlePose(l, T, .2); idlePose(kid, T, .2); l.head.rotation.y = T > 60.6 ? Math.PI * .8 : 0;
    n1.position.set(-1, 5.6, 5.4); n1.visible = T > 59.7; nl.position.set(-1, 6.4, 5.4); n1.visible = n1.visible && T < 60.8; nl.visible = false;
    const k = ease(seg(T, 59.35, 61.65)); const sw = T > 60.8; look(camera, sw ? -6 : lerp(5, 3, k), sw ? 4.5 : 3.5, sw ? 15 : 13, -1, 3.5, 5.8, 0, T); sh.focus(0, 0, 6);
    return { popups: [...P(T, 59.69, 'FIRST...', '#06d6a0', .13, true, 1.1), ...P(T, 60.81, '...AND LAST!', '#ef476f', .13, true)], punch: sw ? 60.81 : 59.69 };
  } };
});
// 34. Grandpa Lou is the new mayor!
S(61.65, 63.6, () => {
  const L = lineStreet({ seed: 24, n: 12, front: 16, lamps: false, trees: false }); const { sh, scene } = L; const camera = sh.camera; L.q.forEach(c => c.g.rotation.y = 0);
  const l = lou('grin'); l.g.position.set(0, 0, 11); scene.add(l.g); cane(l); sash(l);
  const cr = crown(scene, .85); const conf = confettiSystem(scene, 90, new THREE.Vector3(0, 12, 11));
  const m = max('shock'); m.g.position.set(5, 0, 12.5); m.g.rotation.y = -.6; scene.add(m.g);
  return { ...sh, update(T) {
    L.q.forEach((c, i) => cheerPose(c, T + i * .2)); flailPose(m, T, .4);
    const u = seg(T, 61.7, 62.1); l.g.updateMatrixWorld(true); const v = new THREE.Vector3(); l.head.localToWorld(v.set(0, 1.55, 0)); cr.position.set(v.x, lerp(v.y + 8, v.y, easeIn(u)), v.z); cr.rotation.y = T;
    if (T > 62.1) cheerPose(l, T); else idlePose(l, T, .2); conf(T - 62.1);
    const k = easeOut(seg(T, 61.65, 62.3)); look(camera, lerp(0, 1.5, k), lerp(4, 4.6, k), lerp(28, 21, k), 1, 3.6, 11, .08 * (1 - k), T); sh.focus(0, 0, 11);
    return { popups: [...P(T, 62.09, 'MAYOR LOU!', '#ffd166', .13, true)], punch: 62.09, flash: T > 62.09 ? .4 * Math.exp(-(T - 62.09) * 5) : 0 };
  } };
});
// 35. end card – Mayor Lou on the mayor's chair eating bread, Max sulks in the trash can
S(63.6, 69.0, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.4, hemi: 1.5, shadowSize: 25 }); const { scene } = sh; const camera = sh.camera;
  room(scene, 30, 26, 12, 0x5e60ce, M(0x8d5a2b, { roughness: .9 }));
  const ch = new THREE.Group(); scene.add(ch); box(ch, 5, 1, 4, 0xd62828, 0, 2.4, 0, .2); box(ch, 5, 7, 1, 0xd62828, 0, 5, -1.8, .3); box(ch, 5.6, .5, 1.4, 0xffd166, 0, 8.6, -1.8, .2); [-2.6, 2.6].forEach(x => box(ch, .6, 2.6, 4, 0xffd166, x, 3, 0, .2));
  const pl = sign('MAYOR LOU', 6, 1.4, '#ffd166', '#5e60ce'); pl.position.set(0, 10.6, -2.2); scene.add(pl);
  const pic = sign('FREE BREAD\nFOR ALL!', 7, 3, '#06d6a0', '#ffffff'); pic.position.set(-9, 7.5, -12.8); scene.add(pic);
  const l = lou('grin'); l.g.position.set(0, 1.2, .4); scene.add(l.g); crownOn(l); sash(l); const bg = baguette(scene);
  const tc = trashCan(scene); tc.g.position.set(4, 0, 4.5); tc.lid.position.set(2.2, 4.65, 0); tc.lid.rotation.z = -1.1; const m = max('tired'); m.g.position.set(4, -.4, 4.5); m.g.rotation.y = -.5; scene.add(m.g);
  const loaves = []; for (let i = 0; i < 6; i++) { const b = baguette(scene); loaves.push(b); }
  return { ...sh, update(T) {
    resetPose(l); l.legL.rotation.x = -1.4; l.legR.rotation.x = -1.4; l.hips.position.y = 2.2; l.armR.rotation.x = -1.2 + Math.sin(T * 3) * .25;
    l.g.updateMatrixWorld(true); const v = new THREE.Vector3(); l.armR.localToWorld(v.set(0, -1.9, 0)); bg.position.copy(v); bg.rotation.set(Math.PI / 2 - .4, 0, 0);
    resetPose(m); m.head.rotation.x = .3;
    loaves.forEach((b, i) => { const u = ((T - 63.6) * .45 + i / 6) % 1; b.position.set(-9 + i * 3.4, 12 - u * 12, -2 + (i % 2) * 4); b.rotation.set(T * 2 + i, i, T); });
    const u = ease(seg(T, 63.6, 69.0)); look(camera, lerp(1, 2, u), lerp(6.5, 7, u), lerp(19, 21, u), 1.5, lerp(5.2, 4.8, u), 1); sh.focus(0, 0, 0);
    return { endcard: T - 63.6, popups: P(T, 63.65, 'WOULD YOU GO TO THE BACK?', '#ffd166', .3, false, 2.6) };
  } };
});
