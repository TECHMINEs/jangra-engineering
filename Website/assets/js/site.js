// Shared by every page: menu, lights, search, enquiry list, compare and the "Fire now?" box.
import { DATA } from './data.js';
import { HI } from './hi.js';

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const lang = document.documentElement.lang;
export const T = s => (lang === 'hi' && HI[s]) || s;
export const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const root = new URL('../../', import.meta.url).href, pages = root + (lang === 'hi' ? 'hi/' : '');
export const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
export const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('jangra-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('jangra-' + k, JSON.stringify(v)); } catch { } } };
export const product = id => DATA.products.find(p => p.id === id);
export const nameOf = p => p.classes ? `${T(p.name)}, ${T(p.type).toLowerCase()}` : T(p.name);
export const picOf = (p, size = p.show, small = true) => `${root}assets/images/products/${p.id}-${p.classes ? size : 1}${small ? '-s' : ''}.webp`;
export const marksOf = k => k.split('').map(c => `<svg class="mark" aria-hidden="true"><use href="#m-${c.toLowerCase()}"/></svg>`).join('');
export { DATA };

/* Toast */
let toastT;
export function toast(msg) { const t = $('.toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }

/* Enquiry list, kept on this device */
export const list = {
  all: () => store.get('list', {}),
  count: () => Object.values(list.all()).reduce((a, b) => a + b, 0),
  set(id, size, n) { const l = list.all(), k = `${id}:${size}`; n > 0 ? l[k] = Math.min(9999, n) : delete l[k]; store.set('list', l); list.show(); },
  add(id, size, n = 1) { list.set(id, size, (list.all()[`${id}:${size}`] || 0) + n); const b = $('.list-b'); b?.classList.remove('bump'); void b?.offsetWidth; b?.classList.add('bump'); if (!$('.pal')) toast(T('Added to your enquiry')); },
  show() { const n = list.count(); $$('[data-count]').forEach(e => { e.textContent = n; }); $('.list-b')?.classList.toggle('has', n > 0); dispatchEvent(new CustomEvent('list')); },
};
list.show(); addEventListener('storage', () => list.show());
document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) { const [id, size, n] = b.dataset.add.split(':'); list.add(id, size, +n || 1); } });

/* Menu */
const burger = $('.burger'), menu = open => { document.documentElement.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); };
burger.onclick = () => menu(burger.getAttribute('aria-expanded') !== 'true');
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
matchMedia('(min-width:1181px)').addEventListener('change', () => menu(false));
addEventListener('pageshow', () => menu(false));

/* Lights */
// What is saved on the device is the only truth. Every page reads it as it opens, when you come back to it, and when another tab changes it.
const power = $('.power'), html = document.documentElement, KEY = 'jangra-lights'; let turnT, lamp = html.dataset.lights !== 'off';
const saved = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return lamp; } };
// How dark the page is at this moment, 0 to 1. The 3D and the backdrop follow it, so everything turns together.
export const night = () => html.classList.contains('turning') ? +getComputedStyle(html).getPropertyValue('--night') || 0 : lamp ? 0 : 1;
export const turning = () => html.classList.contains('turning');
function lights(on, first) {
  if (on === lamp && !first) return;
  lamp = on; if (!first && !still) { html.classList.add('turning'); void html.offsetWidth; clearTimeout(turnT); turnT = setTimeout(() => { html.classList.remove('turning'); dispatchEvent(new CustomEvent('lights', { detail: lamp })); }, 480); }
  on ? delete html.dataset.lights : html.dataset.lights = 'off'; power.setAttribute('aria-checked', on); $('meta[name=theme-color]').content = on ? '#ffffff' : '#0a0f09'; dispatchEvent(new CustomEvent('lights', { detail: on }));
}
power.onclick = () => { const on = !lamp; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { } sound.click(); lights(on); };
lights(lamp, true);
addEventListener('pageshow', () => lights(saved())); addEventListener('storage', e => { if (e.key === KEY || e.key === null) lights(saved()); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) lights(saved()); });
const torch = $('.torch'); let torchT, tq = 0; addEventListener('pointermove', e => { if (lamp || e.pointerType !== 'mouse') return; const { clientX: x, clientY: y } = e; if (!tq) tq = requestAnimationFrame(() => { tq = 0; torch.style.transform = `translate3d(${x}px,${y}px,0)`; }); torch.classList.add('lit'); clearTimeout(torchT); torchT = setTimeout(() => torch.classList.remove('lit'), 1400); }, { passive: true });

/* Sound: made on the spot, never downloaded, and only ever after a press */
let ac, hiss, hissGain;
const audio = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
export const sound = {
  get awake() { return !!ac; }, // Starting the sound engine takes a moment, so scrolling alone never does it.
  on: store.get('sound', true),
  toggle() { this.on = !this.on; store.set('sound', this.on); if (!this.on) this.spray(false); return this.on; },
  click(f = 1800, d = .03, v = .12) { if (!this.on || navigator.userActivation?.hasBeenActive === false) return; try { const a = audio(), o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.setValueAtTime(f, a.currentTime); o.frequency.exponentialRampToValueAtTime(f / 6, a.currentTime + d); g.gain.setValueAtTime(v, a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d * 1.4); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d * 1.5); } catch { } },
  spray(run, level = 1) {
    if (run && !this.on) return;
    try {
      if (!hiss) { if (!run) return; const a = audio(), b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; hiss = a.createBufferSource(); hiss.buffer = b; hiss.loop = true; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3400; f.Q.value = .5; hissGain = a.createGain(); hissGain.gain.value = 0; hiss.connect(f).connect(hissGain).connect(a.destination); hiss.start(); }
      audio(); hissGain.gain.setTargetAtTime(run ? .1 * level : 0, ac.currentTime, run ? .04 : .09);
    } catch { }
  },
};
addEventListener('pagehide', () => sound.spray(false));
const snd = $$('.snd'), showSound = () => snd.forEach(b => b.setAttribute('aria-pressed', sound.on)); showSound(); snd.forEach(b => { b.onclick = () => { sound.toggle(); showSound(); sound.click(1400, .04); }; });

/* The next page opens through one of the label shapes, from where you pressed. Fetching starts as the pointer arrives. */
const inside = a => a && a.origin === location.origin && !a.target && a.pathname !== location.pathname, got = new Set();
addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!inside(a) || e.metaKey || e.ctrlKey || e.shiftKey || still) return; const r = a.getBoundingClientRect(), n = (store.get('shape', 0) + 1) % 3; store.set('shape', n); try { sessionStorage.setItem('jangra-vt', ['abc'[n], Math.round(e.clientX || r.left + r.width / 2), Math.round(e.clientY || r.top + r.height / 2)]); } catch { } });
addEventListener('pointerover', e => { const a = e.target.closest?.('a[href]'); if (!inside(a) || got.has(a.pathname) || navigator.connection?.saveData) return; got.add(a.pathname); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.append(l); });

/* Dialogs */
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { menu(false); $('#' + o.dataset.open).showModal(); if (o.dataset.open === 'search') find(''); }
  if (e.target.matches('dialog.sheet')) { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); }
});

/* Search */
const input = $('#search input'), results = $('.search-r'), words = s => s.toLowerCase().normalize('NFKD').replace(/[₂]/g, '2');
const index = DATA.index.map(i => ({ ...i, h: words([i.t, i.d, T(i.t), T(i.d)].join(' ')) })).concat([
  ['How many extinguishers do I need?', 'plan.html#count', 'number area floor square metres calculator count kitne'], ['Draw your floor and check the reach', 'plan.html#draw', 'floor plan layout map travel distance'], ['When is the next refill due?', 'service.html#dates', 'service refill expiry pressure test date reminder validity'], ['What do the letters A, B and C mean?', 'guide.html#classes', 'class fire types electrical'], ['How do I read the label?', 'guide.html#label', 'label sticker gauge'], ['Electrical fire', 'find.html?burning=E', 'wiring socket panel mcb inverter computer server'], ['Kitchen and cooking oil fire', 'find.html?burning=F', 'chip pan fryer ghee lpg stove restaurant'], ['Car fire', 'find.html?place=vehicle', 'vehicle bus truck van'],
].map(([t, u, k]) => ({ t, u, d: '', h: words(t + ' ' + T(t) + ' ' + k) })));
let at = 0;
function find(q) {
  const w = words(q).split(/\s+/).filter(Boolean);
  const hits = w.length ? index.map(i => [i, w.reduce((s, x) => s + (i.h.includes(x) ? (words(i.t).includes(x) ? 3 : 1) : -9), 0)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]) : index.filter(i => /find|plan\.html$|service\.html$|practise|abc-/.test(i.u)).slice(0, 6);
  at = 0; results.innerHTML = hits.length ? hits.map((h, i) => `<li><a href="${pages}${h.u}"${i ? '' : ' class="on"'}><b>${esc(T(h.t))}</b>${h.d ? `<span>${esc(T(h.d))}</span>` : ''}</a></li>`).join('') : `<p>${esc(T('Nothing found. Try “electrical”, “refill” or “trolley”.'))}</p>`;
}
input.oninput = () => find(input.value);
input.onkeydown = e => { const a = $$('a', results); if (e.key === 'Enter') { e.preventDefault(); a[at]?.click(); } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach((x, i) => x.classList.toggle('on', i === at)); a[at]?.scrollIntoView({ block: 'nearest' }); } };
addEventListener('keydown', e => { if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { e.preventDefault(); $('#search').showModal(); find(''); } });

/* Contact lines appear once the firm's numbers are filled in */
const c = DATA.contact, lines = [c.phone && `<a href="tel:${c.phone.replace(/[^+\d]/g, '')}">${esc(c.phone)}</a>`, c.whatsapp && `<a href="https://wa.me/${c.whatsapp.replace(/\D/g, '')}">WhatsApp</a>`, c.email && `<a href="mailto:${c.email}">${esc(c.email)}</a>`].filter(Boolean);
$$('[data-contact-lines]').forEach(e => { e.innerHTML = lines.map(l => `<p>${l}</p>`).join(''); });

/* Compare */
const picks = new Set();
if ($('.cmp')) {
  const tray = document.createElement('div'); tray.className = 'tray'; document.body.append(tray);
  const dlg = document.createElement('dialog'); dlg.className = 'sheet compare'; document.body.append(dlg);
  const draw = () => { tray.classList.toggle('show', picks.size > 0); tray.innerHTML = `<span>${picks.size < 2 ? esc(T('Pick one more to compare')) : `${picks.size} ${esc(T('picked'))}`}</span><button class="btn yellow-b"${picks.size < 2 ? ' disabled' : ''}>${esc(T('Compare'))}</button>`; };
  document.addEventListener('change', e => { if (!e.target.closest('.cmp')) return; const v = e.target.value; if (e.target.checked && picks.size === 3) { e.target.checked = false; toast(T('Three at a time')); return; } e.target.checked ? picks.add(v) : picks.delete(v); $$(`.cmp input[value="${v}"]`).forEach(i => { i.checked = e.target.checked; }); draw(); });
  tray.onclick = e => {
    if (!e.target.closest('.btn')) return;
    const ps = [...picks].map(product), keys = ['Capacity', 'Driven by', 'Reach', 'Runs for', 'Body', 'Control'], row = (h, f) => `<tr><th scope="row">${esc(T(h))}</th>${ps.map(p => `<td>${f(p)}</td>`).join('')}</tr>`;
    dlg.innerHTML = `<form method="dialog"><button class="icon-b x" aria-label="${esc(T('Close'))}"><svg><use href="#i-close"/></svg></button></form><h2>${esc(T('Side by side'))}</h2><div class="scroll"><table><thead><tr><th></th>${ps.map(p => `<th scope="col"><img src="${picOf(p)}" alt=""><a href="${pages}products/${p.id}.html">${esc(nameOf(p))}</a></th>`).join('')}</tr></thead><tbody>${row('Good for', p => `<span class="marks">${marksOf(p.classes)}</span>`)}${keys.map(k => row(k, p => esc(T(p.specs.find(s => s[0] === k)?.[1] || '')) || '·')).join('')}${row('In short', p => esc(T(p.line)))}</tbody></table></div>`;
    dlg.showModal();
  };
}

/* Things settle in as they arrive */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rise').forEach(e => io.observe(e));
export const whenNear = (el, fn, margin = '400px') => { if (!el) return; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: margin }); o.observe(el); };

/* The bar says which section is under it. The style sheet knows the colours. */
const bar = $('.top'), blocks = [...$$('main > section'), $('.foot')].filter(Boolean), HUES = ['yellow', 'red', 'blue', 'grey', 'black', 'orange'];
export function under() {
  const y = bar.offsetHeight + 1, b = blocks.find(e => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y; }); if (!b) return;
  bar.dataset.on = b.matches('.film-ok .try:not(.out)') ? 'yellow' : HUES.find(c => b.classList.contains(c)) || (b.matches('.foot') ? 'black' : 'paper');
}
let eye, eyeH = 0; const watch = () => { if (!innerHeight || Math.abs(innerHeight - eyeH) < 4) return; eyeH = innerHeight; eye?.disconnect(); const y = bar.offsetHeight + 1; eye = new IntersectionObserver(under, { rootMargin: `-${y}px 0px ${y + 2 - innerHeight}px 0px` }); blocks.forEach(b => eye.observe(b)); under(); };
watch(); addEventListener('resize', watch); addEventListener('pageshow', under);

/* The moving edges wait until the page has finished opening, so the opening itself is smooth. */
export const opened = Promise.resolve(window.jangraVT?.finished).catch(() => { });
opened.then(() => import('./edges.js')).then(m => m.edges.start()).catch(e => console.error(e));

/* The site keeps working without a connection */
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register(root + 'sw.js').catch(() => { }));
