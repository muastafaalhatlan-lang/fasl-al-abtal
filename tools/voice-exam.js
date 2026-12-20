// ورقة «اختبار لغتي التفاعلي» sheets/lughati-exam1.html
//  1) يسجّل الأصوات الناقصة في voice/exam1/<vkey>.mp3   (ريان R: الحروف والكلمات • سلامة N: التعليمات • عبودي A: التشجيع)
//  2) يضمّن الأصوات والصور (img/exam1) والخطوط (fonts/) داخل الملف نفسه، فيعمل وحده عند رفعه للمنصة كورقة تفاعلية
//   node tools/voice-exam.js [--redo] [--check]      (--check: يفرّغ كل مقطع بـ scribe_v1 ويطبع ما سُمع)
const fs=require('fs'),path=require('path'),os=require('os'),vm=require('vm'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),PAGE=path.join(ROOT,'sheets','lughati-exam1.html'),OUT=path.join(ROOT,'voice','exam1'),KEY=process.env.ELEVEN_API_KEY||'proxy-injected';
const VOICES={R:['P9Rp4muJO7V4qnTENr43',{stability:0.6,similarity_boost:0.85,style:0.2,use_speaker_boost:true}],
  A:['ExbaioxEQ6CmfDa8ipTU',{stability:0.5,similarity_boost:0.85,style:0.35,use_speaker_boost:true}],
  N:['0pDT8WvJXiBq0hxYB2Cp',{stability:0.5,similarity_boost:0.8,style:0.3,use_speaker_boost:true}]};
const redo=process.argv.includes('--redo'),check=process.argv.includes('--check');
let src=fs.readFileSync(PAGE,'utf8');const m=src.match(/\/\*<EXAM-DATA>\*\/([\s\S]*?)\/\*<\/EXAM-DATA>\*\//);if(!m)throw new Error('EXAM-DATA block not found');
const ctx={};vm.createContext(ctx);vm.runInContext(m[1]+';this.C=allClips();this.vkey=vkey;',ctx);const clips=ctx.C;
fs.mkdirSync(OUT,{recursive:true});const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'exam-'));let n=0;
const dur=f=>+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).toString();
for(const [v,t] of clips){const k=ctx.vkey(t),f=path.join(OUT,k+'.mp3');if(!redo&&fs.existsSync(f))continue;const raw=path.join(TMP,'raw.mp3');
  for(let tries=0;;tries++){
    fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text:t,model_id:'eleven_multilingual_v2',voice_settings:VOICES[v][1]}));
    const code=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}','https://api.elevenlabs.io/v1/text-to-speech/'+VOICES[v][0]+'?output_format=mp3_44100_128']).toString();
    if(code!=='200')throw new Error(k+' HTTP '+code+' '+fs.readFileSync(raw,'utf8').slice(0,200));
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.08,loudnorm=I=-14:TP=-1.0','-ac','1','-b:a','40k',f]);
    const d=dur(f),max=1.6+t.replace(/[ً-ْٰ]/g,'').length*0.16;
    if(d<=max||tries>=2){if(d>max)console.warn('\nlong clip',k,d.toFixed(1)+'s',t);break}}
  n++;process.stdout.write('.')}
console.log('\nrecorded',n,'of',clips.length);
const keep=new Set(clips.map(([,t])=>ctx.vkey(t)));
for(const f of fs.readdirSync(OUT))if(/^[0-9a-f]{8}\.mp3$/.test(f)&&!keep.has(f.slice(0,8))){fs.unlinkSync(path.join(OUT,f));console.log('removed',f)}
fs.writeFileSync(path.join(OUT,'index.json'),'{\n'+clips.map(([v,t])=>JSON.stringify(ctx.vkey(t))+':'+JSON.stringify([v,t])).join(',\n')+'\n}\n');
if(check){for(const [v,t] of clips){const f=path.join(OUT,ctx.vkey(t)+'.mp3');
  const out=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-F','model_id=scribe_v1','-F','language_code=ara','-F','file=@'+f,'https://api.elevenlabs.io/v1/speech-to-text']).toString();
  let txt='';try{txt=JSON.parse(out).text}catch(e){txt=out.slice(0,120)}console.log(ctx.vkey(t),v,t,'  ⟵  ',txt)}}
// تضمين الأصوات والصور والخطوط
const b64=f=>fs.readFileSync(f).toString('base64');
const aud={};for(const [,t] of clips){const k=ctx.vkey(t);aud[k]='data:audio/mpeg;base64,'+b64(path.join(OUT,k+'.mp3'))}
const img={};for(const f of fs.readdirSync(path.join(ROOT,'img','exam1')))if(/\.webp$/.test(f))img[f.slice(0,-5)]='data:image/webp;base64,'+b64(path.join(ROOT,'img','exam1',f));
const assets='const ASSETS='+JSON.stringify({img,aud})+';';
const fonts=`@font-face{font-family:'ExamNaskh';font-weight:400 900;font-display:block;src:url(data:font/woff2;base64,${b64(path.join(ROOT,'fonts','naskh-700.woff2'))}) format('woff2')}`+
  `@font-face{font-family:'ExamUI';font-weight:400 900;font-display:swap;src:url(data:font/woff2;base64,${b64(path.join(ROOT,'fonts','tajawal-800.woff2'))}) format('woff2')}`;
src=src.replace(/\/\*<ASSETS>\*\/[\s\S]*?\/\*<\/ASSETS>\*\//,()=>'/*<ASSETS>*/'+assets+'/*</ASSETS>*/').replace(/\/\*<FONTS>\*\/[\s\S]*?\/\*<\/FONTS>\*\//,()=>'/*<FONTS>*/'+fonts+'/*</FONTS>*/');
fs.writeFileSync(PAGE,src);console.log('embedded',Object.keys(aud).length,'clips,',Object.keys(img).length,'images →',PAGE,(fs.statSync(PAGE).size/1024).toFixed(0)+'KB');
