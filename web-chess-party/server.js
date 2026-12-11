const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.static('public'));
app.get('/health', (_, res) => res.send('ok')); // dùng cho ping giữ server thức

const GD_THEMES = [
  { name: 'Stereo Madness', bg: '#0b1d3a', bg2: '#12356b', accent: '#00e5ff', accent2: '#ffe600' },
  { name: 'Back On Track', bg: '#2a0b3a', bg2: '#5a1670', accent: '#ff3df2', accent2: '#7dff6a' },
  { name: 'Polargeist', bg: '#3a0b0b', bg2: '#7a1a14', accent: '#ff8a1f', accent2: '#fff1a8' },
  { name: 'Dry Out', bg: '#06281c', bg2: '#0d5a3f', accent: '#5dff9a', accent2: '#ff4d6d' },
  { name: 'Base After Base', bg: '#101018', bg2: '#2b2b4a', accent: '#8f7bff', accent2: '#00ffd0' },
];
const POSE0 = { armL: 10, armR: 10, legL: 8, legR: 8, head: 0, jump: 0 };
const rooms = new Map(); // id -> { players: {sid:{name,pose}}, theme, max }

const publicList = (r) => Object.entries(r.players).map(([id, p]) => ({ id, name: p.name }));

io.on('connection', (socket) => {
  let roomId = null;

  socket.on('join', ({ name, mode, channel }, cb) => {
    const duo = mode === 'duo';
    const id = duo ? 'duo:' + String(channel || 'public').slice(0, 40) : 'solo:' + socket.id;
    let r = rooms.get(id);
    if (!r) { r = { players: {}, theme: 0, max: duo ? 2 : 1 }; rooms.set(id, r); }
    if (Object.keys(r.players).length >= r.max) return cb({ ok: false, msg: 'Phòng đã đủ 2 người. Thử lại sau nhé.' });
    r.players[socket.id] = { name: String(name || 'Người chơi').slice(0, 16), pose: { ...POSE0 } };
    roomId = id;
    socket.join(id);
    cb({ ok: true, room: id, themes: GD_THEMES, theme: GD_THEMES[r.theme] });
    io.to(id).emit('room', publicList(r));
    // gửi tư thế hiện có của người kia cho người mới vào
    for (const [sid, p] of Object.entries(r.players)) if (sid !== socket.id) socket.emit('pose', { id: sid, pose: p.pose });
  });

  socket.on('pose', (pose) => {
    const r = rooms.get(roomId);
    if (!r || !r.players[socket.id] || typeof pose !== 'object') return;
    const clean = {};
    for (const k of Object.keys(POSE0)) clean[k] = Math.max(-90, Math.min(180, Number(pose[k]) || 0));
    r.players[socket.id].pose = clean;
    socket.to(roomId).emit('pose', { id: socket.id, pose: clean });
  });

  socket.on('transition', ({ type }) => {
    const r = rooms.get(roomId);
    if (!r) return;
    r.theme = (r.theme + 1) % GD_THEMES.length;
    const ok = ['wipe', 'flash', 'zoom', 'flip'].includes(type) ? type : 'wipe';
    io.to(roomId).emit('stage_transition', { type: ok, theme: GD_THEMES[r.theme] });
  });

  socket.on('disconnect', () => {
    const r = rooms.get(roomId);
    if (!r) return;
    delete r.players[socket.id];
    if (!Object.keys(r.players).length) rooms.delete(roomId);
    else io.to(roomId).emit('room', publicList(r));
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Rối Dây GD chạy ở cổng ' + PORT));
