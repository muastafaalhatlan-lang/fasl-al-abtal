// Records the morning-board encouragement clips (voice/mb-s1-*.mp3, voice/mb-s2-*.mp3) with the platform's ElevenLabs voice.
//   node tools/voice-mb.js   (key injected by the session proxy, or ELEVEN_API_KEY=...)
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const OUT=path.join(__dirname,'..','voice'),KEY=process.env.ELEVEN_API_KEY||'proxy-injected',VOICE=JSON.parse(fs.readFileSync(path.join(OUT,'voice.json'),'utf8')).voice;
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'eleven-'));
const CLIPS={
  'mb-s1-1':'أَحْسَنْتَ يَا بَطَلُ! هٰذِهِ نَجْمَةٌ لَكَ.',
  'mb-s1-2':'رَائِعٌ! نَجْمَةٌ جَمِيلَةٌ، اسْتَمِرَّ يَا بَطَلُ.',
  'mb-s1-3':'مُمْتَازٌ! أَنْتَ تَسْتَحِقُّ نَجْمَةً.',
  'mb-s2-1':'وَاااوْ! نَجْمَتَانِ لِلْبَطَلِ الْمُمَيَّزِ!',
  'mb-s2-2':'إِبْدَاعٌ رَائِعٌ! تَسْتَحِقُّ نَجْمَتَيْنِ، أَنْتَ بَطَلٌ خَارِقٌ!',
  'mb-s2-3':'مَا شَاءَ اللّٰهُ! نَجْمَتَانِ لَكَ، أَنَا فَخُورٌ بِكَ!'
};
let n=0;for(const [name,text] of Object.entries(CLIPS)){const f=path.join(OUT,name+'.mp3');if(fs.existsSync(f))continue;const raw=path.join(TMP,'raw.mp3');
  fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text,model_id:'eleven_multilingual_v2',voice_settings:{stability:0.45,similarity_boost:0.8,style:0.5}}));
  const code=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}','https://api.elevenlabs.io/v1/text-to-speech/'+VOICE+'?output_format=mp3_44100_128']).toString();
  if(code!=='200')throw new Error('HTTP '+code+' '+fs.readFileSync(raw,'utf8').slice(0,200));
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ac','1','-b:a','64k',f]);n++}
console.log('recorded',n);
