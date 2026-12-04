// RC19 – In a town where shouting makes you fly. Timed to rc19/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, makeShell, look, randomChar, pick, confettiSystem, room } from '../kit.js';

export const TOTAL = 70.8;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 0.4;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const NINA = { skin: SKINS.pale, shirt: 0x7b5ea7, pants: 0x2b2d42, hair: 'bun', hairColor: 0x8a4b20, shoes: 0x6d4c41, face: 'calm' };
const OTTO = { skin: SKINS.light, shirt: 0x2a9d8f, vest: 0xe9c46a, pants: 0x6d4c41, hair: 'cap', capColor: 0x7f5539, mustache: true, shoes: 0x3a2a1a, face: 'happy' };
const COLS = [0xef476f, 0x06d6a0, 0x118ab2, 0xffd166, 0xf78c6b, 0x8338ec, 0x3a86ff, 0xfb5607];

// ---------- helpers ----------
function textSprite(txt, col = '#ffffff', s = 1.5, w = 128) {
  const t = canvasTex(w, 128, g => { g.font = `700 ${w > 128 ? 80 : 100}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a2a4a'; g.strokeText(txt, w / 2, 70); g.fillStyle = col; g.fillText(txt, w / 2, 70); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.scale.set(s * w / 128, s, 1); return sp;
}
function cloud(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const m = M(0xffffff, { flatShading: true, roughness: 1, emissive: 0xffffff, emissiveIntensity: .25 });
  [[0, 0, 0, 3], [3, -.5, .5, 2.2], [-3, -.6, -.3, 2.3], [1.2, 1.6, 0, 2], [-1.5, 1.2, .5, 1.8]].forEach(([a, b, c, r]) => { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); k.position.set(a, b, c); g.add(k); });
  return g;
}
function cloudField(scene, seed, n, cx, cy, cz, sx, sy, sz) { const r = rng(seed); const out = []; for (let i = 0; i < n; i++) out.push(cloud(scene, cx + (r() - .5) * sx, cy + (r() - .5) * sy, cz + (r() - .5) * sz, .8 + r() * 1.4)); return out; }
function shoutRings(scene, n = 4, col = 0xffffff) {
  const rs = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .09, 8, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false })); scene.add(m); rs.push(m); }
  return (T, pos, k = 1, faceCam = null) => rs.forEach((m, i) => { const u = ((T * 2.2 + i / n) % 1); m.position.copy(pos); m.scale.setScalar(.4 + u * 4); m.material.opacity = k * (1 - u) * .85; m.visible = k > 0; if (faceCam) m.lookAt(faceCam.position); });
}
function plane(parent) {
  const g = new THREE.Group(); parent.add(g);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 26, 20), M(0xf4f4f4)); body.rotation.z = Math.PI / 2; g.add(body);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 14), M(0xf4f4f4)); nose.position.x = 13; nose.scale.x = 1.4; g.add(nose);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(2.4, 6, 20), M(0xf4f4f4)); tail.rotation.z = Math.PI / 2; tail.position.x = -16; g.add(tail);
  box(g, 6, .5, 30, 0xd9d9d9, 1, -.6, 0, .2); box(g, 3, .4, 10, 0xd9d9d9, -16, .6, 0, .15); box(g, 4, 5, .4, 0xe63946, -16.5, 3, 0, .15);
  box(g, 22, .6, 4.9, 0xe63946, 0, -.3, 0, .1);
  for (let i = 0; i < 9; i++) { box(g, .9, .7, .3, 0x1d3557, -8 + i * 2.2, 1.0, 2.35, .1); box(g, .9, .7, .3, 0x1d3557, -8 + i * 2.2, 1.0, -2.35, .1); }
  box(g, 1.8, .9, 4.2, 0x1d3557, 13.6, 1.0, 0, .3);
  [-6, 6].forEach(z => { const e = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 4, 14), M(0x8d99ae)); e.rotation.z = Math.PI / 2; e.position.set(2, -1.8, z); g.add(e); });
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  return g;
}
function bird(parent, col = 0x22223b) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.2, .6, .6, col, 0, 0, 0, .2); box(g, .5, .5, .5, col, .7, .25, 0, .15);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(.15, .4, 6), M(0xffb703)); beak.rotation.z = -Math.PI / 2; beak.position.set(1.1, .25, 0); g.add(beak);
  const wl = new THREE.Group(); g.add(wl); box(wl, .7, .1, 1.4, col, 0, 0, .7, .05);
  const wr = new THREE.Group(); g.add(wr); box(wr, .7, .1, 1.4, col, 0, 0, -.7, .05);
  g.flap = (T) => { const a = Math.sin(T * 18) * .8; wl.rotation.x = a; wr.rotation.x = -a; };
  return g;
}
function stick(scene, col = 0xffffff) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1, 6), M(col)); scene.add(m); return m; }
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
function stretch(m, a, b) { _v.subVectors(b, a); const L = _v.length(); m.position.copy(a).addScaledVector(_v, .5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _v.normalize()); }
function handPos(c, right = true, out = new THREE.Vector3()) { (right ? c.armR : c.armL).localToWorld(out.set(0, -1.9, 0)); return out; }

// ---- poses ----
function shoutPose(c, T) { resetPose(c); c.armL.rotation.z = -.9 - Math.sin(T * 20) * .1; c.armR.rotation.z = .9 + Math.sin(T * 20) * .1; c.armL.rotation.x = .5; c.armR.rotation.x = .5; c.head.rotation.x = -.3; c.hips.rotation.x = -.1; c.setFace('shock'); }
function flailPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 16); c.armL.rotation.z = -2.2 - s * .5 * k; c.armR.rotation.z = 2.2 + s * .5 * k; c.legL.rotation.x = s * .7 * k; c.legR.rotation.x = -s * .7 * k; c.hips.rotation.x = .1; }
function rocketPose(c) { resetPose(c); c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; c.armL.rotation.x = -.15; c.armR.rotation.x = -.15; c.legL.rotation.x = .1; c.legR.rotation.x = -.1; }
function shushPose(c, T) { idlePose(c, T, .2); c.armR.rotation.x = -1.95; c.armR.rotation.z = -.62; c.head.rotation.y = 0; }
function sitPose(c, T = 0) { resetPose(c); c.hips.position.y = 1.15; c.legL.rotation.x = -1.45; c.legR.rotation.x = -1.45; c.armL.rotation.x = -1.1; c.armR.rotation.x = -1.1; c.hips.position.y += Math.sin(T * 2) * .02; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5 + Math.sin(T * 9) * .08; c.armR.rotation.z = .15; c.head.rotation.y = 0; }
function lookUpPose(c, T) { idlePose(c, T, .2); c.head.rotation.x = -.5; c.head.rotation.y = 0; }
function breathPose(c, T, k) { resetPose(c); c.head.rotation.x = -.25 * k; c.armL.rotation.z = -.5 * k; c.armR.rotation.z = .5 * k; c.torso.scale.set(1 + .18 * k, 1 + .08 * k, 1 + .35 * k); c.hips.position.y = 2 + .15 * k; }

// ---------- environments ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xa8e1ff, fog: o.fog ?? [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.ground ?? 0xcfe3a0, 1200); patch(scene, 0, 12, 1200, 9, 0x5f6673, .02);
  for (let i = -40; i < 40; i++) patch(scene, i * 6, 12, 2.6, .35, 0xffffff, .03);
  const cols = o.cols ?? COLS;
  for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -10, 11.5, 12 + (i * 5) % 10, 10, cols[(i + (o.seed ?? 0)) % cols.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 46, 13, 12 + (i * 3) % 8, 10, cols[(i + 2) % cols.length]);
  [-30, -6, 18, 42].forEach(x => tree(scene, x, -1.5, 0x8ac926, .9));
  [-42, -18, 6, 30].forEach(x => lamp(scene, x, -1));
  return { sh, scene };
}
// town square with fountain
function plaza(seed = 1, fountain = true) {
  const { sh, scene } = town({ seed, front: false });
  patch(scene, 0, 14, 60, 30, 0xe9dcc0, .04);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) patch(scene, -27 + i * 6, 2 + j * 6, 6, 6, 0xdccbaa, .05);
  if (fountain) {
  const f = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.4, 1.2, 24), M(0xbfc0c0)); f.position.set(0, .6, 6); f.castShadow = f.receiveShadow = true; scene.add(f);
  const wtr = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, .2, 24), M(0x4cc9f0, { roughness: .2 })); wtr.position.set(0, 1.15, 6); scene.add(wtr);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.5, .7, 3.5, 12), M(0xbfc0c0)); col.position.set(0, 2.5, 6); col.castShadow = true; scene.add(col); }
  bench(scene, -14, 2, 0, 0x8d5524); bench(scene, 14, 2, 0, 0x8d5524);
  const s = sign('TOWN SQUARE', 8, 1.8, '#118ab2', '#ffffff'); s.position.set(-20, 6, -3.8); scene.add(s);
  return { sh, scene };
}
function crowd(scene, n, seed, area = [-14, 14, 8, 20]) {
  const r = rng(seed); const list = [];
  for (let i = 0; i < n; i++) { const c = randomChar(pick(['happy', 'grin']), {}); c.g.position.set(lerp(area[0], area[1], r()), 0, lerp(area[2], area[3], r())); c.g.rotation.y = (r() - .5) * .8; scene.add(c.g); c.ph = r() * 9; c.d = r() * .6; c.v = 7 + r() * 8; c.x0 = c.g.position.x; c.z0 = c.g.position.z; list.push(c); }
  return list;
}
// people rising: tL = launch time
function rise(list, T, tL, up = 1) { list.forEach(c => { const u = Math.max(0, T - tL - c.d); const y = (c.v * u + 5 * u * u) * up; c.g.position.y = y; if (u > 0) { flailPose(c, T + c.ph); c.setFace('shock'); c.g.rotation.z = Math.sin(T * 3 + c.ph) * .2; } else { cheerPose(c, T + c.ph); } }); }
function library() {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.5, hemi: 1.55, shadowSize: 30 }); const { scene } = sh;
  room(scene, 44, 34, 16, 0xf3e3c3, M(0x9c6644, { roughness: .9 }));
  const r = rng(12); const bc = [0xe63946, 0x457b9d, 0xf4a261, 0x2a9d8f, 0x8338ec, 0xffd166, 0x1d3557];
  const shelf = (x, z, ry = 0, w = 9) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(g, w, 11, 1.8, 0x6b4226, 0, 5.5, 0, .05);
    for (let s = 0; s < 4; s++) { box(g, w - .4, .25, 1.6, 0x8b5a2b, 0, 1 + s * 2.6, .15, .02); let bx = -w / 2 + .5; while (bx < w / 2 - .6) { const bw = .35 + r() * .35, bh = 1.4 + r() * .8; box(g, bw, bh, 1.2, bc[Math.floor(r() * bc.length)], bx + bw / 2, 1.13 + s * 2.6 + bh / 2, .35, .04); bx += bw + .04; } } return g; };
  [-15, -5, 5, 15].forEach(x => shelf(x, -16));
  shelf(-21, -6, Math.PI / 2); shelf(21, -6, -Math.PI / 2);
  const s = sign('LIBRARY', 8, 1.8, '#1d3557', '#ffd166'); s.position.set(0, 13.5, -16.7); scene.add(s);
  const q = sign('SHHH!\nQUIET', 4, 3, '#e63946', '#ffffff'); q.position.set(-11, 13, -16.7); scene.add(q);
  // desk
  box(scene, 8, 3, 3, 0x8b5a2b, 0, 1.5, -2, .1); box(scene, 8.4, .3, 3.4, 0x6b4226, 0, 3.1, -2, .05);
  for (let i = 0; i < 5; i++) box(scene, 1.4, .35, 1.0, bc[i], 2.4, 3.4 + i * .36, -2, .04);
  const lampG = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 1.4, 8), M(0xb08d57)); lampG.position.set(-2.6, 3.9, -2); scene.add(lampG);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.8, .7, 16, 1, true), M(0x2d6a4f, { side: THREE.DoubleSide, emissive: 0x2d6a4f, emissiveIntensity: .3 })); shade.position.set(-2.6, 4.7, -2); scene.add(shade);
  // reading tables
  const readers = []; [[-12, 8], [12, 8]].forEach(([x, z], i) => { box(scene, 7, .3, 3.5, 0x8b5a2b, x, 2.6, z, .05); box(scene, .3, 2.5, .3, 0x6b4226, x - 3, 1.25, z, .03); box(scene, .3, 2.5, .3, 0x6b4226, x + 3, 1.25, z, .03); for (let k = 0; k < 2; k++) { const c = randomChar('calm', {}); c.g.position.set(x - 1.6 + k * 3.2, 0, z + 2.6); c.g.rotation.y = Math.PI; scene.add(c.g); c.ph = i * 2 + k; readers.push(c); box(scene, 1.2, .2, .9, bc[k + i], x - 1.6 + k * 3.2, 2.85, z + .6, .03); } });
  return { sh, scene, readers };
}
function stadium() {
  const sh = makeShell({ sky: 0xa8e1ff, fog: [150, 480], shadowSize: 60 }); const { scene } = sh;
  ground(scene, 0x4caf50, 1200);
  for (let i = 0; i < 12; i++) patch(scene, -60 + i * 10, 0, 5, 50, 0x43a047, .02);
  patch(scene, 0, 0, .4, 50, 0xffffff, .03); patch(scene, 0, -25, 120, .4, 0xffffff, .03); patch(scene, 0, 25, 120, .4, 0xffffff, .03);
  const ring = new THREE.Mesh(new THREE.RingGeometry(7, 7.4, 48), M(0xffffff)); ring.rotation.x = -Math.PI / 2; ring.position.y = .04; scene.add(ring);
  // goal at x=34
  const goal = new THREE.Group(); goal.position.set(34, 0, 0); scene.add(goal);
  box(goal, .5, 6, .5, 0xffffff, 0, 3, -7, .1); box(goal, .5, 6, .5, 0xffffff, 0, 3, 7, .1); box(goal, .5, .5, 14.5, 0xffffff, 0, 6, 0, .1);
  const net = new THREE.Mesh(new THREE.BoxGeometry(4, 6, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: .5 })); net.position.set(2, 3, 0); goal.add(net);
  // stand (moves as one block)
  const stand = new THREE.Group(); scene.add(stand); const fans = []; const r = rng(31);
  for (let i = 0; i < 5; i++) { box(stand, 110, 1.4, 3.4, [0x118ab2, 0xef476f, 0x118ab2, 0xef476f, 0x118ab2][i], 0, .7 + i * 1.4, -32 - i * 3.4, .05); box(stand, 110, 1.4 + i * 1.4, 3.4, 0x8d99ae, 0, (i * 1.4) / 2, -32 - i * 3.4 - .01, .02); }
  box(stand, 112, 10, 1, 0x8d99ae, 0, 5, -49.5, .1); const ad = sign('GOAAAL CITY', 26, 3.6, '#ffd166', '#1d3557'); ad.position.set(0, 12, -49.4); stand.add(ad);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 14; j++) { const c = randomChar(pick(['happy', 'grin', 'shock']), { shirt: pick([0xef476f, 0xffd166, 0x118ab2, 0xffffff]) }); c.g.scale.setScalar(.7); c.g.position.set(-45 + j * 7 + r() * 2, 1.4 + i * 1.4, -32.5 - i * 3.4); stand.add(c.g); c.ph = r() * 9; fans.push(c); }
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 1), M(0xffffff, { flatShading: true })); ball.castShadow = true; scene.add(ball);
  const spots = new THREE.Mesh(new THREE.IcosahedronGeometry(.82, 0), M(0x111111, { flatShading: true, wireframe: true })); ball.add(spots);
  const player = randomChar('determined', { shirt: 0xef476f, pants: 0xffffff }); scene.add(player.g);
  const keeper = randomChar('shock', { shirt: 0x06d6a0, pants: 0x111111 }); keeper.g.position.set(31, 0, 0); keeper.g.rotation.y = -Math.PI / 2; scene.add(keeper.g);
  return { sh, scene, stand, fans, ball, player, keeper };
}
function bedroom() {
  const sh = makeShell({ sky: 0xd0e8ff, fog: null, sun: 1.3, hemi: 1.4, shadowSize: 25 }); const { scene } = sh;
  room(scene, 26, 22, 11, 0xbde0fe, M(0xc9a27a, { roughness: .9 }));
  box(scene, 7, 1.8, 11, 0x6b4226, 0, .9, -4, .1); box(scene, 6.6, .9, 10.4, 0xffffff, 0, 2.2, -4, .2); box(scene, 6.8, .7, 7, 0xe63946, 0, 2.5, -2.4, .2); box(scene, 5, 1, 2, 0xffffff, 0, 2.9, -8.4, .4);
  box(scene, 7.4, 4.5, .6, 0x6b4226, 0, 2.25, -9.8, .1);
  box(scene, 2.6, 2.4, 2.6, 0x8b5a2b, 5.6, 1.2, -8, .1);
  const clk = new THREE.Group(); clk.position.set(5.6, 3.1, -7.6); scene.add(clk);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .5, 20), M(0xef476f)); face.rotation.x = Math.PI / 2; face.castShadow = true; clk.add(face);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(.6, 20), M(0xffffff)); dial.position.z = .26; clk.add(dial);
  box(clk, .06, .45, .04, 0x111111, 0, .18, .3, .01); box(clk, .3, .06, .04, 0x111111, .13, 0, .3, .01);
  [-.5, .5].forEach(x => { const b = new THREE.Mesh(new THREE.SphereGeometry(.35, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffd166, { metalness: .5, roughness: .3 })); b.position.set(x, .7, 0); clk.add(b); });
  const win = box(scene, 6, 4, .2, M(0x9fd8ff, { emissive: 0x9fd8ff, emissiveIntensity: .5 }), -7, 6.5, -10.85, .05);
  return { sh, scene, clk };
}
function house(scene, x, z, col = 0xffd166) {
  building(scene, x, z, 12, 9, 10, col);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(9, 5, 4), M(0xc1121f, { flatShading: true })); roof.rotation.y = Math.PI / 4; roof.position.set(x, 12.2, z); roof.scale.set(1, 1, .8); roof.castShadow = true; scene.add(roof);
  return roof;
}
function debris(scene, n, seed, col = 0xc1121f) { const r = rng(seed); const out = []; for (let i = 0; i < n; i++) { const m = rbox(.8 + r() * .8, .25, .6 + r() * .6, col, .05); scene.add(m); out.push({ m, v: new THREE.Vector3((r() - .5) * 14, 6 + r() * 12, (r() - .5) * 14), s: r() * 8 }); } return (t, o) => out.forEach(p => { p.m.visible = t > 0; const k = Math.max(0, t); p.m.position.set(o.x + p.v.x * k, o.y + p.v.y * k - 9 * k * k, o.z + p.v.z * k); p.m.rotation.set(p.s * k, p.s * k * .7, 0); }); }
function sky(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x8fd3ff, fog: [120, 520], shadowSize: 30, hemi: 1.45 }); const { scene } = sh;
  ground(scene, 0xb5d99c, 3000);
  const r = rng(o.seed ?? 3); for (let i = 0; i < 60; i++) { const x = (r() - .5) * 300, z = -40 - r() * 260; building(scene, x, z, 8 + r() * 6, 8 + r() * 14, 8 + r() * 6, COLS[i % 8]); }
  return { sh, scene };
}
function nina(face = 'calm') { return makeChar({ ...NINA, face }); }
function otto(face = 'happy') { const c = makeChar({ ...OTTO, face }); box(c.head, .25, .5, .9, 0xeeeeee, -.66, .75, -.1, .08); box(c.head, .25, .5, .9, 0xeeeeee, .66, .75, -.1, .08); return c; }

// ======================= SHOTS =======================
// 1. HOOK flash-forward: the whole town shoots into the sky
S(0, 2.2, () => {
  const { sh, scene } = plaza(1); const camera = sh.camera; const cr = crowd(scene, 22, 5, [-16, 16, 2, 22]);
  const rings = shoutRings(scene, 5, 0xffffff);
  return { ...sh, update(T) {
    rise(cr, T * .45 + .35, 0, .8);
    const k = easeOut(seg(T, 0, 2.2)); look(camera, lerp(-4, -2, k), 2, lerp(40, 38, k), 0, lerp(9, 14, k), 10, .06, T); sh.focus(0, 6, 10);
    rings(T, new THREE.Vector3(0, 8, 14), .7, camera);
    return { popups: P(T, .05, 'THE WHOLE TOWN?!', '#ffd166', .13, true), punch: 0, speed: .5, vignette: .2 };
  } };
});
// 2. ...into the sky (through the clouds)
S(2.2, 4.0, () => {
  const { sh, scene } = sky({ seed: 4 }); const camera = sh.camera;
  const cl = cloudField(scene, 7, 14, 0, 70, 0, 80, 20, 60);
  const ppl = []; const r = rng(9); for (let i = 0; i < 12; i++) { const c = randomChar('shock', {}); c.g.position.set((r() - .5) * 26, 40 + r() * 20, (r() - .5) * 16); scene.add(c.g); c.ph = r() * 9; c.v = 14 + r() * 8; c.y0 = c.g.position.y; ppl.push(c); }
  return { ...sh, update(T) {
    const t = T - 2.2; ppl.forEach(c => { c.g.position.y = c.y0 + c.v * t + 4 * t * t; flailPose(c, T + c.ph); c.g.rotation.y = Math.sin(T + c.ph) * .6; });
    const cy = 55 + t * 16; look(camera, 6, cy - 6, 34, 0, cy + 4, 0, .05, T); sh.focus(0, cy, 0);
    return { popups: P(T, 2.25, 'INTO THE SKY!', '#ffffff', .13, true), punch: 2.2, speed: .6 };
  } };
});
// 3. ...because of one quiet librarian
S(4.0, 5.63, () => {
  const { sh, scene } = plaza(1); const camera = sh.camera;
  const N = nina('calm'); N.g.position.set(0, 0, 14); scene.add(N.g);
  const far = []; const r = rng(2); for (let i = 0; i < 14; i++) { const c = randomChar('shock', {}); c.g.position.set((r() - .5) * 60, 40 + r() * 40, -20 - r() * 30); scene.add(c.g); c.ph = r() * 9; far.push(c); }
  return { ...sh, update(T) {
    lookUpPose(N, T); far.forEach(c => { flailPose(c, T + c.ph); c.g.position.y += .05; });
    const u = easeOut(seg(T, 4.0, 5.63)); look(camera, lerp(3, 1.6, u), lerp(3, 3.6, u), lerp(30, 27, u), 0, 5.2, 14); sh.focus(0, 0, 14);
    return { popups: P(T, 4.05, '1 QUIET LIBRARIAN', '#c8b6ff', .13, true), punch: 4.04, vignette: .35 };
  } };
});
// 4. In a town where shouting makes you fly
S(5.63, 8.1, () => {
  const { sh, scene } = town({ seed: 2 }); const camera = sh.camera;
  const g = randomChar('happy', { shirt: 0xfb5607, hair: 'spiky' }); g.g.position.set(0, 0, 12); scene.add(g.g);
  const by = []; for (let i = 0; i < 4; i++) { const c = randomChar('shock', {}); c.g.position.set(-9 + i * 5 + (i > 1 ? 4 : 0), 0, 16 + (i % 2) * 2); c.g.rotation.y = i < 2 ? .8 : -.8; scene.add(c.g); by.push(c); }
  const rings = shoutRings(scene, 4); const hey = textSprite('HEY!', '#ffd166', 4, 256); scene.add(hey);
  return { ...sh, update(T) {
    const tl = 6.45; const u = Math.max(0, T - tl); const y = 14 * u + 6 * u * u;
    if (T < tl) { idlePose(g, T); g.setFace('happy'); } else { if (y < 3) shoutPose(g, T); else rocketPose(g); g.setFace('shock'); }
    g.g.position.y = y; by.forEach((c, i) => { idlePose(c, T + i); c.head.rotation.x = -.3 * seg(T, 6.6, 7.2); });
    const mp = new THREE.Vector3(0, 6.2 + y, 12.8); rings(T, mp, T > tl && T < 7.6 ? 1 : 0, camera); hey.position.set(0, 9.5 + y, 13); hey.visible = T > tl && T < 7.8;
    const k = seg(T, 5.63, 8.1); look(camera, lerp(-6, -3, k), lerp(3.5, 6, k), 30, 0, lerp(5, 5 + Math.min(y, 26), easeOut(seg(T, tl, 8.1))), 12, .03, T); sh.focus(0, 0, 12);
    return { popups: [...P(T, 5.65, 'SHOUT...', '#ffffff', .13, true, .78), ...P(T, 6.42, '= FLY!', '#ffd166', .13, true)], punch: T > 6.42 ? 6.42 : 5.63, speed: T > 6.5 ? .5 : 0 };
  } };
});
// 5. louder = higher
S(8.1, 10.29, () => {
  const { sh, scene } = town({ seed: 3, front: false }); const camera = sh.camera;
  const a = randomChar('grin', { shirt: 0x06d6a0 }); a.g.position.set(-5, 0, 12); scene.add(a.g);
  const b = randomChar('happy', { shirt: 0xef476f, hair: 'curly' }); b.g.position.set(5, 0, 12); scene.add(b.g);
  const meter = new THREE.Group(); meter.position.set(11, 0, 9); scene.add(meter); box(meter, 1.4, 30, .4, 0xffffff, 0, 15, 0, .1);
  for (let i = 0; i < 6; i++) box(meter, 1.6, .2, .5, 0x1d3557, 0, 2 + i * 5, .1, .02);
  const ra = shoutRings(scene, 3), rb = shoutRings(scene, 5, 0xffd166);
  return { ...sh, update(T) {
    const ya = Math.max(0, Math.sin(seg(T, 8.2, 9.2) * Math.PI)) * 3; a.g.position.y = ya; if (T > 8.2 && T < 9.2) shoutPose(a, T); else { idlePose(a, T); a.setFace('grin'); }
    const ub = Math.max(0, T - 9.22); const yb = 18 * ub + 8 * ub * ub; b.g.position.y = yb; if (T > 9.22) { yb < 3 ? shoutPose(b, T) : rocketPose(b); b.setFace('shock'); } else { idlePose(b, T); b.setFace('happy'); }
    ra(T, new THREE.Vector3(-5, 6.2 + ya, 12.8), T > 8.2 && T < 9.2 ? .8 : 0, camera); rb(T, new THREE.Vector3(5, 6.2 + yb, 12.8), T > 9.22 && T < 9.9 ? 1 : 0, camera);
    const k = ease(seg(T, 8.1, 10.29)); look(camera, 0, lerp(4, 9, k), 34, 0, lerp(5, 11, k), 12); sh.focus(0, 0, 12);
    return { popups: [...P(T, 8.15, 'LOUDER...', '#ffffff', .13, true, 1.05), ...P(T, 9.22, 'HIGHER!', '#ffd166', .13, true)], punch: T > 9.22 ? 9.22 : 8.1, speed: T > 9.3 ? .4 : 0 };
  } };
});
// 6a. football: goal!
S(10.29, 11.63, () => {
  const st = stadium(); const { sh } = st; const camera = sh.camera;
  return { ...sh, update(T) {
    st.fans.forEach(c => { sitPose(c, T + c.ph); c.armL.rotation.x = -2 + Math.sin(T * 6 + c.ph) * .3; c.armR.rotation.x = -2 - Math.sin(T * 6 + c.ph) * .3; });
    const kick = 10.8; const u = seg(T, kick, 11.3);
    st.player.g.position.set(lerp(12, 18, seg(T, 10.29, kick)), 0, 2); st.player.g.rotation.y = Math.PI / 2; if (T < kick) runPose(st.player, T * 14); else { resetPose(st.player); st.player.legR.rotation.x = -1.4 * (1 - seg(T, kick, 11.3)); }
    st.ball.position.set(T < kick ? st.player.g.position.x + 1.6 : lerp(19.6, 35, u), T < kick ? .8 : .8 + Math.sin(u * Math.PI) * 3 + u * 1.4, T < kick ? 2 : lerp(2, -3, u)); st.ball.rotation.z = -T * 10;
    idlePose(st.keeper, T); st.keeper.g.position.z = lerp(0, 5, seg(T, 11.0, 11.3)); st.keeper.g.rotation.x = -seg(T, 11.0, 11.3) * 1.2;
    look(camera, lerp(8, 12, seg(T, 10.29, 11.63)), 4, 14, 28, 3, -1, .04, T); sh.focus(22, 0, 0);
    return { popups: P(T, 11.28, 'GOAL!', '#ffd166', .13, true), punch: 11.28, flash: T > 11.28 ? .2 * Math.exp(-(T - 11.28) * 6) : 0 };
  } };
});
// 6b. ...and the whole stadium takes off
S(11.63, 13.64, () => {
  const st = stadium(); const { sh, scene } = st; const camera = sh.camera; st.player.g.visible = false; st.ball.visible = false; const dust = []; const r = rng(4);
  for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0), new THREE.MeshStandardMaterial({ color: 0xd9cbb0, transparent: true, opacity: .8, flatShading: true })); m.position.set(-50 + i * 5, 1, -30 + r() * 4); scene.add(m); dust.push(m); }
  return { ...sh, update(T) {
    const u = Math.max(0, T - 12.27); st.stand.position.y = 6 * u * u + 3 * u; st.stand.rotation.z = Math.sin(T * 9) * .01 * Math.min(1, u * 3);
    st.fans.forEach(c => { cheerPose(c, T + c.ph); c.setFace(u > 0 ? 'shock' : 'grin'); });
    dust.forEach((m, i) => { const k = Math.max(0, u); m.visible = k > 0; m.scale.setScalar(1 + k * 2); m.material.opacity = .8 * Math.max(0, 1 - k / 1.4); m.position.y = 1 + k * 2; });
    const k = ease(seg(T, 11.63, 13.64)); look(camera, lerp(-10, 0, k), lerp(5, 3, k), lerp(4, 8, k), 0, lerp(7, 14, k), -38, .1 * Math.min(1, u * 2), T); sh.focus(0, 0, -36);
    return { popups: [...P(T, 11.7, 'THE FANS SCREAM...', '#ffffff', .13, false, .57), ...P(T, 12.27, 'STADIUM TAKES OFF!', '#06d6a0', .13, true)], punch: T > 12.27 ? 12.27 : 11.63, speed: u > 0 ? .4 : 0 };
  } };
});
// 7. babies cry and float like balloons
function babyRig(scene, parent, baby, str) { return { parent, baby, str }; }
S(13.64, 15.92, () => {
  const { sh, scene } = town({ seed: 5, sky: 0xbde0fe }); const camera = sh.camera; const rigs = []; const r = rng(6);
  for (let i = 0; i < 4; i++) { const p = randomChar('shock', {}); p.g.position.set(-9 + i * 6, 0, 12 + (i % 2) * 2); scene.add(p.g); const b = makeChar({ skin: pick(Object.values(SKINS)), shirt: pick([0xffafcc, 0xa2d2ff, 0xcaffbf, 0xfdffb6]), pants: 0xffffff, hair: 'bald', face: 'shock' }); b.g.scale.setScalar(.35); scene.add(b.g); const s = stick(scene); rigs.push({ p, b, s, ph: r() * 9, len: 8 + r() * 3 }); }
  const tears = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 4), M(0x4cc9f0, { emissive: 0x4cc9f0, emissiveIntensity: .3 })); scene.add(m); tears.push(m); }
  return { ...sh, update(T) {
    rigs.forEach((g, i) => { idlePose(g.p, T + i); g.p.armR.rotation.x = -2.6; g.p.armR.rotation.z = .2; const h = handPos(g.p); const up = Math.min(1, seg(T, 13.7 + i * .15, 14.9 + i * .15)); g.b.g.position.set(h.x + Math.sin(T * 1.5 + g.ph) * 1.2, h.y + lerp(-2, g.len, easeOut(up)) - 1.6, h.z + Math.cos(T * 1.3 + g.ph) * .6); g.b.g.rotation.z = Math.sin(T * 2 + g.ph) * .3; flailPose(g.b, T + g.ph, .6); stretch(g.s, h, _w.set(g.b.g.position.x, g.b.g.position.y + .2, g.b.g.position.z)); });
    tears.forEach((m, i) => { const g = rigs[i % 4]; const u = (T * 1.5 + i * .25) % 1; m.position.set(g.b.g.position.x + (i % 2 ? .4 : -.4) + (i % 2 ? u : -u) * 1.2, g.b.g.position.y + 1.4 - u * 2, g.b.g.position.z + .3); });
    if (T < 14.86) { const u = ease(seg(T, 13.64, 14.86)); look(camera, lerp(-4, -2, u), 5, 30, 0, lerp(6, 10, u), 12); } else { const u = seg(T, 14.86, 15.92); look(camera, lerp(4, 2, u), 9, lerp(36, 34, u), 0, 13, 12, .02, T); }
    sh.focus(0, 0, 12);
    return { popups: [...P(T, 13.66, 'BABIES CRY...', '#ffffff', .13, true, 1.2), ...P(T, 14.86, 'FLOAT AWAY!', '#ffafcc', .13, true)], punch: T > 14.86 ? 14.86 : 13.64 };
  } };
});
// 8. parents keep them on strings – close
S(15.92, 17.52, () => {
  const { sh, scene } = town({ seed: 6, sky: 0xbde0fe }); const camera = sh.camera;
  const p = randomChar('tired', { shirt: 0x3a86ff, hair: 'long', hairColor: 0xf2c26b }); p.g.position.set(0, 0, 12); scene.add(p.g);
  const bs = []; for (let i = 0; i < 3; i++) { const b = makeChar({ skin: SKINS.light, shirt: [0xffafcc, 0xa2d2ff, 0xcaffbf][i], pants: 0xffffff, hair: 'bald', face: i === 1 ? 'happy' : 'shock' }); b.g.scale.setScalar(.35); scene.add(b.g); bs.push({ b, s: stick(scene) }); }
  return { ...sh, update(T) {
    idlePose(p, T); p.armR.rotation.x = -2.5; p.armR.rotation.z = .25; const h = handPos(p);
    bs.forEach(({ b, s }, i) => { b.g.position.set(h.x + (i - 1) * 2.2 + Math.sin(T * 1.7 + i) * .4, h.y + 5 + (i % 2) * 1.2 + Math.sin(T * 2 + i) * .3, h.z); flailPose(b, T + i * 2, .5); b.g.rotation.z = Math.sin(T * 2 + i) * .25; stretch(s, h, _w.set(b.g.position.x, b.g.position.y + .2, b.g.position.z)); });
    const u = easeOut(seg(T, 15.92, 17.52)); look(camera, lerp(-3, -1, u), lerp(6, 7, u), lerp(30, 27, u), 1, 8.5, 12); sh.focus(0, 0, 12);
    return { popups: P(T, 17.03, 'ON STRINGS!', '#ffd166', .13, true), punch: 17.03 };
  } };
});
// 9a. alarm clock
S(17.52, 19.05, () => {
  const B = bedroom(); const { sh, scene } = B; const camera = sh.camera;
  const c = randomChar('sleep', { hair: 'nightcap', shirt: 0x90e0ef }); c.g.position.set(0, 2.6, -5); c.g.rotation.x = -Math.PI / 2; scene.add(c.g);
  const rr = textSprite('RING!', '#ffd166', 1.6, 256); scene.add(rr);
  return { ...sh, update(T) {
    const ring = T > 18.13; B.clk.rotation.z = ring ? Math.sin(T * 60) * .2 : 0; B.clk.position.y = 3.1 + (ring ? Math.abs(Math.sin(T * 40)) * .15 : 0); rr.visible = ring; rr.position.set(4.4 + Math.sin(T * 30) * .1, 5.0, -7.4);
    resetPose(c); if (T > 18.59) { const k = seg(T, 18.59, 18.85); c.g.rotation.x = lerp(-Math.PI / 2, 0, k); c.g.position.set(0, lerp(2.6, .6, k), lerp(-5, -3, k)); c.setFace('shock'); shoutPose(c, T); } else c.setFace('sleep');
    if (T < 18.59) { const u = ease(seg(T, 17.52, 18.59)); look(camera, lerp(6.5, 6, u), 5.5, lerp(4, 2.5, u), 4, 3.2, -7.5); } else look(camera, 3, 5, 6, 0, 4.5, -4, .1, T);
    sh.focus(0, 0, -5);
    return { popups: [...P(T, 17.55, 'EVERY MORNING...', '#ffffff', .13, false, .58), ...P(T, 18.13, 'ALARM CLOCK!', '#ef476f', .13, true)], punch: T > 18.59 ? 18.59 : 18.13 };
  } };
});
// 9b. ...launches him through the roof
S(19.05, 20.55, () => {
  const { sh, scene } = town({ seed: 7, front: false }); const camera = sh.camera;
  house(scene, -16, 2, 0x06d6a0); const roof = house(scene, 0, 2, 0xffd166); house(scene, 16, 2, 0xf78c6b);
  const c = randomChar('shock', { hair: 'nightcap', shirt: 0x90e0ef }); scene.add(c.g);
  const deb = debris(scene, 22, 3); const rings = shoutRings(scene, 4);
  return { ...sh, update(T) {
    const u = Math.max(0, T - 19.12); const y = 10 + 22 * u + 6 * u * u; c.g.position.set(0, y, 2); rocketPose(c); c.g.rotation.y = Math.sin(T * 4) * .4;
    deb(T - 19.12, { x: 0, y: 13, z: 2 }); roof.visible = T < 19.12; rings(T, new THREE.Vector3(0, y + 6, 2.8), 1, camera);
    look(camera, 5, 6, 30, 0, lerp(13, 24, easeOut(seg(T, 19.05, 20.55))), 2, .08, T); sh.focus(0, 10, 2);
    return { popups: P(T, 19.3, 'THROUGH THE ROOF!', '#ffd166', .13, true), punch: 19.12, speed: .5 };
  } };
});
// 10. that's why everybody whispers
S(20.55, 22.32, () => {
  const { sh, scene } = town({ seed: 8 }); const camera = sh.camera; const ppl = []; const r = rng(10);
  for (let i = 0; i < 7; i++) { const c = randomChar('calm', {}); c.g.position.set(-12 + i * 4, 0, 11 + (i % 2) * 3); c.g.rotation.y = (r() - .5) * .6; scene.add(c.g); c.ph = r() * 9; ppl.push(c); }
  const sh1 = textSprite('shhh...', '#ffffff', 1.4, 256); scene.add(sh1);
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { if (i % 2) shushPose(c, T + c.ph); else idlePose(c, T + c.ph, .4); });
    sh1.position.set(0, 8.5 + Math.sin(T * 2) * .3, 12); sh1.material.opacity = .9;
    const u = ease(seg(T, 20.55, 22.32)); look(camera, lerp(-8, 6, u), 5, lerp(28, 26, u), 0, 4.5, 12); sh.focus(0, 0, 12);
    return { popups: P(T, 20.6, 'SO EVERYONE WHISPERS', '#c8b6ff', .13, false), punch: 20.55, vignette: .2 };
  } };
});
// 11. comment CTA – a guy hovering in the air points at the viewer
S(22.32, 25.14, () => {
  const { sh, scene } = town({ seed: 9 }); const camera = sh.camera;
  const g = randomChar('grin', { shirt: 0xfb5607, hair: 'spiky', hairColor: 0x111111 }); g.g.position.set(0, 8, 12); scene.add(g.g);
  const cl = cloudField(scene, 3, 5, 0, 16, -4, 60, 8, 10);
  return { ...sh, update(T) {
    pointPose(g, T); g.legL.rotation.x = Math.sin(T * 4) * .3; g.legR.rotation.x = -Math.sin(T * 4) * .3; g.g.position.y = 8 + Math.sin(T * 2.2) * .5;
    if (T < 23.85) { const u = seg(T, 22.32, 23.85); look(camera, lerp(2.4, 1.4, u), 12, lerp(27, 25, u), 0, 12, 12); } else { const u = seg(T, 23.85, 25.14); look(camera, lerp(-3, -2.2, u), 11.5, lerp(25, 24, u), 0, 11.8, 12); }
    sh.focus(0, 8, 12);
    return { popups: P(T, 22.34, 'WOULD YOU?', '#ffffff', .13, true), cta: { kind: 'comment', t0: 22.36, text: 'COMMENT "LOUD"', sub: 'if you\'d shout all day!' }, punch: 23.85 };
  } };
});
// 12a. meet Nina
S(25.14, 26.6, () => {
  const L = library(); const { sh, scene } = L; const camera = sh.camera;
  const N = nina('calm'); N.g.position.set(0, 0, -4.6); scene.add(N.g);
  return { ...sh, update(T) {
    idlePose(N, T, .3); N.armL.rotation.x = -.9; N.armR.rotation.x = -.9; L.readers.forEach(c => sitPose(c, T + c.ph));
    const u = easeOut(seg(T, 25.14, 26.6)); look(camera, lerp(2.4, 1.2, u), 5.4, lerp(8, 5, u), 0, 5.4, -4.6); sh.focus(0, 0, -4);
    return { popups: P(T, 25.2, 'MEET NINA', '#c8b6ff', .13, true), punch: 25.14 };
  } };
});
// 12b. the library – she has never shouted
S(26.6, 28.85, () => {
  const L = library(); const { sh, scene } = L; const camera = sh.camera;
  const N = nina('calm'); N.g.position.set(0, 0, -4.6); scene.add(N.g);
  const bk = rbox(1.4, .3, 1, 0xe63946, .04); scene.add(bk);
  return { ...sh, update(T) {
    idlePose(N, T, .3); N.armL.rotation.x = -1.3; N.armR.rotation.x = -1.3; L.readers.forEach(c => sitPose(c, T + c.ph)); bk.position.copy(handPos(N, true)).add(new THREE.Vector3(-1.4, .3, .2));
    const u = ease(seg(T, 26.6, 28.85)); look(camera, lerp(-12, 10, u), lerp(9, 7, u), lerp(16, 18, u), 0, 5, -6); sh.focus(0, 0, -4);
    return { popups: [...P(T, 26.7, 'LIBRARIAN', '#ffd166', .13, true, 1.35), ...P(T, 28.08, 'NEVER SHOUTED!', '#ffffff', .13, true)], punch: T > 28.08 ? 28.08 : 26.6 };
  } };
});
// 13. not once (punch-in)
S(28.85, 29.82, () => {
  const L = library(); const { sh, scene } = L; const camera = sh.camera;
  const N = nina('calm'); N.g.position.set(0, 0, -4.6); scene.add(N.g);
  return { ...sh, update(T) {
    shushPose(N, T); const u = easeOut(seg(T, 28.85, 29.15)); look(camera, 0, 5.4, lerp(7, 4.4, u), 0, 5.0, -4.6); sh.focus(0, 0, -4);
    return { popups: P(T, 28.86, 'NOT ONCE.', '#ffffff', .13, true), punch: 28.85, vignette: .3 };
  } };
});
// 14. Grandpa Otto stubs his toe
S(29.82, 31.3, () => {
  const { sh, scene } = town({ seed: 11 }); const camera = sh.camera;
  const O = otto('happy'); scene.add(O.g); O.g.rotation.y = Math.PI / 2;
  const hy = new THREE.Group(); hy.position.set(2, 0, 12); scene.add(hy); const hc = new THREE.Mesh(new THREE.CylinderGeometry(.6, .7, 2.2, 14), M(0xe63946)); hc.position.y = 1.1; hc.castShadow = true; hy.add(hc); box(hy, 1.8, .4, .4, 0xe63946, 0, 1.4, 0, .1); const top = new THREE.Mesh(new THREE.SphereGeometry(.6, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xe63946)); top.position.y = 2.2; hy.add(top);
  return { ...sh, update(T) {
    const x = lerp(-10, 0.3, seg(T, 29.82, 31.3)); O.g.position.set(x, 0, 12); runPose(O, T * 6, .35);
    const u = ease(seg(T, 29.82, 31.3)); look(camera, lerp(-4, 4, u), 4.5, 26, x + 1, 4.5, 12); sh.focus(0, 0, 12);
    return { popups: [...P(T, 29.84, 'BUT THEN...', '#ffffff', .13, true, .5), ...P(T, 30.36, 'GRANDPA OTTO', '#2a9d8f', .13, true)], punch: 30.36 };
  } };
});
S(31.3, 32.23, () => {
  const { sh, scene } = town({ seed: 11 }); const camera = sh.camera;
  const O = otto('happy'); scene.add(O.g); O.g.rotation.y = Math.PI / 2;
  const hy = new THREE.Group(); hy.position.set(2, 0, 12); scene.add(hy); const hc = new THREE.Mesh(new THREE.CylinderGeometry(.6, .7, 2.2, 14), M(0xe63946)); hc.position.y = 1.1; hc.castShadow = true; hy.add(hc); box(hy, 1.8, .4, .4, 0xe63946, 0, 1.4, 0, .1);
  return { ...sh, update(T) {
    const hit = 31.54; const x = Math.min(lerp(-.4, .6, seg(T, 31.3, hit)), .6); O.g.position.set(x, 0, 12);
    if (T < hit) runPose(O, T * 6, .35); else { resetPose(O); O.legR.rotation.x = -.6 - Math.sin(T * 20) * .1; O.hips.position.y = 2.1; O.setFace('shock'); O.armL.rotation.z = -.8; O.armR.rotation.z = .8; }
    look(camera, x - 2, 2.8, 26, x + 1.2, 2.6, 12, T > hit ? .08 : 0, T); sh.focus(x, 0, 12);
    return { popups: P(T, hit, 'STUB!', '#ef476f', .13, true), punch: hit, flash: T > hit ? .15 * Math.exp(-(T - hit) * 8) : 0 };
  } };
});
// 15. OUCH!
S(32.23, 33.14, () => {
  const { sh, scene } = town({ seed: 11 }); const camera = sh.camera;
  const O = otto('shock'); O.g.position.set(.6, 0, 12); scene.add(O.g); O.g.rotation.y = .2;
  const rings = shoutRings(scene, 5, 0xffd166); const ou = textSprite('OUCH!', '#ff3b3b', 1.8, 256); scene.add(ou);
  return { ...sh, update(T) {
    shoutPose(O, T); O.legR.rotation.x = -.7; O.g.position.y = Math.max(0, T - 32.75) * 6;
    rings(T, new THREE.Vector3(.6, 6.1 + O.g.position.y, 13), 1, camera); ou.visible = false;
    const u = easeOut(seg(T, 32.23, 32.5)); look(camera, 1.5, 5.4, lerp(26, 22, u), .6, 6 + O.g.position.y * .5, 12, .15, T); sh.focus(0, 0, 12);
    return { popups: P(T, 32.24, 'OUCH!!!', '#ff3b3b', .13, true), punch: 32.23, flash: .12 * Math.exp(-(T - 32.23) * 5), flashColor: '255,60,60', speed: .5 };
  } };
});
// 16. BOOM – rockets up past the rooftops
S(33.14, 35.68, () => {
  const { sh, scene } = town({ seed: 12 }); const camera = sh.camera;
  const O = otto('shock'); scene.add(O.g); const rings = shoutRings(scene, 4); const dust = []; const r = rng(3);
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 0), new THREE.MeshStandardMaterial({ color: 0xe8e2d4, transparent: true, opacity: .8, flatShading: true })); m.userData.a = r() * 6.3; scene.add(m); dust.push(m); }
  return { ...sh, update(T) {
    const u = Math.max(0, T - 33.14); const y = 26 * u + 5 * u * u; O.g.position.set(0, y, 12); flailPose(O, T); O.g.rotation.y = Math.sin(T * 2) * .5;
    dust.forEach(m => { const k = Math.min(1.2, u); m.position.set(Math.cos(m.userData.a) * k * 7, .6 + k, 12 + Math.sin(m.userData.a) * k * 7); m.material.opacity = .8 * (1 - k / 1.2); m.scale.setScalar(1 + k); });
    rings(T, new THREE.Vector3(0, y + 6, 12.8), 1, camera);
    if (T < 34.4) look(camera, 6, 2, 30, 0, Math.min(y, 30) + 4, 12, .1, T); else { const k = seg(T, 34.4, 35.68); look(camera, 14, y - 6, 34, 0, y + 4, 12, .05, T); }
    sh.focus(0, y, 12);
    return { popups: [...P(T, 33.15, 'BOOM!', '#ffd166', .13, true, 1.6), ...P(T, 34.8, 'PAST THE ROOFTOPS!', '#ffffff', .13, false)], punch: T > 34.4 ? 34.4 : 33.14, speed: .7 };
  } };
});
// 17. screams louder -> flies higher
function ottoSky(t0, t1, seed, pop) {
  S(t0, t1, () => {
    const { sh, scene } = sky({ seed }); const camera = sh.camera; const cl = cloudField(scene, seed, 14, 0, 100, -45, 100, 50, 30);
    const O = otto('shock'); scene.add(O.g); const rings = shoutRings(scene, 5, 0xffd166);
    return { ...sh, update(T) {
      const t = T - t0; const y = 80 + t * 18; O.g.position.set(0, y, 0); flailPose(O, T); O.g.rotation.y = Math.sin(T * 2.5) * .6; O.setFace('shock');
      rings(T, new THREE.Vector3(0, y + 6, .8), 1, camera); pop.cam(camera, T, y); sh.focus(0, y, 0);
      return pop.o(T);
    } };
  });
}
ottoSky(35.68, 37.2, 5, { cam: (c, T, y) => look(c, lerp(-10, -6, seg(T, 35.68, 37.2)), y + 2, 24, 0, y + 4, 0, .05, T), o: T => ({ popups: [...P(T, 35.7, 'PANIC!', '#ff3b3b', .13, true, 1.0), ...P(T, 36.72, 'LOUDER!', '#ffd166', .13, true)], punch: T > 36.72 ? 36.72 : 35.68, speed: .4 }) });
ottoSky(37.2, 38.4, 6, { cam: (c, T, y) => look(c, 5, y - 6, 22, 0, y + 3, 0, .05, T), o: T => ({ popups: P(T, 37.5, 'HIGHER!', '#ffffff', .13, true), punch: 37.2, speed: .6 }) });
// 18. straight toward a giant airplane
S(38.4, 40.76, () => {
  const { sh, scene } = sky({ seed: 7 }); const camera = sh.camera; cloudField(scene, 9, 14, 0, 120, -40, 120, 30, 120);
  const O = otto('shock'); scene.add(O.g); const pl = plane(scene); pl.rotation.y = -Math.PI / 2;
  return { ...sh, update(T) {
    const t = T - 38.4; const y = 120 + t * 4; O.g.position.set(0, y, 0); O.g.rotation.y = Math.PI; flailPose(O, T);
    const pz = lerp(-170, -32, seg(T, 38.4, 40.76)); pl.position.set(0, y + 8, pz); pl.rotation.x = 0;
    if (T < 39.7) look(camera, 3, y + 6, 16, 0, y + 6, -40, .03, T); else { const u = seg(T, 39.7, 40.76); look(camera, lerp(3, 2.5, u), y + 6, lerp(16, 15, u), 0, y + 7, -60, .08, T); }
    sh.focus(0, y, -20);
    return { popups: [...P(T, 38.45, 'STRAIGHT TOWARD...', '#ffffff', .13, false, 1.25), ...P(T, 39.77, 'AN AIRPLANE!', '#ef476f', .13, true)], punch: T > 39.7 ? 39.7 : 38.4, vignette: .25, speed: .3 };
  } };
});
// 19. Nina has one chance
S(40.76, 42.21, () => {
  const { sh, scene } = plaza(1); const camera = sh.camera;
  const N = nina('determined'); N.g.position.set(0, 0, 14); scene.add(N.g);
  const dot = otto('shock'); dot.g.position.set(-6, 70, -30); scene.add(dot.g);
  return { ...sh, update(T) {
    lookUpPose(N, T); N.armL.rotation.z = -.3; N.armR.rotation.z = .3; flailPose(dot, T);
    if (T < 41.37) { const u = ease(seg(T, 40.76, 41.37)); look(camera, lerp(5, 4, u), 2.6, lerp(30, 28, u), 0, 6.5, 14); } else { const u = easeOut(seg(T, 41.37, 42.21)); look(camera, lerp(2, 1.4, u), 5.4, lerp(25, 23, u), 0, 5.0, 14); }
    sh.focus(0, 0, 14);
    return { popups: [...P(T, 40.78, 'NINA...', '#c8b6ff', .13, true, .58), ...P(T, 41.37, 'ONE CHANCE!', '#ffd166', .13, true)], punch: 41.37, vignette: .3 };
  } };
});
// 20. deepest breath of her life
S(42.21, 44.93, () => {
  const { sh, scene } = plaza(1); const camera = sh.camera;
  const N = nina('determined'); N.g.position.set(0, 0, 14); scene.add(N.g);
  const leaves = []; const r = rng(8); for (let i = 0; i < 18; i++) { const m = rbox(.4, .1, .3, pick([0x8ac926, 0xffd166, 0xf78c6b]), .03); m.userData = { a: r() * 6.3, d: 3 + r() * 6, h: r() * 6 }; scene.add(m); leaves.push(m); }
  return { ...sh, update(T) {
    const k = ease(seg(T, 42.3, 44.6)); breathPose(N, T, k); N.setFace(k > .5 ? 'shock' : 'determined');
    leaves.forEach((m, i) => { const u = (T * .6 + i / 18) % 1; const d = m.userData.d * (1 - u * k); m.position.set(Math.cos(m.userData.a + u * 3) * d, 1 + m.userData.h * (1 - u) + 4 * u, 14 + Math.sin(m.userData.a + u * 3) * d); m.rotation.set(T * 4 + i, T * 3, 0); m.visible = k > .1; });
    if (T < 43.6) { const u = ease(seg(T, 42.21, 43.6)); look(camera, lerp(-10, -7, u), 4, lerp(24, 22, u), 0, 4.4, 14); } else { const u = easeIn(seg(T, 43.6, 44.93)); look(camera, lerp(1.4, .8, u), 5.2, lerp(25, 21.5, u), 0, 5.0, 14, .03 * u, T); }
    sh.focus(0, 0, 14);
    return { popups: P(T, 42.8, 'DEEP BREATH...', '#ffffff', .13, true), punch: 43.6, vignette: .35 + .2 * k };
  } };
});
// 21. GRANDPA!!! – the loudest shout ever
S(44.93, 46.5, () => {
  const { sh, scene } = plaza(1); const camera = sh.camera;
  const N = nina('shock'); N.g.position.set(0, 0, 14); scene.add(N.g); const rings = shoutRings(scene, 7, 0xffd166);
  const deb = debris(scene, 30, 9, 0xdccbaa); const gr = textSprite('GRANDPA!', '#ffd166', 1.6, 384); scene.add(gr);
  return { ...sh, update(T) {
    const u = Math.max(0, T - 45.25); const y = 30 * u + 14 * u * u; N.g.position.y = y; if (y < 2) shoutPose(N, T); else rocketPose(N); N.setFace('shock');
    deb(T - 45.25, { x: 0, y: .3, z: 14 }); rings(T * 1.6, new THREE.Vector3(0, 6.1 + y, 14.8), 1, camera); gr.position.set(Math.sin(T * 50) * .15, 9.5 + y, 15); gr.visible = T > 45.6;
    look(camera, lerp(1.6, 4, seg(T, 44.93, 46.5)), 3.5 + Math.min(y, 40) * .6, 28, 0, 5.2 + Math.min(y, 40), 14, .25 * Math.exp(-(T - 44.93) * 1.5), T); sh.focus(0, 0, 14);
    return { popups: P(T, 44.95, 'GRANDPAAA!', '#ffd166', .13, true), punch: 44.93, flash: .25 * Math.exp(-(T - 44.93) * 4), speed: 1 };
  } };
});
// 22. follow CTA – Nina rockets up past the buildings
S(46.5, 48.97, () => {
  const { sh, scene } = town({ seed: 13 }); const camera = sh.camera; cloudField(scene, 4, 10, 0, 60, 0, 60, 30, 30);
  const N = nina('determined'); scene.add(N.g); const trail = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .7, flatShading: true })); scene.add(m); trail.push(m); }
  return { ...sh, update(T) {
    const t = T - 46.5; const y = 18 + t * 16; N.g.position.set(0, y, 12); rocketPose(N); N.g.rotation.y = Math.sin(T * 1.5) * .3;
    trail.forEach((m, i) => { const a = ((T * 6 + i / 12) % 1); m.position.set(Math.sin(i * 2) * .5 * a, y - a * 8, 12); m.scale.setScalar(.5 + a * 1.5); m.material.opacity = .7 * (1 - a); });
    const a = lerp(.6, -.3, seg(T, 46.5, 48.97)); look(camera, Math.sin(a) * 18, y + 1, 12 + Math.cos(a) * 18, 0, y + 3, 12); sh.focus(0, y, 12);
    return { popups: P(T, 46.52, 'GO, NINA!', '#c8b6ff', .13, true), cta: { kind: 'follow', t0: 46.55, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, speed: .5 };
  } };
});
// 23. like a rocket
S(48.97, 50.21, () => {
  const { sh, scene } = sky({ seed: 8 }); const camera = sh.camera; const cl = cloudField(scene, 11, 14, 0, 100, -40, 90, 60, 30);
  const N = nina('determined'); scene.add(N.g);
  return { ...sh, update(T) {
    const t = T - 48.97; const y = 70 + t * 40; N.g.position.set(0, y, 0); rocketPose(N);
    look(camera, 8, y - 6, 16, 0, y + 3, 0, .06, T); sh.focus(0, y, 0);
    return { popups: P(T, 49.2, 'LIKE A ROCKET!', '#ffd166', .13, true), punch: 48.97, speed: .9 };
  } };
});
// 24. dodges the birds
S(50.21, 51.2, () => {
  const { sh, scene } = sky({ seed: 9 }); const camera = sh.camera; cloudField(scene, 12, 10, 0, 110, -10, 80, 30, 40);
  const N = nina('determined'); scene.add(N.g); const bs = []; const r = rng(4); for (let i = 0; i < 9; i++) { const b = bird(scene); b.scale.setScalar(1.3); b.o = new THREE.Vector3(-14 - r() * 10, 108 + r() * 8, (r() - .5) * 6); bs.push(b); }
  return { ...sh, update(T) {
    const t = T - 50.21; const y = 100 + t * 14; const dx = Math.sin(seg(T, 50.3, 50.9) * Math.PI) * 4; N.g.position.set(dx, y, 0); rocketPose(N); N.g.rotation.z = -dx * .08;
    bs.forEach((b, i) => { b.position.set(b.o.x + t * 30, b.o.y, b.o.z); b.flap(T + i); });
    look(camera, 6, y + 3, 22, dx, y + 4, 0, .05, T); sh.focus(0, y, 0);
    return { popups: P(T, 50.23, 'DODGE!', '#ffffff', .13, true), punch: 50.21, speed: .5 };
  } };
});
// 25a. grabs him...
S(51.2, 52.4, () => {
  const { sh, scene } = sky({ seed: 10 }); const camera = sh.camera; cloudField(scene, 13, 12, 0, 120, -10, 90, 30, 50);
  const N = nina('determined'); scene.add(N.g); const O = otto('shock'); scene.add(O.g);
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 51.2, 51.6)); const ny = lerp(112, 120, k); N.g.position.set(-.6, ny, 0); rocketPose(N);
    O.g.position.set(.8, 121 + Math.sin(T * 3) * .2, 0); flailPose(O, T); if (T > 51.6) { O.setFace('love'); N.setFace('grin'); N.armR.rotation.z = 2.2; }
    look(camera, 4, 124, 18, 0, 123, 0, .04, T); sh.focus(0, 120, 0);
    return { popups: P(T, 51.22, 'GRAB!', '#06d6a0', .13, true), punch: 51.6, speed: T < 51.6 ? .5 : 0 };
  } };
});
// 25b. ...one second before the plane
S(52.4, 53.64, () => {
  const { sh, scene } = sky({ seed: 10 }); const camera = sh.camera; cloudField(scene, 13, 12, 0, 120, -10, 90, 30, 50);
  const N = nina('grin'); scene.add(N.g); const O = otto('shock'); scene.add(O.g); const pl = plane(scene);
  return { ...sh, update(T) {
    const t = T - 52.4; const y = 120 - t * 3; N.g.position.set(-1, y, 0); rocketPose(N); N.armR.rotation.z = 2.2; O.g.position.set(1.4, y - .5, 0); flailPose(O, T);
    pl.position.set(lerp(-55, 55, seg(T, 52.4, 53.64)), y + 7.5, -5); pl.rotation.z = .05;
    look(camera, 0, y + 4, 30, 0, y + 5, -2, .25 * Math.exp(-Math.abs(T - 52.95) * 4), T); sh.focus(0, y, 0);
    return { popups: P(T, 52.42, '1 SECOND!', '#ef476f', .13, true), punch: 52.95, speed: .8 };
  } };
});
// 26. Shhh – they float down softly
function floatDown(t0, t1, opts) {
  S(t0, t1, () => {
    const env = opts.town ? town({ seed: 14, front: false }) : sky({ seed: 11 }); const { sh, scene } = env; const camera = sh.camera;
    if (!opts.town) cloudField(scene, 14, 14, 0, 80, 0, 80, 30, 50);
    const N = nina('calm'); scene.add(N.g); const O = otto('calm'); scene.add(O.g);
    return { ...sh, update(T) {
      const t = T - t0; const y = opts.y0 - t * opts.v + Math.sin(T * 1.5) * .3;
      N.g.position.set(-1.2 + Math.sin(T * .9) * .6, y, 0); O.g.position.set(1.4 + Math.sin(T * .9) * .6, y - .4, 0); N.g.rotation.z = Math.sin(T * 1.2) * .08; O.g.rotation.z = Math.sin(T * 1.2) * .08;
      if (opts.shush) { shushPose(N, T); } else { idlePose(N, T, .3); N.armR.rotation.z = 1.2; }
      idlePose(O, T, .3); O.armL.rotation.z = -1.2; O.legL.rotation.x = Math.sin(T * 1.5) * .2;
      opts.cam(camera, T, y); sh.focus(0, y, 0);
      return opts.o(T);
    } };
  });
}
floatDown(53.64, 55.0, { y0: 60, v: 3, shush: true, cam: (c, T, y) => { const u = easeOut(seg(T, 53.64, 54.3)); look(c, lerp(-1, -.6, u), y + 5.4, lerp(12, 9, u), -1, y + 5.4, 0); }, o: T => ({ popups: P(T, 53.66, 'SHHH...', '#c8b6ff', .13, true), punch: 53.64, vignette: .2 }) });
floatDown(55.0, 56.58, { town: true, y0: 18, v: 3, cam: (c, T, y) => look(c, lerp(-10, -4, seg(T, 55.0, 56.58)), y + 2, 22, 0, y + 3, 0), o: T => ({ popups: P(T, 55.24, 'FLOAT DOWN...', '#ffffff', .13, false) }) });
// 27. they land, the whole town cheers
S(56.58, 58.97, () => {
  const { sh, scene } = plaza(1, false); const camera = sh.camera; const cr = crowd(scene, 20, 5, [-16, 16, 16, 26]);
  const N = nina('happy'); scene.add(N.g); const O = otto('grin'); scene.add(O.g); N.g.rotation.y = O.g.rotation.y = Math.PI; cr.forEach(c => { c.g.rotation.y = Math.PI + (c.g.position.x > 0 ? .25 : -.25); });
  const conf = confettiSystem(scene, 70, new THREE.Vector3(0, 8, 14));
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 56.58, 57.0)); N.g.position.set(-1.6, lerp(3, 0, k), 12); O.g.position.set(1.6, lerp(2.6, 0, k), 12); idlePose(N, T, .3); cheerPose(O, T);
    cr.forEach(c => { if (T > 57.9) cheerPose(c, T + c.ph); else idlePose(c, T + c.ph); }); conf(T > 58.18 ? (T - 58.18) * .9 : -1);
    if (T < 57.9) { const u = ease(seg(T, 56.58, 57.9)); look(camera, lerp(-3, -1, u), 4, lerp(0, -2, u), 0, 4.2, 14); } else { const u = seg(T, 57.9, 58.97); look(camera, lerp(-6, -3, u), 8, lerp(-4, -6, u), 0, 4, 18); }
    sh.focus(0, 0, 14);
    return { popups: [...P(T, 56.92, 'THEY LAND!', '#06d6a0', .13, true, 1.0), ...P(T, 58.18, 'HOORAY!!!', '#ffd166', .13, true)], punch: T > 57.9 ? 57.9 : 56.58 };
  } };
});
// 28. the cheer is so loud – everybody flies away (hook answered)
S(58.97, 60.6, () => {
  const { sh, scene } = plaza(1, false); const camera = sh.camera; const cr = crowd(scene, 20, 5, [-16, 16, 16, 26]); cr.forEach(c => { c.g.rotation.y = Math.PI + (c.g.position.x > 0 ? .25 : -.25); });
  const N = nina('shock'); N.g.position.set(-1.6, 0, 12); scene.add(N.g); const O = otto('grin'); O.g.position.set(1.6, 0, 12); scene.add(O.g); N.g.rotation.y = O.g.rotation.y = Math.PI;
  const rings = shoutRings(scene, 6, 0xffd166);
  return { ...sh, update(T) {
    cr.forEach(c => { cheerPose(c, T + c.ph); c.setFace('grin'); c.g.position.y = Math.abs(Math.sin(T * 7 + c.ph)) * .5; }); cheerPose(O, T); idlePose(N, T, .3); N.head.rotation.x = -.2;
    rings(T, new THREE.Vector3(0, 7, 20), 1, camera);
    const u = ease(seg(T, 58.97, 60.6)); look(camera, lerp(-2, 2, u), 3, lerp(0, -3, u), 0, 5, 18, .1 * seg(T, 59.6, 60.6), T); sh.focus(0, 0, 16);
    return { popups: [...P(T, 59.0, 'BUT...', '#ffffff', .13, true, .9), ...P(T, 59.9, 'TOO LOUD!', '#ef476f', .13, true)], punch: T > 59.9 ? 59.9 : 58.97, vignette: .2 };
  } };
});
S(60.6, 62.14, () => {
  const { sh, scene } = plaza(1, false); const camera = sh.camera; const cr = crowd(scene, 20, 5, [-16, 16, 16, 26]);
  const N = nina('shock'); N.g.position.set(-1.6, 0, 12); scene.add(N.g); const O = otto('shock'); O.g.position.set(1.6, 0, 12); O.d = 0; O.v = 10; O.ph = 1; scene.add(O.g); cr.push(O); N.g.rotation.y = Math.PI; cr.forEach(c => c.g.rotation.y = Math.PI);
  return { ...sh, update(T) {
    rise(cr, T, 60.62, 1); lookUpPose(N, T);
    const k = easeOut(seg(T, 60.6, 62.14)); look(camera, lerp(-6, -3, k), 2.5, lerp(-2, 0, k), 0, lerp(7, 18, k), 16, .1, T); sh.focus(0, 6, 14);
    return { popups: P(T, 60.62, 'EVERYBODY FLIES AWAY!', '#ffd166', .13, true), punch: 60.6, speed: .6 };
  } };
});
// 29. only Nina stays on the ground
S(62.14, 63.89, () => {
  const { sh, scene } = plaza(1); const camera = sh.camera;
  const N = nina('calm'); N.g.position.set(0, 0, 12); scene.add(N.g);
  const far = []; const r = rng(21); for (let i = 0; i < 20; i++) { const c = randomChar('shock', {}); c.g.position.set((r() - .5) * 70, 40 + r() * 60, -10 - r() * 40); c.ph = r() * 9; scene.add(c.g); far.push(c); }
  return { ...sh, update(T) {
    idlePose(N, T, .2); far.forEach(c => { flailPose(c, T + c.ph); c.g.position.y += .08; });
    const u = ease(seg(T, 62.14, 63.89)); look(camera, lerp(0, 2, u), lerp(30, 22, u), lerp(30, 26, u), 0, 1, 12); sh.focus(0, 0, 12);
    return { popups: P(T, 62.16, 'ONLY NINA...', '#c8b6ff', .13, true), punch: 62.14, vignette: .35 };
  } };
});
// 30. "Shhh. Library rules."
S(63.89, 65.93, () => {
  const { sh, scene } = plaza(1); const camera = sh.camera;
  const N = nina('calm'); N.g.position.set(0, 0, 12); scene.add(N.g);
  return { ...sh, update(T) {
    shushPose(N, T); N.setFace(T > 64.5 ? 'grin' : 'calm');
    const u = easeOut(seg(T, 63.89, 64.3)); if (T < 64.5) look(camera, lerp(.8, .4, u), 5.3, lerp(24, 21.5, u), 0, 5.0, 12); else { const k = ease(seg(T, 64.5, 65.93)); look(camera, lerp(-2, -3, k), 5, lerp(22, 23, k), 0, 4.8, 12); }
    sh.focus(0, 0, 12);
    return { popups: [...P(T, 63.9, 'SHHH.', '#ffffff', .13, true, .6), ...P(T, 64.5, 'LIBRARY RULES.', '#c8b6ff', .13, true)], punch: T > 64.5 ? 64.5 : 63.89 };
  } };
});
// 31. end: Nina reads on a bench, the whole town floats above
S(65.93, 70.8, () => {
  const { sh, scene } = plaza(1); const camera = sh.camera;
  const N = nina('calm'); N.g.position.set(-14, 0, 2.4); scene.add(N.g); const bk = rbox(1.4, 1.0, .3, 0xe63946, .05); scene.add(bk);
  const far = []; const r = rng(22); for (let i = 0; i < 22; i++) { const c = randomChar('shock', {}); c.g.position.set(-14 + (r() - .5) * 50, 10 + r() * 22, -10 - r() * 30); c.ph = r() * 9; scene.add(c.g); far.push(c); }
  const O = otto('love'); O.g.position.set(-9, 9, 0); scene.add(O.g);
  return { ...sh, update(T) {
    sitPose(N, T); N.g.position.y = 0; N.armL.rotation.x = -1.3; N.armR.rotation.x = -1.3; bk.position.set(-14, 2.75, 3.6); bk.rotation.x = -1.1;
    far.forEach(c => { flailPose(c, T + c.ph, .4); c.g.position.y += Math.sin(T + c.ph) * .01; }); idlePose(O, T); O.armR.rotation.z = 2.4 + Math.sin(T * 8) * .3; O.g.position.y = 9 + Math.sin(T * 1.5) * .5;
    const u = ease(seg(T, 65.93, 70.8)); look(camera, lerp(-8, -11, u), lerp(3.5, 4.5, u), lerp(20, 22, u), -13, lerp(3.2, 4.6, u), 2); sh.focus(-13, 0, 2);
    return { endcard: T - 65.93, popups: P(T, 66.0, 'SHOUT OR WHISPER?', '#ffd166', .3, false, 1.9) };
  } };
});
