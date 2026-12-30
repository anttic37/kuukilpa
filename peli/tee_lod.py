# Kevyet raketit avaruuskeskukseen suoraan hangaarin malleista: python3 tee_lod.py [us|su]
# Tulos m/rak_us.bin ja m/rak_su.bin: JSON-otsikko (pituus uint32), sitten joka mallista kolmiot int16-koordinaatteina ja värit uint8:na.
# Aja uudestaan, kun jonkin raketin malli muuttuu.
from ht import *
import sys, numpy as np, base64, struct
L={'us':{'red':'redstone','atl':'atlas','tit':'titan2','rah':'titan4','atlb':'atlasb','titb':'titan2b','stn':'satv','nov':'nova','suk':'shuttle','uus':'rombus','orb':'shuttle'},
   'su':{'red':'r5v','atl':'vostokr','tit':'protonl1','rah':'zenit','atlb':'vostokrb','titb':'protonb','stn':'n1','nov':'ur700','suk':'energia','uus':'energia2','orb':'energia'}}
RAJA={'stn':20000,'nov':22000,'suk':34000,'uus':26000,'orb':18000}
JS='''async ([id,vain])=>{await Mallit.load(id);const o=Mallit.make(id),T=THREE,P=[],C=[],cv={};o.updateMatrixWorld(true);if(vain)o.userData.parts.filter(p=>!/kiertorata|sukkula|buran/i.test(p.name)).forEach(p=>p.parent.remove(p));
const kuva=t=>{if(!t?.image)return null;return cv[t.uuid]??=(()=>{const W=window._lk??=(()=>{const r=new T.WebGLRenderer(),s=new T.Scene(),m=new T.ShaderMaterial({uniforms:{t:{value:null}},blending:T.NoBlending,depthTest:false,vertexShader:'varying vec2 w;void main(){w=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 w;uniform sampler2D t;void main(){vec4 c=texture2D(t,w);gl_FragColor=vec4(pow(c.rgb,vec3(1./2.2)),c.a);}'});const q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;s.add(q);return{r,s,m,c:new T.Camera(),k:new T.WebGLRenderTarget(512,512)}})();const u=t.clone();u.wrapS=u.wrapT=T.RepeatWrapping;u.needsUpdate=true;W.m.uniforms.t.value=u;W.r.setRenderTarget(W.k);W.r.render(W.s,W.c);const d=new Uint8Array(512*512*4);W.r.readRenderTargetPixels(W.k,0,0,512,512,d);u.dispose();return d})()};
o.traverse(q=>{if(!q.isMesh)return;const g=q.geometry,p=g.attributes.position,n=g.index,a=g.attributes.color,u=g.attributes.uv,ms=Array.isArray(q.material)?q.material:[q.material],gr=g.groups.length?g.groups:[{start:0,count:n?n.count:p.count,materialIndex:0}],v=new T.Vector3();
for(const h of gr){const m=ms[h.materialIndex||0];if(!m||m.transparent&&m.opacity<.9&&!m.map||m.visible===false)continue;const im=kuva(m.map),lp=!!(m.transparent||m.alphaTest);
for(let i=h.start;i<h.start+Math.min(h.count,(n?n.count:p.count)-h.start);i+=3){let r=m.color?.r??1,gg=m.color?.g??1,b=m.color?.b??1,k=[0,1,2].map(j=>n?n.getX(i+j):i+j);if(a&&m.vertexColors){let s=[0,0,0];for(const j of k){s[0]+=a.getX(j);s[1]+=a.getY(j);s[2]+=a.getZ(j)}r*=s[0]/3;gg*=s[1]/3;b*=s[2]/3}
if(im&&u){const e=t=>Math.pow(t/255,2.2);let sr=0,sg=0,sb=0,n1=0;for(const w of[[.34,.33,.33],[.7,.15,.15],[.15,.7,.15],[.15,.15,.7],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45]]){let x=0,y=0;k.forEach((j,z)=>{x+=u.getX(j)*w[z];y+=u.getY(j)*w[z]});x=(x%1+1)%1;y=(y%1+1)%1;const d=4*((Math.min(511,y*512|0))*512+Math.min(511,x*512|0));if(lp&&im[d+3]<128)continue;sr+=e(im[d]);sg+=e(im[d+1]);sb+=e(im[d+2]);n1++}if(!n1)continue;r*=sr/n1;gg*=sg/n1;b*=sb/n1}
if(q.matrixWorld.determinant()<0)k.reverse();for(const j of k){v.fromBufferAttribute(p,j).applyMatrix4(q.matrixWorld);P.push(v.x,v.y,v.z)}C.push(r,gg,b)}}});
const b64=x=>{const u=new Uint8Array(x.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};return{p:b64(new Float32Array(P)),c:b64(new Float32Array(C)),osat:o.userData.parts.map(p=>p.name)}}'''
def kevyt(P,C,raja):
    # kärjet kootaan ruudukkoon; väri ja pinnan suunta erottavat ryhmät, joten maalauksen rajat pysyvät terävinä
    T=P.reshape(-1,3,3);N=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);A=np.linalg.norm(N,axis=1)/2;ok=A>1e-7;T,C,N,A=T[ok],C[ok],N[ok],A[ok];koko=np.ptp(P.reshape(-1,3),axis=0).max()
    s=koko/2600
    while True:
        q=np.round(T/s).astype(np.int64);k=q.reshape(-1,3);u,inv=np.unique(k,axis=0,return_inverse=True);inv=inv.ravel()
        w=np.repeat(A,3);m=np.stack([np.bincount(inv,T.reshape(-1,3)[:,i]*w)/np.bincount(inv,w) for i in range(3)],1);t=inv.reshape(-1,3)
        g=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]);t2,c2,a2=t[g],C[g],A[g]
        so=np.sort(t2,1);_,i0,inv2=np.unique(so,axis=0,return_index=True,return_inverse=True);inv2=inv2.ravel();sw=np.bincount(inv2,a2);cc=np.stack([np.bincount(inv2,c2[:,i]*a2)/sw for i in range(3)],1)
        if len(i0)<=raja: return m[t2[i0]],cc
        s*=1.12
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=page(b,300,200);g.goto('http://localhost:8123/h.html');g.evaluate("Hangaari.kirjastot()")
    for m,D in L.items():
        if sys.argv[1:] and m not in sys.argv[1:]: continue
        H={};B=b''
        for k,i in D.items():
            r=g.evaluate(JS,[i,k=='orb']);P=np.frombuffer(base64.b64decode(r['p']),np.float32).astype(float);C=np.frombuffer(base64.b64decode(r['c']),np.float32).reshape(-1,3).astype(float)
            V,c=kevyt(P,C,RAJA.get(k,11000));y=V[...,1].min();V[...,1]-=y
            if k=='orb': V[...,0]-=V[...,0].mean();V[...,2]-=V[...,2].mean()
            sk=np.abs(V).max()/32000;H[k]=[len(V),sk,len(B)];B+=np.round(V/sk).astype('<i2').tobytes()+(np.clip(c,0,1)**(1/2.2)*255).round().astype(np.uint8).tobytes();B+=b'\0'*(-len(B)%4)
            print(m,k,i,len(P)//9,'->',len(V),np.ptp(V.reshape(-1,3),axis=0).round(1),r['osat'][:6])
        h=json.dumps(H).encode();h+=b' '*(-len(h)%4);open(f'm/rak_{m}.bin','wb').write(struct.pack('<I',len(h))+h+B)
    print(g.E[:3]);b.close()
