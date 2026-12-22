// A small shared stage: one renderer, one model, drawn only while it is on screen.
import { THREE, make, studio } from './model.js';
export const fonts = () => Promise.all(['700 20px Khand', '600 20px Hind', '500 20px Hind'].map(f => document.fonts.load(f, 'JANGRA'))).catch(() => { });
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export class Stage {
  constructor(canvas, { fov = 14, maxDpr = 2 } = {}) {
    this.canvas = canvas; this.maxDpr = maxDpr; this.q = 1; this.slow = 0;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.NeutralToneMapping; r.setClearColor(0, 0);
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(fov, 1, .1, 400);
    this.key = new THREE.DirectionalLight(0xffffff, 1.6); this.key.position.set(-4, 9, 8); this.scene.add(this.key);
    this.scene.environment = studio(this.renderer); this.day = true; // The same studio light in both themes.
    new ResizeObserver(() => this.size()).observe(canvas.parentElement);
    new IntersectionObserver(([e]) => { this.on = e.isIntersecting; this.kick(); }, { rootMargin: '60px' }).observe(canvas);
    document.addEventListener('visibilitychange', () => this.kick());
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; canvas.style.opacity = 0; });
    this.size();
  }
  size() { const b = this.canvas.parentElement.getBoundingClientRect(); if (!b.width || !b.height) return; this.w = b.width; this.h = b.height; this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.maxDpr, Math.max(1, Math.sqrt(3.2e6 / (b.width * b.height)))) * this.q); this.renderer.setSize(b.width, b.height, false); this.camera.aspect = b.width / b.height; this.camera.updateProjectionMatrix(); this.resized?.(); this.kick(); }
  kick() { if (this.run || !this.on || document.hidden || this.dead) return; this.run = true; this.last = performance.now(); requestAnimationFrame(t => this.loop(t)); }
  loop(t) { if (!this.on || document.hidden || this.dead) { this.run = false; return; } const raw = t - this.last, dt = Math.min(.05, raw / 1000); this.last = t; this.ease(raw); const more = this.frame?.(dt, t / 1000); this.draw(); if (more === false) { this.run = false; return; } requestAnimationFrame(x => this.loop(x)); }
  // A device that cannot keep up gets fewer pixels, at most twice, rather than fewer frames.
  ease(ms) { if (ms > 22 && ms < 120) { if (++this.slow > 45 && this.q > .6) { this.q *= .78; this.slow = 0; this.size(); } } else this.slow = Math.max(0, this.slow - .5); }
  draw() { this.renderer.render(this.scene, this.camera); }
}

let blob;
export function shadow(w, d) {
  if (!blob) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 20, 128, 128, 128); r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(.45, 'rgba(0,0,0,.28)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); blob = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .004; return m;
}

// Turn by dragging, with a little spin left over.
export function turntable(el, state, kick) {
  let id, x, y;
  el.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; x = e.clientX; y = e.clientY; state.held = true; });
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - x, dy = e.clientY - y; x = e.clientX; y = e.clientY; state.vy = dx * .009; state.ry += state.vy; if (e.pointerType === 'mouse') state.rx = clamp(state.rx + dy * .004, -.15, .6); state.touched = true; kick(); }, { passive: true });
  const up = e => { if (e.pointerId === id) { id = null; state.held = false; } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  el.addEventListener('keydown', e => { const k = { ArrowLeft: -.25, ArrowRight: .25 }[e.key]; if (k) { state.ry += k; state.touched = true; e.preventDefault(); kick(); } });
}
export { THREE, make };
