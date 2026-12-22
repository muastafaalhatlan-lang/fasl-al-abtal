# يضبط طول الحركة في مقاطع «🌙 مختبر الحركات» (voice/harakat) حتى يُسمع الفرق بين القصير والطويل بوضوح:
#   الحركات القصيرة (_f _d _k) تُقصَّر إلى ~0.24 ث بعد بداية الصوت (0.32 ث للحروف الممتدة مثل س ش ف)،
#   والمدود (_fa _du _ki) تُطال إلى ~0.62 ث بتكرار وسط الحركة بتداخل ناعم.
#   python3 tools/harakat-length.py <file.mp3> ...   (يستدعيه tools/voice-harakat.js بعد كل تسجيل؛ لا تشغّله مرتين على نفس الملف)
import os,sys,subprocess,numpy as np
SR=24000;LONG=0.62
SLOW={'sin','shin','sad','zay','tha','dhal','zha','fa','kha','ha','ayn','ghayn','heh','dad'}
def load(f):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.int16).astype(float)/32768
def save(x,f):
    x=np.concatenate([x,np.zeros(int(.12*SR))])
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-af','loudnorm=I=-16:TP=-1.0','-b:a','48k',f],input=(np.clip(x,-1,1)*32767).astype(np.int16).tobytes(),check=True)
def onset(x):
    fl=int(.01*SR);en=np.array([np.sqrt(np.mean(x[i:i+fl]**2)) for i in range(0,len(x)-fl,fl)]);th=en.max()*.06
    on=int(np.argmax(en>th));off=len(en)-int(np.argmax(en[::-1]>th));return on*fl,off*fl
def stretch(y,target):
    need=int(target*SR)-len(y)
    if need<=0:return y
    a,b=int(len(y)*.45),int(len(y)*.75);loop=y[a:b];w=max(8,len(loop)//4);parts=[y[:b].copy()]
    while need>0:
        c=loop.copy();fade=np.linspace(0,1,w);parts[-1][-w:]=parts[-1][-w:]*(1-fade)+c[:w]*fade;parts.append(c[w:]);need-=len(c)-w
    return np.concatenate(parts+[y[b:]])
for f in sys.argv[1:]:
    name,kind=os.path.basename(f)[:-4].rsplit('_',1);x=load(f);a,b=onset(x);y=x[a:b].copy()
    if kind in('f','d','k'):
        n=int((0.32 if name in SLOW else 0.24)*SR);y=y[:n].copy();fd=int(.06*SR);y[-fd:]*=np.linspace(1,0,min(fd,len(y)))[-len(y[-fd:]):]
    else:
        y=stretch(y,LONG);fd=int(.06*SR);y[-fd:]*=np.linspace(1,0,fd)
    save(y,f);print('✓',os.path.basename(f),f'{len(y)/SR:.2f}s')
