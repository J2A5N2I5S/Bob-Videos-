// RC53 – In a town where the sun and the moon swap places every Friday (night-owl baker Nora must bring 100 donuts to the midnight beach party; the moon never shows up, the overworked sun falls asleep and sinks toward the ocean – scooter race down the hill, through the market, under a bus, onto the pier, ramp jump; she throws the biggest donut, the sun eats it, sugar rush, back into the sky – twist: the moon ordered the donuts and is on vacation on the beach in sunglasses). Timed to rc53/words.json (voice atempo 1.08)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, dustSystem } from '../kit.js';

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

// ---------- story curves ----------
function skyK(T) { if (T < 5.62) return .55; if (T < 22.3) return .08; if (T < 27.74) return lerp(.08, .38, seg(T, 22.3, 27.74)); if (T < 37.56) return .42; if (T < 44.37) return lerp(.45, .62, seg(T, 37.56, 44.37)); if (T < 52.6) return .62; if (T < 54.2) return lerp(.62, .02, ease(seg(T, 52.6, 54.2))); return .02; }
function sunY(T) { if (T < 5.62) return 44; if (T < 22.3) return 78; if (T < 27.74) return lerp(78, 54, seg(T, 22.3, 27.74)); if (T < 37.56) return 53; if (T < 44.37) return lerp(51, 45, seg(T, 37.56, 44.37)); if (T < 52.6) return 45; if (T < 54.2) return lerp(45, 130, easeIn(seg(T, 52.6, 54.2))); return 130; }
function lidK(T) { if (T < 5.62) return .75; if (T < 22.3) return 0; if (T < 24.82) return .3; if (T < 27.74) return lerp(.35, .9, seg(T, 24.82, 26.4)); if (T < 51.1) return .82 + Math.sin(T * 1.3) * .06; return 0; }

// ---------- characters ----------
function nora(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0xff8fab, sleeve: 0xff8fab, pants: 0x6d4c41, hair: 'long', hairColor: 0x1d130c, face: f, shoes: 0xffffff }); box(c.hips, 1.9, 1.5, .1, 0xffffff, 0, .9, .53, .04); const d = new THREE.Mesh(new THREE.TorusGeometry(.28, .12, 8, 16), M(0xffd23a)); d.position.set(0, 1.2, .62); c.hips.add(d); box(c.head, 1.3, 1.0, 1.3, 0xffffff, 0, 2.05, 0, .3); box(c.head, 1.7, .55, 1.7, 0xffffff, 0, 2.6, 0, .25); return c; }
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % COLS.length], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function grandma(f = 'happy') { return makeChar({ skin: SKINS.pale, shirt: 0x2fa3a8, sleeve: 0x2fa3a8, dress: 0x2fa3a8, pants: 0x2fa3a8, hair: 'bun', hairColor: 0xdedede, face: f }); }
function shades(c, col = 0x111111) { box(c.head, .5, .34, .1, col, -.3, .82, .7, .05); box(c.head, .5, .34, .1, col, .3, .82, .7, .05); box(c.head, .2, .08, .08, col, 0, .88, .7, .02); }
function sitPose(c, T, k = .3) { resetPose(c); c.hips.position.y = 2.3; c.legL.rotation.x = c.legR.rotation.x = -HALF; c.head.rotation.y = Math.sin(T * .8) * .1 * k; }
function ridePose(c, T, lean = 0) { sitPose(c, T, .1); c.armL.rotation.x = c.armR.rotation.x = -1.35; c.armL.rotation.z = .25; c.armR.rotation.z = -.25; c.hips.rotation.x = lean; c.head.rotation.x = -lean * .6; }
function flailPose(c, T) { resetPose(c); c.armL.rotation.z = -2.3 - Math.sin(T * 20) * .5; c.armR.rotation.z = 2.3 + Math.sin(T * 20) * .5; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55; c.armR.rotation.z = -.1 + Math.sin(T * 8) * .05; }
function dancePose(c, T, ph = 0) { resetPose(c); const s = Math.sin(T * 10 + ph); c.armL.rotation.z = -2.2 + s * .6; c.armR.rotation.z = .6 + s * .5; c.hips.rotation.y = s * .5; c.hips.position.y = 2 + Math.abs(s) * .4; c.legL.rotation.x = s * .5; }
function throwPose(c, k) { resetPose(c); c.armR.rotation.z = lerp(2.8, .4, k); c.armR.rotation.x = lerp(.3, -1.4, k); c.armL.rotation.z = -1.2; }
function lieBack(c) { resetPose(c); c.g.rotation.order = 'YXZ'; c.g.rotation.x = -HALF; c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; }

// ---------- sky: sun + moon with faces ----------
function faceParts(parent, R, col, lidCol) {
  const f = new THREE.Group(); parent.add(f); const z = R * .955;
  const mk = (w, h, c, x, y, zz = z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, R * .04), B(c)); m.position.set(x, y, zz); f.add(m); return m; };
  const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * R * .3, R * .16, 0); f.add(e); const w = new THREE.Mesh(new THREE.BoxGeometry(R * .22, R * .26, R * .04), B(0xffffff)); w.position.z = z; e.add(w); const p = new THREE.Mesh(new THREE.BoxGeometry(R * .11, R * .14, R * .05), B(0x1a1020)); p.position.set(0, -R * .02, z + R * .01); e.add(p); const lid = new THREE.Mesh(new THREE.BoxGeometry(R * .26, R * .29, R * .05), B(lidCol)); lid.position.z = z + R * .02; e.add(lid); const bag = new THREE.Mesh(new THREE.BoxGeometry(R * .22, R * .04, R * .05), B(0x9a4a20)); bag.position.set(0, -R * .17, z); bag.visible = false; e.add(bag); return { e, p, lid, bag }; });
  const mouth = mk(R * .36, R * .06, 0x5a1010, 0, -R * .28); const tongue = mk(R * .2, R * .05, 0xff5f7a, 0, -R * .3, z + R * .005); tongue.visible = false;
  [-1, 1].forEach(s => { const ch = mk(R * .14, R * .08, col, s * R * .52, -R * .14, R * .82); });
  const glasses = new THREE.Group(); f.add(glasses); [-1, 1].forEach(s => { const g = new THREE.Mesh(new THREE.BoxGeometry(R * .32, R * .24, R * .05), B(0x111111)); g.position.set(s * R * .3, R * .17, z + R * .04); glasses.add(g); }); const br = new THREE.Mesh(new THREE.BoxGeometry(R * .3, R * .05, R * .05), B(0x111111)); br.position.set(0, R * .22, z + R * .04); glasses.add(br); glasses.visible = false;
  const set = (o = {}) => { const l = clamp(o.lid ?? 0); eyes.forEach(({ lid, p, bag }) => { lid.scale.y = Math.max(.001, l); lid.position.y = R * .145 * (1 - l); p.scale.setScalar(o.pupil ?? 1); p.position.x = (o.lookX ?? 0) * R * .05; bag.visible = !!o.bags; }); const op = o.open ?? 0; mouth.scale.y = 1 + op * 5; mouth.position.y = -R * (.28 + op * .12); mouth.scale.x = 1 - op * .2 + (o.smile ?? 0) * .3; tongue.visible = op > .3; tongue.position.y = mouth.position.y - R * .06 * op; glasses.visible = !!o.glasses; };
  set(); return { f, set };
}
function sunObj(parent, R = 46) {
  const g = new THREE.Group(); parent.add(g); const body = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 20), B(0xffc030)); g.add(body);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.32, 32, 20), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .25, fog: false, depthWrite: false })); g.add(halo);
  const rays = new THREE.Group(); g.add(rays); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const r = new THREE.Mesh(new THREE.BoxGeometry(R * .16, R * .4, R * .1), B(0xffd23a)); r.position.set(Math.cos(a) * R * 1.2, Math.sin(a) * R * 1.2, 0); r.rotation.z = a - HALF; rays.add(r); }
  const face = faceParts(g, R, 0xff8a50, 0xff9a20);
  const steam = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(R * .14, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6, fog: false, depthWrite: false })); m.visible = false; parent.add(m); steam.push(m); }
  return { g, body, halo, rays, face, R, steamAt(T, on, wy = 0) { steam.forEach((m, i) => { m.visible = on > 0; if (!m.visible) return; const a = ((T * .5 + i / steam.length) % 1); m.position.set(g.position.x + (((i * 37) % 23) / 23 - .5) * R * 2, wy + a * R * 1.1, g.position.z + R * .7); m.scale.setScalar((.6 + a * 1.4) * on); m.material.opacity = .6 * (1 - a) * on; }); } };
}
function moonObj(parent, R = 3, arms = false) {
  const g = new THREE.Group(); parent.add(g); const body = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 20), M(0xdfe3ec, { emissive: 0x9aa2b8, emissiveIntensity: .45, roughness: .9 })); body.castShadow = true; g.add(body);
  const r = rng(8); for (let i = 0; i < 9; i++) { const a = (r() - .5) * 2.6, b = (r() - .5) * 2.2; const cr = new THREE.Mesh(new THREE.CylinderGeometry(R * (.08 + r() * .08), R * (.1 + r() * .08), R * .06, 14), M(0xb0b6c4, { emissive: 0x6a7088, emissiveIntensity: .3 })); const n = V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); if (Math.abs(n.x) < .35 && n.y > -.5 && n.y < .45 && n.z > .6) continue; cr.position.copy(n.clone().multiplyScalar(R * .99)); cr.quaternion.setFromUnitVectors(V(0, 1, 0), n); g.add(cr); }
  const face = faceParts(g, R, 0xff9ab0, 0xc8ccd8);
  let armL = null, armR = null; if (arms) { armL = new THREE.Group(); armL.position.set(-R * .9, -R * .1, 0); g.add(armL); box(armL, R * .5, R * .16, R * .16, 0xc8ccd8, -R * .25, 0, 0, .05); armR = new THREE.Group(); armR.position.set(R * .9, -R * .1, 0); g.add(armR); box(armR, R * .5, R * .16, R * .16, 0xc8ccd8, R * .25, 0, 0, .05); }
  return { g, body, face, R, armL, armR };
}
function skyShell(o = {}) {
  const sh = makeShell({ sky: 0xffb070, fog: o.fog ?? [160, 560], shadowSize: o.ss ?? 50, sun: 2.4, hemi: 1.3 }); const { scene } = sh; sh.camera.far = 900; sh.camera.updateProjectionMatrix();
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const cg = cv.getContext('2d'); const bg = new THREE.CanvasTexture(cv); bg.colorSpace = THREE.SRGBColorSpace; scene.background = bg;
  const sun = sunObj(scene, o.R ?? 46);
  const paint = (top, mid, bot) => { const gr = cg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, hex(top)); gr.addColorStop(.6, hex(mid)); gr.addColorStop(1, hex(bot)); cg.fillStyle = gr; cg.fillRect(0, 0, 4, 256); bg.needsUpdate = true; };
  const set = (k, sx = 0, sy = null, sz = -470) => {
    paint(C(C(0x5fb4f0, 0xff9a5a, k * 2.2), 0x2a1d5a, (k - .45) * 2.2), C(C(0xa9dcfa, 0xffc070, k * 2.2), 0xd2456a, (k - .45) * 2.2), C(C(0xe6f6ff, 0xffe08a, k * 2.2), 0xff5a2a, (k - .45) * 2));
    if (scene.fog) scene.fog.color.copy(C(C(0xcfeaff, 0xffd090, k * 2.2), 0xff6a3a, (k - .45) * 2));
    sun.g.position.set(sx, sy ?? lerp(80, -12, k), sz); sun.body.material.color.copy(C(0xffd23a, 0xff7a20, (k - .3) * 2)); sun.halo.material.color.copy(sun.body.material.color);
    sh.sun.color.copy(C(0xfff4e0, 0xff9a5a, k * 1.4)); sh.sun.intensity = 2.5 * (1 - .45 * k); sh.hemi.intensity = 1.3 * (1 - .4 * k); sh.hemi.color.copy(C(0xeaf4ff, 0xffb0a0, k * 1.4));
  };
  set(o.k ?? .1); return { ...sh, set, paint, sunO: sun };
}
function std(sh, T, o = {}) { sh.set(o.k ?? skyK(T), o.sx ?? 0, o.sy ?? sunY(T), o.sz ?? -470); sh.sunO.face.set({ lid: o.lid ?? lidK(T), bags: T > 22.3 && T < 51.1, open: o.open ?? 0, pupil: o.pupil ?? 1, smile: o.smile ?? 0 }); sh.sunO.rays.rotation.z = T * .2; sh.sunO.steamAt(T, o.steam ?? (T > 38.9 && T < 52.6 ? 1 : 0)); }

// ---------- props ----------
function ocean(scene, z0 = -30, col = 0x1f78b4) {
  const w = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2000), M(col, { roughness: .25, metalness: .15 })); w.rotation.x = -HALF; w.position.set(0, .05, z0 - 1000); w.receiveShadow = true; scene.add(w);
  const r = rng(11); const foam = []; for (let i = 0; i < 60; i++) { const f = box(scene, 3 + r() * 6, .08, .5, M(0xffffff, { transparent: true, opacity: .7 }), (r() - .5) * 300, .12, z0 - r() * 400, .03); f.castShadow = false; foam.push({ f, x: f.position.x, z: f.position.z }); }
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(26, 900), new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: .35, fog: false, depthWrite: false })); glint.rotation.x = -HALF; glint.position.set(0, .1, z0 - 450); scene.add(glint);
  return { w, foam, glint, move(T, sp = 0, dir = 1) { foam.forEach((o, i) => { o.f.position.z = o.z + ((T * sp * dir + i * 7) % 60); o.f.material.opacity = .4 + .3 * Math.sin(T * 2 + i); }); } };
}
function palm(parent, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); for (let i = 0; i < 6; i++) { const b = box(g, .9 - i * .05, 1.6, .9 - i * .05, 0x8a5a35, i * .18, .8 + i * 1.55, 0, .2); b.rotation.z = -.05; } for (let i = 0; i < 6; i++) { const l = box(g, 5, .2, 1.3, 0x3fae6a, 0, 0, 0, .1); const a = i / 6 * Math.PI * 2; l.position.set(1.1 + Math.cos(a) * 2.2, 9.6, Math.sin(a) * 2.2); l.rotation.y = -a; l.rotation.z = -.35; } return g; }
function pier(parent, x = 0, z0 = 10, len = 170) { const g = new THREE.Group(); g.position.set(x, 0, 0); parent.add(g); box(g, 10, .7, len, 0x9a6b40, 0, 4, z0 - len / 2, .05); for (let i = 0; i < len / 8; i++) { [-4.6, 4.6].forEach(s => { box(g, .7, 4, .7, 0x6d4c41, s, 2, z0 - i * 8, .05); box(g, .3, 1.6, .3, 0xffffff, s, 5.1, z0 - i * 8, .03); }); if (i % 2 === 0) { box(g, .3, 6, .3, 0x333333, 4.6, 7, z0 - i * 8 - 4, .03); const b = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), M(0xfff3c4, { emissive: 0xffd080, emissiveIntensity: 1.2 })); b.position.set(4.6, 10.2, z0 - i * 8 - 4); g.add(b); } } [-4.6, 4.6].forEach(s => box(g, .25, .25, len, 0xffffff, s, 5.9, z0 - len / 2, .03)); return g; }
function ramp(parent, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 4.35, z); g.rotation.y = ry; parent.add(g); const r = box(g, 5, .4, 7, 0xe8322c, 0, 1.3, 0, .05); r.rotation.x = .38; box(g, 5, 2.6, .4, 0xffffff, 0, 1.3, -3.2, .05); const s = sign('JUMP!', 4, 1.2, '#ffd23a', '#e8322c'); s.position.set(0, 1.2, 3.6); g.add(s); return g; }
function donut(parent, col = 0xff8fab, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const d = new THREE.Mesh(new THREE.TorusGeometry(.7, .32, 12, 24), M(0xd99a50)); d.rotation.x = HALF; d.castShadow = true; g.add(d); const ic = new THREE.Mesh(new THREE.TorusGeometry(.7, .26, 8, 24), M(col)); ic.rotation.x = HALF; ic.position.y = .12; g.add(ic); const r = rng(Math.floor(col % 97)); for (let i = 0; i < 10; i++) { const a = r() * 7; box(g, .18, .06, .06, [0xffffff, 0x4fc3ff, 0xffd23a, 0x3dd16b][i % 4], Math.cos(a) * .7, .42, Math.sin(a) * .7, .01).rotation.y = r() * 3; } return g; }
function dbox(parent, i = 0) { const g = new THREE.Group(); parent.add(g); box(g, 1.7, .62, 1.7, i % 2 ? 0xffffff : 0xff8fab, 0, 0, 0, .06); box(g, 1.72, .14, .3, i % 2 ? 0xff8fab : 0xffffff, 0, .05, 0, .02); return g; }
function scooter(parent, n = 5) {
  const g = new THREE.Group(); parent.add(g); const wm = M(0x1a1a1a);
  [-1.6, 1.7].forEach(x => { const w = new THREE.Mesh(new THREE.TorusGeometry(.65, .25, 8, 20), wm); w.position.set(x, .8, 0); g.add(w); box(g, .3, .3, .5, 0xcccccc, x, .8, 0, .05); });
  box(g, 3.6, .4, 1.2, 0xff5fa2, 0, 1.1, 0, .12); box(g, 2.0, 1.1, 1.4, 0xff5fa2, -.7, 1.7, 0, .3); box(g, 1.6, .35, 1.2, 0x5a3825, -.6, 2.35, 0, .1);
  const col = box(g, .45, 2.8, .7, 0xff5fa2, 1.5, 2.3, 0, .1); col.rotation.z = -.25; box(g, .3, .3, 2.2, 0x333333, 1.85, 3.6, 0, .05); box(g, .4, .4, .7, 0xfff3b0, 1.9, 2.8, 0, .1);
  const stack = new THREE.Group(); stack.position.set(-2.1, 2.2, 0); g.add(stack); const boxes = []; for (let i = 0; i < n; i++) { const b = dbox(stack, i); b.position.y = i * .64; boxes.push(b); }
  const top = donut(stack, 0xff8fab, .9); top.position.y = n * .64 + .1;
  return { g, stack, boxes, seat(c) { c.g.position.set(-.55, 0, 0); c.g.rotation.y = HALF; g.add(c.g); } };
}
function owl(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); box(g, 1.6, 2.0, 1.4, 0x8a5a35, 0, 1.0, 0, .4); box(g, 1.1, 1.3, .2, 0xe8c9a0, 0, .9, .68, .1); const h = new THREE.Group(); h.position.y = 2.6; g.add(h); box(h, 1.8, 1.4, 1.5, 0x8a5a35, 0, 0, 0, .4); [-1, 1].forEach(sx => { const t = box(h, .35, .6, .35, 0x6d4c41, sx * .65, .85, 0, .05); t.rotation.z = -sx * .3; box(h, .62, .62, .1, 0xffffff, sx * .4, .1, .76, .1); box(h, .62, .4, .12, 0x111111, sx * .4, .12, .82, .06); }); box(h, .3, .1, .12, 0x111111, 0, .2, .82, .02); const bk = box(h, .3, .4, .3, 0xff9f1a, 0, -.35, .8, .05); [-1, 1].forEach(sx => box(g, .3, .2, .5, 0xff9f1a, sx * .4, .05, .3, .03)); g.userData.head = h; return g; }
function rooster(parent, s = 2) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); box(g, 1.1, .95, .8, 0xffffff, 0, 1.0, 0, .25); const h = new THREE.Group(); h.position.set(.55, 1.55, 0); g.add(h); box(h, .55, .6, .55, 0xffffff, 0, 0, 0, .15); [-.12, .08, .26].forEach((x, i) => box(h, .16, .32 + (i === 1 ? .12 : 0), .12, 0xe8322c, x, .4, 0, .04)); const bu = box(h, .3, .1, .22, 0xff9f1a, .38, .02, 0, .03); const bl = box(h, .3, .1, .22, 0xff9f1a, .38, -.1, 0, .03); box(h, .12, .3, .12, 0xe8322c, .25, -.35, 0, .03); box(h, .08, .1, .1, 0x111111, .2, .1, .29, .02); box(h, .08, .1, .1, 0x111111, .2, .1, -.29, .02); [0x2f7bd8, 0x3fae6a, 0x111111].forEach((c, i) => { const t = box(g, .2, 1.0, .5, c, -.6, 1.6 + i * .05, 0, .05); t.rotation.z = .5 + i * .35; }); [-.15, .15].forEach(z => box(g, .1, .55, .1, 0xff9f1a, 0, .3, z, .02)); g.userData = { h, bu, bl }; return g; }
function crow(r, T, on) { const k = on ? (Math.sin(T * 12) > 0 ? 1 : .6) : 0; r.userData.h.rotation.z = .55 * (on ? 1 : 0); r.userData.bu.rotation.z = .5 * k; r.userData.bl.rotation.z = -.4 * k; }
function digital(text, w = 8, h = 2.6, col = '#ff3b3b') { const t = canvasTex(256, Math.round(256 * h / w), (g, W, H) => { g.fillStyle = '#111'; g.fillRect(0, 0, W, H); g.fillStyle = col; g.font = `700 ${Math.round(H * .62)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 2); }); const grp = new THREE.Group(); box(grp, w + .4, h + .4, .5, 0x333333, 0, 0, -.2, .1); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); p.position.z = .07; grp.add(p); return grp; }
function lounger(parent, x, z, ry = 0, col = 0x2fa3a8) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); box(g, 2.6, .3, 5, col, 0, 1.2, .6, .05); const bk = box(g, 2.6, .3, 3, col, 0, 2.2, -2.4, .05); bk.rotation.x = -.7; [[-1.1, 2.8], [1.1, 2.8], [-1.1, -1.4], [1.1, -1.4]].forEach(([a, b]) => box(g, .2, 1.1, .2, 0xffffff, a, .55, b, .03)); return g; }
function umbrella(parent, x, z, col = 0xe8322c) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, .25, 8, .25, 0xffffff, 0, 4, 0, .05); const c = new THREE.Mesh(new THREE.ConeGeometry(4.5, 1.8, 8), M(col)); c.position.y = 8.6; c.castShadow = true; g.add(c); return g; }
function drink(parent) { const g = new THREE.Group(); parent.add(g); const gl = new THREE.Mesh(new THREE.CylinderGeometry(.35, .25, .9, 12), M(0xffa040, { transparent: true, opacity: .85 })); g.add(gl); const u = new THREE.Mesh(new THREE.ConeGeometry(.5, .25, 8), M(0xff5fa2)); u.position.set(.2, .8, 0); g.add(u); box(g, .04, .7, .04, 0xffffff, .2, .5, 0, .01); return g; }
function bunting(scene, x0, x1, y, z) { const n = Math.floor((x1 - x0) / 1.6); for (let i = 0; i < n; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.1, 3), M(COLS[i % 8])); f.rotation.x = Math.PI; f.position.set(x0 + i * 1.6, y - Math.sin(i / n * Math.PI) * 1.2, z); scene.add(f); } box(scene, x1 - x0, .06, .06, 0xffffff, (x0 + x1) / 2, y + .5 - .6, z, .01); }
function bubbles(scene, n, cx, cz, spread = 30, s = 1) { const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.6 * s, 10, 8), M(0xbfe8ff, { transparent: true, opacity: .8, roughness: .1 })); scene.add(m); ps.push({ m, x: cx + (r() - .5) * spread, z: cz + (r() - .5) * spread * 2, d: r() }); } return (T, k = 1) => ps.forEach(({ m, x, z, d }) => { const u = (T * 1.4 + d) % 1; m.visible = k > 0; m.position.set(x, .1 + u * 1.2 * s, z); m.scale.setScalar((.4 + u) * k); }); }
function sparkles(scene, n = 30, col = 0xfff36b) { const r = rng(n + 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.35, 0), new THREE.MeshBasicMaterial({ color: [col, 0xffffff, 0xff8fab, 0x4fc3ff][i % 4], fog: false })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 2, (r() - .5) * 2, (r() - .5) * 2).normalize(), d: r() }); } return (T, o, rad = 10, on = 1) => ps.forEach(({ m, v, d }) => { m.visible = on > 0; const u = (T * .9 + d) % 1; m.position.copy(o).addScaledVector(v, rad * (.4 + u)); m.scale.setScalar((1 - u) * 2 * on); m.rotation.y = T * 6; }); }
function bus(parent) { const g = new THREE.Group(); parent.add(g); box(g, 16, 6, 5.2, 0xf2c230, 0, 6.6, 0, .4); box(g, 15.6, 1.8, 5.3, 0x9fd2ff, 0, 7.6, 0, .1); for (let i = 0; i < 5; i++) box(g, .3, 1.9, 5.35, 0xf2c230, -6 + i * 3, 7.6, 0, .02); box(g, 16.2, .4, 5.4, 0x2b2b2b, 0, 3.7, 0, .05); const s = sign('NIGHT BUS', 6, 1.2, '#111111', '#ffb020'); s.position.set(0, 9.0, 2.65); g.add(s); [-5, 5].forEach(x => [-2.3, 2.3].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, .7, 16), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(x, 1.7, z); w.castShadow = true; g.add(w); box(g, .6, 2.2, .5, 0x666666, x, 3.0, z, .05); })); return g; }
function awningTex(a, b) { return canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, h); } }); }
function stall(parent, x, z, ry = 0, i = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, 6, 2.4, 2.6, 0x8a5a35, 0, 1.2, 0, .1); [-2.8, 2.8].forEach(a => box(g, .25, 6, .25, 0x6d4c41, a, 3, -1.1, .05));
  const aw = new THREE.Mesh(new THREE.BoxGeometry(6.6, .2, 3.4), [M(0xeeeeee), M(0xeeeeee), new THREE.MeshStandardMaterial({ map: awningTex(['#e94b3c', '#2f7bd8', '#3dd16b', '#ffd23a'][i % 4], '#ffffff') }), M(0xeeeeee), M(0xeeeeee), M(0xeeeeee)]); aw.position.set(0, 6, -.2); aw.rotation.x = .25; aw.castShadow = true; g.add(aw);
  const fcols = [0xff7f1a, 0xe94b3c, 0xffd23a, 0x3dd16b, 0x8e44ad]; const fr = [];
  for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), M(fcols[(k + i) % 5])); m.position.set(-2.5 + (k % 7) * .8, 2.75, -.5 + Math.floor(k / 7) * .8); m.castShadow = true; g.add(m); fr.push(m); }
  g.userData.fruit = fr; return g;
}
function fish(parent, col = 0xff8a30) { const g = new THREE.Group(); parent.add(g); box(g, 1.6, .9, .5, col, 0, 0, 0, .2); const t = box(g, .6, .8, .2, col, -1.0, 0, 0, .05); box(g, .15, .15, .52, 0x111111, .5, .15, 0, .02); return g; }

// ---------- sets ----------
function beach(o = {}) {
  const sh = skyShell(o); const { scene } = sh; ground(scene, 0xf2d49b, 3000); patch(scene, 0, -26, 3000, 8, 0xe2bd7d, .03);
  const oc = ocean(scene, o.town === false ? 400 : -30);
  if (o.town !== false) { const r = rng(o.seed ?? 3); for (let i = 0; i < 14; i++) building(scene, -150 + i * 22, 70 + r() * 10, 16, 12 + r() * 22, 14, COLS[i % COLS.length]); for (let i = 0; i < 12; i++) palm(scene, -130 + i * 24, 45 + (i % 2) * 6, 1 + r() * .3); }
  return { sh, scene, oc };
}
function party(scene, z = 0, n = 6, seed = 1) {
  bunting(scene, -16, 16, 9, z - 6); [-16, 16].forEach(x => box(scene, .3, 9, .3, 0xffffff, x, 4.5, z - 6, .05));
  const dj = new THREE.Group(); dj.position.set(0, 0, z - 9); scene.add(dj); box(dj, 7, 2.4, 2.4, 0x2b2b2b, 0, 1.2, 0, .1); [-4.5, 4.5].forEach(x => { box(dj, 2, 4, 2, 0x111111, x, 2, 0, .1); const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .2, 16), M(0x555555)); c.rotation.x = HALF; c.position.set(x, 2.6, 1.05); dj.add(c); });
  const sg = sign('MIDNIGHT BEACH PARTY', 13, 2, '#ff2d55', '#ffffff'); sg.position.set(0, 7.4, z - 9.2); scene.add(sg); [-6, 6].forEach(x => box(scene, .3, 7, .3, 0xffffff, x, 3.5, z - 9.4, .05));
  const ppl = []; for (let i = 0; i < n; i++) { const c = townie('grin', i + seed); c.g.position.set(-11 + i * (22 / Math.max(1, n - 1)), 0, z - 2 + (i % 2) * 2.5); c.g.rotation.y = (i % 2 ? -.3 : .3); scene.add(c.g); ppl.push(c); }
  umbrella(scene, -20, z - 4, 0xff5fa2); umbrella(scene, 22, z - 2, 0x4fc3ff);
  return { ppl, dj };
}
function bakery(scene, x, z) { building(scene, x, z, 16, 12, 10, 0xffc7d6); const aw = new THREE.Mesh(new THREE.BoxGeometry(14, .3, 3), new THREE.MeshStandardMaterial({ map: awningTex('#ff5fa2', '#ffffff') })); aw.position.set(x, 6.5, z + 6.2); aw.rotation.x = .3; aw.castShadow = true; scene.add(aw); const s = sign("NORA'S DONUTS", 11, 2.2, '#ff5fa2', '#ffffff'); s.position.set(x, 9.6, z + 5.1); scene.add(s); const d = donut(scene, 0xff8fab, 3.2); d.rotation.x = HALF; d.position.set(x, 15.5, z); box(scene, 5, 4.2, .3, 0x6d4c41, x, 2.1, z + 5.05, .05); box(scene, 4, 2.2, .2, 0x9fd2ff, x - 5, 3.6, z + 5.1, .05); box(scene, 4, 2.2, .2, 0x9fd2ff, x + 5, 3.6, z + 5.1, .05); }
function street(o = {}) {
  const sh = skyShell(o); const { scene } = sh; ground(scene, 0x6fbf5a, 3000); patch(scene, 0, 0, 14, 3000, 0x5a606b); for (let z = -400; z < 100; z += 8) patch(scene, 0, z, .35, 3.5, 0xffffff, .04); patch(scene, -10, 0, 6, 3000, 0xd8d2c4, .03); patch(scene, 10, 0, 6, 3000, 0xd8d2c4, .03);
  for (let i = 0; i < 26; i++) { const z = 60 - i * 16; building(scene, -21, z, 12, 10 + (i * 7) % 14, 14, COLS[i % 8]); building(scene, 21, z, 12, 10 + (i * 5) % 12, 14, COLS[(i + 3) % 8]); }
  for (let z = 50; z > -360; z -= 22) { lamp(scene, -13.5, z); tree(scene, 13.5, z - 9, 0x3fae6a, .7); }
  return { sh, scene };
}
function hill(o = {}) {
  const sh = skyShell(o); const { scene } = sh; ground(scene, 0x6fbf5a, 1400);
  const tilt = new THREE.Group(); tilt.rotation.z = -.22; scene.add(tilt);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 12), M(0x5a606b, { roughness: .95 })); road.rotation.x = -HALF; road.position.y = .05; road.receiveShadow = true; tilt.add(road);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), M(0x5fae4a, { roughness: .95 })); grass.rotation.x = -HALF; grass.receiveShadow = true; tilt.add(grass);
  for (let x = -150; x < 150; x += 8) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.5, .35), M(0xffffff)); p.rotation.x = -HALF; p.position.set(x, .08, 0); tilt.add(p); }
  for (let i = 0; i < 24; i++) { const x = -140 + i * 12; const b = new THREE.Mesh(new THREE.BoxGeometry(10, 12 + (i * 5) % 8, 9), M(COLS[i % COLS.length])); b.position.set(x, 4, -16); b.rotation.z = .22; b.castShadow = b.receiveShadow = true; tilt.add(b); }
  for (let x = -140; x < 140; x += 14) tree(tilt, x, -9, 0x3fae6a, .7);
  return { sh, scene, tilt };
}
function market(o = {}) {
  const sh = skyShell(o); const { scene } = sh; ground(scene, 0xd9c7a0, 1400); patch(scene, 0, 0, 1400, 12, 0xbfae8a, .02);
  const stalls = []; for (let i = 0; i < 16; i++) stalls.push(stall(scene, -100 + i * 14, -9, 0, i));
  for (let i = 0; i < 22; i++) building(scene, -130 + i * 13, -24, 12, 9 + (i * 7) % 10, 9, COLS[(i + 2) % COLS.length]);
  return { sh, scene, stalls };
}
function rideRig(scene, f = 'determined', n = 5) { const sc = scooter(scene, n); const c = nora(f); sc.seat(c); return { sc, c }; }

// ======================= SHOTS =======================
export const TOTAL = 67.6;

// 1 HOOK – flash-forward: Nora on her flying donut scooter over the boiling sea, the huge sleepy sun sinking ahead
S(0, 1.33, () => {
  const { sh, scene, oc } = beach({ town: false }); const { sc, c } = rideRig(scene, 'shock', 2); const bb = bubbles(scene, 50, 0, -80, 60, 1.4);
  return { ...sh, update(T) {
    std(sh, T, { sy: 40, steam: 1 }); oc.move(T, 30); const z = -T * 30; sc.g.position.set(0, 16 + Math.sin(T * 3) * .4, z); sc.g.rotation.y = HALF; sc.g.rotation.x = .15; ridePose(c, T); flailPose(c, T); c.legL.rotation.x = c.legR.rotation.x = -HALF; c.hips.position.y = 2.3; bb(T, 1);
    look(sh.camera, lerp(4, 2.5, T / 1.33), 24, z + 13, 0, 18.5, z - 14, .15, T); sh.focus(0, 10, z);
    return { popups: P(T, .05, 'RACING THE SUN?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .8 };
  } };
});
// 2 …a falling sun – close on the giant sleepy sun face sliding down, steam rising off the sea
S(1.33, 2.52, () => {
  const { sh, scene, oc } = beach({ town: false });
  return { ...sh, update(T) {
    const y = lerp(52, 44, seg(T, 1.33, 2.52)); std(sh, T, { sy: y, steam: 1 }); oc.move(T, 6);
    look(sh.camera, 30, 34, -300, 0, y + 2, -470, shake(T, 2.0, .6, .5), T); sh.focus(0, 0, -400);
    return { popups: P(T, 1.4, 'A FALLING SUN!', '#ff7a20', .13, true), punch: 2.0, vignette: .3 };
  } };
});
// 3 …with one hundred donuts – front close-up: Nora screaming behind a wobbling tower of donut boxes
S(2.52, 3.85, () => {
  const { sh, scene, oc } = beach({ town: false }); const { sc, c } = rideRig(scene, 'shock', 6);
  return { ...sh, update(T) {
    std(sh, T, { sy: 40 }); oc.move(T, 30); const z = -(T - 2.52) * 30; sc.g.position.set(0, 16, z); sc.g.rotation.y = HALF; ridePose(c, T); sc.stack.rotation.z = Math.sin(T * 9) * .12; sc.boxes.forEach((b, i) => b.position.x = Math.sin(T * 9 + i) * .08 * i);
    const u = ease(seg(T, 2.52, 3.85)); look(sh.camera, lerp(-6, -4, u), 21, z - 11, -.8, 19.5, z, .08, T); sh.focus(0, 10, z);
    return { popups: P(T, 2.55, '100 DONUTS!', '#ff8fab', .13, true), punch: 2.55, speed: .5 };
  } };
});
// 4 …and wait till you see who ordered them! – a beach chair from behind, a round grey head peeking over it
S(3.85, 5.62, () => {
  const { sh, scene, oc } = beach({ seed: 4 }); const l = lounger(scene, 0, 0, Math.PI); const mo = moonObj(scene, 1.6); mo.g.position.set(0, 3.0, 1.0); umbrella(scene, 4, -1, 0xff5fa2); const dbx = [0, 1, 2].map(i => { const b = dbox(scene, i); b.position.set(-3, .32 + i * .64, 1); return b; });
  return { ...sh, update(T) {
    std(sh, T, { k: .55, sy: 44 }); oc.move(T, 6); mo.g.rotation.y = Math.PI; mo.g.position.y = 3.0 + Math.sin(T * 2) * .1;
    const u = ease(seg(T, 3.85, 5.62)); look(sh.camera, lerp(3, 1, u), 4.2, lerp(18, 13, u), 0, 3.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 4.0, 'WAIT...', '#ffffff', .13, true, .7).concat(P(T, 4.74, 'WHO ORDERED THEM?', '#c9b6ff', .13, true)), punch: T > 4.7 ? 4.74 : 4.0, vignette: .5 };
  } };
});
// 5 In a town where… – aerial over the bright beach town, sun and moon side by side in the sky
S(5.62, 7.11, () => {
  const { sh, scene, oc } = beach({ seed: 5, ss: 90 }); pier(scene, 50, 0, 170); party(scene, 0, 6, 1); const mo = moonObj(scene, 26); mo.g.position.set(-90, 95, -420);
  return { ...sh, update(T) {
    std(sh, T, { k: .05, sx: 70, sy: 95, sz: -440 }); oc.move(T, 6); mo.face.set({ smile: .5 }); const u = ease(seg(T, 5.62, 7.11)); look(sh.camera, lerp(-40, -20, u), lerp(70, 45, u), lerp(130, 100, u), 0, 30, -100, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.66, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 5.66 };
  } };
});
// 6 …the sun and the moon swap places every Friday! – night sky, sun and moon arc past each other, sky flips to day
S(7.11, 9.11, () => {
  const { sh, scene, oc } = beach({ seed: 6 }); const mo = moonObj(scene, 34);
  return { ...sh, update(T) {
    const u = ease(seg(T, 7.15, 8.3)); const a = u * Math.PI; const R = 110;
    sh.set(.05, -Math.cos(a) * R, 40 + Math.sin(a) * 70 - 20, -440); sh.sunO.g.position.set(Math.cos(a) * R * -1 * -1 - 0, 0, -440); sh.sunO.g.position.set(-R * Math.cos(a), 20 + Math.sin(a) * 60 + u * 40, -440); mo.g.position.set(R * Math.cos(a), 120 - u * 100 - Math.sin(a) * 40 + 20, -430); if (u < .02) mo.g.position.set(-R, 120, -430);
    mo.g.position.set(lerp(-R, R, u) * -1 * -1, 120 - u * 90 + Math.sin(a) * 30, -420); sh.sunO.g.position.set(lerp(R, -R, u), 30 + u * 90 + Math.sin(a) * 30, -440);
    const n = 1 - u; sh.paint(C(0x5fb4f0, 0x0e1238, n), C(0xa9dcfa, 0x25306a, n), C(0xe6f6ff, 0x3a4a8a, n)); scene.fog.color.copy(C(0xcfeaff, 0x25306a, n)); sh.hemi.intensity = lerp(1.3, .45, n); sh.sun.intensity = lerp(2.5, .4, n);
    sh.sunO.face.set({ smile: .5, lid: .1 }); mo.face.set({ smile: .5 }); sh.sunO.rays.rotation.z = T; oc.move(T, 6); sh.sunO.steamAt(T, 0);
    look(sh.camera, 0, 8, 40, 0, 60, -300, shake(T, 8.3, .3, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.15, 'SWAP PLACES!', '#ffd23a', .13, true, 1.1).concat(P(T, 8.3, 'EVERY FRIDAY!', '#4fc3ff', .13, true)), punch: T > 8.25 ? 8.3 : 7.15, flash: T > 8.3 && T < 8.4 ? .35 : 0 };
  } };
});
// 7 The rooster crows at midnight – rooster on a fence crowing in the sunshine, clock board says 12:00 AM
S(9.11, 10.56, () => {
  const { sh, scene, oc } = beach({ seed: 7 }); for (let i = -4; i < 5; i++) { box(scene, .4, 3, .4, 0xffffff, i * 2.2, 1.5, 0, .05); } box(scene, 20, .35, .25, 0xffffff, 0, 2.4, 0, .03); box(scene, 20, .35, .25, 0xffffff, 0, 1.3, 0, .03);
  const r = rooster(scene, 2.2); r.position.set(0, 3.0, 0); r.rotation.y = -.5; const d = digital('12:00 AM', 8, 2.4); d.position.set(-2.5, 9.4, -3); d.scale.setScalar(.8); scene.add(d); box(scene, .4, 8, .4, 0x333333, -2.5, 4, -3.4, .05);
  return { ...sh, update(T) {
    std(sh, T, { sx: 120, sy: 80 }); oc.move(T, 6); crow(r, T, T > 9.56); r.position.y = 3.0 + (T > 9.56 ? Math.abs(Math.sin(T * 12)) * .15 : 0);
    const u = ease(seg(T, 9.11, 10.56)); look(sh.camera, lerp(5, 2, u), 5.5, lerp(15, 11, u), -1.5, 5.5, 0, shake(T, 9.56, .15, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 9.22, 'ROOSTER...', '#ffffff', .13, true, .6).concat(P(T, 9.85, 'AT MIDNIGHT!', '#ffd23a', .13, true)), punch: T > 9.8 ? 9.85 : 9.22 };
  } };
});
// 8 Owls wear sunglasses – three owls in shades on a palm branch, bobbing
S(10.56, 12.03, () => {
  const { sh, scene, oc } = beach({ seed: 8 }); const br = box(scene, 14, .6, .6, 0x6d4c41, 0, 6, 0, .1); palm(scene, -8, -2, 1.2); const os = [-4, 0, 4].map((x, i) => { const o = owl(scene, 1.1); o.position.set(x, 6.3, 0); return o; });
  return { ...sh, update(T) {
    std(sh, T, { sx: -60 }); oc.move(T, 6); os.forEach((o, i) => { o.userData.head.rotation.y = Math.sin(T * 4 + i) * .4; o.position.y = 6.3 + Math.abs(Math.sin(T * 6 + i)) * .2; });
    const u = ease(seg(T, 10.56, 12.03)); look(sh.camera, lerp(-6, 4, u), 8, 16, 0, 7.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 10.6, 'OWLS IN SUNGLASSES!', '#ffd23a', .13, true), punch: 10.6 };
  } };
});
// 9 And Grandma sunbathes at three in the morning! – grandma in shades on a towel, clock board 3:00 AM
S(12.03, 14.52, () => {
  const { sh, scene, oc } = beach({ seed: 9 }); const t = box(scene, 4, .1, 8, 0xff5fa2, 0, .06, 0, .02); box(scene, 4, .11, 1, 0xffffff, 0, .06, -2, .02); const gm = grandma('grin'); shades(gm); scene.add(gm.g); umbrella(scene, -4, -2, 0x3fae6a); const d = digital('3:00 AM', 7, 2.3); d.position.set(5, 7, -4); scene.add(d); box(scene, .4, 6, .4, 0x333333, 5, 3, -4.4, .05); const dr = drink(scene); dr.position.set(2.6, .5, 1);
  return { ...sh, update(T) {
    std(sh, T, { sx: 40 }); oc.move(T, 6); lieBack(gm); gm.g.position.set(0, .7, 2.3); gm.armR.rotation.z = 2.9 + Math.sin(T * 3) * .1;
    const u = ease(seg(T, 12.03, 14.52)); look(sh.camera, lerp(4, -2, u), lerp(9, 7, u), lerp(12, 10, u), 0, 1, -.5, shake(T, 13.15, .12, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 12.15, 'GRANDMA...', '#ff8fab', .13, true, 1.0).concat(P(T, 13.15, 'SUNBATHING AT 3 AM!', '#ffd23a', .13, true)), punch: T > 13.1 ? 13.15 : 12.15 };
  } };
});
// 10 Night-owl baker Nora loves Fridays – Nora bursts out of her donut shop with a tray, spinning happily
S(14.52, 17.07, () => {
  const { sh, scene } = street({ seed: 10 }); bakery(scene, -6, -14); const c = nora('grin'); scene.add(c.g); const tr = box(c.armR, 2, .15, 1.4, 0xdddddd, 0, -2.0, .4, .05); const ds = [0, 1, 2].map(i => { const d = donut(scene, [0xff8fab, 0x6d4c41, 0xffffff][i], .7); return d; });
  return { ...sh, update(T) {
    std(sh, T, { sx: 60 }); const u = seg(T, 14.52, 15.4); c.g.position.set(-6, 0, lerp(-8.5, -2, ease(u))); idlePose(c, T); c.armR.rotation.x = -1.4; c.armR.rotation.z = 0; c.g.rotation.y = T > 16.15 ? (T - 16.15) * 7 : 0; c.armL.rotation.z = T > 16.15 ? -2.6 : -.2;
    ds.forEach((d, i) => { const p = V(0, 0, 0); tr.getWorldPosition(p); d.position.set(p.x - .6 + i * .6, p.y + .2, p.z); });
    const v = ease(seg(T, 14.52, 17.07)); look(sh.camera, lerp(2, -3, v), 5.5, lerp(14, 11, v), -6, 4.8, -3, 0, T); sh.focus(-6, 0, -4);
    return { popups: P(T, 14.6, 'NIGHT-OWL BAKER NORA', '#ff8fab', .13, true, 1.5).concat(P(T, 16.15, 'LOVES FRIDAYS!', '#ffd23a', .13, true)), punch: T > 16.1 ? 16.15 : 14.6 };
  } };
});
// 11 Tonight she must bring one hundred donuts – inside: a huge tower of donut boxes, Nora stacking the last one
S(17.07, 19.0, () => {
  const sh = makeShell({ sky: 0xffe6ef, fog: null, shadowSize: 25, sun: 1.6, hemi: 1.3 }); const { scene } = sh; ground(scene, 0xf6e3c6, 200); box(scene, 60, 30, 1, 0xffc7d6, 0, 15, -12, .05); for (let i = 0; i < 6; i++) box(scene, 60, .6, .2, 0xffffff, 0, 3 + i * 4, -11.4, .02);
  const st = []; for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) { const b = dbox(scene, i + k); b.position.set(-4 + k * 1.9, .32 + i * .64, -3); st.push(b); } const c = nora('determined'); c.g.position.set(3.4, 0, 0); c.g.rotation.y = -.6; scene.add(c.g); const lb = dbox(scene, 1); const ct = box(scene, 6, 3, 3, 0xffffff, -9, 1.5, 2, .1);
  return { ...sh, update(T) {
    idlePose(c, T); c.armL.rotation.x = c.armR.rotation.x = -2.6; const u = seg(T, 17.4, 18.0); lb.position.set(lerp(4.2, 1.7, u), lerp(6.8, 6.1, u) + Math.sin(u * Math.PI) * 1.5, lerp(.5, -3, u));
    const v = ease(seg(T, 17.07, 19.0)); look(sh.camera, lerp(2, 0, v), lerp(4, 6, v), lerp(16, 19, v), 0, 3.8, -1.5, shake(T, 18.0, .1, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 17.1, 'TONIGHT...', '#ffffff', .13, true, .9).concat(P(T, 18.0, '100 DONUTS!', '#ff8fab', .13, true)), punch: T > 17.95 ? 18.0 : 17.1 };
  } };
});
// 12 …to the midnight beach party – sunny beach party at midnight, DJ, dancers
S(19.0, 20.47, () => {
  const { sh, scene, oc } = beach({ seed: 12 }); const pt = party(scene, 0, 6, 2); const d = digital('12:00 AM', 5, 1.6); d.position.set(0, 10.4, -9.4); scene.add(d);
  return { ...sh, update(T) {
    std(sh, T, { sx: -30 }); oc.move(T, 6); pt.ppl.forEach((c, i) => dancePose(c, T, i * 1.1));
    const u = ease(seg(T, 19.0, 20.47)); look(sh.camera, lerp(-10, 6, u), 7, 22, 0, 5, -4, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 19.26, 'MIDNIGHT BEACH PARTY!', '#ff5fa2', .13, true), punch: 19.26 };
  } };
});
// 13 But the moon never showed up for work – empty night slot in the sky: dotted moon outline, a sign "MOON: ABSENT"
S(20.47, 22.3, () => {
  const { sh, scene, oc } = beach({ seed: 13 }); const ring = new THREE.Mesh(new THREE.TorusGeometry(26, 1.4, 6, 30), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, fog: false })); ring.position.set(-14, 34, -110); ring.scale.setScalar(.55); scene.add(ring);
  const b = sign('MOON: ABSENT', 9, 2, '#2b2b5a', '#ffffff'); b.position.set(5, 3.4, 2); b.rotation.y = -.25; scene.add(b); box(scene, .4, 3, .4, 0x6d4c41, 5, 1.5, 1.7, .05); const ppl = [0, 1, 2].map(i => { const c = townie('shock', i + 3); c.g.position.set(-6 + i * 3.4, 0, 6 + (i % 2)); c.g.rotation.y = Math.PI * .9; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    std(sh, T, { sx: 70, sy: 80 }); oc.move(T, 6); ring.rotation.z = T * .5; ring.scale.setScalar(.55 + Math.sin(T * 6) * .03); ppl.forEach((c, i) => { idlePose(c, T + i); c.head.rotation.x = -.5; c.armR.rotation.z = 2.6; });
    const u = ease(seg(T, 20.47, 22.3)); look(sh.camera, lerp(1, -1, u), 4.5, 18, -5, lerp(14, 20, u), -60, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 20.6, 'BUT THE MOON...', '#ffffff', .13, true, .9).concat(P(T, 21.4, 'NEVER SHOWED UP!', '#c9b6ff', .13, true)), punch: T > 21.35 ? 21.4 : 20.6 };
  } };
});
// 14 The sun had to shine all day and all night… – the sun's face, tired bags, sweat, clock spinning
S(22.3, 24.82, () => {
  const { sh, scene, oc } = beach({ town: false }); const d = digital('24/7', 6, 2.2, '#ffd23a'); scene.add(d);
  return { ...sh, update(T) {
    const y = sunY(T); std(sh, T, { sy: y }); oc.move(T, 6); d.position.set(36, y + 36, -425); d.rotation.z = Math.sin(T * 8) * .1; d.scale.setScalar(6);
    const u = ease(seg(T, 22.3, 24.82)); look(sh.camera, lerp(20, 10, u), y + 10, lerp(-280, -310, u), 10, y + 8, -470, shake(T, 24.07, .4, .4), T); sh.focus(0, 0, -400);
    return { popups: P(T, 23.26, 'ALL DAY...', '#ffd23a', .13, true, .8).concat(P(T, 24.07, 'AND ALL NIGHT!', '#ff7a20', .13, true)), punch: T > 24.0 ? 24.07 : 23.26 };
  } };
});
// 15 …and now it's falling asleep – eyelids drooping, a big yawn
S(24.82, 26.18, () => {
  const { sh, scene, oc } = beach({ town: false }); const zz = [0, 1, 2].map(i => { const s = sign('Z', 10, 10, 'rgba(0,0,0,0)', '#ffffff'); scene.add(s); return s; });
  return { ...sh, update(T) {
    const y = sunY(T); const yawn = Math.sin(clamp(seg(T, 25.0, 25.9)) * Math.PI); std(sh, T, { sy: y, open: yawn }); oc.move(T, 6); zz.forEach((s, i) => { const a = (T * .6 + i / 3) % 1; s.position.set(45 + a * 30, y + 40 + a * 40, -420); s.scale.setScalar(.6 + a); });
    const u = ease(seg(T, 24.82, 26.18)); look(sh.camera, 0, y + 4, lerp(-330, -350, u), 0, y + 4, -470, 0, T); sh.focus(0, 0, -400);
    return { popups: P(T, 25.33, 'FALLING ASLEEP!', '#c9b6ff', .13, true), punch: 25.33, vignette: .3 };
  } };
});
// 16 …sinking toward the ocean! – wide from the beach: the sun slides down, people point in panic
S(26.18, 27.74, () => {
  const { sh, scene, oc } = beach({ seed: 16 }); const ppl = [0, 1, 2, 3].map(i => { const c = townie('shock', i + 4); c.g.position.set([-8, -5, 5, 8][i], 0, 4); c.g.rotation.y = Math.PI; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    std(sh, T); oc.move(T, 6); ppl.forEach((c, i) => { flailPose(c, T + i); c.g.rotation.y = Math.PI; });
    const u = ease(seg(T, 26.18, 27.74)); look(sh.camera, 0, lerp(7, 6, u), lerp(24, 20, u), 0, lerp(24, 18, u), -100, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 26.2, 'SINKING!', '#ff7a20', .13, true), punch: 26.2 };
  } };
});
// 17 If it touches the water, it goes out forever! – low over the water at the sun's bottom edge, then everything flashes dark
S(27.74, 30.37, () => {
  const { sh, scene, oc } = beach({ town: false }); const bb = bubbles(scene, 30, 0, -380, 90, 3);
  return { ...sh, update(T) {
    const y = sunY(T); const dk = T > 29.3 && T < 29.7; std(sh, T, { sy: y, steam: .5 }); oc.move(T, 8); bb(T, .5);
    const u = ease(seg(T, 27.74, 30.37)); look(sh.camera, lerp(-20, 0, u), 4, lerp(-250, -280, u), 0, 8, -470, shake(T, 29.3, .5, .6), T); sh.focus(0, 0, -400);
    return { popups: P(T, 27.85, 'IF IT TOUCHES THE WATER...', '#ffffff', .13, true, 1.4).concat(P(T, 29.3, 'GONE FOREVER!', '#ff2d55', .13, true)), punch: T > 29.25 ? 29.3 : 27.85, flash: dk ? .75 : 0, flashColor: '10,10,40', vignette: .4 };
  } };
});
// 18 CTA 1 – Comment "SUN" if you would save it! – Nora at her shop door points at the viewer, sinking sun at the end of the street
S(30.37, 32.52, () => {
  const { sh, scene } = street({ seed: 18 }); bakery(scene, 0, -26); const c = nora('determined'); c.g.position.set(-1.2, 0, -14); c.g.rotation.y = .15; scene.add(c.g);
  return { ...sh, update(T) {
    std(sh, T, { sx: 0, sy: 52 }); pointPose(c, T);
    const u = ease(seg(T, 30.37, 32.52)); look(sh.camera, lerp(3, 1.5, u), 5.8, lerp(-2, -4.5, u), -.8, 4.6, -14, 0, T); sh.focus(0, 0, -14);
    return { popups: P(T, 30.42, 'SAVE THE SUN?', '#ffd23a', .13, true), cta: { kind: 'comment', t0: 30.4, text: 'COMMENT "SUN"', sub: 'would you save it?' }, punch: 30.42 };
  } };
});
// 19 Nora jumps on her donut scooter – she leaps onto the seat, boxes wobble, engine puff
S(32.52, 34.33, () => {
  const { sh, scene } = street({ seed: 19 }); bakery(scene, -6, -14); const sc = scooter(scene, 6); sc.g.position.set(-6, 0, -4); sc.g.rotation.y = -HALF * .3; const c = nora('grin'); scene.add(c.g); const ds = dustSystem(scene, 14, 0xdddddd);
  return { ...sh, update(T) {
    std(sh, T, { sx: 0, sy: 52 }); const u = seg(T, 32.6, 33.3);
    if (u < 1) { if (c.g.parent !== scene) scene.add(c.g); c.g.position.set(lerp(-11, -6.5, u), Math.sin(u * Math.PI) * 4, lerp(-3, -4, u)); c.g.rotation.y = HALF * .7; resetPose(c); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.legL.rotation.x = -1.2; c.legR.rotation.x = .6; }
    else { if (c.g.parent !== sc.g) sc.seat(c); ridePose(c, T); c.setFace?.('grin'); sc.g.position.x = -6 + Math.max(0, T - 33.6) * 6; sc.stack.rotation.z = Math.sin(T * 10) * .1 * Math.max(0, 1 - (T - 33.3)); }
    ds(T - 33.6, sc.g.position.x - 3, -4);
    const v = ease(seg(T, 32.52, 34.33)); look(sh.camera, lerp(-2, 3, v), 5, 10, -5.5, 3, -4, shake(T, 33.3, .2, .3), T); sh.focus(-6, 0, -4);
    return { popups: P(T, 33.44, 'DONUT SCOOTER!', '#ff8fab', .13, true), punch: 33.3 };
  } };
});
// 20 She zooms down the hill – side tracking down the steep street, boxes swaying
S(34.33, 35.59, () => {
  const { sh, scene, tilt } = hill({}); const { sc, c } = rideRig(tilt, 'determined', 6);
  return { ...sh, update(T) {
    std(sh, T, { sx: 150, sy: 52 }); const x = 40 + (T - 34.33) * 34; sc.g.position.set(x, .1, 2); sc.g.rotation.y = 0; ridePose(c, T, .3); sc.stack.rotation.z = .2 + Math.sin(T * 12) * .08;
    const p = V(x, 3, 2); tilt.localToWorld(p); look(sh.camera, p.x - 2, p.y + 2, 20, p.x + 2, p.y, 2, .1, T); sh.focus(p.x, p.y, 2);
    return { popups: P(T, 34.4, 'DOWN THE HILL!', '#4fc3ff', .13, true), punch: 34.4, speed: .7 };
  } };
});
// 21 …through the market – fruit flies as she weaves between the stalls
S(35.59, 36.59, () => {
  const { sh, scene, stalls } = market({}); const { sc, c } = rideRig(scene, 'grin', 6); const fl = stalls[8].userData.fruit;
  return { ...sh, update(T) {
    std(sh, T, { sx: -40, sy: 52 }); const x = -2 + (T - 35.59) * 26; sc.g.position.set(x, 0, -4); sc.g.rotation.y = 0; ridePose(c, T, .2);
    fl.forEach((m, i) => { const t = T - 35.75 - i * .01; if (t > 0) { m.position.set(-2.5 + (i % 7) * .8 + t * (3 + i % 3), 2.75 + t * (8 + i % 4) - 12 * t * t, -.5 + t * (6 + (i % 5))); } });
    look(sh.camera, x + 8, 4, 10, x, 3, -4, .1, T); sh.focus(x, 0, -4);
    return { popups: P(T, 35.65, 'THE MARKET!', '#3dd16b', .13, true), punch: 35.65, speed: .5 };
  } };
});
// 22 …and under a bus! – low angle: she leans back flat and slides under the tall night bus
S(36.59, 37.56, () => {
  const { sh, scene } = street({ seed: 22 }); const b = bus(scene); b.rotation.y = 0; const { sc, c } = rideRig(scene, 'shock', 3);
  return { ...sh, update(T) {
    std(sh, T, { sx: 0, sy: 52 }); b.position.set(lerp(-14, 6, seg(T, 36.59, 37.56)), 0, 0); const z = lerp(16, -14, seg(T, 36.65, 37.5)); sc.g.position.set(0, 0, z); sc.g.rotation.y = HALF; ridePose(c, T, -1.15);
    look(sh.camera, 15, 3, 19, 0, 4, 0, shake(T, 36.93, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 36.7, 'UNDER A BUS!', '#ffd23a', .13, true), punch: 36.93, speed: .5 };
  } };
});
// 23 The sun drops lower – behind Nora racing down the street toward the huge low sun
S(37.56, 38.89, () => {
  const { sh, scene } = street({ seed: 23 }); const { sc, c } = rideRig(scene, 'determined', 6);
  return { ...sh, update(T) {
    std(sh, T, { sx: 0 }); const z = -(T - 37.56) * 30; sc.g.position.set(2, 0, z); sc.g.rotation.y = HALF; ridePose(c, T, .3);
    look(sh.camera, 6, 7.5, z + 13, 0, lerp(16, 20, seg(T, 37.56, 38.89)), z - 120, .08, T); sh.focus(0, 0, z);
    return { popups: P(T, 37.95, 'LOWER...', '#ff7a20', .13, true), punch: 37.95, vignette: .35, speed: .4 };
  } };
});
// 24 The ocean starts to bo– boil! – bubbles everywhere, steam, a fish leaps out
S(38.89, 41.15, () => {
  const { sh, scene, oc } = beach({ town: false }); const bb = bubbles(scene, 70, 0, -40, 40, 1.4); const f1 = fish(scene), f2 = fish(scene, 0xffd23a); const st = sparkles(scene, 1);
  return { ...sh, update(T) {
    std(sh, T); oc.move(T, 4); const k = clamp(seg(T, 38.9, 40.3) * .5 + seg(T, 40.3, 40.6) * .5); bb(T, .3 + k * .9);
    const j = seg(T, 40.35, 41.1); f1.position.set(-3 + j * 8, Math.sin(j * Math.PI) * 7, -30); f1.rotation.z = lerp(.9, -.9, j); f1.visible = j > 0 && j < 1; const j2 = seg(T, 40.6, 41.15); f2.position.set(6 - j2 * 7, Math.sin(j2 * Math.PI) * 5, -24); f2.rotation.z = lerp(-.9, .9, j2) + Math.PI; f2.visible = j2 > 0 && j2 < 1;
    const u = ease(seg(T, 38.89, 41.15)); look(sh.camera, lerp(6, 0, u), lerp(10, 5, u), 0, 0, 4, -45, shake(T, 40.33, .25, .8), T); sh.focus(0, 0, -30);
    return { popups: P(T, 39.04, 'THE OCEAN...', '#4fc3ff', .13, true, 1.2).concat(P(T, 40.33, 'BOILING!', '#ff2d55', .13, true)), punch: T > 40.3 ? 40.33 : 39.04 };
  } };
});
// 25 She races onto the pier – rear chase down the long pier toward the ramp and the sun
S(41.15, 42.44, () => {
  const { sh, scene, oc } = beach({ town: false }); pier(scene, 0, 10, 220); ramp(scene, 0, -40); const { sc, c } = rideRig(scene, 'determined', 6);
  return { ...sh, update(T) {
    std(sh, T); oc.move(T, 6); const z = 6 - (T - 41.15) * 24; sc.g.position.set(0, 4.35, z); sc.g.rotation.y = HALF; ridePose(c, T, .3);
    look(sh.camera, 5, 12, z + 14, 0, 8, z - 40, .08, T); sh.focus(0, 4, z);
    return { popups: P(T, 41.25, 'THE PIER!', '#4fc3ff', .13, true), punch: 41.25, speed: .5 };
  } };
});
// 26 …hits the ramp… and flies! – side view: up the ramp and launch into the air over the sea
S(42.44, 44.37, () => {
  const { sh, scene, oc } = beach({ town: false }); pier(scene, 0, 60, 120); ramp(scene, 0, -8); const { sc, c } = rideRig(scene, 'shock', 6);
  return { ...sh, update(T) {
    std(sh, T); oc.move(T, 6); const t = T - 42.44; let z = 14 - t * 22, y = 4.35, rx = 0; if (z < -4.6) { const a = -4.6 - z; y = 7.2 + a * .45 - Math.max(0, T - 43.6) * Math.max(0, T - 43.6) * 3; rx = .3; } else if (z < -11.4 + 14) { const k = clamp((-z + 4.6 - 1.4 * 0) / 7); } if (z < 3 && z >= -4.6) { y = 4.35 + (3 - z) / 7.6 * 2.85; rx = .38; }
    sc.g.position.set(0, y, z); sc.g.rotation.y = HALF; sc.g.rotation.z = rx; ridePose(c, T, .2); if (z < -4.6) { flailPose(c, T); c.legL.rotation.x = c.legR.rotation.x = -HALF; c.hips.position.y = 2.3; c.setFace?.('grin'); }
    look(sh.camera, 26, y + 3, z + 4, 0, y + 1, z - 4, shake(T, 43.33, .2, .3), T); sh.focus(0, y, z);
    return { popups: P(T, 42.75, 'RAMP!', '#ff2d55', .13, true, .9).concat(P(T, 43.67, 'SHE FLIES!', '#ffd23a', .13, true)), punch: T > 43.6 ? 43.67 : 42.75, speed: z < -4.6 ? .6 : .3 };
  } };
});
// 27 CTA 2 – Follow now… – slow orbit around Nora soaring over the boiling sea toward the giant sun
S(44.37, 47.04, () => {
  const { sh, scene, oc } = beach({ town: false }); const { sc, c } = rideRig(scene, 'grin', 6); const bb = bubbles(scene, 50, 0, -60, 60, 1.4);
  return { ...sh, update(T) {
    std(sh, T); oc.move(T, 10); bb(T, 1); const z = -40 - (T - 44.37) * 8; const y = 22; sc.g.position.set(0, y, z); sc.g.rotation.y = HALF; sc.g.rotation.z = .12; ridePose(c, T); c.head.rotation.y = -.5;
    const a = lerp(2.1, 1.5, seg(T, 44.37, 47.04)); look(sh.camera, Math.sin(a) * 19, y + 6, z + Math.cos(a) * 19, -.5, y + 2.6, z, 0, T); sh.focus(0, y, z);
    return { popups: P(T, 44.4, 'FOLLOW NOW!', '#ffd23a', .13, true), cta: { kind: 'follow', t0: 44.4, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 44.4 };
  } };
});
// 28 In the air, she throws the biggest donut – she hurls a giant donut, it spins toward the sun
S(47.04, 49.26, () => {
  const { sh, scene, oc } = beach({ town: false }); const { sc, c } = rideRig(scene, 'determined', 6); const big = donut(scene, 0xff5fa2, 4);
  return { ...sh, update(T) {
    std(sh, T); oc.move(T, 10); const z = -60 - (T - 47.04) * 8; sc.g.position.set(0, 22, z); sc.g.rotation.y = HALF; ridePose(c, T); const k = seg(T, 47.7, 48.1); c.armR.rotation.z = 0; c.armR.rotation.x = lerp(-3.0, -1.0, k); c.hips.rotation.y = lerp(-.4, .3, k);
    const t = T - 48.1; if (t < 0) big.position.set(-1, 28, z + 1); else big.position.set(-1 + t * 2, 28 + t * 6, z + 1 - t * 70); big.rotation.set(1.2, t * 8, 0);
    const u = ease(seg(T, 47.04, 49.26)); look(sh.camera, lerp(12, 6, u), 28, z + lerp(14, 20, u), 0, 26, z - 30, shake(T, 48.1, .2, .3), T); sh.focus(0, 22, z);
    return { popups: P(T, 48.04, 'THE BIGGEST DONUT!', '#ff5fa2', .13, true), punch: 48.1, speed: t > 0 ? .5 : 0 };
  } };
});
// 29 The sun opens its mouth… and eats it! – close on the sun: mouth opens wide, donut flies in, CHOMP
S(49.26, 51.11, () => {
  const { sh, scene, oc } = beach({ town: false }); const big = donut(scene, 0xff5fa2, 8);
  return { ...sh, update(T) {
    const y = 45; const op = T < 50.6 ? ease(seg(T, 49.4, 50.2)) : (T < 50.85 ? 0 : .15); std(sh, T, { sy: y, open: op, lid: T < 50.85 ? .5 : .2 }); oc.move(T, 6);
    const u = seg(T, 49.5, 50.75); big.visible = u < 1; big.position.set(lerp(-30, 0, u), lerp(y + 26, y - 14, u), lerp(-300, -425, u)); big.rotation.set(1.3, T * 6, 0);
    look(sh.camera, 0, y + 8, -280, 0, y - 2, -470, shake(T, 50.81, .9, .5), T); sh.focus(0, 0, -400);
    return { popups: P(T, 49.5, 'OPENS ITS MOUTH...', '#ffffff', .13, true, 1.3).concat(P(T, 50.81, 'CHOMP!', '#ff2d55', .13, true)), punch: T > 50.75 ? 50.81 : 49.5 };
  } };
});
// 30 Sugar rush! – the sun's eyes pop open, sparkles, it vibrates like crazy
S(51.11, 52.67, () => {
  const { sh, scene, oc } = beach({ town: false }); const sp = sparkles(scene, 50);
  return { ...sh, update(T) {
    const y = 45; std(sh, T, { sy: y, lid: 0, pupil: .55, open: .55 + Math.sin(T * 30) * .1, smile: 1 }); sh.sunO.g.position.x = Math.sin(T * 60) * 1.8; sh.sunO.g.scale.setScalar(1 + Math.sin(T * 20) * .03); sh.sunO.rays.rotation.z = T * 4; oc.move(T, 6); sp(T, sh.sunO.g.position, 70);
    look(sh.camera, 0, y + 6, -320, 0, y, -470, .8, T); sh.focus(0, 0, -400);
    return { popups: P(T, 51.15, 'SUGAR RUSH!', '#ff5fa2', .13, true), punch: 51.15, flash: T > 51.15 && T < 51.3 ? .5 : 0, flashColor: '255,210,60', speed: .5 };
  } };
});
// 31 The sun shoots back into the sky! – from the beach: the sun rockets up, sky turns bright, Nora splashes down by the party
S(52.67, 54.95, () => {
  const { sh, scene, oc } = beach({ seed: 31 }); const pt = party(scene, 0, 6, 3); const { sc, c } = rideRig(scene, 'grin', 6); const cf = confettiSystem(scene, 50, V(0, 12, 0));
  return { ...sh, update(T) {
    std(sh, T, { sx: 0 }); oc.move(T, 6); pt.ppl.forEach((p, i) => { cheerPose(p, T + i * .3); p.g.rotation.y = Math.PI * .95; }); const u = seg(T, 53.4, 54.4); sc.g.position.set(lerp(-30, -3, u), Math.max(0, 30 * (1 - u) - 0) , lerp(-40, 6, u)); sc.g.rotation.y = HALF * .3; ridePose(c, T); if (u >= 1) cf((T - 54.4) % 2.6);
    const v = ease(seg(T, 52.67, 54.95)); look(sh.camera, lerp(0, 4, v), lerp(4, 7, v), lerp(26, 30, v), 0, lerp(20, 30, v), -60, shake(T, 53.15, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 53.15, 'BACK IN THE SKY!', '#ffd23a', .13, true), punch: 53.15 };
  } };
});
// 32 But… who ordered one hundred donuts? – music dips; Nora reads the order slip, puzzled
S(54.95, 57.48, () => {
  const { sh, scene, oc } = beach({ seed: 32 }); const c = nora('neutral'); c.g.position.set(0, 0, 0); c.g.rotation.y = .3; scene.add(c.g); const slip = box(c.armR, .9, 1.2, .05, 0xffffff, 0, -2.0, .5, .02); const stk = [0, 1, 2, 3, 4].map(i => { const b = dbox(scene, i); b.position.set(-3, .32 + i * .64, -1); return b; });
  return { ...sh, update(T) {
    std(sh, T); oc.move(T, 4); idlePose(c, T); c.armR.rotation.x = -1.3; c.armR.rotation.z = -.2; c.head.rotation.z = .2 + Math.sin(T * 2) * .05; c.head.rotation.x = .2;
    const u = ease(seg(T, 54.95, 57.48)); look(sh.camera, lerp(4, 2.4, u), 6.2, lerp(12, 8.5, u), .4, 4.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 55.0, 'BUT...', '#ffffff', .13, true, .4).concat(P(T, 55.4, 'WHO ORDERED THEM?', '#ffd23a', .13, true)), punch: T > 55.35 ? 55.4 : 55.0, vignette: .55 };
  } };
});
// 33 The moon. – the beach chair spins around: the moon, in sunglasses
S(57.48, 58.57, () => {
  const { sh, scene, oc } = beach({ seed: 33 }); const l = lounger(scene, 0, 0, 0); const mo = moonObj(scene, 2.4, true); umbrella(scene, -4.5, -2, 0xff5fa2);
  return { ...sh, update(T) {
    std(sh, T); oc.move(T, 4); const r = lerp(Math.PI, 0, easeOut(seg(T, 57.5, 57.9))); l.rotation.y = r; mo.g.position.set(Math.sin(r) * -1.2, 3.8, Math.cos(r) * 1.2 - .2); mo.g.rotation.y = r; mo.face.set({ glasses: true, smile: .8 }); mo.armR.rotation.z = .6 + Math.sin(T * 10) * .2;
    look(sh.camera, 0, 4.6, 10, 0, 3.0, 0, shake(T, 57.63, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 57.63, 'THE MOON!', '#c9b6ff', .13, true), punch: 57.63, flash: T > 57.63 && T < 57.7 ? .4 : 0 };
  } };
});
// 34 …lying on the beach in sunglasses, finally on vacation! – the moon lounges with a drink and a donut, waving
S(58.57, 62.0, () => {
  const { sh, scene, oc } = beach({ seed: 34 }); lounger(scene, 0, 0, 0); const mo = moonObj(scene, 2.4, true); umbrella(scene, -4.5, -2, 0xff5fa2); const dr = drink(scene); dr.position.set(3, 1.6, 1); box(scene, 1.2, 1.6, 1.2, 0xffffff, 3, .8, 1, .05); const dn = donut(mo.armR, 0xff8fab, .7); dn.position.set(2.0 * .6, .3, .4); dn.rotation.x = HALF; const stk = [0, 1, 2].map(i => { const b = dbox(scene, i); b.position.set(-3.2, .32 + i * .64, 2); return b; });
  return { ...sh, update(T) {
    std(sh, T); oc.move(T, 4); mo.g.position.set(0, 3.8 + Math.sin(T * 2) * .08, -.2); mo.face.set({ glasses: true, smile: 1, open: T > 60.3 && T < 60.9 ? .3 : 0 }); mo.armR.rotation.z = .9 + Math.sin(T * 3) * .15; mo.armL.rotation.z = -.4 - Math.max(0, Math.sin(T * 9)) * .5 * (T > 60.9 ? 1 : 0);
    const u = ease(seg(T, 58.57, 62.0)); look(sh.camera, lerp(-6, 5, u), lerp(5, 6, u), lerp(11, 12, u), 0, 2.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 59.6, 'IN SUNGLASSES!', '#ffffff', .13, true, 1.35).concat(P(T, 61.0, 'ON VACATION!', '#ffd23a', .13, true)), punch: T > 60.95 ? 61.0 : 59.6 };
  } };
});
// 35 Would you give the moon a day off? – Nora hands the moon the last donut box, the sun winks from the sky
S(62.0, 63.56, () => {
  const { sh, scene, oc } = beach({ seed: 35 }); lounger(scene, 1.5, 0, -.3); const mo = moonObj(scene, 2.4, true); const c = nora('grin'); c.g.position.set(-3.4, 0, 1.6); c.g.rotation.y = .9; scene.add(c.g); const b = dbox(c.armR, 1); b.position.set(0, -2.1, .6);
  return { ...sh, update(T) {
    std(sh, T, { sx: -40, sy: 75, lid: Math.sin(T * 6) > .6 ? .9 : 0, smile: 1 }); oc.move(T, 4); mo.g.position.set(1.8, 3.8, -.1); mo.g.rotation.y = -.4; mo.face.set({ glasses: true, smile: 1 }); mo.armL.rotation.z = -.4 + Math.sin(T * 8) * .3; idlePose(c, T); c.armR.rotation.x = -1.3;
    const u = ease(seg(T, 62.0, 63.56)); look(sh.camera, lerp(-1, 1, u), 6, 14, -.5, 3.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 62.05, 'A DAY OFF?', '#ffd23a', .13, true), punch: 62.05 };
  } };
});
// 36 Follow for part two! – wide sunny beach party, moon lounging, sun high, confetti, end card
S(63.56, 67.6, () => {
  const { sh, scene, oc } = beach({ seed: 36 }); const pt = party(scene, -4, 6, 4); lounger(scene, 9, 4, -.4); const mo = moonObj(scene, 2.4, true); mo.g.position.set(9.3, 3.8, 3.8); const c = nora('grin'); c.g.position.set(5, 0, 6); scene.add(c.g); const cf = confettiSystem(scene, 60, V(0, 14, 0));
  return { ...sh, update(T) {
    std(sh, T, { sx: 30, sy: 95 }); oc.move(T, 6); pt.ppl.forEach((p, i) => dancePose(p, T, i)); cheerPose(c, T); mo.face.set({ glasses: true, smile: 1 }); mo.armL.rotation.z = -.4 + Math.sin(T * 8) * .4; mo.armR.rotation.z = .4 - Math.sin(T * 8) * .4; cf((T - 63.6) % 2.6);
    const u = seg(T, 63.56, 67.6); look(sh.camera, lerp(-2, 6, u), 9, lerp(26, 30, u), 2, 5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 63.6, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.1), endcard: T - 64.7, punch: 63.6 };
  } };
});
