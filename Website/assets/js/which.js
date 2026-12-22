// "Which one do I have?": two looks at a real extinguisher, and the ones that do not match fall over.
import { $, $$, T, product, nameOf, picOf, marksOf, pages, esc, sound, still } from './site.js';
const KIND = [ // id, size, height in cm, top, letters, service type
  ['abc-stored-pressure', 5, 52, 'gauge', ['ABC'], 'ps'], ['water-stored-pressure', 9, 64, 'gauge', ['A'], 'w'], ['dry-powder-cartridge', 10, 66, 'knob', ['BC', 'ABC'], 'pc'],
  ['water-cartridge', 9, 66, 'knob', ['A'], 'w'], ['mechanical-foam', 9, 66, 'knob', ['AB'], 'f'], ['dry-powder-trolley', 75, 108, 'wheels', ['BC', 'ABC'], 'pc'],
];
const box = $('.which'), row = $('.wh-row', box), two = $('.wh-2', box), out = $('.wh-out', box); let top = '', let2 = '';
row.innerHTML = KIND.map(([id, s, h], i) => `<li style="--h:${h};--t:${i % 2 ? 1 : -1}"><a href="${pages}products/${id}.html?size=${s}"><img src="${picOf(product(id), s)}" alt="${esc(nameOf(product(id)))}"></a></li>`).join('');
const li = $$('li', row), fits = k => (!top || k[3] === top) && (!let2 || let2 === 'none' || k[4].includes(let2));
const stay = (l, h, p, btns) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>${l}<div class="btns">${btns}</div>`, link = (c, to, t) => `<a class="btn ${c}" href="${pages}${to}">${esc(t)}</a>`;
function show(quiet) {
  const left = KIND.filter(fits), none = let2 === 'none'; let fell = 0;
  li.forEach((l, i) => { const on = !none && left.includes(KIND[i]), was = !l.classList.contains('down'); l.classList.toggle('down', !on); l.style.setProperty('--d', on || !was ? '0s' : `${fell++ * .07}s`); $('a', l).tabIndex = on ? 0 : -1; });
  if (!quiet) for (let i = 0; i < fell; i++) setTimeout(() => sound.click(150 + i * 22, .09, .16), 260 + i * 70);
  row.style.setProperty('--grow', none ? 1 : left.length === 1 ? Math.min(1.7, 114 / left[0][2]) : left.length < 4 ? 1.3 : 1);
  const opts = [...new Set(KIND.filter(k => k[3] === top).flatMap(k => k[4]))].sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
  if (top && two.dataset.top !== top) { two.dataset.top = top; $('.pick', two).innerHTML = [...opts, 'none'].map(o => `<label><input type="radio" name="wl" value="${o}"><span>${o === 'none' ? esc(T('No label left')) : `<i class="marks">${marksOf(o)}</i><em class="skip-l">${o}</em>`}</span></label>`).join(''); }
  two.classList.toggle('on', !!top);
  if (none) out.innerHTML = stay('', T('Then do not trust it'), T('Without a label nobody can know what is inside, and the wrong one can spread a fire. Take it off the wall and have it checked or replaced.'), link('yellow-b', 'contact.html', T('Ask us about it')));
  else if (top && let2 && left.length === 1) {
    const [id, s, , , , t] = left[0], p = product(id), not = p.not[0] ? `<p class="wh-no"><b>${esc(T('Not for'))}</b> ${esc(T(p.not[0]))}</p>` : '';
    out.innerHTML = stay(not, nameOf(p), let2 === 'BC' ? T('For oil, gas and live equipment. BC powder does little on wood or paper.') : T(p.line), link('yellow-b', `service.html?t=${t}`, T('When is it due?')) + link('line-b', `products/${id}.html?size=${s}`, T('See inside it')));
  } else out.innerHTML = `<p class="wh-n"><b>${left.length}</b> ${esc(top ? T('it could be. Now read the letters.') : T('it could be. Look at the top first.'))}</p>`;
}
box.addEventListener('change', e => { if (e.target.name === 'wt') { top = e.target.value; let2 = ''; two.dataset.top = ''; } else let2 = e.target.value; show(); if (let2 && innerWidth < 820) out.scrollIntoView({ block: 'end', behavior: still ? 'auto' : 'smooth' }); });
$('form', box).addEventListener('submit', e => e.preventDefault()); show(true);
