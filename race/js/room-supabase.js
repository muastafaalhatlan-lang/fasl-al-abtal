/* The same room interface as the Claude one, for the class platform: Supabase Realtime only introduces the
   players to each other (who is here, which room), then the cars talk directly device to device (WebRTC).
   If a direct link cannot be made, that pair falls back to a slow relay, to keep Supabase usage tiny. */
const SB_URL='https://ivqxjswamlqwmrkirmqo.supabase.co',SB_KEY='sb_publishable_94PDmT9UTFbuUNigLrnV2A_0ztOFaVj';
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],FAST=['s','ev','rid'],ID=Math.random().toString(36).slice(2,12)+Math.random().toString(36).slice(2,6);
let sb=null;
const lib=()=>window.supabase?Promise.resolve():new Promise((y,n)=>{const e=document.createElement('script');e.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';e.onload=y;e.onerror=n;document.head.append(e)});
function channel(name,mesh){
 const L=new Set(),slow=new Map(),fast=new Map(),links=new Map();let mine={},live=false,gone=false,snap=[],ping=0,trk=0,sent='',relayT=0,relayS='',seq=0;
 const ch=sb.channel(name,{config:{broadcast:{self:false},presence:{key:ID}}});
 const build=()=>{const o=[];const add=(id,p)=>o.push(Object.freeze({peer:id,by:null,isMe:id==ID,sameTab:id==ID,kind:'viewer',guest:false,updatedAt:Date.now(),presence:Object.freeze(p)}));add(ID,{...mine});for(const[id,p]of slow)add(id,{...p,...fast.get(id)?.p});return snap=Object.freeze(o)};
 const fire=()=>{if(gone||ping)return;ping=setTimeout(()=>{ping=0;const peers=build();for(const l of L)l.f({peers,joined:[],left:[],updated:[]})},16)};
 const pick=f=>{const o={};for(const k in mine)if(FAST.includes(k)==f)o[k]=mine[k];return o};
 const track=()=>{if(trk||!live)return;trk=setTimeout(()=>{trk=0;if(gone||!live)return;const p=pick(false),z=JSON.stringify(p);if(z===sent)return;sent=z;Object.keys(p).length?ch.track({p}):ch.untrack()},250)};
 const hear=(id,m)=>{const o=fast.get(id);if(o&&m.q<=o.q)return;fast.set(id,{q:m.q,p:m.p});fire()};
 const all=()=>JSON.stringify({q:++seq,p:pick(true)});
 const open=l=>l&&l.dc?.readyState=='open';
 function push(){if(!mesh||!live)return;const m=all();let weak=false;for(const id of slow.keys()){const l=links.get(id);if(open(l)){if(l.dc.bufferedAmount<24000)try{l.dc.send(m)}catch{}}else weak=true}
  if(weak&&Date.now()-relayT>300){const z=JSON.stringify(pick(true));if(z!==relayS){relayS=z;relayT=Date.now();ch.send({type:'broadcast',event:'f',payload:{from:ID,...JSON.parse(m)}})}}}
 /* the lower id calls the higher one; candidates travel inside one offer and one answer */
 const full=pc=>new Promise(y=>{if(pc.iceGatheringState=='complete')return y();const t=setTimeout(y,1800);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);y()}})});
 const wire=(l,id,dc)=>{l.dc=dc;dc.onmessage=e=>{if(typeof e.data!='string'||e.data.length>6000)return;try{const m=JSON.parse(e.data);if(m&&typeof m.q=='number'&&m.p&&typeof m.p=='object')hear(id,{q:m.q,p:{s:m.p.s,ev:m.p.ev,rid:m.p.rid}})}catch{}};dc.onopen=()=>{try{dc.send(all())}catch{}}};
 const drop=id=>{const l=links.get(id);if(l){links.delete(id);try{l.pc.close()}catch{}}};
 function make(id){drop(id);const pc=new RTCPeerConnection({iceServers:ICE}),l={pc,dc:null,t:Date.now(),n:0};links.set(id,l);pc.onconnectionstatechange=()=>{if(pc.connectionState=='failed'&&links.get(id)==l){drop(id);if(ID<id&&(tries.get(id)||0)<3)setTimeout(()=>slow.has(id)&&call(id),1500)}};return l}
 const tries=new Map();
 async function call(id){tries.set(id,(tries.get(id)||0)+1);const l=make(id);wire(l,id,l.pc.createDataChannel('car',{ordered:false,maxRetransmits:0}));try{await l.pc.setLocalDescription(await l.pc.createOffer());await full(l.pc);if(links.get(id)==l)ch.send({type:'broadcast',event:'sig',payload:{to:id,from:ID,d:l.pc.localDescription.toJSON()}})}catch{drop(id)}}
 async function signal(m){if(!m||m.to!==ID||gone||typeof m.from!='string')return;try{if(m.d.type=='offer'){const l=make(m.from);l.pc.ondatachannel=e=>wire(l,m.from,e.channel);await l.pc.setRemoteDescription(m.d);await l.pc.setLocalDescription(await l.pc.createAnswer());await full(l.pc);ch.send({type:'broadcast',event:'sig',payload:{to:m.from,from:ID,d:l.pc.localDescription.toJSON()}})}else{const l=links.get(m.from);if(l&&l.pc.signalingState=='have-local-offer')await l.pc.setRemoteDescription(m.d)}}catch{}}
 ch.on('presence',{event:'sync'},()=>{const st=ch.presenceState(),now=new Set();for(const id in st){if(id==ID)continue;const p=st[id][st[id].length-1]?.p;if(!p||typeof p!='object')continue;now.add(id);slow.set(id,p);if(mesh&&window.RTCPeerConnection&&!links.has(id)&&ID<id&&!tries.has(id))call(id)}for(const id of[...slow.keys()])if(!now.has(id)){slow.delete(id);fast.delete(id);tries.delete(id);drop(id)}fire()});
 if(mesh){ch.on('broadcast',{event:'sig'},({payload})=>signal(payload));ch.on('broadcast',{event:'f'},({payload:m})=>{if(m&&typeof m.from=='string'&&typeof m.q=='number'&&m.p&&slow.has(m.from))hear(m.from,m)})}
 const bye=()=>{try{ch.untrack();sb.removeChannel(ch)}catch{}};addEventListener('pagehide',bye);
 const ready=new Promise((y,n)=>{const t=setTimeout(()=>n(Error('timeout')),12000);ch.subscribe(s=>{if(s=='SUBSCRIBED'){live=true;clearTimeout(t);sent='';track();y()}else if(s=='CHANNEL_ERROR'||s=='TIMED_OUT'||s=='CLOSED')live=false})});
 build();
 return{ready,name,peers:()=>snap,connected:()=>live,links,onPeers(f,err){const l={f,err};L.add(l);setTimeout(()=>f({peers:snap,joined:snap,left:[],updated:[]}),0);return()=>L.delete(l)},
  async presence(patch){let s=false,q=false;for(const k in patch){patch[k]===null?delete mine[k]:mine[k]=patch[k];FAST.includes(k)?q=true:s=true}build();if(s)track();if(q)push();fire()},
  async leave(){gone=true;live=false;L.clear();for(const id of[...links.keys()])drop(id);removeEventListener('pagehide',bye);bye()}}}
export async function makeRoom(){await lib();sb=sb||window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false,storageKey:'fasl-dmm'}});const lobby=channel('fasl-dmm-lobby-v1',false);await lobby.ready;lobby.join=async n=>{const r=channel('fasl-'+n,true);await r.ready;return r};return lobby}
