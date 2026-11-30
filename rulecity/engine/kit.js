export * from './lib.js';
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, treadmill, blitzer, makeShell, look } from './lib.js';

export const R = rng(7);
export const SHIRTS = [0xe94b3c, 0x2f7bd8, 0xf2c230, 0x8e44ad, 0x16a085, 0xff7f50, 0xff5fa2, 0x3dd16b, 0xffffff, 0x34495e];
export const PANTS = [0x23314d, 0x2b2b2b, 0x3b5bdb, 0x6d4c41, 0x1e824c];
export const HAIRS = ['spiky', 'curly', 'bun', 'long', 'side', 'default', 'bald'];
export const HAIRC = [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b, 0xc0392b, 0x5a3825];
export const SK = Object.values(SKINS);
export const pick = a => a[Math.floor(R() * a.length)];
export function randomChar(face = 'happy', extra = {}) {
  return makeChar({ skin: pick(SK), shirt: pick(SHIRTS), pants: pick(PANTS), hair: pick(HAIRS), hairColor: pick(HAIRC), face, glasses: R() < .2, ...extra });
}
export const TIM = { skin: SKINS.light, shirt: 0x2fbf5a, pants: 0x23314d, hair: 'spiky', hairColor: 0x5a3220, shoes: 0xf5f5f5, face: 'happy' };
export const COP = () => makeChar({ skin: pick(SK), shirt: 0x2850b8, pants: 0x1b2440, hair: 'cap', capColor: 0x1b2a6b, badge: true, face: 'angry', mustache: R() < .5 });

export function checkerTex(a = '#ffffff', b = '#1d1f26', n = 8) {
  const t = canvasTex(256, 256, g => { const s = 256 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function room(scene, w, d, h, wall, floorMat) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  const wm = M(wall, { roughness: .9 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wm); back.position.set(0, h / 2, -d / 2); back.receiveShadow = true; scene.add(back);
  const l = new THREE.Mesh(new THREE.PlaneGeometry(d, h), wm); l.rotation.y = Math.PI / 2; l.position.set(-w / 2, h / 2, 0); l.receiveShadow = true; scene.add(l);
  const r = new THREE.Mesh(new THREE.PlaneGeometry(d, h), wm); r.rotation.y = -Math.PI / 2; r.position.set(w / 2, h / 2, 0); r.receiveShadow = true; scene.add(r);
  const c = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M(0xf4f4f4)); c.rotation.x = Math.PI / 2; c.position.y = h; scene.add(c);
}
export function picture(scene, x, y, z, w, h, draw, ry = 0) {
  const t = canvasTex(256, Math.round(256 * h / w), draw);
  const fr = box(scene, w + .5, h + .5, .2, 0xc8963e, x, y, z, .05); fr.rotation.y = ry;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t })); p.position.set(x, y, z); p.rotation.y = ry; p.translateZ(.12); scene.add(p);
}
export function townBlock(scene, seed = 1, opts = {}) {
  const r = rng(seed); const cols = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6];
  return { r, cols };
}
export function confettiSystem(scene, n, origin, colors = [0xff4f7b, 0xffd23a, 0x4fc3ff, 0x7dff6a, 0xffffff]) {
  const r = rng(99); const parts = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.35, .08, .25), M(colors[i % colors.length])); m.visible = false; scene.add(m); parts.push({ m, v: new THREE.Vector3((r() - .5) * 16, 8 + r() * 12, (r() - .5) * 16), s: new THREE.Vector3(r() * 9, r() * 9, r() * 9) }); }
  return (t) => { for (const p of parts) { if (t < 0) { p.m.visible = false; continue; } p.m.visible = true; p.m.position.set(origin.x + p.v.x * t, origin.y + p.v.y * t - 9 * t * t * .8, origin.z + p.v.z * t); if (p.m.position.y < .05) p.m.position.y = .05; p.m.rotation.set(p.s.x * t, p.s.y * t, p.s.z * t); } };
}
export function dustSystem(scene, n = 24, col = 0xd9cbb0) {
  const r = rng(5); const parts = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .8, flatShading: true })); m.visible = false; scene.add(m); parts.push({ m, a: r() * Math.PI * 2, sp: 3 + r() * 6, up: 1 + r() * 3 }); }
  return (t, x, z) => { for (const p of parts) { if (t < 0 || t > 1.2) { p.m.visible = false; continue; } p.m.visible = true; const k = easeOut(t / 1.2); p.m.position.set(x + Math.cos(p.a) * p.sp * k, .4 + p.up * k, z + Math.sin(p.a) * p.sp * k); p.m.scale.setScalar(.7 + k * .8); p.m.material.opacity = .8 * (1 - t / 1.2); } };
}
export function trailPuffs(scene, n = 14) {
  const parts = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.45, 0), new THREE.MeshStandardMaterial({ color: 0xe8e2d4, transparent: true, opacity: .7, flatShading: true })); scene.add(m); parts.push(m); }
  return (t, posFn, period = .08) => { parts.forEach((m, i) => { const age = (t % (period * n)) + i * period; const a = age % (period * n); const p = posFn(t - a); m.position.set(p.x, .4 + a * 2, p.z); m.scale.setScalar(.6 + a * 3); m.material.opacity = Math.max(0, .7 - a * 1.2); }); };
}

// =====================================================================
