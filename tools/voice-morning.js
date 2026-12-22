// Records «📣 رسالة الصباح» in the teacher's own voice (KQKP0sZFuk8yJRdL9aQl):
//   voice/morning/msgs.json -> voice/morning/m01.mp3 … (index.html reads the same list)
//   node tools/voice-morning.js [--redo] [--only 3,7]   (key injected by the session proxy)
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..','voice','morning'),KEY=process.env.ELEVEN_API_KEY||'proxy-injected',VOICE='KQKP0sZFuk8yJRdL9aQl';
const REDO=process.argv.includes('--redo'),oi=process.argv.indexOf('--only'),ONLY=oi>0?new Set(process.argv[oi+1].split(',').map(Number)):null;
const MSGS=JSON.parse(fs.readFileSync(path.join(ROOT,'msgs.json'),'utf8'));
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'eleven-'));fs.mkdirSync(ROOT,{recursive:true});
let n=0;MSGS.forEach((text,i)=>{const id=String(i+1).padStart(2,'0'),f=path.join(ROOT,'m'+id+'.mp3');
  if(ONLY&&!ONLY.has(i+1))return;if(fs.existsSync(f)&&!REDO&&!ONLY)return;const raw=path.join(TMP,'raw.mp3');
  fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text,model_id:'eleven_multilingual_v2',voice_settings:{stability:0.5,similarity_boost:0.85,style:0.3,use_speaker_boost:true}}));
  const code=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}','https://api.elevenlabs.io/v1/text-to-speech/'+VOICE+'?output_format=mp3_44100_128']).toString();
  if(code!=='200')throw new Error(id+': HTTP '+code+' '+fs.readFileSync(raw,'utf8').slice(0,200));
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ac','1','-b:a','64k',f]);n++;console.log('✓ m'+id)});
console.log('recorded',n);
