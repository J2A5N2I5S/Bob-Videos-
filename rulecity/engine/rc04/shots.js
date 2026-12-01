// RC04 – In a town where the floor turns into lava every day at noon (English, timed to rc04/words.json)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, dustSystem } from '../kit.js';

export const TOTAL = 63.6;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => s.update(t + t0) }; } });

const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6];
const ZOE = { skin: SKINS.brown, shirt: 0xff5fa2, pants: 0x3b5bdb, hair: 'long', hairColor: 0x111111, shoes: 0xffffff, face: 'happy' };
const BX = [-45, -32, -19, -6, 19, 32, 45, 58, 71, 84, 97, 110];
const LX = -19; // lamp + balcony used by Zoe

// ---------- timeline helpers (absolute T) ----------
function lavaY(T) {
  if (T < 5.65) return .45;
  if (T < 9.0) return null;
  if (T < 19.1) return .45;
  if (T < 29.3) return null;
  if (T < 33) return lerp(-.25, .5, ease(seg(T, 29.3, 33)));
  if (T < 46.8) return .5;
  if (T < 48.2) return lerp(.5, -.3, ease(seg(T, 46.8, 48.2)));
  if (T < 56.6) return null;
  return lerp(-.25, .55, ease(seg(T, 56.6, 58.6)));
}
function glowK(T) { // grass / road heating up before lava
  if (T >= 27.6 && T < 33) return seg(T, 27.6, 29.6);
  if (T >= 56.4 && T < 60) return seg(T, 56.4, 57.2);
  return 0;
}
function sirenOn(T) { return ((T > 26.3 && T < 31) || (T > 56.5)) ? (Math.sin(T * 14) > 0 ? 1 : .15) : 0; }
const truckX = T => T < 36.5 ? -75 + 7 * (T - 29.3) : -24.6 + 7 * Math.min(T - 36.5, 1) * (1 - Math.min(T - 36.5, 1) / 2);
const arc = (a, b, u, h) => { u = clamp(u); return new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 4 * h * u * (1 - u), lerp(a[2], b[2], u)); };

// ---------- props ----------
function lavaPlane(scene) {
  const tex = canvasTex(256, 256, g => {
    g.fillStyle = '#ff5a0a'; g.fillRect(0, 0, 256, 256); const r = rng(4);
    for (let i = 0; i < 60; i++) { g.fillStyle = ['#ffb21a', '#ff8a12', '#c8300a', '#ffd84a'][i % 4]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 8 + r() * 26, 6 + r() * 18, r() * 3, 0, 7); g.fill(); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(40, 40);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xff5a10, emissiveMap: tex, emissiveIntensity: .9, roughness: .5 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m);
  const light = new THREE.PointLight(0xff6a20, 0, 80); scene.add(light);
  const bubbles = []; const r = rng(11);
  for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), M(0xffc040, { emissive: 0xff8a20, emissiveIntensity: 1 })); scene.add(b); bubbles.push({ b, x: (r() - .5) * 40, z: (r() - .5) * 30, ph: r() * 3 }); }
  return (T, cx = 0, cz = 0) => {
    const y = lavaY(T); const on = y !== null; m.visible = on; light.intensity = on ? 160 : 0;
    bubbles.forEach(o => { o.b.visible = on; if (!on) return; const u = ((T * .7 + o.ph) % 1.2) / 1.2; o.b.position.set(cx + o.x, y + u * .4, cz + o.z); o.b.scale.setScalar(u < .8 ? .3 + u : (1.1) * (1 - (u - .8) * 4)); });
    if (!on) return; m.position.y = y; tex.offset.set(T * .02, Math.sin(T * .5) * .03); light.position.set(cx, y + 6, cz);
  };
}
function clockTower(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 9, 34, 9, 0xd9c7a0, 0, 17, 0, .1); box(g, 10, 1, 10, 0xb08a5a, 0, 34.5, 0, .1);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7, 7, 4), M(0xc0392b)); roof.position.y = 38.5; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, .4, 32), M(0xffffff)); face.rotation.x = Math.PI / 2; face.position.set(0, 27, 4.6); g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.7, .3, 8, 32), M(0x222222)); rim.position.set(0, 27, 4.8); g.add(rim);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(g, .25, i % 3 ? .5 : .9, .1, 0x222222, Math.sin(a) * 3.1, 27 + Math.cos(a) * 3.1, 4.85, .02).rotation.z = -a; }
  const hp = new THREE.Group(); hp.position.set(0, 27, 4.95); g.add(hp); box(hp, .4, 2, .12, 0x111111, 0, 1, 0, .05);
  const mp = new THREE.Group(); mp.position.set(0, 27, 5.05); g.add(mp); box(mp, .25, 3, .12, 0x111111, 0, 1.5, 0, .05);
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(256, 256, c => { c.strokeStyle = '#333'; c.lineWidth = 5; c.beginPath(); c.moveTo(60, 30); c.lineTo(110, 100); c.lineTo(90, 150); c.lineTo(150, 210); c.moveTo(110, 100); c.lineTo(190, 80); c.moveTo(90, 150); c.lineTo(40, 170); c.stroke(); }) }));
  crack.position.set(0, 27, 5.0); g.add(crack); crack.visible = false;
  g.userData.set = (h, m, broken = false) => { mp.rotation.z = -m / 60 * Math.PI * 2; hp.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; crack.visible = broken; };
  return g;
}
function fridge(parent) { const g = new THREE.Group(); parent.add(g); box(g, 2.6, 5, 2.4, 0xf4f6f8, 0, 2.5, 0, .25); box(g, 2.62, .08, 2.42, 0xb0b6bd, 0, 3.3, 0, .02); box(g, .2, 1.2, .2, 0x9aa0a8, .9, 4.1, 1.25, .05); box(g, .2, 1.4, .2, 0x9aa0a8, .9, 2.2, 1.25, .05); return g; }
function mailbox(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 2.6, 3.6, 2.2, 0x1d4ed8, 0, 2.8, 0, .3);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.6, 20, 1, false, 0, Math.PI), M(0x1d4ed8)); top.rotation.z = Math.PI / 2; top.rotation.y = Math.PI / 2; top.position.y = 4.6; g.add(top);
  box(g, 1.6, .22, .1, 0x111111, 0, 4.0, 1.12, .04); box(g, .5, 1, .5, 0x333333, -.8, .5, 0, .05); box(g, .5, 1, .5, 0x333333, .8, .5, 0, .05);
  return g;
}
function dog(parent, col = 0xb5773a) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.3, 1.2, 2.4, col, 0, 1.5, 0, .4); box(g, 1.2, 1.1, 1.2, col, 0, 2.4, 1.3, .35); box(g, .7, .5, .6, 0xe8c9a0, 0, 2.2, 2.0, .2);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), M(0x111111)); nose.position.set(0, 2.4, 2.32); g.add(nose);
  [-.3, .3].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), M(0x111111)); e.position.set(x, 2.65, 1.92); g.add(e); box(g, .3, .8, .5, 0x6b4426, x * 2.1, 2.4, 1.2, .12); });
  [[-.4, .8], [.4, .8], [-.4, -.8], [.4, -.8]].forEach(([x, z]) => box(g, .35, 1, .35, col, x, .5, z, .1));
  const tail = new THREE.Group(); tail.position.set(0, 1.9, -1.2); g.add(tail); box(tail, .22, .22, 1.1, col, 0, .3, -.4, .1); tail.rotation.x = -.8;
  g.userData.wag = t => { tail.rotation.y = Math.sin(t * 16) * .6; };
  return g;
}
function crate(parent, s = 2.4) { const g = new THREE.Group(); parent.add(g); box(g, s, s, s, 0xc08a4a, 0, s / 2, 0, .08); box(g, s + .05, .3, s + .05, 0x8a5a2a, 0, s * .5, 0, .03); return g; }
function trashCan(parent) { const g = new THREE.Group(); parent.add(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(1, .85, 2.6, 16), M(0x2e8b57)); c.position.y = 1.3; c.castShadow = true; g.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .25, 16), M(0x256f46)); l.position.y = 2.7; g.add(l); return g; }
function iceTruck(parent) {
  const g = new THREE.Group(); parent.add(g); const body = new THREE.Group(); g.add(body);
  box(body, 10, 4, 3.8, 0xffffff, 0, 3, 0, .4); box(body, 10.05, .7, 3.85, 0xff8fc8, 0, 1.6, 0, .1); box(body, 3, 2.2, 3.7, 0x9fd2ff, 3.6, 3.6, 0, .2);
  const s = sign('ICE CREAM', 5, 1.4, '#ff5fa2', '#ffffff'); s.position.set(-1.5, 3.6, 1.95); body.add(s);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.7, 2, 12), M(0xe0a050)); cone.rotation.x = Math.PI; cone.position.set(-4, 6, 0); body.add(cone);
  const sc = new THREE.Mesh(new THREE.SphereGeometry(.9, 14, 10), M(0xffc0e0)); sc.position.set(-4, 7.3, 0); body.add(sc);
  [[-3, 1.9], [3, 1.9], [-3, -1.9], [3, -1.9]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .6, 16), M(0x1a1a1a)); w.rotation.x = Math.PI / 2; w.position.set(x, 1, z); g.add(w); });
  g.userData.body = body; return g;
}
function swingSet(parent) {
  const g = new THREE.Group(); parent.add(g);
  [-4.5, 4.5].forEach(x => { box(g, .5, 13, .5, 0xd6332f, x, 6.5, -1.5, .1).rotation.x = .12; box(g, .5, 13, .5, 0xd6332f, x, 6.5, 1.5, .1).rotation.x = -.12; });
  box(g, 10, .6, .6, 0xd6332f, 0, 13, 0, .1);
  const pivot = new THREE.Group(); pivot.position.set(0, 13, 0); g.add(pivot);
  [-1.3, 1.3].forEach(x => box(pivot, .1, 8.6, .1, 0x333333, x, -4.3, 0, .02)); box(pivot, 3.2, .3, 1.4, 0x8a5a3a, 0, -8.7, 0, .05);
  g.userData.pivot = pivot; return g;
}
function sitPose(c) { resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -Math.PI / 2; }
function headphones(c, col = 0x7dff6a) { box(c.head, 1.6, .22, .35, col, 0, 1.5, 0, .08); box(c.head, .32, .7, .7, col, -.78, .75, 0, .12); box(c.head, .32, .7, .7, col, .78, .75, 0, .12); }
function smokePuffs(scene) {
  const parts = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.35, 0), new THREE.MeshStandardMaterial({ color: 0x777777, transparent: true, opacity: .7, flatShading: true })); scene.add(m); parts.push(m); }
  return (T, p, on = true) => parts.forEach((m, i) => { m.visible = on; if (!on) return; const a = ((T + i * .13) % 1.3) / 1.3; m.position.set(p.x + Math.sin(i * 2.1) * .7, p.y + a * 3, p.z + Math.cos(i * 1.7) * .7); m.scale.setScalar(.5 + a * 2); m.material.opacity = .7 * (1 - a); });
}

// ---------- shared town ----------
function world(o = {}) {
  const sh = makeShell({ shadowSize: o.shadow ?? 40, sky: o.sky ?? 0xa7dcff, fog: [140, 420] }); const { scene } = sh;
  ground(scene, 0x9aa3ad, 900);
  const road = patch(scene, 0, 0, 900, 10, 0x5f6670, .02); road.material = road.material.clone();
  for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .03);
  const park = patch(scene, -88, 0, 66, 90, 0x5bbf4a, .025); park.material = park.material.clone();
  const glowMats = [road.material, park.material];
  const baseCols = glowMats.map(m => m.color.clone());
  BX.forEach((x, i) => {
    building(scene, x, -22, 12, 16 + (i * 7) % 10, 12, COLS[i % 7]);
    box(scene, 7, .4, 3.6, 0xf2f2f2, x, 6, -14.2, .05); box(scene, 7, 1.4, .2, 0xffffff, x, 6.9, -12.5, .05);
  });
  const tower = clockTower(scene); tower.position.set(6.5, 0, -22);
  [[-70, -14], [-100, 10], [-78, 22], [-110, -20], [-64, 16]].forEach(([x, z], i) => tree(scene, x, z, [0x3fae4a, 0xf0a030][i % 2], 1.2));
  const lamps = []; [[LX, -6.5], [-32, -6.5], [19, -6.5], [45, -6.5], [6, 6.5], [32, 6.5]].forEach(([x, z]) => { lamp(scene, x, z); const sr = box(scene, .7, .5, .7, M(0xff2020, { emissive: 0xff0000, emissiveIntensity: 0 }), x, 7.9, z, .1); lamps.push(sr); });
  const sirenMat = lamps[0].material;
  const bn = bench(scene, -52, 8, 0); const tc = trashCan(scene); tc.position.set(-46.5, 0, 8);
  const lava = lavaPlane(scene);
  return {
    sh, scene, camera: sh.camera, tower, lava, bench: bn, trash: tc,
    tick(T, cx = 0, cz = 0) {
      lava(T, cx, cz);
      const k = glowK(T); glowMats.forEach((m, i) => { m.color.copy(baseCols[i]).lerp(new THREE.Color(0xff6a1a), k * .8); m.emissive = m.emissive || new THREE.Color(); m.emissive.setHex(0xff3a00); m.emissiveIntensity = k * .5; });
      sirenMat.emissiveIntensity = sirenOn(T) * 3;
    }
  };
}

// ---------- 1. Hook: lava at noon (0 - 5.65) ----------
S(0, 5.65, () => {
  const w = world({ shadow: 60 }); const { scene, camera, sh } = w;
  w.tower.userData.set(12, 3);
  const cars = [], ppl = [];
  [[-30, -2.2, 0xff3b6b], [-10, 2.2, 0x2f7bd8], [12, -2.2, 0xf2c230], [30, 2.2, 0x16a085], [-48, 2.2, 0x8e44ad]].forEach(([x, z, c], i) => { const v = vehicle(scene, c, 8); v.position.set(x, 0, z); cars.push(v); const p = randomChar(i % 2 ? 'shock' : 'grin'); p.g.position.set(x - .5, 4.75, z); p.g.rotation.y = .4 - i * .3; scene.add(p.g); ppl.push(p); });
  const sg = sign('FLOOR = LAVA\nEVERY DAY AT 12:00', 12, 4.4, '#ff5a0a', '#fff'); sg.position.set(-6, 11, -15.6); scene.add(sg);
  return {
    ...sh, update(T) {
      ppl.forEach((p, i) => { if (i % 2) cheerPose(p, T + i); else { idlePose(p, T + i); p.armL.rotation.z = -1.4; p.armR.rotation.z = 1.4; } });
      const k = ease(T / 5.65); look(camera, lerp(-40, -16, k), lerp(34, 9, k), lerp(46, 22, k), lerp(-10, -6, k), lerp(2, 5, k), 0);
      w.tick(T, -8, 4); sh.focus(-8, 0, 0);
      const pop = []; if (T > 1.8) pop.push({ text: 'LAVA AT NOON!', color: '#ffd23a', y: .2, t0: 1.8, big: true });
      return { popups: pop };
    }
  };
});

// ---------- 2. 11:59 – everyone climbs (5.65 - 9.0) ----------
S(5.65, 9.0, () => {
  const w = world(); const { scene, camera, sh } = w;
  const walkers = []; for (let i = 0; i < 6; i++) { const c = randomChar('shock'); scene.add(c.g); const cr = crate(scene, 2.4 + (i % 2) * .8); cr.position.set(-4 + i * 4.5, 0, 9); walkers.push({ c, cr, h: 2.4 + (i % 2) * .8, x0: -4 + i * 4.5 - (i % 2 ? 6 : -6), x1: -4 + i * 4.5, tj: 7.3 + i * .18 }); }
  return {
    ...sh, update(T) {
      w.tower.userData.set(11, T < 6.9 ? 58 : 59);
      walkers.forEach((o, i) => {
        const c = o.c; c.g.rotation.y = o.x1 > o.x0 ? Math.PI / 2 : -Math.PI / 2;
        if (T < o.tj) { const u = seg(T, 5.65, o.tj); c.g.position.set(lerp(o.x0, o.x1 + (o.x1 > o.x0 ? -2.2 : 2.2), u), 0, 9); runPose(c, T * 13 + i, 1); }
        else if (T < o.tj + .45) { const p = arc([o.x1 + (o.x1 > o.x0 ? -2.2 : 2.2), 0, 9], [o.x1, o.h, 9], (T - o.tj) / .45, 2.2); c.g.position.copy(p); resetPose(c); c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; }
        else { c.g.position.set(o.x1, o.h, 9); c.g.rotation.y = 0; cheerPose(c, T + i); c.setFace('grin'); }
      });
      if (T < 6.9) { const k = ease(seg(T, 5.65, 6.9)); look(camera, 6.5, lerp(29, 27, k), lerp(-5, -2, k), 6.5, 27, -17); }
      else { const k = ease(seg(T, 6.9, 9.0)); look(camera, lerp(6, 10, k), lerp(13, 10, k), lerp(40, 34, k), 8, 3, 8); }
      w.tick(T); sh.focus(8, 0, 6);
      const pop = []; if (T > 5.85) pop.push({ text: '11:59', color: '#ffffff', y: .18, t0: 5.85, big: true });
      return { popups: pop, vignette: T < 6.9 ? .35 : 0 };
    }
  };
});

// ---------- 3. Grandmas on fridges (9.0 - 10.55) ----------
S(9.0, 10.55, () => {
  const w = world({ shadow: 20 }); const { scene, camera, sh } = w;
  const gms = [0, 1].map(i => { const f = fridge(scene); f.position.set(30 + i * 5, 0, 8); const g = makeChar({ skin: SKINS.pale, shirt: [0xb06ad6, 0x5aa0ff][i], dress: [0xb06ad6, 0x5aa0ff][i], hair: 'bun', hairColor: 0xe6e6e6, glasses: true, face: 'calm' }); scene.add(g.g); g.g.position.set(30 + i * 5, 5 - 1.5, 8.3); return g; });
  return {
    ...sh, update(T) {
      gms.forEach((g, i) => { sitPose(g); g.armL.rotation.x = -1.1 + Math.sin(T * 9 + i) * .2; g.armR.rotation.x = -1.1 - Math.sin(T * 9 + i) * .2; g.armL.rotation.z = .4; g.armR.rotation.z = -.4; g.head.rotation.y = Math.sin(T * 2 + i) * .3; g.setFace(T > 9.8 ? 'happy' : 'calm'); });
      const k = ease(seg(T, 9.0, 10.55)); look(camera, lerp(29, 31, k), lerp(9, 8, k), lerp(25, 22, k), 32.5, 5.6, 8);
      w.tick(T, 32, 10); sh.focus(32, 0, 8);
      return { popups: T > 9.5 ? [{ text: 'FRIDGE GRANNIES', color: '#ffffff', y: .2, t0: 9.5 }] : [] };
    }
  };
});

// ---------- 4. Dogs on mailboxes (10.55 - 12.3) ----------
S(10.55, 12.3, () => {
  const w = world({ shadow: 20 }); const { scene, camera, sh } = w;
  const dogs = [0, 1, 2].map(i => { const m = mailbox(scene); m.position.set(50 + i * 4.5, 0, 8); const d = dog(scene, [0xb5773a, 0xf2f2f2, 0x333333][i]); d.position.set(50 + i * 4.5, 5.6, 8); d.scale.setScalar(.8); return d; });
  return {
    ...sh, update(T) {
      dogs.forEach((d, i) => { d.userData.wag(T + i); d.rotation.y = Math.sin(T * 3 + i) * .3; d.position.y = 5.6 + Math.abs(Math.sin(T * 6 + i)) * .2; });
      const k = ease(seg(T, 10.55, 12.3)); look(camera, lerp(48, 52, k), lerp(9, 8, k), lerp(26, 23, k), 54.5, 5, 8);
      w.tick(T, 54, 10); sh.focus(54, 0, 8);
      return { popups: T > 11.1 ? [{ text: 'WOOF!', color: '#ffd23a', y: .2, t0: 11.1, big: true }] : [] };
    }
  };
});

// ---------- 5. Mayor on a swing (12.3 - 14.45) ----------
S(12.3, 14.45, () => {
  const w = world({ shadow: 25 }); const { scene, camera, sh } = w;
  const sw = swingSet(scene); sw.position.set(72, 0, 8);
  const mayor = makeChar({ skin: SKINS.light, shirt: 0x2b2b2b, pants: 0x2b2b2b, tie: 0xd6332f, hair: 'tophat', mustache: true, face: 'grin' }); sw.userData.pivot.add(mayor.g); mayor.g.position.set(0, -8.55 - 1.5, -.3);
  const mic = box(mayor.armR, .3, .3, 1.2, 0x333333, 0, -1.9, .6, .05);
  const crowd = []; [[64, -2], [80, -2], [66, 2.5], [79, 2.5]].forEach(([x, z], i) => { const v = vehicle(scene, COLS[i + 2], 8); v.position.set(x, 0, z); const c = randomChar('happy'); c.g.position.set(x, 4.75, z); c.g.rotation.y = x < 72 ? .9 : -.9; scene.add(c.g); crowd.push(c); });
  return {
    ...sh, update(T) {
      sw.userData.pivot.rotation.x = Math.sin(T * 2.6) * .55;
      sitPose(mayor); mayor.armR.rotation.x = -1.6; mayor.armL.rotation.z = -1.2 - Math.sin(T * 6) * .5; mayor.setFace('grin');
      crowd.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -2.5 - Math.sin(T * 12 + i) * .2; c.armR.rotation.z = 2.5 + Math.sin(T * 12 + i) * .2; });
      const k = ease(seg(T, 12.3, 14.45)); look(camera, lerp(80, 76, k), lerp(7, 8, k), lerp(30, 34, k), 72, 5, 8);
      w.tick(T, 72, 10); sh.focus(72, 0, 8);
      return { popups: T > 13.3 ? [{ text: 'VOTE FOR ME!', color: '#ffffff', y: .2, t0: 13.3 }] : [] };
    }
  };
});

// ---------- 6. Pizza by zipline (14.45 - 16.45) ----------
S(14.45, 16.45, () => {
  const w = world({ shadow: 30 }); const { scene, camera, sh } = w;
  const A = new THREE.Vector3(84, 17, -15.5), B = new THREE.Vector3(100, 7, 14);
  box(scene, .6, 8, .6, 0x555555, B.x, 4, B.z, .1);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, A.distanceTo(B), 6), M(0x111111)); cable.position.copy(A).lerp(B, .5); cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); scene.add(cable);
  const guy = makeChar({ skin: SKINS.tan, shirt: 0xd6332f, pants: 0x2b2b2b, hair: 'cap', capColor: 0xd6332f, face: 'grin' }); scene.add(guy.g);
  const pz = box(guy.armL, 2, .3, 2, 0xf4e3c3, 0, -1.9, .9, .05); const lbl = box(pz, 1.2, .05, 1.2, 0xd6332f, 0, .16, 0, .02);
  const roller = box(scene, .6, .4, .4, 0xffd23a, 0, 0, 0, .1);
  return {
    ...sh, update(T) {
      const u = easeIn(seg(T, 14.45, 16.45)) * .7 + seg(T, 14.45, 16.45) * .25; const p = A.clone().lerp(B, u);
      roller.position.copy(p); guy.g.position.set(p.x, p.y - 5.6, p.z); guy.g.rotation.y = Math.atan2(B.x - A.x, B.z - A.z);
      resetPose(guy); guy.armR.rotation.x = Math.PI; guy.armL.rotation.x = -1.4; guy.legL.rotation.x = -.6 + Math.sin(T * 10) * .3; guy.legR.rotation.x = -.2 - Math.sin(T * 10) * .3;
      look(camera, p.x + 12, p.y - 1, p.z + 12, p.x, p.y - 3.5, p.z, .04, T);
      w.tick(T, p.x, p.z); sh.focus(p.x, 0, p.z);
      return { speed: .4, popups: T > 15.2 ? [{ text: 'PIZZA EXPRESS!', color: '#ffd23a', y: .2, t0: 15.2 }] : [] };
    }
  };
});

// ---------- 7. School bus on stilts (16.45 - 19.1) ----------
S(16.45, 19.1, () => {
  const w = world({ shadow: 40 }); const { scene, camera, sh } = w;
  const bus = new THREE.Group(); scene.add(bus); const body = vehicle(bus, 0xffc21a, 13, true); body.position.y = 9;
  const s = sign('SCHOOL BUS', 6, 1.2, '#111', '#ffc21a'); s.position.set(0, 13.4, 1.9); bus.add(s);
  const legs = [[-4.5, 1.2], [4.5, 1.2], [-4.5, -1.2], [4.5, -1.2]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 10, z); bus.add(p); box(p, .45, 10, .45, 0x777777, 0, -5, 0, .1); box(p, 1, .4, 1, 0x333333, 0, -10, 0, .1); return p; });
  const kids = []; for (let i = 0; i < 3; i++) { const c = randomChar('grin'); c.g.scale.setScalar(.45); c.g.position.set(-4 + i * 2.1, 11.7, .4); bus.add(c.g); kids.push(c); }
  return {
    ...sh, update(T) {
      const x = 100 + (T - 16.45) * 4.5; bus.position.set(x, Math.abs(Math.sin(T * 5)) * .4, 0);
      legs.forEach((l, i) => { l.rotation.z = Math.sin(T * 5 + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)) * .25; });
      kids.forEach((c, i) => cheerPose(c, T + i));
      const k = ease(seg(T, 16.45, 19.1)); look(camera, x + lerp(14, 10, k), lerp(3, 7, k), lerp(20, 26, k), x, lerp(9, 10, k), 0);
      w.tick(T, x, 4); sh.focus(x, 0, 0);
      return { popups: T > 17.9 ? [{ text: 'STILTS!', color: '#ffd23a', y: .2, t0: 17.9, big: true }] : [] };
    }
  };
});

// ---------- 8-10. Park: Zoe asleep, 11:59, sirens (19.1 - 29.3) ----------
function park(variant) {
  return () => {
    const w = world({ shadow: 22 }); const { scene, camera, sh } = w;
    const zoe = makeChar({ ...ZOE, face: 'sleep' }); headphones(zoe); scene.add(zoe.g);
    const ppl = []; for (let i = 0; i < 4; i++) { const c = randomChar('shock'); c.g.position.set(-44 + i * 5, 0, -9 - (i % 2) * 2); scene.add(c.g); ppl.push(c); }
    return {
      ...sh, update(T) {
        let out = {};
        if (variant === 'sleep') {
          zoe.g.position.set(-62, .55, 6); zoe.g.rotation.set(-Math.PI / 2, 0, .3); resetPose(zoe); zoe.armL.rotation.z = -.3; zoe.armR.rotation.z = .3; zoe.setFace('sleep'); zoe.hips.position.y = 2 + Math.sin(T * 2) * .05;
          zoe.head.rotation.y = Math.sin(T * 3) * .15; zoe.legR.rotation.x = Math.sin(T * 6) * .2;
          ppl.forEach((c, i) => { c.g.position.x = -44 + i * 5 + (T - 19.1) * 3; c.g.rotation.y = Math.PI / 2; runPose(c, T * 8 + i, .5); c.setFace('happy'); });
          const k = ease(seg(T, 19.1, 24.25)); look(camera, lerp(-48, -58, k), lerp(16, 6, k), lerp(26, 12, k), -62, .8, lerp(4, 5, k));
          w.tick(T, -62, 6); sh.focus(-62, 0, 6);
          const pop = []; if (T > 19.75) pop.push({ text: 'ZOE', color: '#ff5fa2', y: .2, t0: 19.75, big: true }); if (T > 21.1) pop.push({ text: 'Z z z . . .', color: '#ffffff', y: .3, t0: 21.1 });
          out = { popups: pop };
        } else if (variant === 'clock') {
          zoe.visible = false; w.tower.userData.set(11, 59);
          const k = ease(seg(T, 24.25, 26.2)); look(camera, 6.5, 27, lerp(2, -6, k), 6.5, 27, -17, 0, T);
          w.tick(T); sh.focus(6.5, 20, -17);
          out = { vignette: .6, popups: T > 24.9 ? [{ text: '11:59', color: '#ff4040', y: .2, t0: 24.9, big: true }] : [] };
        } else {
          // 26.2 - 29.3 : sirens, grass glows, Zoe wakes up
          const wake = seg(T, 26.9, 27.5), stand = seg(T, 28.2, 28.7);
          zoe.g.rotation.set(lerp(-Math.PI / 2, 0, ease(wake)), 0, lerp(.3, 0, wake)); zoe.g.position.set(-62, lerp(.55, 0, wake), 6);
          resetPose(zoe); if (wake >= 1 && stand < 1) { sitPose(zoe); zoe.g.position.y = -1.4 * (1 - stand); }
          if (stand >= 1) { idlePose(zoe, T); zoe.armL.rotation.z = -2.4; zoe.armR.rotation.z = 2.4; zoe.hips.position.y = 2 + Math.abs(Math.sin(T * 14)) * .3; }
          zoe.setFace(T > 26.9 ? 'shock' : 'sleep');
          ppl.forEach((c, i) => { c.g.position.x = -44 + i * 5 + (T - 26.2) * 5; c.g.rotation.y = Math.PI / 2; runPose(c, T * 14 + i, 1); });
          const k = ease(seg(T, 26.2, 29.3)); look(camera, lerp(-54, -50, k), lerp(5, 8, k), lerp(14, 18, k), -60, 2.5, 5, T < 27 ? .15 : .05, T);
          w.tick(T, -62, 6); sh.focus(-62, 0, 6);
          const pop = []; if (T > 26.45) pop.push({ text: 'SIRENS!', color: '#ff4040', y: .2, t0: 26.45, big: true }); if (T > 28.1) pop.push({ text: 'THE GRASS GLOWS!', color: '#ffb21a', y: .3, t0: 28.1 });
          out = { popups: pop, flash: sirenOn(T) > .5 ? .18 : 0, flashColor: '255,40,40' };
        }
        return out;
      }
    };
  };
}
S(19.1, 24.25, park('sleep'));
S(24.25, 26.2, park('clock'));
S(26.2, 29.3, park('wake'));

// ---------- 11-16. The escape (29.3 - 50.85) ----------
function escape(variant) {
  return () => {
    const w = world({ shadow: 30 }); const { scene, camera, sh } = w;
    const zoe = makeChar({ ...ZOE, face: 'determined' }); headphones(zoe); scene.add(zoe.g);
    const truck = iceTruck(scene); const smoke = smokePuffs(scene); const truckSmoke = smokePuffs(scene);
    const bal = []; BX.forEach((x, i) => { if (x === LX || i % 2) return; const c = randomChar('happy'); c.g.position.set(x, 6.2, -14); scene.add(c.g); bal.push(c); });
    const conf = confettiSystem(scene, 60, new THREE.Vector3(LX, 10, -12));
    const P0 = [-62, 0, 6], PB = [-52, 1.75, 8], PT = [-46.5, 2.85, 8];
    const LAMP = [LX, 5.2, -6.0], BAL = [LX, 6.2, -13.6];
    function zoePos(T) {
      // returns [pos, pose]
      if (T < 29.75) return [new THREE.Vector3(...P0), 'idle'];
      if (T < 30.4) return [arc(P0, PB, seg(T, 29.75, 30.4), 2.5), 'jump'];
      if (T < 30.9) return [new THREE.Vector3(...PB), 'land'];
      if (T < 31.4) return [arc(PB, PT, seg(T, 30.9, 31.4), 2), 'jump'];
      if (T < 32.4) return [new THREE.Vector3(...PT), 'land'];
      const roof = (t) => [truckX(t) - 1, 5 - meltK(t) * 3.2, 2];
      if (T < 33.2) return [arc(PT, roof(33.2), seg(T, 32.4, 33.2), 3), 'jump'];
      if (T < 38.1) return [new THREE.Vector3(...roof(T)), 'roof'];
      if (T < 39.5) return [arc(roof(38.1), LAMP, seg(T, 38.1, 39.5), 4), 'jump'];
      if (T < 41.1) return [null, 'swing'];
      if (T < 41.8) return [arc([LX + .5, 5.2, -7.2], BAL, seg(T, 41.1, 41.8), 2), 'jump'];
      if (T < 48.6) return [new THREE.Vector3(...BAL), 'bal'];
      if (T < 50.2) { const u = ease(seg(T, 48.6, 50.2)); return [new THREE.Vector3(LX + .9, lerp(6.2, 0, u), lerp(-13.6, -6.6, u)), 'down']; }
      return [new THREE.Vector3(LX + .9, 0, -5.4), 'proud'];
    }
    function meltK(T) { return clamp((T - 36.2) / 2.6); }
    return {
      ...sh, update(T) {
        let out = {};
        const tx = truckX(T); truck.position.set(tx, -meltK(T) * 1.2, 2); truck.userData.body.scale.y = 1 - meltK(T) * .6; truck.userData.body.rotation.z = Math.sin(T * 9) * .02 * meltK(T);
        truck.visible = T < 46;
        const [p, pose] = zoePos(T);
        resetPose(zoe); zoe.g.rotation.set(0, 0, 0);
        if (pose === 'swing') { const u = seg(T, 39.5, 41.1); const a = lerp(0, Math.PI * 1.15, ease(u)); zoe.g.position.set(LX + Math.sin(a) * 1.3, 4.6 + Math.sin(u * Math.PI) * .6, -6.5 + Math.cos(a) * 1.3); zoe.g.rotation.y = a + Math.PI / 2; zoe.armR.rotation.x = -2.8; zoe.armR.rotation.z = .9; zoe.legL.rotation.x = -.9; zoe.legR.rotation.x = .4; zoe.g.rotation.z = -.35; }
        else {
          zoe.g.position.copy(p);
          if (pose === 'idle') { idlePose(zoe, T); zoe.g.rotation.y = .6; }
          if (pose === 'jump') { zoe.armL.rotation.z = -2.6; zoe.armR.rotation.z = 2.6; zoe.legL.rotation.x = -1; zoe.legR.rotation.x = .5; zoe.g.rotation.y = T < 33.2 ? Math.PI / 2 : T < 39.5 ? Math.PI * .85 : Math.PI; }
          if (pose === 'land') { zoe.g.rotation.y = Math.PI / 2; zoe.hips.position.y = 1.7; zoe.armL.rotation.z = -1; zoe.armR.rotation.z = 1; }
          if (pose === 'roof') { zoe.g.rotation.y = Math.PI / 2; if (T > 34.2) { zoe.legL.rotation.x = Math.max(0, Math.sin(T * 16)) * -1.2; zoe.legR.rotation.x = Math.max(0, -Math.sin(T * 16)) * -1.2; zoe.hips.position.y = 2 + Math.abs(Math.sin(T * 16)) * .3; zoe.armL.rotation.z = -1.6; zoe.armR.rotation.z = 1.6; } else { zoe.legL.rotation.z = -.3; zoe.legR.rotation.z = .3; zoe.armL.rotation.z = -1.3; zoe.armR.rotation.z = 1.3; } }
          if (pose === 'bal') { zoe.g.rotation.y = 0; if (T > 44.15) cheerPose(zoe, T); else { idlePose(zoe, T); zoe.head.rotation.x = .5; } }
          if (pose === 'down') { zoe.g.rotation.y = Math.PI; zoe.armL.rotation.x = zoe.armR.rotation.x = -2.8; }
          if (pose === 'proud') { zoe.g.rotation.y = .3; zoe.armL.rotation.z = .5; zoe.armR.rotation.z = -.5; zoe.armL.rotation.x = zoe.armR.rotation.x = .3; zoe.head.rotation.x = -.15; zoe.hips.position.y = 2.05; }
        }
        zoe.setFace(T < 34.2 ? 'determined' : T < 41.8 ? 'shock' : T < 44.15 ? 'shock' : 'grin');
        bal.forEach((c, i) => { if (T > 44.15) { cheerPose(c, T + i); c.setFace('grin'); } else { idlePose(c, T + i); c.setFace('shock'); } });
        conf(T > 44.3 && T < 47 ? T - 44.3 : -1);
        smoke(T, new THREE.Vector3(zoe.g.position.x, zoe.g.position.y + .3, zoe.g.position.z), pose === 'roof' && T > 34.2);
        truckSmoke(T * 1.3, new THREE.Vector3(tx, 1.2, 3.5), T > 33 && T < 46);
        const zp = zoe.g.position;
        if (variant === 'parkour') {
          // 29.3 - 34.2
          const fx = clamp(zp.x, -70, -30); look(camera, fx - 5, 9 + (T > 32.4 ? 3 : 0), 29, fx + 2, 4 + (T > 32.4 ? 2.5 : 0), 4, .05, T);
          w.tick(T, fx, 4); sh.focus(fx, 0, 4);
          const pop = []; if (T > 30.4 && T < 31.3) pop.push({ text: 'BENCH!', color: '#ffffff', y: .2, t0: 30.4 }); if (T > 31.4 && T < 32.4) pop.push({ text: 'TRASH CAN!', color: '#7dff6a', y: .2, t0: 31.4 }); if (T > 33.2) pop.push({ text: 'ICE CREAM TRUCK!', color: '#ff8fc8', y: .2, t0: 33.2 });
          out = { popups: pop, speed: T > 32.4 ? .5 : .2 };
        } else if (variant === 'shoes') {
          // 34.2 - 36.0 : smoking shoes close-up
          look(camera, zp.x + 2.5, zp.y + 3.5, zp.z + 12, zp.x, zp.y + 2, zp.z, .06, T);
          w.tick(T, zp.x, zp.z); sh.focus(zp.x, 0, zp.z);
          out = { popups: T > 34.7 ? [{ text: 'HOT HOT HOT!', color: '#ff4040', y: .2, t0: 34.7, big: true }] : [] };
        } else if (variant === 'melt') {
          // 36.0 - 38.0
          look(camera, tx + 4, 7, 17, tx - 1, 3, 2, .08, T);
          w.tick(T, tx, 2); sh.focus(tx, 0, 2);
          out = { popups: T > 37.0 ? [{ text: 'IT\'S MELTING!', color: '#ffb21a', y: .2, t0: 37.0 }] : [] };
        } else if (variant === 'leap') {
          // 38.0 - 44.15
          if (T < 42.0) { const k = ease(seg(T, 38.0, 42.0)); look(camera, lerp(-8, -6, k), lerp(5, 9, k), lerp(20, 16, k), lerp(-20, LX, k), lerp(4.5, 6, k), lerp(0, -9, k), .04, T); }
          else { const k = ease(seg(T, 42.0, 44.15)); look(camera, lerp(-34, -44, k), lerp(16, 22, k), lerp(14, 22, k), LX + 2, 3, -6); }
          w.tick(T, LX, -2); sh.focus(LX, 0, -6);
          const pop = []; if (T > 39.6 && T < 40.6) pop.push({ text: 'GRAB!', color: '#ffffff', y: .2, t0: 39.6 }); if (T > 41.8 && T < 42.9) pop.push({ text: 'SAFE!', color: '#7dff6a', y: .2, t0: 41.8, big: true }); if (T > 43.0) pop.push({ text: 'ALL LAVA!', color: '#ff5a0a', y: .2, t0: 43.0, big: true });
          out = { popups: pop, speed: T > 38.1 && T < 41.8 ? .6 : 0 };
        } else if (variant === 'cheer') {
          // 44.15 - 46.8
          w.tower.userData.set(12, 1);
          const k = ease(seg(T, 44.15, 46.8)); look(camera, lerp(LX + 6, LX + 10, k), lerp(9, 12, k), lerp(4, 10, k), LX + 2, 7, -14);
          w.tick(T, LX, -6); sh.focus(LX, 0, -12);
          out = { popups: T > 45.7 ? [{ text: '12:01', color: '#7dff6a', y: .18, t0: 45.7, big: true }] : T > 44.3 ? [{ text: 'YAAAY!', color: '#ffd23a', y: .2, t0: 44.3 }] : [] };
        } else {
          // 46.8 - 50.85 : lava gone, Zoe climbs down
          const k = ease(seg(T, 46.8, 50.85)); look(camera, lerp(LX - 9, LX - 6, k), lerp(10, 6, k), lerp(14, 12, k), LX, lerp(4.5, 3.5, k), -8);
          w.tick(T, LX, -6); sh.focus(LX, 0, -8);
          const pop = []; if (T > 47.0 && T < 48.3) pop.push({ text: 'LAVA GONE!', color: '#ffffff', y: .2, t0: 47.0 }); if (T > 49.5) pop.push({ text: 'PROUD!', color: '#ffd23a', y: .2, t0: 49.5 });
          out = { popups: pop };
        }
        return out;
      }
    };
  };
}
S(29.3, 34.2, escape('parkour'));
S(34.2, 36.0, escape('shoes'));
S(36.0, 38.0, escape('melt'));
S(38.0, 44.15, escape('leap'));
S(44.15, 46.8, escape('cheer'));
S(46.8, 50.85, escape('down'));

// ---------- 17-19. Twist: the clock is broken (50.85 - end) ----------
function twist(variant) {
  return () => {
    const w = world({ shadow: 30 }); const { scene, camera, sh } = w;
    const zoe = makeChar({ ...ZOE, face: 'happy' }); headphones(zoe); scene.add(zoe.g);
    const tc2 = trashCan(scene); tc2.position.set(LX - 3, 0, -5);
    const disp = sign('REAL TIME\n11:59', 7, 3.6, '#111111', '#ff3030', { border: '#ff3030' }); disp.position.set(-6, 9, -15.7); scene.add(disp);
    return {
      ...sh, update(T) {
        let out = {};
        resetPose(zoe);
        if (variant === 'clock') {
          // 50.85 - 54.0 : look at the clock -> broken
          w.tower.userData.set(12, 1 + (T > 53.4 ? Math.sin(T * 30) * 2 : 0), T > 53.4);
          zoe.g.position.set(LX + 3, 0, -2); zoe.g.rotation.y = .9; idlePose(zoe, T); zoe.head.rotation.x = -.5; zoe.setFace(T > 53.4 ? 'shock' : 'happy');
          if (T < 52.2) { const k = ease(seg(T, 50.85, 52.2)); look(camera, LX + 6, 4, 6, lerp(LX + 3, 6.5, k), lerp(4, 22, k), lerp(-2, -17, k)); }
          else { const k = ease(seg(T, 52.2, 54.0)); look(camera, 6.5, 27, lerp(4, -3, k), 6.5, 27, -17, T > 53.4 ? .12 : 0, T); }
          w.tick(T); sh.focus(6.5, 0, -12);
          out = { popups: T > 53.55 ? [{ text: 'BROKEN!', color: '#ff4040', y: .2, t0: 53.55, big: true }] : [] };
        } else if (variant === 'real') {
          // 54.0 - 58.2 : real time 11:59 -> lava rises
          w.tower.userData.set(12, 1, true);
          const jumpU = seg(T, 57.4, 57.9);
          if (T < 57.4) { zoe.g.position.set(LX + 1, 0, -2); idlePose(zoe, T); zoe.g.rotation.y = .3; zoe.head.rotation.x = -.3; zoe.armL.rotation.z = -2.3; zoe.armR.rotation.z = 2.3; }
          else { zoe.g.position.copy(arc([LX + 1, 0, -2], [LX - 3, 2.85, -5], jumpU, 2)); zoe.armL.rotation.z = -2.6; zoe.armR.rotation.z = 2.6; zoe.g.rotation.y = -.6; }
          zoe.setFace('shock');
          if (T < 55.3) { const k = ease(seg(T, 54.0, 55.3)); look(camera, LX + 2, 5, 12, lerp(LX + 1, -6, k), lerp(4, 9, k), lerp(-2, -15, k)); }
          else if (T < 56.6) look(camera, -6, 9, -4, -6, 9, -15.7, .03, T);
          else { const k = ease(seg(T, 56.6, 58.2)); look(camera, lerp(LX + 4, LX + 6, k), lerp(4, 8, k), lerp(9, 13, k), LX - 1, 2.5, -3.5, .12, T); }
          w.tick(T, LX, -3); sh.focus(LX, 0, -3);
          const pop = []; if (T > 55.6 && T < 56.6) pop.push({ text: '11:59', color: '#ff3030', y: .2, t0: 55.6, big: true }); if (T > 56.7) pop.push({ text: 'RIGHT NOW!', color: '#ff3030', y: .2, t0: 56.7, big: true });
          out = { popups: pop, flash: sirenOn(T) > .5 ? .2 : 0, flashColor: '255,40,40', vignette: .3 };
        } else {
          // 58.2 - end : Zoe stuck on a trash can, lava everywhere
          w.tower.userData.set(12, 1, true);
          zoe.g.position.set(LX - 3, 2.85 + Math.abs(Math.sin(T * 7)) * .15, -5); zoe.g.rotation.y = .4; zoe.setFace('shock');
          zoe.armL.rotation.z = -1.6 - Math.sin(T * 8) * .5; zoe.armR.rotation.z = 1.6 + Math.sin(T * 8 + 1) * .5; zoe.hips.rotation.z = Math.sin(T * 4) * .12;
          const k = ease(seg(T, 58.2, TOTAL)); look(camera, lerp(LX + 2, LX + 7, k), lerp(5, 11, k), lerp(8, 16, k), LX - 3, 3.5, -5);
          w.tick(T, LX - 3, -3); sh.focus(LX, 0, -5);
          out = { endcard: T - 59.4, popups: T < 59.4 ? [{ text: 'WOULD YOU MAKE IT?', color: '#ffd23a', y: .2, t0: 58.3 }] : [] };
        }
        return out;
      }
    };
  };
}
S(50.85, 54.0, twist('clock'));
S(54.0, 58.2, twist('real'));
S(58.2, TOTAL, twist('end'));
