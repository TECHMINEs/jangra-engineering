// The home page film: one extinguisher, followed from scene to scene as the page scrolls.
// It works the whole way down. Hold anywhere empty and it sprays at the pointer.
import { THREE, make, Stage, fonts, damp, clamp, shadow } from './stage.js';
import { FX, COLS } from './fx.js';
import { slab } from './slab.js';
import { edges } from '../edges.js';
import { $, $$, T, sound, under } from '../site.js';

const TAU = Math.PI * 2, ABC = 'abc-stored-pressure', ease = f => f * f * f * (f * (f * 6 - 15) + 10);

export async function film() {
  await fonts();
  const box = document.createElement('div'); box.className = 'film'; box.append(document.createElement('canvas')); box.setAttribute('aria-hidden', 'true'); $('main').prepend(box);
  const stage = new Stage(box.firstChild, { fov: 12 }), { scene, camera } = stage, hero = $('.hero');
  const rig = new THREE.Group(); rig.rotation.order = 'ZXY'; scene.add(rig); const sh = shadow(4.2, 2.2); rig.add(sh);
  const torch = new THREE.PointLight(0xfff0c8, 0, 0, 0); scene.add(torch);
  const bin = {}, get = (id, size) => { const k = id + size; if (!bin[k]) { const m = bin[k] = make(id, size); m.root.visible = false; rig.add(m.root); if (m.head?.needle) { m.root.updateMatrixWorld(true); m.eye = m.root.worldToLocal(m.head.needle.getWorldPosition(new THREE.Vector3())); } } return bin[k]; };
  let x = get(ABC, 5); x.root.visible = true; const floor3 = slab(scene);

  const fx = new FX(stage), { want, heat, P } = fx;
  const agent = () => x.kind.startsWith('water') ? 1 : x.kind.includes('foam') ? 2 : 0;
  const puff = (...a) => fx.puff(agent(), ...a);

  /* The shot list. Each key says where the extinguisher stands and how, at one point of the scroll. */
  const S = Object.fromEntries(['hero', 'ask', 'burn-a', 'burn-b', 'burn-c', 'burn-e', 'apart', 'range', 'try', 'quick', 'dates', 'works'].map(k => [k, $('.scene.' + k)])), slotOf = k => $('.slot', S[k]);
  const inside = { stored: [[0, 0, .5, 1.12, -.25], [0, 1, .42, 1.1, .1], [0, 0, .86, .5, .12], [1, 0, .56, 1.72, -.2]], cartridge: [[0, 0, .5, 1.12, -.25], [0, 1, .5, 1.1, .1], [0, 0, .9, .44, .2], [1, 0, .58, 1.66, -.2]] };
  let K = [], at = {}, kind = 'stored', H = 1, W = 1, slim = false, stand;
  const plan = () => {
    H = innerHeight; W = stage.w; at.span = $('.stands').scrollWidth; slim = W < 820 || W / H < 1; K = []; let Y = 0;
    for (const k in S) { const r = S[k].getBoundingClientRect(); at[k] = [r.top + scrollY, r.top + scrollY + Math.max(0, r.height - $('.pin', S[k]).offsetHeight)]; }
    stand?.classList.toggle('live', !slim); floor3.st.whole = slim;
    const key = (y, slot, o) => K.push({ y, slot, id: ABC, size: 5, ay: .5, show: 1, yaw: 0, roll: 0, tilt: .06, ex: 0, xr: 0, pr: 1, sh: 0, bare: 0, k: 9, ...o, yaw: Y + (o.yaw || 0) });
    const hold = (k, o, d = .3) => { key(at[k][0], slotOf(k), o); key(at[k][1], slotOf(k), { ...o, yaw: (o.yaw || 0) + d }); };
    hold('hero', { yaw: -.1, sh: 1 }, 0); Y += TAU;
    hold('ask', { yaw: -.5, roll: slim ? .12 : .2, tilt: .2 }, .7); Y += TAU;
    hold('burn-a', { id: 'water-stored-pressure', size: 9, yaw: -.2, roll: -.06 }); Y -= TAU;
    hold('burn-b', { id: 'mechanical-foam', size: 9, yaw: -.3, roll: .06 }); Y += TAU;
    hold('burn-c', { id: 'dry-powder-cartridge', size: 10, yaw: -.2, roll: -.06 }); Y -= TAU;
    hold('burn-e', { yaw: -.2, roll: .06 }); Y += TAU;
    const [a, b] = at.apart, step = (b - a) / 4, who = kind === 'stored' ? {} : { id: 'dry-powder-cartridge', size: 10 };
    inside[kind].forEach(([ex, xr, ay, show, yaw], i) => { const o = { ...who, ex, xr, ay, show, yaw, fit: 1, free: 1 }; key(a + step * i, slotOf('apart'), o); key(a + step * (i + (i < 3 ? .58 : 1)), slotOf('apart'), { ...o, yaw: yaw + .12 }); });
    Y += TAU; const row = { sh: 1, yaw: 0, k: 16, hide: slim }; key(at.range[0], stand, row); key(at.range[1], stand, row); Y -= TAU;
    hold('try', { yaw: -.4, tilt: .1 }, .7); Y += TAU;
    const q = at.quick, land = { yaw: .5, tilt: .62, slab: 1, k: 12, hide: slim }; key(q[0] + H * .1, slotOf('quick'), land); key(q[1], slotOf('quick'), land); Y -= TAU;
    const d = at.dates, ds = (d[1] - d[0]) / 4; [1, .78, .5, 0].forEach((pr, i) => { const o = { eye: 1, show: slim ? .19 : .165, bare: 1, yaw: -.26 + i * .17, tilt: .02, pr }; key(d[0] + ds * i, slotOf('dates'), o); key(d[0] + ds * (i + (i < 3 ? .6 : 1)), slotOf('dates'), o); }); Y += TAU;
    hold('works', { yaw: -.12, sh: 1 }, .15);
  };
  // Where a thing stands in the window. On an upright screen that is its place in its scene once the scene has stopped, so nothing on the canvas ever has to keep up with a finger.
  const rect = el => el.getBoundingClientRect(), placed = el => { const r = rect(el); if (!slim) return r; const p = rect(el.closest('.pin')).top; return { left: r.left, right: r.right, width: r.width, height: r.height, top: r.top - p, bottom: r.bottom - p }; };
  const poseOf = k => {
    const m = get(k.id, k.size), r = placed(k.slot);
    if (k.slab) { const f = floor3.first(); return { x: f.p.x, y: f.p.y, z: f.p.z, s: f.s / m.height, ay: 0, ax: 0, az: 0 }; }
    const show = k.fit ? Math.max(k.show, m.width * (k.ex ? 1.2 : 1.06) / m.height * r.height / r.width * (k.show < 1 ? .4 : 1)) : k.show;
    return { x: r.left + r.width / 2 - W / 2, y: stage.h / 2 - r.top - r.height / 2, z: 0, s: r.height / (show * m.height), ay: k.eye ? m.eye.y : k.ay * m.height, ax: k.eye ? m.eye.x : 0, az: k.eye ? m.eye.z : 0 };
  };

  // How far a scene still is from standing still, in pixels, and how much its extinguisher has turned by then.
  const drift = k => rect(k.slot.closest('.pin')).top, spin = d => clamp(d / stage.h, -1.2, 1.2) * 1.15;
  // A close-up grows as it arrives and draws back as it leaves, so it never sweeps over the scene next to it.
  const near = (k, d) => k.eye ? 1 - .6 * ease(clamp(Math.abs(d) / (stage.h * (d < 0 ? .16 : .5)))) : 1;
  const rig2 = new THREE.Group(), twins = {}; rig2.rotation.order = 'ZXY'; rig2.visible = false; scene.add(rig2);
  const twin = k => {
    rig2.visible = !!k; if (!k) return; const id = k.id + k.size, m = get(k.id, k.size);
    if (!twins[id]) { const seen = m.root.visible, g = twins[id] = m.root.clone(true); m.root.visible = seen; g.hose = g.children[m.root.children.indexOf(m.parts.hose)]; g.inner = ['agent', 'tube', 'gas'].map(n => g.children[m.root.children.indexOf(m.parts[n])]).filter(Boolean); g.inner.forEach(o => { o.visible = false; }); rig2.add(g); }
    for (const n in twins) twins[n].visible = n === id; const g = twins[id], p = poseOf(k), d = drift(k); if (g.hose) g.hose.visible = !k.bare; rig2.position.set(p.x, p.y - d, p.z); rig2.scale.setScalar(p.s * near(k, d)); rig2.rotation.set(k.tilt, k.yaw + spin(d), k.roll); g.position.set(-p.ax, -p.ay, -p.az);
  };

  /* Sizes */
  let fl = 0, zone = [0, 1], fh = 100; const st = { x: 0, y: 0, z: 0, s: 1, yaw: 0, roll: 0, tilt: 0, ex: 0, xr: 0, pr: 1, ay: 0, ax: 0, az: 0, sh: 1, first: true, ry: 0, vy: 0, px: 0, py: 0, dark: 0 };
  stage.resized = () => {
    const { w, h } = stage; const D = h / 2 / Math.tan(camera.fov * Math.PI / 360); camera.near = D * .12; camera.far = D * 3; camera.position.set(0, 0, D); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
    fx.size(); if (stage.ready) { plan(); st.first = true; }
  };
  stand = $(`.stand[href*="${ABC}"][href$="size=5"]`); stage.ready = true; stage.resized();
  new ResizeObserver(() => { plan(); stage.kick(); }).observe($('main'));
  stage.draw = () => fx.draw();

  /* The first scene is a small game: pull the pin, aim, put it out */
  const btn = $('.hero-do'), say = $('.hero-say'), title = $('h1', hero), s = { pin: true, w: 0, charge: 1, lever: 0, spray: false, auto: false, down: false };
  const lines = { pin: [T('Pull the pin'), T('This one works. Go on.')], go: [T('Hold to spray'), T('Point at the flames, hold, and sweep from side to side.')], out: [T('Light it again'), T('Out. That is what the first minute is for.')], empty: [T('Recharge it'), T('Empty. In real life, this is when you leave.')] };
  let mode = 'pin'; const set = m => { mode = m; $('span', btn).textContent = lines[m][0]; say.textContent = lines[m][1]; hero.dataset.mode = m; stage.kick(); };
  const aimTo = { x: 0, y: 0 }, hand = { x: 0, y: 0 }, inHero = () => scrollY < H * .55, html = document.documentElement;
  const base = () => fl + fh * .12, middle = () => (zone[0] + zone[1]) / 2, aimAtFire = t => { aimTo.x = zone[0] + (zone[1] - zone[0]) * (.5 + .46 * Math.sin(t * 1.5)); aimTo.y = base(); };
  const pull = () => { if (!s.pin) return; s.pin = false; s.fall = { t: 0 }; sound.click(2600, .05); if (inHero()) set('go'); };
  const again = () => { want.fill(1); s.charge = 1; set('go'); title.classList.remove('calm'); };
  const spray = () => { if (!s.down || s.spray) return; s.spray = true; sound.click(900, .03, .06); sound.spray(true); btn.classList.toggle('down', inHero()); stage.kick(); };
  // One press does the whole thing: the pin comes out, and if you are still holding, it sprays wherever you point.
  const press = auto => {
    s.down = true; s.auto = auto; html.classList.add('spraying'); clearTimeout(s.wait);
    if (inHero()) { if (mode === 'out' || mode === 'empty') return again(); if (mode === 'pin') { pull(); s.wait = setTimeout(spray, 240); return; } } else { if (s.pin) pull(); s.charge = Math.max(s.charge, .6); }
    spray();
  };
  const release = () => { clearTimeout(s.wait); s.down = false; s.slide = null; html.classList.remove('spraying'); if (!s.spray) return; s.spray = false; sound.spray(false); btn.classList.remove('down'); };
  const steer = x => { const r = zone[1] - zone[0]; aimTo.x = clamp(x, zone[0] - r * .3, zone[1] + r * .3); aimTo.y = base(); };
  // On the button, sliding your hand or finger left and right moves the nozzle. With a keyboard, the arrows do.
  btn.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); btn.focus({ preventScroll: true }); btn.setPointerCapture?.(e.pointerId); steer(middle()); s.slide = { x: e.clientX, at: aimTo.x }; press(false); });
  btn.addEventListener('pointermove', e => { if (s.slide) { steer(s.slide.at + (e.clientX - s.slide.x) * 1.5); stage.kick(); } });
  btn.addEventListener('contextmenu', e => e.preventDefault());
  btn.addEventListener('keydown', e => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(true); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); if (s.auto) { s.auto = false; } steer(aimTo.x + (e.key === 'ArrowLeft' ? -1 : 1) * (zone[1] - zone[0]) * .14); stage.kick(); }
  });
  btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') release(); }); btn.addEventListener('blur', release);
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { release(); st.held = false; });

  /* Hands on the page */
  const spot = e => [e.clientX, stage.h - e.clientY], onIt = (a, b) => { const c = [st.x + W / 2, st.y + stage.h / 2], hw = x.width * st.s * .55; return Math.abs(a - c[0]) < hw && b > c[1] - st.ay * st.s && b < c[1] + (x.height - st.ay) * st.s; };
  const onFire = (a, b) => a > zone[0] - 30 && a < zone[1] + 30 && b > fl - 30 && b < fl + fh * 1.3;
  addEventListener('pointermove', e => { const [a, b] = spot(e); if (e.pointerType === 'mouse' || s.spray) { st.px = a / W - .5; st.py = b / stage.h - .5; } if (st.held) { st.vy = (e.clientX - st.hx) * .009; st.ry += st.vy; st.hx = e.clientX; } if (!s.auto && !s.slide && !s.pin) { if (inHero() && !s.down && (b > stage.h * .55 || a > st.x + W / 2 - x.width * st.s * .4)) steer(middle()); else { aimTo.x = a; aimTo.y = b; } } stage.kick(); }, { passive: true });
  $('main').addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('a,button,input,label,select')) return; const [a, b] = spot(e), h = inHero() && hero.contains(e.target); if (!h && e.target.closest('h1,h2,h3,p,li,ol,.stand')) return;
    if (e.target.closest('.apart')) { st.held = true; st.hx = e.clientX; stage.kick(); return; }
    const go = () => { aimTo.x = a; aimTo.y = b; if (h && onIt(a, b)) steer(middle()); press(false); };
    // A finger has to rest for a moment first, so that swiping past still scrolls the page.
    if (e.pointerType !== 'mouse') { if (h && (onIt(a, b) || onFire(a, b))) s.wait = setTimeout(go, 140); return; }
    e.preventDefault(); go();
  });
  $('main').addEventListener('mousedown', e => { if (s.down) e.preventDefault(); });
  hero.addEventListener('touchmove', e => { if (s.down && e.cancelable) e.preventDefault(); }, { passive: false });
  for (const n of ['selectstart', 'dragstart', 'contextmenu']) $('main').addEventListener(n, e => { if (s.down) e.preventDefault(); });
  let sy = scrollY; addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; if (d && !s.down) clearTimeout(s.wait); P.forEach(p => { if (p.l > 0) p.y += d; }); stage.kick(); }, { passive: true });

  /* Things the page itself does as it scrolls */
  const stands = $('.stands'), apartOl = () => $$('.apart-steps:not([hidden]) li'), cal = $$('.cal li'), nav = $('.burn-nav'), navA = $$('a', nav), burns = ['burn-a', 'burn-b', 'burn-c', 'burn-e']; let stepI = -1, calI = -1, out = null;
  const one = (els, i) => els.forEach((e, j) => e.classList.toggle('on', j === i));
  const night = (y, now) => { // The lights flicker, then go.
    const dark = y > at.try[0] + H * .06; st.gone = y > at.try[1] + H * .5; if (dark === out) return; out = dark; clearTimeout(st.fk);
    const put = v => { st.off = v; S.try.classList.toggle('out', v); under(); edges.refresh(); stage.kick(); };
    if (now || !dark || y > at.try[0] + H * .5) return put(dark); if (sound.awake) sound.click(240, .09, .1); const f = [[60, true], [90, false], [150, true], [230, false], [70, true]]; let i = 0; const go = () => { put(f[i][1]); if (++i < f.length) st.fk = setTimeout(go, f[i][0]); }; go();
  };
  const page = y => {
    for (const k of ['burn-a', 'burn-b', 'burn-c', 'burn-e', 'apart', 'range']) { const [a, b] = at[k]; if (y > a - H * 1.1 && y < b + H * 1.1) S[k].style.setProperty('--p', k === 'apart' ? clamp((y - a) / ((b - a) * .2)).toFixed(3) : clamp((y - a + H) / (b - a + 2 * H)).toFixed(3)); }
    { const [a, b] = at.range; if (y > a - H * 1.2 && y < b + H * 1.2) stands.style.transform = `translate3d(${-(at.span - W) * clamp((y - a) / (b - a))}px,0,0)`; }
    { const [a, b] = at.apart, q = clamp((y - a) / (b - a)) * 3.999, i = Math.min(3, Math.floor(q) + (q % 1 > .8 ? 1 : 0)); if (i !== stepI || !apartOl()[i].classList.contains('on')) one(apartOl(), stepI = i); }
    { const [a, b] = at.dates, q = clamp((y - a) / (b - a)) * 3.999, i = Math.min(3, Math.floor(q) + (q % 1 > .8 ? 1 : 0)); if (i !== calI) one(cal, calI = i); }
    const near = H * (slim ? .14 : .5), bi = burns.findIndex(k => y > at[k][0] - near && y < at[k][1] + near); nav.classList.toggle('show', bi >= 0); if (bi !== nav.i) { nav.i = bi; one(navA, bi); }
    night(y, st.first);
  };
  navA.forEach((a, i) => { a.onclick = e => { e.preventDefault(); scrollTo({ top: (at[burns[i]][0] + at[burns[i]][1]) / 2, behavior: 'smooth' }); }; });
  $$('input[name=apart]').forEach(i => { i.onchange = () => { kind = i.value; $$('.apart-steps').forEach(o => { o.hidden = o.dataset.kind !== kind; }); stepI = -1; plan(); burst(26); stage.kick(); }; });
  const burst = n => { const cx = st.x + W / 2, cy = st.y + stage.h / 2 + (x.height * .5 - st.ay) * st.s, r = x.height * st.s; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = r * (.3 + Math.random() * .9); puff(cx + Math.cos(a) * r * .1, cy + (Math.random() - .5) * r * .8, Math.cos(a) * v, Math.sin(a) * v * .6, r * .1, r * (.16 + Math.random() * .2), .6 + Math.random() * .7); } };

  const v = new THREE.Vector3(), q4 = new THREE.Quaternion(), toScreen = q => { v.copy(q).applyMatrix4(x.root.matrixWorld).project(camera); return [(v.x + 1) / 2 * W, (v.y + 1) / 2 * stage.h]; };
  const lerp = (a, b, f) => a + (b - a) * f;

  stage.frame = (dt, t) => {
    const y = scrollY, heroR = rect(hero); page(y);
    { const q = at.quick, r = rect(slotOf('quick')), vis = slim ? +(r.top < stage.h && r.bottom > 0) : ease(clamp(1 - Math.max(0, q[0] - y) / (H * .75))) * ease(clamp(1 - Math.max(0, y - q[1]) / (H * .7))); floor3.pose(r, W, stage.h, clamp((y - q[0] + H) / (q[1] - q[0] + 2 * H)), vis); floor3.st.rot = damp(floor3.st.rot, st.px * .3, 4, dt); }
    const slabBusy = floor3.g.visible && floor3.frame(dt);
    let i = K.length - 1; while (i > 0 && K[i].y > y) i--; let a = K[i], b = K[Math.min(K.length - 1, i + 1)], f0 = clamp((y - a.y) / Math.max(1, b.y - a.y)), fresh = st.first;
    // On an upright screen each scene brings its own extinguisher in and takes it away again, exactly as the page moves, so it never crosses the words.
    // Two can be in the window at once: the one being worked with, and a plain twin for the scene that is coming or going.
    let gone = 0; if (slim) {
      if (a.slot !== b.slot) { const k = b.hide ? a : a.hide ? b : f0 > .5 ? b : a, other = k === a ? b : a; twin(other.hide ? null : other); a = b = k; f0 = 0; } else twin(null);
      if (st.k !== a.slot) { st.k = a.slot; fresh = true; } gone = a.hide ? stage.h * 3 : drift(a);
    }
    const swap = a.id !== b.id || a.size !== b.size, far = a.slot !== b.slot, f = ease(far ? clamp((f0 - .06) / .88) : f0);
    const now = f0 > .5 ? b : a, m = get(now.id, now.size); if (m !== x) { x.root.visible = false; x.setLever(0); if (!fresh) burst(20); x = m; x.root.visible = true; x.rested = false; }
    const A = poseOf(a), B = poseOf(b), g = (k, n = 9) => { st[k] = fresh ? A[k] + (B[k] - A[k]) * f : damp(st[k], lerp(A[k], B[k], f), n, dt); }, kk = lerp(a.k, b.k, f);
    // On the way it swoops a little towards you, and leans into the turn.
    const mid = far ? Math.sin(Math.PI * f) : 0, sw = lerp(Math.log(A.s), Math.log(B.s), f) + mid * .16; st.ls = fresh ? sw : damp(st.ls, sw, kk, dt); st.s = Math.exp(st.ls);
    const ox = st.x; g('x', kk); g('y', kk); g('z', kk); g('ax'); g('az'); if (fresh || swap) st.ay = now === a ? A.ay : B.ay; else g('ay', kk);
    for (const k of ['yaw', 'roll', 'tilt', 'ex', 'xr', 'pr', 'sh', 'bare']) { const to = lerp(a[k], b[k], f); st[k] = fresh ? to : damp(st[k], to, k === 'yaw' ? 11 : 8, dt); }
    if (fresh) st.lean = 0; else st.lean = damp(st.lean || 0, clamp((st.x - ox) / Math.max(dt, .004) / W * -.16, -.4, .4), 7, dt);
    if (!st.held) { st.ry += st.vy * (now.free ? 60 * dt : 0); st.vy *= Math.exp(-4 * dt); st.ry = damp(st.ry, 0, now.free ? .7 : 5, dt); }
    const calm = now.eye ? .5 : 1; rig.position.set(st.x, st.y - gone, st.z); rig.scale.setScalar(st.s * (slim ? near(now, gone) : 1)); st.mx = damp(st.mx || 0, st.px, 5, dt); st.my = damp(st.my || 0, st.py, 5, dt);
    rig.rotation.set(st.tilt - st.my * .12 * calm, st.yaw + spin(gone) + st.ry + st.mx * (s.spray ? .15 : .5) * calm, st.roll + st.lean - s.lever * .03); x.root.position.set(-st.ax + (s.spray ? Math.sin(t * 70) * .006 : 0), -st.ay, -st.az); sh.position.y = -st.ay + .004; sh.material.opacity = Math.max(0, st.sh * (1 - mid * 1.6)); sh.visible = sh.material.opacity > .01;
    x.explode(st.ex < .002 ? 0 : st.ex); if (st.bare > .002 && x.parts.hose) x.parts.hose.position.x -= st.bare * 5; x.xray(st.xr < .004 ? 0 : st.xr);

    // Light: day, night, and a torch that follows the pointer when the power goes.
    st.dark = damp(st.dark, st.off && !st.gone ? 1 : 0, st.gone ? 5 : 16, dt); scene.environmentIntensity = (1 - stage.n * .3) * (1 - st.dark * .82); stage.key.intensity = (1.6 - stage.n * .7) * (1 - st.dark * .92); torch.intensity = st.dark * 3.4; torch.position.set(st.mx * W, st.my * stage.h, stage.h * .7);
    if (st.dark > .01) { S.try.style.setProperty('--fx', (st.mx + .5) * 100 + '%'); S.try.style.setProperty('--fy', (.5 - st.my) * 100 + '%'); }

    // The fire in the first scene
    const heroOn = heroR.bottom > 0; let fires = false; if (heroOn) {
      const r = rect(slotOf('hero')); fl = stage.h - r.bottom; zone = slim ? [-W * .06, W * .5] : [W * .455, r.left + r.width * .1]; fh = slim ? H * .2 : H * .3; fx.place(zone[0], zone[1], fl, fh);
      let sum = 0; for (let c = 0; c < COLS; c++) { heat[c] = damp(heat[c], want[c], want[c] > heat[c] ? 2.2 : 7, dt); sum += want[c]; if (want[c] > .04 && mode !== 'out' && !s.spray) want[c] = Math.min(1, want[c] + dt * .05); }
      fires = heat.some(z => z > .02) || want.some(z => z > .04); if (mode === 'go' && sum < 1.8) { want.fill(0); release(); set('out'); title.classList.add('calm'); }
    }
    fx.lit = heroOn && fires; fx.day(t, 1 - stage.n, st.dark < .5 ? 1 - stage.n : 0);
    if (s.spray) { s.charge -= dt / (inHero() ? 13 : 30); if (s.auto) { if (inHero()) aimAtFire(t); else { aimTo.x = W * .5 + W * .3 * Math.sin(t * 1.4) - (st.x > 0 ? W * .2 : 0); aimTo.y = stage.h * .2; } } if (s.charge <= 0) { s.charge = 0; release(); if (inHero()) set('empty'); } }
    hand.x = damp(hand.x, aimTo.x, 9, dt); hand.y = damp(hand.y, aimTo.y, 9, dt);

    // Lift the nozzle and point it at the hand.
    const armed = s.spray || (inHero() && !s.pin && mode !== 'out'); s.w = damp(s.w, armed ? 1 : 0, armed && !inHero() ? 14 : 5, dt); s.lever = damp(s.lever, s.spray ? 1 : 0, 22, dt); x.setLever(s.lever); x.setPressure(Math.min(st.pr, inHero() ? s.charge : 1)); rig.updateMatrixWorld(true);
    let from, dx, dy;
    if (s.w > .002) {
      if (x.aim) {
        const p = new THREE.Vector3(-x.R - 1.35, x.H * .74, 1.1), [ax, ay] = toScreen(p); const [ux, uy] = fx.reach(agent(), hand.x - ax, hand.y - ay); let an = Math.atan2(uy, ux); if (an < 0) an += TAU; an = clamp(an, Math.PI * .52, Math.PI * (slim && inHero() ? 1.3 : 1.5));
        if (!x.home) x.home = p.clone(); x.aim(p, new THREE.Vector3(Math.cos(an), Math.sin(an), .12).applyQuaternion(q4.copy(rig.quaternion).invert()), s.w); x.rested = false; const mz = x.muzzle(); from = toScreen(mz.at); const to = toScreen(mz.at.clone().add(mz.dir)), l = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1; dx = (to[0] - from[0]) / l; dy = (to[1] - from[1]) / l;
      } else { from = toScreen(x.muzzle().at); const l = Math.hypot(hand.x - from[0], hand.y - from[1]) || 1; dx = (hand.x - from[0]) / l; dy = (hand.y - from[1]) / l; }
    } else if (x.settle && !x.rested) { x.settle(); x.rested = true; }
    if (s.fall) { const p = get(ABC, 5).parts.pin, z = s.fall; z.t += dt; p.position.set(.2 + z.t * 1.6, .84 + z.t * 1.4 - z.t * z.t * 9, .02 + z.t * 3); p.rotation.set(z.t * 7, z.t * 4, 0); if (z.t > 1.3) { p.visible = false; s.fall = null; } }

    if (s.spray && s.w > .6 && from) { const k = 1240 * clamp(W / 1200, .55, 1.25), fade = .55 + .45 * Math.min(1, s.charge * 5); if (inHero()) { const [ux, uy] = fx.reach(agent(), hand.x - from[0], hand.y - from[1]), l = Math.hypot(ux, uy) || 1; dx = ux / l; dy = uy / l; fx.power = .95; fx.jet(agent(), dt, from[0], from[1], dx, dy, Math.max(.5, l / k) * fade); } else fx.jet(agent(), dt, from[0], from[1], dx, dy, fade); }
    fx.step(dt, heroOn && heroR.bottom > stage.h * .6 ? fl : -200, (px, py) => edges.hit(px, stage.h - py, dt * 1.6)); const live = fx.live;

    const tx = lerp(A.x, B.x, f), ty = lerp(A.y, B.y, f), rest = Math.abs(tx - st.x) + Math.abs(ty - st.y) < .3 && Math.abs(sw - st.ls) < .001 && Math.abs(st.mx - st.px) + Math.abs(st.my - st.py) < .002 && Math.abs(lerp(a.yaw, b.yaw, f) - st.yaw) + Math.abs(st.ry) + Math.abs(lerp(a.pr, b.pr, f) - st.pr) < .002 && Math.abs(lerp(a.ex, b.ex, f) - st.ex) + Math.abs(lerp(a.xr, b.xr, f) - st.xr) < .003; st.first = false;
    if (rest && !fires && !live && !s.spray && !s.fall && s.w < .01 && !slabBusy && !st.held && Math.abs(st.dark - (st.off && !st.gone ? 1 : 0)) < .01) return false;
  };
  const area = $('#q-area'), count = () => { floor3.set(+area.value, +$('.quick-n').textContent); stage.kick(); }; addEventListener('count', count); count();
  // Everything the first scene can show is made ready before the picture is swapped for the real thing, so nothing stalls once it moves.
  const { renderer } = stage, ready = async o => { await renderer.compileAsync(scene, camera).catch(() => { }); o.traverse(q => { for (const k of ['map', 'alphaMap', 'roughnessMap', 'normalMap', 'bumpMap']) { const t = q.material?.[k]; if (t?.image) renderer.initTexture(t); } }); };
  set('pin'); btn.hidden = false; aimTo.x = hand.x = W * .55; aimTo.y = hand.y = H * .3; const abc = x, inner = ['agent', 'tube'].map(k => abc.parts[k]).filter(Boolean); inner.forEach(o => { o.visible = true; }); await ready(abc.root); await renderer.compileAsync(fx.back, fx.flat).catch(() => { }); await renderer.compileAsync(fx.front, fx.flat).catch(() => { });
  renderer.render(scene, camera); inner.forEach(o => { o.visible = false; }); stage.frame(.016, 0); fx.live = true; stage.draw(); stage.kick(); requestAnimationFrame(() => document.documentElement.classList.add('filming'));
  // The others follow straight away, one at a time, with room for the page to breathe in between.
  const rest = ms => new Promise(r => { setTimeout(r, ms); });
  for (const n of [['water-stored-pressure', 9], ['mechanical-foam', 9], ['dry-powder-cartridge', 10]]) { await rest(50); const m = get(...n); if (m !== x) m.root.position.y = 1e4; m.root.visible = true; for (const k of ['agent', 'tube', 'gas']) if (m.parts[k]) m.parts[k].visible = true; await ready(m.root); if (m !== x) { m.root.position.y = 0; renderer.render(scene, camera); m.root.visible = false; stage.draw(); /* Drawn once and drawn over at once: the graphics card only finishes its work the first time it draws. */ } }
  { await rest(50); const o = floor3.g, was = o.visible; o.visible = true; await ready(o); o.visible = was; stage.kick(); }
}
