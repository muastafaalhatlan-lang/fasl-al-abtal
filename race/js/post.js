import * as THREE from 'three';import{HAZE,U,hazeU}from'./materials.js';
const Q='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEP=`uniform sampler2D tD;uniform mat4 uPI;uniform vec3 uNF;float rawD(vec2 u){return texture2D(tD,u).r;}float lin(float d){float n=uNF.x,f=uNF.y;return n*f/(f-d*(f-n));}
vec3 vpos(vec2 u,float d){vec4 p=uPI*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
export function makePost(R,opt){
 const hf={type:THREE.HalfFloatType,depthBuffer:false},cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q);
 const RT=(w,h)=>new THREE.WebGLRenderTarget(w,h,hf);let main,ao,ao2,fog,fog2,B=[];
 const cu={tD:{value:null},uPI:{value:new THREE.Matrix4()},uNF:{value:new THREE.Vector3()},uSS:{value:new THREE.Vector3()}};
 const mk=(f,u,o={})=>new THREE.ShaderMaterial({vertexShader:Q,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,blending:THREE.NoBlending,...o});
 /* ambient occlusion */
 const mAO=mk(`varying vec2 vUv;${DEP}uniform vec2 uPx;uniform mat4 uP;void main(){float d=rawD(vUv);if(d>.99999){gl_FragColor=vec4(1.,9e3,0.,1.);return;}vec3 P=vpos(vUv,d);
 vec3 l=vpos(vUv-vec2(uPx.x,0.),rawD(vUv-vec2(uPx.x,0.))),r=vpos(vUv+vec2(uPx.x,0.),rawD(vUv+vec2(uPx.x,0.))),b=vpos(vUv-vec2(0.,uPx.y),rawD(vUv-vec2(0.,uPx.y))),t=vpos(vUv+vec2(0.,uPx.y),rawD(vUv+vec2(0.,uPx.y)));
 vec3 dx=abs(l.z-P.z)<abs(r.z-P.z)?P-l:r-P,dy=abs(b.z-P.z)<abs(t.z-P.z)?P-b:t-P;vec3 N=normalize(cross(dx,dy));
 float R=mix(.75,2.6,smoothstep(8.,70.,-P.z));float sr=R*uP[1][1]*.5/-P.z;sr=min(sr,.16);float a0=ign(gl_FragCoord.xy)*6.2831,s=0.;const int n=${opt.ao};vec2 asp=vec2(uP[0][0]/uP[1][1],1.);
 for(int i=0;i<n;i++){float k=(float(i)+.6)/float(n);float a=a0+float(i)*2.39996*1.;vec2 u=vUv+vec2(cos(a),sin(a))*asp*sr*k;vec3 v=vpos(u,rawD(u))-P;float vv=dot(v,v),vnn=dot(v,N);float f=max(R*R-vv,0.)/(R*R);s+=f*f*max(0.,(vnn-.012*-P.z*.12-.015)/(sqrt(vv)+.03));}
 float o=clamp(1.-s*2.6/float(n),0.,1.);o=mix(o,1.,smoothstep(90.,170.,-P.z));gl_FragColor=vec4(o,-P.z,0.,1.);}`,{...cu,uPx:{value:new THREE.Vector2()},uP:{value:new THREE.Matrix4()}});
 const mBl=mk(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 uPx;void main(){vec4 c=texture2D(tA,vUv);float s=c.r,w=1.;for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec4 k=texture2D(tA,vUv+(vec2(x,y)+.5)*uPx);float g=exp(-abs(k.g-c.g)/(.02*c.g+.05));s+=k.r*g;w+=g;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`,{tA:{value:null},uPx:{value:new THREE.Vector2()}});
 /* volumetric fog: marches the view ray through dust, testing the sun shadow map so gaps throw shafts */
 const mFog=mk(`varying vec2 vUv;${DEP}${HAZE}uniform mat4 uCW,uSM;uniform vec3 uCam,uSun;uniform sampler2D tS;uniform float uTime,uHasS;uniform vec3 uSS;
 float unp(vec4 v){return dot(v,vec4(1.,1./256.,1./65536.,1./16777216.)*(255./256.));}
 float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
 float dens(vec3 p){float g=exp(-max(p.y,0.)*.075);vec3 q=p*vec3(.045,.10,.045)+vec3(-uTime*.11,uTime*.015,uTime*.05);float n=n3(q)*.65+n3(q*2.3)*.35;return .0011+.0075*g*smoothstep(.22,.78,n)+.0014*g;}
 float vis(vec3 p){vec4 c=uSM*vec4(p,1.);vec3 s=c.xyz/c.w;if(uHasS<.5||s.x<.01||s.x>.99||s.y<.01||s.y>.99||s.z>1.)return 1.;float d=unp(texture2D(tS,s.xy));return step(s.z-.002,d);}
 void main(){float d=rawD(vUv);vec3 v=vpos(vUv,d);bool sky=d>.99999;vec3 dir=normalize((uCW*vec4(normalize(v),0.)).xyz);float dist=sky?1400.:length(v);
 vec3 amb=hazeAmb(dir)*.92,sn=hazeSun(dir,uSun);float T=1.;vec3 S=vec3(0.);const int n=${opt.fog};float near=min(dist,105.),j=ign(gl_FragCoord.xy),pt=0.;
 for(int i=0;i<n;i++){float k=(float(i)+j)/float(n);float t=near*k*(.35+.65*k);float k1=(float(i)+1.)/float(n);float te=near*k1*(.35+.65*k1);float dt=te-pt;pt=te;vec3 p=uCam+dir*t;float s=dens(p);float e=exp(-s*dt);S+=T*(1.-e)*(amb*.62+sn*vis(p)*2.1);T*=e;}
 if(dist>105.){float f=dist-105.;float hy=max(uCam.y+dir.y*105.,0.);float g=exp(-hy*.012);float h=dir.y*.012;float od=.0032*g*(abs(h)>1e-5?(1.-exp(-clamp(h*f,-3.,30.)))/h:f);if(sky)od*=.35;float e=exp(-od);S+=T*(1.-e)*(amb+sn);T*=e;}
 if(uSS.z>0.){vec2 dl=(uSS.xy-vUv)*vec2(uNF.z,1.);float l=length(dl);if(l<1.3){float o=0.,w=1.,ws=0.;for(int i=0;i<14;i++){vec2 u=mix(vUv,uSS.xy,(float(i)+j)/14.*.96);float k=(u.x<0.||u.x>1.||u.y<0.||u.y>1.)?.5:step(.99999,rawD(u));o+=k*w;ws+=w;w*=.93;}o/=ws;o*=o;S+=uHS*o*uSS.z*(.62*exp(-l*2.6)+.10*exp(-l*1.1));}}
 gl_FragColor=vec4(S,T);}`,{...cu,uCW:{value:new THREE.Matrix4()},uSM:{value:new THREE.Matrix4()},uCam:{value:new THREE.Vector3()},...hazeU(),uSun:U.sunDir,tS:{value:null},uTime:U.time,uHasS:{value:0}});
 const mFB=mk(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 uPx;${DEP}void main(){float c=lin(rawD(vUv));vec4 s=vec4(0.);float w=0.;for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec2 u=vUv+(vec2(x,y)+.5)*uPx;float g=exp(-abs(lin(rawD(u))-c)/(.06*c+.3))+1e-4;s+=texture2D(tA,u)*g;w+=g;}gl_FragColor=s/w;}`,{...cu,tA:{value:null},uPx:{value:new THREE.Vector2()}});
 /* bloom chain */
 const mDn=mk(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 uPx;uniform float uTh;void main(){vec3 c=texture2D(tA,vUv).rgb*4.;c+=texture2D(tA,vUv+uPx*vec2(1,1)).rgb+texture2D(tA,vUv+uPx*vec2(-1,1)).rgb+texture2D(tA,vUv+uPx*vec2(1,-1)).rgb+texture2D(tA,vUv+uPx*vec2(-1,-1)).rgb;c/=8.;if(uTh>0.){c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(uTh,uTh*2.2,l);}gl_FragColor=vec4(c,1.);}`,{tA:{value:null},uPx:{value:new THREE.Vector2()},uTh:{value:0}});
 const mUp=mk(`varying vec2 vUv;uniform sampler2D tA;uniform vec2 uPx;uniform float uK;void main(){vec3 c=vec3(0.);c+=texture2D(tA,vUv+uPx*vec2(1,0)).rgb+texture2D(tA,vUv-uPx*vec2(1,0)).rgb+texture2D(tA,vUv+uPx*vec2(0,1)).rgb+texture2D(tA,vUv-uPx*vec2(0,1)).rgb;c*=2.;c+=texture2D(tA,vUv+uPx).rgb+texture2D(tA,vUv-uPx).rgb+texture2D(tA,vUv+uPx*vec2(1,-1)).rgb+texture2D(tA,vUv+uPx*vec2(-1,1)).rgb;gl_FragColor=vec4(c/12.*uK,1.);}`,{tA:{value:null},uPx:{value:new THREE.Vector2()},uK:{value:1}},{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
 /* composite: AO, fog, bloom, ACES filmic */
 const mC=mk(`varying vec2 vUv;uniform sampler2D tM,tAO,tF,tB;uniform float uSpd,uTime,uExp;uniform vec2 uPx;
 vec3 aces(vec3 c){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;return clamp(O*(a/b),0.,1.);}
 vec3 px(vec2 u){vec3 c=min(texture2D(tM,u).rgb,vec3(60.));float o=texture2D(tAO,u).r;vec4 f=texture2D(tF,u);c*=mix(vec3(1.),mix(vec3(.10,.075,.07),vec3(1.),o),.92);return c*f.a+f.rgb;}
 void main(){vec2 c=vUv-.5;vec3 k;float r2=dot(c,c);if(uSpd>.02){float a=uSpd*r2*.17;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));k=vec3(0.);for(int i=0;i<5;i++)k+=px(vUv-c*a*(float(i)+j)*.2);k*=.2;}else k=px(vUv);
 k+=texture2D(tB,vUv).rgb*.16;k*=uExp;k*=1.-r2*.62;k=aces(k);k=pow(k,vec3(1./2.2));k=mix(k,k*k*(3.-2.*k),.16);k=mix(vec3(dot(k,vec3(.3,.59,.11))),k,1.07);
 k+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;gl_FragColor=vec4(k,1.);}`,{tM:{value:null},tAO:{value:null},tF:{value:null},tB:{value:null},uSpd:{value:0},uTime:U.time,uExp:{value:1},uPx:{value:new THREE.Vector2()}});
 const run=(m,t)=>{q.material=m;R.setRenderTarget(t);R.render(sc,cam)};
 return{comp:mC,size(w,h){[main,ao,ao2,fog,fog2,...B].forEach(t=>{t&&(t.depthTexture?.dispose(),t.dispose())});
  main=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:opt.msaa});main.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);
  const a=w>>1,b=h>>1;ao=RT(a,b);ao2=RT(a,b);fog=RT(a,b);fog2=RT(a,b);B=[];let x=a,y=b;for(let i=0;i<6&&Math.min(x,y)>6;i++){B.push(RT(x,y));x>>=1;y>>=1}},
 get target(){return main},
 render(c,light){const w=main.width,h=main.height;cu.tD.value=main.depthTexture;cu.uPI.value.copy(c.projectionMatrixInverse);cu.uNF.value.set(c.near,c.far,c.aspect);{const v=U.sunDir.value.clone().multiplyScalar(1000).add(c.position).project(c),f=c.getWorldDirection(new THREE.Vector3()).dot(U.sunDir.value);cu.uSS.value.set(v.x*.5+.5,v.y*.5+.5,Math.max(0,Math.min(1,f*2.2-.5)))}
  mAO.uniforms.uPx.value.set(1/w,1/h);mAO.uniforms.uP.value.copy(c.projectionMatrix);run(mAO,ao);mBl.uniforms.tA.value=ao.texture;mBl.uniforms.uPx.value.set(2/w,2/h);run(mBl,ao2);
  const f=mFog.uniforms;f.uCW.value.copy(c.matrixWorld);f.uCam.value.copy(c.position);const sm=light.shadow.map;f.uHasS.value=sm?1:0;f.tS.value=sm?sm.texture:null;f.uSM.value.copy(light.shadow.matrix);run(mFog,fog);mFB.uniforms.tA.value=fog.texture;mFB.uniforms.uPx.value.set(2/w,2/h);run(mFB,fog2);
  let s=main;B.forEach((b,i)=>{mDn.uniforms.tA.value=s.texture;mDn.uniforms.uPx.value.set(1/s.width,1/s.height);mDn.uniforms.uTh.value=i?0:2.1;run(mDn,b);s=b});
  R.autoClear=false;for(let i=B.length-1;i>0;i--){mUp.uniforms.tA.value=B[i].texture;mUp.uniforms.uPx.value.set(1/B[i].width,1/B[i].height);run(mUp,B[i-1])}R.autoClear=true;
  const u=mC.uniforms;u.tM.value=main.texture;u.tAO.value=ao2.texture;u.tF.value=fog2.texture;u.tB.value=B[0].texture;run(mC,null)}}}
