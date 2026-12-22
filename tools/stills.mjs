// Renders every product as a still, from the same 3D models the site shows live.
// Needs Google Chrome, plus: npm i playwright-core sharp (NODE_PATH or run from a folder that has them).
// Usage: node tools/stills.mjs   (with python3 serve.py 5800 running)
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
const require = createRequire(process.cwd() + '/');
const { chromium } = require('playwright-core'), sharp = require('sharp');
const root = new URL('..', import.meta.url), out = new URL('Website/assets/images/products/', root); mkdirSync(out, { recursive: true });
const list = JSON.parse(readFileSync(new URL('src/products.json', root))).flatMap(p => (p.id === 'co2-cartridges' ? [1] : p.sizes).map(s => [p.id, s]));
const page = (id, size) => `<!doctype html><link rel=stylesheet href=/assets/css/fonts.css><style>body{margin:0;background:transparent}canvas{display:block}</style><canvas id=c></canvas><script type=module>
await Promise.all(['700 20px Khand','600 20px Hind','500 20px Hind'].map(f=>document.fonts.load(f)));
const {make,studio,THREE}=await import('/assets/js/3d/model.js');
const r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(2);r.setSize(1200,1500);r.toneMapping=THREE.NeutralToneMapping;
const s=new THREE.Scene();s.environment=studio(r);const L=new THREE.DirectionalLight(0xffffff,1.6);L.position.set(-4,9,8);s.add(L);
const m=make('${id}',${size});m.root.rotation.y=${id.includes('trolley') ? -.42 : -.12};s.add(m.root);
const b=new THREE.Box3().setFromObject(m.root),z=b.getSize(new THREE.Vector3()),k=b.getCenter(new THREE.Vector3());const f=14*Math.PI/180;
const cam=new THREE.PerspectiveCamera(14,1200/1500,.1,400);const d=Math.max(z.y/2/Math.tan(f/2),z.x/2/Math.tan(f/2)/(1200/1500))*1.08+z.z/2;cam.position.set(k.x,k.y+d*.07,k.z+d);cam.lookAt(k);r.render(s,cam);document.title='done'</script>`;
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const queue = [...list];
await Promise.all([0, 1, 2, 3].map(async () => {
  const p = await b.newPage({ viewport: { width: 1200, height: 1500 }, deviceScaleFactor: 2 });
  await p.route('**/_still', r => r.fulfill({ contentType: 'text/html', body: page(...p.job) }));
  while (queue.length) {
    p.job = queue.shift(); await p.goto('http://127.0.0.1:5800/_still'); await p.waitForFunction("document.title==='done'", { timeout: 20000 });
    const png = await p.screenshot({ omitBackground: true }), name = p.job.join('-');
    const cut = await sharp(png).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).toBuffer({ resolveWithObject: true });
    for (const [tag, h] of [['', 1200], ['-s', 520]]) await sharp(cut.data).resize({ height: h }).webp({ quality: 88, alphaQuality: 92 }).toFile(new URL(`${name}${tag}.webp`, out).pathname.replaceAll('%20', ' '));
    console.log(name, cut.info.width, cut.info.height);
  }
}));
await b.close();
