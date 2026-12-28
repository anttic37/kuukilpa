# Kuva kuvapalvelulla (OpenAI). Avainta ei ole koodissa: ympäristön Network secret lisää sen pyyntöön isännälle api.openai.com.
#   python3 tee_kuva.py ulos.png "kehote" [--ref viite.png ...] [--koko 1536x1024] [--laatu high] [--lapi] [--malli gpt-image-2.6-sunburst]
# --ref: koodilla tehty viitekuva, jota generaattorin pitää noudattaa (sommittelu, mitat, muodot). --lapi: läpinäkyvä tausta.
import sys, os, base64, argparse, json, time, requests

def tee(ulos, kehote, ref=(), koko='1536x1024', laatu='high', lapi=False, malli='gpt-image-2.6-sunburst', yrityksia=3):
    h = {'Authorization': 'Bearer ' + (os.environ.get('OPENAI_API_KEY') or 'proxy-injected')}
    d = {'model': malli, 'prompt': kehote, 'size': koko, 'quality': laatu, 'n': '1'}
    if lapi: d['background'] = 'transparent'; d['output_format'] = 'png'
    for i in range(yrityksia):
        try:
            if ref:
                f = [('image[]', (os.path.basename(p), open(p, 'rb'), 'image/png' if p.endswith('.png') else 'image/jpeg')) for p in ref]
                r = requests.post('https://api.openai.com/v1/images/edits', headers=h, data=d, files=f, timeout=600)
            else:
                r = requests.post('https://api.openai.com/v1/images/generations', headers=h, json={**d, 'n': 1}, timeout=600)
            j = r.json()
            if 'error' in j:
                e = j['error']; print('virhe', r.status_code, e.get('code'), str(e.get('message'))[:300], file=sys.stderr)
                if lapi and 'background' in str(e.get('message')): d.pop('background'); continue
                if r.status_code in (429, 500, 502, 503): time.sleep(8 * (i + 1)); continue
                return None
            open(ulos, 'wb').write(base64.b64decode(j['data'][0]['b64_json'])); print('ok', ulos, json.dumps(j.get('usage', {}).get('total_tokens')))
            return ulos
        except requests.RequestException as e:
            print('verkko', type(e).__name__, file=sys.stderr); time.sleep(6 * (i + 1))
    return None

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('ulos'); a.add_argument('kehote'); a.add_argument('--ref', nargs='*', default=[]); a.add_argument('--koko', default='1536x1024'); a.add_argument('--laatu', default='high'); a.add_argument('--lapi', action='store_true'); a.add_argument('--malli', default='gpt-image-2.6-sunburst')
    o = a.parse_args(); sys.exit(0 if tee(o.ulos, o.kehote, o.ref, o.koko, o.laatu, o.lapi, o.malli) else 1)
