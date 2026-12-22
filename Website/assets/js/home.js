import { $, $$, pages } from './site.js';

const html = document.documentElement, idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 700 }) : f => setTimeout(f, 150);
if (html.classList.contains('film-ok')) {
  const go = () => idle(() => import('./3d/film.js').then(m => m.film()).catch(e => { console.error(e); html.classList.remove('film-ok', 'filming'); }));
  document.readyState === 'complete' ? go() : addEventListener('load', go);
}

/* A quick count */
const area = $('#q-area'), out = $('.quick-n');
if (area) {
  const per = { low: 300, mid: 150, high: 100 };
  const sum = () => { const a = +area.value, r = $('input[name=q-risk]:checked').value, n = Math.max(a < 100 ? 1 : 2, Math.ceil(a / per[r])); $('.quick-a').textContent = a.toLocaleString('en-IN'); out.textContent = n; dispatchEvent(new Event('count')); $('.quick-go').href = `${pages}plan.html?area=${a}&risk=${r}#count`; };
  area.oninput = sum; $$('input[name=q-risk]').forEach(i => { i.onchange = sum; }); sum();
}
if (matchMedia('(min-width:1100px) and (min-height:620px) and (hover:hover)').matches) import('./hose.js');
