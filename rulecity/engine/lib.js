import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };

// ---------- utils ----------
export function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = t => Math.pow(clamp(t), 3);
export const seg = (t, a, b) => clamp((t - a) / (b - a));

const matCache = new Map();
export function M(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o }));
  return matCache.get(k);
}
const geoCache = new Map();
function RB(w, h, d, r) {
  const k = [w, h, d, r].join();
  if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, 2, r));
  return geoCache.get(k);
}
export function rbox(w, h, d, color, r = 0.12) {
  const m = new THREE.Mesh(RB(w, h, d, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), typeof color === 'object' ? color : M(color));
  m.castShadow = true; m.receiveShadow = true; return m;
}
export function box(parent, w, h, d, color, x = 0, y = 0, z = 0, r = 0.08) {
  const m = rbox(w, h, d, color, r); m.position.set(x, y, z); parent.add(m); return m;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export const FONT = '"Fredoka", sans-serif';

// ---------- faces ----------
const faceCache = new Map();
function faceTex(type) {
  if (faceCache.has(type)) return faceCache.get(type);
  const t = canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = '#1b1b1b'; g.strokeStyle = '#1b1b1b'; g.lineCap = 'round'; g.lineWidth = 12;
    const eye = (x, y, rx, ry, hl = true) => { g.fillStyle = '#1b1b1b'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); if (hl) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - rx * .3, y - ry * .35, rx * .35, 0, 7); g.fill(); } };
    const arc = (x, y, r, a0, a1) => { g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); };
    const L = 88, R = 168, Y = 108;
    switch (type) {
      case 'happy': eye(L, Y, 13, 18); eye(R, Y, 13, 18); arc(128, 150, 38, 0.25 * Math.PI, 0.75 * Math.PI); break;
      case 'grin': eye(L, Y, 13, 18); eye(R, Y, 13, 18);
        g.beginPath(); g.moveTo(84, 152); g.quadraticCurveTo(128, 215, 172, 152); g.closePath(); g.fillStyle = '#1b1b1b'; g.fill();
        g.fillStyle = '#e8506a'; g.beginPath(); g.ellipse(128, 180, 22, 10, 0, 0, 7); g.fill(); break;
      case 'shock': g.fillStyle = '#fff'; g.beginPath(); g.arc(L, Y, 24, 0, 7); g.arc(R, Y, 24, 0, 7); g.fill(); eye(L, Y, 10, 10, false); eye(R, Y, 10, 10, false);
        g.lineWidth = 9; arc(L, Y - 42, 22, 1.2 * Math.PI, 1.8 * Math.PI); arc(R, Y - 42, 22, 1.2 * Math.PI, 1.8 * Math.PI);
        g.fillStyle = '#1b1b1b'; g.beginPath(); g.ellipse(128, 178, 22, 30, 0, 0, 7); g.fill(); break;
      case 'sleep': g.lineWidth = 9; arc(L, Y - 4, 16, 0.15 * Math.PI, 0.85 * Math.PI); arc(R, Y - 4, 16, 0.15 * Math.PI, 0.85 * Math.PI);
        g.beginPath(); g.ellipse(128, 168, 10, 13, 0, 0, 7); g.fill(); break;
      case 'angry': eye(L, Y + 6, 12, 14); eye(R, Y + 6, 12, 14); g.lineWidth = 11;
        g.beginPath(); g.moveTo(L - 26, Y - 34); g.lineTo(L + 20, Y - 18); g.moveTo(R + 26, Y - 34); g.lineTo(R - 20, Y - 18); g.stroke();
        arc(128, 196, 32, 1.25 * Math.PI, 1.75 * Math.PI); break;
      case 'calm': g.lineWidth = 9; arc(L, Y + 6, 16, 1.15 * Math.PI, 1.85 * Math.PI); arc(R, Y + 6, 16, 1.15 * Math.PI, 1.85 * Math.PI);
        arc(128, 145, 32, 0.25 * Math.PI, 0.75 * Math.PI);
        g.fillStyle = 'rgba(255,110,110,.45)'; g.beginPath(); g.arc(60, 150, 16, 0, 7); g.arc(196, 150, 16, 0, 7); g.fill(); break;
      case 'tired': eye(L, Y + 4, 12, 9); eye(R, Y + 4, 12, 9); g.lineWidth = 8;
        g.beginPath(); g.moveTo(L - 18, Y - 8); g.lineTo(L + 18, Y - 4); g.moveTo(R - 18, Y - 4); g.lineTo(R + 18, Y - 8); g.stroke();
        g.fillStyle = '#1b1b1b'; g.beginPath(); g.ellipse(128, 172, 20, 16, 0, 0, 7); g.fill();
        g.fillStyle = '#7fd0ff'; g.beginPath(); g.moveTo(205, 70); g.quadraticCurveTo(218, 95, 205, 102); g.quadraticCurveTo(192, 95, 205, 70); g.fill(); break;
      case 'determined': eye(L, Y + 4, 12, 15); eye(R, Y + 4, 12, 15); g.lineWidth = 10;
        g.beginPath(); g.moveTo(L - 24, Y - 30); g.lineTo(L + 18, Y - 20); g.moveTo(R + 24, Y - 30); g.lineTo(R - 18, Y - 20); g.stroke();
        g.beginPath(); g.moveTo(96, 165); g.lineTo(160, 160); g.stroke(); break;
      case 'love': [L, R].forEach(x => { g.fillStyle = '#ff3b6b'; g.beginPath(); g.moveTo(x, Y + 18); g.bezierCurveTo(x - 30, Y - 4, x - 14, Y - 26, x, Y - 10); g.bezierCurveTo(x + 14, Y - 26, x + 30, Y - 4, x, Y + 18); g.fill(); });
        g.fillStyle = '#1b1b1b'; g.beginPath(); g.moveTo(96, 150); g.quadraticCurveTo(128, 196, 160, 150); g.closePath(); g.fill(); break;
      default: eye(L, Y, 12, 16); eye(R, Y, 12, 16); g.beginPath(); g.moveTo(104, 162); g.lineTo(152, 162); g.stroke();
    }
  });
  faceCache.set(type, t); return t;
}
const faceMats = new Map();
function faceMat(type) { if (!faceMats.has(type)) faceMats.set(type, new THREE.MeshBasicMaterial({ map: faceTex(type), transparent: true, depthWrite: false })); return faceMats.get(type); }
const faceGeo = new THREE.PlaneGeometry(1.15, 1.15);

// ---------- characters ----------
export const SKINS = { light: 0xf3d2b0, tan: 0xd9a77c, brown: 0x9a6440, dark: 0x6a432a, pale: 0xfbe3c9 };
export function makeChar(o = {}) {
  const skin = o.skin ?? SKINS.light, shirt = o.shirt ?? 0x2f7bd8, pants = o.pants ?? 0x23314d;
  const g = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 2; g.add(hips);
  const torso = box(hips, 2, 2, 1, shirt, 0, 1, 0, 0.14);
  if (o.vest) { box(hips, 2.06, 1.4, 1.06, o.vest, 0, 1.2, 0, 0.1); }
  if (o.tie) box(hips, 0.3, 1.2, 0.1, o.tie, 0, 1.25, 0.53, 0.04);
  if (o.dress) { const d = rbox(2.6, 1.6, 1.6, o.dress, 0.2); d.position.set(0, -0.3, 0); hips.add(d); }
  if (o.badge) box(hips, 0.4, 0.4, 0.1, 0xffd23a, -0.5, 1.5, 0.53, 0.05);
  const limb = (x, isArm) => {
    const p = new THREE.Group(); p.position.set(x, isArm ? 1.8 : 0, 0); hips.add(p);
    if (isArm) { box(p, 0.96, 1.2, 0.96, o.sleeve ?? shirt, 0, -0.45, 0, 0.12); box(p, 0.94, 0.85, 0.94, skin, 0, -1.45, 0, 0.14); }
    else { box(p, 0.98, 1.55, 0.98, pants, 0, -0.78, 0, 0.12); box(p, 1.0, 0.5, 1.08, o.shoes ?? 0x2b2b2b, 0, -1.75, 0.04, 0.12); }
    return p;
  };
  const legL = limb(-0.5, false), legR = limb(0.5, false), armL = limb(-1.5, true), armR = limb(1.5, true);
  const head = new THREE.Group(); head.position.y = 2.0; hips.add(head);
  box(head, 1.3, 1.25, 1.3, skin, 0, 0.7, 0, 0.3);
  const face = new THREE.Mesh(faceGeo, faceMat(o.face ?? 'happy')); face.position.set(0, 0.66, 0.656); head.add(face);
  const hc = o.hairColor ?? 0x2a1d14;
  switch (o.hair) {
    case 'spiky': box(head, 1.42, 0.45, 1.42, hc, 0, 1.38, -0.02, 0.15); [[-.4, 0.1], [0, .25], [.4, 0.05], [-.2, -.35], [.25, -.4]].forEach(([x, z], i) => { const s = box(head, .55, .55, .55, hc, x, 1.62, z, .1); s.rotation.set(.3 * (i % 2 ? 1 : -1), i, .4); }); box(head, 1.42, 0.7, 0.3, hc, 0, 1.0, -0.6, .12); break;
    case 'curly': for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; box(head, .6, .6, .6, hc, Math.cos(a) * .45, 1.4 + (i % 2) * .12, Math.sin(a) * .45 - .05, .25); } box(head, .7, .7, .7, hc, 0, 1.6, 0, .3); break;
    case 'bun': box(head, 1.4, 0.4, 1.4, hc, 0, 1.36, -0.03, .18); box(head, 0.7, 0.6, 0.7, hc, 0, 1.75, -0.35, .3); box(head, 1.42, .8, .3, hc, 0, 1.0, -.6, .12); break;
    case 'long': box(head, 1.44, 0.42, 1.44, hc, 0, 1.36, 0, .18); box(head, 1.48, 1.6, .5, hc, 0, .65, -.5, .18); box(head, .3, 1.2, 1.2, hc, -.68, .8, -.05, .1); box(head, .3, 1.2, 1.2, hc, .68, .8, -.05, .1); break;
    case 'cap': { const c = o.capColor ?? 0x1f3a8a; box(head, 1.42, .5, 1.42, c, 0, 1.45, 0, .12); box(head, 1.3, .12, .6, c, 0, 1.26, .85, .05); box(head, .35, .3, .08, 0xffd23a, 0, 1.5, .72, .03); break; }
    case 'side': box(head, 1.42, .4, 1.42, hc, 0, 1.38, 0, .15); box(head, .8, .3, 1.0, hc, -.3, 1.6, .1, .12); box(head, 1.42, .7, .3, hc, 0, 1.0, -.6, .1); break;
    case 'nightcap': { const cone = new THREE.Mesh(new THREE.ConeGeometry(.78, 1.6, 16), M(0x5aa0ff)); cone.position.set(0, 1.95, 0); cone.rotation.z = -.35; head.add(cone); cone.castShadow = true; const pom = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), M(0xffffff)); pom.position.set(.62, 2.6, 0); head.add(pom); box(head, 1.45, .25, 1.45, 0xffffff, 0, 1.3, 0, .1); break; }
    case 'veil': box(head, 1.42, .45, 1.42, hc, 0, 1.38, 0, .18); box(head, 1.6, 2.2, .2, M(0xffffff, { transparent: true, opacity: .85 }), 0, .5, -.75, .08); box(head, 1.0, .25, .6, 0xffd6e8, 0, 1.68, 0, .1); break;
    case 'tophat': box(head, 1.9, .12, 1.9, 0x111111, 0, 1.36, 0, .05); box(head, 1.2, 1.1, 1.2, 0x111111, 0, 1.95, 0, .08); break;
    case 'bald': break;
    default: box(head, 1.4, .4, 1.4, hc, 0, 1.36, 0, .15); box(head, 1.42, .6, .3, hc, 0, 1.05, -.6, .1);
  }
  if (o.glasses) { box(head, 1.25, .3, .08, 0x0d0d0d, 0, .82, .7, .04); }
  if (o.mustache) { box(head, .7, .15, .08, 0xdddddd, 0, .5, .7, .04); }
  g.traverse(m => { if (m.isMesh && m !== face) { m.castShadow = true; m.receiveShadow = true; } });
  const c = { g, hips, torso, legL, legR, armL, armR, head, faceMesh: face, setFace(t) { face.material = faceMat(t); } };
  resetPose(c); return c;
}
export function resetPose(c) {
  c.hips.position.y = 2; c.hips.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0);
  for (const l of [c.legL, c.legR, c.armL, c.armR]) l.rotation.set(0, 0, 0);
}
export function runPose(c, ph, k = 1) {
  resetPose(c);
  const s = Math.sin(ph);
  c.legL.rotation.x = s * 1.05 * k; c.legR.rotation.x = -s * 1.05 * k;
  c.armL.rotation.x = -s * 1.2 * k; c.armR.rotation.x = s * 1.2 * k;
  c.armL.rotation.z = -0.12 * k; c.armR.rotation.z = 0.12 * k;
  c.hips.position.y = 2 + Math.abs(Math.cos(ph)) * 0.4 * k;
  c.hips.rotation.x = 0.2 * k; c.head.rotation.x = -0.12 * k;
}
export function idlePose(c, t, k = 1) {
  resetPose(c);
  c.hips.position.y = 2 + Math.sin(t * 2) * 0.03;
  c.armL.rotation.z = -0.08 - Math.sin(t * 2) * .04 * k; c.armR.rotation.z = 0.08 + Math.sin(t * 2) * .04 * k;
  c.head.rotation.y = Math.sin(t * .7) * .15 * k;
}
export function cheerPose(c, t) {
  resetPose(c); const s = Math.sin(t * 14);
  c.armL.rotation.z = -2.6 - s * .25; c.armR.rotation.z = 2.6 + s * .25;
  c.hips.position.y = 2 + Math.abs(s) * .5;
}

// ---------- environment ----------
const winTexCache = new Map();
function windowTex(wall, win = '#bcd9f2', lit = '#fff3c4') {
  if (typeof wall === 'number') wall = '#' + wall.toString(16).padStart(6, '0');
  const k = wall + win;
  if (winTexCache.has(k)) return winTexCache.get(k);
  const t = canvasTex(128, 128, (g) => {
    g.fillStyle = wall; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(34, 30, 60, 74);
    g.fillStyle = win; g.fillRect(36, 28, 56, 70);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(36, 28, 56, 8);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(30, 98, 68, 8);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; winTexCache.set(k, t); return t;
}
export function building(parent, x, z, w, h, d, wall, opts = {}) {
  const tex = windowTex(wall).clone(); tex.needsUpdate = true; tex.repeat.set(Math.round(w / 3.2), Math.round(h / 3.6));
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .85 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.position.set(x, h / 2, z); b.castShadow = b.receiveShadow = true;
  if (opts.ry) b.rotation.y = opts.ry; parent.add(b);
  const roof = box(parent, w + .8, .8, d + .8, opts.trim ?? 0xf2f2f2, x, h + .4, z, .1); if (opts.ry) roof.rotation.y = opts.ry;
  return b;
}
export function tree(parent, x, z, col = 0xf0a030, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, 4, 8), M(0x6b4a2f)); tr.position.y = 2; tr.castShadow = true; g.add(tr);
  const cm = M(col, { flatShading: true, roughness: .9 });
  [[0, 5.6, 0, 2.6], [1.2, 5, .5, 1.7], [-1.1, 5.2, -.4, 1.8], [.2, 6.8, -.2, 1.7]].forEach(([a, b, c, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), cm); m.position.set(a, b, c); m.castShadow = true; m.receiveShadow = true; g.add(m); });
  return g;
}
export function lamp(parent, x, z) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.15, .2, 7, 8), M(0x222831)); p.position.set(x, 3.5, z); p.castShadow = true; parent.add(p);
  const l = new THREE.Mesh(new THREE.SphereGeometry(.55, 16, 12), M(0xffffff, { emissive: 0xfff2cc, emissiveIntensity: .6 })); l.position.set(x, 7.2, z); parent.add(l);
}
export function bench(parent, x, z, ry = 0, col = 0xb5452f) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, 4.4, .3, 1.4, col, 0, 1.3, 0); box(g, 4.4, 1.1, .3, col, 0, 2.1, -.6);
  [-1.8, 1.8].forEach(a => box(g, .25, 1.3, 1.2, 0x222831, a, .65, 0, .05)); return g;
}
export function sign(text, w, h, bg = '#d6332f', fg = '#ffffff', opts = {}) {
  const pw = 512, ph = Math.round(512 * h / w);
  const tex = canvasTex(pw, ph, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, pw, ph);
    g.strokeStyle = opts.border ?? 'rgba(255,255,255,.9)'; g.lineWidth = 14; g.strokeRect(10, 10, pw - 20, ph - 20);
    const lines = text.split('\n'); let fs = opts.fs ?? Math.min(ph / (lines.length * 1.25), 110);
    g.font = `700 ${fs}px ${FONT}`; const maxW = Math.max(...lines.map(l => g.measureText(l).width));
    if (maxW > pw * .86) { fs *= pw * .86 / maxW; g.font = `700 ${fs}px ${FONT}`; }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, pw / 2, ph / 2 + (i - (lines.length - 1) / 2) * fs * 1.15));
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .25), [M(0x333333), M(0x333333), M(0x333333), M(0x333333), new THREE.MeshStandardMaterial({ map: tex, roughness: .6 }), M(0x333333)]);
  m.castShadow = true; return m;
}
export function ground(scene, color = 0x8f98a3, size = 600) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size), M(color, { roughness: .95 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g); return g;
}
export function patch(scene, x, z, w, d, color = 0x5bbf4a, y = .02) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M(color, { roughness: .95 })); g.rotation.x = -Math.PI / 2; g.position.set(x, y, z); g.receiveShadow = true; scene.add(g); return g;
}
export function vehicle(parent, color, len = 9, bus = false) {
  const g = new THREE.Group(); parent.add(g);
  const h = bus ? 4.6 : 2.2;
  box(g, len, h, 3.6, color, 0, 1 + h / 2, 0, .4);
  if (!bus) box(g, len * .55, 1.6, 3.3, color, -.4, 1 + h + .7, 0, .35);
  const glass = M(0x9fd2ff, { roughness: .2 });
  if (bus) { for (let i = 0; i < 4; i++) { box(g, 1.6, 1.4, 3.7, glass, -len / 2 + 1.6 + i * 2.1, 4.2, 0, .1); } box(g, .2, 2, 3.2, glass, len / 2, 4, 0, .05); }
  else box(g, len * .5, 1.1, 3.4, glass, -.4, 1 + h + .75, 0, .2);
  [[-len / 2 + 1.6, 1.85], [len / 2 - 1.6, 1.85], [-len / 2 + 1.6, -1.85], [len / 2 - 1.6, -1.85]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .6, 16), M(0x1a1a1a)); w.rotation.x = Math.PI / 2; w.position.set(x, 1, z); w.castShadow = true; g.add(w); });
  box(g, .2, .5, .7, 0xfff6b0, len / 2, 2, 1.2, .05); box(g, .2, .5, .7, 0xfff6b0, len / 2, 2, -1.2, .05);
  return g;
}
export function treadmill(parent, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, 2.6, .5, 6, 0x2b2f36, 0, .25, 0, .1); box(g, 2.2, .1, 5.6, 0x111111, 0, .53, 0, .02);
  box(g, .25, 4, .25, 0x8a8f99, -1.2, 2.3, 2.6, .05); box(g, .25, 4, .25, 0x8a8f99, 1.2, 2.3, 2.6, .05);
  box(g, 2.6, .7, .6, 0x3a3f48, 0, 4.4, 2.6, .1); box(g, 1.4, .4, .1, M(0x3cff8a, { emissive: 0x2aff7a, emissiveIntensity: 1 }), 0, 4.5, 2.27, .02);
  return g;
}
export function blitzer(parent, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, .5, 5, .5, 0x9aa0a8, 0, 2.5, 0, .1);
  box(g, 1.8, 2.4, 1.8, 0xf2f2f2, 0, 6, 0, .2);
  box(g, 1.82, .5, 1.82, 0xd6332f, 0, 5, 0, .1);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .3, 20), M(0x111111, { roughness: .2 })); lens.rotation.x = Math.PI / 2; lens.position.set(0, 6.3, .95); g.add(lens);
  const flash = new THREE.Mesh(new THREE.BoxGeometry(1.2, .45, .1), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xff2020, emissiveIntensity: 0 })); flash.position.set(0, 7.0, .92); g.add(flash);
  const light = new THREE.PointLight(0xff3030, 0, 30); light.position.set(0, 7, 2); g.add(light);
  g.userData.setFlash = (k, col = 0xff2020) => { flash.material.emissive.setHex(col); flash.material.emissiveIntensity = k * 4; light.color.setHex(col); light.intensity = k * 120; };
  return g;
}

// ---------- scene shell ----------
export function makeShell({ sky = 0x9fd6f7, fog = [80, 260], sun = 2.6, hemi = 1.25, shadowSize = 40 } = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(sky);
  if (fog) scene.fog = new THREE.Fog(sky, fog[0], fog[1]);
  const h = new THREE.HemisphereLight(0xeaf4ff, 0x9a8f80, hemi); scene.add(h);
  const d = new THREE.DirectionalLight(0xfff4e0, sun); d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048); const s = d.shadow.camera; s.left = -shadowSize; s.right = shadowSize; s.top = shadowSize; s.bottom = -shadowSize; s.near = 1; s.far = 200;
  d.shadow.bias = -0.0004; d.shadow.normalBias = 0.03; d.shadow.radius = 4;
  scene.add(d); scene.add(d.target);
  const camera = new THREE.PerspectiveCamera(50, 720 / 1280, 0.3, 600);
  const focus = (x, y, z) => { d.position.set(x + 30, y + 60, z + 35); d.target.position.set(x, y, z); };
  focus(0, 0, 0);
  return { scene, camera, sun: d, hemi: h, focus };
}
export function look(cam, px, py, pz, tx, ty, tz, shake = 0, t = 0) {
  cam.position.set(px + Math.sin(t * 37) * shake, py + Math.sin(t * 29 + 1) * shake, pz + Math.cos(t * 31) * shake);
  cam.lookAt(tx, ty, tz);
}
