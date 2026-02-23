import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PADDLE_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_Y,
  PADDLE_SPEED,
  BALL_RADIUS,
  BALL_SPEED_INITIAL,
  BALL_SPEED_MAX,
  BALL_SPEED_INCREMENT,
  BLOCK_COLS,
  BLOCK_ROWS,
  BLOCK_WIDTH,
  BLOCK_HEIGHT,
  BLOCK_PADDING,
  BLOCK_OFFSET_TOP,
  BLOCK_OFFSET_LEFT,
  BLOCK_HP_BY_ROW,
} from './constants';

// ─── State initialisation ────────────────────────────────────────────────────

export function createInitialState() {
  return {
    paddle: {
      x: CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2,
      y: PADDLE_Y,
      width: PADDLE_WIDTH,
      height: PADDLE_HEIGHT,
    },
    ball: createBall(),
    blocks: createBlocks(),
    score: 0,
    lives: 3,
    phase: 'idle', // 'idle' | 'playing' | 'won' | 'lost'
    particles: [],
    combo: 0,
  };
}

function createBall() {
  const angle = (Math.PI / 4) + (Math.random() * Math.PI / 4); // 45°–90° upward
  return {
    x: CANVAS_WIDTH / 2,
    y: PADDLE_Y - BALL_RADIUS - 2,
    vx: BALL_SPEED_INITIAL * Math.cos(angle) * (Math.random() < 0.5 ? 1 : -1),
    vy: -BALL_SPEED_INITIAL * Math.sin(angle),
    radius: BALL_RADIUS,
    speed: BALL_SPEED_INITIAL,
  };
}

function createBlocks() {
  const blocks = [];
  for (let row = 0; row < BLOCK_ROWS; row++) {
    for (let col = 0; col < BLOCK_COLS; col++) {
      blocks.push({
        x: BLOCK_OFFSET_LEFT + col * (BLOCK_WIDTH + BLOCK_PADDING),
        y: BLOCK_OFFSET_TOP + row * (BLOCK_HEIGHT + BLOCK_PADDING),
        width: BLOCK_WIDTH,
        height: BLOCK_HEIGHT,
        hp: BLOCK_HP_BY_ROW[row],
        maxHp: BLOCK_HP_BY_ROW[row],
        row,
        col,
        alive: true,
      });
    }
  }
  return blocks;
}

// ─── Input helpers ───────────────────────────────────────────────────────────

export function applyInput(state, keys) {
  const { paddle } = state;
  let x = paddle.x;

  if (keys.ArrowLeft || keys.a || keys.A) x -= PADDLE_SPEED;
  if (keys.ArrowRight || keys.d || keys.D) x += PADDLE_SPEED;

  x = Math.max(0, Math.min(CANVAS_WIDTH - paddle.width, x));
  return { ...state, paddle: { ...paddle, x } };
}

// ─── Physics tick ────────────────────────────────────────────────────────────

export function tick(state, keys) {
  if (state.phase === 'idle') {
    // Ball sits on paddle until Space is pressed
    const s = applyInput(state, keys);
    const ballX = s.paddle.x + s.paddle.width / 2;
    const ballY = s.paddle.y - s.ball.radius - 2;
    return {
      ...s,
      ball: { ...s.ball, x: ballX, y: ballY },
    };
  }

  if (state.phase !== 'playing') return state;

  let s = applyInput(state, keys);
  s = moveBall(s);
  s = checkWinLose(s);
  s = tickParticles(s);
  return s;
}

function moveBall(state) {
  let { ball, paddle, blocks, score, lives, particles, combo } = state;
  let { x, y, vx, vy, radius, speed } = ball;

  x += vx;
  y += vy;

  // Wall collisions (left/right)
  if (x - radius < 0) { x = radius; vx = Math.abs(vx); }
  if (x + radius > CANVAS_WIDTH) { x = CANVAS_WIDTH - radius; vx = -Math.abs(vx); }

  // Top wall
  if (y - radius < 0) { y = radius; vy = Math.abs(vy); }

  // Paddle collision
  if (
    vy > 0 &&
    x + radius > paddle.x &&
    x - radius < paddle.x + paddle.width &&
    y + radius > paddle.y &&
    y - radius < paddle.y + paddle.height
  ) {
    // Angle based on hit position relative to paddle centre
    const hitPos = (x - (paddle.x + paddle.width / 2)) / (paddle.width / 2); // -1 to 1
    const angle = hitPos * (Math.PI / 3); // ±60°
    vy = -Math.abs(speed * Math.cos(angle));
    vx = speed * Math.sin(angle);
    y = paddle.y - radius;
    combo = 0;
  }

  // Block collisions
  const newBlocks = [...blocks];
  let newParticles = [...particles];
  let newScore = score;
  let newCombo = combo;
  let hitBlock = false;

  for (let i = 0; i < newBlocks.length; i++) {
    const b = newBlocks[i];
    if (!b.alive) continue;

    const bLeft = b.x, bRight = b.x + b.width;
    const bTop = b.y, bBottom = b.y + b.height;

    const closestX = Math.max(bLeft, Math.min(x, bRight));
    const closestY = Math.max(bTop, Math.min(y, bBottom));
    const dx = x - closestX;
    const dy = y - closestY;

    if (dx * dx + dy * dy < radius * radius && !hitBlock) {
      hitBlock = true;
      newCombo += 1;
      const pointsPerHit = 10 * b.maxHp * (newCombo > 3 ? 2 : 1);

      newBlocks[i] = { ...b, hp: b.hp - 1 };
      if (newBlocks[i].hp <= 0) {
        newBlocks[i] = { ...newBlocks[i], alive: false };
        newScore += pointsPerHit;
        newParticles = [...newParticles, ...spawnParticles(b.x + b.width / 2, b.y + b.height / 2, b.row)];
      } else {
        newScore += Math.floor(pointsPerHit / 2);
      }

      // Determine bounce axis
      const overlapLeft = x + radius - bLeft;
      const overlapRight = bRight - (x - radius);
      const overlapTop = y + radius - bTop;
      const overlapBottom = bBottom - (y - radius);
      const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

      if (minOverlap === overlapTop || minOverlap === overlapBottom) {
        vy = -vy;
      } else {
        vx = -vx;
      }
    }
  }

  // Gradually increase speed
  if (hitBlock) {
    speed = Math.min(speed + BALL_SPEED_INCREMENT, BALL_SPEED_MAX);
    // Normalise velocity to new speed
    const mag = Math.sqrt(vx * vx + vy * vy);
    if (mag > 0) { vx = (vx / mag) * speed; vy = (vy / mag) * speed; }
  }

  // Ball fell below paddle – lose a life
  let newLives = lives;
  let newPhase = state.phase;
  if (y - radius > CANVAS_HEIGHT) {
    newLives -= 1;
    if (newLives <= 0) {
      newPhase = 'lost';
    } else {
      // Reset ball to idle on paddle
      const ballReset = createBall();
      const paddleCentreX = paddle.x + paddle.width / 2;
      return {
        ...state,
        ball: { ...ballReset, x: paddleCentreX, y: paddle.y - radius - 2 },
        blocks: newBlocks,
        score: newScore,
        lives: newLives,
        phase: 'idle',
        particles: newParticles,
        combo: 0,
      };
    }
  }

  return {
    ...state,
    ball: { x, y, vx, vy, radius, speed },
    blocks: newBlocks,
    score: newScore,
    lives: newLives,
    phase: newPhase,
    particles: newParticles,
    combo: newCombo,
  };
}

function checkWinLose(state) {
  if (state.phase !== 'playing') return state;
  const allCleared = state.blocks.every(b => !b.alive);
  if (allCleared) return { ...state, phase: 'won' };
  return state;
}

// ─── Particles ───────────────────────────────────────────────────────────────

function spawnParticles(cx, cy, row) {
  const colors = ['#ff4d4d', '#ff8c42', '#ffd166', '#06d6a0', '#4ea8de', '#c77dff'];
  const color = colors[row] || '#ffffff';
  const particles = [];
  for (let i = 0; i < 12; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 3;
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color,
      size: 2 + Math.random() * 3,
    });
  }
  return particles;
}

function tickParticles(state) {
  const particles = state.particles
    .map(p => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, life: p.life - 0.03 }))
    .filter(p => p.life > 0);
  return { ...state, particles };
}
