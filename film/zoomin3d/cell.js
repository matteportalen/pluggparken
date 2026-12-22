/* Tagning 4: cellen (µm). Samma mått som skript/zoomin3d/t4_cell.py. Cellens inre är byggt med y uppåt och ligger i en vriden grupp. */
import {THREE, TAU, kl, sm, mx, slump, v3, LN, kurva, fbm as _f, Scen, Svarm, klot, forma, mergeGeometries} from "./motor.js";
const fbm = (x, y, z) => _f(x, y, z), K = v3(-1.2, .3, -.6), KR = 5.6, r = slump(4711), ur = r.u, rikt = () => { const y = r()*2-1, a = r()*TAU, h = Math.sqrt(1-y*y); return v3(Math.cos(a)*h, y, Math.sin(a)*h); };
const BR4 = kurva([41, LN(230)], [42.4, LN(118)], [45, LN(53)], [50, LN(43)], [56.6, LN(34)], [58.6, LN(18)], [60.4, LN(8.2)]);

export const cell = MO => {
  const S = new Scen(MO, {himmel:[.0176, .0030, .0070], dim:[.0176, .0030, .0070], expo:.80, env:[[.05, .025, .035], [6, 4, [5, 3.9, 3.1], [-6, -4, 8]], [3, 7, [1.0, .9, 1.7], [8, 5, 3]], [7, 2, [1.6, .5, .45], [1, -5, -7]]], svall:.22, sken:.045, vyMax:[3.1, 1.2]}); S.dimma(120);
  const G0 = new THREE.Group(); G0.rotation.x = Math.PI/2; S.S.add(G0); const uK = {value:new THREE.Vector4(0, 0, 0, KR)};
  const M = ({skugga = 1, ...o}) => S.mat({envMapIntensity:.42, ...(skugga ? {klot:uK} : {}), ...o}), inn = (o, sk = true) => { o.castShadow = o.receiveShadow = sk; o.frustumCulled = false; G0.add(o); return o; };
  S.sol([-.52, -.42, .74], [1, .77, .57], 3.5, () => 18); S.ljus([30, 50, 18], [.40, .48, 1], 2.0); S.ljus([12, -16, -40], [1, .10, .08], .6); S.halv([1, .70, .60], [.04, .005, .016], .55);

  /* packade celler: varje cell är ett mjukt snitt av planen mot grannarna */
  const CP = [v3(0, 0, 0)], SP = 33; for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) for (let k = -3; k < 3; k++) { const p = v3((i+.5*Math.abs(j%2)+.5*Math.abs(k%2))*SP, k*.8*SP, -(j*.87+.29*Math.abs(k%2))*SP); if (p.length() > 8) CP.push(p.add(v3(ur(-4, 4), ur(-4, 4), ur(-4, 4)))); }
  const cellform = (i, g, krymp, bul) => { const GR_ = CP.filter((q, j) => j !== i).map(q => q.clone().sub(CP[i])).sort((a, b) => a.length()-b.length()).slice(0, 16).map(v => [v.clone().normalize(), v.length()/2-krymp]);
    return forma(g, p => { let s = 23**-10; for (const [n, h] of GR_) { const c = p.dot(n); if (c > .02) s += Math.max(h/c, 1)**-10; } p.multiplyScalar(s**-.1+bul*(fbm(p.x*2+i*3+20, p.y*2+20, p.z*2+20)-.5)); }); };
  /* grannar som hamnar mellan kameran och cellen när man vrider på bilden tonas bort */
  const VIK = "if (length(vViewPosition) < .72*length(cameraPosition)) discard; ", HIN = (a, b, sk, till = "") => ({transparent:true, depthWrite:false, roughness:.2, skugga:0, genom:.7, farg:`float m = B(vP*.045).r, g = B(vP*.21).g; c *= .82+.36*m; h = g*.05; ru = .27+.14*g; float k = pow(1.-abs(dot(normalize(vNormal), normalize(vViewPosition))), ${sk}); alfa = ${a}+${b}*k; glod = c*k*.03;`+till});
  const s0 = v3(0, .5, .866), hm = M({color:0x9a5348, ...HIN(".10", ".62", "1.6", " alfa *= smoothstep(.55, .95, length(vViewPosition)/length(cameraPosition));")}), KA = [], MA = [];
  CP.forEach((c, i) => { if (!i) return; const a = c.dot(s0); if (c.length() > 92 || a > 6 && c.clone().addScaledVector(s0, -a).length() < a*.45+27) return; const m = inn(new THREE.Mesh(cellform(i, klot(14), .55, 1.6), hm), false); m.position.copy(c); m.renderOrder = 1; KA.push([c.clone().add(v3(ur(-2, 2), ur(-2, 2), ur(-2, 2))), ur(.85, 1.05)]); for (let q = 0; q < 9; q++) MA.push(c.clone().addScaledVector(rikt(), ur(8.5, 12.5))); });
  const hinna = inn(new THREE.Mesh(cellform(0, klot(34), .7, 1.3), M({color:0xf0a08a, ...HIN(".02", ".74", "2.5")})), false); hinna.renderOrder = 6;
  const inre = inn(new THREE.Mesh(hinna.geometry, M({color:0x77392f, side:THREE.BackSide, ...HIN(".16", ".34", "1.3")})), false); inre.renderOrder = 2;

  /* cellkärnan med porer */
  const kyta = p => KR*(1+.022*(fbm(p.x*2+9, p.y*2+9, p.z*2+9)-.5)), KF = "float m = B(vP*.075).r, g = B(vP*.9).g, f = B(vP*.26).r; c = mix(vec3(.17,.055,.42), vec3(.52,.25,.86), smoothstep(.28,.72,m*.6+f*.4)); c *= .84+.3*g; h = f*.34+g*.030+m*.2; ru = .26+.16*g; glod = vec3(.10,.03,.22)*.35;";
  const karna = inn(new THREE.Group()); karna.position.copy(K); const kn = new THREE.Mesh(forma(klot(40), p => p.multiplyScalar(kyta(p))), M({color:0xffffff, farg:KF, genom:1.0, skugga:0})); kn.castShadow = kn.receiveShadow = true; karna.add(kn);
  const NP = 420, ring = new Svarm(new THREE.TorusGeometry(.115, .042, 6, 14), M({color:0x9a6be0, genom:.8, skugga:0, roughness:.3}), NP), hal = new Svarm(new THREE.CircleGeometry(.10, 14), new THREE.MeshBasicMaterial({color:0x12041f}), NP), Q = new THREE.Quaternion(), Z = v3(0, 0, 1);
  for (let i = 0; i < NP; i++) { const y = 1-2*(i+.5)/NP, h = Math.sqrt(1-y*y), a = i*2.39996+ur(-.08, .08), n = v3(Math.cos(a)*h, y, Math.sin(a)*h), R1 = kyta(n); Q.setFromUnitVectors(Z, n); const s = ur(.85, 1.15); ring.satt(i, n.clone().multiplyScalar(R1+.012), s, 0, 0, 0, Q); hal.satt(i, n.clone().multiplyScalar(R1+.018), s, 0, 0, 0, Q); } ring.receiveShadow = true; karna.add(ring, hal);
  const granne = inn(new Svarm(klot(12), M({color:0xffffff, farg:VIK+"float m = B(vP*.075).r, f = B(vP*.26).r; c = mix(vec3(.09,.03,.22), vec3(.27,.12,.46), smoothstep(.28,.72,m*.6+f*.4)); ru = .5;", genom:.5, skugga:0}), KA.length), false); KA.forEach(([p, s], i) => granne.satt(i, p, 6*s, i, i*2, 0));

  /* mitokondrier: räfflade böjda bönor */
  const mito = (v, nu = 22, nv = 90) => { const L = ur(3.2, 5.2), b = ur(-.9, .9), g = new THREE.SphereGeometry(1, nu, nv), a = g.attributes.position, D = new Float32Array(a.count*4), P = u => v3(u*L/2, b*(u*u-.4), .25*Math.sin(u*2+v));
    for (let i = 0; i < a.count; i++) { const u = a.getY(i), y = kl(u, -1, 1), rr = Math.hypot(a.getX(i), a.getZ(i)), an = Math.atan2(a.getZ(i), a.getX(i)), u2 = Math.asin(y)/(Math.PI/2)*1, w = .76*Math.sqrt(Math.max(0, 1-Math.abs(u2)**4))*(1+.022*Math.sin(u2*L*8.5)), p = P(u2); a.setXYZ(i, p.x, p.y+Math.cos(an)*w, p.z+Math.sin(an)*w); D[i*4] = u2*L/2; }
    g.setAttribute("_d", new THREE.BufferAttribute(D, 4)); g.computeVertexNormals(); return g; };
  const MF = "float v = .5+.5*sin(vD.x*17.+2.2*(B(vP*.14).r-.5)), g = B(vP*.7).g, m = B(vP*.16).r; c = mix(vec3(.66,.13,.02), vec3(.98,.40,.09), smoothstep(.05,.95,v)); c *= .72+.5*m; c *= .9+.2*g; h = v*.035+g*.012; ru = .24+.2*g; glod = vec3(.35,.07,.01)*(1.-v)*.10;";
  const gp = v3(-7.4, -1.9, 6.4), MG = [0, 1, 2, 3, 4].map(v => mito(v)), mm = M({color:0xffffff, farg:MF, genom:.7}), mn = M({color:0xffffff, farg:VIK+MF+"c *= .42; glod *= .3; ru += .1;", genom:.4, skugga:0}), fast = [[7.2, -1.4, 8.2], [-9.4, 4.8, 3], [9.6, -6.2, 4.6], [-10.6, 1.6, 6.0], [1.0, -7.6, 7.6]].map(q => v3(...q)), ML = fast.slice();
  const ute = p => p.distanceTo(K) > KR+.7 && p.length() < 15.2, i15 = () => v3(ur(-15, 15), ur(-15, 15), ur(-15, 15)), fram = p => p.z > 1 && Math.hypot(p.x-K.x, p.y-K.y-p.z*.38) < 6.2, ERR = p => { const d = p.clone().sub(K); return Math.hypot(d.x, d.z) < KR+5.2 && Math.abs(Math.atan2(d.z, d.x)+.45) < 1.5; };
  while (ML.length < 34) { const p = i15(); if (ute(p) && p.distanceTo(K) > KR+3.2 && !ERR(p) && !fram(p) && p.distanceTo(gp) > 5 && ML.every(q => q.distanceTo(p) > 2.7)) ML.push(p); }
  const MM = MG.map((g, v) => inn(new Svarm(g, mm, ML.filter((_, i) => i%5 === v).length))), mr = ML.map(() => [ur(0, 6), ur(0, 6), ur(0, 6), ur(.9, 1.22), ur(0, 6.28)]);
  const mb = [0, 1, 2, 3, 4].map(v => mito(v, 8, 14)).map((g, v) => { const L = MA.filter((_, i) => i%5 === v), s = inn(new Svarm(g, mn, L.length), false); L.forEach((p, i) => s.satt(i, p, ur(.8, 1.2), ur(0, 6), ur(0, 6), ur(0, 6))); return s; });

  /* endoplasmatiskt nätverk: vågiga veck i skal runt kärnan, med ribosomer */
  const er = (k, A, B) => { const q = KR+1.0+k*.66+.22*Math.sin(A*9+k*1.9)+.19*Math.sin(B*11+k*2.3)+.5*(fbm(A*3+9+k, B*3+9, k)-.5)+.5*(Math.abs(A)/1.25)**6, a = A+.45; return v3(q*Math.cos(B)*Math.cos(a), q*Math.sin(B), -q*Math.cos(B)*Math.sin(a)+.5).add(K); };
  const GE = [], RI = [], hol = (k, A, B) => fbm(A*3.6+30+k*3, B*3.6+30, k*2+40), slut = (A, B) => Math.max(Math.abs(A)/1.25, Math.abs(B-.05)/.72);
  for (let k = 0; k < 6; k++) { const g = new THREE.PlaneGeometry(1, 1, 130, 80), a = g.attributes.position, D = new Float32Array(a.count*4); for (let i = 0; i < a.count; i++) { const A = a.getX(i)*2.6, B = a.getY(i)*1.5+.05, p = er(k, A, B); a.setXYZ(i, p.x, p.y, p.z); D[i*4] = hol(k, A, B); D[i*4+1] = slut(A, B)+.35*(fbm(A*4+k*7, B*4, 3)-.5); } g.setAttribute("_d", new THREE.BufferAttribute(D, 4)); g.computeVertexNormals(); GE.push(g);
    for (let n = 0; n < 330; n++) { const A = ur(-1.2, 1.2), B = ur(-.62, .72); if (hol(k, A, B) < .57 && slut(A, B) < .86) RI.push(er(k, A, B).addScaledVector(rikt(), .06)); } }
  inn(new THREE.Mesh(mergeGeometries(GE), M({color:0xc43a68, side:THREE.DoubleSide, genom:1.1, alphaToCoverage:true, farg:"float kk = min((.64-vD.x)*9., (.97-vD.y)*7.); if (kk < 0.) discard; float m = B(vP*.09).r, g = B(vP*.6).g; c *= .62+.75*m; c = mix(vec3(1.,.55,.62), c, smoothstep(0.,.35,kk)); h = m*.4+g*.03; ru = .42+.15*g; glod = vec3(.22,.02,.07)*.35;"})));
  const ribo = inn(new Svarm(new THREE.IcosahedronGeometry(1, 1), M({color:0xffc7a6, roughness:.4, genom:.5}), RI.length)); RI.forEach((p, i) => ribo.satt(i, p, ur(.085, .125)));

  /* golgi: böjda flata säckar med tjocka kanter, och blåsor som knoppas av */
  const GO = []; for (let k = 0; k < 6; k++) { const L = 3.1-Math.abs(k-2.3)*.36; GO.push(forma(klot(18), p => { const q = Math.hypot(p.x, p.z), a = Math.atan2(p.z, p.x), rr = q**.75*L*(1+.10*Math.sin(a*2+k*.9)+.035*Math.sin(a*5+k)), tj = .10+.11*sm(.72, .97, q); p.set(Math.cos(a)*rr, Math.sign(p.y)*Math.min(1, Math.abs(p.y)*2.2)*tj+k*.47+.085*rr*rr+.05*Math.sin(a*2+k), Math.sin(a)*rr*.72); })); }
  const golgi = inn(new THREE.Mesh(mergeGeometries(GO), M({color:0xe8951c, genom:1.0, farg:"float m = B(vP*.12).r, g = B(vP*.8).g; c *= .72+.55*m; h = m*.25+g*.02; ru = .24+.15*g; glod = c*c*.07;"}))); golgi.position.copy(gp); golgi.rotation.set(.42, .2, .75); golgi.scale.setScalar(.92);

  /* cellskelettet */
  const TR = []; for (let i = 0; i < 90; i++) { const a = rikt().multiplyScalar(12.6), b = rikt().multiplyScalar(12.6), m = a.clone().add(b).multiplyScalar(.5), l = m.length()+1e-6; m.multiplyScalar(Math.max(l, 10.5)*1.4/l); const kv = new THREE.QuadraticBezierCurve3(a, m, b); if (kv.getPoints(16).some(q => q.distanceTo(K) < KR+1 || fram(q) && Math.hypot(q.x-K.x, q.y-K.y-q.z*.38) < 4.6)) continue; TR.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 40, .026, 5)); }
  inn(new THREE.Mesh(mergeGeometries(TR), M({color:0xf0d8c8, roughness:.45, genom:.6})));

  /* blåsor och proteiner som driver */
  /* fritt fram där kameran dyker: avståndet från kamerans väg mot kärnan */
  const VM = K.clone().add(v3(.35, .32, .96).multiplyScalar(KR*.98)), VR = v3(0, .34, .94), vagen = q => { const e = q.clone().sub(VM), l = e.dot(VR); return l < 0 ? 9 : e.addScaledVector(VR, -l).length(); };
  const SV = [[70, .16, .44, 0x12b3a8, 3], [44, .2, .5, 0xffd873, 3], [900, .045, .095, 0xffc9b0, 1]].map(([n, a, b, f, d]) => { const s = inn(new Svarm(new THREE.IcosahedronGeometry(1, d === 3 ? 5 : 1), M({color:f, roughness:.22, genom:1.0, farg:"float g = B(vP*.5).g; c *= .85+.3*g; ru = .2+.1*g; glod = c*.05;"}), n)); s.P = [...Array(n)].map((_, i) => { let p; if (d === 3 && i < 12) p = gp.clone().addScaledVector(rikt(), ur(3.4, 4.6)); else do p = i15(); while (!ute(p) || vagen(p) < (d === 3 ? 2.1 : .5)); return [p, ur(a, b), ur(0, TAU), ur(0, TAU), ur(0, TAU)]; }); return s; });

  const FO = kurva([41, 0], [55, 0], [58.4, 1], [60.4, 1]), EL = kurva([41, 58], [42.4, 48], [45.5, 26], [56, 22], [60.4, 18]), zup = q => v3(q.x, -q.z, q.y), MAL = zup(K.clone().add(v3(.35, .32, .96).multiplyScalar(KR*.98))), KZ = zup(K), p = v3(), a3 = v3();
  S.upp = t => {
    hinna.scale.set(1+.008*Math.sin(t*1.3), 1+.01*Math.sin(t*.9+2), 1+.008*Math.sin(t*1.1+1)); inre.scale.copy(hinna.scale); karna.rotation.y = .05*Math.sin(t*.4)*(1-sm(57, 59, t));
    for (const s of SV) { s.P.forEach(([q, k, a, b, c], i) => s.satt(i, p.set(q.x+.32*Math.sin(.9*t+a), q.y+.32*Math.sin(.8*t+b), q.z+.32*Math.sin(.7*t+c)), k)); s.klar(); }
    ML.forEach((q, i) => { const [a, b, c, k, f] = mr[i]; MM[i%5].satt(i/5|0, p.set(q.x+.22*Math.sin(.45*t+f), q.y+.22*Math.sin(.4*t+f*2), q.z+.22*Math.sin(.55*t+f*3)), k, a+.06*Math.sin(t*.5+f), b, c+.05*Math.sin(t*.4+f)); }); MM.forEach(m => m.klar());
    const f = kl(FO(t)); a3.set(0, 0, 0).lerp(MAL, f); S.kam(a3, -90+(t-50)*.9*(1-f), EL(t), Math.exp(BR4(t)), {osk:.011, fokus:1-.09*(1-f), near:.03, far:12, kring:f > 0 ? KZ.clone().multiplyScalar(f) : null}); S.dimma(mx(200, 95, sm(43, 45, t))+S.d*.6);
    uK.value.set(KZ.x, KZ.y, KZ.z, 1).applyMatrix4(S.cam.matrixWorldInverse); uK.value.w = KR; const P = S.pkt; P.karna = zup(K.clone().add(v3(-2.2, 2.6, 4.6))); P.mito = zup(ML[0]); P.mem = zup(v3(12.3, 9.3, 4)); P.m1 = v3(-16, 0, -15.5); P.m2 = v3(16, 0, -15.5); };
  return S; };
export const bredd = [BR4];
