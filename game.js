(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const overlay = document.getElementById('overlay');
  const gameOverEl = document.getElementById('game-over');
  const scoreDisplay = document.getElementById('score-display');
  const scoreEl = document.getElementById('score');
  const finalScoreEl = document.getElementById('final-score');
  const bestScoreEl = document.getElementById('best-score');
  const headerHighScoreEl = document.getElementById('header-high-score');
  const liveHighScoreEl = document.getElementById('live-high-score');
  const overlayHighScoreEl = document.getElementById('overlay-high-score');
  const highScoreDisplay = document.getElementById('high-score-display');
  const hudTopRight = document.getElementById('hud-top-right');
  const pauseBtn = document.getElementById('pause-btn');
  const pauseOverlay = document.getElementById('pause-overlay');
  const resumeBtn = document.getElementById('resume-btn');
  const countdownOverlay = document.getElementById('countdown-overlay');
  const countdownNumber = document.getElementById('countdown-number');
  const countdownHint = document.getElementById('countdown-hint');
  const startBtn = document.getElementById('start-btn');
  const retryBtn = document.getElementById('retry-btn');
  const reviveBtn = document.getElementById('revive-btn');
  const checkpointOverlay = document.getElementById('checkpoint-overlay');
  const checkpointTitle = document.getElementById('checkpoint-title');
  const checkpointSub = document.getElementById('checkpoint-sub');
  const checkpointFlapsEl = document.getElementById('checkpoint-flaps');
  const hardWinEl = document.getElementById('hard-win');
  const hardWinScoreEl = document.getElementById('hard-win-score');
  const hardWinRetryBtn = document.getElementById('hard-win-retry');
  const themeBtns = document.querySelectorAll('.theme-btn');
  const themeLabel = document.getElementById('theme-label');
  const overlayIcon = document.getElementById('overlay-icon');
  const overlayTitle = document.getElementById('overlay-title');
  const overlaySubtitle = document.getElementById('overlay-subtitle');
  const overlayTheme = document.getElementById('overlay-theme');
  const difficultyHeader = document.getElementById('difficulty-header');
  const gameOverDifficulty = document.getElementById('game-over-difficulty');
  const diffBtns = document.querySelectorAll('.diff-btn');
  const headerCoinsEl = document.getElementById('header-coins');
  const overlayCoinsEl = document.getElementById('overlay-coins');
  const liveCoinsEl = document.getElementById('live-coins');
  const coinDisplay = document.getElementById('coin-display');
  const runCoinsEl = document.getElementById('run-coins');
  const gameOverCoinsEl = document.getElementById('game-over-coins');
  const slowBoostBuyBtn = document.getElementById('slow-boost-buy-btn');
  const slowBoostBuyBtnGo = document.getElementById('slow-boost-buy-btn-go');
  const invincibleBuyBtn = document.getElementById('invincible-buy-btn');
  const invincibleBuyBtnGo = document.getElementById('invincible-buy-btn-go');
  const slowBoostLiveBtn = document.getElementById('slow-boost-live');
  const fastSpeedBtn = document.getElementById('fast-speed-btn');
  const invincibleBtn = document.getElementById('invincible-btn');
  const invincibleTimerEl = document.getElementById('invincible-timer');
  const invincibleTimeLeftEl = document.getElementById('invincible-time-left');
  const powerButtons = document.getElementById('power-buttons');
  const headerBoostsEl = document.getElementById('header-boosts');
  const overlayBoostsEl = document.getElementById('overlay-boosts');
  const gameOverBoostsEl = document.getElementById('game-over-boosts');
  const liveBoostsEl = document.getElementById('live-boosts');
  const boostDisplay = document.getElementById('boost-display');
  const overlayInvincibleEl = document.getElementById('overlay-invincible');
  const gameOverInvincibleEl = document.getElementById('game-over-invincible');

  const SLOW_BOOST_COST = 10;
  const SLOW_BOOST_MULT = 0.65;
  const FAST_SPEED_MULT = 1.45;
  const FAST_SPEED_DURATION = 4000;
  const FAST_SPEED_COOLDOWN = 5000;
  const INVINCIBLE_COST = 30;
  const INVINCIBLE_DURATION = 5000;
  const REVIVE_COST = 70;
  const HARD_CHECKPOINTS = [20, 40, 60, 100, 200];
  const CHECKPOINT_COLORS = ['#FFD700', '#00CED1', '#FF69B4', '#9B59B6', '#2ECC71'];
  const CHECKPOINT_LABELS = {
    20: 'Checkpoint · 20',
    40: 'Checkpoint · 40',
    60: 'Checkpoint · 60',
    100: 'Almost Won · 100',
    200: 'Final · 200'
  };
  const CHECKPOINT_LEDGE_W = 168;
  const CHECKPOINT_LEDGE_H = 38;
  const HARD_WIN_COIN_REWARD = 100;

  const DIFFICULTIES = {
    beginner: {
      id: 'beginner',
      label: 'Beginner',
      gapMin: 235,
      gapRange: 20,
      gapVar: 5,
      speed: 1.45,
      gravity: 0.28,
      flap: -6.0,
      spawnMin: 115,
      spawnRange: 55
    },
    easy: {
      id: 'easy',
      label: 'Easy',
      gapMin: 190,
      gapRange: 15,
      gapVar: 10,
      speed: 2.0,
      gravity: 0.36,
      flap: -6.8,
      spawnMin: 80,
      spawnRange: 45
    },
    normal: {
      id: 'normal',
      label: 'Normal',
      gapMin: 165,
      gapRange: 20,
      gapVar: 15,
      speed: 2.4,
      gravity: 0.42,
      flap: -7.2,
      spawnMin: 65,
      spawnRange: 55
    },
    hard: {
      id: 'hard',
      label: 'Hard',
      gapMin: 135,
      gapRange: 15,
      gapVar: 10,
      speed: 2.85,
      gravity: 0.48,
      flap: -7.6,
      spawnMin: 50,
      spawnRange: 40
    }
  };

  const GROUND_H = 72;
  const PIPE_WIDTH = 58;

  let GRAVITY = 0.42;
  let FLAP = -7.2;
  let PIPE_SPEED = 2.4;
  let PIPE_GAP = 175;
  let nextSpawnIn = 95;

  const THEMES = [
    {
      id: 'classic',
      name: 'Classic Meadow',
      icon: '🐦',
      hero: 'Yellow Bired',
      subtitle: 'Flap through the green pipes!',
      sky: ['#87CEEB', '#E0F6FF'],
      ground: '#8B6914',
      groundTop: '#6B8E23',
      obstacle: '#2ECC71',
      obstacleCap: '#27AE60',
      player: { body: '#FFD93D', wing: '#F4A623', eye: '#1a1a2e', beak: '#FF6B35' },
      particle: '#FFD93D',
      accent: '#FFD93D',
      drawPlayer(ctx, x, y, r, angle) {
        drawBird(ctx, x, y, r, angle, this.player);
      },
      drawObstacle(ctx, x, topH, bottomY) {
        drawPipe(ctx, x, topH, bottomY, H - GROUND_H, this.obstacle, this.obstacleCap);
      }
    },
    {
      id: 'space',
      name: 'Cosmic Void',
      icon: '🚀',
      hero: 'Rocket Bired',
      subtitle: 'Dodge the asteroids in deep space!',
      sky: ['#0B0B2B', '#1a1a4e'],
      ground: '#2d2d5a',
      groundTop: '#4a4a8a',
      obstacle: '#7B8794',
      obstacleCap: '#FFD93D',
      player: { body: '#E74C3C', wing: '#C0392B', flame: '#FF6B35' },
      particle: '#FFD93D',
      accent: '#FF6B6B',
      stars: true,
      drawPlayer(ctx, x, y, r, angle) {
        drawRocket(ctx, x, y, r, angle, this.player);
      },
      drawObstacle(ctx, x, topH, bottomY) {
        drawAsteroidColumn(ctx, x, topH, bottomY, H - GROUND_H, this.obstacle, this.obstacleCap);
      }
    },
    {
      id: 'ocean',
      name: 'Deep Ocean',
      icon: '🐠',
      hero: 'Fishy Bired',
      subtitle: 'Swim through the coral reefs!',
      sky: ['#006994', '#00A8CC'],
      ground: '#C2B280',
      groundTop: '#FF7F50',
      obstacle: '#FF6B6B',
      obstacleCap: '#FF4757',
      player: { body: '#FFA502', wing: '#FF6348', stripe: '#fff' },
      particle: '#7bed9f',
      accent: '#7bed9f',
      bubbles: true,
      drawPlayer(ctx, x, y, r, angle) {
        drawFish(ctx, x, y, r, angle, this.player);
      },
      drawObstacle(ctx, x, topH, bottomY) {
        drawCoralColumn(ctx, x, topH, bottomY, H - GROUND_H, this.obstacle, this.obstacleCap);
      }
    },
    {
      id: 'candy',
      name: 'Candy Land',
      icon: '🍭',
      hero: 'Sweet Bired',
      subtitle: 'Fly through lollipop gates!',
      sky: ['#FF9FF3', '#FECAEF'],
      ground: '#FF6B9D',
      groundTop: '#C44569',
      obstacle: '#FF6348',
      obstacleCap: '#FFD93D',
      player: { body: '#A29BFE', wing: '#6C5CE7', eye: '#fff' },
      particle: '#FFD93D',
      accent: '#FFD93D',
      drawPlayer(ctx, x, y, r, angle) {
        drawCandyBird(ctx, x, y, r, angle, this.player);
      },
      drawObstacle(ctx, x, topH, bottomY) {
        drawLollipopColumn(ctx, x, topH, bottomY, H - GROUND_H, this.obstacle, this.obstacleCap);
      }
    },
    {
      id: 'neon',
      name: 'Neon City',
      icon: '⚡',
      hero: 'Neon Bired',
      subtitle: 'Glitch through the cyber pipes!',
      sky: ['#0f0c29', '#302b63'],
      ground: '#1a1a2e',
      groundTop: '#00d2ff',
      obstacle: '#00d2ff',
      obstacleCap: '#ff006e',
      player: { body: '#39FF14', wing: '#00FF88', glow: '#39FF14' },
      particle: '#ff006e',
      accent: '#39FF14',
      grid: true,
      drawPlayer(ctx, x, y, r, angle) {
        drawNeonBird(ctx, x, y, r, angle, this.player);
      },
      drawObstacle(ctx, x, topH, bottomY) {
        drawNeonPipe(ctx, x, topH, bottomY, H - GROUND_H, this.obstacle, this.obstacleCap);
      }
    },
    {
      id: 'forest',
      name: 'Enchanted Forest',
      icon: '🦉',
      hero: 'Owl Bired',
      subtitle: 'Glide between the ancient trees!',
      sky: ['#2d5016', '#5a8f29'],
      ground: '#3d2914',
      groundTop: '#228B22',
      obstacle: '#5D4037',
      obstacleCap: '#33691E',
      player: { body: '#8D6E63', wing: '#6D4C41', eye: '#FFD93D' },
      particle: '#AED581',
      accent: '#AED581',
      fireflies: true,
      drawPlayer(ctx, x, y, r, angle) {
        drawOwl(ctx, x, y, r, angle, this.player);
      },
      drawObstacle(ctx, x, topH, bottomY) {
        drawTreeColumn(ctx, x, topH, bottomY, H - GROUND_H, this.obstacle, this.obstacleCap);
      }
    },
    {
      id: 'volcano',
      name: 'Volcano Zone',
      icon: '🔥',
      hero: 'Phoenix Bired',
      subtitle: 'Survive the lava columns!',
      sky: ['#1a0500', '#8B0000'],
      ground: '#2d2d2d',
      groundTop: '#FF4500',
      obstacle: '#FF4500',
      obstacleCap: '#FFD700',
      player: { body: '#FF6348', wing: '#FFD93D', core: '#fff' },
      particle: '#FFD700',
      accent: '#FFD700',
      embers: true,
      drawPlayer(ctx, x, y, r, angle) {
        drawPhoenix(ctx, x, y, r, angle, this.player);
      },
      drawObstacle(ctx, x, topH, bottomY) {
        drawLavaColumn(ctx, x, topH, bottomY, H - GROUND_H, this.obstacle, this.obstacleCap);
      }
    },
    {
      id: 'football',
      name: 'Football Field',
      icon: '🏈',
      hero: 'Touchdown Bired',
      subtitle: 'Fly through the goal posts under the blue sky!',
      sky: ['#1E6FD9', '#87CEEB'],
      ground: '#2E7D32',
      groundTop: '#43A047',
      obstacle: '#FFD700',
      obstacleCap: '#FFC107',
      player: { body: '#FFD93D', wing: '#F4A623', helmet: '#C62828', facemask: '#ECEFF1' },
      particle: '#fff',
      accent: '#FFD93D',
      footballs: true,
      fieldLines: true,
      drawPlayer(ctx, x, y, r, angle) {
        drawFootballPlayer(ctx, x, y, r, angle, this.player);
      },
      drawObstacle(ctx, x, topH, bottomY) {
        drawGoalPostColumn(ctx, x, topH, bottomY, H - GROUND_H, this.obstacle, this.obstacleCap);
      }
    },
    {
      id: 'ice',
      name: 'Frozen Tundra',
      icon: '❄️',
      hero: 'Penguin Bired',
      subtitle: 'Slide through the ice pillars!',
      sky: ['#B0E0E6', '#E0FFFF'],
      ground: '#E8F4F8',
      groundTop: '#ADD8E6',
      obstacle: '#87CEEB',
      obstacleCap: '#fff',
      player: { body: '#2C3E50', wing: '#34495E', belly: '#ECF0F1' },
      particle: '#fff',
      accent: '#74b9ff',
      snow: true,
      drawPlayer(ctx, x, y, r, angle) {
        drawPenguin(ctx, x, y, r, angle, this.player);
      },
      drawObstacle(ctx, x, topH, bottomY) {
        drawIceColumn(ctx, x, topH, bottomY, H - GROUND_H, this.obstacle, this.obstacleCap);
      }
    }
  ];

  let theme = THEMES.find((t) => t.id === 'football') || pickRandomTheme();
  let difficulty = localStorage.getItem('flappyBiredDifficulty') || 'normal';
  if (!DIFFICULTIES[difficulty]) difficulty = 'normal';
  let state = 'ready';
  let score = 0;
  let best = loadBestScore();
  let coins = loadCoins();
  let boostCount = loadBoosts();
  let invincibleCount = loadInvincible();
  let runCoins = 0;
  let slowBoostActive = false;
  let fastBoostUntil = 0;
  let fastBoostCooldownUntil = 0;
  let invincibleUntil = 0;
  let basePipeSpeed = 2.4;
  let frameId = null;
  let bgOffset = 0;

  const bird = {
    x: 90,
    y: H / 2,
    r: 18,
    vy: 0,
    angle: 0
  };

  let pipes = [];
  let spawnTimer = 0;
  let particles = [];
  let coinPopups = [];
  let decor = [];
  let reviveSafePipe = false;
  let nextCheckpointIndex = 0;
  let freeRevives = 0;
  let checkpointFlapCount = 0;
  let checkpointPipe = null;
  let countdownInterval = null;
  let pauseStartedAt = 0;
  let countdownValue = 3;

  function loadCoins() {
    return Number(localStorage.getItem('flappyBiredCoins') || 0);
  }

  function saveCoins() {
    localStorage.setItem('flappyBiredCoins', coins);
  }

  function loadBoosts() {
    return Number(localStorage.getItem('flappyBiredBoosts') || 0);
  }

  function saveBoosts() {
    localStorage.setItem('flappyBiredBoosts', boostCount);
  }

  function loadInvincible() {
    return Number(localStorage.getItem('flappyBiredInvincible') || 0);
  }

  function saveInvincible() {
    localStorage.setItem('flappyBiredInvincible', invincibleCount);
  }

  function updateCoinsUI() {
    const text = String(coins);
    headerCoinsEl.textContent = text;
    overlayCoinsEl.textContent = text;
    liveCoinsEl.textContent = text;
    gameOverCoinsEl.textContent = text;
    updateReviveUI();
  }

  function isHardMode() {
    return difficulty === 'hard';
  }

  function updateReviveUI() {
    if (!reviveBtn) return;
    if (state !== 'dead') {
      reviveBtn.disabled = true;
      return;
    }
    if (freeRevives > 0) {
      reviveBtn.disabled = false;
      reviveBtn.textContent = `Revive — FREE (${freeRevives})`;
    } else {
      reviveBtn.textContent = `Revive — ${REVIVE_COST} coins`;
      reviveBtn.disabled = coins < REVIVE_COST;
    }
  }

  function hideCheckpointOverlay() {
    checkpointOverlay?.classList.add('hidden');
  }

  function updateCheckpointFlapUI() {
    if (checkpointFlapsEl) {
      checkpointFlapsEl.textContent = `Press Space · ${checkpointFlapCount}/3`;
    }
  }

  function showCheckpointOverlay(pipe) {
    if (!checkpointOverlay) return;
    checkpointTitle.textContent = CHECKPOINT_LABELS[pipe.checkpointScore] || 'Checkpoint!';
    if (pipe.checkpointScore === 100) {
      checkpointSub.textContent = '+1 Free Revive · One more level to 200!';
    } else if (pipe.checkpointScore === 200) {
      checkpointSub.textContent = '+1 Free Revive · Finish to win Hard mode!';
    } else {
      checkpointSub.textContent = '+1 Free Revive earned!';
    }
    checkpointFlapCount = 0;
    updateCheckpointFlapUI();
    checkpointOverlay.classList.remove('hidden');
  }

  function getLedgeLeft(pipe) {
    const lw = pipe.ledgeW || CHECKPOINT_LEDGE_W;
    return pipe.x + PIPE_WIDTH / 2 - lw / 2;
  }

  function isBirdOnLedge(pipe) {
    const bx = bird.x;
    const by = bird.y;
    const br = bird.r - 2;
    const lx = getLedgeLeft(pipe);
    const lw = pipe.ledgeW || CHECKPOINT_LEDGE_W;
    const ly = pipe.ledgeY;
    const lh = pipe.ledgeH || CHECKPOINT_LEDGE_H;
    const inX = bx + br > lx && bx - br < lx + lw;
    const onTop = by + br >= ly - 6 && by + br <= ly + lh + 10;
    return inX && onTop;
  }

  function activateCheckpointLanding(pipe) {
    if (pipe.checkpointActivated || state !== 'playing') return;
    pipe.checkpointActivated = true;
    pipe.scored = true;
    score = pipe.checkpointScore;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      saveBestScore();
      updateHighScoreUI();
    }
    earnCoin(pipe.x + PIPE_WIDTH / 2, pipe.ledgeY);
    beginCheckpoint(pipe);
  }

  function beginCheckpoint(pipe) {
    checkpointPipe = pipe;
    freeRevives++;
    nextCheckpointIndex++;
    bird.y = pipe.ledgeY - bird.r;
    bird.vy = 0;
    bird.angle = 0;
    state = 'checkpoint-wait';
    showCheckpointOverlay(pipe);
    updateReviveUI();
    spawnParticles(bird.x, bird.y, 16);
  }

  function finishCheckpointContinue() {
    hideCheckpointOverlay();
    checkpointPipe = null;
    checkpointFlapCount = 0;
    if (score >= 200 && isHardMode()) {
      completeHardWin();
      return;
    }
    prepareClearRunway();
    state = 'playing';
    loop();
  }

  function completeHardWin() {
    cancelAnimationFrame(frameId);
    hideCheckpointOverlay();
    if (score > best) {
      best = score;
      saveBestScore();
      updateHighScoreUI();
    }
    coins += HARD_WIN_COIN_REWARD;
    saveCoins();
    updateCoinsUI();
    slowBoostActive = false;
    fastBoostUntil = 0;
    fastBoostCooldownUntil = 0;
    invincibleUntil = 0;
    hideGameplayHud();
    hardWinEl?.classList.add('hidden');
    if (hardWinScoreEl) hardWinScoreEl.textContent = String(score);
    initCelebration();
    state = 'celebration';
    celebrationLoop();
  }

  function initCelebration() {
    celebration.platformW = W - 32;
    celebration.platformY = H - GROUND_H - 28;
    celebration.doorX = W - celebration.doorW - 36;
    celebration.doorOpen = false;
    celebration.messageShown = false;
    celebration.coinPopup = { x: W / 2, y: H / 2 - 40, life: 2.5 };
    celebration.confetti = [];
    for (let i = 0; i < 90; i++) {
      celebration.confetti.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.75,
        vx: (Math.random() - 0.5) * 2.2,
        vy: Math.random() * 2.5 + 1,
        r: Math.random() * 5 + 2,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.12,
        c: ['#FFD93D', '#FF6B6B', '#4ECDC4', '#9B59B6', '#2ECC71', '#fff'][i % 6]
      });
    }
    bird.x = 100;
    bird.y = celebration.platformY - bird.r;
    bird.vy = 0;
    bird.angle = 0;
    pipes = [];
    particles = [];
    celebKeys.left = false;
    celebKeys.right = false;
  }

  function getCelebrationDoorCenter() {
    return celebration.doorX + celebration.doorW / 2;
  }

  function isNearCelebrationDoor() {
    return Math.abs(bird.x - getCelebrationDoorCenter()) < 58;
  }

  function handleCelebrationAction() {
    if (celebration.messageShown) {
      exitCelebration();
      return;
    }
    if (isNearCelebrationDoor()) {
      celebration.doorOpen = true;
      celebration.messageShown = true;
      spawnParticles(getCelebrationDoorCenter(), celebration.platformY - 20, 24);
      for (let i = 0; i < 20; i++) {
        celebration.confetti.push({
          x: getCelebrationDoorCenter() + (Math.random() - 0.5) * 40,
          y: celebration.platformY - 30,
          vx: (Math.random() - 0.5) * 4,
          vy: -(Math.random() * 3 + 1),
          r: Math.random() * 4 + 2,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.15,
          c: '#FFD93D'
        });
      }
    }
  }

  function exitCelebration() {
    state = 'ready';
    celebration.doorOpen = false;
    celebration.messageShown = false;
    celebKeys.left = false;
    celebKeys.right = false;
    hardWinEl?.classList.add('hidden');
    overlay.classList.remove('hidden');
    resetGame();
    updateCoinsUI();
    drawIdle();
    idleLoop();
  }

  function updateCelebration() {
    if (celebKeys.left) bird.x -= CELEB_WALK_SPEED;
    if (celebKeys.right) bird.x += CELEB_WALK_SPEED;
    const minX = celebration.platformX + bird.r + 8;
    const maxX = celebration.platformX + celebration.platformW - bird.r - 8;
    bird.x = Math.max(minX, Math.min(maxX, bird.x));
    bird.y = celebration.platformY - bird.r;
    bird.vy = 0;
    bird.angle = celebKeys.left ? -0.12 : celebKeys.right ? 0.12 : 0;

    for (const p of celebration.confetti) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.rot += p.spin;
      if (p.y > H + 10) {
        p.y = -10;
        p.x = Math.random() * W;
        p.vy = Math.random() * 2 + 1;
      }
    }

    if (celebration.coinPopup) {
      celebration.coinPopup.y -= 0.35;
      celebration.coinPopup.life -= 0.012;
      if (celebration.coinPopup.life <= 0) celebration.coinPopup = null;
    }
  }

  function drawCelebrationDoor() {
    const { doorX, doorW, doorH, doorOpen, platformY } = celebration;
    const doorY = platformY - doorH + 8;

    ctx.fillStyle = '#3E2723';
    ctx.fillRect(doorX - 6, doorY - 6, doorW + 12, doorH + 10);

    if (!doorOpen) {
      ctx.fillStyle = '#6D4C41';
      ctx.fillRect(doorX, doorY, doorW, doorH);
      ctx.fillStyle = '#8D6E63';
      ctx.fillRect(doorX + 5, doorY + 5, doorW - 10, doorH - 10);
      ctx.fillStyle = '#FFD93D';
      ctx.beginPath();
      ctx.arc(doorX + doorW - 11, doorY + doorH / 2, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255, 235, 160, 0.92)';
      ctx.fillRect(doorX + 4, doorY + 4, doorW + 18, doorH - 8);
      ctx.save();
      ctx.translate(doorX, doorY);
      ctx.rotate(-Math.PI / 2.2);
      ctx.fillStyle = '#8D6E63';
      ctx.fillRect(0, 0, doorW, doorH);
      ctx.fillStyle = '#6D4C41';
      ctx.fillRect(4, 4, doorW - 8, doorH - 8);
      ctx.restore();
    }

    if (!celebration.messageShown && isNearCelebrationDoor()) {
      ctx.fillStyle = 'rgba(255, 217, 61, 0.95)';
      ctx.font = '800 11px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Press Space to open', doorX + doorW / 2, doorY - 12);
      ctx.textAlign = 'left';
    }
  }

  function drawCelebration() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#1a237e');
    grad.addColorStop(0.45, theme.sky[0] || '#4A90D9');
    grad.addColorStop(1, theme.sky[1] || '#87CEEB');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    for (const p of celebration.confetti) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r, -p.r * 0.4, p.r * 2, p.r * 0.8);
      ctx.restore();
    }

    const { platformX, platformW, platformY, platformH } = celebration;
    ctx.fillStyle = '#2E7D32';
    ctx.fillRect(platformX, platformY, platformW, platformH);
    ctx.fillStyle = '#43A047';
    ctx.fillRect(platformX, platformY, platformW, 10);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (let x = platformX + 12; x < platformX + platformW; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, platformY + 10);
      ctx.lineTo(x, platformY + platformH);
      ctx.stroke();
    }

    drawCelebrationDoor();

    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(bird.angle);
    theme.drawPlayer(ctx, 0, 0, bird.r, bird.angle);
    ctx.restore();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(0, 0, W, 52);
    ctx.fillStyle = '#FFD93D';
    ctx.font = 'bold 16px Bungee, cursive';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 Hard Mode Complete! +' + HARD_WIN_COIN_REWARD + ' coins', W / 2, 22);
    ctx.font = '600 12px Nunito, sans-serif';
    ctx.fillStyle = '#fff';
    if (celebration.messageShown) {
      ctx.fillText('Press Space to return home', W / 2, 40);
    } else {
      ctx.fillText('← → Walk to the door · Space to open', W / 2, 40);
    }
    ctx.textAlign = 'left';

    if (celebration.messageShown) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(24, H / 2 - 78, W - 48, 130);
      ctx.strokeStyle = '#FFD93D';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, H / 2 - 78, W - 48, 130);
      ctx.fillStyle = '#FFD93D';
      ctx.font = 'bold 17px Bungee, cursive';
      ctx.textAlign = 'center';
      ctx.fillText('Wow, you\'ve completed Hard Mode.', W / 2, H / 2 - 38);
      ctx.fillText('Congratulations!', W / 2, H / 2 - 10);
      ctx.font = '800 13px Nunito, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText('Press Space once to spawn back', W / 2, H / 2 + 28);
      ctx.textAlign = 'left';
    }

    if (celebration.coinPopup) {
      ctx.globalAlpha = Math.min(1, celebration.coinPopup.life);
      ctx.fillStyle = '#ffe066';
      ctx.font = 'bold 22px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+' + HARD_WIN_COIN_REWARD + ' 🪙', celebration.coinPopup.x, celebration.coinPopup.y);
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    }
  }

  function celebrationLoop() {
    if (state !== 'celebration') return;
    updateCelebration();
    drawCelebration();
    frameId = requestAnimationFrame(celebrationLoop);
  }

  function handleCheckpointFlap() {
    checkpointFlapCount++;
    updateCheckpointFlapUI();
    bird.vy = FLAP * 0.4;
    spawnParticles(bird.x, bird.y + bird.r, 5);
    if (checkpointFlapCount >= 3) {
      finishCheckpointContinue();
    }
  }

  function getNextCheckpointTarget() {
    if (!isHardMode() || nextCheckpointIndex >= HARD_CHECKPOINTS.length) return null;
    return HARD_CHECKPOINTS[nextCheckpointIndex];
  }

  function spawnCheckpointPipe(targetScore, cpIndex) {
    const color = CHECKPOINT_COLORS[cpIndex] || '#FFD700';
    const ledgeH = CHECKPOINT_LEDGE_H;
    const ledgeW = CHECKPOINT_LEDGE_W;
    const ledgeY = Math.min(H - GROUND_H - 48, Math.max(220, H / 2 + 30));
    const topH = Math.max(55, ledgeY - 145);
    const bottomY = ledgeY + ledgeH + 14;
    const gap = bottomY - topH;
    pipes.push({
      x: W + 10,
      topH,
      gap,
      bottomY,
      scored: false,
      checkpointActivated: false,
      isCheckpoint: true,
      checkpointScore: targetScore,
      checkpointIndex: cpIndex,
      color,
      ledgeY,
      ledgeH,
      ledgeW
    });
    nextSpawnIn = randomSpawnDelay() + 90;
  }

  function getInvincibleRemaining() {
    return Math.max(0, invincibleUntil - Date.now());
  }

  function isInvincible() {
    return getInvincibleRemaining() > 0;
  }

  function isFastBoostActive() {
    return Date.now() < fastBoostUntil;
  }

  function getFastCooldownRemaining() {
    return Math.max(0, fastBoostCooldownUntil - Date.now());
  }

  function applyPipeSpeed() {
    PIPE_SPEED = basePipeSpeed;
    if (isFastBoostActive()) {
      PIPE_SPEED *= FAST_SPEED_MULT;
    } else if (slowBoostActive) {
      PIPE_SPEED *= SLOW_BOOST_MULT;
    }
  }

  function updateInvincibleUI() {
    const rem = getInvincibleRemaining();
    if (rem > 0) {
      invincibleTimerEl.classList.remove('hidden');
      invincibleTimeLeftEl.textContent = (rem / 1000).toFixed(1);
    } else {
      invincibleTimerEl.classList.add('hidden');
    }
    const text = String(invincibleCount);
    overlayInvincibleEl.textContent = text;
    gameOverInvincibleEl.textContent = text;
    const canBuy = coins >= INVINCIBLE_COST;
    const canUse = invincibleCount > 0;
    [invincibleBuyBtn, invincibleBuyBtnGo].forEach(btn => {
      if (!btn) return;
      btn.disabled = !canBuy;
    });
    if (invincibleBtn) {
      invincibleBtn.disabled = !canUse || state !== 'playing';
      invincibleBtn.textContent = isInvincible()
        ? `Invincible ON (${invincibleCount})`
        : `Use Invincible (${invincibleCount})`;
    }
  }

  function buyInvincible(e) {
    e?.stopPropagation();
    if (coins < INVINCIBLE_COST) return;
    coins -= INVINCIBLE_COST;
    invincibleCount++;
    saveCoins();
    saveInvincible();
    updateCoinsUI();
    updateBoostUI();
  }

  function activateInvincible(e) {
    e?.stopPropagation();
    if (state !== 'playing' || invincibleCount <= 0) return;
    invincibleCount--;
    saveInvincible();
    invincibleUntil = Math.max(Date.now(), invincibleUntil) + INVINCIBLE_DURATION;
    spawnParticles(bird.x, bird.y, 16);
    updateBoostUI();
  }
  function updateBoostUI() {
    const text = String(boostCount);
    headerBoostsEl.textContent = text;
    overlayBoostsEl.textContent = text;
    gameOverBoostsEl.textContent = text;
    liveBoostsEl.textContent = text;
    const canBuy = coins >= SLOW_BOOST_COST;
    const canUse = boostCount > 0;
    [slowBoostBuyBtn, slowBoostBuyBtnGo].forEach(btn => {
      if (!btn) return;
      btn.disabled = !canBuy;
    });
    if (slowBoostLiveBtn) {
      slowBoostLiveBtn.disabled = !canUse;
      slowBoostLiveBtn.classList.toggle('power-btn--active', slowBoostActive);
      slowBoostLiveBtn.textContent = slowBoostActive
        ? `Slow ON (${boostCount})`
        : `Use Slow (${boostCount})`;
    }
    updateInvincibleUI();
    updateFastBoostUI();
  }

  function updateFastBoostUI() {
    if (!fastSpeedBtn) return;
    const cooldown = getFastCooldownRemaining();
    const active = isFastBoostActive();
    const onCooldown = cooldown > 0;
    fastSpeedBtn.disabled = state !== 'playing' || onCooldown || active;
    fastSpeedBtn.classList.toggle('power-btn--active', active);
    if (active) {
      const rem = Math.max(0, fastBoostUntil - Date.now());
      fastSpeedBtn.textContent = `⚡ Fast ${(rem / 1000).toFixed(1)}s`;
    } else if (onCooldown) {
      fastSpeedBtn.textContent = `⚡ ${(cooldown / 1000).toFixed(1)}s`;
    } else {
      fastSpeedBtn.textContent = '⚡ Fast';
    }
  }

  function buySlowBoost(e) {
    e?.stopPropagation();
    if (coins < SLOW_BOOST_COST) return;
    coins -= SLOW_BOOST_COST;
    boostCount++;
    saveCoins();
    saveBoosts();
    updateCoinsUI();
    updateBoostUI();
  }

  function activateSlowBoost(e) {
    e?.stopPropagation();
    if (boostCount <= 0) return;
    boostCount--;
    saveBoosts();
    slowBoostActive = true;
    if (state === 'playing') {
      applyPipeSpeed();
      spawnParticles(bird.x, bird.y, 12);
    }
    updateBoostUI();
  }

  function activateFastBoost(e) {
    e?.stopPropagation();
    if (state !== 'playing' || isFastBoostActive() || getFastCooldownRemaining() > 0) return;
    const now = Date.now();
    fastBoostUntil = now + FAST_SPEED_DURATION;
    fastBoostCooldownUntil = now + FAST_SPEED_COOLDOWN;
    applyPipeSpeed();
    spawnParticles(bird.x, bird.y, 14);
    updateBoostUI();
  }

  function earnCoin(x, y) {
    coins++;
    runCoins++;
    saveCoins();
    updateCoinsUI();
    updateBoostUI();
    spawnCoinParticles(x, y);
    coinPopups.push({ x, y: y - 20, life: 1 });
  }

  function spawnCoinParticles(x, y) {
    for (let i = 0; i < 6; i++) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.8) * 4,
        life: 1,
        r: Math.random() * 3 + 2,
        coin: true
      });
    }
  }

  function loadBestScore() {
    const key = `flappyBiredBest_${difficulty}`;
    let val = Number(localStorage.getItem(key) || 0);
    if (difficulty === 'normal' && !localStorage.getItem(key)) {
      val = Number(localStorage.getItem('flappyBiredBest') || 0);
    }
    return val;
  }

  function saveBestScore() {
    localStorage.setItem(`flappyBiredBest_${difficulty}`, best);
  }

  function randomSpawnDelay() {
    const d = DIFFICULTIES[difficulty];
    return d.spawnMin + Math.floor(Math.random() * d.spawnRange);
  }

  function randomGap() {
    const d = DIFFICULTIES[difficulty];
    return PIPE_GAP + Math.floor(Math.random() * (d.gapVar * 2 + 1)) - d.gapVar;
  }

  function applyThemePhysics() {
    const d = DIFFICULTIES[difficulty];
    const speedRoll = 0.95 + Math.random() * 0.1;
    const gravityRoll = 0.95 + Math.random() * 0.1;
    PIPE_SPEED = d.speed * speedRoll;
    GRAVITY = d.gravity * gravityRoll;
    FLAP = d.flap * Math.sqrt(gravityRoll);
    PIPE_GAP = d.gapMin + Math.floor(Math.random() * d.gapRange);
    basePipeSpeed = PIPE_SPEED;
    applyPipeSpeed();
    nextSpawnIn = randomSpawnDelay();
  }

  function setDifficulty(id) {
    if (!DIFFICULTIES[id] || difficulty === id) return;
    difficulty = id;
    localStorage.setItem('flappyBiredDifficulty', difficulty);
    best = loadBestScore();
    updateDifficultyUI();
    updateHighScoreUI();
  }

  function updateDifficultyUI() {
    const d = DIFFICULTIES[difficulty];
    const hardNote = difficulty === 'hard' ? ' · Checkpoints at 20, 40, 60, 100, 200' : '';
    difficultyHeader.textContent = `Difficulty: ${d.label}${hardNote}`;
    gameOverDifficulty.textContent = d.label + hardNote;
    diffBtns.forEach(btn => {
      btn.classList.toggle('diff-btn--active', btn.dataset.diff === difficulty);
    });
  }

  function pickRandomTheme() {
    return THEMES[Math.floor(Math.random() * THEMES.length)];
  }

  function updateHighScoreUI() {
    const text = String(best);
    bestScoreEl.textContent = text;
    headerHighScoreEl.textContent = text;
    liveHighScoreEl.textContent = text;
    overlayHighScoreEl.textContent = text;
  }

  function applyThemeUI() {
    document.documentElement.style.setProperty('--accent', theme.accent);
    document.documentElement.style.setProperty('--bg', theme.sky[0]);
    themeLabel.textContent = `Theme: ${theme.name}`;
    overlayIcon.textContent = theme.icon;
    overlayTitle.textContent = theme.hero;
    overlaySubtitle.textContent = theme.subtitle;
    overlayTheme.textContent = theme.name;
    updateHighScoreUI();
    updateThemePickerUI();
  }

  function updateThemePickerUI() {
    themeBtns.forEach((btn) => {
      const mode = btn.dataset.themeMode;
      const active = mode === 'football'
        ? theme.id === 'football'
        : theme.id !== 'football';
      btn.classList.toggle('theme-btn--active', active);
    });
  }

  function applyThemeSwitchState() {
    cancelAnimationFrame(frameId);
    hardWinEl?.classList.add('hidden');
    resetGame();
    state = 'ready';
    overlay.classList.remove('hidden');
    gameOverEl.classList.add('hidden');
    hideGameplayHud();
    invincibleTimerEl.classList.add('hidden');
    slowBoostActive = false;
    fastBoostUntil = 0;
    fastBoostCooldownUntil = 0;
    invincibleUntil = 0;
    updateBoostUI();
    drawIdle();
    idleLoop();
  }

  function switchToTheme(mode, e) {
    e?.stopPropagation();
    e?.preventDefault();

    let next;
    if (mode === 'football') {
      next = THEMES.find((t) => t.id === 'football');
      if (!next) return;
    } else {
      do {
        next = pickRandomTheme();
      } while (next.id === theme.id && THEMES.length > 1);
    }

    theme = next;
    applyThemeUI();
    applyThemeSwitchState();
  }

  function newRandomTheme(e) {
    switchToTheme('random', e);
  }

  function setFootballTheme(e) {
    switchToTheme('football', e);
  }

  function initDecor() {
    decor = [];
    if (theme.stars) {
      for (let i = 0; i < 60; i++) {
        decor.push({ type: 'star', x: Math.random() * W, y: Math.random() * (H - GROUND_H), s: Math.random() * 2 + 0.5, tw: Math.random() * Math.PI * 2 });
      }
    }
    if (theme.bubbles) {
      for (let i = 0; i < 15; i++) {
        decor.push({ type: 'bubble', x: Math.random() * W, y: Math.random() * H, r: Math.random() * 8 + 3, sp: Math.random() * 0.5 + 0.2 });
      }
    }
    if (theme.fireflies) {
      for (let i = 0; i < 20; i++) {
        decor.push({ type: 'firefly', x: Math.random() * W, y: Math.random() * (H - GROUND_H), ph: Math.random() * Math.PI * 2 });
      }
    }
    if (theme.embers) {
      for (let i = 0; i < 25; i++) {
        decor.push({ type: 'ember', x: Math.random() * W, y: Math.random() * H, sp: Math.random() * 1 + 0.5 });
      }
    }
    if (theme.snow) {
      for (let i = 0; i < 40; i++) {
        decor.push({ type: 'snow', x: Math.random() * W, y: Math.random() * H, r: Math.random() * 3 + 1, sp: Math.random() * 1 + 0.3 });
      }
    }
    if (theme.footballs) {
      for (let i = 0; i < 28; i++) {
        decor.push({
          type: 'football',
          x: Math.random() * W,
          y: Math.random() * (H - GROUND_H - 20) + 10,
          r: Math.random() * 10 + 8,
          rot: Math.random() * Math.PI * 2,
          sp: Math.random() * 0.35 + 0.15,
          spin: (Math.random() - 0.5) * 0.04
        });
      }
    }
  }

  function clearCountdown() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    countdownOverlay.classList.add('hidden');
    countdownHint.classList.add('hidden');
    countdownNumber.classList.remove('hidden');
  }

  function extendTimedEffects(frozenFrom) {
    const frozenFor = Date.now() - frozenFrom;
    if (frozenFor <= 0) return;
    if (invincibleUntil > frozenFrom) {
      invincibleUntil += frozenFor;
    }
    if (fastBoostUntil > frozenFrom) {
      fastBoostUntil += frozenFor;
    }
    if (fastBoostCooldownUntil > frozenFrom) {
      fastBoostCooldownUntil += frozenFor;
    }
  }

  function showGameplayHud() {
    scoreDisplay.classList.remove('hidden');
    hudTopRight.classList.remove('hidden');
    coinDisplay.classList.remove('hidden');
    boostDisplay.classList.remove('hidden');
    powerButtons.classList.remove('hidden');
  }

  function hideGameplayHud() {
    scoreDisplay.classList.add('hidden');
    hudTopRight.classList.add('hidden');
    coinDisplay.classList.add('hidden');
    boostDisplay.classList.add('hidden');
    powerButtons.classList.add('hidden');
    invincibleTimerEl.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    clearCountdown();
  }

  function pauseGame(e) {
    e?.stopPropagation();
    if (state !== 'playing') return;
    state = 'paused';
    pauseStartedAt = Date.now();
    cancelAnimationFrame(frameId);
    pauseOverlay.classList.remove('hidden');
    draw();
    frozenLoop();
  }

  function beginResumeCountdown(e) {
    e?.stopPropagation();
    if (state !== 'paused') return;
    pauseOverlay.classList.add('hidden');
    state = 'countdown';
    countdownValue = 3;
    countdownOverlay.classList.remove('hidden');
    countdownHint.classList.add('hidden');
    countdownNumber.classList.remove('hidden');
    countdownNumber.textContent = '3';
    countdownNumber.style.animation = 'none';
    countdownNumber.offsetHeight;
    countdownNumber.style.animation = '';

    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }

    countdownInterval = setInterval(() => {
      countdownValue--;
      if (countdownValue > 0) {
        countdownNumber.textContent = String(countdownValue);
        countdownNumber.style.animation = 'none';
        countdownNumber.offsetHeight;
        countdownNumber.style.animation = '';
      } else {
        clearInterval(countdownInterval);
        countdownInterval = null;
        countdownNumber.classList.add('hidden');
        countdownHint.classList.remove('hidden');
        state = 'countdown-wait';
      }
    }, 1000);

    frozenLoop();
  }

  function finishResume() {
    if (state !== 'countdown-wait') return;
    extendTimedEffects(pauseStartedAt);
    pauseStartedAt = 0;
    clearCountdown();
    applyResumeSafety();
    state = 'playing';
    updateBoostUI();
    loop();
  }

  function frozenLoop() {
    if (state !== 'paused' && state !== 'countdown' && state !== 'countdown-wait') return;
    draw();
    if (state === 'countdown-wait') {
      updateInvincibleUI();
      updateFastBoostUI();
    }
    frameId = requestAnimationFrame(frozenLoop);
  }

  function resetGame() {
    invincibleUntil = 0;
    fastBoostUntil = 0;
    fastBoostCooldownUntil = 0;
    applyThemePhysics();
    bird.y = H / 2;
    bird.vy = 0;
    bird.angle = 0;
    pipes = [];
    spawnTimer = 0;
    score = 0;
    runCoins = 0;
    scoreEl.textContent = '0';
    particles = [];
    coinPopups = [];
    bgOffset = 0;
    reviveSafePipe = false;
    nextCheckpointIndex = 0;
    freeRevives = 0;
    checkpointFlapCount = 0;
    checkpointPipe = null;
    pauseStartedAt = 0;
    hideCheckpointOverlay();
    hardWinEl?.classList.add('hidden');
    clearCountdown();
    initDecor();
    updateBoostUI();
  }

  function startGame() {
    resetGame();
    state = 'playing';
    overlay.classList.add('hidden');
    gameOverEl.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    clearCountdown();
    showGameplayHud();
    updateBoostUI();
    loop();
  }

  function endGame() {
    state = 'dead';
    cancelAnimationFrame(frameId);
    clearCountdown();
    pauseOverlay.classList.add('hidden');
    if (score > best) {
      best = score;
      saveBestScore();
      updateHighScoreUI();
    }
    finalScoreEl.textContent = score;
    runCoinsEl.textContent = runCoins;
    slowBoostActive = false;
    fastBoostUntil = 0;
    fastBoostCooldownUntil = 0;
    invincibleUntil = 0;
    updateCoinsUI();
    updateBoostUI();
    updateReviveUI();
    hideGameplayHud();
    gameOverEl.classList.remove('hidden');
  }

  function reviveGame(e) {
    e?.stopPropagation();
    if (state !== 'dead') return;

    if (freeRevives > 0) {
      freeRevives--;
    } else if (coins >= REVIVE_COST) {
      coins -= REVIVE_COST;
      saveCoins();
      updateCoinsUI();
    } else {
      return;
    }

    bird.y = H / 2;
    bird.angle = 0;
    prepareClearRunway();
    spawnParticles(bird.x, bird.y, 14);

    gameOverEl.classList.add('hidden');
    state = 'playing';
    showGameplayHud();
    updateBoostUI();
    loop();
  }

  function flap() {
    if (state === 'celebration') {
      handleCelebrationAction();
      return;
    }
    if (state === 'checkpoint-wait') {
      handleCheckpointFlap();
      return;
    }
    if (state === 'countdown-wait') {
      finishResume();
      bird.vy = FLAP;
      spawnParticles(bird.x, bird.y + bird.r, 4);
      return;
    }
    if (state === 'paused' || state === 'countdown') return;
    if (state === 'ready') {
      startGame();
      bird.vy = FLAP;
      spawnParticles(bird.x, bird.y + bird.r, 6);
      return;
    }
    if (state === 'playing') {
      bird.vy = FLAP;
      spawnParticles(bird.x, bird.y + bird.r, 4);
    }
  }

  function spawnParticles(x, y, n) {
    for (let i = 0; i < n; i++) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 2 + 1,
        life: 1,
        r: Math.random() * 3 + 2
      });
    }
  }

  function spawnPipe() {
    const nextCp = getNextCheckpointTarget();
    if (nextCp !== null && score === nextCp - 1) {
      spawnCheckpointPipe(nextCp, nextCheckpointIndex);
      return;
    }

    let gap = randomGap();
    const minTop = 60;
    const maxTop = H - GROUND_H - gap - 60;
    let topH;

    if (reviveSafePipe) {
      reviveSafePipe = false;
      gap = Math.max(gap, PIPE_GAP + 50);
      const safeMaxTop = H - GROUND_H - gap - 60;
      topH = bird.y - gap / 2;
      topH = Math.max(minTop, Math.min(topH, safeMaxTop));
    } else {
      topH = minTop + Math.random() * (maxTop - minTop);
    }

    pipes.push({ x: W + 10, topH, gap, scored: false });
    nextSpawnIn = randomSpawnDelay();
  }

  function update() {
    bgOffset += 0.5;

    if (fastBoostUntil > 0 && Date.now() >= fastBoostUntil) {
      fastBoostUntil = 0;
      applyPipeSpeed();
    }
    updateFastBoostUI();

    bird.vy += GRAVITY;
    bird.y += bird.vy;
    bird.angle = Math.min(Math.max(bird.vy * 0.06, -0.5), 0.8);

    if (bird.y + bird.r >= H - GROUND_H || bird.y - bird.r <= 0) {
      if (!isInvincible()) {
        endGame();
        return;
      }
      if (bird.y - bird.r <= 0) {
        bird.y = bird.r;
        bird.vy = Math.max(bird.vy, 0);
      }
      if (bird.y + bird.r >= H - GROUND_H) {
        bird.y = H - GROUND_H - bird.r;
        bird.vy = Math.min(bird.vy, 0);
      }
    }

    spawnTimer++;
    if (spawnTimer >= nextSpawnIn) {
      spawnPipe();
      spawnTimer = 0;
    }

    for (const pipe of pipes) {
      pipe.x -= PIPE_SPEED;

      if (!pipe.scored && pipe.x + PIPE_WIDTH < bird.x) {
        if (pipe.isCheckpoint) {
          continue;
        }
        pipe.scored = true;
        score++;
        scoreEl.textContent = score;
        if (score > best) {
          best = score;
          saveBestScore();
          updateHighScoreUI();
        }
        earnCoin(pipe.x + PIPE_WIDTH, bird.y);
        spawnParticles(bird.x, bird.y, 8);
      }

      if (pipe.isCheckpoint && !pipe.checkpointActivated) {
        if (isBirdOnLedge(pipe)) {
          bird.y = pipe.ledgeY - bird.r;
          if (bird.vy >= 0) {
            bird.vy = 0;
            bird.angle = 0;
          }
          if (bird.x > pipe.x + 10) {
            activateCheckpointLanding(pipe);
            return;
          }
        }
      }

      if (!isInvincible() && collidesPipe(pipe)) {
        endGame();
        return;
      }
    }

    pipes = pipes.filter(p => p.x + PIPE_WIDTH > -20);

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.04;
    });
    particles = particles.filter(p => p.life > 0);

    coinPopups.forEach(p => {
      p.y -= 0.8;
      p.life -= 0.025;
    });
    coinPopups = coinPopups.filter(p => p.life > 0);

    updateDecor();
    updateInvincibleUI();
  }

  function collidesPipe(pipe) {
    const bx = bird.x;
    const by = bird.y;
    const br = bird.r - 4;
    const px = pipe.x;
    const pw = PIPE_WIDTH;

    const gap = pipe.gap ?? PIPE_GAP;
    const bottomY = pipe.isCheckpoint && pipe.bottomY != null ? pipe.bottomY : pipe.topH + gap;

    if (pipe.isCheckpoint && pipe.ledgeY) {
      const lx = getLedgeLeft(pipe);
      const lw = pipe.ledgeW || CHECKPOINT_LEDGE_W;
      const ly = pipe.ledgeY;
      const lh = pipe.ledgeH || CHECKPOINT_LEDGE_H;
      const onLedge = bx + br > lx && bx - br < lx + lw && by + br >= ly - 4 && by - br <= ly + lh + 8;
      if (onLedge) return false;

      const inPipeColumn = bx + br > px - 12 && bx - br < px + pw + 12;
      if (!inPipeColumn) return false;

      const topHit = by - br < pipe.topH;
      const bottomHit = by + br > bottomY;
      return topHit || bottomHit;
    }

    const inX = bx + br > px && bx - br < px + pw;
    if (!inX) return false;

    const topHit = by - br < pipe.topH;
    const bottomHit = by + br > bottomY;
    return topHit || bottomHit;
  }

  function prepareClearRunway() {
    pipes = pipes.filter(pipe => pipe.x + PIPE_WIDTH < bird.x - bird.r);
    spawnTimer = 0;
    nextSpawnIn = randomSpawnDelay() + 120;
    reviveSafePipe = true;
    bird.vy = 0;
    bird.angle = 0;
  }

  function applyResumeSafety() {
    prepareClearRunway();
  }

  function updateDecor() {
    for (const d of decor) {
      if (d.type === 'bubble') {
        d.y -= d.sp;
        if (d.y < -10) { d.y = H + 10; d.x = Math.random() * W; }
      } else if (d.type === 'ember') {
        d.y -= d.sp;
        d.x += Math.sin(d.y * 0.05) * 0.5;
        if (d.y < -5) { d.y = H; d.x = Math.random() * W; }
      } else if (d.type === 'snow') {
        d.y += d.sp;
        d.x += Math.sin(d.y * 0.02) * 0.3;
        if (d.y > H) { d.y = -5; d.x = Math.random() * W; }
      } else if (d.type === 'firefly') {
        d.ph += 0.05;
        d.x += Math.sin(d.ph) * 0.3;
        d.y += Math.cos(d.ph * 0.7) * 0.2;
      } else if (d.type === 'star') {
        d.tw += 0.03;
      } else if (d.type === 'football') {
        d.y += d.sp * 0.35;
        d.x += Math.sin(d.y * 0.018 + d.rot) * 0.45;
        d.rot += d.spin;
        if (d.y > H - GROUND_H - 10) {
          d.y = -d.r;
          d.x = Math.random() * W;
        }
      }
    }
  }

  function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, theme.sky[0]);
    grad.addColorStop(1, theme.sky[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (theme.grid) {
      ctx.strokeStyle = 'rgba(0, 210, 255, 0.08)';
      ctx.lineWidth = 1;
      const off = bgOffset % 30;
      for (let x = -off; x < W; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H - GROUND_H);
        ctx.stroke();
      }
      for (let y = 0; y < H - GROUND_H; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    }

    for (const d of decor) {
      if (d.type === 'star') {
        const a = 0.4 + Math.sin(d.tw) * 0.3;
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.s, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === 'bubble') {
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (d.type === 'firefly') {
        const a = 0.5 + Math.sin(d.ph) * 0.5;
        ctx.fillStyle = `rgba(174, 213, 129, ${a})`;
        ctx.shadowColor = '#AED581';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (d.type === 'ember') {
        ctx.fillStyle = `rgba(255, ${100 + Math.random() * 100}, 0, 0.8)`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === 'snow') {
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === 'football') {
        drawFootball(ctx, d.x, d.y, d.r, d.rot);
      }
    }
  }

  function drawGround() {
    const gy = H - GROUND_H;
    ctx.fillStyle = theme.groundTop;
    ctx.fillRect(0, gy, W, 8);
    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, gy + 8, W, GROUND_H - 8);

    if (theme.fieldLines) {
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      const off = bgOffset % 36;
      for (let x = -off; x < W; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, gy + 8);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
    }

    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    const off = bgOffset % 20;
    for (let x = -off; x < W; x += 20) {
      ctx.fillRect(x, gy + 12, 10, 4);
    }
  }

  function draw() {
    drawBackground();

    for (const pipe of pipes) {
      const bottomY = pipe.isCheckpoint && pipe.bottomY != null
        ? pipe.bottomY
        : pipe.topH + (pipe.gap ?? PIPE_GAP);
      if (pipe.isCheckpoint) {
        drawCheckpointObstacle(ctx, pipe, bottomY);
        drawCheckpointLedge(ctx, pipe);
      } else {
        theme.drawObstacle(ctx, pipe.x, pipe.topH, bottomY);
      }
    }

    drawGround();

    if (slowBoostActive) {
      ctx.strokeStyle = 'rgba(126, 214, 223, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bird.x, bird.y, bird.r + 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (isFastBoostActive()) {
      ctx.strokeStyle = 'rgba(255, 107, 53, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bird.x, bird.y, bird.r + 12, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (isInvincible()) {
      const pulse = 0.5 + Math.sin(Date.now() / 120) * 0.35;
      ctx.strokeStyle = `rgba(255, 215, 0, ${pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(bird.x, bird.y, bird.r + 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 215, 0, ${0.12 + pulse * 0.08})`;
      ctx.fill();
    }

    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(bird.angle);
    theme.drawPlayer(ctx, 0, 0, bird.r, bird.angle);
    ctx.restore();

    for (const p of particles) {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.coin ? '#ffe066' : theme.particle;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const pop of coinPopups) {
      ctx.globalAlpha = pop.life;
      ctx.fillStyle = '#ffe066';
      ctx.font = 'bold 16px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+1 🪙', pop.x, pop.y);
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    if (state === 'checkpoint-wait') {
      if (checkpointPipe) {
        bird.y = checkpointPipe.ledgeY - bird.r;
        bird.vy = 0;
        bird.angle = 0;
      }
      draw();
      frameId = requestAnimationFrame(loop);
      return;
    }
    if (state !== 'playing') return;
    update();
    draw();
    frameId = requestAnimationFrame(loop);
  }

  function drawIdle() {
    updateDecor();
    drawBackground();
    drawGround();
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(Math.sin(Date.now() / 400) * 0.08);
    theme.drawPlayer(ctx, 0, 0, bird.r, 0);
    ctx.restore();
  }

  function idleLoop() {
    if (state === 'ready') {
      drawIdle();
      requestAnimationFrame(idleLoop);
    }
  }

  // --- Drawing helpers ---

  function drawBird(ctx, x, y, r, angle, c) {
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.wing;
    ctx.beginPath();
    ctx.ellipse(x - 4, y + 4, r * 0.55, r * 0.35, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.eye;
    ctx.beginPath();
    ctx.arc(x + r * 0.35, y - r * 0.15, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + r * 0.4, y - r * 0.2, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.beak;
    ctx.beginPath();
    ctx.moveTo(x + r * 0.7, y);
    ctx.lineTo(x + r * 1.2, y + r * 0.1);
    ctx.lineTo(x + r * 0.7, y + r * 0.25);
    ctx.closePath();
    ctx.fill();
  }

  function drawRocket(ctx, x, y, r, angle, c) {
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x - r * 0.5, y - r * 0.6);
    ctx.lineTo(x - r * 0.5, y + r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c.wing;
    ctx.fillRect(x - r * 0.3, y - r * 0.9, r * 0.3, r * 0.35);
    ctx.fillRect(x - r * 0.3, y + r * 0.55, r * 0.3, r * 0.35);
    ctx.fillStyle = c.flame;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.5, y - r * 0.3);
    ctx.lineTo(x - r * 1.4, y);
    ctx.lineTo(x - r * 0.5, y + r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFD93D';
    ctx.beginPath();
    ctx.arc(x + r * 0.2, y, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFish(ctx, x, y, r, angle, c) {
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.wing;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x - r * 1.5, y - r * 0.6);
    ctx.lineTo(x - r * 1.5, y + r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = c.stripe;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.3, y - r * 0.5);
    ctx.lineTo(x - r * 0.3, y + r * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + r * 0.4, y - r * 0.15, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(x + r * 0.45, y - r * 0.15, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCandyBird(ctx, x, y, r, angle, c) {
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.wing;
    ctx.beginPath();
    ctx.ellipse(x - 2, y + 5, r * 0.5, r * 0.3, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + 6, y - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.wing;
    ctx.beginPath();
    ctx.arc(x + 7, y - 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r - 3, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  function drawNeonBird(ctx, x, y, r, angle, c) {
    ctx.shadowColor = c.glow;
    ctx.shadowBlur = 12;
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.quadraticCurveTo(x, y - r, x - r, y);
    ctx.quadraticCurveTo(x, y + r, x + r, y);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = c.wing;
    ctx.fillRect(x - r * 0.5, y + 2, r * 0.6, 3);
  }

  function drawOwl(ctx, x, y, r, angle, c) {
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.wing;
    ctx.beginPath();
    ctx.ellipse(x - 2, y + 6, r * 0.55, r * 0.35, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + 5, y - 3, 7, 0, Math.PI * 2);
    ctx.arc(x - 5, y - 3, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.eye;
    ctx.beginPath();
    ctx.arc(x + 5, y - 3, 4, 0, Math.PI * 2);
    ctx.arc(x - 5, y - 3, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(x + 5, y - 3, 2, 0, Math.PI * 2);
    ctx.arc(x - 5, y - 3, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF9800';
    ctx.beginPath();
    ctx.moveTo(x, y + 2);
    ctx.lineTo(x - 3, y + 8);
    ctx.lineTo(x + 3, y + 8);
    ctx.closePath();
    ctx.fill();
  }

  function drawPhoenix(ctx, x, y, r, angle, c) {
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.wing;
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath();
      ctx.moveTo(x - r * 0.3, y + i * 2);
      ctx.quadraticCurveTo(x - r * 1.5, y + i * r, x - r * 0.8, y + i * r * 0.5);
      ctx.fill();
    }
    ctx.fillStyle = c.core;
    ctx.beginPath();
    ctx.arc(x + r * 0.3, y, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPenguin(ctx, x, y, r, angle, c) {
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.85, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.belly;
    ctx.beginPath();
    ctx.ellipse(x + 2, y + 2, r * 0.45, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF9800';
    ctx.beginPath();
    ctx.moveTo(x + r * 0.5, y + 2);
    ctx.lineTo(x + r * 0.9, y + 6);
    ctx.lineTo(x + r * 0.5, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + 5, y - 6, 4, 0, Math.PI * 2);
    ctx.arc(x - 3, y - 6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(x + 5, y - 6, 2, 0, Math.PI * 2);
    ctx.arc(x - 3, y - 6, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFootball(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = '#6D4C2A';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.35, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = Math.max(1.5, r * 0.1);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(0, r * 0.55);
    ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, i * r * 0.14);
      ctx.lineTo(r * 0.22, i * r * 0.14);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFootballPlayer(ctx, x, y, r, angle, c) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = c.helmet;
    ctx.beginPath();
    ctx.arc(0, -r * 0.15, r * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.facemask;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 0.35, -r * 0.15);
    ctx.lineTo(r * 0.75, r * 0.05);
    ctx.lineTo(r * 0.35, r * 0.25);
    ctx.stroke();
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.35, r * 0.55, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.wing;
    ctx.fillRect(-r * 0.55, r * 0.15, r * 0.35, r * 0.22);
    ctx.fillRect(-r * 0.55, r * 0.45, r * 0.35, r * 0.22);
    drawFootball(ctx, r * 0.55, r * 0.35, r * 0.38, -0.4);
    ctx.restore();
  }

  function drawGoalPostColumn(ctx, x, topH, bottomY, groundY, color, cap) {
    const pw = PIPE_WIDTH;
    const postW = 8;
    const cx = x + pw / 2;

    ctx.fillStyle = color;
    ctx.fillRect(cx - postW / 2, 0, postW, topH);
    ctx.fillRect(cx - postW / 2, bottomY, postW, groundY - bottomY);
    ctx.fillRect(cx - pw * 0.45, topH - 10, pw * 0.9, 10);
    ctx.fillRect(cx - pw * 0.45, bottomY, pw * 0.9, 10);

    ctx.strokeStyle = cap;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - pw * 0.35, topH - 10);
    ctx.lineTo(cx + pw * 0.35, topH - 10);
    ctx.moveTo(cx - pw * 0.35, bottomY + 10);
    ctx.lineTo(cx + pw * 0.35, bottomY + 10);
    ctx.stroke();
  }

  function drawPipe(ctx, x, topH, bottomY, groundY, color, cap) {
    const pw = PIPE_WIDTH;
    ctx.fillStyle = color;
    ctx.fillRect(x, 0, pw, topH);
    ctx.fillRect(x, bottomY, pw, groundY - bottomY);
    ctx.fillStyle = cap;
    ctx.fillRect(x - 4, topH - 24, pw + 8, 24);
    ctx.fillRect(x - 4, bottomY, pw + 8, 24);
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(x + pw - 10, 0, 8, topH);
    ctx.fillRect(x + pw - 10, bottomY, 8, groundY - bottomY);
  }

  function drawCheckpointObstacle(ctx, pipe, bottomY) {
    const color = pipe.color || '#FFD700';
    const cap = pipe.color || '#FFD700';
    const pw = PIPE_WIDTH;
    const topH = pipe.topH;
    drawPipe(ctx, pipe.x, topH, bottomY, H - GROUND_H, color, cap);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CP ' + pipe.checkpointScore, pipe.x + pw / 2, topH + 26);
    ctx.textAlign = 'left';
  }

  function drawCheckpointLedge(ctx, pipe) {
    const lx = getLedgeLeft(pipe);
    const lw = pipe.ledgeW || CHECKPOINT_LEDGE_W;
    const ly = pipe.ledgeY;
    const lh = pipe.ledgeH || CHECKPOINT_LEDGE_H;
    ctx.fillStyle = '#5D4037';
    ctx.fillRect(lx, ly, lw, lh);
    ctx.fillStyle = pipe.color || '#FFD700';
    ctx.fillRect(lx, ly, lw, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(lx + 6, ly + 10, lw - 12, lh - 14);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(lx, ly, lw, lh);
  }

  function drawAsteroidColumn(ctx, x, topH, bottomY, groundY, color, cap) {
    const pw = PIPE_WIDTH;
    drawRockBlock(ctx, x, 0, pw, topH, color);
    drawRockBlock(ctx, x, bottomY, pw, groundY - bottomY, color);
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.arc(x + pw / 2, topH, pw / 2 + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + pw / 2, bottomY, pw / 2 + 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawRockBlock(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < h / 20; i++) {
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.beginPath();
      ctx.arc(x + Math.random() * w, y + i * 20 + 10, 4 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCoralColumn(ctx, x, topH, bottomY, groundY, color, cap) {
    const pw = PIPE_WIDTH;
    ctx.fillStyle = color;
    for (let i = 0; i < topH; i += 12) {
      ctx.beginPath();
      ctx.arc(x + pw / 2 + Math.sin(i * 0.1) * 8, topH - i, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < groundY - bottomY; i += 12) {
      ctx.beginPath();
      ctx.arc(x + pw / 2 + Math.cos(i * 0.1) * 8, bottomY + i, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = cap;
    ctx.fillRect(x - 2, topH - 8, pw + 4, 8);
    ctx.fillRect(x - 2, bottomY, pw + 4, 8);
  }

  function drawLollipopColumn(ctx, x, topH, bottomY, groundY, color, cap) {
    const pw = PIPE_WIDTH;
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + pw / 2 - 6, 0, 12, topH);
    ctx.fillRect(x + pw / 2 - 6, bottomY, 12, groundY - bottomY);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + pw / 2, topH, pw / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.arc(x + pw / 2, bottomY, pw / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + pw / 2 - 10, topH - 5);
    ctx.lineTo(x + pw / 2 + 10, topH + 5);
    ctx.stroke();
  }

  function drawNeonPipe(ctx, x, topH, bottomY, groundY, color, cap) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 4, 0, PIPE_WIDTH - 8, topH);
    ctx.strokeRect(x + 4, bottomY, PIPE_WIDTH - 8, groundY - bottomY);
    ctx.shadowBlur = 0;
    ctx.fillStyle = cap;
    ctx.fillRect(x, topH - 6, PIPE_WIDTH, 6);
    ctx.fillRect(x, bottomY, PIPE_WIDTH, 6);
  }

  function drawTreeColumn(ctx, x, topH, bottomY, groundY, color, cap) {
    const pw = PIPE_WIDTH;
    ctx.fillStyle = color;
    ctx.fillRect(x + pw / 2 - 10, 0, 20, topH);
    ctx.fillRect(x + pw / 2 - 10, bottomY, 20, groundY - bottomY);
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.moveTo(x + pw / 2, topH - 40);
    ctx.lineTo(x - 5, topH + 10);
    ctx.lineTo(x + pw + 5, topH + 10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + pw / 2, bottomY + 40);
    ctx.lineTo(x - 5, bottomY - 10);
    ctx.lineTo(x + pw + 5, bottomY - 10);
    ctx.closePath();
    ctx.fill();
  }

  function drawLavaColumn(ctx, x, topH, bottomY, groundY, color, cap) {
    const pw = PIPE_WIDTH;
    const grad = ctx.createLinearGradient(x, 0, x + pw, 0);
    grad.addColorStop(0, '#8B0000');
    grad.addColorStop(0.5, color);
    grad.addColorStop(1, '#FFD700');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, pw, topH);
    ctx.fillRect(x, bottomY, pw, groundY - bottomY);
    ctx.fillStyle = cap;
    ctx.fillRect(x - 3, topH - 12, pw + 6, 12);
    ctx.fillRect(x - 3, bottomY, pw + 6, 12);
  }

  function drawIceColumn(ctx, x, topH, bottomY, groundY, color, cap) {
    const pw = PIPE_WIDTH;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(x + 5, 0);
    ctx.lineTo(x + pw - 5, 0);
    ctx.lineTo(x + pw, topH);
    ctx.lineTo(x, topH);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 5, bottomY);
    ctx.lineTo(x + pw - 5, bottomY);
    ctx.lineTo(x + pw, groundY);
    ctx.lineTo(x, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = cap;
    ctx.fillRect(x, topH - 8, pw, 8);
    ctx.fillRect(x, bottomY, pw, 8);
  }

  // Events
  diffBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state === 'playing') return;
      setDifficulty(btn.dataset.diff);
    });
  });
  slowBoostBuyBtn.addEventListener('click', buySlowBoost);
  slowBoostBuyBtnGo.addEventListener('click', buySlowBoost);
  invincibleBuyBtn.addEventListener('click', buyInvincible);
  invincibleBuyBtnGo.addEventListener('click', buyInvincible);
  slowBoostLiveBtn.addEventListener('click', activateSlowBoost);
  if (fastSpeedBtn) fastSpeedBtn.addEventListener('click', activateFastBoost);
  invincibleBtn.addEventListener('click', activateInvincible);
  startBtn.addEventListener('click', (e) => { e.stopPropagation(); startGame(); bird.vy = FLAP; });
  if (reviveBtn) reviveBtn.addEventListener('click', reviveGame);
  if (hardWinRetryBtn) hardWinRetryBtn.addEventListener('click', (e) => { e.stopPropagation(); startGame(); bird.vy = FLAP; });
  if (pauseBtn) pauseBtn.addEventListener('click', pauseGame);
  if (resumeBtn) resumeBtn.addEventListener('click', beginResumeCountdown);
  retryBtn.addEventListener('click', (e) => { e.stopPropagation(); startGame(); bird.vy = FLAP; });
  themeBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const mode = btn.dataset.themeMode;
      if (mode === 'football') setFootballTheme(e);
      else newRandomTheme(e);
    });
  });
  canvas.addEventListener('click', flap);
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); flap(); }, { passive: false });
  document.addEventListener('keydown', (e) => {
    if (state === 'celebration') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        celebKeys.left = true;
        e.preventDefault();
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        celebKeys.right = true;
        e.preventDefault();
      }
    }
      if (e.code === 'Space') {
      e.preventDefault();
      if (state === 'celebration') {
        handleCelebrationAction();
        return;
      }
      if (state === 'checkpoint-wait') {
        handleCheckpointFlap();
        return;
      }
      if (state === 'countdown-wait') {
        finishResume();
        bird.vy = FLAP;
        spawnParticles(bird.x, bird.y + bird.r, 4);
        return;
      }
      if (state === 'paused' || state === 'countdown') return;
      flap();
    }
    if ((e.code === 'KeyP' || e.code === 'Escape') && state === 'playing') {
      e.preventDefault();
      pauseGame();
    }
    if (e.code === 'KeyB' && state === 'playing') {
      e.preventDefault();
      activateSlowBoost();
    }
    if (e.code === 'KeyF' && state === 'playing') {
      e.preventDefault();
      activateFastBoost();
    }
    if (e.code === 'KeyI' && state === 'playing') {
      e.preventDefault();
      activateInvincible();
    }
  });

  document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') celebKeys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') celebKeys.right = false;
  });

  applyThemeUI();
  updateDifficultyUI();
  if (!localStorage.getItem('flappyBiredGift2000')) {
    coins = 2000;
    localStorage.setItem('flappyBiredGift2000', '1');
    saveCoins();
  }
  updateCoinsUI();
  updateBoostUI();
  resetGame();
  idleLoop();
})();
