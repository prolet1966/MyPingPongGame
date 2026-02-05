// Single-file Pong game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const playerScoreEl = document.getElementById('playerScore');
const computerScoreEl = document.getElementById('computerScore');
const highScoreEl = document.getElementById('highScore');
const playerCoinsEl = document.getElementById('playerCoins');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const serveBtn = document.getElementById('serveBtn');
const modeBtn = document.getElementById('modeBtn');
const modeText = document.getElementById('modeText');
const settingsBtn = document.getElementById('settingsBtn');
const achievementBtn = document.getElementById('achievementBtn');
const shopBtn = document.getElementById('shopBtn');
const difficultySelect = document.getElementById('difficultySelect');
const controlHint = document.getElementById('controlHint');
const achievementDisplay = document.getElementById('achievementDisplay');

// Game constants
const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 90;
const PADDLE_PADDING = 20;

const BALL_RADIUS = 8;

const INITIAL_BALL_SPEED = 4;
const BALL_SPEED_INCREMENT = 0.2;
const MAX_BALL_SPEED = 12;

const AI_MAX_SPEED = 4.0;

// Powerup constants
const POWERUP_RADIUS = 12;
const POWERUP_DURATION = 8000; // 8 seconds
const POWERUP_SPAWN_INTERVAL = 12000; // 12 seconds

// Obstacle constants
const OBSTACLE_WIDTH = 80;
const OBSTACLE_HEIGHT = 30;
const OBSTACLE_MAX_HEALTH = 3;
const OBSTACLE_SPAWN_INTERVAL = 15000; // 15 seconds
const OBSTACLE_MAX_COUNT = 5;

// Powerup types
const POWERUP_TYPES = {
    SPEED: { color: '#22c1c3', name: '加速', icon: '⚡' },
    BIGGER: { color: '#f59e0b', name: '扩大', icon: '↕' },
    SLOW_BALL: { color: '#8b5cf6', name: '减速球', icon: '🐢' },
    SHIELD: { color: '#ef4444', name: '护盾', icon: '🛡️' },
    BONUS: { color: '#ffd700', name: '加分', icon: '⭐' }
};

// Difficulty levels
const DIFFICULTY_LEVELS = {
    EASY: { name: '简单', aiSpeed: 2.5, ballSpeedMultiplier: 0.8 },
    NORMAL: { name: '普通', aiSpeed: 4.0, ballSpeedMultiplier: 1.0 },
    HARD: { name: '困难', aiSpeed: 5.5, ballSpeedMultiplier: 1.2 }
};

// Game modes
const GAME_MODES = {
    VERSUS: { name: '人机对战', description: '与电脑AI对战' },
    TWO_PLAYER: { name: '双人对战', description: '本地双人对战 - 玩家1 vs 玩家2' },
    SURVIVAL: { name: '生存模式', description: '障碍物越来越多，生存越久越好' },
    COMPETITIVE: { name: '竞技模式', description: '限时竞技，60秒内得分最高' },
    ENDLESS: { name: '无尽模式', description: '难度递增，挑战极限' }
};

// Shop items
const SHOP_ITEMS = {
    permanent_speed: { id: 'permanent_speed', name: '永久加速', type: 'skill', price: 100, description: '球拍移动速度永久提升10%', icon: '⚡' },
    permanent_bigger: { id: 'permanent_bigger', name: '永久扩大', type: 'skill', price: 150, description: '球拍高度永久提升10%', icon: '↕' },
    coin_doubler: { id: 'coin_doubler', name: '金币双倍', type: 'skill', price: 200, description: '金币获取双倍', icon: '💰' },
    shield_boost: { id: 'shield_boost', name: '护盾强化', type: 'skill', price: 250, description: '护盾持续时间延长50%', icon: '🛡️' },
    blue_paddle: { id: 'blue_paddle', name: '蓝色球拍', type: 'paddle', price: 50, description: '酷炫的蓝色球拍', color: '#3b82f6' },
    red_paddle: { id: 'red_paddle', name: '红色球拍', type: 'paddle', price: 50, description: '热情的红色球拍', color: '#ef4444' },
    green_paddle: { id: 'green_paddle', name: '绿色球拍', type: 'paddle', price: 50, description: '清新的绿色球拍', color: '#10b981' },
    gold_ball: { id: 'gold_ball', name: '金色球', type: 'ball', price: 100, description: '闪耀的金色球', color: '#ffd700' },
    silver_ball: { id: 'silver_ball', name: '银色球', type: 'ball', price: 100, description: '纯净的银色球', color: '#c0c0c0' },
    purple_ball: { id: 'purple_ball', name: '紫色球', type: 'ball', price: 100, description: '神秘的紫色球', color: '#a855f7' },
    starry_bg: { id: 'starry_bg', name: '星空背景', type: 'background', price: 150, description: '美丽的星空背景', bgImage: 'linear-gradient(180deg, #0f1724, #1e1b4b)' },
    sunset_bg: { id: 'sunset_bg', name: '日落背景', type: 'background', price: 150, description: '温暖的日落背景', bgImage: 'linear-gradient(180deg, #1e3a8a, #7c2d12)' }
};

// Game state
let leftPaddle = {
    x: PADDLE_PADDING,
    y: (HEIGHT - PADDLE_HEIGHT) / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    vy: 0
};

let rightPaddle = {
    x: WIDTH - PADDLE_PADDING - PADDLE_WIDTH,
    y: (HEIGHT - PADDLE_HEIGHT) / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    vy: 0
};

let ball = {
    x: WIDTH / 2,
    y: HEIGHT / 2,
    vx: INITIAL_BALL_SPEED * (Math.random() > 0.5 ? 1 : -1),
    vy: (Math.random() * 2 - 1) * INITIAL_BALL_SPEED,
    speed: INITIAL_BALL_SPEED,
    radius: BALL_RADIUS
};

let playerScore = 0;
let computerScore = 0;
let currentDifficulty = 'NORMAL';
let highScore = 0;
let currentGameMode = 'VERSUS';
let serveSide = 'left'; // left or right

let animationId = null;
let running = false;
let mouseActive = false;

// 音效系统
let audioContext = null;
let soundEnabled = true;
let bgMusicEnabled = false;
let bgMusicOscillator = null;
let bgMusicGain = null;
let sfxVolume = 0.5;
let musicVolume = 0.3;

// 护盾过渡动画
let shieldTransition = 0;
let shieldTransition2 = 0;
let shieldTransitionSpeed = 0.1;

// 累计击中道具球计数器
let powerupsHitCount = 0;
const POWERUPS_HIT_BONUS = 5;

// 障碍物板砖系统
let obstacles = [];
let obstacleTimer = 0;
let obstacleParticles = [];

// 成就系统
const ACHIEVEMENTS = {
    FIRST_HIT: { name: '初次得分', description: '第一次接住球', unlocked: false },
    POWERUP_MASTER: { name: '道具大师', description: '累计击中10个道具球', unlocked: false, progress: 0, target: 10 },
    SCORE_50: { name: '半百高手', description: '单局得分达到50', unlocked: false },
    SCORE_100: { name: '百战百胜', description: '单局得分达到100', unlocked: false },
    COMBO_10: { name: '连击达人', description: '连续击球10次', unlocked: false, progress: 0, target: 10 },
    STREAK_5: { name: '连胜五局', description: '连续赢电脑/玩家2 5次', unlocked: false, progress: 0, target: 5 },
    PERFECT_GAME: { name: '完美游戏', description: '单局不失分，电脑/玩家2得分为0', unlocked: false },
    HIGH_SCORE_200: { name: '传奇玩家', description: '历史最高分达到200', unlocked: false }
};

let computerWinStreak = 0;
let playerWinStreak = 0;
let consecutiveHits = 0;
let playerCoins = 0;
let bonusBallCount = 0;
let obstacleDestroyedCount = 0;

// 游戏模式相关变量
let twoPlayerControls = { left: 'keyboard', right: 'keyboard' };
let gameStartTime = 0;
let survivalTime = 0;
let endlessDifficulty = 1.0;

let powerupTimer = 0;
let playerPowerups = {
    SPEED: { active: false, endTime: 0 },
    BIGGER: { active: false, endTime: 0 },
    SLOW_BALL: { active: false, endTime: 0 },
    SHIELD: { active: false, endTime: 0 }
};
let computerPowerups = {
    SPEED: { active: false, endTime: 0 },
    BIGGER: { active: false, endTime: 0 },
    SLOW_BALL: { active: false, endTime: 0 },
    SHIELD: { active: false, endTime: 0 }
};
let originalPaddleSpeed = 6.5;
let playerPaddleSpeed = 6.5;
let computerPaddleSpeed = 4.0;
let powerups = [];

// 装备系统
let equippedPaddle = 'default';
let equippedBall = 'default';
let equippedBackground = 'default';
let equippedPaddle2 = 'default';
let PERMANENT_SPEED_BONUS = 0;
let PERMANENT_HEIGHT_BONUS = 0;
let COIN_MULTIPLIER = 1;
let SHIELD_DURATION_MULTIPLIER = 1;

const keyState = {};

// Helpers
function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
}

// 关闭所有弹窗
window.closeAllModals = function() {
    document.getElementById('achievementPanel').classList.add('hidden');
    document.getElementById('shopPanel').classList.add('hidden');
    document.getElementById('modePanel').classList.add('hidden');
    document.getElementById('volumePanel').classList.add('hidden');
    document.getElementById('servePanel').classList.add('hidden');
};

// 颜色插值函数（用于护盾过渡动画）
function lerpColor(color1, color2, t) {
    const r1 = parseInt(color1.slice(1, 3), 16);
    const g1 = parseInt(color1.slice(3, 5), 16);
    const b1 = parseInt(color1.slice(5, 7), 16);
    const r2 = parseInt(color2.slice(1, 3), 16);
    const g2 = parseInt(color2.slice(3, 5), 16);
    const b2 = parseInt(color2.slice(5, 7), 16);
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function resetBall(servingToRight = true) {
    ball.x = WIDTH / 2;
    ball.y = HEIGHT / 2;
    ball.speed = INITIAL_BALL_SPEED * DIFFICULTY_LEVELS[currentDifficulty].ballSpeedMultiplier;
    const angle = (Math.random() * Math.PI / 4) - (Math.PI / 8);
    const direction = servingToRight ? 1 : -1;
    ball.vx = direction * ball.speed * Math.cos(angle);
    ball.vy = ball.speed * Math.sin(angle);
}

function updateScores() {
    playerScoreEl.textContent = `玩家1: ${playerScore}`;
    computerScoreEl.textContent = currentGameMode === 'TWO_PLAYER' ? `玩家2: ${computerScore}` : `电脑: ${computerScore}`;
    highScoreEl.textContent = `最高分: ${highScore}`;
    playerCoinsEl.textContent = `💰 ${playerCoins}`;
}

function updateCoinDisplay() {
    playerCoinsEl.textContent = `💰 ${playerCoins}`;
}

// 音效系统
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
}

function playHitSound() {
    if (!soundEnabled || !audioContext || sfxVolume <= 0) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(440, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1 * sfxVolume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.15);
}

function playScoreSound() {
    if (!soundEnabled || !audioContext || sfxVolume <= 0) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(987, audioContext.currentTime);
    osc.frequency.setValueAtTime(1318, audioContext.currentTime + 0.1);
    gain.gain.setValueAtTime(0.15 * sfxVolume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.2);
}

function playWallHitSound() {
    if (!soundEnabled || !audioContext || sfxVolume <= 0) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1047, audioContext.currentTime + 0.1);
    osc.frequency.exponentialRampToValueAtTime(1568, audioContext.currentTime + 0.2);
    gain.gain.setValueAtTime(0.15 * sfxVolume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.3);
}

function playPowerupSound() {
    if (!soundEnabled || !audioContext || sfxVolume <= 0) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523, audioContext.currentTime);
    osc.frequency.setValueAtTime(659, audioContext.currentTime + 0.1);
    osc.frequency.setValueAtTime(784, audioContext.currentTime + 0.2);
    osc.frequency.setValueAtTime(1047, audioContext.currentTime + 0.3);
    gain.gain.setValueAtTime(0.2 * sfxVolume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.4);
}

function playBonusSound() {
    if (!soundEnabled || !audioContext || sfxVolume <= 0) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1047, audioContext.currentTime + 0.1);
    gain.gain.setValueAtTime(0.15 * sfxVolume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.15);
}

function playSideHitSound() {
    if (!soundEnabled || !audioContext || sfxVolume <= 0) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(200, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, audioContext.currentTime + 0.1);
    gain.gain.setValueAtTime(0.08 * sfxVolume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.1);
}

function playObstacleHitSound() {
    if (!soundEnabled || !audioContext || sfxVolume <= 0) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(400, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.15);
    gain.gain.setValueAtTime(0.1 * sfxVolume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.15);
}

function playAchievementSound() {
    if (!soundEnabled || !audioContext || sfxVolume <= 0) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(500, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.2);
    gain.gain.setValueAtTime(0.15 * sfxVolume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.2);
}

function playShieldSound() {
    if (!soundEnabled || !audioContext || sfxVolume <= 0) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, audioContext.currentTime + 0.3);
    gain.gain.setValueAtTime(0.12 * sfxVolume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.3);
}

function startBackgroundMusic() {
    if (!bgMusicEnabled || !audioContext || bgMusicGain) return;
    bgMusicGain = audioContext.createGain();
    bgMusicGain.gain.setValueAtTime(musicVolume * 0.3, audioContext.currentTime);
    bgMusicGain.connect(audioContext.destination);

    const melody = [523, 587, 659, 698, 784, 880, 988, 1047];
    let noteIndex = 0;

    function playNote() {
        if (!bgMusicEnabled) return;
        const osc = audioContext.createOscillator();
        const noteGain = audioContext.createGain();
        osc.frequency.setValueAtTime(melody[noteIndex], audioContext.currentTime);
        osc.connect(noteGain);
        noteGain.connect(bgMusicGain);
        noteGain.gain.setValueAtTime(0, audioContext.currentTime);
        noteGain.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + 0.05);
        noteGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        osc.start(audioContext.currentTime);
        osc.stop(audioContext.currentTime + 0.3);
        noteIndex = (noteIndex + 1) % melody.length;
        if (bgMusicEnabled) {
            setTimeout(playNote, 350);
        }
    }
    playNote();
}

function stopBackgroundMusic() {
    if (bgMusicGain) {
        bgMusicGain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.5);
        setTimeout(() => {
            bgMusicGain = null;
        }, 500);
    }
}

// 道具系统
function spawnPowerup() {
    const types = Object.keys(POWERUP_TYPES);
    const randomType = types[Math.floor(Math.random() * types.length)];

    const x = WIDTH * 0.3 + Math.random() * (WIDTH * 0.4);
    const y = 50 + Math.random() * (HEIGHT - 100);

    powerups.push({
        x: x,
        y: y,
        type: randomType,
        active: true
    });
}

function updatePowerups(dt) {
    const now = Date.now();

    powerupTimer += dt;
    if (powerupTimer >= POWERUP_SPAWN_INTERVAL && powerups.length < 3) {
        spawnPowerup();
        powerupTimer = 0;
    }

    for (let i = powerups.length - 1; i >= 0; i--) {
        const powerup = powerups[i];
        const dx = ball.x - powerup.x;
        const dy = ball.y - powerup.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < ball.radius + POWERUP_RADIUS) {
            if (ball.vx > 0) {
                activatePowerup(powerup.type);
                powerups.splice(i, 1);
            } else {
                activateComputerPowerup(powerup.type);
                powerups.splice(i, 1);
                if (currentGameMode === 'TWO_PLAYER') {
                    powerupsHitCount += 1;
                    if (powerupsHitCount % POWERUPS_HIT_BONUS === 0) {
                        computerScore += 10;
                        updateScores();
                    }
                }
            }
        }
    }

    updatePowerupEffects(now);
    updateComputerPowerupEffects(now);
}

function activatePowerup(type) {
    const now = Date.now();

    if (type === 'BONUS') {
        playerScore += 5;
        updateScores();
        powerupsHitCount += 1;
        bonusBallCount += 1;
        checkAchievements();
        playBonusSound();
        return;
    }

    playerPowerups[type].active = true;
    playerPowerups[type].endTime = now + POWERUP_DURATION * SHIELD_DURATION_MULTIPLIER;
    powerupsHitCount += 1;

    if (powerupsHitCount % POWERUPS_HIT_BONUS === 0) {
        playerScore += 10;
        updateScores();
    }

    playPowerupSound();

    if (type === 'BIGGER') {
        leftPaddle.height = PADDLE_HEIGHT * (1 + PERMANENT_HEIGHT_BONUS) * 1.5;
        leftPaddle.y = clamp(leftPaddle.y, 0, HEIGHT - leftPaddle.height);
    }

    if (type === 'SLOW_BALL') {
        ball.speed = Math.max(INITIAL_BALL_SPEED, ball.speed * 0.6);
        const angle = Math.atan2(ball.vy, ball.vx);
        ball.vx = ball.speed * Math.cos(angle);
        ball.vy = ball.speed * Math.sin(angle);
    }
}

function activateComputerPowerup(type) {
    const now = Date.now();

    if (type === 'BONUS') {
        if (currentGameMode === 'TWO_PLAYER') {
            computerScore += 5;
            updateScores();
        }
        playBonusSound();
        return;
    }

    computerPowerups[type].active = true;
    computerPowerups[type].endTime = now + POWERUP_DURATION * SHIELD_DURATION_MULTIPLIER;
    playPowerupSound();

    if (type === 'BIGGER') {
        rightPaddle.height = PADDLE_HEIGHT * 1.5;
        rightPaddle.y = clamp(rightPaddle.y, 0, HEIGHT - rightPaddle.height);
    }
}

function updatePowerupEffects(now) {
    for (const type in playerPowerups) {
        if (playerPowerups[type].active && now >= playerPowerups[type].endTime) {
            playerPowerups[type].active = false;
            playerPowerups[type].endTime = 0;

            if (type === 'BIGGER') {
                leftPaddle.height = PADDLE_HEIGHT * (1 + PERMANENT_HEIGHT_BONUS);
                leftPaddle.y = clamp(leftPaddle.y, 0, HEIGHT - leftPaddle.height);
            }
        }
    }
}

function updateComputerPowerupEffects(now) {
    for (const type in computerPowerups) {
        if (computerPowerups[type].active && now >= computerPowerups[type].endTime) {
            computerPowerups[type].active = false;
            computerPowerups[type].endTime = 0;

            if (type === 'BIGGER') {
                rightPaddle.height = PADDLE_HEIGHT;
                rightPaddle.y = clamp(rightPaddle.y, 0, HEIGHT - rightPaddle.height);
            }
        }
    }
}

// 障碍物系统
function spawnObstacle() {
    const x = WIDTH * 0.25 + Math.random() * (WIDTH * 0.5);
    const y = 50 + Math.random() * (HEIGHT - 100);

    obstacles.push({
        x: x,
        y: y,
        width: OBSTACLE_WIDTH,
        height: OBSTACLE_HEIGHT,
        health: OBSTACLE_MAX_HEALTH,
        active: true
    });
}

function updateObstacles(dt) {
    const now = Date.now();

    obstacleTimer += dt;

    let spawnInterval = OBSTACLE_SPAWN_INTERVAL;
    let maxObstacles = OBSTACLE_MAX_COUNT;

    if (currentGameMode === 'SURVIVAL') {
        survivalTime += dt;
        const difficultyMultiplier = Math.min(2.0, 1 + survivalTime / 60);
        spawnInterval = OBSTACLE_SPAWN_INTERVAL / difficultyMultiplier;
        maxObstacles = OBSTACLE_MAX_COUNT + Math.floor(survivalTime / 10);
    }

    if (obstacleTimer >= spawnInterval && obstacles.length < maxObstacles) {
        spawnObstacle();
        obstacleTimer = 0;
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obstacle = obstacles[i];
        if (!obstacle.active) continue;

        if (ball.x + ball.radius > obstacle.x &&
            ball.x - ball.radius < obstacle.x + obstacle.width &&
            ball.y + ball.radius > obstacle.y &&
            ball.y - ball.radius < obstacle.y + obstacle.height) {

            obstacle.health -= 1;
            playObstacleHitSound();

            if (obstacle.health > 0) {
                ball.vx = -ball.vx;
            } else {
                createObstacleParticles(obstacle);
                ball.vx = -ball.vx;
                obstacleDestroyedCount++;
                checkAchievements();
                obstacles.splice(i, 1);
            }
        }
    }

    updateObstacleParticles(dt);
}

function createObstacleParticles(obstacle) {
    const centerX = obstacle.x + obstacle.width / 2;
    const centerY = obstacle.y + obstacle.height / 2;

    for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 / 8) * i;
        const speed = 2 + Math.random() * 2;

        obstacleParticles.push({
            x: centerX,
            y: centerY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1.0,
            size: 3 + Math.random() * 3,
            color: obstacle.health === 1 ? '#ff4444' : (obstacle.health === 2 ? '#ffaa00' : '#44ff44')
        });
    }
}

function updateObstacleParticles(dt) {
    for (let i = obstacleParticles.length - 1; i >= 0; i--) {
        const particle = obstacleParticles[i];

        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= dt / 500;

        if (particle.life <= 0) {
            obstacleParticles.splice(i, 1);
        }
    }
}

// 成就系统
function checkAchievements() {
    let newUnlock = null;

    if (!ACHIEVEMENTS.FIRST_HIT.unlocked && playerScore >= 1) {
        ACHIEVEMENTS.FIRST_HIT.unlocked = true;
        newUnlock = ACHIEVEMENTS.FIRST_HIT;
    }

    if (!ACHIEVEMENTS.POWERUP_MASTER.unlocked && powerupsHitCount >= ACHIEVEMENTS.POWERUP_MASTER.target) {
        ACHIEVEMENTS.POWERUP_MASTER.unlocked = true;
        newUnlock = ACHIEVEMENTS.POWERUP_MASTER;
    }

    if (!ACHIEVEMENTS.SCORE_50.unlocked && playerScore >= 50) {
        ACHIEVEMENTS.SCORE_50.unlocked = true;
        newUnlock = ACHIEVEMENTS.SCORE_50;
    }

    if (!ACHIEVEMENTS.SCORE_100.unlocked && playerScore >= 100) {
        ACHIEVEMENTS.SCORE_100.unlocked = true;
        newUnlock = ACHIEVEMENTS.SCORE_100;
    }

    if (!ACHIEVEMENTS.COMBO_10.unlocked && consecutiveHits >= ACHIEVEMENTS.COMBO_10.target) {
        ACHIEVEMENTS.COMBO_10.unlocked = true;
        newUnlock = ACHIEVEMENTS.COMBO_10;
    }

    if (!ACHIEVEMENTS.STREAK_5.unlocked && playerWinStreak >= ACHIEVEMENTS.STREAK_5.target) {
        ACHIEVEMENTS.STREAK_5.unlocked = true;
        newUnlock = ACHIEVEMENTS.STREAK_5;
    }

    if (!ACHIEVEMENTS.PERFECT_GAME.unlocked && computerScore === 0 && playerScore >= 10) {
        ACHIEVEMENTS.PERFECT_GAME.unlocked = true;
        newUnlock = ACHIEVEMENTS.PERFECT_GAME;
    }

    if (!ACHIEVEMENTS.HIGH_SCORE_200.unlocked && highScore >= 200) {
        ACHIEVEMENTS.HIGH_SCORE_200.unlocked = true;
        newUnlock = ACHIEVEMENTS.HIGH_SCORE_200;
    }

    if (newUnlock) {
        showAchievementNotification(newUnlock);
        saveAchievements();
    }
}

function showAchievementNotification(achievement) {
    const display = document.getElementById('achievementDisplay');
    display.innerHTML = `
        <div class="achievement-notification" style="background: rgba(34, 193, 195, 0.15); padding: 8px 16px; border-radius: 6px; border: 1px solid var(--accent); display: inline-block;">
            🏆 <strong>解锁成就</strong>: ${achievement.name} - ${achievement.description}
        </div>
    `;
    display.style.animation = 'none';
    display.offsetHeight;
    display.style.animation = 'fadeInOut 4s';
    playAchievementSound();
}

function saveAchievements() {
    const achievementData = {};
    for (const key in ACHIEVEMENTS) {
        achievementData[key] = {
            unlocked: ACHIEVEMENTS[key].unlocked,
            progress: ACHIEVEMENTS[key].progress || 0
        };
    }
    localStorage.setItem('pongAchievements', JSON.stringify(achievementData));
}

function loadAchievements() {
    const saved = localStorage.getItem('pongAchievements');
    if (saved) {
        const achievementData = JSON.parse(saved);
        for (const key in achievementData) {
            if (ACHIEVEMENTS[key]) {
                ACHIEVEMENTS[key].unlocked = achievementData[key].unlocked;
                ACHIEVEMENTS[key].progress = achievementData[key].progress || 0;
            }
        }
    }
}

function renderAchievements() {
    const list = document.getElementById('achievementList');
    list.innerHTML = '';

    for (const [key, achievement] of Object.entries(ACHIEVEMENTS)) {
        const div = document.createElement('div');
        div.style.cssText = `
            background: ${achievement.unlocked ? 'rgba(34, 193, 195, 0.15)' : 'rgba(255,255,255,0.03)'};
            border: ${achievement.unlocked ? '1px solid var(--accent)' : '1px solid rgba(255,255,255,0.1)'};
            border-radius: 8px;
            padding: 12px;
        `;
        div.innerHTML = `
            <div style="font-weight: 600; color: ${achievement.unlocked ? 'var(--accent)' : 'var(--white)'};">
                ${achievement.unlocked ? '✅ ' : '🔒 '}${achievement.name}
            </div>
            <div style="font-size: 12px; color: var(--muted); margin-top: 4px;">${achievement.description}</div>
        `;
        list.appendChild(div);
    }
}

// 商店系统
function renderShop() {
    const list = document.getElementById('shopList');
    list.innerHTML = '';

    for (const [key, item] of Object.entries(SHOP_ITEMS)) {
        const isBought = localStorage.getItem(`pong_bought_${item.id}`);
        const isEquipped = (item.type === 'paddle' && equippedPaddle === item.id) ||
                          (item.type === 'ball' && equippedBall === item.id) ||
                          (item.type === 'background' && equippedBackground === item.id);

        let buttonHtml = '';
        if (isBought) {
            if (isEquipped) {
                buttonHtml = `<button disabled style="width: 100%; padding: 6px; background: rgba(34, 193, 195, 0.3); color: var(--accent); border: none; border-radius: 4px; font-weight: 600; cursor: not-allowed;">已装备</button>`;
            } else {
                buttonHtml = `<button onclick="equipItem('${item.id}')" style="width: 100%; padding: 6px; background: var(--accent); color: #022027; border: none; border-radius: 4px; font-weight: 600; cursor: pointer;">装备</button>`;
            }
        } else {
            buttonHtml = `<button onclick="buyItem('${item.id}')" style="width: 100%; padding: 6px; background: var(--accent); color: #022027; border: none; border-radius: 4px; font-weight: 600; cursor: pointer;" ${playerCoins < item.price ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}>购买 💰${item.price}</button>`;
        }

        const div = document.createElement('div');
        div.style.cssText = `
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 8px;
            padding: 12px;
            text-align: center;
        `;
        div.innerHTML = `
            <div style="font-size: 24px; margin-bottom: 8px;">${item.icon}</div>
            <div style="font-weight: 600; font-size: 13px; color: var(--white);">${item.name}</div>
            <div style="font-size: 11px; color: var(--muted); margin: 4px 0 8px;">${item.description}</div>
            ${buttonHtml}
        `;
        list.appendChild(div);
    }

    document.getElementById('shopCoins').textContent = playerCoins;
}

function buyItem(itemId) {
    const item = SHOP_ITEMS[itemId];
    if (!item) return;

    if (playerCoins < item.price) {
        showPurchaseNotification('购买失败', '金币不足！', false);
        return;
    }

    const isBought = localStorage.getItem(`pong_bought_${itemId}`);
    if (isBought) {
        showPurchaseNotification('购买失败', '已经购买过了！', false);
        return;
    }

    playerCoins -= item.price;
    localStorage.setItem(`pong_bought_${itemId}`, 'true');
    updateCoinDisplay();
    saveGameData();

    if (item.type === 'skill') {
        if (item.id === 'permanent_speed') {
            PERMANENT_SPEED_BONUS += 0.1;
            playerPaddleSpeed *= 1.1;
        } else if (item.id === 'permanent_bigger') {
            PERMANENT_HEIGHT_BONUS += 0.1;
            leftPaddle.height = PADDLE_HEIGHT * (1 + PERMANENT_HEIGHT_BONUS);
        } else if (item.id === 'coin_doubler') {
            COIN_MULTIPLIER = 2;
        } else if (item.id === 'shield_boost') {
            SHIELD_DURATION_MULTIPLIER = 1.5;
        }
    }

    showPurchaseNotification('购买成功', `${item.name} 已购买！`, true);
    renderShop();
}

function equipItem(itemId) {
    const item = SHOP_ITEMS[itemId];
    if (!item) return;

    if (item.type === 'paddle') {
        equippedPaddle = itemId;
    } else if (item.type === 'ball') {
        equippedBall = itemId;
    } else if (item.type === 'background') {
        equippedBackground = itemId;
        applyBackground();
    }

    saveGameData();
    renderShop();
}

function showPurchaseNotification(title, message, success) {
    const display = document.getElementById('achievementDisplay');
    const icon = success ? '✅' : '❌';
    const bgColor = success ? 'rgba(34, 193, 195, 0.15)' : 'rgba(239, 68, 68, 0.15)';
    const borderColor = success ? 'var(--accent)' : '#ef4444';
    const textColor = success ? 'var(--accent)' : '#ef4444';

    display.innerHTML = `
        <div class="achievement-notification" style="background: ${bgColor}; padding: 8px 16px; border-radius: 6px; border: 1px solid ${borderColor}; display: inline-block;">
            ${icon} <strong>${title}</strong>: ${message}
        </div>
    `;
    display.style.animation = 'none';
    display.offsetHeight;
    display.style.animation = 'fadeInOut 4s';
}

// 游戏模式系统
function renderModes() {
    const list = document.getElementById('modeList');
    list.innerHTML = '';

    for (const [key, mode] of Object.entries(GAME_MODES)) {
        const isSelected = currentGameMode === key;
        const div = document.createElement('div');
        div.style.cssText = `
            background: ${isSelected ? 'rgba(34, 193, 195, 0.2)' : 'rgba(255,255,255,0.05)'};
            border: ${isSelected ? '2px solid var(--accent)' : '1px solid rgba(255,255,255,0.1)'};
            border-radius: 8px;
            padding: 16px;
            cursor: pointer;
            transition: all 0.2s;
            text-align: center;
        `;
        div.innerHTML = `
            <div style="font-size: 24px; margin-bottom: 8px;">${isSelected ? '✓ ' : ''}${mode.name}</div>
            <div style="font-size: 12px; color: var(--muted);">${mode.description}</div>
        `;
        div.onclick = () => {
            currentGameMode = key;
            modeText.textContent = mode.name;
            resetGame();
            renderModes();
            closeAllModals();
        };
        list.appendChild(div);
    }
}

// 发球选择系统
function renderServeList() {
    const list = document.getElementById('serveList');
    list.innerHTML = '';

    const serveOptions = [
        { key: 'left', name: '左侧发球', icon: '⬅️', description: '球向左侧发球，左侧玩家先发' },
        { key: 'right', name: '右侧发球', icon: '➡️', description: '球向右侧发球，右侧玩家先发' }
    ];

    for (const option of serveOptions) {
        const div = document.createElement('div');
        div.style.cssText = `
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 8px;
            padding: 16px;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 12px;
            transition: all 0.2s;
        `;
        div.innerHTML = `
            <div style="font-size: 28px;">${option.icon}</div>
            <div>
                <div style="font-weight: 600; font-size: 14px; color: var(--white);">${option.name}</div>
                <div style="font-size: 12px; color: var(--muted); margin-top: 2px;">${option.description}</div>
            </div>
        `;
        div.onclick = () => {
            serveSide = option.key;
            resetBall(serveSide === 'right');
            serveBtn.classList.add('hidden');
            closeAllModals();
        };
        list.appendChild(div);
    }
}

// 背景应用
function applyBackground() {
    if (equippedBackground !== 'default' && SHOP_ITEMS[equippedBackground]) {
        document.body.style.background = SHOP_ITEMS[equippedBackground].bgImage;
    } else {
        document.body.style.background = 'linear-gradient(180deg, var(--bg), #071024)';
    }
}

// 数据保存和加载
function saveGameData() {
    const gameData = {
        highScore: highScore,
        coins: playerCoins,
        paddle: equippedPaddle,
        ball: equippedBall,
        background: equippedBackground,
        paddle2: equippedPaddle2,
        permanentSpeed: PERMANENT_SPEED_BONUS,
        permanentHeight: PERMANENT_HEIGHT_BONUS,
        coinMultiplier: COIN_MULTIPLIER,
        shieldMultiplier: SHIELD_DURATION_MULTIPLIER
    };
    localStorage.setItem('pongGameData', JSON.stringify(gameData));
}

function loadGameData() {
    const saved = localStorage.getItem('pongGameData');
    if (saved) {
        const parsed = JSON.parse(saved);
        highScore = parsed.highScore || 0;
        playerCoins = parsed.coins || 0;
        equippedPaddle = parsed.paddle || 'default';
        equippedBall = parsed.ball || 'default';
        equippedBackground = parsed.background || 'default';
        equippedPaddle2 = parsed.paddle2 || 'default';
        PERMANENT_SPEED_BONUS = parsed.permanentSpeed || 0;
        PERMANENT_HEIGHT_BONUS = parsed.permanentHeight || 0;
        COIN_MULTIPLIER = parsed.coinMultiplier || 1;
        SHIELD_DURATION_MULTIPLIER = parsed.shieldMultiplier || 1;

        playerPaddleSpeed = originalPaddleSpeed * (1 + PERMANENT_SPEED_BONUS);
        leftPaddle.height = PADDLE_HEIGHT * (1 + PERMANENT_HEIGHT_BONUS);
        applyBackground();
    }
}

// 游戏控制
function resetGame() {
    playerScore = 0;
    computerScore = 0;
    powerupsHitCount = 0;
    bonusBallCount = 0;
    consecutiveHits = 0;
    obstacleDestroyedCount = 0;
    obstacles = [];
    obstacleParticles = [];
    obstacleTimer = 0;
    gameStartTime = 0;
    survivalTime = 0;
    endlessDifficulty = 1.0;

    powerups = [];
    powerupTimer = 0;

    playerPowerups = {
        SPEED: { active: false, endTime: 0 },
        BIGGER: { active: false, endTime: 0 },
        SLOW_BALL: { active: false, endTime: 0 },
        SHIELD: { active: false, endTime: 0 }
    };

    computerPowerups = {
        SPEED: { active: false, endTime: 0 },
        BIGGER: { active: false, endTime: 0 },
        SLOW_BALL: { active: false, endTime: 0 },
        SHIELD: { active: false, endTime: 0 }
    };

    shieldTransition = 0;
    shieldTransition2 = 0;

    leftPaddle.height = PADDLE_HEIGHT * (1 + PERMANENT_HEIGHT_BONUS);
    leftPaddle.y = (HEIGHT - leftPaddle.height) / 2;
    rightPaddle.height = PADDLE_HEIGHT;
    rightPaddle.y = (HEIGHT - rightPaddle.height) / 2;

    updateScores();
    updateCoinDisplay();
    resetBall(true);

    if (currentGameMode === 'TWO_PLAYER') {
        serveBtn.classList.remove('hidden');
        resetBall(false);
        ball.vx = 0;
        ball.vy = 0;
    } else {
        serveBtn.classList.add('hidden');
    }

    updateControlHint();
}

function updateControlHint() {
    if (currentGameMode === 'TWO_PLAYER') {
        controlHint.textContent = '控件：左侧玩家↑↓键 | 右侧玩家W/S键 | 空格暂停';
    } else {
        controlHint.textContent = '控件：全窗口鼠标/↑↓键控制球拍 | 空格暂停 | 击中道具获取特殊能力';
    }
}

// 输入处理
function canvasMouseY(evtY) {
    const rect = canvas.getBoundingClientRect();
    const scaleY = canvas.height / rect.height;
    const y = (evtY - rect.top) * scaleY;
    leftPaddle.y = clamp(y - leftPaddle.height / 2, 0, HEIGHT - leftPaddle.height);
}

canvas.addEventListener('mousemove', (e) => {
    if (currentGameMode !== 'TWO_PLAYER') {
        canvasMouseY(e.clientY);
        mouseActive = true;
    }
});

canvas.addEventListener('mouseleave', () => {
    mouseActive = false;
});

canvas.addEventListener('touchmove', (e) => {
    if (currentGameMode !== 'TWO_PLAYER' && e.touches && e.touches.length > 0) {
        canvasMouseY(e.touches[0].clientY);
        mouseActive = true;
        e.preventDefault();
    }
}, { passive: false });

canvas.addEventListener('touchend', () => {
    mouseActive = false;
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        keyState[e.key] = true;
        mouseActive = false;
    }
    if (e.key === 'w' || e.key === 'W' || e.key === 's' || e.key === 'S') {
        keyState[e.key] = true;
    }
    if (e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        toggleRunning();
    }
    if (e.key === 'Escape') {
        closeAllModals();
    }
});

window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        keyState[e.key] = false;
    }
    if (e.key === 'w' || e.key === 'W' || e.key === 's' || e.key === 'S') {
        keyState[e.key] = false;
    }
});

startBtn.addEventListener('click', () => {
    initAudio();
    if (bgMusicEnabled && musicVolume > 0) {
        startBackgroundMusic();
    }
    toggleRunning();
});

resetBtn.addEventListener('click', () => {
    resetGame();
});

// 设置按钮
document.getElementById('settingsBtn').addEventListener('click', () => {
    closeAllModals();
    document.getElementById('volumePanel').classList.remove('hidden');
});

// 成就按钮
document.getElementById('achievementBtn').addEventListener('click', () => {
    closeAllModals();
    renderAchievements();
    document.getElementById('achievementPanel').classList.remove('hidden');
});

// 商店按钮
document.getElementById('shopBtn').addEventListener('click', () => {
    closeAllModals();
    renderShop();
    document.getElementById('shopPanel').classList.remove('hidden');
});

// 模式按钮
document.getElementById('modeBtn').addEventListener('click', () => {
    closeAllModals();
    renderModes();
    document.getElementById('modePanel').classList.remove('hidden');
});

// 难度选择
document.getElementById('difficultySelect').addEventListener('change', () => {
    const selectedDifficulty = document.getElementById('difficultySelect').value;
    currentDifficulty = selectedDifficulty.toUpperCase();
    resetGame();
});

// 音量控制
document.getElementById('sfxVolumeSlider').addEventListener('input', (e) => {
    sfxVolume = e.target.value / 100;
    document.getElementById('sfxVolumeValue').textContent = e.target.value;
});

document.getElementById('bgMusicVolumeSlider').addEventListener('input', (e) => {
    musicVolume = e.target.value / 100;
    document.getElementById('bgMusicVolumeValue').textContent = e.target.value;
    if (bgMusicEnabled) {
        if (bgMusicGain) {
            bgMusicGain.gain.setValueAtTime(musicVolume * 0.3, audioContext.currentTime);
        }
    }
});

// 发球按钮
serveBtn.addEventListener('click', () => {
    closeAllModals();
    renderServeList();
    document.getElementById('servePanel').classList.remove('hidden');
});

// 游戏物理和AI
function update(dt) {
    const now = Date.now();

    if (!mouseActive) {
        let currentSpeed = playerPaddleSpeed;
        if (playerPowerups.SPEED.active) {
            currentSpeed *= 1.5;
        }

        if (keyState.ArrowUp) leftPaddle.y -= currentSpeed;
        if (keyState.ArrowDown) leftPaddle.y += currentSpeed;
        leftPaddle.y = clamp(leftPaddle.y, 0, HEIGHT - leftPaddle.height);
    }

    if (currentGameMode === 'TWO_PLAYER') {
        if (keyState.w || keyState.W) rightPaddle.y -= playerPaddleSpeed;
        if (keyState.s || keyState.S) rightPaddle.y += playerPaddleSpeed;
        rightPaddle.y = clamp(rightPaddle.y, 0, HEIGHT - rightPaddle.height);
    } else if (ball.vx > 0) {
        const targetY = ball.y - rightPaddle.height / 2;
        const delta = targetY - rightPaddle.y;
        const difficulty = DIFFICULTY_LEVELS[currentDifficulty];

        let currentAiSpeed = difficulty.aiSpeed;
        if (computerPowerups.SPEED.active) {
            currentAiSpeed *= 1.5;
        }

        currentAiSpeed *= (1 + Math.min(0.5, (ball.speed - INITIAL_BALL_SPEED) / 8));

        rightPaddle.y += clamp(delta, -currentAiSpeed, currentAiSpeed);
        rightPaddle.y = clamp(rightPaddle.y, 0, HEIGHT - rightPaddle.height);
    } else {
        const targetY = (HEIGHT - rightPaddle.height) / 2;
        const delta = targetY - rightPaddle.y;
        rightPaddle.y += clamp(delta, -1, 1);
    }

    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.y - ball.radius <= 0) {
        ball.y = ball.radius;
        ball.vy = -ball.vy;
        playWallHitSound();
    } else if (ball.y + ball.radius >= HEIGHT) {
        ball.y = HEIGHT - ball.radius;
        ball.vy = -ball.vy;
        playWallHitSound();
    }

    function checkPaddleCollision(paddle) {
        const nearestX = clamp(ball.x, paddle.x, paddle.x + paddle.width);
        const nearestY = clamp(ball.y, paddle.y, paddle.y + paddle.height);
        const dx = ball.x - nearestX;
        const dy = ball.y - nearestY;
        return (dx * dx + dy * dy) <= (ball.radius * ball.radius);
    }

    if (ball.vx < 0 && checkPaddleCollision(leftPaddle)) {
        ball.x = leftPaddle.x + leftPaddle.width + ball.radius;
        reflectFromPaddle(leftPaddle);
        playerScore += 1;
        playerCoins += 1 * COIN_MULTIPLIER;
        consecutiveHits++;
        updateScores();
        updateCoinDisplay();
        checkAchievements();
        playHitSound();
        playScoreSound();
    }

    if (ball.vx > 0 && checkPaddleCollision(rightPaddle)) {
        ball.x = rightPaddle.x - ball.radius;
        reflectFromPaddle(rightPaddle);
        playHitSound();

        if (currentGameMode === 'TWO_PLAYER') {
            computerScore += 1;
            updateScores();
        }
    }

    if (ball.x + ball.radius < 0) {
        if (currentGameMode === 'TWO_PLAYER' && computerPowerups.SHIELD.active) {
            computerPowerups.SHIELD.active = false;
            computerPowerups.SHIELD.endTime = 0;
            playShieldSound();
            resetBall(true);
        } else {
            computerScore += 1;
            updateScores();

            if (currentGameMode === 'TWO_PLAYER') {
                serveSide = 'right';
                resetBall(true);
            } else {
                resetBall(true);
            }
        }
    } else if (ball.x - ball.radius > WIDTH) {
        if (playerPowerups.SHIELD.active) {
            playerPowerups.SHIELD.active = false;
            playerPowerups.SHIELD.endTime = 0;
            playShieldSound();
            resetBall(true);
        } else {
            playerScore += 1;
            playerCoins += 1 * COIN_MULTIPLIER;
            consecutiveHits++;
            updateScores();
            updateCoinDisplay();
            checkAchievements();

            if (currentGameMode === 'TWO_PLAYER') {
                serveSide = 'left';
                resetBall(false);
            } else {
                resetBall(true);
            }
        }
    }

    updatePowerups(dt * 1000);
    updateComputerPowerupEffects(now);
    updateObstacles(dt * 1000);

    const targetShield = playerPowerups.SHIELD.active ? 1 : 0;
    if (shieldTransition < targetShield) {
        shieldTransition = Math.min(targetShield, shieldTransition + shieldTransitionSpeed);
    } else if (shieldTransition > targetShield) {
        shieldTransition = Math.max(targetShield, shieldTransition - shieldTransitionSpeed);
    }

    const targetShield2 = computerPowerups.SHIELD.active ? 1 : 0;
    if (shieldTransition2 < targetShield2) {
        shieldTransition2 = Math.min(targetShield2, shieldTransition2 + shieldTransitionSpeed);
    } else if (shieldTransition2 > targetShield2) {
        shieldTransition2 = Math.max(targetShield2, shieldTransition2 - shieldTransitionSpeed);
    }
}

function reflectFromPaddle(paddle) {
    const relativeIntersectY = (ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2);
    const maxBounce = (5 * Math.PI) / 12;
    const bounceAngle = relativeIntersectY * maxBounce;

    const direction = paddle === leftPaddle ? 1 : -1;

    ball.speed = Math.min(MAX_BALL_SPEED, ball.speed + BALL_SPEED_INCREMENT);

    ball.vx = direction * ball.speed * Math.cos(bounceAngle);
    ball.vy = ball.speed * Math.sin(bounceAngle);

    if (direction === 1) {
        ball.x = paddle.x + paddle.width + ball.radius + 0.5;
    } else {
        ball.x = paddle.x - ball.radius - 0.5;
    }
}

// 绘制
function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 14]);
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2, 0);
    ctx.lineTo(WIDTH / 2, HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    const shieldActive = playerPowerups.SHIELD.active;
    let paddleColor = '#e6eef6';

    if (equippedPaddle !== 'default' && SHOP_ITEMS[equippedPaddle]) {
        paddleColor = SHOP_ITEMS[equippedPaddle].color;
    }

    const shieldColor = lerpColor(paddleColor, '#ffd700', shieldTransition);
    ctx.fillStyle = shieldColor;
    roundRect(ctx, leftPaddle.x, leftPaddle.y, leftPaddle.width, leftPaddle.height, 6, true, false);

    const shieldActive2 = computerPowerups.SHIELD.active;
    let paddleColor2 = '#e6eef6';

    if (currentGameMode === 'TWO_PLAYER' && equippedPaddle2 !== 'default' && SHOP_ITEMS[equippedPaddle2]) {
        paddleColor2 = SHOP_ITEMS[equippedPaddle2].color;
    }

    const shieldColor2 = lerpColor(paddleColor2, '#ffd700', shieldTransition2);
    ctx.fillStyle = shieldColor2;
    roundRect(ctx, rightPaddle.x, rightPaddle.y, rightPaddle.width, rightPaddle.height, 6, true, false);

    if (shieldTransition > 0.01) {
        ctx.fillStyle = `rgba(15, 23, 36, ${shieldTransition})`;
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🛡️', leftPaddle.x + leftPaddle.width / 2, leftPaddle.y + leftPaddle.height / 2);
    }

    if (shieldTransition2 > 0.01) {
        ctx.fillStyle = `rgba(15, 23, 36, ${shieldTransition2})`;
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🛡️', rightPaddle.x + rightPaddle.width / 2, rightPaddle.y + rightPaddle.height / 2);
    }

    let ballColor = '#22c1c3';
    if (equippedBall !== 'default' && SHOP_ITEMS[equippedBall]) {
        ballColor = SHOP_ITEMS[equippedBall].color;
    }
    ctx.fillStyle = ballColor;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(34,193,195,0.08)`;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius * 2.2, 0, Math.PI * 2);
    ctx.fill();

    for (const powerup of powerups) {
        const type = POWERUP_TYPES[powerup.type];

        ctx.fillStyle = type.color + '33';
        ctx.beginPath();
        ctx.arc(powerup.x, powerup.y, POWERUP_RADIUS * 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = type.color;
        ctx.beginPath();
        ctx.arc(powerup.x, powerup.y, POWERUP_RADIUS, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#022027';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(type.icon, powerup.x, powerup.y);
    }

    for (const obstacle of obstacles) {
        const healthColor = obstacle.health === 3 ? '#44ff44' : (obstacle.health === 2 ? '#ffaa00' : '#ff4444');

        const gradient = ctx.createLinearGradient(obstacle.x, obstacle.y, obstacle.x, obstacle.y + obstacle.height);
        gradient.addColorStop(0, healthColor);
        gradient.addColorStop(1, '#000');
        ctx.fillStyle = gradient;
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 1;
        for (let i = 0; i < obstacle.width; i += 20) {
            ctx.beginPath();
            ctx.moveTo(obstacle.x + i, obstacle.y);
            ctx.lineTo(obstacle.x + i, obstacle.y + obstacle.height);
            ctx.stroke();
        }
        for (let i = 0; i < obstacle.height; i += 10) {
            ctx.beginPath();
            ctx.moveTo(obstacle.x, obstacle.y + i);
            ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + i);
            ctx.stroke();
        }

        ctx.strokeStyle = healthColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    }

    for (const particle of obstacleParticles) {
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = particle.life;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;

    const player1Text = currentGameMode === 'TWO_PLAYER' ? '玩家1' : '玩家';
    const player2Text = currentGameMode === 'TWO_PLAYER' ? '玩家2' : '电脑';
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.font = '12px system-ui, Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`${player1Text}: ${playerScore}`, 10, 16);
    ctx.textAlign = 'right';
    ctx.fillText(`${player2Text}: ${computerScore}`, WIDTH - 10, 16);

    for (const type in playerPowerups) {
        if (playerPowerups[type].active) {
            const remaining = Math.ceil((playerPowerups[type].endTime - Date.now()) / 1000);
            const powerupInfo = POWERUP_TYPES[type];
            if (powerupInfo) {
                ctx.fillStyle = powerupInfo.color;
                ctx.font = 'bold 12px Arial';
                ctx.textAlign = 'left';
                ctx.fillText(`${powerupInfo.icon} ${remaining}s`, 10, 32 + Object.keys(playerPowerups).indexOf(type) * 14);
            }
        }
    }
}

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
    if (typeof r === 'undefined') r = 5;
    if (typeof r === 'number') {
        r = { tl: r, tr: r, br: r, bl: r };
    } else {
        const defaultRadius = { tl: 0, tr: 0, br: 0, bl: 0 };
        for (const side in defaultRadius) r[side] = r[side] || defaultRadius[side];
    }
    ctx.beginPath();
    ctx.moveTo(x + r.tl, y);
    ctx.lineTo(x + w - r.tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r.tr);
    ctx.lineTo(x + w, y + h - r.br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
    ctx.lineTo(x + r.bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r.bl);
    ctx.lineTo(x, y + r.tl);
    ctx.quadraticCurveTo(x, y, x + r.tl, y);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
}

// 主循环
let lastTime = performance.now();
function loop(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;

    update(dt);
    draw();

    if (running) {
        animationId = requestAnimationFrame(loop);
    } else {
        if (animationId) cancelAnimationFrame(animationId);
        animationId = null;
    }
}

function start() {
    if (!running) {
        running = true;
        lastTime = performance.now();
        gameStartTime = performance.now();
        survivalTime = 0;
        endlessDifficulty = 1.0;
        animationId = requestAnimationFrame(loop);
    }
}

function stop() {
    if (running) {
        running = false;
        if (animationId) cancelAnimationFrame(animationId);
        animationId = null;

        if (currentGameMode === 'COMPETITIVE') {
            const elapsedTime = (Date.now() - gameStartTime) / 1000;
            if (elapsedTime >= 60) {
                const winner = playerScore >= computerScore ? '玩家1' : (currentGameMode === 'TWO_PLAYER' ? '玩家2' : '电脑');
                const player2Text = currentGameMode === 'TWO_PLAYER' ? '玩家2' : '电脑';
                showPurchaseNotification('竞技结束', `${winner}获胜！玩家1:${playerScore} ${player2Text}:${computerScore}`, true);
                resetGame();
            }
        }
    }
}

function toggleRunning() {
    if (running) stop();
    else start();
}

// 自动播放背景音乐（需要用户交互后才能播放）
window.addEventListener('load', () => {
    if (musicVolume > 0) {
        bgMusicEnabled = true;
    }
});

// 初始化
loadAchievements();
loadGameData();
updateScores();
updateCoinDisplay();
resetGame();
draw();