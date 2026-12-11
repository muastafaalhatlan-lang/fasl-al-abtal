// يستخرج توقيت كل كلمة في مقاطع القصص (voice/adventure/w*-p*.mp3) عبر تحويل الكلام إلى نص في ElevenLabs،
// فيُظلَّل النص في اللعبة مع صوت ريان كلمةً بكلمة، ويُبلَّغ عن الكلمات التي لم تُسمع أو قُرئت بغير حروفها.
//   node tools/voice-align.js          (يعالج المقاطع الجديدة أو المتغيّرة فقط)
//   node tools/voice-align.js --all    (يعيد الكل)
// الناتج: voice/adventure/align.json  { "w1-p1": {"h": بصمة الملف, "t": [بداية كل كلمة بالثواني...]} }
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
global.window={};require('../adventure-data.js');const ADV=window.ADV;
const DIR=path.join(__dirname,'..','voice','adventure'),OUT=path.join(DIR,'align.json');
const al=fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT,'utf8')):{};
const bare=t=>t.replace(/[ً-ْٰـ]/g,'').replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^ء-ي]/g,'');
function stt(file){
  const out=execFileSync('curl',['-sS','--max-time','120','-X','POST','https://api.elevenlabs.io/v1/speech-to-text','-H','xi-api-key: '+(process.env.ELEVEN_API_KEY||'proxy-injected'),
    '-F','model_id=scribe_v1','-F','language_code=ara','-F','timestamps_granularity=word','-F','file=@'+file]).toString();
  const d=JSON.parse(out);if(!d.words)throw new Error(out.slice(0,200));return d.words.filter(w=>w.type==='word')}
// مطابقة أطول تسلسل مشترك بين كلمات النص وكلمات المسموع
const eq=(a,b)=>a===b||(a.length>2&&a.replace(/[اوي]$/,'')===b.replace(/[اوي]$/,''));
function align(tw,sw){const n=tw.length,m=sw.length,L=Array.from({length:n+1},()=>new Int16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=eq(tw[i],sw[j])?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const map=new Array(n).fill(-1);let i=0,j=0;while(i<n&&j<m){if(eq(tw[i],sw[j])){map[i]=j;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}return map}
(async()=>{
  const all=process.argv.includes('--all');let issues=0;
  for(const [k,text] of ADV.clips().filter(([k])=>/^w\d-p\d$/.test(k))){
    const f=path.join(DIR,k+'.mp3');if(!fs.existsSync(f))continue;
    const h=crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0,10);
    if(!all&&al[k]&&al[k].h===h)continue;
    const words=stt(f),tw=text.split(/\s+/).map(bare),sw=words.map(w=>bare(w.text)),map=align(tw,sw);
    const t=map.map(j=>j>=0?+words[j].start.toFixed(2):null);
    for(let i=0;i<t.length;i++)if(t[i]==null){ // كلمة لم تُطابَق: نقدّر وقتها بين جارتيها
      let a=i-1;while(a>=0&&t[a]==null)a--;let b=i+1;while(b<t.length&&t[b]==null)b++;
      const ta=a>=0?t[a]:0,tb=b<t.length?t[b]:(words.length?words[words.length-1].end:ta+1);t[i]=+(ta+(tb-ta)*(i-a)/(b-a)).toFixed(2)}
    al[k]={h,t};
    const miss=tw.map((w,i)=>map[i]<0?text.split(/\s+/)[i]:null).filter(Boolean);
    if(miss.length){issues++;console.log(`${k}: لم تُطابَق: ${miss.join('، ')}\n   المسموع: ${words.map(w=>w.text).join(' ')}`)}
    else console.log(`${k}: ✓`);
  }
  fs.writeFileSync(OUT,JSON.stringify(al));console.log(issues?`${issues} مقطع فيه كلمات تحتاج مراجعة`:'كل المقاطع مطابقة');
})().catch(e=>{console.log('Error: '+e.message);process.exit(1)});
