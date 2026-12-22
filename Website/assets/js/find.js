import { pictures } from './picto.js';
import './which.js';
import { $, $$, T, product, nameOf, picOf, marksOf, pages, esc, DATA } from './site.js';
pictures(document.querySelector('.nevers'), ['oil', 'live', 'jet', 'stay']);
const form = $('#finder'), out = $('.find-a'), q = new URLSearchParams(location.search);
(q.get('burning') || '').split('').forEach(b => { const i = $(`input[name=b][value="${b}"]`); if (i) i.checked = true; });
const pl = q.get('place') && $(`input[name=p][value="${CSS.escape(q.get('place'))}"]`); if (pl) { pl.checked = true; if (!q.get('burning')) ['B', 'E'].forEach(b => { $(`input[name=b][value=${b}]`).checked = true; }); }

const SIZE = { home: { any: 4, light: 2, trained: 4 }, office: { any: 5, light: 2, trained: 5 }, public: { any: 5, light: 4, trained: 5 }, works: { any: 5, light: 4, trained: 10 }, vehicle: { any: 2, light: 1, trained: 2 } };
function choose(burn, place, who) {
  const real = burn.filter(b => b !== 'F'), why = [], also = [];
  const fits = p => p.classes && real.every(b => p.classes.includes(b));
  let id = 'abc-stored-pressure', size = SIZE[place][who];
  if (real.join() === 'A' && place !== 'vehicle' && who !== 'light') { id = who === 'trained' ? 'water-cartridge' : 'water-stored-pressure'; size = 9; why.push(T('Water soaks in and cools, so embers do not start up again.')); }
  else if (place === 'works' && who === 'trained' && !real.includes('E')) { if (real.includes('B') && !real.includes('C')) { id = 'mechanical-foam'; size = 9; why.push(T('Foam lies on top of burning liquid and keeps the vapour down.')); } else { id = 'dry-powder-cartridge'; size = 10; why.push(T('The gas stays sealed until it is needed, which suits a works with its own maintenance.')); } }
  else why.push(T('One extinguisher covers everything you ticked.'));
  const p = product(id);
  if (p.type === 'Stored pressure') why.push(T('The gauge shows it is ready, and letting go of the lever stops it.'));
  if (place === 'vehicle') why.push(T('Small enough for a bracket by the seat.')); if (who === 'light' && place !== 'vehicle') why.push(T('Light enough to lift with one hand.'));
  if (place === 'works' && real.some(b => 'BC'.includes(b))) also.push(['dry-powder-trolley', 75]);
  for (const o of DATA.products) if (o.id !== id && fits(o) && !also.some(a => a[0] === o.id) && also.length < 2 && !(place === 'vehicle' || (who === 'light' && o.unit === 'L'))) also.push([o.id, o.show]);
  const no = []; if (real.includes('E')) no.push(T('Keep water and foam away from it: both carry current.')); if (real.includes('B') && real.includes('A') === false) no.push(T('Never throw water on it.')); if (id.startsWith('abc') && real.includes('E')) no.push(T('Powder leaves a fine dust, so clean electronics soon after.'));
  return { p, size, why, also, no };
}
function show() {
  const burn = $$('input[name=b]:checked').map(i => i.value), place = form.p.value, who = form.w.value;
  if (!burn.length) { out.innerHTML = `<div class="ans-empty"><div class="ans-who" aria-hidden="true">${DATA.products.filter(p => p.classes).map((p, i) => `<img src="${picOf(p, p.show)}" alt="" style="--i:${i}">`).join('')}</div><span class="marks">${marksOf('ABCE')}</span><p>${esc(T('Tick what could burn, and your answer appears here.'))}</p></div>`; return; }
  const oil = burn.includes('F'), only = oil && burn.length === 1, oilNote = `<li class="no">${esc(T('Hot cooking oil needs a wet chemical extinguisher, class F. It is not in our range, so ask us and we will tell you honestly what to buy. Keep a fire blanket or a tight lid by the stove.'))}</li>`;
  if (only) { out.innerHTML = `<h2>${esc(T('This one needs a wet chemical type'))}</h2><ul class="ans-why">${oilNote}<li class="no">${esc(T('Never throw water on it.'))}</li><li>${esc(T('Turn off the gas, slide a lid over the pan and leave it covered until it is cold.'))}</li><li>${esc(T('Tick what else is in the kitchen, such as electrics or paper, for the second extinguisher.'))}</li></ul><div class="btns"><a class="btn red-b" href="${pages}contact.html">${esc(T('Ask us'))}</a></div>`; return; }
  const r = choose(burn, place, who), u = T(r.p.unit), prev = out.dataset.k, key = r.p.id + r.size; out.dataset.k = key;
  out.innerHTML = `<div class="ans-top"><img src="${picOf(r.p, r.size, false)}" alt=""${prev === key ? ' style="animation:none"' : ''}><div><span class="marks">${marksOf(r.p.classes)}</span><h2>${esc(T(r.p.name))}, ${r.size} ${esc(u)}</h2><p>${esc(T(r.p.type))}</p></div></div>
    <ul class="ans-why">${r.why.map(w => `<li>${esc(w)}</li>`).join('')}${r.no.map(w => `<li class="no">${esc(w)}</li>`).join('')}${oil ? oilNote : ''}</ul>
    ${r.also.length ? `<div class="ans-also">${r.also.map(([i, s]) => `<a href="${pages}products/${i}.html"><img src="${picOf(product(i), s)}" alt=""><span>${esc(T('Also works:'))}<br>${esc(nameOf(product(i)))}</span></a>`).join('')}</div>` : ''}
    <div class="btns"><button class="btn red-b" data-add="${r.p.id}:${r.size}">${esc(T('Add to enquiry'))}</button><a class="btn line-b" href="${pages}products/${r.p.id}.html?size=${r.size}">${esc(T('Turn it around in 3D'))}</a></div>`;
}
form.addEventListener('change', show); show();
