import test from 'node:test';
import assert from 'node:assert/strict';
import { legalMoves } from '../rules.js';
import { EXAMPLES } from '../examples.js';

test('the Rules screen only shows legal jumps', () => {
  EXAMPLES.flat().forEach(([state, r, c], i) =>
    assert.ok(legalMoves(state).some(m => m.r === r && m.c === c), `example ${i} to row ${r}, column ${c}`));
});
