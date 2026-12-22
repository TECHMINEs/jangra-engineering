// A hose down the side of the home page. It fills as you go, and each coupling takes you to a scene.
import { $, $$, T, esc, still } from './site.js';
const NAMES = { hero: 'Start', ask: 'What is burning?', apart: 'Look inside', range: 'The range', try: 'Practise', quick: 'How many', dates: 'Dates', works: 'The works' };
const stops = $$('.scene').map(el => [el, Object.keys(NAMES).find(k => el.classList.contains(k))]).filter(s => s[1]);
const nav = document.createElement('nav'); nav.className = 'hose'; nav.setAttribute('aria-label', T('Scenes on this page'));
nav.innerHTML = `<svg aria-hidden="true"><defs><clipPath id="hose-c"><rect width="40" height="0"/></clipPath></defs><path class="h-t"/><g clip-path="url(#hose-c)"><path class="h-w"/><path class="h-b"/><path class="h-r"/></g><g class="h-n"><path d="M-7-6h14v7h-14zM-5 1h10l-2 15h-6z"/></g></svg>${stops.map(([, k]) => `<button type="button" data-k="${k}"><span>${esc(T(NAMES[k]))}</span></button>`).join('')}`;
$('main').append(nav);
const svg = $('svg', nav), rect = $('rect', nav), tip = $('.h-n', nav), btns = $$('button', nav), xAt = y => 20 + 6 * Math.sin(y / 38); let top = 0, len = 1, max = 1, ys = [], busy = false, last = -1;
function plan() {
  top = 96; len = innerHeight - top - 54; max = Math.max(1, document.documentElement.scrollHeight - innerHeight); svg.setAttribute('height', innerHeight); svg.setAttribute('width', 40);
  let d = `M${xAt(top).toFixed(1)} ${top}`; for (let y = top + 8; y <= top + len; y += 8) d += `L${xAt(y).toFixed(1)} ${y}`; $$('path.h-t,path.h-w,path.h-b,path.h-r', svg).forEach(p => p.setAttribute('d', d));
  ys = stops.map(([el, k]) => k === 'hero' ? 0 : Math.min(max, el.getBoundingClientRect().top + scrollY + Math.max(0, el.offsetHeight - innerHeight) * .25)); btns.forEach((b, i) => { const y = top + len * ys[i] / max; b.style.translate = `${xAt(y).toFixed(1)}px ${y.toFixed(1)}px`; }); last = -1; draw();
}
function draw() {
  busy = false; const y = top + len * Math.min(1, Math.max(0, scrollY / max)); if (Math.abs(y - last) < .2) return; last = y; rect.setAttribute('height', y); const x = xAt(y), a = Math.atan2(xAt(y + 4) - x, 4) * -57.3; tip.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`);
  let on = 0; ys.forEach((v, i) => { if (scrollY >= v - innerHeight * .4) on = i; }); btns.forEach((b, i) => { b.classList.toggle('past', scrollY >= ys[i] - 2); if (i === on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
nav.addEventListener('click', e => { const b = e.target.closest('button'); if (b) scrollTo({ top: ys[btns.indexOf(b)], behavior: still ? 'auto' : 'smooth' }); });
addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(draw); } }, { passive: true });
new ResizeObserver(plan).observe($('main')); addEventListener('resize', plan); plan();
