#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const EPS = 1e-6;
export function validateTimeline(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ['Timeline must be a JSON object.'];
  }
  const { duration, shots } = data;
  const errors = [];
  const durationOK = Number.isFinite(duration) && duration > 0;
  if (!durationOK) errors.push('duration must be a positive finite number.');
  if (!Array.isArray(shots) || shots.length === 0) {
    return [...errors, 'shots must be a nonempty array.'];
  }
  let cursor = 0;
  const ids = new Set();
  for (const [i, shot] of shots.entries()) {
    const label = 'Shot ' + (i + 1);
    if (!shot || typeof shot !== 'object' || Array.isArray(shot)) {
      errors.push(label + ': must be an object.');
      continue;
    }
    const { id, start, end } = shot;
    if (typeof id !== 'string' || !id.trim()) {
      errors.push(label + ': missing id.');
    } else if (ids.has(id.trim())) {
      errors.push(label + ': duplicate id ' + JSON.stringify(id.trim()) + '.');
    } else ids.add(id.trim());
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) {
      errors.push(label + ': expected finite times with 0 <= start < end.');
      continue;
    }
    if (start > cursor + EPS) errors.push(label + ': gap before ' + start + 's (expected ' + cursor + 's).');
    if (start < cursor - EPS) errors.push(label + ': overlaps prior coverage ending at ' + cursor + 's.');
    if (durationOK && end > duration + EPS) errors.push(label + ': ends after duration.');
    cursor = Math.max(cursor, end);
  }
  if (durationOK && cursor < duration - EPS) {
    errors.push('Timeline ends at ' + cursor + 's; expected ' + duration + 's.');
  }
  return errors;
}

function run(args) {
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    console.log('Usage: node shotcheck.mjs <shots.json>');
    return 0;
  }
  if (args.length !== 1) {
    console.error('Usage: node shotcheck.mjs <shots.json>');
    return 2;
  }
  let data;
  try {
    data = JSON.parse(readFileSync(args[0], 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    console.error('Cannot read timeline as JSON: ' + error.message);
    return 2;
  }
  const errors = validateTimeline(data);
  if (errors.length) {
    for (const error of errors) console.error('- ' + error);
    return 1;
  }
  console.log('OK: ' + data.shots.length + ' shots cover ' + data.duration + ' seconds.');
  return 0;
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  process.exitCode = run(process.argv.slice(2));
}
