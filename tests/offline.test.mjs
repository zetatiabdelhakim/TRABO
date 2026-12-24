import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const listed = [...readFileSync(new URL('sw.js', root), 'utf8').matchAll(/'([\w./-]+\.\w+)'/g)].map(match => match[1]);

test('every file saved for offline play exists', () => {
  for (const file of listed) assert.ok(existsSync(new URL(file, root)), file);
});

test('every file the game needs is saved for offline play', () => {
  const needed = [
    ...readdirSync(root).filter(name => /\.(js|css|html|svg|webp|webmanifest)$/.test(name) && !['sw.js', 'wordmark.svg'].includes(name)),
    ...readdirSync(new URL('fonts/', root)).filter(name => name.endsWith('.woff2')).map(name => `fonts/${name}`),
    ...readdirSync(new URL('icons/', root)).map(name => `icons/${name}`),
  ];
  for (const file of needed) assert.ok(listed.includes(file), `${file} is missing from sw.js`);
});
