/* The enquiry page: a shelf to tap, and a pallet that fills up with what is on the list. */
import { $, $$, T, DATA, esc, list, nameOf, picOf, sound, still } from './site.js';
const two = t => esc(t).replace('₂', '<sub class="two">2</sub>');
const TALL = { 1: .56, 2: .64, 4: .74, 5: .78, 9: .86, 10: .9, 75: 1 }, MOST = 36;

export function shelf(box, chips) {
  let open = DATA.products[0].id;
  box.innerHTML = DATA.products.map(p => `<button type="button" data-p="${p.id}"><img src="${picOf(p)}" alt="" loading="lazy"><b>${two(T(p.name))}</b><span>${esc(T(p.type))}</span></button>`).join('');
  const add = (id, s) => { list.add(id, s, 1); sound.click(420, .05, .16); }, show = () => {
    const p = DATA.products.find(x => x.id === open); $$('button', box).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === open));
    chips.innerHTML = `<b>${two(nameOf(p))}</b><span>${p.sizes.map(s => `<button type="button" class="chip" data-s="${s}">+ ${s} ${esc(T(p.unit))}</button>`).join('')}</span>`;
  };
  box.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const same = open === b.dataset.p, p = DATA.products.find(x => x.id === b.dataset.p); open = p.id; if (!same) show(); if (p.sizes.length === 1) add(p.id, p.sizes[0]); };
  chips.onclick = e => { const b = e.target.closest('[data-s]'); if (b) add(open, b.dataset.s); }; show();
}

export function pallet(el) {
  const row = $('.pal-i', el), num = $('.pal-n', el), on = new Map(); let first = true, tilt = 1;
  const fit = () => { const l = [...on.values()], H = row.clientHeight, ws = l.map(x => x.h * H * x.ratio), W = ws.reduce((a, b) => a + b, 0), over = l.length > 1 ? Math.max(0, (W - row.clientWidth) / (l.length - 1)) : 0; l.forEach((x, i) => { x.el.style.height = x.h * H + 'px'; x.el.style.width = ws[i] + 'px'; x.el.style.marginLeft = i ? -over + 'px' : 0; }); };
  const draw = rows => {
    const want = []; let total = 0; rows.forEach(r => { total += r.n; for (let i = 0; i < r.n && i < MOST; i++) want.push([`${r.id}:${r.s}#${i}`, r]); }); want.length = Math.min(want.length, MOST); const keep = new Set(want.map(w => w[0]));
    on.forEach((x, k) => { if (keep.has(k)) return; on.delete(k); if (still) x.el.remove(); else { x.el.classList.add('off'); setTimeout(() => x.el.remove(), 260); } });
    let fell = 0; want.forEach(([k, r]) => { if (on.has(k)) return; const im = new Image(); im.alt = ''; im.draggable = false; im.dataset.k = `${r.id}:${r.s}`; const x = { el: im, h: r.p.classes ? TALL[r.s] || .8 : .4, ratio: .55 }; im.onload = () => { x.ratio = im.naturalWidth / im.naturalHeight; fit(); }; im.src = picOf(r.p, r.s); tilt = -tilt; im.style.setProperty('--r', tilt * 9 + 'deg'); im.style.setProperty('--d', Math.min(fell++, 14) * 45 + 'ms'); if (!first) im.classList.add('in'); on.set(k, x); });
    const order = want.map(([k]) => on.get(k).el); order.forEach(e => row.append(e)); num.innerHTML = total ? `<b>${total}</b> ${esc(T('on the pallet'))}` : ''; el.classList.toggle('empty', !total); if (fell && !first) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } first = false; fit();
  };
  row.onclick = e => { const k = e.target.dataset?.k; if (!k) return; const [id, s] = k.split(':'); list.set(id, s, Math.max(0, (list.all()[k] || 0) - 1)); sound.click(260, .04); };
  new ResizeObserver(fit).observe(row); return draw;
}
