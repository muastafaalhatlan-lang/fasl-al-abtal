/* Recorded car engines, skids, explosions and rockets (credits in the pause screen), mixed live. */
const FILES={low:'engine_low.wav',high:'engine_high.wav',nitLoop:'nitro_loop.wav',fly:'rocket_fly.wav',skid:'skid.wav',water:'water.wav',nitOn:'nitro_on.mp3',nitOff:'nitro_off.mp3',launch:'rocket_launch.mp3',boom1:'explosion_1.mp3',boom2:'explosion_2.mp3',crash:'crash.mp3',bump:'bump.mp3',crate:'crate.mp3',glueShot:'glue_shot.mp3',glueHit:'glue_hit.mp3',splash:'splash.mp3',ignition:'ignition.mp3',rev:'rev.mp3',zap:'zap.mp3',wave:'wave.mp3',ink:'ink.mp3'};
const FL=67.1,FH=168.1; // firing frequency of the two recorded loops
const TOP=[12,21,31,41,50];
export function makeAudio(){let B_out,c=null,mg,out,rv,E=null,on=true,nl=null,gear=0,rpm=.2,cut=0,blip=0,last=0,wet_=false;const B={},riv=[];
 const G=(v=1)=>{const g=c.createGain();g.gain.value=v;return g},Bq=(t,f,q=1,g=0)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.gain.value=g;return b};
 const loop=(k,to,v=0)=>{const s=c.createBufferSource(),g=G(v);s.buffer=B[k];s.loop=true;s.connect(g).connect(to);s.start(0,Math.random()*B[k].duration);return{s,g}};
 const curve=k=>{const a=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;a[i]=Math.tanh(x*k+.12)-Math.tanh(.12)}return a};
 async function prepare(tick){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{c=new A({latencyHint:'interactive'})}catch{return}
  let bad=0;await Promise.all(Object.entries(FILES).map(async([k,f])=>{try{const r=await fetch(new URL('../snd/'+f,import.meta.url));if(!r.ok)throw 0;const a=await r.arrayBuffer();B[k]=await new Promise((y,n)=>c.decodeAudioData(a,y,n))}catch(e){bad++;console.warn('sound',f,e)}await tick()}));
  mg=c.createDynamicsCompressor();mg.threshold.value=-10;mg.ratio.value=3;mg.attack.value=.003;mg.release.value=.16;out=G(1);const lm=c.createDynamicsCompressor(),tr=G(.72);lm.threshold.value=-4;lm.knee.value=2;lm.ratio.value=20;lm.attack.value=.001;lm.release.value=.09;mg.connect(tr).connect(lm).connect(out).connect(c.destination);B_out=out;
  const ir=c.createBuffer(2,c.sampleRate*1.2|0,c.sampleRate);for(let h=0;h<2;h++){const d=ir.getChannelData(h);let y=0;for(let i=0;i<d.length;i++){const t=i/c.sampleRate;y+=(Math.random()*2-1-y)*(.08+.6*Math.exp(-t*4));d[i]=t<.008?0:y*Math.exp(-t/.24)}}rv=c.createConvolver();rv.buffer=ir;rv.connect(G(.8)).connect(mg);
  if(!B.low||!B.high)return;
  /* player engine: two recordings cross-faded by revs + an octave-down copy for V8 weight, driven like an open exhaust */
  const sum=G(1),pre=Bq('lowshelf',110,1,4),mid=Bq('peaking',520,.7,7),ws=c.createWaveShaper(),lp=Bq('lowpass',2400,.7),g=G(0),dk=G(1),hp=Bq('highpass',62);ws.curve=curve(2.6);ws.oversample='2x';sum.connect(pre).connect(mid).connect(ws).connect(lp).connect(hp).connect(g).connect(dk).connect(mg);g.connect(G(.10)).connect(rv);
  E={sum,lp,g,dk,low:loop('low',sum),high:loop('high',sum),sub:loop('high',sum)};
  if(B.skid)E.skid=loop('skid',mg);if(B.water)E.water=loop('water',mg);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);let y=0;for(let i=0;i<d.length;i++){y+=(Math.random()*2-1-y)*.25;d[i]=y}B.noise=nb;const wf=Bq('bandpass',420,.4),rf=Bq('lowpass',210,.7);wf.connect(mg);rf.connect(mg);E.wind=loop('noise',wf);E.road=loop('noise',rf);
  for(let i=0;i<5;i++){const s=G(1),k=c.createWaveShaper(),f=Bq('lowpass',2500,.6),v=G(0),p=c.createStereoPanner?c.createStereoPanner():G(1);k.curve=curve(2.2);s.connect(Bq('peaking',380,.8,5)).connect(k).connect(f).connect(v).connect(p).connect(mg);riv.push({a:loop('high',s,.8),b:loop('low',s,.3),f,v,p,r:.2,g:0,base:[.92,1.06,.84,1.0,1.12][i]})}}
 const S=(p,x,k=.04)=>p.setTargetAtTime(x,c.currentTime,k);
 function voice(k,{v=1,pan=0,rate=1,wet=.15,far=0,loop:lo=false}={}){if(k=='boom')k=Math.random()<.5?'boom1':'boom2';if(!c||!on||!B[k])return null;const s=c.createBufferSource(),g=G(v),f=Bq('lowpass',far?Math.max(600,15000/(1+far/18)):18000,.5);s.buffer=B[k];s.loop=lo;s.playbackRate.value=rate;const p=c.createStereoPanner?c.createStereoPanner():null;s.connect(f).connect(g);if(p){p.pan.value=pan;g.connect(p).connect(mg)}else g.connect(mg);if(wet)g.connect(G(wet)).connect(rv);s.start();
  return{move(V,P,R,D){S(g.gain,V,.03);p&&S(p.pan,P);S(s.playbackRate,R,.05);S(f.frequency,Math.max(600,15000/(1+D/18)),.05)},end(T=.06){const t=c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,T);s.stop(t+T*6)}}}
 const dip=(to,T)=>{if(!E)return;const g=E.dk.gain,t=c.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(to,t,.015);g.setTargetAtTime(1,t+T,.2)};
 const tone=(f,t,v=.25,type='triangle',d=0)=>{if(!c||!on)return;const o=c.createOscillator(),g=G(0),n=c.currentTime+d;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.01);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(mg);o.start(n);o.stop(n+t+.05)};
 return{prepare,voice,dip,tone,get ctx(){return c},get master(){return B_out},get rpm(){return rpm},get gear(){return gear},get loaded(){return Object.keys(B).length},
 init(){c?.resume?.()},rev(){blip=1},ignite(){voice('ignition',{v:.9,wet:.1})},
 nitro(a){if(a&&!nl){voice('nitOn',{v:1.1,wet:.2});nl=voice('nitLoop',{v:0,loop:true,wet:.08});nl?.move(.62,0,1,0);dip(.6,.3)}else if(!a&&nl){nl.end(.05);nl=null;voice('nitOff',{v:.85,wet:.2})}},nitroRate(r){nl?.move(.62,0,r,0)},stopAll(){nl?.end(.03);nl=null;blip=0;gear=0},
 get on(){return on},toggle(){on=!on;if(out)out.gain.value=on?1:0;return on},suspend(){c?.suspend()},resume(){c?.resume()},
 rivals(L){if(!c)return;L.forEach((o,i)=>{const r=riv[i];if(!r)return;while(r.g<4&&o.v>TOP[r.g]*.97)r.g++;while(r.g>0&&o.v<TOP[r.g-1]*.8)r.g--;const t=.24+.76*Math.min(1.05,o.v/TOP[r.g]);r.r+=(t-r.r)*.3;const F=(56+r.r*205)*r.base*o.dop;S(r.a.s.playbackRate,F/FH,.05);S(r.b.s.playbackRate,F/FL*.5+.3,.05);S(r.v.gain,.34/(1+(o.d/11)**1.7),.06);S(r.f.frequency,Math.max(350,4200/(1+o.d/22)),.06);if(r.p.pan)S(r.p.pan,o.p,.06)})},
 set(v,thr,nit,skid,wat,sand){if(!E)return;const t=c.currentTime,dt=Math.min(.1,Math.max(0,t-last));last=t;cut=Math.max(0,cut-dt);blip=Math.max(0,blip-dt*1.7);
  if(!cut){if(gear<4&&v>TOP[gear]*.97){gear++;cut=.15}else if(gear>0&&v<TOP[gear-1]*.78){gear--;cut=.07}}
  const goal=Math.min(1.12,.13+.87*Math.min(1.06,v/TOP[gear]+(v<4&&thr?.35:0)))+Math.sin(blip*Math.PI)*.62+nit*.08+sand*.05*Math.random();rpm+=(goal-rpm)*Math.min(1,dt*(cut?9:15));
  const F=54+rpm*228+(Math.random()-.5)*(2+rpm*2.5),x=Math.min(1,Math.max(0,(F-92)/70)),load=Math.min(1,(cut?.15:thr)*.75+blip+nit*.4);
  S(E.low.s.playbackRate,F/FL,.03);S(E.high.s.playbackRate,F/FH,.03);S(E.sub.s.playbackRate,F/FH*.5,.03);S(E.low.g.gain,Math.cos(x*1.57)*.95,.05);S(E.high.g.gain,Math.sin(x*1.57)*.9,.05);S(E.sub.g.gain,x*.55,.05);
  S(E.lp.frequency,650+load*2100+rpm*1500+nit*1500,.05);S(E.g.gain,.17+load*.17+rpm*.05,.04);
  S(E.wind.g.gain,Math.min(.3,v*v*.00013));S(E.road.g.gain,Math.min(.5,v*.0055*(1+sand*1.6)));if(E.skid)S(E.skid.g.gain,Math.min(.55,Math.max(0,skid-.25)*.75)*(1-sand));if(E.water)S(E.water.g.gain,wat*.6);if(wat>0&&!wet_&&v>5)voice('splash',{v:.8});wet_=wat>0}}}
