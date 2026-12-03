// RC17 – In a town where you get a superpower for one minute on your birthday. Timed to rc17/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem } from '../kit.js';

export const TOTAL = 67.4;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 0.4;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const THEO = { skin: SKINS.tan, shirt: 0x4361ee, pants: 0x2b2d42, hair: 'curly', hairColor: 0x2a1d14, shoes: 0xffffff, face: 'grin' };
const EDNA = { skin: SKINS.pale, shirt: 0xc77dff, pants: 0x6a4c93, dress: 0xc77dff, hair: 'bun', hairColor: 0xe0e0e0, glasses: true, shoes: 0x6a4c93, face: 'grin' };
const BAKER = { skin: SKINS.light, shirt: 0xffffff, pants: 0x6d4c41, hair: 'bald', face: 'grin', mustache: true };
const PIGGUY = { skin: SKINS.brown, shirt: 0x90be6d, pants: 0x3d405b, hair: 'side', hairColor: 0x111111, face: 'tired' };
const COLS = [0xffadad, 0xffd6a5, 0xfdffb6, 0xcaffbf, 0x9bf6ff, 0xa0c4ff, 0xbdb2ff, 0xffc6ff];

// ---------- helpers ----------
function partyHat(c, col = 0xff006e) {
  const h = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.3, 16), M(col)); h.position.set(.15, 1.95, 0); h.rotation.z = -.15; h.castShadow = true; c.head.add(h);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), M(0xffd23a)); pom.position.set(.05, 2.62, 0); c.head.add(pom); return h;
}
function chefHat(c) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.75, .6, 1.2, 16), M(0xffffff)); h.position.y = 1.9; c.head.add(h); const t = new THREE.Mesh(new THREE.SphereGeometry(.85, 16, 10), M(0xffffff)); t.position.y = 2.55; c.head.add(t); }
function fadable(c) {
  const ms = []; c.g.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; ms.push(m); } });
  return (a, tint = 0) => ms.forEach(m => { m.material.opacity = a; m.material.depthWrite = a > .95; m.visible = a > .01; m.castShadow = a > .5; if (m.material.emissive) { m.material.emissive.setHex(0x9fe8ff); m.material.emissiveIntensity = tint; } });
}
function timerBoard(parent, w = 6, h = 3) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .4), [M(0x222222), M(0x222222), M(0x222222), M(0x222222), new THREE.MeshBasicMaterial({ map: tex }), M(0x222222)]); m.castShadow = true; parent.add(m);
  let last = ''; return { m, set(txt, col = '#3ee86b', label = 'POWER TIMER') { const k = txt + col + label; if (k === last) return; last = k;
    g.fillStyle = '#10121a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#ffd23a'; g.lineWidth = 14; g.strokeRect(8, 8, 496, 240);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23a'; g.font = `700 40px ${FONT}`; g.fillText(label, 256, 48);
    g.fillStyle = col; g.font = `700 150px ${FONT}`; g.fillText(txt, 256, 160); tex.needsUpdate = true; } };
}
const fmt = s => '0:' + String(Math.max(0, Math.ceil(s))).padStart(2, '0');
function cake(parent, x, y, z, s = 1, col = 0xff8fab) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const a = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, .8, 24), M(col)); a.position.y = .4; a.castShadow = true; g.add(a);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, .7, 24), M(0xfff1e6)); b.position.y = 1.15; b.castShadow = true; g.add(b);
  for (let i = 0; i < 5; i++) { const an = i / 5 * Math.PI * 2; box(g, .12, .5, .12, [0x3a86ff, 0xffbe0b, 0x06d6a0][i % 3], Math.cos(an) * .5, 1.75, Math.sin(an) * .5, .03); const f = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb703 })); f.position.set(Math.cos(an) * .5, 2.08, Math.sin(an) * .5); g.add(f); }
  return g;
}
function table(parent, x, z, w = 10) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, w, .35, 3.4, 0xffffff, 0, 2.6, 0, .05); box(g, w + .1, .8, 3.5, 0xff8fab, 0, 2.2, 0, .05);
  [[-w / 2 + .5, -1.3], [w / 2 - .5, -1.3], [-w / 2 + .5, 1.3], [w / 2 - .5, 1.3]].forEach(([a, b]) => box(g, .3, 2.4, .3, 0x6b4a2f, a, 1.2, b, .05));
  for (let i = 0; i < Math.floor(w / 3.2); i++) cake(g, -w / 2 + 1.8 + i * 3.2, 2.78, 0, .8, [0xff8fab, 0xa0c4ff, 0xcaffbf][i % 3]);
  return g;
}
function balloons(parent, x, z, n = 5, seed = 1) {
  const r = rng(seed); const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  for (let i = 0; i < n; i++) { const bx = (r() - .5) * 2.4, by = 8 + r() * 2.5, bz = (r() - .5) * 1.5;
    const b = new THREE.Mesh(new THREE.SphereGeometry(.75, 16, 12), M(pick([0xff006e, 0xffbe0b, 0x3a86ff, 0x8338ec, 0x06d6a0]), { roughness: .3 })); b.scale.y = 1.2; b.position.set(bx, by, bz); b.castShadow = true; g.add(b);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, by - 2, 4), M(0xffffff)); l.position.set(bx / 2, (by + 2) / 2 - .5, bz / 2); l.lookAt(bx, by, bz); g.add(l); }
  return g;
}
function bunting(scene, z, y = 10, x0 = -60, x1 = 60) {
  const cols = [0xff006e, 0xffbe0b, 0x3a86ff, 0x06d6a0, 0x8338ec];
  for (let x = x0, i = 0; x < x1; x += 1.6, i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.1, 3), M(cols[i % 5])); f.rotation.x = Math.PI; f.position.set(x, y - .6 + Math.sin(x * .25) * .3, z); scene.add(f); }
}
function makeBus(scene, col = 0xffc300) {
  const bus = vehicle(scene, col, 16, true);
  [-5.4, 5.4].forEach(x => [-1.85, 1.85].forEach(zz => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, .7, 18), M(0x1a1a1a)); w.rotation.x = Math.PI / 2; w.position.set(x, .2, zz); w.castShadow = true; bus.add(w); }));
  const bs = sign('NO BRAKES', 6, 1.2, '#222222', '#ffc300'); bs.position.set(0, 2.2, 1.85); bus.add(bs);
  bus.position.y = 1.6; return bus;
}
function pigeon(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  box(g, .9, .7, 1.2, 0x8d99ae, 0, .55, 0, .25); box(g, .55, .55, .55, 0x5c677d, 0, 1.05, .5, .2); box(g, .18, .14, .3, 0xffa62b, 0, 1.0, .85, .04);
  box(g, .1, .1, .05, 0x111111, .2, 1.15, .72, .02); box(g, .1, .1, .05, 0x111111, -.2, 1.15, .72, .02);
  box(g, .1, .3, .1, 0xffa62b, .2, .15, 0, .02); box(g, .1, .3, .1, 0xffa62b, -.2, .15, 0, .02);
  const wl = box(g, .12, .5, .9, 0x6c757d, .5, .65, -.05, .05), wr = box(g, .12, .5, .9, 0x6c757d, -.5, .65, -.05, .05);
  return { g, flap(T, k = 1) { wl.rotation.z = -Math.abs(Math.sin(T * 25)) * k; wr.rotation.z = Math.abs(Math.sin(T * 25)) * k; } };
}
function sparkles(scene, n = 30, col = 0xfff36b) {
  const r = rng(4); const ps = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.18, 0), new THREE.MeshBasicMaterial({ color: col, transparent: true })); scene.add(m); ps.push({ m, a: r() * 7, r: .6 + r() * 1.6, sp: 1 + r() * 2, h: r() }); }
  return (T, x, y, z, k = 1) => ps.forEach(p => { const a = p.a + T * p.sp; const u = (T * .7 + p.h) % 1; p.m.position.set(x + Math.cos(a) * p.r, y + u * 3, z + Math.sin(a) * p.r); p.m.material.opacity = k * (1 - u); p.m.visible = k > .01; p.m.rotation.y = T * 4; });
}

// ---- poses ----
function liftPose(c, T, k = 1) { resetPose(c); c.armL.rotation.z = -3.0; c.armR.rotation.z = 3.0; c.legL.rotation.z = -.18; c.legR.rotation.z = .18; c.hips.position.y = 1.85 + Math.sin(T * 30) * .03 * k; c.head.rotation.x = -.15; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5 + Math.sin(T * 9) * .08; c.armR.rotation.z = .15; c.head.rotation.y = 0; }
function flexPose(c, T) { resetPose(c); c.armL.rotation.z = -1.5; c.armR.rotation.z = 1.5; c.armL.rotation.x = -.2 + Math.sin(T * 8) * .1; c.armR.rotation.x = -.2 - Math.sin(T * 8) * .1; c.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .08; }
function shrugPose(c, T) { idlePose(c, T, .3); c.armL.rotation.z = -.9; c.armR.rotation.z = .9; c.armL.rotation.x = -.6; c.armR.rotation.x = -.6; }
function jumpPose(c) { resetPose(c); c.legL.rotation.x = -1.1; c.legR.rotation.x = -.3; c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; c.hips.rotation.x = .15; }
function lookHands(c, T) { resetPose(c); c.armL.rotation.x = -1.3; c.armR.rotation.x = -1.3; c.armL.rotation.z = .3; c.armR.rotation.z = -.3; c.head.rotation.x = .35; c.hips.position.y = 2 + Math.sin(T * 2) * .03; }
function bakePose(c, T) { resetPose(c); const s = Math.sin(T * 40); c.armL.rotation.x = -1.2 + s * .6; c.armR.rotation.x = -1.2 - s * .6; c.hips.position.y = 2 + Math.abs(s) * .1; }

// ---------- environments ----------
function street(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xbfe6ff, fog: o.fog ?? [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.ground ?? 0xe7dcc6, 1200); patch(scene, 0, 12, 1200, 9, 0x5f6673, .02);
  for (let i = -40; i < 40; i++) patch(scene, i * 6, 12, 2.6, .35, 0xf2f2f2, .03);
  const cols = o.cols ?? COLS;
  for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -10, 11.5, 12 + (i * 5) % 10, 10, cols[(i + (o.seed ?? 0)) % cols.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 46, 13, 12 + (i * 3) % 8, 10, cols[(i + 2) % cols.length]);
  [-30, -6, 18, 42].forEach(x => tree(scene, x, -1.5, 0x6fcf4a, .9));
  [-42, -18, 6, 30].forEach(x => lamp(scene, x, -1));
  if (o.party !== false) { bunting(scene, -2, 10.5); [-24, 0, 24].forEach((x, i) => balloons(scene, x, -3, 5, i + (o.seed ?? 0))); }
  return { sh, scene };
}
function crowd(scene, n, seed, o = {}) {
  const r = rng(seed); const list = [];
  for (let i = 0; i < n; i++) {
    const c = randomChar(o.face ?? pick(['happy', 'calm', 'grin']), { glasses: false }); const zs = o.zs ?? [2, 5, 17, 20];
    c.g.position.set((o.x0 ?? -30) + r() * (o.xr ?? 60), 0, zs[i % zs.length] + (r() - .5) * 1.2);
    c.g.rotation.y = o.ry ?? ((r() < .5 ? 1 : -1) * Math.PI / 2); c.x0 = c.g.position.x; c.dir = Math.sign(Math.sin(c.g.rotation.y)) || 1; c.sp = 2.2 + r() * 1.2; c.ph = r() * 9;
    if (o.hats) partyHat(c, pick([0xff006e, 0x3a86ff, 0x06d6a0, 0x8338ec]));
    scene.add(c.g); list.push(c);
  }
  return list;
}
function walkAll(list, T) { list.forEach(c => { c.g.position.x = c.x0 + c.dir * c.sp * T; runPose(c, T * 7 + c.ph, .45); c.hips.rotation.x = .05; }); }
function bakery() {
  const sh = makeShell({ sky: 0xffe5c4, fog: null, sun: 2.0, hemi: 1.3, shadowSize: 25 }); const { scene } = sh;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), M(0xf4d6a0)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), M(0xffb4a2)); wall.position.set(0, 15, -8); wall.receiveShadow = true; scene.add(wall);
  const s = sign('BAKERY', 9, 1.8, '#9d4edd', '#ffffff'); s.position.set(0, 12, -7.7); scene.add(s);
  box(scene, 20, 3, 3, 0x8d5524, 0, 1.5, 0, .1); box(scene, 20.4, .3, 3.4, 0xfff1e6, 0, 3.1, 0, .05);
  const oven = box(scene, 4, 5, 3, 0x6c757d, -11, 2.5, -5.5, .2); box(scene, 2.6, 1.6, .2, M(0xff7b00, { emissive: 0xff5400, emissiveIntensity: 1 }), -11, 2.6, -3.95, .05);
  return { sh, scene };
}

// ======================= SHOTS =======================
// 1. HOOK flash-forward: Theo holds a bus over his head
function liftScene(o = {}) {
  const { sh, scene } = street({ seed: 3 });
  const t = makeChar({ ...THEO, face: 'determined' }); t.g.position.set(-1.3, 0, 10); scene.add(t.g); partyHat(t);
  const e = makeChar(EDNA); e.g.position.set(2.2, 0, 10.4); e.g.rotation.y = -.15; scene.add(e.g); const ef = fadable(e);
  const bus = makeBus(scene); bus.position.set(0, 5.0, 10.2);
  const tb = table(scene, -16, 2, 10);
  return { sh, scene, t, e, ef, bus, tb };
}
S(0, 2.0, () => {
  const L = liftScene(); const { sh } = L; const camera = sh.camera;
  const ppl = crowd(L.scene, 5, 5, { zs: [3.5, 4.5], x0: -14, xr: 28, face: 'shock', ry: 0, hats: true });
  return { ...sh, update(T) {
    liftPose(L.t, T); liftPose(L.e, T); L.ef(0); L.bus.rotation.z = Math.sin(T * 3) * .03; ppl.forEach((c, i) => cheerPose(c, T + i));
    const k = easeOut(seg(T, 0, 2.0)); look(camera, lerp(-7, -3, k), lerp(1.5, 2.5, k), lerp(38, 31, k), 0, 5.5, 10, .06, T); sh.focus(0, 0, 10);
    return { popups: P(T, .05, 'HE LIFTED A BUS?!', '#ffd23a', .13, true), punch: 0, vignette: .2 };
  } };
});
// 2. orbit low, one hand
S(2.0, 3.6, () => {
  const L = liftScene(); const { sh } = L; const camera = sh.camera;
  return { ...sh, update(T) {
    liftPose(L.t, T); L.t.armL.rotation.z = -.3; liftPose(L.e, T); L.ef(0); L.t.setFace('grin');
    const a = lerp(.8, -.4, ease(seg(T, 2.0, 3.6))); look(camera, -1.3 + Math.sin(a) * 22, 2.4, 10 + Math.cos(a) * 22, -1, 5.2, 10); sh.focus(0, 0, 10);
    return { popups: P(T, 2.05, 'WITH ONE HAND!', '#7fe08a', .13, true), punch: 2.0 };
  } };
});
// 3. "or did he?" – freeze-frame, shimmer under the bus
S(3.6, 4.86, () => {
  const L = liftScene(); const { sh } = L; const camera = sh.camera;
  return { ...sh, update(T) {
    liftPose(L.t, 3.6); L.t.armL.rotation.z = -.3; liftPose(L.e, 3.6); L.ef(.12 + Math.sin(T * 20) * .05, .6); L.t.setFace('grin');
    const u = easeOut(seg(T, 3.6, 4.86)); look(camera, lerp(1.5, 1.8, u), 3.8, lerp(30, 26, u), 1, 5, 10); sh.focus(0, 0, 10);
    return { popups: P(T, 3.65, '...OR DID HE?', '#c77dff', .13, true), punch: 3.6, vignette: .55, flash: .06, flashColor: '200,120,255' };
  } };
});
// 4. "In a town where" – wide party street
S(4.86, 6.6, () => {
  const { sh, scene } = street({ seed: 1, front: false }); const camera = sh.camera;
  const ppl = crowd(scene, 12, 9, { zs: [2, 5, 9, 15, 19], x0: -26, xr: 52, hats: true });
  const conf = confettiSystem(scene, 80, new THREE.Vector3(0, 10, 8));
  return { ...sh, update(T) {
    walkAll(ppl, T - 4.86); conf((T - 4.86) * .8); const k = ease(seg(T, 4.86, 6.6));
    look(camera, lerp(-6, 3, k), lerp(26, 14, k), lerp(52, 40, k), 0, lerp(3, 5, k), 8); sh.focus(0, 0, 8);
    return { popups: P(T, 4.9, 'SUPERPOWER TOWN', '#ffd23a', .13, true), punch: 4.86 };
  } };
});
// 5. power timer: one minute on your birthday
S(6.6, 8.5, () => {
  const { sh, scene } = street({ seed: 2 }); const camera = sh.camera;
  const pole = box(scene, .5, 8, .5, 0x666666, 0, 4, 4, .1); const tb = timerBoard(scene, 7, 3.5); tb.m.position.set(0, 9.5, 4.3);
  const c = makeChar({ skin: SKINS.light, shirt: 0xff5fa2, pants: 0x23314d, hair: 'long', hairColor: 0xf2c26b, face: 'grin' }); c.g.position.set(-3, 0, 8); c.g.rotation.y = .4; scene.add(c.g); partyHat(c, 0x3a86ff);
  return { ...sh, update(T) {
    tb.set(fmt(60 - (T - 6.6) * 1.6)); cheerPose(c, T);
    const u = ease(seg(T, 6.6, 8.5)); look(camera, lerp(4, 1, u), lerp(5, 7, u), lerp(24, 19, u), 0, 7.2, 4); sh.focus(0, 0, 6);
    return { popups: P(T, 6.8, '1 MINUTE ONLY!', '#ff4d4d', .13, true) };
  } };
});
// 6. baker: super speed
S(8.5, 11.6, () => {
  const { sh, scene } = bakery(); const camera = sh.camera;
  const b = makeChar(BAKER); chefHat(b); b.g.position.set(0, 0, -3.2); scene.add(b.g);
  const cakes = []; for (let i = 0; i < 24; i++) { const ck = cake(scene, -9 + (i % 8) * 2.6, 3.25 + Math.floor(i / 8) * 1.9, -.6 + (i % 2) * .5, .75, [0xff8fab, 0xa0c4ff, 0xcaffbf, 0xffd6a5][i % 4]); ck.visible = false; cakes.push(ck); }
  const ghosts = []; for (let i = 0; i < 3; i++) { const gch = makeChar(BAKER); chefHat(gch); scene.add(gch.g); fadable(gch)(.25 - i * .07); ghosts.push(gch); }
  return { ...sh, update(T) {
    const sp = T > 9.4; const x = sp ? Math.sin(T * 9) * 8 : 0;
    b.g.position.x = x; bakePose(b, T); b.setFace(sp ? 'grin' : 'happy');
    ghosts.forEach((gh, i) => { gh.g.visible = sp; gh.g.position.set(Math.sin((T - .04 * (i + 1)) * 9) * 8, 0, -3.2); bakePose(gh, T); });
    const n = sp ? Math.floor((T - 9.4) * 11) : 0; cakes.forEach((c, i) => c.visible = i < n);
    if (T < 10.0) look(camera, 0, 5.5, lerp(17, 15, seg(T, 8.5, 10)), 0, 4.2, -1); else { const u = seg(T, 10.0, 11.6); look(camera, lerp(-6, -3, u), 5, lerp(14, 12, u), -2, 4, 0, .05, T); }
    return { popups: [...P(T, 8.55, 'SUPER SPEED', '#ff9f1c', .13, true, 2.4), ...P(T, 10.95, '1000 CAKES!', '#ff8fab', .13, true)], speed: sp ? .7 : 0, punch: T > 10.95 ? 10.95 : T > 10.0 ? 10.0 : 9.4 };
  } };
});
// 7. Grandma Edna turns invisible, wins hide and seek
S(11.6, 15.2, () => {
  const { sh, scene } = street({ seed: 4, front: false }); const camera = sh.camera;
  tree(scene, 6, 6, 0x52b788, 1.1);
  const e = makeChar(EDNA); e.g.position.set(0, 0, 8); scene.add(e.g); partyHat(e, 0x8338ec); const ef = fadable(e);
  const kids = []; for (let i = 0; i < 3; i++) { const k = randomChar('shock', { glasses: false }); k.g.scale.setScalar(.7); scene.add(k.g); kids.push(k); }
  return { ...sh, update(T) {
    const a = 1 - seg(T, 12.84, 13.5); ef(a < 1 ? a * .9 + .02 * Math.sin(T * 30) : 1, (1 - a) * .8); idlePose(e, T, .4); e.armR.rotation.z = .6;
    kids.forEach((k, i) => { const ang = T * .8 + i * 2.1; const R = 6 + i; k.g.position.set(Math.cos(ang) * R, 0, 8 + Math.sin(ang) * R * .5); k.g.rotation.y = -ang; runPose(k, T * 11 + i, .7); });
    if (T < 13.6) { const u = ease(seg(T, 11.6, 13.6)); look(camera, lerp(3, 1, u), 5.5, lerp(22, 17, u), 0, 3.8, 8); }
    else { const u = seg(T, 13.6, 15.2); look(camera, lerp(-9, -6, u), 9, 24, 0, 2, 8); }
    sh.focus(0, 0, 8);
    return { popups: [...P(T, 11.72, 'GRANDMA EDNA', '#c77dff', .13, true, 1.1), ...P(T, 12.84, 'INVISIBLE!', '#9bf6ff', .13, true, 1.0), ...P(T, 13.9, 'WINS HIDE & SEEK', '#ffd23a', .13, false)], punch: T > 13.6 ? 13.6 : 12.84 };
  } };
});
// 8. pigeon guy
S(15.2, 18.4, () => {
  const { sh, scene } = street({ seed: 5, party: false, cols: [0xd8e2dc, 0xffe5d9, 0xffcad4, 0xf4acb7] }); const camera = sh.camera;
  bench(scene, 0, 7.4);
  const c = makeChar(PIGGUY); c.g.position.set(0, 0, 8); scene.add(c.g); partyHat(c, 0x06d6a0);
  const r = rng(11); const ps = []; for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, rr = 2.4 + r() * 3.2; const p = pigeon(scene, Math.cos(a) * rr, 0, 9 + Math.sin(a) * rr * .6, .9); p.g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)) + Math.PI; p.ph = r() * 9; ps.push(p); }
  const top = pigeon(scene, 0, 0, 0, .9); c.head.add(top.g); top.g.position.set(0, 1.5, 0); top.g.scale.setScalar(.6);
  return { ...sh, update(T) {
    idlePose(c, T, .3); c.armR.rotation.x = -.7; c.armR.rotation.z = Math.sin(T * 5) * .2; c.setFace(T > 17.5 ? 'tired' : 'happy');
    ps.forEach((p, i) => { p.g.position.y = Math.abs(Math.sin(T * 6 + p.ph)) * .25; p.flap(T + p.ph, i % 3 === 0 ? 1 : .2); });
    top.flap(T, .5);
    if (T < 17.0) { const u = ease(seg(T, 15.2, 17.0)); look(camera, lerp(6, 3, u), 4.5, lerp(22, 18, u), 0, 3.4, 8.5); }
    else { const u = seg(T, 17.0, 18.4); look(camera, 0, 5.4, lerp(17, 15.5, u), 0, 4.8, 8); }
    sh.focus(0, 0, 8);
    return { popups: [...P(T, 15.3, 'PIGEON TALKER', '#adb5bd', .13, true, 2.2), ...P(T, 17.52, 'USELESS.', '#ff4d4d', .13, true)], punch: T > 17.52 ? 17.52 : 17.0 };
  } };
});
// 9. minute ends: baker slows down, timer hits 0:00
S(18.4, 22.0, () => {
  const { sh, scene } = street({ seed: 6 }); const camera = sh.camera;
  box(scene, .5, 8, .5, 0x666666, 0, 4, 4, .1); const tb = timerBoard(scene, 7, 3.5); tb.m.position.set(0, 9.5, 4.3);
  const b = makeChar(BAKER); chefHat(b); b.g.rotation.y = Math.PI / 2; scene.add(b.g);
  return { ...sh, update(T) {
    const left = clamp(3 - (T - 18.4) * 2.0, 0, 3); tb.set(fmt(left), left > 0 ? '#ffd23a' : '#ff3b3b');
    const stop = 19.9; const t = T - 18.4; const x = T < stop ? -14 + t * 9 : -14 + (stop - 18.4) * 9 + Math.min(T - stop, .6) * 2;
    b.g.position.set(x, 0, 8); if (T < stop) runPose(b, T * 18); else { resetPose(b); b.hips.rotation.x = .5; b.armL.rotation.x = -.4; b.armR.rotation.x = -.4; b.setFace('tired'); }
    if (T < 20.2) look(camera, x * .3 + 2, 6, 26, x * .3, 6, 6); else { const u = ease(seg(T, 20.2, 22.0)); look(camera, lerp(2, .5, u), 8.5, lerp(18, 14, u), 0, 9, 4); }
    sh.focus(0, 0, 6);
    return { popups: [...P(T, 18.45, 'TIME\'S UP!', '#ff4d4d', .13, true, 1.85), ...P(T, 20.3, 'GONE FOR 1 YEAR', '#ff9f1c', .13, true)], speed: T < stop ? .5 : 0, punch: T > 20.2 ? 20.2 : stop };
  } };
});
// 10. comment CTA: pigeon guy points at the viewer
S(22.0, 24.5, () => {
  const { sh, scene } = street({ seed: 7 }); const camera = sh.camera;
  const c = makeChar({ ...PIGGUY, face: 'grin' }); c.g.position.set(.4, 0, 9); scene.add(c.g); partyHat(c, 0x06d6a0);
  const p = pigeon(scene, 0, 0, 0, .9); c.armL.add(p.g); p.g.position.set(0, -1.6, 0); p.g.scale.setScalar(.55);
  const e = makeChar(EDNA); e.g.position.set(-4.5, 0, 5); scene.add(e.g); partyHat(e, 0x8338ec);
  return { ...sh, update(T) {
    pointPose(c, T); c.armL.rotation.z = -1.2; p.flap(T, .6); cheerPose(e, T);
    if (T < 23.4) { const u = seg(T, 22.0, 23.4); look(camera, lerp(2.4, 1.4, u), 4.2, lerp(20, 17, u), 0, 3.4, 8); }
    else { const u = seg(T, 23.4, 24.5); look(camera, lerp(-2.5, -1.8, u), 4, lerp(15.5, 14.5, u), .5, 3.6, 8); }
    sh.focus(0, 0, 8);
    return { popups: P(T, 22.05, 'YOUR POWER?', '#ffd23a', .13, true), cta: { kind: 'comment', t0: 22.08, text: 'COMMENT "POWER"', sub: 'what would you pick?' }, punch: 23.4 };
  } };
});
// 11. meet Theo, turns ten
S(24.5, 26.9, () => {
  const { sh, scene } = street({ seed: 8 }); const camera = sh.camera;
  const t = makeChar(THEO); t.g.position.set(0, 0, 9); scene.add(t.g); partyHat(t);
  table(scene, 0, 4.5, 10);
  const conf = confettiSystem(scene, 60, new THREE.Vector3(0, 8, 9));
  return { ...sh, update(T) {
    if (T < 25.6) idlePose(t, T); else cheerPose(t, T); conf(T - 25.6);
    if (T < 25.6) { const u = ease(seg(T, 24.5, 25.6)); look(camera, lerp(3, 1, u), 5, lerp(24, 18, u), 0, 3.8, 9); }
    else { const u = seg(T, 25.6, 26.9); look(camera, lerp(-3, -2, u), 4.4, lerp(18.5, 17, u), 0, 4.2, 9); }
    sh.focus(0, 0, 9);
    return { popups: [...P(T, 24.55, 'MEET THEO', '#4cc9f0', .13, true, 1.6), ...P(T, 26.2, 'HE TURNS 10!', '#ffd23a', .13, true)], punch: T > 25.6 ? 25.6 : 24.5 };
  } };
});
// 12. whole street counts down
function countScene(seed = 9) {
  const { sh, scene } = street({ seed });
  const t = makeChar(THEO); t.g.position.set(0, 0, 9); scene.add(t.g); partyHat(t);
  box(scene, .5, 8, .5, 0x666666, 6, 4, 3, .1); const tb = timerBoard(scene, 7, 3.5); tb.m.position.set(6, 9.5, 3.3);
  const ppl = crowd(scene, 8, 21, { zs: [4.5, 5.5, 13.5, 14.5], x0: -10, xr: 20, ry: 0, hats: true });
  ppl.forEach(c => { if (Math.abs(c.g.position.x) < 3 && c.g.position.z > 10) c.g.position.x += 6; c.g.rotation.y = Math.atan2(-c.g.position.x, 9 - c.g.position.z); });
  return { sh, scene, t, tb, ppl };
}
S(26.9, 28.6, () => {
  const C = countScene(); const { sh } = C; const camera = C.sh.camera;
  return { ...sh, update(T) {
    C.tb.set('1:00', '#ffd23a', 'THEO'); C.ppl.forEach((c, i) => cheerPose(c, T + i)); idlePose(C.t, T); C.t.setFace('determined');
    const u = ease(seg(T, 26.9, 28.6)); look(camera, lerp(-14, -8, u), lerp(14, 9, u), lerp(34, 28, u), 1, 4, 8); sh.focus(0, 0, 8);
    return { popups: P(T, 26.95, 'COUNTDOWN!', '#ff9f1c', .13, true), punch: 26.9 };
  } };
});
// 13. 3, 2, 1!
S(28.6, 30.75, () => {
  const C = countScene(); const { sh } = C; const camera = C.sh.camera;
  return { ...sh, update(T) {
    C.tb.set('1:00', '#ffd23a', 'THEO'); C.ppl.forEach((c, i) => cheerPose(c, T + i)); flexPose(C.t, T); C.t.setFace('determined');
    const beat = T < 29.36 ? 0 : T < 30.0 ? 1 : 2; const pushes = [[1.5, 5, 23], [-1.2, 5.2, 20], [0, 5.4, 17]];
    const [x, y, z] = pushes[beat]; look(camera, x, y, z, 0, 4.4, 9, beat === 2 ? .08 : 0, T); sh.focus(0, 0, 9);
    const n = ['3', '2', '1!'][beat]; const t0 = [28.64, 29.36, 30.0][beat];
    return { popups: P(T, t0, n, ['#7fe08a', '#ffd23a', '#ff4d4d'][beat], .14, true), punch: t0 };
  } };
});
// 14. nothing happens... 10 s, 20 s, no power
S(30.75, 33.1, () => {
  const C = countScene(10); const { sh } = C; const camera = C.sh.camera;
  return { ...sh, update(T) {
    C.tb.set(fmt(60 - (T - 30.75) * 4.3), '#3ee86b', 'THEO'); C.ppl.forEach((c, i) => { idlePose(c, T + i); c.setFace('neutral'); }); flexPose(C.t, T * .4); C.t.setFace('shock');
    const u = ease(seg(T, 30.75, 33.1)); look(camera, lerp(0, 3, u), 5, lerp(18, 21, u), 0, 4.2, 9); sh.focus(0, 0, 9);
    return { popups: [...P(T, 30.8, 'NOTHING?!', '#adb5bd', .13, true, 1.2), ...P(T, 32.0, '10 SECONDS...', '#ffd23a', .13, false)], punch: 32.0 };
  } };
});
S(33.1, 35.35, () => {
  const C = countScene(10); const { sh } = C; const camera = C.sh.camera;
  return { ...sh, update(T) {
    C.tb.set(fmt(50 - (T - 33.1) * 4.3), '#ffd23a', 'THEO'); C.ppl.forEach((c, i) => { idlePose(c, T + i); c.setFace('tired'); }); shrugPose(C.t, T); C.t.setFace(T > 34.3 ? 'tired' : 'neutral');
    if (T < 34.3) look(camera, 9, 11, 10, 6, 8.5, 3.3); else { const u = easeOut(seg(T, 34.3, 35.35)); look(camera, .5, 5.2, lerp(18, 15.5, u), 0, 4.6, 9); }
    sh.focus(2, 0, 6);
    return { popups: [...P(T, 33.16, '20 SECONDS...', '#ff9f1c', .13, false, 1.14), ...P(T, 34.32, 'NO POWER?', '#ff4d4d', .13, true)], punch: T > 34.3 ? 34.3 : 33.1 };
  } };
});
// 15. a bus with no brakes rolls down the hill
S(35.35, 37.85, () => {
  const sh = makeShell({ sky: 0xbfe6ff, fog: [150, 480], shadowSize: 50 }); const { scene, camera } = sh;
  ground(scene, 0xe7dcc6, 1200);
  const hill = new THREE.Group(); hill.rotation.x = .16; scene.add(hill); patch(hill, 0, -40, 10, 140, 0x5f6673, .05);
  for (let i = 0; i < 8; i++) { building(hill, -14, -i * 16, 11, 12 + (i * 5) % 8, 12, COLS[i % 8]); building(hill, 14, -i * 16 - 6, 11, 12 + (i * 3) % 8, 12, COLS[(i + 3) % 8]); }
  const bus = makeBus(hill); bus.rotation.y = -Math.PI / 2;
  return { ...sh, update(T) {
    const t = T - 35.35; const zz = -50 + t * t * 6 + t * 12; bus.position.set(0, 1.6 + Math.abs(Math.sin(T * 13)) * .2, zz); bus.rotation.z = Math.sin(T * 9) * .04;
    const wp = new THREE.Vector3(0, 4, zz); hill.localToWorld(wp);
    if (T < 36.7) look(camera, 3, wp.y + 5, wp.z + 26, wp.x, wp.y + 1, wp.z); else look(camera, 4, wp.y + 1.5, wp.z + 17, wp.x, wp.y + 2.5, wp.z, .1, T);
    sh.focus(wp.x, 0, wp.z);
    return { popups: [...P(T, 35.4, 'RUNAWAY BUS!', '#ff4d4d', .13, true, 1.3), ...P(T, 36.72, 'NO BRAKES!', '#ffd23a', .13, true)], speed: .5, punch: T > 36.7 ? 36.7 : 35.35, vignette: .2 };
  } };
});
// 16. straight at the cake table
S(37.85, 40.3, () => {
  const { sh, scene } = street({ seed: 11 }); const camera = sh.camera;
  const tb = table(scene, 0, 9, 10);
  const ppl = []; for (let i = 0; i < 4; i++) { const c = randomChar('shock', { glasses: false }); c.g.position.set(-4.5 + i * 3, 0, 5.6); scene.add(c.g); partyHat(c, pick([0xff006e, 0x3a86ff, 0x8338ec])); ppl.push(c); }
  const bus = makeBus(scene);
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.hips.position.y = 2 + Math.abs(Math.sin(T * 12 + i)) * .3; });
    const t = T - 37.85; bus.position.set(-60 + t * 18, 1.6, 13.5);
    if (T < 39.2) look(camera, -10, 6, 32, -6, 4, 10); else { const u = seg(T, 39.2, 40.3); look(camera, lerp(8, 6, u), 5, lerp(22, 20, u), 0, 3.6, 8); }
    sh.focus(0, 0, 10);
    return { popups: P(T, 37.9, 'THE CAKE TABLE!', '#ff8fab', .13, true), punch: 39.2, vignette: .15 };
  } };
});
// 17. Theo runs and jumps in front of the bus
S(40.3, 42.4, () => {
  const { sh, scene } = street({ seed: 12, front: false }); const camera = sh.camera;
  const t = makeChar({ ...THEO, face: 'determined' }); scene.add(t.g); partyHat(t);
  const bus = makeBus(scene);
  return { ...sh, update(T) {
    const u = seg(T, 40.3, 41.6); const jt = seg(T, 41.2, 41.8);
    const x = lerp(-14, 0, u); t.g.position.set(x, jt > 0 && jt < 1 ? Math.sin(jt * Math.PI) * 3 : 0, lerp(4, 11, seg(T, 41.0, 41.8))); t.g.rotation.y = T < 41.2 ? Math.PI / 2 : lerp(Math.PI / 2, -Math.PI / 2, seg(T, 41.2, 41.7));
    if (jt > 0 && jt < 1) jumpPose(t); else if (T < 41.2) runPose(t, T * 16); else liftPose(t, T);
    bus.position.set(lerp(-40, -7.5, seg(T, 40.3, 42.4)), 1.6, 11);
    if (T < 41.2) look(camera, x + 8, 4.5, 20, x, 3.5, 6); else look(camera, 10, 3.2, 26, -1, 4, 10, .05, T);
    sh.focus(x, 0, 8);
    return { popups: [...P(T, 40.35, 'THEO RUNS!', '#4cc9f0', .13, true, .85), ...P(T, 41.2, 'JUMP!', '#ffd23a', .13, true)], speed: .7, punch: 41.2 };
  } };
});
// 18. he lifts it! super strength
S(42.4, 44.3, () => {
  const L = liftScene(); const { sh } = L; const camera = sh.camera;
  return { ...sh, update(T) {
    const up = easeOut(seg(T, 42.48, 42.9)); L.bus.position.y = lerp(3.4, 5.0, up); L.bus.rotation.z = (1 - up) * .2;
    liftPose(L.t, T); L.t.armL.rotation.z = lerp(-1.5, -3, up); L.t.armR.rotation.z = lerp(1.5, 3, up); liftPose(L.e, T); L.ef(0);
    const kk = T > 42.9 ? Math.exp(-(T - 42.9) * 4) : 0;
    look(camera, lerp(-6, -2, seg(T, 42.4, 44.3)), 2, 30, -.5, 5.2, 10, .4 * kk, T); sh.focus(0, 0, 10);
    return { popups: [...P(T, 42.5, 'HE LIFTS IT!', '#ffd23a', .13, true, .86), ...P(T, 43.36, 'SUPER STRENGTH!', '#ff4d4d', .13, true)], punch: T > 43.36 ? 43.36 : 42.9, flash: kk * .2, flashColor: '255,230,120' };
  } };
});
// 19. follow CTA: orbit around the hero
S(44.3, 46.85, () => {
  const L = liftScene(); const { sh, scene } = L; const camera = sh.camera;
  const ppl = crowd(scene, 5, 31, { zs: [3.5, 4.5], x0: -14, xr: 28, ry: 0, hats: true, face: 'grin' });
  return { ...sh, update(T) {
    liftPose(L.t, T); L.t.setFace('grin'); liftPose(L.e, T); L.ef(0); ppl.forEach((c, i) => cheerPose(c, T + i));
    const a = lerp(-.5, .5, seg(T, 44.3, 46.85)); look(camera, Math.sin(a) * 24, 4, 10 + Math.cos(a) * 24, 0, 6, 10); sh.focus(0, 0, 10);
    return { popups: P(T, 44.35, 'HERO!', '#7fe08a', .13, true), cta: { kind: 'follow', t0: 44.35, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' } };
  } };
});
// 20. his minute runs out: 3, 2, 1, 0
S(46.85, 48.4, () => {
  const L = liftScene(); const { sh, scene } = L; const camera = sh.camera;
  box(scene, .5, 8, .5, 0x666666, 9, 4, 4, .1); const tb = timerBoard(scene, 7, 3.5); tb.m.position.set(9, 9.5, 4.3);
  return { ...sh, update(T) {
    tb.set('0:04', '#ff3b3b', 'THEO'); liftPose(L.t, T, 3); L.t.setFace('shock'); liftPose(L.e, T); L.ef(0);
    const u = ease(seg(T, 46.85, 48.4)); look(camera, lerp(14, 10, u), 9, lerp(22, 17, u), 9, 9.5, 4.3); sh.focus(4, 0, 8);
    return { popups: P(T, 46.9, 'TIME RUNS OUT!', '#ff4d4d', .13, true), vignette: .3, punch: 46.85 };
  } };
});
S(48.4, 50.4, () => {
  const L = liftScene(); const { sh } = L; const camera = sh.camera;
  return { ...sh, update(T) {
    liftPose(L.t, T, 4); L.t.setFace('shock'); liftPose(L.e, T); L.ef(0);
    const beat = T < 49.12 ? 0 : T < 49.76 ? 1 : 2; const t0 = [48.4, 49.12, 49.76][beat];
    const z = [20, 16.5, 13][beat]; look(camera, [-3, 3, 0][beat], 4.8, z, -1.3, 5.2, 10, .05 * beat, T); sh.focus(0, 0, 10);
    return { popups: P(T, t0, ['3', '2', '1'][beat], '#ff4d4d', .14, true), punch: t0, vignette: .3 };
  } };
});
// 21. zero... Theo lets go and the bus is still in the air
S(50.4, 53.05, () => {
  const L = liftScene(); const { sh } = L; const camera = sh.camera;
  return { ...sh, update(T) {
    liftPose(L.e, T); L.ef(0);
    if (T < 51.2) { liftPose(L.t, T, 3); L.t.setFace('shock'); }
    else { const u = seg(T, 51.2, 52.2); L.t.g.position.set(lerp(-1.3, -8, easeOut(u)), 0, lerp(10, 15, u)); if (u < 1) runPose(L.t, T * 14); else { idlePose(L.t, T); L.t.armL.rotation.z = -.5; L.t.armR.rotation.z = .5; } L.t.g.rotation.y = u < 1 ? -Math.PI / 2 : .6; L.t.setFace('shock'); }
    L.bus.position.y = 5.0 + Math.sin(T * 2) * .08;
    if (T < 51.5) look(camera, 0, 4.6, 19, -1, 5, 10); else { const u = ease(seg(T, 51.5, 53.05)); look(camera, lerp(-9, -6, u), 3, lerp(36, 32, u), -4.5, 5.2, 11); }
    sh.focus(0, 0, 10);
    return { popups: [...P(T, 50.4, '0:00', '#ff3b3b', .14, true, 1.1), ...P(T, 51.56, 'STILL IN THE AIR?!', '#ffd23a', .13, true)], punch: T > 51.5 ? 51.5 : 50.4 };
  } };
});
// 22. reveal: Grandma Edna fades in under the bus
S(53.05, 56.2, () => {
  const L = liftScene(); const { sh, scene } = L; const camera = sh.camera; sh.hemi.intensity = .9;
  L.t.g.position.set(-8, 0, 15); L.t.g.rotation.y = .6;
  const sp = sparkles(scene, 40, 0xbde0fe);
  return { ...sh, update(T) {
    idlePose(L.t, T); L.t.armL.rotation.z = -.5; L.t.armR.rotation.z = .5; L.t.setFace('shock'); liftPose(L.e, T);
    const a = seg(T, 53.4, 55.4); L.ef(a < 1 ? .05 + a * .9 + Math.sin(T * 25) * .04 * (1 - a) : 1, (1 - a) * 1.2); sp(T, 2.2, 1, 10.4, 1 - seg(T, 55.2, 56.0));
    if (T < 54.5) { const u = ease(seg(T, 53.05, 54.5)); look(camera, lerp(6, 4, u), 4.5, lerp(25, 22, u), 1.5, 4.5, 10); }
    else { const u = easeOut(seg(T, 54.5, 56.2)); look(camera, lerp(3, 2.4, u), 5, lerp(21, 18, u), 2.2, 4.6, 10); }
    sh.focus(0, 0, 10);
    return { popups: [...P(T, 53.44, 'GRANDMA EDNA?!', '#c77dff', .13, true)], vignette: .6, punch: T > 54.5 ? 54.5 : 53.05 };
  } };
});
// 23. invisible – her birthday too
S(56.2, 58.75, () => {
  const L = liftScene(); const { sh, scene } = L; const camera = sh.camera; partyHat(L.e, 0x8338ec);
  L.t.g.position.set(-8, 0, 15); L.t.g.rotation.y = .6;
  const ck = cake(scene, -4.5, 0, 14, 1.1); const conf = confettiSystem(scene, 70, new THREE.Vector3(2, 9, 11));
  return { ...sh, update(T) {
    idlePose(L.t, T); L.t.setFace('shock'); liftPose(L.e, T); L.ef(1); L.e.armL.rotation.z = -1.4; L.e.armL.rotation.x = Math.sin(T * 8) * .4;
    conf(T - 57.3);
    if (T < 57.3) { const u = seg(T, 56.2, 57.3); look(camera, 4, 4.6, lerp(20, 19, u), 2.2, 4.6, 10); }
    else { const u = ease(seg(T, 57.3, 58.75)); look(camera, lerp(-7, -5, u), 5, lerp(33, 30, u), -4, 5, 12); }
    sh.focus(0, 0, 11);
    return { popups: [...P(T, 56.25, 'INVISIBLE!', '#9bf6ff', .13, true, 1.05), ...P(T, 57.35, 'HER BIRTHDAY TOO!', '#ff8fab', .13, true)], punch: T > 57.3 ? 57.3 : 56.2 };
  } };
});
// 24. so what is Theo's real power?
S(58.75, 61.75, () => {
  const { sh, scene } = street({ seed: 3, sky: 0xc9b6ff }); const camera = sh.camera;
  const t = makeChar({ ...THEO, face: 'shock' }); t.g.position.set(0, 0, 9); scene.add(t.g); partyHat(t);
  const sp = sparkles(scene, 50, 0xfff36b); const pl = new THREE.PointLight(0xfff36b, 0, 12); pl.position.set(0, 2.6, 11.5); scene.add(pl);
  return { ...sh, update(T) {
    lookHands(t, T); const glow = seg(T, 59.8, 60.8); sp(T, 0, 2.6, 10.2, glow); pl.intensity = glow * (8 + Math.sin(T * 20) * 3);
    if (T < 60.0) { const u = ease(seg(T, 58.75, 60.0)); look(camera, lerp(4, 2, u), 5, lerp(19, 15, u), 0, 4, 9); }
    else { const u = easeOut(seg(T, 60.0, 61.75)); look(camera, lerp(1, .4, u), 5.4, lerp(16, 14, u), 0, 4.4, 9); }
    sh.focus(0, 0, 9);
    return { popups: [...P(T, 58.8, 'THEO\'S REAL POWER?', '#ffd23a', .13, false, 1.84), ...P(T, 60.64, 'NOBODY KNOWS...', '#c77dff', .13, true)], punch: T > 60.64 ? 60.64 : 58.75, vignette: .3 };
  } };
});
// 25. question to the viewer
S(61.75, 64.6, () => {
  const { sh, scene } = street({ seed: 13 }); const camera = sh.camera;
  const t = makeChar(THEO); t.g.position.set(-1.6, 0, 9); scene.add(t.g); partyHat(t);
  const e = makeChar(EDNA); e.g.position.set(2.2, 0, 8.6); scene.add(e.g); partyHat(e, 0x8338ec);
  return { ...sh, update(T) {
    pointPose(t, T); idlePose(e, T); e.armR.rotation.z = 2.4 + Math.sin(T * 10) * .3;
    if (T < 63.3) { const u = ease(seg(T, 61.75, 63.3)); look(camera, lerp(1, .3, u), 5, lerp(27, 23, u), .3, 4, 9); }
    else { const u = seg(T, 63.3, 64.6); look(camera, lerp(-3, -2.4, u), 4.6, lerp(22, 21, u), .3, 4, 9); }
    sh.focus(0, 0, 9);
    return { popups: P(T, 61.8, 'WHAT POWER WOULD YOU WANT?', '#ffd23a', .13, false), punch: T > 63.3 ? 63.3 : 61.75 };
  } };
});
// 26. end: Theo starts to float (cliffhanger)
S(64.6, 67.4, () => {
  const { sh, scene } = street({ seed: 14, sky: 0xffc59a }); const camera = sh.camera;
  const t = makeChar({ ...THEO, face: 'shock' }); t.g.position.set(0, 0, 9); scene.add(t.g); partyHat(t);
  const sp = sparkles(scene, 40, 0xfff36b);
  return { ...sh, update(T) {
    const u = seg(T, 64.8, 67.4); t.g.position.y = easeIn(u) * 6; jumpPose(t); t.legL.rotation.x = -.2; sp(T, 0, t.g.position.y, 9, 1);
    look(camera, 2, 5 + u * 3, 22, 0, 5 + u * 4, 9); sh.focus(0, 0, 9);
    return { endcard: T - 64.6, popups: P(T, 64.65, 'TO BE CONTINUED', '#c77dff', .3, false, 1.2) };
  } };
});
