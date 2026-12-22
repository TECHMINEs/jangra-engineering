// Put one together, the way the works does: powder, valve, gas, hose. Every step waits for your hand.
import { pictures } from './picto.js';
import { $, $$, T, sound, still, product, picOf } from './site.js';
pictures($('.four'), ['make', 'fill', 'serve', 'send']);
const box = $('.ab-stage'), kit = $('.ab-kit'), btn = $('.ab-do'), say = $('.ab-say'), num = $('.ab-n'), marks = $$('.ab-p i');

async function start({ THREE, make, Stage, fonts, damp, clamp, shadow, turntable }) {
  await fonts();
  const stage = new Stage($('canvas', box)), { scene, camera } = stage, rig = new THREE.Group(), x = make('abc-stored-pressure', 5), sh = shadow(4.4, 2.4), P = x.parts, H = x.H; rig.add(x.root); scene.add(rig, sh);
  x.root.updateMatrixWorld(true); const eye = x.head.needle.getWorldPosition(new THREE.Vector3()), agent = P.agent.children[0];
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xc9ccd0, metalness: 1, roughness: .28, side: THREE.DoubleSide }), funnel = new THREE.Mesh(new THREE.LatheGeometry([[.17, -.5], [.19, .12], [.92, .95], [.96, .95], [.96, 1.02]].map(p => new THREE.Vector2(...p)), 48), metal); rig.add(funnel);
  const pour = new THREE.Mesh(new THREE.CylinderGeometry(.1, .15, 1, 20, 1).translate(0, -.5, 0), new THREE.MeshPhysicalMaterial({ color: 0xf3e9c6, roughness: 1 })); rig.add(pour);

  // For each step: the view (how much fits in the window, the height it looks at) and how clear the shell is.
  const LOOK = [{ tall: 9.4, y: 3.5, xr: .66 }, { tall: 9, y: 3.4, xr: .66 }, { tall: 3.5, y: eye.y - .35, xr: 0 }, { tall: 6.6, y: 2.85, xr: 0 }, { tall: 6.6, y: 2.85, xr: 0 }];
  const words = [[T('Hold to fill'), T('Five kilos of powder go in first.')], [T('Fit the valve'), T('The valve and its tube screw into the neck.')], [T('Hold to add gas'), T('Nitrogen will push the powder out. Let go when the needle is in the green.')], [T('Fit the hose'), T('Then the hose, the pin and the seal.')], [T('Make another'), T('Done. Drag it to turn it round.')]];
  const s = { step: 0, held: false, kg: 0, gas: 0, clock: 0 }, v = { ...LOOK[0], valve: 1, hose: 1, funnel: 1, shownGas: 0, flow: 0, spin: 0 }, st = { ry: 0, rx: 0, vy: 0, held: false };
  const tell = t => { if (say.textContent !== t) say.textContent = t; };
  const go = n => { s.step = n; $('span', btn).textContent = words[n][0]; tell(words[n][1]); marks.forEach((m, i) => m.classList.toggle('on', i < n)); num.textContent = n === 0 ? '0 kg' : n === 2 ? '0 bar' : ''; stage.kick(); };
  const next = n => { release(); s.busy = true; btn.disabled = true; setTimeout(() => { s.busy = false; btn.disabled = false; if (s.focus) btn.focus({ preventScroll: true }); go(n); }, still ? 0 : 650); };
  const press = () => {
    if (s.busy) return; s.focus = document.activeElement === btn;
    if (s.step === 0 || s.step === 2) { s.held = true; s.drain = false; btn.classList.add('down'); sound.spray(true, s.step ? .8 : .35); }
    else if (s.step === 1) { s.valveIn = true; if (!still) v.spin = -Math.PI * 4; sound.click(420, .08, .12); setTimeout(() => sound.click(1500, .05, .12), 520); next(2); }
    else if (s.step === 3) { s.hoseIn = true; P.pin.visible = true; sound.click(900, .06, .12); if (!still) st.ry -= Math.PI * 2; go(4); }
    else { s.kg = s.gas = 0; s.valveIn = s.hoseIn = false; P.pin.visible = false; go(0); }
    stage.kick();
  };
  const release = () => {
    if (!s.held) return; s.held = false; btn.classList.remove('down'); sound.spray(false); stage.kick();
    if (s.step !== 2 || s.busy) return;
    if (s.gas > .82 && s.gas < 1.2) { sound.click(1800, .06, .12); tell(T('In the green. That one will work.')); next(3); } else if (s.gas <= .82) tell(T('Not enough yet. Hold a little longer.')); else s.drain = true;
  };
  btn.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); btn.setPointerCapture?.(e.pointerId); press(); }); btn.addEventListener('contextmenu', e => e.preventDefault());
  btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } }); btn.addEventListener('keyup', release); btn.addEventListener('blur', release);
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, release);
  turntable(box, st, () => stage.kick());

  const at = (n, t) => { const p = P[n]; if (p?.userData.home) p.position.copy(p.userData.home).addScaledVector(p.userData.ex, t); };
  stage.frame = dt => {
    s.clock += dt; const to = { ...LOOK[s.step], valve: s.valveIn ? 0 : 1, hose: s.hoseIn ? 0 : s.step < 2 ? 1 : s.step === 2 ? 1.5 : .5, funnel: s.step === 0 ? 1 : 0, flow: s.step === 0 && s.held ? 1 : 0, spin: 0 }, quick = still ? 1e3 : 1;
    if (s.step === 0 && s.held) { s.kg = Math.min(5, s.kg + dt * 1.9); num.textContent = `${s.kg.toFixed(1)} kg`; if (s.kg >= 5) { num.textContent = '5 kg'; tell(T('Five kilos exactly.')); next(1); } }
    if (s.step === 2) {
      if (s.held) { s.gas = Math.min(1.9, s.gas + dt * .42); if (s.gas > 1.25) tell(T('Too much. Let go and it will let some out.')); }
      if (s.drain) { s.gas -= dt * .9; if (s.gas <= .55) { s.drain = false; tell(T('Not enough yet. Hold a little longer.')); } }
      num.textContent = `${Math.round(s.gas * 14)} bar`;
    }
    for (const k in to) v[k] = damp(v[k], to[k], (k === 'flow' ? 16 : k === 'valve' || k === 'spin' ? 5.5 : 4.6) * quick, dt); v.shownGas = damp(v.shownGas, s.gas, 14 * quick, dt);
    if (!st.held) { st.ry += st.vy * dt * 60; st.vy *= Math.exp(-3.2 * dt); st.ry = damp(st.ry, 0, (s.step === 2 ? 3 : s.step === 4 ? 1.7 : .8) * quick, dt); }
    x.xray(v.xr < .004 ? 0 : v.xr); at('head', v.valve); at('tube', v.valve); at('hose', v.hose); P.head.rotation.y = v.spin; P.agent.visible = v.xr > .01 && s.kg > .01; P.tube.visible = v.funnel < .5 && (v.xr > .01 || v.valve > .01); box.classList.toggle('close', v.tall < 5.6); agent.scale.y = Math.max(.01, s.kg / 5); x.setPressure(v.shownGas);
    funnel.position.set(0, H + .42 + (1 - v.funnel) * 3.4, 0); funnel.visible = v.funnel > .02; funnel.scale.setScalar(Math.max(.001, Math.min(1, v.funnel * 1.4)));
    const level = .2 + H * .52 * s.kg / 5, from = H + 1.1; pour.visible = v.flow > .03; pour.position.y = from; pour.scale.set(v.flow * (1 + Math.sin(s.clock * 34) * .12), from - level, v.flow * (1 + Math.cos(s.clock * 29) * .12));
    rig.rotation.y = -.12 + st.ry; const wide = Math.max(v.tall, (v.tall < 4.5 ? v.tall : 5.2) / camera.aspect), D = wide / 2 / Math.tan(camera.fov * Math.PI / 360); camera.position.set(-.1, v.y + D * .055, D); camera.lookAt(-.1, v.y, 0); sh.material.opacity = clamp((v.tall - 3) / 3);
    return s.held || s.drain || st.held || Math.abs(st.vy) > .0005 || Math.abs(st.ry) > .003 || Math.abs(v.shownGas - s.gas) > .002 || Object.keys(to).some(k => Math.abs(v[k] - to[k]) > .003) ? undefined : false;
  };
  P.pin.visible = false; P.agent.visible = P.tube.visible = true; await stage.renderer.compileAsync(scene, camera).catch(() => { });
  go(0); stage.frame(.016); stage.draw(); box.classList.add('ready'); kit.hidden = false; stage.kick();
  window.kit = { s }; // For the tests.
}
import('./3d/stage.js').then(start).catch(e => { console.error(e); const p = product('abc-stored-pressure'); box.insertAdjacentHTML('beforeend', `<img class="ab-still" src="${picOf(p, 5, false)}" alt="">`); });
