/* Insidorna i Matens resa och Syrets resa: egna små 3D-världar som resan dyker in i.
   Motorn här ritar världen till en bild och lägger den över kroppen med en rund öppning som växer.
   Allt i världarna räknas ut ur tiden (sekunder in i tagningen), så paus, reglage och fart fungerar av sig själva.
   Världarna ligger i inuti-mat.js och inuti-syre.js. Allt är förenklat och byggt i kod, inga bilder. */
import * as THREE from "three";
import {YT, brusBild} from "./ytor.js?v=2";
const V3 = THREE.Vector3, TAU = Math.PI*2;
export const kl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const sm = (a, b, x) => { x = kl((x-a)/(b-a)); return x*x*(3-2*x); };
export const mx = (a, b, t) => a+(b-a)*t;
export const br = x => x-Math.floor(x);
export const slump = (s = 7) => () => (s = (s*16807) % 2147483647)/2147483647;
export const v3 = (x, y, z) => new V3(x, y, z);

/* ---------- Vägen genom ett rör ---------- */
export class Bana {
  constructor(p, n = 400) {
    const c = new THREE.CatmullRomCurve3(p.map(q => new V3(...q)), false, "centripetal"); c.arcLengthDivisions = n*2;
    this.P = c.getSpacedPoints(n); this.n = n; this.L = c.getLength(); this.T = []; this.N = []; this.B = [];
    for (let i = 0; i <= n; i++) this.T.push(this.P[Math.min(n, i+1)].clone().sub(this.P[Math.max(0, i-1)]).normalize());
    let a = Math.abs(this.T[0].y) < .9 ? new V3(0, 1, 0) : new V3(0, 0, 1); a.addScaledVector(this.T[0], -a.dot(this.T[0])).normalize();
    for (let i = 0; i <= n; i++) { a = a.clone(); a.addScaledVector(this.T[i], -a.dot(this.T[i])).normalize(); this.N.push(a); this.B.push(this.T[i].clone().cross(a)); }
  }
  _i(s) { const f = kl(s/this.L)*this.n, i = Math.min(this.n-1, f|0); this.f = f-i; return i; }
  pos(s, ut = new V3()) { const i = this._i(s); ut.copy(this.P[i]).lerp(this.P[i+1], this.f); const e = s < 0 ? s : s > this.L ? s-this.L : 0; if (e) ut.addScaledVector(this.T[e < 0 ? 0 : this.n], e); return ut; }
  tan(s, ut = new V3()) { const i = this._i(s); return ut.copy(this.T[i]).lerp(this.T[i+1], this.f).normalize(); }
  /* punkt på avståndet r från mitten i riktning th (0 = uppåt) */
  vid(s, r, th, ut = new V3()) { this.pos(s, ut); const i = this._i(s); return ut.addScaledVector(this.N[i], Math.cos(th)*r).addScaledVector(this.B[i], Math.sin(th)*r); }
}

/* ---------- Vävnad: fuktig yta med brus, fina ådror och ljus som lyser igenom kanten ---------- */
const BRUS = `precision highp sampler3D; uniform sampler3D uBrus; uniform float uT;
  vec4 B(vec3 p) { return texture(uBrus, p); } vec4 BL(vec3 p) { return textureLod(uBrus, p, 0.); }`;
export class Vav extends THREE.MeshStandardMaterial {
  constructor(o = {}) {
    const {farg = "", vert = "", rad = "", fore = "", uni = {}, genom = .25, ...p} = o; super({roughness:.4, envMapIntensity:.35, ...p});
    Object.assign(this, {farg, vert, rad, fore, genom}); this.uni = {uT:{value:0}, ...uni};
  }
  customProgramCacheKey() { return "vav"+this.farg+this.vert+this.rad+this.fore+this.genom; }
  onBeforeCompile(sh) {
    brusBild(); sh.uniforms.uBrus = YT.uBrus; Object.assign(sh.uniforms, this.uni);
    const u = Object.keys(this.uni).filter(k => k !== "uT").map(k => `uniform ${typeof this.uni[k].value === "number" ? "float" : this.uni[k].value.isColor ? "vec3" : "vec"+(this.uni[k].value.isVector4 ? 4 : this.uni[k].value.isVector3 ? 3 : 2)} ${k};`).join("\n");
    sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
      ${BRUS}\n${u}\nattribute vec4 _d; varying vec3 vP; varying vec4 vD; ${this.rad ? "attribute vec3 _n, _t;" : ""}\n${this.fore}\n${this.rad ? "float rad(float s, float th) {"+this.rad+"}" : ""}`)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
      vec3 pos = position; vD = _d;
      ${this.rad ? `{ float s = _d.x, th = _d.y, r = rad(s, th), e = .03, rs = (rad(s+e, th)-r)/e, rt = (rad(s, th+e)-r)/e/max(r, .05);
        objectNormal = normalize(-_n + _t*rs + cross(_t, _n)*rt); pos = position + _n*r; vD.z = r; }` : ""}
      vP = pos;
      #ifdef USE_INSTANCING
        vP += instanceMatrix[3].xyz*.37;
      #endif
      { ${this.vert} }`)
      .replace("#include <begin_vertex>", "vec3 transformed = pos;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
      ${BRUS}\n${u}\nvarying vec3 vP; varying vec4 vD; float yH = 0., yRu = .4, yG = 0.; vec3 yGl = vec3(0.);
      float ador(vec3 p) { float g = B(p*.3).r; vec3 q = p+(g-.5)*.5; return max(smoothstep(.70,.95,B(q*.34).a)*smoothstep(.4,.6,g), smoothstep(.78,.97,B(q*.9).a)*.55); }
      ${this.fore}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      { vec3 c = diffuseColor.rgb, glod = vec3(0.); float h = 0., ru = roughness, genom = ${this.genom.toFixed(3)}, alfa = 1.;
        ${this.farg}
        diffuseColor.rgb = c; diffuseColor.a *= alfa; yH = h; yRu = ru; yG = genom; yGl = glod; }`)
      .replace("#include <roughnessmap_fragment>", "float nara_ = smoothstep(3.2, .5, length(vViewPosition)); float roughnessFactor = clamp(yRu + .22*nara_, .06, 1.);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
        float det = dot(sx, r1)*faceDirection; vec3 gr = (1.-.72*nara_)*sign(det)*(dFdx(yH)*r1 + dFdy(yH)*r2), nn = abs(det)*normal - gr; if (dot(nn, nn) > 1e-20) normal = normalize(nn); }`)
      .replace("#include <opaque_fragment>", `
      { float k = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.2); vec3 f = diffuseColor.rgb;
        outgoingLight += f*sqrt(max(f, 0.))*k*yG*1.6 + yGl; }
      #include <opaque_fragment>`);
  }
}

/* ---------- Former ---------- */
export function rorForm(b, {s0 = 0, s1 = b.L, ns = 220, nt = 96} = {}) {
  const n = (ns+1)*(nt+1), P = new Float32Array(n*3), N = new Float32Array(n*3), D = new Float32Array(n*4), T = new Float32Array(n*3), I = [], p = new V3(), q = new V3(), t = new V3(); let k = 0;
  for (let i = 0; i <= ns; i++) { const s = mx(s0, s1, i/ns); b.pos(s, p); b.tan(s, t);
    for (let j = 0; j <= nt; j++, k++) { const th = j/nt*TAU; b.vid(s, 1, th, q).sub(p); P.set([p.x, p.y, p.z], k*3); N.set([q.x, q.y, q.z], k*3); T.set([t.x, t.y, t.z], k*3); D.set([s, th, 0, 0], k*4);
      if (i < ns && j < nt) { const a = k, c = k+1, d = k+nt+1; I.push(a, d, c, c, d, d+1); } } }
  const g = new THREE.BufferGeometry(); const f = (m, a, d) => g.setAttribute(m, new THREE.BufferAttribute(a, d));
  f("position", P, 3); f("normal", N.map(x => -x), 3); f("_n", N, 3); f("_t", T, 3); f("_d", D, 4); g.setIndex(I); return g;
}
/* yta ur ett avståndsfält ("surface nets"): f < 0 är hålrum (eller fast kropp om solid) */
export function natyta(f, a, b, h, {solid = false, d = null} = {}) {
  const nx = Math.ceil((b[0]-a[0])/h)+1, ny = Math.ceil((b[1]-a[1])/h)+1, nz = Math.ceil((b[2]-a[2])/h)+1, F = new Float32Array(nx*ny*nz), id = new Int32Array(nx*ny*nz).fill(-1), P = [], I = [], ix = (i, j, k) => (k*ny+j)*nx+i;
  for (let k = 0, q = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[q++] = f(a[0]+i*h, a[1]+j*h, a[2]+k*h);
  const E = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]], v = new Float32Array(8);
  for (let k = 0; k < nz-1; k++) for (let j = 0; j < ny-1; j++) for (let i = 0; i < nx-1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { v[c] = F[ix(i+(c&1), j+(c>>1&1), k+(c>>2))]; if (v[c] < 0) m++; } if (!m || m === 8) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [p, q] of E) if ((v[p] < 0) !== (v[q] < 0)) { const t = v[p]/(v[p]-v[q]); x += mx(p&1, q&1, t); y += mx(p>>1&1, q>>1&1, t); z += mx(p>>2, q>>2, t); n++; }
    id[ix(i, j, k)] = P.length/3; P.push(a[0]+(i+x/n)*h, a[1]+(j+y/n)*h, a[2]+(k+z/n)*h);
  }
  const fyr = (p, q, r, s, vand) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; vand ? I.push(p, s, r, p, r, q) : I.push(p, q, r, p, r, s); };
  for (let k = 1; k < nz-1; k++) for (let j = 1; j < ny-1; j++) for (let i = 1; i < nx-1; i++) {
    const o = F[ix(i, j, k)] < 0, vd = o !== solid;
    if (o !== F[ix(i+1, j, k)] < 0) fyr(id[ix(i, j-1, k-1)], id[ix(i, j, k-1)], id[ix(i, j, k)], id[ix(i, j-1, k)], vd);
    if (o !== F[ix(i, j+1, k)] < 0) fyr(id[ix(i-1, j, k-1)], id[ix(i-1, j, k)], id[ix(i, j, k)], id[ix(i, j, k-1)], vd);
    if (o !== F[ix(i, j, k+1)] < 0) fyr(id[ix(i-1, j-1, k)], id[ix(i, j-1, k)], id[ix(i, j, k)], id[ix(i-1, j, k)], vd);
  }
  const n = P.length/3, N = new Float32Array(n*3), D = new Float32Array(n*4), e = h*.45, w = solid ? 1 : -1;
  for (let i = 0; i < n; i++) { const x = P[i*3], y = P[i*3+1], z = P[i*3+2]; let p = f(x+e, y, z)-f(x-e, y, z), q = f(x, y+e, z)-f(x, y-e, z), r = f(x, y, z+e)-f(x, y, z-e); const l = w/(Math.hypot(p, q, r) || 1); N[i*3] = p*l; N[i*3+1] = q*l; N[i*3+2] = r*l; if (d) D.set(d(x, y, z), i*4); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("_d", new THREE.BufferAttribute(D, 4)); g.setIndex(I); return g;
}
export const smin = (a, b, k) => { const h = kl(.5+.5*(b-a)/k); return b+(a-b)*h-k*h*(1-h); };
/* röd blodkropp: skiva med grop på båda sidor */
export function blodkropp(n = 28, m = 12) {
  const p = [], y = x => .5*Math.sqrt(Math.max(0, 1-x*x))*(.207+2.003*x*x-1.123*x**4);
  for (let i = 0; i <= m; i++) { const x = Math.sin(i/m*Math.PI/2); p.push(new THREE.Vector2(x, -y(x))); } for (let i = m-1; i >= 0; i--) { const x = Math.sin(i/m*Math.PI/2); p.push(new THREE.Vector2(x, y(x))); }
  p[0].x = p[p.length-1].x = 0; return new THREE.LatheGeometry(p, n);
}
/* molekyl av kulor som sitter ihop: [[x, radie], ...] */
export function molekyl(k, d = 14) {
  const P = [], N = [], I = []; let o = 0;
  for (const [x, r, y = 0] of k) { const g = new THREE.SphereGeometry(r, d, d*.7|0), p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) P.push(p[i]+x, p[i+1]+y, p[i+2]); N.push(...g.attributes.normal.array); for (const q of g.index.array) I.push(q+o); o += p.length/3; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
export const O2 = () => molekyl([[-.42, .62], [.42, .62]]), CO2 = () => molekyl([[-.78, .5], [0, .6], [.78, .5]]);

/* ---------- Många likadana saker på en gång ---------- */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new V3(), _e = new THREE.Euler();
export class Svarm extends THREE.InstancedMesh {
  constructor(g, m, n, farger = false) { super(g, m, n); this.frustumCulled = false; if (farger) this.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1), 3); }
  satt(i, p, s, a = 0, b = 0, c = 0, q = null) { if (!(s > 0) && !s.isVector3) s = 1e-5; _s.isVector3 && (s.isVector3 ? _s.copy(s) : _s.setScalar(s)); this.setMatrixAt(i, _m.compose(p, q || _q.setFromEuler(_e.set(a, b, c)), _s)); }
  klar() { this.instanceMatrix.needsUpdate = true; if (this.instanceColor) this.instanceColor.needsUpdate = true; }
}
/* nära kameran krymper saker bort, så att inget fyller bilden */
export const nara = (p, c, a = .7, b = 1.6) => sm(a, b, p.distanceTo(c));
/* mjukt lysande prickar */
let glans = null;
export function glod(n, storlek, farg, moln = 0) {
  if (!glans) { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,.9)"); r.addColorStop(.25, "rgba(255,255,255,.35)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); glans = new THREE.CanvasTexture(c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n*3), 3)); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n*3), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({size:storlek, map:glans, color:farg, vertexColors:true, transparent:true, blending:moln ? THREE.NormalBlending : THREE.AdditiveBlending, opacity:moln || 1, depthWrite:false, fog:true})); p.frustumCulled = false;
  p.satt = (i, q, a) => { if (moln && a < .02) g.attributes.position.setXYZ(i, 0, -999, 0); else g.attributes.position.setXYZ(i, q.x, q.y, q.z); if (moln) a = 1; g.attributes.color.setXYZ(i, a, a, a); }; p.klar = () => { g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; }; return p;
}

/* ---------- En värld ---------- */
export class Varld {
  constructor(env, {dis = 0x1a0406, tat = .12, fov = 62} = {}) {
    this.scene = new THREE.Scene(); this.scene.environment = env; this.scene.background = new THREE.Color(dis); this.scene.fog = new THREE.FogExp2(dis, tat);
    this.cam = new THREE.PerspectiveCamera(fov, 1, .02, 120); this.scene.add(this.cam); this.fov = fov; this.mat = []; this.et = []; this.U = {uT:{value:0}};
    this.lampa = new THREE.PointLight(0xffe6d2, 6, 0, 1.35); this.lampa.position.set(.35, .5, .1); this.cam.add(this.lampa);
    this.scene.add(new THREE.HemisphereLight(0xffcdbb, 0x2a0608, .30)); this.upp = () => {};
  }
  vav(o) { o.uni = {...(o.uni || {}), uT:this.U.uT}; return new Vav(o); }
  in(g, m) { const o = m ? new THREE.Mesh(g, m) : g; o.frustumCulled = false; this.scene.add(o); return o; }
  ljus(f, i, x, y, z, d = 1.4) { const l = new THREE.PointLight(f, i, 0, d); l.position.set(x, y, z); this.scene.add(l); return l; }
  /* etikett: text, punkt (vektor eller funktion av tiden), från, till */
  etikett(t, p, a, b) { this.et.push({t, p, a, b}); }
}

/* ---------- Motorn ---------- */
export function initInuti({R, env, VARLDAR}) {
  const klara = {}, ko = [], rt = new THREE.WebGLRenderTarget(4, 4, {type:THREE.HalfFloatType, samples:4});
  const U = {t:{value:rt.texture}, k:{value:1}, c:{value:new THREE.Vector2(.5, .5)}, a:{value:1}, ram:{value:new THREE.Color(0xff8a70)}, lugn:{value:0}};
  const duk = new THREE.Scene(), dc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const skiva = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms:U, transparent:true, depthTest:false, depthWrite:false,
    vertexShader:"varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader:`varying vec2 u; uniform sampler2D t; uniform float k, a, lugn; uniform vec2 c; uniform vec3 ram;
      void main(){ vec2 d = u-c; vec2 e = d*vec2(a, 1.); float an = atan(e.y, e.x), r = length(e)*(1.+.045*sin(an*3.+k*4.)+.03*sin(an*7.-k*6.));
        float R = k*k*(max(a, 1.)*.75+.45), s = mix(1.7-.7*k, 1., lugn), m = mix(smoothstep(R, R-.09-.05*k, r), k, lugn);
        vec3 f = texture2D(t, clamp(c+d*s, .002, .998)).rgb; float kant = (1.-lugn)*(1.-step(.999, k))*exp(-pow((r-R+.03)/.035, 2.));
        vec2 w = (u-.5)*vec2(1.1, 1.); f *= 1.-.55*smoothstep(.35, .85, length(w)); f += ram*kant*.55;
        gl_FragColor = vec4(f, max(m, kant*.8*step(.001, k)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));
  skiva.frustumCulled = false; duk.add(skiva);
  U.lugn.value = matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 0;
  const skapa = id => { if (!klara[id]) { const v = klara[id] = VARLDAR[id](env); v.upp(1); (R.compileAsync ? R.compileAsync(v.scene, v.cam) : R.compile(v.scene, v.cam)); } return klara[id]; };
  let nast = 0;
  /* bygg världarna en i taget medan inledningen går, så att det inte hackar när resan dyker in */
  function forbered(ids) { ko.length = 0; for (const i of ids) if (!klara[i]) ko.push(i); nast = performance.now()+900; }
  // se sig omkring: dra i bilden
  const blick = {x:0, y:0, ned:null, tid:0}, cv = R.domElement; let inne = false;
  cv.addEventListener("pointerdown", e => { if (inne) blick.ned = [e.clientX, e.clientY, blick.x, blick.y]; });
  addEventListener("pointermove", e => { if (blick.ned) { const k = 2.6/Math.min(innerWidth, innerHeight); blick.x = kl(blick.ned[2]+(e.clientX-blick.ned[0])*k, -2.4, 2.4); blick.y = kl(blick.ned[3]+(e.clientY-blick.ned[1])*k, -1.1, 1.1); } });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { blick.ned = null; blick.tid = performance.now(); });
  const ruta = document.createElement("div"); ruta.id = "inEt"; ruta.setAttribute("aria-hidden", "true"); document.body.appendChild(ruta); const tips = document.createElement("div"); tips.id = "inTips"; tips.textContent = "👀 Dra i bilden för att titta runt"; document.body.appendChild(tips); let visat = 0; const bubblor = [], sz = new THREE.Vector2(), p = new V3();
  function etiketter(v, t, k) {
    let n = 0; const W = innerWidth, H = innerHeight, tak = W < 760 ? 60 : 74, golv = document.getElementById("resa").getBoundingClientRect().top-12;
    if (v) for (const e of v.et) { const o = Math.min(sm(e.a, e.a+.5, t), 1-sm(e.b-.4, e.b, t))*sm(.85, 1, k); if (o < .02) continue;
      p.copy(typeof e.p === "function" ? e.p(t) : e.p).project(v.cam); const x = (p.x*.5+.5)*W, y = (.5-p.y*.5)*H; if (p.z > 1 || x < 12 || x > W-12 || y < tak || y > golv) continue;
      const b = bubblor[n] || (bubblor[n] = ruta.appendChild(document.createElement("div"))); n++; if (b.textContent !== e.t) { b.textContent = e.t; b._w = b.offsetWidth; }
      const w = (b._w || 80)/2+8; b.style.transform = `translate(${kl(x, w, W-w).toFixed(1)}px,${Math.max(tak+34, y).toFixed(1)}px)`; b.style.setProperty("--x", (x-kl(x, w, W-w)).toFixed(1)+"px"); b.style.opacity = o.toFixed(2); }
    for (; n < bubblor.length; n++) bubblor[n].style.opacity = 0;
  }
  /* tag = [{v, t, k}] : världar som syns just nu, k = hur öppen öppningen är */
  function rita(S, cam, tag, vy) {
    if (ko.length && performance.now() > nast) { skapa(ko.shift()); nast = performance.now()+250; }
    const W = innerWidth, H = innerHeight, full = tag.some(q => q.k >= .999); inne = tag.some(q => q.k > .5);
    if (!full || !tag.length) R.render(S, cam);
    if (!tag.length) { tips.classList.remove("pa"); blick.x = blick.y = 0; blick.ned = null; etiketter(null); return; }
    R.getDrawingBufferSize(sz); if (rt.width !== sz.x || rt.height !== sz.y) rt.setSize(sz.x, sz.y);
    if (!blick.ned && performance.now()-blick.tid > 1500) { blick.x *= .95; blick.y *= .95; }
    U.a.value = W/H; U.c.value.set(.5, .5+vy/H); let sist = null;
    for (const q of tag) { const v = skapa(q.v), c = v.cam; v.U.uT.value = q.t; c.fov = W/H < 1 ? Math.min(88, v.fov*1.28) : v.fov; c.aspect = W/H; c.setViewOffset(W, H, 0, vy, W, H); c.up.set(0, 1, 0); v.upp(q.t); c.rotateY(blick.x); c.rotateX(blick.y); c.updateMatrixWorld();
      R.setRenderTarget(rt); R.render(v.scene, c); R.setRenderTarget(null); U.k.value = q.k; const f = R.autoClear; R.autoClear = full && q === tag[0]; R.render(duk, dc); R.autoClear = f; if (q.k > .5) sist = q; }
    if (inne && !visat) visat = performance.now(); tips.classList.toggle("pa", inne && performance.now()-visat < 5200);
    etiketter(sist && klara[sist.v], sist ? sist.t : 0, sist ? sist.k : 0);
  }
  return {forbered, rita, dolj:() => { ko.length = 0; etiketter(null); inne = false; visat = 0; tips.classList.remove("pa"); }, klara, inne:() => inne};
}
