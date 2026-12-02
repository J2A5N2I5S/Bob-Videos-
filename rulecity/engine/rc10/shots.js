// RC10 – In a town where everyone swaps bodies at midnight (English, timed to rc10/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, checkerTex } from '../kit.js';

export const TOTAL = 62.4;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });
const P = (T, t0, text, color, y = .14, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const NCOLS = [0x5b4b8a, 0x3a5f8f, 0x8a4b6b, 0x2f6f6a, 0x7a5a3a, 0x4a4f8f];
const DCOLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6];
const NORA = { skin: SKINS.tan, shirt: 0xf2c230, pants: 0x3b5bdb, hair: 'long', hairColor: 0x8e44ad, shoes: 0xff5fa2, face: 'determined' };
const BAKER = { skin: SKINS.light, shirt: 0xffffff, pants: 0xdddddd, hair: 'bald', mustache: true, face: 'happy' };
const MAYOR = { skin: SKINS.pale, shirt: 0x2b2b2b, sleeve: 0x2b2b2b, pants: 0x1b1b1b, tie: 0xd6332f, hair: 'side', hairColor: 0x888888, glasses: true, face: 'neutral' };

// ---------- helpers ----------
function orb(scene, col = 0x8ff7ff) {
  const g = new THREE.Group(); scene.add(g);
  const core = new THREE.Mesh(new THREE.SphereGeometry(.55, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); g.add(core);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 12), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .45, depthWrite: false })); g.add(halo);
  const tail = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.5 - i * .07, 10, 8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .4 - i * .05, depthWrite: false })); scene.add(m); tail.push(m); }
  const light = new THREE.PointLight(col, 40, 14); g.add(light);
  g.userData.set = (p, prev = []) => { g.position.copy(p); halo.scale.setScalar(1 + Math.sin(performance.now() * 0) * 0); tail.forEach((m, i) => { const q = prev[i] || p; m.position.copy(q); m.visible = g.visible; }); };
  g.userData.hide = () => { g.visible = false; tail.forEach(m => m.visible = false); };
  return g;
}
// arc from a to b, u 0..1
const arcP = (a, b, u, h = 4) => new THREE.Vector3(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(u * Math.PI) * h, lerp(a.z, b.z, u));
function flyOrb(o, a, b, u, h = 4) { if (u <= 0 || u >= 1) { o.userData.hide(); return; } o.visible = true; const prev = []; for (let i = 1; i <= 6; i++) prev.push(arcP(a, b, clamp(u - i * .025), h)); o.userData.set(arcP(a, b, u, h), prev); }

function pigeon(parent, nora = false) {
  const g = new THREE.Group(); parent.add(g);
  const body = box(g, 1.6, 1.1, 1.0, 0x8c96a8, 0, 1.2, 0, .4);
  box(g, .9, .5, .9, 0x6f7a8e, -.9, 1.3, 0, .15).rotation.z = .3; // tail
  const head = new THREE.Group(); head.position.set(.8, 2.0, 0); g.add(head);
  box(head, .8, .8, .8, 0x5f6b80, 0, 0, 0, .3); box(head, .82, .3, .82, 0x4fbf9a, 0, -.4, 0, .1);
  box(head, .4, .18, .25, 0xffb030, .5, -.05, 0, .06);
  [-.28, .28].forEach(z => { const e = box(head, .12, .2, .2, 0xffffff, .38, .12, z, .05); box(head, .06, .12, .12, 0x111111, .44, .12, z, .03); });
  if (nora) { box(head, .9, .25, .9, 0x8e44ad, -.05, .45, 0, .1); box(head, .25, .8, .7, 0x8e44ad, -.42, .05, 0, .08); }
  const wl = new THREE.Group(); wl.position.set(0, 1.5, .5); g.add(wl); box(wl, 1.2, .15, 1.4, 0x7a8598, 0, 0, .7, .06);
  const wr = new THREE.Group(); wr.position.set(0, 1.5, -.5); g.add(wr); box(wr, 1.2, .15, 1.4, 0x7a8598, 0, 0, -.7, .06);
  [-.25, .25].forEach(z => box(g, .12, .6, .12, 0xff8a6a, .1, .35, z, .03));
  g.userData = { head, wl, wr, flap(T, k = 1) { wl.rotation.x = -(.3 + Math.sin(T * 28) * .9) * k; wr.rotation.x = (.3 + Math.sin(T * 28) * .9) * k; }, fold() { wl.rotation.x = 0; wr.rotation.x = 0; } };
  return g;
}
function cat(parent) {
  const g = new THREE.Group(); parent.add(g); const c = 0xf08a30;
  box(g, 3.0, 1.4, 1.4, c, 0, 2.0, 0, .4);
  const head = new THREE.Group(); head.position.set(1.8, 2.8, 0); g.add(head); box(head, 1.3, 1.2, 1.3, c, 0, 0, 0, .35);
  box(head, .3, .45, .35, c, -.1, .75, .35, .05); box(head, .3, .45, .35, c, -.1, .75, -.35, .05);
  [-.3, .3].forEach(z => { box(head, .1, .3, .22, 0x9cff5a, .66, .15, z, .04); box(head, .1, .25, .07, 0x111111, .7, .15, z, .02); });
  box(head, .12, .15, .2, 0xff7fae, .67, -.15, 0, .04);
  const legs = [[1, .45], [1, -.45], [-1, .45], [-1, -.45]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 1.4, z); g.add(l); box(l, .45, 1.4, .45, c, 0, -.7, 0, .1); return l; });
  const tail = box(g, .3, 2, .3, c, -1.6, 3, 0, .1); tail.rotation.z = .5;
  g.userData = { legs, head, run(T) { legs.forEach((l, i) => l.rotation.z = Math.sin(T * 18 + (i % 2) * Math.PI + (i > 1 ? 1 : 0)) * .7); } };
  return g;
}
function moon(scene, x = -40, y = 70, z = -120) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6c8 })); m.position.set(x, y, z); scene.add(m);
  const st = new THREE.Group(); scene.add(st); const r = rng(4);
  for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.35 + r() * .3, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.position.set((r() - .5) * 360, 40 + r() * 120, -150 - r() * 60); st.add(s); }
  return m;
}
function nightShell(shadow = 30) {
  const sh = makeShell({ sky: 0x1b2350, fog: [120, 420], sun: 1.1, hemi: 1.0, shadowSize: shadow });
  sh.sun.color.setHex(0xbcd0ff); sh.hemi.color.setHex(0x9fb4ff); sh.hemi.groundColor.setHex(0x40406a);
  return sh;
}
function clockFace(time = '12') {
  return canvasTex(256, 256, g => { g.fillStyle = '#fff8dc'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#3a2a1a'; g.stroke(); g.fillStyle = '#3a2a1a'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(String(i), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); } });
}
// clock tower at (x,z), returns {g, hourH, minH, bell, topY}
function clockTower(scene, x = 0, z = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 10, 30, 10, 0xc9a77a, 0, 15, 0, .2); box(g, 11, 1, 11, 0x8a6a4a, 0, 30.5, 0, .1);
  for (let i = 0; i < 6; i++) box(g, 10.2, .4, 10.2, 0xb08f64, 0, 4 + i * 4.5, 0, .05);
  const face = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), new THREE.MeshStandardMaterial({ map: clockFace(), emissive: 0xfff2b0, emissiveIntensity: .35 })); face.position.set(0, 24, 5.06); g.add(face);
  const hourH = new THREE.Group(); hourH.position.set(0, 24, 5.2); g.add(hourH); box(hourH, .35, 2.0, .12, 0x1a1a1a, 0, .9, 0, .04);
  const minH = new THREE.Group(); minH.position.set(0, 24, 5.3); g.add(minH); box(minH, .25, 3.0, .12, 0x1a1a1a, 0, 1.4, 0, .04);
  // belfry
  [[-4.3, -4.3], [4.3, -4.3], [-4.3, 4.3], [4.3, 4.3]].forEach(([a, b]) => box(g, 1.2, 7, 1.2, 0xc9a77a, a, 34.5, b, .1));
  box(g, 11, 1, 11, 0x8a6a4a, 0, 38.5, 0, .1);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(8, 7, 4), M(0x8a3a3a, { flatShading: true })); roof.position.set(0, 42.5, 0); roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  const bell = new THREE.Group(); bell.position.set(0, 37.6, 0); g.add(bell);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.4, 3, 16, 1, true), M(0xe0b040, { metalness: .6, roughness: .3, side: THREE.DoubleSide })); b.position.y = -1.8; bell.add(b);
  const top = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xe0b040, { metalness: .6, roughness: .3 })); top.position.y = -.3; bell.add(top);
  return { g, hourH, minH, bell, topY: 31, setTime(h, m) { minH.rotation.z = -m / 60 * Math.PI * 2; hourH.rotation.z = -(h % 12 + m / 60) / 12 * Math.PI * 2; } };
}
function nightTown(o = {}) {
  const sh = nightShell(o.shadow ?? 30); const { scene } = sh;
  ground(scene, 0x5a5f6e, 1200); patch(scene, 0, 12, 1200, 10, 0x3a3e48, .02);
  for (let x = -300; x < 300; x += 8) patch(scene, x, 12, 3.5, .35, 0xdddddd, .03);
  for (let i = 0; i < 16; i++) { const b = building(scene, -90 + i * 12, -10, 11, 12 + (i * 5) % 9, 10, NCOLS[i % 6]); b.material.emissive = new THREE.Color(0x332a10); }
  for (let i = 0; i < 14; i++) building(scene, -84 + i * 13, 40, 12, 12 + (i * 3) % 9, 10, NCOLS[(i + 2) % 6]);
  for (let x = -60; x <= 60; x += 20) { lamp(scene, x, 6.5); const l = new THREE.PointLight(0xffd890, 30, 18); l.position.set(x, 7, 7); scene.add(l); }
  moon(scene);
  return { sh, scene };
}
function dayTown() {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [150, 480], shadowSize: 40 }); const { scene } = sh;
  ground(scene, 0xcfc4ae, 1200); patch(scene, 0, 12, 1200, 10, 0x5f6670, .02);
  for (let i = 0; i < 16; i++) building(scene, -90 + i * 12, -10, 11, 12 + (i * 5) % 9, 10, DCOLS[i % 7]);
  for (let i = 0; i < 14; i++) building(scene, -84 + i * 13, 40, 12, 12 + (i * 3) % 9, 10, DCOLS[(i + 2) % 7]);
  [-30, -6, 18, 42].forEach(x => tree(scene, x, -3, 0x3fae4a, .9));
  return { sh, scene };
}
function sleepPose(c) { resetPose(c); c.setFace('sleep'); }
function lieDown(c, x, y, z, ry = 0) { c.g.position.set(x, y, z); c.g.rotation.set(-Math.PI / 2, 0, 0); c.g.rotation.order = 'YXZ'; c.g.rotation.y = ry; }
function bed(scene, x, z, col = 0x4f7fd9, w = 5, l = 9) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, w, 1.6, l, 0x8a5a3a, 0, .8, 0, .1); box(g, w - .2, .6, l - .2, 0xffffff, 0, 1.9, 0, .2); box(g, w - .1, .5, l * .6, col, 0, 2.3, l * .18, .2);
  box(g, w - .8, .6, 1.6, 0xffffff, 0, 2.4, -l / 2 + 1.2, .25); box(g, w, 3.5, .5, 0x8a5a3a, 0, 1.75, -l / 2, .1);
  return g;
}
function chefHat(c) { const h = new THREE.Group(); c.head.add(h); h.position.set(0, 1.5, 0); box(h, 1.2, .4, 1.2, 0xffffff, 0, 0, 0, .1); const p = new THREE.Mesh(new THREE.SphereGeometry(.85, 14, 10), M(0xffffff)); p.position.y = .75; p.scale.y = .8; h.add(p); return h; }
function pacifier(c) { const g = new THREE.Group(); c.head.add(g); g.position.set(0, .45, .72); box(g, .55, .4, .1, 0x7fd0ff, 0, 0, 0, .08); box(g, .2, .2, .2, 0xff7fae, 0, 0, .1, .08); return g; }
function shards(scene, n, o) {
  const r = rng(13); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.4 + r() * .6, .4 + r() * .6, .05), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .7, roughness: .1 })); scene.add(m); ps.push({ m, v: new THREE.Vector3(2 + r() * 6, (r() - .2) * 6, (r() - .5) * 6), s: r() * 9 }); }
  return t => ps.forEach(p => { if (t < 0) { p.m.visible = false; return; } p.m.visible = true; p.m.position.set(o.x + p.v.x * t, Math.max(.05, o.y + p.v.y * t - 9 * t * t), o.z + p.v.z * t); p.m.rotation.set(p.s * t, p.s * t * .5, p.s * t * .8); });
}
function sparkles(scene, n, col = 0xfff2a0) {
  const r = rng(31); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.3, 0), new THREE.MeshBasicMaterial({ color: col })); scene.add(m); ps.push({ m, a: r() * 7, r: 1.5 + r() * 2.5, y: r() * 6, sp: 1 + r() * 2 }); }
  return (T, c, k = 1) => ps.forEach(p => { p.m.visible = k > 0; const a = p.a + T * p.sp; p.m.position.set(c.x + Math.cos(a) * p.r, c.y + p.y + Math.sin(T * 3 + p.a) * .5, c.z + Math.sin(a) * p.r); p.m.scale.setScalar(k * (.6 + .4 * Math.sin(T * 8 + p.a))); });
}
function flyPose(c, T) { resetPose(c); c.armL.rotation.z = -1.5; c.armR.rotation.z = 1.5; c.legL.rotation.x = .2 + Math.sin(T * 4) * .1; c.legR.rotation.x = -.1 - Math.sin(T * 4) * .1; c.hips.position.y = 2; }
const TW = { x: 0, z: -2 }; // tower position in tower scenes

// ---------- 1. Hook (0 - 5.0) ----------
S(0, 5.0, () => {
  const W = nightTown(); const { sh, scene } = W; const camera = sh.camera;
  const a = makeChar(BAKER); a.g.position.set(-2.6, 0, 6); a.g.rotation.y = .5; scene.add(a.g);
  const b = makeChar({ ...NORA, hair: 'curly', hairColor: 0x111111, shirt: 0xff5fa2, face: 'happy' }); b.g.position.set(2.6, 0, 6); b.g.rotation.y = -.5; scene.add(b.g);
  const o1 = orb(scene, 0x8ff7ff), o2 = orb(scene, 0xffa0f0);
  const pa = new THREE.Vector3(-2.6, 5.6, 6.5), pb = new THREE.Vector3(2.6, 5.6, 6.5);
  return {
    ...sh, update(T) {
      const u = seg(T, 2.2, 3.4);
      idlePose(a, T); idlePose(b, T + 1);
      if (u > 0 && u < 1) { a.setFace('sleep'); b.setFace('sleep'); } else if (u >= 1) { a.setFace('shock'); b.setFace('shock'); a.armL.rotation.z = -2.4; a.armR.rotation.z = 2.4; b.armL.rotation.z = -2.4; b.armR.rotation.z = 2.4; } else { a.setFace('happy'); b.setFace('happy'); }
      flyOrb(o1, pa, pb, u, 1.2); flyOrb(o2, pb, pa, u, 2.2);
      const k = ease(T / 5); look(camera, lerp(-3, 2, k), lerp(5, 6, k), lerp(24, 18, k), 0, 4.8, 5, u > 0 && u < 1 ? .06 : 0, T);
      sh.focus(0, 0, 6);
      return { vignette: .35, flash: T > 3.3 && T < 3.6 ? (3.6 - T) * 2 : 0, popups: [...P(T, .2, 'BODY SWAP', '#8ff7ff', .13, true), ...P(T, 2.0, 'AT MIDNIGHT!', '#ffffff', .22, false), ...P(T, 3.4, '?!', '#ffd23a', .3, true)] };
    }
  };
});

// ---------- 2. Clock tower rings (5.0 - 7.4) ----------
S(5.0, 7.4, () => {
  const W = nightTown({ shadow: 40 }); const { sh, scene } = W; const camera = sh.camera;
  const ct = clockTower(scene, TW.x, TW.z);
  return {
    ...sh, update(T) {
      const m = lerp(57, 60, ease(seg(T, 5.0, 6.6))); ct.setTime(11 + m / 60 >= 12 ? 12 : 11, m >= 60 ? 0 : m);
      const ring = T > 6.6 ? Math.sin((T - 6.6) * 9) * .5 * Math.exp(-(T - 6.6) * .6) : 0; ct.bell.rotation.z = ring;
      const k = ease(seg(T, 5.0, 7.4));
      if (T < 6.6) look(camera, 0, lerp(16, 22, k), TW.z + lerp(40, 30, k), 0, 24, TW.z);
      else look(camera, 6, 30, TW.z + 22, 0, 33, TW.z, .15, T);
      sh.focus(TW.x, 0, TW.z);
      return { vignette: .3, popups: [...P(T, 5.6, '12:00', '#fff2b0', .13, true, 1.0), ...P(T, 6.7, 'DONG!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 3. BOOM – souls fly (7.4 - 10.3) ----------
S(7.4, 10.3, () => {
  const W = nightTown(); const { sh, scene } = W; const camera = sh.camera;
  const ppl = []; const pos = [[-9, 3], [-3, 7], [3, 4], [9, 7], [-6, 10], [6, 10]];
  pos.forEach(([x, z], i) => { const c = randomChar('calm'); c.g.position.set(x, 0, z); c.g.rotation.y = (i % 2 ? -.4 : .4); scene.add(c.g); ppl.push(c); });
  const orbs = pos.map((_, i) => orb(scene, [0x8ff7ff, 0xffa0f0, 0xfff27a, 0x9cff9c, 0xffb080, 0xb0a0ff][i]));
  const order = [3, 4, 5, 0, 1, 2];
  return {
    ...sh, update(T) {
      const u = seg(T, 7.5, 8.9);
      ppl.forEach((c, i) => { idlePose(c, T + i); if (u > 0 && u < 1) { c.setFace('sleep'); c.hips.rotation.x = -.2; c.head.rotation.x = -.4; } else if (u >= 1) { c.setFace(i % 2 ? 'shock' : 'grin'); c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; c.hips.position.y = 2 + Math.abs(Math.sin(T * 10 + i)) * .5; } else c.setFace('calm'); });
      pos.forEach(([x, z], i) => { const [x2, z2] = pos[order[i]]; flyOrb(orbs[i], new THREE.Vector3(x, 5.6, z + .5), new THREE.Vector3(x2, 5.6, z2 + .5), u, 1.5 + i % 3); });
      const k = ease(seg(T, 7.4, 10.3)); look(camera, lerp(-6, 6, k), lerp(9, 8, k), lerp(30, 27, k), 0, 5.5, 6, u > 0 && u < 1 ? .12 : 0, T);
      sh.focus(0, 0, 6);
      return { vignette: .3, speed: u > 0 && u < 1 ? .8 : 0, flash: T > 7.4 && T < 7.7 ? (7.7 - T) * 3 : 0, flashColor: '200,255,255', popups: [...P(T, 7.45, 'BOOM!', '#8ff7ff', .13, true, 1.2), ...P(T, 8.95, 'SWAPPED!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 4. Baker → baby (10.3 - 12.1) ----------
S(10.3, 12.1, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 15 }); const { scene, camera } = sh;
  const ft = checkerTex('#ffe0ec', '#ffffff', 10); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0xbfe6ff, new THREE.MeshStandardMaterial({ map: ft }));
  const crib = new THREE.Group(); scene.add(crib); box(crib, 7, .5, 5, 0xffffff, 0, 2, 0, .1); for (let i = 0; i < 8; i++) { box(crib, .25, 3, .25, 0xffffff, -3.3 + i * .94, 3.3, 2.4, .05); box(crib, .25, 3, .25, 0xffffff, -3.3 + i * .94, 3.3, -2.4, .05); } box(crib, 7, .3, .3, 0xffffff, 0, 4.8, 2.4, .05); box(crib, 7, .3, .3, 0xffffff, 0, 4.8, -2.4, .05);
  [[-3.3, 2.3], [3.3, 2.3], [-3.3, -2.3], [3.3, -2.3]].forEach(([x, z]) => box(crib, .4, 2, .4, 0xffffff, x, 1, z, .05));
  const baby = makeChar({ ...BAKER, shirt: 0xbfe6ff, pants: 0xbfe6ff, face: 'shock' }); baby.g.scale.setScalar(.6); baby.g.position.set(0, 2.25, 0); scene.add(baby.g);
  chefHat(baby);
  const roll = box(scene, 1.2, .6, .6, 0xd9a050, 1.6, 2.6, .8, .3);
  const mob = new THREE.Group(); mob.position.set(0, 9, 0); scene.add(mob); [0xff5fa2, 0xffd23a, 0x4fc3ff].forEach((c, i) => { const a = i / 3 * Math.PI * 2; const s = new THREE.Mesh(new THREE.OctahedronGeometry(.5, 0), M(c)); s.position.set(Math.cos(a) * 1.6, -1.2, Math.sin(a) * 1.6); mob.add(s); });
  return {
    ...sh, update(T) {
      resetPose(baby); baby.legL.rotation.x = baby.legR.rotation.x = -1.5; baby.hips.position.y = 1.1; baby.armL.rotation.z = -2.3 - Math.sin(T * 12) * .3; baby.armR.rotation.z = 2.3 + Math.sin(T * 12) * .3; baby.g.rotation.y = .3;
      mob.rotation.y = T * .8;
      const k = ease(seg(T, 10.3, 12.1)); look(camera, lerp(2, 1, k), lerp(10.5, 9.5, k), lerp(9, 7, k), 0, 3.4, 0);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 10.5, 'BAKER', '#ffffff', .13, true), ...P(T, 11.7, '= BABY', '#ff9ac0', .23, true)] };
    }
  };
});

// ---------- 5. Baby → mayor (12.1 - 16.7) ----------
S(12.1, 16.7, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 15 }); const { scene, camera } = sh;
  const ft = checkerTex('#8a5a3a', '#6a4028', 10); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0x2f5f4a, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 9, .4, 4, 0x7a4a2a, 0, 2.6, 1, .05); box(scene, 8.6, 2.4, 3.6, 0x6a3a1a, 0, 1.2, 1, .1);
  const flag = sign('MAYOR', 6, 1.4, '#d6332f', '#ffd23a'); flag.position.set(0, 9, -11.8); scene.add(flag);
  const paper = box(scene, 2.2, .06, 1.6, 0xffffff, .5, 2.85, 2.2, .01);
  const pen = box(scene, .15, .15, 1.2, 0xffd23a, 1.4, 3.8, 2.2, .04);
  const mayor = makeChar(MAYOR); mayor.g.position.set(0, 0, -1.4); scene.add(mayor.g); pacifier(mayor);
  const law = sign('LAW #1:\nNO BEDTIME\nEVER!', 5, 4.2, '#fff8dc', '#c0392b', { border: '#c0392b' }); scene.add(law);
  const kids = []; for (let i = 0; i < 4; i++) { const c = randomChar('grin'); c.g.scale.setScalar(.6); c.g.position.set(-9 + (i % 2) * 18 + (i > 1 ? (i % 2 ? -3 : 3) : 0), 0, 4); scene.add(c.g); kids.push(c); }
  const conf = confettiSystem(scene, 60, new THREE.Vector3(0, 8, 2));
  return {
    ...sh, update(T) {
      resetPose(mayor); mayor.armR.rotation.x = -1.2 + (T > 13.6 && T < 14.6 ? Math.sin(T * 30) * .15 : 0); mayor.armL.rotation.x = -.8; mayor.setFace(T > 14.4 ? 'grin' : 'happy');
      mayor.hips.position.y = 2 + Math.sin(T * 6) * .05; mayor.g.position.y = .6; mayor.head.rotation.z = Math.sin(T * 3) * .15;
      pen.position.set(1.4 + (T > 13.6 && T < 14.6 ? Math.sin(T * 30) * .4 : 0), 3.0, 2.2);
      const show = seg(T, 14.4, 14.8); law.visible = show > 0; law.position.set(-3.2, lerp(4, 7.5, easeOut(show)), 3.4); law.rotation.z = Math.sin(T * 4) * .05;
      kids.forEach((c, i) => { c.g.visible = T > 15.0; cheerPose(c, T + i); });
      conf(T > 15.0 ? T - 15.0 : -1);
      const k = ease(seg(T, 12.1, 16.7));
      if (T < 14.4) look(camera, lerp(-2, -.5, k), 6.8, lerp(12, 10, k), 0, 5.6, 0); else look(camera, -1.5, 6.8, 15, -1.5, 5.8, 1);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 12.3, 'BABY', '#ff9ac0', .13, true, 1.3), ...P(T, 13.2, '= MAYOR', '#ffd23a', .13, true, 1.2), ...P(T, 15.2, 'NO BEDTIME!', '#7dff6a', .13, true)] };
    }
  };
});

// ---------- 6. Grandma bodybuilder (16.7 - 20.2) ----------
S(16.7, 20.2, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 15 }); const { scene, camera } = sh;
  const ft = checkerTex('#ffffff', '#9fd6c0', 10); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0xfff0c0, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 14, 4, 3, 0xffffff, 0, 2, -9.5, .1); box(scene, 14, .4, 3.4, 0xd9c09a, 0, 4.2, -9.4, .05);
  for (let i = 0; i < 4; i++) box(scene, 2.5, 2.5, 1.5, 0xbfe0ff, -5 + i * 3.3, 9, -11, .1);
  const gm = makeChar({ skin: SKINS.pale, shirt: 0xff5fa2, pants: 0x23314d, hair: 'bun', hairColor: 0xdddddd, glasses: true, face: 'determined' }); scene.add(gm.g);
  gm.torso.scale.set(1.35, 1.1, 1.2); [gm.armL, gm.armR].forEach(a => a.children.forEach(m => m.scale.set(1.6, 1, 1.6))); gm.armL.position.x = -1.9; gm.armR.position.x = 1.9;
  const jar = new THREE.Group(); scene.add(jar);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 1.6, 18), new THREE.MeshStandardMaterial({ color: 0xa8e090, transparent: true, opacity: .75, roughness: .1 })); jar.add(glass);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.CapsuleGeometry(.18, .7, 4, 8), M(0x4f8a2a)); p.position.set(-.3 + i * .3, 0, 0); jar.add(p); }
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .3, 18), M(0xd6332f)); scene.add(lid);
  const ppl = []; for (let i = 0; i < 2; i++) { const c = randomChar('shock'); c.g.position.set(i ? 7 : -7, 0, -2); c.g.rotation.y = i ? -.6 : .6; scene.add(c.g); ppl.push(c); }
  return {
    ...sh, update(T) {
      gm.g.position.set(0, 0, 0); resetPose(gm); gm.hips.position.y = 2;
      const pop = T > 18.9;
      gm.armL.rotation.x = -.95; gm.armR.rotation.x = -.95; gm.armL.rotation.z = .55; gm.armR.rotation.z = -.55;
      if (!pop) { const s = Math.sin(T * 30) * .05; gm.armR.rotation.y = s; gm.hips.position.y = 2 + Math.abs(s); gm.setFace('determined'); }
      else { gm.setFace('grin'); gm.armR.rotation.z = -.2 - ease(seg(T, 18.9, 19.2)) * .8; }
      jar.position.set(0, 3.7, 2.4);
      const lu = T - 18.9; if (lu > 0) { lid.position.set(lu * 3, 4.7 + lu * 9 - lu * lu * 9, 2.4 + lu * 2); lid.rotation.set(lu * 9, 0, lu * 7); } else { lid.position.set(0, 4.65, 2.4); lid.rotation.set(0, T * 20 * 0, 0); }
      ppl.forEach((c, i) => { idlePose(c, T + i); if (pop) { cheerPose(c, T + i); c.setFace('grin'); } });
      const k = ease(seg(T, 16.7, 20.2)); look(camera, lerp(-4, 3, k), lerp(8.5, 8, k), lerp(16, 13, k), 0, 5.0, 1, pop && T < 19.3 ? .12 : 0, T);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 16.9, 'GRANDMA', '#ffffff', .13, true, 1.1), ...P(T, 17.9, '= BODYBUILDER', '#ff9a3a', .13, true, 1.0), ...P(T, 18.95, 'POP!', '#7dff6a', .13, true)] };
    }
  };
});

// ---------- 7. Sleep next to someone rich (20.2 - 23.2) ----------
S(20.2, 23.2, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: .9, hemi: .9, shadowSize: 15 }); const { scene, camera } = sh;
  sh.hemi.color.setHex(0x9fb4ff);
  const ft = checkerTex('#3a3a6a', '#2a2a50', 10); ft.repeat.set(3, 3); room(scene, 30, 24, 12, 0x3a3a70, new THREE.MeshStandardMaterial({ map: ft }));
  bed(scene, 0, 0, 0xd4a017, 8, 9);
  const rich = makeChar({ skin: SKINS.light, shirt: 0x2b2b2b, pants: 0x2b2b2b, hair: 'tophat', mustache: true, face: 'sleep' }); scene.add(rich.g); lieDown(rich, 1.8, 2.6, 3);
  const sneak = makeChar({ skin: SKINS.brown, shirt: 0x16a085, pants: 0x23314d, hair: 'spiky', hairColor: 0x111111, face: 'grin' }); scene.add(sneak.g); lieDown(sneak, -1.8, 2.6, 3);
  const bags = []; for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), M(0xc8a060)); b.position.set(6 + i * .4, 1, -3 + i * 2.2); b.scale.y = 1.1; scene.add(b); const s = sign('$', .9, .9, '#c8a060', '#2a6a2a', { border: '#c8a060' }); s.position.set(6 + i * .4, 1.2, -2 + i * 2.2); scene.add(s); bags.push(b); }
  const zz = []; for (let i = 0; i < 3; i++) { const z = sign('Z', .9, .9, '#3a3a70', '#ffffff', { border: '#3a3a70' }); scene.add(z); zz.push(z); }
  return {
    ...sh, update(T) {
      rich.setFace('sleep'); sneak.setFace(T > 21.4 ? 'grin' : 'sleep'); sneak.head.rotation.y = T > 21.4 ? -.5 : 0;
      zz.forEach((z, i) => { const u = ((T * .7 + i / 3) % 1); z.position.set(2.5 + u * 1.5, 4 + u * 3, -3); z.scale.setScalar(.5 + u); });
      const k = ease(seg(T, 20.2, 23.2)); look(camera, lerp(0, 1, k), lerp(14, 11, k), lerp(9, 7, k), 0, 2.4, -1.5);
      sh.focus(0, 0, 0);
      return { vignette: .3, popups: [...P(T, 20.9, 'SLEEP NEXT TO', '#ffffff', .13, true, 99), ...P(T, 22.3, 'RICH = $$$', '#ffd23a', .23, true)] };
    }
  };
});

// ---------- 8. Nora hates swapping (23.2 - 26.2) ----------
S(23.2, 26.2, () => {
  const W = nightTown({ shadow: 25 }); const { sh, scene } = W; const camera = sh.camera;
  const n = makeChar(NORA); n.g.position.set(0, 0, 6); scene.add(n.g);
  const ns = sign('NO\nSWAPPING!', 3.6, 3, '#d6332f', '#ffffff'); ns.position.set(-3.6, 6, 3); scene.add(ns); box(scene, .3, 5, .3, 0x333333, -3.6, 2.5, 2.8, .04);
  return {
    ...sh, update(T) {
      resetPose(n); n.setFace(T < 24.2 ? 'determined' : 'angry');
      // arms crossed
      n.armL.rotation.x = -1.4; n.armR.rotation.x = -1.4; n.armL.rotation.z = .9; n.armR.rotation.z = -.9; n.armR.position.z = .25;
      n.hips.position.y = 2 + Math.sin(T * 2) * .03; n.head.rotation.y = Math.sin(T * 1.5) * .2; n.g.rotation.y = -.25;
      const k = ease(seg(T, 23.2, 26.2)); look(camera, lerp(5, 2, k), lerp(5, 5.5, k), lerp(18, 13, k), -.5, 4.8, 5);
      sh.focus(0, 0, 6);
      return { vignette: .3, popups: [...P(T, 23.4, 'NORA', '#d08aff', .13, true, 1.2), ...P(T, 24.4, 'HATES SWAPPING', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 9. Climbs the clock tower (26.2 - 30.2) ----------
S(26.2, 30.2, () => {
  const W = nightTown({ shadow: 45 }); const { sh, scene } = W; const camera = sh.camera;
  const ct = clockTower(scene, TW.x, TW.z); ct.setTime(11, 50);
  const n = makeChar(NORA); scene.add(n.g);
  return {
    ...sh, update(T) {
      const u = ease(seg(T, 26.3, 28.6));
      if (u < 1) { // climbing the front wall
        const y = lerp(0, 31, u); n.g.position.set(-2.5, y, TW.z + 5.6); n.g.rotation.y = Math.PI; resetPose(n);
        const s = Math.sin(T * 12); n.armL.rotation.x = -2.8 + s * .4; n.armR.rotation.x = -2.8 - s * .4; n.legL.rotation.x = -.6 + s * .5; n.legR.rotation.x = -.6 - s * .5; n.setFace('determined');
        look(camera, 10, y + 5, TW.z + 26, -1, y + 4, TW.z);
      } else { // sitting alone on the top
        n.g.position.set(0, 31, TW.z + 3.5); n.g.rotation.y = 0; resetPose(n); n.legL.rotation.x = n.legR.rotation.x = -1.5; n.hips.position.y = 1.1;
        n.armL.rotation.x = -1.2; n.armR.rotation.x = -1.2; n.setFace('calm');
        const k = ease(seg(T, 28.6, 30.2)); look(camera, lerp(6, 12, k), lerp(37, 42, k), TW.z + lerp(18, 26, k), 0, 34, TW.z + 2);
      }
      sh.focus(TW.x, 30, TW.z);
      return { vignette: .3, popups: [...P(T, 26.6, 'CLIMB!', '#ffd23a', .13, true, 1.6), ...P(T, 28.7, 'ALONE AT THE TOP', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 10. Midnight – bell (30.2 - 33.0) ----------
S(30.2, 33.0, () => {
  const W = nightTown({ shadow: 45 }); const { sh, scene } = W; const camera = sh.camera;
  const ct = clockTower(scene, TW.x, TW.z);
  const n = makeChar(NORA); scene.add(n.g); n.g.position.set(0, 31, TW.z + 3.5);
  const pg = pigeon(scene); pg.position.set(3.4, 31, TW.z + 3.8); pg.rotation.y = -Math.PI / 2 - .6;
  return {
    ...sh, update(T) {
      const m = lerp(58, 60, ease(seg(T, 30.2, 31.7))); ct.setTime(m >= 60 ? 12 : 11, m >= 60 ? 0 : m);
      const ring = T > 31.7 ? Math.sin((T - 31.7) * 9) * .6 : 0; ct.bell.rotation.z = ring;
      resetPose(n); n.legL.rotation.x = n.legR.rotation.x = -1.5; n.hips.position.y = 1.1; n.armL.rotation.x = -1.2; n.armR.rotation.x = -1.2;
      n.setFace(T > 31.7 ? 'shock' : 'calm'); if (T > 31.7) { n.armL.rotation.z = -2.4; n.armR.rotation.z = 2.4; }
      pg.userData.fold(); pg.userData.head.rotation.z = Math.sin(T * 6) * .2;
      if (T < 31.7) { const k = ease(seg(T, 30.2, 31.7)); look(camera, 0, 24, TW.z + lerp(22, 16, k), 0, 24, TW.z); }
      else look(camera, 4, 36.5, TW.z + 15, 1, 34, TW.z + 2, .15, T);
      sh.focus(TW.x, 30, TW.z);
      return { vignette: .5, popups: [...P(T, 30.4, '11:59', '#fff2b0', .13, true, 1.3), ...P(T, 31.75, 'DONG!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 11. Soul → pigeon (33.0 - 35.7) ----------
S(33.0, 35.7, () => {
  const W = nightTown({ shadow: 45 }); const { sh, scene } = W; const camera = sh.camera;
  const ct = clockTower(scene, TW.x, TW.z); ct.setTime(12, 0);
  const n = makeChar(NORA); scene.add(n.g); n.g.position.set(0, 31, TW.z + 3.5);
  const pg = pigeon(scene); pg.position.set(3.4, 31, TW.z + 3.8); pg.rotation.y = -Math.PI / 2 - .6;
  const o = orb(scene, 0xd08aff);
  return {
    ...sh, update(T) {
      ct.bell.rotation.z = Math.sin((T - 31.7) * 9) * .4;
      resetPose(n); n.legL.rotation.x = n.legR.rotation.x = -1.5; n.hips.position.y = 1.1;
      const u = seg(T, 33.3, 34.7);
      n.setFace(u > 0 ? 'sleep' : 'shock'); n.head.rotation.x = u > 0 ? -.3 : 0;
      flyOrb(o, new THREE.Vector3(0, 36.6, TW.z + 4), new THREE.Vector3(3.6, 33.2, TW.z + 4), u, 2.5);
      pg.userData.fold(); if (T > 34.7) { pg.userData.flap(T, .6); pg.position.y = 31 + Math.abs(Math.sin(T * 8)) * .4; }
      const k = ease(seg(T, 33.0, 35.7)); look(camera, lerp(1, 4, k), lerp(37, 34.5, k), TW.z + lerp(15, 11, k), lerp(1, 3.2, k), lerp(34.5, 33, k), TW.z + 3);
      sh.focus(TW.x, 30, TW.z);
      return { vignette: .45, popups: [...P(T, 34.8, 'PIGEON?!', '#d08aff', .13, true)] };
    }
  };
});

// ---------- 12a. Nora is a bird (35.7 - 37.2) ----------
S(35.7, 37.2, () => {
  const W = nightTown({ shadow: 45 }); const { sh, scene } = W; const camera = sh.camera;
  const ct = clockTower(scene, TW.x, TW.z); ct.setTime(12, 1);
  const pg = pigeon(scene, true); pg.position.set(0, 31, TW.z + 4); pg.rotation.y = -Math.PI / 2;
  return {
    ...sh, update(T) {
      pg.userData.flap(T, .7); pg.position.y = 31 + Math.abs(Math.sin(T * 7)) * .5; pg.userData.head.rotation.z = Math.sin(T * 10) * .15;
      const k = ease(seg(T, 35.7, 37.2)); look(camera, lerp(-1, 1, k), 34, TW.z + lerp(10, 8, k), 0, 32.6, TW.z + 4, .05, T);
      sh.focus(TW.x, 30, TW.z);
      return { vignette: .4, popups: [...P(T, 36.0, 'NORA = BIRD', '#d08aff', .13, true)] };
    }
  };
});

// ---------- 12b. Pigeon in Nora's body pecking (37.2 - 40.8) ----------
S(37.2, 40.8, () => {
  const W = nightTown({ shadow: 25 }); const { sh, scene } = W; const camera = sh.camera;
  const n = makeChar({ ...NORA, face: 'neutral' }); scene.add(n.g); n.g.position.set(0, 0, 6); n.g.rotation.y = .5;
  const crumbs = []; const r = rng(3); for (let i = 0; i < 14; i++) { const c = box(scene, .35, .2, .35, 0xd9a050, (r() - .5) * 6 + 2, .1, 6 + (r() - .5) * 4 + 2, .05); crumbs.push(c); }
  const ppl = []; [[-6, 2, .6], [7, 3, -.7]].forEach(([x, z, ry]) => { const c = randomChar('shock'); c.g.position.set(x, 0, z); c.g.rotation.y = ry; scene.add(c.g); ppl.push(c); });
  return {
    ...sh, update(T) {
      resetPose(n); const p = Math.max(0, Math.sin(T * 9)); n.hips.rotation.x = .15 + p * .35; n.head.rotation.x = p * .5; n.hips.position.y = 2 - p * .15;
      n.armL.rotation.z = -.7 + Math.sin(T * 20) * .4; n.armR.rotation.z = .7 - Math.sin(T * 20) * .4; n.setFace(p > .5 ? 'grin' : 'neutral');
      n.legL.rotation.x = Math.sin(T * 4) * .2; n.legR.rotation.x = -Math.sin(T * 4) * .2;
      n.g.position.x = Math.sin(T * 1.2) * .8;
      ppl.forEach((c, i) => idlePose(c, T + i));
      const k = ease(seg(T, 37.2, 40.8)); look(camera, lerp(9, 6, k), lerp(7, 7.5, k), lerp(17, 15, k), 0, 4.2, 6);
      sh.focus(0, 0, 6);
      return { vignette: .3, popups: [...P(T, 37.5, 'PIGEON IN HER BODY', '#ffffff', .13, true, 1.9), ...P(T, 39.5, 'PECK PECK', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 13. One night (40.8 - 43.2) ----------
S(40.8, 43.2, () => {
  const W = nightTown({ shadow: 45 }); const { sh, scene } = W; const camera = sh.camera;
  const ct = clockTower(scene, TW.x, TW.z); ct.setTime(12, 5);
  const pg = pigeon(scene, true); pg.rotation.y = 0;
  return {
    ...sh, update(T) {
      const u = seg(T, 41.3, 43.2); pg.userData.flap(T, 1); pg.position.set(lerp(0, -4, u), 31 + easeIn(u) * 4 + Math.sin(T * 8) * .2, TW.z + 4 + u * 10); pg.rotation.y = -Math.PI / 2 - u * .5; pg.rotation.z = -.2;
      const k = ease(seg(T, 40.8, 43.2)); look(camera, lerp(6, -2, k), lerp(32, 36, k), TW.z + lerp(16, 26, k), pg.position.x, pg.position.y + 1, pg.position.z);
      sh.focus(TW.x, 30, TW.z);
      return { vignette: .45, popups: [...P(T, 41.2, 'ONE NIGHT', '#ffffff', .13, true, 99), ...P(T, 42.2, 'TO GET IT BACK', '#d08aff', .23, false)] };
    }
  };
});

// ---------- 14. Flying through streets + cat (43.2 - 46.0) ----------
S(43.2, 46.0, () => {
  const W = nightTown({ shadow: 30 }); const { sh, scene } = W; const camera = sh.camera;
  const pg = pigeon(scene, true); const ct = cat(scene);
  return {
    ...sh, update(T) {
      const x = -30 + (T - 43.2) * 16; pg.userData.flap(T, 1);
      const dodge = seg(T, 45.1, 45.6); pg.position.set(x, 5 + Math.sin(T * 5) * .4 + Math.sin(dodge * Math.PI) * 5, 10); pg.rotation.set(0, 0, -.15 + Math.sin(dodge * Math.PI) * .5);
      // cat leaps at 45.2
      const cu = seg(T, 44.9, 45.7); ct.position.set(x + 3 - cu * 2, Math.sin(cu * Math.PI) * 5, 7 + cu * 3); ct.rotation.y = Math.PI / 2 + .6; ct.rotation.z = cu > 0 && cu < 1 ? .4 - cu * .8 : 0; ct.userData.run(T * (cu > 0 && cu < 1 ? 0 : 1));
      ct.visible = T > 44.4;
      look(camera, x - 2, 7, 23, x + 1, 6, 9, .05, T);
      sh.focus(x, 0, 8);
      return { vignette: .3, speed: .6, popups: [...P(T, 43.4, 'FLY!', '#d08aff', .13, true, 1.4), ...P(T, 45.0, 'CAT!', '#ff9a3a', .13, true)] };
    }
  };
});

// ---------- 15. Crash through bakery window, land on own head (46.0 - 49.5) ----------
S(46.0, 49.5, () => {
  const sh = makeShell({ sky: 0x1b2350, fog: null, sun: 1.4, hemi: 1.2, shadowSize: 18 }); const { scene, camera } = sh;
  const ft = checkerTex('#fff3d6', '#e8c89a', 10); ft.repeat.set(3, 3);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ map: ft })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  const wm = M(0xffd9a0, { roughness: .9 }); const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), wm); back.position.set(0, 7, -10); scene.add(back);
  [[-15, -1, 0, 14], [5, 15, 0, 14], [-1, 5, 0, 3.5], [-1, 5, 8.5, 14]].forEach(([z0, z1, y0, y1]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, y1 - y0), wm); p.rotation.y = Math.PI / 2; p.position.set(-14, (y0 + y1) / 2, (z0 + z1) / 2); scene.add(p); });
  const outside = new THREE.Group(); scene.add(outside); for (let i = 0; i < 4; i++) building(outside, -40, -20 + i * 13, 10, 16 + i * 3, 11, NCOLS[i % 6]); moon(scene, -120, 40, 10);
  // front wall with window frame at x=-14? -> window in left wall
  box(scene, 12, 3.4, 3, 0xb5853a, 2, 1.7, -7, .1); box(scene, 12, .3, 3.4, 0xffffff, 2, 3.5, -7, .05);
  for (let i = 0; i < 5; i++) { box(scene, 1.6, .7, .9, 0xd9a050, -2 + i * 2.2, 4.0, -7, .3); }
  const bs = sign('BAKERY', 6, 1.5, '#ff7f50', '#ffffff'); bs.position.set(2, 10, -9.8); scene.add(bs);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .45 })); glass.rotation.y = Math.PI / 2; glass.position.set(-13.9, 6, 2); scene.add(glass);
  box(scene, .4, 5.6, .4, 0xffffff, -13.8, 6, -1.1, .05); box(scene, .4, 5.6, .4, 0xffffff, -13.8, 6, 5.1, .05);
  const sh2 = shards(scene, 22, new THREE.Vector3(-13.6, 6, 2));
  const n = makeChar({ ...NORA, face: 'grin' }); scene.add(n.g); n.g.position.set(2, 0, 3); n.g.rotation.y = -.4;
  const bread = box(n.armR, .5, 1.2, .5, 0xd9a050, 0, -2.0, .3, .2);
  const pg = pigeon(scene, true);
  return {
    ...sh, update(T) {
      const crash = 46.9; const u = seg(T, 46.0, crash), v = seg(T, crash, 49.2);
      glass.visible = T < crash; sh2(T > crash ? T - crash : -1);
      if (T < crash) { pg.position.set(lerp(-24, -13.6, u), 6, 2); pg.rotation.set(0, 0, 0); }
      else { const p0 = new THREE.Vector3(-13.6, 6, 2), p1 = new THREE.Vector3(2, 7.8, 3); const pp = arcP(p0, p1, ease(v), 3); pg.position.copy(pp); pg.rotation.set(0, -.1, v < 1 ? Math.sin(T * 20) * .3 : 0); }
      if (v >= 1) { pg.userData.fold(); pg.position.set(2, 7.75, 3); } else pg.userData.flap(T, 1);
      resetPose(n); const p = Math.max(0, Math.sin(T * 7)); n.armR.rotation.x = -1.2 - p * .6; n.head.rotation.x = p * .2;
      n.setFace(T > crash + .3 ? 'shock' : 'grin'); if (T > 49.2) { n.setFace('shock'); n.hips.position.y = 2 - .2; }
      if (T < crash + .1) look(camera, -4, 7, 13, -14, 6, 2, T > crash - .1 ? .2 : 0, T);
      else { const k = ease(seg(T, crash, 49.2)); look(camera, lerp(-4, 1, k), lerp(8, 8.5, k), lerp(17, 15, k), lerp(pg.position.x, 2, k * k), lerp(pg.position.y, 6.5, k * k), 3, T < crash + .4 ? .15 : 0, T); }
      sh.focus(0, 0, 0);
      return { flash: T > crash && T < crash + .15 ? .6 : 0, popups: [...P(T, 46.1, 'BAKERY', '#ff7f50', .13, true, .8), ...P(T, crash, 'CRASH!', '#bfe6ff', .13, true, 1.6), ...P(T, 48.7, 'HER OWN HEAD', '#d08aff', .13, true)] };
    }
  };
});

// ---------- 16. DONG – swap back (49.5 - 52.2) ----------
S(49.5, 52.2, () => {
  const sh = makeShell({ sky: 0x1b2350, fog: null, sun: 1.4, hemi: 1.2, shadowSize: 18 }); const { scene, camera } = sh;
  const ft = checkerTex('#fff3d6', '#e8c89a', 10); ft.repeat.set(3, 3); room(scene, 30, 24, 14, 0xffd9a0, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 12, 3.4, 3, 0xb5853a, 2, 1.7, -8, .1); for (let i = 0; i < 5; i++) box(scene, 1.6, .7, .9, 0xd9a050, -2 + i * 2.2, 3.8, -8, .3);
  const n = makeChar({ ...NORA, face: 'shock' }); scene.add(n.g); n.g.position.set(0, 0, 2);
  const pg = pigeon(scene, false);
  const o1 = orb(scene, 0xd08aff), o2 = orb(scene, 0x8ff7ff);
  const sp = sparkles(scene, 16); const conf = confettiSystem(scene, 50, new THREE.Vector3(0, 7, 2));
  return {
    ...sh, update(T) {
      const u = seg(T, 49.6, 50.5);
      flyOrb(o1, new THREE.Vector3(0, 7.9, 2), new THREE.Vector3(0, 5.5, 2.4), u, 2.5); flyOrb(o2, new THREE.Vector3(0, 5.5, 2.4), new THREE.Vector3(0, 8.4, 2), u, 2.5);
      resetPose(n);
      if (T < 50.6) { pg.position.set(0, 5.75 + 2, 2); pg.rotation.y = -Math.PI / 2; pg.userData.fold(); n.setFace('sleep'); }
      else { const fu = T - 50.6; pg.position.set(fu * 4, 7.75 + fu * 3, 2 - fu * 2); pg.userData.flap(T, 1); pg.rotation.y = .4; cheerPose(n, T); n.setFace('grin'); }
      sp(T, new THREE.Vector3(0, 0, 2), T > 50.6 ? 1 : 0); conf(T > 50.7 ? T - 50.7 : -1);
      const k = ease(seg(T, 49.5, 52.2)); look(camera, lerp(2, -1, k), lerp(7.5, 7, k), lerp(16, 18, k), 0, 6.2, 2, T < 50.6 ? .1 : 0, T);
      sh.focus(0, 0, 2);
      return { flash: T > 49.55 && T < 49.9 ? (49.9 - T) * 2.5 : 0, popups: [...P(T, 49.6, 'DONG!', '#ffd23a', .13, true, 1.0), ...P(T, 50.7, 'SWAP!', '#8ff7ff', .13, true, .9), ...P(T, 51.6, 'BACK!', '#7dff6a', .13, true)] };
    }
  };
});

// ---------- 17. Next morning – she can fly (52.2 - 55.2) ----------
S(52.2, 55.2, () => {
  const W = dayTown(); const { sh, scene } = W; const camera = sh.camera;
  const n = makeChar({ ...NORA, face: 'calm' }); scene.add(n.g);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(8, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff2a0 })); sun.position.set(40, 60, -120); scene.add(sun);
  return {
    ...sh, update(T) {
      const lift = easeOut(seg(T, 53.6, 55.2));
      if (T < 53.6) { idlePose(n, T); n.setFace('calm'); n.armL.rotation.z = -.5; n.armR.rotation.z = .5; n.g.position.set(0, 0, 6); n.g.rotation.set(0, 0, 0); }
      else { flyPose(n, T); n.setFace(T > 54.4 ? 'grin' : 'shock'); n.g.position.set(lift * 3, lift * 10, 6); n.g.rotation.set(0, .3, 0); }
      const k = ease(seg(T, 52.2, 55.2)); look(camera, lerp(-3, 4, k), lerp(5, 9, k), lerp(16, 22, k), n.g.position.x, n.g.position.y + 4.5, 6);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, 52.4, 'NEXT MORNING...', '#ffffff', .13, true, 1.5), ...P(T, 54.2, 'SHE CAN FLY?!', '#d08aff', .13, true)] };
    }
  };
});

// ---------- 18. End – question (55.2 - end) ----------
S(55.2, TOTAL, () => {
  const W = dayTown(); const { sh, scene } = W; const camera = sh.camera;
  const n = makeChar({ ...NORA, face: 'grin' }); scene.add(n.g);
  const pg = pigeon(scene, false);
  const ppl = []; [[-8, 4], [-3, 8], [5, 7], [10, 3]].forEach(([x, z], i) => { const c = randomChar('shock'); c.g.position.set(x, 0, z); scene.add(c.g); ppl.push(c); });
  return {
    ...sh, update(T) {
      const x = Math.sin(T * .8) * 3;
      flyPose(n, T); n.g.position.set(x, 13 + Math.sin(T * 2) * .8, 4); n.g.rotation.set(0, Math.cos(T * .8) * .4, Math.sin(T * .8) * -.2); n.setFace('grin');
      pg.userData.flap(T, 1); pg.position.set(x + 3.5, 16 + Math.sin(T * 2.5), 4); pg.rotation.y = Math.PI / 2 * Math.sign(Math.cos(T * .8));
      ppl.forEach((c, i) => { idlePose(c, T + i); c.head.rotation.x = -.6; c.armR.rotation.x = -2.6; c.setFace(i % 2 ? 'shock' : 'grin'); });
      const k = ease(seg(T, 55.2, TOTAL)); look(camera, lerp(0, 2, k), lerp(4, 3, k), lerp(26, 30, k), 0, lerp(11, 13, k), 4);
      sh.focus(0, 0, 4);
      return { endcard: T - 56.7, popups: T < 56.7 ? [{ text: 'WHO WOULD YOU SWAP WITH?', color: '#8ff7ff', y: .14, t0: 55.3, big: true }] : [] };
    }
  };
});
