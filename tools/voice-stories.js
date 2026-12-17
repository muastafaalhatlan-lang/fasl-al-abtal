// Records the narration of the ready-made enrichment stories (SEED_STORIES in index.html) in the «سلامة» voice:
// every page, question and activity → voice/stories/<vkey>.mp3   •   node tools/voice-stories.js [--redo]
const fs=require('fs'),path=require('path'),os=require('os'),vm=require('vm'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'voice','stories'),KEY=process.env.ELEVEN_API_KEY||'proxy-injected';
const VOICE='0pDT8WvJXiBq0hxYB2Cp',SET={stability:0.5,similarity_boost:0.8,style:0.3,use_speaker_boost:true},redo=process.argv.includes('--redo');
const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8'),m=src.match(/\/\*<STORY-SEED>\*\/([\s\S]*?)\/\*<\/STORY-SEED>\*\//);if(!m)throw new Error('STORY-SEED not found');
const ctx={};vm.createContext(ctx);vm.runInContext(m[1]+';this.S=SEED_STORIES;',ctx);
const vkey=t=>{t=String(t).normalize('NFC').trim();let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
const spoken=t=>t.replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F\u200D]/gu,'').replace(/ـ/g,'').replace(/[«»]/g,'').replace(/\s+/g,' ').trim();
const clips=new Map();for(const st of ctx.S){if(!st.voice)continue;[st.title,...st.pages.map(p=>p[1]),...(st.qs||[]).map(q=>q[0]),...(st.acts||[]).map(q=>q[2]||q[0])].forEach(t=>clips.set(vkey(t),t))}
fs.mkdirSync(OUT,{recursive:true});const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'st-'));let n=0;
for(const [k,t] of clips){const f=path.join(OUT,k+'.mp3');if(!redo&&fs.existsSync(f))continue;const raw=path.join(TMP,'raw.mp3');
  fs.writeFileSync(path.join(TMP,'req.json'),JSON.stringify({text:spoken(t),model_id:'eleven_multilingual_v2',voice_settings:SET}));
  const code=execFileSync('curl',['-sS','--max-time','120','-X','POST','-H','xi-api-key: '+KEY,'-H','Content-Type: application/json','--data-binary','@'+path.join(TMP,'req.json'),'-o',raw,'-w','%{http_code}','https://api.elevenlabs.io/v1/text-to-speech/'+VOICE+'?output_format=mp3_44100_128']).toString();
  if(code!=='200')throw new Error(k+' HTTP '+code+' '+fs.readFileSync(raw,'utf8').slice(0,200));
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-14:TP=-1.0','-ac','1','-b:a','64k',f]);n++;process.stdout.write('.')}
const idx={};for(const [k,t] of clips)idx[k]=t;fs.writeFileSync(path.join(OUT,'index.json'),JSON.stringify(idx,null,0).replace(/",/g,'",\n'));
console.log('\nrecorded',n,'of',clips.size);
