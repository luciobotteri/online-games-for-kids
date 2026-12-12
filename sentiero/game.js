'use strict';

const $ = selector => document.querySelector(selector);
const canvas = $('#world');
const ctx = canvas.getContext('2d');
const { width, height } = canvas;
const worldEnd = 4040;
const goal = 3880;
const checkpoint = 1950;
const sprite = new Image();
sprite.src = '../generated_images/exec-76fa95f1-6f85-4eec-bdb8-d26131b581ec.png';
// Running and idle frames from the original Casa nostra sprite sheet.
const poses = [[126, 2, 165, 346], [473, 2, 140, 347], [818, 2, 170, 346],
  [1174, 2, 145, 346], [135, 366, 143, 347], [831, 368, 138, 344]];

const ground = [
  [0, 920, 402], [1030, 1590, 402], [1730, 2240, 402],
  [2400, 2720, 382], [2865, 3080, 355], [3200, 3460, 383], [3635, worldEnd, 402],
];
const ledges = [[380, 520, 340], [560, 690, 307], [1210, 1390, 325],
  [2040, 2230, 345], [2525, 2630, 295], [3300, 3410, 294]];
const surfaces = [...ground, ...ledges];
const trails = [
  [170, 365, 4, 37, 0], [400, 309, 3, 42, 0], [585, 276, 3, 40, 0],
  [888, 351, 5, 45, 54], [1228, 291, 4, 42, 0], [1555, 349, 5, 49, 59],
  [1840, 365, 5, 43, 0], [2205, 343, 6, 48, 68], [2538, 263, 3, 37, 0],
  [2678, 327, 6, 47, 66], [3029, 314, 6, 52, 70],
  [3410, 337, 6, 53, 65], [3730, 365, 3, 42, 0],
];

const enemySpecs = [
  ['dino', 750, 850, 402, 58], ['dino', 1105, 1185, 402, 72],
  ['dragon', 1395, 1510, 329, 78], ['robot', 1810, 1895, 402, 90],
  ['dino', 2010, 2060, 402, 81], ['dragon', 2445, 2520, 312, 96],
  ['robot', 2550, 2670, 382, 110], ['robot', 2915, 3030, 355, 117],
  ['dragon', 3360, 3425, 328, 106], ['robot', 3690, 3770, 402, 116],
];

const hints = [
  [0, 'Muoviti con le frecce o i pulsanti. Premi spazio o Salta per saltare.'],
  [275, 'Prova a saltare sulle piattaforme per raccogliere le scintille.'],
  [650, 'Salta sopra i nemici per rimbalzare, oppure scavalcali.'],
  [845, 'Prendi la rincorsa e tieni premuto Salta per saltare più lontano.'],
  [1030, 'I draghetti svolazzano. Cerca il momento giusto per passare.'],
  [1730, 'La lanterna verde salva il tuo posto nel livello.'],
  [1975, 'Aspetta che la via sia libera e salta da un’isola all’altra.'],
  [3635, 'Il faro è vicino. Supera l’ultimo robot e raggiungilo!'],
];

const keys = new Map([
  ['ArrowLeft', 'left'], ['KeyA', 'left'], ['ArrowRight', 'right'], ['KeyD', 'right'],
  ['ArrowUp', 'jump'], ['KeyW', 'jump'], ['Space', 'jump'],
]);
const pressed = new Map();
const held = action => [...pressed.values()].includes(action);
const hero = { x: 70, y: 402, vx: 0, vy: 0, facing: 1, grounded: true, grace: 0, jump: 0, safe: 0 };
let enemies, sparks, count, camera, time, state, saved, activeHint;

function updateScore() {
  $('#score').textContent = '✦ ' + count + ' / ' + sparks.length;
}

function overlay(title, intro, button) {
  $('#title').textContent = title;
  $('#intro').textContent = intro;
  $('#start').textContent = button;
  $('#overlay').hidden = false;
}

function respawn() {
  Object.assign(hero, { x: saved ? checkpoint : 70, y: 402, vx: 0, vy: 0, facing: 1,
    grounded: true, grace: 0, jump: 0, safe: 1 });
  camera = Math.max(0, hero.x - width * .32);
  clearInput();
}

function reset(mode) {
  enemies = enemySpecs.map(([type, left, right, y, speed], i) => ({
    type, left, right, floor: y, y, x: (left + right) / 2, vx: i % 2 ? speed : -speed, alive: true,
  }));
  sparks = trails.flatMap(([x, y, n, spacing, arc]) => Array.from({ length: n }, (_, i) => ({
    x: x + spacing * i, y: y - Math.sin(Math.PI * i / (n - 1)) * arc, taken: false,
  })));
  count = time = activeHint = 0;
  saved = false;
  state = mode;
  respawn();
  updateScore();
  $('#hint').textContent = hints[0][1];
}

function begin() {
  reset('playing');
  $('#overlay').hidden = true;
  if (document.activeElement.matches('#start, #restart')) document.activeElement.blur();
}

function press(id, action) {
  if (state !== 'playing' || pressed.has(id)) return;
  if (action === 'jump' && !held('jump')) hero.jump = .14;
  pressed.set(id, action);
  reflectInput();
}

function reflectInput() {
  document.querySelectorAll('[data-control]').forEach(button => {
    button.classList.toggle('held', held(button.dataset.control));
  });
}

function release(id) {
  pressed.delete(id);
  reflectInput();
}

function clearInput() {
  pressed.clear();
  reflectInput();
}

window.addEventListener('keydown', event => {
  const action = keys.get(event.code);
  if (!action || state !== 'playing' || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.code === 'Space' && event.target.closest('button, a')) return;
  event.preventDefault();
  if (!event.repeat) press(event.code, action);
});
window.addEventListener('keyup', event => release(event.code));
window.addEventListener('blur', clearInput);
document.addEventListener('visibilitychange', () => { if (document.hidden) clearInput(); });
for (const button of document.querySelectorAll('[data-control]')) {
  button.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    press(event.pointerId, button.dataset.control);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(event, e => release(e.pointerId));
  }
  button.addEventListener('keydown', event => {
    if (event.code !== 'Space' && event.code !== 'Enter') return;
    event.preventDefault();
    if (!event.repeat) press(event.code, button.dataset.control);
  });
  button.addEventListener('blur', clearInput);
}
$('#start').addEventListener('click', begin);
$('#restart').addEventListener('click', begin);

function step(dt) {
  time += dt;
  const direction = Number(held('right')) - Number(held('left'));
  const target = direction * 360;
  const accel = (direction ? 2300 : 2800) * dt;
  hero.vx += Math.max(-accel, Math.min(accel, target - hero.vx));
  if (direction) hero.facing = direction;
  hero.grace = hero.grounded ? .1 : Math.max(0, hero.grace - dt);
  hero.safe -= dt;
  if (hero.grace > 0 && hero.jump > 0) {
    hero.vy = -640;
    hero.grounded = false;
    hero.grace = hero.jump = 0;
  }
  hero.jump = Math.max(0, hero.jump - dt);
  const oldY = hero.y;
  hero.x = Math.min(worldEnd - 20, Math.max(18, hero.x + hero.vx * dt));
  hero.vy += (hero.vy < 0 && !held('jump') ? 2480 : 1670) * dt;
  hero.y += hero.vy * dt;
  hero.grounded = false;
  if (hero.vy >= 0) {
    let floor = Infinity;
    for (const [left, right, y] of surfaces) {
      if (hero.x + 9 > left && hero.x - 9 < right && oldY <= y && hero.y >= y) floor = Math.min(floor, y);
    }
    if (Number.isFinite(floor)) {
      hero.y = floor;
      hero.vy = 0;
      hero.grounded = true;
    }
  }

  for (const enemy of enemies) {
    if (!enemy.alive) continue;
    enemy.x += enemy.vx * dt;
    if (enemy.x <= enemy.left || enemy.x >= enemy.right) {
      enemy.x = Math.max(enemy.left, Math.min(enemy.right, enemy.x));
      enemy.vx *= -1;
    }
    if (enemy.type === 'dragon') enemy.y = enemy.floor + Math.sin(time * 4 + enemy.left) * 16;
    const top = enemy.y - 34;
    if (Math.abs(hero.x - enemy.x) >= 29 || hero.y < top || hero.y - 59 >= enemy.y) continue;
    if (hero.vy > 0 && oldY <= top + 5) {
      enemy.alive = false;
      hero.y = top;
      hero.vy = -420;
    } else if (hero.safe <= 0) {
      respawn();
      return;
    }
  }

  if (hero.y > height + 70) {
    respawn();
    return;
  }
  for (const spark of sparks) {
    if (spark.taken || Math.abs(hero.x - spark.x) > 24 || Math.abs(hero.y - 32 - spark.y) > 32) continue;
    spark.taken = true;
    count++;
    updateScore();
  }
  if (hero.x >= checkpoint && hero.grounded) saved = true;

  let hint = hints.length - 1;
  while (hero.x < hints[hint][0]) hint--;
  if (activeHint !== hint) {
    activeHint = hint;
    $('#hint').textContent = hints[hint][1];
  }

  const look = Math.max(0, Math.min(worldEnd - width, hero.x - width * .33));
  camera += (look - camera) * Math.min(dt * 8, 1);
  if (hero.x >= goal && hero.grounded) {
    state = 'won';
    clearInput();
    overlay('Faro acceso!', 'Hai raccolto ' + count + ' scintille su ' + sparks.length + '.', 'Gioca ancora');
    $('#start').focus();
  }
}

function oval(x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function box(x, y, w, h, color, radius = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

function shape(color, ...points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
}

function light(x, y, size, color) {
  shape(color, [x, y - size], [x + size * .29, y - size * .25], [x + size, y],
    [x + size * .29, y + size * .25], [x, y + size], [x - size * .29, y + size * .25],
    [x - size, y], [x - size * .29, y - size * .25]);
}

function landscape() {
  const sky = ctx.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, '#699fc0');
  sky.addColorStop(.62, '#cdeccf');
  sky.addColorStop(1, '#f3e5a0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  oval(792 - camera * .035, 116, 61, 61, '#ffefac');
  for (let i = 0; i < 9; i++) {
    const x = i * 292 + 60 - camera * .15;
    oval(x, 115 + i % 3 * 43, 67, 14, '#eaf7dfbd');
    oval(x + 25, 106 + i % 3 * 43, 31, 16, '#eaf7dfbd');
  }
  for (let layer = 0; layer < 3; layer++) {
    const depth = [.13, .25, .48][layer];
    const color = ['#9fc9bd', '#75aaa6', '#4b8885'][layer];
    const y = 414 + layer * 12;
    for (let i = -1; i < 15; i++) {
      const x = i * 182 - camera * depth;
      oval(x, y, 150, 114 + (i * i % 5) * 19, color);
      if (layer === 2) {
        const top = 207 + ((i + 1) * 71 % 99);
        box(x + 39, top + 27, 8, y - top, '#487d78', 4);
        for (let j = 0; j < 3; j++) {
          const tip = top + j * 24;
          shape('#487d78', [x + 43, tip - 21], [x + 14 - 5 * j, tip + 36], [x + 74 + 5 * j, tip + 36]);
        }
      }
    }
  }
}

function terrain(left, right, y, depth) {
  box(left, y + 4, right - left, depth, '#785451', 11);
  box(left, y, right - left, 16, '#336657', 6);
  box(left, y, right - left, 7, '#a7cc75', 4);
  for (let x = left + 16; x < right - 8; x += 38) {
    const h = Math.sin(x * 91) * 8 + 14;
    oval(x, y + Math.min(depth - 7, 26 + h), 5, 3, '#aa7861');
    if (depth < 60) continue;
    oval(x, y - 2, 9, 4, '#a7cc75');
    if (x % 5 < 2) {
      box(x, y - 10, 2, 10, '#4d7660');
      oval(x + 1, y - 11, 4, 4, '#ffe29a');
    }
  }
}

function creature(e) {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(Math.sign(e.vx), 1);
  const stride = Math.sin(time * Math.abs(e.vx) / 9) * 3;
  if (e.type === 'robot') {
    for (const side of [-1, 1]) box(side * 10 - 5, -12 + stride * side, 11, 10, '#4f486e', 4);
    box(-18, -36, 36, 25, '#8e75bf', 9);
    box(-12, -32, 24, 13, '#34334e', 6);
    box(1, -43, 3, 8, '#4f486e');
    oval(2, -44, 4, 4, '#f9bd74');
    oval(-5, -26, 2, 3, '#ffd07d');
    oval(6, -26, 2, 3, '#ffd07d');
    box(-4, -17, 8, 3, '#ddc6ff', 1);
  } else {
    const dragon = e.type === 'dragon';
    const body = dragon ? '#ca719a' : '#83bb79';
    const shadow = dragon ? '#844974' : '#477f58';
    const flap = Math.sin(time * 16) * 9;
    shape(shadow, [-11, -20], [-32, dragon ? -27 : -24], [-15, -7]);
    if (dragon) shape(shadow, [-13, -17], [-26, -36 + flap], [-7, -32 + flap], [0, -19]);
    else for (let i = 0; i < 3; i++) {
      const x = -17 + i * 7;
      shape(shadow, [x, -23], [x + 2, -33], [x + 10, -23]);
    }
    oval(-4, -16, 20, 13, body);
    oval(11, -25, 15, 11, body);
    oval(17, -18, 11, 7, dragon ? '#f6b6bd' : '#b4d48a');
    if (dragon) shape(shadow, [2, -33], [1, -42], [11, -34]);
    oval(13, -27, 2.5, 3.5, '#26383f');
    oval(22, -21, 1.4, 1.4, shadow);
    for (const side of [-1, 1]) oval(side * 8, -4 + stride * side, 6, 4, shadow);
  }
  ctx.restore();
}

function lantern(x, y, active, big = false) {
  const size = big ? 1.9 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  box(-4, -71, 8, 71, '#425452', 3);
  box(-15, -72, 30, 27, '#243e44', 6);
  box(-10, -67, 20, 17, active ? '#ffda76' : '#99c29a', 4);
  shape('#254a4e', [-20, -71], [0, -89], [20, -71]);
  if (active) {
    const glow = ctx.createRadialGradient(0, -58, 1, 0, -58, 62);
    glow.addColorStop(0, '#ffed927f');
    glow.addColorStop(1, '#ffee9900');
    oval(0, -58, 62, 62, glow);
    for (let i = 0; i < 4; i++) light(Math.cos(time * 2 + i * 2) * 35,
      -60 + Math.sin(time * 1.7 + i * 4) * 35, 3 + i % 2, '#fff0a8');
  }
  ctx.restore();
}

function drawHero() {
  if (hero.safe > 0 && state === 'playing' && Math.floor(hero.safe * 14) % 2) ctx.globalAlpha = .54;
  if (hero.grounded) oval(hero.x, hero.y + 1, 18, 4, '#273e3866');
  ctx.save();
  ctx.translate(hero.x, hero.y);
  ctx.scale(hero.facing, 1);
  if (sprite.naturalWidth) {
    const frame = poses[!hero.grounded ? 5 : Math.abs(hero.vx) > 22 ? Math.floor(time * 13) % 4 : 4];
    const w = 76 * frame[2] / frame[3];
    ctx.drawImage(sprite, ...frame, -w / 2, -76, w, 76);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function draw() {
  landscape();
  ctx.save();
  ctx.translate(-camera, 0);
  box(0, 444, worldEnd, 36, '#396e7d');
  for (let x = Math.floor(camera / 46) * 46; x < camera + width + 46; x += 46) {
    oval(x, 451 + Math.sin(time * 3 + x) * 3, 22, 2, '#9ed3c7');
    oval(x + 20, 470, 15, 2, '#5b9c9e');
  }
  for (const [left, right, y] of ground) terrain(left, right, y, height - y + 10);
  for (const [left, right, y] of ledges) terrain(left, right, y, 32);
  lantern(checkpoint, 402, saved);
  lantern(goal, 402, state === 'won', true);
  for (const spark of sparks) {
    if (!spark.taken && Math.abs(spark.x - camera - width / 2) < width / 2 + 20) {
      const y = spark.y + Math.sin(time * 4 + spark.x * .04) * 3;
      oval(spark.x, y, 11, 11, '#86544c');
      oval(spark.x, y, 9, 9, '#ffc969');
      light(spark.x, y, 7, '#fff6b8');
    }
  }
  for (const enemy of enemies) if (enemy.alive) creature(enemy);
  drawHero();
  ctx.restore();
}

reset('ready');
let last = performance.now();
let carry = 0;
const tick = 1 / 120;
function animate(now) {
  if (state === 'playing') {
    carry += Math.min((now - last) / 1000, .05);
    while (carry >= tick && state === 'playing') {
      step(tick);
      carry -= tick;
    }
  } else {
    carry = 0;
  }
  last = now;
  draw();
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
