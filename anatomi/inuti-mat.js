/* Världarna i Matens resa. Varje funktion bygger en värld; upp(t) ställer allt för sekunden t. Se inuti.js. */
import * as THREE from "three";
import {Bana, Varld, Svarm, rorForm, natyta, smin, glod, kl, sm, mx, br, nara, slump, v3} from "./inuti.js?v=1";
const TAU = Math.PI*2, F = x => new THREE.Color(x);

/* Slemhinna: rosa, fuktig, med ådror. k = hur tätt mönstret ligger */
export const slem = (k = 1) => `float m = B(vP*${(.16*k).toFixed(3)}).r, g = B(vP*${(.9*k).toFixed(3)}).g, m2 = B(vP*${(.40*k).toFixed(3)}+.3).r, ce = B(vP*${(.55*k).toFixed(3)}).b, ad = ador(vP*${(1.1*k).toFixed(3)});
  c *= mix(vec3(.50,.34,.36), vec3(1.10,1.0,.96), smoothstep(.25,.72,m)); c *= .78+.44*m2; c = mix(c, vec3(.36,.02,.04), ad*.55); c *= .92+.16*g;
  h = (m*.10 + m2*.05 + g*.008 + smoothstep(0.,.3,ce)*.006)/${k.toFixed(1)}; ru = .20+.26*g;`;

/* Maten: en tugga äpple och bröd. uM = hur mosad den är */
const MATFARG = `vec3 q = vP*.9; float m = B(q*.33).r, g = B(q*1.7).g, fl = B(q*.55).b, a = B(q*.21+.3).r, sk = B(q*.27+.7).r;
  vec3 brod = mix(vec3(.50,.25,.07), vec3(.86,.60,.26), smoothstep(.3,.7,m))*(.70+.45*smoothstep(0.,.25,fl)), apple = mix(vec3(.90,.78,.34), vec3(.97,.90,.58), g);
  c = mix(brod, apple, smoothstep(.49,.53,a)); c = mix(c, vec3(.62,.03,.03)*(.8+.5*g), smoothstep(.57,.60,sk)); c = mix(c, vec3(.16,.40,.05)*(.7+.7*g), smoothstep(.61,.64,B(q*.31+.1).r)); c *= .82+.25*g;
  h = m*.05+g*.012-(1.-smoothstep(0.,.25,fl))*.03*(1.-smoothstep(.49,.53,a)); ru = .30+.25*(1.-smoothstep(.49,.53,a)); genom = .25;`;
const bit = (r, d, s) => { const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position, v = v3(0,0,0), f = slump(s), a = [...Array(9)].map(() => v3(f()-.5, f()-.5, f()-.5).normalize()), k = a.map(() => .62+f()*.35);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let m = 1; a.forEach((n, j) => { const q = v.dot(n); if (q > k[j]) m = Math.min(m, k[j]/q); }); m *= 1+.05*Math.sin(v.x*9+s)*Math.sin(v.y*8)*Math.sin(v.z*10); p.setXYZ(i, v.x*r*m, v.y*r*m, v.z*r*m); }
  g.computeVertexNormals(); return g; };

/* 1. Munnen, sedd från svalget ut mot läpparna */
export function mun(env) {
  const V = new Varld(env, {dis:0x1c0507, tat:.03, fov:58}), tak = new THREE.Group(), kake = new THREE.Group(); V.scene.add(tak, kake); V.lampa.intensity = 4.2; { const h = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshBasicMaterial({color:0xcfe6ff, fog:false})); h.position.z = -13; V.scene.add(h); }
  const kott = V.vav({color:0xd05f5e, side:THREE.DoubleSide, farg:slem(1.1)+"h *= .45; ru += .12;", genom:.45});
  // gomtak, kinder och läppar: en kupa med öppning framåt (z = -6 är läpparna)
  const kupa = natyta((x, y, z) => { const b = 3.5-.055*(z+1)*(z+1)*(z < -1 ? 1.5 : .3); let d = Math.hypot(x/b, (y-.1)/2.55)-1; d *= 2.4; const op = Math.hypot(x/2.3, (y+.15)/1.15)-1; d = z < -4.6 ? Math.max(d, 0) < .0 ? smin(op*1.4, d+(-4.6-z)*2.2, .3) : op*1.4 : d; const ry = Math.sin(z*3.4)*.05*sm(.6, 2, y)*sm(-5, -3, z); return d+ry; }, [-4.2,-3.2,-7.4], [4.2,3.4,4.2], .17);
  V.in(kupa, kott);
  // tänderna längs två bågar
  const emalj = V.vav({color:0xfff8ea, genom:.3, roughness:.12, envMapIntensity:.8, farg:"float m = B(vP*.5).r; c *= mix(vec3(.90,.80,.62), vec3(1.05), smoothstep(-.6,.5,vD.y+m*.4)); h = m*.02; ru = .14;"});
  const tand = (b, d, h, kn) => natyta((x, y, z) => { const u = Math.abs(x/b)**3.2+Math.abs(z/d)**3.2; let t = y > 0 ? y/h : -y/h*.8; if (kn && y > 0) t = (y+.16*h*(1-Math.cos(x/b*Math.PI*1.0)*Math.cos(z/d*Math.PI))*.5)/h; else if (y > 0) t = y/h/(1-.25*Math.abs(z/d)); return ((u+Math.abs(t)**3.4)**(1/3.2)-1)*Math.min(b, d)*.8; }, [-b*1.2,-h*1.35,-d*1.2], [b*1.2,h*1.25,d*1.2], Math.min(b, d)/9, {solid:true, d:(x, y) => [0, y, 0, 0]});
  const typ = [tand(.40,.24,.62), tand(.34,.24,.58), tand(.36,.32,.66), tand(.40,.42,.52,1), tand(.40,.44,.50,1), tand(.56,.54,.48,1), tand(.56,.54,.46,1)], halv = [0,1,2,3,4,5,6], br_ = [.40,.34,.36,.40,.40,.56,.56];
  for (const [g, s] of [[tak, 1], [kake, -1]]) {
    for (const sx of [-1, 1]) { let l = 0; for (const i of halv) { l += br_[i]; const a = l*sx, u = Math.min(1, Math.abs(a)/6.4), x = Math.sign(a)*2.55*Math.sin(Math.min(1, u*1.45)*Math.PI/2)**.9, z = -4.55+4.9*u**1.75; l += br_[i];
      const m = new THREE.Mesh(typ[i], emalj); const u2 = u+.02, x2 = Math.sign(a)*2.55*Math.sin(Math.min(1, u2*1.45)*Math.PI/2)**.9, z2 = -4.55+4.9*u2**1.75; m.position.set(x, s*1.02, z); m.rotation.y = -Math.atan2(z2-z, x2-x); m.rotation.order = "YXZ"; if (s > 0) m.rotation.x = Math.PI; g.add(m); } }
    const bp = []; for (let i = -26; i <= 26; i++) { const u = Math.abs(i)/26*1.08, q = Math.sign(i); bp.push([q*2.55*Math.sin(Math.min(1, u*1.45)*Math.PI/2)**.9, s*1.62, -4.55+4.9*u**1.75]); }
    const b = new Bana(bp, 120), tk = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bp.map(p => v3(...p))), 120, .60, 20); g.add(new THREE.Mesh(tk, V.vav({color:0xd8686a, farg:slem(1.6)+"h *= .6;", genom:.45})));
  }
  // tungan
  const tg = new THREE.SphereGeometry(1, 72, 48), tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) { let x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i); const r = 1-.12*z*z; tp.setXYZ(i, x*1.75*r, y*.75-.16*Math.exp(-x*x*22)*(y > 0 ? 1 : 0), z*3.5); } tg.computeVertexNormals();
  const tunga = V.in(tg, V.vav({color:0xc2505c, uni:{uLyft:{value:0}}, vert:"float f = smoothstep(-3.4, 2.6, pos.z); pos.y += uLyft*(1.15*exp(-pow((pos.z+2.6-uLyft*2.6)/1.7, 2.))) + .08*sin(uT*2.1+pos.z*.9);", farg:"float p = B(vP*1.5).b, m = B(vP*.35).r; c *= mix(vec3(.75,.55,.58), vec3(1.12,1.02,1.), m); c *= .86+.22*smoothstep(.0,.35,p); h = smoothstep(0.,.35,p)*.022+m*.06; ru = .30; genom = .4;"}));
  // tuggan delas i mindre och mindre bitar
  const maten = V.vav({color:0xffffff, farg:MATFARG}), r = slump(11), N = 46, bitar = [];
  for (let i = 0; i < N; i++) { const g = i < 1 ? 0 : i < 5 ? 1 : i < 16 ? 2 : 3; bitar.push({g, m:V.in(bit([1.05,.62,.40,.25][g], [5,4,3,2][g], i*31+5), maten), a:v3(r()-.5, r()-.5, r()-.5), f:r()*6, v:r()}); }
  const saliv = new Svarm(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhysicalMaterial({color:0xeaf6ff, roughness:.04, transparent:true, opacity:.5, envMapIntensity:1.6}), 60); V.in(saliv); const sd = [...Array(60)].map(() => [r(), r(), r(), r()]);
  V.ljus(0xeaf3ff, 26, 0, .4, -8.6, 1.5); V.ljus(0xffc7a8, 3.5, 1.5, 1.6, 1.2);
  const mitt = t => v3(.25*Math.sin(t*2.6), -.28+.1*Math.sin(t*3), mx(-3.0, -1.9, sm(0, 5, t))+sm(6.6, 8.4, t)*6.6), p = v3(0,0,0);
  const TUGG = 1.12;
  V.upp = t => {
    const tu = t < 6.4 ? .5-.5*Math.cos(t*TAU*TUGG) : 0, oppen = mx(.05, .62, tu)*(1-sm(6.0, 6.5, t))+.06; kake.position.y = -oppen; kake.rotation.x = -oppen*.05; tak.position.y = .06;
    tunga.material.uni.uLyft.value = sm(6.2, 7.6, t); tunga.position.set(.18*Math.sin(t*2.6), -1.75-oppen*.55+sm(6.2, 7.4, t)*.35, -.9);
    const m = mitt(t), sl = Math.floor(t*TUGG);
    for (const b of bitar) { const [fr, ti] = [[-1,1.35],[1.25,3.1],[2.95,4.9],[4.75,99]][b.g], s = sm(fr, fr+.25, t)*(1-sm(ti, ti+.25, t)); b.m.visible = s > .01; if (!b.m.visible) continue;
      const spr = [0,.95,1.25,1.35][b.g]*mx(1, .52, sm(6.2, 7.4, t)); p.copy(b.a).multiplyScalar(spr*1.5); p.y *= .5; p.x += Math.sin(sl*2.4+b.f)*.14; b.m.position.copy(m).add(p); b.m.position.y += -oppen*.4+.12*Math.sin(t*7+b.f)*tu; b.m.scale.setScalar(s); b.m.rotation.set(b.f+sl*.7*b.v, b.f*2+t*.3, b.f+sl*.5); }
    for (let i = 0; i < 60; i++) { const [a, b, c, d] = sd[i], u = br(t*.45+a), x = (b-.5)*4.6, y0 = c > .5 ? 1.7 : -.9; p.set(mx(x, m.x+(b-.5)*1.5, u), mx(y0, m.y, u*u), mx(-3.6+3*d, m.z, u)); saliv.satt(i, p, (.035+.05*d)*Math.sin(u*Math.PI)*(1-sm(6.8, 7.6, t))); } saliv.klar();
    const c = V.cam; c.position.set(.55*Math.sin(t*.35), .35+.12*Math.sin(t*.6), mx(3.3, 2.5, sm(0, 6, t))+sm(6.8, 8.4, t)*1.1); c.lookAt(0, -.25, -3);
  };
  V.etikett("Tänder", () => v3(-1.9, .75, -2.6), 1.2, 4.2); V.etikett("Tunga", t => v3(.3, -1.1, .3), 1.8, 5.4); V.etikett("Saliv", t => v3(1.5, 1.2, -2.6), 3.4, 6.2);
  return V;
}

/* 2. Matstrupen: vi följer efter tuggan och ser vågen som kramar ihop väggen bakom den */
export function matstrupe(env) {
  const V = new Varld(env, {dis:0x240608, tat:.10, fov:64}), b = new Bana([[0,0,0],[.4,-6,.5],[-.3,-12,.2],[.5,-18,-.6],[0,-25,.3],[-.4,-32,0]]), uB = {value:0};
  const RAD = `float d = s-uB, f = cos(th*6.+.5*sin(s*.7)), f2 = cos(th*11.-s*.35);
    float bol = exp(-pow((d-.1)/1.2, 2.)), krama = exp(-pow((d+2.35)/.72, 2.)), fram = smoothstep(1.2, 3., d);
    float op = 1.04-.50*krama-.42*fram+.10*bol; return op*(1.+mix(.075, .20, max(krama, fram*.9))*f+.03*f2) + .03*sin(s*2.1-uT*1.3);`;
  V.in(rorForm(b, {ns:420, nt:110}), V.vav({color:0xc65a58, rad:RAD, uni:{uB}, farg:slem(1.5)+"float ri = B(vec3(vD.x*.55, vD.y*.05, .2)).g; h += .012*sin(vD.x*9.+m*4.); c *= .92+.14*ri; c = mix(c, c*vec3(1.15,.62,.62), smoothstep(.9,.5,vD.z)); genom = .5;"}));
  const maten = V.vav({color:0xfff2e0, farg:MATFARG+"c = mix(c, vec3(.62,.40,.16)*(.7+.5*g), .35); ru = .14; genom = .3;", vert:"pos += normal*(BL(pos*.30+uT*.012).r-.5)*.42;"});
  const tugga = V.in(new THREE.IcosahedronGeometry(.90, 26), maten), smul = new Svarm(bit(.12, 2, 4), maten, 26), r = slump(5), sd = [...Array(26)].map(() => [r(), r(), r(), r()]); V.in(smul);
  const slem_ = new Svarm(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhysicalMaterial({color:0xffe9e2, roughness:.04, transparent:true, opacity:.55, envMapIntensity:1.8}), 40); V.in(slem_); const s2 = [...Array(40)].map(() => [r(), r(), r()]);
  const bak = V.ljus(0xffb090, 3.2, 0, 0, 0), p = v3(0,0,0), q = v3(0,0,0), lage = t => 3.2+t*2.05+.32*Math.sin(t*2.6);
  V.upp = t => { const s = lage(t); uB.value = s; b.pos(s, tugga.position); tugga.scale.set(1, 1.22, 1); tugga.quaternion.setFromUnitVectors(v3(0,1,0), b.tan(s, q)); tugga.rotateY(t*.35);
    b.vid(s-1.5, .55, 2, bak.position);
    for (let i = 0; i < 26; i++) { const [a, c, d, e] = sd[i]; b.vid(s-1.5+a*2.2, .55+.32*c, d*TAU+t*.1, p); smul.satt(i, p, .35+e*.7, a*6+t, c*6, 0); } smul.klar();
    for (let i = 0; i < 40; i++) { const [a, c, d] = s2[i]; b.vid(s-7+br(a-t*.10)*7, .96, c*TAU, p); slem_.satt(i, p, (.02+.04*d)*nara(p, V.cam.position, .6, 1.4)); } slem_.klar();
    const c = V.cam, k = s-mx(5.6, 4.7, sm(0, 6, t))-.2*Math.sin(t*.9); b.vid(k, .42, 1+t*.35, c.position); b.pos(s-1.2, p); c.up.set(0, 0, -1); c.lookAt(p); };
  V.etikett("Tuggan", () => tugga.position.clone(), .8, 4.2); V.etikett("Väggen kramar ihop sig", t => b.vid(lage(t)-2.5, .55, 5.2), 3.4, 8.2);
  return V;
}

/* 3. Magsäcken: veckad grotta med en sjö av magsaft */
export function mage(env) {
  const V = new Varld(env, {dis:0x1a0504, tat:.05, fov:62}); V.lampa.intensity = 9; const uK = {value:0}, uG = {value:0};
  const veck = (x, y, z) => { const w = Math.sin(x*.55+1.3*Math.sin(z*.42+y*.3))+.6*Math.sin(z*.8+y*.5), a = Math.atan2(z, x); return Math.pow(Math.abs(Math.sin(a*7+w*1.5+y*.35)), 1.6); };
  const g = natyta((x, y, z) => { const d = (Math.hypot(x/7.4, y/5.2, z/6.4)-1)*5.6; return d > -1.6 ? d+veck(x, y, z)*.75*sm(6, 4, Math.abs(y)) : d; }, [-8,-5.8,-7], [8,5.8,7], .19);
  V.in(g, V.vav({color:0xb84840, uni:{uK}, vert:"float v = exp(-pow((pos.x-uK)/1.9, 2.)); pos -= vec3(pos.x*.03, pos.y*.24, pos.z*.24)*v;", farg:slem(.7)+"float gr = smoothstep(.16,.0,B(vP*1.1).b); c = mix(c, c*vec3(.6,.4,.4), gr*.35); h -= gr*.008; ru = .14+.2*g; genom = .35;"}));
  // sjön
  const VAG = "float vag(vec2 p) { return .10*sin(p.x*1.1+uT*1.5)+.08*sin(p.y*1.4-uT*1.2+p.x*.4)+.05*sin(p.x*2.7-p.y*1.9+uT*2.4)+.30*exp(-pow((p.x-uK)/1.5,2.)); }";
  const sg = new THREE.PlaneGeometry(16, 14, 170, 150); sg.rotateX(-Math.PI/2);
  const sjo = V.in(sg, V.vav({color:0xd8b04a, transparent:true, uni:{uK, uG}, fore:VAG, vert:"float e = .05, y0 = vag(pos.xz); pos.y += y0; objectNormal = normalize(vec3(-(vag(pos.xz+vec2(e,0.))-y0)/e, 1., -(vag(pos.xz+vec2(0.,e))-y0)/e));",
    farg:"vec3 q = vec3(vP.xz*.16, uT*.012); float m = B(q+B(q*.6).r*.3).r, g = B(vec3(vP.xz*.55, uT*.03)).b, sk = smoothstep(.50,.72,B(vec3(vP.xz*.34, uT*.02)+.4).r)*smoothstep(.10,.5,g); vec3 tunn = vec3(.56,.52,.08), tjock = vec3(.46,.27,.07); c = mix(tunn, tjock, uG*.8+.2*m); c *= .62+.7*m; c = mix(c, vec3(.86,.76,.42), sk*.55); h = m*.10+sk*.04; ru = .10+.25*sk; genom = .5; alfa = mix(.74,.97,uG);", genom:.5})); sjo.position.y = -1.7;
  const r = slump(21), N = 34, bitar = []; const mm = V.vav({color:0xffffff, farg:MATFARG});
  for (let i = 0; i < N; i++) bitar.push({m:V.in(bit(mx(.28, .75, r()**2), 3, i*17+3), mm), x:(r()-.5)*9, z:(r()-.5)*7.6, f:r()*6.28, v:r()});
  const ND = 110, dr = new Svarm(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshPhysicalMaterial({color:0xf7f2a0, roughness:.03, emissive:0x8a7a10, emissiveIntensity:.35, transparent:true, opacity:.85, envMapIntensity:1.8}), ND), dd = [...Array(ND)].map(() => { const a = r()*TAU, q = 2+r()*3.4; return [Math.cos(a)*q*1.12, Math.sin(a)*q, r(), .7+r()*.6, r()]; }); V.in(dr);
  const NB = 90, bu = new Svarm(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI/2), new THREE.MeshPhysicalMaterial({color:0xf6e9b0, roughness:.03, transparent:true, opacity:.42, envMapIntensity:2, side:THREE.DoubleSide}), NB), bd = [...Array(NB)].map(() => [(r()-.5)*11, (r()-.5)*9, r(), r()]); V.in(bu);
  V.ljus(0xffc890, 13, -3, 3.4, -2.5); V.ljus(0xff6a50, 10, 4.5, 1.5, 2.5); V.ljus(0xffe08a, 9, 0, -2.6, 0);
  const yv = (x, z, t) => -1.7+.10*Math.sin(x*1.1+t*1.5)+.08*Math.sin(z*1.4-t*1.2+x*.4)+.05*Math.sin(x*2.7-z*1.9+t*2.4)+.30*Math.exp(-(((x-uK.value)/1.5)**2)), p = v3(0,0,0);
  V.upp = t => { uK.value = mx(9, -9, br(t/4.6+.12)); uG.value = sm(0, 9, t); const kvar = mx(1, .34, sm(1.5, 9.5, t));
    for (const b of bitar) { const x = b.x+.6*Math.sin(t*.5+b.f)+.5*Math.exp(-(((b.x-uK.value-.8)/1.6)**2)), z = b.z+.5*Math.cos(t*.42+b.f*1.7); b.m.position.set(x, yv(x, z, t)-.05-.18*b.v*sm(3, 9, t), z); b.m.scale.setScalar(kvar*(1-.5*b.v*sm(4, 10, t))); b.m.rotation.set(b.f+t*.35, b.f*3+t*.2, b.f+Math.sin(t+b.f)*.3); }
    for (let i = 0; i < ND; i++) { const [x, z, a, v, s] = dd[i], u = br(t*.42*v+a), tk = 4.9*Math.sqrt(Math.max(0, 1-(x/7.4)**2-(z/6.4)**2))-.7, fall = u < .35 ? 0 : ((u-.35)/.65)**2; p.set(x, mx(tk, yv(x, z, t), fall), z); const st = .045+.05*s; dr.satt(i, p, u < .35 ? st*u/.35 : st, 0, 0, 0); } dr.klar();
    for (let i = 0; i < NB; i++) { const [x, z, a, s] = bd[i], u = br(t*.55+a); p.set(x, yv(x, z, t)-.01, z); bu.satt(i, p, (.05+.13*s*s)*Math.sin(Math.min(1, u*1.08)*Math.PI)**.5*(u > .93 ? 0 : 1)); } bu.klar();
    const a = -.95+t*.105, c = V.cam; c.position.set(Math.cos(a)*4.1, .75+.18*Math.sin(t*.7), Math.sin(a)*3.7); c.lookAt(-Math.cos(a)*2.2, -1.25, -Math.sin(a)*2.0); };
  V.etikett("Magsaft", t => v3(-.8, -1.6, .6), 1, 4.6); V.etikett("Mat som löses upp", () => bitar[6].m.position.clone(), 3.4, 7.6); V.etikett("Veckad vägg", t => v3(-4.6*Math.cos(-.95+t*.105), 1.9, -4.2*Math.sin(-.95+t*.105)), 6, 9.4);
  return V;
}

/* Tarmens vägg med tvärveck */
const TARM = `float v = sin(s*2.15+.5*sin(th*2.+s*.4)+.4*sin(th*3.)); float r = 2.3+.10*sin(th*2.+s*.3)-.42*pow(max(v, 0.), 3.)*(.75+.25*sin(th+s)); return r-.10*sin(s*1.1-uT*1.6);`;
/* 4. Tolvfingertarmen: galla (grön) och bukspott (bärnstensgul) rinner ut och delar fettet i små droppar */
export function tolv(env) {
  const V = new Varld(env, {dis:0x1c0604, tat:.07, fov:64}), b = new Bana([[0,0,0],[1.2,-.4,-7],[.2,.5,-14],[-1.6,.2,-21],[-1.2,-.4,-29]]); V.lampa.intensity = 7;
  V.in(rorForm(b, {ns:420, nt:150}), V.vav({color:0xc9644c, rad:TARM, farg:slem(1.1)+"float lu = B(vP*2.6).g; h += lu*.018; ru += .12; c *= .66+.62*lu; genom = .5;"}));
  const S0 = 8.4, TH = 2.15, pap = b.vid(S0, 1.92, TH), inat = b.vid(S0, 0, 0).sub(pap).normalize();
  const kn = new THREE.LatheGeometry([[0,-.35],[.62,-.3],[.60,.02],[.46,.26],[.30,.34],[.19,.28],[.13,.05],[.12,-.2]].map(q => new THREE.Vector2(...q)), 40), kno = V.in(kn, V.vav({color:0xe8785e, farg:slem(2.2), genom:.5, side:THREE.DoubleSide})); kno.position.copy(pap); kno.quaternion.setFromUnitVectors(v3(0,1,0), inat);
  const r = slump(9), rs = n => [...Array(n)].map(() => [r(), r(), r(), r(), r()]), p = v3(0,0,0), q = v3(0,0,0), mun_ = pap.clone().addScaledVector(inat, .3);
  const vatska = (f, e) => new THREE.MeshPhysicalMaterial({color:f, emissive:f, emissiveIntensity:e, roughness:.06, transparent:true, opacity:.88, envMapIntensity:1.4});
  const NG = 900, galla = new Svarm(new THREE.SphereGeometry(1, 8, 6), vatska(0x4f8a10, .30), NG), saft = new Svarm(galla.geometry, vatska(0xe8a02c, .25), NG), g1 = rs(NG), g2 = rs(NG); V.in(galla); V.in(saft);
  const m1 = glod(NG, .62, 0x5c9410, .16), m2 = glod(NG, .62, 0xe39a22, .15); V.in(m1); V.in(m2);
  const strom = (sv, mo, d, t, sk) => { for (let i = 0; i < NG; i++) { const [a, c, e, f] = d[i], v = br(t*.19+a), u = v*4.4, s = S0+Math.max(0, u-.4)*2.2, rr = (.15+1.35*Math.sqrt(c))*sm(.2, 2.4, u); p.copy(mun_).addScaledVector(inat, u*1.35); const sp = .06+.16*u; p.x += (e-.5)*sp+sk*.07; p.y += (c-.5)*sp-.16*u*u; p.z += (f-.5)*sp; b.vid(s, rr, e*TAU+t*.25+sk*.9+u*.5, q); p.lerp(q, sm(.25, 1.5, u)); const k = sm(0, .06, v)*(1-sm(.8, 1, v))*nara(p, V.cam.position, .8, 2);
    sv.satt(i, p, (.018+.05*f*f)*k); mo.satt(i, p, k*sm(.0, .12, v)); } sv.klar(); mo.klar(); };
  // fettdroppar: 9 stora som var och en blir 13 små
  const NF = 9, NS = 13, ft = new THREE.MeshPhysicalMaterial({color:0xffd34a, emissive:0xc98a08, emissiveIntensity:.18, roughness:.05, envMapIntensity:1.6, clearcoat:1}), stor = new Svarm(new THREE.SphereGeometry(1, 30, 20), ft, NF), sma = new Svarm(new THREE.SphereGeometry(1, 16, 11), ft, NF*NS), fd = rs(NF), sd = rs(NF*NS); V.in(stor); V.in(sma);
  const fettS = (i, t) => 4.6+fd[i][0]*6.5+t*.55, dela = i => 2.4+fd[i][1]*3.6, fp = (i, t, o) => b.vid(fettS(i, t), .35+.95*fd[i][2], i*2.4+t*.12, o);
  const mm = V.vav({color:0xffffff, farg:MATFARG+"c = mix(c, vec3(.66,.46,.22), .5);"}), gr = new Svarm(bit(.3, 2, 8), mm, 60), gd = rs(60); V.in(gr);
  V.ljus(0xffb48a, 7, ...b.vid(12, .8, .4).toArray()); V.ljus(0xffd9a8, 6, ...b.vid(18, 0, 0).toArray());
  V.upp = t => { strom(galla, m1, g1, t, -1); strom(saft, m2, g2, t+3, 1);
    for (let i = 0; i < NF; i++) { const d = dela(i), k = sm(d, d+.9, t), R = .34+.26*fd[i][3]; fp(i, t, p); const na = nara(p, V.cam.position, 1.2, 2.6); const sv = 1+.09*Math.sin(t*3+i); stor.satt(i, p, v3(R*sv, R/sv, R).multiplyScalar(k > .12 ? .0001 : Math.max(.0001, na))); for (let j = 0; j < NS; j++) { const [a, c, e, f] = sd[i*NS+j]; q.set(a-.5, c-.5, e-.5).normalize().multiplyScalar(R*(.62+k*2.2*(.5+f))); q.add(p); sma.satt(i*NS+j, q, k > .12 ? R*(.32+.14*f)*na : 0); } } stor.klar(); sma.klar();
    for (let i = 0; i < 60; i++) { const [a, c, e, f] = gd[i]; b.vid(2+a*17+t*.6, 1.5*Math.sqrt(c), e*TAU+t*.1, p); gr.satt(i, p, (.3+.6*f)*nara(p, V.cam.position, 1, 2.4), a*6+t*.4, c*6, t*.3); } gr.klar();
    const c = V.cam, s = 2.6+t*.62; b.vid(s, .45, 5+t*.12, c.position); b.vid(S0+1.2+t*.55, .5, TH, p); c.lookAt(p); };
  V.etikett("Galla", t => { p.copy(mun_).addScaledVector(inat, .7); p.y -= .1; return p.clone().add(v3(-.25,-.1,0)); }, .8, 4.4); V.etikett("Saft från bukspottkörteln", t => b.vid(S0+2.6, .6, 3.6), 2.6, 6.2); V.etikett("Fett", t => fp(3, t, v3(0,0,0)), 1.2, 4.6); V.etikett("Fettet delas i små droppar", t => fp(5, t, v3(0,0,0)), 5.2, 8.8);
  return V;
}

/* 5. Tunntarmen: skogen av tarmludd, och till sist ett ludd i genomskärning */
export function ludd(env) {
  const V = new Varld(env, {dis:0x4a130e, tat:.062, fov:60}); V.lampa.intensity = 4.5; const r = slump(33), p = v3(0,0,0), q = v3(0,0,0);
  const mark = (x, z) => .55*Math.sin(x*.42+.4)*Math.cos(z*.33)+.35*Math.sin(z*.6+x*.2)+.022*x*x*(Math.abs(x) > 3 ? 1 : .4);
  const gg = new THREE.PlaneGeometry(30, 56, 120, 200); gg.rotateX(-Math.PI/2); gg.translate(0, 0, -16); { const a = gg.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, mark(a.getX(i), a.getZ(i))); gg.computeVertexNormals(); }
  V.in(gg, V.vav({color:0xb8433c, farg:slem(1.2)}));
  // ett ludd: finger med rund topp
  const prof = []; for (let i = 0; i <= 14; i++) prof.push(new THREE.Vector2(.30-.03*Math.sin(i/14*5), i/14*1.62)); for (let i = 1; i <= 7; i++) prof.push(new THREE.Vector2(.27*Math.cos(i/7*Math.PI/2)+1e-4, 1.62+.30*Math.sin(i/7*Math.PI/2)));
  const mal = [0, .8, -9.6], lit = Math.min(innerWidth, innerHeight) < 600, N = lit ? 900 : 1500, lg = new THREE.LatheGeometry(prof, lit ? 12 : 16), SVAJ = "float o = instanceMatrix[3].x*.9+instanceMatrix[3].z*.7, y = pos.y; pos.x += (.13*sin(uT*1.5+o)+.06*sin(uT*2.7+o*2.))*y*y*.42; pos.z += .10*cos(uT*1.2+o*1.3)*y*y*.42; vD.y = y;";
  const lu = new Svarm(lg, V.vav({color:0xdd6a5c, vert:SVAJ, farg:"float ce = B(vP*1.9).b, m = B(vP*.35).r, k = B(vP*2.4).g, ad = ador(vP*2.2); c = mix(c*vec3(.62,.30,.30), c*vec3(1.08,1.,.96), smoothstep(.0,1.5,vD.y)); c *= .90+.14*smoothstep(0.,.25,ce); c *= .85+.3*m; c = mix(c, vec3(.62,.07,.08), ad*.45); h = smoothstep(0.,.3,ce)*.006+m*.05+k*.006; ru = .26; genom = .8;"}), N), luft = []; V.in(lu);
  { let n = 0, f = 0; const nat = new Map(), ny = (x, z) => { const a = Math.floor(x/.62), b = Math.floor(z/.62); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of nat.get((a+i)+","+(b+j)) || []) if (Math.hypot(o[0]-x, o[1]-z) < .60) return false; const k = a+","+b; nat.set(k, [...(nat.get(k) || []), [x, z]]); return true; };
    while (n < N && f++ < 60000) { const z = 5-r()*36, x = (r()-.5)*mx(12, 24, r()); if (Math.hypot(x-mal[0], z-mal[2]) < .95 || z > mal[2] && z < mal[2]+4.4 && Math.abs(x-mal[0]-(z-mal[2])*.26) < .95 || !ny(x, z)) continue; const y = mark(x, z), s = .82+.45*r(); lu.satt(n++, p.set(x, y-.06, z), v3(s, s*(.85+.4*r()), s), (r()-.5)*.3, r()*TAU, (r()-.5)*.3); luft.push([x, y+1.6*s, z]); } lu.count = n; lu.klar(); }
  // näringen: söker sig till topparna och sugs in
  const NN = 260, FA = [F(0xffd23f), F(0xff8f3f), F(0xfff1c4), F(0x8fe3ff)], nm = new THREE.MeshStandardMaterial({color:0xffffff, roughness:.25, emissive:0xffffff, emissiveIntensity:.0}), nar = new Svarm(new THREE.IcosahedronGeometry(1, 2), nm, NN, true), gl = glod(NN, .55, 0xffc24a), nd = []; V.in(nar); V.in(gl);
  for (let i = 0; i < NN; i++) { let j = 0; do j = r()*luft.length|0; while (luft[j][2] < -20 || Math.abs(luft[j][0]) > 5); nd.push({m:luft[j], a:r(), x:(r()-.5)*5, z:(r()-.5)*5-2, y:2.2+r()*2.4, s:.045+.055*r()}); nar.instanceColor.setXYZ(i, ...FA[i%4].toArray()); }
  // luddet i genomskärning
  const visa = new THREE.Group(); visa.position.set(mal[0], mark(mal[0], mal[2])-.05, mal[2]); V.scene.add(visa); const G = 1.75;
  const skal = new THREE.Mesh(new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(q.x*1.45, q.y)), 48), V.vav({color:0xffa08c, transparent:true, depthWrite:false, side:THREE.DoubleSide, farg:"float ce = B(vP*2.6).b; float k = pow(1.-abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.6); alfa = .16+.78*k+.10*smoothstep(.16,.0,ce); c *= .8+.4*ce; h = ce*.02; ru = .2; genom = .8;"})); skal.scale.setScalar(G); skal.renderOrder = 5; visa.add(skal);
  const slinga = (a, h) => new Bana([[Math.cos(a)*.10, 0, Math.sin(a)*.10], [Math.cos(a)*.24, .5, Math.sin(a)*.24], [Math.cos(a)*.27, 1.1, Math.sin(a)*.27], [Math.cos(a)*.17, h, Math.sin(a)*.17], [0, h+.09, 0], [-Math.cos(a)*.17, h, -Math.sin(a)*.17], [-Math.cos(a)*.27, 1.1, -Math.sin(a)*.27], [-Math.cos(a)*.24, .5, -Math.sin(a)*.24], [-Math.cos(a)*.10, 0, -Math.sin(a)*.10]].map(q => q.map(x => x*G)), 160);
  const sl = [slinga(.2, 1.62), slinga(1.25, 1.55), slinga(2.3, 1.58)], rod = F(0xe0262c), bla = F(0x5a3fae);
  for (const s of sl) { const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s.P.filter((_, i) => i%8 === 0)), 140, .042*G, 12), n = t.attributes.position.count, cl = new Float32Array(n*3), c = F(0); for (let i = 0; i < n; i++) { c.copy(rod).lerp(bla, sm(.35, .7, (i/13|0)/140)); cl.set([c.r, c.g, c.b], i*3); } t.setAttribute("color", new THREE.BufferAttribute(cl, 3)); visa.add(new THREE.Mesh(t, new THREE.MeshStandardMaterial({vertexColors:true, roughness:.25, envMapIntensity:.6, transparent:true, opacity:.72, emissive:0x300508}))); }
  const NC = 90, cel = new Svarm(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({color:0xff4a42, roughness:.3, emissive:0x7a0c0c}), NC); visa.add(cel); const NI = 70, inn = new Svarm(new THREE.IcosahedronGeometry(1, 2), nm, NI, true), gi = glod(NI, .5, 0xffc24a), id = [...Array(NI)].map(() => [r(), r(), r(), r()]); visa.add(inn, gi); for (let i = 0; i < NI; i++) inn.instanceColor.setXYZ(i, ...FA[i%4].toArray());
  V.ljus(0xffdcb8, 15, 2.5, 5.5, -3); V.ljus(0xffa27c, 15, -3, 4.5, -13); V.ljus(0xffd8b8, 8, 1.6, 3.2, -7.6);
  V.upp = t => {
    for (let i = 0; i < NN; i++) { const d = nd[i], u = br(t*.16+d.a), e = sm(.25, .82, u); p.set(d.m[0]+d.x+.4*Math.sin(t*.8+i), d.m[1]+d.y+.2*Math.sin(t+i), d.m[2]+d.z+t*.1); q.set(...d.m); q.y -= sm(.8, 1, u)*.5; p.lerp(q, e); const s = d.s*sm(0, .08, u)*(1-sm(.84, .98, u)); nar.satt(i, p, s, t+i, i); gl.satt(i, p, s*7*(.4+.6*sm(.6, .82, u))); } nar.klar(); gl.klar();
    for (let i = 0; i < NC; i++) { const s = sl[i%3]; s.pos(br(i/NC*1.0+t*.10)*s.L, p); cel.satt(i, p, v3(.030*G, .030*G, .016*G), i, i*2, t); } cel.klar();
    for (let i = 0; i < NI; i++) { const [a, c, e, f] = id[i], u = br(t*.22+a), s = sl[i%3], w = (.22+.36*c), y = w*s.L; s.pos(y, q); p.copy(q); p.x *= 3.4+2*e; p.z *= 3.4+2*e; p.y += .4*f; const k = sm(.05, .55, u); p.lerp(q, k); if (u > .55) s.pos(y+(u-.55)*s.L*.8, p); const z = (.028+.02*f)*G*.7*sm(0, .08, u)*(1-sm(.9, 1, u)); inn.satt(i, p, z, t, i); gi.satt(i, p, z*9); } inn.klar(); gi.klar();
    // flyger lågt över skogen och stannar vid luddet i genomskärning
    const e = sm(0, 6.4, t), c = V.cam, z = mx(4.6, mal[2]+4.4, e), x = mx(-1.7, 1.15, sm(.2, 6.4, t)); c.position.set(x, mx(3.2, 2.75, e)+.10*Math.sin(t*.9), z-sm(5.5, 10, t)*.75); p.set(mx(.8, mal[0], sm(1.5, 5.6, t)), mx(1.2, visa.position.y+1.78, sm(2, 6, t)), mx(-3.5, mal[2], sm(0, 5, t))); c.lookAt(p); };
  V.etikett("Tarmludd", t => v3(-1.1, 2.2, -4), .9, 4); V.etikett("Näring", t => v3(1.6, 3.0, -7), 2.4, 5); V.etikett("Blodkärl inne i luddet", t => p.set(.42, 1.7, .1).add(visa.position).clone(), 5.8, 9.4); 
  return V;
}

/* 6. Tjocktarmen: buktig vägg, resten blir fast när vattnet sugs upp, och bakterier */
export function tjock(env) {
  const V = new Varld(env, {dis:0x1a0606, tat:.065, fov:62}), b = new Bana([[0,0,0],[.6,.5,-8],[2.2,1.0,-15],[3.0,.2,-23],[2,-.4,-31]]); V.lampa.intensity = 7.5;
  V.in(rorForm(b, {ns:320, nt:140}), V.vav({color:0xc86a62, rad:"float a = abs(sin(s*.85+.9*sin(th*1.5)*.35)), k = pow(a, .55), ba = pow(.5+.5*cos(th*3.), 9.); return 2.15+.95*k*(1.-.75*ba)-.10*ba+.05*sin(s*.6-uT*.9);", farg:slem(.9)+"float gr = smoothstep(.14,.0,B(vP*1.5).b); c = mix(c, c*.7, gr*.35); h -= gr*.006; ru = .16+.2*g; genom = .45;"}));
  const r = slump(77), rs = n => [...Array(n)].map(() => [r(), r(), r(), r(), r()]), p = v3(0,0,0), q = v3(0,0,0), uF = {value:0};
  const rest = V.vav({color:0x8a5a24, uni:{uF}, farg:"float m = B(vP*.5).r, g = B(vP*2.).g; c *= mix(.7, 1.25, m)*(.8+.4*g); c = mix(c*1.25, c, uF); h = m*.08+g*.008; ru = mix(.12, .55, uF); genom = .15;", vert:"pos += normal*(BL(pos*.30+.2).r-.5)*.40;"});
  const NK = 26, kl_ = new Svarm(new THREE.IcosahedronGeometry(1, 12), rest, NK), kd = rs(NK); V.in(kl_);
  const NV = 170, vat = new Svarm(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhysicalMaterial({color:0x7fd0ff, emissive:0x1f7ec8, emissiveIntensity:.35, roughness:.03, transparent:true, opacity:.75, envMapIntensity:2}), NV), vd = rs(NV); V.in(vat);
  const NB = 74, bf = [F(0x2fc4b2), F(0xb65ae0), F(0xf2c230), F(0x6fcf3a), F(0xff7fa6)], bak = new Svarm(new THREE.CapsuleGeometry(.10, .34, 8, 14), V.vav({color:0xffffff, vert:"float o = instanceMatrix[3].x*3.+instanceMatrix[3].z*5.; pos.x += .05*sin(pos.y*9.+uT*7.+o);", farg:"float m = B(vP*3.).g; c *= .7+.5*m; h = m*.01; ru = .22; genom = .8; glod = c*.10;"}), NB, true), bd = rs(NB); V.in(bak); for (let i = 0; i < NB; i++) bak.instanceColor.setXYZ(i, ...bf[i%5].toArray());
  V.ljus(0xffc0a0, 9, ...b.vid(9, 1.2, .3).toArray()); V.ljus(0xffa888, 9, ...b.vid(17, 1, 0).toArray());
  V.upp = t => { uF.value = sm(1, 8, t); const f = mx(1.05, .84, uF.value);
    for (let i = 0; i < NK; i++) { const [a, c, d, e] = kd[i]; b.vid(5+a*17+t*.35, 1.85+.35*c, Math.PI+(d-.5)*1.5, p); kl_.satt(i, p, (.5+.4*e)*f, a*6, c*6+t*.05, d*6); } kl_.klar();
    for (let i = 0; i < NV; i++) { const [a, c, d, e, g] = vd[i], u = br(t*.24+g), th = Math.PI+(d-.5)*1.6, th2 = th+(e-.5)*3.6+(d > .5 ? .7 : -.7), s = 4+a*16+t*.35; b.vid(s, 1.2, th, p); b.vid(s+(c-.5)*1.6, 2.75, th2, q); const m = b.vid(s, .1, th2, v3(0,0,0)); const k = sm(.05, .85, u); p.lerp(m, k).lerp(q, k*k); vat.satt(i, p, (.04+.06*e)*nara(p, V.cam.position, 1, 2)*sm(0, .12, u)*(1-sm(.86, .98, u))); } vat.klar();
    const s0 = 2.2+t*.5; for (let i = 0; i < NB; i++) { const [a, c, d, e, g] = bd[i], s = 4.2+a*13, th = d*TAU+.25*Math.sin(t*.4+i); b.vid(s+.25*Math.sin(t*.7+i), 1.05+.95*c, th, p); p.y += .1*Math.sin(t*1.3+i); bak.satt(i, p, (.6+.6*e)*nara(p, V.cam.position, 1.6, 3), a*6+t*.4*(g-.5), c*6+t*.3, d*6+Math.sin(t+i)*.4); } bak.klar();
    const c = V.cam; b.vid(s0, .75, .4+.2*Math.sin(t*.3), c.position); b.vid(s0+5, .35, 2.6, p); c.lookAt(p); };
  V.etikett("Vatten sugs upp", t => b.vid(7.5+t*.4, 1.9, 1.1), .9, 4.6); V.etikett("Nyttiga bakterier (förstorade)", t => { const [a, c, d] = bd[9]; return b.vid(7.8+t*.4, 1.1, 4.9); }, 4.8, 8.4);
  return V;
}
