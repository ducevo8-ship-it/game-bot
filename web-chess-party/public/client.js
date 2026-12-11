(() => {
const $ = (id) => document.getElementById(id);
const JOINTS = [
  { k: 'armL', n: 'Tay trái', min: -20, max: 170, keys: ['q', 'a'] },
  { k: 'armR', n: 'Tay phải', min: -20, max: 170, keys: ['w', 's'] },
  { k: 'legL', n: 'Chân trái', min: -10, max: 60, keys: ['e', 'd'] },
  { k: 'legR', n: 'Chân phải', min: -10, max: 60, keys: ['r', 'f'] },
  { k: 'head', n: 'Đầu', min: -35, max: 35, keys: ['t', 'g'] },
  { k: 'jump', n: 'Nhún', min: 0, max: 1, step: 0.05, keys: [] },
];
const POSE0 = { armL: 10, armR: 10, legL: 8, legR: 8, head: 0, jump: 0 };
const PRESETS = {
  'Về tư thế chuẩn': POSE0,
  'Chữ T': { armL: 90, armR: 90, legL: 8, legR: 8, head: 0, jump: 0 },
  'Vạn tuổi': { armL: 160, armR: 160, legL: 30, legR: 30, head: 0, jump: 0 },
  'Đá chân': { armL: 40, armR: 120, legL: 55, legR: 0, head: -15, jump: 0.3 },
  'Vẫy tay': { armL: 10, armR: 150, legL: 8, legR: 8, head: 12, jump: 0 },
};
const KEY = 'gdpuppet-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const st = {
  name: saved.name || '',
  frames: Array.isArray(saved.frames) && saved.frames.length ? saved.frames : [{ ...POSE0 }],
  idx: 0,
  set: Object.assign({ fx: 'wipe', speed: 3, auto: 0, shake: true }, saved.set),
};
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ name: st.name, frames: st.frames, set: st.set })); } catch {} };

let mode = 'solo', socket = null, joined = false, playing = null, stepCount = 0;
let me = { ...st.frames[0] }, meCur = { ...me };
let other = { ...POSE0 }, otherCur = { ...POSE0 };
let sendTimer = null;

/* ---------- Sảnh ---------- */
const params = new URLSearchParams(location.search);
const channel = params.get('channel_id') || '';
$('chanInfo').textContent = channel ? 'Đã nhận diện kênh Voice Discord — 2 Người sẽ ghép theo kênh này.' : 'Không có kênh Voice: 2 Người sẽ vào phòng chung.';
$('name').value = st.name;
$('modeSeg').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  mode = b.dataset.mode;
  [...$('modeSeg').children].forEach((x) => x.classList.toggle('on', x === b));
};
$('go').onclick = () => {
  st.name = $('name').value.trim() || 'Người chơi'; persist();
  $('lobby').hidden = true; $('wait').hidden = false;
  socket = io();
  socket.on('connect', () => socket.emit('join', { name: st.name, mode, channel }, (res) => {
    if (!res.ok) { $('waitMsg').textContent = res.msg; setTimeout(() => location.reload(), 2500); return; }
    joined = true; applyTheme(res.theme);
    $('wait').hidden = true; $('game').hidden = false;
    $('roomInfo').textContent = mode === 'duo' ? '2 Người' : 'Solo';
    $('nameMe').textContent = st.name;
    $('stageYou').hidden = mode !== 'duo';
    $('stages').classList.toggle('two', mode === 'duo');
    $('partner').textContent = mode === 'duo' ? 'Đang chờ người chơi 2…' : '';
    sendPose(true);
  }));
  socket.on('disconnect', () => { if (joined) { $('partner').textContent = 'Mất kết nối, đang nối lại…'; } });
  socket.on('room', (list) => {
    if (mode !== 'duo') return;
    const o = list.find((p) => p.id !== socket.id);
    $('partner').textContent = o ? 'Đang chơi cùng ' + o.name : 'Đang chờ người chơi 2…';
    $('nameYou').textContent = o ? o.name : '';
    if (o) sendPose(true);
  });
  socket.on('pose', ({ pose }) => { other = { ...POSE0, ...pose }; });
  socket.on('stage_transition', runFx);
};

/* ---------- Rối ---------- */
const rad = (a) => (a * Math.PI) / 180;
function puppet(p) {
  const dy = -p.jump * 30, S = (a) => Math.sin(rad(a)), C = (a) => Math.cos(rad(a));
  const hl = [-18 - 70 * S(p.armL), 80 + 70 * C(p.armL) + dy], hr = [18 + 70 * S(p.armR), 80 + 70 * C(p.armR) + dy];
  const fl = [-12 - 85 * S(p.legL), 150 + 85 * C(p.legL) + dy], fr = [12 + 85 * S(p.legR), 150 + 85 * C(p.legR) + dy];
  const L = (x1, y1, x2, y2, c) => `<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  return `
    ${L(-80, -10, 80, -10, 'str')}
    ${L(0, -10, 0, 20 + dy, 'str')}${L(-60, -10, hl[0], hl[1], 'str')}${L(60, -10, hr[0], hr[1], 'str')}
    ${L(-35, -10, fl[0], fl[1], 'str')}${L(35, -10, fr[0], fr[1], 'str')}
    ${L(-18, 80 + dy, hl[0], hl[1], 'limb')}${L(18, 80 + dy, hr[0], hr[1], 'limb')}
    ${L(-12, 150 + dy, fl[0], fl[1], 'limb')}${L(12, 150 + dy, fr[0], fr[1], 'limb')}
    ${L(0, 70 + dy, 0, 150 + dy, 'limb')}${L(-18, 80 + dy, 18, 80 + dy, 'limb')}${L(-12, 150 + dy, 12, 150 + dy, 'limb')}
    <circle class="headc" cx="0" cy="${45 + dy}" r="22" transform="rotate(${p.head} 0 ${70 + dy})"/>
    ${[hl, hr, fl, fr].map((q) => `<circle class="node" cx="${q[0]}" cy="${q[1]}" r="5"/>`).join('')}`;
}
function tick() {
  const e = 0.07 + st.set.speed * 0.035;
  for (const k in POSE0) { meCur[k] += (me[k] - meCur[k]) * e; otherCur[k] += (other[k] - otherCur[k]) * e; }
  if (joined) {
    $('svgMe').innerHTML = puppet(meCur);
    if (mode === 'duo') $('svgYou').innerHTML = puppet(otherCur);
  }
  requestAnimationFrame(tick);
}
tick();

function sendPose(now) {
  if (!socket || !joined) return;
  if (now) { socket.emit('pose', me); return; }
  if (sendTimer) return;
  sendTimer = setTimeout(() => { sendTimer = null; socket.emit('pose', me); }, 40);
}

/* ---------- Điều khiển khớp ---------- */
const slWrap = $('sliders');
JOINTS.forEach((j) => {
  const l = document.createElement('label');
  l.innerHTML = `${j.n} ${j.keys.length ? `<small>(${j.keys[0].toUpperCase()}/${j.keys[1].toUpperCase()})</small>` : ''}<input type="range" id="sl_${j.k}" min="${j.min}" max="${j.max}" step="${j.step || 1}">`;
  slWrap.appendChild(l);
  l.querySelector('input').oninput = (e) => setJoint(j.k, +e.target.value);
});
function setJoint(k, v) {
  const j = JOINTS.find((x) => x.k === k);
  v = Math.max(j.min, Math.min(j.max, v));
  me[k] = v; st.frames[st.idx][k] = v; $('sl_' + k).value = v; sendPose(); persist();
}
function syncUI() {
  JOINTS.forEach((j) => ($('sl_' + j.k).value = me[j.k]));
  $('fInfo').textContent = `${st.idx + 1} / ${st.frames.length}`;
  $('fPlay').textContent = playing ? 'Dừng' : 'Phát';
}
function loadFrame(i) {
  st.idx = (i + st.frames.length) % st.frames.length;
  me = { ...POSE0, ...st.frames[st.idx] }; sendPose(); syncUI();
}
$('fPrev').onclick = () => loadFrame(st.idx - 1);
$('fNext').onclick = () => loadFrame(st.idx + 1);
$('fAdd').onclick = () => { st.frames.splice(st.idx + 1, 0, { ...st.frames[st.idx] }); persist(); loadFrame(st.idx + 1); };
$('fDel').onclick = () => {
  if (st.frames.length > 1) st.frames.splice(st.idx, 1); else st.frames[0] = { ...POSE0 };
  persist(); loadFrame(Math.min(st.idx, st.frames.length - 1));
};
Object.entries(PRESETS).forEach(([n, p]) => {
  const b = document.createElement('button'); b.textContent = n;
  b.onclick = () => { Object.keys(POSE0).forEach((k) => setJoint(k, p[k])); };
  $('presets').appendChild(b);
});
addEventListener('keydown', (e) => {
  if (!joined || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return;
  const key = e.key.toLowerCase();
  if (key === ' ') { e.preventDefault(); me.jump = 1; sendPose(); setTimeout(() => { me.jump = st.frames[st.idx].jump || 0; sendPose(); }, 180); return; }
  if (key === '0') return Object.keys(POSE0).forEach((k) => setJoint(k, POSE0[k]));
  if (key === ',') return loadFrame(st.idx - 1);
  if (key === '.') return loadFrame(st.idx + 1);
  JOINTS.forEach((j) => {
    const i = j.keys.indexOf(key);
    if (i >= 0) setJoint(j.k, me[j.k] + (i ? -1 : 1) * (j.max - j.min) / 16);
  });
});

/* ---------- Phát chuỗi & chuyển cảnh ---------- */
$('fPlay').onclick = () => {
  if (playing) { clearInterval(playing); playing = null; }
  else {
    playing = setInterval(() => {
      loadFrame(st.idx + 1); stepCount++;
      if (st.set.auto > 0 && stepCount % st.set.auto === 0) doTransition();
    }, 1000 / (st.set.speed * 1.2));
  }
  syncUI();
};
function doTransition() {
  const types = ['wipe', 'flash', 'zoom', 'flip'];
  const type = st.set.fx === 'random' ? types[Math.floor(Math.random() * 4)] : st.set.fx;
  socket && socket.emit('transition', { type });
}
$('fx').onclick = doTransition;
function applyTheme(t) {
  const r = document.documentElement.style;
  r.setProperty('--bg', t.bg); r.setProperty('--bg2', t.bg2); r.setProperty('--accent', t.accent); r.setProperty('--accent2', t.accent2);
}
function runFx({ type, theme }) {
  const target = type === 'zoom' || type === 'flip' ? $('stages') : $('fxLayer');
  target.classList.remove('fx-' + type); void target.offsetWidth; target.classList.add('fx-' + type);
  setTimeout(() => applyTheme(theme), type === 'flash' ? 80 : 350);
  setTimeout(() => target.classList.remove('fx-' + type), 900);
  if (st.set.shake) { const g = $('game'); g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake'); }
}

/* ---------- Cài đặt ---------- */
const dlg = $('dlg');
$('btnSet').onclick = () => {
  $('sFx').value = st.set.fx; $('sSpeed').value = st.set.speed; $('sSpeedV').textContent = st.set.speed;
  $('sAuto').value = st.set.auto; $('sShake').checked = st.set.shake; $('sMsg').textContent = '';
  dlg.showModal();
};
$('sFx').onchange = (e) => { st.set.fx = e.target.value; persist(); };
$('sSpeed').oninput = (e) => { st.set.speed = +e.target.value; $('sSpeedV').textContent = st.set.speed; persist(); if (playing) { $('fPlay').click(); $('fPlay').click(); } };
$('sAuto').onchange = (e) => { st.set.auto = Math.max(0, +e.target.value || 0); persist(); };
$('sShake').onchange = (e) => { st.set.shake = e.target.checked; persist(); };
$('sExport').onclick = () => { $('sJson').value = JSON.stringify(st.frames); $('sMsg').textContent = `Đã xuất ${st.frames.length} frame.`; };
$('sImport').onclick = () => {
  try {
    const a = JSON.parse($('sJson').value);
    if (!Array.isArray(a) || !a.length) throw 0;
    st.frames = a.map((f) => ({ ...POSE0, ...f })); persist(); loadFrame(0);
    $('sMsg').textContent = `Đã nhập ${a.length} frame.`;
  } catch { $('sMsg').textContent = 'JSON không hợp lệ. Cần một mảng các frame, ví dụ: [{"armL":90,"armR":90}].'; }
};
$('sClose').onclick = () => dlg.close();
syncUI();
})();
