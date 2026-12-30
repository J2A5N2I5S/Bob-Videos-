// RC60 – In a town where every time you hiccup, gravity flips for everyone around you (mailman's letters rain up into the clouds, a kid's pool water flies away like a giant jelly, Grandpa sleeps on the ceiling; shy waiter Ben carries the most expensive soup at the mayor's rooftop dinner – HIC! – soup, cakes and guests fall into the sky, the mayor's golden crown drifts toward the moon; Ben jumps off the roof onto the bottom of a floating bus, runs the upside-down street, jumps lamp to lamp, catches a flying grandma, HIC – everything flips again; he grabs the crown, holds his breath, the hiccups stop, everyone falls softly into the rooftop pool – twist: the mayor goes HIC, he had hiccups all night and started it all, now the whole city is in the sky). Timed to rc60/words.json (voice atempo 1.22)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, sign, ground, patch, vehicle, makeShell, look, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2, PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const roll = (cam, a) => cam.rotateZ(a);

// ---------- characters ----------
function ben(f = 'happy') { const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, vest: 0x1d1f26, sleeve: 0xffffff, pants: 0x1d1f26, hair: 'side', hairColor: 0x5a3825, face: f, shoes: 0x111111 }); box(c.hips, .8, .32, .14, 0xd6332f, 0, 1.82, .56, .04); box(c.armL, 1.02, .9, 1.02, 0xf4f4f4, 0, -.9, .1, .05); return c; }
function crownObj(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const gm = M(0xffc928, { metalness: .6, roughness: .3, emissive: 0x6a4a00, emissiveIntensity: .35 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(.78, .78, .55, 16, 1, true), gm); b.material.side = THREE.DoubleSide; g.add(b); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const cn = new THREE.Mesh(new THREE.ConeGeometry(.2, .55, 6), gm); cn.position.set(Math.cos(a) * .7, .5, Math.sin(a) * .7); g.add(cn); const j = new THREE.Mesh(new THREE.SphereGeometry(.11, 8, 6), M([0xff2d55, 0x4fc3ff, 0x3dd16b][i % 3], { emissive: 0x222222 })); j.position.set(Math.cos(a) * .8, 0, Math.sin(a) * .8); g.add(j); } return g; }
function mayor(f = 'grin', withCrown = true) { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x6b3fa0, sleeve: 0x6b3fa0, tie: 0xffd23a, pants: 0x3a2a5a, hair: 'bald', mustache: true, face: f }); const sash = box(c.torso, .4, 2.4, .1, 0xd6332f, 0, 0, .54, .04); sash.rotation.z = -.6; box(c.head, 1.4, .3, 1.4, 0xdddddd, 0, 1.05, -.1, .1); c.crown = crownObj(c.head, 1); c.crown.position.y = 1.6; c.crown.visible = withCrown; return c; }
function guest(f = 'happy', i = 0) { const dress = i % 2 === 0; return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: dress ? COLS[(i * 3 + 1) % 8] : 0x1d1f26, sleeve: dress ? COLS[(i * 3 + 1) % 8] : 0x1d1f26, vest: dress ? undefined : 0x1d1f26, tie: dress ? undefined : COLS[i % 8], dress: dress ? COLS[(i * 3 + 1) % 8] : undefined, pants: dress ? COLS[(i * 3 + 1) % 8] : 0x1d1f26, hair: ['long', 'side', 'bun', 'spiky', 'curly', 'default'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f }); }
function townie(f = 'happy', i = 0) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f }); }
function mailman(f = 'grin') { const c = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, mustache: true }); box(c.hips, .5, 1.4, 1.5, 0x8a5a35, -1.35, .5, 0, .15); return c; }
function grandma(f = 'grin') { return makeChar({ skin: SKINS.pale, shirt: 0xff8fab, sleeve: 0xff8fab, dress: 0x9b6bd6, pants: 0x9b6bd6, hair: 'bun', hairColor: 0xdddddd, face: f, shoes: 0x6d4c41 }); }
function grandpa(f = 'sleep') { return makeChar({ skin: SKINS.light, shirt: 0x7fb3ff, sleeve: 0x7fb3ff, pants: 0x7fb3ff, hair: 'nightcap', face: f, mustache: true, shoes: 0x8a5a35 }); }
function kid(f = 'happy') { const c = makeChar({ skin: SKINS.dark, shirt: 0xff7f50, sleeve: SKINS.dark, pants: 0x2fa3a8, hair: 'curly', hairColor: 0x111111, face: f, shoes: SKINS.dark }); c.g.scale.setScalar(.72); return c; }
function hic(c, T, t0) { const u = T - t0; if (u < 0 || u > .4) return; const k = Math.sin(u / .4 * PI); c.hips.position.y += k * .7; c.head.rotation.x -= k * .35; c.armL.rotation.z -= k * .5; c.armR.rotation.z += k * .5; }
function puffCheeks(c, k) { c.head.scale.set(1 + .18 * k, 1, 1 + .1 * k); }
function floatPose(c, T, k = 1) { resetPose(c); c.armL.rotation.z = -1.2 - Math.sin(T * 5) * .5 * k; c.armR.rotation.z = 1.2 + Math.sin(T * 5 + 1) * .5 * k; c.legL.rotation.x = Math.sin(T * 4) * .5 * k; c.legR.rotation.x = -Math.sin(T * 4) * .5 * k; }

// ---------- props / FX ----------
function ringFX(scene, col = 0xffffff) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .12, 8, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, fog: false })); scene.add(m); return (t, p, cam) => { m.visible = t > 0 && t < .6; if (!m.visible) return; m.position.copy(p); m.lookAt(cam.position); m.scale.setScalar(1 + t * 14); m.material.opacity = 1 - t / .6; }; }
function soupPot(parent) { const g = new THREE.Group(); parent.add(g); const st = M(0xc8ccd4, { metalness: .7, roughness: .25 }); const p = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.1, 1.5, 20), st); p.castShadow = true; g.add(p); const s = new THREE.Mesh(new THREE.CircleGeometry(1.2, 20), M(0xff8a2a, { emissive: 0x6a2a00, emissiveIntensity: .3 })); s.rotation.x = -HALF; s.position.y = .7; g.add(s); [-1, 1].forEach(x => box(g, .5, .2, .3, 0x8a8f99, x * 1.45, .45, 0, .05)); g.userData.soup = s; return g; }
function soupBlob(scene) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), M(0xff8a2a, { emissive: 0x6a2a00, emissiveIntensity: .3, roughness: .3 })); m.castShadow = true; scene.add(m); return m; }
function cake(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); [[1.0, .8, 0xff8fab], [.7, .7, 0xffffff], [.45, .6, 0xff5fa2]].reduce((y, [r, h, c]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), M(c)); m.position.y = y + h / 2; m.castShadow = true; g.add(m); return y + h; }, 0); const ch = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), M(0xe8322c)); ch.position.y = 2.25; g.add(ch); return g; }
function letterBox(parent) { const g = new THREE.Group(); parent.add(g); box(g, 1.6, .08, 1.0, 0xffffff, 0, 0, 0, .02); box(g, .3, .1, .3, 0xe8322c, .5, .02, .25, .02); return g; }
function splash(scene, n = 26) { const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.3 + r() * .3, 8, 6), new THREE.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: .9 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 8, 5 + r() * 7, (r() - .5) * 8) }); } return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.2; if (!m.visible) return; m.position.set(o.x + v.x * t, o.y + v.y * t - 12 * t * t, o.z + v.z * t); }); }
function cloud(scene, x, y, z, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g); const cm = M(0xffffff, { flatShading: true, roughness: 1 }); [[0, 0, 0, 3], [3, -.4, 0, 2.3], [-3, -.5, .3, 2.4], [1.2, 1.4, -.3, 2.2]].forEach(([a, b, c, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), cm); m.position.set(a, b, c); g.add(m); }); return g; }
function stars(scene, n = 260, rad = 700) { const r = rng(3); const pos = []; for (let i = 0; i < n; i++) { const a = r() * PI * 2, e = -.3 + r() * 1.7; pos.push(Math.cos(a) * rad * Math.cos(e), Math.sin(e) * rad, Math.sin(a) * rad * Math.cos(e)); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, fog: false }))); }
function skyTex(top, mid, bot) { return canvasTex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); }
function moonObj(scene, x, y, z, R = 30) { const m = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 20), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); m.position.set(x, y, z); scene.add(m); [[.3, .2, .18], [-.35, -.1, .14], [.05, -.4, .1]].forEach(([a, b, s]) => { const c = new THREE.Mesh(new THREE.CircleGeometry(R * s, 20), new THREE.MeshBasicMaterial({ color: 0xe8dcb0, fog: false })); c.position.set(x + a * R, y + b * R, z + R * .98); scene.add(c); }); return m; }
// inverted bus: world surface (its underside) at B.position.y - .88
function flipBus(scene, col = 0xf2c230) { const B = new THREE.Group(); scene.add(B); const v = vehicle(B, col, 12, true); box(v, 11, .15, 3.2, 0x3a3a3a, 0, .95, 0, .03); box(v, .4, .3, 3.0, 0x555555, -4.4, 1.1, 0, .05); box(v, .4, .3, 3.0, 0x555555, 4.4, 1.1, 0, .05); B.rotation.x = PI; B.traverse(m => { if (m.isMesh) m.castShadow = true; }); return B; }
function car(scene, col) { const g = new THREE.Group(); scene.add(g); vehicle(g, col, 7); return g; }

// ---------- sets ----------
function night(o = {}) {
  const sh = makeShell({ sky: 0x2a3570, fog: o.fog ?? [140, 560], shadowSize: o.ss ?? 40, sun: o.sun ?? 2.0, hemi: o.hemi ?? 1.6 }); const { scene } = sh; sh.camera.far = 1200; sh.camera.updateProjectionMatrix();
  sh.hemi.color.setHex(0xdfe6ff); sh.hemi.groundColor.setHex(0x8a7fa8); sh.sun.color.setHex(0xfff1d6); scene.background = skyTex('#141a4a', '#3a3f8f', '#9a6bd6'); scene.fog.color.setHex(0x6a5aa8); stars(scene);
  if (o.moon !== false) moonObj(scene, ...(o.moon ?? [-90, 160, -500]), o.R ?? 30);
  return { sh, scene };
}
function street(o = {}) {
  const { sh, scene } = night(o);
  ground(scene, 0x4f8a50, 3000); patch(scene, 0, 0, 14, 3000, 0x4a5060); for (let z = -300; z < 120; z += 8) patch(scene, 0, z, .35, 3.5, 0xffffff, .04); patch(scene, -10, 0, 6, 3000, 0xc8c2d4, .03); patch(scene, 10, 0, 6, 3000, 0xc8c2d4, .03);
  for (let i = 0; i < 12; i++) { const z = 80 - i * 16; building(scene, -21, z, 12, 10 + (i * 7) % 14, 14, COLS[i % 8]); building(scene, 21, z, 12, 10 + (i * 5) % 12, 14, COLS[(i + 3) % 8]); }
  const L = []; for (let z = 70; z > -110; z -= 22) { lamp(scene, -13.5, z); lamp(scene, 13.5, z - 11); L.push(z); }
  return { sh, scene, L };
}
const TBL = [[-10, -6], [0, -11], [10, -6]];
function roof(o = {}) {
  const { sh, scene } = night({ ...o, ss: o.ss ?? 34 });
  box(scene, 64, 1, 48, 0x8a8f99, 0, -.5, 0, .05); patch(scene, 0, 0, 60, 44, 0x9a7a5a, .01);
  [[0, -24, 64, 1], [0, 24, 64, 1], [-32, 0, 1, 48], [32, 0, 1, 48]].forEach(([x, z, w, d]) => box(scene, w, 1.4, d, 0xc8c2d4, x, .7, z, .05));
  const sky = new THREE.Group(); sky.position.y = -60; scene.add(sky); const r = rng(11);
  for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; const d = 70 + r() * 50; building(sky, Math.cos(a) * d, Math.sin(a) * d - 20, 14 + r() * 8, 40 + r() * 32, 14 + r() * 8, COLS[i % 8]); }
  const tables = TBL.map(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const t = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, .25, 24), M(0xffffff)); t.position.y = 2.6; t.castShadow = t.receiveShadow = true; g.add(t); const cl = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.0, 1.4, 24, 1, true), M(0xf4f4f4, { side: THREE.DoubleSide })); cl.position.y = 1.85; g.add(cl); box(g, .4, 2.6, .4, 0x555555, 0, 1.3, 0, .05); const ck = cake(g, .8); ck.position.set(i === 1 ? 0 : .8, 2.72, 0); const cn = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 1, 8), M(0xffffff, { emissive: 0xfff2c8, emissiveIntensity: .8 })); cn.position.set(-1.2, 3.2, .6); g.add(cn); g.userData.cake = ck; return g; });
  const pool = new THREE.Group(); pool.position.set(0, 0, 11); scene.add(pool); box(pool, 18, .6, 10, 0xf4f4f4, 0, .3, 0, .05); const w = new THREE.Mesh(new THREE.PlaneGeometry(16.4, 8.4), M(0x3fc6ff, { emissive: 0x0a5a8a, emissiveIntensity: .5, roughness: .1 })); w.rotation.x = -HALF; w.position.y = .62; pool.add(w); pool.userData.water = w;
  const bulbs = []; [[-30, -22, 30, -22], [-30, -22, -30, 22], [30, -22, 30, 22]].forEach(([x0, z0, x1, z1]) => { for (let i = 0; i <= 16; i++) { const u = i / 16; const b = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), new THREE.MeshBasicMaterial({ color: [0xffe680, 0xff8fab, 0x7fd0ff][i % 3] })); b.position.set(lerp(x0, x1, u), 9 - Math.sin(u * PI) * 1.5, lerp(z0, z1, u)); scene.add(b); bulbs.push(b); } });
  [[-30, -22], [30, -22], [-30, 22], [30, 22]].forEach(([x, z]) => box(scene, .3, 9, .3, 0x333333, x, 4.5, z, .05));
  const pl = new THREE.PointLight(0xffd8a0, 60, 60); pl.position.set(0, 12, 0); scene.add(pl);
  const sg = sign('MAYOR\'S DINNER', 12, 2.2, '#6b3fa0', '#ffd23a'); sg.position.set(0, 7, -23); scene.add(sg); box(scene, .3, 7, .3, 0x333333, -5, 3.5, -23.2, .05); box(scene, .3, 7, .3, 0x333333, 5, 3.5, -23.2, .05);
  return { sh, scene, tables, pool };
}
function skyCity(o = {}) {
  const { sh, scene } = night({ ...o, fog: [160, 700] });
  const below = new THREE.Group(); below.position.y = o.depth ?? -120; scene.add(below); ground(below, 0x3a5a4a, 4000); const r = rng(21);
  for (let i = 0; i < 70; i++) { const x = (r() - .5) * 400, z = -r() * 400 + 60; building(below, x, z, 12 + r() * 10, 14 + r() * 40, 12 + r() * 10, COLS[i % 8]); }
  [[-40, 10, -80, 1.6], [50, 20, -120, 2], [10, -10, -160, 2.4], [-70, 0, -40, 1.4]].forEach(a => cloud(scene, ...a));
  return { sh, scene };
}
function floatingCars(scene, n = 6, seed = 4) { const r = rng(seed); return Array.from({ length: n }, (_, i) => { const c = car(scene, COLS[(i * 3) % 8]); const p = V((r() - .5) * 60, (r() - .5) * 20, -20 - r() * 70); const s = V(r() - .5, r() - .5, r() - .5); return (T) => { c.position.set(p.x + Math.sin(T * .4 + i) * 3, p.y + Math.sin(T * .7 + i) * 2, p.z); c.rotation.set(T * s.x, T * s.y + i, T * s.z + PI * (i % 2)); }; }); }
function poolDay() {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 400], shadowSize: 30 }); const { scene } = sh; ground(scene, 0x6cc05a, 1000);
  box(scene, 30, 1, 20, 0xf4f4f4, 0, .5, 0, .05); box(scene, 26, .2, 16, 0x4fb8e8, 0, 1.0, 0, .02);
  const water = new THREE.Mesh(new THREE.BoxGeometry(25.6, 3.2, 15.6), new THREE.MeshStandardMaterial({ color: 0x3fc6ff, transparent: true, opacity: .72, roughness: .05, emissive: 0x0a5a8a, emissiveIntensity: .3 })); water.position.y = 1.0; scene.add(water);
  [-1, 1].forEach(s => { tree(scene, s * 20, -14, 0x3fae6a, 1); tree(scene, s * 24, 4, 0x3fae6a, .9); }); building(scene, 0, -34, 30, 12, 10, 0xffc7d6);
  const lad = new THREE.Group(); lad.position.set(10, 0, 8.2); scene.add(lad); [-.6, .6].forEach(x => box(lad, .15, 3.4, .15, 0xc8ccd4, x, 2.4, 0, .03));
  return { sh, scene, water };
}
function bedroomSet() {
  const sh = makeShell({ sky: 0x1a1640, fog: null, shadowSize: 25, sun: 1.0, hemi: 1.35 }); const { scene } = sh; sh.hemi.color.setHex(0xcfd8ff);
  room(scene, 34, 30, 16, 0x9fc8e8, M(0x9a6b40, { roughness: .9 }));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshBasicMaterial({ map: canvasTex(256, 200, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffd88a'); gr.addColorStop(1, '#9fd6f7'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#fff6a0'; g.beginPath(); g.arc(W * .3, H * .65, 34, 0, 7); g.fill(); }) })); win.position.set(8, 8, -14.85); scene.add(win);
  const bed = new THREE.Group(); scene.add(bed); box(bed, 5, 1.6, 9, 0x8a5a35, 0, .8, 0, .1); box(bed, 4.6, .6, 8.6, 0xffffff, 0, 1.9, 0, .2); box(bed, 4.8, .5, 4.6, 0xf2c230, 0, 2.35, 1.8, .2); box(bed, 5, 4, .6, 0x8a5a35, 0, 2, -4.4, .1); box(bed, 2.8, .9, 1.6, 0xffffff, 0, 2.6, -3.2, .35);
  const pl = new THREE.PointLight(0xfff0d0, 40, 50); pl.position.set(0, 10, 8); scene.add(pl);
  const gp = grandpa('sleep'); bed.add(gp.g); gp.g.rotation.x = -HALF; gp.g.position.set(0, 3.15, 3.0); resetPose(gp);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), M(0xffffff)); clk.position.set(-8, 9, -14.8); scene.add(clk);
  return { sh, scene, bed, gp };
}
function cityRise() {
  const { sh, scene } = night({ fog: [180, 800], ss: 80, moon: [-60, 200, -600], R: 40 });
  ground(scene, 0x4f8a50, 4000); patch(scene, 0, 0, 14, 4000, 0x4a5060);
  const r = rng(31); const bs = [];
  for (let i = 0; i < 40; i++) { const g = new THREE.Group(); const side = i % 2 ? 1 : -1; const x = side * (20 + (Math.floor(i / 2) % 4) * 18), z = 40 - Math.floor(i / 8) * 26; g.position.set(x, 0, z); scene.add(g); building(g, 0, 0, 12, 12 + r() * 20, 12, COLS[i % 8]); bs.push({ g, d: r() * 1.5, sp: .6 + r() * .8, s: V(r() - .5, r() - .5, r() - .5) }); }
  return { sh, scene, lift: (t) => bs.forEach(({ g, d, sp, s }) => { const u = Math.max(0, t - d); g.position.y = u * u * 3 * sp + u * 4 * sp; g.rotation.set(s.x * u * .3, s.y * u * .3, s.z * u * .3); }) };
}

// ======================= SHOTS =======================
export const TOTAL = 67.0;

// 1 HOOK – Ben runs on the bottom of a flying, upside-down bus in the night sky
S(0, 1.64, () => {
  const { sh, scene } = skyCity({}); const B = flipBus(scene); const c = ben('shock'); scene.add(c.g); const cars = floatingCars(scene, 6, 2); const ck = cake(c.armR, .6); ck.position.set(0, -2.2, .9); ck.rotation.x = PI;
  return { ...sh, update(T) {
    B.position.set(-T * 6, 20 + Math.sin(T * 2) * .5, -30); B.rotation.set(PI, 0, Math.sin(T * 1.5) * .05); cars.forEach(f => f(T + 3));
    c.g.position.set(B.position.x + lerp(-3, 3, T / 1.64), B.position.y - .88, -30); c.g.rotation.y = HALF; runPose(c, T * 13); c.armR.rotation.x = -1.6; c.armR.rotation.z = 0;
    look(sh.camera, c.g.position.x + 10, c.g.position.y + 5, c.g.position.z + 12, c.g.position.x, c.g.position.y + 3, c.g.position.z, .15, T); roll(sh.camera, -.25); sh.focus(c.g.position.x, 20, -30);
    return { popups: P(T, .05, 'WAIT, WHAT?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .8 };
  } };
});
// 2 …flying bus – wide, bus drifting past the moon among floating cars
S(1.64, 2.62, () => {
  const { sh, scene } = skyCity({ moon: [30, 70, -260], R: 34 }); const B = flipBus(scene); const c = ben('shock'); scene.add(c.g); const cars = floatingCars(scene, 7, 5);
  return { ...sh, update(T) {
    const t = T - 1.64; B.position.set(8 - t * 7, 26, -60); cars.forEach(f => f(T)); c.g.position.set(B.position.x, B.position.y - .88, -60); c.g.rotation.y = HALF; runPose(c, T * 13);
    look(sh.camera, lerp(-14, -10, t), 18, -14, 4, 30, -80, 0, T); sh.focus(0, 20, -60);
    return { popups: P(T, 1.71, 'FLYING BUS!', '#ffffff', .13, true), punch: 1.71, speed: .3 };
  } };
});
// 3 …upside down! – the camera flips: street above, sky below
S(2.62, 3.65, () => {
  const { sh, scene } = street({}); const c = ben('shock'); scene.add(c.g);
  return { ...sh, update(T) {
    const t = T - 2.62; c.g.position.set(-2, 0, -t * 10); runPose(c, T * 13); c.g.rotation.y = PI;
    look(sh.camera, 4, 4, c.g.position.z + 14, -2, 4, c.g.position.z - 4, shake(T, 2.65, .2, .3), T); roll(sh.camera, lerp(0, PI, easeOut(seg(T, 2.62, 3.0)))); sh.focus(0, 0, c.g.position.z);
    return { popups: P(T, 2.65, 'UPSIDE DOWN!', '#ff8fab', .13, true), punch: 2.65 };
  } };
});
// 4 And it all started… – rooftop dinner, push in on Ben with the soup
S(3.65, 4.92, () => {
  const { sh, scene } = roof({}); const c = ben('happy'); scene.add(c.g); const pot = soupPot(c.g); pot.position.set(0, 3.4, 2.0); const gs = [0, 1, 2].map(i => { const g = guest('happy', i); g.g.position.set(TBL[i][0] + 2, 0, TBL[i][1] + 3); scene.add(g.g); return g; });
  return { ...sh, update(T) {
    c.g.position.set(8 - (T - 3.65) * 2, 0, 2); c.g.rotation.y = -.5; runPose(c, T * 6, .3); c.armL.rotation.x = c.armR.rotation.x = -1.35; gs.forEach((g, i) => idlePose(g, T + i));
    const u = ease(seg(T, 3.65, 4.92)); look(sh.camera, lerp(16, 9, u), lerp(9, 6.5, u), lerp(20, 13, u), c.g.position.x, 4.5, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.7, 'IT ALL STARTED...', '#ffffff', .13, true) };
  } };
});
// 5 …with one tiny hiccup – close-up HIC
S(4.92, 5.89, () => {
  const { sh, scene } = roof({}); const c = ben('neutral'); scene.add(c.g); const pot = soupPot(c.g); pot.position.set(0, 3.4, 2.0); const rg = ringFX(scene);
  return { ...sh, update(T) {
    c.g.position.set(4, 0, 2); c.g.rotation.y = -.3; resetPose(c); c.armL.rotation.x = c.armR.rotation.x = -1.35; c.setFace(T > 5.18 ? 'shock' : 'neutral'); hic(c, T, 5.18); rg(T - 5.18, V(4.3, 7, 3), sh.camera);
    look(sh.camera, lerp(1.5, 1, seg(T, 4.92, 5.89)), 9.2, 10.5, 4, 5.6, 2, shake(T, 5.18, .2, .3), T); sh.focus(4, 0, 2);
    return { popups: P(T, 4.95, 'ONE TINY...', '#ffffff', .13, true, .23).concat(P(T, 5.18, 'HIC!', '#ffd23a', .13, true)), punch: T > 5.1 ? 5.18 : 4.95 };
  } };
});
// 6 In a town where every time you hiccup… – aerial over the night town
S(5.89, 7.54, () => {
  const { sh, scene } = street({}); const cars = [0, 1, 2].map(i => { const c = car(scene, COLS[i * 2]); c.position.set(i % 2 ? 3.5 : -3.5, 0, -20 * i); c.rotation.y = i % 2 ? HALF : -HALF; return c; });
  return { ...sh, update(T) {
    cars.forEach((c, i) => c.position.z = -20 * i + (i % 2 ? -1 : 1) * (T - 5.89) * 8);
    const u = ease(seg(T, 5.89, 7.54)); look(sh.camera, lerp(-26, -10, u), lerp(46, 30, u), lerp(70, 40, u), 0, 6, -30, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.92, 'IN A TOWN WHERE...', '#ffffff', .13, true, .95).concat(P(T, 7.08, 'YOU HICCUP...', '#ffd23a', .13, true)), punch: T > 7 ? 7.08 : 5.92 };
  } };
});
// 7 …gravity flips for everyone around you
S(7.54, 9.57, () => {
  const { sh, scene } = street({}); const m = townie('neutral', 0); scene.add(m.g); const rg = ringFX(scene); const ppl = [1, 2, 3, 4, 5].map(i => { const c = townie('shock', i); const a = i / 5 * PI * 2; c.g.position.set(Math.cos(a) * 6, 0, Math.sin(a) * 6 - 2); c.g.rotation.y = -a - HALF; scene.add(c.g); return { c, a }; });
  return { ...sh, update(T) {
    idlePose(m, T); hic(m, T, 7.6); m.setFace(T > 7.6 ? 'shock' : 'neutral'); rg(T - 7.6, V(0, 5, 0), sh.camera);
    ppl.forEach(({ c, a }, i) => { const k = easeOut(seg(T, 7.8 + i * .05, 9.2)); c.g.position.y = k * (5 + i); c.g.rotation.z = k * PI; floatPose(c, T + i, k); if (k < .05) idlePose(c, T); });
    const u = ease(seg(T, 7.54, 9.57)); look(sh.camera, lerp(4, -4, u), lerp(6, 9, u), lerp(20, 17, u), 0, lerp(4, 7, u), -2, shake(T, 7.94, .2, .4), T); roll(sh.camera, lerp(0, .35, easeOut(seg(T, 7.9, 8.6)))); sh.focus(0, 0, 0);
    return { popups: P(T, 7.6, 'HIC!', '#ffd23a', .13, true, .3).concat(P(T, 7.93, 'GRAVITY FLIPS!', '#7fd0ff', .13, true)), punch: T > 7.9 ? 7.93 : 7.6 };
  } };
});
// 8 The mailman hiccuped…
S(9.57, 11.08, () => {
  const { sh, scene } = street({}); const mm = mailman('neutral'); scene.add(mm.g); const rg = ringFX(scene); const Ls = Array.from({ length: 10 }, () => letterBox(scene));
  return { ...sh, update(T) {
    mm.g.position.set(-6, 0, 0); mm.g.rotation.y = .4; idlePose(mm, T); hic(mm, T, 10.03); mm.setFace(T > 10.03 ? 'shock' : 'grin'); rg(T - 10.03, V(-6, 5.5, 0), sh.camera);
    Ls.forEach((l, i) => { const k = Math.max(0, T - 10.2 - i * .05); l.position.set(-7.4 + Math.sin(i * 2) * k * 1.5, 2.5 + k * k * 4 + k * 3, Math.cos(i * 3) * k); l.rotation.set(k * 3 + i, k * 2, k * 4); l.visible = T > 10.15; });
    look(sh.camera, lerp(0, -2, seg(T, 9.57, 11.08)), 5, 13, -6, 5, 0, shake(T, 10.03, .15, .3), T); sh.focus(-6, 0, 0);
    return { popups: P(T, 9.74, 'THE MAILMAN', '#ffffff', .13, true, .29).concat(P(T, 10.03, 'HIC!', '#ffd23a', .13, true)), punch: T > 10 ? 10.03 : 9.74 };
  } };
});
// 9 …letters rain up into the clouds
S(11.08, 12.48, () => {
  const { sh, scene } = street({}); const Ls = Array.from({ length: 30 }, () => letterBox(scene)); const r = rng(9); const P0 = Ls.map(() => V((r() - .5) * 16, r() * 10, (r() - .5) * 10)); const cl = [cloud(scene, -8, 46, -10, 2.2), cloud(scene, 10, 50, -16, 2.6)]; const mm = mailman('shock'); scene.add(mm.g);
  return { ...sh, update(T) {
    const t = T - 11.08; Ls.forEach((l, i) => { l.position.set(P0[i].x - 6, P0[i].y + 8 + t * 18 + i * .3, P0[i].z); l.rotation.set(T * 3 + i, T * 2, T + i); }); mm.g.position.set(-6, 0, 0); mm.g.rotation.y = .4; resetPose(mm); mm.armL.rotation.z = -2.6; mm.armR.rotation.z = 2.6; mm.head.rotation.x = -.5;
    look(sh.camera, 2, 3, 16, -4, lerp(14, 34, ease(seg(T, 11.08, 12.48))), -4, 0, T); sh.focus(-4, 0, 0);
    return { popups: P(T, 11.08, 'LETTERS GO UP!', '#ffffff', .13, true), punch: 11.08 };
  } };
});
// 10 A kid hiccuped in the pool…
S(12.48, 13.9, () => {
  const { sh, scene, water } = poolDay(); const k = kid('happy'); scene.add(k.g); const rg = ringFX(scene);
  return { ...sh, update(T) {
    k.g.position.set(0, -.2, 2); k.g.rotation.y = .2; resetPose(k); k.armL.rotation.z = -1.4 - Math.sin(T * 6) * .3; k.armR.rotation.z = 1.4 + Math.sin(T * 6) * .3; hic(k, T, 12.79); k.setFace(T > 12.79 ? 'shock' : 'grin'); rg(T - 12.79, V(0, 4.5, 2.2), sh.camera);
    look(sh.camera, lerp(5, 3, seg(T, 12.48, 13.9)), 6, 14, 0, 3, 1, shake(T, 12.79, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 12.79, 'HIC!', '#ffd23a', .13, true), punch: 12.79 };
  } };
});
// 11 …the water flies away like a giant jelly
S(13.9, 15.87, () => {
  const { sh, scene, water } = poolDay(); const k = kid('shock'); scene.add(k.g);
  return { ...sh, update(T) {
    const t = T - 13.9; const y = 1 + easeIn(clamp(t / 1.6)) * 14 + t * 2; water.position.y = y; water.scale.set(1 + Math.sin(T * 9) * .06, 1 + Math.sin(T * 9 + 1.5) * .12, 1 + Math.cos(T * 8) * .06); water.rotation.z = Math.sin(T * 3) * .08;
    k.g.position.set(0, y - 1.5, 2); floatPose(k, T); k.g.rotation.z = Math.sin(T * 2) * .4;
    look(sh.camera, 6, lerp(7, 12, ease(seg(T, 13.9, 15.87))), 28, 0, y, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 13.92, 'WATER...', '#7fd0ff', .13, true, .96).concat(P(T, 14.88, 'GIANT JELLY!', '#7fd0ff', .13, true)), punch: T > 14.8 ? 14.88 : 13.92 };
  } };
});
// 12 Grandpa hiccups every morning…
S(15.87, 17.25, () => {
  const { sh, scene, bed, gp } = bedroomSet(); const rg = ringFX(scene);
  return { ...sh, update(T) {
    hic(gp, T, 16.2); hic(gp, T, 16.8); rg(T - 16.2, V(0, 4, -1), sh.camera);
    look(sh.camera, lerp(6, 4, seg(T, 15.87, 17.25)), 7, 10, 0, 2.6, -1.5, shake(T, 16.2, .1, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 15.9, 'GRANDPA...', '#ffffff', .13, true, .3).concat(P(T, 16.2, 'HIC! HIC!', '#ffd23a', .13, true)), punch: T > 16.1 ? 16.2 : 15.9 };
  } };
});
// 13 …so he sleeps on the ceiling!
S(17.25, 18.69, () => {
  const { sh, scene, bed, gp } = bedroomSet();
  return { ...sh, update(T) {
    bed.rotation.x = PI; bed.position.set(0, 16 - .02, 0); gp.head.rotation.z = Math.sin(T * 1.5) * .1;
    const u = ease(seg(T, 17.25, 18.69)); look(sh.camera, lerp(8, 3, u), lerp(3, 5, u), 14, 0, 12, -1, 0, T); sh.focus(0, 10, 0);
    return { popups: P(T, 17.4, 'CEILING NAP!', '#ffd23a', .13, true), punch: 17.4 };
  } };
});
// 14 But shy waiter Ben…
S(18.69, 19.93, () => {
  const { sh, scene } = roof({}); const c = ben('calm'); scene.add(c.g);
  return { ...sh, update(T) {
    c.g.position.set(20, 0, 10); c.g.rotation.y = -.5; idlePose(c, T, .4); c.armL.rotation.x = -.4; c.armR.rotation.x = -.4; c.armL.rotation.z = .4; c.armR.rotation.z = -.4; c.head.rotation.x = .2;
    const u = ease(seg(T, 18.69, 19.93)); look(sh.camera, lerp(12, 14, u), 6, lerp(22, 20, u), 20, 4.8, 10, 0, T); sh.focus(20, 0, 10);
    return { popups: P(T, 19.0, 'SHY WAITER BEN', '#ffffff', .13, true) };
  } };
});
// 15 …has a big job tonight
S(19.93, 20.88, () => {
  const { sh, scene } = roof({}); const c = ben('determined'); scene.add(c.g);
  return { ...sh, update(T) {
    c.g.position.set(20, 0, 10); c.g.rotation.y = -.3; resetPose(c); c.armR.rotation.z = 2.4 + Math.sin(T * 10) * .1; c.armL.rotation.z = -.2;
    look(sh.camera, 17, 6.5, 19, 20, 5.4, 10, shake(T, 19.93, .12, .3), T); sh.focus(20, 0, 10);
    return { popups: P(T, 19.93, 'BIG JOB!', '#ffd23a', .13, true), punch: 19.93 };
  } };
});
// 16 the mayor's fancy rooftop dinner – wide crane shot
S(20.88, 22.69, () => {
  const { sh, scene } = roof({}); const m = mayor('grin'); m.g.position.set(0, 0, -15); scene.add(m.g); const gs = [0, 1, 2, 3, 4, 5].map(i => { const g = guest('happy', i); const t = TBL[i % 3]; g.g.position.set(t[0] + (i < 3 ? -3.4 : 3.4), 0, t[1] + 1.5); g.g.rotation.y = i < 3 ? .5 : -.5; scene.add(g.g); return g; });
  return { ...sh, update(T) {
    idlePose(m, T); m.armR.rotation.z = 2.2; gs.forEach((g, i) => idlePose(g, T + i));
    const u = ease(seg(T, 20.88, 22.69)); look(sh.camera, lerp(-20, -6, u), lerp(26, 14, u), lerp(30, 22, u), 0, 2, -6, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 20.98, 'THE MAYOR\'S', '#c9b6ff', .13, true, .76).concat(P(T, 21.74, 'ROOFTOP DINNER!', '#ffd23a', .13, true)), punch: T > 21.7 ? 21.74 : 20.98 };
  } };
});
// 17 He carries the most expen– expensive soup
S(22.69, 24.3, () => {
  const { sh, scene } = roof({}); const c = ben('calm'); scene.add(c.g); const pot = soupPot(c.g); pot.position.set(0, 3.4, 2.0);
  return { ...sh, update(T) {
    const t = T - 22.69; c.g.position.set(14 - t * 3, 0, 4 - t * 1.5); c.g.rotation.y = -1.1; runPose(c, T * 6, .25); c.armL.rotation.x = c.armR.rotation.x = -1.35; c.armL.rotation.z = c.armR.rotation.z = 0;
    look(sh.camera, c.g.position.x - 4, 6, c.g.position.z + 12, c.g.position.x, 4.5, c.g.position.z, 0, T); sh.focus(c.g.position.x, 0, c.g.position.z);
    return { popups: P(T, 22.82, 'CAREFUL...', '#ffffff', .13, true) };
  } };
});
S(24.3, 25.97, () => {
  const { sh, scene } = roof({}); const c = ben('calm'); scene.add(c.g); const pot = soupPot(c.g); pot.position.set(0, 3.4, 2.0); const st = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.4, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .6 })); scene.add(m); return m; });
  return { ...sh, update(T) {
    c.g.position.set(8, 0, 1); c.g.rotation.y = -1.1; runPose(c, T * 6, .25); c.armL.rotation.x = c.armR.rotation.x = -1.35; c.armL.rotation.z = c.armR.rotation.z = 0;
    const pw = pot.getWorldPosition(V(0, 0, 0)); st.forEach((m, i) => { const u = (T * .8 + i / 8) % 1; m.position.set(pw.x + Math.sin(i * 2 + T) * .6, pw.y + 1 + u * 3, pw.z + Math.cos(i) * .4); m.material.opacity = .6 * (1 - u); m.scale.setScalar(.6 + u); });
    look(sh.camera, lerp(pw.x - 2.5, pw.x - 1.5, seg(T, 24.3, 25.97)), pw.y + 2.5, pw.z + 6, pw.x, pw.y + .8, pw.z, 0, T); sh.focus(8, 0, 1);
    return { popups: P(T, 24.32, 'PRICEY SOUP!', '#ffd23a', .13, true, 1.0).concat(P(T, 25.32, '$1,000,000', '#3dd16b', .13, true)), punch: T > 25.3 ? 25.32 : 24.32 };
  } };
});
// 18 Then… HIC!
S(25.97, 26.95, () => {
  const { sh, scene } = roof({}); const c = ben('neutral'); scene.add(c.g); const pot = soupPot(c.g); pot.position.set(0, 3.4, 2.0); const rg = ringFX(scene, 0xffd23a);
  return { ...sh, update(T) {
    c.g.position.set(6, 0, 0); c.g.rotation.y = -.6; resetPose(c); c.armL.rotation.x = c.armR.rotation.x = -1.35; c.setFace(T > 26.39 ? 'shock' : 'neutral'); hic(c, T, 26.39); rg(T - 26.39, V(6, 6.8, .5), sh.camera);
    const k = easeOut(seg(T, 26.39, 26.6)); look(sh.camera, lerp(3, 4.2, k), 9.4, lerp(11, 9, k), 6, 5.6, 0, shake(T, 26.39, .3, .4), T); sh.focus(6, 0, 0);
    return { popups: P(T, 26.0, 'THEN...', '#ffffff', .13, true, .39).concat(P(T, 26.39, 'HIC!', '#ffd23a', .3, true)), punch: 26.39, vignette: T < 26.39 ? .4 : 0 };
  } };
});
// 19 The soup falls UP!
S(26.95, 28.2, () => {
  const { sh, scene } = roof({}); const c = ben('shock'); scene.add(c.g); const pot = soupPot(c.g); pot.position.set(0, 3.4, 2.0); const blob = soupBlob(scene); const drops = Array.from({ length: 10 }, () => soupBlob(scene));
  return { ...sh, update(T) {
    const t = T - 26.95; c.g.position.set(6, 0, 0); c.g.rotation.y = -.6; resetPose(c); c.armL.rotation.x = c.armR.rotation.x = -1.35; pot.userData.soup.visible = false; c.hips.position.y = 2 + easeOut(clamp(t)) * .8; c.g.rotation.z = Math.sin(T * 3) * .1;
    const pw = pot.getWorldPosition(V(0, 0, 0)); blob.position.set(pw.x, pw.y + 1.5 + t * 4 + t * t * 3, pw.z); blob.scale.set(1.2 + Math.sin(T * 10) * .15, 1.0 + Math.sin(T * 10 + 2) * .2, 1.2); drops.forEach((d, i) => { d.scale.setScalar(.25); d.position.set(pw.x + Math.sin(i * 1.7) * (1 + t * 2), pw.y + 1 + t * (4 + i * .5), pw.z + Math.cos(i * 2.3) * (1 + t)); });
    look(sh.camera, 1, 5, 12, 6, lerp(6, 10, ease(seg(T, 26.95, 28.2))), 0, 0, T); sh.focus(6, 0, 0);
    return { popups: P(T, 27.28, 'SOUP FALLS', '#ff8a2a', .13, true, .39).concat(P(T, 27.67, 'UP!', '#ffd23a', .13, true)), punch: T > 27.6 ? 27.67 : 27.28 };
  } };
});
// 20 The cakes fly into the sky
S(28.2, 29.41, () => {
  const { sh, scene, tables } = roof({});
  return { ...sh, update(T) {
    const t = T - 28.2; tables.forEach((g, i) => { const ck = g.userData.cake; ck.position.y = 2.72 + Math.max(0, t - i * .12) * 3.5; ck.rotation.set(t * (i + 1), t * 2, t * .5 * i); ck.scale.setScalar(1.3); });
    const u = ease(seg(T, 28.2, 29.41)); look(sh.camera, lerp(-3, -1, u), lerp(5, 7, u), lerp(4, 2, u), 0, lerp(4.5, 6.5, u), -11, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 28.39, 'CAKES!', '#ff8fab', .13, true), punch: 28.39 };
  } };
});
// 21 …and the guests float away screaming!
S(29.41, 31.34, () => {
  const { sh, scene, tables } = roof({}); const gs = [0, 1, 2, 3, 4, 5].map(i => { const g = guest('shock', i); const t = TBL[i % 3]; g.g.position.set(t[0] + (i < 3 ? -3.4 : 3.4), 0, t[1] + 1.5); scene.add(g.g); return { g, x: g.g.position.x, z: g.g.position.z }; });
  return { ...sh, update(T) {
    const t = T - 29.41; gs.forEach(({ g, x, z }, i) => { const k = Math.max(0, t - i * .12); g.g.position.set(x + Math.sin(i * 3) * k, k * k * 2 + k * 3, z); g.g.rotation.set(k * .4 * (i % 2 ? 1 : -1), k * .6, Math.min(PI, k * 1.6)); floatPose(g, T + i, 1); });
    tables.forEach((g, i) => { g.userData.cake.position.y = 2.72 + 7 + t * 5; });
    const u = ease(seg(T, 29.41, 31.34)); look(sh.camera, lerp(4, -2, u), lerp(4, 6, u), 20, 0, lerp(5, 11, u), -6, shake(T, 30.52, .15, .4), T); roll(sh.camera, Math.sin(T * 2) * .08); sh.focus(0, 0, -6);
    return { popups: P(T, 29.77, 'THE GUESTS!', '#ffffff', .13, true, .75).concat(P(T, 30.52, 'AAAAH!', '#ff2d55', .13, true)), punch: T > 30.5 ? 30.52 : 29.77 };
  } };
});
// 22 CTA 1 – Ben floats upside down and points at the viewer
S(31.34, 33.64, () => {
  const { sh, scene } = roof({}); const c = ben('grin'); scene.add(c.g); const ck = cake(scene, .9); const gs = [1, 4].map(i => { const g = guest('shock', i); scene.add(g.g); return g; });
  return { ...sh, update(T) {
    c.g.position.set(2, 15 + Math.sin(T * 1.5) * .4, 2); c.g.rotation.set(0, .2, PI + Math.sin(T) * .1); floatPose(c, T, .4); c.armR.rotation.x = 1.55; c.armR.rotation.z = .2;
    ck.position.set(-3, 16 + Math.sin(T) , -2); ck.rotation.set(T, T * .5, 2); gs.forEach((g, i) => { g.g.position.set(i ? 8 : -6, 18 + i * 3 + T * .5 - 31, -6); g.g.rotation.z = 2.6; floatPose(g, T + i); });
    const u = ease(seg(T, 31.34, 33.64)); look(sh.camera, lerp(0, 2.5, u), 10, lerp(17, 15, u), 2, 9.4, 2, 0, T); sh.focus(2, 0, 2);
    return { popups: P(T, 31.36, 'UPSIDE-DOWN BEN!', '#ffd23a', .13, true), punch: 31.36, cta: { kind: 'comment', t0: 31.4, text: 'COMMENT "HIC"', sub: 'hiccups all the time?' } };
  } };
});
// 23 The mayor's golden crown…
S(33.64, 34.82, () => {
  const { sh, scene } = roof({}); const m = mayor('shock'); scene.add(m.g); const cr = crownObj(scene, 1.4);
  return { ...sh, update(T) {
    const t = T - 33.64; m.g.position.set(-2, 10 + t * 1.5, -8); m.g.rotation.z = PI * .8; floatPose(m, T); m.crown.visible = false; m.armR.rotation.z = 3.0;
    const hp = m.head.getWorldPosition(V(0, 0, 0)); cr.position.set(hp.x + 1 + t * 1.5, hp.y - 2.4 - t * 0 + t * 3, hp.z + .5); cr.rotation.set(t * 2, t * 3, .5);
    look(sh.camera, hp.x + 4, hp.y - 3, hp.z + 11, hp.x + 1, hp.y - 1, hp.z, 0, T); sh.focus(-2, 0, -8);
    return { popups: P(T, 34.2, 'THE CROWN!', '#ffd23a', .13, true), punch: 34.2 };
  } };
});
// 24 …is drifting toward the moon!
S(34.82, 36.26, () => {
  const { sh, scene } = night({ moon: [0, 60, -260], R: 46 }); const cr = crownObj(scene, 1.6); const sp = [];
  return { ...sh, update(T) {
    const t = T - 34.82; cr.position.set(Math.sin(T) * .8, 20 + t * 2, -20 - t * 6); cr.rotation.set(.5, T * 2, .3);
    look(sh.camera, cr.position.x + 3, cr.position.y - 3, cr.position.z + 13, cr.position.x, cr.position.y + 1.5, cr.position.z - 10, 0, T); sh.focus(0, 20, -20);
    return { popups: P(T, 35.64, 'TO THE MOON!', '#ffffff', .13, true), punch: 35.64 };
  } };
});
// 25 Ben jumps off the roof…
S(36.26, 37.54, () => {
  const { sh, scene } = roof({}); const c = ben('determined'); scene.add(c.g);
  return { ...sh, update(T) {
    const t = T - 36.26; const k = clamp(t / 1.2); c.g.position.set(lerp(20, 34, k), 1.4 + Math.sin(k * PI) * 6 + k * 4, 6); c.g.rotation.set(0, HALF, -k * .8); resetPose(c); c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; c.legL.rotation.x = -.8; c.legR.rotation.x = .4;
    look(sh.camera, lerp(12, 18, k), 4, 22, c.g.position.x, c.g.position.y + 2, 6, 0, T); sh.focus(24, 0, 6);
    return { popups: P(T, 36.46, 'JUMP!', '#ffd23a', .13, true), punch: 36.46, speed: .5 };
  } };
});
// 26 …and lands on the bottom of a floating bus!
S(37.54, 39.31, () => {
  const { sh, scene } = skyCity({}); const B = flipBus(scene, 0xe8503f); const c = ben('shock'); scene.add(c.g); const cars = floatingCars(scene, 5, 8);
  return { ...sh, update(T) {
    const t = T - 37.54; B.position.set(0, 20 + Math.sin(T * 2) * .4 - shake(T, 38.0, 1, .5) * .8, -30); cars.forEach(f => f(T));
    const k = clamp(t / .46); c.g.position.set(lerp(-6, 0, k), B.position.y - .88 + (1 - k) * 8, -30); c.g.rotation.y = .4; resetPose(c); if (k < 1) { c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; } else { c.hips.position.y = 2 - shake(T, 38.0, .8, .3); c.armL.rotation.z = -1.2; c.armR.rotation.z = 1.2; c.setFace(T > 38.6 ? 'grin' : 'shock'); }
    look(sh.camera, 6, B.position.y + 5, -16, 0, B.position.y + 1, -30, shake(T, 38.0, .3, .4), T); sh.focus(0, 20, -30);
    return { popups: P(T, 38.0, 'THUD!', '#ffffff', .13, true, .7).concat(P(T, 38.79, 'BUS LANDING!', '#ffd23a', .13, true)), punch: T > 38.7 ? 38.79 : 38.0 };
  } };
});
// 27 He runs across the upside-down street
S(39.31, 41.05, () => {
  const { sh, scene } = street({}); const c = ben('determined'); scene.add(c.g); const fl = [0, 1].map(i => { const g = car(scene, COLS[i * 3 + 1]); g.position.set(i ? 4 : -4, 6 + i * 4, -30 - i * 20); g.rotation.z = PI; return g; });
  return { ...sh, update(T) {
    const t = T - 39.31; c.g.position.set(-1, 0, 20 - t * 12); c.g.rotation.y = PI; runPose(c, T * 13); fl.forEach((g, i) => { g.position.y = 6 + i * 4 + t * 2; g.rotation.x = t * .5; });
    look(sh.camera, 3, 5, c.g.position.z + 16, -1, 3.5, c.g.position.z - 4, 0, T); roll(sh.camera, PI); sh.focus(0, 0, c.g.position.z);
    return { popups: P(T, 40.07, 'UPSIDE-DOWN STREET!', '#7fd0ff', .13, true), punch: 40.07, speed: .4 };
  } };
});
// 28 …jumps from lamp to lamp
S(41.05, 42.16, () => {
  const { sh, scene, L } = street({}); const c = ben('grin'); scene.add(c.g);
  return { ...sh, update(T) {
    const t = T - 41.05; const ph = t / .55; const i = Math.floor(ph), u = ph - i; const z0 = L[1] - i * 22, z1 = z0 - 22;
    c.g.position.set(-13.5, 7.75 + Math.sin(u * PI) * 5, lerp(z0, z1, u)); c.g.rotation.y = PI; resetPose(c); c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; c.legL.rotation.x = -.7; c.legR.rotation.x = .5;
    look(sh.camera, -4, c.g.position.y + 2.5, c.g.position.z + 14, -13.5, c.g.position.y + 2.5, c.g.position.z - 3, 0, T); roll(sh.camera, PI); sh.focus(-13.5, 0, c.g.position.z);
    return { popups: P(T, 41.44, 'LAMP TO LAMP!', '#ffd23a', .13, true), punch: 41.44 };
  } };
});
// 29 …catches a flying grandma
S(42.16, 43.45, () => {
  const { sh, scene } = skyCity({}); const B = flipBus(scene); const c = ben('determined'); scene.add(c.g); const gm = grandma('shock'); scene.add(gm.g);
  return { ...sh, update(T) {
    const t = T - 42.16; B.position.set(0, 20, -30); c.g.position.set(0, 19.12, -30); c.g.rotation.y = .5; resetPose(c); c.armL.rotation.z = -2.2; c.armR.rotation.z = 2.2;
    const k = clamp(t / .7); gm.g.position.set(lerp(-16, -1.6, k), 19.12 + lerp(9, 3.6, easeOut(k)), -30 + lerp(-4, -.9, k)); gm.g.rotation.set(0, .5, k < 1 ? T * 6 : PI * 2); floatPose(gm, T); if (k >= 1) { gm.setFace('love'); c.setFace('grin'); }
    look(sh.camera, 8, 26, -16, -2, 23, -30, shake(T, 42.86, .2, .3), T); sh.focus(0, 20, -30);
    return { popups: P(T, 42.95, 'GRANDMA!', '#ff8fab', .13, true), punch: 42.95 };
  } };
});
// 30 HIC! Everything flips again!
S(43.45, 45.25, () => {
  const { sh, scene } = skyCity({}); const B = flipBus(scene); const c = ben('shock'); scene.add(c.g); const gm = grandma('shock'); scene.add(gm.g); const cars = floatingCars(scene, 8, 12); const rg = ringFX(scene, 0xffd23a);
  return { ...sh, update(T) {
    const t = T - 43.45; cars.forEach(f => f(T * (1 + seg(T, 43.8, 44.4) * 3))); B.position.set(0, 20, -30); B.rotation.set(PI, 0, 0);
    c.g.position.set(0, 19.12, -30); c.g.rotation.y = .5; resetPose(c); hic(c, T, 43.45); rg(t, V(0, 25, -29.5), sh.camera); gm.g.position.set(-1.2, 21.5, -29.2); gm.g.rotation.set(0, .5, 0); floatPose(gm, T, .3);
    look(sh.camera, 9, 25, -15, 0, 22.5, -30, shake(T, 43.45, .3, .5), T); roll(sh.camera, easeOut(seg(T, 44.0, 44.7)) * PI); sh.focus(0, 20, -30);
    return { popups: P(T, 43.47, 'HIC!', '#ffd23a', .13, true, .9).concat(P(T, 44.39, 'FLIP AGAIN!', '#7fd0ff', .13, true)), punch: T > 44.3 ? 44.39 : 43.47, speed: T > 44 && T < 44.7 ? .6 : 0 };
  } };
});
// 31 CTA 2 – Follow now… Ben and Grandma ride the floating bus
S(45.25, 47.48, () => {
  const { sh, scene } = skyCity({ moon: [40, 80, -300], R: 40 }); const B = flipBus(scene); const c = ben('grin'); scene.add(c.g); const gm = grandma('grin'); scene.add(gm.g); const cars = floatingCars(scene, 5, 14);
  return { ...sh, update(T) {
    B.position.set(0, 20 + Math.sin(T * 1.5) * .5, -30); B.rotation.set(PI, 0, Math.sin(T) * .05); cars.forEach(f => f(T)); const y = B.position.y - .88;
    c.g.position.set(1.2, y, -30); c.g.rotation.y = .3; idlePose(c, T, .3); c.armR.rotation.x = -1.55; gm.g.position.set(-1.6, y, -30.6); gm.g.rotation.y = .5; cheerPose(gm, T);
    const u = ease(seg(T, 45.25, 47.48)); look(sh.camera, lerp(-3, 2, u), y + 5, -30 + lerp(15, 13, u), 0, y + 3.8, -30, 0, T); sh.focus(0, 20, -30);
    return { popups: P(T, 45.27, 'PART 2 IS CRAZIER!', '#ffd23a', .13, true), punch: 45.27, cta: { kind: 'follow', t0: 45.3, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' } };
  } };
});
// 32 Ben grabs the crown with one finger
S(47.48, 49.31, () => {
  const { sh, scene } = night({ moon: [10, 70, -240], R: 50 }); const c = ben('determined'); scene.add(c.g); const cr = crownObj(scene, 1.4);
  return { ...sh, update(T) {
    const t = T - 47.48; c.g.position.set(-3 + t * 1.5, 18, -20); c.g.rotation.set(-.3, .6, -.4); floatPose(c, T, .3); c.armR.rotation.z = 2.3; c.armR.rotation.x = -.5;
    const hw = c.armR.localToWorld(V(0, -2.2, 0)); const k = seg(T, 47.48, 48.43); cr.position.set(lerp(hw.x + 3, hw.x, k), lerp(hw.y + 2, hw.y + .2, k), lerp(hw.z - 2, hw.z, k)); cr.rotation.set(0, T * (k < 1 ? 2 : .5), k < 1 ? .6 : 0);
    look(sh.camera, c.g.position.x + 5, 22, -8, c.g.position.x + 1, 21, -20, 0, T); sh.focus(0, 18, -20);
    return { popups: P(T, 47.74, 'GRAB IT!', '#ffffff', .13, true, 1.05).concat(P(T, 48.79, 'ONE FINGER!', '#ffd23a', .13, true)), punch: T > 48.7 ? 48.79 : 47.74 };
  } };
});
// 33 He holds his breath…
S(49.31, 50.48, () => {
  const { sh, scene } = night({ moon: [10, 70, -240], R: 50 }); const c = ben('determined'); scene.add(c.g); const cr = crownObj(c.armR, 1.4); cr.position.set(0, -2.6, 0);
  return { ...sh, update(T) {
    c.g.position.set(0, 18, -20); c.g.rotation.set(0, .2, 0); floatPose(c, T, .2); c.armR.rotation.z = 2.5; puffCheeks(c, seg(T, 49.4, 49.8));
    const u = ease(seg(T, 49.31, 50.48)); look(sh.camera, 1, 23.8, lerp(-11, -12.5, u), 0, 22.6, -20, 0, T); sh.focus(0, 18, -20);
    return { popups: P(T, 49.54, 'HOLD YOUR BREATH...', '#7fd0ff', .13, true), vignette: .45 };
  } };
});
// 34 …and the hiccups stop.
S(50.48, 52.0, () => {
  const { sh, scene } = skyCity({}); const B = flipBus(scene); const c = ben('calm'); const gm = grandma('calm'); scene.add(c.g); scene.add(gm.g); const cars = floatingCars(scene, 7, 3);
  return { ...sh, update(T) {
    cars.forEach(f => f(45)); B.position.set(0, 20, -30); c.g.position.set(1, 23, -28); c.g.rotation.set(0, .3, .2); floatPose(c, 0, 0); puffCheeks(c, 1 - seg(T, 51.2, 51.6)); gm.g.position.set(-3, 24, -30); gm.g.rotation.z = -.3; floatPose(gm, 0, 0);
    const u = ease(seg(T, 50.48, 52.0)); look(sh.camera, lerp(14, 10, u), 26, -10, 0, 22, -30, 0, T); sh.focus(0, 20, -30);
    return { popups: P(T, 51.21, 'HICCUPS STOP!', '#3dd16b', .13, true), punch: 51.21, vignette: .25 };
  } };
});
// 35 Everybody falls softly into the rooftop pool
S(52.0, 53.41, () => {
  const { sh, scene, pool } = roof({}); const ppl = [ben('grin'), grandma('grin'), guest('happy', 1), guest('happy', 2), guest('happy', 4)]; ppl.forEach(p => scene.add(p.g)); const X = [0, -4, 4, -6.5, 6.5];
  return { ...sh, update(T) {
    const t = T - 52.0; ppl.forEach((p, i) => { const k = clamp(t / 1.3 - i * .05); p.g.position.set(X[i], lerp(18 + i * 2, 1, ease(k)), 11 + (i % 2) * 1.5 - 1); p.g.rotation.z = (1 - k) * (i % 2 ? .4 : -.4); floatPose(p, T + i, .4); });
    const u = ease(seg(T, 52.0, 53.41)); look(sh.camera, lerp(-4, -2, u), 10, 34, 0, 9, 10, 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 52.1, 'SOFT LANDING...', '#ffffff', .13, true) };
  } };
});
S(53.41, 54.49, () => {
  const { sh, scene, pool } = roof({}); const ppl = [ben('grin'), grandma('grin'), guest('grin', 1), guest('grin', 2), guest('grin', 4)]; ppl.forEach(p => scene.add(p.g)); const X = [0, -4, 4, -6.5, 6.5]; const sp = splash(scene, 40); const m = mayor('grin'); scene.add(m.g);
  return { ...sh, update(T) {
    ppl.forEach((p, i) => { p.g.position.set(X[i], -2.2 + Math.sin(T * 3 + i) * .15, 11 + (i % 2) * 1.5 - 1); cheerPose(p, T + i); }); m.g.position.set(10, -2.2, 13); idlePose(m, T); m.armR.rotation.z = 2.4; sp(T - 53.41, V(0, .6, 11));
    look(sh.camera, lerp(2, 0, seg(T, 53.41, 54.49)), 8, 28, 0, 3, 11, shake(T, 53.45, .2, .4), T); sh.focus(0, 0, 11);
    return { popups: P(T, 53.45, 'SPLASH!', '#7fd0ff', .13, true), punch: 53.45 };
  } };
});
// 36 But then… (whisper)
S(54.49, 56.13, () => {
  const { sh, scene } = roof({}); const m = mayor('neutral'); scene.add(m.g);
  return { ...sh, update(T) {
    m.g.position.set(4, -2.2, 12); m.g.rotation.y = -.3; idlePose(m, T, .3);
    const u = ease(seg(T, 54.49, 56.13)); look(sh.camera, lerp(7, 5.4, u), 4.6, lerp(23, 20, u), 4, 3.5, 12, 0, T); sh.focus(4, 0, 12);
    return { popups: P(T, 54.69, 'BUT THEN...', '#c9b6ff', .13, true), vignette: .55 };
  } };
});
// 37 …the mayor goes HIC!
S(56.13, 56.72, () => {
  const { sh, scene } = roof({}); const m = mayor('shock'); scene.add(m.g); const rg = ringFX(scene, 0xffd23a);
  return { ...sh, update(T) {
    m.g.position.set(4, -2.2, 12); m.g.rotation.y = -.3; resetPose(m); hic(m, T, 56.13); rg(T - 56.13, V(4, 4.2, 12.5), sh.camera);
    look(sh.camera, 5, 5, 19.5, 4, 3.4, 12, shake(T, 56.13, .3, .4), T); sh.focus(4, 0, 12);
    return { popups: P(T, 56.13, 'HIC!', '#ffd23a', .13, true), punch: 56.13 };
  } };
});
// 38 The mayor had hiccups all night long. He started it all
S(56.72, 58.69, () => {
  const { sh, scene } = roof({}); const m = mayor('grin'); scene.add(m.g); const c = ben('shock'); scene.add(c.g); const gm = grandma('shock'); scene.add(gm.g);
  return { ...sh, update(T) {
    m.g.position.set(4, -2.2, 12); m.g.rotation.y = -.3; resetPose(m); m.armR.rotation.z = 1.2; m.armR.rotation.x = -1.2; hic(m, T, 57.4); hic(m, T, 58.2); c.g.position.set(-2, -2.2, 11); c.g.rotation.y = .6; resetPose(c); gm.g.position.set(-5, -2.2, 9); gm.g.rotation.y = .7; resetPose(gm);
    const u = ease(seg(T, 56.72, 58.69)); look(sh.camera, lerp(0, -.5, u), 6, lerp(32, 30, u), -.5, 3.2, 11, 0, T); sh.focus(0, 0, 11);
    return { popups: P(T, 56.92, 'IT WAS THE MAYOR!', '#ffd23a', .13, true, 1.6).concat(P(T, 58.69, 'ALL NIGHT!', '#ff8fab', .13, true)), punch: T > 58.6 ? 58.69 : 56.92 };
  } };
});
// 39 …and now the whole city is in the sky!
S(58.69, 61.47, () => {
  const { sh, scene, lift } = cityRise();
  return { ...sh, update(T) {
    const t = T - 58.69; lift(t);
    const u = ease(seg(T, 58.69, 61.47)); look(sh.camera, lerp(0, -30, u), lerp(30, 70, u), lerp(110, 170, u), 0, lerp(10, 40, u), -30, 0, T); sh.focus(0, 20, -20);
    return { popups: P(T, 59.08, 'HE STARTED IT!', '#ffffff', .13, true, .9).concat(P(T, 60.0, 'THE WHOLE CITY!', '#7fd0ff', .13, true)), punch: T > 59.9 ? 60.0 : 59.08 };
  } };
});
// 40 question + end card – floating above the rooftop pool
S(61.47, TOTAL, () => {
  const { sh, scene } = roof({}); const c = ben('grin'); scene.add(c.g); const gm = grandma('grin'); scene.add(gm.g); const m = mayor('grin'); scene.add(m.g);
  return { ...sh, update(T) {
    c.g.position.set(0, 10 + Math.sin(T * 1.6) * .5, 8); c.g.rotation.set(0, 0, PI); floatPose(c, T, .5); gm.g.position.set(-6.5, 1, 9); cheerPose(gm, T); m.g.position.set(7, 3 + Math.sin(T * 2 + 1) * .6, 9); m.g.rotation.z = .5; floatPose(m, T); hic(m, T, 62.43);
    const u = ease(seg(T, 61.47, 64)); look(sh.camera, lerp(2, 0, u), 7, lerp(25, 27, u), 0, 5.5, 8, 0, T); sh.focus(0, 0, 8);
    const end = T > 64.0;
    return { popups: end ? [] : P(T, 61.5, 'FLOAT', '#7fd0ff', .13, true, .93).concat(P(T, 62.43, 'OR FALL?', '#ffd23a', .13, true)), punch: T > 62.4 ? 62.43 : 61.5, endcard: end ? T - 64.0 : undefined };
  } };
});
