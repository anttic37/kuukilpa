import sys,json
from playwright.sync_api import sync_playwright
N='/home/claude/sc/node_modules/three/'
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
import subprocess,time
subprocess.Popen(['python3','-m','http.server','8123','--bind','127.0.0.1','-d','/home/claude/testi'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7)
def page(b,w,h):
    g=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce');g.E=[]
    g.on('pageerror',lambda e:g.E.append(str(e)));g.on('console',lambda m:m.type=='error' and 'fonts' not in m.text and g.E.append(m.text[:300]))
    g.route('**/cdn.jsdelivr.net/**',lambda r:r.fulfill(path=N+r.request.url.split('three@0.147.0/')[1],content_type='text/javascript'));g.route('**/fonts.g*/**',lambda r:r.abort());return g
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(args=A);g=page(b,560,760);g.goto('http://localhost:8123/h.html');g.evaluate("Hangaari.avaa('satv')");g.wait_for_timeout(2500);print(g.E[:5])
        g.evaluate('window.IDS='+json.dumps(sys.argv[1:]));out=g.evaluate('''async()=>{const q=[];for(const d of Mallit.D)if(IDS.includes(d.id)){await Mallit.load(d.id);q.push(d)}return q.map(d=>{try{const o=Mallit.make(d.id),b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3());let t=0,m=0,nan=0;o.traverse(q=>{if(q.isMesh){m++;t+=q.geometry.index.count/3;if([...q.geometry.attributes.position.array.slice(0,300)].some(isNaN))nan++}});return [d.id,d.h,d.dm,...[s.x,s.y,s.z].map(v=>+v.toFixed(1)),+b.min.y.toFixed(2),m,Math.round(t),nan]}catch(e){return [d.id,String(e)+(e.stack||'').slice(0,300)]}})}''')
        for o in out: print(*o)
        g.add_style_tag(content='#hg .inf,#hg header,#hg .tl{display:none!important}#hg{grid-template:1fr/1fr!important}#hg .stage{grid-area:1/1!important}');g.wait_for_timeout(300)
        g.evaluate("cancelAnimationFrame(0)")
        import base64
        ids=sys.argv[1:]
        for i in ids:
            g.evaluate(f"document.querySelector('#hg [data-id=\"{i}\"]')?0:0; (async()=>{{await Hangaari.avaa('{i}')}})()");g.wait_for_timeout(900);g.screenshot(path=f'/tmp/h_{i}.png')
        print(g.E[:5]);b.close()
        from PIL import Image,ImageDraw
        for k in range(0,len(ids),10):
            S=Image.new('RGB',(5*400,2*543))
            for j,i in enumerate(ids[k:k+10]):
                im=Image.open(f'/tmp/h_{i}.png').resize((400,543));ImageDraw.Draw(im).text((6,6),i,fill='yellow');S.paste(im,(j%5*400,j//5*543))
            S.save(f'/tmp/hs{k//10}.png')
