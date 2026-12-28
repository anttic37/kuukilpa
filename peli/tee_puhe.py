# Pelin puhe (OpenAI, puhemalli). Avainta ei ole koodissa: Network secret lisää sen pyyntöön.
#   python3 tee_puhe.py [hakemisto välituloksille]
# 25 yleistä repliikkiä maata kohti: USA englanniksi, Neuvostoliitto venäjäksi. Avain on se, jolla index.html (puheO, ljoK, ljoV, LJT) pyytää repliikin.
# Paketti a/puhe_<ryhmä>_<maa>.bin: 4 tavua otsikon pituus, JSON {avain:[alku,pituus]}, mp3-tiedostot peräkkäin.
# Tarkistus: puheentunnistus lukee jokaisen lauseen takaisin, ja poikkeava lause tehdään uudestaan.
import sys,os,json,subprocess,hashlib,requests,re,time,difflib,struct
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));V=sys.argv[1] if len(sys.argv)>1 else '/tmp/puhe';os.makedirs(V,exist_ok=True)
AV={'Authorization':'Bearer '+(os.environ.get('OPENAI_API_KEY') or 'proxy-injected')};MALLI='gpt-4o-mini-tts-2025-12-15'
# avain: (englanti, venäjä)  # suomeksi
LJ={
'kolme':('Three.','Три.'),'kaksi':('Two.','Два.'),'yksi':('One.','Один.'),
'lahto':('Liftoff! We have a liftoff.','Есть старт!'),                                              # raketti lähtee
'vaihe1':('Everything is going as planned.','Всё идёт по плану.'),                                  # kaikki sujuu suunnitellusti
'vaihe2':('Stage complete. We are go to continue.','Этап выполнен. Продолжаем.'),                   # vaihe valmis, jatketaan
'vaihe3':('All readings are normal.','Все параметры в норме.'),                                     # lukemat ovat kunnossa
'rata':('Orbit confirmed.','Выход на орбиту подтверждаю.'),                                         # radalla
'kosketus':('Touchdown confirmed.','Есть касание! Посадка совершена.'),                             # kosketus pintaan
'telakointi':('Docking confirmed.','Есть стыковка!'),                                               # kiinni
'kotona':('They are down safely. Welcome home.','Посадка прошла успешно. С возвращением!'),         # tervetuloa kotiin
'vika1':('Attention. We have a problem.','Внимание! У нас неисправность.'),                         # meillä on ongelma
'vika2':('We have a malfunction.','Внимание, нештатная ситуация!'),                                 # vika
'paatos':('Standing by for your decision.','Ждём вашего решения.'),                                 # odotamme päätöstä
'ok':('The mission is a success. Great work, everyone.','Полёт прошёл успешно. Поздравляю, товарищи!'),  # lento onnistui
'lost':('We have lost the signal. The mission has failed.','Связь потеряна. Полёт не удался.'),     # lento menetettiin
'safe':('The crew is safe.','Экипаж в безопасности.'),                                              # miehistö turvassa
'dead':('We have no contact with the crew.','Экипаж не отвечает.'),                                 # miehistöön ei saada yhteyttä
'jumi':('The crew is alive. Prepare the rescue flight.','Экипаж жив. Готовьте спасательный корабль.'),   # miehistö on jumissa
'matka':('The flight continues.','Полёт продолжается.')}                                            # matka jatkuu
UUT={
'alku':('Good evening. This is the space news.','Добрый вечер. В эфире космические новости.'),      # hyvää iltaa, avaruusuutiset
'onnistui':('Tonight, a success in space. The flight went exactly as planned.','Сегодня в космосе новый успех. Полёт прошёл по плану.'),
'epaonnistui':('Tonight, a setback in space. The flight ended in failure.','Полёт закончился неудачей. Причины выясняются.'),
'suru':('Tonight, sad news from space. Lives have been lost.','Печальные новости. Есть погибшие.'),
'kilpa':('The space race continues.','Космическая гонка продолжается.')}
AANET={
'lj_us':('ash','en',0,LJ,'Native American, 1960s NASA launch controller on a radio loop. Calm, clipped, professional, with real feeling where the words call for it. Say exactly the text.'),
'lj_su':('cedar','ru',1,LJ,'Native Russian speaker, 1960s Soviet launch controller on a radio loop. Clipped and disciplined, with real feeling where the words call for it. Natural Moscow pronunciation, no foreign accent. Say exactly the text.'),
'uut_us':('cedar','en',0,UUT,'Native American, 1958 television news anchor. Authoritative, warm, measured mid-century broadcast delivery. Say exactly the text.'),
'uut_su':('onyx','ru',1,UUT,'Native Russian, 1960s Soviet television announcer. Deep, dignified, measured, perfect diction. Say exactly the text.')}
NUM={'three':'3','two':'2','one':'1','три':'3','два':'2','один':'1'}
def norm(s): s=re.sub(r'[^a-zа-я0-9 ]','',s.lower().replace('ё','е').replace("we've",'we have').replace('lift off','liftoff').replace("they're",'they are')).strip();return NUM.get(s,s)
def pyyda(url,**k):
    for i in range(6):
        try:
            r=requests.post('https://api.openai.com/v1/audio/'+url,headers=AV,timeout=90,**k)
            if r.status_code==200: return r
            if r.status_code not in(429,500,502,503): print('virhe',r.status_code,r.text[:200]);return None
        except requests.RequestException: pass
        time.sleep(3*(i+1))
raja=lambda s:1.4+.135*len(s)  # malli jatkaa joskus omiaan: liian pitkä ääni hylätään
HI='silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
def tee(a):
    ry,k=a;ae,ki,n,T,oh=AANET[ry];s=T[k][n];f=f"{V}/{ry}_{k}_{hashlib.md5((s+ae+oh).encode()).hexdigest()[:10]}"
    if os.path.exists(f+'.mp3'): return ry,k,f+'.mp3',None
    paras=(-1,'','')
    for y in range(6):
        r=pyyda('speech',json={'model':MALLI,'voice':ae,'input':s,'instructions':oh,'response_format':'wav'})
        if not r: return ry,k,None,'ei ääntä'
        w=f+f'_{y}.wav';open(w,'wb').write(r.content);q=pyyda('transcriptions',files={'file':open(w,'rb')},data={'model':'gpt-4o-transcribe','language':ki});te=q.json()['text'] if q else ''
        m=difflib.SequenceMatcher(None,norm(s),norm(te)).ratio();subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af',HI,'-ar','24000','-ac','1',f+'_t.wav'])
        if os.path.getsize(f+'_t.wav')/48000>raja(s): m*=.5
        if m>paras[0]: paras=(m,w,te)
        if m>.94: break
    # reunojen hiljaisuus pois, tasainen voimakkuus, 24 kHz mono
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',paras[1],'-af',HI+',loudnorm=I=-18:TP=-2:LRA=7,apad=pad_dur=0.08','-ar','24000','-ac','1','-b:a','48k',f+'.mp3'],check=True)
    return ry,k,f+'.mp3',None if paras[0]>.9 else f'{paras[0]:.2f} {paras[2]}'
if __name__=='__main__':
    with ThreadPoolExecutor(8) as ex: R=list(ex.map(tee,[(ry,k) for ry,x in AANET.items() for k in x[3]]))
    os.makedirs(H+'/a',exist_ok=True)
    for ry,k,f,v in R:
        if v: print('tarkista',ry,k,v)
    for ry in AANET:
        I={};B=b''
        for r,k,f,v in R:
            if r==ry and f: b=open(f,'rb').read();I[k]=[len(B),len(b)];B+=b
        j=json.dumps(I,ensure_ascii=False,separators=(',',':')).encode();open(f'{H}/a/puhe_{ry}.bin','wb').write(struct.pack('<I',len(j))+j+B);print(ry,len(I),len(B)//1000,'kt')
