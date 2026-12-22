/* Världarna i Syrets resa. Varje funktion bygger en värld; upp(t) ställer allt för sekunden t. Se inuti.js.
   Syre (O2) är ljusblått och lyser, kväve är grått, koldioxid (CO2) är lila. Blodkroppar: klarröda med syre, mörkröda utan. */
import * as THREE from "three";
import {Bana, Varld, Svarm, rorForm, natyta, smin, blodkropp, molekyl, O2, CO2, glod, kl, sm, mx, br, nara, slump, v3} from "./inuti.js?v=1";
import {slem} from "./inuti-mat.js?v=1";
const TAU = Math.PI*2, F = x => new THREE.Color(x), p = v3(0,0,0), q = v3(0,0,0), w = v3(0,0,0);
const LJUS = F(0xcf1414), MORK = F(0x5a0a1c), _c = F(0);
const syreM = () => new THREE.MeshStandardMaterial({color:0x9fe9ff, emissive:0x35b9f0, emissiveIntensity:.75, roughness:.2}), koldM = () => new THREE.MeshStandardMaterial({color:0xb9a2ff, emissive:0x6a42d8, emissiveIntensity:.55, roughness:.25});
const blodM = V => V.vav({color:0xffffff, genom:.55, envMapIntensity:.5, farg:"float g = B(vP*.8).g; c *= .92+.14*g; h = 0.; ru = .30;"});
/* Blodkropparnas färg: 0 mörk, 1 ljus */
const farga = (sv, i, k) => { _c.copy(MORK).lerp(LJUS, k); sv.instanceColor.setXYZ(i, _c.r, _c.g, _c.b); };

/* 1. Luftstrupen och ut i luftrören. ut = true: samma väg tillbaka, med koldioxid */
function luft(env, ut) {
  const V = new Varld(env, {dis:0x260a0c, tat:.052, fov:66}); V.lampa.intensity = 4;
  const G = [[[0,9,0],[0,-3,0],1.32], [[0,-3,0],[2.3,-7.6,.2],1.0], [[0,-3,0],[-2.5,-7.4,-.1],.95], [[2.3,-7.6,.2],[2.5,-11.6,-1.0],.74], [[2.3,-7.6,.2],[4.9,-10.4,1.1],.66], [[2.5,-11.6,-1],[1.5,-14.6,-1.5],.52], [[2.5,-11.6,-1],[3.6,-15,-1.8],.55], [[-2.5,-7.4,-.1],[-3.6,-11.5,.6],.7], [[-2.5,-7.4,-.1],[-5.2,-9.8,-.6],.6], [[4.9,-10.4,1.1],[6.4,-12.5,1.2],.5]];
  const seg = (x, y, z, [a, b, r]) => { const ax = b[0]-a[0], ay = b[1]-a[1], az = b[2]-a[2], L2 = ax*ax+ay*ay+az*az, h = kl(((x-a[0])*ax+(y-a[1])*ay+(z-a[2])*az)/L2), l = h*Math.sqrt(L2); return [Math.hypot(x-a[0]-ax*h, y-a[1]-ay*h, z-a[2]-az*h), l, r]; };
  const falt = (x, y, z) => { let d = 9; for (const g of G) { const [e, l, r] = seg(x, y, z, g); d = smin(d, e-r-.055*Math.cos(l*TAU/1.05/Math.sqrt(r))*r, .34); } return d; };
  // ringarna: vägt medel av grenarna, så att mönstret glider ihop där rören delar sig
  const data = (x, y, z) => { let W = 0, u = 0; for (const g of G) { const [e, l, r] = seg(x, y, z, g), v = Math.exp(-(e-r)*9); W += v; u += v*(.5-.5*Math.cos(l*TAU/1.05/Math.sqrt(r))); } return [u/W, 0, 0, 0]; };
  V.in(natyta(falt, [-6.6,-16,-2.9], [7.4,8.6,2.9], .15, {d:data}), V.vav({color:0xd77f78, farg:slem(1.5)+"h *= .5; float rb = smoothstep(.25,.95,vD.x); c = mix(c*vec3(.80,.50,.50), mix(c, vec3(.90,.66,.60), .55), rb); c = mix(c, vec3(.45,.03,.06), ador(vP*2.2)*.5); ru = .20+.2*g; genom = .5;"}));
  const vag = new Bana([[0,8,.1],[.12,4,-.1],[0,0,.05],[.25,-3,0],[1.5,-5.8,.1],[2.3,-8.2,.1],[2.45,-10.4,-.6],[2.55,-11.9,-1.1],[3.3,-14.2,-1.65]]);
  // luften: en av fem är syre (eller, på vägen ut, lite koldioxid)
  const r = slump(17), N = 330, gas = new Svarm(molekyl([[-.4,.55],[.4,.55]], 10), new THREE.MeshStandardMaterial({color:0xc9ced8, roughness:.35, transparent:true, opacity:.55}), N), nS = ut ? 46 : 90, sy = new Svarm(ut ? CO2() : O2(), ut ? koldM() : syreM(), nS), gl = glod(nS, .55, ut ? 0x8a62ff : 0x4cc8ff), gd = [...Array(N+nS)].map(() => [r(), Math.sqrt(r())*.72, r()*TAU, .7+.6*r(), r()]); V.in(gas); V.in(sy); V.in(gl);
  const grr = s => { let m = 1.32; b: for (const [a, c] of [[11,1.3],[13.6,1.0],[17,.9],[19.5,.70],[23,.52]]) { if (s < a) { m = c; break b; } m = c; } return m; }, rad = s => mx(grr(s-.8), grr(s+.8), .5)*.82;
  V.ljus(0xffe2cc, 5, 1.6, -5.2, .3); V.ljus(0xffb7a0, 4, 2.6, -11.6, -1);
  const dur = 10.5, lage = t => ut ? mx(17.5, .6, sm(-.6, dur+.4, t)) : mx(1.2, 19.4, sm(-.8, dur+.8, t));
  V.upp = t => { const s = lage(t), L = vag.L, c = V.cam, ri = ut ? -1 : 1;
    vag.pos(s, c.position); c.position.x += .10*Math.sin(t*1.1); vag.pos(s+ri*2.6, p); c.up.set(0, 0, ri); if (ut) c.up.set(0, 0, 1); c.lookAt(p);
    for (let i = 0; i < N+nS; i++) { const [a, b, th, f, z] = gd[i], u = br(a+ri*t*.085*f), x = u*L, k = nara(vag.vid(x, b*rad(x), th+t*.25*f, p), c.position, .45, 1.2)*sm(0, .03, u)*(1-sm(.97, 1, u)); const sv = i < N ? gas : sy, j = i < N ? i : i-N; sv.satt(j, p, (i < N ? .040 : .062)*k, t*f+i, i*2, t*.7); if (i >= N) gl.satt(j, p, k*(.5+.2*Math.sin(t*3+i))); } gas.klar(); sy.klar(); gl.klar(); };
  const fram = (d, b, th) => t => vag.vid(lage(t)+(ut ? -d : d), b, th, v3(0,0,0));
  if (ut) { V.etikett("Koldioxid", t => { let j = 0, m = 9; for (let i = 0; i < nS; i++) { sy.getMatrixAt(i, M4); q.setFromMatrixPosition(M4); const d = Math.abs(q.distanceTo(V.cam.position)-3); if (d < m && q.y > V.cam.position.y+1.5) { m = d; j = i; } } return fram(3, .25, .6)(t); }, 1.2, 5); }
  else { V.etikett("Syre", fram(3.2, .35, 1.2), .8, 3.6); V.etikett("Broskringar håller röret öppet", fram(3.4, 1.05, 4.4), 2.6, 6); V.etikett("Luftrören delar sig", fram(3.2, .2, .4), 5.4, 8.4); }
  return V;
}
const M4 = new THREE.Matrix4();
export const luftIn = env => luft(env, false), luftUt = env => luft(env, true);

/* 2. Lungblåsan: tunna väggar med ett nät av blodkärl utanpå */
export function blasa(env) {
  const V = new Varld(env, {dis:0x3a1016, tat:.055, fov:64}); V.lampa.intensity = 3.2; const r = slump(29), K = [[0,0,0,2.1]];
  for (let i = 0; i < 17; i++) { const y = 1-2*(i+.5)/17, a = i*2.39996, h = Math.sqrt(1-y*y), R = 2.55+.25*r(); K.push([Math.cos(a)*h*R, y*R, Math.sin(a)*h*R, 1.32+.22*r()]); }
  const falt = (x, y, z) => { let d = 9; for (const [a, b, c, R] of K) d = smin(d, Math.hypot(x-a, y-b, z-c)-R, .13); return d; };
  const nat = "vec3 q0 = vP*.62; float e1 = B(q0*.26).b, e2 = B(q0*.26+.02*vec3(sin(uT*.2))).b, gr = B(vP*.9).g, m = B(vP*.2).r; float kar = smoothstep(.20,.05,e1), fl = B(vec3(vP*.55)+vec3(uT*.05,uT*.09,-uT*.06)).b; vec3 hinna = vec3(.82,.36,.36)*(.55+.7*m); vec3 blod = mix(vec3(.50,.03,.09), vec3(.95,.10,.07), smoothstep(.35,.62,B(vP*.10+uT*.01).r)); c = mix(hinna, blod*(.55+.9*smoothstep(.05,.35,fl)), kar*.88); h = kar*.05+gr*.004; ru = .16+.1*gr; genom = .55; glod = blod*kar*.22+hinna*.04;";
  const g = natyta(falt, [-4.4,-4.4,-4.4], [4.4,4.4,4.4], .115); V.in(g, V.vav({color:0xffffff, farg:nat, vert:"pos *= 1.+.030*sin(uT*1.5);"}));
  const P = g.attributes.position, NO = 150, sy = new Svarm(O2(), syreM(), NO), gl = glod(NO, .6, 0x4cc8ff), nk = 60, ko = new Svarm(CO2(), koldM(), nk), gk = glod(nk, .7, 0x7a50ff); V.in(sy); V.in(gl); V.in(ko); V.in(gk);
  const maln = v3(2.0, .55, -2.4).normalize(), sd = [...Array(NO+nk)].map((_, i) => { let j = 0; for (let n = 0; n < 40; n++) { j = r()*P.count|0; p.fromBufferAttribute(P, j); if (p.dot(maln) > (i%3 ? 1.4 : -9)) break; } return {m:p.clone(), a:r(), s:v3(r()-.5, r()-.5, r()-.5).multiplyScalar(3), f:r()}; });
  V.ljus(0xfff0e4, 6, 0, .8, 0); V.ljus(0xff8a78, 5, 2.6, 1.5, -2.6);
  V.upp = t => { const a = -.5+t*.05, c = V.cam, e = sm(2.6, 6.6, t); c.position.set(mx(-1.9, .75, e)+.1*Math.sin(t), mx(.6, .30, e), mx(2.1, -.35, e)); p.copy(maln).multiplyScalar(4); c.lookAt(p);
    for (let i = 0; i < NO+nk; i++) { const d = sd[i], u = br(t*.20*(.8+.5*d.f)+d.a), ut = i < NO, k = ut ? sm(.15, .82, u) : 1-sm(.18, .85, u); q.copy(d.s); q.x += .3*Math.sin(t+i); q.y += .3*Math.sin(t*1.3+i*2); w.copy(d.m).multiplyScalar(ut ? 1+.12*sm(.8, 1, u) : 1.04); p.copy(q).lerp(w, k); const z = sm(0, .08, u)*(1-sm(.86, 1, u))*nara(p, c.position, .7, 1.5); (ut ? sy : ko).satt(ut ? i : i-NO, p, .075*z, t+i, i*2, t*.6); (ut ? gl : gk).satt(ut ? i : i-NO, p, z*(ut ? .55 : .35)); } sy.klar(); gl.klar(); ko.klar(); gk.klar(); };
  V.etikett("Lungblåsa", () => v3(.3, 2.3, -2.6), .5, 2.8); V.etikett("Blodkärl runt blåsan", () => maln.clone().multiplyScalar(3.7).add(v3(.5,-.9,0)), 1.8, 4.6); V.etikett("Syre", () => { sy.getMatrixAt(4, M4); return v3(0,0,0).setFromMatrixPosition(M4); }, .8, 4.4);
  return V;
}

/* 3. Inne i ett blodkärl. Bestäms av o: färg in och ut, puls, klaffar, syre in, koldioxid in/ut */
function blod(env, o) {
  const V = new Varld(env, {dis:o.dis || 0x2a0408, tat:o.tat || .062, fov:68}), b = new Bana(o.vag || [[0,0,0],[.7,.3,-9],[-.6,-.3,-18],[.5,.5,-27],[2.4,.2,-36],[2.8,-.8,-46]]), uK = {value:0}; V.lampa.intensity = 4.6;
  const L = b.L, r = slump(o.fro || 41), R0 = o.r || 2.2;
  V.in(rorForm(b, {ns:260, nt:96}), V.vav({color:o.vagg || 0xc23a3a, uni:{uK}, rad:`return ${R0.toFixed(2)}*(1.+.03*sin(s*.8+th)+${(o.pulsV || .05).toFixed(3)}*sin(s*.35-uK*6.2832))${o.klam ? "*(1.-.26*exp(-pow((mod(s-uK*9.+4., 18.)-9.)/2.2, 2.)))" : ""};`,
    farg:"float m = B(vP*.2).r, g = B(vP*1.1).g, ce = B(vec3(vD.x*.10, cos(vD.y)*.30, sin(vD.y)*.30)*2.4).b; c *= .62+.6*m; c *= .90+.12*smoothstep(0.,.25,ce); h = smoothstep(0.,.3,ce)*.005+m*.08+g*.003; ru = .22+.14*g; genom = .6;"+(o.nat ? "float ho = smoothstep(.05,.45,sin(vD.y+.6)); c = mix(c, vec3(1.,.70,.66), ho*.55); glod = vec3(.35,.12,.12)*ho*.5;" : "")}));
  const N = o.n || 230, rk = new Svarm(blodkropp(), blodM(V), N, true), rd = [...Array(N)].map(() => [r(), Math.sqrt(r()), r()*TAU, r(), r()]); V.in(rk);
  const vit = V.in(new THREE.IcosahedronGeometry(.95, 20), V.vav({color:0xf3e8ee, genom:.9, farg:"float m = B(vP*.7).r, k = B(vP*2.2).b; c *= .75+.35*m; h = smoothstep(0.,.3,k)*.10+m*.08; ru = .5;", vert:"pos += normal*(BL(pos*.55+uT*.02).g-.5)*.35;"})), blp = new Svarm(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({color:0xf2d9a0, roughness:.4}), 26), bd = [...Array(26)].map(() => [r(), Math.sqrt(r()), r()*TAU]); V.in(blp);
  const NS = 120, sy = o.syre ? new Svarm(O2(), syreM(), NS) : null, gs = sy && glod(NS, .75, 0x4cc8ff), ko = o.kold ? new Svarm(CO2(), koldM(), NS) : null, gk = ko && glod(NS, .7, 0x7a50ff), xd = [...Array(NS*2)].map(() => [r(), r(), r(), r()]); for (const m of [sy, gs, ko, gk]) if (m) V.in(m);
  // fickklaffar i vener: två segel som öppnas av strömmen
  const kf = []; if (o.klaff) for (const s of o.klaff) for (const sida of [0, 1]) { const g = new THREE.PlaneGeometry(1, 1, 36, 20); g.setAttribute("_d", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*4), 4)); const m = V.in(g, V.vav({color:0xb0607a, side:THREE.DoubleSide, farg:"float m = B(vP*.5).r, g = B(vP*2.).g; c *= .75+.4*m; c = mix(c, vec3(.6,.08,.1), ador(vP*1.6)*.4); h = 0.; ru = .5; genom = .7;"})); kf.push({m, s, sida}); }
  const segel = ({m, s, sida}, op) => { const a = m.geometry.attributes.position, n = R0*.985; for (let j = 0, k = 0; j <= 20; j++) for (let i = 0; i <= 36; i++, k++) { const u = i/36*2-1, v = j/20, th = u*Math.PI/2+sida*Math.PI+.4, lyft = 1-Math.abs(u)**2.6; const rr = n*(1-v*lyft*mx(.97, .13, op)*(1-.25*(1-v))); b.vid(s+v*(1.9+.5*op)*(.35+.65*lyft)-.0, 0, 0, p); b.vid(s+v*(1.9+.5*op)*(.35+.65*lyft), rr, th, q); a.setXYZ(k, q.x, q.y, q.z); } a.needsUpdate = true; m.geometry.computeVertexNormals(); };
  V.ljus(0xffb0a0, 6, ...b.vid(11, .6, 1).toArray()); V.ljus(0xff8a7a, 6, ...b.vid(22, .6, 4).toArray());
  // strömmen: jämn fart plus knuffar i takt med hjärtat
  const T = o.slag || .857, puls = t => { const n = Math.floor(t/T), f = t/T-n; return (n+sm(0, .55, f))*T; }, fl = t => (o.fart || 1.6)*mx(t, puls(t), o.puls ?? .7), Lk = L-2;
  const ljusa = (d, t, s) => { const f = o.farg; return typeof f === "function" ? kl(f(t, s, d)) : f; };
  V.upp = t => { const x = fl(t), cs = (o.start || 3)+x*(o.folj ?? .55), c = V.cam; uK.value = o.klam ? t/3.1 : t/T; b.vid(cs, R0*.18, 1+t*.12, c.position); b.vid(cs+4, R0*.12, 3, p); c.lookAt(p);
    for (let i = 0; i < N; i++) { const [a, d, th, f, g] = rd[i], s = br(a+x*(1.12-.35*d*d)/Lk)*Lk+1; b.vid(s, d*(R0-.62)*(o.klaff && kf.some(k => Math.abs(k.s+1.3-s) < 1.3) ? .55 : 1), th+.12*Math.sin(t+i), p); rk.satt(i, p, (.46+.05*f)*nara(p, c.position, .7, 1.7), t*(.5+f)+i, i*1.7+t*.4*g, i+t*.6*f); farga(rk, i, ljusa(f, t, s-cs)); } rk.klar();
    b.vid(br(.42+x/Lk)*Lk+1, R0*.42, 2.2, vit.position); vit.rotation.set(t*.5, t*.3, 0); vit.scale.setScalar(nara(vit.position, c.position, 1.4, 3)+1e-4);
    for (let i = 0; i < 26; i++) { const [a, d, th] = bd[i]; b.vid(br(a+x*1.05/Lk)*Lk+1, d*(R0-.4), th, p); blp.satt(i, p, v3(.12, .06, .12).multiplyScalar(nara(p, c.position, .6, 1.4)+1e-4), t+i, i, 0); } blp.klar();
    const gas = (sv, g, d0, inat, th0, pa) => { for (let i = 0; i < NS; i++) { const [a, e, f, h] = xd[i+d0], u = br(t*.30*(.7+.6*h)+a), s = cs+1.2+e*11+u*1.2, th = th0 === null ? f*TAU : th0+(f-.5)*2.4, k = inat ? sm(0, .8, u) : 1-sm(.2, 1, u); b.vid(s, mx(R0*1.04, R0*(.15+.5*h), k), th+.3*u, p); const z = sm(0, .12, u)*(1-sm(.8, 1, u))*nara(p, c.position, .6, 1.4)*pa; sv.satt(i, p, .10*z, t+i, i*2, t); g.satt(i, p, z*.6); } sv.klar(); g.klar(); };
    if (sy) gas(sy, gs, 0, true, o.nat ? 1.0 : null, o.syre(t)); if (ko) gas(ko, gk, NS, o.kold === "in", o.nat ? 1.0 : null, 1);
    for (const k of kf) { const f = br((k.s+1-uK.value*9+4)/18+.5)-.5; segel(k, sm(-.24, -.06, -Math.abs(f+.06))+.0); }
  };
  V.bana = b; V.kam = t => (o.start || 3)+fl(t)*(o.folj ?? .55); return V;
}
/* blodet möter lungblåsan: syret kommer in och blodet blir klarrött */
export const blodSyre = env => { const V = blod(env, {farg:(t, s, d) => sm(1.2+d*2.2, 3.2+d*2.6, t+s*.04), syre:() => 1, nat:true, fart:1.5, puls:.35, vagg:0xb8443f}); V.etikett("Syre går in i blodet", t => V.bana.vid(V.kam(t)+4.2, 1.7, 1.0), .6, 3.4); V.etikett("Röd blodkropp", t => V.bana.vid(V.kam(t)+3.4, .7, 4.2), 2, 5.4); return V; };
/* kroppspulsådern: snabbt, klarrött, i takt med slagen */
export const aorta = env => { const V = blod(env, {farg:1, r:3.0, n:300, fart:4.6, puls:.92, pulsV:.10, folj:.72, vagg:0xc4463c, dis:0x34080a, tat:.05, fro:91}); V.etikett("Aorta", t => V.bana.vid(V.kam(t)+4, 2.4, .5), .5, 3.4); return V; };
/* venen: mörkt blod, klaffar som hindrar det från att rinna tillbaka, muskler som klämmer */
export const ven = env => { const V = blod(env, {farg:.0, r:2.4, n:210, fart:1.75, puls:0, klam:true, klaff:[9.5, 19, 28.5], vagg:0x8a3a55, dis:0x18050f, tat:.058, kold:"in", folj:.62, fro:53}); V.etikett("Koldioxid", t => V.bana.vid(V.kam(t)+3.2, 1.4, 2.6), .7, 3.4); V.etikett("Klaff: blodet kan bara gå åt ett håll", () => V.bana.vid(11, 1.7, .4), 3, 7); V.etikett("Muskeln klämmer på venen", t => V.bana.vid(V.kam(t)+4.5, 2.2, 5.2), 7.4, 10.4); return V; };
/* tillbaka i lungan: koldioxid ut, syre in */
export const byte = env => { const V = blod(env, {farg:(t, s, d) => sm(3+d*2.2, 5.4+d*2.4, t+s*.04), syre:t => sm(2.2, 3.4, t), kold:"ut", nat:true, fart:1.5, puls:.35, vagg:0xa03c44, fro:67}); V.etikett("Koldioxid lämnar blodet", t => V.bana.vid(V.kam(t)+4.2, 1.7, 1.0), .6, 3.4); V.etikett("Nytt syre kommer in", t => V.bana.vid(V.kam(t)+4, 1.6, 1.3), 4, 7); return V; };

/* 4. Hjärtats vänstra kammare, nerifrån spetsen upp mot klaffarna */
export function kammare(env) {
  const V = new Varld(env, {dis:0x240305, tat:.050, fov:66}); V.lampa.intensity = 5.5; const uS = {value:0}, A = v3(-1.15, 3.9, -.3), M = v3(1.35, 3.75, .25), RA = 1.12, RM = 1.42, r = slump(61);
  const falt = (x, y, z) => { const e = (Math.hypot(x/3.05, (y+.4)/4.5, z/2.85)-1)*2.9, yn = sm(2.4, -.5, y), a = Math.atan2(z, x); let d = e; if (e > -1.4) { const n = Math.sin(a*5+y*1.3+Math.sin(y*2.1+a*2)*1.2)*Math.sin(y*1.7-a*3+Math.sin(a*4)); d += (.30*Math.abs(n)+.16*Math.abs(Math.sin(a*9-y*2.6+n*2)))*yn; }
    for (const [mx_, mz] of [[1.55, 1.15], [.5, -1.75]]) { const h = kl((y+3.4)/3.0), rr = .52*(1-.45*h)+.05*Math.sin(y*6+x*4), k = Math.hypot(x-mx_*(1-.18*h), z-mz*(1-.18*h))-rr, ko = Math.max(k, y+.55); d = -smin(-d, ko, .35); }
    d = smin(d, Math.max(Math.hypot(x-A.x+(y-3.9)*.12, z-A.z)-RA, 3-y), .22); d = smin(d, Math.max(Math.hypot(x-M.x, z-M.z)-RM, 2.8-y), .22); return d; };
  V.in(natyta(falt, [-3.6,-5.4,-3.5], [3.6,7.2,3.5], .125), V.vav({color:0xb8423c, uni:{uS}, vert:"float i = smoothstep(3.2, 1., pos.y); pos.xz *= 1.-.17*uS*i; pos.y += .42*uS*smoothstep(1., -4., pos.y);", farg:slem(1.1)+"float fi = B(vec3(vP.x*.9+vP.y*.3, vP.y*.25, vP.z*.9)).r; c *= .78+.44*fi; h += fi*.03; float up = smoothstep(2.4, 3.6, vP.y); c = mix(c, vec3(.74,.34,.30)*(.6+.6*m), up*.75); h *= .6-.5*up; ru = .20+.18*g+.26*up; genom = .45;"}));
  const hinna = V.vav({color:0xb8685c, side:THREE.DoubleSide, transparent:true, opacity:.97, farg:"float m = B(vP*.7).r, g = B(vP*2.4).g; c *= .74+.4*m; c = mix(c, vec3(.62,.10,.10), ador(vP*1.5)*.35); h = m*.04+g*.004; ru = .22; genom = .9;"});
  const plan = (n, m) => { const g = new THREE.PlaneGeometry(1, 1, n, m); g.setAttribute("_d", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*4), 4)); return V.in(g, hinna); };
  const fick = [0, 1, 2].map(() => plan(28, 16)), segl = [0, 1].map(() => plan(40, 16));
  const strang = []; for (let i = 0; i < 18; i++) strang.push(V.in(new THREE.CylinderGeometry(.022, .030, 1, 7), new THREE.MeshStandardMaterial({color:0xf1cdbb, roughness:.35})));
  const N = 260, rk = new Svarm(blodkropp(24, 10), blodM(V), N, true), rd = [...Array(N)].map(() => [r(), r()*TAU, Math.sqrt(r()), r(), r()*3|0]); V.in(rk); for (let i = 0; i < N; i++) farga(rk, i, .86+.14*rd[i][3]);
  V.ljus(0xffc4a8, 9, .2, 2.2, .4); V.ljus(0xff8068, 8, -1.15, 5.6, -.3); V.ljus(0xff9a80, 7, 1.35, 5.4, .25);
  const T = .857, up = v3(0,1,0), kant = [], vag = new Bana([[1.45,6.6,.3],[1.4,4.2,.25],[1.35,1.8,.2],[.9,-.9,.1],[0,-1.9,-.1],[-.8,-.6,-.2],[-1.1,1.8,-.3],[-1.15,4.1,-.3],[-1.25,6.9,-.3]]);
  V.upp = t => { const f = br(t/T), n = Math.floor(t/T), kram = sm(0, .16, f)*(1-sm(.36, .56, f)), ut = sm(.04, .12, f)*(1-sm(.34, .42, f)), inn = sm(.46, .56, f)*(1-sm(.92, 1, f)); uS.value = kram;
    fick.forEach((m, k) => { const a = m.geometry.attributes.position; for (let j = 0, q_ = 0; j <= 16; j++) for (let i = 0; i <= 28; i++, q_++) { const u = i/28*2-1, v = j/16, th = (k+u*.5)*TAU/3+.5, l = 1-Math.abs(u)**2.2, stangd = 1-v*(1-.02)*l, op = 1-v*l*.16, rr = RA*mx(stangd, op, ut), hh = v*(.45+.75*l*mx(.55, 1.05, ut))-(1-ut)*.35*Math.sin(v*Math.PI)*l; a.setXYZ(q_, A.x+Math.cos(th)*rr, A.y-.25+hh, A.z+Math.sin(th)*rr); } a.needsUpdate = true; m.geometry.computeVertexNormals(); });
    kant.length = 0; segl.forEach((m, k) => { const a = m.geometry.attributes.position; for (let j = 0, q_ = 0; j <= 16; j++) for (let i = 0; i <= 40; i++, q_++) { const u = i/40*2-1, v = j/16, th = (k+u*.5)*Math.PI+.35, l = (1-Math.abs(u)**3)*(.92+.08*Math.cos(u*14)), rr = RM*mx(1-v*.99*l, 1-v*.22*l, inn), hh = -v*l*mx(.55, 1.75, inn)-.12*Math.sin(v*Math.PI)*(1-inn); a.setXYZ(q_, M.x+Math.cos(th)*rr, M.y-.45+hh, M.z+Math.sin(th)*rr); if (j === 16 && i%5 === 3) kant.push(v3(M.x+Math.cos(th)*rr, M.y-.45+hh, M.z+Math.sin(th)*rr)); } a.needsUpdate = true; m.geometry.computeVertexNormals(); });
    strang.forEach((s, i) => { const a = kant[i%kant.length]; if (!a) return; const h = a.z > M.z ? v3(1.30, -.62, .95) : v3(.45, -.62, -1.42); h.x *= 1-.17*kram; h.z *= 1-.17*kram; h.x += ((i*7)%5-2)*.05; p.copy(a).sub(h); const L = p.length(); s.position.copy(h).addScaledVector(p, .5); s.scale.set(1, L, 1); s.quaternion.setFromUnitVectors(up, p.normalize()); });
    const c = V.cam, e = sm(3.6, 6.6, t); c.position.set(mx(.15, -1.1, e)+.10*Math.sin(t*.8), mx(-2.35, 2.35, e)-.10*kram, mx(.55, -.15, e)); p.set(mx(.1, -1.2, sm(3, 5.4, t)), 6, mx(0, -.3, e)); c.up.set(0, 0, -1); c.lookAt(p);
    for (let i = 0; i < N; i++) { const [a, th, d, g, fas] = rd[i], nn = n+fas, cyk = nn%3, fr = [[0,.42],[.42,.60],[.60,1]][(cyk)], go = cyk === 0 ? sm(.46, 1, f) : cyk === 1 ? sm(0, 1, f) : sm(.02, .46, f), u = mx(fr[0], fr[1], kl(go))+(a-.5)*.17; vag.pos(kl(u)*vag.L, p); const y = p.y, vid = y > 3 ? .72 : mx(1.05, 2.0, sm(3, 0, y)); p.x += Math.cos(th)*d*vid*(1-.15*kram)+.06*Math.sin(t*2+i); p.z += Math.sin(th)*d*vid*(1-.15*kram); p.y += .1*Math.sin(t*1.7+i); rk.satt(i, p, .20*nara(p, c.position, .5, 1.3)*sm(0, .06, u)*(1-sm(.95, 1, u)), t*(1+g)+i, i*1.3+t*g, t*.7); } rk.klar(); };
  V.etikett("Hjärtklaff mot aorta", () => A.clone().add(v3(0, .1, 0)), .7, 3.8); V.etikett("Klaff där blodet kommer in", () => M.clone().add(v3(.2, -.7, .4)), 1.4, 4.2); V.etikett("Trådar som håller klaffen", () => v3(1.1, 1.2, .6), 2.8, 5);
  return V;
}

/* 5. Muskeln: blodkropparna går på led genom ett kapillärkärl och lämnar syret till muskelcellerna */
export function muskel(env) {
  const V = new Varld(env, {dis:0x2b0a0c, tat:.050, fov:58}); V.lampa.intensity = 7; const b = new Bana([[-16,.2,0],[-9,-.15,.2],[-3,.25,-.1],[3,-.1,.15],[9,.25,-.1],[16,0,.1],[24,.2,0]]), r = slump(83);
  // muskelfibrer runt om, tvärstrimmiga
  const fib = V.vav({color:0xc24a46, farg:"float st = .5+.5*sin(vP.y*19.+.6*B(vP*.3).r*6.), ll = B(vec3(vP.x*1.8, vP.y*.05, vP.z*1.8)).g, m = B(vP*.2).r; c *= .58+.5*m; c *= mix(.80, 1.08, smoothstep(.2,.8,st)); c *= .62+.72*ll; h = st*.005+ll*.03; ru = .40+.15*ll; genom = .55;", vert:"pos.xz *= 1.+.05*sin(pos.y*.35-uT*2.2);"}), fg = new THREE.CylinderGeometry(1, 1, 52, 40, 60, true);
  for (const [y, z, R] of [[-2.35,-.7,1.55],[-1.5,-3.5,1.6],[1.9,-2.3,1.5],[4.6,-3.6,1.7],[.3,-5.4,1.5],[-4.4,-2.9,1.6],[-4.9,.4,1.5],[4.5,-.6,1.45],[-3.2,2.6,1.2],[3.3,-6.2,1.7],[-3.3,-6.3,1.7]]) { const m = V.in(fg, fib); m.position.set(3, y, z); m.rotation.z = Math.PI/2; m.scale.set(R, 1, R); }
  const karl = V.in(rorForm(b, {ns:240, nt:40}), V.vav({color:0xff9a90, transparent:true, depthWrite:false, side:THREE.DoubleSide, rad:"return .62+.03*sin(s*1.3);", farg:"float m = B(vP*.5).r, g = B(vP*1.6).g; float k = pow(1.-abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.4); alfa = .05+.52*k; c *= .75+.5*m; h = m*.05+g*.01; ru = .16; genom = .9;"})); karl.renderOrder = 4;
  const N = 26, rk = new Svarm(blodkropp(36, 14), blodM(V), N, true); V.in(rk); const LJ = s => 1-sm(15, 27, s);
  const NS = 210, sy = new Svarm(O2(), syreM(), NS), gs = glod(NS, .7, 0x4cc8ff), NK = 90, ko = new Svarm(CO2(), koldM(), NK), gk = glod(NK, .6, 0x7a50ff), xd = [...Array(NS+NK)].map(() => [r(), r(), r(), r()]); for (const m of [sy, gs, ko, gk]) V.in(m);
  // mitokondrier i cellerna (där syret används) syns som små lysande korn
  V.ljus(0xffd0b8, 12, 0, 3.2, 4); V.ljus(0xff9a80, 9, 10, 2.5, 3); V.ljus(0xffb8a0, 9, -6, 2, 3);
  const qq = new THREE.Quaternion(), ax = v3(0,1,0), fart = 1.55;
  V.upp = t => { const x = t*fart+.25*Math.sin(t*7.33)*.3; const c = V.cam, cx = mx(-5.5, 7.4, sm(-.5, 10.5, t)); c.position.set(cx-1.6+.2*Math.sin(t*.5), mx(1.5, .95, sm(0, 5, t)), mx(5.4, 4.0, sm(0, 6, t))); p.set(cx+.9, -.05, -.2); c.lookAt(p);
    for (let i = 0; i < N; i++) { const s = br(i/N+x/(N*1.62))*N*1.62; b.pos(s, p); b.tan(s, q); q.addScaledVector(ax, .35*Math.sin(i*2.3)).normalize(); qq.setFromUnitVectors(ax, q); rk.satt(i, p, v3(.54, .62, .54), 0, 0, 0, qq); farga(rk, i, LJ(s)); } rk.klar();
    for (let i = 0; i < NS; i++) { const [a, e, f, g] = xd[i], u = br(t*.26+a), s = 11+e*17+u*fart*1.2; b.vid(s, mx(.35, 2.1+1.1*g, sm(.1, 1, u)), mx(1.9, 4.8, f)+Math.PI*.0, p); p.z = p.z*.55-.35*u+.55*(1-u); const z = sm(0, .12, u)*(1-sm(.78, 1, u)); sy.satt(i, p, .085*z, t+i, i*2, t); gs.satt(i, p, z*.6); } sy.klar(); gs.klar();
    for (let i = 0; i < NK; i++) { const [a, e, f, g] = xd[i+NS], u = br(t*.24+a), s = 17+e*14; b.vid(s+u, mx(2.2+g, .3, sm(0, .9, u)), mx(1.9, 4.8, f), p); p.z = p.z*.55+.2; const z = sm(0, .15, u)*(1-sm(.82, 1, u))*sm(3, 5, t); ko.satt(i, p, .07*z, t+i, i, t); gk.satt(i, p, z*.45); } ko.klar(); gk.klar(); };
  V.etikett("Muskelcell", t => v3(V.cam.position.x+2.6, -2.0, .8), .8, 4); V.etikett("Syre lämnar blodet", t => v3(V.cam.position.x+1.4, .85, .3), 2.4, 6); V.etikett("Blodet blir mörkare", t => v3(V.cam.position.x+2.8, .1, .5), 6.4, 10);
  return V;
}
