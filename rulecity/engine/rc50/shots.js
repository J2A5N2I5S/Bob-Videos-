// =====================================================================
// RC50 – In a town where every snowman comes alive at midnight (mailman's snowman steals his hat, grandma's snowman dances on the roof, mayor's snowman eats every carrot; little Hana's tiny snowman Button wakes up, a giant snowball rolls down the mountain – sled race past the bakery, under the frozen bridge, fence, snowplow, Christmas tree, ice ramp, land on top, STOP one inch from the clock tower – twist: the giant snowball is Button's grandpa; kids slide down his back in the park). Timed to rc50/words.json (voice atempo 1.2)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const arc = (a, b, h, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(Math.PI * clamp(u)) * h, lerp(a.z, b.z, u));
const SNOW = 0xf4f8ff, BR = 12; // giant snowball radius

// ---------- characters ----------
function hana(f = 'happy') {
  const c = makeChar({ skin: SKINS.light, shirt: 0xff5fa2, sleeve: 0xff5fa2, pants: 0x3b5bdb, hair: 'long', hairColor: 0x2a1d14, face: f, shoes: 0xffffff });
  box(c.head, 1.5, .55, 1.5, 0x4fc3ff, 0, 1.45, 0, .2); const pom = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), M(0xffffff)); pom.position.set(0, 1.85, 0); c.head.add(pom);
  box(c.hips, 2.1, .4, 1.1, 0xffd23a, 0, 1.75, 0, .15); box(c.hips, .45, 1.1, .2, 0xffd23a, .55, 1.1, .55, .08);
  c.g.scale.setScalar(.72); return c;
}
function mailman(f = 'shock') { const c = makeChar({ skin: SKINS.tan, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'bald', face: f, mustache: true }); box(c.hips, .5, 1.4, 1.2, 0x8a5a35, -1.35, .4, 0, .15); return c; }
function grandma(f = 'love') { return makeChar({ skin: SKINS.pale, shirt: 0x9b6bd6, sleeve: 0x9b6bd6, dress: 0x9b6bd6, pants: 0x9b6bd6, hair: 'bun', hairColor: 0xdddddd, face: f, shoes: 0x6d4c41 }); }
function mayor(f = 'shock') { const c = makeChar({ skin: SKINS.light, shirt: 0x34495e, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true, tie: 0xe94b3c }); const sash = box(c.hips, .4, 2.4, 1.08, 0xe94b3c, 0, 1.0, 0, .05); sash.rotation.z = .6; return c; }
function kid(f = 'grin', i = 0) { const c = makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3 + 1) % 8], sleeve: COLS[(i * 3 + 1) % 8], pants: [0x23314d, 0x3b5bdb, 0x6d4c41][i % 3], hair: ['spiky', 'curly', 'side', 'bun'][i % 4], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f }); box(c.head, 1.5, .5, 1.5, COLS[(i * 5 + 2) % 8], 0, 1.45, 0, .2); c.g.scale.setScalar(.7); return c; }

// snowman: o.hat ('top'|'cap'|'bucket'), o.scarf color, s = scale. Height ≈ 4.1·s
function snowman(s = 1, o = {}) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const sm = M(SNOW, { roughness: .9 }); const coal = M(0x1b1b1b);
  const body = new THREE.Group(); g.add(body);
  const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), sm); b.position.y = .95; b.scale.y = .95; body.add(b);
  const mid = new THREE.Group(); mid.position.y = 2.3; body.add(mid);
  const m = new THREE.Mesh(new THREE.SphereGeometry(.74, 18, 12), sm); mid.add(m);
  [.35, .05].forEach(y => { const k = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), coal); k.position.set(0, y, .72); mid.add(k); });
  const head = new THREE.Group(); head.position.y = 1.15; mid.add(head);
  const h = new THREE.Mesh(new THREE.SphereGeometry(.56, 18, 12), sm); head.add(h);
  const eyes = [-.2, .2].map(x => { const e = box(head, .16, .2, .1, coal, x, .14, .5, .04); return e; });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(.1, .7, 8), M(0xff7f1a)); nose.rotation.x = HALF; nose.position.set(0, 0, .82); head.add(nose);
  const mouth = [-.2, -.1, 0, .1, .2].map((x, i) => { const k = new THREE.Mesh(new THREE.SphereGeometry(.045, 6, 4), coal); k.position.set(x, -.22 + Math.abs(x) * .5, .52 - Math.abs(x) * .15); head.add(k); return k; });
  if (o.scarf !== false) { const sc = new THREE.Mesh(new THREE.TorusGeometry(.5, .14, 8, 18), M(o.scarf ?? 0xe94b3c)); sc.rotation.x = HALF; sc.position.y = .62; mid.add(sc); box(mid, .25, .7, .1, o.scarf ?? 0xe94b3c, .3, .25, .62, .05); }
  if (o.hat === 'top') { box(head, 1.1, .08, 1.1, 0x111111, 0, .45, 0, .03); box(head, .7, .7, .7, 0x111111, 0, .82, 0, .05); box(head, .72, .14, .72, 0xe94b3c, 0, .55, 0, .03); }
  if (o.hat === 'cap') { box(head, .95, .35, .95, 0x1b2a6b, 0, .5, 0, .1); box(head, .9, .08, .45, 0x1b2a6b, 0, .36, .55, .03); box(head, .25, .2, .06, 0xffd23a, 0, .52, .48, .02); }
  if (o.hat === 'bucket') { const bk = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, .6, 12), M(0x4fc3ff)); bk.position.y = .72; head.add(bk); }
  const arm = (side) => { const a = new THREE.Group(); a.position.set(side * .66, .15, 0); mid.add(a); const st = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 1.3, 6), M(0x6b4a2f)); st.position.x = side * .62; st.rotation.z = HALF; a.add(st); const f1 = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .35, 5), M(0x6b4a2f)); f1.position.set(side * 1.2, .14, 0); f1.rotation.z = side * .6; a.add(f1); a.rotation.z = side * .35; return a; };
  const armL = arm(-1), armR = arm(1);
  g.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
  return { g, body, mid, head, eyes, armL, armR, nose, setEyes(k) { eyes.forEach(e => e.scale.y = Math.max(.15, k)); } };
}
function smIdle(s, T) { s.body.position.y = Math.abs(Math.sin(T * 3)) * .04; s.armL.rotation.z = -.35 - Math.sin(T * 3) * .1; s.armR.rotation.z = .35 + Math.sin(T * 3) * .1; s.mid.rotation.z = 0; s.head.rotation.set(0, 0, 0); }
function smHop(s, T, k = 1) { s.body.position.y = Math.abs(Math.sin(T * 9)) * .9 * k; s.armL.rotation.z = -1.2 - Math.sin(T * 18) * .5; s.armR.rotation.z = 1.2 + Math.sin(T * 18) * .5; s.mid.rotation.z = Math.sin(T * 9) * .12; }
function smDance(s, T) { s.body.position.y = Math.abs(Math.sin(T * 7)) * .4; s.mid.rotation.z = Math.sin(T * 7) * .35; s.head.rotation.z = -Math.sin(T * 7) * .3; s.armL.rotation.z = -1.6 + Math.sin(T * 14) * .6; s.armR.rotation.z = 1.6 + Math.sin(T * 14 + 1) * .6; s.g.rotation.y = Math.sin(T * 3.5) * .8; }
function smStop(s, T) { s.body.position.y = 0; s.armL.rotation.z = -1.4 + Math.sin(T * 20) * .08; s.armR.rotation.z = 1.4 - Math.sin(T * 20) * .08; s.mid.rotation.z = Math.sin(T * 20) * .03; }
function smPoint(s, T) { smIdle(s, T); s.armR.rotation.z = .1; s.armR.rotation.y = -.9 + Math.sin(T * 8) * .1; }

// ---------- poses ----------
function sitPose(c) { resetPose(c); c.legL.rotation.x = -HALF; c.legR.rotation.x = -HALF; }
function steerPose(c, T) { sitPose(c); c.armL.rotation.x = -1.3 + Math.sin(T * 5) * .2; c.armR.rotation.x = -1.3 - Math.sin(T * 5) * .2; c.hips.rotation.z = Math.sin(T * 2.5) * .15; }
function jumpPose(c, k = 1) { resetPose(c); c.legL.rotation.x = -1.3 * k; c.legR.rotation.x = -.5 * k; c.armL.rotation.z = -2.5 * k; c.armR.rotation.z = 2.5 * k; c.head.rotation.x = -.2; }
function flailPose(c, T) { resetPose(c); c.armL.rotation.z = -2.3 - Math.sin(T * 20) * .5; c.armR.rotation.z = 2.3 + Math.sin(T * 20) * .5; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }
function reachPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -2.6; c.armR.rotation.z = Math.sin(T * 12) * .2; }
function slidePose(c, T) { sitPose(c); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.hips.rotation.x = -.4; }
function boxPose(c, T) { idlePose(c, T, .3); c.armL.rotation.x = -1.2; c.armR.rotation.x = -1.2; c.armL.rotation.z = .25; c.armR.rotation.z = -.25; }

// ---------- props ----------
function snowTex(seed = 3, blot = true) {
  return canvasTex(256, 256, g => { g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, 256, 256); const r = rng(seed); for (let i = 0; i < (blot ? 40 : 14); i++) { g.fillStyle = r() < .5 ? 'rgba(160,190,230,.35)' : 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 28, 4 + r() * 14, r() * 3, 0, 7); g.fill(); } if (blot) for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(110,90,70,.55)'; g.fillRect(r() * 250, r() * 250, 4 + r() * 18, 3); } });
}
function snowfall(scene, n = 700, w = 80, h = 40, d = 80) {
  const r = rng(n); const pos = new Float32Array(n * 3); const base = [];
  for (let i = 0; i < n; i++) base.push([(r() - .5) * w, r() * h, (r() - .5) * d, .5 + r()]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: .32, transparent: true, opacity: .9 })); pts.frustumCulled = false; scene.add(pts);
  return (T, cx = 0, cy = 0, cz = 0) => { base.forEach(([x, y, z, sp], i) => { pos[i * 3] = cx + x + Math.sin(T * sp + i) * .6; pos[i * 3 + 1] = cy + ((y - T * 3 * sp) % h + h) % h - 2; pos[i * 3 + 2] = cz + z; }); geo.attributes.position.needsUpdate = true; };
}
function snowRoof(parent, x, z, w, h, d) { box(parent, w + 1.2, 1.1, d + 1.2, SNOW, x, h + 1.0, z, .45); }
function sbuilding(parent, x, z, w, h, d, col) { building(parent, x, z, w, h, d, col, { trim: SNOW }); snowRoof(parent, x, z, w, h, d); }
function moon(scene) { const m = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6c8, fog: false })); m.position.set(90, 150, -380); scene.add(m); const r = rng(8); const sg = new THREE.Group(); for (let i = 0; i < 90; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(.9 + r() * .8, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); const a = r() * Math.PI - HALF, e = .25 + r() * 1.1; st.position.set(Math.sin(a) * 420 * Math.cos(e), Math.sin(e) * 420, -Math.cos(a) * 420 * Math.cos(e)); sg.add(st); } scene.add(sg); }
function xtree(parent, x, z, s = 1, lights = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  box(g, .8, 1.6, .8, 0x6b4a2f, 0, .8, 0, .1);
  [[4, 4, 2.6], [3.2, 3.6, 4.6], [2.3, 3, 6.4]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), M(0x1e8a4c, { flatShading: true })); c.position.y = y; c.castShadow = true; g.add(c); });
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(.7), M(0xffd23a, { emissive: 0xffc400, emissiveIntensity: .9 })); st.position.y = 8.3; g.add(st);
  if (lights) { const r = rng(4); for (let i = 0; i < 22; i++) { const y = 1.4 + r() * 6, rad = (8.2 - y) * .5 + .3, a = r() * 7; const b = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), M(COLS[i % 8], { emissive: COLS[i % 8], emissiveIntensity: .7 })); b.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); g.add(b); } }
  return g;
}
function sled(parent) { const g = new THREE.Group(); parent.add(g); box(g, 3.6, .3, 1.7, 0xd6332f, 0, .75, 0, .1); [-.7, .7].forEach(z => { box(g, 3.8, .14, .16, 0xc8c8c8, 0, .22, z, .04); box(g, .14, .5, .16, 0xc8c8c8, -1.2, .45, z, .03); box(g, .14, .5, .16, 0xc8c8c8, 1.2, .45, z, .03); const cu = box(g, .7, .14, .16, 0xc8c8c8, 2.05, .45, z, .04); cu.rotation.z = .9; }); box(g, .2, .7, 1.7, 0xb5452f, -1.75, 1.1, 0, .05); return g; }
function stall(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, 8, 3, 3, 0x8a5a35, 0, 1.5, 0, .1); for (let i = 0; i < 6; i++) box(g, 1.4, .3, 4, i % 2 ? 0xffffff : 0xe8503f, -3.5 + i * 1.4, 6.6, 0, .05); [-3.8, 3.8].forEach(a => box(g, .3, 6.5, .3, 0x6b4a2f, a, 3.25, 1.6, .05)); box(g, 8.6, .9, 4.4, SNOW, 0, 7.1, 0, .35); const sg = sign('CARROTS', 5, 1.2, '#ff7f1a', '#ffffff'); sg.position.set(0, 5.6, 1.75); g.add(sg); const cs = []; const r = rng(6); for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.16, .9, 6), M(0xff7f1a)); c.rotation.z = HALF + (r() - .5) * .6; c.rotation.y = (r() - .5) * .6; c.position.set(-3.2 + r() * 6.4, 3.2 + r() * .4, -1 + r() * 2); g.add(c); cs.push(c); } return { g, cs }; }
function fence(parent, x, z, n = 9) { const ps = []; for (let i = 0; i < n; i++) { const p = new THREE.Group(); p.position.set(x + (i - (n - 1) / 2) * 1.6, 0, z); parent.add(p); box(p, .4, 3, .4, 0x8a5a35, 0, 1.5, 0, .05); box(p, 1.65, .35, .2, 0xa0693d, 0, 2.2, .2, .03); box(p, 1.65, .35, .2, 0xa0693d, 0, 1.0, .2, .03); box(p, .5, .3, .5, SNOW, 0, 3.1, 0, .12); ps.push(p); } return ps; }
function plow(parent) { const g = vehicle(parent, 0xf28c28, 9); const bl = box(g, 1, 2.6, 5, 0x9aa0a8, 5.6, 1.4, 0, .1); bl.rotation.y = .25; const bc = box(g, 1, .5, .5, 0xffd23a, -1, 5.0, 0, .1); const lt = new THREE.Mesh(new THREE.BoxGeometry(.8, .4, .8), M(0xff9b2a, { emissive: 0xff7a00, emissiveIntensity: 1 })); lt.position.set(-.4, 5.1, 0); g.add(lt); return g; }
function iceRamp(parent) { const g = new THREE.Group(); parent.add(g); const r = box(g, 10, .8, 4.5, M(0x9fe0ff, { roughness: .15, transparent: true, opacity: .85, emissive: 0x2a7aa8, emissiveIntensity: .25 }), 0, 0, 0, .2); r.rotation.z = .42; r.position.y = 2; box(g, 1, 4.2, 4.5, M(0x9fe0ff, { roughness: .15, transparent: true, opacity: .85 }), 4.3, 2.1, 0, .2); return g; }
function clockFace() { return canvasTex(256, 256, g => { g.fillStyle = '#fff8dc'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#3a2a1a'; g.stroke(); g.fillStyle = '#3a2a1a'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(String(i), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); } }); }
function wallClock(parent, x, y, z, r = 3) {
  const fc = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshStandardMaterial({ map: clockFace(), emissive: 0xfff2b0, emissiveIntensity: .55 })); fc.position.set(x, y, z); parent.add(fc);
  const hh = new THREE.Group(); hh.position.set(x, y, z + .1); parent.add(hh); box(hh, r * .1, r * .55, .12, 0x1a1a1a, 0, r * .25, 0, .04);
  const mh = new THREE.Group(); mh.position.set(x, y, z + .2); parent.add(mh); box(mh, r * .07, r * .85, .12, 0x1a1a1a, 0, r * .4, 0, .04);
  return { set(min) { mh.rotation.z = -min / 60 * Math.PI * 2; hh.rotation.z = -(11 + min / 60) / 12 * Math.PI * 2; } };
}
function clockTower(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, 9, 30, 9, 0xb86b4b, 0, 15, 0, .1); for (let i = 0; i < 5; i++) box(g, 9.3, .5, 9.3, 0x8a4b30, 0, 3 + i * 6, 0, .05); box(g, 4, 6, .3, 0x6b3a1f, 0, 3, 4.55, .05); const roof = new THREE.Mesh(new THREE.ConeGeometry(7.4, 9, 4), M(0x2f6b8a)); roof.rotation.y = Math.PI / 4; roof.position.y = 34.5; g.add(roof); const cap = new THREE.Mesh(new THREE.ConeGeometry(5.2, 4.5, 4), M(SNOW)); cap.rotation.y = Math.PI / 4; cap.position.y = 33.5; g.add(cap); box(g, 10, 1, 10, SNOW, 0, 30.4, 0, .4); const ck = wallClock(g, 0, 24.5, 4.62, 3.3); ck.set(0); return { g, ck }; }
function mountain(scene, x, z, s = 1) { const m = new THREE.Mesh(new THREE.ConeGeometry(60 * s, 70 * s, 7), M(0xdfe9f7, { flatShading: true })); m.position.set(x, 35 * s - 2, z); m.receiveShadow = true; scene.add(m); return m; }
// giant snowball: g at ground; ball rolls (set roll(z)); face on +z side
function bigBall(parent, o = {}) {
  const g = new THREE.Group(); parent.add(g); const R = o.R ?? BR;
  const t = snowTex(11); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 36, 26), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); ball.position.y = R; ball.castShadow = ball.receiveShadow = true; g.add(ball);
  const face = new THREE.Group(); face.position.set(0, R * 1.08, R * .93); face.rotation.x = -.2; g.add(face); face.visible = o.face ?? false;
  const coal = M(0x1b1b1b); const ew = M(0xffffff, { roughness: .3 });
  const eyes = [-3, 3].map(x => { const e = new THREE.Group(); e.position.set(x, 1.6, 0); face.add(e); const w = new THREE.Mesh(new THREE.SphereGeometry(1.7, 18, 12), ew); w.scale.z = .5; e.add(w); const p = new THREE.Mesh(new THREE.SphereGeometry(.85, 14, 10), coal); p.position.set(0, -.1, .75); p.scale.z = .5; e.add(p); const lid = new THREE.Mesh(new THREE.SphereGeometry(1.8, 18, 12), M(SNOW)); lid.scale.z = .72; lid.position.z = .05; e.add(lid); e.userData.lid = lid; return e; });
  const brows = [-3, 3].map(x => { const b = box(face, 2.8, .5, .5, M(0xd9e4f2), x, 3.8, .2, .2); b.rotation.z = x < 0 ? .15 : -.15; return b; });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(.9, 4, 10), M(0xff7f1a)); nose.rotation.x = HALF; nose.position.set(0, -.6, 2); face.add(nose);
  const must = new THREE.Group(); must.position.set(0, -2.2, .5); face.add(must); [-1, 1].forEach(sd => { const m = box(must, 3.4, .9, .8, M(0xd9e4f2), sd * 1.7, 0, 0, .4); m.rotation.z = sd * -.25; });
  const mouth = [-2, -1, 0, 1, 2].map(x => { const k = new THREE.Mesh(new THREE.SphereGeometry(.4, 8, 6), coal); k.position.set(x * 1.1, -3.9 + Math.abs(x) * .45, -.1); face.add(k); return k; });
  // little stick arms (hidden until reveal)
  const arms = [-1, 1].map(sd => { const a = new THREE.Group(); a.position.set(sd * R * .97, R, 0); g.add(a); const st = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, 8, 6), M(0x6b4a2f)); st.position.x = sd * 3.6; st.rotation.z = HALF; a.add(st); const f = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, 2.4, 5), M(0x6b4a2f)); f.position.set(sd * 6.6, 1.1, 0); f.rotation.z = sd * .7; a.add(f); a.visible = false; return a; });
  g.traverse(x => { if (x.isMesh) x.castShadow = true; });
  return { g, ball, face, eyes, arms, R, roll(d, ax = 'x') { ball.rotation[ax] = d / R; }, setEyes(k) { k = clamp(k); eyes.forEach(e => { const l = e.userData.lid; l.scale.y = Math.max(.02, 1 - k); l.position.y = k * 1.75; l.visible = k < .98; }); }, features(v) { nose.visible = v; must.visible = v; mouth.forEach(m => m.visible = v); brows.forEach(b => b.visible = v); } };
}

// ---------- sets ----------
function snowTown(o = {}) {
  const sky = o.sky ?? 0x2c3f7a;
  const sh = makeShell({ sky, fog: o.fog ?? [110, 380], shadowSize: o.ss ?? 50, sun: o.sun ?? 2.2, hemi: o.hemi ?? 1.45 }); const { scene } = sh;
  sh.hemi.color.setHex(0xdfe9ff); sh.hemi.groundColor.setHex(0x8fa4c8); sh.sun.color.setHex(0xf2f6ff);
  sh.camera.far = 900; sh.camera.updateProjectionMatrix();
  const gt = snowTex(5, false); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(60, 60);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: gt, roughness: .95 })); gr.rotation.x = -HALF; gr.receiveShadow = true; scene.add(gr);
  if (o.road !== false) patch(scene, 0, o.roadZ ?? 0, 1200, o.roadW ?? 12, 0xc9d4e6, .03);
  moon(scene); const r = rng(o.seed ?? 2);
  if (o.far !== false) for (let i = -9; i <= 9; i++) { const x = i * 19; if (o.gap !== undefined && Math.abs(x - o.gap) < (o.gapW ?? 22)) continue; sbuilding(scene, x, o.farZ ?? -34, 15, 10 + r() * 16, 14, COLS[(i + 18) % 8]); }
  if (o.near) for (let i = -9; i <= 9; i++) sbuilding(scene, i * 19 + 8, o.nearZ ?? 40, 15, 9 + r() * 12, 14, COLS[(i + 21) % 8]);
  if (o.lamps !== false) for (let i = -6; i <= 6; i++) lamp(scene, i * 16 + 5, (o.farZ ?? -34) + 14);
  const fall = snowfall(scene, o.flakes ?? 700);
  return { sh, scene, tick(T, cx = 0, cy = 0, cz = 0) { fall(T, cx, cy, cz); } };
}
function hanaYard(o = {}) {
  const s = snowTown({ seed: 12, far: false, lamps: false, road: false, ss: 25, ...o }); const { scene } = s;
  sbuilding(scene, -2, -14, 16, 10, 10, 0xe2725b); box(scene, 3.2, 5, .3, 0x6b3a1f, -2, 2.5, -8.9, .05);
  fence(scene, 6, -6, 5); xtree(scene, -12, -6, .8, true); tree(scene, 12, -12, 0xdfe9f7, 1.1);
  const l = new THREE.PointLight(0xffd9a0, 60, 30); l.position.set(-2, 6, -6); scene.add(l);
  return s;
}

// ======================= SHOTS =======================
export const TOTAL = 68.7;

// 1 HOOK – flash-forward: tiny Button stands in the street, arms out, a house-sized snowball rushing at him
S(0, 1.93, () => {
  const { sh, scene, tick } = snowTown({ seed: 1, ss: 40 }); const b = snowman(.55, { scarf: 0x3dd16b }); b.g.rotation.y = Math.PI * .85; scene.add(b.g); b.setEyes(1);
  const bb = bigBall(scene);
  return { ...sh, update(T) {
    tick(T, 0, 0, 0); smStop(b, T); const z = -26 + T * 9; bb.g.position.set(0, 0, z); bb.roll(z);
    const u = easeOut(seg(T, 0, 1.93)); look(sh.camera, lerp(.9, .5, u), lerp(1.2, 1.5, u), lerp(5.6, 4.8, u), -.3, lerp(5.5, 7, u), -20, shake(T, 0, .4, .7) + .06, T); sh.focus(0, 0, -10);
    return { popups: P(T, .05, 'TINY SNOWMAN?!', '#ffffff', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .5 };
  } };
});
// 2 …about to stop a snowball as big as a house – low tracking in front of the giant ball, house beside it for scale
S(1.93, 3.20, () => {
  const { sh, scene, tick } = snowTown({ seed: 2, ss: 60 }); sbuilding(scene, 22, -8, 12, 12, 10, 0x4f7fd9); const bb = bigBall(scene);
  return { ...sh, update(T) {
    tick(T); const z = -30 + (T - 1.93) * 16; bb.g.position.set(0, 0, z); bb.roll(z);
    const u = ease(seg(T, 1.93, 3.2)); look(sh.camera, lerp(30, 24, u), lerp(3, 5, u), z + 34, 4, 11, z, shake(T, 1.93, .4, 1.3) + .15, T); sh.focus(0, 0, z);
    return { popups: P(T, 1.95, 'GIANT SNOWBALL!', '#4fc3ff', .13, true, 1.0).concat(P(T, 2.95, 'HOUSE-SIZED!', '#ffd23a', .13, true)), punch: T > 2.9 ? 2.95 : 1.95, speed: .4 };
  } };
});
// 3 …and wait till you see who is inside it! – close on the rolling snow surface, something dark shifts inside
S(3.20, 5.46, () => {
  const { sh, scene, tick } = snowTown({ seed: 3, ss: 30, fog: [60, 220] }); const bb = bigBall(scene, { face: true }); bb.features(false); bb.setEyes(0); bb.g.position.set(0, 0, 0);
  return { ...sh, update(T) {
    tick(T, 0, 0, 10); const k = seg(T, 4.6, 5.0) - seg(T, 5.15, 5.4); bb.setEyes(k * .35); bb.ball.rotation.x = Math.sin(T * 2) * .02;
    const u = ease(seg(T, 3.2, 5.46)); look(sh.camera, lerp(-7, 5, u), lerp(14, 13, u), lerp(30, 24, u), 0, 13, 9, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.67, 'WAIT...', '#ffffff', .13, true, 1.05).concat(P(T, 4.73, 'WHO IS INSIDE?!', '#ffd23a', .13, true)), punch: T > 4.7 ? 4.73 : 3.67, vignette: .5 };
  } };
});
// 4 In a town where… – aerial over the snowy night town, moon and lights
S(5.46, 6.93, () => {
  const { sh, scene, tick } = snowTown({ seed: 4, ss: 90, near: true }); clockTower(scene, 0, -6); xtree(scene, 30, 10, 1.4);
  return { ...sh, update(T) {
    tick(T, 0, 20, 0); const u = ease(seg(T, 5.46, 6.93)); look(sh.camera, lerp(-60, -36, u), lerp(70, 50, u), lerp(90, 70, u), 0, 10, -6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.48, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 5.48 };
  } };
});
// 5 …every snowman comes alive at midnight! – clock hits 12, a row of snowmen pop open their eyes and hop
S(6.93, 8.47, () => {
  const { sh, scene, tick } = snowTown({ seed: 5, ss: 40, far: false }); const ct = clockTower(scene, 0, -34); sbuilding(scene, -22, -30, 14, 16, 12, 0x3fae6a); sbuilding(scene, 22, -30, 14, 14, 12, 0x9b6bd6);
  const sms = [0, 1, 2, 3, 4].map(i => { const s = snowman(1, { scarf: COLS[i], hat: ['bucket', 'top', 'cap', false, 'bucket'][i] }); s.g.position.set(-10 + i * 5, 0, 2 - (i % 2) * 3); scene.add(s.g); return s; });
  return { ...sh, update(T) {
    tick(T, 0, 0, 0); ct.ck.set(lerp(58.8, 60, seg(T, 7.0, 7.7)));
    sms.forEach((s, i) => { const k = seg(T, 7.7 + i * .06, 7.85 + i * .06); s.setEyes(k); if (k < 1) { smIdle(s, 0); s.armL.rotation.z = -.2; s.armR.rotation.z = .2; } else smHop(s, T + i * .3, .7); });
    const u = ease(seg(T, 6.93, 8.47)); look(sh.camera, lerp(3, -2, u), lerp(16, 6, u), lerp(30, 22, u), 0, lerp(16, 3.5, u), -8, shake(T, 7.7, .25, .4), T); sh.focus(0, 0, -6);
    return { popups: P(T, 6.95, 'SNOWMEN...', '#ffffff', .13, true, .75).concat(P(T, 7.7, 'AT MIDNIGHT!', '#ffd23a', .13, true)), punch: T > 7.65 ? 7.7 : 6.95 };
  } };
});
// 6 The mailman's snowman steals his hat – snowman snatches the cap and runs off, mailman chases
S(8.47, 10.57, () => {
  const { sh, scene, tick } = snowTown({ seed: 6, ss: 30 }); const m = mailman('shock'); scene.add(m.g);
  const s = snowman(1, { scarf: 0x2f7bd8 }); scene.add(s.g); s.setEyes(1);
  const cap = new THREE.Group(); scene.add(cap); box(cap, 1.45, .5, 1.45, 0x1b2a6b, 0, 0, 0, .12); box(cap, 1.3, .12, .6, 0x1b2a6b, 0, -.2, .85, .05); box(cap, .35, .3, .08, 0xffd23a, 0, .05, .72, .03);
  return { ...sh, update(T) {
    tick(T); const grab = 9.47; const u = seg(T, grab, 10.57);
    s.g.position.set(-1.6 + u * 9, 0, 0); s.g.rotation.y = u > 0 ? HALF : HALF * .6; if (u > 0) smHop(s, T); else { smIdle(s, T); s.armR.rotation.z = lerp(.35, 2.2, seg(T, 9.0, 9.47)); }
    m.g.position.set(-5.5 + Math.max(0, T - 9.9) * 9, 0, .5); m.g.rotation.y = T > 9.9 ? HALF : HALF * .7; if (T > 9.9) runPose(m, T * 12); else { idlePose(m, T); m.armL.rotation.z = -1.4; m.armR.rotation.z = 1.4; }
    m.g.updateMatrixWorld(true); s.g.updateMatrixWorld(true);
    if (T < grab) { const p = m.head.localToWorld(V(0, 1.5, 0)); cap.position.copy(p); cap.rotation.set(0, m.g.rotation.y, 0); }
    else { const p = s.head.localToWorld(V(0, .65, 0)); cap.position.lerp(p, .5); cap.rotation.set(0, s.g.rotation.y, 0); cap.scale.setScalar(.65); }
    const cu = ease(seg(T, 8.47, 10.57)); look(sh.camera, lerp(-2, 6, cu), lerp(5, 4.5, cu), lerp(15, 14, cu), lerp(-3, 3, cu), 3.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 8.5, 'THE MAILMAN...', '#ffffff', .13, true, .97).concat(P(T, 9.47, 'HAT STOLEN!', '#4fc3ff', .13, true)), punch: T > 9.4 ? 9.47 : 8.5 };
  } };
});
// 7 Grandma's snowman dances on the roof – rooftop dance, grandma claps from the window
S(10.57, 12.37, () => {
  const { sh, scene, tick } = snowTown({ seed: 7, ss: 30, far: false, lamps: false }); sbuilding(scene, 0, -4, 14, 10, 10, 0xff8fab);
  const s = snowman(1.1, { scarf: 0x9b6bd6, hat: 'bucket' }); s.g.position.set(1, 11.5, -2); scene.add(s.g); s.setEyes(1);
  const g = grandma('love'); g.g.position.set(-4, 4.5, 1.6); scene.add(g.g); box(scene, 4.4, 4, .4, 0x6b3a1f, -4, 7, 1.0, .05); sbuilding(scene, -30, -40, 15, 20, 14, 0x4f7fd9); sbuilding(scene, 28, -40, 15, 16, 14, 0x3fae6a);
  return { ...sh, update(T) {
    tick(T, 0, 5, 0); smDance(s, T); idlePose(g, T); const c = Math.sin(T * 12); g.armL.rotation.x = -1.3; g.armR.rotation.x = -1.3; g.armL.rotation.y = .5 + c * .3; g.armR.rotation.y = -.5 - c * .3;
    const u = ease(seg(T, 10.57, 12.37)); look(sh.camera, lerp(8, -5, u), lerp(10, 13, u), lerp(17, 15, u), -1.5, lerp(10, 12, u), -1, 0, T); sh.focus(0, 6, 0);
    return { popups: P(T, 10.6, "GRANDMA'S SNOWMAN...", '#ffffff', .13, true, .7).concat(P(T, 11.3, 'DANCES ON THE ROOF!', '#ff8fab', .13, true)), punch: T > 11.25 ? 11.3 : 10.6 };
  } };
});
// 8 The mayor's snowman… – snowman with a top hat marches up to the carrot stall, mayor shocked
S(12.37, 13.93, () => {
  const { sh, scene, tick } = snowTown({ seed: 8, ss: 30 }); const st = stall(scene, 0, -6); const s = snowman(1, { hat: 'top', scarf: 0xffd23a }); scene.add(s.g); s.setEyes(1);
  const m = mayor('shock'); m.g.position.set(3.2, 0, 0); m.g.rotation.y = -.9; scene.add(m.g);
  return { ...sh, update(T) {
    tick(T); const u = seg(T, 12.37, 13.5); s.g.position.set(lerp(-8, -1.5, u), 0, -3); s.g.rotation.y = u < 1 ? HALF : Math.PI; if (u < 1) smHop(s, T, .5); else smIdle(s, T);
    idlePose(m, T); m.armL.rotation.z = -2.2; m.armR.rotation.z = 2.2;
    const cu = ease(seg(T, 12.37, 13.93)); look(sh.camera, lerp(-10, -4, cu), lerp(5, 6, cu), lerp(14, 12, cu), 0, 3.5, -3, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 12.53, "THE MAYOR'S SNOWMAN...", '#ffffff', .13, true), punch: 12.53 };
  } };
});
// 9 …eats every carrot in the market! – carrots fly into the snowman's mouth, nose grows
S(13.93, 15.20, () => {
  const { sh, scene, tick } = snowTown({ seed: 9, ss: 25 }); const st = stall(scene, 0, -6); const s = snowman(1, { hat: 'top', scarf: 0xffd23a }); s.g.position.set(-1.5, 0, -3); s.g.rotation.y = Math.PI; scene.add(s.g); s.setEyes(1);
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const c = new THREE.Mesh(new THREE.ConeGeometry(.16, .9, 6), M(0xff7f1a)); scene.add(c); return c; });
  return { ...sh, update(T) {
    tick(T); smIdle(s, T); s.head.rotation.x = Math.sin(T * 16) * .12; s.g.updateMatrixWorld(true); const mp = s.head.localToWorld(V(0, -.2, .5));
    fl.forEach((c, i) => { const a = ((T - 13.93) * 3 + i / 6) % 1; c.position.copy(arc(V(-2 + i * .8, 3.4, -6), mp, 2, a)); c.rotation.set(T * 9 + i, T * 7, 0); });
    st.cs.forEach((c, i) => c.visible = i / st.cs.length > seg(T, 13.95, 15.0));
    s.nose.scale.set(1, 1 + seg(T, 13.95, 15.1) * 1.6, 1);
    const cu = ease(seg(T, 13.93, 15.2)); look(sh.camera, lerp(4, 2.5, cu), lerp(5.5, 5, cu), lerp(4, 2.5, cu), -1.5, 3.8, -4, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 13.95, 'EATS EVERY CARROT!', '#ff7f1a', .13, true), punch: 13.95 };
  } };
});
// 10 Little Hana built the smallest snowman in town – Hana pats the last snowball on a tiny snowman
S(15.20, 16.50, () => {
  const s = hanaYard(); const { sh, scene, tick } = s; const h = hana('happy'); h.g.position.set(-1.6, 0, 0); h.g.rotation.y = .7; scene.add(h.g);
  const b = snowman(.5, { scarf: 0x3dd16b }); b.g.position.set(1, 0, .5); scene.add(b.g); b.setEyes(.15);
  return { ...sh, update(T) {
    tick(T); smIdle(b, 0); idlePose(h, T, .5); h.armR.rotation.x = -1.2 + Math.sin(T * 10) * .25; h.armL.rotation.x = -1.0;
    const cu = ease(seg(T, 15.2, 16.5)); look(sh.camera, lerp(-6, -3, cu), lerp(4, 3.4, cu), lerp(12, 10, cu), 0, 2.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 15.22, 'LITTLE HANA...', '#ff8fab', .13, true), punch: 15.22 };
  } };
});
// 11 …the smallest snowman – low close-up, Button barely knee-high next to Hana's boots
S(16.50, 17.49, () => {
  const s = hanaYard(); const { sh, scene, tick } = s; const h = hana('grin'); h.g.position.set(-1.6, 0, 0); h.g.rotation.y = .7; scene.add(h.g);
  const b = snowman(.5, { scarf: 0x3dd16b }); b.g.position.set(1, 0, .5); scene.add(b.g); b.setEyes(.15);
  return { ...sh, update(T) {
    tick(T); smIdle(b, 0); idlePose(h, T, .5);
    const cu = ease(seg(T, 16.5, 17.49)); look(sh.camera, lerp(2.5, 1.6, cu), 1.4, lerp(6.5, 5.2, cu), .6, 1.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 16.52, 'SMALLEST SNOWMAN!', '#ffffff', .13, true), punch: 16.52 };
  } };
});
// 12 She named him Button. – Hana pushes a coal button onto him; name popup
S(17.49, 19.27, () => {
  const s = hanaYard(); const { sh, scene, tick } = s; const h = hana('love'); h.g.position.set(-1.3, 0, 1.6); h.g.rotation.y = 1.2; scene.add(h.g);
  const b = snowman(.5, { scarf: 0x3dd16b }); b.g.position.set(1, 0, .5); scene.add(b.g); b.setEyes(.15);
  return { ...sh, update(T) {
    tick(T); smIdle(b, 0); idlePose(h, T, .4); h.armR.rotation.x = -lerp(.3, 1.5, ease(seg(T, 17.6, 18.1)));
    const cu = ease(seg(T, 17.49, 19.27)); look(sh.camera, lerp(4.5, 3, cu), lerp(2.4, 2.1, cu), lerp(7, 6, cu), 1, 1.5, .5, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 18.13, 'BUTTON!', '#3dd16b', .13, true), punch: 18.13, flash: 0 };
  } };
});
// 13 At midnight, Button opens his eyes and hugs her boot – eyes pop open, he waddles over and hugs the boot
S(19.27, 21.23, () => {
  const s = hanaYard(); const { sh, scene, tick } = s; const h = hana('shock'); h.g.position.set(-1.6, 0, 0); h.g.rotation.y = .5; scene.add(h.g);
  const b = snowman(.5, { scarf: 0x3dd16b }); scene.add(b.g);
  return { ...sh, update(T) {
    tick(T); const e = seg(T, 19.8, 19.95); b.setEyes(lerp(.15, 1, e)); const w = seg(T, 20.2, 20.75);
    b.g.position.set(lerp(1.2, -.9, w), 0, lerp(.6, .6, w)); b.g.rotation.y = w > 0 && w < 1 ? -HALF : -.6;
    if (T < 19.8) smIdle(b, 0); else if (w < 1) smHop(b, T, .4); else { smIdle(b, T); b.armL.rotation.z = -1.1; b.armR.rotation.z = 1.1; b.armL.rotation.y = .9; b.armR.rotation.y = -.9; }
    if (w >= 1) h.setFace('love'); idlePose(h, T, .3); if (w >= 1) { h.armL.rotation.z = -.6; h.armR.rotation.z = .6; }
    const cu = ease(seg(T, 19.27, 21.23)); look(sh.camera, lerp(1.8, 3.5, cu), lerp(1.5, 2.6, cu), lerp(4.2, 7.5, cu), lerp(1.1, -.3, cu), lerp(1.7, 1.8, cu), .4, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 19.87, 'EYES OPEN!', '#ffd23a', .13, true, .5).concat(P(T, 20.4, 'HUG!', '#ff8fab', .13, true)), punch: T > 20.35 ? 20.4 : 19.87 };
  } };
});
// 14 But then… the ground shakes! – street shakes, snow slides off the roofs, people stumble
S(21.23, 23.03, () => {
  const { sh, scene, tick } = snowTown({ seed: 14, ss: 40, far: false, lamps: false }); [-16, 0, 16].forEach((x, i) => sbuilding(scene, x, -12, 13, 11 + i * 2, 10, COLS[i + 2]));
  const h = hana('shock'); h.g.position.set(-1.5, 0, 6); scene.add(h.g); const b = snowman(.5, { scarf: 0x3dd16b }); b.g.position.set(1, 0, 6.5); b.setEyes(1); scene.add(b.g);
  const chunks = [...Array(10)].map((_, i) => { const c = box(scene, 2.2, .9, 2, SNOW, -20 + i * 4.4, 13, -6.5, .4); c.userData.d = i * .07; return c; });
  return { ...sh, update(T) {
    tick(T); const k = seg(T, 22.2, 22.4); flailPose(h, T); h.g.position.x = -1.5 + Math.sin(T * 40) * .1 * k; smStop(b, T); b.g.position.x = 1 + Math.sin(T * 47) * .12 * k;
    chunks.forEach(c => { const u = clamp((T - 22.25 - c.userData.d) / .6); c.position.y = 13 + (u > 0 ? -u * u * 13 : 0); c.position.z = -6.5 + u * 2; c.rotation.x = u * 2; if (c.position.y < .5) c.position.y = .5; });
    const cu = ease(seg(T, 21.23, 23.03)); look(sh.camera, lerp(4, 0, cu), lerp(4, 6, cu), lerp(20, 18, cu), 0, 4, 2, k * .45 * (1 - seg(T, 22.8, 23.03) * .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 21.25, 'BUT THEN...', '#ffffff', .13, true, .95).concat(P(T, 22.2, 'THE GROUND SHAKES!', '#ff3a3a', .13, true)), punch: T > 22.15 ? 22.2 : 21.25, vignette: T < 22.2 ? .35 : 0 };
  } };
});
// 15 A giant snowball is rolling down the mountain – wide: mountain, ball tumbling, snow spray
S(23.03, 24.60, () => {
  const { sh, scene, tick } = snowTown({ seed: 15, ss: 80, far: false, road: false, lamps: false, fog: [200, 700] }); const mt = mountain(scene, 0, -140, 1.4); const bb = bigBall(scene);
  return { ...sh, update(T) {
    tick(T, 0, 10, -40); const u = seg(T, 22.6, 25.2); const z = lerp(-110, -40, u); const y = Math.max(0, (-60 - z) * -0) ; const slope = clamp((-z - 50) / 60); bb.g.position.set(0, slope * 50, z); bb.roll(z * 1.5);
    const cu = ease(seg(T, 23.03, 24.6)); look(sh.camera, lerp(-60, -45, cu), lerp(20, 14, cu), lerp(40, 50, cu), 0, lerp(40, 22, cu), lerp(-90, -60, cu), shake(T, 23.03, .4, 1.5) + .2, T); sh.focus(0, 0, -60);
    return { popups: P(T, 23.2, 'GIANT SNOWBALL!', '#4fc3ff', .13, true), punch: 23.2, speed: .3 };
  } };
});
// 16 …straight toward the town! – ball barreling down the street toward camera, houses shaking
S(24.60, 26.27, () => {
  const { sh, scene, tick } = snowTown({ seed: 16, ss: 60, far: false, road: true, roadW: 30 }); for (let i = 0; i < 6; i++) { sbuilding(scene, -24, -i * 22, 12, 10 + (i % 3) * 3, 14, COLS[i]); sbuilding(scene, 24, -i * 22 - 10, 12, 9 + (i % 2) * 4, 14, COLS[i + 2]); }
  const bb = bigBall(scene);
  return { ...sh, update(T) {
    tick(T, 0, 0, -20); const z = -80 + (T - 24.6) * 40; bb.g.position.set(0, 0, z); bb.roll(z);
    const cu = ease(seg(T, 24.6, 26.27)); look(sh.camera, 3, lerp(3, 4, cu), 30, 0, 9, -40, .25, T); sh.focus(0, 0, z);
    return { popups: P(T, 25.1, 'TOWARD THE TOWN!', '#ff3a3a', .13, true), punch: 25.1, speed: .5 };
  } };
});
// 17 CTA 1 – Comment "BUTTON" if you would help him! – Button points at the viewer, ball growing in the background
S(26.27, 28.07, () => {
  const { sh, scene, tick } = snowTown({ seed: 17, ss: 40 }); const b = snowman(.5, { scarf: 0x3dd16b }); b.setEyes(1); scene.add(b.g); const bb = bigBall(scene);
  return { ...sh, update(T) {
    tick(T); smIdle(b, T); b.armR.rotation.z = 1.4 + Math.sin(T * 10) * .2; b.armR.rotation.y = -1.2; b.mid.rotation.z = Math.sin(T * 5) * .08;
    const z = -150 + (T - 26.27) * 12; bb.g.position.set(-8, 0, z); bb.roll(z);
    const cu = ease(seg(T, 26.27, 28.07)); look(sh.camera, lerp(.8, .4, cu), 1.8, lerp(5.6, 4.8, cu), 0, 1.9, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 26.27, text: 'COMMENT "BUTTON"', sub: 'would you help him?' }, popups: P(T, 26.67, 'BUTTON!', '#3dd16b', .13, true), punch: 26.27 };
  } };
});
// 18 Button jumps onto Hana's sled – arc jump into the sled, Hana already sitting
S(28.07, 29.60, () => {
  const s = hanaYard(); const { sh, scene, tick } = s; const sl = sled(scene); sl.position.set(0, 0, 2); const h = hana('determined'); h.g.position.set(-.9, -.43, 2); h.g.rotation.y = HALF; scene.add(h.g);
  const b = snowman(.5, { scarf: 0x3dd16b }); b.setEyes(1); scene.add(b.g);
  return { ...sh, update(T) {
    tick(T); steerPose(h, T); const u = seg(T, 28.3, 28.95); b.g.position.copy(arc(V(3.5, 0, -1), V(.9, .9, 2), 3, ease(u))); b.g.rotation.y = HALF + u * Math.PI * 2; if (u < 1) smHop(b, T, .3); else { smIdle(b, T); b.armL.rotation.z = -2; b.armR.rotation.z = 2; b.g.rotation.y = HALF; }
    const cu = ease(seg(T, 28.07, 29.6)); look(sh.camera, lerp(5, 2, cu), lerp(4, 3, cu), lerp(10, 9, cu), 1, 1.8, 1.5, shake(T, 28.95, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 28.4, 'JUMP!', '#ffffff', .13, true, .7).concat(P(T, 29.1, 'SLED!', '#ff3a3a', .13, true)), punch: T > 29.05 ? 29.1 : 28.4 };
  } };
});
// sled rider helper
function riders(scene) { const sl = sled(scene); const h = hana('determined'); h.g.position.set(-.9, -.43, 0); h.g.rotation.y = HALF; sl.add(h.g); const b = snowman(.5, { scarf: 0x3dd16b }); b.setEyes(1); b.g.position.set(.9, .9, 0); b.g.rotation.y = HALF; sl.add(b.g); return { sl, h, b }; }
// 19 They race down the hill, past the bakery – side tracking at speed, bakery sign flashes by
S(29.60, 31.40, () => {
  const { sh, scene, tick } = snowTown({ seed: 19, ss: 40, far: false, road: false }); for (let i = 0; i < 12; i++) { const x = i * 18 - 10; if (i === 3) continue; sbuilding(scene, x, -14, 14, 10 + (i % 3) * 3, 10, COLS[i % 8]); }
  sbuilding(scene, 44, -14, 16, 11, 10, 0xf0b23a); const bs = sign('BAKERY', 10, 2.6, '#ffffff', '#b5452f', { border: '#b5452f' }); bs.position.set(44, 8.6, -8.8); scene.add(bs); const cake = box(scene, 3, 2, 1, 0xff8fab, 44, 3, -8.8, .4);
  const { sl, h, b } = riders(scene);
  return { ...sh, update(T) {
    tick(T, sl.position.x, 0, 0); const x = (T - 29.6) * 30; sl.position.set(x, 0, 0); sl.rotation.z = -.05 + Math.sin(T * 6) * .03; steerPose(h, T); smHop(b, T, .1); b.armL.rotation.z = -2; b.armR.rotation.z = 2;
    look(sh.camera, x - 3, 4, 13, x + .8, 2.2, 0, .06, T); sh.focus(x, 0, 0);
    return { popups: P(T, 29.9, 'RACE!', '#ffffff', .13, true, .95).concat(P(T, 30.93, 'BAKERY!', '#ffd23a', .13, true)), punch: T > 30.9 ? 30.93 : 29.9, speed: .7 };
  } };
});
// 20 …under the frozen bridge! – sled shoots under an icy bridge with icicles, camera low in front
S(31.40, 32.73, () => {
  const { sh, scene, tick } = snowTown({ seed: 20, ss: 40, far: true, road: false }); const ice = M(0x9fe0ff, { roughness: .15, emissive: 0x2a7aa8, emissiveIntensity: .25 });
  box(scene, 3, 9, 6, 0xa6b4c8, 0, 4.5, -9, .1); box(scene, 3, 9, 6, 0xa6b4c8, 0, 4.5, 9, .1); box(scene, 4, 1.4, 26, 0xa6b4c8, 0, 9.4, 0, .1); box(scene, 4.4, .8, 26.4, SNOW, 0, 10.4, 0, .35);
  const r = rng(3); for (let i = 0; i < 18; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.3, 1.5 + r() * 2.2, 6), ice); c.rotation.x = Math.PI; c.position.set(-1.6 + (i % 2) * 3.2, 8.2 - r(), -6 + i * .7); scene.add(c); }
  const { sl, h, b } = riders(scene);
  return { ...sh, update(T) {
    tick(T); const x = -22 + (T - 31.4) * 26; sl.position.set(x, 0, 0); steerPose(h, T); h.hips.rotation.x = .3; smIdle(b, T); b.armL.rotation.z = -2; b.armR.rotation.z = 2; b.mid.rotation.z = Math.sin(T * 20) * .1;
    look(sh.camera, 16, lerp(2.6, 3.4, seg(T, 31.4, 32.73)), 1.5, x, lerp(4.5, 3.5, seg(T, 31.4, 32.73)), 0, .05, T); sh.focus(0, 0, 0);
    return { popups: P(T, 31.77, 'FROZEN BRIDGE!', '#9fe0ff', .13, true), punch: 31.77, speed: .6 };
  } };
});
// 21 The snowball smashes a fence – fence planks explode out
S(32.73, 34.13, () => {
  const { sh, scene, tick } = snowTown({ seed: 21, ss: 50, far: true }); const ps = fence(scene, 0, 0, 13); const bb = bigBall(scene); const r = rng(9); ps.forEach(p => p.userData.v = V((r() - .5) * 20, 8 + r() * 10, 10 + r() * 14));
  return { ...sh, update(T) {
    tick(T); const z = -40 + (T - 32.73) * 34; bb.g.position.set(0, 0, z); bb.roll(z);
    ps.forEach(p => { const u = T - 33.3; if (u > 0) { const v = p.userData.v; p.position.set(p.position.x, Math.max(0, v.y * u - 15 * u * u), v.z * u); p.rotation.set(u * 6, u * 4, u * 5); } });
    const cu = ease(seg(T, 32.73, 34.13)); look(sh.camera, lerp(16, 22, cu), lerp(4, 6, cu), lerp(26, 34, cu), 0, 8, -6, shake(T, 33.3, .6, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 33.3, 'SMASH!', '#ff3a3a', .13, true), punch: 33.3, speed: .35 };
  } };
});
// 22 …swallows a snowpl– snowplow – plow drives into the ball and gets stuck inside, wheels spinning
S(34.13, 36.00, () => {
  const { sh, scene, tick } = snowTown({ seed: 22, ss: 50, far: true }); const pl = plow(scene); pl.rotation.y = -HALF; const bb = bigBall(scene);
  return { ...sh, update(T) {
    tick(T); const z = -36 + (T - 34.13) * 18; bb.g.position.set(0, 0, z); bb.roll(z);
    const swallowed = T > 35.33; if (!swallowed) { pl.position.set(0, 0, lerp(8, 1, seg(T, 34.13, 35.33)) + Math.sin(T * 30) * .05); pl.visible = true; } else { pl.visible = false; }
    const cu = ease(seg(T, 34.13, 36.0)); look(sh.camera, lerp(28, 24, cu), lerp(6, 8, cu), lerp(22, 30, cu), 0, 7, lerp(0, 2, cu), shake(T, 35.33, .5, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 34.6, 'SNOWPLOW?!', '#f28c28', .13, true, .73).concat(P(T, 35.33, 'GULP!', '#ffffff', .13, true)), punch: T > 35.3 ? 35.33 : 34.6 };
  } };
});
// 23 …and flattens the Christmas tree! – tree squashed flat, ornaments bounce away
S(36.00, 37.67, () => {
  const { sh, scene, tick } = snowTown({ seed: 23, ss: 50, far: true }); const xt = xtree(scene, 0, 0, 1.4); const bb = bigBall(scene); const orn = [...Array(10)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.4, 8, 6), M(COLS[i % 8], { emissive: COLS[i % 8], emissiveIntensity: .5 })); scene.add(m); m.visible = false; return m; });
  return { ...sh, update(T) {
    tick(T); const z = -30 + (T - 36) * 26; bb.g.position.set(0, 0, z); bb.roll(z); const hit = 37.07; const k = seg(T, hit - .12, hit + .02); xt.scale.set(1.4 + k * .6, 1.4 * (1 - k * .93), 1.4 + k * .6);
    orn.forEach((m, i) => { const u = T - hit; m.visible = u > 0; if (u > 0) { const a = i / 10 * Math.PI * 2; m.position.set(Math.cos(a) * u * 12, Math.max(.4, 3 + 10 * u - 14 * u * u), Math.sin(a) * u * 12 + 6); } });
    const cu = ease(seg(T, 36, 37.67)); look(sh.camera, lerp(-20, -26, cu), lerp(6, 7, cu), lerp(24, 30, cu), 0, 6, 0, shake(T, hit, .6, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 36.2, 'CHRISTMAS TREE...', '#3dd16b', .13, true, .87).concat(P(T, hit, 'FLAT!', '#ff3a3a', .13, true)), punch: T > hit - .05 ? hit : 36.2 };
  } };
});
// 24 Button builds a ramp of ice – Button stacks glowing ice blocks into a ramp
S(37.67, 39.07, () => {
  const { sh, scene, tick } = snowTown({ seed: 24, ss: 30, far: true }); const rp = iceRamp(scene); rp.position.set(0, 0, 0); const b = snowman(.5, { scarf: 0x3dd16b }); b.setEyes(1); scene.add(b.g);
  const blocks = [...Array(5)].map((_, i) => { const m = box(scene, 1.6, 1.2, 1.6, M(0x9fe0ff, { roughness: .15, emissive: 0x2a7aa8, emissiveIntensity: .3 }), 0, 0, 0, .2); return m; });
  return { ...sh, update(T) {
    tick(T); const k = seg(T, 37.7, 38.6); rp.scale.set(1, lerp(.05, 1, k), 1); smHop(b, T, .5); b.g.position.set(6.5, 0, 3.5); b.g.rotation.y = -HALF * .6;
    blocks.forEach((m, i) => { const u = ((T - 37.67) * 2.4 + i / 5) % 1; m.position.copy(arc(V(6.5, 1.8, 3.5), V(-2 + i, 3 + i * .3, 0), 3, u)); m.rotation.set(u * 4, u * 3, 0); });
    const cu = ease(seg(T, 37.67, 39.07)); look(sh.camera, lerp(17, 14, cu), lerp(5, 6, cu), lerp(19, 20, cu), 3, 2.2, 1.5, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 38.27, 'ICE RAMP!', '#9fe0ff', .13, true), punch: 38.27 };
  } };
});
// 25 Hana steers the sled – front close-up, Hana leaning, snow spraying
S(39.07, 40.27, () => {
  const { sh, scene, tick } = snowTown({ seed: 25, ss: 30, far: true, road: false }); const { sl, h, b } = riders(scene); h.setFace('determined');
  return { ...sh, update(T) {
    tick(T, sl.position.x, 0, 0); const x = (T - 39.07) * 26; sl.position.set(x, 0, 0); sl.rotation.y = Math.sin(T * 4) * .15; steerPose(h, T); h.hips.rotation.z = Math.sin(T * 4) * .3; smIdle(b, T); b.armL.rotation.z = -2; b.armR.rotation.z = 2;
    look(sh.camera, x + 7, 2.6, 3.2, x - .5, 2.6, 0, .05, T); sh.focus(x, 0, 0);
    return { popups: P(T, 39.4, 'STEER!', '#ff8fab', .13, true), punch: 39.4, speed: .6 };
  } };
});
// 26 They fly over the snowball… – sled launches off the ice ramp, arcs above the giant ball
S(40.27, 41.53, () => {
  const { sh, scene, tick } = snowTown({ seed: 26, ss: 60, far: true }); const rp = iceRamp(scene); rp.position.set(-8, 0, 0); const bb = bigBall(scene); const { sl, h, b } = riders(scene);
  return { ...sh, update(T) {
    tick(T); const bz = 0; bb.g.position.set(14, 0, 0); bb.roll(T * 10, 'z'); const u = seg(T, 40.27, 41.53);
    const p = arc(V(-4, 4.5, 0), V(14, 2 * BR + .5, 0), 12, u); sl.position.copy(p); sl.rotation.z = lerp(.45, -.3, u); steerPose(h, T); smHop(b, T, .1); b.armL.rotation.z = -2.6; b.armR.rotation.z = 2.6;
    const cu = ease(u); look(sh.camera, lerp(-4, 8, cu), lerp(8, 22, cu), lerp(24, 30, cu), p.x, p.y - 2, 0, 0, T); sh.focus(4, 0, 0);
    return { popups: P(T, 40.47, 'FLY!', '#ffffff', .13, true), punch: 40.47, speed: .5 };
  } };
});
// 27 …and land right on top of it! – THUD on top of the ball, Button balancing like on a log
S(41.53, 42.87, () => {
  const { sh, scene, tick } = snowTown({ seed: 27, ss: 50, far: true }); const bb = bigBall(scene); const { sl, h, b } = riders(scene);
  return { ...sh, update(T) {
    tick(T); const z = (T - 41.53) * 10; bb.g.position.set(0, 0, z); bb.roll(z); const l = easeIn(seg(T, 41.53, 41.85));
    sl.position.set(0, lerp(2 * BR + 5, 2 * BR + .1, l), z); sl.rotation.set(Math.sin(T * 6) * .08, -HALF, Math.sin(T * 5) * .1); steerPose(h, T); if (l < 1) smHop(b, T, .2); else smStop(b, T);
    const cu = ease(seg(T, 41.53, 42.87)); look(sh.camera, lerp(14, 10, cu), lerp(2 * BR + 8, 2 * BR + 5, cu), z + lerp(14, 12, cu), 0, 2 * BR + 1.5, z, shake(T, 41.85, .4, .4), T); sh.focus(0, BR, z);
    return { popups: P(T, 41.87, 'ON TOP!', '#ffd23a', .13, true), punch: 41.87 };
  } };
});
// 28 CTA 2 – Follow now, part two is even crazier! – riding on top of the rolling ball, Button waves at the camera
S(42.87, 45.27, () => {
  const { sh, scene, tick } = snowTown({ seed: 28, ss: 60, far: true, near: false }); const bb = bigBall(scene); const { sl, h, b } = riders(scene);
  return { ...sh, update(T) {
    tick(T, 0, 0, bb.g.position.z); const z = (T - 42.87) * 14; bb.g.position.set(0, 0, z); bb.roll(z); sl.position.set(0, 2 * BR + .1, z); sl.rotation.set(Math.sin(T * 6) * .08, -HALF, Math.sin(T * 5) * .1); steerPose(h, T);
    smIdle(b, T); b.armR.rotation.z = 2.4 + Math.sin(T * 14) * .4; b.armL.rotation.z = -1.4;
    const cu = ease(seg(T, 42.87, 45.27)); look(sh.camera, lerp(-6, 6, cu), lerp(2 * BR + 3, 2 * BR + 4, cu), z + 11, 0, 2 * BR + 1.6, z, 0, T); sh.focus(0, BR, z);
    return { cta: { kind: 'follow', t0: 42.87, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 42.87, speed: .3 };
  } };
});
// 29 The snowball rolls faster – street blur, buildings whip past
S(45.27, 46.73, () => {
  const { sh, scene, tick } = snowTown({ seed: 29, ss: 60, far: false, road: false }); for (let i = 0; i < 16; i++) { sbuilding(scene, -26, -i * 22 + 20, 12, 10 + (i % 3) * 4, 14, COLS[i % 8]); sbuilding(scene, 26, -i * 22 + 10, 12, 9 + (i % 2) * 5, 14, COLS[(i + 3) % 8]); }
  const bb = bigBall(scene); const { sl, h, b } = riders(scene);
  return { ...sh, update(T) {
    tick(T, 0, 0, bb.g.position.z); const u = T - 45.27; const z = -(u * 30 + u * u * 20); bb.g.position.set(0, 0, z); bb.roll(-z); bb.ball.rotation.x = z / BR;
    sl.position.set(0, 2 * BR + .1, z); sl.rotation.set(0, HALF, Math.sin(T * 8) * .12); steerPose(h, T); smStop(b, T);
    look(sh.camera, 6, 2 * BR + 6, z + 22, 0, 2 * BR - 2, z - 8, .15, T); sh.focus(0, BR, z);
    return { popups: P(T, 45.93, 'FASTER!', '#ff3a3a', .13, true), punch: 45.93, speed: .9 };
  } };
});
// 30 The clock tower is right ahead! – POV from the top of the ball, clock tower growing
S(46.73, 48.27, () => {
  const { sh, scene, tick } = snowTown({ seed: 30, ss: 60, far: false }); const ct = clockTower(scene, 0, -90); ct.ck.set(2); sbuilding(scene, -22, -86, 14, 14, 12, 0x3fae6a); sbuilding(scene, 22, -86, 14, 12, 12, 0x4f7fd9);
  const bb = bigBall(scene); bb.g.rotation.y = Math.PI; const { sl, h, b } = riders(scene);
  return { ...sh, update(T) {
    tick(T, 0, 0, bb.g.position.z); const z = -(T - 46.73) * 22; bb.g.position.set(0, 0, z); bb.roll(z); sl.position.set(0, 2 * BR + .1, z); sl.rotation.set(0, HALF, Math.sin(T * 8) * .1); steerPose(h, T); h.setFace('shock'); smStop(b, T);
    look(sh.camera, 1.5, 2 * BR + 5, z + 9, 0, 18, z - 60, .12, T); sh.focus(0, BR, z - 30);
    return { popups: P(T, 46.9, 'CLOCK TOWER!', '#ffd23a', .13, true), punch: 46.9, speed: .6 };
  } };
});
// 31 Button shouts "STOP!" – close on Button, arms out, shockwave
S(48.27, 49.80, () => {
  const { sh, scene, tick } = snowTown({ seed: 31, ss: 30, far: false }); const bb = bigBall(scene); bb.g.rotation.y = Math.PI; const { sl, h, b } = riders(scene); h.setFace('shock'); sl.rotation.y = HALF;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .08, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(ring);
  return { ...sh, update(T) {
    tick(T, 0, 2 * BR, 0); const z = -(T - 48.27) * 8; bb.g.position.set(0, 0, z); bb.roll(z); sl.position.set(0, 2 * BR + .1, z); steerPose(h, T);
    smStop(b, T); b.g.position.y = .9 + (T > 48.87 ? Math.abs(Math.sin(T * 30)) * .1 : 0); b.g.rotation.y = HALF; b.g.updateMatrixWorld(true);
    const u = (T - 48.87) % .5; ring.visible = T > 48.87; const p = b.head.localToWorld(V(0, 0, .6)); ring.position.copy(p); ring.position.z -= .3; ring.scale.setScalar(.5 + u * 10); ring.material.opacity = 1 - u * 2;
    const cu = ease(seg(T, 48.27, 49.8)); look(sh.camera, lerp(1.2, .6, cu), 2 * BR + 2.6, z - lerp(6, 4.6, cu), 0, 2 * BR + 1.9, z - .9, shake(T, 48.87, .2, .6), T); sh.focus(0, BR, z);
    return { popups: P(T, 48.87, 'STOP!!!', '#ff3a3a', .13, true), punch: 48.87, speed: T > 48.87 ? .8 : 0 };
  } };
});
// 32 …and the giant snowball… stops. – side view, ball skids with a snow wave and halts in front of the tower
S(49.80, 51.73, () => {
  const { sh, scene, tick } = snowTown({ seed: 32, ss: 70, far: false }); const ct = clockTower(scene, 0, -30); ct.ck.set(2); const bb = bigBall(scene); bb.g.rotation.y = Math.PI; const { sl, h, b } = riders(scene); h.setFace('shock'); sl.rotation.y = HALF;
  const spray = [...Array(24)].map((_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.9, 0), M(SNOW, { flatShading: true })); scene.add(m); return m; });
  return { ...sh, update(T) {
    tick(T); const u = easeOut(seg(T, 49.8, 51.23)); const z = lerp(10, -30 + 4.5 + BR + .1, u); bb.g.position.set(0, 0, z); bb.roll(-z * .6 * (1 - u * .3)); sl.position.set(0, 2 * BR + .1, z); steerPose(h, T); smStop(b, T);
    spray.forEach((m, i) => { const a = (T * 2 + i / 24) % 1; m.visible = u < .99; m.position.set((i % 2 ? 1 : -1) * (BR * .6 + a * 8), a * 6 * (1 - a) * 3, z - BR + 2 + a * 4); });
    const cu = ease(seg(T, 49.8, 51.73)); look(sh.camera, lerp(58, 52, cu), lerp(14, 16, cu), lerp(-4, -8, cu), 0, 14, -14, shake(T, 51.23, .3, .4), T); sh.focus(0, 0, -12);
    return { popups: P(T, 50.07, 'THE GIANT SNOWBALL...', '#ffffff', .13, true, 1.1).concat(P(T, 51.23, 'STOPS.', '#4fc3ff', .13, true)), punch: T > 51.2 ? 51.23 : 50.07, vignette: .3 };
  } };
});
// 33 One inch from the clock tower. – extreme close-up on the gap between snow and brick
S(51.73, 53.71, () => {
  const { sh, scene, tick } = snowTown({ seed: 33, ss: 30, far: false }); const ct = clockTower(scene, 0, -30); const bb = bigBall(scene); bb.g.position.set(0, 0, -30 + 4.5 + BR + .15); bb.g.rotation.y = Math.PI;
  const rl = sign('1 INCH', 3, 1, '#ffd23a', '#111111', { border: '#111' }); rl.position.set(5, 15.5, -24.5); rl.rotation.y = HALF * .9; scene.add(rl);
  return { ...sh, update(T) {
    tick(T, 0, 0, -26); const cu = ease(seg(T, 51.73, 53.71)); look(sh.camera, lerp(18, 13, cu), lerp(14, 12.5, cu), lerp(-19, -22, cu), 0, 12.5, -25.4, 0, T); sh.focus(0, 0, -26);
    return { popups: P(T, 52.07, 'ONE INCH!', '#ffd23a', .13, true), punch: 52.07, vignette: .45 };
  } };
});
// 34 Then two big eyes open in the snow – front of the ball, two giant eyes slowly open
S(53.71, 55.80, () => {
  const { sh, scene, tick } = snowTown({ seed: 34, ss: 40, far: false, fog: [60, 260] }); const bb = bigBall(scene, { face: true }); bb.features(false); bb.setEyes(0); const { sl, h, b } = riders(scene); sl.position.set(0, 2 * BR + .1, 0); sl.rotation.y = -HALF; h.setFace('shock');
  return { ...sh, update(T) {
    tick(T, 0, 0, 10); const k = ease(seg(T, 54.27, 55.2)); bb.setEyes(k); steerPose(h, 0); smIdle(b, T); bb.eyes.forEach(e => e.rotation.x = 0);
    const cu = ease(seg(T, 53.71, 55.8)); look(sh.camera, lerp(-2, 1, cu), lerp(14, 15, cu), lerp(36, 30, cu), 0, 14, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 54.1, 'TWO BIG EYES...', '#ffffff', .13, true), punch: 54.1, vignette: .55 };
  } };
});
// 35 The giant snowball is Button's grandpa! – full reveal: mustache, nose, stick arms wave, Button cheers on top
S(55.80, 58.02, () => {
  const { sh, scene, tick } = snowTown({ seed: 35, ss: 50, far: false }); const bb = bigBall(scene, { face: true }); bb.setEyes(1); bb.arms.forEach(a => a.visible = true); const b = snowman(.5, { scarf: 0x3dd16b }); b.setEyes(1); b.g.position.set(0, 2 * BR - .2, 0); scene.add(b.g); const h = hana('shock'); h.g.position.set(-8, 0, 16); h.g.rotation.y = .4; scene.add(h.g);
  return { ...sh, update(T) {
    tick(T, 0, 0, 10); bb.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (.3 + Math.sin(T * 6 + i) * .3)); bb.face.position.y = BR * 1.08 + Math.sin(T * 3) * .2; smHop(b, T, .6); idlePose(h, T); h.armL.rotation.z = -2.3; h.armR.rotation.z = 2.3;
    const cu = ease(seg(T, 55.8, 58.02)); look(sh.camera, lerp(14, 6, cu), lerp(10, 14, cu), lerp(44, 40, cu), 0, 13, 0, shake(T, 57.33, .25, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 56.0, 'THE GIANT SNOWBALL...', '#ffffff', .13, true, 1.33).concat(P(T, 57.33, 'IS GRANDPA!', '#ffd23a', .13, true)), punch: T > 57.3 ? 57.33 : 56.0 };
  } };
});
// 36 He just rolled down to visit his grandson. – grandpa's stick arm gently hugs tiny Button, hearts
S(58.02, 59.80, () => {
  const { sh, scene, tick } = snowTown({ seed: 36, ss: 40, far: false }); const bb = bigBall(scene, { face: true }); bb.setEyes(1); bb.arms.forEach(a => a.visible = true);
  const b = snowman(.5, { scarf: 0x3dd16b }); b.setEyes(1); scene.add(b.g); const hs = [0, 1, 2].map(i => { const t = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 8), M(0xff2d55, { emissive: 0xff2d55, emissiveIntensity: .5 })); scene.add(t); return t; });
  return { ...sh, update(T) {
    tick(T, 0, 0, 10); b.g.position.set(0, 2 * BR - .3, 1.5); b.g.rotation.y = .3; smIdle(b, T); b.armL.rotation.z = -2; b.armR.rotation.z = 2;
    bb.arms[1].rotation.z = .5 + Math.sin(T * 5) * .25; bb.arms[0].rotation.z = -.5 - Math.sin(T * 5 + 1) * .25; bb.face.position.y = BR * 1.08 + Math.sin(T * 4) * .3;
    hs.forEach((m, i) => { const a = ((T - 58) * .7 + i / 3) % 1; m.position.set(Math.sin(T * 3 + i) * 1.6, 2 * BR + 2 + a * 4, 2.5); m.scale.setScalar(.3 + a * .3); m.lookAt(sh.camera.position); });
    const cu = ease(seg(T, 58.02, 59.8)); look(sh.camera, lerp(5, 2, cu), lerp(21, 22, cu), lerp(38, 34, cu), 0, lerp(17, 18, cu), 4, 0, T); sh.focus(0, BR, 0);
    return { popups: P(T, 58.77, 'VISITING GRANDSON!', '#ff8fab', .13, true), punch: 58.77 };
  } };
});
// park set
function park(o = {}) {
  const s = snowTown({ seed: 40, ss: 50, far: true, road: false, lamps: false, ...o }); const { scene } = s; [[-36, -34], [32, -28], [-34, 22], [30, 20], [-40, 0]].forEach(([x, z], i) => tree(scene, x, z, 0xdfe9f7, 1.2 + (i % 2) * .3)); bench(scene, 16, 16, -.6); xtree(scene, -22, 14, 1);
  const bb = bigBall(scene, { face: true }); bb.setEyes(0); bb.arms.forEach(a => { a.visible = true; a.rotation.z = (a.position.x > 0 ? -1 : 1) * .7; });
  const b = snowman(.5, { scarf: 0x3dd16b }); b.setEyes(1); b.g.position.set(0, 2 * BR - .2, 0); scene.add(b.g);
  const kids = [0, 1, 2, 3].map(i => { const k = kid('grin', i); scene.add(k.g); return k; });
  const zz = [0, 1].map(() => { const z = sign('Z', 1.6, 1.6, '#ffffff', '#4f7fd9', { border: '#ffffff' }); scene.add(z); return z; });
  return { ...s, bb, b, kids, zz, tickPark(T, cam) { bb.face.position.y = BR * 1.08 + Math.sin(T * 1.5) * .25; zz.forEach((z, i) => { const a = (T * .5 + i * .5) % 1; z.position.set(6 + a * 4, BR * 1.6 + a * 6, BR); z.scale.setScalar(.6 + a); z.lookAt(cam.position); });
    kids.forEach((k, i) => { const a = ((T * .45 + i / 4) % 1); const ang = lerp(-.1, 2.6, easeIn(a)); const r = BR + .2; k.g.position.set(-4 + i * 2.6, Math.max(0, BR + Math.cos(ang) * r - 1.0), -Math.sin(ang) * r); k.g.rotation.set(0, Math.PI, 0); slidePose(k, T); k.g.rotation.x = -Math.min(ang, 1.4) * .5; }); } };
}
// 37 Now Grandpa sleeps in the park – wide park, Grandpa snoring, Button on top
S(59.80, 61.60, () => {
  const s = park(); const { sh, tick } = s;
  return { ...sh, update(T) {
    tick(T, 0, 0, 0); s.tickPark(T, sh.camera); smIdle(s.b, T);
    const cu = ease(seg(T, 59.8, 61.6)); look(sh.camera, lerp(30, 20, cu), lerp(14, 11, cu), lerp(40, 44, cu), 0, 10, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 60.1, 'GRANDPA SLEEPS...', '#ffffff', .13, true, .8).concat(P(T, 60.93, 'IN THE PARK!', '#3dd16b', .13, true)), punch: T > 60.9 ? 60.93 : 60.1 };
  } };
});
// 38 …and every kid in town slides down his back – back view, kids whoosh down
S(61.60, 63.36, () => {
  const s = park(); const { sh, tick } = s;
  return { ...sh, update(T) {
    tick(T, 0, 0, -10); s.tickPark(T, sh.camera); smHop(s.b, T, .3);
    const cu = ease(seg(T, 61.6, 63.36)); look(sh.camera, lerp(-48, -44, cu), lerp(13, 11, cu), lerp(-30, -26, cu), 0, 11, -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 62.2, 'SLIDE!', '#ffd23a', .13, true), punch: 62.2, speed: .25 };
  } };
});
// 39 Would you ride the giant snowball? – Hana and Button turn to the viewer
S(63.36, 64.73, () => {
  const s = park(); const { sh, scene, tick } = s; const h = hana('grin'); h.g.position.set(-3, 0, BR + 6); scene.add(h.g); s.b.g.position.set(1.5, 0, BR + 6.5);
  return { ...sh, update(T) {
    tick(T, 0, 0, 10); s.tickPark(T, sh.camera); smIdle(s.b, T); s.b.armR.rotation.z = 1.6 + Math.sin(T * 10) * .3; idlePose(h, T); h.armL.rotation.z = -1.0; h.armR.rotation.z = 1.0; h.armL.rotation.x = -.6; h.armR.rotation.x = -.6; h.head.rotation.z = Math.sin(T * 3) * .15;
    const cu = ease(seg(T, 63.36, 64.73)); look(sh.camera, lerp(1, -.5, cu), 4, BR + lerp(19, 17, cu), -.7, 3.6, BR + 4, 0, T); sh.focus(0, 0, BR);
    return { popups: P(T, 63.4, 'WOULD YOU RIDE IT?', '#ffd23a', .13, true), punch: 63.4 };
  } };
});
// 40 Follow for part two! – wide crane up over the park, kids sliding, confetti, end card
S(64.73, 68.7, () => {
  const s = park(); const { sh, scene, tick } = s; const cf = confettiSystem(scene, 60, V(0, 2 * BR + 2, 0));
  return { ...sh, update(T) {
    tick(T, 0, 10, 0); s.tickPark(T, sh.camera); smHop(s.b, T, .5); cf((T - 64.8) % 2.6);
    const cu = seg(T, 64.73, 68.7); look(sh.camera, lerp(34, 26, cu), lerp(16, 26, cu), lerp(40, 50, cu), 0, 12, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 64.75, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.1), endcard: T - 65.9, punch: 64.75 };
  } };
});
