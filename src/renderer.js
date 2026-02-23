import { COLORS, BLOCK_HP_BY_ROW } from './constants';

export function render(ctx, state, canvas) {
  const { paddle, ball, blocks, score, lives, phase, particles, combo } = state;

  // Background
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Grid lines (subtle)
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }

  drawParticles(ctx, particles);
  drawBlocks(ctx, blocks);
  drawPaddle(ctx, paddle);
  drawBall(ctx, ball);
  drawHUD(ctx, score, lives, combo, canvas.width);

  if (phase === 'idle') drawOverlay(ctx, canvas, 'PRESS SPACE TO LAUNCH', 'Use ← → or A/D to move');
  if (phase === 'won') drawOverlay(ctx, canvas, '🎉 YOU WIN!', `Score: ${score} — Press R to play again`);
  if (phase === 'lost') drawOverlay(ctx, canvas, 'GAME OVER', `Score: ${score} — Press R to restart`);
}

// ─── Blocks ──────────────────────────────────────────────────────────────────

function drawBlocks(ctx, blocks) {
  blocks.forEach(b => {
    if (!b.alive) return;
    const ratio = b.hp / b.maxHp;
    const baseColor = COLORS.blockRow[b.row] || '#ffffff';
    ctx.save();

    // Shadow / glow
    ctx.shadowColor = baseColor;
    ctx.shadowBlur = ratio > 0.5 ? 8 : 3;

    // Block fill – darken as it takes damage
    ctx.fillStyle = blendColor(baseColor, COLORS.blockDamaged, 1 - ratio);
    ctx.beginPath();
    ctx.roundRect(b.x + 1, b.y + 1, b.width - 2, b.height - 2, 3);
    ctx.fill();

    // Border
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = ratio;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // HP pips
    if (b.maxHp > 1) {
      for (let i = 0; i < b.maxHp; i++) {
        ctx.beginPath();
        ctx.arc(
          b.x + b.width / 2 + (i - (b.maxHp - 1) / 2) * 8,
          b.y + b.height / 2,
          2,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = i < b.hp ? '#ffffff' : 'rgba(255,255,255,0.2)';
        ctx.shadowBlur = 0;
        ctx.fill();
      }
    }

    ctx.restore();
  });
}

// ─── Paddle ──────────────────────────────────────────────────────────────────

function drawPaddle(ctx, paddle) {
  ctx.save();
  ctx.shadowColor = COLORS.paddle;
  ctx.shadowBlur = 12;
  const grad = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x, paddle.y + paddle.height);
  grad.addColorStop(0, '#a8e6ff');
  grad.addColorStop(1, '#4ea8de');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 6);
  ctx.fill();
  ctx.restore();
}

// ─── Ball ────────────────────────────────────────────────────────────────────

function drawBall(ctx, ball) {
  ctx.save();

  // Outer glow
  const glow = ctx.createRadialGradient(ball.x, ball.y, 0, ball.x, ball.y, ball.radius * 2.5);
  glow.addColorStop(0, 'rgba(255,224,102,0.6)');
  glow.addColorStop(1, 'rgba(255,224,102,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius * 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Ball body
  ctx.shadowColor = COLORS.ballGlow;
  ctx.shadowBlur = 14;
  const grad = ctx.createRadialGradient(
    ball.x - ball.radius * 0.3, ball.y - ball.radius * 0.3, 0,
    ball.x, ball.y, ball.radius,
  );
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.4, COLORS.ball);
  grad.addColorStop(1, '#cc9900');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// ─── Particles ───────────────────────────────────────────────────────────────

function drawParticles(ctx, particles) {
  particles.forEach(p => {
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

// ─── HUD ─────────────────────────────────────────────────────────────────────

function drawHUD(ctx, score, lives, combo, width) {
  ctx.save();
  ctx.font = 'bold 18px monospace';
  ctx.fillStyle = COLORS.hud;

  // Score
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${String(score).padStart(6, '0')}`, 16, 30);

  // Lives
  ctx.textAlign = 'center';
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < lives ? '● ' : '○ ';
  ctx.fillStyle = lives === 1 ? '#ff4d4d' : COLORS.hud;
  ctx.fillText(hearts.trim(), width / 2, 30);

  // Combo
  if (combo > 1) {
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.textAccent;
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`${combo}× COMBO`, width - 16, 30);
  }

  ctx.restore();
}

// ─── Overlay ─────────────────────────────────────────────────────────────────

function drawOverlay(ctx, canvas, title, sub) {
  ctx.save();
  ctx.fillStyle = 'rgba(15,15,26,0.75)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.shadowColor = COLORS.textAccent;
  ctx.shadowBlur = 20;
  ctx.fillStyle = COLORS.textAccent;
  ctx.font = 'bold 48px monospace';
  ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 24);

  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.text;
  ctx.font = '20px monospace';
  ctx.fillText(sub, canvas.width / 2, canvas.height / 2 + 20);

  ctx.restore();
}

// ─── Colour utility ──────────────────────────────────────────────────────────

function blendColor(hex1, hex2, t) {
  const p = (h) => parseInt(h.slice(1), 16);
  const c1 = p(hex1 || '#ffffff'), c2 = p(hex2 || '#000000');
  const r1 = (c1 >> 16) & 0xff, g1 = (c1 >> 8) & 0xff, b1 = c1 & 0xff;
  const r2 = (c2 >> 16) & 0xff, g2 = (c2 >> 8) & 0xff, b2 = c2 & 0xff;
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r},${g},${b})`;
}
