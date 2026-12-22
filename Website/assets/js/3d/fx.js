// Flames, powder, water and foam, drawn flat over and under a 3D stage. Everything here is in window pixels, measured from the bottom left.
import { THREE, damp, clamp } from './stage.js';
export const COLS = 28; const MAX = 460;
export class FX {
  constructor(stage) {
    this.stage = stage; this.heat = new Float32Array(COLS); this.want = new Float32Array(COLS).fill(1); this.flat = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1); this.back = new THREE.Scene(); this.front = new THREE.Scene(); const { heat } = this;
    const fire = this.fire = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { t: { value: 0 }, heat: { value: heat }, res: { value: new THREE.Vector2() }, zone: { value: new THREE.Vector4() }, day: { value: 1 }, gas: { value: 0 } },
    vertexShader: 'varying vec2 p;uniform vec2 res;void main(){p=uv*res;gl_Position=projectionMatrix*vec4(uv*res,0.,1.);}',
    fragmentShader: `precision highp float;varying vec2 p;uniform float t,day,gas;uniform float heat[${COLS}];uniform vec4 zone;
      float h(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}
      float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      float at(float u){float x=clamp(u,0.,1.)*${COLS - 1}.;int i=int(floor(x));return mix(heat[i],heat[min(i+1,${COLS - 1})],fract(x));}
      void main(){
        float u=(p.x-zone.x)/(zone.y-zone.x),y=(p.y-zone.z)/zone.w;if(y<0.||y>1.7||u<-.08||u>1.08)discard;
        float s=zone.w,X=p.x/s,Y=y;
        float q=n(vec2(X*4.6,Y*1.5-t*1.9))*.58+n(vec2(X*9.5+9.,Y*3.1-t*3.2))*.3+n(vec2(X*19.,Y*6.5-t*5.))*.12;
        float sway=(n(vec2(X*1.6,Y*1.4-t*1.1))-.5)*.13*y,m=clamp(1.-pow(abs(u+sway-.5)*2.,2.),0.,1.),e=smoothstep(-.02,.13,u+sway)*smoothstep(1.02,.87,u+sway)*mix(1.,sqrt(m),smoothstep(.02,.4,y)*.8);
        float a=at(u+sway)*e,lump=.5+.75*n(vec2(X*2.3+3.,t*.45)),v=a*(lump*1.05+.12)-y*.98+(q-.5)*1.25*smoothstep(-.05,.45,y),w=clamp(fwidth(v)*1.1,.004,.05);
        vec3 red=mix(vec3(1.,.24,.03),vec3(.84,.125,.06),day),org=vec3(1.,.5,.02),core=mix(vec3(1.,.93,.55),vec3(1.,.96,.72),day);
        red=mix(red,vec3(.12,.36,.86),gas);org=mix(org,vec3(.35,.66,1.),gas);core=mix(core,vec3(.9,.97,1.),gas);float k1=smoothstep(.10-w,.13+w,v),k2=smoothstep(.2,.46,v),k3=smoothstep(.56,.92,v);
        gl_FragColor=vec4(mix(mix(red,org,k2),core,k3),k1*smoothstep(.01,.07,a));
      }`,
  });
    this.sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fire); this.sheet.frustumCulled = false; this.back.add(this.sheet);
    const powder = this.powder = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { px: { value: 1 }, day: { value: 1 } },
    vertexShader: 'attribute vec3 d;varying float a,k;uniform float px;void main(){a=d.y;k=d.z;gl_Position=projectionMatrix*vec4(position,1.);gl_PointSize=d.x*px;}',
    fragmentShader: `varying float a,k;uniform float day;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.,s=smoothstep(1.,.15,r);vec3 c=mix(vec3(.93,.95,.86),vec3(1.,.995,.96)-.13*smoothstep(-.1,.5,q.y),day);
      if(k>.5&&k<1.5){s=smoothstep(1.,.8,r)*1.25;c=mix(vec3(.45,.72,1.),vec3(.85,.95,1.),smoothstep(.2,-.3,q.y));}if(k>1.5){s=smoothstep(1.,.9,r)*1.5;c=mix(vec3(.72,.82,.95),vec3(1.),smoothstep(.95,.62,length(q+vec2(.05,.05))*2.));}gl_FragColor=vec4(c,min(1.,s*a));}`,
  });
    this.pos = new Float32Array(MAX * 3); this.dat = new Float32Array(MAX * 3); this.P = Array.from({ length: MAX }, () => ({ l: 0 })); this.next = 0; this.owed = 0; this.live = false; this.lit = true; this.power = 1;
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('d', new THREE.BufferAttribute(this.dat, 3));
    this.cloud = new THREE.Points(g, powder); this.cloud.frustumCulled = false; this.front.add(this.cloud); this.zone = [0, 1]; this.floor = 0; this.h = 100;
  }
  size() { const { w, h, renderer } = this.stage; this.flat.right = w; this.flat.top = h; this.flat.updateProjectionMatrix(); this.fire.uniforms.res.value.set(w, h); this.powder.uniforms.px.value = renderer.getPixelRatio(); }
  place(x0, x1, floor, h) { this.zone = [x0, x1]; this.floor = floor; this.h = h; this.fire.uniforms.zone.value.set(x0, x1, floor - 2, h); }
  day(t, fire, powder = fire) { this.fire.uniforms.t.value = t; this.fire.uniforms.day.value = fire ? 1 : 0; this.powder.uniforms.day.value = powder ? 1 : 0; }
  puff(k, x, y, vx, vy, s, g, l) { const p = this.P[this.next++ % MAX]; Object.assign(p, { x, y, vx, vy, k, s: k ? s * .7 : s, g: k ? g * (k > 1 ? .22 : .1) : g }); p.l = p.L = l; }
  jet(kind, dt, x, y, dx, dy, level = 1) { const k = clamp(this.stage.w / 1200, .55, 1.25); this.owed += dt * 190; while (this.owed > 1) { this.owed--; const j = (Math.random() - .5) * .17, sp = (1050 + Math.random() * 380) * k * level, z = Math.random() * 16; this.puff(kind, x + dx * z, y + dy * z, (dx - dy * j) * sp, (dy + dx * j) * sp, (9 + Math.random() * 7) * k, (95 + Math.random() * 120) * k, 1 + Math.random() * .9); } }
  // The speed a jet must leave with to land dx, dy away, allowing for drag and for how it falls.
  reach(kind, dx, dy) { const c = kind ? 1.3 : 2.5, G = kind ? -620 : 24, T = clamp(Math.hypot(dx, dy) / 1250, .17, kind ? .75 : .7), e = c / (1 - Math.exp(-c * T)); return [dx * e, (dy - G * T / c) * e + G / c]; }
  step(dt, ground, touch) {
    const { P, zone, want, pos, dat } = this; this.live = false;
    for (let n = 0; n < MAX; n++) {
      const p = P[n]; if (p.l > 0) {
        this.live = true; p.l -= dt; const d = Math.exp(-(p.k ? 1.3 : 2.5) * dt); p.vx *= d; p.vy = p.vy * d + (p.k ? -620 : 24) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y < ground + 4) { p.y = ground + 4; p.vy = Math.abs(p.vy) * .16; p.vx *= .86; }
        if (this.lit && p.L - p.l > .1) { const u = (p.x - zone[0]) / (zone[1] - zone[0]); if (u > -.05 && u < 1.05 && p.y < this.floor + this.h * .6 && p.y > this.floor - 20) { const c = clamp(Math.round(u * (COLS - 1)), 0, COLS - 1); for (const [o, e] of [[0, 1], [-1, .6], [1, .6], [-2, .25], [2, .25]]) if (want[c + o] !== undefined) want[c + o] = Math.max(0, want[c + o] - dt * .62 * e * this.power); } }
        if (touch && n % 3 === 0) touch(p.x, p.y);
      }
      const age = p.L ? 1 - p.l / p.L : 1, on = p.l > 0; pos[n * 3] = p.x || 0; pos[n * 3 + 1] = p.y || 0; dat[n * 3] = on ? (p.s + p.g * Math.sqrt(age)) * 1.25 : 0; dat[n * 3 + 1] = on ? .62 * Math.pow(1 - age, 1.15) * Math.min(1, age * 14) : 0; dat[n * 3 + 2] = p.k || 0;
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.d.needsUpdate = true;
  }
  draw() { const { renderer: r, scene, camera } = this.stage; r.autoClear = false; r.clear(); if (this.lit) r.render(this.back, this.flat); r.clearDepth(); r.render(scene, camera); if (this.live) r.render(this.front, this.flat); }
}
