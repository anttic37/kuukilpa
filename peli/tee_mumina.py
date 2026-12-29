"""Uutistenlukijan mumina (ElevenLabs): a/mumina_<maa>.mp3. Sama ääni kuin tee_puhe.py:n kuuluttajilla lukee yleistä uutistekstiä; peli soittaa sen lauseen jälkeen vaimeana ja tukkoisena, joten sanoista ei saa selvää.
Avain on ympäristön Network secrets -kohdassa. Käyttö: python3 tee_mumina.py <välikansio>"""
import sys,os,subprocess,requests
K={'us':('p0Gik0TBCfzjohLCb7Mr','[calm, steady news reading voice] Officials said today that work will continue through the week, and that further reports are expected by the evening. In other news, crowds gathered in several cities, where the weather has been mild for the season. Engineers and scientists met this morning to review the results, and a spokesman described the talks as useful. Later in the day, visitors arrived from around the country. Prices remained steady, and trains are running on schedule. More on that story in a moment. Meanwhile, plans for the coming months were presented to the public, and experts will study them carefully before a decision is made.'),
'su':('Jy9A3l4WDp3IWeJMxJaW','[calm, steady news reading voice] Сегодня сообщили, что работы продолжатся в течение недели, а новые сведения поступят к вечеру. В других городах прошли собрания, погода стоит мягкая для этого времени года. Инженеры и учёные утром обсудили полученные результаты, и встреча была названа полезной. Позднее прибыли гости со всех концов страны. Поезда идут по расписанию, предприятия работают в обычном режиме. Подробности через несколько минут. Тем временем были представлены планы на ближайшие месяцы, и специалисты внимательно изучат их, прежде чем будет принято решение.')}
for m,(ae,s) in K.items():
    p=f'{sys.argv[1]}/mumina_{m}.mp3'
    if not os.path.exists(p):
        r=requests.post(f'https://api.elevenlabs.io/v1/text-to-speech/{ae}?output_format=mp3_44100_128',headers={'xi-api-key':os.environ.get('ELEVENLABS_API_KEY') or 'proxy-injected'},json={'text':s,'model_id':'eleven_v4','voice_settings':{'stability':.6,'similarity_boost':.75}},timeout=300)
        if r.status_code!=200:print(m,r.status_code,r.text[:300]);continue
        open(p,'wb').write(r.content)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-ac','1','-af','silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-20:TP=-3','-ar','44100','-b:a','64k',f'a/mumina_{m}.mp3'],check=True);print(m,'ok')
