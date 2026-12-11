(() => {
const $ = (i) => document.getElementById(i), cv = $('c'), g = cv.getContext('2d');
let W = 0, H = 0;
function rs() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', rs); rs();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const mk = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Bản đồ & địa hình ---------- */
const MAPS = [
  { n: 'Rừng tre', sky: ['#0e2a47', '#2f7d6b'], sun: '#ffd27a', road: ['#3b3f4a', '#454a57'], edge: '#e8e2c8', grass: ['#1d5a3a', '#216644'], far: '#133b3a', amp: 700, hill: 60 },
  { n: 'Phố đêm', sky: ['#12082e', '#7a2bb0'], sun: '#ff5ec8', road: ['#23232f', '#2b2b3a'], edge: '#5ff0ff', grass: ['#150d33', '#1a1040'], far: '#2a1060', amp: 350, hill: 25 },
  { n: 'Sa mạc', sky: ['#5a1d0e', '#ff9a3d'], sun: '#fff3b0', road: ['#8a5a34', '#94633a'], edge: '#fff1c2', grass: ['#c9843f', '#d38e48'], far: '#8c3e1c', amp: 900, hill: 110 },
  { n: 'Băng giá', sky: ['#0a2a52', '#9fdcff'], sun: '#ffffff', road: ['#8fb8d8', '#9cc4e2'], edge: '#ffffff', grass: ['#d9efff', '#e6f5ff'], far: '#5b8fbf', amp: 500, hill: 80 },
  { n: 'Dung nham', sky: ['#220606', '#d33a12'], sun: '#ffcf5a', road: ['#2a1a18', '#33201c'], edge: '#ff8a3a', grass: ['#4a1208', '#5a1a0c'], far: '#3a0e08', amp: 800, hill: 140 },
];
const SEG = 3500, EV = ['', 'coins', 'speed', 'dark'], EVT = { coins: 'Mưa xu!', speed: 'Gió lốc, tăng tốc!', dark: 'Màn đêm buông xuống' };
const seg = (z) => Math.max(0, Math.floor(z / SEG)), mp = (z) => MAPS[seg(z) % MAPS.length], ev = (z) => EV[seg(z) % EV.length];
function amp(z, key) { const i = seg(z), cur = MAPS[i % 5][key], prev = i ? MAPS[(i - 1) % 5][key] : cur; return lerp(prev, cur, clamp((z - i * SEG) / 500, 0, 1)) * clamp(z / 1500, 0, 1); }
const C = (z) => amp(z, 'amp') * (Math.sin(z / 1100) + 0.45 * Math.sin(z / 430));
const Hh = (z) => amp(z, 'hill') * (Math.sin(z / 700) + 0.5 * Math.sin(z / 290));

/* ---------- Trạng thái ---------- */
const RACE_LEN = 7000;
let S = 'menu', mode = 'endless', P, others = {}, rng, spawnZ, objs, chaser, t = 0, shake = 0, fx = null, parts = [], darkA = 0, lastSeg = 0, lastEv = '', cd = 0, online = null, pp = { x: 0, y: 0, k: 1 };
let best = +localStorage.getItem('ninja-best') || 0;
$('name').value = localStorage.getItem('ninja-name') || '';
const myName = () => { const n = $('name').value.trim() || 'Ninja'; localStorage.setItem('ninja-name', n); return n; };

function reset(m, seed) {
  mode = m; rng = mk(seed || (Math.random() * 1e9) | 0);
  P = { z: 0, lane: 1, x: 1, y: 0, vy: 0, slide: 0, stum: 0, lives: 3, coins: 0, jumps: 0, v: 0, t: 0, dead: false, win: false, it: false };
  objs = []; spawnZ = 1400; chaser = { gap: 420 }; parts = []; lastSeg = 0; lastEv = ''; fx = null; darkA = 0;
}
function spawn() {
  while (spawnZ < P.z + 3600) {
    const gapZ = Math.max(330, 620 - spawnZ / 40), r = rng();
    if (r < 0.25) { const l = (rng() * 3) | 0; for (let k = 0; k < 6; k++) objs.push({ k: 'coin', z: spawnZ + k * 70, l }); }
    else {
      const f = (rng() * 3) | 0; let n = 0;
      for (let l = 0; l < 3; l++) {
        if (l === f) continue;
        if (rng() < 0.6 || (l === (f + 2) % 3 && !n)) { objs.push({ k: ['low', 'high', 'wall'][(rng() * 3) | 0], z: spawnZ, l }); n++; }
      }
      for (let k = 0; k < 3; k++) objs.push({ k: 'coin', z: spawnZ + k * 80 - 80, l: f });
    }
    if (ev(spawnZ) === 'coins') { const l = (rng() * 3) | 0; for (let k = 0; k < 4; k++) objs.push({ k: 'coin', z: spawnZ + gapZ / 2 + k * 60, l }); }
    spawnZ += gapZ + rng() * 150;
  }
}
const stOf = (p) => p.dead ? 'fall' : p.win ? 'win' : p.stum > 0 ? 'stum' : p.y > 0 ? (p.jumps > 1 ? 'flip' : 'jump') : p.slide > 0 ? 'slide' : 'run';

/* ---------- Cập nhật ---------- */
function burst(n, c, vy) { for (let i = 0; i < n; i++) parts.push({ x: pp.x, y: pp.y, vx: (Math.random() - 0.5) * 240, vy: -Math.random() * (vy || 160), l: 0.5, c, r: 2 + Math.random() * 3 }); }
function hit() {
  P.stum = 0.9; shake = 14; chaser.gap -= 140; burst(14, '#ff5c7a', 260);
  if (mode === 'endless' && --P.lives <= 0) over('Hết mạng!');
}
function upd(dt) {
  t += dt;
  if (S === 'menu') { P.z += 700 * dt; P.x = 1 + Math.sin(t * 0.8) * 0.9; P.t += dt; P.v = 700; return; }
  if (S === 'lobby') { P.t += dt; return; }
  P.t += dt;
  if (S === 'play' && cd > 0) { cd -= dt; $('big').textContent = cd > 0 ? Math.ceil(cd) : ''; if (cd > 0) return; }
  const e = ev(P.z); let v0 = Math.min(1500, 720 + P.z / 18); if (e === 'speed') v0 *= 1.25; if (P.it) v0 *= 1.1;
  if (S === 'play') {
    P.v = lerp(P.v, v0 * (P.stum > 0 ? 0.55 : 1), Math.min(1, dt * 2));
    P.z += P.v * dt; P.x = lerp(P.x, P.lane, Math.min(1, dt * 12));
    if (P.y > 0 || P.vy > 0) { P.vy -= 2600 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; P.jumps = 0; burst(8, '#ffffff66', 60); } }
    P.slide = Math.max(0, P.slide - dt); P.stum = Math.max(0, P.stum - dt);
    spawn();
    for (const o of objs) {
      const dz = o.z - P.z; if (o.d || dz > 40 || dz < -40 || Math.abs(P.x - o.l) > 0.55) continue;
      if (o.k === 'coin') { o.d = 1; P.coins++; burst(5, '#ffd23f', 200); continue; }
      const ok = o.k === 'low' ? P.y > 75 : o.k === 'high' ? P.slide > 0 : false;
      if (!ok && P.stum <= 0) { o.d = 1; hit(); }
    }
    objs = objs.filter((o) => o.z > P.z - 200);
    if (mode === 'chase') { chaser.gap = Math.min(520, chaser.gap + (P.v - v0 * 0.92) * dt); if (chaser.gap <= 0) over('Quái bắt được bạn!'); }
    if (seg(P.z) !== lastSeg) { lastSeg = seg(P.z); fx = { t: 0, type: lastSeg % 2 ? 'wipe' : 'flash' }; shake = 8; toast('Bản đồ: ' + mp(P.z).n); }
    if (e !== lastEv) { lastEv = e; if (EVT[e]) toast(EVT[e]); }
    if (mode === 'race' && P.z >= RACE_LEN && !P.win) { P.win = true; sock && sock.emit('finish'); }
    if (online && sock && (sendT += dt) > 0.07) { sendT = 0; sock.volatile.emit('state', { z: P.z, x: P.x, h: P.y, st: stOf(P) }); }
    if (Math.random() < dt * 14 && P.y === 0) burst(1, '#ffffff55', 40);
  }
  for (const o of Object.values(others)) { o.z = lerp(o.z, o.tz, 0.25); o.x = lerp(o.x, o.tx, 0.3); }
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.l -= dt; }
  parts = parts.filter((p) => p.l > 0);
  shake = Math.max(0, shake - dt * 30);
  darkA = lerp(darkA, e === 'dark' ? 0.8 : 0, Math.min(1, dt * 2));
}
let sendT = 0;

/* ---------- Vẽ ---------- */
const D = 300, CAMH = 380;
let hor, Sc, Sx, camZ, camLat;
function proj(zA, lat) { const zw = camZ + zA, p = D / (D + zA); return { x: W / 2 + (C(zw) - C(camZ) + lat - camLat) * p * Sx, y: hor + (CAMH - (Hh(zw) - Hh(camZ))) * p * Sc, p }; }
const ln = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
const quad = (a, b, c, d, e, f, h, i) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(e, f); g.lineTo(h, i); g.closePath(); g.fill(); };

function layer(col, ampl, fr, par, base) {
  g.fillStyle = col; g.beginPath(); g.moveTo(0, hor + 2);
  const off = C(camZ) * par + camZ * 0.01;
  for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, hor - base - ampl * (Math.sin((x + off) * fr) + 0.5 * Math.sin((x + off) * fr * 2.3) + 1));
  g.lineTo(W, hor + 2); g.fill();
}
function ninja(x, y, k, s) {
  g.save(); g.translate(x, y - s.h * k); g.scale(k, k);
  const ph = s.t * 13, run = s.st === 'run', air = s.st === 'jump' || s.st === 'flip', bob = run ? Math.abs(Math.sin(ph)) * 6 : 0;
  if (s.st === 'flip') { g.translate(0, -85); g.rotate(s.t * 16); g.translate(0, 85); }
  if (s.st === 'stum') g.rotate(Math.sin(s.t * 30) * 0.25);
  if (s.st === 'fall') { g.translate(0, -30); g.rotate(1.45); }
  if (s.st === 'slide') g.scale(1, 0.5);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const body = '#14141c', lf = run ? Math.max(0, Math.sin(ph)) * 34 : air ? 40 : 0, rf = run ? Math.max(0, Math.sin(ph + Math.PI)) * 34 : air ? 30 : 0;
  g.strokeStyle = body; g.lineWidth = 18; ln(-12, -75 - bob, -14, -lf); ln(12, -75 - bob, 14, -rf);
  g.lineWidth = 42; ln(0, -128 - bob, 0, -92 - bob);
  g.strokeStyle = s.c; g.lineWidth = 8; ln(-22, -84 - bob, 22, -84 - bob);
  const a = run ? Math.sin(ph) * 28 : s.st === 'stum' ? Math.sin(s.t * 25) * 30 : 0, up = air || s.st === 'win' ? -55 : 0;
  g.strokeStyle = body; g.lineWidth = 14; ln(-30, -130 - bob, -42, -100 - bob + a + up); ln(30, -130 - bob, 42, -100 - bob - a + up);
  g.fillStyle = body; g.beginPath(); g.arc(0, -165 - bob, 22, 0, 7); g.fill();
  g.strokeStyle = s.c; g.lineWidth = 9; ln(-22, -168 - bob, 22, -168 - bob);
  const fl = Math.sin(s.t * 18) * 10; g.lineWidth = 7;
  g.beginPath(); g.moveTo(20, -168 - bob); g.quadraticCurveTo(45, -160 - bob + fl, 72, -150 - bob - fl * 1.5); g.stroke();
  g.beginPath(); g.moveTo(20, -164 - bob); g.quadraticCurveTo(42, -150 - bob - fl, 64, -138 - bob + fl); g.stroke();
  g.restore();
  if (s.name) { g.fillStyle = '#fff'; g.font = '700 ' + Math.max(11, 13) + 'px sans-serif'; g.textAlign = 'center'; g.fillText((s.it ? '👑 ' : '') + s.name, x, y - s.h * k - 205 * k); }
}
function beast(x, y, k) {
  g.save(); g.translate(x, y); g.scale(k, k); const w = Math.sin(t * 10) * 8;
  g.fillStyle = '#07070b'; g.beginPath(); g.ellipse(0, -120 + w, 150, 130 - w, 0, 0, 7); g.fill();
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 40 - 18, -230 + w); g.lineTo(i * 40, -285 + w - (i & 1) * 20); g.lineTo(i * 40 + 18, -230 + w); g.fill(); }
  g.fillStyle = '#ffd23f'; g.shadowColor = '#ff3b3b'; g.shadowBlur = 25;
  g.beginPath(); g.ellipse(-55, -150 + w, 26, 16, -0.3, 0, 7); g.ellipse(55, -150 + w, 26, 16, 0.3, 0, 7); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#fff'; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 22 - 10, -90); g.lineTo(i * 22, -60 + (i & 1) * 14); g.lineTo(i * 22 + 10, -90); g.fill(); }
  g.restore();
}
function obstacle(o, pr) {
  const k = pr.p * Sx, x = pr.x, y = pr.y, h = (o.z * 0 + 1);
  if (o.k === 'coin') { const r = 24 * k, by = y - (80 + Math.sin(t * 6 + o.z) * 10) * k; g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(x, by, r * Math.abs(Math.cos(t * 4 + o.z)) + 2, r, 0, 0, 7); g.fill(); return; }
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 150 * k, y - 6 * k, 300 * k, 10 * k);
  if (o.k === 'low') { g.fillStyle = '#ff5c7a'; g.fillRect(x - 150 * k, y - 70 * k, 300 * k, 70 * k); g.fillStyle = '#fff'; for (let i = -3; i < 3; i++) g.fillRect(x + i * 50 * k, y - 70 * k, 22 * k, 70 * k); }
  else if (o.k === 'high') { g.fillStyle = '#9b6bff'; g.fillRect(x - 150 * k, y - 175 * k, 22 * k, 175 * k); g.fillRect(x + 128 * k, y - 175 * k, 22 * k, 175 * k); g.fillRect(x - 150 * k, y - 175 * k, 300 * k, 60 * k); }
  else { g.fillStyle = '#e8590c'; g.fillRect(x - 160 * k, y - 210 * k, 320 * k, 210 * k); g.fillStyle = '#ffd23f'; g.fillRect(x - 160 * k, y - 210 * k, 320 * k, 22 * k); g.fillRect(x - 160 * k, y - 22 * k, 320 * k, 22 * k); }
}
function render() {
  hor = H * 0.4; Sc = 0.8 * (H - hor) / CAMH; Sx = Math.min(Sc, W / 1500); camZ = P.z; camLat = (P.x - 1) * 400 * 0.55;
  const m = mp(camZ + 300);
  g.save(); if (shake > 0) g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  const sk = g.createLinearGradient(0, 0, 0, hor + 10); sk.addColorStop(0, m.sky[0]); sk.addColorStop(1, m.sky[1]); g.fillStyle = sk; g.fillRect(-20, -20, W + 40, H + 40);
  g.fillStyle = m.sun; g.beginPath(); g.arc(W / 2 - (C(camZ + 1500) - C(camZ)) * 0.05, hor - H * 0.1, H * 0.09, 0, 7); g.fill();
  layer(m.far + 'cc', H * 0.07, 0.006, 0.08, H * 0.02); layer(m.far, H * 0.045, 0.011, 0.16, 0);
  const N = 64; let a = null;
  for (let i = 0; i <= N; i++) {
    const zA = 3200 * Math.pow(1 - i / N, 2) - 140, b = { zA, c: proj(zA, 0) };
    if (a && b.c.y > a.c.y) {
      const mm = mp(camZ + zA), al = Math.floor((camZ + zA) / 300) % 2, w1 = 600 * a.c.p * Sx, w2 = 600 * b.c.p * Sx;
      g.fillStyle = mm.grass[al]; g.fillRect(-20, a.c.y, W + 40, b.c.y - a.c.y + 1);
      g.fillStyle = mm.road[al]; quad(a.c.x - w1, a.c.y, a.c.x + w1, a.c.y, b.c.x + w2, b.c.y + 1, b.c.x - w2, b.c.y + 1);
      if (!al) { g.fillStyle = mm.edge; const e1 = 40 * a.c.p * Sx, e2 = 40 * b.c.p * Sx;
        quad(a.c.x - w1 - e1, a.c.y, a.c.x - w1, a.c.y, b.c.x - w2, b.c.y + 1, b.c.x - w2 - e2, b.c.y + 1);
        quad(a.c.x + w1, a.c.y, a.c.x + w1 + e1, a.c.y, b.c.x + w2 + e2, b.c.y + 1, b.c.x + w2, b.c.y + 1);
        for (const s of [-200, 200]) { const d1 = 7 * a.c.p * Sx, d2 = 7 * b.c.p * Sx, c1 = a.c.x + s * a.c.p * Sx, c2 = b.c.x + s * b.c.p * Sx; quad(c1 - d1, a.c.y, c1 + d1, a.c.y, c2 + d2, b.c.y + 1, c2 - d2, b.c.y + 1); } }
    }
    a = b;
  }
  const fog = g.createLinearGradient(0, hor - 4, 0, hor + H * 0.22); fog.addColorStop(0, m.sky[1] + 'ff'); fog.addColorStop(1, m.sky[1] + '00'); g.fillStyle = fog; g.fillRect(-20, hor - 4, W + 40, H * 0.22);
  /* vật thể, người chơi, quái: vẽ xa trước gần sau */
  const list = [], pl = (P.x - 1) * 400;
  for (const o of objs) { if (o.d) continue; const zA = o.z - P.z; if (zA > -100 && zA < 3000) list.push({ zA, f: () => obstacle(o, proj(zA, (o.l - 1) * 400)) }); }
  for (const [id, o] of Object.entries(others)) { const zA = o.z - P.z; if (zA > -150 && zA < 3000) list.push({ zA, f: () => { const pr = proj(zA, (o.x - 1) * 400); ninja(pr.x, pr.y, pr.p * Sx, { st: o.st, t, c: `hsl(${o.hue},90%,60%)`, h: o.h * pr.p / pr.p, name: o.name, it: o.it }); } }); }
  if (mode === 'chase' && S !== 'menu') { const zA = -chaser.gap; if (zA > -250) list.push({ zA, f: () => { const pr = proj(zA, pl); beast(pr.x, pr.y, pr.p * Sx * 1.1); } }); }
  list.push({ zA: 0, f: () => {
    const pr = proj(0, pl), k = pr.p * Sx; pp = { x: pr.x, y: pr.y, k };
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(pr.x, pr.y, 40 * k, 10 * k, 0, 0, 7); g.fill();
    ninja(pr.x, pr.y, k, { st: S === 'menu' ? 'run' : stOf(P), t: P.t, c: P.it ? '#ff3b3b' : '#35e0ff', h: P.y, name: S === 'play' && online ? myName() : '', it: P.it });
  } });
  list.sort((p, q) => q.zA - p.zA).forEach((i) => i.f());
  for (const p of parts) { g.globalAlpha = clamp(p.l * 2, 0, 1); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } g.globalAlpha = 1;
  if (P.v > 1000) { g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const an = Math.random() * 6.28, r1 = H * 0.35, r2 = r1 + H * 0.25 * Math.random() + 40; ln(W / 2 + Math.cos(an) * r1 * 1.5, hor + Math.sin(an) * r1, W / 2 + Math.cos(an) * r2 * 1.5, hor + Math.sin(an) * r2); } }
  g.restore();
  if (darkA > 0.02) { const d = g.createRadialGradient(pp.x, pp.y - 80, 40, pp.x, pp.y - 80, H * 0.6); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, `rgba(0,0,10,${darkA})`); g.fillStyle = d; g.fillRect(0, 0, W, H); }
  if (mode === 'chase' && S === 'play' && chaser.gap < 220) { g.fillStyle = `rgba(255,0,0,${(220 - chaser.gap) / 700 * (0.6 + 0.4 * Math.sin(t * 14))})`; g.fillRect(0, 0, W, H); }
  if (fx) { fx.t += 1 / 60; const f = fx.t / (fx.type === 'wipe' ? 0.8 : 0.6);
    if (f >= 1) fx = null; else if (fx.type === 'flash') { g.fillStyle = `rgba(255,255,255,${1 - f})`; g.fillRect(0, 0, W, H); } else { g.fillStyle = m.edge; g.fillRect(lerp(-W * 0.6, W, f), 0, W * 0.6, H); } }
  if (S === 'play') { $('hDist').textContent = Math.floor(P.z / 100) + ' m'; $('hCoin').textContent = P.coins; $('hLife').textContent = mode === 'endless' ? '♥'.repeat(Math.max(0, P.lives)) : ''; $('mapName').textContent = mp(P.z).n; }
}

/* ---------- Điều khiển ---------- */
function act(a) {
  if (S !== 'play' || cd > 0 || P.dead) return;
  if (a === 'L') P.lane = Math.max(0, P.lane - 1); if (a === 'R') P.lane = Math.min(2, P.lane + 1);
  if (a === 'U' && P.jumps < 2) { P.vy = P.jumps ? 850 : 950; P.y = Math.max(P.y, 1); P.jumps++; P.slide = 0; burst(5, '#ffffff88', 80); }
  if (a === 'D') { if (P.y > 0) P.vy = -1400; else P.slide = 0.7; }
}
addEventListener('keydown', (e) => {
  if (/INPUT/.test(e.target.tagName)) return;
  const m = { ArrowLeft: 'L', a: 'L', A: 'L', ArrowRight: 'R', d: 'R', D: 'R', ArrowUp: 'U', w: 'U', W: 'U', ' ': 'U', ArrowDown: 'D', s: 'D', S: 'D' }[e.key];
  if (m) { e.preventDefault(); act(m); }
});
let tx = 0, ty = 0;
cv.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
cv.addEventListener('touchend', (e) => { const q = e.changedTouches[0], dx = q.clientX - tx, dy = q.clientY - ty; if (Math.hypot(dx, dy) < 25) return act('U'); act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }, { passive: true });

/* ---------- Màn hình ---------- */
let toastTm; function toast(m) { const e = $('toast'); e.textContent = m; e.classList.add('show'); clearTimeout(toastTm); toastTm = setTimeout(() => e.classList.remove('show'), 2200); }
const show = (ids) => ['menu', 'lobby', 'over'].forEach((i) => ($(i).hidden = !ids.includes(i)));
function hud(on) { $('hud').hidden = !on; $('mapName').hidden = !on; if (!on) $('big').textContent = ''; }
function begin(m, seed, it) {
  online = (m === 'race' || m === 'tag') ? m : null; reset(m, seed); S = 'play'; cd = 3; show([]); hud(true); sendT = 0;
  if (it !== undefined) { P.it = it === (sock && sock.id); Object.entries(others).forEach(([id, o]) => (o.it = id === it)); }
}
function over(title) {
  if (S === 'over') return; S = 'over'; P.dead = mode !== 'race'; hud(false);
  const d = Math.floor(P.z / 100), sc = d + P.coins * 10; if (sc > best && !online) { best = sc; localStorage.setItem('ninja-best', best); }
  setTimeout(() => { if (S !== 'over') return; $('oTitle').textContent = title; $('oBody').innerHTML = `<div>Quãng đường: ${d} m</div><div>Xu: ${P.coins}</div><div>Điểm: ${sc}</div>${online ? '' : `<div>Kỷ lục: ${best}</div>`}`; show(['over']); }, 800);
}
$('bEndless').onclick = () => begin('endless');
$('bChase').onclick = () => begin('chase');
$('bAgain').onclick = () => { if (online) { enterLobby(); } else begin(mode); };
$('bMenu').onclick = () => { if (sock && online) sock.emit('leave'); online = null; others = {}; reset('menu'); S = 'menu'; hud(false); show(['menu']); };

/* ---------- Online ---------- */
let sock = null;
try { sock = io(); } catch (e) {}
const channel = new URLSearchParams(location.search).get('channel_id') || '';
if (sock) {
  sock.on('connect', () => { $('net').textContent = 'Đã kết nối server, có thể chơi online.'; $('net').className = 'ok'; });
  sock.on('disconnect', () => { $('net').textContent = 'Mất kết nối server, đang nối lại…'; $('net').className = ''; });
  sock.on('room', (list) => {
    const keep = {}; list.forEach((p) => { if (p.id !== sock.id) keep[p.id] = others[p.id] || { z: 0, tz: 0, x: 1, tx: 1, h: 0, st: 'run' }; Object.assign(keep[p.id] || {}, { name: p.name, hue: p.hue }); });
    others = keep;
    $('lList').innerHTML = list.map((p) => `<li style="border-left:6px solid hsl(${p.hue},90%,60%)">${p.name.replace(/[<>&]/g, '')}${p.id === sock.id ? ' (bạn)' : ''}</li>`).join('');
    $('bStart').disabled = list.length < 2; $('lHint').textContent = list.length < 2 ? 'Cần ít nhất 2 người để bắt đầu.' : `Có ${list.length} người, bắt đầu thôi!`;
  });
  sock.on('state', (m) => { const o = others[m.id]; if (o) { o.tz = m.z; o.tx = m.x; o.h = m.h; o.st = m.st; } });
  sock.on('start', (m) => { if (S !== 'lobby') return; Object.values(others).forEach((o) => { o.z = o.tz = 0; o.x = o.tx = 1; }); begin(m.mode, m.seed, m.it); });
  sock.on('it', (m) => { P.it = m.it === sock.id; Object.entries(others).forEach(([id, o]) => (o.it = id === m.it)); toast(P.it ? 'Bạn là "It", đuổi theo họ!' : 'Chạy đi, bạn không còn là "It" lúc này'); });
  sock.on('end', (m) => { if (S === 'lobby') return; S = 'over'; hud(false); $('oTitle').textContent = m.title; $('oBody').innerHTML = m.ranking.map((r, i) => `<div>${i + 1}. ${r.name.replace(/[<>&]/g, '')} ${r.score}</div>`).join(''); show(['over']); });
}
function enterLobby() { S = 'lobby'; reset('menu'); hud(false); $('lTitle').textContent = mode === 'race' ? 'Phòng Đua' : 'Phòng Rượt đuổi'; show(['lobby']); }
function join(m) {
  if (!sock || !sock.connected) return toast('Server đang thức dậy, đợi vài giây nhé.');
  sock.emit('join', { name: myName(), mode: m, channel }, (r) => { if (!r.ok) return toast(r.msg); mode = m; online = m; enterLobby(); });
}
$('bRace').onclick = () => join('race'); $('bTag').onclick = () => join('tag');
$('bStart').onclick = () => sock.emit('start');
$('bLeave').onclick = () => $('bMenu').onclick();

/* ---------- Vòng lặp ---------- */
reset('menu'); let last = performance.now();
function loop(n) { const dt = Math.min(0.05, (n - last) / 1000); last = n; upd(dt); render(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
})();
