import * as THREE from 'three';import{U}from'./materials.js';import{H,LAKE,lakeF,landF}from'./track.js';
/* planar reflection lake */
export function makeWater(map,low){
 const g=map?new THREE.PlaneGeometry(1620,1100,low?130:180,low?92:130):new THREE.PlaneGeometry(250,230,110,100);g.rotateX(-Math.PI/2);map?g.translate(50,0,-400):g.translate(LAKE.x,0,LAKE.z);const P=g.attributes.position,D=new Float32Array(P.count);
 for(let i=0;i<P.count;i++)D[i]=-H(P.getX(i),P.getZ(i));g.setAttribute('aD',new THREE.BufferAttribute(D,1));
 const ix=[],I=g.index.array;for(let i=0;i<I.length;i+=3)if(Math.max(D[I[i]],D[I[i+1]],D[I[i+2]])>-.1&&(map||lakeF(P.getX(I[i]),P.getZ(I[i]))<.45))ix.push(I[i],I[i+1],I[i+2]);g.setIndex(ix);
 const rt=new THREE.WebGLRenderTarget(512,512,{type:THREE.HalfFloatType}),TM=new THREE.Matrix4(),cars=Array.from({length:6},()=>new THREE.Vector4(0,0,0,0));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
 uniforms:{tR:{value:rt.texture},tW:U.wave,uTM:{value:TM},uTime:U.time,uSun:U.sunDir,uSC:U.sunCol,uCars:{value:cars},uBody:U.body},
 vertexShader:'attribute float aD;varying float vD;varying vec3 vW;varying vec4 vR;uniform mat4 uTM;void main(){vD=aD;vW=position;vR=uTM*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`varying float vD;varying vec3 vW;varying vec4 vR;uniform sampler2D tR,tW;uniform float uTime;uniform vec3 uSun,uSC;uniform vec4 uCars[6];uniform float uBody;
 void main(){if(vD<-.02)discard;vec2 p=vW.xz;float t=uTime;vec2 n=(texture2D(tW,p/9.+t*vec2(.012,.019)).xy-.5)+(texture2D(tW,p/3.7-t*vec2(.026,-.017)).xy-.5)*.7+(texture2D(tW,p/31.+t*.006).xy-.5)*.9;n*=.22;
 float foam=0.;for(int i=0;i<6;i++){vec4 c=uCars[i];if(c.w<.02)continue;vec2 d=p-c.xy;float r=length(d)+.001;float e=exp(-r*.17)*c.w;float w=sin(r*2.3-t*9.);n+=d/r*w*e*.30;foam+=smoothstep(2.6,.4,abs(r-1.8))*c.w*(.35+.65*texture2D(tW,p/2.+t*.1).a);foam+=smoothstep(.55,1.,w)*e*.35;}
 vec3 V=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);n*=mix(1.,.45,smoothstep(20.,120.,dist));vec3 N=normalize(vec3(n.x,1.,n.y));float nv=max(dot(N,V),0.);float F=.05+.95*pow(1.-nv,4.2);F=clamp(F*1.12,0.,1.);
 vec2 uv=vR.xy/vR.w;uv+=n*vec2(.11,.20);vec3 refl=texture2D(tR,clamp(uv,.002,.998)).rgb;
 vec3 H_=normalize(V+uSun);float sp=pow(max(dot(N,H_),0.),520.)*22.+pow(max(dot(N,H_),0.),90.)*.5;
 float dp=max(vD,0.);float ba=1.-exp(-dp*1.15);vec3 body=mix(vec3(.10,.24,.22),vec3(.016,.085,.095),smoothstep(.1,1.4,dp))*uBody;
 float edge=smoothstep(.13,.0,dp+(texture2D(tW,p/3.+t*.02).a-.5)*.09)*smoothstep(-.02,.02,dp);foam=clamp(foam+edge*.45,0.,.85);
 float a=ba*(1.-F)+F;vec3 c=body*ba*(1.-F)+refl*F+uSC*sp*.35;c=mix(c,vec3(.95,.80,.62)*1.1*uBody,foam*.7);a=mix(a,1.,foam*.7);float sh=smoothstep(-.02,.05,vD);gl_FragColor=vec4(c*sh,a*sh);}`});
 const mesh=new THREE.Mesh(g,m);mesh.renderOrder=5;
 const vc=new THREE.PerspectiveCamera();vc.matrixAutoUpdate=false;vc.matrixWorldAutoUpdate=false;const S=new THREE.Matrix4().makeScale(1,-1,1),pl=new THREE.Plane(),v4=new THREE.Vector4(),q=new THREE.Vector4();
 return{mesh,cars,rt,dispose(){g.dispose();m.dispose();rt.dispose()},resize(w,h){rt.setSize(Math.max(2,w|0),Math.max(2,h|0))},
 active(cam){return map?true:Math.hypot(cam.position.x-LAKE.x,cam.position.z-LAKE.z)<270},
 render(R,scene,cam,hide){
  vc.matrixWorld.copy(S).multiply(cam.matrixWorld).multiply(S);vc.matrixWorldInverse.copy(vc.matrixWorld).invert();vc.projectionMatrix.copy(cam.projectionMatrix);vc.position.setFromMatrixPosition(vc.matrixWorld);
  TM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  pl.set(new THREE.Vector3(0,1,0),.02).applyMatrix4(vc.matrixWorldInverse);v4.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const E=vc.projectionMatrix.elements;
  q.set((Math.sign(v4.x)+E[8])/E[0],(Math.sign(v4.y)+E[9])/E[5],-1,(1+E[10])/E[14]);v4.multiplyScalar(2/v4.dot(q));E[2]=v4.x;E[6]=v4.y;E[10]=v4.z+1;E[14]=v4.w;
  vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
  mesh.visible=false;hide.forEach(o=>o.visible=false);R.setRenderTarget(rt);R.clear();R.render(scene,vc);R.setRenderTarget(null);mesh.visible=true;hide.forEach(o=>o.visible=true)}}}
