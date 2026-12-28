'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

assert.deepEqual(fs.readdirSync('dist'), ['index.html'], 'Only the standalone game belongs on Pages');
const html = fs.readFileSync('dist/index.html', 'utf8');
for (const notice of ['NOTICE.md', 'LICENSE', 'vendor/Phaser-LICENSE.md', 'vendor/Scorecade-LICENSE.md']) {
  assert.ok(html.includes(fs.readFileSync(notice, 'utf8')), 'Missing notice: ' + notice);
}
assert.doesNotMatch(html, /\/\*(?:ART|GAME|PHASER|SCORECADE|AQUARIUM|EXPRESS|OPERA)\*\/|<script\s+src=|<link\s+rel="stylesheet"/i);
const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/gi), m => m[1].trim());
assert.equal(scripts.length, 4);
for (const source of scripts) new vm.Script(source);
for (const chapter of ['aquarium', 'express', 'opera']) {
  assert.ok(scripts[3].includes(fs.readFileSync('src/' + chapter + '.js', 'utf8')), 'Missing ' + chapter);
}
const assets = JSON.parse(scripts[2].slice('const art='.length, -1));
const names = ['alpine', 'audience', 'ball', 'cats', 'coach', 'cover', 'dining', 'flood',
  'home', 'kitchen', 'lobby', 'otto', 'parlor', 'props', 'reef', 'rolling', 'score',
  'sea', 'summit', 'theatre', 'things', 'wings'];
assert.deepEqual(Object.keys(assets).sort(), names);
for (const name of names) {
  const audio = name === 'score';
  const mime = audio ? 'audio/mp4' : 'image/webp';
  const data = assets[name];
  assert.ok(data.startsWith('data:' + mime + ';base64,'));
  const original = fs.readFileSync(audio ? 'audio/score.m4a' : 'art/' + name + '.webp');
  const bytes = Buffer.from(data.slice(data.indexOf(',') + 1), 'base64');
  assert.ok(original.length && bytes.equals(original), 'Bad embedded asset: ' + name);
}
console.log('Verified the four heists, license and rights notices, and all 22 embedded media files.');
