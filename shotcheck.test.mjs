import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { validateTimeline } from './shotcheck.mjs';

const shot = (id, start, end) => ({ id, start, end });
const good = () => ({ duration: 5, shots: [shot('a', 0, 2), shot('b', 2, 5)] });
const check = (shots, message) => assert.match(validateTimeline({ duration: 5, shots }).join('\n'), message);

test('accepts contiguous coverage', () => assert.deepEqual(validateTimeline(good()), []));
test('tolerates decimal rounding', () => assert.deepEqual(validateTimeline({duration: 1, shots: [shot('a', 0, .1 + .2), shot('b', .3, 1)]}), []));
test('reports gaps', () => check([shot('a', 0, 2), shot('b', 3, 5)], /gap/));
test('reports overlap', () => check([shot('a', 0, 3), shot('b', 2, 5)], /overlaps/));
test('reports duplicated ids', () => check([shot('a', 0, 2), shot('a', 2, 5)], /duplicate/));
test('reports invalid shot ranges', () => check([shot('a', -1, 5)], /finite times/));
test('reports incomplete coverage', () => check([shot('a', 0, 4)], /expected 5s/));
test('reports shots after duration', () => check([shot('a', 0, 6)], /after duration/));
test('rejects malformed input', () => { assert.ok(validateTimeline(null).length); assert.ok(validateTimeline({duration: 0, shots: []}).length); });
test('runs the public example through the CLI', () => {
  const result = spawnSync(process.execPath, ['shotcheck.mjs', 'examples/shots.json'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /OK: 3 shots cover 8 seconds/);
});
test('CLI errors on missing file', () => {
  const result = spawnSync(process.execPath, ['shotcheck.mjs', 'missing-example.json'], { encoding: 'utf8' });
  assert.equal(result.status, 2, result.stderr);
});
