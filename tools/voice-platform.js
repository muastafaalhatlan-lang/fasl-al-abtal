// Records the words the platform games speak (اسمع واختر، تتبّع الحرف) into voice/<key>.mp3,
// with the same ElevenLabs voice as the other games. Adds the new keys to voice/list.json.
//   node tools/voice-platform.js            (key injected by the session proxy, or ELEVEN_API_KEY=...)
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'voice');
eval(fs.readFileSync(path.join(__dirname,'voice-key.js'),'utf8'));
const KEY=process.env.ELEVEN_API_KEY||'proxy-injected',VOICE=JSON.parse(fs.readFileSync(path.join(OUT,'voice.json'),'utf8')).voice;
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'eleven-'));
const PHRASES=[...require('./voice-platform-phrases.json')];
function speak(text,out){const raw=path.join(TMP,'raw.mp3');fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text,model_id:'eleven_multilingual_v2',voice_settings:{stability:0.6,similarity_boost:0.8,style:0.15,use_speaker_boost:true,speed:0.85}}));
  const code=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}',`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_64`]).toString();
  if(code!=='200')throw new Error('HTTP '+code+' '+(fs.existsSync(raw)?fs.readFileSync(raw,'utf8').slice(0,200):''));
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5','-ac','1','-ar','24000','-b:a','40k',out])}
let n=0;for(const t of PHRASES){const k=voiceKey(t),f=path.join(OUT,k+'.mp3');if(fs.existsSync(f))continue;speak(normVoice(t),f);n++}
const list=new Set(JSON.parse(fs.readFileSync(path.join(OUT,'list.json'),'utf8')));PHRASES.forEach(t=>{const k=voiceKey(t);if(fs.existsSync(path.join(OUT,k+'.mp3')))list.add(k)});
fs.writeFileSync(path.join(OUT,'list.json'),JSON.stringify([...list]));console.log('recorded',n,'of',PHRASES.length,'· list',list.size);
