import { $, $$, list, T, whenNear } from './site.js';
import { pictures } from './picto.js';
const HOW = { 'abc-stored-pressure': 'needle pull aim sweep', 'dry-powder-cartridge': 'clip strike aim sweep', 'water-cartridge': 'carry strike aim soak', 'water-stored-pressure': 'needle pull aim soak', 'mechanical-foam': 'strike tray flow cover', 'dry-powder-trolley': 'wheel uncoil valve sweep', 'co2-cartridges': 'empty unscrew weigh screw' }, how = Object.keys(HOW).find(k => location.pathname.includes(k));
if (how) pictures($('.steps'), HOW[how].split(' '));

const top = $('.p-top'), { id, kind } = top.dataset, box = $('.p-stage'), form = $('.p-buy'), pic = $('.p-stage>img');
const asked = new URLSearchParams(location.search).get('size'), wish = asked && $(`input[name=size][value="${CSS.escape(asked)}"]`); if (wish) wish.checked = true;
const size = () => $('input[name=size]:checked').value, model = () => kind === 'spare' ? 1 : size();
let view;
const swapStill = () => { if (kind === 'spare') return; const u = `../`.repeat(document.documentElement.lang === 'hi' ? 2 : 1) + `assets/images/products/${id}-${size()}`; pic.srcset = `${u}-s.webp 1x, ${u}.webp 2x`; pic.src = u + '.webp'; };
if (wish) swapStill();
form.addEventListener('change', e => { if (e.target.name === 'size') view ? view.size(model()) : swapStill(); });
form.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) form.n.value = Math.max(1, (+form.n.value || 1) + +b.dataset.q); });
form.addEventListener('submit', e => { e.preventDefault(); list.add(id, size(), Math.max(1, Math.floor(+form.n.value) || 1)); });
const start = () => import('./3d/viewer.js').then(m => m.viewer(box, id, model())).then(v => {
  view = v; const [a, x, s] = $$('[data-do]');
  if (v.has.apart) { a.hidden = x.hidden = s.hidden = false; }
  const flip = (b, fn) => { b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); fn(on); }; };
  flip(a, v.apart); flip(x, v.xray);
  const down = () => v.squeeze(1), up = () => v.state.squeeze && v.squeeze(0);
  s.addEventListener('pointerdown', down); s.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(); } }); s.addEventListener('keyup', up); addEventListener('pointerup', up); addEventListener('pointercancel', up); s.addEventListener('blur', up); s.addEventListener('contextmenu', e => e.preventDefault());
  $$('.p-tools .btn').forEach(b => b.addEventListener('pointerdown', e => e.stopPropagation()));
}).catch(e => console.error(e));
document.readyState === 'complete' ? start() : addEventListener('load', start);
if ($('.p-reach')) whenNear($('.p-reach'), () => import('./reach.js').then(m => m.reach(id, size, form)));
/* One A4 page to print or save: the picture follows the size, the code opens this page. */
const shPic = $('.dsheet img'), shQr = $('.sh-q i'), lastPic = () => { shPic.src = pic.src; shPic.dataset.s = size(); };
const ready = async () => { swapStill(); lastPic(); $('.sh-d').textContent = new Date().toLocaleDateString(document.documentElement.lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); if (!shQr.firstChild) shQr.innerHTML = (await import('./qr.js')).qrSvg(document.querySelector('link[rel=canonical]')?.href || location.href.split('?')[0]); await shPic.decode().catch(() => { }); };
form.addEventListener('change', lastPic); addEventListener('load', () => setTimeout(ready, 1800)); $('.p-print').onclick = async () => { await ready(); print(); };
