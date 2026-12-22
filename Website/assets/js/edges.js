// The joins between sections: fire, foam, powder, waves and the shapes from the label.
// Each one is a strip that lies in the page itself, on top of the join, so it moves exactly as the page moves under a finger.
// The colours of the page are plain styles. This only paints what rises above a join, and it asks the section below what colour it is.
import { $, $$, still, night, turning } from './site.js';

const KIND = { flame: 1, goo: 2, gas: 3, bolt: 4, cloud: 5, shapes: 6, wave: 7, foam: 8 }, COLS = 32, TALL = 2.15, LIFT = { flame: .12, gas: .12, wave: .34 };
// First and second rim colours for each kind, by day and by night.
const RIM = {
  flame: [['#ffb300', '#f4600c'], ['#ff7a1a', '#c2320a']], goo: [['#8a1004', '#ffb84a'], ['#5e2a00', '#c96a10']], gas: [['#bfe6ff', '#3f8fe8'], ['#7cc4ff', '#1d5fae']], bolt: [['#ffde00', '#ffffff'], ['#b9f58a', '#e9ffd8']],
  cloud: [['#8d8c88', '#d3d2cd'], ['#55694a', '#2c3a26']], shapes: [['#d6200f', '#14120f'], ['#d6200f', '#b9f58a']], wave: [['#8fc3ff', '#2f6cc9'], ['#4f9be0', '#1b4c8c']], foam: [['#9fc2ef', '#dbe7f6'], ['#6f9a63', '#33482c']],
};
const DEF = { red: 'flame', blue: 'wave', yellow: 'shapes', grey: 'foam', black: 'bolt', orange: 'goo' };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// What a browser says a background is: always numbers, whatever the theme is doing.
// A white section has no colour of its own, so then it is the colour of whatever lies behind it.
const seen = el => { if (!el) return [1, 1, 1]; const v = getComputedStyle(el).backgroundColor, n = (v.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); return n.length < 3 || n[3] === 0 || n.some(x => !Number.isFinite(x)) ? seen(el.parentElement) : n.slice(0, 3).map(x => v.startsWith('rgb') ? x / 255 : x); };

const FRAG = `#version 300 es
precision highp float;out vec4 o;
uniform vec2 res;uniform float t,dpr,vel,A,S,e;uniform vec3 ptr,cm,r1,r2;uniform int k;uniform float heat[${COLS}];
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
float h(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float ht(float u){float x=clamp(u,0.,1.)*${COLS - 1}.;int i=int(floor(x));return mix(heat[i],heat[min(i+1,${COLS - 1})],fract(x));}
float smin(float a,float b,float q){float w=max(q-abs(a-b),0.)/q;return min(a,b)-w*w*q*.25;}
float aa(float d,float w){return 1.-smoothstep(-w,w,d);}
float lean(vec2 p,float s){vec2 d=(p-ptr.xy)/s;return ptr.z*exp(-dot(d,d));}
float puffs(vec2 p,float A,float c,float seed,float up,float q){
  float d=p.y-e-A*.16,id=floor(p.x/c);
  for(int i=-2;i<=2;i++){float j=id+float(i),a=h1(j+seed),b=h1(j*1.7+seed+9.);vec2 z=vec2((j+.5+(a-.5)*.6)*c,e+up+A*(.42*b+.07*sin(t*(.5+a)+b*6.3)-.05));d=smin(d,length(p-z)-c*(.5+.42*a),q);}
  return d;}
float shape(vec2 q,float r,float n){if(n<1.){q.y+=r*.18;q.x=abs(q.x);return max(q.x*.8944+q.y*.4472-r*.62,-q.y-r*.62);}if(n<2.){q=abs(q);return max(q.x,q.y)-r*.82;}return length(q)-r*.95;}
void lay(vec3 c,float m){o=mix(o,vec4(c,1.),m);}
void main(){
  vec2 p=gl_FragCoord.xy/dpr;p.y-=1.;o=vec4(0);float px=.75/dpr+.25,y=p.y-e;
  if(p.y<=0.){o=vec4(cm,1.);return;}
  float l=lean(p,A*1.1),H=ht(p.x/res.x),Y=y/A,go=A*(1.+vel*.35);
  if(k==1||k==3){
    float f=k==3?2.3:1.,X=p.x/A*f+S*7.;Y/=(1.+vel*.4);
    float q=ns(vec2(X*4.6,Y*1.5-t*1.9))*.58+ns(vec2(X*9.5+9.,Y*3.1-t*3.2))*.3+ns(vec2(X*19.,Y*6.5-t*5.))*.12;
    float sw=(ns(vec2(X*1.6,Y*1.4-t*1.1))-.5)*.16*Y,a=H*(1.-.72*l),lump=(k==3?.62:.45)+(k==3?.5:.85)*ns(vec2((X+sw)*(k==3?1.6:1.5)+3.,t*.4));
    float v=a*(lump*1.05+.1)-Y*.98+(q-.5)*(k==3?.9:1.25)*smoothstep(-.05,.45,Y),w=clamp(fwidth(v)*1.1,.004,.06);
    if(Y<0.)v=max(v,.5*min(1.,-Y*8.));
    lay(r1,smoothstep(.02-w,.02+w,v));lay(r2,smoothstep(.17-w,.17+w,v));lay(cm,smoothstep(.34-w,.34+w,v));if(Y<-.12)o=vec4(cm,1.);
  }else if(k==4){
    float T=floor(t*11.),cw=A*.17,x=p.x/cw+S*5.,j=floor(x),f=fract(x);
    float a=pow(h(vec2(j,T)),3.2),b=pow(h(vec2(j+1.,T)),3.2),z=mix(a,b,f)*(.75+l*1.5)*H+.1*abs(fract(p.x/cw*.5)*2.-1.);
    float d=y-go*z,sl=2.6;
    lay(r1,aa((d-A*.085)/sl,px));lay(r2,aa((d-A*.03)/sl,px));lay(cm,aa(d/sl,px));
  }else if(k==5||k==8||k==2){
    float cw=k==5?A*.62:k==8?A*.34:A*.95,sm=k==2?A*.5:k==5?A*.06:.01,lift=l*A*(k==2?.3:-.3)+vel*A*.2;
    vec2 q=vec2(p.x+S*300.,p.y);float g=k==2?.7:1.;
    float d3=puffs(q,go*g,cw,3.,lift+A*.3*g,sm),d2=puffs(q,go*g,cw*.92,21.,lift+A*.14*g,sm),d1=puffs(q,go*g,cw*.86,47.,lift,sm);
    if(k!=5){float bc=cw*(k==8?.8:1.1),j=floor(q.x/bc);for(int m=-1;m<=1;m++){float u=j+float(m),a=h1(u+61.),f=fract(t*(.05+.07*a)*(k==8?1.4:1.)+a*7.);vec2 b=vec2((u+.5+.3*sin(t*.7+a*9.))*bc,e+A*(.45+1.45*f)*g);float r=bc*(.09+.2*a)*(1.-f*f);float D=length(q-b)-r;if(k==8){d3=min(d3,D);d1=min(d1,length(q-b-r*vec2(-.1,.1))-r*.72);}else d3=smin(d3,D,sm*.5);}}
    lay(r1,aa(d3,px));lay(r2,aa(d2,px));lay(cm,aa(d1,px));
  }else if(k==6){
    float cw=A*.74;vec2 q=vec2(p.x+S*90.,p.y);float j=floor(q.x/cw),d=y,D=y,E=y;
    for(int m=-1;m<=1;m++){float u=j+float(m),a=h1(u+S),b=.5+.5*sin(t*(.5+.5*a)+a*20.);vec2 z=q-vec2((u+.5)*cw,e+A*(.02+.2*b+.3*a)+l*A*.35+vel*A*.2);float s=mod(u,3.),r=cw*.54;d=min(d,shape(z,r,s));float a2=h1(u+S+5.);vec2 w=q-vec2((u+.5+.45*(a2-.5))*cw,e+A*(.42+.45*a2+.16*sin(t*.8+a2*9.))+l*A*.6);float s2=mod(u+1.,3.);D=min(D,shape(w,cw*(.2+.12*a2),s2));vec2 w2=q-vec2((u+.1)*cw,e+A*(.3+.75*h1(u+S+8.)+.12*sin(t+a2*5.))+l*A*.9);E=min(E,shape(w2,cw*.13,mod(u+2.,3.)));}
    lay(r1,aa(D,px));lay(r2,aa(E,px));lay(cm,aa(d,px));
  }else if(k==7){
    float x=p.x/A,dx=(p.x-ptr.x)/A,rp=ptr.z*exp(-dx*dx*.35)*sin(dx*5.-t*7.)*.16,a1=.26+.12*vel;
    float w1=.42+a1*sin(x*.9+t*.9)+.09*sin(x*2.3-t*1.4)+rp,w2=.3+a1*sin(x*.8+1.7+t*.7)+.07*sin(x*2.9+t*1.7)+rp*.8,w3=.1+.2*sin(x*.7+3.6+t*1.1)+.06*sin(x*2.6-t*1.2)+rp*.6;
    lay(r1,aa(y-A*w1,px));lay(r2,aa(y-A*w2,px));lay(cm,aa(y-A*w3,px));
  }
}`;

// One canvas that can be lent to any join. Two or three are enough for any screen.
class Strip {
  constructor() {
    const cv = this.cv = document.createElement('canvas'), gl = this.gl = cv.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) { this.dead = true; return; }
    const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = this.pr = gl.createProgram(), side = gl.getExtension('KHR_parallel_shader_compile');
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}')); const fs = sh(gl.FRAGMENT_SHADER, FRAG); gl.attachShader(pr, fs); gl.linkProgram(pr);
    // The browser prepares the drawing program on the side. Until it is ready the join is a plain straight one.
    const wait = () => {
      if (side && !gl.isContextLost() && !gl.getProgramParameter(pr, side.COMPLETION_STATUS_KHR)) return setTimeout(wait, 30);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(fs)); this.dead = true; return; }
      gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray()); this.at = {};
      // Drawn once out of sight, because a graphics card only finishes its work the first time it draws.
      if (!cv.isConnected) { cv.width = cv.height = 4; gl.uniform1i(gl.getUniformLocation(pr, 'k'), 1); this.u('A', 1); this.u('dpr', 1); this.u('res', 4, 4); gl.viewport(0, 0, 4, 4); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      this.ok = true; kick();
    }; setTimeout(wait);
    cv.addEventListener('webglcontextlost', () => { this.dead = true; cv.remove(); strips.splice(strips.indexOf(this), 1); joins.forEach(j => { if (j.strip === this) j.strip = null; }); });
  }
  u(k, ...v) { const { gl } = this; gl['uniform' + v.length + 'f'](this.at[k] ??= gl.getUniformLocation(this.pr, k), ...v); }
  paint(j, t, e, y) {
    const { gl, cv } = this, d = Math.min(devicePixelRatio, 2, Math.max(1, Math.sqrt(2.6e6 / (W * j.tall)))) * q, w = Math.round(W * d), h = Math.round(j.tall * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.height = j.tall + 'px'; } gl.viewport(0, 0, w, h);
    this.u('res', W, j.tall); this.u('t', t % 1000); this.u('dpr', d); this.u('vel', vel); this.u('A', j.a); this.u('S', j.i); this.u('e', e); this.u('ptr', p.x, y - p.y, p.z); this.u('cm', ...j.c); this.u('r1', ...j.rim[0]); this.u('r2', ...j.rim[1]);
    gl.uniform1i(this.at.k ??= gl.getUniformLocation(this.pr, 'k'), KIND[j.type]); gl.uniform1fv(this.at.heat ??= gl.getUniformLocation(this.pr, 'heat'), j.heat); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

let joins = [], strips = [], W = 1, Hh = 1, q = 1, slow = 0, vel = 0, push = 0, lastY = 0, raf = 0, last = 0, io; const p = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 };
const home = document.documentElement.dataset.page === 'index', filmed = document.documentElement.classList.contains('film-ok');
const kick = () => { if (!raf && !document.hidden && joins.some(j => j.near)) { last = performance.now(); raf = requestAnimationFrame(loop); } };
const tint = j => { j.c = seen(j.el); const n = night(); j.rim = [0, 1].map(i => { const a = hex(RIM[j.type][0][i]), b = hex(RIM[j.type][1][i]); return a.map((v, x) => v + (b[x] - v) * n); }); };

function measure() {
  const w = document.documentElement.clientWidth, h = innerHeight; if (!w || !h) return;
  if (w === W && Math.abs(h - Hh) < 130) return; // A phone's address bar sliding away is no reason to start again.
  W = w; Hh = h; const base = Math.min(h * .2, w * .3);
  joins.forEach(j => { j.a = home ? base : Math.min(base * .62, 104); j.tall = Math.ceil(j.a * TALL); }); io?.disconnect(); if (!joins.length) return;
  io = new IntersectionObserver(es => { es.forEach(e => { const j = e.target.join; j.near = e.isIntersecting; if (j.near) tint(j); else if (j.strip) { j.strip.cv.remove(); j.strip.free = true; j.strip = null; } }); kick(); }, { rootMargin: `0px 0px ${joins[0].tall}px 0px` }); joins.forEach(j => io.observe(j.line)); kick();
}
function loop(t) {
  raf = 0; if (document.hidden) return; const raw = t - last, dt = Math.min(.05, Math.max(0, raw) / 1000), h = innerHeight, bar = $('.top')?.offsetHeight || 0; last = t;
  // If the device is struggling, draw fewer pixels rather than fewer frames.
  if (raw > 22 && raw < 200) { if (++slow > 40 && q > .5) { q *= .78; slow = 0; } } else slow = Math.max(0, slow - .25);
  const to = (a, b, s) => a + (b - a) * (1 - Math.exp(-s * dt)); p.x = to(p.x, p.tx, 10); p.y = to(p.y, p.ty, 10); p.z = to(p.z, p.tz, 4); vel = to(vel, push, 8); push *= Math.exp(-7 * dt);
  const fade = turning(); let more = fade;
  for (const j of joins) {
    if (!j.near) continue; const y = j.line.getBoundingClientRect().top; if (y - j.tall > h || y < bar) continue; if (!j.el.offsetHeight) { j.line.hidden = true; continue; } j.line.hidden = false;
    if (fade || !j.c) tint(j);
    if (!j.strip) { let s = strips.find(s => s.free && !s.dead); if (!s && strips.length < 3) strips.push(s = new Strip()); if (!s || s.dead) continue; s.free = false; j.strip = s; s.cv.style.height = j.tall + 'px'; j.line.append(s.cv); }
    if (!j.strip.ok) continue; // On the home page the words stand right down to the bottom of the window, so there an edge grows out of its join as it climbs.
    let e = (LIFT[j.type] || 0) * j.a; if (home && filmed) { const g = Math.min(1, Math.max(0, (h - y) / (h * .36))); e -= (1 - g * g * (3 - 2 * g)) * j.a * 1.5; }
    for (let i = 0; i < COLS; i++) { j.heat[i] = to(j.heat[i], j.want[i], 7); j.want[i] = Math.min(1, j.want[i] + dt * .16); }
    j.y = y; j.strip.paint(j, still ? 4 : t / 1000, e, y); more = more || !still;
  }
  if (more) raf = requestAnimationFrame(loop);
}

export const edges = {
  // Powder landing at x, y (in window pixels) knocks the edge down there.
  hit(x, y, f = .05) { for (const j of joins) if (j.strip && y > j.y - j.a * 1.5 && y < j.y + j.a * .4) { const c = Math.round(x / W * (COLS - 1)); for (let o = -2; o < 3; o++) if (j.want[c + o] !== undefined) j.want[c + o] = Math.max(.08, j.want[c + o] - f / (1 + Math.abs(o))); return true; } },
  refresh() { joins.forEach(j => { if (j.near) tint(j); }); kick(); },
  start() {
    const all = [...$$('main > section'), $('.foot')].filter(Boolean), name = el => Object.keys(DEF).find(c => el.classList.contains(c)) || (el.matches('.foot') ? 'black' : 'paper');
    all.forEach((el, i) => {
      if (!i) return; const k = name(el), type = el.dataset.edge || (k === name(all[i - 1]) ? 'none' : el.matches('.foot') ? 'shapes' : DEF[k] || 'cloud'); if (!KIND[type]) return;
      const line = document.createElement('div'); line.className = 'edge'; line.setAttribute('aria-hidden', 'true'); el.before(line); joins.push(line.join = { el, line, type, i, heat: new Float32Array(COLS).fill(1), want: new Float32Array(COLS).fill(1) });
    });
    // Two are made ready while nothing is moving. No screen shows more than two joins at a time.
    const ahead = n => { if (strips.length < Math.min(n, joins.length)) { const s = new Strip(); s.free = true; strips.push(s); } }; setTimeout(ahead, 250, 1); setTimeout(ahead, 900, 2);
    measure(); addEventListener('resize', measure); lastY = scrollY;
    addEventListener('scroll', () => { push = Math.min(1, Math.abs(scrollY - lastY) / 70); lastY = scrollY; kick(); }, { passive: true });
    addEventListener('lights', () => edges.refresh()); document.addEventListener('visibilitychange', kick); addEventListener('pageshow', () => { cancelAnimationFrame(raf); raf = 0; edges.refresh(); });
    let rest; addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; p.tx = e.clientX; p.ty = e.clientY; p.tz = 1; clearTimeout(rest); rest = setTimeout(() => { p.tz = 0; }, 900); }, { passive: true });
  },
};
