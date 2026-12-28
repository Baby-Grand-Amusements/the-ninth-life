// Heist III • The Midnight Express
const railGuide = {
  roof: 'Shwimp runs on her own. Jump gaps and vents with Space or ↑. Press ↓ to duck under red signals. On touch screens use the two buttons. Watch for the green cue.',
  diner:
    'Hit eight goose guards. Tap their tables or press 1, 2 or 3 from left to right. Spare Otto and Serena. The gold fuse shows how long you have.',
  gorge:
    'Use ← and → to switch rails, or tap the left, middle or right third of the screen. Collect six bolts to catch the case. Dodge the barricades.',
};
let R;
const railArt = [
  [79, 6, 389, 328],
  [601, 1, 339, 333],
  [1104, 12, 359, 312],
  [73, 367, 368, 287],
  [580, 344, 375, 325],
  [1174, 356, 235, 314],
  [32, 744, 445, 253],
  [581, 686, 407, 337],
  [1166, 679, 242, 343],
];
function railItem(i, x, y, h, dir = 1) {
  sprite(bg.rolling, railArt[i], x, y, h, dir);
}
function railBrief(loft = false) {
  card(
    'expressTicket',
    'Heist 03  •  The Midnight Express',
    'The case of the missing case',
    '<p>Three reserved seats. One diplomatic briefcase. And an entire security detail of geese.</p><p><strong>Shwimp</strong> has found a shortcut to first class. It’s on the roof.</p><p>' +
      railGuide.roof +
      '</p>',
    button('departRail', 'All aboard!', true) + button(loft ? 'resume' : 'title', 'Back')
  );
}
function steamWhistle() {
  for (const f of [575, 720, 866]) tone(f * 0.94, f, 0.82, 0.12, 'triangle');
  tone(214, 163, 0.5, 0.12, 'triangle', 0.35);
}
function railCommand(a) {
  switch (a) {
    case 'rail':
      railBrief();
      break;
    case 'departRail':
      R = { totalHits: 0, retries: 0, fish: 0, streak: 0, combo: 0, clear: 0, pies: 0, bolts: 0, throws: 0 };
      steamWhistle();
      roofRun();
      break;
    case 'dinner':
      serve();
      break;
    case 'handcar':
      pursue();
      break;
    case 'railRetry':
      R.retries++;
      R.streak = 0;
      if (room === 'roof') roofRun();
      else if (room === 'diner') serve();
      else pursue();
      break;
    default:
      return false;
  }
  return true;
}
function railScene(id, speed) {
  setup(id, [], 0);
  music.playbackRate = speed;
  Object.assign(R, { hits: 0, ow: 0, ending: 0, beat: 0 });
}
function hitRail(text) {
  R.hits++;
  R.totalHits++;
  R.streak = 0;
  R.ow = 0.55;
  oops();
  flash(text, 1.25);
  if (R.hits === 3) {
    let help =
      room === 'roof'
        ? 'The next run starts at your last safe carriage. Wait for the green cue before jumping or ducking.'
        : room === 'diner'
        ? 'Your hits still count. Aim for the beaks, skip the guests.'
        : 'Your boosts are safe. Look down the track for the next gold bolt.';
    card(
      'railBreak',
      'Midnight Express  •  Checkpoint',
      room === 'roof'
        ? 'Caught by the scarf!'
        : room === 'diner'
        ? 'A face full of custard'
        : 'Emergency stop',
      '<p>' + help + '</p><p>“We’ll call that a rehearsal.” &nbsp; — Catherine</p>',
      button('railRetry', 'Try again', true) + button('title', 'Title screen')
    );
  }
}
function chain() {
  R.combo = Math.max(R.combo, ++R.streak);
  if (R.streak % 5 === 0) {
    chime(784, 988, 1175);
    flash(R.streak + ' in a row!', 0.85);
  }
}
function railFinish() {
  music.playbackRate = 1;
  win();
  const points = Math.max(300, 2400 + R.fish * 120 + R.combo * 25 - R.totalHits * 65 - R.retries * 50);
  const high = Math.max(points, read('railBest') || 0);
  write('railBest', high);
  card(
    'result',
    'The Port Marzipan Gazette',
    !R.totalHits
      ? 'Three cats outrun the Midnight Express'
      : R.throws > 14
      ? 'Dining car runs out of custard'
      : 'Police question unusually fast luggage',
    '<p>Inside the case, Catherine finds three tickets to the Royal Opera. Shwimp has already listed two for sale.</p><p><strong>Case recovered</strong> &nbsp; • &nbsp; Golden fish ' +
      R.fish +
      '/3 &nbsp; • &nbsp; Pies thrown ' +
      R.throws +
      '</p><p>Best streak ' +
      R.combo +
      ' &nbsp; / &nbsp; Mishaps ' +
      R.totalHits +
      ' &nbsp; / &nbsp; Retries ' +
      R.retries +
      '</p><p><strong>' +
      points +
      ' points &nbsp; ✦ &nbsp; Best ' +
      high +
      '</strong></p>',
    button('opera', 'Royal Opera  ›', true) +
      button('departRail', 'Play again') +
      button('new', 'Hideout') +
      button('title', 'Title screen')
  );
  post('rail', points);
}
function railClick(x, y) {
  if (R.ending) return;
  if (room === 'roof') return rooftopAction(y > 565 && x > 780 ? 'duck' : 'jump');
  const n = clamp(Math.floor(x / (W / 3)), 0, 2);
  if (room === 'diner') throwPie(n);
  else switchTo(n);
}
function railKey(k) {
  if (R.ending) return;
  if (room === 'roof') {
    if ([' ', 'w', 'arrowup'].includes(k)) rooftopAction('jump');
    if (['s', 'arrowdown'].includes(k)) rooftopAction('duck');
  } else if (room === 'diner') {
    if (['1', '2', '3'].includes(k)) throwPie(+k - 1);
  } else if (['a', 'arrowleft'].includes(k)) switchTo(R.target - 1);
  else if (['d', 'arrowright'].includes(k)) switchTo(R.target + 1);
  else if (['1', '2', '3'].includes(k)) switchTo(+k - 1);
}
function railStep(dt) {
  R.ow -= dt;
  if (R.ending) {
    R.ending += dt;
    if (room === 'roof') R.age += dt;
    if (room === 'diner') R.creep = approach(R.creep, 8, dt * 5);
    if (R.ending > 1.62) {
      if (room === 'roof')
        card(
          'pieTime',
          'First class  •  Catherine',
          'Cover me, Lady!',
          '<p>Shwimp is sneaking up to the luggage rack. Catherine has a trolley full of pies. The geese have terrible manners.</p><p><strong>' +
            railGuide.diner +
            '</strong></p>',
          button('dinner', 'Serve dessert', true)
        );
      else if (room === 'diner')
        card(
          'runaway',
          'Serena  •  The viaduct',
          'It has legs.',
          '<p>“Why would anyone put a motor in a briefcase?”<br>“So it can make a connecting flight.”</p><p><strong>' +
            railGuide.gorge +
            '</strong></p>',
          button('handcar', 'After it!', true)
        );
      else railFinish();
    }
    return;
  }
  if (room === 'roof') roofStep(dt);
  else if (room === 'diner') dinerStep(dt);
  else gorgeStep(dt);
}
function railHud() {
  const id = room === 'roof' ? 0 : room === 'diner' ? 1 : 2;
  rect(15, 14, 290, 70, ink, 16, gold, 2);
  oval(52, 49, 31, 31, '#174150', gold);
  sprite(bg.cats, faces[id], 52, 81, 62);
  label(names[id], 102, 37, 22, cream, 'left');
  for (let i = 0; i < 3; i++) oval(114 + 29 * i, 65, 8, 8, i < R.hits ? '#e05640' : '#55daaa', cream, 1.4);
  label('♥', 204, 66, 18, '#fb8b78');
  const text =
    id === 0
      ? 'Roof   ' + Math.min(8, Math.floor(R.dist / carLength) + 1) + ' / 8'
      : id === 1
      ? 'Geese   ' + R.pies + ' / 8'
      : 'Boosts   ' + R.bolts + ' / 6';
  rect(932, 20, 265, 57, ink, 10, gold, 2);
  if (id === 0) railItem(3, 968, 65, 32);
  else railItem(id === 1 ? 2 : 5, 968, 67, 36);
  label(text, 1085, 50, 23);
  oval(1240, 49, 27, 27, ink, gold);
  for (let x of [1232, 1244]) rect(x, 39, 5, 20, cream, 1);
  if (msg && msg.until > t) pill(msg.text, 640, 122, 20);
}
function drawRail() {
  c.save();
  if (R.ow > 0) c.translate(Math.sin(72 * t) * 7 * R.ow, Math.cos(84 * t) * 6 * R.ow);
  if (room === 'roof') drawRoof();
  else if (room === 'diner') drawDiner();
  else drawGorge();
  c.restore();
  railHud();
}
function railButton(labelText, x, y, w, lit = false) {
  rect(x - w / 2, y - 29, w, 58, lit ? '#17664f' : '#08172bf5', 14, lit ? '#94ffe2' : gold, 2.5);
  label(labelText, x, y + 1, 24, lit ? '#dbffed' : cream);
}
// Roof course in train-relative world coordinates. A leap covers about
// a quarter of a car. The cue and collision use the same position.
const roofY = 480,
  runX = 275,
  carLength = 1340;
function roofRun() {
  railScene('roof', 1.09);
  if (!R.course) {
    R.course = [];
    for (let j = 0; j < 8; j++) {
      const start = j * carLength;
      const kind =
        j === 0 || j === 3 ? 'vent' : j === 1 || j === 5 ? 'signal' : Math.random() < 0.5 ? 'signal' : 'vent';
      R.course.push({ x: start + (j ? 677 : 745), kind, bonus: [1, 3, 6].includes(j) });
      if (j !== 7) R.course.push({ x: start + 1280, kind: 'gap' });
    }
  }
  R.dist = R.clear ? R.course[R.clear - 1].x + 116 : 130;
  R.runSpeed = 0;
  R.move = '';
  R.age = 0;
  R.cat = makeCat([runX, roofY], 0);
  R.nextWarning = -1;
  R.queued = '';
}
const goDistance = () => Math.max(175, R.runSpeed * 0.63);
function rooftopAction(move) {
  const distance = R.course[R.clear]?.x - R.dist;
  // Honor early presses while the amber preview is on screen. A new
  // press can still correct the choice before the green cue.
  if (distance < 420 && distance >= goDistance()) {
    R.queued = move;
    return;
  }
  if (R.move === 'jump' && R.age < 0.67 && move === 'jump') return;
  if (R.move === 'duck' && R.age < 0.18) return;
  R.move = move;
  R.age = 0;
  if (move === 'jump') tone(210, 695, 0.26, 0.19, 'triangle');
  else tone(470, 150, 0.18, 0.21, 'triangle');
}
function elevation() {
  if (R.move !== 'jump') return 0;
  const u = unit(R.age / 0.88);
  return 184 * 4 * u * (1 - u);
}
function roofStep(dt) {
  const target = (365 + Math.min(108, R.dist * 0.0105)) * (R.retries ? 0.9 : 1);
  R.runSpeed = approach(R.runSpeed, target, dt * 560);
  R.dist += R.runSpeed * dt;
  R.cat.phase = (R.cat.phase + (R.runSpeed * dt) / 142) % 1;
  R.age += dt;
  if (R.age > (R.move === 'jump' ? 0.88 : 0.96)) R.move = '';
  const beat = Math.floor(R.dist / 149);
  if (beat !== R.beat) {
    tone(129, 58, 0.085, 0.095, 'triangle');
    R.beat = beat;
  }
  const o = R.course[R.clear];
  if (!o) {
    R.ending = 0.001;
    chime(523, 659, 880);
    return;
  }
  const distance = o.x - R.dist;
  if (R.queued && distance < goDistance()) {
    const move = R.queued;
    R.queued = '';
    rooftopAction(move);
  }
  if (distance < 380 && R.nextWarning !== R.clear) {
    R.nextWarning = R.clear;
    tone(o.kind === 'signal' ? 405 : 750, o.kind === 'signal' ? 227 : 966, 0.14, 0.18);
  }
  if (distance <= 0) {
    // Accept a jump right up to the cue disappearing, even on a slow frame.
    const ok = o.kind === 'signal' ? R.move === 'duck' : R.move === 'jump' && R.age < 0.79;
    R.clear++;
    if (ok) {
      chain();
      burst(runX, roofY - elevation() - 24, '#fff0ae', 5);
      if (o.bonus) {
        R.fish++;
        chime(785, 988, 1318);
      } else tone(620, 910, 0.16, 0.19);
    } else {
      if (o.kind !== 'signal') {
        R.move = 'jump';
        R.age = 0.16;
      } else {
        R.move = 'duck';
        R.age = 0.3;
      }
      if (R.hits === 2) R.clear--;
      hitRail(
        o.kind === 'gap'
          ? 'That was almost a shortcut.'
          : o.kind === 'signal'
          ? 'Duck under the red signs!'
          : 'Jump the brass vents!'
      );
    }
    if (R.clear === R.course.length && !modal) {
      R.ending = 0.001;
      chime(523, 659, 988);
    }
  }
}
function drawRoof() {
  const scroll = R.dist + R.ending * 375;
  const offset = (scroll * 0.138) % W;
  c.drawImage(bg.alpine, -offset, 0, W + 1, H);
  c.drawImage(bg.alpine, W - offset, 0, W + 1, H);
  oval(954, 163, 58, 58, '#fff0ba');
  oval(931, 157, 12, 9, '#fce3a4');
  oval(965, 189, 8, 6, '#fce3a4');
  for (let i = 0; i < 24; i++) {
    const x = 1310 - ((i * 191 + scroll * (1.07 + (i % 5) * 0.09)) % 1470);
    rect(x, 137 + ((i * 151) % 308), 40 + (i % 4) * 23, 1.5, '#e8f8ff63', 1);
  }
  for (let j = -1; j <= 8; j++) {
    const x = runX + j * carLength - scroll;
    if (x > W || x < -carLength) continue;
    rect(x - 140, roofY + 198, 240, 18, '#151325', 6);
    c.drawImage(bg.coach, 32, 130, 2107, 502, x, roofY - 2, 1220, 290);
  }
  for (const o of R.course) {
    const x = runX + o.x - scroll;
    if (x < -140 || x > 1420) continue;
    if (o.kind === 'vent') {
      railItem(8, x, roofY + 3, 94, -1);
      for (let i = 0; i < 5; i++) {
        const u = (i * 0.2 + t * 1.3) % 1;
        oval(x - 18 - u * 65, roofY - 79 - u * 38, 10 + u * 13, 7 + u * 9, '#f9f8e560');
      }
    } else if (o.kind === 'signal') {
      rect(x + 32, 42, 14, roofY - 195, '#36475d', 2, '#080b24');
      rect(x - 64, roofY - 213, 148, 114, '#552130', 13, ink, 5);
      rect(x - 58, roofY - 207, 136, 102, '#972e26', 11, '#ffcf8e', 3);
      label('↓', x + 10, roofY - 164, 70);
      label('LOW', x + 10, roofY - 121, 19);
    } else {
      for (const s of [-1, 1]) {
        rect(x + s * 87 - 18, roofY, 36, 9, gold, 2);
        oval(x + s * 87, roofY + 24, 6, 6, '#ff6550', cream);
      }
    }
    if (o.bonus) {
      const y = roofY - (o.kind === 'signal' ? 45 : 163);
      oval(x, y, 23, 23, ink, gold);
      fish(x, y);
    }
  }
  const x = runX + Math.pow(R.ending, 2) * 450,
    up = elevation();
  oval(x, roofY, 67 - up * 0.16, 10, '#030c2775');
  if (R.move === 'duck' && R.age < 0.96) sprite(bg.cats, catFrames[1], x, roofY + 2, 80);
  else {
    const phase = R.cat.phase;
    R.cat.phase += R.ending * 2.8;
    gait(R.cat, x, roofY + 2 - up, 1.16, 1, up / 184, (R.age - 0.44) * up * 0.002);
    R.cat.phase = phase;
  }
  const next = R.course[R.clear],
    gap = next ? next.x - R.dist : 9999;
  const go = gap < goDistance() && gap > 0;
  if (gap < 420 && next) {
    const word = next.kind === 'signal' ? 'DUCK' : 'JUMP';
    const correct = word.toLowerCase();
    const set = go ? R.move === correct && R.age < 0.79 : R.queued === correct;
    const prompt = set ? word + (go ? '  ✓' : '  READY') : go ? word + ' NOW!' : word + '  …';
    pill(prompt, runX, 151, 25, go ? '#8cfdd5' : gold, go ? '#0c5a41' : ink);
  }
  progress(413, 41, 443, R.clear / R.course.length, gold);
  railButton('↑   Jump', 155, 654, 225, go && next.kind !== 'signal');
  railButton('↓   Duck', 1125, 654, 225, go && next.kind === 'signal');
  pill(R.ending ? 'First class, here we come!' : 'Jump gaps & vents   •   Duck under signs', 640, 655, 22);
}

// Dining car. Catherine throws from the foreground. Orders are resolved
// at release, so a throw made on the last frame is still a fair hit.
const tableX = [208, 641, 1072];
function serve() {
  railScene('diner', 1.04);
  R.seats = [];
  R.pastry = [];
  R.next = 0.6;
  R.creep = R.pies;
  R.last = -1;
  R.wave = 0;
  R.cool = 0;
}
function order() {
  const free = [0, 1, 2].filter((i) => !R.seats.some((s) => s.i === i));
  if (!free.length) return;
  const pool = free.length > 1 ? free.filter((i) => i !== R.last) : free;
  const i = pool[pickInt(pool.length)];
  const speed = Math.max(1.12, 1.95 - R.pies * 0.113) + Math.min(0.5, R.retries * 0.19);
  R.seats.push({ i, age: 0, limit: speed, guest: false });
  R.last = i;
  if (R.wave >= 1 && free.length > 1) {
    const other = free.filter((j) => j !== i);
    R.seats.push({ i: other[pickInt(other.length)], age: 0, limit: speed, guest: true, friend: pickInt(2) });
  }
  R.next = local + speed + 0.39;
  R.wave++;
  tone(398, 354, 0.17, 0.17, 'triangle');
  tone(628, 480, 0.14, 0.09, 'triangle', 0.08);
}
function throwPie(i) {
  if (R.cool > 0) return;
  const seat = R.seats.find((s) => s.i === i && !s.hit && s.age >= 0);
  if (!seat) {
    tone(194, 108, 0.12, 0.17);
    return;
  }
  seat.hit = true;
  R.cool = 0.3;
  R.throws++;
  R.pastry.push({ seat, u: 0 });
  tone(620, 169, 0.25, 0.16, 'triangle');
}
function pieSplash(x, y) {
  burst(x, y, '#fff4ce', 30);
  tone(233, 77, 0.3, 0.35, 'sawtooth');
  tone(465, 845, 0.15, 0.23, 'triangle', 0.08);
}
function dinerStep(dt) {
  R.cool -= dt;
  R.creep = approach(R.creep, R.pies, dt * 3);
  if (local > R.next && R.pies < 8) order();
  for (const pie of R.pastry) {
    pie.u += dt / 0.27;
    if (pie.u >= 1) {
      const s = pie.seat;
      s.splat = local;
      pieSplash(tableX[s.i], 294);
      if (s.guest) {
        hitRail(s.friend === 0 ? 'Otto  •  We had an agreement!' : 'That’s your own crew!');
        if (modal) return;
      } else {
        chain();
        R.pies++;
        // Clear the table early for a quick throw. Keep a beat for the splat.
        R.next = Math.min(R.next, local + 0.92 - 0.042 * R.pies);
        for (const guest of R.seats)
          if (guest.guest && !guest.hit) guest.limit = Math.min(guest.limit, guest.age + 0.4);
        chime(480 + R.pies * 45, 670 + R.pies * 45);
        if (R.pies === 8) {
          R.ending = 0.001;
          steamWhistle();
          return;
        }
      }
    }
  }
  R.pastry = R.pastry.filter((p) => p.u < 1);
  for (const s of R.seats) {
    s.age += dt;
    if (!s.hit && !s.guest && s.age >= s.limit) {
      s.hit = true;
      s.splat = local;
      s.missed = true;
      hitRail('Gooseball! Tap the next guard before he throws.');
      if (modal) return;
    }
  }
  R.seats = R.seats.filter((s) => (s.hit ? !s.splat || local - s.splat < 0.54 : s.age < s.limit));
}
function custard(x, y, r) {
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12;
    oval(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, (0.24 + (j % 3) * 0.11) * r, 0.34 * r, '#ffefc4');
  }
  oval(x, y, r * 1.03, r * 0.87, '#fffaeb');
  oval(x + 8, y - 8, r * 0.23, r * 0.23, '#b72a25', ink);
}
function drawDiner() {
  c.drawImage(bg.dining, 0, 0);
  // Lights passing the three windows.
  for (const x of tableX) {
    c.save();
    c.beginPath();
    c.rect(x - 128, 163, 251, 157);
    c.clip();
    const z = 1390 - ((local * 610) % 1490);
    rect(z, 162, 10, 165, '#0a132b99');
    rect(z + 22, 163, 26, 159, '#fff1ad18');
    c.restore();
  }
  for (const s of R.seats) {
    const x = tableX[s.i],
      age = s.splat ? local - s.splat : 0;
    const y = 417 + 209 * (1 - ease(s.age / 0.19) + ease((age - 0.28) / 0.26));
    c.save();
    c.beginPath();
    c.rect(x - 170, 131, 341, 283);
    c.clip();
    if (!s.guest) railItem(s.splat && !s.missed ? 1 : 0, x + 11, y, 218, s.i === 2 ? -1 : 1);
    else if (s.friend === 0) otto(s.hit ? 2 : 1, x + 10, y, 187);
    else sprite(bg.cats, catFrames[6], x + 15, y + 8, 199, s.i === 2 ? -1 : 1);
    if (s.splat && s.guest) custard(x, y - 113, 50);
    c.restore();
    if (!s.hit && !s.guest)
      progress(x - 100, 174, 200, 1 - s.age / s.limit, s.age < s.limit * 0.68 ? gold : red);
    if (s.missed) {
      const u = unit(age / 0.36);
      railItem(2, mix(x, 640, u), mix(306, 639, u) - 96 * Math.sin(u * Math.PI), 46 + 111 * u);
      if (u > 0.83) custard(640, 562, 101);
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = tableX[i],
      s = R.seats.find((p) => p.i === i && !p.hit);
    const hot = Math.abs(pointer.x - x) < 210 && pointer.y > 115;
    railButton(i + 1 + '   ' + (s ? (s.guest ? 'Spare' : 'Pie!') : 'Wait'), x, 489, 141, !!s && !s.guest);
    if (hot && s && !s.guest) star(x, 438, 12 + 3 * Math.sin(t * 6), gold);
  }
  // Shwimp inches toward the locked case along the overhead rack.
  const k = R.creep / 8,
    m = R.ending;
  if (!m) railItem(3, 841, 95, 72);
  sprite(bg.cats, catFrames[1], 392 + 358 * k, 95 - Math.sin(Math.PI * (R.creep % 1)) * 7, 72);
  if (m) {
    const u = unit(m / 0.72),
      x = 841 - 216 * u + Math.max(0, m - 0.72) * 813;
    const y = mix(95, 598, u) - 98 * Math.sin(u * Math.PI) + Math.sin(23 * m) * 7;
    railItem(m < 0.4 ? 3 : 4, x, y, 76 + 102 * u);
    if (m > 0.4) pill('Wait.  IT HAS LEGS?!', 625, 144, 23);
  }
  for (const p of R.pastry)
    if (p.u < 1) {
      const x = mix(640, tableX[p.seat.i], p.u),
        y = 630 - 324 * p.u - 90 * Math.sin(p.u * Math.PI);
      railItem(2, x, y, 121 - 39 * p.u);
    }
  if (!m) {
    sprite(bg.cats, catFrames[3], 100, 710, 153);
    for (let i = 0; i < 3; i++) railItem(2, 190 + 43 * i, 683 - (i % 2) * 16, 60);
    pill('Tap the goose guards   •   Spare the guests', 697, 655, 23);
  }
}

// The viaduct is rendered in perspective. A row has one safe boost
// track. All obstacles in that row pass the handcar on the same tick.
function pursue() {
  railScene('gorge', 1.16);
  Object.assign(R, {
    target: 1,
    rail: 1,
    velocity: 0,
    rows: [],
    next: 0.5,
    last: 1,
    scroll: 0,
    boost: 0,
    round: 0,
  });
  steamWhistle();
}
function switchTo(i) {
  i = clamp(i, 0, 2);
  if (i === R.target) return;
  R.target = i;
  tone(290 + i * 85, 144, 0.13, 0.2, 'triangle');
}
function gorgeStep(dt) {
  R.boost -= dt;
  R.scroll += dt * (R.boost > 0 ? 1.08 : 0.73);
  const gap = R.target - R.rail;
  R.velocity = approach(
    R.velocity,
    Math.sign(gap) * Math.min(5.8, Math.sqrt(2 * 40 * Math.abs(gap))),
    dt * 40
  );
  if (R.velocity * gap >= 0 && Math.abs(R.velocity * dt) >= Math.abs(gap)) {
    R.rail = R.target;
    R.velocity = 0;
  } else R.rail = clamp(R.rail + R.velocity * dt, 0, 2);
  if (local > R.next) {
    const choices = [0, 1, 2].filter((n) => n !== R.last);
    const safe = R.round === 0 ? 0 : choices[pickInt(choices.length)];
    const d = 2.42 - 0.103 * R.bolts + Math.min(0.4, R.retries * 0.2);
    const danger = [0, 1, 2].filter((k) => k !== safe);
    if (R.round < 3) danger.splice(pickInt(2), 1);
    R.rows.push({ safe, danger, u: 0, duration: d });
    R.last = safe;
    R.round++;
    R.next = local + d - 0.38;
  }
  for (const row of R.rows) {
    row.u += dt / row.duration;
    if (!row.passed && row.u >= 1) {
      row.passed = true;
      const lane = Math.round(R.rail);
      if (lane === row.safe) {
        R.boost = 0.68;
        R.bolts++;
        chain();
        burst(trackX(lane, 1), 518, gold, 18);
        chime(440 + 50 * R.bolts, 680 + 50 * R.bolts);
        tone(157, 666, 0.45, 0.15, 'triangle');
        if (R.bolts === 6) {
          R.ending = 0.001;
          win();
          return;
        }
      } else if (row.danger.includes(lane)) {
        hitRail('Serena  •  Brakes were a lovely idea.');
        if (modal) return;
      } else flash('Safe! Aim for a gold bolt to catch the case.', 1);
    }
  }
  R.rows = R.rows.filter((r) => r.u < 1.16);
}
const trackX = (lane, z) => 640 + (lane - 1) * (13 + 362 * z);
const trackY = (z) => 314 + 273 * z;
function polygon(color, pts) {
  c.fillStyle = color;
  c.beginPath();
  for (const [x, y] of pts) c.lineTo(x, y);
  c.closePath();
  c.fill();
}
function drawGorge() {
  c.drawImage(bg.summit, 0, 0);
  const end = R.ending;
  for (let i = 0; i < 3; i++) {
    function strip(dx, w, col) {
      const p = (z, side) => [trackX(i + dx + w * side, z), trackY(z)];
      polygon(col, [p(0, -1), p(0, 1), p(1.6, 1), p(1.6, -1)]);
    }
    strip(0, 0.51, '#061426');
    strip(0, 0.496, i === R.target ? '#285265' : '#1d3147');
    for (let j = 0; j < 22; j++) {
      const z = 1.6 * ((j + ((R.scroll * 14) % 1)) / 22) ** 2;
      const x = trackX(i, z),
        w = (13 + 362 * z) * 0.87;
      rect(x - w / 2, trackY(z), w, 1 + 12 * z, '#765446');
      rect(x - w / 2, trackY(z), w, 1 + 2 * z, '#d49059');
    }
    for (const s of [-1, 1]) {
      strip(s * 0.274, 0.041, '#101727');
      strip(s * 0.274, 0.027, '#6689ae');
      strip(s * 0.28, 0.009, i === R.target ? gold : '#c5d9f1');
    }
  }
  for (let j = 0; j < 17; j++) {
    const u = ((R.scroll + j * 0.232) % 1) ** 2;
    for (const sign of [-1, 1]) {
      const x = 640 + sign * (32 + 746 * u),
        y = 310 + 318 * u;
      rect(x - 5 * u, y - u * 120, 12 * u, 127 * u, '#131c30');
      oval(x, y - u * 110, 12 * u + 1, 17 * u + 1, gold, ink, 1.6 * u);
    }
  }
  const caseScale = 0.21 + R.bolts * 0.041 + ease(end) * 0.51;
  const chaseX = 640 + Math.sin(t * 4) * caseScale * 83;
  if (end <= 0.71)
    railItem(
      4,
      mix(chaseX, trackX(R.rail, 1), ease(end)),
      trackY(caseScale) - 55 + Math.sin(local * 19) * 7,
      caseScale * 214
    );
  if (!end) {
    for (const r of R.rows.slice().reverse()) {
      const z = 0.08 * r.u + 0.92 * r.u * r.u,
        y = trackY(z),
        h = 12 + z * 108;
      for (let lane of r.danger) {
        const x = trackX(lane, z);
        oval(x, y, 114 * z, 11 * z, '#050615aa');
        railItem(6, x, y, h);
      }
      if (!r.passed) {
        const x = trackX(r.safe, z);
        oval(x, y, 66 * z, 12 * z, '#feca5691');
        c.save();
        c.shadowColor = '#ffc423';
        c.shadowBlur = 19;
        railItem(5, x, y - 21 * z, h);
        c.restore();
        star(x + h * 0.22, y - h, 5 + z * 8, cream);
      }
    }
  }
  const shipX = trackX(R.rail, 1),
    y = 622 + Math.sin(t * 27) * 2;
  if (R.boost > 0 || end) {
    for (let j = -1; j <= 1; j++) {
      let x = shipX + j * 53;
      polygon(j ? '#ffab39' : '#fff5aa', [
        [x - 20, 589],
        [x + 12, 589],
        [x, 706 + Math.sin(j + local * 40) * 15],
      ]);
    }
  }
  oval(shipX, y, 139, 17, '#080f1ba8');
  c.save();
  c.translate(shipX, y);
  c.rotate(0.009 * R.velocity + Math.sin(t * 6) * 0.016);
  railItem(7, 0, 0, 193);
  c.restore();
  if (end > 0.71) railItem(3, shipX, y - 139, 91);
  for (let i = 0; i < 3; i++)
    railButton(['←  Left', 'Center', 'Right  →'][i], trackX(i, 1), 672, 195, R.target === i);
  const next = R.rows.find((r) => !r.passed);
  if (next && !end) {
    railItem(5, 560, 69, 44);
    pill(
      ['←   Left', 'Center', 'Right   →'][next.safe],
      674,
      48,
      25,
      gold,
      next.safe === R.target ? '#125343' : ink
    );
  }
  if (end) pill('Case closed!', 640, 147, 27);
}
