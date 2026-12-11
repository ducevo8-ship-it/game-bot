const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(express.static('public'));
app.get('/health', (_, res) => res.send('ok'));

const rooms = new Map();
const HUES = [190, 330, 50, 130];

function finish(R, title, firstId) {
  clearInterval(R.tm); clearTimeout(R.to);
  let ids = Object.keys(R.p);
  if (R.mode === 'tag') ids.sort((a, b) => R.p[a].time - R.p[b].time);
  else if (firstId) ids = [firstId, ...ids.filter((i) => i !== firstId)];
  const ranking = ids.map((i) => ({
    name: R.p[i].name,
    score: R.mode === 'tag' ? R.p[i].time.toFixed(1) + ' giây làm "It"' : '',
  }));
  io.to(R.id).emit('end', { title, ranking });
  R.started = false; R.it = null;
  Object.values(R.p).forEach((p) => (p.time = 0));
}
function pass(R, id) {
  R.it = id; R.immune = Date.now() + 2500;
  io.to(R.id).emit('it', { it: id });
}

io.on('connection', (s) => {
  let R = null;
  const list = () => Object.entries(R.p).map(([id, p]) => ({ id, name: p.name, hue: p.hue }));
  const leave = () => {
    if (!R) return;
    delete R.p[s.id]; s.leave(R.id);
    const ids = Object.keys(R.p);
    if (!ids.length) { clearInterval(R.tm); clearTimeout(R.to); rooms.delete(R.id); }
    else {
      io.to(R.id).emit('room', list());
      if (R.started && ids.length < 2) finish(R, 'Đối thủ đã rời phòng', ids[0]);
      else if (R.started && R.mode === 'tag' && R.it === s.id) pass(R, ids[0]);
    }
    R = null;
  };

  s.on('join', ({ name, mode, channel }, cb) => {
    leave();
    mode = mode === 'race' ? 'race' : 'tag';
    const id = mode + ':' + String(channel || 'public').slice(0, 40);
    let r = rooms.get(id);
    if (!r) { r = { id, mode, p: {}, started: false, it: null }; rooms.set(id, r); }
    if (r.started) return cb({ ok: false, msg: 'Ván đang chơi, đợi ván sau nhé.' });
    const n = Object.keys(r.p).length;
    if (n >= 4) return cb({ ok: false, msg: 'Phòng đã đủ 4 người.' });
    r.p[s.id] = { name: String(name || 'Ninja').slice(0, 14), hue: HUES[n % 4], z: 0, x: 1, time: 0 };
    R = r; s.join(id); cb({ ok: true });
    io.to(id).emit('room', list());
  });
  s.on('leave', leave);

  s.on('start', () => {
    if (!R || R.started || Object.keys(R.p).length < 2) return;
    R.started = true;
    const ids = Object.keys(R.p);
    R.it = R.mode === 'tag' ? ids[Math.floor(Math.random() * ids.length)] : null;
    R.immune = Date.now() + 6000;
    io.to(R.id).emit('start', { seed: (Math.random() * 1e9) | 0, mode: R.mode, it: R.it });
    if (R.mode === 'tag') {
      const room = R;
      room.tm = setInterval(() => { if (room.p[room.it]) room.p[room.it].time += 0.2; }, 200);
      room.to = setTimeout(() => finish(room, 'Hết giờ!'), 63000);
    }
  });

  s.on('state', (m) => {
    if (!R || !R.started || !R.p[s.id] || !m) return;
    const p = R.p[s.id];
    p.z = +m.z || 0; p.x = +m.x || 1;
    s.to(R.id).volatile.emit('state', { id: s.id, z: p.z, x: p.x, h: +m.h || 0, st: String(m.st).slice(0, 8) });
    if (R.mode === 'tag' && R.it === s.id && Date.now() > R.immune) {
      for (const [oid, o] of Object.entries(R.p)) {
        if (oid !== s.id && Math.abs(o.z - p.z) < 45 && Math.abs(o.x - p.x) < 0.7) { pass(R, oid); break; }
      }
    }
  });
  s.on('finish', () => { if (R && R.started && R.mode === 'race') finish(R, R.p[s.id].name + ' về nhất!', s.id); });
  s.on('disconnect', leave);
});

server.listen(process.env.PORT || 3000, () => console.log('Ninja Run chạy rồi'));
