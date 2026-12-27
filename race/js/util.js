import * as THREE from 'three';
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
export const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export function RNG(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hs=(x,y,z=0)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function noise3(x,y,z=0){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 const L=(a,b,t)=>a+(b-a)*t;
 return L(L(L(hs(i,j,k),hs(i+1,j,k),u),L(hs(i,j+1,k),hs(i+1,j+1,k),u),v),w?L(L(hs(i,j,k+1),hs(i+1,j,k+1),u),L(hs(i,j+1,k+1),hs(i+1,j+1,k+1),u),v):0,w)}
export function fbm(x,y,z=0,o=4){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*noise3(x,y,z);n+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+3.7;z=z?z*2.03+9.2:0}return s/n}

/* Collects geometry per material name, then emits one mesh per material. */
export class Batch{
 constructor(){this.g={};this.m=new THREE.Matrix4();this.v=new THREE.Vector3();this.n=new THREE.Vector3();this.nm=new THREE.Matrix3();this.c=new THREE.Color()}
 at(m){this.m.copy(m);this.nm.getNormalMatrix(m);return this}
 _b(k){return this.g[k]||(this.g[k]={p:[],n:[],u:[],c:[],i:[]})}
 _v(b,x,y,z,nx,ny,nz,u,v,c){const a=this.v.set(x,y,z).applyMatrix4(this.m),n=this.n.set(nx,ny,nz).applyMatrix3(this.nm).normalize();b.p.push(a.x,a.y,a.z);b.n.push(n.x,n.y,n.z);b.u.push(u,v);b.c.push(c.r,c.g,c.b)}
 box(k,cx,cy,cz,sx,sy,sz,col=0xffffff,tile=1){const b=this._b(k),c=this.c.set(col);const X=sx/2,Y=sy/2,Z=sz/2,t=1/tile;
  const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  for(const[a,e,f]of F){const o=b.p.length/3;
   for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let x,y,z,u,v;
    if(a){x=a*X;y=q*Y;z=-a*p*Z;u=(cz+z)*t;v=(cy+y)*t}else if(e){y=e*Y;x=p*X;z=-e*q*Z;u=(cx+x)*t;v=(cz+z)*t}else{z=f*Z;x=f*p*X;y=q*Y;u=(cx+x)*t;v=(cy+y)*t}
    this._v(b,cx+x,cy+y,cz+z,a,e,f,u,v,c)}
   b.i.push(o,o+1,o+2,o,o+2,o+3)}return this}
 /* sign quad facing -Z, uv rect r=[u0,v0,u1,v1] */
 sign(k,cx,cy,cz,w,h,r,col=0xffffff){const b=this._b(k),c=this.c.set(col),o=b.p.length/3;
  for(const[p,q]of[[0,0],[1,0],[1,1],[0,1]])this._v(b,cx+w/2-p*w,cy-h/2+q*h,cz,0,0,-1,r[0]+(r[2]-r[0])*p,r[1]+(r[3]-r[1])*q,c);
  b.i.push(o,o+1,o+2,o,o+2,o+3);return this}
 geo(k,g,mat,col=0xffffff,tile=1,keepUV=false){const b=this._b(k),c=this.c.set(col).clone(),o=b.p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;
  const nm=mat?new THREE.Matrix3().getNormalMatrix(mat):null,p=new THREE.Vector3(),n=new THREE.Vector3(),t=1/tile;
  for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i);n.fromBufferAttribute(N,i);if(mat){p.applyMatrix4(mat);n.applyMatrix3(nm).normalize()}
   let u,v;const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);if(keepUV){u=U.getX(i);v=U.getY(i)}else if(ax>ay&&ax>az){u=p.z*t;v=p.y*t}else if(ay>az){u=p.x*t;v=p.z*t}else{u=p.x*t;v=p.y*t}
   this._v(b,p.x,p.y,p.z,n.x,n.y,n.z,u,v,c)}
  if(g.index)for(let i=0;i<g.index.count;i++)b.i.push(o+g.index.getX(i));else for(let i=0;i<P.count;i++)b.i.push(o+i);return this}
 pipe(k,a,e,r,col=0xffffff,seg=8,r2=r){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...e),d=B.clone().sub(A),l=d.length();
  const g=new THREE.CylinderGeometry(r2,r,l,seg,1),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  this.geo(k,g,new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),q,new THREE.Vector3(1,1,1)),col);
  return this}
 path(k,pts,r,col,seg=8){for(let i=0;i<pts.length-1;i++)this.pipe(k,pts[i],pts[i+1],r,col,seg);for(let i=0;i<pts.length;i++)this.ball(k,pts[i],r*1.03,col,6);return this}
 ball(k,p,r,col=0xffffff,s=10){return this.geo(k,new THREE.SphereGeometry(r,s,Math.max(4,s*.7|0)),new THREE.Matrix4().makeTranslation(...p),col)}
 geometry(k){const b=this.g[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setIndex(b.i);return g}
 build(mats,o={}){const G=new THREE.Group();for(const k in this.g){const m=new THREE.Mesh(this.geometry(k),mats[k]);if(!mats[k])throw Error('mat '+k);m.name=k;m.castShadow=!(o.noCast||[]).includes(k);m.receiveShadow=true;G.add(m)}return G}
}
export const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
export const arNum=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
