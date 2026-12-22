import { $, $$, T, esc, store, list, sound, still, toast } from './site.js';
import { pictures } from './picto.js';
pictures($('.hang'), ['door', 'sight', 'height', 'risk']);
/* ---------- the building, floor by floor ---------- */
const PER = { low: 300, mid: 150, high: 100 }, NAME = { low: 'Office, school, hotel, home', mid: 'Shop, store, workshop', high: 'Paint, fuel, woodwork' };
const need = f => Math.max(f.a < 100 ? 1 : 2, Math.ceil(f.a / PER[f.r])), q = new URLSearchParams(location.search);
let floors = q.get('area') ? [{ a: Math.min(3000, Math.max(50, +q.get('area') || 600)), r: PER[q.get('risk')] ? q.get('risk') : 'low' }] : store.get('floors', [{ a: 600, r: 'low' }, { a: 600, r: 'low' }, { a: 350, r: 'mid' }]), id = 0; floors.forEach(f => { f.id = id++; });
const ol = $('.floors'), tower = $('.tower'), fname = i => i ? `${T('Floor')} ${i}` : T('Ground floor');
const iso = (x, y, z) => [(x - y) * .866, (x + y) * .5 - z];
function slabs() {
  const live = new Set(), n = floors.length, gap = Math.min(92, 440 / Math.max(1, n));
  floors.forEach((f, i) => {
    let g = $(`#fl${f.id}`, tower); if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'fl' + f.id; g.append(document.createElementNS('http://www.w3.org/2000/svg', 'g')); if (!still) g.firstChild.classList.add('in'); tower.append(g); } live.add(g.id); tower.append(g);
    const s = 62 + 62 * Math.sqrt(f.a / 3000) + 20, h = 13, wall = gap * .52, P = p => p.map(c => iso(...c).map(v => v.toFixed(1)).join(' ')).join('L'), c = need(f), shown = Math.min(c, 30); let d = '';
    const poly = (pts, fill, o = 1) => { d += `<path d="M${P(pts)}Z" fill="${fill}" fill-opacity="${o}"/>`; };
    poly([[-s, -s, 0], [s, -s, 0], [s, s, 0], [-s, s, 0]], '#fff'); poly([[-s, s, 0], [s, s, 0], [s, s, -h], [-s, s, -h]], '#b9c8df'); poly([[s, -s, 0], [s, s, 0], [s, s, -h], [s, -s, -h]], '#8ea5c9');
    poly([[-s, -s, 0], [s, -s, 0], [s, -s, wall], [-s, -s, wall]], '#cfe0f7', .55); poly([[-s, -s, 0], [-s, s, 0], [-s, s, wall], [-s, -s, wall]], '#e8f1fd', .55);
    const pts = Array.from({ length: shown }, (_, k) => { const u = ((k + .5) / shown) * 4, m = Math.floor(u), t = (u - m - .5) * 1.7 * s, e = .84 * s; return iso(...(m === 0 ? [t, -e] : m === 1 ? [e, t] : m === 2 ? [-t, e] : [-e, -t]), 0); }).sort((a, b) => a[1] - b[1]), z = Math.max(.62, 1.15 - shown * .02);
    for (const [x, y] of pts) d += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${z.toFixed(2)})"><ellipse rx="10" ry="5" fill="#0a3f8f" fill-opacity=".25"/><path d="M-6-20q0-5 6-5t6 5V-1q-6 4-12 0z" fill="#d6200f"/><path d="M-6-14h12v6H-6z" fill="#ffde00"/><path d="M-2-29h4v5h-4zM-3-32h10v3H-3z" fill="#14120f"/></g>`;
    g.firstChild.innerHTML = d; g.style.transform = `translateY(${40 - i * gap}px)`;
  });
  $$(':scope>g', tower).forEach(g => { if (!live.has(g.id)) g.remove(); });
}
function sum() { const t = floors.reduce((s, f) => s + need(f), 0); $('.total b').textContent = t; $$('.floors li').forEach((li, k) => { const f = floors[k]; $('.n', li).textContent = need(f); $('.ar', li).textContent = f.a.toLocaleString('en-IN') + ' m²'; }); $('.total-w').textContent = floors.some(f => f.r !== 'low') ? T('Where oil, paint or gas is kept, no one should walk more than 15 m to reach one, so you may need extra.') : T('No one should have to walk more than 20 m to reach one. Draw the floor below to check.'); store.set('floors', floors.map(({ a, r }) => ({ a, r }))); slabs(); }
function rows() {
  ol.innerHTML = floors.map((f, i) => `<li data-i="${i}"><b>${esc(fname(i))}</b><span class="n"></span>${floors.length > 1 ? `<button class="rm" aria-label="${esc(T('Remove'))} ${esc(fname(i))}"><svg><use href="#i-close"/></svg></button>` : '<span></span>'}<label><span class="ar"></span><input type="range" min="50" max="3000" step="50" value="${f.a}" aria-label="${esc(T('Floor area'))}"></label><select aria-label="${esc(T('What kind of place?'))}">${Object.entries(NAME).map(([k, v]) => `<option value="${k}"${f.r === k ? ' selected' : ''}>${esc(T(v))}</option>`).join('')}</select></li>`).join(''); sum();
}
const which = e => floors[e.target.closest('li').dataset.i];
ol.addEventListener('input', e => { if (e.target.type === 'range') which(e).a = +e.target.value; else which(e).r = e.target.value; sum(); });
ol.addEventListener('click', e => { if (e.target.closest('.rm')) { floors.splice(e.target.closest('li').dataset.i, 1); rows(); } });
$('.add-floor').onclick = () => { if (floors.length >= 12) return toast(T('Twelve floors is the most this tool can draw')); floors.push({ ...floors.at(-1), id: id++ }); rows(); sound.click(320, .05, .1); };
$('.total-add').onclick = () => list.add('abc-stored-pressure', 5, floors.reduce((s, f) => s + need(f), 0)); rows();

/* ---------- one floor, drawn ---------- */
const cv = $('.d-c'), g = cv.getContext('2d'), CW = 44, CH = 26, say = $('.d-say'), DIR = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]], ix = (x, y) => y * CW + x;
let wall, ext, far, from, hist = [], cur = null, S = 20, drag = null, foot = 0, raf;
const metre = () => +$('.d-m').value, reach = () => ({ low: 20, high: 15, liq: 15 })[$('.d-r').value], tool = () => $('input[name=tool]:checked').value;
const PRE = {
  office: '3,3,38,3;3,22,38,22;3,3,3,22;38,3,38,22;3,10,12,10;12,3,12,7;21,3,21,10;21,10,38,10;30,3,30,7;3,15,16,15;16,17,16,22;27,15,38,15;27,15,27,19', shop: '6,4,36,4;6,21,36,21;6,4,6,21;36,4,36,21;27,4,27,14;11,8,22,8;11,12,22,12;11,16,22,16', hall: '1,1,42,1;1,24,42,24;1,1,1,24;42,1,42,24;1,8,9,8;9,1,9,5;30,16,42,16;30,18,30,24;16,7,18,7;24,7,26,7;16,17,18,17;24,17,26,17', flat: '10,4,32,4;10,21,32,21;10,4,10,21;32,4,32,21;20,4,20,9;20,12,20,21;10,13,17,13;20,12,28,12;26,4,26,9', empty: '2,2,41,2;2,23,41,23;2,2,2,23;41,2,41,23',
};
const GAPS = { office: '6,22;7,22;8,22;33,10;34,10', shop: '9,21;10,21;11,21', hall: '20,24;21,24;22,24;23,24;1,14;1,15', flat: '15,21;16,21', empty: '20,23;21,23;22,23' }; let doors = [];
const snap = () => { hist.push([wall.slice(), ext.slice()]); if (hist.length > 60) hist.shift(); };
const keep = () => store.set('plan', { w: [...wall].map((v, i) => v ? i : -1).filter(i => i >= 0), e: ext, d: doors });
function preset(k) { wall = new Uint8Array(CW * CH); ext = []; for (const l of PRE[k].split(';')) { const [a, b, c, d] = l.split(',').map(Number); for (let x = a; x <= c; x++) for (let y = b; y <= d; y++) wall[ix(x, y)] = 1; } doors = GAPS[k].split(';').map(p => ix(...p.split(',').map(Number))); doors.forEach(i => { wall[i] = 0; }); hist = []; auto(); }
/* Walking distance to the nearest extinguisher, going round walls */
function walk(src) {
  const D = new Float32Array(CW * CH).fill(1e9), F = new Int32Array(CW * CH).fill(-1), B = [[]]; src.forEach(i => { D[i] = 0; B[0].push(i); });
  for (let b = 0; b < B.length; b++) for (let k = 0; k < (B[b]?.length || 0); k++) { const i = B[b][k], x = i % CW, y = (i / CW) | 0; if (Math.floor(D[i] * 2) < b) continue; for (const [dx, dy, c] of DIR) { const X = x + dx, Y = y + dy, j = ix(X, Y); if (X < 0 || Y < 0 || X >= CW || Y >= CH || wall[j] || (dx && dy && (wall[ix(X, y)] || wall[ix(x, Y)]))) continue; const n = D[i] + c; if (n < D[j] - 1e-4) { D[j] = n; F[j] = i; (B[Math.floor(n * 2)] ||= []).push(j); } } }
  return [D, F];
}
/* The room is whatever you cannot reach from the outside when the doors are shut */
let inside = new Uint8Array(CW * CH);
function rooms() { const out = new Uint8Array(CW * CH), st = []; const shut = new Set(doors); for (let x = 0; x < CW; x++) st.push(ix(x, 0), ix(x, CH - 1)); for (let y = 0; y < CH; y++) st.push(ix(0, y), ix(CW - 1, y)); while (st.length) { const i = st.pop(); if (out[i] || wall[i] || shut.has(i)) continue; out[i] = 1; const x = i % CW; if (x) st.push(i - 1); if (x < CW - 1) st.push(i + 1); if (i >= CW) st.push(i - CW); if (i < CW * (CH - 1)) st.push(i + CW); } let n = 0; for (let i = 0; i < CW * CH; i++) { inside[i] = !out[i] && !wall[i] ? 1 : 0; n += inside[i]; } if (!n) for (let i = 0; i < CW * CH; i++) inside[i] = wall[i] ? 0 : 1; }
function auto() { // Greedy: the wall spot that covers most of what is still uncovered, until nothing is.
  rooms(); ext = []; const lim = reach() / metre(), left = new Set(); inside.forEach((v, i) => v && left.add(i)); const spots = []; inside.forEach((v, i) => { if (v && [1, -1, CW, -CW].some(d => wall[i + d])) spots.push(i); }); const cover = new Map(spots.filter((_, k) => k % 2 === 0 || spots.length < 120).map(i => { const [D] = walk([i]); return [i, D]; })), door = doors.length ? walk(doors)[0] : null;
  while (left.size && ext.length < 40) { let best = -1, bs = 0; for (const [i, D] of cover) { let c = 0; for (const j of left) if (D[j] <= lim) c++; const s = c - (door ? Math.min(door[i], 60) * .25 : 0); if (c && s > bs || (c && best < 0)) { bs = s; best = i; } } if (best < 0) break; ext.push(best); const D = cover.get(best); for (const j of [...left]) if (D[j] <= lim) left.delete(j); }
  const all = [...inside.keys()].filter(i => inside[i]), ds = new Map(ext.map(e => [e, cover.get(e)])), ok = l => all.every(j => l.some(e => ds.get(e)[j] <= lim) || !ext.some(e => ds.get(e)[j] <= lim)); for (const e of [...ext]) { const l = ext.filter(z => z !== e); if (l.length && ok(l)) { ext = l; } }
  const m = metre() ** 2, area = inside.reduce((a, b) => a + b, 0) * m, min = least(area); while (ext.length < min && cover.size) { const [D] = walk(ext); let b = -1, bd = -1; for (const i of cover.keys()) if (D[i] < 1e8 && D[i] > bd) { bd = D[i]; b = i; } if (b < 0 || bd < 2) break; ext.push(b); } calc();
}
const least = a => Math.max(a < 100 ? 1 : 2, Math.ceil(Math.round(a) / ($('.d-r').value === 'low' ? PER.low : PER.high))); // One for every so many square metres, never fewer than two on a floor.
let D0, flash = 0;
function calc() { rooms(); [D0, from] = walk(ext); far = 0; let worst = 0, over = 0, n = 0; const m = metre(), lim = reach(); inside.forEach((v, i) => { if (!v) return; n++; const d = D0[i] * m; if (d > lim) over++; if (d < 1e8 && d > worst) { worst = d; far = i; } }); const a = Math.round(n * m * m), min = least(a), few = ext.length < min; say.textContent = !ext.length ? T('Hang one on a wall to begin.') : over ? `${Math.round(over / n * 100)}% ${T('of this floor is more than')} ${lim} m ${T('from one. Add another.')}` : few ? `${T('Everyone is close to one, but this floor needs at least')} ${min}. ${a.toLocaleString('en-IN')} m².` : `${ext.length} ${ext.length === 1 ? T('is enough.') : T('are enough.')} ${a.toLocaleString('en-IN')} m², ${T('longest walk')} ${Math.round(worst)} m.`; say.classList.toggle('bad', !!over || few && !!ext.length); keep(); paint(); }
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), G1 = [214, 240, 214], G2 = [143, 214, 148], Y1 = [255, 222, 0], R1 = [239, 74, 54];
function paint() {
  const m = metre(), lim = reach(), z = cv.width / CW; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < CW * CH; i++) if (inside[i]) { const d = D0[i] * m / lim, c = d > 1 ? R1 : d > .8 ? mix(G2, Y1, (d - .8) * 5) : mix(G1, G2, d / .8), x = i % CW, y = (i / CW) | 0; g.fillStyle = `rgb(${d > 5 ? R1 : c})`; g.fillRect(x * z, y * z, z + .5, z + .5); }
  g.strokeStyle = '#14120f14'; g.lineWidth = Math.max(1, z * .04); g.beginPath(); for (let x = 0; x <= CW; x++) { g.moveTo(x * z, 0); g.lineTo(x * z, cv.height); } for (let y = 0; y <= CH; y++) { g.moveTo(0, y * z); g.lineTo(cv.width, y * z); } g.stroke();
  g.fillStyle = '#14120f'; for (let i = 0; i < CW * CH; i++) if (wall[i]) { const x = i % CW, y = (i / CW) | 0; g.fillRect(x * z - .4, y * z - .4, z + .8, z + .8); }
  g.fillStyle = '#0a3f8f'; g.font = `600 ${z * .95}px Khand`; g.textAlign = 'center'; if (doors.length) { const d = doors[doors.length >> 1], x = d % CW, y = (d / CW) | 0; g.fillText(T('Door'), (x + .5) * z, (y + (y > CH / 2 ? 2 : -.6)) * z); }
  // The walk from the pointer to the nearest one
  if (cur != null && D0[cur] < 1e8 && !wall[cur]) { const p = [cur]; while (from[p.at(-1)] >= 0) p.push(from[p.at(-1)]); const d = D0[cur] * m, bad = d > lim; g.lineJoin = g.lineCap = 'round'; g.beginPath(); p.forEach((i, k) => g[k ? 'lineTo' : 'moveTo']((i % CW + .5) * z, (((i / CW) | 0) + .5) * z)); g.strokeStyle = '#fff'; g.lineWidth = z * .62; g.stroke(); g.strokeStyle = bad ? '#d6200f' : '#0a3f8f'; g.lineWidth = z * .26; g.setLineDash([z * .5, z * .55]); g.lineDashOffset = -foot * z; g.stroke(); g.setLineDash([]); const x = (cur % CW + .5) * z, y = (((cur / CW) | 0) + .5) * z; g.fillStyle = bad ? '#d6200f' : '#0a3f8f'; g.beginPath(); g.arc(x, y, z * .5, 0, 7); g.fill(); const t = `${d < 10 ? d.toFixed(1) : Math.round(d)} m`; g.font = `700 ${z * 1.5}px Khand`; const w = g.measureText(t).width + z * .9, bx = Math.min(cv.width - w - 4, Math.max(4, x - w / 2)), by = y < z * 4 ? y + z : y - z * 2.9; g.beginPath(); g.roundRect(bx, by, w, z * 1.9, z * .25); g.fill(); g.fillStyle = '#fff'; g.fillText(t, bx + w / 2, by + z * 1.5); }
  for (const i of ext) { const x = (i % CW + .5) * z, y = (((i / CW) | 0) + .5) * z, r = z * .92; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * 1.18, 0, 7); g.fill(); g.fillStyle = '#d6200f'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - r * .26, y - r * .35, r * .52, r * .98, r * .14); g.fill(); g.fillRect(x - r * .09, y - r * .62, r * .18, r * .3); g.fillRect(x - r * .09, y - r * .66, r * .46, r * .13); }
}
const size = () => { const w = cv.parentElement.clientWidth, d = Math.min(devicePixelRatio, 2); S = w / CW; cv.style.height = S * CH + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(S * CH * d); if (D0) paint(); };
const cell = e => { const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * CW), y = Math.floor((e.clientY - r.top) / r.height * CH); return x < 0 || y < 0 || x >= CW || y >= CH ? null : ix(x, y); };
const line = (a, b, f) => { let x = a % CW, y = (a / CW) | 0; const X = b % CW, Y = (b / CW) | 0, dx = Math.abs(X - x), dy = Math.abs(Y - y), sx = x < X ? 1 : -1, sy = y < Y ? 1 : -1; let e = dx - dy; for (; ;) { f(ix(x, y)); if (x === X && y === Y) break; const q = 2 * e; if (q > -dy) { e -= dy; x += sx; } if (q < dx) { e += dx; y += sy; } } };
const put = i => { const t = tool(); if (t === 'wall') { wall[i] = 1; doors = doors.filter(d => d !== i); ext = ext.filter(e => e !== i); } if (t === 'door') { if (wall[i]) { wall[i] = 0; } ext = ext.filter(e => e !== i); } };
const hang = i => { const near = ext.find(e => Math.hypot(e % CW - i % CW, ((e / CW) | 0) - ((i / CW) | 0)) < 1.6); if (near != null) { ext = ext.filter(e => e !== near); return near; } if (wall[i]) { const n = [CW, -CW, 1, -1].map(d => i + d).find(j => inside[j]); if (n == null) return; i = n; } ext.push(i); sound.click(500, .04, .08); return null; };
// With a finger, hanging one is a tap, and moving one is a short hold and a drag, so that a swipe still scrolls the page. Walls and walks are drawn, so there the finger belongs to the floor.
let wait = null; const drop = () => { clearTimeout(wait?.t); wait = null; }, grip = () => { cv.style.touchAction = tool() === 'ext' ? 'pan-y' : 'none'; };
addEventListener('change', grip); setTimeout(grip);
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || tool() !== 'ext') return begin(e); if (cell(e) == null) return; wait = { x: e.clientX, y: e.clientY, e, t: setTimeout(() => { const w = wait; wait = null; if (w) begin(w.e); }, 190) }; });
cv.addEventListener('pointermove', e => { if (wait && Math.hypot(e.clientX - wait.x, e.clientY - wait.y) > 8) drop(); }); cv.addEventListener('pointerup', () => { if (wait) { const w = wait; drop(); begin(w.e); } }); cv.addEventListener('pointercancel', drop);
cv.addEventListener('touchmove', e => { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
const begin = e => { const i = cell(e); if (i == null || e.button) return; try { cv.setPointerCapture(e.pointerId); } catch { } const t = tool(); cur = i; if (t === 'walk') { drag = { t }; return tickOn(); } snap(); if (t === 'ext') { const hit = hang(i); drag = { t, moving: hit, at: i }; } else { drag = { t, at: i }; put(i); } calc(); };
cv.addEventListener('pointermove', e => { const i = cell(e); if (i == null) return; if (drag && drag.t !== 'walk' && i !== drag.at) { if (drag.t === 'ext') { if (drag.moving != null) { ext = ext.filter(x => x !== drag.put); if (!wall[i]) { ext.push(i); drag.put = i; } } } else line(drag.at, i, put); drag.at = i; cur = i; calc(); } else if (i !== cur) { cur = i; paint(); } tickOn(); });
addEventListener('pointerup', () => { drag = null; }); cv.addEventListener('pointerleave', () => { if (!drag) { cur = null; paint(); } });
cv.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -CW, ArrowDown: CW }[e.key]; if (k) { cur = Math.max(0, Math.min(CW * CH - 1, (cur ?? ix(CW >> 1, CH >> 1)) + k)); e.preventDefault(); paint(); } if ((e.key === 'Enter' || e.key === ' ') && cur != null) { e.preventDefault(); snap(); tool() === 'ext' ? hang(cur) : put(cur); calc(); } });
const tickOn = () => { if (raf || still) return; let l = performance.now(); const f = t => { foot += Math.max(0, t - l) * .0021; l = t; if (cur == null) { raf = 0; return; } paint(); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
$('.d-pre').onchange = e => preset(e.target.value); $('.d-m').onchange = calc; $('.d-r').onchange = calc; $('.d-auto').onclick = () => { snap(); auto(); sound.click(500, .05, .1); }; $('.d-undo').onclick = () => { const h = hist.pop(); if (h) { [wall, ext] = h; calc(); } };
$('.d-print').onclick = () => print(); $('.d-add').onclick = () => ext.length && list.add('abc-stored-pressure', 5, ext.length);
new ResizeObserver(size).observe(cv.parentElement); const was = store.get('plan'); if (was?.w?.length) { wall = new Uint8Array(CW * CH); was.w.forEach(i => { wall[i] = 1; }); ext = was.e; doors = was.d || []; calc(); } else preset('office'); size(); document.fonts.ready.then(paint);
