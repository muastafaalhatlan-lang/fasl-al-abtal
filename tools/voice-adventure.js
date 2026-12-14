// يسجّل أصوات «المهمة الأسطورية – أبطال القراءة» بصوت «ريان» (ElevenLabs) في voice/adventure/<key>.mp3
//   node tools/voice-adventure.js            (يسجّل الناقص أو ما تغيّر نصّه فقط)
//   node tools/voice-adventure.js --dry      (يعرض عدد الأحرف دون تسجيل)
//   node tools/voice-adventure.js --redo 'w\d-p\d'   (يعيد تسجيل المفاتيح المطابقة حتى لو لم تتغيّر حروفها، مثلاً بعد تعديل التشكيل)
// المفتاح يحقنه وسيط الجلسة؛ يحتاج curl و ffmpeg.
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),{execFileSync}=require('child_process');
global.window={};require('../adventure-data.js');const ADV=window.ADV;
const OUT=path.join(__dirname,'..','voice','adventure');fs.mkdirSync(OUT,{recursive:true});
const MAN=path.join(OUT,'manifest.json');const man=fs.existsSync(MAN)?JSON.parse(fs.readFileSync(MAN,'utf8')):{};
const KEY=process.env.ELEVEN_API_KEY||'proxy-injected',TMP=fs.mkdtempSync(path.join(os.tmpdir(),'adv-'));
// البصمة تتجاهل الحركات وعلامات الترقيم: تعديل التشكيل وحده لا يستدعي إعادة التسجيل
const bare=t=>t.replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[^\u0621-\u064A ]/g,'').replace(/\s+/g,' ').trim();
const h=t=>crypto.createHash('md5').update(ADV.voice+'|'+bare(t)).digest('hex').slice(0,10);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function speak(text,out){
  for(let a=0;a<6;a++){const raw=path.join(TMP,'raw.mp3');fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text,model_id:'eleven_multilingual_v2',
      voice_settings:{stability:0.72,similarity_boost:0.85,style:0.12,use_speaker_boost:true,speed:0.9}}));
    const code=+execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}',
      `https://api.elevenlabs.io/v1/text-to-speech/${ADV.voice}?output_format=mp3_44100_128`]).toString();
    if(code===200){execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5','-ac','1','-ar','24000','-b:a','48k',out]);return}
    const msg=fs.existsSync(raw)?fs.readFileSync(raw,'utf8').slice(0,300):'';
    if(code===429||code>=500){console.log('  waiting',code);await sleep(5000*(a+1));continue}
    throw new Error(`HTTP ${code}: ${msg}`)}
  throw new Error('too many retries')}
(async()=>{
  const ri=process.argv.indexOf('--redo'),redo=ri>0?new RegExp('^(?:'+process.argv[ri+1]+')$'):null;
  const todo=ADV.clips().filter(([k,t])=>(redo&&redo.test(k))||man[k]!==h(t)||!fs.existsSync(path.join(OUT,k+'.mp3')));
  console.log(`${todo.length} clips, ${todo.reduce((a,x)=>a+x[1].length,0)} characters`);if(process.argv.includes('--dry'))return;
  let n=0;try{for(const [k,t] of todo){await speak(t,path.join(OUT,k+'.mp3'));man[k]=h(t);if(++n%10===0){console.log(`  ${n}/${todo.length}`);fs.writeFileSync(MAN,JSON.stringify(man,null,0))}}}
  catch(e){console.log('Stopped: '+e.message)}
  fs.writeFileSync(MAN,JSON.stringify(man,null,0));console.log('recorded',n);
})();
