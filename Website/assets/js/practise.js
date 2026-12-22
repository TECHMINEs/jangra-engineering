// Six fires. Pick the right answer, then really use it.
import { pictures } from './picto.js';
import { THREE, make, Stage, fonts, damp, clamp, shadow } from './3d/stage.js';
import { FX, COLS } from './3d/fx.js';
import { edges } from './edges.js';
import { $, $$, T, esc, sound, still, store, product, picOf, pages, under } from './site.js';
pictures(document.querySelector('.moves'), ['pull', 'aim', 'squeeze', 'sweep']);

const game = $('.game'), room = $('.g-room'), say = $('.g-say'), pick = $('.g-pick'), act = $('.g-act'), btn = $('.g-do'), end = $('.g-end'), bar = $('.g-bar'), TAU = Math.PI * 2;
/* The five things you could do */
const DO = {
  water: { t: 'Water', id: 'water-stored-pressure', size: 9 }, foam: { t: 'Foam', id: 'mechanical-foam', size: 9 }, powder: { t: 'ABC powder', id: 'abc-stored-pressure', size: 5 },
  lid: { t: 'Heat off, lid on', svg: '<svg viewBox="0 0 120 90"><path d="M52 14h16v12H52zM12 58q4-32 48-32t48 32zM6 62h108v10H6z"/></svg>' },
  leave: { t: 'Leave, call 112', svg: '<svg viewBox="0 0 100 90"><path d="M10 4h46v82H10zm8 8v66h22V12zM62 40h16V26l20 21-20 21V54H62z" fill-rule="evenodd"/></svg>' },
};
/* Rooms, drawn flat like the pictures on the label. x and w place the fire, as shares of a 1000 wide floor. */
const ROOMS = {
  bin: { at: [.12, .30], up: 118, svg: '<path class="shade" d="M-600-430h2800v430H-600z" opacity=".5"/><path class="wht" d="M380-250h360v26H380z"/><path class="ink" d="M396-224h14V0h-14zM710-224h14V0h-14zM430-330h130v72H430zM486-258h18v10h-18z"/><path class="wht" d="M438-322h114v56H438z"/><path class="rd" d="M610-272h74v22h-74z"/><path class="yl" d="M618-292h62v20h-62z"/><path class="ink" d="M150-118h120l-16 118h-88z"/><path class="wht" d="M172-132l22-34 30 20 26-22 12 36zM330-14l34-16 22 22-40 8zM70-10l26-20 24 14-14 16z"/>' },
  tin: { at: [.06, .36], up: 6, svg: '<path class="shade" d="M430-420h360v16H430zM430-300h360v16H430z"/><path class="wht" d="M450-492h60v72h-60zM530-470h48v50h-48zM680-500h70v80h-70zM470-364h90v64h-90zM640-372h50v72h-50z"/><path class="rd" d="M600-476h56v56h-56zM580-352h42v52h-42z"/><path class="ink" d="M60-5q30-20 110-15 120-10 190 5 60 6 40 15H70q-30 0-10-5z"/><path class="rd" d="M396-28l96-46 32 66-96 46z" transform="translate(6 -34)"/><path class="wht" d="M430-54l44-21 15 31-44 21z" transform="translate(6 -34)"/>' },
  gas: { at: [.14, .27], up: 214, gas: 1, svg: '<path class="shade" d="M-600-430h2800v430H-600z" opacity=".5"/><path class="ink" d="M170-10h110v10H170z"/><path class="rd" d="M160-150q0-40 65-40t65 40v128q0 14-14 14H174q-14 0-14-14z"/><path class="ink" d="M190-214h70v10h-70zM194-204h9v22h-9zM247-204h9v22h-9zM214-212h22v26h-22z"/><path class="wht" d="M184-126h82v44h-82z"/><path class="ln" d="M236-200q90 0 100 70t120 40"/><path class="wht" d="M440-120h330v22H440z"/><path class="ink" d="M456-98h12V0h-12zM742-98h12V0h-12zM520-150h180v30H520zM548-162h40v12h-40zM632-162h40v12h-40z"/>' },
  panel: { at: [.12, .30], up: 176, svg: '<path class="shade" d="M-600-430h2800v430H-600z" opacity=".5"/><path class="wht" d="M120-390h180v226H120z"/><path class="ink" d="M132-378h156v202H132z"/><path class="wht" d="M148-360h26v44h-26zM184-360h26v44h-26zM220-360h26v44h-26zM256-360h20v44h-20zM148-300h26v44h-26zM184-300h26v44h-26z"/><path class="yl" d="M246-292l-40 52h22l-16 44 44-54h-24l22-42z"/><path class="ln" d="M210-390V-470M170-164V0M210-164q0 60 60 70T330 0M250-164q8 90 80 94t150 70"/><path class="ink" d="M560-190h180v190H560z"/><path class="wht" d="M576-174h148v60H576zM576-98h148v82H576z"/><path class="rd" d="M690-152h20v14h-20z"/>' },
  pan: { at: [.13, .32], up: 206, svg: '<path class="shade" d="M-600-430h2800v430H-600z" opacity=".5"/><path class="wht" d="M0-150h560v150H0z"/><path class="ink" d="M0-162h574v14H0zM120-120h2v90h-2zM300-120h2v90h-2zM60-176h330v14H60zM110-206h230q-10 32-52 32H162q-42 0-52-32zM336-206l110-22 4 10-112 28z"/><path class="ln" d="M620-430v70M620-360q0 26 26 26"/><path class="wht" d="M110-470h230l40 90H70z"/><path class="ink" d="M70-380h310v12H70z"/><path class="rd" d="M450-200h44v38h-44z"/>' },
  store: { at: [-.02, .52], up: 0, big: 1, svg: '<path class="wht" d="M40-330h500v14H40zM40-190h500v14H40zM40-50h500v14H40z"/><path class="ink" d="M40-420h12V0H40zM528-420h12V0h-12z"/><path class="rd" d="M80-300h90v110H80zM300-160h110v110H300z"/><path class="ink" d="M190-280h80v90h-80zM430-290h70v100h-70zM80-140h90v90H80z"/><path class="yl" d="M300-270h100v80H300zM190-150h90v100h-90z"/><path class="wht" d="M660-300h150V0H660z"/><path class="ink" d="M650-310h170V0h-14v-296H664V0h-14z"/><path class="wht" d="M690-350h90v34h-90z"/>' },
};
const FIRES = [
  { room: 'bin', cls: 'yellow', q: 'The waste bin is alight', d: 'Paper and card, still smaller than the bin.', ok: ['water', 'foam', 'powder'], good: 'Water, foam or powder all work on paper. Water is best at cooling the embers.', leave: 'Leaving is never wrong. But this one was small enough to stop.', lid: 'There is no lid big enough. Reach for an extinguisher.' },
  { room: 'tin', cls: 'orange', q: 'Spilled thinner has caught', d: 'A paint shop floor. The liquid itself is burning.', ok: ['foam', 'powder'], good: 'Foam covers the liquid and holds the vapour down. Powder knocks the flames out fast.', boom: 'water', why: 'Thinner floats on water. The jet spreads the fire across the floor.', leave: 'Safe, and never wrong. With foam to hand, though, this was yours to stop.', lid: 'You cannot cover a puddle. Smother it with foam or powder.' },
  { room: 'gas', cls: 'grey', q: 'The gas cylinder is burning', d: 'The flame roars from the regulator. You can reach the valve.', ok: ['powder'], good: 'Powder, then shut the valve at once. If gas keeps coming after the flame is out, get everyone away.', why: 'Water and foam do nothing to a jet of gas. The flame carries on.', leave: 'A good call if you cannot reach the valve. Here you could.', lid: 'You cannot get near it. Powder first, valve second.' },
  { room: 'panel', cls: 'blue', dark: 1, q: 'The electrical panel is on fire', d: 'It is still live. You can hear it buzzing.', ok: ['powder'], good: 'Powder does not carry current. Switch off at the mains as soon as it is safe.', zap: ['water', 'foam'], why: 'Water and foam carry the current straight back to your hands.', leave: 'Safe. Tell the fire brigade it is electrical.', lid: 'Do not touch a live panel. Stand back and use powder.' },
  { room: 'pan', cls: 'yellow', q: 'The oil in the kadhai is burning', d: 'The gas is still on under it.', ok: ['lid'], good: 'Heat off, lid on, and leave it covered until it is cold. No air, no fire.', boom: 'water', why: 'The water boils in an instant and throws burning oil over the whole kitchen.', other: 'The jet can splash the oil, and hot oil lights up again. A lid does it better.', leave: 'Safe. But a lid in the first few seconds would have ended it.' },
  { room: 'store', cls: 'black', dark: 1, q: 'The store room is well alight', d: 'Flames to the ceiling. Smoke is coming down.', ok: ['leave'], good: 'Yes. Shut the door behind you, get everyone out and call 112. No extinguisher is worth it.', why: 'This is far too big for any hand extinguisher. You had seconds to get out.', lid: 'Get out. Shut the door and call 112.' },
];

let stage, fx, rig, x, sh, W = 1, H = 1, slim = false, FL = 100, U = 1, mx = 0, at = -1, mode = 'intro', time = 0, limit = 14, grow = 1, score = 0, results = [], spent = 0, choice = null, usedT = 0; const bin = {};
const s = { pin: true, w: 0, lever: 0, spray: false, auto: false, charge: 1, inX: 1, wantX: 1, px: 0 }, aimTo = { x: 0, y: 0 }, hand = { x: 0, y: 0 };
const get = k => bin[k] ||= (() => { const m = make(DO[k].id, DO[k].size); m.root.visible = false; rig.add(m.root); return m; })();
const tell = (h, p) => { $('h2', say).textContent = h; $('p', say).textContent = p; say.hidden = !h; };
const kick = () => stage?.kick();
const wave = f => { room.innerHTML = f ? `<svg><g>${ROOMS[f.room].svg}</g></svg>` : ''; layout(); };
const paint = f => { game.className = `game ${f.cls}${f.dark ? ' on-dark' : ''}`; edges.refresh(); under(); };
function layout() {
  if (!stage) return; W = stage.w; H = stage.h; slim = W < 820; const f = FIRES[at]; FL = slim ? (f ? 170 : 66) : Math.max(60, H * .12); const R = f ? ROOMS[f.room] : ROOMS.bin, k = slim ? Math.min(W / 640, H / 1000) * 1.15 : Math.min(W / 1150, H / 760), ox = slim ? -40 * k : f ? W * .03 : W * .36;
  $('svg g', room)?.setAttribute('transform', `translate(${ox} ${H - FL}) scale(${k})`);
  const x0 = ox + R.at[0] * 1000 * k, x1 = ox + R.at[1] * 1000 * k; fx.place(x0, x1, FL + R.up * k, 0); s.k = k; s.zone = [x0, x1];
  const tall = Math.min(slim ? H * .36 : H * .66, 560); U = tall / 5.4; mx = slim ? W * .77 : W * .76;
}
function paper() { $$('.g-dots li').forEach((l, i) => { l.className = results[i]?.r || (i === at ? 'now' : ''); }); $('.g-score b').textContent = score; }
function next() {
  at++; if (at >= FIRES.length) return finish(); const f = FIRES[at]; choice = null; mode = 'choose'; time = 0; spent = 0; grow = .35; limit = f.room === 'store' ? 10 : 14; fx.want.fill(1); fx.heat.fill(0); fx.power = 1; fx.fire.uniforms.gas.value = ROOMS[f.room].gas ? .85 : 0; s.wantX = 1; s.pin = true; act.hidden = true; end.hidden = true;
  paint(f); wave(f); tell(T(f.q), T(f.d)); paper(); bar.classList.add('on'); fx.lit = true;
  pick.innerHTML = Object.entries(DO).map(([k, d], i) => `<button data-k="${k}"><small>${i + 1}</small><span class="im">${d.id ? `<img src="${picOf(product(d.id), d.size)}" alt="">` : d.svg}</span>${esc(T(d.t))}</button>`).join(''); pick.hidden = false; sound.click(300, .06, .08); kick();
}
function choose(k) {
  if (mode !== 'choose') return; const f = FIRES[at]; choice = k; pick.hidden = true; bar.classList.remove('on'); sound.click(1400, .03); const ok = f.ok.includes(k);
  if (k === 'leave') return ok ? win(100, f.good) : over('half', 40, T('You got out'), f.leave);
  if (k === 'lid') return ok ? (cover(), win(100, f.good)) : over('bad', 0, T('Not this time'), f.lid);
  // Pick it up. Wrong ones still work, and show you what goes wrong.
  if (x) x.root.visible = false; x = get(k); x.root.visible = true; s.wantX = 0; s.inX = 1; s.charge = 1; s.pin = true; if (x.parts.pin) { x.parts.pin.visible = true; } mode = 'pin'; usedT = 0;
  tell(T('Pull the pin'), T('Tap the button, or the extinguisher.')); button(T('Pull the pin')); kick();
}
const button = t => { act.hidden = !t; if (t) btn.textContent = t; };
function cover() { fx.want.fill(0); s.lid = 1; const g = $('svg g', room); if (g) { g.insertAdjacentHTML('beforeend', '<path class="ink lid" d="M212-262h26v16h-26zM104-208q10-40 121-40t121 40z"/>'); if (!still) g.lastChild.animate([{ transform: 'translateY(-260px) rotate(-12deg)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.5,0,.7,1)' }); } setTimeout(() => sound.click(180, .12, .2), 400); }
function win(pts, text) { const quick = Math.max(0, Math.round((limit - spent) * 4)); score += pts + quick; results[at] = { r: 'good', t: FIRES[at].q }; mode = 'done'; s.spray = false; sound.spray(false); tell(T('Out'), T(text)); if (FIRES[at].room === 'store') tell(T('Right. Out you go'), T(text)); paper(); button(T(at === FIRES.length - 1 ? 'See how you did' : 'Next fire')); btn.focus({ preventScroll: true }); chime(); kick(); }
function over(r, pts, h, text) { score += pts; results[at] = { r, t: FIRES[at].q }; mode = 'done'; release(); pick.hidden = true; bar.classList.remove('on'); tell(h, T(text)); paper(); button(T(at === FIRES.length - 1 ? 'See how you did' : 'Next fire')); btn.focus({ preventScroll: true }); kick(); }
const chime = () => [523, 659, 784].forEach((f, i) => setTimeout(() => sound.click(f * 2, .16, .07), i * 90));
const jolt = () => { if (still) return; game.classList.remove('shake'); $('.g-flash').classList.remove('go'); void game.offsetWidth; game.classList.add('shake'); $('.g-flash').classList.add('go'); navigator.vibrate?.(180); };
function wrong() { // What the wrong one does
  const f = FIRES[at]; if (f.zap?.includes(choice)) { jolt(); sound.click(90, .4, .3); return over('bad', 0, T('You are part of the circuit'), f.why); }
  if (f.boom === choice) { fx.want.fill(1); grow = 2.5; sound.click(70, .5, .3); jolt(); return over('bad', 0, T('It just got worse'), f.why); }
  return over('bad', 0, f.room === 'store' ? T('Too big to fight') : T('It is still burning'), f.other || f.why);
}
function finish() {
  mode = 'end'; tell('', ''); button(''); s.wantX = 1; fx.lit = false; room.innerHTML = ''; const good = results.filter(r => r.r === 'good').length, best = Math.max(score, store.get('best', 0)); store.set('best', best); game.className = 'game yellow'; edges.refresh(); under();
  end.innerHTML = `<h2>${esc(good === 6 ? T('All six. Well done') : good > 3 ? T('Good. Go again?') : T('Worth another go'))}</h2><p class="lead">${score} ${esc(T('points'))}. ${esc(T('Your best so far:'))} ${best}.</p><ul>${results.map(r => `<li class="${r.r}"><i></i>${esc(T(r.t))}</li>`).join('')}</ul><form class="g-card"><label class="field"><span>${esc(T('Your name, for the card'))}</span><input type="text" name="n" maxlength="40" autocomplete="name"></label><button class="btn">${esc(T('Save my card'))}</button></form><div class="btns" style="margin-top:0"><button class="btn red-b g-again">${esc(T('Go again'))}</button><a class="btn line-b" href="${pages}find.html">${esc(T('Find the right extinguisher'))}</a></div>`; end.hidden = false; $('.g-again').onclick = start; $('.g-card').onsubmit = async e => { e.preventDefault(); const n = e.target.n.value.trim(); (await import('./card.js')).keep({ name: n, results, score }); }; paper(); kick();
}
function start() { at = -1; score = 0; results = []; $('.g-intro').hidden = true; end.hidden = true; $('.g-dots').innerHTML = FIRES.map(() => '<li></li>').join(''); next(); }
const pull = () => { s.pin = false; s.fall = { t: 0 }; sound.click(2600, .05); mode = 'spray'; tell(T('Aim at the base'), T('Hold to spray, and sweep from side to side.')); button(T('Hold to spray')); aimTo.x = s.zone[1]; aimTo.y = fx.floor; kick(); };
const press = auto => { if (mode === 'pin') return pull(); if (mode === 'done') return next(); if (mode !== 'spray') return; s.spray = true; s.auto = auto; sound.click(900, .03, .06); sound.spray(true); btn.classList.add('down'); kick(); };
const release = () => { if (!s.spray) return; s.spray = false; sound.spray(false); btn.classList.remove('down'); };

(async () => {
  await fonts(); stage = new Stage($('.g-gl canvas'), { fov: 12 }); const { scene, camera } = stage; rig = new THREE.Group(); scene.add(rig); sh = shadow(4.2, 2.2); rig.add(sh); fx = new FX(stage); fx.lit = true;
  stage.resized = () => { const D = stage.h / 2 / Math.tan(camera.fov * Math.PI / 360); camera.near = D * .1; camera.far = D * 3; camera.position.set(0, 0, D); camera.updateProjectionMatrix(); fx.size(); layout(); };
  stage.resized(); stage.draw = () => fx.draw(); x = get('powder'); x.root.visible = true; s.wantX = 0; at = -1; room.innerHTML = `<svg><g>${ROOMS.bin.svg}</g></svg>`; layout();
  const v = new THREE.Vector3(), q4 = new THREE.Quaternion(), scr = q => { v.copy(q).applyMatrix4(x.root.matrixWorld).project(camera); return [(v.x + 1) / 2 * W, (v.y + 1) / 2 * H]; };
  stage.frame = (dt, t) => {
    if (game.dataset.mode !== mode) game.dataset.mode = mode; // While a fire is being fought the finger belongs to the game. Otherwise it scrolls.
    const f = FIRES[at], R = f ? ROOMS[f.room] : ROOMS.bin, intro = mode === 'intro';
    if (mode === 'choose') { time += dt; spent = time; $('i', bar).style.transform = `scaleX(${1 - time / limit})`; grow = .35 + .75 * time / limit; if (time > limit) over('bad', 0, T('Too late'), 'It is too big for an extinguisher now. Leave, shut the door and call 112.'); }
    if (mode === 'pin' || mode === 'spray') { spent += dt; grow = Math.min(1.25, grow + dt * .012); }
    s.grow = damp(s.grow ?? .5, intro ? .62 : R.big ? 1.6 + grow * .5 : grow + .2, 5, dt); fx.place(s.zone[0], s.zone[1], fx.floor, H * (slim ? .2 : .3) * s.grow);
    let sum = 0; for (let c = 0; c < COLS; c++) { fx.heat[c] = damp(fx.heat[c], fx.want[c], fx.want[c] > fx.heat[c] ? 2.4 : 7, dt); sum += fx.want[c]; if (fx.want[c] > .04 && !s.spray && mode !== 'done') fx.want[c] = Math.min(1, fx.want[c] + dt * .05); }
    fx.day(t, 1 - stage.n);
    const right = f && f.ok.includes(choice); fx.power = right ? .6 : .12;
    if (mode === 'spray' && s.spray) { usedT += dt; s.charge = Math.max(0, s.charge - dt / 11); if (s.auto) { aimTo.x = s.zone[0] + (s.zone[1] - s.zone[0]) * (.5 + .5 * Math.sin(t * 1.7)); aimTo.y = fx.floor + 8; } if (!right && usedT > 1.1) wrong(); else if (right && sum < .6) { fx.want.fill(0); win(100, f.good); } else if (s.charge <= 0) over('half', 30, T('Empty'), 'You used it all and it is still burning. Aim lower next time, at the base. In real life, leave now.'); }
    hand.x = damp(hand.x, aimTo.x, 10, dt); hand.y = damp(hand.y, aimTo.y, 10, dt);
    s.inX = damp(s.inX, s.wantX, 6, dt); s.w = damp(s.w, mode === 'spray' ? 1 : 0, 5, dt); s.lever = damp(s.lever, s.spray ? 1 : 0, 22, dt); if (!x) x = get('powder');
    rig.position.set(mx - W / 2 + s.inX * W * .5, FL - H / 2, 0); rig.scale.setScalar(U); rig.rotation.set(.06, -.1 + s.px * .3, -s.inX * .3 - s.lever * .03); x.root.position.x = s.spray ? Math.sin(t * 70) * .006 : 0; x.setLever(s.lever); x.setPressure(s.charge); rig.updateMatrixWorld(true);
    const agent = x.kind.startsWith('water') ? 1 : x.kind.includes('foam') ? 2 : 0; let from, dx, dy; if (s.w > .002) {
      if (x.aim) { const p = new THREE.Vector3(-x.R - 1.35, x.H * .74, 1.1), [ax, ay] = scr(p); const [jx, jy] = fx.reach(agent, hand.x - ax, hand.y - ay); let a = Math.atan2(jy, jx); if (a < 0) a += TAU; a = clamp(a, Math.PI * .55, Math.PI * (slim ? 1.16 : 1.45)); x.aim(p, new THREE.Vector3(Math.cos(a), Math.sin(a), .12).applyQuaternion(q4.copy(rig.quaternion).invert()), s.w); x.rested = false; const m = x.muzzle(); from = scr(m.at); const to = scr(m.at.clone().add(m.dir)), l = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1; dx = (to[0] - from[0]) / l; dy = (to[1] - from[1]) / l; }
      else { from = scr(x.muzzle().at); const [jx, jy] = fx.reach(agent, hand.x - from[0], hand.y - from[1]), l = Math.hypot(jx, jy) || 1; dx = jx / l; dy = jy / l; }
    } else if (x.settle && !x.rested) { x.settle(); x.rested = true; }
    if (s.fall && x.parts.pin) { const p = x.parts.pin, z = s.fall; z.home ||= p.position.clone(); z.t += dt; p.position.x = z.home.x + z.t * 1.6; p.position.y = z.home.y + z.t * 1.4 - z.t * z.t * 9; p.rotation.x = z.t * 7; if (z.t > 1.1) { p.visible = false; p.position.copy(z.home); p.rotation.set(0, 0, 0); s.fall = null; } }
    if (s.spray && s.w > .5 && from) { const [jx, jy] = fx.reach(agent, hand.x - from[0], hand.y - from[1]); const v = Math.hypot(jx, jy) || 1; fx.jet(agent, dt, from[0], from[1], jx / v, jy / v, v / (1240 * clamp(W / 1200, .55, 1.25)) * (.55 + .45 * Math.min(1, s.charge * 5))); }
    fx.step(dt, FL);
  };
  $('.g-start').onclick = start; kick();
  btn.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); btn.setPointerCapture?.(e.pointerId); btn.focus({ preventScroll: true }); press(true); }); btn.addEventListener('contextmenu', e => e.preventDefault());
  btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(true); } }); btn.addEventListener('keyup', release); btn.addEventListener('blur', release);
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, release);
  const spot = e => { const r = $('.g-view').getBoundingClientRect(); return [e.clientX - r.left, r.bottom - e.clientY]; };
  game.addEventListener('pointermove', e => { const [a, b] = spot(e); s.px = a / W - .5; if (!s.auto) { aimTo.x = a; aimTo.y = b; } }, { passive: true });
  game.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button,a') || !['pin', 'spray'].includes(mode)) return; const [a, b] = spot(e); if (mode === 'pin') { if (Math.abs(a - mx) < W * .16) pull(); return; } e.preventDefault(); s.auto = false; aimTo.x = a; aimTo.y = b; press(false); });
  pick.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(b.dataset.k); });
  addEventListener('keydown', e => { if (mode === 'choose' && /^[1-5]$/.test(e.key) && !$('dialog[open]')) choose(Object.keys(DO)[e.key - 1]); });
  // The other two are made ready one at a time while nothing is moving, so the first press of a card never waits.
  const rest = ['water', 'foam'], more = () => { const k = rest.shift(); if (!k) return; const m = get(k); m.root.visible = true; stage.renderer.compileAsync(scene, camera).catch(() => { }).finally(() => { if (m !== x) m.root.visible = false; m.root.traverse(o => { const t = o.material?.map; if (t?.image) stage.renderer.initTexture(t); }); idle(more); }); }, idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 2000 }) : f => setTimeout(f, 500); idle(more); window.practise = { get mode() { return mode; }, choose, press, release };
})().catch(e => { console.error(e); $('.g-intro .btns').remove(); $('.g-hint').textContent = T('Your browser cannot show the practice fires. The four moves below still hold.'); });
