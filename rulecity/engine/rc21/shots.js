// RC21 – In a town where pets can vote. Timed to rc21/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, makeShell, look, randomChar, pick, confettiSystem, room } from '../kit.js';

export const TOTAL = 68.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 0.4;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const ROSIE = { skin: SKINS.brown, shirt: 0x3a86ff, pants: 0x23314d, hair: 'long', hairColor: 0xc0392b, shoes: 0xffffff, face: 'happy' };
const GRIMM = { skin: SKINS.pale, shirt: 0x2b2b2b, pants: 0x1b1b1b, hair: 'tophat', tie: 0x8b0000, vest: 0x3a3a3a, mustache: true, shoes: 0x111111, face: 'angry' };
const COLS = [0xef476f, 0x06d6a0, 0x118ab2, 0xffd166, 0xf78c6b, 0x8338ec, 0x3a86ff, 0xfb5607];
const rosie = (f = 'happy') => makeChar({ ...ROSIE, face: f });
const grimm = (f = 'angry') => makeChar({ ...GRIMM, face: f });

// ---------- helpers ----------
function textSprite(txt, col = '#ffffff', s = 1.5, w = 128) {
  const t = canvasTex(w, 128, g => { g.font = `700 ${w > 128 ? 80 : 100}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a2a4a'; g.strokeText(txt, w / 2, 70); g.fillStyle = col; g.fillText(txt, w / 2, 70); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.scale.set(s * w / 128, s, 1); return sp;
}
// blocky dog. o: col, ear, spot, s(scale)
function dog(parent, o = {}) {
  const col = o.col ?? 0xc68642, ear = o.ear ?? 0x7a4a24;
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(o.s ?? 1);
  const body = new THREE.Group(); body.position.y = 2.1; g.add(body);
  box(body, 2.2, 1.7, 3.6, col, 0, 0, 0, .35);
  if (o.spot) box(body, 1.3, .2, 1.4, o.spot, .3, .86, -.4, .1);
  const head = new THREE.Group(); head.position.set(0, 1.1, 2.0); body.add(head);
  box(head, 1.9, 1.7, 1.7, col, 0, .3, 0, .35);
  box(head, 1.1, .8, 1.0, o.snout ?? 0xf3dcc0, 0, -.05, 1.1, .25);
  box(head, .45, .35, .3, 0x1b1b1b, 0, .25, 1.62, .12);
  const mouth = box(head, .8, .12, .1, 0x5a1a1a, 0, -.3, 1.62, .03);
  [-.5, .5].forEach(x => { box(head, .32, .4, .1, 0x1b1b1b, x, .65, .86, .08); box(head, .12, .12, .05, 0xffffff, x - .06, .76, .92, .03); });
  const ears = [-1, 1].map(sx => { const e = new THREE.Group(); e.position.set(sx * .95, .9, -.1); head.add(e); box(e, .35, 1.2, .8, ear, sx * .1, -.5, 0, .15); return e; });
  const tongue = box(head, .4, .1, .5, 0xff6b8a, 0, -.45, 1.5, .05); tongue.visible = !!o.tongue;
  const legs = []; [[-.7, 1.2], [.7, 1.2], [-.7, -1.2], [.7, -1.2]].forEach(([x, z]) => { const p = new THREE.Group(); p.position.set(x, -.6, z); body.add(p); box(p, .65, 1.5, .65, col, 0, -.65, 0, .2); box(p, .7, .3, .85, 0xf3dcc0, 0, -1.35, .1, .12); legs.push(p); });
  const tail = new THREE.Group(); tail.position.set(0, .6, -1.8); body.add(tail); box(tail, .35, .35, 1.4, col, 0, .4, -.5, .15).rotation.x = .7;
  let hat = null; if (o.hat) { hat = new THREE.Group(); head.add(hat); box(hat, 1.7, .1, 1.7, 0x111111, 0, 1.2, 0, .04); box(hat, 1.05, 1.0, 1.05, 0x111111, 0, 1.75, 0, .06); box(hat, 1.08, .22, 1.08, 0xffd166, 0, 1.35, 0, .04); }
  let sash = null; if (o.sash) { sash = box(body, .4, 2.0, 3.0, 0xef476f, 1.0, .1, 0, .1); sash.rotation.x = .6; }
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  return { g, body, head, legs, tail, ears, mouth, tongue,
    run(T, k = 1) { const s = Math.sin(T * 16); legs[0].rotation.x = s * 1.0 * k; legs[3].rotation.x = s * 1.0 * k; legs[1].rotation.x = -s * 1.0 * k; legs[2].rotation.x = -s * 1.0 * k; body.position.y = 2.1 + Math.abs(Math.cos(T * 16)) * .5 * k; body.rotation.x = Math.sin(T * 16) * .08 * k; tail.rotation.x = Math.sin(T * 20) * .4; ears.forEach(e => e.rotation.x = -.6 * k); head.rotation.set(0, 0, 0); },
    idle(T) { legs.forEach(l => l.rotation.x = 0); body.position.y = 2.1 + Math.sin(T * 3) * .04; body.rotation.set(0, 0, 0); tail.rotation.y = Math.sin(T * 14) * .6; tail.rotation.x = 0; ears.forEach((e, i) => e.rotation.x = Math.sin(T * 4 + i) * .1); head.rotation.set(0, 0, Math.sin(T * 2) * .06); },
    sit(T) { this.idle(T); body.rotation.x = -.45; body.position.y = 1.7; legs[2].rotation.x = 1.2; legs[3].rotation.x = 1.2; legs[0].rotation.x = .45; legs[1].rotation.x = .45; head.rotation.x = .4; },
    bark(T) { mouth.scale.y = 1 + Math.abs(Math.sin(T * 18)) * 4; } };
}
function cat(parent, o = {}) {
  const col = o.col ?? 0x8d8d8d; const g = new THREE.Group(); parent.add(g); g.scale.setScalar(o.s ?? 1);
  const body = new THREE.Group(); body.position.y = 1.3; g.add(body);
  box(body, 1.6, 1.3, 2.6, col, 0, 0, 0, .4);
  const head = new THREE.Group(); head.position.set(0, .9, 1.4); body.add(head);
  box(head, 1.5, 1.3, 1.3, col, 0, .2, 0, .35);
  [-.5, .5].forEach(x => { const e = box(head, .45, .55, .3, col, x, 1.05, 0, .08); e.rotation.z = x > 0 ? -.3 : .3; box(head, .35, .08, .05, 0x1b1b1b, x, .38, .66, .03); });
  box(head, .3, .2, .1, 0xff8fab, 0, .1, .68, .04);
  box(body, .3, .3, 2, col, .5, .5, -1.7, .12).rotation.set(.9, 0, .3);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, body, head };
}
function fishBowl(parent) {
  const g = new THREE.Group(); parent.add(g);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(2.2, 28, 20), new THREE.MeshStandardMaterial({ color: 0x9fe7ff, transparent: true, opacity: .35, roughness: .05 })); bowl.position.y = 2.2; g.add(bowl);
  const water = new THREE.Mesh(new THREE.SphereGeometry(2.0, 28, 20, 0, Math.PI * 2, Math.PI * .3, Math.PI * .7), new THREE.MeshStandardMaterial({ color: 0x3fa9f5, transparent: true, opacity: .45 })); water.position.y = 2.2; g.add(water);
  const fish = new THREE.Group(); g.add(fish); box(fish, 1.2, .8, .5, 0xff8c1a, 0, 0, 0, .3); const tl = box(fish, .6, .8, .15, 0xff6a00, -.8, 0, 0, .1); box(fish, .14, .14, .55, 0x111111, .35, .15, 0, .04);
  return { g, fish, tl };
}
function hamsterWheel(parent) {
  const g = new THREE.Group(); parent.add(g);
  const wheel = new THREE.Group(); wheel.position.y = 4.4; g.add(wheel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(4, .25, 8, 40), M(0xef476f)); wheel.add(rim);
  const rim2 = rim.clone(); rim2.position.z = 2.4; wheel.add(rim2);
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; const b = box(wheel, .15, .15, 2.4, 0xcfd4da, Math.cos(a) * 4, Math.sin(a) * 4, 1.2, .02); }
  box(g, .5, 4.4, .5, 0x8a8f99, 0, 2.2, -.4, .1);
  const h = new THREE.Group(); g.add(h); box(h, 1.6, 1.3, 2, 0xf4a261, 0, 0, 0, .55); box(h, 1.2, .8, .4, 0xfff1e0, 0, -.1, .9, .3); [-.35, .35].forEach(x => { box(h, .2, .25, .1, 0x111111, x, .25, 1.02, .05); box(h, .4, .4, .2, 0xf4a261, x * 1.6, .7, .4, .15); });
  h.position.set(0, 1.0, 1.2);
  return { g, wheel, h };
}
const ballotTex = canvasTex(256, 128, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#264653'; g.lineWidth = 8; g.strokeRect(18, 30, 60, 60); g.fillStyle = '#7a4a24'; [[48, 70, 16], [30, 46, 8], [44, 38, 8], [60, 40, 8], [70, 52, 8]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.fillStyle = '#264653'; g.font = `700 44px ${FONT}`; g.fillText('VOTE', 100, 78); });
function ballot(parent) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, .05, .8), [M(0xffffff), M(0xffffff), new THREE.MeshStandardMaterial({ map: ballotTex }), M(0xffffff), M(0xffffff), M(0xffffff)]); m.castShadow = true; parent.add(m); return m; }
function ballotBox(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 2.4, 2.2, 2.0, 0x3a86ff, 0, 1.1, 0, .12); box(g, 2.5, .25, 2.1, 0x1d4e9e, 0, 2.25, 0, .06); box(g, 1.2, .1, .25, 0x111111, 0, 2.38, 0, .03);
  const l = sign('VOTE', 1.9, .9, '#ffffff', '#1d4e9e', { border: '#1d4e9e' }); l.position.set(0, 1.2, 1.03); g.add(l);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function holdBox(c, bx, up = false) {
  c.g.updateMatrixWorld(true); const a = new THREE.Vector3(), b = new THREE.Vector3();
  if (up) { c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; c.g.updateMatrixWorld(true); c.armL.localToWorld(a.set(0, -2.1, 0)); c.armR.localToWorld(b.set(0, -2.1, 0)); bx.position.copy(a.add(b).multiplyScalar(.5)); }
  else { c.armL.rotation.x = -1.3; c.armR.rotation.x = -1.3; c.g.updateMatrixWorld(true); c.armL.localToWorld(a.set(0, -1.6, 0)); c.armR.localToWorld(b.set(0, -1.6, 0)); bx.position.copy(a.add(b).multiplyScalar(.5)).add(new THREE.Vector3(0, -1.1, 0)); }
  bx.rotation.set(0, c.g.rotation.y, 0);
}
function scoreboard(parent, w = 10, h = 5) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .4), [M(0x222), M(0x222), M(0x222), M(0x222), new THREE.MeshBasicMaterial({ map: t }), M(0x222)]); parent.add(m); let last = '';
  m.set = (rows) => { const k = JSON.stringify(rows); if (k === last) return; last = k; g.fillStyle = '#14213d'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#ffd166'; g.lineWidth = 10; g.strokeRect(6, 6, 500, 244); g.font = `700 64px ${FONT}`; g.textBaseline = 'middle'; rows.forEach(([n, v, col], i) => { g.fillStyle = col; g.textAlign = 'left'; g.fillText(n, 30, 80 + i * 100); g.textAlign = 'right'; g.fillText(String(v), 480, 80 + i * 100); }); t.needsUpdate = true; };
  return m;
}
function bunting(scene, x0, x1, y, z, n = 24) { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, i / (n - 1)); const f = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.1, 3), M(COLS[i % COLS.length])); f.rotation.x = Math.PI; f.position.set(x, y - Math.sin(i / (n - 1) * Math.PI) * 1.2, z); scene.add(f); } }
function particles(scene, n, col, size = .2, seed = 3) { const r = rng(seed); const out = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), M(col, { emissive: col, emissiveIntensity: .3, flatShading: true })); m.userData = { a: r() * 6.3, b: r(), c: r() }; scene.add(m); out.push(m); } return out; }
function flyingBallots(scene, n = 20, seed = 5) { const r = rng(seed); const out = []; for (let i = 0; i < n; i++) { const b = ballot(scene); b.userData = { a: r() * 6.3, v: 4 + r() * 6, up: 6 + r() * 8, s: r() * 8 }; out.push(b); } return (t, o) => out.forEach(b => { const u = b.userData; b.visible = t > 0; if (t <= 0) return; b.position.set(o.x + Math.cos(u.a) * u.v * t, Math.max(.05, o.y + u.up * t - 6 * t * t), o.z + Math.sin(u.a) * u.v * t * .6); b.rotation.set(u.s * t, u.s * t * .7, u.s * t * .3); }); }
// poses
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5 + Math.sin(T * 9) * .08; c.armR.rotation.z = .15; c.head.rotation.y = 0; }
function flailPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 16); c.armL.rotation.z = -2.2 - s * .5 * k; c.armR.rotation.z = 2.2 + s * .5 * k; c.legL.rotation.x = s * .7 * k; c.legR.rotation.x = -s * .7 * k; }
function throwPose(c, T, ph) { idlePose(c, T, .2); c.armR.rotation.x = lerp(-2.8, -.6, ph); }
function walker(c, T, k = .6) { runPose(c, T * 8, k); }

// ---------- environments ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xa8e1ff, fog: o.fog ?? [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.ground ?? 0xcfe3a0, 1200); patch(scene, 0, 12, 1200, 9, 0x5f6673, .02);
  for (let i = -40; i < 40; i++) patch(scene, i * 6, 12, 2.6, .35, 0xffffff, .03);
  patch(scene, 0, 4.5, 1200, 6, 0xe3d9c6, .025);
  const cols = o.cols ?? COLS;
  for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -4, 11.5, 12 + (i * 5) % 10, 10, cols[(i + (o.seed ?? 0)) % cols.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 46, 13, 12 + (i * 3) % 8, 10, cols[(i + 2) % cols.length]);
  [-36, -11, 14, 39].forEach(x => tree(scene, x, 7.5, 0x8ac926, .75));
  if (o.bunting !== false) bunting(scene, -40, 40, 11, 2, 40);
  return { sh, scene };
}
function townHall(o = {}) {
  const T = town({ seed: o.seed ?? 3, front: false, bunting: false }); const { scene } = T;
  const hall = new THREE.Group(); hall.position.set(0, 0, -3); scene.add(hall);
  box(hall, 34, 15, 12, 0xf1e9da, 0, 7.5, -2, .1); box(hall, 36, 1.2, 14, 0xd9cbb0, 0, 15.6, -2, .1);
  const tri = new THREE.Mesh(new THREE.CylinderGeometry(0, 9, 5, 3), M(0xd9cbb0, { flatShading: true })); tri.rotation.set(Math.PI / 2, 0, 0); tri.scale.set(2, 1, .4); tri.position.set(0, 18.5, 3.5); tri.rotation.z = 0; scene.add(tri); tri.visible = false;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4f7fd9)); dome.position.set(0, 16, -5); hall.add(dome);
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, .8, 13, 12), M(0xffffff)); c.position.set(-15 + i * 4.3, 6.5, 5); c.castShadow = true; hall.add(c); }
  box(hall, 36, .8, 4, 0xe0d6c4, 0, .4, 6.5, .05); box(hall, 36, .8, 2, 0xe0d6c4, 0, 1.2, 5.6, .05);
  const s = sign('TOWN HALL', 14, 2.4, '#264653', '#ffd166'); s.position.set(0, 14, 4.2); hall.add(s);
  const dl = new THREE.Group(); dl.position.set(-3.5, 1.6, 4.1); hall.add(dl); box(dl, 3.5, 8, .4, 0x7a4a24, 1.75, 4, 0, .1); box(dl, .4, .4, .5, 0xffd166, 3.0, 4, .3, .1);
  const dr = new THREE.Group(); dr.position.set(3.5, 1.6, 4.1); hall.add(dr); box(dr, 3.5, 8, .4, 0x7a4a24, -1.75, 4, 0, .1); box(dr, .4, .4, .5, 0xffd166, -3.0, 4, .3, .1);
  box(hall, 7, 8, .1, 0x2a1a10, 0, 5.6, 3.95, .02);
  bunting(scene, -17, 17, 13, 7.6, 22);
  return { ...T, hall, doors(k) { dl.rotation.y = -k * 1.5; dr.rotation.y = k * 1.5; } };
}
function hallInside() {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.4, hemi: 1.5, shadowSize: 25 }); const { scene } = sh;
  room(scene, 34, 28, 14, 0xf6e0b5, M(0xb5835a, { roughness: .9 }));
  box(scene, 14, .5, 5, 0x7a4a24, 0, 3.4, 0, .1); [[-6.5, -2], [6.5, -2], [-6.5, 2], [6.5, 2]].forEach(([x, z]) => box(scene, .5, 3.2, .5, 0x5a3418, x, 1.6, z, .05));
  const flag = sign('ELECTION 2026', 10, 2.2, '#ef476f', '#ffffff'); flag.position.set(0, 10.5, -13.8); scene.add(flag);
  const sb = scoreboard(scene, 10, 5); sb.position.set(0, 6.5, -13.7);
  return { sh, scene, sb };
}
function market() {
  const { sh, scene } = town({ seed: 5, bunting: false });
  const r = rng(12); const fruit = [];
  for (let i = 0; i < 7; i++) {
    const x = -36 + i * 12; box(scene, 8, 3, 3.5, 0x8d5a2b, x, 1.5, 1.5, .1);
    for (let k = 0; k < 4; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(2, .3, 4.2), M(k % 2 ? 0xffffff : COLS[i % COLS.length])); st.position.set(x - 3 + k * 2, 6.5, 1.5); st.rotation.x = .25; scene.add(st); }
    [-3.5, 3.5].forEach(dx => box(scene, .3, 6, .3, 0x5a3418, x + dx, 3, 3.2, .05));
    for (let k = 0; k < 10; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.42, 10, 8), M(pick([0xe63946, 0xffb703, 0x8ac926, 0xfb8500]))); f.position.set(x - 3 + (k % 5) * 1.4, 3.3, .8 + Math.floor(k / 5) * 1.2); f.castShadow = true; scene.add(f); f.userData = { x: f.position.x, z: f.position.z, a: r() * 6.3, v: 3 + r() * 5, up: 4 + r() * 6 }; fruit.push(f); }
  }
  return { sh, scene, fruit };
}
function plaza() {
  const { sh, scene } = town({ seed: 6, bunting: true });
  patch(scene, 0, 8, 40, 18, 0xe7dccb, .03);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6, 1.6, 28), M(0xbfc5cc)); base.position.set(0, .8, 8); base.castShadow = base.receiveShadow = true; scene.add(base);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, .2, 28), M(0x3fa9f5, { roughness: .1, emissive: 0x0a5a8a, emissiveIntensity: .3 })); water.position.set(0, 1.55, 8); scene.add(water);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.6, .8, 4, 12), M(0xbfc5cc)); col.position.set(0, 3.4, 8); scene.add(col);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(2, 1, .8, 20), M(0xbfc5cc)); bowl.position.set(0, 5.6, 8); scene.add(bowl);
  const drops = particles(scene, 40, 0xbfe9ff, .18, 8);
  const spray = (T) => drops.forEach(m => { const u = m.userData; const t = (T * .9 + u.b) % 1; m.position.set(Math.cos(u.a) * t * 4, 6 + t * 3 - 7 * t * t, 8 + Math.sin(u.a) * t * 4); });
  return { sh, scene, spray };
}
function petLine(scene, x0, z, n, seed = 1) {
  const r = rng(seed); const out = [];
  for (let i = 0; i < n; i++) {
    const k = i % 3; let a;
    if (k === 1) { a = cat(scene, { col: pick([0x8d8d8d, 0xf4a261, 0x222222, 0xffffff]) }); a.kind = 'cat'; }
    else { a = dog(scene, { col: pick([0xc68642, 0xf1e3c6, 0x6d4c41, 0x222222, 0xe9c46a]), ear: pick([0x7a4a24, 0x3a2a1a, 0xffffff]), s: .75 + r() * .35 }); a.kind = 'dog'; }
    a.g.position.set(x0 + i * 4, 0, z); out.push(a);
  }
  return out;
}

// ======================= SHOTS =======================
// 1. HOOK: dog chasing Grimm who runs with the ballot box
S(0, 1.6, () => {
  const { sh, scene } = town({ seed: 1 }); const camera = sh.camera;
  const gr = grimm('shock'); scene.add(gr.g); gr.g.rotation.y = Math.PI / 2; const bx = ballotBox(scene);
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff, tongue: true }); d.g.rotation.y = Math.PI / 2;
  const fb = flyingBallots(scene, 10, 2);
  return { ...sh, update(T) {
    const x = T * 14; gr.g.position.set(x, 0, 12); runPose(gr, T * 13); holdBox(gr, bx, true); d.g.position.set(x - 5.5 + Math.sin(T * 3) * .4, 0, 12.3); d.run(T); d.bark(T);
    fb(T * .8, { x: x - 1, y: 9, z: 12 });
    look(camera, x + 9, 3.2, 22, x - 1.5, 4.2, 12, .1, T); sh.focus(x, 0, 12);
    return { popups: P(T, .05, 'STOLEN VOTES?!', '#ffd166', .13, true), punch: 0, speed: .6, vignette: .2 };
  } };
});
S(1.6, 2.64, () => {
  const { sh, scene } = town({ seed: 2 }); const camera = sh.camera;
  const gr = grimm('shock'); scene.add(gr.g); gr.g.rotation.y = Math.PI / 2; const bx = ballotBox(scene);
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff, tongue: true }); d.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const x = T * 14; gr.g.position.set(x, 0, 12); runPose(gr, T * 13); holdBox(gr, bx, true); d.g.position.set(x - 4.2, 0, 12); d.run(T * 1.2);
    look(camera, x - 13, 4, 24, x - 2.5, 3.6, 12, .06, T); sh.focus(x, 0, 12);
    return { popups: P(T, 1.65, 'BALLOT BOX!', '#3a86ff', .13, true), punch: 1.6, speed: .6 };
  } };
});
// 2. ...wait till you see who wins – stage with two podiums and a '?'
S(2.64, 4.4, () => {
  const H = townHall(); const { sh, scene } = H; const camera = sh.camera; H.doors(0);
  const q = textSprite('?', '#ffd166', 4, 128); scene.add(q);
  const sb = scoreboard(scene, 9, 4.5); sb.position.set(0, 9.5, 8); sb.set([['ROSIE', '?', '#3a86ff'], ['GRIMM', '?', '#ef476f']]);
  return { ...sh, update(T) {
    q.position.set(0, 14.5 + Math.sin(T * 4) * .4, 9); q.material.rotation = Math.sin(T * 5) * .2;
    const k = ease(seg(T, 2.64, 4.4)); look(camera, lerp(-6, 0, k), lerp(5, 8, k), lerp(34, 26, k), 0, 9.5, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 3.44, 'WHO WINS?!', '#ffffff', .13, true), punch: 3.44, vignette: .35 };
  } };
});
S(4.4, 5.6, () => {
  const H = townHall(); const { sh, scene } = H; const camera = sh.camera; H.doors(0);
  const crowd = petLine(scene, -14, 12, 8, 4);
  const conf = confettiSystem(scene, 60, new THREE.Vector3(0, 14, 8));
  return { ...sh, update(T) {
    crowd.forEach((a, i) => { if (a.kind === 'dog') { a.idle(T + i); a.g.position.y = Math.abs(Math.sin(T * 7 + i)) * 1.2; } a.g.rotation.y = Math.PI; }); conf(T - 4.5);
    const k = ease(seg(T, 4.4, 5.6)); look(camera, lerp(4, -2, k), 6, lerp(28, 30, k), 0, 6, 4, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 4.45, 'ELECTION!', '#ef476f', .13, true), punch: 4.92 };
  } };
});
// 3. In a town where pets can vote – dog drops a ballot into the box
S(5.6, 7.84, () => {
  const { sh, scene } = town({ seed: 3 }); const camera = sh.camera;
  const bx = ballotBox(scene); bx.position.set(0, 0, 6); const tbl = box(scene, 5, .4, 3.4, 0x8d5a2b, 0, 2.6, 6, .1); bx.position.y = 2.8;
  [[-2.2, -1.4], [2.2, -1.4], [-2.2, 1.4], [2.2, 1.4]].forEach(([x, z]) => box(scene, .3, 2.6, .3, 0x5a3418, x, 1.3, 6 + z, .05));
  const d = dog(scene, { col: 0xe9c46a, ear: 0x7a4a24 }); d.g.position.set(0, 0, 9.4); d.g.rotation.y = Math.PI;
  const b = ballot(scene);
  const line = petLine(scene, -14, 14, 8, 7);
  return { ...sh, update(T) {
    d.idle(T); d.body.rotation.x = -.5 * seg(T, 5.8, 6.3); d.body.position.y = 2.1 + 1.6 * seg(T, 5.8, 6.3);
    const u = seg(T, 6.4, 7.0); b.position.set(0, lerp(5.4, 4.6, u), lerp(8.3, 6, u)); b.rotation.set(Math.PI / 2 * u, 0, 0); b.visible = u < .98;
    line.forEach((a, i) => { a.g.rotation.y = -Math.PI / 2; if (a.kind === 'dog') a.idle(T + i); });
    const k = ease(seg(T, 5.6, 7.84)); look(camera, lerp(9, 5, k), lerp(9, 7, k), lerp(20, 16, k), 0, 4.5, 7, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 6.48, 'PETS CAN VOTE!', '#ffd166', .13, true), punch: 6.48, flash: T > 7.0 ? .3 * Math.exp(-(T - 7.0) * 6) : 0 };
  } };
});
// 4. every dog, every cat
S(7.84, 9.52, () => {
  const { sh, scene } = town({ seed: 4 }); const camera = sh.camera;
  const d = dog(scene, { col: 0x6d4c41, ear: 0x3a2a1a, tongue: true }); d.g.position.set(-3, 0, 8); const b1 = ballot(scene);
  const c = cat(scene, { col: 0xf4a261 }); c.g.position.set(3, 0, 8); const b2 = ballot(scene);
  return { ...sh, update(T) {
    d.idle(T); d.bark(T); b1.position.set(-3, 3.7 + Math.sin(T * 6) * .1, 10.7); b1.rotation.set(1.3, 0, 0);
    c.body.position.y = 1.3 + Math.abs(Math.sin(T * 5)) * .2; b2.position.set(3, 1.0, 10.2); b2.rotation.set(1.3, 0, .1);
    const k = ease(seg(T, 7.84, 9.52)); const tx = lerp(-3, 3, ease(seg(T, 8.4, 9.1))); look(camera, tx + lerp(1, -1, k), 4, 17, tx, 2.6, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: [...P(T, 8.16, 'EVERY DOG...', '#ffffff', .13, true, .84), ...P(T, 9.0, 'EVERY CAT!', '#f4a261', .13, true)], punch: T > 9 ? 9.0 : 7.84 };
  } };
});
// 5. even every goldfish
S(9.52, 11.92, () => {
  const sh = makeShell({ sky: 0xfff1e0, fog: null, sun: 1.4, hemi: 1.5, shadowSize: 20 }); const { scene } = sh; const camera = sh.camera;
  room(scene, 30, 24, 12, 0xbde0fe, M(0xe9c46a, { roughness: .9 }));
  box(scene, 8, .4, 5, 0x7a4a24, 0, 3, 0, .1); [[-3.6, -2], [3.6, -2], [-3.6, 2], [3.6, 2]].forEach(([x, z]) => box(scene, .3, 3, .3, 0x5a3418, x, 1.5, z, .05));
  const fb = fishBowl(scene); fb.g.position.set(0, 3.2, 0); const b = ballot(scene); const bx = ballotBox(scene); bx.position.set(3.4, 3.2, 1); bx.scale.setScalar(.6);
  return { ...sh, update(T) {
    fb.fish.position.set(Math.sin(T * 2) * .8, 2.0 + Math.sin(T * 3) * .2, 0); fb.fish.rotation.y = Math.cos(T * 2) > 0 ? 0 : Math.PI; fb.tl.rotation.y = Math.sin(T * 14) * .5;
    const u = seg(T, 10.6, 11.4); b.position.set(lerp(0, 3.4, u), 6.6 + Math.sin(u * Math.PI) * 1.5, lerp(0, 1, u)); b.rotation.set(0, u * 4, 0); b.visible = u < .98;
    const k = ease(seg(T, 9.52, 11.92)); look(camera, lerp(-2, 2, k), lerp(7, 6.5, k), lerp(11, 9, k), .8, 5.2, 0, 0, T); sh.focus(0, 3, 0);
    return { popups: P(T, 10.24, 'EVEN GOLDFISH!', '#ff8c1a', .13, true), punch: 10.24, flash: T > 11.4 ? .3 * Math.exp(-(T - 11.4) * 6) : 0 };
  } };
});
// 6. way more pets than people
S(11.92, 14.1, () => {
  const { sh, scene } = town({ seed: 5 }); const camera = sh.camera;
  const pets = []; const r = rng(21);
  for (let i = 0; i < 34; i++) { const a = i % 4 === 1 ? cat(scene, { col: pick([0x8d8d8d, 0xf4a261, 0x222222, 0xffffff]) }) : dog(scene, { col: pick([0xc68642, 0xf1e3c6, 0x6d4c41, 0x222222, 0xe9c46a]), s: .7 + r() * .4 }); a.g.position.set(-24 + (i % 12) * 4.2 + r(), 0, 4 + Math.floor(i / 12) * 4 + r()); a.g.rotation.y = Math.PI / 2 + (r() - .5) * .6; a.isDog = i % 4 !== 1; pets.push(a); }
  const p = randomChar('shock', { shirt: 0x8338ec }); p.g.position.set(0, 0, 9); scene.add(p.g);
  const cnt = textSprite('1 HUMAN', '#ffffff', 1.0, 384); scene.add(cnt);
  return { ...sh, update(T) {
    pets.forEach((a, i) => { if (a.isDog) a.run(T + i * .3, .6); a.g.position.x += .05; }); flailPose(p, T, .4); cnt.position.set(0, 7.8, 9); cnt.visible = T > 13.2;
    const k = ease(seg(T, 11.92, 14.1)); look(camera, lerp(-6, 6, k), lerp(16, 12, k), lerp(30, 26, k), 0, 2, 8, .03, T); sh.focus(0, 0, 8);
    return { popups: P(T, 12.48, 'MORE PETS THAN PEOPLE!', '#ffd166', .13, true), punch: 13.44 };
  } };
});
// 7. Dogs vote for whoever throws the best ball
S(14.1, 16.5, () => {
  const { sh, scene } = town({ seed: 6 }); const camera = sh.camera;
  const c = randomChar('grin', { shirt: 0x06d6a0, hair: 'side' }); c.g.position.set(-6, 0, 9); c.g.rotation.y = Math.PI / 2; scene.add(c.g);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 10), M(0xc6ff3a)); ball.castShadow = true; scene.add(ball);
  const ds = [0, 1, 2].map(i => { const d = dog(scene, { col: [0xc68642, 0xf1e3c6, 0x222222][i], tongue: true, s: .8 }); d.g.position.set(4 + i * 3, 0, 7 + i * 2); d.g.rotation.y = -Math.PI / 2; return d; });
  return { ...sh, update(T) {
    const ph = seg(T, 14.4, 14.8); throwPose(c, T, ph);
    const u = seg(T, 14.7, 15.9); ball.position.set(lerp(-5, 9, u), 6 + Math.sin(u * Math.PI) * 6, 9);
    ds.forEach((d, i) => { const j = seg(T, 15.5 + i * .1, 16.2 + i * .1); d.g.position.y = Math.sin(j * Math.PI) * 5; d.run(T, j > 0 && j < 1 ? .3 : 1); d.g.rotation.x = -.3 * Math.sin(j * Math.PI); });
    const k = ease(seg(T, 14.1, 16.5)); look(camera, lerp(-4, 4, k), 6, 19, lerp(-2, 6, k), 4.5, 8, 0, T); sh.focus(2, 0, 8);
    return { popups: P(T, 15.2, 'BEST BALL WINS!', '#c6ff3a', .13, true), punch: 15.6 };
  } };
});
// 8. Cats just sleep on the ballot
S(16.5, 18.36, () => {
  const sh = makeShell({ sky: 0xfff1e0, fog: null, sun: 1.4, hemi: 1.5, shadowSize: 20 }); const { scene } = sh; const camera = sh.camera;
  room(scene, 30, 24, 12, 0xffd6e0, M(0xb5835a, { roughness: .9 }));
  const paper = new THREE.Mesh(new THREE.BoxGeometry(6, .08, 3), [M(0xffffff), M(0xffffff), new THREE.MeshStandardMaterial({ map: ballotTex }), M(0xffffff), M(0xffffff), M(0xffffff)]); paper.position.set(0, .05, 0); paper.receiveShadow = true; scene.add(paper);
  const c = cat(scene, { col: 0x8d8d8d, s: 1.1 }); c.g.position.set(0, 0, 0); c.g.rotation.y = .4; c.body.position.y = .9;
  const zs = [0, 1, 2].map(i => { const z = textSprite('Z', '#ffffff', 1, 128); scene.add(z); return z; });
  return { ...sh, update(T) {
    c.body.scale.y = 1 + Math.sin(T * 2.5) * .05; c.head.rotation.x = .3;
    zs.forEach((z, i) => { const u = (T * .6 + i / 3) % 1; z.position.set(1 + u * 2, 3 + u * 3, 1); z.material.opacity = 1 - u; z.scale.setScalar(.6 + u); });
    const k = ease(seg(T, 16.5, 18.36)); look(camera, lerp(5, 2, k), lerp(5, 4, k), lerp(8, 6.5, k), 0, 1.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 16.6, 'CATS: ZZZ...', '#ffffff', .13, true), punch: 16.5, vignette: .25 };
  } };
});
// 9. Hamsters vote for the biggest wheel
S(18.36, 20.45, () => {
  const sh = makeShell({ sky: 0xd8f3dc, fog: null, sun: 1.6, hemi: 1.5, shadowSize: 20 }); const { scene } = sh; const camera = sh.camera;
  room(scene, 50, 70, 18, 0xb7e4c7, M(0xf1e3c6, { roughness: .9 }));
  const w1 = hamsterWheel(scene); w1.g.position.set(-3, 0, 2); w1.g.scale.setScalar(.5);
  const w2 = hamsterWheel(scene); w2.g.position.set(3.5, 0, -3); w2.g.scale.setScalar(1.2);
  const s1 = sign('VOTE ME', 4, 1.4, '#ffd166', '#264653'); s1.position.set(3.5, 12.4, -3.5); scene.add(s1);
  return { ...sh, update(T) {
    w1.wheel.rotation.z = T * 2; w2.wheel.rotation.z = T * 4; w1.h.position.y = 1.0 + Math.abs(Math.sin(T * 10)) * .2; w2.h.position.y = 1.0 + Math.abs(Math.sin(T * 14)) * .3;
    const k = ease(seg(T, 18.36, 20.45)); look(camera, lerp(1, 4, k), 5.5, lerp(18, 15, k), 3.5, 4.8, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 19.32, 'BIGGEST WHEEL!', '#ef476f', .13, true), punch: 19.32 };
  } };
});
// 10. CTA comment – Rosie and Biscuit point at viewer
S(20.45, 22.9, () => {
  const { sh, scene } = town({ seed: 7 }); const camera = sh.camera;
  const r = rosie('grin'); r.g.position.set(-1.6, 0, 6); scene.add(r.g);
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff, tongue: true }); d.g.position.set(2.4, 0, 6.5);
  return { ...sh, update(T) {
    pointPose(r, T); d.sit(T); d.bark(T);
    if (T < 21.7) { const u = seg(T, 20.45, 21.7); look(camera, lerp(1.4, .6, u), 5.2, lerp(23, 21, u), .4, 4.6, 6); } else { const u = seg(T, 21.7, 22.9); look(camera, lerp(-2, -1.2, u), 4.8, lerp(21, 20, u), .4, 4.4, 6); }
    sh.focus(0, 0, 6);
    return { popups: P(T, 20.5, 'WOOF?', '#ffffff', .13, true), cta: { kind: 'comment', t0: 20.52, text: 'COMMENT "WOOF"', sub: 'would your pet vote?' }, punch: 21.7 };
  } };
});
// 11. Today is election day
S(22.9, 24.55, () => {
  const H = townHall({ seed: 2 }); const { sh, scene } = H; const camera = sh.camera; H.doors(1);
  const crowd = petLine(scene, -16, 13, 9, 11); const ppl = [0, 1, 2, 3].map(i => { const c = randomChar('happy'); c.g.position.set(-10 + i * 7, 0, 17); c.g.rotation.y = Math.PI; scene.add(c.g); return c; });
  const conf = confettiSystem(scene, 70, new THREE.Vector3(0, 16, 10));
  const banner = sign('ELECTION DAY!', 16, 3, '#ef476f', '#ffffff'); banner.position.set(0, 18.4, 3); scene.add(banner);
  return { ...sh, update(T) {
    crowd.forEach((a, i) => { a.g.rotation.y = Math.PI; if (a.kind === 'dog') a.idle(T + i); }); ppl.forEach((c, i) => cheerPose(c, T + i)); conf(T - 23.0);
    const k = ease(seg(T, 22.9, 24.55)); look(camera, lerp(-10, 6, k), lerp(14, 10, k), 40, 0, 10, 4, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 23.36, 'ELECTION DAY!', '#ffd166', .13, true), punch: 22.9 };
  } };
});
// 12. Rosie wants to be mayor – podium
S(24.55, 26.15, () => {
  const H = townHall({ seed: 4 }); const { sh, scene } = H; const camera = sh.camera; H.doors(0);
  const pod = new THREE.Group(); pod.position.set(0, 0, 9); scene.add(pod); box(pod, 4, 2.6, 2.4, 0x3a86ff, 0, 1.3, 0, .2); const ps = sign('ROSIE', 3.4, 1.3, '#ffffff', '#3a86ff'); ps.position.set(0, 1.4, 1.25); pod.add(ps);
  const r = rosie('grin'); r.g.position.set(0, 0, 7.4); scene.add(r.g);
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff, tongue: true }); d.g.position.set(4, 0, 9.4); d.g.rotation.y = -.4;
  return { ...sh, update(T) {
    resetPose(r); r.armR.rotation.z = 2.5 + Math.sin(T * 10) * .2; r.armL.rotation.x = -.4; d.sit(T);
    const k = easeOut(seg(T, 24.55, 26.15)); look(camera, lerp(5, 2, k), lerp(5, 6, k), lerp(26, 18, k), 0, 6, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 24.6, 'ROSIE FOR MAYOR!', '#3a86ff', .13, true), punch: 24.56 };
  } };
});
// 13. throws a ball for every dog
S(26.15, 28.45, () => {
  const { sh, scene } = town({ seed: 8 }); const camera = sh.camera;
  const r = rosie('grin'); r.g.position.set(-8, 0, 9); r.g.rotation.y = Math.PI / 2; scene.add(r.g);
  const balls = []; for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 8), M(pick([0xc6ff3a, 0xef476f, 0x3a86ff, 0xffd166]))); b.castShadow = true; scene.add(b); balls.push(b); }
  const ds = []; for (let i = 0; i < 8; i++) { const d = dog(scene, { col: pick([0xc68642, 0xf1e3c6, 0x6d4c41, 0x222222, 0xe9c46a]), s: .7, tongue: true }); d.g.position.set(0 + (i % 4) * 4, 0, 4 + Math.floor(i / 4) * 7); d.g.rotation.y = -Math.PI / 2; ds.push(d); }
  return { ...sh, update(T) {
    const cyc = ((T - 26.15) * 3.2) % 1; throwPose(r, T, cyc);
    balls.forEach((b, i) => { const u = clamp((T - 26.3 - i * .25) / .9); b.visible = u > 0 && u < 1; b.position.set(lerp(-7, ds[i].g.position.x, u), 6 + Math.sin(u * Math.PI) * 5, lerp(9, ds[i].g.position.z, u)); });
    ds.forEach((d, i) => { const j = clamp((T - 26.3 - i * .25 - .6) / .6); d.g.position.y = Math.sin(j * Math.PI) * 4; d.run(T + i, .7); });
    const k = ease(seg(T, 26.15, 28.45)); look(camera, lerp(-14, -10, k), 9, lerp(26, 30, k), lerp(-2, 4, k), 3, 8, .02, T); sh.focus(2, 0, 8);
    return { popups: P(T, 26.5, 'A BALL FOR EVERY DOG!', '#c6ff3a', .13, true), punch: 27.4 };
  } };
});
// 14. But Mister Grimm hates pets
S(28.45, 30.5, () => {
  const { sh, scene } = town({ seed: 9, sky: 0x9aa7b8 }); const camera = sh.camera;
  const g = grimm('angry'); g.g.position.set(0, 0, 7); scene.add(g.g);
  const thunder = textSprite('⚡', '#ffd166', 2.5, 128); scene.add(thunder);
  return { ...sh, update(T) {
    idlePose(g, T, .2); g.armL.rotation.z = -.4; g.armR.rotation.z = .4; g.armL.rotation.x = -.6; g.armR.rotation.x = -.6;
    thunder.position.set(3, 9, 7); thunder.visible = T > 29.0 && Math.sin(T * 20) > 0;
    const u = easeOut(seg(T, 28.45, 29.2)); look(camera, 0, lerp(3, 4, u), lerp(20, 12, u), 0, 5.6, 7, .05 * (1 - u), T); sh.focus(0, 0, 7);
    return { popups: [...P(T, 28.6, 'MR. GRIMM', '#ef476f', .13, true, 1.2), ...P(T, 29.84, 'HATES PETS!', '#ffffff', .13, true)], punch: T > 29.84 ? 29.84 : 28.45, vignette: .45, flash: T > 29 ? .2 * Math.max(0, Math.sin(T * 20)) * Math.exp(-(T - 29) * 3) : 0 };
  } };
});
// 15. ban dog parks...
S(30.5, 32.3, () => {
  const { sh, scene } = town({ seed: 10, sky: 0x9aa7b8 }); const camera = sh.camera;
  patch(scene, 0, 8, 16, 10, 0x5bbf4a, .03); const ps = sign('DOG PARK', 5, 1.6, '#06d6a0', '#ffffff'); ps.position.set(-4, 5, 5); scene.add(ps); box(scene, .3, 4, .3, 0x5a3418, -4, 2, 4.8, .05);
  const ban = sign('CLOSED', 5, 1.6, '#d62828', '#ffffff'); scene.add(ban);
  const g = grimm('angry'); g.g.position.set(2, 0, 8); g.g.rotation.y = -.5; scene.add(g.g);
  const ds = [0, 1].map(i => { const d = dog(scene, { col: [0xe9c46a, 0x6d4c41][i], s: .7 }); d.g.position.set(-2 + i * 3, 0, 10); return d; });
  return { ...sh, update(T) {
    pointPose(g, T); g.armR.rotation.x = -1.2 + Math.sin(T * 14) * .3;
    const u = seg(T, 31.0, 31.3); ban.position.set(-4, lerp(12, 5, easeIn(u)), 5.25); ban.rotation.z = -.15 * u;
    ds.forEach((d, i) => { if (T > 31.3) { d.run(T + i, .8); d.g.rotation.y = Math.PI * .8; d.g.position.x -= 0; } else { d.idle(T); } });
    const k = ease(seg(T, 30.5, 32.3)); look(camera, lerp(4, 0, k), 6, lerp(22, 19, k), -.5, 4.5, 7, 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 31.04, 'NO DOG PARKS!', '#ef476f', .13, true), punch: 31.3 };
  } };
});
// ...and tre– treats
S(32.3, 33.8, () => {
  const sh = makeShell({ sky: 0xfff1e0, fog: null, sun: 1.4, hemi: 1.5, shadowSize: 20 }); const { scene } = sh; const camera = sh.camera;
  room(scene, 30, 24, 12, 0xffe5b4, M(0xe9c46a, { roughness: .9 }));
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 3.6, 20), new THREE.MeshStandardMaterial({ color: 0xdff6ff, transparent: true, opacity: .45 })); jar.position.set(0, 1.8, 0); scene.add(jar);
  const lbl = sign('TREATS', 3, 1, '#ffd166', '#7a4a24'); lbl.position.set(0, 2.4, 1.85); scene.add(lbl);
  const bones = []; for (let i = 0; i < 9; i++) { const b = new THREE.Group(); box(b, 1.2, .3, .3, 0xf1e3c6, 0, 0, 0, .1); box(b, .3, .55, .55, 0xf1e3c6, -.6, 0, 0, .15); box(b, .3, .55, .55, 0xf1e3c6, .6, 0, 0, .15); b.position.set((i % 3 - 1) * .9, .6 + Math.floor(i / 3) * .7, (i % 2) * .4 - .2); b.rotation.y = i; scene.add(b); bones.push(b); }
  const stamp = new THREE.Group(); scene.add(stamp); box(stamp, 2.4, .8, 2.4, 0xd62828, 0, 0, 0, .1); box(stamp, .5, 2, .5, 0x5a3418, 0, 1.4, 0, .1);
  const sp = textSprite('BANNED', '#ef476f', 1.4, 384); scene.add(sp);
  return { ...sh, update(T) {
    const u = seg(T, 32.6, 32.85); stamp.position.set(0, lerp(9, 4.0, easeIn(u)), 0); jar.scale.y = T > 32.85 ? .9 : 1; sp.visible = false;
    const k = ease(seg(T, 32.3, 33.8)); look(camera, lerp(-3, 3, k), 5, lerp(10, 9, k), 0, 2.6, 0, T > 32.85 && T < 33.1 ? .25 : 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 32.76, 'NO TREATS!', '#ffd166', .13, true), punch: 32.85 };
  } };
});
// 16. When Grimm sees he is losing – scoreboard
S(33.8, 35.5, () => {
  const I = hallInside(); const { sh, scene, sb } = I; const camera = sh.camera;
  const g = grimm('shock'); g.g.position.set(3, 0, 4); g.g.rotation.y = Math.PI * .9; scene.add(g.g);
  const bx = ballotBox(scene); bx.position.set(-2, 3.65, 0);
  return { ...sh, update(T) {
    const n = Math.floor(lerp(120, 999, seg(T, 33.8, 35.2))); sb.set([['ROSIE', n, '#3a86ff'], ['GRIMM', 2, '#ef476f']]);
    idlePose(g, T, .2); g.head.rotation.x = -.3;
    const k = ease(seg(T, 33.8, 35.5)); look(camera, lerp(6, 4, k), lerp(5, 6.5, k), lerp(14, 11, k), lerp(0, 1, k), lerp(5.5, 6.2, k), -6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 35.0, 'HE IS LOSING!', '#ef476f', .13, true), punch: 35.0 };
  } };
});
// 17. grabs the ballot box and runs
S(35.5, 37.66, () => {
  const I = hallInside(); const { sh, scene, sb } = I; const camera = sh.camera; sb.set([['ROSIE', 999, '#3a86ff'], ['GRIMM', 2, '#ef476f']]);
  const g = grimm('grin'); scene.add(g.g); const bx = ballotBox(scene);
  return { ...sh, update(T) {
    if (T < 36.2) { g.g.position.set(1.5, 0, 3.6); g.g.rotation.y = Math.PI; idlePose(g, T, .2); bx.position.set(1.5, 3.65, 1.0); bx.rotation.set(0, 0, 0); if (T > 35.9) holdBox(g, bx); }
    else { const u = seg(T, 36.2, 37.66); g.g.position.set(lerp(1.5, 12, u), 0, lerp(3.6, 9, u)); g.g.rotation.y = Math.PI * .3; runPose(g, T * 13); holdBox(g, bx, true); }
    const k = ease(seg(T, 35.5, 37.66)); look(camera, lerp(-4, -2, k), 6, 19, g.g.position.x, 4.5, g.g.position.z - 1, T > 36.24 ? .05 : 0, T); sh.focus(2, 0, 3);
    return { popups: [...P(T, 35.76, 'GRAB!', '#ffffff', .13, true, .5), ...P(T, 36.3, 'HE STOLE THE VOTES!', '#ef476f', .13, true)], punch: T > 36.3 ? 36.3 : 35.76, speed: T > 36.2 ? .4 : 0 };
  } };
});
// 18. But Rosie's dog Biscuit is faster
S(37.66, 39.9, () => {
  const { sh, scene } = town({ seed: 11 }); const camera = sh.camera;
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff }); d.g.position.set(0, 0, 9);
  const name = textSprite('BISCUIT', '#ffd166', 1.2, 384); scene.add(name);
  return { ...sh, update(T) {
    if (T < 39.0) { d.idle(T); d.ears.forEach(e => e.rotation.x = -.5); d.g.rotation.y = 0; d.bark(T); }
    else { d.run(T, 1); const u = seg(T, 39.0, 39.9); d.g.rotation.y = Math.PI / 2; d.g.position.set(u * u * 14, 0, 9); }
    name.position.set(0, 6.4, 9); name.visible = T > 38.5 && T < 39.1;
    const k = easeOut(seg(T, 37.66, 38.6)); look(camera, d.g.position.x * .5, lerp(5, 3.6, k), lerp(28, 19, k), d.g.position.x + 1.5, 3.0, 9, T > 39 ? .08 : 0, T); sh.focus(0, 0, 9);
    return { popups: [...P(T, 38.48, 'BISCUIT!', '#ffd166', .13, true, .62), ...P(T, 39.12, 'FASTER!', '#ffffff', .13, true)], punch: T > 39.12 ? 39.12 : 38.48, speed: T > 39 ? .6 : 0 };
  } };
});
// 19. chases Grimm through the market
S(39.9, 41.6, () => {
  const Mk = market(); const { sh, scene, fruit } = Mk; const camera = sh.camera;
  const g = grimm('shock'); g.g.rotation.y = Math.PI / 2; scene.add(g.g); const bx = ballotBox(scene);
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff, tongue: true }); d.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const x = -36 + (T - 39.9) * 14; g.g.position.set(x, 0, 6); runPose(g, T * 13); holdBox(g, bx, true); d.g.position.set(x - 6, 0, 6.3); d.run(T);
    fruit.forEach(f => { const hitT = 39.9 + (f.userData.x + 36) / 14; const t = T - hitT; if (t > 0) { const u = f.userData; f.position.set(u.x + Math.cos(u.a) * u.v * t, Math.max(.4, 3.3 + u.up * t - 9 * t * t), u.z + 2 + Math.abs(Math.sin(u.a)) * u.v * t); } });
    look(camera, x + 4, 4, 20, x - 1, 3.5, 5, .06, T); sh.focus(x, 0, 6);
    return { popups: P(T, 41.24, 'THE MARKET!', '#fb8500', .13, true), punch: 39.9, speed: .5 };
  } };
});
// 20. jumps over the fountain
S(41.6, 42.62, () => {
  const Pz = plaza(); const { sh, scene } = Pz; const camera = sh.camera;
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff, tongue: true }); d.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    Pz.spray(T); const u = seg(T, 41.6, 42.62); d.g.position.set(lerp(-10, 10, u), Math.max(0, Math.sin(clamp((u - .15) / .7) * Math.PI) * 8), 8); d.run(T, u > .15 && u < .85 ? .3 : 1); d.g.rotation.z = lerp(.3, -.3, u) * (u > .15 && u < .85 ? 1 : 0);
    look(camera, lerp(-2, 2, u), 3, 24, d.g.position.x * .6, 5, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 41.84, 'JUMP!', '#90e0ef', .13, true), punch: 41.84, speed: .4 };
  } };
});
// 21. and bites his pants!
S(42.62, 44.22, () => {
  const { sh, scene } = town({ seed: 12 }); const camera = sh.camera;
  const g = grimm('shock'); g.g.rotation.y = Math.PI / 2; scene.add(g.g); const bx = ballotBox(scene);
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff }); d.g.rotation.y = Math.PI / 2;
  const chomp = textSprite('CHOMP!', '#ffffff', 1.0, 384); scene.add(chomp);
  return { ...sh, update(T) {
    const x = (T - 42.62) * 6; g.g.position.set(x, 0, 9); runPose(g, T * 12, .7); holdBox(g, bx, true);
    const bite = T > 43.3; d.g.position.set(bite ? x - 2.6 : lerp(x - 6, x - 2.6, seg(T, 42.62, 43.3)), bite ? 1.2 : 0, 9); if (bite) { d.legs.forEach((l, i) => l.rotation.x = Math.sin(T * 20 + i) * .6); d.body.rotation.z = Math.sin(T * 25) * .2; d.g.rotation.x = -.2; } else d.run(T);
    chomp.position.set(x - 1.5, 6, 10); chomp.visible = bite && T < 44;
    look(camera, x + 2, 3.8, 20, x - 1.5, 3.4, 9, bite ? .08 : .03, T); sh.focus(x, 0, 9);
    return { popups: P(T, 43.36, 'BITES HIS PANTS!', '#ffd166', .13, true), punch: 43.36 };
  } };
});
// 22. CTA follow – Grimm drags the dog along
S(44.22, 47.12, () => {
  const { sh, scene } = town({ seed: 13 }); const camera = sh.camera;
  const g = grimm('shock'); g.g.rotation.y = Math.PI / 2; scene.add(g.g); const bx = ballotBox(scene);
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff }); d.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const x = (T - 44.22) * 9; g.g.position.set(x, 0, 11); runPose(g, T * 12, .8); holdBox(g, bx, true);
    d.g.position.set(x - 2.6, 1.0 + Math.abs(Math.sin(T * 12)) * .5, 11); d.legs.forEach((l, i) => l.rotation.x = Math.sin(T * 20 + i) * .7); d.g.rotation.x = -.25; d.tail.rotation.y = Math.sin(T * 20) * .8;
    if (T < 45.7) look(camera, x + 6, 4, 22, x - 1, 4, 11, .03, T); else look(camera, x - 8, 5, 20, x, 4, 11, .03, T);
    sh.focus(x, 0, 11);
    return { popups: P(T, 44.26, 'HE WON\'T LET GO!', '#ffffff', .13, true, 1.4), cta: { kind: 'follow', t0: 44.28, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 45.7, speed: .4 };
  } };
});
// 23. Grimm trips
S(47.12, 48.36, () => {
  const { sh, scene } = town({ seed: 14 }); const camera = sh.camera;
  const g = grimm('shock'); g.g.rotation.y = Math.PI / 2; const wr = new THREE.Group(); wr.add(g.g); scene.add(wr);
  const bx = ballotBox(scene);
  return { ...sh, update(T) {
    const u = seg(T, 47.3, 47.8); wr.position.set(lerp(-6, 2, seg(T, 47.12, 47.8)), 0, 9); if (u <= 0) { runPose(g, T * 12); } else { resetPose(g); g.armL.rotation.x = -2.8; g.armR.rotation.x = -2.8; wr.rotation.z = -Math.PI / 2 * easeIn(u); wr.position.y = u * .9; }
    bx.position.set(wr.position.x + 3, 7 + seg(T, 47.5, 48.36) * 6, 9); bx.rotation.set(T * 4, 0, T * 3);
    const k = ease(seg(T, 47.12, 48.36)); look(camera, lerp(0, 3, k), 4, 23, lerp(0, 4, k), 3, 9, T > 47.8 ? .2 * Math.exp(-(T - 47.8) * 5) : 0, T); sh.focus(0, 0, 9);
    return { popups: P(T, 47.44, 'TRIP!', '#ef476f', .13, true), punch: 47.8, flash: T > 47.8 ? .3 * Math.exp(-(T - 47.8) * 6) : 0 };
  } };
});
// 24. the box flies through the air
S(48.36, 49.62, () => {
  const sh = makeShell({ sky: 0x8fd3ff, fog: [100, 600] }); const { scene } = sh; const camera = sh.camera;
  for (let i = 0; i < 8; i++) { const g = new THREE.Group(); g.position.set((i - 4) * 14, -4 + (i % 3) * 6, -20 - (i % 2) * 20); scene.add(g); [[0, 0, 0, 4], [4, -1, 1, 3], [-4, -1, 0, 3]].forEach(([a, b, c, rr]) => { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(rr, 1), M(0xffffff, { flatShading: true, emissive: 0xffffff, emissiveIntensity: .25 })); k.position.set(a, b, c); g.add(k); }); }
  const bx = ballotBox(scene); const fb = flyingBallots(scene, 24, 8);
  return { ...sh, update(T) {
    const t = T - 48.36; bx.position.set(t * 2, 2 + t * 2, 0); bx.rotation.set(T * 3, T * 2, T * 4); fb(t * .9, { x: 0, y: 3, z: 0 });
    look(camera, -6 + t * 2, 0, 12, t * 2, 3 + t, 0, .04, T); sh.focus(0, 0, 0);
    return { popups: P(T, 48.4, 'FLYING VOTES!', '#ffffff', .13, true), punch: 48.36, speed: .5 };
  } };
});
// 25. Biscuit catches it in his mouth
S(49.62, 51.58, () => {
  const { sh, scene } = town({ seed: 15 }); const camera = sh.camera;
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff }); d.g.rotation.y = Math.PI / 2; const bx = ballotBox(scene); bx.scale.setScalar(.75);
  return { ...sh, update(T) {
    const j = seg(T, 49.7, 50.5); const ju = Math.sin(j * Math.PI); d.g.position.set(lerp(-6, 0, seg(T, 49.62, 50.3)), ju * 6, 9); d.g.rotation.x = -.4 * ju; if (j <= 0 || j >= 1) d.run(T, j >= 1 ? 0 : 1); else d.run(T, .2);
    if (T < 50.1) { const u = seg(T, 49.62, 50.1); bx.position.set(lerp(6, 1.6, u), lerp(14, 8.8, u), 9); bx.rotation.set(T * 4, 0, T * 3); }
    else { d.g.updateMatrixWorld(true); const p = new THREE.Vector3(); d.head.localToWorld(p.set(0, -.5, 1.6)); bx.position.copy(p).add(new THREE.Vector3(0, -.8, 0)); bx.rotation.set(0, Math.PI / 2, 0); }
    if (T > 50.5) { d.idle(T); d.g.rotation.x = 0; }
    const k = ease(seg(T, 49.62, 51.58)); look(camera, lerp(4, 1, k), lerp(5, 4.5, k), lerp(25, 20, k), 0, lerp(6, 4, k), 9, 0, T); sh.focus(0, 0, 9);
    return { popups: P(T, 50.08, 'CAUGHT IT!', '#06d6a0', .13, true), punch: 50.1, flash: T > 50.1 ? .35 * Math.exp(-(T - 50.1) * 6) : 0 };
  } };
});
// 26. races back to town hall
S(51.58, 53.1, () => {
  const H = townHall({ seed: 5 }); const { sh, scene } = H; const camera = sh.camera; H.doors(.8);
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff }); d.g.rotation.y = Math.PI; const bx = ballotBox(scene); bx.scale.setScalar(.75);
  return { ...sh, update(T) {
    const u = seg(T, 51.58, 53.1); d.g.position.set(Math.sin(u * 3) * 3, 0, lerp(34, 14, u)); d.run(T); d.g.updateMatrixWorld(true); const p = new THREE.Vector3(); d.head.localToWorld(p.set(0, -.5, 1.6)); bx.position.copy(p).add(new THREE.Vector3(0, -.8, 0)); bx.rotation.set(0, d.g.rotation.y, 0);
    look(camera, 4, 4, d.g.position.z + 12, d.g.position.x, 5, d.g.position.z - 10, .04, T); sh.focus(0, 0, 10);
    return { popups: P(T, 52.48, 'TOWN HALL!', '#ffd166', .13, true), punch: 52.48, speed: .5 };
  } };
});
// 27. just before the doors close
S(53.1, 54.9, () => {
  const H = townHall({ seed: 6 }); const { sh, scene } = H; const camera = sh.camera;
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff }); d.g.rotation.y = Math.PI; const bx = ballotBox(scene); bx.scale.setScalar(.75);
  const sp = textSprite('SLAM!', '#ffffff', 1.0, 384); scene.add(sp);
  return { ...sh, update(T) {
    const c = seg(T, 53.2, 54.4); H.doors(lerp(1, 0, c));
    const u = seg(T, 53.1, 54.2); d.g.position.set(0, 1.6 * seg(T, 53.6, 53.8), lerp(16, 2, u)); d.run(T); d.g.updateMatrixWorld(true); const p = new THREE.Vector3(); d.head.localToWorld(p.set(0, -.5, 1.6)); bx.position.copy(p).add(new THREE.Vector3(0, -.8, 0)); bx.rotation.set(0, Math.PI, 0);
    d.g.visible = T < 54.25; bx.visible = d.g.visible; sp.position.set(0, 11, 8); sp.visible = T > 54.44;
    const k = ease(seg(T, 53.1, 54.9)); look(camera, lerp(-9, -6, k), 4, lerp(20, 22, k), 0, 5, 2, T > 54.4 ? .15 * Math.exp(-(T - 54.4) * 5) : 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 53.76, 'JUST IN TIME!', '#06d6a0', .13, true), punch: 54.44, speed: T < 54.3 ? .4 : 0 };
  } };
});
// 28. They count the votes... (whisper)
S(54.9, 56.5, () => {
  const I = hallInside(); const { sh, scene, sb } = I; const camera = sh.camera; sb.set([['???', '', '#ffd166'], ['', '', '#ffd166']]);
  const bx = ballotBox(scene); bx.position.set(-4, 3.65, 0); const pile = []; for (let i = 0; i < 40; i++) { const b = ballot(scene); pile.push(b); }
  const cs = [0, 1].map(i => { const c = randomChar('calm', { glasses: true, shirt: [0x8338ec, 0x16a085][i] }); c.g.position.set(-2 + i * 4, 0, -3.2); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    pile.forEach((b, i) => { const t = clamp((T - 54.9 - i * .035) / .4); b.position.set(lerp(-4, -1 + (i % 6) * .9, t), lerp(6, 3.7 + Math.floor(i / 6) * .06, t), lerp(0, (i % 3) * .6, t)); b.rotation.set(0, i * .7, 0); });
    cs.forEach((c, i) => { idlePose(c, T + i, .2); c.armR.rotation.x = -1 + Math.sin(T * 8 + i) * .3; c.head.rotation.x = .35; });
    const k = ease(seg(T, 54.9, 56.5)); look(camera, lerp(3, 1, k), lerp(8, 7, k), lerp(11, 8.5, k), 0, 3.7, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 55.2, 'COUNTING...', '#ffffff', .13, false), vignette: .55 };
  } };
});
// 29. almost every pet voted for... (paw ballots, drum roll)
S(56.5, 58.85, () => {
  const I = hallInside(); const { sh, scene, sb } = I; const camera = sh.camera;
  const r = rosie('shock'); r.g.position.set(-5, 0, 6); r.g.rotation.y = Math.PI * .85; scene.add(r.g);
  const g = grimm('shock'); g.g.position.set(5, 0, 6); g.g.rotation.y = -Math.PI * .85; scene.add(g.g);
  return { ...sh, update(T) {
    const n = Math.floor(lerp(0, 9999, seg(T, 56.6, 58.7))); sb.set([['???', n, '#ffd166'], ['', '', '#ffd166']]);
    idlePose(r, T, .2); idlePose(g, T, .2); r.head.rotation.y = 0; g.head.rotation.y = 0;
    const k = easeIn(seg(T, 56.5, 58.85)); look(camera, 0, lerp(5, 6.5, k), lerp(20, 4, k), 0, 6.2, -13.7, .02 + .04 * k, T); sh.focus(0, 0, 0);
    return { popups: P(T, 57.12, 'EVERY PET VOTED FOR...', '#ffd166', .13, false), vignette: .5 };
  } };
});
// 30. Biscuit! The dog is the new mayor!
S(58.85, 61.4, () => {
  const H = townHall({ seed: 7 }); const { sh, scene } = H; const camera = sh.camera; H.doors(1);
  const pod = new THREE.Group(); pod.position.set(0, 1.6, 7); scene.add(pod); box(pod, 4, 3, 2.4, 0xffd166, 0, 1.5, 0, .2);
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff, hat: true, sash: true, tongue: true }); d.g.position.set(0, 4.6, 6.6);
  const r = rosie('grin'); r.g.position.set(-5, 1.6, 7); scene.add(r.g);
  const g = grimm('shock'); g.g.position.set(5.5, 1.6, 7.5); g.g.rotation.y = -.4; scene.add(g.g);
  const crowd = petLine(scene, -16, 14, 9, 31);
  const conf = confettiSystem(scene, 90, new THREE.Vector3(0, 14, 8));
  const sb = scoreboard(scene, 9, 4.5); sb.position.set(0, 16.4, 4.6); sb.set([['BISCUIT', 9999, '#ffd166'], ['GRIMM', 2, '#ef476f']]);
  return { ...sh, update(T) {
    d.sit(T); d.bark(T); cheerPose(r, T); flailPose(g, T, .3); crowd.forEach((a, i) => { a.g.rotation.y = Math.PI; if (a.kind === 'dog') { a.idle(T + i); a.g.position.y = Math.abs(Math.sin(T * 7 + i)) * 1.0; } }); conf(T - 58.9);
    if (T < 60.0) { const u = easeOut(seg(T, 58.85, 59.4)); look(camera, 0, lerp(6, 7.5, u), lerp(24, 14, u), 0, 7.4, 6.6, .1 * (1 - u), T); } else { const u = ease(seg(T, 60.0, 61.4)); look(camera, lerp(-6, 4, u), 9, 28, 0, 9, 6, 0, T); }
    sh.focus(0, 0, 7);
    return { popups: [...P(T, 58.86, 'BISCUIT?!', '#ffd166', .13, true, 1.6), ...P(T, 60.48, 'NEW MAYOR!', '#ffffff', .13, true)], punch: T > 60.48 ? 60.48 : 58.86, flash: .45 * Math.exp(-(T - 58.86) * 5) };
  } };
});
// 31. end card: Mayor Biscuit in the office stamping 'MORE TREATS'
S(61.4, 68.0, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.4, hemi: 1.5, shadowSize: 25 }); const { scene } = sh; const camera = sh.camera;
  room(scene, 30, 26, 12, 0xbde0fe, M(0xb5835a, { roughness: .9 }));
  box(scene, 10, .5, 4.5, 0x7a4a24, 0, 3.4, 1.5, .1); box(scene, 10, 3.2, .4, 0x5a3418, 0, 1.6, 3.6, .1);
  const plate = sign('MAYOR BISCUIT', 6, 1.2, '#ffd166', '#264653'); plate.position.set(0, 4.3, 3.6); scene.add(plate);
  const pic = sign('MORE TREATS\nFOR ALL!', 7, 3.4, '#06d6a0', '#ffffff'); pic.position.set(0, 9, -12.8); scene.add(pic);
  const d = dog(scene, { col: 0xc68642, spot: 0xffffff, hat: true, sash: true, tongue: true }); d.g.position.set(0, 1.6, -.6);
  const r = rosie('grin'); r.g.position.set(-4.2, 0, 4.5); r.g.rotation.y = .5; scene.add(r.g);
  const g = grimm('tired'); g.g.position.set(4.4, 0, 4.8); g.g.rotation.y = -.6; scene.add(g.g);
  const bones = []; for (let i = 0; i < 6; i++) { const b = new THREE.Group(); box(b, 1.2, .3, .3, 0xf1e3c6, 0, 0, 0, .1); box(b, .3, .55, .55, 0xf1e3c6, -.6, 0, 0, .15); box(b, .3, .55, .55, 0xf1e3c6, .6, 0, 0, .15); scene.add(b); bones.push(b); }
  return { ...sh, update(T) {
    d.sit(T); d.g.position.y = 1.6; r.g.position.y = 0; cheerPose(r, T * .5); r.hips.position.y = 2; idlePose(g, T, .2); g.head.rotation.x = .3;
    bones.forEach((b, i) => { const u = ((T - 61.4) * .5 + i / 6) % 1; b.position.set(-8 + i * 3.2, 12 - u * 12, 0 + (i % 2) * 3); b.rotation.set(T * 2 + i, i, T); });
    const u = ease(seg(T, 61.4, 68.0)); look(camera, lerp(.5, 1.5, u), lerp(7.5, 8, u), lerp(20, 22, u), .4, lerp(5.6, 5.2, u), 1); sh.focus(0, 0, 0);
    return { endcard: T - 61.4, popups: P(T, 61.45, 'WOULD YOU VOTE?', '#ffd166', .3, false, 2.4) };
  } };
});
