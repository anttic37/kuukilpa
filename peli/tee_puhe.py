# Puheet kuvapalvelun avaimella (OpenAI, puhemalli). Avainta ei ole koodissa: Network secret lisää sen pyyntöön.
#   python3 tee_puhe.py [hakemisto välituloksille]
# Lauseet antaa puhelista.js. Jokainen lause on oma äänensä, ja paketti a/puhe_<ryhmä>_<maa>.bin on: 4 tavua otsikon pituus, JSON {lause:[alku,pituus]}, mp3-tiedostot peräkkäin.
# Tarkistus: puheentunnistus lukee jokaisen lauseen takaisin, ja poikkeava lause tehdään uudestaan.
import sys,os,json,subprocess,hashlib,requests,re,time,difflib,struct
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));V=sys.argv[1] if len(sys.argv)>1 else '/tmp/puhe';os.makedirs(V,exist_ok=True)
AV={'Authorization':'Bearer '+(os.environ.get('OPENAI_API_KEY') or 'proxy-injected')};MALLI='gpt-4o-mini-tts-2025-12-15'
UUT='Puhu suomea äidinkielisen suomalaisen uutistenlukijan tavoin. Arvokas ja rauhallinen 1960-luvun televisiouutisten sävy, selkeä artikulaatio, kohtalainen vauhti. Neutraali, ei dramatisointia. Lue teksti täsmälleen.'
LJ='Puhu suomea äidinkielisen suomalaisen tavoin. Olet kokenut lennonjohtaja radiossa: lyhyt, napakka, hillitty ja keskittynyt sävy. Kieli on suomi: puhdas suomen ääntäminen, ei vierasta korostusta. Lue teksti täsmälleen.'
AANET={'uut_us':('cedar',UUT),'uut_su':('onyx',UUT),'lj_us':('ash',LJ),'lj_su':('cedar',LJ)}
def norm(s): return re.sub(r'[^a-zåäö ]','',s.lower().replace('š','s').replace('-',' ')).strip()
def pyyda(url,**k):
    for i in range(6):
        try:
            r=requests.post('https://api.openai.com/v1/audio/'+url,headers=AV,timeout=90,**k)
            if r.status_code==200: return r
            if r.status_code not in(429,500,502,503): print('virhe',r.status_code,r.text[:200]);return None
        except requests.RequestException as e: pass
        time.sleep(3*(i+1))
# malli jatkaa joskus tauon jälkeen omiaan: liian pitkä ääni hylätään. Kesto sekunteina, mp3 on 40 kbit/s
raja=lambda s:1.2+.135*len(s)
def tee(a):
    ry,s=a;ae,oh=AANET[ry];f=f"{V}/{ry}_{hashlib.md5((s+ae).encode()).hexdigest()[:12]}"
    if os.path.exists(f+'.mp3') and 1500<os.path.getsize(f+'.mp3')<=raja(s)*5000: return ry,s,f+'.mp3',None
    paras=(0,'')
    for y in range(7):
        r=pyyda('speech',json={'model':MALLI,'voice':ae,'input':s,'instructions':oh,'response_format':'wav'})
        if not r: return ry,s,None,'ei ääntä'
        open(f+f'_{y}.wav','wb').write(r.content);q=pyyda('transcriptions',files={'file':open(f+f'_{y}.wav','rb')},data={'model':'gpt-4o-transcribe','language':'fi'})
        k=difflib.SequenceMatcher(None,norm(s),norm(q.json()['text'])).ratio() if q else 0
        kes=float(subprocess.run(['ffmpeg','-y','-hide_banner','-i',f+f'_{y}.wav','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,astats=metadata=1','-ar','24000','-ac','1',f+'_t.wav'],capture_output=True).returncode or os.path.getsize(f+'_t.wav')/48000)
        if kes>raja(s): k*=.5
        if k>paras[0] or not paras[1]: paras=(k,f+f'_{y}.wav',q.json()['text'] if q else '')
        if k>.93 or y>2 and k>.88: break
    # reunojen hiljaisuus pois, tasainen voimakkuus, 24 kHz mono
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',paras[1],'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=stop_periods=-1:stop_duration=0.55:stop_threshold=-42dB,loudnorm=I=-18:TP=-2:LRA=7,apad=pad_dur=0.08','-ar','24000','-ac','1','-b:a','40k',f+'.mp3'],check=True)
    return ry,s,f+'.mp3',None if paras[0]>.86 else f'{paras[0]:.2f} {paras[2]}'
if __name__=='__main__':
    d=json.loads(subprocess.run(['node',H+'/puhelista.js','2500'],capture_output=True,text=True,check=True).stdout)
    T=[(f'uut_{m}',s) for i,m in enumerate(('us','su')) for s in d['uut'][i]]+[(f'lj_{m}',s) for m in('us','su') for s in d['lj']]
    with ThreadPoolExecutor(12) as ex: R=list(ex.map(tee,T))
    for ry,s,f,v in R:
        if v: print('tarkista',ry,'|',s,'|',v)
    os.makedirs(H+'/a',exist_ok=True)
    for ry in AANET:
        I={};B=b''
        for r,s,f,v in R:
            if r==ry and f: b=open(f,'rb').read();I[s]=[len(B),len(b)];B+=b
        j=json.dumps(I,ensure_ascii=False,separators=(',',':')).encode();open(f'{H}/a/puhe_{ry}.bin','wb').write(struct.pack('<I',len(j))+j+B);print(ry,len(I),round(len(B)/1e6,2),'Mt')
