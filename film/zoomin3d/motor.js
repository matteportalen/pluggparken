/* Motorn till filmen Zooma in, ritad direkt i webbläsaren. Tio världar i var sin verkliga skala (hand.js, cell.js, trad.js, atom.js).
   Allt räknas ut ur filmens tid t (sekunder), så att paus, hopp, fart och baklänges fungerar av sig själva.
   Världarna har z uppåt och samma mått, kamera och tider som Blender-skripten i skript/zoomin3d/. */
import * as THREE from "three";
import {mergeVertices, mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
export {THREE, mergeVertices, mergeGeometries};
export const TAU = Math.PI*2, LINS = 40/36, G2R = Math.PI/180;
export const kl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { x = kl((x-a)/(b-a)); return x*x*(3-2*x); }, mx = (a, b, t) => a+(b-a)*t;
export const slump = (s = 7) => { const f = () => (s = (s*16807)%2147483647)/2147483647; f(); f(); f.u = (a, b) => a+(b-a)*f(); f.n = (m = 0, d = 1) => m+d*Math.sqrt(-2*Math.log(f()+1e-9))*Math.cos(TAU*f()); f.rikt = () => { const z = f()*2-1, a = f()*TAU, h = Math.sqrt(1-z*z); return v3(Math.cos(a)*h, Math.sin(a)*h, z); }; return f; };
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rgb = (r, g, b) => new THREE.Color().setRGB(r, g, b), LN = Math.log;
export const interp = (x, X, Y) => { if (x <= X[0]) return Y[0]; for (let i = 1; i < X.length; i++) if (x <= X[i]) return mx(Y[i-1], Y[i], (x-X[i-1])/(X[i]-X[i-1])); return Y[Y.length-1]; };
/* mjuk, monoton kurva genom [tid, värde]: landar mjukt, skjuter aldrig över */
export function kurva(...P) { const n = P.length, h = [], d = [], m = []; for (let i = 0; i < n-1; i++) { h[i] = P[i+1][0]-P[i][0]; d[i] = (P[i+1][1]-P[i][1])/h[i]; } m[0] = d[0]; m[n-1] = d[n-2]; for (let i = 1; i < n-1; i++) m[i] = d[i-1]*d[i] <= 0 ? 0 : 2*d[i-1]*d[i]/(d[i-1]+d[i]);
  return t => { if (t <= P[0][0]) return P[0][1]+m[0]*(t-P[0][0]); if (t >= P[n-1][0]) return P[n-1][1]+m[n-1]*(t-P[n-1][0]); let i = 0; while (t > P[i+1][0]) i++; const u = (t-P[i][0])/h[i], a = u*u, b = a*u; return (2*b-3*a+1)*P[i][1]+(b-2*a+u)*h[i]*m[i]+(3*a-2*b)*P[i+1][1]+(b-a)*h[i]*m[i+1]; }; }
/* brus i kod (0–1) */
const _r = slump(99), _g = new Float32Array(4096).map(() => _r()), gr = (x, y, z) => _g[(x&15)|(y&15)<<4|(z&15)<<8];
export const brus = (x, y, z = 0) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t*t*(3-2*t), a = f(x-X), b = f(y-Y), c = f(z-Z), l = (j, k) => mx(gr(X, Y+j, Z+k), gr(X+1, Y+j, Z+k), a); return mx(mx(l(0, 0), l(1, 0), b), mx(l(0, 1), l(1, 1), b), c); };
export const fbm = (x, y, z = 0) => brus(x, y, z)*.55+brus(x*2.1+5, y*2.1, z*2.1+9)*.3+brus(x*4.3, y*4.3+7, z*4.3)*.15;

/* 3D-brus som går runt, med decimaler så att ytorna inte blir trappiga: R moln, G fint korn, B celler, A trådar */
let BRUS = null;
export function brusBild() { if (BRUS) return BRUS; const N = 64, D = new Uint16Array(N**3*4), rn = slump(7), h16 = THREE.DataUtils.toHalfFloat;
  const git = f => { const g = new Float32Array(f**3).map(() => rn()), a = [], b = [], w = []; for (let i = 0; i < N; i++) { const x = i/N*f, k = Math.floor(x), t = x-k; a[i] = k; b[i] = (k+1)%f; w[i] = t*t*(3-2*t); } return (x, y, z) => { const l = (p, q) => { const o = (p*f+q)*f, s = g[o+a[x]]; return s+(g[o+b[x]]-s)*w[x]; }, p = l(a[z], a[y]), q = l(a[z], b[y]), r = l(b[z], a[y]), s = l(b[z], b[y]), u = p+(q-p)*w[y], v = r+(s-r)*w[y]; return u+(v-u)*w[z]; }; };
  const g4 = git(4), g8 = git(8), g16 = git(16), g32 = git(32), t1 = git(6), t2 = git(13), C = 6, px = new Float32Array(C**3*3).map(() => rn()); let i = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let d1 = 9, d2 = 9; const cx = x/N*C, cy = y/N*C, cz = z/N*C, X = cx|0, Y = cy|0, Z = cz|0;
    for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const k = ((((Z+c+C)%C)*C+(Y+b+C)%C)*C+(X+a+C)%C)*3, dx = X+a+px[k]-cx, dy = Y+b+px[k+1]-cy, dz = Z+c+px[k+2]-cz, d = dx*dx+dy*dy+dz*dz; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    D[i++] = h16(g4(x, y, z)*.45+g8(x, y, z)*.35+g16(x, y, z)*.2); D[i++] = h16(g32(x, y, z)*.55+g16(x, y, z)*.45); D[i++] = h16(Math.min(1, Math.sqrt(d2)-Math.sqrt(d1))); D[i++] = h16(1-Math.min(1, Math.abs(t1(x, y, z)*.7+t2(x, y, z)*.3-.5)*9)); }
  const t = new THREE.Data3DTexture(D, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return BRUS = t; }

/* ---------- Material ----------
   farg: GLSL som ändrar c (färg), h (höjd för ojämnheter), ru (matthet), genom (ljus i kanten), glod (eget ljus), alfa. nn = färdig normal i världens led om nnPa = true.
   vert: GLSL som ändrar pos och nor. sss: [färg, styrka] ljus som läcker runt kanten från huvudljuset. */
const BG = "precision highp sampler3D; uniform sampler3D uBrus; uniform float uT; vec4 B(vec3 p) { return texture(uBrus, p); } vec4 BL(vec3 p) { p = p*64.+.5; vec3 i = floor(p), f = p-i; f = f*f*f*(f*(f*6.-15.)+10.); return textureLod(uBrus, (i+f-.5)/64., 0.); }";
const typ = v => v.isTexture ? "sampler2D" : typeof v === "number" ? "float" : v.isColor || v.isVector3 ? "vec3" : v.isVector4 ? "vec4" : v.isMatrix3 ? "mat3" : Array.isArray(v) ? null : "vec2";
export class Mat extends THREE.MeshStandardMaterial {
  constructor(sc, o = {}) { const {farg = "", vert = "", fore = "", attr = "", vary = "", uni = {}, genom = .25, sss = null, klot = null, ...p} = o; super({roughness:.35, envMapIntensity:.45, ...p}); Object.assign(this, {farg, vert, fore, attr, vary, genom, sss, klot}); this.uni = {uT:sc.uT, uSolV:sc.uSolV, uSolF:sc.uSolF, ...(klot ? {uKl:klot} : {}), ...uni}; }
  customProgramCacheKey() { return ["zm", this.farg, this.vert, this.fore, this.attr, this.vary, this.genom, this.sss && this.sss.join(), !!this.klot].join("|"); }
  onBeforeCompile(sh) { sh.uniforms.uBrus = {value:brusBild()}; Object.assign(sh.uniforms, this.uni); const u = Object.keys(this.uni).filter(k => k !== "uT").map(k => `uniform ${typ(this.uni[k].value)} ${k};`).join("\n"), vy = this.vary.split(";").filter(x => x.trim()).map(x => "varying "+x+";").join("");
    sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>\n${BG}\n${u}\nattribute vec4 _d; ${this.attr} varying vec3 vP, vNo; varying vec4 vD; varying float vR; ${vy}\n${this.fore}`)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
        vec3 pos = position, nor = objectNormal; vD = _d; vP = pos; vR = .5;
        #ifdef USE_INSTANCING
          vR = fract(sin(float(gl_InstanceID)*12.9898+4.1)*43758.5453); vP += vec3(vR*7.3, vR*31.7, vR*57.1);
        #endif
        { ${this.vert}
        } objectNormal = nor; vNo = nor;`).replace("#include <begin_vertex>", "vec3 transformed = pos;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\n${BG}\n${u}\nvarying vec3 vP, vNo; varying vec4 vD; varying float vR; ${vy} uniform mat3 normalMatrix; float yH = 0., yRu = .4, yG = 0.; vec3 yGl = vec3(0.), nn = vec3(0.); bool nnPa = false;
        float ador(vec3 p) { float g = B(p*.3).r; vec3 q = p+(g-.5)*.5; return max(smoothstep(.70,.95,B(q*.34).a)*smoothstep(.4,.6,g), smoothstep(.78,.97,B(q*.9).a)*.55); }\n${this.fore}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      { vec3 c = diffuseColor.rgb, glod = vec3(0.); float h = 0., ru = roughness, genom = ${this.genom.toFixed(3)}, alfa = 1., fr = 1.-abs(dot(normalize(vNormal), normalize(vViewPosition)));
        ${this.farg}
        diffuseColor.rgb = c; diffuseColor.a *= alfa; yH = h; yRu = ru; yG = genom; yGl = glod; }`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(yRu, .05, 1.);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      if (nnPa) normal = normalize(normalMatrix*nn);
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1)*faceDirection; vec3 gr = sign(det)*(dFdx(yH)*r1+dFdy(yH)*r2), q = abs(det)*normal-gr; if (dot(q, q) > 1e-30) normal = normalize(q); }`)
      .replace("#include <opaque_fragment>", `{ float k = pow(1.-clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.2); vec3 f = diffuseColor.rgb; outgoingLight += f*sqrt(max(f, 0.))*k*yG*1.6+yGl;
        ${this.sss ? `float nl = dot(normal, uSolV), w = max(0., (nl+.55)/1.55); outgoingLight += f*vec3(${this.sss.slice(0, 3).map(x => (+x).toFixed(3)).join()})*uSolF*(w*w-max(nl, 0.)*.72)*step(0., w*w-max(nl, 0.)*.72)*${this.sss[3].toFixed(3)};` : ""}
        ${this.klot ? "vec3 kd = uKl.xyz+vViewPosition; float kq = max(length(kd), uKl.w), ko = max(0., dot(normal, kd/kq)*.6+.4)*uKl.w*uKl.w/(kq*kq); outgoingLight *= 1.-.72*ko;" : ""} }
      #include <opaque_fragment>`); }
}

/* ---------- Former ---------- */
export const klot = d => { const g = new THREE.IcosahedronGeometry(1, d); g.deleteAttribute("uv"); g.deleteAttribute("normal"); const m = mergeVertices(g, 1e-4); m.setAttribute("normal", m.attributes.position.clone()); return m; };
export const forma = (g, f) => { const a = g.attributes.position, p = v3(); for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); f(p, i); a.setXYZ(i, p.x, p.y, p.z); } g.computeVertexNormals(); return g; };
/* rör längs punkter; r tal eller funktion av index; färg läggs i _d.xyz, längd i _d.w */
export function ror(P, r, k = 8, farg = [1, 1, 1]) { const n = P.length, A = new Float32Array(n*(k+1)*3), N = new Float32Array(n*(k+1)*3), D = new Float32Array(n*(k+1)*4), I = [], T = v3(), M = v3(.13, .2, .97), Bi = v3(), q = v3(); let l = 0, o = 0;
  for (let i = 0; i < n; i++) { T.copy(P[Math.min(n-1, i+1)]).sub(P[Math.max(0, i-1)]).normalize(); if (!i) M.crossVectors(T, M).normalize(); else { M.addScaledVector(T, -M.dot(T)).normalize(); l += P[i].distanceTo(P[i-1]); } Bi.crossVectors(T, M); const rr = typeof r === "function" ? r(i, i/(n-1)) : r;
    for (let j = 0; j <= k; j++, o++) { const a = j/k*TAU; q.copy(M).multiplyScalar(Math.cos(a)).addScaledVector(Bi, Math.sin(a)); q.toArray(N, o*3); A[o*3] = P[i].x+q.x*rr; A[o*3+1] = P[i].y+q.y*rr; A[o*3+2] = P[i].z+q.z*rr; D[o*4] = farg[0]; D[o*4+1] = farg[1]; D[o*4+2] = farg[2]; D[o*4+3] = l; if (i < n-1 && j < k) { const c = o+k+1; I.push(o, o+1, c, c, o+1, c+1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(A, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("_d", new THREE.BufferAttribute(D, 4)); g.setIndex(I); return g; }
export const medFarg = (g, f, w = 0) => { const n = g.attributes.position.count, D = new Float32Array(n*4); for (let i = 0; i < n; i++) D.set([...f, w], i*4); g.setAttribute("_d", new THREE.BufferAttribute(D, 4)); return g; };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = v3(), _e = new THREE.Euler();
export class Svarm extends THREE.InstancedMesh { constructor(g, m, n) { super(g, m, n); this.frustumCulled = false; }
  satt(i, p, s, a = 0, b = 0, c = 0, q = null) { s.isVector3 ? _s.copy(s) : _s.setScalar(s > 0 ? s : 1e-6); this.setMatrixAt(i, _m.compose(p, q || _q.setFromEuler(_e.set(a, b, c, "ZYX")), _s)); } klar() { this.instanceMatrix.needsUpdate = true; } }

/* ---------- En värld ---------- */
export class Scen {
  constructor(M, {himmel = [.02, .02, .03], expo = 1, dim = null, env = null, svall = .22, sken = .045, mark = null, vyMax = [2.6, 1], skala = 1} = {}) {
    Object.assign(this, {M, expo, svall, sken, mark, vyMax, skala}); const S = this.S = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, .1, 100); this.uT = {value:0}; this.uSolV = {value:v3(0, 0, 1)}; this.uSolF = {value:rgb(1, 1, 1)}; this.pkt = {}; this.mal = v3(); this.d = 1; this.L = null;
    S.background = himmel.isTexture ? himmel : rgb(...himmel); if (dim) S.fog = new THREE.FogExp2(rgb(...dim), .001); if (env) S.environment = M.miljo(env);
  }
  mat(o) { return new Mat(this, o); }
  in(g, m, sk = true) { const o = m ? new THREE.Mesh(g, m) : g; o.frustumCulled = false; o.castShadow = o.receiveShadow = sk; this.S.add(o); return o; }
  /* huvudljuset, med skuggor. dir pekar mot ljuset */
  sol(dir, f, st, storlek = null, karta = 2048, mjuk = 1) { const l = this.solen = new THREE.DirectionalLight(rgb(...f), st); this.solD = v3(...dir).normalize(); this.uSolF.value = rgb(...f).multiplyScalar(st/Math.PI); this.S.add(l, l.target); if (storlek) { l.castShadow = true; this.solS = storlek; l.shadow.mapSize.set(karta, karta); l.shadow.autoUpdate = false; l.shadow.radius = mjuk; } return l; }
  ljus(dir, f, st) { const l = new THREE.DirectionalLight(rgb(...f), st); l.position.set(...dir).normalize().multiplyScalar(100); this.S.add(l); return l; }
  halv(a, b, st) { const l = new THREE.HemisphereLight(rgb(...a), rgb(...b), st); l.position.set(0, 0, 1); this.S.add(l); return l; }
  dimma(d) { this.S.fog.density = 1/d; }
  /* samma kamera som i Blender: mål, vinklar i grader, bildbredd vid målet. vy = hur tittaren dragit i bilden */
  kam(mal, az, el, b, {osk = .012, fokus = 1, roll = 0, near = .02, far = 60, kring = null} = {}) {
    if (this.L !== null) b = Math.exp(this.L); const vy = this.M.vy, c = this.cam, d = b*LINS; this.b = b; this.d = d; const a0 = az*G2R, e0 = el*G2R; let a = a0, e = e0; this.mal.copy(mal);
    if (vy.x || vy.y) { a += kl(vy.x, -this.vyMax[0], this.vyMax[0]); e = kl(e+vy.y*this.vyMax[1], this.mark === null ? -1.35 : this.mark, 1.45); }
    const dir = v3(Math.cos(e)*Math.cos(a), Math.cos(e)*Math.sin(a), Math.sin(e)); if (kring && (a !== a0 || e !== e0)) { const d0 = v3(Math.cos(e0)*Math.cos(a0), Math.cos(e0)*Math.sin(a0), Math.sin(e0)), q = new THREE.Quaternion().setFromUnitVectors(d0, dir); this.mal.sub(kring).applyQuaternion(q).add(kring); }
    c.up.set(0, 0, 1); c.position.copy(this.mal).addScaledVector(dir, d); c.lookAt(this.mal); if (roll) c.rotateZ(roll*G2R); c.near = d*near; c.far = d*far; this.fokus = d*fokus; this.osk = osk;
    c.updateMatrixWorld(); this.uSolV.value.copy(this.solD || dir).transformDirection(c.matrixWorldInverse); if (this.solS) { const l = this.solen, s = this.solS(b), h = l.shadow.camera; l.target.position.copy(this.mal); l.position.copy(this.mal).addScaledVector(this.solD, s*4); h.left = h.bottom = -s; h.right = h.top = s; h.near = s*.5; h.far = s*8; h.updateProjectionMatrix(); l.shadow.bias = -.0008; l.shadow.normalBias = s*.0022; } }
}

/* räknar ut en yta en gång och sparar den som bild med halva flyttal: kod = GLSL-kropp som ger vec4 ut ur vec2 p (0–1) */
export const LITEN = matchMedia("(pointer: coarse)").matches || (navigator.deviceMemory || 8) < 4;
export function baka(R, n, fore, kod, uni = {}) { if (LITEN) n >>= 1; const t = new THREE.WebGLRenderTarget(n, n, {type:THREE.HalfFloatType, depthBuffer:false, generateMipmaps:true, minFilter:THREE.LinearMipmapLinearFilter, magFilter:THREE.LinearFilter, wrapS:THREE.RepeatWrapping, wrapT:THREE.RepeatWrapping, anisotropy:LITEN ? 4 : 8}), s = new THREE.Scene(), g = new THREE.PlaneGeometry(2, 2), m = new THREE.ShaderMaterial({uniforms:uni, depthTest:false, vertexShader:"varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader:"varying vec2 u;\n"+fore+"void main(){ vec2 p = u; vec4 ut; "+kod+" gl_FragColor = ut; }"}), q = new THREE.Mesh(g, m); q.frustumCulled = false; s.add(q); R.setRenderTarget(t); R.render(s, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)); R.setRenderTarget(null); g.dispose(); m.dispose(); return t.texture; }

/* lysande volym: GLSL-funktionen vec3 ljus(vec3 ro, vec3 rd) körs i halv upplösning och läggs till bilden på målets djup */
export class Volym { constructor(S, kod, uni, del = 2) { this.S = S; this.del = del; this.U = {uT:S.uT, uBrus:{value:brusBild()}, uI:{value:new THREE.Matrix4()}, uO:{value:v3()}, ...uni}; const u = Object.keys(uni).map(k => `uniform ${typ(uni[k].value)} ${k};`).join("\n"); this.rt = new THREE.WebGLRenderTarget(4, 4, {type:THREE.HalfFloatType, depthBuffer:false});
    const vs = "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }", g = new THREE.PlaneGeometry(2, 2); this.sc = new THREE.Scene(); this.oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const q = new THREE.Mesh(g, new THREE.ShaderMaterial({depthTest:false, depthWrite:false, uniforms:this.U, vertexShader:vs, fragmentShader:BG+u+"uniform mat4 uI; uniform vec3 uO; varying vec2 u; float brus1(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056, .00583715)))); }\n"+kod+"void main(){ vec4 p = uI*vec4(u*2.-1., .5, 1.); gl_FragColor = vec4(ljus(uO, normalize(p.xyz/p.w-uO)), 1.); }"})); q.frustumCulled = false; this.sc.add(q);
    this.z = {value:.5}; const m = this.quad = new THREE.Mesh(g, new THREE.ShaderMaterial({transparent:true, depthWrite:false, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneFactor, uniforms:{t:{value:this.rt.texture}, z:this.z}, vertexShader:"uniform float z; varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, z, 1.); }", fragmentShader:"varying vec2 u; uniform sampler2D t; void main(){ vec2 d = 1./vec2(textureSize(t, 0)); vec3 s = vec3(0.); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) s += texture2D(t, u+d*vec2(x, y)).rgb; gl_FragColor = vec4(s/9., 0.); }"})); m.frustumCulled = false; m.renderOrder = 4; S.S.add(m); }
  rita(R, w, h) { const c = this.S.cam, W = Math.ceil(w/this.del), H = Math.ceil(h/this.del); if (this.rt.width !== W || this.rt.height !== H) this.rt.setSize(W, H); this.U.uI.value.multiplyMatrices(c.matrixWorld, c.projectionMatrixInverse); this.U.uO.value.copy(c.position); this.z.value = v3().copy(this.S.mal).project(c).z; R.setRenderTarget(this.rt); R.render(this.sc, this.oc); } }

/* ---------- Hela filmen ---------- */
export const OV = [[26.75, 27.75], [33.1, 34.1], [41.25, 42.35], [59.1, 60.35], [70, 71.4], [76.2, 77.5], [95.4, 96.9], [112.45, 113.5], [129.3, 130.6]], TV = 147.2, TB = 6.6;
export function initFilm(canvas, BYGG) {
  const R = new THREE.WebGLRenderer({canvas, antialias:false, alpha:false, powerPreference:"high-performance", stencil:false}); R.toneMapping = THREE.NoToneMapping; R.autoClear = true; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.debug.onShaderError = (g, p, a, b) => console.error("SHADER", g.getShaderInfoLog(a), g.getShaderInfoLog(b)); R.setPixelRatio(1);
  const M = {R, vy:{x:0, y:0}}, pm = new THREE.PMREMGenerator(R);
  /* miljö: [[bredd, höjd, [färg], [x, y, z]], ...] lysande skivor mot en mörk grund (första = grundfärg) */
  M.miljo = ([grund, ...P]) => { const s = new THREE.Scene(); s.background = rgb(...grund); for (const [w, h, f, p] of P) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:rgb(...f), side:2})); m.position.set(p[0], p[2], -p[1]); m.lookAt(0, 0, 0); s.add(m); } const t = pm.fromScene(s, .03).texture; return t; };
  const W = []; let varv = 0;
  const varld = i => W[i] || (W[i] = BYGG[i](M));
  /* bilder på vägen */
  const o = {type:THREE.HalfFloatType}, A = new THREE.WebGLRenderTarget(4, 4, {...o, samples:4}), H1 = new THREE.WebGLRenderTarget(4, 4, o), H2 = new THREE.WebGLRenderTarget(4, 4, o), H3 = new THREE.WebGLRenderTarget(4, 4, o), H4 = new THREE.WebGLRenderTarget(4, 4, o), H5 = new THREE.WebGLRenderTarget(4, 4, o), W3 = new THREE.WebGLRenderTarget(4, 4, o), W4 = new THREE.WebGLRenderTarget(4, 4, o); A.depthTexture = new THREE.DepthTexture(4, 4); A.depthTexture.type = THREE.UnsignedIntType;
  const vs = "varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", D2 = new THREE.Scene(), d2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), pl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); pl.frustumCulled = false; D2.add(pl);
  const sud = new THREE.ShaderMaterial({depthTest:false, depthWrite:false, uniforms:{t:{value:null}, d:{value:new THREE.Vector2()}}, vertexShader:vs, fragmentShader:"varying vec2 u; uniform sampler2D t; uniform vec2 d; vec4 T(vec2 p){ return texture2D(t, p); } void main(){ gl_FragColor = T(u)*.227+(T(u+d*1.385)+T(u-d*1.385))*.316+(T(u+d*3.231)+T(u-d*3.231))*.0703; }"});
  /* halverar bilden. vikt = 1: varje punkt vägs efter hur oskarp den är */
  const ner = new THREE.ShaderMaterial({depthTest:false, depthWrite:false, uniforms:{t:{value:A.texture}, z:{value:A.depthTexture}, d:{value:new THREE.Vector2()}, f:{value:new THREE.Vector4()}, vikt:{value:0}}, vertexShader:vs, fragmentShader:`varying vec2 u; uniform sampler2D t, z; uniform vec2 d; uniform vec4 f; uniform float vikt; vec4 T(vec2 p){ vec3 c = min(texture2D(t, p).rgb, vec3(7.)); if (vikt < .5) return vec4(c, 1.); float q = texture2D(z, p).r; q = f.x*f.y/(f.y-q*(f.y-f.x)); float w = smoothstep(.8, 7., f.w*abs(1.-f.z/q))+.0008; return vec4(c*w, w); } void main(){ gl_FragColor = (T(u+d*vec2(.5,.5))+T(u+d*vec2(-.5,.5))+T(u+d*vec2(.5,-.5))+T(u+d*vec2(-.5,-.5)))*.25; }`});
  const slut = new THREE.ShaderMaterial({depthTest:false, depthWrite:false, transparent:true, uniforms:{a:{value:A.texture}, z:{value:A.depthTexture}, h:{value:H1.texture}, k3:{value:W3.texture}, g:{value:H3.texture}, f:{value:new THREE.Vector4()}, m:{value:new THREE.Vector4()}, s:{value:new THREE.Vector4()}, uu:{value:1}, mk:{value:new THREE.Vector3()}, rz:{value:new THREE.Vector4()}}, vertexShader:vs, fragmentShader:`varying vec2 u; uniform sampler2D a, z, h, g, k3; uniform vec4 f, m, s; uniform float uu; uniform vec3 mk; uniform vec4 rz;
    /* rörelseoskärpa: bilden dras ut från mitten i takt med zoomen, som i en kamera */
    vec3 skarp(vec2 u) { if (rz.z < .0015) return min(texture2D(a, u).rgb, vec3(12.)); vec2 d = (u-rz.xy)*rz.z; float j = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))-.5; vec3 s = vec3(0.); for (int i = 0; i < 7; i++) s += min(texture2D(a, u+d*((float(i)+j)/6.-.5)).rgb, vec3(12.)); return s/7.; }
    vec3 aces(vec3 c){ c *= 1./.6; mat3 A = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), B = mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); c = A*c; c = (c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(B*c, 0., 1.); }
    void main(){ float d = texture2D(z, u).r; d = f.x*f.y/(f.y-d*(f.y-f.x)); float px = f.w*abs(1.-f.z/d);
      vec4 b1 = texture2D(h, u), b2 = texture2D(k3, u); vec3 c = mix(skarp(u), b1.rgb/b1.a, smoothstep(1.2, 9., px)), q = texture2D(g, u).rgb; c = mix(c, b2.rgb/b2.a, smoothstep(14., 46., px)*.92); c += max(q-.55, 0.)*s.x+q*s.y; c *= s.z;
      vec2 w = (u-.5)*vec2(1.12, 1.); c *= 1.-.42*smoothstep(.32, .86, length(w)); c = aces(c); c = mix(c*12.92, 1.055*pow(max(c, vec3(0.)), vec3(.41666))-.055, step(.0031308, c));
      float r = length((gl_FragCoord.xy-m.xy)/m.z), k = max(1.-smoothstep(mk.x, mk.y, r), mk.z)*smoothstep(0., .22, uu); gl_FragColor = vec4(c, uu >= 1. ? 1. : k); }`});
  const pass = (m, ut) => { pl.material = m; R.setRenderTarget(ut); R.render(D2, d2); }, blur = (fr, ut, x, y) => { sud.uniforms.t.value = fr.texture; sud.uniforms.d.value.set(x/ut.width*(ut.width/fr.width > .9 ? 1 : 1), y/ut.height); pass(sud, ut); };
  const lage = t => { for (let i = 0; i < 9; i++) { if (t < OV[i][0]) return [i, 0]; if (t <= OV[i][1]) return [i, (t-OV[i][0])/(OV[i][1]-OV[i][0])]; } return [9, 0]; };
  const SK = [1e-2, 1e-3, 1e-6, 1e-6, 1e-6, 1e-9, 1e-9, 1.25e-12, 1e-15, 1.314e-16];
  const bredd = t => { const [i, u] = lage(t), a = BYGG.bredd[i](t)+LN(SK[i]); return u ? a*(1-u)+(BYGG.bredd[i+1](t)+LN(SK[i+1]))*u : a; };
  /* tillbakaresan: filmen baklänges med jämn fart i storlek */
  const TI = [], LB = []; for (let t = 0; t <= TV+.01; t += .05) { TI.push(t); LB.push(bredd(t)); } const LG = LB.slice(); for (let i = LG.length-2; i >= 0; i--) LG[i] = Math.max(LG[i], LG[i+1]); for (let i = 0; i < LG.length; i++) LG[i] -= TI[i]*4.8e-4;
  const ease = u => { u = kl(u); return u < .5 ? 4*u**3 : 1-(-2*u+2)**3/2; }, kalla = T => { if (T < TV) return T; const u = ease((T-TV)/TB); if (u >= 1) return 0; const n = LB.length-1, L = LB[n]+(LB[0]-LB[n])*u; let a = 0, b = n; while (b-a > 1) { const m = a+b>>1; LG[m] > L ? a = m : b = m; } return mx(TI[a], TI[b], kl((LG[a]-L)/(LG[a]-LG[b]+1e-12))); };
  let ram = {x:0, y:0, w:16, h:9}, cw = 0, ch = 0, sist = 0;
  /* ritar en värld till duken. Y = filmrutan (16:9) i dukens bildpunkter, kan vara större än duken */
  function ritaV(i, t, L, uu) { const v = varld(i), c = v.cam, sk = v.skala, w = Math.max(2, Math.round(cw*sk)), h = Math.max(2, Math.round(ch*sk)); v.L = L; v.uT.value = t; v.upp(t); v.U = v.b*SK[i];
    if (A.width !== w || A.height !== h) { A.setSize(w, h); H1.setSize(w>>1, h>>1); H2.setSize(w>>1, h>>1); H5.setSize(w>>1, h>>1); for (const q of [H3, H4, W3, W4]) q.setSize(Math.max(1, w>>3), Math.max(1, h>>3)); }
    c.aspect = ram.w/ram.h; c.fov = 2*Math.atan(.5/LINS/c.aspect)/G2R; c.setViewOffset(ram.w, ram.h, -.06*ram.w-ram.x, -ram.y, cw, ch); c.updateProjectionMatrix(); if (v.solen && v.solS && ((varv+i)%2 === 0 || !v._sk || M.stilla)) { v.solen.shadow.needsUpdate = true; v._sk = 1; } if (v.fore) v.fore(R, w, h);
    R.setRenderTarget(A); R.autoClear = true; R.render(v.S, c); const e = ram.w/1280*sk, N = ner.uniforms; N.f.value.set(c.near, c.far, v.fokus, 2*v.osk*LINS*1280); N.d.value.set(1/w, 1/h); N.vikt.value = 1; pass(ner, H1); N.vikt.value = 0; pass(ner, H5);
    blur(H1, H2, 1.1*e, 0); blur(H2, H1, 0, 1.1*e); blur(H1, H2, 1.7*e, 0); blur(H2, H1, 0, 1.7*e); blur(H1, W4, 1*e, 0); blur(W4, W3, 0, 1*e); blur(W3, W4, 1.5*e, 0); blur(W4, W3, 0, 1.5*e);
    blur(H5, H2, 1.2*e, 0); blur(H2, H5, 0, 1.2*e); blur(H5, H4, 1*e, 0); blur(H4, H3, 0, 1*e); blur(H3, H4, 1.7*e, 0); blur(H4, H3, 0, 1.7*e);
    const U = slut.uniforms; U.f.value.set(c.near, c.far, v.fokus, 2*v.osk*LINS*1280); U.m.value.set(ram.x+ram.w*.56, ch-ram.y-ram.h*.5, ram.w, 0); U.s.value.set(v.svall, v.sken, v.expo, 0); U.uu.value = uu; U.rz.value.set((ram.x+ram.w*.56)/cw, 1-(ram.y+ram.h*.5)/ch, Math.min(.035, Math.abs(bredd(t+.02)-bredd(t-.02))/.04/46), 0); { const q = .075*Math.exp(uu*3.25); if (i === 9) U.mk.value.set(mx(.17, .39, uu), mx(.215, .435, uu), sm(.62, 1, uu)); else U.mk.value.set(q*.35, q, 0); } R.autoClear = false; pass(slut, null); R.autoClear = true; }
  function rita(T, Y, w, h) { if (cw !== w || ch !== h) { cw = w; ch = h; R.setSize(w, h, false); } ram = Y; varv++; const t = kalla(T), [i, u] = lage(t); sist = t; if (!u) ritaV(i, t, null, 1); else { const L = bredd(t); ritaV(i, t, L-LN(SK[i]), 1); ritaV(i+1, t, L-LN(SK[i+1]), Math.min(.9999, u)); } M.nu = u > .5 ? i+1 : i; R.setRenderTarget(null); return t; }
  const _p = v3(); const punkt = n => { const [k, q] = n.split("."), v = W[+k.slice(1)-1]; if (!v || !v.pkt[q]) return null; _p.copy(v.pkt[q]).project(v.cam); return _p.z > 1 ? null : [(_p.x*.5+.5)*cw, (.5-_p.y*.5)*ch]; };
  /* bygg världarna i förväg, en i taget, så att det inte hackar */
  const forbered = async i => { if (W[i]) return; const v = varld(i), t = i ? mx(OV[i-1][1], i < 9 ? OV[i][0] : TV, .3) : 1; v.L = null; v.uT.value = t; v.upp(t); if (R.compileAsync) await Promise.race([R.compileAsync(v.S, v.cam).catch(() => {}), new Promise(r => setTimeout(r, 6000))]); rita(t, {x:0, y:0, w:160, h:90}, 160, 90); };
  return {R, M, W, rita, punkt, bredd:T => bredd(kalla(T))/Math.LN10, kalla, lage, forbered, bort() { for (const v of W) if (v) v.S.traverse(o => { if (o.geometry) o.geometry.dispose(); }); R.dispose(); R.forceContextLoss(); }};
}
