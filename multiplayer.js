// 멀티플레이어 WebSocket 클라이언트 및 대기실/동기화 관리
window.MP = (function () {
  const PLAYER_COLORS = ['#fb923c', '#38bdf8', '#4ade80', '#f472b6'];

  let ws = null;
  let clientId = null;
  let currentRoom = null;
  let isMultiplayer = false;
  let currentSeed = 12345;
  let lastSendTime = 0;
  let spectateIndex = 0;
  let clearedInfo = { clearedCount: 1, totalCount: 1 };

  /** @type {Map<string, object>} */
  const remotePlayers = new Map();

  // DOM 요소
  const elNickname = document.getElementById('mp-nickname');
  const elRoomCode = document.getElementById('mp-room-code');
  const btnCreateRoom = document.getElementById('btn-create-room');
  const btnJoinRoom = document.getElementById('btn-join-room');
  const btnRefreshRooms = document.getElementById('btn-refresh-rooms');
  const elRoomList = document.getElementById('mp-room-list');
  const elStatusMsg = document.getElementById('mp-status-msg');

  const screenStart = document.getElementById('screen-start');
  const screenLobby = document.getElementById('screen-lobby');
  const elLobbyCode = document.getElementById('lobby-room-code');
  const elLobbySettings = document.getElementById('lobby-settings-info');
  const elLobbyPlayers = document.getElementById('lobby-player-list');
  const btnLobbyStart = document.getElementById('btn-lobby-start');
  const btnLobbyLeave = document.getElementById('btn-lobby-leave');
  const elLobbyWaitMsg = document.getElementById('lobby-wait-msg');
  const colorPickBtns = document.querySelectorAll('.color-pick-btn');
  const elLobbyStageBox = document.getElementById('lobby-stage-box');
  const elLobbyStageSelect = document.getElementById('lobby-stage-select');

  // 게임 콜백 (game.js에서 등록)
  let callbacks = {
    onGameStart: null,
    onStageProgress: null,
    onStageClear: null,
    onNextStage: null,
    onReturnLobby: null,
    onItemCollected: null,
    onEnemySync: null,
    getDifficulty: () => 1,
    getEasyMode: () => false,
  };

  function setStatus(msg, isError = true) {
    if (!elStatusMsg) return;
    elStatusMsg.textContent = msg || '';
    elStatusMsg.style.color = isError ? '#fca5a5' : '#86efac';
  }

  function connect() {
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(`${proto}//${location.host}`);

    ws.onopen = () => {
      setStatus('서버에 연결되었습니다.', false);
      send('list_rooms');
    };

    ws.onclose = () => {
      setStatus('서버 연결이 끊어졌습니다.', true);
      if (isMultiplayer) {
        isMultiplayer = false;
        currentRoom = null;
        remotePlayers.clear();
      }
    };

    ws.onmessage = (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      switch (msg.type) {
        case 'connected':
          clientId = msg.clientId;
          break;

        case 'error_msg':
          setStatus(msg.message, true);
          break;

        case 'room_list':
          renderRoomList(msg.rooms || []);
          break;

        case 'room_joined':
          currentRoom = msg.room;
          isMultiplayer = true;
          remotePlayers.clear();
          showLobby();
          break;

        case 'room_update':
          currentRoom = msg.room;
          renderLobby();
          break;

        case 'player_left':
          remotePlayers.delete(msg.playerId);
          break;

        case 'game_started':
          currentRoom = msg.room;
          currentSeed = msg.seed;
          spectateIndex = 0;
          clearedInfo = { clearedCount: 0, totalCount: msg.room?.players?.length || 1 };
          remotePlayers.clear();
          screenLobby.classList.add('hidden');
          screenStart.classList.add('hidden');
          if (callbacks.onGameStart) {
            callbacks.onGameStart(msg.stage, msg.difficulty, msg.easyMode, msg.seed);
          }
          break;

        case 'player_state':
          if (msg.playerId && msg.playerId !== clientId) {
            const existing = remotePlayers.get(msg.playerId);
            const roomPlayer = currentRoom?.players?.find((p) => p.id === msg.playerId);
            const sx = msg.state?.x ?? 0;
            const sy = msg.state?.y ?? 0;
            remotePlayers.set(msg.playerId, {
              ...(existing || {}),
              ...msg.state,
              x: existing ? existing.x : sx,
              y: existing ? existing.y : sy,
              targetX: sx,
              targetY: sy,
              id: msg.playerId,
              name: roomPlayer ? roomPlayer.name : '고양이',
              colorIndex: roomPlayer ? roomPlayer.colorIndex : 0,
              updatedAt: Date.now(),
            });
          }
          break;

        case 'item_collected':
          if (callbacks.onItemCollected) {
            callbacks.onItemCollected(msg.index);
          }
          break;

        case 'enemy_sync':
          if (callbacks.onEnemySync) {
            callbacks.onEnemySync(msg.data);
          }
          break;

        case 'stage_progress':
          clearedInfo = {
            clearedCount: msg.clearedCount || 1,
            totalCount: msg.totalCount || (currentRoom?.players?.length || 2),
          };
          if (callbacks.onStageProgress) {
            callbacks.onStageProgress(msg.stage, msg.clearedCount, msg.totalCount, msg.playerName);
          }
          break;

        case 'stage_clear':
          if (callbacks.onStageClear) {
            callbacks.onStageClear(msg.stage, msg.clearerName);
          }
          break;

        case 'next_stage':
          currentSeed = msg.seed;
          spectateIndex = 0;
          clearedInfo = { clearedCount: 0, totalCount: currentRoom?.players?.length || 1 };
          for (const p of remotePlayers.values()) {
            p.isCleared = false;
          }
          if (callbacks.onNextStage) {
            callbacks.onNextStage(msg.stage, msg.seed);
          }
          break;

        case 'returned_lobby':
          currentRoom = msg.room;
          showLobby();
          if (callbacks.onReturnLobby) {
            callbacks.onReturnLobby();
          }
          break;
      }
    };
  }

  function send(type, payload = {}) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type, ...payload }));
    }
  }

  function renderRoomList(list) {
    if (!elRoomList) return;
    elRoomList.classList.remove('hidden');
    if (list.length === 0) {
      elRoomList.innerHTML = '<div style="font-size:12px;color:#94a3b8;padding:4px;">열린 방이 없습니다. 방을 만들어 보세요!</div>';
      return;
    }
    elRoomList.innerHTML = list
      .map(
        (r) => `
        <div class="mp-room-item" data-code="${r.code}">
          <span><strong>[${r.code}]</strong> ${r.hostName}님의 방 (${r.difficulty}단계${r.easyMode ? ' · 이지' : ''})</span>
          <span>${r.playerCount}/${r.maxPlayers}명</span>
        </div>
      `
      )
      .join('');

    elRoomList.querySelectorAll('.mp-room-item').forEach((item) => {
      item.addEventListener('click', () => {
        elRoomCode.value = item.dataset.code;
        joinRoom();
      });
    });
  }

  function showLobby() {
    screenStart.classList.add('hidden');
    screenLobby.classList.remove('hidden');
    renderLobby();
  }

  function renderLobby() {
    if (!currentRoom) return;
    elLobbyCode.textContent = currentRoom.code;
    elLobbySettings.textContent = `난이도: ${currentRoom.difficulty}단계${currentRoom.easyMode ? ' (이지 모드 ON)' : ''}`;

    const isHost = currentRoom.hostId === clientId;
    btnLobbyStart.classList.toggle('hidden', !isHost);
    if (elLobbyStageBox) elLobbyStageBox.classList.toggle('hidden', !isHost);
    elLobbyWaitMsg.classList.toggle('hidden', isHost);

    // 색상 선택 버튼 상태 갱신 (다른 플레이어가 선택한 색은 비활성화)
    const me = currentRoom.players.find((p) => p.id === clientId);
    const myColorIdx = me ? me.colorIndex : 0;
    const takenByOthers = new Set(
      currentRoom.players.filter((p) => p.id !== clientId).map((p) => p.colorIndex)
    );
    colorPickBtns.forEach((btn) => {
      const idx = Number(btn.dataset.color);
      btn.classList.toggle('active', idx === myColorIdx);
      btn.disabled = takenByOthers.has(idx);
    });

    elLobbyPlayers.innerHTML = currentRoom.players
      .map((p) => {
        const color = PLAYER_COLORS[p.colorIndex % PLAYER_COLORS.length];
        const meTag = p.id === clientId ? ' (나)' : '';
        const hostTag = p.isHost ? '👑 방장' : '참가자';
        return `
          <div class="lobby-player-item">
            <span><span class="lobby-color-dot" style="background:${color};"></span>${p.name}${meTag}</span>
            <span style="font-size:12px;color:#94a3b8;">${hostTag}</span>
          </div>
        `;
      })
      .join('');
  }

  function createRoom() {
    connect();
    const name = (elNickname.value || '고양이').trim();
    const doCreate = () => {
      send('create_room', {
        name,
        difficulty: callbacks.getDifficulty(),
        easyMode: callbacks.getEasyMode(),
      });
    };
    if (ws.readyState === WebSocket.OPEN) doCreate();
    else ws.addEventListener('open', doCreate, { once: true });
  }

  function joinRoom() {
    connect();
    const name = (elNickname.value || '고양이').trim();
    const code = (elRoomCode.value || '').trim().toUpperCase();
    if (!code) {
      setStatus('방 코드 4자리를 입력해 주세요.', true);
      return;
    }
    const doJoin = () => send('join_room', { code, name });
    if (ws.readyState === WebSocket.OPEN) doJoin();
    else ws.addEventListener('open', doJoin, { once: true });
  }

  function refreshRooms() {
    connect();
    const doList = () => send('list_rooms');
    if (ws.readyState === WebSocket.OPEN) doList();
    else ws.addEventListener('open', doList, { once: true });
  }

  if (btnCreateRoom) btnCreateRoom.addEventListener('click', createRoom);
  if (btnJoinRoom) btnJoinRoom.addEventListener('click', joinRoom);
  if (btnRefreshRooms) btnRefreshRooms.addEventListener('click', refreshRooms);

  if (btnLobbyStart) {
    btnLobbyStart.addEventListener('click', () => {
      const stage = elLobbyStageSelect ? Number(elLobbyStageSelect.value) || 1 : 1;
      send('start_game', { stage });
    });
  }

  colorPickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      send('select_color', { colorIndex: Number(btn.dataset.color) });
    });
  });

  if (btnLobbyLeave) {
    btnLobbyLeave.addEventListener('click', () => {
      send('leave_room');
      isMultiplayer = false;
      currentRoom = null;
      remotePlayers.clear();
      screenLobby.classList.add('hidden');
      screenStart.classList.remove('hidden');
    });
  }

  // 페이지 로드 시 자동 연결 및 방 목록 조회
  connect();

  // 결정론적 난수 생성기 (Mulberry32 해시 기반 - 연속 프레임 시드에서도 완전 무작위 분포!)
  function createSeededRandom(seed) {
    let h = (seed ^ 0xdeadbeef) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    let a = (h ^ (h >>> 16)) >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 다른 플레이어 고양이 그리기
  function drawRemotePlayers(ctx, cameraX, drawCatFn) {
    if (!isMultiplayer) return;
    const now = Date.now();
    for (const [pid, p] of remotePlayers.entries()) {
      if (now - (p.updatedAt || 0) > 5000) continue;
      if (p.targetX !== undefined) {
        p.x += (p.targetX - p.x) * 0.35;
        p.y += (p.targetY - p.y) * 0.35;
      }
      const wx = p.x || 0;
      const wy = p.y || 0;
      const screenX = wx - cameraX;
      const color = PLAYER_COLORS[(p.colorIndex || 0) % PLAYER_COLORS.length];

      // 화면 밖(좌/우)에 있는 팀원 위치 표시기 (월드 좌표 기준)
      if (screenX < -40 || screenX > 960 + 40) {
        ctx.save();
        const isLeft = screenX < -40;
        const edgeX = cameraX + (isLeft ? 16 : 960 - 16);
        const clampedY = Math.max(40, Math.min(500, wy + 10));
        ctx.fillStyle = color;
        ctx.beginPath();
        if (isLeft) {
          ctx.moveTo(edgeX - 8, clampedY);
          ctx.lineTo(edgeX + 4, clampedY - 7);
          ctx.lineTo(edgeX + 4, clampedY + 7);
        } else {
          ctx.moveTo(edgeX + 8, clampedY);
          ctx.lineTo(edgeX - 4, clampedY - 7);
          ctx.lineTo(edgeX - 4, clampedY + 7);
        }
        ctx.closePath();
        ctx.fill();
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = isLeft ? 'left' : 'right';
        ctx.fillText(p.name, isLeft ? edgeX + 8 : edgeX - 8, clampedY + 4);
        ctx.restore();
        continue;
      }

      if (typeof drawCatFn === 'function') {
        ctx.save();
        const isBlinkOff = p.respawnInvincible && Math.floor(Date.now() / 80) % 2 === 0;
        ctx.globalAlpha = isBlinkOff ? 0.3 : 0.9;
        drawCatFn({
          x: wx,
          y: wy,
          facing: p.facing || 1,
          walkAnim: p.walkAnim || 0,
          invincibleTimer: p.invincibleTimer || 0,
          prevInvincibleTimer: p.prevInvincibleTimer || 0,
          job: p.job || null,
          slashTimer: p.slashTimer || 0,
          meleeSlashEffect: p.meleeSlashEffect || 0,
          projectiles: p.projectiles || [],
          color,
        });
        p.prevInvincibleTimer = p.invincibleTimer || 0;
        ctx.restore();
      }

      // 닉네임 태그
      ctx.save();
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      const textW = ctx.measureText(p.name).width + 10;
      ctx.fillRect(wx + 20 - textW / 2, wy - 24, textW, 16);
      ctx.fillStyle = color;
      ctx.fillText(p.name, wx + 20, wy - 12);
      ctx.restore();
    }
  }

  return {
    registerCallbacks(cb) {
      callbacks = { ...callbacks, ...cb };
    },
    isActive() {
      return isMultiplayer;
    },
    isHost() {
      return isMultiplayer && currentRoom && currentRoom.hostId === clientId;
    },
    getMyColor() {
      if (!isMultiplayer || !currentRoom) return null;
      const me = currentRoom.players.find((p) => p.id === clientId);
      return me ? PLAYER_COLORS[me.colorIndex % PLAYER_COLORS.length] : null;
    },
    getMyName() {
      if (!isMultiplayer || !currentRoom) return null;
      const me = currentRoom.players.find((p) => p.id === clientId);
      return me ? me.name : null;
    },
    getClearedInfo() {
      return {
        clearedCount: Math.max(1, clearedInfo.clearedCount),
        totalCount: currentRoom?.players?.length || clearedInfo.totalCount || 2,
      };
    },
    cycleSpectateTarget(dir = 1) {
      spectateIndex += dir;
    },
    getSpectateTarget() {
      if (!isMultiplayer) return null;
      const now = Date.now();
      const activeList = [];
      const allList = [];
      for (const p of remotePlayers.values()) {
        if (now - (p.updatedAt || 0) > 5000) continue;
        allList.push(p);
        if (!p.isCleared) activeList.push(p);
      }
      const pool = activeList.length > 0 ? activeList : allList;
      if (pool.length === 0) return null;
      const idx = ((spectateIndex % pool.length) + pool.length) % pool.length;
      return {
        player: pool[idx],
        activeCount: activeList.length,
        color: PLAYER_COLORS[(pool[idx].colorIndex || 0) % PLAYER_COLORS.length],
      };
    },
    getSeed() {
      return currentSeed;
    },
    createSeededRandom,
    sendPlayerState(state) {
      if (!isMultiplayer) return;
      const now = Date.now();
      if (now - lastSendTime < 25) return; // ~40fps
      lastSendTime = now;
      send('player_state', { state });
    },
    sendItemCollected(index) {
      if (!isMultiplayer) return;
      send('item_collected', { index });
    },
    sendEnemySync(data) {
      if (!isMultiplayer) return;
      send('enemy_sync', { data });
    },
    sendStageClear(stage) {
      if (!isMultiplayer) return;
      send('stage_clear', { stage });
    },
    sendNextStage(stage) {
      if (!isMultiplayer) return;
      send('next_stage', { stage });
    },
    drawRemotePlayers,
  };
})();
