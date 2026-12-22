// The floor on the home page: it grows with the area, and one extinguisher drops on for each you need.
import { THREE, Stage } from './stage.js';
import { slab } from './slab.js';
export async function count(box) {
  const canvas = document.createElement('canvas'); box.append(canvas); const stage = new Stage(canvas, { fov: 12 }), { scene, camera } = stage, floor = slab(scene);
  stage.resized = () => { const h = stage.h, D = h / 2 / Math.tan(camera.fov * Math.PI / 360); camera.near = D * .12; camera.far = D * 3; camera.position.set(0, 0, D); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); }; stage.resized();
  const st = { rot: 0, vy: 0, held: false, x: 0 };
  box.addEventListener('pointerdown', e => { st.held = true; st.x = e.clientX; stage.kick(); }); addEventListener('pointermove', e => { if (!st.held) return; st.vy = (e.clientX - st.x) * .008; st.rot += st.vy; st.x = e.clientX; stage.kick(); }, { passive: true }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { st.held = false; });
  stage.frame = dt => { if (!st.held) { st.rot += st.vy; st.vy *= Math.exp(-4 * dt); } floor.st.rot = st.rot; floor.pose({ left: 0, top: 0, width: stage.w, height: stage.h }, stage.w, stage.h, .5, 1); const busy = floor.frame(dt); return busy || st.held || Math.abs(st.vy) > .0005 ? undefined : false; };
  floor.g.visible = true; await stage.renderer.compileAsync(scene, camera).catch(() => { });
  return { set(a, n) { floor.set(a, n); stage.kick(); } };
}
