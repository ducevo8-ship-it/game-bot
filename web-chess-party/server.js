const express = require('express'), http = require('http'), { WebSocketServer } = require('ws');
const app = express();
app.use(express.static('public'));
app.get('/health', (q, r) => r.send('ok'));
const server = http.createServer(app), wss = new WebSocketServer({ server });
const players = new Map(), socks = new Map();
let nid = 1, phase = 'lobby', meet = null, bodies = [];
const send = (ws, m) => ws && ws.readyState === 1 && ws.send(JSON.stringify(m));
const all = m => wss.clients.forEach(c => send(c, m));
const clamp = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
const host = () => Math.min(...players.keys());
const pub = p => ({ id: p.id, name: p.name, color: p.color, hat: p.hat, x: p.x, y: p.y, face: p.face, mv: p.mv });
function checkWin() {
  if (phase !== 'play') return false;
  const a = [...players.values()].filter(q => q.alive), sh = a.filter(q => q.role === 'shark').length;
  const w = sh === 0 ? 'fish' : (sh >= a.length - sh ? 'shark' : null);
  if (!w) return false;
  all({ t: 'end', winner: w, sharks: [...players.values()].filter(q => q.role === 'shark').map(q => q.name) });
  phase = 'lobby'; bodies = []; if (meet) { clearTimeout(meet.timer); meet = null; }
  players.forEach(q => { q.role = null; q.alive = true; });
  return true;
}
function startMeet(name, why) {
  meet = { votes: new Map(), timer: setTimeout(endMeet, 40000) }; bodies = [];
  all({ t: 'meet', name, secs: 40, why });
}
function endMeet() {
  if (!meet) return;
  const cnt = new Map(); let skip = 0, best = 0, out = null, tie = false;
  meet.votes.forEach(v => v ? cnt.set(v, (cnt.get(v) || 0) + 1) : skip++);
  cnt.forEach((n, id) => { if (n > best) { best = n; out = id; tie = false; } else if (n === best) tie = true; });
  const q = players.get(out), ok = !tie && q && best > skip;
  clearTimeout(meet.timer); meet = null;
  const eject = ok && phase === 'play';
  all({ t: 'meetend', out: ok ? q.name : null, eject, wasShark: eject && q.role === 'shark' });
  if (eject) { q.alive = false; all({ t: 'dead', id: q.id, body: false }); checkWin(); }
}
wss.on('connection', ws => {
  const id = nid++;
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'join') {
      const p = { id, name: String(m.name || 'Cá').slice(0, 12), color: clamp(m.color, 0, 7) | 0, hat: clamp(m.hat, 0, 6) | 0, role: null, alive: true, cd: 0,
        x: 420 + Math.random() * 440, y: 640 + Math.random() * 100, face: 1, mv: 0 };
      players.set(id, p); socks.set(id, ws);
      send(ws, { t: 'init', id, x: p.x, y: p.y, players: [...players.values()].map(pub) });
      all({ t: 'join', p: pub(p) });
      if (phase === 'play') { p.role = 'fish'; p.alive = false; send(ws, { t: 'role', role: 'fish', mates: [], spec: true }); }
      return;
    }
    const p = players.get(id); if (!p) return;
    if (m.t === 'pos') { p.x = clamp(m.x, 90, 1190); p.y = clamp(m.y, 195, 775); p.face = m.face < 0 ? -1 : 1; p.mv = m.mv ? 1 : 0; }
    if (m.t === 'color') { p.color = clamp(m.color, 0, 7) | 0; all({ t: 'color', id, color: p.color }); }
    if (m.t === 'hat') { p.hat = clamp(m.hat, 0, 6) | 0; all({ t: 'hat', id, hat: p.hat }); }
    if (m.t === 'start' && id === host() && phase === 'lobby') {
      if (players.size < 2) return send(ws, { t: 'toast', msg: 'Cần ít nhất 2 người để bắt đầu' });
      const ids = [...players.keys()];
      for (let i = ids.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; }
      const sharks = new Set(ids.slice(0, Math.max(1, Math.floor(players.size / 5))));
      phase = 'play'; bodies = [];
      players.forEach(q => { q.role = sharks.has(q.id) ? 'shark' : 'fish'; q.alive = true; q.cd = Date.now() + 10000; });
      players.forEach(q => send(socks.get(q.id), { t: 'role', role: q.role, mates: q.role === 'shark' ? [...sharks].filter(i => i !== q.id) : [] }));
    }
    if (m.t === 'reset' && id === host() && phase === 'play') { phase = 'lobby'; bodies = []; players.forEach(q => { q.role = null; q.alive = true; }); all({ t: 'lobby' }); }
    if (m.t === 'bite' && phase === 'play' && p.role === 'shark' && p.alive && !meet) {
      if (Date.now() < p.cd) return;
      let t = null, bd = 110;
      players.forEach(q => { if (q.alive && q.role !== 'shark') { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; t = q; } } });
      if (!t) return send(ws, { t: 'toast', msg: 'Không có cá nào ở gần' });
      t.alive = false; p.cd = Date.now() + 20000; bodies.push({ x: t.x, y: t.y });
      send(ws, { t: 'cd', s: 20 });
      all({ t: 'chomp', id, x: p.x, y: p.y });
      all({ t: 'dead', id: t.id, x: t.x, y: t.y, color: t.color, body: true });
      checkWin();
    }
    if (m.t === 'report' && phase === 'play' && p.alive && !meet && bodies.some(b => Math.hypot(b.x - p.x, b.y - p.y) < 130)) startMeet(p.name, 'đã báo cáo có xác');
    if (m.t === 'meet' && !meet && (phase === 'lobby' || p.alive)) startMeet(p.name, 'bấm nút họp');
    if (m.t === 'chat') {
      const text = String(m.text || '').slice(0, 60); if (!text) return;
      if (meet) { if (p.alive) all({ t: 'chat', name: p.name, text }); } else if (phase === 'lobby') all({ t: 'say', id, name: p.name, text });
    }
    if (m.t === 'vote' && meet && p.alive && !meet.votes.has(id)) {
      const to = +m.to; meet.votes.set(id, to > 0 ? to : 0);
      if (meet.votes.size >= [...players.values()].filter(q => q.alive).length) endMeet();
    }
  });
  ws.on('close', () => {
    players.delete(id); socks.delete(id); all({ t: 'leave', id });
    if (!players.size) { phase = 'lobby'; bodies = []; if (meet) { clearTimeout(meet.timer); meet = null; } } else checkWin();
  });
});
setInterval(() => all({ t: 'state', h: host(), ph: phase, s: [...players.values()].map(p => [p.id, p.x, p.y, p.face, p.mv, p.alive ? 1 : 0]) }), 50);
server.listen(process.env.PORT || 3000, () => console.log('chạy ở cổng', process.env.PORT || 3000));
