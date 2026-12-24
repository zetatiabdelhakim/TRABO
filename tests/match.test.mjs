import test from 'node:test';
import assert from 'node:assert/strict';
import { load, save, afterGame } from '../match.js';

const useStorage = descriptor => Object.defineProperty(globalThis, 'localStorage', { configurable: true, ...descriptor });
const memory = (data = {}) => ({ getItem: key => data[key] ?? null, setItem: (key, value) => { data[key] = value; } });

test('the winner gets a point and the starter changes after every game', () => {
  let match = { score: [0, 0], starter: 0 };
  match = afterGame(match, 0);
  assert.deepEqual(match, { score: [1, 0], starter: 1 });
  match = afterGame(match, 0);
  assert.deepEqual(match, { score: [2, 0], starter: 0 });
  match = afterGame(match, 1);
  assert.deepEqual(match, { score: [2, 1], starter: 1 });
});

test('everything saved comes back', () => {
  useStorage({ value: memory() });
  const match = load();
  match.players[0].name = 'Lina';
  match.size = 'master';
  match.score = [3, 2];
  save(match);
  assert.deepEqual(load(), match);
});

test('the game still works when storage is blocked', () => {
  useStorage({ get() { throw new Error('blocked'); } });
  const match = load();
  assert.equal(match.size, 'quick');
  assert.equal(match.time, '3+2');
  assert.doesNotThrow(() => save(match));
});

test('unreadable saved data is ignored', () => {
  useStorage({ value: memory({ trabo: '{broken' }) });
  assert.deepEqual(load().score, [0, 0]);
});

test('sound is on until it is turned off, also for matches saved before sound existed', () => {
  useStorage({ value: memory({ trabo: '{"score":[4,2]}' }) });
  assert.equal(load().sound, true);
  save({ ...load(), sound: false });
  assert.equal(load().sound, false);
  assert.deepEqual(load().score, [4, 2]);
});

test('a saved match with twice the same emblem opens as moon and flame, and keeps the rest', () => {
  const player = (name, emblem, color) => ({ name, emblem, color });
  useStorage({ value: memory({ trabo: JSON.stringify({ score: [0, 1], players: [player('Lina', 'moon', 'plum'), player('', 'moon', 'oxblood')] }) }) });
  assert.deepEqual(load().players, [player('Lina', 'moon', 'plum'), player('', 'flame', 'oxblood')]);
  assert.deepEqual(load().score, [0, 1]);
});

test('two different emblems are left as the players chose them', () => {
  useStorage({ value: memory() });
  const match = load();
  assert.deepEqual(match.players.map(player => player.emblem), ['moon', 'flame']);
  match.players[0].emblem = 'key';
  save(match);
  assert.deepEqual(load().players.map(player => player.emblem), ['key', 'flame']);
});
