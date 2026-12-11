const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 화면 요소들
const hudStage = document.getElementById('hud-stage');
const hudDifficulty = document.getElementById('hud-difficulty');
const hudTime = document.getElementById('hud-time');
const progressFill = document.getElementById('progress-fill');

const screenStart = document.getElementById('screen-start');
const screenStageSelect = document.getElementById('screen-stage-select');
const screenJobSelect = document.getElementById('screen-job-select');
const jobSelectButtons = document.querySelectorAll('.job-select-btn');
const screenClear = document.getElementById('screen-clear');
const screenVictory = document.getElementById('screen-victory');
const screenTimeout = document.getElementById('screen-timeout');

const clearTitle = document.getElementById('clear-title');
const clearDesc = document.getElementById('clear-desc');

const diffButtons = document.querySelectorAll('.diff-btn[data-diff]');
const btnEasyMode = document.getElementById('btn-easy-mode');
const stageSelectButtons = document.querySelectorAll('.stage-select-btn');
const btnStart = document.getElementById('btn-start');
const btnCloseStageSelect = document.getElementById('btn-close-stage-select');
const btnNext = document.getElementById('btn-next');
const btnReplay = document.getElementById('btn-replay');
const btnHiddenBoss = document.getElementById('btn-hidden-boss');
const btnEnding = document.getElementById('btn-ending');
const screenEnding = document.getElementById('screen-ending');
const btnEndingReplay = document.getElementById('btn-ending-replay');
const btnTimeoutReplay = document.getElementById('btn-timeout-replay');
const btnHome = document.getElementById('btn-home');

// 게임 기본 설정
const VIEW_WIDTH = 960;
const VIEW_HEIGHT = 540;
const GROUND_Y = 460;
const GRAVITY = 0.45; // 중력을 낮춰서 점프 체공 시간을 늘렸어요
const JUMP_FORCE = -15.5; // 점프력을 더 높였어요

// 난이도 5단계 설정 (난이도에 따라 고양이 체력, 고양이 데미지, 마왕 데미지도 바뀌어요!)
const DIFFICULTY_SETTINGS = {
  1: { name: '1단계 (아주 쉬움)', rainSpeedMul: 0.65, rainRateMul: 0.55, lightningMul: 0.6, playerMaxHp: 70, dragonMaxHp: 5000, dragonBossHp: 1000000, playerDmgMul: 1.5, bossDmgMul: 0.7 },
  2: { name: '2단계 (쉬움)', rainSpeedMul: 0.8, rainRateMul: 0.75, lightningMul: 0.75, playerMaxHp: 60, dragonMaxHp: 4500, dragonBossHp: 1000000, playerDmgMul: 1.25, bossDmgMul: 0.85 },
  3: { name: '3단계 (보통)', rainSpeedMul: 0.95, rainRateMul: 0.9, lightningMul: 0.9, playerMaxHp: 50, dragonMaxHp: 4000, dragonBossHp: 1000000, playerDmgMul: 1.0, bossDmgMul: 1.0 },
  4: { name: '4단계 (어려움)', rainSpeedMul: 1.1, rainRateMul: 1.1, lightningMul: 1.05, playerMaxHp: 40, dragonMaxHp: 3500, dragonBossHp: 1000000, playerDmgMul: 0.85, bossDmgMul: 1.25 },
  5: { name: '5단계 (아주 어려움)', rainSpeedMul: 1.25, rainRateMul: 1.35, lightningMul: 1.25, playerMaxHp: 30, dragonMaxHp: 3000, dragonBossHp: 1000000, playerDmgMul: 0.7, bossDmgMul: 1.5 },
};

// 스테이지 3개 설정
const STAGE_CONFIGS = {
  1: {
    worldWidth: 2200,
    baseRainSpeed: 4.2,
    baseRainInterval: 20, // 빗방울 양 증가
    puddleCount: 0, // 1스테이지는 물웅덩이가 없어요!
    puddleMinWidth: 0,
    puddleMaxWidth: 0,
    hasLightning: false,
    skyTop: '#334155',
    skyBottom: '#64748b',
  },
  2: {
    worldWidth: 2600,
    baseRainSpeed: 5.2, // 1스테이지보다 조금 더 빨라요
    baseRainInterval: 14, // 빗방울 양 증가
    puddleCount: 5,
    puddleMinWidth: 75,
    puddleMaxWidth: 95,
    hasLightning: false,
    skyTop: '#1e293b',
    skyBottom: '#475569',
  },
  3: {
    worldWidth: 3000,
    baseRainSpeed: 5.8,
    baseRainInterval: 10, // 빗방울 양 증가
    puddleCount: 5,
    puddleMinWidth: 90, // 3스테이지 물웅덩이를 살짝 작게 줄였어요
    puddleMaxWidth: 105,
    hasLightning: true, // 3스테이지에는 번개가 쳐요!
    skyTop: '#020617', // 3스테이지는 좀 더 어둡게!
    skyBottom: '#1e293b',
    isHell: false,
  },
  4: {
    worldWidth: 3200,
    baseRainSpeed: 6.0,
    baseRainInterval: 10,
    puddleCount: 5,
    puddleMinWidth: 90,
    puddleMaxWidth: 105,
    hasLightning: true,
    skyTop: '#2a0808', // 지옥 배경 (어두운 붉은색)
    skyBottom: '#7f1d1d',
    isHell: true, // 4스테이지는 지옥 버전!
    isSpace: false,
  },
  5: {
    worldWidth: 3400,
    baseRainSpeed: 6.5, // 기본 지옥(4스테이지)보다 조금 더 어려워요
    baseRainInterval: 8,
    puddleCount: 6,
    puddleMinWidth: 90,
    puddleMaxWidth: 110,
    hasLightning: true,
    hasLightningBarrage: true, // 10초마다 10개 연속 번개!
    skyTop: '#2a0808', // 지옥 배경
    skyBottom: '#7f1d1d',
    isHell: true,
    isSpace: false,
  },
  6: {
    worldWidth: 3600,
    baseRainSpeed: 7.0, // 5스테이지보다 조금 더 어려워요
    baseRainInterval: 7,
    puddleCount: 6,
    puddleMinWidth: 95,
    puddleMaxWidth: 115,
    hasLightning: true,
    hasLightningBarrage: true,
    hasBigMeteors: true, // 중간중간 큰 운석이 떨어져요!
    skyTop: '#2a0808',
    skyBottom: '#7f1d1d',
    isHell: true,
    isSpace: false,
  },
  7: {
    worldWidth: 3600,
    baseRainSpeed: 6.5,
    baseRainInterval: 11,
    puddleCount: 6,
    puddleMinWidth: 85,
    puddleMaxWidth: 105,
    hasLightning: true,
    hasLightningBarrage: true, // 7스테이지(우주): 연속 거대 운석 시스템!
    hasBigMeteors: true,
    skyTop: '#020617', // 우주 배경
    skyBottom: '#1e1b4b',
    isHell: false,
    isSpace: true, // 7스테이지는 우주 버전!
  },
  8: {
    worldWidth: 3800,
    baseRainSpeed: 7.2, // 7스테이지보다 조금 더 어려워요
    baseRainInterval: 9,
    puddleCount: 7,
    puddleMinWidth: 90,
    puddleMaxWidth: 110,
    hasLightning: true,
    hasLightningBarrage: true,
    hasBigMeteors: true,
    hasBlackHole: true, // 2분마다 스폰 지점 위에 블랙홀 등장!
    blackHoleInterval: 7200,
    skyTop: '#020617',
    skyBottom: '#1e1b4b',
    isHell: false,
    isSpace: true,
  },
  9: {
    worldWidth: 4000,
    baseRainSpeed: 8.5, // 소행성과 운석이 훨씬 빨라요!
    baseRainInterval: 7,
    puddleCount: 7,
    puddleMinWidth: 95,
    puddleMaxWidth: 115,
    hasLightning: true,
    hasLightningBarrage: true,
    hasBigMeteors: true,
    hasBlackHole: true,
    blackHoleInterval: 3600, // 9스테이지는 1분마다 블랙홀 등장!
    skyTop: '#020617',
    skyBottom: '#1e1b4b',
    isHell: false,
    isSpace: true,
  },
  10: {
    worldWidth: 1600, // 그전보다 짧아요!
    baseRainSpeed: 0,
    baseRainInterval: 99999,
    puddleCount: 0,
    puddleMinWidth: 0,
    puddleMaxWidth: 0,
    hasLightning: false,
    hasLightningBarrage: false,
    hasBigMeteors: false,
    hasBlackHole: false,
    noHazards: true, // 장애물이 없어요!
    isDemonCastle: true, // 끝에 거대한 마왕성!
    skyTop: '#020617', // 우주 배경
    skyBottom: '#1e1b4b',
    isHell: false,
    isSpace: true, // 우주복 입은 고양이 + 우주 배경!
  },
  11: {
    name: '프리즘 시티 🌈',
    worldWidth: 1800,
    baseRainSpeed: 0,
    baseRainInterval: 99999,
    puddleCount: 0,
    puddleMinWidth: 0,
    puddleMaxWidth: 0,
    hasLightning: false,
    hasLightningBarrage: false,
    hasBigMeteors: false,
    hasBlackHole: false,
    noHazards: true,
    isPrismCity: true, // 프리즘 시티!
    skyTop: '#1e1b4b',
    skyBottom: '#be185d',
    isHell: false,
    isSpace: false,
  },
};

// 게임 상태
let gameState = 'menu'; // 'menu' | 'playing' | 'clear' | 'victory' | 'timeout'
let selectedDifficulty = 1;
let currentStage = 1;
let cameraX = 0;
let frameCount = 0;
let alertMessage = '';
let alertTimer = 0;
let timeLeftSeconds = 300; // 5분 (300초)
let invincibleTimer = 0; // 우산/갑옷 무적 시간 (5초 = 300프레임)
let playerJob = 'mage'; // 'mage' | 'assassin' | 'warrior' | 'archer'
let assassinBonusDmg = 0; // 암살자 전체공격(H) 사용 시 3초 동안 일반공격 데미지 +10 증가!
let assassinBuffTimer = 0;
let warriorUltBuffTimer = 0; // 전사 전체공격(H) 사용 시 3초 동안 궁극기 데미지 40!
let archerMultiTimer = 0; // 궁수 전체공격(H) 사용 시 3초 동안 5발 발사!
let archerUltDelay = 0; // 궁수 궁극기 0.5초(30프레임) 후 발동 타이머
let meleeSlashEffect = 0; // 근접 베기 이펙트 타이머
let godMode = false; // F2 테스트용 무적 모드
let oneShotMode = false; // F4 테스트용 데미지 10000000 모드
let easyMode = false; // 이지 모드 (10방 맞으면 처음부터, 나무/바위 증가, 무적아이템 2개)
let stageLives = 10;
let hitCooldown = 0; // 이지 모드 피격 후 잠깐 무적 (아이템 효과 없음)
let isDowned = false; // 멀티플레이 보스전에서 쓰러진(부활 대기) 상태
let reviveTargetId = null; // 현재 내가 E키로 부활시키고 있는 대상 ID
let reviveStartMs = 0; // E키 부활 시작 시각 (3000ms 유지 시 부활)
let lastReviveSentAt = 0;

// 키보드 입력 상태
const keys = {
  left: false,
  right: false,
  jump: false,
  revive: false,
};

function isInAnyBossRoom() {
  return inBossRoom || inHiddenBossRoom || inWitchRoom || inDragonRoom;
}

function getCurrentBossPlayerMaxHp() {
  return inDragonRoom
    ? DIFFICULTY_SETTINGS[selectedDifficulty].dragonMaxHp
    : inWitchRoom
      ? 1000
      : inHiddenBossRoom
        ? 100
        : DIFFICULTY_SETTINGS[selectedDifficulty].playerMaxHp;
}

function cancelMyReviveHold() {
  if (reviveTargetId && window.MP && MP.isActive()) {
    MP.sendReviveProgress(reviveTargetId, 0);
  }
  reviveTargetId = null;
  reviveStartMs = 0;
}

// 고양이(주인공) 정보
const cat = {
  x: 80,
  y: GROUND_Y - 44,
  width: 46,
  height: 44,
  vx: 0,
  vy: 0,
  speed: 2.6, // 고양이 속도를 줄였어요
  onGround: true,
  facing: 1, // 1: 오른쪽, -1: 왼쪽
  walkAnim: 0,
};

// 장애물 및 나무 목록
let puddles = [];
let trees = [];
let clouds = [];
let raindrops = [];
let groundFires = []; // 큰 운석이 떨어진 자리의 불길 (3초 지속)
let corridorMonsters = []; // 11스테이지 마왕성 복도 몬스터 10마리
let lightnings = [];
let lightningTimer = 0;
let barrageTimer = 1200; // 20초(1200프레임)마다 연속 번개
let barrageRemaining = 0;
let barrageIntervalTimer = 0;
let blackHoleTimer = 7200; // 2분(7200프레임)마다 블랙홀 등장
let blackHoleActiveTimer = 0;
let enteringCastleTimer = 0; // 마왕성 안으로 들어갈 때 화면이 검은색으로 바뀌는 타이머
let inCastleCorridor = false; // 10스테이지 마왕성 복도 안에 있는지 여부
let inBossRoom = false; // 10스테이지 마왕의 방 안에 있는지 여부
let enteringPrismTimer = 0; // 프리즘 성 안으로 들어갈 때 타이머
let inPrismCorridor = false; // 프리즘 성 내부 (몬스터 20마리)
let inHiddenBossRoom = false; // 히든 보스(크리스탈 기사) 방!
let inWitchCorridor = false; // 보석이 많은 복도 (몬스터 30마리)
let inWitchRoom = false; // 최종 히든 보스(마녀) 방!
let inDragonCorridor = false; // 드래곤 복도 (몬스터 50마리)
let inDragonRoom = false; // 최종 보스(드래곤) 방!
let afterWitch = false; // 마녀를 잡고 포탈을 탔는지 여부
let afterKnight = false; // 크리스탈 기사를 잡고 포탈을 탔는지 여부
let prismDoorOpenProgress = 0; // 몬스터 20마리 다 잡으면 문 열리는 애니메이션 (0 -> 1)
let prismDoorOpened = false;
let witchDoorOpenProgress = 0;
let witchDoorOpened = false;
let dragonDoorOpenProgress = 0;
let dragonDoorOpened = false;
let dragon = {
  x: 1050,
  y: GROUND_Y - 170,
  width: 140,
  height: 170,
  vx: 2.5,
  hp: 1000000,
  maxHp: 1000000,
  alive: true,
  breathTimer: 70,
  meleeCooldown: 60,
  ultState: 'none',
  ultTimer: 0,
  ultFlashTimer: 0,
  eventTimer: 900,
  meleeAnim: 0,
  faceDir: 1,
  demonsSummoned: false,
  demonHealDelay: 600,
};
let dragonDemons = [];
const dragonShield = { x: 260, y: GROUND_Y - 120, width: 44, height: 120 };
let witch = {
  x: 700,
  y: GROUND_Y - 120,
  width: 80,
  height: 120,
  vx: 2.4,
  hp: 10000,
  maxHp: 10000,
  alive: true,
  attackTimer: 55,
  eventTimer: 360,
  ultWarnTimer: 0, // 5초(300프레임) 전 벽 생성 + 경고!
  ultFlashTimer: 0,
};
const witchWall = { x: 240, y: GROUND_Y - 110, width: 34, height: 110 };
let hiddenBoss = {
  x: 680,
  y: GROUND_Y - 120,
  width: 80,
  height: 120,
  vx: 2.2,
  hp: 1500,
  maxHp: 1500,
  alive: true,
  guarding: false,
  guardTimer: 0,
  ultState: 'none', // 'none' | 'slam_down' | 'slam_up'
  ultTimer: 0,
  meleeCooldown: 60,
};
let flyTimer = 0; // 스페이스바 2번 누르면 10초간 비행!
let flyUsed = false; // 한 번 10초 날고 나면 다시 못 날게 해요!
let slashTimer = 0; // 좌클릭 공격 모션 타이머
let boss = { x: 700, y: GROUND_Y - 110, width: 80, height: 110, vx: 2.0, hp: 500, maxHp: 500, talked: false, alive: true };
let bossPortal = null;
let bossProjectiles = []; // 마왕의 마법 공격
let playerProjectiles = []; // 마법 고양이의 원거리 공격 (J: 일반, K: 궁극기)
let ultCharge = 0; // 궁극기 게이지 (0 ~ 10)
let superCharge = 0; // 전체 공격(H) 게이지 (0 ~ 5)
let playerSuperFlashTimer = 0; // 전체 공격(H) 화면 번쩍임 타이머
let playerHp = 50; // 마왕의 방에서 고양이 체력 (50)
let bossAttackTimer = 60;
let bossEventTimer = 300;
let bossHealTimer = 420; // 가끔씩 회복 아이템 등장 타이머
let healItem = null; // 회복 아이템
let bossUltWarnTimer = 0; // 마왕 전체 공격 경고 타이머 (2초)
let bossUltFlashTimer = 0; // 마왕 전체 공격 번쩍임
const bossWall = { x: 240, y: GROUND_Y - 110, width: 34, height: 110 }; // 전체 공격을 막아주는 벽!
let umbrellaItems = []; // 무적 아이템 목록 (일반 1개, 이지 모드 2개)
let flyingUmbrella = null;

// --- 소리 만들기 (Web Audio API) ---
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playJumpSound() {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(280, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(560, audioCtx.currentTime + 0.14);
  gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.15);
}

function playSplashSound() {
  if (!audioCtx || isDowned || gameState === 'waiting_clear' || respawnInvincibleTimer > 0) return;
  const bufferSize = audioCtx.sampleRate * 0.18;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(900, audioCtx.currentTime);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.18);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  noise.start();
}

function playClearSound() {
  if (!audioCtx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // 도 미 솔 도!
  notes.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    const start = audioCtx.currentTime + idx * 0.11;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.2, start);
    gain.gain.exponentialRampToValueAtTime(0.01, start + 0.25);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + 0.25);
  });
}

function playStarSound() {
  if (!audioCtx) return;
  const notes = [587.33, 739.99, 880, 1174.66];
  notes.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    const start = audioCtx.currentTime + idx * 0.06;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.18, start);
    gain.gain.exponentialRampToValueAtTime(0.01, start + 0.18);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + 0.18);
  });
}

function playBlackHoleSound() {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(220, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(55, audioCtx.currentTime + 0.8);
  gain.gain.setValueAtTime(0.22, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.85);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.85);
}

// --- 배경음악 (BGM) ---
let bgmTimerId = null;
let bgmStep = 0;
const BGM_BY_STAGE = {
  1: {
    notes: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 659.25], // 경쾌하고 평화로운 느낌
    type: 'sine',
    interval: 320,
  },
  2: {
    notes: [392.0, 440.0, 493.88, 523.25, 493.88, 440.0, 392.0, 329.63], // 기존 배경음악
    type: 'sine',
    interval: 340,
  },
  3: {
    notes: [220.0, 233.08, 220.0, 261.63, 220.0, 207.65, 220.0, 293.66], // 긴장감 있는 느낌
    type: 'triangle',
    interval: 230,
  },
  4: {
    notes: [146.83, 155.56, 146.83, 196.0, 146.83, 138.59, 130.81, 164.81], // 지옥 버전 배경음악
    type: 'sawtooth',
    interval: 210,
  },
  5: {
    notes: [164.81, 196.0, 220.0, 207.65, 196.0, 164.81, 146.83, 164.81], // 5스테이지(지옥 심화) 전용 보스 느낌 배경음악!
    type: 'square',
    interval: 175,
  },
  6: {
    notes: [196.0, 220.0, 246.94, 261.63, 246.94, 220.0, 185.0, 196.0], // 6스테이지(지옥) 전용 배경음악!
    type: 'sawtooth',
    interval: 165,
  },
  7: {
    notes: [261.63, 329.63, 392.0, 523.25, 493.88, 392.0, 329.63, 293.66], // 7스테이지(우주) 웅장한 배경음악!
    type: 'triangle',
    interval: 360,
  },
  8: {
    notes: [196.0, 246.94, 293.66, 392.0, 369.99, 293.66, 246.94, 220.0], // 8스테이지(우주 심화) 더 웅장한 배경음악!
    type: 'triangle',
    interval: 320,
  },
  9: {
    notes: [98.0, 110.0, 123.47, 146.83, 130.81, 110.0, 98.0, 82.41], // 9스테이지(우주 최종) 웅장한 낮은 음 배경음악!
    type: 'triangle',
    interval: 380,
  },
  10: {
    notes: [110.0, 116.54, 110.0, 103.83, 98.0, 103.83, 110.0, 82.41], // 10스테이지(마왕성) 악마가 나올 것 같은 음악!
    type: 'sawtooth',
    interval: 280,
  },
  11: {
    notes: [523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33], // 프리즘 시티 신비롭고 화려한 음악!
    type: 'triangle',
    interval: 230,
  },
};

function startBgm() {
  stopBgm();
  const bgm = inDragonRoom
    ? {
        notes: [130.81, 155.56, 174.61, 196.0, 174.61, 155.56, 130.81, 116.54], // 드래곤 방 최종 보스 음악!
        type: 'sawtooth',
        interval: 145,
      }
    : inBossRoom
    ? {
        notes: [146.83, 155.56, 164.81, 155.56, 146.83, 130.81, 146.83, 196.0], // 마왕의 방 긴장되는 보스전 음악!
        type: 'sawtooth',
        interval: 160,
      }
    : BGM_BY_STAGE[currentStage] || BGM_BY_STAGE[1];
  bgmTimerId = setInterval(() => {
    if (gameState !== 'playing' || !audioCtx) return;
    const freq = bgm.notes[bgmStep % bgm.notes.length];
    bgmStep++;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = bgm.type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.008, audioCtx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.24);
  }, bgm.interval);
}

function stopBgm() {
  if (bgmTimerId) {
    clearInterval(bgmTimerId);
    bgmTimerId = null;
  }
}

function playLightningSound() {
  if (!audioCtx) return;
  const bufferSize = audioCtx.sampleRate * 0.45;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.5);
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(420, audioCtx.currentTime);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  noise.start();
}

function playBurnSound() {
  if (!audioCtx) return;
  const bufferSize = audioCtx.sampleRate * 0.55;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    // 타닥타닥 타는 느낌의 소리
    const crackle = Math.random() > 0.92 ? 1.5 : 0.4;
    data[i] = (Math.random() * 2 - 1) * crackle * (1 - i / bufferSize);
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(700, audioCtx.currentTime);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.22, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.55);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  noise.start();
}

// 난이도 버튼 클릭 이벤트
diffButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    diffButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedDifficulty = Number(btn.dataset.diff);
  });
});

btnEasyMode.addEventListener('click', () => {
  easyMode = !easyMode;
  btnEasyMode.classList.toggle('active', easyMode);
  btnEasyMode.textContent = easyMode ? '🌱 이지 모드: 켜짐 (목숨 10 / 아이템 2개)' : '🌱 이지 모드: 꺼짐';
});

// 버튼 이벤트
jobSelectButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    initAudio();
    playerJob = btn.dataset.job;
    screenJobSelect.classList.add('hidden');
    gameState = 'playing';
    startBgm();
  });
});

btnStart.addEventListener('click', () => {
  initAudio();
  currentStage = 1;
  timeLeftSeconds = 300;
  startStage(currentStage);
  startBgm();
});

stageSelectButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const stageNum = Number(btn.dataset.stage);
    screenStageSelect.classList.add('hidden');
    if (window.MP && MP.isActive()) {
      if (MP.isHost()) {
        MP.sendNextStage(stageNum);
      }
      return;
    }
    initAudio();
    currentStage = stageNum;
    timeLeftSeconds = 300;
    startStage(currentStage);
    startBgm();
  });
});

btnCloseStageSelect.addEventListener('click', () => {
  screenStageSelect.classList.add('hidden');
});

btnNext.addEventListener('click', () => {
  if (window.MP && MP.isActive()) {
    if (MP.isHost()) {
      MP.sendNextStage(currentStage + 1);
    }
    return;
  }
  initAudio();
  currentStage += 1;
  startStage(currentStage);
  startBgm();
});

btnReplay.addEventListener('click', () => {
  initAudio();
  currentStage = 1;
  timeLeftSeconds = 300;
  startStage(currentStage);
  startBgm();
});

btnHiddenBoss.addEventListener('click', () => {
  initAudio();
  if (afterKnight) {
    afterKnight = false;
    gameState = 'playing';
    screenVictory.classList.add('hidden');
    inHiddenBossRoom = false;
    inWitchCorridor = true;
    bossPortal = null;
    flyTimer = 0;
    flyUsed = true;
    cat.x = 80;
    cat.y = GROUND_Y - cat.height;
    cameraX = 0;
    witchDoorOpenProgress = 0;
    witchDoorOpened = false;
    generateCorridorMonsters({ isWitchCorridor: true });
    startBgm();
    return;
  }
  if (afterWitch) {
    afterWitch = false;
    gameState = 'playing';
    screenVictory.classList.add('hidden');
    inWitchRoom = false;
    inDragonCorridor = true;
    bossPortal = null;
    cat.x = 80;
    cat.y = GROUND_Y - cat.height;
    cameraX = 0;
    dragonDoorOpenProgress = 0;
    dragonDoorOpened = false;
    generateCorridorMonsters({ isDragonCorridor: true });
    startBgm();
    return;
  }
  currentStage = 11; // 프리즘 시티!
  timeLeftSeconds = 300;
  startStage(currentStage);
  startBgm();
});

btnTimeoutReplay.addEventListener('click', () => {
  initAudio();
  currentStage = 1;
  timeLeftSeconds = 300;
  startStage(currentStage);
  startBgm();
});

btnEnding.addEventListener('click', () => {
  screenVictory.classList.add('hidden');
  screenEnding.classList.remove('hidden');
  playClearSound();
});

btnEndingReplay.addEventListener('click', () => {
  initAudio();
  screenEnding.classList.add('hidden');
  currentStage = 1;
  timeLeftSeconds = 300;
  startStage(currentStage);
  startBgm();
});

btnHome.addEventListener('click', () => {
  gameState = 'menu';
  stopBgm();
  screenStart.classList.remove('hidden');
  screenClear.classList.add('hidden');
  screenVictory.classList.add('hidden');
  screenEnding.classList.add('hidden');
  screenTimeout.classList.add('hidden');
  btnHiddenBoss.classList.remove('hidden');
  btnHiddenBoss.textContent = '히든보스 잡기 🌈';
  btnEnding.classList.add('hidden');
});

// 마우스 좌클릭 공격 (마왕의 방에서!)
canvas.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  initAudio();
  if (gameState === 'playing' && !isDowned && inBossRoom && slashTimer === 0) {
    slashTimer = 12;
    playJumpSound();
    if (boss.alive && Math.abs(cat.x + cat.width / 2 - (boss.x + boss.width / 2)) < 150) {
      boss.hp--;
      if (boss.hp <= 0) {
        boss.hp = 0;
        boss.alive = false;
        playClearSound();
        bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
        alertMessage = '🌀 마왕을 물리쳤어요! 포탈로 들어가세요!';
        alertTimer = 120;
      }
    }
  }
});
// 키보드 이벤트 (A / 왼쪽 화살표: 왼쪽, D / 오른쪽 화살표: 오른쪽, 스페이스바: 점프, F1: 스테이지 선택)
window.addEventListener('keydown', (e) => {
  initAudio();
  if (gameState === 'waiting_clear' && window.MP && MP.isActive()) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') MP.cycleSpectateTarget(-1);
    if (e.code === 'ArrowRight' || e.code === 'KeyD') MP.cycleSpectateTarget(1);
  }
  if (e.code === 'F1') {
    e.preventDefault(); // 브라우저 도움말 창이 뜨지 않게 막아요
    if (gameState === 'menu') {
      screenStageSelect.classList.toggle('hidden');
    }
    return;
  }
  if (e.code === 'F2') {
    e.preventDefault();
    godMode = !godMode;
    alertMessage = godMode ? '🛡️ 무적 모드 켜짐! (F2로 끄기)' : '무적 모드 꺼짐!';
    alertTimer = 90;
    return;
  }
  if (e.code === 'F3') {
    e.preventDefault();
    if (gameState === 'playing' && STAGE_CONFIGS[currentStage].hasBlackHole) {
      blackHoleActiveTimer = 300;
      blackHoleTimer = 7200;
      playBlackHoleSound();
      alertMessage = '🕳️ 블랙홀 등장! 스폰 지점으로 빨려 들어가요!';
      alertTimer = 100;
    }
    return;
  }
  if (e.code === 'F4') {
    e.preventDefault();
    oneShotMode = !oneShotMode;
    alertMessage = oneShotMode ? '💥 F4 데미지 10000000 켜짐!' : '데미지 원래대로!';
    alertTimer = 90;
    return;
  }
  if (e.code === 'F6') {
    e.preventDefault();
    if (gameState === 'playing' && inDragonRoom && dragon.alive) {
      dragon.hp = 10000;
      alertMessage = '🐉 F6: 드래곤 체력이 10000이 되었어요!';
      alertTimer = 90;
    }
    return;
  }
  if (e.code === 'KeyJ') {
    if (e.repeat || isDowned) return; // 키를 꾹 누르고 있어도 연속 공격되지 않게!
    if (gameState === 'playing' && (inCastleCorridor || inBossRoom || inPrismCorridor || inHiddenBossRoom || inWitchCorridor || inWitchRoom || inDragonCorridor || inDragonRoom) && slashTimer === 0) {
      slashTimer = playerJob === 'warrior' ? 30 : 6; // 전사는 0.5초(30프레임), 그 외엔 0.1초(6프레임)!
      playJumpSound();
      if (playerJob === 'assassin' || playerJob === 'warrior') {
        const jobBonus = playerJob === 'warrior' ? 5 : assassinBonusDmg;
        meleeSlashEffect = 10;
        const meleeBox = {
          x: cat.x + (cat.facing === 1 ? cat.width - 10 : -70),
          y: cat.y - 10,
          width: 80,
          height: cat.height + 20,
        };
        if (inCastleCorridor || inPrismCorridor || inWitchCorridor || inDragonCorridor) {
          for (const m of corridorMonsters) {
            if (m.alive && isColliding(meleeBox, m, -6)) {
              m.alive = false;
              if (ultCharge < 10) ultCharge++;
            }
          }
        }
        if (inBossRoom && boss.alive && isColliding(meleeBox, boss, -10)) {
          const base = 1 + jobBonus;
          const dmg = oneShotMode ? 10000000 : Math.max(1, Math.round(base * DIFFICULTY_SETTINGS[selectedDifficulty].playerDmgMul));
          boss.hp = Math.max(0, boss.hp - dmg);
          if (ultCharge < 10) ultCharge++;
          if (boss.hp <= 0) {
            boss.alive = false;
            playClearSound();
            bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
          }
        }
        if (inHiddenBossRoom && hiddenBoss.alive && isColliding(meleeBox, hiddenBoss, -10)) {
          const rawDmg = 10 + jobBonus;
          const dmg = oneShotMode ? 10000000 : hiddenBoss.guarding ? Math.max(1, Math.floor(rawDmg / 3)) : rawDmg;
          hiddenBoss.hp = Math.max(0, hiddenBoss.hp - dmg);
          if (ultCharge < 10) ultCharge++;
          if (hiddenBoss.hp <= 0) {
            hiddenBoss.alive = false;
            playClearSound();
            bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
          }
        }
        if (inWitchRoom && witch.alive && isColliding(meleeBox, witch, -10)) {
          const dmg = oneShotMode ? 10000000 : 50 + jobBonus;
          witch.hp = Math.max(0, witch.hp - dmg);
          if (ultCharge < 10) ultCharge++;
          if (witch.hp <= 0) {
            witch.alive = false;
            playClearSound();
            bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
          }
        }
        if (inDragonRoom && dragon.alive) {
          const demonsAlive = dragonDemons.some((d) => d.alive);
          for (const d of dragonDemons) {
            if (d.alive && isColliding(meleeBox, d, -10)) {
              const dDmg = oneShotMode ? 10000000 : Math.max(1, Math.round((100 + jobBonus) * DIFFICULTY_SETTINGS[selectedDifficulty].playerDmgMul));
              d.hp = Math.max(0, d.hp - dDmg);
              if (d.hp <= 0) d.alive = false;
              if (ultCharge < 10) ultCharge++;
            }
          }
          if (!demonsAlive && isColliding(meleeBox, dragon, -10)) {
            const dmg = oneShotMode ? 10000000 : Math.max(1, Math.round((100 + jobBonus) * DIFFICULTY_SETTINGS[selectedDifficulty].playerDmgMul));
            dragon.hp = Math.max(0, dragon.hp - dmg);
            if (ultCharge < 10) ultCharge++;
            if (dragon.hp <= 0) {
              dragon.alive = false;
              playClearSound();
              bossPortal = { x: 1220, y: GROUND_Y - 110, width: 60, height: 110 };
            }
          }
        }
      } else if (playerJob === 'archer') {
        // 궁수: 원거리 화살! (H 버프 중이면 한 번에 5발!)
        const shots = archerMultiTimer > 0 ? [-2, -1, 0, 1, 2] : [0];
        for (const spread of shots) {
          playerProjectiles.push({
            x: cat.x + cat.width / 2 + cat.facing * 20,
            y: cat.y + 14 + spread * 6,
            vx: cat.facing * 9.5,
            vy: spread * 0.8,
            width: 18,
            height: 8,
            isUlt: false,
            isArrow: true,
          });
        }
      } else {
        playerProjectiles.push({
          x: cat.x + cat.width / 2 + cat.facing * 20,
          y: cat.y + 14,
          vx: cat.facing * 8.5,
          width: 16,
          height: 16,
          isUlt: false,
        });
      }
    }
    return;
  }
  if (e.code === 'KeyK') {
    if (isDowned) return;
    if (gameState === 'playing' && (inCastleCorridor || inBossRoom || inPrismCorridor || inHiddenBossRoom || inWitchCorridor || inWitchRoom || inDragonCorridor || inDragonRoom) && ultCharge >= 10) {
      ultCharge = 0;
      slashTimer = 18;
      const maxHp = inDragonRoom ? DIFFICULTY_SETTINGS[selectedDifficulty].dragonMaxHp : inWitchRoom ? 1000 : inHiddenBossRoom ? 100 : DIFFICULTY_SETTINGS[selectedDifficulty].playerMaxHp;
      const healAmtK = inDragonRoom ? 5000 : inWitchRoom ? 800 : currentStage === 11 ? 80 : 10;
      playerHp = Math.min(maxHp, playerHp + healAmtK);
      playStarSound();
      if (playerJob === 'warrior') {
        // 전사 궁극기: 근접 강한 검 공격! (기본 25, H 버프 시 40!)
        meleeSlashEffect = 18;
        if (superCharge < 5) superCharge++;
        const ultBase = warriorUltBuffTimer > 0 ? 40 : 25;
        const meleeBox = {
          x: cat.x + (cat.facing === 1 ? cat.width - 10 : -90),
          y: cat.y - 20,
          width: 100,
          height: cat.height + 40,
        };
        if (inCastleCorridor || inPrismCorridor || inWitchCorridor || inDragonCorridor) {
          for (const m of corridorMonsters) {
            if (m.alive && isColliding(meleeBox, m, -10)) m.alive = false;
          }
        } else if (inBossRoom && boss.alive && isColliding(meleeBox, boss, -15)) {
          const dmg = oneShotMode ? 10000000 : Math.max(1, Math.round(ultBase * DIFFICULTY_SETTINGS[selectedDifficulty].playerDmgMul));
          boss.hp = Math.max(0, boss.hp - dmg);
          if (boss.hp <= 0) { boss.alive = false; bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 }; }
        } else if (inHiddenBossRoom && hiddenBoss.alive && isColliding(meleeBox, hiddenBoss, -15)) {
          const dmg = oneShotMode ? 10000000 : hiddenBoss.guarding ? Math.floor(ultBase / 2) : ultBase + 10;
          hiddenBoss.hp = Math.max(0, hiddenBoss.hp - dmg);
          if (hiddenBoss.hp <= 0) { hiddenBoss.alive = false; bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 }; }
        } else if (inWitchRoom && witch.alive && isColliding(meleeBox, witch, -15)) {
          const dmg = oneShotMode ? 10000000 : ultBase + 280;
          witch.hp = Math.max(0, witch.hp - dmg);
          if (witch.hp <= 0) { witch.alive = false; bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 }; }
        } else if (inDragonRoom && dragon.alive) {
          const demonsAlive = dragonDemons.some((d) => d.alive);
          const dmg = oneShotMode ? 10000000 : Math.max(1, Math.round((ultBase + 980) * DIFFICULTY_SETTINGS[selectedDifficulty].playerDmgMul));
          for (const d of dragonDemons) {
            if (d.alive && isColliding(meleeBox, d, -15)) {
              d.hp = Math.max(0, d.hp - dmg);
              if (d.hp <= 0) d.alive = false;
            }
          }
          if (!demonsAlive && isColliding(meleeBox, dragon, -15)) {
            dragon.hp = Math.max(0, dragon.hp - dmg);
            if (dragon.hp <= 0) { dragon.alive = false; bossPortal = { x: 1220, y: GROUND_Y - 110, width: 60, height: 110 }; }
          }
        }
      } else if (playerJob === 'assassin') {
        // 암살자 궁극기: 맞은 적에게 텔레포트 + 데미지!
        meleeSlashEffect = 16;
        if (superCharge < 5) superCharge++;
        let target = null;
        if (inCastleCorridor || inPrismCorridor || inWitchCorridor || inDragonCorridor) {
          target = corridorMonsters.find((m) => m.alive);
          if (target) {
            cat.x = target.x - cat.width;
            target.alive = false;
          }
        } else if (inBossRoom && boss.alive) {
          cat.x = boss.x - cat.width;
          const dmg = oneShotMode ? 10000000 : Math.max(1, Math.round(20 * DIFFICULTY_SETTINGS[selectedDifficulty].playerDmgMul));
          boss.hp = Math.max(0, boss.hp - dmg);
          if (boss.hp <= 0) { boss.alive = false; bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 }; }
        } else if (inHiddenBossRoom && hiddenBoss.alive) {
          cat.x = hiddenBoss.x - cat.width;
          const dmg = oneShotMode ? 10000000 : hiddenBoss.guarding ? 10 : 30;
          hiddenBoss.hp = Math.max(0, hiddenBoss.hp - dmg);
          if (hiddenBoss.hp <= 0) { hiddenBoss.alive = false; bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 }; }
        } else if (inWitchRoom && witch.alive) {
          cat.x = witch.x - cat.width;
          const dmg = oneShotMode ? 10000000 : 300;
          witch.hp = Math.max(0, witch.hp - dmg);
          if (witch.hp <= 0) { witch.alive = false; bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 }; }
        } else if (inDragonRoom && dragon.alive) {
          const aliveDemon = dragonDemons.find((d) => d.alive);
          if (aliveDemon) {
            cat.x = aliveDemon.x - cat.width;
            const dDmg = oneShotMode ? 10000000 : Math.max(1, Math.round(1000 * DIFFICULTY_SETTINGS[selectedDifficulty].playerDmgMul));
            aliveDemon.hp = Math.max(0, aliveDemon.hp - dDmg);
            if (aliveDemon.hp <= 0) aliveDemon.alive = false;
          } else {
            cat.x = dragon.x - cat.width;
            const dmg = oneShotMode ? 10000000 : Math.max(1, Math.round(1000 * DIFFICULTY_SETTINGS[selectedDifficulty].playerDmgMul));
            dragon.hp = Math.max(0, dragon.hp - dmg);
            if (dragon.hp <= 0) { dragon.alive = false; bossPortal = { x: 1220, y: GROUND_Y - 110, width: 60, height: 110 }; }
          }
        }
      } else if (playerJob === 'archer') {
        // 궁수 궁극기: 0.5초(30프레임) 뒤에 센 활 발사!
        archerUltDelay = 30;
        alertMessage = '🏹 궁수 궁극기 조준 중... (0.5초 뒤 발사!)';
        alertTimer = 40;
      } else {
        playerProjectiles.push({
          x: cat.x + cat.width / 2 + cat.facing * 24,
          y: cat.y + 4,
          vx: cat.facing * 10.5,
          width: 38,
          height: 38,
          isUlt: true,
        });
      }
    }
    return;
  }
  if (e.code === 'KeyH') {
    if (isDowned) return;
    if (gameState === 'playing' && (inCastleCorridor || inBossRoom || inPrismCorridor || inHiddenBossRoom || inWitchCorridor || inWitchRoom || inDragonCorridor || inDragonRoom) && superCharge >= 5) {
      superCharge = 0;
      playerSuperFlashTimer = 25;
      const maxHp = inDragonRoom ? DIFFICULTY_SETTINGS[selectedDifficulty].dragonMaxHp : inWitchRoom ? 1000 : inHiddenBossRoom ? 100 : DIFFICULTY_SETTINGS[selectedDifficulty].playerMaxHp;
      const healAmtH = inDragonRoom ? 5000 : inWitchRoom ? 800 : currentStage === 11 ? 80 : 20;
      playerHp = Math.min(maxHp, playerHp + healAmtH);
      playClearSound();
      if (playerJob === 'warrior') {
        // 전사 전체공격(H): 3초 동안 궁극기 데미지 40 + 궁극기 자동 충전!
        warriorUltBuffTimer = 180;
        ultCharge = 10;
        alertMessage = '⚔️ 전사 강화! 3초간 궁극기 데미지 40 + 궁극기 충전!';
        alertTimer = 100;
        return;
      }
      if (playerJob === 'assassin') {
        // 암살자 전체공격(H): 10초(600프레임) 동안 투명 은신! (적들이 못 찾아요!)
        assassinBuffTimer = 600;
        alertMessage = '🥷 암살자 은신! 10초 동안 투명해져서 적이 못 찾아요!';
        alertTimer = 100;
        return;
      }
      if (playerJob === 'archer') {
        // 궁수 전체공격(H): 3초(180프레임) 동안 일반공격 5발 발사!
        archerMultiTimer = 180;
        alertMessage = '🏹 궁수 강화! 3초 동안 화살 5발 연사!';
        alertTimer = 100;
        return;
      }
      if (inCastleCorridor || inPrismCorridor || inWitchCorridor || inDragonCorridor) {
        for (const m of corridorMonsters) m.alive = false;
      }
      if (inDragonRoom && dragon.alive) {
        const superDmg = oneShotMode ? 10000000 : Math.max(1, Math.round(1500 * DIFFICULTY_SETTINGS[selectedDifficulty].playerDmgMul));
        dragon.hp = Math.max(0, dragon.hp - superDmg);
        for (const d of dragonDemons) {
          if (d.alive) {
            d.hp = Math.max(0, d.hp - superDmg);
            if (d.hp <= 0) d.alive = false;
          }
        }
        if (dragon.hp <= 0) {
          dragon.alive = false;
          bossPortal = { x: 1220, y: GROUND_Y - 110, width: 60, height: 110 };
          alertMessage = '🌀 우주 크리스탈 드래곤을 물리쳤어요! 포탈로 들어가세요!';
          alertTimer = 150;
        }
      }
      if (inWitchRoom && witch.alive) {
        witch.hp = Math.max(0, witch.hp - 1000);
        if (witch.hp <= 0) {
          witch.alive = false;
          bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
          alertMessage = '🌀 마녀를 물리쳤어요! 포탈로 들어가세요!';
          alertTimer = 120;
        }
      }
      if (inHiddenBossRoom && hiddenBoss.alive) {
        hiddenBoss.hp = Math.max(0, hiddenBoss.hp - (hiddenBoss.guarding ? 50 : 100));
        if (hiddenBoss.hp <= 0) {
          hiddenBoss.alive = false;
          bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
          alertMessage = '🌀 크리스탈 기사를 물리쳤어요! 포탈로 들어가세요!';
          alertTimer = 120;
        }
      }
      if (inBossRoom && boss.alive) {
        const superDmg = Math.max(1, Math.round(30 * DIFFICULTY_SETTINGS[selectedDifficulty].playerDmgMul));
        boss.hp = Math.max(0, boss.hp - superDmg);
        if (boss.hp <= 0) {
          boss.alive = false;
          bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
          alertMessage = '🌀 마왕을 물리쳤어요! 포탈로 들어가세요!';
          alertTimer = 120;
        }
      }
    }
    return;
  }
  if (e.code === 'KeyE') keys.revive = true;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = true;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = true;
  if (e.code === 'Space') {
    e.preventDefault(); // 화면이 아래로 스크롤되지 않게 막아요
    if (isDowned) return;
    if (gameState === 'playing' && !cat.onGround && flyTimer === 0 && !flyUsed && currentStage === 11 && !inWitchCorridor && !inWitchRoom) {
      // 프리즘 시티에서 공중에 있을 때 스페이스바를 한 번 더 누르면 10초간 비행! (1회만 가능)
      flyTimer = 600;
      flyUsed = true;
      playStarSound();
      alertMessage = '🪽 10초 동안 하늘을 날 수 있어요!';
      alertTimer = 80;
    }
    keys.jump = true;
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'KeyE') keys.revive = false;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = false;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = false;
  if (e.code === 'Space') keys.jump = false;
});

// 모바일 터치 버튼 연동
function bindHoldButton(id, keyName) {
  const el = document.getElementById(id);
  if (!el) return;
  const press = (e) => {
    e.preventDefault();
    initAudio();
    keys[keyName] = true;
  };
  const release = (e) => {
    e.preventDefault();
    keys[keyName] = false;
  };
  el.addEventListener('touchstart', press, { passive: false });
  el.addEventListener('touchend', release);
  el.addEventListener('touchcancel', release);
  el.addEventListener('mousedown', press);
  el.addEventListener('mouseup', release);
  el.addEventListener('mouseleave', release);
}

function bindTapButton(id, keyCode) {
  const el = document.getElementById(id);
  if (!el) return;
  const tap = (e) => {
    e.preventDefault();
    initAudio();
    window.dispatchEvent(new KeyboardEvent('keydown', { code: keyCode }));
  };
  el.addEventListener('touchstart', tap, { passive: false });
  el.addEventListener('mousedown', tap);
}

// 가상 조이패드 (드래그로 좌우 이동)
const joyBase = document.getElementById('joypad-base');
const joyKnob = document.getElementById('joypad-knob');
if (joyBase && joyKnob) {
  let dragging = false;
  const maxR = 26;

  const updateJoy = (clientX) => {
    const rect = joyBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    let dx = clientX - cx;
    dx = Math.max(-maxR, Math.min(maxR, dx));
    joyKnob.style.transform = `translateX(${dx}px)`;
    keys.left = dx < -8;
    keys.right = dx > 8;
  };

  const resetJoy = () => {
    dragging = false;
    joyKnob.style.transform = 'translateX(0px)';
    keys.left = false;
    keys.right = false;
  };

  joyBase.addEventListener('touchstart', (e) => {
    e.preventDefault();
    initAudio();
    dragging = true;
    updateJoy(e.touches[0].clientX);
  }, { passive: false });
  joyBase.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (dragging) updateJoy(e.touches[0].clientX);
  }, { passive: false });
  joyBase.addEventListener('touchend', resetJoy);
  joyBase.addEventListener('touchcancel', resetJoy);

  joyBase.addEventListener('mousedown', (e) => {
    initAudio();
    dragging = true;
    updateJoy(e.clientX);
  });
  window.addEventListener('mousemove', (e) => {
    if (dragging) updateJoy(e.clientX);
  });
  window.addEventListener('mouseup', () => {
    if (dragging) resetJoy();
  });
}

bindHoldButton('touch-jump', 'jump');
bindHoldButton('touch-e', 'revive');
bindTapButton('touch-j', 'KeyJ');
bindTapButton('touch-k', 'KeyK');
bindTapButton('touch-h', 'KeyH');
bindTapButton('touch-f1', 'F1');
bindTapButton('touch-f2', 'F2');
bindTapButton('touch-f3', 'F3');

function startStage(stageNum) {
  frameCount = 0;
  const origRandom = Math.random;
  if (window.MP && MP.isActive()) {
    Math.random = MP.createSeededRandom(MP.getSeed() + stageNum * 997);
  }
  try {
    _startStageInternal(stageNum);
  } finally {
    Math.random = origRandom;
  }
}

function _startStageInternal(stageNum) {
  gameState = 'playing';
  timeLeftSeconds = 300; // 스테이지를 시작할 때마다 5분 타이머 초기화!
  stageLives = 10;
  blackHoleTimer = STAGE_CONFIGS[stageNum].blackHoleInterval || 7200; // 스테이지별 블랙홀 간격!
  inCastleCorridor = false;
  inBossRoom = false;
  inPrismCorridor = false;
  inHiddenBossRoom = false;
  inWitchCorridor = false;
  inWitchRoom = false;
  inDragonCorridor = false;
  inDragonRoom = false;
  screenStart.classList.add('hidden');
  screenClear.classList.add('hidden');
  screenVictory.classList.add('hidden');
  screenEnding.classList.add('hidden');
  screenTimeout.classList.add('hidden');
  btnHiddenBoss.classList.remove('hidden');
  btnHiddenBoss.textContent = '히든보스 잡기 🌈';
  btnEnding.classList.add('hidden');

  resetCatAndHazards();
  updateHUD();
  if (stageNum === 11) {
    gameState = 'job_select';
    screenJobSelect.classList.remove('hidden');
  }
}

function generateRandomPuddles(stage) {
  puddles = [];
  if (stage.puddleCount <= 0) return;

  let currentX = 280 + Math.random() * 160;
  const maxEndX = stage.worldWidth - 280;

  for (let i = 0; i < stage.puddleCount; i++) {
    const width =
      stage.puddleMinWidth +
      Math.random() * (stage.puddleMaxWidth - stage.puddleMinWidth);
    if (currentX + width > maxEndX) break;

    puddles.push({ x: currentX, width });
    // 다음 물웅덩이까지 랜덤한 간격 (점프할 수 있는 최소 간격 180px 확보)
    currentX += width + 180 + Math.random() * 260;
  }
}

function generateTrees(stage) {
  trees = [];
  if (stage.isSpace || stage.noHazards) return; // 우주, 마왕성 스테이지는 나무/바위가 없어요!
  const count = easyMode ? 7 : currentStage === 1 ? 3 : 4; // 이지 모드는 나무/바위가 7개!
  const step = (stage.worldWidth - 500) / count;
  for (let i = 0; i < count; i++) {
    const tx = 260 + i * step + Math.random() * 110;
    trees.push({
      x: tx,
      canopyWidth: 96,
      trunkHeight: 90,
      state: 'alive', // 'alive' | 'burning' | 'gone'
      burnTimer: 0,
    });
  }
}

function generateClouds(stage) {
  clouds = [];
  const count = 10;
  for (let i = 0; i < count; i++) {
    clouds.push({
      x: Math.random() * stage.worldWidth,
      y: 45 + Math.random() * 110,
      scale: 0.7 + Math.random() * 0.7,
      speed: 0.3 + Math.random() * 0.5, // 왼쪽으로 흐르는 속도
    });
  }
}

function generateUmbrellaItem(stage) {
  umbrellaItems = [];
  if (stage.noHazards) {
    return; // 장애물이 없는 10스테이지는 무적 아이템도 없어요!
  }
  const count = easyMode ? 2 : 1; // 이지 모드는 무적 아이템 2개!
  for (let i = 0; i < count; i++) {
    const minX = stage.worldWidth * (count === 2 ? (i === 0 ? 0.25 : 0.6) : 0.35);
    const maxX = stage.worldWidth * (count === 2 ? (i === 0 ? 0.45 : 0.8) : 0.65);
    umbrellaItems.push({
      x: minX + Math.random() * (maxX - minX),
      y: GROUND_Y - 120 - Math.random() * 40,
      width: 34,
      height: 34,
      collected: false,
    });
  }
}

function generateCorridorMonsters(stage) {
  corridorMonsters = [];
  if (!stage.isCorridor && !stage.isPrismCorridor && !stage.isWitchCorridor && !stage.isDragonCorridor) return;
  const count = stage.isDragonCorridor ? 50 : stage.isWitchCorridor ? 30 : stage.isPrismCorridor ? 20 : 10;
  const spacing = stage.isDragonCorridor ? 130 : stage.isWitchCorridor ? 135 : stage.isPrismCorridor ? 140 : 215;
  for (let i = 0; i < count; i++) {
    const mx = 320 + i * spacing;
    corridorMonsters.push({
      x: mx,
      y: GROUND_Y - 36,
      width: 36,
      height: 36,
      vx: i % 2 === 0 ? 1.2 : -1.2,
      minX: mx - 60,
      maxX: mx + 60,
      alive: true,
    });
  }
}

function resetCatAndHazards(isDeathReset = false) {
  isDowned = false;
  cancelMyReviveHold();
  cat.x = 80;
  cat.y = GROUND_Y - cat.height;
  cat.vx = 0;
  cat.vy = 0;
  cat.onGround = true;
  cat.facing = 1;
  cat.walkAnim = 0;

  cameraX = 0;
  if (isDeathReset) {
    respawnInvincibleTimer = 180; // 부활 후 3초(180프레임) 깜박임 무적!
  } else {
    respawnInvincibleTimer = 0;
  }
  if (isDeathReset && window.MP && MP.isActive()) {
    return;
  }
  raindrops = [];
  groundFires = [];
  lightnings = [];
  lightningTimer = 90;
  barrageTimer = 1200;
  barrageRemaining = 0;
  barrageIntervalTimer = 0;
  blackHoleActiveTimer = 0; // 죽어도 블랙홀 타이머는 초기화하지 않아요!
  enteringCastleTimer = 0;
  enteringPrismTimer = 0;
  prismDoorOpenProgress = 0;
  prismDoorOpened = false;
  witchDoorOpenProgress = 0;
  witchDoorOpened = false;
  dragonDoorOpenProgress = 0;
  dragonDoorOpened = false;
  dragonDemons = [];
  dragon = {
    x: 1050,
    y: GROUND_Y - 170,
    width: 140,
    height: 170,
    vx: 2.5,
    hp: DIFFICULTY_SETTINGS[selectedDifficulty].dragonBossHp,
    maxHp: DIFFICULTY_SETTINGS[selectedDifficulty].dragonBossHp,
    alive: true,
    breathTimer: 70,
    meleeCooldown: 60,
    ultState: 'none',
    ultTimer: 0,
    ultFlashTimer: 0,
    eventTimer: 900,
    meleeAnim: 0,
    faceDir: 1,
    demonsSummoned: false,
    demonHealDelay: 600,
  };
  flyTimer = 0;
  flyUsed = false;
  slashTimer = 0;
  witch = {
    x: 700,
    y: GROUND_Y - 120,
    width: 80,
    height: 120,
    vx: 2.4,
    hp: 10000,
    maxHp: 10000,
    alive: true,
    attackTimer: 55,
    eventTimer: 360,
    ultWarnTimer: 0,
    ultFlashTimer: 0,
  };
  hiddenBoss = {
    x: 680,
    y: GROUND_Y - 120,
    width: 80,
    height: 120,
    vx: 2.2,
    hp: 1500,
    maxHp: 1500,
    alive: true,
    guarding: false,
    guardTimer: 0,
    ultState: 'none',
    ultTimer: 0,
    meleeCooldown: 60,
  };
  boss = { x: 700, y: GROUND_Y - 110, width: 80, height: 110, vx: 2.0, hp: 500, maxHp: 500, talked: false, alive: true };
  bossPortal = null;
  bossProjectiles = [];
  playerProjectiles = [];
  ultCharge = 0;
  superCharge = 0;
  playerSuperFlashTimer = 0;
  playerHp = inDragonRoom
    ? DIFFICULTY_SETTINGS[selectedDifficulty].dragonMaxHp
    : inWitchRoom
      ? 1000
      : inHiddenBossRoom
        ? 100
        : DIFFICULTY_SETTINGS[selectedDifficulty].playerMaxHp;
  bossAttackTimer = 60;
  bossEventTimer = 300;
  bossHealTimer = 420;
  healItem = null;
  bossUltWarnTimer = 0;
  bossUltFlashTimer = 0;
  invincibleTimer = 0;
  flyingUmbrella = null;
  hitCooldown = 0;
  generateRandomPuddles(STAGE_CONFIGS[currentStage]);
  generateTrees(STAGE_CONFIGS[currentStage]);
  generateClouds(STAGE_CONFIGS[currentStage]);
  generateUmbrellaItem(STAGE_CONFIGS[currentStage]);
  generateCorridorMonsters({ isCorridor: inCastleCorridor, isPrismCorridor: inPrismCorridor, isWitchCorridor: inWitchCorridor, isDragonCorridor: inDragonCorridor });
}

function triggerRestart(reason) {
  if (isDowned || respawnInvincibleTimer > 0 || gameState === 'waiting_clear') return;
  if (window.MP && MP.isActive() && isInAnyBossRoom()) {
    isDowned = true;
    playerHp = 0;
    cat.vx = 0;
    cancelMyReviveHold();
    alertMessage = '💀 쓰러졌어요! 팀원이 내 위치에서 E키를 3초 누르면 부활합니다!';
    alertTimer = 180;
    MP.sendBossDowned(true, true, cat.x, cat.y);
    return;
  }
  if (easyMode && !inBossRoom && !inHiddenBossRoom && !inWitchRoom && !inDragonRoom) {
    if (hitCooldown > 0) return;
    stageLives--;
    if (stageLives > 0) {
      hitCooldown = 60; // 아이템 무적 대신 피격 쿨타임만 적용!
      alertMessage = `🌱 이지 모드! 남은 목숨: ${stageLives} / 10`;
      alertTimer = 75;
      return;
    }
    stageLives = 10;
  }
  alertMessage = reason;
  alertTimer = 75;
  resetCatAndHazards(true);
}

function updateHUD() {
  hudStage.textContent = currentStage === 11 ? '프리즘 시티 🌈' : `${currentStage} / 10`;
  hudDifficulty.textContent = `${selectedDifficulty}단계`;
  if (inBossRoom || currentStage === 11) {
    hudTime.textContent = '무제한';
  } else {
    const min = String(Math.floor(timeLeftSeconds / 60)).padStart(2, '0');
    const sec = String(timeLeftSeconds % 60).padStart(2, '0');
    hudTime.textContent = `${min}:${sec}`;
  }
}

function update() {
  const origRandom = Math.random;
  if (window.MP && MP.isActive()) {
    Math.random = MP.createSeededRandom(MP.getSeed() + currentStage * 10007 + frameCount * 7919);
  }
  try {
    _updateInternal();
  } finally {
    Math.random = origRandom;
  }
}

function _updateInternal() {
  if (typeof respawnInvincibleTimer === 'undefined') window.respawnInvincibleTimer = 0;
  if (respawnInvincibleTimer > 0) respawnInvincibleTimer -= 1;
  if (gameState !== 'playing' && gameState !== 'waiting_clear') return;

  if (enteringCastleTimer > 0) {
    enteringCastleTimer--;
    if (enteringCastleTimer <= 0) {
      // 마왕성 안 복도로 입장! (10스테이지 유지 + 직업 선택 팝업!)
      inCastleCorridor = true;
      cat.x = 80;
      cat.y = GROUND_Y - cat.height;
      cameraX = 0;
      generateCorridorMonsters({ isCorridor: true });
      gameState = 'job_select';
      screenJobSelect.classList.remove('hidden');
    }
    return;
  }

  const stage = STAGE_CONFIGS[currentStage];
  const diff = DIFFICULTY_SETTINGS[selectedDifficulty];

  if (enteringPrismTimer > 0) {
    enteringPrismTimer--;
    if (enteringPrismTimer <= 0) {
      inPrismCorridor = true;
      cat.x = 80;
      cat.y = GROUND_Y - cat.height;
      cameraX = 0;
      prismDoorOpenProgress = 0;
      prismDoorOpened = false;
      generateCorridorMonsters({ isPrismCorridor: true });
      startBgm();
    }
    return;
  }

  frameCount++;
  if (alertTimer > 0) alertTimer--;
  if (hitCooldown > 0) hitCooldown--;
  if (slashTimer > 0) slashTimer--;
  if (meleeSlashEffect > 0) meleeSlashEffect--;
  if (assassinBuffTimer > 0) {
    assassinBuffTimer--;
    if (assassinBuffTimer === 0) assassinBonusDmg = 0;
  }
  if (warriorUltBuffTimer > 0) warriorUltBuffTimer--;
  if (archerMultiTimer > 0) archerMultiTimer--;
  if (archerUltDelay > 0) {
    archerUltDelay--;
    if (archerUltDelay === 0) {
      playStarSound();
      playerProjectiles.push({
        x: cat.x + cat.width / 2 + cat.facing * 24,
        y: cat.y + 8,
        vx: cat.facing * 12,
        vy: 0,
        width: 36,
        height: 16,
        isUlt: true,
        isArrow: true,
      });
    }
  }
  if (playerSuperFlashTimer > 0) playerSuperFlashTimer--;
  if (invincibleTimer > 0) {
    invincibleTimer--;
    if (invincibleTimer === 0) {
      // 3초가 끝나면 우산이 날아가며 사라져요!
      flyingUmbrella = {
        x: cat.x + cat.width / 2,
        y: cat.y - 18,
        vx: -2.5,
        vy: -4.5,
        angle: 0,
        life: 50,
      };
    }
  }

  // 날아가는 우산 업데이트
  if (flyingUmbrella) {
    flyingUmbrella.x += flyingUmbrella.vx;
    flyingUmbrella.y += flyingUmbrella.vy;
    flyingUmbrella.angle -= 0.12;
    flyingUmbrella.life--;
    if (flyingUmbrella.life <= 0) {
      flyingUmbrella = null;
  hitCooldown = 0;
    }
  }

  // 구름 왼쪽으로 흐르기
  for (const cloud of clouds) {
    cloud.x -= cloud.speed;
    if (cloud.x < -120) {
      cloud.x = stage.worldWidth + 100;
    }
  }

  // 1초마다 남은 시간 줄이기 (마왕의 방과 프리즘 시티에서는 제한시간 없음!)
  if (!inBossRoom && currentStage !== 11 && frameCount % 60 === 0) {
    timeLeftSeconds--;
    updateHUD();
    if (timeLeftSeconds <= 0) {
      gameState = 'timeout';
      stopBgm();
      screenTimeout.classList.remove('hidden');
      return;
    }
  }

  // 1. 고양이 좌우 이동 (관전 대기 중이거나 보스전에서 쓰러진 상태면 멈춰 있어요!)
  let moveSpeed = stage.isSpace ? cat.speed * 0.8 : cat.speed;
  if (invincibleTimer > 0) moveSpeed *= 1.25;
  if (isDowned) {
    playerHp = 0;
    cat.vx = 0;
  } else if (gameState === 'waiting_clear') {
    cat.vx = 0;
  } else if (keys.left) {
    cat.vx = -moveSpeed;
    cat.facing = -1;
  } else if (keys.right) {
    cat.vx = moveSpeed;
    cat.facing = 1;
  } else {
    cat.vx = 0;
  }

  // 점프 & 10초 비행 (스페이스바 2번)
  if (!isDowned && gameState !== 'waiting_clear' && flyTimer > 0) {
    flyTimer--;
    if (keys.jump) {
      cat.vy = -4.5;
      cat.onGround = false;
    }
  } else if (!isDowned && gameState !== 'waiting_clear' && keys.jump && cat.onGround && !inCastleCorridor) {
    cat.vy = stage.isSpace ? JUMP_FORCE * 0.68 : JUMP_FORCE;
    cat.onGround = false;
    playJumpSound();
  }

  // 중력 적용 (우주에서는 둥실둥실 천천히 떠서 내려와요!)
  const fallGravity = stage.isSpace ? GRAVITY * 0.4 : GRAVITY * 0.65;
  const riseGravity = stage.isSpace ? GRAVITY * 0.55 : GRAVITY;
  const maxFall = stage.isSpace ? 4.0 : 6.5;
  cat.vy += cat.vy > 0 ? fallGravity : riseGravity;
  if (cat.vy > maxFall) cat.vy = maxFall;
  cat.x += cat.vx;
  cat.y += cat.vy;

  // 걷기 애니메이션
  if (cat.vx !== 0 && cat.onGround) {
    cat.walkAnim += 0.25;
  } else {
    cat.walkAnim = 0;
  }

  // 바닥 충돌 처리
  if (cat.y + cat.height >= GROUND_Y) {
    cat.y = GROUND_Y - cat.height;
    cat.vy = 0;
    cat.onGround = true;
  }

  // 화면 밖으로 나가지 않게 막기
  const activeWorldWidth = (inBossRoom || inHiddenBossRoom || inWitchRoom) ? VIEW_WIDTH : inDragonRoom ? 1400 : inDragonCorridor ? 7000 : inWitchCorridor ? 4600 : inPrismCorridor ? 3400 : inCastleCorridor ? 2800 : stage.worldWidth;
  if (cat.x < 10) cat.x = 10;
  if (cat.x + cat.width > activeWorldWidth - 20) {
    cat.x = activeWorldWidth - 20 - cat.width;
  }

  // 마왕의 방 피난 벽에 몸이 관통되지 않게 막기
  if (inBossRoom && isColliding(cat, bossWall, 0)) {
    if (cat.x + cat.width / 2 < bossWall.x + bossWall.width / 2) {
      cat.x = bossWall.x - cat.width;
    } else {
      cat.x = bossWall.x + bossWall.width;
    }
  }

  // 카메라가 고양이를 따라 오른쪽으로 이동 (관전 중이면 아직 달리는 플레이어를 따라가요!)
  if (gameState === 'waiting_clear' && window.MP && MP.isActive()) {
    const spec = MP.getSpectateTarget();
    if (spec && spec.player) {
      const specCamX = Math.max(0, Math.min((spec.player.x || 0) - VIEW_WIDTH * 0.35, activeWorldWidth - VIEW_WIDTH));
      cameraX += (specCamX - cameraX) * 0.18;
    }
  } else {
    const targetCamX = cat.x - VIEW_WIDTH * 0.35;
    cameraX = Math.max(0, Math.min(targetCamX, activeWorldWidth - VIEW_WIDTH));
  }

  // 진행도 막대 업데이트
  const houseX = stage.worldWidth - 150;
  const progress = Math.max(0, Math.min(100, (cat.x / houseX) * 100));
  progressFill.style.width = `${progress}%`;

  // 2. 빗방울 / 불덩어리 / 우주 운석 생성 (랜덤 위치, 장애물 없는 스테이지는 건너뜀)
  const spawnInterval = Math.max(6, Math.round(stage.baseRainInterval / diff.rainRateMul));
  if (!stage.noHazards && frameCount % spawnInterval === 0) {
    if (stage.isSpace) {
      // 7스테이지(우주): 평소에 작은 소행성이 떨어져요 (크레이터 안 생김)
      raindrops.push({
        x: cameraX + Math.random() * (VIEW_WIDTH + 120) - 60,
        y: -20,
        width: 10,
        height: 10,
        speed: stage.baseRainSpeed * diff.rainSpeedMul + Math.random() * 1.2,
        isBig: false,
      });
    } else {
      raindrops.push({
        x: cameraX + Math.random() * (VIEW_WIDTH + 120) - 60,
        y: -20,
        width: 6,
        height: 18,
        speed: stage.baseRainSpeed * diff.rainSpeedMul + Math.random() * 1.5,
        isBig: false,
      });
    }
  }

  // 6, 7스테이지: 기본보다 덜 자주 큰 운석이 떨어져요!
  if (stage.hasBigMeteors && frameCount % (stage.isSpace ? 130 : 110) === 0) {
    raindrops.push({
      x: cameraX + Math.random() * (VIEW_WIDTH + 80) - 40,
      y: -36,
      width: 28,
      height: 28,
      speed: stage.baseRainSpeed * diff.rainSpeedMul * 0.85,
      isBig: true,
    });
  }

  // 나무 타는 애니메이션 업데이트
  for (const tree of trees) {
    if (tree.state === 'burning') {
      tree.burnTimer--;
      if (tree.burnTimer <= 0) {
        tree.state = 'gone';
      }
    }
  }

  // 고양이가 살아있는 나무 밑에 있는지 확인
  const catCenterX = cat.x + cat.width / 2;
  const shelteredByTree = trees.some(
    (t) => t.state === 'alive' && Math.abs(catCenterX - t.x) < t.canopyWidth / 2 - 4
  );

  // 빗방울 이동 및 충돌 확인
  for (let i = raindrops.length - 1; i >= 0; i--) {
    const drop = raindrops[i];
    drop.y += drop.speed;

    // 나무 위쪽 나뭇잎에 빗방울이 닿으면 막아줘요
    const hitTreeCanopy = trees.some(
      (t) =>
        t.state === 'alive' &&
        Math.abs(drop.x - t.x) < t.canopyWidth / 2 &&
        drop.y >= GROUND_Y - t.trunkHeight - 40 &&
        drop.y <= GROUND_Y - t.trunkHeight + 20
    );
    if (hitTreeCanopy) {
      raindrops.splice(i, 1);
      continue;
    }

    if (!shelteredByTree && !godMode && invincibleTimer === 0 && isColliding(cat, drop, 6)) {
      playSplashSound();
      if (inDragonRoom) {
        playerHp -= Math.round(50 * diff.bossDmgMul); // 난이도별 운석 데미지 (기본 50)!
        raindrops.splice(i, 1);
        if (playerHp <= 0) {
          triggerRestart('☄️ 드래곤 방 운석에 쓰러졌어요! 처음부터 다시!');
          return;
        }
        continue;
      }
      if (inBossRoom) {
        playerHp--;
        raindrops.splice(i, 1);
        if (playerHp <= 0) {
          triggerRestart('☄️ 마왕의 방에서 체력이 다했어요! 처음부터 다시!');
          return;
        }
        continue;
      }
      triggerRestart(
        stage.isSpace
          ? '☄️ 우주 운석에 맞았어요! 처음부터 다시!'
          : stage.isHell
            ? '🔥 불덩어리에 맞았어요! 처음부터 다시!'
            : '앗! 빗방울에 닿았어요! 처음부터 다시!'
      );
      return;
    }

    if (drop.y > GROUND_Y) {
      if (drop.isBig) {
        // 큰 운석이 떨어지면 그 자리에 3초(180프레임) 동안 불(우주에서는 크레이터)이 남아요!
        groundFires.push({
          x: drop.x - 2,
          width: 32,
          timer: 180,
          isCrater: stage.isSpace,
        });
      }
      raindrops.splice(i, 1);
    }
  }

  // 바닥 불길 / 크레이터 업데이트 및 충돌 확인
  for (let i = groundFires.length - 1; i >= 0; i--) {
    const fire = groundFires[i];
    fire.timer--;
    const fireBox = {
      x: fire.x + 4,
      y: GROUND_Y - 22,
      width: fire.width - 8,
      height: 22,
    };
    if (!godMode && invincibleTimer === 0 && isColliding(cat, fireBox, 4)) {
      playSplashSound();
      if (inBossRoom) {
        playerHp--;
        groundFires.splice(i, 1);
        if (playerHp <= 0) {
          triggerRestart('🕳️ 크레이터에 빠져 체력이 다했어요! 처음부터 다시!');
          return;
        }
        continue;
      }
      triggerRestart(
        fire.isCrater
          ? '🕳️ 운석 크레이터에 빠졌어요! 처음부터 다시!'
          : '🔥 운석 불길에 닿았어요! 처음부터 다시!'
      );
      return;
    }
    if (fire.timer <= 0) {
      groundFires.splice(i, 1);
    }
  }

  // 우산 / 철 갑옷 / 목성 아이템 먹기 확인
  for (let i = 0; i < umbrellaItems.length; i++) {
    const item = umbrellaItems[i];
    if (!item.collected && isColliding(cat, item, 2)) {
      item.collected = true;
      if (window.MP && MP.isActive()) {
        MP.sendItemCollected(i);
      }
      invincibleTimer = 300; // 5초 동안 무적! (60프레임 * 5초)
      playStarSound();
      alertMessage = stage.isSpace
        ? '🪐 목성 고리! 5초 동안 무적이에요!'
        : stage.isHell
          ? '🛡️ 철 고양이 갑옷! 5초 동안 무적이에요!'
          : '☂️ 우산 획득! 5초 동안 무적이에요!';
      alertTimer = 90;
    }
  }

  // 3. 물웅덩이 / 용암 웅덩이 / 우주괴물 충돌 확인
  for (const puddle of puddles) {
    const puddleBox = {
      x: puddle.x + 8,
      y: GROUND_Y - 6,
      width: puddle.width - 16,
      height: 10,
    };
    if (!godMode && invincibleTimer === 0 && isColliding(cat, puddleBox, 4)) {
      playSplashSound();
      triggerRestart(
        stage.isSpace
          ? '👾 우주괴물에게 잡혔어요! 처음부터 다시!'
          : stage.isHell
            ? '🌋 용암 웅덩이에 빠졌어요! 처음부터 다시!'
            : '앗! 물웅덩이에 빠졌어요! 처음부터 다시!'
      );
      return;
    }
  }

  // 4. 3~5스테이지 번개 처리
  if (stage.hasLightning) {
    // 5스테이지: 10초(600프레임)마다 플레이어에게 10개 연속 번개!
    if (stage.hasLightningBarrage) {
      if (barrageRemaining > 0) {
        barrageIntervalTimer--;
        if (barrageIntervalTimer <= 0) {
          lightnings.push({
            x: Math.max(80, Math.min(stage.worldWidth - 180, cat.x + cat.width / 2 - 22)),
            width: 44,
            warnTimer: 45, // 피할 수 있도록 0.75초 예고 후 떨어져요
            strikeTimer: 14,
          });
          barrageRemaining--;
          barrageIntervalTimer = 18; // 0.3초 간격으로 연속 10개
        }
      } else {
        barrageTimer--;
        if (barrageTimer <= 0) {
          barrageRemaining = 5;
          barrageIntervalTimer = 0;
  blackHoleActiveTimer = 0; // 죽어도 블랙홀 타이머는 초기화하지 않아요!
  enteringCastleTimer = 0;
  enteringPrismTimer = 0;
  prismDoorOpenProgress = 0;
  prismDoorOpened = false;
  witchDoorOpenProgress = 0;
  witchDoorOpened = false;
  dragonDoorOpenProgress = 0;
  dragonDoorOpened = false;
  dragonDemons = [];
  dragon = {
    x: 1050,
    y: GROUND_Y - 170,
    width: 140,
    height: 170,
    vx: 2.5,
    hp: DIFFICULTY_SETTINGS[selectedDifficulty].dragonBossHp,
    maxHp: DIFFICULTY_SETTINGS[selectedDifficulty].dragonBossHp,
    alive: true,
    breathTimer: 70,
    meleeCooldown: 60,
    ultState: 'none',
    ultTimer: 0,
    ultFlashTimer: 0,
    eventTimer: 900,
    meleeAnim: 0,
    faceDir: 1,
    demonsSummoned: false,
    demonHealDelay: 600,
  };
  flyTimer = 0;
  flyUsed = false;
  slashTimer = 0;
  witch = {
    x: 700,
    y: GROUND_Y - 120,
    width: 80,
    height: 120,
    vx: 2.4,
    hp: 10000,
    maxHp: 10000,
    alive: true,
    attackTimer: 55,
    eventTimer: 360,
    ultWarnTimer: 0,
    ultFlashTimer: 0,
  };
  hiddenBoss = {
    x: 680,
    y: GROUND_Y - 120,
    width: 80,
    height: 120,
    vx: 2.2,
    hp: 1500,
    maxHp: 1500,
    alive: true,
    guarding: false,
    guardTimer: 0,
    ultState: 'none',
    ultTimer: 0,
    meleeCooldown: 60,
  };
  boss = { x: 700, y: GROUND_Y - 110, width: 80, height: 110, vx: 2.0, hp: 500, maxHp: 500, talked: false, alive: true };
  bossPortal = null;
  bossProjectiles = [];
  playerProjectiles = [];
  ultCharge = 0;
  superCharge = 0;
  playerSuperFlashTimer = 0;
  playerHp = inDragonRoom
    ? DIFFICULTY_SETTINGS[selectedDifficulty].dragonMaxHp
    : inWitchRoom
      ? 1000
      : inHiddenBossRoom
        ? 100
        : DIFFICULTY_SETTINGS[selectedDifficulty].playerMaxHp;
  bossAttackTimer = 60;
  bossEventTimer = 300;
  bossHealTimer = 420;
  healItem = null;
  bossUltWarnTimer = 0;
  bossUltFlashTimer = 0;
          barrageTimer = 1200; // 다음 20초 타이머
          alertMessage = stage.isSpace
            ? '☄️ 연속 거대 운석 5개 시작! 계속 움직여서 피하세요!'
            : '⚡ 연속 번개 5개 시작! 계속 움직여서 피하세요!';
          alertTimer = 90;
        }
      }
    }

    lightningTimer--;
    if (lightningTimer <= 0) {
      // 고양이 근처 또는 앞쪽에 번개 예고
      const strikeX = Math.max(
        120,
        Math.min(stage.worldWidth - 220, cat.x + (Math.random() * 340 - 80))
      );
      lightnings.push({
        x: strikeX,
        width: 44,
        warnTimer: 55, // 번개 치기 전 반짝이는 경고 시간
        strikeTimer: 16, // 실제 번개가 치는 시간
      });
      lightningTimer = Math.max(55, Math.round(130 / diff.lightningMul));
    }

    for (let i = lightnings.length - 1; i >= 0; i--) {
      const bolt = lightnings[i];
      if (bolt.warnTimer > 0) {
        bolt.warnTimer--;
        if (bolt.warnTimer === 0) {
          playLightningSound();
        }
      } else if (bolt.strikeTimer > 0) {
        bolt.strikeTimer--;
        const boltBox = {
          x: bolt.x,
          y: 0,
          width: bolt.width,
          height: GROUND_Y,
        };

        // 번개가 나무(또는 지옥 바위)에 닿으면 사라져요!
        for (const tree of trees) {
          if (
            tree.state === 'alive' &&
            bolt.x + bolt.width > tree.x - tree.canopyWidth / 2 &&
            bolt.x < tree.x + tree.canopyWidth / 2
          ) {
            tree.state = 'burning';
            tree.burnTimer = 45;
            playBurnSound();
          }
        }

        if (!godMode && invincibleTimer === 0 && isColliding(cat, boltBox, 8)) {
          triggerRestart(
            stage.isSpace
              ? '☄️ 거대 운석에 맞았어요! 처음부터 다시!'
              : '⚡ 번개에 맞았어요! 처음부터 다시!'
          );
          return;
        }
      } else {
        lightnings.splice(i, 1);
      }
    }
  }

  // 8스테이지: 2분(7200프레임)마다 스폰 지점 위에 블랙홀 등장!
  if (stage.hasBlackHole) {
    if (blackHoleActiveTimer > 0) {
      blackHoleActiveTimer--;
      // 플레이어를 스폰 지점(x=80) 쪽으로 강하게 빨아들여요!
      if (cat.x > 80) {
        cat.x = Math.max(80, cat.x - 6.5);
      }
    } else {
      blackHoleTimer--;
      if (blackHoleTimer <= 0) {
        blackHoleActiveTimer = 300; // 5초 동안 빨아들임
        blackHoleTimer = stage.blackHoleInterval || 7200; // 다음 블랙홀 타이머
        playBlackHoleSound();
        alertMessage = '🕳️ 블랙홀 등장! 스폰 지점으로 빨려 들어가요!';
        alertTimer = 100;
      }
    }
  }

  // 10스테이지 마왕성 복도 / 프리즘 성 / 마녀 보석 복도 / 드래곤 복도 몬스터 업데이트 & 밟아 처치!
  const isStealth = playerJob === 'assassin' && assassinBuffTimer > 0;
  if (inCastleCorridor || inPrismCorridor || inWitchCorridor || inDragonCorridor) {
    for (const m of corridorMonsters) {
      if (!m.alive) continue;
      if (!isStealth && Math.abs(cat.x - m.x) < 520) {
        m.x += cat.x > m.x ? 1.4 : -1.4;
      } else {
        m.x += m.vx;
        if (m.x < m.minX || m.x > m.maxX) m.vx *= -1;
      }

      if (isColliding(cat, m, 2)) {
        // 10스테이지 마왕성 복도에서만 점프로 밟아 죽일 수 있고, 프리즘 시티 복도들은 마법으로만 잡아요!
        if (inCastleCorridor && cat.vy > 0 && cat.y + cat.height <= m.y + 20) {
          m.alive = false;
          cat.vy = -10; // 밟고 살짝 튕겨 오름!
          playJumpSound();
        } else if (!godMode && invincibleTimer === 0) {
          playSplashSound();
          triggerRestart('👾 몬스터에게 부딪혔어요! 처음부터 다시!');
          return;
        }
      }
    }
  }

  // 마법 고양이 원거리 공격(J) / 궁극기(K) 업데이트
  for (let i = playerProjectiles.length - 1; i >= 0; i--) {
    const p = playerProjectiles[i];
    // 마왕의 방 / 크리스탈 기사 방에서는 보스에게 자동으로 유도되어 날아가요!
    if (inBossRoom && boss.alive) {
      const tx = boss.x + boss.width / 2 - (p.x + p.width / 2);
      const ty = boss.y + boss.height / 2 - (p.y + p.height / 2);
      const dist = Math.hypot(tx, ty) || 1;
      const spd = p.isUlt ? 10.5 : 8.5;
      p.x += (tx / dist) * spd;
      p.y += (ty / dist) * spd;
    } else if (inDragonRoom && dragon.alive) {
      const tx = dragon.x + dragon.width / 2 - (p.x + p.width / 2);
      const ty = dragon.y + dragon.height / 2 - (p.y + p.height / 2);
      const dist = Math.hypot(tx, ty) || 1;
      const spd = p.isUlt ? 11.5 : 9.5;
      p.x += (tx / dist) * spd;
      p.y += (ty / dist) * spd;
    } else if (inWitchRoom && witch.alive) {
      const tx = witch.x + witch.width / 2 - (p.x + p.width / 2);
      const ty = witch.y + witch.height / 2 - (p.y + p.height / 2);
      const dist = Math.hypot(tx, ty) || 1;
      const spd = p.isUlt ? 10.5 : 8.5;
      p.x += (tx / dist) * spd;
      p.y += (ty / dist) * spd;
    } else if (inHiddenBossRoom && hiddenBoss.alive) {
      const tx = hiddenBoss.x + hiddenBoss.width / 2 - (p.x + p.width / 2);
      const ty = hiddenBoss.y + hiddenBoss.height / 2 - (p.y + p.height / 2);
      const dist = Math.hypot(tx, ty) || 1;
      const spd = p.isUlt ? 10.5 : 8.5;
      p.x += (tx / dist) * spd;
      p.y += (ty / dist) * spd;
    } else {
      p.x += p.vx;
      if (p.vy) p.y += p.vy;
    }
    let hit = false;

    // 마왕의 방 피난 벽에 부딪히면 일반/궁극기 모두 관통하지 못해요!
    if (inBossRoom && isColliding(p, bossWall, 0)) {
      playerProjectiles.splice(i, 1);
      continue;
    }

    if (inCastleCorridor || inPrismCorridor || inWitchCorridor || inDragonCorridor) {
      for (const m of corridorMonsters) {
        if (m.alive && isColliding(p, m, -6)) {
          m.alive = false;
          hit = true;
          if (!p.isUlt && ultCharge < 10) ultCharge++;
      if (p.isUlt && superCharge < 5) superCharge++;
          if (!p.isUlt) break; // 궁극기는 관통!
        }
      }
    }

    if (inDragonRoom && dragon.alive) {
      // 소환된 마왕 4마리 먼저 공격 가능!
      for (const d of dragonDemons) {
        if (d.alive && isColliding(p, d, 0)) {
          hit = true;
          const dDmg = oneShotMode ? 10000000 : Math.max(1, Math.round((p.isUlt ? 1000 : 100) * diff.playerDmgMul));
          d.hp = Math.max(0, d.hp - dDmg);
          if (d.hp <= 0) d.alive = false;
          if (!p.isUlt && ultCharge < 10) ultCharge++;
          if (p.isUlt && superCharge < 5) superCharge++;
          break;
        }
      }
      // 마왕이 살아있으면 드래곤은 무적! 마왕이 다 죽어야 드래곤을 때릴 수 있어요!
      const demonsAlive = dragonDemons.some((d) => d.alive);
      if (!hit && !demonsAlive && isColliding(p, dragon, 0)) {
        hit = true;
        const baseDmg = p.isUlt ? 1000 : p.isArrow ? 80 : 100;
      const dmg = oneShotMode ? 10000000 : Math.max(1, Math.round(baseDmg * diff.playerDmgMul));
        dragon.hp = Math.max(0, dragon.hp - dmg);
        if (!p.isUlt && ultCharge < 10) ultCharge++;
        if (p.isUlt && superCharge < 5) superCharge++;
        if (dragon.hp <= 0) {
          dragon.alive = false;
          playClearSound();
          bossPortal = { x: 1220, y: GROUND_Y - 110, width: 60, height: 110 };
          alertMessage = '🌀 우주 크리스탈 드래곤을 물리쳤어요! 포탈로 들어가세요!';
          alertTimer = 150;
        }
      }
    }

    if (inWitchRoom && witch.alive && isColliding(p, witch, 0)) {
      hit = true;
      const dmg = oneShotMode ? 10000000 : p.isUlt ? 300 : p.isArrow ? 40 : 50;
      witch.hp = Math.max(0, witch.hp - dmg);
      if (!p.isUlt && ultCharge < 10) ultCharge++;
      if (p.isUlt && superCharge < 5) superCharge++;
      if (witch.hp <= 0) {
        witch.alive = false;
        playClearSound();
        bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
        alertMessage = '🌀 마녀를 물리쳤어요! 포탈로 들어가세요!';
        alertTimer = 120;
      }
    }

    if (inHiddenBossRoom && hiddenBoss.alive && isColliding(p, hiddenBoss, 0)) {
      hit = true;
      const rawDmg = p.isUlt ? 30 : p.isArrow ? 8 : 10;
      const dmg = oneShotMode ? 10000000 : hiddenBoss.guarding ? Math.max(1, Math.floor(rawDmg / 3)) : rawDmg;
      hiddenBoss.hp = Math.max(0, hiddenBoss.hp - dmg);
      if (!p.isUlt && ultCharge < 10) ultCharge++;
      if (p.isUlt && superCharge < 5) superCharge++;
      if (hiddenBoss.hp <= 0) {
        hiddenBoss.alive = false;
        playClearSound();
        bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
        alertMessage = '🌀 크리스탈 기사를 물리쳤어요! 포탈로 들어가세요!';
        alertTimer = 120;
      }
    }
    if (inBossRoom && boss.alive && isColliding(p, boss, 0)) {
      hit = true;
      const baseDmg = p.isUlt ? 20 : 1;
      const dmg = oneShotMode ? 10000000 : Math.max(1, Math.round(baseDmg * diff.playerDmgMul));
      boss.hp = Math.max(0, boss.hp - dmg);
      if (!p.isUlt && ultCharge < 10) ultCharge++;
      if (p.isUlt && superCharge < 5) superCharge++;
      if (boss.hp <= 0) {
        boss.alive = false;
        playClearSound();
        bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
        alertMessage = '🌀 마왕을 물리쳤어요! 포탈로 들어가세요!';
        alertTimer = 120;
      }
    }

    if (hit) {
      playerProjectiles.splice(i, 1);
      continue;
    }
    if (p.x < cameraX - 50 || p.x > cameraX + VIEW_WIDTH + 50) {
      playerProjectiles.splice(i, 1);
    }
  }

  // 마왕의 방: 가끔씩 회복 아이템(💖 +15 HP) 등장!
  if (inBossRoom && boss.alive) {
    if (!healItem) {
      bossHealTimer--;
      if (bossHealTimer <= 0) {
        bossHealTimer = 480;
        healItem = {
          x: 90 + Math.random() * 520,
          y: GROUND_Y - 40,
          width: 28,
          height: 28,
        };
      }
    } else if (isColliding(cat, healItem, 0)) {
      const maxHp = DIFFICULTY_SETTINGS[selectedDifficulty].playerMaxHp;
      playerHp = Math.min(maxHp, playerHp + 15);
      healItem = null;
      playStarSound();
      alertMessage = '💖 회복 아이템! 체력이 15 회복되었어요!';
      alertTimer = 80;
    }
  }

  // 마왕의 방: 마왕 움직임, 마법 공격, 블랙홀, 운석/소행성 떼!
  if (inBossRoom && boss.alive) {
    if (!boss.talked && cat.x > 360) {
      boss.talked = true;
      alertMessage = '😈 마왕: 크하하! 나와 한판 싸우자! (J: 공격 / K: 궁극기)';
      alertTimer = 150;
    }

    // 마왕 좌우 이동 (체력 100 이하면 보라색으로 변해 하늘을 날아다녀요!)
    boss.x += boss.vx;
    if (boss.x < 460 || boss.x > 820) boss.vx *= -1;
    if (boss.hp <= 100) {
      boss.y = GROUND_Y - 190 + Math.sin(frameCount * 0.05) * 65;
    } else {
      boss.y = GROUND_Y - 110;
    }

    // 마왕 마법 공격
    bossAttackTimer--;
    if (bossAttackTimer <= 0) {
      bossAttackTimer = 65;
      const dx = cat.x + cat.width / 2 - (boss.x + boss.width / 2);
      const dy = cat.y + cat.height / 2 - (boss.y + boss.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      bossProjectiles.push({
        x: boss.x + boss.width / 2,
        y: boss.y + boss.height / 2,
        vx: (dx / dist) * 5.2,
        vy: (dy / dist) * 5.2,
        width: 18,
        height: 18,
      });
    }

    // 가끔씩 블랙홀, 운석/소행성 떼, 또는 맵 전체 공격(데미지 10) 소환!
    if (bossUltWarnTimer > 0) {
      bossUltWarnTimer--;
      if (bossUltWarnTimer === 0) {
        bossUltFlashTimer = 25;
        playLightningSound();
        // 벽 뒤(왼쪽)에 있지 않으면 데미지 10 (체력 100 이하면 15) * 난이도 배율!
        if (!godMode && cat.x + cat.width > bossWall.x + bossWall.width) {
          const baseUltDmg = boss.hp <= 100 ? 15 : 10;
          playerHp -= Math.max(1, Math.round(baseUltDmg * diff.bossDmgMul));
          if (playerHp <= 0) {
            triggerRestart('💥 마왕의 전체 공격에 쓰러졌어요! 벽 뒤로 숨으세요!');
            return;
          }
        }
      }
    }
    if (bossUltFlashTimer > 0) bossUltFlashTimer--;

    bossEventTimer--;
    if (bossEventTimer <= 0) {
      bossEventTimer = 320;
      const roll = Math.random();
      if (roll < 0.34) {
        blackHoleActiveTimer = 180; // 3초 블랙홀
        playBlackHoleSound();
        alertMessage = '🕳️ 마왕이 블랙홀을 소환했어요!';
        alertTimer = 90;
      } else if (roll < 0.68) {
        // 운석/소행성 떼! (더 많이 나오게 14개!)
        for (let k = 0; k < 14; k++) {
          raindrops.push({
            x: 60 + Math.random() * (VIEW_WIDTH - 120),
            y: -20 - Math.random() * 140,
            width: k % 2 === 0 ? 22 : 12,
            height: k % 2 === 0 ? 22 : 12,
            speed: 5.0 + Math.random() * 2.5,
            isBig: k % 2 === 0,
          });
        }
        alertMessage = '☄️ 거대한 운석/소행성 떼가 쏟아져요!';
        alertTimer = 90;
      } else if (bossUltWarnTimer === 0) {
        // 마왕의 맵 전체 공격 예고 (메시지 대신 공격 구역이 3초 동안 붉게 변해요!)
        bossUltWarnTimer = 180;
      }
    }
  }

  // 마왕의 방 / 마녀의 방 마법 구체 업데이트 및 충돌
  for (let i = bossProjectiles.length - 1; i >= 0; i--) {
    const p = bossProjectiles[i];
    p.x += p.vx;
    p.y += p.vy;
    // 벽에 부딪히면 일반 마법 공격도 막아줘요!
    if ((inBossRoom && isColliding(p, bossWall, 0)) || (inWitchRoom && witch.ultWarnTimer > 0 && isColliding(p, witchWall, 0))) {
      bossProjectiles.splice(i, 1);
      continue;
    }
    if (!godMode && isColliding(cat, p, 2)) {
      bossProjectiles.splice(i, 1);
      const dmg = p.dmg ? Math.round(p.dmg * diff.bossDmgMul) : inDragonRoom ? Math.round(2000 * diff.bossDmgMul) : inWitchRoom ? 50 : Math.max(1, Math.round((boss.hp <= 100 ? 5 : 1) * diff.bossDmgMul));
      playerHp -= dmg;
      playSplashSound();
      if (playerHp <= 0) {
        triggerRestart('😈 마왕의 마법에 10대 맞았어요! 처음부터 다시!');
        return;
      }
      continue;
    }
    if (p.x < -30 || p.x > VIEW_WIDTH + 30 || p.y < -30 || p.y > VIEW_HEIGHT + 30) {
      bossProjectiles.splice(i, 1);
    }
  }

  // 마왕의 방 블랙홀 끌어당김
  if (inBossRoom && blackHoleActiveTimer > 0) {
    blackHoleActiveTimer--;
    if (cat.x > 80) cat.x = Math.max(80, cat.x - 4.5);
  }

  // 마왕의 방: 포탈에 들어가면 클리어!
  if (!isDowned && inBossRoom && bossPortal && isColliding(cat, bossPortal, 4)) {
    stopBgm();
    playClearSound();
    gameState = 'victory';
    screenVictory.classList.remove('hidden');
    return;
  }

  // 프리즘 성 내부: 몬스터 20마리를 다 잡으면 문이 열리는 애니메이션!
  if (inPrismCorridor) {
    const allDead = corridorMonsters.length > 0 && corridorMonsters.every((m) => !m.alive);
    if (allDead && !prismDoorOpened) {
      prismDoorOpened = true;
      playClearSound();
      alertMessage = '🚪 프리즘 성의 문이 열렸어요!';
      alertTimer = 110;
    }
    if (prismDoorOpened && prismDoorOpenProgress < 1) {
      prismDoorOpenProgress = Math.min(1, prismDoorOpenProgress + 0.02);
    }
  }

  // 히든 보스(크리스탈 기사) 업데이트: 근접 공격(10), 가끔 방어, 궁극기(50, 점프로 회피!)
  if (inHiddenBossRoom && hiddenBoss.alive) {
    // 가끔씩 방어
    if (hiddenBoss.guardTimer > 0) {
      hiddenBoss.guardTimer--;
      if (hiddenBoss.guardTimer === 0) hiddenBoss.guarding = false;
    } else if (Math.random() < 0.005 && hiddenBoss.ultState === 'none') {
      hiddenBoss.guarding = true;
      hiddenBoss.guardTimer = 90;
    }

    // 궁극기 상태 머신: 검을 바닥에 꽂고 -> 다시 올리며 충격파(50 데미지)
    if (hiddenBoss.ultState === 'slam_down') {
      hiddenBoss.ultTimer--;
      if (hiddenBoss.ultTimer <= 0) {
        hiddenBoss.ultState = 'slam_up';
        hiddenBoss.ultTimer = 25;
        playLightningSound();
        // 점프해서 공중에 있으면 안 맞아요!
        if (!godMode && cat.y + cat.height >= GROUND_Y - 16) {
          playerHp -= 50;
          if (playerHp <= 0) {
            triggerRestart('💎 크리스탈 기사의 궁극기에 쓰러졌어요! 점프로 피하세요!');
            return;
          }
        }
      }
    } else if (hiddenBoss.ultState === 'slam_up') {
      hiddenBoss.ultTimer--;
      if (hiddenBoss.ultTimer <= 0) hiddenBoss.ultState = 'none';
    } else {
      // 근접 추격 및 검 공격 (데미지 10)
      const dist = cat.x - hiddenBoss.x;
      if (Math.abs(dist) > 55) {
        hiddenBoss.x += dist > 0 ? 2.0 : -2.0;
      }
      hiddenBoss.meleeCooldown--;
      if (hiddenBoss.meleeCooldown <= 0) {
        if (Math.random() < 0.16) {
          hiddenBoss.ultState = 'slam_down';
          hiddenBoss.ultTimer = 180; // 3초(180프레임) 전부터 바닥이 빨강색으로 바뀌어요!
          hiddenBoss.meleeCooldown = 180;
          alertMessage = '⚠️ 크리스탈 기사가 검을 바닥에 꽂았어요! 점프하세요!';
          alertTimer = 90;
        } else if (isColliding(cat, hiddenBoss, -18)) {
          hiddenBoss.meleeCooldown = 55;
          if (!godMode) {
            playerHp -= 10;
            playSplashSound();
            if (playerHp <= 0) {
              triggerRestart('⚔️ 크리스탈 기사의 검에 쓰러졌어요!');
              return;
            }
          }
        }
      }
    }
  }

  // 히든 보스방 포탈 -> 다시 하기 / 히든보스 잡기 선택 화면!
  if (!isDowned && inHiddenBossRoom && bossPortal && isColliding(cat, bossPortal, 4)) {
    stopBgm();
    playClearSound();
    afterKnight = true;
    gameState = 'victory';
    screenVictory.classList.remove('hidden');
    return;
  }

  // 보석 복도: 몬스터 30마리를 다 잡으면 문이 열려요!
  if (inWitchCorridor) {
    const allDead = corridorMonsters.length > 0 && corridorMonsters.every((m) => !m.alive);
    if (allDead && !witchDoorOpened) {
      witchDoorOpened = true;
      playClearSound();
      alertMessage = '🚪 마녀의 방 문이 열렸어요!';
      alertTimer = 110;
    }
    if (witchDoorOpened && witchDoorOpenProgress < 1) {
      witchDoorOpenProgress = Math.min(1, witchDoorOpenProgress + 0.02);
    }
  }

  // 마녀의 방 업데이트 (체력 10000, 일반 50, 궁극기 500 + 5초 전 벽 생성!)
  if (inWitchRoom && witch.alive) {
    // 날지 않고 바닥을 걸어서 고양이를 향해 다가와요!
    witch.y = GROUND_Y - witch.height;
    const wDist = cat.x - witch.x;
    if (Math.abs(wDist) > 55) {
      witch.x += wDist > 0 ? 1.8 : -1.8;
    }
    // 피난 벽이 있을 때는 마녀가 벽을 관통하지 못해요!
    if (witch.ultWarnTimer > 0 && witch.x < witchWall.x + witchWall.width) {
      witch.x = witchWall.x + witchWall.width;
    }

    witch.attackTimer--;
    if (witch.attackTimer <= 0) {
      witch.attackTimer = 55;
      const dx = cat.x + cat.width / 2 - (witch.x + witch.width / 2);
      const dy = cat.y + cat.height / 2 - (witch.y + witch.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      bossProjectiles.push({
        x: witch.x + witch.width / 2,
        y: witch.y + witch.height / 2,
        vx: (dx / dist) * 5.8,
        vy: (dy / dist) * 5.8,
        width: 18,
        height: 18,
      });
    }

    if (witch.ultWarnTimer > 0) {
      witch.ultWarnTimer--;
      if (witch.ultWarnTimer === 0) {
        witch.ultFlashTimer = 25;
        playLightningSound();
        // 벽 뒤에 숨어있으면 데미지를 안 입어요!
        if (!godMode && cat.x + cat.width > witchWall.x + witchWall.width) {
          playerHp -= 500;
          if (playerHp <= 0) {
            triggerRestart('🧙‍♀️ 마녀의 전체 공격(500)에 쓰러졌어요! 벽 뒤로 숨으세요!');
            return;
          }
        }
      }
    } else {
      witch.eventTimer--;
      if (witch.eventTimer <= 0) {
        witch.eventTimer = 420;
        witch.ultWarnTimer = 300; // 5초(300프레임) 전에 벽이 나와요!
        alertMessage = '🧱 5초 뒤 마녀의 전체 공격(500)! 벽 뒤로 숨으세요!';
        alertTimer = 120;
      }
    }
    if (witch.ultFlashTimer > 0) witch.ultFlashTimer--;
  }

  // 마녀의 방 포탈 -> 다시 하기 / 최종보스 잡기 선택 화면!
  if (!isDowned && inWitchRoom && bossPortal && isColliding(cat, bossPortal, 4)) {
    stopBgm();
    playClearSound();
    afterWitch = true;
    btnHiddenBoss.textContent = '최종보스 잡기 🐉';
    gameState = 'victory';
    screenVictory.classList.remove('hidden');
    return;
  }

  // 드래곤 복도: 몬스터 50마리를 다 잡으면 문이 열려요!
  if (inDragonCorridor) {
    const allDead = corridorMonsters.length > 0 && corridorMonsters.every((m) => !m.alive);
    if (allDead && !dragonDoorOpened) {
      dragonDoorOpened = true;
      playClearSound();
      alertMessage = '🚪 최종 보스: 우주 크리스탈 드래곤의 방이 열렸어요!';
      alertTimer = 120;
    }
    if (dragonDoorOpened && dragonDoorOpenProgress < 1) {
      dragonDoorOpenProgress = Math.min(1, dragonDoorOpenProgress + 0.02);
    }
  }

  // 최종 보스: 우주 크리스탈 드래곤 업데이트!
  if (inDragonRoom && dragon.alive) {
    // 기본적으로 운석이 계속 내려요 (수량 대폭 증가!)
    if (frameCount % 12 === 0) {
      for (let m = 0; m < 4; m++) {
        raindrops.push({
          x: cameraX + Math.random() * VIEW_WIDTH,
          y: -30 - m * 25,
          width: 24,
          height: 24,
          speed: 6.5 + Math.random() * 2.5,
          isBig: false,
        });
      }
    }

    // 체력 10000 이하일 때 마왕 4마리 소환 + 10초 뒤부터 초당 10 회복!
    if (dragon.hp <= 10000 && !dragon.demonsSummoned) {
      dragon.demonsSummoned = true;
      for (let d = 0; d < 4; d++) {
        dragonDemons.push({ x: 500 + d * 180, y: GROUND_Y - 110, width: 70, height: 100, vx: d % 2 === 0 ? 1.8 : -1.8, hp: 1000, maxHp: 1000, alive: true, attackTimer: 30 + d * 15 });
      }
      dragon.demonHealDelay = 600; // 10초(600프레임) 뒤부터 회복 시작
      alertMessage = '😈 드래곤이 마왕 4마리를 소환했어요!';
      alertTimer = 120;
    }
    if (dragon.demonsSummoned && dragonDemons.some((d) => d.alive)) {
      for (const d of dragonDemons) {
        if (!d.alive) continue;
        d.x += d.vx;
        if (d.x < 380 || d.x > 1240) d.vx *= -1;
        d.attackTimer--;
        if (d.attackTimer <= 0) {
          d.attackTimer = 65;
          const dx = cat.x + cat.width / 2 - (d.x + d.width / 2);
          const dy = cat.y + cat.height / 2 - (d.y + d.height / 2);
          const dist = Math.hypot(dx, dy) || 1;
          bossProjectiles.push({
            x: d.x + d.width / 2,
            y: d.y + d.height / 2,
            vx: (dx / dist) * 4.8,
            vy: (dy / dist) * 4.8,
            width: 16,
            height: 16,
            dmg: 100, // 소환된 마왕 데미지 100!
          });
        }
      }
      if (dragon.demonHealDelay > 0) {
        dragon.demonHealDelay--;
      } else if (frameCount % 60 === 0) {
        dragon.hp = Math.min(dragon.maxHp, dragon.hp + 10);
      }
    }

    // 궁극기: 세인트 드래곤 모드 '이니보러스(Ignivorus)' H기술 (Supernova 초신성 응축 -> 대폭발 10000!)
    if (dragon.ultState === 'rising') {
      const hoverY = GROUND_Y - dragon.height - 26;
      dragon.y += (hoverY - dragon.y) * 0.14;
      dragon.meleeAnim = 0;
      dragon.ultTimer--;
      if (dragon.ultTimer <= 0) {
        dragon.ultState = 'none';
        dragon.y = GROUND_Y - dragon.height;
        dragon.ultFlashTimer = 55;
        dragon.supernovaX = dragon.x + dragon.width / 2;
        dragon.supernovaY = GROUND_Y - 135;
        playLightningSound();
        if (!isDowned && !godMode && cat.x + cat.width > dragonShield.x + dragonShield.width) {
          playerHp -= 10000;
          if (playerHp <= 0) {
            triggerRestart('🔥 드래곤의 초신성(Supernova) 폭발(10000)에 쓰러졌어요! 방어막 뒤로 숨으세요!');
            return;
          }
        }
      }
    } else {
      dragon.y += (GROUND_Y - dragon.height - dragon.y) * 0.25;

      // 가장 가까운 살아있는 플레이어를 추적해 다가와서 근접 공격!
      const dragonCx = dragon.x + dragon.width / 2;
      const livingTargets = [];
      if (!isDowned) {
        livingTargets.push({ x: cat.x + cat.width / 2, y: cat.y + cat.height / 2 });
      }
      if (window.MP && MP.isActive() && typeof MP.getLivingRemotePlayers === 'function') {
        for (const rp of MP.getLivingRemotePlayers()) {
          livingTargets.push({ x: rp.x + cat.width / 2, y: rp.y + cat.height / 2 });
        }
      }
      let targetPos = livingTargets[0] || { x: cat.x + cat.width / 2, y: cat.y + cat.height / 2 };
      let bestDist = Math.abs(targetPos.x - dragonCx);
      for (let tIdx = 1; tIdx < livingTargets.length; tIdx++) {
        const d = Math.abs(livingTargets[tIdx].x - dragonCx);
        if (d < bestDist) {
          bestDist = d;
          targetPos = livingTargets[tIdx];
        }
      }

      const dxToTarget = targetPos.x - dragonCx;
      if (!dragon.meleeAnim || dragon.meleeAnim <= 0) {
        if (Math.abs(dxToTarget) > 12) {
          dragon.faceDir = dxToTarget > 0 ? -1 : 1; // 1: 왼쪽 바라봄(기본), -1: 오른쪽 바라봄
        }
        // 플레이어에게 직접 걸어와요!
        if (Math.abs(dxToTarget) > 155) {
          const chaseSpeed = 3.1;
          dragon.x += Math.sign(dxToTarget) * chaseSpeed;
          dragon.x = Math.max(110, Math.min(1240, dragon.x));
        }
      }

      // 근접 공격 모션 진행 & 타격 판정
      if (dragon.meleeAnim > 0) {
        dragon.meleeAnim--;
        if (dragon.meleeAnim === 16) {
          playJumpSound();
          const frontSign = dragon.faceDir === -1 ? 1 : -1; // 공격 방향 (-1: 왼쪽, +1: 오른쪽)
          const strikeBox = {
            x: frontSign < 0 ? dragonCx - 235 : dragonCx - 20,
            y: GROUND_Y - 210,
            width: 255,
            height: 210,
          };
          if (
            !isDowned &&
            !godMode &&
            invincibleTimer === 0 &&
            respawnInvincibleTimer === 0 &&
            isColliding(cat, strikeBox, 0)
          ) {
            playerHp -= 3000;
            playSplashSound();
            if (playerHp <= 0) {
              triggerRestart('🐉 드래곤의 근접 발톱·물기 강타(3000)에 쓰러졌어요!');
              return;
            }
          }
        }
      } else {
        if (dragon.meleeCooldown > 0) dragon.meleeCooldown--;
        if (Math.abs(dxToTarget) <= 205 && dragon.meleeCooldown <= 0) {
          dragon.meleeAnim = 28; // 근접 물기 + 발톱 내려치기 모션 시작!
          dragon.meleeCooldown = 85;
        }
      }

      // 원거리 화염 브레스 탄 (근접 모션 중이 아닐 때)
      dragon.breathTimer--;
      if (dragon.breathTimer <= 0 && (!dragon.meleeAnim || dragon.meleeAnim <= 0)) {
        dragon.breathTimer = 85;
        const headOffsetX = (dragon.faceDir === -1 ? 1 : -1) * 90;
        const shootOriginX = dragonCx + headOffsetX;
        const shootOriginY = dragon.y + 45;
        const dx = targetPos.x - shootOriginX;
        const dy = targetPos.y - shootOriginY;
        const dist = Math.hypot(dx, dy) || 1;
        bossProjectiles.push({
          x: shootOriginX,
          y: shootOriginY,
          vx: (dx / dist) * 6.5,
          vy: (dy / dist) * 6.5,
          width: 24,
          height: 24,
        });
      }

      // 궁극기는 더 가끔씩 사용! (약 19초 = 1140프레임 간격)
      dragon.eventTimer--;
      if (dragon.eventTimer <= 0 && (!dragon.meleeAnim || dragon.meleeAnim <= 0)) {
        dragon.eventTimer = 1140;
        dragon.ultState = 'rising';
        dragon.ultTimer = 180; // 3초(180프레임) 초신성 에너지 응축 + 방어막 생성!
        alertMessage = '🔥 이니보러스 초신성(Supernova) 응축! 3초 뒤 대폭발! 방어막 뒤로!';
        alertTimer = 130;
      }
    }
    if (dragon.ultFlashTimer > 0) dragon.ultFlashTimer--;
  }

  // 드래곤 방 포탈 클리어! (다시 하기 / 엔딩 보기 버튼 표시)
  if (!isDowned && inDragonRoom && bossPortal && isColliding(cat, bossPortal, 4)) {
    stopBgm();
    playClearSound();
    btnHiddenBoss.classList.add('hidden');
    btnEnding.classList.remove('hidden');
    gameState = 'victory';
    screenVictory.classList.remove('hidden');
    return;
  }

  // 5. 오른쪽 고양이 집(또는 마왕성 / 복도 끝 / 프리즘 성 / 보석 복도 / 드래곤 복도) 도착 확인
  const goalX = (inBossRoom || inHiddenBossRoom || inWitchRoom || inDragonRoom) ? 99999 : inDragonCorridor ? 7000 - 150 : inWitchCorridor ? 4600 - 150 : inPrismCorridor ? 3400 - 150 : inCastleCorridor ? 2800 - 150 : houseX;
  if (gameState === 'playing' && cat.x + cat.width >= goalX + 20) {
    if ((inPrismCorridor && !prismDoorOpened) || (inWitchCorridor && !witchDoorOpened) || (inDragonCorridor && !dragonDoorOpened)) {
      // 몬스터를 다 잡아야 문이 열려요!
    } else {
      stopBgm();
      playClearSound();
      if (inDragonCorridor) {
        inDragonCorridor = false;
        inDragonRoom = true;
        playerHp = DIFFICULTY_SETTINGS[selectedDifficulty].dragonMaxHp;
        bossProjectiles = [];
        raindrops = [];
        cat.x = 80;
        cat.y = GROUND_Y - cat.height;
        cameraX = 0;
        updateHUD();
        startBgm();
      } else if (inWitchCorridor) {
        inWitchCorridor = false;
        inWitchRoom = true;
        playerHp = 1000;
        bossProjectiles = [];
        cat.x = 80;
        cat.y = GROUND_Y - cat.height;
        cameraX = 0;
        updateHUD();
        startBgm();
      } else if (inPrismCorridor) {
        // 프리즘 성 문을 통과하면 크리스탈 기사 히든 보스방으로!
        inPrismCorridor = false;
        inHiddenBossRoom = true;
        playerHp = 100;
        cat.x = 80;
        cat.y = GROUND_Y - cat.height;
        cameraX = 0;
        updateHUD();
        startBgm();
      } else if (stage.isPrismCity && !inPrismCorridor) {
        enteringPrismTimer = 90;
      } else if (inCastleCorridor) {
        // 복도 끝 마왕의 방 입구로 들어가면 마왕의 방으로!
        inCastleCorridor = false;
        inBossRoom = true;
        cat.x = 80;
        cat.y = GROUND_Y - cat.height;
        cameraX = 0;
        updateHUD();
        startBgm();
      } else if (stage.isDemonCastle && !inCastleCorridor) {
        enteringCastleTimer = 90; // 1.5초 동안 화면이 검은색으로 바뀌며 마왕성 안으로 들어가요!
      } else if (currentStage < 10) {
        if (gameState === 'waiting_clear') {
          // 이미 도착해서 다른 플레이어를 관전 중이면 중복 실행하지 않아요!
        } else if (window.MP && MP.isActive()) {
          gameState = 'waiting_clear';
          screenClear.classList.add('hidden');
          MP.sendStageClear(currentStage);
        } else {
          gameState = 'clear';
          clearTitle.textContent = `🎉 ${currentStage}스테이지 성공!`;
          clearDesc.textContent =
            currentStage === 3
              ? '이제 4스테이지: 지옥 버전으로 출발할까요? 😈🔥'
              : currentStage === 6
                ? '이제 마지막 7스테이지: 우주 버전으로 출발할까요? 🚀🌌'
                : `${currentStage + 1}스테이지로 넘어가 볼까요?`;
          btnNext.classList.remove('hidden');
          screenClear.classList.remove('hidden');
        }
      } else {
        gameState = 'victory';
        screenVictory.classList.remove('hidden');
      }
    }
  }
  // 멀티플레이 보스전 E키 3초 팀원 부활 처리
  if (window.MP && MP.isActive()) {
    if (isInAnyBossRoom() && !isDowned && keys.revive) {
      const target = MP.findNearestDownedPlayer(cat.x, cat.y, 80);
      if (target) {
        if (reviveTargetId !== target.id) {
          reviveTargetId = target.id;
          reviveStartMs = Date.now();
          lastReviveSentAt = 0;
        }
        const now = Date.now();
        const progress = Math.min(1, (now - reviveStartMs) / 3000);
        if (now - lastReviveSentAt >= 75 || progress >= 1) {
          lastReviveSentAt = now;
          MP.sendReviveProgress(target.id, progress);
        }
        if (progress >= 1) {
          MP.sendRevivePlayer(target.id);
          reviveTargetId = null;
          reviveStartMs = 0;
        }
      } else {
        cancelMyReviveHold();
      }
    } else if (reviveTargetId) {
      cancelMyReviveHold();
    }

    MP.sendPlayerState({
      x: cat.x,
      y: cat.y,
      facing: cat.facing || 1,
      walkAnim: cat.walkAnim || 0,
      invincibleTimer: typeof invincibleTimer !== 'undefined' ? invincibleTimer : 0,
      respawnInvincible: respawnInvincibleTimer > 0,
      isCleared: gameState === 'waiting_clear' || gameState === 'clear',
      isDowned,
      inBossFight: isInAnyBossRoom(),
      job: playerJob,
      slashTimer,
      meleeSlashEffect,
      projectiles: playerProjectiles.slice(0, 15).map((p) => ({
        x: Math.round(p.x),
        y: Math.round(p.y),
        width: p.width,
        height: p.height,
        vx: p.vx,
        isArrow: Boolean(p.isArrow),
        isUlt: Boolean(p.isUlt),
      })),
    });

    // 복도 몬스터 & 보스 HP/사망 상태 변경 시 동기화
    const deadCorridor = [];
    for (let i = 0; i < corridorMonsters.length; i++) {
      if (!corridorMonsters[i].alive) deadCorridor.push(i);
    }
    const enemySig = `${deadCorridor.join(',')}|${boss.hp}|${hiddenBoss.hp}|${witch.hp}|${dragon.hp}`;
    if (window._lastEnemySig !== enemySig) {
      window._lastEnemySig = enemySig;
      MP.sendEnemySync({
        deadCorridor,
        bossHp: boss.hp,
        hiddenBossHp: hiddenBoss.hp,
        witchHp: witch.hp,
        dragonHp: dragon.hp,
      });
    }
  }
}

// 충돌 판정 (여유 공간을 두어 억울하게 맞지 않게 해요)
function isColliding(a, b, padding = 0) {
  return (
    a.x + padding < b.x + b.width &&
    a.x + a.width - padding > b.x &&
    a.y + padding < b.y + b.height &&
    a.y + a.height - padding > b.y
  );
}

function draw() {
  const stage = STAGE_CONFIGS[currentStage];

  // 하늘 배경
  const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  skyGrad.addColorStop(0, stage.skyTop);
  skyGrad.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // 우주 스테이지 반짝이는 별 + 은하 배경 (마왕성 복도/방 안에서는 안 그려요!)
  if (stage.isSpace && !inCastleCorridor && !inBossRoom) {
    // 은하수 (부드러운 대각선 빛)
    ctx.save();
    ctx.translate(VIEW_WIDTH * 0.5, VIEW_HEIGHT * 0.35);
    ctx.rotate(-0.25);
    const galaxyGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 320);
    galaxyGrad.addColorStop(0, 'rgba(168, 85, 247, 0.28)');
    galaxyGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
    galaxyGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = galaxyGrad;
    ctx.scale(2.2, 0.55);
    ctx.beginPath();
    ctx.arc(0, 0, 300, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    for (let s = 0; s < 45; s++) {
      const sx = (s * 173 + frameCount * 0.2) % VIEW_WIDTH;
      const sy = (s * 97) % (GROUND_Y - 40);
      const sr = (s % 3) + 1;
      ctx.fillRect(sx, sy, sr, sr);
    }
  }

  ctx.save();
  ctx.translate(-cameraX, 0);

  // 배경 구름 (우주 스테이지에서는 구름을 빼요!)
  if (!stage.isSpace) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (const cloud of clouds) {
      ctx.save();
      ctx.translate(cloud.x, cloud.y);
      ctx.scale(cloud.scale, cloud.scale);
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.arc(32, -10, 42, 0, Math.PI * 2);
      ctx.arc(68, 3, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 나무 또는 지옥 바위 그리기
  for (const tree of trees) {
    if (tree.state === 'gone') continue;

    if (stage.isHell) {
      if (tree.state === 'burning') {
        // 바위가 부서지는 모션! (조각들이 사방으로 튕겨 나가며 사라져요)
        const progress = 1 - tree.burnTimer / 45;
        const alpha = Math.max(0, 1 - progress);
        ctx.save();
        ctx.globalAlpha = alpha;
        const pieces = [
          { vx: -55, vy: -45, size: 18, rot: -1.5 },
          { vx: 50, vy: -50, size: 16, rot: 1.8 },
          { vx: -25, vy: -75, size: 14, rot: -2.2 },
          { vx: 28, vy: -65, size: 15, rot: 2.0 },
          { vx: 0, vy: -35, size: 20, rot: 0.8 },
        ];
        for (const p of pieces) {
          const px = tree.x + p.vx * progress;
          const py = GROUND_Y - 50 + p.vy * progress + 90 * progress * progress;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(p.rot * progress);
          ctx.fillStyle = '#78716c';
          ctx.beginPath();
          ctx.moveTo(-p.size, 0);
          ctx.lineTo(-p.size * 0.4, -p.size * 0.8);
          ctx.lineTo(p.size * 0.7, -p.size * 0.5);
          ctx.lineTo(p.size * 0.5, p.size * 0.6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
        continue;
      }

      // 지옥 버전: 불덩어리를 막아주는 큰 바위!
      ctx.fillStyle = '#57534e';
      ctx.beginPath();
      ctx.moveTo(tree.x - 48, GROUND_Y);
      ctx.lineTo(tree.x - 36, GROUND_Y - tree.trunkHeight - 20);
      ctx.lineTo(tree.x, GROUND_Y - tree.trunkHeight - 38);
      ctx.lineTo(tree.x + 38, GROUND_Y - tree.trunkHeight - 18);
      ctx.lineTo(tree.x + 48, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#78716c';
      ctx.beginPath();
      ctx.moveTo(tree.x - 24, GROUND_Y - 10);
      ctx.lineTo(tree.x - 16, GROUND_Y - tree.trunkHeight - 12);
      ctx.lineTo(tree.x + 12, GROUND_Y - tree.trunkHeight - 24);
      ctx.lineTo(tree.x + 22, GROUND_Y - 10);
      ctx.closePath();
      ctx.fill();
      continue;
    }

    // 나무 기둥
    ctx.fillStyle = tree.state === 'burning' ? '#7c2d12' : '#78350f';
    ctx.fillRect(tree.x - 10, GROUND_Y - tree.trunkHeight, 20, tree.trunkHeight);

    // 나뭇잎 (동그라미마다 따로 그려서 깨지지 않게 해요)
    ctx.fillStyle = tree.state === 'burning' ? '#ea580c' : '#15803d';
    const leaves = [
      { dx: 0, dy: -10, r: 36 },
      { dx: -24, dy: 6, r: 26 },
      { dx: 24, dy: 6, r: 26 },
    ];
    for (const leaf of leaves) {
      ctx.beginPath();
      ctx.arc(tree.x + leaf.dx, GROUND_Y - tree.trunkHeight + leaf.dy, leaf.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 불타는 효과
    if (tree.state === 'burning') {
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔥', tree.x, GROUND_Y - tree.trunkHeight + Math.sin(frameCount * 0.5) * 6);
    }
  }

  // 바닥 (잔디 + 흙 / 지옥 버전 / 우주 버전)
  ctx.fillStyle = stage.isSpace ? '#312e81' : stage.isHell ? '#450a0a' : '#3f6212';
  ctx.fillRect(0, GROUND_Y, stage.worldWidth, 16);
  ctx.fillStyle = stage.isSpace ? '#0f172a' : stage.isHell ? '#1c1917' : '#451a03';
  ctx.fillRect(0, GROUND_Y + 16, stage.worldWidth, VIEW_HEIGHT - GROUND_Y);

  // 물웅덩이 / 용암 웅덩이 / 우주괴물 그리기
  for (const puddle of puddles) {
    if (stage.isSpace) {
      // 7스테이지: 우주괴물!
      const mx = puddle.x + puddle.width / 2;
      const my = GROUND_Y;
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(mx, my - 4, puddle.width / 2, 16, 0, Math.PI, 0, false);
      ctx.fill();
      // 우주괴물 눈 3개
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mx - 14, my - 10, 5, 0, Math.PI * 2);
      ctx.arc(mx, my - 13, 5, 0, Math.PI * 2);
      ctx.arc(mx + 14, my - 10, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(mx - 14, my - 10, 2, 0, Math.PI * 2);
      ctx.arc(mx, my - 13, 2, 0, Math.PI * 2);
      ctx.arc(mx + 14, my - 10, 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }

    ctx.fillStyle = stage.isHell ? '#ef4444' : '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(
      puddle.x + puddle.width / 2,
      GROUND_Y + 4,
      puddle.width / 2,
      9,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.fillStyle = stage.isHell ? '#fde047' : 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(
      puddle.x + puddle.width / 2 - puddle.width * 0.15,
      GROUND_Y + 2,
      puddle.width * 0.2,
      3,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // 마왕성 복도 내부 배경 (돌벽, 기둥, 횃불, 붉은 카펫!)
  if (inCastleCorridor) {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(0, 0, 2800, GROUND_Y);

    for (let px = 80; px < 2800; px += 220) {
      // 돌기둥
      ctx.fillStyle = '#292524';
      ctx.fillRect(px, 40, 44, GROUND_Y - 40);
      // 벽 횃불
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px + 100, 180, 8, 28);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(px + 104, 174 + Math.sin(frameCount * 0.3 + px) * 2, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(px + 104, 176, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 붉은 카펫 바닥
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, GROUND_Y, 2800, 16);
    ctx.fillStyle = '#090209';
    ctx.fillRect(0, GROUND_Y + 16, 2800, VIEW_HEIGHT - GROUND_Y);
  }

  // 마왕의 방 내부 배경 + 마왕 + 포탈
  if (inBossRoom) {
    ctx.fillStyle = '#180518';
    ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
    ctx.fillStyle = '#4c0519';
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 16);
    ctx.fillStyle = '#090209';
    ctx.fillRect(0, GROUND_Y + 16, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);

    // 전체 공격과 일반 공격을 막아주는 단단한 벽 그리기
    ctx.fillStyle = '#57534e';
    ctx.fillRect(bossWall.x, bossWall.y, bossWall.width, bossWall.height);
    ctx.strokeStyle = '#a8a29e';
    ctx.lineWidth = 3;
    ctx.strokeRect(bossWall.x, bossWall.y, bossWall.width, bossWall.height);

    // 마왕 전체 공격 경고 (공격 구역 색이 3초 동안 붉게 반짝여요!)
    if (bossUltWarnTimer > 0) {
      const warnAlpha = 0.18 + Math.abs(Math.sin(frameCount * 0.18)) * 0.22;
      ctx.fillStyle = `rgba(239, 68, 68, ${warnAlpha})`;
      ctx.fillRect(bossWall.x + bossWall.width, 0, VIEW_WIDTH, GROUND_Y);
    }

    // 마왕 전체 공격 번쩍임 효과
    if (bossUltFlashTimer > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${bossUltFlashTimer / 35})`;
      ctx.fillRect(bossWall.x + bossWall.width, 0, VIEW_WIDTH, GROUND_Y);
    }

    if (boss.alive) {
      drawDemonKing(boss);
    }
    // 회복 아이템 그리기
    if (healItem) {
      const bobY = Math.sin(frameCount * 0.12) * 5;
      ctx.save();
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💖', healItem.x + 14, healItem.y + 14 + bobY);
      ctx.restore();
    }
    // 마왕의 마법 구체 그리기
    for (const p of bossProjectiles) {
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(p.x + 9, p.y + 9, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x + 9, p.y + 9, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // 마왕의 방 블랙홀 그리기
    if (blackHoleActiveTimer > 0) {
      ctx.save();
      ctx.translate(95, GROUND_Y - 160);
      ctx.rotate(frameCount * 0.12);
      ctx.fillStyle = '#000000';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (bossPortal) {
      // 승리 포탈!
      ctx.save();
      ctx.translate(bossPortal.x + 30, bossPortal.y + 55);
      ctx.rotate(frameCount * 0.08);
      ctx.strokeStyle = '#38bdf8';
      ctx.shadowColor = '#7dd3fc';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 프리즘 시티 보석과 크리스탈 배경
  if (stage.isPrismCity) {
    for (let g = 0; g < 22; g++) {
      const gx = (g * 190 + 40) % VIEW_WIDTH;
      const gy = 50 + (g * 73) % (GROUND_Y - 120);
      ctx.fillStyle = g % 2 === 0 ? 'rgba(56, 189, 248, 0.35)' : 'rgba(236, 72, 153, 0.35)';
      ctx.beginPath();
      ctx.moveTo(gx, gy - 12);
      ctx.lineTo(gx + 10, gy);
      ctx.lineTo(gx, gy + 12);
      ctx.lineTo(gx - 10, gy);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 히든 보스방 (크리스탈 기사) 배경
  if (inHiddenBossRoom) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
    // 기사가 궁극기(slam_down)를 쓸 때 바닥이 빨강색으로 바뀌어요!
    ctx.fillStyle = hiddenBoss.ultState === 'slam_down' ? '#ef4444' : '#38bdf8';
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 16);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, GROUND_Y + 16, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
    if (hiddenBoss.alive) drawCrystalKnight(hiddenBoss);
    if (bossPortal) {
      ctx.save();
      ctx.translate(bossPortal.x + 30, bossPortal.y + 55);
      ctx.rotate(frameCount * 0.08);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 프리즘 성 내부 배경
  if (inPrismCorridor) {
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 0, 3400, GROUND_Y);
    for (let px = 80; px < 3400; px += 220) {
      ctx.fillStyle = `hsl(${(px * 0.2 + frameCount) % 360}, 70%, 35%)`;
      ctx.fillRect(px, 30, 36, GROUND_Y - 30);
    }
    ctx.fillStyle = '#be185d';
    ctx.fillRect(0, GROUND_Y, 3400, 16);
    ctx.fillStyle = '#090209';
    ctx.fillRect(0, GROUND_Y + 16, 3400, VIEW_HEIGHT - GROUND_Y);
  }

  // 보석 많은 복도 (몬스터 30마리)
  if (inWitchCorridor) {
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 0, 4600, GROUND_Y);
    for (let gx = 60; gx < 4600; gx += 110) {
      ctx.fillStyle = gx % 220 === 0 ? 'rgba(56, 189, 248, 0.45)' : 'rgba(236, 72, 153, 0.45)';
      ctx.beginPath();
      ctx.moveTo(gx, 120);
      ctx.lineTo(gx + 16, 145);
      ctx.lineTo(gx, 170);
      ctx.lineTo(gx - 16, 145);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(0, GROUND_Y, 4600, 16);
    ctx.fillStyle = '#090209';
    ctx.fillRect(0, GROUND_Y + 16, 4600, VIEW_HEIGHT - GROUND_Y);
  }

  // 마녀의 방 배경 + 마녀 + 5초 전 벽 + 포탈
  if (inWitchRoom) {
    ctx.fillStyle = '#1e052b';
    ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
    ctx.fillStyle = '#9333ea';
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 16);
    ctx.fillStyle = '#090209';
    ctx.fillRect(0, GROUND_Y + 16, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);

    // 5초 전 피난 벽!
    if (witch.ultWarnTimer > 0) {
      ctx.fillStyle = '#57534e';
      ctx.fillRect(witchWall.x, witchWall.y, witchWall.width, witchWall.height);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.strokeRect(witchWall.x, witchWall.y, witchWall.width, witchWall.height);
    }
    if (witch.ultFlashTimer > 0) {
      ctx.fillStyle = `rgba(168, 85, 247, ${witch.ultFlashTimer / 30})`;
      ctx.fillRect(witchWall.x + witchWall.width, 0, VIEW_WIDTH, GROUND_Y);
    }
    if (witch.alive) drawWitch(witch);
    for (const p of bossProjectiles) {
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(p.x + 9, p.y + 9, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    if (bossPortal) {
      ctx.save();
      ctx.translate(bossPortal.x + 30, bossPortal.y + 55);
      ctx.rotate(frameCount * 0.08);
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 드래곤 복도 (화려한 우주 크리스탈 복도 + 몬스터 50마리)
  if (inDragonCorridor) {
    const corrGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    corrGrad.addColorStop(0, '#020617');
    corrGrad.addColorStop(0.5, '#1e1b4b');
    corrGrad.addColorStop(1, '#4c1d95');
    ctx.fillStyle = corrGrad;
    ctx.fillRect(0, 0, 7000, GROUND_Y);

    // 반짝이는 별과 화려한 크리스탈 기둥 + 떠다니는 보석들!
    for (let cx = 70; cx < 7000; cx += 130) {
      // 빛나는 크리스탈 기둥
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.fillRect(cx - 12, 20, 24, GROUND_Y - 20);

      // 떠다니는 큰 보석
      const bob = Math.sin(frameCount * 0.06 + cx) * 8;
      ctx.fillStyle = cx % 260 === 0 ? 'rgba(56, 189, 248, 0.65)' : 'rgba(236, 72, 153, 0.65)';
      ctx.beginPath();
      ctx.moveTo(cx, 85 + bob);
      ctx.lineTo(cx + 22, 130 + bob);
      ctx.lineTo(cx, 175 + bob);
      ctx.lineTo(cx - 22, 130 + bob);
      ctx.closePath();
      ctx.fill();

      // 작은 별들
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx + 45, 50 + (cx % 70), 3, 3);
      ctx.fillRect(cx - 40, 190 + (cx % 50), 3, 3);
    }
    ctx.fillStyle = '#fde047';
    ctx.fillRect(0, GROUND_Y - 2, 7000, 3);
    ctx.fillStyle = '#6366f1';
    ctx.fillRect(0, GROUND_Y, 7000, 16);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, GROUND_Y + 16, 7000, VIEW_HEIGHT - GROUND_Y);
  }

  // 최종 보스: 우주 크리스탈 드래곤 방!
  if (inDragonRoom) {
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, 1400, GROUND_Y);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, GROUND_Y, 1400, 16);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, GROUND_Y + 16, 1400, VIEW_HEIGHT - GROUND_Y);

    const ultChargeT = dragon.ultState === 'rising' ? Math.max(0, Math.min(1, (180 - dragon.ultTimer) / 180)) : 0;
    const supernovaFade = dragon.ultFlashTimer > 0 ? dragon.ultFlashTimer / 55 : 0;

    ctx.save();
    if (supernovaFade > 0) {
      const shakeAmp = 14 * supernovaFade;
      ctx.translate(
        Math.sin(frameCount * 2.7) * shakeAmp,
        Math.cos(frameCount * 3.1) * shakeAmp * 0.7
      );
    }

    // 초신성 응축 중 배경 붉은 열기 암전 + 마그마 균열
    if (ultChargeT > 0) {
      ctx.fillStyle = `rgba(69, 10, 10, ${0.38 * ultChargeT})`;
      ctx.fillRect(0, 0, 1400, GROUND_Y);

      const coreX = dragon.x + dragon.width / 2;
      const coreY = dragon.y + dragon.height / 2 - 45;

      // 바닥 마그마 균열 열기
      const floorGlow = ctx.createRadialGradient(coreX, GROUND_Y, 10, coreX, GROUND_Y, 260 * ultChargeT + 40);
      floorGlow.addColorStop(0, `rgba(251, 191, 36, ${0.85 * ultChargeT})`);
      floorGlow.addColorStop(0.5, `rgba(239, 68, 68, ${0.5 * ultChargeT})`);
      floorGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = floorGlow;
      ctx.fillRect(coreX - 320, GROUND_Y - 18, 640, 34);

      // 사방에서 코어로 빨려 들어가는 초신성 화염 입자 & 수축 링!
      for (let r = 0; r < 3; r++) {
        const ringPhase = ((frameCount * 0.045 + r / 3) % 1);
        const ringRadius = (1 - ringPhase) * (260 - ultChargeT * 40) + 18;
        ctx.strokeStyle = r % 2 === 0 ? `rgba(253, 224, 71, ${ringPhase * 0.85})` : `rgba(249, 115, 22, ${ringPhase * 0.85})`;
        ctx.lineWidth = 3 + ultChargeT * 3;
        ctx.beginPath();
        ctx.arc(coreX, coreY, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = 0; k < 16; k++) {
        const ang = (Math.PI * 2 * k) / 16 + frameCount * 0.06;
        const pPhase = ((frameCount * 0.07 + k * 0.19) % 1);
        const distOut = (1 - pPhase) * 240 + 24;
        const distIn = Math.max(8, distOut - 38);
        ctx.strokeStyle = k % 2 === 0 ? '#fde047' : '#fb923c';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(coreX + Math.cos(ang) * distOut, coreY + Math.sin(ang) * distOut);
        ctx.lineTo(coreX + Math.cos(ang) * distIn, coreY + Math.sin(ang) * distIn);
        ctx.stroke();
      }

      // 3초 전 왼쪽 안전 방어막!
      ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.fillRect(dragonShield.x, dragonShield.y, dragonShield.width, dragonShield.height);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.strokeRect(dragonShield.x, dragonShield.y, dragonShield.width, dragonShield.height);
      ctx.fillStyle = '#e0f2fe';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🛡️ 방어막 안으로!', dragonShield.x + dragonShield.width / 2, dragonShield.y - 10);
    }

    if (dragon.alive) {
      dragon.deathAnim = 0;
      drawDragon(dragon);
    } else if (dragon.deathAnim === undefined || dragon.deathAnim < 90) {
      dragon.deathAnim = (dragon.deathAnim || 0) + 1;
      drawDragon(dragon);
    }

    // 초신성 응축 코어 구체 (드래곤 가슴 위에서 점점 커지는 미니 태양!)
    if (ultChargeT > 0) {
      const coreX = dragon.x + dragon.width / 2;
      const coreY = dragon.y + dragon.height / 2 - 45;
      const pulse = Math.sin(frameCount * 0.7) * 5;
      const coreR = 16 + ultChargeT * 56 + pulse;
      const coreGrad = ctx.createRadialGradient(coreX, coreY, 4, coreX, coreY, Math.max(10, coreR));
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.35, '#fef08a');
      coreGrad.addColorStop(0.7, '#f97316');
      coreGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(coreX, coreY, Math.max(10, coreR), 0, Math.PI * 2);
      ctx.fill();
    }

    // 이니보러스 H기술: Supernova (초신성 대폭발!) 연출
    if (dragon.ultFlashTimer > 0) {
      const boomT = (55 - dragon.ultFlashTimer) / 55;
      const shieldEdgeX = dragonShield.x + dragonShield.width;
      const sx = dragon.supernovaX || dragon.x + dragon.width / 2;
      const sy = dragon.supernovaY || GROUND_Y - 135;

      // 방어막 유지 표시
      ctx.fillStyle = 'rgba(56, 189, 248, 0.88)';
      ctx.fillRect(dragonShield.x, dragonShield.y, dragonShield.width, dragonShield.height);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.strokeRect(dragonShield.x, dragonShield.y, dragonShield.width, dragonShield.height);

      // 방어막 오른쪽 영역 전체를 덮는 초신성 태양 구체 + 충격파 + 마그마 기둥!
      ctx.save();
      ctx.beginPath();
      ctx.rect(shieldEdgeX, 0, 1400 - shieldEdgeX, GROUND_Y);
      ctx.clip();

      const maxR = 90 + boomT * 1350;
      const novaGrad = ctx.createRadialGradient(sx, sy, 10, sx, sy, maxR);
      novaGrad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, supernovaFade * 1.4)})`);
      novaGrad.addColorStop(0.25, `rgba(254, 240, 138, ${Math.min(1, supernovaFade * 1.25)})`);
      novaGrad.addColorStop(0.55, `rgba(249, 115, 22, ${supernovaFade * 0.95})`);
      novaGrad.addColorStop(0.82, `rgba(220, 38, 38, ${supernovaFade * 0.8})`);
      novaGrad.addColorStop(1, 'rgba(127, 29, 29, 0)');
      ctx.fillStyle = novaGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, maxR, 0, Math.PI * 2);
      ctx.fill();

      // 이중 초신성 충격파 고리
      for (const mult of [1.0, 0.68]) {
        ctx.strokeStyle = mult === 1.0 ? `rgba(254, 240, 138, ${supernovaFade})` : `rgba(255, 255, 255, ${supernovaFade})`;
        ctx.lineWidth = mult === 1.0 ? 10 * supernovaFade + 2 : 6 * supernovaFade + 2;
        ctx.beginPath();
        ctx.arc(sx, sy, maxR * mult, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 방사형 태양 플레어 광선 12줄기
      for (let ray = 0; ray < 12; ray++) {
        const ang = (Math.PI * 2 * ray) / 12 + boomT * 0.35;
        ctx.strokeStyle = `rgba(254, 249, 195, ${supernovaFade * 0.85})`;
        ctx.lineWidth = 8 * supernovaFade;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(ang) * 30, sy + Math.sin(ang) * 30);
        ctx.lineTo(sx + Math.cos(ang) * (maxR * 1.05), sy + Math.sin(ang) * (maxR * 1.05));
        ctx.stroke();
      }

      // 지면에서 솟구치는 마그마 화염 기둥들!
      for (let px = shieldEdgeX + 70; px < 1360; px += 145) {
        const pillarH = Math.sin(Math.min(Math.PI, boomT * Math.PI * 1.35)) * 280;
        if (pillarH > 10) {
          const pGrad = ctx.createLinearGradient(px, GROUND_Y - pillarH, px, GROUND_Y);
          pGrad.addColorStop(0, `rgba(254, 240, 138, ${supernovaFade})`);
          pGrad.addColorStop(0.5, `rgba(249, 115, 22, ${supernovaFade * 0.9})`);
          pGrad.addColorStop(1, `rgba(185, 28, 28, ${supernovaFade * 0.95})`);
          ctx.fillStyle = pGrad;
          ctx.beginPath();
          ctx.roundRect(px - 24, GROUND_Y - pillarH, 48, pillarH, 16);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    ctx.restore();
    for (const d of dragonDemons) {
      if (d.alive) drawDemonKing(d);
    }
    for (const p of bossProjectiles) {
      ctx.save();
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#f87171';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(p.x + 12, p.y + 12, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fecaca';
      ctx.beginPath();
      ctx.arc(p.x + 12, p.y + 12, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (bossPortal) {
      ctx.save();
      ctx.translate(bossPortal.x + 30, bossPortal.y + 55);
      ctx.rotate(frameCount * 0.08);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 오른쪽 끝 고양이 집 / 마왕성 / 프리즘 성 / 문 그리기
  if (inBossRoom || inHiddenBossRoom || inWitchRoom || inDragonRoom) {
    // 보스방에서는 집을 그리지 않아요
  } else if (inDragonCorridor) {
    const dx = 7000 - 150;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(dx, GROUND_Y - 130, 90, 130);
    const slide = dragonDoorOpenProgress * 42;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(dx - slide, GROUND_Y - 130, 45, 130);
    ctx.fillRect(dx + 45 + slide, GROUND_Y - 130, 45, 130);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(dragonDoorOpened ? '드래곤의 방 열림! ✨' : '몬스터 50마리를 잡으세요!', dx + 45, GROUND_Y - 142);
  } else if (inWitchCorridor) {
    const dx = 4600 - 150;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(dx, GROUND_Y - 130, 90, 130);
    const slide = witchDoorOpenProgress * 42;
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(dx - slide, GROUND_Y - 130, 45, 130);
    ctx.fillRect(dx + 45 + slide, GROUND_Y - 130, 45, 130);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(witchDoorOpened ? '마녀의 방 열림! ✨' : '몬스터 30마리를 잡으세요!', dx + 45, GROUND_Y - 142);
  } else if (inPrismCorridor) {
    // 몬스터 20마리 다 잡으면 열리는 애니메이션 문!
    const dx = 3400 - 150;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(dx, GROUND_Y - 130, 90, 130);
    const slide = prismDoorOpenProgress * 42;
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(dx - slide, GROUND_Y - 130, 45, 130);
    ctx.fillRect(dx + 45 + slide, GROUND_Y - 130, 45, 130);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(prismDoorOpened ? '문 열림! ✨' : '몬스터를 다 잡으세요!', dx + 45, GROUND_Y - 142);
  } else if (stage.isPrismCity) {
    drawPrismCastle(stage.worldWidth - 300, GROUND_Y);
  } else if (inCastleCorridor) {
    // 복도 끝 마왕의 방 입구!
    const dx = 2800 - 150;
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.roundRect(dx, GROUND_Y - 120, 80, 120, [40, 40, 0, 0]);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('마왕의 방 😈', dx + 40, GROUND_Y - 132);
  } else if (stage.isDemonCastle) {
    drawDemonCastle(stage.worldWidth - 220, GROUND_Y);
  } else {
    drawCatHouse(stage.worldWidth - 150, GROUND_Y);
  }

  // 번개 그리기 (3스테이지)
  for (const bolt of lightnings) {
    if (bolt.warnTimer > 0) {
      // 번개 / 거대 운석 치기 전 경고 표시
      const alpha = (Math.sin(frameCount * 0.4) + 1) * 0.2 + 0.15;
      ctx.fillStyle = stage.isSpace
        ? `rgba(168, 85, 247, ${alpha})` // 우주 거대 운석 경고: 보라색!
        : `rgba(250, 204, 21, ${alpha})`;
      ctx.fillRect(bolt.x, 0, bolt.width, GROUND_Y);

      ctx.fillStyle = stage.isSpace ? '#d8b4fe' : '#fde047';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(stage.isSpace ? '☄️' : '⚡', bolt.x + bolt.width / 2, 40);
    } else if (bolt.strikeTimer > 0) {
      const cx = bolt.x + bolt.width / 2;
      if (stage.isSpace) {
        // 7스테이지: 번개 대신 거대한 운석이 떨어져요!
        const progress = 1 - bolt.strikeTimer / 14;
        const my = progress * (GROUND_Y - 24);
        ctx.save();
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)';
        ctx.lineWidth = 22;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, Math.max(0, my - 120));
        ctx.lineTo(cx, my);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.arc(cx, my, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(cx - 6, my - 6, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // 실제 번개! (지옥: 빨간색, 지구: 노란색)
        ctx.save();
        ctx.strokeStyle = stage.isHell ? '#ef4444' : '#fde047';
        ctx.shadowColor = stage.isHell ? '#f87171' : '#fef08a';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx - 14, GROUND_Y * 0.25);
        ctx.lineTo(cx + 14, GROUND_Y * 0.45);
        ctx.lineTo(cx - 16, GROUND_Y * 0.72);
        ctx.lineTo(cx + 8, GROUND_Y);
        ctx.stroke();

        ctx.strokeStyle = stage.isHell ? '#fecaca' : '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // 빗방울 또는 불덩어리(큰 운석) 또는 회색 우주 운석/소행성 그리기
  for (const drop of raindrops) {
    if (inDragonRoom) {
      // 드래곤 방: 강렬한 빨간색 운석!
      ctx.save();
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#f87171';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(drop.x + 12, drop.y + 12, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(drop.x + 12, drop.y + 12, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (stage.isSpace) {
      if (drop.isBig) {
        // 큰 회색 운석!
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(drop.x + 14, drop.y + 14, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.arc(drop.x + 9, drop.y + 10, 3.5, 0, Math.PI * 2);
        ctx.arc(drop.x + 18, drop.y + 17, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // 작은 소행성!
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(drop.x + 5, drop.y + 5, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage.isHell) {
      if (drop.isBig) {
        // 큰 운석!
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(drop.x + 14, drop.y + 14, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(drop.x + 14, drop.y + 16, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(drop.x + 14, drop.y + 18, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // 기본 불덩어리
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(drop.x + 3, drop.y + 10, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(drop.x + 3, drop.y + 12, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.roundRect(drop.x, drop.y, drop.width, drop.height, 3);
      ctx.fill();
    }
  }

  // 큰 운석이 남긴 바닥 불길 또는 크레이터 그리기 (3초 지속)
  for (const fire of groundFires) {
    if (fire.isCrater) {
      // 7스테이지: 바닥 크레이터!
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(fire.x + fire.width / 2, GROUND_Y + 3, fire.width / 2 + 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(fire.x + fire.width / 2, GROUND_Y + 3, fire.width / 2 - 2, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }

    const flicker = Math.sin(frameCount * 0.5 + fire.x) * 4;
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(fire.x, GROUND_Y);
    ctx.lineTo(fire.x + fire.width * 0.25, GROUND_Y - 24 - flicker);
    ctx.lineTo(fire.x + fire.width * 0.5, GROUND_Y - 12);
    ctx.lineTo(fire.x + fire.width * 0.75, GROUND_Y - 28 + flicker);
    ctx.lineTo(fire.x + fire.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(fire.x + 6, GROUND_Y);
    ctx.lineTo(fire.x + fire.width * 0.5, GROUND_Y - 16 - flicker * 0.5);
    ctx.lineTo(fire.x + fire.width - 6, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  // 우산 / 철 고양이 갑옷 / 목성 아이템 그리기
  for (const item of umbrellaItems) {
    if (!item.collected) {
      const bobY = Math.sin(frameCount * 0.1) * 6;
      if (stage.isSpace) {
        drawJupiterItem(item.x + 17, item.y + 17 + bobY);
      } else if (stage.isHell) {
        drawArmorItem(item.x + 17, item.y + 17 + bobY);
      } else {
        drawUmbrella(item.x + 17, item.y + 17 + bobY, 1, 0);
      }
    }
  }

  // 날아가는 우산 / 갑옷 / 목성 그리기
  if (flyingUmbrella) {
    if (stage.isSpace) {
      drawJupiterItem(flyingUmbrella.x, flyingUmbrella.y, flyingUmbrella.angle);
    } else if (stage.isHell) {
      drawArmorItem(flyingUmbrella.x, flyingUmbrella.y, flyingUmbrella.angle);
    } else {
      drawUmbrella(flyingUmbrella.x, flyingUmbrella.y, 1, flyingUmbrella.angle);
    }
  }

  // 8스테이지 블랙홀 그리기 (현재 화면 안쪽에 등장!)
  if (stage.hasBlackHole && blackHoleActiveTimer > 0) {
    const bhX = cameraX + 110;
    const bhY = GROUND_Y - 170;
    ctx.save();
    ctx.translate(bhX, bhY);
    ctx.rotate(frameCount * 0.12);
    const bhGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 52);
    bhGrad.addColorStop(0, '#000000');
    bhGrad.addColorStop(0.55, '#581c87');
    bhGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = bhGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#d8b4fe';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 10스테이지 마왕성 복도 / 프리즘 성 / 보석 복도 / 드래곤 복도 몬스터 그리기
  if (inCastleCorridor || inPrismCorridor || inWitchCorridor || inDragonCorridor) {
    for (const m of corridorMonsters) {
      if (!m.alive) continue;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(m.x, m.y, m.width, m.height, 10);
      ctx.fill();
      // 몬스터 눈
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(m.x + 11, m.y + 13, 4, 0, Math.PI * 2);
      ctx.arc(m.x + 25, m.y + 13, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 고양이 그리기
  if (window.MP) {
    MP.drawRemotePlayers(ctx, cameraX, (rp) => {
      if (rp.prevInvincibleTimer > 0 && rp.invincibleTimer === 0 && !flyingUmbrella) {
        flyingUmbrella = {
          x: rp.x + cat.width / 2,
          y: rp.y - 10,
          vx: 3.5,
          vy: -6,
          angle: 0,
        };
      }
      const savedInv = invincibleTimer;
      const savedJob = playerJob;
      const savedSlash = slashTimer;
      const savedMelee = meleeSlashEffect;
      invincibleTimer = rp.invincibleTimer || 0;
      playerJob = rp.job || playerJob;
      slashTimer = rp.slashTimer || 0;
      meleeSlashEffect = rp.meleeSlashEffect || 0;
      try {
        drawCat(
          {
            x: rp.x,
            y: rp.y,
            width: cat.width,
            height: cat.height,
            facing: rp.facing,
            walkAnim: rp.walkAnim,
            customColor: rp.color,
            isDowned: rp.isDowned,
          },
          stage.isHell,
          stage.isSpace
        );
      } finally {
        invincibleTimer = savedInv;
        playerJob = savedJob;
        slashTimer = savedSlash;
        meleeSlashEffect = savedMelee;
      }
      // 상대방 투사체(화살 / 마법탄) 그리기
      if (Array.isArray(rp.projectiles)) {
        for (const p of rp.projectiles) {
          ctx.save();
          if (p.isArrow) {
            const dir = p.vx >= 0 ? 1 : -1;
            ctx.translate(p.x + p.width / 2, p.y + p.height / 2);
            ctx.scale(dir, 1);
            ctx.strokeStyle = p.isUlt ? '#fde047' : '#d97706';
            ctx.lineWidth = p.isUlt ? 4 : 2.5;
            ctx.beginPath();
            ctx.moveTo(-12, 0);
            ctx.lineTo(10, 0);
            ctx.stroke();
            ctx.fillStyle = p.isUlt ? '#fef08a' : '#e2e8f0';
            ctx.beginPath();
            ctx.moveTo(16, 0);
            ctx.lineTo(8, -5);
            ctx.lineTo(8, 5);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = p.isUlt ? '#f97316' : '#ef4444';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-12, 0);
            ctx.lineTo(-16, -4);
            ctx.moveTo(-12, 0);
            ctx.lineTo(-16, 4);
            ctx.stroke();
          } else if (p.isUlt) {
            ctx.fillStyle = '#fde047';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(p.x + 19, p.y + 19, 19, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(p.x + 19, p.y + 19, 10, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = '#38bdf8';
            ctx.shadowColor = '#7dd3fc';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(p.x + 8, p.y + 8, 8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
    });
  }
  cat.customColor = window.MP && MP.isActive() ? MP.getMyColor() : null;
  cat.isDowned = isDowned;
  ctx.save();
  if (!isDowned && respawnInvincibleTimer > 0 && Math.floor(frameCount / 5) % 2 === 0) {
    ctx.globalAlpha = 0.35;
  }
  drawCat(cat, stage.isHell, stage.isSpace);
  ctx.restore();
  if (window.MP && MP.isActive()) {
    if (isDowned) {
      const myRev = MP.getMyReviveProgress();
      ctx.save();
      ctx.textAlign = 'center';
      const cx = cat.x + cat.width / 2;
      if (myRev && myRev.progress > 0) {
        const barW = 78;
        const barH = 8;
        const bx = cx - barW / 2;
        const by = cat.y - 44;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(bx - 2, by - 16, barW + 4, barH + 20);
        ctx.fillStyle = '#334155';
        ctx.fillRect(bx, by, barW, barH);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(bx, by, barW * Math.min(1, myRev.progress), barH);
        ctx.font = 'bold 11px sans-serif';
        ctx.fillStyle = '#86efac';
        ctx.fillText(`💚 ${(myRev.progress * 3).toFixed(1)}s / 3.0s`, cx, by - 4);
      } else {
        ctx.font = 'bold 11px sans-serif';
        const label = '💀 쓰러짐 (E키 3초)';
        const lw = ctx.measureText(label).width + 10;
        ctx.fillStyle = 'rgba(127, 29, 29, 0.88)';
        ctx.fillRect(cx - lw / 2, cat.y - 44, lw, 16);
        ctx.fillStyle = '#fecaca';
        ctx.fillText(label, cx, cat.y - 32);
      }
      ctx.restore();
    } else if (isInAnyBossRoom() && !keys.revive) {
      const near = MP.findNearestDownedPlayer(cat.x, cat.y, 80);
      if (near) {
        ctx.save();
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        const hint = `💚 [E] 3초 유지: ${near.name} 부활`;
        const hw = ctx.measureText(hint).width + 14;
        ctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
        ctx.fillRect(cat.x + cat.width / 2 - hw / 2, cat.y - 44, hw, 18);
        ctx.fillStyle = '#a7f3d0';
        ctx.fillText(hint, cat.x + cat.width / 2, cat.y - 31);
        ctx.restore();
      }
    }
    const myName = MP.getMyName();
    const myColor = MP.getMyColor() || '#fb923c';
    if (myName) {
      ctx.save();
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      const textW = ctx.measureText(myName).width + 10;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.fillRect(cat.x + cat.width / 2 - textW / 2, cat.y - 24, textW, 16);
      ctx.fillStyle = myColor;
      ctx.fillText(myName, cat.x + cat.width / 2, cat.y - 12);
      ctx.restore();
    }
  }

  // 마법 고양이 원거리 공격 / 궁극기 / 궁수 화살 그리기
  for (const p of playerProjectiles) {
    ctx.save();
    if (p.isArrow) {
      const dir = p.vx >= 0 ? 1 : -1;
      ctx.translate(p.x + p.width / 2, p.y + p.height / 2);
      ctx.scale(dir, 1);
      // 화살대
      ctx.strokeStyle = p.isUlt ? '#fde047' : '#d97706';
      ctx.lineWidth = p.isUlt ? 4 : 2.5;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      // 뾰족한 화살촉
      ctx.fillStyle = p.isUlt ? '#fef08a' : '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(8, -5);
      ctx.lineTo(8, 5);
      ctx.closePath();
      ctx.fill();
      // 뒤쪽 깃털
      ctx.strokeStyle = p.isUlt ? '#f97316' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-16, -4);
      ctx.moveTo(-12, 0);
      ctx.lineTo(-16, 4);
      ctx.stroke();
    } else if (p.isUlt) {
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(p.x + 19, p.y + 19, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x + 19, p.y + 19, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#7dd3fc';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x + 8, p.y + 8, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();

  // 관전 모드 배너 표시 (먼저 도착해서 다른 플레이어를 지켜볼 때)
  if (gameState === 'waiting_clear' && window.MP && MP.isActive()) {
    const spec = MP.getSpectateTarget();
    const info = MP.getClearedInfo();
    const targetName = spec && spec.player ? spec.player.name : '팀원';
    const switchHint = spec && spec.activeCount > 1 ? '  (◀/▶ 키로 전환)' : '';
    const bannerText = `🎥 관전 중: ${targetName}  |  도착: ${info.clearedCount} / ${info.totalCount}명${switchHint}`;

    ctx.save();
    ctx.font = 'bold 15px sans-serif';
    const bw = Math.max(320, ctx.measureText(bannerText).width + 36);
    const bx = (VIEW_WIDTH - bw) / 2;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = spec ? spec.color : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, 14, bw, 38, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.fillText(bannerText, VIEW_WIDTH / 2, 38);
    ctx.restore();
  }

  // 드래곤 방: 화면 왼쪽 위에 드래곤 체력바 표시!
  if (inDragonRoom && dragon.alive) {
    const dBarW = 244;
    const dBarH = 10;
    const shieldOn = dragonDemons.some((d) => d.alive);
    const ratio = Math.max(0, Math.min(1, dragon.hp / (dragon.maxHp || 1)));

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = shieldOn ? '#a855f7' : '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(14, 10, dBarW + 16, 38, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(22, 33, dBarW, dBarH);
    ctx.fillStyle = shieldOn ? '#a855f7' : '#facc15';
    ctx.fillRect(22, 33, dBarW * ratio, dBarH);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    const shieldTag = shieldOn ? ' [보호막]' : '';
    ctx.fillText(
      `🐉 드래곤 HP: ${Math.max(0, Math.round(dragon.hp)).toLocaleString()} / ${(dragon.maxHp || 0).toLocaleString()}${shieldTag}`,
      22,
      27
    );
    ctx.restore();
  }

  // F2 무적 모드 표시
  if (godMode) {
    const gx = inDragonRoom && dragon.alive ? 282 : 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.beginPath();
    ctx.roundRect(gx, 14, 150, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🛡️ 무적 모드 (F2)', gx + 10, 35);
  }

  // 마왕성 / 프리즘 성 안으로 들어갈 때 화면이 검은색으로 바뀌는 효과
  if (enteringCastleTimer > 0 || enteringPrismTimer > 0) {
    const t = enteringCastleTimer > 0 ? enteringCastleTimer : enteringPrismTimer;
    const fadeAlpha = Math.min(1, (90 - t) / 70);
    ctx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha})`;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }

  // 플레이어 전체 공격(H) 황금빛 번쩍임
  if (playerSuperFlashTimer > 0) {
    ctx.fillStyle = `rgba(250, 204, 21, ${playerSuperFlashTimer / 30})`;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }

  // 마왕의 방 / 기사 방 / 마녀 방 / 드래곤 방 고양이 HP & 궁극기 & 전체공격 게이지 표시
  if (inCastleCorridor || inBossRoom || inPrismCorridor || inHiddenBossRoom || inWitchCorridor || inWitchRoom || inDragonCorridor || inDragonRoom) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(14, 90, 200, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(22, 114, 184, 6);
    ctx.fillStyle = ultCharge >= 10 ? '#fde047' : '#38bdf8';
    ctx.fillRect(22, 114, 184 * (ultCharge / 10), 6);
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      ultCharge >= 10 ? '✨ 궁극기(K) 준비 완료!' : `✨ 궁극기(K): ${ultCharge} / 10`,
      22,
      108
    );

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(14, 130, 200, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(22, 154, 184, 6);
    ctx.fillStyle = superCharge >= 5 ? '#f472b6' : '#a855f7';
    ctx.fillRect(22, 154, 184 * (superCharge / 5), 6);
    ctx.fillText(
      superCharge >= 5 ? '🌟 전체공격(H) 준비!' : `🌟 전체공격(H): ${superCharge} / 5`,
      22,
      148
    );
  }
  if (inBossRoom || inHiddenBossRoom || inWitchRoom || inDragonRoom) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.beginPath();
    ctx.roundRect(14, 52, 190, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    const maxHp = inDragonRoom ? DIFFICULTY_SETTINGS[selectedDifficulty].dragonMaxHp : inWitchRoom ? 1000 : inHiddenBossRoom ? 100 : DIFFICULTY_SETTINGS[selectedDifficulty].playerMaxHp;
    ctx.fillText(`❤️ 고양이 HP: ${playerHp} / ${maxHp}`, 24, 73);
  }

  // 이지 모드 목숨 표시
  if (easyMode && !inBossRoom && !inHiddenBossRoom && !inWitchRoom && !inDragonRoom) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.beginPath();
    ctx.roundRect(14, godMode ? 52 : 14, 175, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`🌱 이지 목숨: ${stageLives} / 10`, 24, godMode ? 73 : 35);
  }

  // 알림 메시지 (물에 닿았을 때)
  if (alertTimer > 0) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.beginPath();
    ctx.roundRect(VIEW_WIDTH / 2 - 200, 30, 400, 46, 12);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(alertMessage, VIEW_WIDTH / 2, 59);
  }
}

function drawCat(c, isHell = false, isSpace = false) {
  // 토성 고리 뒤쪽 반원 (무지개색으로 깜박이며 고양이 몸 뒤로 자연스럽게 가려져요!)
  if (isSpace && invincibleTimer > 0 && Math.floor(frameCount / 4) % 2 === 0) {
    const ringRainbow = `hsl(${(frameCount * 16) % 360}, 95%, 65%)`;
    ctx.save();
    ctx.translate(c.x + c.width / 2, c.y + c.height / 2);
    ctx.rotate(-0.25);
    ctx.strokeStyle = ringRainbow;
    ctx.shadowColor = ringRainbow;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 11, 0, Math.PI, Math.PI * 2, false);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  if (c.isDowned) {
    ctx.translate(c.x + c.width / 2, c.y + c.height / 2 + 10);
    ctx.scale(c.facing, 1);
    ctx.rotate(-Math.PI / 2);
  } else {
    ctx.translate(c.x + c.width / 2, c.y + c.height / 2);
    ctx.scale(c.facing, 1);
  }

  const legOffset = c.isDowned ? 0 : Math.sin(c.walkAnim) * 5;
  const isInvincible = invincibleTimer > 0;
  const rainbowColor = `hsl(${(frameCount * 12) % 360}, 95%, 65%)`;

  if (isInvincible) {
    ctx.shadowColor = isSpace ? '#fde047' : isHell ? '#e2e8f0' : rainbowColor;
    ctx.shadowBlur = 18;
  }

  const bodyColor = isSpace
    ? isInvincible
      ? rainbowColor // 토성 먹었을 때 우주 고양이도 무지개색!
      : c.customColor || '#f8fafc' // 우주복 입은 고양이 (멀티플레이 시 선택 색상 유지)
    : isHell
      ? isInvincible
        ? '#94a3b8'
        : c.customColor || '#a855f7' // 지옥 악마 고양이 (멀티플레이 시 선택 색상 유지)
      : isInvincible
        ? rainbowColor
        : c.customColor || '#fb923c';
  const legColor = isSpace
    ? isInvincible
      ? rainbowColor
      : '#cbd5e1'
    : isHell
      ? isInvincible
        ? '#64748b'
        : '#7e22ce'
      : isInvincible
        ? rainbowColor
        : '#ea580c';

  // 꼬리
  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, 6);
  ctx.quadraticCurveTo(-30, -8 + Math.sin(frameCount * 0.15) * 4, -24, -18);
  ctx.stroke();

  // 다리
  ctx.fillStyle = legColor;
  ctx.fillRect(-14 + legOffset, 12, 7, 10);
  ctx.fillRect(6 - legOffset, 12, 7, 10);

  // 몸통
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.roundRect(-20, -6, 38, 22, 10);
  ctx.fill();

  // 머리
  ctx.beginPath();
  ctx.arc(10, -10, 14, 0, Math.PI * 2);
  ctx.fill();

  // 귀
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(4, -30);
  ctx.lineTo(10, -22);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(10, -22);
  ctx.lineTo(18, -30);
  ctx.lineTo(20, -18);
  ctx.fill();

  // 악마 고양이 뿔 (지옥 버전)
  if (isHell) {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(3, -22);
    ctx.lineTo(6, -34);
    ctx.lineTo(10, -23);
    ctx.fill();
  }

  // 눈 (쓰러졌을 때는 X자 눈!)
  if (c.isDowned) {
    ctx.strokeStyle = isHell ? '#fde047' : '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(12, -15);
    ctx.lineTo(18, -9);
    ctx.moveTo(18, -15);
    ctx.lineTo(12, -9);
    ctx.stroke();
  } else {
    ctx.fillStyle = isHell ? '#fde047' : '#0f172a';
    ctx.beginPath();
    ctx.arc(15, -12, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 코
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(21, -8, 2, 0, Math.PI * 2);
  ctx.fill();

  // 철 고양이 갑옷 입은 모습 (지옥 버전 무적 - 멋진 기사 갑옷!)
  if (isHell && isInvincible) {
    // 투구 위 깃털 장식
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(6, -28, 10, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // 은빛 기사 투구
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(10, -11, 15, Math.PI * 0.9, Math.PI * 0.1, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 투구 바이저 (빛나는 파란 눈)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10, -14, 12, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(14, -13, 6, 3);

    // 은빛 가슴 갑옷 + 어깨 갑옷
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(-19, -5, 36, 19, 6);
    ctx.fill();
    ctx.stroke();

    // 황금 방패 문양
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(8, -1);
    ctx.lineTo(8, 6);
    ctx.lineTo(4, 10);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  // 암살자 은신(투명) 상태!
  if (playerJob === 'assassin' && assassinBuffTimer > 0) {
    ctx.globalAlpha = 0.35;
  }

  // 마왕성 복도와 마왕의 방, 프리즘 시티 전체: 직업별 고양이 모습!
  if (inCastleCorridor || inBossRoom || inPrismCorridor || inHiddenBossRoom || inWitchCorridor || inWitchRoom || inDragonCorridor || inDragonRoom || currentStage === 11) {
    if (playerJob === 'assassin') {
      // 닌자 고양이 모습 (모자 없이 닌자 두건 + 붉은 머리띠 + 닌자 마스크!)
      ctx.save();
      ctx.translate(c.x + c.width / 2 + c.facing * 10, c.y + 2);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 4, 15, Math.PI, 0, false);
      ctx.fill();
      ctx.fillRect(-14, 10, 28, 10); // 닌자 입 가리개(두건)
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-15, 0, 30, 5); // 붉은 머리띠
      ctx.restore();

      // 닌자 단검
      ctx.save();
      ctx.translate(c.x + c.width / 2 + c.facing * 18, c.y + c.height / 2 + 2);
      ctx.scale(c.facing, 1);
      ctx.rotate(meleeSlashEffect > 0 ? 1.2 : -0.3);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(4, -22);
      ctx.lineTo(8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (meleeSlashEffect > 0) {
        ctx.save();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(c.x + c.width / 2 + c.facing * 26, c.y + 18, 28, -0.9, 0.9);
        ctx.stroke();
        ctx.restore();
      }
    } else if (playerJob === 'warrior') {
      // 전사 고양이 모습 (깃털 달린 기사 투구 + 황금 가드 대검!)
      ctx.save();
      ctx.translate(c.x + c.width / 2 + c.facing * 10, c.y + 2);
      // 빨간 깃털 장식
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.ellipse(-4, -14, 9, 4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // 은빛 기사 투구
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 3, 15, Math.PI * 0.95, Math.PI * 0.05, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 황금 테두리
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-15, 0, 30, 4);
      ctx.restore();

      // 멋진 대검 (황금 가드 + 넓은 칼날)
      ctx.save();
      ctx.translate(c.x + c.width / 2 + c.facing * 18, c.y + c.height / 2 + 2);
      ctx.scale(c.facing, 1);
      ctx.rotate(meleeSlashEffect > 0 ? 1.25 : -0.35);
      // 손잡이 & 황금 가드
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-2, 0, 5, 8);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-8, -3, 17, 4);
      // 빛나는 대검 칼날
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-5, -3);
      ctx.lineTo(-4, -32);
      ctx.lineTo(0, -40);
      ctx.lineTo(5, -32);
      ctx.lineTo(6, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (meleeSlashEffect > 0) {
        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(c.x + c.width / 2 + c.facing * 28, c.y + 18, 32, -0.9, 0.9);
        ctx.stroke();
        ctx.restore();
      }
    } else if (playerJob === 'archer') {
      // 궁수 고양이 모습 (초록 사냥꾼 모자 + 활!)
      ctx.save();
      ctx.translate(c.x + c.width / 2 + c.facing * 10, c.y + 2);
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-2, -20);
      ctx.lineTo(10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-10, -4, 20, 3);
      ctx.restore();

      // 활
      ctx.save();
      ctx.translate(c.x + c.width / 2 + c.facing * 16, c.y + c.height / 2);
      ctx.scale(c.facing, 1);
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 18, -1.1, 1.1);
      ctx.stroke();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8, -16);
      ctx.lineTo(8, 16);
      ctx.stroke();
      ctx.restore();
    } else {
      // 마법사 모자
      ctx.save();
      ctx.translate(c.x + c.width / 2 + c.facing * 10, c.y + 2);
      ctx.fillStyle = '#312e81';
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(0, -24);
      ctx.lineTo(11, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-10, -4, 20, 3);
      ctx.restore();

      // 스태프 (지팡이)
      ctx.save();
      ctx.translate(c.x + c.width / 2 + c.facing * 16, c.y + c.height / 2 + 2);
      ctx.scale(c.facing, 1);
      ctx.rotate(slashTimer > 0 ? 0.65 : -0.2);
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(0, -26);
      ctx.stroke();
      ctx.fillStyle = ultCharge >= 10 ? '#fde047' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, -30, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 우주복 투명 헬멧 (7스테이지)
  if (isSpace && !inCastleCorridor && !inBossRoom) {
    ctx.save();
    ctx.strokeStyle = '#7dd3fc';
    ctx.fillStyle = 'rgba(125, 211, 252, 0.22)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(c.x + c.width / 2 + c.facing * 9, c.y + c.height / 2 - 10, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 토성 고리 무적 효과 (고양이 앞쪽 반원 - 무지개색으로 깜박이게!)
  if (isSpace && invincibleTimer > 0 && Math.floor(frameCount / 4) % 2 === 0) {
    const ringRainbow = `hsl(${(frameCount * 16) % 360}, 95%, 65%)`;
    ctx.save();
    ctx.translate(c.x + c.width / 2, c.y + c.height / 2);
    ctx.rotate(-0.25);
    ctx.strokeStyle = ringRainbow;
    ctx.shadowColor = ringRainbow;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 11, 0, 0, Math.PI, false);
    ctx.stroke();
    ctx.restore();
  }

  // 우산을 들고 있는 모습 (지구 버전 무적 시간 동안)
  if (!isHell && !isSpace && invincibleTimer > 0) {
    drawUmbrella(c.x + c.width / 2, c.y - 14, 0.95, 0);
  }

  // 무적 시간 게이지 바 (고양이 머리 위)
  if (invincibleTimer > 0) {
    const barW = 54;
    const barX = c.x + c.width / 2 - barW / 2;
    const barY = !isHell && !isSpace ? c.y - 46 : c.y - 38;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(barX - 2, barY - 2, barW + 4, 10);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(barX, barY, barW * (invincibleTimer / 300), 6);
  }
}

function drawJupiterItem(x, y, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // 행성 본체 (목성)
  ctx.fillStyle = '#fdba74';
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  // 줄무늬
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(-11, -4, 22, 3);
  ctx.fillRect(-10, 3, 20, 3);
  // 고리
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 6, -0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawArmorItem(x, y, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // 투구 위 파란 깃털 장식
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(-2, -17, 8, 3.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // 고양이 귀가 달린 은빛 투구
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;

  // 왼쪽 고양이 귀
  ctx.beginPath();
  ctx.moveTo(-12, -4);
  ctx.lineTo(-14, -15);
  ctx.lineTo(-4, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 오른쪽 고양이 귀
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(14, -15);
  ctx.lineTo(4, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 투구 몸통
  ctx.beginPath();
  ctx.arc(0, 2, 14, Math.PI, 0, false);
  ctx.lineTo(14, 12);
  ctx.lineTo(-14, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 빛나는 파란 눈 바이저
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-9, 2, 18, 5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-6, 3, 4, 3);
  ctx.fillRect(2, 3, 4, 3);

  ctx.restore();
}

function drawUmbrella(x, y, scale = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // 우산 손잡이
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 14);
  ctx.arc(-4, 14, 4, 0, Math.PI, false);
  ctx.stroke();

  // 우산 윗부분
  ctx.fillStyle = '#ec4899';
  ctx.beginPath();
  ctx.arc(0, -4, 20, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawDragon(b) {
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  const faceScale = b.faceDir === -1 ? -1 : 1;
  const isChargingUlt = b.ultState === 'rising';
  const chargeT = isChargingUlt ? Math.max(0, Math.min(1, (180 - (b.ultTimer || 0)) / 180)) : 0;
  const isUltRoaring = (b.ultFlashTimer || 0) > 20;

  // 근접 공격 모션 파라미터 (28~18: 뒤로 젖히며 준비, 17~1: 앞으로 돌진하며 발톱+물기 강타!)
  const ma = b.meleeAnim || 0;
  let lungeX = 0;
  let bodyTilt = 0;
  let clawRaiseY = 0;
  let clawReachX = 0;
  let jawOpen = 0;
  let slashAlpha = 0;
  if (ma > 17) {
    const windT = (28 - ma) / 11; // 0 -> 1
    lungeX = 12 * windT;
    bodyTilt = 0.16 * windT;
    clawRaiseY = -24 * windT;
    clawReachX = -10 * windT;
    jawOpen = 14 * windT;
  } else if (ma > 0) {
    const strikeT = ma / 17; // 1 -> 0
    lungeX = -26 * strikeT;
    bodyTilt = -0.15 * strikeT;
    clawRaiseY = 8 * strikeT;
    clawReachX = -28 * strikeT;
    jawOpen = ma > 12 ? 16 : 3 * strikeT;
    slashAlpha = strikeT;
  }

  // 초신성 응축 중 몸 떨림
  const trembleX = isChargingUlt ? Math.sin(frameCount * 1.7) * (6 * chargeT) : 0;
  const trembleY = isChargingUlt ? Math.cos(frameCount * 2.1) * (5 * chargeT) : 0;

  ctx.save();
  if (!b.alive) {
    const t = Math.min(1, (b.deathAnim || 0) / 90);
    const shakeX = Math.sin((b.deathAnim || 0) * 0.9) * 14 * (1 - t);
    ctx.translate(cx + shakeX, cy - 110 + t * 80);
    ctx.rotate(t * 0.65);
    ctx.globalAlpha = Math.max(0, 1 - t);
  } else {
    ctx.translate(cx + trembleX, cy - 110 + trembleY);
  }
  ctx.scale(faceScale * 2.5, 2.5); // 거대한 2.5배 크기 + 플레이어 방향 전환!
  ctx.translate(lungeX, 0);
  ctx.rotate(bodyTilt);

  const walkStep = ma > 0 || isChargingUlt ? 0 : Math.sin(frameCount * 0.13) * 9;

  // 이니보러스 초신성 응축 시 날개를 몸 안쪽으로 감싸 모으고, 폭발 시 활짝 펼침!
  const flap = isChargingUlt
    ? 0.72 * chargeT + Math.sin(frameCount * 0.9) * 0.06
    : isUltRoaring
      ? -0.68
      : ma > 17
        ? -0.45
        : ma > 0
          ? 0.35
          : Math.sin(frameCount * 0.14) * 0.28;
  const neckBob = isChargingUlt
    ? 14 * chargeT
    : isUltRoaring
      ? -14
      : ma > 0
        ? lungeX * 0.4
        : Math.sin(frameCount * 0.08) * 6;

  // 1. 근원의 모션 드래곤: 빛나는 주황·황금 에너지 블레이드 날개!
  const wingMembraneGrad = ctx.createLinearGradient(0, -90, 0, 40);
  wingMembraneGrad.addColorStop(0, '#f97316');
  wingMembraneGrad.addColorStop(0.5, '#fbbf24');
  wingMembraneGrad.addColorStop(1, '#fef08a');

  // 왼쪽 에너지 날개 (더 크게!)
  ctx.save();
  ctx.translate(-18, -15);
  ctx.rotate(-flap);
  ctx.fillStyle = wingMembraneGrad;
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-138, -95);
  ctx.lineTo(-105, -24);
  ctx.lineTo(-125, 16);
  ctx.lineTo(-82, 28);
  ctx.lineTo(-54, 52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 오른쪽 에너지 날개 (더 크게!)
  ctx.save();
  ctx.translate(18, -15);
  ctx.rotate(flap);
  ctx.fillStyle = wingMembraneGrad;
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(138, -95);
  ctx.lineTo(105, -24);
  ctx.lineTo(125, 16);
  ctx.lineTo(82, 28);
  ctx.lineTo(54, 52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. 머리 반대쪽(오른쪽 뒤) 붉은 황금 꼬리!
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(36, 36);
  ctx.quadraticCurveTo(95, 55, 112, 10);
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(112, 10);
  ctx.lineTo(130, -6);
  ctx.lineTo(104, 0);
  ctx.closePath();
  ctx.fill();

  // 3. 진홍빛 사족보행 몸통 (가로로 긴 용의 몸!)
  const bodyGrad = ctx.createLinearGradient(-50, 0, 50, 50);
  bodyGrad.addColorStop(0, '#dc2626');
  bodyGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 26, 52, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 등 위의 황금 칼날 갈기
  ctx.fillStyle = '#fbbf24';
  for (let dx = -25; dx <= 30; dx += 18) {
    ctx.beginPath();
    ctx.moveTo(dx, 2);
    ctx.lineTo(dx + 12, -16);
    ctx.lineTo(dx + 14, 2);
    ctx.closePath();
    ctx.fill();
  }

  // 황금 어깨 & 엉덩이 갑옷판
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-42, 16, 22, 24, 6);
  ctx.roundRect(22, 16, 22, 24, 6);
  ctx.fill();
  ctx.stroke();

  // 황금 배 갑옷 + 빛나는 에너지 코어
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.ellipse(-4, 34, 38, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a855f7'; // 드래곤 중앙 에너지 코어 (보라색)
  ctx.beginPath();
  ctx.arc(-18, 26, 8, 0, Math.PI * 2);
  ctx.fill();

  // 4. 사족보행 네 다리 (근접 공격 시 앞발을 크게 들어 할퀴며 내려찍는 모션!)
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(-36 + walkStep + clawReachX, 42 + clawRaiseY, 13, 36);
  ctx.fillRect(-16 - walkStep + clawReachX * 0.5, 44 + clawRaiseY * 0.5, 13, 34);
  ctx.fillRect(16 - walkStep, 42, 13, 36);
  ctx.fillRect(34 + walkStep, 44, 13, 34);
  ctx.fillStyle = '#fde047';
  const clawPositions = [
    { x: -38 + walkStep + clawReachX, y: 78 + clawRaiseY },
    { x: -18 - walkStep + clawReachX * 0.5, y: 78 + clawRaiseY * 0.5 },
    { x: 14 - walkStep, y: 78 },
    { x: 32 + walkStep, y: 78 },
  ];
  for (const fp of clawPositions) {
    ctx.beginPath();
    ctx.moveTo(fp.x, fp.y);
    ctx.lineTo(fp.x + 5, fp.y + 7);
    ctx.lineTo(fp.x + 10, fp.y);
    ctx.fill();
  }

  // 5. 앞으로 쭉 뻗은 붉은 목 + 황금 갑옷 갈기
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(-24, 10);
  ctx.quadraticCurveTo(-48 + neckBob * 0.5, -24, -46 + neckBob, -54);
  ctx.stroke();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-26, 8);
  ctx.quadraticCurveTo(-50 + neckBob * 0.5, -24, -48 + neckBob, -52);
  ctx.stroke();

  // 6. 앞으로 뻗은 모션 드래곤 머리 (황금 뿔 + 붉은 각진 얼굴 + 빛나는 눈!)
  ctx.save();
  ctx.translate(-46 + neckBob, 14);

  if (b.breathTimer > 50 || Math.floor(frameCount / 8) % 5 === 0) {
    const flameLen = 50 + Math.sin(frameCount * 0.6) * 14;
    ctx.fillStyle = 'rgba(249, 115, 22, 0.85)';
    ctx.beginPath();
    ctx.moveTo(-24, -70);
    ctx.lineTo(-24 - flameLen, -86);
    ctx.lineTo(-24 - flameLen, -54);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, -86);
  ctx.lineTo(-42, -74);
  ctx.lineTo(-38, -60);
  ctx.lineTo(10, -64);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 근원의 모션 드래곤: 뒤로 날카롭게 뻗은 거대한 황금 칼날 쌍뿔 + 뺨 가시!
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2;
  // 위쪽 큰 황금 뿔
  ctx.beginPath();
  ctx.moveTo(-4, -82);
  ctx.lineTo(36, -126);
  ctx.lineTo(18, -96);
  ctx.lineTo(6, -78);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 아래쪽 황금 뿔
  ctx.beginPath();
  ctx.moveTo(4, -76);
  ctx.lineTo(44, -108);
  ctx.lineTo(24, -84);
  ctx.lineTo(8, -70);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 뺨 황금 가시
  ctx.beginPath();
  ctx.moveTo(6, -68);
  ctx.lineTo(26, -74);
  ctx.lineTo(10, -60);
  ctx.closePath();
  ctx.fill();

  // 근접 공격 시 아래턱 벌림 & 화염 송곳니 물기 연출
  if (jawOpen > 0.5) {
    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(6, -62);
    ctx.lineTo(-36, -56 + jawOpen);
    ctx.lineTo(-30, -48 + jawOpen);
    ctx.lineTo(8, -54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 송곳니
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(-32, -62);
    ctx.lineTo(-30, -54);
    ctx.lineTo(-27, -61);
    ctx.moveTo(-30, -54 + jawOpen);
    ctx.lineTo(-28, -61 + jawOpen);
    ctx.lineTo(-25, -53 + jawOpen);
    ctx.fill();
  }

  // 빛나는 황금빛 눈
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(-14, -74, 5.5, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 근접 공격 타격 순간 전방 3줄기 화염 발톱 베기(Claw Slash) 이펙트!
  if (slashAlpha > 0) {
    ctx.save();
    for (let s = 0; s < 3; s++) {
      ctx.strokeStyle = s === 1 ? `rgba(254, 240, 138, ${slashAlpha})` : `rgba(249, 115, 22, ${slashAlpha * 0.95})`;
      ctx.lineWidth = s === 1 ? 5.5 : 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const ox = -62 - s * 14;
      const oy = -38 + s * 16;
      ctx.moveTo(ox + 18, oy - 24);
      ctx.quadraticCurveTo(ox - 28, oy + 12, ox - 8, oy + 58);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 마왕 4마리가 살아있을 때 드래곤 무적 보호막 표시
  if (dragonDemons.some((d) => d.alive)) {
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -10, 105, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawWitch(b) {
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  ctx.save();
  ctx.translate(cx, cy - 28);
  ctx.scale(1.5, 1.5); // 원래 크기!
  const walkStep = Math.sin(frameCount * 0.1) * 8;

  // 마녀 망토 & 몸통
  ctx.fillStyle = '#581c87';
  ctx.beginPath();
  ctx.moveTo(-34, 48);
  ctx.lineTo(0, -30);
  ctx.lineTo(34, 48);
  ctx.closePath();
  ctx.fill();

  // 마녀 얼굴
  ctx.fillStyle = '#e9d5ff';
  ctx.beginPath();
  ctx.arc(0, -34, 20, 0, Math.PI * 2);
  ctx.fill();

  // 뾰족한 마녀 모자
  ctx.fillStyle = '#3b0764';
  ctx.beginPath();
  ctx.ellipse(0, -48, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-18, -48);
  ctx.lineTo(0, -88);
  ctx.lineTo(18, -48);
  ctx.closePath();
  ctx.fill();

  // 체력바
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-55, -104, 110, 12);
  ctx.fillStyle = '#ec4899';
  ctx.fillRect(-53, -102, 106 * (b.hp / b.maxHp), 8);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`마녀 HP: ${b.hp}`, 0, -110);
  ctx.restore();
}

function drawCrystalKnight(b) {
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  ctx.save();
  ctx.translate(cx, cy - 28);
  ctx.scale(1.5, 1.5); // 원래 크기!
  const walkStep = Math.sin(frameCount * 0.1) * 8;

  // 크리스탈 갑옷 몸통
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(-28, -24, 56, 76, 12);
  ctx.fill();
  // 투구
  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.arc(0, -36, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-12, -40, 24, 6);

  // 크리스탈 검 (궁극기 시 바닥에 꽂았다가 다시 올리는 모션!)
  ctx.save();
  const swordAngle = b.ultState === 'slam_down' ? 2.8 : b.ultState === 'slam_up' ? -0.4 : 0.3;
  ctx.translate(-32, 0);
  ctx.rotate(swordAngle);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(-5, -55, 10, 65);
  ctx.restore();

  // 방어 중이면 크리스탈 방패 표시
  if (b.guarding) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 체력바
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-50, -82, 100, 12);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-48, -80, 96 * (b.hp / b.maxHp), 8);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`크리스탈 기사 HP: ${b.hp}`, 0, -88);
  ctx.restore();
}

function drawDemonKing(b) {
  const cx = b.x + b.width / 2;
  const cy = b.y + b.height / 2;
  ctx.save();
  ctx.translate(cx, cy - 28);
  ctx.scale(1.5, 1.5); // 원래 크기!
  const walkStep = Math.sin(frameCount * 0.1) * 8;

  // 뒤에 큰 악마 날개
  ctx.fillStyle = '#450a0a';
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(-75, -55);
  ctx.lineTo(-55, 10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, -10);
  ctx.lineTo(75, -55);
  ctx.lineTo(55, 10);
  ctx.closePath();
  ctx.fill();

  // 몸통 (체력 100 이하면 보라색으로 변해요!)
  ctx.fillStyle = b.hp <= 100 ? '#7e22ce' : '#7f1d1d';
  ctx.beginPath();
  ctx.roundRect(-30, -25, 60, 75, 14);
  ctx.fill();

  // 머리 & 뿔
  ctx.beginPath();
  ctx.arc(0, -35, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(-16, -52);
  ctx.lineTo(-26, -78);
  ctx.lineTo(-6, -56);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, -52);
  ctx.lineTo(26, -78);
  ctx.lineTo(6, -56);
  ctx.fill();

  // 빛나는 눈
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(-9, -38, 4, 0, Math.PI * 2);
  ctx.arc(9, -38, 4, 0, Math.PI * 2);
  ctx.fill();

  // 마왕 체력바
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-45, -96, 90, 12);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-43, -94, 86 * (b.hp / b.maxHp), 8);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`마왕 HP: ${b.hp}`, 0, -102);

  ctx.restore();
}

function drawCatHouse(x, groundY) {
  // 집 몸체
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x, groundY - 95, 110, 95);

  // 지붕
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(x - 14, groundY - 95);
  ctx.lineTo(x + 55, groundY - 150);
  ctx.lineTo(x + 124, groundY - 95);
  ctx.closePath();
  ctx.fill();

  // 문
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.roundRect(x + 35, groundY - 52, 40, 52, [20, 20, 0, 0]);
  ctx.fill();

  // 집 안내판
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('고양이 집 🏠', x + 55, groundY - 160);
}

function drawDemonCastle(x, groundY) {
  // 거대한 마왕성 몸체
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(x, groundY - 170, 190, 170);

  // 왼쪽/오른쪽 높은 탑
  ctx.fillStyle = '#312e81';
  ctx.fillRect(x - 16, groundY - 220, 44, 220);
  ctx.fillRect(x + 162, groundY - 220, 44, 220);

  // 뾰족한 지붕들
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.moveTo(x - 24, groundY - 220);
  ctx.lineTo(x + 6, groundY - 275);
  ctx.lineTo(x + 36, groundY - 220);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x + 154, groundY - 220);
  ctx.lineTo(x + 184, groundY - 275);
  ctx.lineTo(x + 214, groundY - 220);
  ctx.closePath();
  ctx.fill();

  // 가운데 큰 탑 지붕
  ctx.beginPath();
  ctx.moveTo(x + 45, groundY - 170);
  ctx.lineTo(x + 95, groundY - 250);
  ctx.lineTo(x + 145, groundY - 170);
  ctx.closePath();
  ctx.fill();

  // 붉게 빛나는 창문들
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 40, groundY - 140, 22, 28);
  ctx.fillRect(x + 128, groundY - 140, 22, 28);

  // 거대한 마왕성 대문
  ctx.fillStyle = '#090209';
  ctx.beginPath();
  ctx.roundRect(x + 65, groundY - 90, 60, 90, [30, 30, 0, 0]);
  ctx.fill();

  // 마왕성 안내판
  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('마왕성 🏰😈', x + 95, groundY - 285);
}

function drawPrismCastle(x, groundY) {
  // 화려한 무지개 크리스탈 그라데이션 성벽!
  const wallGrad = ctx.createLinearGradient(x, groundY - 240, x + 260, groundY);
  wallGrad.addColorStop(0, '#4f46e5');
  wallGrad.addColorStop(0.5, '#7c3aed');
  wallGrad.addColorStop(1, '#be185d');
  ctx.fillStyle = wallGrad;
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 3;
  ctx.fillRect(x, groundY - 230, 260, 230);
  ctx.strokeRect(x, groundY - 230, 260, 230);

  // 가운데 높은 크리스탈 중앙탑
  ctx.fillStyle = '#6366f1';
  ctx.fillRect(x + 85, groundY - 310, 90, 80);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(x + 75, groundY - 310);
  ctx.lineTo(x + 130, groundY - 395);
  ctx.lineTo(x + 185, groundY - 310);
  ctx.closePath();
  ctx.fill();

  // 양쪽 무지개 크리스탈 탑 2개
  ctx.fillStyle = '#ec4899';
  ctx.fillRect(x - 20, groundY - 290, 54, 290);
  ctx.fillRect(x + 226, groundY - 290, 54, 290);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(x - 30, groundY - 290);
  ctx.lineTo(x + 7, groundY - 360);
  ctx.lineTo(x + 44, groundY - 290);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 216, groundY - 290);
  ctx.lineTo(x + 253, groundY - 360);
  ctx.lineTo(x + 290, groundY - 290);
  ctx.closePath();
  ctx.fill();

  // 빛나는 보석 창문들
  ctx.fillStyle = '#fde047';
  for (const wx of [x + 40, x + 200]) {
    ctx.beginPath();
    ctx.moveTo(wx, groundY - 190);
    ctx.lineTo(wx + 14, groundY - 165);
    ctx.lineTo(wx, groundY - 140);
    ctx.lineTo(wx - 14, groundY - 165);
    ctx.closePath();
    ctx.fill();
  }

  // 거대한 아치 성문
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(x + 90, groundY - 120, 80, 120, [40, 40, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = '#fde047';
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('프리즘 성 🌈🏰', x + 130, groundY - 405);
}

let lastFrameTime = 0;
const FRAME_INTERVAL = 1000 / 60; // 60fps 고정 (120Hz/144Hz 모니터에서도 빨라지지 않아요!)

function gameLoop(timestamp) {
  if (!lastFrameTime) lastFrameTime = timestamp;
  const elapsed = timestamp - lastFrameTime;

  if (elapsed >= FRAME_INTERVAL) {
    lastFrameTime = timestamp - (elapsed % FRAME_INTERVAL);
    try {
      update();
      draw();
    } catch (err) {
      console.error('게임 실행 중 오류:', err);
    }
  }
  requestAnimationFrame(gameLoop);
}

// 게임 루프 시작
requestAnimationFrame(gameLoop);

// 멀티플레이어 콜백 등록
if (window.MP) {
  MP.registerCallbacks({
    getDifficulty: () => selectedDifficulty,
    getEasyMode: () => easyMode,
    onGameStart: (stage, difficulty, easyModeParam) => {
      initAudio();
      selectedDifficulty = difficulty || 1;
      easyMode = Boolean(easyModeParam);
      currentStage = stage || 1;
      timeLeftSeconds = 300;
      startStage(currentStage);
      startBgm();
    },
    onStageProgress: (stage, clearedCount, totalCount, playerName) => {
      if (gameState === 'playing') {
        alertMessage = `🐾 ${playerName}님이 집에 도착했어요! (${clearedCount}/${totalCount})`;
        alertTimer = 150;
      }
    },
    onStageClear: (stage) => {
      gameState = 'clear';
      clearTitle.textContent = `🎉 ${stage}스테이지 전원 성공!`;
      clearDesc.textContent = MP.isHost()
        ? '모두 집에 도착했어요! 다음 스테이지로 출발할까요?'
        : '모두 집에 도착했어요! 방장이 다음 스테이지를 시작합니다...';
      if (!MP.isHost()) {
        btnNext.classList.add('hidden');
      } else {
        btnNext.classList.remove('hidden');
      }
      screenClear.classList.remove('hidden');
    },
    onNextStage: (stage) => {
      initAudio();
      currentStage = stage;
      screenClear.classList.add('hidden');
      startStage(currentStage);
      startBgm();
    },
    onReturnLobby: () => {
      gameState = 'menu';
      stopBgm();
    },
    onItemCollected: (index) => {
      if (umbrellaItems[index]) {
        umbrellaItems[index].collected = true;
      }
    },
    onSelfRevived: (reviverName) => {
      isDowned = false;
      cancelMyReviveHold();
      playerHp = getCurrentBossPlayerMaxHp();
      respawnInvincibleTimer = 180;
      playStarSound();
      alertMessage = `💚 ${reviverName}님이 나를 부활시켰어요!`;
      alertTimer = 150;
      MP.sendBossDowned(false, isInAnyBossRoom(), cat.x, cat.y);
    },
    onTeammateRevived: (targetName, reviverName) => {
      playStarSound();
      alertMessage = `💚 ${reviverName}님이 ${targetName}님을 부활시켰어요!`;
      alertTimer = 110;
    },
    onBossWipe: () => {
      isDowned = false;
      cancelMyReviveHold();
      boss.hp = boss.maxHp;
      boss.alive = true;
      boss.talked = false;
      hiddenBoss.hp = hiddenBoss.maxHp;
      hiddenBoss.alive = true;
      hiddenBoss.ultState = 'none';
      hiddenBoss.ultTimer = 0;
      witch.hp = witch.maxHp;
      witch.alive = true;
      witch.ultWarnTimer = 0;
      witch.ultFlashTimer = 0;
      dragon.hp = DIFFICULTY_SETTINGS[selectedDifficulty].dragonBossHp;
      dragon.maxHp = dragon.hp;
      dragon.alive = true;
      dragon.ultState = 'none';
      dragon.ultTimer = 0;
      dragon.ultFlashTimer = 0;
      dragon.eventTimer = 900;
      dragon.meleeAnim = 0;
      dragon.demonsSummoned = false;
      dragonDemons = [];
      bossPortal = null;
      bossProjectiles = [];
      raindrops = [];
      groundFires = [];
      bossUltWarnTimer = 0;
      bossUltFlashTimer = 0;
      window._lastEnemySig = '';

      if (isInAnyBossRoom()) {
        cat.x = 80;
        cat.y = GROUND_Y - cat.height;
        cat.vx = 0;
        cat.vy = 0;
        cameraX = 0;
        playerHp = getCurrentBossPlayerMaxHp();
        respawnInvincibleTimer = 180;
      }
      playSplashSound();
      alertMessage = '💀 전원 전멸! 보스 체력이 초기화되었습니다!';
      alertTimer = 180;
    },
    onEnemySync: (data) => {
      if (!data) return;
      if (Array.isArray(data.deadCorridor)) {
        for (const idx of data.deadCorridor) {
          if (corridorMonsters[idx]) corridorMonsters[idx].alive = false;
        }
      }
      if (typeof data.bossHp === 'number' && data.bossHp < boss.hp) {
        boss.hp = data.bossHp;
        if (boss.hp <= 0 && boss.alive) {
          boss.alive = false;
          bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
        }
      }
      if (typeof data.hiddenBossHp === 'number' && data.hiddenBossHp < hiddenBoss.hp) {
        hiddenBoss.hp = data.hiddenBossHp;
        if (hiddenBoss.hp <= 0 && hiddenBoss.alive) {
          hiddenBoss.alive = false;
          bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
        }
      }
      if (typeof data.witchHp === 'number' && data.witchHp < witch.hp) {
        witch.hp = data.witchHp;
        if (witch.hp <= 0 && witch.alive) {
          witch.alive = false;
          bossPortal = { x: 760, y: GROUND_Y - 110, width: 60, height: 110 };
        }
      }
      if (typeof data.dragonHp === 'number' && data.dragonHp < dragon.hp) {
        dragon.hp = data.dragonHp;
        if (dragon.hp <= 0 && dragon.alive) {
          dragon.alive = false;
          bossPortal = { x: 1220, y: GROUND_Y - 110, width: 60, height: 110 };
        }
      }
    },
  });
}
