// Player, camera, conversations, wordbook and saving.
{
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null)); return n; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const DAY = 864e5, WAIT = [0, 1, 3, 7, 21]; // days until a word at each level is due again

// ---- Save ---------------------------------------------------------------
const KEY = 'german-study.v1';
const fresh = () => ({ name: '', q: 0, step: 0, x: 10, y: 25, words: {}, first: 0, asked: 0, english: false, sound: true });
let save = fresh();
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage off: play on without it */ } };
const load = extra => {
  try { save = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || 'null'), ...extra }; } catch (e) { save = { ...fresh(), ...extra }; }
  if (!walkable(save.x, save.y)) { save.x = 10; save.y = 25; }
};
const named = s => s.replaceAll('{name}', save.name || 'Alex');
const done = () => save.q >= CHAPTERS.length;
const due = () => Object.keys(save.words).filter(id => WORDS[id] && save.words[id].due <= Date.now());
const grade = (id, right) => {
  const w = save.words[id] || (save.words[id] = { lv: 0, due: 0 });
  w.lv = right ? Math.min(4, w.lv + 1) : Math.max(0, w.lv - 1);
  w.due = Date.now() + (right ? WAIT[w.lv] * DAY : 0);
};

// ---- Player and paths ---------------------------------------------------
const me = { x: 10, y: 25, px: 0, py: 0, dir: 'down', path: [], then: null, t: 0, from: null };
const absent = e => e.id === 'karl' && e.hidden;
const walkable = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && !solid[y][x];
const near = (e, x, y) => { const dx = x < e.x ? e.x - x : x > e.x + e.w - 1 ? x - e.x - e.w + 1 : 0, dy = Math.abs(y - e.y); return dx + dy <= e.reach; };
function findPath(goal) {
  const start = me.y * MW + me.x, prev = new Map([[start, -1]]), q = [start];
  for (let i = 0; i < q.length; i++) {
    const c = q[i], x = c % MW, y = Math.floor(c / MW);
    if (goal(x, y)) { const p = []; for (let n = c; n !== start; n = prev.get(n)) p.unshift([n % MW, Math.floor(n / MW)]); return p; }
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const X = x + dx, Y = y + dy, k = Y * MW + X; if (walkable(X, Y) && !prev.has(k)) { prev.set(k, c); q.push(k); } }
  }
  return null;
}
const ent = id => ENTITIES.find(e => e.id === id);
const target = () => done() ? null : ent(CHAPTERS[save.q].who);
function walkTo(e) {
  const p = findPath((x, y) => near(e, x, y));
  if (p) { me.path = p; me.then = e; if (!p.length && !me.from) arrive(); }
}
function arrive() { const e = me.then; me.then = null; if (e) interact(e); }
const face = e => { const dx = e.x + (e.w - 1) / 2 - me.x, dy = e.y - me.y; me.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'; };
const keys = new Set(), DIRS = { ArrowUp: [0, -1, 'up'], KeyW: [0, -1, 'up'], ArrowDown: [0, 1, 'down'], KeyS: [0, 1, 'down'], ArrowLeft: [-1, 0, 'left'], KeyA: [-1, 0, 'left'], ArrowRight: [1, 0, 'right'], KeyD: [1, 0, 'right'] };

let mode = 'title'; // title | walk | talk
function stepPlayer(dt) {
  if (!me.from && mode === 'walk') {
    const k = [...keys].pop();
    if (k) { me.path = []; me.then = null; const [dx, dy, d] = DIRS[k]; me.dir = d; if (walkable(me.x + dx, me.y + dy)) me.path = [[me.x + dx, me.y + dy]]; }
    const n = me.path.shift();
    if (n) { me.from = [me.x, me.y]; me.t = 0; me.dir = n[0] > me.x ? 'right' : n[0] < me.x ? 'left' : n[1] > me.y ? 'down' : 'up'; [me.x, me.y] = n; }
  }
  if (me.from) {
    me.t += dt * 6.5;
    if (me.t >= 1) { me.from = null; save.x = me.x; save.y = me.y; if (!me.path.length) { store(); arrive(); } }
  }
  const [fx, fy] = me.from || [me.x, me.y], t = me.from ? Math.min(1, me.t) : 1;
  me.px = (fx + (me.x - fx) * t) * T; me.py = (fy + (me.y - fy) * t) * T;
}

// ---- Drawing ------------------------------------------------------------
const view = $('view'), g = view.getContext('2d');
let scale = 3, VW = 0, VH = 0, cam = { x: 0, y: 0 }, camReady = false;
function resize() {
  const w = $('game').clientWidth, h = $('game').clientHeight;
  if (!w || !h) return;
  scale = Math.max(2, Math.floor(Math.min(w / (15 * T), h / (11 * T))));
  while (w / scale > MW * T || h / scale > MH * T) scale++;
  VW = view.width = Math.ceil(w / scale); VH = view.height = Math.ceil(h / scale);
  view.style.width = VW * scale + 'px'; view.style.height = VH * scale + 'px'; camReady = false;
}
const PARTY = { oma: [19, 10], vogel: [17, 10], krause: [17, 12], yilmaz: [22, 11], lena: [18, 13], karl: [21, 12] };
let train = 60, confetti = [];
function setUpTown() {
  const karl = ent('karl');
  if (save.q >= 6 && karl.hidden) { karl.hidden = false; solid[karl.y][karl.x] = true; if (me.x === karl.x && me.y === karl.y) me.y = save.y = 25; }
  if (done() && !setUpTown.party) {
    setUpTown.party = true;
    for (const id in PARTY) { const e = ent(id); solid[e.y][e.x] = false; [e.x, e.y] = PARTY[id]; e.reach = 1; block(e.x, e.y); }
    block(18, 11, 3); props.push({ kind: 'table', x: 18, y: 11, w: 3 });
    if (!walkable(me.x, me.y)) { me.x = save.x = 16; me.y = save.y = 10; }
  }
}
function draw(now) {
  const t = calm.matches ? 0 : now / 1000;
  let tx, ty;
  if (mode === 'title') { tx = 17.5 * T - VW / 2 + ($('game').clientWidth >= 900 ? VW * .2 : 0); ty = VH > VW ? 0 : 1 * T; }
  else {
    tx = me.px + 8 - VW / 2;
    const cover = mode === 'talk' ? Math.min($('talk').offsetHeight / scale, VH * .7) : 0;
    ty = me.py + 4 - (VH - cover) / 2;
    if (cover) ty = Math.max(0, ty); // may run past the bottom edge while the panel covers it
  }
  tx = Math.max(0, Math.min(MW * T - VW, tx)); ty = Math.max(0, mode === 'talk' ? ty : Math.min(MH * T - VH, ty));
  const ease = camReady && !calm.matches ? .14 : 1; camReady = true;
  cam.x += (tx - cam.x) * ease; cam.y += (ty - cam.y) * ease;
  const cx = Math.round(cam.x), cy = Math.round(cam.y);
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  g.fillStyle = '#7fbf5a'; g.fillRect(0, 0, VW, VH);
  g.translate(-cx, -cy);
  g.drawImage(ground, 0, 0);
  // ripples
  for (let i = 0; i < 46; i++) { const y = ((i * 53 + t * 14) % (MH * T + 20)) - 10; if (y > 12.6 * T && y < 15.3 * T || y > 26.8 * T) continue; g.fillStyle = i % 3 ? '#8fd3f0' : '#d8f1fb'; g.fillRect(30 * T + 3 + (i * 17) % 38, Math.round(y), 5 + i % 4, 1); }
  // everything upright, from back to front
  const list = buildings.map(b => ({ y: b.y, f: () => g.drawImage(b.c, 0, 0) }));
  const put = (img, x, y, w, dy = 0, shadow = true) => {
    const X = Math.round(x + w * T / 2 - img.width / 2), Y = Math.round(y + T + 1 - img.height + dy);
    if (X > cx + VW || X + img.width < cx) return;
    if (shadow) { g.fillStyle = 'rgba(35,40,60,.22)'; g.beginPath(); g.ellipse(x + w * T / 2 + 2, y + T - 1, img.width * .4, 3.2, 0, 0, 7); g.fill(); }
    g.drawImage(img, X, Y);
  };
  for (const p of props) list.push({ y: (p.y + 1) * T, f: () => put(THINGS[p.kind], p.x * T, p.y * T, p.w) });
  list.push({ y: 16 * T, f: () => put(THINGS.stall, 19 * T, 15 * T, 3) });
  for (const e of ENTITIES) {
    if (absent(e)) continue;
    list.push({ y: (e.y + 1) * T, f: () => {
      if (!e.word) {
        const talking = mode === 'talk' && talk.e === e, d = talking || near(e, me.x, me.y) ? (Math.abs(me.x - e.x) > Math.abs(me.y - e.y) ? (me.x < e.x ? 'left' : 'right') : me.y < e.y ? 'up' : 'down') : 'down';
        put(person(e.id, d, 0), e.x * T, e.y * T, 1, talking && Math.sin(t * 9) > .4 ? -1 : 0);
      } else if (e.kind) { const float = e.kind === 'duck' || e.kind === 'boat'; put(THINGS[e.kind], e.x * T, e.y * T, e.w, float ? Math.round(Math.sin(t * 2 + e.y)) : 0, !float); }
    } });
  }
  if (save.q >= 6 && !done() && !ent('karl').hidden) list.push({ y: 25 * T, f: () => put(THINGS.suitcase, 7 * T, 24 * T, 1) });
  if (mode !== 'title') list.push({ y: me.py + T + .5, f: () => put(person('player', me.dir, me.from ? 1 + Math.floor(now / 130) % 2 : 0), me.px, me.py, 1) });
  list.push({ y: 28 * T, f: () => g.drawImage(TRAIN, Math.round(train), 27 * T - 14) });
  list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  // fountain water and chimney smoke
  for (let i = 0; i < 12; i++) { const p = (t * .9 + i / 12) % 1, s = i % 2 ? 1 : -1; g.fillStyle = i % 3 ? '#a9def5' : '#fff'; g.fillRect(Math.round(16 * T + s * p * 11), Math.round(14 * T - 34 - Math.sin(p * Math.PI) * 7 + p * 18), 2, 2); }
  for (const [sx, sy] of [[27.2, 1.9], [11.6, 2.4]]) for (let i = 0; i < 4; i++) { const p = (t * .22 + i / 4) % 1; g.fillStyle = `rgba(255,255,255,${.6 * (1 - p)})`; const s = 3 + p * 5; g.fillRect(Math.round(sx * T - 20 + p * 9), Math.round(sy * T - p * 24), s, s); }
  // light gets warmer as the afternoon goes on
  g.fillStyle = `rgba(255,140,50,${done() ? .16 : save.q * .014})`; g.fillRect(cx, cy, VW, VH);
  if (done()) bunting(t);
  // sparkles on words not found yet
  if (mode === 'walk') for (const e of ENTITIES) if (e.word && !save.words[e.word]) {
    const s = 1 + Math.round((Math.sin(t * 4 + e.x) + 1) * 1.2), X = Math.round((e.x + e.w / 2) * T), Y = e.y * T - 8 - (e.kind === 'tree2' ? 22 : e.kind === 'fountain' ? 18 : 0);
    g.fillStyle = '#1c1c20'; g.fillRect(X - s - 2, Y - 1, s * 2 + 4, 3); g.fillRect(X - 1, Y - s - 2, 3, s * 2 + 5); g.fillStyle = '#fff'; g.fillRect(X - s - 1, Y, s * 2 + 3, 1); g.fillRect(X, Y - s - 1, 1, s * 2 + 3);
  }
  const goal = target();
  if (goal && mode === 'walk' && !absent(goal)) marker(goal, t, cx, cy);
  for (const c of confetti) { g.fillStyle = c.c; g.fillRect(Math.round(cx + c.x * VW), Math.round(cy + c.y * VH), 3, 2 + Math.round(Math.abs(Math.sin(c.y * 30)) * 2)); }
}
function marker(e, t, cx, cy) {
  let X = e.x * T + 8, Y = e.y * T - 16 + Math.round(Math.sin(t * 5) * 2);
  const L = cx + 14, R = cx + VW - 14, U = cy + 42, D = cy + VH - 34, off = X < L || X > R || Y < U || Y > D;
  const a = off ? Math.atan2(Y - (cy + VH / 2), X - (cx + VW / 2)) : Math.PI / 2;
  X = Math.max(L, Math.min(R, X)); Y = Math.max(U, Math.min(D, Y));
  g.save(); g.translate(X, Y); g.rotate(a);
  for (const [c, k] of [['#1c1c20', 9], ['#ffcc00', 6]]) { g.fillStyle = c; g.beginPath(); g.moveTo(k, 0); g.lineTo(-k * .7, -k); g.lineTo(-k * .7, k); g.fill(); }
  g.restore();
}
function bunting(t) {
  for (const [x1, y1, x2, y2] of [[9.5, 7.6, 23.5, 7.9], [9.5, 15.2, 23.5, 15.2]]) for (let i = 0; i <= 28; i++) {
    const p = i / 28, X = Math.round((x1 + (x2 - x1) * p) * T), Y = Math.round((y1 + (y2 - y1) * p) * T + Math.sin(p * Math.PI) * 12);
    g.fillStyle = '#5b3423'; g.fillRect(X, Y, 8, 1); g.fillStyle = ['#d5222b', '#ffcc00', '#1559b7', '#fff'][i % 4];
    const w = Math.round(Math.sin(t * 3 + i) * .7); for (let j = 0; j < 6; j++) g.fillRect(X + (j >> 1) + (j > 3 ? w : 0), Y + 1 + j, 6 - (j >> 1) * 2, 1);
  }
}
let last = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  stepPlayer(dt);
  // train: waits at chapter 1, leaves, comes back with Karl
  const goalX = save.q === 0 || save.q === 6 ? 60 : 760;
  if (calm.matches) train = goalX;
  else { if (save.q === 6 && train > 100) train = -300; const d = goalX - train; train += Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(14, Math.min(190, Math.abs(goalX === 60 ? d : train - 50) * 1.6))); }
  confetti = confetti.filter(c => (c.y += dt * c.v) < 1.05);
  const e = mode === 'walk' && !me.from && !me.path.length ? nearest() : null;
  if (e !== frame.near) { frame.near = e; $('act').hidden = !e; if (e) $('act').textContent = e.word ? 'Look closer' : 'Talk to ' + e.name; }
  draw(now); requestAnimationFrame(frame);
}
const nearest = () => { const n = ENTITIES.filter(e => !absent(e) && near(e, me.x, me.y)); return n.find(e => e === target()) || n.find(e => e.word && !save.words[e.word]) || n[0] || null; };

// ---- Conversations ------------------------------------------------------
const talk = { e: null, steps: [], i: 0, story: false, line: null, after: null };
const hudUpdate = () => {
  $('goalText').textContent = done() ? 'The party is on! Explore and practise' : CHAPTERS[save.q].goal;
  $('goalHint').hidden = done(); $('bookCount').textContent = Object.keys(save.words).length;
};
let toastT; const toast = s => { $('toast').textContent = s; $('toast').className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => $('toast').className = '', 3200); };

function interact(e) {
  face(e);
  if (e.word) {
    if (!save.words[e.word]) { Sound.found(); open(e, [{ learn: [e.word], found: true }], false); }
    else open(e, [{ art: e.word }], false);
  } else if (e === target()) open(e, CHAPTERS[save.q].steps, true);
  else {
    const [say, en] = CHAT[e.id], d = shuffle(due()).slice(0, 1);
    open(e, [{ say, en }, ...d.map(art => ({ art }))], false);
  }
}
function open(e, steps, story) {
  mode = 'talk'; me.path = []; keys.clear();
  Object.assign(talk, { e, steps, story, i: story ? Math.min(save.step, steps.length - 1) : 0, line: null });
  if (story) for (let j = talk.i; j >= 0; j--) if (steps[j].say) { talk.line = steps[j]; break; }
  $('talk').hidden = false; $('act').hidden = true; frame.near = null; $('hud').hidden = innerHeight < 620;
  const w = e.word && WORDS[e.word];
  $('speaker').textContent = w ? 'Entdeckt' : e.name; $('role').textContent = w ? 'You found something' : e.role;
  $('face').hidden = !!w; if (!w) { const f = $('face').getContext('2d'); f.clearRect(0, 0, 18, 16); f.drawImage(person(e.id), 0, 0); }
  $('prog').hidden = !story;
  show();
}
function close() { Sound.hush(); $('talk').hidden = true; $('hud').hidden = false; mode = 'walk'; hudUpdate(); store(); view.focus({ preventScroll: true }); }
function next() {
  talk.i++;
  if (talk.story) save.step = talk.i;
  if (talk.i < talk.steps.length) { store(); return show(); }
  if (!talk.story) return close();
  save.q++; save.step = 0; close(); setUpTown(); hudUpdate(); store();
  if (done()) finale(); else { Sound.right(); toast('Done! Next: ' + CHAPTERS[save.q].goal); }
}
const goButton = (label = 'Continue', fn = next) => el('button', { className: 'go', textContent: label, onclick: fn });
function showLine() {
  const s = talk.line; $('line').hidden = !s; if (!s) return;
  $('german').textContent = named(s.say); $('english').textContent = named(s.en); $('english').hidden = !save.english;
  $('trans').textContent = save.english ? 'Hide English' : 'Show English'; $('trans').setAttribute('aria-pressed', save.english);
  $('hear').hidden = !Sound.voice();
}
function show() {
  const s = talk.steps[talk.i], box = $('task');
  $('prog').value = talk.i / talk.steps.length;
  if (s.say) { talk.line = s; Sound.auto(named(s.say)); }
  if (s.tip || s.learn) talk.line = null;
  showLine(); box.replaceChildren();
  if (s.say) box.append(goButton());
  else if (s.tip) box.append(el('p', { className: 'ask', textContent: s.tip }), el('p', { textContent: s.text }), goButton('Got it'));
  else if (s.learn) {
    const isNew = s.learn.filter(id => !save.words[id]);
    s.learn.forEach(id => save.words[id] = save.words[id] || { lv: 0, due: 0 }); store(); hudUpdate();
    if (s.found) Sound.auto(WORDS[s.learn[0]].slice(0, 2).join(' '));
    box.append(el('p', { className: 'ask', textContent: isNew.length === 1 ? 'New word for your wordbook' : 'New words for your wordbook' }), el('div', { className: 'cards' }, ...s.learn.map(id => card(id, !!s.found))), goButton());
  } else if (s.art) quizArticle(box, s.art, next);
  else if (s.pick) quizPick(box, s, next);
  else if (s.build) quizBuild(box, s, next);
  $('talk').scrollTop = 0;
  const f = box.querySelector('.go'); (f || $('talk')).focus({ preventScroll: true });
}
const count = right => { save.asked++; if (right) save.first++; };
const feedback = (box, text, ok, cb) => {
  box.querySelector('.fb')?.remove(); box.querySelector('.row')?.remove();
  if (text) box.append(el('p', { className: 'fb' + (ok ? ' ok' : ''), textContent: text }));
  if (ok) { const b = goButton('Continue', cb); box.append(el('div', { className: 'row' }, b)); b.focus({ preventScroll: true }); }
  (box.querySelector('.row') || box.querySelector('.fb'))?.scrollIntoView({ block: 'nearest' });
};
// Shared multiple choice. items: [{label, ok, why, note, cls, lang}]
function choices(box, items, cls, onRight, cb) {
  let missed = false;
  const wrap = el('div', { className: 'opts ' + cls }, ...items.map(o => {
    const b = el('button', { textContent: o.label, className: o.cls || '', lang: o.lang || 'en' });
    b.onclick = () => {
      if (o.ok) { wrap.querySelectorAll('button').forEach(x => x.disabled = true); b.classList.add('yes'); Sound.right(); onRight(!missed); feedback(box, o.note, true, cb); }
      else { missed = true; b.disabled = true; b.classList.add('no'); Sound.wrong(); feedback(box, o.why, false); }
    };
    return b;
  }));
  box.append(wrap);
}
function quizPick(box, s, cb) {
  box.append(el('p', { className: 'ask', textContent: s.pick }));
  const german = s.a.some(o => o[2]);
  choices(box, shuffle(s.a).map(([text, why, en]) => ({ label: named(text), ok: why === null, why: why && named(why), note: en ? 'Richtig! ' + named(en) : 'Richtig!', lang: german ? 'de' : 'en' })), '', first => { count(first); if (german) Sound.auto(named(s.a.find(o => o[1] === null)[0]).includes('___') ? '' : box.querySelector('.yes').textContent); }, cb);
}
function quizArticle(box, id, cb, practice) {
  const [a, w, , en] = WORDS[id];
  box.append(el('p', { className: 'ask' }, 'der, die or das? ', el('span', { lang: 'de', textContent: '___ ' + w }), ` (${en})`));
  choices(box, ['der', 'die', 'das'].map(x => ({ label: x, cls: 'a-' + x, lang: 'de', ok: x === a, why: `Not ${x}. Try another one.`, note: `Richtig! ${a} ${w}. ${WORDS[id][4]}` })), 'arts', first => { if (practice) practice(first); else count(first); grade(id, first); store(); Sound.auto(a + ' ' + w); }, cb);
}
function quizBuild(box, s, cb) {
  let missed = false, picked = [];
  const tiles = shuffle([...s.w.split(' '), ...s.x]).map((text, i) => ({ text, i }));
  const slots = el('div', { className: 'slots' }), pool = el('div', { className: 'tiles' }), check = el('button', { className: 'go', textContent: 'Check' });
  const paint = () => {
    slots.replaceChildren(...(picked.length ? picked.map(t => el('button', { textContent: t.text, lang: 'de', onclick: () => { picked = picked.filter(x => x !== t); paint(); } })) : [el('span', { textContent: 'Tap the words in order. One is not needed.' })]));
    pool.replaceChildren(...tiles.filter(t => !picked.includes(t)).map(t => el('button', { textContent: t.text, lang: 'de', onclick: () => { picked.push(t); paint(); } })));
    check.disabled = !picked.length;
  };
  check.onclick = () => {
    const said = picked.map(t => t.text).join(' '), low = said.toLowerCase(), right = [s.w, ...(s.alt || [])].some(x => x.toLowerCase() === low);
    if (right) { count(!missed); check.remove(); pool.remove(); slots.querySelectorAll('button').forEach(b => b.disabled = true); Sound.right(); Sound.auto(said); feedback(box, 'Richtig! ' + s.note, true, cb); }
    else {
      const want = s.w.split(' '), n = picked.findIndex((t, i) => t.text.toLowerCase() !== (want[i] || '').toLowerCase());
      Sound.wrong();
      feedback(box, missed ? `Not yet. ${s.note} The answer is: ${s.w}.` : picked.some(t => s.x.includes(t.text)) ? `One word doesn’t belong. ${s.note}` : n < 0 ? 'Good so far, but something is missing.' : `Not quite. Look at word ${n + 1}.`, false);
      missed = true;
    }
  };
  box.append(el('p', { className: 'ask', textContent: 'Say in German: “' + s.build + '”' }), slots, pool, check); paint();
}

// ---- Wordbook and practice ----------------------------------------------
function card(id, example) {
  const [a, w, pl, en, ex, exEn] = WORDS[id], c = el('div', { className: 'card ' + a, style: `--p:${(save.words[id]?.lv || 0) * 25}%` },
    el('b', { lang: 'de', textContent: a + ' ' + w }), Sound.voice() ? el('button', { textContent: 'Hear', onclick: () => Sound.say(a + ' ' + w), ariaLabel: 'Hear ' + w }) : null,
    el('small', {}, en + ' · plural: ', el('span', { lang: 'de', textContent: 'die ' + pl })));
  if (example) c.append(el('small', {}, el('span', { lang: 'de', textContent: ex }), ' ' + exEn)); else if (example === undefined) c.append(el('i', { title: 'How well you know it' }));
  return c;
}
function openBook() {
  if (mode === 'talk') return;
  keys.clear(); me.path = []; me.then = null;
  const all = Object.keys(save.words).filter(id => WORDS[id]), body = $('bookBody'), d = due().length;
  body.replaceChildren();
  if (!all.length) body.append(el('p', { textContent: 'Empty so far. Talk to people and look at things with a sparkle to collect words.' }));
  else {
    body.append(el('p', { textContent: `${all.length} of ${Object.keys(WORDS).length} words found. ${d ? d + ' ready to practise.' : 'All practised for now. They come back in a few days.'} The bar shows how well you know each word.` }),
      el('div', { className: 'row' }, goButton(d ? 'Practise' : 'Practise anyway', practise)));
    for (const [a, name] of [['der', 'der words'], ['die', 'die words'], ['das', 'das words']]) { const l = all.filter(id => WORDS[id][0] === a); if (l.length) body.append(el('h3', { textContent: name }), el('div', { className: 'cards' }, ...l.map(id => card(id)))); }
  }
  if (!$('book').open) $('book').showModal();
}
function practise() {
  const all = Object.keys(save.words).filter(id => WORDS[id]), d = due(), round = [...shuffle(d), ...shuffle(all.filter(id => !d.includes(id)))].slice(0, 8);
  let i = 0, right = 0; const body = $('bookBody');
  const go = () => {
    body.replaceChildren();
    if (i >= round.length) return body.append(el('h3', { textContent: `${right} of ${round.length} right first time` }), el('p', { textContent: 'Words you missed come back sooner.' }), el('div', { className: 'row' }, goButton('Back to the wordbook', openBook)));
    const id = round[i], w = WORDS[id], cb = () => { i++; go(); }, tally = ok => { if (ok) right++; };
    body.append(el('p', { textContent: `Word ${i + 1} of ${round.length}` }));
    if (i % 2 === 0) return quizArticle(body, id, cb, tally);
    const others = shuffle(Object.keys(WORDS).filter(x => x !== id)).slice(0, 3);
    body.append(el('p', { className: 'ask', textContent: `What is “${w[3]}” in German?` }));
    choices(body, shuffle([id, ...others]).map(x => ({ label: WORDS[x][0] + ' ' + WORDS[x][1], lang: 'de', ok: x === id, why: `That means “${WORDS[x][3]}”.`, note: `Richtig! ${w[4]}` })), '', first => { tally(first); grade(id, first); store(); Sound.auto(w[0] + ' ' + w[1]); }, cb);
  };
  go();
}
function finale() {
  Sound.party();
  me.x = save.x = 19; me.y = save.y = 12; me.dir = 'up'; camReady = false;
  if (!calm.matches) confetti = Array.from({ length: 140 }, () => ({ x: Math.random(), y: -Math.random() * 1.2, v: .16 + Math.random() * .2, c: ['#d5222b', '#ffcc00', '#1559b7', '#fff', '#1d7a3e'][Math.floor(Math.random() * 5)] }));
  setTimeout(() => {
    $('bookBody').replaceChildren(el('h3', { textContent: 'You did it! Grandma has her party.' }),
      el('p', { textContent: `You got ${save.first} of ${save.asked} questions right first time and know ${Object.keys(save.words).length} of ${Object.keys(WORDS).length} words.` }),
      el('p', { textContent: 'Everyone is on the town square. Look for sparkles to find the remaining words, and come back in a few days to practise.' }),
      el('div', { className: 'row' }, goButton('Go to the party', () => $('book').close()), el('button', { textContent: 'Open wordbook', onclick: openBook })));
    if (!$('book').open) $('book').showModal();
  }, calm.matches ? 0 : 2600);
}

// ---- Input --------------------------------------------------------------
view.onpointerdown = ev => {
  if (mode !== 'walk') return;
  const b = view.getBoundingClientRect(), wx = (ev.clientX - b.left) / scale + Math.round(cam.x), wy = (ev.clientY - b.top) / scale + Math.round(cam.y);
  // people and things first: their pictures are taller than one tile
  const hit = ENTITIES.filter(e => !absent(e)).filter(e => wx > e.x * T - 5 && wx < (e.x + e.w) * T + 5 && wy < (e.y + 1) * T + 4 && wy > (e.y + 1) * T - (e.kind ? THINGS[e.kind].height : e.word ? 20 : 28)).sort((a, b2) => b2.y - a.y)[0];
  if (hit) return walkTo(hit);
  const x = Math.floor(wx / T), y = Math.floor(wy / T);
  // otherwise the closest place we can stand
  for (let r = 0; r < 5; r++) { const p = findPath((X, Y) => Math.abs(X - x) + Math.abs(Y - y) <= r); if (p) { me.path = p; me.then = null; break; } }
};
addEventListener('keydown', e => {
  if ($('book').open || mode === 'title' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (mode === 'talk') {
    if (e.key === 'Escape') close();
    const n = +e.key; if (n) $('task').querySelectorAll('.opts button, .tiles button')[n - 1]?.click();
    return;
  }
  if (DIRS[e.code]) { e.preventDefault(); keys.delete(e.code); keys.add(e.code); }
  else if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') && !e.repeat && (document.activeElement === view || document.activeElement === document.body)) { const n = nearest(); if (n) { e.preventDefault(); interact(n); } }
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
$('act').onclick = () => { const n = nearest(); if (n) interact(n); };
$('goal').onclick = () => { const e = target(); if (e && mode === 'walk' && !absent(e)) walkTo(e); view.focus({ preventScroll: true }); };
$('leave').onclick = close;
$('hear').onclick = () => talk.line && Sound.say(named(talk.line.say));
$('trans').onclick = () => { save.english = !save.english; store(); showLine(); };
$('bookBtn').onclick = openBook; $('bookClose').onclick = () => $('book').close();
const paintSound = () => { Sound.on = save.sound; $('soundBtn').textContent = save.sound ? 'Sound on' : 'Sound off'; $('soundBtn').setAttribute('aria-pressed', save.sound); };
$('soundBtn').onclick = () => { save.sound = !save.sound; if (!save.sound) Sound.hush(); paintSound(); store(); };
$('title').onsubmit = e => {
  e.preventDefault(); save.name = $('name').value.trim() || save.name || 'Alex';
  $('title').hidden = true; $('hud').hidden = false; mode = 'walk'; camReady = false; hudUpdate(); store(); view.focus({ preventScroll: true });
};
$('again').onclick = () => {
  if ($('again').dataset.sure) { save = { ...fresh(), sound: save.sound }; store(); location.reload(); }
  else { $('again').dataset.sure = 1; $('again').textContent = 'Erase my progress and start over'; }
};

function start(kept) {
  load(kept && kept.save);
  me.x = save.x; me.y = save.y; train = save.q === 0 || save.q === 6 ? 60 : 760;
  if (save.name) { $('newGame').hidden = true; $('play').textContent = 'Continue as ' + save.name; $('again').hidden = false; }
  $('talk').tabIndex = -1; paintSound(); resize(); setUpTown(); hudUpdate();
  if (kept && kept.playing) $('title').requestSubmit();
  requestAnimationFrame(frame);
}
const watch = new ResizeObserver(resize); watch.observe($('game'));
// Signs on buildings use the pixel font, so wait for it before painting the town.
Promise.race([document.fonts.load('700 10px "Pixelify Sans"'), new Promise(r => setTimeout(r, 1500))]).catch(() => {}).then(() => {
  buildWorld();
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ save, playing: mode !== 'title' }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
});
window.Kleinbach = { reach: () => ENTITIES.filter(e => !findPath((x, y) => near(e, x, y))).map(e => e.id), state: () => ({ mode, q: save.q, step: save.step, x: me.x, y: me.y }), steps: () => talk.steps[talk.i] };
}
