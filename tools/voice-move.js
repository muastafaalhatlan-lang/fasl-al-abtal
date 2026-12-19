// Records the morning-board movement clips with «سلامة» (0pDT8WvJXiBq0hxYB2Cp):
//   voice/move/*.mp3   (تمارين ريفو الخفيفة)
//   voice/breath/*.mp3 (تنفّس مع البالون)
//   node tools/voice-move.js [--redo]   (key injected by the session proxy, or ELEVEN_API_KEY=...)
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..','voice'),KEY=process.env.ELEVEN_API_KEY||'proxy-injected',VOICE='0pDT8WvJXiBq0hxYB2Cp';
const REDO=process.argv.includes('--redo');
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'eleven-'));
const CLIPS={
  'move/intro':'هَيَّا يَا أَبْطَالُ! قِفُوا بِجَانِبِ مَقَاعِدِكُمْ، وَتَمَرَّنُوا مَعَ رِيفُو.',
  'move/march':'نَمْشِي فِي مَكَانِنَا، وَنَرْفَعُ الرُّكْبَتَيْنِ.',
  'move/reach':'مُدُّوا أَيْدِيَكُمْ إِلَى السَّمَاءِ… أَعْلَى… أَعْلَى!',
  'move/updown':'نَرْفَعُ أَيْدِيَنَا، ثُمَّ نُنْزِلُهَا.',
  'move/hop':'نَقْفِزُ قَفَزَاتٍ صَغِيرَةً، مِثْلَ الْأَرْنَبِ.',
  'move/end':'أَحْسَنْتُمْ يَا أَبْطَالُ! وَالْآنَ نَجْلِسُ بِهُدُوءٍ.',
  'move/n1':'وَاحِد','move/n2':'اثْنَان','move/n3':'ثَلَاثَة','move/n4':'أَرْبَعَة','move/n5':'خَمْسَة',
  'move/n6':'سِتَّة','move/n7':'سَبْعَة','move/n8':'ثَمَانِيَة',
  'breath/intro':'هَيَّا نَتَنَفَّسُ مَعَ الْبَالُونِ.',
  'breath/in':'شَهِيقٌ… نَمْلَأُ الْبَالُونَ.',
  'breath/out':'زَفِيرٌ… بِبُطْءٍ.',
  'breath/end':'أَحْسَنْتُمْ! أَصْبَحْنَا هَادِئِينَ.'
};
let n=0;for(const [name,text] of Object.entries(CLIPS)){const f=path.join(ROOT,name+'.mp3');fs.mkdirSync(path.dirname(f),{recursive:true});if(fs.existsSync(f)&&!REDO)continue;const raw=path.join(TMP,'raw.mp3');
  fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text,model_id:'eleven_multilingual_v2',voice_settings:{stability:0.5,similarity_boost:0.85,style:0.35,use_speaker_boost:true}}));
  const code=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}','https://api.elevenlabs.io/v1/text-to-speech/'+VOICE+'?output_format=mp3_44100_128']).toString();
  if(code!=='200')throw new Error(name+': HTTP '+code+' '+fs.readFileSync(raw,'utf8').slice(0,200));
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ac','1','-b:a','64k',f]);n++;console.log('✓',name)}
console.log('recorded',n);
