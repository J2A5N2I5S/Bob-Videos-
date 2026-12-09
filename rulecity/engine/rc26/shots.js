// RC26 – In a town where it snows candy once a week (and the dentist is the richest man). Timed to rc26/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, dustSystem } from '../kit.js';

export const TOTAL = 71.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 2.6;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
const CANDY = [0xff4f9a, 0xffd23a, 0x4fc3ff, 0x7dff6a, 0xb388ff, 0xff7f50, 0xffffff];
const SHC = 0x1d1a2e;
const GOLD = () => M(0xffd23a, { metalness: .55, roughness: .3, emissive: 0x7a5200, emissiveIntensity: .35 });
const GOLDGLOW = () => M(0xffd23a, { metalness: .3, roughness: .3, emissive: 0xffb300, emissiveIntensity: .9 });
const RICO = { skin: SKINS.tan, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0xff5722, shoes: 0xffffff, face: 'happy' };
const DRILL = { skin: SKINS.light, shirt: 0xffffff, vest: 0xf0f0f0, tie: 0xffd23a, pants: 0x2b2b2b, hair: 'side', hairColor: 0xbbbbbb, glasses: true, mustache: true, face: 'grin' };

// ---------- characters ----------
function rico(f = 'happy') { const c = makeChar({ ...RICO, face: f }); box(c.hips, 2.15, .45, 1.15, 0xe94b3c, 0, 2.0, 0, .12); box(c.hips, .5, 1.1, .2, 0xe94b3c, .55, 1.4, .58, .08); return c; }
function drillTool(c) { // golden dental drill in the right hand
  const g = new THREE.Group(); g.position.set(0, -1.9, .3); c.armR.add(g);
  box(g, .5, .5, 1.6, GOLD(), 0, 0, .4, .1); const bit = new THREE.Mesh(new THREE.ConeGeometry(.25, 1.2, 8), M(0xdddddd, { metalness: .8, roughness: .2 })); bit.rotation.x = Math.PI / 2; bit.position.set(0, 0, 1.7); g.add(bit);
  return { g, bit };
}
function drill(f = 'grin', gold = true) {
  const c = makeChar({ ...DRILL, face: f, shoes: gold ? GOLDGLOW() : 0x2b2b2b });
  const mir = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .08, 20), M(0xe8f4ff, { emissive: 0x9fb8cc, emissiveIntensity: .7, roughness: .2 })); mir.rotation.x = Math.PI / 2; mir.position.set(0, 1.42, .68); c.head.add(mir);
  box(c.hips, .25, 1.6, .1, GOLD(), -.6, 1.2, .56, .04); // gold chain
  c.tool = drillTool(c); return c;
}
function silhouette() { const c = makeChar({ skin: SHC, shirt: SHC, pants: SHC, hair: 'side', hairColor: SHC, shoes: GOLDGLOW(), face: 'neutral' }); c.faceMesh.visible = false; return c; }

// ---------- props ----------
function sprinkleTex(base = '#fff6fb', rep = 120) {
  const t = canvasTex(256, 256, c => { c.fillStyle = base; c.fillRect(0, 0, 256, 256); const r = rng(11); const cols = ['#ff4f9a', '#ffd23a', '#4fc3ff', '#7dff6a', '#b388ff', '#ff7f50']; for (let i = 0; i < 200; i++) { c.save(); c.translate(r() * 256, r() * 256); c.rotate(r() * 6); c.fillStyle = cols[i % 6]; c.fillRect(-7, -2, 14, 4); c.restore(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t;
}
function gumball(parent, r = 6, col = '#ff4f9a') {
  const tex = canvasTex(256, 128, c => { c.fillStyle = col; c.fillRect(0, 0, 256, 128); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 8; i++) c.fillRect(i * 32, 0, 12, 128); const rr = rng(4); const cs = ['#ffd23a', '#4fc3ff', '#7dff6a', '#ffffff', '#b388ff']; for (let i = 0; i < 70; i++) { c.fillStyle = cs[i % 5]; c.fillRect(rr() * 256, rr() * 128, 12, 5); } });
  const g = new THREE.Group(); parent.add(g);
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 24), new THREE.MeshStandardMaterial({ map: tex, roughness: .22, metalness: .05 })); m.position.y = r; m.castShadow = m.receiveShadow = true; g.add(m);
  return { g, ball: m, r };
}
function candySnow(scene, n = 160, w = 50, h = 26, d = 30) {
  const r = rng(21); const ps = [];
  for (let i = 0; i < n; i++) { const geo = i % 3 ? new THREE.BoxGeometry(.5, .2, .2) : new THREE.SphereGeometry(.22, 8, 6); const m = new THREE.Mesh(geo, M(CANDY[i % CANDY.length])); scene.add(m); ps.push({ m, x: (r() - .5) * w, z: (r() - .5) * d, o: r() * h, sp: 3 + r() * 3, rs: r() * 8 }); }
  return (T, cx = 0, cy = 0, cz = 0) => ps.forEach(p => { p.m.position.set(cx + p.x + Math.sin(T + p.rs) * .6, cy + h - ((T * p.sp + p.o) % h), cz + p.z); p.m.rotation.set(T * p.rs, T * p.rs * .7, 0); });
}
function candyGround(scene) { const g = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: sprinkleTex(), roughness: .9 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g); return g; }
function candyTown(o = {}) {
  const sky = o.sky ?? 0xbfe4ff;
  const sh = makeShell({ sky, fog: o.fog ?? [140, 460], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.5, hemi: o.hemi ?? 1.35 }); const { scene } = sh;
  candyGround(scene); patch(scene, 0, 14, 1200, 9, 0xe3d6ef, .02);
  for (let i = -40; i < 40; i++) patch(scene, i * 6, 14, 2.6, .35, 0xff9ec8, .03);
  if (o.back !== false) for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -4, 11.5, 12 + (i * 5) % 10, 10, COLS[(i + (o.seed ?? 0)) % COLS.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 48, 13, 12 + (i * 3) % 8, 10, COLS[(i + 3) % COLS.length]);
  if (o.trees !== false) [-36, -11, 14, 39].forEach(x => tree(scene, x, 1.5, 0xff9ec8, .7));
  const snow = o.snow === false ? null : candySnow(scene, o.snowN ?? 160);
  return { sh, scene, snow };
}
function lollipop(parent, s = 1, col = '#ff4f9a') {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 6, 8), M(0xffffff)); st.position.y = 3; st.castShadow = true; g.add(st);
  const t = canvasTex(256, 256, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = 22; c.beginPath(); for (let a = 0; a < 18; a += .1) { const r = a * 6.6; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.stroke(); });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, .6, 32), [M(0xffffff), new THREE.MeshStandardMaterial({ map: t }), new THREE.MeshStandardMaterial({ map: t })]); disc.rotation.x = Math.PI / 2; disc.position.y = 7.6; disc.castShadow = true; g.add(disc);
  return g;
}
function gummyBear(parent, col, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const m = M(col, { transparent: true, opacity: .88, roughness: .15 });
  const b = rbox(1.6, 1.8, 1.2, m, .5); b.position.y = 1.2; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(.75, 14, 10), m); h.position.y = 2.6; g.add(h);
  [[-.5, 3.2], [.5, 3.2]].forEach(([x, y]) => { const e = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), m); e.position.set(x, y, 0); g.add(e); });
  [[-.9, 1.6], [.9, 1.6], [-.5, .3], [.5, .3]].forEach(([x, y]) => { const e = new THREE.Mesh(new THREE.SphereGeometry(.38, 10, 8), m); e.position.set(x, y, .2); g.add(e); });
  return g;
}
function sled(parent, col = 0xe94b3c) { const g = new THREE.Group(); parent.add(g); box(g, 4, .35, 1.8, col, 0, .5, 0, .1); box(g, .35, 1.1, 1.8, col, 2.1, .9, 0, .1); [-.8, .8].forEach(z => box(g, 4.6, .15, .15, 0x888888, .2, .15, z, .05)); return g; }
function snowplow(parent) {
  const g = new THREE.Group(); parent.add(g); vehicle(g, 0xffa726, 10);
  const mouth = new THREE.Group(); mouth.position.set(5.6, 1.6, 0); g.add(mouth);
  box(mouth, 1.2, .8, 4.2, 0xd62839, 0, 0, 0, .2); const up = new THREE.Group(); up.position.set(-.4, .4, 0); mouth.add(up); box(up, 1.4, .8, 4.2, 0xd62839, .5, .4, 0, .2);
  for (let i = 0; i < 6; i++) { box(up, .4, .5, .5, 0xffffff, 1.0, -.05, -1.6 + i * .64, .08); box(mouth, .4, .5, .5, 0xffffff, .55, .55, -1.6 + i * .64, .08); }
  [-.9, .9].forEach(z => { const e = new THREE.Mesh(new THREE.SphereGeometry(.55, 14, 10), M(0xffffff)); e.position.set(.9, 5.2, z); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(.26, 10, 8), M(0x111111)); p.position.set(1.4, 5.2, z); g.add(p); });
  return { g, up };
}
function toothHouse(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const gm = GOLD();
  const body = rbox(14, 9, 10, gm, 2.5); body.position.y = 10.5; g.add(body);
  [-3.6, 3.6].forEach(x => { const b = new THREE.Mesh(new THREE.SphereGeometry(4, 20, 14), gm); b.scale.set(1, .55, 1.1); b.position.set(x, 15, 0); b.castShadow = true; g.add(b); });
  [-4, 4].forEach(x => { const r = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.5, 7, 10), gm); r.position.set(x, 3.5, 0); r.castShadow = true; g.add(r); });
  box(g, 3.2, 5, .4, 0x6d3b1f, 0, 2.5, 4.2, .1); box(g, 4, .6, 4, gm, 0, .3, 3, .1);
  [[-4, 11], [4, 11], [0, 12]].forEach(([x, y]) => box(g, 2, 2, .3, M(0xfff3c4, { emissive: 0xffe08a, emissiveIntensity: .6 }), x, y, 5.05, .1));
  const sg = sign('DR. DRILL', 9, 2, '#1f6feb', '#ffffff'); sg.position.set(0, 7.5, 5.3); g.add(sg);
  return g;
}
function coins(scene, n = 40, h = 18) {
  const r = rng(8); const cs = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .14, 16), GOLD()); scene.add(m); cs.push({ m, x: (r() - .5) * 16, z: (r() - .5) * 8, o: r() * h, sp: 5 + r() * 4, s: r() * 9 }); }
  return (T, cx, cz) => cs.forEach(c => { c.m.position.set(cx + c.x, h - ((T * c.sp + c.o) % h), cz + c.z); c.m.rotation.set(T * c.s, 0, T * c.s * .5); });
}
function lemonadeStand(parent) { const g = new THREE.Group(); parent.add(g); box(g, 6, 3, 3, 0xffe066, 0, 1.5, 0, .15); [-2.7, 2.7].forEach(x => box(g, .3, 6, .3, 0x8d6e63, x, 3, -1.2, .05)); box(g, 6.6, .4, 3.4, 0xff9ec8, 0, 6.2, -.6, .1); const s = sign('LEMONADE', 5.5, 1.3, '#ffd23a', '#d62839'); s.position.set(0, 4.4, -1.1); g.add(s); const p = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 1.2, 12), M(0xfff176, { transparent: true, opacity: .8 })); p.position.set(1.5, 3.6, .5); g.add(p); return g; }
function iceTruck(parent) { const g = new THREE.Group(); parent.add(g); vehicle(g, 0xffffff, 11, true); box(g, 11.1, .8, 3.7, 0xff8fc8, 0, 2.4, 0, .1); const s = sign('ICE CREAM', 7, 1.5, '#ff4f9a', '#ffffff'); s.position.set(-.5, 4.2, 1.95); g.add(s); const cone = new THREE.Mesh(new THREE.ConeGeometry(1, 2.6, 12), M(0xd9a05b)); cone.rotation.x = Math.PI; cone.position.set(0, 8.1, 0); g.add(cone); const sc = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10), M(0xffafcc)); sc.position.set(0, 9.6, 0); g.add(sc); return g; }
function candyShop(scene, x = 0, z = -2) { // wall of blocks that can explode
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const blocks = []; const r = rng(5);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const b = box(g, 3.9, 3.9, 3, COLS[(i + j) % COLS.length], -8 + i * 4, 2 + j * 4, 0, .15); blocks.push({ b, p: b.position.clone(), v: new THREE.Vector3((r() - .5) * 14, 6 + r() * 10, 8 + r() * 10), s: new THREE.Vector3(r() * 6, r() * 6, r() * 6) }); }
  const s = sign('CANDY SHOP', 14, 2.4, '#ff4f9a', '#ffffff'); s.position.set(0, 17.5, 1.7); g.add(s);
  for (let i = 0; i < 8; i++) box(g, 2.5, .5, 2.6, i % 2 ? 0xffffff : 0xff4f9a, -8.75 + i * 2.5, 9.6, 2.6, .05);
  return { g, sign: s, blow(u) { blocks.forEach(o => { if (u <= 0) { o.b.position.copy(o.p); o.b.rotation.set(0, 0, 0); return; } o.b.position.set(o.p.x + o.v.x * u, Math.max(1.5, o.p.y + o.v.y * u - 14 * u * u), o.p.z + o.v.z * u); o.b.rotation.set(o.s.x * u, o.s.y * u, o.s.z * u); }); s.visible = u <= 0; } };
}
function marshPile(scene, x = 0, z = 0, n = 90) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const r = rng(14);
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 8; const y = (1 - d / 8) * 7 + r() * 1.2; const m = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 1.6, 14), M(i % 4 ? 0xffffff : 0xffc8e1, { roughness: .95 })); m.position.set(Math.cos(a) * d, y, Math.sin(a) * d); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}
function candySnowman(parent) { const g = new THREE.Group(); parent.add(g); const parts = [[2.6, '#4fc3ff'], [1.9, '#ffd23a'], [1.3, '#7dff6a']]; let y = 0; const balls = parts.map(([r, c]) => { const b = gumball(g, r, c); b.g.position.y = y; y += r * 1.75; return b; }); return { g, balls }; }
function hill(scene, R = 30, H = 10.5, col = '#ffc8e1') {
  const m = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 24), new THREE.MeshStandardMaterial({ map: sprinkleTex(col, 14), roughness: .9 })); m.scale.y = H / R; m.receiveShadow = true; scene.add(m);
  return (x, z) => H * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / (R * R)));
}
function footprints(scene, hy, n = 7) { const fs = []; for (let i = 0; i < n; i++) { const x = -1.2 + (i % 2) * 1.2, z = 8 - i * 2.2; const f = box(scene, .8, .12, 1.4, GOLDGLOW(), x, hy(x, z) + .08, z, .05); fs.push(f); } return fs; }
function sparkles(scene, n = 10) { const t = canvasTex(64, 64, g => { g.fillStyle = '#fff7c2'; g.beginPath(); g.moveTo(32, 0); g.lineTo(38, 26); g.lineTo(64, 32); g.lineTo(38, 38); g.lineTo(32, 64); g.lineTo(26, 38); g.lineTo(0, 32); g.lineTo(26, 26); g.fill(); }); const ss = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); scene.add(s); ss.push(s); } return (T, x, y, z, w = 6, h = 6) => ss.forEach((s, i) => { const u = (T * 1.3 + i / n) % 1; s.position.set(x + Math.sin(i * 7.1) * w, y + Math.cos(i * 3.3) * h, z + Math.sin(i * 2.2) * 1.5); s.scale.setScalar(Math.sin(u * Math.PI) * 1.4); }); }
function shake(T, t0, k = .3) { return T > t0 && T < t0 + .5 ? k * (1 - (T - t0) / .5) : 0; }
function flailPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 16); c.armL.rotation.z = -2.2 - s * .5 * k; c.armR.rotation.z = 2.2 + s * .5 * k; c.legL.rotation.x = s * .7 * k; c.legR.rotation.x = -s * .7 * k; }
function panicRun(c, T, sp = 17) { runPose(c, T * sp, 1.1); c.armL.rotation.z = -2.3 + Math.sin(T * 20) * .3; c.armR.rotation.z = 2.3 - Math.sin(T * 20) * .3; c.armL.rotation.x = c.armR.rotation.x = 0; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.armR.rotation.z = .15 + Math.sin(T * 8) * .05; }
function pushPose(c, T, walk = 0) { if (walk) runPose(c, T * walk, .45); else idlePose(c, T, .2); c.armL.rotation.x = -1.5; c.armR.rotation.x = -1.5; c.hips.rotation.x = .3; }
function rubPose(c, T) { idlePose(c, T, .2); const s = Math.sin(T * 14) * .15; c.armL.rotation.x = -1.2; c.armR.rotation.x = -1.2; c.armL.rotation.z = .55 + s; c.armR.rotation.z = -.55 + s; }
function cheekPose(c, T) { idlePose(c, T, .2); c.armR.rotation.z = 2.6; c.armR.rotation.x = -.4; c.head.rotation.z = .2 + Math.sin(T * 6) * .05; }
function diveRot(c, k) { resetPose(c); c.armL.rotation.z = -3.0; c.armR.rotation.z = 3.0; c.g.rotation.x = Math.PI / 2 * k; }

// ======================= SHOTS =======================
// 1 HOOK – Rico sprints toward camera, giant gumball rolling right behind him
S(0, 1.6, () => {
  const { sh, scene, snow } = candyTown({ seed: 1 }); const camera = sh.camera; const gb = gumball(scene, 6); const r = rico('shock'); scene.add(r.g); r.g.rotation.y = Math.PI / 2; const dust = dustSystem(scene, 16, 0xffc8e1);
  return { ...sh, update(T) {
    const x = -4 + T * 14; r.g.position.set(x, 0, 14); panicRun(r, T); gb.g.position.set(x - 9.5, 0, 14); gb.ball.rotation.z = -(x - 9.5) / 6; dust(T % 1.2, x - 9, 14); snow(T, x, 0, 12);
    look(camera, x + 9, 4.5, 27, x - 3.5, 5.5, 14, .15, T); sh.focus(x, 0, 14);
    return { popups: P(T, .05, 'GIANT GUMBALL!', '#ff4f9a', .13, true), punch: 0, speed: .9, vignette: .2 };
  } };
});
// 2 low angle – the gumball rolls right over a mailbox toward the camera
S(1.6, 3.2, () => {
  const { sh, scene, snow } = candyTown({ seed: 2, back: false }); const camera = sh.camera; for (let i = 0; i < 12; i++) building(scene, -70 + i * 12.5, -75, 11.5, 14 + (i * 5) % 10, 10, COLS[i % COLS.length]); const gb = gumball(scene, 6); const mb = new THREE.Group(); scene.add(mb); box(mb, .4, 3, .4, 0x555555, 0, 1.5, 0, .05); box(mb, 1.6, 1.4, 2.2, 0x2f7bd8, 0, 3.6, 0, .3); mb.position.set(1.5, 0, 6);
  const r = rico('shock'); scene.add(r.g);
  return { ...sh, update(T) {
    const z = lerp(-40, 12, easeIn(seg(T, 1.6, 3.2)) * .6 + seg(T, 1.6, 3.2) * .4); gb.g.position.set(0, 0, z); gb.ball.rotation.x = z / 6; snow(T, 0, 0, 5);
    mb.scale.y = z > 0 ? .08 : 1; r.g.position.set(-6 + (T - 1.6) * 5, 0, 14); r.g.rotation.y = .8; panicRun(r, T);
    look(camera, 1.5, 1.2, 24, 0, 5.5, 0, z > -6 ? .25 : .05, T); sh.focus(0, 0, 4);
    return { popups: P(T, 1.75, 'RUN!!', '#ffd23a', .13, true), punch: 1.62, speed: .5 };
  } };
});
// 3 mystery – a dark figure with glowing golden shoes pushes the gumball off a hill
S(3.2, 5.2, () => {
  const sh = makeShell({ sky: 0x3a3f6b, fog: [40, 160], sun: .9, hemi: 1.0, shadowSize: 20 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7a5a78);
  const gb = gumball(scene, 6); const f = silhouette(); scene.add(f.g); f.g.rotation.y = Math.PI; const sp = sparkles(scene, 8);
  return { ...sh, update(T) {
    const k = easeIn(seg(T, 3.9, 5.2)); gb.g.position.set(0, 0, -3.5 - k * 14); gb.ball.rotation.x = -k * 14 / 6; f.g.position.set(0, 0, 4.5 - k * 3); pushPose(f, T, k > 0 ? 10 : 0); sp(T, 0, .8, 5, 1.5, .4);
    const c = ease(seg(T, 3.2, 5.2)); look(camera, lerp(4, 2, c), lerp(1.6, 2.6, c), lerp(17, 14, c), 0, 4, 0, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 4.1, 'WHO PUSHED IT?', '#ff2d55', .13, true), punch: 3.22, vignette: .55 };
  } };
});
// 4 In a town where it snows candy – crane down over the sprinkle town
S(5.2, 8.0, () => {
  const { sh, scene, snow } = candyTown({ seed: 4, snowN: 260 }); const camera = sh.camera;
  const ppl = [0, 1, 2, 3, 4].map(i => { const c = randomChar('grin'); c.g.position.set(-12 + i * 6, 0, 6 + (i % 2) * 3); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { cheerPose(c, T + i); c.g.rotation.y = Math.sin(T * 2 + i) * .4; c.head.rotation.x = -.4; });
    snow(T, 0, 0, 6);
    const sw = T > 6.6; const k = ease(seg(T, sw ? 6.6 : 5.2, sw ? 8.0 : 6.6));
    if (!sw) look(camera, 0, lerp(30, 12, k), lerp(44, 34, k), 0, 4, 4, 0, T); else look(camera, lerp(-8, -5, k), 3, lerp(18, 15, k), 0, 6, 6, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 5.3, 'IN A TOWN...', '#ffffff', .13, true, 1.05).concat(P(T, 6.4, 'CANDY SNOW!', '#ff4f9a', .13, true)), punch: sw ? 6.6 : 5.22 };
  } };
});
// 5 lollipops crash into the roofs
S(8.0, 10.2, () => {
  const { sh, scene, snow } = candyTown({ seed: 5, back: false }); const camera = sh.camera;
  const hs = [-8, 0, 8].map((x, i) => { building(scene, x, -4, 7.6, 12 + i * 2, 10, COLS[i + 1]); return 12 + i * 2; });
  const ls = [[-8, 8.5, '#ff4f9a'], [0, 9.0, '#4fc3ff'], [8, 9.4, '#7dff6a']].map(([x, t, c], i) => { const l = lollipop(scene, .9, c); return { l, x, t, top: hs[i] + .8, ry: (i - 1) * .4 }; });
  const r = rico('shock'); r.g.position.set(-3, 0, 10); scene.add(r.g);
  return { ...sh, update(T) {
    ls.forEach(o => { const k = clamp((T - o.t + .6) / .6); o.l.position.set(o.x + (1 - k) * 6, o.top - 1.5 + (1 - k) * 30, -4); o.l.rotation.set(0, o.ry, (1 - k) * .8 + .35 * (o.x > 0 ? -1 : 1)); });
    flailPose(r, T, .6); r.head.rotation.x = -.5; snow(T, 0, 0, 4);
    const sh2 = shake(T, 8.5, .3) + shake(T, 9.0, .3) + shake(T, 9.4, .3);
    const k = ease(seg(T, 8, 10.2)); look(camera, lerp(-5, 4, k), 4, lerp(42, 38, k), 0, 12, -4, sh2, T); sh.focus(0, 0, 0);
    return { popups: P(T, 8.1, 'LOLLIPOPS!', '#ffd23a', .13, true, 1.0).concat(P(T, 9.1, 'BONK!', '#ff4f9a', .13, true)), punch: 9.0 };
  } };
});
// 6 kids sled down a hill of gummy bears
S(10.2, 12.85, () => {
  const { sh, scene, snow } = candyTown({ seed: 6, front: false }); const camera = sh.camera;
  const sl = new THREE.Group(); sl.position.set(0, 6, 0); sl.rotation.z = -.35; scene.add(sl); box(sl, 60, 1, 14, 0xffc8e1, 0, 0, 0, .3);
  const r = rng(6); for (let i = 0; i < 40; i++) { const b = gummyBear(sl, CANDY[i % 6], .8 + r() * .4); b.position.set(-28 + r() * 52, .5, (r() - .5) * 12); b.rotation.set(0, r() * 6, 0); }
  const kids = [0, 1, 2].map(i => { const g = new THREE.Group(); sl.add(g); sled(g, [0xe94b3c, 0x2f7bd8, 0x3dd16b][i]); const c = randomChar('grin'); c.g.rotation.y = Math.PI / 2; c.g.position.set(-.5, -.6, 0); c.legL.rotation.x = c.legR.rotation.x = -1.5; g.add(c.g); return { g, c, i }; });
  return { ...sh, update(T) {
    kids.forEach(({ g, c, i }) => { const x = -26 + ((T - 10.2) * 11 + i * 9) % 46; g.position.set(x, .9, -4 + i * 4); resetPose(c); c.hips.position.y = 1.3; c.legL.rotation.x = c.legR.rotation.x = -1.5; c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6 + Math.sin(T * 10) * .2; });
    snow(T, 0, 0, 0);
    const sw = T > 11.6; const k = ease(seg(T, sw ? 11.6 : 10.2, sw ? 12.85 : 11.6));
    if (!sw) look(camera, lerp(-4, 2, k), 8, 38, 0, 4, 0, 0, T); else look(camera, 22, 3, lerp(10, 7, k), 0, 6, 0, .06, T); sh.focus(0, 0, 0);
    return { popups: P(T, 10.3, 'GUMMY BEAR HILL!', '#7dff6a', .13, true), punch: sw ? 11.6 : 10.22, speed: sw ? .5 : 0 };
  } };
});
// 7 the snowplow eats its way through the street
S(12.85, 15.6, () => {
  const { sh, scene, snow } = candyTown({ seed: 7 }); const camera = sh.camera; const pl = snowplow(scene); const r = rng(7);
  const piles = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); g.position.set(-8 + i * 5, 0, 14); scene.add(g); for (let j = 0; j < 10; j++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.6, 8, 6), M(CANDY[(i + j) % 7])); m.position.set((r() - .5) * 3, r() * 1.6, (r() - .5) * 3); g.add(m); } piles.push(g); }
  return { ...sh, update(T) {
    const x = -16 + (T - 12.85) * 9; pl.g.position.set(x, 0, 14); pl.up.rotation.z = Math.abs(Math.sin(T * 9)) * .7; piles.forEach(p => { const d = p.position.x - (x + 6); p.scale.setScalar(d < 0 ? Math.max(0, 1 + d / 1.5) : 1); });
    snow(T, x, 0, 12);
    const sw = T > 14.0; const k = ease(seg(T, sw ? 14 : 12.85, sw ? 15.6 : 14));
    if (!sw) look(camera, x + 4, 5, 32, x + 2, 3, 14, 0, T); else look(camera, x + 16, 2.5, lerp(20, 18, k), x + 5, 2.5, 14, .05, T); sh.focus(x, 0, 14);
    return { popups: P(T, 13.1, 'SNOWPLOW?!', '#ffa726', .13, true, .9).concat(P(T, 14.0, 'NOM NOM!', '#ff4f9a', .13, true)), punch: sw ? 14.0 : 12.87 };
  } };
});
// 8 Doctor Drill – richest man in town, coins raining
S(15.6, 19.15, () => {
  const { sh, scene, snow } = candyTown({ seed: 8, snowN: 60 }); const camera = sh.camera; const d = drill('grin'); d.g.position.set(0, 0, 8); scene.add(d.g); const cn = coins(scene, 40); const sp = sparkles(scene, 10);
  const pile = new THREE.Group(); scene.add(pile); const r = rng(9); for (let i = 0; i < 50; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .14, 14), GOLD()); const a = r() * 6.3, rr = Math.sqrt(r()) * 4; m.position.set(Math.cos(a) * rr - 6, (1 - rr / 4) * 2.5, Math.sin(a) * rr + 6); m.rotation.set(r() * 3, 0, r() * 3); pile.add(m); }
  return { ...sh, update(T) {
    idlePose(d, T, .2); d.armR.rotation.z = 2.5; d.tool.bit.rotation.y = T * 40; d.armL.rotation.z = -.4 - Math.abs(Math.sin(T * 3)) * .6; cn(T, 0, 7); sp(T, 0, 5, 9, 4, 3); snow(T, 0, 0, 6);
    const sw = T > 17.4; const k = ease(seg(T, sw ? 17.4 : 15.6, sw ? 19.15 : 17.4));
    if (!sw) look(camera, lerp(3, 1, k), 6.5, lerp(22, 18, k), 0, 4.4, 8, 0, T); else look(camera, lerp(-9, -6, k), 4, 24, -2, 4.5, 7, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 16.0, 'DOCTOR DRILL', '#4fc3ff', .13, true, 1.8).concat(P(T, 17.84, 'RICHEST MAN IN TOWN!', '#ffd23a', .13, true)), punch: sw ? 17.4 : 15.62 };
  } };
});
// 9 the golden tooth house
S(19.15, 22.0, () => {
  const { sh, scene, snow } = candyTown({ seed: 9, back: false }); const camera = sh.camera; const th = toothHouse(scene, 1); th.position.set(0, 0, -6); const d = drill('grin'); d.g.position.set(4, 0, 4); scene.add(d.g); const sp = sparkles(scene, 14);
  return { ...sh, update(T) {
    idlePose(d, T, .2); d.armL.rotation.z = -2.4 + Math.sin(T * 10) * .3; sp(T, 0, 12, -1, 9, 6); snow(T, 0, 0, 2);
    const k = ease(seg(T, 19.15, 22)); look(camera, lerp(-10, 6, k), lerp(4, 9, k), lerp(34, 30, k), 0, 9, -4, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 20.0, 'GOLDEN TOOTH HOUSE!', '#ffd23a', .13, true), punch: 19.17 };
  } };
});
// 10 CTA comment – Rico licks a giant lollipop and points at the viewer
S(22.0, 24.2, () => {
  const { sh, scene, snow } = candyTown({ seed: 10 }); const camera = sh.camera; const r = rico('love'); r.g.position.set(0, 0, 8); scene.add(r.g); const l = lollipop(r.armL, .45, '#ff4f9a'); l.position.set(0, -2.3, .4);
  return { ...sh, update(T) {
    pointPose(r, T); r.armL.rotation.x = -1.0; r.armL.rotation.z = .3; snow(T, 0, 0, 6);
    const k = ease(seg(T, 22, 24.2)); look(camera, lerp(-3, 2, k), 6.2, lerp(21, 18, k), 0, 4.0, 8, 0, T); sh.focus(0, 0, 8);
    return { cta: { kind: 'comment', t0: 22.04, text: 'COMMENT "CANDY"', sub: 'would you eat it all?' }, popups: P(T, 22.32, 'CANDY!', '#ff4f9a', .13, true), punch: 22.02 };
  } };
});
// 11 Rico builds the biggest candy snowman ever
S(24.2, 27.5, () => {
  const { sh, scene, snow } = candyTown({ seed: 11 }); const camera = sh.camera; const r = rico('determined'); r.g.position.set(-4.5, 0, 8); scene.add(r.g); const sm = candySnowman(scene); sm.g.position.set(1.5, 0, 6);
  return { ...sh, update(T) {
    const g = easeOut(seg(T, 24.3, 26.6)); sm.g.scale.setScalar(.4 + g * 1.0); sm.balls.forEach((b, i) => b.ball.rotation.y = T * (i + 1)); pushPose(r, T); r.g.rotation.y = .6; r.armL.rotation.x = -1.5 + Math.sin(T * 9) * .3; snow(T, 0, 0, 6);
    const sw = T > 25.9; const k = ease(seg(T, sw ? 25.9 : 24.2, sw ? 27.5 : 25.9));
    if (!sw) look(camera, lerp(-8, -5, k), 5, lerp(20, 17, k), -2, 5, 7, 0, T); else look(camera, lerp(6, 4, k), lerp(3, 6, k), 24, 0, 7, 6, 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 24.3, 'RICO', '#ff7f50', .13, true, 1.1).concat(P(T, 25.5, 'BIGGEST SNOWMAN!', '#4fc3ff', .13, true)), punch: sw ? 25.9 : 24.22 };
  } };
});
// 12 he rolls a gumball bigger than a bus
S(27.5, 29.95, () => {
  const { sh, scene, snow } = candyTown({ seed: 12 }); const camera = sh.camera; const bus = new THREE.Group(); scene.add(bus); vehicle(bus, 0xf2c230, 14, true); bus.position.set(4, 0, 4);
  const gb = gumball(scene, 6); const r = rico('determined'); r.g.rotation.y = Math.PI / 2; scene.add(r.g);
  return { ...sh, update(T) {
    const x = -14 + (T - 27.5) * 3.2; gb.g.position.set(x, 0, 13); gb.ball.rotation.z = -x / 6; r.g.position.set(x - 7.6, 0, 13); pushPose(r, T, 8); snow(T, 0, 0, 8);
    const k = ease(seg(T, 27.5, 29.95)); look(camera, lerp(-14, -4, k), 6, 40, -3, 5, 9, 0, T); sh.focus(-3, 0, 9);
    return { popups: P(T, 28.5, 'BIGGER THAN A BUS!', '#ffd23a', .13, true), punch: 27.52 };
  } };
});
// 13 top of Sugar Hill – somebody hidden behind the gumball gives it a push
S(29.95, 33.1, () => {
  const { sh, scene, snow } = candyTown({ seed: 13, front: false, trees: false }); const camera = sh.camera; const hy = hill(scene);
  const sg = sign('SUGAR HILL', 8, 1.8, '#ff4f9a', '#ffffff'); sg.position.set(-7, hy(-7, 6) + 3.5, 6); scene.add(sg); const post = box(scene, .3, 3, .3, 0x8d6e63, -7, hy(-7, 6) + 1.5, 6, .05);
  const gb = gumball(scene, 6); const r = rico('happy'); scene.add(r.g); const f = silhouette(); scene.add(f.g);
  return { ...sh, update(T) {
    const k = easeIn(seg(T, 32.24, 33.1)); const gx = 0 + k * 18; gb.g.position.set(gx, hy(gx, 0) - .6 - k * 3, 0); gb.ball.rotation.z = -gx / 6;
    r.g.position.set(-4, hy(-4, 6), 6); if (T < 32.24) { idlePose(r, T, .3); r.armR.rotation.z = 2.4; r.setFace('happy'); } else { flailPose(r, T); r.setFace('shock'); }
    const fx = -7.5 + ease(seg(T, 31.4, 32.24)) * 1.3 + k * 2; f.g.position.set(fx, hy(fx, 0), 0); f.g.rotation.y = Math.PI / 2; f.g.visible = T > 31.3; pushPose(f, T, T > 31.4 ? 9 : 0);
    snow(T, 0, 8, 0);
    const sw = T > 31.48; const c = ease(seg(T, sw ? 31.48 : 29.95, sw ? 33.1 : 31.48));
    if (!sw) look(camera, lerp(-20, -14, c), 16, 30, -2, 13, 2, 0, T); else look(camera, -18, 15, 20, lerp(-5, 2, c), 13, 0, shake(T, 32.24, .25), T); sh.focus(0, 10, 0);
    return { popups: P(T, 30.68, 'SUGAR HILL', '#ff4f9a', .13, true, 1.5).concat(P(T, 32.24, 'PUSH!', '#ff2d55', .13, true)), punch: T > 32.24 ? 32.24 : sw ? 31.48 : 29.97, vignette: sw ? .3 : 0 };
  } };
});
// 14 the giant gumball chases Rico through the whole town
S(33.1, 36.9, () => {
  const { sh, scene, snow } = candyTown({ seed: 14 }); const camera = sh.camera; const gb = gumball(scene, 6); const r = rico('shock'); scene.add(r.g); r.g.rotation.y = Math.PI / 2; const dust = dustSystem(scene, 16, 0xffc8e1);
  return { ...sh, update(T) {
    const x = (T - 33.1) * 13; r.g.position.set(x, 0, 14); panicRun(r, T); const gx = x - 8.5 + Math.sin(T * 2) * .5; gb.g.position.set(gx, 0, 14); gb.ball.rotation.z = -gx / 6; dust(T % 1.2, gx, 14); snow(T, x, 0, 12);
    const sw = T > 35.0; if (!sw) look(camera, x + 14, 3.5, 17, x - 2, 5, 14, .12, T); else look(camera, x - 2, 5, 31, x - 3, 5, 14, .1, T); sh.focus(x, 0, 14);
    return { popups: P(T, 34.4, 'RUN, RICO!', '#ffd23a', .13, true, 1.5).concat(P(T, 36.0, 'WHOLE TOWN!', '#4fc3ff', .13, true)), punch: sw ? 35.0 : 33.12, speed: .9 };
  } };
});
// 15 it flattens a lemonade stand
S(36.9, 38.6, () => {
  const { sh, scene, snow } = candyTown({ seed: 15 }); const camera = sh.camera; const ls = lemonadeStand(scene); ls.position.set(0, 0, 8); const v = randomChar('shock'); scene.add(v.g); const gb = gumball(scene, 6); const sp = confettiSystem(scene, 30, new THREE.Vector3(0, 3, 8), [0xfff176, 0xffe066, 0xffffff]);
  return { ...sh, update(T) {
    const gx = -20 + (T - 36.9) * 22; gb.g.position.set(gx, 0, 8); gb.ball.rotation.z = -gx / 6; const hit = gx > -6; ls.scale.y = hit ? .07 : 1; sp(hit ? (T - 37.55) : -1); snow(T, 0, 0, 6);
    const vu = easeOut(seg(T, 37.3, 37.9)); v.g.position.set(1 + vu * 6, Math.sin(vu * Math.PI) * 4, 11); flailPose(v, T);
    const k = ease(seg(T, 36.9, 38.6)); look(camera, lerp(5, 8, k), 5, 40, 0, 5, 8, shake(T, 37.6, .4), T); sh.focus(0, 0, 8);
    return { popups: P(T, 37.6, 'SPLAT!', '#ffd23a', .13, true), punch: hit ? 37.6 : 36.92 };
  } };
});
// 16 it bounces off an ice cream truck
S(38.6, 41.45, () => {
  const { sh, scene, snow } = candyTown({ seed: 16 }); const camera = sh.camera; const tr = iceTruck(scene); tr.position.set(0, 0, 10); const gb = gumball(scene, 6); const sc = confettiSystem(scene, 24, new THREE.Vector3(0, 9, 10), [0xffafcc, 0xfff0f5, 0x8d5524, 0x7dff6a]);
  return { ...sh, update(T) {
    let gx, gy = 0; if (T < 39.5) gx = -22 + (T - 38.6) * 16; else { const u = (T - 39.5); gx = -7.6 + u * 11; gy = Math.max(0, u * 16 - u * u * 9); }
    gb.g.position.set(gx, gy, 10); gb.ball.rotation.z = -gx / 6; tr.rotation.x = T > 39.5 ? Math.sin((T - 39.5) * 14) * .12 * Math.exp(-(T - 39.5) * 2) : 0; sc(T > 39.5 ? T - 39.5 : -1); snow(T, 0, 0, 8);
    const sw = T > 40.1; const k = ease(seg(T, sw ? 40.1 : 38.6, sw ? 41.45 : 40.1));
    if (!sw) look(camera, lerp(-6, -3, k), 5, 42, -3, 6, 10, shake(T, 39.5, .4), T); else look(camera, 18, 3, lerp(26, 22, k), 4, 9, 10, 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 39.5, 'BOING!', '#4fc3ff', .13, true), punch: sw ? 40.1 : T > 39.5 ? 39.5 : 38.62 };
  } };
});
// 17 and smashes right through the candy shop
S(41.45, 43.75, () => {
  const { sh, scene, snow } = candyTown({ seed: 17, back: false }); const camera = sh.camera; const cs = candyShop(scene, 0, -2); const gb = gumball(scene, 6); const cf = confettiSystem(scene, 40, new THREE.Vector3(0, 6, 2));
  return { ...sh, update(T) {
    const gz = -20 + (T - 41.45) * 18; gb.g.position.set(0, 0, gz); gb.ball.rotation.x = gz / 6; cs.blow(Math.max(0, T - 41.9) * .9); cf(T > 41.9 ? T - 41.9 : -1); snow(T, 0, 0, 10);
    const sw = T > 42.8; const k = ease(seg(T, sw ? 42.8 : 41.45, sw ? 43.75 : 42.8));
    if (!sw) look(camera, lerp(-8, -5, k), 6, 36, 0, 8, 0, shake(T, 41.9, .5), T); else look(camera, 14, 4, 26, 0, 6, 8, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 41.9, 'CRASH!', '#ff4f9a', .13, true), punch: sw ? 42.8 : T > 41.9 ? 41.9 : 41.47 };
  } };
});
// 18 CTA follow – Rico runs toward the camera and points, gumball behind
S(43.75, 46.45, () => {
  const { sh, scene, snow } = candyTown({ seed: 18, back: false }); const camera = sh.camera; for (let i = 0; i < 10; i++) building(scene, -56 + i * 12.5, -50, 11.5, 14 + (i * 5) % 10, 10, COLS[(i + 2) % COLS.length]); const gb = gumball(scene, 6); const r = rico('grin'); scene.add(r.g);
  return { ...sh, update(T) {
    const z = 2 + (T - 43.75) * 6; r.g.position.set(0, 0, z); runPose(r, T * 14, 1); r.armR.rotation.x = -1.6; r.armR.rotation.z = 0; gb.g.position.set(-1, 0, z - 14); gb.ball.rotation.x = (z - 14) / 6; snow(T, 0, 0, z);
    look(camera, 2, 5.5, z + 15, 0, 5, z, .08, T); sh.focus(0, 0, z);
    return { cta: { kind: 'follow', t0: 43.8, text: 'FOLLOW NOW!', sub: 'part 2 is even sweeter' }, popups: P(T, 45.56, 'SWEETER!', '#ff4f9a', .13, true), punch: 43.77, speed: .4 };
  } };
});
// 19 Rico dives into a mountain of marshmallows
S(46.45, 49.3, () => {
  const { sh, scene, snow } = candyTown({ seed: 19 }); const camera = sh.camera; marshPile(scene, 4, 8); const r = rico('shock'); scene.add(r.g); const cf = confettiSystem(scene, 24, new THREE.Vector3(4, 7, 8), [0xffffff, 0xffc8e1]);
  return { ...sh, update(T) {
    const u = seg(T, 47.2, 48.2); if (T < 47.2) { r.g.position.set(-10 + (T - 46.45) * 8, 0, 9); r.g.rotation.set(0, Math.PI / 2, 0); panicRun(r, T); } else { r.g.position.set(-4 + u * 8, Math.sin(u * Math.PI) * 6 + u * 2, 9 - u); r.g.rotation.set(0, Math.PI / 2, 0); r.g.rotation.z = -u * 1.4; diveRot(r, 0); r.g.visible = u < .95; }
    cf(T > 48.15 ? T - 48.15 : -1); snow(T, 0, 0, 8);
    const sw = T > 48.0; const k = ease(seg(T, sw ? 48 : 46.45, sw ? 49.3 : 48));
    if (!sw) look(camera, lerp(-6, -2, k), 4, 28, -2, 4.5, 8, 0, T); else look(camera, 14, 5, lerp(32, 28, k), 4, 5, 8, shake(T, 48.15, .3), T); sh.focus(0, 0, 8);
    return { popups: P(T, 48.56, 'MARSHMALLOWS!', '#ffffff', .13, true), punch: sw ? 48.0 : 46.47 };
  } };
});
// 20 the gumball jumps right over him (slow motion), Rico pops out
S(49.3, 51.4, () => {
  const { sh, scene, snow } = candyTown({ seed: 20 }); const camera = sh.camera; marshPile(scene, 0, 8); const gb = gumball(scene, 6); const r = rico('shock'); scene.add(r.g);
  return { ...sh, update(T) {
    const u = seg(T, 49.4, 51.2); const gx = lerp(-22, 22, u); gb.g.position.set(gx, Math.sin(u * Math.PI) * 13, 8); gb.ball.rotation.z = -gx / 6;
    const p = easeOut(seg(T, 50.7, 51.0)); r.g.position.set(0, 2 + p * 4, 9); idlePose(r, T, .2); r.setFace(T > 50.9 ? 'grin' : 'shock'); r.g.visible = T > 50.7;
    snow(T, 0, 0, 8);
    const k = ease(seg(T, 49.3, 51.4)); look(camera, lerp(-4, 4, k), 2, 44, 0, 10, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 50.0, 'WHOOSH!', '#4fc3ff', .13, true), punch: 49.32, speed: .5 };
  } };
});
// 21 up on the hill there are footprints... golden footprints
S(51.4, 55.55, () => {
  const { sh, scene, snow } = candyTown({ seed: 21, front: false, trees: false, sky: 0x8a7fb8, sun: 1.3, hemi: 1.0, snowN: 70 }); const camera = sh.camera; const hy = hill(scene); const fs = footprints(scene, hy, 8); const sp = sparkles(scene, 10);
  return { ...sh, update(T) {
    const glow = .6 + Math.sin(T * 6) * .4; fs.forEach((f, i) => f.scale.set(1, 1, 1 + (T > 53.96 ? .15 * Math.sin(T * 8 + i) : 0)));
    sp(T, -.6, hy(0, 2) + 1, 2, 2, .8); snow(T, 0, 8, 0);
    const sw = T > 53.5; const k = ease(seg(T, sw ? 53.5 : 51.4, sw ? 55.55 : 53.5));
    if (!sw) look(camera, 6, hy(0, 10) + lerp(9, 5, k), lerp(22, 16, k), 0, hy(0, 4), lerp(6, 2, k), 0, T); else look(camera, lerp(1.5, .5, k), hy(0, 6) + 2.4, lerp(10, 7.5, k), -.6, hy(0, 3), 2.5, 0, T);
    sh.focus(0, 8, 0);
    return { popups: P(T, 52.96, 'FOOTPRINTS...', '#ffffff', .13, true, 1.04).concat(P(T, 54.0, 'GOLDEN?!', '#ffd23a', .13, true)), punch: sw ? 53.5 : 51.42, vignette: .5 };
  } };
});
// 22 It was Doctor Drill! – reveal with spinning golden drill
S(55.55, 57.25, () => {
  const { sh, scene, snow } = candyTown({ seed: 22, sky: 0x8a7fb8, sun: 1.6, hemi: 1.1, snowN: 80 }); const camera = sh.camera; const d = drill('angry'); d.g.position.set(0, 0, 8); scene.add(d.g); const sp = sparkles(scene, 8);
  return { ...sh, update(T) {
    idlePose(d, T, .2); d.armR.rotation.z = 2.6 + Math.sin(T * 30) * .05; d.tool.bit.rotation.y = T * 60; d.armL.rotation.z = -.5; sp(T, 0, .6, 9, 1.5, .3); snow(T, 0, 0, 6);
    const k = easeOut(seg(T, 55.55, 56.3)); look(camera, 0, lerp(3, 6.6, k), lerp(30, 17, k), 0, lerp(3, 4.3, k), 8, shake(T, 55.6, .3), T); sh.focus(0, 0, 8);
    return { popups: P(T, 56.12, 'DOCTOR DRILL!', '#ff2d55', .13, true), punch: 55.57, vignette: .35 };
  } };
});
// 23 more candy crashes = more broken teeth = more money (coins rain, patients line up)
S(57.25, 61.2, () => {
  const { sh, scene, snow } = candyTown({ seed: 23, back: false, snowN: 80 }); const camera = sh.camera; const th = toothHouse(scene, .9); th.position.set(6, 0, -8); const d = drill('grin'); d.g.position.set(-4, 0, 6); scene.add(d.g); const cn = coins(scene, 40);
  const ppl = [0, 1, 2, 3, 4].map(i => { const c = randomChar(i % 2 ? 'tired' : 'shock'); c.g.position.set(-14 + i * 4, 0, 1 + i * .3); c.g.rotation.y = Math.PI / 2 - .3; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    rubPose(d, T); d.tool.g.visible = false; cn(T, -4, 6); ppl.forEach((c, i) => cheekPose(c, T + i)); snow(T, 0, 0, 4);
    const sw = T > 59.2; const k = ease(seg(T, sw ? 59.2 : 57.25, sw ? 61.2 : 59.2));
    if (!sw) look(camera, lerp(-7, -4, k), 6, lerp(22, 19, k), -4, 5.5, 6, 0, T); else look(camera, lerp(-20, -14, k), 6, 22, -4, 4, 2, 0, T); sh.focus(-4, 0, 4);
    return { popups: P(T, 58.88, 'BROKEN TEETH...', '#ffffff', .13, true, 1.2).concat(P(T, 60.08, '...MORE MONEY!', '#7dff6a', .13, true)), punch: sw ? 59.2 : 57.27 };
  } };
});
// 24 the gumball rolls straight back – into his golden tooth house
S(61.2, 65.5, () => {
  const { sh, scene, snow } = candyTown({ seed: 24, back: false }); const camera = sh.camera; const th = toothHouse(scene, 1); th.position.set(0, 0, -8); const gb = gumball(scene, 6); const d = drill('shock'); scene.add(d.g); const cf = confettiSystem(scene, 50, new THREE.Vector3(0, 10, -4), [0xffd23a, 0xffe680, 0xffffff, 0xff4f9a]);
  return { ...sh, update(T) {
    const gz = lerp(40, -1, seg(T, 61.2, 65.1)); gb.g.position.set(0, 0, gz); gb.ball.rotation.x = gz / 6;
    const hit = T > 65.1; th.rotation.x = hit ? -ease(seg(T, 65.1, 65.5)) * .35 : 0; th.position.y = hit ? -ease(seg(T, 65.1, 65.5)) * 2 : 0; cf(hit ? T - 65.1 : -1);
    d.g.position.set(-5 - seg(T, 62.5, 65) * 10, 0, 6); d.g.rotation.y = T > 62.5 ? -Math.PI / 2 : 0; if (T > 62.5) panicRun(d, T, 15); else flailPose(d, T); d.tool.g.visible = false; snow(T, 0, 0, 6);
    const sw = T > 63.2; const k = ease(seg(T, sw ? 63.2 : 61.2, sw ? 65.5 : 63.2));
    if (!sw) look(camera, lerp(14, 10, k), 4, lerp(26, 22, k), 0, 6, 6, 0, T); else look(camera, -16, 6, 30, 0, 8, -2, shake(T, 65.1, .6), T); sh.focus(0, 0, -2);
    return { popups: P(T, 62.0, 'NOOO!', '#ff2d55', .13, true, 2.0).concat(P(T, 64.4, 'BULLSEYE!', '#ffd23a', .13, true)), punch: hit ? 65.1 : sw ? 63.2 : 61.22 };
  } };
});
// 25 end – tooth house knocked over, gumball stuck in it, Drill dazed, Rico cheers on top
S(65.5, 71.0, () => {
  const { sh, scene, snow } = candyTown({ seed: 25, back: false }); const camera = sh.camera; const th = toothHouse(scene, 1); th.position.set(0, -2, -8); th.rotation.x = -.35; th.rotation.z = .12;
  const gb = gumball(scene, 6); gb.g.position.set(0, 0, 0); const r = rico('grin'); r.g.position.set(0, 12, 0); scene.add(r.g); const d = drill('tired'); d.g.position.set(-7, 0, 7); scene.add(d.g); const cn = coins(scene, 20); const sp = sparkles(scene, 8);
  return { ...sh, update(T) {
    cheerPose(r, T); r.g.position.y = 12 - 2 + 2; idlePose(d, T, .2); d.tool.g.visible = false; d.g.rotation.z = Math.sin(T * 3) * .08; d.head.rotation.z = Math.sin(T * 4) * .2; sp(T, -7, 7.8, 7, 1, .3); cn(T, 0, 2); snow(T, 0, 0, 4);
    const u = ease(seg(T, 65.5, 71)); look(camera, lerp(-6, 4, u), 11, lerp(44, 40, u), 0, 11, 2, 0, T); sh.focus(0, 0, 2);
    return { endcard: T - 66.4, popups: P(T, 65.6, 'CANDY SNOW DAY?', '#ff4f9a', .3, false, 3.4), punch: 65.52 };
  } };
});
