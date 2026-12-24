// rules.js: pure game logic, no DOM. Player 0 attacks row -1 (top), player 1 attacks row `rows` (bottom).
export const SIZES = { quick: { rows: 9, cols: 7 }, master: { rows: 11, cols: 9 } };
const DIRS = [[1, 0], [1, -1], [1, 1], [0, -1], [0, 1], [-1, 0], [-1, -1], [-1, 1]]; // [forward, sideways]

// Every legal jump: { r, c, goal }. The only edge the ball may cross is the opponent's.
export function legalMoves({ rows, cols, cells, ball, turn }) {
  const n = cells[ball.r * cols + ball.c], up = turn === 0 ? -1 : 1;
  return DIRS.map(([f, s]) => ({ r: ball.r + f * up * n, c: ball.c + s * n, f }))
    .filter(m => m.c >= 0 && m.c < cols)
    .map(m => ({ r: m.r, c: m.c, goal: m.f === 1 && (m.r < 0 || m.r >= rows) }))
    .filter(m => m.goal || (m.r >= 0 && m.r < rows));
}

// Returns a new state. The square left behind goes 1→2→3→1.
export function play(state, move) {
  const cells = state.cells.slice(), i = state.ball.r * state.cols + state.ball.c;
  cells[i] = cells[i] % 3 + 1;
  return { ...state, cells, ball: { r: move.r, c: move.c }, turn: 1 - state.turn, winner: move.goal ? state.turn : null };
}

// 1 = player to move can force a win within `depth` turns, -1 = will be beaten, 0 = undecided.
export function forced(state, depth, alpha = -1, beta = 1) {
  if (depth === 0) return 0;
  const moves = legalMoves(state);
  if (moves.some(m => m.goal)) return 1;
  let best = -1;
  for (const m of moves) {
    best = Math.max(best, -forced(play(state, m), depth - 1, -beta, -alpha));
    alpha = Math.max(alpha, best);
    if (alpha >= beta) break;
  }
  return best;
}

// Random numbers, mirrored by a half turn so both players see the same board. Center is always 1.
export function newGame({ rows, cols }, starter = 0, depth = 12) {
  const total = rows * cols, mid = (total - 1) / 2, cells = Array(total).fill(1);
  for (let i = 0; i < mid; i++) cells[i] = cells[total - 1 - i] = 1 + Math.floor(Math.random() * 3);
  const state = { rows, cols, cells, ball: { r: (rows - 1) / 2, c: (cols - 1) / 2 }, turn: starter, winner: null };
  return forced(state, depth) === 0 ? state : newGame({ rows, cols }, starter, depth);
}
