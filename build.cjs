// Build the same offline page on any platform, without network access or npm.
const fs = require('node:fs');
const path = require('node:path');
const file = (name) => path.join(__dirname, name);
const read = (name) => fs.readFileSync(file(name), 'utf8');
const data = (name, mime) => 'data:' + mime + ';base64,' + fs.readFileSync(file(name)).toString('base64');
const media = {};
for (const name of fs.readdirSync(file('art')).sort()) {
  if (name.endsWith('.webp')) media[path.parse(name).name] = data('art/' + name, 'image/webp');
}
media.score = data('audio/score.m4a', 'audio/mp4');
let game = read('src/game.js');
for (const chapter of ['aquarium', 'express', 'opera']) {
  game = game.replace('/*' + chapter.toUpperCase() + '*/', () => read('src/' + chapter + '.js'));
}
const phaser = '/*' + read('vendor/Phaser-LICENSE.md') + '*/\n' + read('vendor/phaser.min.js');
const scorecade = '/*' + read('vendor/Scorecade-LICENSE.md') + '*/\n' + read('vendor/scorecade.js');
const html = read('src/index.html')
  .replace('<!-- NOTICES -->', () => '<!--\n' + read('NOTICE.md') + '\n' + read('LICENSE') + '-->')
  .replace('/*PHASER*/', () => phaser.replace(/<\/script/gi, '<\\/script'))
  .replace('/*SCORECADE*/', () => scorecade.replace(/<\/script/gi, '<\\/script'))
  .replace('/*ART*/', () => JSON.stringify(media))
  .replace('/*GAME*/', () => game);
fs.mkdirSync(file('dist'), { recursive: true });
fs.writeFileSync(file('dist/index.html'), html);
