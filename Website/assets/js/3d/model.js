// The Jangra range in 3D. One unit is 100 mm. Sizes follow the firm's listings, shapes follow its photographs.
import * as THREE from '../vendor/three.module.js';
import { wrapLabel, ovalLabel, logo, endUp, gauge, cartridgeLabel } from '../labels.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

/* ---------- materials ---------- */
let M;
function materials() {
  if (M) return M;
  const phys = o => new THREE.MeshPhysicalMaterial(o);
  M = {
    red: phys({ color: 0xc8140a, roughness: .34, clearcoat: 1, clearcoatRoughness: .09 }),
    white: phys({ color: 0xeeeae0, roughness: .4, clearcoat: .8, clearcoatRoughness: .12 }),
    black: phys({ color: 0x17171a, roughness: .42, clearcoat: .35, clearcoatRoughness: .3 }),
    rubber: phys({ color: 0x1a1a1b, roughness: .72, clearcoat: .12, clearcoatRoughness: .6 }),
    chrome: phys({ color: 0xd9dbdd, metalness: 1, roughness: .17 }),
    steel: phys({ color: 0xa9abad, metalness: 1, roughness: .34 }),
    brass: phys({ color: 0xc79a45, metalness: 1, roughness: .28 }),
    green: phys({ color: 0x0d8a43, roughness: .45, clearcoat: .5 }),
    orange: phys({ color: 0xe8501a, roughness: .4, clearcoat: .8, clearcoatRoughness: .15 }),
    yellow: phys({ color: 0xffd400, roughness: .5, clearcoat: .3 }),
    blue: phys({ color: 0x1a56b0, roughness: .4, clearcoat: .6 }),
    powder: phys({ color: 0xf3e9c6, roughness: 1 }),
    water: phys({ color: 0x9fd4ee, roughness: .1, transparent: true, opacity: .55 }),
    glass: phys({ color: 0xffffff, roughness: .04, transparent: true, opacity: .16, clearcoat: 1 }),
    hose: phys({ color: 0x1c1c1d, roughness: .62, clearcoat: .25, clearcoatRoughness: .45 }),
    hoseY: phys({ color: 0xffffff, roughness: .6, clearcoat: .25, clearcoatRoughness: .4 }),
  };
  const rib = document.createElement('canvas'); rib.width = 16; rib.height = 16;
  let g = rib.getContext('2d'); const l = g.createLinearGradient(0, 0, 16, 0);
  l.addColorStop(0, '#444'); l.addColorStop(.5, '#fff'); l.addColorStop(1, '#444'); g.fillStyle = l; g.fillRect(0, 0, 16, 16);
  M.rib = new THREE.CanvasTexture(rib); M.rib.wrapS = M.rib.wrapT = THREE.RepeatWrapping;
  M.hose.bumpMap = M.rib; M.hose.bumpScale = 1.6;
  const band = document.createElement('canvas'); band.width = 64; band.height = 64;
  g = band.getContext('2d'); g.fillStyle = '#1b1b1c'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#d8c600'; g.fillRect(0, 6, 64, 7); g.fillRect(0, 38, 64, 7);
  const bt = new THREE.CanvasTexture(band); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.colorSpace = THREE.SRGBColorSpace; M.hoseY.map = bt;
  return M;
}
const tex = canvas => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; return t; };
const print = (canvas, extra = {}) => new THREE.MeshPhysicalMaterial({ map: tex(canvas), roughness: .42, clearcoat: .7, clearcoatRoughness: .16, transparent: true, alphaTest: .02, polygonOffset: true, polygonOffsetFactor: -2, ...extra });

/* ---------- small builders ---------- */
const mesh = (geo, mat, at, rot) => { const m = new THREE.Mesh(geo, mat); if (at) m.position.copy(at); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; return m; };
const cyl = (r1, r2, h, seg = 48, open) => new THREE.CylinderGeometry(r1, r2, h, seg, 1, !!open);
const lathe = (pts, seg = 96) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg);
const group = (...kids) => { const g = new THREE.Group(); kids.flat().forEach(k => k && g.add(k)); return g; };

// A rounded collar: a short cylinder with softened edges.
const collar = (r, h, b = .03) => lathe([[0, -h / 2], [r - b, -h / 2], [r - b * .3, -h / 2 + b * .3], [r, -h / 2 + b], [r, h / 2 - b], [r - b * .3, h / 2 - b * .3], [r - b, h / 2], [0, h / 2]]);
const knurl = (r, h, n = 36) => {
  const s = new THREE.Shape();
  for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU, q = i % 2 ? r : r * .93; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0); return g;
};
// A flat bar cut to a side profile, like the pressed steel levers.
const plate = (pts, depth, bevel = .02) => {
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); s.splineThru(pts.slice(1).map(p => new THREE.Vector2(...p))); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 40 });
  g.translate(0, 0, -depth / 2); return g;
};
const band = (R, h, y, arc, mat, turn = 0) => { const m = mesh(new THREE.CylinderGeometry(R + .008, R + .008, h, 72, 1, true, -arc / 2, arc), mat, V(0, y)); m.rotation.y = turn; m.castShadow = false; return m; };
const sticker = (R, w, h, y, mat, turn = 0, lift = .004) => band(R + lift, h, y, w / R, mat, turn);

function shell(R, H, neck, { boot = false, dome = .5, foot = true } = {}) {
  const p = [], d = R * dome;
  if (foot) p.push([0, .16], [R * .82, .16], [R * .9, .03], [R * .955, 0], [R * .985, .03], [R * .985, .3], [R * .965, .33], [R * .965, .36], [R, .42]);
  else p.push([0, .02], [R * .9, .02], [R * .97, .05], [R, .13]);
  p.push([R, H - d]);
  for (let i = 1; i <= 18; i++) { const a = i / 18 * Math.PI / 2; p.push([neck + (R - neck) * Math.cos(a), H - d + d * Math.sin(a)]); }
  p.push([neck, H + .06]);
  return lathe(p, 128);
}

/* ---------- a hose that can be re-aimed every frame ---------- */
class Hose {
  constructor(r, mat, seg = 90, radial = 14) {
    this.r = r; this.seg = seg; this.radial = radial;
    const n = (seg + 1) * (radial + 1);
    this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); const uv = new Float32Array(n * 2), idx = [];
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= radial; j++) { const k = i * (radial + 1) + j; uv[k * 2] = i / seg; uv[k * 2 + 1] = j / radial; if (i < seg && j < radial) idx.push(k, k + radial + 1, k + 1, k + 1, k + radial + 1, k + radial + 2); }
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); this.geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); this.geo.setIndex(idx);
    this.mesh = mesh(this.geo, mat.clone()); this.mesh.frustumCulled = false;
    for (const k of ['bumpMap', 'map']) if (mat[k]) { this.mesh.material[k] = mat[k].clone(); this.mesh.material[k].needsUpdate = true; }
  }
  set(points, { repeat = 60 } = {}) {
    const curve = points.isCurve ? points : new THREE.CatmullRomCurve3(points, false, 'centripetal');
    const { seg, radial, r, pos, nor } = this, T = new THREE.Vector3(), N = new THREE.Vector3(0, 0, 1), B = new THREE.Vector3(), P = new THREE.Vector3();
    curve.arcLengthDivisions = 120; curve.updateArcLengths();
    for (let i = 0; i <= seg; i++) {
      curve.getPointAt(i / seg, P); curve.getTangentAt(i / seg, T);
      N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
      for (let j = 0; j <= radial; j++) {
        const a = j / radial * TAU, c = Math.cos(a), s = Math.sin(a), k = (i * (radial + 1) + j) * 3;
        const x = c * N.x + s * B.x, y = c * N.y + s * B.y, z = c * N.z + s * B.z;
        nor[k] = x; nor[k + 1] = y; nor[k + 2] = z; pos[k] = P.x + x * r; pos[k + 1] = P.y + y * r; pos[k + 2] = P.z + z * r;
      }
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
    const m = this.mesh.material; if (m.bumpMap) m.bumpMap.repeat.set(repeat, 1); if (m.map) m.map.repeat.set(1, 2);
    this.end = curve.getPointAt(1); this.dir = curve.getTangentAt(1);
    return this;
  }
}
const UP = V(0, 1);
const point = (o, at, dir) => { o.position.copy(at); o.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); };

/* ---------- the working head of a stored pressure extinguisher ---------- */
function head(m, y, k = 1) {
  const g = group(); g.position.y = y; g.scale.setScalar(k);
  const ring = mesh(collar(.36, .3, .06), m.green, V(0, .02));
  const nut = mesh(knurl(.27, .16), m.chrome, V(0, .25));
  const block = mesh(collar(.17, .52, .03), m.chrome, V(0, .58));
  const outlet = mesh(cyl(.105, .105, .42, 32), m.chrome, V(-.24, .62), [0, 0, Math.PI / 2]);
  const hex = mesh(cyl(.15, .15, .2, 6), m.steel, V(-.42, .62), [0, 0, Math.PI / 2]);
  const face = mesh(cyl(.2, .2, .1, 48), m.chrome, V(.03, .5, .24), [Math.PI / 2, 0, 0]);
  const stem = mesh(cyl(.06, .06, .2, 20), m.chrome, V(.03, .5, .13), [Math.PI / 2, 0, 0]);
  const dial = mesh(new THREE.CircleGeometry(.175, 48), new THREE.MeshPhysicalMaterial({ map: tex(gauge()), roughness: .5 }), V(.03, .5, .2925));
  const needle = group(mesh(new THREE.BoxGeometry(.014, .13, .008), new THREE.MeshStandardMaterial({ color: 0x111111 }), V(0, .05)), mesh(cyl(.02, .02, .016, 20), m.black, null, [Math.PI / 2, 0, 0]));
  needle.position.set(.03, .5, .3);
  const lens = mesh(new THREE.CircleGeometry(.175, 40), m.glass, V(.03, .5, .312)); lens.castShadow = false;
  const carry = mesh(plate([[-.18, .74], [.1, .76], [.5, .74], [.95, .66], [1.3, .52], [1.36, .42], [1.24, .43], [.9, .55], [.5, .62], [.12, .63], [-.16, .64]], .3), m.black);
  const lever = group(mesh(plate([[-.28, -.06], [-.2, .1], [.05, .16], [.4, .33], [.8, .55], [1.12, .67], [1.18, .6], [.86, .43], [.5, .2], [.2, .02], [0, -.07]], .26), m.black));
  lever.position.set(-.08, .9, 0);
  const cheeks = [-1, 1].map(s => mesh(plate([[-.24, .56], [-.28, .84], [-.16, 1], [.04, .98], [.12, .78], [.1, .56]], .03, .008), m.steel, V(0, 0, s * .185)));
  const rivet = mesh(cyl(.045, .045, .46, 20), m.chrome, V(-.09, .9), [Math.PI / 2, 0, 0]);
  const pin = group(mesh(cyl(.022, .022, .56, 14), m.chrome, V(0, 0, 0), [Math.PI / 2, 0, 0]), mesh(new THREE.TorusGeometry(.15, .02, 14, 44), m.chrome, V(0, -.06, .42), [0, Math.PI / 2, 0]), mesh(new THREE.TorusGeometry(.1, .013, 8, 24), m.yellow, V(.03, -.1, .2), [0, .5, .3]));
  pin.position.set(.2, .84, .02);
  g.add(ring, nut, block, outlet, hex, face, stem, dial, needle, lens, carry, lever, cheeks[0], cheeks[1], rivet, pin);
  return { g, lever, pin, needle, ring, outlet: V(-.52 * k, y + .62 * k), setLever: v => { lever.rotation.z = -.34 * v; }, setPressure: p => { needle.rotation.z = 1.15 - p * 1.15 + (p > 1 ? 0 : 0); } };
}

/* ---------- the strike cap of a gas cartridge extinguisher ---------- */
function strikeCap(m, y, r, top = m.black) {
  const g = group(); g.position.y = y;
  const base = mesh(collar(r + .035, .34, .04), top, V(0, .1));
  const cap = mesh(knurl(r * .92, .24), m.steel, V(0, .36));
  const lid = mesh(collar(r * .8, .08, .03), m.chrome, V(0, .5));
  const tower = mesh(collar(.13, .34, .03), m.chrome, V(0, .68));
  const knob = group(mesh(cyl(.055, .055, .34, 24), m.steel, V(0, .1)), mesh(collar(.135, .14, .05), m.steel, V(0, .3)));
  knob.position.y = .74;
  const clip = group(mesh(new THREE.TorusGeometry(.14, .018, 10, 32, 5), m.chrome, null, [Math.PI / 2, 0, .4]), mesh(new THREE.TorusGeometry(.1, .012, 8, 24), m.yellow, V(.2, -.04), [.4, .7, 0]));
  clip.position.y = .9;
  g.add(base, cap, lid, tower, knob, clip);
  return { g, knob, clip, setLever: v => { knob.position.y = .74 - .13 * v; } };
}

const sideHandle = (m, R, y, h) => {
  const c = new THREE.CatmullRomCurve3([V(-R + .02, y - h / 2), V(-R - .26, y - h / 2 + .16), V(-R - .34, y + h / 2 - .1), V(-R - .2, y + h / 2 + .1), V(-R * .72, y + h / 2 + .06)]);
  return mesh(new THREE.TubeGeometry(c, 48, .045, 12), m.red);
};

const nozzleHorn = m => group(mesh(lathe([[0, 0], [.09, 0], [.1, .05], [.1, .2], [.075, .24], [.08, .42], [.115, .62], [.13, .64], [.12, .66], [.09, .62], [.05, .42], [0, .4]], 40), m.black));
const nozzleGun = m => { // The squeeze grip nozzle on the cartridge powder models.
  const g = group(mesh(cyl(.085, .1, .5, 28), m.steel, V(0, .25)), mesh(cyl(.06, .08, .34, 28), m.steel, V(0, .62)), mesh(collar(.12, .1, .02), m.brass, V(0, .03)),
    mesh(plate([[.08, .5], [.2, .46], [.3, .2], [.3, -.12], [.24, -.14], [.22, .16], [.12, .36], [.08, .38]], .12, .012), m.steel));
  return g;
};
const nozzleFoam = m => group(mesh(cyl(.09, .09, .16, 28), m.brass, V(0, .08)), mesh(cyl(.13, .12, .85, 32), m.steel, V(0, .58)), mesh(new THREE.TorusGeometry(.13, .018, 10, 36), m.steel, V(0, 1), [Math.PI / 2, 0, 0]), ...[0, 1, 2, 3].map(i => mesh(cyl(.03, .03, .29, 12), m.black, V(0, .26), [Math.PI / 2, 0, i * Math.PI / 4])));

/* ---------- the CO2 cartridge ---------- */
export function cartridge(scale = 1, labelled = true) {
  const m = materials(), R = .34, H = 2.5;
  const p = [[0, 0]]; for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; p.push([R * Math.sin(a), R * .9 - R * .9 * Math.cos(a)]); }
  p.push([R, H - .45]); for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; p.push([.14 + (R - .14) * Math.cos(a), H - .45 + .4 * Math.sin(a)]); }
  p.push([.14, H + .02]);
  const g = group(mesh(lathe(p, 72), m.orange), mesh(collar(.16, .1, .02), m.brass, V(0, H + .06)), mesh(cyl(.19, .19, .2, 6), m.brass, V(0, H + .2)), mesh(collar(.13, .22, .02), m.brass, V(0, H + .4)));
  if (labelled) g.add(band(R, 1.5, 1.22, 3.9, print(cartridgeLabel())));
  g.scale.setScalar(scale); return g;
}

/* ---------- the products ---------- */
export const SIZES = {
  'abc-stored-pressure': { 1: [.42, 2.0], 2: [.55, 2.65], 4: [.7, 3.45], 5: [.78, 3.85], 10: [.92, 4.75] },
  'dry-powder-cartridge': { 2: [.55, 2.75], 5: [.74, 3.95], 10: [.9, 4.85] },
  'water-cartridge': { 9: [.875, 5.35] }, 'water-stored-pressure': { 9: [.875, 5.3] }, 'mechanical-foam': { 9: [.875, 5.35] },
  'dry-powder-trolley': { 75: [2, 9.6] }, 'co2-cartridges': { 1: [.34, 2.5] },
};

export function make(kind, size) {
  const m = materials(), root = group(), parts = {}, api = { root, parts, kind, size, setLever() {}, setPressure() {}, explode() {}, height: 0 };
  const add = (name, o, ex) => { parts[name] = o; o.userData.home = o.position.clone(); o.userData.ex = ex || V(0, 0); root.add(o); return o; };
  const sizes = SIZES[kind]; size = size || Object.keys(sizes).at(-1); const [R, H] = sizes[size];
  api.R = R; api.H = H;

  if (kind === 'co2-cartridges') {
    [[1, -1.35], [.76, -.38], [.6, .42], [.5, 1.08]].forEach(([s, x], i) => { const c = cartridge(s); c.position.x = x; c.position.z = i * .06; c.rotation.y = [.1, -.1, .12, -.14][i]; add('c' + i, c); });
    api.height = 3; api.width = 3.4; return api;
  }

  const stored = kind.includes('stored'), trolley = kind.includes('trolley');
  const neck = trolley ? .5 : stored ? .3 : R * .62;
  const body = group();
  const twoTone = kind === 'dry-powder-cartridge' && +size === 2;
  const skin = mesh(shell(R, H, neck, { foot: !stored, dome: trolley ? .42 : stored ? .72 : .34 }), m.red.clone());
  body.add(skin); api.skin = skin;
  if (twoTone || trolley) { // The white shoulder.
    const d = R * (trolley ? .42 : .34), cut = H - d - (trolley ? .5 : .1), pts = [[R + .004, cut], [R + .004, H - d]];
    for (let i = 1; i <= 18; i++) { const a = i / 18 * Math.PI / 2; pts.push([neck + (R - neck) * Math.cos(a) + .004, H - d + d * Math.sin(a) + .004]); }
    body.add(mesh(lathe(pts, 128), m.white));
  }
  if (stored && +size >= 4 && kind.startsWith('abc')) body.add(mesh(lathe([[0, -.02], [R * .98, -.02], [R + .05, .03], [R + .055, .1], [R + .055, .62], [R + .04, .66], [R, .67]], 96), m.rubber));

  // Labels
  const mark = print(logo()), s = R / .78;
  if (kind === 'abc-stored-pressure') {
    const lh = R * 1.36, ly = +size >= 4 ? .72 + lh / 2 + .06 : lh / 2 + .28;
    body.add(band(R, lh, ly, lh * 1500 / 560 / R, print(wrapLabel())));
    const lw = +size === 1 ? .56 : 1.02 * s; body.add(sticker(R, lw, lw * 658 / 754, ly + lh / 2 + lw * .52 + .06, mark));
    if (+size !== 1) body.add(sticker(R, .8 * s, .24 * s, H - R * .72 - .06, print(endUp())));
  } else if (stored) {
    body.add(sticker(R, 1.18, 1.73, 2.15, print(ovalLabel({ letters: 'A', title: 'WATER EXTINGUISHER', sub: 'Stored pressure type', head: '#0a3f8f' }))));
    body.add(sticker(R, .86, .75, 3.62, mark)); body.add(sticker(R, .9, .27, H - R * .72 - .14, print(endUp())));
  } else if (trolley) {
    body.add(sticker(R, 2.5, 3.67, 4.3, print(ovalLabel({ title: 'DRY POWDER EXTINGUISHER', sub: '75 kg, trolley mounted', head: '#0a3f8f', px: 1500 }))));
    body.add(sticker(R, 1.5, 1.31, 7.1, mark));
  } else {
    const L = { 'dry-powder-cartridge': ['ABC', 'DRY POWDER EXTINGUISHER'], 'water-cartridge': ['A', 'WATER EXTINGUISHER'], 'mechanical-foam': ['AB', 'MECHANICAL FOAM EXTINGUISHER'] }[kind];
    const w = Math.min(1.24, R * 1.42), h = w * 880 / 600; const ly = h / 2 + (+size === 2 ? .44 : R * .95);
    body.add(sticker(R, w, h, ly, print(ovalLabel({ letters: L[0], title: L[1] }))));
    const lw = .95 * (R / .875); body.add(sticker(R, lw, lw * 658 / 754, ly + h / 2 + lw * .5 + .02, mark));
    const ey = H - R * .34 - (twoTone ? .28 : .16); if (ey - (ly + h / 2 + lw) > .02) body.add(sticker(R, .82 * R / .8, .25 * R / .8, ey, print(endUp())));
  }
  add('body', body, V(0, -1.1));

  // Inside: only seen when the extinguisher is taken apart.
  const inside = group(); const fill = R * .8;
  const agent = mesh(lathe([[0, 0], [fill * .92, 0], [fill, .08], [fill, H * .52 - .06], [fill * .95, H * .52], [0, H * .52]], 72), kind.includes('water') || kind.includes('foam') ? m.water : m.powder);
  const tube = mesh(cyl(.075, .075, H * .86, 24), m.brass, V(0, H * .5));
  const foot = mesh(cyl(.075, .12, .18, 24), m.black, V(0, H * .5 - H * .43 - .05));
  inside.visible = false;

  const k = Math.min(1, .62 + R * .42);
  if (stored) {
    const h = head(m, H + .08, k); add('head', h.g, V(0, 2.1)); Object.assign(api, { head: h, setLever: h.setLever, setPressure: h.setPressure });
    parts.lever = h.lever; parts.pin = h.pin; h.setPressure(1);
    add('agent', group(agent), V(0, 0)); add('tube', group(tube, foot), V(0, 1.15));
    api.top = H + .08 + 1.6 * k;
    if (+size === 1 || (+size === 2 && kind.startsWith('abc') && false)) { // The 1 kg sprays straight from the valve.
      const n = nozzleHorn(m); n.scale.setScalar(.62); point(n, V(-.4 * k, H + .08 + .62 * k), V(-1, 0)); add('nozzle', n, V(-.6, 2.1));
      api.muzzle = () => ({ at: V(-.4 * k - .42, H + .08 + .62 * k), dir: V(-1, 0) });
    } else {
      const r = .092 * Math.min(1.1, .5 + R * .7), hose = new Hose(r, m.hose), o = h.outlet, hw = R + .16;
      const drop = Math.max(.6 * s + .1, H * .24);
      const rest = [o, V(o.x - .4 * s, o.y - .02), V(-hw - .46 * s, o.y - .5 * s), V(-hw - .66 * s, H * .74), V(-hw - .5 * s, H * .52), V(-hw - .16 * s, drop + H * .12), V(-hw + .02, drop)];
      const horn = nozzleHorn(m); horn.scale.setScalar(1.05 * k + .1); const g = group(hose.mesh, horn, mesh(cyl(r * 1.35, r * 1.35, .22, 24), m.steel, V(o.x - .05, o.y), [0, 0, Math.PI / 2]));
      const clip = group(mesh(new THREE.TorusGeometry(r * 1.6, .03, 10, 30, 4.6), m.black, V(-hw + .02, drop - .12), [Math.PI / 2, 0, 0]), mesh(new THREE.BoxGeometry(.16, .06, .1), m.black, V(-hw + .1, drop - .12))); body.add(clip);
      const settle = () => { hose.set(rest); point(horn, hose.end, hose.dir); };
      settle(); add('hose', g, V(-1.5, .3));
      Object.assign(api, { hose, horn, settle, rest, outlet: o });
      // Lift the nozzle to `at`, facing `dir`; w is 0 when clipped to the body and 1 when in hand.
      api.aim = (at, dir, w) => {
        const d = dir.clone().normalize(), e = rest.at(-1).clone().lerp(at, w), back = V(0, -1).lerp(d, w).normalize(), len = 1.25 * s;
        const held = [o, V(o.x - .4 * s, o.y + .02), V(o.x - .85 * s, o.y - .42 * s), e.clone().addScaledVector(back, -len).add(V(-.12, -.32)), e.clone().addScaledVector(back, -.42 * s), e];
        const c1 = new THREE.CatmullRomCurve3(rest, false, 'centripetal'), c2 = new THREE.CatmullRomCurve3(held, false, 'centripetal'), q = [];
        for (let i = 0; i <= 14; i++) q.push(c1.getPoint(i / 14).lerp(c2.getPoint(i / 14), w));
        hose.set(q); point(horn, hose.end, hose.dir);
      };
      api.muzzle = () => ({ at: hose.end.clone().addScaledVector(hose.dir, .66 * horn.scale.x), dir: hose.dir.clone() });
      api.width = R + hw + .8 * s;
    }
  } else if (!trolley) {
    const c = strikeCap(m, H + .02, neck, twoTone ? m.white : m.black); add('head', c.g, V(0, 2.2)); Object.assign(api, { head: c, setLever: c.setLever }); parts.pin = c.clip; parts.lever = c.knob;
    const gas = cartridge(R > .8 ? .66 : .5, true); gas.rotation.x = Math.PI; gas.position.y = H - .1; const gasG = group(gas); add('gas', gasG, V(0, 1.75)); gasG.visible = false; api.gas = gasG;
    add('agent', group(agent), V(0, 0)); add('tube', group(tube, foot), V(0, .9)); parts.tube.position.x = parts.tube.userData.home.x = R * .5;
    api.top = H + 1.25;
    if (+size !== 2) body.add(sideHandle(m, R, H - .75, .95));
    if (kind === 'water-cartridge') {
      const n = group(mesh(cyl(.07, .1, .34, 24), m.steel, V(0, .15)), mesh(collar(.12, .1, .02), m.brass, V(0, 0))); const at = V(R * .93, H - .22), d = V(.86, .5).normalize(); point(n, at, d); add('nozzle', n, V(.9, .5));
      api.muzzle = () => ({ at: at.clone().addScaledVector(d, .34), dir: d.clone() });
    } else {
      const foam = kind === 'mechanical-foam', r = .105 * (R / .875 * .5 + .5), hose = new Hose(r, m.hose), o = V(R * .98, H - .28), n = foam ? nozzleFoam(m) : nozzleGun(m), len = foam ? 1.0 : .72;
      const rest = foam ? [o, V(R + .22, H + .06), V(R + .38, H + .42), V(R + .68, H + .5), V(R + .86, H + .12), V(R + .74, H * .74), V(R + .4, H * .5), V(R + .26, H * .34)]
        : [o, V(R + .28, H + .12), V(R + .72 * s, H + .72 * s), V(R + 1.32 * s, H + .62 * s), V(R + 1.5 * s, H - .35 * s), V(R + 1.05 * s, H * .6), V(R + .5 * s, H * .4), V(R + .3, H * .3)];
      hose.set(rest, { repeat: 1 }); point(n, hose.end, hose.dir); n.scale.setScalar(.75 + R * .28);
      const g = group(hose.mesh, n, mesh(cyl(r * 1.4, r * 1.4, .28, 6), m.steel, o, [0, 0, -.9]));
      const tip = hose.end.clone().addScaledVector(hose.dir, len * n.scale.x + .02);
      if (+size !== 2 && !foam) body.add(mesh(collar(.13, .3, .03), m.red, tip), mesh(new THREE.BoxGeometry(Math.max(.06, tip.x - R + .04), .16, .12), m.red, V((tip.x + R - .04) / 2, tip.y)));
      if (foam) body.add(mesh(new THREE.BoxGeometry(tip.x - R + .1, .07, .1), m.red, V((tip.x + R) / 2, tip.y + .5)), mesh(new THREE.TorusGeometry(.17, .025, 8, 30), m.red, V(tip.x, tip.y + .5), [Math.PI / 2, 0, 0]));
      add('hose', g, V(1.5, .3)); Object.assign(api, { hose, horn: n, width: R * 2 + 1.7 * s });
      api.muzzle = () => ({ at: hose.end.clone().addScaledVector(hose.dir, len), dir: hose.dir.clone() });
    }
    if (+size === 2) { // The small one has a short outlet and no hose.
      root.remove(parts.hose); delete parts.hose;
      const n = group(mesh(cyl(.05, .09, .3, 24), m.brass, V(0, .12))), at = V(-R * .96, H - .42), d = V(-1, 0); point(n, at, d); add('nozzle', n, V(-.8, .4)); api.muzzle = () => ({ at: V(-R - .3, H - .42), dir: d.clone() }); api.width = R * 2.6;
    }
  } else {
    // 75 kg trolley
    const up = 1.55; body.position.y = up; parts.body.userData.home.copy(body.position);
    const f = group(), W = 1.15, bar = (a, b, r = .09, mat = m.red) => { const d = b.clone().sub(a); const t = mesh(cyl(r, r, d.length(), 20), mat, a.clone().addScaledVector(d, .5)); t.quaternion.setFromUnitVectors(UP, d.normalize()); return t; };
    for (const x of [-1, 1]) {
      const w = group(mesh(new THREE.TorusGeometry(W - .2, .2, 22, 72), m.rubber), mesh(cyl(W - .32, W - .32, .1, 60), m.black, null, [Math.PI / 2, 0, 0]), mesh(cyl(.2, .2, .4, 32), m.steel, null, [Math.PI / 2, 0, 0]), ...[0, 1, 2, 3, 4].map(i => { const h = mesh(cyl(.17, .17, .13, 24), m.red, V(Math.cos(i * TAU / 5) * .52, Math.sin(i * TAU / 5) * .52), [Math.PI / 2, 0, 0]); return h; }));
      w.rotation.y = Math.PI / 2; w.position.set(x * (R + .42), W, -.85); f.add(w);
      f.add(bar(V(x * 1.35, 2.2, -1.45), V(x * 1.35, 10.1, -1.75)), bar(V(x * 1.35, 10.1, -1.75), V(x * 1.35, 10.9, -2.5)));
    }
    f.add(bar(V(-R - .42, W, -.85), V(R + .42, W, -.85), .11, m.steel), bar(V(-1.35, 10.9, -2.5), V(1.35, 10.9, -2.5), .1, m.black), bar(V(0, 0, 1.2), V(0, up + .4, 1.2), .16), mesh(collar(.3, .12, .04), m.black, V(0, .06, 1.2)));
    add('frame', f, V(0, 0, -1.6));
    const c = group(mesh(collar(.62, .5, .08), m.black, V(0, .15)), mesh(knurl(.5, .3), m.steel, V(0, .5)), mesh(collar(.2, .5, .04), m.chrome, V(0, .85)), mesh(collar(.3, .16, .05), m.red, V(0, 1.12)));
    c.position.y = H + up; add('head', c, V(0, 2.4)); api.setLever = v => { c.children[3].position.y = 1.12 - .12 * v; };
    const o = V(-R * .5, H + up - .02, .2), h = new Hose(.17, m.hoseY, 480, 16), pts = [o, V(-R * .55, H + up + .8, .3), V(-R - .55, H + up + .35, .6), V(-R - 1.0, H * .75 + up, 1.0)];
    for (let i = 0; i <= 52; i++) { const a = Math.PI * .92 + i / 52 * TAU * 3.08, turn = i / 52 * 3; pts.push(V(Math.cos(a) * (2.12 + .13 * Math.cos(turn * 2.1)), H * .47 + up + Math.sin(a) * (2.5 + .16 * Math.sin(turn * 1.7)) - .1 * turn, R + .42 + .36 * Math.abs((turn % 2) - 1))); }
    const last = pts.at(-1); pts.push(V(last.x + .15, last.y - .8, last.z + .25), V(last.x + .75, last.y - 1.5, last.z + .3));
    h.set(pts); const gun = group(mesh(cyl(.17, .17, .5, 28), m.brass, V(0, .2)), mesh(collar(.26, .3, .04), m.brass, V(0, .5)), mesh(new THREE.BoxGeometry(.16, .12, .95), m.blue, V(0, .52, .42)), mesh(cyl(.09, .14, 2.1, 28), m.steel, V(0, 1.6)));
    point(gun, h.end, h.dir); add('hose', group(h.mesh, gun), V(0, 0, 2.6)); api.hose = h; api.horn = gun;
    api.muzzle = () => ({ at: h.end.clone().addScaledVector(h.dir, 2.6), dir: h.dir.clone() });
    api.top = H + up + 1.3; api.width = 6.2;
  }
  if (parts.agent) { parts.agent.position.y = parts.agent.userData.home.y = .2; parts.agent.visible = parts.tube.visible = false; }
  api.height = api.top || H; api.width = api.width || R * 2.4;

  // See through the shell: t runs from 0 to 1.
  const coats = []; body.traverse(o => { if (o.isMesh && o.material !== m.rubber && o.material !== m.black) { if (o.material === m.red || o.material === m.white) o.material = o.material.clone(); coats.push(o.material); } });
  // See-through from the start, at full strength, so looking inside never makes the graphics card stop to prepare a second version.
  coats.forEach(c => { c.userData.t = c.transparent; c.transparent = true; }); body.traverse(o => { if (o.isMesh && coats.includes(o.material) && o.material.map) o.renderOrder = 1; });
  api.xray = t => {
    coats.forEach(c => { c.opacity = 1 - t * (c.map ? .93 : .8); c.depthWrite = t < .02; });
    for (const n of ['agent', 'tube', 'gas']) if (parts[n]) parts[n].visible = t > .01 || api.open;
    api.seen = t > .01;
  };

  // Take it apart: t runs from 0 to 1.
  api.explode = t => {
    for (const [n, p] of Object.entries(parts)) if (p.userData.home) p.position.copy(p.userData.home).addScaledVector(p.userData.ex, t);
    api.open = t > .01; const open = api.open || api.seen; for (const n of ['agent', 'tube', 'gas']) if (parts[n]) parts[n].visible = open;
  };
  return api;
}

/* ---------- a photographic studio for reflections ---------- */
export function studio(renderer, { floor = 0x999999, dark = false } = {}) {
  const s = new THREE.Scene(), room = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: dark ? 0x0b0c0e : 0x5a5b5e, side: THREE.BackSide })); s.add(room);
  const box = (w, h, at, v, look = V(0, 0)) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide })); b.position.copy(at); b.lookAt(look); s.add(b); };
  const k = dark ? .55 : 1;
  box(3.2, 14, V(-9, 3, 6), 9 * k); box(1.1, 13, V(10, 2, 4), 13 * k); box(9, 9, V(0, 13, 1), 5.5 * k); box(16, 3, V(0, 3, 15), 1.5 * k); box(4, 10, V(5, 4, -12), 5 * k);
  const f = new THREE.Mesh(new THREE.CircleGeometry(19, 40), new THREE.MeshBasicMaterial({ color: floor })); f.rotation.x = -Math.PI / 2; f.position.y = -7; s.add(f);
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, .015); pm.dispose(); return rt.texture;
}
export { THREE };
