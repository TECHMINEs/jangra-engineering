// The home page extinguisher. It puts out a small fire, then opens up as the page moves, and turns up once more to show its gauge.
// One canvas does it all. It lives inside the pinned windows, so the page and the picture always move as one.
import { THREE, make, Stage, fonts, damp, clamp, shadow } from './stage.js';
import { FX, COLS } from './fx.js';
import { $, $$, T, sound } from '../site.js';

const TAU = Math.PI * 2, ease = f => f * f * (3 - 2 * f), mix = (a, b, f) => a + (b - a) * f;

export async function film() {
  await fonts();
  const html = document.documentElement, show = $('.show'), showBox = $('.show-gl'), dates = $('.dates'), dateBox = $('.dates-gl'), hero = $('.hero'), title = $('h1', hero);
  const canvas = document.createElement('canvas'); showBox.append(canvas);
  const stage = new Stage(canvas, { fov: 12 }), { scene, camera } = stage; new ResizeObserver(() => stage.size()).observe(dateBox);
  const rig = new THREE.Group(); rig.rotation.order = 'ZXY'; scene.add(rig); const sh = shadow(4.2, 2.2); rig.add(sh);
  const fx = new FX(stage), { want, heat, P } = fx;

  /* The two that can stand here */
  const made = {}, get = (id, size) => made[id] ||= (() => { const m = make(id, size); m.root.visible = false; rig.add(m.root); return m; })();
  const abc = get('abc-stored-pressure', 5); let x = abc; x.root.visible = true; abc.root.updateMatrixWorld(true); const eye = abc.root.worldToLocal(abc.head.needle.getWorldPosition(new THREE.Vector3()));

  /* A waste bin for the fire to sit in */
  const bin = new THREE.Group(), tin = new THREE.MeshPhysicalMaterial({ color: 0x24262a, roughness: .5, metalness: .35, clearcoat: .3 }), turned = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 64);
  bin.add(new THREE.Mesh(turned([[0, 0], [.94, 0], [.98, .05], [1.22, 2.5]]), tin), new THREE.Mesh(turned([[1.2, 2.46], [1.28, 2.46], [1.3, 2.52], [1.28, 2.6], [1.21, 2.6]]), tin), new THREE.Mesh(new THREE.CircleGeometry(1.22, 48).rotateX(-Math.PI / 2).translate(0, 2.44, 0), new THREE.MeshBasicMaterial({ color: 0x0c0c0e })), shadow(3.6, 2.1)); scene.add(bin);

  /* Where things stand, measured once per resize */
  let W = 1, H = 1, slim = false, top = 0, dTop = 0, dLen = 1, where = 'show', kind = 'stored', snap = true, q = 0;
  const upright = matchMedia('(max-width:900px) and (min-height:501px),(max-aspect-ratio:5/4)'); // The same line home.css draws.
  const rectTop = el => el.getBoundingClientRect().top + scrollY, bar = () => $('.top').offsetHeight;
  stage.resized = () => {
    W = stage.w; H = stage.h; slim = upright.matches; const D = H / 2 / Math.tan(camera.fov * Math.PI / 360); camera.near = D * .12; camera.far = D * 3; camera.position.set(0, 0, D); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); fx.size(); measure(); if (!slim && where === 'show') share(); snap = true;
  };
  // In a wide window the bin and the extinguisher share whatever room is left between the words and the button, however large that window is.
  let wideP = { x: .7, y: .925, tall: .8, at: 0, yaw: -.1, tilt: .06 }, binX = 0;
  const words = () => { let r = 0; const g = document.createRange(), left = canvas.getBoundingClientRect().left; for (const e of $$('.h-hot,.h-cold,.lead,.btns a', hero)) { g.selectNodeContents(e); for (const q of g.getClientRects()) r = Math.max(r, q.right); if (e.matches('a')) r = Math.max(r, e.getBoundingClientRect().right); } return r - left; };
  const share = () => { const from = words() + 26, to = play.getBoundingClientRect().left - canvas.getBoundingClientRect().left - 14, h = abc.height, u = Math.min(H * .8 / h, (to - from) / 4.62), x = Math.min(W * .7, to - u * .95), low = x - u * 2.7, mid = x - Math.max(W * .185, u * 2.7); wideP = { ...wideP, x: x / W, tall: u * h / H }; binX = Math.min(low, Math.max(mid, from + u * .97)); };
  const measure = () => { top = rectTop(show) - bar(); dTop = rectTop(dates) - bar(); dLen = Math.max(1, dates.offsetHeight - $('.dates-pin').offsetHeight); };
  new ResizeObserver(() => { measure(); stage.kick(); }).observe($('main'));

  /* Poses. x and y are shares of the window, tall is how much of it the whole extinguisher would fill, at is the height on it that sits at y. */
  const heroPose = () => slim ? { x: .74, y: .845, tall: .42, at: 0, yaw: -.1, tilt: .06 } : wideP;
  const INSIDE = {
    stored: [{ tall: .84, at: .5, yaw: -.25 }, { tall: .88, at: .5, xr: 1, yaw: .1 }, { tall: 2.1, at: .84, yaw: .05 }, { tall: .49, at: .6, ex: 1, yaw: -.2 }],
    cartridge: [{ tall: .84, at: .5, yaw: -.25 }, { tall: .88, at: .5, xr: 1, yaw: .1 }, { tall: 2.1, at: .88, yaw: .15 }, { tall: .5, at: .6, ex: 1, yaw: -.2 }],
  };
  const inPose = i => { const p = INSIDE[kind][i]; return { x: slim ? .5 : .69, y: slim ? .3 : .5, tilt: .06, ...p, tall: slim ? p.tall * .56 : p.tall }; };
  const KEYS = ['x', 'y', 'tall', 'at', 'yaw', 'tilt', 'ex', 'xr'], blend = (a, b, f) => Object.fromEntries(KEYS.map(k => [k, mix(a[k] || 0, b[k] || 0, f)]));
  const STEP = .8;
  const pose = () => {
    if (where === 'dates') return { x: slim ? .5 : .74, y: .5, tall: slim ? 5.6 : 5.2 * Math.min(1, W / H / 1.8), at: eye.y / abc.height, yaw: -.1, tilt: .02, ex: 0, xr: 0 };
    if (q < 1) return blend(heroPose(), { ...inPose(0), yaw: inPose(0).yaw + TAU }, ease(clamp((q - .06) / .88)));
    const s = Math.min(3.999, (q - 1) / STEP), i = Math.floor(s), f = i < 3 ? ease(clamp((s - i - .55) / .45)) : 0, p = blend(inPose(i), inPose(Math.min(3, i + 1)), f); p.yaw += TAU; return p;
  };

  /* The fire. Press and hold, on the button or on the extinguisher: the pin comes out and it sprays, in one move. */
  const play = $('.hero-play'), btn = $('.hero-do'), say = $('.hero-say');
  const LINES = { ready: [T('Hold to put it out'), T('This one works.')], out: [T('Light it again'), T('Out. That is what the first minute is for.')], empty: [T('Recharge it'), T('Empty. In real life, this is when you leave.')] };
  const s = { mode: '', pin: true, w: 0, lever: 0, spray: false, auto: true, charge: 1, least: 0, down: false }, aim = { x: 0, y: 0 }, hand = { x: 0, y: 0 }; let zone = [0, 1], floor = 0, fh = 100;
  const set = m => { s.mode = m; $('span', btn).textContent = LINES[m][0]; say.textContent = LINES[m][1]; };
  const inHero = () => where === 'show' && q < .5;
  const press = auto => {
    if (!inHero()) return; s.down = true; s.auto = auto;
    if (s.mode !== 'ready') { want.fill(1); s.charge = 1; s.pin = true; abc.parts.pin.visible = true; abc.parts.pin.position.copy(pinHome); abc.parts.pin.rotation.set(0, 0, 0); s.fall = null; set('ready'); title.classList.remove('calm'); s.down = false; stage.kick(); return; }
    if (s.pin) { s.pin = false; s.fall = 0; sound.click(2600, .05); }
    s.spray = true; s.least = 1.1; btn.classList.add('down'); sound.spray(true); stage.kick();
  };
  const stop = () => { s.spray = false; s.down = false; sound.spray(false); btn.classList.remove('down'); };
  const pinHome = abc.parts.pin.position.clone();
  btn.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); btn.setPointerCapture?.(e.pointerId); press(true); });
  btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(true); } }); btn.addEventListener('keyup', () => { s.down = false; });
  btn.addEventListener('blur', () => { s.down = false; }); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { s.down = false; turn.held = false; });
  for (const n of ['selectstart', 'dragstart', 'contextmenu']) hero.addEventListener(n, e => { if (n !== 'contextmenu' || s.down) e.preventDefault(); });

  /* Hands on it: spray in the first scene, turn it round in the second */
  const turn = { ry: 0, vy: 0, held: false, at: 0 }, spot = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, r.bottom - e.clientY]; }, mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const over = (a, b) => { const c = rig.position.x + W / 2, u = rig.scale.x; return Math.abs(a - c) < abc.width * u * .6 && b > H * .04 && b < rig.position.y + H / 2 + abc.height * u; };
  hero.addEventListener('pointermove', e => { const [a, b] = spot(e); hero.style.cursor = e.pointerType === 'mouse' && s.mode === 'ready' && over(a, b) ? 'pointer' : ''; if (s.spray && !s.auto) { aim.x = a; aim.y = b; } }, { passive: true });
  hero.addEventListener('pointerdown', e => { if (e.button || e.pointerType !== 'mouse' || e.target.closest('a,button')) return; const [a, b] = spot(e); if (s.mode === 'ready' && over(a, b)) { e.preventDefault(); press(true); } });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth - .5; mouse.y = .5 - e.clientY / innerHeight; } if (turn.held) { turn.vy = (e.clientX - turn.at) * .009; turn.ry += turn.vy; turn.at = e.clientX; } if (stage.on) stage.kick(); }, { passive: true });
  $('.inside').addEventListener('pointerdown', e => { if (e.button || e.target.closest('label,a,button')) return; turn.held = true; turn.at = e.clientX; stage.kick(); });

  /* The words that go with it */
  const cal = $$('.cal li'), steps = () => $$('.apart-steps:not([hidden]) li'); let was = {};
  const mark = (key, els, i) => { if (was[key] === i) return; was[key] = i; els().forEach((e, j) => e.classList.toggle('on', j === i)); };
  $$('input[name=apart]').forEach(i => { i.onchange = () => { kind = i.value; $$('.apart-steps').forEach(o => { o.hidden = o.dataset.kind !== kind; }); was.in = -1; stage.kick(); }; });

  /* Follow the page */
  const follow = () => {
    const y = scrollY, next = y > dTop - innerHeight * 1.1 ? 'dates' : 'show'; if (next !== where) { where = next; (where === 'dates' ? dateBox : showBox).append(canvas); stage.size(); snap = true; }
    const old = q; q = clamp((y - top) / H, 0, 5); if (where === 'show') { hero.style.transform = `translate3d(0,${(-Math.min(1.02, q) * 100).toFixed(3)}%,0)`; hero.style.visibility = q > 1.01 ? 'hidden' : ''; play.style.visibility = q > .5 ? 'hidden' : ''; const d = (q - old) * H; if (d) P.forEach(p => { if (p.l > 0) p.y += d; }); if (q > .5 && s.spray) stop(); mark('in', steps, clamp(Math.floor((q - 1) / STEP + .22), 0, 3)); }
    else mark('cal', () => cal, clamp(Math.floor((y - dTop) / dLen * 4), 0, 3));
  };
  addEventListener('scroll', () => { follow(); stage.kick(); }, { passive: true });

  const v = new THREE.Vector3(), quat = new THREE.Quaternion(), scr = p => { v.copy(p).applyMatrix4(x.root.matrixWorld).project(camera); return [(v.x + 1) / 2 * W, (v.y + 1) / 2 * H]; };
  let clock = 0, pr = 1;
  stage.draw = () => fx.draw();
  stage.frame = (dt, t) => {
    clock += dt; follow(); const p = pose(), day = where === 'dates', next = !day && kind === 'cartridge' && q > .55 ? get('dry-powder-cartridge', 10) : abc; if (next !== x) { x.root.visible = false; x = next; x.root.visible = true; x.rested = false; }
    const u = H * p.tall / x.height, quiet = day ? .25 : 1; if (!turn.held) { turn.ry += turn.vy; turn.vy *= Math.exp(-4 * dt); turn.ry = damp(turn.ry, 0, q > 1 && !day ? .5 : 6, dt); }
    mouse.sx = damp(mouse.sx, mouse.x, 5, dt); mouse.sy = damp(mouse.sy, mouse.y, 5, dt);
    rig.position.set((p.x - .5) * W, (.5 - p.y) * H, 0); rig.scale.setScalar(u); rig.rotation.set(p.tilt - mouse.sy * .08 * quiet, p.yaw + turn.ry + mouse.sx * .3 * quiet, -s.lever * .03);
    x.root.position.set(day ? -eye.x : 0, -p.at * x.height, day ? -eye.z : 0); x.explode(p.ex < .002 ? 0 : p.ex); x.xray(p.xr < .004 ? 0 : p.xr); if (day && x.parts.hose) x.parts.hose.position.x -= 5;
    sh.position.y = -p.at * x.height + .004; sh.material.opacity = day ? 0 : clamp(1 - q * 1.6); sh.visible = sh.material.opacity > .01;

    // The gauge falls as the years go by.
    const goal = day ? [1, .8, .5, 0][was.cal ?? 0] : s.mode === 'empty' || inHero() ? s.charge : 1; pr = snap ? goal : damp(pr, goal, 5, dt); x.setPressure(pr);

    // The bin and its fire leave with the yellow sheet.
    const up = q * H, on = !day && q < 1; bin.visible = on; let burning = false;
    if (on) {
      const hp = heroPose(), hu = H * hp.tall / abc.height, k = slim ? .72 : .74, bx = slim ? Math.max(W * .27, W * hp.x - hu * 3.4) : binX, base = H * (1 - hp.y); bin.position.set(bx - W / 2, base - H / 2 + up, 0); bin.scale.setScalar(hu * k); bin.rotation.x = .07;
      zone = [bx - hu * k * 1.16, bx + hu * k * 1.16]; floor = base + hu * k * 2.36 + up; fh = hu * k * 3; fx.place(zone[0], zone[1], floor, fh);
      let sum = 0; for (let c = 0; c < COLS; c++) { heat[c] = damp(heat[c], want[c], want[c] > heat[c] ? 2.2 : 7, dt); sum += want[c]; if (want[c] > .04 && !s.spray && s.mode === 'ready') want[c] = Math.min(1, want[c] + dt * .07); }
      burning = heat.some(z => z > .02) || want.some(z => z > .04); /* Counted from what is wanted too, so a fire that has only just been lit is never left asleep. */ if (s.mode === 'ready' && sum < .7) { want.fill(0); stop(); set('out'); title.classList.add('calm'); }
    }
    fx.lit = on && burning; fx.day(clock, true);

    // Spraying. A quick tap still gives a proper burst.
    if (s.spray) { s.least -= dt; s.charge = Math.max(0, s.charge - dt / 12); if (s.auto) { aim.x = mix(zone[0], zone[1], .5 + .46 * Math.sin(clock * 2.2)); aim.y = floor + fh * .1; } if (s.charge <= 0) { stop(); set('empty'); } else if (!s.down && s.least <= 0) stop(); }
    btn.style.setProperty('--used', s.mode === 'ready' ? (1 - s.charge).toFixed(3) : 0);
    hand.x = damp(hand.x, aim.x, 12, dt); hand.y = damp(hand.y, aim.y, 12, dt); s.w = damp(s.w, s.spray || (inHero() && !s.pin && s.mode === 'ready') ? 1 : 0, s.spray ? 9 : 5, dt); s.lever = damp(s.lever, s.spray ? 1 : 0, 22, dt); x.setLever(s.lever); rig.updateMatrixWorld(true);
    if (s.w > .002 && x === abc) {
      const p3 = new THREE.Vector3(-x.R - 1.35, x.H * .74, 1.1), [ax, ay] = scr(p3), [jx, jy] = fx.reach(0, hand.x - ax, hand.y - ay); let a = Math.atan2(jy, jx); if (a < 0) a += TAU; a = clamp(a, Math.PI * .55, Math.PI * 1.46);
      x.aim(p3, new THREE.Vector3(Math.cos(a), Math.sin(a), .12).applyQuaternion(quat.copy(rig.quaternion).invert()), s.w); x.rested = false;
      if (s.spray && s.w > .6) { const m = x.muzzle(), from = scr(m.at), [kx, ky] = fx.reach(0, hand.x - from[0], hand.y - from[1]), l = Math.hypot(kx, ky) || 1; fx.power = .34; fx.jet(0, dt, from[0], from[1], kx / l, ky / l, l / (1240 * clamp(W / 1200, .55, 1.25))); }
    } else if (x.settle && !x.rested) { x.settle(); x.rested = true; }
    if (s.fall != null) { s.fall += dt; const z = s.fall, o = abc.parts.pin; o.position.set(pinHome.x + z * .7, pinHome.y + z * 1.4 - z * z * 9, pinHome.z + z * 3); o.rotation.set(z * 7, z * 4, 0); if (z > 1.2) { o.visible = false; s.fall = null; } }
    fx.step(dt, on ? H * .06 + up : -200); snap = false;
    return burning || fx.live || s.spray || s.fall != null || (s.w > .002 && s.w < .998) || s.lever > .002 || turn.held || Math.abs(turn.ry) + Math.abs(turn.vy) > .002 || Math.abs(mouse.sx - mouse.x) + Math.abs(mouse.sy - mouse.y) > .001 || Math.abs(pr - goal) > .002 ? undefined : false;
  };

  /* Everything the page will ever need is prepared before the picture is swapped for the real thing, so nothing has to be built while you scroll. */
  const ready = async o => { o.visible = true; await stage.renderer.compileAsync(scene, camera).catch(() => { }); o.traverse(m => { for (const k of ['map', 'bumpMap']) { const t = m.material?.[k]; if (t?.image) stage.renderer.initTexture(t); } }); };
  play.hidden = false; set('ready'); stage.resized(); follow(); aim.x = hand.x = W * .55; aim.y = hand.y = H * .3; for (const n of ['agent', 'tube']) abc.parts[n].visible = true; await ready(abc.root); await stage.renderer.compileAsync(fx.back, fx.flat).catch(() => { }); await stage.renderer.compileAsync(fx.front, fx.flat).catch(() => { });
  stage.frame(.016, 0); fx.live = true; stage.draw(); requestAnimationFrame(() => { html.classList.add('filming'); stage.kick(); });
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 2500 }) : f => setTimeout(f, 900);
  idle(async () => { const m = get('dry-powder-cartridge', 10); await ready(m.root); if (m !== x) m.root.visible = false; dispatchEvent(new Event('film')); });
}
