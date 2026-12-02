// RC14 – In a town where you shrink every time you get angry (English, timed to rc14/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, checkerTex, picture } from '../kit.js';

export const TOTAL = 67.8;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });
const P = (T, t0, text, color, y = .14, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const HUGO = { skin: SKINS.pale, shirt: 0x8a5a3a, vest: 0x4a5560, pants: 0x5a5a66, hair: 'bald', mustache: true, shoes: 0x3a2a20, face: 'angry' };
const GRANDPA = { skin: SKINS.pale, shirt: 0xffffff, vest: 0x8e2b2b, pants: 0x2b2b2b, hair: 'tophat', mustache: true, face: 'happy' };
const HCOLS = [0x9fd8c8, 0xffd27a, 0xf6a5c0, 0xb8d0ff, 0xc8e88a, 0xffb38a];
const ROOFS = [0xc0392b, 0x2f5f8a, 0x6d4c41, 0x3d7a4a];

// ---------- helpers ----------
const shrinkK = (T, t0, from, to, d = .5) => { const u = seg(T, t0, t0 + d); return lerp(from, to, easeOut(u)) * (1 + (u > 0 && u < 1 ? Math.sin(u * 30) * .06 : 0)); };
function house(parent, x, z, w, h, col, roof, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, w, h, w * .9, col, 0, h / 2, 0, .1);
  const r = new THREE.Mesh(new THREE.ConeGeometry(w * .78, h * .55, 4), M(roof, { flatShading: true })); r.rotation.y = Math.PI / 4; r.position.y = h + h * .27; r.castShadow = true; g.add(r);
  box(g, 1.6, 2.8, .2, 0x7a4a2a, 0, 1.4, w * .45, .05);
  [-1, 1].forEach(s => box(g, 1.5, 1.5, .2, 0xbfe6ff, s * w * .28, h * .62, w * .45, .05));
  return g;
}
function suburb(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xaee2ff, fog: [140, 460], shadowSize: o.shadow ?? 40 }); const { scene } = sh;
  ground(scene, 0x8fd06a, 1200); patch(scene, 0, 13, 1200, 10, 0x6b7280, .02); patch(scene, 0, 6.5, 1200, 3, 0xe8e2d4, .025);
  for (let x = -300; x < 300; x += 8) patch(scene, x, 13, 3.5, .35, 0xffffff, .03);
  for (let i = 0; i < 12; i++) house(scene, -66 + i * 12, -4, 8, 6 + (i * 3) % 4, HCOLS[i % 6], ROOFS[i % 4]);
  for (let i = 0; i < 10; i++) tree(scene, -60 + i * 13 + 6, 2, 0x5fbf4a, .8);
  return { sh, scene };
}
// giant world group (normal props, scaled up so a normal-size character looks tiny)
function giant(scene, K = 6) { const g = new THREE.Group(); g.scale.setScalar(K); scene.add(g); return g; }
function tuxCat(parent) {
  const g = new THREE.Group(); parent.add(g); const c = 0x5d6470, w = 0xf4f4f4;
  box(g, 3.0, 1.4, 1.4, c, 0, 2.0, 0, .45); box(g, .9, 1.0, 1.42, w, 1.1, 1.9, 0, .3);
  const head = new THREE.Group(); head.position.set(1.8, 2.9, 0); g.add(head); box(head, 1.35, 1.2, 1.35, c, 0, 0, 0, .35); box(head, .3, .5, 1.0, w, .55, -.25, 0, .15);
  [.38, -.38].forEach(z => { const e = new THREE.Mesh(new THREE.ConeGeometry(.28, .55, 4), M(c)); e.position.set(-.1, .8, z); head.add(e); });
  const eyes = []; [-.3, .3].forEach(z => { box(head, .1, .34, .26, 0xffd23a, .69, .15, z, .04); eyes.push(box(head, .1, .3, .07, 0x111111, .73, .15, z, .02)); });
  box(head, .12, .14, .2, 0xff7fae, .7, -.12, 0, .04);
  [-1, 1].forEach(s => [0, 1].forEach(k => box(head, .05, .03, .7, 0xffffff, .72, -.15 - k * .1, s * .55, .01)));
  const legs = [[1, .45], [1, -.45], [-1, .45], [-1, -.45]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 1.4, z); g.add(l); box(l, .45, 1.4, .45, x > 0 ? w : c, 0, -.7, 0, .1); return l; });
  const tail = box(g, .3, 2, .3, c, -1.6, 3, 0, .1); tail.rotation.z = .5;
  g.userData = { legs, head, tail, eyes, run(T) { legs.forEach((l, i) => l.rotation.z = Math.sin(T * 18 + (i % 2) * Math.PI + (i > 1 ? 1 : 0)) * .7); tail.rotation.z = .5 + Math.sin(T * 10) * .3; }, still() { legs.forEach(l => l.rotation.z = 0); } };
  return g;
}
function flower(parent, x, z, col, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 2.4, 6), M(0x3f9a3a)); st.position.y = 1.2; g.add(st);
  box(g, .6, .1, .3, 0x4fbf4a, .25, .9, 0, .04).rotation.z = .4;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const p = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), M(col)); p.scale.set(1, .5, 1); p.position.set(Math.cos(a) * .32, 2.45, Math.sin(a) * .32); g.add(p); }
  const ctr = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), M(0xffd23a)); ctr.position.y = 2.5; g.add(ctr);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return g;
}
function pillarBox(parent) {
  const g = new THREE.Group(); parent.add(g);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.75, .8, 3.2, 20), M(0xd8262c)); b.position.y = 1.6; b.castShadow = true; g.add(b);
  const top = new THREE.Mesh(new THREE.SphereGeometry(.82, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xc01f25)); top.position.y = 3.2; g.add(top);
  box(g, .9, .14, .2, 0x222222, 0, 2.6, .75, .03);
  const s = sign('MAIL', .9, .3, '#ffd23a', '#c01f25'); s.position.set(0, 2.15, .8); g.add(s);
  box(g, 1.8, .2, 1.8, 0x777777, 0, .1, 0, .05);
  return g;
}
function skate(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.1, .15, 3.0, 0x8e44ad, 0, .45, 0, .06);
  [[-.4, 1.0], [.4, 1.0], [-.4, -1.0], [.4, -1.0]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .18, 10), M(0x7fffd0)); w.rotation.z = Math.PI / 2; w.position.set(x, .18, z); g.add(w); });
  return g;
}
function laughPose(c, T) { resetPose(c); const s = Math.sin(T * 16); c.hips.position.y = 2 + Math.abs(s) * .25; c.hips.rotation.x = -.15 + s * .06; c.armL.rotation.z = -.6 - s * .2; c.armR.rotation.z = .6 + s * .2; c.head.rotation.x = -.25; }
function puffs(scene, n = 8) {
  const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .85, flatShading: true })); m.visible = false; scene.add(m); ps.push(m); }
  return (t, x, y, z, s = 1) => ps.forEach((m, i) => { m.visible = t > 0 && t < .7; if (!m.visible) return; const a = i / n * Math.PI * 2; m.position.set(x + Math.cos(a) * t * 4 * s, y + Math.sin(a) * t * 3 * s, z + Math.sin(a * 2) * s); m.scale.setScalar(s * (.6 + t)); m.material.opacity = .85 * (1 - t / .7); });
}
function steam(parent, x, y, z) { // angry steam puffs from head
  const ps = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.3, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .8 })); parent.add(m); ps.push(m); }
  return (T, on) => ps.forEach((m, i) => { m.visible = on; const u = (T * 1.5 + i / 4) % 1; m.position.set(x + (i % 2 ? .6 : -.6) + (i % 2 ? u : -u) * .6, y + u * 2, z); m.scale.setScalar(.6 + u); m.material.opacity = .8 * (1 - u); });
}
function texPlane(parent, w, h, draw, x, y, z, ry = 0, emissive = false) {
  const t = canvasTex(256, Math.round(256 * h / w), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), emissive ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}

// ---------- 1. Hook: traffic, nobody honks (0 - 4.9) ----------
S(0, 4.9, () => {
  const { sh, scene } = suburb(); const camera = sh.camera;
  const cars = [[-14, 0xe8503f], [-3, 0x2f7bd8], [8, 0xf2c230], [19, 0x3fae6a]].map(([x, c]) => { const v = vehicle(scene, c, 8); v.position.set(x, 0, 13); return v; });
  const ppl = [[-6, 'happy'], [-1.5, 'calm'], [6, 'happy']].map(([x, f], i) => { const c = randomChar(f); c.g.position.set(x, 0, 7 - i * .3); c.g.rotation.y = .2; scene.add(c.g); return c; });
  const ang = makeChar({ skin: SKINS.tan, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'side', hairColor: 0x2a1d14, face: 'calm' }); ang.g.position.set(2, 0, 8.2); ang.g.rotation.y = -.15; scene.add(ang.g);
  const pf = puffs(scene); const st = steam(ang.head, 0, 1.8, 0);
  return {
    ...sh, update(T) {
      ppl.forEach((c, i) => { idlePose(c, T + i); c.armR.rotation.z = 2.4 + Math.sin(T * 6 + i) * .3; });
      idlePose(ang, T); const mad = T > 2.1; ang.setFace(mad ? 'angry' : 'calm'); if (mad && T < 2.9) { ang.armL.rotation.x = -2.6; ang.armR.rotation.x = -2.6 + Math.sin(T * 20) * .3; }
      st(T, T > 2.1 && T < 2.7);
      ang.g.scale.setScalar(shrinkK(T, 2.6, 1, .4)); pf(T - 2.6, 2, 2.5, 8.2);
      if (T > 3.2) ang.setFace('shock');
      const k = ease(seg(T, 0, 4.9)); look(camera, lerp(-6, 4, k), lerp(5, 4, k), lerp(28, 20, k), lerp(-2, 2, k), 3.4, 8);
      sh.focus(0, 0, 8);
      return { popups: [...P(T, .3, 'ANGRY = SHRINK', '#ff5f5f', .13, true, 2.6), ...P(T, 3.0, 'NOBODY HONKS', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 2. Stub your toe (4.9 - 7.42) ----------
S(4.9, 7.42, () => {
  const { sh, scene } = suburb({ shadow: 20 }); const camera = sh.camera;
  const guy = makeChar({ skin: SKINS.brown, shirt: 0xff7f50, pants: 0x2b2b2b, hair: 'curly', hairColor: 0x111111, face: 'happy' }); scene.add(guy.g);
  const hyd = new THREE.Group(); hyd.position.set(1.4, 0, 7); scene.add(hyd);
  const hb = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, 1.6, 12), M(0xffd23a)); hb.position.y = .8; hb.castShadow = true; hyd.add(hb); box(hyd, 1.4, .3, .3, 0xffd23a, 0, 1.1, 0, .08);
  const pf = puffs(scene);
  return {
    ...sh, update(T) {
      const hit = 5.3; let x = T < hit ? lerp(-5, .2, seg(T, 4.9, hit)) : .2;
      guy.g.position.set(x, 0, 7); guy.g.rotation.y = Math.PI / 2;
      if (T < hit) { runPose(guy, T * 10, .6); guy.setFace('happy'); }
      else { resetPose(guy); const h = Math.abs(Math.sin(T * 9)); guy.hips.position.y = 2 + h * .6; guy.legR.rotation.x = -1.4; guy.armL.rotation.z = -1.2; guy.armR.rotation.z = 1.2; guy.setFace('angry'); guy.g.rotation.y = Math.PI / 2 - .9; }
      guy.g.scale.setScalar(shrinkK(T, 6.15, 1, .78));
      pf(T - 6.15, x, 3, 7, .8);
      const k = ease(seg(T, 4.9, 7.42)); look(camera, lerp(-2, 1.5, k), lerp(4.5, 3.8, k), lerp(19, 16, k), 0, 3.2, 7);
      sh.focus(0, 0, 7);
      return { popups: [...P(T, 5.3, 'OUCH!', '#ffd23a', .13, true, 1.0), ...P(T, 6.3, '-10 CM', '#ff5f5f', .13, true)] };
    }
  };
});

// ---------- 3. Lose a video game -> live in your shoe (7.42 - 10.38) ----------
S(7.42, 10.38, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.4, hemi: 1.3, shadowSize: 12 }); const { scene, camera } = sh;
  const ft = checkerTex('#d9b98a', '#caa776', 8); ft.repeat.set(3, 3); room(scene, 26, 22, 11, 0xb8d0ff, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 9, 1.4, 3, 0xe8503f, 0, 1.2, -4, .3); box(scene, 9, 2.6, .9, 0xe8503f, 0, 2.6, -5.3, .3); // couch
  box(scene, 8, 4.6, .4, 0x111111, 0, 6.5, -10.8, .1);
  const scr = texPlane(scene, 7.5, 4.1, (g, w, h) => { g.fillStyle = '#200030'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff3b3b'; g.font = `700 44px ${FONT}`; g.textAlign = 'center'; g.fillText('GAME OVER', w / 2, h / 2 + 15); }, 0, 6.5, -10.55, 0, true);
  const kid = makeChar({ skin: SKINS.light, shirt: 0x3dd16b, pants: 0x3b5bdb, hair: 'spiky', hairColor: 0xf2c26b, face: 'determined' }); kid.g.position.set(0, .3, -4); scene.add(kid.g);
  const pad = box(kid.hips, 1.4, .4, .7, 0x222222, 0, 1.0, 1.6, .15);
  const shoe = new THREE.Group(); shoe.position.set(5, 0, 2); shoe.rotation.y = -.5; scene.add(shoe);
  box(shoe, 2.6, 1.6, 5.2, 0xf4f4f4, 0, .8, 0, .5); box(shoe, 2.7, .4, 5.3, 0xff3b30, 0, .2, 0, .15); box(shoe, 2.0, .2, 2.4, 0x222222, 0, 1.62, -.9, .1);
  const pf = puffs(scene);
  return {
    ...sh, update(T) {
      const lost = T > 8.0; resetPose(kid); kid.legL.rotation.x = -1.45; kid.legR.rotation.x = -1.45; kid.armL.rotation.x = -1.2; kid.armR.rotation.x = -1.2;
      pad.visible = T < 8.5; kid.setFace(lost ? 'angry' : 'determined');
      if (lost && T < 8.5) { kid.armL.rotation.x = -2.8; kid.armR.rotation.x = -2.8; }
      scr.visible = lost;
      const inShoe = T > 8.6;
      if (!inShoe) { kid.g.scale.setScalar(shrinkK(T, 8.35, 1, .5, .25)); kid.g.position.set(0, .3, -4); }
      else { kid.g.scale.setScalar(.22); kid.g.position.set(5.0, 1.0, 2.6); kid.g.rotation.y = -.5; idlePose(kid, T); kid.armR.rotation.z = 2.5 + Math.sin(T * 10) * .3; kid.setFace('tired'); }
      pf(T - 8.35, 0, 3, -3);
      if (!inShoe) { const k = ease(seg(T, 7.42, 8.6)); look(camera, lerp(-3, 0, k), 5.5, lerp(9, 7, k), 0, 4.5, -6); }
      else { const k = ease(seg(T, 8.6, 10.38)); look(camera, lerp(7.5, 6.8, k), lerp(2.6, 2.2, k), lerp(6.5, 5.2, k), 5, 1.3, 2.3); }
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 7.6, 'LOSE A GAME?', '#ffffff', .13, true, .95), ...P(T, 8.65, 'HOME SWEET SHOE', '#7fd0ff', .13, true)] };
    }
  };
});

// ---------- 4. Parking spot fight (10.38 - 12.9) ----------
S(10.38, 12.9, () => {
  const { sh, scene } = suburb({ shadow: 25 }); const camera = sh.camera;
  patch(scene, 0, 10.5, 6, 5, 0xffffff, .03); patch(scene, 0, 10.5, 5.4, 4.4, 0x6b7280, .035);
  const ps = sign('P', 1.4, 1.4, '#2f5fc8', '#ffffff'); ps.position.set(0, 5, 7.6); scene.add(ps); box(scene, .2, 4.4, .2, 0x888888, 0, 2.2, 7.6, .03);
  const c1 = vehicle(scene, 0xe8503f, 8); c1.position.set(-8.5, 0, 12); const c2 = vehicle(scene, 0x9b6bd6, 8); c2.position.set(8.5, 0, 12); c2.rotation.y = Math.PI;
  const a = makeChar({ skin: SKINS.light, shirt: 0xf2c230, pants: 0x23314d, hair: 'long', hairColor: 0xc0392b, face: 'angry' }); a.g.position.set(-1.8, 0, 9); a.g.rotation.y = 1.2; scene.add(a.g);
  const b = makeChar({ skin: SKINS.dark, shirt: 0x16a085, pants: 0x2b2b2b, hair: 'cap', capColor: 0xe8503f, face: 'angry' }); b.g.position.set(1.8, 0, 9); b.g.rotation.y = -1.2; scene.add(b.g);
  return {
    ...sh, update(T) {
      [a, b].forEach((c, i) => { idlePose(c, T); const s = Math.sin(T * 14 + i * 2); c.armL.rotation.x = -1.8 + s * .6; c.armR.rotation.x = -1.2 - s * .6; c.hips.position.y = 2 + Math.abs(s) * .15; c.setFace('angry'); });
      const s1 = lerp(1, .45, easeOut(seg(T, 10.9, 12.6))) * (1 + Math.sin(T * 25) * .03);
      a.g.scale.setScalar(s1); b.g.scale.setScalar(s1); a.g.position.x = -1.8 * s1 - .2; b.g.position.x = 1.8 * s1 + .2;
      const k = ease(seg(T, 10.38, 12.9)); look(camera, lerp(0, .5, k), lerp(5, 3.4, k), lerp(22, 15, k), 0, lerp(3.6, 2.2, k), 9);
      sh.focus(0, 0, 9);
      return { popups: [...P(T, 10.6, 'MY SPOT!', '#ffd23a', .13, true, .9), ...P(T, 11.6, 'NO, MY SPOT!', '#ff5f5f', .13, true)] };
    }
  };
});

// ---------- 5. Both fit in a cup of coffee (12.9 - 14.8) ----------
S(12.9, 14.8, () => {
  const sh = makeShell({ sky: 0xffe6c8, fog: null, sun: 2.0, hemi: 1.3, shadowSize: 4 }); const { scene, camera } = sh;
  const tt = checkerTex('#ffffff', '#ff8fa8', 8); tt.repeat.set(2, 2);
  const tab = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: tt })); tab.rotation.x = -Math.PI / 2; tab.receiveShadow = true; scene.add(tab);
  const cup = new THREE.Group(); scene.add(cup);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.9, .7, 1.4, 28, 1, true), M(0xffffff, { side: THREE.DoubleSide })); body.position.y = .7; body.castShadow = true; cup.add(body);
  const cof = new THREE.Mesh(new THREE.CircleGeometry(.86, 28), M(0x7a4a26)); cof.rotation.x = -Math.PI / 2; cof.position.y = 1.15; cup.add(cof);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.38, .09, 8, 16), M(0xffffff)); handle.position.set(1.0, .75, 0); cup.add(handle);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.3, .08, 28), M(0xffffff)); plate.position.y = .04; cup.add(plate);
  const a = makeChar({ skin: SKINS.light, shirt: 0xf2c230, pants: 0x23314d, hair: 'long', hairColor: 0xc0392b, face: 'shock' }); a.g.scale.setScalar(.11); a.g.position.set(-.3, .95, .1); a.g.rotation.y = .5; scene.add(a.g);
  const b = makeChar({ skin: SKINS.dark, shirt: 0x16a085, pants: 0x2b2b2b, hair: 'cap', capColor: 0xe8503f, face: 'shock' }); b.g.scale.setScalar(.11); b.g.position.set(.3, .95, .1); b.g.rotation.y = -.5; scene.add(b.g);
  const st = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.15, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); scene.add(m); st.push(m); }
  return {
    ...sh, update(T) {
      [a, b].forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -.9 + Math.sin(T * 8 + i) * .3; c.armR.rotation.z = .9; c.setFace(T > 13.9 ? 'tired' : 'shock'); });
      st.forEach((m, i) => { const u = (T * .6 + i / 5) % 1; m.position.set(Math.sin(i * 2 + u * 4) * .3, 1.3 + u * 1.4, -.2); m.scale.setScalar(.6 + u * 1.5); m.material.opacity = .5 * (1 - u); });
      const k = ease(seg(T, 12.9, 14.8)); look(camera, lerp(.2, -.1, k), lerp(2.4, 1.8, k), lerp(4.2, 2.9, k), 0, 1.1, 0);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 13.3, 'A CUP OF COFFEE', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 6. Hugo, grumpiest man (14.8 - 17.93) ----------
S(14.8, 17.93, () => {
  const { sh, scene } = suburb({ shadow: 25 }); const camera = sh.camera;
  house(scene, 0, -1, 10, 7, 0x8a8a8a, 0x3a3a3a);
  const fence = new THREE.Group(); scene.add(fence); for (let i = 0; i < 12; i++) box(fence, .3, 2, .3, 0x5a4a3a, -8 + i * 1.45, 1, 4, .05); box(fence, 17, .3, .2, 0x5a4a3a, 0, 1.5, 4, .05);
  const ns = sign('KEEP\nOUT!', 2.4, 1.8, '#ffffff', '#c01f25', { border: '#c01f25' }); ns.position.set(4, 2.3, 4.2); scene.add(ns);
  const h = makeChar(HUGO); h.g.position.set(0, 0, 6.5); scene.add(h.g);
  const kids = [randomChar('happy'), randomChar('happy')]; kids.forEach((c, i) => { c.g.position.set(-7 + i * 2.5, 0, 9.5); c.g.rotation.y = .9; scene.add(c.g); });
  const st = steam(h.head, 0, 1.6, 0);
  return {
    ...sh, update(T) {
      idlePose(h, T); h.armL.rotation.x = -1.1; h.armR.rotation.x = -1.1; h.armL.rotation.z = .5; h.armR.rotation.z = -.5; h.setFace('angry');
      h.head.rotation.y = T > 16.3 ? -.5 : 0; st(T, T > 16.3);
      kids.forEach((c, i) => { idlePose(c, T + i); c.armR.rotation.z = 2.5 + Math.sin(T * 9 + i) * .4; c.setFace(T > 16.6 ? 'shock' : 'happy'); });
      const k = ease(seg(T, 14.8, 17.93)); look(camera, lerp(5, 1.5, k), lerp(4, 4.8, k), lerp(20, 13, k), 0, 3.8, 6.5);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, 15.4, 'HUGO', '#ffb38a', .13, true, 1.0), ...P(T, 16.4, 'GRUMPIEST MAN', '#ff5f5f', .13, true)] };
    }
  };
});

// ---------- 7. Hates everything: wifi, soup, mondays (17.93 - 22.8) ----------
S(17.93, 22.8, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.4, hemi: 1.3, shadowSize: 14 }); const { scene, camera } = sh;
  const ft = checkerTex('#9c7a5a', '#8a6a4a', 8); ft.repeat.set(3, 3); room(scene, 30, 22, 12, 0xd8d0b8, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 16, .4, 4, 0x8a5a3a, 0, 3.4, -2, .1); [-7, 7].forEach(x => box(scene, .5, 3.2, 3.6, 0x6a4a2a, x, 1.6, -2, .05));
  // laptop
  const lap = new THREE.Group(); lap.position.set(-5, 3.6, -2); scene.add(lap); box(lap, 3, .15, 2, 0x9aa0a8, 0, .08, 0, .05);
  const lid = box(lap, 3, 2, .12, 0x9aa0a8, 0, 1.1, -1, .05);
  const ld = canvasTex(256, 170, () => { }); const ldc = ld.image.getContext('2d');
  const lscr = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.7), new THREE.MeshBasicMaterial({ map: ld })); lscr.position.set(0, 1.1, -.93); lap.add(lscr);
  // soup
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.9, .55, .7, 18), M(0xffffff)); bowl.position.set(0, 3.95, -1.6); bowl.castShadow = true; scene.add(bowl);
  const soup = new THREE.Mesh(new THREE.CylinderGeometry(.82, .82, .05, 18), M(0x9fd0ff)); soup.position.set(0, 4.27, -1.6); scene.add(soup);
  const ice = [box(scene, .35, .3, .35, M(0xe8f8ff, { transparent: true, opacity: .8 }), -.25, 4.35, -1.5, .05), box(scene, .3, .3, .3, M(0xe8f8ff, { transparent: true, opacity: .8 }), .25, 4.35, -1.75, .05)];
  // calendar
  const cal = texPlane(scene, 3, 3.4, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8403a'; g.fillRect(0, 0, w, 80); g.fillStyle = '#fff'; g.font = `700 50px ${FONT}`; g.textAlign = 'center'; g.fillText('MONDAY', w / 2, 58); g.fillStyle = '#222'; g.font = `700 120px ${FONT}`; g.fillText('1', w / 2, 220); }, 5, 7, -10.85);
  const h = makeChar(HUGO); h.g.position.set(-2.6, 0, .6); h.g.rotation.y = -.3; scene.add(h.g);
  const st = steam(h.head, 0, 1.6, 0);
  const pts = [[-5, 1.4, 19.76], [0, 1.4, 20.9], [5, 1.4, 21.8]];
  return {
    ...sh, update(T) {
      ldc.fillStyle = '#e8f0ff'; ldc.fillRect(0, 0, 256, 170); ldc.fillStyle = '#333'; ldc.font = `700 26px ${FONT}`; ldc.textAlign = 'center'; ldc.fillText('LOADING...', 128, 60); ldc.fillStyle = '#ccc'; ldc.fillRect(30, 90, 196, 26); ldc.fillStyle = '#3dd16b'; ldc.fillRect(30, 90, 10 + (T * 3 % 1) * 4, 26); ld.needsUpdate = true;
      let x = -5; if (T > 20.6) x = lerp(-5, 0, easeOut(seg(T, 20.6, 20.95))); if (T > 21.5) x = lerp(0, 4, easeOut(seg(T, 21.5, 21.85)));
      h.g.position.x = x + 2.4; h.g.position.z = .6; h.g.rotation.y = -.3;
      idlePose(h, T); h.setFace('angry'); const n = (T > 19.8) + (T > 20.95) + (T > 21.85);
      const stomp = Math.abs(Math.sin(T * 12)); h.armL.rotation.x = -1.3 - stomp * .5; h.armR.rotation.x = -1.3 + stomp * .3; h.hips.position.y = 2 + stomp * .1;
      h.g.scale.setScalar(1 - n * .06); st(T, true);
      const k = ease(seg(T, 17.93, 19.6)); const tx = T < 19.6 ? 0 : lerp(-5, 5, ease(seg(T, 19.6, 22.3)));
      if (T < 19.6) look(camera, lerp(-8, -4, k), lerp(8, 7, k), lerp(18, 14, k), -2, 4.5, -3);
      else look(camera, tx + 1.2, 6.4, 11.5, tx + 1.2, 4.4, -1);
      sh.focus(0, 0, -2);
      return { popups: [...P(T, 18.1, 'HATES EVERYTHING', '#ff5f5f', .13, true, 1.6), ...P(T, 19.8, 'SLOW WIFI', '#ffffff', .13, true, 1.1), ...P(T, 20.95, 'COLD SOUP', '#9fd0ff', .13, true, .85), ...P(T, 21.85, 'MONDAYS', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 8. Every morning a little smaller (22.8 - 26.2) ----------
S(22.8, 26.2, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 12 }); const { scene, camera } = sh;
  const ft = checkerTex('#c8a070', '#b08858', 8); ft.repeat.set(3, 3); room(scene, 26, 22, 12, 0xfff2d6, new THREE.MeshStandardMaterial({ map: ft }));
  // door frame with height marks
  box(scene, .6, 9, .6, 0xffffff, -3, 4.5, -10.6, .05); box(scene, .6, 9, .6, 0xffffff, 3, 4.5, -10.6, .05); box(scene, 6.6, .6, .6, 0xffffff, 0, 9, -10.6, .05);
  box(scene, 5.4, 8.7, .2, 0x8a5a3a, 0, 4.35, -10.9, .05);
  const days = ['MON', 'TUE', 'WED', 'THU']; const marks = days.map((d, i) => { const g = new THREE.Group(); scene.add(g); box(g, 1.1, .1, .1, 0x222222, 0, 0, 0, .02); const s = sign(d, 1.0, .45, '#ffffff', '#222222', { border: '#ffffff' }); s.position.set(1.1, 0, 0); g.add(s); return g; });
  const win = texPlane(scene, 5, 4, (g, w, h) => { g.fillStyle = '#ffd88a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb030'; g.beginPath(); g.arc(w / 2, h * .7, 50, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); }, -8, 6, -10.85);
  const h = makeChar(HUGO); h.g.position.set(0, 0, -9.6); scene.add(h.g);
  return {
    ...sh, update(T) {
      const n = Math.min(4, Math.floor(seg(T, 23.0, 26.0) * 4.6)); const s = 1 - n * .14;
      h.g.scale.setScalar(s * (1 + Math.sin(T * 30) * .015)); idlePose(h, T); h.setFace(n > 2 ? 'shock' : 'angry'); h.head.rotation.y = 0;
      marks.forEach((m, i) => { m.visible = i < n; m.position.set(-1.2, 5.6 * (1 - (i + 1) * .14) + .1, -10.2); });
      const k = ease(seg(T, 22.8, 26.2)); look(camera, lerp(-2, 1, k), lerp(5, 4, k), lerp(4, 1, k), 0, lerp(4, 2.8, k), -10);
      sh.focus(0, 0, -9);
      return { flash: (T * 4.6 % 1) < .12 && T > 23 && T < 26 ? .18 : 0, flashColor: '255,230,160', popups: [...P(T, 23.0, 'EVERY MORNING', '#ffd23a', .13, true, 2.1), ...P(T, 25.2, 'SMALLER!', '#ff5f5f', .13, true)] };
    }
  };
});

// ---------- 9. By Friday: hamster size (26.2 - 29.3) ----------
S(26.2, 29.3, () => {
  const sh = makeShell({ sky: 0xfff2d6, fog: [120, 400], sun: 2.2, hemi: 1.3, shadowSize: 30 }); const { scene, camera } = sh;
  const ft = checkerTex('#ffffff', '#2fa3a8', 8); ft.repeat.set(20, 20); const fl = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: ft })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const G = giant(scene, 6);
  // chair + table legs and a slipper
  [[-1.2, -1], [1.2, -1], [-1.2, 1], [1.2, 1]].forEach(([x, z]) => box(G, .25, 2.4, .25, 0x8a5a3a, x - 3, 1.2, z - 2, .04));
  box(G, 3, .25, 3, 0x8a5a3a, -3, 2.5, -2, .05);
  box(G, .9, .4, 2.2, 0x5a8adf, 2.2, .2, .2, .2); box(G, .92, .15, 1.0, 0xffffff, 2.2, .44, -.4, .05);
  const wheel = new THREE.Group(); wheel.position.set(1.4, 0, -2.4); G.add(wheel); const wr = new THREE.Mesh(new THREE.TorusGeometry(.9, .06, 8, 24), M(0x7fd0ff)); wr.position.y = 1; wheel.add(wr); box(wheel, .1, 1, .1, 0x888888, 0, .5, 0, .02);
  const h = makeChar(HUGO); h.g.position.set(0, 0, 6); scene.add(h.g);
  return {
    ...sh, update(T) {
      idlePose(h, T); h.setFace(T > 28.2 ? 'shock' : 'angry'); h.head.rotation.y = Math.sin(T * 1.5) * .5; h.armL.rotation.z = -.5; h.armR.rotation.z = .5;
      wr.rotation.z = T * 2;
      const k = ease(seg(T, 26.2, 29.3)); look(camera, lerp(0, 4, k), lerp(4, 10, k), lerp(14, 26, k), 0, lerp(3, 4, k), 2);
      sh.focus(0, 0, 2);
      return { popups: [...P(T, 26.5, 'FRIDAY', '#ffffff', .13, true, 2.0), ...P(T, 28.6, 'HAMSTER SIZE!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 10. A cat saw him (29.3 - 31.55) ----------
S(29.3, 31.55, () => {
  const sh = makeShell({ sky: 0xfff2d6, fog: [120, 400], sun: 2.2, hemi: 1.3, shadowSize: 40 }); const { scene, camera } = sh;
  const ft = checkerTex('#ffffff', '#2fa3a8', 8); ft.repeat.set(20, 20); const fl = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: ft })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const G = giant(scene, 6); const cat = tuxCat(G); cat.position.set(-1.2, 0, -1.2); cat.rotation.y = -.6;
  const h = makeChar(HUGO); h.g.position.set(0, 0, 6); h.g.rotation.y = Math.PI * .85; scene.add(h.g);
  return {
    ...sh, update(T) {
      cat.userData.still(); const lean = easeOut(seg(T, 29.6, 30.5)); cat.userData.head.rotation.z = -.35 * lean; cat.position.y = 0;
      cat.userData.eyes.forEach(e => e.scale.set(1, lerp(1, .35, lean), 1));
      resetPose(h); h.setFace('shock'); h.armL.rotation.z = -2.6; h.armR.rotation.z = 2.6; h.hips.position.y = 2 + Math.abs(Math.sin(T * 20)) * .1;
      const k = ease(seg(T, 29.3, 31.55)); look(camera, lerp(4, 7, k), lerp(3, 4, k), lerp(26, 30, k), lerp(0, 1, k), lerp(5, 11, k), lerp(4, 0, k), T > 30.3 ? .06 : 0, T);
      sh.focus(0, 0, 2);
      return { vignette: .35, popups: [...P(T, 30.3, 'A CAT!', '#ff5f5f', .13, true)] };
    }
  };
});

// ---------- 11. Run! Under the bench (31.55 - 33.6) ----------
function parkGiant(o = {}) {
  const sh = makeShell({ sky: 0xaee2ff, fog: [200, 600], sun: 2.4, hemi: 1.3, shadowSize: 50 }); const { scene } = sh;
  ground(scene, 0x7fc85a, 1600);
  const G = giant(scene, 6);
  return { sh, scene, G };
}
S(31.55, 33.6, () => {
  const { sh, scene, G } = parkGiant(); const camera = sh.camera;
  bench(G, 0, 0, 0, 0x2f7bd8); tree(G, -6, -4, 0x5fbf4a, 1); tree(G, 7, -5, 0x5fbf4a, 1.1);
  const cat = tuxCat(G); cat.rotation.y = 0;
  const h = makeChar(HUGO); scene.add(h.g);
  return {
    ...sh, update(T) {
      const x = lerp(-28, 24, seg(T, 31.55, 33.6)); h.g.position.set(x, 0, 2); h.g.rotation.y = Math.PI / 2; runPose(h, T * 18); h.setFace('shock');
      cat.position.set((x - 14) / 6 - 1.8, 0, .9); cat.userData.run(T);
      look(camera, x - 4, 4, 26, x, 6, 0);
      sh.focus(x, 0, 0);
      return { speed: .7, popups: [...P(T, 31.7, 'RUN, HUGO!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 12. Through the flowers (33.6 - 35.3) ----------
S(33.6, 35.3, () => {
  const { sh, scene, G } = parkGiant(); const camera = sh.camera;
  const r = rng(8); const fls = []; for (let i = 0; i < 26; i++) fls.push(flower(G, -6 + r() * 12, -1.2 + r() * 2.4, [0xff5fa2, 0xffd23a, 0xff7f50, 0xb8a8ff, 0xffffff][i % 5], .8 + r() * .5));
  const h = makeChar(HUGO); scene.add(h.g);
  const pet = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.6, 6, 4), M([0xff5fa2, 0xffd23a, 0xffffff][i % 3])); m.scale.set(1, .4, 1); scene.add(m); pet.push(m); }
  return {
    ...sh, update(T) {
      const x = lerp(-30, 26, seg(T, 33.6, 35.3)); h.g.position.set(x, 0, 2); h.g.rotation.y = Math.PI / 2; runPose(h, T * 18); h.setFace('determined');
      fls.forEach((f, i) => { const d = f.position.x * 6 - x; f.rotation.z = Math.abs(d) < 5 ? Math.sin(T * 20) * .15 : 0; });
      pet.forEach((m, i) => { const u = ((T * 1.5 + i / 12) % 1); m.position.set(x - u * 10 + i % 3, 8 + Math.sin(i) * 3 - u * 6, 2 + (i % 4) - 1.5); m.rotation.set(u * 9, i, u * 5); });
      look(camera, x + 3, 5, 15, x, 4, 1);
      sh.focus(x, 0, 0);
      return { speed: .6, popups: [...P(T, 33.7, 'FLOWERS!', '#ff5fa2', .13, true)] };
    }
  };
});

// ---------- 13. Busy street, giant shoes (35.3 - 37.55) ----------
S(35.3, 37.55, () => {
  const sh = makeShell({ sky: 0xaee2ff, fog: [200, 600], sun: 2.4, hemi: 1.3, shadowSize: 50 }); const { scene, camera } = sh;
  ground(scene, 0x6b7280, 1600); for (let x = -300; x < 300; x += 30) patch(scene, x, 0, 14, 2, 0xffffff, .03);
  const G = giant(scene, 6);
  const legs = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); G.add(g); box(g, 1.0, 1.55, 1.0, [0x23314d, 0x3b5bdb, 0x6d4c41][i % 3], 0, 1.4, 0, .12); box(g, 1.0, .5, 1.6, [0x2b2b2b, 0xff3b30, 0xffffff][i % 3], 0, .25, .25, .15); legs.push({ g, x: -4 + i * 1.7, z: (i % 2 ? -1.1 : 1.4), ph: i * 1.3 }); }
  const car = vehicle(G, 0xe8503f, 8); car.position.set(0, 0, -6);
  const h = makeChar(HUGO); scene.add(h.g);
  return {
    ...sh, update(T) {
      const x = lerp(-26, 22, seg(T, 35.3, 37.55)); h.g.position.set(x, 0, 3); h.g.rotation.y = Math.PI / 2; runPose(h, T * 18); h.setFace('shock'); h.armL.rotation.z = -1.5;
      legs.forEach(l => { const s = Math.sin(T * 5 + l.ph); l.g.position.set(l.x, Math.max(0, s) * 1.2, l.z); });
      car.position.x = lerp(12, -12, seg(T, 35.3, 37.55));
      look(camera, x - 3, 3, 34, x + 2, 8, 0, .1, T);
      sh.focus(x, 0, 0);
      return { speed: .8, popups: [...P(T, 35.4, 'BUSY STREET', '#ffffff', .13, true, .95), ...P(T, 36.4, 'GIANT SHOES!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 14. The cat jumped, Hugo jumped (37.55 - 39.7) ----------
S(37.55, 39.7, () => {
  const { sh, scene, G } = parkGiant(); const camera = sh.camera;
  ground(scene, 0xd8d0c0, 1600);
  const cat = tuxCat(G); cat.rotation.y = 0;
  const sb = skate(G); sb.rotation.y = Math.PI / 2;
  const h = makeChar(HUGO); scene.add(h.g);
  return {
    ...sh, update(T) {
      const jc = seg(T, 37.6, 38.6); cat.position.set(lerp(-6, -1.4, jc), Math.sin(jc * Math.PI) * 2.2, 0); cat.rotation.z = lerp(.4, -.4, jc); cat.userData.legs.forEach((l, i) => l.rotation.z = (i < 2 ? -1 : 1) * .9);
      const sx = lerp(-1, 4, seg(T, 37.55, 39.7)); sb.position.set(sx, 0, .3);
      const jh = seg(T, 38.62, 39.3);
      if (T < 38.62) { h.g.position.set(lerp(-4, 0, seg(T, 37.55, 38.62)) * 6 - 4, 0, 2); runPose(h, T * 18); h.setFace('shock'); }
      else { const p = jh; h.g.position.set(lerp(-4, sx * 6, p), Math.sin(p * Math.PI) * 9 + (p >= 1 ? 3.6 : p * 3.6), 2); resetPose(h); h.armL.rotation.z = -2.6; h.armR.rotation.z = 2.6; h.legL.rotation.x = -.8; h.setFace('determined'); }
      h.g.rotation.y = Math.PI / 2;
      look(camera, lerp(-16, 10, seg(T, 37.55, 39.7)), 10, 58, lerp(-18, 12, seg(T, 37.55, 39.7)), 9, 0);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 37.7, 'POUNCE!', '#ff5f5f', .13, true, .9), ...P(T, 38.65, 'JUMP!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 15. Skateboard down the hill (39.7 - 42.2) ----------
S(39.7, 42.2, () => {
  const sh = makeShell({ sky: 0xaee2ff, fog: [200, 700], sun: 2.4, hemi: 1.3, shadowSize: 40 }); const { scene, camera } = sh;
  const slope = .22; const hill = new THREE.Group(); hill.rotation.z = -slope; scene.add(hill);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(2000, 400), M(0xd8d0c0)); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; hill.add(gr);
  const G = new THREE.Group(); G.scale.setScalar(6); hill.add(G);
  for (let i = 0; i < 30; i++) { const c = [0xff5fa2, 0x7fd0ff, 0xffd23a][i % 3]; box(G, .3, .05, .3, c, -40 + i * 3, .03, 1.6, .02); }
  for (let i = 0; i < 14; i++) house(G, -60 + i * 9, -6, 6, 5, HCOLS[i % 6], ROOFS[i % 4]);
  const sb = skate(G); sb.rotation.y = Math.PI / 2;
  const h = makeChar(HUGO); hill.add(h.g);
  const cat = tuxCat(G);
  return {
    ...sh, update(T) {
      const u = seg(T, 39.7, 42.2); const x = lerp(-120, 120, u * u * .6 + u * .4);
      sb.position.set(x / 6, 0, .3); h.g.position.set(x, 3.6, 1.8); h.g.rotation.y = Math.PI / 2; resetPose(h); h.hips.rotation.y = .5; h.head.rotation.y = -.5; h.armL.rotation.z = -1.1; h.armR.rotation.z = 1.1; h.legL.rotation.x = .25; h.legR.rotation.x = -.25; h.setFace(T > 40.8 ? 'grin' : 'shock');
      cat.position.set(x / 6 - 8 - u * 10, 0, 0); cat.userData.run(T);
      hill.updateMatrixWorld(); const wp = new THREE.Vector3(x - 10, 6, 34).applyMatrix4(hill.matrixWorld); const wt = new THREE.Vector3(x + 6, 4, 0).applyMatrix4(hill.matrixWorld);
      look(camera, wp.x, wp.y, wp.z, wt.x, wt.y, wt.z, .08, T);
      sh.focus(wt.x, wt.y, 0);
      return { speed: 1, popups: [...P(T, 40.4, 'DOWNHILL!', '#7fffd0', .13, true)] };
    }
  };
});

// ---------- 16. Crash into the mailbox (42.2 - 44.0) ----------
S(42.2, 44.0, () => {
  const { sh, scene, G } = parkGiant(); const camera = sh.camera;
  ground(scene, 0xd8d0c0, 1600);
  const pb = pillarBox(G); pb.position.set(0, 0, 0);
  const sb = skate(G); sb.rotation.y = Math.PI / 2;
  const h = makeChar(HUGO); scene.add(h.g);
  const stars = []; for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.5, 0), new THREE.MeshBasicMaterial({ color: 0xffe040 })); scene.add(s); stars.push(s); }
  return {
    ...sh, update(T) {
      const hitT = 42.75; const u = seg(T, 42.2, hitT);
      const bx = T < hitT ? lerp(-4, -1, u) : -1 - easeOut(seg(T, hitT, 43.4)) * 1.5; sb.position.set(bx, 0, 1.2); sb.rotation.z = T > hitT ? .4 : 0;
      if (T < hitT) { h.g.position.set(bx * 6, 3.6, 7.2); resetPose(h); h.armL.rotation.z = -1.1; h.armR.rotation.z = 1.1; h.setFace('grin'); h.g.rotation.set(0, Math.PI / 2, 0); }
      else { const t = seg(T, hitT, 43.2); h.g.position.set(-6 + t * 1.5, 3.6 + Math.sin(t * Math.PI) * 6 - t * 3.6, lerp(7.2, 5.4, t)); h.g.rotation.set(0, Math.PI / 2, -t * 3); resetPose(h); h.armL.rotation.z = -2.8; h.armR.rotation.z = 2.8; h.setFace('shock'); }
      stars.forEach((s, i) => { s.visible = T > hitT; const a = T * 4 + i / 5 * Math.PI * 2; s.position.set(-4 + Math.cos(a) * 2.5, 9 + Math.sin(T * 3 + i) * .4, 6 + Math.sin(a) * 2.5); s.rotation.y = T * 5; });
      look(camera, -18, 8, 36, -4, 9, 0, T > hitT && T < 43.1 ? .4 : 0, T);
      sh.focus(0, 0, 0);
      return { flash: T > hitT && T < hitT + .15 ? .7 : 0, popups: [...P(T, 42.45, 'CRASH!', '#ff3b30', .13, true)] };
    }
  };
});

// ---------- 17. Through a tiny door (44.0 - 46.85) ----------
S(44.0, 46.85, () => {
  const { sh, scene, G } = parkGiant(); const camera = sh.camera;
  ground(scene, 0xd8d0c0, 1600);
  const pb = pillarBox(G); pb.position.set(0, 0, -.4);
  const door = new THREE.Group(); door.position.set(0, 0, 5.0); scene.add(door);
  box(door, 3.4, 6.2, .3, 0x5a3a20, 0, 3.1, 0, .1);
  const dp = new THREE.Group(); dp.position.set(-1.3, 0, .2); door.add(dp); box(dp, 2.6, 5.4, .2, 0x9b6a3a, 1.3, 2.8, 0, .1); box(dp, .3, .3, .3, 0xffd23a, 2.2, 2.6, .15, .1);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.4), new THREE.MeshBasicMaterial({ color: 0xfff0a0 })); glow.position.set(0, 2.8, .1); door.add(glow);
  const h = makeChar(HUGO); scene.add(h.g);
  return {
    ...sh, update(T) {
      const op = easeOut(seg(T, 44.6, 45.2)); dp.rotation.y = -op * 1.9; glow.visible = op > 0;
      const w = seg(T, 45.0, 46.4); h.g.position.set(lerp(-7, 0, w), 0, lerp(11, 5.2, w)); h.g.rotation.y = Math.atan2(7, -6) ; h.g.visible = w < .97;
      if (w > 0 && w < 1) { runPose(h, T * 12, .7); h.g.rotation.y = Math.PI - .85; } else { idlePose(h, T); h.g.rotation.y = Math.PI - .85; }
      h.setFace(op > .5 ? 'shock' : 'tired');
      const k = ease(seg(T, 44.0, 46.85)); look(camera, lerp(-10, -2, k), lerp(5, 3.8, k), lerp(30, 17, k), -1, lerp(8, 3.2, k), 5);
      sh.focus(0, 0, 4);
      return { popups: [...P(T, 44.45, 'A TINY DOOR?', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 18. A whole city of tiny people (46.85 - 53.2) ----------
function tinyCity(o = {}) {
  const sh = makeShell({ sky: 0x3a2a4a, fog: [60, 220], sun: 1.0, hemi: .9, shadowSize: 40 }); const { scene } = sh;
  sh.sun.color.setHex(0xffd8a0); sh.hemi.color.setHex(0xffe0b0);
  ground(scene, 0x8a6a4a, 800); patch(scene, 0, 6, 200, 7, 0xc8a878, .02);
  const lan = []; for (let i = 0; i < 10; i++) { const x = -36 + i * 8; const l = new THREE.PointLight(0xffb050, 30, 18); l.position.set(x, 6, 2); scene.add(l); const b = new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd080 })); b.position.copy(l.position); scene.add(b); box(scene, .15, 6, .15, 0x3a2a1a, x, 3, 2, .02); lan.push(l); }
  for (let i = 0; i < 10; i++) house(scene, -40 + i * 9, -6, 6, 5 + (i % 3), [0xffd6a0, 0xf6a5c0, 0xb8d0ff, 0xc8e88a][i % 4], ROOFS[i % 4]);
  for (let i = 0; i < 8; i++) house(scene, -34 + i * 10, -18, 7, 8 + (i % 3) * 2, [0xffb38a, 0x9fd8c8, 0xffd27a][i % 3], ROOFS[(i + 1) % 4]);
  // cave ceiling rocks & roots
  const r = rng(3); for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(1 + r() * 2, 4 + r() * 6, 5), M(0x5a4030, { flatShading: true })); m.rotation.x = Math.PI; m.position.set(-50 + r() * 100, 26 - r() * 3, -30 + r() * 40); scene.add(m); }
  const bun = []; for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(1.2, .8, .05), M([0xff5fa2, 0x7fd0ff, 0xffd23a, 0x9cff9c][i % 4])); f.position.set(-30 + i * 12, 9, 0); scene.add(f); bun.push(f); }
  const ppl = []; const rr = rng(21); for (let i = 0; i < 18; i++) { const c = randomChar(pick(['happy', 'calm', 'grin'])); c.g.position.set(-24 + rr() * 48, 0, 3 + rr() * 8); c.g.rotation.y = (rr() - .5) * 1.5; scene.add(c.g); ppl.push(c); }
  return { sh, scene, ppl, lan };
}
S(46.85, 53.2, () => {
  const { sh, scene, ppl, lan } = tinyCity(); const camera = sh.camera;
  const h = makeChar(HUGO); h.g.position.set(4.5, 0, 13); h.g.rotation.y = Math.PI - .5; scene.add(h.g);
  return {
    ...sh, update(T) {
      ppl.forEach((c, i) => { if (i % 3 === 0) { cheerPose(c, T + i); } else idlePose(c, T + i); c.armR.rotation.z = i % 3 === 1 ? 2.4 + Math.sin(T * 8 + i) * .3 : c.armR.rotation.z; });
      lan.forEach((l, i) => l.intensity = 30 + Math.sin(T * 7 + i) * 4);
      idlePose(h, T); h.setFace(T > 50.2 ? 'shock' : 'calm'); h.head.rotation.y = Math.sin(T * 1.2) * .6;
      let cp; if (T < 50.2) { const k = ease(seg(T, 46.85, 50.2)); cp = [lerp(0, 0, k), lerp(4, 16, k), lerp(20, 34, k), 0, lerp(4, 5, k), 0]; }
      else { const k = ease(seg(T, 50.2, 53.2)); cp = [lerp(-14, 14, k), 10, 28, 0, 3, 2]; }
      look(camera, ...cp); sh.focus(0, 0, 4);
      return { vignette: .4, popups: [...P(T, 47.5, 'A TINY CITY', '#ffd080', .13, true, 2.6), ...P(T, 50.3, '50 YEARS OF ANGRY', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 19. Their mayor: Hugo's grandpa (53.2 - 57.62) ----------
S(53.2, 57.62, () => {
  const { sh, scene, ppl } = tinyCity(); const camera = sh.camera;
  const stage = box(scene, 10, 1.2, 5, 0xc0392b, 0, .6, 4, .1);
  const gp = makeChar(GRANDPA); gp.g.position.set(0, 1.2, 4); scene.add(gp.g);
  const sash = box(gp.hips, .4, 2.4, 1.1, 0xffd23a, 0, 1.0, 0, .05); sash.rotation.z = .7;
  const h = makeChar(HUGO); h.g.position.set(1.5, 0, 11); h.g.rotation.y = Math.PI - .2; scene.add(h.g);
  const ph = new THREE.Group(); scene.add(ph); box(ph, 2.8, 3.4, .2, 0xc8963e, 0, 0, 0, .05);
  const pm = texPlane(ph, 2.5, 3.1, (g, w, hh) => { g.fillStyle = '#f6e7c8'; g.fillRect(0, 0, w, hh); g.fillStyle = '#c8e0f0'; g.fillRect(14, 14, w - 28, hh * .7); g.fillStyle = '#fbe3c9'; g.fillRect(70, 70, 50, 50); g.fillRect(140, 100, 36, 36); g.fillStyle = '#8e2b2b'; g.fillRect(64, 120, 62, 70); g.fillStyle = '#ffffff'; g.fillRect(136, 136, 44, 44); g.fillStyle = '#111'; g.fillRect(70, 52, 50, 20); g.fillStyle = '#5a3825'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.fillText('ME + HUGO', w / 2, hh - 30); }, 0, 0, .11);
  return {
    ...sh, update(T) {
      ppl.forEach((c, i) => { idlePose(c, T + i); c.g.lookAt(0, 0, 4); c.setFace(T > 54.3 ? 'shock' : 'happy'); });
      idlePose(gp, T); gp.armR.rotation.z = 2.4 + Math.sin(T * 6) * .3; gp.setFace(T > 55.6 ? 'calm' : 'happy');
      const show = T > 55.6; gp.armL.rotation.x = show ? -1.6 : 0; ph.visible = show; ph.position.set(-3.0, 5.0, 5.4); ph.scale.setScalar(easeOut(seg(T, 55.6, 55.9)) * .9 + .001);
      idlePose(h, T); h.setFace(T > 54.24 ? 'shock' : 'neutral');
      let cp; if (T < 54.24) { const k = ease(seg(T, 53.2, 54.24)); cp = [lerp(4, 2, k), 5, lerp(22, 18, k), 0, 4.5, 4]; }
      else if (T < 55.6) { const k = ease(seg(T, 54.24, 55.6)); cp = [lerp(-1, 0, k), 6, lerp(12, 10.5, k), 0, 5.6, 4]; }
      else { const k = ease(seg(T, 55.6, 57.62)); cp = [lerp(-1.5, -1, k), 5.4, lerp(15, 13.5, k), -1.4, 5.2, 4.5]; }
      look(camera, ...cp); sh.focus(0, 0, 4);
      return { vignette: .3, popups: [...P(T, 53.3, 'THE MAYOR?', '#ffd23a', .13, true, .9), ...P(T, 54.3, "HUGO'S GRANDPA!", '#ff5fa2', .13, true)] };
    }
  };
});

// ---------- 20. Hugo laughs and grows 1 cm (57.62 - 62.05) ----------
S(57.62, 62.05, () => {
  const { sh, scene, ppl } = tinyCity(); const camera = sh.camera;
  const gp = makeChar(GRANDPA); gp.g.position.set(-1.4, 0, 8); gp.g.rotation.y = .8; scene.add(gp.g);
  const h = makeChar(HUGO); h.g.position.set(1.4, 0, 8); h.g.rotation.y = -.8; scene.add(h.g);
  const conf = confettiSystem(scene, 50, new THREE.Vector3(0, 7, 8));
  const sp = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.2, 0), new THREE.MeshBasicMaterial({ color: 0xfff080 })); scene.add(m); sp.push(m); }
  return {
    ...sh, update(T) {
      laughPose(h, T); h.setFace('grin'); laughPose(gp, T + .3); gp.setFace('happy');
      const gr = 1 + .08 * easeOut(seg(T, 60.6, 61.0)); h.g.scale.setScalar(gr);
      sp.forEach((m, i) => { const t = T - 60.6; m.visible = t > 0 && t < 1.2; const a = i / 10 * Math.PI * 2 + t * 2; m.position.set(1.4 + Math.cos(a) * 2, 1 + t * 4 + (i % 3), 8 + Math.sin(a) * 2); m.rotation.y = T * 6; });
      ppl.forEach((c, i) => { cheerPose(c, T + i); c.setFace('grin'); });
      conf(T - 60.65);
      let cp; if (T < 60.4) { const k = ease(seg(T, 57.62, 60.4)); cp = [lerp(-3, 0, k), 5, lerp(22, 18, k), 0, 4, 8]; }
      else { const k = ease(seg(T, 60.4, 62.05)); cp = [lerp(3, 4, k), 4.5, 18, 1.0, 4, 8]; }
      look(camera, ...cp); sh.focus(0, 0, 8);
      return { popups: [...P(T, 58.1, 'HA HA HA!', '#ffd23a', .13, true, 2.4), ...P(T, 60.65, '+1 CM', '#7fffd0', .13, true)] };
    }
  };
});

// ---------- 21. End – question (62.05 - end) ----------
S(62.05, TOTAL, () => {
  const { sh, scene, ppl } = tinyCity(); const camera = sh.camera;
  const gp = makeChar(GRANDPA); gp.g.position.set(-1.6, 0, 9); scene.add(gp.g);
  const h = makeChar(HUGO); h.g.position.set(1.6, 0, 9); h.g.scale.setScalar(1.08); scene.add(h.g);
  return {
    ...sh, update(T) {
      [gp, h].forEach((c, i) => { idlePose(c, T + i); c.armR.rotation.z = 2.5 + Math.sin(T * 7 + i) * .35; c.setFace('happy'); });
      ppl.forEach((c, i) => { cheerPose(c, T * .8 + i); });
      const k = ease(seg(T, 62.05, TOTAL)); look(camera, lerp(-2, 2, k), lerp(5, 8, k), lerp(20, 28, k), 0, 4.2, 8);
      sh.focus(0, 0, 8);
      return { endcard: T - 64.3, popups: T < 64.3 ? [{ text: 'STAY TINY?', color: '#ffd23a', y: .13, t0: 62.1, big: true }, ...(T > 63.15 ? [{ text: 'OR GROW BACK?', color: '#7fd0ff', y: .23, t0: 63.15, big: true }] : [])] : [] };
    }
  };
});
