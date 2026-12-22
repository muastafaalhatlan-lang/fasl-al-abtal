// Records «🌙 مختبر الحركات» syllables with «سلامة» (0pDT8WvJXiBq0hxYB2Cp): each letter is recorded as one clip with pauses
// («بَ … بُ … بِ» and «بَا … بُو … بِي»), then split on the silences into voice/harakat/<name>_<f|d|k|fa|du|ki>.mp3
// (f=فتحة d=ضمة k=كسرة، fa/du/ki = مدّ بالألف/الواو/الياء). Letter names as in tools/letters-voice.json.
//   then tools/harakat-length.py shortens the short vowels and lengthens the long ones.
//   node tools/voice-harakat.js [--redo] [--only ba,qaf]
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..','voice','harakat'),KEY=process.env.ELEVEN_API_KEY||'proxy-injected',VOICE='0pDT8WvJXiBq0hxYB2Cp';
const REDO=process.argv.includes('--redo'),oi=process.argv.indexOf('--only'),ONLY=oi>0?new Set(process.argv[oi+1].split(',')):null;
const NAMES=JSON.parse(fs.readFileSync(path.join(__dirname,'letters-voice.json'),'utf8')).names;
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'eleven-'));fs.mkdirSync(ROOT,{recursive:true});
const BR=' <break time="1.0s" /> ';
function sets(l){const b=l==='هـ'?'ه':l;if(l==='أ')return [['f','d','k',['أَ','أُ','إِ']],['fa','du','ki',['آ','أُو','إِي']]];
  return [['f','d','k',[b+'َ',b+'ُ',b+'ِ']],['fa','du','ki',[b+'َا',b+'ُو',b+'ِي']]]}
function silences(f){const o=execFileSync('ffmpeg',['-nostdin','-i',f,'-af','silencedetect=noise=-40dB:d=0.4','-f','null','-'],{stdio:['ignore','pipe','pipe']}).toString();return o}
function split(raw,out){let log='';try{execFileSync('ffmpeg',['-nostdin','-i',raw,'-af','silencedetect=noise=-40dB:d=0.4','-f','null','-'],{stdio:['ignore','ignore','pipe']})}catch(e){}
  const r=require('child_process').spawnSync('ffmpeg',['-nostdin','-i',raw,'-af','silencedetect=noise=-40dB:d=0.4','-f','null','-'],{encoding:'utf8'});log=r.stderr;
  const st=[...log.matchAll(/silence_start: ([\d.]+)/g)].map(m=>+m[1]),en=[...log.matchAll(/silence_end: ([\d.]+)/g)].map(m=>+m[1]);
  const dur=+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',raw]).toString();
  // internal gaps only (ignore leading/trailing silence)
  const gaps=st.map((s,i)=>[s,en[i]??dur]).filter(([s,e])=>s>0.05&&e<dur-0.05);if(gaps.length!==2)return false;
  const cuts=[[0,gaps[0][0]+.05],[gaps[0][1]-.05,gaps[1][0]+.05],[gaps[1][1]-.05,dur]];
  cuts.forEach(([a,b],i)=>execFileSync('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-y','-ss',String(Math.max(0,a)),'-to',String(b),'-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.12','-ac','1','-b:a','64k',out[i]]));return true}
let n=0;const bad=[];
for(const [l,name] of Object.entries(NAMES)){if(ONLY&&!ONLY.has(name))continue;
  for(const [a,b,c,syl] of sets(l)){const outs=[a,b,c].map(k=>path.join(ROOT,name+'_'+k+'.mp3'));if(!REDO&&!ONLY&&outs.every(f=>fs.existsSync(f)))continue;
    let ok=false;for(let t=0;t<3&&!ok;t++){const raw=path.join(TMP,'raw.mp3');
      fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text:syl.join(BR),model_id:'eleven_multilingual_v2',voice_settings:{stability:0.6-t*.1,similarity_boost:0.85,style:0,use_speaker_boost:true}}));
      const code=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}','https://api.elevenlabs.io/v1/text-to-speech/'+VOICE+'?output_format=mp3_44100_128']).toString();
      if(code!=='200'){console.log('HTTP',code);continue}ok=split(raw,outs)}
    if(ok){execFileSync('python3',[path.join(__dirname,'harakat-length.py'),...outs]);n++;console.log('✓',name,syl.join(' '))}else{bad.push(name+' '+syl.join(' '));console.log('✗',name,syl.join(' '))}}}
console.log('recorded',n,'failed',bad.length,bad.join(' | '));
