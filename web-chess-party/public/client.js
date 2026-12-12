const W = 1280, H = 860, c = document.getElementById('c'), ctx = c.getContext('2d');
const $ = id => document.getElementById(id);
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const IMG = { fish: new Image(), shark: new Image() };
IMG.fish.src = 'assets/fish.png'; IMG.shark.src = 'assets/shark.png';
const SC = { fish: .95, shark: .95 };
const BOX = { x1: 90, y1: 195, x2: 1190, y2: 775 };
const circles = [[640, 470, 112], [140, 700, 28], [205, 728, 26], [1110, 716, 28]];
const rects = [[110, 215, 84, 84], [1086, 215, 84, 84]];
const LAMPS = [[300, 215], [980, 215], [300, 760], [980, 760]];
const PORTS = [220, 480, 800, 1060];
function free(x, y) {
  if (x < BOX.x1 || x > BOX.x2 || y < BOX.y1 || y > BOX.y2) return false;
  for (const [cx, cy, r] of circles) if (Math.hypot(x - cx, y - cy) < r + 14) return false;
  for (const [rx, ry, w, h] of rects) if (x > rx - 14 && x < rx + w + 14 && y > ry - 14 && y < ry + h + 14) return false;
  return true;
}
/* ---------- Âm thanh (tạo bằng code, không cần file) ---------- */
const A = {};
function tone(type, f1, f2, dur, vol, delay = 0) {
  if (!A.c) return;
  const o = A.c.createOscillator(), g = A.c.createGain(), t = A.c.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .1); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(A.m); o.start(t); o.stop(t + dur + .05);
}
A.bub = () => tone('sine', 300 + Math.random() * 200, 900 + Math.random() * 500, .09, .07);
A.creak = () => { tone('sawtooth', 95, 55, .9, .03); tone('sawtooth', 140, 80, .7, .02, .15); };
A.ping = () => tone('sine', 880, 870, 2.2, .04);
A.join = () => { tone('sine', 520, 520, .18, .08); tone('sine', 780, 780, .25, .08, .12); };
function audioStart() {
  if (A.c) return;
  const x = A.c = new (window.AudioContext || window.webkitAudioContext)(), m = A.m = x.createGain();
  m.gain.value = .7; m.connect(x.destination);
  const n = x.sampleRate * 4, buf = x.createBuffer(1, n, x.sampleRate), d = buf.getChannelData(0); let l = 0;
  for (let i = 0; i < n; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; }
  const src = x.createBufferSource(); src.buffer = buf; src.loop = true;
  const lp = x.createBiquadFilter(); lp.frequency.value = 420; const g = x.createGain(); g.gain.value = .55;
  src.connect(lp); lp.connect(g); g.connect(m); src.start();
  const lfo = x.createOscillator(), lg = x.createGain(); lfo.frequency.value = .1; lg.gain.value = 160;
  lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
  [55, 55.6, 82.4].forEach(f => { const o = x.createOscillator(), og = x.createGain(); o.frequency.value = f; og.gain.value = .04; o.connect(og); og.connect(m); o.start(); });
  const rep = (fn, a, b) => setTimeout(() => { fn(); rep(fn, a, b); }, a + Math.random() * b);
  rep(A.creak, 7000, 9000); rep(A.ping, 18000, 14000);
}
/* ---------- Nền sảnh: vẽ 1 lần ---------- */
const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
function buildBG() {
  const b = bg.getContext('2d'), r = rng(11);
  b.fillStyle = '#050f17'; b.fillRect(0, 0, W, H);
  for (let y = 170; y < 800; y += 34) {
    let x = 40 - r() * 110;
    while (x < W - 40) {
      const w = 110 + r() * 170;
      b.fillStyle = `hsl(${22 + r() * 10},${30 + r() * 14}%,${20 + r() * 10}%)`; b.fillRect(x, y, w, 33);
      b.strokeStyle = 'rgba(0,0,0,.2)';
      for (let k = 0; k < 3; k++) { const gy = y + 7 + k * 9 + r() * 3; b.beginPath(); b.moveTo(x + 5, gy); b.lineTo(x + w - 5, gy + r() * 3 - 1.5); b.stroke(); }
      b.fillStyle = 'rgba(0,0,0,.4)'; b.fillRect(x, y, 2, 33); x += w;
    }
    b.fillStyle = 'rgba(0,0,0,.45)'; b.fillRect(40, y + 32, W - 80, 2);
  }
  for (let i = 0; i < 22; i++) { // rêu
    const x = 100 + r() * 1080, y = 200 + r() * 560, d = 40 + r() * 90, g = b.createRadialGradient(x, y, 0, x, y, d);
    g.addColorStop(0, 'rgba(40,130,90,.22)'); g.addColorStop(1, 'rgba(40,130,90,0)'); b.fillStyle = g; b.fillRect(x - d, y - d, d * 2, d * 2);
  }
  b.fillStyle = '#5a1a22'; b.beginPath(); b.roundRect(380, 280, 520, 380, 40); b.fill(); // thảm
  b.strokeStyle = '#c9a24a'; b.lineWidth = 5; b.beginPath(); b.roundRect(396, 296, 488, 348, 30); b.stroke();
  b.lineWidth = 2; b.beginPath(); b.roundRect(410, 310, 460, 320, 22); b.stroke();
  const plank = (x, y, w, h) => { b.fillStyle = `hsl(${22 + r() * 8},28%,${11 + r() * 7}%)`; b.fillRect(x, y, w, h); b.fillStyle = 'rgba(0,0,0,.5)'; b.fillRect(x, y, 2, h); };
  for (let x = 30; x < W - 30; x += 44) { plank(x, 30, 43, 140); plank(x, 800, 43, 30); }
  for (let y = 170; y < 800; y += 44) { plank(30, y, 52, 43); plank(W - 82, y, 52, 43); }
  [[0, 160, W, 40, 0, 1], [0, 760, W, 42, 1, 0]].forEach(([x, y, w, h, u]) => {
    const g = b.createLinearGradient(0, y, 0, y + h); g.addColorStop(u ? 1 : 0, 'rgba(0,0,0,.55)'); g.addColorStop(u ? 0 : 1, 'rgba(0,0,0,0)'); b.fillStyle = g; b.fillRect(x, y, w, h);
  });
  for (const px of PORTS) { // cửa sổ tròn
    const g = b.createRadialGradient(px, 96, 4, px, 100, 40); g.addColorStop(0, '#5fd0e8'); g.addColorStop(1, '#07425e');
    b.fillStyle = g; b.beginPath(); b.arc(px, 100, 38, 0, 7); b.fill();
    b.fillStyle = 'rgba(2,30,45,.55)'; b.beginPath(); b.ellipse(px + r() * 14 - 7, 100 + r() * 16 - 8, 9, 4, 0, 0, 7); b.fill();
    b.strokeStyle = '#b8903c'; b.lineWidth = 9; b.beginPath(); b.arc(px, 100, 43, 0, 7); b.stroke();
    b.strokeStyle = '#6b4f1c'; b.lineWidth = 2; b.beginPath(); b.arc(px, 100, 49, 0, 7); b.stroke();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; b.fillStyle = '#8a6a2a'; b.beginPath(); b.arc(px + Math.cos(a) * 46, 100 + Math.sin(a) * 46, 2.5, 0, 7); b.fill(); }
    b.strokeStyle = 'rgba(255,255,255,.35)'; b.lineWidth = 3; b.beginPath(); b.arc(px, 100, 28, 3.6, 4.6); b.stroke();
  }
  b.font = '12px system-ui'; // cửa ra (sắp có)
  [[30, 'Khoang máy', 92, 'left'], [W - 82, 'Boong tàu', W - 92, 'right']].forEach(([x, t, tx, al]) => {
    b.fillStyle = '#02080d'; b.fillRect(x, 430, 52, 100); b.strokeStyle = '#b8903c'; b.lineWidth = 4; b.strokeRect(x, 430, 52, 100);
    b.fillStyle = 'rgba(255,230,160,.75)'; b.textAlign = al; b.fillText(t, tx, 476); b.fillStyle = 'rgba(255,230,160,.4)'; b.fillText('sắp có', tx, 492);
  });
  b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.arc(646, 480, 112, 0, 7); b.fill(); // bàn họp
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + .5; b.fillStyle = '#4a2c18'; b.strokeStyle = '#1c0f08'; b.lineWidth = 3; b.beginPath(); b.arc(640 + Math.cos(a) * 138, 470 + Math.sin(a) * 138, 20, 0, 7); b.fill(); b.stroke(); }
  const tg = b.createRadialGradient(640, 450, 10, 640, 470, 100); tg.addColorStop(0, '#9a6a3a'); tg.addColorStop(1, '#4d2f18');
  b.fillStyle = tg; b.beginPath(); b.arc(640, 470, 100, 0, 7); b.fill();
  b.strokeStyle = 'rgba(0,0,0,.25)'; b.lineWidth = 2; [80, 60, 40].forEach(rr => { b.beginPath(); b.arc(640, 470, rr, 0, 7); b.stroke(); });
  b.strokeStyle = '#b8903c'; b.lineWidth = 4; b.beginPath(); b.arc(640, 470, 100, 0, 7); b.stroke();
  b.fillStyle = '#6a0e11'; b.beginPath(); b.arc(640, 472, 27, 0, 7); b.fill(); b.fillStyle = '#e0272c'; b.beginPath(); b.arc(640, 468, 21, 0, 7); b.fill();
  b.fillStyle = '#fff'; b.font = 'bold 12px system-ui'; b.textAlign = 'center'; b.fillText('HỌP', 640, 472);
  for (const [x, y, s] of [[110, 215, 84], [1086, 215, 84]]) { // thùng gỗ
    b.fillStyle = 'rgba(0,0,0,.35)'; b.fillRect(x + 6, y + 8, s, s); b.fillStyle = '#8a5a2b'; b.fillRect(x, y, s, s);
    b.strokeStyle = '#3a2410'; b.lineWidth = 4; b.strokeRect(x + 2, y + 2, s - 4, s - 4);
    b.lineWidth = 3; b.beginPath(); b.moveTo(x, y); b.lineTo(x + s, y + s); b.moveTo(x + s, y); b.lineTo(x, y + s); b.stroke();
  }
  for (const [x, y, rr] of [[140, 700, 28], [205, 728, 26], [1110, 716, 28]]) { // thùng phuy
    b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.arc(x + 5, y + 7, rr, 0, 7); b.fill();
    b.fillStyle = '#6b4220'; b.beginPath(); b.arc(x, y, rr, 0, 7); b.fill();
    b.strokeStyle = '#2a190c'; b.lineWidth = 3; [rr, rr * .7, rr * .4].forEach(q => { b.beginPath(); b.arc(x, y, q, 0, 7); b.stroke(); });
  }
  for (const [x, y] of LAMPS) { b.fillStyle = '#3a2a10'; b.beginPath(); b.arc(x, y, 12, 0, 7); b.fill(); b.fillStyle = '#ffcf6a'; b.beginPath(); b.arc(x, y, 7, 0, 7); b.fill(); }
}
buildBG();
const lc = document.createElement('canvas'); lc.width = W; lc.height = H; const lg = lc.getContext('2d');
function hole(x, y, rad, a) {
  const g = lg.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  lg.fillStyle = g; lg.fillRect(x - rad, y - rad, rad * 2, rad * 2);
}
function weed(x, y, dir, len, t, seed) {
  for (let k = 0; k < 3; k++) {
    const sw = Math.sin(t * 1.2 + seed + k) * 14, bx = x + (k - 1) * 9;
    ctx.strokeStyle = `hsl(${125 + k * 12},55%,${24 + k * 5}%)`; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, y); ctx.quadraticCurveTo(bx + sw * .6, y + dir * len * .5, bx + sw, y + dir * (len - k * 10)); ctx.stroke();
  }
}
/* ---------- Nhân vật: cá uốn lượn theo từng lát cắt ---------- */
function drawFish(skin, x, y, face, ph, mv, tilt) {
  const img = IMG[skin]; if (!img.complete || !img.naturalWidth) return;
  const w = img.naturalWidth, h = img.naturalHeight, s = SC[skin], amp = (mv ? 3.8 : 1.4) * s;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y + h * s / 2 + 8, w * s * .4, 7, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(face, 1); ctx.rotate(tilt * .22); ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < w; i++) { // i=0 là đuôi, đuôi lắc mạnh nhất, đầu gần như đứng yên
    const u = i / w, dy = Math.sin(ph - u * 5) * amp * Math.pow(1 - u, 1.6);
    ctx.drawImage(img, i, 0, 1, h, (i - w / 2) * s, -h * s / 2 + dy, s + .8, h * s);
  }
  ctx.restore();
}
function tag(name, x, y) {
  ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
  const tw = ctx.measureText(name).width + 14; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(x - tw / 2, y - 12, tw, 20, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(name, x, y + 3);
}
/* ---------- Trạng thái, mạng, điều khiển ---------- */
const me = { id: 0, name: '', skin: 'fish', x: 640, y: 680, face: 1, mv: 0, ph: 0, vy: 0 };
const others = new Map(); let started = false, ws, view = { s: 1, ox: 0, oy: 0 }, ptr = null;
const keys = {}; addEventListener('keydown', e => keys[e.key.toLowerCase()] = 1); addEventListener('keyup', e => keys[e.key.toLowerCase()] = 0);
c.addEventListener('pointerdown', e => { ptr = e; }); c.addEventListener('pointermove', e => { if (ptr) ptr = e; });
addEventListener('pointerup', () => ptr = null);
function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => ws.send(JSON.stringify({ t: 'join', name: me.name, skin: me.skin }));
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.t === 'init') { me.id = m.id; me.x = m.x; me.y = m.y; others.clear(); m.players.forEach(add); }
    else if (m.t === 'join') { if (m.p.id !== me.id) { add(m.p); A.join(); } }
    else if (m.t === 'leave') others.delete(m.id);
    else if (m.t === 'skin') { const o = others.get(m.id); if (o) o.skin = m.skin; }
    else if (m.t === 'state') m.s.forEach(([id, x, y, f, mv]) => { const o = others.get(id); if (o) { o.tx = x; o.ty = y; o.face = f; o.mv = mv; } });
  };
  ws.onclose = () => setTimeout(connect, 1500);
}
function add(p) { if (p.id !== me.id) others.set(p.id, { ...p, tx: p.x, ty: p.y, ph: Math.random() * 6, vy: 0 }); }
function setSkin(k) {
  me.skin = k; document.querySelectorAll('#hud .sk').forEach(b => b.classList.toggle('on', b.dataset.s === k));
  if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'skin', skin: k }));
}
let pick = 'fish';
document.querySelectorAll('.skins button').forEach(b => b.onclick = () => { pick = b.dataset.s; document.querySelectorAll('.skins button').forEach(x => x.classList.toggle('on', x === b)); });
document.querySelectorAll('#hud .sk').forEach(b => b.onclick = () => setSkin(b.dataset.s));
$('go').onclick = () => {
  me.name = ($('name').value.trim() || 'Cá ' + (10 + Math.random() * 89 | 0)).slice(0, 12); me.skin = pick;
  $('join').hidden = true; $('hud').hidden = false; setSkin(pick); audioStart(); started = true;
  if (location.protocol !== 'file:') connect();
};
$('mute').onclick = () => { if (!A.m) return; const off = A.m.gain.value > 0; A.m.gain.value = off ? 0 : .7; $('mute').textContent = 'Âm thanh: ' + (off ? 'tắt' : 'bật'); };
function resize() { const d = devicePixelRatio || 1; c.width = innerWidth * d; c.height = innerHeight * d; }
resize(); addEventListener('resize', resize);
/* ---------- Vòng lặp ---------- */
const dust = Array.from({ length: 46 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2, v: 6 + Math.random() * 10 }));
const bubs = []; let last = performance.now(), T = 0, sendT = 0, bubT = 0, cntT = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt;
  if (started) {
    let dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
    if (ptr) { const d = devicePixelRatio || 1, wx = (ptr.clientX * d - view.ox) / view.s, wy = (ptr.clientY * d - view.oy) / view.s; if (Math.hypot(wx - me.x, wy - me.y) > 14) { dx = wx - me.x; dy = wy - me.y; } }
    const m = Math.hypot(dx, dy); me.mv = m > 0 ? 1 : 0; me.vy = 0;
    if (m > 0) {
      dx /= m; dy /= m; const sp = 210 * dt;
      if (free(me.x + dx * sp, me.y)) me.x += dx * sp; if (free(me.x, me.y + dy * sp)) me.y += dy * sp;
      if (Math.abs(dx) > .1) me.face = dx > 0 ? 1 : -1; me.vy = dy;
      bubT -= dt; if (bubT < 0) { bubT = .3; A.bub(); bubs.push({ x: me.x - me.face * 30, y: me.y - 8, r: 2 + Math.random() * 3, l: 1 }); }
    }
    me.ph += dt * (me.mv ? 11 : 3);
    sendT -= dt; if (sendT < 0 && ws && ws.readyState === 1) { sendT = .05; ws.send(JSON.stringify({ t: 'pos', x: me.x | 0, y: me.y | 0, face: me.face, mv: me.mv })); }
    cntT -= dt; if (cntT < 0) { cntT = 1; $('cnt').textContent = others.size + 1; }
  }
  for (const o of others.values()) {
    const px = o.x, py = o.y; o.x += (o.tx - o.x) * Math.min(1, dt * 12); o.y += (o.ty - o.y) * Math.min(1, dt * 12);
    o.vy = Math.max(-1, Math.min(1, (o.y - py) / (dt * 210 || 1))); o.ph += dt * (o.mv ? 11 : 3);
    if (o.mv && Math.random() < dt * 3) bubs.push({ x: o.x - o.face * 30, y: o.y - 8, r: 2 + Math.random() * 3, l: 1 });
  }
  for (const b of bubs) { b.y -= 45 * dt; b.x += Math.sin(T * 3 + b.y) * .3; b.l -= dt * .7; }
  for (let i = bubs.length - 1; i >= 0; i--) if (bubs[i].l <= 0) bubs.splice(i, 1);
  render(); requestAnimationFrame(frame);
}
function render() {
  const s = Math.min(c.width / W, c.height / H); view = { s, ox: (c.width - W * s) / 2, oy: (c.height - H * s) / 2 };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#030a10'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.setTransform(s, 0, 0, s, view.ox, view.oy); ctx.drawImage(bg, 0, 0);
  ctx.globalCompositeOperation = 'lighter'; // ánh sáng gợn nước trên sàn
  for (let i = 0; i < 12; i++) {
    const x = (i * 173 + T * (10 + i % 4 * 5)) % (W - 160) + 80, y = 210 + (i * 97 + Math.sin(T * .5 + i) * 30) % 540, rad = 50 + i % 3 * 22, g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(90,200,220,.07)'); g.addColorStop(1, 'rgba(90,200,220,0)'); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  ctx.globalCompositeOperation = 'source-over';
  [[110, 796], [150, 796], [330, 796], [960, 796], [1130, 796], [1170, 796]].forEach(([x, y], i) => weed(x, y, -1, 56 + i % 3 * 16, T, i * 1.7));
  [[100, 172], [1180, 172]].forEach(([x, y], i) => weed(x, y, 1, 50, T, i * 2.3));
  ctx.fillStyle = 'rgba(255,255,255,.22)'; for (const d of dust) { d.y -= d.v * (1 / 60); if (d.y < 0) d.y = H; ctx.beginPath(); ctx.arc(d.x + Math.sin(T + d.y * .02) * 6, d.y, d.r, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(200,240,255,.4)'; for (const b of bubs) { ctx.globalAlpha = Math.max(0, b.l); ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  const list = [...others.values()]; if (started) list.push(me); list.sort((a, b) => a.y - b.y);
  for (const p of list) { drawFish(p.skin, p.x, p.y, p.face, p.ph, p.mv, p.vy); }
  for (const p of list) tag(p.name, p.x, p.y - 52);
  ctx.globalCompositeOperation = 'lighter'; // tia sáng từ cửa sổ
  for (const px of PORTS) {
    const sw = Math.sin(T * .6 + px) * 18, a = .07 + Math.sin(T * .9 + px * .3) * .025, g = ctx.createLinearGradient(0, 150, 0, 620);
    g.addColorStop(0, `rgba(120,220,255,${a * 2})`); g.addColorStop(1, 'rgba(120,220,255,0)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(px - 30, 150); ctx.lineTo(px + 30, 150); ctx.lineTo(px + 120 + sw, 620); ctx.lineTo(px - 20 + sw, 620); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  lg.globalCompositeOperation = 'source-over'; lg.fillStyle = 'rgba(2,10,18,.6)'; lg.fillRect(0, 0, W, H); lg.globalCompositeOperation = 'destination-out';
  LAMPS.forEach(([x, y], i) => hole(x, y, 270, .8 + Math.sin(T * 2.3 + i * 1.9) * .08)); hole(640, 470, 200, .35);
  for (const p of list) hole(p.x, p.y, 180, .9);
  ctx.drawImage(lc, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  LAMPS.forEach(([x, y], i) => { const g = ctx.createRadialGradient(x, y, 0, x, y, 150), f = .16 + Math.sin(T * 2.3 + i * 1.9) * .03; g.addColorStop(0, `rgba(255,170,70,${f})`); g.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = g; ctx.fillRect(x - 150, y - 150, 300, 300); });
  ctx.globalCompositeOperation = 'source-over';
}
requestAnimationFrame(frame);
