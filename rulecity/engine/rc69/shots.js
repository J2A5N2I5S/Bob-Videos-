// RC69 – In a town where the last person to fall asleep becomes invisible until morning (baker steals his own cookies, grandma scares the bingo club, kids with ten sodas fall asleep first; night guard Nina protects the Golden Teddy in the biggest toy store, midnight – she disappears; alarm, a masked thief grabs the teddy – chase through the toy aisles, toy train, ball mountain, giant rocking horse crashes out the window; Nina jumps off the roof onto his back, pulls off the mask – twist: it's the mayor's cat, who never sleeps and wanted the teddy for her bed). Timed to rc69/words.json (voice gaps cut, atempo 1.08)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, makeShell, look, confettiSystem, dustSystem, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const TOTAL = 66.3;
const ENDT = 63.2;
export const SHOTS = [];
export const EVENTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const E = (k, t, g = .6, d) => EVENTS.push(d === undefined ? [k, t, g] : [k, t, g, d]);
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2, PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DOWN = V(0, -1, 0);
function aim(arm, x, y, z) { arm.quaternion.setFromUnitVectors(DOWN, V(x, y, z).normalize()); }
const arc = (a, b, h, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(PI * clamp(u)) * h, lerp(a.z, b.z, u));

// ---------- ghost (invisibility) ----------
const GH = new Map();
function ghost(c, k) {
  const op = lerp(1, .4, k);
  c.g.traverse(m => {
    if (!m.isMesh) return; if (m.userData.noGhost) { m.material.opacity = .16 * (1 - k * .5); return; } const mats = Array.isArray(m.material) ? m.material : [m.material];
    const out = mats.map(mat => { if (mat.userData.ghost) return mat; let cl = GH.get(mat); if (!cl) { cl = mat.clone(); cl.userData.ghost = true; cl.transparent = true; if (cl.emissive) cl.emissive = new THREE.Color(0x3fc8ff); GH.set(mat, cl); } return cl; });
    out.forEach(cl => { cl.opacity = op; cl.depthWrite = k < .5; if (cl.emissiveIntensity !== undefined) cl.emissiveIntensity = k * 1.2; });
    m.material = Array.isArray(m.material) ? out : out[0]; m.castShadow = k < .5;
  });
}

// ---------- characters ----------
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
// Nina: night guard – navy uniform, cap with gold badge, long dark hair, flashlight in the right hand
function nina(f = 'determined') {
  const c = makeChar({ skin: SKINS.tan, shirt: 0x2c3e80, pants: 0x1b2440, hair: 'cap', capColor: 0x1b2440, face: f, badge: true, shoes: 0x111111 });
  box(c.head, 1.46, 1.5, .4, 0x2a1d14, 0, .55, -.55, .15); box(c.head, .26, 1.0, 1.0, 0x2a1d14, -.68, .75, -.1, .08); box(c.head, .26, 1.0, 1.0, 0x2a1d14, .68, .75, -.1, .08);
  box(c.hips, 2.04, .25, 1.04, 0x111111, 0, .15, 0, .04); box(c.hips, .5, .3, .1, 0xffd23a, 0, .15, .54, .03);
  const fl = new THREE.Group(); fl.position.set(0, -1.9, .3); c.armR.add(fl); box(fl, .4, .4, 1.3, 0x222222, 0, 0, .2, .08); const lens = box(fl, .5, .5, .12, M(0xfff6b0, { emissive: 0xfff2a0, emissiveIntensity: 1.2 }), 0, 0, .9, .05);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.2, 9, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff6c0, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide })); beam.rotation.x = -HALF; beam.position.z = 5.4; beam.userData.noGhost = true; beam.castShadow = false; fl.add(beam);
  c.fl = fl; c.beam = beam; c.lens = lens; return c;
}
// thief: striped black outfit, beanie + bandit mask; reveal(k) = cat ears, whiskers, pink nose, tail (orange fur skin)
function thief(f = 'angry') {
  const c = makeChar({ skin: 0xf0a040, shirt: 0x1d1f26, pants: 0x1d1f26, hair: 'bald', face: f, shoes: 0x111111 });
  [.5, 1.1, 1.7].forEach(y => box(c.hips, 2.05, .22, 1.05, 0xf2f2f2, 0, y, 0, .04)); [-1.5, 1.5].forEach(x => box(c.hips, 1.0, .2, 1.0, 0xf2f2f2, x, 1.2, 0, .04));
  const hat = new THREE.Group(); c.head.add(hat); box(hat, 1.44, .6, 1.44, 0x111111, 0, 1.4, 0, .2); const pom = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), M(0x111111)); pom.position.y = 1.8; hat.add(pom);
  const mask = new THREE.Group(); c.head.add(mask); box(mask, 1.38, .42, .12, 0x0d0d0d, 0, .82, .64, .05); [-.55, .55].forEach(x => box(mask, .3, .16, .12, 0x0d0d0d, x * 1.25, .9, .6, .04));
  const cat = new THREE.Group(); c.head.add(cat);
  [-.42, .42].forEach(x => { const e = new THREE.Mesh(new THREE.ConeGeometry(.34, .7, 4), M(0xf0a040)); e.position.set(x, 1.55, 0); e.rotation.y = PI / 4; cat.add(e); const ei = new THREE.Mesh(new THREE.ConeGeometry(.18, .45, 4), M(0xff9fb5)); ei.position.set(x, 1.5, .14); ei.rotation.y = PI / 4; cat.add(ei); });
  box(cat, .26, .2, .1, 0xff7fa0, 0, .5, .7, .05); [-1, 1].forEach(s => [.44, .56].forEach(y => { const w = box(cat, .7, .04, .04, 0x2b2b2b, s * .75, y, .68, .01); w.rotation.z = s * (y - .5) * 2; }));
  [[-.2, 1.43, .62], [.2, 1.43, .62], [0, 1.4, .62]].forEach(([x, y, z], i) => box(cat, .12, .22, .04, 0xc06a20, x, y - (i === 2 ? .04 : 0), z, .02));
  const tail = new THREE.Group(); tail.position.set(0, .3, -.5); c.hips.add(tail); box(tail, .35, .35, 2.2, 0xf0a040, 0, .2, -1.0, .15).rotation.x = -.5; box(tail, .37, .37, .5, 0xffffff, 0, .75, -1.95, .15);
  c.hat = hat; c.mask = mask; c.cat = cat; c.tail = tail;
  c.reveal = (k) => { hat.visible = mask.visible = k < .5; cat.visible = tail.visible = k >= .5; cat.scale.setScalar(k >= .5 ? lerp(.3, 1, easeOut((k - .5) * 2)) : 1); };
  c.reveal(0); return c;
}
function baker(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, pants: 0x3a3f4a, hair: 'bald', face: f, mustache: true }); box(c.head, 1.4, .9, 1.4, 0xffffff, 0, 1.75, 0, .3); box(c.head, 1.46, .22, 1.46, 0xf0f0f0, 0, 1.32, 0, .05); box(c.hips, 1.6, 1.8, .1, 0xf3e6c8, 0, .8, .53, .05); return c; }
function granny(f = 'grin', i = 0) { const c = makeChar({ skin: SKINS.pale, shirt: [0xb04a8a, 0x6a9a5a, 0x5a7ac0, 0xd07a3a][i % 4], pants: 0x5a5f6a, hair: 'bun', hairColor: 0xdedede, face: f, dress: [0xb04a8a, 0x6a9a5a, 0x5a7ac0, 0xd07a3a][i % 4] }); return c; }
function mayorPj(f = 'shock') { const c = makeChar({ skin: SKINS.light, shirt: 0x8fb8ff, pants: 0x8fb8ff, hair: 'nightcap', face: f, mustache: true, shoes: 0xff8fc8 }); [.5, 1.2, 1.9].forEach(y => box(c.hips, 2.04, .14, 1.04, 0xffffff, 0, y, 0, .03)); return c; }
function sitPose(c, y = 1.95) { resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -HALF; c.hips.position.y = y; }
function pointPose(c, T) { resetPose(c); aim(c.armR, -.25, .35, 1); c.armL.rotation.z = -.2; c.hips.position.y = 2 + Math.sin(T * 3) * .03; }
function flashPose(c, T, yaw = 0) { resetPose(c); aim(c.armR, Math.sin(yaw) * .6, -.15, 1); c.armL.rotation.z = -.15; c.hips.position.y = 2 + Math.sin(T * 2) * .03; }

// ---------- props ----------
function teddy(parent, gold = true, s = 1) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  const m = gold ? M(0xffc93a, { metalness: .7, roughness: .25, emissive: 0x7a5200, emissiveIntensity: .5 }) : M(0xb07a4a);
  const ball = (r, x, y, z) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; };
  ball(.9, 0, .95, 0); ball(.65, 0, 2.15, 0); ball(.26, -.5, 2.7, 0); ball(.26, .5, 2.7, 0); ball(.3, 0, 2.0, .55);
  [-.75, .75].forEach(x => { ball(.32, x, 1.2, .25); ball(.36, x * .6, .3, .35); });
  box(g, .12, .12, .05, 0x2b1a0a, -.22, 2.3, .58, .02); box(g, .12, .12, .05, 0x2b1a0a, .22, 2.3, .58, .02); box(g, .16, .1, .06, 0x2b1a0a, 0, 2.08, .84, .02);
  const bow = box(g, .8, .3, .2, 0xe8322c, 0, 1.6, .55, .06);
  return g;
}
function glowFX(scene, n = 26) { const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.15 + r() * .18, 0), new THREE.MeshBasicMaterial({ color: [0xffe066, 0xffffff, 0x8fe3ff][i % 3], fog: false })); scene.add(m); ps.push({ m, a: r() * 6.3, rr: .8 + r() * 2.5, h: r() * 5, sp: .8 + r() * 1.5 }); } return (T, x, y, z, k = 1, s = 1) => ps.forEach(p => { p.m.visible = k > 0; const a = p.a + T * p.sp * 2; p.m.position.set(x + Math.cos(a) * p.rr * s, y + ((p.h + T * p.sp * 2) % 5) * s, z + Math.sin(a) * p.rr * s); p.m.rotation.set(T * 3, T * 4, 0); p.m.scale.setScalar(k * s); }); }
function zTex() { return canvasTex(128, 128, g => { g.font = `700 96px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#1d2a5a'; g.strokeText('Z', 64, 66); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 66); }); }
let ZT = null;
function zzz(scene, n = 3) { if (!ZT) ZT = zTex(); const ps = [...Array(n)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ZT, transparent: true, depthWrite: false, fog: false })); scene.add(s); return s; }); return (T, p, sc = 1) => ps.forEach((s, i) => { const u = ((T * .6) + i / n) % 1; s.position.set(p.x + u * 1.6 * sc + Math.sin(u * 8) * .3 * sc, p.y + u * 3 * sc, p.z); s.scale.setScalar((.5 + u * .7) * sc); s.material.opacity = 1 - u; }); }
function shards(scene, n = 40) { const r = rng(4); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.6 + r(), .6 + r(), .06), new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: .7, roughness: .1 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 18, 4 + r() * 10, 6 + r() * 14), s: V(r() * 8, r() * 8, r() * 8), o: V((r() - .5) * 8, 1 + r() * 8, 0) }); } return (t, c) => ps.forEach(p => { p.m.visible = t > 0 && t < 2; if (!p.m.visible) return; p.m.position.set(c.x + p.o.x + p.v.x * t, Math.max(.05, c.y + p.o.y + p.v.y * t - 12 * t * t), c.z + p.o.z + p.v.z * t); p.m.rotation.set(p.s.x * t, p.s.y * t, p.s.z * t); }); }
// bouncy ball mountain: instanced spheres in a cone; tick(T, t0) scatters them with bounces
function ballPile(scene, cx, cz, n = 170, R0 = 7, H = 7) {
  const r = rng(21); const geo = new THREE.SphereGeometry(.75, 12, 8); const mat = new THREE.MeshStandardMaterial({ roughness: .35 });
  const im = new THREE.InstancedMesh(geo, mat, n); im.castShadow = true; scene.add(im); const cols = [0xff4f7b, 0xffd23a, 0x4fc3ff, 0x7dff6a, 0xff8a3a, 0xb56bff];
  const B = []; for (let i = 0; i < n; i++) { const h = Math.pow(r(), 1.4) * H; const rad = (1 - h / H) * R0 * Math.sqrt(r()); const a = r() * 6.3; B.push({ p: V(cx + Math.cos(a) * rad, .75 + h, cz + Math.sin(a) * rad), v: V(Math.cos(a) * (6 + r() * 14), 6 + r() * 10, Math.sin(a) * (6 + r() * 14) + 4), ph: r() }); im.setColorAt(i, new THREE.Color(cols[i % cols.length])); }
  const d = new THREE.Object3D();
  return { im, tick(T, t0) { const t = Math.max(0, T - t0); B.forEach((b, i) => { let x = b.p.x, y = b.p.y, z = b.p.z; if (t > 0) { const damp = (1 - Math.exp(-t * .8)) / .8; x += b.v.x * damp; z += b.v.z * damp; const per = .55 + b.ph * .4; y = .75 + (b.p.y - .75) * Math.exp(-t * 6) + Math.abs(Math.sin(t * PI / per)) * (2 + b.ph * 5) * Math.exp(-t * .9); } d.position.set(x, y, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; } };
}
// giant rocking horse facing +z; seat y ≈ 5.2·s; rock(a)
function rockHorse(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s); const body = new THREE.Group(); g.add(body);
  const rg = new THREE.TorusGeometry(7, .3, 8, 40, .9); rg.rotateZ(-HALF - .45); rg.rotateY(HALF); const rk = new THREE.Mesh(rg, M(0xb5452f)); rk.position.y = 7.3; body.add(rk);
  const rk2 = rk.clone(); rk.position.x = -1; rk2.position.x = 1; rk2.position.y = 7.3; body.add(rk2);
  box(body, 1.8, 1.8, 4.2, 0xf4efe6, 0, 3.6, 0, .4); [[-.6, 1.5], [.6, 1.5], [-.6, -1.5], [.6, -1.5]].forEach(([x, z]) => box(body, .5, 2.4, .5, 0xf4efe6, x * 1.3, 1.6, z, .15));
  const nk = box(body, 1.2, 2.6, 1.2, 0xf4efe6, 0, 5.0, 2.0, .3); nk.rotation.x = .4; const hd = box(body, 1.2, 1.2, 2.2, 0xf4efe6, 0, 6.2, 3.1, .3);
  box(body, .5, 2.6, 1.4, 0xe8322c, 0, 5.3, 1.5, .2).rotation.x = .4; box(body, .14, .3, .3, 0x111111, .62, 6.5, 3.4, .04); box(body, .14, .3, .3, 0x111111, -.62, 6.5, 3.4, .04);
  [-.35, .35].forEach(x => box(body, .3, .6, .3, 0xf4efe6, x, 7.0, 2.6, .08)); box(body, 1.9, .3, 1.6, 0xe8322c, 0, 4.6, -.2, .08); const tl = box(body, .5, 2.2, .5, 0xe8322c, 0, 3.6, -2.4, .2); tl.rotation.x = -.5;
  [-1, 1].forEach(sx => [[-1.8, 'a'], [1.2, 'b']].forEach(([z]) => { const sp = new THREE.Mesh(new THREE.CircleGeometry(.35, 10), M(0x5a8ad8)); sp.position.set(sx * .91, 3.7, z); sp.rotation.y = sx * HALF; body.add(sp); }));
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, body, rock(a) { body.rotation.x = a; body.position.y = -Math.abs(a) * 1.2; } };
}
function seatOn(c, hr, s) { hr.body.add(c.g); c.g.position.set(0, 3.35, -.2); c.g.scale.setScalar(1 / s); c.g.rotation.set(0, 0, 0); resetPose(c); c.legL.rotation.set(-1.2, 0, -.5); c.legR.rotation.set(-1.2, 0, .5); aim(c.armL, -.2, -.3, 1); aim(c.armR, .2, -.3, 1); }

// ---------- sets ----------
function moonSky(scene) { const mo = new THREE.Mesh(new THREE.SphereGeometry(12, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false })); mo.position.set(-60, 95, -260); scene.add(mo);
  const r = rng(3); const pts = []; for (let i = 0; i < 400; i++) { const a = r() * PI * 2, e = .15 + r() * 1.2; pts.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380 - 60); }
  const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); scene.add(new THREE.Points(gm, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, fog: false }))); }
function night(o = {}) { const sh = makeShell({ sky: o.sky ?? 0x17204a, fog: o.fog === null ? null : (o.fog ?? [150, 520]), sun: o.sun ?? 1.3, hemi: o.hemi ?? .95, shadowSize: o.ss ?? 46 }); sh.camera.far = 900; sh.camera.updateProjectionMatrix(); sh.sun.color.setHex(0xc8d6ff); sh.hemi.color.setHex(0x9fb4ff); sh.hemi.groundColor.setHex(0x3a3550); return sh; }
// town at night: road along x (z 0), buildings z -20, TOY TOWN store at x 0 (front z -10, h 16, big window), clock tower at x -70; lit windows list
function town(o = {}) {
  const sh = night(o); const { scene } = sh; ground(scene, 0x3f6e48, 1600); moonSky(scene);
  patch(scene, 0, 0, 1600, 14, 0x3e424c, .03); for (let i = -90; i < 90; i++) patch(scene, i * 7, 0, 3, .35, 0xdddddd, .04); patch(scene, 0, -8.5, 1600, 3.5, 0x8a8e96, .035); patch(scene, 0, 8.5, 1600, 3.5, 0x8a8e96, .035);
  const wins = []; const winMat = () => new THREE.MeshStandardMaterial({ color: 0x2a3050, emissive: 0xffd77a, emissiveIntensity: 1 });
  for (let i = -8; i <= 8; i++) { if (i === 0) continue; const x = i * 18; const h = 12 + (i * 37 % 7 + 7) % 7 * 1.5; const col = COLS[(i + 16) % 8]; box(scene, 14, h, 12, col, x, h / 2, -20, .1); box(scene, 14.8, .8, 12.8, 0x2b2f3a, x, h + .4, -20, .05);
    for (let fy = 0; fy < Math.floor((h - 3) / 4); fy++) for (let fx = -1; fx <= 1; fx++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.4), winMat()); w.position.set(x + fx * 4, 4 + fy * 4, -13.95); scene.add(w); wins.push({ w, x: x + fx * 4, y: 4 + fy * 4 }); }
    box(scene, 2.6, 4.2, .3, 0x5a3a24, x, 2.1, -13.9, .05); }
  // toy store
  const st = new THREE.Group(); scene.add(st); box(st, 34, 16, 20, 0xff7fb0, 0, 8, -20, .2); box(st, 35, 1, 21, 0xffd23a, 0, 16.5, -20, .1);
  const win = box(st, 24, 8, .3, M(0x9fe0ff, { emissive: 0x3a7aa0, emissiveIntensity: .5, transparent: true, opacity: .8 }), 0, 5, -9.85, .05);
  const sg = sign('TOY TOWN', 22, 4.2, '#ffd23a', '#e8322c', { border: '#e8322c' }); sg.position.set(0, 12.5, -9.8); st.add(sg);
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), M(COLS[i], { emissive: COLS[i], emissiveIntensity: .3 })); b.position.set(-9 + i * 4.5, 2.2, -11); st.add(b); }
  const tb = teddy(st, false, 1.6); tb.position.set(8, 17, -16);
  if (o.tower !== false) { box(scene, 8, 40, 8, 0xc9b48a, -70, 20, -30, .1); const cf = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshStandardMaterial({ color: 0xfff8e0, emissive: 0xfff0c0, emissiveIntensity: .6 })); cf.position.set(-70, 34, -25.9); scene.add(cf); const hh = box(scene, .4, 2.2, .1, 0x111111, -70, 35, -25.8, .02); const mh = box(scene, .3, 2.9, .1, 0x111111, -70, 35.3, -25.75, .02); const rf = new THREE.Mesh(new THREE.ConeGeometry(6.5, 7, 4), M(0x7a3a2a)); rf.position.set(-70, 43.5, -30); rf.rotation.y = PI / 4; scene.add(rf); }
  for (let i = -6; i <= 6; i++) { lamp(scene, i * 24 + 12, -10.5); }
  return { sh, scene, wins, st, win, setLights(k, keep = -1) { wins.forEach((w, i) => w.w.material.emissiveIntensity = i === keep ? 1 : clamp(k - (i * .37 % 1) * .6, 0, 1) * 1); } };
}
// toy store interior: main aisle along z (x ±6), shelf rows at x ±10 and ±22 (z -34…22), pedestal (0,0,-30), front window wall z 40, ceiling 22
function store(o = {}) {
  const sh = makeShell({ sky: 0x0f1428, fog: null, sun: .8, hemi: .75, shadowSize: 50 }); const { scene } = sh; sh.hemi.color.setHex(0x8a9cff); sh.sun.color.setHex(0xaabbff);
  const fl = canvasTex(256, 256, g => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#8a78b8' : '#b3a6d6'; g.fillRect(i * 64, j * 64, 64, 64); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(10, 14);
  room(scene, 64, 84, 22, 0x3a4f9a, new THREE.MeshStandardMaterial({ map: fl, roughness: .5 }));
  const pls = [[0, 18, 26], [0, 18, 0], [0, 18, -24]].map(([x, y, z]) => { const l = new THREE.PointLight(0xffe6c0, 170, 60); l.position.set(x, y, z); scene.add(l); return l; });
  const alarm = [[-14, 21, 0], [14, 21, -20], [0, 21, 20]].map(([x, y, z]) => { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); const m = box(g, 1.6, 1, 1.6, M(0xff2020, { emissive: 0xff0000, emissiveIntensity: 0 }), 0, 0, 0, .3); const l = new THREE.PointLight(0xff2020, 0, 60); l.position.y = -2; g.add(l); return { g, m, l }; });
  const r = rng(o.seed ?? 5); const toyCols = [0xff4f7b, 0xffd23a, 0x4fc3ff, 0x7dff6a, 0xff8a3a, 0xb56bff, 0xffffff];
  [-22, -10, 10, 22].forEach(x => { box(scene, 3.2, 10, 56, 0x5a6aa8, x, 5, -6, .1); [2.4, 5.4, 8.4].forEach(y => box(scene, 4, .3, 56, 0xbfc3d6, x, y, -6, .04)); for (let z = -32; z < 20; z += 2.6) [2.4, 5.4, 8.4].forEach(y => { const k = r(); const w = 1.4 + r() * .8, h = 1.2 + r() * 1.3; const c = toyCols[Math.floor(r() * 7)]; [-1, 1].forEach(s => { if (k < .25) { const b = new THREE.Mesh(new THREE.SphereGeometry(.75, 10, 8), M(c)); b.position.set(x + s * 1.3, y + .9, z); scene.add(b); } else box(scene, 1.2, h, w, c, x + s * 1.2, y + .15 + h / 2, z, .1); }); }); });
  [-1, 1].forEach(s => { const sg = sign(s < 0 ? 'ROBOTS' : 'TEDDIES', 8, 1.8, '#ffd23a', '#2c3e80', { border: '#2c3e80' }); sg.position.set(s * 16, 14, 18); scene.add(sg); const sg2 = sg.clone(); sg2.rotation.y = PI; sg2.position.z = 17.7; scene.add(sg2); });
  // pedestal + golden teddy
  const ped = new THREE.Group(); ped.position.set(0, 0, -30); scene.add(ped); box(ped, 5, 3.6, 5, 0xffffff, 0, 1.8, 0, .2); box(ped, 5.6, .4, 5.6, 0xffd23a, 0, 3.7, 0, .1); const rope = box(ped, 12, .2, .2, 0xe8322c, 0, 2.2, 5, .05);
  const td = teddy(ped, true, 1.15); td.position.y = 3.9; const spot = new THREE.SpotLight(0xfff0c0, 900, 50, .35, .5); spot.position.set(0, 21, -24); spot.target = td; scene.add(spot);
  const gs = sign('GOLDEN TEDDY', 9, 2, '#e8322c', '#ffd23a', { border: '#ffd23a' }); gs.position.set(0, 14, -41.7); scene.add(gs);
  // front wall window (z 41.7)
  const fw = box(scene, 26, 10, .3, M(0x9fe0ff, { transparent: true, opacity: .45, emissive: 0x1a2a50, emissiveIntensity: .5 }), 0, 6, 41.6, .03); const ts = sign('TOY TOWN', 14, 3, '#ff7fb0', '#ffffff'); ts.rotation.y = PI; ts.position.set(0, 15, 41.6); scene.add(ts);
  // skylight
  box(scene, 8, .3, 8, M(0x3a4a80, { emissive: 0x2a3a70, emissiveIntensity: .8 }), 0, 21.9, -30, .03);
  // toy train track along x = -3 (z 30 … -20)
  const track = new THREE.Group(); scene.add(track); box(track, .25, .2, 56, 0x8a8f99, -3.8, .1, 4, .02); box(track, .25, .2, 56, 0x8a8f99, -2.2, .1, 4, .02); for (let z = -24; z < 32; z += 1.5) box(track, 2.6, .12, .4, 0x6d4226, -3, .06, z, .02);
  const train = new THREE.Group(); scene.add(train); const loco = new THREE.Group(); train.add(loco); box(loco, 2.2, 1.8, 3.6, 0xe8322c, 0, 1.3, 0, .2); box(loco, 2.2, 1.6, 1.6, 0x2c3e80, 0, 3.0, -1, .2); const ch = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 1.4, 10), M(0x222222)); ch.position.set(0, 2.9, 1.1); loco.add(ch); [-1.2, 1.2].forEach(z => [-1.15, 1.15].forEach(x => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .3, 14), M(0xffd23a)); w.rotation.z = HALF; w.position.set(x, .5, z); loco.add(w); }));
  [1, 2].forEach(i => { const car = box(train, 2.2, 1.4, 3, [0xffd23a, 0x3fae6a][i - 1], 0, 1.1, -4.2 * i, .2); });
  const pile = o.balls !== false ? ballPile(scene, 0, 8) : null;
  const hr = o.horse !== false ? rockHorse(scene, 1.4) : null; if (hr) hr.g.position.set(8, 0, 30);
  return { sh, scene, alarm, ped, td, spot, train, pile, hr, fw, pls,
    alarmOn(T, k = 1) { alarm.forEach((a, i) => { const f = (Math.sin(T * 12 + i) > 0 ? 1 : .2) * k; a.m.material.emissiveIntensity = f * 2; a.l.intensity = f * 260; a.g.rotation.y = T * 6; }); },
    trainAt(z) { train.position.set(-3, 0, z); } };
}
function bakery() { const sh = night({ fog: null, sun: 1.0, hemi: 1.2 }); const { scene } = sh; room(scene, 40, 40, 18, 0xf2c891, M(0xc89a6a)); const l = new THREE.PointLight(0xffd8a0, 220, 50); l.position.set(0, 14, 6); scene.add(l);
  box(scene, 18, 3.4, 4, 0x8a5a35, 0, 1.7, -4, .1); box(scene, 18.4, .3, 4.4, 0xf2f2f2, 0, 3.5, -4, .05); box(scene, 5, .2, 3, 0x9aa0a8, 0, 3.7, -4, .05);
  const ck = []; for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .2, 14), M(0xc88a3a)); c.position.set(-1.6 + (i % 3) * 1.6, 3.9, -5 + Math.floor(i / 3) * 1); scene.add(c); [-.15, .2].forEach(d => box(c, .14, .1, .14, 0x3a2010, d, .12, d * .8, .02)); ck.push(c); }
  const sg = sign('BAKERY', 10, 2.2, '#ffffff', '#c0392b', { border: '#c0392b' }); sg.position.set(0, 13, -19.7); scene.add(sg); box(scene, 6, 6, .2, M(0x2a3a70, { emissive: 0x1a2a50, emissiveIntensity: .6 }), -11, 9, -19.8, .03);
  for (let i = 0; i < 4; i++) { const b = box(scene, 2.4, 1.2, 1.2, 0xd8a050, -12 + i * 2.8, 7.2, -19, .5); } box(scene, 14, .3, 2, 0x6d4226, -8, 6.5, -19, .05);
  return { sh, scene, ck }; }
function bingoHall() { const sh = night({ fog: null, sun: 1.0, hemi: 1.2 }); const { scene } = sh; room(scene, 50, 44, 18, 0x9bd0a0, M(0x8a6a4a)); const l = new THREE.PointLight(0xfff0d0, 260, 60); l.position.set(0, 15, 4); scene.add(l);
  const sg = sign('BINGO NIGHT', 16, 3.2, '#ffd23a', '#c0392b', { border: '#c0392b' }); sg.position.set(0, 13, -21.7); scene.add(sg);
  const bd = sign('B 7   I 22   N 41\nG 53   O 68', 14, 5, '#ffffff', '#2c3e80', { border: '#2c3e80' }); bd.position.set(0, 7.5, -21.7); scene.add(bd);
  const tbl = [-7, 7].map(x => { box(scene, 10, .4, 4, 0xffffff, x, 2.9, -2, .05); [-4, 4].forEach(d => box(scene, .4, 2.8, .4, 0x9aa0a8, x + d, 1.4, -2, .05)); return x; });
  const gr = []; tbl.forEach((x, j) => [-3, 0, 3].forEach((d, i) => { const g = granny('happy', i + j * 3); scene.add(g.g); g.g.position.set(x + d, 0, 1); g.g.rotation.y = PI; sitPose(g, 2.0); box(scene, 2.4, 1.9, 2, 0x7a4a2a, x + d, .95, 1.4, .1); const card = box(scene, 1.6, .06, 1.2, 0xfff0a0, x + d, 3.15, -1.2, .02); gr.push(g); }));
  const machine = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 14), new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: .4 })); machine.position.set(14, 5.6, -12); scene.add(machine); box(scene, 2.4, 3.4, 2.4, 0xc0392b, 14, 1.7, -12, .2);
  const balls = [...Array(14)].map((_, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 8), M(COLS[i % 8])); scene.add(b); return b; });
  return { sh, scene, gr, balls }; }
function kidsRoom() { const sh = night({ fog: null, sun: 1.0, hemi: 1.25 }); const { scene } = sh; room(scene, 40, 40, 16, 0xffd6a0, M(0x6fa0d0)); const l = new THREE.PointLight(0xfff0d0, 200, 50); l.position.set(0, 13, 6); scene.add(l);
  box(scene, 12, .4, 5, 0xffffff, 0, 2.9, -2, .05); [-5, 5].forEach(d => box(scene, .4, 2.8, .4, 0x9aa0a8, d, 1.4, -2, .05));
  const kids = [-3.6, 0, 3.6].map((x, i) => { const k = townie('grin', i + 2); k.g.scale.setScalar(.85); scene.add(k.g); k.g.position.set(x, 0, 1.2); k.g.rotation.y = PI; sitPose(k, 2.9); box(scene, 2.2, 1.7, 1.8, 0xe8503f, x, .85, 1.6, .1); return k; });
  const sodas = []; for (let i = 0; i < 10; i++) { const s = new THREE.Group(); s.position.set(-5 + i * 1.1, 3.1, -3.6); s.scale.setScalar(.7); scene.add(s); box(s, .5, 1.3, .5, [0xe8322c, 0x3fae6a, 0xff8a3a][i % 3], 0, .65, 0, .1); box(s, .28, .3, .28, 0xdddddd, 0, 1.45, 0, .05); sodas.push(s); }
  const clk = sign('12:00', 4, 1.6, '#1d1f2a', '#ff4040'); clk.position.set(-10, 10, -19.7); scene.add(clk);
  return { sh, scene, kids, sodas }; }
// rooftop + street outside the store (uses town): roof top y 17 at x ±17, z -30…-10

// =====================================================================
// 1 Nobody can see… – flash-forward: thief sprints at the camera down the aisle with the teddy, ghost Nina right behind
S(0, 1.3, () => {
  const D = store({ balls: false, horse: false }); const { sh, scene } = D; const th = thief('shock'); scene.add(th.g); const n = nina('determined'); scene.add(n.g); const td = teddy(th.armL, true, .55); td.position.set(0, -2.4, .7); td.rotation.x = -HALF;
  return { ...sh, update(T) {
    D.alarmOn(T); D.trainAt(-60); const z = -10 + T * 14; th.g.position.set(1, 0, z); runPose(th, T * 17, 1.1); th.armL.rotation.x = -1.2; th.head.rotation.y = .5 + Math.sin(T * 4) * .2;
    n.g.position.set(-.8, 0, z - 4.5); runPose(n, T * 17 + 1, 1.1); ghost(n, 1);
    const u = ease(seg(T, 0, 1.3)); look(sh.camera, lerp(5, 3, u), lerp(4.2, 5, u), z + lerp(12, 10, u), 0, 3.6, z - 2, shake(T, 0, .3, .7), T); sh.focus(0, 0, z);
    return { popups: P(T, .05, 'INVISIBLE!', '#8fe8ff', .13, true), punch: .02, flash: T < .1 ? .7 : 0, speed: .5 };
  } };
});
E('hit', 0, .6); E('siren', 0, .25, 1.3); E('whoosh', .3, .5);
// 2 …this security guard – close on ghost Nina running, flashlight beam
S(1.3, 2.33, () => {
  const D = store({ balls: false, horse: false }); const { sh, scene } = D; const n = nina('determined'); scene.add(n.g); const gl = glowFX(scene, 20);
  return { ...sh, update(T) {
    D.alarmOn(T); D.trainAt(-60); const z = 4 + (T - 1.3) * 12; n.g.position.set(0, 0, z); runPose(n, T * 16, 1); ghost(n, 1); gl(T, 0, 1.5, z, 1);
    look(sh.camera, 3.5, 5.2, z + 9, 0, 4.0, z, .04, T); sh.focus(0, 0, z);
    return { popups: P(T, 1.4, 'NIGHT GUARD', '#ffffff', .13, true), punch: 1.35, speed: .25 };
  } };
});
E('whoosh', 1.3, .4); E('popup', 1.4, .4);
// 3 …and the thief has no idea – thief looks back over his shoulder: nothing there
S(2.33, 3.7, () => {
  const D = store({ balls: false, horse: false }); const { sh, scene } = D; const th = thief('angry'); scene.add(th.g); const n = nina('grin'); scene.add(n.g); const td = teddy(th.armL, true, .55); td.position.set(0, -2.4, .7); td.rotation.x = -HALF;
  return { ...sh, update(T) {
    D.alarmOn(T, .5); D.trainAt(-60); const z = 10 + (T - 2.33) * 6; th.g.position.set(0, 0, z); runPose(th, T * 12, .7); th.armL.rotation.x = -1.2; th.head.rotation.y = lerp(0, 2.2, ease(seg(T, 2.6, 3.0)));
    n.g.position.set(.5, 0, z - 4); runPose(n, T * 12 + 1, .7); ghost(n, 1);
    const u = ease(seg(T, 2.33, 3.7)); look(sh.camera, lerp(-7, -5, u), 5.0, z + lerp(8, 7, u), 0, 3.8, z - 1.5, 0, T); sh.focus(0, 0, z);
    return { popups: P(T, 2.9, 'NO IDEA!', '#ffd23a', .13, true), punch: 2.9 };
  } };
});
E('popup', 2.9, .4); E('whoosh', 2.6, .3);
// 4 …she's right behind him! – ghost hand reaches for his shoulder
S(3.7, 5.07, () => {
  const D = store({ balls: false, horse: false }); const { sh, scene } = D; const th = thief('angry'); scene.add(th.g); const n = nina('grin'); scene.add(n.g);
  return { ...sh, update(T) {
    D.alarmOn(T, .5); D.trainAt(-60); th.g.position.set(0, 0, 14); idlePose(th, T, .3); th.head.rotation.y = .3;
    n.g.position.set(-.5, 0, 10.5); resetPose(n); const k = ease(seg(T, 3.8, 4.4)); aim(n.armR, lerp(0, .25, k), lerp(-1, .25, k), lerp(0, 1, k)); n.hips.position.y = 2; ghost(n, 1);
    const u = ease(seg(T, 3.7, 5.07)); look(sh.camera, lerp(6, 4.5, u), 5.6, lerp(23, 21, u), -.2, 4.0, 12, shake(T, 4.6, .15, .4), T); sh.focus(0, 0, 12);
    return { popups: P(T, 4.05, 'RIGHT BEHIND HIM!', '#8fe8ff', .13, true), punch: 4.6, vignette: .3 };
  } };
});
E('popup', 4.05, .4); E('hit', 4.6, .4);
// 5 In a town where… – town at night, moon, camera descends
S(5.07, 6.5, () => {
  const Tn = town(); const { sh } = Tn;
  return { ...sh, update(T) {
    Tn.setLights(1); const u = ease(seg(T, 5.07, 6.5)); look(sh.camera, lerp(-40, -20, u), lerp(60, 30, u), lerp(80, 60, u), 0, 8, -20, 0, T); sh.focus(0, 0, -15);
    return { popups: P(T, 5.15, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 5.1 };
  } };
});
E('popup', 5.15, .5);
// 6 …the last person to fall asleep – windows go dark one by one, one stays lit
S(6.5, 8.0, () => {
  const Tn = town({ tower: false }); const { sh } = Tn; const keep = Tn.wins.findIndex(w => w.x === 18 && w.y === 8);
  return { ...sh, update(T) {
    Tn.setLights(1 - seg(T, 6.5, 7.8) * 1.6, keep); const u = ease(seg(T, 6.5, 8)); look(sh.camera, lerp(0, 10, u), 10, 38, lerp(6, 14, u), 8, -14, 0, T); sh.focus(10, 0, -15);
    return { popups: P(T, 6.6, 'LAST ONE AWAKE', '#ffd23a', .13, true), punch: 6.6 };
  } };
});
E('popup', 6.6, .4); [6.8, 7.1, 7.35, 7.6].forEach(t => E('pop', t, .3));
// 7 …becomes invisible until morning – the last one awake in the window fades away
S(8.0, 9.08, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const keep = Tn.wins.findIndex(w => w.x === 18 && w.y === 8); const p = townie('grin', 3); scene.add(p.g); box(scene, 3.2, .3, 1.4, 0xdddddd, 18, 6.3, -13.4, .05); p.g.scale.setScalar(.45); const gl = glowFX(scene, 14);
  return { ...sh, update(T) {
    Tn.setLights(0, keep); p.g.position.set(18, 6.45, -13.4); resetPose(p); p.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; ghost(p, ease(seg(T, 8.2, 8.9))); gl(T, 18, 6.5, -14.2, seg(T, 8.2, 8.5), .4);
    const u = ease(seg(T, 8, 9.08)); look(sh.camera, 18, 8.2, lerp(-4, -6, u), 18, 7.6, -14, 0, T); sh.focus(18, 0, -14);
    return { popups: P(T, 8.2, 'INVISIBLE!', '#8fe8ff', .13, true), punch: 8.2 };
  } };
});
E('grow', 8.2, .5); E('popup', 8.2, .4);
// 8 The baker stays up last… – ghost baker behind his counter
S(9.08, 10.5, () => {
  const B = bakery(); const { sh, scene } = B; const bk = baker('grin'); scene.add(bk.g);
  return { ...sh, update(T) {
    bk.g.position.set(0, 0, -7); resetPose(bk); bk.armL.rotation.z = -.4; bk.armR.rotation.z = .4; ghost(bk, ease(seg(T, 9.3, 10.1)));
    const u = ease(seg(T, 9.08, 10.5)); look(sh.camera, lerp(5, 3, u), 6.5, lerp(9, 7, u), 0, 4.2, -5, 0, T); sh.focus(0, 0, -5);
    return { popups: P(T, 9.2, 'THE BAKER', '#ffffff', .13, true), punch: 9.2 };
  } };
});
E('popup', 9.2, .4); E('grow', 9.5, .3);
// 9 …and steals his own cookies – cookies float off the tray into the invisible mouth
S(10.5, 12.1, () => {
  const B = bakery(); const { sh, scene } = B; const bk = baker('grin'); scene.add(bk.g);
  return { ...sh, update(T) {
    bk.g.position.set(0, 0, -7); resetPose(bk); aim(bk.armR, -.3, .5, 1); ghost(bk, 1); bk.head.rotation.x = Math.sin(T * 14) * .06;
    B.ck.forEach((c, i) => { const u = seg(T, 10.7 + i * .14, 11.2 + i * .14); const a = V(-1.6 + (i % 3) * 1.6, 3.9, -5 + Math.floor(i / 3)); const b = V(0, 6.1, -6.2); c.position.copy(arc(a, b, 1.5, easeIn(u))); c.visible = u < 1; c.rotation.x = u * 6; });
    const u = ease(seg(T, 10.5, 12.1)); look(sh.camera, lerp(-6, -4, u), 6.8, lerp(7, 6, u), 0, 4.8, -5.5, 0, T); sh.focus(0, 0, -5);
    return { popups: P(T, 10.9, 'HIS OWN COOKIES!', '#ffd23a', .13, true), punch: 10.9 };
  } };
});
[10.8, 11.1, 11.4, 11.7].forEach(t => E('pop', t, .4)); E('popup', 10.9, .4);
// 10 A grandma stays up… – ghost grandma creeps behind the bingo players
S(12.1, 13.2, () => {
  const H = bingoHall(); const { sh, scene } = H; const g = granny('grin', 2); scene.add(g.g);
  return { ...sh, update(T) {
    H.gr.forEach((p, i) => { sitPose(p, 2.0); p.head.rotation.x = .3; }); H.balls.forEach((b, i) => b.position.set(14 + Math.sin(T * 5 + i) * 1.2, 5.6 + Math.cos(T * 6 + i * 2) * 1.2, -12 + Math.sin(T * 7 + i) * 1.2));
    g.g.position.set(-1 + (T - 12.1) * 1.5, 0, 5.5); g.g.rotation.y = PI; resetPose(g); g.armL.rotation.z = -1.8; g.armR.rotation.z = 1.8; ghost(g, 1);
    const u = ease(seg(T, 12.1, 13.2)); look(sh.camera, lerp(3, 1, u), 7, lerp(-14, -12, u), 0, 3.6, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 12.2, 'GRANDMA...', '#ffffff', .13, true), punch: 12.2 };
  } };
});
E('popup', 12.2, .4);
// 11 …and scares the whole bingo club – BOO! everyone jumps, bingo balls fly
S(13.2, 15.05, () => {
  const H = bingoHall(); const { sh, scene } = H; const g = granny('grin', 2); scene.add(g.g); const r = rng(8); const vs = H.balls.map(() => V((r() - .5) * 12, 6 + r() * 8, (r() - .5) * 10));
  return { ...sh, update(T) {
    const k = T > 13.55; H.gr.forEach((p, i) => { sitPose(p, 2.0); if (k) { const j = Math.abs(Math.sin((T - 13.55) * 9 + i)) * 2.2 * Math.exp(-(T - 13.55) * .8); p.hips.position.y = 2 + j; p.armL.rotation.z = -2.7; p.armR.rotation.z = 2.7; p.setFace('shock'); } else p.setFace('happy'); });
    H.balls.forEach((b, i) => { const t = T - 13.55; if (t < 0) b.position.set(14 + Math.sin(T * 5 + i), 5.6 + Math.cos(T * 6 + i * 2), -12); else b.position.set(14 + vs[i].x * t, Math.max(.45, 5.6 + vs[i].y * t - 9 * t * t), -12 + vs[i].z * t); });
    g.g.position.set(0, 0, 5.5); g.g.rotation.y = PI; resetPose(g); g.armL.rotation.z = -2.5; g.armR.rotation.z = 2.5; ghost(g, 1);
    const u = ease(seg(T, 13.2, 15.05)); look(sh.camera, lerp(-2, 2, u), 8, lerp(-16, -20, u), 0, 3.5, 1, shake(T, 13.55, .3, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, 13.55, 'BOO!', '#8fe8ff', .13, true), punch: 13.55 };
  } };
});
E('hit', 13.55, .6); E('cheer', 13.6, .4, 1.2); [13.9, 14.2, 14.5].forEach(t => E('boing', t, .3));
// 12 Kids drink ten sodas… – three kids chugging, shaking
S(15.05, 16.3, () => {
  const K = kidsRoom(); const { sh, scene } = K;
  return { ...sh, update(T) {
    K.kids.forEach((k, i) => { sitPose(k, 2.9); aim(k.armR, -.2, .35, 1); k.head.rotation.x = -.15; k.g.position.x = [-3.6, 0, 3.6][i] + Math.sin(T * 40 + i) * .08; k.setFace('grin'); });
    K.sodas.forEach((s, i) => s.rotation.z = Math.sin(T * 30 + i) * .08);
    const u = ease(seg(T, 15.05, 16.3)); look(sh.camera, lerp(2, 0, u), 6.6, lerp(-11.5, -10.5, u), 0, 4.2, 0, .05, T); sh.focus(0, 0, 0);
    return { popups: P(T, 15.35, '10 SODAS!', '#ff8a3a', .13, true), punch: 15.35 };
  } };
});
E('popup', 15.35, .5); E('pop', 15.6, .4); E('pop', 15.9, .4);
// 13 …but they always fall asleep first – heads on the table, Zzz
S(16.3, 18.35, () => {
  const K = kidsRoom(); const { sh, scene } = K; const zs = [0, 1, 2].map(() => zzz(scene, 3));
  return { ...sh, update(T) {
    K.kids.forEach((k, i) => { sitPose(k, 2.9); k.hips.rotation.x = .5; k.head.rotation.x = .5; aim(k.armL, -.1, .2, 1); aim(k.armR, .1, .2, 1); k.setFace('sleep'); zs[i](T + i * .3, V([-3.6, 0, 3.6][i], 5.2, .2), 1); });
    const u = ease(seg(T, 16.3, 18.35)); look(sh.camera, lerp(-3, 3, u), 8.5, -11, 0, 4.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 17.0, 'ZZZ...', '#ffffff', .13, true), punch: 17.0 };
  } };
});
E('popdown', 16.5, .5); E('popup', 17.0, .3);
// 14 Nina is the night guard… – Nina in front of the store, salute, flashlight
S(18.35, 19.8, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const n = nina('grin'); scene.add(n.g);
  return { ...sh, update(T) {
    Tn.setLights(.4); n.g.position.set(0, 0, -5); resetPose(n); const k = ease(seg(T, 18.6, 18.9)); n.armL.rotation.z = lerp(-.1, -2.5, k); n.armL.rotation.x = -.6 * k; aim(n.armR, .2, -.5, 1);
    const u = ease(seg(T, 18.35, 19.8)); look(sh.camera, lerp(4, 2.5, u), 5.2, lerp(6, 4.5, u), 0, 4.0, -5, 0, T); sh.focus(0, 0, -5);
    return { popups: P(T, 18.5, 'NINA', '#ffd23a', .13, true), punch: 18.5 };
  } };
});
E('ding', 18.5, .4);
// 15 …at the biggest toy store in town – store facade, camera rises
S(19.8, 21.2, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const n = nina('happy'); scene.add(n.g);
  return { ...sh, update(T) {
    Tn.setLights(.4); n.g.position.set(0, 0, -5); n.g.rotation.y = PI; idlePose(n, T);
    const u = ease(seg(T, 19.8, 21.2)); look(sh.camera, lerp(-6, 4, u), lerp(3, 10, u), lerp(18, 26, u), 0, lerp(6, 10, u), -12, 0, T); sh.focus(0, 0, -12);
    return { popups: P(T, 19.95, 'BIGGEST TOY STORE', '#ff7fb0', .13, true), punch: 19.95 };
  } };
});
E('popup', 19.95, .5); E('whoosh', 19.8, .4);
// 16 …and tonight… – Nina patrols the aisle with her flashlight
S(21.2, 22.8, () => {
  const D = store(); const { sh, scene } = D; const n = nina('determined'); scene.add(n.g);
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); const z = -6 - (T - 21.2) * 2.5; n.g.position.set(2, 0, z); n.g.rotation.y = PI; runPose(n, T * 7, .25); aim(n.armR, Math.sin(T * 2) * .4, -.1, 1);
    const u = ease(seg(T, 21.2, 22.8)); look(sh.camera, lerp(5, 3, u), 5.5, z - 9, 1.5, 4, z + 2, 0, T); sh.focus(0, 0, z);
    return { popups: P(T, 21.35, 'TONIGHT...', '#ffffff', .13, true) };
  } };
});
E('popup', 21.35, .3);
// 17 …protect the Golden Teddy – teddy on its pedestal, sparkles
S(22.8, 23.95, () => {
  const D = store(); const { sh, scene } = D; const gl = glowFX(scene, 26);
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); D.td.rotation.y = Math.sin(T * 1.5) * .3; gl(T, 0, 4.2, -30, 1, .9);
    const u = ease(seg(T, 22.8, 23.95)); look(sh.camera, lerp(-4, 3, u), 7.6, lerp(-20, -22, u), 0, 5.8, -30, 0, T); sh.focus(0, 0, -30);
    return { popups: P(T, 22.9, 'GOLDEN TEDDY', '#ffd23a', .13, true), punch: 22.9 };
  } };
});
E('ding', 22.9, .5);
// 18 Midnight – clock tower strikes twelve
S(23.95, 24.8, () => {
  const Tn = town(); const { sh } = Tn;
  return { ...sh, update(T) {
    Tn.setLights(.6); const u = ease(seg(T, 23.95, 24.8)); look(sh.camera, -70 + lerp(4, 2, u), lerp(30, 32, u), lerp(2, -4, u), -70, 35, -26, shake(T, 24.0, .3, .5), T); sh.focus(-70, 0, -26);
    return { popups: P(T, 24.0, 'MIDNIGHT!', '#ffd23a', .13, true), punch: 24.0 };
  } };
});
E('ding', 24.0, .8); E('hit', 24.0, .3);
// 19 The whole town falls asleep… – all lights go out, Zzz over the roofs
S(24.8, 26.5, () => {
  const Tn = town(); const { sh, scene } = Tn; const zs = [-36, -18, 18, 36].map(() => zzz(scene, 3));
  return { ...sh, update(T) {
    Tn.setLights(1 - seg(T, 24.9, 25.9) * 1.6); [-36, -18, 18, 36].forEach((x, i) => zs[i](T + i * .2, V(x, 20, -14), 3));
    const u = ease(seg(T, 24.8, 26.5)); look(sh.camera, lerp(20, -10, u), 22, 60, 0, 10, -20, 0, T); sh.focus(0, 0, -15);
    return { popups: P(T, 25.0, 'EVERYONE SLEEPS', '#ffffff', .13, true), punch: 25.0 };
  } };
});
E('powerdown', 25.0, .4);
// 20 …and Nina disappears! – she fades out in a burst of sparkles
S(26.5, 28.1, () => {
  const D = store(); const { sh, scene } = D; const n = nina('shock'); scene.add(n.g); const gl = glowFX(scene, 30);
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); n.g.position.set(0, 0, -16); resetPose(n); n.armL.rotation.z = -.5; n.armR.rotation.z = .5; const k = ease(seg(T, 27.0, 27.6)); ghost(n, k); gl(T, 0, 1, -16, k > 0 && k < 1 ? 1 : k * .5, 1.2);
    const u = ease(seg(T, 26.5, 28.1)); look(sh.camera, lerp(3, 1.5, u), 5.5, lerp(-6, -7, u), 0, 3.9, -16, shake(T, 27.1, .2, .4), T); sh.focus(0, 0, -22);
    return { popups: P(T, 27.1, 'POOF!', '#8fe8ff', .13, true), punch: 27.1 };
  } };
});
E('zap', 27.05, .5); E('grow', 27.1, .4);
// 21 She can't even see her own hands – POV: see-through hands in front of the camera
S(28.1, 29.4, () => {
  const D = store(); const { sh, scene } = D; const n = nina('shock'); scene.add(n.g);
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); n.g.position.set(0, 0, -16); resetPose(n); aim(n.armL, .45, .9, .9); aim(n.armR, -.45, .9, .9); n.head.rotation.x = .15; ghost(n, .9);
    const u = ease(seg(T, 28.1, 29.4)); look(sh.camera, lerp(1.5, .5, u), 5.6, lerp(-7, -8.5, u), 0, 4.6, -15, 0, T); sh.focus(0, 0, -22);
    return { popups: P(T, 28.3, 'MY HANDS?!', '#ffffff', .13, true), punch: 28.3 };
  } };
});
E('popup', 28.3, .4);
// 22 …own hands. – she spins and looks down at herself
S(29.4, 30.4, () => {
  const D = store(); const { sh, scene } = D; const n = nina('shock'); scene.add(n.g);
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); n.g.position.set(0, 0, -16); n.g.rotation.y = (T - 29.4) * 5; resetPose(n); n.head.rotation.x = .5; n.armL.rotation.z = -.8; n.armR.rotation.z = .8; ghost(n, 1);
    look(sh.camera, 0, 8, -6, 0, 3.4, -16, 0, T); sh.focus(0, 0, -22);
    return { popups: P(T, 29.5, 'GONE!', '#8fe8ff', .13, true), punch: 29.5, speed: .2 };
  } };
});
E('whoosh', 29.45, .5);
// 23 CTA 1 – ghost Nina points at the viewer
const CTA1 = { kind: 'comment', t0: 30.45, text: 'COMMENT "GHOST"', sub: 'would you stay up all night?' };
S(30.4, 31.75, () => {
  const D = store(); const { sh, scene } = D; const n = nina('grin'); scene.add(n.g); const gl = glowFX(scene, 16);
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); n.g.position.set(0, 0, -15); pointPose(n, T); ghost(n, .85); gl(T, 0, 1.5, -15, .6);
    const u = ease(seg(T, 30.4, 31.75)); look(sh.camera, lerp(-2, 0, u), 5.6, lerp(-5, -6, u), 0, 4.6, -15, 0, T); sh.focus(0, 0, -20);
    return { cta: CTA1, punch: 30.45 };
  } };
});
S(31.75, 33.0, () => {
  const D = store(); const { sh, scene } = D; const n = nina('grin'); scene.add(n.g);
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); n.g.position.set(0, 0, -20); n.g.rotation.y = .4; pointPose(n, T); ghost(n, .85);
    const u = ease(seg(T, 31.75, 33)); look(sh.camera, lerp(4, 6, u), 6.5, lerp(-7, -8, u), 0, 4.8, -15, 0, T); sh.focus(0, 0, -20);
    return { cta: CTA1 };
  } };
});
E('popup', 30.45, .5); E('ding', 30.6, .3);
// 24 Then the alarm goes off! – red lights spin, red flash
S(33.0, 34.35, () => {
  const D = store(); const { sh, scene } = D; const n = nina('shock'); scene.add(n.g);
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); D.alarmOn(T, T > 33.4 ? 1 : 0); n.g.position.set(-2, 0, -12); n.g.rotation.y = PI; resetPose(n); n.head.rotation.x = -.5; ghost(n, 1);
    const u = ease(seg(T, 33, 34.35)); look(sh.camera, 2, lerp(3.5, 4.5, u), lerp(-2, -4, u), -2, 8, -14, shake(T, 33.45, .3, .8), T); sh.focus(0, 0, -12);
    return { popups: P(T, 33.45, 'ALARM!', '#ff4040', .13, true), punch: 33.45, flash: T > 33.45 && Math.sin(T * 12) > .5 ? .22 : 0, flashColor: '255,0,0' };
  } };
});
E('siren', 33.4, .35, 3.6); E('hit', 33.45, .5);
// 25 A masked thief… – drops down on a rope from the skylight
S(34.35, 35.2, () => {
  const D = store(); const { sh, scene } = D; const th = thief('angry'); scene.add(th.g); const rp = box(scene, .15, 20, .15, 0x8a6a4a, 0, 12, -26.5, .02);
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); D.alarmOn(T); const k = easeOut(seg(T, 34.35, 34.85)); th.g.position.set(0, lerp(14, 0, k), -26.5); th.g.rotation.y = PI; resetPose(th); th.armL.rotation.z = -2.8 * (1 - k); th.armR.rotation.z = 2.8 * (1 - k); rp.position.y = lerp(14, 0, k) + 12;
    const u = ease(seg(T, 34.35, 35.2)); look(sh.camera, lerp(-5, -4, u), 5, lerp(-15, -16, u), 0, lerp(8, 4, u), -27, shake(T, 34.85, .25, .4), T); sh.focus(0, 0, -27);
    return { popups: P(T, 34.5, 'MASKED THIEF!', '#ffffff', .13, true), punch: 34.85 };
  } };
});
E('whoosh', 34.4, .5); E('thud', 34.85, .6);
// 26 …grabs the Golden Teddy – snatch
S(35.2, 36.35, () => {
  const D = store(); const { sh, scene } = D; const th = thief('grin'); scene.add(th.g); D.td.visible = false; const td = teddy(scene, true, 1.0);
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); D.alarmOn(T); th.g.position.set(0, 0, -25.5); th.g.rotation.y = PI; resetPose(th); const k = ease(seg(T, 35.3, 35.6)); aim(th.armL, 0, lerp(-.2, .6, k), -1); aim(th.armR, 0, lerp(-.2, .6, k), -1);
    const h = ease(seg(T, 35.6, 35.9)); td.position.set(0, lerp(3.9, 5.2, h), lerp(-30, -27.2, h)); td.rotation.y = lerp(0, PI, h);
    const u = ease(seg(T, 35.2, 36.35)); look(sh.camera, lerp(6, 5, u), 6.5, lerp(-29, -31, u), 0, 4.6, -27.5, 0, T); sh.focus(0, 0, -27);
    return { popups: P(T, 35.5, 'GRAB!', '#ffd23a', .13, true), punch: 35.6 };
  } };
});
E('pop', 35.6, .5); E('popup', 35.5, .4);
// 27 …and runs! – thief dashes toward the camera
S(36.35, 37.1, () => {
  const D = store(); const { sh, scene } = D; const th = thief('grin'); scene.add(th.g); D.td.visible = false; const td = teddy(th.armL, true, .55); td.position.set(0, -2.4, .7); td.rotation.x = -HALF;
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); D.alarmOn(T); const z = -24 + (T - 36.35) * 16; th.g.position.set(1, 0, z); runPose(th, T * 18, 1.1); th.armL.rotation.x = -1.2;
    look(sh.camera, 2, 4, z + 10 + (T - 36.35) * 4, 0, 3.6, z, .05, T); sh.focus(0, 0, z);
    return { popups: P(T, 36.4, 'RUN!', '#ffffff', .13, true), speed: .5, punch: 36.4 };
  } };
});
E('whoosh', 36.4, .6);
// 28 Nina chases him through the toy aisles – side tracking between shelves
S(37.1, 38.05, () => {
  const D = store(); const { sh, scene } = D; const th = thief('angry'); scene.add(th.g); const n = nina('determined'); scene.add(n.g); const td = teddy(th.armL, true, .55); td.position.set(0, -2.4, .7); td.rotation.x = -HALF; D.td.visible = false;
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); D.alarmOn(T); const z = -14 + (T - 37.1) * 14; th.g.position.set(16, 0, z); runPose(th, T * 18, 1.1); th.armL.rotation.x = -1.2; n.g.position.set(16, 0, z - 6); runPose(n, T * 18 + 1, 1.1); ghost(n, 1);
    look(sh.camera, 19.5, 5, z + 7, 16, 3.5, z - 2.5, .04, T); sh.focus(16, 0, z);
    return { popups: P(T, 37.2, 'CHASE!', '#8fe8ff', .13, true), punch: 37.2, speed: .35 };
  } };
});
E('whoosh', 37.15, .5); E('popup', 37.2, .4);
// 29 …through the toy aisles – low rear shot, toys fly off the shelves
S(38.05, 39.0, () => {
  const D = store(); const { sh, scene } = D; const th = thief('angry'); scene.add(th.g); const n = nina('determined'); scene.add(n.g); D.td.visible = false; const r = rng(2);
  const toys = [...Array(10)].map((_, i) => ({ m: box(scene, 1.2, 1.2, 1.2, COLS[i % 8], 0, 0, 0, .1), x: 14 + (i % 2) * 4, z: -2 + i * 1.6, t0: 38.2 + i * .07, v: V((i % 2 ? 1 : -1) * (2 + r() * 3), 5 + r() * 4, 3 + r() * 4) }));
  return { ...sh, update(T) {
    D.trainAt(24); D.pile.tick(T, 999); D.alarmOn(T); const z = 0 + (T - 38.05) * 14; th.g.position.set(16, 0, z + 5); runPose(th, T * 18, 1.1); n.g.position.set(16, 0, z); runPose(n, T * 18 + 1, 1.1); ghost(n, 1); th.head.rotation.y = 2.6;
    toys.forEach(p => { const t = Math.max(0, T - p.t0); p.m.position.set(p.x + p.v.x * t, Math.max(.6, 5.4 + p.v.y * t - 12 * t * t), p.z + p.v.z * t); p.m.rotation.set(t * 5, t * 4, 0); });
    look(sh.camera, 16.5, 4, z - 10, 16, 4, z + 4, .06, T); sh.focus(16, 0, z);
    return { speed: .4, punch: 38.2 };
  } };
});
E('crash', 38.2, .4); E('boing', 38.5, .3);
// 30 …jumps onto a toy train – Nina lands on the red locomotive and rides it
S(39.0, 40.3, () => {
  const D = store(); const { sh, scene } = D; const n = nina('grin'); scene.add(n.g); D.td.visible = false;
  return { ...sh, update(T) {
    D.pile.tick(T, 999); D.alarmOn(T, .6); const tz = -14 + (T - 39) * 9; D.trainAt(tz); const k = ease(seg(T, 39.0, 39.45)); const p = arc(V(2, 0, tz - 3), V(-3, 2.2, tz), 3, k); n.g.position.copy(p); n.g.rotation.y = 0;
    if (k < 1) { resetPose(n); n.legL.rotation.x = -1; n.legR.rotation.x = .6; n.armL.rotation.z = -2.2; n.armR.rotation.z = 2.2; } else { resetPose(n); n.armL.rotation.z = -2.5 + Math.sin(T * 10) * .2; n.armR.rotation.z = .3; n.legL.rotation.x = -.3; n.hips.position.y = 2 + Math.abs(Math.sin(T * 14)) * .15; }
    ghost(n, .9); const u = ease(seg(T, 39, 40.3)); look(sh.camera, lerp(6, 5, u), 5.6, tz + 10, -3, 3.8, tz, 0, T); sh.focus(-3, 0, tz);
    return { popups: P(T, 39.5, 'TOY TRAIN!', '#ffd23a', .13, true), punch: 39.45 };
  } };
});
E('whoosh', 39.0, .4); E('thud', 39.45, .4); E('whistle', 39.6, .4);
// 31 …and knocks over a mountain of bouncy balls – the train smashes into the pile
S(40.3, 41.95, () => {
  const D = store(); const { sh, scene } = D; const n = nina('shock'); scene.add(n.g); D.td.visible = false;
  return { ...sh, update(T) {
    D.alarmOn(T, .6); const tz = Math.min(2.5, -6 + (T - 40.3) * 9); D.trainAt(tz); D.pile.tick(T, 41.25); n.g.position.set(-3, 2.2, tz); resetPose(n); n.armL.rotation.z = -1.4; n.armR.rotation.z = 1.4; ghost(n, .9);
    const u = ease(seg(T, 40.3, 41.95)); look(sh.camera, lerp(5, 7, u), lerp(10, 13, u), lerp(24, 27, u), 0, 3, 6, shake(T, 41.25, .4, .7), T); sh.focus(0, 0, 6);
    return { popups: P(T, 40.55, 'BALL MOUNTAIN', '#ff4f7b', .13, true), punch: 41.25 };
  } };
});
E('crash', 41.25, .7); E('popup', 40.55, .4);
// 32 …bouncy ba– balls! – balls bounce everywhere
S(41.95, 43.3, () => {
  const D = store(); const { sh, scene } = D; D.td.visible = false;
  return { ...sh, update(T) {
    D.alarmOn(T, .6); D.trainAt(2.5); D.pile.tick(T, 41.25); const u = ease(seg(T, 41.95, 43.3)); look(sh.camera, lerp(-4, 3, u), lerp(3, 5, u), 33, 0, 3, 8, .05, T); sh.focus(0, 0, 10);
    return { popups: P(T, 42.5, 'BOING!', '#7dff6a', .13, true), punch: 42.5 };
  } };
});
[42.0, 42.3, 42.5, 42.75, 43.0].forEach((t, i) => E('boing', t, .35 + i * .02));
// 33 The thief slips… – feet fly up on the balls
S(43.3, 44.4, () => {
  const D = store(); const { sh, scene } = D; const th = thief('shock'); scene.add(th.g); D.td.visible = false; const td = teddy(th.armL, true, .55); td.position.set(0, -2.4, .7); td.rotation.x = -HALF;
  return { ...sh, update(T) {
    D.alarmOn(T, .6); D.trainAt(2.5); D.pile.tick(T, 41.25); th.g.rotation.order = 'YXZ'; const k = ease(seg(T, 43.5, 43.9)); const z = 20 + (T - 43.3) * 5; th.g.position.set(4, lerp(0, 1.8, Math.sin(PI * k)), z); th.g.rotation.set(-k * 1.3, 0, 0); runPose(th, T * 18, 1 - k); th.legL.rotation.x = -1.4 * k; th.legR.rotation.x = -1.1 * k; th.armR.rotation.z = 2.5 * k;
    look(sh.camera, -7, 5.5, z + 11, 4, 2.6, z, shake(T, 43.9, .25, .4), T); sh.focus(4, 0, z);
    return { popups: P(T, 43.5, 'SLIP!', '#ffffff', .13, true), punch: 43.55 };
  } };
});
E('boing', 43.5, .5); E('thud', 43.9, .5);
// 34 …but he jumps onto a giant rocking horse – rocks wildly
S(44.4, 46.05, () => {
  const D = store(); const { sh, scene } = D; const th = thief('grin'); const hr = D.hr; D.td.visible = false; const td = teddy(th.armL, true, .55); td.position.set(0, -2.4, .7); td.rotation.x = -HALF; scene.add(th.g);
  return { ...sh, update(T) {
    D.alarmOn(T, .6); D.trainAt(2.5); D.pile.tick(T, 41.25); const k = ease(seg(T, 44.4, 44.95)); hr.rock(Math.sin((T - 44.95) * 7) * .28 * (k >= 1 ? 1 : 0));
    if (k < 1) { if (th.g.parent !== scene) scene.add(th.g); th.g.scale.setScalar(1); th.g.position.copy(arc(V(4, 0, 22), V(8, 4.9, 29.8), 5, k)); th.g.rotation.set(0, 0, 0); resetPose(th); th.legL.rotation.x = -1; th.armR.rotation.z = 2.4; }
    else { if (th.g.parent !== hr.body) seatOn(th, hr, 1.4); th.armR.rotation.z = 2.6 + Math.sin(T * 12) * .3; }
    const u = ease(seg(T, 44.4, 46.05)); look(sh.camera, lerp(-6, -4, u), 7, lerp(26, 24, u), 7, 6.5, 30, 0, T); sh.focus(8, 0, 30);
    return { popups: P(T, 44.9, 'ROCKING HORSE!', '#ff7fb0', .13, true), punch: 44.95 };
  } };
});
E('whoosh', 44.45, .4); E('thud', 44.95, .5); E('boing', 45.4, .3); E('boing', 45.8, .3);
// 35 …and crashes out the window! – horse bursts through the front glass onto the night street
S(46.05, 47.55, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; Tn.win.visible = false; const hr = rockHorse(scene, 1.4); const th = thief('grin'); const sd = shards(scene, 46); seatOn(th, hr, 1.4); const td = teddy(th.armL, true, .55); td.position.set(0, -2.4, .7); td.rotation.x = -HALF;
  return { ...sh, update(T) {
    Tn.setLights(0); const t = T - 46.05; hr.g.position.set(0, Math.max(0, 6 * Math.sin(PI * clamp(t / 1.0))), -14 + t * 9); hr.rock(Math.sin(t * 7) * .3); th.armR.rotation.z = 2.6; sd(t - .05, V(0, 0, -9.8));
    const u = ease(seg(T, 46.05, 47.55)); look(sh.camera, lerp(10, 14, u), 6, lerp(12, 14, u), 0, 5, -8, shake(T, 46.1, .4, .6), T); sh.focus(0, 0, -8);
    return { popups: P(T, 46.2, 'CRASH!', '#ffffff', .13, true), punch: 46.1 };
  } };
});
E('crash', 46.1, .8); E('ice', 46.15, .6);
// 36 CTA 2 – thief rides the rocking horse down the street, hopping
const CTA2 = { kind: 'follow', t0: 47.6, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' };
S(47.55, 48.85, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; Tn.win.visible = false; const hr = rockHorse(scene, 1.4); const th = thief('grin'); seatOn(th, hr, 1.4); const td = teddy(th.armL, true, .55); td.position.set(0, -2.4, .7); td.rotation.x = -HALF;
  return { ...sh, update(T) {
    Tn.setLights(0); const t = T - 47.55; const x = 6 + t * 10; hr.g.position.set(x, Math.abs(Math.sin(t * 5)) * 2.5, 1); hr.g.rotation.y = HALF; hr.rock(Math.sin(t * 10) * .3); th.armR.rotation.z = 2.6 + Math.sin(T * 12) * .3;
    look(sh.camera, x + 9, 7, 18, x + 1, 7, 0, .05, T); sh.focus(x, 0, 0);
    return { cta: CTA2, punch: 47.6 };
  } };
});
// 37 …Nina on the rooftop edge, ready to jump
S(48.85, 50.1, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const n = nina('determined'); scene.add(n.g);
  return { ...sh, update(T) {
    Tn.setLights(0); n.g.position.set(8, 17, -10.8); n.g.rotation.y = HALF * .6; resetPose(n); n.hips.position.y = 1.8; n.legL.rotation.x = -.4; n.armL.rotation.x = .8; n.armR.rotation.x = .8; ghost(n, .8);
    const u = ease(seg(T, 48.85, 50.1)); look(sh.camera, lerp(16, 18, u), lerp(20, 22, u), lerp(-2, 0, u), 8, 19.5, -11, 0, T); sh.focus(8, 10, -10);
    return { cta: CTA2 };
  } };
});
E('popup', 47.6, .5); E('ding', 47.75, .3); E('boing', 48.0, .3); E('boing', 48.5, .3);
// 38 Nina jumps off the roof – long leap through the night air
S(50.1, 51.55, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const n = nina('grin'); scene.add(n.g); const hr = rockHorse(scene, 1.4); const th = thief('grin'); seatOn(th, hr, 1.4);
  return { ...sh, update(T) {
    Tn.setLights(0); const t = T - 50.1; const k = seg(T, 50.2, 51.55); const p = arc(V(8, 17, -10.8), V(24, 8.6, 1), 6, k); n.g.position.copy(p); n.g.rotation.y = HALF * .6; resetPose(n); n.armL.rotation.z = -2.6; n.armR.rotation.z = 2.6; n.legL.rotation.x = -.8; n.legR.rotation.x = .5; ghost(n, .8);
    const hx = 13 + t * 8; hr.g.position.set(hx, Math.abs(Math.sin(t * 5)) * 2, 1); hr.g.rotation.y = HALF; hr.rock(Math.sin(t * 10) * .3);
    look(sh.camera, p.x + 6, p.y + 3, p.z + 16, p.x + 2, p.y + 1.5, p.z, 0, T); sh.focus(p.x, 0, p.z);
    return { popups: P(T, 50.3, 'JUMP!', '#8fe8ff', .13, true), punch: 50.3, speed: .4 };
  } };
});
E('whoosh', 50.2, .6); E('whoosh', 50.9, .4);
// 39 …lands on the thief's back – impact, both tumble off the horse
S(51.55, 52.75, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const n = nina('grin'); scene.add(n.g); const th = thief('shock'); scene.add(th.g); const hr = rockHorse(scene, 1.4); const du = dustSystem(scene, 10, 0xbfc4d0);
  return { ...sh, update(T) {
    Tn.setLights(0); const t = T - 51.55; hr.g.position.set(26 + t * 10, 0, 1); hr.g.rotation.y = HALF; hr.rock(Math.sin(t * 10) * .3);
    th.g.rotation.order = 'YXZ'; const k = easeOut(seg(T, 51.6, 52.0)); th.g.position.set(24 - k * 2, 0, 2); th.g.rotation.set(-HALF * k, -HALF, 0); resetPose(th); th.armL.rotation.z = -2.6 * k; th.armR.rotation.z = 2.6 * k; th.g.position.y = lerp(6.5, .6, k);
    n.g.rotation.order = 'YXZ'; n.g.position.set(22.5 - k * 2, lerp(9, 2.4, k), 2); n.g.rotation.set(-HALF * k * .8, -HALF, 0); resetPose(n); n.armL.rotation.z = -1.2; n.armR.rotation.z = 1.2; ghost(n, .8); du(T - 52.0, 21, 2);
    look(sh.camera, 23, 4.5, 11.5, 21, 1.6, 2, shake(T, 52.0, .4, .6), T); sh.focus(22, 0, 2);
    return { popups: P(T, 52.0, 'GOTCHA!', '#ffd23a', .13, true), punch: 52.0 };
  } };
});
E('hit', 52.0, .8); E('thud', 52.05, .6);
// 40 …and pulls off his mask! – mask and beanie fly off
S(52.75, 53.95, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const n = nina('determined'); scene.add(n.g); const th = thief('shock'); scene.add(th.g);
  const fly = new THREE.Group(); scene.add(fly); box(fly, 1.44, .6, 1.44, 0x111111, 0, 0, 0, .2); box(fly, 1.38, .42, .12, 0x0d0d0d, 0, -.6, .64, .05);
  return { ...sh, update(T) {
    Tn.setLights(0); th.g.position.set(20, 0, 2); th.g.rotation.y = .3; sitPose(th, .6); th.hat.visible = th.mask.visible = T < 53.2; th.cat.visible = false; th.tail.visible = false; th.setFace('shock');
    n.g.position.set(17.8, 0, .5); n.g.rotation.y = HALF * .8; resetPose(n); const k = ease(seg(T, 52.9, 53.2)); aim(n.armR, .2, lerp(.3, .9, k), 1); ghost(n, .8);
    const f = seg(T, 53.2, 53.95); fly.visible = T > 53.2; fly.position.set(20 - f * 6, 4.8 + f * 6 - f * f * 3, 2 + f * 2); fly.rotation.set(f * 6, f * 4, 0);
    const u = ease(seg(T, 52.75, 53.95)); look(sh.camera, lerp(22, 23, u), 4.8, lerp(11, 10, u), 19.5, 3.4, 2, 0, T); sh.focus(20, 0, 2);
    return { popups: P(T, 53.25, 'MASK OFF!', '#ffffff', .13, true), punch: 53.2 };
  } };
});
E('whoosh', 53.2, .6); E('pop', 53.2, .5);
// 41 But wait… – slow dramatic push-in, the bald orange head in shadow
S(53.95, 54.85, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const th = thief('tired'); scene.add(th.g);
  return { ...sh, update(T) {
    Tn.setLights(0); th.g.position.set(20, 0, 2); sitPose(th, .6); th.reveal(.3); th.hat.visible = th.mask.visible = false; th.head.rotation.x = .4;
    const u = ease(seg(T, 53.95, 54.85)); look(sh.camera, 20.5, 4.4, lerp(12, 9.5, u), 20, 3.2, 2, 0, T); sh.focus(20, 0, 2);
    return { vignette: .6 };
  } };
});
E('heart', 54.0, .5);
// 42 …it's fluffy. – cat ears pop up, whiskers appear
S(54.85, 55.95, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const th = thief('shock'); scene.add(th.g);
  return { ...sh, update(T) {
    Tn.setLights(0); th.g.position.set(20, 0, 2); sitPose(th, .6); th.reveal(lerp(.5, 1, seg(T, 54.9, 55.3))); th.head.rotation.x = lerp(.4, 0, ease(seg(T, 54.9, 55.3))); th.tail.rotation.y = Math.sin(T * 6) * .5;
    look(sh.camera, 20.5, 5.0 - .8, 9.5, 20, 4.2 - .8, 2, 0, T); sh.focus(20, 0, 2);
    return { popups: P(T, 55.05, 'FLUFFY?!', '#ff9fb5', .13, true), punch: 55.0, vignette: .4 };
  } };
});
E('boing', 54.95, .5); E('popup', 55.05, .4);
// 43 The thief is the mayor's cat! – mayor runs out in pajamas, arms wide
S(55.95, 57.75, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const th = thief('grin'); scene.add(th.g); const my = mayorPj('shock'); scene.add(my.g); const n = nina('shock'); scene.add(n.g);
  return { ...sh, update(T) {
    Tn.setLights(0); th.g.position.set(20, 0, 2); th.g.rotation.y = -.3; sitPose(th, .6); th.reveal(1); th.tail.rotation.y = Math.sin(T * 6) * .5;
    const mx = lerp(32, 25.5, ease(seg(T, 55.95, 56.8))); my.g.position.set(mx, 0, 2.5); my.g.rotation.y = -HALF * .45; if (T < 56.8) runPose(my, T * 14, .9); else { resetPose(my); my.armL.rotation.z = -2.4; my.armR.rotation.z = 2.4; my.setFace('love'); }
    n.g.position.set(16.5, 0, 1); n.g.rotation.y = HALF; resetPose(n); n.armL.rotation.z = -.6; n.armR.rotation.z = .6; ghost(n, .8);
    const u = ease(seg(T, 55.95, 57.75)); look(sh.camera, lerp(22, 23.5, u), 5.2, lerp(17, 19, u), 22.8, 3.4, 2, 0, T); sh.focus(21, 0, 2);
    return { popups: P(T, 56.6, "MAYOR'S CAT!", '#ffd23a', .13, true), punch: 56.6 };
  } };
});
E('whoosh', 56.0, .3); E('ding', 56.6, .5);
// 44 She never sleeps either – wide-awake cat eyes close-up
S(57.75, 58.9, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const th = thief('shock'); scene.add(th.g); const gl = glowFX(scene, 14);
  return { ...sh, update(T) {
    Tn.setLights(0); th.g.position.set(20, 0, 2); sitPose(th, .6); th.reveal(1); th.head.rotation.z = Math.sin(T * 3) * .12; th.tail.rotation.y = Math.sin(T * 6) * .5; gl(T, 20, 3.5, 2.5, .6, .7);
    const u = ease(seg(T, 57.75, 58.9)); look(sh.camera, 20.2, 4.1, lerp(8.5, 7.5, u), 20, 3.5, 2, 0, T); sh.focus(20, 0, 2);
    return { popups: P(T, 57.85, 'NEVER SLEEPS!', '#8fe8ff', .13, true), punch: 57.85 };
  } };
});
E('popup', 57.85, .4);
// 45 …she just wanted the teddy for her bed – cat curled in a cat bed hugging the golden teddy, hearts
S(58.9, 60.85, () => {
  const sh = night({ fog: null, sun: 1.0, hemi: 1.2 }); const { scene } = sh; room(scene, 30, 30, 14, 0xc8a0e0, M(0x8a5a35)); const l = new THREE.PointLight(0xffe0b0, 200, 40); l.position.set(0, 10, 6); scene.add(l);
  const th = thief('love'); scene.add(th.g); th.reveal(1); const bed = new THREE.Mesh(new THREE.TorusGeometry(3.2, 1.1, 10, 28), M(0xff8fc8)); bed.rotation.x = -HALF; bed.position.set(0, 1.0, 0); scene.add(bed); const cush = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, .6, 24), M(0xffd6ea)); cush.position.y = .5; scene.add(cush);
  const td = teddy(scene, true, .85); const hts = glowFX(scene, 18, 0); const ps = sign("MAYOR'S CAT", 6, 1.4, '#ffd23a', '#8e44ad', { border: '#8e44ad' }); ps.position.set(0, 7, -14.7); scene.add(ps);
  return { ...sh, update(T) {
    th.g.rotation.order = 'YXZ'; th.g.position.set(0, .3, .2); th.g.rotation.set(0, 0, 0); sitPose(th, 1.0); th.setFace('love'); aim(th.armL, .4, .2, 1); aim(th.armR, -.4, .2, 1); th.tail.rotation.y = Math.sin(T * 4) * .6; th.head.rotation.z = Math.sin(T * 2) * .1;
    td.position.set(0, 2.0, 1.6); hts(T, 0, 4, 1, 1, .8);
    const u = ease(seg(T, 58.9, 60.85)); look(sh.camera, lerp(-4, 3, u), 6.5, lerp(10, 9, u), 0, 3.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 59.6, 'FOR HER BED!', '#ff9fb5', .13, true), punch: 59.6 };
  } };
});
E('heart', 59.6, .6); E('ding', 59.0, .3);
// 46 Would you stay invisible? – ghost Nina shrugs at the camera
S(60.85, 62.15, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const n = nina('grin'); scene.add(n.g); const gl = glowFX(scene, 16);
  return { ...sh, update(T) {
    Tn.setLights(0); n.g.position.set(0, 0, 3); resetPose(n); n.armL.rotation.z = -.9; n.armR.rotation.z = .9; n.armL.rotation.x = -.5; n.armR.rotation.x = -.5; n.head.rotation.z = Math.sin(T * 3) * .1; ghost(n, .75); gl(T, 0, 1, 3, .6);
    const u = ease(seg(T, 60.85, 62.15)); look(sh.camera, 1.2, 5.3, lerp(12, 10.5, u), 0, 4.2, 3, 0, T); sh.focus(0, 0, 3);
    return { popups: P(T, 60.95, 'WOULD YOU STAY INVISIBLE?', '#8fe8ff', .13, true), punch: 60.95 };
  } };
});
E('popup', 60.95, .4);
// 47 Follow for part two! + end card – Nina fades in and out, the cat grins behind with the teddy
S(62.15, TOTAL, () => {
  const Tn = town({ tower: false }); const { sh, scene } = Tn; const n = nina('grin'); scene.add(n.g); const th = thief('grin'); scene.add(th.g); th.reveal(1); const td = teddy(scene, true, .6); const cf = confettiSystem(scene, 40, V(0, 12, -2));
  return { ...sh, update(T) {
    Tn.setLights(0); n.g.position.set(-2, 0, 3); resetPose(n); n.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; ghost(n, .5 + Math.sin(T * 3) * .35);
    th.g.position.set(3, 0, 1); th.g.rotation.y = -.3; idlePose(th, T); th.tail.rotation.y = Math.sin(T * 6) * .5; aim(th.armL, .2, -.2, 1); td.position.set(3.6, 2.2, 2.6); cf((T - 62.2) % 2.6);
    const u = ease(seg(T, 62.15, 64.5)); look(sh.camera, lerp(1, 2, u), lerp(5, 7.5, u), lerp(13, 20, u), .5, lerp(4.2, 5.5, u), 0, 0, T); sh.focus(0, 0, 0);
    const end = T > ENDT;
    return { popups: end ? [] : P(T, 62.2, 'FOLLOW!', '#ff2d55', .13, true), punch: T < 62.5 ? 62.2 : undefined, endcard: end ? T - ENDT : undefined };
  } };
});
E('popup', 62.2, .4); E('ding', ENDT, .4);
