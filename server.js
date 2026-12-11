const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { WebSocketServer } = require('ws');

const PORT = Number(process.env.PORT) || 1964;
const MAX_PLAYERS = 4;

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  let p = (req.url || '/').split('?')[0];
  if (p === '/health') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify({ status: 'ok', rooms: rooms.size }));
    return;
  }

  if (p === '/') p = '/index.html';
  const safeRel = path.normalize(p).replace(/^(\.\.[\/\\])+/, '').replace(/^[\/\\]+/, '');
  const filePath = path.join(__dirname, safeRel);
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server });

/** @type {Map<string, object>} */
const rooms = new Map();
let nextClientId = 1;

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function send(ws, type, payload = {}) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify({ type, ...payload }));
  }
}

function broadcastRoom(room, type, payload = {}, excludeId = null) {
  for (const [pid, player] of room.players.entries()) {
    if (pid !== excludeId) {
      send(player.ws, type, payload);
    }
  }
}

function serializeRoom(room) {
  const players = [];
  for (const p of room.players.values()) {
    players.push({
      id: p.id,
      name: p.name,
      colorIndex: p.colorIndex,
      isHost: p.id === room.hostId,
    });
  }
  return {
    code: room.code,
    hostId: room.hostId,
    difficulty: room.difficulty,
    easyMode: room.easyMode,
    state: room.state,
    stage: room.stage,
    players,
  };
}

function getAvailableColorIndex(room) {
  const used = new Set();
  for (const p of room.players.values()) {
    used.add(p.colorIndex);
  }
  for (let i = 0; i < MAX_PLAYERS; i++) {
    if (!used.has(i)) return i;
  }
  return 0;
}

function leaveCurrentRoom(client) {
  if (!client.roomCode) return;
  const room = rooms.get(client.roomCode);
  client.roomCode = null;
  if (!room) return;

  room.players.delete(client.id);
  if (room.clearedPlayers) room.clearedPlayers.delete(client.id);
  if (room.players.size === 0) {
    rooms.delete(room.code);
    return;
  }

  if (room.hostId === client.id) {
    const first = room.players.values().next().value;
    room.hostId = first.id;
  }

  broadcastRoom(room, 'player_left', { playerId: client.id });
  broadcastRoom(room, 'room_update', { room: serializeRoom(room) });

  // 남은 인원이 모두 이미 도착한 상태라면 즉시 스테이지 클리어 처리
  if (
    room.state === 'playing' &&
    room.clearedPlayers &&
    room.clearedPlayers.size >= room.players.size &&
    room.clearedStage !== room.stage
  ) {
    room.clearedStage = room.stage;
    broadcastRoom(room, 'stage_clear', {
      stage: room.stage,
      clearerName: '전원',
    });
  }
}

wss.on('connection', (ws) => {
  const client = {
    id: `p${nextClientId++}`,
    ws,
    roomCode: null,
  };

  send(ws, 'connected', { clientId: client.id });

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    const { type } = msg;

    if (type === 'ping') {
      send(ws, 'pong');
      return;
    }

    if (type === 'list_rooms') {
      const list = [];
      for (const room of rooms.values()) {
        if (room.state === 'lobby' && room.players.size < MAX_PLAYERS) {
          const host = room.players.get(room.hostId);
          list.push({
            code: room.code,
            hostName: host ? host.name : '방장',
            playerCount: room.players.size,
            maxPlayers: MAX_PLAYERS,
            difficulty: room.difficulty,
            easyMode: room.easyMode,
          });
        }
      }
      send(ws, 'room_list', { rooms: list });
      return;
    }

    if (type === 'create_room') {
      leaveCurrentRoom(client);
      const code = generateRoomCode();
      const name = String(msg.name || '고양이').trim().slice(0, 12) || '고양이';
      const room = {
        code,
        hostId: client.id,
        difficulty: Number(msg.difficulty) || 1,
        easyMode: Boolean(msg.easyMode),
        state: 'lobby',
        stage: 1,
        seed: Math.floor(Math.random() * 1000000),
        clearedStage: 0,
        clearedPlayers: new Set(),
        players: new Map(),
      };
      room.players.set(client.id, {
        id: client.id,
        name,
        colorIndex: 0,
        ws,
      });
      rooms.set(code, room);
      client.roomCode = code;

      send(ws, 'room_joined', { playerId: client.id, room: serializeRoom(room) });
      return;
    }

    if (type === 'join_room') {
      const code = String(msg.code || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        send(ws, 'error_msg', { message: `방 코드(${code})를 찾을 수 없습니다.` });
        return;
      }
      if (room.state !== 'lobby') {
        send(ws, 'error_msg', { message: '이미 게임이 진행 중인 방입니다.' });
        return;
      }
      if (room.players.size >= MAX_PLAYERS) {
        send(ws, 'error_msg', { message: '방이 가득 찼습니다. (최대 4명)' });
        return;
      }

      leaveCurrentRoom(client);
      const name = String(msg.name || '고양이').trim().slice(0, 12) || '고양이';
      room.players.set(client.id, {
        id: client.id,
        name,
        colorIndex: getAvailableColorIndex(room),
        ws,
      });
      client.roomCode = code;

      const serialized = serializeRoom(room);
      send(ws, 'room_joined', { playerId: client.id, room: serialized });
      broadcastRoom(room, 'room_update', { room: serialized }, client.id);
      return;
    }

    if (type === 'leave_room') {
      leaveCurrentRoom(client);
      return;
    }

    const room = client.roomCode ? rooms.get(client.roomCode) : null;
    if (!room) return;

    if (type === 'update_settings') {
      if (room.hostId !== client.id || room.state !== 'lobby') return;
      if (msg.difficulty !== undefined) room.difficulty = Number(msg.difficulty) || 1;
      if (msg.easyMode !== undefined) room.easyMode = Boolean(msg.easyMode);
      broadcastRoom(room, 'room_update', { room: serializeRoom(room) });
      return;
    }

    if (type === 'select_color') {
      if (room.state !== 'lobby') return;
      const idx = Number(msg.colorIndex);
      if (idx < 0 || idx >= MAX_PLAYERS) return;
      for (const [pid, p] of room.players.entries()) {
        if (pid !== client.id && p.colorIndex === idx) {
          return; // 이미 다른 플레이어가 사용 중인 색상
        }
      }
      const me = room.players.get(client.id);
      if (me) {
        me.colorIndex = idx;
        broadcastRoom(room, 'room_update', { room: serializeRoom(room) });
      }
      return;
    }

    if (type === 'start_game') {
      if (room.hostId !== client.id) return;
      room.state = 'playing';
      room.stage = Number(msg.stage) || 1;
      room.clearedStage = 0;
      room.clearedPlayers = new Set();
      room.seed = Math.floor(Math.random() * 1000000);
      broadcastRoom(room, 'game_started', {
        stage: room.stage,
        seed: room.seed,
        difficulty: room.difficulty,
        easyMode: room.easyMode,
        room: serializeRoom(room),
      });
      return;
    }

    if (type === 'player_state') {
      broadcastRoom(
        room,
        'player_state',
        {
          playerId: client.id,
          state: msg.state,
        },
        client.id
      );
      return;
    }

    if (type === 'player_attack') {
      broadcastRoom(
        room,
        'player_attack',
        {
          playerId: client.id,
          attack: msg.attack,
        },
        client.id
      );
      return;
    }

    if (type === 'item_collected') {
      broadcastRoom(room, 'item_collected', { index: msg.index }, client.id);
      return;
    }

    if (type === 'enemy_sync') {
      broadcastRoom(room, 'enemy_sync', { data: msg.data }, client.id);
      return;
    }

    if (type === 'stage_clear') {
      const stage = Number(msg.stage) || room.stage;
      if (room.clearedStage === stage) return;
      if (!room.clearedPlayers) room.clearedPlayers = new Set();
      room.clearedPlayers.add(client.id);

      const clearer = room.players.get(client.id);
      const clearerName = clearer ? clearer.name : '고양이';

      if (room.clearedPlayers.size < room.players.size) {
        broadcastRoom(room, 'stage_progress', {
          stage,
          clearedCount: room.clearedPlayers.size,
          totalCount: room.players.size,
          playerName: clearerName,
        });
        return;
      }

      room.clearedStage = stage;
      broadcastRoom(room, 'stage_clear', {
        stage,
        clearerName: '전원',
      });
      return;
    }

    if (type === 'next_stage') {
      if (room.hostId !== client.id) return;
      room.stage = Number(msg.stage) || room.stage + 1;
      room.clearedStage = 0;
      room.clearedPlayers = new Set();
      room.seed = Math.floor(Math.random() * 1000000);
      broadcastRoom(room, 'next_stage', {
        stage: room.stage,
        seed: room.seed,
      });
      return;
    }

    if (type === 'return_lobby') {
      if (room.hostId !== client.id) return;
      room.state = 'lobby';
      room.clearedStage = 0;
      broadcastRoom(room, 'returned_lobby', { room: serializeRoom(room) });
    }
  });

  ws.on('close', () => {
    leaveCurrentRoom(client);
  });
});

// Render 등 클라우드 프록시의 유휴 WebSocket 연결 종료 방지 (25초마다 ping)
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.readyState === 1) {
      try {
        ws.ping();
      } catch {}
    }
  }
}, 25000);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`PC: http://localhost:${PORT}`);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`Mobile / LAN: http://${net.address}:${PORT}`);
      }
    }
  }
});
