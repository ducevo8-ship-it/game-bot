const W = 1280, H = 860, c = document.getElementById('c'), ctx = c.getContext('2d');
const $ = id => document.getElementById(id);
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const IMG = { fish: new Image(), shark: new Image() };
const SPR = { fish: 'data:image/png;base64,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', shark: 'data:image/png;base64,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' };
const HUES = [0, 40, 90, 140, 190, 260, 300, 330], TINT = [];
function buildTint() {
  HUES.forEach((h, i) => { const cv = document.createElement('canvas'); cv.width = IMG.fish.width; cv.height = IMG.fish.height;
    const x = cv.getContext('2d'); x.filter = `hue-rotate(${h}deg) saturate(1.25)`; x.drawImage(IMG.fish, 0, 0); TINT[i] = cv; });
}
IMG.fish.onload = buildTint;
for (const k in IMG) IMG[k].src = SPR[k];
document.querySelectorAll('[data-sk]').forEach(i => i.src = SPR[i.dataset.sk]);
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
  const img = skin; if (!img || !img.width || img.complete === false) return;
  const w = img.width, h = img.height, s = .95, amp = (mv ? 3.8 : 1.4) * s;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y + h * s / 2 + 8, w * s * .4, 7, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(face, 1); ctx.rotate(tilt * .22); ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < w; i++) { // i=0 là đuôi, đuôi lắc mạnh nhất, đầu gần như đứng yên
    const u = i / w, dy = Math.sin(ph - u * 5) * amp * Math.pow(1 - u, 1.6);
    ctx.drawImage(img, i, 0, 1, h, (i - w / 2) * s, -h * s / 2 + dy, s + .8, h * s);
  }
  ctx.restore();
}
function tag(name, x, y, red) {
  ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
  const tw = ctx.measureText(name).width + 14; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(x - tw / 2, y - 12, tw, 20, 10); ctx.fill();
  ctx.fillStyle = red ? '#ff7a6a' : '#fff'; ctx.fillText(name, x, y + 3);
}
/* ---------- Trạng thái, mạng, điều khiển ---------- */
const me = { id: 0, name: '', skin: 'fish', x: 640, y: 680, face: 1, mv: 0, ph: 0, vy: 0 };
const others = new Map(); let started = false, ws, view = { s: 1, ox: 0, oy: 0 }, ptr = null;
const keys = {}; addEventListener('keydown', e => { if (e.target.tagName !== 'INPUT' && !meet.on) keys[e.key.toLowerCase()] = 1; }); addEventListener('keyup', e => keys[e.key.toLowerCase()] = 0);
c.addEventListener('pointerdown', e => { ptr = e; }); c.addEventListener('pointermove', e => { if (ptr) ptr = e; });
addEventListener('pointerup', () => ptr = null);
function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => ws.send(JSON.stringify({ t: 'join', name: me.name, color: me.color, hat: me.hat | 0 }));
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.t === 'init') { me.id = m.id; me.x = m.x; me.y = m.y; others.clear(); m.players.forEach(add); }
    else if (m.t === 'join') { if (m.p.id !== me.id) { add(m.p); A.join(); } }
    else if (m.t === 'leave') others.delete(m.id);
    else if (m.t === 'skin') { const o = others.get(m.id); if (o) o.skin = m.skin; }
    else if (m.t === 'state') m.s.forEach(([id, x, y, f, mv, al]) => { const o = others.get(id); if (o) { o.tx = x; o.ty = y; o.face = f; o.mv = mv; o.alive = al !== 0; } });
  };
  ws.addEventListener('message', e => meetMsg(JSON.parse(e.data)));
  ws.onclose = () => setTimeout(connect, 1500);
}
function add(p) { if (p.id !== me.id) others.set(p.id, { ...p, tx: p.x, ty: p.y, ph: Math.random() * 6, vy: 0 }); }
function mkCols(el) {
  HUES.forEach((h, i) => { const b = document.createElement('button'); b.className = 'cb'; b.dataset.i = i; b.style.background = `hsl(${(210 + h) % 360},70%,55%)`; b.onclick = () => setColor(i); el.append(b); });
}
function setColor(i) {
  me.color = i; document.querySelectorAll('.cb').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
  if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'color', color: i }));
}
mkCols($('jcols')); mkCols($('hcols')); setColor(0);
$('go').onclick = () => {
  me.name = ($('name').value.trim() || 'Cá ' + (10 + Math.random() * 89 | 0)).slice(0, 12);
  $('join').hidden = true; $('hud').hidden = false; audioStart(); started = true;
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
  for (const b of bodies) drawBody(b);
  for (const p of list) {
    const dead = p.alive === false; if (dead && me.alive !== false) continue;
    ctx.globalAlpha = dead ? .4 : 1;
    if (isMate(p) && !dead) { ctx.fillStyle = 'rgba(255,60,60,.28)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 38, 46, 12 + Math.sin(T * 4) * 2, 0, 0, 7); ctx.fill(); }
    drawFish(srcOf(p), p.x, p.y + (dead ? Math.sin(T * 2 + p.x) * 6 : 0), p.face, p.ph, p.mv, p.vy); drawHat(p.hat | 0, p.x, p.y, p.face);
    ctx.globalAlpha = 1;
  }
  for (const p of list) {
    if (p.alive === false && me.alive !== false) continue;
    tag(p.name, p.x, p.y - 56, isMate(p) && p !== me); const sy = says.get(p.id); if (sy && sy.t > T) bubble(sy.text, p.x, p.y - 84);
  }
  ctx.globalCompositeOperation = 'lighter'; // tia sáng từ cửa sổ
  for (const px of PORTS) {
    const sw = Math.sin(T * .6 + px) * 18, a = .07 + Math.sin(T * .9 + px * .3) * .025, g = ctx.createLinearGradient(0, 150, 0, 620);
    g.addColorStop(0, `rgba(120,220,255,${a * 2})`); g.addColorStop(1, 'rgba(120,220,255,0)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(px - 30, 150); ctx.lineTo(px + 30, 150); ctx.lineTo(px + 120 + sw, 620); ctx.lineTo(px - 20 + sw, 620); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  lg.globalCompositeOperation = 'source-over'; lg.fillStyle = 'rgba(2,12,22,.28)'; lg.fillRect(0, 0, W, H); lg.globalCompositeOperation = 'destination-out';
  LAMPS.forEach(([x, y], i) => hole(x, y, 270, .8 + Math.sin(T * 2.3 + i * 1.9) * .08)); hole(640, 470, 200, .35);
  for (const p of list) hole(p.x, p.y, 180, .9);
  ctx.drawImage(lc, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  LAMPS.forEach(([x, y], i) => { const g = ctx.createRadialGradient(x, y, 0, x, y, 150), f = .16 + Math.sin(T * 2.3 + i * 1.9) * .03; g.addColorStop(0, `rgba(255,170,70,${f})`); g.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = g; ctx.fillRect(x - 150, y - 150, 300, 300); });
  ctx.globalCompositeOperation = 'source-over';
}
requestAnimationFrame(frame);

/* ---------- Họp khẩn: bấm nút đỏ giữa bàn (E hoặc chạm) ---------- */
const meet = { on: false, vote: null, t: 0, timer: 0 };
const near = () => started && !meet.on && me.alive !== false && Math.hypot(me.x - 640, me.y - 470) < 150;
function pressMeet() {
  if (!near()) return;
  if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'meet' })); else openMeet(me.name, 40);
}
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase(); if (meet.on) return;
  if (k === 'e') pressMeet(); else if (k === 'q' || k === ' ') bite(); else if (k === 'r') report(); else if (e.key === 'Enter') openChat();
});
$('prompt').onclick = pressMeet;
c.addEventListener('click', e => { const d = devicePixelRatio || 1; if (Math.hypot((e.clientX * d - view.ox) / view.s - 640, (e.clientY * d - view.oy) / view.s - 470) < 40) pressMeet(); });
setInterval(() => { $('prompt').hidden = !near(); }, 150);
function addLog(name, text) { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = name + ': '; d.append(b, text); $('mlog').append(d); $('mlog').scrollTop = 1e6; }
function renderMP() {
  $('mp').innerHTML = '';
  [...[{ id: me.id, name: me.name, color: me.color, alive: me.alive }, ...others.values()].filter(p => p.alive !== false), { id: -1, name: 'Bỏ qua' }].forEach(p => {
    const b = document.createElement('button'); b.className = meet.vote === p.id ? 'v on' : 'v';
    b.innerHTML = (p.id !== -1 ? `<img src="${thumb(p.color)}">` : '<i>⏭</i>') + '<span></span>'; b.lastChild.textContent = p.name;
    b.onclick = () => { if (meet.vote !== null || me.alive === false) return; meet.vote = p.id; renderMP(); if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'vote', to: p.id })); };
    $('mp').append(b);
  });
}
function openMeet(by, secs, why) {
  bodies.length = 0;
  meet.on = true; meet.vote = null; meet.t = secs; Object.keys(keys).forEach(k => keys[k] = 0); ptr = null;
  $('mres').hidden = true; $('mlog').innerHTML = ''; $('mby').textContent = ' · ' + by + ' ' + (why || 'bấm nút'); $('mt').textContent = secs; $('meet').hidden = false; $('prompt').hidden = true; renderMP(); A.ping();
  clearInterval(meet.timer); meet.timer = setInterval(() => { meet.t--; $('mt').textContent = Math.max(0, meet.t); if (meet.t <= 0 && !(ws && ws.readyState === 1)) endMeet({ out: null }); }, 1000);
}
function endMeet(m) {
  clearInterval(meet.timer); $('mres').hidden = false; $('mres').textContent = !m.out ? 'Không ai bị loại' : m.eject ? m.out + ' bị loại. ' + (m.wasShark ? 'Là CÁ MẬP!' : 'Không phải cá mập.') : m.out + ' bị bỏ phiếu (trong sảnh không loại thật)';
  setTimeout(() => { meet.on = false; $('meet').hidden = true; }, 3500);
}
function meetMsg(m) {
  if (m.t === 'meet') openMeet(m.name, m.secs, m.why); else if (m.t === 'chat') addLog(m.name, m.text); else if (m.t === 'meetend') endMeet(m);
  else if (m.t === 'state') { host = m.h; phase = m.ph; }
  else if (m.t === 'role') giveRole(m.role, m.mates || [], m.spec);
  else if (m.t === 'lobby') { me.shark = false; me.alive = true; mates = new Set(); phase = 'lobby'; bodies.length = 0; }
  else if (m.t === 'color') { const o = others.get(m.id); if (o) o.color = m.color; }
  else if (m.t === 'toast') toast(m.msg);
  else if (m.t === 'hat') { const o = others.get(m.id); if (o) o.hat = m.hat; }
  else if (m.t === 'say') { says.set(m.id, { text: m.text, t: T + 5 }); chatLog(m.name, m.text); }
  else if (m.t === 'dead') onDead(m);
  else if (m.t === 'chomp') { if (me.shark || me.alive === false || Math.hypot(m.x - me.x, m.y - me.y) < 380) flash.set(m.id, T + .8); }
  else if (m.t === 'cd') me.cd = m.s;
  else if (m.t === 'end') onEnd(m);
}
function sendChat() { const t = $('mi').value.trim(); if (!t) return; $('mi').value = ''; if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'chat', text: t })); else addLog(me.name, t); }
$('ms').onclick = sendChat; $('mi').onkeydown = e => { if (e.key === 'Enter') sendChat(); };

/* ---------- Vai trò chia ngẫu nhiên: người chơi chỉ chọn màu ---------- */
let host = 0, phase = 'lobby', mates = new Set();
const thumb = i => TINT[i] ? TINT[i].toDataURL() : SPR.fish;
const isMate = p => p === me ? !!me.shark : !!(me.shark && mates.has(p.id));
const srcOf = p => flash.get(p.id) > T ? IMG.shark : (TINT[p.color] || IMG.fish);
function toast(t) { $('toast').textContent = t; $('toast').hidden = false; setTimeout(() => $('toast').hidden = true, 2500); }
function giveRole(role, ms, spec) {
  me.shark = role === 'shark'; mates = new Set(ms); phase = 'play'; me.alive = !spec; me.cd = 10; bodies.length = 0; if (spec) toast('Ván đang chạy, bạn vào xem trước');
  const names = ms.map(id => others.get(id) && others.get(id).name).filter(Boolean);
  $('rv1').textContent = me.shark ? 'BẠN LÀ CÁ MẬP' : 'BẠN LÀ CÁ'; $('rv1').style.color = me.shark ? '#ff6a5e' : '#7fd6ff';
  $('rv2').textContent = me.shark ? 'Giả làm cá, săn mồi và đừng để bị lộ' + (names.length ? ' · Đồng bọn: ' + names.join(', ') : '') : 'Làm nhiệm vụ và tìm ra cá mập';
  $('rvimg').src = me.shark ? SPR.shark : thumb(me.color); $('reveal').hidden = false; A.creak();
  setTimeout(() => $('reveal').hidden = true, 4200);
}
$('start').onclick = () => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'start' })); else giveRole(Math.random() < .5 ? 'shark' : 'fish', []); };
$('back').onclick = () => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'reset' })); else { me.shark = false; phase = 'lobby'; } };
setInterval(() => {
  const h = started && me.id === host;
  $('start').hidden = !(h && phase === 'lobby'); $('back').hidden = !(h && phase === 'play'); $('hcols').hidden = $('hhats').hidden = phase === 'play';
  $('rolebar').textContent = phase === 'play' ? (me.shark ? 'Vai của bạn: CÁ MẬP (người khác thấy bạn là cá thường)' : 'Vai của bạn: CÁ') : 'Vai trò chia ngẫu nhiên khi chủ phòng bấm Bắt đầu';
}, 300);

/* ---------- Cắn, xác, thắng thua, nón, chat ---------- */
const bodies = [], says = new Map(), flash = new Map(); me.cd = 0; me.hat = 0;
const nearBody = () => bodies.some(b => Math.hypot(b.x - me.x, b.y - me.y) < 130);
const live = () => started && ws && ws.readyState === 1 && phase === 'play' && me.alive !== false && !meet.on;
function bite() { if (live() && me.shark && me.cd <= 0) ws.send(JSON.stringify({ t: 'bite' })); }
function report() { if (live() && nearBody()) ws.send(JSON.stringify({ t: 'report' })); }
function onDead(m) {
  if (m.body) bodies.push({ x: m.x, y: m.y, color: m.color });
  if (m.id === me.id) { me.alive = false; toast(m.body ? 'Bạn bị cá mập cắn! Giờ bạn là bóng ma, vẫn bơi xem được' : 'Bạn bị loại!'); } else { const o = others.get(m.id); if (o) o.alive = false; }
  A.creak();
}
function onEnd(m) {
  phase = 'lobby'; me.shark = false; me.alive = true; mates = new Set(); bodies.length = 0;
  $('rv1').textContent = m.winner === 'fish' ? 'CÁ THẮNG!' : 'CÁ MẬP THẮNG!'; $('rv1').style.color = m.winner === 'fish' ? '#7fd6ff' : '#ff6a5e';
  $('rv2').textContent = 'Cá mập là: ' + m.sharks.join(', '); $('rvimg').src = m.winner === 'fish' ? thumb(me.color) : SPR.shark;
  $('reveal').hidden = false; setTimeout(() => $('reveal').hidden = true, 5000);
}
function drawBody(b) {
  const im = TINT[b.color] || IMG.fish; ctx.fillStyle = 'rgba(220,40,40,.45)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 8, 52, 14, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(b.x, b.y); ctx.scale(1, -1); ctx.globalAlpha = .85; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, -im.width * .475, -im.height * .475, im.width * .95, im.height * .95); ctx.restore();
}
function drawHat(h, x, y, face) {
  if (!h) return; ctx.save(); ctx.translate(x + 22 * face, y - 27); ctx.scale(face, 1);
  if (h === 1) { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-12, -14); ctx.lineTo(-6, -7); ctx.lineTo(0, -16); ctx.lineTo(6, -7); ctx.lineTo(12, -14); ctx.lineTo(12, 0); ctx.fill(); }
  else if (h === 2) { ctx.fillStyle = '#ff5fa2'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(0, -26); ctx.lineTo(9, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -26, 4, 0, 7); ctx.fill(); }
  else if (h === 3) { ctx.fillStyle = '#e0272c'; ctx.beginPath(); ctx.arc(0, 0, 12, Math.PI, 0); ctx.fill(); ctx.fillRect(2, -3, 20, 4); }
  else if (h === 4) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(0, -28, 18, 0); ctx.fill(); ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.arc(0, -8, 3, 0, 7); ctx.fill(); }
  else if (h === 5) { ctx.strokeStyle = '#ffe680'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -12 + Math.sin(T * 3) * 2, 12, 4, 0, 0, 7); ctx.stroke(); }
  else if (h === 6) { ctx.fillStyle = '#d42222'; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.quadraticCurveTo(-8, -22, 12, -16); ctx.lineTo(12, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-12, -3, 25, 5); ctx.beginPath(); ctx.arc(13, -16, 4, 0, 7); ctx.fill(); }
  ctx.restore();
}
function bubble(t, x, y) {
  ctx.font = '600 13px system-ui'; ctx.textAlign = 'center'; const tx = t.length > 30 ? t.slice(0, 29) + '…' : t, w = ctx.measureText(tx).width + 16;
  ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 16, w, 22, 8); ctx.fill(); ctx.fillStyle = '#10202a'; ctx.fillText(tx, x, y);
}
function chatLog(n, t) {
  const d = document.createElement('div'), b = document.createElement('b'); b.textContent = n + ': '; d.append(b, t); $('clog').append(d);
  while ($('clog').children.length > 5) $('clog').firstChild.remove(); setTimeout(() => d.remove(), 12000);
}
function openChat() {
  if (!started || meet.on) return; if (phase === 'play') return toast('Đang trong ván: chỉ chat được khi họp');
  $('cbar').hidden = false; $('ci').value = ''; $('ci').focus();
}
$('ci').onkeydown = e => {
  if (e.key === 'Enter') {
    const t = $('ci').value.trim();
    if (t) { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'chat', text: t })); else { says.set(me.id, { text: t, t: T + 5 }); chatLog(me.name, t); } }
    $('ci').blur(); $('cbar').hidden = true;
  } else if (e.key === 'Escape') { $('ci').blur(); $('cbar').hidden = true; }
};
const HAT_ICON = ['✖', '👑', '🎉', '🧢', '🏴‍☠️', '😇', '🎅'];
function setHat(i) { me.hat = i; document.querySelectorAll('.hb').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'hat', hat: i })); }
for (const el of [$('jhats'), $('hhats')]) HAT_ICON.forEach((ic, i) => { const b = document.createElement('button'); b.className = 'hb'; b.dataset.i = i; b.textContent = ic; b.onclick = () => setHat(i); el.append(b); });
setHat(0);
$('abite').onclick = bite; $('arep').onclick = report; $('achat').onclick = openChat;
setInterval(() => { if (me.cd > 0) me.cd = Math.max(0, me.cd - .1); }, 100);
setInterval(() => {
  const play = started && phase === 'play' && me.alive !== false && !meet.on;
  $('acts').hidden = !started || meet.on; $('abite').hidden = !(play && me.shark); $('arep').hidden = !(play && nearBody());
  $('abite').disabled = me.cd > 0; $('abite').textContent = me.cd > 0 ? 'CẮN ' + Math.ceil(me.cd) + 's' : 'CẮN (Q)';
}, 150);
