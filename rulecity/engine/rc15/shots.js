// RC15 – In a town where it rains money once a year (English, timed to rc15/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, checkerTex, picture } from '../kit.js';

export const TOTAL = 64.4;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });
const P = (T, t0, text, color, y = .14, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const LILY = { skin: SKINS.tan, shirt: 0xff5fa2, pants: 0x2f3b8a, hair: 'long', hairColor: 0x3a2214, shoes: 0xffffff, face: 'grin' };
const MAYOR = { skin: SKINS.light, shirt: 0x2b2b2b, sleeve: 0x2b2b2b, pants: 0x1b1b1b, tie: 0xd6332f, hair: 'side', hairColor: 0xcccccc, mustache: true, face: 'neutral' };
const BCOLS = [0xf6c28b, 0x8fc8ff, 0xf29fb5, 0xb7e08a, 0xffe08a, 0xc9b3ff, 0xff9f80];

// ---------- helpers ----------
const billTex = canvasTex(128, 64, g => { g.fillStyle = '#7fc97a'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#2f7a3a'; g.lineWidth = 6; g.strokeRect(4, 4, 120, 56); g.fillStyle = '#2f7a3a'; g.beginPath(); g.arc(64, 32, 18, 0, 7); g.fill(); g.fillStyle = '#d8f8c8'; g.font = `700 30px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 64, 33); g.fillStyle = '#2f7a3a'; g.font = `700 16px ${FONT}`; g.fillText('100', 22, 18); g.fillText('100', 106, 48); });
const billMat = new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide, roughness: .8 });
const billGeo = new THREE.PlaneGeometry(1.2, .6);
function bill(parent) { const m = new THREE.Mesh(billGeo, billMat); m.castShadow = true; parent.add(m); return m; }
function moneyRain(scene, n = 70, seed = 3) {
  const r = rng(seed); const ps = []; for (let i = 0; i < n; i++) ps.push({ m: bill(scene), x: r(), z: r(), o: r(), s: .5 + r(), sp: 2 + r() * 2 });
  return (T, cx, cz, w = 40, d = 30, top = 26, on = 1) => ps.forEach((p, i) => { p.m.visible = on > 0 && i < n * on; const u = (T * p.sp / top * 4 + p.o) % 1; p.m.position.set(cx + (p.x - .5) * w + Math.sin(T * 2 + i) * .8, top * (1 - u), cz + (p.z - .5) * d); p.m.rotation.set(T * p.s * 3 + i, T * p.s * 2, Math.sin(T * 3 + i) * .8); });
}
function coin(parent) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .1, 16), M(0xffd23a, { metalness: .6, roughness: .3 })); m.rotation.x = Math.PI / 2; m.castShadow = true; parent.add(m); return m; }
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xbfe6ff, fog: [150, 480], shadowSize: o.shadow ?? 40 }); const { scene } = sh;
  ground(scene, 0xe0d6c2, 1200); patch(scene, 0, 12, 1200, 9, 0x5f6673, .02);
  for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -10, 11.5, 12 + (i * 5) % 10, 10, BCOLS[i % 7]);
  for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 46, 13, 12 + (i * 3) % 8, 10, BCOLS[(i + 2) % 7]);
  [-30, -6, 18, 42].forEach(x => tree(scene, x, -1.5, 0x6fcf4a, .9));
  return { sh, scene };
}
function umbrella(parent, col) {
  const g = new THREE.Group(); parent.add(g);
  const c = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.4, 8, 1, true), M(col, { side: THREE.DoubleSide, flatShading: true })); c.rotation.x = Math.PI; c.position.y = .7; c.castShadow = true; g.add(c);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.4, 6), M(0x333333)); h.position.y = -.6; g.add(h);
  return g;
}
function bucket(parent) {
  const g = new THREE.Group(); parent.add(g);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.75, .55, 1.1, 14, 1, true), M(0x9aa0a8, { side: THREE.DoubleSide, metalness: .4, roughness: .4 })); b.castShadow = true; g.add(b);
  const bt = new THREE.Mesh(new THREE.CircleGeometry(.55, 14), M(0x7a8088)); bt.rotation.x = -Math.PI / 2; bt.position.y = -.5; g.add(bt);
  const fill = new THREE.Mesh(new THREE.CircleGeometry(.6, 14), M(0x7fc97a)); fill.rotation.x = -Math.PI / 2; fill.position.y = .2; g.add(fill); g.userData.fill = fill;
  return g;
}
function granny(parent, col) { const c = makeChar({ skin: pick([SKINS.light, SKINS.brown, SKINS.pale, SKINS.dark]), shirt: col, pants: 0x4a4a5a, dress: col, hair: 'bun', hairColor: 0xdcdcdc, glasses: false, face: 'grin', shoes: 0x3a2a20 }); parent.add(c.g); return c; }
function trampoline(parent) {
  const g = new THREE.Group(); parent.add(g);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, .18, 8, 24), M(0x2f7bd8)); ring.rotation.x = Math.PI / 2; ring.position.y = 1.4; g.add(ring);
  const mat = new THREE.Mesh(new THREE.CircleGeometry(2.3, 24), M(0x222222)); mat.rotation.x = -Math.PI / 2; mat.position.y = 1.38; g.add(mat); g.userData.mat = mat;
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; box(g, .15, 1.4, .15, 0x888888, Math.cos(a) * 2.3, .7, Math.sin(a) * 2.3, .03); }
  return g;
}
function dog(parent, col = 0xc8955a) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 2.4, 1.1, 1.1, col, 0, 1.6, 0, .3);
  const head = new THREE.Group(); head.position.set(1.4, 2.4, 0); g.add(head); box(head, 1.0, 1.0, 1.0, col, 0, 0, 0, .3); box(head, .6, .45, .6, 0xf2e0c8, .6, -.2, 0, .15); box(head, .2, .2, .25, 0x111111, .92, -.05, 0, .05);
  [-.3, .3].forEach(z => { box(head, .1, .18, .18, 0x111111, .5, .2, z, .04); box(head, .25, .6, .2, 0x6a4a2a, -.2, .35, z * 1.8, .08); });
  const legs = [[.8, .35], [.8, -.35], [-.8, .35], [-.8, -.35]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 1.1, z); g.add(l); box(l, .35, 1.1, .35, col, 0, -.55, 0, .08); return l; });
  const tail = box(g, .2, .9, .2, col, -1.3, 2.3, 0, .06); tail.rotation.z = .7;
  g.userData = { head, legs, tail };
  return g;
}
function bank(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, 22, 1, 10, 0xe8e2d4, 0, .5, 1, .05); box(g, 20, 11, 8, 0xf2eee4, 0, 6.5, -1, .05);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.55, .6, 9, 12), M(0xffffff)); c.position.set(-8 + i * 3.2, 5.5, 4.2); c.castShadow = true; g.add(c); }
  box(g, 21, 1.2, 9, 0xe8e2d4, 0, 10.6, 0, .05);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0, 12, 4, 3, 1), M(0xf2eee4)); ped.rotation.set(Math.PI / 2, 0, 0); ped.scale.set(1, .35, 1); ped.position.set(0, 12.8, 3); ped.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(12.5, 4, 4), M(0xd8d0c0)); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .45); roof.position.set(0, 13.2, 0); roof.castShadow = true; g.add(roof);
  const s = sign('BANK', 8, 2, '#1b2a6b', '#ffd23a'); s.position.set(0, 10.6, 4.6); g.add(s);
  box(g, 4, 6, .3, 0x5a3a20, 0, 4, 3.2, .05);
  const cl = sign('CLOSED', 3.6, 1.2, '#e8403a', '#ffffff'); cl.position.set(0, 4.8, 3.45); g.add(cl);
  return g;
}
function vacuumPack(c) {
  const tank = new THREE.Group(); tank.position.set(0, 1.2, -1.3); c.hips.add(tank);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 2.8, 16), M(0xffd23a, { metalness: .3, roughness: .4 })); t.castShadow = true; tank.add(t);
  [-1, 1].forEach(s => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .2, 16), M(0x333333)); b.position.y = s * 1.3; tank.add(b); });
  const lightM = new THREE.MeshBasicMaterial({ color: 0x444444 }); const lt = new THREE.Mesh(new THREE.SphereGeometry(.25, 10, 8), lightM); lt.position.set(0, 1.55, 0); tank.add(lt);
  const s = sign('3000', 1.2, .5, '#e8403a', '#ffffff'); s.position.set(0, .2, -.92); s.rotation.y = Math.PI; tank.add(s);
  const noz = new THREE.Group(); noz.position.set(0, -1.9, 0); c.armR.add(noz);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(.25, .7, 1.4, 14), M(0x333333)); cone.position.y = -.6; noz.add(cone);
  const hose = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), M(0x555555)); c.g.parent ? c.g.parent.add(m) : null; hose.push(m); }
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    tank, noz, lightM, attach(scene) { hose.forEach(m => scene.add(m)); },
    update(on) {
      lightM.color.setHex(on ? 0x3dff6a : 0x444444);
      c.g.updateMatrixWorld(true); tank.localToWorld(a.set(0, 1.4, 0)); noz.localToWorld(b.set(0, 0, 0));
      hose.forEach((m, i) => { const u = (i + .5) / hose.length; m.position.lerpVectors(a, b, u); m.position.y -= Math.sin(u * Math.PI) * .6 * c.g.scale.x; m.scale.setScalar(c.g.scale.x); });
    }
  };
}
function cloudBlob(parent, s = 1, seed = 1) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s); const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true });
  const r = rng(seed); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + r() * 2, 1), mat); m.position.set((r() - .5) * 10, (r() - .3) * 2.5, (r() - .5) * 4); g.add(m); }
  g.userData.mat = mat; return g;
}
function clockTower(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, 8, 28, 8, 0xd9b48a, 0, 14, 0, .2); box(g, 9, 1, 9, 0x8a5a3a, 0, 28.5, 0, .1);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.4, 6, 4), M(0x2f5f8a)); roof.rotation.y = Math.PI / 4; roof.position.y = 32; roof.castShadow = true; g.add(roof);
  const ft = canvasTex(256, 256, gg => { gg.fillStyle = '#fffbe8'; gg.beginPath(); gg.arc(128, 128, 120, 0, 7); gg.fill(); gg.lineWidth = 10; gg.strokeStyle = '#3a2a1a'; gg.stroke(); gg.fillStyle = '#3a2a1a'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; gg.fillRect(128 + Math.sin(a) * 100 - 5, 128 - Math.cos(a) * 100 - 5, 10, 10); } gg.font = `700 36px ${FONT}`; gg.textAlign = 'center'; gg.fillText('XII', 128, 60); });
  const face = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshStandardMaterial({ map: ft })); face.position.set(0, 22, 4.06); g.add(face);
  const hh = new THREE.Group(); hh.position.set(0, 22, 4.2); g.add(hh); box(hh, .35, 1.8, .12, 0x1a1a1a, 0, .8, 0, .04);
  const mh = new THREE.Group(); mh.position.set(0, 22, 4.3); g.add(mh); box(mh, .25, 2.7, .12, 0x1a1a1a, 0, 1.25, 0, .04);
  return { g, hh, mh };
}
function gull(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.4, .5, .5, 0xffffff, 0, 0, 0, .2); box(g, .4, .15, .2, 0xffb030, .85, 0, 0, .05); box(g, .1, .1, .1, 0x111111, .55, .12, .2, .02); box(g, .1, .1, .1, 0x111111, .55, .12, -.2, .02);
  const wl = new THREE.Group(); g.add(wl); box(wl, .6, .08, 1.4, 0xe8e8e8, 0, 0, .7, .04);
  const wr = new THREE.Group(); g.add(wr); box(wr, .6, .08, 1.4, 0xe8e8e8, 0, 0, -.7, .04);
  g.userData.flap = (T) => { wl.rotation.x = -Math.sin(T * 22) * .8; wr.rotation.x = Math.sin(T * 22) * .8; };
  return g;
}
function flyPose(c, T) { resetPose(c); c.hips.rotation.x = 1.25; c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; c.legL.rotation.x = .2 + Math.sin(T * 14) * .2; c.legR.rotation.x = .2 - Math.sin(T * 14) * .2; c.head.rotation.x = -.9; }
function trail(scene, n = 14) {
  const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .75, flatShading: true })); scene.add(m); ps.push(m); }
  return (posAt, T, on = true) => ps.forEach((m, i) => { const a = i * .05; const p = posAt(T - a); m.visible = on; m.position.copy(p); m.scale.setScalar(.6 + i * .15); m.material.opacity = .75 * (1 - i / n); });
}
function skyShell(o = {}) { const sh = makeShell({ sky: o.sky ?? 0x9fd6ff, fog: o.fog ?? [200, 700], sun: o.sun ?? 2.4, hemi: 1.3, shadowSize: o.shadow ?? 60 }); return sh; }
function cloudInterior() {
  const sh = makeShell({ sky: 0xdff5dc, fog: [18, 90], sun: 1.6, hemi: 1.6, shadowSize: 25 }); const { scene } = sh;
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 1, 32), M(0xf4fff2, { flatShading: true })); fl.position.y = -.5; fl.receiveShadow = true; scene.add(fl);
  const r = rng(5); for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(3 + r() * 4, 1), M(0xe8fbe4, { flatShading: true })); const a = r() * Math.PI * 2; m.position.set(Math.cos(a) * (22 + r() * 10), r() * 6, Math.sin(a) * (22 + r() * 10) - 6); scene.add(m); }
  return { sh, scene };
}
function printer(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 12, 9, 6, 0x4a5568, 0, 4.5, 0, .3); box(g, 12.4, 1, 6.4, 0x2d3748, 0, 9.3, 0, .1);
  const gears = []; [[-3.5, 6.5], [0, 7.2], [3.5, 6.5]].forEach(([x, y], i) => { const gr = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, .4, 10), M(0xffd23a, { metalness: .5, roughness: .4 })); gr.rotation.x = Math.PI / 2; gr.position.set(x, y, 3.1); g.add(gr); gears.push(gr); });
  const lights = [0xff3b30, 0x3dff6a, 0xffd23a, 0x7fd0ff].map((c, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), new THREE.MeshBasicMaterial({ color: c })); m.position.set(-4.5 + i * 3, 3.2, 3.1); g.add(m); return m; });
  box(g, 5, .4, 4, 0x2d3748, 0, 1.6, 4.4, .05); // output tray
  const s = sign('MONEY 9000', 6, 1.3, '#1a202c', '#7fc97a'); s.position.set(0, 8.6, 3.15); g.add(s);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 14, 12), M(0x718096)); pipe.position.set(-4.5, 16, -1); g.add(pipe);
  g.userData = { gears, lights };
  return g;
}

// ---------- 1. Hook: money rain (0 - 4.85) ----------
S(0, 4.85, () => {
  const { sh, scene } = town(); const camera = sh.camera;
  const rain = moneyRain(scene, 90);
  const ppl = []; const r = rng(4); for (let i = 0; i < 9; i++) { const c = randomChar('grin'); c.g.position.set(-12 + i * 3 + r(), 0, 4 + r() * 6); c.g.rotation.y = (r() - .5) * .8; scene.add(c.g); ppl.push(c); }
  const office = sign('OFFICE\nCLOSED', 4.5, 2.6, '#ffffff', '#e8403a', { border: '#e8403a' }); office.position.set(8, 3.4, -4.6); scene.add(office); box(scene, .3, 3, .3, 0x666666, 8, 1.5, -4.6, .05);
  return {
    ...sh, update(T) {
      rain(T, 0, 6, 46, 26, 26);
      ppl.forEach((c, i) => { cheerPose(c, T + i * .4); c.setFace(i % 2 ? 'grin' : 'happy'); });
      const k = ease(seg(T, 0, 4.85)); look(camera, lerp(-3, 5, k), lerp(9, 5, k), lerp(30, 24, k), lerp(-2, 4, k), lerp(8, 4, k), 4);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, .3, 'MONEY RAIN!', '#7fe08a', .13, true, 2.6), ...P(T, 3.0, 'NO WORK TODAY', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 2. Umbrellas upside down (4.85 - 7.98) ----------
S(4.85, 7.98, () => {
  const { sh, scene } = town({ shadow: 30 }); const camera = sh.camera;
  const rain = moneyRain(scene, 70, 7);
  const ppl = []; for (let i = 0; i < 7; i++) { const c = randomChar('happy'); c.g.position.set(-15 + i * 5, 0, 7 + (i % 2) * 2); scene.add(c.g); const u = umbrella(c.armR, [0xff5fa2, 0x7fd0ff, 0xffd23a, 0xb8a8ff, 0xff7f50][i % 5]); u.position.set(0, -1.9, 0); u.rotation.x = Math.PI; ppl.push({ c, u }); }
  return {
    ...sh, update(T) {
      rain(T, 0, 8, 40, 16, 24);
      ppl.forEach(({ c, u }, i) => { idlePose(c, T + i); c.armR.rotation.x = Math.PI; c.armR.rotation.z = .1; u.rotation.set(Math.PI + Math.sin(T * 3 + i) * .1, T + i, 0); c.head.rotation.x = -.5; c.setFace(i % 2 ? 'grin' : 'happy'); });
      const k = ease(seg(T, 4.85, 7.98)); look(camera, lerp(-14, 10, k), 10, 26, lerp(-12, 10, k), 5.5, 8);
      sh.focus(0, 0, 8);
      return { popups: [...P(T, 5.0, 'UMBRELLAS...', '#ffffff', .13, true, 1.8), ...P(T, 6.85, 'UPSIDE DOWN!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 3. Grandmas bring buckets (7.98 - 9.42) ----------
S(7.98, 9.42, () => {
  const { sh, scene } = town({ shadow: 25 }); const camera = sh.camera;
  const rain = moneyRain(scene, 60, 9);
  const gs = [0xb8a8ff, 0xff9a7a, 0x8fc8ff].map((col, i) => { const c = granny(scene, col); c.g.position.set(-5 + i * 5, 0, 8); const b = bucket(scene); return { c, b }; });
  return {
    ...sh, update(T) {
      rain(T, 0, 8, 30, 14, 22);
      gs.forEach(({ c, b }, i) => { idlePose(c, T + i); c.armL.rotation.x = -2.9; c.armR.rotation.x = -2.9; c.armL.rotation.z = .35; c.armR.rotation.z = -.35; c.hips.position.y = 2 + Math.abs(Math.sin(T * 7 + i)) * .2; b.position.set(c.g.position.x, 8.4 + c.hips.position.y - 2, 8.3); b.userData.fill.position.y = -.4 + seg(T, 7.98, 9.4) * .8; });
      const k = ease(seg(T, 7.98, 9.42)); look(camera, lerp(-3, 3, k), lerp(4.5, 5, k), lerp(30, 28, k), 0, 5.8, 8);
      sh.focus(0, 0, 8);
      return { popups: [...P(T, 8.15, 'BUCKETS!', '#b8a8ff', .13, true)] };
    }
  };
});

// ---------- 4. Kids bring trampolines (9.42 - 10.84) ----------
S(9.42, 10.84, () => {
  const { sh, scene } = town({ shadow: 30 }); const camera = sh.camera;
  const rain = moneyRain(scene, 60, 11);
  const ks = [-7, 0, 7].map((x, i) => { const t = trampoline(scene); t.position.set(x, 0, 6); const c = makeChar({ skin: [SKINS.light, SKINS.dark, SKINS.brown][i], shirt: [0x3dd16b, 0xffd23a, 0x2f7bd8][i], pants: 0x23314d, hair: ['spiky', 'curly', 'side'][i], hairColor: 0x2a1d14, face: 'grin' }); c.g.scale.setScalar(.75); scene.add(c.g); return { t, c, x }; });
  return {
    ...sh, update(T) {
      rain(T, 0, 6, 34, 14, 26);
      ks.forEach(({ t, c, x }, i) => { const ph = (T * 1.6 + i * .33) % 1; const y = 1.4 + Math.sin(ph * Math.PI) * 7; c.g.position.set(x, y, 6); cheerPose(c, T + i); c.legL.rotation.x = -.3; c.legR.rotation.x = .3; t.userData.mat.position.y = 1.38 - (ph < .08 || ph > .92 ? .35 : 0); });
      const k = ease(seg(T, 9.42, 10.84)); look(camera, lerp(2, -2, k), lerp(4, 6, k), lerp(24, 22, k), 0, 6, 6);
      sh.focus(0, 0, 6);
      return { popups: [...P(T, 9.6, 'TRAMPOLINES!', '#7fd0ff', .13, true)] };
    }
  };
});

// ---------- 5. Dogs catch coins (10.84 - 13.16) ----------
S(10.84, 13.16, () => {
  const { sh, scene } = town({ shadow: 25 }); const camera = sh.camera;
  const ds = [[-4, 0xc8955a], [1, 0xffffff], [6, 0x5a3a2a]].map(([x, col], i) => { const d = dog(scene, col); d.position.set(x, 0, 8); d.rotation.y = i % 2 ? .3 : -.2; const c = coin(scene); return { d, c, x, i }; });
  const rain = moneyRain(scene, 40, 13);
  return {
    ...sh, update(T) {
      rain(T, 0, 2, 40, 10, 24);
      ds.forEach(({ d, c, x, i }) => { const ph = (T * .9 + i * .3) % 1; const y = Math.max(0, Math.sin(ph * Math.PI * 2)) * 3.5; d.position.y = y; d.userData.legs.forEach((l, j) => l.rotation.z = y > 0 ? (j < 2 ? -.8 : .8) : 0); d.userData.head.rotation.z = .4; d.userData.tail.rotation.z = .7 + Math.sin(T * 20) * .4;
        const caught = ph > .25 && ph < .5; c.position.set(x + 1.6 * Math.cos(d.rotation.y), caught ? y + 2.6 : lerp(14, y + 2.6, clamp(ph / .25)), 8); c.rotation.z = T * 8; c.visible = ph < .5; });
      const k = ease(seg(T, 10.84, 13.16)); look(camera, lerp(-3, 3, k), 4, lerp(20, 17, k), 1, 3.5, 8);
      sh.focus(0, 0, 8);
      return { popups: [...P(T, 11.0, 'DOGS TOO!', '#ffd23a', .13, true, 1.3), ...P(T, 12.4, 'GOOD BOY!', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 6. Bank closes, manager outside (13.16 - 16.86) ----------
S(13.16, 16.86, () => {
  const { sh, scene } = town({ shadow: 35 }); const camera = sh.camera;
  bank(scene, 0, -6);
  const rain = moneyRain(scene, 60, 17);
  const mg = makeChar({ skin: SKINS.brown, shirt: 0x34495e, sleeve: 0x34495e, pants: 0x23314d, tie: 0xffd23a, hair: 'bald', glasses: false, face: 'grin', mustache: true }); mg.g.position.set(3, 0, 8); scene.add(mg.g);
  const net = new THREE.Group(); mg.armR.add(net); net.position.set(0, -1.9, 0); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 4, 6), M(0x8a5a3a)); pole.position.y = -2; net.add(pole);
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(1, .08, 6, 18), M(0xdddddd)); hoop.position.y = -4.6; net.add(hoop); const bag = new THREE.Mesh(new THREE.ConeGeometry(.95, 1.6, 12, 1, true), M(0xffffff, { transparent: true, opacity: .6, side: THREE.DoubleSide })); bag.position.y = -4.6 + .8; bag.rotation.x = Math.PI; net.add(bag);
  return {
    ...sh, update(T) {
      rain(T, 0, 8, 40, 16, 26);
      idlePose(mg, T); mg.armR.rotation.x = Math.PI - .2 + Math.sin(T * 5) * .5; mg.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .15; mg.head.rotation.x = -.3; mg.g.position.x = 3 + Math.sin(T * 2) * 1.5;
      let cp; if (T < 15.4) { const k = ease(seg(T, 13.16, 15.4)); cp = [lerp(-6, 0, k), lerp(8, 8, k), lerp(40, 34, k), 0, 8, -2]; }
      else { const k = ease(seg(T, 15.4, 16.86)); cp = [lerp(6, 5, k), 6, lerp(22, 19, k), 3, 5, 8]; }
      look(camera, ...cp); sh.focus(0, 0, 4);
      return { popups: [...P(T, 13.6, 'BANK CLOSED', '#e8403a', .13, true, 1.8), ...P(T, 15.5, 'MANAGER TOO!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 7. Lily, best plan ever (16.86 - 20.3) ----------
S(16.86, 20.3, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.4, hemi: 1.3, shadowSize: 14 }); const { scene, camera } = sh;
  const ft = checkerTex('#9aa0a8', '#8a9098', 8); ft.repeat.set(3, 3); room(scene, 28, 22, 12, 0xc8d8e8, new THREE.MeshStandardMaterial({ map: ft }));
  box(scene, 12, .4, 3, 0x8a5a3a, -4, 3.2, -9.5, .05); box(scene, 1.5, 1, 1, 0xe8403a, -8, 3.9, -9.5, .1); box(scene, 1, 1.4, 1, 0x2f7bd8, -6, 4.1, -9.5, .1);
  const plan = canvasTex(256, 200, g => { g.fillStyle = '#2f5fc8'; g.fillRect(0, 0, 256, 200); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(20, 50, 60, 100); g.beginPath(); g.moveTo(80, 70); g.quadraticCurveTo(160, 40, 200, 90); g.stroke(); g.beginPath(); g.moveTo(190, 90); g.lineTo(230, 70); g.lineTo(230, 110); g.closePath(); g.stroke(); g.fillStyle = '#fff'; g.font = `700 26px ${FONT}`; g.textAlign = 'center'; g.fillText('PLAN: $$$', 128, 34); g.fillText('$$$$', 128, 185); });
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.7), new THREE.MeshStandardMaterial({ map: plan })); pm.position.set(3.5, 6.5, -10.9); scene.add(pm);
  const lily = makeChar(LILY); lily.g.position.set(0, 0, -3); scene.add(lily.g);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.6, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff080 })); scene.add(bulb);
  return {
    ...sh, update(T) {
      idlePose(lily, T); const think = T < 18.9; lily.armR.rotation.x = think ? -2.4 : -1.2; lily.armR.rotation.z = think ? -.5 : .2; lily.setFace(think ? 'neutral' : 'grin'); lily.head.rotation.z = think ? .15 : 0;
      if (!think) { lily.armL.rotation.z = -2.6; lily.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .2; }
      bulb.visible = !think; bulb.position.set(0, 8.2 + Math.sin(T * 6) * .2, -3); bulb.scale.setScalar(easeOut(seg(T, 18.9, 19.2)) + .01);
      const k = ease(seg(T, 16.86, 20.3)); look(camera, lerp(-4, 0, k), lerp(5, 5.2, k), lerp(14, 10, k), 0, 4.8, -4);
      sh.focus(0, 0, -3);
      return { popups: [...P(T, 17.9, 'LILY', '#ff5fa2', .13, true, 1.0), ...P(T, 19.0, 'BEST PLAN EVER', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 8. Giant vacuum on her back (20.3 - 23.1) ----------
S(20.3, 23.1, () => {
  const sh = makeShell({ sky: 0x000000, fog: null, sun: 1.4, hemi: 1.3, shadowSize: 14 }); const { scene, camera } = sh;
  const ft = checkerTex('#9aa0a8', '#8a9098', 8); ft.repeat.set(3, 3); room(scene, 28, 22, 12, 0xc8d8e8, new THREE.MeshStandardMaterial({ map: ft }));
  const lily = makeChar(LILY); lily.g.position.set(0, 0, -3); scene.add(lily.g); const vp = vacuumPack(lily); vp.attach(scene);
  return {
    ...sh, update(T) {
      const spin = easeOut(seg(T, 20.4, 21.3)); lily.g.rotation.y = lerp(0, Math.PI * .78, spin);
      idlePose(lily, T); lily.armR.rotation.x = -1.3; lily.armL.rotation.z = -.4; lily.setFace('grin'); lily.hips.position.y = 2 + Math.abs(Math.sin(T * 6)) * .1;
      vp.update(T > 21.6 && (T * 4 % 1) < .5);
      const k = ease(seg(T, 20.3, 23.1)); look(camera, lerp(5, -3, k), lerp(6, 5, k), lerp(13, 12, k), 0, 4.2, -3);
      sh.focus(0, 0, -3);
      return { popups: [...P(T, 20.5, 'GIANT VACUUM', '#ffd23a', .13, true, 1.5), ...P(T, 22.0, 'MODEL 3000', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 9. Twelve o'clock, clouds turn green (23.1 - 26.5) ----------
S(23.1, 26.5, () => {
  const { sh, scene } = town({ shadow: 40 }); const camera = sh.camera;
  const ct = clockTower(scene, 0, -2);
  const cl = []; for (let i = 0; i < 5; i++) { const c = cloudBlob(scene, 2.2 + (i % 2) * .6, i + 2); c.position.set(-50 + i * 25, 62 + (i % 2) * 6, -40); cl.push(c); }
  return {
    ...sh, update(T) {
      const tick = easeOut(seg(T, 23.6, 24.3)); ct.mh.rotation.z = lerp(.5, 0, tick); ct.hh.rotation.z = lerp(.05, 0, tick);
      const g = seg(T, 24.9, 26.1); cl.forEach((c, i) => { c.userData.mat.color.setRGB(lerp(1, .35, g), lerp(1, .9, g), lerp(1, .35, g)); c.position.x += Math.sin(T + i) * .01; });
      scene.background.setRGB(lerp(.75, .55, g), lerp(.9, .85, g), lerp(1, .7, g));
      let cp; if (T < 24.85) { const k = ease(seg(T, 23.1, 24.85)); cp = [lerp(-4, 0, k), lerp(14, 20, k), lerp(30, 18, k), 0, 21, 2]; }
      else { const k = ease(seg(T, 24.85, 26.5)); cp = [0, lerp(14, 10, k), lerp(40, 46, k), 0, lerp(30, 46, k), -30]; }
      look(camera, ...cp); sh.focus(0, 0, 0);
      return { popups: [...P(T, 23.5, '12:00', '#ffffff', .13, true, 1.35), ...P(T, 25.4, 'GREEN CLOUDS?!', '#7fe08a', .13, true)] };
    }
  };
});

// ---------- 10. Bills falling, vacuum ON (26.5 - 30.35) ----------
S(26.5, 30.35, () => {
  const { sh, scene } = town({ sky: 0x9fd8b0, shadow: 30 }); const camera = sh.camera;
  const lily = makeChar(LILY); lily.g.position.set(0, 0, 8); scene.add(lily.g); const vp = vacuumPack(lily); vp.attach(scene);
  const rain = moneyRain(scene, 80, 21);
  const suck = []; for (let i = 0; i < 24; i++) suck.push({ m: bill(scene), o: i / 24 });
  const nz = new THREE.Vector3();
  return {
    ...sh, update(T) {
      const on = T > 29.2;
      rain(T, 0, 8, 40, 20, 26, on ? .4 : 1);
      idlePose(lily, T); lily.armR.rotation.x = -2.5; lily.armR.rotation.z = .3; lily.setFace(on ? 'shock' : 'grin'); lily.g.rotation.y = .3;
      if (!on) { lily.armL.rotation.x = -2.0; } vp.update(on);
      vp.noz.localToWorld(nz.set(0, -1.3, 0));
      suck.forEach((s, i) => { s.m.visible = on; if (!on) return; const u = (T * 1.8 + s.o) % 1; const a = s.o * 20 + u * 8; const r = (1 - u) * 6; s.m.position.set(nz.x + Math.cos(a) * r, nz.y + (1 - u) * 7, nz.z + Math.sin(a) * r); s.m.rotation.set(a, a * .5, 0); s.m.scale.setScalar(.4 + (1 - u) * .8); });
      const k = ease(seg(T, 26.5, 30.35)); look(camera, lerp(-6, 4, k), lerp(4, 6, k), lerp(20, 18, k), 0, lerp(5, 7, k), 8, on ? .12 : 0, T);
      sh.focus(0, 0, 8);
      return { popups: [...P(T, 26.7, 'DOLLAR BILLS!', '#7fe08a', .13, true, 2.4), ...P(T, 29.25, 'VACUUM: ON', '#3dff6a', .13, true)] };
    }
  };
});

// ---------- 11. Way too strong (30.35 - 32.2) ----------
S(30.35, 32.2, () => {
  const { sh, scene } = town({ sky: 0x9fd8b0, shadow: 30 }); const camera = sh.camera;
  const lily = makeChar(LILY); scene.add(lily.g); const vp = vacuumPack(lily); vp.attach(scene);
  const suck = []; for (let i = 0; i < 40; i++) suck.push({ m: bill(scene), o: i / 40 });
  const ppl = [randomChar('shock'), randomChar('shock')]; ppl.forEach((c, i) => { c.g.position.set(-6 + i * 12, 0, 4); scene.add(c.g); });
  const nz = new THREE.Vector3();
  return {
    ...sh, update(T) {
      const lift = easeIn(seg(T, 31.3, 32.2)) * 6; lily.g.position.set(Math.sin(T * 40) * .15, lift, 8); lily.g.rotation.y = .3;
      resetPose(lily); lily.armR.rotation.x = -2.9 + Math.sin(T * 30) * .15; lily.armL.rotation.z = -1.4 + Math.sin(T * 25) * .3; lily.legL.rotation.x = Math.sin(T * 20) * .4; lily.legR.rotation.x = -Math.sin(T * 20) * .4; lily.setFace('shock');
      vp.update(true); vp.noz.localToWorld(nz.set(0, -1.3, 0));
      suck.forEach((s, i) => { const u = (T * 2.6 + s.o) % 1; const a = s.o * 30 + u * 12; const r = (1 - u) * 8; s.m.position.set(nz.x + Math.cos(a) * r, nz.y + (1 - u) * 10, nz.z + Math.sin(a) * r); s.m.rotation.set(a, a * .5, 0); });
      ppl.forEach((c, i) => { resetPose(c); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
      look(camera, 3, 4 + lift * .5, 19, 0, 5 + lift, 8, .25, T);
      sh.focus(0, 0, 8);
      return { flash: T > 31.3 && T < 31.42 ? .5 : 0, popups: [...P(T, 30.5, 'WAY TOO STRONG!', '#ff5f5f', .13, true)] };
    }
  };
});

// ---------- 12. Like a rocket (32.2 - 34.7) ----------
S(32.2, 34.7, () => {
  const { sh, scene } = town({ sky: 0x9fd8b0, shadow: 40 }); const camera = sh.camera;
  const lily = makeChar(LILY); scene.add(lily.g); const vp = vacuumPack(lily); vp.attach(scene);
  const tr = trail(scene, 16);
  const ppl = []; for (let i = 0; i < 6; i++) { const c = randomChar('shock'); c.g.position.set(-8 + i * 3.2, 0, 2 + (i % 2) * 2); scene.add(c.g); ppl.push(c); }
  const yAt = t => 2 + Math.pow(seg(t, 32.25, 34.7), 1.6) * 90;
  return {
    ...sh, update(T) {
      const y = yAt(T); lily.g.position.set(0, y, 6); lily.g.rotation.y = .3; resetPose(lily); lily.armR.rotation.x = Math.PI; lily.legL.rotation.x = .2; lily.legR.rotation.x = -.2; lily.armL.rotation.z = -.4; lily.setFace('shock');
      vp.update(true); tr(t => new THREE.Vector3(Math.sin(t * 9) * .3, yAt(t) - 1, 6), T);
      ppl.forEach(c => { resetPose(c); c.head.rotation.x = -.8; c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
      look(camera, 6, 2.5, 26, 0, Math.min(y, 40) * .9 + 4, 4, .1, T);
      sh.focus(0, 0, 6);
      return { speed: .8, popups: [...P(T, 32.4, 'LIKE A ROCKET!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 13. Over the rooftops (34.7 - 36.3) ----------
S(34.7, 36.3, () => {
  const { sh, scene } = town({ sky: 0x9fd8b0, shadow: 60 }); const camera = sh.camera;
  for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, 18, 11.5, 12 + (i * 7) % 9, 10, BCOLS[(i + 4) % 7]);
  const lily = makeChar(LILY); scene.add(lily.g); const vp = vacuumPack(lily); vp.attach(scene);
  const tr = trail(scene, 14);
  const pos = t => new THREE.Vector3(lerp(-60, 60, seg(t, 34.7, 36.3)), 28 + Math.sin(t * 3) * 2, 6);
  return {
    ...sh, update(T) {
      const p = pos(T); lily.g.position.copy(p); lily.g.rotation.y = Math.PI / 2; flyPose(lily, T); lily.armR.rotation.z = 0; lily.armR.rotation.x = -2.6; lily.setFace('shock'); vp.update(true);
      tr(t => pos(t).add(new THREE.Vector3(-3, 1, 0)), T);
      look(camera, p.x - 12, p.y + 8, p.z + 26, p.x + 4, p.y - 4, p.z);
      sh.focus(p.x, 0, 0);
      return { speed: .9, popups: [...P(T, 34.85, 'OVER THE ROOFS!', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 14. Through a flock of birds (36.3 - 37.7) ----------
S(36.3, 37.7, () => {
  const sh = skyShell({ sky: 0x9fd8b0 }); const { scene, camera } = sh;
  for (let i = 0; i < 4; i++) { const c = cloudBlob(scene, 1.6, i + 9); c.position.set(-40 + i * 28, -12 + (i % 2) * 4, -30); }
  const lily = makeChar(LILY); scene.add(lily.g); const vp = vacuumPack(lily); vp.attach(scene);
  const r = rng(30); const birds = []; for (let i = 0; i < 16; i++) { const b = gull(scene); birds.push({ b, x: -6 + r() * 30, y: -4 + r() * 8, z: -4 + r() * 8, vx: (r() - .5) * 20, vy: 4 + r() * 10 }); }
  return {
    ...sh, update(T) {
      const x = lerp(-20, 22, seg(T, 36.3, 37.7)); lily.g.position.set(x, 0, 0); lily.g.rotation.y = Math.PI / 2; flyPose(lily, T); lily.armR.rotation.z = 0; lily.armR.rotation.x = -2.6; lily.setFace('shock'); vp.update(true);
      birds.forEach((o, i) => { const t = Math.max(0, x - o.x + 4) * .05; o.b.position.set(o.x + o.vx * t, o.y + o.vy * t, o.z + (o.z > 0 ? 1 : -1) * t * 8); o.b.rotation.y = Math.PI; o.b.userData.flap(T + i); });
      look(camera, x - 8, 4, 22, x + 3, 1, 0);
      sh.focus(x, 0, 0);
      return { speed: .9, popups: [...P(T, 36.4, 'BIRDS!', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 15. Straight into the money cloud (37.7 - 39.5) ----------
S(37.7, 39.5, () => {
  const sh = skyShell({ sky: 0x8fd0a8 }); const { scene, camera } = sh;
  const big = cloudBlob(scene, 4.5, 41); big.position.set(0, 0, -40); big.userData.mat.color.setRGB(.45, .88, .45);
  const rain = moneyRain(scene, 60, 44);
  const lily = makeChar(LILY); scene.add(lily.g); const vp = vacuumPack(lily); vp.attach(scene);
  const tr = trail(scene, 12);
  const pos = t => { const u = seg(t, 37.7, 39.4); return new THREE.Vector3(0, -8 + u * 8, 20 - u * 52); };
  return {
    ...sh, update(T) {
      rain(T, 0, -40, 50, 20, 0);
      const p = pos(T); lily.g.position.copy(p); lily.g.rotation.y = Math.PI; flyPose(lily, T); lily.armR.rotation.z = 0; lily.armR.rotation.x = -2.6; lily.setFace('shock'); vp.update(true);
      tr(t => pos(t).add(new THREE.Vector3(0, 0, 3)), T);
      look(camera, 3, 2, lerp(40, 10, seg(T, 37.7, 39.5)), 0, 0, -40);
      sh.focus(0, 0, -20);
      return { flash: seg(T, 39.1, 39.5), popups: [...P(T, 37.85, 'THE MONEY CLOUD', '#7fe08a', .13, true)] };
    }
  };
});

// ---------- 16. Everyone below screaming (39.5 - 41.7) ----------
S(39.5, 41.7, () => {
  const { sh, scene } = town({ sky: 0x9fd8b0, shadow: 35 }); const camera = sh.camera;
  const ppl = []; const r = rng(51); for (let i = 0; i < 14; i++) { const c = randomChar('shock'); c.g.position.set(-14 + i * 2.2 + r(), 0, 4 + r() * 8); c.g.rotation.y = (r() - .5); scene.add(c.g); ppl.push(c); }
  const g1 = granny(scene, 0xb8a8ff); g1.g.position.set(2, 0, 13); const b1 = bucket(scene);
  return {
    ...sh, update(T) {
      ppl.forEach((c, i) => { resetPose(c); const s = Math.sin(T * 18 + i); c.armL.rotation.z = -2.6 - s * .2; c.armR.rotation.z = 2.6 + s * .2; c.head.rotation.x = -.6; c.hips.position.y = 2 + Math.abs(s) * .2; c.setFace('shock'); });
      resetPose(g1); g1.armL.rotation.z = -2.7; g1.armR.rotation.z = 2.7; g1.setFace('shock'); b1.position.set(2 + Math.sin(T * 3) * .3, Math.max(.6, 8 - (T - 39.5) * 9), 13.5); b1.rotation.z = (T - 39.5) * 3;
      const k = ease(seg(T, 39.5, 41.7)); look(camera, lerp(-4, 4, k), lerp(14, 10, k), lerp(30, 26, k), 0, 3, 8, .1, T);
      sh.focus(0, 0, 8);
      return { popups: [...P(T, 39.6, 'AAAAAH!', '#ff5f5f', .13, true)] };
    }
  };
});

// ---------- 17. Inside the cloud – quiet (41.7 - 44.42) ----------
S(41.7, 44.42, () => {
  const { sh, scene } = cloudInterior(); const camera = sh.camera;
  const lily = makeChar(LILY); scene.add(lily.g); const vp = vacuumPack(lily); vp.attach(scene);
  return {
    ...sh, update(T) {
      const u = easeOut(seg(T, 41.7, 43.3)); lily.g.position.set(0, lerp(12, 0, u), 6); lily.g.rotation.y = .2;
      if (u < 1) { resetPose(lily); lily.armL.rotation.z = -2; lily.armR.rotation.z = 2; lily.legL.rotation.x = .3; } else { idlePose(lily, T); lily.head.rotation.y = Math.sin(T * 1.5) * .7; }
      lily.setFace(u < 1 ? 'shock' : 'neutral'); vp.update(false);
      const k = ease(seg(T, 41.7, 44.42)); look(camera, lerp(-6, 2, k), lerp(9, 5.5, k), lerp(26, 17, k), 0, lerp(8, 4, k), 4);
      sh.focus(0, 0, 4);
      return { vignette: .45, popups: [...P(T, 42.2, 'SHHH...', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 18. Huge machine printing money (44.42 - 47.15) ----------
S(44.42, 47.15, () => {
  const { sh, scene } = cloudInterior(); const camera = sh.camera;
  const pr = printer(scene); pr.position.set(0, 0, -6);
  const out = []; for (let i = 0; i < 30; i++) out.push({ m: bill(scene), o: i / 30 });
  const pile = []; const r = rng(61); for (let i = 0; i < 40; i++) { const m = bill(scene); m.rotation.set(-Math.PI / 2, 0, r() * 6); m.position.set((r() - .5) * 5, .05 + i * .03, -1.2 + (r() - .5) * 3); pile.push(m); }
  const lily = makeChar(LILY); lily.g.position.set(-9, 0, 6); lily.g.rotation.y = .9; scene.add(lily.g); const vp = vacuumPack(lily); vp.attach(scene);
  return {
    ...sh, update(T) {
      pr.userData.gears.forEach((g, i) => g.rotation.y = T * (i % 2 ? -3 : 3)); pr.userData.lights.forEach((l, i) => l.visible = Math.sin(T * 10 + i * 2) > 0);
      out.forEach(s => { const u = (T * 1.3 + s.o) % 1; s.m.position.set(Math.sin(s.o * 40) * 1.5, 2.4 + Math.sin(u * Math.PI) * 2.5 - u * 2, -3 + u * 5); s.m.rotation.set(-Math.PI / 2 + u * 3, s.o * 6, 0); });
      idlePose(lily, T); lily.setFace('shock'); vp.update(false);
      const k = ease(seg(T, 44.42, 47.15)); look(camera, lerp(-12, -4, k), lerp(5, 7, k), lerp(14, 22, k), 0, 5, -4, .04, T);
      sh.focus(0, 0, -2);
      return { popups: [...P(T, 45.2, 'A MONEY PRINTER', '#7fe08a', .13, true)] };
    }
  };
});

// ---------- 19. Old man pressing the button (47.15 - 49.22) ----------
function buttonStand(scene) {
  const g = new THREE.Group(); scene.add(g); box(g, 1.6, 3.6, 1.6, 0x4a5568, 0, 1.8, 0, .2);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, .4, 18), new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: .4 })); btn.position.y = 3.8; g.add(btn); g.userData.btn = btn; return g;
}
S(47.15, 49.22, () => {
  const { sh, scene } = cloudInterior(); const camera = sh.camera;
  const pr = printer(scene); pr.position.set(0, 0, -10);
  const bs = buttonStand(scene); bs.position.set(0, 0, -2);
  const my = makeChar(MAYOR); my.g.position.set(0, 0, .6); my.g.rotation.y = Math.PI; scene.add(my.g);
  return {
    ...sh, update(T) {
      pr.userData.gears.forEach((g, i) => g.rotation.y = T * (i % 2 ? -3 : 3));
      idlePose(my, T); const pr2 = Math.max(0, Math.sin(T * 7)); my.armR.rotation.x = -1.2 - pr2 * .3; bs.userData.btn.position.y = 3.8 - pr2 * .15; my.setFace('grin');
      const k = ease(seg(T, 47.15, 49.22)); look(camera, lerp(3, 1.5, k), lerp(6.5, 5.5, k), lerp(14, 9, k), 0, 4.2, -1);
      sh.focus(0, 0, 0);
      return { vignette: .35, popups: [...P(T, 47.4, 'WHO IS THAT?', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 20. It was the mayor (49.22 - 50.57) ----------
S(49.22, 50.57, () => {
  const { sh, scene } = cloudInterior(); const camera = sh.camera;
  const bs = buttonStand(scene); bs.position.set(-1.6, 0, -1.5);
  const my = makeChar(MAYOR); my.g.position.set(0, 0, .6); scene.add(my.g);
  const sash = box(my.hips, .4, 2.4, 1.1, 0xffd23a, 0, 1.0, 0, .05); sash.rotation.z = .7;
  const tag = sign('MAYOR', 1.6, .5, '#ffd23a', '#1b2a6b'); tag.position.set(.4, 1.3, .62); my.hips.add(tag);
  return {
    ...sh, update(T) {
      my.g.rotation.y = lerp(Math.PI, 0, easeOut(seg(T, 49.3, 49.7))); idlePose(my, T); my.setFace(T > 49.6 ? 'shock' : 'grin'); my.armL.rotation.z = T > 49.7 ? -1.2 : 0; my.armR.rotation.z = T > 49.7 ? 1.2 : 0;
      const k = ease(seg(T, 49.22, 50.57)); look(camera, 0, lerp(5, 5.6, k), lerp(11, 8.5, k), 0, 4.8, .6);
      sh.focus(0, 0, 0);
      return { flash: T > 49.36 && T < 49.5 ? .5 : 0, popups: [...P(T, 49.4, 'THE MAYOR!', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 21. The money was fake (50.57 - 52.15) ----------
S(50.57, 52.15, () => {
  const sh = makeShell({ sky: 0xdff5dc, fog: null, sun: 2, hemi: 1.4, shadowSize: 6 }); const { scene, camera } = sh;
  const b = bill(scene); b.scale.setScalar(4.6); b.position.set(0, 4, 0);
  const st = new THREE.Group(); scene.add(st);
  const stT = canvasTex(256, 128, g => { g.strokeStyle = '#e8203a'; g.lineWidth = 14; g.strokeRect(10, 10, 236, 108); g.fillStyle = '#e8203a'; g.font = `700 80px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FAKE', 128, 68); });
  const stm = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), new THREE.MeshBasicMaterial({ map: stT, transparent: true })); stm.rotation.z = .25; st.add(stm);
  return {
    ...sh, update(T) {
      b.rotation.set(0, Math.sin(T * 2) * .1, Math.PI / 2 + Math.sin(T * 1.5) * .05);
      const u = seg(T, 50.95, 51.15); st.visible = T > 50.8; st.position.set(0, 4, .45 + (1 - u) * 3); st.scale.setScalar(lerp(2.2, 1, easeIn(u)));
      look(camera, 0, 4, lerp(9, 8, seg(T, 50.57, 52.15)), 0, 4, 0, T > 51.15 && T < 51.4 ? .15 : 0, T);
      sh.focus(0, 4, 0);
      return { popups: [...P(T, 51.2, 'FAKE MONEY!', '#ff5f5f', .13, true)] };
    }
  };
});

// ---------- 22. Printed every year, kept the real money (52.15 - 57.25) ----------
S(52.15, 57.25, () => {
  const { sh, scene } = cloudInterior(); const camera = sh.camera;
  const vault = new THREE.Group(); vault.position.set(0, 0, -4); scene.add(vault);
  const r = rng(71); for (let i = 0; i < 26; i++) { const x = -5 + (i % 7) * 1.6, y = .4 + Math.floor(i / 7) * .8; box(vault, 1.4, .7, 2.2, M(0xffc83a, { metalness: .8, roughness: .25 }), x + (Math.floor(i / 7) % 2) * .8, y, 0, .08); }
  const bags = []; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.set(-7 + i * 3.5, 0, 2.5); vault.add(g); const s = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 10), M(0xc8a070)); s.position.y = 1.1; s.scale.y = 1.1; s.castShadow = true; g.add(s); box(g, .7, .5, .7, 0xa88050, 0, 2.3, 0, .2); const ds = sign('$', .9, .9, '#c8a070', '#2f7a3a', { border: '#c8a070' }); ds.position.set(0, 1.1, 1.08); g.add(ds); bags.push(g); }
  const rs = sign('REAL\nMONEY', 3.4, 2.2, '#1b2a6b', '#ffd23a'); rs.position.set(4.5, 6, -6); scene.add(rs);
  const my = makeChar(MAYOR); my.g.position.set(0, 0, 4.5); scene.add(my.g);
  const sash = box(my.hips, .4, 2.4, 1.1, 0xffd23a, 0, 1.0, 0, .05); sash.rotation.z = .7;
  const cal = sign('2025\n2026\n2027', 2.2, 2.6, '#ffffff', '#1b2a6b', { border: '#1b2a6b' }); cal.position.set(-5, 6, -6); scene.add(cal);
  return {
    ...sh, update(T) {
      idlePose(my, T); const rub = Math.sin(T * 14); my.armL.rotation.x = -1.3; my.armR.rotation.x = -1.3; my.armL.rotation.z = .55 + rub * .1; my.armR.rotation.z = -.55 + rub * .1; my.setFace(T > 54.4 ? 'grin' : 'happy'); my.hips.position.y = 2 + Math.abs(Math.sin(T * 6)) * .08;
      bags.forEach((b, i) => b.rotation.y = Math.sin(T * 2 + i) * .1);
      let cp; if (T < 55.0) { const k = ease(seg(T, 52.15, 55.0)); cp = [lerp(-6, 0, k), lerp(5, 6, k), lerp(16, 13, k), 0, 4.2, 2]; }
      else { const k = ease(seg(T, 55.0, 57.25)); cp = [lerp(5, 3, k), lerp(9, 7, k), lerp(20, 17, k), 0, 2.5, -2]; }
      look(camera, ...cp); sh.focus(0, 0, 2);
      return { popups: [...P(T, 52.3, 'EVERY YEAR', '#ffffff', .13, true, 2.0), ...P(T, 54.4, 'KEEP THEM HAPPY', '#7fe08a', .13, true, 1.0), ...P(T, 55.5, 'THE REAL MONEY?', '#ffd23a', .13, true)] };
    }
  };
});

// ---------- 23. Lily filmed everything (57.25 - 59.0) ----------
S(57.25, 59.0, () => {
  const { sh, scene } = cloudInterior(); const camera = sh.camera;
  const lily = makeChar(LILY); lily.g.position.set(0, 0, 4); lily.g.rotation.y = Math.PI; scene.add(lily.g); const vp = vacuumPack(lily); vp.attach(scene);
  const phone = new THREE.Group(); scene.add(phone); box(phone, 1.5, 2.6, .2, 0x111111, 0, 0, 0, .1);
  const ps = canvasTex(160, 280, () => { }); const pc = ps.image.getContext('2d');
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.3), new THREE.MeshBasicMaterial({ map: ps })); pm.position.z = .11; phone.add(pm);
  const my = makeChar(MAYOR); my.g.position.set(2, 0, -6); scene.add(my.g); const sash = box(my.hips, .4, 2.4, 1.1, 0xffd23a, 0, 1.0, 0, .05); sash.rotation.z = .7;
  return {
    ...sh, update(T) {
      idlePose(lily, T); lily.armL.rotation.x = -1.9; lily.armR.rotation.x = -1.9; lily.armL.rotation.z = .3; lily.armR.rotation.z = -.3; lily.setFace('determined'); vp.update(false);
      phone.position.set(0, 5.6, 2.4); phone.rotation.y = 0;
      pc.fillStyle = '#cfe8cf'; pc.fillRect(0, 0, 160, 280); pc.fillStyle = '#2b2b2b'; pc.fillRect(60, 110, 40, 60); pc.fillStyle = '#fbe3c9'; pc.fillRect(64, 76, 32, 32); pc.fillStyle = '#ffd23a'; pc.fillRect(70, 120, 10, 40);
      if ((T * 2) % 1 < .6) { pc.fillStyle = '#ff2020'; pc.beginPath(); pc.arc(26, 26, 10, 0, 7); pc.fill(); } pc.fillStyle = '#ff2020'; pc.font = `700 22px ${FONT}`; pc.fillText('REC', 42, 34); ps.needsUpdate = true;
      idlePose(my, T); my.setFace('shock'); my.armL.rotation.z = -2.4; my.armR.rotation.z = 2.4;
      const k = ease(seg(T, 57.25, 59.0)); look(camera, lerp(3, 3.8, k), 7.4, lerp(12, 10.5, k), .8, 4.8, -3);
      sh.focus(0, 0, 0);
      return { popups: [...P(T, 57.35, 'REC', '#ff3b30', .13, true, .8), ...P(T, 58.1, 'SHE FILMED IT ALL', '#ffffff', .13, true)] };
    }
  };
});

// ---------- 24. End – question (59.0 - end) ----------
S(59.0, TOTAL, () => {
  const sh = skyShell({ sky: 0x9fd6ff, fog: [120, 600], shadow: 20 }); const { scene, camera } = sh;
  const edge = cloudBlob(scene, 1.6, 81); edge.position.set(0, -1.2, 2); edge.userData.mat.color.setRGB(.8, .97, .8);
  const tw = new THREE.Group(); tw.position.set(0, -80, -60); scene.add(tw); ground(tw, 0xe0d6c2, 1200);
  for (let i = 0; i < 40; i++) building(tw, -100 + (i % 10) * 22, -40 + Math.floor(i / 10) * 22, 12, 8 + (i * 7) % 16, 12, BCOLS[i % 7]);
  const lily = makeChar(LILY); lily.g.position.set(0, 2, 2); scene.add(lily.g); const vp = vacuumPack(lily); vp.attach(scene);
  const phone = new THREE.Group(); scene.add(phone); box(phone, 1.5, 2.6, .2, 0x111111, 0, 0, 0, .1); const scr = box(phone, 1.3, 2.3, .05, M(0xcfe8cf), 0, 0, .1, .02);
  return {
    ...sh, update(T) {
      idlePose(lily, T); lily.armR.rotation.x = Math.PI; lily.armR.rotation.z = .2; lily.setFace('determined'); vp.update(false);
      lily.g.updateMatrixWorld(true); lily.armR.localToWorld(phone.position.set(0, -2.6, 0)); phone.rotation.set(0, 0, 0);
      const k = ease(seg(T, 59.0, TOTAL)); look(camera, lerp(-3, 3, k), lerp(5, 9, k), lerp(14, 20, k), 0, lerp(5, 2, k), 0);
      sh.focus(0, 0, 0);
      return { endcard: T - 61.9, popups: T < 61.9 ? [{ text: 'SHOW THE TOWN?', color: '#ffd23a', y: .13, t0: 59.1, big: true }] : [] };
    }
  };
});
