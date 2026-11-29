// Records the encouragement phrases (tools/cheers.txt) into voice/cheer/{c,d}NN.mp3 + list.json, checked with speech-to-text.
//   node tools/voice-cheers.js --voice <id> [--all]
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i>0?process.argv[i+1]:d};
const voice=arg('voice');if(!voice)throw new Error('pass --voice <id>');
const OUT=path.join(__dirname,'..','voice','cheer');fs.mkdirSync(OUT,{recursive:true});
const KEY=process.env.ELEVEN_API_KEY||'proxy-injected',TMP=fs.mkdtempSync(path.join(os.tmpdir(),'cheer-')),all=process.argv.includes('--all');
const norm=t=>String(t).replace(/[ً-ٰٟـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^ء-ي]/g,'');
const sim=(a,b)=>{a=norm(a);b=norm(b);const m=a.length,n=b.length;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return 1-p[n]/Math.max(m,n,1)};
const sleep=s=>execFileSync('sleep',[String(s)]);
function tts(text,out,a){const body={text,model_id:'eleven_multilingual_v2',voice_settings:{stability:0.45,similarity_boost:0.8,style:0.45,use_speaker_boost:true}};if(a)body.seed=900+a*31;
  fs.writeFileSync(path.join(TMP,'r.json'),JSON.stringify(body));
  for(let t=0;t<5;t++){const code=execFileSync('curl',['-sS','--max-time','60','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'r.json'),'-o',out,'-w','%{http_code}',`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`]).toString();
    if(code==='200')return;if(code==='429'||code>='500'){sleep(5*(t+1));continue}throw new Error('HTTP '+code+' '+fs.readFileSync(out,'utf8').slice(0,200))}}
function stt(f){for(let t=0;t<6;t++){try{const r=JSON.parse(execFileSync('curl',['-sS','--max-time','60','-X','POST','-H','xi-api-key: '+KEY,'-F','model_id=scribe_v1','-F','language_code=ara','-F','file=@'+f,'https://api.elevenlabs.io/v1/speech-to-text']).toString());if(typeof r.text==='string')return r.text}catch(e){}sleep(3*(t+1))}return ''}
const rows=fs.readFileSync(path.join(__dirname,'cheers.txt'),'utf8').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#')).map(l=>l.split('|'));
const list={c:[],d:[]},cnt={c:0,d:0};const weak=[];
for(const [k,text] of rows){const id=k+String(++cnt[k]).padStart(2,'0'),out=path.join(OUT,id+'.mp3');list[k].push(id);if(!all&&fs.existsSync(out))continue;
  let best=null;for(let a=0;a<4;a++){const raw=path.join(TMP,'raw.mp3');tts(text,raw,a);const s=sim(stt(raw),text);if(!best||s>best.s){best={s};fs.copyFileSync(raw,path.join(TMP,'best.mp3'))}if(s>=0.9)break}
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',path.join(TMP,'best.mp3'),'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-14:TP=-1.0','-ac','1','-ar','24000','-b:a','48k',out]);
  if(best.s<0.9)weak.push(id+' '+best.s.toFixed(2))}
fs.writeFileSync(path.join(OUT,'list.json'),JSON.stringify(list));
console.log(`cheers: ${list.c.length} one-star, ${list.d.length} two-star${weak.length?' | weak: '+weak.join(', '):''}`);
