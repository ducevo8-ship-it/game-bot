import * as THREE from 'three';
const $ = (i) => document.getElementById(i);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const mk = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Renderer, cảnh, ánh sáng ---------- */
let R;
try { R = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { document.body.insertAdjacentHTML('beforeend', '<p style="padding:30px;position:relative">Thiết bị này không hỗ trợ đồ họa 3D (WebGL).</p>'); throw e; }
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(innerWidth, innerHeight); R.domElement.id = 'c'; document.body.prepend(R.domElement);
const cam = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 300), scene = new THREE.Scene();
addEventListener('resize', () => { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
const MAPS = [
  { n: 'Rừng tre', sky: 0x86d0e8, ground: 0x2f8f4e, acc: 0xffd23f },
  { n: 'Phố đêm', sky: 0x1b0d3f, ground: 0x1a1040, acc: 0x5ff0ff },
  { n: 'Sa mạc', sky: 0xffb870, ground: 0xd9a05b, acc: 0xfff1c2 },
  { n: 'Băng giá', sky: 0xbfe6ff, ground: 0xeef8ff, acc: 0x7fd4ff },
  { n: 'Dung nham', sky: 0x3a0a06, ground: 0x3a120a, acc: 0xff8a3a },
];
const LW = 2.4, RW = 7.2, SEG = 300, EV = ['', 'coins', 'speed', 'dark'], EVT = { coins: 'Mưa xu!', speed: 'Gió lốc, tăng tốc!', dark: 'Màn đêm buông xuống' };
const seg = (s) => Math.max(0, Math.floor(s / SEG)), mi = (s) => seg(s) % 5, ev = (s) => EV[seg(s) % 4];
const skyC = new THREE.Color(MAPS[0].sky), tmpC = new THREE.Color();
scene.background = skyC; scene.fog = new THREE.Fog(skyC, 40, 150);
const hemi = new THREE.HemisphereLight(0xffffff, 0x556677, 1.0), sun = new THREE.DirectionalLight(0xffffff, 0.9);
scene.add(hemi, sun, sun.target);
const mat = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
const BOX = new THREE.BoxGeometry(1, 1, 1);
const B = (w, h, d, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(BOX, m); q.scale.set(w, h, d); q.position.set(x, y, z); return q; };
const groundM = mat(MAPS[0].ground), ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), groundM); ground.rotation.x = -Math.PI / 2; scene.add(ground);
const rtex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#4a4f5e'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#e8e2c8'; x.fillRect(0, 0, 5, 128); x.fillRect(123, 0, 5, 128);
  x.fillStyle = '#aab0c4'; x.fillRect(41, 0, 3, 64); x.fillRect(84, 0, 3, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 20); return t;
})();
const road = new THREE.Mesh(new THREE.PlaneGeometry(RW, 160), new THREE.MeshLambertMaterial({ map: rtex })); road.rotation.x = -Math.PI / 2; scene.add(road);

/* ---------- Trang trí hai bên đường ---------- */
function decoSlot() {
  const G = new THREE.Group(), v = [];
  let q = new THREE.Group(); q.add(B(0.4, 1.4, 0.4, mat(0x6b4a2b), 0, 0.7, 0)); const c = new THREE.Mesh(new THREE.ConeGeometry(1.6, 4, 7), mat(0x2f9e5e)); c.position.y = 3.2; q.add(c); v.push(q);
  q = new THREE.Group(); q.add(B(0.3, 6, 0.3, mat(0x1b1b2a), 0, 3, 0)); q.add(B(2.2, 0.35, 0.35, new THREE.MeshBasicMaterial({ color: 0x5ff0ff }), 0, 6, 0)); v.push(q);
  q = new THREE.Group(); const cm = mat(0x3f8f4a); q.add(B(0.7, 3.4, 0.7, cm, 0, 1.7, 0), B(1.2, 0.5, 0.5, cm, -0.9, 1.7, 0), B(0.5, 1.4, 0.5, cm, -1.4, 2.3, 0), B(1.2, 0.5, 0.5, cm, 0.9, 1.2, 0), B(0.5, 1.2, 0.5, cm, 1.4, 1.7, 0)); v.push(q);
  q = new THREE.Group(); const cr = new THREE.Mesh(new THREE.OctahedronGeometry(1.3), mat(0xcdeaff, { emissive: 0x4aa8ff, emissiveIntensity: 0.4 })); cr.scale.y = 2.4; cr.position.y = 2.6; q.add(cr); v.push(q);
  q = new THREE.Group(); const sp = new THREE.Mesh(new THREE.ConeGeometry(1.4, 5, 5), mat(0x1c0a08)); sp.position.y = 2.5; const tp = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.4, 5), new THREE.MeshBasicMaterial({ color: 0xff8a3a })); tp.position.y = 4.6; q.add(sp, tp); v.push(q);
  v.forEach((x) => G.add(x)); G.userData.v = v; return G;
}
const decos = [];
for (let i = 0; i < 14; i++) for (const sd of [-1, 1]) { const g = decoSlot(); g.userData.s = i * 11 + (sd > 0 ? 5 : 0); g.userData.sd = sd; g.userData.o = 7 + (i % 3) * 2; scene.add(g); decos.push(g); }

/* ---------- Ninja 3D ---------- */
function makeNinja(col) {
  const dark = mat(0x14141c), acc = mat(col, { emissive: col, emissiveIntensity: 0.4 }), G = new THREE.Group(), P = new THREE.Group(), I = new THREE.Group();
  P.position.y = 1; I.position.y = -1; P.add(I); G.add(P);
  const leg = (x) => { const g = new THREE.Group(); g.position.set(x, 0.8, 0); g.add(B(0.26, 0.8, 0.28, dark, 0, -0.4, 0)); I.add(g); return g; };
  const arm = (x) => { const g = new THREE.Group(); g.position.set(x, 1.55, 0); g.add(B(0.2, 0.75, 0.22, dark, 0, -0.36, 0)); I.add(g); return g; };
  const u = { legL: leg(-0.2), legR: leg(0.2), armL: arm(-0.5), armR: arm(0.5), P };
  I.add(B(0.75, 0.95, 0.42, dark, 0, 1.2, 0), B(0.78, 0.12, 0.46, acc, 0, 0.85, 0));
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 10), dark); h.position.y = 1.95; I.add(h);
  I.add(B(0.66, 0.13, 0.66, acc, 0, 2.0, 0));
  const sc = new THREE.Group(); sc.position.set(0, 2.0, 0.3); sc.add(B(0.12, 0.08, 0.9, acc, 0, 0, 0.45), B(0.12, 0.08, 0.7, acc, 0.08, -0.12, 0.35)); I.add(sc); u.scarf = sc;
  G.userData = u; return G;
}
function anim(N, st, t, spd) {
  const u = N.userData, ph = t * (7 + spd * 0.45); let lx = 0, rx = 0, al = 0, ar = 0, bx = -0.1, py = 0, pr = 0, pz = 0;
  if (st === 'run') { lx = Math.sin(ph); rx = -lx; al = -lx * 0.9; ar = lx * 0.9; bx = -0.2; py = Math.abs(Math.sin(ph)) * 0.07; }
  else if (st === 'jump') { lx = 0.8; rx = -0.5; al = ar = 2.5; }
  else if (st === 'flip') { lx = rx = 1.3; al = ar = 1.4; pr = -t * 15; }
  else if (st === 'slide') { lx = rx = 1.3; al = ar = 1.2; pr = 1.15; py = -0.5; }
  else if (st === 'stum') { pz = Math.sin(t * 28) * 0.28; al = Math.sin(t * 25) * 1.4; ar = -al; lx = 0.3; bx = 0.2; }
  else if (st === 'fall') { pr = -1.5; py = -0.6; al = ar = 1.5; }
  else if (st === 'win') { al = ar = 2.9; lx = Math.sin(t * 12) * 0.4; rx = -lx; py = Math.abs(Math.sin(t * 8)) * 0.25; }
  u.legL.rotation.x = lx; u.legR.rotation.x = rx; u.armL.rotation.x = al; u.armR.rotation.x = ar;
  u.P.rotation.x = pr + bx; u.P.rotation.z = pz; u.P.position.y = 1 + py; u.scarf.rotation.y = Math.sin(t * 16) * 0.5; u.scarf.rotation.x = -0.25 - spd * 0.02;
}
function makeBeast() {
  const G = new THREE.Group(), pu = mat(0x6a22d8, { emissive: 0x2a0870, emissiveIntensity: 0.6 }), wh = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const b = new THREE.Mesh(new THREE.SphereGeometry(1.6, 18, 14), pu); b.scale.set(1.2, 1.1, 1); b.position.y = 1.7; G.add(b);
  for (const sd of [-1, 1]) {
    const hn = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.4, 8), mat(0x2b0a66)); hn.position.set(sd * 1.1, 3.5, 0); hn.rotation.z = -sd * 0.4; G.add(hn);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), wh); e.position.set(sd * 0.75, 2.3, 1.25); G.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2b5e })); p.position.set(sd * 0.75, 2.3, 1.7); G.add(p);
  }
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), new THREE.MeshBasicMaterial({ color: 0x14001f })); m.scale.set(1.3, 0.6, 0.5); m.position.set(0, 1.0, 1.45); G.add(m);
  for (let i = -2; i <= 2; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 5), wh); t.position.set(i * 0.38, 1.25, 1.75); t.rotation.x = Math.PI; G.add(t); }
  return G;
}
function label(text, col) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.font = '900 72px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.lineWidth = 12; x.strokeStyle = 'rgba(0,0,0,.6)'; x.strokeText(text, 256, 88); x.fillStyle = col || '#fff'; x.fillText(text, 256, 88);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); s.scale.set(4, 1, 1); return s;
}
const ICONS = { magnet: ['🧲', '#ff5c7a', 'Nam châm hút xu!'], shield: ['🛡', '#4dffb5', 'Có khiên!'], rocket: ['🚀', '#ffb02e', 'Tên lửa, bay qua mọi thứ!'], board: ['🛹', '#35e0ff', 'Lên ván trượt hover!'] };
const iconTex = {}; for (const [k, v] of Object.entries(ICONS)) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#0d1020'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.strokeStyle = v[1]; x.lineWidth = 8; x.stroke(); x.font = '64px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v[0], 64, 70); iconTex[k] = new THREE.CanvasTexture(c); }

/* ---------- Trạng thái ---------- */
const RACE_LEN = 700;
let S = 'menu', mode = 'endless', P, others = {}, rng, spawnS, objs, plats, chaser, t = 0, shake = 0, cd = 0, online = null, lastSeg = 0, lastEv = '', darkA = 0, sendT = 0, nextGate = SEG, fov = 68, timeLeft = 0;
let best = +localStorage.getItem('ninja-best') || 0; $('name').value = localStorage.getItem('ninja-name') || '';
const myName = () => { const n = $('name').value.trim() || 'Ninja'; localStorage.setItem('ninja-name', n); return n; };
const me = makeNinja(0x35e0ff); scene.add(me);
const blob = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.35, depthWrite: false })); blob.rotation.x = -Math.PI / 2; scene.add(blob);
const bubble = new THREE.Mesh(new THREE.SphereGeometry(1.5, 18, 14), new THREE.MeshBasicMaterial({ color: 0x4dffb5, transparent: true, opacity: 0.22, depthWrite: false })); scene.add(bubble);
const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: 0xff5c7a, transparent: true, opacity: 0.7 })); ring.rotation.x = Math.PI / 2; scene.add(ring);
const hov = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 20), new THREE.MeshBasicMaterial({ color: 0x35e0ff })); hov.scale.set(1, 1, 1.5); scene.add(hov);
const flame = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.6, 8), new THREE.MeshBasicMaterial({ color: 0xffa21f })); flame.rotation.x = Math.PI; scene.add(flame);
const beast = makeBeast(); scene.add(beast);
const NP = 240, pg = new THREE.BufferGeometry(), pP = new Float32Array(NP * 3).fill(-99), pC = new Float32Array(NP * 3), pV = new Float32Array(NP * 3), pL = new Float32Array(NP); let pi = 0;
pg.setAttribute('position', new THREE.BufferAttribute(pP, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pC, 3));
const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.25, vertexColors: true, transparent: true, depthWrite: false })); pts.frustumCulled = false; scene.add(pts);
const ppos = new THREE.Vector3();
function burst(n, hex, sp = 4) { const c = new THREE.Color(hex); for (let i = 0; i < n; i++) { const j = pi++ % NP; pP[j * 3] = ppos.x; pP[j * 3 + 1] = ppos.y + 0.3; pP[j * 3 + 2] = ppos.z; pV[j * 3] = (Math.random() - 0.5) * sp; pV[j * 3 + 1] = Math.random() * sp; pV[j * 3 + 2] = (Math.random() - 0.5) * sp; pL[j] = 0.7; pC[j * 3] = c.r; pC[j * 3 + 1] = c.g; pC[j * 3 + 2] = c.b; } }

/* ---------- Vật thể ---------- */
const M = { gold: mat(0xffd23f, { emissive: 0xaa7a00, emissiveIntensity: 0.6 }), red: mat(0xff4d6d), white: mat(0xffffff), purple: mat(0x9b6bff), orange: mat(0xe8590c), yel: mat(0xffd23f), plat: mat(0x5aa9ff, { emissive: 0x123a66, emissiveIntensity: 0.5 }) };
const COIN = new THREE.CylinderGeometry(0.38, 0.38, 0.1, 16); COIN.rotateX(Math.PI / 2);
function addObj(o) {
  let m;
  if (o.k === 'coin') m = new THREE.Mesh(COIN, M.gold);
  else if (o.k === 'item') { m = new THREE.Group(); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex[o.t], depthWrite: false })); s.scale.set(1.5, 1.5, 1); m.add(s); }
  else if (o.k === 'low') { m = new THREE.Group(); m.add(B(2, 0.7, 0.6, M.red, 0, 0.35, 0)); for (let i = -1; i <= 1; i++) m.add(B(0.3, 0.72, 0.62, M.white, i * 0.6, 0.35, 0)); }
  else if (o.k === 'high') { m = new THREE.Group(); m.add(B(0.25, 2.3, 0.4, M.purple, -1, 1.15, 0), B(0.25, 2.3, 0.4, M.purple, 1, 1.15, 0), B(2.2, 0.7, 0.45, M.purple, 0, 1.65, 0), B(2.2, 0.12, 0.47, M.white, 0, 1.65, 0)); }
  else if (o.k === 'wall') { m = new THREE.Group(); m.add(B(2.2, 2.4, 0.9, M.orange, 0, 1.2, 0), B(2.24, 0.3, 0.94, M.yel, 0, 2.3, 0), B(2.24, 0.3, 0.94, M.yel, 0, 0.15, 0)); }
  else if (o.k === 'plat') {
    m = new THREE.Group(); const hyp = Math.hypot(o.ramp, o.h), r = B(2.2, 0.3, hyp, M.plat); r.position.set(0, o.h / 2, -o.ramp / 2); r.rotation.x = Math.atan2(o.h, o.ramp); m.add(r);
    m.add(B(2.2, o.h, o.len - o.ramp, M.plat, 0, o.h / 2 - 0.15, -(o.ramp + (o.len - o.ramp) / 2)), B(2.3, 0.08, o.len - o.ramp, M.yel, 0, o.h + 0.0, -(o.ramp + (o.len - o.ramp) / 2)));
    m.position.set((o.l - 1) * LW, o.by || 0, -o.s); m.userData.fixed = 1;
  } else if (o.k === 'gate') {
    m = new THREE.Group(); const gm = new THREE.MeshBasicMaterial({ color: MAPS[(seg(o.s)) % 5].acc }), W2 = RW / 2 + 0.8;
    m.add(B(0.6, 6, 0.6, gm, -W2, 3, 0), B(0.6, 6, 0.6, gm, W2, 3, 0), B(RW + 2, 0.8, 0.7, gm, 0, 6, 0)); const l = label(MAPS[seg(o.s) % 5].n, '#fff'); l.position.set(0, 7.4, 0); l.scale.set(6, 1.5, 1); m.add(l);
    m.position.set(0, 0, -o.s); m.userData.fixed = 1;
  }
  o.m = m; scene.add(m); objs.push(o); if (o.k === 'plat') plats.push(o);
}
function placeObj(o) { if (o.m.userData.fixed) return; const by = o.by || 0; o.m.position.set((o.l - 1) * LW, o.k === 'coin' ? by + 0.9 + Math.sin(t * 5 + o.s) * 0.1 : o.k === 'item' ? by + 1.1 + Math.sin(t * 4) * 0.2 : by, -o.s); if (o.k === 'coin') o.m.rotation.y = t * 3; }
function groundH(s, x) { let h = 0; for (const p of plats) { if (Math.abs(x - p.l) > 0.62) continue; const q = s - p.s; if (q < 0 || q > p.len) continue; h = Math.max(h, q < p.ramp ? p.h * q / p.ramp : p.h); } return h; }

function reset(m, seed) {
  mode = m; rng = mk(seed || (Math.random() * 1e9) | 0);
  if (objs) objs.forEach((o) => scene.remove(o.m));
  objs = []; plats = []; spawnS = 32; nextGate = SEG; lastSeg = 0; lastEv = ''; darkA = 0;
  P = { s: 0, x: 1, lane: 1, y: 0, vy: 0, gr: true, slide: 0, stum: 0, lives: 5, coins: 0, jumps: 0, v: 0, t: 0, dead: false, win: false, it: false, mag: 0, shield: 0, rocket: 0, board: 0, inv: 0 };
  chaser = { gap: 16 }; timeLeft = 60;
}
function spawn() {
  while (spawnS < P.s + 120) {
    if (spawnS >= nextGate) { addObj({ k: 'gate', s: nextGate, l: 1 }); nextGate += SEG; }
    const gap = Math.max(12, 20 - spawnS / 80), r = rng(), e = ev(spawnS), pr = mode === 'climb' ? 0.55 : 0.22;
    if (r < pr && spawnS > 60) {
      const l = (rng() * 3) | 0, len = 26; addObj({ k: 'plat', s: spawnS, l, len, ramp: 7, h: 1.5, by: 0 });
      for (let k = 0; k < 8; k++) addObj({ k: 'coin', s: spawnS + 9 + k * 2, l, by: 1.5 });
      if (rng() < 0.5) addObj({ k: 'low', s: spawnS + 20, l, by: 1.5 });
      if (mode === 'climb' || rng() < 0.3) { addObj({ k: 'plat', s: spawnS + len + 2, l, len: 18, ramp: 5, h: 3, by: 0 }); for (let k = 0; k < 6; k++) addObj({ k: 'coin', s: spawnS + len + 9 + k * 2, l, by: 3 }); spawnS += 20; }
      for (let k = 0; k < 4; k++) addObj({ k: 'coin', s: spawnS + 6 + k * 4, l: (l + 1) % 3, by: 0 });
      spawnS += len + 10; continue;
    }
    if (r < 0.37) { const l = (rng() * 3) | 0; for (let k = 0; k < 7; k++) addObj({ k: 'coin', s: spawnS + k * 2, l, by: 0 }); }
    else {
      const f = (rng() * 3) | 0; let n = 0;
      for (let l = 0; l < 3; l++) { if (l === f) continue; if (rng() < (spawnS < 150 ? 0.4 : 0.55) || (l === (f + 2) % 3 && !n)) { addObj({ k: ['low', 'high', 'wall'][(rng() * 3) | 0], s: spawnS, l, by: 0 }); n++; } }
      for (let k = 0; k < 3; k++) addObj({ k: 'coin', s: spawnS + k * 2.5 - 2.5, l: f, by: 0 });
      if (rng() < 0.22) addObj({ k: 'item', t: ['magnet', 'shield', 'rocket', 'board'][(rng() * 4) | 0], s: spawnS + gap * 0.5, l: f, by: 0 });
    }
    if (e === 'coins' || mode === 'time') { const l = (rng() * 3) | 0; for (let k = 0; k < 5; k++) addObj({ k: 'coin', s: spawnS + gap * 0.5 + k * 2, l, by: 0 }); }
    spawnS += gap + rng() * 4;
  }
}
const stOf = (p) => p.dead ? 'fall' : p.win || p.rocket > 0 ? 'win' : p.stum > 0 ? 'stum' : !p.gr ? (p.jumps > 1 ? 'flip' : 'jump') : p.slide > 0 ? 'slide' : 'run';

/* ---------- Cập nhật ---------- */
function getItem(k) { toast(ICONS[k][2]); burst(24, ICONS[k][1], 7); if (k === 'magnet') P.mag = 9; if (k === 'shield') P.shield = 1; if (k === 'rocket') { P.rocket = 5; P.board = 0; } if (k === 'board') P.board = 12; }
function hit() {
  if (P.rocket > 0) return;
  if (P.shield || P.board > 0) { P.shield = 0; P.board = 0; P.inv = 1; shake = 0.5; burst(28, '#4dffb5', 8); toast('Vật phẩm đã đỡ cú va chạm!'); return; }
  P.stum = 0.9; shake = 0.7; chaser.gap -= 3; burst(24, '#ff5c7a', 8);
  if (mode === 'endless' && --P.lives <= 0) over('Hết mạng!');
}
function banner(name, sub) { const b = $('banner'), w = $('wipe'); b.innerHTML = `<b>${name}</b><small>${sub}</small>`; for (const el of [b, w]) { el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); } }
function upd(dt) {
  t += dt; P.t += dt;
  if (S === 'menu' || S === 'lobby') { P.s += 9 * dt; P.x = 1 + Math.sin(t * 0.7) * 0.9; P.v = 9; return; }
  if (S === 'play' && cd > 0) {
    cd -= dt; const n = Math.ceil(cd);
    if (cd > 0) { if ($('big').dataset.n != n) { $('big').dataset.n = n; $('big').innerHTML = '<span>' + n + '</span>'; } return; }
    $('big').dataset.n = ''; $('big').innerHTML = '<span>CHẠY!</span>'; setTimeout(() => ($('big').innerHTML = ''), 700); banner(MAPS[0].n, 'Bắt đầu!');
  }
  const e = ev(P.s); let v0 = Math.min(17, 8 + P.s / 120); if (e === 'speed') v0 *= 1.2; if (P.it) v0 *= 1.1; if (P.rocket > 0) v0 *= 1.5; else if (P.board > 0) v0 *= 1.1;
  if (S === 'play') {
    P.v = lerp(P.v, v0 * (P.stum > 0 ? 0.55 : 1), Math.min(1, dt * 2)); P.s += P.v * dt; P.x = lerp(P.x, P.lane, Math.min(1, dt * 12));
    P.slide = Math.max(0, P.slide - dt); P.stum = Math.max(0, P.stum - dt); P.mag = Math.max(0, P.mag - dt); P.rocket = Math.max(0, P.rocket - dt); P.board = Math.max(0, P.board - dt); P.inv = Math.max(0, P.inv - dt); if (P.rocket > 0) P.inv = 1;
    const gh = groundH(P.s, P.x);
    if (P.rocket > 0) { P.y = lerp(P.y, gh + 3.2, Math.min(1, dt * 5)); P.vy = 0; P.gr = false; }
    else if (P.gr) { if (gh < P.y - 0.08) { P.gr = false; P.vy = 0; } else P.y = gh; }
    if (!P.gr && P.rocket <= 0) { P.vy -= 30 * dt; P.y += P.vy * dt; if (P.y <= gh && P.vy <= 0) { P.y = gh; P.vy = 0; P.gr = true; P.jumps = 0; ppos.set((P.x - 1) * LW, P.y, -P.s); burst(8, '#ffffff', 3); } }
    spawn();
    if (P.mag > 0) for (const o of objs) if (o.k === 'coin' && !o.d && o.s - P.s > -1 && o.s - P.s < 14) { o.s = lerp(o.s, P.s, Math.min(1, dt * 7)); o.l = lerp(o.l, P.x, Math.min(1, dt * 7)); o.by = lerp(o.by || 0, P.y, Math.min(1, dt * 7)); }
    for (const o of objs) {
      const ds = o.s - P.s; if (o.d || ds > 0.8 || ds < -0.8 || o.k === 'plat' || o.k === 'gate' || Math.abs(P.x - o.l) > 0.55) continue;
      const rel = P.y - (o.by || 0);
      if (o.k === 'coin') { if (rel > -1 && rel < 2.4) { o.d = 1; o.m.visible = false; P.coins++; ppos.set((o.l - 1) * LW, P.y + 1, -P.s); burst(4, '#ffd23f', 4); } continue; }
      if (o.k === 'item') { if (rel > -1 && rel < 2.4) { o.d = 1; o.m.visible = false; getItem(o.t); } continue; }
      if (P.rocket > 0 || rel > 2.6 || rel < -2) continue;
      const ok = o.k === 'low' ? rel > 0.8 : o.k === 'high' ? P.slide > 0 && P.gr : false;
      if (!ok && P.stum <= 0 && P.inv <= 0) { o.d = 1; hit(); }
    }
    for (let i = objs.length - 1; i >= 0; i--) if (objs[i].s < P.s - 14 - (objs[i].len || 0)) { scene.remove(objs[i].m); const o = objs.splice(i, 1)[0]; const pi2 = plats.indexOf(o); if (pi2 >= 0) plats.splice(pi2, 1); }
    if (mode === 'chase') { chaser.gap = Math.min(24, chaser.gap + (P.v - v0 * 0.9) * dt); if (chaser.gap <= 1.6) over('Quái bắt được bạn!'); }
    if (mode === 'time') { timeLeft -= dt; if (timeLeft <= 0) over('Hết giờ!'); }
    if (seg(P.s) !== lastSeg) { lastSeg = seg(P.s); banner(MAPS[mi(P.s)].n, ev(P.s) ? EVT[ev(P.s)] : 'Bản đồ mới'); shake = 0.5; fov = 84; }
    if (e !== lastEv) { lastEv = e; if (EVT[e]) toast(EVT[e]); }
    if (mode === 'race' && P.s >= RACE_LEN && !P.win) { P.win = true; sock && sock.emit('finish'); }
    if (online && sock && (sendT += dt) > 0.07) { sendT = 0; sock.volatile.emit('state', { z: P.s, x: P.x, h: P.y, st: stOf(P) }); }
  }
  for (const o of Object.values(others)) { o.s = lerp(o.s, o.ts, 0.25); o.x = lerp(o.x, o.tx, 0.3); }
  shake = Math.max(0, shake - dt * 2);
}

/* ---------- Vẽ ---------- */
const camP = new THREE.Vector3(0, 4, 8), look = new THREE.Vector3();
function render(dt) {
  const mp = MAPS[mi(P.s)], e = ev(P.s), s = P.s, px = (P.x - 1) * LW, vis = S === 'menu' || S === 'lobby' ? 1 : 0;
  skyC.lerp(tmpC.set(mp.sky), Math.min(1, dt * 1.5)); groundM.color.lerp(tmpC.set(mp.ground), Math.min(1, dt * 1.5));
  darkA = lerp(darkA, e === 'dark' ? 1 : 0, Math.min(1, dt * 2)); scene.fog.color.copy(skyC); scene.fog.near = lerp(40, 7, darkA); scene.fog.far = lerp(150, 46, darkA);
  hemi.color.copy(skyC); hemi.intensity = lerp(1.0, 0.45, darkA); sun.intensity = lerp(0.9, 0.35, darkA); sun.position.set(px - 8, 14, -s + 6); sun.target.position.set(px, 0, -s - 6);
  ground.position.set(0, 0, -s); road.position.set(0, 0.01, -s - 50); rtex.offset.y = ((s + 50) / 8) % 1;
  for (const d of decos) {
    const u = d.userData; if (u.s < s - 14) u.s += 14 * 11;
    d.position.set(u.sd * (RW / 2 + u.o), 0, -u.s); const m = mi(u.s); u.v.forEach((v, i) => (v.visible = i === m));
  }
  const gh = P.y, st = S === 'menu' ? 'run' : stOf(P);
  me.position.set(px, P.y + (P.board > 0 ? 0.25 : 0), -s); anim(me, st, P.t, P.v);
  ppos.set(px, P.y, -s);
  blob.position.set(px, groundH(s, P.x) + 0.03, -s); blob.scale.setScalar(clamp(1 - (P.y - groundH(s, P.x)) * 0.15, 0.4, 1));
  bubble.visible = !!P.shield; bubble.position.set(px, P.y + 1.1, -s);
  ring.visible = P.mag > 0; ring.position.set(px, P.y + 1, -s); ring.scale.setScalar(1.3 + ((t * 2) % 1) * 1.4);
  hov.visible = P.board > 0; hov.position.set(px, P.y + 0.1, -s); flame.visible = P.rocket > 0; flame.position.set(px, P.y - 0.3, -s + 0.1); flame.scale.set(1, 0.8 + Math.random() * 0.7, 1);
  me.visible = true;
  beast.visible = mode === 'chase' && S === 'play'; if (beast.visible) { beast.position.set(lerp(beast.position.x, px, 0.1), 0.2 + Math.abs(Math.sin(t * 8)) * 0.3, -(s - chaser.gap)); beast.scale.setScalar(1.1 + Math.sin(t * 9) * 0.04); }
  $('danger').style.opacity = beast.visible ? clamp((10 - chaser.gap) / 8, 0, 1) * (0.6 + 0.4 * Math.sin(t * 14)) : 0;
  for (const o of objs) if (o.k === 'coin' || o.k === 'item') placeObj(o);
  for (const o of Object.values(others)) { if (!o.m) continue; o.m.position.set((o.x - 1) * LW, o.h, -o.s); anim(o.m, o.st || 'run', t, 12); o.lb.position.set((o.x - 1) * LW, o.h + 3.2, -o.s); }
  let k = 0; for (let i = 0; i < NP; i++) { if (pL[i] > 0) { pL[i] -= dt; pP[i * 3] += pV[i * 3] * dt; pP[i * 3 + 1] += pV[i * 3 + 1] * dt; pP[i * 3 + 2] += pV[i * 3 + 2] * dt; pV[i * 3 + 1] -= 9 * dt; } else pP[i * 3 + 1] = -99; } pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
  /* camera */
  fov = lerp(fov, 68 + Math.min(14, P.v * 0.5), Math.min(1, dt * 3)); cam.fov = fov; cam.updateProjectionMatrix();
  const target = vis ? new THREE.Vector3(px + 3.4, 2.1, -s + 4.2) : new THREE.Vector3(px * 0.6, 3.3 + P.y * 0.7, -s + 6.5);
  camP.lerp(target, Math.min(1, dt * (vis ? 3 : 7))); cam.position.copy(camP);
  if (shake > 0) cam.position.add(new THREE.Vector3((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake, 0));
  look.set(vis ? px : px * 0.5, P.y + 1.3, vis ? -s : -s - 9); cam.lookAt(look);
  R.render(scene, cam);
  if (S === 'play') { $('hDist').textContent = Math.floor(P.s) + ' m'; $('hCoin').textContent = P.coins; $('hLife').textContent = mode === 'endless' ? '♥'.repeat(Math.max(0, P.lives)) : mode === 'time' ? Math.ceil(Math.max(0, timeLeft)) + ' giây' : ''; $('hPw').textContent = [P.shield ? 'Khiên' : '', P.mag > 0 ? 'Nam châm ' + Math.ceil(P.mag) : '', P.rocket > 0 ? 'Tên lửa ' + Math.ceil(P.rocket) : '', P.board > 0 ? 'Ván ' + Math.ceil(P.board) : ''].filter(Boolean).join('  '); $('mapName').textContent = mp.n; }
}

/* ---------- Điều khiển ---------- */
function act(a) {
  if (S !== 'play' || cd > 0 || P.dead) return;
  if (a === 'L' || a === 'R') { const d = clamp(P.lane + (a === 'R' ? 1 : -1), 0, 2); if (d === P.lane) return; if (groundH(P.s, d) > P.y + 0.6) { shake = 0.25; return; } P.lane = d; }
  if (a === 'U' && P.jumps < 2) { P.vy = P.jumps ? 10 : 11.5; P.gr = false; P.jumps++; P.slide = 0; P.y += 0.05; ppos.set((P.x - 1) * LW, P.y, -P.s); burst(6, '#ffffff', 3); }
  if (a === 'D') { if (!P.gr) P.vy = -18; else P.slide = 0.7; }
}
addEventListener('keydown', (e) => {
  if (/INPUT/.test(e.target.tagName)) return;
  const m = { ArrowLeft: 'L', a: 'L', A: 'L', ArrowRight: 'R', d: 'R', D: 'R', ArrowUp: 'U', w: 'U', W: 'U', ' ': 'U', ArrowDown: 'D', s: 'D', S: 'D' }[e.key];
  if (m) { e.preventDefault(); act(m); }
});
let tx = 0, ty = 0, tOn = false;
addEventListener('touchstart', (e) => { tOn = !/BUTTON|INPUT/.test(e.target.tagName); tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', (e) => { if (!tOn) return; const q = e.changedTouches[0], dx = q.clientX - tx, dy = q.clientY - ty; if (Math.hypot(dx, dy) < 25) return act('U'); act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }, { passive: true });

/* ---------- Màn hình ---------- */
let toastTm; function toast(m) { const el = $('toast'); el.textContent = m; el.classList.add('show'); clearTimeout(toastTm); toastTm = setTimeout(() => el.classList.remove('show'), 2200); }
const show = (ids) => ['menu', 'lobby', 'over'].forEach((i) => ($(i).hidden = !ids.includes(i)));
function hud(on) { $('hud').hidden = !on; $('mapName').hidden = !on; if (!on) { $('big').innerHTML = ''; $('danger').style.opacity = 0; } }
function begin(m, seed, it) {
  online = (m === 'race' || m === 'tag') ? m : null; reset(m, seed); S = 'play'; cd = 3; show([]); hud(true); sendT = 0; $('big').dataset.n = '';
  if (it !== undefined) { P.it = it === (sock && sock.id); Object.entries(others).forEach(([id, o]) => (o.it = id === it)); }
}
function over(title) {
  if (S === 'over') return; S = 'over'; P.dead = mode !== 'race' && mode !== 'time'; hud(false);
  const d = Math.floor(P.s), sc = mode === 'time' ? P.coins : d + P.coins * 10, key = 'ninja-best-' + mode, bs = +localStorage.getItem(key) || 0; if (sc > bs && !online) localStorage.setItem(key, sc);
  setTimeout(() => { if (S !== 'over') return; $('oTitle').textContent = title; $('oBody').innerHTML = `<div>Quãng đường: ${d} m</div><div>Xu: ${P.coins}</div><div>Điểm: ${sc}</div>${online ? '' : `<div>Kỷ lục: ${Math.max(sc, bs)}</div>`}`; show(['over']); }, 800);
}
$('bEndless').onclick = () => begin('endless'); $('bChase').onclick = () => begin('chase'); $('bTime').onclick = () => begin('time'); $('bClimb').onclick = () => begin('climb');
$('bAgain').onclick = () => { if (online) enterLobby(); else begin(mode); };
$('bMenu').onclick = () => { if (sock && online) sock.emit('leave'); online = null; clearOthers(); reset('menu'); S = 'menu'; hud(false); show(['menu']); };

/* ---------- Online ---------- */
let sock = null; try { sock = io(); } catch (e) {}
const channel = new URLSearchParams(location.search).get('channel_id') || '';
function clearOthers() { for (const o of Object.values(others)) { scene.remove(o.m); scene.remove(o.lb); } others = {}; }
if (sock) {
  sock.on('connect', () => { $('net').textContent = 'Đã kết nối server, có thể chơi online.'; $('net').className = 'ok'; });
  sock.on('disconnect', () => { $('net').textContent = 'Mất kết nối server, đang nối lại…'; $('net').className = ''; });
  sock.on('room', (list) => {
    const keep = {};
    list.forEach((p) => { if (p.id === sock.id) return; let o = others[p.id]; if (!o) { const c = new THREE.Color().setHSL(p.hue / 360, 0.9, 0.6); o = { s: 0, ts: 0, x: 1, tx: 1, h: 0, st: 'run', m: makeNinja(c.getHex()), lb: label(p.name, '#fff') }; o.lb.scale.set(3, 0.75, 1); scene.add(o.m, o.lb); } o.name = p.name; others[p.id] = o; keep[p.id] = o; });
    for (const id of Object.keys(others)) if (!keep[id]) { scene.remove(others[id].m); scene.remove(others[id].lb); }
    others = keep;
    $('lList').innerHTML = list.map((p) => `<li style="border-left:6px solid hsl(${p.hue},90%,60%)">${p.name.replace(/[<>&]/g, '')}${p.id === sock.id ? ' (bạn)' : ''}</li>`).join('');
    $('bStart').disabled = list.length < 2; $('lHint').textContent = list.length < 2 ? 'Cần ít nhất 2 người để bắt đầu.' : `Có ${list.length} người, bắt đầu thôi!`;
  });
  sock.on('state', (m) => { const o = others[m.id]; if (o) { o.ts = m.z; o.tx = m.x; o.h = m.h; o.st = m.st; } });
  sock.on('start', (m) => { if (S !== 'lobby') return; Object.values(others).forEach((o) => { o.s = o.ts = 0; o.x = o.tx = 1; }); begin(m.mode, m.seed, m.it); });
  sock.on('it', (m) => { P.it = m.it === sock.id; Object.entries(others).forEach(([id, o]) => (o.it = id === m.it)); toast(P.it ? 'Bạn là "It", đuổi theo họ!' : 'Chạy đi, bạn không còn là "It" lúc này'); });
  sock.on('end', (m) => { if (S === 'lobby') return; S = 'over'; hud(false); $('oTitle').textContent = m.title; $('oBody').innerHTML = m.ranking.map((r, i) => `<div>${i + 1}. ${r.name.replace(/[<>&]/g, '')} ${r.score}</div>`).join(''); show(['over']); });
}
function enterLobby() { S = 'lobby'; reset('menu'); hud(false); $('lTitle').textContent = mode === 'race' ? 'Phòng Đua' : 'Phòng Rượt đuổi'; show(['lobby']); }
function join(m) {
  if (!sock || !sock.connected) return toast('Server đang thức dậy, đợi vài giây nhé.');
  sock.emit('join', { name: myName(), mode: m, channel }, (r) => { if (!r.ok) return toast(r.msg); mode = m; online = m; enterLobby(); });
}
$('bRace').onclick = () => join('race'); $('bTag').onclick = () => join('tag');
$('bStart').onclick = () => sock.emit('start'); $('bLeave').onclick = () => $('bMenu').onclick();

/* ---------- Vòng lặp ---------- */
reset('menu'); let last = performance.now();
function loop(n) { const dt = Math.min(0.05, (n - last) / 1000); last = n; upd(dt); render(dt); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
