import test from 'node:test';
import assert from 'node:assert/strict';
import { label } from './labels.mjs';

test('joins words with an underscore', () => {
  assert.equal(label('a b'), 'a_b');
});
