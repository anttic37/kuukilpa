"""Uutisten taustamölinä (ElevenLabs Sound Effects): a/pohja_<maa>_<1–3>.mp3, toimituksen puheensorinaa ja koneita, silmukkana. 1 = 50–60-luku, 2 = 70–80-luku, 3 = 1990 alkaen.
Avain on ympäristön Network secrets -kohdassa. Käyttö: python3 tee_pohja.py <välikansio> [us_1 …]"""
import sys,os,subprocess,requests
from concurrent.futures import ThreadPoolExecutor
YHT=' Continuous steady background ambience heard behind a television news reader, constant level, seamless loop, no single voice stands out, no understandable words, no music, no sudden loud sounds.'
K={'us_1':'Busy 1960s American television newsroom: a dozen men murmuring in indistinct American English, teletype machines clattering steadily, a rotary phone ringing far away, typewriters.',
'us_2':'Busy late 1970s American television newsroom: crowd of reporters talking over each other in indistinct American English, electric typewriters, phones ringing softly far away, teleprinter chatter.',
'us_3':'Busy 1990s American television newsroom: many people talking indistinctly in American English, computer keyboards, soft electronic phone rings far away, monitors humming.',
'su_1':'Busy 1960s Soviet television newsroom: a dozen men and women murmuring in indistinct Russian, teleprinters clattering steadily, a mechanical phone bell far away, typewriters, echoing hall.',
'su_2':'Busy late 1970s Soviet television newsroom: crowd of reporters talking over each other in indistinct Russian, typewriters, mechanical phone bells far away, teleprinter chatter, echoing hall.',
'su_3':'Busy 1990s Moscow television newsroom: many people talking indistinctly in Russian, computer keyboards, soft phone rings far away, monitors humming.'}
def yksi(n):
    p=f'{sys.argv[1]}/{n}.mp3'
    if not os.path.exists(p):
        r=requests.post('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',headers={'xi-api-key':os.environ.get('ELEVENLABS_API_KEY') or 'proxy-injected'},json={'text':K[n]+YHT,'duration_seconds':22,'loop':True,'prompt_influence':.5,'model_id':'eleven_text_to_sound_v2'},timeout=300)
        if r.status_code!=200:return n,r.status_code,r.text[:300]
        open(p,'wb').write(r.content)
    # tasainen voimakkuus, monona ja pienenä
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-ac','1','-af','acompressor=threshold=-28dB:ratio=5:attack=8:release=250,loudnorm=I=-24:TP=-4:LRA=4','-ar','44100','-b:a','80k',f'a/pohja_{n}.mp3'],check=True);return n,'ok'
if __name__=='__main__':
    with ThreadPoolExecutor(2) as e:print(*e.map(yksi,sys.argv[2:] or K),sep='\n')
