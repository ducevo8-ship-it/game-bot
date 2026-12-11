const socket = io();

let mySide = null;
let flipped = false;
let currentRoom = null;
let selectedSquare = null;
let validTargets = [];
let discordChannelId = null;

// Tự phát hiện nếu đang chạy bên trong Discord Voice Activity
async function initDiscordVoiceIfPresent() {
  const params = new URLSearchParams(window.location.search);
  if (params.has('frame_id') && window.DiscordSDK) {
    try {
      // Nếu bạn điền Client ID của Discord App vào đây, nó sẽ tự lấy tên & kênh voice Discord
      const DISCORD_CLIENT_ID = 'YOUR_DISCORD_CLIENT_ID';
      if (DISCORD_CLIENT_ID !== 'YOUR_DISCORD_CLIENT_ID') {
        const discordSdk = new window.DiscordSDK(DISCORD_CLIENT_ID);
        await discordSdk.ready();
        if (discordSdk.channelId) {
          discordChannelId = discordSdk.channelId;
          document.getElementById('discord-voice-banner').classList.remove('hidden');
        }
      }
    } catch (err) {
      console.log('Chạy chế độ Web thường:', err);
    }
  }
}
initDiscordVoiceIfPresent();

// Khôi phục tên tạm đã gõ gần nhất
const savedName = localStorage.getItem('arena_nick');
if (savedName) document.getElementById('nickname-input').value = savedName;

const PIECE_UNICODE = {
  w: { p: '♙', r: '♖', n: '♘', b: '♗', q: '♕', k: '♔' },
  b: { p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚' }
};

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function joinRoom(isCreate) {
  const nick = document.getElementById('nickname-input').value.trim() || `Kỳ thủ #${Math.floor(100 + Math.random() * 900)}`;
  const avatar = document.getElementById('avatar-select').value;
  localStorage.setItem('arena_nick', nick);

  socket.emit('join_or_create', {
    nickname: nick,
    avatar,
    roomCode: isCreate ? '' : document.getElementById('room-code-input').value,
    gameType: document.getElementById('game-type-select').value,
    timeMinutes: document.getElementById('time-select').value,
    discordChannelId
  });
}

document.getElementById('create-btn').onclick = () => joinRoom(true);
document.getElementById('join-btn').onclick = () => joinRoom(false);

socket.on('joined_success', ({ roomId, mySide: side, room }) => {
  mySide = side;
  flipped = side === 'b';
  currentRoom = room;

  document.getElementById('lobby-screen').classList.remove('active');
  document.getElementById('game-screen').classList.add('active');
  document.getElementById('display-room-code').textContent = roomId;

  renderAll();
});

socket.on('side_assigned', (newSide) => {
  mySide = newSide;
  flipped = newSide === 'b';
});

socket.on('room_update', (room) => {
  currentRoom = room;
  selectedSquare = null;
  validTargets = [];
  renderAll();
});

socket.on('timer_tick', ({ timeWhite, timeBlack }) => {
  if (!currentRoom || currentRoom.gameType !== 'chess') return;
  currentRoom.game.timeWhite = timeWhite;
  currentRoom.game.timeBlack = timeBlack;
  updatePlayerBars();
});

function updatePlayerBars() {
  if (!currentRoom) return;
  const whiteP = currentRoom.players.find(p => p.side === 'w');
  const blackP = currentRoom.players.find(p => p.side === 'b');

  const bottomSide = flipped ? 'b' : 'w';
  const topSide = flipped ? 'w' : 'b';

  const topPlayer = topSide === 'w' ? whiteP : blackP;
  const bottomPlayer = bottomSide === 'w' ? whiteP : blackP;

  document.getElementById('top-avatar').textContent = topPlayer ? topPlayer.avatar : '⏳';
  document.getElementById('top-name').textContent = topPlayer ? topPlayer.name : 'Đang chờ đối thủ...';
  document.getElementById('top-role').textContent = topSide === 'w' ? 'Phe Trắng (X)' : 'Phe Đen (O)';

  document.getElementById('bottom-avatar').textContent = bottomPlayer ? bottomPlayer.avatar : '⏳';
  document.getElementById('bottom-name').textContent = bottomPlayer ? bottomPlayer.name : 'Trống';
  document.getElementById('bottom-role').textContent = bottomSide === 'w' ? 'Phe Trắng (X)' : 'Phe Đen (O)';

  const topClock = document.getElementById('top-clock');
  const bottomClock = document.getElementById('bottom-clock');

  if (currentRoom.gameType === 'chess') {
    topClock.classList.remove('hidden');
    bottomClock.classList.remove('hidden');
    topClock.textContent = formatTime(topSide === 'w' ? currentRoom.game.timeWhite : currentRoom.game.timeBlack);
    bottomClock.textContent = formatTime(bottomSide === 'w' ? currentRoom.game.timeWhite : currentRoom.game.timeBlack);

    topClock.classList.toggle('active-turn', currentRoom.game.turn === topSide && currentRoom.game.status === 'playing');
    bottomClock.classList.toggle('active-turn', currentRoom.game.turn === bottomSide && currentRoom.game.status === 'playing');
  } else {
    topClock.classList.add('hidden');
    bottomClock.classList.add('hidden');
  }
}

function renderAll() {
  if (!currentRoom) return;
  updatePlayerBars();

  const banner = document.getElementById('status-banner');
  const g = currentRoom.game;

  if (currentRoom.players.length < 2) {
    banner.textContent = `⏳ Gửi mã "${currentRoom.id}" cho bạn bè để bắt đầu!`;
  } else if (currentRoom.gameType === 'chess') {
    if (g.status === 'ended') {
      banner.textContent = g.winner === 'draw' ? `🤝 ${g.reason}` : `🏆 Phe ${g.winner === 'w' ? 'Trắng' : 'Đen'} thắng! (${g.reason})`;
    } else {
      banner.textContent = g.turn === 'w' ? '⚪ Lượt của Phe Trắng' : '⚫ Lượt của Phe Đen';
    }
  } else {
    if (g.winner) {
      banner.textContent = `🏆 Phe ${g.winner === 'w' ? 'X (Trắng)' : 'O (Đen)'} thắng 5 ô!`;
    } else {
      banner.textContent = g.turn === 'w' ? '❌ Lượt của X' : '⭕ Lượt của O';
    }
  }

  if (currentRoom.gameType === 'chess') {
    document.getElementById('chess-board').classList.remove('hidden');
    document.getElementById('caro-board').classList.add('hidden');
    renderChessBoard();
  } else {
    document.getElementById('chess-board').classList.add('hidden');
    document.getElementById('caro-board').classList.remove('hidden');
    renderCaroBoard();
  }
}

function renderChessBoard() {
  const boardEl = document.getElementById('chess-board');
  boardEl.innerHTML = '';

  const chess = new Chess(currentRoom.game.fen);
  const board = chess.board();
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  const rows = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  for (const r of rows) {
    for (const c of cols) {
      const sqName = `${files[c]}${8 - r}`;
      const sqEl = document.createElement('div');
      const isLight = (r + c) % 2 === 0;
      sqEl.className = `square ${isLight ? 'light' : 'dark'}`;

      if (selectedSquare === sqName) sqEl.classList.add('selected');
      const lm = currentRoom.game.lastMove;
      if (lm && (lm.from === sqName || lm.to === sqName)) sqEl.classList.add('last-move');

      const piece = board[r][c];
      if (piece) {
        const span = document.createElement('span');
        span.className = `piece-${piece.color}`;
        span.textContent = PIECE_UNICODE[piece.color][piece.type];
        sqEl.appendChild(span);
      }

      if (validTargets.includes(sqName)) {
        const dot = document.createElement('div');
        dot.className = 'valid-dot';
        sqEl.appendChild(dot);
      }

      sqEl.onclick = () => onChessSquareClick(sqName, chess);
      boardEl.appendChild(sqEl);
    }
  }
}

function onChessSquareClick(sqName, chess) {
  if (!mySide || mySide !== chess.turn() || currentRoom.players.length < 2) return;

  if (selectedSquare && validTargets.includes(sqName)) {
    socket.emit('chess_move', { from: selectedSquare, to: sqName, promotion: 'q' });
    selectedSquare = null;
    validTargets = [];
    return;
  }

  const piece = chess.get(sqName);
  if (piece && piece.color === mySide) {
    selectedSquare = sqName;
    const moves = chess.moves({ square: sqName, verbose: true });
    validTargets = moves.map(m => m.to);
  } else {
    selectedSquare = null;
    validTargets = [];
  }
  renderChessBoard();
}

function renderCaroBoard() {
  const boardEl = document.getElementById('caro-board');
  boardEl.innerHTML = '';
  const grid = currentRoom.game.board;
  const lm = currentRoom.game.lastMove;

  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      const cell = document.createElement('div');
      cell.className = 'caro-cell';
      if (lm && lm.r === r && lm.c === c) cell.classList.add('last');

      const val = grid[r][c];
      if (val === 'w') {
        cell.textContent = 'X';
        cell.classList.add('caro-x');
      } else if (val === 'b') {
        cell.textContent = 'O';
        cell.classList.add('caro-o');
      }

      cell.onclick = () => {
        if (mySide && mySide === currentRoom.game.turn && !val) {
          socket.emit('caro_move', { r, c });
        }
      };
      boardEl.appendChild(cell);
    }
  }
}

// Nút điều khiển
document.getElementById('flip-btn').onclick = () => {
  flipped = !flipped;
  renderAll();
};

document.getElementById('resign-btn').onclick = () => {
  socket.emit('resign_game');
};

document.getElementById('restart-btn').onclick = () => {
  socket.emit('restart_game');
};

document.getElementById('copy-code-btn').onclick = () => {
  if (!currentRoom) return;
  navigator.clipboard.writeText(currentRoom.id);
  const btn = document.getElementById('copy-code-btn');
  btn.textContent = '✅ Đã Copy!';
  setTimeout(() => (btn.textContent = '📋 Copy Mã'), 1500);
};

// Chat
document.getElementById('chat-form').onsubmit = (e) => {
  e.preventDefault();
  const input = document.getElementById('chat-input');
  if (input.value.trim()) {
    socket.emit('send_chat', input.value.trim());
    input.value = '';
  }
};

socket.on('chat_message', ({ system, sender, text }) => {
  const box = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = `chat-msg ${system ? 'system' : ''}`;
  div.textContent = system ? text : `${sender}: ${text}`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
});
