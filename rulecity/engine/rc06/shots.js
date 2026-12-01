// RC06 – In a town where your age changes every time you sneeze (English, timed to rc06/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, checkerTex } from '../kit.js';

export const TOTAL = 67.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });

const COLS = [0xf0b23a, 0x4f7fd9, 0xe8503f, 0x3fae6a, 0x9b6bd6, 0x2fa3a8, 0xe2725b];
const AVA = { skin: SKINS.brown, shirt: 0xff5fa2, pants: 0x3b5bdb, hair: 'bun', hairColor: 0x1a120c, shoes: 0xffffff, face: 'happy' };
const MAYOR = { skin: SKINS.pale, shirt: 0x6d2b8a, pants: 0x2b2b2b, hair: 'tophat', glasses: true, mustache: true, face: 'grin', tie: 0xffd23a };

// ---------- helpers ----------
function puffSys(scene, n = 18, col = 0xffffff, size = .6) {
  const r = rng(11); const ps = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .9, flatShading: true })); m.visible = false; scene.add(m); ps.push({ m, d: new THREE.Vector3(r() - .5, r() - .3, r() - .5).normalize().multiplyScalar(2 + r() * 3) }); }
  return (t, x, y, z) => { for (const q of ps) { if (t < 0 || t > 1) { q.m.visible = false; continue; } q.m.visible = true; const k = easeOut(t); q.m.position.set(x + q.d.x * k, y + q.d.y * k, z + q.d.z * k); q.m.scale.setScalar(.6 + k * 1.3); q.m.material.opacity = .9 * (1 - t); } };
}
// head back (wind-up) then snap forward at u=0
function sneezePose(c, u) {
  if (u < -.6 || u > .5) return;
  if (u < 0) { const k = seg(u, -.6, 0); c.head.rotation.x = -.5 * k; c.hips.rotation.x = -.15 * k; c.armL.rotation.x = c.armR.rotation.x = -.6 * k; }
  else { const k = 1 - seg(u, 0, .5); c.head.rotation.x = .45 * k; c.hips.rotation.x = .3 * k; }
}
function street(o = {}) {
  const sh = makeShell({ shadowSize: o.shadow ?? 40, sky: 0xa7dcff, fog: [120, 420] }); const { scene } = sh;
  ground(scene, 0x9aa3ad, 900); patch(scene, 0, 0, 900, 10, 0x5f6670, .02); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .03);
  for (let i = 0; i < 14; i++) building(scene, -90 + i * 13, -24, 12, 14 + (i * 7) % 12, 12, COLS[i % 7]);
  [[-30, -9], [30, -9], [-10, -9], [12, -9]].forEach(([x, z]) => tree(scene, x, z, 0x3fae4a, 1));
  lamp(scene, -20, -7); lamp(scene, 20, -7);
  return sh;
}
function indoor(wall, a = '#ffffff', b = '#cccccc') {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.5, hemi: 1.35, shadowSize: 15 }); const { scene } = sh;
  const ft = checkerTex(a, b, 10); ft.repeat.set(3, 3); room(scene, 30, 24, 12, wall, new THREE.MeshStandardMaterial({ map: ft }));
  return sh;
}
function helmet(c, col = 0xff5fa2) {
  const g = new THREE.Group(); c.head.add(g);
  box(g, 1.55, 1.1, 1.55, col, 0, 1.15, -.02, .45); box(g, 1.3, .45, .1, M(0x222222, { roughness: .2 }), 0, .95, .76, .05);
  box(g, .25, .25, 1.6, 0xffffff, 0, 1.72, 0, .08); return g;
}
function raceCar(parent, col, num) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 7.4, 1.1, 3, col, 0, 1.15, 0, .45);
  box(g, 2.4, .7, 2.4, col, 2.9, 1.0, 0, .3);
  box(g, 1.2, .5, 3.6, 0x222222, 3.9, .8, 0, .1);
  box(g, 2.2, .9, 2.3, 0x1a1a1a, -.6, 1.75, 0, .2);
  box(g, .4, 1.4, .3, 0x333333, -3.2, 2.1, .9, .05); box(g, .4, 1.4, .3, 0x333333, -3.2, 2.1, -.9, .05);
  box(g, 1.1, .2, 3.8, col, -3.3, 2.85, 0, .05);
  [[-2.5, 1.85], [2.4, 1.85], [-2.5, -1.85], [2.4, -1.85]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .8, 16), M(0x151515)); w.rotation.x = Math.PI / 2; w.position.set(x, 1, z); w.castShadow = true; g.add(w); const h = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .84, 10), M(0xdddddd)); h.rotation.x = Math.PI / 2; h.position.set(x, 1, z); g.add(h); });
  const n = sign(String(num), 1.5, 1.2, '#ffffff', '#111111', { border: '#111' }); n.position.set(.6, 1.2, 1.52); g.add(n);
  const n2 = sign(String(num), 1.5, 1.2, '#ffffff', '#111111', { border: '#111' }); n2.position.set(.6, 1.2, -1.52); n2.rotation.y = Math.PI; g.add(n2);
  return g;
}
function seatIn(car, c, s = 1) { car.add(c.g); c.g.position.set(-.6, -.45 * s + .35, 0); c.g.rotation.y = Math.PI / 2; c.g.scale.setScalar(s); }
function drivePose(c, T) { resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -Math.PI / 2; c.armL.rotation.x = c.armR.rotation.x = -1.3; c.hips.position.y = 2 + Math.sin(T * 20) * .04; }
function trophy(parent) {
  const g = new THREE.Group(); parent.add(g); const gold = M(0xffcc33, { metalness: .6, roughness: .3 });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(.9, .45, 1.4, 16), gold); cup.position.y = 1.7; g.add(cup);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .7, 8), gold); st.position.y = .8; g.add(st);
  box(g, 1.2, .35, 1.2, 0x5a3a20, 0, .3, 0, .05);
  [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.TorusGeometry(.4, .1, 6, 12), gold); h.position.set(s * .95, 1.8, 0); g.add(h); });
  return g;
}
function shaker(parent, glow = true) {
  const g = new THREE.Group(); parent.add(g);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.35, .42, 1.1, 16), M(0xeeeeff, { roughness: .2, transparent: true, opacity: .85 })); b.position.y = .55; g.add(b);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.3, .37, .8, 16), M(0x222222)); p.position.y = .45; g.add(p);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.36, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xc0c0c0, { metalness: .7, roughness: .3 })); cap.position.y = 1.1; g.add(cap);
  if (glow) { const l = new THREE.PointLight(0xffe08a, 30, 8); l.position.y = 1.5; g.add(l); }
  return g;
}
function flowerMesh(parent) {
  const g = new THREE.Group(); parent.add(g);
  const c = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), M(0xffd23a)); g.add(c);
  for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), M(0xff7aa8)); const a = i / 6 * Math.PI * 2; p.position.set(Math.cos(a) * .28, Math.sin(a) * .28, 0); p.scale.set(1, 1, .4); g.add(p); }
  const s = box(g, .06, .7, .06, 0x3fae4a, 0, -.45, 0, .02); return g;
}
function cat(parent, col = 0xff9a3c) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.6, .9, .8, col, 0, .8, 0, .2); box(g, .8, .8, .8, col, .9, 1.4, 0, .2);
  box(g, .2, .3, .2, col, .75, 1.95, .25, .05); box(g, .2, .3, .2, col, .75, 1.95, -.25, .05);
  box(g, .12, .12, .05, 0x111111, 1.31, 1.5, .18, .02); box(g, .12, .12, .05, 0x111111, 1.31, 1.5, -.18, .02);
  const tail = box(g, .2, 1, .2, col, -.85, 1.3, 0, .08); tail.rotation.z = .5;
  [[-.55, .25], [.55, .25], [-.55, -.25], [.55, -.25]].forEach(([x, z]) => box(g, .25, .5, .25, col, x, .25, z, .05));
  g.userData.tail = tail; return g;
}
function bubble(text, col = '#ffffff', fg = '#111') {
  const lines = text.split('\n'); const w = 512, h = 120 + lines.length * 70;
  const tex = canvasTex(w, h, g => {
    g.fillStyle = col; g.strokeStyle = '#111'; g.lineWidth = 10; const r = 50;
    g.beginPath(); g.moveTo(r, 8); g.arcTo(w - 8, 8, w - 8, h - 40, r); g.arcTo(w - 8, h - 40, 8, h - 40, r); g.lineTo(w / 2 + 30, h - 40); g.lineTo(w / 2 - 10, h - 4); g.lineTo(w / 2 - 30, h - 40); g.arcTo(8, h - 40, 8, 8, r); g.arcTo(8, 8, w - 8, 8, r); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 64; g.font = `700 ${fs}px ${FONT}`;
    const mw = Math.max(...lines.map(l => g.measureText(l).width)); if (mw > w * .86) { fs *= w * .86 / mw; g.font = `700 ${fs}px ${FONT}`; }
    lines.forEach((l, i) => g.fillText(l, w / 2, (h - 40) / 2 + (i - (lines.length - 1) / 2) * fs * 1.1));
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false })); sp.renderOrder = 10; sp.scale.set(6, 6 * h / w, 1); sp.center.set(.5, 0); return sp;
}
function popIn(sp, T, t0, base = 1) { const u = T - t0; sp.visible = u >= 0; if (u < 0) return; const s = u < .15 ? u / .15 * 1.15 : u < .25 ? 1.15 - (u - .15) / .1 * .15 : 1; sp.scale.set(sp.userData.w * s * base, sp.userData.h * s * base, 1); }
function bub(parent, text, x, y, z, col) { const b = bubble(text, col); b.userData.w = b.scale.x; b.userData.h = b.scale.y; b.position.set(x, y, z); parent.add(b); b.visible = false; return b; }
const P = (T, t0, text, color, y = .14, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

// ---------- 1. Hook: town square, sneezes change ages (0 - 5.4) ----------
S(0, 5.4, () => {
  const sh = street({ shadow: 40 }); const { scene, camera } = sh;
  const ppl = []; const puffs = [];
  for (let i = 0; i < 6; i++) {
    const a = randomChar('happy'); const b = randomChar('grin', { hair: i % 2 ? 'bald' : 'curly', mustache: i % 2 === 0, glasses: true });
    const x = -12.5 + i * 5, z = 4 + (i % 2) * 4; [a, b].forEach(c => { c.g.position.set(x, 0, z); scene.add(c.g); });
    const old = i % 2 === 0; ppl.push({ a, b, x, z, ts: .9 + i * .55, flip: old }); puffs.push(puffSys(scene, 12, 0xffffff, .45));
  }
  const sg = sign('ACHOO TOWN', 10, 2.4, '#e8503f'); sg.position.set(0, 10, -16); scene.add(sg);
  return {
    ...sh, update(T) {
      ppl.forEach((o, i) => {
        const after = T > o.ts; const before = o.a, aft = o.b;
        before.g.visible = !after; aft.g.visible = after;
        const s0 = o.flip ? 1 : .55, s1 = o.flip ? .55 : 1.15; before.g.scale.setScalar(s0); aft.g.scale.setScalar(s1);
        idlePose(before, T + i); sneezePose(before, T - o.ts); before.setFace(T > o.ts - .6 ? 'shock' : 'happy');
        if (after) { cheerPose(aft, T * .7 + i); aft.setFace(o.flip ? 'grin' : 'shock'); }
        puffs[i](T - o.ts, o.x, 4, o.z);
      });
      const k = ease(T / 5.4); look(camera, lerp(-3, 2, k), lerp(14, 9, k), lerp(42, 32, k), 0, lerp(4.5, 4, k), 5);
      sh.focus(0, 0, 4);
      const pop = [...P(T, .9, 'ACHOO!', '#ffffff', .14, true, 1.4)]; if (T > 3.6) pop.push({ text: 'AGE LOTTERY!', color: '#ffd23a', y: .25, t0: 3.6 });
      return { popups: pop };
    }
  };
});

// ---------- 2. Grandpa -> baby in a giant suit (5.4 - 9.1) ----------
S(5.4, 9.1, () => {
  const sh = street({ shadow: 20 }); const { scene, camera } = sh;
  bench(scene, 0, -2.5);
  const gp = makeChar({ skin: SKINS.pale, shirt: 0x5a4a3a, vest: 0x8a5a3a, tie: 0x8e44ad, pants: 0x4a3a2a, hair: 'bald', mustache: true, glasses: true, face: 'happy' }); scene.add(gp.g); gp.g.position.set(0, 0, 1);
  const cane = box(gp.armR, .15, 2.4, .15, 0x6b4a2f, 0, -2.4, .2, .05);
  const baby = makeChar({ skin: SKINS.pale, shirt: 0xffffff, pants: 0xffffff, hair: 'bald', glasses: true, face: 'grin' }); scene.add(baby.g); baby.g.position.set(0, 0, 1); baby.g.scale.setScalar(.45);
  const suit = new THREE.Group(); scene.add(suit); suit.position.set(0, 0, 1);
  box(suit, 2.3, 2.2, 1.3, 0x5a4a3a, 0, 1.25, 0, .2); box(suit, 1.0, .4, 1.4, 0x8e44ad, 0, 2.2, .05, .08);
  box(suit, 1.1, .9, 1.3, 0x5a4a3a, -1.4, .55, .2, .15); box(suit, 1.1, .9, 1.3, 0x5a4a3a, 1.4, .55, .2, .15);
  box(suit, 1.3, .4, 1.8, 0x2b2b2b, -.7, .2, .9, .1); box(suit, 1.3, .4, 1.8, 0x2b2b2b, .7, .2, .9, .1);
  const puff = puffSys(scene, 18, 0xffffff, .55);
  return {
    ...sh, update(T) {
      const ts = 6.25, after = T > ts + .15; gp.g.visible = !after; baby.g.visible = suit.visible = after;
      idlePose(gp, T); sneezePose(gp, T - ts); gp.setFace(T > 5.7 ? 'shock' : 'happy'); cane.visible = true;
      resetPose(baby); baby.armL.rotation.z = -2.4 + Math.sin(T * 10) * .3; baby.armR.rotation.z = 2.4 - Math.sin(T * 10) * .3; baby.hips.position.y = 2 + Math.abs(Math.sin(T * 9)) * .4; baby.g.position.y = 1.0;
      puff(T - ts, 0, 4.5, 1.5);
      const k = ease(seg(T, 5.4, 9.1)); look(camera, lerp(5, 3, k), lerp(5.5, 4, k), lerp(17, 11.5, k), 0, lerp(4, 2.8, k), 1);
      sh.focus(0, 0, 1);
      return { popups: [...P(T, 6.1, 'ACHOO!', '#ffffff', .14, true, 1.4), ...P(T, 7.6, 'BABY GRANDPA!', '#ffd23a', .25)], flash: T > ts && T < ts + .12 ? .6 : 0 };
    }
  };
});

// ---------- 3. Businessman -> crying baby (9.1 - 12.8) ----------
S(9.1, 12.8, () => {
  const sh = indoor(0xdfe8f0, '#e8e8e8', '#c8c8c8'); const { scene, camera } = sh;
  box(scene, 12, .3, 5, 0x6d4c41, 0, 3, 0, .05); [-5, 5].forEach(x => box(scene, .4, 3, .4, 0x333333, x, 1.5, 0, .05));
  const chart = sign('PROFIT ↑', 7, 4, '#ffffff', '#2f7bd8', { border: '#2f7bd8' }); chart.position.set(0, 7, -11.8); scene.add(chart);
  const others = []; [-4, 4].forEach((x, i) => { const c = randomChar('neutral', { shirt: 0x34495e, tie: 0xffffff }); c.g.position.set(x, -.6, -3.8); scene.add(c.g); others.push(c); });
  const man = makeChar({ skin: SKINS.tan, shirt: 0xffffff, tie: 0xd6332f, vest: 0x2b2b2b, pants: 0x2b2b2b, hair: 'side', hairColor: 0x111111, face: 'neutral' }); scene.add(man.g); man.g.position.set(0, -.6, 3.6); man.g.rotation.y = Math.PI;
  const baby = makeChar({ skin: SKINS.tan, shirt: 0xffffff, pants: 0xffffff, hair: 'side', hairColor: 0x111111, face: 'tired' }); scene.add(baby.g); baby.g.scale.setScalar(.45); baby.g.position.set(0, 2.1, 1.6);
  const tie = box(scene, 2.2, .3, 1.1, 0xd6332f, 0, 3.25, 1.4, .05);
  const bottle = new THREE.Group(); scene.add(bottle); const bb = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .9, 12), M(0xffffff, { transparent: true, opacity: .8 })); bottle.add(bb); const nip = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), M(0xffb3a0)); nip.position.y = .55; bottle.add(nip);
  const tears = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 4), M(0x7fd0ff)); scene.add(m); tears.push(m); }
  const puff = puffSys(scene, 16, 0xffffff, .5);
  return {
    ...sh, update(T) {
      const ts = 9.95, after = T > ts + .15; man.g.visible = !after; baby.g.visible = tie.visible = bottle.visible = after;
      resetPose(man); man.legL.rotation.x = man.legR.rotation.x = -Math.PI / 2; man.armL.rotation.x = man.armR.rotation.x = -1.2; sneezePose(man, T - ts); man.setFace(T > 9.4 ? 'shock' : 'neutral'); man.g.rotation.y = 0; man.g.position.z = 3.6 - 1.4;
      others.forEach((c, i) => { resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -Math.PI / 2; c.armL.rotation.x = c.armR.rotation.x = -1.2; c.g.rotation.y = 0; c.setFace(T > 11.3 ? 'shock' : 'neutral'); if (T > 11.3) c.head.rotation.y = i ? .5 : -.5; });
      resetPose(baby); baby.legL.rotation.x = baby.legR.rotation.x = -Math.PI / 2; baby.armL.rotation.z = -1.8 + Math.sin(T * 16) * .4; baby.armR.rotation.z = 1.8 - Math.sin(T * 16) * .4; baby.head.rotation.x = -.2;
      bottle.position.set(1.4, 3.6, 1.6); bottle.rotation.z = .5;
      tears.forEach((m, i) => { const u = ((T * 1.6 + i * .25) % 1); m.visible = after; const s = i % 2 ? 1 : -1; m.position.set(s * (.4 + u * 1.2), 3.25 + Math.sin(u * Math.PI) * .8 - u * .6, 1.9); });
      puff(T - ts, 0, 4.4, 2.2);
      const k = ease(seg(T, 9.1, 12.8)); look(camera, lerp(-2, -1, k), lerp(7.5, 5.2, k), lerp(16, 9.5, k), 0, lerp(4.4, 3.4, k), 1.6);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 9.9, 'ACHOO!', '#ffffff', .14, true, 1.4), ...P(T, 11.25, 'WAAAAH!', '#7fd0ff', .25, true)], flash: T > ts && T < ts + .12 ? .6 : 0 };
    }
  };
});

// ---------- 4. Doctor -> gamer teen (12.8 - 17.0) ----------
S(12.8, 17.0, () => {
  const sh = indoor(0xd8f3ee, '#ffffff', '#bfe6dc'); const { scene, camera } = sh;
  const cross = sign('+', 2.6, 2.6, '#ffffff', '#e8503f', { border: '#e8503f' }); cross.position.set(-5, 8, -11.8); scene.add(cross);
  box(scene, 7, 1.4, 3, 0xffffff, 4.5, 1.6, -3, .2); box(scene, 7, .4, 3, 0x7fd0ff, 4.5, 2.5, -3, .1);
  const pat = randomChar('tired', { shirt: 0x7fd0ff }); pat.g.position.set(4.5, 1, -3); scene.add(pat.g);
  const doc = makeChar({ skin: SKINS.light, shirt: 0xffffff, pants: 0x3b5bdb, hair: 'side', hairColor: 0x888888, glasses: true, face: 'calm' }); scene.add(doc.g); doc.g.position.set(-1, 0, 1); doc.g.rotation.y = .5;
  const steth = box(doc.hips, .9, .15, .2, 0x222222, 0, 2.4, .55, .05);
  const teen = makeChar({ skin: SKINS.light, shirt: 0x111111, pants: 0x3b5bdb, hair: 'cap', capColor: 0x3dd16b, face: 'grin' }); scene.add(teen.g); teen.g.position.set(-1, 0, 1); teen.g.scale.setScalar(.85); teen.g.rotation.y = .5;
  const coat = box(teen.hips, 2.5, 2.8, 1.3, 0xffffff, 0, .7, 0, .2);
  const pad = new THREE.Group(); teen.hips.add(pad); pad.position.set(0, 1.4, 1.4); box(pad, 1.6, .5, .6, 0x333333, 0, 0, 0, .2); box(pad, .2, .2, .1, 0xe8503f, .4, .1, .32, .05); box(pad, .2, .2, .1, 0x3dd16b, .6, -.05, .32, .05);
  const puff = puffSys(scene, 16, 0xffffff, .5);
  const b = bub(scene, 'ONE MORE\nLEVEL!', -1, 6.2, 1, '#d4ffc4');
  return {
    ...sh, update(T) {
      const ts = 13.45, after = T > ts + .15; doc.g.visible = !after; teen.g.visible = after;
      idlePose(doc, T); sneezePose(doc, T - ts); doc.setFace(T > 12.9 ? 'shock' : 'calm');
      resetPose(teen); teen.armL.rotation.x = teen.armR.rotation.x = -1.3; teen.armL.rotation.z = .35; teen.armR.rotation.z = -.35; teen.head.rotation.x = .3; teen.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .08;
      resetPose(pat); pat.legL.rotation.x = pat.legR.rotation.x = -Math.PI / 2; pat.g.rotation.y = -.6; pat.setFace(T > 15 ? 'shock' : 'tired');
      popIn(b, T, 15.1, .7); puff(T - ts, -1, 4.5, 1.6);
      const k = ease(seg(T, 12.8, 17.0)); look(camera, lerp(4, 2, k), lerp(6, 5, k), lerp(16, 11, k), 0, 4, 0);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 13.4, 'ACHOO!', '#ffffff', .14, true, 1.4), ...P(T, 14.3, 'TEENAGER!', '#3dd16b', .25)], flash: T > ts && T < ts + .12 ? .6 : 0 };
    }
  };
});

// ---------- 5. Laws: no pepper, no flowers, cats outside the wall (17.0 - 22.06) ----------
S(17.0, 22.06, () => {
  const sh = street({ shadow: 40 }); const { scene, camera } = sh;
  const signs = [['NO PEPPER!', '#e8503f', -10], ['NO FLOWERS!', '#9b6bd6', 0], ['CATS\nOUTSIDE!', '#2f7bd8', 10]].map(([t, c, x]) => { const g = new THREE.Group(); g.position.set(x, 0, 2); scene.add(g); box(g, .4, 5, .4, 0x777777, 0, 2.5, 0, .05); const s = sign(t, 7, 3.4, c); s.position.set(0, 6.2, .3); g.add(s); return g; });
  const pep = shaker(scene, false); pep.position.set(-10, 0, 5); pep.scale.setScalar(1.6);
  const noRing = new THREE.Mesh(new THREE.TorusGeometry(1.8, .25, 8, 24), M(0xe8503f)); noRing.position.set(-10, 1.4, 5.5); scene.add(noRing);
  const bar = box(scene, 3.4, .4, .3, 0xe8503f, -10, 1.4, 5.5, .05); bar.rotation.z = -.8;
  const pot = new THREE.Group(); scene.add(pot); pot.position.set(0, 0, 5); box(pot, 1.2, 1, 1.2, 0xb5652f, 0, .5, 0, .1); for (let i = 0; i < 3; i++) { const f = flowerMesh(pot); f.position.set(-.35 + i * .35, 1.7 + (i % 2) * .3, 0); f.scale.setScalar(1.4); }
  const cop = makeChar({ skin: SKINS.light, shirt: 0x2850b8, pants: 0x1b2440, hair: 'cap', capColor: 0x1b2a6b, badge: true, face: 'angry' }); scene.add(cop.g); cop.g.position.set(-2, 0, 6);
  const wall = new THREE.Group(); scene.add(wall); wall.position.set(16, 0, 7); box(wall, 2, 3, 10, 0xb0a090, 0, 1.5, 0, .1);
  const cats = [0xff9a3c, 0x555555, 0xffffff].map((c, i) => { const k = cat(scene, c); k.position.set(19, 0, 4 + i * 3); k.rotation.y = Math.PI; return k; });
  return {
    ...sh, update(T) {
      signs.forEach((g, i) => { const t0 = [17.05, 18.35, 19.7][i]; const k = easeOut(seg(T, t0, t0 + .3)); g.scale.set(1, k + .001, 1); });
      idlePose(cop, T); cop.g.position.x = lerp(-6, 4, ease(seg(T, 18.3, 19.4))); cop.g.rotation.y = T < 19.4 ? Math.PI / 2 : 0;
      if (T > 18.3 && T < 19.4) runPose(cop, T * 12, .6);
      if (T > 19.4) { cop.armR.rotation.x = -1.6; }
      pot.visible = T < 19.3; pot.position.x = T > 18.9 ? lerp(0, 4, seg(T, 18.9, 19.3)) : 0;
      cats.forEach((k, i) => { k.userData.tail.rotation.z = .5 + Math.sin(T * 4 + i) * .4; k.position.y = Math.abs(Math.sin(T * 3 + i)) * .2; });
      let cx; if (T < 18.3) cx = -10; else if (T < 19.6) cx = lerp(-10, 0, ease(seg(T, 18.3, 18.9))); else cx = lerp(0, 13, ease(seg(T, 19.6, 20.4)));
      look(camera, cx + 2, 6, 22, cx, 4.5, 3); sh.focus(cx, 0, 3);
      const pop = []; if (T > 17.3 && T < 18.3) pop.push({ text: 'ILLEGAL!', color: '#e8503f', y: .14, t0: 17.3, big: true }); if (T > 18.9 && T < 19.6) pop.push({ text: 'BANNED!', color: '#ff7aa8', y: .14, t0: 18.9, big: true }); if (T > 20.3) pop.push({ text: 'SORRY, CATS!', color: '#ffd23a', y: .14, t0: 20.3 });
      return { popups: pop };
    }
  };
});

// ---------- 6. Ava + the big race poster (22.06 - 26.5) ----------
S(22.06, 26.5, () => {
  const sh = street({ shadow: 25 }); const { scene, camera } = sh;
  const ava = makeChar(AVA); scene.add(ava.g); ava.g.scale.setScalar(.7); ava.g.position.set(-1, 0, 4);
  const board = new THREE.Group(); scene.add(board); board.position.set(3, 0, -1); box(board, .4, 4, .4, 0x555555, -3, 2, 0, .05); box(board, .4, 4, .4, 0x555555, 3, 2, 0, .05);
  const poster = sign('BIG RACE\nTOMORROW!', 7.5, 4.2, '#111111', '#ffd23a', { border: '#ffffff' }); poster.position.set(0, 6, .25); board.add(poster);
  const car = raceCar(scene, 0xe8503f, 7); car.position.set(12, 0, 2); car.rotation.y = -.4;
  return {
    ...sh, update(T) {
      idlePose(ava, T); ava.setFace(T > 25.5 ? 'love' : 'happy');
      if (T < 23.6) { ava.g.rotation.y = 0; ava.armR.rotation.z = 2.5 + Math.sin(T * 10) * .3; } else { ava.g.rotation.y = lerp(0, 2.4, ease(seg(T, 24.6, 25.2))); }
      if (T > 25.3) { ava.armL.rotation.z = -2.4; ava.armR.rotation.z = 2.4; ava.hips.position.y = 2 + Math.abs(Math.sin(T * 10)) * .4; }
      if (T < 24.6) { const k = ease(seg(T, 22.06, 24.6)); look(camera, lerp(-3, -2, k), lerp(4, 3.6, k), lerp(14, 10, k), -1, 2.8, 4); }
      else { const k = ease(seg(T, 24.6, 26.5)); look(camera, lerp(-4, -6, k), lerp(5, 6, k), lerp(16, 20, k), lerp(0, 4, k), 4.5, 1); }
      sh.focus(1, 0, 2);
      const pop = []; if (T > 22.8) pop.push({ text: 'AVA', color: '#ff5fa2', y: .14, t0: 22.8, big: true }); if (T > 24.16 && T < 25.5) pop.push({ text: 'AGE: 8', color: '#ffffff', y: .25, t0: 24.16 }); if (T > 25.6) pop.push({ text: 'THE BIG RACE!', color: '#ffd23a', y: .25, t0: 25.6 });
      return { popups: pop };
    }
  };
});

// ---------- 7. Grown-ups only (26.5 - 28.8) ----------
S(26.5, 28.8, () => {
  const sh = street({ shadow: 20 }); const { scene, camera } = sh;
  const s = sign('DRIVERS 18+', 6, 2, '#e8503f'); s.position.set(3, 6.5, -2); scene.add(s); box(scene, .3, 6, .3, 0x666666, 3, 3, -2.2, .05);
  const guard = makeChar({ skin: SKINS.dark, shirt: 0x2850b8, pants: 0x1b2440, hair: 'cap', capColor: 0x1b2a6b, badge: true, face: 'angry', mustache: true }); scene.add(guard.g); guard.g.position.set(2.5, 0, 1); guard.g.rotation.y = -.6;
  const ava = makeChar(AVA); scene.add(ava.g); ava.g.scale.setScalar(.7); ava.g.position.set(-1.5, 0, 2.5); ava.g.rotation.y = .9;
  return {
    ...sh, update(T) {
      idlePose(guard, T); guard.armR.rotation.x = -1.6; guard.armR.rotation.z = Math.sin(T * 9) * .4; guard.head.rotation.y = Math.sin(T * 10) * .3;
      idlePose(ava, T); ava.setFace(T > 27.6 ? 'tired' : 'shock'); if (T > 27.6) ava.head.rotation.x = .3;
      const k = ease(seg(T, 26.5, 28.8)); look(camera, lerp(-5, -4, k), lerp(5, 4.5, k), lerp(14, 11.5, k), .5, 3.8, 1.5);
      sh.focus(0, 0, 1);
      return { popups: P(T, 27.0, 'GROWN-UPS ONLY!', '#ff4040', .14, false) };
    }
  };
});

// ---------- 8. Museum heist (28.8 - 34.5) ----------
S(28.8, 34.5, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: .6, hemi: .8, shadowSize: 18 }); const { scene, camera } = sh;
  const ft = checkerTex('#3a3550', '#2a2540', 8); ft.repeat.set(3, 3); room(scene, 36, 26, 14, 0x40385a, new THREE.MeshStandardMaterial({ map: ft }));
  const ped = box(scene, 2, 3.4, 2, 0xdddddd, 0, 1.7, -3, .1);
  const glass = box(scene, 2.2, 2.4, 2.2, M(0xbfe6ff, { transparent: true, opacity: .25 }), 0, 4.6, -3, .05);
  const sk = shaker(scene, true); sk.position.set(0, 3.4, -3);
  const spot = new THREE.SpotLight(0xfff1c0, 260, 30, .35, .5); spot.position.set(0, 13, 0); spot.target.position.set(0, 3, -3); spot.castShadow = true; scene.add(spot); scene.add(spot.target);
  const plaque = sign('LAST PEPPER\nIN TOWN', 2.6, 1.1, '#c8963e', '#111111', { border: '#5a3a20' }); plaque.position.set(0, 2.2, -1.95); scene.add(plaque);
  [[-8, 'DINO'], [8, 'GOLD']].forEach(([x, t]) => { box(scene, 2, 3.4, 2, 0xcccccc, x, 1.7, -6, .1); const s = sign(t, 2.4, .8, '#c8963e', '#111'); s.position.set(x, 2.4, -4.95); scene.add(s); box(scene, 1.4, 1.4, 1.4, x < 0 ? 0x8a8a6a : 0xffcc33, x, 4.1, -6, .2); });
  const lasers = []; for (let i = 0; i < 4; i++) { const l = box(scene, 30, .08, .08, M(0xff2020, { emissive: 0xff0000, emissiveIntensity: 2 }), 0, .8 + i * 1.1, 4 - i * .3, .02); l.rotation.y = .15 * (i % 2 ? 1 : -1); lasers.push(l); }
  const ava = makeChar({ ...AVA, shirt: 0x5a3a8a, pants: 0x2a2a4a }); scene.add(ava.g); ava.g.scale.setScalar(.7);
  const mask = box(ava.head, 1.36, .35, 1.36, 0x111111, 0, .85, 0, .1);
  return {
    ...sh, update(T) {
      resetPose(ava); ava.setFace('determined');
      let x, z;
      if (T < 30.7) { x = -12; z = 9; ava.g.rotation.y = 0; ava.armR.rotation.x = -.4; ava.armR.rotation.z = 1.2; ava.setFace(T > 30.1 ? 'grin' : 'determined'); }
      else if (T < 32.1) { const u = seg(T, 30.7, 32.1); x = lerp(-12, -1.2, u); z = lerp(9, -.6, u) + Math.sin(u * 6) * .4; ava.g.rotation.y = 2.4; runPose(ava, T * 9, .5); ava.hips.position.y = 1.4; ava.hips.rotation.x = .5; }
      else { x = -1.2; z = -.6; ava.g.rotation.y = Math.PI * .9; ava.armR.rotation.x = -2.4 * ease(seg(T, 32.1, 32.4)); ava.setFace('grin'); }
      ava.g.position.set(x, 0, z);
      const grabbed = T > 32.4; glass.position.y = grabbed ? 4.6 + (T - 32.4) * 6 : 4.6;
      if (grabbed) { sk.position.set(x - .2, 3.0 + Math.min(1, (T - 32.4) * 3) * 1.2, z + .8); sk.rotation.z = Math.sin(T * 6) * .2; }
      lasers.forEach((l, i) => l.material.emissiveIntensity = 1.5 + Math.sin(T * 10 + i) * .5);
      if (T < 30.7) look(camera, -9, 4.5, 16, -12, 2.6, 9);
      else if (T < 32.1) look(camera, x + 5, 5, z + 8, x, 2.4, z - 1);
      else { const k = ease(seg(T, 32.1, 34.5)); look(camera, lerp(3.8, 3.5, k), lerp(5, 5.2, k), lerp(7.4, 6, k), lerp(-1.2, -.8, k), 3.4, -1.5); }
      sh.focus(0, 0, 0);
      const pop = []; if (T > 30.2 && T < 30.8) pop.push({ text: 'A PLAN...', color: '#ffffff', y: .14, t0: 30.2 }); if (T > 32.5) pop.push({ text: 'GOT IT!', color: '#ffd23a', y: .14, t0: 32.5, big: true });
      return { popups: pop, vignette: .6 };
    }
  };
});

// ---------- 9. Achoo! Ava is forty with a mustache (34.5 - 39.9) ----------
S(34.5, 39.9, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: .5, hemi: .6, shadowSize: 18 }); const { scene, camera } = sh;
  const ft = checkerTex('#3a3550', '#2a2540', 8); ft.repeat.set(3, 3); room(scene, 36, 26, 14, 0x40385a, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 2, 3.4, 2, 0xdddddd, 0, 1.7, -3, .1);
  const spot = new THREE.SpotLight(0xfff1c0, 300, 30, .5, .5); spot.position.set(0, 13, 4); spot.target.position.set(0, 3, 0); spot.castShadow = true; scene.add(spot); scene.add(spot.target);
  const kid = makeChar({ ...AVA, shirt: 0x5a3a8a, pants: 0x2a2a4a }); scene.add(kid.g); kid.g.scale.setScalar(.7);
  const adult = makeChar({ ...AVA, shirt: 0x5a3a8a, pants: 0x2a2a4a, hair: 'long', mustache: true, face: 'shock' }); scene.add(adult.g);
  const stache = box(adult.head, 1.0, .3, .12, 0x1a120c, 0, .45, .72, .06);
  const sk = shaker(scene, false); const puff = puffSys(scene, 24, 0xd8c8a8, .6);
  return {
    ...sh, update(T) {
      const ts = 34.75, after = T > ts + .12; kid.g.visible = !after; adult.g.visible = after;
      [kid, adult].forEach(c => { c.g.position.set(0, 0, 1); c.g.rotation.y = 0; });
      resetPose(kid); kid.armR.rotation.x = -1.4; sneezePose(kid, T - ts); kid.setFace('shock');
      resetPose(adult); adult.setFace(T > 37.7 ? 'shock' : 'grin');
      if (T < 37.7) { adult.armL.rotation.z = -.3; adult.armR.rotation.x = -1.2; }
      else { adult.armL.rotation.z = -1.3; adult.armR.rotation.z = 1.3; adult.hips.position.y = 2 + Math.sin(T * 12) * .05; }
      const hand = after ? (T > 37.7 ? new THREE.Vector3(3.1, 4.3, 1.3) : new THREE.Vector3(1.2, 3.6, 2.2)) : new THREE.Vector3(.85, 2.7, 2.0); sk.position.copy(hand);
      puff(T - ts, 0, 3.5, 2);
      if (T < 36.0) { look(camera, 0, 5.2, 13, 0, 3.6, 1, T < ts + .4 && T > ts ? .25 : 0, T); }
      else if (T < 37.7) { const k = ease(seg(T, 36, 37.7)); look(camera, lerp(5, 3, k), lerp(5, 5.5, k), lerp(14, 11, k), 0, 4, 1); }
      else { const k = ease(seg(T, 37.7, 39.9)); look(camera, lerp(1.5, .8, k), 5.4, lerp(9.5, 7.5, k), 0, 4.9, 1); }
      sh.focus(0, 0, 1);
      const pop = [...P(T, 34.6, 'ACHOO!', '#ffffff', .14, true, 1.4)]; if (T > 36.7 && T < 37.7) pop.push({ text: 'AGE: 40!', color: '#ffd23a', y: .25, t0: 36.7, big: true }); if (T > 37.8) pop.push({ text: 'A MUSTACHE?!', color: '#ff7aa8', y: .25, t0: 37.8 });
      return { popups: pop, flash: T > ts && T < ts + .15 ? .8 : 0, vignette: .4 };
    }
  };
});

// ---------- race world ----------
function raceWorld() {
  const sh = makeShell({ shadowSize: 30, sky: 0xa7dcff, fog: [140, 480] }); const { scene } = sh;
  ground(scene, 0x6cc35a, 1400);
  patch(scene, 0, 0, 1400, 14, 0x4a4f58, .02); for (let x = -600; x < 600; x += 10) patch(scene, x, 0, 4, .4, 0xffffff, .03);
  for (let x = -600; x < 600; x += 4) { patch(scene, x, 7.3, 2, .8, 0xe8503f, .025); patch(scene, x + 2, 7.3, 2, .8, 0xffffff, .025); patch(scene, x, -7.3, 2, .8, 0xe8503f, .025); patch(scene, x + 2, -7.3, 2, .8, 0xffffff, .025); }
  for (let i = 0; i < 40; i++) building(scene, -200 + i * 14, -30 - (i % 3) * 3, 12, 12 + (i * 5) % 14, 12, COLS[i % 7]);
  for (let i = 0; i < 30; i++) tree(scene, -190 + i * 15, -14, i % 3 ? 0x3fae4a : 0xf0a030, 1);
  // start line @ x=0, bakery @ 60, bridge @ 130, corner/mayor @ 200, finish @ 300
  const startG = new THREE.Group(); scene.add(startG); const ct = checkerTex('#ffffff', '#111111', 8); ct.repeat.set(1, 4);
  const sl = new THREE.Mesh(new THREE.PlaneGeometry(2, 14), new THREE.MeshStandardMaterial({ map: ct })); sl.rotation.x = -Math.PI / 2; sl.position.set(0, .04, 0); scene.add(sl);
  const fl = sl.clone(); fl.position.x = 300; scene.add(fl);
  [0, 300].forEach(x => { box(scene, .6, 10, .6, 0x333333, x, 5, 8.5, .05); box(scene, .6, 10, .6, 0x333333, x, 5, -8.5, .05); const s = sign(x ? 'FINISH' : 'START', 17, 2.4, '#111111', '#ffffff'); s.position.set(x, 10.5, 0); s.rotation.y = Math.PI / 2; scene.add(s); });
  const lights = new THREE.Group(); scene.add(lights); lights.position.set(-1, 7.4, 8.5); box(lights, .8, 3.2, .9, 0x222222, 0, 0, 0, .1);
  const bulbs = [0xff2020, 0xffc020, 0x20ff40].map((c, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.35, 12, 8), new THREE.MeshStandardMaterial({ color: 0x333333, emissive: c, emissiveIntensity: 0 })); m.position.set(-.45, 1 - i, 0); lights.add(m); return m; });
  building(scene, 60, -14, 14, 10, 8, 0xffe2b0); const bk = sign('BAKERY', 9, 2.2, '#c8963e'); bk.position.set(60, 8, -9.8); scene.add(bk);
  for (let i = 0; i < 5; i++) { const br = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 2, 10), M(0xd9a050)); br.rotation.z = Math.PI / 2; br.position.set(55 + i * 2.5, 1.2, -9); scene.add(br); }
  const water = patch(scene, 130, 0, 30, 200, 0x3aa0e8, .05); patch(scene, 130, 0, 30, 14, 0x3aa0e8, .06);
  const ramp1 = box(scene, 14, 1, 14, 0x9a6a3a, 121, 1.3, 0, .1); ramp1.rotation.z = .2; const ramp2 = box(scene, 14, 1, 14, 0x9a6a3a, 139, 1.3, 0, .1); ramp2.rotation.z = -.2;
  const crowd = []; for (let i = 0; i < 16; i++) { const c = randomChar('grin'); c.g.position.set(280 + i * 2.6, 0, 12 + (i % 2) * 2.5); c.g.rotation.y = Math.PI; scene.add(c.g); crowd.push(c); }
  box(scene, 44, 1.5, 6, 0xdddddd, 300, .75, 13.5, .1);
  return { sh, bulbs, crowd };
}
function avaCar(scene, which) {
  const car = raceCar(scene, 0xff5fa2, 8);
  const ava = makeChar({ ...AVA, hair: 'long', mustache: true, face: 'determined' }); box(ava.head, 1.0, .3, .12, 0x1a120c, 0, .45, .72, .06); helmet(ava); seatIn(car, ava, 1);
  const baby = makeChar({ ...AVA, hair: 'bald', face: 'grin' }); helmet(baby); seatIn(car, baby, .5); baby.g.position.y = 1.0;
  ava.g.visible = which !== 'baby'; baby.g.visible = which === 'baby';
  return { car, ava, baby };
}

// ---------- 10. Jumps into the car, green light (39.9 - 42.3) ----------
S(39.9, 42.3, () => {
  const W = raceWorld(); const sh = W.sh; const { scene, camera } = sh;
  const { car, ava } = avaCar(scene, 'adult'); car.position.set(-6, 0, 2.5);
  const mc = raceCar(scene, 0x6d2b8a, 1); mc.position.set(-6, 0, -3); const mayor = makeChar(MAYOR); seatIn(mc, mayor, 1);
  const runner = makeChar({ ...AVA, hair: 'long', face: 'determined' }); box(runner.head, 1.0, .3, .12, 0x1a120c, 0, .45, .72, .06); scene.add(runner.g);
  return {
    ...sh, update(T) {
      drivePose(mayor, T); mayor.setFace('grin');
      const inCar = T > 40.55; ava.g.visible = inCar; runner.g.visible = !inCar;
      if (!inCar) { const u = seg(T, 39.9, 40.55); runner.g.position.set(lerp(-12, -6.6, u), Math.sin(u * Math.PI) * 3, lerp(9, 2.5, u)); runner.g.rotation.y = 2.4; runPose(runner, T * 14, 1); }
      drivePose(ava, T); ava.setFace('determined');
      W.bulbs.forEach((b, i) => b.material.emissiveIntensity = i < 2 ? (T > 40.4 + i * .4 && T < 41.4 ? 2 : 0) : (T > 41.4 ? 3 : 0));
      const go = Math.max(0, T - 41.4); car.position.x = -6 + go * go * 14; mc.position.x = -6 + go * go * 11;
      if (T < 41.2) { const k = ease(seg(T, 39.9, 41.2)); look(camera, lerp(-18, -16, k), lerp(5, 4, k), lerp(14, 12, k), -6, 2.5, 2); }
      else { look(camera, -16, 6, 12, -2, 5, 4); }
      sh.focus(-4, 0, 2);
      return { popups: [...P(T, 40.1, 'JUMP IN!', '#ff5fa2', .14)].filter(() => T < 41.2).concat(P(T, 41.4, 'GREEN LIGHT!', '#3dd16b', .14, true)), speed: go > 0 ? .5 : 0 };
    }
  };
});

// ---------- 11-13. The race (42.3 - 47.6) ----------
function race(variant) {
  return () => {
    const W = raceWorld(); const sh = W.sh; const { scene, camera } = sh;
    const { car, ava } = avaCar(scene, 'adult');
    const mc = raceCar(scene, 0x6d2b8a, 1); const mayor = makeChar(MAYOR); seatIn(mc, mayor, 1);
    const others = [0x2f7bd8, 0xf0b23a].map((c, i) => { const o = raceCar(scene, c, 3 + i * 2); const d = randomChar('determined'); helmet(d, c); seatIn(o, d, 1); return { o, d }; });
    const smoke = puffSys(scene, 20, 0xdddddd, .7);
    return {
      ...sh, update(T) {
        drivePose(ava, T); drivePose(mayor, T); others.forEach(o => drivePose(o.d, T));
        let out = {};
        if (variant === 'bakery') {
          const u = seg(T, 42.3, 43.85); const x = lerp(48, 72, u); const z = Math.sin(u * Math.PI) * -3.5;
          car.position.set(x, 0, z + 2); car.rotation.y = Math.sin(u * Math.PI) * .6; mc.position.set(x - 14, 0, -3); others.forEach((o, i) => o.o.position.set(x - 22 - i * 7, 0, i ? 3 : -3));
          smoke(((T - 42.4) % .6) / .6, x - 3, 1, z + 2);
          ava.setFace('grin'); look(camera, 62, 4, 16, x, 2, -2, .04, T); sh.focus(x, 0, 0);
          out = { speed: .6, popups: P(T, 42.5, 'DRIFT!', '#ffd23a', .14, true) };
        } else if (variant === 'bridge') {
          const u = seg(T, 43.85, 45.0); const x = lerp(112, 150, u); const y = x < 114 ? 0 : x > 146 ? 0 : Math.sin(seg(x, 114, 146) * Math.PI) * 9;
          car.position.set(x, y + .5, 0); car.rotation.set(0, 0, x < 130 ? .15 : -.12); mc.position.set(x - 30, 0, -3); others.forEach((o, i) => o.o.position.set(x - 40 - i * 6, 0, i ? 3 : -3));
          ava.setFace('shock'); look(camera, 130, 3, 34, x, y + 2, 0); sh.focus(x, 0, 0);
          out = { speed: .4, popups: P(T, 44.0, 'FLYING!', '#7fd0ff', .14, true) };
        } else {
          const u = seg(T, 45.0, 47.6); const ax = lerp(190, 232, u), mx = lerp(196, 228, u);
          car.position.set(ax, 0, lerp(3, 0, ease(seg(T, 46.4, 47.3))) ); mc.position.set(mx, 0, -3); car.rotation.y = 0;
          others.forEach((o, i) => o.o.position.set(ax - 16 - i * 6, 0, i ? 3 : -3));
          mayor.setFace(T > 46.4 ? 'shock' : 'grin'); ava.setFace(T > 46.4 ? 'grin' : 'determined');
          const k = ease(u); look(camera, lerp(ax + 14, ax + 6, k), 5, lerp(19, 17, k), (ax + mx) / 2, 2.5, 0, .03, T); sh.focus(ax, 0, 0);
          out = { speed: .7, popups: [...P(T, 45.6, 'THE MAYOR!', '#9b6bd6', .14)].filter(() => T < 46.5).concat(P(T, 46.5, 'OVERTAKE!', '#ff5fa2', .14, true)) };
        }
        return out;
      }
    };
  };
}
S(42.3, 43.85, race('bakery'));
S(43.85, 45.0, race('bridge'));
S(45.0, 47.6, race('mayor'));

// ---------- 14. The flower (47.6 - 50.85) ----------
S(47.6, 50.85, () => {
  const W = raceWorld(); const sh = W.sh; const { scene, camera } = sh;
  const { car, ava } = avaCar(scene, 'adult');
  const fl = flowerMesh(scene); fl.scale.setScalar(1.4);
  return {
    ...sh, update(T) {
      drivePose(ava, T); const slow = .25; const x = 270 + (T - 47.6) * 4; car.position.set(x, 0, 0);
      W.crowd.forEach((c, i) => cheerPose(c, T + i));
      const head = new THREE.Vector3(x - .6 + .9, 4.4, 0);
      const u = seg(T, 47.9, 49.8); fl.position.set(lerp(head.x + 3, head.x + .1, u) + Math.sin(T * 3) * (1 - u) * 1.2, lerp(head.y + 6, head.y + .3, u), lerp(-2, 0, u)); fl.rotation.set(T * 2 * (1 - u), T * 3 * (1 - u), Math.sin(T * 4) * .5 * (1 - u));
      ava.setFace(T > 49.8 ? 'shock' : 'determined'); if (T > 49.8) { ava.head.rotation.x = -.25 * Math.min(1, (T - 49.8) * 3); }
      if (T < 48.9) look(camera, x + 16, 5, 10, x + 20, 4, 0);
      else { const k = ease(seg(T, 48.9, 50.85)); look(camera, lerp(x + 7, x + 4.5, k), 4.8, lerp(4, 2.5, k), head.x, head.y, 0); }
      sh.focus(x, 0, 0);
      const pop = []; if (T < 48.9 && T > 47.8) pop.push({ text: 'FINISH LINE!', color: '#ffffff', y: .14, t0: 47.8 }); if (T > 49.8) pop.push({ text: 'OH NO...', color: '#ff7aa8', y: .14, t0: 49.8, big: true });
      return { popups: pop, vignette: T > 49 ? .5 : 0 };
    }
  };
});

// ---------- 15. Achoo -> baby wins (50.85 - 55.15) ----------
S(50.85, 55.15, () => {
  const W = raceWorld(); const sh = W.sh; const { scene, camera } = sh;
  const { car, ava, baby } = avaCar(scene, 'adult');
  const mc = raceCar(scene, 0x6d2b8a, 1); const mayor = makeChar(MAYOR); seatIn(mc, mayor, 1);
  const puff = puffSys(scene, 24, 0xffffff, .7);
  return {
    ...sh, update(T) {
      const ts = 51.0, after = T > ts + .12; ava.g.visible = !after; baby.g.visible = after;
      drivePose(ava, T); sneezePose(ava, T - ts); ava.setFace('shock'); drivePose(baby, T); baby.setFace('grin'); baby.armL.rotation.x = baby.armR.rotation.x = -1.0;
      W.crowd.forEach((c, i) => { if (T > 54.2) cheerPose(c, T + i); else idlePose(c, T + i); c.setFace(T > 52.5 ? 'shock' : 'grin'); c.g.rotation.y = Math.PI; });
      let x; if (T < 52.6) { x = 286 + (T - 50.85) * 2; look(camera, x + 4, 4.6, 6, x + .2, 3.8, 0, T > ts && T < ts + .4 ? .3 : 0, T); }
      else { const u = seg(T, 52.6, 55.15); x = lerp(286, 312, u); look(camera, 302, 4, -17, x, 2.5, 0); }
      car.position.set(x, 0, 0); mc.position.set(x - 6, 0, -3.5); drivePose(mayor, T); mayor.setFace('angry');
      puff(T - ts, x + .4, 4, 0);
      sh.focus(x, 0, 0);
      const pop = [...P(T, 50.9, 'ACHOO!', '#ffffff', .14, true, 1.4)].filter(() => T < 52.6); if (T > 52.6 && T < 54.2) pop.push({ text: 'A BABY?!', color: '#ffd23a', y: .14, t0: 52.6, big: true }); if (T > 54.2) pop.push({ text: 'WINNER!', color: '#3dd16b', y: .14, t0: 54.2, big: true });
      return { popups: pop, flash: T > ts && T < ts + .15 ? .8 : 0 };
    }
  };
});

// ---------- 16. Crowd + trophy (55.15 - 59.2) ----------
S(55.15, 59.2, () => {
  const sh = makeShell({ shadowSize: 25, sky: 0xa7dcff }); const { scene, camera } = sh;
  ground(scene, 0x6cc35a, 600);
  [[0, 3, 0xffcc33], [-4.2, 2, 0xc0c0c0], [4.2, 1.4, 0xcd7f32]].forEach(([x, h, c]) => { box(scene, 4, h, 4, c, x, h / 2, 0, .1); });
  const baby = makeChar({ ...AVA, hair: 'bald', face: 'grin' }); helmet(baby); scene.add(baby.g); baby.g.scale.setScalar(.5); baby.g.position.set(0, 3, 0);
  const tr = trophy(scene); tr.scale.setScalar(.8);
  const mayor = makeChar(MAYOR); scene.add(mayor.g); mayor.g.position.set(3, 0, 3.5); mayor.g.rotation.y = -.7;
  const crowd = []; for (let i = 0; i < 14; i++) { const c = randomChar('grin'); c.g.position.set(-13 + (i % 7) * 4.3, 0, 8 + Math.floor(i / 7) * 3.5); c.g.rotation.y = Math.PI; scene.add(c.g); crowd.push(c); }
  const conf = confettiSystem(scene, 60, new THREE.Vector3(0, 6, 2));
  const banner = sign('CHAMPION!', 10, 2.2, '#ffd23a', '#111111'); banner.position.set(0, 11, -4); scene.add(banner);
  return {
    ...sh, update(T) {
      crowd.forEach((c, i) => { cheerPose(c, T + i * .3); c.g.rotation.y = Math.PI; });
      resetPose(baby); const got = T > 57.8; baby.armL.rotation.z = -2.6 + Math.sin(T * 12) * .2; baby.armR.rotation.z = 2.6 - Math.sin(T * 12) * .2; baby.hips.position.y = 2 + Math.abs(Math.sin(T * 10)) * .5;
      resetPose(mayor); mayor.setFace(got ? 'angry' : 'grin');
      if (!got) { const u = ease(seg(T, 56.9, 57.8)); tr.position.set(lerp(1.8, .2, u), lerp(4.4, 6.0, u), lerp(2.6, .4, u)); mayor.armL.rotation.x = -1.4; }
      else { tr.position.set(0, 6.4 + Math.abs(Math.sin(T * 10)) * .5, .3); }
      conf(T - 55.4);
      if (T < 57.3) { const k = ease(seg(T, 55.15, 57.3)); look(camera, lerp(-8, -4, k), lerp(9, 7, k), lerp(26, 18, k), 0, 4, 2); }
      else { const k = ease(seg(T, 57.3, 59.2)); look(camera, lerp(2, 1, k), 6.2, lerp(7.2, 6.4, k), 0, 5.5, 0); }
      sh.focus(0, 0, 2);
      const pop = []; if (T > 55.5 && T < 57.3) pop.push({ text: 'THE CROWD GOES WILD!', color: '#ffd23a', y: .14, t0: 55.5 }); if (T > 57.8) pop.push({ text: 'BABY CHAMPION!', color: '#ffcc33', y: .14, t0: 57.8, big: true });
      return { popups: pop };
    }
  };
});

// ---------- 17. The mayor wants the pepper (59.2 - 62.0) ----------
S(59.2, 62.0, () => {
  const sh = makeShell({ sky: 0x1a1530, fog: null, sun: .4, hemi: .45, shadowSize: 15 }); const { scene, camera } = sh;
  ground(scene, 0x3a3a48, 300); for (let i = 0; i < 6; i++) building(scene, -30 + i * 12, -14, 11, 16, 10, 0x4a4060);
  const mayor = makeChar({ ...MAYOR, face: 'grin' }); scene.add(mayor.g); mayor.g.position.set(-2.5, 0, 2); mayor.g.rotation.y = .7;
  const sk = shaker(scene, true); sk.position.set(3, 3.2, 1.5); box(scene, 1.6, 3.2, 1.6, 0x555566, 3, 1.6, 1.5, .1);
  const eyes = new THREE.PointLight(0xff4060, 20, 10); eyes.position.set(-2, 6, 4); scene.add(eyes);
  return {
    ...sh, update(T) {
      resetPose(mayor); mayor.armL.rotation.x = mayor.armR.rotation.x = -.8; mayor.armL.rotation.z = .6; mayor.armR.rotation.z = -.6;
      const tap = Math.sin(T * 14) * .15; mayor.armL.rotation.y = tap; mayor.armR.rotation.y = -tap;
      mayor.g.position.x = lerp(-2.5, -.6, ease(seg(T, 59.5, 61.5))); sk.rotation.y = T;
      const k = ease(seg(T, 59.2, 62.0)); look(camera, lerp(-6, -5.5, k), lerp(3.5, 4.4, k), lerp(12, 8.5, k), 0, 4, 1.8);
      sh.focus(0, 0, 1);
      return { popups: P(T, 60.2, 'THE MAYOR WANTS IT!', '#ff4060', .14), vignette: .7 };
    }
  };
});

// ---------- 18. End (62.0 - 67.0) ----------
S(62.0, TOTAL, () => {
  const sh = street({ shadow: 30 }); const { scene, camera } = sh;
  const ava = makeChar(AVA); scene.add(ava.g); ava.g.scale.setScalar(.7); ava.g.position.set(-2.2, 0, 3);
  const baby = makeChar({ ...AVA, hair: 'bald', face: 'grin' }); helmet(baby); scene.add(baby.g); baby.g.scale.setScalar(.45); baby.g.position.set(2.2, 0, 3);
  const adult = makeChar({ ...AVA, hair: 'long', face: 'grin' }); box(adult.head, 1.0, .3, .12, 0x1a120c, 0, .45, .72, .06); scene.add(adult.g); adult.g.position.set(0, 0, 0);
  const sk = shaker(scene, true); sk.position.set(0, 9, 2);
  return {
    ...sh, update(T) {
      cheerPose(ava, T); cheerPose(baby, T + .5); idlePose(adult, T); adult.armR.rotation.z = 2.5 + Math.sin(T * 8) * .3; sk.rotation.y = T * 2; sk.position.y = 9 + Math.sin(T * 2) * .4;
      const k = ease(seg(T, 62.0, TOTAL)); look(camera, lerp(0, 0, k), lerp(6, 9, k), lerp(16, 24, k), 0, 4.5, 1);
      sh.focus(0, 0, 1);
      return { endcard: T - 63.9, popups: T < 63.9 ? [{ text: 'WOULD YOU SNEEZE?', color: '#ffd23a', y: .14, t0: 62.05 }] : [] };
    }
  };
});
