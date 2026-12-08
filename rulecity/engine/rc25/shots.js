// RC25 – In a town where your shadow does the exact opposite of what you do. Timed to rc25/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, dustSystem } from '../kit.js';

export const TOTAL = 71.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 2.6;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
const SHC = 0x1d1a2e; // shadow colour
const ELLA = { skin: SKINS.pale, shirt: 0xff5fa2, pants: 0xffffff, dress: 0xff8fc8, hair: 'long', hairColor: 0xf2c26b, shoes: 0xff2d55, face: 'happy' };
const MAYOR = { skin: SKINS.brown, shirt: 0x8e44ad, vest: 0xffd23a, pants: 0x2b2b2b, hair: 'bald', mustache: true, tie: 0x8e44ad, face: 'grin' };

// ---------- props ----------
function crown(c, col = 0xffd23a, emi = true) {
  const g = new THREE.Group(); g.position.set(0, 1.45, 0); c.head.add(g);
  const mat = emi ? M(col, { metalness: .5, roughness: .35, emissive: 0x6b4a00, emissiveIntensity: .35 }) : M(col);
  box(g, 1.5, .45, 1.5, mat, 0, 0, 0, .06);
  [[-.55, .55], [0, .55], [.55, .55], [-.55, -.55], [.55, -.55]].forEach(([x, z]) => { const s = new THREE.Mesh(new THREE.ConeGeometry(.24, .7, 4), mat); s.position.set(x, .55, z); g.add(s); });
  if (emi) box(g, .3, .3, .1, 0xff2d55, 0, 0, .76, .05);
  return g;
}
function shadowChar(o = {}) {
  const c = makeChar({ skin: SHC, shirt: SHC, pants: SHC, shoes: SHC, hair: o.hair ?? 'default', hairColor: SHC, dress: o.dress ? SHC : undefined, face: 'neutral' });
  c.faceMesh.visible = false;
  const em = M(0xffffff, { emissive: 0xffffff, emissiveIntensity: .9 });
  const eL = box(c.head, .28, .38, .06, em, -.3, .8, .67, .05), eR = box(c.head, .28, .38, .06, em, .3, .8, .67, .05);
  const mouth = box(c.head, .55, .1, .06, em, 0, .35, .67, .03); mouth.visible = false;
  const tongue = box(c.head, .4, .5, .3, 0xff5d8f, 0, .2, .75, .12); tongue.visible = false;
  c.eyes = [eL, eR]; c.mouth = mouth; c.tongue = tongue;
  c.mood = (m) => { // eye shapes
    eL.rotation.z = eR.rotation.z = 0; eL.scale.set(1, 1, 1); eR.scale.set(1, 1, 1); mouth.visible = false;
    if (m === 'sad') { eL.rotation.z = -.5; eR.rotation.z = .5; eL.scale.y = eR.scale.y = .5; }
    if (m === 'evil') { eL.rotation.z = .5; eR.rotation.z = -.5; eL.scale.y = eR.scale.y = .55; mouth.visible = true; }
    if (m === 'shock') { eL.scale.set(1.4, 1.4, 1); eR.scale.set(1.4, 1.4, 1); }
    if (m === 'happy') { eL.scale.y = eR.scale.y = .4; mouth.visible = true; }
  };
  if (o.crown) crown(c, SHC, false);
  return c;
}
function link(scene) { // flat dark strip on the ground connecting a person's feet with their shadow
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, .04, 1.1), new THREE.MeshBasicMaterial({ color: SHC, transparent: true, opacity: .7 })); scene.add(m);
  return { m, set(ax, az, bx, bz) { const dx = bx - ax, dz = bz - az; m.position.set((ax + bx) / 2, .05, (az + bz) / 2); m.scale.x = Math.max(.01, Math.hypot(dx, dz)); m.rotation.y = -Math.atan2(dz, dx); } };
}
function cake(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, .2, 28), M(0xffffff)); plate.position.y = .1; g.add(plate);
  const tiers = [[1.7, 1.1, 0xffafcc], [1.25, 1.0, 0xfff0f5], [.8, .9, 0xff8fab]]; let y = .2; const body = new THREE.Group(); g.add(body);
  tiers.forEach(([r, h, c]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), M(c)); t.position.y = y + h / 2; t.castShadow = true; body.add(t); const ic = new THREE.Mesh(new THREE.TorusGeometry(r, .12, 6, 24), M(0xffffff)); ic.rotation.x = Math.PI / 2; ic.position.y = y + h; body.add(ic); y += h; });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const cd = box(body, .14, .6, .14, [0x4fc3ff, 0xffd23a, 0x7dff6a][i % 3], Math.cos(a) * .45, y + .3, Math.sin(a) * .45, .03); const f = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), M(0xffb703, { emissive: 0xff8800, emissiveIntensity: 1.5 })); f.position.set(Math.cos(a) * .45, y + .7, Math.sin(a) * .45); body.add(f); }
  const crumbs = new THREE.Group(); g.add(crumbs); const r = rng(3); for (let i = 0; i < 14; i++) box(crumbs, .22, .14, .22, [0xffafcc, 0xfff0f5][i % 2], (r() - .5) * 3, .25, (r() - .5) * 3, .05); crumbs.visible = false;
  return { g, body, crumbs, eat(k) { body.visible = k < 1; body.scale.set(1, 1 - k * .9, 1); crumbs.visible = k > 0; } };
}
function fountain(parent, x = 0, z = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.3, 1.4, 28), M(0xd9d4c7)); b.position.y = .7; b.castShadow = b.receiveShadow = true; g.add(b);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, .2, 28), M(0x4fc3ff, { roughness: .2, emissive: 0x1a5f9a, emissiveIntensity: .3 })); w.position.y = 1.3; g.add(w);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.6, .8, 4, 12), M(0xd9d4c7)); c.position.y = 3; g.add(c);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(2, 1.2, .6, 20), M(0xd9d4c7)); bowl.position.y = 5; g.add(bowl);
  const jet = new THREE.Mesh(new THREE.ConeGeometry(.9, 3, 12), new THREE.MeshStandardMaterial({ color: 0x9fdcff, transparent: true, opacity: .6 })); jet.position.y = 6.6; jet.rotation.x = Math.PI; g.add(jet);
  return g;
}
function clockTower(scene, x = 0, z = -8, h = 30) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 8, h, 8, 0xe0b98f, 0, h / 2, 0, .1); box(g, 9, 1, 9, 0x8d6e63, 0, h + .5, 0, .1);
  for (let i = 1; i < 6; i++) box(g, 8.3, .4, 8.3, 0xc99a6e, 0, i * h / 6, 0, .05);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2, 6, 4), M(0x5d4037)); roof.rotation.y = Math.PI / 4; roof.position.set(0, h + 4, -2.5); g.add(roof);
  const ct = canvasTex(256, 256, c => { c.fillStyle = '#fffbea'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = '#3d2b1f'; c.stroke(); c.fillStyle = '#3d2b1f'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillRect(128 + Math.sin(a) * 98 - 5, 128 - Math.cos(a) * 98 - 5, 10, 10); } c.lineCap = 'round'; c.lineWidth = 14; c.beginPath(); c.moveTo(128, 128); c.lineTo(180, 90); c.stroke(); c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.stroke(); });
  const face = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshStandardMaterial({ map: ct, emissive: 0xfff2c0, emissiveIntensity: .3 })); face.position.set(0, h - 5, 4.06); g.add(face);
  return { g, top: new THREE.Vector3(x, h + 1, z + 2.5), front: z + 4 };
}
function heartSprite(s = 1) {
  const t = canvasTex(128, 128, g => { g.fillStyle = '#ff3b6b'; g.strokeStyle = '#7a0018'; g.lineWidth = 8; g.beginPath(); g.moveTo(64, 110); g.bezierCurveTo(4, 70, 14, 14, 64, 40); g.bezierCurveTo(114, 14, 124, 70, 64, 110); g.fill(); g.stroke(); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.scale.set(s, s, 1); return sp;
}
function textSprite(txt, col = '#ffffff', s = 1.5) {
  const t = canvasTex(128, 128, g => { g.font = `700 100px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a2a4a'; g.strokeText(txt, 64, 70); g.fillStyle = col; g.fillText(txt, 64, 70); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.scale.set(s, s, 1); return sp;
}
function hearts(scene, n = 6) { const hs = []; for (let i = 0; i < n; i++) { const h = heartSprite(1.2); scene.add(h); hs.push(h); } return (T, x, y, z) => hs.forEach((h, i) => { const u = (T * .8 + i / n) % 1; h.position.set(x + Math.sin(i * 2.3 + T * 2) * 2, y + u * 5, z); h.material.opacity = 1 - u; }); }
function tears(scene, n = 8) { const ts = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), M(0x4fc3ff, { emissive: 0x2a8cff, emissiveIntensity: .6 })); scene.add(m); ts.push(m); } return (T, x, y, z) => ts.forEach((m, i) => { const u = (T * 2.2 + i / n) % 1; const side = i % 2 ? 1 : -1; m.position.set(x + side * (.4 + u * 1.2), y - u * 3 + Math.sin(u * Math.PI) * .8, z + .5); }); }
function townDay(o = {}) {
  const sky = o.sky ?? 0x8fd3ff;
  const sh = makeShell({ sky, fog: o.fog ?? [140, 460], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.ground ?? 0x86c96e, 1200); patch(scene, 0, 14, 1200, 9, 0x59606e, .02);
  for (let i = -40; i < 40; i++) patch(scene, i * 6, 14, 2.6, .35, 0xffffff, .03);
  patch(scene, 0, 5, 1200, 8, 0xe9dcc4, .025);
  if (o.back !== false) for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -4, 11.5, 12 + (i * 5) % 10, 10, COLS[(i + (o.seed ?? 0)) % COLS.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 48, 13, 12 + (i * 3) % 8, 10, COLS[(i + 3) % COLS.length]);
  if (o.trees !== false) [-36, -11, 14, 39].forEach(x => tree(scene, x, 1.5, 0x52b788, .7));
  return { sh, scene };
}
function plaza(o = {}) { // square with a clock tower, fountain and bunting
  const { sh, scene } = townDay({ ...o, back: false, trees: false, lamps: false });
  patch(scene, 0, 0, 80, 60, 0xe9dcc4, .03);
  [-30, -18, 18, 30].forEach((x, i) => building(scene, x, -8, 11, 14 + i * 2, 10, COLS[(i + 2) % COLS.length]));
  const ct = clockTower(scene, 0, -8, 30);
  return { sh, scene, ct };
}
function shake(T, t0, k = .3) { return T > t0 && T < t0 + .5 ? k * (1 - (T - t0) / .5) : 0; }
function flailPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 16); c.armL.rotation.z = -2.2 - s * .5 * k; c.armR.rotation.z = 2.2 + s * .5 * k; c.legL.rotation.x = s * .7 * k; c.legR.rotation.x = -s * .7 * k; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.armR.rotation.z = .15 + Math.sin(T * 8) * .05; }
function carryPose(c, T, walk = 0) { if (walk) runPose(c, T * walk, .35); else idlePose(c, T, .2); c.armL.rotation.x = -1.35; c.armR.rotation.x = -1.35; c.armL.rotation.z = .25; c.armR.rotation.z = -.25; c.hips.rotation.x = 0; }
function liftPose(c, T, run = 0) { if (run) runPose(c, T * run, 1); else idlePose(c, T, .2); c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; c.armL.rotation.x = 0; c.armR.rotation.x = 0; }
function sitPose(c) { resetPose(c); c.hips.position.y = 1.55; c.legL.rotation.x = -1.5; c.legR.rotation.x = -1.5; }
function tiptoePose(c, T) { runPose(c, T * 3, .25); c.hips.position.y = 2.25; c.armL.rotation.x = -1.2; c.armR.rotation.x = -1.2; c.armL.rotation.z = .5; c.armR.rotation.z = -.5; }
function dancePose(c, T) { resetPose(c); const s = Math.sin(T * 12); c.armL.rotation.z = -2.4 + s * .6; c.armR.rotation.z = .6 + s * .6; c.hips.rotation.z = s * .25; c.hips.position.y = 2 + Math.abs(s) * .4; c.legL.rotation.z = -.3 * s; c.head.rotation.z = s * .2; }
function bowPose(c, T) { idlePose(c, T, .1); c.hips.rotation.x = .7; c.armL.rotation.x = -.3; c.armR.rotation.x = -.3; }
function climbPose(c, T) { resetPose(c); const s = Math.sin(T * 12); c.armL.rotation.x = -2.9 + s * .4; c.armR.rotation.x = -2.9 - s * .4; c.legL.rotation.x = -.8 - s * .6; c.legR.rotation.x = -.8 + s * .6; }
const ella = (f = 'happy') => makeChar({ ...ELLA, face: f });
const ellaSh = () => shadowChar({ hair: 'long', dress: true });
const mayor = (f = 'grin') => { const c = makeChar({ ...MAYOR, face: f }); crown(c); return c; };
const mayorSh = () => shadowChar({ hair: 'bald', crown: true });
function bed(parent) { const g = new THREE.Group(); parent.add(g); box(g, 4, 1.4, 7, 0x8d5524, 0, .7, 0, .1); box(g, 3.8, .6, 6.6, 0xffffff, 0, 1.6, 0, .2); box(g, 3.9, .5, 4.4, 0x4fc3ff, 0, 1.9, 1.1, .2); box(g, 4, 3, .5, 0x8d5524, 0, 1.5, -3.5, .1); box(g, 2.4, .6, 1.2, 0xffffff, 0, 2.1, -2.5, .25); return g; }
function partyTable(scene, z = 2) { const g = new THREE.Group(); g.position.set(0, 0, z); scene.add(g); box(g, 10, .4, 4, 0xffffff, 0, 3, 0, .1); [-4.5, 4.5].forEach(x => box(g, .4, 3, .4, 0xdddddd, x, 1.5, 0, .05)); const s = sign('HAPPY BIRTHDAY MAYOR!', 14, 2, '#ff5fa2', '#ffffff'); s.position.set(0, 10, -4); g.add(s); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.9, 14, 10), M(COLS[i])); b.position.set(-8 + i * 3.2, 12 + (i % 2), -4.5); g.add(b); } return g; }

// ======================= SHOTS =======================
// 1 HOOK – a shadow sprints toward camera with a giant cake, Ella chasing
S(0, 1.65, () => {
  const { sh, scene } = townDay({ seed: 1 }); const camera = sh.camera;
  const s = ellaSh(); s.mood('evil'); scene.add(s.g); s.g.rotation.y = Math.PI / 2; const ck = cake(s.armL, .55); ck.g.position.set(1.5, .2, 0); ck.g.rotation.z = Math.PI; ck.g.visible = false;
  const ck2 = cake(scene, .7); const e = ella('shock'); scene.add(e.g); e.g.rotation.y = Math.PI / 2; const dust = dustSystem(scene, 16, 0xe9dcc4);
  return { ...sh, update(T) {
    const x = -4 + T * 15; s.g.position.set(x, 0, 14); liftPose(s, T, 18); ck2.g.position.set(x, 6.4, 14); ck2.g.rotation.y = T * 2;
    e.g.position.set(x - 7 + T * .5, 0, 14); runPose(e, T * 17, 1.1); e.armL.rotation.z = -2.3; e.armR.rotation.z = 2.3; dust(T % 1.2, x - 2, 14);
    look(camera, x + 9, 4.5, 26, x - 2.5, 5.2, 14, .14, T); sh.focus(x, 0, 14);
    return { popups: P(T, .05, 'CAKE THIEF!', '#ffd166', .13, true), punch: 0, speed: .9, vignette: .2 };
  } };
});
// 2 the mayor's birthday party – cake zooms off the table
S(1.65, 3.35, () => {
  const { sh, scene } = townDay({ seed: 2 }); const camera = sh.camera; partyTable(scene, 6);
  const m = mayor('shock'); scene.add(m.g); m.g.position.set(-2.5, 0, 9.5); const ck = cake(scene, .9); const s = ellaSh(); s.mood('evil'); scene.add(s.g);
  return { ...sh, update(T) {
    const u = easeIn(seg(T, 2.0, 3.0)); ck.g.position.set(1.5 + u * 22, 3.2 + Math.sin(u * Math.PI) * 2, 6); s.g.position.set(3.5 + u * 22, 0, 8.5); s.g.rotation.y = Math.PI / 2; liftPose(s, T, 18); s.g.visible = T > 1.95;
    flailPose(m, T, T > 2.2 ? 1 : .2);
    const k = ease(seg(T, 1.65, 3.35)); look(camera, lerp(-6, -2, k), 5.5, lerp(24, 20, k), 0, 5, 7, shake(T, 2.2, .3), T); sh.focus(0, 0, 7);
    return { popups: P(T, 1.9, "THE MAYOR'S CAKE!", '#ff5fa2', .13, true), punch: 1.67 };
  } };
});
// 3 mystery – a crowned shadow peeks out behind a wall, licking its lips
S(3.35, 5.7, () => {
  const sh = makeShell({ sky: 0x3a3f6b, fog: [40, 160], sun: .9, hemi: 1.0, shadowSize: 20 }); const { scene } = sh; const camera = sh.camera;
  ground(scene, 0x5a5f78); building(scene, -6, -2, 10, 16, 10, 0x6c6f93); building(scene, 8, -6, 10, 18, 10, 0x56597a);
  const ms = mayorSh(); ms.mood('evil'); scene.add(ms.g); ms.tongue.visible = true;
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 3.5, 4.3)); ms.g.position.set(lerp(3.2, .9, k), 0, 4); idlePose(ms, T, .3); ms.g.rotation.z = -.15 * k; ms.tongue.position.x = Math.sin(T * 8) * .2;
    const c = ease(seg(T, 3.35, 5.7)); look(camera, lerp(-3, -1, c), 5.5, lerp(20, 12, c), .5, 5.6, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 4.4, 'WHOSE SHADOW?', '#ff2d55', .13, true), punch: 3.37, vignette: .55 };
  } };
});
// 4 In a town where... – wide street, everybody with a living shadow
S(5.7, 7.6, () => {
  const { sh, scene } = townDay({ seed: 4 }); const camera = sh.camera;
  const ppl = [0, 1, 2, 3, 4].map(i => { const c = randomChar('happy'); c.g.position.set(-14 + i * 7, 0, 5 + (i % 2) * 2); scene.add(c.g); const s = shadowChar({ hair: pick(['spiky', 'curly', 'bun', 'default']) }); scene.add(s.g); const l = link(scene); return { c, s, l, i }; });
  return { ...sh, update(T) {
    ppl.forEach(({ c, s, l, i }) => { const x = -14 + i * 7 + (T - 5.7) * 2.4; c.g.position.x = x; c.g.rotation.y = Math.PI / 2; runPose(c, T * 7 + i, .4); const sx = -14 + i * 7 + 2.2 - (T - 5.7) * 2.4; s.g.position.set(sx, 0, c.g.position.z - 2.5); s.g.rotation.y = -Math.PI / 2; runPose(s, T * 7 + i, .4); l.set(x, c.g.position.z, sx, c.g.position.z - 2.5); });
    const k = ease(seg(T, 5.7, 7.6)); look(camera, lerp(-4, 4, k), lerp(16, 8, k), 30, 0, 4, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 5.75, 'IN A TOWN...', '#ffffff', .13, true), punch: 5.72 };
  } };
});
// 5 the exact opposite – a man walks right, his shadow walks left
S(7.6, 9.66, () => {
  const { sh, scene } = townDay({ seed: 5 }); const camera = sh.camera; const c = randomChar('happy'); scene.add(c.g); const s = shadowChar({ hair: 'spiky' }); scene.add(s.g); const l = link(scene);
  return { ...sh, update(T) {
    const d = (T - 7.6) * 2.2; c.g.position.set(d, 0, 9); c.g.rotation.y = Math.PI / 2; runPose(c, T * 7, .5); s.g.position.set(-1 - d, 0, 7.5); s.g.rotation.y = -Math.PI / 2; runPose(s, T * 7, .5); l.set(d, 9, -1 - d, 7.5);
    const sw = T > 8.6; const k = ease(seg(T, 7.6, 9.66)); look(camera, sw ? lerp(-3, -1, k) : lerp(3, 1, k), sw ? 6 : 5, sw ? 25 : 27, 0, 4, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 8.08, 'THE OPPOSITE!', '#ffd166', .13, true), punch: sw ? 8.6 : 7.62 };
  } };
});
// 6 you smile, your shadow cries
S(9.66, 11.68, () => {
  const { sh, scene } = townDay({ seed: 6 }); const camera = sh.camera; const c = makeChar({ skin: SKINS.tan, shirt: 0x3dd16b, pants: 0x23314d, hair: 'curly', hairColor: 0x2a1d14, face: 'grin' }); c.g.position.set(-1.8, 0, 8); scene.add(c.g);
  const s = shadowChar({ hair: 'curly' }); s.mood('sad'); s.g.position.set(1.8, 0, 7); scene.add(s.g); const l = link(scene); l.set(-1.8, 8, 1.8, 7); const tr = tears(scene, 10);
  return { ...sh, update(T) {
    cheerPose(c, T); resetPose(s); s.hips.rotation.x = .25; s.head.rotation.x = .3; s.armL.rotation.x = -2.2; s.armR.rotation.x = -2.2; s.armL.rotation.z = .6; s.armR.rotation.z = -.6; s.g.position.y = Math.sin(T * 20) * .05;
    tr(T, 1.8, 6.4, 7.2);
    const sw = T > 10.7; look(camera, sw ? 4 : 0, sw ? 5.5 : 4.8, sw ? 18 : 20, sw ? 1 : 0, 4.6, 7.5, 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 10.0, 'SMILE...', '#ffd166', .13, true, .95).concat(P(T, 10.96, '...SHADOW CRIES!', '#4fc3ff', .13, true)), punch: sw ? 10.7 : 9.68 };
  } };
});
// 7 you sit down, your shadow does a backflip
S(11.68, 14.22, () => {
  const { sh, scene } = townDay({ seed: 7 }); const camera = sh.camera; bench(scene, -2.5, 6); const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x6d4c41, pants: 0x6d4c41, hair: 'side', hairColor: 0xdddddd, glasses: true, mustache: true, face: 'calm' }); c.g.position.set(-2.5, 0, 6.6); scene.add(c.g);
  const s = shadowChar({ hair: 'side' }); s.mood('happy'); scene.add(s.g); const l = link(scene);
  return { ...sh, update(T) {
    const sit = ease(seg(T, 11.8, 12.4)); idlePose(c, T, .1); c.hips.position.y = lerp(2, 1.55, sit); c.legL.rotation.x = c.legR.rotation.x = -1.5 * sit;
    const u = ease(seg(T, 13.1, 13.9)); s.g.position.set(3.5, Math.sin(u * Math.PI) * 5, 6); s.g.rotation.x = -u * Math.PI * 2; if (u > 0 && u < 1) { resetPose(s); s.legL.rotation.x = s.legR.rotation.x = -1.6; s.armL.rotation.x = s.armR.rotation.x = -1.2; } else cheerPose(s, T);
    l.set(-2.5, 6.6, 3.5, 6);
    const sw = T > 12.9; look(camera, sw ? 5 : -1, sw ? 4 : 5, sw ? 21 : 18, sw ? 2 : 0, sw ? 5 : 4, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 13.5, 'BACKFLIP!', '#ffd166', .13, true), punch: sw ? 12.9 : 11.7, speed: u > 0 && u < 1 ? .6 : 0 };
  } };
});
// 8 you go to sleep...
const bedroom = (col = 0x5e60ce, dark = false) => { const sh = makeShell({ sky: 0x23263f, fog: null, sun: dark ? .3 : 1.0, hemi: dark ? .5 : 1.7, shadowSize: 20 }); room(sh.scene, 26, 24, 12, col, M(0xd4a373, { roughness: .9 })); return sh; };
S(14.22, 15.45, () => {
  const sh = bedroom(); const { scene } = sh; const camera = sh.camera; const b = bed(scene); b.position.set(-3, 0, -2);
  const c = makeChar({ skin: SKINS.dark, shirt: 0xffd166, pants: 0xffd166, hair: 'nightcap', face: 'sleep' }); scene.add(c.g); resetPose(c); c.g.rotation.x = -Math.PI / 2; c.g.position.set(-3, 2.6, 1.0);
  const zs = [0, 1, 2].map(i => { const z = textSprite('Z', '#ffffff', 1 + i * .3); scene.add(z); return z; });
  return { ...sh, update(T) {
    zs.forEach((z, i) => { const u = (T * .7 + i / 3) % 1; z.position.set(-3 + u * 2, 4 + u * 4, -2); z.material.opacity = 1 - u; });
    const k = ease(seg(T, 14.22, 15.45)); look(camera, lerp(-6, -3, k), 10, lerp(12, 9, k), -3, 2.5, -1, 0, T); sh.focus(-3, 0, -1);
    return { popups: P(T, 14.84, 'SLEEP...', '#a0c4ff', .13, true), punch: 14.24 };
  } };
});
// 9 ...your shadow throws a party all night
S(15.45, 17.42, () => {
  const sh = bedroom(0x3a2a6b, true); const { scene } = sh; const camera = sh.camera; const b = bed(scene); b.position.set(-3, 0, -2);
  const c = makeChar({ skin: SKINS.dark, shirt: 0xffd166, pants: 0xffd166, hair: 'nightcap', face: 'sleep' }); scene.add(c.g); resetPose(c); c.g.rotation.x = -Math.PI / 2; c.g.position.set(-3, 2.6, 1.0);
  const s = shadowChar({ hair: 'bald' }); s.mood('happy'); s.g.position.set(4, 0, 0); scene.add(s.g);
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 1), M(0xffffff, { metalness: .9, roughness: .2, flatShading: true })); ball.position.set(1, 10, -1); scene.add(ball);
  const lights = [0xff2d55, 0x4fc3ff, 0x7dff6a, 0xffd23a].map((col, i) => { const l = new THREE.PointLight(col, 60, 30); scene.add(l); return l; });
  const conf = confettiSystem(scene, 40, new THREE.Vector3(4, 4, 0));
  return { ...sh, update(T) {
    dancePose(s, T); ball.rotation.y = T * 2; lights.forEach((l, i) => { const a = T * 3 + i * 1.6; l.position.set(1 + Math.cos(a) * 7, 7, Math.sin(a) * 6); });
    conf((T - 15.5) % 1.6);
    const sw = T > 16.4; look(camera, sw ? 8 : 0, sw ? 5 : 7, sw ? 10 : 14, sw ? 2 : 1, 3.5, -1, 0, T); sh.focus(0, 0, -1);
    return { popups: P(T, 16.0, 'PARTY ALL NIGHT!', '#ff5fa2', .13, true), punch: sw ? 16.4 : 15.47, flash: Math.sin(T * 20) > .9 ? .12 : 0, flashColor: '255,80,200' };
  } };
});
// 10 you say sorry...
S(17.42, 18.95, () => {
  const { sh, scene } = townDay({ seed: 10 }); const camera = sh.camera;
  const k = makeChar({ skin: SKINS.light, shirt: 0xff7f50, pants: 0x3b5bdb, hair: 'spiky', hairColor: 0x8a4b20, face: 'calm' }); k.g.position.set(-1.5, 0, 8); k.g.rotation.y = .8; scene.add(k.g);
  const lady = makeChar({ skin: SKINS.tan, shirt: 0x8e44ad, pants: 0x2b2b2b, hair: 'bun', hairColor: 0xdddddd, glasses: true, face: 'angry' }); lady.g.position.set(3.5, 0, 9); lady.g.rotation.y = -.9; scene.add(lady.g);
  const s = shadowChar({ hair: 'spiky' }); s.mood('evil'); s.g.position.set(-4.5, 0, 5.5); s.g.rotation.y = .5; scene.add(s.g); const l = link(scene); l.set(-1.5, 8, -4.5, 5.5);
  return { ...sh, update(T) {
    bowPose(k, T); idlePose(lady, T, .2); lady.armL.rotation.z = -.9; lady.armR.rotation.z = .9; idlePose(s, T, .2);
    const c = ease(seg(T, 17.42, 18.95)); look(camera, lerp(-1, 2, c), 4.5, 20, 0, 4, 7, 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 17.84, 'SORRY!', '#ffffff', .13, true), punch: 17.44 };
  } };
});
// 11 ...your shadow sticks out its tongue
S(18.95, 20.38, () => {
  const { sh, scene } = townDay({ seed: 11 }); const camera = sh.camera; const s = shadowChar({ hair: 'spiky' }); s.mood('evil'); s.g.position.set(0, 0, 6); scene.add(s.g);
  return { ...sh, update(T) {
    idlePose(s, T, .4); s.tongue.visible = T > 19.5; s.tongue.scale.y = 1 + Math.sin(T * 14) * .3; s.armL.rotation.z = -2.6; s.armR.rotation.z = 2.6; s.armL.rotation.x = s.armR.rotation.x = -.6;
    const p = easeOut(seg(T, 19.4, 19.7)); look(camera, 0, 5.4, lerp(17, 11, p), 0, 4.8, 6, shake(T, 19.6, .15), T); sh.focus(0, 0, 6);
    return { popups: P(T, 19.6, 'BLEHHH!', '#ff5d8f', .13, true), punch: 19.6 };
  } };
});
// 12 so everybody moves very, very carefully – tiptoe crowd, shadows go wild
S(20.38, 22.1, () => {
  const { sh, scene } = townDay({ seed: 12 }); const camera = sh.camera;
  const ppl = [0, 1, 2, 3].map(i => { const c = randomChar('neutral'); c.g.position.set(-9 + i * 6, 0, 8); c.g.rotation.y = Math.PI / 2; scene.add(c.g); const s = shadowChar({ hair: 'default' }); s.mood('happy'); s.g.position.set(-9 + i * 6, 0, 4.5); scene.add(s.g); const l = link(scene); return { c, s, l, i }; });
  return { ...sh, update(T) {
    ppl.forEach(({ c, s, l, i }) => { const x = -9 + i * 6 + (T - 20.38) * .6; c.g.position.x = x; tiptoePose(c, T + i); s.g.position.x = x + Math.sin(T * 5 + i) * 1.2; dancePose(s, T + i); s.g.rotation.y = T * 4 + i; l.set(x, 8, s.g.position.x, 4.5); });
    const k = ease(seg(T, 20.38, 22.1)); look(camera, lerp(-8, 6, k), 2.2, 20, 0, 4, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 20.72, 'CAREFUL...', '#a0c4ff', .13, true), punch: 20.4 };
  } };
});
// 13 a waiter balances a teacup tower, frozen; his shadow juggles
S(22.1, 23.82, () => {
  const { sh, scene } = townDay({ seed: 13 }); const camera = sh.camera; const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x111111, pants: 0x111111, hair: 'side', hairColor: 0x111111, tie: 0xd62828, face: 'shock' }); c.g.position.set(-1.5, 0, 8); scene.add(c.g);
  const tray = new THREE.Group(); scene.add(tray); box(tray, 2.4, .12, 1.6, 0xcccccc, 0, 0, 0, .03); for (let i = 0; i < 5; i++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(.35, .25, .5, 10), M(COLS[i])); cup.position.set(0, .3 + i * .55, 0); tray.add(cup); }
  const s = shadowChar({ hair: 'side' }); s.mood('happy'); s.g.position.set(3, 0, 6); scene.add(s.g); const l = link(scene); l.set(-1.5, 8, 3, 6);
  const balls = [0, 1, 2].map(i => { const b = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), M(SHC)); scene.add(b); return b; });
  return { ...sh, update(T) {
    resetPose(c); c.legL.rotation.x = -.6; c.armR.rotation.x = -1.6; c.hips.rotation.z = Math.sin(T * 9) * .04; tray.position.set(Math.sin(T * 9) * .05, 3.95, 9.7); tray.rotation.z = Math.sin(T * 9) * .06;
    cheerPose(s, T * .5); balls.forEach((b, i) => { const a = T * 6 + i * 2.1; b.position.set(3 + Math.cos(a) * 1.4, 7.5 + Math.abs(Math.sin(a)) * 2.5, 6.6); });
    const sw = T > 23.0; look(camera, sw ? 4 : -2, sw ? 7 : 4.5, sw ? 15 : 18, sw ? 0 : .5, 5, 7, 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 23.0, 'VERY CAREFULLY!', '#ffd166', .13, true), punch: sw ? 23.0 : 22.12 };
  } };
});
// 14 CTA comment – a kid points at the viewer, his shadow points away
S(23.82, 26.2, () => {
  const { sh, scene } = townDay({ seed: 14 }); const camera = sh.camera; const k = makeChar({ skin: SKINS.brown, shirt: 0x4fc3ff, pants: 0x23314d, hair: 'cap', capColor: 0xff2d55, face: 'grin' }); k.g.position.set(-1, 0, 9); scene.add(k.g);
  const s = shadowChar({ hair: 'cap' }); s.mood('evil'); s.g.position.set(2.8, 0, 6); s.g.rotation.y = Math.PI; scene.add(s.g); const l = link(scene); l.set(-1, 9, 2.8, 6);
  return { ...sh, update(T) {
    pointPose(k, T); pointPose(s, T + .5);
    const sw = T > 25.0; look(camera, sw ? -3 : .5, sw ? 3.6 : 4.4, sw ? 16 : 19, .5, 4.4, 7.5, 0, T); sh.focus(0, 0, 8);
    return { cta: { kind: 'comment', t0: 23.87, text: 'COMMENT "SHADOW"', sub: 'would you trust yours?' }, popups: P(T, 24.24, 'SHADOW?', '#c77dff', .13, true), punch: sw ? 25.0 : 23.84 };
  } };
});
// 15 Ella, the nicest girl in town – helps an old man, waters flowers
S(26.2, 28.38, () => {
  const { sh, scene } = townDay({ seed: 15 }); const camera = sh.camera; const e = ella('grin'); e.g.position.set(0, 0, 8); scene.add(e.g);
  const s = ellaSh(); s.mood('evil'); s.g.position.set(3.5, 0, 5.5); scene.add(s.g); const l = link(scene); l.set(0, 8, 3.5, 5.5); const hs = hearts(scene, 5);
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.45, 8, 6), M(COLS[i])); f.position.set(-5 + i * 1.1, .6, 10.5); scene.add(f); }
  return { ...sh, update(T) {
    idlePose(e, T, .3); e.armR.rotation.z = 2.5 + Math.sin(T * 10) * .3; idlePose(s, T, .2); s.armL.rotation.x = -1.4; s.armR.rotation.x = -1.4; hs(T, 0, 6.5, 8);
    const k = ease(seg(T, 26.2, 28.38)); look(camera, lerp(-3, 2, k), 4.8, lerp(20, 16, k), .8, 4.6, 7, 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 26.22, 'ELLA', '#ff5fa2', .13, true, .7).concat(P(T, 26.96, 'NICEST GIRL!', '#ff5fa2', .13, true)), punch: 26.22 };
  } };
});
// 16 she brings the mayor a giant cake
S(28.38, 29.8, () => {
  const { sh, scene } = townDay({ seed: 16 }); const camera = sh.camera; const e = ella('happy'); e.g.position.set(0, 0, 8); scene.add(e.g); const ck = cake(scene, .6);
  const sg = sign('BAKERY', 6, 1.6, '#ffffff', '#ff5fa2'); sg.position.set(-6, 9, 1.5); scene.add(sg);
  return { ...sh, update(T) {
    carryPose(e, T); ck.g.position.set(0, 3.0, 9.9);
    const k = ease(seg(T, 28.38, 29.8)); look(camera, lerp(5, 2, k), 6.5, lerp(22, 19, k), 0, 4.6, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 29.32, 'FOR THE MAYOR!', '#ffd166', .13, true), punch: 28.4 };
  } };
});
// 17 giant birthday cake close-up
S(29.8, 31.36, () => {
  const { sh, scene } = townDay({ seed: 17 }); const camera = sh.camera; const e = ella('love'); e.g.position.set(0, 0, 8); scene.add(e.g); const ck = cake(scene, 1.2);
  return { ...sh, update(T) {
    carryPose(e, T); ck.g.position.set(0, 3.7, 10.4); const a = (T - 29.8) * .9;
    look(camera, Math.sin(a) * 9, 7.5, 10.4 + Math.cos(a) * 9, 0, 5.8, 10, 0, T); sh.focus(0, 0, 9);
    return { popups: P(T, 30.44, 'BIRTHDAY CAKE!', '#ff5fa2', .13, true), punch: 29.82 };
  } };
});
// 18 she walks super slowly... shadow trembles, impatient
S(31.36, 33.3, () => {
  const { sh, scene } = townDay({ seed: 18 }); const camera = sh.camera; const e = ella('determined'); e.g.rotation.y = Math.PI / 2; scene.add(e.g); const ck = cake(scene, .6);
  const s = ellaSh(); s.mood('evil'); s.g.rotation.y = Math.PI / 2; scene.add(s.g); const l = link(scene);
  return { ...sh, update(T) {
    const x = (T - 31.36) * .7; e.g.position.set(x, 0, 9); carryPose(e, T, 2.5); ck.g.position.set(x + 1.9, 3.0, 9);
    s.g.position.set(x - 3.5, 0, 6.5); runPose(s, T * 22, .7); s.g.position.y = Math.abs(Math.sin(T * 22)) * .3; l.set(x, 9, x - 3.5, 6.5);
    const sw = T > 32.4; look(camera, sw ? x - 7 : x + 2, sw ? 5 : 5.5, sw ? 20 : 22, x - .5, 4, 8, 0, T); sh.focus(x, 0, 8);
    return { popups: P(T, 32.0, 'SUPER SLOW...', '#a0c4ff', .13, true), punch: sw ? 32.4 : 31.38 };
  } };
});
// 19 ...so her shadow SPRINTS – tears loose from her feet
S(33.3, 35.0, () => {
  const { sh, scene } = townDay({ seed: 19 }); const camera = sh.camera; const e = ella('shock'); e.g.rotation.y = Math.PI / 2; e.g.position.set(0, 0, 9); scene.add(e.g); const ck = cake(scene, .6); ck.g.position.set(1.9, 3.0, 9);
  const s = ellaSh(); s.mood('evil'); s.g.rotation.y = Math.PI / 2; scene.add(s.g); const l = link(scene); const dust = dustSystem(scene, 16, 0xe9dcc4);
  return { ...sh, update(T) {
    carryPose(e, T); const u = easeIn(seg(T, 33.9, 34.5)); const sx = -3.5 + u * 10 + Math.max(0, T - 34.5) * 6; s.g.position.set(sx, 0, lerp(6.5, 9.5, u)); runPose(s, T * 20, 1.1); dust(T - 33.9, -3.5, 6.5);
    l.m.visible = T < 34.1; l.set(0, 9, sx, s.g.position.z);
    look(camera, 1, 3.5, 21, 1.5, 4.2, 8, shake(T, 34.16, .25), T); sh.focus(0, 0, 8);
    return { popups: P(T, 34.16, 'SPRINT!', '#ff2d55', .13, true), punch: 34.16, speed: u > 0 ? .9 : 0 };
  } };
});
// 20 it grabs the cake and runs!
S(35.0, 37.0, () => {
  const { sh, scene } = townDay({ seed: 20 }); const camera = sh.camera; const e = ella('shock'); e.g.rotation.y = Math.PI / 2; e.g.position.set(0, 0, 9); scene.add(e.g); const ck = cake(scene, .65);
  const s = ellaSh(); s.mood('evil'); scene.add(s.g);
  return { ...sh, update(T) {
    const grab = T > 35.36; const r = seg(T, 35.5, 37.0);
    const sx = grab ? 2.6 + r * 18 : lerp(9, 2.8, seg(T, 35.0, 35.36)); s.g.position.set(sx, 0, 9); s.g.rotation.y = grab ? Math.PI / 2 : -Math.PI / 2; if (grab) liftPose(s, T, 18); else runPose(s, T * 18, 1);
    if (grab) { ck.g.position.set(sx, 6.4, 9); flailPose(e, T, 1); } else { ck.g.position.set(1.9, 3.0, 9); carryPose(e, T); }
    const sw = T > 36.0; look(camera, sw ? 6 : 1, sw ? 3 : 5, sw ? 22 : 19, sw ? sx - 2 : 1.5, 4.5, 9, shake(T, 35.36, .3), T); sh.focus(sw ? sx : 1, 0, 9);
    return { popups: P(T, 35.36, 'GRAB!', '#ffd166', .13, true, .8).concat(P(T, 36.16, 'RUN!', '#ff2d55', .13, true)), punch: sw ? 36.0 : 35.36, speed: sw ? .7 : 0 };
  } };
});
// 21 Ella chases her own shadow – front tracking
S(37.0, 38.7, () => {
  const { sh, scene } = townDay({ seed: 21 }); const camera = sh.camera; const e = ella('determined'); e.g.rotation.y = Math.PI / 2; scene.add(e.g); const s = ellaSh(); s.mood('evil'); s.g.rotation.y = Math.PI / 2; scene.add(s.g); const ck = cake(scene, .7);
  return { ...sh, update(T) {
    const x = (T - 37) * 14; s.g.position.set(x + 6, 0, 13); liftPose(s, T, 18); ck.g.position.set(x + 6, 6.4, 13); e.g.position.set(x, 0, 13); runPose(e, T * 17, 1.1);
    look(camera, x + 15, 3.5, 19, x + 2, 4.5, 13, .08, T); sh.focus(x, 0, 13);
    return { popups: P(T, 37.84, 'CHASE!', '#ff5fa2', .13, true), punch: 37.02, speed: .8 };
  } };
});
// 22 ...through the whole town – aerial
S(38.7, 40.45, () => {
  const { sh, scene } = townDay({ seed: 22, shadow: 60 }); const camera = sh.camera; const e = ella('determined'); e.g.rotation.y = Math.PI / 2; scene.add(e.g); const s = ellaSh(); s.g.rotation.y = Math.PI / 2; scene.add(s.g); const ck = cake(scene, .8);
  const ppl = [0, 1, 2, 3, 4, 5].map(i => { const c = randomChar('shock'); c.g.position.set(-20 + i * 9, 0, 6 + (i % 2) * 2); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const x = -20 + (T - 38.7) * 16; s.g.position.set(x + 6, 0, 13); liftPose(s, T, 18); ck.g.position.set(x + 6, 6.4, 13); e.g.position.set(x, 0, 13); runPose(e, T * 17, 1.1);
    ppl.forEach((c, i) => { flailPose(c, T + i, Math.abs(c.g.position.x - x) < 8 ? 1 : .2); });
    look(camera, x - 2, 34, 42, x + 4, 0, 10, 0, T); sh.focus(x, 0, 10);
    return { popups: P(T, 39.6, 'WHOLE TOWN!', '#ffd166', .13, true), punch: 38.72 };
  } };
});
// 23 it dives under a bus
S(40.45, 41.65, () => {
  const { sh, scene } = townDay({ seed: 23 }); const camera = sh.camera; const bus = vehicle(scene, 0xffd23a, 14, true); const s = ellaSh(); s.mood('evil'); scene.add(s.g); s.g.rotation.y = Math.PI;
  return { ...sh, update(T) {
    const bx = lerp(-22, 18, seg(T, 40.45, 41.65)); bus.position.set(bx, 0, 14);
    const u = seg(T, 40.6, 41.2); s.g.position.set(0, u > 0 && u < 1 ? .6 : 0, lerp(4, 24, u)); resetPose(s); if (u > 0 && u < 1) { s.g.rotation.x = Math.PI / 2 * .95; s.armL.rotation.x = s.armR.rotation.x = -3; } else { s.g.rotation.x = 0; runPose(s, T * 18, 1); }
    look(camera, 10, 1.5, 22, 0, 2, 14, shake(T, 40.9, .2), T); sh.focus(0, 0, 14);
    return { popups: P(T, 40.68, 'UNDER THE BUS!', '#ffd166', .13, true), punch: 40.68, speed: .6 };
  } };
});
// 24 jumps over the fountain
S(41.65, 42.8, () => {
  const { sh, scene, ct } = plaza({ seed: 24 }); const camera = sh.camera; fountain(scene, 0, 10); const s = ellaSh(); s.mood('happy'); s.g.rotation.y = Math.PI / 2; scene.add(s.g); const ck = cake(scene, .7);
  return { ...sh, update(T) {
    const u = seg(T, 41.7, 42.6); const x = lerp(-10, 10, u); const y = Math.sin(u * Math.PI) * 9; s.g.position.set(x, y, 10); if (u > 0 && u < 1) { liftPose(s, T); s.legL.rotation.x = -1.2; s.legR.rotation.x = .8; } else liftPose(s, T, 18); ck.g.position.set(x, y + 6.4, 10);
    look(camera, 0, 5, 36, 0, 8, 10, 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 42.0, 'OVER THE FOUNTAIN!', '#4fc3ff', .13, false), punch: 41.67 };
  } };
});
// 25 climbs the cloc– clock tower
S(42.8, 44.3, () => {
  const { sh, scene, ct } = plaza({ seed: 25 }); const camera = sh.camera; const s = ellaSh(); s.mood('evil'); s.g.rotation.y = Math.PI; scene.add(s.g); const ck = cake(scene, .55);
  return { ...sh, update(T) {
    const y = lerp(2, 16, seg(T, 42.8, 44.3)); s.g.position.set(1, y, ct.front + 1); climbPose(s, T); ck.g.position.set(-1.6, y + 1, ct.front + 1.8);
    look(camera, 6, y - 4, ct.front + 16, 0, y + 4, ct.front, 0, T); sh.focus(0, y, ct.front);
    return { popups: P(T, 43.0, 'CLIMB!', '#ffd166', .13, true), punch: 42.82 };
  } };
});
// 26 top of the clock tower – the shadow holds the cake up, Ella tiny below
S(44.3, 45.7, () => {
  const { sh, scene, ct } = plaza({ seed: 26 }); const camera = sh.camera; const s = ellaSh(); s.mood('happy'); scene.add(s.g); s.g.position.copy(ct.top); const ck = cake(scene, .6);
  const e = ella('shock'); e.g.position.set(4, 0, 8); scene.add(e.g);
  return { ...sh, update(T) {
    liftPose(s, T); s.g.position.y = ct.top.y - 1 + Math.abs(Math.sin(T * 8)) * .4; ck.g.position.set(ct.top.x, s.g.position.y + 6.2, ct.top.z); flailPose(e, T, .8);
    const k = ease(seg(T, 44.3, 45.7)); look(camera, lerp(14, 10, k), lerp(14, 22, k), 38, 0, lerp(12, 26, k), -4, 0, T); sh.focus(0, 20, -4);
    return { popups: P(T, 44.48, 'CLOCK TOWER!', '#ffd166', .13, true), punch: 44.32 };
  } };
});
// 27 CTA follow – Ella panting below, points at the viewer
S(45.7, 48.55, () => {
  const { sh, scene, ct } = plaza({ seed: 27 }); const camera = sh.camera; const e = ella('tired'); e.g.position.set(0, 0, 10); scene.add(e.g); const s = ellaSh(); s.mood('happy'); scene.add(s.g); s.g.position.copy(ct.top); const ck = cake(scene, .6);
  return { ...sh, update(T) {
    pointPose(e, T); e.hips.position.y = 2 + Math.sin(T * 10) * .08; cheerPose(s, T); s.g.position.y = ct.top.y - 1; ck.g.position.set(ct.top.x + 3, ct.top.y - .8, ct.top.z);
    const sw = T > 47.1; look(camera, sw ? 3 : -1, sw ? 2.5 : 3.8, sw ? 17 : 21, 0, sw ? 7 : 5.5, 6, 0, T); sh.focus(0, 0, 8);
    return { cta: { kind: 'follow', t0: 45.76, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 46.0, 'PART 2?!', '#ff5fa2', .13, true), punch: sw ? 47.1 : 45.72 };
  } };
});
// 28 then Ella gets an idea – light bulb
S(48.55, 50.25, () => {
  const { sh, scene } = plaza({ seed: 28 }); const camera = sh.camera; const e = ella('determined'); e.g.position.set(0, 0, 10); scene.add(e.g);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.8, 16, 12), M(0xfff3a0, { emissive: 0xffe066, emissiveIntensity: 0 })); scene.add(bulb); const bl = new THREE.PointLight(0xffe066, 0, 14); scene.add(bl);
  return { ...sh, update(T) {
    idlePose(e, T, .2); e.armR.rotation.x = -2.6; const on = T > 49.8; bulb.position.set(0, 8.6 + Math.sin(T * 6) * .1, 10); bulb.material.emissiveIntensity = on ? 2 : .1; bl.intensity = on ? 80 : 0; bulb.visible = T > 48.9; if (on) e.setFace('grin');
    const p = easeOut(seg(T, 48.55, 49.0)); look(camera, 1, 6.6, lerp(28, 21, p), 0, 6.4, 10, shake(T, 49.8, .12), T); sh.focus(0, 0, 10);
    return { popups: P(T, 49.8, 'IDEA!', '#ffd166', .13, true), punch: 49.8 };
  } };
});
// 29 she stops chasing... and runs AWAY
S(50.25, 52.45, () => {
  const { sh, scene, ct } = plaza({ seed: 29 }); const camera = sh.camera; const e = ella('grin'); scene.add(e.g); const s = ellaSh(); s.mood('shock'); scene.add(s.g); s.g.position.copy(ct.top); const ck = cake(scene, .6);
  return { ...sh, update(T) {
    const run = T > 51.5; const x = run ? (T - 51.5) * 12 : 0; e.g.position.set(x, 0, 12); e.g.rotation.y = run ? Math.PI / 2 : Math.PI; if (run) runPose(e, T * 17, 1.1); else idlePose(e, T, .2);
    idlePose(s, T, .3); s.g.position.y = ct.top.y - 1; s.armL.rotation.z = -1.2; ck.g.position.set(ct.top.x + 3, ct.top.y - .8, ct.top.z);
    const sw = T > 51.5; look(camera, sw ? x - 14 : -3, sw ? 4 : 18, sw ? 22 : 34, sw ? x : 0, sw ? 4 : 14, sw ? 12 : 2, 0, T); sh.focus(sw ? x : 0, 0, 8);
    return { popups: P(T, 50.6, 'STOP...', '#ffffff', .13, true, .9).concat(P(T, 51.6, 'RUN AWAY?!', '#ff5fa2', .13, true)), punch: sw ? 51.5 : 50.27, speed: sw ? .6 : 0 };
  } };
});
// 30 opposite! – the shadow leaps down and races back to her
S(52.45, 54.0, () => {
  const { sh, scene, ct } = plaza({ seed: 30 }); const camera = sh.camera; const s = ellaSh(); s.mood('shock'); scene.add(s.g); const ck = cake(scene, .6);
  return { ...sh, update(T) {
    const u = seg(T, 52.5, 53.2); const y = lerp(ct.top.y - 1, 0, easeIn(u)); const z = lerp(ct.top.z, ct.front + 10, u) + Math.max(0, T - 53.2) * 14; s.g.position.set(0, y, z); s.g.rotation.y = 0;
    if (u < 1) { flailPose(s, T, 1); ck.g.position.set(0, y + 6.4, z); } else { liftPose(s, T, 18); ck.g.position.set(0, 6.4, z); }
    look(camera, 12, 8, ct.front + 26, 0, lerp(26, 5, ease(seg(T, 52.45, 53.4))), ct.front + 4, shake(T, 53.2, .4), T); sh.focus(0, 10, ct.front + 4);
    return { popups: P(T, 53.0, 'OPPOSITE!', '#ffd166', .13, true), punch: 53.2 };
  } };
});
// 31 ...right into her arms!
S(54.0, 55.7, () => {
  const { sh, scene } = townDay({ seed: 31 }); const camera = sh.camera; const e = ella('grin'); e.g.position.set(0, 0, 8); scene.add(e.g); const s = ellaSh(); s.mood('happy'); scene.add(s.g); const ck = cake(scene, .6); const hs = hearts(scene, 6);
  return { ...sh, update(T) {
    const u = ease(seg(T, 54.0, 54.85)); s.g.position.set(0, 0, lerp(22, 10.5, u)); s.g.rotation.y = Math.PI; if (u < 1) liftPose(s, T, 18); else { resetPose(s); s.armL.rotation.x = s.armR.rotation.x = -1.4; }
    if (u < 1) { ck.g.position.set(0, 6.4, s.g.position.z); idlePose(e, T, .2); e.armL.rotation.z = -1.4; e.armR.rotation.z = 1.4; } else { carryPose(e, T); ck.g.position.set(0, 3.0, 9.9); s.g.position.x = 2.4; }
    if (T > 54.88) hs(T, 0, 6.5, 9);
    const sw = T > 54.88; look(camera, sw ? -5 : 4, sw ? 5.5 : 5, sw ? 18 : 22, 0, 4.5, 9, shake(T, 54.88, .2), T); sh.focus(0, 0, 9);
    return { popups: P(T, 54.88, 'GOTCHA!', '#7dff6a', .13, true), punch: sw ? 54.88 : 54.02 };
  } };
});
// 32 [whisper] but then Ella sees a second shadow... on the wall behind her
S(55.7, 57.4, () => {
  const { sh, scene } = townDay({ seed: 32, sun: 1.6, hemi: .9 }); const camera = sh.camera; const e = ella('shock'); e.g.position.set(0, 0, 10); scene.add(e.g); const ck = cake(scene, .6); ck.g.position.set(0, 3.0, 11.9);
  const s = ellaSh(); s.mood('happy'); s.g.position.set(-3.5, 0, 9); scene.add(s.g);
  const ms = mayorSh(); ms.mood('evil'); scene.add(ms.g); ms.g.scale.setScalar(1.25);
  return { ...sh, update(T) {
    carryPose(e, T); e.head.rotation.y = Math.sin(T * 2) * .3; idlePose(s, T, .2);
    const k = ease(seg(T, 56.2, 57.3)); ms.g.position.set(lerp(9, 5.5, k), 0, 4); idlePose(ms, T, .2); ms.armL.rotation.x = -1.4 * k; ms.armR.rotation.x = -1.4 * k;
    const c = ease(seg(T, 55.7, 57.4)); look(camera, lerp(-2, -4, c), 6, lerp(26, 24, c), 2.2, 5, 7, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 57.17, 'A 2ND SHADOW...', '#c77dff', .13, false), punch: 55.72, vignette: .6 };
  } };
});
// 33 ...with a crown – close on the silhouette, glowing eyes
S(57.4, 59.4, () => {
  const sh = makeShell({ sky: 0x3a3f6b, fog: [40, 160], sun: .7, hemi: .8, shadowSize: 20 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x5a5f78); building(scene, 0, -6, 20, 20, 8, 0x6c6f93);
  const ms = mayorSh(); ms.mood('evil'); ms.g.position.set(0, 0, 4); scene.add(ms.g);
  return { ...sh, update(T) {
    idlePose(ms, T, .2); const c = ease(seg(T, 57.4, 59.4)); look(camera, 0, 6.2, lerp(16, 11, c), 0, 5.4, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 58.43, 'WITH A CROWN...', '#ffd166', .13, false), punch: 57.42, vignette: .65 };
  } };
});
// 34 IT'S THE MAYOR'S SHADOW! – spotlight reveal with the real mayor beside it
S(59.4, 61.12, () => {
  const { sh, scene } = townDay({ seed: 34 }); const camera = sh.camera; partyTable(scene, -1);
  const m = mayor('grin'); m.g.position.set(-2.5, 0, 6); scene.add(m.g); const ms = mayorSh(); ms.mood('evil'); ms.g.position.set(2.8, 0, 4.5); ms.g.scale.setScalar(1.15); scene.add(ms.g); const l = link(scene); l.set(-2.5, 6, 2.8, 4.5);
  const spot = new THREE.SpotLight(0xffffff, 500, 60, .35, .4); spot.position.set(2.8, 30, 12); spot.target = ms.g; scene.add(spot);
  return { ...sh, update(T) {
    idlePose(m, T, .2); cheerPose(ms, T);
    const p = easeOut(seg(T, 59.4, 59.75)); const sw = T > 60.3; look(camera, sw ? 1 : 3, sw ? 7 : 6, sw ? 13 : lerp(26, 18, p), sw ? 2 : 0, sw ? 7.5 : 5.5, 5, shake(T, 59.44, .35), T); sh.focus(0, 0, 5);
    return { popups: P(T, 59.96, "MAYOR'S SHADOW!", '#ff2d55', .13, true), punch: sw ? 60.3 : 59.44, flash: T < 59.9 ? .5 * Math.exp(-(T - 59.44) * 6) : 0 };
  } };
});
// 35 the mayor hates cake – pushes it away, disgusted
S(61.12, 62.45, () => {
  const { sh, scene } = townDay({ seed: 35 }); const camera = sh.camera; const m = mayor('angry'); m.g.position.set(0, 0, 8); scene.add(m.g); const ck = cake(scene, .8);
  return { ...sh, update(T) {
    idlePose(m, T, .2); m.armL.rotation.x = m.armR.rotation.x = -1.5; m.armL.rotation.z = m.armR.rotation.z = 0; m.head.rotation.y = -.4; const p = ease(seg(T, 61.5, 62.0)); ck.g.position.set(.5 + p * 3, 3.2, 11); ck.g.rotation.z = -p * .3;
    look(camera, 4, 5.5, 20, 0, 4.8, 8, shake(T, 61.64, .12), T); sh.focus(0, 0, 8);
    return { popups: P(T, 61.64, 'HATES CAKE!', '#7dff6a', .13, true), punch: 61.14 };
  } };
});
// 36 ...so his shadow LOVES it – hugging the cake, hearts everywhere
S(62.45, 64.05, () => {
  const { sh, scene } = townDay({ seed: 36 }); const camera = sh.camera; const ms = mayorSh(); ms.mood('happy'); ms.g.position.set(0, 0, 8); scene.add(ms.g); const ck = cake(scene, .55); ck.g.position.set(0, 3.0, 9.8); const hs = hearts(scene, 8);
  return { ...sh, update(T) {
    carryPose(ms, T); ms.g.rotation.y = Math.sin(T * 6) * .25; hs(T, 0, 7, 9); ck.g.rotation.y = ms.g.rotation.y;
    const k = ease(seg(T, 62.45, 64.05)); look(camera, lerp(-3, 3, k), 6.5, lerp(20, 17, k), 0, 5, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 63.28, 'LOVES IT!', '#ff3b6b', .13, true), punch: 62.47 };
  } };
});
// 37 ...and it already ate the whole thing – fat shadow, empty plate, Ella shocked
S(64.05, 66.2, () => {
  const { sh, scene } = townDay({ seed: 37 }); const camera = sh.camera; const e = ella('shock'); e.g.position.set(-3, 0, 9); scene.add(e.g); const s = ellaSh(); s.mood('shock'); s.g.position.set(-6, 0, 7); scene.add(s.g);
  const ms = mayorSh(); ms.mood('happy'); ms.g.position.set(3, 0, 7); scene.add(ms.g); const ck = cake(scene, .6); ck.g.position.set(-3, 3.0, 10.9);
  return { ...sh, update(T) {
    carryPose(e, T); flailPose(s, T, .6); const k = ease(seg(T, 64.3, 65.0)); ck.eat(k); ms.torso.scale.set(1 + k * .9, 1 + k * .15, 1 + k * 1.6); idlePose(ms, T, .3); ms.armL.rotation.z = -.9 - k * .4; ms.armR.rotation.z = .9 + k * .4; ms.armL.rotation.x = -.3;
    const sw = T > 65.2; look(camera, sw ? 4 : -1, 6, sw ? 21 : 24, sw ? 1.5 : 0, 5, 8, shake(T, 65.2, .2), T); sh.focus(0, 0, 8);
    return { popups: P(T, 64.72, 'ATE IT ALL!', '#ffd166', .13, true), punch: sw ? 65.2 : 64.07 };
  } };
});
// 38 end card – fat crowned shadow happy, mayor angry, Ella & shadow shrug
S(66.2, 71.0, () => {
  const { sh, scene } = townDay({ seed: 38 }); const camera = sh.camera; partyTable(scene, -1);
  const ms = mayorSh(); ms.mood('happy'); ms.g.position.set(3.8, 0, 6); ms.torso.scale.set(1.9, 1.15, 2.6); scene.add(ms.g); const m = mayor('angry'); m.g.position.set(.6, 0, 8); scene.add(m.g);
  const e = ella('grin'); e.g.position.set(-2.2, 0, 9); scene.add(e.g); const s = ellaSh(); s.mood('sad'); s.g.position.set(-4.8, 0, 7); scene.add(s.g); const hs = hearts(scene, 5);
  return { ...sh, update(T) {
    cheerPose(ms, T); idlePose(m, T, .2); m.armL.rotation.z = -.9; m.armR.rotation.z = .9; idlePose(e, T, .3); e.armL.rotation.z = -.8; e.armR.rotation.z = .8; idlePose(s, T, .2); hs(T, 4, 7, 6);
    const u = ease(seg(T, 66.2, 71)); look(camera, lerp(-1, 1, u), 5, lerp(26, 27, u), 0, 3.8, 6, 0, T); sh.focus(0, 0, 6);
    return { endcard: T - 66.2, popups: P(T, 66.3, 'WHAT WOULD YOURS DO?', '#ffd166', .3, false, 3.0), punch: 66.22 };
  } };
});
