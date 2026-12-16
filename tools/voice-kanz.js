// Records the voices of the game «كنز القصر العملاق» (games/kanz-alqasr.html) into voice/kanz/<key>.mp3
//   ريان: «كوّن كلمة/جملة»، الكلمات والجمل، اسم الحرف وحركته • عبودي: التشجيع • سلامة: الراوي
//   node tools/voice-kanz.js [--redo] [path/to/game.html]
// The texts are read from the block /*<KANZ-DATA>*/ … /*</KANZ-DATA>*/ inside the game file; the key is vkey(text).
const fs=require('fs'),path=require('path'),os=require('os'),vm=require('vm'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'voice','kanz'),KEY=process.env.ELEVEN_API_KEY||'proxy-injected';
const VOICES={rayan:['P9Rp4muJO7V4qnTENr43',{stability:0.6,similarity_boost:0.85,style:0.2,use_speaker_boost:true}],
  abboudi:['ExbaioxEQ6CmfDa8ipTU',{stability:0.5,similarity_boost:0.85,style:0.35,use_speaker_boost:true}],
  salama:['0pDT8WvJXiBq0hxYB2Cp',{stability:0.5,similarity_boost:0.8,style:0.3,use_speaker_boost:true}]};
const redo=process.argv.includes('--redo'),game=process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(ROOT,'games','kanz-alqasr.html');
const src=fs.readFileSync(game,'utf8'),m=src.match(/\/\*<KANZ-DATA>\*\/([\s\S]*?)\/\*<\/KANZ-DATA>\*\//);if(!m)throw new Error('KANZ-DATA block not found');
const ctx={};vm.createContext(ctx);vm.runInContext(m[1]+';this.D={LEVELS,THEMES,SAY,PRAISE_SAY,letterSay,letterClusters,vkey};',ctx);const D=ctx.D;
const clips=new Map(),add=(v,t)=>{if(!clips.has(D.vkey(t)))clips.set(D.vkey(t),{v,t})};
for(const [v,t] of Object.values(D.SAY))add(v,t);D.THEMES.forEach(r=>r.say&&add('salama',r.say));D.PRAISE_SAY.forEach(t=>add('abboudi',t));
for(const l of Object.values(D.LEVELS))for(const r of l.rooms)for(const it of r.pool){
  if(r.type==='letters'){add('rayan',it[0]);D.letterClusters(it[0]).forEach(c=>add('rayan',D.letterSay(c)))}else add('rayan',it[0].join(' '))}
fs.mkdirSync(OUT,{recursive:true});const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'kanz-'));let n=0;
const dur=f=>+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).toString();
for(const [k,{v,t}] of clips){const f=path.join(OUT,k+'.mp3');if(!redo&&fs.existsSync(f))continue;const raw=path.join(TMP,'raw.mp3');
  for(let tries=0;;tries++){
    fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text:t,model_id:'eleven_multilingual_v2',voice_settings:VOICES[v][1]}));
    const code=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}','https://api.elevenlabs.io/v1/text-to-speech/'+VOICES[v][0]+'?output_format=mp3_44100_128']).toString();
    if(code!=='200')throw new Error(k+' HTTP '+code+' '+fs.readFileSync(raw,'utf8').slice(0,200));
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-14:TP=-1.0','-ac','1','-b:a','48k',f]);
    const d=dur(f),max=1.5+t.replace(/[ً-ْ]/g,'').length*0.16;   // reject clips with extra babble
    if(d<=max||tries>=2){if(d>max)console.warn('long clip',k,d.toFixed(1)+'s',t);break}}
  n++;process.stdout.write('.')}
const idx={};for(const [k,{v,t}] of clips)idx[k]=[v,t];fs.writeFileSync(path.join(OUT,'index.json'),JSON.stringify(idx,null,0).replace(/\],/g,'],\n'));
// remove clips of texts that are no longer in the game
for(const f of fs.readdirSync(OUT))if(/^[0-9a-f]{8}\.mp3$/.test(f)&&!clips.has(f.slice(0,8))){fs.unlinkSync(path.join(OUT,f));console.log('removed',f)}
console.log('\nrecorded',n,'of',clips.size);
