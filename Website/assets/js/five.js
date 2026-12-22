/* Five minutes: one living room, from the first flame to everything alight. Drag the time, or let it run. */
import { $, $$, T, still } from './site.js';
import { flame } from './flame.js';
const END = 300, FLOOR = 500, mix = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const STAGES = [
  [0, 'Put it out', 'It is no bigger than a waste bin. One extinguisher is enough.'],
  [30, 'Get out', 'The sofa has caught. Do not fight it now. Leave and shut the door.'],
  [90, 'Stay low', 'Smoke fills the room from the top down. The air you can breathe is near the floor.'],
  [180, 'Too late to go back', 'You cannot see the door, and the air burns your throat.'],
  [285, 'Everything burns', 'The whole room lights at once. No one can live through this.']];
// x, foot, width, height, starts, full size
const FLAMES = [[405, 496, 60, 74, -12, 14], [440, 452, 92, 150, 10, 46], [520, 420, 120, 210, 20, 96], [390, 380, 100, 250, 70, 130], [585, 452, 100, 200, 100, 170], [640, 500, 90, 130, 170, 230], [300, 500, 90, 170, 190, 250], [150, 500, 130, 330, 276, 288], [270, 500, 150, 400, 280, 292], [720, 500, 150, 380, 278, 290], [850, 500, 140, 420, 282, 294], [980, 500, 140, 350, 279, 291], [1090, 500, 150, 400, 283, 295], [60, 500, 130, 400, 284, 296], [560, 500, 190, 440, 281, 293], [420, 500, 170, 460, 284, 295]];
const room = `<svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="v-wall" d="M0 0H1200V500H0z"/><path class="v-floor" d="M0 500H1200V560H0z"/>
<g class="v-far"><path class="v-ink" d="M36 210H176V500H36z"/><path fill="#ffde00" d="M50 226h22v74H50zM106 236h20v64h-20zM54 324h20v72H54zM128 330h24v66h-24z"/><path fill="#d6200f" d="M76 232h24v68H76zM132 226h18v74h-18zM80 320h26v76H80z"/><path fill="#fff" d="M50 420h112v66H50z"/><path class="v-ink" d="M1044 330h10v170h-10z"/><path fill="#ffde00" d="M1004 250h90l24 84H980z"/></g>
<path class="v-ink" d="M352 92H612V300H352z"/><path fill="#8fc2ff" d="M364 104H476V288H364zM488 104H600V288H488z"/><path class="v-cur" fill="#d6200f" d="M330 84H410Q396 200 412 320H330zM634 84H554Q568 200 552 320H634z"/><path class="v-ink" d="M316 74H648V88H316z"/>
<path fill="#0a3f8f" d="M356 372q0-26 28-26H596q28 0 28 26v66H356z"/><path fill="#1c5cbf" d="M376 420H604V462H376z"/><path fill="#0a3f8f" d="M330 402q0-18 22-18t22 18v88H330zM606 402q0-18 22-18t22 18v88H606zM340 456H640V490H340z"/><path class="v-ink" d="M346 490h16v10h-16zM618 490h16v10h-16z"/>
<path class="v-ink" d="M790 176H926V500H790z"/><path class="v-out" d="M804 190H912V500H804z"/><g class="v-man"><circle class="v-ink" cy="-196" r="22"/><path class="v-ln" d="M0-158V-82L-24-10M0-82L26-10M0-150L-40-116"/><path fill="#d6200f" d="M-60-62q0-16 16-16t16 16v56h-32z"/><path fill="#ffde00" d="M-60-46h32v18h-32z"/><path class="v-ink" d="M-50-96h12v18h-12zM-60-106h30v11h-30z"/></g><g class="v-door"><path fill="#ffde00" d="M0 0H108V310H0z"/><circle class="v-ink" cx="90" cy="164" r="9"/></g>
<path class="v-glow" d="M0 0H1200V560H0z"/><path class="v-smoke2"/><path class="v-smoke"/><g class="v-fire"></g></svg>`;

export function five(el) {
  const box = $('.v-room', el), r = $('.v-t', el), clock = $('.v-c', el), h = $('.v-h', el), p = $('.v-p', el), play = $('.v-go', el), ticks = $$('.v-k button', el); box.insertAdjacentHTML('afterbegin', room);
  const q = s => $(s, box), man = q('.v-man'), door = q('.v-door'), smoke = q('.v-smoke'), smoke2 = q('.v-smoke2'), glow = q('.v-glow'), fire = q('.v-fire');
  fire.innerHTML = FLAMES.map(() => '<path fill="#d6200f"/>').join('') + FLAMES.map(() => '<path fill="#ff8a00"/>').join('') + FLAMES.map(() => '<path fill="#ffde00"/>').join(''); const f = [...fire.children], n = FLAMES.length;
  let t = 0, want = 0, run = false, seen = false, raf = 0, last = 0, stage = -1, auto = !still;
  const cloud = (y, s, a, clk) => { let d = `M0-20V${y}`; for (let x = 0; x < 1200; x += 100) { const b = 26 + Math.sin(x * 1.7 + s) * 12 + Math.sin(clk * .9 + x + s) * 7; d += `q50 ${b * a} 100 0`; } return d + 'V-20z'; };
  const draw = clk => {
    FLAMES.forEach(([x, by, w, H, a, b], i) => { const k = mix(t, a, b), sh = [[1, 1], [.68, .74], [.4, .46]]; for (let j = 0; j < 3; j++) f[j * n + i].setAttribute('d', k < .01 ? '' : flame(x, by, w * k * sh[j][0], H * k * sh[j][1], clk, i + j * .15)); });
    const lvl = mix(t, 15, 50) * 40 + mix(t, 40, 130) * 170 + mix(t, 110, 230) * 190, a = mix(t, 12, 40); smoke.setAttribute('d', a ? cloud(lvl - 40, 0, a, clk) : ''); smoke2.setAttribute('d', a ? cloud(lvl - 12, 2, a, clk * .8) : '');
    const over = mix(t, 276, 292); glow.style.opacity = mix(t, 20, 240) * .3 + over * .7; smoke.style.opacity = .94 - over * .55; smoke2.style.opacity = .6 - over * .4;
    const go = mix(t, 26, 44), sway = go > 0 && go < 1 ? Math.sin(t * 2.2) * 5 : 0; man.setAttribute('transform', `translate(${742 + go * 116} ${500 - Math.abs(sway)})`); man.style.opacity = 1 - mix(t, 42, 47); door.setAttribute('transform', `translate(804 190) scale(${.12 + mix(t, 46, 54) * .88} 1)`);
    const s = Math.floor(t); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; r.setAttribute('aria-valuetext', clock.textContent); el.style.setProperty('--k', t / END);
    let k = STAGES.length - 1; while (STAGES[k][0] > t + .5) k--; if (k !== stage) { stage = k; h.textContent = T(STAGES[k][1]); p.textContent = T(STAGES[k][2]); ticks.forEach((b, i) => b.toggleAttribute('aria-current', i === k)); }
  };
  const label = () => { play.textContent = T(run ? 'Stop the clock' : want > END - 1 ? 'Start again' : 'Let it burn'); };
  const tick = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (run) { want = Math.min(END, want + dt * (want < 60 ? 10 : 24)); if (want >= END) { run = false; label(); } r.value = want; } t += (want - t) * Math.min(1, dt * 9); if (Math.abs(want - t) < .05) t = want; draw(now / 1000); raf = seen ? requestAnimationFrame(tick) : 0; };
  const to = v => { auto = false; want = v; if (still) { t = v; draw(1); label(); } }, stop = () => { run = false; label(); };
  r.oninput = () => { run = false; to(+r.value); label(); }; ticks.forEach((b, i) => b.onclick = () => { stop(); r.value = STAGES[i][0]; to(STAGES[i][0]); label(); });
  play.onclick = () => { auto = false; if (still) { r.value = END; to(t > END - 1 ? 0 : END); return; } if (!run && want > END - 1) { want = 0; } run = !run; label(); };
  const fit = () => q('svg').setAttribute('viewBox', box.clientWidth < 700 ? '290 0 660 560' : '0 0 1200 560'); new ResizeObserver(fit).observe(box); fit();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && !still) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(box);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); if (auto) { run = true; label(); } } }, { threshold: .7 }).observe(box);
  draw(1); label();
}
