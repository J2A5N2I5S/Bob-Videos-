// RC63 – In a town where your hair grows one meter every time someone gives you a compliment (mailman's beard sweeps the street, grandma's braid is a bridge over the river, babies born with ponytails; shy barber Nico at the big talent show – the mayor yells "What a handsome young man!", WHOOSH, the crowd cheers, his hair explodes out the door and down Main Street; a hot-air balloon breaks loose with a little girl, Nico swings on his own hair over the rooftops, around the clock tower, wraps the basket, safe – twist: MAYOR'S WIG SHOP, the compliments were a trick for a million wigs). Timed to rc63/words.json (voice atempo 1.2)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, sign, ground, patch, vehicle, makeShell, look, confettiSystem, room, checkerTex } from '../kit.js';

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
const HC = 0xff8a2a;

// ---------- hair ----------
function hairTex(col) { const c = '#' + new THREE.Color(col).getHexString(); const t = canvasTex(64, 64, g => { g.fillStyle = c; g.fillRect(0, 0, 64, 64); const r = rng(4); for (let i = 0; i < 12; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.2)'; g.fillRect(0, r() * 64, 64, 2 + r() * 3); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function hairRope(parent, col = HC, rad = .45) {
  const t = hairTex(col); const mat = new THREE.MeshStandardMaterial({ map: t, roughness: .75 });
  const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.castShadow = true; m.frustumCulled = false; parent.add(m);
  return { m, set(pts, r = rad) { if (!pts || pts.length < 2) { m.visible = false; return; } m.visible = true; m.geometry.dispose(); const cv = new THREE.CatmullRomCurve3(pts); m.geometry = new THREE.TubeGeometry(cv, Math.min(500, pts.length * 6 + 16), r, 8, false); t.repeat.set(Math.max(1, cv.getLength() / 3), 1); } };
}
// truncate a polyline to length L
function along(pts, L) { const out = [pts[0].clone()]; let acc = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); if (acc + d >= L) { out.push(pts[i - 1].clone().lerp(pts[i], (L - acc) / d)); return out; } acc += d; out.push(pts[i].clone()); } return out; }
// hair hanging from A down to the floor (y = fy) and trailing along direction d for total length L
function trail(A, d, L, T = 0, w = .5, fy = 0) {
  const h = Math.max(.5, A.y - fy - .45); const pts = [A.clone()];
  if (L <= h) { pts.push(A.clone().addScaledVector(d, .3).add(V(0, -Math.max(.05, L), 0))); return pts; }
  pts.push(A.clone().addScaledVector(d, .5).add(V(0, -h * .55, 0)));
  const P0 = A.clone().addScaledVector(d, 1.1); P0.y = fy + .45; pts.push(P0);
  const rest = L - h; const side = V(-d.z, 0, d.x); const n = Math.max(1, Math.ceil(rest / 2.5));
  for (let i = 1; i <= n; i++) { const s = rest * i / n; const p = P0.clone().addScaledVector(d, s).addScaledVector(side, Math.sin(s * .35 + T * 3) * w); p.y = fy + .45; pts.push(p); }
  return pts;
}

// ---------- characters ----------
function anchors(c) { c.top = new THREE.Object3D(); c.top.position.set(0, 1.5, -.15); c.head.add(c.top); c.back = new THREE.Object3D(); c.back.position.set(0, 1.0, -.72); c.head.add(c.back); c.chin = new THREE.Object3D(); c.chin.position.set(0, .2, .6); c.head.add(c.chin); return c; }
function nico(f = 'happy') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, sleeve: 0xffffff, vest: 0x2f7bd8, pants: 0x2b2b2b, hair: 'side', hairColor: HC, face: f, shoes: 0x111111 }); box(c.hips, .7, .3, .12, 0xe8322c, 0, 1.9, .56, .04); box(c.hips, .12, .6, .1, 0x111111, .6, 1.3, .58, .02); box(c.hips, .5, .14, .1, 0xff5fa2, .6, 1.62, .58, .02); return anchors(c); }
function townie(f = 'happy', i = 0, extra = {}) { return anchors(makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra })); }
function kid(f = 'grin', i = 0, s = .65) { const c = townie(f, i + 2); c.g.scale.setScalar(s); return c; }
function girl(f = 'shock') { const c = anchors(makeChar({ skin: SKINS.tan, shirt: 0xffd23a, pants: 0xff5fa2, dress: 0xff5fa2, hair: 'bun', hairColor: 0x2a1d14, face: f })); c.g.scale.setScalar(.6); return c; }
function mailman(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, shoes: 0x8a5a35 }); box(c.hips, .5, 1.4, 1.5, 0x8a5a35, -1.35, .5, 0, .15); box(c.head, 1.1, .6, .3, 0xe8e8e8, 0, .2, .62, .12); return anchors(c); }
function grandma(f = 'happy') { const c = makeChar({ skin: SKINS.pale, shirt: 0xff8fab, sleeve: SKINS.pale, dress: 0x9b6bd6, pants: SKINS.pale, hair: 'bun', hairColor: 0xdddddd, face: f, shoes: 0xffffff }); box(c.head, .5, .3, .5, 0xff5fa2, .45, 1.75, 0, .1); return anchors(c); }
function mayor(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0x8e44ad, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true, tie: 0xffd23a }); const sash = box(c.hips, .4, 2.4, 1.08, 0xffd23a, 0, 1.0, 0, .05); sash.rotation.z = .6; box(c.head, .9, .25, .1, 0x2a1d14, 0, .5, .7, .04); return anchors(c); }
function scissors(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const bl = M(0xd8dde6, { metalness: .6, roughness: .25 }); const a = new THREE.Group(), b = new THREE.Group(); g.add(a); g.add(b); box(a, .2, 1.7, .08, bl, 0, .85, 0, .03); box(b, .2, 1.7, .08, bl, 0, .85, .1, .03); [-1, 1].forEach(sd => { const r = new THREE.Mesh(new THREE.TorusGeometry(.3, .09, 6, 12), M(0xe8322c)); r.position.set(sd * .28, -.3, .05); g.add(r); }); g.userData.snip = (k) => { a.rotation.z = .3 * k; b.rotation.z = -.3 * k; }; return g; }
function holdScissors(c, s = 1) { const sc = scissors(c.armR, s); sc.position.set(0, -2.1, .5); sc.rotation.x = HALF; return sc; }

// poses
function hangPose(c, T) { resetPose(c); c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; c.legL.rotation.x = Math.sin(T * 6) * .5; c.legR.rotation.x = -Math.sin(T * 6) * .5 + .3; }
function sitPose(c) { resetPose(c); c.legL.rotation.x = -HALF; c.legR.rotation.x = -HALF; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55 + Math.sin(T * 10) * .06; }
function shyPose(c, T) { idlePose(c, T, .2); c.head.rotation.x = .3; c.armL.rotation.x = -.6; c.armR.rotation.x = -.6; c.armL.rotation.z = .5; c.armR.rotation.z = -.5; c.hips.position.x = Math.sin(T * 30) * .03; }
function thumbPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.4; c.armR.rotation.z = -.3 + Math.sin(T * 8) * .1; }
function shockPose(c, T) { idlePose(c, T, .3); c.armL.rotation.z = -2.3; c.armR.rotation.z = 2.3; }
function clapPose(c, T) { idlePose(c, T, .3); const s = Math.abs(Math.sin(T * 12)); c.armL.rotation.x = c.armR.rotation.x = -1.3; c.armL.rotation.z = .3 + s * .4; c.armR.rotation.z = -.3 - s * .4; }

// ---------- props / FX ----------
function bubble(scene, text, w = 6, h = 1.8, col = '#1d1f26') { const g = new THREE.Group(); scene.add(g); const s = sign(text, w, h, '#ffffff', col, { border: col }); g.add(s); const tl = new THREE.Mesh(new THREE.ConeGeometry(.4, 1, 4), M(0xffffff)); tl.rotation.z = PI; tl.position.set(-w * .25, -h / 2 - .4, 0); g.add(tl); g.visible = false; return g; }
function showB(b, T, t0, pos, cam, dur = 99) { b.visible = T > t0 && T < t0 + dur; if (!b.visible) return; const k = easeOut(seg(T, t0, t0 + .22)); b.position.copy(pos); b.scale.setScalar(Math.max(.01, k * (1 + Math.sin(clamp((T - t0) / .3) * PI) * .15))); b.lookAt(cam.position); }
function hearts(scene, n = 14) { const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const g = new THREE.Group(); [-1, 1].forEach(s => { const b = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), M(0xff3b6b, { emissive: 0x801030, emissiveIntensity: .4 })); b.position.set(s * .2, .15, 0); g.add(b); }); const tp = new THREE.Mesh(new THREE.ConeGeometry(.42, .6, 8), M(0xff3b6b)); tp.rotation.z = PI; tp.position.y = -.2; g.add(tp); scene.add(g); ps.push({ g, a: r() * 6.3, rr: 1 + r() * 2.5, sp: .8 + r() }); } return (T, x, y, z, k = 1) => ps.forEach((p, i) => { p.g.visible = k > 0; const u = (T * p.sp * .5 + i / n) % 1; p.g.position.set(x + Math.cos(p.a + T) * p.rr, y + u * 5, z + Math.sin(p.a + T) * p.rr); p.g.scale.setScalar(k * (1 - u * .5)); }); }
function sparkles(scene, n = 30, col = [0xffe066, 0xffffff, 0xff8fe0, 0x8fe3ff]) { const r = rng(n * 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.22 + r() * .25, 0), new THREE.MeshBasicMaterial({ color: col[i % col.length] })); scene.add(m); ps.push({ m, a: r() * 6.28, rr: 1 + r() * 3, h: r() * 6, sp: 1 + r() * 2 }); } return (T, x, y, z, k = 1) => ps.forEach(p => { p.m.visible = k > 0; const a = p.a + T * p.sp * 2; p.m.position.set(x + Math.cos(a) * p.rr * k, y + ((p.h + T * p.sp * 2) % 6) * k, z + Math.sin(a) * p.rr * k); p.m.rotation.set(T * 3, T * 4, 0); p.m.scale.setScalar(k); }); }
function snips(scene, n = 24, col = 0x5a3220) { const r = rng(n + 3); const ps = []; for (let i = 0; i < n; i++) { const m = box(scene, .08, .5, .08, col, 0, 0, 0, .02); ps.push({ m, v: V((r() - .5) * 5, 2 + r() * 3, (r() - .5) * 5), d: r() * .5 }); } return (t, o) => ps.forEach(({ m, v, d }) => { const u = (t + d) % .8; m.visible = t > 0; m.position.set(o.x + v.x * u, Math.max(.05, o.y + v.y * u - 8 * u * u), o.z + v.z * u); m.rotation.set(u * 9, u * 5, 0); }); }
function leaves(scene, n = 30) { const r = rng(n + 9); const ps = []; for (let i = 0; i < n; i++) { const m = box(scene, .5, .06, .35, [0xe8a030, 0xd65a2a, 0xf2c230][i % 3], 0, 0, 0, .02); ps.push({ m, o: r() * 60, v: V(3 + r() * 4, 2 + r() * 3, (r() - .5) * 4) }); } return (T, x) => ps.forEach(p => { const dx = p.o - (x - 10); const pushed = dx < 6; const u = pushed ? (6 - dx) * .1 : 0; p.m.position.set(x - 10 + Math.max(dx, 6) + u * p.v.x, .1 + Math.max(0, u * p.v.y * 2 - u * u * 6), (p.o % 7) - 3.5 + u * p.v.z); p.m.rotation.set(u * 9, u * 4, 0); }); }
function balloon(parent) {
  const g = new THREE.Group(); parent.add(g);
  const tex = canvasTex(256, 128, (c) => { const cols = ['#ff4f7b', '#ffd23a', '#4fc3ff', '#7dff6a']; for (let i = 0; i < 16; i++) { c.fillStyle = cols[i % 4]; c.fillRect(i * 16, 0, 16, 128); } });
  const env = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 18), new THREE.MeshStandardMaterial({ map: tex, roughness: .6 })); env.scale.set(1, 1.18, 1); env.position.y = 9.5; env.castShadow = true; g.add(env);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.6, .9, 2.2, 16), M(0xff4f7b)); neck.position.y = 4.9; g.add(neck);
  box(g, 2.8, 1.8, 2.8, 0x9b6b43, 0, .9, 0, .15); box(g, 3.0, .3, 3.0, 0x6d4c41, 0, 1.85, 0, .08);
  [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].forEach(([x, z]) => { const r = box(g, .08, 3.6, .08, 0x5a3825, x * .9, 3.6, z * .9, .02); r.rotation.z = -x * .08; r.rotation.x = z * .08; });
  const fire = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.2, 10), new THREE.MeshBasicMaterial({ color: 0xffa020 })); fire.position.y = 4.2; fire.rotation.x = PI; g.add(fire);
  const rope = box(g, .14, 6, .14, 0xc8a165, 1.2, -2.2, 1.2, .03);
  const gl = girl('shock'); gl.g.position.set(0, .6, .3); g.add(gl.g);
  return { g, fire, rope, gl };
}
function stroller(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 5, 2.4, 3.4, 0x8ecae6, 0, 2.7, 0, .5); box(g, 5.1, .3, 3.5, 0xffffff, 0, 3.9, 0, .1);
  const hood = box(g, 2.2, 2.4, 3.5, 0xff8fab, -1.6, 4.6, 0, .6); hood.rotation.z = .3;
  box(g, .2, 2.6, .2, 0x333333, -2.9, 4.6, -1.3, .05); box(g, .2, 2.6, .2, 0x333333, -2.9, 4.6, 1.3, .05); box(g, .25, .25, 3, 0x333333, -3.3, 5.9, 0, .05);
  [[-1.8, 1.6], [1.8, 1.6], [-1.8, -1.6], [1.8, -1.6]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(.6, .18, 8, 18), M(0x222222)); w.position.set(x, .78, z); g.add(w); w.castShadow = true; });
  return g;
}
function clockFace(parent, r = 3) { const g = new THREE.Group(); parent.add(g); const t = canvasTex(256, 256, (c) => { c.fillStyle = '#d4a030'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.fillStyle = '#2b2b2b'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.fillRect(128 + Math.sin(a) * 90 - 5, 128 - Math.cos(a) * 90 - 10, 10, 20); } });
  const f = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: t, roughness: .5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .2 })); g.add(f);
  const hh = new THREE.Group(); hh.position.z = .1; g.add(hh); box(hh, .1 * r, .53 * r, .1, 0x111111, 0, .23 * r, 0, .04); const mh = new THREE.Group(); mh.position.z = .15; g.add(mh); box(mh, .07 * r, .8 * r, .1, 0xd6332f, 0, .37 * r, 0, .03);
  g.userData.set = (h, min) => { mh.rotation.z = -min / 60 * PI * 2; hh.rotation.z = -((h % 12) + min / 60) / 12 * PI * 2; }; g.userData.set(7, 5); return g; }
function clockTower(scene, x, z) { box(scene, 9, 34, 9, 0xb07a45, x, 17, z, .1); box(scene, 10, 1, 10, 0xe8dcc0, x, 34.5, z, .1); const r = new THREE.Mesh(new THREE.ConeGeometry(7.5, 8, 4), M(0x3f6fa8)); r.position.set(x, 39, z); r.rotation.y = PI / 4; r.castShadow = true; scene.add(r); const ck = clockFace(scene, 3.6); ck.position.set(x, 28, z + 4.56); return ck; }
function river(scene, z, w = 30) { const t = canvasTex(256, 256, c => { c.fillStyle = '#3aa7e0'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(i * 30, (i * 53) % 256); c.lineTo(i * 30 + 40, (i * 53) % 256); c.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 4); const m = new THREE.Mesh(new THREE.PlaneGeometry(1400, w), new THREE.MeshStandardMaterial({ map: t, roughness: .2 })); m.rotation.x = -HALF; m.position.set(0, .05, z); scene.add(m); return (T) => { t.offset.x = T * .05; }; }
function poleTex() { const t = canvasTex(64, 128, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 128); g.lineWidth = 12; ['#e8322c', '#2f7bd8'].forEach((c, k) => { g.strokeStyle = c; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 32 + k * 16); g.lineTo(64, i * 32 + k * 16 + 40); g.stroke(); } }); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function barberPole(parent, x, y, z, s = 1) { const t = poleTex(); const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); const p = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 3.4, 16), new THREE.MeshStandardMaterial({ map: t, roughness: .3, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .15 })); g.add(p); [1.85, -1.85].forEach(yy => { const c = new THREE.Mesh(new THREE.SphereGeometry(.6, 12, 8), M(0xd8dde6, { metalness: .5 })); c.position.y = yy; g.add(c); }); return (T) => { t.offset.y = -T * .8; }; }
function wigHead(parent, x, y, z, col = HC) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); box(g, .5, 1.2, .5, 0xdddddd, 0, -1, 0, .1); box(g, 1.1, 1.1, 1.1, 0xf0e0d0, 0, .2, 0, .3); box(g, 1.25, .45, 1.25, col, 0, .85, 0, .2); box(g, 1.25, 1.2, .3, col, 0, .3, -.5, .12); return g; }

// ---------- sets ----------
function town(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 420], shadowSize: o.ss ?? 40 }); const { scene } = sh; ground(scene, 0x6fc25a, 1200);
  const rz = o.roadZ ?? 0; patch(scene, 0, rz, 1200, 12, 0x5a5f6a, .03); for (let i = -60; i < 60; i++) patch(scene, i * 7, rz, 3, .35, 0xffffff, .04); patch(scene, 0, rz - 8, 1200, 4, 0xd8d8d8, .035); patch(scene, 0, rz + 8, 1200, 4, 0xd8d8d8, .035);
  const r = rng(o.seed ?? 3); for (let i = -8; i <= 8; i++) { if (o.gap && Math.abs(i * 17) < o.gap) continue; building(scene, i * 17, o.farZ ?? -24, 13, 9 + r() * 14, 12, COLS[(i + 16) % 8]); }
  if (o.trees !== false) for (let i = -6; i <= 6; i++) { if (o.gap && Math.abs(i * 17 + 8) < o.gap) continue; tree(scene, i * 17 + 8, -14, 0x4fae4a, 1); }
  if (o.front) for (let i = -8; i <= 8; i++) building(scene, i * 17 + 6, o.front, 13, 9 + r() * 10, 12, COLS[(i + 19) % 8]);
  return { sh, scene };
}
// rooftops: row of flat roofs along x at z 0 (top y = RT), antennas every 14 units (tip y = AT)
const RT = 18.8, AT = RT + 16;
function roofs(o = {}) {
  const sh = makeShell({ sky: 0x8fd0f7, fog: [160, 560], shadowSize: o.ss ?? 46, sun: 2.6 }); const { scene } = sh; sh.camera.far = 900; sh.camera.updateProjectionMatrix(); ground(scene, 0x8f98a3, 1600); patch(scene, 0, 22, 1600, 14, 0x5a5f6a, .03); for (let i = -90; i < 90; i++) patch(scene, i * 7, 22, 3, .35, 0xffffff, .04);
  for (let i = -6; i <= 12; i++) { building(scene, i * 14, 0, 12, 18, 12, COLS[(i + 12) % 8]); box(scene, 2.6, 1.6, 2, 0x6d4a2f, i * 14 - 3, RT + .8, -4, .1); box(scene, .3, 16, .3, 0x9aa0a8, i * 14, RT + 8, 0, .05); box(scene, 2.4, .2, .2, 0x9aa0a8, i * 14, AT - 1.5, 0, .03); const b = new THREE.Mesh(new THREE.SphereGeometry(.35, 8, 6), M(0xe8322c, { emissive: 0x801010, emissiveIntensity: .6 })); b.position.set(i * 14, AT, 0); scene.add(b); }
  const r = rng(o.seed ?? 6); for (let i = -10; i <= 16; i++) building(scene, i * 17, -45, 15, 28 + r() * 30, 14, COLS[(i + 21) % 8]);
  for (let i = -10; i <= 16; i++) building(scene, i * 17 + 8, 62, 15, 12 + r() * 10, 14, COLS[(i + 25) % 8]);
  let ck = null; if (o.tower) ck = clockTower(scene, o.tower[0], o.tower[1]);
  return { sh, scene, ck };
}
function shopSet() {
  const sh = makeShell({ sky: 0xfff1e0, fog: null, shadowSize: 20, sun: 1.6, hemi: 1.3 }); const { scene } = sh;
  const ft = checkerTex('#ffffff', '#1d1f26', 8); ft.repeat.set(4, 3); room(scene, 30, 24, 14, 0xbfe6ff, new THREE.MeshStandardMaterial({ map: ft, roughness: .6 }));
  const pt = new THREE.PointLight(0xffffff, 260, 70); pt.position.set(0, 12, 6); scene.add(pt);
  box(scene, 9, 5.4, .3, 0xc8963e, 0, 7.2, -11.8, .1); box(scene, 8.4, 4.8, .2, M(0xe6f6ff, { roughness: .05, metalness: .4 }), 0, 7.2, -11.6, .05);
  box(scene, 12, 1, 2, 0xffffff, 0, 3.4, -11, .1);
  const sg = sign("NICO'S BARBER", 12, 2, '#2f7bd8', '#ffffff'); sg.position.set(0, 12.2, -11.8); scene.add(sg);
  const chair = new THREE.Group(); chair.position.set(0, 0, -5); scene.add(chair); const cb = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1.2, 1.6, 12), M(0xd8dde6, { metalness: .5 })); cb.position.y = .8; chair.add(cb); box(chair, 3, .8, 3, 0xe8322c, 0, 2, 0, .2); box(chair, 3, 3.6, .7, 0xe8322c, 0, 3.8, -1.3, .2);
  const pole = barberPole(scene, -11, 5, -11.2); const pole2 = barberPole(scene, 11, 5, -11.2);
  [-9, 9].forEach(x => { box(scene, 2.2, .2, 1.2, 0xffffff, x, 4.4, -11.3, .05); for (let i = 0; i < 3; i++) box(scene, .4, .9, .4, COLS[i + 2], x - .6 + i * .6, 4.95, -11.3, .1); });
  return { sh, scene, chair, tick: (T) => { pole(T); pole2(T); } };
}
// talent show stage: stage top y 2.2 (z -13..1), crowd at z 7+ facing -z
const ST = 2.2;
function stageSet(o = {}) {
  const sh = makeShell({ sky: 0x2a1440, fog: [70, 200], shadowSize: 30, sun: 1.0, hemi: 1.0 }); const { scene } = sh; sh.hemi.color.setHex(0xffe0c8);
  ground(scene, 0x4a3060, 400); box(scene, 36, ST, 14, 0x8a5a35, 0, ST / 2, -6, .1); box(scene, 36.2, .3, .4, 0xffd23a, 0, ST, 1, .05);
  const cm = M(0xd61f4f, { roughness: .9 }); for (let i = 0; i < 12; i++) box(scene, 3, 22, 1, cm, -16.5 + i * 3, 11, -13 + (i % 2) * .4, .4);
  [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) box(scene, 3, 22, 1, cm, s * (16.5 - i * 2.4), 11, -2 + i * .3, .4); });
  const sg = sign('TALENT SHOW', 16, 3, '#2b1a40', '#ffd23a', { border: '#ffd23a' }); sg.position.set(0, 18.5, -12.2); scene.add(sg);
  for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.35, 8, 6), M(COLS[i % 8], { emissive: COLS[i % 8], emissiveIntensity: .8 })); b.position.set(-17 + i * 2, 21 - Math.sin(i / 17 * PI) * 1.5, -11.5); scene.add(b); }
  const spot = new THREE.SpotLight(0xfff0c8, 1400, 90, .3, .45); spot.position.set(0, 26, 12); spot.target.position.set(0, ST, -5); spot.castShadow = true; scene.add(spot); scene.add(spot.target);
  const crowd = []; if (o.crowd !== false) for (let i = 0; i < 24; i++) { const c = townie('happy', i); const row = Math.floor(i / 8); c.g.position.set(-15 + (i % 8) * 4.3 + (row % 2) * 2, 0, 8 + row * 3.6); c.g.rotation.y = PI; scene.add(c.g); crowd.push(c); }
  return { sh, scene, crowd, spot };
}
function crowdDo(crowd, T, mode) { crowd.forEach((c, i) => { if (mode === 'cheer') { cheerPose(c, T + i * .3); c.setFace('grin'); } else if (mode === 'clap') { clapPose(c, T + i); c.setFace('happy'); } else if (mode === 'shock') { shockPose(c, T + i); c.setFace('shock'); } else if (mode === 'jump') { resetPose(c); c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; c.g.position.y = Math.max(0, Math.sin(T * 7 + i)) * 1.6; c.setFace('shock'); } else { idlePose(c, T + i, .3); } }); }
function theater(scene, x = 0, z = -22) { box(scene, 30, 16, 14, 0x9b6bd6, x, 8, z, .2); box(scene, 31, 1, 15, 0xffd23a, x, 16.4, z, .1); const sg = sign('TALENT SHOW', 14, 2.6, '#2b1a40', '#ffd23a', { border: '#ffd23a' }); sg.position.set(x, 12.6, z + 7.15); scene.add(sg); box(scene, 7, 8, .3, 0x1a0d20, x, 4, z + 7.05, .05); [-1, 1].forEach(s => { const d = box(scene, 3.4, 7.6, .3, 0xd61f4f, x + s * 5.2, 3.8, z + 7.4, .05); d.rotation.y = s * .9; }); for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), M(0xfff3b0, { emissive: 0xffe066, emissiveIntensity: 1 })); b.position.set(x - 7 + i * 2, 15.2, z + 7.3); scene.add(b); } }
function wigShop(scene, x = 0, z = -16) { box(scene, 22, 14, 10, 0xff8fab, x, 7, z, .2); box(scene, 23, 1, 11, 0xffffff, x, 14.4, z, .1); const sg = sign("MAYOR'S WIG SHOP", 18, 3, '#8e44ad', '#ffd23a', { border: '#ffd23a' }); sg.position.set(x, 11.4, z + 5.2); scene.add(sg); box(scene, 14, 5, .3, M(0xcfefff, { roughness: .1, transparent: true, opacity: .55 }), x - 2, 4.2, z + 5.1, .05); for (let i = 0; i < 5; i++) wigHead(scene, x - 7 + i * 2.6, 3.6, z + 4.2, i % 2 ? HC : 0xff6a1a); box(scene, 3.4, 7, .3, 0x6d4c41, x + 7.8, 3.5, z + 5.1, .05); return sg; }

// ======================= SHOTS =======================
export const TOTAL = 68.3;
const PX = (x) => Math.round(x / 14) * 14;
// swing over the roofs: hands position at world x (pendulum under the nearest antenna)
function swingAt(x) { const A = PX(x); const a = Math.asin(clamp((x - A) / 7, -1, 1)); return { A: V(A, AT, 0), hand: V(x, AT - 7 * Math.cos(a), 0), a }; }
function placeHang(c, hand) { c.g.position.set(hand.x, hand.y - 6.1, hand.z); }
function swingRope(c, s, x) { const head = WP(c.top); const pts = [head, s.hand.clone().add(V(0, .2, 0)), s.A.clone()]; for (let k = 1; k <= 4; k++) { const a = V(PX(x) - k * 14, AT, 0); pts.push(a.clone().add(V(7, -3.5, 0))); pts.push(a); } return pts; }

// 1 HOOK – Nico swinging on his own orange hair high over the city
S(0, 1.57, () => {
  const { sh, scene } = roofs(); const c = nico('grin'); scene.add(c.g); const h = hairRope(scene, HC, .45);
  return { ...sh, update(T) {
    const x = 6 + T * 12; const s = swingAt(x); hangPose(c, T); placeHang(c, s.hand); c.g.rotation.y = -.3; c.setFace(T < .5 ? 'shock' : 'grin'); h.set(swingRope(c, s, x));
    const p = c.g.position; look(sh.camera, p.x + lerp(9, 6, T / 1.57), p.y + 2.5, 15, p.x, p.y + 4.2, 0, shake(T, .05, .35, .5), T); sh.focus(p.x, RT, 0);
    return { popups: P(T, .05, 'HAIR?!', '#ff8a2a', .13, true), punch: .02, flash: T < .1 ? .7 : 0, speed: .6 };
  } };
});
// 2 …grew a mile long – aerial: orange hair runs down the whole main street
S(1.57, 2.5, () => {
  const { sh, scene } = town({ seed: 4 }); const h = hairRope(scene, HC, .7); const pts = []; for (let i = 0; i < 70; i++) pts.push(V(-40 + i * 6, .7, Math.sin(i * .5) * 2)); h.set(pts, 1.2);
  const cars = [0, 1, 2].map(i => { const v = vehicle(scene, COLS[i * 2], 9); v.position.set(-10 + i * 30, 0, i % 2 ? 4 : -4); return v; });
  return { ...sh, update(T) {
    const u = ease(seg(T, 1.57, 2.5)); look(sh.camera, lerp(-34, -28, u), lerp(20, 17, u), lerp(12, 9, u), 30, 0, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 1.6, 'A MILE LONG!', '#ffffff', .13, true), punch: 1.6 };
  } };
});
// 3 …and he's swinging on it over the city! – side tracking shot, antenna to antenna
S(2.5, 4.32, () => {
  const { sh, scene } = roofs(); const c = nico('grin'); scene.add(c.g); const h = hairRope(scene, HC, .45);
  return { ...sh, update(T) {
    const t = T - 2.5; const x = 30 + t * 15; const s = swingAt(x); hangPose(c, T); placeHang(c, s.hand); c.g.rotation.y = .5; h.set(swingRope(c, s, x)); c.setFace(Math.sin(T * 3) > 0 ? 'grin' : 'happy');
    const p = c.g.position; look(sh.camera, p.x - 4, RT + 6, 30, p.x + 2, p.y + 3.5, 0, 0, T); sh.focus(p.x, RT, 0);
    return { popups: P(T, 2.55, 'SWINGING!', '#ffd23a', .13, true, .75).concat(P(T, 3.33, 'OVER THE CITY!', '#4fc3ff', .13, true)), punch: T > 3.3 ? 3.33 : 2.55, speed: .4 };
  } };
});
// 4 In a town where… – a man gives a woman a thumbs up
S(4.32, 5.53, () => {
  const { sh, scene } = town({ seed: 2 }); const a = townie('happy', 3, { hair: 'long', hairColor: 0x8a4b20 }); const b = townie('grin', 4); scene.add(a.g); scene.add(b.g); const bb = bubble(scene, 'NICE HAIR!', 5.4, 1.7);
  return { ...sh, update(T) {
    a.g.position.set(-2, 0, 4); a.g.rotation.y = .6; b.g.position.set(3, 0, 4); b.g.rotation.y = -.6; idlePose(a, T, .3); thumbPose(b, T);
    const u = ease(seg(T, 4.32, 5.53)); look(sh.camera, lerp(4, 1, u), 5.4, lerp(17, 15, u), .5, 4.2, 4, 0, T); sh.focus(0, 0, 4);
    showB(bb, T, 4.9, WP(b.head).add(V(-1, 2.6, 0)), sh.camera);
    return { popups: P(T, 4.33, 'IN A TOWN WHERE...', '#ffffff', .13, true) };
  } };
});
// 5 …your hair grows one meter… – WHOOSH, her hair shoots down to the ground
S(5.53, 6.9, () => {
  const { sh, scene } = town({ seed: 2 }); const a = townie('shock', 3, { hair: 'long', hairColor: 0x8a4b20 }); const b = townie('grin', 4); scene.add(a.g); scene.add(b.g); const h = hairRope(scene, 0x8a4b20, .4); const sp = sparkles(scene, 24);
  return { ...sh, update(T) {
    a.g.position.set(-1, 0, 3); a.g.rotation.y = HALF * .8; b.g.position.set(5, 0, 2); b.g.rotation.y = -.7; idlePose(a, T, .3); a.armL.rotation.z = -.9; a.armR.rotation.z = .9; thumbPose(b, T);
    const L = 1 + easeOut(seg(T, 5.6, 6.0)) * 6; h.set(trail(WP(a.back), V(-1, 0, -.3).normalize(), L, T, .2)); sp(T, -1, 1, 3, seg(T, 5.6, 5.8) * (1 - seg(T, 6.4, 6.9)));
    look(sh.camera, lerp(-1, -3, seg(T, 5.53, 6.9)), 5.5, 15, -2.5, 3.2, 2, shake(T, 5.6, .15, .3), T); sh.focus(0, 0, 3);
    return { popups: P(T, 5.55, 'ONE METER!', '#ff8a2a', .13, true), punch: 5.6 };
  } };
});
// 6 …every time someone gives you a compliment! – "COOL!" and his hair drops another meter
S(6.9, 7.93, () => {
  const { sh, scene } = town({ seed: 5 }); const a = townie('grin', 1, { hair: 'spiky', hairColor: 0x111111 }); const b = townie('happy', 6); scene.add(a.g); scene.add(b.g); const h = hairRope(scene, 0x111111, .4); const bb = bubble(scene, 'COOL!', 3.6, 1.6);
  return { ...sh, update(T) {
    a.g.position.set(0, 0, 3); a.g.rotation.y = -.5; b.g.position.set(-5, 0, 3); b.g.rotation.y = .8; idlePose(a, T, .3); pointPose(b, T);
    const L = 5 + easeOut(seg(T, 7.15, 7.45)) * 4; h.set(trail(WP(a.back), V(.7, 0, -.7).normalize(), L, T, .2));
    look(sh.camera, lerp(5, 7, seg(T, 6.9, 7.93)), 6, 15, -1.5, 3.4, 1, shake(T, 7.2, .12, .3), T); sh.focus(0, 0, 3);
    showB(bb, T, 6.95, WP(b.head).add(V(3.8, 2.6, 0)), sh.camera);
    return { popups: P(T, 7.2, 'COMPLIMENT!', '#ff5fa2', .13, true), punch: 7.2 };
  } };
});
// 7 The mailman heard "nice shoes" once…
S(7.93, 9.6, () => {
  const { sh, scene } = town({ seed: 6 }); const m = mailman('happy'); const k = kid('grin', 1, .7); scene.add(m.g); scene.add(k.g); const bb = bubble(scene, 'NICE SHOES!', 5.6, 1.7); const h = hairRope(scene, 0xe8e8e8, .35);
  return { ...sh, update(T) {
    m.g.position.set(-1.5, 0, 3); m.g.rotation.y = .5; k.g.position.set(3, 0, 4); k.g.rotation.y = -.7; idlePose(m, T, .3); thumbPose(k, T); m.setFace(T > 9.0 ? 'shock' : 'happy');
    h.set(trail(WP(m.chin), V(.3, 0, 1).normalize(), .4 + easeOut(seg(T, 9.1, 9.5)) * 4, T, .1));
    const u = ease(seg(T, 7.93, 9.6)); look(sh.camera, lerp(5, 2, u), 5, lerp(16, 13, u), .5, 3.6, 3, shake(T, 9.1, .12, .3), T); sh.focus(0, 0, 3);
    showB(bb, T, 8.55, WP(k.head).add(V(-2.6, 3.4, 0)), sh.camera);
    return { popups: P(T, 7.95, 'THE MAILMAN', '#2f7bd8', .13, true) };
  } };
});
// 8 …and now his beard sweeps the street – he walks, his giant beard pushes the leaves
S(9.6, 10.6, () => {
  const { sh, scene } = town({ seed: 6 }); const m = mailman('tired'); scene.add(m.g); const h = hairRope(scene, 0xe8e8e8, .5); const lv = leaves(scene, 30);
  return { ...sh, update(T) {
    const x = -4 + (T - 9.6) * 4; m.g.position.set(x, 0, 2); m.g.rotation.y = HALF; runPose(m, T * 7, .4); m.head.rotation.x = .25;
    h.set(trail(WP(m.chin), V(1, 0, 0), 9, T, .5)); lv(T, x + 18);
    look(sh.camera, x + 13, 2.5, 9, x + 4, 2, 2, 0, T); sh.focus(x, 0, 2);
    return { popups: P(T, 9.75, 'BEARD!', '#ffffff', .13, true) };
  } };
});
S(10.6, 11.7, () => {
  const { sh, scene } = town({ seed: 6 }); const m = mailman('tired'); scene.add(m.g); const h = hairRope(scene, 0xe8e8e8, .5); const lv = leaves(scene, 30);
  return { ...sh, update(T) {
    const x = (T - 10.6) * 4; m.g.position.set(x, 0, 2); m.g.rotation.y = HALF; runPose(m, T * 7, .4); m.head.rotation.x = .25;
    h.set(trail(WP(m.chin), V(1, 0, 0), 9, T, .5)); lv(T, x + 18);
    look(sh.camera, x - 6, 16, 18, x + 5, 0, 2, 0, T); sh.focus(x, 0, 2);
    return { popups: P(T, 10.6, 'STREET SWEEPER!', '#ffd23a', .13, true), punch: 10.6 };
  } };
});
// 9 Grandma gets so many compliments… – fans around her, hearts everywhere
S(11.7, 13.37, () => {
  const { sh, scene } = town({ seed: 7 }); const g = grandma('love'); scene.add(g.g); const fans = [0, 1, 2, 3].map(i => { const c = townie('grin', i + 2); c.g.position.set([-5, 5, -3.5, 3.5][i], 0, [3, 3, -1.5, -1.5][i]); c.g.lookAt(0, 0, 1); scene.add(c.g); return c; }); const hs = hearts(scene, 16);
  const bbs = ['LOVELY!', 'GORGEOUS!', 'SO PRETTY!'].map(t => bubble(scene, t, 4.6, 1.5));
  return { ...sh, update(T) {
    g.g.position.set(0, 0, 1); idlePose(g, T, .3); g.hips.position.y = 2 + Math.abs(Math.sin(T * 6)) * .2; fans.forEach((c, i) => thumbPose(c, T + i)); hs(T, 0, 5, 1, 1);
    const u = ease(seg(T, 11.7, 13.37)); look(sh.camera, lerp(-3, 3, u), 6.5, lerp(19, 17, u), 0, 4.6, 1, 0, T); sh.focus(0, 0, 1);
    bbs.forEach((b, i) => showB(b, T, 12.0 + i * .35, WP(fans[i].head).add(V(i === 0 ? 1.8 : i === 1 ? -1.8 : 0, i === 2 ? 5 : i === 1 ? 3.8 : 2.6, 0)), sh.camera));
    return { popups: P(T, 11.72, 'GRANDMA', '#ff5fa2', .13, true, .88).concat(P(T, 12.6, 'SO MANY!', '#ffd23a', .13, true)), punch: T > 12.5 ? 12.6 : 11.72 };
  } };
});
// 10 …her braid is a bridge over the river – people walk across her grey braid
function braidPts(g) { const s = WP(g.back); return [s, V(s.x - 1, 2.5, s.z - 3), V(-2, 6, -12), V(-4, 7, -20), V(-6, 6, -28), V(-8, 2, -38), V(-9, .3, -44)]; }
S(13.37, 14.27, () => {
  const { sh, scene } = town({ seed: 7, roadZ: 30, farZ: -70, trees: false }); const rv = river(scene, -20, 30); const g = grandma('happy'); scene.add(g.g); const h = hairRope(scene, 0xdddddd, .9);
  const walkers = [0, 1].map(i => { const c = townie('grin', i + 5); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    rv(T); g.g.position.set(0, 0, 1); g.g.rotation.y = PI * .85; idlePose(g, T, .3); const pts = braidPts(g); h.set(pts, .9); const cv = new THREE.CatmullRomCurve3(pts);
    walkers.forEach((c, i) => { const u = .3 + ((T - 13.37) * .12 + i * .25) % .5; const p = cv.getPoint(u); c.g.position.set(p.x, p.y + .85, p.z); const q = cv.getTangent(u); c.g.rotation.y = Math.atan2(q.x, q.z); runPose(c, T * 8 + i, .6); });
    look(sh.camera, 22, 12, 4, -3, 4, -18, 0, T); sh.focus(-3, 0, -18);
    return { popups: P(T, 13.95, 'BRAID BRIDGE!', '#4fc3ff', .13, true), punch: 13.95 };
  } };
});
S(14.27, 15.27, () => {
  const { sh, scene } = town({ seed: 7, roadZ: 30, farZ: -70, trees: false }); const rv = river(scene, -20, 30); const g = grandma('grin'); scene.add(g.g); const h = hairRope(scene, 0xdddddd, .9);
  const walkers = [0, 1, 2].map(i => { const c = i === 2 ? kid('grin', 3, .7) : townie('grin', i + 5); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    rv(T); g.g.position.set(0, 0, 1); g.g.rotation.y = PI * .85; idlePose(g, T, .3); const pts = braidPts(g); h.set(pts, .9); const cv = new THREE.CatmullRomCurve3(pts);
    walkers.forEach((c, i) => { const u = .28 + ((T - 14.27) * .1 + i * .12) % .4; const p = cv.getPoint(u); c.g.position.set(p.x, p.y + .85, p.z); const q = cv.getTangent(u); c.g.rotation.y = Math.atan2(q.x, q.z); runPose(c, T * 8 + i, .6); });
    const p = cv.getPoint(.4); look(sh.camera, p.x + 15, p.y + 6, p.z + 16, p.x, p.y + 2, p.z - 2, 0, T); sh.focus(p.x, 0, p.z);
    return { popups: P(T, 14.4, 'WALK ACROSS!', '#ffffff', .13, true), punch: 14.4 };
  } };
});
// 11 Babies here are born with ponytails! – strollers with fountain ponytails
function babyStroller(scene, x, z, col) { const st = stroller(scene); st.position.set(x, 0, z); const b = kid('grin', 1, .45); st.add(b.g); b.g.position.set(.6, 3.4, 0); b.g.rotation.y = HALF; sitPose(b); const h = hairRope(scene, col, .25); return { st, b, h }; }
function ponyPts(b, T, L, ph) { const s = WP(b.top); const pts = [s]; for (let i = 1; i <= 8; i++) { const u = i / 8; pts.push(V(s.x + Math.sin(u * 2.4) * L * .35 + Math.sin(T * 4 + ph) * u * .4, s.y + Math.sin(u * PI * .85) * L * .55, s.z + Math.sin(T * 3 + ph) * u * .5)); } return pts; }
S(15.27, 16.3, () => {
  const { sh, scene } = town({ seed: 8 }); const ss = [[-6, 3, 0xf2c26b], [0, 2, 0x2a1d14], [6, 3, 0xc0392b]].map(([x, z, c]) => babyStroller(scene, x, z, c)); const mom = townie('happy', 2); scene.add(mom.g);
  return { ...sh, update(T) {
    ss.forEach((s, i) => { s.st.rotation.y = .3; s.h.set(ponyPts(s.b, T, 1.5 + i * .5, i), .25); }); mom.g.position.set(-9, 0, 4); idlePose(mom, T, .3);
    const u = ease(seg(T, 15.27, 16.3)); look(sh.camera, lerp(-3, 2, u), 10, 19, 0, 4.5, 2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 15.3, 'BABIES', '#ff8fab', .13, true) };
  } };
});
S(16.3, 17.4, () => {
  const { sh, scene } = town({ seed: 8 }); const s = babyStroller(scene, 0, 2, 0x2a1d14);
  return { ...sh, update(T) {
    s.st.rotation.y = .3; const L = 1.5 + easeOut(seg(T, 16.35, 16.8)) * 3; s.h.set(ponyPts(s.b, T, L, 0), .3); s.b.setFace(T > 16.4 ? 'grin' : 'happy');
    const u = ease(seg(T, 16.3, 17.4)); look(sh.camera, lerp(7, 5, u), lerp(8, 9, u), lerp(14, 16, u), .5, lerp(5.5, 6.5, u), 2, shake(T, 16.35, .12, .3), T); sh.focus(0, 0, 2);
    return { popups: P(T, 16.35, 'PONYTAILS!', '#ffd23a', .13, true), punch: 16.35 };
  } };
});
// 12 Nico, the shyest barber in town – in his little barber shop
S(17.4, 19.13, () => {
  const s = shopSet(); const { sh, scene } = s; const c = nico('calm'); scene.add(c.g); const sc = holdScissors(c, .9);
  return { ...sh, update(T) {
    s.tick(T); c.g.position.set(-4, 0, -1); c.g.rotation.y = .3; shyPose(c, T); c.armR.rotation.x = -.9; c.setFace(T > 18.3 ? 'calm' : 'happy'); sc.userData.snip(Math.abs(Math.sin(T * 8)));
    const u = ease(seg(T, 17.4, 19.13)); look(sh.camera, lerp(0, -2, u), 5.5, lerp(12, 9, u), -3.6, 4.3, -1, 0, T); sh.focus(0, 0, -2);
    return { popups: P(T, 17.42, 'NICO', '#ff8a2a', .13, true, .66).concat(P(T, 18.1, 'SHYEST BARBER!', '#4fc3ff', .13, true)), punch: T > 18 ? 18.1 : 17.42 };
  } };
});
// 13 …cuts everyone's hair – snip snip, hair flying
S(19.13, 20.37, () => {
  const s = shopSet(); const { sh, scene } = s; const c = nico('determined'); scene.add(c.g); const sc = holdScissors(c, .9); const cu = townie('happy', 4, { hair: 'curly', hairColor: 0x5a3220 }); s.chair.add(cu.g); cu.g.position.set(0, .4, .2); sitPose(cu); const sn = snips(scene, 26, 0x5a3220);
  return { ...sh, update(T) {
    s.tick(T); c.g.position.set(-2.6 + Math.sin(T * 5) * .4, 0, -4.2); c.g.rotation.y = HALF * .9; idlePose(c, T, .3); c.armR.rotation.x = -1.9 + Math.sin(T * 14) * .2; sc.userData.snip(Math.abs(Math.sin(T * 16)));
    sn(T - 19.13, WP(cu.head).add(V(0, 1.2, 0)));
    look(sh.camera, lerp(3, 4.5, seg(T, 19.13, 20.37)), 6.5, 6, -.8, 5.4, -5, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 19.2, 'SNIP SNIP!', '#ffffff', .13, true), punch: 19.2 };
  } };
});
// 14 …but nobody ever compliments him. – customer walks out silent, Nico alone
S(20.37, 22.27, () => {
  const s = shopSet(); const { sh, scene } = s; const c = nico('tired'); scene.add(c.g); holdScissors(c, .9); const cu = townie('tired', 4, { hair: 'curly', hairColor: 0x5a3220 }); scene.add(cu.g);
  return { ...sh, update(T) {
    s.tick(T); c.g.position.set(-2, 0, -3); c.g.rotation.y = .5; shyPose(c, T); c.armR.rotation.z = T > 21 ? 2.2 + Math.sin(T * 6) * .3 : 0;
    const t = T - 20.37; cu.g.position.set(1 + t * 3.2, 0, -2 + t * 3.5); cu.g.rotation.y = .75; runPose(cu, T * 6, .45);
    const u = ease(seg(T, 20.37, 22.27)); look(sh.camera, lerp(4, 0, u), lerp(6, 5.2, u), lerp(11, 6.5, u), -2, 4.2, -3, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 20.6, 'NOBODY...', '#bbbbbb', .13, true, .55).concat(P(T, 21.17, 'NO COMPLIMENTS!', '#ff5fa2', .13, true)), punch: T > 21.1 ? 21.17 : 20.6, vignette: .35 };
  } };
});
// 15 Tonight is the big talent show – wide crane
S(22.27, 23.87, () => {
  const st = stageSet(); const { sh, scene } = st; const cf = confettiSystem(scene, 40, V(0, 16, -4));
  return { ...sh, update(T) {
    crowdDo(st.crowd, T, 'clap'); cf((T - 22.4) % 2);
    const u = ease(seg(T, 22.27, 23.87)); look(sh.camera, lerp(-14, 8, u), lerp(20, 11, u), lerp(34, 28, u), 0, 6, -6, 0, T); sh.focus(0, 0, -2);
    return { popups: P(T, 22.3, 'TONIGHT...', '#ffffff', .13, true, .55).concat(P(T, 22.9, 'TALENT SHOW!', '#ffd23a', .13, true)), punch: T > 22.8 ? 22.9 : 22.3 };
  } };
});
// 16 Nico walks on stage with his scissors – knees shaking
S(23.87, 25.6, () => {
  const st = stageSet(); const { sh, scene } = st; const c = nico('shock'); scene.add(c.g); const sc = holdScissors(c, 1.6);
  return { ...sh, update(T) {
    const t = T - 23.87; c.g.position.set(-10 + Math.min(t, 1.2) * 7, ST, -4); c.g.rotation.y = t < 1.2 ? HALF : lerp(HALF, 0, seg(T, 25.07, 25.4)); if (t < 1.2) runPose(c, T * 7, .4); else { shyPose(c, T); c.armR.rotation.x = -1.1; } c.legL.rotation.z = Math.sin(T * 40) * .08; c.legR.rotation.z = -Math.sin(T * 40) * .08; crowdDo(st.crowd, T, 'idle');
    const p = c.g.position; look(sh.camera, p.x + 1, 6.8, 9, p.x, ST + 4.2, -4, 0, T); sh.focus(p.x, 0, -4);
    return { popups: P(T, 24.0, 'NICO', '#ff8a2a', .13, true, .9).concat(P(T, 24.97, 'SCISSORS!', '#d8dde6', .13, true)), punch: T > 24.9 ? 24.97 : 24.0 };
  } };
});
// 17 …and the mayor yells, "What a handsome young man!"
S(25.6, 27.93, () => {
  const st = stageSet(); const { sh, scene } = st; const m = mayor('grin'); scene.add(m.g); const bb = bubble(scene, 'WHAT A HANDSOME\nYOUNG MAN!', 7, 3);
  return { ...sh, update(T) {
    m.g.position.set(1, 0, 5); m.g.rotation.y = PI + .25; idlePose(m, T, .3); if (T > 26.3) { m.armR.rotation.z = 2.4 + Math.sin(T * 10) * .2; m.armL.rotation.z = -.4; m.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .25; } crowdDo(st.crowd, T, 'idle');
    const u = ease(seg(T, 25.6, 27.93)); look(sh.camera, lerp(5, 3.5, u), 7.5, lerp(-6, -8, u), 1, 5.6, 6, 0, T); sh.focus(1, 0, 5);
    showB(bb, T, 26.35, WP(m.head).add(V(0, 4.6, 0)), sh.camera);
    return { popups: P(T, 25.62, 'THE MAYOR', '#ffd23a', .13, true, .95).concat(P(T, 26.8, 'HANDSOME!', '#ff5fa2', .13, true)), punch: T > 26.7 ? 26.8 : 25.62 };
  } };
});
// 18 WHOOSH! One meter! – his hair shoots out behind him
S(27.93, 29.4, () => {
  const st = stageSet({ crowd: false }); const { sh, scene } = st; const c = nico('shock'); scene.add(c.g); holdScissors(c, 1.6); const h = hairRope(scene, HC, .45); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    c.g.position.set(0, ST, -4); c.g.rotation.y = .15; shockPose(c, T); const L = .3 + easeOut(seg(T, 27.95, 28.25)) * 5.5; h.set(trail(WP(c.back), V(-.6, 0, -.8).normalize(), L, T, .2, ST)); sp(T, 0, ST, -4, seg(T, 27.95, 28.1) * (1 - seg(T, 28.8, 29.3)));
    const u = easeOut(seg(T, 27.93, 28.4)); look(sh.camera, lerp(3, 6, u), ST + 5, lerp(5, 9, u), -.5, ST + 3.6, -5, shake(T, 27.95, .4, .5), T); sh.focus(0, 0, -4);
    return { popups: P(T, 27.95, 'WHOOSH!', '#ffffff', .13, true, .62).concat(P(T, 28.6, '+1 METER!', '#ff8a2a', .13, true)), punch: T > 28.5 ? 28.6 : 27.95, speed: T < 28.5 ? .5 : 0 };
  } };
});
// 19 CTA 1 – Comment "HAIR"! Nico points at the viewer
S(29.4, 31.8, () => {
  const st = stageSet({ crowd: false }); const { sh, scene } = st; const c = nico('grin'); scene.add(c.g); const h = hairRope(scene, HC, .45);
  return { ...sh, update(T) {
    c.g.position.set(0, ST, -4); c.g.rotation.y = 0; pointPose(c, T); h.set(trail(WP(c.back), V(-.6, 0, -.8).normalize(), 5.8, T, .2, ST));
    const a = (T - 29.4) * .25; look(sh.camera, Math.sin(a) * 9, ST + 5.2, -4 + Math.cos(a) * 11, 0, ST + 4.5, -4, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 29.42, 'HAIR!', '#ff8a2a', .13, true), cta: { kind: 'comment', t0: 29.4, text: 'COMMENT "HAIR"', sub: 'want super long hair?' } };
  } };
});
// 20 Then the whole crowd starts cheering!
S(31.8, 33.73, () => {
  const st = stageSet(); const { sh, scene } = st; const c = nico('shock'); scene.add(c.g); const h = hairRope(scene, HC, .45); const cf = confettiSystem(scene, 50, V(0, 14, 6));
  return { ...sh, update(T) {
    c.g.position.set(0, ST, -4); idlePose(c, T, .3); h.set(trail(WP(c.back), V(-.6, 0, -.8).normalize(), 6, T, .2, ST)); crowdDo(st.crowd, T, T > 32.3 ? 'cheer' : 'clap'); cf((T - 32.3) % 2);
    const u = ease(seg(T, 31.8, 33.73)); look(sh.camera, lerp(-17, -11, u), 8, -1, 0, 3, 10, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 32.33, 'THE WHOLE CROWD!', '#ffffff', .13, true, .6).concat(P(T, 32.93, 'CHEERING!', '#ffd23a', .13, true)), punch: T > 32.9 ? 32.93 : 32.33 };
  } };
});
// 21–23 "Amazing!" "Beautiful!" "Genius!" – rapid cuts, his hair longer each time
function complimentShot(t0, t1, word, col, L0, L1, cam) {
  S(t0, t1, () => {
    const st = stageSet(); const { sh, scene } = st; const c = nico('shock'); scene.add(c.g); const h = hairRope(scene, HC, .5); const fan = st.crowd[3 + Math.round(L0) % 3]; const bb = bubble(scene, word, 5.4, 1.8, col); const sp = sparkles(scene, 24);
    return { ...sh, update(T) {
      c.g.position.set(0, ST, -4); shockPose(c, T); const L = lerp(L0, L1, easeOut(seg(T, t0 + .05, t0 + .35))); h.set(trail(WP(c.back), V(.85, 0, .5).normalize(), L, T, .4, ST), .5); crowdDo(st.crowd, T, 'cheer'); sp(T, 0, ST, -4, 1 - seg(T, t0 + .3, t1));
      look(sh.camera, ...cam(T), shake(T, t0 + .05, .3, .3), T); sh.focus(0, 0, -2);
      showB(bb, T, t0 + .02, V(cam(T)[0] * .15, ST + 7.4, -4), sh.camera);
      return { popups: P(T, t0 + .02, word, col, .13, true), punch: t0 + .02 };
    } };
  });
}
complimentShot(33.73, 34.51, 'AMAZING!', '#ff5fa2', 6, 12, (T) => [-7, ST + 5, 6, 0, ST + 3.5, -4]);
complimentShot(34.51, 35.16, 'BEAUTIFUL!', '#4fc3ff', 12, 20, (T) => [8, ST + 6, 5, 2, ST + 3, -4]);
complimentShot(35.16, 36.0, 'GENIUS!', '#ffd23a', 20, 30, (T) => [0, ST + 14, 14, 3, ST + 1, -4]);
// 24 His hair explodes off the stage – a huge orange wave over the crowd
S(36.0, 37.6, () => {
  const st = stageSet(); const { sh, scene } = st; const c = nico('shock'); scene.add(c.g); const h = hairRope(scene, HC, .9);
  return { ...sh, update(T) {
    c.g.position.set(0, ST, -4); shockPose(c, T); crowdDo(st.crowd, T, 'jump');
    const full = [WP(c.back), V(0, 4.5, -6), V(3, 5, -2), V(7, 6.5, 3), V(10, 8, 8), V(13, 6.5, 13), V(18, 4, 20), V(26, 2, 30), V(40, 1, 44)]; h.set(along(full, 6 + easeOut(seg(T, 36.1, 37.4)) * 60), .9);
    const u = ease(seg(T, 36.0, 37.6)); look(sh.camera, lerp(-12, -16, u), lerp(9, 13, u), lerp(16, 22, u), 4, 4, 2, shake(T, 36.33, .35, .5), T); sh.focus(4, 0, 4);
    return { popups: P(T, 36.33, 'EXPLODES!', '#ff8a2a', .13, true), punch: 36.33, speed: .5 };
  } };
});
// 25 …out the door and down Main Street! – hair pours out of the theater
function streetHair(L) { const pts = [V(0, 1.5, -15.5), V(0, .9, -10), V(3, .9, -3), V(10, .9, 0)]; for (let i = 1; i < 40; i++) pts.push(V(10 + i * 8, .9, Math.sin(i * .7) * 1.5)); return along(pts, L); }
S(37.6, 38.5, () => {
  const { sh, scene } = town({ seed: 9, gap: 20 }); theater(scene, 0, -22); const h = hairRope(scene, HC, 1.0); const ps = [0, 1, 2].map(i => { const c = townie('shock', i + 1); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    h.set(streetHair(4 + easeOut(seg(T, 37.6, 38.5)) * 30), 1.0); ps.forEach((c, i) => { c.g.position.set([-6, 6, 9][i], Math.max(0, Math.sin((T - 37.7 - i * .1) * 6)) * 1.6, [-6, -7, 4][i]); resetPose(c); c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; c.g.lookAt(0, 0, 20); });
    const u = ease(seg(T, 37.6, 38.5)); look(sh.camera, lerp(-8, -10, u), 7, lerp(22, 26, u), 2, 4, -8, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 37.62, 'OUT THE DOOR!', '#ffffff', .13, true), punch: 37.62, speed: .3 };
  } };
});
S(38.5, 39.4, () => {
  const { sh, scene } = town({ seed: 9, gap: 20 }); theater(scene, 0, -22); const h = hairRope(scene, HC, 1.0); const cars = [0, 1, 2, 3].map(i => { const v = vehicle(scene, COLS[i * 2 + 1], 9); v.position.set(30 + i * 22, 0, i % 2 ? 4.5 : -4.5); return v; });
  return { ...sh, update(T) {
    const L = 34 + easeOut(seg(T, 38.5, 39.4)) * 150; h.set(streetHair(L), 1.0); const tip = streetHair(L).pop();
    cars.forEach((v, i) => { const near = tip.x > v.position.x - 6; v.rotation.y = near ? Math.sin(T * 20 + i) * .25 : 0; v.position.y = near ? Math.abs(Math.sin(T * 9 + i)) * .8 : 0; });
    look(sh.camera, lerp(-20, -10, seg(T, 38.5, 39.4)), 26, 26, 40, 0, 0, 0, T); sh.focus(30, 0, 0);
    return { popups: P(T, 38.55, 'MAIN STREET!', '#ffd23a', .13, true), punch: 38.55, speed: .4 };
  } };
});
// 26 Suddenly a hot-air balloon breaks loose, with a little girl inside!
S(39.4, 40.7, () => {
  const { sh, scene } = town({ seed: 10 }); const b = balloon(scene); const post = box(scene, .5, 3, .5, 0x6d4c41, 1.2, 1.5, 1.2, .05);
  return { ...sh, update(T) {
    const up = easeIn(seg(T, 40.2, 40.7)) * 4; b.g.position.set(0, .2 + up, 0); b.rope.visible = T < 40.25; b.fire.scale.setScalar(1 + Math.sin(T * 30) * .2 + (T > 40.2 ? .8 : 0)); b.gl.setFace(T > 40.2 ? 'shock' : 'happy'); resetPose(b.gl); if (T > 40.25) { b.gl.armL.rotation.z = -2.6; b.gl.armR.rotation.z = 2.6; }
    const u = ease(seg(T, 39.4, 40.7)); look(sh.camera, lerp(10, 6, u), lerp(5, 7, u), lerp(16, 14, u), 0, lerp(5, 7, u), 0, shake(T, 40.25, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 39.42, 'SUDDENLY...', '#ffffff', .13, true, .78).concat(P(T, 40.2, 'SNAP!', '#e8322c', .13, true)), punch: T > 40.1 ? 40.25 : 39.42 };
  } };
});
S(40.7, 41.9, () => {
  const { sh, scene } = town({ seed: 10 }); const b = balloon(scene); b.rope.visible = false;
  return { ...sh, update(T) {
    const t = T - 40.7; b.g.position.set(t * 1.5, 4 + t * 6, 0); b.g.rotation.z = Math.sin(T * 2) * .05; b.fire.scale.setScalar(1.6 + Math.sin(T * 30) * .2); resetPose(b.gl); b.gl.armL.rotation.z = -2.6 + Math.sin(T * 14) * .3; b.gl.armR.rotation.z = 2.6 - Math.sin(T * 14) * .3; b.gl.setFace('shock');
    const p = b.g.position; look(sh.camera, p.x + 3, p.y + 1.2, 8, p.x, p.y + 2.2, 0, 0, T); sh.focus(p.x, 0, 0);
    return { popups: P(T, 40.72, 'LITTLE GIRL!', '#ff5fa2', .13, true, .6).concat(P(T, 41.33, 'HELP!', '#ffffff', .13, true)), punch: T > 41.3 ? 41.33 : 40.72, speed: .3 };
  } };
});
// 27 Nico grabs his own hair like a rope
S(41.9, 43.9, () => {
  const { sh, scene } = town({ seed: 9, gap: 20 }); theater(scene, 0, -22); const c = nico('determined'); scene.add(c.g); const h = hairRope(scene, HC, .5); const b = balloon(scene); b.rope.visible = false;
  return { ...sh, update(T) {
    c.g.position.set(-2, 0, 4); c.g.rotation.y = .2; resetPose(c); const k = easeOut(seg(T, 42.5, 42.9)); c.armL.rotation.z = lerp(-.1, -2.9, k); c.armR.rotation.z = lerp(.1, 2.9, k); c.hips.position.y = 2 + k * .3;
    const hd = WP(c.top); const hand = WP(c.g).add(V(0, 6.4, 0)); h.set(k > .5 ? [hd, hand.clone().add(V(0, .3, 0)), hand.clone().add(V(-2, 4, -4)), V(-6, 12, -10), V(-4, 6, -16), V(0, 1.5, -15.5)] : trail(WP(c.back), V(-.3, 0, -1).normalize(), 18, T, .4), .5);
    b.g.position.set(14, 22 + (T - 41.9) * 2, -10); b.fire.scale.setScalar(1.6);
    const u = ease(seg(T, 41.9, 43.9)); look(sh.camera, lerp(5, 3, u), 5, lerp(15, 13, u), -1.5, lerp(4.8, 6, u), 3, shake(T, 42.6, .15, .3), T); sh.focus(0, 0, 4);
    return { popups: P(T, 42.0, 'NICO!', '#ff8a2a', .13, true, 1.5).concat(P(T, 43.55, 'LIKE A ROPE!', '#ffffff', .13, true)), punch: T > 43.5 ? 43.55 : 42.6 };
  } };
});
// 28 …and swings over the rooftops like a mon– monkey!
S(43.9, 45.4, () => {
  const { sh, scene } = roofs(); const c = nico('grin'); scene.add(c.g); const h = hairRope(scene, HC, .45);
  return { ...sh, update(T) {
    const t = T - 43.9; const x = t * 16; const s = swingAt(x); hangPose(c, T); placeHang(c, s.hand); c.g.rotation.y = -.4; h.set(swingRope(c, s, x));
    const p = c.g.position; look(sh.camera, p.x + 10, RT + 3, 18, p.x, p.y + 4, 0, 0, T); sh.focus(p.x, RT, 0);
    return { popups: P(T, 44.07, 'SWING!', '#ffd23a', .13, true), punch: 44.07, speed: .5 };
  } };
});
S(45.4, 46.87, () => {
  const { sh, scene } = roofs(); const c = nico('grin'); scene.add(c.g); const h = hairRope(scene, HC, .45);
  return { ...sh, update(T) {
    const t = T - 45.4; const x = 24 + t * 16; const s = swingAt(x); hangPose(c, T); placeHang(c, s.hand); c.g.rotation.y = -.5; if (T > 46.2) { c.armL.rotation.z = -1.5; c.legL.rotation.x = -1; c.legR.rotation.x = 1; } h.set(swingRope(c, s, x)); c.setFace(T > 46.2 ? 'love' : 'grin');
    const p = c.g.position; look(sh.camera, p.x + 12, p.y + 2, 12, p.x, p.y + 4, 0, 0, T); sh.focus(p.x, RT, 0);
    return { popups: P(T, 45.42, 'LIKE A...', '#ffffff', .13, true, .78).concat(P(T, 46.2, 'MONKEY!', '#ff8a2a', .13, true)), punch: T > 46.1 ? 46.2 : 45.42, speed: .5 };
  } };
});
// 29 CTA 2 – Follow now! still swinging, camera ahead of him
S(46.87, 49.13, () => {
  const { sh, scene } = roofs(); const c = nico('grin'); scene.add(c.g); const h = hairRope(scene, HC, .45);
  return { ...sh, update(T) {
    const t = T - 46.87; const x = 60 + t * 12; const s = swingAt(x); hangPose(c, T); placeHang(c, s.hand); c.g.rotation.y = -.15; h.set(swingRope(c, s, x));
    const p = c.g.position; look(sh.camera, p.x + 3, p.y + 4.5, 15, p.x, p.y + 4.8, 0, 0, T); sh.focus(p.x, RT, 0);
    return { cta: { kind: 'follow', t0: 46.9, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 46.9, 'FOLLOW!', '#ff2d55', .13, true), punch: 46.9, speed: .3 };
  } };
});
// 30 He swings around the clock tower
const TWX = 120, TWZ = -16;
S(49.13, 50.47, () => {
  const { sh, scene } = roofs({ tower: [TWX, TWZ] }); const c = nico('grin'); scene.add(c.g); const h = hairRope(scene, HC, .45);
  return { ...sh, update(T) {
    const a = -1.4 + (T - 49.13) * 2.1; const hand = V(TWX + Math.sin(a) * 9, 31 + Math.sin(a * 2) * 1.5, TWZ + Math.cos(a) * 9); hangPose(c, T); placeHang(c, hand); c.g.rotation.y = a + HALF; h.set([WP(c.top), hand.clone().add(V(0, .2, 0)), V(TWX + Math.sin(a - .5) * 6.5, 36, TWZ + Math.cos(a - .5) * 6.5), V(TWX, 43, TWZ)]);
    look(sh.camera, TWX + 4, 30, TWZ + 42, TWX, 29, TWZ, 0, T); sh.focus(TWX, 20, TWZ);
    return { popups: P(T, 49.83, 'CLOCK TOWER!', '#ffd23a', .13, true), punch: 49.83, speed: .4 };
  } };
});
// 31 …wraps his hair around the balloon basket
const BX = 140, BY = RT + 10;
function wrapPts(c, k, T) { const s = WP(c.top); const pts = [s, V((s.x + BX) / 2, s.y + 6, 0)]; const n = Math.round(4 + k * 40); for (let i = 0; i <= n; i++) { const a = i * .45; pts.push(V(BX + Math.cos(a) * 1.9, BY + .4 + i * .03, Math.sin(a) * 1.9)); } return pts; }
S(50.47, 52.4, () => {
  const { sh, scene } = roofs(); const c = nico('determined'); scene.add(c.g); const h = hairRope(scene, HC, .3); const b = balloon(scene); b.rope.visible = false;
  return { ...sh, update(T) {
    b.g.position.set(BX, BY, 0); b.g.rotation.y = T * .3; b.fire.scale.setScalar(1.6); resetPose(b.gl); b.gl.armL.rotation.z = -2.6; b.gl.armR.rotation.z = 2.6; b.gl.setFace(T > 51.7 ? 'grin' : 'shock');
    c.g.position.set(BX - 12, RT, 0); c.g.rotation.y = HALF; resetPose(c); c.armR.rotation.z = 2.4 + Math.sin(T * 12) * .4; c.armL.rotation.z = -.6;
    const k = easeOut(seg(T, 50.5, 51.7)); h.set(wrapPts(c, k, T), .3);
    const u = ease(seg(T, 50.47, 52.4)); look(sh.camera, BX - 6 + lerp(-4, 3, u), RT + 9, 34, BX - 6, RT + 6.5, 0, 0, T); sh.focus(BX, RT, 0);
    return { popups: P(T, 50.5, 'WRAPS IT!', '#ffffff', .13, true, 1.2).concat(P(T, 51.7, 'GOT IT!', '#ff8a2a', .13, true)), punch: T > 51.6 ? 51.7 : 50.5 };
  } };
});
// 32 …and pulls it down. Safe! – the balloon lands on the roof, the girl hugs him
S(52.4, 53.67, () => {
  const { sh, scene } = roofs(); const c = nico('grin'); scene.add(c.g); const h = hairRope(scene, HC, .3); const b = balloon(scene); b.rope.visible = false; const cf = confettiSystem(scene, 50, V(BX - 6, RT + 12, 0)); const hs = hearts(scene, 12);
  return { ...sh, update(T) {
    const k = ease(seg(T, 52.4, 53.0)); b.g.position.set(lerp(BX, BX - 5, k), lerp(BY, RT, k), 0); b.fire.scale.setScalar(1); resetPose(b.gl); b.gl.setFace('grin'); if (T > 53) cheerPose(b.gl, T);
    c.g.position.set(BX - 10, RT, 0); c.g.rotation.y = HALF * .5; if (T < 53) { resetPose(c); c.armL.rotation.x = c.armR.rotation.x = -1.2 - Math.sin(T * 14) * .3; c.hips.rotation.x = -.2; } else cheerPose(c, T);
    const bp = b.g.position; const pts = [WP(c.top), V((c.g.position.x + bp.x) / 2, RT + 7, 0)]; for (let i = 0; i <= 30; i++) { const a = i * .45; pts.push(V(bp.x + Math.cos(a) * 1.9, bp.y + .4 + i * .03, Math.sin(a) * 1.9)); } h.set(pts, .3);
    cf(T - 53.0); hs(T, BX - 7.5, RT + 6, 0, seg(T, 53.0, 53.2));
    look(sh.camera, BX - 7.5, RT + 7, 21, BX - 7.5, RT + 4.5, 0, shake(T, 53.0, .2, .3), T); sh.focus(BX - 7, RT, 0);
    return { popups: P(T, 52.42, 'PULLS IT DOWN!', '#ffffff', .13, true, .55).concat(P(T, 53.0, 'SAFE!', '#3dd16b', .13, true)), punch: T > 52.9 ? 53.0 : 52.42 };
  } };
});
// 33 The crowd goes quiet. – everyone in the plaza stares at Nico's endless hair
S(53.67, 55.3, () => {
  const { sh, scene } = town({ seed: 11 }); const c = nico('happy'); scene.add(c.g); const gl = girl('grin'); scene.add(gl.g); const h = hairRope(scene, HC, .5); const ps = [0, 1, 2, 3, 4, 5].map(i => { const p = townie('tired', i + 3); p.g.position.set(-10 + i * 4, 0, -3 - (i % 2) * 2); p.g.lookAt(0, 0, 6); scene.add(p.g); return p; });
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 6); c.g.rotation.y = PI; idlePose(c, T, .2); c.setFace('shock'); gl.g.position.set(2.5, 0, 6.5); gl.g.rotation.y = PI; idlePose(gl, T, .2); h.set(trail(WP(c.back), V(.4, 0, 1).normalize(), 40, T, .6), .5); ps.forEach((p, i) => { resetPose(p); p.head.rotation.x = Math.sin(T * 2 + i) * .03; });
    const u = ease(seg(T, 53.67, 55.3)); look(sh.camera, lerp(-3, 3, u), lerp(15, 13, u), lerp(-16, -14, u), 0, 3.5, 5, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 54.4, 'SILENCE...', '#bbbbbb', .13, true), vignette: .45 };
  } };
});
// 34 Then Nico sees a sign behind the mayor… – the mayor smiles, slow push
S(55.3, 57.52, () => {
  const { sh, scene } = town({ seed: 11, gap: 16 }); wigShop(scene, 0, -16); const m = mayor('grin'); scene.add(m.g);
  return { ...sh, update(T) {
    m.g.position.set(0, 0, -6); idlePose(m, T, .2); m.armL.rotation.z = -.3; m.armR.rotation.z = .3;
    const u = ease(seg(T, 55.3, 57.52)); look(sh.camera, lerp(3, .5, u), lerp(5.4, 6.2, u), lerp(14, 6, u), 0, lerp(4.4, 6, u), -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 56.0, 'A SIGN?', '#ffffff', .13, true), vignette: .3 };
  } };
});
// 35 MAYOR'S WIG SHOP! – tilt up to the sign
S(57.52, 58.76, () => {
  const { sh, scene } = town({ seed: 11, gap: 16 }); wigShop(scene, 0, -16); const m = mayor('grin'); scene.add(m.g);
  return { ...sh, update(T) {
    m.g.position.set(0, 0, -6); idlePose(m, T, .2);
    const u = easeOut(seg(T, 57.52, 58.0)); look(sh.camera, 0, lerp(6, 10, u), lerp(10, 25, u), 0, lerp(6, 10.2, u), -11, shake(T, 57.55, .35, .5), T); sh.focus(0, 0, -8);
    return { popups: P(T, 57.9, 'WIG SHOP!', '#ffd23a', .13, true), punch: 57.55, flash: T < 57.62 ? .5 : 0 };
  } };
});
// 36 The compliments were a trick! – the mayor pulls out giant scissors
S(58.76, 60.09, () => {
  const { sh, scene } = town({ seed: 11, gap: 16 }); wigShop(scene, 0, -16); const m = mayor('angry'); scene.add(m.g); const sc = holdScissors(m, 2.2);
  return { ...sh, update(T) {
    m.g.position.set(0, 0, -6); idlePose(m, T, .2); const k = easeOut(seg(T, 58.8, 59.2)); m.armR.rotation.x = lerp(0, -2.6, k); sc.userData.snip(Math.abs(Math.sin(T * 10))); m.setFace(T > 59.3 ? 'grin' : 'angry');
    const u = ease(seg(T, 58.76, 60.09)); look(sh.camera, lerp(-3, -1.5, u), 4.2, lerp(9, 7.5, u), 0, 4.8, -6, shake(T, 59.47, .2, .3), T); sh.focus(0, 0, -6);
    return { popups: P(T, 58.8, 'COMPLIMENTS?', '#ff5fa2', .13, true, .65).concat(P(T, 59.47, 'A TRICK!', '#e8322c', .13, true)), punch: T > 59.4 ? 59.47 : 58.8, vignette: .3 };
  } };
});
// 37 The mayor wanted Nico's hair to make a million wigs! – inside: rows of orange wigs
S(60.09, 61.4, () => {
  const sh = makeShell({ sky: 0xffe8f0, fog: null, shadowSize: 22, sun: 1.6, hemi: 1.3 }); const { scene } = sh; const ft = checkerTex('#ffffff', '#ff8fab', 8); ft.repeat.set(4, 3); room(scene, 32, 26, 14, 0xffd6e8, new THREE.MeshStandardMaterial({ map: ft, roughness: .6 })); const pt = new THREE.PointLight(0xffffff, 260, 70); pt.position.set(0, 12, 6); scene.add(pt);
  for (let r = 0; r < 4; r++) { box(scene, 26, 1, 2, 0xffffff, 0, 2.5 + r * 2.7, -12 + r * .01, .1); for (let i = 0; i < 9; i++) wigHead(scene, -12 + i * 3, 4.5 + r * 2.7, -12, i % 2 ? HC : 0xff6a1a); }
  const m = mayor('grin'); scene.add(m.g); const h = hairRope(scene, HC, .6); const sc = holdScissors(m, 1.8);
  return { ...sh, update(T) {
    m.g.position.set(-3, 0, -2); m.g.rotation.y = .4; idlePose(m, T, .3); m.armR.rotation.x = -1.4; sc.userData.snip(Math.abs(Math.sin(T * 10))); const pts = [V(-14, 4, 2), V(-6, 1, 3), V(0, 1, 2), V(6, .6, 0), V(10, 3.5, -4), V(12, 4.6, -11)]; h.set(pts, .6);
    const u = ease(seg(T, 60.09, 61.4)); look(sh.camera, lerp(6, 2, u), 7, 12, -1, 5.4, -5, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 60.2, "NICO'S HAIR...", '#ff8a2a', .13, true) };
  } };
});
S(61.4, 62.53, () => {
  const { sh, scene } = town({ seed: 12 }); const r = rng(5); for (let i = 0; i < 60; i++) wigHead(scene, (r() - .5) * 30, 1.5 + Math.floor(i / 20) * 2, -4 - (i % 20) * 1.2 + r(), i % 2 ? HC : 0xff6a1a); const m = mayor('grin'); scene.add(m.g); const sp = sparkles(scene, 40, [0xffd23a, 0xffffff]);
  return { ...sh, update(T) {
    m.g.position.set(0, 0, 6); m.g.rotation.y = 0; cheerPose(m, T); sp(T, 0, 2, 6, 1);
    const u = ease(seg(T, 61.4, 62.53)); look(sh.camera, lerp(0, 4, u), lerp(8, 18, u), lerp(16, 24, u), 0, 3, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 61.6, 'A MILLION WIGS!', '#ffd23a', .13, true), punch: 61.6 };
  } };
});
// 38 Would you want hair that grows with compliments? – Nico hugs his hair, the mayor creeps behind
S(62.53, 64.4, () => {
  const { sh, scene } = town({ seed: 11, gap: 16 }); wigShop(scene, 0, -16); const c = nico('shock'); scene.add(c.g); const m = mayor('grin'); scene.add(m.g); const sc = holdScissors(m, 1.8); const h = hairRope(scene, HC, .5);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 3); c.g.rotation.y = .3; idlePose(c, T, .3); c.armL.rotation.x = c.armR.rotation.x = -1.2; c.armL.rotation.z = .5; c.armR.rotation.z = -.5;
    const hd = WP(c.back); h.set([hd, V(hd.x - .4, 3.4, hd.z + 1.6), V(0, 3.2, 4.4), V(1.2, 2.4, 4.4), V(2.5, .5, 4), V(8, .5, 2), V(20, .5, 4)], .5);
    m.g.position.set(-5 + (T - 62.53) * 1.2, 0, -1); m.g.rotation.y = .9; runPose(m, T * 5, .25); m.armR.rotation.x = -1.5; sc.userData.snip(Math.abs(Math.sin(T * 10)));
    const u = ease(seg(T, 62.53, 64.4)); look(sh.camera, lerp(3, 2, u), 5.4, lerp(13, 11, u), -1, 4.2, 2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 62.6, 'WOULD YOU?', '#ffffff', .13, true) };
  } };
});
// 39 Follow for part two! + end card – Nico swings away from the mayor
S(64.4, TOTAL, () => {
  const { sh, scene } = roofs(); const c = nico('grin'); scene.add(c.g); const h = hairRope(scene, HC, .45); const cf = confettiSystem(scene, 50, V(0, AT, 0));
  return { ...sh, update(T) {
    const t = T - 64.4; const x = 140 + t * 10; const s = swingAt(x); hangPose(c, T); placeHang(c, s.hand); c.g.rotation.y = -.2; h.set(swingRope(c, s, x)); cf((t % 2.5));
    const p = c.g.position; look(sh.camera, p.x + 2, p.y + 4, 17, p.x, p.y + 4.5, 0, 0, T); sh.focus(p.x, RT, 0);
    const end = T > 65.3;
    return { popups: end ? [] : P(T, 64.42, 'FOLLOW!', '#ff2d55', .13, true), punch: T < 65 ? 64.42 : undefined, endcard: end ? T - 65.3 : undefined };
  } };
});
