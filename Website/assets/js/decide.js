/* "Fight or leave?": a deck of label cards. Swipe, press a button or use the arrow keys. */
import { $, $$, T, esc, sound, still } from './site.js';
import { pic } from './picto.js';
const CARDS = [
  ['bin', 1, 'A waste bin is alight. The door is behind you.', 'It is small and your way out is clear. Aim at the base.'],
  ['stay', 0, 'The room is filling with smoke.', 'A few breaths can knock you out. Stay low, get out and shut the door.'],
  ['lid', 1, 'Oil is burning in a pan.', 'Turn off the gas and slide a lid over it. Never throw water.'],
  ['tall', 0, 'The flames are taller than you.', 'No hand extinguisher can hold that. Go, and call 112 from outside.'],
  ['live', 0, 'The electric panel is burning. All you have is a water extinguisher.', 'Water carries the current back to you. Get out and have the power cut.'],
  ['desk', 1, 'A small fire under a desk. You have ABC powder, and someone has called 112.', 'Right tool, small fire, help on the way. Keep the door behind you.'],
  ['gasfire', 0, 'Gas is burning at a cylinder and you cannot reach the valve.', 'Put out the flame and the gas keeps leaking, ready to explode. Clear everyone out.'],
  ['spent', 0, 'Your extinguisher is empty and it is still burning.', 'You had one good try. Shut the door on it and go.']];

function decide(el) {
  const deck = $('.dk', el), say = $('.dk-say', el), dots = $('.dk-dots', el), [no, yes, next] = $$('.dk-b .btn', el);
  let order = CARDS.map((_, i) => i), at = 0, done = false, right = 0, drag = null, cards = [];
  const top = () => cards[at], place = () => cards.forEach((c, i) => { const d = i - at; c.style.setProperty('--n', Math.min(Math.max(d, 0), 3)); c.classList.toggle('deep', d > 3); c.style.zIndex = 20 - d; c.inert = d !== 0; if (d >= 0) c.style.transform = ''; });
  const deal = () => {
    at = right = 0; done = false; say.textContent = ''; dots.innerHTML = order.map(() => '<li></li>').join('') ;
    deck.innerHTML = order.map(i => { const [k, , q] = CARDS[i]; return `<div class="dk-c" data-i="${i}">${pic(k)}<p class="dk-q">${esc(T(q))}</p><b class="st st-l" aria-hidden="true">${esc(T('Leave'))}</b><b class="st st-r" aria-hidden="true">${esc(T('Fight it'))}</b></div>`; }).join('') + `<div class="dk-c dk-end"><p class="dk-n"></p><p class="dk-q"></p></div>`;
    cards = $$('.dk-c', deck); place(); mode();
  };
  const mode = () => { const end = at >= order.length; no.hidden = yes.hidden = done || end; next.hidden = !(done || end); next.textContent = T(end ? 'Deal again' : at === order.length - 1 ? 'See how you did' : 'Next card'); };
  const answer = fight => {
    if (done || at >= order.length) return; const c = top(), [, good, , why] = CARDS[c.dataset.i], ok = !!good === fight; done = true; right += ok; c.style.transition = ''; c.style.transform = ''; c.style.setProperty('--x', 0); c.classList.add('run', ok ? 'ok' : 'bad');
    $('.dk-q', c).innerHTML = `<b>${esc(T(ok ? 'Right' : good ? 'You could fight this one' : 'Leave this one'))}</b>${esc(T(why))}`; dots.children[at].className = ok ? 'ok' : 'bad'; say.textContent = $('.dk-q b', c).textContent + '. ' + T(why); ok ? (sound.click(900, .06), setTimeout(() => sound.click(1300, .08), 90)) : sound.click(180, .16, .2); const had = el.contains(document.activeElement); mode(); if (had) next.focus({ preventScroll: true });
  };
  const on = () => {
    if (at >= order.length) { order = order.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); deal(); if (document.activeElement === document.body) yes.focus({ preventScroll: true }); return; }
    if (!done) return; const c = top(), s = at % 2 ? 1 : -1; c.style.transform = `translate(${s * 130}%,-6%) rotate(${s * 24}deg)`; c.classList.add('gone'); at++; done = false; sound.click(520, .03, .08);
    if (at === order.length) { const e = top(), n = right; $('.dk-n', e).textContent = `${n} / ${order.length}`; $('.dk-q', e).textContent = T(n === order.length ? 'Every one right. Show someone at work.' : n >= 5 ? 'Good. Go again until it is all of them.' : 'When in doubt, leave. Try them again.'); say.textContent = $('.dk-n', e).textContent + '. ' + $('.dk-q', e).textContent; }
    const had = el.contains(document.activeElement); place(); mode(); if (had) (at < order.length ? yes : next).focus({ preventScroll: true });
  };
  no.onclick = () => answer(false); yes.onclick = () => answer(true); next.onclick = on;
  el.addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); done ? on() : answer(e.key === 'ArrowRight'); });
  deck.addEventListener('pointerdown', e => { const c = top(); if (at >= order.length || !c.contains(e.target) || e.button) return; drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, id: e.pointerId }; });
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const c = top(); drag.dx = e.clientX - drag.x; if (Math.abs(drag.dx) > 6 && !drag.on) { drag.on = true; deck.setPointerCapture(drag.id); } if (!drag.on) return; c.style.transition = 'none'; c.style.transform = `translate(${drag.dx}px,${Math.abs(drag.dx) * .04}px) rotate(${drag.dx * .05}deg)`; if (!done) c.style.setProperty('--x', Math.max(-1, Math.min(1, drag.dx / 110))); });
  const drop = e => { if (!drag || e.pointerId !== drag.id) return; const { dx, t, on: moved } = drag, c = top(), fast = Math.abs(dx) / Math.max(1, e.timeStamp - t) > .6; drag = null; c.style.transition = ''; if (e.type === 'pointercancel') { c.style.transform = ''; c.style.setProperty('--x', 0); return; } const far = moved && (Math.abs(dx) > 90 || fast && Math.abs(dx) > 30); if (done) { if (far || !moved) on(); else c.style.transform = ''; } else if (far) answer(dx > 0); else { c.style.transform = ''; c.style.setProperty('--x', 0); } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop); deal();
  if (!still) new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); deck.classList.add('dealt', 'nudge'); }, { threshold: .5 }).observe(deck); else deck.classList.add('dealt');
}
decide($('.dks'));
