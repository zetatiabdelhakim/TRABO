import test from 'node:test';
import assert from 'node:assert/strict';
import { Clock, formatTime } from '../clock.js';

test('each time control starts with its minutes', () => {
  for (const [time, minutes] of [['3+2', 3], ['5+3', 5], ['10+0', 10]]) {
    const clock = new Clock(time);
    assert.equal(clock.left(0, 0), minutes * 60000);
    assert.equal(clock.left(1, 0), minutes * 60000);
  }
});

test('only the running player loses time', () => {
  const clock = new Clock('3+2');
  clock.start(0, 1000);
  assert.equal(clock.left(0, 11000), 170000);
  assert.equal(clock.left(1, 11000), 180000);
});

test('nothing runs once stopped', () => {
  const clock = new Clock('3+2');
  clock.start(0, 0);
  clock.stop(5000);
  assert.equal(clock.left(0, 60000), 175000);
});

test('starting twice does not lose or give time', () => {
  const clock = new Clock('3+2');
  clock.start(0, 0);
  clock.start(0, 5000);
  assert.equal(clock.left(0, 10000), 170000);
});

test('a move adds the seconds of the time control', () => {
  for (const [time, added] of [['3+2', 2000], ['5+3', 3000], ['10+0', 0]]) {
    const clock = new Clock(time), full = clock.left(0, 0);
    clock.start(0, 0);
    clock.stop(10000);
    clock.reward(0);
    assert.equal(clock.left(0, 99999), full - 10000 + added);
  }
});

test('time never goes below zero', () => {
  const clock = new Clock('3+2');
  clock.start(1, 0);
  assert.equal(clock.left(1, 180000), 0);
  assert.equal(clock.left(1, 999999), 0);
});

test('time is shown in seconds, then in tenths under 10 seconds', () => {
  assert.equal(formatTime(180000), '3:00');
  assert.equal(formatTime(600000), '10:00');
  assert.equal(formatTime(61000), '1:01');
  assert.equal(formatTime(10000), '0:10');
  assert.equal(formatTime(9999), '9.9');
  assert.equal(formatTime(4320), '4.4');
  assert.equal(formatTime(1), '0.1');
  assert.equal(formatTime(0), '0.0');
});
