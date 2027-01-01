import * as THREE from 'three';
export const SUN=new THREE.Vector3(.80,.335,-.50).normalize();
export const U={time:{value:0},sunDir:{value:SUN},sunCol:{value:new THREE.Color(1,.70,.40).multiplyScalar(5.2)},caustic:{value:null},hA:{value:new THREE.Color()},hB:{value:new THREE.Color()},hS:{value:new THREE.Color()},hD:{value:new THREE.Vector2()},up1:{value:new THREE.Color()},up2:{value:new THREE.Color()},cl1:{value:new THREE.Color()},cl2:{value:new THREE.Color()},night:{value:0},pud:{value:300},body:{value:1},heads:{value:Array.from({length:6},()=>new THREE.Vector4(0,-999,0,1))},wave:{value:null}};
/* shared aerial haze: same colour for sky horizon and volumetric fog so the skyline melts into it */
const PAL=[{sun:[.80,.335,-.50],sc:[5.2,3.64,2.08],hA:[.52,.40,.33],hB:[.74,.52,.35],hS:[1,.60,.29],up1:[.30,.40,.55],up2:[.085,.17,.36],cl1:[.62,.44,.40],cl2:[1.7,1.12,.68],night:0,pud:300,body:1},
{sun:[.42,.17,-.89],sc:[2.5,1.35,1.05],hA:[.115,.135,.25],hB:[.46,.27,.29],hS:[.62,.30,.20],up1:[.115,.16,.36],up2:[.020,.040,.125],cl1:[.10,.10,.19],cl2:[.95,.42,.40],night:1,pud:260,body:.4}];
export function setPalette(i){const p=PAL[i];SUN.set(...p.sun).normalize();U.sunCol.value.setRGB(...p.sc);for(const k of['hA','hB','hS','up1','up2','cl1','cl2'])U[k].value.setRGB(...p[k]);U.hD.value.set(SUN.x,SUN.z).normalize();U.night.value=p.night;U.pud.value=p.pud;U.body.value=p.body}
export const hazeU=()=>({uHA:U.hA,uHB:U.hB,uHS:U.hS,uHD:U.hD});
export const HAZE=`uniform vec3 uHA,uHB,uHS;uniform vec2 uHD;
float hg(float c,float g){float g2=g*g;return (1.-g2)/pow(max(1e-3,1.+g2-2.*g*c),1.5);}
vec3 hazeAmb(vec3 d){return mix(uHA,uHB,smoothstep(-.7,.9,dot(normalize(d.xz+1e-4),uHD)));}
vec3 hazeSun(vec3 d,vec3 s){float c=dot(d,s);return uHS*(.055*hg(c,.76)+.10*hg(c,.35));}`;
const VH=`varying vec3 vWP;varying vec3 vWN;`;
const VP=`vec4 wp_=vec4(transformed,1.);vec3 wn_=objectNormal;
#ifdef USE_INSTANCING
wp_=instanceMatrix*wp_;wn_=mat3(instanceMatrix)*wn_;
#endif
vWP=(modelMatrix*wp_).xyz;vWN=normalize(mat3(modelMatrix)*wn_);`;
const FH=`varying vec3 vWP;varying vec3 vWN;uniform float uTime;uniform vec3 uSunDir,uSunCol;uniform sampler2D uCaustic;
float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
vec3 causticAt(vec3 p){vec2 u=p.xz*.105+p.y*.12;float t=uTime;vec2 a=u+vec2(t*.021,t*.016),b=u*1.27-vec2(t*.018,-t*.023)+.37;
 vec3 c;c.r=min(texture2D(uCaustic,a+.0035).r,texture2D(uCaustic,b+.0035).r);c.g=min(texture2D(uCaustic,a).r,texture2D(uCaustic,b).r);c.b=min(texture2D(uCaustic,a-.0035).r,texture2D(uCaustic,b-.0035).r);return c;}
`;
const CAUS=`{float dp=-vWP.y;float m_=smoothstep(0.,.10,dp)*exp(-dp*.55);if(m_>.01)outgoingLight+=diffuseColor.rgb*causticAt(vWP)*uSunCol*m_*3.1*saturate(vWN.y*.8+.4);}`;
const WET=`{float w_=smoothstep(.22,-.02,vWP.y+ (vn(vWP.xz*1.7)-.5)*.16);diffuseColor.rgb*=mix(1.,.46,w_);roughnessFactor=mix(roughnessFactor,.28,w_*step(0.,vWP.y+.05));}`;
export function patch(m,o){
 m.customProgramCacheKey=()=>JSON.stringify(o);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTime:U.time,uSunDir:U.sunDir,uSunCol:U.sunCol,uCaustic:U.caustic,uNight:U.night,uPud:U.pud,uHeads:U.heads},m.userData.u||{});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VH+'uniform float uTime;'+(o.vh||'')).replace('#include <project_vertex>',VP+(o.vp||'')+'\n#include <project_vertex>');
  if(o.vb)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+o.vb);
  if(o.vn)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+o.vn);
  let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+FH+(o.fh||''));
  if(o.map)f=f.replace('#include <map_fragment>',o.map);
  if(o.rough)f=f.replace('#include <roughnessmap_fragment>',o.rough);
  if(o.wet)f=f.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+WET);
  if(o.nrm)f=f.replace('#include <normal_fragment_maps>',o.nrm);
  if(o.ao)f=f.replace('#include <aomap_fragment>','{float a_='+o.ao+';reflectedLight.indirectDiffuse*=a_;reflectedLight.indirectSpecular*=a_;reflectedLight.directDiffuse*=mix(1.,a_,.6);}');
  let e='';if(o.caustic)e+=CAUS;
  if(o.rim)e+=`{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);vec3 nw=inverseTransformDirection(normal,viewMatrix);float s_=saturate(dot(nw,normalize(uSunDir*vec3(1.,.4,1.)))*.6+.5);outgoingLight+=vec3(1.,.66,.34)*fr*(.15+1.25*s_*s_)*${o.rim.toFixed(2)}+vec3(.25,.42,.62)*fr*.22*saturate(nw.y+.3);}`;
  if(o.lampy)e+='if(uNight>.01){float s=vR.y,d=vR.x;vec2 a=vec2(mod(s-20.+18.,36.)-18.,d-7.9),b=vec2(mod(s-38.+18.,36.)-18.,d+7.9);float p=exp(-dot(a,a)/58.)+exp(-dot(b,b)/58.);vec3 l=vec3(1.,.66,.34)*p*2.1;for(int i=0;i<6;i++){vec4 h=uHeads[i];vec2 q=vWP.xz-h.xy;float f=dot(q,h.zw),w=abs(q.x*h.w-q.y*h.z);if(f>1.5&&f<46.)l+=vec3(1.,.88,.68)*smoothstep(1.5,6.,f)*exp(-f*.075)*smoothstep(.34,.10,w/(f+3.))*2.6;}outgoingLight+=diffuseColor.rgb*l*uNight;outgoingLight+=vec3(1.,.66,.34)*p*pow(1.-saturate(dot(normal,normalize(vViewPosition))),4.)*.35*(1.-roughnessFactor)*uNight;}';
  if(o.sss)e+=o.sss;
  f=f.replace('#include <opaque_fragment>',e+'\n#include <opaque_fragment>');s.fragmentShader=f};
 return m}
export function makeMats(T,sign){
 const S=o=>new THREE.MeshStandardMaterial(o),M={};
 U.caustic.value=T.caustic.map;U.wave.value=T.wave.normal;
 const tex=(n,a)=>({[a+'M']:{value:T[n].map},[a+'N']:{value:T[n].normal},[a+'O']:{value:T[n].orm}});
 /* ROAD: worn Dammam asphalt with lane paint, cracks, sand creeping in */
 M.road=S({roughness:1,metalness:0});M.road.userData.u={...tex('asphalt','a'),...tex('sand','s')};
 patch(M.road,{id:'road',caustic:1,wet:1,vh:'attribute vec4 aR;attribute vec2 aT;varying vec4 vR;varying vec2 vT;',vp:'vR=aR;vT=aT;',
 fh:'varying vec4 vR;varying vec2 vT;uniform sampler2D aM,aN,aO,sM,sN,sO;uniform float uNight,uPud;uniform vec4 uHeads[6];vec4 gN;float gA;',lampy:1,
 map:`vec2 u1=vR.xy/5.5,u2=vR.xy/2.1+.3,us=vWP.xz/7.;vec4 c1=texture2D(aM,u1);vec3 c2=texture2D(aM,u2).rgb;
 float big=fb(vWP.xz*.045),mid=fb(vWP.xz*.32),d=vR.x,ad=abs(d),s=vR.y,city=vR.z;
 vec3 col=mix(c1.rgb,c1.rgb*c2*7.5,.45);col*=mix(.72,1.3,big);
 vec2 cell=vec2(floor((d+8.)/5.33),floor(s/19.));float hp=hh(cell+3.7);vec2 pc=vec2(fract((d+8.)/5.33),fract(s/19.));float patchM=step(.70,hp)*step(.12,pc.x)*step(pc.x,.9)*step(.2,pc.y)*step(pc.y,.28+hp*.6);
 float pe=patchM*(1.-smoothstep(.0,.03,min(min(pc.x-.12,.9-pc.x),(min(pc.y-.2,.28+hp*.6-pc.y))*3.5)));col=mix(col,col*.62,patchM);col*=1.-.55*pe;
 float wheel=exp(-pow((abs(ad-4.)-.95)/.42,2.));col*=1.-.20*wheel;col*=1.-.38*smoothstep(.62,.9,fb(vec2(d*1.1,s*.06)))*exp(-pow((ad-4.)/.6,2.));
 float wear=smoothstep(.30,.62,mid*.6+texture2D(aN,u1).a*.55);
 float ln=smoothstep(.10,.075,abs(d))*step(fract(s/9.),.42);float ed=smoothstep(.095,.07,abs(ad-7.45));
 float land=smoothstep(-.1,.12,vR.w);vec3 paintC=vec3(.78,.76,.70);float pm=ln*wear*land;col=mix(col,paintC,pm*.85);float pe2=ed*wear*land;col=mix(col,vec3(.80,.50,.05),pe2*.85);
 float sand=smoothstep(.40,.78,(ad-8.)*.32*mix(1.,.5,city)+fb(vWP.xz*.21+4.)*.62+fb(vWP.xz*1.6)*.34+.10*(1.-city)-.12*wheel);sand*=mix(.92,.42,city);sand=mix(sand,.55*sand,1.-land);
 vec3 sc=texture2D(sM,us).rgb*vec3(1.,.95,.88);col=mix(col,sc,sand);
 float gut=smoothstep(7.2,8.,ad)*city;col*=1.-.45*gut;
 diffuseColor.rgb=col;gN=vec4(texture2D(aN,u1).xy*2.-1.,0.,0.);gN.xy+=(texture2D(aN,u2).xy*2.-1.)*.6;gN.xy=mix(gN.xy,(texture2D(sN,us).xy*2.-1.)*.8,sand);gN.xy*=1.-.5*max(pm,pe2);
 float pz=smoothstep(62.,30.,abs(s-uPud))*land;float pud=smoothstep(.60,.66,fb(vec2(d*.20+3.,s*.11+8.))+.10*smoothstep(3.,8.,ad))*pz;float damp=smoothstep(.46,.60,fb(vec2(d*.20+3.,s*.11+8.))+.10*smoothstep(3.,8.,ad))*pz;diffuseColor.rgb*=mix(1.,.62,damp);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.032,.03),pud*.85);gN.xy*=1.-pud;vec3 o1=texture2D(aO,u1).rgb;gA=mix(o1.r,1.,sand)*(1.-.35*gut);gN.z=mix(o1.g-.10*wheel-.12*patchM,.94,sand);gN.z=mix(gN.z,.6,max(pm,pe2)*.6);gN.z=mix(mix(gN.z,.5,damp),.05,pud);`,
 rough:'float roughnessFactor=gN.z;',nrm:'{vec3 n_=normalize(vWN),B=normalize(vec3(vT.x,0.,vT.y)),T_=normalize(cross(B,n_));vec3 w=normalize(n_+T_*gN.x*.62+B*gN.y*.62);normal=normalize((viewMatrix*vec4(w,0.)).xyz);}',ao:'gA'});
 /* SAND: layered noise ripples; flattens to packed dirt inside the city */
 M.sand=S({roughness:1,metalness:0,vertexColors:true});M.sand.userData.u={...tex('sand','s'),...tex('rock','a')};
 patch(M.sand,{id:'sand',caustic:1,wet:1,fh:'uniform sampler2D sM,sN,sO,aM;vec4 gN;float gA;',
 map:`vec2 u1=vWP.xz/6.5,u2=mat2(.8,.6,-.6,.8)*vWP.xz/23.,u3=vWP.xz/1.9;float city=vColor.r;float big=fb(vWP.xz*.028),mid=fb(vWP.xz*.19+3.);
 vec3 c1=texture2D(sM,u1).rgb,c2=texture2D(sM,u2).rgb;vec3 col=mix(c1,c2,.38);col*=mix(vec3(.80,.74,.70),vec3(1.14,1.10,1.04),big);
 vec3 dirt=mix(vec3(.30,.235,.17),vec3(.47,.37,.265),mid)*(.75+.5*texture2D(sM,u3).g);col=mix(col,dirt,city*.8);
 float slope=1.-saturate(vWN.y);col=mix(col,texture2D(aM,vec2(vWP.x+vWP.z,vWP.y)*.16).rgb,smoothstep(.16,.34,slope));
 float gr=smoothstep(.62,.05,abs(vWP.y-.28))*smoothstep(.38,.62,mid)*(1.-city)*vColor.g;col=mix(col,vec3(.13,.16,.05)*(.6+c1.g),gr*.75);
 diffuseColor.rgb=col;gN.xy=((texture2D(sN,u1).xy*2.-1.)*1.25+(mat2(.8,-.6,.6,.8)*(texture2D(sN,u2).xy*2.-1.))*.8)*mix(1.,.3,city)+(texture2D(sN,u3).xy*2.-1.)*.35;gA=texture2D(sO,u1).r;gN.z=.95;`,
 rough:'float roughnessFactor=gN.z;',nrm:'{vec3 w=normalize(normalize(vWN)+vec3(gN.x,0.,gN.y));normal=normalize((viewMatrix*vec4(w,0.)).xyz);}',ao:'gA'});
 M.sand.onBeforeCompile=(f=>s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','')})(M.sand.onBeforeCompile);
 /* ROCK: triplanar strata, cracks, crevice AO */
 M.rock=S({roughness:1,metalness:0});M.rock.userData.u=tex('rock','a');
 patch(M.rock,{id:'rock',caustic:1,wet:1,fh:'uniform sampler2D aM,aN,aO;vec3 gW;vec3 gO;',
 map:`vec3 nn=normalize(vWN),bw=pow(abs(nn),vec3(5.));bw/=bw.x+bw.y+bw.z;vec3 q=vWP/5.2;vec2 ux=q.zy,uy=q.xz*.8,uz=q.xy;
 vec3 tc=texture2D(aM,ux).rgb*bw.x+texture2D(aM,uy).rgb*bw.y+texture2D(aM,uz).rgb*bw.z;vec3 td=texture2D(aM,uz*3.1+.2).rgb*bw.z+texture2D(aM,ux*3.1+.2).rgb*bw.x+texture2D(aM,uy*3.1).rgb*bw.y;
 gO=texture2D(aO,ux).rgb*bw.x+texture2D(aO,uy).rgb*bw.y+texture2D(aO,uz).rgb*bw.z;
 vec2 nx=(texture2D(aN,ux).xy*2.-1.)+.5*(texture2D(aN,ux*3.1+.2).xy*2.-1.),ny=texture2D(aN,uy).xy*2.-1.,nz=(texture2D(aN,uz).xy*2.-1.)+.5*(texture2D(aN,uz*3.1+.2).xy*2.-1.);
 gW=normalize(nn+1.5*(vec3(0.,nx.y,nx.x)*bw.x+vec3(ny.x,0.,ny.y)*bw.y+vec3(nz.x,nz.y,0.)*bw.z));
 vec3 col=tc*mix(vec3(1.),td*2.4,.45)*mix(.8,1.25,fb(vWP.xz*.12+vWP.y*.1));col=mix(col,vec3(.60,.43,.265),smoothstep(.62,.95,nn.y)*smoothstep(.35,.6,fb(vWP.xz*.6))*.75);diffuseColor.rgb=col*1.08;`,
 rough:'float roughnessFactor=gO.g;',nrm:'normal=normalize((viewMatrix*vec4(gW,0.)).xyz);',ao:'gO.r*mix(.62,1.,saturate(vWN.y*.6+.65))'});
 const std=(n,o,ns=1)=>S({map:T[n].map,normalMap:T[n].normal,normalScale:new THREE.Vector2(ns,ns),roughnessMap:T[n].orm,metalnessMap:T[n].orm,aoMap:T[n].orm,roughness:1,metalness:1,vertexColors:true,...o});
 M.plaster=std('plaster',{metalness:0},.8);M.paver=std('paver',{metalness:0},1.2);M.stone=std('stone',{metalness:0},1.3);M.slab=std('slab',{metalness:0},1.1);M.gate=S({vertexColors:true,roughness:.38,metalness:.05,normalMap:T.plaster.normal,normalScale:new THREE.Vector2(.25,.25)});M.trunk=S({map:T.rock.map,normalMap:T.rock.normal,vertexColors:true,roughness:.95});
 M.concrete=std('plaster',{metalness:0},1);
 M.curb=S({roughness:.62,vertexColors:true,normalMap:T.plaster.normal,normalScale:new THREE.Vector2(.7,.7)});
 M.glass=S({color:0x1d2a33,roughness:.09,metalness:.75,envMapIntensity:1.5});
 M.lit=S({color:0x3a2a18,emissive:0xffa850,emissiveIntensity:1.5,roughness:.4});
 M.metal=S({vertexColors:true,roughness:.42,metalness:.8});M.flat=S({vertexColors:true,roughness:.75,metalness:0});
 M.sign=S({map:sign,roughness:.5,metalness:.1,emissiveMap:sign,emissive:0xffffff,emissiveIntensity:.34,vertexColors:true});
 M.lamp=S({color:0xffe0b0,emissive:0xffb765,emissiveIntensity:26});
 /* cars */
 M.mkPaint=c=>{const m=S({color:c,map:T.paint.map,normalMap:T.paint.normal,normalScale:new THREE.Vector2(.55,.55),roughnessMap:T.paint.orm,metalnessMap:T.paint.orm,aoMap:T.paint.orm,roughness:1,metalness:1,envMapIntensity:1.15});return patch(m,{id:'paint',rim:.85,map:'{vec4 t_=texture2D(map,vMapUv);diffuseColor.rgb=mix(diffuseColor.rgb*t_.rgb,t_.rgb,t_.a);}'})};
 M.chrome=patch(S({color:0xf1eee8,metalness:1,roughness:.35,roughnessMap:T.paint.orm,vertexColors:true,envMapIntensity:1.6}),{id:'chrome',rim:.7,rough:'float roughnessFactor=.045+.16*smoothstep(.5,.95,texture2D(roughnessMap,vRoughnessMapUv*1.7).g);'});
 M.cage=patch(S({vertexColors:true,metalness:.55,roughness:.38,normalMap:T.paint.normal,normalScale:new THREE.Vector2(.2,.2)}),{id:'cage',rim:1.7});
 M.dark=patch(S({vertexColors:true,metalness:.1,roughness:.72}),{id:'dark',rim:.45});
 M.cglass=patch(S({color:0x0d1418,roughness:.06,metalness:.6,envMapIntensity:1.8}),{id:'cg',rim:.6});
 M.head=S({color:0xffffff,emissive:0xffe2b0,emissiveIntensity:12});M.tail=S({color:0x500000,emissive:0xff1a08,emissiveIntensity:5});M.amber=S({color:0x502000,emissive:0xff8a18,emissiveIntensity:2.5});
 M.tyre=S({color:0x3a332a,roughness:.93,normalMap:T.asphalt.normal,normalScale:new THREE.Vector2(.5,.5)});M.rimm=patch(S({vertexColors:true,metalness:.95,roughness:.24,envMapIntensity:1.4}),{id:'rimm',rim:.35});
 return M}
/* translucent cloth: sun shining through from behind + weave shadow, waving */
export function flagMat(tex,{len,amp,speed=1,readable=false,base=1}){
 const m=new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide,roughness:.82});m.userData.u={uWind:{value:speed}};
 return patch(m,{id:'flag'+len+readable,vh:'uniform float uWind;',
 vn:`{float x=position.x/${len.toFixed(2)};float k=9.5,a=${amp.toFixed(3)}*x,p=x*k-uTime*7.*uWind+position.y*1.1;float dz=a*cos(p)*k/${len.toFixed(2)}+${(amp/len).toFixed(3)}*sin(p);objectNormal=normalize(vec3(-dz,-a*cos(p)*1.1,1.));}`,
 vb:`{float x=position.x/${len.toFixed(2)};float p=x*9.5-uTime*7.*uWind+position.y*1.1;transformed.z+=${amp.toFixed(3)}*x*sin(p);transformed.y-=${(amp*.55).toFixed(3)}*x*x*(1.+.4*sin(uTime*2.));transformed.x-=${(amp*.3).toFixed(3)}*x*x;}`,
 fh:'uniform float uWind;',
 map:readable?`{vec2 q=vMapUv;if(!gl_FrontFacing&&q.y>.36)q.x=1.-q.x;diffuseColor*=texture2D(map,q);}`:`diffuseColor*=texture2D(map,vMapUv);`,
 sss:`{vec3 nw=inverseTransformDirection(normal,viewMatrix);vec3 V=normalize(cameraPosition-vWP);float back=saturate(-dot(nw,uSunDir)*.85+.15);float fwd=pow(saturate(dot(-V,uSunDir)),5.);float wv=.82+.18*sin(vMapUv.x*900.)*sin(vMapUv.y*600.);
 vec3 tint=pow(diffuseColor.rgb,vec3(.72));outgoingLight+=tint*uSunCol*(.20*back+.42*back*fwd)*wv*${base.toFixed(2)}+tint*vec3(1.,.7,.4)*.10;}`})}
export function skyMat(env){return new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uTime:U.time,uSun:U.sunDir,...hazeU(),uU1:U.up1,uU2:U.up2,uC1:U.cl1,uC2:U.cl2,uN:U.night},vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 vD;uniform vec3 uSun,uU1,uU2,uC1,uC2;uniform float uTime,uN;${HAZE}
 float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
 void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 hz=hazeAmb(d)*.92+hazeSun(d,uSun);
 vec3 up=mix(uU1,uU2,smoothstep(.05,.75,y));vec3 c=mix(hz,up+hazeSun(d,uSun)*.45,1.-exp(-y*5.2));
 float sd=dot(d,uSun);
 if(y>.01){vec2 p=d.xz/(y+.13)*1.25+uTime*.004;p.x*=.55;float n=vn(p*1.4)*.5+vn(p*3.1+3.)*.27+vn(p*6.7)*.15+vn(p*13.)*.08;float cl=smoothstep(.52,.80,n)*smoothstep(.01,.16,y);vec3 cc=mix(uC1,uC2,pow(max(0.,sd*.5+.5),3.));c=mix(c,cc,cl*.62);}
 ${env?'c=min(c,vec3(5.));if(d.y<0.)c=mix(hz*.7,vec3(.30,.20,.12),smoothstep(0.,-.12,d.y));':'if(uN>.5&&y>.06){vec2 g=vec2(atan(d.z,d.x)*90.,d.y*110.);vec2 k=floor(g);float h=hh(k);vec2 o=fract(g)-.5;c+=vec3(.9,.95,1.1)*step(.965,h)*smoothstep(.22,.0,length(o))*(.4+.6*sin(uTime*2.+h*900.))*smoothstep(.06,.4,y)*.9;}c+=mix(vec3(1.,.72,.40),vec3(1.,.42,.26)*.35,uN)*(smoothstep(.9993,.9999,sd)*60.+.9*pow(max(sd,0.),900.)+.35*pow(max(sd,0.),90.));'}
 gl_FragColor=vec4(c,1.);}`})}
