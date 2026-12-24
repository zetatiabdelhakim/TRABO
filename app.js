// Screens, player setup, sound and the match score.
import { load, save, afterGame } from './match.js';
import { startGame } from './game.js';
import { openLesson, closeLesson } from './lesson.js';
import { pickLine } from './lines.js';
import { enableSound } from './sound.js';
import { COLORS, EMBLEMS, capitalize, medal, nameOf, renderScore } from './players.js';

const DEFAULT_TIME = { quick: '3+2', master: '5+3' };
const $ = selector => document.querySelector(selector);

let match = load();
let editing = 0; // the player shown on the setup screen
let beforeRules = 'home';

function update(changes) {
  match = { ...match, ...changes };
  save(match);
}

const currentScreen = () => $('.screen:not([hidden])').id;

function show(id) {
  for (const screen of document.querySelectorAll('.screen')) screen.hidden = screen.id !== id;
  scrollTo(0, 0);
}

const OPEN = {
  home: () => { renderPlayers(); renderStanding(); renderChoices(); },
  rules: () => { beforeRules = currentScreen(); openLesson(match.players.map(player => player.color)); },
};

function go(id) {
  OPEN[id]?.();
  show(id);
}

for (const button of document.querySelectorAll('[data-go]')) button.addEventListener('click', () => go(button.dataset.go));

// Back to Home, or to the paused game, which must stay exactly as it was.
$('#leave-rules').addEventListener('click', () => {
  closeLesson();
  show(beforeRules);
});

// ---- Home ----

function renderPlayers() {
  document.querySelectorAll('.player').forEach((button, i) => {
    button.innerHTML = medal(match.players[i]) + '<span class="name"></span>';
    button.lastChild.textContent = nameOf(match.players[i]);
  });
}

document.querySelectorAll('.player').forEach((button, i) => button.addEventListener('click', () => {
  editing = i;
  $('.name-input').value = match.players[i].name;
  renderSetup();
  show('setup');
}));

// The match score, shown between the players once there is one.
function renderStanding() {
  $('.standing').hidden = match.score.every(points => points === 0);
  $('.standing p').textContent = match.score.join(' – ');
}

$('#reset-score').addEventListener('click', () => {
  update({ score: [0, 0] });
  renderStanding();
});

// ---- Board size and time control ----

function renderChoices() {
  for (const input of document.querySelectorAll('.options input')) input.checked = match[input.name] === input.value;
}

$('.options').addEventListener('change', ({ target }) => {
  update({ [target.name]: target.value });
  if (target.name === 'size') update({ time: DEFAULT_TIME[target.value] });
  renderChoices();
});

// ---- Sound, on Home and in the pause screen ----

function renderSound() {
  enableSound(match.sound);
  for (const button of document.querySelectorAll('.sound')) button.textContent = match.sound ? 'Sound on' : 'Sound off';
}

for (const button of document.querySelectorAll('.sound')) {
  button.addEventListener('click', () => {
    update({ sound: !match.sound });
    renderSound();
  });
}

// ---- Player setup ----

function editPlayer(changes) {
  update({ players: match.players.map((player, i) => (i === editing ? { ...player, ...changes } : player)) });
  renderSetup();
}

function renderSetup() {
  const player = match.players[editing], rival = match.players[1 - editing];
  $('#setup .preview').innerHTML = medal(player);
  $('.name-input').placeholder = capitalize(player.emblem);
  for (const button of document.querySelectorAll('.emblems button')) {
    button.setAttribute('aria-pressed', button.value === player.emblem);
    button.disabled = button.value === rival.emblem;
  }
  for (const button of document.querySelectorAll('.colors button')) {
    button.setAttribute('aria-pressed', button.value === player.color);
    button.disabled = button.value === rival.color;
  }
}

$('.emblems').innerHTML = EMBLEMS.map(emblem => `
  <button type="button" value="${emblem}" aria-label="${capitalize(emblem)}"><svg viewBox="0 0 48 48"><use href="#${emblem}"/></svg></button>`).join('');
$('.colors').innerHTML = COLORS.map(color => `
  <button type="button" value="${color}" data-color="${color}" aria-label="${capitalize(color)}"></button>`).join('');

$('.emblems').addEventListener('click', ({ target }) => {
  const button = target.closest('button');
  if (button) editPlayer({ emblem: button.value });
});
$('.colors').addEventListener('click', ({ target }) => {
  if (target.value) editPlayer({ color: target.value });
});
$('.name-input').addEventListener('input', ({ target }) => editPlayer({ name: target.value }));
$('.name-input').addEventListener('keydown', ({ key, target }) => { if (key === 'Enter') target.blur(); });

// ---- Playing a match ----

function playGame() {
  startGame(match, showResult);
  show('game');
}

const REASONS = {
  goal: loser => `The ball crossed ${loser}’s edge.`,
  time: loser => `${loser} ran out of time.`,
  resign: loser => `${loser} resigned.`,
};

function showResult(winner, how) {
  update(afterGame(match, winner));
  $('#result .preview').innerHTML = medal(match.players[winner]);
  $('.winner').textContent = `${nameOf(match.players[winner])} wins`;
  $('.reason').textContent = REASONS[how](nameOf(match.players[1 - winner]));
  renderScore($('#result .score'), match);
  $('.last-word span').textContent = pickLine(how);
  show('result');
}

$('#play').addEventListener('click', playGame);
$('#rematch').addEventListener('click', playGame);

// ---- No zoom, whatever the browser ----

const block = event => event.preventDefault();
document.addEventListener('gesturestart', block); // pinch on iPhone
document.addEventListener('touchmove', event => { if (event.touches.length > 1) block(event); }, { passive: false });
document.addEventListener('wheel', event => { if (event.ctrlKey) block(event); }, { passive: false }); // pinch on a trackpad
document.addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && '+-=0'.includes(event.key)) block(event); });

// ---- Opening ----

const endOpening = () => document.body.classList.remove('opening');
addEventListener('pointerdown', endOpening, { once: true });
setTimeout(endOpening, 1200);

renderSound();
go('home');

// ---- Offline ----

// Once the page is ready, fetch a fresh copy for next time.
navigator.serviceWorker?.register('sw.js')
  .then(() => navigator.serviceWorker.ready)
  .then(worker => worker.active.postMessage('refresh'))
  .catch(() => { /* the game works without it */ });
