import { $, $$, T, DATA, esc, list, product, nameOf, picOf, toast, pages } from './site.js';
const c = DATA.contact, form = $('.who'), items = $('.items'), msg = $('.msg'), sel = $('.add-s'), send = $('.send'), q = new URLSearchParams(location.search);
if (['service', 'supply'].includes(q.get('for'))) $(`input[name=k][value=${q.get('for')}]`).checked = true;
sel.innerHTML = `<option value="">${esc(T('Choose a type and size'))}</option>` + DATA.products.map(p => `<optgroup label="${esc(nameOf(p))}">${p.sizes.map(s => `<option value="${p.id}:${s}">${esc(T(p.name))}, ${s} ${esc(T(p.unit))}</option>`).join('')}</optgroup>`).join('');
sel.onchange = () => { if (sel.value) { const [i, s] = sel.value.split(':'); list.add(i, s, 1); sel.value = ''; } };
const rows = () => Object.entries(list.all()).map(([k, n]) => { const [id, s] = k.split(':'); return { p: product(id), s, n, id }; }).filter(r => r.p);
let drawn = '';
function draw() {
  const l = rows(), key = l.map(r => r.id + r.s).join(); if (key !== drawn || !l.length) { drawn = key; items.innerHTML = l.length ? l.map(r => `<li data-k="${r.id}:${r.s}"><img src="${picOf(r.p, r.s)}" alt=""><span><b>${esc(T(r.p.name))}, ${r.s} ${esc(T(r.p.unit))}</b>${esc(T(r.p.type))}</span><span class="qty"><button type="button" data-q="-1" aria-label="${esc(T('One fewer'))}">−</button><input type="number" min="0" max="9999" value="${r.n}" aria-label="${esc(T('How many'))}"><button type="button" data-q="1" aria-label="${esc(T('One more'))}">+</button></span></li>`).join('') : `<li class="none">${esc(T('Nothing on the list yet. Add something below, or'))} <a href="${pages}products.html">${esc(T('look at the range'))}</a>.</li>`; }
  else l.forEach((r, i) => { const inp = $('input', items.children[i]); if (document.activeElement !== inp) inp.value = r.n; }); write();
}
function text() {
  const l = rows(), k = form.k.value, open = { buy: 'Please send me a price for:', service: 'I need a refill or service for:', supply: 'I would like to buy for resale:' }[k], n = form.n.value.trim(), w = form.w.value.trim(), m = form.m.value.trim();
  return [T('Hello,'), '', T(open), ...(l.length ? l.map(r => `• ${r.n} × ${T(r.p.name)}, ${r.s} ${T(r.p.unit)} (${T(r.p.type).toLowerCase()})`) : ['• …']), ...(w ? ['', `${T('For:')} ${w}`] : []), ...(m ? ['', m] : []), '', T('Thank you,'), n || '…'].join('\n');
}
const write = () => { msg.textContent = text(); };
items.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const k = b.closest('li').dataset.k.split(':'); list.set(...k, (list.all()[k.join(':')] || 0) + +b.dataset.q); });
items.addEventListener('change', e => { if (e.target.type === 'number') list.set(...e.target.closest('li').dataset.k.split(':'), Math.max(0, Math.floor(+e.target.value) || 0)); });
form.addEventListener('input', write); form.addEventListener('submit', e => e.preventDefault()); addEventListener('list', draw); draw();
/* Ways to send it. WhatsApp and email show up once the firm's details are filled in. */
const enc = () => encodeURIComponent(text()), b = (cls, t, fn) => { const x = document.createElement('button'); x.className = 'btn ' + cls; x.type = 'button'; x.textContent = T(t); x.onclick = fn; send.append(x); };
if (c.whatsapp) b('red-b', 'Send on WhatsApp', () => open(`https://wa.me/${c.whatsapp.replace(/\D/g, '')}?text=${enc()}`, '_blank', 'noopener')); if (c.email) b(c.whatsapp ? 'line-b' : 'red-b', 'Send by email', () => { location.href = `mailto:${c.email}?subject=${encodeURIComponent(T('Fire extinguishers'))}&body=${enc()}`; });
const main = c.whatsapp || c.email; b(main ? 'line-b' : 'red-b', 'Copy the message', async () => { try { await navigator.clipboard.writeText(text()); toast(T('Copied')); } catch { getSelection().selectAllChildren(msg); toast(T('Selected. Now copy it.')); } }); if (navigator.share) b('line-b', 'Share', () => navigator.share({ text: text() }).catch(() => { })); b('line-b', 'Print', () => print());
if (!main) $('.send-n').innerHTML = `${esc(T('Then send it to us through'))} <a href="${esc(c.tradeindia)}" target="_blank" rel="noopener">TradeIndia</a> ${esc(T('or'))} <a href="${esc(c.justdial)}" target="_blank" rel="noopener">Justdial</a>${esc(T(', or bring it to the works.'))}`;
$('.map-b').onclick = () => { const f = document.createElement('iframe'); f.title = T('Map'); f.referrerPolicy = 'no-referrer-when-downgrade'; f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Jangra Engineering Works, 4/1 New Rohtak Road, Anand Parbat Industrial Area, New Delhi 110005') + '&output=embed'; $('.map').replaceChildren(f); };
