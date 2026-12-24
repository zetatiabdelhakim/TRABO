import test from 'node:test';
import assert from 'node:assert/strict';
import { LINES, pickLine } from '../lines.js';

test('the ball never says the same thing twice in a row', () => {
  for (const moment of Object.keys(LINES)) {
    let last;
    for (let i = 0; i < 100; i++) {
      const line = pickLine(moment);
      assert.ok(LINES[moment].includes(line));
      assert.notEqual(line, last);
      last = line;
    }
  }
});

test('lines said during a game are short enough to sit beside the clock', () => {
  for (const line of LINES.danger) assert.ok(line.length <= 24, line);
});
