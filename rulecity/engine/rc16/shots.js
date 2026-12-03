// RC16 – In a town where your phone battery is your life (0% = you freeze). Timed to rc16/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room } from '../kit.js';

export const TOTAL = 70.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.25;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const ZOE = { skin: SKINS.light, shirt: 0xffb703, pants: 0x2a9d8f, hair: 'bun', hairColor: 0x7b2cbf, shoes: 0xffffff, face: 'grin' };
const MAYOR = { skin: SKINS.light, shirt: 0x2b2b2b, sleeve: 0x2b2b2b, pants: 0x1b1b1b, vest: 0xd4a017, tie: 0xd6332f, hair: 'tophat', mustache: true, face: 'grin' };
const KID = { skin: SKINS.brown, shirt: 0x118ab2, pants: 0x3d405b, hair: 'cap', capColor: 0xe63946, face: 'determined' };
const LADY = { skin: SKINS.tan, shirt: 0x06d6a0, pants: 0x073b4c, hair: 'bun', hairColor: 0xc0392b, face: 'shock' };
const BCOLS = [0xffc8a2, 0x9ad1ff, 0xf7a8c4, 0xbfe59a, 0xffe29a, 0xd2bfff, 0x8fe0d0];
const ICE = new THREE.Color(0xbfe8ff);

// ---------- helpers ----------
function drawBat(g, p, blink) {
  const w = 200, h = 90; g.clearRect(0, 0, w, h);
  const col = p > 50 ? '#3ee86b' : p > 20 ? '#ffd23a' : '#ff3b3b';
  const rr = (x, y, ww, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + hh, r); g.arcTo(x + ww, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
  g.fillStyle = 'rgba(20,20,30,.85)'; rr(6, 8, w - 26, h - 16, 16); g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; rr(6, 8, w - 26, h - 16, 16); g.stroke();
  g.fillStyle = '#fff'; rr(w - 20, h / 2 - 12, 13, 24, 4); g.fill();
  if (!blink) { g.fillStyle = col; rr(15, 17, Math.max((w - 44) * clamp(p / 100), p > 0 ? 9 : 0), h - 34, 9); g.fill(); }
  const txt = (p > 0 && p < 1 ? p.toFixed(1) : Math.round(p)) + '%';
  g.font = `700 44px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#111'; g.strokeText(txt, w / 2 - 6, h / 2 + 2); g.fillStyle = '#fff'; g.fillText(txt, w / 2 - 6, h / 2 + 2);
}
function battery(parent, y = 7.0, s = 1) {
  const c = document.createElement('canvas'); c.width = 200; c.height = 90; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false })); spr.scale.set(2.6 * s, 1.17 * s, 1); spr.position.y = y; spr.renderOrder = 10; parent.add(spr);
  let last = ''; return { spr, set(p, blink = false) { spr.visible = true; const k = p + '|' + blink; if (k === last) return; last = k; drawBat(g, p, blink); tex.needsUpdate = true; } };
}
const blinkAt = T => (T * 4 % 1) < .25;
function freezable(c) {
  const ms = []; c.g.traverse(m => { if (m.isMesh && m !== c.faceMesh) { m.material = m.material.clone(); m.userData.base = m.material.color.clone(); ms.push(m); } });
  const ice = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xd6f2ff, transparent: true, opacity: .33, roughness: .1, metalness: .1, emissive: 0x6fc3ff, emissiveIntensity: .2, depthWrite: false }));
  ice.visible = false; c.g.add(ice);
  return (f, shell = f) => { ms.forEach(m => m.material.color.copy(m.userData.base).lerp(ICE, f * .65)); ice.visible = shell > .02; const h = 7.0 * shell; ice.scale.set(4.6, Math.max(h, .01), 2.8); ice.position.y = h / 2; };
}
function phoneProp(c, glow = false) {
  const g = new THREE.Group(); g.position.set(0, -1.95, .35); c.armR.add(g);
  box(g, .7, 1.2, .14, 0x1a1a1a, 0, 0, 0, .06);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.6, 1.05), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x7fd4ff, emissiveIntensity: glow ? .8 : .05 }));
  scr.position.set(0, 0, -.08); scr.rotation.y = Math.PI; g.add(scr); g.rotation.x = -1.3; g.userData.scr = scr; return g;
}
function cableBetween(scene) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1, 8), M(0xf5f5f5)); m.castShadow = true; scene.add(m);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  return (A, B, on = true) => { m.visible = on; if (!on) return; a.copy(A); b.copy(B); const d = b.clone().sub(a); m.scale.set(1, d.length(), 1); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up, d.normalize()); };
}
const handPos = (c, v = new THREE.Vector3()) => { c.g.updateMatrixWorld(true); return c.armR.localToWorld(v.set(0, -1.9, 0)); };

// ---- poses ----
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5 + Math.sin(T * 9) * .08; c.armR.rotation.z = .15; c.head.rotation.y = 0; }
function wavePose(c, T) { idlePose(c, T, .3); c.armR.rotation.z = 2.6 + Math.sin(T * 10) * .35; }
function sitPose(c) { resetPose(c); c.legL.rotation.x = -1.57; c.legR.rotation.x = -1.57; c.hips.position.y = 2.05; }
function phonePose(c, T) { c.armR.rotation.x = -1.15; c.armR.rotation.z = .35; c.armL.rotation.x = -1.1; c.armL.rotation.z = -.35; c.head.rotation.x = .25 + Math.sin(T * 2) * .02; }
function slidePose(c) { resetPose(c); c.hips.rotation.x = -1.35; c.hips.position.y = .9; c.legL.rotation.x = -.2; c.legR.rotation.x = -.05; c.armL.rotation.x = -2.8; c.armR.rotation.x = -2.8; c.head.rotation.x = .8; }
function jumpPose(c) { resetPose(c); c.legL.rotation.x = -1.1; c.legR.rotation.x = -.3; c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; c.hips.rotation.x = .15; }
function lungePose(c) { resetPose(c); c.hips.rotation.x = .85; c.armR.rotation.x = -2.6; c.armL.rotation.x = -2.3; c.legL.rotation.x = 1.0; c.legR.rotation.x = -.9; c.hips.position.y = 1.7; }
function reachPose(c, T, k = .5) { resetPose(c); const s = Math.sin(T * 2.4); c.hips.rotation.x = .3; c.armR.rotation.x = -1.7 + s * .06; c.armL.rotation.x = -.4; c.legL.rotation.x = s * .35 * k; c.legR.rotation.x = -s * .35 * k; c.head.rotation.x = -.15; }
function staggerPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 6); c.legL.rotation.x = s * .45 * k; c.legR.rotation.x = -s * .45 * k; c.hips.rotation.z = Math.sin(T * 3) * .1; c.armL.rotation.z = -.55; c.armR.rotation.z = .55; c.armL.rotation.x = -.3; c.armR.rotation.x = -.3; c.hips.position.y = 2 + Math.abs(Math.cos(T * 6)) * .1 * k; }
function plugPose(c) { resetPose(c); c.armR.rotation.x = -1.45; c.hips.rotation.x = .12; }
function laughPose(c, T) { resetPose(c); c.hips.rotation.x = -.15 + Math.sin(T * 20) * .04; c.armL.rotation.x = -.6; c.armR.rotation.x = -.6; c.armL.rotation.z = .5; c.armR.rotation.z = -.5; c.head.rotation.x = -.25 + Math.sin(T * 20) * .06; c.hips.position.y = 2 + Math.abs(Math.sin(T * 10)) * .15; }
function holdPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.2; c.armR.rotation.z = .25; }
function carryWalk(c, T, k = .7) { runPose(c, T * 7, .45 * k / .7); c.hips.rotation.x = .05; c.head.rotation.x = 0; }

// ---------- environments ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xbfe6ff, fog: o.fog ?? [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.ground ?? 0xe0d6c2, 1200); patch(scene, 0, 12, 1200, 9, 0x5f6673, .02);
  for (let i = -40; i < 40; i++) patch(scene, i * 6, 12, 2.6, .35, 0xf2f2f2, .03);
  const cols = o.cols ?? BCOLS;
  for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -10, 11.5, 12 + (i * 5) % 10, 10, cols[(i + (o.seed ?? 0)) % cols.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 46, 13, 12 + (i * 3) % 8, 10, cols[(i + 2) % cols.length]);
  [-30, -6, 18, 42].forEach(x => tree(scene, x, -1.5, 0x6fcf4a, .9));
  [-42, -18, 6, 30].forEach(x => lamp(scene, x, -1));
  return { sh, scene };
}
function crowd(scene, n, seed, o = {}) {
  const r = rng(seed); const list = [];
  for (let i = 0; i < n; i++) {
    const c = randomChar(o.face ?? pick(['happy', 'calm', 'grin']), { glasses: false }); const dir = r() < .5 ? 1 : -1;
    c.g.position.set((o.x0 ?? -30) + r() * (o.xr ?? 60), 0, (o.zs ?? [2, 5, 17, 20])[i % (o.zs ?? [1, 1, 1, 1]).length] + (r() - .5) * 1.2);
    c.g.rotation.y = dir * Math.PI / 2; c.x0 = c.g.position.x; c.dir = dir; c.sp = 2.2 + r() * 1.2; c.ph = r() * 9;
    if (o.battery !== false) { c.bat = battery(c.g); c.bat.set(Math.round(25 + r() * 75)); }
    scene.add(c.g); list.push(c);
  }
  return list;
}
function walkAll(list, T) { list.forEach(c => { c.g.position.x = c.x0 + c.dir * c.sp * T; runPose(c, T * 7 + c.ph, .45); c.hips.rotation.x = .05; }); }
function booth(parent) {
  const g = new THREE.Group(); parent.add(g); const red = 0xd62828;
  box(g, 4.2, .4, 4.2, red, 0, .2, 0, .05); box(g, 4.4, .6, 4.4, red, 0, 8.4, 0, .08); box(g, 3.6, .6, 3.6, red, 0, 8.9, 0, .1);
  for (const [x, z] of [[-1.95, -1.95], [1.95, -1.95], [-1.95, 1.95], [1.95, 1.95]]) box(g, .4, 8, .4, red, x, 4.2, z, .05);
  box(g, 3.8, 7.8, .25, red, 0, 4.2, -1.95, .05);
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: .22, roughness: .1, depthWrite: false });
  [-1.95, 1.95].forEach(x => { const p = new THREE.Mesh(new THREE.BoxGeometry(.1, 7.6, 3.5), glass); p.position.set(x, 4.2, 0); g.add(p); });
  const s = sign('PHONE', 3.2, .7, '#111111', '#ffffff'); s.position.set(0, 8.4, 2.3); g.add(s);
  return g;
}
function socket(parent, x, y, z, glow = true) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, .12), new THREE.MeshStandardMaterial({ color: 0xfff1b0, emissive: 0xffc83a, emissiveIntensity: glow ? 1.2 : 0 })); g.add(plate);
  box(g, .18, .38, .1, 0x333333, -.2, .1, .08, .03); box(g, .18, .38, .1, 0x333333, .2, .1, .08, .03);
  g.userData.plate = plate; return g;
}
function signTexture() {
  return canvasTex(512, 400, (g) => {
    const gr = g.createLinearGradient(0, 0, 512, 400); gr.addColorStop(0, '#ffe066'); gr.addColorStop(1, '#d4a017'); g.fillStyle = gr; g.fillRect(0, 0, 512, 400);
    g.lineWidth = 16; g.strokeStyle = '#7a5a00'; g.strokeRect(10, 10, 492, 380);
    g.fillStyle = '#1a1a1a'; g.fillRect(216, 40, 80, 70); g.fillRect(186, 104, 140, 16);
    g.fillStyle = '#2b1a00'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 70px ${FONT}`; g.fillText('PROPERTY', 256, 180); g.font = `700 54px ${FONT}`; g.fillText('OF THE', 256, 245); g.font = `700 84px ${FONT}`; g.fillText('MAYOR', 256, 322);
  });
}
function stall(parent, x, z, col, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, 5.4, 2.2, 2.6, 0xa0522d, 0, 1.1, 0, .1);
  const stripes = canvasTex(128, 32, c => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#' + col.toString(16).padStart(6, '0'); c.fillRect(i * 16, 0, 16, 32); } });
  const aw = new THREE.Mesh(new THREE.BoxGeometry(6, .25, 3.4), new THREE.MeshStandardMaterial({ map: stripes })); aw.position.set(0, 5.4, .3); aw.rotation.x = .15; aw.castShadow = true; g.add(aw);
  [-2.6, 2.6].forEach(a => box(g, .2, 5.4, .2, 0x666666, a, 2.7, 1.3, .04));
  const fr = [0xff3b3b, 0xffa500, 0xffe135, 0x7cfc00, 0x8a2be2];
  for (let i = 0; i < 10; i++) box(g, .6, .6, .6, fr[(i * 3) % 5], -2 + (i % 5), 2.5 + Math.floor(i / 5) * .4, -.4 + Math.floor(i / 5) * .8, .15);
  return g;
}
function market(o = {}) {
  const sh = makeShell({ sky: 0xffd9a0, fog: [80, 300], shadowSize: 45, sun: 2.6 }); const { scene } = sh;
  ground(scene, 0xe9c46a, 1200);
  const cols = [0xe63946, 0x2a9d8f, 0x8338ec, 0xff006e, 0x3a86ff, 0xfb5607];
  for (let i = 0; i < 22; i++) { stall(scene, -40 + i * 8, -2, cols[i % 6]); if (o.front) stall(scene, -36 + i * 8, 15, cols[(i + 3) % 6], Math.PI); }
  for (let i = 0; i < 16; i++) building(scene, -90 + i * 12.5, -14, 11.5, 12 + (i * 5) % 10, 10, BCOLS[(i + 3) % 7]);
  return { sh, scene };
}
function office() {
  const sh = makeShell({ sky: 0x1b0f2e, fog: null, sun: 1.8, hemi: 1.1, shadowSize: 25 }); const { scene } = sh;
  sh.sun.color.set(0xffd9a0);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), M(0x6b2f17)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), M(0x3d1f5c)); wall.position.set(0, 15, -10); wall.receiveShadow = true; scene.add(wall);
  const city = canvasTex(512, 256, g => { g.fillStyle = '#0b0b2b'; g.fillRect(0, 0, 512, 256); const r = rng(5); for (let i = 0; i < 26; i++) { const x = i * 20, h = 60 + r() * 150; g.fillStyle = '#1e1b4b'; g.fillRect(x, 256 - h, 18, h); for (let k = 0; k < 20; k++) if (r() < .5) { g.fillStyle = '#ffd36b'; g.fillRect(x + 3 + (k % 2) * 8, 256 - h + 8 + Math.floor(k / 2) * 12, 5, 6); } } });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), new THREE.MeshBasicMaterial({ map: city })); win.position.set(-3, 11, -9.9); scene.add(win);
  box(scene, 18.6, .5, .5, 0xd4a017, -3, 6.4, -9.7, .05); box(scene, 18.6, .5, .5, 0xd4a017, -3, 15.6, -9.7, .05);
  box(scene, 8, 2.6, 3.4, 0x7f4f24, 0, 1.3, 3, .1); box(scene, 8.4, .3, 3.8, 0xd4a017, 0, 2.7, 3, .05);
  const r = rng(9);
  for (let i = 0; i < 90; i++) { const a = r() * Math.PI, rad = 3 + r() * 5; const b = box(scene, 1.0, .7, .7, r() < .8 ? 0xf5f5f5 : 0xffd23a, Math.cos(a) * rad * 1.6, Math.max(.4, .4 + r() * (8 - rad)), -6.5 - r() * 2, .12); b.rotation.set(r(), r(), r()); }
  for (let i = 0; i < 22; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .15, 16), M(0xffd23a, { metalness: .6, roughness: .3 })); c.position.set((r() - .5) * 6.5, 2.95 + (i % 3) * .15, 3 + (r() - .5) * 2.4); c.castShadow = true; scene.add(c); }
  sh.focus(0, 0, 0);
  return { sh, scene };
}

// ======================= SHOTS =======================
// 1. HOOK: frozen Zoe (flash-forward)
S(0, 1.44, () => {
  const { sh, scene } = town({ seed: 1 }); const camera = sh.camera;
  const z = makeChar({ ...ZOE, face: 'shock' }); z.g.position.set(0, 0, 11); z.g.rotation.y = .45; scene.add(z.g); runPose(z, .5); freezable(z)(1, 1); battery(z.g).set(0);
  const a = randomChar('shock', { glasses: false }); a.g.position.set(-7, 0, 7); a.g.rotation.y = .6; scene.add(a.g);
  const b = randomChar('shock', { glasses: false }); b.g.position.set(7.5, 0, 7.5); b.g.rotation.y = -.6; scene.add(b.g);
  return { ...sh, update(T) {
    idlePose(a, T); pointPose(b, T);
    const k = easeOut(seg(T, 0, 1.44)); look(camera, lerp(5, 1.5, k), lerp(5.5, 4.6, k), lerp(32, 23, k), 0, 3.6, 11); sh.focus(0, 0, 11);
    return { popups: P(T, .05, 'FROZEN SOLID!', '#8fe9ff', .13, true), punch: 0, vignette: .25 };
  } };
});
// 2. orbit, car honks
S(1.44, 3.427, () => {
  const { sh, scene } = town({ seed: 1 }); const camera = sh.camera;
  const z = makeChar({ ...ZOE, face: 'shock' }); z.g.position.set(0, 0, 11); z.g.rotation.y = .45; scene.add(z.g); runPose(z, .5); freezable(z)(1, 1); battery(z.g).set(0);
  const car = vehicle(scene, 0xef476f, 9); car.position.set(-40, 0, 14.5);
  const ppl = crowd(scene, 4, 5, { zs: [3, 4, 20], x0: -20, xr: 40 });
  return { ...sh, update(T) {
    const t = T - 1.44; car.position.x = Math.min(-40 + t * 30, -9); walkAll(ppl, t);
    const a = lerp(1.0, -.3, ease(seg(T, 1.44, 3.427))); look(camera, Math.sin(a) * 19, 6, 11 + Math.cos(a) * 19, 0, 3.4, 11); sh.focus(0, 0, 11);
    return { popups: P(T, 1.5, '0% BATTERY', '#ff4d4d', .13, true), vignette: .2 };
  } };
});
// 3. wide: everyone has a battery
S(3.427, 5.84, () => {
  const { sh, scene } = town({ seed: 3, front: false }); const camera = sh.camera;
  const ppl = crowd(scene, 14, 9, { zs: [2, 5, 9, 15, 19], x0: -26, xr: 52 });
  return { ...sh, update(T) {
    walkAll(ppl, T - 3.427); const k = ease(seg(T, 3.427, 5.84));
    look(camera, lerp(-6, 3, k), lerp(26, 12, k), lerp(52, 40, k), 0, lerp(3, 4, k), 8); sh.focus(0, 0, 8);
    return { popups: P(T, 3.5, 'BATTERY = LIFE', '#7fe08a', .13, true) };
  } };
});
// 4. man hits 0% and freezes
S(5.84, 8.48, () => {
  const { sh, scene } = town({ seed: 4, cols: [0x90be6d, 0xf9c74f, 0x8fb8de, 0xf3a07a, 0x7fcdb5] }); const camera = sh.camera;
  const m = makeChar({ skin: SKINS.tan, shirt: 0xf2f2f2, pants: 0x495057, tie: 0x2f7bd8, hair: 'side', hairColor: 0x222222, face: 'calm' }); m.g.position.set(0, 0, 8); scene.add(m.g);
  const fr = freezable(m); const bat = battery(m.g); const ph = phoneProp(m, true);
  const ppl = crowd(scene, 3, 13, { zs: [2, 18, 19], x0: -20, xr: 40 });
  return { ...sh, update(T) {
    const fz = 7.52; const p = T < 6.3 ? 3 : T < 6.8 ? 2 : T < 7.3 ? 1 : 0; bat.set(p, p > 0 && blinkAt(T));
    if (T < fz) { idlePose(m, T, .3); phonePose(m, T); m.setFace(T > 6.8 ? 'shock' : 'calm'); fr(0, 0); }
    else { idlePose(m, fz, .3); phonePose(m, fz); m.setFace('shock'); const f = clamp((T - fz) / .3); fr(f, f); }
    walkAll(ppl, T - 5.84);
    const k = ease(seg(T, 5.84, 8.48)); const pk = T > fz ? .8 * Math.exp(-(T - fz) * 6) : 0;
    look(camera, lerp(3, .8, k), 5.2, lerp(22, 15, k) - pk * 3, 0, 3.8, 8); sh.focus(0, 0, 8);
    return { popups: P(T, 5.9, '0% = FREEZE', '#8fe9ff', .13, true), punch: fz };
  } };
});
// 5. villain silhouette in tower window
S(8.48, 10.48, () => {
  const sh = makeShell({ sky: 0x120a2a, fog: [60, 220], sun: .5, hemi: .55, shadowSize: 40 }); const { scene, camera } = sh;
  sh.hemi.color.set(0x8a7dff);
  ground(scene, 0x1d2a2a, 1200); patch(scene, 0, 12, 1200, 9, 0x23242c, .02);
  for (let i = 0; i < 14; i++) building(scene, -90 + i * 13.5, -16, 12.5, 14 + (i * 7) % 16, 10, [0x3c096c, 0x240046, 0x5a189a][i % 3]);
  const tw = new THREE.Mesh(new THREE.BoxGeometry(14, 64, 12), M(0x1a0533)); tw.position.set(0, 32, -6); tw.castShadow = true; scene.add(tw);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(7, 9), new THREE.MeshBasicMaterial({ color: 0xffcf5c })); win.position.set(0, 28, .02); scene.add(win);
  box(scene, 8.5, .6, 2, 0x3c096c, 0, 23.3, .6, .05);
  const s = makeChar({ skin: 0x080808, shirt: 0x080808, sleeve: 0x080808, pants: 0x080808, shoes: 0x080808, hair: 'tophat', face: 'neutral' }); s.faceMesh.visible = false; s.g.position.set(0, 23.6, -.3); scene.add(s.g);
  const eyeM = new THREE.MeshBasicMaterial({ color: 0xff2020 }); [-.32, .32].forEach(x => { const e = new THREE.Mesh(new THREE.BoxGeometry(.3, .14, .05), eyeM); e.position.set(x, .78, .68); s.head.add(e); });
  const pl = new THREE.PointLight(0xffcf5c, 80, 30); pl.position.set(0, 28, 4); scene.add(pl);
  return { ...sh, update(T) {
    idlePose(s, T, .5); s.head.rotation.y = Math.sin(T * 1.5) * .15;
    const k = ease(seg(T, 8.48, 10.48)); look(camera, lerp(-4, -1, k), lerp(3, 12, k), lerp(46, 30, k), 0, lerp(24, 26.5, k), -2); sh.focus(0, 20, 0);
    return { popups: P(T, 8.55, 'WHO IS BEHIND IT?', '#ff4d4d', .13, true), vignette: .8 };
  } };
});
// 6. nobody uses full brightness
S(10.48, 13.0, () => {
  const { sh, scene } = town({ seed: 6 }); const camera = sh.camera;
  bench(scene, 0, 7.4);
  const c = makeChar({ skin: SKINS.brown, shirt: 0x8338ec, pants: 0x1b263b, hair: 'spiky', hairColor: 0xf2c230, face: 'tired' }); c.g.position.set(0, 0, 7.9); scene.add(c.g);
  battery(c.g).set(41); phoneProp(c, false);
  return { ...sh, update(T) {
    sitPose(c); phonePose(c, T); if (T > 12.36) c.head.rotation.y = Math.sin((T - 12.36) * 16) * .35 * clamp(1 - (T - 12.36) * 1.4);
    const k = ease(seg(T, 10.48, 13.0)); look(camera, lerp(7, 4, k), 5.4, lerp(22, 17, k), 0, 3.6, 8); sh.focus(0, 0, 8);
    return { popups: P(T, 10.55, 'BRIGHTNESS: 1%', '#ffd23a', .13, true) };
  } };
});
// 7. cables cost more than gold
S(13.0, 15.36, () => {
  const { sh, scene } = town({ seed: 2, cols: [0xf7a8c4, 0xc9b3ff, 0x9ad1ff] }); const camera = sh.camera;
  box(scene, 22, 11, .8, 0xfdf0d5, 0, 5.5, -2, .1); box(scene, 22.4, 1.4, 1.2, 0xc1121f, 0, 11.2, -1.8, .1);
  const sg = sign('CHARGE SHOP', 10, 1.6, '#c1121f', '#ffffff'); sg.position.set(0, 9.6, -1.3); scene.add(sg);
  box(scene, 3, 2.8, 2.4, 0xffffff, -3, 1.4, 1.5, .1); box(scene, 3, 2.4, 2.4, 0xffffff, 4, 1.2, 1.5, .1);
  const tor = new THREE.Mesh(new THREE.TorusGeometry(.8, .16, 10, 28), M(0xffffff, { emissive: 0xffffff, emissiveIntensity: .6 })); tor.position.set(-3, 3.9, 1.5); tor.castShadow = true; scene.add(tor);
  box(scene, .5, .8, .4, M(0xffffff, { emissive: 0xffffff, emissiveIntensity: .4 }), -2.1, 3.3, 1.8, .06);
  const pl = new THREE.PointLight(0xfff2b0, 40, 10); pl.position.set(-3, 6, 3); scene.add(pl);
  const p1 = sign('$9,999', 2.8, 1.1, '#ffd23a', '#c1121f'); p1.position.set(-3, 1.6, 2.75); scene.add(p1);
  for (let i = 0; i < 3; i++) box(scene, 1.2, .45, .7, M(0xffc300, { metalness: .6, roughness: .3 }), 3.6 + (i % 2) * 1.2, 2.65 + Math.floor(i / 2) * .45, 1.5, .06);
  const p2 = sign('$50', 2.0, 1.1, '#ffffff', '#333333'); p2.position.set(4, 1.3, 2.75); scene.add(p2);
  const w = makeChar({ skin: SKINS.pale, shirt: 0xef476f, pants: 0x22223b, hair: 'long', hairColor: 0x5a3825, face: 'shock' }); w.g.position.set(-8, 0, 6); w.g.rotation.y = .7; scene.add(w.g); battery(w.g).set(63);
  return { ...sh, update(T) {
    tor.rotation.y = T * 1.5; idlePose(w, T); w.armR.rotation.x = -1.0; w.armR.rotation.z = -.3;
    const k = ease(seg(T, 13.0, 15.36)); look(camera, lerp(3, -1, k), 5.5, lerp(24, 18, k), -1.5, 3.4, 2); sh.focus(0, 0, 3);
    return { popups: P(T, 13.05, 'MORE THAN GOLD!', '#ffd23a', .13, true), punch: 13.0 };
  } };
});
// 8. grandpa with 10 power banks (2 angles)
S(15.36, 18.37, () => {
  const { sh, scene } = town({ seed: 5 }); const camera = sh.camera;
  const g = makeChar({ skin: SKINS.light, shirt: 0x8d99ae, pants: 0x5c4d3c, hair: 'side', hairColor: 0xe5e5e5, mustache: true, face: 'determined' }); g.g.rotation.y = Math.PI / 2; scene.add(g.g); battery(g.g, 8.2).set(100);
  const st = new THREE.Group(); st.position.set(0, .6, -1.0); g.hips.add(st);
  const cols = [0xff006e, 0x3a86ff, 0xffbe0b, 0x8338ec, 0x06d6a0, 0xfb5607];
  for (let i = 0; i < 10; i++) { box(st, 1.6, .55, .8, cols[i % 6], (i % 2 ? .08 : -.08), .3 + i * .58, -.2, .1); box(st, .5, .1, .05, M(0x7cfc00, { emissive: 0x7cfc00, emissiveIntensity: 1 }), .4, .3 + i * .58, .22, .02); }
  return { ...sh, update(T) {
    const t = T - 15.36; const x = -3 + t * 2.0; g.g.position.set(x, 0, 9); carryWalk(g, t);
    const wob = T > 17.0; g.setFace(wob ? 'shock' : 'determined'); st.rotation.z = Math.sin(t * 3.4) * (wob ? .2 : .06);
    if (T < 16.9) look(camera, x + 12, 5.5, 22, x, 4.2, 9); else look(camera, x + 1, 3.2, 26, x, 6, 9);
    sh.focus(x, 0, 9);
    return { popups: P(T, 15.4, '10 POWER BANKS', '#ff9f1c', .13, true), punch: T > 17.3 ? 17.3 : 16.9 };
  } };
});
// 9. kid plugs in a frozen lady
S(18.37, 21.53, () => {
  const { sh, scene } = town({ seed: 8, cols: [0x8fe0d0, 0x9ad1ff, 0xffe29a, 0xf7a8c4] }); const camera = sh.camera;
  const l = makeChar(LADY); l.g.position.set(0, 0, 8); scene.add(l.g); const fr = freezable(l); const lb = battery(l.g);
  const k = makeChar(KID); k.g.scale.setScalar(.7); scene.add(k.g); battery(k.g, 8.6, 1.3).set(88);
  const bank = box(scene, .8, .5, .4, 0xff006e, 0, 0, 0, .08); const cab = cableBetween(scene); const hp = new THREE.Vector3(), tgt = new THREE.Vector3(1.2, 2.8, 8);
  return { ...sh, update(T) {
    const arrive = 19.95, plug = 20.57, on = 20.97;
    if (T < arrive) { const u = seg(T, 18.37, arrive); k.g.position.set(lerp(16, 3.6, u), 0, 8.4); k.g.rotation.y = -Math.PI / 2; runPose(k, T * 13); }
    else { k.g.position.set(3.6, 0, 8.4); k.g.rotation.y = -Math.PI / 2; plugPose(k); }
    handPos(k, hp); bank.position.copy(hp); cab(hp, tgt, T > plug);
    const f = T < on ? 1 : clamp(1 - (T - on) / .4); fr(f, f);
    if (T < on) { runPose(l, .6, .6); l.setFace('shock'); lb.set(0); } else { if (T > on + .3) cheerPose(l, T); l.setFace('grin'); lb.set(Math.min(35, Math.round((T - on) * 60))); }
    if (T < 19.9) look(camera, 9, 5.5, 26, 4, 3.4, 8); else look(camera, lerp(5, 3, seg(T, 19.9, 21.53)), 4.6, lerp(18, 15, seg(T, 19.9, 21.53)), 1.6, 3.4, 8);
    sh.focus(2, 0, 8);
    return { popups: P(T, 18.42, 'PLUG ME IN!', '#8fe9ff', .13, true), punch: T > on ? on : 19.9 };
  } };
});
// 10. comment CTA: kid points at the viewer
S(21.53, 25.37, () => {
  const { sh, scene } = town({ seed: 8, cols: [0x8fe0d0, 0x9ad1ff, 0xffe29a, 0xf7a8c4] }); const camera = sh.camera;
  const l = makeChar({ ...LADY, face: 'grin' }); l.g.position.set(-4.5, 0, 4); scene.add(l.g); battery(l.g).set(35);
  const k = makeChar({ ...KID, face: 'grin' }); k.g.scale.setScalar(.7); k.g.position.set(.6, 0, 9); scene.add(k.g); battery(k.g, 8.6, 1.3).set(88);
  return { ...sh, update(T) {
    pointPose(k, T); cheerPose(l, T);
    if (T < 23.4) { const u = seg(T, 21.53, 23.4); look(camera, lerp(2.4, 1.4, u), 3.6, lerp(20, 17.5, u), 0, 2.4, 8); }
    else { const u = seg(T, 23.4, 25.37); look(camera, lerp(-2.5, -1.5, u), 3.2, lerp(15.5, 14, u), .5, 2.7, 8); }
    sh.focus(0, 0, 8);
    return { popups: P(T, 21.6, '100% OR NOTHING', '#7fe08a', .13, true), cta: T < 24.5 ? { kind: 'comment', t0: 21.6, text: 'COMMENT "CHARGE"', sub: 'would you stay at 100%?' } : null, punch: 23.4 };
  } };
});
// 11. meet Zoe (1%)
S(25.37, 29.09, () => {
  const { sh, scene } = town({ seed: 10, cols: [0xffc8dd, 0xbde0fe, 0xa2d2ff, 0xcdb4db] }); const camera = sh.camera;
  const z = makeChar(ZOE); z.g.position.set(0, 0, 9); scene.add(z.g); const bat = battery(z.g);
  const ppl = crowd(scene, 5, 17, { zs: [2, 3, 19, 20], x0: -24, xr: 48 });
  return { ...sh, update(T) {
    wavePose(z, T); bat.set(1, blinkAt(T)); walkAll(ppl, T - 25.37);
    if (T < 27.2) { const u = ease(seg(T, 25.37, 27.2)); look(camera, lerp(3, .5, u), 5, lerp(28, 20, u), 0, 3.6, 9); }
    else { const u = seg(T, 27.2, 29.09); look(camera, lerp(1.8, 1, u), 6.6, lerp(19.5, 18, u), 0, 5.6, 9); }
    sh.focus(0, 0, 9);
    return { popups: [...P(T, 25.42, 'MEET ZOE', '#ffb703', .13, true, 1.63), ...P(T, 27.05, 'ALWAYS 1%', '#ff4d4d', .13, true)], punch: T < 27.05 ? 25.37 : 27.2 };
  } };
});
// 12. full brightness
S(29.09, 33.06, () => {
  const { sh, scene } = town({ seed: 10, cols: [0xffc8dd, 0xbde0fe, 0xa2d2ff, 0xcdb4db] }); const camera = sh.camera;
  bench(scene, 0, 7.4);
  const z = makeChar(ZOE); z.g.position.set(0, 0, 7.9); scene.add(z.g); const ph = phoneProp(z, true);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.8, 3.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfffbe0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); scene.add(cone);
  const pl = new THREE.PointLight(0xfffbe0, 0, 14); scene.add(pl); const hp = new THREE.Vector3();
  return { ...sh, update(T) {
    const fb = T > 31.59; sitPose(z); phonePose(z, T); z.setFace(fb ? 'shock' : 'grin');
    ph.userData.scr.material.emissiveIntensity = fb ? 6 : .8; ph.userData.scr.material.emissive.set(fb ? 0xffffff : 0x7fd4ff);
    handPos(z, hp); cone.position.set(hp.x - .5, hp.y + 1.4, hp.z - .2); cone.rotation.set(-.4, 0, 0); cone.material.opacity = fb ? .32 + Math.sin(T * 20) * .05 : 0; pl.position.set(0, 5, 10.5); pl.intensity = fb ? 120 : 0;
    if (T < 31.0) { const u = seg(T, 29.09, 31.0); look(camera, lerp(16, 13, u), 5.5, lerp(18, 16, u), 0, 3.8, 8); }
    else { const u = ease(seg(T, 31.0, 33.06)); look(camera, lerp(1.5, .5, u), 4.8, lerp(17, 14, u), 0, 4.0, 8); }
    sh.focus(0, 0, 8);
    return { popups: [...P(T, 29.14, 'SHE BROKE THE RULE', '#ff4d4d', .13, false, 2.45), ...P(T, 31.59, 'FULL BRIGHTNESS!', '#fff36b', .13, true)], punch: fb ? 31.59 : 31.0 };
  } };
});
// 13. 1% -> 0.5% (freeze frame)
S(33.06, 35.67, () => {
  const { sh, scene } = town({ seed: 11, sky: 0xffc2cc, cols: [0xffc8dd, 0xbde0fe, 0xa2d2ff, 0xcdb4db] }); const camera = sh.camera;
  const z = makeChar({ ...ZOE, face: 'shock' }); z.g.position.set(0, 0, 9); scene.add(z.g); const bat = battery(z.g, 6.9, 1.35);
  const red = new THREE.PointLight(0xff2020, 0, 40); red.position.set(0, 9, 16); scene.add(red);
  return { ...sh, update(T0) {
    const fz = 34.42; const T = T0 > fz && T0 < fz + .5 ? fz : T0;
    bat.set(T < fz ? 1 : .5, blinkAt(T)); idlePose(z, T); z.armL.rotation.z = -.7; z.armR.rotation.z = .7; red.intensity = 160 * (.5 + .5 * Math.sin(T * 14));
    const u = easeOut(seg(T0, 33.06, 35.67)); look(camera, 0, 5.6, lerp(17.5, 14.5, u), 0, 5.0, 9); sh.focus(0, 0, 9);
    const fr = T0 > fz && T0 < fz + .5;
    return { punch: T0 > fz ? fz : 33.06, flash: fr ? .12 : 0, flashColor: '255,40,40', vignette: .35 };
  } };
});
// 14. chase through the market
S(35.67, 36.83, () => {
  const { sh, scene } = market(); const camera = sh.camera;
  const z = makeChar({ ...ZOE, face: 'shock' }); z.g.rotation.y = Math.PI / 2; scene.add(z.g); freezable(z)(.15, 0); const bat = battery(z.g);
  const ppl = crowd(scene, 5, 23, { zs: [1.5, 1.8], x0: 4, xr: 30, face: 'shock', battery: false });
  return { ...sh, update(T) {
    const t = T - 35.67; const x = -4 + t * 14; z.g.position.set(x, 0, 6); runPose(z, T * 15); bat.set(.5, blinkAt(T)); ppl.forEach((c, i) => idlePose(c, T + i));
    look(camera, x + 11, 5, 19, x + 1, 3.4, 6, .08, T); sh.focus(x, 0, 6);
    return { popups: P(T, 35.72, 'RUN, ZOE!', '#ffb703', .13, true), speed: .8 };
  } };
});
// 15. pizza cart jump
S(36.83, 38.39, () => {
  const { sh, scene } = market(); const camera = sh.camera;
  const z = makeChar({ ...ZOE, face: 'shock' }); z.g.rotation.y = Math.PI / 2; scene.add(z.g); freezable(z)(.15, 0); const bat = battery(z.g);
  const cart = new THREE.Group(); scene.add(cart); box(cart, 2.6, 2.2, 4.4, 0xe63946, 0, 2.2, 0, .15); box(cart, 2.8, .25, 4.6, 0xffffff, 0, 3.4, 0, .05);
  [-1.5, 1.5].forEach(zz => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 3, 16), M(0x222222)); w.rotation.z = Math.PI / 2; w.position.set(0, .8, zz); cart.add(w); });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 4, 8), M(0x666666)); pole.position.y = 5.4; cart.add(pole);
  const um = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.2, 10), M(0xffd166, { flatShading: true })); um.position.y = 7.6; um.castShadow = true; cart.add(um);
  const ps = sign('PIZZA', 3.4, 1.1, '#ffffff', '#e63946'); ps.position.set(1.4, 2.3, 0); ps.rotation.y = Math.PI / 2; cart.add(ps);
  return { ...sh, update(T) {
    const t = T - 36.83; const x = 2 + t * 11; const jt = seg(t, .5, 1.05); const y = jt > 0 && jt < 1 ? Math.sin(jt * Math.PI) * 4.6 : 0;
    z.g.position.set(x, y, 6); if (jt > 0 && jt < 1) jumpPose(z); else runPose(z, T * 15); bat.set(.5, blinkAt(T));
    cart.position.set(10.4, 0, lerp(-6, 18, t / 1.56));
    look(camera, lerp(6, 12, t / 1.56), 6, 28, lerp(6, 12, t / 1.56), 5, 6); sh.focus(10, 0, 6);
    return { popups: P(T, 36.88, 'PIZZA CART!', '#ff6b6b', .13, true), punch: 37.43, speed: .5 };
  } };
});
// 16. slide under a bus
S(38.39, 40.03, () => {
  const { sh, scene } = town({ seed: 12, sky: 0xffd0b0, front: false, cols: [0xe76f51, 0xf4a261, 0x8fd0c0, 0xffe29a] }); const camera = sh.camera;
  const z = makeChar({ ...ZOE, face: 'shock' }); scene.add(z.g); freezable(z)(.2, 0); const bat = battery(z.g);
  const bus = vehicle(scene, 0xffc300, 16, true); bus.position.y = 1.6;
  [-5.4, 5.4].forEach(x => [-1.85, 1.85].forEach(zz => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, .7, 18), M(0x1a1a1a)); w.rotation.x = Math.PI / 2; w.position.set(x, 1.8 - 1.6, zz); bus.add(w); }));
  const bs = sign('CITY BUS', 6, 1.2, '#222222', '#ffc300'); bs.position.set(0, 2.2, 1.85); bus.add(bs);
  return { ...sh, update(T) {
    const t = T - 38.39; const sl = t > .35 && t < 1.15; const zz = t < .35 ? -14 + t * 14 : t < 1.15 ? -9.1 + (t - .35) * 16 : 3.7 + (t - 1.15) * 12;
    z.g.position.set(0, 0, zz); z.g.rotation.y = 0; if (sl) slidePose(z); else runPose(z, T * 15); bat.set(.5, blinkAt(T));
    bus.position.set(lerp(-34, 34, t / 1.64), 1.6, -4);
    look(camera, 3, 2.6, 13, 0, 3.0, -4, .06, T); sh.focus(0, 0, -4);
    return { popups: P(T, 38.44, 'UNDER A BUS!', '#ffd23a', .13, true), speed: .4 };
  } };
});
// 17. every socket is taken
S(40.03, 41.79, () => {
  const { sh, scene } = town({ seed: 13, sky: 0xffd0b0, front: false, cols: [0xe76f51, 0xf4a261, 0x8fd0c0, 0xffe29a] }); const camera = sh.camera;
  box(scene, 30, 9, .8, 0xf1faee, 0, 4.5, 0, .1); const sg = sign('CHARGING WALL', 12, 1.6, '#1d3557', '#ffffff'); sg.position.set(0, 7.8, .55); scene.add(sg);
  const ppl = []; const r = rng(3);
  for (let i = 0; i < 5; i++) {
    const x = -11 + i * 5.5; socket(scene, x + 1.6, 3.2, .5, false);
    const c = randomChar(['grin', 'love', 'happy', 'grin', 'calm'][i], { glasses: false }); c.g.position.set(x, 0, 2.6); scene.add(c.g); c.bat = battery(c.g); ppl.push(c);
    cableBetween(scene)(new THREE.Vector3(x + 1.6, 3.2, .6), new THREE.Vector3(x + .4, 3.0, 2.1));
  }
  const z = makeChar({ ...ZOE, face: 'shock' }); scene.add(z.g); freezable(z)(.25, .1); const bat = battery(z.g);
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { idlePose(c, T + i); c.bat.set(Math.min(100, Math.round(60 + i * 8 + (T - 40.03) * 10))); });
    const u = seg(T, 40.03, 40.9); z.g.position.set(lerp(-12, 0, easeOut(u)), 0, 8); z.g.rotation.y = lerp(Math.PI / 2, 0, u); if (u < 1) runPose(z, T * 15); else staggerPose(z, T); bat.set(.5, blinkAt(T));
    const k = seg(T, 40.03, 41.79); look(camera, lerp(2, .5, k), 6, lerp(30, 27, k), 0, 4, 4); sh.focus(0, 0, 4);
    return { popups: P(T, 40.08, 'ALL TAKEN!', '#ff4d4d', .13, true), punch: 40.03 };
  } };
});
// 18. legs stiff, arms slow
S(41.79, 44.36, () => {
  const { sh, scene } = town({ seed: 14, sky: 0xffb38a, cols: [0xe76f51, 0xf4a261, 0x8fd0c0, 0xffe29a, 0xe9c46a] }); const camera = sh.camera;
  const z = makeChar({ ...ZOE, face: 'shock' }); scene.add(z.g); const fr = freezable(z); const bat = battery(z.g);
  return { ...sh, update(T) {
    const u = seg(T, 41.79, 44.36); const zz = lerp(2, 9, u); z.g.position.set(0, 0, zz);
    staggerPose(z, (T - 41.79) * lerp(1, .4, u) + 41.79, lerp(1, .3, u)); if (T > 42.99) { z.armL.rotation.x = Math.sin(T * 1.2) * .3; z.armR.rotation.x = -Math.sin(T * 1.2) * .3; }
    fr(lerp(.3, .65, u), lerp(.15, .45, u)); bat.set(.5, blinkAt(T));
    look(camera, 2, 5.2, zz + 15, 0, 3.8, zz); sh.focus(0, 0, zz);
    return { popups: P(T, 41.84, 'SO STIFF...', '#8fe9ff', .13, true), punch: 42.99, flash: .1, flashColor: '170,225,255', vignette: .3 };
  } };
});
// 19. her face starts to freeze
S(44.36, 46.28, () => {
  const { sh, scene } = town({ seed: 14, sky: 0xffb38a, cols: [0xe76f51, 0xf4a261, 0x8fd0c0, 0xffe29a, 0xe9c46a] }); const camera = sh.camera;
  const z = makeChar({ ...ZOE, face: 'shock' }); z.g.position.set(0, 0, 9); scene.add(z.g); const fr = freezable(z);
  return { ...sh, update(T) {
    const u = seg(T, 44.36, 46.28); staggerPose(z, 45, .15); z.head.rotation.z = Math.sin(T * 30) * .03 * (1 - u); fr(lerp(.7, .95, u), .55);
    look(camera, 0, 4.9, lerp(17, 12.5, easeOut(u)), 0, 4.7, 9); sh.focus(0, 0, 9);
    return { popups: P(T, 44.4, 'NOOO!', '#ff4d4d', .13, true), punch: 44.36, flash: .14, flashColor: '170,225,255', vignette: .3 };
  } };
});
// 20. follow CTA: reaching for the phone booth
S(46.28, 49.027, () => {
  const { sh, scene } = town({ seed: 15, sky: 0xffb38a, front: false, cols: [0xe76f51, 0xf4a261, 0x8fd0c0, 0xffe29a, 0xe9c46a] }); const camera = sh.camera;
  const b = booth(scene); b.position.set(17, 0, 7); b.rotation.y = -Math.PI / 2;
  const z = makeChar({ ...ZOE, face: 'determined' }); z.g.rotation.y = Math.PI / 2; scene.add(z.g); freezable(z)(.85, .55); const bat = battery(z.g);
  return { ...sh, update(T) {
    const t = T - 46.28; z.g.position.set(t * .9, 0, 8); reachPose(z, T); bat.set(.5, blinkAt(T));
    look(camera, lerp(-5, -3.5, t / 2.75), 5.4, lerp(21, 19.5, t / 2.75), 8, 4, 7); sh.focus(8, 0, 7);
    return { popups: P(T, 46.33, 'SO CLOSE...', '#ff9f1c', .13, true), cta: { kind: 'follow', t0: 46.35, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, vignette: .25 };
  } };
});
// 21. last move: crash into the booth
S(49.027, 51.96, () => {
  const { sh, scene } = town({ seed: 15, sky: 0xffb38a, front: false, cols: [0xe76f51, 0xf4a261, 0x8fd0c0, 0xffe29a, 0xe9c46a] }); const camera = sh.camera;
  const b = booth(scene); b.position.set(7, 0, 8); b.rotation.y = -Math.PI / 2;
  const z = makeChar({ ...ZOE, face: 'determined' }); z.g.rotation.y = Math.PI / 2; scene.add(z.g); freezable(z)(.85, .55); const bat = battery(z.g);
  return { ...sh, update(T) {
    const c = 50.05, hitT = 50.3; let x, y = 0;
    if (T < c) { x = -7 + (T - 49.027) * 1.8; reachPose(z, T); }
    else if (T < hitT) { const u = (T - c) / (hitT - c); x = lerp(-7 + (c - 49.027) * 1.8, 6, u); y = Math.sin(u * Math.PI) * 1.2; lungePose(z); }
    else { x = 6.1; lungePose(z); z.setFace('shock'); }
    z.g.position.set(x, y, 8); bat.set(.5, blinkAt(T));
    const k = T > hitT ? Math.exp(-(T - hitT) * 5) : 0; b.rotation.z = Math.sin((T - hitT) * 40) * .06 * k;
    const pan = ease(seg(T, 49.8, 50.3)); look(camera, lerp(-6, 4, pan), 5, 26, lerp(-5, 5, pan), 4, 8, T > hitT ? .5 * k : 0, T); sh.focus(0, 0, 8);
    return { popups: [...P(T, 49.07, 'LAST MOVE...', '#ffd23a', .13, true, 1.15), ...P(T, 50.25, 'CRASH!', '#ff6b6b', .13, true)], punch: hitT };
  } };
});
// 22. hidden socket, charge, unfreeze
S(51.96, 55.17, () => {
  const { sh, scene } = town({ seed: 15, sky: 0xffb38a, front: false, cols: [0xe76f51, 0xf4a261, 0x8fd0c0, 0xffe29a, 0xe9c46a] }); const camera = sh.camera;
  const b = booth(scene); b.position.set(0, 0, 8);
  const sk = socket(scene, 1.15, 5.2, 6.25); const pl = new THREE.PointLight(0xffc83a, 30, 8); pl.position.set(1, 5.4, 7.2); scene.add(pl);
  const z = makeChar({ ...ZOE, face: 'shock' }); z.g.position.set(-.5, 0, 8.2); scene.add(z.g); const fr = freezable(z); const bat = battery(z.g);
  const cab = cableBetween(scene); const hp = new THREE.Vector3(); const conf = confettiSystem(scene, 70, new THREE.Vector3(0, 7, 9));
  return { ...sh, update(T) {
    const plug = 53.32, chg = 53.64, done = 54.44;
    sk.userData.plate.material.emissiveIntensity = .9 + Math.sin(T * 12) * .5; pl.intensity = 25 + Math.sin(T * 12) * 12;
    const turn = seg(T, done, done + .25); z.g.rotation.y = lerp(Math.PI * .92, 0, turn);
    if (T < plug) { reachPose(z, T, .2); z.setFace('shock'); } else if (T < done) { plugPose(z); z.armR.rotation.x = -2.0; z.setFace('determined'); } else { cheerPose(z, T); z.setFace('grin'); }
    handPos(z, hp); cab(hp, new THREE.Vector3(1.15, 5.2, 6.4), T > plug && T < done);
    const f = T < chg ? .85 : clamp(.85 - (T - chg) / .7 * .85); fr(f, 0);
    const p = T < chg ? .5 : Math.min(100, Math.round(.5 + (T - chg) / .75 * 100)); bat.set(p, p < 1 && blinkAt(T)); if (T > done + .15) bat.spr.visible = false;
    conf(T - done);
    if (T < 53.6) { const u = seg(T, 51.96, 53.6); look(camera, lerp(3, 2, u), 6.2, lerp(21, 19, u), .3, 4.4, 7); }
    else { const u = seg(T, 53.6, 55.17); look(camera, 0, 5.2, lerp(21, 18.5, u), 0, 4.2, 8); }
    sh.focus(0, 0, 8);
    return { popups: [...P(T, 52.0, 'HIDDEN SOCKET!', '#ffd23a', .13, true, 1.15), ...P(T, done, 'SHE CAN MOVE!', '#7fe08a', .13, true)], punch: T > done ? done : 51.96 };
  } };
});
// 23. she sees a sign (secret, dark)
S(55.17, 57.869, () => {
  const sh = makeShell({ sky: 0x1a0f33, fog: [40, 160], sun: .6, hemi: .6, shadowSize: 30 }); const { scene, camera } = sh;
  ground(scene, 0x1d2a2a, 1200); for (let i = 0; i < 10; i++) building(scene, -60 + i * 13.5, -16, 12.5, 14 + (i * 7) % 12, 10, [0x3c096c, 0x240046, 0x5a189a][i % 3]);
  const b = booth(scene); b.position.set(0, 0, 8);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.7), new THREE.MeshStandardMaterial({ map: signTexture() })); sg.position.set(-.7, 6.2, 6.22); scene.add(sg);
  const pl = new THREE.PointLight(0xffd27f, 14, 6); pl.position.set(-.6, 6.6, 7.6); scene.add(pl);
  const z = makeChar({ ...ZOE, face: 'shock' }); z.g.position.set(.9, 0, 8.4); z.g.rotation.y = Math.PI * 1.1; scene.add(z.g);
  return { ...sh, update(T) {
    idlePose(z, T, .2); z.head.rotation.y = .35; z.head.rotation.x = -.15;
    const u = ease(seg(T, 55.17, 57.869)); look(camera, lerp(-.5, -.8, u), 6.3, lerp(15, 11.5, u), -.6, 5.9, 6.2); sh.focus(0, 0, 8);
    return { popups: P(T, 55.22, 'WAIT...', '#c77dff', .13, true), vignette: .85 };
  } };
});
// 24. sign reveal
S(57.869, 59.53, () => {
  const sh = makeShell({ sky: 0x1a0f33, fog: null, sun: 1.4, hemi: 1.1, shadowSize: 10 }); const { scene, camera } = sh;
  box(scene, 8, 8, .3, 0xb71c1c, 0, 6, 6.05, .05);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.7), new THREE.MeshStandardMaterial({ map: signTexture(), emissive: 0x332200 })); sg.position.set(0, 6.2, 6.22); scene.add(sg);
  return { ...sh, update(T) {
    const u = easeOut(seg(T, 57.869, 59.53)); const k = Math.exp(-(T - 57.869) * 4);
    look(camera, 0, 5.7, lerp(10.2, 9.0, u), 0, 5.65, 6.2, .05 * k, T); sh.focus(0, 0, 6);
    return { popups: P(T, 57.92, 'THE MAYOR?!', '#ff4d4d', .13, true), punch: 57.869, vignette: .4 };
  } };
});
// 25. the mayor's office, pile of chargers
S(59.53, 61.743, () => {
  const { sh, scene } = office(); const camera = sh.camera;
  const m = makeChar(MAYOR); m.g.scale.setScalar(1.12); m.g.position.set(0, 0, -1); scene.add(m.g);
  return { ...sh, update(T) {
    laughPose(m, T); const u = ease(seg(T, 59.53, 61.743)); look(camera, lerp(1.5, .3, u), 6.2, lerp(15, 12.5, u), 0, 4.8, 0);
    return { popups: P(T, 59.58, 'HE OWNS EVERY CHARGER', '#ffd23a', .13, false) };
  } };
});
// 26. mayor pulls the lever: batteries drain
S(61.743, 64.07, () => {
  const { sh, scene } = office(); const camera = sh.camera;
  const m = makeChar(MAYOR); m.g.scale.setScalar(1.12); m.g.position.set(-2.4, 0, -.5); m.g.rotation.y = .45; scene.add(m.g);
  const lv = new THREE.Group(); lv.position.set(2.6, 0, .5); scene.add(lv); box(lv, 2, 2.4, 2, 0x444444, 0, 1.2, 0, .1);
  const arm = new THREE.Group(); arm.position.y = 2.4; lv.add(arm); box(arm, .3, 3.4, .3, 0x999999, 0, 1.7, 0, .05); const kb = new THREE.Mesh(new THREE.SphereGeometry(.5, 16, 12), M(0xe63946)); kb.position.y = 3.5; arm.add(kb);
  const ls = sign('DRAIN', 1.8, .6, '#e63946', '#ffffff'); ls.position.set(0, 1.5, 1.05); lv.add(ls);
  const c = document.createElement('canvas'); c.width = 512; c.height = 300; const g = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.3), new THREE.MeshBasicMaterial({ map: tex })); scr.position.set(-3, 11, -9.7); scene.add(scr);
  const bc = document.createElement('canvas'); bc.width = 200; bc.height = 90; const bg = bc.getContext('2d'); let last = -1;
  return { ...sh, update(T) {
    const pull = 62.0; arm.rotation.x = lerp(-.7, .8, seg(T, pull, pull + .25));
    laughPose(m, T); if (T < pull + .4) { m.armR.rotation.x = -1.6; m.armR.rotation.z = .5; }
    const lvl = T < pull ? 1 : clamp(1 - (T - pull) / 1.4, .02, 1); const kk = Math.round(lvl * 100);
    if (kk !== last) { last = kk; g.fillStyle = '#10051f'; g.fillRect(0, 0, 512, 300); g.fillStyle = '#ff4d4d'; g.font = `700 32px ${FONT}`; g.textAlign = 'center'; g.fillText('CITY BATTERIES', 256, 36);
      const r = rng(3); for (let i = 0; i < 12; i++) { drawBat(bg, Math.max(0, Math.round((40 + r() * 60) * lvl)), false); g.drawImage(bc, 12 + (i % 4) * 124, 56 + Math.floor(i / 4) * 80, 112, 52); } tex.needsUpdate = true; }
    const u = seg(T, 61.743, 64.07); look(camera, lerp(2.5, 1.2, u), 6.4, lerp(15.5, 13, u), -.6, 5.0, -1, T > 62.09 ? .12 * Math.exp(-(T - 62.09) * 3) : 0, T);
    return { popups: P(T, 61.79, 'ON PURPOSE!', '#ff4d4d', .13, true), punch: 62.09 };
  } };
});
// 27. question: Zoe looks at the viewer, Mayor Tower behind
function outside() {
  const { sh, scene } = town({ seed: 16, sky: 0xffc59a, front: false, cols: [0xe76f51, 0xf4a261, 0x8fd0c0, 0xffe29a, 0xe9c46a] });
  const tw = new THREE.Group(); tw.position.set(10, 0, -70); scene.add(tw); box(tw, 16, 70, 16, 0x2b2d42, 0, 35, 0, .3); box(tw, 18, 2, 18, 0xd4a017, 0, 71, 0, .1);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 14, 24), M(0x111111)); hat.position.y = 80; tw.add(hat); const brim = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.5, 1, 24), M(0x111111)); brim.position.y = 73.3; tw.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(6.1, 6.1, 1.8, 24), M(0xd4a017)); band.position.y = 75.5; tw.add(band);
  const s = sign('MAYOR TOWER', 14, 2.4, '#d4a017', '#2b2d42'); s.position.set(0, 60, 8.2); tw.add(s);
  return { sh, scene };
}
S(64.07, 66.89, () => {
  const { sh, scene } = outside(); const camera = sh.camera;
  const z = makeChar({ ...ZOE, face: 'determined' }); z.g.position.set(0, 0, 9); scene.add(z.g);
  const plugEnd = box(scene, .5, .7, .35, 0xf5f5f5, 0, 0, 0, .06); const cab = cableBetween(scene); const hp = new THREE.Vector3();
  return { ...sh, update(T) {
    holdPose(z, T); z.setFace(T > 65.53 ? 'grin' : 'determined'); handPos(z, hp); plugEnd.position.copy(hp); cab(hp, new THREE.Vector3(hp.x + .3, .1, hp.z + 1.5));
    if (T < 65.5) { const u = ease(seg(T, 64.07, 65.5)); look(camera, lerp(1, .3, u), 5.2, lerp(21, 17, u), 1, 4.2, 9); }
    else { const u = seg(T, 65.5, 66.89); look(camera, lerp(3.5, 2.8, u), 5.4, lerp(17.5, 16.5, u), 0, 4.4, 9); }
    sh.focus(0, 0, 9);
    return { popups: P(T, 64.12, 'STAY QUIET OR EXPOSE HIM?', '#ffd23a', .13, false), punch: T > 65.5 ? 65.5 : 64.07 };
  } };
});
// 28. end: Zoe runs toward the tower
S(66.89, 70.0, () => {
  const { sh, scene } = outside(); const camera = sh.camera;
  const z = makeChar({ ...ZOE, face: 'determined' }); z.g.rotation.y = Math.PI; scene.add(z.g); battery(z.g).set(100);
  return { ...sh, update(T) {
    const t = T - 66.89; const zz = 8 - t * 9; z.g.position.set(1.5, 0, zz); runPose(z, T * 15);
    look(camera, 3.5, 6, zz + 17, 2, 7, zz - 14); sh.focus(1.5, 0, zz);
    return { endcard: T - 66.89 };
  } };
});
