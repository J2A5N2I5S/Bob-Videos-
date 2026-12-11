// =====================================================================
// RC32 – In a town where the oldest person must race the youngest every year (Grandpa Hank, 101, with a rocket walker vs. baby Bella, 8 months, on a tiny skateboard – twist: Bella falls asleep and wins by a nose, Hank sweeps the town). Timed to rc32/words.json (voice atempo 1.15)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, dustSystem, checkerTex } from '../kit.js';

export const TOTAL = 68.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;

// ---------- characters ----------
function hank(f = 'determined', band = true) {
  const c = makeChar({ skin: SKINS.pale, shirt: 0x6f9a74, sleeve: 0x6f9a74, pants: 0x6d4c41, hair: 'bald', glasses: true, mustache: true, face: f, shoes: 0xffffff });
  [-1, 1].forEach(s => box(c.head, .25, .5, .9, 0xf2f2f2, s * .68, 1.0, -.15, .1)); // white side hair
  box(c.head, .9, .4, .3, 0xf2f2f2, 0, .3, .68, .1); // beard
  if (band) box(c.head, 1.38, .22, 1.38, 0xe63946, 0, 1.18, 0, .06);
  const bib = sign('101', 1.3, .9, '#ffffff', '#e63946', { border: '#e63946' }); bib.position.set(0, 1.1, .56); bib.scale.z = .3; c.torso.add(bib);
  return c;
}
function bella(f = 'grin') {
  const c = makeChar({ skin: SKINS.light, shirt: 0xffb6d9, sleeve: 0xffb6d9, pants: 0xffffff, hair: 'bald', face: f, shoes: 0xffb6d9 });
  const curl = new THREE.Mesh(new THREE.TorusGeometry(.2, .07, 6, 12, 5), M(0xf2c26b)); curl.position.set(0, 1.45, .2); c.head.add(curl);
  box(c.head, .5, .12, .1, 0xff5fa2, 0, .45, .7, .04); const ring = new THREE.Mesh(new THREE.TorusGeometry(.18, .05, 6, 14), M(0xff5fa2)); ring.position.set(0, .4, .78); c.head.add(ring); c.paci = ring;
  box(c.head, .7, .35, .1, 0xff5fa2, .35, 1.42, .3, .08); // bow
  return c;
}
function sitPose(c, T = 0, wob = 1) { resetPose(c); c.hips.position.y = 1.05; c.legL.rotation.x = -1.4; c.legR.rotation.x = -1.4; c.legL.rotation.z = .15; c.legR.rotation.z = -.15; c.armL.rotation.z = -.5 - Math.sin(T * 6) * .2 * wob; c.armR.rotation.z = .5 + Math.sin(T * 6) * .2 * wob; c.head.rotation.z = Math.sin(T * 3) * .08 * wob; }
function sleepPose(c, T) { sitPose(c, T, 0); c.setFace('sleep'); c.head.rotation.z = .45; c.head.rotation.x = .25; c.armL.rotation.z = -.2; c.armR.rotation.z = .2; c.hips.rotation.x = .15; }
function boardRig(scene, face = 'grin') {
  const rig = new THREE.Group(); scene.add(rig);
  const deck = box(rig, 1.3, .18, 2.8, 0x8e44ad, 0, .55, 0, .08); box(rig, 1.32, .02, 2.82, 0x1b1b1b, 0, .65, 0, .02);
  [[-.5, 1], [.5, 1], [-.5, -1], [.5, -1]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .25, 12), M(0x7dff6a)); w.rotation.z = HALF; w.position.set(x, .24, z); w.castShadow = true; rig.add(w); });
  const b = bella(face); b.g.scale.setScalar(.5); b.g.position.y = .6; rig.add(b.g);
  return { rig, b };
}
function walker(parent, rockets = 0) {
  const g = new THREE.Group(); parent.add(g); const al = M(0xb8c0c8, { metalness: .6, roughness: .3 });
  const tube = (x, y, z, h, rx = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, h, 8), al); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; g.add(m); return m; };
  [[-1.2, .6], [1.2, .6], [-1.2, -.6], [1.2, -.6]].forEach(([x, z]) => { tube(x, 1.55, z, 3.1); const ball = new THREE.Mesh(new THREE.SphereGeometry(.24, 10, 8), M(0xd7f542)); ball.position.set(x, .2, z); g.add(ball); });
  [-1.2, 1.2].forEach(x => { tube(x, 3.1, 0, 1.3, HALF); box(g, .3, .3, .7, 0x333333, x, 3.15, -.2, .1); });
  tube(0, 2.6, .6, 2.4, 0, HALF); tube(0, 1.2, .6, 2.4, 0, HALF);
  const rk = new THREE.Group(); g.add(rk); const flames = [];
  [-1.45, 1.45].forEach(x => { const r = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 2.2, 14), M(0xe63946, { metalness: .3, roughness: .4 })); r.rotation.x = HALF; r.position.set(x, 2.2, -.3); r.castShadow = true; rk.add(r); const nose = new THREE.Mesh(new THREE.ConeGeometry(.35, .7, 14), M(0xffffff)); nose.rotation.x = HALF; nose.position.set(x, 2.2, 1.1); rk.add(nose); const fin = box(rk, .08, .7, .6, 0xffd23a, x + (x > 0 ? .3 : -.3), 2.2, -1.1, .03);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(.33, 2.4, 12), new THREE.MeshBasicMaterial({ color: 0xffa31a, transparent: true, opacity: .9 })); fl.rotation.x = -HALF; fl.position.set(x, 2.2, -2.6); rk.add(fl); const fi = new THREE.Mesh(new THREE.ConeGeometry(.18, 1.4, 10), new THREE.MeshBasicMaterial({ color: 0xfff3a0 })); fi.rotation.x = -HALF; fi.position.set(x, 2.2, -2.0); rk.add(fi); flames.push(fl, fi); });
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .15, 14), new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: .4 })); btn.position.set(1.2, 3.35, .2); g.add(btn);
  const light = new THREE.PointLight(0xff9a30, 0, 25); light.position.set(0, 2.2, -3); g.add(light);
  g.userData.btn = btn;
  g.userData.setRockets = (k) => { rk.visible = k > .02; rk.scale.setScalar(Math.max(.02, k)); };
  g.userData.setFlame = (k, T = 0) => { flames.forEach((f, i) => { f.visible = k > .02; const fl = 1 + Math.sin(T * 60 + i) * .15; f.scale.set(1, 1, 1); f.scale.y = Math.max(.02, k * fl); f.position.z = i % 2 ? -1.4 - .6 * k : -1.4 - 1.2 * k * fl; }); light.intensity = k * 120; };
  g.userData.setRockets(rockets); g.userData.setFlame(0);
  return g;
}
// Hank holding his walker (walker in front, +z)
function hankRig(scene, f = 'determined', rockets = 1) {
  const rig = new THREE.Group(); scene.add(rig); const h = hank(f); rig.add(h.g); const w = walker(rig, rockets); w.position.set(0, 0, 2.2); return { rig, h, w };
}
function holdPose(h, T, k = 0) { resetPose(h); h.armL.rotation.x = -1.15; h.armR.rotation.x = -1.15; h.hips.rotation.x = .12; h.hips.position.y = 2 + Math.sin(T * 3) * .03; h.head.rotation.x = -.05; }
function walkPose(h, T, k = .5) { runPose(h, T * 7, k); h.armL.rotation.x = -1.15; h.armR.rotation.x = -1.15; }
function flyPose(h, T) { resetPose(h); h.hips.position.y = 2.6; h.hips.rotation.x = .45; h.armL.rotation.x = -1.6; h.armR.rotation.x = -1.6; h.legL.rotation.x = .9 + Math.sin(T * 30) * .25; h.legR.rotation.x = .7 - Math.sin(T * 30) * .25; h.head.rotation.x = -.35; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.armR.rotation.z = .1 + Math.sin(T * 8) * .05; }
function shockPose(c, T) { idlePose(c, T, .2); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; }
function mabel(f = 'tired') { const c = makeChar({ skin: SKINS.tan, shirt: 0x9b6bd6, pants: 0x5a3825, hair: 'bun', hairColor: 0xdddddd, glasses: true, face: f, dress: 0x9b6bd6 }); return c; }
function broom(parent, s = 1) { const g = new THREE.Group(); parent.add(g); const st = new THREE.Mesh(new THREE.CylinderGeometry(.09 * s, .09 * s, 5 * s, 8), M(0xb07a3a)); st.position.y = 0; st.castShadow = true; g.add(st); box(g, 1.3 * s, .9 * s, .45 * s, 0xe6c35c, 0, -2.8 * s, 0, .1); return g; }
function sweepPose(c, T) { resetPose(c); const s = Math.sin(T * 6); c.armL.rotation.x = -.9 + s * .3; c.armR.rotation.x = -.7 + s * .3; c.armL.rotation.z = .5; c.armR.rotation.z = -.3; c.hips.rotation.y = s * .2; c.hips.rotation.x = .2; }
function fanC(f) { return randomChar(f ?? pick(['happy', 'grin', 'shock'])); }

// ---------- props ----------
function carrot(parent, s = 1) { const g = new THREE.Group(); parent.add(g); const gold = M(0xffc928, { metalness: .75, roughness: .25, emissive: 0x553300, emissiveIntensity: .3 }); const c = new THREE.Mesh(new THREE.ConeGeometry(.6 * s, 2.6 * s, 14), gold); c.rotation.x = Math.PI; c.castShadow = true; g.add(c); [-.25, 0, .25].forEach((x, i) => { const l = box(g, .18 * s, 1.1 * s, .18 * s, 0x3dd16b, x * s, 1.6 * s, 0, .05); l.rotation.z = x * 1.2; }); return g; }
function sparkles(scene, n = 40, col = [0xffe066, 0xffffff, 0xff8fe0, 0x8fe3ff]) {
  const r = rng(n * 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.25 + r() * .25, 0), new THREE.MeshBasicMaterial({ color: col[i % col.length] })); scene.add(m); ps.push({ m, a: r() * 6.28, rr: 1 + r() * 3, h: r() * 6, sp: 1 + r() * 2 }); }
  return (T, x, y, z, k = 1) => ps.forEach(p => { p.m.visible = k > 0; const a = p.a + T * p.sp * 2; p.m.position.set(x + Math.cos(a) * p.rr * k, y + ((p.h + T * p.sp * 2) % 6) * k, z + Math.sin(a) * p.rr * k); p.m.rotation.set(T * 3, T * 4, 0); p.m.scale.setScalar(k); });
}
function sparkTrail(scene, n = 40) { const r = rng(41); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.18, .18, .18), new THREE.MeshBasicMaterial({ color: i % 3 ? 0xffd23a : 0xff7a1a })); scene.add(m); ps.push({ m, v: new THREE.Vector3((r() - .5) * 6, 2 + r() * 5, (r() - .5) * 6), o: r() }); } return (T, x, y, z, dirx = -1, on = true) => ps.forEach(p => { const u = (T * 1.6 + p.o) % 1; p.m.visible = on; p.m.position.set(x + dirx * u * 6 + p.v.x * u * .5, y + p.v.y * u - 6 * u * u, z + p.v.z * u); }); }
function zzz(scene) { const tex = canvasTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.font = `700 110px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#1b2a6b'; g.strokeText('Z', 64, 66); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 66); }); const zs = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); scene.add(s); return s; }); return (T, x, y, z, on = true) => zs.forEach((s, i) => { const u = (T * .7 + i / 3) % 1; s.visible = on; s.position.set(x + u * 1.5 + Math.sin(u * 6) * .3, y + u * 2.5, z); s.scale.setScalar((.4 + u * .9)); s.material.opacity = 1 - u * .6; }); }
function trash(scene, n, x0, x1, z0, z1, seed = 3) { const r = rng(seed); const cols = [0x9aa0a8, 0x6d4c41, 0xe8e2d4, 0x3fae6a, 0xe63946, 0x4f7fd9]; for (let i = 0; i < n; i++) { const m = box(scene, .4 + r() * .8, .3 + r() * .5, .4 + r() * .8, cols[i % cols.length], lerp(x0, x1, r()), .25, lerp(z0, z1, r()), .1); m.rotation.y = r() * 3; } }
function fountain(scene, x, z, T0 = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.3, 1.4, 24), M(0xd8d2c4)); b.position.y = .7; b.castShadow = true; b.receiveShadow = true; g.add(b); const w = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, .2, 24), M(0x4fc3ff, { roughness: .1 })); w.position.y = 1.35; g.add(w); const col = new THREE.Mesh(new THREE.CylinderGeometry(.6, .9, 3.5, 12), M(0xd8d2c4)); col.position.y = 2.4; g.add(col); const top = new THREE.Mesh(new THREE.CylinderGeometry(2, 1.2, .5, 18), M(0xd8d2c4)); top.position.y = 4.2; g.add(top); const jet = new THREE.Mesh(new THREE.CylinderGeometry(.25, .5, 3, 10), new THREE.MeshStandardMaterial({ color: 0x9fe3ff, transparent: true, opacity: .7 })); jet.position.y = 5.8; g.add(jet); return g; }
function stall(scene, x, z, col, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(g, 5, 2.6, 2.6, 0x8a5a35, 0, 1.3, 0, .1); const aw = canvasTex(128, 64, c => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#' + col.toString(16).padStart(6, '0'); c.fillRect(i * 16, 0, 16, 64); } }); const a = new THREE.Mesh(new THREE.BoxGeometry(5.6, .3, 3.4), new THREE.MeshStandardMaterial({ map: aw })); a.position.set(0, 5, .4); a.rotation.x = .2; a.castShadow = true; g.add(a); [-2.6, 2.6].forEach(px => box(g, .2, 2.6, .2, 0xdddddd, px, 3.8, 1.5, .05)); const fr = []; const fc = [0xff3b3b, 0xffa31a, 0xffd23a, 0x3dd16b]; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), M(fc[i % 4])); s.position.set(-2 + (i % 5), 2.85, -.4 + Math.floor(i / 5) * .7); s.castShadow = true; g.add(s); fr.push(s); } g.userData.fruit = fr; return g; }
function finishLine(scene, x, txt = 'FINISH', poles = true) { const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g); if (poles) { [-7.5, 7.5].forEach(z => box(g, .6, 10, .6, 0xffffff, 0, 5, z, .1)); const s = sign(txt, 16, 2.6, '#1b1f2a', '#ffd23a'); s.position.set(0, 10, 0); s.rotation.y = HALF; g.add(s); } const ck = new THREE.Mesh(new THREE.PlaneGeometry(2, 15), new THREE.MeshStandardMaterial({ map: checkerTex('#ffffff', '#1d1f26', 8) })); ck.material.map.repeat.set(1, 6); ck.rotation.x = -HALF; ck.position.y = .05; g.add(ck); return g; }
function bunting(scene, x0, x1, z, y = 8) { const cols = [0xe63946, 0xffd23a, 0x2f7bd8, 0x3dd16b, 0xff5fa2]; for (let x = x0, i = 0; x < x1; x += 1.6, i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.5, 1, 3), M(cols[i % 5])); t.rotation.x = Math.PI; t.position.set(x, y - Math.sin(((x - x0) % 16) / 16 * Math.PI) * .8, z); scene.add(t); } }

// ---------- environments ----------
function street(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.grass ?? 0x7cc66a, 1400); patch(scene, 0, 0, 1400, 15, 0x5a5f6a); patch(scene, 0, -10, 1400, 5, 0xc9c3b6, .03); patch(scene, 0, 10, 1400, 5, 0xc9c3b6, .03);
  for (let x = -200; x < 200; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  const seed = o.seed ?? 0;
  for (let i = 0; i < 34; i++) building(scene, -210 + i * 12.5, -19, 11.5, 11 + ((i * 7 + seed) % 12), 10, COLS[(i + seed) % COLS.length]);
  if (o.front) for (let i = 0; i < 34; i++) building(scene, -210 + i * 12.5, 21, 11.5, 11 + ((i * 5 + seed) % 10), 10, COLS[(i + 3 + seed) % COLS.length]);
  for (let x = -120; x < 120; x += 24) { tree(scene, x + 6, -12.5, 0x5bbf4a, .8); lamp(scene, x + 18, -11); }
  if (o.race) { bunting(scene, -120, 120, -11.6, 8.5); }
  let fans = () => {};
  if (o.fans) { const r = rng(seed + 9); const cs = []; for (let i = 0; i < o.fans; i++) { const c = fanC(); c.g.position.set((o.fx0 ?? -40) + i * ((o.fx1 ?? 40) - (o.fx0 ?? -40)) / o.fans + r() * 2, 0, -10 - r() * 2); c.g.rotation.y = r() * .4 - .2; scene.add(c.g); cs.push({ c, ph: r() * 6 }); } fans = (T, k = 1) => cs.forEach(({ c, ph }) => k > .5 ? cheerPose(c, T + ph) : idlePose(c, T + ph, .5)); }
  return { sh, scene, fans };
}
function garage(o = {}) {
  const sh = makeShell({ sky: 0x2b2f3a, fog: null, sun: 1.6, hemi: 1.0, shadowSize: 20 }); const { scene } = sh;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M(0x6b6f78)); f.rotation.x = -HALF; f.receiveShadow = true; scene.add(f);
  const wm = M(0x9fb4c7, { roughness: .9 }); const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), wm); back.position.set(0, 10, -10); back.receiveShadow = true; scene.add(back);
  box(scene, 14, .4, 3, 0x8a5a35, -10, 3.2, -8.3, .05); [-16, -4].forEach(x => box(scene, .4, 3.2, 2.6, 0x6d4c41, x, 1.6, -8.3, .05));
  [[-14, 0xe63946], [-12, 0x2f7bd8], [-9, 0xffd23a]].forEach(([x, c]) => box(scene, 1.2, 1.4, 1.2, c, x, 4.1, -8.3, .1));
  const s = sign(o.txt ?? "HANK'S GARAGE", 12, 2.6, '#e63946', '#ffffff'); s.position.set(4, 11, -9.8); scene.add(s);
  const lt = new THREE.PointLight(0xfff0d0, 200, 60); lt.position.set(0, 14, 4); scene.add(lt);
  return { sh, scene };
}

// ======================= SHOTS =======================
// 1 HOOK – Hank on his flaming rocket walker blasting toward camera, baby Bella zooming next to him
S(0, 1.6, () => {
  const { sh, scene, fans } = street({ seed: 1, race: true, fans: 10, fx0: -30, fx1: 10 }); const camera = sh.camera; const { rig, h, w } = hankRig(scene, 'shock', 1); rig.rotation.y = HALF; const { rig: br, b } = boardRig(scene, 'grin'); br.rotation.y = HALF; const sp = sparkTrail(scene);
  return { ...sh, update(T) {
    const x = -14 + T * 14; rig.position.set(x, .4 + Math.sin(T * 20) * .15, -2.5); flyPose(h, T); w.userData.setFlame(1, T); br.position.set(x + 1, 0, 3); sitPose(b.c ?? b, T); fans(T, 1); sp(T, x - 3, 2, -2.5);
    const k = easeOut(seg(T, 0, 1.6)); look(camera, x + lerp(15, 12, k), lerp(4, 4.5, k), lerp(14, 16, k), x - 1.5, 4, 0, .18, T); sh.focus(x, 0, 0);
    return { popups: P(T, .05, '101 vs BABY?!', '#ffd23a', .13, true), punch: 0, speed: .7, vignette: .2 };
  } };
});
// 2 one hundred and one years old – close on Hank, birthday cake with candles
S(1.6, 2.9, () => {
  const { sh, scene } = street({ seed: 2 }); const camera = sh.camera; const h = hank('grin'); scene.add(h.g); const cake = new THREE.Group(); scene.add(cake); cake.position.set(3.4, 0, -.5); box(cake, 3, 1.4, 3, 0xffffff, 0, 3.1, 0, .2); box(cake, 3.1, .4, 3.1, 0xff8fab, 0, 3.9, 0, .1); box(cake, 1.2, 2.4, 1.2, 0x8a5a35, 0, 1.2, 0, .1);
  const fl = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; box(cake, .12, .6, .12, COLS[i % 8], Math.cos(a) * 1.1, 4.4, Math.sin(a) * 1.1, .02); const f = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffb020 })); f.position.set(Math.cos(a) * 1.1, 4.85, Math.sin(a) * 1.1); cake.add(f); fl.push(f); }
  const sg = sign('101', 2.6, 1.4, '#ffd23a', '#e63946'); sg.position.set(0, 6, 0); cake.add(sg);
  return { ...sh, update(T) {
    idlePose(h, T, .3); h.armR.rotation.z = 1.0 + Math.sin(T * 8) * .2; h.head.rotation.y = .3; fl.forEach((f, i) => f.scale.setScalar(1 + Math.sin(T * 30 + i) * .3));
    const k = ease(seg(T, 1.6, 2.9)); look(camera, lerp(-2, 1, k), 5.8, lerp(17, 15, k), 1.6, 4.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 1.65, '101 YEARS OLD!', '#ffffff', .13, true), punch: 1.62 };
  } };
});
// 3 and he's racing a baby – Bella on her skateboard zooms through frame
S(2.9, 4.55, () => {
  const { sh, scene, fans } = street({ seed: 3, race: true, fans: 8, fx0: -20, fx1: 20 }); const camera = sh.camera; const { rig, b } = boardRig(scene, 'grin'); rig.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = T - 2.9; const x = -6 + u * 7; rig.position.set(x, 0, 1); sitPose(b, T); fans(T, .8);
    look(camera, x + 4, 1.6, 6.5, x, 1.6, 0, .05, T); sh.focus(x, 0, 0);
    return { popups: P(T, 3.63, 'VS A BABY!', '#ff5fa2', .13, true), punch: 3.65, speed: .3 };
  } };
});
// 4 wait till you see how the baby wins – dark spotlight on Bella, pacifier bobbing, mystery
S(4.55, 6.55, () => {
  const { sh, scene } = street({ seed: 4, sky: 0x1f2348, sun: .5, hemi: .45 }); const camera = sh.camera; const { rig, b } = boardRig(scene, 'happy');
  const sl = new THREE.SpotLight(0xfff0c0, 500, 50, .28, .6); sl.position.set(0, 20, 6); sl.target = rig; scene.add(sl);
  return { ...sh, update(T) {
    sitPose(b, T, .4); rig.rotation.y = Math.sin(T * 1.5) * .3; b.paci.position.z = .78 + Math.sin(T * 10) * .05;
    const k = easeOut(seg(T, 4.55, 6.55)); look(camera, lerp(-3, -.8, k), lerp(4, 2.4, k), lerp(9, 5.5, k), 0, 1.9, 0, shake(T, 5.8, .1), T); sh.focus(0, 0, 0);
    return { popups: P(T, 4.6, 'WAIT...', '#ffffff', .13, true, .95).concat(P(T, 5.6, 'HOW DOES SHE WIN?', '#ff5fa2', .13, true)), punch: T > 5.58 ? 5.6 : 4.57, vignette: .7 };
  } };
});
// 5 In a town where… aerial over the race street
S(6.55, 8.5, () => {
  const { sh, scene } = street({ seed: 5, race: true, front: true, shadow: 70 }); const camera = sh.camera;
  const r = rng(5); for (let i = 0; i < 60; i++) { const x = (r() - .5) * 300, z = (r() - .5) * 300; if (Math.abs(z) < 30) continue; building(scene, x, z, 9 + r() * 5, 8 + r() * 22, 9 + r() * 5, COLS[i % COLS.length]); }
  finishLine(scene, 40, 'GREAT RACE');
  const { rig, h, w } = hankRig(scene, 'determined', 0); rig.rotation.y = HALF; const { rig: br, b } = boardRig(scene); br.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = T - 6.55; rig.position.set(-10 + u * 3, 0, -3); walkPose(h, T, .4); br.position.set(-8 + u * 3.3, 0, 3); sitPose(b, T);
    const k = ease(seg(T, 6.55, 8.5)); look(camera, lerp(-40, 10, k), lerp(60, 40, k), lerp(50, 45, k), 5, 0, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 6.6, 'IN A TOWN...', '#ffffff', .13, true), punch: 6.57 };
  } };
});
// 6 the oldest must race the youngest – start line, Hank and Bella side by side, banner
S(8.5, 10.3, () => {
  const { sh, scene, fans } = street({ seed: 6, race: true, fans: 12, fx0: -25, fx1: 25 }); const camera = sh.camera; const st = finishLine(scene, 0, 'OLDEST vs YOUNGEST');
  const { rig, h } = hankRig(scene, 'determined', 0); rig.rotation.y = HALF; rig.position.set(-2.5, 0, -3); const { rig: br, b } = boardRig(scene, 'grin'); br.rotation.y = HALF; br.position.set(-1.5, 0, 3);
  return { ...sh, update(T) {
    holdPose(h, T); sitPose(b, T); fans(T, 1);
    const k = ease(seg(T, 8.5, 10.3)); look(camera, lerp(14, 11, k), lerp(4, 6, k), lerp(-8, 8, k), -2, 4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 8.55, 'OLDEST vs YOUNGEST', '#ffd23a', .13, true), punch: 8.52 };
  } };
});
// 7 the winner gets the golden carrot – spinning on a podium, sparkles
S(10.3, 11.9, () => {
  const { sh, scene } = street({ seed: 7, race: true }); const camera = sh.camera; box(scene, 4, 2.5, 4, 0xffffff, 0, 1.25, 0, .15); box(scene, 4.1, .3, 4.1, 0xffd23a, 0, 2.55, 0, .05); const c = carrot(scene, 1.1); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    c.position.set(0, 5 + Math.sin(T * 3) * .3, 0); c.rotation.y = T * 3; sp(T, 0, 3, 0, 1);
    const k = easeOut(seg(T, 10.3, 11.9)); look(camera, lerp(7, 3, k), lerp(4, 5.5, k), lerp(17, 14, k), 0, 4.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 11.1, 'GOLDEN CARROT!', '#ffc928', .13, true), punch: 11.15 };
  } };
});
// 8 the loser has to clean the whole town – sad sweeper amid trash
S(11.9, 13.2, () => {
  const { sh, scene } = street({ seed: 8 }); const camera = sh.camera; trash(scene, 70, -15, 15, -8, 8); const c = makeChar({ skin: SKINS.brown, shirt: 0xff7f50, pants: 0x23314d, hair: 'curly', hairColor: 0x111111, face: 'tired' }); scene.add(c.g); const br = broom(c.armR); br.position.set(0, -1.8, .6); br.rotation.x = .5;
  return { ...sh, update(T) {
    sweepPose(c, T); c.g.rotation.y = .4;
    const k = ease(seg(T, 11.9, 13.2)); look(camera, lerp(-5, -2, k), lerp(4, 5, k), lerp(12, 10, k), 0, 3.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 12.13, 'LOSER CLEANS...', '#ffffff', .13, true), punch: 11.92 };
  } };
});
// 9 the whole town for a year – aerial pull-out, trash everywhere, tiny sweeper
S(13.2, 14.5, () => {
  const { sh, scene } = street({ seed: 9, front: true, shadow: 70 }); const camera = sh.camera; trash(scene, 260, -70, 70, -9, 9, 9); const c = makeChar({ skin: SKINS.brown, shirt: 0xff7f50, pants: 0x23314d, hair: 'curly', hairColor: 0x111111, face: 'tired' }); scene.add(c.g); broom(c.armR).position.set(0, -1.8, .6);
  return { ...sh, update(T) {
    sweepPose(c, T);
    const k = easeOut(seg(T, 13.2, 14.5)); look(camera, lerp(3, 6, k), lerp(10, 60, k), lerp(10, 14, k), 0, 0, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 13.25, 'THE WHOLE TOWN!', '#ff2d55', .13, true), punch: 13.22 };
  } };
});
// 10 last year Great-Grandma Mabel lost to a newborn – sepia flashback, newborn crawls over the line
S(14.5, 16.45, () => {
  const { sh, scene, fans } = street({ seed: 10, sky: 0xe8c99a, sun: 2.0, race: true, fans: 8, fx0: -15, fx1: 15 }); const camera = sh.camera; finishLine(scene, 0, 'LAST YEAR'); const m = mabel('shock'); m.g.rotation.y = HALF; scene.add(m.g);
  const nb = bella('happy'); nb.g.scale.setScalar(.42); nb.g.rotation.y = HALF; scene.add(nb.g); nb.torso.material = M(0xffffff);
  return { ...sh, update(T) {
    const u = T - 14.5; fans(T, 1); nb.g.position.set(-3 + u * 2.2, 0, 2); resetPose(nb); nb.hips.position.y = 1.3; nb.hips.rotation.x = 1.2; nb.head.rotation.x = -1.0; const s = Math.sin(T * 9); nb.armL.rotation.x = -1.3 + s * .4; nb.armR.rotation.x = -1.3 - s * .4; nb.legL.rotation.x = -1.3 - s * .3; nb.legR.rotation.x = -1.3 + s * .3;
    m.g.position.set(-6 + u * 1.2, 0, -2); walkPose(m, T * .5, .3);
    const k = ease(seg(T, 14.5, 16.45)); look(camera, lerp(-9, -5, k), 4.5, 15, -1, 2.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 14.55, 'LAST YEAR...', '#ffffff', .13, true, .9).concat(P(T, 15.17, 'GRANDMA MABEL', '#9b6bd6', .13, true)), punch: 14.52, vignette: .45 };
  } };
});
// 11 she's still sweeping – Mabel sweeping an endless street, tired, sun setting
S(16.45, 18.4, () => {
  const { sh, scene } = street({ seed: 11, sky: 0xffb070, sun: 1.8 }); const camera = sh.camera; trash(scene, 60, -30, 30, -7, 7, 11); const m = mabel('tired'); scene.add(m.g); const br = broom(m.armR); br.position.set(0, -1.8, .6); br.rotation.x = .5; const ds = dustSystem(scene, 14, 0xd9cbb0);
  return { ...sh, update(T) {
    sweepPose(m, T); m.g.rotation.y = .5; m.g.position.x = (T - 16.45) * .6; ds((T * 1.5) % 1.2, m.g.position.x + .8, 1.5);
    const k = ease(seg(T, 16.45, 18.4)); look(camera, lerp(6, 3, k), lerp(4, 6, k), lerp(11, 14, k), m.g.position.x, 3.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 17.15, 'STILL SWEEPING!', '#ffd23a', .13, true), punch: 17.12 };
  } };
});
// 12 this year: Grandpa Hank, 101 – hero intro, low angle, headband, walker
S(18.4, 20.7, () => {
  const { sh, scene, fans } = street({ seed: 12, race: true, fans: 8, fx0: -18, fx1: 18 }); const camera = sh.camera; const { rig, h } = hankRig(scene, 'determined', 0); rig.rotation.y = .35; const sp = sparkles(scene, 18, [0xffd23a, 0xffffff]);
  return { ...sh, update(T) {
    holdPose(h, T); fans(T, 1); sp(T, 0, 0, 0, T > 19.3 ? 1 : 0);
    const k = easeOut(seg(T, 18.4, 20.7)); look(camera, lerp(5, 3, k), lerp(1.5, 2.5, k), lerp(14, 10.5, k), .5, 4.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 19.1, 'GRANDPA HANK', '#6f9a74', .13, true, .66).concat(P(T, 19.76, '101 YEARS!', '#ffd23a', .13, true)), punch: T > 19.75 ? 19.76 : 19.1 };
  } };
});
// 13 against baby Bella, eight months old – Bella intro, giggling, rattle shaking
S(20.7, 22.6, () => {
  const { sh, scene, fans } = street({ seed: 13, race: true, fans: 8, fx0: -18, fx1: 18 }); const camera = sh.camera; const { rig, b } = boardRig(scene, 'grin'); rig.rotation.y = -.35;
  const rat = new THREE.Group(); b.armR.add(rat); rat.position.set(0, -2, .3); const rs = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 10), M(0xffd23a)); rs.position.y = -.6; rat.add(rs); box(rat, .15, 1, .15, 0xff5fa2, 0, 0, 0, .04);
  const sp = sparkles(scene, 18, [0xff8fe0, 0xffffff]);
  return { ...sh, update(T) {
    sitPose(b, T, 1.5); b.armR.rotation.x = -1.6 + Math.sin(T * 14) * .4; fans(T, 1); sp(T, 0, 0, 0, T > 21.1 ? .7 : 0);
    const k = easeOut(seg(T, 20.7, 22.6)); look(camera, lerp(-3, -1.5, k), lerp(1.2, 1.8, k), lerp(8, 5.5, k), 0, 1.9, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 21.15, 'BABY BELLA', '#ff5fa2', .13, true, .55).concat(P(T, 21.7, '8 MONTHS!', '#ffffff', .13, true)), punch: T > 21.68 ? 21.7 : 21.15 };
  } };
});
// 14 Hank has trained all year – lifting his walker over his head like a barbell, gym
S(22.6, 24.1, () => {
  const { sh, scene } = garage({ txt: 'HANK GYM' }); const camera = sh.camera; const h = hank('determined'); scene.add(h.g); const w = walker(scene, 0);
  return { ...sh, update(T) {
    resetPose(h); const up = (Math.sin(T * 5) + 1) / 2; h.armL.rotation.z = -2.9 + (1 - up) * .9; h.armR.rotation.z = 2.9 - (1 - up) * .9; h.hips.position.y = 2 - (1 - up) * .2; w.position.set(0, 5.3 + up * 1.8, 0); w.rotation.x = HALF; w.position.z = -1.4;
    const k = ease(seg(T, 22.6, 24.1)); look(camera, lerp(-4, 3, k), 5, 15, 0, 5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 22.68, 'TRAINED ALL YEAR!', '#ffffff', .13, true), punch: 22.62 };
  } };
});
// 15 push-ups with his walker
S(24.1, 25.25, () => {
  const { sh, scene } = garage({ txt: 'HANK GYM' }); const camera = sh.camera; const h = hank('determined'); scene.add(h.g); const w = walker(scene, 0); w.position.set(0, 0, 3.6); w.rotation.y = 0;
  return { ...sh, update(T) {
    resetPose(h); const d = (Math.sin(T * 9) + 1) / 2; h.g.rotation.x = 0; h.hips.rotation.x = 1.1 + d * .1; h.hips.position.y = 2.7 - d * .5; h.armL.rotation.x = -1.9 + d * .6; h.armR.rotation.x = -1.9 + d * .6; h.head.rotation.x = -.9; h.legL.rotation.x = -.1; h.legR.rotation.x = -.1;
    look(camera, 12, 4.5, 8, 0, 2.6, 1.6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 24.15, 'PUSH-UPS!', '#ffd23a', .13, true), punch: 24.12 };
  } };
});
// 16 sprints with his walker – a running track, tennis balls bouncing
S(25.25, 26.4, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 400] }); const { scene } = sh; ground(scene, 0x7cc66a, 800); patch(scene, 0, 0, 800, 12, 0xd2553f); for (let z = -6; z <= 6; z += 3) patch(scene, 0, z, 800, .15, 0xffffff, .03); const camera = sh.camera;
  const { rig, h } = hankRig(scene, 'determined', 0); rig.rotation.y = HALF; const ds = dustSystem(scene, 16);
  return { ...sh, update(T) {
    const u = T - 25.25; const x = u * 14; rig.position.set(x, 0, 0); walkPose(h, T * 2.2, 1); h.armL.rotation.x = -1.15; h.armR.rotation.x = -1.15; ds((u * 3) % 1.2, x - 2, 0);
    look(camera, x + 8, 3, 9, x, 3, 0, .08, T); sh.focus(x, 0, 0);
    return { popups: P(T, 25.3, 'SPRINTS!', '#ffffff', .13, true), punch: 25.27, speed: .5 };
  } };
});
// 17 he even put rocket boost– boosters on his walker – garage, rockets pop on, welding sparks
S(26.4, 27.75, () => {
  const { sh, scene } = garage(); const camera = sh.camera; const h = hank('grin'); h.g.position.set(-3, 0, 0); h.g.rotation.y = .7; scene.add(h.g); const w = walker(scene, 0); w.position.set(1.5, 0, 0); w.rotation.y = -.5; const sp = sparkTrail(scene, 30);
  return { ...sh, update(T) {
    idlePose(h, T); h.armR.rotation.x = -1.4 + Math.sin(T * 20) * .1; w.userData.setRockets(easeOut(seg(T, 27.1, 27.5))); sp(T, 1.5, 2.5, 0, 0, T > 26.6);
    const k = ease(seg(T, 26.4, 27.75)); look(camera, lerp(-1, 2, k), 5, lerp(13, 10, k), 0, 3, 0, shake(T, 27.3, .2), T); sh.focus(0, 0, 0);
    return { popups: P(T, 26.92, 'ROCKET...', '#ffffff', .13, true, .8), punch: 26.42 };
  } };
});
// 18 boosters! on his walker – ignition test, flames, Hank's eyebrows almost burn
S(27.75, 29.4, () => {
  const { sh, scene } = garage(); const camera = sh.camera; const { rig, h, w } = hankRig(scene, 'shock', 1); rig.rotation.y = -.6;
  return { ...sh, update(T) {
    holdPose(h, T); const on = T > 28.2; w.userData.setFlame(on ? 1 : 0, T); rig.position.x = on ? Math.sin(T * 50) * .08 : 0; h.setFace(on ? 'grin' : 'shock');
    const k = easeOut(seg(T, 27.75, 29.4)); look(camera, lerp(13, 10, k), lerp(5, 5.5, k), lerp(12, 11, k), 0, 3.6, 0, on ? .15 : 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 27.76, 'BOOSTERS!', '#ff8c1a', .13, true), punch: T > 28.2 ? 28.22 : 27.77, flash: on && T < 28.35 ? .5 : 0, flashColor: '255,170,60' };
  } };
});
// 19 CTA 1 – Comment "HANK" – Hank points at the viewer, flames idling
S(29.4, 31.4, () => {
  const { sh, scene, fans } = street({ seed: 19, race: true, fans: 8, fx0: -18, fx1: 18 }); const camera = sh.camera; const { rig, h, w } = hankRig(scene, 'grin', 1); rig.rotation.y = 0;
  return { ...sh, update(T) {
    pointPose(h, T); h.armL.rotation.x = -1.15; w.userData.setFlame(.35, T); fans(T, 1); w.position.set(-.4, 0, 2.2); w.rotation.y = .3;
    const k = ease(seg(T, 29.4, 31.4)); look(camera, lerp(-2, 1, k), 5, lerp(17, 15.5, k), 0, 4.3, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 29.45, text: 'COMMENT "HANK"', sub: 'if grandpa wins!' }, popups: P(T, 29.45, 'TEAM HANK?', '#ffd23a', .13, true), punch: 29.42 };
  } };
});
// 20 the starting gun fires – starter with pistol, BANG
S(31.4, 32.75, () => {
  const { sh, scene, fans } = street({ seed: 20, race: true, fans: 10, fx0: -20, fx1: 20 }); const camera = sh.camera; const s = makeChar({ skin: SKINS.dark, shirt: 0xffffff, pants: 0x1b1b1b, hair: 'cap', capColor: 0xe63946, face: 'determined' }); scene.add(s.g); const gun = box(s.armR, .3, .9, .3, 0x222222, 0, -2, .3, .05);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(.8, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 })); scene.add(fl);
  return { ...sh, update(T) {
    resetPose(s); s.armR.rotation.z = 2.9; s.armL.rotation.z = -.4; s.head.rotation.x = .1; const bang = T > 32.3; fl.visible = bang && T < 32.55; fl.position.set(1.6, 7.6, 0); fl.scale.setScalar(1 + (T - 32.3) * 6); fans(T, bang ? 1 : .3);
    const k = ease(seg(T, 31.4, 32.75)); look(camera, lerp(-5, -3, k), 3.5, lerp(15, 13, k), .5, 5, 0, shake(T, 32.3, .35), T); sh.focus(0, 0, 0);
    return { popups: P(T, 31.45, 'READY...', '#ffffff', .13, true, .85).concat(P(T, 32.33, 'BANG!', '#ff2d55', .13, true)), punch: bang ? 32.32 : 31.42 };
  } };
});
// 21 Hank blasts off – flames, smoke, rockets roaring from the start line
S(32.75, 33.9, () => {
  const { sh, scene, fans } = street({ seed: 21, race: true, fans: 12, fx0: -20, fx1: 30 }); const camera = sh.camera; finishLine(scene, 0, 'START'); const { rig, h, w } = hankRig(scene, 'shock', 1); rig.rotation.y = HALF; const ds = dustSystem(scene, 30, 0xbfbfbf);
  return { ...sh, update(T) {
    const u = T - 32.75; const x = 1 + easeIn(u / 1.15) * 22; rig.position.set(x, Math.min(.8, u * 2), -2); flyPose(h, T); w.userData.setFlame(1, T); fans(T, 1); ds(u, 0, -2);
    look(camera, 12, 4, 17, x, 3.5, -2, .25, T); sh.focus(x, 0, 0);
    return { popups: P(T, 32.8, 'BLAST OFF!', '#ff8c1a', .13, true), punch: 32.77, speed: .8 };
  } };
});
// 22 sparks flying everywhere – tracking shot, sparks raining
S(33.9, 35.1, () => {
  const { sh, scene, fans } = street({ seed: 22, race: true, fans: 14, fx0: 0, fx1: 60 }); const camera = sh.camera; const { rig, h, w } = hankRig(scene, 'grin', 1); rig.rotation.y = HALF; const sp = sparkTrail(scene, 50);
  return { ...sh, update(T) {
    const u = T - 33.9; const x = u * 26; rig.position.set(x, .8 + Math.sin(T * 18) * .2, -2); flyPose(h, T); w.userData.setFlame(1, T); fans(T, 1); sp(T, x - 2.5, 2.2, -2);
    look(camera, x + 6, 3.5, 13, x, 3.5, -2, .2, T); sh.focus(x, 0, 0);
    return { popups: P(T, 34.1, 'SPARKS!', '#ffd23a', .13, true), punch: 33.92, speed: 1 };
  } };
});
// 23 Bella rolls away on her tiny skateboard – slooowly, snail passes her
S(35.1, 37.0, () => {
  const { sh, scene, fans } = street({ seed: 23, race: true, fans: 8, fx0: -18, fx1: 18 }); const camera = sh.camera; const { rig, b } = boardRig(scene, 'happy'); rig.rotation.y = HALF;
  const sn = new THREE.Group(); scene.add(sn); const shl = new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 10), M(0xd98a3a)); shl.position.y = .5; sn.add(shl); box(sn, 1.2, .3, .4, 0xa3c46a, .2, .15, 0, .1);
  return { ...sh, update(T) {
    const u = T - 35.1; rig.position.set(-1 + u * .6, 0, 1); sitPose(b, T); sn.position.set(-1.5 + u * .9, 0, 2.5); fans(T, .3);
    const k = ease(seg(T, 35.1, 37.0)); look(camera, lerp(4, 2, k), 2.2, lerp(9.5, 8.5, k), rig.position.x, 1.5, 1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 35.15, 'BABY BELLA...', '#ff5fa2', .13, true, .9).concat(P(T, 36.15, 'SO SLOW!', '#ffffff', .13, true)), punch: T > 36.1 ? 36.15 : 35.12 };
  } };
});
// 24 Hank flies through the market – fruit flying everywhere
S(37.0, 38.15, () => {
  const { sh, scene } = street({ seed: 24 }); const camera = sh.camera; const st = [stall(scene, -6, -6, 0xe63946), stall(scene, 6, -6, 0x2f7bd8), stall(scene, 18, -6, 0x3dd16b), stall(scene, 30, -6, 0xffd23a), stall(scene, -18, -6, 0xff5fa2)]; const { rig, h, w } = hankRig(scene, 'grin', 1); rig.rotation.y = HALF;
  const fr = st.flatMap(s => s.userData.fruit); const base = fr.map(f => f.position.clone());
  return { ...sh, update(T) {
    const u = T - 37.0; const x = -14 + u * 28; rig.position.set(x, 1, 0); flyPose(h, T); w.userData.setFlame(1, T);
    fr.forEach((f, i) => { const wp = new THREE.Vector3(); f.parent.getWorldPosition(wp); const dt = u - (wp.x + 14) / 28; if (dt > 0) { f.position.set(base[i].x + Math.sin(i) * dt * 4, base[i].y + dt * 9 - 14 * dt * dt, base[i].z + 2 + Math.cos(i) * dt * 4); } else f.position.copy(base[i]); });
    look(camera, x - 7, 5, 15, x, 3.5, -1, .15, T); sh.focus(x, 0, 0);
    return { popups: P(T, 37.1, 'THE MARKET!', '#ffffff', .13, true), punch: 37.02, speed: .7 };
  } };
});
// 25 over the fountain – jump arc with water splash
S(38.15, 39.25, () => {
  const { sh, scene, fans } = street({ seed: 25, fans: 6, fx0: -10, fx1: 10 }); const camera = sh.camera; fountain(scene, 0, 0); const { rig, h, w } = hankRig(scene, 'grin', 1); rig.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = (T - 38.15) / 1.1; const x = lerp(-14, 14, u); rig.position.set(x, 8 * Math.sin(u * Math.PI) + .5, 0); rig.rotation.z = (.5 - u) * .4; flyPose(h, T); w.userData.setFlame(1, T); fans(T, 1);
    look(camera, 2, 3.5, 24, x * .5, 7, 0, .1, T); sh.focus(0, 0, 0);
    return { popups: P(T, 38.2, 'OVER THE FOUNTAIN!', '#4fc3ff', .13, true), punch: 38.17, speed: .5 };
  } };
});
// 26 past the fire station – fire truck sirens, firefighters cheering
S(39.25, 40.05, () => {
  const { sh, scene } = street({ seed: 26 }); const camera = sh.camera; const fs = new THREE.Group(); fs.position.set(4, 0, -16); scene.add(fs); box(fs, 18, 12, 10, 0xc0392b, 0, 6, 0, .2); [-4.5, 4.5].forEach(x => box(fs, 7, 7, .3, 0xeeeeee, x, 3.5, 5.1, .1)); const s = sign('FIRE STATION', 14, 2.4, '#ffffff', '#c0392b'); s.position.set(0, 9.5, 5.3); fs.add(s);
  const tr = vehicle(scene, 0xe63946, 10); tr.position.set(-2, 0, -8); const ff = [0, 1].map(i => { const c = makeChar({ shirt: 0x2b2b2b, pants: 0x2b2b2b, hair: 'cap', capColor: 0xffd23a, face: 'shock', skin: Object.values(SKINS)[i + 1] }); c.g.position.set(8 + i * 3, 0, -9); scene.add(c.g); return c; });
  const { rig, h, w } = hankRig(scene, 'grin', 1); rig.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = T - 39.25; const x = -8 + u * 30; rig.position.set(x, 1, 1); flyPose(h, T); w.userData.setFlame(1, T); ff.forEach((c, i) => cheerPose(c, T + i));
    look(camera, 2, 4, 16, x * .6 + 2, 4, -2, .12, T); sh.focus(0, 0, 0);
    return { popups: P(T, 39.3, 'FIRE STATION!', '#ff2d55', .13, true), punch: 39.27, speed: .6 };
  } };
});
// 27 but Bella's skateboard hits a steep hill – Bella at the top of a steep hill, gulp
S(40.05, 41.7, () => {
  const { sh, scene } = street({ seed: 27 }); const camera = sh.camera; const hill = box(scene, 40, 1, 15, 0x5a5f6a, 0, 0, 0, .05); const ang = -.42; hill.rotation.z = ang; hill.position.set(0, 8.2, 0); const top = box(scene, 30, 1, 15, 0x5a5f6a, -33, 16.4, 0, .05); for (let i = 0; i < 6; i++) building(scene, -35 + i * 13, -16, 11, 25 + (i % 3) * 4, 10, COLS[i]);
  const { rig, b } = boardRig(scene, 'happy'); rig.rotation.y = HALF; const sl = Math.tan(-ang);
  return { ...sh, update(T) {
    const u = T - 40.05; let x = -21 + Math.max(0, u - .7) * Math.max(0, u - .7) * 12; let y = 16.9; if (x > -18.3) { const d = x + 18.3; y = 16.9 - d * sl; rig.rotation.z = ang; } else rig.rotation.z = 0; rig.position.set(x, y, 1); sitPose(b, T); b.setFace(u > .7 ? 'grin' : 'happy');
    const k = ease(seg(T, 40.05, 41.7)); look(camera, x + lerp(4, 7, k), y + lerp(4, 3, k), lerp(11, 13, k), x, y + 1, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 41.15, 'STEEP HILL!', '#ffd23a', .13, true), punch: 41.17 };
  } };
});
// 28 she zooms right past him, giggling – Bella overtakes Hank, Hank shocked
S(41.7, 43.8, () => {
  const { sh, scene, fans } = street({ seed: 28, race: true, fans: 16, fx0: -10, fx1: 90 }); const camera = sh.camera; const { rig, h, w } = hankRig(scene, 'shock', 1); rig.rotation.y = HALF; const { rig: br, b } = boardRig(scene, 'grin'); br.rotation.y = HALF; const sp = sparkles(scene, 14, [0xff8fe0, 0xffffff]);
  return { ...sh, update(T) {
    const u = T - 41.7; const hx = u * 14; rig.position.set(hx, .8, -2.5); flyPose(h, T); w.userData.setFlame(.8, T); const bx = -8 + u * 22; br.position.set(bx, 0, 2); sitPose(b, T, 2); fans(T, 1); sp(T, bx, 1, 2, .6);
    h.head.rotation.y = clamp((bx - hx) * .2, -1, 1);
    look(camera, hx + 4, 3, 11, (hx + bx) / 2, 2.5, 0, .1, T); sh.focus(hx, 0, 0);
    return { popups: P(T, 41.9, 'ZOOM!', '#ff5fa2', .13, true, 1.0).concat(P(T, 42.95, 'HEE HEE!', '#ffffff', .13, true)), punch: T > 42.9 ? 42.95 : 41.72, speed: .8 };
  } };
});
// 29 CTA 2 – Follow now – Bella ahead, Hank chasing behind
S(43.8, 46.2, () => {
  const { sh, scene, fans } = street({ seed: 29, race: true, fans: 16, fx0: 0, fx1: 110 }); const camera = sh.camera; const { rig, h, w } = hankRig(scene, 'angry', 1); rig.rotation.y = HALF; const { rig: br, b } = boardRig(scene, 'grin'); br.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = T - 43.8; const bx = 10 + u * 22, hx = 2 + u * 21.5; br.position.set(bx, 0, 1.5); rig.position.set(hx, .8, -2); sitPose(b, T, 2); flyPose(h, T); w.userData.setFlame(1, T); fans(T, 1);
    look(camera, bx + 9, 3.2, 10, bx - 3, 2.6, 0, .08, T); sh.focus(bx, 0, 0);
    return { cta: { kind: 'follow', t0: 43.85, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' }, popups: P(T, 43.85, 'EVEN CRAZIER!', '#ffd23a', .13, true), punch: 43.82, speed: .6 };
  } };
});
// 30 Hank hits the turbo button – extreme close-up, finger slams the red button
S(46.2, 47.7, () => {
  const { sh, scene } = street({ seed: 30, race: true }); const camera = sh.camera; const { rig, h, w } = hankRig(scene, 'angry', 1);
  return { ...sh, update(T) {
    holdPose(h, T); const press = T > 47.3; h.armR.rotation.x = press ? -1.0 : -1.35; w.userData.btn.position.y = press ? 3.28 : 3.35; w.userData.btn.material.emissiveIntensity = press ? 2 : .4; w.userData.setFlame(.6, T);
    const k = easeOut(seg(T, 46.2, 47.3)); look(camera, lerp(7, 2.8, k), lerp(6.5, 4.6, k), lerp(11, 3.8, k), lerp(.4, 1.2, k), lerp(4.6, 3.4, k), lerp(.5, 2.3, k), shake(T, 47.3, .2), T); sh.focus(0, 0, 0);
    return { popups: P(T, 46.9, 'TURBO!', '#ff2d55', .13, true), punch: T > 47.3 ? 47.32 : 46.22, vignette: .35 };
  } };
});
// 31 his walker roars, he passes Bella – giant flames, overtake
S(47.7, 49.5, () => {
  const { sh, scene, fans } = street({ seed: 31, race: true, fans: 16, fx0: -10, fx1: 100 }); const camera = sh.camera; const { rig, h, w } = hankRig(scene, 'grin', 1); rig.rotation.y = HALF; const { rig: br, b } = boardRig(scene, 'shock'); br.rotation.y = HALF; const sp = sparkTrail(scene, 50);
  return { ...sh, update(T) {
    const u = T - 47.7; const bx = u * 18, hx = -10 + u * 30; br.position.set(bx, 0, 2); rig.position.set(hx, 1 + Math.sin(T * 20) * .2, -2); sitPose(b, T, 2); flyPose(h, T); w.userData.setFlame(1.6, T); fans(T, 1); sp(T, hx - 3, 2.2, -2);
    look(camera, bx + 2, 2.6, 11, (bx + hx) / 2, 2.5, 0, .2, T); sh.focus(bx, 0, 0);
    return { popups: P(T, 47.75, 'ROAR!', '#ff8c1a', .13, true, 1.1).concat(P(T, 48.87, 'HE PASSES HER!', '#ffd23a', .13, true)), punch: T > 48.85 ? 48.87 : 47.72, speed: 1 };
  } };
});
// 32 the finish line is right there – finish banner rushing closer, crowd going wild
S(49.5, 51.1, () => {
  const { sh, scene, fans } = street({ seed: 32, race: true, fans: 16, fx0: 10, fx1: 50 }); const camera = sh.camera; finishLine(scene, 40); const { rig, h, w } = hankRig(scene, 'determined', 1); rig.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = T - 49.5; const hx = 10 + u * 12; rig.position.set(hx, 1, -2); flyPose(h, T); w.userData.setFlame(1.2, T); fans(T, 1);
    look(camera, hx - 11, 6.5, -1, hx + 16, 4, -1.5, .1, T); sh.focus(hx + 10, 0, 0);
    return { popups: P(T, 49.7, 'FINISH LINE!', '#ffffff', .13, true), punch: 49.52, speed: .5 };
  } };
});
// 33 but then Bella yawns… – close, dreamy, whisper
S(51.1, 52.7, () => {
  const { sh, scene } = street({ seed: 33, race: true, sky: 0xb7a6e8, sun: 1.6 }); const camera = sh.camera; const { rig, b } = boardRig(scene, 'happy');
  return { ...sh, update(T) {
    sitPose(b, T, .3); const y = T > 51.75; b.setFace(y ? 'shock' : 'calm'); if (y) { b.armL.rotation.z = -2.6; b.armR.rotation.z = 2.6; b.head.rotation.x = -.3; } b.paci.visible = !y;
    const k = easeOut(seg(T, 51.1, 52.7)); look(camera, lerp(-1.5, -.5, k), 2.2, lerp(6, 4.2, k), 0, 2.1, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 51.8, '*YAWN*', '#ffffff', .13, true), vignette: .55, punch: 51.12 };
  } };
});
// 34 …and falls asleep – Zzz, head drops
S(52.7, 54.0, () => {
  const { sh, scene } = street({ seed: 34, race: true, sky: 0x8d7fd6, sun: 1.4 }); const camera = sh.camera; const { rig, b } = boardRig(scene, 'sleep'); const z = zzz(scene);
  return { ...sh, update(T) {
    sleepPose(b, T); z(T, .6, 3, 0);
    const k = ease(seg(T, 52.7, 54.0)); look(camera, lerp(3, 1.5, k), 2.5, lerp(5.5, 4.8, k), 0, 2.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 52.85, 'ASLEEP?!', '#8fe3ff', .13, true), vignette: .45, punch: 52.72 };
  } };
});
// 35 her skateboard keeps rolling – low angle, wheels, sleeping baby rolls on
S(54.0, 55.4, () => {
  const { sh, scene, fans } = street({ seed: 35, race: true, fans: 14, fx0: 0, fx1: 40 }); const camera = sh.camera; const { rig, b } = boardRig(scene, 'sleep'); rig.rotation.y = HALF; const z = zzz(scene); const { rig: hr, h, w } = hankRig(scene, 'grin', 1); hr.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = T - 54.0; const bx = 20 + u * 9; rig.position.set(bx, 0, 2); sleepPose(b, T); z(T, bx + .5, 2.6, 2); hr.position.set(bx + 6 + u * 2, 1, -2); flyPose(h, T); w.userData.setFlame(1, T); fans(T, 1);
    look(camera, bx + 5, 1.6, 9.5, bx + 1, 1.8, 1, .04, T); sh.focus(bx, 0, 0);
    return { popups: P(T, 54.1, 'STILL ROLLING!', '#ffffff', .13, true), punch: 54.02, speed: .3 };
  } };
});
// 36 her tiny nose crosses the line… – slow-motion side view at the finish line
S(55.4, 57.0, () => {
  const { sh, scene, fans } = street({ seed: 36, race: true, fans: 14, fx0: 20, fx1: 60 }); const camera = sh.camera; finishLine(scene, 40); const { rig, b } = boardRig(scene, 'sleep'); rig.rotation.y = HALF; const { rig: hr, h, w } = hankRig(scene, 'determined', 1); hr.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = (T - 55.4) / 1.6; const bx = lerp(35.5, 38.6, u), hx = bx - 3.6; rig.position.set(bx, 0, 2.5); sleepPose(b, T * .3); hr.position.set(hx, 1, -1.5); flyPose(h, T * .3); w.userData.setFlame(1, T * .3); fans(T * .3, 1);
    look(camera, 38, 2.5, 13, 38, 2.5, 0, 0, T); sh.focus(38, 0, 0);
    return { popups: P(T, 55.5, 'SLOW MOTION...', '#ffffff', .13, true), punch: 55.42, vignette: .3 };
  } };
});
// 37 one millimeter before Hank! – photo finish freeze, flash, zoom on nose
S(57.0, 58.85, () => {
  const { sh, scene, fans } = street({ seed: 37, race: true, fans: 14, fx0: 20, fx1: 60 }); const camera = sh.camera; finishLine(scene, 40, '', false); const { rig, b } = boardRig(scene, 'sleep'); rig.rotation.y = HALF; const { rig: hr, h, w } = hankRig(scene, 'shock', 1); hr.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = seg(T, 57.0, 57.6); const bx = lerp(38.6, 39.65, u); rig.position.set(bx, 0, 2.5); sleepPose(b, 1); hr.position.set(bx - 3.45, 1, -1.5); flyPose(h, 1); w.userData.setFlame(1, 1); fans(1, 1);
    const k = easeOut(seg(T, 57.0, 58.6)); look(camera, lerp(38, 39.8, k), lerp(2.8, 2.3, k), lerp(14, 10, k), lerp(37.5, 39.8, k), lerp(2.5, 1.9, k), lerp(0, 2.5, k), 0, T); sh.focus(38, 0, 0);
    return { popups: P(T, 57.1, 'PHOTO FINISH!', '#ffffff', .13, true, 1.0).concat(P(T, 58.0, '1 MILLIMETER!', '#ffd23a', .13, true)), punch: T > 57.95 ? 58.0 : 57.02, flash: T > 57.55 && T < 57.75 ? .7 : 0, vignette: .3 };
  } };
});
// 38 Baby Bella wins… in her sleep! – podium, sleeping Bella hugging the golden carrot, confetti
S(58.85, 60.65, () => {
  const { sh, scene, fans } = street({ seed: 38, race: true, fans: 12, fx0: -20, fx1: 20 }); const camera = sh.camera; box(scene, 4, 2.4, 4, 0xffffff, 0, 1.2, 0, .15); box(scene, 4.1, .3, 4.1, 0xffd23a, 0, 2.45, 0, .05); const s = sign('1', 1.4, 1.2, '#ffd23a', '#1b1f2a'); s.position.set(0, 1.2, 2.1); scene.add(s);
  const { rig, b } = boardRig(scene, 'sleep'); rig.position.y = 2.5; const c = carrot(scene, .5); const cf = confettiSystem(scene, 60, new THREE.Vector3(0, 10, 0)); const z = zzz(scene);
  return { ...sh, update(T) {
    sleepPose(b, T); c.position.set(.7, 3.9, .8); c.rotation.z = -.5; fans(T, 1); cf(T - 58.9); z(T, .6, 5.4, 0);
    const k = ease(seg(T, 58.85, 60.65)); look(camera, lerp(-6, 4, k), lerp(4, 5, k), lerp(11, 10, k), 0, 3.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 58.9, 'BELLA WINS!', '#ff5fa2', .13, true, 1.4).concat(P(T, 60.35, 'ASLEEP!', '#8fe3ff', .13, true)), punch: T > 60.3 ? 60.38 : 58.87 };
  } };
});
// 39 And Hank? He grabs a broom – Hank sad, walker smoking, broom handed over
S(60.65, 62.2, () => {
  const { sh, scene } = street({ seed: 39, race: true }); const camera = sh.camera; const { rig, h, w } = hankRig(scene, 'tired', 1); rig.rotation.y = .4; const brm = broom(scene); const ds = dustSystem(scene, 10, 0x777777);
  return { ...sh, update(T) {
    holdPose(h, T); const got = T > 61.45; if (got) { h.armR.rotation.x = -.6; brm.position.set(0, 0, 0); h.armR.add(brm); brm.position.set(0, -1.8, .4); brm.rotation.x = .3; } else { scene.add(brm); brm.position.set(3.5, 2.6 + (1 - seg(T, 60.9, 61.45)) * 6, 1); brm.rotation.set(0, 0, .3); } ds((T * 1.3) % 1.2, 0, -1);
    const k = ease(seg(T, 60.65, 62.2)); look(camera, lerp(-3, -1, k), 5, lerp(12, 10, k), .5, 4.3, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 60.75, 'AND HANK?', '#ffffff', .13, true, .8).concat(P(T, 61.55, 'A BROOM...', '#e6c35c', .13, true)), punch: T > 61.5 ? 61.53 : 60.67 };
  } };
});
// 40 starts sweeping the whole town – rocket broom twist: he straps a booster on and sweeps at turbo speed
S(62.2, 64.0, () => {
  const { sh, scene } = street({ seed: 40 }); const camera = sh.camera; trash(scene, 120, -20, 80, -6, 6, 40); const h = hank('grin'); h.g.rotation.y = HALF; scene.add(h.g); const brm = broom(h.armR); brm.position.set(0, -1.8, .6); brm.rotation.x = .5; const ds = dustSystem(scene, 30, 0xd9cbb0); const sp = sparkTrail(scene, 30);
  return { ...sh, update(T) {
    const u = T - 62.2; const x = -10 + u * 16; h.g.position.x = x; sweepPose(h, T * 3); runPose(h, T * 18, .6); h.armL.rotation.x = -.9; h.armR.rotation.x = -.7; ds((u * 3) % 1.2, x + 1, 1); sp(T, x - 1, 1, 0);
    look(camera, x + 9, 4.5, 15, x, 3.5, 0, .1, T); sh.focus(x, 0, 0);
    return { popups: P(T, 62.3, 'SWEEP SWEEP!', '#ffd23a', .13, true), punch: 62.22, speed: .6 };
  } };
});
// 41 What would you do to beat a baby? – Hank (with broom) and sleeping Bella side by side, facing camera
S(64.0, 65.4, () => {
  const { sh, scene, fans } = street({ seed: 41, race: true, fans: 10, fx0: -18, fx1: 18 }); const camera = sh.camera; const h = hank('shock'); h.g.position.set(-2.2, 0, 0); scene.add(h.g); broom(h.armR).position.set(0, -1.8, .4); const { rig, b } = boardRig(scene, 'sleep'); rig.position.set(2.2, 0, 1); const z = zzz(scene);
  return { ...sh, update(T) {
    shockPose(h, T); h.armR.rotation.z = .4; h.head.rotation.y = .4; sleepPose(b, T); z(T, 2.8, 3, 1); fans(T, .4);
    const k = ease(seg(T, 64.0, 65.4)); look(camera, lerp(-1, 1, k), 4.5, lerp(17, 15.5, k), 0, 3.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 64.05, 'WHAT WOULD YOU DO?', '#ffd23a', .13, true), punch: 64.02 };
  } };
});
// 42 end – finish-line party: crowd cheering, confetti, Bella asleep on the podium, Hank sweeping past
S(65.4, 68.0, () => {
  const { sh, scene, fans } = street({ seed: 42, race: true, fans: 14, fx0: -24, fx1: 24 }); const camera = sh.camera; finishLine(scene, 0, '', false); { const s = sign('CHAMPION: BELLA', 16, 3, '#1b1f2a', '#ffd23a'); s.position.set(0, 8, -9); scene.add(s); [-7, 7].forEach(x => box(scene, .5, 8, .5, 0xffffff, x, 4, -9.3, .1)); } box(scene, 4, 2.4, 4, 0xffffff, 3, 1.2, -3, .15); const { rig, b } = boardRig(scene, 'sleep'); rig.position.set(3, 2.4, -3); const c = carrot(scene, .5); c.position.set(3.7, 3.8, -2.2); const z = zzz(scene);
  const h = hank('grin'); h.g.rotation.y = HALF; scene.add(h.g); broom(h.armR).position.set(0, -1.8, .6); const cf = confettiSystem(scene, 70, new THREE.Vector3(0, 12, 0)); const sp = sparkles(scene, 20);
  return { ...sh, update(T) {
    fans(T, 1); sleepPose(b, T); z(T, 3.5, 5.3, -3); cf(T - 65.45); sp(T, 3, 2.5, -3, 1); const u = T - 65.4; h.g.position.set(-14 + u * 6, 0, 3); sweepPose(h, T * 2); runPose(h, T * 10, .5); h.armR.rotation.x = -.7;
    const k = ease(seg(T, 65.4, 68)); look(camera, lerp(-8, 8, k), lerp(5, 7, k), lerp(19, 18, k), 0, 4.5, -1, 0, T); sh.focus(0, 0, 0);
    return { endcard: T - 66.4, popups: P(T, 65.45, 'FOLLOW FOR PART 2!', '#ffd23a', .3, false, .95), punch: 65.42 };
  } };
});
