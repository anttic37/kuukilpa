# Pelin puhe (ElevenLabs, eleven_v4). Avainta ei ole koodissa: Network secret lisää sen pyyntöön (isäntä api.elevenlabs.io).
#   python3 tee_puhe.py [hakemisto välituloksille]
# 25 yleistä repliikkiä maata kohti: USA englanniksi, Neuvostoliitto venäjäksi. Avain on se, jolla index.html (puheO, ljoK, ljoV, LJT) pyytää repliikin.
# Tunne tulee hakasulkeissa olevasta ohjeesta (ei lueta ääneen), välimerkeistä ja vakaudesta (pieni = enemmän tunnetta).
# Joka repliikistä tehdään OTTOJA ottoa. Puheentunnistus (paikallinen Whisper, pip install faster-whisper) tarkistaa sanat, ja oikein luetuista valitaan se, jossa tunne kuuluu mittausten mukaan (tunne()).
# Paketti a/puhe_<ryhmä>_<maa>.bin: 4 tavua otsikon pituus, JSON {avain:[alku,pituus]}, mp3-tiedostot peräkkäin.
import sys,os,json,subprocess,hashlib,requests,re,time,difflib,struct,threading
import numpy as np
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));V=sys.argv[1] if len(sys.argv)>1 else '/tmp/puhe';os.makedirs(V,exist_ok=True)
API='https://api.elevenlabs.io/v1/';MALLI='eleven_v4';OTTOJA=3
# avain: (sävy, ohje, englanti, venäjä)  # suomeksi. sävy: ilo, jannitys, suru, rauha (vaikuttaa vakauteen ja oton valintaan)
LJ={
'kolme':('jannitys','[tense, building anticipation]','Three!','Три!'),
'kaksi':('jannitys','[tense, building anticipation]','Two!','Два!'),
'yksi':('jannitys','[tense, louder, building anticipation]','One!','Один!'),
'lahto':('ilo','[shouting with excitement]','Liftoff! We have a liftoff!','Есть старт! Поехали!'),
'vaihe1':('rauha','[confident, pleased]','Everything is going as planned.','Всё идёт по плану.'),
'vaihe2':('ilo','[excited, energetic]','Stage complete! We are go to continue!','Этап выполнен! Продолжаем!'),
'vaihe3':('rauha','[relieved, smiling]','All readings are normal.','Все параметры в норме.'),
'rata':('ilo','[excited, proud]','Orbit confirmed! We are in orbit!','Есть орбита! Мы на орбите!'),
'kosketus':('ilo','[overjoyed, shouting]','Touchdown! Touchdown confirmed!','Есть касание! Посадка совершена!'),
'telakointi':('ilo','[excited, relieved]','Docking confirmed! We have contact!','Есть стыковка! Есть контакт!'),
'kotona':('ilo','[deeply relieved, happy, almost laughing]','They are down safely! Welcome home!','Они на земле! С возвращением!'),
'vika1':('jannitys','[alarmed, urgent]','Attention! We have a problem!','Внимание! У нас неисправность!'),
'vika2':('jannitys','[alarmed, speaking fast, tense]','Malfunction! We have a malfunction!','Внимание! Нештатная ситуация!'),
'paatos':('jannitys','[tense, low urgent voice]','Standing by... for your decision.','Ждём... вашего решения.'),
'ok':('ilo','[cheering, overjoyed]','The mission is a success! Great work, everyone!','Полёт прошёл успешно! Поздравляю, товарищи!'),
'lost':('suru','[devastated, quiet, slow]','We have lost the signal... The mission has failed.','Связь потеряна... Полёт не удался.'),
'safe':('ilo','[hugely relieved, exhaling]','The crew is safe! They are safe!','Экипаж в безопасности! Они живы!'),
'dead':('suru','[grief-stricken, voice breaking, very slow]','We have no contact... with the crew.','Экипаж... не отвечает.'),
'jumi':('jannitys','[urgent, determined]','The crew is alive! Prepare the rescue flight!','Экипаж жив! Готовьте спасательный корабль!'),
'matka':('rauha','[warm, hopeful]','The flight continues.','Полёт продолжается.')}
UUT={
'alku':('rauha','[warm, dramatic newsreel announcer]','Good evening! This is the space news.','Добрый вечер! В эфире космические новости.'),
'onnistui':('ilo','[triumphant, thrilled newsreel announcer]','Tonight, a success in space! The flight went exactly as planned!','Сегодня в космосе новый успех! Полёт прошёл точно по плану!'),
'epaonnistui':('suru','[grave, disappointed]','Tonight, a setback in space. The flight... ended in failure.','Полёт закончился неудачей... Причины выясняются.'),
'suru':('suru','[mournful, solemn, very slow]','Tonight, sad news from space... Lives have been lost.','Печальные новости... Есть погибшие.'),
'kilpa':('jannitys','[dramatic, thrilling]','The space race... continues!','Космическая гонка... продолжается!')}
# ryhmä: (ääni, kieli, sarake, repliikit). Vain valmiita kirjastoääniä, ei kenenkään klonattua omaa ääntä
AANET={
'lj_us':('pNInz6obpgDQGcFmaJgB','en',2,LJ),   # Adam: amerikkalainen, luja
'lj_su':('6A9D8WSMm4rFsg2DWFeE','ru',3,LJ),   # Egor Gadzhiyev: moskovalainen, käskevä
'uut_us':('p0Gik0TBCfzjohLCb7Mr','en',2,UUT), # Andrew: 1950-luvun amerikkalainen kuuluttaja
'uut_su':('Jy9A3l4WDp3IWeJMxJaW','ru',3,UUT)} # Vishnevski: syvä venäläinen kuuluttaja
VAKAUS={'ilo':.25,'jannitys':.3,'suru':.35,'rauha':.45}
NUM={'three':'3','two':'2','one':'1','три':'3','два':'2','один':'1'}
def norm(s): s=re.sub(r'\([^)]*\)|\[[^\]]*\]','',s);s=re.sub(r'\s+',' ',re.sub(r'[^a-zа-я0-9 ]','',s.lower().replace('ё','е').replace("we've",'we have').replace('lift off','liftoff').replace("they're",'they are'))).strip();return NUM.get(s,s)
def pyyda(url,**k):
    for i in range(7):
        try:
            r=requests.post(API+url,timeout=120,**k)
            if r.status_code==200: return r
            if r.status_code not in(409,429,500,502,503): print('virhe',r.status_code,r.text[:250]);return None
        except requests.RequestException: pass
        time.sleep(2*(i+1))
LUK=threading.Lock();WH=None
def kuuntele(w,ki):  # mitä äänessä sanotaan
    global WH
    with LUK:
        if WH is None:
            from faster_whisper import WhisperModel
            WH=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=4)
        x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',w,'-af','apad=pad_dur=0.6','-f','s16le','-ar','16000','-ac','1','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
        return ' '.join(s.text for s in WH.transcribe(x,language=ki,beam_size=3,condition_on_previous_text=False)[0]).strip()
HI='silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
def mittaa(w):  # kesto, perustaajuuden mediaani ja vaihtelu (puolisävelaskelia), voiman vaihtelu
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',w,'-f','s16le','-ar','16000','-ac','1','-'],capture_output=True).stdout,np.int16)/32768;n=640;F=[];E=[]
    for i in range(0,len(x)-n,160):
        a=x[i:i+n]*np.hanning(n);e=np.sqrt((a*a).mean());E.append(e)
        if e<.01: continue
        c=np.fft.irfft(np.abs(np.fft.rfft(a,2048))**2)[:260];c=c/c[0];k=40+np.argmax(c[40:260])
        if c[k]>.45: F.append(16000/k)
    F=np.array(F) if len(F)>4 else np.array([100.]);return len(x)/16000,float(np.median(F)),float(np.std(12*np.log2(F/np.median(F)))),float(np.std(20*np.log10(np.array(E)+1e-3)))
def tunne(sv,m):  # suuri = tunne kuuluu: ilo ja jännitys korkealla ja vaihdellen, suru matalalla ja hitaasti
    t,f,v,e=m;return -np.log2(f)*6+t*.8 if sv=='suru' else np.log2(f)*6+v*.5 if sv in('ilo','jannitys') else v*.4
def otto(ae,ki,sv,s,f,y):
    w=f'{f}_{y}.mp3'
    if not os.path.exists(w):
        r=pyyda(f'text-to-speech/{ae}?output_format=mp3_44100_128',json={'text':s,'model_id':MALLI,'seed':100+y,'voice_settings':{'stability':VAKAUS[sv],'similarity_boost':.75,'style':.4}})
        if not r: return None
        open(w,'wb').write(r.content)
    te=kuuntele(w,ki)
    t=f'{f}_{y}t.wav';subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af',HI,'-ar','44100','-ac','1',t])
    return difflib.SequenceMatcher(None,norm(s),norm(te)).ratio(),mittaa(t),w,te
raja=lambda s:2.2+.17*len(s)  # malli jatkaa joskus omiaan: liian pitkä ääni hylätään
def tee(a):
    ry,k=a;ae,ki,n,T=AANET[ry];sv,oh,s=T[k][0],T[k][1],T[k][n];f=f"{V}/{ry}_{k}_{hashlib.md5((s+ae+oh+MALLI).encode()).hexdigest()[:10]}"
    O=[o for y in range(OTTOJA) if (o:=otto(ae,ki,sv,oh+' '+s,f,y))]
    hy=lambda L:[o for o in L if o[0]>.9 and o[1][0]<raja(s)]
    y=OTTOJA
    while not hy(O) and y<OTTOJA+4: o=otto(ae,ki,sv,oh+' '+s,f,y);y+=1;O+=[o] if o else []
    if not O: return ry,k,None,'ei ääntä',None
    b=max(hy(O),key=lambda o:tunne(sv,o[1])) if hy(O) else max(O,key=lambda o:o[0])
    # reunojen hiljaisuus pois, tasainen voimakkuus: suru hieman hiljempaa, ilo kovempaa
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',b[2],'-af',HI+f",loudnorm=I={ {'ilo':-16,'jannitys':-17,'rauha':-18,'suru':-19}[sv]}:TP=-1.5:LRA=9,apad=pad_dur=0.1",'-ar','32000','-ac','1','-b:a','64k',f+'.mp3'],check=True)
    return ry,k,f+'.mp3',None if b[0]>.9 else f'{b[0]:.2f} {b[3]}',b[1]
if __name__=='__main__':
    with ThreadPoolExecutor(4) as ex: R=list(ex.map(tee,[(ry,k) for ry,x in AANET.items() for k in x[3]]))
    os.makedirs(H+'/a',exist_ok=True)
    for ry,k,f,v,m in R: print(f"{ry:7}{k:12}{AANET[ry][3][k][0]:9}",'%.1f s, %3.0f Hz, vaihtelu %.1f'%m[:3] if m else '','TARKISTA '+v if v else '')
    for ry in AANET:
        I={};B=b''
        for r,k,f,v,m in R:
            if r==ry and f: b=open(f,'rb').read();I[k]=[len(B),len(b)];B+=b
        j=json.dumps(I,ensure_ascii=False,separators=(',',':')).encode();open(f'{H}/a/puhe_{ry}.bin','wb').write(struct.pack('<I',len(j))+j+B);print(ry,len(I),len(B)//1000,'kt')
