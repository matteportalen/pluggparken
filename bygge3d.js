/* Delad byggsats för små 3D-hus och saker: allt i en grupp blir en enda geometri med färger. Används av sammaplats och kommunen. Kräver importmap för three.
   by(b=>{b.kub(färg,x,y,z,bredd,höjd,djup,vridning);b.cyl(…);b.kon(…);b.tak(…)}).klar() ger en geometri till MeshStandardMaterial({vertexColors:true}) */
import*as T from'three';
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
export const kub=new T.BoxGeometry(1,1,1).toNonIndexed();const F={};
export class Bygge{constructor(){this.g=[]}
  l(geo,f,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){const g=(geo.index?geo.toNonIndexed():geo.clone());g.deleteAttribute("uv");g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz)));const c=F[f]||(F[f]=new T.Color(f)),n=g.attributes.position.count,k=new Float32Array(n*3);for(let i=0;i<n;i++)k.set([c.r,c.g,c.b],i*3);g.setAttribute("color",new T.BufferAttribute(k,3));this.g.push(g);return this}
  kub(f,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0){return this.l(kub,f,x,y+sy/2,z,sx,sy,sz,rx,ry,rz)}
  cyl(f,x,y,z,r1,r2,h,n=8,ry=0){return this.l(new T.CylinderGeometry(r1,r2,h,n),f,x,y+h/2,z,1,1,1,0,ry)}
  kon(f,x,y,z,r,h,n=8,ry=0){return this.l(new T.ConeGeometry(r,h,n),f,x,y+h/2,z,1,1,1,0,ry)}
  /* sadeltak: längd längs x */
  tak(f,x,y,z,l,h,d,ry=0,g){const s=new T.Shape([new T.Vector2(-d/2,0),new T.Vector2(d/2,0),new T.Vector2(0,h)]),e=new T.ExtrudeGeometry(s,{depth:l,bevelEnabled:false});e.rotateY(Math.PI/2);e.translate(-l/2,0,0);return this.l(e,f,x,y,z,1,1,1,0,ry)}
  in(b,x,y,z,ry=0,s=1){const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(s,s,s));for(const g of b.g){const q=g.clone();q.applyMatrix4(m);this.g.push(q)}return this}
  klar(){const g=mergeGeometries(this.g);g.computeVertexNormals();return g}}
export const by=f=>{const b=new Bygge;f(b);return b};
