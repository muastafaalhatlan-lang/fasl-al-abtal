// توقيت كل كلمة في رواية صفحات القصص الجاهزة (SEED_STORIES) ليُوضع خط تحت الكلمة التي تقرؤها «سلامة».
//   node tools/voice-stories-align.js [--all]      الناتج: voice/stories/align.json { "<vkey>": {"h": بصمة, "t": [بداية كل كلمة بالثواني]} }
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),DIR=path.join(ROOT,'voice','stories'),OUT=path.join(DIR,'align.json');
const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8'),m=src.match(/\/\*<STORY-SEED>\*\/([\s\S]*?)\/\*<\/STORY-SEED>\*\//);
const ctx={};vm.createContext(ctx);vm.runInContext(m[1]+';this.S=SEED_STORIES;',ctx);
const vkey=t=>{t=String(t).normalize('NFC').trim();let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
const al=fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT,'utf8')):{};
const bare=t=>t.replace(/[ً-ْٰـ]/g,'').replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^ء-ي]/g,'');
function stt(file){const out=execFileSync('curl',['-sS','--max-time','120','-X','POST','https://api.elevenlabs.io/v1/speech-to-text','-H','xi-api-key: '+(process.env.ELEVEN_API_KEY||'proxy-injected'),
  '-F','model_id=scribe_v1','-F','language_code=ara','-F','timestamps_granularity=word','-F','file=@'+file]).toString();
  const d=JSON.parse(out);if(!d.words)throw new Error(out.slice(0,200));return d.words.filter(w=>w.type==='word')}
const eq=(a,b)=>a===b||(a.length>2&&a.replace(/[اوي]$/,'')===b.replace(/[اوي]$/,''))||(a.length>3&&b.length>3&&(a.endsWith(b)||b.endsWith(a)));
function align(tw,sw){const n=tw.length,m=sw.length,L=Array.from({length:n+1},()=>new Int16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=eq(tw[i],sw[j])?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const map=new Array(n).fill(-1);let i=0,j=0;while(i<n&&j<m){if(eq(tw[i],sw[j])){map[i]=j;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}return map}
const all=process.argv.includes('--all');let issues=0;
for(const st of ctx.S){if(!st.voice)continue;for(const [,text] of st.pages){const k=vkey(text),f=path.join(DIR,k+'.mp3');if(!fs.existsSync(f))continue;
  const h=crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0,10);if(!all&&al[k]&&al[k].h===h)continue;
  const ws=text.split(/\s+/),words=stt(f),tw=ws.map(bare),map=align(tw,words.map(w=>bare(w.text)));
  const t=map.map(j=>j>=0?+words[j].start.toFixed(2):null);
  for(let i=0;i<t.length;i++)if(t[i]==null){let a=i-1;while(a>=0&&t[a]==null)a--;let b=i+1;while(b<t.length&&t[b]==null)b++;
    const ta=a>=0?t[a]:0,tb=b<t.length?t[b]:(words.length?words[words.length-1].end:ta+1);t[i]=+(ta+(tb-ta)*(i-a)/(b-a)).toFixed(2)}
  al[k]={h,t};const miss=ws.filter((w,i)=>map[i]<0);
  if(miss.length){issues++;console.log(`${k}: لم تُطابَق: ${miss.join('، ')}\n   المسموع: ${words.map(w=>w.text).join(' ')}`)}else console.log(k+': ✓')}}
fs.writeFileSync(OUT,JSON.stringify(al));console.log(issues?issues+' صفحة تحتاج مراجعة':'كل الصفحات مطابقة');
