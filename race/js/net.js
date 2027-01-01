/* Live rooms: who is here and what each car is doing. Only presence is used, so any admitted viewer can play. */
export const cleanName=s=>String(s??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069<>]/g,'').trim().slice(0,12);
export const ROOMS=['1','2','3'];
export function makeNet(){
 let api=null,room=null,off=[],code='',mine={},me='',noHost=0;const N={on:{},get room(){return room},get code(){return code},get me(){return me}};
 const call=(k,...a)=>N.on[k]?.(...a);
 N.connect=async()=>{if(api)return true;const r=await Promise.race([window.claude?.use?window.claude.use('room').catch(()=>null):import('./room-supabase.js').then(m=>m.makeRoom()).catch(()=>null),new Promise(y=>setTimeout(()=>y(null),15000))]);if(!r)return false;api=r;
  const dead=()=>{api=null;room=null;call('lost')};api.onPeers(()=>call('lobby',N.open()),dead);
  for(let i=0;i<40&&!api?.connected();i++)await new Promise(y=>setTimeout(y,150));return!!api?.connected()};
 /* the three fixed rooms, with what each room's host reports in the shared lobby */
 N.open=()=>ROOMS.map(code=>{const o={code,name:'',count:0,total:0,run:false};for(const p of api?.peers()||[]){const g=p.presence?.dmm;if(!g||p.sameTab||String(g.c)!==code)continue;const k=Math.max(0,Math.min(6,g.k|0)),t=Math.max(1,Math.min(8,g.t|0));if(t>=o.total)Object.assign(o,{name:cleanName(g.n)||'لاعب',count:k,total:t,run:!!g.r})}return o});
 N.peers=()=>(room?.peers()||[]).filter(p=>p.kind=='viewer'&&p.presence?.n!==undefined);
 N.host=()=>{const h=N.peers().filter(p=>p.presence.h).sort((a,b)=>a.peer<b.peer?-1:1)[0];return h?h.peer:null};
 N.isHost=()=>!!me&&N.host()==me;
 N.set=p=>{Object.assign(mine,p);room?.presence(p).catch(()=>{})};
 N.enter=async(c,name)=>{if(!ROOMS.includes(c))return'err';const busy=N.open().find(r=>r.code==c)?.total>0;await N.leave();room=await api.join('dammam-'+c);code=c;mine={};noHost=0;
  const un=room.onPeers(()=>{const m=room?.peers().find(p=>p.sameTab);if(m)me=m.peer;call('peers')},()=>{room=null;call('lost')});off=[un];
  // first one in becomes the host; if two arrive together, tick() keeps only one
  for(let i=0;i<(busy?24:9)&&!N.host();i++)await new Promise(y=>setTimeout(y,130));if(!room)return'err';if(N.peers().filter(p=>!p.sameTab).length>=8){await N.leave();return'full'}
  N.set({n:name,h:N.host()?null:1});return'ok'};
 N.leave=async()=>{const r=room;off.forEach(f=>f());off=[];room=null;code='';me='';api?.presence({dmm:null}).catch(()=>{});if(r)await r.leave().catch(()=>{})};
 /* host upkeep: advertise the room, and hand the host role to the lowest peer if the host left */
 N.tick=(run)=>{if(!room||!api)return;const ps=N.peers();if(!N.host()){if(++noHost>4&&ps.length&&ps.map(p=>p.peer).sort()[0]==me){N.set({h:1});noHost=0}}else noHost=0;const lead=N.isHost();
  if(!lead&&mine.h&&N.host())N.set({h:null});const ad=lead?JSON.stringify({c:code,n:mine.n,k:ps.filter(p=>!p.presence.w).length,t:ps.length,r:run?1:0}):'';if(ad!==N.ad){N.ad=ad;api.presence({dmm:lead?JSON.parse(ad):null}).catch(()=>{})}};
 return N}
