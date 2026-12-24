// One game: the turn, both clocks, pause and resignation.
import { SIZES, newGame, play } from './rules.js';
import { Clock, formatTime } from './clock.js';
import { BoardView, canScore, wait } from './board.js';
import { pickLine } from './lines.js';
import { medal, nameOf, timeRing } from './players.js';
import { playSound } from './sound.js';

const screen = document.querySelector('#game');
const $ = selector => screen.querySelector(selector);
const board = new BoardView($('.board'), playMove);

let match, whenOver, state, clock;
let phase = 'over'; // 'ready' → 'playing' ⇄ 'moving' → 'over'
let paused = false;
let atBottom = 0; // the player whose clock is at the bottom

export function startGame(currentMatch, callback) {
  match = currentMatch;
  whenOver = callback;
  state = newGame(SIZES[match.size], match.starter);
  clock = new Clock(match.time);
  phase = 'ready';
  paused = false;
  board.setColors(match.players.map(player => player.color));
  board.show(state);
  showSides();
  showReady();
  tick();
}

function showReady() {
  const starter = match.players[state.turn];
  $('.starter-medal').innerHTML = medal(starter);
  $('.starter').textContent = `${nameOf(starter)} starts`;
  cover('ready');
}

function begin() {
  playSound('start');
  phase = 'playing';
  cover(null);
  runClock();
}

// ---- One turn ----

async function playMove(move) {
  if (phase !== 'playing' || paused) return;
  const mover = state.turn, before = state;
  clock.stop();
  if (clock.left(mover) === 0) return end(1 - mover, 'time');
  clock.reward(mover);
  drawClocks();
  phase = 'moving';
  state = play(before, move);
  playSound(move.goal ? 'goal' : 'jump');
  await board.jump(before, move, state);
  if (phase !== 'moving') return;
  if (state.winner !== null) return end(state.winner, 'goal');
  await Promise.all([board.turn(state), swapSides()]);
  if (phase !== 'moving') return;
  phase = 'playing';
  runClock();
  if (canScore(state) && Math.random() < .5) speak(pickLine('danger'));
}

// The ball speaks beside the opponent's emblem, never over the board.
async function speak(line) {
  const name = $('.rival .name'), opponent = name.textContent;
  name.textContent = line;
  name.classList.add('spoken');
  await wait(2600);
  if (name.textContent !== line) return; // the turn already moved on
  name.textContent = opponent;
  name.classList.remove('spoken');
}

function runClock() {
  if (phase === 'playing' && !paused) clock.start(state.turn);
}

async function end(winner, how) {
  phase = 'over';
  clock.stop();
  if (how === 'time') playSound('timeout');
  drawClocks();
  if (how !== 'resign') await wait(700); // let the last moment be seen
  whenOver(winner, how);
}

// ---- Clocks and players ----

function tick() {
  if (phase === 'over') return;
  drawClocks();
  const { running } = clock;
  if (running !== null && clock.left(running) === 0) return end(1 - running, 'time');
  requestAnimationFrame(tick);
}

function drawClocks() {
  drawClock($('.mover'), atBottom);
  drawClock($('.rival'), 1 - atBottom);
}

function drawClock(side, player) {
  const left = clock.left(player), text = formatTime(left), face = side.querySelector('.clock');
  if (face.dataset.time === text) return;
  face.dataset.time = text;
  face.innerHTML = [...text].map(ch => (ch >= '0' && ch <= '9' ? `<span class="digit">${ch}</span>` : ch)).join('');
  if (left < 10000 && !side.matches('.low') && clock.running === player) playSound('warning');
  side.classList.toggle('low', left < 10000);
  side.querySelector('.ring').outerHTML = timeRing(left / clock.full);
}

function showSides() {
  atBottom = state.turn;
  showSide($('.mover'), match.players[atBottom]);
  showSide($('.rival'), match.players[1 - atBottom]);
  const number = state.cells[state.ball.r * state.cols + state.ball.c];
  $('.task').innerHTML = canScore(state) ? `Jump <b>${number}</b> to score` : `Jump exactly <b>${number}</b>`;
  drawClocks();
}

function showSide(side, player) {
  side.querySelector('.medal').innerHTML = medal(player) + timeRing(1);
  side.querySelector('.name').textContent = nameOf(player);
  side.querySelector('.name').classList.remove('spoken');
  side.querySelector('.clock').dataset.time = '';
}

async function swapSides() {
  screen.classList.add('swapping');
  await wait(170);
  if (phase === 'moving') showSides();
  screen.classList.remove('swapping');
}

// ---- Pause and resignation ----

// Covers hide the board completely, so nobody gets free thinking time.
function cover(name) {
  for (const element of screen.querySelectorAll('.cover')) element.hidden = element.dataset.cover !== name;
  screen.classList.toggle('covered', name !== null);
}

function pause() {
  if (paused || (phase !== 'playing' && phase !== 'moving')) return;
  paused = true;
  clock.stop();
  cover('paused');
}

function resume() {
  paused = false;
  cover(null);
  runClock();
}

function askToResign() {
  $('.resign-question').textContent = `${nameOf(match.players[state.turn])}, resign this game?`;
  cover('resign');
}

$('[data-cover="ready"]').addEventListener('click', begin);
$('#pause').addEventListener('click', pause);
$('#resume').addEventListener('click', resume);
$('#keep-playing').addEventListener('click', resume);
$('#resign').addEventListener('click', askToResign);
$('#confirm-resign').addEventListener('click', () => end(1 - state.turn, 'resign'));
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
