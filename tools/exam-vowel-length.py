# يضبط طول الحركة في مقاطع إملاء «اختبار لغتي» (voice/exam1):
#   الأصوات القصيرة (بَ بُ بِ) تُقصَّر إلى ~0.17 ث، والطويلة (بَا بُو بِي) تُطال إلى ~0.5 ث، حتى يُسمع الفرق بوضوح.
#   المقطع المسجّل: «اُكْتُبْ: بَ... بَ» — نحتفظ بكلمة «اكتب» كما هي ونعالج الصوت المكرر في آخره.
#   python3 tools/exam-vowel-length.py      (شغّله بعد node tools/voice-exam.js ثم أعد تشغيل voice-exam.js للتضمين)
import json,os,subprocess,numpy as np
ROOT=os.path.join(os.path.dirname(__file__),'..');D=os.path.join(ROOT,'voice','exam1');SR=24000
SHORT,LONG=0.17,0.50
def load(f):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.int16).astype(float)/32768
def save(x,f):
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-af','loudnorm=I=-14:TP=-1.0','-b:a','40k',f],input=(np.clip(x,-1,1)*32767).astype(np.int16).tobytes(),check=True)
def segs(x):
    fl=int(.01*SR);en=np.array([np.sqrt(np.mean(x[i:i+fl]**2)) for i in range(0,len(x)-fl,fl)]);th=en.max()*.08;out=[];on=None
    for i,v in enumerate(en):
        if v>th and on is None:on=i
        if v<=th and on is not None:
            if i-on>=6:out.append([on*fl,i*fl])
            on=None
    if on is not None:out.append([on*fl,len(en)*fl])
    return out
def stretch(y,target):  # تمديد الحركة: تكرار الجزء الأوسط بتداخل ناعم
    need=int(target*SR)-len(y)
    if need<=0:return y
    a,b=int(len(y)*.45),int(len(y)*.75);loop=y[a:b];w=len(loop)//4;parts=[y[:b]]
    while need>0:
        c=loop.copy();fade=np.linspace(0,1,w);parts[-1][-w:]=parts[-1][-w:]*(1-fade)+c[:w]*fade;parts.append(c[w:]);need-=len(c)-w
    return np.concatenate(parts+[y[b:]])
def fix(y,kind):
    if kind=='short':
        n=int(SHORT*SR);y=y[:n].copy();f=int(.05*SR);y[-f:]*=np.linspace(1,0,f);return y
    return stretch(y,LONG)
idx=json.load(open(os.path.join(D,'index.json')))
for k,(v,t) in idx.items():
    syl=t.split(':',1)[1].split('...')[0].strip()
    letters=[c for c in syl if '\u0621'<=c<='\u064a']
    if len(letters)>2:continue                     # الكلمات تبقى كما هي
    kind='long' if len(letters)==2 else 'short'
    f=os.path.join(D,k+'.mp3');x=load(f);S=segs(x)
    if len(S)<3:print('skip',t,len(S));continue
    # آخر مقطعين صوتيين = الصوت المكرر مرتين
    head=x[:S[-2][0]];gap=np.zeros(int(.45*SR))
    a=fix(x[S[-2][0]:S[-2][1]],kind);b=fix(x[S[-1][0]:S[-1][1]],kind)
    save(np.concatenate([head,a,gap,b,np.zeros(int(.1*SR))]),f)
    print(kind,syl,'→',round(len(a)/SR,2),'s')
