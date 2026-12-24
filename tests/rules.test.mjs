import test from 'node:test';
import assert from 'node:assert/strict';
import { SIZES, legalMoves, play, newGame } from '../rules.js';

// A board filled with one number, ball where we want it. Player 0 attacks the top, player 1 the bottom.
const board = (n, r, c, turn = 0, { rows, cols } = SIZES.quick) =>
  ({ rows, cols, cells: Array(rows * cols).fill(n), ball: { r, c }, turn, winner: null });
const goals = state => legalMoves(state).filter(m => m.goal);

test('the square left behind goes 1→2→3→1', () => {
  for (const [before, after] of [[1, 2], [2, 3], [3, 1]]) {
    const state = board(before, 4, 3);
    const next = play(state, legalMoves(state)[0]);
    assert.equal(next.cells[4 * 7 + 3], after);
    assert.equal(next.cells.filter((n, i) => n !== state.cells[i]).length, 1);
  }
});

test('both players score from the last three rows only with a big enough number', () => {
  for (const size of Object.values(SIZES)) {
    for (const turn of [0, 1]) {
      for (let back = 0; back < 5; back++) {
        for (const n of [1, 2, 3]) {
          const r = turn === 0 ? back : size.rows - 1 - back;
          assert.equal(goals(board(n, r, 3, turn, size)).length > 0, n > back, `row ${back}, number ${n}, player ${turn}`);
        }
      }
    }
  }
});

test('a diagonal goal counts only if the ball stays within the side edges', () => {
  assert.deepEqual(goals(board(2, 0, 0)).map(m => m.c), [0, 2]);
  assert.deepEqual(goals(board(2, 0, 3)).map(m => m.c).sort(), [1, 3, 5]);
});

test('the ball never leaves through the sides or its own edge, and can always move', () => {
  for (const size of Object.values(SIZES))
    for (const turn of [0, 1]) for (const n of [1, 2, 3])
      for (let r = 0; r < size.rows; r++) for (let c = 0; c < size.cols; c++) {
        const moves = legalMoves(board(n, r, c, turn, size));
        assert.ok(moves.length > 0);
        for (const m of moves) {
          assert.ok(m.c >= 0 && m.c < size.cols);
          assert.ok(turn === 0 ? m.r < size.rows : m.r >= 0);
          assert.equal(m.goal, m.r < 0 || m.r >= size.rows);
        }
      }
});

test('scoring makes the player who jumped the winner', () => {
  const state = board(1, 8, 3, 1);
  assert.equal(play(state, goals(state)[0]).winner, 1);
});

test('new boards are mirrored, with the ball on a 1 in the center', () => {
  for (const size of Object.values(SIZES)) {
    for (let i = 0; i < 40; i++) {
      const { cells, ball, turn } = newGame(size, i % 2);
      assert.deepEqual(cells, cells.toReversed());
      assert.equal(cells[ball.r * size.cols + ball.c], 1);
      assert.deepEqual(ball, { r: (size.rows - 1) / 2, c: (size.cols - 1) / 2 });
      assert.equal(turn, i % 2);
    }
  }
});
