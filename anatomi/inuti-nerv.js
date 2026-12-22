/* Världarna i Hjärnan och nerverna. Varje funktion bygger en värld; upp(t) ställer allt för sekunden t. Se inuti.js.
   Signalen är alltid guldgul. Nervceller är blå, lila och rosa, myelinet är gräddvitt. Färgerna är valda för tydlighet. */
import * as THREE from "three";
import {Bana, Varld, Svarm, rorForm, natyta, smin, glod, kl, sm, mx, br, slump, v3} from "./inuti.js?v=1";
const TAU = Math.PI*2, F = x => new THREE.Color(x), p = v3(0,0,0), q = v3(0,0,0), w = v3(0,0,0), M4 = new THREE.Matrix4();
const GULD = "vec3(1.,.50,.07)";
const smax = (a, b, k) => -smin(-a, -b, k), langd = (a, b) => a.distanceTo(b);

/* ---------- Grenar: många rör och kulor i samma form. _d = (väg längs grenen, sort, radie, fas) ---------- */
class Gren {
  constructor() { this.P = []; this.N = []; this.D = []; this.I = []; }
  ror(pts, r0, r1, d0 = 0, sort = 0, {ns = 10, nt = 7, r = null, fas = 0, rund = false} = {}) {
    const b = new Bana(pts.map(a => a.isVector3 ? a.toArray() : a), ns), o = this.P.length/3;
    for (let i = 0; i <= ns; i++) { const u = i/ns, rr = (r ? r(u) : mx(r0, r1, u))*(rund ? Math.sqrt(Math.max(0, 1-Math.pow(Math.abs(u*2-1), 6))) : 1); for (let j = 0; j <= nt; j++) { const th = j/nt*TAU; q.set(0,0,0).addScaledVector(b.N[i], Math.cos(th)).addScaledVector(b.B[i], Math.sin(th)); this.N.push(q.x, q.y, q.z); this.P.push(b.P[i].x+q.x*rr, b.P[i].y+q.y*rr, b.P[i].z+q.z*rr); this.D.push(d0+u*b.L, sort, rr, fas);
      if (i < ns && j < nt) { const a = o+i*(nt+1)+j, c = a+nt+1; this.I.push(a, a+1, c, a+1, c+1, c); } } }
    return b;
  }
  kula(c, r, d0 = 0, sort = 0, form = null, n = 4, fas = 0) {
    const g = new THREE.IcosahedronGeometry(1, n), a = g.attributes.position, o = this.P.length/3; // egna hörn per yta, men mjuka normaler
    for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i).normalize(); w.copy(q); if (form) form(w); this.P.push(c.x+w.x*r, c.y+w.y*r, c.z+w.z*r); this.N.push(q.x, q.y, q.z); this.D.push(d0, sort, r, fas); this.I.push(o+i); }
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute("_d", new THREE.Float32BufferAttribute(this.D, 4)); g.setIndex(this.I); return g; }
}
/* gren som delar sig: ropar sig själv tills djupet är slut. Ger tillbaka spetsarna. */
function vax(G, r, a, dir, len, rad, djup, d0, o) {
  const e = dir.clone(), P = [a.clone()]; let c = a.clone();
  for (let i = 0; i < 3; i++) { e.x += (r()-.5)*o.krok; e.y += (r()-.5)*o.krok; e.z += (r()-.5)*o.krok*(o.platt ?? 1); if (o.dra) e.addScaledVector(o.dra, .12); e.normalize(); c = c.clone().addScaledVector(e, len/3); P.push(c); }
  const slut = rad*(djup ? .66 : .35), b = G.ror(P, rad, slut, d0, o.sort || 0, {ns:djup > 2 ? 9 : 6, nt:djup > 2 ? 8 : 6, r:o.rot ? u => mx(rad, slut, u)+o.rot*Math.exp(-u*7) : null});
  if (djup >= (o.led ?? 1)) G.kula(c, slut*1.02, d0+b.L, o.sort || 0, null, 1);
  if (!djup) { (o.spets || (o.spets = [])).push({p:c, d:d0+b.L}); return; }
  for (let i = 0; i < 2; i++) { const f = e.clone(), v = (i ? 1 : -1)*(o.vid*(.6+.7*r())); if (o.platt !== undefined) f.applyAxisAngle(v3(0,0,1), v); else f.applyAxisAngle(v3(r()-.5, r()-.5, r()-.5).normalize(), v); vax(G, r, c, f, len*(o.kort*(.8+.4*r())), slut, djup-1, d0+b.L, {...o, rot:0, spets:o.spets || (o.spets = [])}); }
}
/* en nervcell: cellkropp, utskott (sort 0) och en lång tråd nedåt (sort 1) */
function nervcell(fro, {n = 6, len = 2.3, djup = 2, axon = 9} = {}) {
  const r = slump(fro), G = new Gren(); G.kula(v3(0,0,0), .56, 0, 2, v => { v.y *= 1.25; v.multiplyScalar(1+.12*Math.sin(v.x*4+fro)+.10*Math.sin(v.z*5+v.y*3)); }, 5);
  for (let i = 0; i < n; i++) { const y = i ? .75-1.45*i/n : 1, a = i*2.4+r(), h = Math.sqrt(1-y*y), d = v3(Math.cos(a)*h, y, Math.sin(a)*h).normalize(); vax(G, r, d.clone().multiplyScalar(.38), d, len*(i ? .8+.4*r() : 1.5), i ? .15 : .22, djup, .38, {krok:.5, vid:.55, kort:.78, rot:.16}); }
  G.ror([[0,-.35,0],[.1,-axon*.3,.2*(r()-.5)],[(r()-.5)*2.4,-axon*.65,(r()-.5)*2],[(r()-.5)*4,-axon,(r()-.5)*3]], .10, .07, .35, 1, {ns:26, nt:7, r:u => .085+.13*Math.exp(-u*16)});
  return G.geo();
}
/* grenar som kommer nära kameran smalnar av, så att inget täcker bilden */
const SMAL = "\nmat4 im = modelMatrix;\n#ifdef USE_INSTANCING\nim = im*instanceMatrix;\n#endif\npos -= normal*vD.z*.97*(1.-smoothstep(1.3, 3.6, length(cameraPosition-(im*vec4(position, 1.)).xyz)));\n";
/* pulsen i en nervcell: in genom utskotten, blixt i cellkroppen, ut längs tråden */
const PULS = (T, L, A) => `float fu = fract(uT/${T.toFixed(2)}+vD.w), pu = 0.; if (vD.y < .5) pu = exp(-pow((vD.x-${L.toFixed(1)}*(1.-fu/.42))/.42, 2.))*step(fu, .5); else if (vD.y > 1.5) pu = exp(-pow((fu-.45)/.05, 2.))*.62; else pu = exp(-pow((vD.x-${A.toFixed(1)}*(fu-.46)/.5)/.6, 2.))*step(.4, fu);`;
const FASV = "\n#ifdef USE_INSTANCING\nvD.w = fract(instanceMatrix[3].x*1.37+instanceMatrix[3].z*.73);\n#endif\n", fasJ = p => br(p.x*1.37+p.z*.73);
const cellM = (V, T, L, A, till = "") => V.vav({color:0xffffff, genom:.85, vert:FASV+SMAL, farg:`float m = B(vP*.35).r, g = B(vP*1.5).g; c *= .55+.65*m; h = m*.05+g*.012; ru = .34+.2*g; ${PULS(T, L, A)} ${till} glod = ${GULD}*pu*1.5+c*.05; c = mix(c, vec3(.95,.52,.10), pu*.6);`});

/* 1. Huden inifrån: fria nervändar som känner värmen */
export function kansel(env) {
  const V = new Varld(env, {dis:0x3a1218, tat:.055, fov:64}), r = slump(19), uH = {value:0}, uS = {value:-9}; V.lampa.intensity = 4.5;
  // undersidan av överhuden: små knölar, glöder där kastrullen är
  const hy = (x, z) => 3.1+.42*Math.sin(x*1.25+.5*Math.sin(z*.9))*Math.sin(z*1.15+.6*Math.sin(x*.7))+.10*Math.sin(x*3.1+z*2.3), g = new THREE.PlaneGeometry(26, 26, 150, 150); g.rotateX(Math.PI/2); { const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, hy(a.getX(i), a.getZ(i))); g.computeVertexNormals(); }
  V.in(g, V.vav({color:0xd98a78, side:THREE.DoubleSide, uni:{uH}, genom:.5, farg:`float m = B(vP*.22).r, ce = B(vP*.62).b, g = B(vP*1.6).g; float rand = smoothstep(.02,.22,ce); c *= (.55+.6*m)*(.62+.42*rand); h = rand*.09+g*.008; ru = .42+.15*g; float het = exp(-dot(vP.xz-vec2(.2,-1.), vP.xz-vec2(.2,-1.))*.085)*uH*(.8+.2*sin(uT*5.+m*8.)); glod = vec3(1.,.27,.05)*het*(.35+.95*rand); c = mix(c, vec3(1.,.5,.2), het*.4);`}));
  // nervträdet
  const G = new Gren(), o = {krok:.42, vid:.46, kort:.80, rot:0, dra:v3(0,1,0), spets:[]}, ST = [[.1,-4.6,-1.1],[-1.9,-4.9,-2.6],[2.3,-4.8,-2.4]];
  ST.forEach(([x, y, z], i) => vax(G, r, v3(x, y, z), v3(0, 1, 0), i ? 2.6 : 2.9, i ? .13 : .17, i ? 4 : 5, 0, o));
  ST.forEach(([x, y, z]) => { const o0 = G.D.length, rr = x === .1 ? .175 : .135, bb = G.ror([[x*.25,-15,z*.4-1],[x*.35,-11,z*.6-.6],[x*.8,-7.4,z],[x,y+.05,z]], .21, x === .1 ? .17 : .13, 9.8, 1, {ns:40, nt:9}); for (let k = o0+3; k < G.D.length; k += 4) G.D[k] = 18.8+bb.L; G.kula(v3(x, y, z), rr*1.12, 0, 0, null, 2); });
  const topp = 9.0, nerv = V.vav({color:0xf3cf86, uni:{uS}, genom:.9, farg:`float m = B(vP*.5).r, g = B(vP*2.).g; c *= .6+.6*m; h = m*.03+g*.006; ru = .3; float d = vD.y < .5 ? ${topp.toFixed(1)}-vD.x : vD.w-vD.x; float pu = 0.; for (int i = 0; i < 6; i++) pu += exp(-pow((d-uS+float(i)*2.6)/.42, 2.)); pu *= step(.0, uS+.3); glod = ${GULD}*pu*1.5+c*.05; c = mix(c, vec3(.95,.52,.10), min(1.,pu)*.6);`}); V.in(G.geo(), nerv);
  // bindväv och ett par hårfina blodkärl
  const K = new Gren(); for (let i = 0; i < 170; i++) { const a = r()*TAU, R = 2.6+r()*7, y = -13+r()*14.5, x = Math.cos(a)*R, z = Math.sin(a)*R-1.5, b = r()*TAU; if (z > -.5 && R < 5.5) continue; K.ror([[x-Math.cos(b)*3,y-.4+r(),z-Math.sin(b)*3],[x-Math.cos(b),y+r()*.8,z-Math.sin(b)],[x+Math.cos(b),y-r()*.8,z+Math.sin(b)],[x+Math.cos(b)*3,y+r()*.6,z+Math.sin(b)*3]], .05+.08*r(), .05, 0, 0, {ns:18, nt:6, rund:true}); }
  V.in(K.geo(), V.vav({color:0xb8707a, genom:.8, vert:SMAL, farg:"float m = B(vP*.6).r, s = B(vec3(vD.x*.06, vP.yz*1.3)).g; c *= .4+.55*m+.25*s; h = s*.03; ru = .4;"}));
  const S = new Gren(); for (const [x, z, k] of [[-2.9,-3.4,1],[3.3,-3.7,-1],[.9,-5.2,1]]) S.ror([[x,-9,z],[x+.2*k,-3,z],[x-.1,.9,z],[x+.15,2.2,z+.1],[x+.5*k,2.35,z],[x+.75*k,1.1,z-.1],[x+.6*k,-3,z],[x+.9*k,-9,z]], .19, .19, 0, 0, {ns:90, nt:10});
  V.in(S.geo(), V.vav({color:0xc4242c, genom:.7, farg:"float m = B(vP*.6).r, fl = B(vec3(vD.x*.22-uT*.35, vP.xz*.4)).g; c *= .5+.5*m+.5*fl; h = m*.03; ru = .22;"}));
  const VN = 90, va = glod(VN, .5, 0xff7a30), vd = [...Array(VN)].map(() => [r(), r(), r(), r()]); V.in(va); const gn = Math.min(60, o.spets.length), gl = glod(gn, .95, 0xffb94a); V.in(gl);
  const het = V.ljus(0xff5a1c, 0, .2, 1.9, -.6, 1.1);
  V.upp = t => { uH.value = sm(.2, 2.0, t)*(1-.45*sm(6, 8.5, t)); uS.value = (t-1.7)*3.6; het.intensity = 20*uH.value; const c = V.cam, e = sm(2.8, 8.2, t);
    c.position.set(mx(-.9, .9, e)+.1*Math.sin(t*.8), mx(.2, -6.6, e), mx(3.9, 2.9, sm(0, 6, t))); p.set(mx(.2, .1, e), mx(2.0, -9.4, e), -1.3); c.lookAt(p);
    for (let i = 0; i < VN; i++) { const [a, b, d, f] = vd[i], u = br(a+t*.28*(.6+f)); p.set((b-.5)*5+.2, 3-u*3.2, (d-.5)*4.4-1); va.satt(i, p, uH.value*sm(0, .15, u)*(1-u)*.55); } va.klar();
    for (let i = 0; i < gn; i++) { const s = o.spets[i], d = topp-s.d; let k = 0; for (let j = 0; j < 6; j++) k += Math.exp(-(((d-uS.value+j*2.6)/.7)**2)); gl.satt(i, s.p, uS.value > -.3 ? k*.8 : 0); } gl.klar(); };
  V.etikett("Huden är het", () => v3(.6, 2.6, -1.4), .5, 2.8); V.etikett("Sinnesceller som känner värme", () => o.spets[3].p, 1.9, 4.6); V.etikett("Signalen åker iväg", t => v3(.4, V.cam.position.y-2.4, -1.2), 5, 7.8);
  return V;
}

/* 2. Nerven: många trådar tätt ihop. Signalen hoppar mellan myelinets mellanrum. ut = från hjärnan och utåt */
function nerv(env, ut) {
  const V = new Varld(env, {dis:0x1c0e2e, tat:.044, fov:66}), r = slump(ut ? 47 : 31), b = new Bana([[0,0,8],[0,0,0],[1.6,.5,-12],[-.6,-.7,-25],[-2.4,.8,-39],[1.2,1.4,-54],[2.4,-.4,-69],[.2,.2,-84],[0,0,-100]], 500), L = b.L, P = 5.2; V.lampa.intensity = 3.6;
  // svept med avstånd: vD.x = väg längs röret, vD.z = radie
  const T = [[2.05,.2,.78],[2.0,2.05,.72],[2.1,3.9,.80],[3.35,1.1,.66],[3.5,2.95,.74],[3.3,4.95,.7],[2.35,5.25,.5],[4.5,.35,.8],[4.7,1.9,.85],[4.6,3.6,.8],[4.8,4.4,.78],[4.6,5.6,.84]], S = [], ri = ut ? 1 : 1;
  const huvud = t => ut ? 13+t*5.4 : 12.5+t*4.3; // var signalen är i den tråd vi följer
  T.forEach(([R, th, rr], i) => { const uS = {value:0}, uF = {value:i*1.73%P}, pts = []; for (let s = 0; s <= L; s += 5) pts.push(b.vid(s, R+.16*Math.sin(s*.21+i), th+.10*Math.sin(s*.13+i*2), v3(0,0,0)).toArray()); const bb = new Bana(pts, 420), foga = `float f = mod(s+uF, ${P.toFixed(1)}), k = smoothstep(.0,.34,f)*smoothstep(${P.toFixed(1)},${(P-.34).toFixed(2)},f);`;
    V.in(rorForm(bb, {ns:760, nt:i < 7 ? 36 : 22}), V.vav({color:0xffffff, uni:{uS, uF}, side:THREE.BackSide, genom:.7, rad:`${foga} return ${rr.toFixed(2)}*mix(.40, 1.+.035*sin(s*1.9+th*2.), k);`,
      farg:`float s = vD.x; ${foga} float m = B(vP*.22).r, g = B(vP*1.3).g, la = B(vec3(s*.05, cos(vD.y)*.42, sin(vD.y)*.42)).g; vec3 my = vec3(.86,.68,.48)*(.34+.42*m+.34*la); my = mix(my, vec3(.62,.32,.46), .55*smoothstep(.45,.75,m)); vec3 ax = vec3(.62,.26,.20)*(.6+.5*g); c = mix(ax, my, k); h = k*la*.05+g*.004; ru = mix(.35, .24+.14*g, k); float a = 0.; for (int i = 0; i < 4; i++) { float x = (s-uS+float(i)*21.)/1.; a += (1.-k)*exp(-x*x/3.4)*1.9+k*exp(-x*x/2.2)*.34; } glod = ${GULD}*a+c*.03; c = mix(c, vec3(.95,.52,.10), min(1.,a)*.5);`})).material.side = THREE.DoubleSide; S.push({uS, uF:uF.value, bb, f:i ? .75+.5*r() : 1, o:i ? r()*21 : 0, rr}); });
  // tunna trådar utan myelin: här glider signalen, och det går långsammare
  const tunn = []; if (!ut) { const uS = {value:0}, G = new Gren(); for (let i = 0; i < 9; i++) { const pts = []; for (let s = 0; s <= L; s += 5) pts.push(b.vid(s, 1.75+.22*Math.cos(i*2.4)*Math.sqrt(i/9)+.05*Math.sin(s*.4+i), 5.0+.16*Math.sin(i*2.4)*Math.sqrt(i/4)+.05*Math.sin(s*.3+i*2), v3(0,0,0))); G.ror(pts, .085, .085, 0, 0, {ns:260, nt:8, fas:i*2.3}); tunn.push(pts); } V.in(G.geo(), V.vav({color:0xd98aa8, uni:{uS}, genom:.9, farg:`float m = B(vP*.6).r; c *= .6+.6*m; h = m*.02; ru = .3; float x = mod(vD.x-uS-vD.w, 11.)-5.5; float a = exp(-x*x/.5); glod = vec3(1.,.36,.10)*a*.9+c*.05;`})); tunn.uS = uS; }
  // bindväv mellan trådarna och kanten på nerven
  V.in(rorForm(b, {ns:200, nt:64}), V.vav({color:0x7a3a62, side:THREE.DoubleSide, rad:"return 6.1+.25*sin(s*.4+th*3.);", farg:"float s_ = B(vec3(vD.x*.03, cos(vD.y)*1.6, sin(vD.y)*1.6)).g, m = B(vP*.15).r; c *= .35+.5*m+.35*s_; h = s_*.08; ru = .5;"}));
  const N = 160, st = glod(N, .16, 0xffd9b0), sd = [...Array(N)].map(() => [r()*L, 1.2+r()*3.6, r()*TAU, r()]); V.in(st); sd.forEach(([s, R, th, f], i) => { b.vid(s, R, th, p); st.satt(i, p, .25+.4*f); }); st.klar();
  const GN = S.length*4, gl = glod(GN, 3.6, 0xff9a24), hv = V.ljus(0xffc860, 0, 0, 0, 0, 1.3); V.in(gl);
  // närmaste mellanrum: där lyser det
  const nod = (S_, x) => { const k = Math.round((x+S_.uF)/P); return k*P-S_.uF; };
  const steg = x => { const k = x/P, n = Math.floor(k), f = k-n; return (n+sm(.38, .62, f))*P; };
  V.upp = t => { const h = huvud(t), cs = h-mx(6.2, 5.2, sm(0, 6, t)), c = V.cam; b.vid(cs, .35+.15*Math.sin(t*.5), 3.4+t*.10, c.position); b.vid(cs+5.5, .55, .6, p); c.lookAt(p);
    S.forEach((s, i) => { const x = i ? h*s.f+s.o : h; s.uS.value = steg(x+s.uF)-s.uF; if (i) { const lag = 21; s.uS.value = br((s.uS.value-cs+16)/lag)*lag+cs-16+lag; } });
    S.forEach((s, i) => { for (let j = 0; j < 4; j++) { const x = s.uS.value-j*21, n = nod(s, x), d = x-n, k = Math.exp(-d*d/3.4); if (n > 0 && n < s.bb.L) { s.bb.pos(n, p); gl.satt(i*4+j, p, k*.75*sm(.6, 2.4, langd(p, c.position))); if (!i && !j) { hv.position.copy(b.vid(kl(n, 0, L), 1.0, .2, w)); hv.intensity = 12*k; } } else gl.satt(i*4+j, p.set(0,99,0), 0); } }); gl.klar();
    if (tunn.uS) tunn.uS.value = t*2.0; };
  const vid = (i, d) => t => { const s = S[i], n = nod(s, huvud(t)-d); return s.bb.pos(n, v3(0,0,0)); };
  if (ut) { V.etikett("Signal från hjärnan", vid(0, 0), .7, 3.2); V.etikett("Ut mot musklerna", t => b.vid(huvud(t)+3, .4, 1, v3(0,0,0)), 3.2, 5.4); }
  else { V.etikett("Nerv: många trådar tätt ihop", t => b.vid(huvud(t)+4, .3, 1, v3(0,0,0)), .7, 3.6); V.etikett("Isolering av fett (myelin)", t => { const s = S[1], n = nod(s, huvud(t)-1); return s.bb.vid(n+P/2, .5, 0, v3(0,0,0)); }, 3.8, 7.2); V.etikett("Signalen hoppar mellan mellanrummen", vid(0, 0), 7, 10.8); V.etikett("Tunna trådar: långsammare signal", t => b.vid(huvud(t)-1.6, 1.75, 5.0, v3(0,0,0)), 11.8, 15.6); }
  return V;
}
export const nervIn = env => nerv(env, false), nervUt = env => nerv(env, true);

/* 3. Synapsen i ryggmärgen: signalen går över till nästa nervcell med hjälp av ett ämne */
export function synaps(env) {
  const V = new Varld(env, {dis:0x0d0c28, tat:.050, fov:56}), r = slump(37), uA = {value:0}, uB = {value:-9}; V.lampa.intensity = 5;
  const axb = new Bana([[0,2.4,0],[-.2,4.2,-.2],[-1.0,6.6,-.9],[-2.8,9.5,-2]], 60), nar = (x, y, z) => { let m = 1e9; for (let i = 0; i <= 60; i += 2) { const a = axb.P[i], d = (a.x-x)**2+(a.y-y)**2+(a.z-z)**2; if (d < m) m = d; } return Math.sqrt(m); };
  const knopp = (x, y, z) => { const e = (Math.hypot(x/2.05, (y-1.75)/1.72, z/1.95)-1)*1.8; return smax(smin(e, nar(x, y, z)-.52, .7), .30+.035*Math.sin(x*3+z*2)-y, .30); };
  const mott = (x, y, z) => { const e = (Math.hypot(x/2.35, (y+1.45)/1.55, z/2.2)-1)*1.7, sk = Math.max(Math.hypot(x+.12*Math.sin(y), z)-.62, y+.9), de = Math.hypot(y+5.0-.25*Math.sin(x*.5), z+.25*Math.sin(x*.4))-1.25; return smax(smin(smin(e, sk, .8), de, .9), y+.30+.035*Math.sin(x*3+z*2), .26); };
  const gm = natyta(mott, [-9,-6.8,-2.6], [9,.2,2.6], .16, {solid:true, d:(x, y, z) => [y > -3.6 ? -y : 3.8+Math.hypot(x, y+4), 0, 0, 0]}), gk = natyta(knopp, [-4.2,-.1,-3.2], [2.6,9.4,2.5], .14, {solid:true});
  V.in(gm, V.vav({color:0x8a5ae0, uni:{uB}, genom:.9, farg:`float m = B(vP*.28).r, g = B(vP*1.3).g, ce = B(vP*.8).b; c = mix(vec3(.30,.20,.72), vec3(.72,.30,.70), m)*(.6+.6*m); h = m*.10+smoothstep(0.,.25,ce)*.006+g*.007; ru = .30+.15*g; float a = exp(-pow((vD.x-uB)/.9, 2.))*step(-.5, uB); glod = ${GULD}*a*1.1+c*.05; c = mix(c, vec3(.95,.52,.10), a*.5);`}));
  const hinna = V.in(gk, V.vav({color:0x5ab4ff, uni:{uA}, transparent:true, depthWrite:false, genom:1.0, farg:`float m = B(vP*.3).r, g = B(vP*1.4).g; float k = pow(1.-abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.5); c = mix(vec3(.16,.42,.86), vec3(.35,.75,1.), m); alfa = .10+.62*k; h = m*.07+g*.006; ru = .16; float a = exp(-pow((vP.y-uA)/.9, 2.)); glod = ${GULD}*a*(.35+.8*k)+c*k*.12; alfa = min(1., alfa+a*.35);`})); hinna.renderOrder = 5;
  // mottagare på nästa cell
  const NR = 44, mo = new Svarm(new THREE.TorusGeometry(.085, .038, 8, 14), new THREE.MeshStandardMaterial({color:0xffffff, roughness:.35}), NR, true), rp = []; V.in(mo);
  for (let i = 0; i < NR; i++) { const a = i*2.39996, R = 1.72*Math.sqrt((i+.5)/NR), x = Math.cos(a)*R, z = Math.sin(a)*R; rp.push(v3(x, -.285-.035*Math.sin(x*3+z*2)-.02*R, z)); }
  // blåsor: de flesta väntar, några åker ner och tömmer sig
  const NB = 92, NT = 18, bl = new Svarm(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshPhysicalMaterial({color:0xffd9a0, roughness:.22, emissive:0x7a3c08, emissiveIntensity:.5, clearcoat:.6}), NB), bp = []; V.in(bl);
  for (let i = 0; i < NB; i++) { let n = 0; do { const a = r()*TAU, R = 1.6*Math.sqrt(r()); p.set(Math.cos(a)*R, .75+r()*(i < NT ? .8 : 2.0), Math.sin(a)*R); } while (n++ < 60 && (knopp(p.x, p.y, p.z) > -.26 || bp.some(b => b.distanceTo(p) < .29))); bp.push(p.clone()); }
  const mal = [...Array(NT)].map((_, i) => { const a = i*2.39996+.4, R = 1.45*Math.sqrt((i+.5)/NT); return v3(Math.cos(a)*R, .46, Math.sin(a)*R); });
  // mitokondrier i knoppen
  const mi = V.vav({color:0xd8603a, genom:.8, farg:"float s = .5+.5*sin(vP.y*16.+3.*B(vP*.7).r); c *= .55+.55*s; h = s*.03; ru = .35;"}), mg = new THREE.CapsuleGeometry(.23, .8, 8, 24, 1); for (const [x, y, z, a] of [[-.95,2.55,-.5,.6],[.85,2.35,-.75,-.8]]) { const m = V.in(mg, mi); m.position.set(x, y, z); m.rotation.set(.4, a, a); }
  const NM = NT*12, tr = glod(NM, .22, 0xffe08a), td = [...Array(NM)].map((_, i) => [r(), r(), (r()*NR)|0, r()]); V.in(tr); const kn = new Svarm(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({color:0xffe9b0}), NM); V.in(kn);
  // andra trådar i bakgrunden
  const G = new Gren(); for (let i = 0; i < 34; i++) { const a = r()*TAU, y = -8+r()*17, R = 6+r()*8, x = Math.cos(a)*R, z = -Math.abs(Math.sin(a)*R)-3.4, d = r()*TAU; G.ror([[x-6*Math.cos(d),y-3*Math.sin(d),z+r()*2],[x-2*Math.cos(d),y+r()*2-1,z],[x+2*Math.cos(d),y+r()*2-1,z],[x+6*Math.cos(d),y+3*Math.sin(d),z-r()*2]], .25+.5*r(), .2+.3*r(), 0, 0, {ns:30, nt:10, rund:true, fas:r()*30}); }
  V.in(G.geo(), V.vav({color:0x4a4ab8, genom:1, farg:`float m = B(vP*.3).r; c = mix(vec3(.10,.16,.50), vec3(.46,.16,.50), smoothstep(.35,.65,m))*(.6+.6*m); h = m*.08; ru = .4; float x = mod(vD.x-uT*5.-vD.w, 30.)-15.; glod = ${GULD}*exp(-x*x/1.4)*.7+c*.05;`}));
  V.ljus(0x9ac8ff, 14, 3, 4, 4); V.ljus(0xff8ad0, 10, -4, -2.5, 3.5); const bx = V.ljus(0xffc050, 0, 0, .1, 1.2, 1.2), T = 3.7, t0 = .5, HV = F(0x64d8c8), GU = F(0xffe08a), _c = F(0);
  V.upp = t => { const x = t-t0+T, n = Math.floor(x/T), f = x < T ? -1 : x-n*T; uA.value = f < 0 ? 20 : mx(9.5, -1.5, kl(f/1.05)); uB.value = f < 0 ? -9 : (f-1.95)*4.4; bx.intensity = 9*Math.exp(-(((f-1.55)/.5)**2));
    const c = V.cam, e = sm(.2, 2.6, t), e2 = sm(5.2, 9.2, t); c.position.set(mx(mx(-2.6, 1.5, e), 3.4, e2)+.1*Math.sin(t*.7), mx(mx(5.4, .95, e), -1.0, e2), mx(mx(5.2, 5.3, e), 7.6, e2)); p.set(mx(-.5, 0, e), mx(mx(4.2, .45, e), -1.7, e2), 0); c.lookAt(p);
    for (let i = 0; i < NB; i++) { p.copy(bp[i]); p.x += .035*Math.sin(t*1.3+i); p.y += .035*Math.sin(t*1.1+i*2); let s = .125; if (i < NT && f >= 0) { const a = .95+i/NT*.35, g = sm(a, a+.32, f); p.lerp(mal[i], g); const tom = sm(a+.34, a+.62, f), ny = sm(2.6, 3.5, f); if (f > 2.55) { p.copy(bp[i]); s = .125*ny; } else s = .125*(1-tom); } bl.satt(i, p, s); } bl.klar();
    for (let i = 0; i < NM; i++) { const [a, b, k, g] = td[i], v = i%NT, s0 = .95+v/NT*.35+.38, u = f < 0 ? 0 : (f-s0-a*.22)/(.55+.35*b); let z = 0; if (u > 0 && f < 3.2) { const m = rp[k], h = kl(u); p.copy(mal[v]); p.y -= .10; p.x += (g-.5)*.5*sm(0, .5, h); p.lerp(m, sm(.1, 1, h)); p.x += .05*Math.sin(t*9+i)*(1-h); p.z += .05*Math.cos(t*8+i*2)*(1-h); z = sm(0, .1, h)*(1-sm(2.5, 3.1, f)); } else p.set(0, .4, 0); tr.satt(i, p, z*.75); kn.satt(i, p, z*.026); } tr.klar(); kn.klar();
    const lj = f < 0 ? 0 : sm(1.7, 2.0, f)*(1-sm(2.5, 3.2, f)); for (let i = 0; i < NR; i++) { mo.satt(i, rp[i], 1+.2*lj, Math.PI/2); _c.copy(HV).lerp(GU, lj); mo.instanceColor.setXYZ(i, _c.r, _c.g, _c.b); } mo.klar(); };
  V.etikett("Signalen kommer", () => v3(-.6, 4.6, -.2), .5, 2.2); V.etikett("Blåsor med signalämne", () => v3(.5, 1.6, .9), 2.4, 4.8); V.etikett("Ämnet tar sig över till nästa nervcell", () => v3(0, 0, 1.4), 4.9, 7.6); V.etikett("Nästa nervcell", () => v3(1.3, -1.9, 1), 7.4, 9.4);
  return V;
}

/* 4. Muskeln: nerven delar sig, når muskelcellerna och de drar ihop sig. mjuk = lugn rörelse som man själv bestämt */
function drar(env, mjuk) {
  const V = new Varld(env, {dis:0x250a10, tat:.046, fov:58}), r = slump(mjuk ? 71 : 59), uK = {value:0}, uP = {value:0}; V.lampa.intensity = 5;
  const FI = [[-1.9,.2,1.55],[1.25,-1.6,1.5],[-1.6,-3.4,1.6],[-5.0,-.6,1.6],[4.3,-3.0,1.6],[1.5,-5.0,1.6],[-4.8,-4.0,1.7],[4.6,-6.4,1.7],[-1.6,-6.8,1.7],[7.4,-5,1.7],[-8,-2.8,1.7]], fg = new THREE.CylinderGeometry(1, 1, 56, 48, 80, true);
  const fib = V.vav({color:0xc24a46, uni:{uK}, vert:"pos.xz *= 1.+.17*uK*(.75+.25*cos(pos.y*.16));", farg:"float fr = 11.+5.*uK, st = .5+.5*sin(vP.y*fr+.7*B(vP*.3).r*6.), fin = .5+.5*sin(vP.y*fr*2.+1.), ll = B(vec3(vP.x*1.9, vP.y*.04, vP.z*1.9)).g, m = B(vP*.2).r; c *= .52+.5*m; c *= mix(.66, 1.1, smoothstep(.25,.75,st))*(.94+.08*fin); c *= .60+.75*ll; c *= 1.-.10*uK; h = st*.007+ll*.012; ru = .46+.15*ll; genom = .55;"});
  FI.forEach(([y, z, R], i) => { const m = V.in(fg, fib); m.position.set(i*.17, y, z); m.rotation.z = Math.PI/2; m.scale.set(R, 1, R); });
  // nerven: ett knippe som delar sig till fyra ändplattor. _d.w = hur mycket den lyfts när muskeln blir tjockare
  const G = new Gren(), lista = [[0,-1.2,.62],[0,3.2,.70],[1,.6,.35],[1,4.6,.45],[1,-3.6,.55]], stam = [[-9,7.4,3.2],[-5.5,5.6,2.4],[-2.6,4.2,1.3]], plat = [];
  const L0 = G.ror(stam, .34, .28, 0, 0, {ns:40, nt:14, r:u => (.30+.02*Math.sin(u*40))*Math.sqrt(1-Math.pow(u, 10)*.96)}).L;
  lista.forEach(([f, x, a], i) => { const [y, z, R] = FI[f], n = v3(0, Math.cos(a), Math.sin(a)), m = v3(x, y, z).addScaledVector(n, R*1.02), h = m.clone().addScaledVector(n, 1.1), s = v3(-2.6, 4.2, 1.3), o = G.P.length;
    const b = G.ror([s.toArray(), [-2+.3*i, 3.8, 1.1], [mx(s.x, h.x, .6), mx(s.y, h.y, .5)+.5, mx(s.z, h.z, .6)], h.toArray(), m.toArray()], .13, .085, L0, 0, {ns:40, nt:9}), d = L0+b.L; plat.push({m, n, d});
    for (let k = 0; k < 9; k++) { const t = k/9*TAU+r()*.5, l = .38+.5*r(), dx = Math.cos(t)*l, da = Math.sin(t)*l/R, P = [m.toArray()]; for (const e of [.35, .7, 1]) P.push([x+dx*e+(r()-.5)*.10, y+Math.cos(a+da*e)*R*1.035, z+Math.sin(a+da*e)*R*1.035]); const bb = G.ror(P, .075, .05, d, 0, {ns:9, nt:7}); for (const e of [.6, 1]) G.kula(bb.pos(bb.L*e, v3(0,0,0)), .10+.05*r(), d+bb.L*e, 0, null, 2); }
    for (let k = o/3; k < G.P.length/3; k++) { const dd = G.D[k*4], v = sm(d-1.6, d-.1, dd)*R*.17; G.D[k*4+1] = v*n.y; G.D[k*4+2] = v*n.z; } });
  V.in(G.geo(), V.vav({color:0xf6dfa6, uni:{uK, uP}, genom:.8, vert:"pos.y += vD.y*uK; pos.z += vD.z*uK;", farg:`float m = B(vP*.6).r, g = B(vP*2.).g; c *= .6+.5*m; h = m*.03+g*.006; ru = .3; float x = mod(vD.x-uT*9., ${mjuk ? "3.6" : "2.4"})-1.2; float a = exp(-x*x/.10)*uP; glod = ${GULD}*a*1.5+c*.05; c = mix(c, vec3(.95,.52,.10), a*.5);`}));
  const gl = glod(plat.length, 3.4, 0xffb040), K = new Gren(); V.in(gl); for (let i = 0; i < 16; i++) { const y = -4+r()*9, z = -4.4+r()*3.6, x = -14+i*2; K.ror([[x-5,y,z],[x-1.5,y+r()-.5,z+.4],[x+1.5,y-r()+.5,z-.2],[x+5,y+.4*r(),z]], .07, .07, 0, 0, {ns:20, nt:7, rund:true}); } V.in(K.geo(), V.vav({color:0x9a1c28, genom:.7, farg:"float m = B(vP*.7).r; c *= .5+.7*m; ru = .25;"}));
  V.ljus(0xffd8bc, 26, 1, 5.5, 5); V.ljus(0xff8a70, 14, -7, 1, 4.5); V.ljus(0xffb090, 12, 8, -1, 4);
  const kraft = t => mjuk ? .85*Math.pow(.5-.5*Math.cos(kl((t-.5)/2.2, 0, 9)*TAU*.5), 1.3)*sm(.5, .8, t) : sm(2.15, 2.6, t)*(1-sm(6.2, 7.6, t));
  V.upp = t => { const k = kraft(t); uK.value = k*(1+.03*Math.sin(t*31)*k); uP.value = mjuk ? sm(0, .4, t) : sm(.6, .9, t)*(1-sm(5.8, 6.3, t)); const c = V.cam, e = sm(.2, 3.4, t), e2 = sm(3.8, 8, t);
    c.position.set(mx(mx(-5.6, .2, mjuk ? 1 : e), 2.6, e2), mx(mx(5.2, 2.5, mjuk ? 1 : e), 2.2, e2), mx(mx(5.6, 5.0, mjuk ? 1 : e), 7.4, e2)); p.set(mx(mx(-3.6, .9, mjuk ? 1 : e), 1.8, e2), mx(mx(4.2, -.1, mjuk ? 1 : e), -.4, e2), -.4); if (c.aspect < 1) p.x = mx(p.x, -.9, mjuk ? 1 : e); c.lookAt(p); // på mobil: håll nervändan i bild
    plat.forEach((s, i) => { p.copy(s.m).addScaledVector(s.n, .25); gl.satt(i, p, uP.value*(.30+.22*Math.sin(t*18+i*1.7))); }); gl.klar(); };
  if (mjuk) V.etikett("Muskeln lyder hjärnan", () => v3(3, -1.3, 1.6), .8, 4.2); else { V.etikett("Nerven från ryggmärgen", () => v3(-3.6, 4.7, 1.7), .6, 2.6); V.etikett("Här når nerven muskelcellen", () => plat[0].m, 2.2, 4.8); V.etikett("Muskelcellerna drar ihop sig", () => v3(3.4, -1.7, 1.6), 4.4, 7.4); }
  return V;
}
export const reflex = env => drar(env, false), muskelUt = env => drar(env, true);

/* 5. Hjärnans nervceller */
export function natverk(env) {
  const V = new Varld(env, {dis:0x0b0a26, tat:.052, fov:62}), r = slump(97), T = 3.4, m = cellM(V, T, 7.5, 9), vag = new Bana([[0,.5,12],[.4,.2,4],[-1,-.3,-5],[.8,.4,-14],[0,.2,-24]]), alla = [], sv = [];
  V.lampa.intensity = 5; const FA = [0x4a86ff, 0x7a5cff, 0xc054d8, 0xff6aa8, 0x38b8d8].map(F), VN = 4, NN = 20, Q = new THREE.Quaternion(), E = new THREE.Euler();
  for (let v = 0; v < VN; v++) { const s = new Svarm(nervcell(101+v*13), m, NN, true); V.in(s); sv.push(s); for (let i = 0; i < NN; i++) { let n = 0, d; do { p.set((r()-.5)*24, (r()-.5)*17, 8-r()*40); d = 9; for (let k = 0; k <= 40; k++) d = Math.min(d, langd(vag.P[k*10], p)); } while (n++ < 90 && (d < 3.4 || alla.some(a => a.p.distanceTo(p) < 3))); const k = .85+.5*r(); Q.setFromEuler(E.set((r()-.5)*1.3, r()*TAU, (r()-.5)*1.3)); s.satt(i, p, k, 0, 0, 0, Q); const c = FA[r()*FA.length|0]; s.instanceColor.setXYZ(i, c.r, c.g, c.b); alla.push({p:p.clone(), f:fasJ(p), k}); } s.klar(); }
  const gl = glod(alla.length, 4.2, 0xffb84a), N = 420, st = glod(N, .13, 0xbcd0ff); V.in(gl); V.in(st); for (let i = 0; i < N; i++) st.satt(i, p.set((r()-.5)*24, (r()-.5)*16, 10-r()*42), .2+.5*r()); st.klar();
  V.ljus(0x8ab4ff, 22, 4, 5, 2); V.ljus(0xff80c8, 20, -5, -3, -6); V.ljus(0x9a8cff, 22, 5, 3, -16);
  V.upp = t => { const s = mx(2, 24, sm(-3, 13, t)), c = V.cam; vag.vid(s, .25, t*.3, c.position); vag.pos(s+7, p); p.x += 1.2*Math.sin(t*.35); c.lookAt(p); alla.forEach((a, i) => { const f = br(t/T+a.f); gl.satt(i, a.p, Math.exp(-(((f-.45)/.06)**2))*.9*sm(1, 3, langd(a.p, c.position))); }); gl.klar(); };
  const nast = t => { let m = null, d = 1e9; for (const a of alla) { const z = V.cam.position.z-a.p.z, k = Math.hypot(a.p.x-V.cam.position.x, a.p.y-V.cam.position.y); if (z > 4 && k+z < d && k < 4) { d = k+z; m = a; } } return m ? m.p : v3(0,0,-99); }; let vald = null;
  V.etikett("Nervcell", t => { if (!vald || t < 1) vald = nast(t); return vald; }, .8, 4); V.etikett("Cellerna skickar signaler till varandra", t => { vag.pos(mx(2, 24, sm(-3, 13, t))+6, p); return p.clone(); }, 4.6, 8.4);
  return V;
}

/* 6. Hjärnbarken: den veckade ytan */
export function bark(env) {
  const V = new Varld(env, {dis:0x2a1230, tat:.034, fov:58}), r = slump(7), b = 26, l = 44, g = new THREE.PlaneGeometry(b, l, 300, 480); g.rotateX(-Math.PI/2); g.translate(0, 0, -l/2+9); V.lampa.intensity = 6;
  const fas = (x, z) => .95*x+1.75*Math.sin(.36*z+.45*x)+1.15*Math.sin(.74*z-.55*x+2)+.7*Math.sin(1.1*x+.31*z+1), veck = (x, z) => { const s = Math.sin(fas(x, z)), k = .32+.10*Math.sin(x*.7+z*.5); return 1-Math.exp(-((s/k)**2)); }, hojd = (x, z) => { const v = veck(x, z), s = Math.abs(Math.sin(fas(x, z))); return -1.75+1.55*v+.55*s-.022*x*x-.006*(z+3)**2+.12*Math.sin(x*1.9+z*1.3); };
  { const a = g.attributes.position, D = new Float32Array(a.count*4); for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, hojd(x, z)); D[i*4] = veck(x, z); } g.setAttribute("_d", new THREE.BufferAttribute(D, 4)); g.computeVertexNormals(); }
  V.in(g, V.vav({color:0xd69a94, genom:.6, farg:`float m = B(vP*.16).r, g = B(vP*1.1).g, v = vD.x, k = ador(vP*.55)*.55; c *= .62+.5*m; c = mix(c*vec3(.55,.30,.36), c, smoothstep(0.,.85,v)); c = mix(c, vec3(.50,.03,.07), k*(.85-.35*v)); h = m*.05+g*.004; ru = .26+.16*g;
    float z1 = B(vec3(vP.xz*.045, uT*.018)).r, z2 = B(vec3(vP.xz*.16+uT*.03, uT*.05)).g, a = smoothstep(.50,.66,z1)*smoothstep(.36,.62,z2)*(.7+.3*sin(uT*4.+m*20.)); vec3 fg = mix(vec3(1.,.16,.46), ${GULD}, smoothstep(.45,.65,m)); glod = fg*a*(.10+.50*v)*.62;`}));
  // blodkärl som ligger ovanpå vecken och grenar sig
  const A = new Gren(), B_ = new Gren(), karl = (G, x, z, a, len, rad, n) => { const P = []; for (let i = 0; i <= 48; i++) { P.push([x, hojd(x, z)+rad*.4*(1-(i/48)**3*2.6), z]); a += (r()-.5)*.30; x += Math.cos(a)*len/48; z += Math.sin(a)*len/48; if (n && i > 10 && i%13 === 0) karl(G, x, z, a+(r() < .5 ? -1 : 1)*(.6+.5*r()), len*.6, rad*.62, n-1); } G.ror(P, rad, rad*.45, 0, 0, {ns:120, nt:7}); };
  for (let i = 0; i < 15; i++) karl(i%2 ? A : B_, (r()-.5)*13, 5-i*1.9, r()*TAU, 6+4*r(), .055+.03*r(), 2);
  V.in(A.geo(), V.vav({color:0xb01420, genom:.7, farg:"float m = B(vP*.7).r; c *= .6+.6*m; ru = .18;"})); V.in(B_.geo(), V.vav({color:0x5a2050, genom:.8, farg:"float m = B(vP*.7).r; c *= .6+.6*m; ru = .18;"}));
  // blänk från små grupper av nervceller
  const N = 520, gl = glod(N, .42, 0xffd070), nd = [...Array(N)].map(() => { const x = (r()-.5)*17, z = 6-r()*30; return [v3(x, hojd(x, z)+.05, z), r(), r(), Math.sin(x*.5+1)*Math.sin(z*.35)]; }); V.in(gl);
  V.ljus(0xffe0d0, 38, 5, 6, -3); V.ljus(0xff9ac0, 26, -7, 4, -13); V.ljus(0xc0a0ff, 34, 6, 4, -21);
  V.upp = t => { const e = sm(-2, 13, t), c = V.cam, z = mx(7.5, -9, e), x = mx(-1.6, 1.4, sm(0, 11, t)); c.position.set(x, mx(3.0, 1.75, sm(0, 8, t))+.08*Math.sin(t*.8), z); p.set(x*.4+.3, mx(-1.4, -1.1, e), z-6.2); c.lookAt(p);
    nd.forEach(([a, f, s, o], i) => { const u = br(t*(.35+.4*s)+f), vk = sm(-.2, .5, o*Math.sin(t*.5+1)+.3); gl.satt(i, a, Math.exp(-(((u-.5)/.10)**2))*vk*.85); }); gl.klar(); };
  V.etikett("Hjärnbarken är veckad", t => v3(.2, -.2, V.cam.position.z-5.5), .7, 3.6); V.etikett("Här arbetar många nervceller samtidigt", t => v3(-.6, -.4, V.cam.position.z-5.2), 4.2, 8);
  return V;
}

/* 7. Lillhjärnan: stora, platta nervceller som står i rader */
export function lillhjarna(env) {
  const V = new Varld(env, {dis:0x07142a, tat:.044, fov:58}), T = 2.9, r = slump(23), m = cellM(V, T, 9.5, 7), sv = [], alla = []; V.lampa.intensity = 6;
  for (let v = 0; v < 3; v++) { const R = slump(211+v*37), G = new Gren(); G.kula(v3(0,0,0), .62, 0, 2, q => { q.y *= 1.25; }, 5); for (const s of [-1, 1]) vax(G, R, v3(s*.12, .5, 0), v3(s*.42, 1, 0).normalize(), 1.75, .22, 6, .4, {krok:.34, led:4, platt:.10, vid:.50, kort:.83, rot:.16, dra:v3(0,.6,0)}); G.ror([[0,-.5,0],[.1,-2.4,0],[-.2,-5,.2],[.1,-8,0]], .1, .08, .4, 1, {ns:22, nt:7, r:u => .09+.12*Math.exp(-u*14)}); sv.push(new Svarm(G.geo(), m, 11, true)); V.in(sv[v]); }
  const FA = [0x2f9aff, 0x35c8e0, 0x6a7cff, 0x9a6cff].map(F), nr = [0,0,0]; for (let rad = 0; rad < 11; rad++) for (let k = 0; k < 3; k++) { const v = (rad+k)%3, z = 2-rad*2.7, x = (k-1)*8.4+(rad%2 ? 2.2 : -2.2), c = FA[(r()*4)|0]; p.set(x+(r()-.5), -2.6+(r()-.5)*.5, z+(r()-.5)*.5); const s = .92+.2*r(); sv[v].satt(nr[v], p, s, 0, (r()-.5)*.35, (r()-.5)*.12); sv[v].instanceColor.setXYZ(nr[v]++, c.r, c.g, c.b); alla.push({p:p.clone(), f:fasJ(p)}); } sv.forEach((s, v) => { s.count = nr[v]; s.klar(); });
  // tunna trådar som går tvärs genom alla träden
  const K = new Gren(); for (let i = 0; i < 46; i++) { const x = (r()-.5)*24, y = -.6+r()*6; K.ror([[x,y,16],[x+(r()-.5),y+(r()-.5)*.6,-8],[x+(r()-.5),y+(r()-.5)*.6,-20],[x,y,-32]], .022, .022, 0, 0, {ns:30, nt:5, fas:r()*20}); }
  V.in(K.geo(), V.vav({color:0x86b8ff, genom:.6, vert:SMAL, farg:`c *= .55; float x = mod(vD.x-uT*7.-vD.w, 20.)-10.; glod = ${GULD}*exp(-x*x/.8)*1.2+c*.12;`}));
  const gl = glod(alla.length, 3.8, 0xffb84a), N = 300, st = glod(N, .13, 0xa8d8ff); V.in(gl); V.in(st); for (let i = 0; i < N; i++) st.satt(i, p.set((r()-.5)*24, -6+r()*13, 6-r()*36), .2+.5*r()); st.klar();
  V.ljus(0x9ad8ff, 30, 3, 5, 3); V.ljus(0x8a90ff, 30, -5, 4, -8); V.ljus(0x60e0d0, 26, 5, 2, -18);
  V.upp = t => { const c = V.cam, e = sm(-1.5, 9, t); c.position.set(mx(-1.2, 1.2, e), mx(-.9, 1.3, sm(0, 6.5, t)), mx(10.4, 4.6, e)); p.set(mx(.8, -.4, e), mx(.4, .9, e), mx(0, -5, e)); c.lookAt(p); alla.forEach((a, i) => { const f = br(t/T+a.f); gl.satt(i, a.p, Math.exp(-(((f-.45)/.06)**2))*.9*sm(1, 3, langd(a.p, c.position))); }); gl.klar(); };
  V.etikett("Nervcell i lillhjärnan", () => alla[1].p.clone().add(v3(0, 3, 0)), .8, 3.6); V.etikett("De står i rader och styr rörelserna", () => v3(.6, -1.6, -3), 3.7, 6.4);
  return V;
}
