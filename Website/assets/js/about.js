// Four trades, shown on the real thing: its parts, its filling, its gauge, and the sizes that go out of the door.
import { $, $$ } from './site.js';
const box = $('.ab-stage'), items = $$('.trades li'); let now = 'make', kick = () => { };
const pick = k => { now = k; items.forEach(l => { const b = $('button', l), on = b.dataset.do === k; l.classList.toggle('on', on); box.classList.toggle('close', now === 'serve'); b.setAttribute('aria-pressed', on); }); kick(); };
items.forEach(l => { $('button', l).onclick = () => pick($('button', l).dataset.do); });

async function start({ THREE, make, Stage, fonts, damp, clamp, shadow, turntable }) {
  await fonts();
  const canvas = document.createElement('canvas'); box.append(canvas);
  const stage = new Stage(canvas), { scene, camera } = stage, rig = new THREE.Group(), x = make('abc-stored-pressure', 5), sh = shadow(4.4, 2.4); rig.add(x.root); scene.add(rig, sh);
  x.root.updateMatrixWorld(true); const eye = x.head.needle.getWorldPosition(new THREE.Vector3()), side = [], agent = x.parts.agent.children[0];
  // What each trade looks like: apart, see-through, powder level, gauge, how tall a view, the height it looks at, and the other sizes beside it.
  const LOOK = {
    make: { ex: 1, xr: 0, lv: 1, pr: 1, tall: 9.4, y: 3.1, sd: 0, ry: -.3 }, fill: { ex: 0, xr: 1, lv: 1, pr: 1, tall: 6.4, y: 2.75, sd: 0, ry: .1 },
    serve: { ex: 0, xr: 0, lv: 1, pr: 1, tall: 3.1, y: eye.y - .1, sd: 0, ry: 0 }, send: { ex: 0, xr: 0, lv: 1, pr: 1, tall: 7.2, y: 2.5, sd: 1, ry: -.12 },
  };
  const s = { ...LOOK.make, ex: 0, tall: 6.4, y: 2.75 }, st = { ry: 0, rx: 0, vy: 0, held: false }; let last = now;
  turntable(box, st, () => stage.kick());
  stage.frame = dt => {
    if (now !== last) { last = now; st.ry = ((st.ry + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; if (now === 'fill') s.lv = .02; if (now === 'serve') s.pr = 0; }
    const L = LOOK[now]; for (const k in L) s[k] = damp(s[k], L[k], k === 'lv' || k === 'pr' ? 1.5 : 4.5, dt);
    if (!st.held) { st.ry += st.vy; st.vy *= Math.exp(-3.2 * dt); st.ry = damp(st.ry, 0, now === 'serve' ? 2 : .35, dt); }
    x.explode(s.ex < .003 ? 0 : s.ex); x.xray(s.xr < .004 ? 0 : s.xr); agent.scale.y = Math.max(.02, s.lv); x.setPressure(s.pr); rig.rotation.y = s.ry + st.ry;
    const wide = Math.max(s.tall, (s.sd > .02 ? 9.3 * s.sd : now === 'serve' ? 3 : 5.4) / camera.aspect), D = wide / 2 / Math.tan(camera.fov * Math.PI / 360), cx = clamp((5 - s.tall) / 2) * .12 + s.sd * .28;
    camera.position.set(cx, s.y + D * .06, D); camera.lookAt(cx, s.y, 0); sh.material.opacity = clamp(1 - s.ex * 1.4) * clamp((s.tall - 2) / 3);
    for (const [m, to, sw] of side) { const f = s.sd; m.root.visible = sw.visible = f > .02; m.root.position.set(to * (.45 + .55 * f), 0, -2.4 * (1 - f) - .4); m.root.scale.setScalar(Math.max(.001, f)); m.root.rotation.y = s.ry; sw.position.x = m.root.position.x; sw.position.z = m.root.position.z; sw.material.opacity = f; }
    return Object.keys(L).some(k => Math.abs(s[k] - L[k]) > .003) || st.held || Math.abs(st.vy) > .0005 || Math.abs(st.ry) > .004 ? undefined : false;
  };
  x.parts.agent.visible = x.parts.tube.visible = true; await stage.renderer.compileAsync(scene, camera).catch(() => { });
  stage.frame(.016); stage.draw(); box.classList.add('ready'); kick = () => stage.kick(); kick();
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 500);
  for (const [size, to] of [[2, -2.5], [10, 2.7]]) idle(() => { const m = make('abc-stored-pressure', size), w = shadow(m.R * 5.4, m.R * 3); m.root.visible = w.visible = false; scene.add(m.root, w); side.push([m, to, w]); kick(); });
}
if (document.documentElement.classList.contains('film-ok')) import('./3d/stage.js').then(start).catch(e => { console.error(e); box.classList.remove('ready'); });
