// Heist II • A Fish Called Evidence
let A;
const aquaRoom = () => ['reef', 'parlor', 'flood'].includes(room);
const seaArt = [
  [75, 15, 366, 292],
  [525, 59, 458, 214],
  [1123, 14, 329, 299],
  [92, 333, 338, 332],
  [558, 314, 412, 331],
  [1102, 316, 357, 338],
  [47, 696, 417, 296],
  [510, 650, 507, 354],
  [1099, 667, 364, 339],
];
const ottoArt = [
  [18, 50, 592, 558],
  [644, 54, 601, 554],
  [18, 663, 592, 580],
  [644, 652, 601, 587],
];
const sea = (i, x, y, h, face = 1) => sprite(bg.sea, seaArt[i], x, y, h, face);
const otto = (i, x, y, h) => sprite(bg.otto, ottoArt[i], x, y + Math.sin(3 * t) * 4, h);
const aquaTips = {
  reef: 'Match each cat to the wheel with their portrait. Tap a wheel to walk there. Dodge red ripples or press Space as the tentacle strikes. Then open the brass hatch.',
  parlor:
    'Follow the shell hiding the blue capsule. Wait until the shells stop, then tap one or press 1, 2 or 3. Two correct guesses win. A miss slows the next shuffle.',
  flood:
    'Tap or drag to steer, or hold ← and →. Catch eight yellow ducks. Avoid boots and pufferfish. Honk to clear falling junk with Space or the horn button.',
};
function aquaGuide() {
  return aquaTips[room];
}
function aquaGoal() {
  if (room === 'parlor') return 'Find the capsule';
  if (room === 'flood') return 'Ducks   ' + A.ducks + ' / 8';
  return A.count === 3 ? 'Open the hatch' : 'Valves   ' + A.count + ' / 3';
}
function quack() {
  tone(405, 285, 0.15, 0.25, 'sawtooth');
  tone(612, 435, 0.16, 0.21, 'triangle');
  tone(347, 226, 0.13, 0.17, 'square', 0.15);
}
function bubbles(x, y) {
  burst(x, y, '#81f5ff', 21);
  for (let i = 0; i < 5; i++) tone(230 + i * 60, 504 + i * 92, 0.12, 0.21, 'sine', i * 0.044);
}
function laugh() {
  for (let i = 0; i < 4; i++) tone(380 + i * 62, 228 + i * 44, 0.14, 0.24, 'triangle', i * 0.123);
}
function aquarium(fromLoft = false) {
  card(
    'ticket',
    'Heist 02  •  Municipal aquarium',
    'A Fish Called Evidence',
    '<p>The hotel ticket leads to a waterproof capsule. Unfortunately, <strong>Otto the octopus</strong> got there first.</p><p>Match each cat to the portrait above a red wheel. Tap the wheel to turn it. Watch for red ripples!</p><p>“He has eight arms. We have twelve legs.”<br><em>— Shwimp, confidently counting limbs</em></p>',
    button('dive', 'Enter the gallery', true) + button(fromLoft ? 'resume' : 'title', 'Back')
  );
}
function aquaCommand(a) {
  switch (a) {
    case 'aquarium':
      aquarium();
      break;
    case 'dive':
      S = { loot: [] };
      A = {
        valves: [0, 0, 0],
        count: 0,
        slaps: 0,
        alarm: 2.15,
        foam: 0,
        wins: 0,
        misses: 0,
        bumps: 0,
        overboard: 0,
        honks: 0,
      };
      setup(
        'reef',
        [
          [645, 601],
          [882, 559, -1],
          [357, 544],
        ],
        0
      );
      music.playbackRate = 1;
      chime(392, 587, 784);
      break;
    case 'deal':
      quiet();
      deal();
      break;
    case 'boat':
      boat();
      break;
    case 'sail':
      quiet();
      music.playbackRate = 1.12;
      quack();
      break;
    case 'dry':
      quiet();
      A.damage = 0;
      A.drops = [];
      A.next = local + 0.8;
      A.v = 0;
      A.goal = A.ship;
      A.stun = 0;
      A.horn = 0;
      break;
    default:
      return false;
  }
  return true;
}
const wheels = [271, 970, 630];
function galleryHint() {
  if (A.count === 3) return 'The hatch is unlocked! Tap the brass door on the right.';
  if (A.valves[who])
    return 'Switch to ' + names[A.valves.findIndex((v) => !v)] + ' with the portraits or number keys.';
  return names[who] + '  •  Tap the ' + ['left', 'right', 'middle'][who] + ' wheel. Jump over red ripples!';
}
function gallerySpots(add) {
  wheels.forEach((x, i) => {
    if (!A.valves[i])
      add(
        'valve',
        x,
        303,
        x - 55,
        419,
        names[i] + '’s wheel',
        () => {
          if (i !== who) return need(i);
          if (A.valves[i]) return;
          A.valves[i] = t || 0.001;
          A.count++;
          active().face = 1;
          A.foam = 1;
          burst(x, 283);
          tone(155, 480, 0.46, 0.34, 'triangle');
          chime(523, 659, 784);
          if (A.count === 3) {
            A.strike = null;
            win();
            flash('Hatch unlocked! Otto  •  It was open the whole time.');
          } else
            flash(
              [
                'Shwimp  •  Great news. I’ve invented indoor rain.',
                'Catherine  •  I shall be writing a letter.',
                'Serena  •  That pipe goes to the gift shop. Oh.',
              ][i]
            );
        },
        who === i,
        68
      );
  });
  add(
    'hatch',
    1202,
    300,
    1135,
    427,
    'Open hatch',
    () => {
      if (A.count < 3) return flash('Turn all three wheels to unlock this hatch.');
      setup('parlor', [], 0);
      A.mode = 'ready';
      chime(330, 494, 659);
      card(
        'rules',
        'Otto’s private lounge',
        'Three shells. Eight arms.',
        '<p>“Find the capsule <strong>twice</strong> and I’ll hand it over. On my honor as a licensed magician.”</p><p>Watch the blue capsule disappear under a shell. Follow that shell as Otto shuffles. When he stops, tap it or press <strong>1, 2 or 3</strong>.</p>',
        button('deal', 'Deal me in', true)
      );
    },
    A.count === 3,
    75
  );
  add(
    'vest',
    68,
    310,
    140,
    466,
    'Life jackets',
    () => {
      quack();
      A.vest = true;
      flash('One waterproof jacket. It will block the next slap.');
    },
    false,
    57
  );
  [
    [140, 173, 170, 437],
    [822, 371, 813, 467],
    [970, 610, 979, 604],
  ].forEach(([x, y, tx, ty], i) => {
    if (!S.loot.includes(i))
      add(
        'fish',
        x,
        y,
        tx,
        ty,
        'Golden fish',
        () => {
          S.loot.push(i);
          chime(880, 1108, 1320);
          burst(x, y);
          flash(
            'Golden fish  ' +
              S.loot.length +
              ' / 3  •  ' +
              ['Smells expensive.', 'Still warm.', 'A genuine imitation!'][i]
          );
        },
        false,
        31
      );
  });
}
function jumpWave() {
  const a = active();
  const s = A.strike;
  // A press anywhere during the warning counts. Time the jump so it spans
  // impact instead of landing while the red ring is still shrinking.
  if (s && !s.hit && s.age < 0.77) {
    if (s.queued !== who) tone(410, 620, 0.12);
    s.queued = who;
    return;
  }
  if (a.hops?.length || ((!s || s.hit) && A.leap > t)) return;
  A.leap = t + 0.85;
  a.hops = [{ x: a.x, y: a.y, duration: 0.51, height: 91 }];
  a.air = 0;
  tone(340, 790, 0.19, 0.22, 'triangle');
}
function galleryStep(dt) {
  advance(dt);
  if (room !== 'reef' || modal) return;
  A.foam -= dt;
  if (A.count === 3) return;
  A.alarm -= dt * (opt.relax ? 0.78 : 1);
  const a = active();
  if (!A.strike && A.alarm < 0) {
    const dest = a.route.at(-1) || a,
      d = dist(a, dest);
    const z = between(a, dest, Math.min(1, 155 / (d || 1)));
    A.strike = { ...z, age: 0 };
    tone(330, 560, 0.25, 0.24);
    tone(330, 560, 0.25, 0.24, 'sine', 0.34);
  }
  const s = A.strike;
  if (!s) return;
  s.age += dt * (opt.relax && s.age < 0.77 ? 0.68 : 1);
  if (s.queued === who && s.age >= 0.77 && !s.hit) {
    s.queued = -1;
    jumpWave();
  }
  if (!s.hit && s.age >= 1.08) {
    s.hit = true;
    A.foam = 1;
    bubbles(s.x, s.y);
    if (Math.hypot(a.x - s.x, (a.y - s.y) * 1.4) < 105 && !a.hops?.length) {
      if (A.vest) {
        A.vest = false;
        flash('The jacket squeaked heroically. You’re dry!');
        quack();
      } else {
        const q = floor(a.x + (a.x > 635 ? -138 : 138), a.y + 86);
        startHop(a, [[q.x, q.y, 0.42, 93]]);
        action = null;
        A.slaps++;
        laugh();
        flash('Otto  •  High five! Seven more to go.', 1.65);
      }
    } else if (a.hops?.length) flash('Clean jump!', 1);
  }
  if (s.age > 1.76) {
    A.strike = null;
    A.alarm = 1.6 - 0.21 * A.count;
  }
}
function tentacle(x0, y0, x1, y1, bend) {
  const p = new Path2D(),
    ax = x0 + bend,
    ay = y0 - 48,
    bx = x1 - bend,
    by = y1 - 96;
  p.moveTo(x0, y0);
  p.bezierCurveTo(ax, ay, bx, by, x1, y1);
  inkLine(p, 36, '#2f1019');
  inkLine(p, 30, '#cd3816');
  inkLine(p, 21, '#fe6324');
  for (let k = 1; k < 10; k++) {
    const u = k / 10,
      v = 1 - u,
      at = (a, b, d, e) => a * v * v * v + 3 * v * v * u * b + 3 * u * u * v * d + e * u * u * u;
    oval(at(x0, ax, bx, x1), at(y0, ay, by, y1) + 7, 6, 4, '#ffc6a2', '#9f321d', 1.3);
  }
}
// A hat ridiculous enough to deserve its own sound.
function botherOtto() {
  A.pokes = (A.pokes || 0) + 1;
  A.hat = t + 2.3;
  burst(632, 109, '#ffdb57');
  quack();
  flash(
    [
      'Otto  •  Please do not tap the glass.',
      'Otto  •  I am a respectable businessman.',
      'Catherine  •  So is the duck.',
    ][(A.pokes - 1) % 3],
    2.2
  );
}
function drawGallery() {
  c.drawImage(bg.reef, 0, 0);
  for (let j = 0; j < 26; j++) {
    let x = 220 + ((j * 181) % 810),
      y = 255 - ((t * 24 + j * 45) % 155);
    if (Math.abs(x - 450) > 27 && Math.abs(x - 820) > 27)
      oval(x + Math.sin(t + j) * 8, y, 3 + (j % 4), 3 + (j % 4), '#dcffff18', '#c5faff99', 1);
  }
  for (let i = 0; i < 2; i++) {
    const v = t * 0.66 + i * 3.4;
    sea(6, (i ? 969 : 293) + 74 * Math.sin(v), 174 + 26 * Math.sin(v * 1.9), 39, Math.cos(v) > 0 ? -1 : 1);
  }
  otto(A.hat > t ? 3 : A.foam > 0 ? 1 : A.count === 3 ? 2 : 0, 636, 251, 163);
  wheels.forEach((x, i) => {
    const on = A.valves[i];
    oval(x, 305, 49, 48, ink, on ? '#63fcc4' : gold, 4);
    c.save();
    c.translate(x, 304);
    c.rotate(on ? ease((t - on) / 0.84) * tau : 0);
    sea(5, 0, 44, 89);
    c.restore();
    if (on) {
      oval(x, 304, 20, 20, '#155545', '#9afcd8');
      label('✓', x, 304, 25, cream, 'center', 'Arial');
    } else {
      oval(x - 70, 272, 29, 29, ink, who === i ? gold : cream, 3);
      sprite(bg.cats, faces[i], x - 70, 298, 52);
    }
  });
  let z = A.strike;
  if (z) {
    const u = unit(z.age / 1.08);
    oval(z.x, z.y, 105, 75, '#ff352349', '#ff4936', 5);
    oval(z.x, z.y, 104 * (1 - u), 74 * (1 - u), '#fff0c834', cream, 3);
    label('!', z.x, z.y, 39, cream);
  }
  if (A.vest) pill('Jacket ready', 490, 51, 17);
  if (A.count < 3) {
    const danger = z && !z.hit;
    const ready = danger && (z.queued === who || active().hops?.length);
    pill(
      ready ? 'Jump ready!' : danger ? 'Jump!   [Space]' : 'Space  ·  Jump',
      1124,
      597,
      21,
      ready ? '#88ffd6' : danger ? red : gold,
      ready ? '#145342' : danger ? '#912924' : ink
    );
  }
}
function strikeArt() {
  const s = A.strike;
  if (!s || s.age < 0.76) return;
  const f = ease((s.age - 0.76) / 0.32) * (1 - ease((s.age - 1.16) / 0.59));
  const x = mix(639, s.x, f),
    y = mix(237, s.y, f);
  tentacle(639, 234, x, y, 104 * f);
}

// Shuffle two shells along separate arcs. Keep the contents attached to
// their shells throughout each exchange, including the decoys.
const slots = [288, 640, 992];
const pickInt = (n) => Math.floor(Math.random() * n);
function deal() {
  A.mode = 'show';
  A.timer = 0;
  A.answer = -1;
  A.contents = [1, A.wins ? 4 : 3, 2];
  for (let i = 2; i > 0; i--) {
    const j = pickInt(i + 1);
    [A.contents[i], A.contents[j]] = [A.contents[j], A.contents[i]];
  }
  A.remaining = 3 + A.wins * 2;
  A.lastPair = -1;
  chime(392, 523, 784);
}
function swapStart() {
  const goal = A.contents.indexOf(1),
    pairs = [
      [0, 1],
      [1, 2],
      [0, 2],
    ];
  const options = [0, 1, 2].filter(
    (i) => i !== A.lastPair && (A.remaining % 2 === 0 || pairs[i].includes(goal))
  );
  A.lastPair = options[pickInt(options.length)];
  A.swap = pairs[A.lastPair];
  A.speed = (A.wins ? 0.65 : 0.88) + Math.min(0.35, (A.assist || 0) * 0.16);
  A.timer = 0;
  A.mode = 'swap';
  tone(155, 344, 0.3, 0.22, 'triangle');
}
function guess(i) {
  if (A.mode !== 'choose') return;
  A.answer = i;
  A.correct = A.contents[i] === 1;
  A.timer = 0;
  A.mode = 'reveal';
  if (A.correct) {
    A.wins++;
    A.assist = 0;
    burst(slots[i], 490, gold, 26);
    win();
  } else {
    A.misses++;
    A.assist = (A.assist || 0) + 1;
    laugh();
    if (A.contents[i] === 2) quack();
    else oops();
  }
}
function shellStep(dt) {
  A.timer += dt;
  switch (A.mode) {
    case 'show':
      if (A.timer > 2.25) swapStart();
      break;
    case 'swap':
      if (A.timer > A.speed) {
        const [a, b] = A.swap;
        [A.contents[a], A.contents[b]] = [A.contents[b], A.contents[a]];
        A.remaining--;
        A.mode = 'wait';
        A.timer = 0;
        tone(188, 90, 0.16, 0.25);
      }
      break;
    case 'wait':
      if (A.timer > 0.2) {
        if (A.remaining) swapStart();
        else {
          A.mode = 'choose';
          A.timer = 0;
          chime(659, 880);
        }
      }
      break;
    case 'reveal':
      if (A.timer > 2.25) {
        if (A.wins === 2) {
          quack();
          card(
            'fineprint',
            'A perfectly legal loophole',
            'One tiny condition',
            '<p>“My ducks. Eight of them. They’ve escaped into the gift shop.”</p><p><strong>Catherine</strong> &nbsp; “Then we get the capsule?”<br><strong>Otto</strong> &nbsp; “On all eight hearts.”<br><strong>Serena</strong> &nbsp; “You have three.”</p>',
            button('boat', 'Find the ducks', true)
          );
        } else deal();
      }
      break;
  }
}
function drawTable() {
  c.drawImage(bg.parlor, 0, 0);
  const { mode, timer } = A;
  const reveal = mode === 'reveal',
    shuffle = mode === 'swap',
    open = reveal || mode === 'show',
    select = mode === 'choose';
  let text =
    mode === 'show'
      ? 'Watch the blue capsule. Follow its shell!'
      : select
      ? 'Which shell?   Tap one or press 1, 2 or 3.'
      : 'Eyes on the shell…';
  if (reveal)
    text = A.correct
      ? A.wins === 2
        ? 'Otto  •  Fine. You win. There is one tiny condition.'
        : 'Catherine  •  One down. Do try to keep up.'
      : [
          '',
          '',
          'Otto  •  Congratulations! A very small duck.',
          'Shwimp  •  A boot. I can sell that.',
          'Serena  •  That one has teeth.',
        ][A.contents[A.answer]] + '  Try again!';
  const lift = mode === 'show' ? 1 - ease((timer - 1.57) / 0.6) : reveal ? ease(timer / 0.46) : 0;
  const poses = slots.map((x, i) => {
    let y = 558;
    if (shuffle && A.swap.includes(i)) {
      const u = ease(timer / A.speed),
        j = A.swap[0] === i ? A.swap[1] : A.swap[0];
      x = mix(x, slots[j], u);
      y += (i < j ? -85 : 84) * Math.sin(u * Math.PI);
    }
    return { i, x, y };
  });
  if (shuffle) {
    const [a, b] = A.swap;
    for (const i of [a, b]) {
      const p = poses[i];
      tentacle(640 + (i === a ? -87 : 87), 336, p.x, p.y - 98, i === a ? -110 : 110);
    }
  }
  otto(reveal ? (A.correct ? 2 : 1) : A.mode === 'ready' ? 0 : shuffle && A.wins ? 1 : 0, 640, 405, 290);
  for (const { x, y, i } of poses.sort((a, b) => a.y - b.y)) {
    const focus = select && Math.abs(pointer.x - x) < 125 && pointer.y > 352 && pointer.y < 630;
    oval(x, y - 3, 104, 20, '#03152288', focus || (reveal && A.answer === i) ? gold : null, 4);
    if (open) {
      const item = A.contents[i];
      sea(item, x, y - 9, item === 1 ? 61 : 81);
      if (item === 1 && lift > 0.7) star(x + 64, y - 71, 14 + 5 * Math.sin(t * 6), cream);
    }
    sea(0, x, y - lift * 108 - (focus ? 6 : 0), 133);
    if (select || reveal) {
      const ok = reveal && A.contents[i] === 1;
      oval(x, 588, 22, 22, ok ? '#146044' : reveal && A.answer === i ? '#913418' : ink, gold, 2);
      label(ok ? '✓' : String(i + 1), x, 589, 22);
    }
  }
  if (reveal && !A.correct) {
    // The wrong prize bounces off the glass before the next deal.
    const u = unit((timer - 0.52) / 1.42);
    if (u > 0 && u < 1) {
      const side = A.answer === 0 ? -1 : 1;
      const x = mix(slots[A.answer], 640 + side * 477, ease(u * 2));
      const y = 511 - 257 * Math.sin(Math.PI * u) + 155 * u * u;
      if (u > 0.38 && u < 0.86) {
        const radius = 92 * ease((u - 0.38) * 7);
        for (let i = 0; i < 9; i++)
          oval(
            x + Math.cos(i * 2.4) * radius,
            y + Math.sin(i * 2.4) * radius * 0.85,
            12 + i * 3,
            24,
            '#141133de'
          );
        oval(x, y, radius * 1.1, radius, '#141133eb');
      }
      c.save();
      c.translate(x, y);
      c.rotate(side * tau * u);
      sea(A.contents[A.answer], 0, 37, 74 + 100 * Math.sin(Math.PI * u));
      c.restore();
    }
  }
  pill('Shells won   ' + A.wins + ' / 2', 146, 49, 22);
  pill(text, 640, 679, 23);
  hud();
}

// The gift shop. Every launch has a safe landing spot, and a short
// preview on the water lets the player judge the arc before it lands.
function boat() {
  setup('flood', [], 0);
  Object.assign(A, {
    ducks: 0,
    drops: [],
    damage: 0,
    next: 0.75,
    stun: 0,
    horn: 0,
    ship: 640,
    goal: 640,
    v: 0,
    origin: 635,
    round: 0,
  });
  card(
    'swan',
    'Flooded gift shop',
    'All aboard the swan',
    '<p>' + aquaTips.flood + '</p><p>Three hits cost you a short repair break. You keep every duck.</p>',
    button('sail', 'Cast off', true)
  );
}
function honk() {
  if (A.horn > 0 || A.done) return;
  A.honks++;
  A.horn = 4.5;
  quack();
  for (const p of A.drops)
    if (p.item !== 2) {
      p.out = true;
      burst(p.x, p.y, '#86ffec', 14);
    }
  flash(['Catherine  •  Must we?', 'Shwimp  •  Yes.', 'Otto  •  Again!'][(A.honks - 1) % 3], 1.1);
}
function launch() {
  const x = 225 + pickInt(830);
  const targets = [161, 348, 540, 736, 932, 1119];
  const available = targets.filter((u) => Math.abs(u - A.ship) < 800);
  const duck = A.round === 0 ? 640 : available[pickInt(available.length)];
  function drop(item, goal, delay) {
    A.drops.push({
      item,
      goal,
      x,
      y: 184,
      origin: x,
      elapsed: -delay,
      duration: 1.85 - Math.min(0.48, A.round * 0.038),
    });
  }
  A.previous = A.origin;
  A.origin = x;
  A.toss = local;
  drop(2, duck, 0);
  let other = targets.filter((u) => Math.abs(u - duck) > 249);
  if (A.round > 0) drop(3 + (A.round % 2), other.splice(pickInt(other.length), 1)[0], 0.02);
  if (A.round >= 4) drop(3 + pickInt(2), other[pickInt(other.length)], 0.1);
  if (A.round === 4 || A.round === 7) flash('Otto  •  Have you tried catching three at a time?', 1.45);
  A.round++;
  A.next = local + 2.15 - Math.min(0.55, A.round * 0.05);
  tone(165, 680, 0.32, 0.16, 'triangle');
}
function floodStep(dt) {
  if (A.done) {
    if (local > A.done + 0.95) aquariumFinish();
    return;
  }
  A.stun -= dt;
  A.horn -= dt;
  const axis = +(!!keys.arrowright || !!keys.d) - +(!!keys.arrowleft || !!keys.a);
  if (axis) A.goal = clamp(A.ship + axis * 440, 125, 1155);
  let gap = A.goal - A.ship;
  A.v = approach(A.v, Math.sign(gap) * Math.min(805, Math.sqrt(2 * 5400 * Math.abs(gap))), 5400 * dt);
  if (A.v * gap >= 0 && Math.abs(A.v * dt) >= Math.abs(gap)) {
    A.v = 0;
    A.ship = A.goal;
  } else A.ship = clamp(A.ship + A.v * dt, 125, 1155);
  if (local >= A.next) launch();
  for (const p of A.drops) {
    if (p.out) continue;
    p.elapsed += dt;
    const u = unit(p.elapsed / p.duration);
    p.x = mix(mix(A.previous, p.origin, ease((local - A.toss) / 0.35)), p.goal, u);
    p.y = mix(179, 507, u) - 128 * 4 * u * (1 - u);
    if (u < 1) continue;
    p.out = true;
    if (Math.abs(A.ship - p.goal) < (p.item === 2 ? 133 : 99)) {
      if (p.item === 2) {
        A.ducks++;
        quack();
        burst(p.x, 480, gold, 24);
        if (A.ducks === 8) {
          A.done = local;
          win();
          break;
        }
      } else if (A.stun <= 0) {
        A.bumps++;
        A.damage++;
        A.stun = 0.83;
        oops();
        bubbles(p.x, 502);
        flash(p.item === 3 ? 'Shwimp  •  We have the matching boot!' : 'Catherine  •  Kindly deflate.', 1.46);
        if (A.damage >= 3) {
          card(
            'repairs',
            'Emergency repairs',
            'A puncture. Or three.',
            '<p>Otto has lent us some tape. Your <strong>' +
              A.ducks +
              ' ducks</strong> are safe.</p><p>Move to the yellow ring. Use the horn to scatter boots and pufferfish.</p>',
            button('dry', 'Back in the water', true)
          );
          return;
        }
      }
    } else {
      if (p.item === 2) A.overboard++;
      bubbles(p.x, 540);
    }
  }
  A.drops = A.drops.filter((p) => !p.out);
}
function drawFlood() {
  c.drawImage(bg.flood, 0, 0);
  const bob = Math.sin(t * 4) * 5,
    ship = A.ship;
  for (let i = 0; i < 14; i++) {
    const x = ((i * 293 + t * 30) % 1340) - 40,
      y = 537 + (i % 5) * 34 + Math.sin(i + t * 4) * 5;
    rect(x, y, 29 + (i % 4) * 12, 3, '#eefffc8c', 2);
  }
  const ox = A.round ? mix(A.previous, A.origin, ease((local - A.toss) / 0.35)) : A.origin;
  for (const side of [-1, 1]) {
    const x = ox + side * (112 + 18 * Math.cos(t * 4)),
      y = 150 + Math.sin(t * 5 + side) * 32;
    tentacle(ox + side * 44, 197, x, y, side * 62);
    if (A.done) sea(2, x, y - 5, 48);
    else if (A.horn > 3.6) star(x, y, 26, gold);
  }
  otto(A.done ? 3 : A.stun > 0 ? 1 : local - A.toss < 0.35 ? 2 : 0, ox, 215, 132);
  for (const p of A.drops) {
    if (p.out || p.elapsed < 0) continue;
    const good = p.item === 2;
    oval(p.goal, 557, good ? 75 : 52, 17, good ? '#ffbd396b' : '#ff49365e', good ? gold : '#ff8a73', 4);
    if (!good) label('×', p.goal, 554, 27, cream);
    if (good) star(p.goal, 555, 13, cream);
  }
  c.save();
  c.translate(ship, 614 + bob);
  c.rotate(A.v * 0.000073 + Math.sin(t * 3) * 0.036 + (A.stun > 0 ? Math.sin(t * 35) * 0.09 : 0));
  oval(0, -4, 137, 13, '#09325385');
  sea(7, 0, 0, 194);
  c.restore();
  if (A.horn > 4) {
    const r = (4.5 - A.horn) * 900;
    oval(ship, 518, r, r * 0.75, '#fff8c91c', cream, 4);
  }
  for (const p of A.drops) {
    if (p.out || p.elapsed < 0) continue;
    c.save();
    c.translate(p.x, p.y);
    c.rotate((p.item === 3 ? 7 : 0.5) * p.elapsed - 0.25);
    sea(p.item, 0, 34, p.item === 2 ? 70 : 79);
    c.restore();
  }
  for (let j = 0; j < A.ducks; j++) {
    const x = 60 + j * 42,
      y = 146 + 4 * Math.sin(5 * t + j * 1.5);
    sea(2, x, y, 32);
  }
  pill('Leaks  ' + A.damage + ' / 3', 114, 49);
  const cool = A.horn > 0;
  rect(19, 620, 250, 74, cool ? '#223343' : ink, 20, cool ? '#91a5ac' : gold, 3);
  label(cool ? 'Horn   ' + Math.ceil(A.horn) + 's' : 'Honk!   [Space]', 144, 657, 23, cool ? cream : gold);
  pill(
    A.done
      ? 'Otto  •  My eight favorite children!'
      : msg?.text || 'Steer to the gold ring.   ←   →   or tap the water.',
    760,
    670,
    21
  );
  hud();
}
function aquariumFinish() {
  music.playbackRate = 1;
  const score = Math.max(
    100,
    1800 + S.loot.length * 200 - A.misses * 50 - A.slaps * 25 - A.bumps * 60 - A.overboard * 15
  );
  const high = Math.max(score, read('ottoBest') || 0);
  write('ottoBest', high);
  card(
    'result',
    'The Port Marzipan Gazette',
    A.honks >= 4
      ? 'Local swan cited for noise violations'
      : A.bumps
      ? 'Eight ducks rescued by leaking swan'
      : 'Octopus hires three cats as lifeguards',
    '<p>Otto handed over the capsule. Inside, Serena found a reservation for three on the Midnight Express. <em>Plus one very large suitcase.</em></p><p><strong>Capsule recovered</strong> &nbsp; • &nbsp; Ducks 8/8 &nbsp; • &nbsp; Golden fish ' +
      S.loot.length +
      '/3</p><p>Slaps ' +
      A.slaps +
      ' &nbsp; / &nbsp; Wrong shells ' +
      A.misses +
      ' &nbsp; / &nbsp; Leaks ' +
      A.bumps +
      ' &nbsp; / &nbsp; Honks ' +
      A.honks +
      '</p><p><strong>' +
      score +
      ' points &nbsp; ✦ &nbsp; Best ' +
      high +
      '</strong></p>',
    button('rail', 'Midnight Express  ›', true) + button('dive', 'Play again') + button('new', 'Hideout')
  );
  post('aquarium', score);
}
function aquaClick(x, y) {
  if (room === 'parlor') {
    const i = slots.findIndex((cx) => Math.abs(cx - x) < 140);
    if (i >= 0 && y > 352 && y < 630) guess(i);
  } else if (pointer.horn) honk();
  else A.goal = clamp(x, 125, 1155);
}
function aquaKey(k) {
  if (room === 'parlor' && ['1', '2', '3'].includes(k)) guess(+k - 1);
  if (room === 'flood' && k === ' ') honk();
}
function aquaStep(dt) {
  if (room === 'reef') galleryStep(dt);
  else if (room === 'parlor') shellStep(dt);
  else floodStep(dt);
}
function drawAquarium() {
  if (room === 'reef') drawRoom();
  else if (room === 'parlor') drawTable();
  else drawFlood();
}
