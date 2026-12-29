// RC58 – In a town where the moon throws a party every full moon and everyone floats up to join (sleepy Oscar misses the last float-up, builds a pillow rocket with a laundry basket and 100 shaken soda bottles, blasts through the roof, dodges a meteor shower, crashes into the moon party – twist: it is his own birthday party, the moon was waiting for him). Timed to rc58/words.json (voice atempo 1.2)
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
const B = (col) => new THREE.MeshBasicMaterial({ color: col, fog: false });

// ---------- characters ----------
function oscar(f = 'happy') { const c = makeChar({ skin: SKINS.tan, shirt: 0x7fb8ff, sleeve: 0x7fb8ff, pants: 0x7fb8ff, hair: 'nightcap', face: f, shoes: 0xffffff }); [[-.5, 1.4], [.45, .7], [-.2, .5], [.5, 1.6]].forEach(([x, y]) => box(c.hips, .28, .28, .06, 0xffd23a, x, y, .53, .03)); c.g.scale.setScalar(.8); return c; }
function townie(f = 'happy', i = 0, hat = false) { const c = makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f }); if (hat) partyHat(c.head, COLS[(i * 5 + 1) % 8]); return c; }
function mailman(f = 'grin') { const c = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, mustache: true }); box(c.hips, .5, 1.4, 1.5, 0x8a5a35, -1.35, .5, 0, .15); return c; }
function grandma(f = 'grin') { return makeChar({ skin: SKINS.pale, shirt: 0xff8fab, sleeve: 0xff8fab, dress: 0x9b6bd6, pants: 0x9b6bd6, hair: 'bun', hairColor: 0xdddddd, face: f, shoes: 0x6d4c41 }); }
function partyHat(head, col = 0xff5fa2) { const h = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.3, 12), M(col)); h.position.set(.2, 1.95, 0); h.rotation.z = -.2; head.add(h); const p = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), M(0xffffff)); p.position.set(.33, 2.6, 0); head.add(p); return h; }
function dog(parent, col = 0xc8894a) { const g = new THREE.Group(); parent.add(g); box(g, 2.2, 1.0, 1.0, col, 0, 1.4, 0, .25); const h = new THREE.Group(); h.position.set(1.3, 2.1, 0); g.add(h); box(h, 1.0, .9, .9, col, 0, 0, 0, .25); box(h, .55, .45, .6, 0xe8d2b0, .6, -.15, 0, .12); box(h, .2, .2, .2, 0x111111, .9, -.05, 0, .05); [-1, 1].forEach(s => { box(h, .14, .16, .06, 0x111111, .38, .2, s * .46, .02); const e = box(h, .3, .6, .2, 0x6d4c41, -.15, .4, s * .45, .06); e.rotation.x = s * .3; }); const mouth = box(h, .4, .12, .5, 0x8a2a2a, .62, -.4, 0, .04); const legs = [[-.7, .35], [.7, .35], [-.7, -.35], [.7, -.35]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 1.1, z); g.add(l); box(l, .35, 1.0, .35, col, 0, -.5, 0, .08); return l; }); const t = box(g, .2, .8, .2, col, -1.2, 1.9, 0, .06); t.rotation.z = .6; g.userData = { h, mouth, legs, t }; return g; }
function bark(d, T, on = 1) { const k = on ? (Math.sin(T * 14) > 0 ? 1 : 0) : 0; d.userData.mouth.position.y = -.4 - k * .18; d.userData.h.rotation.z = k * .15; d.userData.t.rotation.z = .6 + Math.sin(T * 20) * .4; d.userData.legs.forEach((l, i) => l.rotation.z = Math.sin(T * 6 + i) * .4); }

// ---------- poses ----------
function floatPose(c, T, ph = 0) { resetPose(c); const s = Math.sin(T * 3 + ph); c.armL.rotation.z = -1.3 - s * .3; c.armR.rotation.z = 1.3 + s * .3; c.legL.rotation.x = .3 + s * .3; c.legR.rotation.x = -.2 - s * .3; c.head.rotation.x = -.2; }
function flailPose(c, T) { resetPose(c); c.armL.rotation.z = -2.3 - Math.sin(T * 20) * .5; c.armR.rotation.z = 2.3 + Math.sin(T * 20) * .5; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55; c.armR.rotation.z = -.1 + Math.sin(T * 8) * .05; }
function sitPose(c) { resetPose(c); c.hips.position.y = 2.3; c.legL.rotation.x = c.legR.rotation.x = -HALF; }
function sleepPose(c) { resetPose(c); c.g.rotation.order = 'YXZ'; c.g.rotation.x = -HALF; c.armL.rotation.z = -.2; c.armR.rotation.z = .2; }
function dancePose(c, T, ph = 0) { resetPose(c); const s = Math.sin(T * 10 + ph); c.armL.rotation.z = -2.2 + s * .6; c.armR.rotation.z = .6 + s * .5; c.hips.rotation.y = s * .5; c.hips.position.y = 2 + Math.abs(s) * .4; c.legL.rotation.x = s * .5; }
function sadPose(c, T) { resetPose(c); c.head.rotation.x = .45; c.armL.rotation.z = -.05; c.armR.rotation.z = .05; c.hips.rotation.x = .1; c.hips.position.y = 2 + Math.sin(T * 1.5) * .03; }
function carryPose(c) { c.armL.rotation.x = c.armR.rotation.x = -1.3; c.armL.rotation.z = .3; c.armR.rotation.z = -.3; }

// ---------- sky: moon with face ----------
function faceParts(parent, R, col, lidCol) {
  const f = new THREE.Group(); parent.add(f); const z = R * .955;
  const mk = (w, h, c, x, y, zz = z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, R * .04), B(c)); m.position.set(x, y, zz); f.add(m); return m; };
  const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * R * .3, R * .16, 0); f.add(e); const w = new THREE.Mesh(new THREE.BoxGeometry(R * .22, R * .26, R * .04), B(0xffffff)); w.position.z = z; e.add(w); const p = new THREE.Mesh(new THREE.BoxGeometry(R * .11, R * .14, R * .05), B(0x1a1020)); p.position.set(0, -R * .02, z + R * .01); e.add(p); const lid = new THREE.Mesh(new THREE.BoxGeometry(R * .26, R * .29, R * .05), B(lidCol)); lid.position.z = z + R * .02; e.add(lid); return { e, p, lid }; });
  const mouth = mk(R * .36, R * .06, 0x5a1010, 0, -R * .28); const tongue = mk(R * .2, R * .05, 0xff5f7a, 0, -R * .3, z + R * .005); tongue.visible = false;
  [-1, 1].forEach(s => mk(R * .14, R * .08, col, s * R * .52, -R * .14, R * .82));
  const set = (o = {}) => { eyes.forEach(({ lid, p }, i) => { const l = clamp(i === 1 && o.wink ? 1 : (o.lid ?? 0)); lid.scale.y = Math.max(.001, l); lid.position.y = R * .145 * (1 - l); p.scale.setScalar(o.pupil ?? 1); p.position.x = (o.lookX ?? 0) * R * .05; p.position.y = -R * .02 + (o.lookY ?? 0) * R * .05; }); const op = o.open ?? 0; mouth.scale.y = 1 + op * 5; mouth.position.y = -R * (.28 + op * .12); mouth.scale.x = 1 - op * .2 + (o.smile ?? 0) * .45; tongue.visible = op > .3; tongue.position.y = mouth.position.y - R * .06 * op; };
  set(); return { f, set };
}
function moonObj(parent, R = 3, hat = false) {
  const g = new THREE.Group(); parent.add(g); const body = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 26), new THREE.MeshStandardMaterial({ color: 0xf2f0e4, emissive: 0xc8c4b0, emissiveIntensity: .6, roughness: .9, fog: false })); g.add(body);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.25, 32, 20), new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: .18, fog: false, depthWrite: false })); g.add(halo);
  const r = rng(8); for (let i = 0; i < 12; i++) { const a = (r() - .5) * 2.8, b = (r() - .5) * 2.4; const n = V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); if (Math.abs(n.x) < .55 && n.y > -.55 && n.y < .5 && n.z > .5) continue; const cr = new THREE.Mesh(new THREE.CylinderGeometry(R * (.08 + r() * .08), R * (.1 + r() * .08), R * .06, 14), M(0xc9c6b8, { emissive: 0x8a8878, emissiveIntensity: .35 })); cr.position.copy(n.clone().multiplyScalar(R * .99)); cr.quaternion.setFromUnitVectors(V(0, 1, 0), n); g.add(cr); }
  const face = faceParts(g, R, 0xff9ab0, 0xd8d4c4);
  let ph = null; if (hat) { ph = new THREE.Group(); ph.position.set(R * .25, R * .9, 0); ph.rotation.z = -.3; g.add(ph); const cone = new THREE.Mesh(new THREE.ConeGeometry(R * .38, R * 1.0, 16), M(0xff5fa2)); cone.position.y = R * .5; ph.add(cone); const pom = new THREE.Mesh(new THREE.SphereGeometry(R * .12, 10, 8), M(0xffd23a)); pom.position.y = R * 1.02; ph.add(pom); for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.TorusGeometry(R * (.33 - i * .1), R * .03, 6, 20), M(0xffd23a)); st.rotation.x = HALF; st.position.y = R * (.15 + i * .28); ph.add(st); } }
  return { g, body, face, R, hat: ph };
}
function stars(scene, n = 260, rad = 520, seed = 3) { const r = rng(seed); const pos = []; for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = -.2 + r() * 1.6; pos.push(Math.cos(a) * rad * Math.cos(e), Math.sin(e) * rad, Math.sin(a) * rad * Math.cos(e)); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, fog: false })); scene.add(pts); return pts; }
function nightShell(o = {}) {
  const sh = makeShell({ sky: 0x2a3570, fog: o.fog === null ? null : (o.fog ?? [170, 620]), shadowSize: o.ss ?? 50, sun: o.sun ?? 2.1, hemi: o.hemi ?? 1.5 }); const { scene } = sh; sh.camera.far = 1200; sh.camera.updateProjectionMatrix();
  sh.hemi.color.setHex(0xdfe6ff); sh.hemi.groundColor.setHex(0x8a7fa8); sh.sun.color.setHex(0xfff1d6);
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const cg = cv.getContext('2d'); const bg = new THREE.CanvasTexture(cv); bg.colorSpace = THREE.SRGBColorSpace; scene.background = bg;
  const paint = (top, mid, bot) => { const gr = cg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, hex(new THREE.Color(top))); gr.addColorStop(.55, hex(new THREE.Color(mid))); gr.addColorStop(1, hex(new THREE.Color(bot))); cg.fillStyle = gr; cg.fillRect(0, 0, 4, 256); bg.needsUpdate = true; };
  if (o.space) { paint(0x0a0620, 0x1c1450, 0x3a2a7a); scene.fog = null; } else { paint(0x141a4a, 0x3a3f8f, 0x9a6bd6); if (scene.fog) scene.fog.color.setHex(0x6a5aa8); }
  stars(scene, o.space ? 600 : 260, 900, o.seed ?? 3);
  const moon = o.moon === false ? null : moonObj(scene, o.R ?? 44, o.hat); if (moon) moon.g.position.set(o.mx ?? 40, o.my ?? 150, o.mz ?? -520);
  return { ...sh, paint, moon };
}
function moonFace(m, T, o = {}) { if (!m) return; m.face.set({ smile: o.smile ?? .4, lid: o.lid ?? (Math.sin(T * 1.7) > .97 ? 1 : 0), open: o.open ?? 0, lookX: o.lookX ?? 0, lookY: o.lookY ?? 0, wink: o.wink, pupil: o.pupil }); }

// ---------- props ----------
function pillow(parent, col = 0xffffff, s = 1) { const p = rbox(2.4 * s, .8 * s, 1.6 * s, col, .38 * s); parent.add(p); return p; }
const PCOL = [0xffffff, 0xff8fab, 0x9fd6f7, 0xffe08a, 0xc9b6ff, 0xb8f0c0];
function sodaBottle(parent, col = 0x3dd16b) { const g = new THREE.Group(); parent.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, 1.3, 12), M(col, { transparent: true, opacity: .85, roughness: .2 })); g.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(.14, .3, .4, 12), M(col, { transparent: true, opacity: .85, roughness: .2 })); n.position.y = .85; g.add(n); box(g, .3, .15, .3, 0xe8322c, 0, 1.1, 0, .05); box(g, .66, .45, .66, 0xffffff, 0, .05, 0, .05); return g; }
function fizz(scene, n = 60) { const r = rng(n + 7); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.28, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdff6ff, emissiveIntensity: .4, transparent: true, opacity: .85, flatShading: true })); m.visible = false; scene.add(m); ps.push({ m, d: r(), sx: (r() - .5), sz: (r() - .5) }); } return ps; }
// rocket: basket + pillows + bottles; local +y = nose. Oscar inside (upper body above rim)
function rocketRig(scene, f = 'determined', o = {}) {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body);
  box(body, 3.4, 2.4, 3.0, 0xf3ead6, 0, 0, 0, .25); for (let i = 0; i < 5; i++) box(body, 3.46, .22, 3.06, 0x4f7fd9, 0, -.9 + i * .45, 0, .05); box(body, 3.7, .3, 3.3, 0xffffff, 0, 1.25, 0, .12);
  const pls = [];
  [[-2.05, .3, 0, 0, 0, HALF], [2.05, .3, 0, 0, 0, HALF], [0, .3, -1.85, HALF, 0, 0], [-1.3, 1.9, -1.4, .3, .5, HALF * .7], [1.3, 1.9, -1.4, .3, -.5, -HALF * .7], [0, 2.8, -1.7, .9, 0, 0], [0, 3.6, -1.3, 1.25, 0, 0], [-2.6, -1.4, 0, 0, 0, .7], [2.6, -1.4, 0, 0, 0, -.7], [0, -1.5, -1.9, -.4, 0, 0]].forEach(([x, y, z, rx, ry, rz], i) => { const p = pillow(body, PCOL[i % 6], 1); p.position.set(x, y, z); p.rotation.set(rx, ry, rz); pls.push(p); });
  const bots = []; const ang = [0, 1, 2, 3, 4, 5]; ang.forEach(i => { const a = i / 6 * Math.PI * 2; const b = sodaBottle(body, [0x3dd16b, 0xe8503f, 0xffa040][i % 3]); b.position.set(Math.cos(a) * 1.0, -2.0, Math.sin(a) * .9); b.rotation.x = Math.PI; bots.push(b); });
  const c = oscar(f); c.g.position.set(0, -1.6, .2); body.add(c.g);
  const fz = fizz(scene, o.n ?? 70);
  return { g, body, c, pls, bots, fz, fizz(T, on = 1, len = 9) { const base = V(0, 0, 0), dir = V(0, -1, 0).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())); g.updateMatrixWorld(); const p0 = body.localToWorld(V(0, -3.0, 0)); fz.forEach(({ m, d, sx, sz }, i) => { m.visible = on > 0; if (!m.visible) return; const u = (T * 2.2 + d) % 1; const side = V(sx * 2 * (1 + u * 1.6), 0, sz * 2 * (1 + u * 1.6)).applyQuaternion(g.quaternion); m.position.copy(p0).addScaledVector(dir, u * len * on).add(side); m.scale.setScalar((.6 + u * 1.8) * Math.max(.4, on)); m.material.opacity = .85 * (1 - u); }); } };
}
function feathers(scene, n = 50, seed = 5) { const r = rng(seed); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.7, .06, .32), M(0xffffff, { emissive: 0x888888, emissiveIntensity: .3 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 2, (r() - .3) * 1.6, (r() - .5) * 2).normalize().multiplyScalar(5 + r() * 9), s: V(r() * 6, r() * 6, r() * 6), d: r() }); } return (t, o, on = 1) => ps.forEach(({ m, v, s, d }) => { m.visible = t > 0 && on > 0; if (!m.visible) return; const k = 1 - Math.exp(-t * 1.6); m.position.set(o.x + v.x * k + Math.sin(t * 3 + d * 9) * .6, o.y + v.y * k - t * .6, o.z + v.z * k); m.rotation.set(s.x * t, s.y * t, s.z * t); }); }
function meteor(parent, R = 2, seed = 1) { const g = new THREE.Group(); parent.add(g); const r = rng(seed); const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(R, 0), M([0x7a5a45, 0x6a5a6a, 0x8a6a4a][seed % 3], { flatShading: true, roughness: 1 })); rock.castShadow = true; g.add(rock); for (let i = 0; i < 3; i++) { const cr = new THREE.Mesh(new THREE.SphereGeometry(R * .25, 6, 4), M(0x4a3a30)); cr.position.set((r() - .5) * R, (r() - .5) * R, R * .85); g.add(cr); } const tail = new THREE.Mesh(new THREE.ConeGeometry(R * 1.05, R * 6, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xff9a30, transparent: true, opacity: .55, fog: false, depthWrite: false, side: THREE.DoubleSide })); tail.rotation.x = HALF; tail.position.z = -R * 3.2; g.add(tail); const core = new THREE.Mesh(new THREE.ConeGeometry(R * .6, R * 4, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: .7, fog: false, depthWrite: false, side: THREE.DoubleSide })); core.rotation.x = HALF; core.position.z = -R * 2.2; g.add(core); g.userData.rock = rock; return g; }
// field of meteors flying toward +z past a moving point (world)
function meteorField(scene, n = 24, seed = 4) { const r = rng(seed); const ms = []; for (let i = 0; i < n; i++) { const m = meteor(scene, 1.2 + r() * 2.6, i); ms.push({ m, x: (r() - .5) * 70, y: (r() - .5) * 60, d: r(), sp: .7 + r() * .6 }); } return (T, cx, cy, cz, len = 260) => ms.forEach(({ m, x, y, d, sp }) => { const u = (T * .32 * sp + d) % 1; m.position.set(cx + x, cy + y + u * 10, cz - len + u * (len + 40)); m.lookAt(cx + x * 1.3, cy + y + 20, cz + 400); m.userData.rock.rotation.set(T * 2 + d * 9, T * 1.5, 0); }); }
function debris(scene, n = 22, cols = [0xb5452f, 0x8a3a2a, 0xf3ead6, 0x6d4c41]) { const r = rng(n * 3); const ps = []; for (let i = 0; i < n; i++) { const m = box(scene, .6 + r() * 1.4, .25 + r() * .3, .6 + r() * 1.2, cols[i % cols.length], 0, 0, 0, .05); m.visible = false; ps.push({ m, v: V((r() - .5) * 18, 8 + r() * 14, (r() - .5) * 18), s: V(r() * 8, r() * 8, r() * 8) }); } return (t, o) => ps.forEach(({ m, v, s }) => { m.visible = t > 0 && t < 3; if (!m.visible) return; m.position.set(o.x + v.x * t, o.y + v.y * t - 9 * t * t, o.z + v.z * t); m.rotation.set(s.x * t, s.y * t, s.z * t); }); }
function digital(text, w = 8, h = 2.6, col = '#ff3b3b') { const t = canvasTex(256, Math.round(256 * h / w), (g, W, H) => { g.fillStyle = '#111'; g.fillRect(0, 0, W, H); g.fillStyle = col; g.font = `700 ${Math.round(H * .62)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 2); }); const grp = new THREE.Group(); box(grp, w + .4, h + .4, .5, 0x333333, 0, 0, -.2, .1); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); p.position.z = .07; grp.add(p); return grp; }
function rockingChair(parent) { const g = new THREE.Group(); parent.add(g); box(g, 2.6, .3, 2.4, 0xa0693d, 0, 1.6, 0, .08); const bk = box(g, 2.6, 3.2, .3, 0xa0693d, 0, 3.2, -1.1, .08); bk.rotation.x = -.15; [-1.2, 1.2].forEach(x => { box(g, .25, 1.4, .25, 0x8a5a35, x, .9, .9, .05); box(g, .25, 1.4, .25, 0x8a5a35, x, .9, -.9, .05); const rk = new THREE.Mesh(new THREE.TorusGeometry(3, .14, 6, 20, .9), M(0x6d4c41)); rk.rotation.y = HALF; rk.rotation.z = -HALF - .45; rk.position.set(x, 3.15, 0); g.add(rk); box(g, .25, .2, 2.0, 0x8a5a35, x, 2.5, .1, .05); }); box(g, 2.4, .5, 2.0, 0xe8503f, 0, 1.95, .1, .2); return g; }
function letters(scene, n = 14) { const r = rng(17); const ps = []; for (let i = 0; i < n; i++) { const g = new THREE.Group(); scene.add(g); box(g, 1.1, .7, .05, 0xffffff, 0, 0, 0, .02); const f = box(g, 1.1, .4, .06, 0xf2e6c8, 0, .18, .01, .02); f.rotation.x = .3; ps.push({ g, x: (r() - .5) * 10, y: r() * 10, z: (r() - .5) * 6, d: r() }); } return (T, cx, cy, cz) => ps.forEach(({ g, x, y, z, d }) => { const u = (T * .25 + d) % 1; g.position.set(cx + x + Math.sin(T * 2 + d * 9) * 1.2, cy + y * .5 + u * 8, cz + z); g.rotation.set(T * 2 + d, T * 1.3 + d * 4, Math.sin(T * 3 + d) * .6); }); }
function bunting(parent, x0, x1, y, z) { const n = Math.floor((x1 - x0) / 1.6); for (let i = 0; i < n; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.1, 3), M(COLS[i % 8])); f.rotation.x = Math.PI; f.position.set(x0 + i * 1.6, y - Math.sin(i / n * Math.PI) * 1.2, z); parent.add(f); } }
function cake(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); [[2.4, 1.2, 0xff8fab], [1.8, 1.0, 0xffffff], [1.2, .9, 0x9fd6f7]].reduce((y, [r, h, c]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), M(c)); m.position.y = y + h / 2; m.castShadow = true; g.add(m); const d = new THREE.Mesh(new THREE.TorusGeometry(r, .12, 6, 24), M(0xffd23a)); d.rotation.x = HALF; d.position.y = y + h; g.add(d); return y + h; }, 0); const fl = []; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; box(g, .14, .6, .14, COLS[i], Math.cos(a) * .7, 3.4, Math.sin(a) * .7, .03); const f = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc040 })); f.scale.y = 1.6; f.position.set(Math.cos(a) * .7, 3.85, Math.sin(a) * .7); g.add(f); fl.push(f); } g.userData.fl = fl; return g; }
function banner(parent, w = 22) { const g = new THREE.Group(); parent.add(g); [-w / 2 - .4, w / 2 + .4].forEach(x => box(g, .4, 12, .4, 0xffd23a, x, 6, 0, .05)); const roll = new THREE.Group(); roll.position.y = 11.6; g.add(roll); const s = sign('HAPPY BIRTHDAY OSCAR!', w, 3.6, '#ff2d55', '#ffffff'); s.position.y = -1.8; roll.add(s); box(g, w + 1, .6, .6, 0xff9ad0, 0, 11.7, .1, .25); return { g, roll, set(k) { roll.scale.y = Math.max(.02, k); } }; }
function djBooth(parent) { const dj = new THREE.Group(); parent.add(dj); box(dj, 7, 2.4, 2.4, 0x2b2b2b, 0, 1.2, 0, .1); [-4.5, 4.5].forEach(x => { box(dj, 2, 4, 2, 0x111111, x, 2, 0, .1); const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .2, 16), M(0x555555)); c.rotation.x = HALF; c.position.set(x, 2.6, 1.05); dj.add(c); }); const lt = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, .3, .2), new THREE.MeshBasicMaterial({ color: COLS[i] })); m.position.set(-2.4 + i * 1.2, 2.0, 1.25); dj.add(m); lt.push(m); } dj.userData.lt = lt; return dj; }
function discoLights(dj, T, on = 1) { dj.userData.lt.forEach((m, i) => m.visible = on > 0 && Math.sin(T * 9 + i * 1.7) > 0); }

// ---------- sets ----------
function town(o = {}) {
  const sh = nightShell(o); const { scene } = sh; ground(scene, 0x5a9a5a, 3000); patch(scene, 0, 0, 14, 3000, 0x4a5060); for (let z = -400; z < 100; z += 8) patch(scene, 0, z, .35, 3.5, 0xffffff, .04); patch(scene, -10, 0, 6, 3000, 0xc8c2d4, .03); patch(scene, 10, 0, 6, 3000, 0xc8c2d4, .03);
  for (let i = 0; i < 26; i++) { const z = 60 - i * 16; if (o.gap !== undefined && Math.abs(z - o.gap) < 10) continue; building(scene, -21, z, 12, 10 + (i * 7) % 14, 14, COLS[i % 8]); building(scene, 21, z, 12, 10 + (i * 5) % 12, 14, COLS[(i + 3) % 8]); }
  for (let z = 50; z > -360; z -= 22) { lamp(scene, -13.5, z); const b = new THREE.Mesh(new THREE.SphereGeometry(.7, 10, 8), M(0xfff3c4, { emissive: 0xffd080, emissiveIntensity: 1.4 })); b.position.set(-13.5, 7.6, z); scene.add(b); tree(scene, 13.5, z - 9, 0x3fae6a, .7); }
  return { sh, scene };
}
function house(parent, x, z, col = 0x4f7fd9, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, 14, 10, 12, col, 0, 5, 0, .15); const roof = new THREE.Group(); roof.position.y = 10; g.add(roof); const rl = box(roof, 8.6, .8, 13, 0xb5452f, -3.5, 2.6, 0, .1); rl.rotation.z = .62; const rr = box(roof, 8.6, .8, 13, 0xb5452f, 3.5, 2.6, 0, .1); rr.rotation.z = -.62; const tri = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 11.8, 3, 1), M(col)); tri.rotation.z = HALF; tri.rotation.y = HALF; tri.scale.set(.75, 1, 1); tri.position.y = 1.8; roof.add(tri); box(g, 3, 5, .3, 0x6d4c41, 0, 2.5, 6.05, .05); [-4.2, 4.2].forEach(wx => { const w = box(g, 3, 2.6, .25, 0xffe08a, wx, 6.8, 6.05, .05); w.material = M(0xffe08a, { emissive: 0xffc040, emissiveIntensity: o.lit === false ? 0 : .8 }); }); const chim = box(g, 1.6, 4, 1.6, 0x8a3a2a, 3.5, 14, -2, .05); return { g, roof, rl, rr }; }
function bedroom(o = {}) {
  const sh = makeShell({ sky: 0x1a1640, fog: null, shadowSize: 25, sun: 1.0, hemi: 1.2 }); const { scene } = sh; sh.hemi.color.setHex(0xcfd8ff);
  room(scene, 36, 30, 14, 0x6a7fd8, M(0x9a6b40, { roughness: .9 }));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshBasicMaterial({ map: canvasTex(256, 200, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a4a'); gr.addColorStop(1, '#5a4aa8'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect((i * 73) % W, (i * 37) % (H * .7), 2, 2); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(W * .7, H * .3, 30, 0, 7); g.fill(); g.fillStyle = '#2a2a5a'; for (let i = 0; i < 6; i++) g.fillRect(i * 44, H * .7 + (i % 3) * 10, 40, H); }) })); win.position.set(o.winX ?? 8, 7.5, -14.85); scene.add(win);
  box(scene, 9.6, .5, .5, 0xffffff, o.winX ?? 8, 3.9, -14.7, .05); box(scene, 9.6, .5, .5, 0xffffff, o.winX ?? 8, 11.1, -14.7, .05); box(scene, .4, 7.4, .4, 0xffffff, o.winX ?? 8, 7.5, -14.7, .05);
  const bed = new THREE.Group(); bed.position.set(-6, 0, -7); scene.add(bed); box(bed, 5, 1.6, 9, 0x8a5a35, 0, .8, 0, .1); box(bed, 4.6, .6, 8.6, 0xffffff, 0, 1.9, 0, .2); const blanket = box(bed, 4.8, .5, 5.4, 0xff8fab, 0, 2.3, 1.4, .2); box(bed, 5, 4, .6, 0x8a5a35, 0, 2, -4.4, .1); const pil = pillow(bed, 0xffffff, 1.2); pil.position.set(0, 2.5, -3.2);
  box(scene, 2.6, 2.6, 2.6, 0x6d4c41, -10.6, 1.3, -10, .1); const lamp1 = new THREE.PointLight(0xffc080, 40, 30); lamp1.position.set(-10.6, 5.5, -9); scene.add(lamp1);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1.1, 1.2, 12), M(0xffe08a, { emissive: 0xffc040, emissiveIntensity: .8 })); shade.position.set(-10.6, 4.4, -10); scene.add(shade); box(scene, .2, 1.4, .2, 0x333333, -10.6, 3.3, -10, .02);
  box(scene, 7, 1.8, 3.4, 0x3fae6a, 6, .9, -6, .2); box(scene, 7, 2.6, 1, 0x3fae6a, 6, 2.2, -7.6, .2);
  const pz = sign('HAPPY DREAMS', 6, 1.6, '#ffd23a', '#4f2a8a'); pz.position.set(-4, 10.5, -14.8); scene.add(pz);
  const pl = new THREE.PointLight(0xc0d0ff, 30, 40); pl.position.set(4, 10, 4); scene.add(pl);
  return { sh, scene, bed, blanket, pil };
}
function moonSurface(o = {}) {
  const sh = nightShell({ space: true, moon: false, ss: 45, sun: 2.3, hemi: 1.5, ...o }); const { scene } = sh;
  const gr = new THREE.Mesh(new THREE.SphereGeometry(400, 64, 32), M(0xd9d6cc, { roughness: 1, emissive: 0x4a4840, emissiveIntensity: .4 })); gr.position.y = -400; gr.receiveShadow = true; scene.add(gr);
  const r = rng(o.seed ?? 9); for (let i = 0; i < 40; i++) { const x = (r() - .5) * 160, z = -r() * 160 + 40; if (Math.abs(x) < 16 && z > -24 && z < 20) continue; const R = 1.5 + r() * 5; const cr = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 1.15, .6, 18), M(0xbdb9ae, { roughness: 1 })); const y = Math.sqrt(400 * 400 - x * x - z * z) - 400; cr.position.set(x, y + .05, z); cr.receiveShadow = true; scene.add(cr); const ri = new THREE.Mesh(new THREE.TorusGeometry(R * 1.1, .35, 6, 20), M(0xe8e4da)); ri.rotation.x = HALF; ri.position.set(x, y + .35, z); scene.add(ri); }
  const earth = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 20), new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (g, W, H) => { g.fillStyle = '#2f7bd8'; g.fillRect(0, 0, W, H); g.fillStyle = '#3dd16b'; const rr = rng(4); for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(rr() * W, rr() * H, 10 + rr() * 26, 6 + rr() * 16, rr() * 3, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 10; i++) { g.beginPath(); g.ellipse(rr() * W, rr() * H, 14 + rr() * 20, 3, 0, 0, 7); g.fill(); } }), fog: false })); earth.position.set(o.ex ?? -120, o.ey ?? 110, -480); scene.add(earth);
  return { sh, scene, earth };
}
function partySet(scene, o = {}) {
  const dj = djBooth(scene); dj.position.set(0, 0, -11);
  [-14, 14].forEach(x => box(scene, .3, 9, .3, 0xffffff, x, 4.5, -7, .05)); bunting(scene, -14, 14, 9, -7);
  const ppl = []; const n = o.n ?? 6; for (let i = 0; i < n; i++) { const c = townie('grin', i + 1, true); c.g.position.set(-10 + i * (20 / Math.max(1, n - 1)), 0, -3 + (i % 2) * 2.5); c.g.rotation.y = (i % 2 ? -.3 : .3); scene.add(c.g); ppl.push(c); }
  const mm = mailman('grin'); partyHat(mm.head, 0x4fc3ff); mm.g.position.set(-13, 0, 2); mm.g.rotation.y = .6; scene.add(mm.g);
  const gm = grandma('grin'); partyHat(gm.head, 0xffd23a); const ch = rockingChair(scene); ch.position.set(12, 0, 1); ch.rotation.y = -.7; gm.g.position.set(0, -.2, .2); ch.add(gm.g); sitPose(gm);
  const dg = [0, 1].map(i => { const d = dog(scene, [0xc8894a, 0xf2f2f2][i]); d.position.set(-5 + i * 9, 0, 5); d.rotation.y = i ? -2.4 : -.7; return d; });
  const ck = cake(scene, 1.1); ck.position.set(0, 0, 3); box(scene, 6, 2.2, 3.2, 0xffffff, 0, 1.1, 3, .1); ck.position.y = 2.2;
  return { dj, ppl, mm, gm, ch, dg, ck };
}

// ======================= SHOTS =======================
export const TOTAL = 66.7;

// 1 HOOK – flash-forward: Oscar in the pillow rocket screaming through a meteor shower, moon ahead
S(0, 1.5, () => {
  const sh = nightShell({ space: true, R: 60, mx: 20, my: 40, mz: -560 }); const { scene } = sh; const rk = rocketRig(scene, 'shock'); const mf = meteorField(scene, 22, 2);
  return { ...sh, update(T) {
    const z = -T * 40; rk.g.position.set(0, 20 + Math.sin(T * 6) * .3, z); rk.g.rotation.set(-.6, 0, Math.sin(T * 5) * .15); flailPose(rk.c, T); rk.c.legL.rotation.x = rk.c.legR.rotation.x = 0; rk.fizz(T, 1, 10); mf(T, 0, 20, z); moonFace(sh.moon, T, { smile: .6, lookY: -.5 });
    look(sh.camera, lerp(-5, -3, T / 1.5), 27.5, z + 10, 0, 21.5, z - 4, .2, T); sh.focus(0, 20, z);
    return { popups: P(T, .05, 'PILLOW ROCKET?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .9 };
  } };
});
// 2 …on a rocket made of pillows – side tracking shot: pillows flapping, soda jets
S(1.5, 3.1, () => {
  const sh = nightShell({ space: true, R: 60, mx: -60, my: 60, mz: -560 }); const { scene } = sh; const rk = rocketRig(scene, 'shock'); const fe = feathers(scene, 20, 3);
  return { ...sh, update(T) {
    const z = -(T - 1.5) * 30; rk.g.position.set(0, 20, z); rk.g.rotation.set(-.6, 0, 0); rk.pls.forEach((p, i) => p.scale.setScalar(1 + Math.sin(T * 18 + i) * .06)); flailPose(rk.c, T); rk.c.legL.rotation.x = rk.c.legR.rotation.x = 0; rk.fizz(T, 1, 12); fe((T - 1.5) % 1.6 + .1, V(0, 20, z + 5));
    const u = ease(seg(T, 1.5, 3.1)); look(sh.camera, lerp(12, 9, u), 25, z + lerp(9, 7, u), 0, 21, z - 1, .1, T); sh.focus(0, 20, z);
    return { popups: P(T, 1.9, 'MADE OF PILLOWS!', '#ff8fab', .13, true), punch: 1.9, speed: .6 };
  } };
});
// 3 …and the moon is waiting for him! – the giant moon face looks down, smiling, eyes follow
S(3.1, 4.75, () => {
  const sh = nightShell({ space: true, R: 60, mx: 0, my: 0, mz: -300 });
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: lerp(.2, 1, seg(T, 3.8, 4.3)), lookX: Math.sin(T * 3) * .8, lid: 0 });
    const u = ease(seg(T, 3.1, 4.75)); look(sh.camera, lerp(10, 0, u), lerp(-4, 4, u), lerp(-20, -60, u), 0, 6, -300, shake(T, 3.9, .4, .4), T); sh.focus(0, 0, -300);
    return { popups: P(T, 3.43, 'THE MOON...', '#ffffff', .13, true, .5).concat(P(T, 3.9, 'IS WAITING!', '#ffd23a', .13, true)), punch: T > 3.85 ? 3.9 : 3.43, vignette: .35 };
  } };
});
// 4 In a town where the moon throws a party – aerial over the night town, huge full moon with a party hat
S(4.75, 6.6, () => {
  const { sh, scene } = town({ R: 60, mx: 0, my: 170, mz: -560, hat: true }); house(scene, -40, -40, 0x9b6bd6);
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: .9 }); sh.moon.hat.rotation.z = -.3 + Math.sin(T * 4) * .1;
    const u = ease(seg(T, 4.75, 6.6)); look(sh.camera, lerp(-30, -10, u), lerp(60, 40, u), lerp(120, 80, u), 0, 60, -200, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 4.8, 'IN A TOWN WHERE...', '#ffffff', .13, true, .93).concat(P(T, 5.73, 'THE MOON THROWS A PARTY!', '#ff8fab', .13, true)), punch: T > 5.7 ? 5.73 : 4.8 };
  } };
});
// 5 …every full moon, and everyone floats up to join! – townspeople lift off the street and drift up
S(6.6, 8.85, () => {
  const { sh, scene } = town({ R: 50, mx: 0, my: 150, mz: -480, hat: true }); const ppl = [0, 1, 2, 3, 4, 5].map(i => { const c = townie('grin', i, true); c.g.position.set(-7 + i * 2.8, 0, -4 - (i % 2) * 3); c.g.rotation.y = .2; scene.add(c.g); return { c, d: i * .13 }; });
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: .9 }); ppl.forEach(({ c, d }, i) => { const u = Math.max(0, T - 7.2 - d); c.g.position.y = u * u * 2.2 + u * 2; floatPose(c, T, i); if (u <= 0) idlePose(c, T); c.g.rotation.y = .2 + u * .4 * (i % 2 ? 1 : -1); });
    const u = ease(seg(T, 6.6, 8.85)); look(sh.camera, lerp(2, -2, u), lerp(4, 8, u), 22, 0, lerp(4, 10, u), -4, shake(T, 7.87, .12, .3), T); sh.focus(0, 0, -4);
    return { popups: P(T, 6.67, 'EVERY FULL MOON!', '#fff6c8', .13, true, 1.2).concat(P(T, 7.87, 'EVERYONE FLOATS UP!', '#4fc3ff', .13, true)), punch: T > 7.8 ? 7.87 : 6.67 };
  } };
});
// 6 The mailman floats up with his letters – letters swirling around him
S(8.85, 10.55, () => {
  const { sh, scene } = town({ R: 40, mx: -30, my: 150, mz: -480 }); const mm = mailman('grin'); scene.add(mm.g); const lt = letters(scene, 16);
  return { ...sh, update(T) {
    moonFace(sh.moon, T); const y = 10 + (T - 8.85) * 3; mm.g.position.set(0, y, -2); mm.g.rotation.y = .4 + Math.sin(T) * .2; floatPose(mm, T); mm.armR.rotation.z = 2.4; lt(T, 0, y - 2, -2);
    look(sh.camera, 4, y + 3.5, 15, 0, y + 3.6, -2, 0, T); sh.focus(0, y, -2);
    return { popups: P(T, 9.03, 'THE MAILMAN...', '#ffffff', .13, true, .6).concat(P(T, 9.62, 'FLYING MAIL!', '#4fc3ff', .13, true)), punch: T > 9.6 ? 9.62 : 9.03 };
  } };
});
// 7 Grandma floats up in her rocking chair – rocking happily over the rooftops
S(10.55, 12.1, () => {
  const { sh, scene } = town({ R: 40, mx: 30, my: 160, mz: -480 }); const ch = rockingChair(scene); const gm = grandma('grin'); gm.g.position.set(0, -.2, .2); ch.add(gm.g);
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: .8 }); const y = 22 + (T - 10.55) * 2.5; ch.position.set(0, y, 8); ch.rotation.set(Math.sin(T * 4) * .18, -.5, 0); sitPose(gm); gm.armL.rotation.z = -2.5 + Math.sin(T * 8) * .3;
    const u = ease(seg(T, 10.55, 12.1)); look(sh.camera, lerp(-8, -4, u), y + 6, 8 + lerp(13, 11, u), 0, y + 3, 8, 0, T); sh.focus(0, y, 8);
    return { popups: P(T, 10.6, 'GRANDMA!', '#ff8fab', .13, true, .8).concat(P(T, 11.43, 'ROCKING CHAIR!', '#ffd23a', .13, true)), punch: T > 11.4 ? 11.43 : 10.6 };
  } };
});
// 8 Even the dogs float up, still barking! – two dogs paddling in the air
S(12.1, 14.15, () => {
  const { sh, scene } = town({ R: 40, mx: 0, my: 160, mz: -480 }); const ds = [0, 1, 2].map(i => { const d = dog(scene, [0xc8894a, 0xf2f2f2, 0x6d4c41][i]); return d; });
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: .6 }); ds.forEach((d, i) => { const y = 3 + (T - 12.1) * 2.4 + i * 1.6 + Math.sin(T * 3 + i) * .4; d.position.set(-4 + i * 4, y, -2 - i); d.rotation.set(0, -1.2 + i * .3, Math.sin(T * 2 + i) * .2); bark(d, T + i * .2, T > 13.2); });
    const y = 4 + (T - 12.1) * 2.4; const u = ease(seg(T, 12.1, 14.15)); look(sh.camera, lerp(5, 2, u), y + 2, 14, 0, y + 2, -2, shake(T, 13.4, .12, .3), T); sh.focus(0, y, -2);
    return { popups: P(T, 12.53, 'FLOATING DOGS!', '#ffd23a', .13, true, .85).concat(P(T, 13.4, 'WOOF! WOOF!', '#ffffff', .13, true)), punch: T > 13.35 ? 13.4 : 12.53 };
  } };
});
// 9 But sleepy Oscar always falls asleep before midnight – Oscar snoring in bed, Z's, clock 11:58
S(14.15, 16.95, () => {
  const { sh, scene, bed, blanket } = bedroom({}); const c = oscar('sleep'); scene.add(c.g); const d = digital('11:58 PM', 6, 2, '#ff3b3b'); d.position.set(-10.6, 3.6, -9.2); d.scale.setScalar(.45); scene.add(d); const zs = [0, 1, 2].map(i => { const s = sign('Z', 1.4, 1.4, '#ffffff', '#4f7fd9'); scene.add(s); return s; });
  return { ...sh, update(T) {
    sleepPose(c); c.g.position.set(-6, 2.6, -10.2); c.g.rotation.y = 0; c.hips.position.y = 2 + Math.sin(T * 3) * .06; zs.forEach((s, i) => { const a = (T * .6 + i / 3) % 1; s.position.set(-5 + a * 3, 5 + a * 4, -9 + a); s.scale.setScalar(.5 + a); });
    const u = ease(seg(T, 14.15, 16.95)); look(sh.camera, lerp(2, 0, u), lerp(9, 8, u), lerp(4, 2, u), -6, 3, -8.5, 0, T); sh.focus(-6, 0, -7);
    return { popups: P(T, 14.43, 'SLEEPY OSCAR', '#9fd6f7', .13, true, 1.6).concat(P(T, 16.07, 'ZZZ...', '#ffffff', .13, true)), punch: T > 16.0 ? 16.07 : 14.43, vignette: .3 };
  } };
});
// 10 Tonight he wakes up at 12:01 – Oscar shoots up in bed, close on the clock
S(16.95, 18.95, () => {
  const { sh, scene } = bedroom({}); const c = oscar('sleep'); scene.add(c.g); const d = digital('11:59 PM', 6, 2, '#ff3b3b'); const d2 = digital('12:01 AM', 6, 2, '#ff3b3b'); [d, d2].forEach(x => { x.position.set(-10.6, 3.6, -9.2); x.scale.setScalar(.45); scene.add(x); });
  return { ...sh, update(T) {
    const up = easeOut(seg(T, 17.5, 17.75)); resetPose(c); c.g.rotation.order = 'YXZ'; c.g.rotation.x = lerp(-HALF, 0, up); c.g.position.set(-6, lerp(2.6, .7, up), lerp(-10.2, -10.4, up)); c.legL.rotation.x = c.legR.rotation.x = -HALF * up; c.setFace(up > .5 ? 'shock' : 'sleep'); if (up > .5) { c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; }
    d.visible = T < 17.95; d2.visible = !d.visible; const cl = T > 17.95;
    if (!cl) look(sh.camera, -1, 6, 4, -6, 4, -10, shake(T, 17.6, .2, .3), T); else look(sh.camera, -10.6 + (T - 17.95) * .3, 3.3, -5.4, -10.6, 3.5, -9.2, shake(T, 18.0, .1, .3), T); sh.focus(-6, 0, -7);
    return { popups: P(T, 17.0, 'TONIGHT...', '#ffffff', .13, true, .95).concat(P(T, 18.0, '12:01!', '#ff2d55', .13, true)), punch: T > 17.95 ? 18.0 : 17.6 };
  } };
});
// 11 …and the whole town is already gone! – out of the window: empty street, tiny people far up near the moon
S(18.95, 20.85, () => {
  const { sh, scene } = town({ R: 50, mx: 10, my: 160, mz: -480, hat: true }); const dots = [0, 1, 2, 3, 4, 5, 6].map(i => { const c = townie('grin', i); c.g.scale.setScalar(.6); scene.add(c.g); return c; }); const c = oscar('shock'); scene.add(c.g);
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: .7 }); dots.forEach((p, i) => { p.g.position.set(-20 + i * 6, 70 + i * 6 + (T - 18.95) * 4, -120 - i * 10); floatPose(p, T, i); }); c.g.position.set(0, 0, 8); c.g.rotation.y = Math.PI; idlePose(c, T); c.head.rotation.x = -.5; c.armL.rotation.z = -.4; c.armR.rotation.z = .4;
    const u = ease(seg(T, 18.95, 20.85)); look(sh.camera, lerp(1, 0, u), lerp(5, 4, u), lerp(16, 18, u), 0, lerp(10, 30, u), -60, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 19.3, 'THE TOWN IS GONE!', '#c9b6ff', .13, true), punch: 19.3 };
  } };
});
// 12 The streets are empty – a lonely swing, an empty bench, a rolling soda can
S(20.85, 22.2, () => {
  const { sh, scene } = town({ R: 36, mx: -40, my: 150, mz: -480 }); bench(scene, -9, -6, .3); const can = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .8, 12), M(0xe8503f)); can.rotation.z = HALF; scene.add(can); const leaf = [0, 1, 2, 3].map(i => box(scene, .5, .05, .4, 0xffa040, 0, 0, 0, .02));
  return { ...sh, update(T) {
    moonFace(sh.moon, T); const t = T - 20.85; can.position.set(-3 + t * 3, .3, 2); can.rotation.y = 0; can.rotation.x = t * 6; leaf.forEach((l, i) => { l.position.set(-6 + t * 4 + i * 2, 1 + Math.sin(t * 3 + i) * .8 + i * .4, 1 - i); l.rotation.set(t * 3 + i, t * 2, 0); });
    const u = ease(seg(T, 20.85, 22.2)); look(sh.camera, lerp(-2, 2, u), 2.5, 14, 0, 3.5, -30, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 21.0, 'EMPTY STREETS!', '#ffffff', .13, true), punch: 21.0, vignette: .4 };
  } };
});
// 13 The last float-up is over – the last townie rises out of frame toward the moon
S(22.2, 23.55, () => {
  const { sh, scene } = town({ R: 60, mx: 0, my: 110, mz: -420, hat: true }); const c = townie('grin', 4, true); scene.add(c.g);
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: .7 }); const t = T - 22.2; c.g.position.set(0, 8 + t * t * 14 + t * 6, -10); floatPose(c, T, 1);
    look(sh.camera, 0, 2, 16, 0, 26, -60, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 22.27, 'THE LAST FLOAT-UP...', '#ffffff', .13, true, .66).concat(P(T, 22.93, 'IS OVER!', '#ff2d55', .13, true)), punch: T > 22.9 ? 22.93 : 22.27 };
  } };
});
// 14 Oscar is all alone! – Oscar in pajamas in the middle of the empty street, camera cranes up and away
S(23.55, 25.3, () => {
  const { sh, scene } = town({ R: 40, mx: 0, my: 160, mz: -500 }); const c = oscar('tired'); c.g.position.set(0, 0, 0); scene.add(c.g);
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: .2 }); sadPose(c, T);
    const u = ease(seg(T, 23.55, 25.3)); look(sh.camera, lerp(2, 6, u), lerp(5, 22, u), lerp(9, 20, u), 0, 2.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 24.67, 'ALL ALONE!', '#9fd6f7', .13, true), punch: 24.67, vignette: .5 };
  } };
});
// 15 CTA 1 – Comment "MOON" if you would go with him! – Oscar points at the viewer, moon behind him
S(25.3, 27.1, () => {
  const { sh, scene } = town({ R: 40, mx: -10, my: 60, mz: -300, hat: true }); const c = oscar('determined'); c.g.position.set(0, 0, 0); c.g.rotation.y = .1; scene.add(c.g);
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: .9 }); pointPose(c, T);
    const u = ease(seg(T, 25.3, 27.1)); look(sh.camera, lerp(2.5, 1.2, u), 4.2, lerp(11, 9, u), -.4, 4.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 25.36, 'GO WITH HIM?', '#ffd23a', .13, true), cta: { kind: 'comment', t0: 25.35, text: 'COMMENT "MOON"', sub: 'would you go with him?' }, punch: 25.36 };
  } };
});
// 16 Oscar grabs every pillow in the house – pillows flying into a big pile
S(27.1, 29.0, () => {
  const { sh, scene } = bedroom({}); const c = oscar('determined'); scene.add(c.g); const pls = [...Array(10)].map((_, i) => pillow(scene, PCOL[i % 6], 1));
  return { ...sh, update(T) {
    const t = T - 27.1; c.g.position.set(Math.sin(t * 4) * 3, 0, -2); c.g.rotation.y = Math.cos(t * 4) > 0 ? .8 : -.8; runPose(c, T * 14, 1);
    pls.forEach((p, i) => { const u = clamp((t - i * .12) / .5); const from = V(-6 + (i % 3) * 2, 2.5 + (i % 2), -10); const to = V(2 + (i % 3) * 1.2, .4 + Math.floor(i / 3) * .8, 3); p.position.lerpVectors(from, to, ease(u)); p.position.y += Math.sin(u * Math.PI) * 5; p.rotation.set(u * 6 + i, u * 3, 0); });
    const u = ease(seg(T, 27.1, 29.0)); look(sh.camera, lerp(-4, 4, u), 7, 14, 0, 3, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 27.8, 'EVERY PILLOW!', '#ff8fab', .13, true), punch: 27.8 };
  } };
});
// 17 Ten pillows, a laundry basket – Oscar drops into the basket, pillows strapped around
S(29.0, 30.45, () => {
  const { sh, scene } = bedroom({}); const rk = rocketRig(scene, 'grin'); rk.bots.forEach(b => b.visible = false);
  return { ...sh, update(T) {
    rk.g.position.set(2, 3.5, 2); rk.g.rotation.set(0, -.3, 0); rk.pls.forEach((p, i) => { const k = easeOut(seg(T, 29.0 + i * .05, 29.3 + i * .05)); p.scale.setScalar(Math.max(.01, k)); }); idlePose(rk.c, T); rk.c.armL.rotation.z = -2.6; rk.c.armR.rotation.z = 2.6;
    const u = ease(seg(T, 29.0, 30.45)); look(sh.camera, lerp(8, 5, u), 7, lerp(14, 12, u), 2, 4.5, 2, shake(T, 29.67, .15, .3), T); sh.focus(2, 0, 2);
    return { popups: P(T, 29.03, '10 PILLOWS!', '#ff8fab', .13, true, .62).concat(P(T, 29.67, 'LAUNDRY BASKET!', '#4fc3ff', .13, true)), punch: T > 29.6 ? 29.67 : 29.03 };
  } };
});
// 18 …and a hundred sh– shaken soda bottles! – Oscar shakes soda bottles like crazy, close
S(30.45, 32.6, () => {
  const { sh, scene } = bedroom({}); const c = oscar('grin'); c.g.position.set(0, 0, 0); scene.add(c.g); const bL = sodaBottle(c.armL, 0x3dd16b), bR = sodaBottle(c.armR, 0xe8503f); [bL, bR].forEach(b => { b.position.set(0, -2.3, .3); b.rotation.x = Math.PI; }); const crate = []; for (let i = 0; i < 18; i++) { const b = sodaBottle(scene, [0x3dd16b, 0xe8503f, 0xffa040][i % 3]); b.position.set(-4.4 + (i % 6) * .9, .7 + Math.floor(i / 6) * 1.5, -2.5 - Math.floor(i / 6) * .2); crate.push(b); }
  return { ...sh, update(T) {
    resetPose(c); const s = Math.sin(T * 30); c.armL.rotation.x = -1.4 + s * .5; c.armR.rotation.x = -1.4 - s * .5; c.hips.position.y = 2 + Math.abs(s) * .1; crate.forEach((b, i) => { b.rotation.z = Math.sin(T * 25 + i) * .15; });
    const u = ease(seg(T, 30.45, 32.6)); look(sh.camera, lerp(3, 1, u), 4.2, lerp(10, 8, u), -.6, 3.2, 0, .06, T); sh.focus(0, 0, 0);
    return { popups: P(T, 31.2, '100 SODA BOTTLES!', '#3dd16b', .13, true), punch: 31.2 };
  } };
});
// 19 Three, two, one… – rocket in the middle of the room, bottles fizzing harder with each number
S(32.6, 34.35, () => {
  const { sh, scene } = bedroom({}); const rk = rocketRig(scene, 'determined');
  return { ...sh, update(T) {
    rk.g.position.set(0, 3.6, 0); rk.g.rotation.set(0, .2, 0); rk.body.position.x = Math.sin(T * 40) * .05 * seg(T, 32.6, 34.3); idlePose(rk.c, T); rk.c.armL.rotation.x = rk.c.armR.rotation.x = -1.3; rk.fizz(T, .15 + seg(T, 32.6, 34.3) * .35, 3);
    const k = T < 33.2 ? 0 : T < 33.8 ? 1 : 2; const d = [14, 11, 8.5][k]; look(sh.camera, d * .35, 4.5 + k * .3, d, 0, 4.4, 0, shake(T, [32.67, 33.2, 33.8][k], .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 32.67, '3!', '#ffd23a', .2, true, .53).concat(P(T, 33.2, '2!', '#ff8a30', .2, true, .6), P(T, 33.8, '1!', '#ff2d55', .2, true)), punch: [32.67, 33.2, 33.8][k] };
  } };
});
// 20 whoosh! – rocket blasts upward, fizz explosion fills the room
S(34.35, 35.05, () => {
  const { sh, scene } = bedroom({}); const rk = rocketRig(scene, 'shock', { n: 90 });
  return { ...sh, update(T) {
    const t = T - 34.35; rk.g.position.set(0, 3.6 + t * t * 30, 0); rk.g.rotation.set(0, t * 3, 0); flailPose(rk.c, T); rk.c.legL.rotation.x = rk.c.legR.rotation.x = 0; rk.fizz(T, 1, 6);
    look(sh.camera, 6, 3, 12, 0, 5 + t * 8, 0, .5, T); sh.focus(0, 0, 0);
    return { popups: P(T, 34.4, 'WHOOSH!', '#ffffff', .13, true), punch: 34.4, flash: T < 34.45 ? .5 : 0, speed: 1 };
  } };
});
// 21 The pillow rocket blasts through the roof! – outside: roof tiles explode, rocket shoots into the night
S(35.05, 36.8, () => {
  const { sh, scene } = town({ R: 50, mx: 0, my: 170, mz: -480, hat: true }); const h = house(scene, 0, -10, 0xff8fab); const rk = rocketRig(scene, 'grin'); const db = debris(scene, 26);
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: 1, lookY: -.8 }); const t = T - 35.25; rk.g.visible = t > 0; rk.g.position.set(0, 12 + Math.max(0, t) * 22, -10); rk.g.rotation.set(0, T * 2, 0); cheerPose(rk.c, T); rk.c.legL.rotation.x = rk.c.legR.rotation.x = 0; rk.fizz(T, t > 0 ? 1 : 0, 10); db(t, V(0, 13, -10)); h.rl.visible = h.rr.visible = true; if (t > 0) { h.rl.rotation.z = .62 + t * 1.5; h.rr.rotation.z = -.62 - t * 1.5; h.rl.position.x = -3.5 - t * 5; h.rr.position.x = 3.5 + t * 5; }
    const u = ease(seg(T, 35.05, 36.8)); const ry = rk.g.position.y; look(sh.camera, lerp(-12, -9, u), lerp(8, ry - 2, u), 18, 0, lerp(13, ry, u), -10, shake(T, 35.25, .5, .6), T); sh.focus(0, 10, -10);
    return { popups: P(T, 35.73, 'THROUGH THE ROOF!', '#ffd23a', .13, true), punch: 35.25, speed: t > 0 ? .5 : 0 };
  } };
});
// 22 But a meteor shower is coming right at him! – from behind Oscar: a wall of flaming rocks ahead
S(36.8, 38.7, () => {
  const sh = nightShell({ space: true, R: 60, mx: 50, my: 60, mz: -600 }); const { scene } = sh; const rk = rocketRig(scene, 'shock'); const mf = meteorField(scene, 30, 7);
  return { ...sh, update(T) {
    const z = -(T - 36.8) * 20; rk.g.position.set(0, 20, z); rk.g.rotation.set(-.6, 0, 0); flailPose(rk.c, T); rk.c.legL.rotation.x = rk.c.legR.rotation.x = 0; rk.fizz(T, 1, 10); mf(T + 2, 0, 20, z, 300); moonFace(sh.moon, T, { smile: 0, open: .3 });
    look(sh.camera, 2, 28, z + 11, 0, 17, z - 30, .15, T); sh.focus(0, 20, z);
    return { popups: P(T, 37.13, 'METEOR SHOWER!', '#ff8a30', .13, true), punch: 37.13, speed: .6, vignette: .3 };
  } };
});
// 23 Left! Right! – front view: rocket banks hard left then right, meteors whizzing by
S(38.7, 39.7, () => {
  const sh = nightShell({ space: true, R: 60, mx: -80, my: 30, mz: -600 }); const { scene } = sh; const rk = rocketRig(scene, 'determined'); const m1 = meteor(scene, 3.2, 1), m2 = meteor(scene, 3.6, 2);
  return { ...sh, update(T) {
    const z = -(T - 38.7) * 20; const lx = T < 39.2 ? lerp(0, -5, easeOut(seg(T, 38.73, 38.95))) : lerp(-5, 5, easeOut(seg(T, 39.2, 39.45))); rk.g.position.set(lx, 20, z); rk.g.rotation.set(-.6, 0, T < 39.2 ? .5 : -.5); flailPose(rk.c, T); rk.c.legL.rotation.x = rk.c.legR.rotation.x = 0; rk.fizz(T, 1, 10);
    m1.position.set(-9, 22, z - 30 + seg(T, 38.7, 39.2) * 42); m1.lookAt(-9, 22, z + 100); m2.position.set(9, 22, z - 30 + seg(T, 39.2, 39.7) * 42); m2.lookAt(9, 22, z + 100);
    look(sh.camera, lx * .8, 28, z + 11, lx, 21, z - 4, shake(T, T < 39.2 ? 38.73 : 39.2, .3, .3), T); sh.focus(0, 20, z);
    return { popups: P(T, 38.73, 'LEFT!', '#4fc3ff', .13, true, .47).concat(P(T, 39.2, 'RIGHT!', '#ffd23a', .13, true)), punch: T > 39.15 ? 39.2 : 38.73, speed: .6 };
  } };
});
// 24 A rock rips a pillow open – a meteor clips the rocket, a pillow bursts
S(39.7, 41.0, () => {
  const sh = nightShell({ space: true, R: 60, mx: 60, my: 70, mz: -600 }); const { scene } = sh; const rk = rocketRig(scene, 'shock'); const m = meteor(scene, 2.6, 3); const fe = feathers(scene, 50, 8);
  return { ...sh, update(T) {
    const z = -(T - 39.7) * 16; rk.g.position.set(0, 20, z); rk.g.rotation.set(-.6, 0, Math.sin(T * 30) * .1 * (T > 40.13 ? 1 : 0)); flailPose(rk.c, T); rk.c.legL.rotation.x = rk.c.legR.rotation.x = 0; rk.fizz(T, 1, 10); rk.pls[1].visible = T < 40.13;
    const u = seg(T, 39.7, 40.13); m.position.set(lerp(30, 2.5, u) + (T > 40.13 ? (T - 40.13) * -40 : 0), 20, z + lerp(-20, 0, u)); m.lookAt(m.position.x - 10, 20, z);
    const p = V(0, 0, 0); rk.pls[1].getWorldPosition(p); fe(T - 40.13, p);
    look(sh.camera, 10, 27, z + 8, 0, 21, z, shake(T, 40.13, .6, .5), T); sh.focus(0, 20, z);
    return { popups: P(T, 40.13, 'RIP!', '#ff2d55', .13, true), punch: 40.13, flash: T > 40.13 && T < 40.22 ? .4 : 0, flashColor: '255,160,60' };
  } };
});
// 25 …feathers everywhere! – rocket flies through a blizzard of feathers, Oscar sneezing-shaped panic
S(41.0, 42.35, () => {
  const sh = nightShell({ space: true, R: 60, mx: -30, my: 50, mz: -600 }); const { scene } = sh; const rk = rocketRig(scene, 'shock'); rk.pls[1].visible = false; const fe = feathers(scene, 70, 12);
  return { ...sh, update(T) {
    const z = -(T - 41.0) * 14; rk.g.position.set(0, 20, z); rk.g.rotation.set(-.6, Math.sin(T * 2) * .5, 0); flailPose(rk.c, T); rk.c.legL.rotation.x = rk.c.legR.rotation.x = 0; rk.fizz(T, 1, 10); fe(T - 40.5, V(0, 20, z + 2));
    const a = (T - 41) * .5 - .3; look(sh.camera, Math.sin(a) * 11, 27, z + Math.cos(a) * 11, 0, 21, z, .1, T); sh.focus(0, 20, z);
    return { popups: P(T, 41.07, 'FEATHERS EVERYWHERE!', '#ffffff', .13, true), punch: 41.07 };
  } };
});
// 26 CTA 2 – Follow now, part two is even crazier! – slow orbit around the rocket, moon growing ahead
S(42.35, 44.65, () => {
  const sh = nightShell({ space: true, R: 70, mx: 0, my: 30, mz: -420 }); const { scene } = sh; const rk = rocketRig(scene, 'determined'); rk.pls[1].visible = false; const mf = meteorField(scene, 10, 9);
  return { ...sh, update(T) {
    const z = -(T - 42.35) * 10; rk.g.position.set(0, 20, z); rk.g.rotation.set(-.6, 0, 0); idlePose(rk.c, T); rk.c.armR.rotation.x = -1.5; rk.fizz(T, 1, 10); mf(T, 0, 20, z); moonFace(sh.moon, T, { smile: .8 });
    const a = lerp(-.7, .7, seg(T, 42.35, 44.65)); look(sh.camera, Math.sin(a) * 12, 27, z + Math.cos(a) * 12, 0, 21.5, z, 0, T); sh.focus(0, 20, z);
    return { popups: P(T, 42.37, 'FOLLOW NOW!', '#ffd23a', .13, true), cta: { kind: 'follow', t0: 42.37, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 42.37 };
  } };
});
// 27 One last soda bottle… – close: Oscar twists the cap of the last bottle, the moon huge behind
S(44.65, 45.8, () => {
  const sh = nightShell({ space: true, R: 70, mx: 0, my: 25, mz: -260 }); const { scene } = sh; const rk = rocketRig(scene, 'determined'); rk.pls[1].visible = false; const b = sodaBottle(rk.c.armR, 0x3dd16b); b.position.set(0, -2.2, .4); b.rotation.x = Math.PI;
  return { ...sh, update(T) {
    rk.g.position.set(0, 20, 0); rk.g.rotation.set(0, 0, 0); resetPose(rk.c); rk.c.armR.rotation.x = -1.5; rk.c.armR.rotation.z = Math.sin(T * 25) * .2; rk.fizz(T, .2, 3); moonFace(sh.moon, T, { smile: .6, lookY: -.3 });
    look(sh.camera, 2, 22.6, 9, 0, 21.6, 0, 0, T); sh.focus(0, 20, 0);
    return { popups: P(T, 44.67, 'ONE LAST BOTTLE...', '#3dd16b', .13, true), punch: 44.67, vignette: .35 };
  } };
});
// 28 boom! – the bottle explodes, rocket rockets forward in a white flash
S(45.8, 46.5, () => {
  const sh = nightShell({ space: true, R: 70, mx: 0, my: 25, mz: -260 }); const { scene } = sh; const rk = rocketRig(scene, 'shock', { n: 90 }); rk.pls[1].visible = false;
  return { ...sh, update(T) {
    const t = T - 45.8; rk.g.position.set(0, 20, -t * t * 80); rk.g.rotation.set(-.6, 0, 0); flailPose(rk.c, T); rk.c.legL.rotation.x = rk.c.legR.rotation.x = 0; rk.fizz(T, 1, 16); moonFace(sh.moon, T, { open: .5, pupil: .6 });
    look(sh.camera, 5, 27, 12, 0, 21, -10, .6, T); sh.focus(0, 20, 0);
    return { popups: P(T, 45.8, 'BOOM!', '#ff2d55', .13, true), punch: 45.8, flash: t < .12 ? .7 : 0, speed: 1 };
  } };
});
// 29 Oscar crashes right into the moon party – rocket skids across the moon surface into the party, dust
S(46.5, 48.5, () => {
  const { sh, scene } = moonSurface({}); const pt = partySet(scene); const rk = rocketRig(scene, 'shock'); rk.pls[1].visible = false; const ds = dustSystem(scene, 24, 0xe8e4da); const sg = sign('MOON PARTY', 9, 2, '#ff2d55', '#ffffff'); sg.position.set(0, 6.6, -11.3); scene.add(sg);
  return { ...sh, update(T) {
    const t = T - 46.5; const u = clamp(t / .5); rk.g.position.set(lerp(-40, -6, u), lerp(30, 2.6, easeIn(u)), lerp(-20, 6, u)); if (t > .5) { const k = easeOut(clamp((t - .5) / .8)); rk.g.position.set(lerp(-6, 0, k), 2.6, lerp(6, 8, k)); } rk.g.rotation.set(0, 0, t < .5 ? -1.1 : lerp(-.4, 0, clamp(t - .5))); flailPose(rk.c, T); rk.c.legL.rotation.x = rk.c.legR.rotation.x = 0; rk.fizz(T, t < .5 ? 1 : 0, 8); ds(t - .5, rk.g.position.x, rk.g.position.z);
    pt.ppl.forEach((c, i) => { if (t < .5) dancePose(c, T, i); else { flailPose(c, T); c.setFace('shock'); } }); discoLights(pt.dj, T, t < .5 ? 1 : 0);
    look(sh.camera, lerp(8, 10, seg(T, 46.5, 48.5)), 9, 26, 0, 4, 0, shake(T, 47.0, .6, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, 46.83, 'CRASH!', '#ff2d55', .13, true, .95).concat(P(T, 47.83, 'MOON PARTY!', '#ffd23a', .13, true)), punch: T > 47.8 ? 47.83 : 47.0 };
  } };
});
// 30 The music stops. Everyone stares at him. – freeze: guests, mailman, grandma and dogs all turn and stare
S(48.5, 50.9, () => {
  const { sh, scene } = moonSurface({}); const pt = partySet(scene); const rk = rocketRig(scene, 'shock'); rk.pls[1].visible = false; rk.g.position.set(0, 2.6, 8);
  return { ...sh, update(T) {
    discoLights(pt.dj, T, 0); pt.ppl.forEach((c, i) => { idlePose(c, 0); c.setFace('neutral'); c.g.rotation.y = Math.atan2(0 - c.g.position.x, 8 - c.g.position.z); }); pt.mm.setFace('neutral'); pt.gm.setFace('neutral'); sitPose(pt.gm); pt.dg.forEach(d => { d.rotation.y = -Math.atan2(8 - d.position.z, 0 - d.position.x); });
    idlePose(rk.c, T); rk.c.setFace('shock');
    const u = ease(seg(T, 48.5, 50.9)); if (T < 49.53) look(sh.camera, 13, 7, 16, -1, 3.5, -3, 0, T); else look(sh.camera, lerp(-3, -1, u), 8, 20, 0, 3.6, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 48.67, 'THE MUSIC STOPS...', '#ffffff', .13, true, .86).concat(P(T, 49.53, 'EVERYONE STARES...', '#c9b6ff', .13, true)), punch: T > 49.5 ? 49.53 : 48.67, vignette: .45 };
  } };
});
// 31 Did he just ruin the party? – close on Oscar, sheepish, sweat drop, slow push-in
S(50.9, 52.8, () => {
  const { sh, scene } = moonSurface({}); partySet(scene); const rk = rocketRig(scene, 'tired'); rk.pls[1].visible = false; rk.g.position.set(0, 2.6, 8);
  return { ...sh, update(T) {
    idlePose(rk.c, T, .2); rk.c.armR.rotation.z = 2.8; rk.c.armR.rotation.x = -.3;
    const u = ease(seg(T, 50.9, 52.8)); look(sh.camera, lerp(1.5, .6, u), 4.8, 8 + lerp(10, 7.5, u), 0, 4.4, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 51.0, 'DID HE RUIN IT?', '#ff2d55', .13, true), punch: 51.0, vignette: .6 };
  } };
});
// 32 Then the moon smiles… – the moon's giant face from below, a slow big smile spreading
S(52.8, 54.45, () => {
  const sh = nightShell({ space: true, R: 70, mx: 0, my: 0, mz: -260, hat: true });
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: lerp(0, 1.3, ease(seg(T, 53.2, 54.2))), lid: 0, lookY: -.6 });
    const u = ease(seg(T, 52.8, 54.45)); look(sh.camera, 0, lerp(-40, -25, u), lerp(70, 40, u), 0, 0, -260, 0, T); sh.focus(0, 0, -260);
    return { popups: P(T, 53.07, 'THE MOON SMILES...', '#fff6c8', .13, true), punch: 53.07, vignette: .4 };
  } };
});
// 33 …and a giant banner opens: Happy Birthday Oscar! – banner unrolls above the party, confetti cannons
S(54.45, 57.3, () => {
  const { sh, scene } = moonSurface({}); const pt = partySet(scene); const bn = banner(scene, 22); bn.g.position.set(0, 0, -13.5); const rk = rocketRig(scene, 'shock'); rk.pls[1].visible = false; rk.g.position.set(0, 2.6, 8); const cf = confettiSystem(scene, 70, V(0, 12, -4));
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 55.2, 55.9)); bn.set(k); discoLights(pt.dj, T, T > 56 ? 1 : 0); pt.ppl.forEach((c, i) => { if (T > 56) { cheerPose(c, T + i * .3); c.setFace('grin'); } else { idlePose(c, T); c.setFace('happy'); } c.g.rotation.y = Math.atan2(0 - c.g.position.x, 8 - c.g.position.z); }); cf(T > 56 ? (T - 56) : -1); idlePose(rk.c, T); rk.c.setFace(T > 56.3 ? 'love' : 'shock');
    const u = ease(seg(T, 54.45, 57.3)); look(sh.camera, lerp(2, 0, u), lerp(7, 9, u), lerp(24, 30, u), 0, lerp(6, 8, u), -6, shake(T, 56.0, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 56.0, 'HAPPY BIRTHDAY OSCAR!', '#ffd23a', .25, true), punch: 56.0 };
  } };
});
// 34 The party was for him all along! – everyone rushes in to hug Oscar, cake with candles
S(57.3, 59.05, () => {
  const { sh, scene } = moonSurface({}); const pt = partySet(scene); const rk = rocketRig(scene, 'love'); rk.pls[1].visible = false; rk.g.position.set(0, 2.6, 8); const cf = confettiSystem(scene, 50, V(0, 14, 2));
  return { ...sh, update(T) {
    discoLights(pt.dj, T, 1); pt.ppl.forEach((c, i) => { cheerPose(c, T + i * .3); c.setFace('grin'); c.g.rotation.y = Math.atan2(0 - c.g.position.x, 8 - c.g.position.z); }); pt.dg.forEach((d, i) => bark(d, T + i, 1)); cheerPose(rk.c, T); cf((T - 57.3) % 2.2);
    const u = ease(seg(T, 57.3, 59.05)); look(sh.camera, lerp(-8, -4, u), 7, lerp(22, 20, u), 0, 4, 3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 57.5, 'FOR HIM ALL ALONG!', '#ff8fab', .13, true), punch: 57.5 };
  } };
});
// 35 The moon was just waiting for the birthday boy! – the moon in a party hat winks
S(59.05, 61.1, () => {
  const sh = nightShell({ space: true, R: 60, mx: 0, my: 0, mz: -240, hat: true }); const { scene } = sh; const sp = confettiSystem(scene, 60, V(0, 40, -200));
  return { ...sh, update(T) {
    moonFace(sh.moon, T, { smile: 1.3, wink: T > 60.3 && T < 60.8, lid: 0 }); sh.moon.hat.rotation.z = -.3 + Math.sin(T * 5) * .12; sh.moon.g.rotation.z = Math.sin(T * 3) * .05; sp(((T - 59.05) % 2.2));
    const u = ease(seg(T, 59.05, 61.1)); look(sh.camera, lerp(-30, 15, u), 30, lerp(70, 50, u), 0, 22, -240, 0, T); sh.focus(0, 0, -240);
    return { popups: P(T, 60.37, 'THE BIRTHDAY BOY!', '#ffd23a', .13, true), punch: 60.37 };
  } };
});
// 36 Would you fly to the moon for your party? – Oscar blows out the candles in front of the cake
S(61.1, 62.75, () => {
  const { sh, scene } = moonSurface({ ex: 60, ey: 60 }); const pt = partySet(scene); const c = oscar('grin'); partyHat(c.head, 0xffd23a); c.g.position.set(-3.4, 0, 3.6); c.g.rotation.y = .5; scene.add(c.g);
  return { ...sh, update(T) {
    discoLights(pt.dj, T, 1); pt.ppl.forEach((p, i) => dancePose(p, T, i)); idlePose(c, T); c.head.rotation.y = .6; pt.ck.userData.fl.forEach(f => f.visible = T < 62.1);
    const u = ease(seg(T, 61.1, 62.75)); look(sh.camera, lerp(1, 3, u), 6.5, 14, -1.6, 4.4, 3, 0, T); sh.focus(0, 0, 3);
    return { popups: P(T, 61.13, 'WOULD YOU FLY TO THE MOON?', '#4fc3ff', .13, true), punch: 61.13 };
  } };
});
// 37 Follow for part two! – wide: party on the moon, Earth in the sky, confetti, end card
S(62.75, 66.7, () => {
  const { sh, scene } = moonSurface({ ex: -40, ey: 70 }); const pt = partySet(scene); const bn = banner(scene, 22); bn.g.position.set(0, 0, -13.5); const c = oscar('grin'); partyHat(c.head, 0xffd23a); c.g.position.set(4, 0, 7); scene.add(c.g); const cf = confettiSystem(scene, 70, V(0, 14, 0));
  return { ...sh, update(T) {
    discoLights(pt.dj, T, 1); pt.ppl.forEach((p, i) => dancePose(p, T, i)); cheerPose(c, T); sitPose(pt.gm); pt.gm.armL.rotation.z = -2.5; pt.ch.rotation.x = Math.sin(T * 4) * .1; pt.dg.forEach((d, i) => bark(d, T + i, 1)); cf((T - 62.75) % 2.4);
    const u = seg(T, 62.75, 66.7); look(sh.camera, lerp(-4, 6, u), 10, lerp(28, 32, u), 0, 6, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 62.8, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.1), endcard: T - 63.8, punch: 62.8 };
  } };
});
