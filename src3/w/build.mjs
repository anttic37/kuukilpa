import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,simplify,quantize,textureCompress,prune,dedup} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);await MeshoptSimplifier.ready;
const xf=(m,p,w)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]*w);
async function load(n){const d=await io.read(`d_${n}.glb`),T=[];
 for(const x of d.getRoot().listNodes()){const me=x.getMesh();if(!me)continue;const w=x.getWorldMatrix();
  for(const p of me.listPrimitives()){const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),U=p.getAttribute('TEXCOORD_0'),I=p.getIndices(),c=I?I.getCount():P.getCount();
   const vs=[];for(let i=0;i<P.getCount();i++){let nn=N?xf(w,N.getElement(i,[]),0):[0,1,0];const l=Math.hypot(...nn)||1;vs.push([...xf(w,P.getElement(i,[]),1),...nn.map(v=>v/l),...(U?U.getElement(i,[]):[0,0])])}
   for(let i=0;i<c;i+=3)T.push({m:p.getMaterial(),n:x.getName(),v:[0,1,2].map(k=>vs[I?I.getScalar(i+k):i+k])})}}
 return T}
function clip(T,ax,at,keepLess){const s=keepLess?1:-1,o=[];for(const t of T){const v=t.v,d=v.map(p=>s*(at-p[ax]));if(d.every(q=>q>=0)){o.push(t);continue}if(d.every(q=>q<0))continue;
  const out=[];for(let i=0;i<3;i++){const j=(i+1)%3;if(d[i]>=0)out.push(v[i]);if((d[i]>=0)!==(d[j]>=0)){const k=d[i]/(d[i]-d[j]);out.push(v[i].map((q,r)=>q+(v[j][r]-q)*k))}}
  for(let i=1;i+1<out.length;i++)o.push({...t,v:[out[0],out[i],out[i+1]]})}return o}
const move=(T,f)=>T.map(t=>({...t,v:t.v.map(f)}));
const D=new Document(),buf=D.createBuffer(),sc=D.createScene(),mats=new Map();
function mat(pre,m){const k=pre+m.getName();if(mats.has(k))return mats.get(k);const o=D.createMaterial(k).setBaseColorFactor(m.getBaseColorFactor()).setRoughnessFactor(.6).setMetallicFactor(0).setDoubleSided(true);const t=m.getBaseColorTexture();if(t)o.setBaseColorTexture(D.createTexture(k).setImage(t.getImage()).setMimeType(t.getMimeType()));mats.set(k,o);return o}
function emit(name,pre,T,uvk,morph){const by=new Map();for(const t of T){(by.get(t.m)??by.set(t.m,[]).get(t.m)).push(t)}const me=D.createMesh(name);
 for(const [m,L] of by){const n=L.length*3,P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),tex=!!m.getBaseColorTexture();let i=0;
  for(const t of L)for(const q of t.v){P.set(q.slice(0,3),i*3);N.set(q.slice(3,6),i*3);let u=q.slice(6,8);if(!tex){const a=q.slice(3,6).map(Math.abs),k=a.indexOf(Math.max(...a));u=[0,1,2].filter(x=>x!==k).map(x=>q[x]*uvk)}U.set(u,i*2);i++}
  const pr=D.createPrimitive().setMaterial(mat(pre,m)).setAttribute('POSITION',D.createAccessor().setType('VEC3').setArray(P).setBuffer(buf)).setAttribute('NORMAL',D.createAccessor().setType('VEC3').setArray(N).setBuffer(buf)).setAttribute('TEXCOORD_0',D.createAccessor().setType('VEC2').setArray(U).setBuffer(buf));
  if(morph)for(const f of morph){const A=new Float32Array(n*3);for(let j=0;j<n;j++){const p=[P[j*3],P[j*3+1],P[j*3+2]],q=f(p);A.set([q[0]-p[0],q[1]-p[1],q[2]-p[2]],j*3)}pr.addTarget(D.createPrimitiveTarget().setAttribute('POSITION',D.createAccessor().setType('VEC3').setArray(A).setBuffer(buf)))}
  me.addPrimitive(pr)}
 sc.addChild(D.createNode(name).setMesh(me));console.log(name,T.length)}
// Saturn: 22 yksikköä korkea, pohja 0
{const s=22/12.99,T=move(await load('sat'),p=>[(p[0]+.05)*s,(p[1]+.14)*s,(p[2]-.75)*s,...p.slice(3)]),c=[4.93,7.8,11.42].map(y=>(y+.14)*s);console.log('cuts',c);
 emit('sat_1','sat_',clip(T,1,c[0],true),.4);emit('sat_2','sat_',clip(clip(T,1,c[0],false),1,c[1],true),.4);emit('sat_3','sat_',clip(clip(T,1,c[1],false),1,c[2],true),.4);emit('sat_t','sat_',clip(T,1,c[2],false),.4)}
// Apollo: akseli +y, SM-CM-raja 0, metreinä
{const s=.753;let T=clip(await load('csm'),0,-.95,true);T=move(T,p=>[-(p[1]-.24)*s,(p[0]+3.75)*s,p[2]*s,-p[4],p[3],p[5],p[6],p[7]]);emit('csm_s','csm_',clip(T,1,0,true),.6);emit('csm_c','csm_',clip(T,1,0,false),.6)}
{const s=1.4,T=move(await load('lm'),p=>[p[0]*s,(p[1]-.1)*s,p[2]*s,...p.slice(3)]),mx={};for(const t of T){const k=t.n+t.m.getName();mx[k]=Math.max(mx[k]??-9,...t.v.map(v=>v[1]/s+.1))}const A=t=>mx[t.n+t.m.getName()]>=2.95||t.n.startsWith('pSphere');
 emit('lm_a','lm_',T.filter(A),.55);emit('lm_d','lm_',T.filter(t=>!A(t)),.55)}
{const s=1.95/74.2,ss=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
 const arm=(p,a,f)=>{const q=Math.sign(p[0]),w=ss(11,17,Math.abs(p[0]))*(p[1]>-12?1:0);if(!w)return p;const S=[q*12,15],t=-q*a*w,x=p[0]-S[0],y=p[1]-S[1],c=Math.cos(t),n=Math.sin(t);let r=[S[0]+x*c-y*n,S[1]+x*n+y*c,p[2]];const k=ss(14,26,Math.abs(p[0]))*f;return [r[0]-q*k*3,r[1]+k*5,r[2]+k*13]};
 const T=move(await load('ast'),p=>{const q=arm(p,1.0,.9);return [q[0]*s,(q[1]+37.13)*s,q[2]*s,...p.slice(3)]});
 const leg=g=>p=>{const y=p[1],w=1-ss(.75,1.0,y);if(!w||Math.abs(p[0])>.42)return p;const a=.42*g*Math.sign(p[0])*w,Y=y-.95,c=Math.cos(a),n=Math.sin(a);return [p[0],.95+Y*c-p[2]*n+(g*Math.sign(p[0])<0?.0:.0),Y*n+p[2]*c]};
 emit('ast','ast_',T,3,[leg(1)])}
{const T=await load('ml');const Q=move(T,p=>[p[0]*11,p[1]*11,p[2]*11,...p.slice(3)]);emit('ml_d','ml_',clip(Q,1,5.6,true),.5);emit('ml_t','mt_',clip(Q,1,5.6,false),.5);const g={};for(const t of Q)for(const v of t.v)if(v[1]>4.2&&v[1]<5.7&&Math.abs(v[2])<2.6&&v[0]<2.5){const k=v[0].toFixed(1);(g[k]??=new Set()).add(v[2].toFixed(1)+'@'+v[1].toFixed(1))}for(const k of Object.keys(g).sort((a,b)=>a-b))console.log(k,[...g[k]].slice(0,9).join(' '))}
for(const t of D.getRoot().listTextures())if(t.getName().startsWith('sat_')){const {data,info}=await sharp(Buffer.from(t.getImage())).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let i=0;i<data.length;i+=4){const [r,g,b]=[data[i],data[i+1],data[i+2]];if(b>r+45&&b>g+45)data[i]=data[i+1]=data[i+2]=236}t.setImage(await sharp(data,{raw:info}).png().toBuffer()).setMimeType('image/png')}
console.log(D.getRoot().listNodes().filter(n=>n.getName()=='lm_d').map(n=>n.getMesh().listPrimitives().map(p=>p.getMaterial().getName()+' '+p.getAttribute('POSITION').getCount())));
await D.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:.6,error:.0006}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:86}),prune({keepAttributes:true}),quantize({quantizePosition:14,quantizeTexcoord:12}));
await io.write('../models.glb',D);
