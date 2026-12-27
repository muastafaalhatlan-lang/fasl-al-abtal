import * as THREE from 'three';import{mergeVertices}from'three/addons/utils/BufferGeometryUtils.js';
import{Batch,M4,RNG,clamp,lerp,sm,fbm,noise3}from'./util.js';import*as T from'./track.js';import{flagMat,patch,skyMat}from'./materials.js';import{offroad}from'./cars.js';
export function crateTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=RNG(8);for(let i=0;i<5;i++){x.fillStyle=`hsl(29,${46+r()*10}%,${38+r()*11}%)`;x.fillRect(0,i*51.2,256,50);x.strokeStyle='rgba(60,30,8,.35)';for(let k=0;k<7;k++){x.lineWidth=1+r()*1.6;const y=i*51.2+5+r()*40;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(80,y+r()*10-5,170,y+r()*10-5,256,y);x.stroke()}x.fillStyle='#2a1405';x.fillRect(0,i*51.2+49,256,3)}
 x.fillStyle='#7a4a1c';for(const a of[[0,0,256,30],[0,226,256,30],[0,0,30,256],[226,0,30,256]])x.fillRect(...a);x.strokeStyle='#2a1405';x.lineWidth=3;x.strokeRect(30,30,196,196);x.strokeRect(1.5,1.5,253,253);x.fillStyle='#d8d2c4';for(const a of[15,128,241])for(const b of[15,241]){x.beginPath();x.arc(a,b,4.5,0,7);x.arc(b,a,4.5,0,7);x.fill()}
 x.textAlign='center';x.textBaseline='middle';x.font='400 200px Lalezar';x.lineWidth=16;x.lineJoin='round';x.strokeStyle='#2a1405';x.strokeText('؟',128,140);x.fillStyle='#ffc23d';x.fillText('؟',128,140);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
import{L,DS,N,HALF,SIDE,at,frame,facing,H,near,lakeF,cityF,START,SCHOOL}from'./track.js';
/* ---------- sign atlas ---------- */
export function makeAtlas(){
 const c=document.createElement('canvas');c.width=2048;c.height=3072;const x=c.getContext('2d');x.fillStyle='#777';x.fillRect(0,0,2048,3072);let sx=0,sy=0,rh=0;const S={};
 const add=(k,w,h,f)=>{if(sx+w>2048){sx=0;sy+=rh+6;rh=0}x.save();x.beginPath();x.rect(sx,sy,w,h);x.clip();x.translate(sx,sy);x.direction='rtl';x.textAlign='center';x.textBaseline='middle';f(w,h);x.restore();S[k]=[(sx+2)/2048,1-(sy+h-2)/3072,(sx+w-2)/2048,1-(sy+2)/3072];sx+=w+6;rh=Math.max(rh,h)};
 const t=(s,px,py,sz,col='#fff',f='800',fam='Tajawal',mw)=>{x.fillStyle=col;x.font=`${f} ${sz}px ${fam}, sans-serif`;x.fillText(s,px,py,mw)};
 const hw=(k,rows)=>add(k,660,330,(w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#0b5a35';x.beginPath();x.roundRect(8,8,w-16,h-16,22);x.fill();x.lineWidth=5;x.strokeStyle='#fff';x.beginPath();x.roundRect(18,18,w-36,h-36,16);x.stroke();
  rows.forEach(([a,e,ar,km],i)=>{const n=rows.length,y=h/2+(i-(n-1)/2)*(n>1?142:0);t(a,w*.56,y-24,n>1?62:86,'#fff','800','Tajawal',w*.6);x.direction='ltr';t(e,w*.56,y+(n>1?32:50),n>1?33:46,'#fff','700','Tajawal, Arial',w*.6);x.direction='rtl';t(ar,84,y,86,'#fff','700','Arial');if(km)t(km,w-70,y,40,'#ffd75a','800')})});
 hw('g1',[['الخبر','Al Khobar','↑','٢٠'],['الظهران','Dhahran','↗','١٦']]);hw('g2',[['الكورنيش','Corniche','↖'],['القطيف','Al Qatif','↑','٢٦']]);
 hw('g3',[['الدمام','Dammam','↑','٤']]);hw('g4',[['حي العدامة','Al Adamah','↗'],['وسط المدينة','City Center','↑']]);hw('g5',[['الجبيل','Al Jubail','↑','٩٠'],['الرياض','Riyadh','↖','٤٠٠']]);
 hw('g6',[['الدمام','Dammam','↑'],['حي العدامة','Al Adamah','↗']]);
 add('school',1500,360,(w,h)=>{const k=w*.755;x.fillStyle='#3f9a98';x.fillRect(0,0,k,h);x.fillStyle='#c9dcde';x.fillRect(k,0,w-k,h);x.globalAlpha=.10;for(let i=0;i<70;i++){x.fillStyle=i%2?'#fff':'#0a3b40';x.fillRect(Math.random()*w,0,2+Math.random()*9,h)}x.globalAlpha=1;
  t('وزارة التعليم',k+(w-k)/2,h*.44,58,'#2c7f78');x.direction='ltr';t('Ministry of Education',k+(w-k)/2,h*.60,27,'#5b9b97','700','Tajawal, Arial');x.direction='rtl';x.textAlign='right';t('المملكة العربية السعودية',k-26,42,40);t('الإدارة العامة للتعليم بالمنطقة الشرقية',k-26,104,40);t('مدرسة طارق بن زياد الإبتدائية بالدمام',k-26,204,72,'#fff','900','Tajawal',k-50);t('تأسست سنة ١٣٩٩هـ',k-26,316,32);x.textAlign='left';t('بنين',30,304,58);x.textAlign='center'});
 add('mural',480,430,(w,h)=>{x.fillStyle='#1f7a3d';x.fillRect(0,0,w,h);x.fillStyle='#241a18';x.fillRect(0,0,w*.5,h-26);for(let i=0;i<9;i++)for(let j=0;j<5;j++){x.fillStyle=(i+j)%2?'#7d2f2a':'#3a2b52';x.beginPath();x.moveTo(j*50+24,i*46+4);x.lineTo(j*50+44,i*46+24);x.lineTo(j*50+24,i*46+44);x.lineTo(j*50+4,i*46+24);x.fill()}x.fillStyle='#d8b079';for(const[a,b,s]of[[70,330,1.2],[165,350,.95]]){x.beginPath();x.ellipse(a,b,42*s,50*s,0,0,7);x.fill();x.fillRect(a-14*s,b-76*s,28*s,40*s);x.fillRect(a-22*s,b-82*s,44*s,12*s)}t('مدرستنا',w*.75,100,62,'#fff','400','Lalezar');t('فخرنا',w*.75,168,62,'#fff','400','Lalezar');for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#e2a35c':'#2a1a12';x.fillRect(w*.58+i*40,h*.55+j*40,40,40)}});
 add('hood',420,170,(w,h)=>{x.fillStyle='#14438f';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=7;x.strokeRect(10,10,w-20,h-20);t('حي العدامة',w/2,66,72);x.direction='ltr';t('Al Adamah Dist.',w/2,126,42,'#fff','700','Tajawal, Arial')});
 add('start',1500,300,(w,h)=>{x.fillStyle='#0d6f6b';x.fillRect(0,0,w,h);for(let i=0;i<w/25;i++)for(const y of[0,h-25]){x.fillStyle=(i+(y?1:0))%2?'#fff':'#15110d';x.fillRect(i*25,y,25,25)}t('مدرسة طارق بن زياد الابتدائية',w/2,h*.42,128,'#fff','400','Lalezar',w-80);t('حي العدامة  •  سباق الدمام',w/2,h*.76,56,'#ffd75a')});
 add('start2',1500,300,(w,h)=>{x.fillStyle='#13233f';x.fillRect(0,0,w,h);for(let i=0;i<w/25;i++)for(const y of[0,h-25]){x.fillStyle=(i+(y?1:0))%2?'#fff':'#0a0d16';x.fillRect(i*25,y,25,25)}t('كورنيش الدمام',w/2,h*.44,150,'#8ff0ff','400','Lalezar',w-80);t('سباق الدمام',w/2,h*.78,54,'#ffc23d')});
 add('sch',660,330,(w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#14438f';x.beginPath();x.roundRect(8,8,w-16,h-16,22);x.fill();t('مدرسة',w*.56,72,70,'#ffd75a');t('طارق بن زياد',w*.56,164,92,'#fff','900','Tajawal',w*.7);x.direction='ltr';t('Tariq Bin Ziyad School',w*.56,256,38,'#fff','700','Tajawal, Arial',w*.7);x.direction='rtl';t('↗',88,165,120,'#fff','700','Arial')});
 const tri=(k,f)=>add(k,220,220,(w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#fff';x.fillRect(0,0,w,h);x.beginPath();x.moveTo(w/2,12);x.lineTo(w-8,h-18);x.lineTo(8,h-18);x.closePath();x.fillStyle='#fff';x.fill();x.lineWidth=20;x.lineJoin='round';x.strokeStyle='#c8161d';x.stroke();f(w,h)});
 tri('kids',(w,h)=>{x.fillStyle='#111';for(const[px,s]of[[88,1],[132,.8]]){x.beginPath();x.arc(px,96+(1-s)*50,12*s,0,7);x.fill();x.lineWidth=13*s;x.lineCap='round';x.strokeStyle='#111';x.beginPath();x.moveTo(px,116+(1-s)*50);x.lineTo(px,146);x.lineTo(px-14*s,180);x.moveTo(px,146);x.lineTo(px+14*s,180);x.moveTo(px-20*s,136);x.lineTo(px+20*s,128);x.stroke()}});
 tri('hump',(w,h)=>{x.fillStyle='#111';x.fillRect(52,162,116,11);x.beginPath();x.arc(110,164,42,Math.PI,0);x.fill()});
 add('zs',420,96,(w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.lineWidth=7;x.strokeStyle='#111';x.strokeRect(6,6,w-12,h-12);t('منطقة مدارس',w/2,h/2+6,62,'#111')});
 add('park',220,300,(w,h)=>{x.fillStyle='#0f5fae';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=7;x.strokeRect(9,9,w-18,h-18);t('P',w/2,118,170,'#fff','900','Arial');t('مواقف',w/2,240,56)});
 add('stop',220,220,(w,h)=>{x.fillStyle='#777';x.fillRect(0,0,w,h);x.beginPath();for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;x.lineTo(110+Math.cos(a)*108,110+Math.sin(a)*108)}x.fillStyle='#c3151c';x.fill();t('قف',110,86,86);t('STOP',110,156,44,'#fff','800','Arial')});
 add('sp',220,220,(w,h)=>{x.fillStyle='#ddd';x.fillRect(0,0,w,h);x.beginPath();x.arc(w/2,h/2,96,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=24;x.strokeStyle='#c8161d';x.stroke();t('٦٠',w/2,h/2+8,104,'#111','900')});
 const shops=[['بقالة العدامة','#0c7a3b'],['مخبز الشرقية','#8a3a12'],['صيدلية الحي','#11508f'],['مكتبة القلم','#6b1f5c'],['بوفيه الكورنيش','#a11616'],['مغسلة الواحة','#0d6e7d'],['حلويات الخليج','#a3631a'],['عسل وتمور','#5a3d12']];
 shops.forEach(([n,col],i)=>add('s'+i,500,120,(w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(0,0,w,14);t(n,w/2,h/2+8,76,'#fff',i%2?'800':'400',i%2?'Tajawal':'Lalezar')}));
 add('bus',500,120,(w,h)=>{x.fillStyle='#e7a50f';x.fillRect(0,0,w,h);t('نقل مدرسي',w/2,h/2+8,80,'#111','900')});
 add('zone',480,300,(w,h)=>{x.fillStyle='#e9e4d6';x.fillRect(0,0,w,h);t('مدرسة',w/2,h/2+10,190,'#333','900')});
 add('w',30,30,(w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h)});
 if(sy+rh>3072)console.error('atlas overflow',sy+rh);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;return{tex:tx,S}}
export function saudiFlag(){const c=document.createElement('canvas');c.width=768;c.height=512;const x=c.getContext('2d');x.fillStyle='#00682f';x.fillRect(0,0,768,512);x.fillStyle='#fff';x.strokeStyle='#fff';x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.font='700 104px Amiri, serif';x.fillText('لا إله إلا الله',384,120,560);x.fillText('محمد رسول الله',384,238,560);
 x.lineWidth=13;x.lineCap='round';x.beginPath();x.moveTo(176,392);x.quadraticCurveTo(380,412,566,392);x.stroke();x.beginPath();x.moveTo(150,384);x.lineTo(182,386);x.lineTo(182,399);x.closePath();x.fill();x.lineWidth=11;x.beginPath();x.moveTo(556,362);x.lineTo(560,420);x.stroke();x.lineWidth=15;x.beginPath();x.moveTo(566,392);x.lineTo(606,388);x.quadraticCurveTo(622,384,618,366);x.stroke();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
/* ---------- ground ---------- */
export function ribbon(ds,s0,s1,hf,mat,o={}){const n=Math.round((s1-s0)/DS),w=ds.length,p=[],nn=[],r=[],t=[],c=[],ix=[],q={};
 const pos=(i,d)=>{at(s0+i*DS,q);const x=q.x-q.tz*d,z=q.z+q.tx*d;return[x,hf(x,z,q,d),z,q.tx,q.tz,q.c,q.w]};
 for(let i=0;i<=n;i++)for(let j=0;j<w;j++){const a=pos(i,ds[j]);p.push(a[0],a[1],a[2]);r.push(ds[j],s0+i*DS,a[5],a[6]);t.push(a[3],a[4]);c.push(a[5]*(Math.abs(ds[j])<60?1:0),1,0);if(i<n&&j<w-1){const k=i*w+j;ix.push(k,k+1,k+w,k+1,k+w+1,k+w)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aR',new THREE.Float32BufferAttribute(r,4));g.setAttribute('aT',new THREE.Float32BufferAttribute(t,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);
 // consistent upward winding
 {const a=new THREE.Vector3(...p.slice(0,3)),b=new THREE.Vector3(...p.slice(3,6)),e=new THREE.Vector3(...p.slice(w*3,w*3+3));if(b.sub(a).cross(e.sub(a)).y<0)for(let i=0;i<ix.length;i+=3){const k=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=k}g.setIndex(ix)}
 g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;return m}
/* instances split into 150 m cells so off-screen cells are culled */
let cells=[];
export function resetCells(){cells=[]}resetCells.get=()=>cells;
export function inst(scene,g,mat,ms,o={}){const G=new Map();for(const m of ms){const k=Math.floor(m.elements[12]/150)+','+Math.floor(m.elements[14]/150);(G.get(k)||G.set(k,[]).get(k)).push(m)}
 for(const a of G.values()){const m=new THREE.InstancedMesh(g,mat,a.length);a.forEach((x,i)=>m.setMatrixAt(i,x));m.castShadow=o.cast!==false;m.receiveShadow=!!o.recv;m.computeBoundingSphere();scene.add(m);cells.push({m,c:m.boundingSphere.center,r:m.boundingSphere.radius+(o.far||1e4)})}}
export function palmKit(M,q){const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');x.lineCap='round';for(let i=0;i<88;i++){const y=506-i*5.65,t=i/88,l=(t<.12?t/.12:1)*(1-t*.62)*60+3;for(const e of[1,-1]){x.strokeStyle=`hsl(${66+Math.random()*22},${34+Math.random()*18}%,${20+Math.random()*17}%)`;x.lineWidth=2.1;x.beginPath();x.moveTo(64,y);x.quadraticCurveTo(64+e*l*.5,y-12,64+e*l,y-30-Math.random()*9);x.stroke()}}x.strokeStyle='#8c7c3e';x.lineWidth=5;x.beginPath();x.moveTo(64,512);x.lineTo(64,8);x.stroke();
  const ft=new THREE.CanvasTexture(c);ft.colorSpace=THREE.SRGBColorSpace;ft.anisotropy=4;
  const fr=(len,up,droop,w)=>{const n=7,p=[],u=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,z=len*(t*(1-.18*t)),y=up*t-droop*t*t,wd=w*(.55+.45*Math.sin(Math.min(1,t*1.4)*1.57));p.push(-wd,y-.32*wd*(1+t),z,0,y,z,wd,y-.32*wd*(1+t),z);u.push(0,t,.5,t,1,t);if(i<n){const k=i*3;ix.push(k,k+3,k+1,k+1,k+3,k+4,k+1,k+4,k+2,k+2,k+4,k+5)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g};
  const mk=v=>{const r=RNG(v*31+5),b=new Batch(),h=7+v*1.3;b.at(new THREE.Matrix4());const bend=.5+r()*.5;let px=0,py=-.4;for(let i=0;i<13;i++){const t=(i+1)/13,nx=bend*t*t,ny=-.4+(h+.4)*t,ra=lerp(.34,.2,t);b.pipe('trunk',[px,py,0],[nx,ny,0],ra*.86,i%2?0x8a6a49:0x9d7c58,8,ra*1.16);px=nx;py=ny}
   b.ball('trunk',[px,h+.05,0],.42,0x7a5c3a,8);for(let i=0;i<4;i++){const a=i*1.57+.5;for(let j=0;j<5;j++)b.box('trunk',px+Math.cos(a)*.55,h-.35-j*.2,Math.sin(a)*.55,.26-.03*j,.2,.26-.03*j,0xc9731c)}
   const nf=q.low?24:34;for(let i=0;i<nf;i++){const t=i/nf,a=i*2.4+r()*.3,up=lerp(3.1,-.4,t)+r()*.5,dr=lerp(2.6,2.7,t)+r()*.8;b.geo('frond',fr(3.7+r()*.9,up,dr,.72),M4(px,h+.1,0,0,a,0),new THREE.Color().setHSL(.18+r()*.06,.25,lerp(1,.72,t)),1,true)}return b};
  const fm=patch(new THREE.MeshStandardMaterial({map:ft,alphaTest:.3,side:THREE.DoubleSide,roughness:.62,vertexColors:true}),{id:'frond',vb:q.low?'':'transformed.y+=sin(uTime*1.7+position.x*.6+position.z*.4)*.05*length(position.xz);',sss:'{vec3 nw=inverseTransformDirection(normal,viewMatrix);vec3 V=normalize(cameraPosition-vWP);float b_=saturate(-dot(nw,uSunDir)*.7+.25);outgoingLight+=diffuseColor.rgb*vec3(1.25,1.1,.4)*uSunCol*b_*(.05+.30*pow(saturate(dot(-V,uSunDir)),4.));}'});
 return{fr,mk,fm}}
export async function buildWorld(scene,M,A,R,tick,q){
 resetCells();const S=A.S,noRefl=[],rnd=RNG(77),city=new THREE.Group(),anim=[];scene.add(city);noRefl.push(city);
 const CH=16,CL=L/CH;
 for(let k=0;k<CH;k++){scene.add(ribbon([-8,-6.6,-5,-3,-1,1,3,5,6.6,8],k*CL,(k+1)*CL,(x,z,q,d)=>q.y+.05*(1-(d/8)**2),M.road));
  for(const e of[1,-1]){const ds=[8,8.7,9.6,11,13,16,20,25,31].map(v=>v*e);scene.add(ribbon(e>0?ds:ds.reverse(),k*CL,(k+1)*CL,(x,z,q,d)=>{const a=Math.abs(d);return a<8.1?q.y-.03:a>30?H(x,z)-.7:H(x,z)},M.sand))}}
 await tick();
 {const g=new THREE.PlaneGeometry(1620,1320,q.low?190:260,q.low?155:212);g.rotateX(-Math.PI/2);g.translate(50,0,-240);const P=g.attributes.position,c=new Float32Array(P.count*3);
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),n=near(x,z);const a=n.dist;P.setY(i,H(x,z)-1.1*sm(30,22,a));c[i*3]=cityF(x,z);c[i*3+1]=1}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();
  // drop triangles under the road ribbon
  const I=g.index.array,ix=[];for(let i=0;i<I.length;i+=3){const x=(P.getX(I[i])+P.getX(I[i+1])+P.getX(I[i+2]))/3,z=(P.getZ(I[i])+P.getZ(I[i+1])+P.getZ(I[i+2]))/3;if(near(x,z).dist>19)ix.push(I[i],I[i+1],I[i+2])}g.setIndex(ix);
  const m=new THREE.Mesh(g,M.sand);m.receiveShadow=true;m.castShadow=false;scene.add(m)}
 await tick();
 /* yellow/black curbs + paver sidewalks */
 for(let k=0;k<CH;k++){const B=new Batch(),q={},q2={};const n=Math.round(CL/1.25);
  for(let i=0;i<n;i++){const s=k*CL+i*CL/n,e=s+CL/n;at(s,q);at(e,q2);const inCity=q.c>.5&&q.w>.2;const corner=Math.abs(q.k)>.0085&&q.w>.25;if(!inCity&&!corner)continue;
   for(const g of[1,-1]){const a=HALF*g,mx=(q.x-q.tz*(a+.16*g)+q2.x-q2.tz*(a+.16*g))/2,mz=(q.z+q.tx*(a+.16*g)+q2.z+q2.tx*(a+.16*g))/2,l=Math.hypot(q2.x-q2.tz*a-(q.x-q.tz*a),q2.z+q2.tx*a-(q.z+q.tx*a));
    B.at(M4(mx,(q.y+q2.y)/2,mz,0,Math.atan2(-q.tz,q.tx),0));const col=i%2?(Math.abs(s-SCHOOL)<48?0xe6e2d8:0xe9ab09):0x1a1917;B.box('curb',0,.06,0,l+.01,.32,.32,col,1);B.box('curb',0,.226,0,l+.01,.02,.25,col,1);}}
  if(B.g.curb)scene.add(B.build(M))}
 /* sidewalk ribbons */
 {let i=0;const ok=i=>{const j=((i%N)+N)%N;return T.C[j]>.5&&T.W[j]>.2};let st=0;while(ok(st))st++;for(i=st;i<st+N;){if(!ok(i)){i++;continue}let e=i;const sz=i=>{const v=((i*DS)%L);return Math.abs(v-SCHOOL)<48},z0=sz(i);while(ok(e)&&e-i<80&&e<st+N&&sz(e)==z0)e++;
  for(const g of[1,-1]){const ds=[8.3,10.5,13,13.05].map(v=>v*g);if(g<0)ds.reverse();const m=ribbon(ds,i*DS,e*DS,(x,z,q,d)=>q.y+(Math.abs(d)>13.02?-.4:.17),z0?M.slab:M.paver),P=m.geometry.attributes.position,u=new Float32Array(P.count*2);for(let k=0;k<P.count;k++){u[k*2]=P.getX(k)/(z0?3.6:2.4);u[k*2+1]=P.getZ(k)/(z0?3.6:2.4)}m.geometry.setAttribute('uv',new THREE.BufferAttribute(u,2));m.geometry.attributes.color.array.fill(1);city.add(m)}i=e}}
 await tick();
 const free=(x,z,r)=>near(x,z).dist>r;
 /* ---------- buildings ---------- */
 const pal=[0xe8d5b0,0xf0e6d2,0xd9bd92,0xe5cfa9,0xcfae86,0xf3ead9,0xdcc6a5],trimP=[0xffffff,0x8f6b49,0xf7efe0,0xb98a5a];let B=new Batch();
 const flush=()=>{if(Object.keys(B.g).length)city.add(B.build(M,{noCast:['glass','lit','sign']}));B=new Batch()};
 function building(m,w,d,fl,near1){B.at(m);const h=fl*3.3+1.2,col=pal[rnd()*pal.length|0],tr=trimP[rnd()*trimP.length|0],zf=0;B.box('plaster',0,h/2-.6,d/2,w,h+1.2,d,col,4);
  B.box('plaster',0,h+.35,d/2,w+.35,.7,d+.35,tr,4);B.box('plaster',0,h+.55,d/2,w-.5,.6,d-.5,0x9a8468,4);
  for(let f=1;f<fl;f++)B.box('plaster',0,1.2+f*3.3-.25,d/2,w+.16,.22,d+.16,tr,4);
  const nb=Math.max(2,w/3.3|0),bw=w/nb,style=rnd()*3|0;
  for(let f=1;f<fl;f++)for(let i=0;i<nb;i++){const x=-w/2+(i+.5)*bw,y=1.2+f*3.3+1.35,bal=style==1&&i%2==0||style==2&&(i==0||i==nb-1);
   B.box('plaster',x,y,-.04,1.72,1.95,.16,tr,4);B.box(rnd()<.16?'lit':'glass',x,y,-.09,1.4,1.62,.12);B.box('metal',x,y,-.16,.06,1.62,.03,0x3a3128);
   if(bal){B.box('plaster',x,y-1.3,-.65,bw*.86,.16,1.3,tr,4);B.box('plaster',x,y-.85,-1.27,bw*.86,.8,.09,col,4);B.box('metal',x,y-.38,-1.27,bw*.88,.06,.12,0x4a3a2a)}
   else{B.box('plaster',x,y-1.05,-.12,1.95,.12,.3,tr,4);if(rnd()<.34){B.box('flat',x+.95>w/2-.5?x:x+.2,y-1.5,-.36,.95,.62,.6,0xd9d5cc);B.box('flat',x+.95>w/2-.5?x:x+.2,y-1.5,-.67,.62,.46,.03,0x3a3936)}}}
  if(near1){const ns=Math.max(1,w/6|0),sw=w/ns;for(let i=0;i<ns;i++){const x=-w/2+(i+.5)*sw;B.box(rnd()<.45?'lit':'glass',x,1.75,-.02,sw*.82,2.6,.12);for(let k=-1;k<=1;k++)B.box('metal',x+k*sw*.4,1.75,-.1,.09,2.7,.08,0x2c2620);const r=S['s'+(rnd()*8|0)];B.box('flat',x,3.72,-.12,sw*.88,1.12,.25,0x2b2622);B.sign('sign',x,3.72,-.26,sw*.84,1.0,r);
    B.geo('flat',new THREE.BoxGeometry(sw*.84,.06,1.5),M4(x,3.05,-.75,.18,0,0),[0x8a2a1c,0x1d5a45,0x1b3d6b,0xb8791c][rnd()*4|0])}}
  // side windows
  for(const e of[1,-1])for(let f=1;f<fl;f++)for(let i=0;i<2;i++){const z=d*(.3+.4*i),y=1.2+f*3.3+1.35;B.box('plaster',e*(w/2+.03),y,z,.14,1.75,1.5,tr,4);B.box(rnd()<.1?'lit':'glass',e*(w/2+.08),y,z,.1,1.45,1.2)}
  // roof: tanks, stair room, dish
  B.box('plaster',w*.2,h+1.8,d*.6,3.4,2.4,3.4,col,4);for(let i=0;i<2;i++)B.geo('flat',new THREE.CylinderGeometry(.75,.75,1.5,12),M4(-w*.25+i*1.8,h+1.75,d*.55),0xe9e6df);
  B.pipe('metal',[w*.36,h+.8,d*.25],[w*.36,h+3.4,d*.25],.04,0x777777,5)}
 let cnt=0;for(const flip of[false,true]){let s=0;while(s<L-10){const p=at(s+12);if(p.c<.75){s+=10;continue}const w=15+rnd()*11|0,d=13+rnd()*5,fl=3+(rnd()*4|0);const sc=!flip&&s+w>SCHOOL-62&&s<SCHOOL+66||flip&&s+w>SCHOOL-40&&s<SCHOOL+42;const mid=s+w/2;
   if(!sc){const m=frame(mid,flip,1.3);const f2=new THREE.Matrix4().makeTranslation(0,0,16.5+rnd()*1.5);const mm=m.clone().multiply(f2),c=new THREE.Vector3(0,0,d).applyMatrix4(mm);if(free(c.x,c.z,16)&&cityF(c.x,c.z)>.4)building(mm,w,d,fl,true);
    if(rnd()<.75){const g=m.clone().multiply(new THREE.Matrix4().makeTranslation(rnd()*8-4,0,42+rnd()*8)),e=new THREE.Vector3(0,0,8).applyMatrix4(g);if(free(e.x,e.z,40)&&cityF(e.x,e.z)>.5)building(g,16+rnd()*8,14,5+(rnd()*5|0),false)}}
   s+=w+2.5+rnd()*7;if(++cnt%5==0){flush();await tick()}}flush()}
 /* ---------- Tariq Bin Ziyad School, modelled on site photos ---------- */
 const stat=new Batch();
 {B.at(frame(SCHOOL,false,1.3));const pe=0xf0cfb0,pe2=0xe6c3a2,lt=0xf6dcc4,gr=0x12a06a,gd=0x0b7f55,Wd=88,wz=14.3;
  const peel=(x,y,w,h,z=wz-.13)=>{const s=new THREE.Shape(),n=11;for(let i=0;i<n;i++){const a=i/n*6.283,k=.55+rnd()*.5;const X=x+Math.cos(a)*w*k,Y=Math.max(.02,y+Math.sin(a)*h*k);i?s.lineTo(-X,Y):s.moveTo(-X,Y)}B.geo('concrete',new THREE.ShapeGeometry(s),M4(0,0,z,0,Math.PI,0),rnd()<.5?0x918b84:0xb8a28a,2)};
  // boundary wall: low rounded posts, scored panels with cut corners
  for(let i=0;i<22;i++){const x=-Wd/2+(i+.5)*4,L0=x-2,R0=x+2;if(R0>-6.4&&L0<11.6)continue;B.box('plaster',x,1.45,wz,4.02,2.9,.24,pe,4);B.box('plaster',x,2.93,wz,4.02,.1,.32,lt,4);
   B.box('plaster',L0,1.5,wz-.02,.44,3.1,.34,lt,4);B.geo('plaster',new THREE.CylinderGeometry(.22,.22,.34,14,1,false,0,Math.PI),M4(L0,3.05,wz-.02,Math.PI/2,0,Math.PI/2),lt,4);
   for(const y of[.62,2.62])B.box('plaster',x,y,wz-.125,y>1?2.3:3.3,.035,.03,0xc79f80,4);for(const e of[1,-1]){B.geo('plaster',new THREE.BoxGeometry(.72,.035,.03),M4(x+e*1.4,2.39,wz-.125,0,0,-e*.7),0xc79f80,4);B.box('plaster',x+e*1.66,1.38,wz-.125,.035,1.55,.03,0xc79f80,4)}
   if(rnd()<.6)peel(x+rnd()*2-1,.1,.5+rnd()*.5,.45)}
  for(const e of[1,-1])for(let i=0;i<9;i++)B.box('plaster',e*Wd/2,1.45,wz+2+i*4,.24,2.9,4,pe,4);
  // guard room, small windows, caged AC, drain pipe
  B.box('plaster',7.3,1.6,16.2,8.6,3.2,4.4,pe,4);for(const x of[4.6,5.8]){B.box('flat',x,2.05,13.985,.72,.95,.06,0x8a7358);B.box('glass',x,2.05,13.97,.54,.78,.08)}
  B.box('flat',8.2,2.05,13.72,1.15,.72,.6,0xd6d1c6);B.box('flat',8.2,2.05,13.41,.8,.5,.03,0x2f2d29);for(let k=0;k<8;k++)B.box('metal',8.2-.77+k*.22,2.05,13.3,.02,1.0,.02,0x57483a);for(let k=0;k<5;k++)B.box('metal',8.2,1.57+k*.24,13.3,1.58,.02,.02,0x57483a);for(const e of[1,-1])for(const y of[1.57,2.53])B.box('metal',8.2+e*.77,y,13.65,.02,.02,.7,0x57483a);
  B.pipe('plaster',[3.15,.1,13.9],[3.15,3.2,13.9],.09,lt,8);for(const y of[.4,2.0])B.pipe('plaster',[3.15,y,13.9],[3.15,y+.16,13.9],.12,lt,8);peel(3.9,.7,.4,.8,13.96);peel(4.5,.15,.5,.4,13.96);peel(6.4,.1,.35,.35,13.96);
  // deep canopy slab over gate
  B.box('plaster',4.2,3.85,16,16.4,1.3,6.2,lt,4);B.box('flat',4.2,3.19,16,16.2,.04,6.0,0xb9b1a6);for(const x of[-1.4,1.6])B.box('flat',x,3.1,14.6,.5,.14,.2,0x9a958a);
  // gate pillar + mural panel
  B.box('plaster',-4.6,1.6,wz+.1,3.6,3.2,.5,pe,4);B.box('metal',-4.65,1.72,wz-.17,3.0,2.7,.04,0x2a4a2a);B.sign('sign',-4.65,1.72,wz-.2,2.9,2.6,S.mural);B.box('plaster',-2.95,1.6,wz+.6,.4,3.2,1.6,pe2,4);
  // green patterned gate, one leaf ajar
  const leaf=(hx,sg,ang)=>{const G=frame(SCHOOL,false,1.3).multiply(M4(hx,0,wz+.1,0,ang,0));B.at(G);const w=2.7,c=sg*w/2;B.box('gate',c,2.78,0,w,.22,.1,gr);B.box('gate',c,.32,0,w,.34,.1,gr);for(const x of[.17,w-.13])B.box('gate',sg*x,1.55,0,.3,2.7,.1,gr);
   B.box('gate',c,1.55,.03,w-.4,2.3,.03,gd);for(let i=0;i<8;i++){const x=sg*(.42+i*.262);B.box('gate',x,1.55,-.045,.05,1.75,.05,gr);for(let k=0;k<5;k++)B.box('gate',x+sg*(k%2?.065:-.065),.82+k*.36,-.045,.13,.05,.05,gr);for(const y of[.6,2.5])B.geo('gate',new THREE.TorusGeometry(.085,.02,4,4),M4(x,y,-.045),gr)}
   B.box('metal',sg*(w-.12),1.5,-.1,.05,.5,.07,0xc9b98a)};leaf(2.75,-1,.0);leaf(-2.7,1,-1.05);B.at(frame(SCHOOL,false,1.3));
  // big sign on brackets with three floodlights
  B.box('metal',2.6,6.45,13.35,14.6,3.65,.16,0x2c7d7a);B.sign('sign',2.6,6.45,13.26,14.4,3.46,S.school);for(const x of[-3.6,-1,2,5,6.4]){B.pipe('metal',[x,4.45,13.4],[x,5.2,13.45],.04,0x7a4a2c,6);B.pipe('metal',[x,4.5,15.2],[x,7.0,13.5],.03,0x7a4a2c,6)}
  for(const x of[-3,2.6,8.2]){B.pipe('metal',[x,8.3,13.4],[x,8.7,12.0],.03,0x24221f,6);B.box('metal',x,8.55,11.95,.5,.34,.2,0x1b1a18);B.box('lamp',x,8.47,12.06,.4,.22,.03)}
  // two-storey block: concrete egg-crate shading, sliding windows, AC units
  B.at(frame(SCHOOL,false,3.0));B.box('plaster',0,-1,29.6,78,2.4,11.6,pe,4);const bz=22.5,W2=78,nb=15,bw=W2/nb,H0=8.7;B.box('plaster',0,H0/2,bz+6.9,W2,H0,12,pe,4);
  for(const[y,h,o]of[[.65,1.3,0],[4.35,1.35,0],[8.35,1.35,.35]])B.box('plaster',0,y,bz+.45-o/2,W2+.3,h,.95+o,lt,4);B.box('plaster',0,9.08,bz+6.4,W2+.9,.14,13.6,0xfbe9d6,4);
  for(let f=0;f<2;f++){const y=1.3+f*3.72;B.box('plaster',0,y+1.72,bz+.45,W2,.15,.95,lt,4);for(let i=0;i<=nb;i++)B.box('plaster',-W2/2+i*bw,y+1.2,bz+.45,.32,2.6,.95,lt,4);
   for(let i=0;i<nb;i++){const x=-W2/2+(i+.5)*bw;for(const e of[1,-1]){const wx=x+e*1.45;B.box('flat',wx,y+.82,bz+.86,1.42,1.5,.1,0xe9e6df);for(const k of[-.34,.34])B.box((i*5+f*3+e)%13==0?'lit':'glass',wx+k,y+.82,bz+.8,.6,1.34,.05)}
    B.box('flat',x,y+1.2,bz+.52,.92,.58,.62,0xc9c0b0);B.box('flat',x,y+1.2,bz+.2,.72,.42,.03,0x3b3731)}}
  for(const x of[-30,16,34]){B.pipe('metal',[x,9.1,bz+.6],[x,10.6,bz+.6],.04,0x3a3733,6);B.ball('metal',[x-.1,10.7,bz+.4],.26,0xd9d9d4,10)}
  B.pipe('metal',[-6,9.1,bz+1],[-6,13.4,bz+1],.06,0x4a4640,8,.045);
  B.at(frame(SCHOOL,false,1.3));
  // bus, barriers, bollards, utility cabinet
  B.box('flat',-34,1.75,11.7,8.4,2.3,2.4,0xe7a50f);B.box('flat',-34,.62,11.7,8.45,.12,2.45,0x141414);B.box('glass',-34,2.3,11.7,7.6,.8,2.46);B.box('glass',-38.15,2.1,11.7,.2,1.2,2.1);B.sign('sign',-34,1.35,10.47,4.4,.95,S.bus);for(const a of[-37,-31.2])for(const z of[10.7,12.7])B.geo('flat',new THREE.CylinderGeometry(.5,.5,.3,16),M4(a,.62,z,Math.PI/2,0,0),0x16140f);
  const barr=(x,z,r)=>{const m=frame(SCHOOL,false,1.3).multiply(M4(x,.16,z,0,r,0));B.at(m);const sh=new THREE.Shape();[[-.27,0],[.27,0],[.25,.42],[.12,.62],[.1,.98],[.06,1.04],[-.06,1.04],[-.1,.98],[-.12,.62],[-.25,.42]].forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));const g=new THREE.ExtrudeGeometry(sh,{depth:1.4,bevelEnabled:true,bevelSize:.03,bevelThickness:.05,bevelSegments:2});g.translate(0,0,-.7);B.geo('gate',g,M4(0,0,0,0,Math.PI/2,0),0xb3202c);for(let k=0;k<3;k++)for(const e of[1,-1])for(const f of[1,-1])B.geo('gate',new THREE.BoxGeometry(.3,.045,.03),M4(-.36+k*.34,.80+e*.09,f*.125,0,0,e*.75),0x8d1520);B.box('gate',.78,.3,0,.1,.42,.16,0x9c1a25);B.at(frame(SCHOOL,false,1.3))};
  barr(3.4,10.7,.12);barr(-2.6,10.8,-.1);barr(6.2,10.9,.3);barr(-5.3,11,0);
  const bol=(x,z)=>{for(let k=0;k<5;k++)B.geo('gate',new THREE.CylinderGeometry(.075,.075,.2,10),M4(x,.27+k*.2,z),k%2?0x15130f:0xf0b30c)};for(const x of[-16,-17,-20,-21])bol(x,12.4);B.box('flat',-18.5,.85,12.9,1.3,1.4,.6,0x71806c);B.pipe('metal',[-7,0,14],[-7,1.7,14],.05,0x3a3a3a,6);flush();
  const fm=flagMat(saudiFlag(),{len:3.6,amp:.36,speed:.9,readable:true,base:1.25}),fg=new THREE.PlaneGeometry(3.6,2.4,26,12);fg.translate(1.8,0,0);const fl=new THREE.Mesh(fg,fm);fl.position.copy(new THREE.Vector3(-6,13.8,bz+1).applyMatrix4(frame(SCHOOL,false,1.3)));fl.rotation.y=.95;fl.castShadow=true;scene.add(fl);
  /* street opposite: rusticated stone block with shutters, duct, grilled windows */
  const F=frame(SCHOOL+2,true,1.3);B.at(F);const st=0xe3cfa4,pi=0xd2a874,WW=66,z0=16.6;B.box('plaster',0,2.1,z0+7,WW,4.4,14,0xe9d9b8,4);B.box('stone',0,8.0,z0+6.4,WW,7.4,15.2,st,3.2);
  const nP=8,pw=WW/nP;for(let i=0;i<=nP;i++)B.box('plaster',-WW/2+i*pw,8.1,z0-1.3,.55,7.9,.3,pi,4);
  for(let i=0;i<nP;i++){const sh=new THREE.Shape();sh.moveTo(-pw/2,0);for(let k=0;k<=12;k++){const t=k/12;sh.lineTo(-pw/2+pw*t,.55+.75*Math.pow(Math.sin(t*Math.PI),2))}sh.lineTo(pw/2,0);const g=new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false});const x=-WW/2+(i+.5)*pw;B.geo('stone',g,M4(x,11.7,z0-1.22),st,3.2);
   for(let f=0;f<2;f++)for(const e of[1,-1]){const wx=x+e*pw*.24,y=6.3+f*3.3;B.box('plaster',wx,y,z0-1.27,1.45,1.9,.22,pi,4);B.box('glass',wx,y,z0-1.4,.95,1.35,.06);for(let k=0;k<5;k++)B.box('metal',wx-.4+k*.2,y,z0-1.48,.025,1.4,.025,0x2a2723);for(const q of[-.5,0,.5])B.box('metal',wx,y+q,z0-1.48,.98,.025,.025,0x2a2723);if((i+f+(e>0?1:0))%2){B.box('flat',wx+1.15,y+.3,z0-1.5,.8,.52,.55,0xd9d5cc);B.box('flat',wx+1.15,y+.3,z0-1.79,.56,.38,.03,0x3a3936)}}
   const shut=i!=2&&i!=5;B.box(shut?'flat':'lit',x,1.7,z0-.05,pw*.84,2.9,.14,0xcbb58c);if(shut)for(let k=0;k<13;k++)B.box('flat',x,.4+k*.22,z0-.14,pw*.84,.05,.05,0xa8936c);B.box('flat',x,3.72,z0-.2,pw*.86,.95,.25,0x2b2622);B.sign('sign',x,3.72,z0-.34,pw*.82,.86,S['s'+i])}
  B.pipe('metal',[-9,4.6,z0-1.9],[-9,13.6,z0-1.9],.42,0xb9bcbd,14);for(let k=0;k<5;k++)B.pipe('metal',[-9,5.4+k*1.7,z0-1.9],[-9,5.48+k*1.7,z0-1.9],.46,0x8f9394,14);B.pipe('metal',[-9,13.4,z0-1.9],[-9,13.4,z0+2],.42,0xb9bcbd,14);B.pipe('metal',[-9,13.4,z0+2],[-9,15.2,z0+2],.38,0xb9bcbd,14);B.geo('metal',new THREE.CylinderGeometry(.7,.7,.12,14),M4(-9,15.4,z0+2),0x9a9d9e);B.box('metal',-9,4.6,z0-1.0,.9,.8,2.2,0xb9bcbd);flush();
  /* parked cars along the shops */
  const pc=[['suv',0x202224,-25],['pickup',0xe9e6dc,-17],['suv',0x5c5f60,-3],['suv',0xe9e9e6,5],['jeep',0x1f8f78,17],['suv',0xb9bcc0,25]].slice(0,q.low?4:6);for(const[ty,col,x]of pc){const c=offroad(M,ty),m=F.clone().multiply(M4(x,.17,11.75,0,Math.PI/2,0));stat.at(m);for(const k in c.b.g)stat.geo(k=='paint'?'pp':k,c.b.geometry(k),null,k=='paint'?col:0xffffff,2.2);for(const w of c.wheels){stat.geo('tyreS',new THREE.CylinderGeometry(w[3],w[3],w[4],20),M4(w[0],w[1],w[2],0,0,Math.PI/2));stat.geo('chrome',new THREE.CylinderGeometry(w[3]*.6,w[3]*.6,w[4]+.02,12),M4(w[0],w[1],w[2],0,0,Math.PI/2))}}
  const pm=M.mkPaint(0xffffff);pm.vertexColors=true;const sg=stat.build({...M,pp:pm,tyreS:M.tyre},{noCast:['head','tail','amber','cglass']});city.add(sg)}
 /* shade trees behind the school wall and along the street */
 {const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=RNG(5);for(let i=0;i<190;i++){const a=r()*6.28,d=Math.sqrt(r())*112,px=128+Math.cos(a)*d,py=128+Math.sin(a)*d;x.save();x.translate(px,py);x.rotate(r()*6.28);x.fillStyle=`hsl(${88+r()*30},${32+r()*20}%,${15+r()*18}%)`;x.beginPath();x.ellipse(0,0,13,5,0,0,7);x.fill();x.restore()}const lt=new THREE.CanvasTexture(c);lt.colorSpace=THREE.SRGBColorSpace;
  const g=new Batch(),r2=RNG(12);g.at(new THREE.Matrix4());g.pipe('trunk',[0,-.3,0],[.1,2.4,0],.24,0x6a5540,8,.17);for(let i=0;i<5;i++){const a=i*1.26;g.pipe('trunk',[.1,2.2,0],[Math.cos(a)*1.3,3.7+r2()*.6,Math.sin(a)*1.3],.12,0x6a5540,6,.05)}
  const n=q.low?70:120,pv=new THREE.Vector3();for(let i=0;i<n;i++){const u=r2()*2-1,a=r2()*6.28,s=Math.sqrt(1-u*u),k=.72+.28*r2();pv.set(Math.cos(a)*s*2.9*k,4.5+u*1.9*k,Math.sin(a)*s*2.9*k);const w=1.7+r2()*.9,p=new THREE.PlaneGeometry(w,w),nn=new THREE.Vector3(Math.cos(a)*s,u+.25,Math.sin(a)*s).normalize();const m=M4(pv.x,pv.y,pv.z,r2()*3,r2()*6,r2()*3);p.applyMatrix4(m);for(let v=0;v<4;v++)p.attributes.normal.setXYZ(v,nn.x,nn.y,nn.z);g.geo('leaf',p,null,new THREE.Color().setScalar(.62+.5*(u*.5+.5)),1,true)}
  const lm=patch(new THREE.MeshStandardMaterial({map:lt,alphaTest:.35,side:THREE.DoubleSide,roughness:.75,vertexColors:true}),{id:'leaf',nrm:'normal=normalize((viewMatrix*vec4(normalize(vWN),0.)).xyz);',sss:'{vec3 V=normalize(cameraPosition-vWP);outgoingLight+=diffuseColor.rgb*vec3(1.2,1.1,.4)*uSunCol*(.03+.22*pow(saturate(dot(-V,uSunDir)),4.));}'});
  const ms=[],F=frame(SCHOOL,false,1.3);for(const[X,Z,s]of[[-10,18,1.15],[-17,18.5,.95],[-26,18.6,.8]])ms.push(F.clone().multiply(M4(X,0,Z,0,X,0,s)));const G=frame(SCHOOL,true,1.3);for(const[X,Z,s]of[[-39,16.5,1.5],[-46,17,1.35],[39.5,17,1.3]])ms.push(G.clone().multiply(M4(X,0,Z,0,X,0,s)));
  inst(scene,g.geometry('trunk'),M.trunk,ms,{far:300});inst(scene,g.geometry('leaf'),lm,ms,{recv:true,far:300})}
 await tick();
 /* ---------- signs, gantries, start arch ---------- */
 const road=new Batch();
 const gantry=(s,keys)=>{road.at(facing(s));for(const e of[1,-1]){road.pipe('metal',[e*10.6,-.5,0],[e*10.6,8.6,0],.2,0xb9b5ac,10);road.box('concrete',e*10.6,.3,0,1,1,1,0xd0c6b4,4)}for(const y of[7.4,8.5])for(const z of[-.4,.4])road.pipe('metal',[-10.6,y,z],[10.6,y,z],.09,0xb9b5ac,6);for(let i=0;i<14;i++)road.pipe('metal',[-10.6+i*1.514,7.4,-.4],[-10.6+(i+1)*1.514,8.5,-.4],.045,0xb9b5ac,5);
  keys.forEach((k,i)=>{const x=(i-(keys.length-1)/2)*-7;road.box('metal',x,7.3,-.62,6.5,3.3,.1,0x8a8a86);road.sign('sign',x,7.3,-.69,6.4,3.2,S[k])})};
 gantry(205,['sch','g6']);gantry(450,['g1','g2']);gantry(1240,['g3','g5']);gantry(1760,['g4','g3']);gantry(2150,['g6','g1']);
 road.at(facing(START+2));for(const e of[1,-1]){road.box('metal',e*10.4,4,0,.9,8.4,.9,0x2a2522);road.box('metal',e*10.4,4,0,.96,.35,.96,0xe9ab09);road.box('metal',e*10.4,2,0,.96,.35,.96,0xe9ab09)}road.box('metal',0,8.7,0,21.8,4.1,.8,0x2a2522);road.sign('sign',0,8.7,-.42,19.4,3.88,S.start);
 const post=(s,d,k,w,h,y=2.6)=>{const m=facing(s).multiply(new THREE.Matrix4().makeTranslation(-d,0,0));road.at(m);road.pipe('metal',[0,-.4,.05],[0,y+h/2,.05],.055,0xb9b5ac,6);road.box('metal',0,y,-.02,w+.08,h+.08,.05,0x8a8a86);road.sign('sign',0,y,-.06,w,h,S[k])};
 post(SCHOOL-60,-10.8,'hood',2.8,1.15,3);post(SCHOOL-70,10.3,'sp',1.3,1.3);{const m=facing(SCHOOL-20).multiply(new THREE.Matrix4().makeTranslation(-10.4,0,0));road.at(m);road.pipe('metal',[0,-.3,.05],[0,4.3,.05],.06,0x9b9c9a,8);for(const[k,y,w,h]of[['hump',3.9,1.35,1.35],['kids',2.62,1.35,1.35],['zs',1.72,1.4,.36]]){road.box('metal',0,y,-.02,w*(k=='zs'?1.04:.2),h*(k=='zs'?1.1:.9),.04,0xb9b9b4);if(k=='zs')road.sign('sign',0,y,-.06,w,h,S[k]);else{const r=S[k],b=road._b('sign'),c=road.c.set(0xffffff),o=b.p.length/3,W=r[2]-r[0],Q=r[3]-r[1];for(const[X,Y,u,v]of[[w/2,-h*.42,.015,.075],[-w/2,-h*.42,.985,.075],[0,h/2,.5,.99]])road._v(b,X,y+Y,-.06,0,0,-1,r[0]+u*W,r[1]+v*Q,c);b.i.push(o,o+1,o+2)}}}post(SCHOOL+14,10.6,'park',.9,1.2,2.4);post(SCHOOL+34,-10.6,'stop',1.1,1.1);post(START+40,10.8,'hood',2.8,1.15,3);post(1800,10.5,'sp',1.3,1.3);post(1960,10.8,'hood',2.8,1.15,3);
 const rg=road.build(M,{noCast:['sign']});scene.add(rg);
 /* decals: start grid, zebra, school marking */
 {const D=[];const quad=(s,d,w,l,col,yy=.062)=>{const g=new THREE.PlaneGeometry(w,l,1,6);g.rotateX(-Math.PI/2);const m=facing(s).multiply(new THREE.Matrix4().makeTranslation(-d,yy,0)).multiply(new THREE.Matrix4().makeRotationY(Math.PI));D.push([g,m,col])};
  for(let i=0;i<16;i++)for(let j=0;j<3;j++)quad(START+j*1,-7.5+i,1,1,(i+j)%2?0xe8e4da:0x121110);for(let i=0;i<12;i++)quad(SCHOOL,-7.1+i*1.29,.66,4,0xd8d3c6);for(let i=0;i<5;i++)quad(SCHOOL,9+i*1.05,.5,3.6,0xcfcabd,.2);
  for(let i=0;i<6;i++){const s=START-7-i*7,d=i%2?3.6:-3.6;quad(s+2.6,d,2.6,.16,0xe8e4da);quad(s+1.6,d-1.3,.16,2,0xe8e4da);quad(s+1.6,d+1.3,.16,2,0xe8e4da)}
  const b=new Batch();D.forEach(([g,m,c])=>{b.at(new THREE.Matrix4());b.geo('d',g,m,c)});const mt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,transparent:true,opacity:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false,normalMap:M.curb.normalMap});const me=new THREE.Mesh(b.geometry('d'),mt);me.receiveShadow=true;scene.add(me)}
 /* ---------- street lamps ---------- */
 {const b=new Batch(),l=new Batch();b.at(new THREE.Matrix4());l.at(new THREE.Matrix4());b.pipe('metal',[0,-.3,0],[0,8.6,0],.11,0x4a4640,8,.07);b.box('metal',0,.35,0,.4,.8,.4,0x3a3632);b.path('metal',[[0,8.6,0],[0,9.2,-.6],[0,9.35,-2.3]],.055,0x4a4640,6);b.box('metal',0,9.4,-2.7,.42,.16,1.2,0x35322e);l.box('lamp',0,9.29,-2.7,.32,.07,1.0);
  const ms=[];for(const flip of[false,true])for(let s=20+(flip?18:0);s<L;s+=36){const p=at(s);if(p.w<.3)continue;if(p.c<.5&&(flip||s%72<36))continue;ms.push(frame(s,flip).multiply(new THREE.Matrix4().makeTranslation(0,0,p.c>.5?10.6:11.4)))}
  inst(scene,b.geometry('metal'),M.metal,ms,{far:420});inst(scene,l.geometry('lamp'),M.lamp,ms,{cast:false,far:700})}
 /* ---------- palms ---------- */
 {const{fr,mk,fm}=palmKit(M,q);
  const pl=[[],[],[]],put=(x,z,s,y)=>{const v=rnd()*3|0;pl[v].push(M4(x,y??H(x,z),z,0,rnd()*6.28,0,s))};
  for(const flip of[false,true])for(let s=6+(flip?9:0);s<L;s+=18){const p=at(s),e=flip?-1:1;if(p.w<.3)continue;if(p.c<.5&&rnd()<.62)continue;if(Math.abs(s-SCHOOL)<(flip?46:47)||Math.abs(s-START-2)<4)continue;const d=e*(p.c>.5?11.4:19+rnd()*7),x=p.x-p.tz*d,z=p.z+p.tx*d;put(x,z,.85+rnd()*.3,p.c>.5?p.y+.1:undefined)}
  let g=0;while(g<(q.low?70:110)){const a=rnd()*6.28,r=60+rnd()*75,x=T.LAKE.x+Math.cos(a)*r*1.1,z=T.LAKE.z+Math.sin(a)*r,f=lakeF(x,z);if(f<.05||f>.45||near(x,z).dist<15)continue;put(x,z,.75+rnd()*.5);g++}
  pl.forEach((a,v)=>{const b=mk(v);for(const k of['trunk','frond'])inst(scene,b.geometry(k),k=='trunk'?M.trunk:fm,a,{recv:k=='trunk',far:q.low?330:520})});
  // reeds
  const rg=new Batch();rg.at(new THREE.Matrix4());for(let i=0;i<6;i++)rg.geo('r',fr(1.0,1.5,.75,.22),M4(0,0,0,-.25,i*1.05,0),0xb9c26a,1,true);const rs=[];let t=0;while(rs.length<(q.low?260:520)&&t++<9000){const a=rnd()*6.28,r=45+rnd()*75,x=T.LAKE.x+Math.cos(a)*r*1.15,z=T.LAKE.z+Math.sin(a)*r,f=lakeF(x,z);if(f<-.12||f>.13||near(x,z).dist<10.5||fbm(x*.07,z*.07)<.46)continue;rs.push(M4(x,H(x,z)-.05,z,0,rnd()*6,0,.7+rnd()*.9))}
  inst(scene,rg.geometry('r'),fm,rs,{cast:false,recv:true,far:170})}
 await tick();
 /* ---------- rocks: cut planes + strata terraces ---------- */
 {const mk=(seed,det,flat)=>{let g=new THREE.IcosahedronGeometry(1,det);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-4);const P=g.attributes.position,r=RNG(seed),pl=[...Array(11)].map(()=>[new THREE.Vector3(r()*2-1,r()*1.6-.6,r()*2-1).normalize(),.62+r()*.24]),v=new THREE.Vector3();
   for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);for(const[n,d]of pl){const k=v.dot(n);if(k>d)v.addScaledVector(n,d-k)}const y=v.y*(flat?4.5:3),fy=y-Math.floor(y);const led=sm(.0,.25,fy)*sm(1,.72,fy);const f=fbm(v.x*2.3+seed,v.y*2.3+5,v.z*2.3+9,4);const k=1+(f-.5)*.55+led*.09;v.x*=k;v.z*=k;v.y*=flat?.62:.9+.2*f;P.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};
  const det=q.low?6:9,gs=[mk(3,det,1),mk(19,det,1),mk(41,det,0),mk(57,q.low?3:5,0),mk(73,q.low?3:5,0)],ls=gs.map(()=>[]);
  const put=(k,x,z,s,sy=1,sink=.25)=>ls[k].push(M4(x,H(x,z)+s*(.62*sy-sink)*.6,z,(rnd()-.5)*.25,rnd()*6.28,(rnd()-.5)*.25,s*(1+rnd()*.35),s*sy,s*(1+rnd()*.35)));
  for(let s=0;s<L;s+=9){const p=at(s);if(p.c>.35)continue;for(const e of[1,-1]){if(rnd()<.62){const dn=fbm(s*.013,e*9+3,0,3);const d=e*(33+rnd()*34),x=p.x-p.tz*d,z=p.z+p.tx*d;if(lakeF(x,z)>.5&&near(x,z).dist>28&&cityF(x,z)<.3){const big=dn>.45;put(rnd()*3|0,x,z,big?7+rnd()*8:3+rnd()*3,big?.8+rnd()*.7:.8,.2);for(let j=0;j<3;j++){const a=rnd()*6.3,rr=(big?12:5)+rnd()*4,X=x+Math.cos(a)*rr,Z=z+Math.sin(a)*rr;if(near(X,Z).dist>21)put(3+(rnd()*2|0),X,Z,.7+rnd()*1.7)}}}
    if(rnd()<.5){const d=e*(20.5+rnd()*6),x=p.x-p.tz*d,z=p.z+p.tx*d;if(near(x,z).dist>19.5&&lakeF(x,z)>.1)put(3+(rnd()*2|0),x,z,.35+rnd()*1.3)}}}
  let n=0;while(n<(q.low?70:130)){const a=rnd()*6.28,r=Math.sqrt(rnd())*92,x=T.LAKE.x+Math.cos(a)*r,z=T.LAKE.z+Math.sin(a)*r;if(lakeF(x,z)>-.04||near(x,z).dist<12.5)continue;put(3+(rnd()*2|0),x,z,.35+rnd()*(rnd()<.18?2.2:.85));n++}
  gs.forEach((g,i)=>{inst(scene,g,M.rock,ls[i],{recv:true,far:i<3?900:q.low?170:260})})}
 await tick();
 /* ---------- far Dammam skyline, melts into haze ---------- */
 {const b=new Batch();b.at(new THREE.Matrix4());const r=RNG(9),tw=(x,z,w,h)=>{const c=[0x9a8877,0xb09a83,0x87796c,0xa8917a][r()*4|0];b.box('plaster',x,h/2,z,w,h,w*.9,c,9);if(r()<.5)b.box('plaster',x,h*1.05,z,w*.6,h*.14,w*.6,c,9);if(r()<.35)b.pipe('metal',[x,h,z],[x,h*1.28,z],.8,0x888888,5,.2);for(let y=8;y<h-4;y+=7)b.box('glass',x,y,z,w+.5,3,w*.9+.5)};
  for(let i=0;i<46;i++){const z=-330+i*11+r()*8,x=880+r()*150;tw(x,z,16+r()*16,26+Math.pow(r(),2.2)*150)}for(let i=0;i<34;i++)tw(-560+i*30+r()*18,-880-r()*90,18+r()*14,22+Math.pow(r(),2)*110);for(let i=0;i<16;i++)tw(-760-r()*90,-380+i*30,18+r()*12,24+r()*60);
  for(const[x,z]of[[620,-40],[-150,-640]]){b.geo('plaster',new THREE.CylinderGeometry(4,6,46,16),M4(x,23,z),0xd9c9ae,9);b.geo('plaster',new THREE.CylinderGeometry(19,5,17,24),M4(x,52,z),0xe4d5bb,9);b.geo('plaster',new THREE.CylinderGeometry(17,19,4,24),M4(x,62,z),0xcdbb9d,9)}
  const g=b.build(M);g.traverse(o=>{o.castShadow=false;o.receiveShadow=false});scene.add(g)}
 return{noRefl,cells,anim}}
