{
const $ = (s, n = document) => n.querySelector(s);
const phone = $('#phone');
const TOTAL = 180;                 // 3:00 mỗi level
const STARS = [0, 1 / 3, 2 / 3];   // còn quá 2/3 giờ: 3 tim, quá 1/3: 2 tim, còn lại: 1 tim
const wait = ms => new Promise(f => setTimeout(f, ms));
const el = (html, parent) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const n = t.content.firstChild; parent && parent.append(n); return n; };

/* ---------- lưu tiến độ ---------- */
const KEY = 'xep-hop-v1';
const save = Object.assign({ lv: 1, coins: 0, hearts: 0, stars: {}, chests: 0, sound: 1, music: 1, vib: 1, hints: 2, day: '', gift: 0 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

/* ---------- âm thanh ---------- */
let ac;
function tone(f, t = .1, type = 'sine', v = .12, at = 0, to = f) {
  if (!save.sound) return;
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    const o = ac.createOscillator(), q = ac.createGain(), s = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + t);
    q.gain.setValueAtTime(v, s); q.gain.exponentialRampToValueAtTime(.001, s + t);
    o.connect(q).connect(ac.destination); o.start(s); o.stop(s + t);
  } catch {}
}
function noise(t, v = .05) {
  if (!save.sound || !ac) return;
  const b = ac.createBuffer(1, ac.sampleRate * t, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ac.createBufferSource(), q = ac.createGain(), f = ac.createBiquadFilter();
  f.type = 'highpass'; f.frequency.value = 3000; s.buffer = b; q.gain.value = v; s.connect(f).connect(q).connect(ac.destination); s.start();
}
const sfx = {
  pick: () => tone(520, .07, 'sine', .1, 0, 700), put: () => tone(300, .1, 'triangle', .2, 0, 180),
  mix: () => [660, 880, 1180].forEach((f, i) => tone(f, .16, 'sine', .12, i * .06)),
  no: () => tone(190, .2, 'square', .05, 0, 120), cut: () => noise(.12, .12), cook: () => noise(2, .07),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .3, 'triangle', .14, i * .1)),
  lose: () => [440, 370, 294].forEach((f, i) => tone(f, .3, 'triangle', .14, i * .16)), tap: () => tone(620, .06, 'triangle', .1),
};
const buzz = n => { if (save.vib) try { navigator.vibrate?.(n); } catch {} };

/* nhạc nền: hộp nhạc nhẹ, tự tạo bằng WebAudio */
const TUNE = [523, 659, 784, 659, 587, 698, 880, 698, 494, 587, 784, 587, 523, 659, 784, 1047]; let beatNo = 0;
setInterval(() => { if (!save.music || !ac || document.hidden || G?.paused) return; const s = save.sound; save.sound = 1; tone(TUNE[beatNo % 16], .9, 'sine', .022); if (beatNo % 4 === 0) tone(TUNE[beatNo % 16] / 2, 1.6, 'triangle', .02); save.sound = s; beatNo++; }, 420);

/* ---------- khung điện thoại ---------- */
let H = 844, scale = 1;
function fit() {
  const vw = innerWidth, vh = innerHeight;
  scale = Math.min(vw / 390, vh / 700);
  H = Math.min(900, vh / scale);
  phone.style.height = H + 'px';
  phone.style.transform = `scale(${scale}) translate(-50%,-50%)`;
  phone.style.borderRadius = vw / scale > 420 ? '28px' : 0;
}
const toLocal = ev => { const b = phone.getBoundingClientRect(); return [(ev.clientX - b.left) / scale, (ev.clientY - b.top) / scale]; };

/* ================= MÀN CHƠI ================= */
let G = null; // trạng thái level đang chơi

function play(n) {
  stop();
  const L = LEVELS[n - 1], B = SCENE.bounds(L), rows = Math.max(L.rows || 0, ...L.items.map(([id, , y]) => y + ART.items[id].h));
  // vị trí tính theo khung cao 848; màn ngắn hơn thì dồn khoảng trống trước, sau đó mới thu nhỏ
  const over8 = H - 848, gap = L.ty - L.y - B.h / 100 * L.cell; let k = 1, c, pit, by, ty;
  for (; k > .6; k -= .02) {
    c = L.cell * k; pit = L.pit * k;
    by = over8 >= 0 ? L.y + over8 * .4 : Math.max(Math.min(L.y, 112 + .62 * c), L.y + over8 * .5);
    ty = by + B.h / 100 * c + Math.max(gap * k + Math.min(0, over8 * .25), Math.min(gap * k, .62 * c + 6));
    if (ty + rows * pit <= H - 8) break;
  }
  phone.innerHTML = `<div class="fill" id="game">${SCENE.bg(L.bg)}
    <div id="world"><div id="box"></div></div>
    <div class="hud"><div id="time">03:00</div><div id="bar"><i></i>${STARS.map(s => `<span style="left:${4 + s * 132}px">${ART.heart()}</span>`).join('')}</div>
      ${n >= 13 ? `<button id="bulb" class="sq" aria-label="Hint">${ART.bulb}<b>${save.hints || '+'}</b></button>` : ''}<button id="noads" aria-label="Remove ads">${ART.ads}</button><button id="pause" class="sq" aria-label="Pause"></button></div>
    <div class="snap"></div><div class="flash"></div></div>`;
  const world = $('#world'), box = $('#box');
  const bw = B.w / 100 * c, bh = B.h / 100 * c, bx = (390 - bw) / 2;
  box.style.cssText = `left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px`;
  const P = SCENE.PAD / 100 * c, cs = `left:${bx - P}px;top:${by - P - .1 * c}px;width:${bw + 2 * P}px`;
  const cse = el(SCENE.box(L), box); cse.style.cssText = `left:${-P}px;top:${-P - .1 * c}px;width:${bw + 2 * P}px`;
  const ov = SCENE.top(L); if (ov) { const o = el(ov, world); o.style.cssText = cs; o.classList.add('over'); }
  G = { n, L, c, pit, bx, by, tx: (390 - L.cols * pit) / 2, ty, world, items: [], cells: {}, left: TOTAL, on: true, paused: false, idle: 0, wrong: 0, busy: 0 };
  $('.snap').style.cssText = `top:${by - c}px;height:${bh + 2.2 * c}px`;
  world.style.transformOrigin = `50% ${by + bh / 2}px`;
  L.grids.forEach((q, g) => { for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) if (!SCENE.off(q, x, y)) {
    const d = el(`<div class="cell ${q.tag ? 'wd' : ''}">${q.tag ? `<svg viewBox="0 0 200 200"><path d="${ART.wedge(q.tag - 1)}"/></svg>` : ''}</div>`, world), [px, py] = boxPx(g, x, y);
    if (q.tag) { d.style.cssText = `left:${px}px;top:${py}px;width:${2 * c}px;height:${2 * c}px`; G.cells[[g, x, y]] = d; continue; }
    d.style.cssText = `left:${px + 1.5}px;top:${py + 1.5}px;width:${c - 3}px;height:${c - 3}px`; G.cells[[g, x, y]] = d; } });
  (L.locked || []).forEach(([id, g, x, y]) => spawn(id, { g, x, y }).el.classList.add('lock'));
  G.items.forEach(i => i.lock = true);
  L.items.forEach(([id, x, y]) => spawn(id, { g: -1, x, y }));
  const by2 = by + bh + c, spots = [[4, by - 78], [318, by - 74], [8, by2 + 2], [314, by2 + 8], [112, by2 + 22], [214, by2 + 16], [20, by2 + 104], [296, by2 + 112]];
  const kin = CHAPTERS.find(q => q.lv.includes(n)).lv.filter(q => q !== n && LEVELS[q - 1]).flatMap(q => LEVELS[q - 1].props).filter(id => !L.props.includes(id));
  [...L.props, ...new Set(kin)].slice(0, 8).forEach((id, i) => { const t = ART.items[id], k = Math.min(78 / t.w, 92 / t.h, 46), d = el(`<div class="prop">${ART.svg(id)}</div>`, world); d.style.cssText = `left:${spots[i][0]}px;top:${spots[i][1]}px;width:${t.w * k}px;height:${t.h * k}px;transition-delay:${i * .07}s`; });
  if (L.tip) G.tip = el(`<div id="tip" style="top:${ty - 58}px">${L.tip}</div>`, world);
  G.ghost = el('<div id="ghost"></div>', world);
  G.idle = n <= 2 ? 99 : 0; bulbState();
  world.onpointerdown = down; world.onpointermove = move; world.onpointerup = world.onpointercancel = up;
  $('#pause').onclick = pause; $('#noads').onclick = shop; if (n >= 13) $('#bulb').onclick = useHint;
  G.last = performance.now(); G.raf = requestAnimationFrame(tick);
}
function stop() { if (G) { G.on = false; cancelAnimationFrame(G.raf); G = null; } }

const boxPx = (g, x, y) => [G.bx + (G.L.grids[g].x + x) * G.c, G.by + (G.L.grids[g].y + y) * G.c];
const def = i => ART.items[i.id];
const BIG = 1.04; // món trong hộp vẽ nhỉnh hơn ô một chút, món trên bàn vẽ theo cỡ ô của bàn
function posOf(i) { // góc trái trên theo px
  if (i.g >= 0) { const [x, y] = boxPx(i.g, i.x, i.y), t = def(i), m = (BIG - 1) / 2 * G.c; return [x - t.w * m, y - t.h * m]; }
  return [G.tx + i.x * G.pit, G.ty + i.y * G.pit];
}
const shape = id => ART.items[id].cells || Array.from({ length: ART.items[id].w * ART.items[id].h }, (_, k) => [k % ART.items[id].w, k / ART.items[id].w | 0]);
const cellsIn = (id, g) => G.L.grids[g].tag ? [[0, 0]] : shape(id); // khay kẹo: mỗi miếng chiếm đúng 1 ngăn
const fitsIn = (id, g) => (G.L.grids[g].tag || 0) === (ART.items[id].tag || 0);
const move2 = (i, [x, y]) => { i.px = x; i.py = y; i.el.style.transform = `translate(${x}px,${y}px) scale(${i.s / G.c})`; };
const midOf = i => [i.px + def(i).w * i.s / 2, i.py + def(i).h * i.s / 2];
const cornerAt = (id, [x, y], s) => [x - ART.items[id].w * s / 2, y - ART.items[id].h * s / 2];
function spawn(id, at, from) {
  const i = { id, ...at, s: G.pit, uses: G.L.uses?.[id] }, t = ART.items[id];
  i.el = el(`<div class="it">${ART.svg(id)}</div>`, G.world);
  i.el.style.width = t.w * G.c + 'px'; i.el.style.height = t.h * G.c + 'px';
  G.items.push(i);
  if (from) { move2(i, from); i.el.offsetWidth; }
  settle(i); return i;
}
function settle(i) { i.el.classList.toggle('inbox', i.g >= 0); i.s = i.g >= 0 ? G.c * BIG : G.pit; move2(i, posOf(i)); }
function kill(i) { i.dead = true; G.items.splice(G.items.indexOf(i), 1); i.el.classList.add('gone'); const e = i.el; setTimeout(() => e.remove(), 200); }

/* ô trống trên bàn */
function tableFree(id, x, y, skip = []) {
  if (x < 0 || y < 0 || x + ART.items[id].w > G.L.cols) return false;
  const used = new Set(); for (const o of G.items) if (o.g < 0 && !skip.includes(o)) for (const [a, b] of shape(o.id)) used.add(`${o.x + a},${o.y + b}`);
  return shape(id).every(([a, b]) => !used.has(`${x + a},${y + b}`));
}
function findTable(id, near, skip) { // near = [px,py] tâm mong muốn; bỏ trống thì lấy ô đầu tiên từ trên xuống
  const t = ART.items[id], maxY = Math.floor((H - G.ty - 6) / G.pit); let best = null, bd = 1e9;
  for (const lim of [maxY, 14]) {
    for (let y = 0; y + t.h <= lim; y++) for (let x = 0; x + t.w <= G.L.cols; x++) if (tableFree(id, x, y, skip)) {
      if (!near) return { g: -1, x, y };
      const dx = G.tx + (x + t.w / 2) * G.pit - near[0], dy = G.ty + (y + t.h / 2) * G.pit - near[1], d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = { g: -1, x, y }; }
    }
    if (best) return best;
  }
  return { g: -1, x: 0, y: 0 };
}
/* vị trí trong hộp gần món đang cầm nhất */
function boxSpot(i) {
  let best = null, bd = (G.c * .8) ** 2;
  const me = midOf(i), t = def(i);
  G.L.grids.forEach((q, g) => { if (!fitsIn(i.id, g)) return; const sh = cellsIn(i.id, g); for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) {
    if (!sh.every(([a, b]) => G.cells[[g, x + a, y + b]])) continue;
    const [px, py] = boxPx(g, x, y), d = (px + t.w * G.c / 2 - me[0]) ** 2 + (py + t.h * G.c / 2 - me[1]) ** 2;
    if (d < bd) { const hit = over(i, g, x, y); if (!hit.some(o => o.lock || o.busy)) { bd = d; best = { g, x, y, hit }; } }
  } });
  return best;
}
function over(i, g, x, y) {
  const me = new Set(cellsIn(i.id, g).map(([a, b]) => `${x + a},${y + b}`));
  return G.items.filter(o => o !== i && o.g === g && cellsIn(o.id, g).some(([a, b]) => me.has(`${o.x + a},${o.y + b}`)));
}
const ruleOf = (a, b) => G.L.rules.find(r => (r[0] === a.id && r[1] === b.id) || (r[0] === b.id && r[1] === a.id));
function overlap(a, b) {
  const p = def(a), q = def(b), s = a.s, u = b.s;
  const w = Math.min(a.px + p.w * s, b.px + q.w * u) - Math.max(a.px, b.px), h = Math.min(a.py + p.h * s, b.py + q.h * u) - Math.max(a.py, b.py);
  return w > 0 && h > 0 ? w * h / Math.min(p.w * p.h * s * s, q.w * q.h * u * u) : 0;
}
function target(i) { // món đang bị đè, ưu tiên món ghép được
  let ok = null, bad = null, a = .25, b = .4;
  for (const o of G.items) if (o !== i && !o.lock && !o.busy) {
    const v = overlap(i, o), r = v && ruleOf(i, o);
    if (r && v > a) { a = v; ok = o; } else if (!r && o.g < 0 && v > b) { b = v; bad = o; }
  }
  return { ok, bad };
}

/* ---------- kéo thả ---------- */
let D = null;
function down(ev) {
  if (!G?.on || G.paused || D) return;
  const [x, y] = toLocal(ev); let hit = null, bd = 1e9;
  for (const o of G.items) if (!o.lock && !o.busy) {
    const t = def(o), m = 5; if (x < o.px - m || y < o.py - m || x > o.px + t.w * o.s + m || y > o.py + t.h * o.s + m) continue;
    const d = Math.min(...(def(o).tag ? [[.5, .5]] : shape(o.id)).map(([a, b]) => Math.hypot(o.px + (a + .5) * o.s - x, o.py + (b + .5) * o.s - y)));
    if (d < bd) { bd = d; hit = o; }
  }
  if (!hit || bd > hit.s * (def(hit).tag ? 1.3 : .85)) return;
  ev.preventDefault(); G.world.setPointerCapture?.(ev.pointerId);
  hideHint(); G.idle = 0; G.tip?.remove(); G.tip = null;
  { const q = G.pit / hit.s; hit.px = x - (x - hit.px) * q; hit.py = y - (y - hit.py) * q; hit.s = G.pit; } // cầm lên: cỡ như trên bàn
  D = { i: hit, id: ev.pointerId, dx: hit.px - x, dy: hit.py - y - (ev.pointerType === 'touch' ? 14 : 4), from: { g: hit.g, x: hit.x, y: hit.y } };
  hit.el.classList.add('drag'); sfx.pick(); move(ev);
}
function move(ev) {
  if (!D || ev.pointerId !== D.id) return;
  const [x, y] = toLocal(ev), i = D.i; G.idle = 0;
  move2(i, [x + D.dx, y + D.dy]); aim();
}
function aim() {
  clearAim(); const i = D.i, t = target(i);
  if (t.ok) { t.ok.el.classList.add('aim'); return; }
  const s = boxSpot(i); if (s) for (const [a, b] of cellsIn(i.id, s.g)) G.cells[[s.g, s.x + a, s.y + b]].classList.add('on');
}
const clearAim = () => { for (const n of G.world.querySelectorAll('.aim')) n.classList.remove('aim'); for (const n of G.world.querySelectorAll('.cell.on')) n.classList.remove('on'); };
function up(ev) {
  if (!D || ev.pointerId !== D.id) return;
  const { i, from } = D; D = null; clearAim(); i.el.classList.remove('drag');
  if (ev.type === 'pointercancel') return settle(i);
  const t = target(i);
  if (t.ok) return combine(i, t.ok, from);
  const s = boxSpot(i);
  if (s) { // thả vào hộp: món đang nằm ở đó bị đẩy về bàn
    Object.assign(i, { g: s.g, x: s.x, y: s.y }); settle(i); sfx.put(); buzz(8);
    for (const o of s.hit) { Object.assign(o, findTable(o.id, null, [o])); settle(o); }
    return check();
  }
  if (t.bad) { G.wrong++; sfx.no(); buzz([20, 30, 20]); bubble(t.bad); Object.assign(i, from); return settle(i); }
  const near = midOf(i);
  if (near[1] > G.ty - G.c) { Object.assign(i, findTable(i.id, near, [i])); sfx.put(); }
  settle(i);
}
function bubble(o) {
  const t = def(o); o.el.classList.remove('no'); o.el.offsetWidth; o.el.classList.add('no');
  const n = el(`<div class="x"><svg viewBox="0 0 70 70">${ART.p('M8 32Q8 6 35 6T62 32T40 56L30 68L28 57Q8 54 8 32Z', '#3f4a68', 5)}${ART.l('M25 21L46 42M46 21L25 42', '#fb5468', 9)}</svg></div>`, G.world);
  n.style.left = Math.max(34, Math.min(356, o.px + t.w * o.s / 2)) + 'px'; n.style.top = o.py + t.h * o.s * .35 + 'px'; setTimeout(() => n.remove(), 1000);
}

/* ---------- ghép, cắt, nấu ---------- */
async function combine(a, b, from) { // a = món vừa thả, b = món đích
  const S = G, rule = ruleOf(a, b), o = rule[3] || {}, out = rule[2];
  S.wrong = 0;
  if (!o.keep) {
    kill(a); replace(b, out); sfx.mix(); buzz(15); return check();
  }
  const tool = a.id === o.keep ? a : b, thing = tool === a ? b : a;
  const home = tool === a ? from : { g: b.g, x: b.x, y: b.y }, thingHome = thing === a ? from : { g: b.g, x: b.x, y: b.y };
  Object.assign(tool, home); tool.uses--;
  tool.busy = thing.busy = true; S.busy++;
  if (o.act === 'cook') {
    settle(tool); Object.assign(thing, thingHome); thing.el.style.visibility = 'hidden';
    await cook(tool, thing, out[0]); if (G !== S || !S.on) return;
    const mid = midOf(tool);
    smoke(mid);
    const homeMid = [S.tx + (thingHome.x + def(thing).w / 2) * S.pit, S.ty + (thingHome.y + def(thing).h / 2) * S.pit];
    kill(thing); tool.busy = false; const last = tool.uses <= 0; if (last) kill(tool);
    for (const id of out) { const at = findTable(id, last ? mid : thingHome.g < 0 ? homeMid : mid); const n = spawn(id, at, cornerAt(id, mid, S.pit)); n.el.classList.add('pop'); }
  } else {
    if (thing === a) { Object.assign(thing, thingHome); settle(thing); }
    await stroke(tool, thing, o.act); if (G !== S || !S.on) return;
    thing.busy = tool.busy = false;
    if (tool.uses <= 0) kill(tool); else { if (tool.g < 0 && !tableFree(tool.id, tool.x, tool.y, [tool])) Object.assign(tool, findTable(tool.id, null, [tool])); settle(tool); }
    replace(thing, out);
  }
  S.busy--; sfx.mix(); buzz(15); check();
}
function replace(b, out) { // món đích biến thành món mới, giữ nguyên chỗ nếu vừa; cắt ra nhiều miếng thì xếp quanh chỗ cũ
  const t = def(b), id = out[0], n = ART.items[id], at = { g: b.g, x: b.x, y: b.y }, mid = midOf(b);
  const center = b.g < 0 ? [G.tx + (b.x + t.w / 2) * G.pit, G.ty + (b.y + t.h / 2) * G.pit] : null;
  kill(b);
  out.forEach((id, k) => {
    let to = at;
    if (k) to = findTable(id, center);
    else if (at.g >= 0) { const fits = fitsIn(id, at.g) && cellsIn(id, at.g).every(([x, y]) => G.cells[[at.g, at.x + x, at.y + y]]) && !over({ id }, at.g, at.x, at.y).length; if (!fits) to = findTable(id); }
    else if (out.length < 2 && !(n.w === t.w && n.h === t.h)) to = findTable(id, center);
    spawn(id, to, cornerAt(id, mid, G.pit)).el.classList.add('pop');
  });
  stars(mid);
}
async function cook(tool, food, outId) {
  const S = G, t = def(tool), f = def(food), w = Math.min(1.05 / f.w, 1.05 / f.h) * tool.s, x = tool.px + t.w * tool.s / 2, y = tool.py + t.h * tool.s * .46;
  const n = el(`<div class="food">${ART.svg(food.id)}</div>`, S.world); n.style.cssText = `left:${x - f.w * w / 2}px;top:${y - f.h * w / 2}px;width:${f.w * w}px`;
  const pie = el('<div class="pie"></div>', S.world); pie.style.left = x + 'px'; pie.style.top = tool.py - 4 + 'px';
  sfx.cook(); const T = 2000; let g = 0, last = performance.now(), sw = false;
  while (g < T) { await new Promise(requestAnimationFrame); const now = performance.now(); if (G !== S || !S.on) return; if (!S.paused) g += Math.min(100, now - last); last = now; pie.style.setProperty('--a', g / T * 360 + 'deg');
    if (!sw && g > T * .55) { sw = true; const q = ART.items[outId], k = Math.min(1.05 / q.w, 1.05 / q.h) * tool.s; n.innerHTML = ART.svg(outId); n.style.width = q.w * k + 'px'; n.style.left = x - q.w * k / 2 + 'px'; n.style.top = y - q.h * k / 2 + 'px'; } }
  n.remove(); pie.remove();
}
async function stroke(tool, thing, act) {
  const S = G, t = def(tool), q = def(thing), cx = thing.px + (q.w * thing.s - t.w * tool.s) / 2, cy = thing.py + (q.h * thing.s - t.h * tool.s) / 2;
  tool.el.classList.add('act'); const T = act === 'iron' ? 900 : 650; let g = 0, last = performance.now(), k = 0;
  while (g < T) { await new Promise(requestAnimationFrame); const now = performance.now(); if (G !== S || !S.on) return; if (!S.paused) g += Math.min(60, now - last); last = now;
    const a = g / T; if (a * 4 > k) { k++; act === 'iron' ? noise(.15, .03) : act === 'pipe' ? tone(420 + k * 60, .1, 'sine', .07) : sfx.cut(); }
    move2(tool, act === 'iron' ? [cx + Math.sin(a * 12.6) * thing.s * .5, cy] : t.w > t.h ? [cx + Math.sin(a * 25) * thing.s * .22, thing.py + (a * q.h - .5) * thing.s] : [thing.px + (a * q.w - .3) * thing.s, cy + Math.sin(a * 25) * thing.s * .2]); }
  tool.el.classList.remove('act');
}
function burst(cls, [x, y], n, r) {
  for (let k = 0; k < n; k++) { const a = k / n * 6.28 + Math.random(), d = el(`<i class="${cls}" style="left:${x}px;top:${y}px"></i>`, G.world); d.offsetWidth; const m = r * (.6 + Math.random() * .6); d.style.transform = `translate(${Math.cos(a) * m}px,${Math.sin(a) * m - (cls === 'puff' ? 16 : 0)}px) scale(${cls === 'puff' ? 1.4 : .3})`; d.style.opacity = 0; setTimeout(() => d.remove(), 750); }
}
const stars = m => burst('star', m, 8, 48), smoke = m => burst('puff', m, 8, 44);

/* ---------- thắng, thua, giờ ---------- */
function check() {
  if (!G.on || G.busy) return;
  const n = G.items.filter(i => i.g >= 0).reduce((s, i) => s + cellsIn(i.id, i.g).length, 0);
  if (n === Object.keys(G.cells).length && !G.items.some(i => i.g < 0)) win();
}
function tick(now) {
  if (!G?.on) return;
  const dt = Math.min(.25, (now - G.last) / 1000); G.last = now;
  if (!G.paused) {
    G.left = Math.max(0, G.left - dt); if (!D) G.idle += dt;
    const s = Math.ceil(G.left), a = G.left / TOTAL, txt = `0${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
    if (G.txt !== txt) { G.txt = txt; $('#time').textContent = txt; $('#time').classList.toggle('low', s <= 15); $('#bar i').style.width = a * 100 + '%'; document.querySelectorAll('#bar span').forEach((h, k) => h.classList.toggle('off', a <= STARS[k])); }
    if (G.left <= 0) return lose();
    hintTick(dt); if ((G.bt = (G.bt || 0) + dt) > .3) { G.bt = 0; bulbState(); }
  }
  G.raf = requestAnimationFrame(tick);
}
async function win() {
  const S = G; S.on = false; hideHint(); S.tip?.remove();
  const h = STARS.filter(s => S.left / TOTAL > s).length || 1, n = S.n;
  save.stars[n] = Math.max(save.stars[n] || 0, h); save.hearts += h; save.coins += 10; save.lv = Math.max(save.lv, n + 1); store();
  await wait(320); if (G !== S) return;
  $('#game').classList.add('done'); S.world.style.transform = 'scale(1.1)'; sfx.win(); buzz(60);
  $('.snap').classList.add('go'); $('.flash').classList.add('go');
  await wait(1700); if (G !== S) return;
  const L = S.L, list = S.items.filter(i => !i.lock).map(i => [i.id, i.g, i.x, i.y]);
  const v = el(`<div class="veil"><div class="rays"></div>${pills(save.coins - 10, save.hearts - h)}<div class="card"><div class="rib">All Packed!</div><div class="pic">${SCENE.photo(L, list)}</div>
    <div class="pay"><div>${[1, 2, 3].map(k => `<span class="h ${k > h ? 'off' : ''}" style="animation-delay:${.2 + k * .15}s">${ART.heart()}</span>`).join('')}</div><div>${ART.coin}10</div></div><p>${L.say[0]}</p><p>${L.say[1]}</p></div><button class="btn" id="next">Next</button></div>`, phone);
  setTimeout(() => { const p = v.querySelectorAll('.pill span'); if (p[1]) { p[0].textContent = save.coins; p[1].textContent = save.hearts; } }, 900);
  $('#next', v).onclick = () => { sfx.tap(); const end = CHAPTERS.findIndex(c => c.lv[3] === n); end >= 0 ? go(() => home(end)) : n >= LEVELS.length ? go(() => home()) : go(() => play(n + 1)); };
}
function lose() {
  G.on = false; hideHint(); D = null; clearAim(); sfx.lose(); const n = G.n;
  const v = el(`<div class="veil"><div class="card"><div class="rib">Out of time!</div><div class="menu"><p class="note">Almost there! One more go?</p><button class="btn sub" id="again">Try again</button><button class="btn sub" id="tohome">Home</button></div></div></div>`, phone);
  $('#again', v).onclick = () => go(() => play(n)); $('#tohome', v).onclick = () => go(() => home());
}

/* ---------- gợi ý bằng bàn tay: Level 1–12 tự hiện khi đứng yên, từ Level 13 bấm nút bóng đèn ---------- */
function hintTick(dt) {
  const lim = G.n <= 2 ? 2 : G.n <= 4 ? 4 : 5;
  if (G.hint) { const k = (G.hint.t += dt) % 2.2, a = Math.min(1, Math.max(0, (k - .35) / 1.1)), z = a * a * (3 - 2 * a), [p, q] = G.hint.path; G.ghost.style.transform = `translate(${p[0] + (q[0] - p[0]) * z}px,${p[1] + (q[1] - p[1]) * z}px) scale(${G.hint.s / G.c})`; G.ghost.style.opacity = k < .2 ? k * 5 : k > 1.7 ? Math.max(0, (2 - k) / .3) : 1; if (G.hint.t > 6.6 && G.n > 2) { hideHint(); G.idle = 0; } return; }
  if (G.n > 12 || G.busy || D || (G.idle < lim && G.wrong < 3)) return;
  G.wrong = 0; const m = nextMove(); if (m) showHint(m); else G.idle = 0;
}
function showHint(m) {
  const t = def(m.i); G.ghost.innerHTML = ART.svg(m.i.id) + `<div class="hand">${ART.hand}</div>`; G.ghost.style.width = t.w * G.c + 'px'; G.ghost.style.height = t.h * G.c + 'px';
  G.hint = { t: 0, s: m.i.s, path: [[m.i.px, m.i.py], m.to] };
}
function useHint() {
  if (!G?.on || G.paused || G.busy || G.hint) return;
  const m = nextMove(); if (!m) return; // hết món để ghép: nút xám, phần xếp để người chơi tự làm
  if (!save.hints) return ad(() => { save.hints++; store(); bulbState(); });
  save.hints--; store(); sfx.mix(); showHint(m); bulbState();
}
function bulbState() { const b = $('#bulb'); if (b && G) { b.classList.toggle('off', !G.busy && !nextMove()); $('b', b).textContent = save.hints || '+'; } }
function nextMove() {
  for (const [a, b] of G.L.rules) for (const i of G.items) if (i.id === a) for (const o of G.items) if (o !== i && o.id === b) return { i, o, to: cornerAt(i.id, midOf(o), i.s) };
  if (G.n > 2) return null; // từ Level 3 chỉ gợi ý bước ghép, phần xếp để người chơi tự làm
  for (const [id, g, x, y] of G.L.win) { if (G.items.some(o => o.id === id && o.g === g && o.x === x && o.y === y)) continue; const i = G.items.find(o => o.id === id); if (i) return { i, to: [boxPx(g, x, y)[0] - (i.s - G.c) * def(i).w / 2, boxPx(g, x, y)[1] - (i.s - G.c) * def(i).h / 2] }; }
}
function hideHint() { if (G?.hint) { G.hint = null; G.ghost.style.opacity = 0; } }

/* ---------- tạm dừng ---------- */
const icon = {
  snd: `<svg width="34" viewBox="0 0 40 40">${ART.p('M6 15H14L24 7V33L14 25H6Z', '#fff3dc', 3)}${ART.l('M29 14Q34 20 29 26', '#fff3dc', 4)}</svg>`,
  vib: `<svg width="34" viewBox="0 0 40 40">${ART.r(12, 5, 16, 30, 4, '#fff3dc', 3)}${ART.l('M6 13V27M34 13V27', '#fff3dc', 4)}</svg>`,
  mus: `<svg width="34" viewBox="0 0 40 40">${ART.l('M14 30V9L32 6V27', '#fff3dc', 4)}${ART.e(10, 30, 6, 5, '#fff3dc', 2)}${ART.e(28, 27, 6, 5, '#fff3dc', 2)}</svg>`,
  home: `<svg width="36" viewBox="0 0 40 40">${ART.p('M4 21L20 6L36 21H31V34H23V25H17V34H9V21Z', '#fff', 3)}</svg>`,
  re: `<svg width="36" viewBox="0 0 40 40">${ART.l('M31 14A13 13 0 1 0 33 23', '#fff', 6)}${ART.p('M34 5V18H21Z', '#fff', 1)}</svg>`,
  gear: `<svg viewBox="0 0 40 40">${ART.rep(8, i => ART.g(`rotate(${i * 45} 20 20)`, ART.r(16, 1, 8, 12, 2, '#fbc067', 2)))}${ART.e(20, 20, 13, 13, '#fbc067', 3)}${ART.e(20, 20, 5, 5, '#8a3a30', 3)}</svg>`,
  lock: `<svg class="lk" viewBox="0 0 34 40">${ART.l('M9 18V12Q9 4 17 4T25 12V18', '#5f4a40', 5)}${ART.r(4, 17, 26, 20, 5, '#5f4a40', 0)}</svg>`,
};
const pills = (c, h) => `<div class="pills"><div class="pill">${ART.coin}<i class="plus">+</i><span>${c}</span></div><div class="pill">${ART.heart()}<span>${h}</span></div></div>`;
function freeze() { // dừng giờ khi mở popup trong level
  if (!G) return; G.paused = true; if (D) { D.i.el.classList.remove('drag'); Object.assign(D.i, D.from); settle(D.i); clearAim(); D = null; }
}
const unfreeze = () => { if (G) { G.paused = false; G.last = performance.now(); } };

/* chuyển màn: nền hồng khép lại theo hình cái lọ rồi mở ra */
let going = false;
async function go(fn) {
  if (going) return; going = true;
  const v = el(`<svg id="iris" viewBox="0 0 390 ${H}"><path fill="#e8a0b8" fill-rule="evenodd"/></svg>`, phone), P = $('path', v), cy = H * .5;
  const hole = s => P.setAttribute('d', `M-10-10H400V${H + 10}H-10Z` + (s > .01 ? `M${195 - 68 * s} ${cy - 170 * s}H${195 + 68 * s}Q${195 + 78 * s} ${cy - 140 * s} ${195 + 58 * s} ${cy - 118 * s}Q${195 + 104 * s} ${cy - 60 * s} ${195 + 104 * s} ${cy + 20 * s}V${cy + 130 * s}Q${195 + 104 * s} ${cy + 170 * s} ${195 + 64 * s} ${cy + 170 * s}H${195 - 64 * s}Q${195 - 104 * s} ${cy + 170 * s} ${195 - 104 * s} ${cy + 130 * s}V${cy + 20 * s}Q${195 - 104 * s} ${cy - 60 * s} ${195 - 58 * s} ${cy - 118 * s}Q${195 - 78 * s} ${cy - 140 * s} ${195 - 68 * s} ${cy - 170 * s}Z` : ''));
  const run = async (a, b, T) => { const t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / T); hole(a + (b - a) * k * k * (3 - 2 * k)); if (k >= 1) return; await new Promise(requestAnimationFrame); } };
  await run(4.6, 0, 420); fn(); phone.append(v); if (G) G.paused = true; await wait(120); await run(0, 4.6, 420);
  v.remove(); going = false; if (G && !$('.veil')) unfreeze();
}

/* quảng cáo giả lập: đếm 3 giây rồi nhận thưởng */
async function ad(done) {
  freeze(); const v = el('<div class="veil ad"><b>Ad demo</b><span>3</span></div>', phone);
  for (let k = 3; k; k--) { $('span', v).textContent = k; await wait(1000); }
  v.remove(); done(); if (!$('.veil')) unfreeze();
}
function toast(t) { const n = el(`<div class="toast sm">${t}</div>`, phone); setTimeout(() => n.remove(), 1500); }

function pause() {
  if (G && !G.on || going || $('.veil')) return;
  freeze(); sfx.tap(); const n = G?.n, tg = (k, i, l) => `<button class="sq ${save[k] ? '' : 'off'}" data-k="${k}" aria-label="${l}">${icon[i]}</button>`;
  const v = el(`<div class="veil"><div class="card"><div class="rib">${n ? 'Pause' : 'Setting'}</div><button class="close" aria-label="Close">X</button><div class="menu">
    <div class="tog">${tg('sound', 'snd', 'Sound')}${tg('music', 'mus', 'Music')}${tg('vib', 'vib', 'Vibration')}</div>
    ${n ? `<div class="two"><button class="btn sub" id="tohome" aria-label="Home">${icon.home}</button><button class="btn" id="again" aria-label="Replay">${icon.re}</button></div>` : '<div class="two txt"><button class="btn sub" data-demo="1">Policy</button><button class="btn sub" data-demo="1">Restore purchase</button></div>'}
    <p class="note">Select level (test only)</p><div class="lv">${LEVELS.map((_, k) => `<button data-n="${k + 1}" class="${k + 1 === n ? 'on' : ''}">${k + 1}</button>`).join('')}</div></div></div></div>`, phone);
  v.onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return; sfx.tap();
    if (b.dataset.k) { save[b.dataset.k] ^= 1; store(); b.classList.toggle('off', !save[b.dataset.k]); }
    else if (b.dataset.demo) toast('Demo only');
    else if (b.dataset.n) go(() => play(+b.dataset.n));
    else if (b.id === 'again') go(() => play(n));
    else if (b.id === 'tohome') go(() => home());
    else { v.remove(); unfreeze(); }
  };
}

/* ---------- cửa hàng: chỉ để xem, không bán thật ---------- */
const PACKS = [['Mini Bundle', 1, 300, '0.99'], ['Cheery Bundle', 3, 500, '1.99', 'Popular'], ['Sugar Bundle', 4, 1000, '2.99'], ['Starry Bundle', 8, 2000, '4.99', '40% off'], ['Royal Bundle', 10, 3000, '6.99', 'Top deal']];
function shop() {
  if (G && !G.on || going || $('.veil') || $('#shop')) return; freeze(); sfx.tap();
  const buy = p => `<button class="buy">$${p}</button>`;
  const v = el(`<div id="shop"><div class="awn"></div>${pills(save.coins, save.hearts)}<div class="roll"><h3>Bundles</h3>
    <div class="row big"><div class="ic">${ART.ads}</div><div><b>No Ads, 3 days</b><p>${ART.coin}500</p></div>${buy('2.99')}</div>
    <div class="row big b2"><div class="ic">${ART.ads}</div><div><b>Premium Set</b><p>No ads for good</p><p>${ART.bulb}x2 ${ART.coin}600</p></div>${buy('4.99')}</div>
    ${PACKS.map(([n, h, c, p, t]) => `<div class="row">${t ? `<em>${t}</em>` : ''}<div class="ic">${ART.coins(Math.min(10, 2 + c / 400 | 0))}</div><div><b>${n}</b><p>${ART.bulb}x${h} ${ART.coin}${c}</p></div>${buy(p)}</div>`).join('')}
    <h3>Coins</h3><div class="trio">${[[800, '0.99', 4], [2000, '1.99', 7], [5500, '4.99', 10]].map(([c, p, k]) => `<div>${ART.coins(k)}<b>${c}</b>${buy(p)}</div>`).join('')}</div></div>
    ${G ? '<button class="close" aria-label="Close">X</button>' : ''}</div>`, phone);
  if (!G) { v.style.bottom = '80px'; navOn('shop'); }
  v.onclick = ev => { if (ev.target.closest('.buy')) { sfx.tap(); toast('Demo only'); } else if (ev.target.closest('.close')) { sfx.tap(); v.remove(); unfreeze(); } };
}
const navOn = k => document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.t === k));

/* ---------- quà hằng ngày: mở sau Level 12 ---------- */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const gift = () => { if (save.day !== today()) { save.day = today(); save.gift = 0; store(); } return save.gift; };
function daily() {
  if ($('.veil')) return; sfx.tap(); const v = el('<div class="veil"><div class="dly"></div></div>', phone); let timer;
  const draw = () => {
    const k = gift(), row = (n, i) => `<div class="st ${k > i ? 'ok' : k < i ? 'dim' : ''}"><i>${k > i ? '✓' : ''}</i>${ART.bulb}<b>x${n}</b>${k === i ? `<button class="buy" data-g="${n}">Free ▶</button>` : k < i ? '<span class="buy dimb">Free ▶</span>' : ''}</div>`;
    $('.dly', v).innerHTML = `${[34, 100, 176, 242].map(x => `<u style="left:${x}px"></u>`).join('')}<button class="close" aria-label="Close">X</button><h3>Gift of the Day</h3><div class="d1">${ART.bulb}<b>x1</b>${k ? '<span class="cd2"></span>' : '<button class="buy" data-g="1">Free</button>'}</div><div class="d2">${row(2, 1)}${row(4, 2)}</div>`; clock();
  };
  const clock = () => { const c = $('.cd2', v); if (!c) return; const n = new Date(), e = new Date(n); e.setHours(24, 0, 0, 0); const s = (e - n) / 1000 | 0; c.textContent = [s / 3600 | 0, (s / 60 | 0) % 60, s % 60].map(x => String(x).padStart(2, '0')).join(':'); };
  draw(); timer = setInterval(clock, 1000);
  v.onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return; sfx.tap();
    if (b.dataset.g) { const give = () => { save.hints += +b.dataset.g; save.gift++; store(); sfx.mix(); toast('+' + b.dataset.g + ' hint'); draw(); }; +b.dataset.g > 1 ? ad(give) : give(); }
    else { clearInterval(timer); v.remove(); const q = $('#cal u'); if (q) q.hidden = gift() > 0; }
  };
}

/* ================= SỔ CHAPTER ================= */
const FURNI = [ // món quà trong rương mỗi chapter
  `<path d="M14 58L22 20Q60 6 100 20L108 58ZM14 58H108V70H14ZM22 70V92M100 70V92" fill="#e9a06a" stroke="#6a3b33" stroke-width="5" stroke-linejoin="round"/><path d="M24 50H98V62H24Z" fill="#fff3dc" stroke="#6a3b33" stroke-width="4"/>`,
  `<path d="M38 40L46 8H78L88 40Z" fill="#fbd35c" stroke="#6a3b33" stroke-width="5" stroke-linejoin="round"/><path d="M63 40V88M42 92H84" fill="none" stroke="#6a3b33" stroke-width="8" stroke-linecap="round"/>`,
  `<rect x="14" y="34" width="94" height="12" rx="5" fill="#e9a06a" stroke="#6a3b33" stroke-width="5"/><path d="M24 48V92M98 48V92" stroke="#6a3b33" stroke-width="8" stroke-linecap="round"/><rect x="46" y="12" width="28" height="22" rx="6" fill="#a9c8f0" stroke="#6a3b33" stroke-width="4"/>`,
  `<rect x="32" y="4" width="58" height="92" rx="8" fill="#efe6e2" stroke="#6a3b33" stroke-width="5"/><path d="M61 4V96" stroke="#6a3b33" stroke-width="4"/><path d="M53 36V60M69 36V60" stroke="#a88f88" stroke-width="5" stroke-linecap="round"/>`,
  `<path d="M20 50Q20 16 61 16T102 50V80H20Z" fill="#f58fb2" stroke="#6a3b33" stroke-width="5"/><rect x="10" y="48" width="102" height="36" rx="12" fill="#fbb4cd" stroke="#6a3b33" stroke-width="5"/>`];
async function home(from) {
  stop(); const next = save.lv, max = CHAPTERS[CHAPTERS.length - 1].lv[3], cur = Math.max(0, CHAPTERS.findIndex(c => c.lv.includes(Math.min(next, max))));
  const reward = from !== undefined && save.chests <= from; let ch = from ?? cur;
  const draw = land => {
    const C = CHAPTERS[ch], built = next <= LEVELS.length, done = land ? 3 : C.lv.filter(n => save.stars[n]).length, k = Math.min(1, (H - 200) / 606);
    phone.innerHTML = `<div class="fill" id="home"><svg class="bg" viewBox="0 0 390 900" preserveAspectRatio="xMidYMax slice"><rect width="390" height="900" fill="#80493a"/>${ART.rep(8, i => ART.l(`M0 ${i * 74 + 60}H390`, '#6b392f', 3))}<path d="M210 90L390 90V320Z" fill="#fff" opacity=".08"/><g transform="translate(0 660)"><rect width="390" height="260" fill="#f0bfb8"/><g transform="rotate(-24)">${ART.rep(9, i => `<rect x="${i * 92 - 180}" y="-60" width="46" height="560" fill="#c9484f" opacity=".45"/><rect x="-180" y="${i * 92 - 60}" width="800" height="46" fill="#c9484f" opacity=".45"/>`)}</g><rect y="-6" width="390" height="16" fill="#5a2a26" opacity=".3"/></g></svg>
      <div class="shelf"></div><button id="gear" aria-label="Setting">${icon.gear}</button>${pills(save.coins - (land ? 100 : 0), save.hearts)}
      <div id="desk" style="top:${86 + Math.max(0, H - 848) * .4}px;transform:scale(${k})"><button id="cal" class="${next > 12 ? '' : 'lk'}" aria-label="Gift of the day">${ART.cal}${next > 12 ? `<u ${gift() ? 'hidden' : ''}>!</u>` : '<b>LV.13</b>'}</button>
        <div class="cover"></div><i class="mk m1"></i><i class="mk m2"></i><i class="mk m3"></i><div class="pg p3"></div><div class="pg p2"></div><div class="pg left"></div>
        <div class="pg main"><div class="pageno">${ch + 1}/30</div><h2>Chapter ${ch + 1}</h2><h1>${C.name}</h1>
          <div class="prog"><i style="width:${done * 25}%"></i>${ART.chest}</div>
          <div class="cards ${land ? 'land' : ''}">${C.lv.map((n, i) => { const L = LEVELS[n - 1], s = save.stars[n], now = n === next && !s; return `<button class="cd ${now ? 'now' : s ? '' : 'no'}" data-n="${n}" style="--d:${i * .16}s" ${s || (now && L) ? '' : 'disabled'}><div class="pc">${s ? SCENE.photo(L, L.win) : now ? ART.mascot : icon.lock}</div><b><i>${n}</i></b>${s || now ? `<div class="hs">${[1, 2, 3].map(q => `<span class="${q > (s || 0) ? 'off' : ''}">${ART.heart()}</span>`).join('')}</div>` : ''}<span class="nm">${L ? L.name : C.soon[i]}</span></button>`; }).join('')}</div></div>
        ${[60, 74, 186, 200, 300, 314, 400].map((y, i) => i % 2 && i < 6 ? '' : `<i class="ring" style="top:${y + 96}px"></i>`).join('')}
        <button class="arr" style="top:380px" id="prev" ${ch ? '' : 'disabled'} aria-label="Previous chapter">‹</button><button class="arr" style="top:424px" id="nextc" ${ch < CHAPTERS.length - 1 ? '' : 'disabled'} aria-label="Next chapter">›</button>
        ${land ? '' : `<button class="btn" id="go">Level ${Math.min(next, max)}</button><button id="noads" aria-label="Remove ads">${ART.ads}</button>`}</div>
      <div id="nav"><button data-t="shop">${ART.house}<span>SHOP</span></button><button data-t="home" class="on">${ART.openBook}<span>HOME</span></button><button data-t="lock">${ART.stump}<span>LV.25</span></button></div></div>`;
    $('#gear').onclick = pause; $('#cal').onclick = () => next > 12 ? daily() : toast('Opens at Level 13');
    if (!land) { $('#go').onclick = () => { sfx.tap(); built ? go(() => play(next)) : toast('Coming soon'); }; $('#noads').onclick = shop; }
    phone.querySelectorAll('.cd').forEach(b => b.onclick = () => { sfx.tap(); go(() => play(+b.dataset.n)); });
    $('#prev').onclick = () => { if (ch) { ch--; sfx.tap(); draw(); } }; $('#nextc').onclick = () => { if (ch < CHAPTERS.length - 1) { ch++; sfx.tap(); draw(); } };
    $('#nav').onclick = ev => { const t = ev.target.closest('button')?.dataset.t; if (t === 'shop') shop(); else if (t === 'home') { sfx.tap(); $('#shop')?.remove(); navOn('home'); } else if (t) toast('Opens at Level 25'); };
  };
  if (reward) { // đủ 4 level: ảnh rơi vào sổ, mở rương +100 xu rồi lật sang chapter mới
    save.chests = from + 1; save.coins += 100; store(); draw(true);
    const alive = () => $('#home') && !G; await wait(1500); if (!alive()) return; $('.prog i').style.width = '100%'; await wait(700); if (!alive()) return;
    const v = el(`<div class="veil chest"><div class="gb">${ART.chest}</div></div>`, phone); await wait(1300); if (!v.isConnected) return; sfx.win(); buzz(60);
    $('.gb', v).remove(); el(`<div class="fur"><svg viewBox="0 0 122 100">${FURNI[from % 5]}</svg></div>`, v); el('<div class="toast hold">+100</div>', v);
    const cs = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.28, d = el(`<div class="cn">${ART.coin}</div>`, v); d.offsetWidth; d.style.transform = `translate(${Math.cos(a) * 112}px,${Math.sin(a) * 112}px)`; return d; });
    for (let i = 0; i < 34; i++) { const d = el(`<i class="cf" style="background:${['#ffe45c', '#7be05a', '#ee5a94', '#6f8cf0'][i % 4]};border-radius:${i % 3 ? 2 : 9}px"></i>`, v); d.offsetWidth; d.style.transform = `translate(${(Math.random() - .5) * 380}px,${(Math.random() - .35) * 560}px) rotate(${Math.random() * 900}deg)`; }
    await wait(1500); if (!v.isConnected) return; v.classList.add('clr');
    cs.forEach((d, i) => { d.style.transitionDelay = i * .05 + 's'; d.style.transform = `translate(46px,${-H / 2 + 60}px) scale(.5)`; d.style.opacity = .2; }); $('.fur', v).classList.add('fly'); $('.pill span').textContent = save.coins; sfx.mix();
    await wait(1100); if (!v.isConnected) return; v.remove(); ch = Math.min(from + 1, CHAPTERS.length - 1); draw(); $('.main').classList.add('turn');
    if (next > 12) { await wait(900); if (alive() && !$('.veil') && !$('#shop') && !going) daily(); }
  } else draw();
}

/* ---------- khởi động ---------- */
$('#defs defs').innerHTML = ART.defs();
const refreshDefs = new MutationObserver(() => { const d = ART.defs(); if (d.length !== refreshDefs.n) { refreshDefs.n = d.length; $('#defs defs').innerHTML = d; } });
refreshDefs.n = 0; refreshDefs.observe(phone, { childList: true, subtree: true });
fit(); addEventListener('resize', fit);
document.addEventListener('visibilitychange', () => { if (document.hidden && G?.on && !G.paused && !going) pause(); });
document.addEventListener('gesturestart', e => e.preventDefault());
(async () => { // màn loading
  phone.innerHTML = `<div class="fill" id="load">${SCENE.bg(LEVELS[0].bg)}<h1>Pack the Box</h1><div class="art">${SCENE.photo(LEVELS[0], LEVELS[0].win)}</div><div class="ldb"><i></i></div><p>Loading...</p></div>`;
  await wait(1700); if (G || $('#home')) return; go(() => save.lv === 1 ? play(1) : home());
})();
window.__t = { get G() { return G; }, play, home, save }; // dùng cho kiểm thử tự động
}
