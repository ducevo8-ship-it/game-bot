const express = require('express'), http = require('http'), { WebSocketServer } = require('ws');
const app = express();
app.use(express.static('public'));
app.get('/health', (q, r) => r.send('ok'));
const server = http.createServer(app), wss = new WebSocketServer({ server });
const players = new Map();
let nid = 1;
const send = (ws, m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
const all = m => wss.clients.forEach(c => send(c, m));
const clamp = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
let meet = null;
function endMeet() {
  if (!meet) return;
  const cnt = new Map(); let skip = 0, best = 0, out = null, tie = false;
  meet.votes.forEach(v => v ? cnt.set(v, (cnt.get(v) || 0) + 1) : skip++);
  cnt.forEach((n, id) => { if (n > best) { best = n; out = id; tie = false; } else if (n === best) tie = true; });
  const q = players.get(out);
  clearTimeout(meet.timer); meet = null;
  all({ t: 'meetend', out: (!tie && q && best > skip) ? q.name : null });
}
wss.on('connection', ws => {
  const id = nid++;
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'join') {
      const p = { id, name: String(m.name || 'Cá').slice(0, 12), skin: m.skin === 'shark' ? 'shark' : 'fish',
        x: 420 + Math.random() * 440, y: 640 + Math.random() * 100, face: 1, mv: 0 };
      players.set(id, p);
      send(ws, { t: 'init', id, x: p.x, y: p.y, players: [...players.values()] });
      all({ t: 'join', p });
      return;
    }
    const p = players.get(id); if (!p) return;
    if (m.t === 'pos') { p.x = clamp(m.x, 90, 1190); p.y = clamp(m.y, 195, 775); p.face = m.face < 0 ? -1 : 1; p.mv = m.mv ? 1 : 0; }
    if (m.t === 'meet' && !meet) { meet = { votes: new Map(), timer: setTimeout(endMeet, 40000) }; all({ t: 'meet', name: p.name, secs: 40 }); }
    if (m.t === 'chat' && meet) all({ t: 'chat', name: p.name, text: String(m.text || '').slice(0, 60) });
    if (m.t === 'vote' && meet && !meet.votes.has(id)) { meet.votes.set(id, +m.to || 0); if (meet.votes.size >= players.size) endMeet(); }
    if (m.t === 'skin') { p.skin = m.skin === 'shark' ? 'shark' : 'fish'; all({ t: 'skin', id, skin: p.skin }); }
  });
  ws.on('close', () => { players.delete(id); all({ t: 'leave', id }); });
});
setInterval(() => all({ t: 'state', s: [...players.values()].map(p => [p.id, p.x, p.y, p.face, p.mv]) }), 50);
server.listen(process.env.PORT || 3000, () => console.log('chạy ở cổng', process.env.PORT || 3000));
