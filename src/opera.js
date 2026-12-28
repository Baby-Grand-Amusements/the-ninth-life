// Heist IV • The Royal Opera
const operaGuide = {
  wings:
    'Steer Catherine’s cart with ← and → or drag it. Catch eight props marked with gold rings. Dodge the red crosses!',
  cues: 'Read the cue cards from left to right. Tap the matching effects below or use 1, 2, 3. Finish each row before the gold bar empties.',
  rigging:
    'Shwimp swings on her own. Tap anywhere or press Space when the line turns green above a blue jewel. Steal all three!',
};
const acts = ['wings', 'cues', 'rigging'],
  actGoals = [8, 5, 3],
  mint = '#81ffd4';
let O;
function operaBrief(loft = false) {
  card(
    'program',
    'Heist 04  •  The Royal Opera',
    'The diamond ballet',
    '<p>The Society hid three stolen diamonds in tonight’s production of <em>Swan Fake</em>. Catherine got us backstage.</p><p>“I said we could help with the props. I did not say to cut the ropes.”</p><p><strong>' +
      operaGuide.wings +
      '</strong></p>',
    button('curtain', 'Places, everyone!', true) + button(loft ? 'resume' : 'title', 'Back')
  );
}
function operaCommand(a) {
  switch (a) {
    case 'opera':
      operaBrief();
      break;
    case 'curtain':
      O = { score: 0, miss: 0, retakes: 0, fish: 0, streak: 0, best: 0, chaos: 0 };
      beginAct(0);
      break;
    case 'console':
      beginAct(1);
      break;
    case 'swoop':
      beginAct(2);
      break;
    case 'encore':
      O.retakes++;
      beginAct(O.act, true);
      break;
    default:
      return false;
  }
  return true;
}
function beginAct(act, retry = false) {
  setup(acts[act], [], 0);
  Object.assign(O, {
    act,
    earned: retry ? O.earned : 0,
    help: retry ? O.help + 1 : 0,
    hits: 0,
    shake: 0,
    done: 0,
    confetti: [],
    mess: 0,
  });
  music.playbackRate = [1.06, 1.12, 1.16][act];
  chime(660, 660);
  if (act === 0)
    Object.assign(O, { x: 640, goal: 640, drops: [], next: 0.43, last: 2, cat: makeCat([0, 0], 1), dash: 0 });
  if (act === 1) {
    Object.assign(O, { effects: [], pressed: -1, wrong: -1, cool: 0 });
    showCues();
  }
  if (act === 2)
    Object.assign(O, { arm: 0, dive: 0, cargo: -1, grabbed: false, boats: boatCast(), travel: 0 });
}
function applause(n) {
  for (let i = 0; i < n; i++)
    O.confetti.push({
      x: Math.random() * 1280,
      y: -Math.random() * 165,
      spin: Math.random() * tau,
      s: 210 + Math.random() * 280,
      col: [gold, mint, '#f45579', '#fff4cc'][i % 4],
    });
  for (let i = 0; i < 10; i++) tone(140 + pickInt(220), 68, 0.08, 0.08, 'sawtooth', Math.random() * 0.6);
}
function actPoint(x, y) {
  O.earned++;
  O.best = Math.max(O.best, ++O.streak);
  O.score += 100 + 5 * Math.min(O.streak, 10);
  burst(x, y, gold, 15);
  chime(660, 830);
  if (O.earned === actGoals[O.act]) {
    O.done = 0.001;
    applause(115);
    chime(784, 988, 1175);
  }
}
function disaster(line) {
  O.streak = 0;
  O.hits++;
  O.miss++;
  O.shake = 0.42;
  oops();
  flash(line, 1.4);
  if (O.hits === 3) O.breakTime = 1.35;
}
function nextAct() {
  if (O.act === 0)
    card(
      'promptBook',
      'Act II  •  Serena',
      'Absolutely no fireworks',
      '<p>“The director wants a light drizzle.”<br>“Good news. I found the weather machine.”</p><p><strong>' +
        operaGuide.cues +
        '</strong></p>',
      button('console', 'Take the controls', true)
    );
  else if (O.act === 1)
    card(
      'highWire',
      'Act III  •  Shwimp',
      'The great swan dive',
      '<p>The diamonds are coming out on the swan boats. Shwimp is on a rope. Nobody has told the orchestra.</p><p><strong>' +
        operaGuide.rigging +
        '</strong></p>',
      button('swoop', 'Send in the swans', true)
    );
  else {
    music.playbackRate = 1;
    win();
    const points = O.score + 100 * O.fish + Math.max(0, 500 - O.miss * 60 - O.retakes * 50);
    const high = Math.max(points, read('operaBest') || 0);
    write('operaBest', high);
    card(
      'result',
      'The Port Marzipan Gazette',
      O.miss === 0
        ? 'Flawless debut for three uninvited cats'
        : O.chaos
        ? 'Critics praise “bold weather choices”'
        : 'Swan ballet survives unscheduled cat',
      '<p>The diamonds are back with their owners. The crew took six bows. Catherine has received a bill for the ceiling.</p><p><strong>Diamonds 3 / 3</strong> &nbsp; • &nbsp; Golden fish ' +
        O.fish +
        '/3 &nbsp; • &nbsp; Best streak ' +
        O.best +
        '</p><p>Mishaps ' +
        O.miss +
        ' &nbsp; / &nbsp; Retakes ' +
        O.retakes +
        '</p><p><strong>' +
        points +
        ' points &nbsp; ✦ &nbsp; Best ' +
        high +
        '</strong></p>',
      button('curtain', 'Play again', true) + button('new', 'Hideout') + button('title', 'Title screen')
    );
    post('opera', points);
  }
}
function operaStep(dt) {
  O.shake = Math.max(0, O.shake - dt);
  O.mess = Math.max(0, O.mess - dt);
  for (const p of O.confetti) {
    p.y += p.s * dt;
    p.spin += dt * 6;
    p.x += dt * 83 * Math.sin(p.spin);
  }
  O.confetti = O.confetti.filter((p) => p.y < 730);
  if (O.act === 1) {
    O.cool -= dt;
    animateEffects(dt);
  }
  if (O.done) {
    O.done += dt;
    if (O.done > 1.85) nextAct();
    return;
  }
  if (O.breakTime > 0) {
    O.breakTime -= dt;
    if (O.breakTime <= 0)
      card(
        'interlude',
        'Royal Opera  •  Checkpoint',
        'A short intermission',
        '<p>“The audience thinks we rehearsed that.”</p><p>' +
          operaGuide[room] +
          '</p><p>Your progress is safe. We’ll slow things down.</p>',
        button('encore', 'Try again', true) + button('title', 'Title screen')
      );
    return;
  }
  if (O.act === 0) catchStep(dt);
  else if (O.act === 1) cueStep(dt);
  else swingStep(dt);
}
function operaClick(x, y) {
  if (O.done || O.breakTime > 0) return;
  if (O.act === 0) O.goal = clamp(x, 220, 1170);
  else if (O.act === 1) {
    if (y > 534) playCue(clamp(Math.floor(x / (W / 3)), 0, 2));
  } else dive();
}
function operaKey(k) {
  if (O.done || O.breakTime > 0) return;
  if (O.act === 1 && ['1', '2', '3'].includes(k)) playCue(+k - 1);
  if (O.act === 2 && [' ', 'arrowdown', 's'].includes(k)) dive();
}
function drawOpera() {
  c.save();
  if (O.shake) c.translate(15 * O.shake * Math.sin(66 * t), 12 * O.shake * Math.cos(59 * t));
  c.drawImage(bg[['wings', 'theatre', 'audience'][O.act]], 0, 0);
  if (!O.act) drawWings();
  else if (O.act === 1) drawCues();
  else drawRigging();
  c.restore();
  for (const p of O.confetti) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.spin);
    rect(-4, -7, 8, 14, p.col);
    c.restore();
  }
  const id = [1, 2, 0][O.act];
  rect(15, 14, 250, 70, ink, 16, gold);
  oval(52, 49, 31, 31, '#174150', gold);
  sprite(bg.cats, faces[id], 52, 81, 62);
  label(names[id], 101, 37, 23, cream, 'left');
  for (let i = 0; i < 3; i++) oval(111 + 32 * i, 65, 8, 8, i < O.hits ? red : mint, cream, 1.4);
  label('♥', 207, 65, 19, '#fb8b78');
  rect(955, 16, 243, 63, ink, 14, gold);
  prop([0, 1, 5][O.act], 994, 69, 43);
  label(['Props', 'Scenes', 'Gems'][O.act] + '   ' + O.earned + ' / ' + actGoals[O.act], 1102, 49, 24);
  oval(1240, 49, 27, 27, ink, gold);
  for (let x of [1232, 1244]) rect(x, 39, 5, 20, cream, 1);
  if (O.done) pill(['Props saved!', 'Standing ovation!', 'Take a bow!'][O.act], 640, 320, 36, mint);
  else if (msg && msg.until > t) pill(msg.text, 640, O.act === 1 ? 207 : 117, 22);
}

const operaArt = [
  [158, 0, 280, 335],
  [564, 20, 400, 305],
  [1086, 0, 328, 334],
  [87, 387, 379, 251],
  [543, 391, 449, 244],
  [1079, 340, 338, 314],
  [70, 654, 420, 364],
  [563, 652, 412, 362],
  [1080, 678, 339, 336],
];
function prop(i, x, y, h, dir = 1) {
  sprite(bg.props, operaArt[i], x, y, h, dir);
}
function itemHalo(i, x, y, h, good) {
  const col = good ? gold : '#ff6556';
  oval(x, y, h * 0.7, h * 0.7, good ? '#342340d9' : '#561529ee', col, 3);
  prop(i, x, y + h / 2, h);
  if (good) star(x + h * 0.48, y - h * 0.5, 11, cream);
  else {
    oval(x + h * 0.47, y - h * 0.45, 17, 17, '#a62421', cream);
    label('×', x + h * 0.47, y - h * 0.45, 31);
  }
}
// A bad prop falls alongside a safe one. Both cross the basket rim together.
function catchStep(dt) {
  const dir = Number(!!(keys.arrowright || keys.d)) - Number(!!(keys.arrowleft || keys.a));
  if (dir) O.goal = clamp(O.x + dir * 840 * dt, 220, 1170);
  const prev = O.x;
  O.x = approach(O.x, O.goal, 840 * dt);
  O.dash = approach(O.dash, Math.abs(O.x - prev) > 0.01 ? 1 : 0, 8 * dt);
  if (prev !== O.x) O.cat.face = Math.sign(O.x - prev);
  O.cat.phase = (O.cat.phase + Math.abs(O.x - prev) / 171) % 1;
  if (local >= O.next) {
    const spaces = [225, 445, 665, 885, 1105],
      n = (O.last + 1 + pickInt(4)) % 5;
    const duration = 2.19 - O.earned * 0.084 + Math.min(0.6, O.help * 0.24);
    const drop = (index, kind) => O.drops.push({ x: spaces[index], u: 0, duration, kind, safe: kind < 3 });
    drop(n, O.earned < 3 ? O.earned : pickInt(3));
    if (O.earned > 0) {
      drop((n + 1 + pickInt(4)) % 5, pickInt(2) ? 3 : 8);
      if (O.earned >= 5) {
        const open = spaces.filter((x) => !O.drops.some((d) => d.x === x && d.u === 0));
        drop(spaces.indexOf(open[pickInt(open.length)]), 8);
      }
    }
    O.next = local + duration - 0.32;
    O.last = n;
    tone(500, 270, 0.19);
  }
  for (const d of O.drops) {
    d.u += dt / d.duration;
    if (d.u < 1 || d.resolved) continue;
    d.resolved = true;
    if (!d.safe) continue;
    const snag = O.drops.find((p) => !p.safe && Math.abs(p.u - d.u) < 0.001 && Math.abs(O.x - p.x) <= 103);
    if (Math.abs(O.x - d.x) <= 109) {
      d.caught = true;
      O.lastItem = d.kind;
      O.pop = 0.4;
      actPoint(d.x, 543);
      if (O.done) return;
    } else {
      if (snag) {
        snag.caught = true;
        O.mess = 1;
        O.oops = snag.kind;
        burst(O.x, 534, snag.kind === 8 ? red : cream, 25);
      }
      disaster(
        !snag
          ? 'Missed! Follow the gold ring.'
          : snag.kind === 3
          ? 'Catherine  •  That was my good cart.'
          : 'Catherine  •  I specifically ordered roses.'
      );
    }
  }
  O.drops = O.drops.filter((d) => d.u < 1.2);
  O.pop = Math.max(0, (O.pop || 0) - dt);
}
function drawWings() {
  pill('Catch gold rings   •   Dodge red crosses', 640, 47, 22);
  // A stagehand from the train has found the dressing room.
  if (O.earned >= 2 || O.mess) {
    const peek = O.mess ? 1 : Math.max(0, Math.sin(local * 1.75));
    c.save();
    c.translate(0, 480);
    c.rotate(0.24);
    railItem(O.mess ? 1 : 0, -80 + 114 * peek, 42, 171);
    c.restore();
  }
  if (O.earned >= 5) otto(3, 1260 + 60 * Math.cos(3 * local), 520, 155);
  const x = O.x,
    bob = O.mess ? 6 * Math.sin(43 * t) : O.dash * 2 * Math.sin(27 * t);
  for (const d of O.drops) {
    if (d.caught) continue;
    const y = 87 + 452 * (0.48 * d.u + 0.52 * d.u * d.u);
    if (d.u < 1) {
      rect(d.x - 2, y, 4, 584 - y, d.safe ? '#ffdf9260' : '#ff5a483d');
      if (d.safe) ring(d.x, 590, 56);
      else oval(d.x, 590, 46, 8, '#ff503a72');
    }
    c.save();
    c.globalAlpha = unit((1.2 - d.u) * 5) * unit(d.u * 9);
    itemHalo(d.kind, d.x, y, 75, d.safe);
    c.restore();
  }
  oval(x, 629, 132, 14, '#190d2477');
  const a = O.cat;
  oval(x - 144, 621, 66, 10, '#190d2466');

  if (O.pop) prop(O.lastItem, x, 564 - O.pop * 87, 69);
  if (O.mess) prop(O.oops, x, 564, 81);
  prop(4, x, 635 + bob, 107);
  gait(a, x - 151, 623 + bob, 0.91, O.dash);
  if (O.mess && O.oops === 8) prop(8, x - 151 + a.face * 42, 534 + bob, 48);
  pill('←   Move the cart   →     •     Tap or drag', 640, 680, 22);
}

// Serena runs the practical effects live. The highlighted card stays
// playable until matched. An incorrect pull fires the wrong effect.
const cueNames = ['Moon', 'Rain', 'Fire'];
function showCues() {
  const count = [2, 3, 3, 4, 5][O.earned];
  O.cards = [];
  for (let j = 0; j < count; j++) {
    const last = O.cards.at(-1);
    O.cards.push(O.earned === 0 ? j : last == null ? pickInt(3) : (last + 1 + pickInt(2)) % 3);
  }
  O.index = 0;
  O.window = 2 + count * (1.32 - O.earned * 0.135) + Math.min(2, O.help * 0.7);
  O.left = O.window;
  O.next = 0;
  O.clean = true;
}
function playCue(i) {
  if (O.next || (O.cool > 0 && O.pressed === i)) return;
  const bad = i !== O.cards[O.index];
  O.cool = 0.14;
  O.pressed = i;
  O.effects.push({ i, bad, age: 0, x: [342, 636, 918][i] + (pickInt(3) - 1) * 38 });
  if (bad) {
    O.chaos++;
    O.wrong = i;
    O.mess = 1.33;
    O.clean = false;
    O.left = Math.min(O.window, O.left + 0.5);
    disaster(
      ['That moon is coming in for a landing.', 'Indoor rain. Excellent.', 'Who ordered the volcano?!'][i]
    );
    return;
  }
  O.wrong = -1;
  tone([550, 400, 175][i], [930, 190, 620][i], 0.29, 0.28, 'triangle');
  O.index++;
  if (O.index === O.cards.length) {
    actPoint(640, 260);
    O.next = local + 1.1;
    if (O.earned >= 3 && O.clean) {
      O.fish++;
      flash('Perfect scene!   + 1 golden fish', 0.9);
    }
  }
}
function cueStep(dt) {
  if (O.next) {
    if (local >= O.next) showCues();
    return;
  }
  O.left -= dt;
  if (O.left <= 0) {
    O.clean = false;
    O.left = O.window;
    O.mess = 1.4;
    O.wrong = -1;
    O.chaos++;
    disaster('The understudy is an octopus. Keep going!');
  }
}
function animateEffects(dt) {
  for (const e of O.effects) e.age += dt;
  O.effects = O.effects.filter((e) => e.age < 2.55);
}
function spotlight(x, y, r, s) {
  c.save();
  c.globalAlpha = s;
  polygon('#fff0a8', [
    [x - 110, 0],
    [x - 89, 0],
    [x + r, y],
    [x - r, y],
  ]);
  oval(x, y, r, 21, '#fff3ab');
  c.restore();
}
function drawCues() {
  spotlight(594, 550, 140, 0.22);
  spotlight(847, 554, 121, 0.17);
  for (const e of O.effects) {
    const u = e.age,
      enter = ease(u / 0.36) * ease((2.55 - u) / 0.47);
    const x = e.x + Math.sin(4 * u) * 16;
    c.save();
    c.globalAlpha = enter;
    if (e.i === 0) {
      const y = -20 + enter * (e.bad ? 488 : 369);
      rect(x - 32, 0, 5, y - 159, '#bb7737');
      rect(x + 38, 0, 5, y - 159, '#bb7737');
      prop(0, x, y, e.bad ? 302 : 192);
    } else if (e.i === 1) {
      prop(1, x, 327, e.bad ? 224 : 128);
      for (let j = 0; j < (e.bad ? 87 : 31); j++) {
        const v = (u * 1.69 + j * 0.31) % 1;
        rect(x + (((j * 79) % 235) - 118) * (e.bad ? 3 : 1), 300 + 243 * v, 4, 18, '#93e1ff', 2);
      }
    } else {
      for (let j of e.bad ? [-2, -1, 0, 1, 2] : [-0.9, 0.9]) {
        const xx = e.bad ? 640 + j * 146 : x + j * 97;
        prop(2, xx, 562, (e.bad ? 215 : 125) + 17 * Math.sin(u * 17 + j));
        for (let h = 0; h < 12; h++)
          star(xx + 50 * Math.sin(h * 26 + u), 500 - 216 * ((h * 0.31 + u) % 1), 4, gold);
      }
    }
    c.restore();
  }
  const dancer = 513 + 84 * Math.sin(t * 1.6);
  const yy = 557 - 25 * Math.abs(Math.sin(t * 4));
  oval(dancer, 555, 92, 13, '#15102688');
  sprite(bg.cats, catFrames[3], dancer, yy, 151);
  prop(7, dancer + 2, yy - 128, 55);
  const boat = 793 + 65 * Math.sin(2 * t);
  if (O.mess) otto(2, boat, 510, 192);
  else railItem(0, boat, 501, 138, -1);
  prop(6, boat, 568 + Math.sin(6 * t) * 5, 137, -1);
  if (O.mess) {
    for (let j = 0; j < 7; j++) {
      const v = (t * 1.3 + j * 0.173) % 1;
      prop(j % 2 ? 8 : 3, 220 + j * 146, 612 - 415 * 4 * v * (1 - v), 49);
    }
  }
  rect(309, 12, 662, 153, '#091627f5', 16, gold);
  label(O.next ? 'Bravo!' : 'Play the cards from left to right', 640, 35, 22);
  const span = 107;
  for (let j = 0; j < O.cards.length; j++) {
    const x = 640 + (j - (O.cards.length - 1) / 2) * span;
    const hot = j === O.index;
    rect(
      x - 46,
      57,
      92,
      74,
      j < O.index ? '#164335' : hot ? '#795023' : '#18324a',
      10,
      hot ? cream : gold,
      hot ? 4 : 1
    );
    if (j < O.index) label('✓', x, 96, 38, mint);
    else prop(O.cards[j], x, 121, 56);
  }
  progress(365, 140, 550, O.next ? 1 : O.left / O.window, O.next ? mint : O.left < 1.3 ? red : gold);
  for (let i = 0; i < 3; i++) {
    const x = ((i + 0.5) * W) / 3,
      down = O.cool > 0 && O.pressed === i;
    const y = 646 + (down ? 6 : 0);
    rect(
      x - 187,
      y - 50,
      374,
      104,
      down ? (i === O.wrong ? '#982638' : '#19624e') : ink,
      17,
      down ? cream : gold,
      3
    );
    prop(i, x - 105, y + 37, 74);
    label(i + 1 + '   ' + cueNames[i], x + 49, y, 32);
  }
}

// Each boat carries a different prize. The hoist locks on the button
// press, not when the animated dive reaches the swan.
function boatCast(last = -1) {
  const items = [3, 8];
  if (pickInt(2)) items.reverse();
  items.splice([0, 1, 2].filter((i) => i !== last)[pickInt(last === -1 ? 3 : 2)], 0, 5);
  return items;
}
function boatX(i) {
  return 257 + i * 383 + Math.sin(O.travel * 1.43 + i) * 76;
}
function cableX() {
  return 640 + 470 * Math.sin(O.arm);
}
function inReach() {
  return O.boats.findIndex((p, i) => Math.abs(boatX(i) - cableX()) <= 112 + Math.min(24, O.help * 10));
}
function dive() {
  if (O.dive) return;
  O.lane = inReach();
  O.dive = 0.001;
  O.grabbed = false;
  tone(965, 176, 0.42, 0.21, 'triangle');
}
function swingStep(dt) {
  const slow = 1 / (1 + Math.min(2, O.help) * 0.21);
  if (!O.dive) {
    O.arm += dt * (1.04 + 0.21 * O.earned) * slow;
    O.travel += dt * slow;
    const ready = O.boats[inReach()] === 5;
    if (ready && !O.ready) tone(823, 1158, 0.12, 0.15);
    O.ready = ready;
    return;
  }
  O.dive += dt;
  if (!O.grabbed && O.dive >= 0.41) {
    O.grabbed = true;
    O.cargo = O.boats[O.lane] ?? -1;
    if (O.cargo === 5) {
      chime(880, 1175);
      burst(boatX(O.lane), 412, mint, 26);
    } else {
      tone(220, 70, 0.34, 0.22);
      burst(cableX(), 405, O.cargo === 8 ? red : cream, 20);
    }
  }
  if (O.dive >= 1.18) {
    const gem = O.cargo === 5;
    if (gem) {
      actPoint(cableX(), 235);
      O.boats = boatCast(O.lane);
      if (!O.done) flash(['', 'One down. Two to go!', 'Last diamond!'][O.earned], 0.85);
    } else {
      O.mess = 1.05;
      disaster(
        O.cargo === 3
          ? 'Shwimp  •  Why is it so HEAVY?'
          : O.cargo === 8
          ? 'One tomato. Worth at least a million.'
          : 'Nothing but air. Wait for the green line.'
      );
    }
    O.grabbed = false;
    O.cargo = -1;
    O.dive = 0;
    O.ready = false;
  }
}
function drawRigging() {
  // The house starts taking photographs as the heist gets bolder.
  for (let j = 0; j < 6; j++) {
    const u = (local * (0.73 + 0.13 * O.earned) + j * 0.169) % 1;
    if (u < 0.115)
      star(118 + ((j * 391) % 1040), 175 + ((j * 37) % 152), 14 * Math.sin((u / 0.115) * Math.PI), cream);
  }
  const x = cableX(),
    lane = inReach(),
    green = O.boats[lane] === 5;
  const drop = ease(O.dive / 0.42) * ease((1.18 - O.dive) / 0.62);
  const grabX = mix(x, O.lane >= 0 ? boatX(O.lane) : x, drop);
  const y = mix(223 + 36 * Math.cos(O.arm) ** 2, 403, drop);
  const col = green ? mint : cream;
  if (!O.dive && !O.done) {
    c.save();
    c.setLineDash(green ? [] : [9, 9]);
    c.strokeStyle = col;
    c.lineWidth = green ? 7 : 3;
    c.beginPath();
    c.moveTo(x, y - 10);
    c.lineTo(x, 458);
    c.stroke();
    c.restore();
    oval(x, 458, 24, 6, col);
  }
  for (let i = 0; i < 3; i++) {
    const bx = boatX(i),
      by = 614 + Math.sin(t * 6 + i) * 4,
      id = O.boats[i];
    spotlight(bx, 598, 129, id === 5 ? 0.19 : 0.06);
    oval(bx, by, 151, 15, '#36161a72');
    prop(6, bx + 30, by, 188);
    if (O.lane === i && O.grabbed) continue;
    itemHalo(id, bx, by - 203, 85, id === 5);
    if (id === 5 && green) oval(bx, by - 203, 66, 66, '#0000', mint, 6);
  }
  // The rope bends over a travelling block in the flies.
  c.save();
  c.beginPath();
  c.moveTo(640, -15);
  c.lineTo(grabX, y - 51);
  for (const [width, color] of [
    [12, ink],
    [7, '#eea949'],
    [2, '#ffeba2'],
  ]) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  c.restore();
  c.save();
  c.translate(grabX, y - 60);
  const facing = Math.cos(O.arm) > 0 ? 1 : -1;
  c.rotate(-0.19 * Math.sin(O.arm) + drop * 0.37 * facing);
  sprite(bg.cats, catFrames[1], 0, 61, 108, facing);
  // Harness and brass attachment point.
  c.scale(facing, 1);
  c.rotate(-0.22);
  rect(-10, -31, 14, 64, '#491e17', 5, '#1a0c13', 2);
  oval(-3, -27, 8, 8, ink, gold, 3);
  rect(-11, 7, 16, 10, gold, 2, ink, 2);
  c.restore();
  if (O.cargo >= 0) itemHalo(O.cargo, grabX, y + 28, 64, O.cargo === 5);
  if (O.mess > 0 && O.lane >= 0) otto(2, boatX(O.lane), 447, 141);
  if (!O.done) {
    pill('Wait for green above the diamond', 640, 48, 23);
    railButton(
      O.dive ? 'Reeling in…' : green ? 'DIVE NOW!   •   Space or tap' : 'Dive   •   Space or tap',
      640,
      666,
      432,
      green && !O.dive
    );
  }
}
