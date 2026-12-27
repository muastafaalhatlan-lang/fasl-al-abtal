import * as THREE from 'three';
import{clamp,lerp,sm,fbm,noise3}from'./util.js';
/* Two circuits share this module: setMap(id) rebuilds every table below (importers see the live values). */
export const HALF=8, SIDE=13;
export const MAPS=[{name:'مدرسة طارق بن زياد',place:'مدرسة طارق بن زياد'},{name:'كورنيش الدمام',place:'كورنيش الدمام'}];
export let MAP=0,L,N,DS,X,Z,TX,TZ,Y,K,C,W,BR,START,SCHOOL;
const PTS=[[[-240,0],[-80,0],[80,0],[225,-4],[330,-55],[395,-150],[455,-255],[478,-365],[405,-455],[290,-470],[180,-420],[70,-372],[-50,-392],[-160,-440],[-285,-430],[-365,-345],[-352,-225],[-392,-115],[-340,-24]],
[[-260,4],[-90,0],[80,2],[230,-4],[335,-50],[385,-140],[392,-250],[350,-350],[262,-420],[150,-440],[40,-400],[-50,-330],[-150,-290],[-260,-285],[-355,-235],[-400,-140],[-358,-40]]];
export const LAKE={x:425,z:-203,r:Math.atan2(60,-105)};
export const PIER=[92,-78];
const cityA=(x,z)=>Math.max(sm(285,235,x)*sm(-175,-125,z),sm(-235,-275,x)*sm(-290,-240,z));
/* corniche: metres inland from the waterline (negative = sea) */
export function landF(x,z){const n=(noise3(x*.018+3,z*.018+7)-.5)*20;return Math.max(z+48+n,-338-x+n+sm(-200,-330,z)*-60,108-Math.hypot(x-200,z+425)+n*.6,30-Math.hypot(x-PIER[0],z-PIER[1]))}
export const cityF=(x,z)=>MAP?sm(-34,-20,z):cityA(x,z);
export function lakeF(x,z){if(MAP)return 1;const dx=x-LAKE.x,dz=z-LAKE.z,c=Math.sin(LAKE.r),s=Math.cos(LAKE.r);const al=dx*c+dz*s,ac=dx*s-dz*c;return Math.hypot(al/68,ac/98)-1+(noise3(x*.035+9,z*.035+4)-.5)*.34}
const md=i=>((i%N)+N)%N;
export const BX=[-760,860,-900,420];const G=12,gw=Math.ceil((BX[1]-BX[0])/G),gh=Math.ceil((BX[3]-BX[2])/G),grid=new Uint16Array(gw*gh);
export function setMap(id){MAP=id;const cv=new THREE.CatmullRomCurve3(PTS[id].map(p=>new THREE.Vector3(p[0],0,p[1])),true,'centripetal');cv.arcLengthDivisions=3000;L=cv.getLength();N=Math.round(L/2);DS=L/N;START=id?330:338;SCHOOL=300;const pts=cv.getSpacedPoints(N),F=()=>new Float32Array(N);[X,Z,TX,TZ,Y,K,C,W,BR]=[F(),F(),F(),F(),F(),F(),F(),F(),F()];
 for(let i=0;i<N;i++){X[i]=pts[i].x;Z[i]=pts[i].z}
 for(let i=0;i<N;i++){const a=md(i-1),b=md(i+1),dx=X[b]-X[a],dz=Z[b]-Z[a],l=Math.hypot(dx,dz);TX[i]=dx/l;TZ[i]=dz/l;C[i]=id?1:cityA(X[i],Z[i]);W[i]=lakeF(X[i],Z[i]);BR[i]=id&&landF(X[i],Z[i])<9?1:0}
 const t=F();for(let i=0;i<N;i++){const a=md(i-3),b=md(i+3);let d=Math.atan2(TZ[b],TX[b])-Math.atan2(TZ[a],TX[a]);d=Math.atan2(Math.sin(d),Math.cos(d));K[i]=d/(6*DS);
  const s=i*DS;t[i]=id?lerp(3.6,1.3,sm(2,34,landF(X[i],Z[i]))):lerp(-.28,1.3+(1-C[i])*sm(-0.0,.5,W[i])*(1.1*Math.sin(s*.035)+.8*Math.sin(s*.013+1)+1.2),sm(-.28,.16,W[i]))}
 const w=id?7:4;for(let i=0;i<N;i++){let s=0;for(let k=-w;k<=w;k++)s+=t[md(i+k)];Y[i]=s/(2*w+1)}
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const x=BX[0]+(i+.5)*G,z=BX[2]+(j+.5)*G;let b=1e9,k=0;for(let n=0;n<N;n+=3){const d=(X[n]-x)**2+(Z[n]-z)**2;if(d<b){b=d;k=n}}grid[j*gw+i]=k}}
export function at(s,o={}){let f=((s/DS)%N+N)%N;const i=Math.floor(f)%N,j=(i+1)%N;f-=Math.floor(f);o.x=lerp(X[i],X[j],f);o.y=lerp(Y[i],Y[j],f);o.z=lerp(Z[i],Z[j],f);let a=lerp(TX[i],TX[j],f),b=lerp(TZ[i],TZ[j],f),l=Math.hypot(a,b);o.tx=a/l;o.tz=b/l;o.k=lerp(K[i],K[j],f);o.c=lerp(C[i],C[j],f);o.w=lerp(W[i],W[j],f);o.b=BR[i];return o}
const R={s:0,d:0,dist:0,y:0,c:0,w:0,i:0};
export function near(x,z,o=R){const i=clamp(Math.floor((x-BX[0])/G),0,gw-1),j=clamp(Math.floor((z-BX[2])/G),0,gh-1);let k=grid[j*gw+i],b=1e18,q=k;for(let n=-9;n<=9;n++){const m=md(k+n),d=(X[m]-x)**2+(Z[m]-z)**2;if(d<b){b=d;q=m}}
 const dx=x-X[q],dz=z-Z[q];let al=dx*TX[q]+dz*TZ[q];al=clamp(al,-DS,DS);const side=-dx*TZ[q]+dz*TX[q];o.i=q;o.s=((q*DS+al)%L+L)%L;o.d=side;o.dist=Math.max(Math.abs(side),Math.sqrt(b)-DS*.6);const j2=md(q+(al>0?1:-1)),t=Math.abs(al)/DS;o.y=lerp(Y[q],Y[j2],t);o.c=C[q];o.w=W[q];o.b=BR[q];return o}
const n0={};
/* corniche ground: flat city, beach slope, sea bed, embankment up to the bridge ends */
function H2(x,z){const n=near(x,z,n0),l=landF(x,z);let h=l>0?lerp(-.15,1.22,sm(0,13,l)):lerp(-.15,-3.4,sm(0,34,-l));if(l>0)h+=(fbm(x*.12,z*.12,0,3)-.5)*.35*sm(-20,-40,z);if(!n.b)h=lerp(Math.max(h,n.y-.03),h,sm(13,30,n.dist));return h}
/* ground height with layered noise dunes, lake basin, flat city lots */
export function H(x,z){if(MAP)return H2(x,z);const n=near(x,z,n0),a=n.dist,c=cityF(x,z);
 const rid=1-Math.abs(2*fbm(x*.011+3,z*.017+8,0,4)-1);let dune=1.2+(1-c)*(rid*rid*8+fbm(x*.05,z*.05,0,3)*1.6-1.2);
 const far=Math.max(0,Math.hypot(x-60,z+220)-560);dune+=far*.035*(.4+fbm(x*.006,z*.006,0,3));
 const near0=n.y-.03+(1-c)*(fbm(x*.16,z*.16,0,3)-.42)*1.1*sm(8.5,15,a);
 let h=lerp(near0,dune,sm(12,74,a));const f=lakeF(x,z);
 if(f<.3){const bed=lerp(-.3,-1.5,sm(9,24,a))*lerp(.55,1,sm(0,-.5,f))+(fbm(x*.22,z*.22,0,3)-.5)*.35*sm(9,16,a);h=lerp(Math.min(h,2.4),bed,sm(.16,-.2,f));}
 return h}
export function ground(x,z,o){const n=near(x,z,o),a=Math.abs(n.d);if(a<HALF||n.b)return n.y;if(n.c>.5&&n.w>.2&&a<SIDE)return n.y+.17*sm(HALF,HALF+.35,a);return lerp(n.y,H(x,z),sm(HALF,HALF+1.5,a))}
export const limit=n=>n.w<.12?10:n.c>.4?8.9:n.c>.05?10:16;
/* frame at (s): X=tangent, Z=right. flip => other side. d>0 always away from road */
export function frame(s,flip,y0){const p=at(s),k=flip?-1:1;return new THREE.Matrix4().makeBasis(new THREE.Vector3(p.tx*k,0,p.tz*k),new THREE.Vector3(0,1,0),new THREE.Vector3(-p.tz*k,0,p.tx*k)).setPosition(p.x,y0??p.y,p.z)}
/* faces oncoming drivers: -Z looks back down the road */
export function facing(s){const p=at(s);return new THREE.Matrix4().makeBasis(new THREE.Vector3(p.tz,0,-p.tx),new THREE.Vector3(0,1,0),new THREE.Vector3(p.tx,0,p.tz)).setPosition(p.x,p.y,p.z)}
setMap(0);
