/* Fifteen years on the wall: the service table drawn as one line per type, with a year you can drag. The table itself supplies the figures. */
import { $, $$, T, esc, still, sound } from './site.js';
const sec = $('.often'), old = $('.scroll', sec), END = 15;
const rows = $$('tbody tr', old).map(r => { const [, , refill, test, life] = $$('td', r).map(d => parseInt(d.textContent, 10)); return { name: $('th', r).innerHTML, refill, test, life }; });
const marks = r => Array.from({ length: r.life }, (_, i) => i + 1).map(y => y === r.life ? `<i class="yr-x" data-y="${y}" style="--at:${y}"></i>` : y % r.refill && y % r.test ? `<i class="yr-s" data-y="${y}" style="--at:${y}"></i>` : `<i class="${y % r.refill ? '' : 'yr-r '}${y % r.test ? '' : 'yr-t'}" data-y="${y}" style="--at:${y}"></i>`).join('');
const box = document.createElement('div'); box.className = 'yr';
box.innerHTML = `<div class="yr-c"><ol>${rows.map(r => `<li style="--l:${r.life}"><b>${r.name}</b><span class="yr-l">${marks(r)}</span><em></em></li>`).join('')}</ol><div class="yr-h" aria-hidden="true"><div><span></span></div></div><div class="yr-a"><input type="range" min="0" max="${END}" step="1" value="0" aria-label="${esc(T('Years since it was made'))}"></div></div>
<ul class="yr-k"><li><i class="yr-s"></i>${esc(T('Yearly service'))}</li><li><i class="yr-r"></i>${esc(T('Refill'))}</li><li><i class="yr-t"></i>${esc(T('Pressure test'))}</li><li><i class="yr-x"></i>${esc(T('Replace it'))}</li></ul>`;
old.before(box); const more = document.createElement('details'); more.className = 'yr-d'; more.innerHTML = `<summary>${esc(T('See it as a table'))}</summary>`; old.before(more); more.append(old);

const input = $('input', box), flag = $('.yr-h span', box), track = $('.yr-h', box), li = $$('.yr li', sec).slice(0, rows.length), say = li.map(l => $('em', l));
let y = 0, to = 0, last = -1, raf = 0, held = false;
const due = (r, n) => n >= r.life ? T('Replace it') : !n ? T('New') : n % r.refill && n % r.test ? T('Yearly service') : [n % r.refill ? '' : T('Refill'), n % r.test ? '' : T('Pressure test')].filter(Boolean).join(' + ');
function paint() {
  box.style.setProperty('--y', y.toFixed(3)); const n = Math.round(y); if (n === last) return;
  if (last >= 0 && held) sound.click(640 + n * 40, .025, .05); last = n; input.value = n; input.setAttribute('aria-valuetext', `${T('Year')} ${n}`); flag.textContent = `${T('Year')} ${n}`;
  rows.forEach((r, i) => { const t = due(r, n), l = li[i]; if (say[i].textContent !== t) say[i].textContent = t; l.classList.toggle('gone', n >= r.life); l.classList.toggle('big', n > 0 && n < r.life && !(n % r.refill && n % r.test)); $$('.yr-l i', l).forEach(m => { m.classList.toggle('on', +m.dataset.y <= n); m.classList.toggle('now', +m.dataset.y === n); }); });
}
let then = 0; const step = t => { const d = to - y, f = Math.min(3, (t - then) / 16.7); then = t; y = Math.abs(d) < .004 ? to : y + d * (1 - (held ? .55 : .86) ** f); paint(); raf = y === to ? 0 : requestAnimationFrame(step); };
const go = v => { to = Math.max(0, Math.min(END, v)); if (still) { y = to; paint(); } else if (!raf) { then = performance.now() - 16; raf = requestAnimationFrame(step); } };
const at = e => { const b = track.getBoundingClientRect(); return (e.clientX - b.left) / b.width * END; };
const area = $('.yr-c', box); let show = 0;
// A finger that is only passing on its way down the page changes nothing: it has to tap, or move sideways.
let from = null; const grab = e => { from = null; clearInterval(show); sound.click(640, .025, .05); held = true; area.setPointerCapture(e.pointerId); go(at(e)); input.focus({ preventScroll: true }); };
area.addEventListener('pointerdown', e => { if (e.button) return; if (e.pointerType === 'mouse') { grab(e); e.preventDefault(); } else from = e.clientX; });
area.addEventListener('pointermove', e => { if (from != null && Math.abs(e.clientX - from) > 7) grab(e); if (held) go(at(e)); });
area.addEventListener('pointerup', e => { if (from != null) grab(e); }); area.addEventListener('pointercancel', () => { from = null; });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) area.addEventListener(n, e => { if (held && (n !== 'lostpointercapture' || e.target === area)) { held = false; go(Math.round(to)); } });
input.addEventListener('input', () => { clearInterval(show); go(+input.value); });
paint();
/* Walks itself to year five the first time it is seen. */
new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); if (still) return go(5); let n = 0; show = setInterval(() => { go(++n); if (n >= 5) clearInterval(show); }, 420); }, { threshold: .45 }).observe(box);
