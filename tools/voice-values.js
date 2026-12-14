// Records the «أخلاقي وعاداتي» clips (voice/values/<key>.mp3) in the teacher's chosen ElevenLabs voice «عبودي».
//   node tools/voice-values.js [--redo]   (key injected by the session proxy, or ELEVEN_API_KEY=...)
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'voice','values'),KEY=process.env.ELEVEN_API_KEY||'proxy-injected',VOICE='ExbaioxEQ6CmfDa8ipTU';
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'vals-'));fs.mkdirSync(OUT,{recursive:true});const redo=process.argv.includes('--redo');
const CLIPS=require('./values-voice.json');let n=0;
for(const [k,text] of Object.entries(CLIPS)){const f=path.join(OUT,k+'.mp3');if(!redo&&fs.existsSync(f))continue;const raw=path.join(TMP,'raw.mp3');
  fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text,model_id:'eleven_multilingual_v2',voice_settings:{stability:0.5,similarity_boost:0.85,style:0.35,use_speaker_boost:true}}));
  const code=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}','https://api.elevenlabs.io/v1/text-to-speech/'+VOICE+'?output_format=mp3_44100_128']).toString();
  if(code!=='200')throw new Error(k+' HTTP '+code+' '+fs.readFileSync(raw,'utf8').slice(0,200));
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-14:TP=-1.0','-ac','1','-b:a','48k',f]);n++;console.log('ok',k)}
console.log('recorded',n,'of',Object.keys(CLIPS).length);
