// RC39 – In a town where every umbrella makes you fly when it rains (shy paperboy Finn opens his umbrella in a giant storm to deliver the last newspaper to the circus ringmaster; rooftops, church bell, flying trampoline, angry seagull, lightning rips the umbrella; he closes it, falls into the clown's cannon on the circus train and is fired into the ringmaster's hands – twist: the headline says the weatherman makes the storms to sell umbrellas). Timed to rc39/words.json (voice atempo 1.2)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, dustSystem, room, picture, checkerTex } from '../kit.js';

export const TOTAL = 66.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- weather ----------
function rain(scene, n = 320, w = 70, top = 46) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, 1.5, .07), new THREE.MeshBasicMaterial({ color: 0xdcecff, transparent: true, opacity: .6 }), n); im.frustumCulled = false; scene.add(im);
  const r = rng(11); const ps = [...Array(n)].map(() => [r() * w - w / 2, r(), r() * w - w / 2, 34 + r() * 18]); const d = new THREE.Object3D();
  return (T, cx = 0, cy = 0, cz = 0, slant = .25) => { ps.forEach((p, i) => { const u = (T * p[3] / top + p[1]) % 1; d.position.set(cx + p[0] + slant * u * 12, cy + top * (1 - u) - top * .35, cz + p[2]); d.rotation.set(0, 0, slant); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; };
}
function cloud(parent, x, y, z, s = 1, col = 0x5d6680) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); const m = M(col, { flatShading: true, roughness: 1 });
  [[0, 0, 0, 4], [3.6, -.6, .5, 3], [-3.6, -.5, -.4, 3.2], [1.5, 1.8, -.5, 2.8], [-1.8, 1.5, .6, 2.5]].forEach(([a, b, c, r]) => { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); k.position.set(a, b, c); g.add(k); });
  return g;
}
function sky(scene, n = 14, y = 60, col = 0x4e5672, seed = 3, w = 260) { const r = rng(seed); const cs = []; for (let i = 0; i < n; i++) cs.push(cloud(scene, (r() - .5) * w, y + r() * 12, -60 - r() * 80, 2 + r() * 2.5, col)); return cs; }
function bolt(scene, h = 40) {
  const g = new THREE.Group(); scene.add(g); const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6a0, emissiveIntensity: 2.5 }); const r = rng(h | 0); let x = 0, y = 0;
  for (let i = 0; i < 8; i++) { const nx = x + (r() - .5) * 6, ny = y - h / 8; const len = Math.hypot(nx - x, ny - y); const m = new THREE.Mesh(new THREE.BoxGeometry(.6, len, .6), mat); m.position.set((x + nx) / 2, (y + ny) / 2, 0); m.rotation.z = Math.atan2(nx - x, -(ny - y)) * -1; g.add(m); x = nx; y = ny; }
  g.visible = false; return g;
}
// ---------- props ----------
const umbTexCache = {};
function umbrella(c1 = '#e94b3c', c2 = '#ffffff', s = 1) {
  const g = new THREE.Group(); const key = c1 + c2; if (!umbTexCache[key]) umbTexCache[key] = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? c2 : c1; c.fillRect(i * w / 8, 0, w / 8, h); } });
  const can = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.3, 16, 1, true), new THREE.MeshStandardMaterial({ map: umbTexCache[key], side: THREE.DoubleSide, roughness: .6 })); can.position.y = 3.9; can.castShadow = true; g.add(can);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 4.6, 6), M(0x333333)); sh.position.y = 2.3; g.add(sh); box(g, .2, .5, .2, 0x333333, 0, 4.75, 0, .05);
  const hk = new THREE.Mesh(new THREE.TorusGeometry(.32, .1, 6, 12, Math.PI), M(0x6d4c41)); hk.position.set(.32, .05, 0); hk.rotation.z = Math.PI; g.add(hk);
  g.scale.setScalar(s); g.userData.can = can;
  g.userData.open = (k) => { can.scale.set(lerp(.14, 1, k), lerp(2.4, 1, k), lerp(.14, 1, k)); can.position.y = lerp(2.9, 3.9, k); };
  return g;
}
function finn(f = 'shock') {
  const c = makeChar({ skin: SKINS.tan, shirt: 0xffd23a, sleeve: 0xffd23a, pants: 0x3b5bdb, hair: 'cap', capColor: 0xe94b3c, face: f, shoes: 0xe94b3c });
  box(c.hips, 1.3, 1.2, .4, 0xf5f5f5, -.4, .55, .7, .1); const ns = sign('NEWS', 1.1, .5, '#ffffff', '#e94b3c', { border: '#e94b3c' }); ns.position.set(-.4, .6, .95); c.hips.add(ns);
  box(c.hips, 1.1, .35, .25, 0xffffff, -.4, 1.2, .7, .03);
  const strap = box(c.hips, .25, 2.6, .2, 0x8a5a35, .1, 1.3, .55, .03); strap.rotation.z = .6; return c;
}
function withUmb(c, c1 = '#e94b3c', c2 = '#ffffff') { const u = umbrella(c1, c2); u.position.set(1.95, 5.0, 0); c.g.add(u); return u; }
function floatPose(c, T, k = 1) { resetPose(c); c.armR.rotation.z = 2.85; c.armL.rotation.z = -.5 - Math.sin(T * 8) * .4 * k; c.legL.rotation.x = Math.sin(T * 7) * .5 * k; c.legR.rotation.x = -Math.sin(T * 7) * .5 * k; }
function holdPose(c, T) { idlePose(c, T, .3); c.armR.rotation.z = 2.85; }
function grandma(f = 'grin') { return makeChar({ skin: SKINS.pale, shirt: 0xff8fab, sleeve: 0xff8fab, pants: 0xcdb4db, dress: 0xcdb4db, hair: 'bun', hairColor: 0xdddddd, glasses: true, face: f, shoes: 0x6d4c41 }); }
function mailman(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0x8ecae6, sleeve: 0x8ecae6, pants: 0x2b3a67, hair: 'cap', capColor: 0x2b3a67, face: f, mustache: true }); box(c.hips, .6, 1.4, 1.2, 0x6d4c41, -1.2, .5, 0, .1); return c; }
function clown(f = 'shock') { const c = makeChar({ skin: SKINS.pale, shirt: 0x8e44ad, sleeve: 0x3dd16b, pants: 0xf2c230, hair: 'curly', hairColor: 0xff7f50, face: f, shoes: 0xe94b3c }); const n = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), M(0xff2020)); n.position.set(0, .55, .75); c.head.add(n); [[0, 1.4], [0, .8]].forEach(([x, y]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), M(0xffffff)); b.position.set(x, y, .55); c.hips.add(b); }); return c; }
function ringmaster(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0xd6332f, sleeve: 0xd6332f, pants: 0xffffff, hair: 'tophat', tie: 0xffd23a, mustache: true, face: f, shoes: 0x111111 }); box(c.hips, .5, .5, .1, 0xffd23a, .5, 1.5, .53, .03); return c; }
function weatherman(f = 'grin') { return makeChar({ skin: SKINS.light, shirt: 0x2b2f36, sleeve: 0x2b2f36, pants: 0x2b2f36, tie: 0xd6332f, hair: 'side', hairColor: 0x111111, glasses: true, face: f, shoes: 0x111111 }); }
function dog(col = 0xd9a066) {
  const g = new THREE.Group(); box(g, 2.2, 1.1, 1.1, col, 0, 1.5, 0, .25); box(g, 1.1, 1.05, 1.05, col, 1.3, 2.25, 0, .25); box(g, .5, .45, .6, col, 1.95, 2.05, 0, .1); box(g, .2, .2, .25, 0x222222, 2.22, 2.2, 0, .05);
  box(g, .1, .18, .18, 0x111111, 1.86, 2.45, .3, .03); box(g, .1, .18, .18, 0x111111, 1.86, 2.45, -.3, .03); box(g, .3, .6, .25, 0x6d4c41, 1.1, 2.75, .45, .08); box(g, .3, .6, .25, 0x6d4c41, 1.1, 2.75, -.45, .08);
  const legs = [[.7, .4], [.7, -.4], [-.7, .4], [-.7, -.4]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 1.1, z); g.add(p); box(p, .35, .9, .35, col, 0, -.45, 0, .08); return p; });
  const tail = box(g, .2, .9, .2, col, -1.2, 2.2, 0, .06); tail.rotation.z = .6; const u = umbrella(pick(['#3dd16b', '#2f7bd8', '#ff5fa2']), '#ffffff', .4); u.position.set(.3, 2, 0); g.add(u);
  g.userData.up = (T) => { legs.forEach((l, i) => l.rotation.z = Math.sin(T * 14 + i * 1.6) * .7); tail.rotation.z = .6 + Math.sin(T * 20) * .4; }; return g;
}
function bird(col = 0x8a94a6, s = 1, angry = false) {
  const g = new THREE.Group(); g.scale.setScalar(s); box(g, 1.5, .85, .9, col, 0, 0, 0, .25); box(g, .7, .7, .7, angry ? 0xffffff : 0x6b7590, .85, .45, 0, .2); box(g, .45, .18, .25, angry ? 0xffa21a : 0xd9a066, 1.35, .38, 0, .05);
  box(g, .08, .16, .14, 0x111111, 1.2, .6, .22, .02); box(g, .08, .16, .14, 0x111111, 1.2, .6, -.22, .02);
  if (angry) { const b1 = box(g, .08, .08, .32, 0x111111, 1.22, .78, .2, .02); b1.rotation.x = .5; const b2 = box(g, .08, .08, .32, 0x111111, 1.22, .78, -.2, .02); b2.rotation.x = -.5; }
  const wl = new THREE.Group(), wr = new THREE.Group(); g.add(wl, wr); wl.position.z = .45; wr.position.z = -.45; box(wl, 1.1, .12, 1.4, col, 0, 0, .7, .05); box(wr, 1.1, .12, 1.4, col, 0, 0, -.7, .05);
  box(g, .6, .15, .6, col, -.9, .1, 0, .05);
  g.userData.up = (T) => { wl.rotation.x = Math.sin(T * 22) * .8; wr.rotation.x = -Math.sin(T * 22) * .8; }; return g;
}
function cityGrid(scene, seed = 1, x0 = -90, x1 = 90, z0 = -80, z1 = 40, step = 15, hmin = 12, hmax = 34) {
  const r = rng(seed); for (let x = x0; x <= x1; x += step) for (let z = z0; z <= z1; z += step) { if (r() < .12) { tree(scene, x, z, 0x3f9f4a, 1.2); continue; } building(scene, x, z, step - 4, hmin + r() * (hmax - hmin), step - 4, COLS[Math.floor(r() * COLS.length)]); }
}
function street(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x8aa6c4, fog: [70, 300], sun: o.sun ?? 1.9, hemi: o.hemi ?? 1.15, shadowSize: o.shadow ?? 40 }); const { scene } = sh;
  ground(scene, 0x4f9f48, 1400); patch(scene, 0, 0, 1400, 15, 0x3e434d); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  patch(scene, 0, -10, 1400, 5, 0xbfb9ac, .03); patch(scene, 0, 10, 1400, 5, 0xbfb9ac, .03);
  const seed = o.seed ?? 0; for (let i = 0; i < 40; i++) { const x = -250 + i * 12.5; if (o.gap && Math.abs(x - (o.gapX ?? 0)) < (o.gapW ?? 14)) continue; building(scene, x, -19, 11.5, 11 + ((i * 7 + seed) % 14), 10, COLS[(i + seed) % COLS.length]); }
  for (let x = -180; x < 180; x += 24) { if (o.gap && Math.abs(x + 6 - (o.gapX ?? 0)) < (o.gapW ?? 14)) continue; tree(scene, x + 6, -12.5, 0x3f9f4a, .8); lamp(scene, x + 18, -11); }
  const pud = []; const r = rng(seed + 4); for (let i = 0; i < 10; i++) pud.push(patch(scene, (r() - .5) * 80, (r() - .5) * 12, 2 + r() * 3, 1 + r() * 2, 0x8fb4d8, .05));
  return { sh, scene };
}
function stormShell(o = {}) { const sh = makeShell({ sky: o.sky ?? 0x3e4862, fog: o.fog ?? [60, 240], sun: o.sun ?? 1.3, hemi: o.hemi ?? 1.0, shadowSize: o.shadow ?? 50 }); return sh; }
function tent(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  const tx = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e94b3c'; c.fillRect(i * w / 12, 0, w / 12, h); } });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 7, 24), new THREE.MeshStandardMaterial({ map: tx })); base.position.y = 3.5; base.castShadow = true; g.add(base);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(11.5, 8, 24), new THREE.MeshStandardMaterial({ map: tx })); roof.position.y = 11; roof.castShadow = true; g.add(roof);
  box(g, .2, 4, .2, 0x333333, 0, 16.5, 0, .05); const fl = box(g, 2, 1.2, .1, 0xffd23a, 1, 17.8, 0, .05);
  box(g, 5, 5.5, .5, 0x3a1010, 0, 2.75, 9.9, .1); const sg = sign('CIRCUS', 8, 2, '#ffd23a', '#e94b3c', { border: '#e94b3c' }); sg.position.set(0, 7.8, 10.3); g.add(sg);
  return g;
}
function cannon(parent) { const g = new THREE.Group(); parent.add(g); box(g, 3.2, 1.6, 3, 0x8e44ad, 0, .8, 0, .2); const brl = new THREE.Group(); brl.position.y = 2.0; g.add(brl); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, 6, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xd6dce6, metalness: .6, roughness: .3, side: THREE.DoubleSide })); b.position.y = 2.6; brl.add(b); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2, .22, 8, 20), M(0xffd23a)); rim.rotation.x = HALF; rim.position.y = 5.6; brl.add(rim); for (let i = 0; i < 3; i++) { const st = box(brl, .6, .6, .1, 0xe94b3c, 0, 1 + i * 1.5, 1.4, .1); st.rotation.z = Math.PI / 4; } brl.rotation.z = -.45; [[-1.2, 1.6], [1.2, 1.6], [-1.2, -1.6], [1.2, -1.6]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .3, 14), M(0xffd23a)); w.rotation.x = HALF; w.position.set(x, .8, z); g.add(w); }); g.userData.brl = brl; return g; }
function train(scene, o = {}) {
  const g = new THREE.Group(); scene.add(g); const wheels = [];
  const wheel = (p, x, z) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .4, 12), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(x, .9, z); p.add(w); wheels.push(w); };
  // loco at +x
  const lo = new THREE.Group(); g.add(lo); box(lo, 10, 2, 4, 0x222831, 0, 1.6, 0, .2); const boil = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 6.5, 18), M(0xe94b3c)); boil.rotation.z = HALF; boil.position.set(1.4, 4.1, 0); lo.add(boil); box(lo, 3.6, 4.6, 4.2, 0xffd23a, -3, 5, 0, .2); box(lo, 4.2, .5, 4.6, 0x222831, -3, 7.5, 0, .1);
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(.6, .9, 2.4, 12), M(0x222831)); ch.position.set(3.6, 6.3, 0); lo.add(ch); [-3.5, -1, 1.5, 3.8].forEach(x => { wheel(lo, x, 2.1); wheel(lo, x, -2.1); }); box(lo, .4, .8, 1.4, 0xfff6b0, 5.1, 3.6, 0, .05);
  const stx = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#ffd23a' : '#e94b3c'; c.fillRect(i * w / 10, 0, w / 10, h); } });
  const cars = []; for (let i = 0; i < (o.n ?? 4); i++) { const c = new THREE.Group(); c.position.x = -11.5 - i * 11.5; g.add(c); box(c, 10.5, .8, 4, 0x222831, 0, 1.6, 0, .1); [-3.5, 3.5].forEach(x => { wheel(c, x, 2.1); wheel(c, x, -2.1); });
    if (i === (o.cannonCar ?? 0)) { c.userData.cannon = cannon(c); c.userData.cannon.position.set(0, 2, 0); }
    else { const b = new THREE.Mesh(new THREE.BoxGeometry(10.5, 5, 4), new THREE.MeshStandardMaterial({ map: stx })); b.position.y = 4.5; b.castShadow = true; c.add(b); box(c, 11, .5, 4.4, 0xffffff, 0, 7.2, 0, .1); const sg = sign(i % 2 ? 'CIRCUS' : '★ WOW ★', 6, 1.8, '#1d2b4f', '#ffd23a', { border: '#ffd23a' }); sg.position.set(0, 4.6, 2.15); c.add(sg); }
    cars.push(c); }
  g.userData.up = (T) => wheels.forEach(w => w.rotation.y = T * 12); g.userData.cars = cars; g.userData.ch = ch; return g;
}
function tracks(scene, len = 900, z = 0) { box(scene, len, .25, .35, 0x9aa0a8, 0, .2, z + 1.4, .02); box(scene, len, .25, .35, 0x9aa0a8, 0, .2, z - 1.4, .02); for (let x = -len / 2; x < len / 2; x += 3) box(scene, .8, .15, 4.2, 0x6d4c41, x, .08, z, .02); }
function tunnel(scene, x, z = 0) { const m = new THREE.Mesh(new THREE.ConeGeometry(40, 32, 10), M(0x4f8f48, { flatShading: true })); m.position.set(x + 34, 16, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); box(scene, 3, 11, 9, 0x222222, x, 5.5, z, .3); box(scene, 3.4, 1.6, 11, 0x8d7f6a, x, 11.5, z, .2); box(scene, 3.4, 11, 1.4, 0x8d7f6a, x, 5.5, z + 5.2, .1); box(scene, 3.4, 11, 1.4, 0x8d7f6a, x, 5.5, z - 5.2, .1); }
function paperTex(head, sub = '') { return canvasTex(384, 512, (c, w, h) => { c.fillStyle = '#f6f1e4'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = `700 40px ${FONT}`; c.textAlign = 'center'; c.fillText('THE DAILY DROP', w / 2, 52); c.fillRect(20, 66, w - 40, 5); const lines = head.split('\n'); lines.forEach((l, i) => { c.font = `700 ${l.length > 11 ? 40 : 52}px ${FONT}`; c.fillStyle = i === 1 ? '#d6332f' : '#111'; c.fillText(l, w / 2, 130 + i * 58); }); c.fillStyle = '#9aa7b8'; c.fillRect(40, 130 + lines.length * 58 - 20, w - 80, 170); c.fillStyle = '#e94b3c'; c.beginPath(); c.arc(w / 2, 130 + lines.length * 58 + 70, 60, Math.PI, 0); c.fill(); c.fillStyle = '#333'; c.fillRect(w / 2 - 3, 130 + lines.length * 58 + 70, 6, 70); c.fillStyle = '#555'; for (let i = 0; i < 4; i++) c.fillRect(30, h - 70 + i * 14, w - 60, 6); }); }
function paper(parent, w, h, head) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: paperTex(head), side: THREE.DoubleSide, roughness: .9 })); parent.add(m); return m; }
function sparks(scene, n = 40, col = [0xfff3a0, 0xffd23a, 0xffffff], g = 14) {
  const r = rng(n + 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.28, .28, .28), new THREE.MeshStandardMaterial({ color: col[i % col.length], emissive: col[i % col.length], emissiveIntensity: 1.2 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 14, 3 + r() * 9, (r() - .5) * 14) }); }
  return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.4; if (!m.visible) return; m.position.set(o.x + v.x * t, o.y + v.y * t - g * t * t, o.z + v.z * t); });
}
function burst(scene, col = 0xffd23a) {
  const g = new THREE.Group(); scene.add(g); const rays = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.35, 1.8, .2), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.2 })); g.add(m); rays.push({ m, a: i / 12 * Math.PI * 2 }); }
  return (t, pos, cam, size = 1) => { g.visible = t > 0 && t < .7; if (!g.visible) return; g.position.copy(pos); g.quaternion.copy(cam.quaternion); const k = easeOut(t / .7); rays.forEach(({ m, a }) => { const d = (1 + k * 4) * size; m.position.set(Math.cos(a) * d, Math.sin(a) * d, 0); m.rotation.z = a - HALF; m.scale.setScalar(size * (1 - k * .6)); }); };
}
function puff(scene, col = 0xffffff, n = 14) { const r = rng(21); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 0), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .9, flatShading: true })); m.visible = false; scene.add(m); ps.push({ m, d: V(r() - .5, r() * .8, r() - .5).normalize(), s: 4 + r() * 5 }); } return (t, o, sc = 1) => ps.forEach(p => { p.m.visible = t > 0 && t < 1; if (!p.m.visible) return; const k = easeOut(t); p.m.position.set(o.x + p.d.x * p.s * k * sc, o.y + p.d.y * p.s * k * sc, o.z + p.d.z * p.s * k * sc); p.m.scale.setScalar((.5 + k * .8) * sc); p.m.material.opacity = .85 * (1 - t) * (1 - t); }); }
function bike(parent) { const g = new THREE.Group(); parent.add(g); const ws = []; [-1.6, 1.6].forEach(x => { const w = new THREE.Mesh(new THREE.TorusGeometry(1, .15, 8, 20), M(0x111111)); w.position.set(x, 1, 0); g.add(w); ws.push(w); }); const f1 = box(g, 3.4, .2, .2, 0xe94b3c, 0, 1.9, 0, .05); const f2 = box(g, .2, 1.4, .2, 0xe94b3c, -.6, 1.5, 0, .05); f2.rotation.z = .3; const f3 = box(g, .2, 1.8, .2, 0xe94b3c, 1.5, 1.8, 0, .05); f3.rotation.z = -.3; box(g, .9, .2, .6, 0x222222, -.7, 2.3, 0, .05); box(g, .2, .2, 1.6, 0x888888, 1.3, 2.75, 0, .05); box(g, 1.4, .9, 1.3, 0xc8963e, 2.3, 2.2, 0, .1); g.userData.up = (T) => ws.forEach(w => w.rotation.z = -T * 8); return g; }
function townHall(scene, x = 0, z = -26, text = 'TOWN RULE:\nNEVER OPEN YOUR\nUMBRELLA IN A STORM!') { building(scene, x, z, 28, 20, 12, 0xffffff, { trim: 0x2f7bd8 }); const rb = sign(text, 16, 7.5, '#2f7bd8', '#ffffff'); rb.position.set(x, 8.5, z + 6.3); scene.add(rb); return rb; }
function floorWall(scene, x, z, floors = 12, col = 0xf4a261) { const w = 14, fh = 3.6; building(scene, x, z, w, floors * fh, 12, col); const ss = []; for (let i = 1; i <= floors; i++) { const s = sign(String(i), 2.2, 1.4, '#ffffff', '#d6332f', { border: '#d6332f' }); s.position.set(x + w / 2 + .2, (i - .5) * fh, z + 4); s.rotation.y = HALF; scene.add(s); ss.push(s); } return ss; }

// ======================= SHOTS =======================
// 1 HOOK – flash-forward: Finn flies over the stormy city hanging from his umbrella, lightning behind
S(0, 1.93, () => {
  const sh = stormShell(); const { scene } = sh; ground(scene, 0x4f7f48, 1400); cityGrid(scene, 1, -120, 120, -90, 30, 16); sky(scene, 16, 62, 0x4e5672, 2, 300); const rn = rain(scene, 300, 60, 50);
  const f = finn('shock'); const u = withUmb(f); scene.add(f.g); const bl = bolt(scene, 50); bl.position.set(-8, 70, -30); const ps = [];
  return { ...sh, update(T) {
    const x = T * 12; f.g.position.set(x, 40 + Math.sin(T * 4) * .6, 0); f.g.rotation.set(0, -.5, Math.sin(T * 5) * .12); floatPose(f, T); u.rotation.z = Math.sin(T * 6) * .15;
    bl.visible = T > .9 && T < 1.15; bl.position.x = x - 10; rn(T, x, 40, 0);
    const k = easeOut(seg(T, 0, 1.93)); look(sh.camera, x + lerp(10, 7, k), lerp(42, 43, k), lerp(17, 13, k), x, 44.5, 0, shake(T, .95, .4, .5), T); sh.focus(x, 40, 0);
    return { popups: P(T, .07, "HE'S FLYING?!", '#ffd23a', .13, true), punch: T > .9 ? .95 : 0, flash: T > .9 && T < 1.1 ? .5 : 0, flashColor: '210,225,255', speed: .5 };
  } };
});
// 2 …with nothing but an umbrella! – low angle close-up on the umbrella against the dark sky
S(1.93, 3.39, () => {
  const sh = stormShell({ fog: null }); const { scene } = sh; sky(scene, 18, 50, 0x4e5672, 5, 160); const rn = rain(scene, 260, 40, 40); const f = finn('shock'); const u = withUmb(f); scene.add(f.g); const bl = bolt(scene, 40); bl.position.set(10, 80, -40);
  return { ...sh, update(T) {
    f.g.position.set(0, 40, 0); f.g.rotation.y = .3; floatPose(f, T, 1.3); u.rotation.z = Math.sin(T * 7) * .2; rn(T, 0, 40, 0); bl.visible = T > 2.5 && T < 2.7;
    const k = ease(seg(T, 1.93, 3.39)); look(sh.camera, lerp(5, 2, k), lerp(38, 39, k), lerp(9, 7.5, k), 1, lerp(45, 47, k), 0, shake(T, 2.53, .25, .4), T); sh.focus(0, 40, 0);
    return { popups: P(T, 1.95, 'NOTHING BUT...', '#ffffff', .13, true, .58).concat(P(T, 2.53, 'AN UMBRELLA!', '#ff5f5f', .13, true)), punch: T > 2.5 ? 2.53 : 1.95, flash: T > 2.5 && T < 2.65 ? .45 : 0, flashColor: '210,225,255' };
  } };
});
// 3 In a town where every umbrella… – rainy street, colorful umbrellas, people waiting
S(3.39, 4.90, () => {
  const { sh, scene } = street({ seed: 3 }); const rn = rain(scene, 280, 60, 40); const ppl = []; const cs = [['#2f7bd8', '#ffffff'], ['#3dd16b', '#ffd23a'], ['#ff5fa2', '#ffffff'], ['#8e44ad', '#f2c230'], ['#e94b3c', '#ffd23a'], ['#16a085', '#ffffff']];
  for (let i = 0; i < 6; i++) { const c = randomChar(pick(['happy', 'grin'])); const u = withUmb(c, ...cs[i]); c.g.position.set(-15 + i * 6, 0, (i % 2) * 3 - 6); c.g.rotation.y = .2; scene.add(c.g); ppl.push({ c, u, ph: i * .7 }); }
  return { ...sh, update(T) {
    rn(T, 0, 0, 0); ppl.forEach(({ c, ph }, i) => { const up = Math.max(0, T - 4.2 - i * .05); c.g.position.y = up * up * 5; up > 0 ? floatPose(c, T + ph, .6) : holdPose(c, T + ph); });
    const k = ease(seg(T, 3.39, 4.9)); look(sh.camera, lerp(-6, 4, k), lerp(6, 10, k), 26, 0, lerp(6, 9, k), -3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.41, 'IN A TOWN WHERE...', '#ffffff', .13, true, .66).concat(P(T, 4.07, 'EVERY UMBRELLA...', '#4fc3ff', .13, true)), punch: T > 4.05 ? 4.07 : 3.41 };
  } };
});
// 4 …makes you fly when it rains! – people shoot up past the camera into the rain
S(4.90, 6.30, () => {
  const { sh, scene } = street({ seed: 4 }); const rn = rain(scene, 280, 60, 50); const ppl = []; const cs = ['#2f7bd8', '#3dd16b', '#ff5fa2', '#f2c230', '#e94b3c', '#8e44ad', '#16a085'];
  for (let i = 0; i < 7; i++) { const c = randomChar(pick(['grin', 'shock', 'happy'])); withUmb(c, cs[i], '#ffffff'); c.g.position.set(-12 + i * 4, 0, (i % 3) * 3 - 4); scene.add(c.g); ppl.push({ c, d: i * .1, sp: 7 + (i % 3) * 3 }); }
  return { ...sh, update(T) {
    rn(T, 0, 10, 0); ppl.forEach(({ c, d, sp }) => { const u = Math.max(0, T - 4.95 - d); c.g.position.y = u * sp + u * u * 4; floatPose(c, T * 1.3 + d * 9); });
    const k = easeOut(seg(T, 4.9, 6.3)); look(sh.camera, 2, lerp(4, 16, k), 24, 0, lerp(6, 20, k), -2, shake(T, 4.95, .2, .4), T); sh.focus(0, 6, 0);
    return { popups: P(T, 4.92, 'MAKES YOU FLY!', '#ffd23a', .13, true), punch: 4.92, speed: .35 };
  } };
});
// 5 Grandma floats to the bakery – grandma with a flower umbrella drifts past rooftops to the BAKERY sign
S(6.30, 7.84, () => {
  const { sh, scene } = street({ seed: 5 }); const rn = rain(scene, 220, 60, 40); const bk = sign('BAKERY', 8, 2.2, '#ff8fab', '#ffffff'); bk.position.set(6, 22, -13.5); scene.add(bk); building(scene, 6, -19, 12, 19, 10, 0xffd166);
  const g = grandma('grin'); withUmb(g, '#ff8fab', '#ffffff'); scene.add(g.g); const bread = new THREE.Mesh(new THREE.CapsuleGeometry(.45, 1.4, 4, 8), M(0xd08a3a)); bread.rotation.z = HALF; bread.position.set(-1.5, .3, .8); g.hips.add(bread);
  return { ...sh, update(T) {
    rn(T, 0, 10, 0); const k = ease(seg(T, 6.3, 7.84)); g.g.position.set(lerp(-14, 1, k), 15 + Math.sin(T * 3) * .5, -8); g.g.rotation.y = .5; floatPose(g, T, .5); g.armL.rotation.x = -.6;
    const gx = g.g.position.x; look(sh.camera, gx + 3, 19, 6, gx + 1, 18, -9, 0, T); sh.focus(0, 10, -8);
    return { popups: P(T, 6.32, 'GRANDMA!', '#ff8fab', .13, true, .9).concat(P(T, 7.23, 'TO THE BAKERY!', '#ffffff', .13, true)), punch: T > 7.2 ? 7.23 : 6.32 };
  } };
});
// 6 The mailman delivers letters to the tenth floor – floats up a tall tower, hands a letter to a lady in the window
S(7.84, 9.97, () => {
  const sh = makeShell({ sky: 0x8aa6c4, fog: [80, 300], sun: 1.9, hemi: 1.15, shadowSize: 30 }); const { scene } = sh; ground(scene, 0x4f9f48, 1400); const rn = rain(scene, 220, 50, 50);
  const ss = floorWall(scene, 0, -10, 12, 0x8ecae6); const lady = randomChar('love'); lady.g.position.set(3, 32.4 - 1.7, -3.6); scene.add(lady.g); box(scene, 4, .3, 2, 0xffffff, 3, 32.4 - 1.8, -3.2, .05);
  const m = mailman('happy'); withUmb(m, '#2f7bd8', '#ffffff'); scene.add(m.g); const lt = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .9), M(0xffffff, { side: THREE.DoubleSide })); scene.add(lt);
  return { ...sh, update(T) {
    rn(T, 0, 25, 0); const k = easeOut(seg(T, 7.84, 9.3)); m.g.position.set(7, lerp(6, 30.4, k), 0); m.g.rotation.y = -.5; floatPose(m, T, .4); m.armL.rotation.x = -1.4; m.armL.rotation.z = 0;
    idlePose(lady, T); lady.armR.rotation.x = -1.3; lt.position.set(lerp(5.6, 4, seg(T, 9.4, 9.9)), m.g.position.y + 4, 1.4); lt.rotation.y = .5; lady.g.rotation.y = .6;
    look(sh.camera, 20, lerp(12, 34, k), 18, 3, lerp(10, 34, k), -3, 0, T); sh.focus(0, 30, 0);
    return { popups: P(T, 7.86, 'THE MAILMAN...', '#ffffff', .13, true, 1.27).concat(P(T, 9.13, '10TH FLOOR!', '#4fc3ff', .13, true)), punch: T > 9.1 ? 9.13 : 7.86 };
  } };
});
// 7 Dogs with tiny umbrellas chase pigeons through the sky!
S(9.97, 12.77, () => {
  const sh = makeShell({ sky: 0x8aa6c4, fog: [80, 320], sun: 2, hemi: 1.2, shadowSize: 40 }); const { scene } = sh; ground(scene, 0x4f9f48, 1400); cityGrid(scene, 7, -150, 150, -110, 10, 16, 10, 24); const rn = rain(scene, 220, 60, 50);
  const dogs = [0xd9a066, 0xffffff, 0x6d4c41].map(c => { const d = dog(c); scene.add(d); return d; }); const birds = [0, 1, 2, 3].map(() => { const b = bird(); scene.add(b); return b; });
  return { ...sh, update(T) {
    rn(T, T * 9, 40, 0); const bx = T * 9; birds.forEach((b, i) => { b.position.set(bx + 10 + i * 2.5, 42 + Math.sin(T * 4 + i) * 1.4 + (i % 2) * 2, -2 + i * 1.4); b.rotation.y = 0; b.userData.up(T + i); });
    dogs.forEach((d, i) => { d.position.set(bx - i * 5, 38 + Math.sin(T * 3 + i * 2) * 1, i * 2 - 2); d.userData.up(T); d.rotation.z = .15; });
    const sw = T > 11.13; look(sh.camera, sw ? bx + 22 : bx + 2, sw ? 45 : 43, sw ? 6 : 24, bx + (sw ? 2 : 4), 41.5, 0, 0, T); sh.focus(bx, 40, 0);
    return { popups: P(T, 9.99, 'DOGS?!', '#ffffff', .13, true, .74).concat(P(T, 10.73, 'TINY UMBRELLAS!', '#3dd16b', .13, true, .67)).concat(P(T, 11.40, 'CHASING PIGEONS!', '#ffd23a', .13, true)), punch: T > 11.38 ? 11.4 : T > 10.7 ? 10.73 : 9.99, speed: sw ? .3 : 0 };
  } };
});
// 8 But everybody knows one rule – town hall rule board, people pointing
S(12.77, 14.60, () => {
  const { sh, scene } = street({ seed: 8, gap: true, gapW: 20 }); townHall(scene, 0, -24); const rn = rain(scene, 200, 60, 40); const cs = []; for (let i = 0; i < 6; i++) { const c = randomChar('neutral'); withUmb(c, pick(['#2f7bd8', '#3dd16b', '#ff5fa2', '#f2c230']), '#ffffff'); c.g.position.set([-16, -12, -8, 8, 12, 16][i], 0, 2 + (i % 2) * 2); c.g.rotation.y = Math.PI; scene.add(c.g); cs.push(c); }
  return { ...sh, update(T) {
    rn(T, 0, 0, 0); cs.forEach((c, i) => holdPose(c, T + i)); const k = ease(seg(T, 12.77, 14.6)); look(sh.camera, lerp(-6, 0, k), lerp(9, 9, k), lerp(32, 16, k), 0, 8.5, -16, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 12.79, 'EVERYBODY KNOWS...', '#ffffff', .13, true, .92).concat(P(T, 13.73, 'ONE RULE!', '#ffd23a', .13, true)), punch: T > 13.7 ? 13.73 : 12.79 };
  } };
});
// 9 Never open your umbrella in a storm – an empty umbrella is ripped into the black storm, lightning, red X
S(14.60, 16.73, () => {
  const sh = stormShell({ fog: null }); const { scene } = sh; ground(scene, 0x3f6f3a, 600); cityGrid(scene, 9, -80, 80, -90, -20, 16); sky(scene, 20, 34, 0x3b4258, 9, 200); const rn = rain(scene, 320, 60, 50);
  const u = umbrella('#2f7bd8', '#ffffff', 1.3); scene.add(u); const bl = bolt(scene, 45); bl.position.set(6, 58, -30); const X = sign('✖', 5, 5, 'rgba(0,0,0,0)', '#ff2d2d', { border: 'rgba(0,0,0,0)' }); X.visible = false;
  const xm = new THREE.Group(); scene.add(xm); const a = box(xm, 9, 1.3, .4, M(0xff2d2d, { emissive: 0xff0000, emissiveIntensity: .6 }), 0, 0, 0, .2); a.rotation.z = .78; const b2 = box(xm, 9, 1.3, .4, M(0xff2d2d, { emissive: 0xff0000, emissiveIntensity: .6 }), 0, 0, 0, .2); b2.rotation.z = -.78;
  return { ...sh, update(T) {
    rn(T, 0, 20, 0); const t = T - 14.6; u.position.set(-6 + t * 6, 14 + t * t * 4, -6 - t * 4); u.rotation.set(t * 3, t * 5, t * 4 + .4); bl.visible = (T > 16.03 && T < 16.25) || (T > 15.0 && T < 15.12);
    xm.position.copy(u.position).add(V(0, 3, 2)); xm.visible = T > 16.03; xm.scale.setScalar(easeOut(seg(T, 16.03, 16.2)) + .01); xm.quaternion.copy(sh.camera.quaternion);
    look(sh.camera, 4, 10, 24, u.position.x * .6, 16 + t * 2, -6, shake(T, 16.03, .4, .5), T); sh.focus(0, 10, -6);
    return { popups: P(T, 14.62, 'NEVER OPEN IT...', '#ffffff', .13, true, 1.4).concat(P(T, 16.03, 'IN A STORM!', '#ff2d55', .13, true)), punch: T > 16 ? 16.03 : 14.62, flash: (T > 16.03 && T < 16.2) || (T > 15.0 && T < 15.1) ? .5 : 0, flashColor: '210,225,255', vignette: .3 };
  } };
});
// 10 Finn is the shyest paperboy in town – bikes down the street throwing papers, blushes when a girl waves
S(16.73, 19.03, () => {
  const { sh, scene } = street({ seed: 10, sky: 0x9ab4cc }); const f = finn('calm'); scene.add(f.g); const bk = bike(scene); const gl = randomChar('happy', { hair: 'long', shirt: 0xff5fa2 }); gl.g.position.set(14, 0, -9); scene.add(gl.g);
  const pp = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 1.4, 10), M(0xf6f1e4)); pp.rotation.x = HALF; scene.add(pp);
  return { ...sh, update(T) {
    const x = lerp(-6, 14, seg(T, 16.73, 19.03)); bk.position.set(x, 0, 2); bk.userData.up(T); f.g.position.set(x - .7, .9, 2); f.g.rotation.y = HALF; resetPose(f); f.legL.rotation.x = -1.2 + Math.sin(T * 8) * .5; f.legR.rotation.x = -1.2 - Math.sin(T * 8) * .5; f.armL.rotation.x = -1.0; f.armR.rotation.x = -1.0; f.hips.position.y = 1.8; f.hips.rotation.x = .25;
    const pt = T - 17.2; pp.visible = pt > 0 && pt < 1.2; pp.position.set(x - 1 + pt * 3, Math.max(.4, 4 + pt * 6 - 10 * pt * pt), 2 - pt * 9); pp.rotation.z = pt * 10;
    if (T > 18.0) { f.head.rotation.y = -.9; f.head.rotation.x = .3; } idlePose(gl, T); gl.armR.rotation.z = 2.6 + Math.sin(T * 12) * .3; gl.g.rotation.y = -.6;
    const sw = T > 17.87; look(sh.camera, sw ? x + 9 : x - 2, sw ? 5.5 : 4, sw ? 8 : 15, x + (sw ? 1 : 1), 4.2, 2, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 16.75, 'FINN', '#ffd23a', .13, true, .62).concat(P(T, 17.40, 'SHYEST PAPERBOY!', '#ffffff', .13, true)), punch: T > 17.38 ? 17.4 : 16.75 };
  } };
});
// 11 Today a giant storm rolls in – a black cloud wall swallows the sky, people run
S(19.03, 21.10, () => {
  const { sh, scene } = street({ seed: 11, sky: 0x6a7a96, sun: 1.5 }); const wall = new THREE.Group(); scene.add(wall); const r = rng(4); for (let i = 0; i < 24; i++) cloud(wall, -90 + i * 8, r() * 10, (r() - .5) * 10, 2.4 + r() * 1.4, 0x2e3448);
  const rn = rain(scene, 300, 70, 46); const bl = bolt(scene, 40); bl.position.set(4, 48, -40); const cs = []; for (let i = 0; i < 8; i++) { const c = randomChar('shock'); c.g.position.set(-20 + i * 5.5, 0, 3 + (i % 3) * 2); c.g.rotation.y = -HALF; scene.add(c.g); cs.push(c); }
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 19.03, 21.1)); wall.position.set(0, lerp(70, 40, k), lerp(-140, -60, k)); rn(T, 0, 0, 0); bl.visible = T > 20.17 && T < 20.4;
    cs.forEach((c, i) => { runPose(c, T * 12 + i, 1); c.g.position.x = -20 + i * 5.5 - (T - 19.03) * 7; c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
    look(sh.camera, lerp(6, 2, k), lerp(6, 4, k), 30, 0, lerp(16, 24, k), -20, shake(T, 20.17, .4, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, 19.05, 'TODAY...', '#ffffff', .13, true, .42).concat(P(T, 19.47, 'GIANT STORM!', '#ff5f5f', .13, true)), punch: T > 20.15 ? 20.17 : T > 19.45 ? 19.47 : 19.05, flash: T > 20.17 && T < 20.35 ? .5 : 0, flashColor: '210,225,255', vignette: .35 };
  } };
});
// 12 Finn still has one newspaper left, for the ringmaster at the circus – close on the paper, then circus tent far away
S(21.10, 24.13, () => {
  const sh = stormShell({ sky: 0x4b5670 }); const { scene } = sh; ground(scene, 0x4f8f48, 1400); patch(scene, 0, 8, 1400, 14, 0x3e434d); cityGrid(scene, 12, -90, 90, -20, 4, 16, 10, 20); const rn = rain(scene, 280, 60, 46); sky(scene, 16, 50, 0x3b4258, 12);
  tent(scene, 10, 110, 1.6); tracks(scene, 900, 80); const f = finn('determined'); f.g.position.set(0, 0, 12); scene.add(f.g); const pa = new THREE.Group(); f.g.add(pa); const p = paper(pa, 2.2, 2.9, 'STORM\nTODAY!'); pa.position.set(0, 4.8, 1.6);
  const u = umbrella('#e94b3c', '#ffffff'); u.userData.open(0); u.position.set(1.95, 1.2, .3); u.rotation.x = .1; f.g.add(u);
  return { ...sh, update(T) {
    rn(T, 0, 0, 10); idlePose(f, T, .3); f.armL.rotation.x = -1.5; f.armR.rotation.x = -.2; const sw = T > 22.6; f.g.rotation.y = sw ? Math.PI : 0; pa.position.set(sw ? .4 : 0, sw ? 5.8 : 4.8, 1.6); p.rotation.y = 0;
    if (!sw) { const k = ease(seg(T, 21.1, 22.6)); look(sh.camera, lerp(-2, -1, k), 5.6, lerp(21, 18.5, k), 0, 5.2, 12, 0, T); }
    else { const k = ease(seg(T, 22.6, 24.13)); look(sh.camera, lerp(-3, -2, k), lerp(7.5, 9, k), lerp(6, 4, k), 6, lerp(8, 10, k), 100, 0, T); }
    sh.focus(0, 0, 12);
    return { popups: P(T, 21.53, 'ONE NEWSPAPER LEFT', '#ffffff', .13, true, 1.2).concat(P(T, 22.73, 'FOR THE RINGMASTER!', '#ffd23a', .13, true)), punch: T > 22.7 ? 22.73 : 21.53 };
  } };
});
// 13 He opens his umbrella… – low angle, the canopy snaps open, wind
S(24.13, 25.47, () => {
  const sh = stormShell({ fog: null }); const { scene } = sh; ground(scene, 0x3e434d, 600); cityGrid(scene, 13, -60, 60, -70, -20, 16); sky(scene, 16, 40, 0x3b4258, 13); const rn = rain(scene, 280, 50, 40);
  const f = finn('determined'); const u = withUmb(f); scene.add(f.g);
  return { ...sh, update(T) {
    rn(T, 0, 0, 0); holdPose(f, T); const k = easeOut(seg(T, 24.6, 24.9)); u.userData.open(k); u.rotation.z = Math.sin(T * 9) * .08 * k;
    look(sh.camera, lerp(3, 4, seg(T, 24.13, 25.47)), 1.5, 9, 1, 6.5, 0, shake(T, 24.6, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 24.15, 'HE OPENS IT...', '#ffffff', .13, true), punch: 24.6, vignette: .4 };
  } };
});
// 14 WHOOSH! – Finn rockets straight up out of frame, rain streaks
S(25.47, 26.20, () => {
  const sh = stormShell({ fog: null }); const { scene } = sh; ground(scene, 0x3e434d, 600); cityGrid(scene, 14, -60, 60, -70, -20, 16, 16, 34); sky(scene, 16, 60, 0x3b4258, 14); const rn = rain(scene, 300, 50, 60);
  const f = finn('shock'); withUmb(f); scene.add(f.g); const pf = puff(scene, 0xdde6f0);
  return { ...sh, update(T) {
    const t = T - 25.47; f.g.position.set(0, t * 30 + t * t * 30, 0); floatPose(f, T * 2, 1.5); rn(T, 0, 0, 0); pf(t, V(0, .6, 0), 1.2);
    look(sh.camera, 7, 2, 12, 0, lerp(6, 22, easeOut(seg(T, 25.47, 26.2))), 0, shake(T, 25.47, .5, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, 25.49, 'WHOOSH!', '#4fc3ff', .13, true), punch: 25.49, speed: 1, flash: t < .08 ? .3 : 0 };
  } };
});
// 15 CTA 1 – Finn in the sky points at the viewer: Comment "FLY"
S(26.20, 28.33, () => {
  const sh = stormShell({ fog: [60, 260] }); const { scene } = sh; ground(scene, 0x4f7f48, 1400); cityGrid(scene, 15, -120, 120, -100, 40, 16); sky(scene, 16, 55, 0x4e5672, 15); const rn = rain(scene, 260, 40, 40);
  const f = finn('grin'); const u = withUmb(f); scene.add(f.g);
  return { ...sh, update(T) {
    f.g.position.set(0, 40 + Math.sin(T * 2.5) * .5, 0); floatPose(f, T, .5); f.armL.rotation.x = -1.6; f.armL.rotation.z = -.2; u.rotation.z = Math.sin(T * 4) * .1; rn(T, 0, 40, 0);
    const k = ease(seg(T, 26.2, 28.33)); look(sh.camera, lerp(-3, -1, k), 44, lerp(13, 11, k), 0, 44.5, 0, 0, T); sh.focus(0, 40, 0);
    return { cta: { kind: 'comment', t0: 26.22, text: 'COMMENT "FLY"', sub: 'would you open it?' }, popups: P(T, 26.22, 'COMMENT "FLY"!', '#4fc3ff', .13, true), punch: 26.22 };
  } };
});
// 16 Finn shoots over the rooftops! – fast tracking shot just above the roofs
S(28.33, 29.93, () => {
  const sh = stormShell({ fog: [60, 240] }); const { scene } = sh; ground(scene, 0x4f7f48, 1400); cityGrid(scene, 16, -40, 200, -40, 40, 15, 14, 22); sky(scene, 14, 60, 0x4e5672, 16, 400); const rn = rain(scene, 260, 60, 40);
  const f = finn('grin'); withUmb(f); scene.add(f.g);
  return { ...sh, update(T) {
    const x = (T - 28.33) * 26; f.g.position.set(x, 26 + Math.sin(T * 5) * 1.2, 0); f.g.rotation.set(0, -HALF * .7, -.25); floatPose(f, T * 1.5); rn(T, x, 25, 0);
    look(sh.camera, x - 10, 30, 9, x + 2, 28, 0, .1, T); sh.focus(x, 20, 0);
    return { popups: P(T, 28.35, 'FINN SHOOTS...', '#ffffff', .13, true, .85).concat(P(T, 29.20, 'OVER THE ROOFTOPS!', '#ffd23a', .13, true)), punch: T > 29.18 ? 29.2 : 28.35, speed: .7 };
  } };
});
// 17 He dodges a church bell – swinging bell in an open tower, Finn swerves
S(29.93, 31.00, () => {
  const sh = stormShell(); const { scene } = sh; ground(scene, 0x4f7f48, 1400); cityGrid(scene, 17, -100, 100, -90, -20, 16); sky(scene, 14, 60, 0x4e5672, 17); const rn = rain(scene, 240, 50, 40);
  const tw = new THREE.Group(); scene.add(tw); box(tw, 10, 26, 10, 0xe8d8b8, 0, 13, -4, .2); [[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(([x, z]) => box(tw, 1.4, 8, 1.4, 0xe8d8b8, x, 30, z, .1)); box(tw, 11, 1, 11, 0xd6332f, 0, 34.5, 0, .1); const rf = new THREE.Mesh(new THREE.ConeGeometry(7.6, 8, 4), M(0xd6332f)); rf.position.y = 39; rf.rotation.y = Math.PI / 4; tw.add(rf);
  const piv = new THREE.Group(); piv.position.set(0, 33.5, 0); tw.add(piv); const bel = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 3, 4.4, 18), M(0xffc531, { metalness: .5, roughness: .3 })); bel.position.y = -2.6; piv.add(bel);
  const f = finn('shock'); withUmb(f); scene.add(f.g);
  return { ...sh, update(T) {
    rn(T, 0, 25, 0); const sw = Math.sin((T - 29.93) * 6) * .9; piv.rotation.z = sw; const t = seg(T, 29.93, 31.0); f.g.position.set(lerp(-16, 16, t), 26 + Math.sin(t * Math.PI) * 4, 7); f.g.rotation.set(0, -HALF * .6, -.35 * Math.sin(t * Math.PI)); floatPose(f, T * 1.5);
    look(sh.camera, lerp(-6, 6, t), 26, 30, 0, 29, 0, shake(T, 30.5, .3, .4), T); sh.focus(0, 25, 0);
    return { popups: P(T, 30.50, 'CHURCH BELL!', '#ffc531', .13, true), punch: 30.5 };
  } };
});
// 18 …a flying trampoline – a trampoline tumbles toward him, he ducks under it
S(31.00, 31.93, () => {
  const sh = stormShell(); const { scene } = sh; ground(scene, 0x4f7f48, 1400); cityGrid(scene, 18, -100, 100, -90, -10, 16); sky(scene, 14, 60, 0x4e5672, 18); const rn = rain(scene, 240, 50, 40);
  const tr = new THREE.Group(); scene.add(tr); const mat = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, .2, 24), M(0x111111)); tr.add(mat); const rim = new THREE.Mesh(new THREE.TorusGeometry(3.6, .35, 8, 24), M(0x2f7bd8)); rim.rotation.x = HALF; tr.add(rim); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; box(tr, .3, 2, .3, 0x9aa0a8, Math.cos(a) * 3.3, -1, Math.sin(a) * 3.3, .05); }
  const f = finn('shock'); withUmb(f); scene.add(f.g);
  return { ...sh, update(T) {
    rn(T, 0, 25, 0); const t = T - 31.0; tr.position.set(12 - t * 22, 31.5 - t * 2, 3); tr.rotation.set(t * 5, t * 3, t * 4); f.g.position.set(0, 26 - Math.sin(seg(T, 31.0, 31.9) * Math.PI) * 3, 0); f.g.rotation.y = -.4; floatPose(f, T * 2); f.armL.rotation.z = -2.4;
    look(sh.camera, 4, 29, 19, 1, 29, 0, .08, T); sh.focus(0, 25, 0);
    return { popups: P(T, 31.10, 'FLYING TRAMPOLINE!', '#4fc3ff', .13, true), punch: 31.1 };
  } };
});
// 19 …and a very angry seag– seagull! – an angry seagull chases and pecks at Finn
S(31.93, 34.50, () => {
  const sh = stormShell(); const { scene } = sh; ground(scene, 0x4f7f48, 1400); cityGrid(scene, 19, -60, 200, -90, 30, 16); sky(scene, 14, 60, 0x4e5672, 19, 400); const rn = rain(scene, 240, 50, 40);
  const f = finn('shock'); withUmb(f); scene.add(f.g); const gull = bird(0xffffff, 2.2, true); scene.add(gull); const fe = puff(scene, 0xffffff, 10);
  return { ...sh, update(T) {
    const x = (T - 31.93) * 12; rn(T, x, 25, 0); f.g.position.set(x, 30 + Math.sin(T * 5) * .8, 0); f.g.rotation.set(0, -HALF * .8, -.2); floatPose(f, T * 2); f.armL.rotation.z = -2.2 - Math.sin(T * 14) * .4;
    const peck = Math.max(0, Math.sin((T - 31.93) * 7)) * 2; gull.position.set(x - 5 + peck, 36 + Math.sin(T * 6) * .6, 0); gull.userData.up(T); gull.rotation.z = -.2;
    fe((T - 33.67) % .9, V(x - 1, 35, 0), .6);
    const sw = T > 33.67; look(sh.camera, sw ? x + 9 : x - 4, sw ? 33 : 34, sw ? 10 : 18, x - 1.5, 34, 0, shake(T, 33.67, .3, .4), T); sh.focus(x, 30, 0);
    return { popups: P(T, 32.27, 'A VERY ANGRY...', '#ffffff', .13, true, 1.4).concat(P(T, 33.67, 'SEAGULL!!', '#ff5f5f', .13, true)), punch: T > 33.65 ? 33.67 : 32.27, speed: .3 };
  } };
});
// 20 Lightning cracks the clouds – huge bolt right beside Finn
S(34.50, 36.20, () => {
  const sh = stormShell({ sky: 0x2e3448, fog: [50, 220] }); const { scene } = sh; ground(scene, 0x3f6f3a, 1400); cityGrid(scene, 20, -100, 100, -90, 10, 16); sky(scene, 22, 46, 0x2b3045, 20); const rn = rain(scene, 300, 50, 40);
  const f = finn('shock'); withUmb(f); scene.add(f.g); const bl = bolt(scene, 60); bl.position.set(-6, 80, -6); const bl2 = bolt(scene, 50); bl2.position.set(10, 75, -20); const lt = new THREE.PointLight(0xcfe0ff, 0, 120); lt.position.set(-6, 40, 0); scene.add(lt);
  return { ...sh, update(T) {
    rn(T, 0, 25, 0); f.g.position.set(0, 30, 0); f.g.rotation.y = .3; floatPose(f, T * 2, 1.4); const on = (T > 34.55 && T < 34.85) || (T > 35.27 && T < 35.45); bl.visible = on; bl2.visible = T > 35.27 && T < 35.45; lt.intensity = on ? 400 : 0;
    look(sh.camera, lerp(8, 6, seg(T, 34.5, 36.2)), 31, 18, -1, 36, 0, shake(T, 34.55, .5, .7) + shake(T, 35.27, .3, .4), T); sh.focus(0, 30, 0);
    return { popups: P(T, 34.52, 'LIGHTNING!', '#fff6a0', .13, true), punch: T > 35.25 ? 35.27 : 34.52, flash: on ? .55 : 0, flashColor: '220,230,255', vignette: .35 };
  } };
});
// 21 …and his umbrella starts to rip! – canopy tears, pieces fly away
S(36.20, 37.20, () => {
  const sh = stormShell({ fog: null }); const { scene } = sh; sky(scene, 20, 36, 0x2b3045, 21, 160); const rn = rain(scene, 260, 40, 40);
  const f = finn('shock'); const u = withUmb(f); scene.add(f.g); const r = rng(6); const bits = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), M(i % 2 ? 0xe94b3c : 0xffffff, { side: THREE.DoubleSide })); scene.add(m); bits.push({ m, v: V((r() - .5) * 10, 2 + r() * 6, (r() - .5) * 8) }); }
  return { ...sh, update(T) {
    rn(T, 0, 30, 0); f.g.position.set(0, 30, 0); f.g.rotation.y = .4; floatPose(f, T * 2, 1.4); const t = T - 36.73; u.rotation.z = Math.sin(T * 18) * .25 * (t > 0 ? 1 : .4); u.userData.can.scale.set(1, t > 0 ? .8 : 1, t > 0 ? .75 : 1);
    bits.forEach(({ m, v }) => { m.visible = t > 0; m.position.set(1.95 + v.x * t, 34.9 + v.y * t, v.z * t); m.rotation.set(t * 6, t * 4, t * 7); });
    look(sh.camera, 4, 32.5, 9, 1.5, 34.5, 0, shake(T, 36.73, .3, .4), T); sh.focus(0, 30, 0);
    return { popups: P(T, 36.22, 'IT STARTS...', '#ffffff', .13, true, .5).concat(P(T, 36.73, 'TO RIP!!', '#ff2d55', .13, true)), punch: T > 36.7 ? 36.73 : 36.22 };
  } };
});
// 22 Down below, the circus train is racing toward the tunnel – top-down chase view
S(37.20, 39.93, () => {
  const sh = stormShell({ sky: 0x4b5670, fog: [80, 320], shadow: 60 }); const { scene } = sh; ground(scene, 0x4f8f48, 1400); tracks(scene, 900, 0); tunnel(scene, 70, 0); const tn = train(scene, { n: 4, cannonCar: 1 }); const rn = rain(scene, 280, 70, 50); for (let i = 0; i < 12; i++) tree(scene, -120 + i * 18, (i % 2 ? 14 : -14), 0x3f9f4a, 1);
  const f = finn('shock'); withUmb(f); scene.add(f.g);
  return { ...sh, update(T) {
    const t = T - 37.2; const x = -30 + t * 14; tn.position.x = x; tn.userData.up(T); f.g.position.set(x - 8, 28, 4); f.g.rotation.y = .5; floatPose(f, T * 2, 1.2); rn(T, x, 20, 0);
    const sw = T > 38.6; if (!sw) look(sh.camera, x - 22, 40, 30, x - 6, 10, 0, 0, T); else look(sh.camera, x - 24, 34, 4, x + 20, 4, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 37.93, 'CIRCUS TRAIN!', '#ffd23a', .13, true, 1.47).concat(P(T, 39.40, 'THE TUNNEL!', '#ff5f5f', .13, true)), punch: T > 39.38 ? 39.4 : T > 38.58 ? 38.6 : 37.93, speed: .3 };
  } };
});
// 23 CTA 2 – Finn dangles from his torn umbrella above the train and looks at the viewer: Follow now
S(39.93, 42.33, () => {
  const sh = stormShell({ sky: 0x4b5670, fog: [80, 320], shadow: 60 }); const { scene } = sh; ground(scene, 0x4f8f48, 1400); tracks(scene, 900, 0); const tn = train(scene, { n: 4, cannonCar: 1 }); const rn = rain(scene, 260, 50, 40);
  const f = finn('grin'); const u = withUmb(f); u.userData.can.scale.set(1, .8, .75); scene.add(f.g);
  return { ...sh, update(T) {
    const x = (T - 39.93) * 14; tn.position.x = x - 10; tn.userData.up(T); f.g.position.set(x, 22, 4); f.g.rotation.y = .2; floatPose(f, T, .6); f.armL.rotation.x = -1.6; f.armL.rotation.z = -.2; u.rotation.z = Math.sin(T * 12) * .15; rn(T, x, 20, 0);
    const k = ease(seg(T, 39.93, 42.33)); look(sh.camera, x - 1, lerp(25, 27, k), lerp(16, 14, k), x, 25, 4, 0, T); sh.focus(x, 10, 0);
    return { cta: { kind: 'follow', t0: 39.95, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 39.95, 'FOLLOW NOW!', '#ff2d55', .13, true), punch: 39.95 };
  } };
});
// 24 Finn closes the umbrella… and falls – top-down, he snaps it shut and drops toward the train
S(42.33, 44.90, () => {
  const sh = stormShell({ sky: 0x4b5670, fog: [80, 320], shadow: 60 }); const { scene } = sh; ground(scene, 0x4f8f48, 1400); tracks(scene, 900, 0); const tn = train(scene, { n: 4, cannonCar: 1 }); const rn = rain(scene, 260, 50, 60);
  const f = finn('determined'); const u = withUmb(f); scene.add(f.g);
  return { ...sh, update(T) {
    const x = (T - 42.33) * 14; tn.position.x = x - 20; tn.userData.up(T); rn(T, x, 30, 0); const ck = easeOut(seg(T, 42.6, 43.4)); u.userData.open(1 - ck); const fall = Math.max(0, T - 44.2);
    f.g.position.set(x, 34 - fall * fall * 20 - fall * 8, 0); f.setFace(T > 44.2 ? 'shock' : 'determined'); if (T > 44.2) { floatPose(f, T * 3, 1.5); f.armL.rotation.z = -2.6; } else holdPose(f, T);
    if (T < 44.2) look(sh.camera, x + 5, 36, 10, x, 36.5, 0, 0, T); else look(sh.camera, x + 1, 46, 3, x, 20, 0, shake(T, 44.2, .2, .4), T); sh.focus(x, 10, 0);
    return { popups: P(T, 42.35, 'HE CLOSES IT...', '#ffffff', .13, true, 1.85).concat(P(T, 44.20, 'AND FALLS!', '#ff5f5f', .13, true)), punch: T > 44.18 ? 44.2 : 42.35, speed: T > 44.2 ? .8 : 0, vignette: T < 44.2 ? .3 : 0 };
  } };
});
// 25 Ten floors… five… – falling past a tall tower with floor numbers
S(44.90, 46.67, () => {
  const sh = makeShell({ sky: 0x4b5670, fog: [80, 300], sun: 1.4, hemi: 1.0, shadowSize: 30 }); const { scene } = sh; ground(scene, 0x4f8f48, 1400); const ss = floorWall(scene, -9, -4, 12, 0xcdb4db); const rn = rain(scene, 260, 40, 50);
  const f = finn('shock'); const u = umbrella(); u.userData.open(0); u.position.set(1.95, 5, 0); f.g.add(u); scene.add(f.g);
  return { ...sh, update(T) {
    const t = seg(T, 44.9, 46.67); const y = lerp(38, 10, t); f.g.position.set(1, y, 2); f.g.rotation.set(Math.sin(T * 3) * .3, .5, Math.sin(T * 4) * .3); floatPose(f, T * 3, 1.5); f.armL.rotation.z = -2.6; f.armR.rotation.z = 2.6; rn(T, 0, y, 0);
    ss.forEach((s, i) => { const hl = (i === 9 && T < 45.87) || (i === 4 && T >= 45.87); s.scale.setScalar(hl ? 1.6 : 1); });
    look(sh.camera, 14, y + 3, 14, 0, y + 1, 0, .15, T); sh.focus(0, y, 0);
    return { popups: P(T, 44.92, 'TEN FLOORS...', '#ffffff', .13, true, .95).concat(P(T, 45.87, 'FIVE...', '#ffd23a', .13, true)), punch: T > 45.85 ? 45.87 : 44.92, speed: .9 };
  } };
});
// 26 BOOM! – he slams into the cannon on the circus train, smoke and stars
S(46.67, 47.33, () => {
  const sh = stormShell({ sky: 0x4b5670, fog: [80, 320], shadow: 40 }); const { scene } = sh; ground(scene, 0x4f8f48, 1400); tracks(scene, 900, 0); const tn = train(scene, { n: 3, cannonCar: 0 }); const pf = puff(scene, 0xeeeeee, 18); const bu = burst(scene, 0xffd23a); const sp = sparks(scene, 30);
  const f = finn('shock'); scene.add(f.g);
  return { ...sh, update(T) {
    tn.userData.up(T); const cx = tn.userData.cars[0].position.x; const t = T - 46.67; const land = 46.8; f.g.visible = T < land; f.g.position.set(cx + 2, lerp(14, 8, seg(T, 46.67, land)), 0); f.g.rotation.x = Math.PI;
    pf(T - land, V(cx + 2.5, 8, 0), 1.3); bu(T - land, V(cx + 2.5, 9, 0), sh.camera, 2); sp(T - land, V(cx + 2.5, 8, 0));
    look(sh.camera, cx + 14, 9, 14, cx + 1, 5.5, 0, shake(T, land, .7, .5), T); sh.focus(cx, 0, 0);
    return { popups: P(T, 46.69, 'BOOM!', '#ffffff', .13, true), punch: 46.69, flash: t > .1 && t < .22 ? .5 : 0, flashColor: '255,230,150' };
  } };
});
// 27 He lands right inside the clown's cannon – only his legs stick out, the clown stares, holding a match
S(47.33, 49.17, () => {
  const sh = stormShell({ sky: 0x5a6680, fog: [80, 320], shadow: 30 }); const { scene } = sh; ground(scene, 0x4f8f48, 1400); tracks(scene, 900, 0); const tn = train(scene, { n: 3, cannonCar: 0 }); const rn = rain(scene, 200, 40, 30);
  const cl = clown('shock'); scene.add(cl.g); const legs = new THREE.Group(); const can = tn.userData.cars[0].userData.cannon; can.userData.brl.add(legs); legs.position.y = 6.2; box(legs, .45, 1.6, .45, 0x3b5bdb, -.3, .6, 0, .1); box(legs, .45, 1.6, .45, 0x3b5bdb, .3, .6, 0, .1); box(legs, .5, .4, .6, 0xe94b3c, -.3, 1.5, .1, .1); box(legs, .5, .4, .6, 0xe94b3c, .3, 1.5, .1, .1);
  const mt = new THREE.Group(); cl.armR.add(mt); mt.position.set(0, -2, .3); box(mt, .12, 1, .12, 0xc8963e, 0, 0, 0, .02); const fl = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffa21a, emissive: 0xff7a00, emissiveIntensity: 2 })); fl.position.y = -.6; mt.add(fl);
  return { ...sh, update(T) {
    const x = (T - 47.33) * 6; tn.position.x = x; tn.userData.up(T); const cx = x + tn.userData.cars[0].position.x; rn(T, cx, 0, 0); legs.rotation.z = Math.sin(T * 14) * .25; legs.children.forEach((l, i) => l.rotation.x = Math.sin(T * 16 + i) * .4);
    cl.g.position.set(cx - 3.6, 2.4, 2.6); cl.g.rotation.y = .8; idlePose(cl, T, .3); cl.armR.rotation.x = -1.4; fl.scale.setScalar(1 + Math.sin(T * 30) * .2);
    const k = ease(seg(T, 47.33, 49.17)); look(sh.camera, cx + lerp(3, 1, k), lerp(9, 10, k), lerp(20, 18, k), cx - .5, 7.5, 0, 0, T); sh.focus(cx, 0, 0);
    return { popups: P(T, 47.35, 'RIGHT INSIDE...', '#ffffff', .13, true, 1.05).concat(P(T, 48.40, "THE CLOWN'S CANNON!", '#ff8fe0', .13, true)), punch: T > 48.38 ? 48.4 : 47.35 };
  } };
});
// 28 …and the cannon fires him straight into the ringmaster's hands! – arc to the circus tent
S(49.17, 51.87, () => {
  const sh = makeShell({ sky: 0x8aa6c4, fog: [90, 360], sun: 1.9, hemi: 1.15, shadowSize: 50 }); const { scene } = sh; ground(scene, 0x4f8f48, 1400); tracks(scene, 900, 0); const tn = train(scene, { n: 3, cannonCar: 0 }); tent(scene, 60, -30, 1.2); const rm = ringmaster('shock'); rm.g.position.set(60, 0, -14); rm.g.rotation.y = -.6; scene.add(rm.g);
  const f = finn('grin'); scene.add(f.g); const pf = puff(scene, 0xffffff, 18); const bu = burst(scene, 0xff5f5f);
  return { ...sh, update(T) {
    tn.userData.up(T); const cx = tn.userData.cars[0].position.x; const tf = 49.77; const t = seg(T, tf, 51.4); const s0 = V(cx + 2.8, 8.5, 0), s1 = V(58.8, 3.5, -12.5);
    f.g.visible = T > tf; f.g.position.set(lerp(s0.x, s1.x, t), lerp(s0.y, s1.y, t) + Math.sin(t * Math.PI) * 22, lerp(s0.z, s1.z, t)); f.g.rotation.set(0, -.8, T < 51.4 ? -t * 6.3 : 0); if (T < 51.4) { floatPose(f, T * 3); f.armR.rotation.z = 2.8; f.armL.rotation.z = -2.8; } else { resetPose(f); f.g.position.y = 4.6; }
    pf(T - tf, s0, 1.4); bu(T - tf, V(cx + 3, 9.5, 0), sh.camera, 1.6); idlePose(rm, T, .3); rm.armL.rotation.x = -1.4; rm.armR.rotation.x = -1.4; rm.setFace(T > 51.4 ? 'grin' : 'shock');
    const lx = T > tf ? lerp(f.g.position.x, 58, seg(T, 51.0, 51.6)) : cx + 3; const ly = T > tf ? Math.max(7, f.g.position.y + 1) : 8; look(sh.camera, lx - 4, ly + 2, 16, lx, ly, -8, shake(T, tf, .4, .4), T); sh.focus(30, 0, -6);
    return { popups: P(T, 49.19, 'THE CANNON...', '#ffffff', .13, true, .58).concat(P(T, 49.77, 'FIRES!!', '#ff5f5f', .13, true, 1.03)).concat(P(T, 50.80, 'RINGMASTER!', '#ffd23a', .13, true)), punch: T > 50.78 ? 50.8 : T > 49.75 ? 49.77 : 49.19, flash: T > 49.77 && T < 49.9 ? .4 : 0, flashColor: '255,200,120' };
  } };
});
// 29 The newspaper is delivered! – ringmaster holds up the paper, clowns cheer, confetti
S(51.87, 53.40, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 360], sun: 2.3, hemi: 1.2, shadowSize: 40 }); const { scene } = sh; ground(scene, 0x5bbf4a, 1400); tent(scene, 0, -20, 1.2); const rm = ringmaster('grin'); rm.g.position.set(-2, 0, -2); scene.add(rm.g); const f = finn('grin'); f.g.position.set(3, 0, -1); f.g.rotation.y = -.3; scene.add(f.g);
  const pa = new THREE.Group(); scene.add(pa); paper(pa, 3, 4, 'STORM\nTODAY!'); const cf = confettiSystem(scene, 50, V(0, 12, -2)); const cls = [0, 1, 2].map(i => { const c = clown('grin'); c.g.position.set(-10 + i * 3.5 + (i > 1 ? 13 : 0), 0, -6); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    cheerPose(f, T); idlePose(rm, T, .3); rm.armL.rotation.z = -2.7; rm.armR.rotation.z = 2.7; pa.position.set(-2, 9.4 + Math.sin(T * 6) * .2, -1.4); cls.forEach((c, i) => cheerPose(c, T + i)); cf((T - 52.2) % 2.2);
    const k = ease(seg(T, 51.87, 53.4)); look(sh.camera, lerp(-4, 2, k), 7, lerp(20, 17, k), 0, 6.5, -2, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 52.73, 'DELIVERED!', '#3dd16b', .13, true), punch: 52.73 };
  } };
});
// 30 But wait… look at the headline. – slow push-in on the paper in the ringmaster's hands
S(53.40, 55.43, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 360], sun: 2.3, hemi: 1.2, shadowSize: 30 }); const { scene } = sh; ground(scene, 0x5bbf4a, 1400); tent(scene, 0, -26, 1.2); const rm = ringmaster('shock'); rm.g.position.set(0, 0, 0); scene.add(rm.g);
  const pa = new THREE.Group(); scene.add(pa); paper(pa, 2.4, 3.2, 'WEATHERMAN\nSELLS 1,000,000\nUMBRELLAS'); pa.position.set(0, 5.4, 1.6);
  return { ...sh, update(T) {
    idlePose(rm, T, .2); rm.armL.rotation.x = -1.3; rm.armR.rotation.x = -1.3; const k = ease(seg(T, 53.4, 55.43)); look(sh.camera, 0, lerp(7, 5.6, k), lerp(14, 5.2, k), 0, lerp(6.2, 5.4, k), 1.6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 53.42, 'BUT WAIT...', '#ffffff', .13, true, .78).concat(P(T, 54.20, 'LOOK AT THE HEADLINE!', '#ffd23a', .13, true)), punch: T > 54.18 ? 54.2 : 53.42, vignette: .4 };
  } };
});
// 31 Weatherman sells one million umbrellas – the headline fills the frame
S(55.43, 57.65, () => {
  const sh = makeShell({ sky: 0x222831, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 10 }); const { scene } = sh; const pa = new THREE.Group(); scene.add(pa); paper(pa, 6, 8, 'WEATHERMAN\nSELLS 1,000,000\nUMBRELLAS'); const sp = sparks(scene, 24, [0xffd23a, 0xffffff], 4);
  return { ...sh, update(T) {
    pa.rotation.z = Math.sin(T * 1.5) * .03; const k = ease(seg(T, 55.43, 57.65)); look(sh.camera, 0, lerp(.8, 1.4, k), lerp(10.5, 8.2, k), 0, lerp(.8, 1.6, k), 0, shake(T, 56.33, .1, .3), T); sp(T - 56.33, V(0, 1, .5)); sh.focus(0, 0, 0);
    return { popups: P(T, 56.33, '1 MILLION UMBRELLAS?!', '#ff5f5f', .87, true), punch: 56.33, vignette: .3 };
  } };
});
// 32 The weatherman makes the storms himself, just to sell more umbrellas! – rooftop storm machine, umbrella stand, money
S(57.65, 60.70, () => {
  const sh = stormShell({ sky: 0x5a6680, fog: [80, 300], shadow: 30 }); const { scene } = sh; ground(scene, 0x4f8f48, 1400); cityGrid(scene, 32, -100, 100, -100, -30, 16); box(scene, 40, 20, 30, 0x34495e, 0, 10, -6, .2); const tv = sign('WEATHER TV', 14, 3, '#2f7bd8', '#ffffff'); tv.position.set(0, 16, 9.2); scene.add(tv);
  const mc = new THREE.Group(); scene.add(mc); mc.position.set(-5, 20, -8); box(mc, 6, 5, 5, 0x9aa0a8, 0, 2.5, 0, .3); const fan = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.4, 2.6, 16), M(0x555b66)); fan.position.y = 6.2; mc.add(fan); box(mc, 2.2, 1, .2, M(0x3cff8a, { emissive: 0x2aff7a, emissiveIntensity: 1 }), 0, 3.5, 2.55, .05); const ms = sign('STORM 3000', 5, 1.2, '#d6332f', '#ffffff'); ms.position.set(0, 1.4, 2.6); mc.add(ms);
  const cl = []; for (let i = 0; i < 5; i++) cl.push(cloud(scene, 0, 0, 0, .8, 0x3b4258)); const wm = weatherman('grin'); wm.g.position.set(3, 20, -2); scene.add(wm.g);
  const st = new THREE.Group(); scene.add(st); st.position.set(9, 20, 0); box(st, 4, 3, 2.5, 0x6d4c41, 0, 1.5, 0, .1); for (let i = 0; i < 5; i++) { const u = umbrella(pick(['#e94b3c', '#2f7bd8', '#3dd16b', '#ff5fa2', '#ffd23a']), '#ffffff', .55); u.userData.open(0); u.position.set(-1.5 + i * .75, 2.2, 0); st.add(u); } const pr = sign('UMBRELLAS $99', 6, 1.6, '#ffd23a', '#d6332f'); pr.position.set(0, 4.6, 0); st.add(pr);
  const r = rng(32); const cash = []; for (let i = 0; i < 18; i++) { const m = box(scene, 1, .05, .5, 0x3dd16b, 0, 0, 0, .02); cash.push({ m, ph: r(), x: (r() - .5) * 14, z: (r() - .5) * 8, s: r() * 6 }); }
  return { ...sh, update(T) {
    fan.rotation.y = T * 10; cl.forEach((c, i) => { const u = ((T * .6) + i / 5) % 1; c.position.set(-5 + u * 8, 27 + u * 18, -8 - u * 10); c.scale.setScalar(.6 + u * 2.4); }); cheerPose(wm, T); wm.armR.rotation.z = 2.2;
    cash.forEach(c => { const u = ((T * .5) + c.ph) % 1; c.m.position.set(6 + c.x, 30 - u * 12, c.z); c.m.rotation.set(T * c.s, c.s, T); });
    const sw = T > 59.2; if (!sw) { const k = ease(seg(T, 57.65, 59.2)); look(sh.camera, lerp(-18, -8, k), lerp(34, 30, k), lerp(34, 26, k), 1, 25, -4, 0, T); } else { const k = ease(seg(T, 59.2, 60.7)); look(sh.camera, lerp(9, 7, k), 25.5, lerp(10, 8, k), 3, 25.2, -2, 0, T); }
    sh.focus(0, 20, -4);
    return { popups: P(T, 57.67, 'THE WEATHERMAN', '#ffffff', .13, true, .8).concat(P(T, 58.47, 'MAKES THE STORMS!', '#ff5f5f', .13, true, 1.1)).concat(P(T, 59.57, 'TO SELL UMBRELLAS!', '#ffd23a', .13, true)), punch: T > 59.55 ? 59.57 : T > 58.45 ? 58.47 : 57.67, vignette: .25 };
  } };
});
// 33 Should Finn tell the whole town? – Finn holds up the paper, looks at the viewer, weather tower behind
S(60.70, 63.30, () => {
  const { sh, scene } = street({ seed: 33, sky: 0x9fd6f7, sun: 2.3 }); const f = finn('determined'); f.g.position.set(0, 0, 4); scene.add(f.g); const pa = new THREE.Group(); f.g.add(pa); paper(pa, 2.4, 3.2, 'WEATHERMAN\nSELLS 1,000,000\nUMBRELLAS'); pa.position.set(-1.6, 5.2, 1.4); pa.rotation.y = .25;
  const u = umbrella('#e94b3c', '#ffffff'); u.userData.open(0); u.position.set(2.2, 1, 0); u.rotation.z = -.2; f.g.add(u);
  return { ...sh, update(T) {
    idlePose(f, T, .4); f.armL.rotation.x = -1.6; f.armR.rotation.x = -.2; const k = ease(seg(T, 60.7, 63.3)); look(sh.camera, lerp(2, 0, k), 7.2, lerp(18, 15, k), -.3, 7.0, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 60.72, 'SHOULD FINN', '#ffffff', .13, true, .7).concat(P(T, 61.43, 'TELL THE TOWN?', '#ffd23a', .13, true)), punch: T > 61.4 ? 61.43 : 60.72 };
  } };
});
// 34 end – sunny sky over the circus, Finn floats with his patched umbrella, end card
S(63.30, 66.0, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 360], sun: 2.4, hemi: 1.25, shadowSize: 40 }); const { scene } = sh; ground(scene, 0x5bbf4a, 1400); tent(scene, 0, -30, 1.3); cityGrid(scene, 34, -120, 120, -120, -60, 16);
  const f = finn('grin'); withUmb(f); scene.add(f.g); const cf = confettiSystem(scene, 50, V(0, 16, -10)); const rb = []; const RC = [0xff4f4f, 0xffa21a, 0xffe14d, 0x3dd16b, 0x4fc3ff, 0x8e44ad]; RC.forEach((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(60 - i * 2, 1, 8, 48, Math.PI), M(c, { emissive: c, emissiveIntensity: .3 })); m.position.set(0, 0, -110); scene.add(m); });
  return { ...sh, update(T) {
    f.g.position.set(Math.sin(T * .8) * 3, 14 + Math.sin(T * 2) * .6, 0); floatPose(f, T, .5); f.armL.rotation.z = -2.5 - Math.sin(T * 10) * .3; cf((T - 63.3) % 2.2);
    const k = ease(seg(T, 63.3, 66)); look(sh.camera, lerp(-6, 6, k), 14, 30, 0, 14, -10, 0, T); sh.focus(0, 0, -10);
    return { endcard: T - 63.5, punch: 63.32 };
  } };
});
