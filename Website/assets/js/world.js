// The backdrop behind every page. Sections have no edges of their own: each one burns, pours, foams or sparks its way over the one before.
import { still, night, turning } from './site.js';

const KIND = { none: 0, flame: 1, goo: 2, gas: 3, bolt: 4, cloud: 5, shapes: 6, wave: 7, foam: 8 }, COLS = 32, MAXE = 4;
// First and second rim colours for each kind, by day and by night.
const RIM = {
  flame: [['#ffb300', '#f4600c'], ['#ff7a1a', '#c2320a']], goo: [['#8a1004', '#ffb84a'], ['#5e2a00', '#c96a10']], gas: [['#bfe6ff', '#3f8fe8'], ['#7cc4ff', '#1d5fae']], bolt: [['#ffde00', '#ffffff'], ['#b9f58a', '#e9ffd8']],
  cloud: [['#8d8c88', '#d3d2cd'], ['#55694a', '#2c3a26']], shapes: [['#d6200f', '#14120f'], ['#d6200f', '#b9f58a']], wave: [['#8fc3ff', '#2f6cc9'], ['#4f9be0', '#1b4c8c']], foam: [['#9fc2ef', '#dbe7f6'], ['#6f9a63', '#33482c']], none: [['#000', '#000'], ['#000', '#000']],
};
const DEF = { red: 'flame', blue: 'wave', yellow: 'shapes', grey: 'foam', black: 'bolt', orange: 'goo' };
const rgb = h => { h = h.trim(); if (h[0] !== '#') { const n = h.match(/[\d.]+/g)?.map(Number) || [0, 0, 0]; return (h.startsWith('rgb') ? n.slice(0, 3).map(x => x / 255) : n.slice(0, 3)); } h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };

const FRAG = `#version 300 es
precision highp float;out vec4 o;
uniform vec2 res;uniform float t,dpr,vel;uniform vec3 ptr,col0;uniform int n;uniform vec3 cm[${MAXE}],r1[${MAXE}],r2[${MAXE}];uniform vec4 ed[${MAXE}];uniform float heat[${COLS}];
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
float h(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float ht(float u){float x=clamp(u,0.,1.)*${COLS - 1}.;int i=int(floor(x));return mix(heat[i],heat[min(i+1,${COLS - 1})],fract(x));}
float smin(float a,float b,float k){float q=max(k-abs(a-b),0.)/k;return min(a,b)-q*q*k*.25;}
float aa(float d,float w){return 1.-smoothstep(-w,w,d);}
// How far the pointer leans on the edge at this point: 0 to 1.
float lean(vec2 p,float s){vec2 d=(p-ptr.xy)/s;return ptr.z*exp(-dot(d,d));}
float puffs(vec2 p,float e,float A,float c,float seed,float up,float k){
  float d=p.y-e-A*.16,id=floor(p.x/c);
  for(int i=-2;i<=2;i++){float j=id+float(i),a=h1(j+seed),b=h1(j*1.7+seed+9.);vec2 q=vec2((j+.5+(a-.5)*.6)*c,e+up+A*(.42*b+.07*sin(t*(.5+a)+b*6.3)-.05));d=smin(d,length(p-q)-c*(.5+.42*a),k);}
  return d;}
float shape(vec2 q,float r,float k){if(k<1.){q.y+=r*.18;q.x=abs(q.x);return max(q.x*.8944+q.y*.4472-r*.62,-q.y-r*.62);}if(k<2.){q=abs(q);return max(q.x,q.y)-r*.82;}return length(q)-r*.95;}
void main(){
  vec2 p=gl_FragCoord.xy/dpr;vec3 c=col0;float px=.75/dpr+.25;
  for(int i=0;i<n;i++){
    float e=ed[i].x,A=ed[i].z,S=ed[i].w;int k=int(ed[i].y);float y=p.y-e;
    if(y>A*2.1)continue;
    if(y<-A*.5||k==0){if(y<=0.)c=cm[i];continue;}
    float l=lean(p,A*1.1),H=ht(p.x/res.x),Y=y/A,go=A*(1.+vel*.35);
    if(k==1||k==3){
      float f=k==3?2.3:1.,X=p.x/A*f+S*7.;Y/=(1.+vel*.4);
      float q=ns(vec2(X*4.6,Y*1.5-t*1.9))*.58+ns(vec2(X*9.5+9.,Y*3.1-t*3.2))*.3+ns(vec2(X*19.,Y*6.5-t*5.))*.12;
      float sw=(ns(vec2(X*1.6,Y*1.4-t*1.1))-.5)*.16*Y,a=H*(1.-.72*l),lump=(k==3?.62:.45)+(k==3?.5:.85)*ns(vec2((X+sw)*(k==3?1.6:1.5)+3.,t*.4));
      float v=a*(lump*1.05+.1)-Y*.98+(q-.5)*(k==3?.9:1.25)*smoothstep(-.05,.45,Y),w=clamp(fwidth(v)*1.1,.004,.06);
      if(Y<0.)v=max(v,.5*min(1.,-Y*8.));
      c=mix(c,r1[i],smoothstep(.02-w,.02+w,v));c=mix(c,r2[i],smoothstep(.17-w,.17+w,v));c=mix(c,cm[i],smoothstep(.34-w,.34+w,v));if(Y<-.12)c=cm[i];
    }else if(k==4){
      float T=floor(t*11.),cw=A*.17,x=p.x/cw+S*5.,j=floor(x),f=fract(x);
      float a=pow(h(vec2(j,T)),3.2),b=pow(h(vec2(j+1.,T)),3.2),z=mix(a,b,f)*(.75+l*1.5)*H+.1*abs(fract(p.x/cw*.5)*2.-1.);
      float d=y-go*z,sl=2.6;
      c=mix(c,r1[i],aa((d-A*.085)/sl,px));c=mix(c,r2[i],aa((d-A*.03)/sl,px));c=mix(c,cm[i],aa(d/sl,px));
    }else if(k==5||k==8||k==2){
      float cw=k==5?A*.62:k==8?A*.34:A*.95,sm=k==2?A*.5:k==5?A*.06:.01,lift=l*A*(k==2?.3:-.3)+vel*A*.2;
      vec2 q=vec2(p.x+S*300.,p.y);float g=k==2?.7:1.;
      float d3=puffs(q,e,go*g,cw,3.,lift+A*.3*g,sm),d2=puffs(q,e,go*g,cw*.92,21.,lift+A*.14*g,sm),d1=puffs(q,e,go*g,cw*.86,47.,lift,sm);
      if(k!=5){float bc=cw*(k==8?.8:1.1),j=floor(q.x/bc);for(int m=-1;m<=1;m++){float u=j+float(m),a=h1(u+61.),f=fract(t*(.05+.07*a)*(k==8?1.4:1.)+a*7.);vec2 b=vec2((u+.5+.3*sin(t*.7+a*9.))*bc,e+A*(.45+1.45*f)*g);float r=bc*(.09+.2*a)*(1.-f*f);float D=length(q-b)-r;if(k==8){d3=min(d3,D);d1=min(d1,length(q-b-r*vec2(-.1,.1))-r*.72);}else d3=smin(d3,D,sm*.5);}}
      c=mix(c,r1[i],aa(d3,px));c=mix(c,r2[i],aa(d2,px));c=mix(c,cm[i],aa(d1,px));
    }else if(k==6){
      float cw=A*.74;vec2 q=vec2(p.x+S*90.,p.y);float j=floor(q.x/cw),d=y,D=y,E=y;
      for(int m=-1;m<=1;m++){float u=j+float(m),a=h1(u+S),b=.5+.5*sin(t*(.5+.5*a)+a*20.);vec2 z=q-vec2((u+.5)*cw,e+A*(.02+.2*b+.3*a)+l*A*.35+vel*A*.2);float s=mod(u,3.),r=cw*.54;d=min(d,shape(z,r,s));float a2=h1(u+S+5.);vec2 w=q-vec2((u+.5+.45*(a2-.5))*cw,e+A*(.42+.45*a2+.16*sin(t*.8+a2*9.))+l*A*.6);float s2=mod(u+1.,3.);D=min(D,shape(w,cw*(.2+.12*a2),s2));vec2 w2=q-vec2((u+.1)*cw,e+A*(.3+.75*h1(u+S+8.)+.12*sin(t+a2*5.))+l*A*.9);E=min(E,shape(w2,cw*.13,mod(u+2.,3.)));}
      c=mix(c,r1[i],aa(D,px));c=mix(c,r2[i],aa(E,px));c=mix(c,cm[i],aa(d,px));
    }else if(k==7){
      float x=p.x/A,dx=(p.x-ptr.x)/A,rp=ptr.z*exp(-dx*dx*.35)*sin(dx*5.-t*7.)*.16,a1=.26+.12*vel;
      float w1=.42+a1*sin(x*.9+t*.9)+.09*sin(x*2.3-t*1.4)+rp,w2=.3+a1*sin(x*.8+1.7+t*.7)+.07*sin(x*2.9+t*1.7)+rp*.8,w3=.1+.2*sin(x*.7+3.6+t*1.1)+.06*sin(x*2.6-t*1.2)+rp*.6;
      c=mix(c,r1[i],aa(y-A*w1,px));c=mix(c,r2[i],aa(y-A*w2,px));c=mix(c,cm[i],aa(y-A*w3,px));
    }
  }
  o=vec4(c,1.);
}`;

const KEYS = ['yellow', 'red', 'blue', 'grey', 'black', 'orange'];

class World {
  constructor() {
    const cv = this.cv = document.createElement('canvas'); cv.className = 'world'; cv.setAttribute('aria-hidden', 'true');
    const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return;
    const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = this.pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}')); const fs = sh(gl.FRAGMENT_SHADER, FRAG); gl.attachShader(pr, fs); gl.linkProgram(pr);
    // The browser builds the drawing program on the side. The page shows its plain colours until it is ready.
    const side = gl.getExtension('KHR_parallel_shader_compile'), wait = () => side && !gl.getProgramParameter(pr, side.COMPLETION_STATUS_KHR) ? setTimeout(wait, 30) : this.start(fs); this.ready = new Promise(r => { this.done = r; }); wait();
  }
  start(fs) {
    const { cv, gl, pr } = this;
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(fs)); this.dead = true; return this.done(); }
    gl.useProgram(pr); this.u = k => (this.us ||= {})[k] ??= gl.getUniformLocation(pr, k); gl.bindVertexArray(gl.createVertexArray());
    this.heat = new Float32Array(COLS).fill(1); this.want = new Float32Array(COLS).fill(1); this.p = { x: innerWidth / 2, y: 0, tx: innerWidth / 2, ty: 0, z: 0, tz: 0 }; this.vel = 0; this.q = 1; this.slow = 0;
    document.body.prepend(cv);
    this.top = document.querySelector('.top'); this.read(); this.size();
    addEventListener('resize', () => this.size()); addEventListener('scroll', () => { const y = scrollY; this.push = Math.min(1, Math.abs(y - (this.y ?? y)) / 70); this.y = y; this.kick(); }, { passive: true });
    addEventListener('lights', () => { this.tint(); this.kick(); }); document.addEventListener('visibilitychange', () => this.kick());
    addEventListener('pointermove', e => { this.p.tx = e.clientX; this.p.ty = e.clientY; this.p.tz = 1; clearTimeout(this.pt); this.pt = setTimeout(() => { this.p.tz = 0; }, 900); }, { passive: true });
    new ResizeObserver(() => this.kick()).observe(document.body);
    cv.addEventListener('webglcontextlost', () => { document.documentElement.classList.remove('worldly'); this.dead = true; });
    this.ok = true; this.draw(still ? 4 : performance.now() / 1000); document.documentElement.classList.add('worldly'); this.kick(); this.done();
  }
  read() {
    this.s = [...document.querySelectorAll('main > section, body > .foot')].map((el, i) => {
      const k = KEYS.find(c => el.classList.contains(c)) || (el.matches('.foot') ? 'black' : 'paper'), was = this.s?.[i];
      return { el, k, type: el.dataset.edge || (el.matches('.foot') ? 'shapes' : DEF[k] || 'cloud'), amp: +el.dataset.amp || 0, over: was?.over };
    });
    // Two neighbours in one colour need no edge between them.
    this.s.forEach((s, i) => { const b = this.s[i - 1]; if (b && b.k === s.k && !s.el.dataset.edge) s.type = 'none'; }); this.tint();
  }
  // The colours come from the page itself, at every step of a fade, so the backdrop and the page are never out of step.
  tint() {
    const cs = getComputedStyle(document.documentElement), n = night(), c = {}; for (const k of [...KEYS, 'paper']) c[k] = rgb(cs.getPropertyValue('--' + k));
    this.ink = [rgb(cs.getPropertyValue('--on-yellow')), rgb(cs.getPropertyValue('--ink'))]; this.under = null;
    for (const s of this.s) { s.c = c[s.k]; s.rim = [0, 1].map(i => rgb(RIM[s.type][0][i]).map((v, j) => v + (rgb(RIM[s.type][1][i])[j] - v) * n)); }
  }
  paint(el, hex) { const s = this.s.find(x => x.el === el); if (s) { s.over = hex && rgb(hex); this.kick(); } }
  size() { this.w = innerWidth; this.h = this.cv.clientHeight || innerHeight; const d = this.d = Math.min(devicePixelRatio, 2, Math.max(1, Math.sqrt(4.4e6 / (this.w * this.h)))) * this.q; this.cv.width = Math.round(this.w * d); this.cv.height = Math.round(this.h * d); this.gl.viewport(0, 0, this.cv.width, this.cv.height); this.kick(); }
  // Powder landing at x, y (in window pixels) knocks the edge down there.
  hit(x, y, f = .05) { if (!this.edges) return; for (const e of this.edges) if (y > e.y - e.a * 1.5 && y < e.y + e.a * .4) { const c = Math.round(x / this.w * (COLS - 1)); for (let o = -2; o < 3; o++) if (this.want[c + o] !== undefined) this.want[c + o] = Math.max(.08, this.want[c + o] - f / (1 + Math.abs(o))); this.kick(); return true; } }
  kick() { if (this.run || this.dead || document.hidden || !this.gl) return; this.run = true; this.last = performance.now(); requestAnimationFrame(t => this.loop(t)); }
  loop(t) {
    if (document.hidden || this.dead) { this.run = false; return; }
    const raw = t - this.last, dt = Math.min(.05, raw / 1000); this.last = t;
    // If the device is struggling, draw fewer pixels rather than fewer frames.
    if (turning()) this.tint();
    if (raw > 22 && raw < 200) { if (++this.slow > 40 && this.q > .5) { this.q *= .78; this.slow = 0; this.size(); } } else this.slow = Math.max(0, this.slow - .25);
    const k = (a, b, s) => a + (b - a) * (1 - Math.exp(-s * dt)), p = this.p;
    p.x = k(p.x, p.tx, 10); p.y = k(p.y, p.ty, 10); p.z = k(p.z, p.tz, 4); this.vel = k(this.vel, this.push || 0, 8); this.push = (this.push || 0) * Math.exp(-7 * dt);
    for (let i = 0; i < COLS; i++) { this.heat[i] = k(this.heat[i], this.want[i], 7); this.want[i] = Math.min(1, this.want[i] + dt * .16); }
    this.draw(still ? 4 : t / 1000);
    if ((this.moving && !still) || turning()) requestAnimationFrame(x => this.loop(x)); else this.run = false;
  }
  draw(t) {
    const { gl, u, w, h } = this, base = Math.min(h * .2, w * .3), home = document.documentElement.dataset.page === 'index', E = []; let first = null, under = null; const bar = (this.top?.offsetHeight || 0) + 1;
    for (const s of this.s) {
      const r = s.el.getBoundingClientRect(), a = (s.amp ? s.amp / 100 * h : home ? base : Math.min(base * .62, 104)); let late = 0; if (!r.height) continue;
      // On the home page the words stand right down to the bottom of the window, so an edge comes in a little behind its scene and catches up as it climbs.
      if (home && s.type !== 'none') { const g = Math.min(1, Math.max(0, (h - r.top) / (h * .38))); late = a * 1.45 * (1 - g * g * (3 - 2 * g)); }
      if (r.top <= bar && r.bottom > bar) under = s;
      if (r.bottom < 0) continue; if (r.top > h + a * 2) break;
      if (!first) { first = s; continue; }
      if (E.length < MAXE) E.push({ s, y: r.top + late, a: s.type === 'none' ? 1 : a });
    }
    if (under && (under !== this.under || under.over !== this.uo)) {
      this.under = under; this.uo = under.over; const c = under.over || under.c, st = document.documentElement.style, lum = c[0] * .3 + c[1] * .59 + c[2] * .11, css = v => `rgb(${v.map(x => Math.round(x * 255))})`;
      st.setProperty('--bar-bg', css(c)); st.setProperty('--bar-fg', night() > .5 ? css(this.ink[1]) : lum < .45 ? '#fff' : '#14120f'); this.top.classList.toggle('on-red', under.k === 'red');
    }
    this.edges = E; this.moving = E.some(e => e.s.type !== 'none');
    const f = (k, ...v) => gl['uniform' + v.length + 'f'](u(k), ...v);
    f('res', w, h); f('t', t % 1000); f('dpr', this.d); f('vel', this.vel); f('ptr', this.p.x, h - this.p.y, this.p.z); f('col0', ...((first?.over || first?.c) || [1, 1, 1])); gl.uniform1i(u('n'), E.length); gl.uniform1fv(u('heat'), this.heat);
    const cm = [], r1 = [], r2 = [], ed = []; E.forEach((e, i) => { cm.push(...(e.s.over || e.s.c)); r1.push(...e.s.rim[0]); r2.push(...e.s.rim[1]); ed.push(h - e.y, KIND[e.s.type], e.a, this.s.indexOf(e.s)); });
    if (E.length) { gl.uniform3fv(u('cm'), cm); gl.uniform3fv(u('r1'), r1); gl.uniform3fv(u('r2'), r2); gl.uniform4fv(u('ed'), ed); }
    // Only the strips where something moves are worked out point by point. Everything between them is one flat colour.
    const H = this.cv.height, flat = (c, lo, hi) => { lo = Math.max(0, lo); hi = Math.min(H, hi); if (hi <= lo) return; gl.scissor(0, lo, this.cv.width, hi - lo); gl.clearColor(...c, 1); gl.clear(gl.COLOR_BUFFER_BIT); };
    gl.enable(gl.SCISSOR_TEST); let y = H, c = first?.over || first?.c || [1, 1, 1];
    for (const e of E) { const n = e.s.type === 'none', b = h - e.y, hi = Math.min(y, Math.ceil((n ? b : b + e.a * 2.1) * this.d)), lo = Math.min(hi, Math.floor((n ? b : b - e.a * .52) * this.d)); flat(c, hi, y); if (hi > lo && hi > 0) { gl.scissor(0, Math.max(0, lo), this.cv.width, hi - Math.max(0, lo)); gl.drawArrays(gl.TRIANGLES, 0, 3); } y = lo; c = e.s.over || e.s.c; }
    flat(c, 0, y); this.t = t;
  }
}
let w; try { w = new World(); } catch (e) { console.error(e); }
await w?.ready;
export const world = w?.ok ? w : null;
