// Draws a board and animates it. Used by the game, the rule examples and the practice board.
import { legalMoves } from './rules.js';

// The next player can score: the ball is in a dangerous place.
export const canScore = state => legalMoves(state).some(m => m.goal);

const JUMP_MS = 240, REST_MS = 40, TURN_MS = 380; // a full turn: 660 ms

export const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

export class BoardView {
  constructor(root, onMove = () => {}) {
    root.innerHTML = `
      <div class="edge top"></div>
      <div class="slab"><div class="cells"></div><div class="ball"><i></i></div></div>
      <div class="edge bottom"></div>`;
    this.root = root;
    this.onMove = onMove;
    this.spin = 0; // degrees. The board always turns the same way.
    this.moves = [];
    [this.top, this.cells, this.ball, this.bottom] =
      ['.top', '.cells', '.ball', '.bottom'].map(part => root.querySelector(part));
    root.addEventListener('click', event => this.tap(event));
  }

  // Player 1 defends the top edge, player 0 the bottom one.
  setColors(colors) {
    this.top.dataset.color = colors[1];
    this.bottom.dataset.color = colors[0];
  }

  // Draws a position at once, without animation, with the player to move at the bottom.
  show(state) {
    const { rows, cols, ball, turn } = state;
    this.moves = legalMoves(state);
    this.cols = cols;
    this.root.classList.add('still');
    if (this.spin / 180 % 2 !== turn) this.spin += 180;
    this.setStyle({ rows, cols, spin: `${this.spin}deg` });
    this.placeBall(ball.r, ball.c);
    this.cells.innerHTML = state.cells.map((n, i) => this.cellHTML(n, Math.floor(i / cols), i % cols, ball)).join('');
    this.showGoals(turn === 0 ? this.top : this.bottom);
    this.openEyes(state);
    this.root.offsetWidth; // apply all this before animations come back
    this.root.classList.remove('still', 'busy', 'turning', 'scored', 'hesitant');
    this.ball.classList.remove('jumping');
  }

  cellHTML(n, r, c, ball) {
    const landing = this.moves.some(m => !m.goal && m.r === r && m.c === c);
    const kind = r === ball.r && c === ball.c ? 'under' : landing ? 'landing' : '';
    return `<button type="button" class="cell ${kind}" data-n="${n}" aria-label="Row ${r + 1}, column ${c + 1}, number ${n}"
      ${landing ? '' : 'disabled'}><span class="face"><b>${n}</b></span></button>`;
  }

  showGoals(edge) {
    const goals = this.moves.filter(m => m.goal);
    this.top.innerHTML = this.bottom.innerHTML = '';
    this.top.classList.remove('open');
    this.bottom.classList.remove('open');
    if (!goals.length) return;
    edge.classList.add('open');
    edge.innerHTML = goals.map(m => `<button type="button" class="goal" style="--c:${m.c}" data-c="${m.c}" aria-label="Score, column ${m.c + 1}"></button>`).join('');
  }

  tap({ target, offsetX }) {
    const move = target.closest('.edge') ? this.goalAt(target, offsetX) : this.landingAt(target);
    if (move) this.onMove(move);
  }

  // A tap anywhere on the open edge picks the closest goal.
  goalAt(target, x) {
    const column = target.dataset.c ?? x / (target.offsetWidth / this.cols) - .5;
    const distance = move => Math.abs(move.c - column);
    return this.moves.filter(m => m.goal).sort((a, b) => distance(a) - distance(b))[0];
  }

  landingAt(target) {
    const cell = target.closest('.cell');
    if (!cell) return;
    const i = [...this.cells.children].indexOf(cell);
    return this.moves.find(m => !m.goal && m.r * this.cols + m.c === i);
  }

  // The ball jumps and the square it left changes number.
  async jump(before, move, after) {
    const from = before.ball.r * before.cols + before.ball.c;
    this.moves = [];
    this.root.classList.add('busy');
    this.root.classList.toggle('hesitant', !move.goal && canScore(after)); // it can tell a bad move
    this.ball.classList.add('jumping');
    this.flyTo(before, move);
    await wait(JUMP_MS / 2);
    this.changeNumber(this.cells.children[from], after.cells[from]);
    await wait(JUMP_MS / 2);
    if (move.goal) this.root.classList.add('scored');
    else this.land(after);
    await wait(REST_MS);
  }

  land(state) {
    this.cells.children[state.ball.r * state.cols + state.ball.c].classList.add('under');
    this.openEyes(state);
  }

  // The ball has no face, except when a goal is one jump away.
  openEyes(state) {
    this.root.classList.toggle('awake', canScore(state));
  }

  // A goal can be far off the board: show the ball only just past the edge.
  flyTo({ ball, rows }, move) {
    const stop = move.goal ? (move.r < 0 ? -1.2 : rows + .2) : move.r;
    const share = move.r === ball.r ? 1 : Math.min(1, (stop - ball.r) / (move.r - ball.r));
    this.placeBall(ball.r + (move.r - ball.r) * share, ball.c + (move.c - ball.c) * share);
  }

  // Like the date wheel of a watch: the old number rolls out, the new one rolls in.
  changeNumber(cell, n) {
    cell.classList.remove('under');
    cell.dataset.n = n;
    cell.querySelector('b').className = 'leaving';
    cell.firstChild.insertAdjacentHTML('beforeend', `<b class="coming">${n}</b>`);
  }

  async turn(state) {
    this.root.classList.add('turning');
    this.setStyle({ spin: `${this.spin += 180}deg` });
    await wait(TURN_MS);
    this.show(state);
  }

  placeBall(r, c) {
    this.setStyle({ 'ball-r': r, 'ball-c': c });
  }

  setStyle(values) {
    for (const [name, value] of Object.entries(values)) this.root.style.setProperty(`--${name}`, value);
  }
}
