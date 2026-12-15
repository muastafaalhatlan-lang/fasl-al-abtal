// Builds a PRIVATE roll-call voice pack (students' full names) for the morning board's automatic roll call.
// The pack is a JSON file the teacher imports in ⚙️ settings; it is stored only on that device and is
// never committed or published (students' full names stay off the public site).
//
//   node tools/voice-roll.js --voice <id> --names /path/outside/repo/names.txt --out /path/outside/repo/roll-voices.json
//
// names.txt: one student per line, the full name as typed in the board (optionally "full name|voweled text").
// Each clip is checked with speech-to-text and re-recorded until it is heard exactly.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i>0?process.argv[i+1]:d};
const voice=arg('voice'),namesFile=arg('names'),outFile=arg('out');
if(!voice||!namesFile||!outFile)throw new Error('pass --voice <id> --names <file> --out <file>');
const ROOT=path.resolve(__dirname,'..');
if(path.resolve(outFile).startsWith(ROOT+path.sep))throw new Error('keep the pack outside the repository (it contains students\' names)');
const KEY=process.env.ELEVEN_API_KEY||'proxy-injected',TMP=fs.mkdtempSync(path.join(os.tmpdir(),'roll-'));
// must match nameHash() in morning.html
const key=n=>n.replace(/[ً-ٰٟـ]/g,'').replace(/[أإآ]/g,'ا').replace(/\s+/g,'');
const hash=n=>{let h=0x811c9dc5;const k=key(n);for(let i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
// speech-to-text spelling variants that are not pronunciation errors: ؤ/ئ, and «تيم» written as the English word "team"
const norm=t=>String(t).replace(/\bteam\b/gi,'تيم').replace(/[ً-ٰٟـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^ء-ي]/g,'');
const sleep=s=>execFileSync('sleep',[String(s)]);
function tts(text,out,attempt){
  const model=arg('model','eleven_turbo_v2_5'),body={text,model_id:model};if(/v2_5|v3/.test(model))body.language_code='ar';if(process.argv.includes('--excited'))body.voice_settings={stability:0.3,similarity_boost:0.8,style:0.7,use_speaker_boost:true};if(attempt)body.seed=500+attempt*17;
  fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify(body));
  for(let a=0;a<5;a++){const code=execFileSync('curl',['-sS','--max-time','60','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',out,'-w','%{http_code}',
    `https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`]).toString();
    if(code==='200')return;if(code==='429'||code>='500'){sleep(5*(a+1));continue}throw new Error('HTTP '+code+' '+fs.readFileSync(out,'utf8').slice(0,200))}
  throw new Error('too many retries');
}
function stt(file){for(let a=0;a<6;a++){try{const r=JSON.parse(execFileSync('curl',['-sS','--max-time','60','-X','POST','-H','xi-api-key: '+KEY,'-F','model_id=scribe_v1','-F','language_code=ara','-F','file=@'+file,'https://api.elevenlabs.io/v1/speech-to-text']).toString());if(typeof r.text==='string')return r.text}catch(e){}sleep(3*(a+1))}return null}
const lines=fs.readFileSync(namesFile,'utf8').split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(l=>l&&!l.startsWith('#'));
let pack={voice,clips:{}};try{const old=JSON.parse(fs.readFileSync(outFile,'utf8'));if(old.voice===voice)pack=old}catch(e){}
// the class list travels inside the pack, so importing it also fills the roster on the board
pack.roster=lines.map(l=>l.split('|')[0].trim());
const bad=[];
for(const l of lines){
  const [full,say]=l.split('|').map(x=>x.trim());const h=hash(full);if(pack.clips[h])continue;
  let ok=false;
  for(let a=0;a<6&&!ok;a++){const raw=path.join(TMP,'raw.mp3'),fin=path.join(TMP,'fin.mp3');tts((say||full)+(process.argv.includes('--excited')?'!':'.'),raw,a);const t=stt(raw);
    if(t!==null&&norm(t)===norm(full)){execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-14:TP=-1.0','-ac','1','-ar','24000','-b:a','48k',fin]);
      // a name clip is never long: anything over 3.5 s means the model added extra (often non-Arabic) speech after the name
      const dur=+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',fin]).toString();
      if(dur>3.5){console.log('  retry',full,'too long:',dur.toFixed(1)+'s');continue}
      pack.clips[h]=fs.readFileSync(fin).toString('base64');ok=true}
    else console.log('  retry',full,'heard:',t)}
  if(!ok)bad.push(full);
}
fs.writeFileSync(outFile,JSON.stringify(pack));
console.log(`pack: ${Object.keys(pack.clips).length} names -> ${outFile}${bad.length?` | not clean: ${bad.join('، ')}`:''}`);
