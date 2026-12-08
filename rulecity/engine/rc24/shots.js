// RC24 – In a town where the moon falls down every night and someone has to push it back up. Timed to rc24/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, dustSystem } from '../kit.js';

export const TOTAL = 66.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 3.4;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0x4ecdc4, 0xffd166, 0xf78c6b, 0x5e60ce, 0x06d6a0, 0x118ab2, 0xef476f, 0xa0c4ff];
const GUS = { skin: SKINS.tan, shirt: 0x8fb8ff, pants: 0x8fb8ff, hair: 'nightcap', shoes: 0xff9f1c, face: 'tired' };
const MAYOR = { skin: SKINS.light, shirt: 0x6d4c41, vest: 0x3d2b1f, pants: 0x2b2b2b, hair: 'tophat', mustache: true, tie: 0xd62828, face: 'grin' };
const KID = { skin: SKINS.brown, shirt: 0xffd166, pants: 0x3b5bdb, hair: 'curly', hairColor: 0x111111, face: 'grin' };
const R0 = 5; // moon radius

// ---------- props ----------
let MT = null;
function moonTex() {
  return canvasTex(512, 256, g => {
    g.fillStyle = '#fff3c4'; g.fillRect(0, 0, 512, 256); const r = rng(11);
    for (let i = 0; i < 46; i++) { const x = r() * 512, y = 20 + r() * 216, s = 6 + r() * 26; g.fillStyle = 'rgba(214,190,120,.75)'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,225,.7)'; g.beginPath(); g.arc(x - s * .25, y - s * .25, s * .55, 0, 7); g.fill(); }
  });
}
function moon(parent, r = R0) {
  MT = MT || moonTex();
  const g = new THREE.Group(); parent.add(g);
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.MeshStandardMaterial({ map: MT, emissive: 0xfff0b0, emissiveIntensity: .32, roughness: .9 }));
  m.castShadow = true; m.receiveShadow = true; m.position.y = r; g.add(m);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(r * 1.18, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: .16, depthWrite: false })); glow.position.y = r; g.add(glow);
  return { g, m, r, roll(x) { m.rotation.z = -x / r; } };
}
function helmet(c, col = 0xffd166) { const g = new THREE.Group(); g.position.set(0, 1.42, 0); c.head.add(g); box(g, 1.55, .6, 1.55, col, 0, 0, 0, .28); box(g, 1.7, .12, 1.9, col, 0, -.25, .1, .06); box(g, .4, .4, .1, 0xd62828, 0, .05, .79, .05); return g; }
function line(parent, col = 0xffffff, w = .06) { const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 1, 6), M(col, { emissive: col, emissiveIntensity: .5 })); parent.add(m); return { m, set(a, b) { const d = new THREE.Vector3().subVectors(b, a); m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); } }; }
function cow(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 3.2, 1.6, 1.6, 0xffffff, 0, 2, 0, .3); box(g, 1.2, 1.1, 1.1, 0xffffff, 2, 2.5, 0, .25); box(g, .8, .5, 1.12, 0xffb3c6, 2.5, 2.2, 0, .15);
  [[-.6, .82], [.7, .82], [0, -.82]].forEach(([x, z]) => box(g, .9, .8, .05, 0x222222, x, 2.2, z, .03));
  [[-1.1, -.5], [-1.1, .5], [1.1, -.5], [1.1, .5]].forEach(([x, z]) => box(g, .4, 1.3, .4, 0xffffff, x, .65, z, .08));
  box(g, .2, .4, .2, 0xeeeeee, 1.8, 3.2, -.4, .05); box(g, .2, .4, .2, 0xeeeeee, 1.8, 3.2, .4, .05);
  box(g, .1, .2, .05, 0x111111, 2.6, 2.7, -.3, .02); box(g, .1, .2, .05, 0x111111, 2.6, 2.7, .3, .02);
  return g;
}
function fence(parent, x, z, n = 6) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); for (let i = 0; i < n; i++) box(g, .4, 2.6, .4, 0xffffff, (i - (n - 1) / 2) * 1.2, 1.3, 0, .08); box(g, n * 1.2, .35, .3, 0xffffff, 0, 1.9, 0, .05); box(g, n * 1.2, .35, .3, 0xffffff, 0, .9, 0, .05); return g; }
function iceTruck(parent) {
  const g = vehicle(parent, 0xff8fab, 10);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.6, 12), M(0xd4a373)); cone.rotation.z = Math.PI; cone.position.set(0, 6.6, 0); g.add(cone);
  const sc = new THREE.Mesh(new THREE.SphereGeometry(1.25, 14, 10), M(0xfff0f5)); sc.position.set(0, 8.4, 0); g.add(sc);
  const s = sign('ICE CREAM', 5, 1.2, '#ffffff', '#ff5d8f'); s.position.set(0, 2.4, 1.85); g.add(s);
  return g;
}
function scoops(scene, n = 14) {
  const cols = [0xff8fab, 0xfff0f5, 0x8ecae6, 0xb5e48c, 0x7f5539]; const r = rng(4); const ps = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.6, 10, 8), M(cols[i % 5])); m.visible = false; scene.add(m); ps.push({ m, v: new THREE.Vector3((r() - .5) * 18, 8 + r() * 10, (r() - .5) * 10) }); }
  return (t, o) => ps.forEach(p => { if (t < 0) { p.m.visible = false; return; } p.m.visible = true; p.m.position.set(o.x + p.v.x * t, Math.max(.6, o.y + p.v.y * t - 14 * t * t), o.z + p.v.z * t); });
}
function stars(scene, n = 120) {
  const r = rng(21); const g = new THREE.Group(); scene.add(g); const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.25 + r() * .35, 6, 4), mat); const a = r() * Math.PI * 1.2 - .1, e = .15 + r() * 1.2; s.position.set(Math.cos(a) * 220 * Math.cos(e) - 0, 220 * Math.sin(e) * .7 + 20, -Math.sin(a) * 220 * Math.cos(e) * .5 - 120); g.add(s); }
  return g;
}
function clockTower(scene, x = 0, z = -8, h = 30) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 8, h, 8, 0xc9a27e, 0, h / 2, 0, .1); box(g, 9, 1, 9, 0x8d6e63, 0, h + .5, 0, .1);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2, 6, 4), M(0x5d4037)); roof.rotation.y = Math.PI / 4; roof.position.set(0, h + 4, -2.5); g.add(roof);
  const ct = canvasTex(256, 256, c => { c.fillStyle = '#fffbea'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = '#3d2b1f'; c.stroke(); c.fillStyle = '#3d2b1f'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillRect(128 + Math.sin(a) * 98 - 5, 128 - Math.cos(a) * 98 - 5, 10, 10); } c.lineCap = 'round'; c.lineWidth = 14; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 40); c.stroke(); c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 60); c.stroke(); });
  const face = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshStandardMaterial({ map: ct, emissive: 0xfff2c0, emissiveIntensity: .6 })); face.position.set(0, h - 5, 4.06); g.add(face);
  box(g, 9, .6, 9, 0x8d6e63, 0, h - 9.5, 0, .1);
  return { g, top: new THREE.Vector3(x, h + 2, z + 2), face: new THREE.Vector3(x, h - 5, z + 4) };
}
function hill(scene, x = 0, z = -10, w = 26, h = 14, d = 40, withSign = true) {
  // a sloped hill rising toward -x... built as a rotated box ramp: bottom at x-w, top at x+w
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const len = Math.hypot(w * 2, h); const ang = Math.atan2(h, w * 2);
  const r = box(g, len, 2, d, 0x5fa84a, 0, h / 2 - .6, 0, .2); r.rotation.z = ang; r.material = M(0x5fa84a, { roughness: .95 });
  box(g, 10, h, d, 0x4f8f3c, w + 5, h / 2, 0, .2);
  if (withSign) { const s = sign('MOON HILL', 7, 1.8, '#3d2b1f', '#ffd166'); s.position.set(w + 1, h + 3, d / 2 - 6); g.add(s); box(g, .4, 3, .4, 0x3d2b1f, w + 1, h + 1, d / 2 - 6.3, .05); }
  return { g, ang, y: (xx) => clamp((xx - (x - w)) / (2 * w)) * h, top: x + w };
}
function townNight(o = {}) {
  const sky = o.sky ?? 0x34488f;
  const sh = makeShell({ sky, fog: o.fog ?? [140, 460], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.0, hemi: o.hemi ?? 1.45 }); const { scene } = sh;
  sh.sun.color.setHex(0xdfe8ff); sh.hemi.color.setHex(0xc9d8ff); sh.hemi.groundColor.setHex(0x6a6a8a);
  ground(scene, o.ground ?? 0x7fae6a, 1200); patch(scene, 0, 14, 1200, 9, 0x4a5060, .02);
  for (let i = -40; i < 40; i++) patch(scene, i * 6, 14, 2.6, .35, 0xffffff, .03);
  patch(scene, 0, 5, 1200, 8, 0xcfc6b4, .025);
  if (o.back !== false) for (let i = 0; i < 16; i++) { if (o.gap && Math.abs(-96 + i * 12.5) < o.gap) continue; building(scene, -96 + i * 12.5, -4, 11.5, 12 + (i * 5) % 10, 10, COLS[(i + (o.seed ?? 0)) % COLS.length]); }
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 48, 13, 12 + (i * 3) % 8, 10, COLS[(i + 2) % COLS.length]);
  if (o.trees !== false) [-36, -11, 14, 39].forEach(x => tree(scene, x, 9.5, 0x52b788, .7));
  if (o.lamps ?? (o.back !== false)) [-24, 2, 27].forEach(x => lamp(scene, x, 9.2));
  if (o.stars !== false) stars(scene);
  return { sh, scene };
}
function shake(T, t0, k = .3) { return T > t0 && T < t0 + .5 ? k * (1 - (T - t0) / .5) : 0; }
function pushPose(c, T, k = 1) { runPose(c, T * 6, .5 * k); c.armL.rotation.x = -1.6; c.armR.rotation.x = -1.6; c.hips.rotation.x = .45; }
function flailPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 16); c.armL.rotation.z = -2.2 - s * .5 * k; c.armR.rotation.z = 2.2 + s * .5 * k; c.legL.rotation.x = s * .7 * k; c.legR.rotation.x = -s * .7 * k; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.armR.rotation.z = .15 + Math.sin(T * 8) * .05; }
const gus = (f = 'tired', o = {}) => { const c = makeChar({ ...GUS, face: f }); if (o.helmet) helmet(c); return c; };
const mayor = (f = 'grin') => makeChar({ ...MAYOR, face: f });
function rod(parent) { const g = new THREE.Group(); parent.add(g); const p = new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, 12, 8), M(0x8d5524)); p.position.y = 6; g.add(p); const rl = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .5, 12), M(0x999999, { metalness: .5 })); rl.rotation.z = Math.PI / 2; rl.position.set(.4, 1.5, 0); g.add(rl); return { g, tip: () => { g.updateMatrixWorld(true); return p.localToWorld(new THREE.Vector3(0, 6, 0)); } }; }
function lotto(scene) {
  const g = new THREE.Group(); scene.add(g);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 4, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0x9fd2ff, transparent: true, opacity: .45, side: THREE.DoubleSide })); drum.rotation.z = Math.PI / 2; drum.position.y = 6; g.add(drum);
  box(g, .5, 6, .5, 0xffd166, -2.4, 3, 0, .1); box(g, .5, 6, .5, 0xffd166, 2.4, 3, 0, .1);
  const balls = []; const cols = [0xff2d55, 0x06d6a0, 0xffd166, 0x5e60ce, 0xffffff]; for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), M(cols[i % 5])); g.add(b); balls.push(b); }
  const s = sign('MOON LOTTERY', 8, 1.6, '#5e60ce', '#ffffff'); s.position.set(0, 10.4, 0); g.add(s);
  return { g, u(T) { drum.rotation.x = T * 5; balls.forEach((b, i) => { const a = T * 6 + i * 1.7; b.position.set(Math.sin(i * 3) * 1.4, 6 + Math.sin(a) * 1.8, Math.cos(a) * 1.8); }); } };
}
function bed(parent) { const g = new THREE.Group(); parent.add(g); box(g, 4, 1.4, 7, 0x8d5524, 0, .7, 0, .1); box(g, 3.8, .6, 6.6, 0xffffff, 0, 1.6, 0, .2); box(g, 3.9, .5, 4.4, 0x5e60ce, 0, 1.9, 1.1, .2); box(g, 4, 3, .5, 0x8d5524, 0, 1.5, -3.5, .1); box(g, 2.4, .6, 1.2, 0xffffff, 0, 2.1, -2.5, .25); return g; }
function lieDown(c) { resetPose(c); c.g.rotation.x = -Math.PI / 2; }
function textSprite(txt, col = '#ffffff', s = 1.5, w = 128) {
  const t = canvasTex(w, 128, g => { g.font = `700 ${w > 128 ? 80 : 100}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a2a4a'; g.strokeText(txt, w / 2, 70); g.fillStyle = col; g.fillText(txt, w / 2, 70); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.scale.set(s * w / 128, s, 1); return sp;
}
function helmetShop(scene) {
  const g = new THREE.Group(); g.position.set(0, 0, -2); scene.add(g);
  box(g, 18, 11, 6, 0xffe5b4, 0, 5.5, 0, .1); box(g, 19, .8, 7, 0x6d4c41, 0, 11.4, 0, .1);
  const s = sign("MAYOR'S HELMETS", 12, 2, '#d62828', '#ffd166'); s.position.set(0, 9.4, 3.1); g.add(s);
  const p = sign('$99', 3.4, 1.6, '#ffd166', '#d62828'); p.position.set(6, 5.5, 3.3); g.add(p);
  for (let i = 0; i < 12; i++) { const h = new THREE.Group(); h.position.set(-6 + (i % 4) * 2.6, 1.5 + Math.floor(i / 4) * 1.6, 3.6); g.add(h); box(h, 1.55, .6, 1.55, [0xffd166, 0xff8fab, 0x8ecae6][i % 3], 0, 0, 0, .28); }
  return g;
}
function money(scene, n = 30) {
  const r = rng(8); const ps = []; const mat = M(0x6fcf6f);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, .05, .5), mat); scene.add(m); ps.push({ m, x: (r() - .5) * 16, z: r() * 8, sp: 1 + r() * 2, ph: r() * 10 }); }
  return (T) => ps.forEach(p => { const u = (T * .4 * p.sp + p.ph) % 1; p.m.position.set(p.x + Math.sin(T * 2 + p.ph) * 1, 14 - u * 14, p.z); p.m.rotation.set(T * 3 + p.ph, T * 2, T * 4); });
}

// ======================= SHOTS =======================
// 1 HOOK – Gus sprints at the camera, giant moon rolling behind him
S(0, 1.6, () => {
  const { sh, scene } = townNight({ seed: 1 }); const camera = sh.camera;
  const g = gus('shock'); scene.add(g.g); g.g.rotation.y = Math.PI / 2; const mo = moon(scene, 6); const dust = dustSystem(scene, 20, 0xe8e0c8);
  return { ...sh, update(T) {
    const x = -6 + T * 16; g.g.position.set(x, 0, 14); runPose(g, T * 18, 1.1); g.armL.rotation.z = -2.3; g.armR.rotation.z = 2.3;
    const mx = x - 9 + T * 1.5; mo.g.position.set(mx, 0, 14); mo.roll(mx); dust(T % 1.2, mx, 14);
    look(camera, x + 9, 4.5, 26, x - 3, 5.5, 14, .16, T); sh.focus(x, 0, 14);
    return { popups: P(T, .05, 'SQUASHED?!', '#ffd166', .13, true), punch: 0, speed: .9, vignette: .25 };
  } };
});
// 2 low angle – the moon falls straight at Gus
S(1.6, 3.1, () => {
  const { sh, scene } = townNight({ seed: 2 }); const camera = sh.camera;
  const g = gus('shock'); scene.add(g.g); g.g.position.set(0, 0, 10); g.g.rotation.y = .3; const mo = moon(scene, 6);
  return { ...sh, update(T) {
    flailPose(g, T, .8); const k = easeIn(seg(T, 1.6, 3.1)); mo.g.position.set(-2, lerp(24, 6, k), 4); mo.m.rotation.x = T;
    look(camera, 4, 1.6, 24, 0, lerp(13, 8, k), 8, .05 + k * .15, T); sh.focus(0, 0, 10);
    return { popups: P(T, 2.21, 'BY THE MOON!', '#fff3c4', .13, true), punch: 1.62, vignette: .3 };
  } };
});
// 3 mystery: a dark figure on the clock tower with a fishing rod
S(3.1, 5.0, () => {
  const { sh, scene } = townNight({ seed: 3, back: false, front: false }); const camera = sh.camera;
  const ct = clockTower(scene, 0, -8, 30); const fig = makeChar({ skin: 0x111111, shirt: 0x111111, pants: 0x111111, hair: 'tophat', face: 'neutral' }); scene.add(fig.g); fig.g.position.copy(ct.top); fig.g.position.y -= 1;
  const r = rod(fig.g); r.g.position.set(1.5, 3, .5); r.g.rotation.z = -.7; const ln = line(scene, 0xffffff, .05); const mo = moon(scene, 4);
  return { ...sh, update(T) {
    idlePose(fig, T, .2); fig.armR.rotation.x = -1.2; r.g.rotation.z = -.7 + Math.sin(T * 3) * .08;
    const tip = r.tip(); mo.g.position.set(tip.x + 6, lerp(24, 18, seg(T, 3.1, 5.0)) - 4, -2); ln.set(tip, new THREE.Vector3(mo.g.position.x, mo.g.position.y + 8, -2));
    const k = ease(seg(T, 3.1, 5.0)); look(camera, lerp(-6, 4, k), 22, 40, 2, 27, -6, 0, T); sh.focus(0, 20, -6);
    return { popups: P(T, 4.0, 'WHO DROPS IT?', '#ff2d55', .13, true), punch: 3.12, vignette: .55 };
  } };
});
// 4 in a town where the moon falls down – moon high above the town starts to drop
S(5.0, 6.6, () => {
  const { sh, scene } = townNight({ seed: 4 }); const camera = sh.camera; const mo = moon(scene, 6);
  const crowd = []; for (let i = 0; i < 5; i++) { const c = randomChar('shock'); c.g.position.set(-8 + i * 4, 0, 6 + (i % 2) * 2); scene.add(c.g); crowd.push(c); }
  return { ...sh, update(T) {
    crowd.forEach((c, i) => { idlePose(c, T + i, .3); c.head.rotation.x = -.5; c.armR.rotation.x = -2.5; });
    const k = easeIn(seg(T, 5.6, 6.6)); mo.g.position.set(0, lerp(36, 22, k), -20); mo.m.rotation.y = T;
    look(camera, 0, 3, 28, 0, lerp(14, 16, seg(T, 5, 6.6)), -4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 6.17, 'THE MOON FALLS!', '#fff3c4', .13, true), punch: 5.02 };
  } };
});
// 5 every single night – fast fall with speed lines
S(6.6, 8.5, () => {
  const { sh, scene } = townNight({ seed: 5 }); const camera = sh.camera; const mo = moon(scene, 6);
  return { ...sh, update(T) {
    const k = easeIn(seg(T, 6.6, 8.5)); mo.g.position.set(0, lerp(60, 12, k), -10); mo.m.rotation.x = T * 2;
    look(camera, 0, mo.g.position.y + 3, 30, 0, mo.g.position.y + 6, -10, .08, T); sh.focus(0, 0, -10);
    return { popups: P(T, 7.92, 'EVERY NIGHT!', '#ffd166', .13, true), punch: 7.92, speed: 1 };
  } };
});
// 6 midnight – the clock strikes 12
S(8.5, 9.4, () => {
  const { sh, scene } = townNight({ seed: 6, back: false, front: false }); const camera = sh.camera; const ct = clockTower(scene, 0, -8, 30);
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 8.5, 9.4)); look(camera, lerp(3, 0, k), 25, lerp(22, 14, k), 0, 25, -4, 0, T); sh.focus(0, 20, -6);
    return { popups: P(T, 8.77, 'MIDNIGHT!', '#ffffff', .13, true), punch: 8.52 };
  } };
});
// 7 crash into the main square
S(9.4, 11.1, () => {
  const { sh, scene } = townNight({ seed: 7 }); const camera = sh.camera; const mo = moon(scene, 6); const dust = dustSystem(scene, 30, 0xe8e0c8);
  const ppl = [0, 1, 2, 3].map(i => { const c = randomChar('shock'); c.g.position.set(-12 + i * 8, 0, 13); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const k = easeIn(seg(T, 9.4, 9.75)); mo.g.position.set(0, lerp(30, 0, k), 2);
    ppl.forEach((c, i) => { const hit = T > 9.75; flailPose(c, T + i, hit ? 1 : .3); if (hit) c.g.position.y = Math.max(0, Math.sin(seg(T, 9.75, 10.6) * Math.PI) * 3); });
    dust(T - 9.75, 0, 2);
    look(camera, 6, 6, 32, 0, 6, 2, shake(T, 9.75, .7), T); sh.focus(0, 0, 2);
    return { popups: P(T, 9.75, 'CRASH!', '#ff2d55', .13, true), punch: T > 9.75 ? 9.75 : 9.42, flash: T > 9.75 ? .5 * Math.exp(-(T - 9.75) * 6) : 0 };
  } };
});
// 8 cars get flattened
S(11.1, 12.3, () => {
  const { sh, scene } = townNight({ seed: 8 }); const camera = sh.camera; const car = vehicle(scene, 0x06d6a0, 8); car.position.set(0, 0, 14); const mo = moon(scene, 6);
  return { ...sh, update(T) {
    const x = lerp(-16, 6, seg(T, 11.1, 12.3)); mo.g.position.set(x, 0, 14); mo.roll(x);
    const sq = T > 11.75 ? .18 : 1; car.scale.set(sq < 1 ? 1.25 : 1, sq, sq < 1 ? 1.2 : 1);
    look(camera, 4, 5, 30, 0, 3, 14, shake(T, 11.75, .5), T); sh.focus(0, 0, 14);
    return { popups: P(T, 11.79, 'FLATTENED!', '#ffd166', .13, true), punch: 11.79 };
  } };
});
// 9 cows bounce away
S(12.3, 13.6, () => {
  const { sh, scene } = townNight({ seed: 9, back: false }); const camera = sh.camera; patch(scene, 0, -10, 200, 30, 0x6fb35a, .03); fence(scene, 0, -2, 14);
  const cows = [0, 1, 2].map(i => { const c = cow(scene); c.position.set(-6 + i * 6, 0, 4); c.rotation.y = .4 * i; return c; }); const mo = moon(scene, 5);
  return { ...sh, update(T) {
    const x = lerp(-30, 2, seg(T, 12.3, 13.6)); mo.g.position.set(x, 0, 6); mo.roll(x);
    cows.forEach((c, i) => { const t0 = 12.6 + i * .25; const u = seg(T, t0, t0 + 1.2); c.position.y = Math.sin(u * Math.PI) * 9; c.rotation.z = u * 6; c.position.x = -6 + i * 6 + u * 6; });
    look(camera, 3, 5, 20, 0, 4.5, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 12.89, 'BOING!', '#ffffff', .13, true), punch: 12.9 };
  } };
});
// 10 everyone sleeps in a helmet
S(13.6, 15.6, () => {
  const sh = makeShell({ sky: 0x2b2f55, fog: null, sun: 1.0, hemi: 1.7, shadowSize: 20 }); const { scene } = sh; const camera = sh.camera;
  room(scene, 26, 24, 12, 0x5e60ce, M(0xd4a373, { roughness: .9 }));
  const b1 = bed(scene); b1.position.set(-3, 0, -2); const b2 = bed(scene); b2.position.set(3, 0, -2);
  const a = randomChar('sleep'), b = randomChar('sleep'); helmet(a, 0xffd166); helmet(b, 0xff8fab); scene.add(a.g, b.g); a.g.position.set(-3, 2.6, -1.4); b.g.position.set(3, 2.6, -1.4); lieDown(a); lieDown(b); a.g.position.z = 1.2; b.g.position.z = 1.2;
  const zs = [0, 1, 2].map(i => { const z = textSprite('Z', '#ffffff', 1 + i * .3); scene.add(z); return z; });
  const win = sign('MOON\nWARNING', 5, 2.4, '#ffd166', '#d62828'); win.position.set(0, 7, -11.8); scene.add(win);
  return { ...sh, update(T) {
    zs.forEach((z, i) => { const u = (T * .7 + i / 3) % 1; z.position.set(-3 + u * 2, 4 + u * 4, -2); z.material.opacity = 1 - u; });
    const sw = T > 14.6; const k = ease(seg(T, 13.6, 15.6)); look(camera, sw ? 4 : lerp(-2, 2, k), sw ? 9 : 10, sw ? 4 : 12, sw ? 3 : 0, 2.5, sw ? -3.6 : -2.5, 0, T); sh.focus(0, 0, -1);
    return { popups: P(T, 14.81, 'HELMETS ON!', '#ffd166', .13, true), punch: sw ? 14.6 : 13.62 };
  } };
});
// 11 one person has to push it back up Moon Hill – wide
S(15.6, 17.4, () => {
  const { sh, scene } = townNight({ seed: 10, back: false, trees: false }); const camera = sh.camera; const H = hill(scene, 0, -10, 26, 14, 40);
  const p = randomChar('determined'); scene.add(p.g); p.g.rotation.y = Math.PI / 2; const mo = moon(scene, 5);
  return { ...sh, update(T) {
    const x = lerp(-14, -6, seg(T, 15.6, 17.4)); const y = H.y(x); mo.g.position.set(x + 5.5, H.y(x + 5.5), -10); mo.roll(x); p.g.position.set(x, y, -10); p.g.rotation.z = H.ang; pushPose(p, T);
    look(camera, x + 1, y + 6, 12, x + 4, y + 4, -10, 0, T); sh.focus(x, 0, -10);
    return { popups: P(T, 16.6, 'ONE PERSON...', '#ffffff', .13, true), punch: 15.62 };
  } };
});
// 12 close on the push struggle
S(17.4, 19.35, () => {
  const { sh, scene } = townNight({ seed: 40, back: false, trees: false }); const camera = sh.camera; const H = hill(scene, 0, -10, 26, 14, 40);
  const p = randomChar('tired'); scene.add(p.g); p.g.rotation.y = Math.PI / 2; const mo = moon(scene, 5);
  const sweat = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), M(0x7fd0ff, { emissive: 0x3aa0ff, emissiveIntensity: .5 })); scene.add(sweat);
  return { ...sh, update(T) {
    const x = lerp(-2, 2, seg(T, 17.4, 19.35)); const y = H.y(x); mo.g.position.set(x + 5.5, H.y(x + 5.5), -10); mo.roll(x); p.g.position.set(x, y, -10); p.g.rotation.z = H.ang; pushPose(p, T);
    sweat.position.set(x - .5, y + 6.5 - (T * 2) % 1, -9);
    look(camera, x - 4, y + 4, 4, x + 1, y + 4, -10, .02, T); sh.focus(x, y, -10);
    return { popups: P(T, 18.47, 'MOON HILL!', '#ffd166', .13, true), punch: 17.62 };
  } };
});
// 13 CTA comment – a kid points at the viewer, moon behind
S(19.35, 21.4, () => {
  const { sh, scene } = townNight({ seed: 12 }); const camera = sh.camera; const k = makeChar({ ...KID }); helmet(k, 0x06d6a0); scene.add(k.g); k.g.position.set(0, 0, 9);
  const mo = moon(scene, 6); mo.g.position.set(-6, 0, -1);
  return { ...sh, update(T) {
    pointPose(k, T); const sw = T > 20.4; mo.m.rotation.y = T * .5;
    look(camera, sw ? -2 : 1, sw ? 3.4 : 4.2, sw ? 16 : 19, 0, 4.4, 8, 0, T); sh.focus(0, 0, 8);
    return { cta: { kind: 'comment', t0: 19.4, text: 'COMMENT "MOON"', sub: 'would you push it?' }, popups: P(T, 19.83, 'MOON?', '#fff3c4', .13, true), punch: sw ? 20.4 : 19.37 };
  } };
});
// 14 tonight the lottery picks... GUS!
S(21.4, 23.3, () => {
  const { sh, scene } = townNight({ seed: 13 }); const camera = sh.camera; const L = lotto(scene); L.g.position.set(0, 0, 6);
  const ball = textSprite('GUS', '#ffd166', 2.2, 256); scene.add(ball); const conf = confettiSystem(scene, 60, new THREE.Vector3(0, 10, 6));
  return { ...sh, update(T) {
    L.u(T); ball.visible = false; ball.position.set(0, 5 + easeOut(seg(T, 22.75, 23.1)) * 2.5, 9); conf(T - 22.81);
    const k = ease(seg(T, 21.4, 23.3)); look(camera, lerp(-5, 3, k), 8, lerp(22, 18, k), 0, 8, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: [...P(T, 22.04, 'LOTTERY!', '#ffffff', .13, true, .72), ...P(T, 22.81, 'GUS!', '#ffd166', .13, true)], punch: T > 22.81 ? 22.81 : 21.42 };
  } };
});
// 15 Gus, the laziest guy in town – snoring on a couch outside
S(23.3, 25.2, () => {
  const { sh, scene } = townNight({ seed: 14, lamps: false }); const camera = sh.camera; const g = gus('sleep'); scene.add(g.g);
  const couch = bench(scene, 0, 7, 0, 0xef476f); g.g.position.set(0, 0, 7.3);
  const zs = [0, 1, 2].map(i => { const z = textSprite('Z', '#ffffff', 1 + i * .3); scene.add(z); return z; });
  return { ...sh, update(T) {
    resetPose(g); g.legL.rotation.x = -1.4; g.legR.rotation.x = -1.4; g.armL.rotation.z = -.5; g.armR.rotation.z = .5; g.head.rotation.z = .35 + Math.sin(T * 2) * .05; g.hips.rotation.x = -.15; zs.forEach((z, i) => { const u = (T * .7 + i / 3) % 1; z.position.set(1.5 + u * 2, 6.5 + u * 4, 8); z.material.opacity = 1 - u; });
    const sw = T > 24.3; look(camera, sw ? -3 : 4, sw ? 4.5 : 6, sw ? 15 : 19, 0, 3.8, 7, 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 23.53, 'LAZIEST GUY', '#8fb8ff', .13, true), punch: sw ? 24.3 : 23.32 };
  } };
});
// 16 Gus pushes... and pushes...
S(25.2, 27.6, () => {
  const { sh, scene } = townNight({ seed: 41, back: false, trees: false }); const camera = sh.camera; const H = hill(scene, 0, -10, 26, 14, 40);
  const g = gus('tired', { helmet: true }); scene.add(g.g); g.g.rotation.y = Math.PI / 2; const mo = moon(scene, 5); const sweat = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), M(0x7fd0ff, { emissive: 0x3aa0ff, emissiveIntensity: .5 })); scene.add(sweat);
  return { ...sh, update(T) {
    const x = lerp(-18, -15, seg(T, 25.2, 27.6)); const y = H.y(x); mo.g.position.set(x + 5.5, H.y(x + 5.5), -10); mo.roll(x); g.g.position.set(x, y, -10); g.g.rotation.z = H.ang; pushPose(g, T, .6);
    sweat.position.set(x - .5, y + 6.5 - (T * 2) % 1, -9); if (T > 26.8) g.setFace('angry');
    const sw = T > 26.55; look(camera, sw ? x + 3 : x - 6, y + (sw ? 3 : 6), sw ? 2 : 14, x + 2, y + 4, -10, .03, T); sh.focus(x, y, -10);
    return { popups: [...P(T, 25.66, 'PUSH...', '#ffffff', .13, true, .9), ...P(T, 26.81, 'PUSH!!', '#ffd166', .13, true)], punch: sw ? 26.55 : 25.22 };
  } };
});
// 17 the moon rolls right back down
S(27.6, 29.75, () => {
  const { sh, scene } = townNight({ seed: 42, back: false, trees: false }); const camera = sh.camera; const H = hill(scene, 0, -10, 26, 14, 40);
  const g = gus('shock', { helmet: true }); scene.add(g.g); g.g.rotation.y = -Math.PI / 2; const mo = moon(scene, 5);
  return { ...sh, update(T) {
    const u = seg(T, 28.25, 29.75); const mx = lerp(-9.5, -40, easeIn(u)); mo.g.position.set(mx, H.y(mx), -10); mo.roll(mx);
    const gx = -15 - Math.max(0, T - 28.35) * 22; g.g.position.set(gx, H.y(gx), -10); if (T > 28.35) { runPose(g, T * 18, 1.1); g.armL.rotation.z = -2.3; g.armR.rotation.z = 2.3; } else flailPose(g, T, .6);
    look(camera, gx - 10, H.y(gx) + 5, 10, gx + 2, H.y(gx) + 4, -10, T > 29.32 ? .15 : .03, T); sh.focus(gx, 0, -10);
    return { popups: [...P(T, 27.96, 'UH OH...', '#ffffff', .13, true, 1.3), ...P(T, 29.32, 'ROLLING!', '#ff2d55', .13, true)], punch: T > 29.32 ? 29.32 : 27.62, speed: T > 28.4 ? .8 : 0 };
  } };
});
// 18 the moon chases Gus through the whole town
S(29.75, 32.6, () => {
  const { sh, scene } = townNight({ seed: 17 }); const camera = sh.camera; const g = gus('shock', { helmet: true }); scene.add(g.g); g.g.rotation.y = Math.PI / 2; const mo = moon(scene, 6); const dust = dustSystem(scene, 22, 0xe8e0c8);
  const ppl = [0, 1, 2].map(i => { const c = randomChar('shock'); c.g.position.set(10 + i * 18, 0, 6); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const x = (T - 29.75) * 17; g.g.position.set(x, 0, 14); runPose(g, T * 18, 1.1); g.armL.rotation.z = -2.3; g.armR.rotation.z = 2.3;
    const mx = x - 10 + Math.sin(T * 3) * .8; mo.g.position.set(mx, 0, 14); mo.roll(mx); dust(T % 1.2, mx, 14); ppl.forEach((c, i) => flailPose(c, T + i, .8));
    const sw = T > 31.05; look(camera, sw ? x + 16 : x + 6, sw ? 2.5 : 7, sw ? 18 : 30, sw ? x - 4 : x - 2, 5, 14, .12, T); sh.focus(x, 0, 14);
    return { popups: P(T, 30.55, 'CHASE!', '#ff2d55', .13, true), punch: sw ? 31.05 : 29.77, speed: 1 };
  } };
});
// 19 he jumps over a fence
S(32.6, 33.85, () => {
  const { sh, scene } = townNight({ seed: 18 }); const camera = sh.camera; const f2 = fence(scene, 0, 14, 7); f2.rotation.y = Math.PI / 2;
  const g = gus('determined', { helmet: true }); scene.add(g.g); g.g.rotation.y = Math.PI / 2; const mo = moon(scene, 6);
  return { ...sh, update(T) {
    const x = lerp(-8, 8, seg(T, 32.6, 33.85)); const u = seg(T, 32.85, 33.5); g.g.position.set(x, Math.sin(u * Math.PI) * 4.5, 14); runPose(g, T * 16, u > 0 && u < 1 ? .2 : 1); if (u > 0 && u < 1) { g.legL.rotation.x = -1.2; g.legR.rotation.x = .8; g.armL.rotation.z = -2.6; g.armR.rotation.z = 2.6; }
    const mx = x - 13; mo.g.position.set(mx, 0, 14); mo.roll(mx);
    look(camera, 2, 6, 34, x, 6.5, 14, 0, T); sh.focus(x, 0, 14);
    return { popups: P(T, 32.77, 'JUMP!', '#ffd166', .13, true), punch: 32.62 };
  } };
});
// 20 he slides under a bus
S(33.85, 35.25, () => {
  const { sh, scene } = townNight({ seed: 19 }); const camera = sh.camera; const bus = vehicle(scene, 0xffd166, 14, true); bus.position.set(0, .45, 14); bus.rotation.y = Math.PI / 2;
  const g = gus('determined', { helmet: true }); scene.add(g.g); g.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const x = lerp(-12, 12, seg(T, 33.85, 35.25)); const sl = Math.abs(x) < 5; g.g.position.set(x, sl ? .6 : 0, 14);
    if (sl) { resetPose(g); g.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0))); g.armL.rotation.z = -2.8; g.armR.rotation.z = 2.8; } else { g.g.rotation.set(0, Math.PI / 2, 0); runPose(g, T * 16, 1); }
    look(camera, 18, 1.3, 17, x, 1, 14, .04, T); sh.focus(x, 0, 14);
    return { popups: P(T, 33.87, 'SLIDE!', '#ffffff', .13, true), punch: 33.87, speed: .6 };
  } };
});
// 21a the moon flattens the ice cream truck
S(35.25, 36.85, () => {
  const { sh, scene } = townNight({ seed: 20 }); const camera = sh.camera; const tr = iceTruck(scene); tr.position.set(0, 0, 14); const mo = moon(scene, 6); const sc = scoops(scene, 16);
  return { ...sh, update(T) {
    const x = lerp(-18, 10, seg(T, 35.25, 36.85)); mo.g.position.set(x, 0, 14); mo.roll(x); const hit = T > 35.74; tr.scale.set(hit ? 1.3 : 1, hit ? .15 : 1, hit ? 1.25 : 1);
    sc(T - 35.74, { x: 0, y: 3, z: 14 });
    look(camera, -3, 6, 30, 0, 4, 14, shake(T, 35.74, .6), T); sh.focus(0, 0, 14);
    return { popups: P(T, 35.74, 'SPLAT!', '#ff8fab', .13, true), punch: 35.74, flash: T > 35.74 ? .4 * Math.exp(-(T - 35.74) * 6) : 0, flashColor: '255,180,210' };
  } };
});
// 21b ice cream everywhere – flat truck close-up, Gus crying
S(36.85, 38.65, () => {
  const { sh, scene } = townNight({ seed: 21 }); const camera = sh.camera; const tr = iceTruck(scene); tr.position.set(0, 0, 12); tr.scale.set(1.3, .15, 1.25);
  const g = gus('shock', { helmet: true }); scene.add(g.g); g.g.position.set(-7, 0, 9); g.g.rotation.y = .5; const sc = scoops(scene, 16);
  const blobs = [0, 1, 2, 3, 4, 5].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.9, 10, 8), M([0xff8fab, 0xfff0f5, 0x8ecae6][i % 3])); m.scale.y = .35; m.position.set(-5 + i * 2.2, .3, 15 + (i % 2) * 2); scene.add(m); return m; });
  return { ...sh, update(T) {
    resetPose(g); g.armL.rotation.z = -2.5 + Math.sin(T * 14) * .2; g.armR.rotation.z = 2.5 - Math.sin(T * 14) * .2; sc(T - 36.85 + .3, { x: 0, y: 2, z: 12 });
    const k = ease(seg(T, 36.85, 38.65)); look(camera, lerp(8, 5, k), 6, lerp(32, 28, k), -1, 3, 12, 0, T); sh.focus(0, 0, 12);
    return { popups: P(T, 37.62, 'TRUCK!!', '#ff8fab', .13, true), punch: 37.62 };
  } };
});
// 22 CTA follow – Gus runs at the viewer, moon right behind
S(38.65, 41.45, () => {
  const { sh, scene } = townNight({ seed: 22, back: false, front: false, trees: false, lamps: false }); for (let i = 0; i < 6; i++) { building(scene, -17, -60 + i * 13, 10, 12 + (i * 5) % 9, 11, COLS[i % 8]); building(scene, 17, -60 + i * 13, 10, 12 + (i * 3) % 9, 11, COLS[(i + 3) % 8]); } const camera = sh.camera; const g = gus('shock', { helmet: true }); scene.add(g.g); const mo = moon(scene, 6); const dust = dustSystem(scene, 22, 0xe8e0c8);
  return { ...sh, update(T) {
    const z = -10 + (T - 38.65) * 8; g.g.position.set(0, 0, z); runPose(g, T * 18, 1); g.armR.rotation.x = -1.6; g.armR.rotation.z = .2;
    mo.g.position.set(0, 0, z - 11); mo.m.rotation.x = z / 6; dust(T % 1.2, 0, z - 11);
    const sw = T > 40.0; look(camera, sw ? 4 : 0, sw ? 3 : 5, z + (sw ? 13 : 17), 0, 5, z - 3, .08, T); sh.focus(0, 0, z);
    return { cta: { kind: 'follow', t0: 38.72, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' }, popups: P(T, 39.45, 'PART 2!', '#ff2d55', .13, true), punch: sw ? 40.0 : 38.67, speed: .5 };
  } };
});
// 23 Gus jumps on top of the moon
S(41.45, 43.05, () => {
  const { sh, scene } = townNight({ seed: 23 }); const camera = sh.camera; const g = gus('determined', { helmet: true }); scene.add(g.g); g.g.rotation.y = -Math.PI / 2; const mo = moon(scene, 6);
  return { ...sh, update(T) {
    const mx = lerp(-10, -4, seg(T, 41.45, 43.05)); mo.g.position.set(mx, 0, 14); mo.roll(mx);
    const u = seg(T, 41.8, 42.4); const gx = lerp(4, mx, u); g.g.position.set(gx, u >= 1 ? 12 : Math.sin(u * Math.PI) * 9 + u * 12 * (1 - Math.sin(u * Math.PI)), 14);
    if (u < 1) { resetPose(g); g.legL.rotation.x = -1; g.legR.rotation.x = .9; g.armL.rotation.z = -2.6; g.armR.rotation.z = 2.6; } else { runPose(g, T * 14, .8); }
    look(camera, 3, 10, 36, lerp(0, mx, seg(T, 41.6, 42.6)), 10.5, 14, 0, T); sh.focus(0, 0, 14);
    return { popups: P(T, 42.13, 'ON TOP!', '#ffd166', .13, true), punch: 42.13 };
  } };
});
// 24 runs on it like a circus ball
S(43.05, 45.0, () => {
  const { sh, scene } = townNight({ seed: 24 }); const camera = sh.camera; const g = gus('grin', { helmet: true }); scene.add(g.g); g.g.rotation.y = -Math.PI / 2; const mo = moon(scene, 6);
  const stars2 = textSprite('★', '#ffd166', 1.6); scene.add(stars2);
  return { ...sh, update(T) {
    const mx = (T - 43.05) * 10; mo.g.position.set(mx, 0, 14); mo.roll(mx); g.g.position.set(mx, 12, 14); runPose(g, T * 16, 1); g.g.rotation.y = Math.PI / 2;
    stars2.position.set(mx + 2, 17 + Math.sin(T * 5), 14); stars2.material.rotation = T * 3; stars2.visible = T > 44.09;
    const sw = T > 44.1; look(camera, mx + (sw ? 10 : 4), sw ? 11 : 14, sw ? 32 : 36, mx, 11.5, 14, .03, T); sh.focus(mx, 0, 14);
    return { popups: P(T, 44.09, 'CIRCUS BALL!', '#ffffff', .13, true), punch: sw ? 44.1 : 43.07 };
  } };
});
// 25 all the way up the ramp
S(45.0, 46.35, () => {
  const { sh, scene } = townNight({ seed: 43, back: false, trees: false }); const camera = sh.camera; const H = hill(scene, 0, -10, 26, 14, 40);
  const g = gus('grin', { helmet: true }); scene.add(g.g); g.g.rotation.y = Math.PI / 2; const mo = moon(scene, 5);
  return { ...sh, update(T) {
    const mx = lerp(-10, 22, seg(T, 45.0, 46.35)); const y = H.y(mx); mo.g.position.set(mx, y, -10); mo.roll(mx); g.g.position.set(mx, y + 10, -10); runPose(g, T * 18, 1);
    look(camera, mx - 6, y + 8, 22, mx + 3, y + 8, -10, .04, T); sh.focus(mx, y, -10);
    return { popups: P(T, 45.53, 'UP THE RAMP!', '#ffd166', .13, true), punch: 45.02, speed: .8 };
  } };
});
// 26 launches it into the sky!
S(46.35, 48.15, () => {
  const { sh, scene } = townNight({ seed: 44, back: false, trees: false }); const camera = sh.camera; const H = hill(scene, 0, -10, 26, 14, 40);
  const g = gus('grin', { helmet: true }); scene.add(g.g); g.g.rotation.y = Math.PI / 2; const mo = moon(scene, 5); const conf = confettiSystem(scene, 80, new THREE.Vector3(26, 18, -10));
  return { ...sh, update(T) {
    const u = seg(T, 46.35, 48.15); mo.g.position.set(26 + u * 30, 14 + easeOut(u) * 50, -14 - u * 20); mo.m.rotation.z = -T * 4;
    const gu = seg(T, 46.5, 47.2); g.g.position.set(26, 14 + Math.sin(gu * Math.PI) * 4, -8); if (gu > 0 && gu < 1) cheerPose(g, T); else cheerPose(g, T);
    conf(T - 46.38);
    look(camera, 14, 15, 16, lerp(26, 40, u), lerp(19, 45, u), -14, shake(T, 46.38, .4), T); sh.focus(26, 14, -10);
    return { popups: P(T, 46.38, 'LAUNCH!', '#ff2d55', .13, true), punch: 46.38, flash: T > 46.38 ? .45 * Math.exp(-(T - 46.38) * 5) : 0, speed: 1 };
  } };
});
// 27 (whisper) Gus sees a fishing line...
S(48.15, 50.3, () => {
  const { sh, scene } = townNight({ seed: 45, back: false, trees: false, hemi: 1.2 }); const camera = sh.camera; const H = hill(scene, 0, -10, 26, 14, 40, false);
  const g = gus('shock', { helmet: true }); scene.add(g.g); g.g.position.set(24, 14, -8); g.g.rotation.y = .4; const ln = line(scene, 0xffffff, .07);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(.5, .12, 6, 14, Math.PI * 1.4), M(0xcccccc, { metalness: .6 })); scene.add(hook);
  return { ...sh, update(T) {
    idlePose(g, T, .2); g.head.rotation.x = -.4; g.head.rotation.y = .3;
    const a = new THREE.Vector3(21, 17 + Math.sin(T * 2) * .3, -6), b = new THREE.Vector3(-30, 90, -60); ln.set(a, b); hook.position.copy(a); hook.position.y -= .5;
    const k = easeIn(seg(T, 48.15, 50.3)); look(camera, lerp(34, 28, k), lerp(17, 18, k), lerp(8, 2, k), lerp(23, 21.5, k), lerp(18, 18.5, k), -7, 0, T); sh.focus(24, 14, -8);
    return { popups: P(T, 49.32, 'A FISHING LINE?', '#ffffff', .13, false), vignette: .6 };
  } };
});
// 28 tilt up the line to the clock tower
S(50.3, 52.2, () => {
  const { sh, scene } = townNight({ seed: 28, back: false, front: false, hemi: 1.2 }); const camera = sh.camera; const ct = clockTower(scene, 0, -8, 30);
  const fig = makeChar({ skin: 0x111111, shirt: 0x111111, pants: 0x111111, hair: 'tophat', face: 'neutral' }); scene.add(fig.g); fig.g.position.copy(ct.top); fig.g.position.y -= 1;
  const r = rod(fig.g); r.g.position.set(1.5, 3, .5); r.g.rotation.z = -.7; const ln = line(scene, 0xffffff, .07);
  return { ...sh, update(T) {
    idlePose(fig, T, .2); fig.armR.rotation.x = -1.2; const tip = r.tip(); ln.set(tip, new THREE.Vector3(30, -5, 20));
    const k = ease(seg(T, 50.3, 52.2)); look(camera, 14, lerp(8, 26, k), 34, lerp(14, 2, k), lerp(6, 30, k), -4, 0, T); sh.focus(0, 20, -6);
    return { popups: P(T, 51.15, 'THE CLOCK TOWER...', '#ffffff', .13, false), vignette: .6 };
  } };
});
// 29 reveal – IT'S THE MAYOR!
S(52.2, 53.35, () => {
  const { sh, scene } = townNight({ seed: 29, back: false, front: false }); const camera = sh.camera; const ct = clockTower(scene, 0, -8, 30);
  const m = mayor('grin'); scene.add(m.g); m.g.position.copy(ct.top); m.g.position.y -= 1; const r = rod(m.g); r.g.position.set(1.5, 3, .5); r.g.rotation.z = -.7;
  const spot = new THREE.SpotLight(0xffffff, 400, 60, .35, .4); spot.position.set(0, 50, 10); spot.target = m.g; scene.add(spot);
  return { ...sh, update(T) {
    idlePose(m, T, .3); m.armR.rotation.x = -1.2; m.armL.rotation.z = -.6 + Math.sin(T * 12) * .2;
    const p = easeOut(seg(T, 52.2, 52.55)); look(camera, 0, 34, lerp(20, 11, p), 0, 34.5, -6, shake(T, 52.43, .3), T); sh.focus(0, 30, -5);
    return { popups: P(T, 52.43, "IT'S THE MAYOR!", '#ff2d55', .13, true), punch: 52.43, flash: T > 52.43 ? .5 * Math.exp(-(T - 52.43) * 6) : 0 };
  } };
});
// 30 the mayor reels the moon down every night
S(53.35, 55.1, () => {
  const { sh, scene } = townNight({ seed: 30, back: false, front: false }); const camera = sh.camera; const ct = clockTower(scene, 0, -8, 30);
  const m = mayor('grin'); scene.add(m.g); m.g.position.copy(ct.top); m.g.position.y -= 1; const r = rod(m.g); r.g.position.set(1.5, 3, .5); r.g.rotation.z = -.5; const ln = line(scene, 0xffffff, .07);
  const mo = moon(scene, 5);
  return { ...sh, update(T) {
    idlePose(m, T, .3); m.armR.rotation.x = -1.2; m.armL.rotation.x = -1 + Math.sin(T * 14) * .4; r.g.rotation.z = -.5 - Math.sin(T * 3) * .15;
    const u = seg(T, 53.35, 55.1); mo.g.position.set(16, lerp(44, 22, u), -4); mo.m.rotation.y = T; const tip = r.tip(); ln.set(tip, new THREE.Vector3(16, mo.g.position.y + 10, -4));
    look(camera, -6, 33, 40, 7, 34, -4, 0, T); sh.focus(4, 30, -6);
    return { popups: P(T, 53.62, 'HE FISHES IT!', '#ffd166', .13, true), punch: 53.37 };
  } };
});
// 31 ...to sell more helmets
S(55.1, 56.75, () => {
  const { sh, scene } = townNight({ seed: 31, back: false }); const camera = sh.camera; helmetShop(scene);
  const m = mayor('grin'); scene.add(m.g); m.g.position.set(0, 0, 7); const mn = money(scene, 30);
  return { ...sh, update(T) {
    cheerPose(m, T); mn(T);
    const k = ease(seg(T, 55.1, 56.75)); look(camera, lerp(-6, 4, k), 6, 22, 0, 6, 3, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 55.83, 'HELMETS $$$', '#06d6a0', .13, true), punch: 55.12 };
  } };
});
// 32 Gus hooks the mayor to the moon
S(56.75, 58.45, () => {
  const { sh, scene } = townNight({ seed: 32, lamps: false }); const camera = sh.camera; const mo = moon(scene, 5); mo.g.position.set(-6, 0, 6);
  const m = mayor('shock'); scene.add(m.g); m.g.position.set(1, 0, 9); m.g.rotation.y = -.5; const g = gus('determined', { helmet: true }); scene.add(g.g); g.g.position.set(5, 0, 10); g.g.rotation.y = -1.2;
  const ln = line(scene, 0xffffff, .07); const hook = new THREE.Mesh(new THREE.TorusGeometry(.5, .12, 6, 14, Math.PI * 1.4), M(0xcccccc, { metalness: .6 })); scene.add(hook);
  return { ...sh, update(T) {
    flailPose(m, T, .5); idlePose(g, T, .2); g.armR.rotation.x = -1.4; g.armR.rotation.y = -.5;
    const k = ease(seg(T, 56.9, 57.4)); const a = new THREE.Vector3(-6, 10.2, 6); const b = new THREE.Vector3(lerp(4, 1.4, k), 3.2, lerp(10, 9.5, k)); ln.set(a, b); hook.position.copy(b);
    look(camera, 4, 6, 26, 0, 5, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 57.32, 'HOOKED!', '#ffd166', .13, true), punch: 57.32 };
  } };
});
// 33 and up he goes!
S(58.45, 59.85, () => {
  const { sh, scene } = townNight({ seed: 33, lamps: false }); const camera = sh.camera; const mo = moon(scene, 5); const m = mayor('shock'); scene.add(m.g); const ln = line(scene, 0xffffff, .07);
  const g = gus('grin', { helmet: true }); scene.add(g.g); g.g.position.set(4, 0, 12);
  return { ...sh, update(T) {
    const u = easeIn(seg(T, 58.6, 59.85)); mo.g.position.set(-6, u * 40, 6); m.g.position.set(-6, Math.max(0, u * 40 - 5), 12.5); flailPose(m, T, 1); cheerPose(g, T);
    ln.set(new THREE.Vector3(-6, mo.g.position.y + 5, 10.8), new THREE.Vector3(-6, m.g.position.y + 4, 12.5));
    look(camera, 2, 5, 36, -2, lerp(6, 16, u), 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 58.81, 'UP HE GOES!', '#ffffff', .13, true), punch: 58.81, speed: .7 };
  } };
});
// 34 end card – mayor dangling from the moon in the sky, Gus waving below
S(59.85, 66.0, () => {
  const { sh, scene } = townNight({ seed: 34 }); const camera = sh.camera; const mo = moon(scene, 6); const m = mayor('shock'); scene.add(m.g); const ln = line(scene, 0xffffff, .07);
  const g = gus('grin', { helmet: true }); scene.add(g.g); g.g.position.set(0, 0, 12); const ppl = [0, 1, 2, 3].map(i => { const c = randomChar('grin'); helmet(c, [0xffd166, 0xff8fab, 0x8ecae6, 0x06d6a0][i]); c.g.position.set(-9 + i * 6, 0, 6 + (i % 2)); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    mo.g.position.set(-2, 18 + Math.sin(T) * .5, 4); mo.m.rotation.y = T * .3; const sw = Math.sin(T * 2) * 1.2; m.g.position.set(-2 + sw, 9.5, 4); m.g.rotation.z = -sw * .1; flailPose(m, T, .5);
    ln.set(new THREE.Vector3(-2, 18.4, 4), new THREE.Vector3(-2 + sw, 15, 4));
    cheerPose(g, T); ppl.forEach((c, i) => cheerPose(c, T + i * .3));
    const u = ease(seg(T, 59.85, 66)); look(camera, lerp(2, 4, u), lerp(6, 7, u), lerp(36, 38, u), 0, lerp(14, 15, u), 0, 0, T); sh.focus(0, 0, 6);
    return { endcard: T - 59.85, popups: P(T, 59.91, 'PUSH OR RUN?', '#ffd166', .3, false, 3.2), punch: 59.87 };
  } };
});
