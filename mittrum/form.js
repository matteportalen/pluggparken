/* Mitt rum: former i kod. Form samlar delar till en geometri med färger och mjuka normaler (bygge3d.js ger kantiga ytor). */
import*as T from"three";
import{mergeGeometries}from"three/addons/utils/BufferGeometryUtils.js";
import{Bygge}from"../bygge3d.js?v=1";
export{T};
export const M=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide});
export const BLANK=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.12,side:T.DoubleSide});
export const METALL=new T.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.65,side:T.DoubleSide});
export const GLAS=new T.MeshStandardMaterial({color:"#cfeaff",transparent:true,opacity:.28,roughness:.05,depthWrite:false});
export const LYS=new T.MeshBasicMaterial({vertexColors:true});
const V3=(a)=>new T.Vector3(...a),KL=new Map();
const klot=(a,c)=>{const k=a+"_"+c;if(!KL.has(k))KL.set(k,new T.SphereGeometry(1,a,c));return KL.get(k)};
/* rundad låda: hörnen dras in mot en mindre låda */
function rundlada(w,h,d,r){r=Math.min(r,w/2,h/2,d/2);const g=new T.BoxGeometry(w,h,d,4,4,4),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3,i0=new T.Vector3;
  const kor=(x,s)=>{const u=x/s*4;/* -2..2 */return u<=-2?-s/2:u>=2?s/2:Math.abs(u)<.5?0:Math.sign(u)*(s/2-r*.42)};
  for(let i=0;i<p.count;i++){v.set(kor(p.getX(i),w),kor(p.getY(i),h),kor(p.getZ(i),d));i0.set(T.MathUtils.clamp(v.x,-w/2+r,w/2-r),T.MathUtils.clamp(v.y,-h/2+r,h/2-r),T.MathUtils.clamp(v.z,-d/2+r,d/2-r));v.sub(i0);if(v.lengthSq()<1e-9)v.set(n.getX(i),n.getY(i),n.getZ(i));v.normalize();n.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,i0.x+v.x*r,i0.y+v.y*r,i0.z+v.z*r)}return g}
export class Form extends Bygge{
  klar(){return mergeGeometries(this.g)}
  /* rundad låda, y är undersidan */
  r(f,x,y,z,w,h,d,r=.06,ry=0,rx=0,rz=0){return this.l(rundlada(w,h,d,r),f,x,y+h/2,z,1,1,1,rx,ry,rz)}
  /* ellipsoid med mitten i x,y,z */
  k(f,x,y,z,a,b=a,c=a,rx=0,ry=0,rz=0,n=20){return this.l(klot(n,Math.round(n*.7)),f,x,y,z,a,b,c,rx,ry,rz)}
  /* rör genom punkter */
  ror(f,pt,r=.03,n=20,k=8){return this.l(new T.TubeGeometry(new T.CatmullRomCurve3(pt.map(V3)),n,r,k),f)}
  ring(f,x,y,z,r,t,rx=0,ry=0,rz=0,b=6.2832,sx=1,sy=1){return this.l(new T.TorusGeometry(r,t,8,32,b),f,x,y,z,sx,sy,1,rx,ry,rz)}
  /* svarvad form: [[radie,höjd],...] */
  sv(f,x,y,z,pt,n=24,sx=1,sz=1){return this.l(new T.LatheGeometry(pt.map(p=>new T.Vector2(p[0],p[1])),n),f,x,y,z,sx,1,sz)}
  /* platt figur med tjocklek */
  pl(f,pt,t,x=0,y=0,z=0,s=1,rx=0,ry=0,rz=0){const q=new T.Shape(pt.map(p=>new T.Vector2(p[0],p[1])));return this.l(new T.ExtrudeGeometry(q,{depth:t,bevelEnabled:false,curveSegments:6}),f,x,y,z,s,s,1,rx,ry,rz)}
  tom(){return!this.g.length}}
export const form=f=>{const b=new Form;f(b);return b};
export const mesh=(b,m=M,skugga=true)=>{const o=new T.Mesh(b.klar(),m);o.castShadow=skugga;o.receiveShadow=skugga&&m!==LYS;return o};
export const stjarna=(R,r,n=5)=>Array.from({length:n*2},(_,i)=>{const a=i/n*Math.PI+Math.PI/2,q=i%2?r:R;return[Math.cos(a)*q,Math.sin(a)*q]});
export const hjarta=s=>Array.from({length:28},(_,i)=>{const t=i/28*6.2832;return[16*Math.sin(t)**3*s/16,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*s/16]});
