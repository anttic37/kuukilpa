from ht import *
import base64,subprocess,os,json
os.makedirs('/tmp/ao',exist_ok=True)
JS='''async()=>{for(const d of Mallit.D)if(['juno1'].includes(d.id))await Mallit.load(d.id);window.b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};window.ex=id=>{const o=Mallit.make(id),own=[],oth=[];o.position.set(0,0,0);o.children[0].position.set(0,0,0);o.children[0].quaternion.identity();o.updateMatrixWorld(true);o.traverse(m=>{if(!m.isMesh)return;if(m.geometry.attributes.color&&!m.userData.shared&&m.material.name)own.push(m);else if(m.userData.shared)oth.push(m)});const P=[],N=[],I=[],X=[];let v=0;own.forEach(m=>{P.push(m.geometry.attributes.position.array);N.push(m.geometry.attributes.normal.array);I.push(m.material.name==='las2'?new Uint32Array(0):Uint32Array.from(m.geometry.index.array,i=>i+v));v+=m.geometry.attributes.position.count});oth.forEach(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(),p=g.attributes.position,V=new THREE.Vector3,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray(a,i*3)}X.push(a)});const cat=(L,T)=>{const n=L.reduce((s,a)=>s+a.length,0),r=new T(n);let k=0;L.forEach(a=>{r.set(a,k);k+=a.length});return r};return [b64(cat(P,Float32Array)),b64(cat(N,Float32Array)),b64(cat(I,Uint32Array)),b64(cat(X,Float32Array))]};return Mallit.D.filter(d=>['juno1'].includes(d.id)).map(d=>[d.id,Math.max(d.h,d.dm)])}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=A);g=page(b,560,760);g.goto('http://localhost:8123/h.html');g.evaluate("Hangaari.avaa('satv')");g.wait_for_timeout(2500)
    ids=g.evaluate(JS);json.dump(ids,open('/tmp/ao/ids.json','w'))
    for i,_ in ids:
        for k,q in zip('pnix',g.evaluate(f"ex('{i}')")): open(f'/tmp/ao/{i}.{k}','wb').write(base64.b64decode(q))
    print(len(ids),g.E[:3])
