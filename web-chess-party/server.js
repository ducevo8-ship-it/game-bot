const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { Chess } = require('chess.js');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

// Lưu trữ phòng chơi trong RAM (cực nhẹ)
const rooms = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function createInitialGameState(gameType, timeMinutes) {
  const seconds = (parseInt(timeMinutes) || 10) * 60;
  if (gameType === 'caro') {
    return {
      type: 'caro',
      board: Array(15).fill(null).map(() => Array(15).fill(null)),
      turn: 'w', // 'w' = X (Chủ phòng), 'b' = O (Khách)
      winner: null,
      lastMove: null
    };
  }
  const chess = new Chess();
  return {
    type: 'chess',
    fen: chess.fen(),
    turn: 'w',
    timeWhite: seconds,
    timeBlack: seconds,
    status: 'waiting', // waiting, playing, ended
    winner: null,
    reason: '',
    lastMove: null,
    history: []
  };
}

// Bộ đếm đồng hồ cờ vua mỗi giây
setInterval(() => {
  rooms.forEach((room, roomId) => {
    if (room.game.type === 'chess' && room.game.status === 'playing' && room.players.length === 2) {
      if (room.game.turn === 'w') {
        room.game.timeWhite = Math.max(0, room.game.timeWhite - 1);
        if (room.game.timeWhite === 0) {
          room.game.status = 'ended';
          room.game.winner = 'b';
          room.game.reason = 'Trắng hết giờ!';
          io.to(roomId).emit('room_update', serializeRoom(room));
        }
      } else {
        room.game.timeBlack = Math.max(0, room.game.timeBlack - 1);
        if (room.game.timeBlack === 0) {
          room.game.status = 'ended';
          room.game.winner = 'w';
          room.game.reason = 'Đen hết giờ!';
          io.to(roomId).emit('room_update', serializeRoom(room));
        }
      }
      io.to(roomId).emit('timer_tick', {
        timeWhite: room.game.timeWhite,
        timeBlack: room.game.timeBlack
      });
    }
  });
}, 1000);

function serializeRoom(room) {
  return {
    id: room.id,
    gameType: room.game.type,
    timeMinutes: room.timeMinutes,
    players: room.players,
    spectators: room.spectators,
    game: room.game
  };
}

function checkCaroWin(board, r, c, side) {
  const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (const [dr, dc] of dirs) {
    let count = 1;
    for (let step = 1; step < 5; step++) {
      const nr = r + dr * step, nc = c + dc * step;
      if (board[nr]?.[nc] === side) count++; else break;
    }
    for (let step = 1; step < 5; step++) {
      const nr = r - dr * step, nc = c - dc * step;
      if (board[nr]?.[nc] === side) count++; else break;
    }
    if (count >= 5) return true;
  }
  return false;
}

io.on('connection', (socket) => {
  let currentRoomId = null;

  socket.on('join_or_create', ({ nickname, avatar, roomCode, gameType, timeMinutes, discordChannelId }) => {
    const cleanName = (nickname || 'Người chơi').trim().slice(0, 18);
    const cleanAvatar = avatar || '♟️';

    // Ưu tiên phòng chung nếu cùng kênh Voice Discord
    let targetId = discordChannelId
      ? `VOICE-${discordChannelId.slice(-6)}`
      : (roomCode ? roomCode.trim().toUpperCase() : generateRoomCode());

    let room = rooms.get(targetId);

    if (!room) {
      const gType = gameType || 'chess';
      const tMin = parseInt(timeMinutes) || 10;
      room = {
        id: targetId,
        timeMinutes: tMin,
        players: [],
        spectators: [],
        chessInstance: gType === 'chess' ? new Chess() : null,
        game: createInitialGameState(gType, tMin)
      };
      rooms.set(targetId, room);
    }

    currentRoomId = targetId;
    socket.join(targetId);

    const userObj = {
      socketId: socket.id,
      name: cleanName,
      avatar: cleanAvatar,
      side: null
    };

    if (room.players.length === 0) {
      userObj.side = 'w';
      room.players.push(userObj);
    } else if (room.players.length === 1) {
      userObj.side = room.players[0].side === 'w' ? 'b' : 'w';
      room.players.push(userObj);
      room.game.status = 'playing';
    } else {
      room.spectators.push(userObj);
    }

    socket.emit('joined_success', {
      roomId: targetId,
      mySide: userObj.side,
      room: serializeRoom(room)
    });

    io.to(targetId).emit('room_update', serializeRoom(room));
    io.to(targetId).emit('chat_message', {
      system: true,
      text: `${cleanAvatar} ${cleanName} đã vào phòng${userObj.side ? '' : ' (Khán giả)'}.`
    });
  });

  // Nước đi Cờ Vua
  socket.on('chess_move', ({ from, to, promotion }) => {
    const room = rooms.get(currentRoomId);
    if (!room || room.game.type !== 'chess' || room.game.status === 'ended') return;

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player || player.side !== room.chessInstance.turn()) return;
    if (room.players.length < 2) return;

    try {
      const move = room.chessInstance.move({
        from,
        to,
        promotion: promotion || 'q'
      });

      if (move) {
        room.game.fen = room.chessInstance.fen();
        room.game.turn = room.chessInstance.turn();
        room.game.lastMove = { from: move.from, to: move.to };
        room.game.history.push(move.san);

        if (room.chessInstance.isCheckmate()) {
          room.game.status = 'ended';
          room.game.winner = player.side;
          room.game.reason = 'Chiếu hết!';
        } else if (room.chessInstance.isDraw()) {
          room.game.status = 'ended';
          room.game.winner = 'draw';
          room.game.reason = 'Hòa cờ!';
        }

        io.to(currentRoomId).emit('room_update', serializeRoom(room));
      }
    } catch (e) {
      // Nước đi không hợp lệ -> bỏ qua
    }
  });

  // Nước đi Cờ Caro
  socket.on('caro_move', ({ r, c }) => {
    const room = rooms.get(currentRoomId);
    if (!room || room.game.type !== 'caro' || room.game.winner) return;

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player || player.side !== room.game.turn || room.players.length < 2) return;
    if (room.game.board[r]?.[c] !== null) return;

    room.game.board[r][c] = player.side;
    room.game.lastMove = { r, c };

    if (checkCaroWin(room.game.board, r, c, player.side)) {
      room.game.winner = player.side;
    } else {
      room.game.turn = player.side === 'w' ? 'b' : 'w';
    }

    io.to(currentRoomId).emit('room_update', serializeRoom(room));
  });

  // Chơi lại ván mới
  socket.on('restart_game', () => {
    const room = rooms.get(currentRoomId);
    if (!room) return;
    const isPlayer = room.players.some(p => p.socketId === socket.id);
    if (!isPlayer) return;

    // Đổi bên trắng/đen cho công bằng
    room.players.forEach(p => {
      p.side = p.side === 'w' ? 'b' : 'w';
    });

    if (room.game.type === 'chess') {
      room.chessInstance = new Chess();
    }
    room.game = createInitialGameState(room.game.type, room.timeMinutes);
    if (room.players.length === 2) room.game.status = 'playing';

    room.players.forEach(p => {
      io.to(p.socketId).emit('side_assigned', p.side);
    });
    io.to(currentRoomId).emit('room_update', serializeRoom(room));
    io.to(currentRoomId).emit('chat_message', { system: true, text: '🔄 Ván mới đã bắt đầu (đã đổi bên)!' });
  });

  // Đầu hàng
  socket.on('resign_game', () => {
    const room = rooms.get(currentRoomId);
    if (!room) return;
    const player = room.players.find(p => p.socketId === socket.id);
    if (!player) return;

    if (room.game.type === 'chess' && room.game.status !== 'ended') {
      room.game.status = 'ended';
      room.game.winner = player.side === 'w' ? 'b' : 'w';
      room.game.reason = `${player.name} đã đầu hàng!`;
    } else if (room.game.type === 'caro' && !room.game.winner) {
      room.game.winner = player.side === 'w' ? 'b' : 'w';
    }
    io.to(currentRoomId).emit('room_update', serializeRoom(room));
  });

  // Chat nhanh trong phòng
  socket.on('send_chat', (text) => {
    const room = rooms.get(currentRoomId);
    if (!room || !text) return;
    const user = [...room.players, ...room.spectators].find(u => u.socketId === socket.id);
    if (!user) return;
    io.to(currentRoomId).emit('chat_message', {
      system: false,
      sender: `${user.avatar} ${user.name}`,
      text: String(text).slice(0, 140)
    });
  });

  socket.on('disconnect', () => {
    if (!currentRoomId) return;
    const room = rooms.get(currentRoomId);
    if (!room) return;

    const pIdx = room.players.findIndex(p => p.socketId === socket.id);
    if (pIdx !== -1) {
      const leftPlayer = room.players[pIdx];
      room.players.splice(pIdx, 1);
      io.to(currentRoomId).emit('chat_message', {
        system: true,
        text: `⚠️ ${leftPlayer.name} đã rời phòng.`
      });
    } else {
      room.spectators = room.spectators.filter(s => s.socketId !== socket.id);
    }

    if (room.players.length === 0 && room.spectators.length === 0) {
      rooms.delete(currentRoomId);
    } else {
      io.to(currentRoomId).emit('room_update', serializeRoom(room));
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
