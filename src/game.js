'use strict';
(() => {
  const W = 1280,
    H = 720,
    stage = document.querySelector('#stage'),
    overlay = document.querySelector('#overlay');
  const names = ['Shwimp', 'Catherine', 'Serena'],
    ink = '#08172b',
    cream = '#fff0c8',
    gold = '#ffd06a',
    red = '#f75b42';
  const clamp = Phaser.Math.Clamp,
    dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const read = (k) => {
    try {
      return JSON.parse(localStorage.getItem('9th.' + k));
    } catch {}
  };
  const write = (k, v) => {
    try {
      localStorage.setItem('9th.' + k, JSON.stringify(v));
    } catch {}
  };
  const opt = { music: 48, effects: 55, relax: false, ...read('volume') };
  for (const k of ['music', 'effects']) opt[k] = clamp(Number(opt[k]) || 0, 0, 100);
  let best = Number(read('best')) || 0,
    ac,
    music = new Audio(art.score);
  music.loop = true;
  music.volume = opt.music / 100;
  function audio() {
    if (!ac)
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
      } catch {}
    if (ac?.state === 'suspended') ac.resume();
    if (music.paused && opt.music) music.play().catch(() => {});
  }
  function tone(f, end, t = 0.18, vol = 0.17, wave = 'sine', delay = 0) {
    if (!ac || !opt.effects) return;
    let src = ac.createOscillator(),
      g = ac.createGain(),
      s = ac.currentTime + delay;
    src.type = wave;
    src.frequency.setValueAtTime(f, s);
    src.frequency.exponentialRampToValueAtTime(end, s + t);
    g.gain.setValueAtTime(0, s);
    g.gain.linearRampToValueAtTime((vol * opt.effects) / 100, s + 0.009);
    g.gain.exponentialRampToValueAtTime(0.00001, s + t);
    src.connect(g).connect(ac.destination);
    src.start(s);
    src.stop(s + t + 0.01);
  }
  function chime(...notes) {
    notes.forEach((n, i) => tone(n, n, 0.54, 0.25, 'triangle', i * 0.105));
  }
  const win = () => chime(523, 659, 784, 988, 1047),
    oops = () => {
      tone(230, 69, 0.42, 0.42, 'triangle');
      tone(163, 95, 0.37, 0.22, 'square', 0.13);
    };
  const bg = {},
    catFrames = [
      [127, 8, 302, 322],
      [514, 80, 495, 229],
      [1100, 10, 394, 322],
      [173, 340, 207, 347],
      [485, 410, 529, 255],
      [1105, 339, 389, 345],
      [162, 692, 254, 323],
      [501, 757, 490, 237],
      [1110, 704, 368, 306],
    ],
    things = [
      [160, 2, 215, 340],
      [693, 2, 128, 340],
      [1131, 26, 249, 313],
      [95, 381, 345, 257],
      [573, 363, 378, 277],
      [1120, 358, 318, 283],
      [74, 680, 360, 319],
      [530, 642, 474, 382],
      [1124, 716, 320, 268],
    ],
    faces = [
      [192, 8, 212, 212],
      [182, 334, 190, 190],
      [195, 690, 207, 207],
    ];
  let c,
    room = 'title',
    modal = '',
    t = 0,
    local = 0,
    cats = [],
    who = 0,
    S = {},
    guard,
    hold = false,
    pointer = {},
    keys = {},
    msg,
    particles = [],
    race,
    action = null;
  const active = () => cats[who];
  const makeCat = ([x, y, face = 1], i) => ({
    x,
    y,
    face,
    i,
    route: [],
    walk: 0,
    phase: 0,
    gaitAmount: 0,
    across: 1,
    turn: 0,
    lastStep: -10,
    speed: 0,
    vx: 0,
    vy: 0,
  });
  const pos = (x, y) => ({ x, y });
  function flash(text, seconds = 2.65) {
    msg = { text, until: t + seconds };
  }
  function burst(x, y, color = gold, n = 12) {
    for (let i = 0; i < n; i++)
      particles.push({
        x,
        y,
        vx: Math.random() * 260 - 130,
        vy: -200 * Math.random() - 24,
        life: 0.75 + Math.random() * 0.36,
        color,
      });
  }
  function stop() {
    hold = false;
    keys = {};
    pointer.down = false;
  }
  function quiet() {
    stop();
    pointer = {};
    modal = '';
    overlay.innerHTML = '';
  }
  function button(cmd, text, big = false) {
    return '<button data-act="' + cmd + '" class="' + (big ? 'primary' : '') + '">' + text + '</button>';
  }
  function card(id, tag, title, body, buttons) {
    stop();
    modal = id;
    overlay.innerHTML =
      '<div class="shade"><div class="card ' +
      (id === 'result' ? 'paper' : '') +
      '"><div class="eyebrow">✦ ' +
      tag +
      ' ✦</div><h2>' +
      title +
      '</h2>' +
      body +
      '<div>' +
      buttons +
      '</div></div></div>';
  }
  const heists = [
    ['hotel', 'Grand Marigold Hotel', 'best'],
    ['aquarium', 'Aquarium', 'ottoBest'],
    ['rail', 'Midnight Express', 'railBest'],
    ['opera', 'Royal Opera', 'operaBest'],
  ];
  // Each heist has a public scoreboard. Without Scorecade the game plays as it always did.
  const scores = window.Scorecade?.createScores({
    game: 'dills122-the-ninth-life',
    url: 'https://scores.shwimp.dev',
    savedAs: 'shwimp-scores:v1', // one name for every game that shares these scoreboards
    // With the best from before there was a board, so that a lower score isn't called a new one.
    boards: Object.fromEntries(
      heists.map(([id, name, key]) => [id, { name, best: Number(read(key)) }]),
    ),
  });
  let run;
  // Prints the heist's scoreboard beside the story in the Gazette.
  function post(heist, points) {
    if (!run) return;
    run.finish({ [heist]: points });
    const paper = overlay.querySelector('.paper');
    paper.classList.add('wide');
    paper.innerHTML =
      '<score-panel compact board="' + heist + '" layout="side">' + paper.innerHTML + '</score-panel>';
  }
  function title() {
    stop();
    room = modal = 'title';
    music.playbackRate = 1;
    const list = heists
      .map(([act, name, key], i) => {
        const score = Number(read(key)) || 0;
        return (
          '<button class="job" data-act="' +
          act +
          '"><b>' +
          ['I', 'II', 'III', 'IV'][i] +
          '</b>' +
          name +
          (score
            ? '<span aria-label="Best score ' + score + '">★ ' + score + '</span>'
            : '<span aria-hidden="true">›</span>') +
          '</button>'
        );
      })
      .join('');
    overlay.innerHTML =
      '<section class="title"><div class="eyebrow">A Port Marzipan caper</div><h1><i>The</i>Ninth<br>Life</h1>' +
      button('new', 'Enter the hideout', true) +
      '<h2>Choose a heist</h2>' +
      list +
      button('options', 'How to play & sound') +
      '</section>';
  }
  function options() {
    const guide =
      operaGuide[room] ||
      railGuide[room] ||
      aquaGuide() ||
      {
        title:
          'Start in the hideout or pick any heist. Tap a gold star to walk over and use it. Tap a portrait to switch cats. Each new scene shows its own controls.',
        race: 'Tap the lane with cake or use ↑ and ↓ to steer. Avoid crates. Three bumps restart the getaway.',
        aim: 'Tap or press Space as the arrow enters the green band. If you miss, tap the switch to try again.',
        grab: 'The crew has the creamer. Get ready to steer the trolley!',
        lobby:
          'Take the key, then use the lift or stairs. If spotted, hold the screen or Space until the green bar fills. The bell buys you time.',
        ball: 'Send Catherine to the stool and Shwimp up the railing. Use Serena to switch off the lights.',
      }[room] ||
      'Pick a window ticket for a heist, or read the plans on the desk to start the hotel job. The workbench has a useful gadget.';
    const walk = ['title', 'home', 'lobby', 'ball', 'reef'].includes(room);
    const inputs = ['music', 'effects']
      .map(
        (k, i) =>
          '<label>' +
          (i ? 'Effects' : 'Music') +
          ' <input type="range" min="0" max="100" data-vol="' +
          k +
          '" value="' +
          opt[k] +
          '"><output>' +
          opt[k] +
          '%</output></label>'
      )
      .join('');
    card(
      'options',
      room === 'title' ? 'Field guide' : 'Intermission',
      room === 'title' ? 'The art of burglary' : 'Paused',
      '<p>' +
        guide +
        '</p>' +
        (walk
          ? '<p class="keys">Tap to move &nbsp; • &nbsp; Arrows or WASD to walk<br>1–3 to switch cats &nbsp; • &nbsp; Space to interact</p>'
          : '') +
        inputs +
        '<label class="pace"><input type="checkbox" id="relax" ' +
        (opt.relax ? 'checked' : '') +
        '>More time for action scenes</label>',
      button('resume', room === 'title' ? 'Back' : 'Resume', true) +
        (room !== 'title' ? button('restart', 'Leave heist') : '')
    );
  }
  function setup(name, locs, id) {
    quiet();
    room = name;
    local = 0;
    cats = locs.map(makeCat);
    who = id;
    msg = null;
    action = null;
    particles = [];
  }
  function start() {
    music.playbackRate = 1;
    S = {
      loot: [],
      caught: 0,
      bluffs: 0,
      dings: 0,
      crashes: 0,
      cakes: 0,
      miss: 0,
      planned: false,
      mouse: false,
      phone: 0,
    };
    setup(
      'home',
      [
        [628, 536, -1],
        [173, 438],
        [1058, 380, -1],
      ],
      0
    );
  }
  function lobby() {
    setup(
      'lobby',
      [
        [491, 518, -1],
        [1064, 421, -1],
        [201, 468],
      ],
      0
    );
    guard = {
      x: 719,
      y: 474,
      dir: -1,
      pause: 0,
      distract: 0,
      blind: 0,
      suspect: true,
      progress: 0,
      heat: 0,
      practice: true,
    };
    card(
      'practice',
      'Grand Marigold • Lobby',
      'Just an ordinary cat',
      '<p>That bellhop is staring at Shwimp. <strong>Hold Space or press and hold anywhere</strong> to look innocent until he loses interest.</p><p>Then slip past his yellow gaze and steal the key from reception.</p>',
      button('resume', 'Act natural', true)
    );
  }
  function ball() {
    setup(
      'ball',
      [
        [324, 606],
        [462, 625],
        [899, 587, -1],
      ],
      1
    );
    guard = { x: 457, y: 451, dir: 1 };
    card(
      'team',
      'Grand Marigold • Ballroom',
      'One perfectly good plan',
      '<p><strong>Catherine</strong> will keep the bellhop busy. <strong>Shwimp</strong> needs a high perch. Get both in position, in either order.</p><p>Then let <strong>Serena</strong> cut the lights. Tap the portraits to switch cats.</p>',
      button('resume', 'Places, everyone', true)
    );
  }
  function raceBrief() {
    setup('race', [], 0);
    race = { y: 538, lane: 1, items: [], time: 0, next: 1, round: 0, hits: 0, shake: 0, cakes: 0 };
    card(
      'run',
      'The hotel kitchen',
      'Room service!',
      '<p>Tap a lane or use <strong>↑ ↓</strong> to steer the trolley. Dodge the crates and pick up slices of cake.</p><p>Three bumps and you’ll retry just the getaway.</p>',
      button('roll', 'Hang on!', true)
    );
  }
  function finish() {
    room = 'end';
    music.playbackRate = 1;
    win();
    S.cakes = race.cakes;
    const score = Math.max(
      100,
      1000 + S.loot.length * 200 + S.cakes * 50 - S.caught * 90 - S.crashes * 40 - S.miss * 25
    );
    best = Math.max(best, score);
    write('best', best);
    const headline =
      S.crashes >= 3
        ? 'Hotel kitchen declared a disaster area'
        : S.dings >= 4
        ? 'Bellhop resigns after mysterious ringing'
        : !S.caught && !S.crashes
        ? 'Hotel denies anything is missing'
        : 'Three cats flee with priceless creamer';
    card(
      'result',
      'The Port Marzipan Gazette',
      headline,
      '<p>“We were never there,” said Catherine, who was there.</p><p>Inside the creamer, Serena found a waterproof ticket to the aquarium. It was still wet.</p><p><strong>Creamer recovered</strong> &nbsp; • &nbsp; Golden fish ' +
        S.loot.length +
        '/3 &nbsp; • &nbsp; Cake ' +
        S.cakes +
        '</p><p>Bluffs ' +
        S.bluffs +
        ' &nbsp; / &nbsp; Caught ' +
        S.caught +
        ' &nbsp; / &nbsp; Bumps ' +
        S.crashes +
        ' &nbsp; / &nbsp; Misses ' +
        S.miss +
        '</p><p><strong>' +
        score +
        ' points &nbsp; ✦ &nbsp; Best ' +
        best +
        '</strong></p>',
      button('aquarium', 'Next heist  ›  Aquarium', true) +
        button('new', 'Play again') +
        button('title', 'Title screen')
    );
    post('hotel', score);
  }
  function command(a) {
    audio();
    tone(470, 650, 0.12);
    if (['new', 'hotel', 'dive', 'departRail', 'curtain'].includes(a)) run = scores?.start();
    if (a === 'title' || (a === 'resume' && room === 'title')) return title();
    if (a === 'new') {
      start();
      return;
    }
    if (a === 'hotel') {
      start();
      return spots()
        .find((s) => s.id === 'plan')
        .run();
    }
    if (operaCommand(a) || railCommand(a) || aquaCommand(a)) return;
    if (a === 'options') return options();
    if (a === 'restart')
      return card(
        'restart',
        'Leave the job',
        'Back to the title?',
        '<p>You’ll lose progress on this heist.</p>',
        button('resume', 'Stay', true) + button('title', 'Leave')
      );
    if (a === 'go') return lobby();
    if (a === 'plan') {
      S.planned = true;
      quiet();
      flash('Head to the telescope to leave for the hotel.');
      return;
    }
    if (a === 'roll') {
      music.playbackRate = 1.14;
      chime(440, 554, 659);
    }
    if (a === 'retry') return raceBrief();
    quiet();
  }
  overlay.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) command(b.dataset.act);
  };
  overlay.oninput = (e) => {
    const el = e.target,
      k = el.dataset.vol;
    if (el.id === 'relax') opt.relax = el.checked;
    else if (k) {
      opt[k] = +el.value;
      el.nextElementSibling.textContent = opt[k] + '%';
      music.volume = opt.music / 100;
      audio();
      if (k === 'effects') tone(730, 410);
    } else return;
    write('volume', opt);
  };

  // A star has a place to click, a safe place to stand and an action on arrival.
  function spots() {
    let out = [];
    function add(id, x, y, tx, ty, label, run, main = false, r = 53) {
      out.push({ id, x, y, tx, ty, label, run, main, r });
    }
    function fish(i, x, y, tx, ty) {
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
            chime(988, 1318, 1760);
            burst(x, y);
            flash(
              'Golden fish  ' +
                S.loot.length +
                ' / 3   ✦   ' +
                ['Desk ornament. Allegedly.', 'Left as a tip.', 'A little something for the ride home.'][i]
            );
          },
          false,
          33
        );
    }
    if (room === 'reef') {
      gallerySpots(add);
      return out;
    }
    if (room === 'home') {
      add('boxOffice', 853, 133, 798, 378, 'Royal Opera', () => operaBrief(true), false, 78);
      add('trainTicket', 593, 137, 630, 373, 'Midnight Express', () => railBrief(true), false, 86);
      add('ticket', 353, 141, 454, 508, 'Aquarium heist', () => aquarium(true), false, 56);
      add(
        'plan',
        291,
        334,
        392,
        509,
        'Read the plans',
        () => {
          card(
            'plan',
            'Catherine’s briefing',
            'The Grand Marigold',
            '<p>“The Society hid a clue inside a diamond creamer. We’re borrowing it. Shwimp, <em>borrowing</em>.”</p><p><strong>Take the lobby key. Get upstairs. Steal the creamer.</strong></p><p>Check Serena’s workbench for a useful gadget or head straight to the telescope.</p>',
            button('plan', 'Got it', true)
          );
        },
        !S.planned,
        85
      );
      add(
        'scope',
        901,
        249,
        838,
        355,
        S.planned ? 'Leave for the hotel' : 'Scout the hotel',
        () => {
          if (!S.planned) return flash('Catherine left the plans on her desk. Start there.');
          card(
            'depart',
            'Across the harbor',
            'Ready to leave?',
            '<p>' +
              (S.mouse
                ? 'Serena packed a wind-up mouse to distract the bellhop.'
                : 'No gadgets? You can still distract the bellhop with the reception bell.') +
              '</p><p>There’s a tiny golden fish in each room. Stealing them is strictly optional.</p>',
            button('go', 'To the hotel', true) + button('resume', 'Stay a bit')
          );
        },
        S.planned,
        71
      );
      add(
        'mouse',
        1124,
        348,
        868,
        501,
        S.mouse ? 'Packed' : 'Wind-up mouse',
        () => {
          S.mouse = true;
          chime(784, 1047, 1318);
          flash('Serena  •  One mechanical mouse. Use it in the lobby.', 3.4);
        },
        false,
        56
      );
      add(
        'phone',
        441,
        551,
        411,
        617,
        'Answer phone',
        () => {
          chime(830, 1046, 830, 1046);
          flash(
            [
              'Shwimp  •  We do weddings. And the occasional felony.',
              'Catherine  •  We do not do weddings.',
              'Serena  •  That was the hotel. They want their phone back.',
            ][S.phone++ % 3],
            3.3
          );
        },
        false,
        57
      );
      add(
        'box',
        649,
        535,
        733,
        599,
        'Inspect box',
        () => {
          tone(350, 102, 0.4);
          flash('Shwimp  •  Corner office. Excellent ventilation.');
        },
        false,
        74
      );
      fish(0, 115, 213, 252, 560);
    } else if (room === 'lobby') {
      if (who === 1 && !S.redirect && guard.distract <= 0)
        add(
          'lady',
          guard.x,
          guard.y - 205,
          active().x,
          active().y,
          'Summon bellhop',
          () => {
            S.redirect = true;
            distract(8, active().x);
            chime(440, 660, 784);
            flash('Catherine  •  The service here is appalling.');
          },
          false,
          56
        );
      if (!S.key)
        add(
          'key',
          231,
          264,
          282,
          410,
          'Take the key',
          () => {
            S.key = true;
            chime(523, 659, 1047);
            burst(230, 260);
            flash('Key acquired! Take the lift or the stairs.');
          },
          true,
          67
        );
      add(
        'bell',
        357,
        239,
        397,
        395,
        'Ring the bell',
        () => {
          tone(1330, 1320, 1, 0.38);
          tone(1990, 1980, 0.7, 0.15);
          S.dings++;
          distract(6, 355);
          flash(
            S.dings > 3
              ? 'Bellhop  •  I am considering a change of career.'
              : 'He’s checking reception. Slip away!'
          );
        },
        false,
        43
      );
      add(
        'lift',
        878,
        213,
        875,
        324,
        'Take lift',
        () => {
          if (!S.key) return flash('You need the brass key at reception.');
          chime(740, 988);
          ball();
        },
        !!S.key,
        93
      );
      add(
        'stairs',
        1132,
        282,
        1029,
        431,
        'Take stairs',
        () => (S.key ? ball() : flash('The ballroom is locked. Try reception.')),
        false,
        88
      );
      add(
        'bags',
        86,
        442,
        231,
        531,
        'Search luggage',
        () => {
          tone(390, 134, 0.32);
          flash('Fourteen socks. No matching pairs. Suspicious.');
        },
        false,
        64
      );
      fish(1, 1119, 622, 941, 595);
    } else if (room === 'ball') {
      if (!S.bow)
        add(
          'stool',
          215,
          491,
          241,
          573,
          'Demand a bow',
          () => {
            if (who !== 1) return need(1);
            S.bow = true;
            chime(392, 523, 659);
            park(215, 514, 1);
            guard.bowTime = t;
            guard.dir = -1;
            flash('Catherine  •  You may address me as “Your Ladyship.”');
          },
          who === 1,
          65
        );
      if (!S.high)
        add(
          'rail',
          79,
          455,
          130,
          582,
          'Climb the rail',
          () => {
            if (who !== 0) return need(0);
            S.high = true;
            chime(523, 784, 988);
            park(533, 151, 1);
            flash('Shwimp  •  I can see my office from here.');
          },
          who === 0,
          68
        );
      add(
        'lever',
        1162,
        520,
        1036,
        582,
        'Lights out',
        () => {
          if (who !== 2) return need(2);
          if (S.bow && S.high && cats.some((a) => a.hops?.length))
            return flash('Wait for the crew to land, then flip the switch.');
          if (!S.bow || !S.high)
            return flash(
              'Wait for ' + (!S.bow ? 'Catherine at the velvet stool.' : 'Shwimp on the balcony.')
            );
          tone(350, 60, 0.28, 0.24, 'square');
          room = 'aim';
          who = 0;
          local = 0;
          msg = null;
        },
        who === 2 && S.bow && S.high,
        75
      );
      add(
        'piano',
        1104,
        279,
        994,
        402,
        'Play piano',
        () => {
          chime(330, 392, 466, 587, 698);
          flash('A guest  •  At last. Someone who knows the piece.');
        },
        false,
        73
      );
      add(
        'prize',
        647,
        376,
        646,
        568,
        'Inspect prize',
        () => flash('Serena  •  Pressure plate. We need the lights off first.'),
        false,
        64
      );
      fish(2, 877, 309, 861, 371);
    }
    return out;
  }
  function need(i) {
    flash('That’s a job for ' + names[i] + '. Select her portrait.');
    tone(360, 244);
  }

  function objective() {
    if (aquaRoom()) return aquaGoal();
    if (room === 'home') return S.planned ? 'Meet at the telescope' : 'Choose a heist';
    if (room === 'lobby') return guard.suspect ? 'Act natural' : S.key ? 'Get upstairs' : 'Steal the key';
    if (room === 'aim') return 'Steal the creamer';
    if (room === 'race' || room === 'end') return 'Make your escape';
    if (!S.bow && who !== 0) return 'Distract the bellhop';
    if (!S.high) return 'Climb the balcony';
    if (!S.bow) return 'Distract the bellhop';
    return 'Cut the lights';
  }
  function guidance() {
    if (room === 'reef') return galleryHint();
    if (room === 'home')
      return S.planned
        ? 'Tap the telescope to leave, or explore the loft.'
        : 'Tap the desk for the hotel, or pick a window ticket.';
    if (room === 'lobby') {
      if (guard.suspect) return 'Hold Space or hold anywhere to act natural';
      if (who === 1 && !S.redirect && guard.distract <= 0)
        return 'Catherine  •  Tap the bellhop to demand his attention.';
      if (guard.distract > 0)
        return 'Bellhop distracted for ' + Math.ceil(guard.distract) + 's. Make your move!';
      return S.key
        ? 'Use the lift or the red stairs. Stay out of his gaze.'
        : 'Tap the key at reception. If spotted, hold to act natural.';
    }
    if (room === 'ball') {
      if (who === 1 && !S.bow) return 'Catherine  •  Tap the velvet stool to demand a bow.';
      if (who === 0 && !S.high) return 'Shwimp  •  Tap the stair railing to climb to the balcony.';
      if (!S.bow) return 'Select Catherine and take the velvet stool.';
      if (!S.high) return 'Select Shwimp and climb the stair rail.';
      return who === 2
        ? 'Serena  •  Tap the switch on the right to kill the lights.'
        : 'Select Serena to switch off the lights.';
    }
  }
  function choose(i) {
    if (!cats[i] || room === 'aim' || room === 'grab' || (guard?.suspect && room === 'lobby')) return;
    if (who !== i) {
      halt(active());
      action = null;
      who = i;
      msg = null;
      tone([620, 410, 825][i], [830, 520, 690][i], 0.24, 0.25, 'triangle');
    }
  }
  function distract(sec, x) {
    Object.assign(guard, { distract: sec, look: x, blind: 0, suspect: false, heat: 0, progress: 0 });
  }
  // Cat-foot coordinates. The outline follows the furniture and keeps a margin
  // for rounding corners. Both input methods use this same walkable floor.
  const floors = {
    reef: [
      [69, 431],
      [238, 365],
      [627, 342],
      [1027, 365],
      [1211, 416],
      [1202, 640],
      [74, 640],
    ],
    home: [
      [137, 555],
      [229, 513],
      [466, 496],
      [496, 361],
      [702, 333],
      [883, 340],
      [899, 498],
      [977, 559],
      [1114, 575],
      [1107, 632],
      [739, 646],
      [267, 645],
      [139, 598],
    ],
    lobby: [
      [196, 414],
      [398, 384],
      [449, 318],
      [721, 285],
      [882, 318],
      [955, 412],
      [1146, 420],
      [1158, 535],
      [973, 567],
      [938, 639],
      [210, 642],
      [196, 591],
    ],
    ball: [
      [115, 544],
      [267, 546],
      [288, 413],
      [435, 352],
      [479, 359],
      [482, 493],
      [533, 550],
      [747, 550],
      [807, 501],
      [824, 364],
      [931, 362],
      [1076, 431],
      [1090, 620],
      [862, 630],
      [139, 638],
    ],
  };
  const boxFoot = [
    [486, 486],
    [591, 450],
    [722, 461],
    [788, 507],
    [766, 570],
    [677, 600],
    [516, 597],
    [482, 558],
  ];
  const boundaries = () => (room === 'home' ? [floors.home, boxFoot] : [floors[room]]);
  const unit = (v) => clamp(v, 0, 1),
    ease = (v) => unit(v) ** 2 * (3 - 2 * unit(v));
  const mix = (a, b, u) => a + (b - a) * u;
  const between = (a, b, u) => pos(mix(a.x, b.x, u), mix(a.y, b.y, u));
  const approach = (v, target, k) => v + clamp(target - v, -k, k);
  function inside(p, outline) {
    let ok = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const [x, y] = outline[i],
        [u, v] = outline[j];
      if (y > p.y !== v > p.y && p.x < x + ((p.y - y) * (u - x)) / (v - y)) ok = !ok;
    }
    return ok;
  }
  function project(p, poly) {
    let best,
      d = Infinity;
    for (let i = 0; i < poly.length; i++) {
      const [x, y] = poly[i],
        [xx, yy] = poly[(i + 1) % poly.length],
        dx = xx - x,
        dy = yy - y;
      const u = unit(((p.x - x) * dx + (p.y - y) * dy) / (dx * dx + dy * dy));
      const q = pos(x + u * dx, y + u * dy),
        len = dist(p, q);
      if (len < d) {
        d = len;
        best = q;
      }
    }
    return best;
  }
  function floor(x, y) {
    let p = pos(x, y);
    if (!inside(p, floors[room])) p = project(p, floors[room]);
    if (room === 'home' && inside(p, boxFoot)) p = project(p, boxFoot);
    return p;
  }
  // Cut a sight line into intervals at every wall crossing. Testing their
  // midpoints also allows paths that run exactly along an edge.
  function clear(a, b) {
    const edges = boundaries(),
      dx = b.x - a.x,
      dy = b.y - a.y,
      marks = [0, 1];
    for (const poly of edges)
      for (let i = 0; i < poly.length; i++) {
        const [x, y] = poly[i],
          [u, v] = poly[(i + 1) % poly.length],
          ex = u - x,
          ey = v - y,
          k = dx * ey - dy * ex;
        if (Math.abs(k) < 1e-7) continue;
        const f = ((x - a.x) * ey - (y - a.y) * ex) / k,
          h = ((x - a.x) * dy - (y - a.y) * dx) / k;
        if (f > 0 && f < 1 && h >= -1e-7 && h <= 1.0000001) marks.push(f);
      }
    marks.sort((x, y) => x - y);
    for (let i = 1; i < marks.length; i++) {
      const p = between(a, b, (marks[i - 1] + marks[i]) / 2);
      if (dist(p, floor(p.x, p.y)) > 0.01) return false;
    }
    return true;
  }
  function pathTo(start, goal) {
    if (clear(start, goal)) return [goal];
    const nodes = [
      start,
      goal,
      ...boundaries()
        .flat()
        .map(([x, y]) => pos(x, y)),
    ];
    const cost = nodes.map(() => Infinity),
      prev = [],
      seen = [];
    cost[0] = 0;
    for (;;) {
      let j = -1;
      for (let i = 0; i < nodes.length; i++) if (!seen[i] && (j < 0 || cost[i] < cost[j])) j = i;
      if (j < 0 || !isFinite(cost[j])) return [];
      if (j === 1) break;
      seen[j] = true;
      for (let i = 1; i < nodes.length; i++) {
        const d = cost[j] + dist(nodes[j], nodes[i]);
        if (!seen[i] && d < cost[i] && clear(nodes[j], nodes[i])) {
          cost[i] = d;
          prev[i] = j;
        }
      }
    }
    const points = [goal];
    for (let i = prev[1]; i; i = prev[i]) points.unshift(nodes[i]);
    points.unshift(start);
    const path = [];
    for (let i = 1; i < points.length - 1; i++) {
      const a = points[i - 1],
        b = points[i],
        d = points[i + 1];
      const radius = Math.min(23, dist(a, b) * 0.4, dist(b, d) * 0.4);
      if (radius < 0.01) continue;
      const l = between(b, a, radius / dist(a, b)),
        r = between(b, d, radius / dist(b, d));
      for (let u = 0; u <= 1; u += 0.25) path.push(between(between(l, b, u), between(b, r, u), u));
    }
    return [...path, goal];
  }
  function halt(a) {
    a.speed = a.vx = a.vy = 0;
    a.route = [];
    a.walk = 0;
  }
  function startHop(a, legs) {
    halt(a);
    a.hops = legs.map(([x, y, duration, height]) => ({ x, y, duration, height }));
    a.air = 0;
  }
  function dismount(a) {
    if (room !== 'home' || a.left) return;
    a.left = true;
    startHop(a, [
      [
        [476, 600, 0.4, 71],
        [252, 537, 0.35, 38],
        [854, 474, 0.46, 48],
      ][a.i],
    ]);
  }
  function walk(x, y, spot) {
    const a = active();
    if (a.fixed) return flash('Select ' + names[!S.bow ? 1 : !S.high ? 0 : 2] + ' to continue.');
    dismount(a);
    const start = a.hops?.at(-1) || floor(a.x, a.y);
    a.route = pathTo(start, floor(x, y));
    action = spot;
    msg = null;
    if (spot) tone(635, 810, 0.1, 0.13);
  }
  function park(x, y, face) {
    const a = active();
    startHop(
      a,
      a.i === 0
        ? [
            [95, 451, 0.3, 45],
            [199, 263, 0.4, 41],
            [350, 184, 0.3, 32],
            [x, y, 0.38, 27],
          ]
        : [[x, y, 0.32, 43]]
    );
    a.fixed = true;
    a.landingFace = face;
  }
  function motionTick(a, dt) {
    a.walk = 0;
    if (!a.hops?.length) return;
    const p = a.hops[0];
    a.air += dt;
    if (Math.abs(a.x - p.x) > 22) a.face = Math.sign(p.x - a.x);
    if (a.air >= p.duration) {
      a.air -= p.duration;
      a.x = p.x;
      a.y = p.y;
      a.hops.shift();
      a.lastStep = t;
      if (!a.hops.length && a.fixed) a.face = a.landingFace;
    }
  }
  const depthScale = (y) => clamp(0.75 + y / 1800, 0.86, 1.12);
  function advance(dt) {
    const a = active();
    if (a.fixed || a.hops?.length) return;
    const axis = (k, j) => Number(!!keys[k] || !!keys[j]);
    const dx = axis('arrowright', 'd') - axis('arrowleft', 'a'),
      dy = axis('arrowdown', 's') - axis('arrowup', 'w');
    const old = pos(a.x, a.y),
      speed = [247, 234, 255][a.i] * depthScale(a.y);
    let arrived = false;
    if (dx || dy) {
      dismount(a);
      a.route = [];
      action = null;
      if (a.hops?.length) return;
    }
    if (a.route.length) {
      let remaining = dist(a, a.route[0]);
      for (let j = 1; j < a.route.length; j++) remaining += dist(a.route[j - 1], a.route[j]);
      a.speed = approach(a.speed, Math.min(speed, Math.sqrt(2 * 1240 * remaining)), dt * 1480);
      let budget = a.speed * dt;
      while (a.route.length) {
        const p = a.route[0],
          d = dist(a, p);
        if (d > budget) {
          Object.assign(a, between(a, p, budget / d));
          break;
        }
        a.x = p.x;
        a.y = p.y;
        budget -= d;
        a.route.shift();
      }
      arrived = !a.route.length;
      a.vx = a.vy = 0;
    } else if (dx || dy || a.vx || a.vy) {
      const k = speed / (Math.hypot(dx, dy) || 1);
      a.vx = approach(a.vx, dx * k, dt * (dx ? 1670 : 2650));
      a.vy = approach(a.vy, dy * k, dt * (dy ? 1670 : 2650));
      const p = floor(a.x + a.vx * dt, a.y + a.vy * dt);
      a.x = p.x;
      a.y = p.y;
      a.speed = dist(old, p) / Math.max(0.001, dt);
    }
    const moved = dist(old, a);
    if (moved > 0.02) {
      const horizontal = (a.x - old.x) / moved;
      // Commit a reversal only once a few pixels agree on the direction.
      // This keeps nearly vertical paths and small glances off walls stable.
      const intent = dx || dy ? dx : Math.abs(horizontal) > 0.28 ? horizontal : 0;
      if (intent * a.face < 0) {
        a.turn += Math.abs(intent) * moved;
        if (a.turn >= 5) {
          a.face *= -1;
          a.turn = 0;
        }
      } else a.turn = 0;
      a.across = mix(a.across, Math.abs(horizontal), unit(dt * 12));
      a.phase = (a.phase + moved / ([99, 111, 90][a.i] * depthScale(a.y))) % 1;
      a.walk = moved / Math.max(0.001, dt);
      a.lastStep = t;
    }
    if (arrived) {
      a.speed = 0;
      if (action) {
        const s = action;
        action = null;
        s.run();
      }
    }
  }

  function watch(dt) {
    const g = guard,
      a = active();
    if (g.suspect) {
      if (hold || keys[' ']) g.progress += dt;
      else {
        g.progress = Math.max(0, g.progress - dt * 0.8);
        if (!g.practice) g.heat += dt * (opt.relax ? 0.78 : 1);
      }
      if (g.progress >= 0.74) {
        g.dir *= -1;
        g.suspect = false;
        g.blind = g.practice ? 1.6 : 3.6;
        g.practice = false;
        g.heat = g.progress = 0;
        S.bluffs++;
        hold = false;
        chime(659, 880);
        burst(a.x, a.y - 88);
        flash('“Just a cat.”  •  Go while he looks away!', 2);
      } else if (g.heat > 2.4) {
        S.caught++;
        S.key = false;
        g.suspect = false;
        g.blind = 3;
        g.progress = g.heat = 0;
        halt(a);
        const hops = [],
          from = pos(a.x, a.y),
          to = pos(218, 538),
          n = Math.ceil(dist(from, to) / 230);
        for (let i = 1; i <= n; i++) {
          const p = between(from, to, i / n);
          hops.push([p.x, p.y, 0.31, 39]);
        }
        startHop(a, hops);
        action = null;
        oops();
        flash('Busted! Back by the bags. Try the bell or hold sooner.', 3);
      }
      return;
    }
    g.blind -= dt;
    if (g.distract > 0) {
      g.distract -= dt;
      const stopX = clamp(g.look, 435, 897);
      g.x += clamp(stopX - g.x, -dt * 151, dt * 151);
      g.dir = g.look > g.x ? 1 : -1;
      if (g.distract <= 0) {
        g.dir = g.x > 654 ? -1 : 1;
        g.blind = 0.6;
      }
      return;
    }
    g.pause -= dt;
    if (g.pause < 0) {
      g.x += dt * 119 * g.dir;
      if (g.x < 415 || g.x > 914) {
        g.x = clamp(g.x, 415, 914);
        g.dir = g.x === 415 ? 1 : -1;
        g.pause = 0.6;
      }
    }
    const dx = (a.x - g.x) * g.dir,
      dy = a.y - g.y;
    if (
      g.blind <= 0 &&
      ((dx > 0 && dx < 375 && dy > -0.34 * dx - 25 && dy < 0.63 * dx + 26) || Math.hypot(dx, dy) < 66)
    ) {
      g.suspect = true;
      g.progress = g.heat = 0;
      hold = false;
      msg = null;
      tone(420, 960, 0.22, 0.32, 'triangle');
    }
  }

  const lanes = [425, 540, 653];
  function steer(lane) {
    const r = race;
    lane = clamp(lane, 0, 2);
    if (r.lane !== lane) tone(300 + lane * 80, 197, 0.17, 0.19, 'triangle');
    r.lane = lane;
  }
  function chase(dt) {
    const r = race;
    r.time += dt;
    r.shake -= dt;
    const speed = 334 + Math.min(154, r.time * 6);
    r.offset = (r.offset || 0) + speed * dt;
    // Brake before the centre of a lane without overshooting it.
    const gap = lanes[r.lane] - r.y;
    r.v = approach(r.v || 0, Math.sign(gap) * Math.min(705, Math.sqrt(2 * 8100 * Math.abs(gap))), dt * 8100);
    if (Math.abs(r.v * dt) >= Math.abs(gap) && r.v * gap >= 0) {
      r.y = lanes[r.lane];
      r.v = 0;
    } else r.y += r.v * dt;
    if (r.round < 15 && r.time >= r.next) {
      let n = r.round++,
        blocked = Math.floor(Math.random() * 3),
        safe = (blocked + (Math.random() < 0.5 ? 1 : 2)) % 3;
      if (n === 0) (blocked = 1), (safe = 0);
      for (let i = 0; i < 3; i++)
        if (i === safe || i === blocked || (n >= 5 && n % 3 !== 1))
          r.items.push({ x: 1354, y: lanes[i], cake: i === safe });
      r.next += 1.72 - 0.035 * n;
    }
    for (let p of r.items) {
      // Resolve each row once at the front wheels, so swerving after a pickup is safe.
      const before = p.x;
      p.x -= speed * dt;
      if (before > 286 && p.x <= 286 && p.y === lanes[clamp(Math.round((r.y - 425) / 115), 0, 2)]) {
        p.hit = true;
        if (p.cake) {
          r.cakes++;
          chime(880, 1175);
          burst(p.x, p.y - 53, '#ff96ab');
        } else {
          S.crashes++;
          r.hits++;
          r.shake = 0.42;
          oops();
          burst(p.x, p.y - 56, red, 21);
          if (r.hits >= 3) {
            music.playbackRate = 1;
            card(
              'crash',
              'The hotel kitchen',
              'A short pastry break',
              '<p>“The brakes,” said Serena, “were an optional extra.”</p><p>Tap the lane with cake to dodge the crates. Your creamer is safe.</p>',
              button('retry', 'Retry getaway', true)
            );
            return;
          }
        }
      }
    }
    r.items = r.items.filter((p) => !p.hit && p.x > -65);
    if (r.round === 15 && !r.items.length) {
      r.exit = (r.exit || 0) + dt * 620;
      if (r.exit > 1260) finish();
    }
  }
  const windowSize = () => Math.min(0.265, 0.163 + S.miss * 0.035);
  function needle() {
    return 0.5 + 0.47 * Math.sin(local * 2.47 - 1.5708);
  }
  function leap() {
    if (room !== 'aim' || local < 0.18) return;
    if (Math.abs(needle() - 0.5) < windowSize()) {
      room = 'grab';
      local = 0;
      win();
      msg = null;
    } else {
      oops();
      S.miss++;
      who = 2;
      room = 'ball';
      local = 0;
      flash('Too far off! Cut the lights and try again.', 3);
    }
  }
  function interact() {
    const a = active(),
      s = spots()
        .filter((p) => Math.hypot(a.x - p.tx, a.y - p.ty) < 111)
        .sort((p, q) => Math.hypot(a.x - p.tx, a.y - p.ty) - Math.hypot(a.x - q.tx, a.y - q.ty))[0];
    if (a.fixed) return flash('In position. Switch cats with the portraits.');
    if (a.hops?.length) return;
    if (s) {
      action = null;
      halt(a);
      s.run();
    } else flash('Walk closer to a star or tap it to interact.');
  }
  function pick(x, y) {
    return spots()
      .filter((s) => Math.hypot(x - s.x, y - s.y) < s.r)
      .sort((a, b) => dist(a, { x, y }) - dist(b, { x, y }))[0];
  }
  function coords(e) {
    const b = stage.getBoundingClientRect();
    return { x: ((e.clientX - b.left) * W) / b.width, y: ((e.clientY - b.top) * H) / b.height };
  }
  function useMouse() {
    S.mouse = false;
    chime(1340, 1140, 1610, 1540);
    distract(10, 1002);
    flash('Serena  •  He’s going to be busy for a while.');
  }
  function click(e) {
    if (modal) return;
    audio();
    const { x, y } = coords(e);
    pointer = { x, y, down: true, touch: e.pointerType === 'touch' };
    if (x > 1202 && y < 86) return options();
    if (operaGuide[room]) return operaClick(x, y);
    if (railGuide[room]) return railClick(x, y);
    if (room === 'parlor' || room === 'flood') {
      pointer.horn = room === 'flood' && x < 285 && y > 603;
      return aquaClick(x, y);
    }
    if (room === 'reef' && Math.hypot(x - 636, y - 151) < 89) return botherOtto();
    if (room === 'reef' && A.count < 3 && x > 1004 && Math.abs(y - 597) < 39) return jumpWave();
    if (room === 'race') return steer(y < 482 ? 0 : y < 597 ? 1 : 2);
    if (room === 'aim') return leap();
    if (room === 'grab') return;
    if (room === 'lobby' && guard.suspect) {
      hold = true;
      return;
    }
    if (y < 100 && x < 281) return choose(clamp(Math.floor((x - 10) / 89), 0, 2));
    if (room === 'lobby' && S.mouse && x < 232 && y > 99 && y < 162) {
      return useMouse();
    }
    const s = pick(x, y);
    if (s?.id === 'lady') return s.run();
    if (s) return walk(s.tx, s.ty, s);
    const a = cats.find((k) => Math.abs(k.x - x) < 54 && y < k.y && y > k.y - 112 && k.i !== who);
    if (a) return choose(a.i);
    walk(x, y);
  }
  stage.addEventListener('pointerdown', click);
  stage.addEventListener('pointermove', (e) => {
    if (modal) return;
    Object.assign(pointer, coords(e));
    if (room === 'wings' && pointer.down) operaClick(pointer.x, pointer.y);
    if (room === 'flood' && pointer.down && !pointer.horn) aquaClick(pointer.x, pointer.y);
    if (room === 'race' && pointer.down) steer(pointer.y < 482 ? 0 : pointer.y < 597 ? 1 : 2);
  });
  window.addEventListener('pointerup', () => {
    hold = false;
    pointer.down = false;
  });
  window.addEventListener('pointercancel', () => {
    hold = false;
    pointer.down = false;
  });
  window.addEventListener('blur', () => {
    stop();
    if (!modal) options();
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    delete keys[k];
    if (room === 'flood' && ['a', 'd', 'arrowleft', 'arrowright'].includes(k))
      A.goal = clamp(A.ship + A.v * 0.065, 125, 1155);
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (modal) {
      if (k === 'escape' && !e.repeat) {
        e.preventDefault();
        if (modal === 'options' || modal === 'restart') command('resume');
        else if (modal === 'expressTicket' || modal === 'program' || modal === 'ticket')
          overlay.querySelector('button:last-child')?.click();
      } else if (k === 'enter' && !e.repeat && e.target === document.body) {
        e.preventDefault();
        overlay.querySelector('.primary')?.click();
      }
      return;
    }
    if (['arrowup', 'arrowdown', ' ', 'arrowleft', 'arrowright', 'escape'].includes(k)) e.preventDefault();
    if (e.repeat || e.altKey || e.metaKey || e.ctrlKey) return;
    keys[k] = true;
    audio();
    if (k === 'escape') return options();
    if (operaGuide[room]) return operaKey(k);
    if (railGuide[room]) return railKey(k);
    if (room === 'parlor' || room === 'flood') return aquaKey(k);
    if (room === 'race') {
      if (['w', 'arrowup', 'arrowleft', 'a'].includes(k)) steer(race.lane - 1);
      if (['s', 'arrowdown', 'arrowright', 'd'].includes(k)) steer(race.lane + 1);
      return;
    }
    if (room === 'aim') {
      if (k === ' ') leap();
      return;
    }
    if (room === 'grab' || (room === 'lobby' && guard.suspect)) return;
    if (['1', '2', '3'].includes(k)) choose(+k - 1);
    if (k === ' ' && room === 'reef' && A.strike && !A.strike.hit) return jumpWave();
    if (k === 'm' && room === 'lobby' && S.mouse) return useMouse();
    if (k === ' ') interact();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
      if (!modal) options();
      music.pause();
    } else if (!modal) audio();
  });
  function step(dt) {
    local += dt;
    for (const a of cats) motionTick(a, dt);
    if (operaGuide[room]) operaStep(dt);
    else if (railGuide[room]) railStep(dt);
    else if (aquaRoom()) aquaStep(dt);
    else if (room === 'race') chase(dt);
    else if (room === 'grab') {
      if (local > 0.52 && !S.stole) {
        S.stole = true;
        burst(652, 370, cream, 27);
      }
      if (local > 1.44) raceBrief();
    } else if (room === 'aim') {
      if (local > 8) leapMiss();
    } else if (room === 'home' || room === 'ball' || room === 'lobby') {
      if (room === 'lobby') {
        const start = guard.x;
        watch(opt.relax && !guard.suspect ? dt * 0.78 : dt);
        const delta = Math.abs(guard.x - start);
        guard.moving = delta > 0.005;
        guard.stride = ((guard.stride || 0) + delta / 140) % 1;
      }
      if (!(room === 'lobby' && guard.suspect)) advance(dt);
    }
  }
  function leapMiss() {
    S.miss++;
    room = 'ball';
    who = 2;
    local = 0;
    oops();
    flash('The lights came back! Try the switch again.');
  }
  // Illustrations are drawn on a Phaser CanvasTexture at a fixed design resolution.
  function rect(x, y, w, h, color, r = 0, border = null, lw = 2) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = color;
    c.fill();
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = lw;
      c.stroke();
    }
  }
  function oval(x, y, w, h, color, border = null, lw = 2) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = lw;
      c.stroke();
    }
  }
  function label(s, x, y, sz = 23, color = cream, align = 'center', font = 'Georgia', max = 1250) {
    c.font = 'bold ' + sz + 'px ' + font;
    c.textBaseline = 'middle';
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(s, x, y, max);
  }
  function pill(s, x, y, size = 21, border = gold, fill = '#071528ed') {
    c.font = 'bold ' + size + 'px Georgia';
    let w = c.measureText(s).width + 36;
    x = clamp(x, w / 2 + 6, W - w / 2 - 6);
    rect(x - w / 2, y - 19, w, 40, fill, 16, border, 1.7);
    label(s, x, y + 2, size);
  }
  function star(x, y, size, col = gold) {
    c.save();
    c.translate(x, y);
    c.fillStyle = col;
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      let q = (k * Math.PI) / 4,
        r = k % 2 ? 0.28 * size : size;
      c.lineTo(Math.cos(q) * r, Math.sin(q) * r);
    }
    c.closePath();
    c.fill();
    c.restore();
  }
  function sprite(image, f, x, y, h, face = 1, w = (h * f[2]) / f[3]) {
    c.save();
    c.translate(x, y);
    c.scale(face, 1);
    c.drawImage(image, ...f, -w / 2, -h, w, h);
    c.restore();
  }
  function obj(n, x, y, h, dir = 1) {
    sprite(bg.things, things[n], x, y, h, dir);
  }
  function ring(x, y, r) {
    oval(x, y, r, r * 0.26, '#f8c32346', '#ffe882', 3);
    oval(x, y, r - 5, r * 0.22, '#0000', '#ffeac4', 1);
  }
  // Local coordinates in the walking column of the original cat atlas. Keep
  // the inked heads, torsos, accessories and tails on their own rigid layers.
  const rigs = [
    {
      base: 320,
      center: 1244,
      hip: [1178, 192],
      chest: [1276, 214],
      size: 0.351,
      fur: '#99502a',
      shade: '#713518',
      paw: '#ffedce',
      body: 'M1152 227 L1156 190 L1175 156 L1232 134 L1278 16 H1492 V239 H1323 L1293 226 L1263 245 L1215 260 L1173 237 Z',
      tail: 'M1098 9 H1241 V145 L1190 177 L1154 182 H1098Z',
      pivot: [1170, 161],
    },
    {
      base: 674,
      center: 1252,
      hip: [1189, 542],
      chest: [1323, 530],
      size: 0.39,
      fur: '#888384',
      shade: '#575560',
      paw: '#fae6ca',
      body: 'M1149 556 L1160 520 L1199 482 L1278 478 L1287 341 H1498 V581 H1370 L1338 557 L1301 569 L1260 563 L1221 556 L1191 575Z',
      tail: 'M1100 366 H1210 L1199 502 L1155 520 L1100 500Z',
      pivot: [1181, 493],
    },
    {
      base: 1004,
      center: 1250,
      hip: [1180, 891],
      chest: [1294, 885],
      size: 0.339,
      fur: '#a9a2a2',
      shade: '#79737b',
      paw: '#ffedd2',
      body: 'M1145 905 L1157 871 L1195 823 L1266 810 L1278 697 H1480 V925 H1344 L1307 902 L1283 930 L1225 915 L1189 936Z',
      tail: 'M1110 700 H1233 L1217 841 L1155 862 H1105 Z',
      pivot: [1192, 835],
    },
  ];
  for (const rig of rigs) {
    rig.body = new Path2D(rig.body);
    rig.tail = new Path2D(rig.tail);
  }
  const tau = 2 * Math.PI;
  function inkLine(path, width, color) {
    c.strokeStyle = color;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = width;
    c.stroke(path);
  }
  // A foot remains in contact for half a stride. The return stroke lifts
  // the paw and flexes the wrist. Opposite diagonals trot in pairs.
  function footStep(phase) {
    const f = (phase + 1) % 1;
    if (f < 0.5) return [1 - 4 * f, 0];
    return [-Math.cos(f * tau - Math.PI), Math.sin(f * tau - Math.PI)];
  }
  function leg(r, front, far, phase, amount, bob, flight) {
    const [root, joint] = front ? r.chest : r.hip;
    const [swing, up] = footStep(phase + (front ? 0.54 : 0) + (far ? 0.5 : 0));
    const spread = amount * 69 * swing + (front ? 1 : -1) * flight * 56;
    const x = root + spread + (far ? 21 : -7) + (front ? 4 : -12);
    const y = r.base - 18 - (far ? 6 : 0) - amount * up * 43 - flight * 29;
    const kneeX = mix(root, x, 0.45) + (front ? -14 : 15),
      kneeY = mix(joint + bob, y, 0.45);
    const ankleX = x - (front ? 1 : 9) - up * amount * 14,
      ankleY = y - 17;
    const line = new Path2D();
    line.moveTo(root, joint + bob);
    line.quadraticCurveTo(kneeX + (front ? -12 : 18), kneeY - 4, kneeX, kneeY);
    line.bezierCurveTo(kneeX + (front ? 9 : -26), kneeY + 20, ankleX, ankleY - 13, x, y);
    const color = far ? r.shade : r.fur;
    const thick = front ? 31 : 39;
    inkLine(line, thick + 7, '#1b0d10');
    inkLine(line, thick, color);
    const sock = new Path2D();
    sock.moveTo(x, y);
    sock.lineTo(x - 2, y - (front ? 8 : 12));
    inkLine(sock, thick + 6, '#1b1012');
    inkLine(sock, thick - 1, far ? '#d6b997' : r.paw);
    oval(x + 6, y + 3, 22, 11, far ? '#e1c7a9' : r.paw, '#1b1012', 3.7);
    oval(x + 1, y - 3, 14, 9, far ? '#d6b997' : r.paw);
    if (!far) {
      const toe = new Path2D();
      toe.moveTo(x + 14, y + 1);
      toe.quadraticCurveTo(x + 20, y + 6, x + 17, y + 13);
      inkLine(toe, 2.2, '#4c2f27');
    }
  }
  function gait(a, x, y, scale, amount, flight = 0, tilt = 0) {
    const r = rigs[a.i],
      phi = a.phase,
      sz = r.size * scale;
    const bob = -8 * amount * Math.cos(phi * tau * 2) + 3 * Math.sin(t * 3 + a.i) + 8 * flight;
    c.save();
    c.translate(x, y);
    c.scale(sz * a.face, sz);
    c.rotate(tilt * a.face);
    c.translate(-r.center, -r.base);
    function layer(path) {
      c.save();
      c.clip(path);
      const f = catFrames[3 * a.i + 2];
      c.drawImage(bg.cats, ...f, ...f);
      c.restore();
    }
    c.save();
    c.translate(0, bob);
    const [px, py] = r.pivot;
    c.translate(px, py);
    c.rotate(-0.12 * Math.sin(t * 3.4 + a.i) - 0.075 * amount * Math.sin(phi * tau) + flight * -0.48);
    c.translate(-px, -py);
    layer(r.tail);
    c.restore();
    for (const far of [true, false])
      for (const front of [false, true]) leg(r, front, far, phi, amount, bob, flight);
    c.save();
    c.translate(0, bob);
    // The hindquarter and lower rib cage join the original coat above the paws.
    const belly = new Path2D();
    const [hx, hy] = r.hip,
      [sx, sy] = r.chest;
    belly.moveTo(hx - 19, hy + 14);
    belly.bezierCurveTo(hx - 19, hy - 34, sx + 2, sy - 26, sx + 15, sy + 12);
    belly.quadraticCurveTo(sx - 5, sy + 32, hx - 19, hy + 14);
    c.fillStyle = r.fur;
    c.fill(belly);
    layer(r.body);
    c.restore();
    c.restore();
  }
  function drawCat(a) {
    let { x, y, i, face } = a;
    let flight = 0,
      tilt = 0,
      special = false;
    const box = room === 'home' && i === 0 && !a.left;
    const alert = room === 'lobby' && guard.suspect && i === who;
    let ground = y;
    if (a.hops?.length) {
      const p = a.hops[0],
        u = unit(a.air / p.duration),
        q = ease(u);
      x = mix(x, p.x, q);
      ground = mix(y, p.y, q);
      flight = 4 * u * (1 - u);
      y = ground - flight * p.height;
      tilt = clamp((p.y - a.y) * 0.001, -0.21, 0.21) * flight + (2 * u - 1) * 0.39 * flight;
      special = true;
    }
    if (room === 'grab' && i === 0) {
      const u = unit(local / 0.55),
        v = unit((local - 0.55) / 0.89);
      x = mix(x, 650, u) + 810 * v * v;
      ground = mix(y, 414, u) + 191 * ease(v * 1.9);
      flight = 4 * u * (1 - u) + Math.sin(Math.PI * unit(v * 1.9));
      y = ground - flight * (u < 1 ? 85 : 55);
      tilt = flight * 0.28;
      special = true;
    }
    const scale = depthScale(ground);
    if (!box) {
      oval(x, ground, scale * (52 - 14 * flight), scale * 11, '#06102e61');
      if (i === who && room !== 'grab') ring(x, ground, 61 * scale);
    }
    const waiting = (room === 'home' && !a.left) || (a.fixed && !special);
    const perched = i === 0 && a.fixed && !special;
    const move = a.gaitAmount;
    if (special || (!waiting && !alert && a.lastStep > 0)) {
      gait(a, x, y, scale, move, flight, tilt);
    } else {
      const h = [128, 151, 110][i] * scale * (perched ? 0.61 : 1);
      if (box) y = 557;
      c.save();
      if (box) {
        c.beginPath();
        c.rect(0, 0, W, 515);
        c.clip();
      }
      if (alert && guard.progress > 0) {
        const f = guard.progress / 0.74;
        c.translate(x, y);
        c.rotate(Math.sin(f * tau) * 0.048);
        c.translate(-x, -y);
        star(x + 43, y - h, 13 + Math.sin(t * 16) * 5);
        star(x - 51, y - h * 0.5, 9, cream);
      }
      sprite(bg.cats, catFrames[i * 3 + (perched ? 1 : 0)], x, y, h + 1.3 * Math.sin(3 * t + i), face);
      c.restore();
    }
    if (box && who === 0) star(624, 400, 11);
    if (room === 'grab' && S.stole && i === 0) obj(3, x + 46, y - 13, 56);
  }

  // The uniform stays rigid above the belt. The bent knee absorbs the lift
  // of each returning shoe. Both legs use distance along the patrol route.
  function bellhop(x, y, dir, phase, walking, scale) {
    c.save();
    c.translate(x, y);
    c.scale(-dir * scale, scale);
    const bob = walking ? -2 * Math.cos(phase * tau * 2) : 1.1 * Math.sin(t * 2.4);
    for (const far of [true, false]) {
      const [step, lift] = footStep(phase + (far ? 0.5 : 0)),
        up = walking ? lift : 0;
      const hip = far ? -7 : 7,
        heel = (walking ? -step * 35 : 0) + hip,
        sole = -7 - 21 * up;
      const knee = (hip + heel) * 0.5 - 5 - up * 18;
      const pant = new Path2D();
      pant.moveTo(hip, -110 + bob);
      pant.lineTo(knee, -57 + bob - up * 13);
      pant.lineTo(heel, sole - 6);
      inkLine(pant, 20, '#160b15');
      inkLine(pant, 15.3, far ? '#640c17' : '#861026');
      if (!far) inkLine(pant, 2, '#efa74c');
      c.save();
      c.translate(heel, sole);
      c.rotate(up * -0.29);
      const shoe = new Path2D('M-31 2 Q-28 -3 -13 -4 L-6 -9 H7 L9 4 H2 L-1 2 Q-14 9 -31 5Z');
      c.fillStyle = '#140f13';
      c.fill(shoe);
      inkLine(shoe, 1.9, '#09060a');
      inkLine(new Path2D('M-24 1 Q-15 -1 -9 -2'), 1.3, '#936b48');
      c.restore();
    }
    c.drawImage(bg.things, 692, 1, 129, 216, -50, -281 + bob, 109, 183);
    c.restore();
  }
  function drawGuard() {
    let { x, y, dir, suspect, blind, distract } = guard;
    const lobby = room === 'lobby',
      summoned = !lobby && S.bow;
    const bowAge = summoned ? t - guard.bowTime : 0;
    const f = ease(bowAge / 0.65);
    if (summoned) {
      x -= 77 * f;
      y += 107 * f;
    }
    const bow = lobby ? suspect || (distract > 0 && Math.abs(guard.look - x) < 116) : bowAge > 0.58;
    const walking = lobby ? guard.moving : summoned && bowAge < 0.6;
    const scale = lobby ? 1 : mix(0.79, 0.9, f);
    oval(x, y, 56 * scale, 12 * scale, '#060e2969');
    if (bow) {
      obj(2, x - 35 * dir * scale, y, (232 + Math.sin(t * 3.5) * 1.4) * scale, -dir);
    } else bellhop(x, y, dir, lobby ? guard.stride || 0 : f * 0.93, walking, scale);
    if (lobby && (suspect || distract > 0 || blind > 0)) {
      const s = suspect ? '?' : distract > 0 ? '♪' : '…';
      oval(x, y - (bow ? 254 : 306), 23, 23, ink, gold);
      label(s, x, y - (bow ? 253 : 305), 33, gold);
    }
  }

  function gaze() {
    const g = guard;
    if (g.distract > 0 || g.blind > 0) return;
    const { x, y, dir } = g;
    c.save();
    c.translate(x, y);
    c.scale(dir, 1);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(375, -152);
    c.quadraticCurveTo(430, 53, 375, 262);
    c.closePath();
    c.fillStyle = g.suspect ? '#ff76325c' : '#ffd95150';
    c.fill();
    c.strokeStyle = '#fff19cce';
    c.lineWidth = 2;
    c.stroke();
    c.restore();
  }

  function hud() {
    const run = room === 'race' || room === 'end' || room === 'parlor' || room === 'flood';
    if (!run && S.loot.length) {
      rect(298, 32, 86, 36, ink, 14, gold, 1);
      fish(321, 50);
      label(S.loot.length + '/3', 356, 51, 18, cream);
    }
    if (!run)
      for (let i = 0; i < 3; i++) {
        const x = 54 + i * 89,
          y = 51,
          sel = who === i;
        if (sel) {
          c.shadowColor = '#ffb81d';
          c.shadowBlur = 14;
        }
        oval(x, y, 39, 39, ink, sel ? '#fff2a2' : '#cd9852', sel ? 5 : 3);
        c.shadowBlur = 0;
        c.save();
        c.beginPath();
        c.arc(x, y, 36, 0, Math.PI * 2);
        c.clip();
        oval(x, y, 36, 36, sel ? '#eba742' : '#29515d');
        sprite(bg.cats, faces[i], x, y + 40, 77);
        c.restore();
        if (cats[i]?.fixed || (room === 'reef' && A.valves[i])) {
          oval(x + 25, 79, 12, 12, '#105335', gold);
          label('✓', x + 25, 80, 16, cream, 'center', 'Arial');
        }
        if (!modal && !pointer.touch && Math.hypot(pointer.x - x, pointer.y - y) < 40)
          pill(names[i], x, 119, 18);
      }
    let title = objective();
    rect(887, 20, 315, 58, ink, 9, gold, 2.5);
    rect(893, 26, 303, 46, '#0000', 5, '#a47237', 1);
    if (aquaRoom()) sea(room === 'flood' ? 2 : 1, 922, 63, room === 'flood' ? 30 : 22);
    else if (room === 'lobby') obj(4, 923, 65, 31);
    else if (room === 'home') star(921, 49, 15);
    else obj(3, 924, 66, 33);
    label(title, 1067, 50, 23, cream, 'center', 'Georgia', 236);
    oval(1240, 49, 27, 27, ink, gold, 2);
    for (let x of [1232, 1244]) rect(x, 39, 5, 20, cream, 1);
    if (room === 'lobby' && S.mouse && !guard.suspect) pill('M  ·  Wind-up mouse', 122, 129, 18);
  }
  function fish(x, y) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.3);
    c.beginPath();
    c.moveTo(-6, 0);
    c.lineTo(-16, -9);
    c.lineTo(-16, 9);
    c.closePath();
    c.fillStyle = gold;
    c.fill();
    oval(2, 0, 11, 7, gold);
    oval(7, -1, 1.8, 1.8, ink);
    c.restore();
  }
  function drawSpots() {
    let hovered, near;
    for (const s of spots()) {
      const { x, y, main } = s;
      const h = !pointer.touch && dist(pointer, s) < s.r;
      if (h) hovered = s;
      const d = Math.hypot(s.tx - active().x, s.ty - active().y);
      if (d < 111 && (!near || d < near.d)) near = { s, d };
      if (s.id === 'boxOffice') {
        pill('Royal Opera  ›', x, y, 19, '#ff9fb9');
        continue;
      }
      if (s.id === 'trainTicket') {
        pill('Midnight Express  ›', x, y, 19, '#ffcf7b');
        continue;
      }
      if (s.id === 'ticket') {
        pill('Aquarium  ›', x, y, 19, '#93f9ea');
        continue;
      }
      if (s.id === 'fish') {
        oval(x, y, 19, 19, '#0b1627bd', '#ffc963', 1);
        fish(x, y);
        star(x + 13, y - 9, 5 + Math.sin(t * 4) * 3, cream);
        continue;
      }
      if (s.id === 'prize' && !h) {
        star(614, 349, 9 + Math.sin(t * 4) * 4, cream);
        continue;
      }
      const k = main || h ? 19 : 12,
        yy = y + Math.sin(t * 3 + x) * 3;
      if (main) {
        oval(x, yy, k + 7 + Math.sin(t * 4) * 3, k + 7 + Math.sin(t * 4) * 3, '#ffcf4d36', '#ffe88e', 2);
      }
      oval(x, yy, k, k, main || h ? '#692315' : '#0c1935db', main || h ? '#ffdd64' : '#fff4d9', 2);
      star(x, yy, k * 0.76, main || h ? gold : cream);
    }
    if (hovered && !['boxOffice', 'ticket', 'trainTicket'].includes(hovered.id))
      pill(hovered.label, hovered.x, hovered.y - 49, 19);
    else if (
      !hovered &&
      near &&
      !active().fixed &&
      !active().hops?.length &&
      !active().route.length &&
      !msg &&
      local > 3
    )
      pill('Space  ·  ' + near.s.label, active().x, Math.min(626, active().y + 35), 18);
  }
  function progress(x, y, w, p, color) {
    rect(x, y, w, 14, '#050c19', 7, '#ffdfa4', 1);
    if (p > 0) rect(x + 3, y + 3, Math.max(2, (w - 6) * clamp(p, 0, 1)), 8, color, 4);
  }
  function drawRoom() {
    const lobby = room === 'lobby',
      aim = room === 'aim' || room === 'grab',
      ball = room === 'ball' || aim;
    if (room === 'reef') drawGallery();
    else c.drawImage(bg[aim ? 'ball' : room], 0, 0, W, H);
    if (lobby) {
      if (guard.distract > 0 && guard.look === 1002) {
        const mx = 1010 + 75 * Math.sin(t * 5),
          my = 503 + 20 * Math.cos(t * 5);
        oval(mx, my, 22, 12, '#efac39', ink);
        oval(mx + 10, my - 10, 7, 7, gold, ink);
        oval(mx + 13, my - 2, 2, 2, ink);
        oval(mx - 9, my + 10, 5, 5, ink);
        oval(mx + 10, my + 10, 5, 5, ink);
        oval(mx - 6, my - 14, 4, 4, gold, ink);
        oval(mx + 2, my - 14, 4, 4, gold, ink);
      }
      gaze();
      if (!S.key) obj(4, 207, 280, 55);
    }
    if (ball) {
      rect(1157, 510, 13, 46, ink, 5, gold);
      oval(1163, aim ? 551 : 515, 15, 14, '#c42822', '#542022', 3);
      if (!S.stole) obj(3, 650, 414, 78);
    }
    if (aim) {
      c.fillStyle = '#03142cad';
      c.fillRect(0, 0, W, H);
      if (!S.stole) {
        obj(3, 650, 414, 78);
        star(612, 351, 10 + Math.sin(t * 6) * 4, cream);
      }
    }
    const sprites = cats.map((a) => ({ y: a.y, draw: () => drawCat(a) }));
    if (lobby || ball) sprites.push({ y: guard.y, draw: drawGuard });
    sprites.sort((a, b) => a.y - b.y).forEach((z) => z.draw());
    if (room === 'reef') strikeArt();
    const alert = lobby && guard.suspect;
    if (!alert && !aim && !modal) drawSpots();
    if (active().route.length && !alert) {
      const p = active().route.at(-1);
      oval(p.x, p.y, 13, 6, '#fff5c266', cream, 2);
    }
    if (room === 'aim') {
      const x = 370,
        w = 540;
      rect(326, 507, 628, 161, ink, 18, gold, 3);
      const ready = Math.abs(needle() - 0.5) < windowSize();
      label(
        ready ? 'Pounce now!' : 'Pounce when the arrow is in the green',
        640,
        540,
        25,
        ready ? '#8bffcb' : cream
      );
      rect(x, 578, w, 29, '#a84033', 13);
      rect(640 - w * windowSize(), 578, w * windowSize() * 2, 29, '#57c899', 5);
      label('▼', x + w * needle(), 566, 28, ready ? '#95ffd6' : '#fff9de');
      label('SPACE   /   TAP TO JUMP', 640, 632, 19, cream, 'center', 'Arial');
      progress(x, 648, w, 1 - local / 8, gold);
    } else if (!aim) {
      if (alert) {
        let g = guard;
        rect(352, 571, 576, 77, ink, 19, gold);
        label(
          g.progress > 0 ? 'Looking innocent…' : g.practice ? 'Practice  •  He’s watching you!' : 'Suspicion',
          640,
          594,
          23
        );
        progress(
          398,
          615,
          484,
          g.progress > 0 ? g.progress / 0.74 : g.heat / 2.4,
          g.progress > 0 ? '#57deac' : red
        );
      }
      const text = msg && msg.until > t && !alert ? msg.text : guidance();
      pill(text, 640, 682, 22, alert ? '#ffb77a' : gold);
    }
    hud();
  }
  function drawRace() {
    const r = race;
    c.save();
    if (r.shake > 0) c.translate(Math.sin(t * 94) * 5, Math.cos(t * 107) * 5);
    const shift = (r.offset || 0) % W;
    c.drawImage(bg.kitchen, -shift, 0, W + 1, H);
    c.drawImage(bg.kitchen, W - shift, 0, W + 1, H);
    for (const y of [482, 597]) {
      c.setLineDash([35, 35]);
      c.strokeStyle = '#14254286';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-shift, y);
      c.lineTo(W, y);
      c.stroke();
      c.setLineDash([]);
    }
    rect(0, lanes[r.lane] - 57, W, 114, '#ffbd343c');
    for (let i = 0; i < 3; i++) {
      oval(45, lanes[i] - 18, 23, 22, ink, i === r.lane ? gold : cream);
      label('›', 46, lanes[i] - 22, 38, i === r.lane ? gold : cream);
    }
    function trolley() {
      const x = 238 + (r.exit || 0);
      oval(x, r.y, 132, 17, '#0b0d2a65');
      c.save();
      c.translate(x, r.y);
      c.rotate((r.v || 0) * 0.000066 + Math.max(0, r.shake) * Math.sin(t * 35) * 0.15);
      obj(7, 0, Math.sin((r.offset || 0) * 0.045) * 1.15, 234);
      c.restore();
    }
    let done = false;
    for (const p of [...r.items].sort((a, b) => a.y - b.y)) {
      if (!done && p.y > r.y) {
        trolley();
        done = true;
      }
      oval(p.x, p.y, p.cake ? 47 : 60, 12, '#13223c51');
      obj(p.cake ? 6 : 5, p.x, p.y, p.cake ? 68 : 97);
      if (p.cake) star(p.x + 22, p.y - 75, 8 + Math.sin(t * 6) * 4);
    }
    if (!done) trolley();
    c.restore();
    rect(21, 19, 386, 63, ink, 11, gold);
    obj(6, 65, 67, 38);
    label('× ' + r.cakes, 124, 51, 25);
    label('Bumps', 233, 52, 23);
    for (let i = 0; i < 3; i++) oval(300 + i * 34, 51, 11, 11, i < r.hits ? red : '#293954', gold);
    progress(446, 43, 380, r.time / 26, gold);
    hud();
    if (r.time < 4.8) pill('↑  ↓   Steer or tap a lane   •   Dodge crates, grab cake!', 640, 686, 21);
  }
  const timedRooms = new Set([
    'race',
    'aim',
    'parlor',
    'flood',
    'roof',
    'diner',
    'gorge',
    'wings',
    'cues',
    'rigging',
  ]);
  function frame(dt) {
    if (!modal) {
      // Slow self-contained action scenes only. Exploration has its own hazard clocks.
      if (opt.relax && timedRooms.has(room)) dt *= 0.78;
      t += dt;
      step(dt);
      for (const a of cats) {
        const amplitude = Math.min(1, a.walk / 184) * (0.49 + 0.51 * a.across);
        a.gaitAmount = approach(a.gaitAmount, amplitude, dt * 8);
      }
      if (msg?.until < t) msg = null;
    }
    const play = ['home', 'lobby', 'ball', 'reef'].includes(room);
    if (operaGuide[room]) drawOpera();
    else if (railGuide[room]) drawRail();
    else if (aquaRoom()) drawAquarium();
    else if (room === 'title') c.drawImage(bg.cover, 0, 0, W, H);
    else if (room === 'race' || room === 'end') drawRace();
    else drawRoom();
    for (let p of particles) {
      if (!modal) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.vy += 370 * dt;
        p.y += p.vy * dt;
      }
      star(p.x, p.y, p.life * 7, p.color);
    }
    particles = particles.filter((p) => p.life > 0);
    stage.style.cursor = modal
      ? 'default'
      : play && pointer.y > 100 && !pick(pointer.x, pointer.y)
      ? 'crosshair'
      : 'pointer';
  }
  /*AQUARIUM*/
  /*EXPRESS*/
  /*OPERA*/
  class Caper extends Phaser.Scene {
    preload() {
      for (let key in art) if (key !== 'score') this.load.image(key, art[key]);
    }
    create() {
      for (let key in art) if (key !== 'score') bg[key] = this.textures.get(key).getSourceImage();
      // Cache the large backgrounds at game resolution once.
      for (const key of [
        'cover',
        'home',
        'lobby',
        'ball',
        'kitchen',
        'reef',
        'parlor',
        'flood',
        'dining',
        'alpine',
        'summit',
        'wings',
        'theatre',
        'audience',
      ]) {
        const plate = document.createElement('canvas');
        plate.width = W;
        plate.height = H;
        const ctx = plate.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bg[key], 0, 0, W, H);
        bg[key] = plate;
      }
      const layer = this.textures.createCanvas('frame', W, H);
      c = layer.getContext();
      c.imageSmoothingQuality = 'high';
      this.add.image(0, 0, 'frame').setOrigin(0);
      title();
      frame(0);
    }
    update(_, ms) {
      if (modal && modal === this.lastOverlay) return;
      this.lastOverlay = modal;
      frame(Math.min(ms / 1000, 0.05));
    }
  }
  new Phaser.Game({
    type: Phaser.CANVAS,
    width: W,
    height: H,
    parent: 'world',
    backgroundColor: ink,
    banner: false,
    audio: { noAudio: true },
    scene: Caper,
    input: { keyboard: false, mouse: false, touch: false },
    scale: { mode: Phaser.Scale.NONE },
    callbacks: {
      postBoot: (game) => {
        game.canvas.style.width = '100%';
        game.canvas.style.height = '100%';
      },
    },
  });
})();
