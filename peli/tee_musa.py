# Pelin taustamusiikki (ElevenLabs Music). Avainta ei ole koodissa: Network secret lisää sen pyyntöön (isäntä api.elevenlabs.io).
#   python3 tee_musa.py [hakemisto välituloksille] [us_50 su_80 …]
# Yksi kappale joka vuosikymmenelle ja maalle: a/mus_{us,su}_{50,60,70,80,90}.mp3. Peli valitsee kappaleen vuoden ja maan mukaan (aani.js, biisi()).
import sys,os,subprocess,requests,time
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));V=sys.argv[1] if len(sys.argv)>1 else '/tmp/musa';os.makedirs(V,exist_ok=True)
YHT=' Instrumental only, no vocals, no choir words, no speech. Background music for a strategy game: a clear memorable melody but never intrusive, steady energy, no long intro, natural ending.'
K={
'us_50':'American light orchestral music of the late 1950s, optimistic space-age newsreel mood: vibraphone, brushed drums, walking double bass, muted brass, warm strings and a touch of theremin. 108 bpm, C major, warm vintage tape recording.',
'us_60':'American mid-1960s space race music: confident big band and orchestra with twangy surf electric guitar, combo organ, bongos, bold French horns, adventurous and cool. 122 bpm, vintage analog recording.',
'us_70':'American mid-1970s instrumental: warm Rhodes electric piano, wah guitar, tight funk drums, melodic electric bass, soft analog synth lead and flute, hopeful documentary feel. 98 bpm, warm analog recording.',
'us_80':'American mid-1980s synth instrumental: gated drums, bright FM synth bells, pulsing analog bass, soaring synth lead and clean chorus guitar, heroic shuttle-era optimism. 112 bpm, polished 1980s studio sound.',
'us_90':'American mid-1990s instrumental: ambient electronica with breakbeat drums, warm pads, piano motif and clean delayed electric guitar, sense of wonder and exploration. 104 bpm, clean 1990s production.',
'su_50':'Soviet light orchestra music of the late 1950s: accordion, lush strings, clarinet, trumpet with mute, brushed waltz-like rhythm, dreamy and proud, melodic Russian minor-key romance turning hopeful. 96 bpm, old radio studio recording.',
'su_60':'Soviet estrada orchestra of the 1960s cosmonaut era: driving optimistic march-swing, bright trumpets, electric organ, tremolo strings, xylophone, romantic melody in minor resolving to major. 116 bpm, vintage state radio studio recording.',
'su_70':'Soviet 1970s science fiction film style instrumental: vintage monophonic synthesizers, spacey phaser strings, electric piano, funky bass and drums, mysterious and lyrical. 100 bpm, analog recording.',
'su_80':'Soviet 1980s electronic instrumental: melancholic minor-key synth-pop, analog sequencer arpeggios, drum machine, wide string synth, singing lead synth melody, cosmic and nostalgic. 118 bpm, 1980s tape sound.',
'su_90':'Early to mid 1990s Eastern European instrumental: atmospheric synth pads, trip-hop drums, balalaika-like plucked motif, soft electric piano, reflective but hopeful. 92 bpm, 1990s production.'}
def tee(k):
    r0=f'{V}/{k}.mp3'
    if not os.path.exists(r0):
        for i in range(5):
            try: r=requests.post('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192',json={'prompt':K[k]+YHT,'music_length_ms':150000,'force_instrumental':True},timeout=400)
            except requests.RequestException: time.sleep(5);continue
            if r.status_code==200: open(r0,'wb').write(r.content);break
            print(k,r.status_code,r.text[:200]);
            if r.status_code not in(409,429,500,502,503): return k,None
            time.sleep(10*(i+1))
        else: return k,None
    # tasainen voimakkuus, pehmeä alku ja loppu, tiivis tiedosto
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',r0],capture_output=True,text=True).stdout);u=f'{H}/a/mus_{k}.mp3'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',r0,'-af',f'loudnorm=I=-20:TP=-2:LRA=9,afade=t=in:d=0.4,afade=t=out:st={d-3.5}:d=3.4','-ar','44100','-ac','2','-b:a','96k',u],check=True);return k,(round(d),os.path.getsize(u)//1000)
if __name__=='__main__':
    with ThreadPoolExecutor(2) as ex: print(*ex.map(tee,sys.argv[2:] or K),sep='\n')
