// =====================================================================
// RC47 – In a town where every shadow runs away at sunset (lifeguard Kai chases his runaway shadow off the tower, across the beach, over sandcastles, onto the pier and up the spinning Ferris wheel, grabs its foot, flies over the water onto a surfboard racing toward the sun – twist: the shadow wants to stop the night, because shadows disappear in the dark; they push the sun back up). Timed to rc47/words.json (voice atempo 1.08)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, dustSystem, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(k));
const hex = c => '#' + c.getHexString();

// ---------- characters ----------
function kai(f = 'determined') { const c = makeChar({ skin: SKINS.tan, shirt: 0xe8322c, sleeve: SKINS.tan, pants: 0xf2c230, hair: 'spiky', hairColor: 0xf2c26b, shoes: SKINS.tan, face: f }); box(c.hips, 1.0, .45, .1, 0xffffff, 0, 1.3, .53, .03); box(c.hips, .25, .9, .1, 0xffffff, 0, 1.3, .54, .02); box(c.hips, .35, .3, .3, 0xffd23a, .55, 1.75, .62, .06); return c; }
const SM = M(0x0b0b16, { roughness: 1 }); const GLOW = M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1.3 });
function shadowChar(extra = {}) { const c = makeChar({ skin: SM, shirt: SM, sleeve: SM, pants: SM, shoes: SM, hair: 'spiky', hairColor: SM, ...extra }); c.faceMesh.visible = false; box(c.head, .34, .26, .06, GLOW, -.3, .86, .67, .03); box(c.head, .34, .26, .06, GLOW, .3, .86, .67, .03); const m = box(c.head, .72, .14, .06, GLOW, 0, .4, .67, .03); m.rotation.z = .08; return c; }
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % COLS.length], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function mailman(f = 'shock', sh = false) { const o = { skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, mustache: true }; const c = sh ? shadowChar({ hair: 'cap', capColor: SM }) : makeChar(o); const bag = box(c.hips, .5, 1.4, 1.2, sh ? SM : 0x8a5a35, -1.35, .4, 0, .15); return c; }
function grandma(f = 'happy', sh = false) { return sh ? shadowChar({ hair: 'bun', dress: SM }) : makeChar({ skin: SKINS.pale, shirt: 0xcdb4db, dress: 0xff8fab, pants: 0xff8fab, hair: 'bun', hairColor: 0xdedede, face: f }); }
function mayor(f = 'shock', sh = false) { const c = sh ? shadowChar({ hair: 'tophat' }) : makeChar({ skin: SKINS.light, shirt: 0x2b2b2b, vest: 0x2b2b2b, tie: 0xe94b3c, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true }); const s = box(c.hips, 2.1, .3, 1.1, 0xffd23a, 0, 1.4, 0, .05); s.rotation.z = .6; return c; }
function holdPose(c, T, k = .3) { idlePose(c, T, k); c.armL.rotation.x = -1.25; c.armR.rotation.x = -1.25; c.armL.rotation.z = .15; c.armR.rotation.z = -.15; }
function flailPose(c, T) { resetPose(c); c.armL.rotation.z = -2.3 - Math.sin(T * 20) * .5; c.armR.rotation.z = 2.3 + Math.sin(T * 20) * .5; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }
function surfPose(c, T, k = 1) { resetPose(c); c.g.rotation.y = HALF; c.hips.position.y = 1.7; c.legL.rotation.x = -.45; c.legR.rotation.x = .45; c.legL.rotation.z = -.2; c.legR.rotation.z = .2; c.armL.rotation.z = -1.3 - Math.sin(T * 6) * .15 * k; c.armR.rotation.z = 1.3 + Math.sin(T * 6 + 1) * .15 * k; c.hips.rotation.z = Math.sin(T * 3) * .08; }
function hangPose(c, T) { resetPose(c); c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; c.armL.rotation.x = c.armR.rotation.x = -.1; c.legL.rotation.x = Math.sin(T * 10) * .6; c.legR.rotation.x = -Math.sin(T * 10) * .6; }
function climbPose(c, T) { resetPose(c); const s = Math.sin(T * 9); c.armL.rotation.z = -2.6 - s * .3; c.armR.rotation.z = 2.6 - s * .3; c.legL.rotation.x = -.8 + s * .6; c.legR.rotation.x = -.8 - s * .6; c.head.rotation.x = -.35; }
function paddlePose(c, T) { resetPose(c); c.hips.position.y = .9; c.hips.rotation.x = HALF * .95; c.head.rotation.x = -1.2; c.armL.rotation.x = (T * 9) % (Math.PI * 2); c.armR.rotation.x = (T * 9 + Math.PI) % (Math.PI * 2); }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55; c.armR.rotation.z = -.1 + Math.sin(T * 8) * .05; }
function pushPose(c, T) { resetPose(c); c.armL.rotation.z = -2.85; c.armR.rotation.z = 2.85; c.armL.rotation.x = c.armR.rotation.x = -.35; c.hips.position.y = 2 + Math.sin(T * 12) * .08; c.legL.rotation.x = .3; c.legR.rotation.x = -.3; }
function dancePose(c, T, ph = 0) { resetPose(c); const s = Math.sin(T * 10 + ph); c.armL.rotation.z = -2.2 + s * .6; c.armR.rotation.z = .6 + s * .5; c.hips.rotation.y = s * .5; c.hips.position.y = 2 + Math.abs(s) * .4; c.legL.rotation.x = s * .5; }

// ---------- sky / beach ----------
function dark(T) { if (T < 5.45) return .6; if (T < 23) return .15; if (T < 24.6) return lerp(.15, .45, seg(T, 23, 24.6)); if (T < 50) return lerp(.45, .62, seg(T, 24.6, 50)); if (T < 56.3) return lerp(.62, .72, seg(T, 50, 52)); if (T < 58.6) return lerp(.72, .05, ease(seg(T, 57.6, 58.6))); return .05; }
function sunsetShell(o = {}) {
  const sh = makeShell({ sky: 0xffb070, fog: o.fog ?? [160, 560], shadowSize: o.ss ?? 50, sun: 2.4, hemi: 1.3 }); const { scene } = sh;
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const cg = cv.getContext('2d'); const bg = new THREE.CanvasTexture(cv); bg.colorSpace = THREE.SRGBColorSpace; scene.background = bg;
  const sun = new THREE.Mesh(new THREE.SphereGeometry(46, 32, 20), new THREE.MeshBasicMaterial({ color: 0xffb347, fog: false })); scene.add(sun);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(62, 32, 20), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .25, fog: false, depthWrite: false })); scene.add(halo);
  const set = (k, sx = 0) => {
    const top = C(0xff9a5a, 0x241a52, k * 1.2), bot = C(0xffe08a, 0xff4a2a, k * 1.3), mid = C(0xffc070, 0xd2456a, k * 1.2);
    const gr = cg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, hex(top)); gr.addColorStop(.6, hex(mid)); gr.addColorStop(1, hex(bot)); cg.fillStyle = gr; cg.fillRect(0, 0, 4, 256); bg.needsUpdate = true;
    if (scene.fog) scene.fog.color.copy(C(0xffd090, 0xff6a3a, k * 1.2));
    const y = lerp(80, -12, k); sun.position.set(sx, y, -470); halo.position.copy(sun.position); sun.material.color.copy(C(0xfff0a0, 0xff6a20, k)); halo.material.color.copy(sun.material.color);
    sh.sun.color.copy(C(0xfff0d8, 0xff9a5a, k)); sh.sun.intensity = 2.4 * (1 - .5 * k); sh.hemi.intensity = 1.3 * (1 - .45 * k); sh.hemi.color.copy(C(0xfff0e0, 0xffb0a0, k));
  };
  set(o.k ?? .2); return { ...sh, set, sunMesh: sun };
}
function ocean(scene, z0 = -30, col = 0x1f78b4) {
  const w = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2000), M(col, { roughness: .25, metalness: .15 })); w.rotation.x = -HALF; w.position.set(0, .05, z0 - 1000); w.receiveShadow = true; scene.add(w);
  const r = rng(11); const foam = []; for (let i = 0; i < 60; i++) { const f = box(scene, 3 + r() * 6, .08, .5, M(0xffffff, { transparent: true, opacity: .7 }), (r() - .5) * 300, .12, z0 - r() * 400, .03); f.castShadow = false; foam.push({ f, x: f.position.x, z: f.position.z }); }
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(26, 900), new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: .35, fog: false, depthWrite: false })); glint.rotation.x = -HALF; glint.position.set(0, .1, z0 - 450); scene.add(glint);
  return { w, foam, glint, move(T, sp = 0, dir = 1) { foam.forEach((o, i) => { o.f.position.z = o.z + ((T * sp * dir + i * 7) % 60); o.f.material.opacity = .4 + .3 * Math.sin(T * 2 + i); }); } };
}
function beach(o = {}) {
  const sh = sunsetShell(o); const { scene } = sh; ground(scene, 0xf2d49b, 3000); patch(scene, 0, -26, 3000, 8, 0xe2bd7d, .03);
  const oc = ocean(scene, o.town === false ? 400 : -30);
  if (o.town !== false) { const r = rng(o.seed ?? 3); for (let i = 0; i < 14; i++) building(scene, -150 + i * 22, 70 + r() * 10, 16, 12 + r() * 22, 14, COLS[i % COLS.length]); for (let i = 0; i < 12; i++) palm(scene, -130 + i * 24, 45 + (i % 2) * 6, 1 + r() * .3); }
  return { sh, scene, oc };
}
function palm(parent, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); for (let i = 0; i < 6; i++) { const b = box(g, .9 - i * .05, 1.6, .9 - i * .05, 0x8a5a35, i * .18, .8 + i * 1.55, 0, .2); b.rotation.z = -.05; } for (let i = 0; i < 6; i++) { const l = box(g, 5, .2, 1.3, 0x3fae6a, 0, 0, 0, .1); const a = i / 6 * Math.PI * 2; l.position.set(1.1 + Math.cos(a) * 2.2, 9.6, Math.sin(a) * 2.2); l.rotation.y = -a; l.rotation.z = -.35; } return g; }
function tower(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]].forEach(([a, b]) => box(g, .6, 9, .6, 0xffffff, a, 4.5, b, .1)); box(g, 7.4, .6, 7.4, 0xd9a05b, 0, 9.3, 0, .1); box(g, 5.6, 4.6, 5.6, 0xe8322c, 0, 12.2, -.6, .2); box(g, 6.6, .5, 6.8, 0xffffff, 0, 14.7, -.6, .1); const s = sign('LIFEGUARD', 4.6, 1.1, '#ffffff', '#e8322c'); s.position.set(0, 13.0, 2.25); g.add(s); for (let i = 0; i < 6; i++) { const st = box(g, 2.2, .25, 1.0, 0xd9a05b, 0, 1 + i * 1.4, 4.6 + i * .0, .05); st.position.z = 7.6 - i * .9; } box(g, .3, 3, 7.4, 0xffffff, -3.6, 10.8, 0, .05); box(g, .3, 3, 7.4, 0xffffff, 3.6, 10.8, 0, .05); return g; }
function sandcastle(parent, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const sd = 0xe8c27e; box(g, 4, 1.6, 4, sd, 0, .8, 0, .2); [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([a, b]) => { box(g, 1.2, 2.6, 1.2, sd, a, 1.3, b, .15); box(g, .2, .9, .05, 0xe8322c, a, 3.1, b, .02); }); box(g, 1.8, 3, 1.8, sd, 0, 2.2, 0, .2); return g; }
function pier(parent, x = 0, z0 = 10, len = 170) { const g = new THREE.Group(); g.position.set(x, 0, 0); parent.add(g); box(g, 10, .7, len, 0x9a6b40, 0, 4, z0 - len / 2, .05); for (let i = 0; i < len / 8; i++) { [-4.6, 4.6].forEach(s => { box(g, .7, 4, .7, 0x6d4c41, s, 2, z0 - i * 8, .05); box(g, .3, 1.6, .3, 0xffffff, s, 5.1, z0 - i * 8, .03); }); if (i % 2 === 0) { box(g, .3, 6, .3, 0x333333, 4.6, 7, z0 - i * 8 - 4, .03); const b = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), M(0xfff3c4, { emissive: 0xffd080, emissiveIntensity: 1.2 })); b.position.set(4.6, 10.2, z0 - i * 8 - 4); g.add(b); } } [-4.6, 4.6].forEach(s => box(g, .25, .25, len, 0xffffff, s, 5.9, z0 - len / 2, .03)); return g; }
function ferris(parent, x, y, z, R = 22) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const wheel = new THREE.Group(); g.add(wheel);
  [-1.6, 1.6].forEach(dz => { const t = new THREE.Mesh(new THREE.TorusGeometry(R, .5, 8, 48), M(0xffffff)); t.position.z = dz; t.castShadow = true; wheel.add(t); const t2 = new THREE.Mesh(new THREE.TorusGeometry(R * .55, .35, 8, 36), M(0xff5fa2)); t2.position.z = dz; wheel.add(t2); });
  const NS = 12; for (let i = 0; i < NS; i++) { const a = i / NS * Math.PI * 2; [-1.6, 1.6].forEach(dz => { const s = box(wheel, .4, R, .4, 0xffffff, Math.cos(a) * R / 2, Math.sin(a) * R / 2, dz, .05); s.rotation.z = a - HALF; }); const bl = new THREE.Mesh(new THREE.SphereGeometry(.55, 8, 6), M(COLS[i % 8], { emissive: COLS[i % 8], emissiveIntensity: .9 })); bl.position.set(Math.cos(a) * R, Math.sin(a) * R, 2.2); wheel.add(bl); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 4.6, 16), M(0xf2c230)); hub.rotation.x = HALF; wheel.add(hub);
  [-1, 1].forEach(s => [-3.5, 3.5].forEach(dz => { const L = box(g, .9, y + 2, .9, 0xdfe4ec, s * y * .28, -y / 2, dz, .1); L.rotation.z = s * .5; }));
  const gond = []; for (let i = 0; i < NS; i++) { const c = new THREE.Group(); g.add(c); box(c, .25, 2.2, .25, 0x888888, 0, -1.1, 0, .03); box(c, 3.6, 2.6, 3.2, COLS[(i * 3) % 8], 0, -3.4, 0, .3); box(c, 4.2, .35, 3.6, 0xffffff, 0, -2.0, 0, .1); gond.push(c); }
  const set = ang => { wheel.rotation.z = ang; gond.forEach((c, i) => { const a = i / NS * Math.PI * 2 + ang; c.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); }); };
  set(0); return { g, wheel, gond, set, R };
}
function surfboard(parent) { const g = new THREE.Group(); parent.add(g); box(g, 2.6, .35, 11, 0xffffff, 0, 0, 0, .17); box(g, .5, .37, 11, 0x2fa3a8, 0, .01, 0, .05); const n = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 4), M(0xffffff)); n.rotation.x = -HALF; n.rotation.y = Math.PI / 4; n.scale.set(1, 1, .14); n.position.set(0, 0, -6.6); g.add(n); return g; }
function spray(scene, n = 40, g = 12) {
  const r = rng(n + 7); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.35, 0), M(0xeaf6ff, { transparent: true, opacity: .85 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 8, 3 + r() * 7, 2 + r() * 8), d: r() * .6 }); }
  return (t, o) => ps.forEach(({ m, v, d }) => { const u = (t + d) % .9; m.visible = t >= 0; if (!m.visible) return; m.position.set(o.x + v.x * u, o.y + v.y * u - g * u * u, o.z + v.z * u); if (m.position.y < .1) m.visible = false; m.scale.setScalar(1 - u * .6); });
}
function letters(scene, n = 14) { const r = rng(3); const ls = []; for (let i = 0; i < n; i++) { const m = box(scene, 1.2, .08, .8, 0xffffff, 0, 0, 0, .02); box(m, .4, .1, .3, 0xe94b3c, .3, .02, .15, .02); ls.push({ m, v: V((r() - .5) * 6, 4 + r() * 6, (r() - .5) * 6), s: r() * 9 }); } return (t, o) => ls.forEach(({ m, v, s }) => { m.visible = t > 0; const u = Math.max(0, t); m.position.set(o.x + v.x * u, Math.max(.1, o.y + v.y * u - 4 * u * u), o.z + v.z * u); m.rotation.set(s * u, s * u * .7, 0); }); }
function rise(c, k) { c.g.rotation.x = lerp(-HALF, 0, k); c.g.scale.y = lerp(.08, 1, Math.min(1, k * 1.5)); }

// ======================= SHOTS =======================
export const TOTAL = 66.8;

// 1 HOOK – flash-forward: surfboard races toward the giant sinking sun, the shadow in front, Kai screaming behind, spray
S(0, 1.4, () => {
  const { sh, scene, oc } = beach({ k: .6, town: false }); const b = surfboard(scene); const k = kai('shock'), s = shadowChar(); b.add(k.g, s.g); k.g.position.z = 2.5; s.g.position.z = -2.5; k.g.scale.setScalar(.75); s.g.scale.setScalar(.75); const sp = spray(scene, 40);
  return { ...sh, update(T) {
    sh.set(.6, -125); const z = -T * 40; b.position.set(0, .35 + Math.sin(T * 8) * .15, z); b.rotation.z = Math.sin(T * 5) * .08; surfPose(k, T); flailPose(k, T); k.legL.rotation.x = -.4; k.legR.rotation.x = .4; surfPose(s, T + 1); oc.move(T, 30);
    sp(T, V(0, .4, z + 5)); look(sh.camera, lerp(9, 7.5, T / 1.4), 4.4, z + 16, 0, 3.7, z, .2, T); sh.focus(0, 0, z);
    return { popups: P(T, .05, 'HIS OWN SHADOW?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .8 };
  } };
});
// 2 …chasing his own shadow – close: glowing-eyed shadow grins back at the camera, Kai shocked behind it
S(1.4, 2.7, () => {
  const { sh, scene, oc } = beach({ k: .6, town: false }); const b = surfboard(scene); const k = kai('shock'), s = shadowChar(); b.add(k.g, s.g); k.g.position.z = 3; s.g.position.z = -2; const sp = spray(scene, 30);
  return { ...sh, update(T) {
    sh.set(.6, 0); const z = -(T - 1.4) * 30; b.position.set(0, .35 + Math.sin(T * 8) * .12, z); surfPose(s, T); s.g.rotation.y = Math.PI * .85; s.armR.rotation.z = .4; flailPose(k, T); k.g.rotation.y = .3; oc.move(T, 30); sp(T, V(0, .4, z + 6));
    const u = ease(seg(T, 1.4, 2.7)); look(sh.camera, lerp(6, 4, u), 7, z - lerp(17, 14, u), 0, 4.6, z + 1, .1, T); sh.focus(0, 0, z);
    return { popups: P(T, 1.45, 'CHASING IT!', '#ff2d55', .13, true), punch: 1.45, vignette: .3 };
  } };
});
// 3 …across the ocean – wide aerial: tiny board on the orange ocean, the huge sun ahead
S(2.7, 3.6, () => {
  const { sh, scene, oc } = beach({ k: .6, town: false }); const b = surfboard(scene); const k = kai('shock'), s = shadowChar(); b.add(k.g, s.g); k.g.position.z = 2.5; s.g.position.z = -2.5;
  return { ...sh, update(T) {
    sh.set(.6, 0); const z = -(T - 2.7) * 40; b.position.set(0, .35, z); surfPose(k, T); surfPose(s, T + 1); oc.move(T, 30);
    const u = ease(seg(T, 2.7, 3.6)); look(sh.camera, lerp(-24, -14, u), lerp(26, 16, u), z + 34, 0, 3, z - 20, 0, T); sh.focus(0, 0, z);
    return { popups: P(T, 2.75, 'ACROSS THE OCEAN!', '#4fc3ff', .13, true), punch: 2.75, speed: .5 };
  } };
});
// 4 …and wait till you see where it's going! – push toward the giant sun, the board a dot in the glow
S(3.6, 5.45, () => {
  const { sh, scene, oc } = beach({ k: .62, town: false }); const b = surfboard(scene); const s = shadowChar(), k = kai('shock'); b.add(k.g, s.g); k.g.position.z = 2.5; s.g.position.z = -2.5;
  return { ...sh, update(T) {
    sh.set(.62, 0); const z = -(T - 3.6) * 40; b.position.set(0, .35, z); surfPose(k, T); surfPose(s, T + 1); s.armR.rotation.z = 0; s.armR.rotation.x = -2.8; oc.move(T, 30);
    const u = ease(seg(T, 3.6, 5.45)); look(sh.camera, 2, lerp(5, 4, u), z + lerp(22, 14, u), 0, lerp(7, 12, u), z - 60, 0, T); sh.focus(0, 0, z);
    return { popups: P(T, 3.65, 'WAIT...', '#ffffff', .13, true, .6).concat(P(T, 4.3, 'WHERE IS IT GOING?!', '#ffd23a', .13, true)), punch: T > 4.28 ? 4.3 : 3.65, vignette: .45 };
  } };
});
// 5 In a town where… – aerial over the beach town at sunset
S(5.45, 6.9, () => {
  const { sh, scene, oc } = beach({ k: .15, seed: 5, ss: 90 }); tower(scene, 0, 5); pier(scene, 50, 0, 170); const fw = ferris(scene, 50, 30, -150);
  return { ...sh, update(T) {
    sh.set(.15, 0); oc.move(T, 6); fw.set(T * .2); const u = ease(seg(T, 5.45, 6.9)); look(sh.camera, lerp(-70, -40, u), lerp(80, 55, u), lerp(140, 110, u), 10, 8, -40, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.5, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 5.5 };
  } };
});
// 6 …every shadow runs away at sunset – a beach walker's shadow peels off the sand, stands up and runs
S(6.9, 8.4, () => {
  const { sh, scene, oc } = beach({ k: .2, seed: 6 }); const a = townie('shock', 4); a.g.position.set(-3, 0, 6); scene.add(a.g); const s = shadowChar({ hair: 'default' }); scene.add(s.g); const ds = dustSystem(scene, 16, 0xe8c27e);
  return { ...sh, update(T) {
    sh.set(.2, 0); oc.move(T, 6); const k = seg(T, 6.95, 7.5); idlePose(a, T); a.g.rotation.y = .5; if (T > 7.5) flailPose(a, T);
    if (T < 7.6) { s.g.position.set(-3, 0, 3.5); resetPose(s); rise(s, k); } else { s.g.rotation.x = 0; s.g.scale.y = 1; const u = T - 7.6; s.g.position.set(-3 + u * 14, 0, 3.5 - u * 2); s.g.rotation.y = HALF; runPose(s, T * 16); }
    ds(T - 7.6, -3, 3.5); look(sh.camera, lerp(1, 4, seg(T, 6.9, 8.4)), 4.5, 22, 0, 3.2, 4, shake(T, 7.52, .2, .3), T); sh.focus(0, 0, 4);
    return { popups: P(T, 6.95, 'EVERY SHADOW...', '#ffffff', .13, true, .55).concat(P(T, 7.52, 'RUNS AWAY!', '#ffd23a', .13, true)), punch: T > 7.5 ? 7.52 : 6.95 };
  } };
});
// 7 The mailman's shadow ran off with all the letters – shadow sprints off with the mail bag, letters fly
S(8.4, 10.9, () => {
  const { sh, scene, oc } = beach({ k: .2, seed: 7 }); const m = mailman('shock'); m.g.position.set(-4, 0, 8); m.g.rotation.y = .6; scene.add(m.g); const s = mailman('happy', true); scene.add(s.g); const lt = letters(scene, 16); const mb = box(scene, 1.4, 1.2, 1, 0x2f7bd8, -9, 2.2, 6, .1); box(scene, .3, 2, .3, 0x666666, -9, 1, 6, .05);
  return { ...sh, update(T) {
    sh.set(.2, 0); oc.move(T, 6); flailPose(m, T); const u = seg(T, 8.4, 10.9); s.g.position.set(lerp(-1, 9, u), 0, 5); s.g.rotation.y = HALF; runPose(s, T * 16); lt(T - 9.6, V(s.g.position.x - 1, 3.5, 5));
    look(sh.camera, lerp(-1, 6, u), 5, 24, lerp(-1, 6, u), 3.4, 5, 0, T); sh.focus(2, 0, 5);
    return { popups: P(T, 8.63, "MAILMAN'S SHADOW", '#4fc3ff', .13, true, 1.85).concat(P(T, 10.52, 'ALL THE LETTERS!', '#ffffff', .13, true)), punch: T > 10.5 ? 10.52 : 8.63 };
  } };
});
// 8 Grandma's shadow joined a dance club – disco: shadow grandma dances under the disco ball, real grandma at the door
S(10.9, 13.2, () => {
  const sh = makeShell({ sky: 0x1a1030, fog: null, shadowSize: 25, sun: .9, hemi: .9 }); const { scene } = sh; room(scene, 44, 34, 16, 0x2b1d4a, M(0x241a3a, { roughness: .6 }));
  const tiles = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const t = box(scene, 4.6, .2, 4.6, COLS[(i + j) % 8], -16 + i * 4.8, .1, -12 + j * 4.8, .05); tiles.push(t); }
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 1), M(0xdddddd, { metalness: .9, roughness: .2, flatShading: true })); ball.position.set(0, 13, 0); scene.add(ball);
  const sg = sign('DANCE CLUB', 10, 2.2, '#ff2d55', '#ffffff'); sg.position.set(0, 12, -16.7); scene.add(sg);
  const gs = grandma('', true); gs.g.position.set(0, .2, -2); scene.add(gs.g); const others = [0, 1, 2, 3].map(i => { const c = shadowChar({ hair: ['curly', 'long', 'side', 'bun'][i] }); c.g.position.set(-9 + i * 6 + (i > 1 ? 0 : 0), .2, -8 + (i % 2) * 2); c.g.scale.setScalar(.95); scene.add(c.g); return c; });
  const gm = grandma('shock'); gm.g.position.set(5.5, 0, 6); gm.g.rotation.y = -.7; scene.add(gm.g);
  const pl = [0xff2d55, 0x4fc3ff, 0x7dff6a].map((c, i) => { const l = new THREE.PointLight(c, 80, 40); l.position.set(-8 + i * 8, 9, 2); scene.add(l); return l; });
  return { ...sh, update(T) {
    ball.rotation.y = T * 2; pl.forEach((l, i) => { l.intensity = 50 + 50 * Math.sin(T * 8 + i * 2); }); tiles.forEach((t, i) => t.material = M(COLS[(i + Math.floor(T * 6)) % 8], { emissive: COLS[(i + Math.floor(T * 6)) % 8], emissiveIntensity: .35 }));
    dancePose(gs, T); gs.g.rotation.y = Math.sin(T * 3) * .8; others.forEach((c, i) => { dancePose(c, T, i * 1.3); c.g.rotation.y = Math.sin(T * 2 + i) * .6; }); idlePose(gm, T); gm.armL.rotation.z = -2.6;
    const u = ease(seg(T, 10.9, 13.2)); look(sh.camera, lerp(7, 3, u), 5.5, lerp(26, 21, u), 1, 1.8, -1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 11.11, "GRANDMA'S SHADOW", '#ff8fab', .13, true, 1.25).concat(P(T, 12.37, 'DANCE CLUB!', '#7dff6a', .13, true)), punch: T > 12.3 ? 12.37 : 11.11 };
  } };
});
// 9 The mayor's shadow is the new mayor now! – shadow mayor at the podium, tiny real mayor jumping below
S(13.2, 15.3, () => {
  const { sh, scene, oc } = beach({ k: .2, seed: 9 }); box(scene, 10, 2.4, 5, 0xf2f2f2, 0, 1.2, 0, .1); box(scene, 2.4, 2.6, 1.4, 0x8a5a35, 0, 3.7, 1.4, .1); const ms = sign('MAYOR', 2.6, .8, '#1f3a8a', '#ffffff'); ms.position.set(0, 4.4, 2.15); scene.add(ms);
  const s = mayor('', true); s.g.position.set(0, 2.4, 0); scene.add(s.g); const m = mayor('shock'); m.g.scale.setScalar(.55); m.g.position.set(3.8, 0, 5); scene.add(m.g); const crowd = [0, 1, 2, 3, 4].map(i => { const c = townie('shock', i + 2); c.g.position.set(-10 + i * 5, 0, -6 - (i % 2) * 2); c.g.rotation.y = 0; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    sh.set(.2, 0); oc.move(T, 6); idlePose(s, T); s.armR.rotation.z = 2.6 + Math.sin(T * 6) * .2; s.armL.rotation.x = -1.2; flailPose(m, T); m.g.position.y = Math.abs(Math.sin(T * 9)) * 1.2; crowd.forEach((c, i) => { idlePose(c, T + i); c.g.rotation.y = Math.PI; });
    const u = ease(seg(T, 13.2, 15.3)); look(sh.camera, lerp(-6, 2, u), 6, lerp(24, 19, u), 1.5, 5, 0, shake(T, 14.3, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 13.41, "MAYOR'S SHADOW...", '#ffffff', .13, true, .88).concat(P(T, 14.3, 'NEW MAYOR!', '#ffd23a', .13, true)), punch: T > 14.25 ? 14.3 : 13.41 };
  } };
});
// 10 That's why everyone here is home before sunset – people sprint into their houses, doors slam
S(15.3, 17.8, () => {
  const { sh, scene, oc } = beach({ k: .25, seed: 10 }); const hs = []; for (let i = 0; i < 4; i++) { const x = -15 + i * 10; building(scene, x, -8, 8, 9, 7, COLS[(i * 2 + 1) % 8]); const d = box(scene, 2.2, 3.6, .3, 0x6d4c41, x, 1.8, -4.4, .05); hs.push(d); }
  const ppl = [0, 1, 2, 3].map(i => { const c = townie('shock', i + 5); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    sh.set(.25, 0); oc.move(T, 6); ppl.forEach((c, i) => { const t0 = 15.5 + i * .4; const u = seg(T, t0, t0 + 1.0); const x = -15 + i * 10; c.g.position.set(x + (1 - u) * 6, 0, lerp(10, -4, u)); c.g.rotation.y = Math.PI + .3; runPose(c, T * 16 + i); c.g.visible = u < 1; hs[i].rotation.y = u >= 1 ? 0 : -1.4; hs[i].position.x = x + (u >= 1 ? 0 : -.9); });
    const u = ease(seg(T, 15.3, 17.8)); look(sh.camera, lerp(-10, 4, u), 5, 26, lerp(-8, 2, u), 3.5, -3, shake(T, 16.52, .2, .3), T); sh.focus(-2, 0, 0);
    return { popups: P(T, 15.35, 'EVERYONE...', '#ffffff', .13, true, 1.15).concat(P(T, 16.52, 'HOME BEFORE SUNSET!', '#ffd23a', .13, true)), punch: T > 16.5 ? 16.52 : 15.35 };
  } };
});
// 11 Lifeguard Kai has one job tonight – hero shot on the lifeguard tower, camera swoops up
S(17.8, 20.05, () => {
  const { sh, scene, oc } = beach({ k: .25, seed: 11 }); tower(scene, 0, 0); const k = kai('determined'); k.g.position.set(0, 9.6, 2.2); scene.add(k.g); const s = shadowChar(); s.g.position.set(2.2, 9.6, 2.6); scene.add(s.g);
  return { ...sh, update(T) {
    sh.set(.25, 0); oc.move(T, 6); idlePose(k, T); k.armL.rotation.z = -.6; k.armR.rotation.z = .6; k.hips.rotation.y = 0; idlePose(s, T + 2); s.head.rotation.y = .5;
    const u = ease(seg(T, 17.8, 20.05)); look(sh.camera, lerp(-8, 5, u), lerp(8, 14, u), lerp(20, 17, u), 0.6, 13.5, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 17.9, 'LIFEGUARD KAI', '#ff2d55', .13, true, 1.05).concat(P(T, 18.96, 'ONE JOB!', '#ffffff', .13, true)), punch: T > 18.9 ? 18.96 : 17.9 };
  } };
});
// 12 …catch his shadow before dark – Kai turns to his shadow, it grins and waves; clock icon
S(20.05, 21.55, () => {
  const { sh, scene, oc } = beach({ k: .28, seed: 11 }); tower(scene, 0, 0); const k = kai('determined'); k.g.position.set(-1.4, 9.6, 2.2); k.g.rotation.y = .9; scene.add(k.g); const s = shadowChar(); s.g.position.set(1.8, 9.6, 2.4); s.g.rotation.y = -.7; scene.add(s.g);
  return { ...sh, update(T) {
    sh.set(.28, 0); oc.move(T, 6); idlePose(k, T); k.armR.rotation.x = -1.4; idlePose(s, T); s.armR.rotation.z = 2.4 + Math.sin(T * 12) * .3;
    const u = ease(seg(T, 20.05, 21.55)); look(sh.camera, lerp(2, .5, u), 14, lerp(18, 15, u), .3, 13.2, 2.3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 20.11, 'CATCH IT!', '#ffd23a', .13, true, .75).concat(P(T, 20.93, 'BEFORE DARK!', '#ff8a3a', .13, true)), punch: T > 20.9 ? 20.93 : 20.11 };
  } };
});
// 13 …or it's gone forever – the shadow fades in a dark blue flash, Kai's face drops
S(21.55, 23.05, () => {
  const { sh, scene, oc } = beach({ k: .55, seed: 11 }); tower(scene, 0, 0); const k = kai('shock'); k.g.position.set(-1.4, 9.6, 2.2); k.g.rotation.y = .6; scene.add(k.g);
  const ghost = M(0x0b0b16, { transparent: true, opacity: 1 }); const s = shadowChar({ skin: ghost, shirt: ghost, sleeve: ghost, pants: ghost, shoes: ghost, hairColor: ghost }); s.g.position.set(1.8, 9.6, 2.4); s.g.rotation.y = -.5; scene.add(s.g);
  return { ...sh, update(T) {
    sh.set(.55, 0); oc.move(T, 6); flailPose(k, T); idlePose(s, T); ghost.opacity = 1 - .85 * seg(T, 21.9, 22.6) * (.6 + .4 * Math.sin(T * 30));
    look(sh.camera, 6, 12.5, 14, .5, 12.2, 2.3, shake(T, 22.15, .25, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 22.15, 'GONE FOREVER!', '#4fc3ff', .13, true), punch: 22.15, vignette: .5 };
  } };
});
// 14 But the sun is going down – timelapse: the sun sinks into the ocean, sky turns purple
S(23.05, 24.6, () => {
  const { sh, scene, oc } = beach({ k: .15, seed: 12 }); tower(scene, -14, 10); const k = kai('shock'); k.g.position.set(-14, 9.6, 12.2); scene.add(k.g);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); idlePose(k, T); k.head.rotation.x = -.2;
    const u = ease(seg(T, 23.05, 24.6)); look(sh.camera, lerp(-4, 0, u), lerp(6, 4, u), 40, 0, lerp(26, 14, u), -200, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 23.33, 'THE SUN IS GOING DOWN!', '#ff8a3a', .13, true), punch: 23.33 };
  } };
});
// 15 …and his shadow just jumped off the tower! – flip off the platform, lands in the sand, dust
S(24.6, 26.3, () => {
  const { sh, scene, oc } = beach({ k: .45, seed: 13 }); tower(scene, 0, 0); const k = kai('shock'); k.g.position.set(-1.6, 9.6, 2.4); scene.add(k.g); const s = shadowChar(); scene.add(s.g); const ds = dustSystem(scene, 20, 0xe8c27e);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); flailPose(k, T); const u = seg(T, 24.9, 25.7);
    if (u <= 0) { s.g.position.set(1.8, 9.6, 2.6); idlePose(s, T); s.g.rotation.x = 0; } else if (u < 1) { s.g.position.set(lerp(1.8, 9, u), 9.6 + Math.sin(u * Math.PI) * 5 - u * 9.6, lerp(2.6, 7, u)); s.g.rotation.x = -u * Math.PI * 2; flailPose(s, T); } else { s.g.rotation.x = 0; s.g.position.set(9 + (T - 25.7) * 8, 0, 7); s.g.rotation.y = HALF; runPose(s, T * 16); }
    ds(T - 25.7, 9, 7); look(sh.camera, lerp(14, 18, seg(T, 24.6, 26.3)), 7, 26, 4, 6, 3, shake(T, 25.7, .3, .4), T); sh.focus(2, 0, 3);
    return { popups: P(T, 25.11, 'IT JUMPED!', '#ff2d55', .13, true), punch: T > 25.7 ? 25.7 : 25.11, speed: u > 0 && u < 1 ? .5 : 0 };
  } };
});
// 16 CTA 1 – Comment "SHADOW"… – Kai on the sand points at the viewer, the shadow runs off behind him
S(26.3, 28.9, () => {
  const { sh, scene, oc } = beach({ k: .47, seed: 14 }); const k = kai('determined'); k.g.position.set(0, 0, 8); scene.add(k.g); const s = shadowChar(); scene.add(s.g); sandcastle(scene, -7, 2, .9);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); pointPose(k, T); const u = seg(T, 26.3, 28.9); s.g.position.set(lerp(-6, 14, u), Math.abs(Math.sin(T * 8)) * .4, -6); s.g.rotation.y = HALF; runPose(s, T * 15); s.head.rotation.y = -1.0;
    look(sh.camera, lerp(2, -1, u), 7.2, 21, 0, 3.6, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 26.37, 'YOUR SHADOW?', '#ffd23a', .13, true), cta: { kind: 'comment', t0: 26.4, text: 'COMMENT "SHADOW"', sub: 'would yours run away?' }, punch: 26.37 };
  } };
});
// 17 Kai sprints across the beach – low tracking shot, speed lines
S(28.9, 30.4, () => {
  const { sh, scene, oc } = beach({ k: .48, seed: 15 }); const k = kai('determined'); scene.add(k.g); const s = shadowChar(); scene.add(s.g); for (let i = 0; i < 8; i++) { const u = box(scene, .3, 6, .3, 0xffffff, -20 + i * 14, 3, -8, .05); const t = new THREE.Mesh(new THREE.ConeGeometry(3, 1.6, 8), M(COLS[i % 8])); t.position.set(-20 + i * 14, 6.4, -8); scene.add(t); }
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); const x = (T - 28.9) * 18; k.g.position.set(x - 3, 0, 4); k.g.rotation.y = HALF; runPose(k, T * 18); s.g.position.set(x + 1.8, 0, 4); s.g.rotation.y = HALF; runPose(s, T * 18 + 1);
    look(sh.camera, x - 3, 3.4, 21, x - .8, 3.6, 4, .12, T); sh.focus(x, 0, 4);
    return { popups: P(T, 29.26, 'SPRINT!', '#ff2d55', .13, true), punch: 29.26, speed: .7 };
  } };
});
// 18 …jumps over sandcastles – Kai flies over a row of sandcastles in slow-ish arcs
S(30.4, 31.55, () => {
  const { sh, scene, oc } = beach({ k: .5, seed: 16 }); const k = kai('grin'); scene.add(k.g); for (let i = 0; i < 4; i++) sandcastle(scene, 4 + i * 9, 4, 1.1);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); const x = (T - 30.4) * 26; const ph = (x % 9) / 9; k.g.position.set(x, Math.sin(ph * Math.PI) * 4.5, 4); k.g.rotation.y = HALF; runPose(k, T * 10, .6); k.legL.rotation.x = -1.2; k.legR.rotation.x = .8;
    look(sh.camera, x + 1, 4, 22, x + 1, 4, 4, 0, T); sh.focus(x, 0, 4);
    return { popups: P(T, 31.0, 'SANDCASTLES!', '#ffd23a', .13, true), punch: 31.0 };
  } };
});
// 19 …and runs onto the pier – behind Kai as he hits the boards, the pier stretches to the Ferris wheel
S(31.55, 33.0, () => {
  const { sh, scene, oc } = beach({ k: .5, seed: 17, town: false }); pier(scene, 0, 10, 180); const fw = ferris(scene, 0, 30, -165); const k = kai('determined'); scene.add(k.g); const s = shadowChar(); scene.add(s.g);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); fw.set(T * .25); const z = 6 - (T - 31.55) * 18; k.g.position.set(0, 4.35, z); k.g.rotation.y = Math.PI; runPose(k, T * 18); s.g.position.set(1, 4.35, z - 14); s.g.rotation.y = Math.PI; runPose(s, T * 18 + 1);
    look(sh.camera, 3, 10, z + 15, 0, 8, z - 40, .1, T); sh.focus(0, 0, z);
    return { popups: P(T, 32.37, 'THE PIER!', '#4fc3ff', .13, true), punch: 32.37, speed: .4 };
  } };
});
// 20 The shadow leaps onto the giant Ferris wheel – shadow jumps from the pier onto a rising gondola
S(33.0, 34.5, () => {
  const { sh, scene, oc } = beach({ k: .52, town: false }); pier(scene, 0, 60, 160); const fw = ferris(scene, 0, 30, -40); const s = shadowChar(); scene.add(s.g); const gi = 9;
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); fw.set(.15 + (T - 33) * .25); const gp = fw.gond[gi].position.clone().add(fw.g.position).add(V(0, -1.8, 0)); const u = seg(T, 33.3, 34.2); const st = V(0, 4.35, -20);
    if (u < 1) { const p = st.clone().lerp(gp, u); p.y += Math.sin(u * Math.PI) * 8; s.g.position.copy(p); if (u > 0) flailPose(s, T); else runPose(s, T * 16); s.g.rotation.y = Math.PI; } else { s.g.position.copy(gp); cheerPose(s, T); s.g.rotation.y = 0; }
    look(sh.camera, 18, 10, 18, 0, 14, -30, 0, T); sh.focus(0, 10, -30);
    return { popups: P(T, 33.56, 'IT LEAPS!', '#ffffff', .13, true), punch: 33.56 };
  } };
});
// 21 …giant Ferris whe– wheel! – low angle up at the glowing, turning wheel with the shadow on top
S(34.5, 36.2, () => {
  const { sh, scene, oc } = beach({ k: .54, town: false }); pier(scene, 0, 60, 160); const fw = ferris(scene, 0, 30, -40); const s = shadowChar(); scene.add(s.g);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); const ang = .15 + (T - 33) * .25; fw.set(ang); s.g.position.copy(fw.gond[9].position.clone().add(fw.g.position).add(V(0, -1.8, 0))); cheerPose(s, T);
    const u = ease(seg(T, 34.5, 36.2)); look(sh.camera, lerp(-14, 10, u), 6, lerp(20, 24, u), 0, 26, -40, 0, T); sh.focus(0, 10, -40);
    return { popups: P(T, 34.6, 'GIANT FERRIS WHEEL!', '#ff5fa2', .13, true), punch: 34.6 };
  } };
});
// 22 Kai climbs after it – Kai climbs the white spokes, camera rising with him
S(36.2, 37.6, () => {
  const { sh, scene, oc } = beach({ k: .55, town: false }); const fw = ferris(scene, 0, 30, -40); const k = kai('determined'); scene.add(k.g);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); fw.set(.6 + (T - 36.2) * .3); const u = seg(T, 36.2, 37.6); const a = lerp(-1.9, -1.2, u); k.g.position.set(Math.cos(a) * 16, 30 + Math.sin(a) * 16, -36.6); climbPose(k, T); k.g.rotation.y = Math.PI;
    look(sh.camera, k.g.position.x + 4, k.g.position.y + 3, -18, k.g.position.x, k.g.position.y + 2, -38, 0, T); sh.focus(0, 20, -38);
    return { popups: P(T, 36.52, 'CLIMB!', '#ffd23a', .13, true), punch: 36.52 };
  } };
});
// 23 The wheel spins faster and faster! – the wheel whirls, gondolas swing, sparks, Dutch angle
S(37.6, 39.75, () => {
  const { sh, scene, oc } = beach({ k: .57, town: false }); pier(scene, 0, 60, 160); const fw = ferris(scene, 0, 30, -40); const k = kai('shock'); scene.add(k.g); const s = shadowChar(); scene.add(s.g);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); const t = T - 37.6; const ang = t * .6 + t * t * .9; fw.set(ang); const R = fw.R; k.g.position.set(Math.cos(ang - 1.3) * R * .75, 30 + Math.sin(ang - 1.3) * R * .75, -37.6); hangPose(k, T); k.g.rotation.z = ang - 1.3 + HALF;
    s.g.position.copy(fw.gond[2].position.clone().add(fw.g.position).add(V(0, -1.8, 0))); cheerPose(s, T);
    const cam = sh.camera; look(cam, 8, 26, 30, 0, 30, -40, shake(T, 38.26, .3, 1.4), T); cam.rotateZ(Math.sin(T * 2) * .12);
    return { popups: P(T, 38.26, 'FASTER...', '#ffffff', .13, true, .65).concat(P(T, 38.96, 'FASTER!!', '#ff2d55', .13, true)), punch: T > 38.9 ? 38.96 : 38.26, speed: .4 + t * .25 };
  } };
});
// 24 He jumps… and grabs its foot! – side view at the top of the wheel, a leap, the catch
S(39.75, 41.6, () => {
  const { sh, scene, oc } = beach({ k: .6, town: false }); const fw = ferris(scene, 0, 30, -40); const k = kai('determined'); scene.add(k.g); const s = shadowChar(); scene.add(s.g); const gg = new THREE.Group(); scene.add(gg); box(gg, 3.6, 2.6, 3.2, 0xff5fa2, 0, -3.4, 0, .3); box(gg, 4.2, .35, 3.6, 0xffffff, 0, -2.0, 0, .1);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); fw.set(T * 1.2); const top = V(6, 52, -34); gg.position.copy(top); s.g.position.copy(top).add(V(0, -1.8, 0)); s.g.rotation.y = -.4; idlePose(s, T); s.head.rotation.y = .6;
    const u = seg(T, 40.0, 41.26); const st = V(-6, 42, -34), en = V(0, -9.2, 0).add(top);
    if (T < 41.26) { const p = st.clone().lerp(en, easeOut(u)); p.y += Math.sin(u * Math.PI) * 4; k.g.position.copy(p); if (u > 0) { resetPose(k); k.armL.rotation.z = -2.9; k.armR.rotation.z = 2.9; k.legL.rotation.x = -1; k.legR.rotation.x = .6; k.g.rotation.z = -.4 * (1 - u); } else climbPose(k, T); } else { k.g.position.copy(en).add(V(0, Math.sin(T * 6) * .1, 0)); k.g.rotation.z = Math.sin(T * 4) * .15; hangPose(k, T); k.setFace('grin'); }
    const v = ease(seg(T, 39.75, 41.6)); look(sh.camera, lerp(-2, 3, v), 50, -6, lerp(0, 4, v), 50.5, -34, shake(T, 41.26, .35, .4), T); sh.focus(0, 40, -34);
    return { popups: P(T, 39.89, 'JUMP!', '#ffffff', .13, true, 1.3).concat(P(T, 41.26, 'GOT ITS FOOT!', '#7dff6a', .13, true)), punch: T > 41.2 ? 41.26 : 39.89, flash: T > 41.26 && T < 41.36 ? .5 : 0 };
  } };
});
// 25 CTA 2 – Follow now… – Kai dangles from the shadow's foot high above the pier, camera orbits
S(41.6, 44.2, () => {
  const { sh, scene, oc } = beach({ k: .6, town: false }); pier(scene, 0, 60, 160); const fw = ferris(scene, 0, 30, -40); const k = kai('grin'); scene.add(k.g); const s = shadowChar(); scene.add(s.g); const gg = new THREE.Group(); scene.add(gg); box(gg, 3.6, 2.6, 3.2, 0xff5fa2, 0, -3.4, 0, .3); box(gg, 4.2, .35, 3.6, 0xffffff, 0, -2.0, 0, .1);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); fw.set(T * 1.2); const top = V(6, 52, -34); gg.position.copy(top); s.g.position.copy(top).add(V(0, -1.8, 0)); idlePose(s, T); s.g.rotation.y = .3; s.armR.rotation.z = 2.5 + Math.sin(T * 10) * .3;
    k.g.position.copy(top).add(V(0, -9.2 + Math.sin(T * 5) * .15, 0)); hangPose(k, T); k.g.rotation.z = Math.sin(T * 3) * .25;
    const a = lerp(.3, -.4, seg(T, 41.6, 44.2)); look(sh.camera, 6 + Math.sin(a) * 30, 48, -34 + Math.cos(a) * 30, 6, 47, -34, 0, T); sh.focus(6, 40, -34);
    return { popups: P(T, 41.68, 'FOLLOW NOW!', '#ffd23a', .13, true), cta: { kind: 'follow', t0: 41.7, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 41.68 };
  } };
});
// 26 The shadow pulls him off the wheel – shadow dives off with Kai in tow
S(44.2, 45.85, () => {
  const { sh, scene, oc } = beach({ k: .6, town: false }); const fw = ferris(scene, 0, 30, -40); const k = kai('shock'); scene.add(k.g); const s = shadowChar(); scene.add(s.g);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 6); fw.set(T * 1.2); const u = seg(T, 44.3, 45.85); const p = V(lerp(6, 40, u), 50 - u * 22 + Math.sin(u * Math.PI) * 10, lerp(-34, -20, u)); s.g.position.copy(p); s.g.rotation.z = -1.1; resetPose(s); s.armL.rotation.z = -2.6; s.armR.rotation.z = 2.6;
    k.g.position.copy(p).add(V(-6, -3, 0)); k.g.rotation.z = -1.1; flailPose(k, T); k.armR.rotation.z = 2.9;
    look(sh.camera, p.x - 6, p.y + 2, p.z + 24, p.x, p.y - 1, p.z, .15, T); sh.focus(p.x, p.y - 10, p.z);
    return { popups: P(T, 44.74, 'PULLED OFF!', '#ff2d55', .13, true), punch: 44.74, speed: .6 };
  } };
});
// 27 …they fly over the water – soaring low over the orange sea, sun ahead
S(45.85, 47.4, () => {
  const { sh, scene, oc } = beach({ k: .6, town: false }); const k = kai('grin'); scene.add(k.g); const s = shadowChar(); scene.add(s.g);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 30); const z = -(T - 45.85) * 40; const y = 12 - (T - 45.85) * 4; s.g.position.set(0, y, z - 4); s.g.rotation.x = -1.2; resetPose(s); s.armL.rotation.z = -2.9; s.armR.rotation.z = 2.9;
    k.g.position.set(0, y - 1.5, z + 3); k.g.rotation.x = -1.2; resetPose(k); k.armL.rotation.z = -2.9; k.armR.rotation.z = 2.9; k.legL.rotation.x = Math.sin(T * 9) * .4;
    look(sh.camera, 10, y + 3, z + 16, 0, y, z - 6, .1, T); sh.focus(0, 0, z);
    return { popups: P(T, 46.07, 'FLYING!', '#4fc3ff', .13, true), punch: 46.07, speed: .6 };
  } };
});
// 28 …and land on a surfboard – SPLASH onto a drifting board
S(47.4, 48.2, () => {
  const { sh, scene, oc } = beach({ k: .6, town: false }); const b = surfboard(scene); const k = kai('grin'), s = shadowChar(); b.add(k.g, s.g); k.g.position.z = 2.5; s.g.position.z = -2.5; const sp = spray(scene, 50, 10);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 30); const u = seg(T, 47.4, 47.7); b.position.set(0, .35, -(T - 47.4) * 14); k.g.position.y = s.g.position.y = (1 - u) * 8; surfPose(k, T); surfPose(s, T + 1); sp(T - 47.7, V(0, .3, b.position.z));
    look(sh.camera, 12, 5, b.position.z + 14, 0, 3, b.position.z, shake(T, 47.7, .35, .4), T); sh.focus(0, 0, b.position.z);
    return { popups: P(T, 47.56, 'SPLASH!', '#ffffff', .13, true), punch: 47.7 };
  } };
});
// 29 …racing straight toward the sun! – the board rockets into the giant sun
S(48.2, 50.0, () => {
  const { sh, scene, oc } = beach({ k: .62, town: false }); const b = surfboard(scene); const k = kai('determined'), s = shadowChar(); b.add(k.g, s.g); k.g.position.z = 2.5; s.g.position.z = -2.5; const sp = spray(scene, 40);
  return { ...sh, update(T) {
    sh.set(dark(T), 0); const z = -(T - 48.2) * 45; b.position.set(0, .35 + Math.sin(T * 8) * .12, z); surfPose(k, T); surfPose(s, T + 1); oc.move(T, 40); sp(T, V(0, .4, z + 5));
    const u = ease(seg(T, 48.2, 50)); look(sh.camera, lerp(-6, -3, u), 7, z + lerp(18, 22, u), 0, 4, z - 10, .1, T); sh.focus(0, 0, z);
    return { popups: P(T, 48.67, 'TO THE SUN!', '#ffd23a', .13, true), punch: 48.67, speed: .8 };
  } };
});
// 30 But… why is it running to the sun? – music dips, slow push on Kai's puzzled face, the shadow staring at the sun
S(50.0, 52.45, () => {
  const { sh, scene, oc } = beach({ k: .7, town: false }); const b = surfboard(scene); const k = kai('neutral'), s = shadowChar(); b.add(k.g, s.g); k.g.position.z = 2.5; s.g.position.z = -2.5;
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 4); b.position.set(0, .35 + Math.sin(T * 2) * .1, -(T - 50) * 4); idlePose(k, T); k.g.rotation.y = HALF; k.head.rotation.z = .2 + Math.sin(T * 2) * .05; k.armR.rotation.z = 2.7; k.armR.rotation.x = -.3; idlePose(s, T); s.g.rotation.y = Math.PI;
    const u = ease(seg(T, 50, 52.45)); look(sh.camera, lerp(13, 10.5, u), 6.4, b.position.z + lerp(-2, 0, u) + 2.5, 0, 4.9, b.position.z + 2.5, 0, T); sh.focus(0, 0, b.position.z);
    return { popups: P(T, 50.07, 'BUT...', '#ffffff', .13, true, .45).concat(P(T, 50.52, 'WHY?!', '#ffd23a', .13, true)), punch: T > 50.5 ? 50.52 : 50.07, vignette: .55 };
  } };
});
// 31 It wants to stop the night – the shadow turns to the camera with glowing eyes; the sun almost gone
S(52.45, 54.15, () => {
  const { sh, scene, oc } = beach({ k: .72, town: false }); const b = surfboard(scene); const s = shadowChar(); b.add(s.g); s.g.position.z = -2.5;
  return { ...sh, update(T) {
    sh.set(dark(T), 0); oc.move(T, 4); b.position.set(0, .35, -(T - 52.45) * 3); idlePose(s, T); s.g.rotation.y = lerp(Math.PI, Math.PI * .1, ease(seg(T, 52.5, 53.2)));
    const u = ease(seg(T, 52.45, 54.15)); look(sh.camera, lerp(-1, 1, u), 6.2, b.position.z + 10.5 + lerp(1, -1, u) - 2.5, 0, 4.4, b.position.z - 2.5 - 6, 0, T); sh.focus(0, 0, b.position.z);
    return { popups: P(T, 53.04, 'STOP THE NIGHT', '#c9b6ff', .13, true), punch: 53.04, vignette: .6 };
  } };
});
// 32 Because shadows disappear in the dark! – on the shore, shadows fade away as the light dies
S(54.15, 56.4, () => {
  const { sh, scene, oc } = beach({ k: .72, seed: 18 }); const ghost = M(0x0b0b16, { transparent: true, opacity: 1 }); const sh2 = [0, 1, 2, 3].map(i => { const c = shadowChar({ skin: ghost, shirt: ghost, sleeve: ghost, pants: ghost, shoes: ghost, hairColor: ghost, hair: ['curly', 'bun', 'cap', 'side'][i] }); c.g.position.set(-9 + i * 6, 0, 2 + (i % 2) * 2); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    sh.set(.78, 0); oc.move(T, 4); const f = seg(T, 54.9, 56.0); ghost.opacity = 1 - f * (.85 + .15 * Math.sin(T * 25)); sh2.forEach((c, i) => { flailPose(c, T + i); c.g.position.y = f * 1.5; });
    const u = ease(seg(T, 54.15, 56.4)); look(sh.camera, 0, 5, lerp(24, 20, u), 0, 4, 3, 0, T); sh.focus(0, 0, 3);
    return { popups: P(T, 54.22, 'NO SUN...', '#ffffff', .13, true, .73).concat(P(T, 54.96, 'NO SHADOWS!', '#c9b6ff', .13, true)), punch: T > 54.9 ? 54.96 : 54.22, vignette: .55 };
  } };
});
// 33 Kai paddles with it, they push the sun back up – paddling, then both shove the giant sun up out of the sea
S(56.4, 58.65, () => {
  const { sh, scene, oc } = beach({ k: .72, town: false }); const b = surfboard(scene); const k = kai('determined'), s = shadowChar(); scene.add(k.g, s.g); const sp = spray(scene, 30, 10);
  return { ...sh, update(T) {
    const d = dark(T); sh.set(d, 0); oc.move(T, 10); const sy = sh.sunMesh.position.y; const near = T > 57.5;
    if (!near) { b.position.set(0, .35, -(T - 56.4) * 10); b.add(k.g, s.g); k.g.position.set(0, 0, 2.5); s.g.position.set(0, 0, -2.5); paddlePose(k, T); paddlePose(s, T + 1); sp(T, V(0, .4, b.position.z + 5)); look(sh.camera, 9, 4, b.position.z + 12, 0, 2, b.position.z - 4, .05, T); sh.focus(0, 0, b.position.z); }
    else { b.position.set(0, .35, -400); b.remove(k.g, s.g); scene.add(k.g, s.g); k.g.position.set(-6, 0, -414); s.g.position.set(6, 0, -414); k.g.scale.setScalar(3.2); s.g.scale.setScalar(3.2); pushPose(k, T); pushPose(s, T + .5); k.g.position.y = s.g.position.y = Math.max(0, sy - 46 - 18); sh.sunMesh.position.z = -470; look(sh.camera, 0, 22, -340, 0, 30, -470, shake(T, 57.63, .4, 1), T); sh.focus(0, 0, -414); }
    return { popups: P(T, 56.7, 'PADDLE!', '#4fc3ff', .13, true, .9).concat(P(T, 57.63, 'PUSH!', '#ffd23a', .13, true)), punch: T > 57.6 ? 57.63 : 56.7, speed: near ? .5 : .3 };
  } };
});
// 34 …and the whole town gets one more hour of sunset! – bright golden beach, the town cheers, confetti
S(58.65, 61.3, () => {
  const { sh, scene, oc } = beach({ k: .05, seed: 19 }); tower(scene, 12, -2); const ppl = [0, 1, 2, 3, 4, 5].map(i => { const c = i === 5 ? grandma('grin') : i === 4 ? mailman('grin') : townie('grin', i + 1); c.g.position.set(-12 + i * 4.2, 0, 6 + (i % 2) * 2.5); scene.add(c.g); return c; }); const sd = ppl.map((p, i) => { const c = shadowChar({ hair: ['curly', 'long', 'side', 'spiky', 'cap', 'bun'][i] }); c.g.scale.setScalar(.95); scene.add(c.g); return c; }); const cf = confettiSystem(scene, 60, V(0, 12, 6));
  return { ...sh, update(T) {
    sh.set(.05, 0); oc.move(T, 6); ppl.forEach((c, i) => { cheerPose(c, T + i * .3); c.g.rotation.y = Math.sin(i) * .3; }); sd.forEach((c, i) => { cheerPose(c, T + i * .3 + .1); c.g.position.set(ppl[i].g.position.x + 1.6, 0, ppl[i].g.position.z - 3); }); cf((T - 58.7) % 2.6);
    const u = ease(seg(T, 58.65, 61.3)); look(sh.camera, lerp(-6, 4, u), lerp(9, 6, u), 26, 0, 4.5, 5, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 58.74, 'THE WHOLE TOWN...', '#ffffff', .13, true, 1.0).concat(P(T, 59.78, '+1 HOUR OF SUNSET!', '#ffd23a', .13, true)), punch: T > 59.7 ? 59.78 : 58.74 };
  } };
});
// 35 Would you chase your shadow? – Kai and his shadow high-five on the tower
S(61.3, 62.7, () => {
  const { sh, scene, oc } = beach({ k: .05, seed: 20 }); tower(scene, 0, 0); const k = kai('grin'); k.g.position.set(-1.6, 9.6, 2.4); k.g.rotation.y = .9; scene.add(k.g); const s = shadowChar(); s.g.position.set(1.6, 9.6, 2.4); s.g.rotation.y = -.9; scene.add(s.g);
  return { ...sh, update(T) {
    sh.set(.05, 0); oc.move(T, 6); idlePose(k, T); idlePose(s, T); const hf = seg(T, 61.4, 61.8); k.armR.rotation.z = lerp(0, 2.7, hf); s.armL.rotation.z = -lerp(0, 2.7, hf);
    const u = ease(seg(T, 61.3, 62.7)); look(sh.camera, lerp(-3, 1, u), 13, 16, 0, 12.6, 2.4, shake(T, 61.8, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 61.33, 'WOULD YOU CHASE IT?', '#ffd23a', .13, true), punch: 61.8, flash: T > 61.8 && T < 61.88 ? .4 : 0 };
  } };
});
// 36 Follow for part two! – wide golden beach, Kai and shadow cheer on the tower, end card
S(62.7, 66.8, () => {
  const { sh, scene, oc } = beach({ k: .05, seed: 20 }); tower(scene, 0, 0); pier(scene, 50, 0, 170); const fw = ferris(scene, 50, 30, -150); const k = kai('grin'); k.g.position.set(-1.6, 9.6, 2.4); scene.add(k.g); const s = shadowChar(); s.g.position.set(1.6, 9.6, 2.4); scene.add(s.g); const cf = confettiSystem(scene, 50, V(0, 18, 3));
  return { ...sh, update(T) {
    sh.set(.05, 0); oc.move(T, 6); fw.set(T * .2); cheerPose(k, T); cheerPose(s, T + .2); cf((T - 62.75) % 2.6);
    const u = seg(T, 62.7, 66.8); look(sh.camera, lerp(-4, 6, u), 14, lerp(26, 32, u), 0, 12, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 62.76, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.2), endcard: T - 63.9, punch: 62.74 };
  } };
});
