// RC62 – In a town where every sneeze makes it snow (mailman's truck becomes a sled, grandma's pool an ice rink, the mayor stuck in a snowman for a week; allergic ice-cream man Paco at the summer beach festival – one sniff, ACHOO, snow on the hot sand, snowballs at the lifeguard; ten sneezes in a row: the water slide freezes, a blizzard over the dunes, his ice-cream truck slides down the hill like a giant sled, past the sand castles, over the volleyball net, onto the frozen pier, the brake breaks, it flies off and lands on the frozen ocean – twist: a tickle on his nose, PENGUINS, the zoo penguins tickled him with a feather all day because they wanted a winter vacation). Timed to rc62/words.json (voice atempo 1.15)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, sign, ground, patch, vehicle, makeShell, look, confettiSystem } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2, PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WP = (o) => o.getWorldPosition(V(0, 0, 0));
const arc = (a, b, h, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(PI * clamp(u)) * h, lerp(a.z, b.z, u));
const SNOW = 0xf4f8ff;
const LEFT = new THREE.Vector3(-1, .25, .3).normalize();
const C = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(k));

// ---------- characters ----------
function paco(f = 'happy') {
  const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, sleeve: 0xffffff, vest: 0xff8fab, pants: 0x2f7bd8, hair: 'bald', face: f, shoes: 0x8a5a35 });
  box(c.head, 1.45, .5, 1.45, 0xffffff, 0, 1.5, 0, .12); box(c.head, 1.48, .18, 1.48, 0xff5fa2, 0, 1.3, 0, .05);
  c.nose = box(c.head, .34, .3, .24, M(0xff3b3b, { emissive: 0x801010, emissiveIntensity: .5 }), 0, .64, .74, .1);
  box(c.head, .8, .16, .1, 0x4a2a14, 0, .47, .71, .04);
  return c;
}
function swimmer(f = 'happy', i = 0, extra = {}) { const sk = Object.values(SKINS)[i % 5]; return makeChar({ skin: sk, shirt: i % 3 === 0 ? COLS[(i * 3) % 8] : sk, sleeve: sk, pants: COLS[(i * 5 + 1) % 8], shoes: sk, hair: ['spiky', 'curly', 'long', 'side', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function townie(f = 'happy', i = 0) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f }); }
function kid(f = 'grin', i = 0) { const c = swimmer(f, i + 2); c.g.scale.setScalar(.72); return c; }
function mailman(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, mustache: true }); box(c.hips, .5, 1.4, 1.5, 0x8a5a35, -1.35, .5, 0, .15); return c; }
function grandma(f = 'happy') { const c = makeChar({ skin: SKINS.pale, shirt: 0xff8fab, sleeve: SKINS.pale, dress: 0xff5fa2, pants: SKINS.pale, hair: 'bun', hairColor: 0xdddddd, face: f, shoes: 0xffffff }); box(c.head, 1.46, .35, 1.46, 0x4fc3ff, 0, 1.3, 0, .15); return c; }
function mayor(f = 'shock') { const c = makeChar({ skin: SKINS.light, shirt: 0x34495e, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true, tie: 0xe94b3c }); const sash = box(c.hips, .4, 2.4, 1.08, 0xe94b3c, 0, 1.0, 0, .05); sash.rotation.z = .6; return c; }
function lifeguard(f = 'happy') { return makeChar({ skin: SKINS.tan, shirt: SKINS.tan, sleeve: SKINS.tan, pants: 0xe8322c, shoes: SKINS.tan, hair: 'spiky', hairColor: 0xf2c26b, face: f }); }
function shades(c) { box(c.head, 1.2, .3, .1, 0x111111, 0, .78, .7, .05); }

// poses
function sitPose(c) { resetPose(c); c.legL.rotation.x = -HALF; c.legR.rotation.x = -HALF; }
function drivePose(c, T, k = 1) { sitPose(c); c.armL.rotation.x = -1.3 + Math.sin(T * 7) * .25 * k; c.armR.rotation.x = -1.3 - Math.sin(T * 7) * .25 * k; }
function flailPose(c, T) { resetPose(c); c.armL.rotation.z = -2.3 - Math.sin(T * 20) * .5; c.armR.rotation.z = 2.3 + Math.sin(T * 20) * .5; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }
function shiver(c, T) { idlePose(c, T, .2); c.armL.rotation.z = .7; c.armR.rotation.z = -.7; c.armL.rotation.x = -.9; c.armR.rotation.x = -.9; c.hips.position.x = Math.sin(T * 60) * .05; c.head.rotation.z = Math.sin(T * 50) * .05; }
function wavePose(c, T) { idlePose(c, T, .3); c.armR.rotation.z = 2.6 + Math.sin(T * 10) * .35; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55; c.armR.rotation.z = -.1 + Math.sin(T * 8) * .05; }
function throwPose(c, T, u) { resetPose(c); const k = clamp(u); c.armR.rotation.x = lerp(-2.8, -.6, easeOut(k)); c.hips.rotation.y = lerp(.4, -.3, k); c.legL.rotation.x = -.4; c.legR.rotation.x = .3; }
function skatePose(c, T) { resetPose(c); c.armL.rotation.z = -1.3; c.armR.rotation.z = 1.3; c.legR.rotation.x = .9; c.hips.rotation.x = .3; c.head.rotation.x = -.2; }
function slideKid(c) { sitPose(c); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.hips.rotation.x = -.3; }
// sneeze: wind-up 0.7 s before t0, blast at t0
function sneeze(c, T, t0, base = 'happy') {
  const u = T - t0;
  if (u < -.7) { c.setFace(base); return; }
  if (u < 0) { const k = ease((u + .7) / .7); c.head.rotation.x = -.55 * k; c.hips.rotation.x = -.18 * k; c.armL.rotation.x = -.5 * k; c.armR.rotation.x = -.5 * k; c.setFace('tired'); if (c.nose) c.nose.scale.setScalar(1 + k * .35 + Math.sin(T * 30) * .08 * k); return; }
  const k = Math.max(0, 1 - u / .5); c.head.rotation.x = .28 * k; c.hips.rotation.x = .35 * k; c.armL.rotation.x = -.9 * k; c.armR.rotation.x = -.9 * k; c.setFace(u < .45 ? 'sleep' : 'shock'); if (c.nose) c.nose.scale.setScalar(1);
}

// ---------- FX ----------
function snowTex(seed = 3) { const t = canvasTex(256, 256, g => { g.fillStyle = '#f6faff'; g.fillRect(0, 0, 256, 256); const r = rng(seed); for (let i = 0; i < 40; i++) { g.fillStyle = r() < .5 ? 'rgba(170,195,230,.35)' : 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 28, 4 + r() * 14, r() * 3, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 30); return t; }
function blastFX(scene, n = 70, seed = 1) {
  const r = rng(seed); const ps = [];
  for (let i = 0; i < n; i++) { const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9, transparent: true, opacity: .95, flatShading: true }); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.1 + r() * .22, 0), mat); m.visible = false; m.castShadow = false; scene.add(m); ps.push({ m, a: r() - .5, b: r() - .5, sp: 9 + r() * 20, d: r() * .2 }); }
  return (t, o, dir) => { const side = V(-dir.z, 0, dir.x).normalize(); const up = V(0, 1, 0);
    ps.forEach(p => { const u = t - p.d; p.m.visible = u > 0 && u < 1.7; if (!p.m.visible) return; const s = p.sp * (1 - Math.exp(-u * 2.4)) / 2.4; const sp = .25 + s * .5;
      p.m.position.copy(o).addScaledVector(dir, s).addScaledVector(side, p.a * sp).addScaledVector(up, p.b * sp - u * u * 1.2); p.m.scale.setScalar(1 + u * 1.5); p.m.material.opacity = .95 * (1 - u / 1.7); p.m.rotation.set(u * 3, u * 2, 0); }); };
}
function snowfall(scene, n = 900, w = 90, h = 40, d = 90, size = .35) {
  const r = rng(n); const pos = new Float32Array(n * 3); const base = [];
  for (let i = 0; i < n; i++) base.push([(r() - .5) * w, r() * h, (r() - .5) * d, .5 + r()]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size, transparent: true, opacity: .95 })); pts.frustumCulled = false; scene.add(pts);
  return (T, cx = 0, cy = 0, cz = 0, wind = 0, k = 1) => { geo.setDrawRange(0, Math.floor(n * clamp(k))); base.forEach(([x, y, z, sp], i) => { pos[i * 3] = cx + (((x + T * wind * sp + Math.sin(T * sp + i) * .6) % w + w * 1.5) % w - w / 2); pos[i * 3 + 1] = cy + ((y - T * 3 * sp * (1 + Math.abs(wind) * .05)) % h + h) % h - 2; pos[i * 3 + 2] = cz + z; }); geo.attributes.position.needsUpdate = true; };
}
function snowCloud(parent) { const g = new THREE.Group(); parent.add(g); [[0, 0, 0, 1.2], [1.1, -.2, 0, .9], [-1.1, -.2, .1, .95], [.4, .5, -.2, .8]].forEach(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), M(0xe8eef6, { flatShading: true })); m.position.set(x, y, z); g.add(m); }); return g; }
function snowballs(scene, n = 4) { return Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.4, 12, 8), M(0xffffff)); m.castShadow = true; m.visible = false; scene.add(m); return m; }); }
function puffFX(scene, n = 18, seed = 4) { const r = rng(seed); const ps = []; for (let i = 0; i < n; i++) { const mt = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .9, flatShading: true }); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.4 + r() * .4, 0), mt); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 8, 2 + r() * 5, (r() - .5) * 8) }); } return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.2; if (!m.visible) return; m.position.set(o.x + v.x * t, Math.max(.3, o.y + v.y * t - 6 * t * t), o.z + v.z * t); m.scale.setScalar(1 + t * 2); m.material.opacity = .9 * (1 - t / 1.2); }); }
function sprayFX(scene, n = 40) { const r = rng(n + 7); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.35, 0), M(0xffffff, { transparent: true, opacity: .9 })); m.visible = false; scene.add(m); ps.push({ m, v: V(-(4 + r() * 8), 3 + r() * 6, (r() - .5) * 8), d: r() * .6 }); }
  return (t, o, rotY = 0) => ps.forEach(({ m, v, d }) => { const u = (t + d) % .7; m.visible = t >= 0; if (!m.visible) return; const vx = v.x * Math.cos(rotY) + v.z * Math.sin(rotY), vz = -v.x * Math.sin(rotY) + v.z * Math.cos(rotY); m.position.set(o.x + vx * u, o.y + v.y * u - 12 * u * u, o.z + vz * u); if (m.position.y < o.y - 1) m.visible = false; m.scale.setScalar(1 + u); }); }
function icecream(parent, col = 0xff8fab) { const g = new THREE.Group(); parent.add(g); const c = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.3, 10), M(0xd9a05b)); c.rotation.x = PI; g.add(c); const s = new THREE.Mesh(new THREE.SphereGeometry(.55, 12, 8), M(col)); s.position.y = .75; g.add(s); return g; }
function cones(scene, n = 10) { const r = rng(n * 3); return Array.from({ length: n }, (_, i) => ({ g: icecream(scene, [0xff8fab, 0xfff3c4, 0x8b5a2b, 0x7dff6a, 0x4fc3ff][i % 5]), v: V((r() - .5) * 12, 6 + r() * 8, (r() - .5) * 12), s: r() * 8 })); }
function flyCones(cs, t, o) { cs.forEach(({ g, v, s }) => { g.visible = t > 0; const u = Math.max(0, t); g.position.set(o.x + v.x * u, Math.max(.5, o.y + v.y * u - 9 * u * u), o.z + v.z * u); g.rotation.set(s * u, s * u * .6, 0); }); }
function featherStick(parent, len = 4) { const g = new THREE.Group(); parent.add(g); const st = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, len, 6), M(0x8a5a35)); st.position.y = len / 2; g.add(st); const f = box(g, .5, 1.2, .1, M(0xff5fa2, { roughness: 1 }), .1, len + .6, 0, .05); f.rotation.z = .15; box(g, .05, 1.3, .12, 0xffffff, .08, len + .6, 0, .02).rotation.z = .15; g.userData.tip = new THREE.Object3D(); g.userData.tip.position.set(.2, len + 1.2, 0); g.add(g.userData.tip); return g; }

// ---------- props ----------
function penguin(parent, s = 1, o = {}) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const blk = M(0x1d2230), wht = M(0xffffff), org = M(0xff9a1a);
  const body = new THREE.Group(); g.add(body);
  const b = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), blk); b.scale.set(1, 1.35, .9); b.position.y = 1.55; b.castShadow = true; body.add(b);
  const be = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), wht); be.scale.set(.75, 1.12, .5); be.position.set(0, 1.45, .48); body.add(be);
  const head = new THREE.Group(); head.position.y = 3.05; body.add(head);
  const h = new THREE.Mesh(new THREE.SphereGeometry(.78, 16, 12), blk); h.castShadow = true; head.add(h);
  [-1, 1].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.24, 10, 8), wht); e.position.set(x * .3, .12, .62); head.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), blk); p.position.set(x * .3, .12, .82); head.add(p); });
  const bk = new THREE.Mesh(new THREE.ConeGeometry(.22, .6, 8), org); bk.rotation.x = HALF; bk.position.set(0, -.15, .9); head.add(bk);
  if (o.shades) box(head, 1.15, .32, .12, 0x111111, 0, .15, .8, .05);
  if (o.scarf) { const sc = new THREE.Mesh(new THREE.TorusGeometry(.62, .16, 8, 18), M(o.scarf)); sc.rotation.x = HALF; sc.position.y = 2.55; body.add(sc); }
  const fl = [-1, 1].map(x => { const p = new THREE.Group(); p.position.set(x * .92, 2.25, 0); body.add(p); const f = box(p, .22, 1.4, .7, blk, x * .05, -.65, 0, .1); return p; });
  [-1, 1].forEach(x => box(g, .55, .2, .8, org, x * .42, .1, .25, .08));
  return { g, body, head, flL: fl[0], flR: fl[1],
    waddle(T, k = 1) { body.rotation.z = Math.sin(T * 9) * .14 * k; body.position.y = Math.abs(Math.sin(T * 9)) * .15 * k; },
    flap(T, k = 1) { fl[0].rotation.z = -.3 - Math.abs(Math.sin(T * 16)) * 1.2 * k; fl[1].rotation.z = .3 + Math.abs(Math.sin(T * 16)) * 1.2 * k; },
    rest() { fl[0].rotation.set(0, 0, -.15); fl[1].rotation.set(0, 0, .15); body.rotation.set(0, 0, 0); body.position.y = 0; } };
}
// ice-cream truck facing +x; Paco can sit in the cab (seat(c))
function icTruck(parent) {
  const g = new THREE.Group(); parent.add(g); const glass = M(0x9fd2ff, { roughness: .1, transparent: true, opacity: .28 });
  box(g, 7.4, 5.2, 4.4, 0xfff4f8, -1.4, 3.6, 0, .35); box(g, 7.45, .8, 4.45, 0xff5fa2, -1.4, 1.6, 0, .1);
  box(g, 3, 1.4, 4.3, 0xff8fab, 3.7, 1.7, 0, .3); box(g, 3, .5, 4.3, 0xff8fab, 3.7, 5.4, 0, .2); box(g, .5, 3.2, 4.3, 0xff8fab, 2.45, 3.8, 0, .1);
  [[3.7, 3.8, 2.12, 2.4, 2.4, .1], [3.7, 3.8, -2.12, 2.4, 2.4, .1], [5.15, 3.8, 0, .12, 2.4, 3.8]].forEach(([x, y, z, w, h, d]) => box(g, w, h, d, glass, x, y, z, .03));
  [-1.95, 1.95].forEach(z => box(g, .4, 2.4, .3, 0xff8fab, 5.05, 3.8, z * 1.0, .08));
  box(g, 4, 1.8, .1, 0x3a2a3a, -1.6, 4.1, 2.23, .03); const aw = box(g, 4.8, .2, 1.5, 0xff5fa2, -1.6, 5.4, 2.8, .05); aw.rotation.x = .35;
  const sg = sign('ICE CREAM', 5.6, 1.0, '#ff5fa2', '#ffffff'); sg.position.set(-1.4, 2.55, 2.25); g.add(sg);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.9, 2.4, 12), M(0xd9a05b)); cone.rotation.x = PI; cone.position.set(-1.4, 7.4, 0); g.add(cone); const sc = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), M(0xff8fab)); sc.position.set(-1.4, 8.9, 0); g.add(sc); const sc2 = new THREE.Mesh(new THREE.SphereGeometry(.4, 10, 8), M(0xe8322c)); sc2.position.set(-1.4, 10.1, 0); g.add(sc2);
  box(g, .2, .5, .9, 0xfff6b0, 5.2, 2.2, 1.5, .05); box(g, .2, .5, .9, 0xfff6b0, 5.2, 2.2, -1.5, .05);
  const wheels = []; [[-3.6, 2.2], [3.6, 2.2], [-3.6, -2.2], [3.6, -2.2]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .6, 16), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(x, 1, z); w.castShadow = true; g.add(w); wheels.push(w); });
  const lever = new THREE.Group(); lever.position.set(4.3, 2.4, .9); g.add(lever); box(lever, .2, 1.6, .2, 0x333333, 0, .8, 0, .05); box(lever, .4, .4, .4, 0xe8322c, 0, 1.7, 0, .15);
  const roofSnow = box(g, 7.6, .6, 4.6, SNOW, -1.4, 6.45, 0, .25); roofSnow.visible = false;
  return { g, wheels, lever, roofSnow, seat(c) { g.add(c.g); c.g.position.set(3.4, -.6, -.7); c.g.rotation.set(0, HALF, 0); return c; } };
}
function mailTruck(parent) { const g = vehicle(parent, 0x2f7bd8, 9); const s = sign('MAIL', 3, 1, '#ffffff', '#2f7bd8'); s.position.set(-.5, 2.3, 1.85); g.add(s); const skis = new THREE.Group(); g.add(skis); [-1.85, 1.85].forEach(z => { box(skis, 11, .25, .9, 0xe8322c, 0, .1, z, .1); const tip = box(skis, 1.6, .25, .9, 0xe8322c, 6.0, .55, z, .1); tip.rotation.z = .6; }); skis.visible = false; g.userData.skis = skis; return g; }
function palm(parent, x, z, s = 1, snow = false) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); for (let i = 0; i < 6; i++) { const b = box(g, .9 - i * .05, 1.6, .9 - i * .05, 0x8a5a35, i * .18, .8 + i * 1.55, 0, .2); b.rotation.z = -.05; } for (let i = 0; i < 6; i++) { const l = box(g, 5, .2, 1.3, 0x3fae6a, 0, 0, 0, .1); const a = i / 6 * PI * 2; l.position.set(1.1 + Math.cos(a) * 2.2, 9.6, Math.sin(a) * 2.2); l.rotation.y = -a; l.rotation.z = -.35; if (snow) { const sn = box(l, 4.4, .22, 1.1, SNOW, 0, .2, 0, .1); } } return g; }
function umbrella(parent, x, z, col, snow = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const p = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 5.2, 6), M(0xffffff)); p.position.y = 2.6; g.add(p); const t = new THREE.Mesh(new THREE.ConeGeometry(3, 1.2, 10), M(col)); t.position.y = 5.4; t.castShadow = true; g.add(t); if (snow) { const s = new THREE.Mesh(new THREE.ConeGeometry(2.6, .9, 10), M(SNOW)); s.position.y = 5.9; g.add(s); } return g; }
function towel(scene, x, z, col, ry = 0) { const t = box(scene, 2.4, .08, 4.6, col, x, .06, z, .02); t.rotation.y = ry; return t; }
function sandcastle(parent, x, z, s = 1, snow = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const sd = 0xe8c27e; box(g, 4, 1.6, 4, sd, 0, .8, 0, .2); [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([a, b]) => { box(g, 1.2, 2.6, 1.2, sd, a, 1.3, b, .15); box(g, .2, .9, .05, 0xe8322c, a, 3.1, b, .02); if (snow) box(g, 1.3, .3, 1.3, SNOW, a, 2.7, b, .12); }); box(g, 1.8, 3, 1.8, sd, 0, 2.2, 0, .2); if (snow) { box(g, 1.9, .35, 1.9, SNOW, 0, 3.75, 0, .15); box(g, 4.1, .3, 4.1, SNOW, 0, 1.65, 0, .12); } return g; }
function tower(parent, x, z, snow = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]].forEach(([a, b]) => box(g, .6, 9, .6, 0xffffff, a, 4.5, b, .1)); box(g, 7.4, .6, 7.4, 0xd9a05b, 0, 9.3, 0, .1); box(g, 5.6, 4.6, 5.6, 0xe8322c, 0, 12.2, -.6, .2); box(g, 6.6, .5, 6.8, snow ? SNOW : 0xffffff, 0, 14.7, -.6, .1); const s = sign('LIFEGUARD', 4.6, 1.1, '#ffffff', '#e8322c'); s.position.set(0, 13.0, 2.25); g.add(s); for (let i = 0; i < 6; i++) { const st = box(g, 2.2, .25, 1.0, 0xd9a05b, 0, 1 + i * 1.4, 0, .05); st.position.z = 7.6 - i * .9; } return g; }
function pier(parent, x = 0, z0 = 10, len = 170, ice = true) { const g = new THREE.Group(); g.position.set(x, 0, 0); parent.add(g); box(g, 10, .7, len, 0x9a6b40, 0, 4, z0 - len / 2, .05); if (ice) box(g, 10.1, .12, len, M(0xe8f6ff, { roughness: .15 }), 0, 4.42, z0 - len / 2, .03); for (let i = 0; i < len / 8; i++) { [-4.6, 4.6].forEach(s => { box(g, .7, 4, .7, 0x6d4c41, s, 2, z0 - i * 8, .05); box(g, .3, 1.6, .3, 0xffffff, s, 5.1, z0 - i * 8, .03); if (ice) for (let j = 0; j < 3; j++) { const ic = new THREE.Mesh(new THREE.ConeGeometry(.15, 1 + j * .4, 5), M(0xcfefff, { roughness: .1 })); ic.rotation.x = PI; ic.position.set(s + (j - 1) * .5, 3.1 - j * .2, z0 - i * 8 - 2 - j * 1.5); g.add(ic); } }); } [-4.6, 4.6].forEach(s => box(g, .25, .25, len, 0xffffff, s, 5.9, z0 - len / 2, .03)); return g; }
function vnet(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); [-6, 6].forEach(s => box(g, .3, 7, .3, 0xffffff, 0, 3.5, s, .05)); for (let i = 0; i < 5; i++) box(g, .06, .06, 12, 0x222222, 0, 4.4 + i * .5, 0, .01); for (let i = 0; i < 24; i++) box(g, .06, 2.1, .06, 0x222222, 0, 5.4, -6 + i * .52, .01); box(g, .1, .25, 12, 0xffffff, 0, 6.5, 0, .02); const ball = new THREE.Mesh(new THREE.SphereGeometry(.6, 12, 10), M(0xffd23a)); ball.position.set(-2, .6, 3); g.add(ball); return g; }
function stall(parent, x, z, col, label) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, 6, 3, 3, 0xffffff, 0, 1.5, 0, .1); box(g, 6.1, .6, 3.1, col, 0, 2.8, 0, .1); [-2.8, 2.8].forEach(a => box(g, .25, 4, .25, 0xffffff, a, 5, -1.2, .05)); const rf = box(g, 6.8, .4, 3.8, col, 0, 7, -.4, .1); const s = sign(label, 5, 1.2, '#ffffff', '#333333'); s.position.set(0, 5.2, -1.1); g.add(s); return g; }
function bunting(scene, x0, x1, y, z) { const n = Math.round(Math.abs(x1 - x0) / 1.4); for (let i = 0; i < n; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.1, 3), M(COLS[i % 8])); f.rotation.x = PI; f.position.set(lerp(x0, x1, i / n), y - .5 - Math.sin(i / n * PI) * 1.2, z); scene.add(f); } box(scene, Math.abs(x1 - x0), .06, .06, 0xffffff, (x0 + x1) / 2, y - .6, z, .01); }
function dune(scene, x, z, r, h, snow = 0) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, PI * 2, 0, HALF), M(snow > .5 ? SNOW : 0xedc98a, { roughness: 1 })); m.scale.y = h / r; m.position.set(x, -.2, z); m.receiveShadow = true; m.castShadow = true; scene.add(m); return m; }
function pool(scene, x, z, w = 12, d = 8) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, w + 1.2, .8, .6, 0xffffff, 0, .4, d / 2 + .3, .1); box(g, w + 1.2, .8, .6, 0xffffff, 0, .4, -d / 2 - .3, .1); box(g, .6, .8, d, 0xffffff, w / 2 + .3, .4, 0, .1); box(g, .6, .8, d, 0xffffff, -w / 2 - .3, .4, 0, .1); const wm = new THREE.MeshStandardMaterial({ color: 0x3fc6ff, roughness: .1, emissive: 0x0a5a8a, emissiveIntensity: .3 }); const wt = new THREE.Mesh(new THREE.BoxGeometry(w, .5, d), wm); wt.position.y = .35; wt.receiveShadow = true; g.add(wt);
  return { g, freeze(k) { wm.color.copy(C(0x3fc6ff, 0xe4f6ff, k)); wm.emissive.copy(C(0x0a5a8a, 0x5a7a9a, k)); wm.emissiveIntensity = .3 - .2 * k; } }; }
function waterSlide(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]].forEach(([a, b]) => box(g, .5, 14, .5, 0x4f7fd9, a, 7, b, .1)); box(g, 4.6, .5, 4.6, 0x4f7fd9, 0, 14, 0, .1); for (let i = 0; i < 9; i++) box(g, 3.6, .2, .2, 0xffffff, 0, 1.5 + i * 1.5, 2.1, .03);
  const L = Math.hypot(18, 12.5), A = Math.atan2(12.5, 18); const sl = new THREE.Group(); sl.position.set(11, 7.75 + .25, 0); sl.rotation.z = -A; g.add(sl);
  box(sl, L, .3, 3, 0xf2c230, 0, 0, 0, .1); [-1.5, 1.5].forEach(s => box(sl, L, 1.1, .3, 0xff7f50, 0, .5, s, .1));
  const wm = new THREE.MeshStandardMaterial({ color: 0x3fc6ff, transparent: true, opacity: .75, roughness: .05 }); const wt = new THREE.Mesh(new THREE.BoxGeometry(L, .14, 2.7), wm); wt.position.y = .24; sl.add(wt);
  const ics = []; for (let i = 0; i < 14; i++) { const ic = new THREE.Mesh(new THREE.ConeGeometry(.18, 1.4, 5), M(0xcfefff, { roughness: .1 })); ic.rotation.x = PI; ic.position.set(-L / 2 + 1 + i * (L - 2) / 13, -.8, (i % 2 ? 1.5 : -1.5)); sl.add(ic); ics.push(ic); }
  const pl = pool(g, 24, 0, 8, 8);
  const path = (u) => V(x + lerp(2, 20, u), lerp(14, 1.5, u) + .45, z);
  return { g, path, A, pool: pl, freeze(k) { wm.color.copy(C(0x3fc6ff, 0xeaf8ff, k)); wm.opacity = .75 + .2 * k; ics.forEach((ic, i) => { ic.visible = k > .05; ic.scale.set(1, clamp(k * 1.4 - i * .02), 1); }); pl.freeze(k); } };
}
function snowman(s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); const sm = M(SNOW, { roughness: .9 }); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), sm); b.position.y = .95; g.add(b); const m = new THREE.Mesh(new THREE.SphereGeometry(.74, 18, 12), sm); m.position.y = 2.3; g.add(m); [.35, .05].forEach(y => { const k = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), M(0x1b1b1b)); k.position.set(0, 2.3 + y, .72); g.add(k); }); const arms = [-1, 1].map(sd => { const a = new THREE.Group(); a.position.set(sd * .66, 2.45, 0); g.add(a); const st = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 1.4, 6), M(0x6b4a2f)); st.position.x = sd * .62; st.rotation.z = HALF; a.add(st); a.rotation.z = sd * .35; return a; }); g.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return { g, arms }; }
function podium(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, 3, 3.4, 2, 0x8a5a35, 0, 1.7, 0, .1); const s = sign('MAYOR', 2.6, .8, '#d6332f', '#ffffff'); s.position.set(0, 2.4, 1.02); g.add(s); return g; }
function thermo(parent, x, z, txt = '35°C') { const s = sign(txt, 3.4, 1.6, '#ff7f50', '#ffffff'); s.position.set(x, 4.2, z); parent.add(s); box(parent, .3, 4, .3, 0xffffff, x, 2, z - .2, .05); return s; }

// ---------- sets ----------
function beachSet(o = {}) {
  const k0 = o.snow ?? 0;
  const sh = makeShell({ sky: 0x8fd3ff, fog: o.fog ?? [170, 650], shadowSize: o.ss ?? 40, sun: 2.5, hemi: 1.35 }); const { scene } = sh; sh.camera.far = 1100; sh.camera.updateProjectionMatrix();
  ground(scene, 0xf2d49b, 3000);
  let seaMat;
  if (o.ice) { const t = canvasTex(512, 512, g => { g.fillStyle = '#dff2ff'; g.fillRect(0, 0, 512, 512); const r = rng(9); g.strokeStyle = 'rgba(120,170,210,.6)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r() - .5) * 80; y += (r() - .5) * 80; g.lineTo(x, y); } g.stroke(); } g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 4 + r() * 12, r() * 3, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 15); seaMat = new THREE.MeshStandardMaterial({ map: t, roughness: .2, metalness: .05 }); }
  else seaMat = M(0x1f8fd0, { roughness: .25, metalness: .1 });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2000), seaMat); sea.rotation.x = -HALF; sea.position.set(0, .06, -30 - 1000); sea.receiveShadow = true; scene.add(sea);
  patch(scene, 0, -27, 3000, 6, 0xe2bd7d, .03);
  const foam = []; if (!o.ice) { const r = rng(11); for (let i = 0; i < 50; i++) { const f = box(scene, 3 + r() * 6, .08, .5, M(0xffffff, { transparent: true, opacity: .7 }), (r() - .5) * 300, .12, -34 - r() * 300, .03); f.castShadow = false; foam.push(f); } }
  const sm = new THREE.MeshStandardMaterial({ map: snowTex(), roughness: .95, transparent: true, opacity: k0, depthWrite: false }); const sc = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1500), sm); sc.rotation.x = -HALF; sc.position.set(0, .05, -27 + 750); sc.receiveShadow = true; scene.add(sc);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe14a, fog: false })); sun.position.set(o.sunX ?? 160, o.sunY ?? 200, -700); scene.add(sun);
  if (o.town !== false) { const r = rng(o.seed ?? 3); for (let i = 0; i < 14; i++) building(scene, -160 + i * 24, 175 + r() * 10, 16, 12 + r() * 22, 14, COLS[i % 8], { trim: k0 > .5 ? SNOW : 0xf2f2f2 }); for (let i = 0; i < 12; i++) palm(scene, -140 + i * 26, 110 + (i % 2) * 8, 1.1, k0 > .4); }
  const setSnow = (k) => { sm.opacity = k; const g = o.grey ?? .75; scene.background = C(0x8fd3ff, 0xc6d4e4, k * g); scene.fog.color.copy(scene.background); sh.sun.intensity = 2.5 - k * .7; sun.material.color.copy(C(0xffe14a, 0xfff6d0, k)); };
  setSnow(k0);
  return { sh, scene, setSnow, sea, foam, sunMesh: sun };
}
function festival(scene, snow = 0, o = {}) {
  const bn = sign('SUMMER BEACH FEST', 18, 2.6, '#ff5fa2', '#ffffff'); bn.position.set(0, 10, -14); scene.add(bn); [-9.2, 9.2].forEach(x => box(scene, .4, 11, .4, 0xffffff, x, 5.5, -14.2, .05));
  bunting(scene, -26, 26, 11, -16);
  stall(scene, -16, -8, 0x3fae6a, 'LEMONADE'); stall(scene, 16, -8, 0x2f7bd8, 'HOT DOGS');
  umbrella(scene, -10, 8, 0xe8322c, snow); umbrella(scene, 11, 10, 0xf2c230, snow); umbrella(scene, -22, 14, 0x4f7fd9, snow); umbrella(scene, 24, 4, 0x9b6bd6, snow);
  towel(scene, -10, 11, 0xff5fa2, .2); towel(scene, 11, 13, 0x4fc3ff, -.3); towel(scene, -22, 17, 0xf2c230, 0);
  if (o.castles !== false) { sandcastle(scene, 6, 18, .8, snow); sandcastle(scene, -4, 22, .6, snow); }
  palm(scene, -30, 4, 1.1, snow > .4); palm(scene, 32, -2, 1.0, snow > .4); palm(scene, -36, 24, 1.2, snow > .4);
}
function crowd(scene, n, f, area, seed = 5) { const r = rng(seed); return Array.from({ length: n }, (_, i) => { const c = swimmer(f, i + seed); c.g.position.set(area[0] + r() * (area[1] - area[0]), 0, area[2] + r() * (area[3] - area[2])); c.g.rotation.y = (r() - .5) * 1.6; scene.add(c.g); return c; }); }
function townSet(o = {}) {
  const k0 = o.snow ?? 0;
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 380], shadowSize: o.ss ?? 34 }); const { scene } = sh;
  ground(scene, 0x6cc05a, 1600); patch(scene, 0, 0, 1600, 12, 0x4a5060); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04); patch(scene, 0, -8.5, 1600, 5, 0xd8d2c4, .03); patch(scene, 0, 8.5, 1600, 5, 0xd8d2c4, .03);
  const sm = new THREE.MeshStandardMaterial({ map: snowTex(5), roughness: .95, transparent: true, opacity: k0, depthWrite: false }); const sc = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), sm); sc.rotation.x = -HALF; sc.position.y = .06; sc.receiveShadow = true; scene.add(sc);
  const r = rng(o.seed ?? 2); for (let i = 0; i < 12; i++) { const x = -120 + i * 20; const h = 10 + r() * 14; building(scene, x, -24, 16, h, 14, COLS[i % 8], { trim: k0 > .5 ? SNOW : 0xf2f2f2 }); if (i % 2) tree(scene, x + 10, -13, k0 > .5 ? 0xeaf2fa : 0x3fae6a, .9); else lamp(scene, x + 10, -12); }
  if (o.back) for (let i = 0; i < 12; i++) building(scene, -120 + i * 20, 26, 16, 10 + r() * 10, 14, COLS[(i + 3) % 8], { trim: k0 > .5 ? SNOW : 0xf2f2f2 });
  const setSnow = (k) => { sm.opacity = k; scene.background = C(0x9fd6f7, 0xc6d4e4, k * .75); scene.fog.color.copy(scene.background); };
  setSnow(k0);
  return { sh, scene, setSnow };
}
// snowy hill sloping down toward +x (top at x = -120, y = 30)
const HA = Math.atan2(30, 120); const yS = (x) => x < 0 ? Math.min(30, -x * Math.tan(HA)) : 0;
function hillSet(o = {}) {
  const b = beachSet({ snow: 1, grey: .8, ...o }); const { scene } = b;
  const L = 124; const hm = box(scene, L, 1, 90, M(SNOW, { roughness: .95 }), -60, 15 - .55, 0, .1); hm.rotation.z = -HA; hm.castShadow = false;
  box(scene, 60, 30, 90, SNOW, -150, 15 - .05, 0, .1);
  [[-40, -38, 22, 8], [-70, 40, 26, 12], [-20, 45, 16, 6], [20, -45, 20, 7], [30, 50, 18, 6]].forEach(([x, z, r, h]) => dune(scene, x, z, r, h, 1));
  return b;
}

// ======================= SHOTS =======================
export const TOTAL = 67.3;
const pacoTruck = (scene, x = 0, z = 0) => { const t = icTruck(scene); t.g.position.set(x, 0, z); return t; };

// 1 HOOK – Paco mid-sneeze, a giant snow blast explodes over the beach
S(0, 1.6, () => {
  const b = beachSet({ snow: .3 }); const { sh, scene } = b; festival(scene, 0); pacoTruck(scene, 0, -1); const c = paco('sleep'); c.g.position.set(0, 0, 5); scene.add(c.g); const bl = blastFX(scene, 90, 2); const bl2 = blastFX(scene, 60, 7); const sf = snowfall(scene, 900, 70, 30, 60); const ps = crowd(scene, 2, 'shock', [-16, -9, 3, 8], 3).concat(crowd(scene, 2, 'shock', [9, 16, 3, 8], 4));
  return { ...sh, update(T) {
    idlePose(c, T, .2); sneeze(c, T, -.25, 'sleep'); c.setFace(T < .6 ? 'sleep' : 'shock'); b.setSnow(lerp(.3, .9, seg(T, .1, 1.5)));
    const n = WP(c.nose); bl(T + .25, n, LEFT); bl2(T - .05, n, V(-.8, .7, .2).normalize()); sf(T, 0, 0, 8, 2, seg(T, .1, .8));
    ps.forEach((p, i) => { resetPose(p); p.armL.rotation.z = -2.4; p.armR.rotation.z = 2.4; p.g.position.y = Math.max(0, Math.sin((T - .2 - i * .1) * 6)) * .8; });
    look(sh.camera, lerp(4.5, 3.2, T / 1.6), 5.2, lerp(14, 12, T / 1.6), 0, 4.2, 5, shake(T, .05, .35, .6), T); sh.focus(0, 0, 5);
    return { popups: P(T, .05, 'ACHOO!', '#ffffff', .13, true), punch: .02, flash: T < .1 ? .7 : 0, speed: .6 };
  } };
});
// 2 …turned the whole beach – wide snowy beach festival
S(1.6, 3.06, () => {
  const b = beachSet({ snow: .95 }); const { sh, scene } = b; festival(scene, 1); pacoTruck(scene, 0, -1).roofSnow.visible = true; const sf = snowfall(scene, 1400, 120, 40, 100, .45); const ps = crowd(scene, 10, 'shock', [-24, 24, 0, 24], 8);
  return { ...sh, update(T) {
    sf(T, 0, 0, 5, 3); ps.forEach((p, i) => shiver(p, T + i));
    const u = ease(seg(T, 1.6, 3.06)); look(sh.camera, lerp(30, 22, u), lerp(24, 16, u), lerp(52, 44, u), 0, 2, 0, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 2.09, 'WHOLE BEACH!', '#4fc3ff', .13, true), punch: 2.09 };
  } };
});
// 3 …into a ski resort – a swimmer skis down a snowy dune
S(3.06, 3.93, () => {
  const b = hillSet({ town: false }); const { sh, scene } = b; const c = swimmer('grin', 3); scene.add(c.g); shades(c); const skis = new THREE.Group(); c.g.add(skis); [-.5, .5].forEach(x => box(skis, .5, .15, 7, 0xe8322c, x, .08, .5, .05)); const sp = sprayFX(scene, 40);
  return { ...sh, update(T) {
    const t = T - 3.06; const x = -46 + t * 30; c.g.position.set(x, yS(x) + .1, Math.sin(T * 4) * 2); c.g.rotation.set(0, HALF, 0); c.g.rotation.order = 'YXZ'; c.g.rotation.x = HA; resetPose(c); c.legL.rotation.x = -.4; c.legR.rotation.x = -.2; c.hips.rotation.x = .4; c.armL.rotation.z = -1.0; c.armR.rotation.z = 1.0;
    sp(t, V(x - 1, yS(x) + .5, c.g.position.z), 0);
    look(sh.camera, x + 13, yS(x) + 5, 12, x, yS(x) + 2.6, 0, 0, T); sh.focus(x, yS(x), 0);
    return { popups: P(T, 3.06, 'SKI RESORT!', '#ffffff', .13, true), punch: 3.06, speed: .5 };
  } };
});
// 4 In the middle of summer! – a sunbather buried in snow, thermometer 35°C
S(3.93, 5.28, () => {
  const b = beachSet({ snow: 1, sunY: 120 }); const { sh, scene } = b; const c = swimmer('shock', 4); scene.add(c.g); shades(c); towel(scene, 0, -1.5, 0xff5fa2); const pile = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 10), M(SNOW)); pile.scale.set(1, .55, 1.3); pile.position.set(0, .4, .5); scene.add(pile); thermo(scene, 4, -5); umbrella(scene, -4, -4, 0xe8322c, 1); const sf = snowfall(scene, 600, 40, 25, 40); const ic = icecream(scene, 0x7dff6a);
  return { ...sh, update(T) {
    c.g.position.set(0, .55, 0); c.g.rotation.set(-HALF, 0, Math.sin(T * 50) * .02); resetPose(c); c.armR.rotation.z = .5; c.armR.rotation.x = -.4; const hp = WP(c.armR); ic.position.set(hp.x + .8, hp.y + .9, hp.z - 1.2);
    sf(T, 0, 0, 0, 1);
    const u = ease(seg(T, 3.93, 5.28)); look(sh.camera, lerp(5, 4, u), lerp(7, 6, u), lerp(6, 4.5, u), 1, 1.6, -3, shake(T, 4.63, .12, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 4.63, 'IN SUMMER?!', '#ff7f50', .13, true), punch: 4.63 };
  } };
});
// 5 In a town where… – a man on the street sneezes a snow cloud
S(5.28, 6.78, () => {
  const t0 = townSet({ snow: 0 }); const { sh, scene } = t0; const c = townie('happy', 2); scene.add(c.g); const bl = blastFX(scene, 60, 3); const sf = snowfall(scene, 700, 50, 26, 40);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 4); c.g.rotation.y = .4; idlePose(c, T, .3); sneeze(c, T, 5.9); bl(T - 5.9, WP(c.head).add(V(0, .6, .6)), LEFT); sf(T, 0, 0, 4, 0, seg(T, 5.95, 6.6)); t0.setSnow(seg(T, 6.0, 6.78) * .3);
    look(sh.camera, lerp(7, 5, seg(T, 5.28, 6.78)), 5, 14, 0, 3.8, 3, shake(T, 5.9, .15, .3), T); sh.focus(0, 0, 4);
    return { popups: P(T, 5.3, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 5.9 };
  } };
});
// 6 …every sneeze makes it snow! – woman sneezes, a snow cloud pops above her
S(6.78, 7.93, () => {
  const t0 = townSet({ snow: .35 }); const { sh, scene } = t0; const c = townie('happy', 5); scene.add(c.g); const cl = snowCloud(scene); const sf = snowfall(scene, 500, 10, 8, 10, .3); const ps = [1, 3].map(i => { const p = townie('shock', i); scene.add(p.g); return p; });
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 2); c.g.rotation.y = -.3; idlePose(c, T, .3); sneeze(c, T, 7.0); const k = easeOut(seg(T, 7.0, 7.3)); cl.position.set(0, 9.5, 2); cl.scale.setScalar(Math.max(.01, k)); sf(T, 0, 1.5, 2, 0, k);
    ps.forEach((p, i) => { p.g.position.set(i ? 6 : -6, 0, i ? -1 : 0); p.g.rotation.y = i ? -.8 : .8; resetPose(p); p.armL.rotation.z = -2.2; p.armR.rotation.z = 2.2; });
    look(sh.camera, 2, 7, 17, 0, 6, 0, shake(T, 7.0, .12, .3), T); sh.focus(0, 0, 2);
    return { popups: P(T, 7.0, 'SNEEZE = SNOW!', '#4fc3ff', .13, true), punch: 7.0 };
  } };
});
// 7 The mailman sneezes…
S(7.93, 9.25, () => {
  const t0 = townSet({ snow: .4 }); const { sh, scene } = t0; const tr = mailTruck(scene); tr.position.set(0, 0, -2); const m = mailman('happy'); scene.add(m.g); const bl = blastFX(scene, 60, 5); const sf = snowfall(scene, 600, 50, 26, 40);
  return { ...sh, update(T) {
    m.g.position.set(-2, 0, 3); m.g.rotation.y = .5; idlePose(m, T, .3); sneeze(m, T, 8.7); bl(T - 8.7, WP(m.head).add(V(0, .6, .6)), LEFT); sf(T, 0, 0, 0, 1, .6);
    look(sh.camera, lerp(9, 7, seg(T, 7.93, 9.25)), 6, 15, -1, 4, 1.5, shake(T, 8.7, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 8.1, 'THE MAILMAN', '#2f7bd8', .13, true), punch: T > 8.6 ? 8.7 : 8.1 };
  } };
});
// 8 …and his truck turns into a sled – skis pop out, it slides down the snowy street
S(9.25, 10.85, () => {
  const t0 = townSet({ snow: 1 }); const { sh, scene } = t0; const tr = mailTruck(scene); tr.userData.skis.visible = true; const m = mailman('grin'); tr.add(m.g); m.g.position.set(-1.5, 4.6, 0); m.g.rotation.y = HALF; const sf = snowfall(scene, 900, 60, 26, 50); const sp = sprayFX(scene, 40);
  const lt = Array.from({ length: 8 }, (_, i) => { const l = box(scene, 1.2, .08, .8, 0xffffff, 0, 0, 0, .02); return l; });
  return { ...sh, update(T) {
    const t = T - 9.25; const x = -20 + t * t * 6 + t * 10; tr.position.set(x, 0, 2); tr.rotation.y = Math.sin(T * 5) * .08; cheerPose(m, T); m.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .4; sp(t, V(x - 5, .5, 2), 0); sf(T, x, 0, 0, -3);
    lt.forEach((l, i) => { const u = (t * 1.3 + i * .13) % 1; l.position.set(x - 2 - u * 12, 6 + u * 5 - u * u * 6, 2 + (i - 4) * .6); l.rotation.set(u * 9, u * 5, i); });
    look(sh.camera, x + 14, 8, 19, x, 4.6, 2, 0, T); sh.focus(x, 0, 2);
    return { popups: P(T, 10.06, 'SLED!', '#e8322c', .13, true), punch: 10.06, speed: .5 };
  } };
});
// 9 Grandma sneezes… at her pool
S(10.85, 12.0, () => {
  const t0 = townSet({ snow: 0 }); const { sh, scene } = t0; const p = pool(scene, 0, -2); const g = grandma('happy'); scene.add(g.g); const bl = blastFX(scene, 70, 6);
  return { ...sh, update(T) {
    g.g.position.set(-2, 0, 4.2); g.g.rotation.y = -.5; idlePose(g, T, .3); sneeze(g, T, 11.3); bl(T - 11.3, WP(g.head).add(V(0, .6, .3)), V(-1, .1, -.4).normalize());
    look(sh.camera, 4, 6.5, 14, -1, 3.2, 1, shake(T, 11.3, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 10.86, 'GRANDMA', '#ff5fa2', .13, true), punch: T > 11.25 ? 11.3 : 10.86 };
  } };
});
// 10 …her pool becomes an ice rink – grandma skates circles
S(12.0, 13.43, () => {
  const t0 = townSet({ snow: .5 }); const { sh, scene } = t0; const p = pool(scene, 0, -2); const g = grandma('grin'); scene.add(g.g); const sf = snowfall(scene, 500, 40, 24, 40);
  return { ...sh, update(T) {
    const t = T - 12.0; p.freeze(easeOut(seg(T, 12.0, 12.4))); const a = t * 3.2; g.g.position.set(Math.cos(a) * 3.6, .6, -2 + Math.sin(a) * 2.2); g.g.rotation.y = -a + PI; skatePose(g, T); sf(T, 0, 0, 0, 1);
    const gp = g.g.position; look(sh.camera, gp.x + lerp(-3, 3, t / 1.43), 6.5, gp.z + 11, gp.x, 3, gp.z, shake(T, 12.59, .1, .3), T); sh.focus(0, 0, -2);
    return { popups: P(T, 12.59, 'ICE RINK!', '#4fc3ff', .13, true), punch: 12.59 };
  } };
});
// 11 The mayor sneezed once… at the podium
S(13.43, 14.82, () => {
  const t0 = townSet({ snow: 0 }); const { sh, scene } = t0; const pd = podium(scene, 0, 0); const m = mayor('happy'); scene.add(m.g); const bl = blastFX(scene, 80, 8); const cr = [0, 1, 2].map(i => { const c = townie('shock', i + 1); c.g.position.set([-7, 7, -10][i], 0, [3, 3, -2][i]); c.g.lookAt(0, 0, 0); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    m.g.position.set(0, 0, -1.6); idlePose(m, T, .3); sneeze(m, T, 14.0); bl(T - 14.0, WP(m.head).add(V(0, .6, .6)), LEFT); cr.forEach((c, i) => { if (T > 14.1) { flailPose(c, T + i); } else idlePose(c, T, .3); });
    look(sh.camera, 4, 6.5, 14, 0, 4.6, -1, shake(T, 14.0, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 13.57, 'THE MAYOR', '#ffd23a', .13, true), punch: T > 13.95 ? 14.0 : 13.57 };
  } };
});
// 12 …stuck inside a snowman for a week!
S(14.82, 17.0, () => {
  const t0 = townSet({ snow: 1 }); const { sh, scene } = t0; const sm = snowman(3.0); scene.add(sm.g); const m = mayor('shock'); scene.add(m.g); const sf = snowfall(scene, 600, 40, 26, 40);
  const cal = sign('DAY 7', 3, 1.6, '#ffffff', '#d6332f', { border: '#d6332f' }); cal.position.set(5.5, 3.2, 1); cal.rotation.y = -.3; scene.add(cal); box(scene, .3, 3, .3, 0x8a5a35, 5.5, 1.5, .8, .05); cal.visible = false;
  return { ...sh, update(T) {
    sm.g.position.set(0, 0, 0); m.g.position.set(0, 4.9, 0); resetPose(m); m.head.rotation.z = Math.sin(T * 6) * .12; sm.arms[0].rotation.z = -.35 - Math.sin(T * 8) * .3; sm.arms[1].rotation.z = .35 + Math.sin(T * 8 + 1) * .3; sm.g.rotation.z = Math.sin(T * 9) * .03; sf(T, 0, 0, 0, 1);
    cal.visible = T > 16.2; m.setFace(T > 16.2 ? 'tired' : 'shock');
    const u = ease(seg(T, 14.82, 17.0)); look(sh.camera, lerp(6, 3, u), lerp(9, 9.6, u), lerp(20, 14, u), 0, lerp(7, 8, u), 0, shake(T, 14.82, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 14.82, 'STUCK!', '#ffffff', .13, true, 1.4).concat(P(T, 16.28, 'FOR A WEEK!', '#ffd23a', .13, true)), punch: T > 16.2 ? 16.28 : 14.82 };
  } };
});
// 13 Today is the big summer beach festival – sunny wide crane shot
S(17.0, 18.95, () => {
  const b = beachSet({ snow: 0 }); const { sh, scene } = b; festival(scene, 0); pacoTruck(scene, 0, -1); const ps = crowd(scene, 12, 'grin', [-24, 24, 2, 24], 4); const bl = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.9, 12, 10), M(COLS[i % 8], { roughness: .3 })); m.scale.y = 1.2; scene.add(m); return m; });
  return { ...sh, update(T) {
    ps.forEach((p, i) => { if (i % 3 === 0) cheerPose(p, T + i); else { idlePose(p, T + i, .5); p.hips.rotation.y = Math.sin(T * 6 + i) * .4; p.hips.position.y = 2 + Math.abs(Math.sin(T * 6 + i)) * .3; } });
    bl.forEach((m, i) => m.position.set(-20 + i * 6, 12 + (T * 1.5 + i) % 10, -10 + (i % 3) * 6));
    const u = ease(seg(T, 17.0, 18.95)); look(sh.camera, lerp(-10, 14, u), lerp(30, 12, u), lerp(50, 40, u), 0, 4, -2, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 17.01, 'TODAY...', '#ffffff', .13, true, 1.08).concat(P(T, 18.09, 'BEACH FEST!', '#ff5fa2', .13, true)), punch: T > 18 ? 18.09 : 17.01 };
  } };
});
// 14 …and Paco, the ice-cream man – waves in front of his truck
S(18.95, 20.31, () => {
  const b = beachSet({ snow: 0 }); const { sh, scene } = b; festival(scene, 0); pacoTruck(scene, 0, -1); const c = paco('grin'); scene.add(c.g); const ic = icecream(c.armL, 0xff8fab); ic.position.set(0, -2.4, .4);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 5); c.g.rotation.y = .15; wavePose(c, T); c.armL.rotation.x = -.6; c.hips.position.y = 2 + Math.abs(Math.sin(T * 7)) * .15;
    const u = ease(seg(T, 18.95, 20.31)); look(sh.camera, lerp(6, 3, u), lerp(6, 5, u), lerp(20, 15, u), 0, lerp(4.5, 4.2, u), 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 18.96, 'PACO', '#ff5fa2', .13, true, .58).concat(P(T, 19.55, 'ICE-CREAM MAN', '#ffffff', .13, true)), punch: T > 19.5 ? 19.55 : 18.96 };
  } };
});
// 15 …is allergic to everything – flowers, a cat, sand: his nose glows red
S(20.31, 22.09, () => {
  const b = beachSet({ snow: 0 }); const { sh, scene } = b; festival(scene, 0, { castles: false }); pacoTruck(scene, 0, -1); const c = paco('tired'); scene.add(c.g);
  const fl = new THREE.Group(); fl.position.set(3.5, 0, 6); scene.add(fl); box(fl, 1.6, 1.6, 1.6, 0x8a5a35, 0, .8, 0, .1); for (let i = 0; i < 6; i++) { const st = box(fl, .12, 1.6, .12, 0x3fae6a, (i % 3 - 1) * .4, 2.2, (i > 2 ? .3 : -.3), .02); const f = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), M(COLS[i % 8])); f.position.set((i % 3 - 1) * .4, 3.1, (i > 2 ? .3 : -.3)); fl.add(f); }
  const pol = Array.from({ length: 30 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 4), M(0xffe14a, { emissive: 0x806000, emissiveIntensity: .6 })); scene.add(m); return m; });
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 5); c.g.rotation.y = .5; idlePose(c, T, .3); c.armR.rotation.x = -1.3; c.head.rotation.x = Math.sin(T * 9) * .06; c.nose.scale.setScalar(1 + Math.abs(Math.sin(T * 6)) * .35);
    const n = WP(c.nose); pol.forEach((m, i) => { const u = (T * .7 + i / 30) % 1; m.position.set(lerp(3.5, n.x, u) + Math.sin(i * 3 + T * 3) * .5, lerp(3.2, n.y, u) + Math.sin(i + T * 4) * .3, lerp(6, n.z, u)); });
    const near = T > 21.08; look(sh.camera, near ? 3.2 : 5, 5.4, near ? 13 : 15.5, near ? .8 : 1.2, 4.2, 5, 0, T); sh.focus(0, 0, 5);
    return { popups: P(T, 20.31, 'ALLERGIC!', '#ff3b3b', .13, true, .77).concat(P(T, 21.08, 'TO EVERYTHING!', '#ffd23a', .13, true)), punch: T > 21 ? 21.08 : 20.31 };
  } };
});
// 16 One tiny sniff… – close-up, head tilts back, a pink feather peeks in
S(22.09, 23.37, () => {
  const b = beachSet({ snow: 0 }); const { sh, scene } = b; festival(scene, 0, { castles: false }); pacoTruck(scene, 0, -1); const c = paco('tired'); scene.add(c.g); const fs = featherStick(scene, 3.5);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 5); idlePose(c, T, .1); sneeze(c, T, 23.37); const n = WP(c.nose); const k = seg(T, 22.4, 22.9) * (1 - seg(T, 23.1, 23.3));
    fs.rotation.z = HALF + Math.sin(T * 20) * .04 * k; fs.position.set(lerp(n.x + 9, n.x + 4.75, k), n.y - .3, n.z + .1);
    look(sh.camera, 1.6, 5.4, lerp(11, 9.5, seg(T, 22.09, 23.37)), .3, 4.9, 5, 0, T); sh.focus(0, 0, 5);
    return { popups: P(T, 22.26, 'ONE TINY SNIFF...', '#ffffff', .13, true), punch: 22.61, vignette: .35 };
  } };
});
// 17 ACHOO! – the blast
S(23.37, 24.14, () => {
  const b = beachSet({ snow: .1 }); const { sh, scene } = b; festival(scene, 0, { castles: false }); pacoTruck(scene, 0, -1); const c = paco('sleep'); scene.add(c.g); const bl = blastFX(scene, 110, 11); const bl2 = blastFX(scene, 70, 12);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 5); idlePose(c, T, .1); sneeze(c, T, 23.37); const n = WP(c.nose); bl(T - 23.37, n, LEFT); bl2(T - 23.5, n, V(-.8, .6, .1).normalize()); b.setSnow(seg(T, 23.5, 24.1) * .4);
    look(sh.camera, 3.5, 5.4, 12.5, 0, 4.5, 5, shake(T, 23.37, .45, .7), T); sh.focus(0, 0, 5);
    return { popups: P(T, 23.37, 'ACHOO!!!', '#ffffff', .13, true), punch: 23.37, flash: T < 23.47 ? .8 : 0, speed: .8 };
  } };
});
// 18 Snow falls on the hot sand! – the festival turns white
S(24.14, 25.98, () => {
  const b = beachSet({ snow: .4 }); const { sh, scene } = b; festival(scene, 0); pacoTruck(scene, 0, -1); const sf = snowfall(scene, 1400, 100, 40, 80, .45); const ps = crowd(scene, 10, 'shock', [-22, 22, 2, 22], 6); const c = paco('shock'); c.g.position.set(0, 0, 5); scene.add(c.g);
  return { ...sh, update(T) {
    b.setSnow(lerp(.4, 1, seg(T, 24.14, 25.6))); sf(T, 0, 0, 8, 1.5); ps.forEach((p, i) => { resetPose(p); p.head.rotation.x = -.5; p.armL.rotation.z = -1.2 - Math.sin(T * 8 + i) * .4; p.armR.rotation.z = 1.2 + Math.sin(T * 8 + i) * .4; }); idlePose(c, T, .3); c.head.rotation.x = -.5;
    const u = ease(seg(T, 24.14, 25.98)); look(sh.camera, lerp(14, 6, u), lerp(16, 8, u), lerp(36, 30, u), 0, 3, 4, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 24.14, 'SNOW!', '#ffffff', .13, true, .94).concat(P(T, 25.08, 'ON HOT SAND!', '#ff7f50', .13, true)), punch: T > 25 ? 25.08 : 24.14 };
  } };
});
// 19 Kids throw snowballs at the lifeguard
S(25.98, 27.76, () => {
  const b = beachSet({ snow: 1 }); const { sh, scene } = b; tower(scene, 0, -8, 1); const lg = lifeguard('happy'); lg.g.position.set(0, 9.6, -4.6); scene.add(lg.g); const ks = [0, 1, 2].map(i => { const k = kid('grin', i); k.g.position.set(-7 + i * 6, 0, 9 + (i % 2) * 2); scene.add(k.g); return k; }); const sb = snowballs(scene, 6); const pf = puffFX(scene, 14, 3); const sf = snowfall(scene, 700, 60, 30, 50);
  return { ...sh, update(T) {
    const t = T - 25.98; sf(T, 0, 0, 0, 1); let hit = -1;
    ks.forEach((k, i) => { k.g.lookAt(0, 0, -6); const ph = (t + i * .3) % .9; throwPose(k, T, ph / .3); });
    sb.forEach((m, i) => { const ki = i % 3; const st = (Math.floor(i / 3)) * .9 - ki * .3 + .3; const u = (t - st) / .55; m.visible = u > 0 && u < 1; if (!m.visible) { if (u >= 1 && u < 1.2) hit = i; return; } const a = WP(ks[ki].armR); m.position.copy(arc(a, V(0, 13.3, -4.6), 3, u)); });
    const hk = T > 26.9; idlePose(lg, T, .3); if (hk) { lg.setFace('shock'); lg.armL.rotation.z = -2.2; lg.armR.rotation.z = 2.2; lg.g.rotation.z = Math.sin(T * 20) * .06; } pf(t - .85, V(.6, 12.2, -3.8));
    const u = ease(seg(T, 25.98, 27.76)); look(sh.camera, lerp(17, 14, u), 9.5, lerp(15, 13, u), 0, 8.6, -3, shake(T, 26.83, .12, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 26.37, 'SNOWBALLS!', '#ffffff', .13, true, .62).concat(P(T, 26.99, 'LIFEGUARD!', '#e8322c', .13, true)), punch: T > 26.9 ? 26.99 : 26.37 };
  } };
});
// 20 CTA 1 – Paco points at the viewer in the snow
S(27.76, 30.33, () => {
  const b = beachSet({ snow: 1 }); const { sh, scene } = b; festival(scene, 1); const tr = pacoTruck(scene, 0, -1); tr.roofSnow.visible = true; const c = paco('grin'); scene.add(c.g); const sf = snowfall(scene, 800, 40, 24, 40);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 5); pointPose(c, T); sf(T, 0, 0, 8, 1); c.nose.scale.setScalar(1 + Math.abs(Math.sin(T * 5)) * .2);
    const u = ease(seg(T, 27.76, 30.33)); look(sh.camera, lerp(-1.5, 1.5, u), 5.2, lerp(15, 13.5, u), 0, 3.5, 5, 0, T); sh.focus(0, 0, 5);
    return { popups: P(T, 28.1, 'ACHOO!', '#4fc3ff', .13, true), punch: 28.1, cta: { kind: 'comment', t0: 27.8, text: 'COMMENT "ACHOO"', sub: 'sneeze on purpose?' } };
  } };
});
// 21 Then Paco sneezes again – orbiting camera
S(30.33, 32.07, () => {
  const b = beachSet({ snow: 1 }); const { sh, scene } = b; festival(scene, 1); pacoTruck(scene, 0, -1).roofSnow.visible = true; const c = paco('happy'); scene.add(c.g); const bl = blastFX(scene, 90, 14); const sf = snowfall(scene, 800, 50, 26, 50);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 5); idlePose(c, T, .3); sneeze(c, T, 31.44); bl(T - 31.44, WP(c.nose), LEFT); sf(T, 0, 0, 5, 1);
    const a = lerp(.7, -.2, ease(seg(T, 30.33, 32.07))); look(sh.camera, Math.sin(a) * 11, 5.4, 5 + Math.cos(a) * 11, 0, 4.2, 5, shake(T, 31.44, .25, .4), T); sh.focus(0, 0, 5);
    return { popups: P(T, 30.61, 'PACO...', '#ff5fa2', .13, true, .83).concat(P(T, 31.44, 'AGAIN!', '#ffffff', .13, true)), punch: T > 31.4 ? 31.44 : 30.61 };
  } };
});
// 22 Ten times in a row! – rapid sneezes
S(32.07, 33.32, () => {
  const b = beachSet({ snow: 1, grey: .9 }); const { sh, scene } = b; festival(scene, 1); pacoTruck(scene, 0, -1).roofSnow.visible = true; const c = paco('sleep'); scene.add(c.g); const bls = [0, 1, 2].map(i => blastFX(scene, 50, 20 + i)); const sf = snowfall(scene, 1200, 50, 26, 50, .45);
  return { ...sh, update(T) {
    const t = T - 32.07; c.g.position.set(0, 0, 5); idlePose(c, T, .2); const ph = (t % .125) / .125; c.head.rotation.x = .5 * Math.sin(ph * PI); c.hips.rotation.x = .25 * Math.sin(ph * PI); c.setFace(ph < .5 ? 'sleep' : 'shock');
    const n = WP(c.nose); bls.forEach((bl, i) => bl(((t + i * .125) % .375), n, V(-1, .2 + Math.sin(i * 2 + Math.floor(t / .375)) * .4, .2 + i * .15).normalize())); sf(T, 0, 0, 5, 3);
    const cnt = Math.min(10, 1 + Math.floor(t / .12));
    look(sh.camera, 2.5, 5.2, 11, 0, 4.3, 5, .12, T); sh.focus(0, 0, 5);
    return { popups: [{ text: cnt + 'x ACHOO!', color: '#ffd23a', y: .13, t0: 32.07 + (cnt - 1) * .12, big: true }], punch: 32.07 + Math.floor(t / .375) * .375, speed: .6 };
  } };
});
// 23 The water slide freezes solid! – a kid zooms down on ice
S(33.32, 35.27, () => {
  const b = beachSet({ snow: 1 }); const { sh, scene } = b; const ws = waterSlide(scene, -10, 0); const k = kid('grin', 4); scene.add(k.g); const sf = snowfall(scene, 700, 60, 30, 50); const sp = sprayFX(scene, 30);
  return { ...sh, update(T) {
    const fz = easeOut(seg(T, 34.0, 34.7)); ws.freeze(fz); sf(T, 2, 0, 0, 1);
    const u = clamp((T - 33.5) / 1.5); const uu = u * u; let p;
    if (uu < 1) { p = ws.path(uu); k.g.position.copy(p); k.g.rotation.set(0, HALF, 0); k.g.rotation.order = 'YXZ'; k.g.rotation.x = ws.A; slideKid(k); }
    const t2 = T - 35.0; if (t2 > 0) { k.g.position.set(10 + t2 * 14, .85 + Math.max(0, Math.sin(t2 * 6)) * 1.5, 0); k.g.rotation.x = 0; slideKid(k); }
    if (T > 34.2) k.setFace('shock');
    look(sh.camera, lerp(8, 14, seg(T, 33.32, 35.27)), 9, 32, 2, 7, 0, shake(T, 34.82, .15, .3), T); sh.focus(2, 0, 0);
    return { popups: P(T, 33.6, 'WATER SLIDE', '#4fc3ff', .13, true, 1.22).concat(P(T, 34.82, 'FROZEN SOLID!', '#ffffff', .13, true)), punch: T > 34.8 ? 34.82 : 33.6 };
  } };
});
// 24 A blizzard blows over the sand dunes! – people and umbrellas blown away
S(35.27, 37.15, () => {
  const b = beachSet({ snow: 1, grey: 1 }); const { sh, scene } = b; scene.fog.near = 30; scene.fog.far = 220; [[-30, -10, 22, 9], [10, -30, 26, 12], [40, 5, 18, 7], [-10, 30, 16, 6]].forEach(([x, z, r, h]) => dune(scene, x, z, r, h, 1));
  const sf = snowfall(scene, 2200, 120, 40, 100, .55); const ps = [0, 1, 2].map(i => { const p = swimmer('shock', i + 1); scene.add(p.g); return p; }); const us = [0, 1].map(i => umbrella(scene, 0, 0, [0xe8322c, 0xf2c230][i], 1));
  return { ...sh, update(T) {
    const t = T - 35.27; sf(T, 0, 0, 10, 30);
    ps.forEach((p, i) => { p.g.position.set(-14 + i * 5 + t * (8 + i * 3), Math.max(0, Math.sin(t * 3 + i) * 1.5), 10 + i * 3); p.g.rotation.set(0, -HALF, Math.sin(T * 6 + i) * .3); flailPose(p, T + i); });
    us.forEach((u, i) => { u.position.set(-20 + t * 22 + i * 8, 4 + t * 4 + i * 2, 4 - i * 4); u.rotation.set(t * 3 + i, t * 2, t * 4); });
    look(sh.camera, lerp(-4, 4, seg(T, 35.27, 37.15)), 6, 34, 0, 4, 6, .08, T); sh.focus(0, 0, 8);
    return { popups: P(T, 35.41, 'BLIZZARD!', '#ffffff', .13, true), punch: 35.41, speed: .9 };
  } };
});
// 25 Paco's ice-cream truck starts sliding… – on the snowy hill top
S(37.15, 38.82, () => {
  const b = hillSet({ town: false }); const { sh, scene } = b; const tr = icTruck(scene); tr.roofSnow.visible = true; const c = tr.seat(paco('shock')); const sf = snowfall(scene, 800, 60, 30, 50);
  return { ...sh, update(T) {
    const go = Math.max(0, T - 37.9); const x = -100 + go * go * 4; tr.g.position.set(x, yS(x), 0); tr.g.rotation.z = -HA - Math.sin(T * 14) * .015 * (go > 0); drivePose(c, T, go > 0 ? 1 : .2); sf(T, x, yS(x), 0, 1);
    look(sh.camera, x + 13, yS(x) + 4.5, 13, x + 1, yS(x) + 3.5, 0, shake(T, 37.9, .12, .4), T); sh.focus(x, yS(x), 0);
    return { popups: P(T, 37.15, "PACO'S TRUCK", '#ff5fa2', .13, true, 1.3).concat(P(T, 38.47, 'SLIDING!', '#ffffff', .13, true)), punch: T > 38.4 ? 38.47 : 37.9 };
  } };
});
// 26 …down the hill like a giant sled! – front chase with snow spray
S(38.82, 40.63, () => {
  const b = hillSet({ town: false }); const { sh, scene } = b; const tr = icTruck(scene); tr.roofSnow.visible = true; const c = tr.seat(paco('shock')); const sp = sprayFX(scene, 50); const sf = snowfall(scene, 800, 60, 30, 50);
  return { ...sh, update(T) {
    const t = T - 38.82; const x = -90 + t * 38; tr.g.position.set(x, yS(x), Math.sin(T * 2) * 2); tr.g.rotation.set(0, Math.sin(T * 3) * .15, -HA); drivePose(c, T); c.setFace(T > 39.6 ? 'grin' : 'shock'); sp(t, V(x - 5, yS(x) + 2.5, tr.g.position.z), 0); sf(T, x, yS(x), 0, -5);
    look(sh.camera, x + 18, yS(x + 18) + 6, 10, x, yS(x) + 3.5, 0, .1, T); sh.focus(x, yS(x), 0);
    return { popups: P(T, 39.6, 'GIANT SLED!', '#4fc3ff', .13, true), punch: 39.6, speed: .8 };
  } };
});
// 27 He steers past the sand castles – slalom
S(40.63, 42.57, () => {
  const b = beachSet({ snow: 1 }); const { sh, scene } = b; const tr = icTruck(scene); tr.roofSnow.visible = true; const c = tr.seat(paco('determined')); const xs = [-10, 8, 26, 44]; xs.forEach((x, i) => sandcastle(scene, x, i % 2 ? 6 : -6, 1.1, 1)); const sp = sprayFX(scene, 40); const sf = snowfall(scene, 700, 60, 30, 50);
  return { ...sh, update(T) {
    const t = T - 40.63; const x = -28 + t * 26; const z = -Math.sin((x + 10) / 18 * PI) * 3.2; const dz = -Math.cos((x + 10) / 18 * PI) * 3.2 * PI / 18; tr.g.position.set(x, 0, z); tr.g.rotation.set(0, -Math.atan(dz) * 1.2, 0); drivePose(c, T, 1.5); c.armL.rotation.y = Math.sin(T * 6) * .4;
    sp(t, V(x - 5, .5, z), tr.g.rotation.y); sf(T, x, 0, 0, -3);
    look(sh.camera, x - 6, 10, 22, x + 6, 2.5, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 40.77, 'STEER!', '#ffd23a', .13, true, 1.28).concat(P(T, 42.05, 'SAND CASTLES!', '#e8c27e', .13, true)), punch: T > 42 ? 42.05 : 40.77, speed: .4 };
  } };
});
// 28 …over the volleyball net – jump
S(42.57, 43.75, () => {
  const b = beachSet({ snow: 1 }); const { sh, scene } = b; const tr = icTruck(scene); tr.roofSnow.visible = true; const c = tr.seat(paco('shock')); vnet(scene, 0, 0); const rp = box(scene, 8, 3, 9, SNOW, -10, .6, 0, .6); rp.rotation.z = .3; const sf = snowfall(scene, 700, 60, 30, 50); const ps = [0, 1].map(i => { const p = swimmer('shock', i + 6); p.g.position.set(i ? 6 : -4, 0, i ? -9 : 9); scene.add(p.g); return p; });
  return { ...sh, update(T) {
    const t = T - 42.57; const x = -26 + t * 30; let y = 0, rz = 0; if (x > -8 && x < 14) { const u = (x + 8) / 22; y = 1.5 + Math.sin(u * PI) * 8; rz = lerp(.3, -.35, u); } tr.g.position.set(x, y, 0); tr.g.rotation.set(0, 0, rz); drivePose(c, T); if (x > -8) c.setFace('shock'); sf(T, x, 0, 0, -2);
    ps.forEach((p, i) => { p.g.lookAt(x, 0, 0); resetPose(p); p.armL.rotation.z = -2.5; p.armR.rotation.z = 2.5; });
    look(sh.camera, 2, 6, 28, x * .6, 5, 0, shake(T, 43.15, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 42.92, 'VOLLEYBALL NET!', '#ffd23a', .13, true), punch: 42.92, speed: .5 };
  } };
});
// 29 …straight toward the frozen pier – up a snow ramp onto the icy pier
S(43.75, 45.29, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; pier(scene, 0, -10, 170, true); const rp = box(scene, 10, 4.4, 14, SNOW, 0, 1.6, -3, .6); rp.rotation.x = .3; const tr = icTruck(scene); tr.roofSnow.visible = true; const c = tr.seat(paco('shock')); const sf = snowfall(scene, 700, 50, 30, 60);
  return { ...sh, update(T) {
    const t = T - 43.75; const z = 22 - t * 22; const y = z > 4 ? 0 : z > -10 ? lerp(0, 4.35, (4 - z) / 14) : 4.35; tr.g.position.set(0, y, z); tr.g.rotation.set(0, HALF, 0); tr.g.rotation.order = 'YXZ'; tr.g.rotation.z = (z < 4 && z > -10) ? .3 : 0; drivePose(c, T); sf(T, 0, 0, z - 10, 1);
    look(sh.camera, 9, 12, z + 26, 0, 4, z - 12, 0, T); sh.focus(0, 0, z - 5);
    return { popups: P(T, 44.35, 'FROZEN PIER!', '#cfefff', .13, true), punch: 44.35, speed: .4 };
  } };
});
// 30 CTA 2 – Paco waves at the viewer from the cab while sliding down the pier
S(45.29, 47.72, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; pier(scene, 0, -10, 170, true); const tr = icTruck(scene); tr.roofSnow.visible = true; const c = tr.seat(paco('grin')); const sf = snowfall(scene, 600, 40, 26, 50);
  return { ...sh, update(T) {
    const t = T - 45.29; const z = -16 - t * 12; tr.g.position.set(0, 4.35, z); tr.g.rotation.set(0, HALF, 0); sitPose(c); c.armL.rotation.x = -1.3; c.armR.rotation.x = -2.2; c.armR.rotation.z = Math.sin(T * 10) * .35; c.head.rotation.y = -.4; sf(T, 0, 4, z, 1);
    const cp = V(-3.2, 9.0, z - 12); look(sh.camera, cp.x, cp.y, cp.z, -.4, 7.9, z - 3.4, 0, T); sh.focus(0, 4, z);
    return { cta: { kind: 'follow', t0: 45.3, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 45.3, 'FOLLOW!', '#ff2d55', .13, true), punch: 45.3, speed: .3 };
  } };
});
// 31 He pulls the brake… – the lever snaps off
S(47.72, 48.84, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; pier(scene, 0, -10, 170, true); const tr = icTruck(scene); tr.roofSnow.visible = true; const c = tr.seat(paco('determined'));
  return { ...sh, update(T) {
    const t = T - 47.72; const z = -60 - t * 14; tr.g.position.set(0, 4.35, z); tr.g.rotation.set(0, HALF, 0); sitPose(c); c.armL.rotation.x = -1.3;
    const broke = T > 48.35; if (!broke) { tr.lever.rotation.x = -seg(T, 47.9, 48.3) * .9; c.armR.rotation.x = -1.1 + seg(T, 47.9, 48.3) * .6; } else { tr.lever.rotation.x = 0; c.armR.rotation.x = -2.6; c.setFace('shock'); }
    tr.lever.visible = true; if (broke) { const hp = WP(c.armR); tr.lever.position.set(4.3, 2.4 + Math.min(1.8, (T - 48.35) * 6), .9); }
    const lp = tr.g.localToWorld(V(8.6, 4.6, .6)); const tp = tr.g.localToWorld(V(3.6, 3.4, -.2)); look(sh.camera, lp.x, lp.y, lp.z, tp.x, tp.y, tp.z, shake(T, 48.35, .15, .3), T); sh.focus(0, 4, z);
    return { popups: P(T, 48.2, 'BRAKE!', '#e8322c', .13, true), punch: T > 48.3 ? 48.35 : 48.2 };
  } };
});
// 32 …too late! – the truck races toward the end of the pier
S(48.84, 49.65, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; pier(scene, 0, -10, 170, true); const tr = icTruck(scene); tr.roofSnow.visible = true; const c = tr.seat(paco('shock')); const sp = sprayFX(scene, 30);
  return { ...sh, update(T) {
    const t = T - 48.84; const z = -130 - t * 24; tr.g.position.set(0, 4.35, z); tr.g.rotation.set(0, HALF + Math.sin(T * 12) * .06, 0); flailPose(c, T); c.legL.rotation.x = c.legR.rotation.x = -HALF; sp(t, V(0, 5, z + 5), HALF);
    look(sh.camera, 3, 7.5, -176, 0, 5.5, z, 0, T); sh.focus(0, 4, z);
    return { popups: P(T, 48.84, 'TOO LATE!', '#ffffff', .13, true), punch: 48.84, speed: .7 };
  } };
});
// 33 The truck flies off the pier – slow-motion arc
S(49.65, 51.17, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; pier(scene, 0, -10, 170, true); const tr = icTruck(scene); tr.roofSnow.visible = true; const c = tr.seat(paco('shock'));
  return { ...sh, update(T) {
    const u = seg(T, 49.65, 51.25); const z = lerp(-172, -205, u); const y = 4.35 + Math.sin(u * PI * .85) * 9 - u * 4; tr.g.position.set(0, y, z); tr.g.rotation.set(0, HALF, 0); tr.g.rotation.order = 'YXZ'; tr.g.rotation.z = lerp(.15, -.4, u); flailPose(c, T * .5);
    look(sh.camera, 28, 9, -186, 0, 7, -190, 0, T); sh.focus(0, 0, -190);
    return { popups: P(T, 50.19, 'FLYING!', '#4fc3ff', .13, true), punch: 50.19, vignette: .25 };
  } };
});
// 34 …and lands on the frozen ocean! – crash, cracks, ice-cream cones fly
S(51.17, 52.8, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; const tr = icTruck(scene); tr.roofSnow.visible = true; const c = tr.seat(paco('shock')); const cs = cones(scene, 12); const pf = puffFX(scene, 24, 9);
  const crk = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, g => { g.strokeStyle = '#5a8ab0'; g.lineWidth = 4; const r = rng(4); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; g.beginPath(); g.moveTo(128, 128); let x = 128, y = 128; for (let j = 0; j < 5; j++) { x += Math.cos(a + (r() - .5)) * 24; y += Math.sin(a + (r() - .5)) * 24; g.lineTo(x, y); } g.stroke(); } }), transparent: true, depthWrite: false })); crk.rotation.x = -HALF; crk.position.set(0, .1, -205); scene.add(crk);
  return { ...sh, update(T) {
    const t = T - 51.17; const z = -205 - easeOut(seg(T, 51.17, 52.8)) * 16; tr.g.position.set(0, Math.max(0, .8 - t * 4) + Math.abs(Math.sin(t * 9)) * .3 * Math.max(0, 1 - t), z); tr.g.rotation.set(0, HALF + easeOut(seg(T, 51.2, 52.8)) * 3.5, 0); flailPose(c, T); c.legL.rotation.x = c.legR.rotation.x = -HALF;
    crk.scale.setScalar(1 + easeOut(clamp(t * 3)) * 9); flyCones(cs, t, V(0, 8, -205)); pf(t, V(0, 1, -205));
    look(sh.camera, 12, 7, -186, 0, 3, z, shake(T, 51.17, .4, .6), T); sh.focus(0, 0, -205);
    return { popups: P(T, 51.17, 'BOOM!', '#ffffff', .13, true, .86).concat(P(T, 52.03, 'FROZEN OCEAN!', '#4fc3ff', .13, true)), punch: T > 52 ? 52.03 : 51.17, flash: T < 51.27 ? .6 : 0 };
  } };
});
// 35 Then Paco feels a tickle on his nose – dazed close-up, a feather from behind
S(52.8, 55.14, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; const tr = icTruck(scene); tr.g.position.set(-2, 0, -6); tr.g.rotation.y = .4; tr.roofSnow.visible = true; const c = paco('tired'); scene.add(c.g); const fs = featherStick(scene, 3.5);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 0); idlePose(c, T, .3); c.head.rotation.z = Math.sin(T * 3) * .12; const n = WP(c.nose); const k = seg(T, 53.4, 53.9);
    fs.rotation.z = -HALF + Math.sin(T * 18) * .05 * k; fs.position.set(lerp(n.x - 10, n.x - 4.75, k), n.y - .3 + Math.sin(T * 14) * .06, n.z + .1);
    if (T > 53.9) { c.setFace('shock'); c.nose.scale.setScalar(1 + Math.abs(Math.sin(T * 12)) * .25); }
    const u = ease(seg(T, 52.8, 55.14)); look(sh.camera, lerp(1, .4, u), 5.2, lerp(9.5, 7.8, u), -.3, 4.7, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 53.77, 'TICKLE...', '#ff8fab', .13, true), punch: 53.77, vignette: .45 };
  } };
});
// 36 He turns around… – slow turn
S(55.14, 56.34, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; const c = paco('shock'); scene.add(c.g);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 0); c.g.rotation.y = lerp(0, PI * .85, ease(seg(T, 55.3, 56.3))); idlePose(c, T, .2);
    look(sh.camera, 2, 4.6, 8.5, 0, 4.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 55.3, 'WHO?!', '#ffffff', .13, true), vignette: .6 };
  } };
});
// 37 PENGUINS! – reveal over Paco's shoulder
S(56.34, 57.18, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; const c = paco('shock'); scene.add(c.g); const pg = [0, 1, 2].map(i => { const p = penguin(scene, 1, { shades: i === 1, scarf: i === 2 ? 0xe8322c : null }); p.g.position.set(-3 + i * 3, 0, -6 - (i % 2)); return p; }); const fs = featherStick(pg[1].flR, 3); fs.position.set(.1, -1.3, .4); fs.rotation.x = .6;
  return { ...sh, update(T) {
    c.g.position.set(-4, 0, 1.5); c.g.rotation.y = PI * .9; resetPose(c); c.armL.rotation.z = -2.3; c.armR.rotation.z = 2.3;
    pg.forEach((p, i) => { p.waddle(T + i); p.flap(T + i * .3, i === 1 ? .3 : 1); });
    look(sh.camera, 1.5, 5.5, 8, -.5, 2.8, -6, shake(T, 56.34, .2, .4), T); sh.focus(0, 0, -3);
    return { popups: P(T, 56.34, 'PENGUINS!', '#ffd23a', .13, true), punch: 56.34, flash: T < 56.44 ? .7 : 0 };
  } };
});
// 38 The zoo penguins… – flashback: they sneak behind Paco's truck at the festival
S(57.18, 58.7, () => {
  const b = beachSet({ snow: 0 }); const { sh, scene } = b; festival(scene, 0, { castles: false }); const tr = pacoTruck(scene, 0, -1); const c = paco('happy'); scene.add(c.g); const pg = [0, 1, 2].map(i => penguin(scene, .9, { shades: i === 1, scarf: i === 2 ? 0xe8322c : null })); const fs = featherStick(pg[0].flR, 3); fs.position.set(.1, -1.3, .4); fs.rotation.x = .3;
  const zs = sign('CITY ZOO', 4, 1.2, '#3fae6a', '#ffffff'); zs.position.set(-12, 3, -1); scene.add(zs); box(scene, .3, 3, .3, 0xffffff, -12, 1.2, -1.2, .05);
  return { ...sh, update(T) {
    const t = T - 57.18; c.g.position.set(1, 0, 5); idlePose(c, T, .3); c.armR.rotation.x = -1.2;
    pg.forEach((p, i) => { p.g.position.set(-11 + t * 4.5 - i * 2.4, 0, 3.2); p.g.rotation.y = HALF; p.waddle(T * 1.3 + i); p.rest(); });
    look(sh.camera, -2, 4.5, 18, -2.5, 3, 2, 0, T); sh.focus(-3, 0, 3);
    return { popups: P(T, 57.36, 'ZOO PENGUINS', '#3fae6a', .13, true), punch: 57.36, vignette: .25 };
  } };
});
// 39 …tickling his nose with a feather all day!
S(58.7, 60.2, () => {
  const b = beachSet({ snow: 0 }); const { sh, scene } = b; festival(scene, 0, { castles: false }); pacoTruck(scene, 0, -1); const c = paco('tired'); scene.add(c.g); const pg = [0, 1].map(i => penguin(scene, .9)); const fs = featherStick(scene, 3.6);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 5); idlePose(c, T, .2); const n = WP(c.nose); c.nose.scale.setScalar(1 + Math.abs(Math.sin(T * 8)) * .3); c.head.rotation.x = -Math.abs(Math.sin(T * 4)) * .25;
    pg[0].g.position.set(-3.4, 0, 4.4); pg[0].g.rotation.y = HALF * .8; pg[1].g.position.set(-5.2, 0, 3.6); pg[1].g.rotation.y = HALF; pg.forEach((p, i) => { p.rest(); p.body.rotation.z = Math.sin(T * 6 + i) * .08; }); pg[0].flR.rotation.x = -1.2;
    fs.rotation.z = -HALF; fs.position.set(n.x - 4.8 + Math.sin(T * 12) * .15, n.y - .3, n.z + .1);
    look(sh.camera, 1.5, 5.2, 13, -1.4, 3.9, 4.5, 0, T); sh.focus(-1, 0, 4);
    return { popups: P(T, 58.99, 'FEATHER!', '#ff5fa2', .13, true, .35).concat(P(T, 59.34, 'ALL DAY!', '#ffffff', .13, true)), punch: T > 59.3 ? 59.34 : 58.99, vignette: .25 };
  } };
});
// 40 They just wanted a winter vacation – penguins belly-slide on the frozen ocean
S(60.2, 61.7, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; const pg = [0, 1, 2].map(i => penguin(scene, 1, { shades: true, scarf: [0xe8322c, 0x4fc3ff, 0xf2c230][i] })); umbrella(scene, 6, -14, 0xe8322c, 1); towel(scene, 6, -10, 0xff5fa2); const tr = icTruck(scene); tr.g.position.set(-12, 0, -26); tr.g.rotation.y = .5; tr.roofSnow.visible = true; const sp = sprayFX(scene, 30);
  return { ...sh, update(T) {
    const t = T - 60.2; pg.forEach((p, i) => { p.g.position.set(-16 + t * 14 + i * 3, .9, -6 - i * 3.2); p.g.rotation.set(HALF * .95, HALF, 0, 'YXZ'); p.flL.rotation.z = -1.2; p.flR.rotation.z = 1.2; });
    sp(t, V(pg[1].g.position.x - 2, .5, pg[1].g.position.z), 0);
    look(sh.camera, pg[1].g.position.x + 9, 4, 6, pg[1].g.position.x - 1, 1.5, -9, 0, T); sh.focus(pg[1].g.position.x, 0, -9);
    return { popups: P(T, 60.8, 'WINTER VACATION!', '#4fc3ff', .13, true), punch: 60.8, speed: .3 };
  } };
});
// 41 Would you sneeze snow in summer? – Paco with the penguins, one more sneeze
S(61.7, 63.2, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; const c = paco('grin'); scene.add(c.g); const pg = [0, 1, 2].map(i => { const p = penguin(scene, 1, { shades: i === 1, scarf: [0xe8322c, null, 0xf2c230][i] }); p.g.position.set([-3.6, 3.6, 6.2][i], 0, [1, 1, -1.5][i]); return p; }); const bl = blastFX(scene, 60, 30); const sf = snowfall(scene, 600, 40, 24, 40);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 0); idlePose(c, T, .3); sneeze(c, T, 62.55, 'grin'); bl(T - 62.55, WP(c.nose), V(-1, .5, .15).normalize()); pg.forEach((p, i) => { p.waddle(T + i); p.flap(T + i, T > 62.6 ? 1 : .2); }); sf(T, 0, 0, 0, 1);
    look(sh.camera, 1, 5, 12.5, 0, 3.6, 0, shake(T, 62.55, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 61.9, 'SNOW', '#ffffff', .13, true, .76).concat(P(T, 62.66, 'IN SUMMER?', '#ff7f50', .13, true)), punch: T > 62.6 ? 62.66 : 61.9 };
  } };
});
// 42 Follow for part two! + end card – everyone dances on the frozen ocean
S(63.2, TOTAL, () => {
  const b = beachSet({ snow: 1, ice: true }); const { sh, scene } = b; const c = paco('grin'); scene.add(c.g); const pg = [0, 1, 2, 3].map(i => { const p = penguin(scene, .95, { shades: i % 2 === 1, scarf: [0xe8322c, null, 0xf2c230, 0x4fc3ff][i] }); p.g.position.set([-4, 4, -7, 7][i], 0, [1, 1, -2, -2][i]); return p; }); const tr = icTruck(scene); tr.g.position.set(3, 0, -12); tr.g.rotation.y = .3; tr.roofSnow.visible = true; const sf = snowfall(scene, 700, 40, 24, 40); const cf = confettiSystem(scene, 50, V(0, 12, -2));
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 0); cheerPose(c, T); pg.forEach((p, i) => { p.waddle(T * 1.4 + i); p.flap(T + i * .3); p.g.position.y = Math.abs(Math.sin(T * 5 + i)) * .6; }); sf(T, 0, 0, 0, 1); cf((T - 63.2) % 2.5);
    const u = ease(seg(T, 63.2, 66)); look(sh.camera, lerp(2, -1, u), lerp(5.5, 7, u), lerp(14, 17, u), 0, 3.6, -1, 0, T); sh.focus(0, 0, 0);
    const end = T > 64.25;
    return { popups: end ? [] : P(T, 63.24, 'FOLLOW!', '#ff2d55', .13, true), punch: T < 64 ? 63.24 : undefined, endcard: end ? T - 64.25 : undefined };
  } };
});
