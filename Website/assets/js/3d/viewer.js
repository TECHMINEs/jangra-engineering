// The 3D view on each product page.
import { THREE, make, Stage, fonts, damp, shadow, turntable } from './stage.js';
import { sound, still } from '../site.js';

export async function viewer(box, id, size) {
  await fonts();
  const stage = new Stage(box.querySelector('canvas')), { scene, camera } = stage, rig = new THREE.Group(), made = {}; scene.add(rig);
  const st = { ry: 0, rx: .06, vy: 0, ex: 0, xr: 0, wantEx: 0, wantXr: 0, lever: 0, squeeze: 0, d: 0, y: 0, seen: 0 }; let x, sh;
  const base = id.includes('trolley') ? -.42 : -.12;
  const api = { state: st, has: { apart: id !== 'co2-cartridges', lever: id !== 'co2-cartridges' },
    size(s) { if (x) x.root.visible = false; x = made[s] ||= make(id, s); if (!x.root.parent) rig.add(x.root); x.root.visible = true; if (sh) rig.remove(sh); const b = new THREE.Box3().setFromObject(x.root), z = b.getSize(new THREE.Vector3()); api.z = z; api.c = b.getCenter(new THREE.Vector3()); sh = shadow(Math.max(2.2, x.R * 5.6), Math.max(1.4, x.R * 3.4)); rig.add(sh); if (!st.d) aim(1); if (!still && !st.touched) st.ry = -2.6; stage.kick(); },
    apart(v) { st.wantEx = +v; stage.kick(); }, xray(v) { st.wantXr = +v; stage.kick(); },
    squeeze(v) { st.squeeze = +v; sound.click(v ? 900 : 1300, .03, .08); stage.kick(); } };
  const goal = () => { const t = st.wantEx, h = Math.max(api.z.y * (1 + .62 * t), api.z.x * 1.12 * (1 + .5 * t) / camera.aspect) * 1.24; return [h / 2 / Math.tan(camera.fov * Math.PI / 360) + api.z.z / 2, api.c.y * (1 + .16 * t) - h * .035]; };
  const aim = k => { const [d, y] = goal(); st.d += (d - st.d) * k; st.y += (y - st.y) * k; };
  turntable(box, st, () => stage.kick()); api.size(size); stage.resized = () => aim(1); aim(1);
  stage.frame = dt => {
    if (!st.held) { st.ry += st.vy; st.vy *= Math.exp(-3.2 * dt); if (!st.touched) st.ry = damp(st.ry, 0, 2.6, dt); }
    const [d, y] = goal(); st.d = damp(st.d, d, 6, dt); st.y = damp(st.y, y, 6, dt); st.ex = damp(st.ex, st.wantEx, 6, dt); st.xr = damp(st.xr, st.wantXr, 7, dt); st.lever = damp(st.lever, st.squeeze, 20, dt);
    x.explode(st.ex); x.xray?.(st.xr); x.setLever(st.lever); rig.rotation.y = base + st.ry; sh.material.opacity = Math.max(0, 1 - st.ex * 1.4);
    const e = .05 + st.rx; camera.position.set(0, st.y + st.d * Math.sin(e), st.d * Math.cos(e)); camera.lookAt(0, st.y, 0);
    const busy = st.held || Math.abs(st.vy) > .0004 || (!st.touched && Math.abs(st.ry) > .002) || Math.abs(st.ex - st.wantEx) + Math.abs(st.xr - st.wantXr) + Math.abs(st.lever - st.squeeze) + Math.abs(st.d - d) * .1 > .002;
    st.seen = busy ? 0 : st.seen + 1; return st.seen < 8;
  };
  box.classList.add('ready'); return api;
}
