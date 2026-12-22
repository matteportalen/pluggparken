/* Ytorna i Människokroppen: fibrer, senor, ben, organ, blod som strömmar och djupskuggor.
   Allt räknas ut i shadern ur en liten 3D-brusbild (görs vid start). Djupskuggor, fiberriktning och senor
   ligger färdiga i modellfilerna (_ao, _aom, _fk, _sen), se skript/anatomi/ytor.py. */
import * as THREE from "three";

/* 3D-brus som går runt: R moln, G fint korn, B celler, A trådar (tunna ådror) */
function brus() {
  const N = 64, D = new Uint8Array(N * N * N * 4);
  let fr = 7; const rnd = () => (fr = (fr * 16807) % 2147483647) / 2147483647;
  const gitter = f => {
    const g = new Float32Array(f * f * f); for (let i = 0; i < g.length; i++) g[i] = rnd();
    const a = new Int32Array(N), b = new Int32Array(N), w = new Float32Array(N);
    for (let i = 0; i < N; i++) { const x = i / N * f, k = Math.floor(x), t = x - k; a[i] = k; b[i] = (k + 1) % f; w[i] = t * t * (3 - 2 * t); }
    return (x, y, z) => {
      const l = (z0, y0) => { const o = (z0 * f + y0) * f; return g[o + a[x]] + (g[o + b[x]] - g[o + a[x]]) * w[x]; };
      const p = l(a[z], a[y]), q = l(a[z], b[y]), r = l(b[z], a[y]), s = l(b[z], b[y]);
      const u = p + (q - p) * w[y], v = r + (s - r) * w[y]; return u + (v - u) * w[z];
    };
  };
  const g4 = gitter(4), g8 = gitter(8), g16 = gitter(16), g32 = gitter(32), t1 = gitter(6), t2 = gitter(13);
  const C = 6, px = new Float32Array(C * C * C * 3); for (let i = 0; i < px.length; i++) px[i] = rnd();
  let i = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const m = g4(x, y, z) * .45 + g8(x, y, z) * .35 + g16(x, y, z) * .2;
    let d1 = 9, d2 = 9; const cx = x / N * C, cy = y / N * C, cz = z / N * C, X = cx | 0, Y = cy | 0, Z = cz | 0;
    for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
      const k = (((Z + c + C) % C) * C + (Y + b + C) % C) * C + (X + a + C) % C;
      const dx = X + a + px[k * 3] - cx, dy = Y + b + px[k * 3 + 1] - cy, dz = Z + c + px[k * 3 + 2] - cz, d = dx * dx + dy * dy + dz * dz;
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    const tr = 1 - Math.min(1, Math.abs(t1(x, y, z) * .7 + t2(x, y, z) * .3 - .5) * 9);
    D[i++] = m * 255; D[i++] = (g32(x, y, z) * .55 + g16(x, y, z) * .45) * 255; D[i++] = Math.min(1, Math.sqrt(d2) - Math.sqrt(d1)) * 255; D[i++] = tr * 255;
  }
  const t = new THREE.Data3DTexture(D, N, N, N);
  t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

/* Gemensamma värden. skym: hur mycket skelett, organ och muskler skymmer (0 när lagret är släckt) */
export const YT = {uBrus:{value:null}, uSkym:{value:new THREE.Vector3(1, 1, 0)}, uEgen:{value:1}, uPuls:{value:0}, uTid:{value:0}, uLiv:{value:0}};

export function brusBild() { return YT.uBrus.value || (YT.uBrus.value = brus()); }

const TYPER = {
  hud:`
    float por = B(vP*95.).g, fl = B(vP*5.).r;
    c *= mix(vec3(.90,.80,.78), vec3(1.05,1.03,1.), smoothstep(.25,.75,fl)); c *= .93 + .14*por;
    h = por*.00022 + B(vP*40.).b*.00016; ru = .50 + .18*por; genom = .22;
    if (vP.y > 1.49) { /* hår, ögonbryn och läppar */
      float ax = abs(vP.x), z = vP.z, s1 = B(vec3(vP.x*34., vP.y*5.+vP.z*4., vP.z*22.)).r, s2 = B(vec3(vP.x*90., vP.y*11.+vP.z*8., vP.z*60.)).g;
      float kant = z > .05 ? mix(1.655,1.674,smoothstep(.05,.075,z)) : z > .018 ? mix(1.605,1.655,smoothstep(.018,.05,z)) : z > -.03 ? mix(1.545,1.605,smoothstep(-.03,.0,z)) : mix(1.512,1.545,smoothstep(-.06,-.03,z));
      float hr = smoothstep(-.004,.005, vP.y - kant + (s1-.5)*.012);
      hr *= 1. - smoothstep(.068,.073,ax)*(1.-smoothstep(1.612,1.622,vP.y))*smoothstep(-.034,-.026,z);
      float bx = (ax-.031)/.021, by = (vP.y-1.6125+bx*bx*.0045)/.0042, br = (1.-smoothstep(.5,1.1,abs(bx)))*(1.-smoothstep(.35,1.,abs(by)))*step(.05,z)*smoothstep(.3,.55,s2)*.75;
      vec3 brun = vec3(.105,.062,.038)*(.55 + 1.1*s1)*(.7 + .6*s2);
      c = mix(c, brun, max(hr, br)); h = mix(h, s1*.0022 + s2*.0006, hr); ru = mix(ru, .56, hr); genom = mix(genom, .10, hr);
    }`,
  ben:`
    float m = B(vP*11.).r, k = B(vP*62.).g, por = B(vP*38.).b;
    c *= mix(vec3(.80,.70,.56), vec3(1.06,1.04,1.), smoothstep(.22,.72,m)); c *= .90 + .18*k;
    c *= mix(1., smoothstep(.0,.16,por), .16);
    h = k*.00035 + m*.0012 + por*.0002; ru = .58 + .2*k; genom = .06;`,
  brosk:`
    float m = B(vP*16.).r; c *= .88 + .24*m; h = m*.0008; ru = .28; genom = .3;`,
  iris:`
    vec2 q = vec2(abs(vP.x)-.0312, vP.y-1.5914); float r = length(q)/.0071, v = atan(q.y,q.x);
    float st = B(vec3(cos(v)*.9, sin(v)*.9, r*.10)).g, s2 = B(vec3(cos(v)*.35, sin(v)*.35, .3+r*.05)).r;
    c = mix(vec3(.10,.24,.38), vec3(.36,.56,.68), st*.7+s2*.5); c = mix(c, vec3(.46,.36,.18), (1.-smoothstep(.38,.62,r))*.5);
    c *= 1.-smoothstep(.80,1.,r)*.85; c *= smoothstep(.36,.42,r); ru = .06;`,
  oga:`float ad = adror(vP*2.6), f = smoothstep(.066,.056,vP.z); c *= vec3(.93,.90,.87); c = mix(c, vec3(.72,.22,.18), ad*.55*f); ru = .07; genom = .12;`,
  tand:`c *= .95 + .1*B(vP*30.).r; ru = .16; genom = .2;`,
  muskel:`
    vec4 a = B(vF*17.), b = B(vF*43.+.37);
    float bunt = a.r*.6 + b.r*.4, fib = b.g*.55 + B(vF*92.).g*.45;
    float sen = smoothstep(.30,.72, vSen + (bunt-.5)*.85);
    vec3 kott = c*mix(vec3(.58,.40,.40), vec3(1.16,1.0,.95), smoothstep(.28,.70,bunt)); kott *= .74 + .52*fib;
    kott = mix(kott, vec3(.80,.62,.54), smoothstep(.62,.80,fib)*.20);
    vec3 vit = vec3(.80,.75,.64)*(.78 + .34*fib)*(.86 + .22*bunt);
    c = mix(kott, vit, sen); h = (bunt*.0026 + fib*.0011)*(1.-.55*sen); ru = mix(.36,.30,sen) + .16*fib; genom = .16;`,
  organ:`
    float m = B(vP*14.).r, k = B(vP*60.).g, ad = adror(vP);
    c *= .84 + .32*m; c = mix(c, c*vec3(.80,.26,.24), ad*.62); c *= .94 + .12*k;
    h = m*.0014 + k*.0002 + ad*.0003; ru = .24 + .22*k; genom = .26;`,
  tarm:`
    float m = B(vP*18.).r, k = B(vP*70.).g, ad = adror(vP*1.25);
    c *= mix(vec3(.90,.72,.70), vec3(1.05,1.02,1.), smoothstep(.2,.7,m)); c = mix(c, vec3(.60,.13,.13), ad*.55); c *= .94+.12*k;
    h = m*.0016 + k*.0003; ru = .20 + .2*k; genom = .34;`,
  lunga:`
    float m = B(vP*8.).r, ce = B(vP*17.).b, sm = B(vP*46.).b, k = B(vP*80.).g;
    c *= mix(vec3(.80,.62,.66), vec3(1.08,1.02,1.02), smoothstep(.25,.72,m));
    c *= mix(vec3(.80,.62,.66), vec3(1.), smoothstep(.0,.13,ce)); c *= mix(.90,1.03,smoothstep(.0,.3,sm)); c *= .92+.14*k;
    h = smoothstep(0.,.35,ce)*.0008 + sm*.0004; ru = .36 + .2*k; genom = .30;`,
  lever:`
    float m = B(vP*9.).r, sm = B(vP*52.).b, k = B(vP*85.).g;
    c *= vec3(.86,.56,.56)*(.78 + .46*m); c *= mix(.80,1.06,smoothstep(.0,.3,sm)); c *= .93+.12*k;
    h = m*.0014 + sm*.0003; ru = .20 + .16*k; genom = .16;`,
  hjarta:`
    vec3 q = vP - vec3(.022,1.29,.024); float vr = q.y*9. + atan(q.x,q.z);
    vec3 s = vec3(sin(vr)*.5, length(q)*13., cos(vr)*.5);
    float fib = B(vec3(q.x*30.+q.y*46., q.y*14.-q.x*8., q.z*30.)).r, k = B(vP*75.).g, fe = B(vP*21.).r, ad = adror(vP*1.7);
    c *= mix(vec3(.62,.50,.50), vec3(1.14,1.02,.98), smoothstep(.25,.7,fib)); c *= .9+.2*k;
    float fett = smoothstep(.56,.68,fe); c = mix(c, vec3(.82,.60,.30)*(.8+.35*k), fett*.62); c = mix(c, vec3(.42,.05,.06), ad*.5*(1.-fett));
    h = fib*.0014 + fett*.0010 + k*.0003; ru = .24 + .18*k; genom = .20;`,
  hjarna:`
    float m = B(vP*12.).r, k = B(vP*70.).g, ad = adror(vP*1.5);
    c *= mix(vec3(.92,.76,.74), vec3(1.05,1.02,.98), m); c = mix(c, vec3(.55,.10,.12), ad*.5); c *= .94+.12*k;
    h = m*.0010 + k*.0003; ru = .26 + .2*k; genom = .24;`,
  karl:`
    float d = length(vP - vec3(.02,1.29,.02)), k = B(vP*46.).g, st = B(vec3(vP.x*26., vP.y*5., vP.z*26.)).r;
    c *= .80 + .40*st; c *= .92+.14*k; h = st*.0006; ru = .22 + .14*k; genom = .28;
    #ifdef VEN
      float v = B(vec3(vP.x*9., vP.z*9., d*7. + uTid*.35)).r; glod = c*smoothstep(.52,.74,v)*.50*uLiv;
    #else
      float f = fract(uPuls - d*1.15), v = exp(-f*5.)*smoothstep(0.,.05,f);
      float bl = B(vec3(vP.x*9., vP.z*9., d*9. - uTid*1.1)).r; glod = c*(v*.95 + smoothstep(.54,.74,bl)*.28)*uLiv;
    #endif`,
  nerv:`
    float k = B(vec3(vP.x*50., vP.y*9., vP.z*50.)).r, m = B(vP*20.).r;
    c *= .74 + .5*k; c *= .92+.16*m; h = k*.0007; ru = .34; genom = .22;
    float d = length(vP - vec3(0.,1.62,0.)), f = fract(uTid*.42 - d*1.7 + m*.12); glod = vec3(1.,.86,.42)*exp(-f*26.)*smoothstep(0.,.02,f)*.55*uLiv;`
};

export class YtaMat extends THREE.MeshStandardMaterial {
  constructor(p = {}) { const {typ, ven, ...r} = p; super(r); this.typ = typ || "organ"; this.ven = !!ven; }
  copy(s) { super.copy(s); this.typ = s.typ; this.ven = s.ven; return this; }
  customProgramCacheKey() { return "yta" + this.typ + this.ven; }
  onBeforeCompile(sh) {
    brusBild();
    Object.assign(sh.uniforms, YT);
    const m = this.typ === "muskel";
    sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
      attribute vec3 _ao; attribute float _aom; varying vec3 vP; varying vec4 vAo;
      ${m ? "attribute vec3 _fk; attribute float _sen; varying vec3 vF; varying float vSen;" : ""}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
      vP = position; vAo = vec4(_ao, _aom); ${m ? "vF = _fk; vSen = _sen;" : ""}`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
      ${this.ven ? "#define VEN" : ""}
      precision highp sampler3D; uniform sampler3D uBrus; uniform vec3 uSkym; uniform float uPuls, uTid, uLiv, uEgen;
      varying vec3 vP; varying vec4 vAo; ${m ? "varying vec3 vF; varying float vSen;" : ""}
      vec4 B(vec3 p) { return texture(uBrus, p); }
      float adror(vec3 p) { float g = B(p*7.).r; vec3 q = p + (g-.5)*.02;
        return max(smoothstep(.72,.96,B(q*8.).a)*smoothstep(.42,.6,g), smoothstep(.80,.98,B(q*21.).a)*.55*smoothstep(.35,.6,g)); }
      float ytH = 0., ytGenom = 0.; vec3 ytGlod = vec3(0.); float ytRu = .5;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      { vec3 c = diffuseColor.rgb, glod = vec3(0.); float h = 0., ru = .5, genom = 0.;
        ${TYPER[this.typ]}
        diffuseColor.rgb = c; ytH = h; ytRu = ru; ytGenom = genom; ytGlod = glod; }`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(ytRu, .08, 1.);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
        float det = dot(sx, r1) * faceDirection; vec3 gr = sign(det)*(dFdx(ytH)*r1 + dFdy(ytH)*r2);
        vec3 nn = abs(det)*normal - gr; if (dot(nn, nn) > 1e-20) normal = normalize(nn); }`)
      .replace("#include <opaque_fragment>", `
      { vec3 kr = mix(vec3(1.), vAo.yzw, uSkym);
        float ao = mix(1., pow(clamp(vAo.x*1.25, 0., 1.), .75), uEgen) * (.12 + .88*kr.x) * (.12 + .88*kr.y) * (.12 + .88*kr.z);
        vec3 farg = diffuseColor.rgb / max(.001, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)));
        vec3 aoF = pow(vec3(max(ao, .02)), mix(vec3(1.25), vec3(.62), farg));
        float kant = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.6);
        outgoingLight += farg*sqrt(diffuseColor.rgb)*kant*ytGenom; outgoingLight *= aoF; outgoingLight += ytGlod*(.35 + .65*ao); }
      #include <opaque_fragment>`);
  }
}

/* Vilken yta en del ska ha */
export function typFor(s, id) {
  if (s === "hud") return "hud";
  if (id === "tander") return "tand";
  if (id === "ogon") return "oga";
  if (id === "iris") return "iris";
  if (id === "revbensbrosk" || id === "luftstrupe") return "brosk";
  if (s === "skelett") return "ben";
  if (s === "muskler") return "muskel";
  if (s === "karl" || s === "ven") return "karl";
  if (s === "nerver") return "nerv";
  return {lungor:"lunga", lever:"lever", hjarta:"hjarta", hjarna:"hjarna", tunntarm:"tarm", tjocktarm:"tarm", tolvfinger:"tarm", blindtarm:"tarm", magsack:"tarm"}[id] || "organ";
}
/* Delar som ritas i kod saknar punktdata: fyll i "ingen skugga" */
export function fyllData(g) {
  const n = g.attributes.position.count, f = (k, d) => { if (!g.attributes[k]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * d).fill(1), d)); };
  f("_ao", 3); f("_aom", 1);
}
