import * as THREE from 'three';
/* Layered procedural noise baked on the GPU into tileable colour / normal / ORM maps. */
const HEAD=`precision highp float;varying vec2 vUv;uniform int uMode;uniform float uPx,uStr;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.7);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+71.3));}
float N(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,P),b=mod(i+1.,P);
 return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float F(vec2 u,float P){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*N(u*P+float(i)*.37*0.,P);P*=2.;a*=.5;}return s/.97;}
float R(vec2 u,float P){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*(1.-abs(2.*N(u*P,P)-1.));P*=2.;a*=.5;}return s/.94;}
vec3 W(vec2 u,float P){vec2 p=u*P,i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,P);vec2 r=g+h2(c)*.9-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h1(c+5.);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b)-sqrt(a),id);}
struct S{float h;vec3 c;float r;float m;float ao;float a;};
`;
const TAIL=`void main(){S s=surf(vUv);if(uMode==0){gl_FragColor=vec4(s.c,s.a);}
else if(uMode==1){float hx=surf(vUv+vec2(uPx,0.)).h-surf(vUv-vec2(uPx,0.)).h,hy=surf(vUv+vec2(0.,uPx)).h-surf(vUv-vec2(0.,uPx)).h;gl_FragColor=vec4(normalize(vec3(-hx*uStr,-hy*uStr,1.))*.5+.5,s.h);}
else gl_FragColor=vec4(s.ao,s.r,s.m,1.);}`;
const K={
asphalt:[1024,3.2,`S surf(vec2 u){S s;vec3 a=W(u,120.),b=W(u,210.);float big=F(u,3.),mid=F(u,14.);
 float st=smoothstep(.55,.1,a.x)*.6+smoothstep(.5,.1,b.x)*.35;
 vec2 w=u+vec2(F(u,7.),F(u+.31,7.))*.09;vec3 k=W(w,5.),k2=W(w+.13,13.);
 float net=smoothstep(.45,.62,F(u+.5,4.));float cr=smoothstep(.02,.0,k.y)*smoothstep(.42,.56,mid)+smoothstep(.05,.0,k2.y)*net*.8;cr=clamp(cr,0.,1.);
 s.h=st*.5+mid*.35-cr*1.5;vec3 base=mix(vec3(.115,.112,.112),vec3(.21,.198,.185),big*.7+mid*.3);
 s.c=base*(.62+.75*st)+vec3(.09,.085,.075)*step(.82,a.z)*smoothstep(.45,.1,a.x);s.c=mix(s.c,vec3(.022,.02,.02),cr*.9);
 s.c=mix(s.c,vec3(.36,.27,.17),smoothstep(.55,.8,big)*(1.-st)*.35);
 s.r=.86-.16*st*smoothstep(.4,.7,mid)+.1*cr;s.m=0.;s.ao=1.-cr*.75-(1.-st)*.12;s.a=1.;return s;}`],
sand:[1024,7,`S surf(vec2 u){S s;float w=F(u,3.)*1.5+F(u+.4,8.)*.42;float ph=u.y*24.+u.x*5.+w*2.6;float t=fract(ph);
 float rip=t<.68?smoothstep(0.,.68,t):smoothstep(1.,.68,t);float fade=smoothstep(.25,.6,F(u+.7,4.));float f2=fract(u.y*61.+u.x*17.+w*5.);float r2=sin(f2*6.2831)*.5+.5;
 float g=N(u*512.,512.),d=F(u,6.);s.h=rip*.75*mix(.25,1.,fade)+r2*.13+g*.09+d*.9;
 s.c=mix(vec3(.42,.27,.145),vec3(.72,.52,.31),d*.55+rip*.3*fade+.1);s.c*=.84+.26*g;s.c=mix(s.c,vec3(.33,.2,.11),smoothstep(.16,.0,t)*.35*fade);
 vec3 p=W(u,46.);float pb=step(.9,p.z)*smoothstep(.3,.2,p.x);s.h+=pb*.6;s.c=mix(s.c,vec3(.3,.23,.17)*(.6+p.z),pb);
 s.r=.93-.1*g;s.m=0.;s.ao=mix(.72,1.,rip);s.a=1.;return s;}`],
rock:[1024,9,`S surf(vec2 u){S s;vec2 w=u+vec2(F(u,3.),F(u+.27,3.))*.10;float ly=w.y*15.;float l=N(vec2(1.,ly)*vec2(1.,1.)+vec2(0.,0.),15.);
 float st=fract(ly+.6*l);float ledge=smoothstep(0.,.75,st)*smoothstep(1.,.86,st);float ly2=fract(w.y*47.+F(u,5.)*1.6);
 vec3 k=W(w+vec2(0.,F(u,9.)*.03),6.),k2=W(w,17.);float cr=smoothstep(.05,.0,k.y)+smoothstep(.05,0.,k2.y)*.55*smoothstep(.45,.6,F(u+.6,4.));cr=clamp(cr,0.,1.);
 float g=F(u,34.),b=F(u,5.);s.h=ledge*.75+ly2*.22+g*.55+b*.8-cr*1.4+k2.z*.18;
 vec3 A=vec3(.44,.28,.17),B=vec3(.66,.49,.33),C=vec3(.33,.215,.15);s.c=mix(A,B,l*.7+b*.3);s.c=mix(s.c,C,smoothstep(.55,.9,N(vec2(3.,floor(ly)),15.)*.8+g*.3));
 s.c*=.62+.42*g+.25*ledge;s.c=mix(s.c,vec3(.06,.04,.03),cr*.85);s.r=.9-.15*g;s.m=0.;s.ao=1.-cr*.7-(1.-ledge)*.28;s.a=1.;return s;}`],
paint:[1024,2.4,`S surf(vec2 u){S s;float a=F(u,4.),b=F(u+.4,11.),g=F(u,60.);float m=smoothstep(.60,.635,a*.72+b*.33);float edge=smoothstep(.57,.60,a*.72+b*.33)*(1.-m);
 float sc=smoothstep(.985,1.,1.-abs(2.*N(vec2(u.x*3.+u.y*2.,u.y*90.),90.)-1.))*step(.6,N(u*9.,9.));vec3 ch=W(u,30.);float chip=step(.86,ch.z)*smoothstep(.34,.26,ch.x+g*.12)*smoothstep(.38,.55,b);m=max(m,chip);
 vec3 r1=vec3(.27,.095,.03),r2=vec3(.46,.20,.07),r3=vec3(.10,.045,.025);vec3 ru=mix(r1,r2,g);ru=mix(ru,r3,smoothstep(.55,.75,b));
 s.a=m;s.c=mix(vec3(.80+.2*b)*mix(1.,.62,edge),ru,m);s.c=mix(s.c,vec3(.55),sc*(1.-m)*.5);
 s.h=(1.-m)*.9+m*g*.75+b*.1-sc*.2;s.r=mix(.34+.24*b+.2*edge,.88+.1*g,m);s.m=mix(.18,.02,m);s.ao=1.-edge*.3-m*.1;return s;}`],
plaster:[512,3,`S surf(vec2 u){S s;float a=F(u,3.),g=F(u,70.),b=F(u,16.);vec3 k=W(u+vec2(a*.08),4.);float cr=smoothstep(.014,0.,k.y)*step(.55,b+.1*a);
 float drip=smoothstep(.55,.85,N(vec2(u.x*26.,u.y*3.),26.*1.))*smoothstep(.4,.7,a);s.h=g*.7+b*.4-cr;s.c=vec3(.80+.2*a)*(1.-.16*drip)*(1.-.4*cr)*(.93+.1*g);s.c.b*=.97;s.r=.86;s.m=0.;s.ao=1.-cr*.5;s.a=1.;return s;}`],
paver:[512,4,`S surf(vec2 u){S s;vec2 p=u*vec2(8.,16.);float row=floor(p.y);p.x+=.5*mod(row,2.);vec2 i=floor(p),f=fract(p);i.x=mod(i.x,8.);float id=h1(i+3.);
 float e=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y));float b=smoothstep(.02,.13,e);float g=F(u,50.),a=F(u,4.);s.h=b+g*.3+id*.12;
 vec3 c=mix(vec3(.43,.37,.31),vec3(.50,.28,.2),step(.72,id));s.c=c*(.75+.35*id*.6+.25*g);s.c=mix(vec3(.17,.13,.1),s.c,b);s.c=mix(s.c,vec3(.55,.41,.26),smoothstep(.45,.75,a)*.5);s.r=.86;s.m=0.;s.ao=.45+.55*b;s.a=1.;return s;}`],
stone:[512,5,`S surf(vec2 u){S s;vec2 p=u*vec2(6.,10.);float row=floor(p.y);p.x+=.5*mod(row,2.);vec2 i=floor(p),f=fract(p);i.x=mod(i.x,6.);float id=h1(i+9.);float e=min(min(f.x,1.-f.x)*1.6,min(f.y,1.-f.y));float b=smoothstep(.0,.06,e),d=smoothstep(.05,.42,e);float g=F(u,40.),a=F(u,3.);s.h=b*.6+d*(.8+.5*id)+g*.7*b;s.c=vec3(.86,.82,.74)*(.72+.2*id+.2*g)*mix(.55,1.,b)*(.9+.2*a);s.r=.88;s.m=0.;s.ao=.5+.5*b;s.a=1.;return s;}`],
slab:[1024,4,`S surf(vec2 u){S s;vec2 p=u*6.,i=floor(p),f=fract(p);i=mod(i,6.);float id=h1(i+2.);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y))+(F(u,30.)-.5)*.02;float b=smoothstep(.012,.04,e);vec3 k=W(u+vec2(F(u,6.))*.05,14.);float br=step(.62,h1(i+17.));float cr=smoothstep(.05,0.,k.y)*br;float st=smoothstep(.47,.55,F(u+.2,5.)+.10*id),g=F(u,64.);
 float hole=smoothstep(.60,.64,F(u+.6,7.))*step(.7,h1(i+31.));s.h=b*.8+g*.35+id*.2-cr*.7-hole*.9;s.c=mix(vec3(.185,.17,.15),vec3(.45,.43,.39),st)*(.75+.3*id+.2*g);s.c=mix(vec3(.17,.13,.09),s.c,b*(1.-cr*.8));s.c=mix(s.c,vec3(.36,.30,.22)*(.6+g),hole);s.r=.62+.28*st;s.m=0.;s.ao=.5+.5*b*(1.-cr*.6)-hole*.2;s.a=1.;return s;}`],
wave:[512,6,`S surf(vec2 u){S s;s.h=F(u+vec2(F(u,4.)*.06),7.)*.8+R(u,5.)*.35;s.c=vec3(s.h);s.r=0.;s.m=0.;s.ao=1.;s.a=1.;return s;}`],
caustic:[512,1,`S surf(vec2 u){S s;vec2 w=u+vec2(F(u,5.),F(u+.33,5.))*.13;vec3 k=W(w,7.),j=W(w+.21,11.);float c=pow(1.-smoothstep(0.,.34,k.y),2.6)+.55*pow(1.-smoothstep(0.,.3,j.y),2.6);s.h=0.;s.c=vec3(c*.7);s.r=0.;s.m=0.;s.ao=1.;s.a=1.;return s;}`]
};
export async function bakeAll(R,tick){
 const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));sc.add(q);const T={};
 for(const k in K){const[size,str,src]=K[k];
  const m=q.material=new THREE.ShaderMaterial({vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:HEAD+src+TAIL,uniforms:{uMode:{value:0},uPx:{value:1/size},uStr:{value:str}},depthTest:false,blending:THREE.NoBlending});
  const mk=mode=>{const rt=new THREE.WebGLRenderTarget(size,size,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,depthBuffer:false,anisotropy:Math.min(8,R.capabilities.getMaxAnisotropy())});m.uniforms.uMode.value=mode;R.setRenderTarget(rt);R.render(sc,cam);return rt.texture};
  T[k]=k=='caustic'?{map:mk(0)}:k=='wave'?{normal:mk(1)}:{map:mk(0),normal:mk(1),orm:mk(2)};
  R.setRenderTarget(null);m.dispose();await tick()}
 return T}
