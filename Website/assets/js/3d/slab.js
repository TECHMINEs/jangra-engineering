// A floor seen from above. It grows with the area, and extinguishers drop onto it.
import { THREE, damp } from './stage.js';
export function slab(scene) {
  const g = new THREE.Group(), turn = new THREE.Group(); g.add(turn); scene.add(g); g.visible = false;
  const std = (c, r = .6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const base = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), std(0xffffff, .8)), wallM = std(0xdfe6ee, .8), walls = new THREE.Group(); turn.add(base, walls);
  const wall = (x, z, w, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), wallM); m.userData = { x, z, w, d }; walls.add(m); };
  wall(-.5, 0, 0, 1); wall(0, -.5, 1, 0); wall(-.18, -.34, 0, .32); wall(-.36, -.02, .28, 0); wall(.2, -.36, 0, .28); wall(.37, -.02, .26, 0); wall(-.18, .3, 0, .22);
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xa9bdd8 })); turn.add(lines);
  const N = 60, part = (geo, c, r) => { const m = new THREE.InstancedMesh(geo, std(c, r), N); m.frustumCulled = false; turn.add(m); return m; };
  const body = new THREE.LatheGeometry([[0, 0], [.17, 0], [.18, .02], [.18, .62], [.15, .72], [.06, .78]].map(p => new THREE.Vector2(...p)), 24);
  const band = new THREE.CylinderGeometry(.184, .184, .24, 24, 1, true); band.translate(0, .3, 0); const top = new THREE.BoxGeometry(.3, .06, .08); top.translate(.04, .9, 0); const cap = new THREE.CylinderGeometry(.06, .07, .14, 12); cap.translate(0, .82, 0);
  const minis = [part(body, 0xe0200f, .25), part(band, 0xffde00, .5), part(top, 0x14120f, .5), part(cap, 0x14120f, .5)];
  const ring = new THREE.InstancedMesh(new THREE.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffb300, transparent: true, opacity: .9 }), N); ring.frustumCulled = false; turn.add(ring);
  const st = { side: 6, want: 6, n: 0, cells: 5, drop: new Float32Array(N).fill(9), v: new Float32Array(N), in: 0, rot: 0, size: 1.5 }, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), SC = new THREE.Vector3();
  // Along the walls, evenly spread.
  const spot = (i, n, s, out) => { const q = ((i + .5) / n + .07) % 1 * 4, k = Math.floor(q), f = (q - k - .5) * .86, e = .43; return out.set((k === 0 ? f : k === 1 ? e : k === 2 ? -f : -e) * s, 0, (k === 0 ? -e : k === 1 ? f : k === 2 ? e : -f) * s); };
  return {
    g, st,
    set(area, n) { const was = st.n; st.want = 4.4 + 5.4 * Math.sqrt(area / 3000); st.cells = Math.sqrt(area) / 5; st.n = Math.min(N, n); st.size = Math.max(.92, 1.75 - n * .03); for (let i = was; i < st.n; i++) { st.drop[i] = 5 + (i - was) * .8; st.v[i] = 0; } },
    pose(rect, w, h, p, vis) { const px = Math.min(rect.width / 12.6, rect.height / 9.4) * (.4 + .6 * vis); g.visible = vis > .01; g.position.set(rect.left + rect.width / 2 - w / 2, h / 2 - rect.top - rect.height * .56, 0); g.scale.setScalar(px); g.rotation.set(.66, 0, 0); turn.rotation.y = .72 + (p - .5) * .7 + st.rot; g.updateMatrixWorld(true); this.px = px; },
    // Where the first one stands, so the real extinguisher can land there.
    first() { spot(0, st.n, st.side, P); return { p: turn.localToWorld(P.clone()), s: st.size * this.px }; },
    frame(dt) {
      st.side = damp(st.side, st.want, 7, dt); const s = st.side; base.scale.set(s, .4, s); base.position.y = -.2;
      walls.children.forEach(m => { const u = m.userData; m.scale.set(Math.max(.1, u.w * s), .62, Math.max(.1, u.d * s)); m.position.set(u.x * s, .31, u.z * s); });
      if (Math.abs(st.cells - st.drawn) > .001 || Math.abs(st.at - s) > .004 || !st.drawn) { st.drawn = st.cells; st.at = s; const a = [], c = s / st.cells; for (let v = -s / 2 + c; v < s / 2; v += c) a.push(v, .01, -s / 2, v, .01, s / 2, -s / 2, .01, v, s / 2, .01, v); lines.geometry.dispose(); lines.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
      let busy = Math.abs(st.side - st.want) > .003;
      for (let i = 0; i < N; i++) {
        if (st.drop[i] > 0 && i < st.n) { st.v[i] -= 34 * dt; st.drop[i] += st.v[i] * dt; busy = true; if (st.drop[i] <= 0) { st.drop[i] = 0; if (st.v[i] < -4) { st.v[i] *= -.32; st.drop[i] = .001; } else st.v[i] = 0; } }
        spot(i, st.n, s, P); const on = i < st.n, k = on ? st.size : 0, d = st.drop[i]; SC.setScalar(i || st.whole ? k : 0); P.y = d; M.compose(P, Q.identity(), SC); minis.forEach(m => m.setMatrixAt(i, M)); P.y = .02; const r = on ? Math.max(0, 1 - d / 5) * st.size * .42 : 0; SC.setScalar(r); M.compose(P, Q, SC); ring.setMatrixAt(i, M);
      }
      minis.forEach(m => { m.instanceMatrix.needsUpdate = true; }); ring.instanceMatrix.needsUpdate = true; return busy;
    },
  };
}
