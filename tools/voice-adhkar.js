// Records the daily morning adhkar for the morning board (voice/adhkar/a<N>.mp3) with the platform's ElevenLabs voice.
//   node tools/voice-adhkar.js   (key injected by the session proxy, or ELEVEN_API_KEY=...)
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'voice','adhkar'),KEY=process.env.ELEVEN_API_KEY||'proxy-injected',VOICE=JSON.parse(fs.readFileSync(path.join(ROOT,'voice','voice.json'),'utf8')).voice;
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'eleven-'));fs.mkdirSync(OUT,{recursive:true});
const LIST=require('./adhkar.json');
let n=0;LIST.forEach((d,i)=>{const f=path.join(OUT,'a'+(i+1)+'.mp3');if(fs.existsSync(f))return;const raw=path.join(TMP,'raw.mp3');
  fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text:d.t,model_id:'eleven_multilingual_v2',voice_settings:{stability:0.7,similarity_boost:0.8,style:0.15}}));
  const code=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}','https://api.elevenlabs.io/v1/text-to-speech/'+VOICE+'?output_format=mp3_44100_128']).toString();
  if(code!=='200')throw new Error('HTTP '+code+' '+fs.readFileSync(raw,'utf8').slice(0,200));
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ac','1','-b:a','64k',f]);n++});
console.log('recorded',n,'of',LIST.length);
