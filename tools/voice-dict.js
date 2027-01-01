// Records «✍️ إملاء اليوم» with «سلامة» (0pDT8WvJXiBq0hxYB2Cp) — the clearest voice for single words (STT test: 8/8).
//   Words: every word of DLW (حرف اليوم) and DLY_W (رحلة بطلي اليومية) in index.html  ->  voice/dict/<hsh(word) hex>.mp3
//   Clips: voice/dict/intro.mp3, good, try, end, ...
//   node tools/voice-dict.js [--redo] [--check]   (--check transcribes each new clip with scribe_v1 and reports mismatches)
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..','voice','dict'),KEY=process.env.ELEVEN_API_KEY||'proxy-injected',VOICE='0pDT8WvJXiBq0hxYB2Cp';
const REDO=process.argv.includes('--redo'),CHECK=process.argv.includes('--check');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const DLW=JSON.parse(html.match(/const DLW=(\{[^\n]*\});/)[1]);
function hsh(s){let h=7;for(const c of s)h=(h*31+c.codePointAt(0))>>>0;return h}
const CLIPS={intro:'اسْتَمِعْ جَيِّدًا، ثُمَّ اكْتُبِ الْكَلِمَةَ. يُمْكِنُكَ أَنْ تَكْتُبَ عَلَى الْجِهَازِ بِإِصْبَعِكَ، أَوْ فِي دَفْتَرِكَ.',
  good:'أَحْسَنْتَ!',great:'رَائِعٌ! كِتَابَتُكَ صَحِيحَةٌ.',try:'قَرِيبٌ! حَاوِلْ مَرَّةً أُخْرَى.',look:'انْظُرْ إِلَيْهَا جَيِّدًا، وَاكْتُبْهَا فِي دَفْتَرِكَ.',
  check:'قَارِنْ كِتَابَتَكَ بِالْكَلِمَةِ الصَّحِيحَةِ.',end:'أَحْسَنْتَ يَا بَطَلُ! انْتَهَى إِمْلَاءُ الْيَوْمِ.',
  vintro:'انْظُرْ إِلَى الْكَلِمَةِ جَيِّدًا، سَتَخْتَفِي بَعْدَ ثَلَاثِ ثَوَانٍ. ثُمَّ اكْتُبْهَا عَلَى الْجِهَازِ بِإِصْبَعِكَ، أَوْ فِي دَفْتَرِكَ.'};
const jobs=[...Object.entries(CLIPS).map(([k,t])=>[k,t])];
const seen=new Set();Object.values(DLW).forEach(v=>v.split(' ').forEach(w=>{if(w&&!seen.has(w)){seen.add(w);jobs.push([hsh(w).toString(16),w])}}));
// كلمات «رحلة بطلي اليومية» (DLY_W: ملف نشاط قرائي ص١–١٢)
const DLYm=html.match(/const DLY_W='([^']*)'/);if(DLYm)DLYm[1].split(' ').forEach(w=>{if(w&&!seen.has(w)){seen.add(w);jobs.push([hsh(w).toString(16),w])}});
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'eleven-'));fs.mkdirSync(ROOT,{recursive:true});
const plain=s=>s.replace(/[\u064B-\u0652\u0670\s.!،؟?]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
let n=0;const bad=[];
for(const [name,text] of jobs){const f=path.join(ROOT,name+'.mp3');if(fs.existsSync(f)&&!REDO)continue;const raw=path.join(TMP,'raw.mp3');
  fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text,model_id:'eleven_multilingual_v2',voice_settings:{stability:0.6,similarity_boost:0.85,style:0.1,use_speaker_boost:true}}));
  const code=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}','https://api.elevenlabs.io/v1/text-to-speech/'+VOICE+'?output_format=mp3_44100_128']).toString();
  if(code!=='200'){console.log('✗',name,text,'HTTP',code);continue}
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.15','-ac','1','-b:a','64k',f]);n++;
  if(CHECK&&CLIPS[name]===undefined){try{const j=JSON.parse(execFileSync('curl',['-sS','--max-time','60','-X','POST','-H','xi-api-key: '+KEY,'-F','model_id=scribe_v1','-F','language_code=ara','-F','file=@'+f,'https://api.elevenlabs.io/v1/speech-to-text']).toString());
    if(plain(j.text||'')!==plain(text)){bad.push(name+' '+text+' → '+(j.text||''));console.log('?',name,text,'→',j.text)}}catch(e){}}}
console.log('recorded',n,'mismatch',bad.length);fs.writeFileSync(path.join(TMP,'..','dict-mismatch.txt'),bad.join('\n'));
