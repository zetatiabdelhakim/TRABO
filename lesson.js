// The Rules screen: three looping examples and a small board to try.
import { legalMoves, newGame, play } from './rules.js';
import { BoardView, wait } from './board.js';
import { EXAMPLES } from './examples.js';

const screen = document.querySelector('#rules');
const demos = [...screen.querySelectorAll('.demo')].map(root => new BoardView(root));
const practice = new BoardView(screen.querySelector('.mini'), practiceMove);
const PRACTICE_SIZE = { rows: 5, cols: 5 };

let visit = 0; // changes when the screen opens or closes, which ends the old loops
let position;

export function openLesson(colors) {
  visit++;
  for (const board of [...demos, practice]) board.setColors(colors);
  demos.forEach((board, i) => loop(board, EXAMPLES[i], visit));
  newPractice();
}

export function closeLesson() {
  visit++;
}

async function loop(board, steps, thisVisit) {
  for (let i = 0; visit === thisVisit; i = (i + 1) % steps.length) {
    const [state, r, c] = steps[i];
    const move = legalMoves(state).find(m => m.r === r && m.c === c);
    board.show(state);
    await wait(1300);
    if (visit !== thisVisit) return;
    await board.jump(state, move, play(state, move));
    await wait(900);
  }
}

// ---- Practice board: no clock, both sides played by hand ----

function newPractice() {
  position = newGame(PRACTICE_SIZE, 0, 2);
  practice.show(position);
  describe();
}

async function practiceMove(move) {
  const before = position, after = position = play(before, move);
  await practice.jump(before, move, after);
  if (position !== after) return;
  if (after.winner === null) await practice.turn(after);
  if (position === after) describe();
}

function describe() {
  const { cells, cols, ball, winner } = position;
  screen.querySelector('.practice-task').textContent =
    winner === null ? `Jump exactly ${cells[ball.r * cols + ball.c]}. Score at the top edge.` : 'Goal. That is the whole game.';
}

screen.querySelector('#practice-again').addEventListener('click', newPractice);
