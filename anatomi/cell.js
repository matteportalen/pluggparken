/* Prov: cellen ur filmen Zooma in, ritad direkt i webbläsaren (samma mått och kameraväg som skript/zoomin3d/t4_cell.py).
   Enhet: mikrometer. Allt räknas ut ur filmens tid t (43–60 s), så att paus och hopp fungerar. */
import * as THREE from "three";
import {mergeVertices, mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import {Vav, Svarm, kl, sm, mx, slump, v3} from "./inuti.js?v=1";
const TAU = Math.PI*2, DIM = 0x240a14, K = v3(-1.2, .3, -.6), KR = 5.6, SOL = v3(-.52, .74, .42).normalize();
const r = slump(4711), ur = (a, b) => a+(b-a)*r(), rikt = () => { const y = r()*2-1, a = r()*TAU, h = Math.sqrt(1-y*y); return v3(Math.cos(a)*h, y, Math.sin(a)*h); };
/* mjukt brus i kod, ungefär 0–1 */
const _g = new Float32Array(4096).map(() => r()), gr = (x, y, z) => _g[(x&15)|(y&15)<<4|(z&15)<<8];
const brus = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t*t*(3-2*t), a = f(x-X), b = f(y-Y), c = f(z-Z), l = (j, k) => mx(gr(X, Y+j, Z+k), gr(X+1, Y+j, Z+k), a); return mx(mx(l(0, 0), l(1, 0), b), mx(l(0, 1), l(1, 1), b), c); };
const fbm = (x, y, z) => brus(x, y, z)*.55+brus(x*2.1+5, y*2.1, z*2.1+9)*.3+brus(x*4.3, y*4.3+7, z*4.3)*.15;
const klot = d => { const g = new THREE.IcosahedronGeometry(1, d); g.deleteAttribute("uv"); g.deleteAttribute("normal"); return mergeVertices(g, 1e-4); };
const forma = (g, f) => { const a = g.attributes.position, p = v3(0, 0, 0); for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); f(p); a.setXYZ(i, p.x, p.y, p.z); } g.computeVertexNormals(); return g; };

export function cell(R, env) {
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .5, 400), U = {uT:{value:0}, uK:{value:v3(0, 0, 0)}};
  S.background = new THREE.Color(DIM); S.fog = new THREE.Fog(DIM, 40, 150); S.environment = env;
  /* vävnad som skuggas mjukt nära cellkärnan */
  class Mat extends Vav {
    constructor(o) { super({envMapIntensity:.42, ...o, uni:{uT:U.uT}}); this.skugga = o.skugga ?? 1; }
    customProgramCacheKey() { return "cell"+this.skugga+super.customProgramCacheKey(); }
    onBeforeCompile(sh) { super.onBeforeCompile(sh); sh.uniforms.uK = U.uK; sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uK;")
      .replace("#include <opaque_fragment>", `{ vec3 d = uK+vViewPosition; float l = max(length(d), ${KR.toFixed(1)}), o = max(0., dot(normal, d/l)*.6+.4)*${(KR*KR).toFixed(2)}/(l*l); outgoingLight *= 1.-${(.72*this.skugga).toFixed(2)}*o; }\n#include <opaque_fragment>`); }
  }
  const M = o => new Mat(o), inn = (o, sk = true) => { o.castShadow = o.receiveShadow = sk; o.frustumCulled = false; S.add(o); return o; };

  /* ljus: varmt huvudljus med skuggor, kallt motljus och rött återsken */
  const sol = new THREE.DirectionalLight(0xffe2c6, 3.5); sol.position.copy(SOL).multiplyScalar(60); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, {left:-17, right:17, top:17, bottom:-17, near:20, far:100}); sol.shadow.bias = -.0006; sol.shadow.normalBias = .05; sol.shadow.radius = 5; sol.shadow.autoUpdate = false; let varv = 0; /* skuggorna rör sig långsamt: varannan bild räcker */ S.add(sol);
  const kant = new THREE.DirectionalLight(0xa9b8ff, 2.0); kant.position.set(30, 18, -50); S.add(kant); const under = new THREE.DirectionalLight(0xff5a50, .6); under.position.set(12, -40, 16); S.add(under); S.add(new THREE.HemisphereLight(0xffd9cc, 0x3a1022, .55));

  /* packade celler: varje cell är ett mjukt snitt av planen mot grannarna */
  const CP = [v3(0, 0, 0)], SP = 33; for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) for (let k = -3; k < 3; k++) { const p = v3((i+.5*Math.abs(j%2)+.5*Math.abs(k%2))*SP, k*.8*SP, -(j*.87+.29*Math.abs(k%2))*SP); if (p.length() > 8) CP.push(p.add(v3(ur(-4, 4), ur(-4, 4), ur(-4, 4)))); }
  const cellform = (i, g, krymp, bul) => { const G = CP.filter((q, j) => j !== i).map(q => q.clone().sub(CP[i])).sort((a, b) => a.length()-b.length()).slice(0, 16).map(v => [v.clone().normalize(), v.length()/2-krymp]);
    return forma(g, p => { let s = 23**-10; for (const [n, h] of G) { const c = p.dot(n); if (c > .02) s += Math.max(h/c, 1)**-10; } p.multiplyScalar(s**-.1+bul*(fbm(p.x*2+i*3+20, p.y*2+20, p.z*2+20)-.5)); }); };
  const HIN = (a, b, sk) => ({transparent:true, depthWrite:false, roughness:.2, skugga:0, genom:.7, farg:`float m = B(vP*.045).r, g = B(vP*.21).g, f = B(vP*.10).r; c *= .82+.36*m; h = m*.9+f*.22+g*.05; ru = .20+.14*g; float k = pow(1.-abs(dot(normalize(vNormal), normalize(vViewPosition))), ${sk}); alfa = ${a}+${b}*k; glod = c*k*.03;`});
  const s0 = v3(0, .5, .866), hm = M({color:0x9a5348, ...HIN(".10", ".62", "1.6")}), KA = [], MA = [];
  CP.forEach((c, i) => { if (!i) return; const a = c.dot(s0); if (c.length() > 92 || a > 6 && c.clone().addScaledVector(s0, -a).length() < a*.45+27) return; const m = inn(new THREE.Mesh(cellform(i, klot(14), .55, 1.6), hm), false); m.position.copy(c); m.renderOrder = 1; KA.push([c.clone().add(v3(ur(-2, 2), ur(-2, 2), ur(-2, 2))), ur(.85, 1.05)]); for (let q = 0; q < 9; q++) MA.push(c.clone().addScaledVector(rikt(), ur(8.5, 12.5))); });
  const hinna = inn(new THREE.Mesh(cellform(0, klot(34), .7, 1.3), M({color:0xf0a08a, ...HIN(".02", ".74", "2.5")})), false); hinna.renderOrder = 6;
  const inre = inn(new THREE.Mesh(hinna.geometry, M({color:0x77392f, side:THREE.BackSide, ...HIN(".16", ".34", "1.3")})), false); inre.renderOrder = 2;

  /* cellkärnan med porer */
  const kyta = p => KR*(1+.022*(fbm(p.x*2+9, p.y*2+9, p.z*2+9)-.5)), KF = "float m = B(vP*.075).r, g = B(vP*.9).g, f = B(vP*.26).r; c = mix(vec3(.17,.055,.42), vec3(.52,.25,.86), smoothstep(.28,.72,m*.6+f*.4)); c *= .84+.3*g; h = f*.34+g*.030+m*.2; ru = .26+.16*g; glod = vec3(.10,.03,.22)*.35;";
  const karna = inn(new THREE.Group()); karna.position.copy(K); const kn = new THREE.Mesh(forma(klot(40), p => p.multiplyScalar(kyta(p))), M({color:0xffffff, farg:KF, genom:1.0, skugga:0})); kn.castShadow = kn.receiveShadow = true; karna.add(kn);
  const NP = 420, ring = new Svarm(new THREE.TorusGeometry(.115, .042, 8, 16), M({color:0x9a6be0, genom:.8, skugga:0, roughness:.3}), NP), hal = new Svarm(new THREE.CircleGeometry(.10, 14), new THREE.MeshBasicMaterial({color:0x12041f}), NP), Q = new THREE.Quaternion(), Z = v3(0, 0, 1);
  for (let i = 0; i < NP; i++) { const y = 1-2*(i+.5)/NP, h = Math.sqrt(1-y*y), a = i*2.39996+ur(-.08, .08), n = v3(Math.cos(a)*h, y, Math.sin(a)*h), R1 = kyta(n); Q.setFromUnitVectors(Z, n); const s = ur(.85, 1.15); ring.satt(i, n.clone().multiplyScalar(R1+.012), s, 0, 0, 0, Q); hal.satt(i, n.clone().multiplyScalar(R1+.018), s, 0, 0, 0, Q); } ring.receiveShadow = true; karna.add(ring, hal);
  const granne = inn(new Svarm(klot(12), M({color:0xffffff, farg:"float m = B(vP*.075).r, f = B(vP*.26).r; c = mix(vec3(.09,.03,.22), vec3(.27,.12,.46), smoothstep(.28,.72,m*.6+f*.4)); ru = .5;", genom:.5, skugga:0}), KA.length), false); KA.forEach(([p, s], i) => granne.satt(i, p, 6*s, i, i*2, 0));

  /* mitokondrier: räfflade böjda bönor */
  const mito = v => { const L = ur(3.2, 5.2), b = ur(-.9, .9), g = new THREE.SphereGeometry(1, 28, 120), a = g.attributes.position, D = new Float32Array(a.count*4), P = u => v3(u*L/2, b*(u*u-.4), .25*Math.sin(u*2+v));
    for (let i = 0; i < a.count; i++) { const u = a.getY(i), y = kl(u, -1, 1), rr = Math.hypot(a.getX(i), a.getZ(i)), an = Math.atan2(a.getZ(i), a.getX(i)), u2 = Math.asin(y)/(Math.PI/2)*1, w = .76*Math.sqrt(Math.max(0, 1-Math.abs(u2)**4))*(1+.022*Math.sin(u2*L*8.5)), p = P(u2); a.setXYZ(i, p.x, p.y+Math.cos(an)*w, p.z+Math.sin(an)*w); D[i*4] = u2*L/2; }
    g.setAttribute("_d", new THREE.BufferAttribute(D, 4)); g.computeVertexNormals(); return g; };
  const MF = "float v = .5+.5*sin(vD.x*17.+2.2*(B(vP*.14).r-.5)), g = B(vP*.7).g, m = B(vP*.16).r; c = mix(vec3(.66,.13,.02), vec3(.98,.40,.09), smoothstep(.05,.95,v)); c *= .72+.5*m; c *= .9+.2*g; h = v*.035+g*.012; ru = .24+.2*g; glod = vec3(.35,.07,.01)*(1.-v)*.10;";
  const gp = v3(-7.4, -1.9, 6.4), MG = [0, 1, 2, 3, 4].map(mito), mm = M({color:0xffffff, farg:MF, genom:.7}), mn = M({color:0xffffff, farg:MF+"c *= .42; glod *= .3; ru += .1;", genom:.4, skugga:0}), fast = [[7.2, -1.4, 8.2], [-9.4, 4.8, 3], [9.6, -6.2, 4.6], [-10.6, 1.6, 6.0], [1.0, -7.6, 7.6]].map(q => v3(...q)), ML = fast.slice();
  const ute = p => p.distanceTo(K) > KR+.7 && p.length() < 15.2, i15 = () => v3(ur(-15, 15), ur(-15, 15), ur(-15, 15)), fram = p => p.z > 1 && Math.hypot(p.x-K.x, p.y-K.y-p.z*.38) < 6.2, ERR = p => { const d = p.clone().sub(K); return Math.hypot(d.x, d.z) < KR+5.2 && Math.abs(Math.atan2(d.z, d.x)+.45) < 1.5; };
  while (ML.length < 34) { const p = i15(); if (ute(p) && p.distanceTo(K) > KR+3.2 && !ERR(p) && !fram(p) && p.distanceTo(gp) > 5 && ML.every(q => q.distanceTo(p) > 2.7)) ML.push(p); }
  const MM = MG.map((g, v) => inn(new Svarm(g, mm, ML.filter((_, i) => i%5 === v).length))), mr = ML.map(() => [ur(0, 6), ur(0, 6), ur(0, 6), ur(.9, 1.22), ur(0, 6.28)]);
  const mb = MG.map((g, v) => { const L = MA.filter((_, i) => i%5 === v), s = inn(new Svarm(g, mn, L.length), false); L.forEach((p, i) => s.satt(i, p, ur(.8, 1.2), ur(0, 6), ur(0, 6), ur(0, 6))); return s; });

  /* endoplasmatiskt nätverk: vågiga veck i skal runt kärnan, med ribosomer */
  const er = (k, A, B) => { const q = KR+1.0+k*.66+.22*Math.sin(A*9+k*1.9)+.19*Math.sin(B*11+k*2.3)+.5*(fbm(A*3+9+k, B*3+9, k)-.5)+.5*(Math.abs(A)/1.25)**6, a = A+.45; return v3(q*Math.cos(B)*Math.cos(a), q*Math.sin(B), -q*Math.cos(B)*Math.sin(a)+.5).add(K); };
  const GE = [], RI = [], hol = (k, A, B) => fbm(A*3.6+30+k*3, B*3.6+30, k*2+40), slut = (A, B) => Math.max(Math.abs(A)/1.25, Math.abs(B-.05)/.72);
  for (let k = 0; k < 6; k++) { const g = new THREE.PlaneGeometry(1, 1, 130, 80), a = g.attributes.position, D = new Float32Array(a.count*4); for (let i = 0; i < a.count; i++) { const A = a.getX(i)*2.6, B = a.getY(i)*1.5+.05, p = er(k, A, B); a.setXYZ(i, p.x, p.y, p.z); D[i*4] = hol(k, A, B); D[i*4+1] = slut(A, B)+.35*(fbm(A*4+k*7, B*4, 3)-.5); } g.setAttribute("_d", new THREE.BufferAttribute(D, 4)); g.computeVertexNormals(); GE.push(g);
    for (let n = 0; n < 330; n++) { const A = ur(-1.2, 1.2), B = ur(-.62, .72); if (hol(k, A, B) < .57 && slut(A, B) < .86) RI.push(er(k, A, B).addScaledVector(rikt(), .06)); } }
  inn(new THREE.Mesh(mergeGeometries(GE), M({color:0xc43a68, side:THREE.DoubleSide, genom:1.1, alphaToCoverage:true, farg:"float kk = min((.64-vD.x)*9., (.97-vD.y)*7.); if (kk < 0.) discard; float m = B(vP*.09).r, g = B(vP*.6).g; c *= .62+.75*m; c = mix(vec3(1.,.55,.62), c, smoothstep(0.,.35,kk)); h = m*.4+g*.03; ru = .28+.15*g; glod = vec3(.22,.02,.07)*.35;"})));
  const ribo = inn(new Svarm(new THREE.IcosahedronGeometry(1, 2), M({color:0xffc7a6, roughness:.4, genom:.5}), RI.length)); RI.forEach((p, i) => ribo.satt(i, p, ur(.085, .125)));

  /* golgi: böjda flata säckar med tjocka kanter, och blåsor som knoppas av */
  const GO = []; for (let k = 0; k < 6; k++) { const L = 3.1-Math.abs(k-2.3)*.36; GO.push(forma(klot(18), p => { const q = Math.hypot(p.x, p.z), a = Math.atan2(p.z, p.x), rr = q**.75*L*(1+.10*Math.sin(a*2+k*.9)+.035*Math.sin(a*5+k)), tj = .10+.11*sm(.72, .97, q); p.set(Math.cos(a)*rr, Math.sign(p.y)*Math.min(1, Math.abs(p.y)*2.2)*tj+k*.47+.085*rr*rr+.05*Math.sin(a*2+k), Math.sin(a)*rr*.72); })); }
  const golgi = inn(new THREE.Mesh(mergeGeometries(GO), M({color:0xe8951c, genom:1.0, farg:"float m = B(vP*.12).r, g = B(vP*.8).g; c *= .72+.55*m; h = m*.25+g*.02; ru = .24+.15*g; glod = c*c*.07;"}))); golgi.position.copy(gp); golgi.rotation.set(.42, .2, .75); golgi.scale.setScalar(.92);

  /* cellskelettet */
  const TR = []; for (let i = 0; i < 90; i++) { const a = rikt().multiplyScalar(12.6), b = rikt().multiplyScalar(12.6), m = a.clone().add(b).multiplyScalar(.5), l = m.length()+1e-6; m.multiplyScalar(Math.max(l, 10.5)*1.4/l); const kv = new THREE.QuadraticBezierCurve3(a, m, b); if (kv.getPoints(16).some(q => q.distanceTo(K) < KR+1 || fram(q) && Math.hypot(q.x-K.x, q.y-K.y-q.z*.38) < 4.6)) continue; TR.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 40, .026, 5)); }
  inn(new THREE.Mesh(mergeGeometries(TR), M({color:0xf0d8c8, roughness:.45, genom:.6})));

  /* blåsor och proteiner som driver */
  const SV = [[70, .16, .44, 0x12b3a8, 3], [44, .2, .5, 0xffd873, 3], [900, .045, .095, 0xffc9b0, 1]].map(([n, a, b, f, d]) => { const s = inn(new Svarm(new THREE.IcosahedronGeometry(1, d === 3 ? 6 : 2), M({color:f, roughness:.22, genom:1.0, farg:"float g = B(vP*.5).g; c *= .85+.3*g; ru = .2+.1*g; glod = c*.05;"}), n)); s.P = [...Array(n)].map((_, i) => { let p; if (d === 3 && i < 12) p = gp.clone().addScaledVector(rikt(), ur(3.4, 4.6)); else do p = i15(); while (!ute(p)); return [p, ur(a, b), ur(0, TAU), ur(0, TAU), ur(0, TAU)]; }); return s; });

  /* kamerans väg: bredd i µm på bilden, höjdvinkel och hur långt vi dykt mot kärnan (samma nycklar som filmen) */
  const kurva = N => { const n = N.length, h = [], d = [], m = [0]; for (let i = 0; i < n-1; i++) { h[i] = N[i+1][0]-N[i][0]; d[i] = (N[i+1][1]-N[i][1])/h[i]; } for (let i = 1; i < n-1; i++) m[i] = d[i-1]*d[i] <= 0 ? 0 : 2*d[i-1]*d[i]/(d[i-1]+d[i]); m[0] = d[0]; m[n-1] = d[n-2]; return t => { t = kl(t, N[0][0], N[n-1][0]); let i = 0; while (i < n-2 && t > N[i+1][0]) i++; const u = (t-N[i][0])/h[i], u2 = u*u, u3 = u2*u; return (2*u3-3*u2+1)*N[i][1]+(u3-2*u2+u)*h[i]*m[i]+(3*u2-2*u3)*N[i+1][1]+(u3-u2)*h[i]*m[i+1]; }; };
  const l = Math.log, BR = kurva([[41, l(230)], [42.4, l(118)], [45, l(47)], [50, l(42)], [56.6, l(38)], [58.6, l(19)], [60.4, l(8.2)]]), EL = kurva([[41, 58], [42.4, 48], [45.5, 26], [56, 22], [60.4, 18]]), FO = kurva([[41, 0], [55, 0], [58.4, 1], [60.4, 1]]), MAL = K.clone().add(v3(.35, .32, .96).multiplyScalar(KR*.98)), O = v3(0, 0, 0), p = v3(0, 0, 0), a3 = v3(0, 0, 0);
  function upp(t, vx, vy) {
    U.uT.value = t; hinna.scale.set(1+.008*Math.sin(t*1.3), 1+.01*Math.sin(t*.9+2), 1+.008*Math.sin(t*1.1+1)); inre.scale.copy(hinna.scale); karna.rotation.y = .05*Math.sin(t*.4)*(1-sm(57, 59, t));
    for (const s of SV) { s.P.forEach(([q, k, a, b, c], i) => s.satt(i, p.set(q.x+.32*Math.sin(.9*t+a), q.y+.32*Math.sin(.8*t+b), q.z+.32*Math.sin(.7*t+c)), k)); s.klar(); }
    ML.forEach((q, i) => { const [a, b, c, k, f] = mr[i]; MM[i%5].satt(i/5|0, p.set(q.x+.22*Math.sin(.45*t+f), q.y+.22*Math.sin(.4*t+f*2), q.z+.22*Math.sin(.55*t+f*3)), k, a+.06*Math.sin(t*.5+f), b, c+.05*Math.sin(t*.4+f)); }); MM.forEach(m => m.klar());
    const f = kl(FO(t)), b = Math.exp(BR(t)), as = cam.aspect, br = as < 1 ? b*mx(.74, .9, f) : b; a3.copy(O).lerp(MAL, f); const az = ((t-50)*.9*(1-f))*Math.PI/180+vx, el = kl(EL(t)*Math.PI/180+vy, -1.2, 1.35), av = br/2/Math.tan(cam.fov*Math.PI/360)/as, orb = f > 0 ? mx(0, 1, f) : 0;
    p.set(Math.sin(az)*Math.cos(el), Math.sin(el), Math.cos(az)*Math.cos(el)); cam.position.copy(a3).addScaledVector(p, av); cam.lookAt(a3); if (orb && (vx || vy)) { /* nära kärnan vrider vi runt hela cellen, så att kameran inte hamnar inne i kärnan */ const c = a3.clone().sub(K).applyEuler(new THREE.Euler(-vy*orb, vx*orb, 0, "YXZ")).add(K); cam.position.add(c).sub(a3); cam.lookAt(c); }
    cam.updateMatrixWorld(); U.uK.value.copy(K).applyMatrix4(cam.matrixWorldInverse); S.fog.near = av+4; S.fog.far = av+mx(150, 80, sm(43, 45, t)); return {fokus:av-(1-f)*4, skarpa:mx(15, 5, f)};
  }

  /* efterarbete: mjuk oskärpa där det inte är fokus, ett svagt sken runt det ljusa och mörkare hörn */
  const o = {type:THREE.HalfFloatType}, A = new THREE.WebGLRenderTarget(4, 4, {...o, samples:4}), H1 = new THREE.WebGLRenderTarget(4, 4, o), H2 = new THREE.WebGLRenderTarget(4, 4, o), H3 = new THREE.WebGLRenderTarget(4, 4, o), H4 = new THREE.WebGLRenderTarget(4, 4, o); A.depthTexture = new THREE.DepthTexture(4, 4); A.depthTexture.type = THREE.UnsignedIntType;
  const vs = "varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", D2 = new THREE.Scene(), d2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), pl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); pl.frustumCulled = false; D2.add(pl);
  const sud = new THREE.ShaderMaterial({depthTest:false, depthWrite:false, uniforms:{t:{value:null}, d:{value:new THREE.Vector2()}}, vertexShader:vs, fragmentShader:"varying vec2 u; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = min(texture2D(t,u).rgb, vec3(6.))*.227; c += (min(texture2D(t,u+d*1.385).rgb, vec3(6.))+min(texture2D(t,u-d*1.385).rgb, vec3(6.)))*.316; c += (min(texture2D(t,u+d*3.231).rgb, vec3(6.))+min(texture2D(t,u-d*3.231).rgb, vec3(6.)))*.0703; gl_FragColor = vec4(c,1.); }"});
  const slutM = new THREE.ShaderMaterial({depthTest:false, depthWrite:false, uniforms:{a:{value:A.texture}, z:{value:A.depthTexture}, h:{value:H1.texture}, g:{value:H3.texture}, f:{value:new THREE.Vector4()}}, vertexShader:vs, fragmentShader:`varying vec2 u; uniform sampler2D a, z, h, g; uniform vec4 f;
    float dj(vec2 q){ float d = texture2D(z, q).r; return f.x*f.y/(f.y-d*(f.y-f.x)); }
    void main(){ float d = dj(u), k = smoothstep(.45, 2.6, abs(d-f.z)/f.w); vec3 c = mix(texture2D(a, u).rgb, texture2D(h, u).rgb, k*.85); vec3 s = texture2D(g, u).rgb; c += max(s-.55, 0.)*.22+s*.045; vec2 w = u-.5; c *= 1.-.50*smoothstep(.30, .86, length(w*vec2(1.12, 1.))); float l = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l), c, .98); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const sz = new THREE.Vector2(), pass = (m, ut) => { pl.material = m; R.setRenderTarget(ut); R.render(D2, d2); }, blur = (fr, ut, x, y) => { sud.uniforms.t.value = fr.texture; sud.uniforms.d.value.set(x, y); pass(sud, ut); };
  function rita(t, vx = 0, vy = 0) {
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.getDrawingBufferSize(sz); const w = sz.x, h = sz.y; if (A.width !== w || A.height !== h) { A.setSize(w, h); for (const q of [H1, H2]) q.setSize(w>>1, h>>1); for (const q of [H3, H4]) q.setSize(w>>3, h>>3); }
    cam.aspect = w/h; const hf = 34*Math.PI/180; cam.fov = w > h ? 2*Math.atan(Math.tan(hf/2)/cam.aspect)*180/Math.PI : 34; cam.updateProjectionMatrix(); if (varv++%2 === 0) sol.shadow.needsUpdate = true; const F = upp(t, vx, vy);
    R.setRenderTarget(A); R.render(S, cam); const e = h/720; blur(A, H2, 1.2*e/w, 0); blur(H2, H1, 0, 1.2*e/h); blur(H1, H2, 2*e/w, 0); blur(H2, H1, 0, 2*e/h); blur(H1, H4, 8*e/w, 0); blur(H4, H3, 0, 8*e/h); blur(H3, H4, 12*e/w, 0); blur(H4, H3, 0, 12*e/h);
    slutM.uniforms.f.value.set(cam.near, cam.far, F.fokus, F.skarpa); pass(slutM, null);
  }
  const et = [["Cellmembran", () => v3(12.3, 9.3, 4), 45.5, 50], ["Cellkärna", () => K.clone().add(v3(-2.2, 2.6, 4.6)), 46.5, 56], ["Mitokondrie", () => ML[0], 47.5, 54]];
  return {rita, cam, S, et};
}
