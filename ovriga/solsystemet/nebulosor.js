/* Orionnebulosan, dimman runt Sjustjärnorna och Magellanska molnen som riktiga 3D-moln (dec 2026).
   Varje moln räknas ut en gång på grafikkortet till en 3D-bild (kub) med färg och stoft. Ljuset kommer från stjärnorna inne i molnet
   och stoftet skuggar. Sedan går en stråle genom kuben för varje bildpunkt, så att man kan vrida och se alla sidor.
   Formen utgår från hur molnen ser ut på foton; djupet och baksidan är påhittade. Inga foton används. */
import * as THREE from 'three';
const HJALP = `precision highp float; precision highp sampler3D;
float h1(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); vec2 e = vec2(0.,1.);
  return mix(mix(mix(h1(i), h1(i+e.yxx), f.x), mix(h1(i+e.xyx), h1(i+e.yyx), f.x), f.y), mix(mix(h1(i+e.xxy), h1(i+e.yxy), f.x), mix(h1(i+e.xyy), h1(i+e.yyy), f.x), f.y), f.z); }
float fbm(vec3 p, int n){ float s = 0., a = .5; for (int i = 0; i < n; i++){ s += a*n3(p); p = p.yzx*2.03+vec3(7.1,3.7,5.3); a *= .5; } return s; }
float as(vec3 p, int n){ float s = 0., a = .5; for (int i = 0; i < n; i++){ float v = 1.-abs(n3(p)*2.-1.); s += a*v*v; p = p.yzx*2.07+vec3(2.7,9.1,4.3); a *= .52; } return s; }
vec3 vrid(vec3 p, float k, float f){ return p+k*(vec3(fbm(p*f+1.7, 3), fbm(p*f+11.3, 3), fbm(p*f+23.9, 3))-.44); }
float ss(float a, float b, float x){ return smoothstep(a, b, x); }`;
const BAK = HJALP+`
varying vec2 u; uniform float lager; uniform int sort; uniform vec4 S[7];
/* ---- Orion: en skål av gas som de heta stjärnorna har blåst upp, öppen mot oss ---- */
const vec3 HET = vec3(.02,-.02,.04), M43 = vec3(-.30,.47,.10);
float orion(vec3 p, int n){ vec3 q = vrid(p, .62, 1.7); q = vrid(q, .16, 5.); float d = length(q-HET), r = length(p), rikt = dot(normalize(q-HET+1e-4), normalize(vec3(.12,.10,1.)));
  float oppen = .16+.84*ss(.85, -.15, rikt), tr = as(q*1.9+3., n), fin = as(q*vec3(5.,4.,5.)+8., n), sl = pow(tr*1.55, 3.)*(.35+1.5*fin);
  float vagg = exp(-pow((d-.34)/.10, 2.))*oppen*(.10+1.9*sl), ytter = exp(-pow((d-.62)/.25, 2.))*(.35+.65*oppen)*sl*1.35;
  vec3 k = q-vec3(-.17,.17,.15); float mun = ss(1.15, .45, length(k/vec3(.10,.20,.16))+.9*(fin-.35))*2.2; // mörk stoftvik framför stjärnorna
  float boll = exp(-pow((length(q-M43)-.11)/.05, 2.))*(.25+1.3*sl);
  return (vagg+ytter+mun+boll)*ss(.98, .60, r+1.15*(fbm(p*2.3+17., 4)-.47))*ss(1., .9, r); }
/* ---- Sjustjärnorna: tunna slöjor av stoft som drar förbi och speglar blått ljus ---- */
float plejad(vec3 p, int n){ vec3 q = vrid(p, .50, 1.5); mat3 R = mat3(.80,.52,.30, -.56,.83,.06, -.21,-.20,.96); q = R*q; float r = length(p*vec3(.95,1.1,1.25));
  float sl = as(vec3(q.x*.9, q.y*4.2, q.z*2.4)+2., n), fin = as(vec3(q.x*2., q.y*15., q.z*7.), 3), stor = fbm(q*2.1+5., 3); return pow(sl*1.5, 3.4)*(.35+1.4*fin)*1.5*ss(.32, .60, stor)*ss(1., .30, r+.4*(stor-.44)); }
/* ---- Magellanska molnen: små galaxer. stav, gles skiva och rosa stjärnfabriker ---- */
float skiva(vec3 q, float t){ return exp(-pow(q.y/t, 2.)); }
void main(){ vec3 p = vec3(u, lager); vec3 e = vec3(0.); float a = 0.;
  if (sort == 0) { float D = orion(p, 5); vec3 v = HET-p; float d = length(v), sk = 0.; for (int i = 1; i <= 7; i++) sk += orion(p+v*(float(i)-.4)/7.5, 3); sk *= d/7.5;
    float L = exp(-sk*1.7)*.150/(.050+d*d), L2 = .012/(.010+dot(p-M43, p-M43)); vec3 q = vrid(p, .3, 1.7);
    vec3 nara = vec3(.80,1.,.92), rosa = vec3(1.,.36,.55), rod = vec3(.95,.24,.15), bla = vec3(.38,.44,1.);
    vec3 f = mix(nara, rosa, ss(.16, .40, d+.25*(fbm(q*4., 3)-.44))); f = mix(f, rod, ss(.42, .82, d)); f = mix(f, bla, .85*ss(.40, .52, fbm(q*1.8+9., 3)+.14*(-p.y-p.x))*ss(.18, .42, d)); f = mix(f, vec3(.30,.80,.72), .55*ss(.45,.56,fbm(q*2.1+51., 3))*ss(.2,.4,d)); f = mix(f, vec3(1.,.62,.28), .75*ss(.44,.55,fbm(q*2.4+31.,3))*ss(.25,.5,d));
    e = D*(f*(L*1.1+.10)+vec3(1.,.36,.62)*L2); e += vec3(.62,.76,.90)*.22*exp(-d*d/.020); a = D*(.7+1.6*ss(.44,.62,fbm(p*3.5+4., 3))); }
  else if (sort == 1) { float D = plejad(p, 5), L = 0.; vec3 f = vec3(0.); for (int i = 0; i < 7; i++) { vec3 v = p-S[i].xyz; float k = S[i].w*.034/(.012+dot(v, v)); f += k*mix(vec3(.50,.74,1.), vec3(.20,.40,1.), ss(.05,.5,length(v))); } e = D*(f*.80+vec3(.04,.09,.28)*.35); for (int i = 0; i < 7; i++) { vec3 v = p-S[i].xyz; e += S[i].w*vec3(.30,.50,1.)*.05*exp(-dot(v, v)/.006); } a = D*.35; }
  else { bool st = sort == 2; vec3 q = vrid(p, .22, 2.4); float r, stav, sk, tr = as(q*3.6+float(sort)*7., 5), gr = fbm(q*3.+float(sort)*5., 4);
    if (st) { r = length(p.xz); vec3 b = q-vec3(.05,0.,.02); stav = exp(-pow(b.x/.40, 2.)-pow((b.z+b.x*.15)/.095, 2.)-pow(b.y/.075, 2.)); float v = atan(q.z, q.x), arm = .55*exp(-pow((length(q.xz)-.34-.12*v)/.10, 2.))*ss(-1.2, .4, v)*ss(3.1, 2., v); sk = skiva(p, .09)*(exp(-r*r/.20)*.8+arm)*pow(gr*1.75, 3.)*(.4+1.5*tr); }
    else { vec3 b = q; b.xy = mat2(.82,.57,-.57,.82)*b.xy; r = length(p); stav = exp(-pow(b.x/.42, 2.)-pow(b.y/.16, 2.)-pow(b.z/.34, 2.))*.55; stav *= .4+1.4*gr; sk = exp(-r*r/.16)*.6*pow(gr*1.75, 3.)*(.4+1.5*tr); }
    float kn = 0.; for (int i = 0; i < 7; i++) { vec3 v = q-S[i].xyz; float w = S[i].w; kn += exp(-dot(v, v)/(w*w))*1.; } float kant = ss(1., .7, length(p));
    e = (stav*vec3(1.,.82,.60)*(.35+1.5*tr)*1.1+sk*mix(vec3(.42,.58,1.), vec3(.82,.86,1.), gr)*1.1+kn*pow(tr*1.6, 2.5)*vec3(1.,.26,.46)*3.2)*kant; a = (stav+sk)*ss(.42,.75,tr)*1.6*kant; }
  gl_FragColor = vec4(sqrt(clamp(e/3., 0., 1.)), clamp(a/4., 0., 1.)); }`;
const GA = steg => `#define N ${steg}
precision highp float; precision highp sampler3D; varying vec3 lp; uniform sampler3D k; uniform mat4 inv; uniform float op, ljus, stoft;
float j(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))); }
void main(){ vec3 ro = (inv*vec4(cameraPosition, 1.)).xyz, rd = normalize(lp-ro); float B = dot(ro, rd), D = B*B-dot(ro, ro)+1.; if (D < 0.) discard; D = sqrt(D); float a = max(0., -B-D), b = -B+D; if (b <= a) discard;
  float dt = 2./float(N), t = a+dt*j(gl_FragCoord.xy); vec3 c = vec3(0.), T = vec3(1.);
  for (int i = 0; i < N; i++) { if (t > b) break; vec4 v = textureLod(k, (ro+rd*t)*.5+.5, 0.); c += T*v.rgb*v.rgb*3.*dt; T *= exp(-vec3(.8,1.05,1.35)*v.a*4.*dt*stoft); t += dt; }
  c = 1.-exp(-c*ljus); gl_FragColor = vec4(c*op, (1.-dot(T, vec3(.333)))*op); }`;

export function initMoln({renderer, scene, camera, low}) {
  const NK = low ? 96 : 160, tri = new THREE.PlaneGeometry(2, 2), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), bs = new THREE.Scene(), gs = new THREE.Scene(), M = [], ko = [], sz = new THREE.Vector2(), mm = new THREE.Matrix4();
  const bm = new THREE.ShaderMaterial({depthTest:false, depthWrite:false, uniforms:{lager:{value:0}, sort:{value:0}, S:{value:[...Array(7)].map(() => new THREE.Vector4())}}, vertexShader:'varying vec2 u; void main(){ u = position.xy; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader:BAK}), bq = new THREE.Mesh(tri, bm); bq.frustumCulled = false; bs.add(bq);
  const rt = new THREE.WebGLRenderTarget(4, 4, {depthBuffer:false}), quad = new THREE.Mesh(tri, new THREE.ShaderMaterial({transparent:true, depthTest:false, depthWrite:false, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor, uniforms:{t:{value:rt.texture}}, vertexShader:'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, .9999, 1.); }',
    fragmentShader:'varying vec2 u; uniform sampler2D t; void main(){ vec2 d = 1./vec2(textureSize(t, 0)); vec4 s = texture2D(t, u)*4.; s += (texture2D(t, u+d*vec2(1.,0.))+texture2D(t, u-d*vec2(1.,0.))+texture2D(t, u+d*vec2(0.,1.))+texture2D(t, u-d*vec2(0.,1.)))*2.; s += texture2D(t, u+d)+texture2D(t, u-d)+texture2D(t, u+d*vec2(1.,-1.))+texture2D(t, u+d*vec2(-1.,1.)); gl_FragColor = s/16.; }'}));
  quad.frustumCulled = false; quad.renderOrder = .5; quad.visible = false; scene.add(quad);
  const box = new THREE.BoxGeometry(2, 2, 2), API = {aktiv:true, ms:16, n:0,
    /* sort: 0 Orion, 1 Sjustjärnorna, 2 stora och 3 lilla Magellanska molnet. S = stjärnor [x, y, z, styrka] i molnets mått (-1 till 1) */
    nytt(sort, obj, S, ljus, stoft) { const r3 = new THREE.WebGL3DRenderTarget(NK, NK, NK, {depthBuffer:false}), x = r3.texture; x.minFilter = x.magFilter = THREE.LinearFilter; x.wrapS = x.wrapT = x.wrapR = THREE.ClampToEdgeWrapping; x.generateMipmaps = false;
      const m = new THREE.ShaderMaterial({side:THREE.BackSide, transparent:true, depthTest:false, depthWrite:false, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor, uniforms:{k:{value:x}, inv:{value:new THREE.Matrix4()}, op:{value:0}, ljus:{value:ljus}, stoft:{value:stoft}}, vertexShader:'varying vec3 lp; void main(){ lp = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader:GA(low ? 36 : 48)}), q = new THREE.Mesh(box, m);
      q.frustumCulled = false; q.matrixAutoUpdate = false; q.visible = false; gs.add(q); const v = {q, obj, op:0, in:0, klar:false}; M.push(v); ko.push({v, r3, sort, S:S || [], z:0}); return v; },
    /* räknar ut några skivor av nästa moln per bild, så att inget hackar */
    baka(n) { while (n-- > 0 && ko.length) { const b = ko[0]; bm.uniforms.sort.value = b.sort; bm.uniforms.S.value.forEach((w, i) => b.S[i] ? w.set(...b.S[i]) : w.set(9, 9, 9, .001)); bm.uniforms.lager.value = (b.z+.5)/NK*2-1; renderer.setRenderTarget(b.r3, b.z); renderer.render(bs, oc); if (++b.z >= NK) { b.v.klar = true; ko.shift(); } } renderer.setRenderTarget(null); },
    rita(dt, skarpa) { if (ko.length && API.aktiv) API.baka(low ? 3 : 5); let n = 0; for (const v of M) { v.in += ((v.klar ? 1 : 0)-v.in)*Math.min(1, dt*4); v.q.visible = API.aktiv && v.klar && v.op > .005; if (v.q.visible) n++; } quad.visible = n > 0; if (!n) { API.n = 0; return; }
      // orkar datorn inte: gå tillbaka till de platta bilderna
      API.ms += (Math.min(200, dt*1000)-API.ms)*.05; if (++API.n > 150 && skarpa <= .26 && API.ms > 55) { API.aktiv = false; quad.visible = false; return; }
      renderer.getDrawingBufferSize(sz); const s = Math.min(low ? .5 : .36, skarpa*.62), w = Math.max(4, Math.round(sz.x*s)), h = Math.max(4, Math.round(sz.y*s)); if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
      camera.updateMatrixWorld(); for (const v of M) if (v.q.visible) { v.obj.updateWorldMatrix(true, false); v.q.matrix.copy(v.obj.matrixWorld); v.q.matrixWorld.copy(v.obj.matrixWorld); v.q.material.uniforms.inv.value.copy(mm.copy(v.obj.matrixWorld).invert()); v.q.material.uniforms.op.value = v.op*v.in; }
      const f = renderer.getClearAlpha(); renderer.setClearAlpha(0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(gs, camera); renderer.setRenderTarget(null); renderer.setClearAlpha(f); }};
  return API;
}
