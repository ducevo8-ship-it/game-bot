const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

const rooms = new Map();

function makeCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return rooms.has(out) ? makeCode() : out;
}

function defaultPose() {
  return {
    head: 0,      // độ nghiêng đầu (-35..35)
    bodyY: 0,     // nhún/nhảy (-30..25)
    bodyTilt: 0,  // nghiêng thân (-20..20)
    lArm: -20,    // góc tay trái (-130..90)
    rArm: 20,     // góc tay phải (-90..130)
    lLeg: -10,    // góc chân trái (-75..75)
    rLeg: 10      // góc chân phải (-75..75)
  };
}

const GD_THEMES = [
  { name: 'Neon Tím', bg1: '#151026', bg2: '#2a164d', accent: '#ff4ecd' },
  { name: 'Lục Bảo', bg1: '#0c201d', bg2: '#133d33', accent: '#2ee59d' },
  { name: 'Rực Lửa', bg1: '#241111', bg2: '#471919', accent: '#ff6b35' },
  { name: 'Xanh Băng', bg1: '#0d1b2a', bg2: '#1b3a57', accent: '#38bdf8' }
];

const TRANSITIONS = ['wipe', 'flash', 'zoom', 'flip'];

io.on('connection', (socket) => {
  let joinedRoomId = null;

  socket.on('enter_stage', ({ nickname, mode, roomCode, discordChannelId }) => {
    const cleanName = (nickname || 'Người diễn').trim().slice(0, 18);
    const playMode = mode === 'duo' ? 'duo' : 'solo';

    const roomId = discordChannelId
      ? `VOICE-${discordChannelId.slice(-6)}`
      : (playMode === 'solo'
          ? `SOLO-${socket.id.slice(0, 5).toUpperCase()}`
          : (roomCode ? roomCode.trim().toUpperCase() : makeCode()));

    let room = rooms.get(roomId);
    if (!room) {
      room = {
        id: roomId,
        mode: playMode,
        themeIndex: 0,
        transitionType: 'wipe',
        players: {}
      };
      rooms.set(roomId, room);
    }

    joinedRoomId = roomId;
    socket.join(roomId);

    const slot = Object.keys(room.players).length === 0 ? 'p1' : 'p2';
    room.players[socket.id] = {
      id: socket.id,
      slot,
      name: cleanName,
      pose: defaultPose(),
      score: 0
    };

    socket.emit('stage_joined', {
      roomId,
      myId: socket.id,
      slot,
      theme: GD_THEMES[room.themeIndex],
      transitionType: room.transitionType,
      players: Object.values(room.players)
    });

    io.to(roomId).emit('players_sync', Object.values(room.players));
  });

  socket.on('pose_update', (pose) => {
    const room = rooms.get(joinedRoomId);
    if (!room || !room.players[socket.id]) return;
    room.players[socket.id].pose = pose;
    socket.to(joinedRoomId).emit('peer_pose', {
      id: socket.id,
      pose
    });
  });

  socket.on('trigger_transition', ({ style, nextTheme }) => {
    const room = rooms.get(joinedRoomId);
    if (!room) return;
    if (style && TRANSITIONS.includes(style)) {
      room.transitionType = style;
    }
    if (typeof nextTheme === 'number') {
      room.themeIndex = ((nextTheme % GD_THEMES.length) + GD_THEMES.length) % GD_THEMES.length;
    } else {
      room.themeIndex = (room.themeIndex + 1) % GD_THEMES.length;
    }

    io.to(joinedRoomId).emit('stage_transition', {
      style: room.transitionType,
      theme: GD_THEMES[room.themeIndex],
      by: room.players[socket.id]?.name || 'Ai đó'
    });
  });

  socket.on('disconnect', () => {
    if (!joinedRoomId) return;
    const room = rooms.get(joinedRoomId);
    if (!room) return;
    delete room.players[socket.id];
    if (Object.keys(room.players).length === 0) {
      rooms.delete(joinedRoomId);
    } else {
      io.to(joinedRoomId).emit('players_sync', Object.values(room.players));
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Roi GD Stage dang chay tai cong ${PORT}`);
});
