const socket = io();

const STORAGE_KEY = 'puppet_gd_save_v1';

const DEFAULT_POSE = {
  head: 0,
  bodyY: 0,
  bodyTilt: 0,
  lArm: -20,
  rArm: 20,
  lLeg: -10,
  rLeg: 10
};

let state = {
  nickname: '',
  mode: 'solo',
  roomId: '',
  myId: null,
  players: [],
  frames: [{ ...DEFAULT_POSE }],
  frameIndex: 0,
  clickCount: 0,
  isPlaying: false,
  playTimer: null,
  settings: {
    transitionStyle: 'wipe',
    speed: 1,
    autoTransition: 0,
    shake: true
  },
  discordChannelId: null
};

// Nạp dữ liệu đã lưu trên trình duyệt
function loadLocalSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed.nickname) state.nickname = parsed.nickname;
    if (Array.isArray(parsed.frames) && parsed.frames.length > 0) {
      state.frames = parsed.frames;
    }
    if (parsed.settings) {
      state.settings = { ...state.settings, ...parsed.settings };
    }
  } catch (_) {}
}

function saveLocalSave() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      nickname: state.nickname,
      frames: state.frames,
      settings: state.settings
    }));
  } catch (_) {}
}

loadLocalSave();

// Hiển thị kết nối / đánh thức server
const loadingEl = document.getElementById('loading-overlay');
const loadingText = document.getElementById('loading-text');
const wakeTimer = setTimeout(() => {
  if (loadingText) loadingText.textContent = 'Đang đánh thức server...';
}, 2500);

socket.on('connect', () => {
  clearTimeout(wakeTimer);
  loadingEl.classList.add('hidden');
});

socket.on('disconnect', () => {
  loadingText.textContent = 'Mất kết nối, đang thử lại...';
  loadingEl.classList.remove('hidden');
});

// Tự nhận kênh Voice Discord nếu mở trong Activity
async function detectDiscordVoice() {
  const params = new URLSearchParams(window.location.search);
  if (params.has('frame_id') && window.DiscordSDK) {
    try {
      const DISCORD_CLIENT_ID = '1536638391397908601';
      const sdk = new window.DiscordSDK(DISCORD_CLIENT_ID);
      await sdk.ready();
      if (sdk.channelId) {
        state.discordChannelId = sdk.channelId;
        document.getElementById('voice-badge').classList.remove('hidden');
      }
    } catch (_) {}
  }
}
detectDiscordVoice();

// Chọn chế độ Solo / 2 Người
const nickInput = document.getElementById('nick-input');
if (state.nickname) nickInput.value = state.nickname;

const soloBtn = document.getElementById('mode-solo-btn');
const duoBtn = document.getElementById('mode-duo-btn');
const duoBox = document.getElementById('duo-room-box');

soloBtn.onclick = () => {
  state.mode = 'solo';
  soloBtn.classList.add('active');
  duoBtn.classList.remove('active');
  duoBox.classList.add('hidden');
};

duoBtn.onclick = () => {
  state.mode = 'duo';
  duoBtn.classList.add('active');
  soloBtn.classList.remove('active');
  duoBox.classList.remove('hidden');
};

document.getElementById('enter-btn').onclick = () => {
  const nick = nickInput.value.trim() || `Diễn viên #${Math.floor(10 + Math.random() * 89)}`;
  state.nickname = nick;
  saveLocalSave();

  socket.emit('enter_stage', {
    nickname: nick,
    mode: state.mode,
    roomCode: document.getElementById('room-code-input').value.trim(),
    discordChannelId: state.discordChannelId
  });
};

socket.on('stage_joined', ({ roomId, myId, theme, transitionType, players }) => {
  state.roomId = roomId;
  state.myId = myId;
  state.players = players;
  state.settings.transitionStyle = transitionType || state.settings.transitionStyle;

  applyTheme(theme);
  document.getElementById('room-id-label').textContent = roomId;
  document.getElementById('entry-screen').classList.remove('active');
  document.getElementById('stage-screen').classList.add('active');

  syncPoseToSliders(getCurrentPose());
  renderPuppets();
  updateFrameLabel();
  socket.emit('pose_update', getCurrentPose());
});

socket.on('players_sync', (players) => {
  state.players = players;
  renderPuppets();
});

socket.on('peer_pose', ({ id, pose }) => {
  const target = state.players.find(p => p.id === id);
  if (target) {
    target.pose = pose;
    renderPuppets();
  }
});

// Hiệu ứng chuyển cảnh kiểu Geometry Dash
function applyTheme(theme) {
  if (!theme) return;
  document.documentElement.style.setProperty('--bg-1', theme.bg1);
  document.documentElement.style.setProperty('--bg-2', theme.bg2);
  document.documentElement.style.setProperty('--accent', theme.accent);
}

function playTransitionVisual(styleName) {
  const layer = document.getElementById('gd-transition-layer');
  const mode = styleName || state.settings.transitionStyle || 'wipe';
  layer.className = 'gd-transition-layer';
  void layer.offsetWidth;
  layer.classList.add(`run-${mode}`);

  if (state.settings.shake) {
    document.body.classList.remove('shake');
    void document.body.offsetWidth;
    document.body.classList.add('shake');
  }
}

document.getElementById('gd-trans-now-btn').onclick = () => {
  socket.emit('trigger_transition', { style: state.settings.transitionStyle });
};

socket.on('stage_transition', ({ style, theme }) => {
  playTransitionVisual(style);
  setTimeout(() => applyTheme(theme), 140);
});

function maybeAutoTransition() {
  const threshold = parseInt(state.settings.autoTransition, 10) || 0;
  if (threshold <= 0) return;
  state.clickCount += 1;
  if (state.clickCount % threshold === 0) {
    socket.emit('trigger_transition', { style: state.settings.transitionStyle });
  }
}

// Quản lý tư thế & Frame
function getCurrentPose() {
  return { ...(state.frames[state.frameIndex] || DEFAULT_POSE) };
}

function setCurrentPose(nextPose) {
  state.frames[state.frameIndex] = { ...nextPose };
  saveLocalSave();
  syncPoseToSliders(nextPose);
  renderPuppets();
  socket.emit('pose_update', nextPose);
  maybeAutoTransition();
}

function syncPoseToSliders(pose) {
  ['lArm', 'rArm', 'lLeg', 'rLeg', 'head', 'bodyY'].forEach((key) => {
    const el = document.getElementById(`sl-${key}`);
    if (el) el.value = pose[key];
  });
}

document.querySelectorAll('[data-joint]').forEach((btn) => {
  btn.onclick = () => {
    const joint = btn.dataset.joint;
    if (joint === 'reset') {
      setCurrentPose({ ...DEFAULT_POSE });
      return;
    }
    const delta = parseInt(btn.dataset.delta, 10) || 0;
    const pose = getCurrentPose();
    pose[joint] = (pose[joint] || 0) + delta;
    setCurrentPose(pose);
  };
});

document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.onclick = () => {
    const p = btn.dataset.preset;
    const presets = {
      wave: { head: 15, bodyY: -5, bodyTilt: 5, lArm: -115, rArm: 25, lLeg: -10, rLeg: 10 },
      hype: { head: -10, bodyY: -20, bodyTilt: -6, lArm: -120, rArm: 120, lLeg: -25, rLeg: 25 },
      dizzy: { head: 32, bodyY: 10, bodyTilt: 16, lArm: 40, rArm: -55, lLeg: 15, rLeg: -20 },
      kick: { head: -8, bodyY: -12, bodyTilt: -14, lArm: -60, rArm: 75, lLeg: -15, rLeg: 68 }
    };
    if (presets[p]) setCurrentPose(presets[p]);
  };
});

['lArm', 'rArm', 'lLeg', 'rLeg', 'head', 'bodyY'].forEach((key) => {
  const slider = document.getElementById(`sl-${key}`);
  slider.oninput = () => {
    const pose = getCurrentPose();
    pose[key] = parseInt(slider.value, 10);
    setCurrentPose(pose);
  };
});

// Phím tắt nhanh
window.addEventListener('keydown', (e) => {
  if (document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName)) return;
  const pose = getCurrentPose();
  if (e.key === 'q' || e.key === 'Q') { pose.lArm -= 20; setCurrentPose(pose); }
  else if (e.key === 'e' || e.key === 'E') { pose.rArm += 20; setCurrentPose(pose); }
  else if (e.key === 'a' || e.key === 'A') { pose.lLeg -= 18; setCurrentPose(pose); }
  else if (e.key === 'd' || e.key === 'D') { pose.rLeg += 18; setCurrentPose(pose); }
  else if (e.key === 'w' || e.key === 'W') { pose.head -= 12; setCurrentPose(pose); }
  else if (e.key === 's' || e.key === 'S') { pose.head += 12; setCurrentPose(pose); }
  else if (e.code === 'Space') { e.preventDefault(); pose.bodyY -= 16; setCurrentPose(pose); }
  else if (e.key === 'ArrowLeft') stepFrame(-1);
  else if (e.key === 'ArrowRight') stepFrame(1);
});

// Điều khiển từng Frame
function updateFrameLabel() {
  document.getElementById('frame-counter').textContent = `${state.frameIndex + 1} / ${state.frames.length}`;
}

function stepFrame(dir) {
  const len = state.frames.length;
  state.frameIndex = (state.frameIndex + dir + len) % len;
  updateFrameLabel();
  const pose = getCurrentPose();
  syncPoseToSliders(pose);
  renderPuppets();
  socket.emit('pose_update', pose);
}

document.getElementById('prev-frame-btn').onclick = () => stepFrame(-1);
document.getElementById('next-frame-btn').onclick = () => stepFrame(1);

document.getElementById('add-frame-btn').onclick = () => {
  const copy = getCurrentPose();
  state.frames.splice(state.frameIndex + 1, 0, copy);
  state.frameIndex += 1;
  saveLocalSave();
  updateFrameLabel();
};

document.getElementById('del-frame-btn').onclick = () => {
  if (state.frames.length <= 1) return;
  state.frames.splice(state.frameIndex, 1);
  if (state.frameIndex >= state.frames.length) state.frameIndex = state.frames.length - 1;
  saveLocalSave();
  updateFrameLabel();
  syncPoseToSliders(getCurrentPose());
  renderPuppets();
};

document.getElementById('play-frames-btn').onclick = (e) => {
  if (state.isPlaying) {
    clearInterval(state.playTimer);
    state.isPlaying = false;
    e.target.textContent = '▶ Chạy Chuỗi';
    return;
  }
  state.isPlaying = true;
  e.target.textContent = '⏹ Dừng';
  const intervalMs = Math.max(120, Math.round(450 / (state.settings.speed || 1)));
  state.playTimer = setInterval(() => stepFrame(1), intervalMs);
};

// Vẽ con rối 2D có dây nối
function buildPuppetSvg(pose) {
  const p = { ...DEFAULT_POSE, ...(pose || {}) };
  const ms = Math.round(220 / (state.settings.speed || 1));
  const transStyle = `transition: transform ${ms}ms cubic-bezier(0.22, 1, 0.36, 1);`;

  return `
    <svg class="puppet-svg" viewBox="0 0 220 230">
      <!-- Dây giật từ trên -->
      <line class="string-line" x1="110" y1="0" x2="110" y2="${42 + p.bodyY}" />
      <line class="string-line" x1="65" y1="0" x2="72" y2="${85 + p.bodyY}" />
      <line class="string-line" x1="155" y1="0" x2="148" y2="${85 + p.bodyY}" />

      <g style="${transStyle} transform: translate(110px, ${85 + p.bodyY}px) rotate(${p.bodyTilt || 0}deg);">
        <!-- Chân trái & phải -->
        <g style="${transStyle} transform: translate(-12px, 44px) rotate(${p.lLeg}deg);">
          <line class="limb" x1="0" y1="0" x2="0" y2="50" />
        </g>
        <g style="${transStyle} transform: translate(12px, 44px) rotate(${p.rLeg}deg);">
          <line class="limb" x1="0" y1="0" x2="0" y2="50" />
        </g>

        <!-- Tay trái & phải -->
        <g style="${transStyle} transform: translate(-22px, 4px) rotate(${p.lArm}deg);">
          <line class="limb" x1="0" y1="0" x2="0" y2="42" />
        </g>
        <g style="${transStyle} transform: translate(22px, 4px) rotate(${p.rArm}deg);">
          <line class="limb" x1="0" y1="0" x2="0" y2="42" />
        </g>

        <!-- Thân -->
        <rect class="torso" x="-22" y="-4" width="44" height="50" rx="12" />

        <!-- Đầu -->
        <g style="${transStyle} transform: translate(0px, -28px) rotate(${p.head}deg);">
          <circle class="head" cx="0" cy="0" r="22" />
          <circle cx="-7" cy="-3" r="2.5" fill="#18181b" />
          <circle cx="7" cy="-3" r="2.5" fill="#18181b" />
          <path d="M -7 8 Q 0 14 7 8" stroke="#18181b" stroke-width="2.2" fill="none" stroke-linecap="round" />
        </g>
      </g>
    </svg>
  `;
}

function renderPuppets() {
  const stage = document.getElementById('puppets-stage');
  const isDuo = state.mode === 'duo';
  stage.className = `puppets-stage ${isDuo ? 'duo-layout' : 'solo-layout'}`;

  const list = isDuo
    ? state.players.slice(0, 2)
    : [{ id: state.myId, name: state.nickname || 'Bạn', pose: getCurrentPose() }];

  if (isDuo && list.length < 2) {
    list.push({ id: 'waiting', name: 'Đang chờ người thứ 2...', pose: DEFAULT_POSE });
  }

  stage.innerHTML = list.map((pl) => {
    const poseData = pl.id === state.myId ? getCurrentPose() : pl.pose;
    return `
      <div class="puppet-card">
        <div class="puppet-label">${pl.name}${pl.id === state.myId ? ' (Bạn)' : ''}</div>
        ${buildPuppetSvg(poseData)}
      </div>
    `;
  }).join('');
}

// Cài đặt & Copy mã phòng
const settingModal = document.getElementById('setting-modal');
document.getElementById('open-setting-btn').onclick = () => {
  document.getElementById('set-trans-style').value = state.settings.transitionStyle;
  document.getElementById('set-speed').value = String(state.settings.speed);
  document.getElementById('set-auto-trans').value = String(state.settings.autoTransition);
  document.getElementById('set-shake').checked = !!state.settings.shake;
  settingModal.classList.remove('hidden');
};

document.getElementById('close-setting-btn').onclick = () => settingModal.classList.add('hidden');

document.getElementById('save-setting-btn').onclick = () => {
  state.settings.transitionStyle = document.getElementById('set-trans-style').value;
  state.settings.speed = parseFloat(document.getElementById('set-speed').value) || 1;
  state.settings.autoTransition = parseInt(document.getElementById('set-auto-trans').value, 10) || 0;
  state.settings.shake = document.getElementById('set-shake').checked;
  saveLocalSave();
  renderPuppets();
  settingModal.classList.add('hidden');
};

document.getElementById('export-frames-btn').onclick = () => {
  navigator.clipboard.writeText(JSON.stringify(state.frames));
  alert('Đã copy dữ liệu chuỗi frame vào bộ nhớ tạm!');
};

document.getElementById('copy-room-btn').onclick = () => {
  navigator.clipboard.writeText(state.roomId);
  alert(`Đã copy mã phòng: ${state.roomId}`);
};

document.getElementById('back-lobby-btn').onclick = () => {
  if (state.isPlaying) {
    clearInterval(state.playTimer);
    state.isPlaying = false;
  }
  document.getElementById('stage-screen').classList.remove('active');
  document.getElementById('entry-screen').classList.add('active');
};
