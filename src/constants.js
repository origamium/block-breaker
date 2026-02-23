// Canvas dimensions
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

// Paddle
export const PADDLE_WIDTH = 100;
export const PADDLE_HEIGHT = 12;
export const PADDLE_SPEED = 7;
export const PADDLE_Y = CANVAS_HEIGHT - 40;

// Ball
export const BALL_RADIUS = 8;
export const BALL_SPEED_INITIAL = 5;
export const BALL_SPEED_MAX = 12;
export const BALL_SPEED_INCREMENT = 0.3;

// Blocks
export const BLOCK_COLS = 10;
export const BLOCK_ROWS = 6;
export const BLOCK_WIDTH = 68;
export const BLOCK_HEIGHT = 20;
export const BLOCK_PADDING = 6;
export const BLOCK_OFFSET_TOP = 60;
export const BLOCK_OFFSET_LEFT = 26;

// Block hit points by row (top rows are stronger)
export const BLOCK_HP_BY_ROW = [3, 3, 2, 2, 1, 1];

// Colors
export const COLORS = {
  background: '#0f0f1a',
  paddle: '#7ecfff',
  ball: '#ffe066',
  ballGlow: '#fff7aa',
  blockRow: [
    '#ff4d4d', // row 0 – red (HP 3)
    '#ff8c42', // row 1 – orange (HP 3)
    '#ffd166', // row 2 – yellow (HP 2)
    '#06d6a0', // row 3 – teal (HP 2)
    '#4ea8de', // row 4 – blue (HP 1)
    '#c77dff', // row 5 – purple (HP 1)
  ],
  blockDamaged: '#555577',
  text: '#ffffff',
  textAccent: '#ffe066',
  hud: '#aaaacc',
};
