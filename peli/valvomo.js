/* Lennonjohtosali: näyttää Katso-kohtaukset seinäruuduilla. Koottu tiedostolla tee_valvomo.py laukaisukeskuksen prototyypistä.
   Väki: Microsoft Rocketbox Avatar Library, MIT. Planeettakuvat: three.js, MIT, ja NASA. */
window.Valvomo=(()=>{
async function luo(R,host,lataa){
const V=(x,y,z)=>new THREE.Vector3(x,y,z),$=()=>host;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), seg=(u,a,b)=>clamp((u-a)/(b-a)), mix=(a,b,k)=>a+(b-a)*k, ease=k=>k*k*(3-2*k);
const calm=matchMedia('(prefers-reduced-motion: reduce)'),now=()=>performance.now()/1000,N=2;
/* tila tulee katselimelta */
const S={i:0,u:0,len:1,mode:'hold',tr:[80,80],sec:0,alt:0,otsikko:'',lippu:null},M={era:1,crew:true,CR:[0,4,2,0,4,3,5,1],map:[0]},SI=()=>-1,live=()=>S.mode==='run'||S.mode==='fault';let D=[['']];
/* ---------- Rakennuspalikat ---------- */
const hash=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)};
function noise(x,y,z,p){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=ease(x-X),g=ease(y-Y),h=ease(z-Z),w=v=>p?((v%p)+p)%p:v;
  const L=(a,b,k)=>a+(b-a)*k,c=(i,j,k)=>hash(w(X+i),w(Y+j),Z+k);
  return L(L(L(c(0,0,0),c(1,0,0),f),L(c(0,1,0),c(1,1,0),f),g),L(L(c(0,0,1),c(1,0,1),f),L(c(0,1,1),c(1,1,1),f),g),h)}
const fbm=(x,y,z,o,p)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*noise(x,y,z,p);x*=2;y*=2;z*=2;if(p)p*=2;a*=.5}return s};
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const ctex=c=>{const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t};
const once=f=>{let v;return()=>v??(v=f())};
const pbr=(c,r=.7,m=0,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const mat=(c)=>pbr(c,.7);
const WH=pbr('#dcdad2',.55),BK=pbr('#15181b',.6),GR=pbr('#8d9390',.4,.7),RD=pbr('#a8351d'),GO=pbr('#c08a35',.35,1),SK=pbr('#c99a7c');
const G={cyl:(a,b,h,n=20,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o),box:(x,y,z)=>new THREE.BoxGeometry(x,y,z),sph:(r,n=20)=>new THREE.SphereGeometry(r,n,Math.round(n*.7))};
function put(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o}
const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p&&p.add(g);return g};
const cam=(f,x,y,z,lx,ly,lz)=>{const c=new THREE.PerspectiveCamera(f,4/3,.15,4000);c.position.set(x,y,z);if(lx!=null)c.lookAt(lx,ly,lz);return c};
const uT={value:0},uH={value:660};
const NZ=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}`;
/* korkeuskentästä normaalikartta, saumaton */
function nmap(n,H,k){const h=new Float32Array(n*n),c=cvs(n,n),g=c.getContext('2d'),im=g.createImageData(n,n);H(h,n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],b=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x];let X=-a*k,Y=b*k,l=Math.hypot(X,Y,1),o=(y*n+x)*4;im.data[o]=(X/l*.5+.5)*255;im.data[o+1]=(Y/l*.5+.5)*255;im.data[o+2]=(1/l*.5+.5)*255;im.data[o+3]=255}
  g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const foilN=once(()=>nmap(256,(h,n)=>{const w=[...Array(16)].map((_,i)=>[Math.floor(hash(i,1,1)*9-4),Math.floor(hash(i,2,1)*9-4),hash(i,3,1)]);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;const q=fbm(x/64,y/64,2,2,4);for(const [a,b,c] of w){const f=x/n*a+y/n*b+c+q*.5;s+=Math.abs(f-Math.floor(f)-.5)/(1+Math.hypot(a,b)*.4)}h[y*n+x]=s}},9));
const skinN=once(()=>nmap(256,(h,n)=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=fbm(x/64,y/64,5,3,4)*.5;if(x%64<2||y%128<2)s-=.12;if(x%64===8&&y%10<3)s+=.06;h[y*n+x]=s}},4));
const soilN=once(()=>nmap(512,(h,n)=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)h[y*n+x]=fbm(x/64,y/64,1,5,8)*7+noise(x/4,y/4,9,128)*.7+noise(x/2,y/2,4,256)*.3;
  for(let i=0;i<260;i++){const X=hash(i,1,3)*n,Y=hash(i,2,3)*n,r=1.4+hash(i,3,3)**13*40,R=Math.ceil(r*1.5);for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const d=Math.hypot(a,b)/r;if(d>1.5)continue;const k=(((Math.floor(Y)+b)%n+n)%n)*n+((Math.floor(X)+a)%n+n)%n;h[k]+=d<1?(d*d-1)*r*.2+.06*r:(1.5-d)*.12*r}}},.9));

/* ---------- Valo ja ympäristö ---------- */
let AS={},PM;
const env=(()=>{const c={};return k=>c[k]??(c[k]=(()=>{const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{k:{value:{earth:0,moon:1,sky:2,cab:3,mars:4,night:5}[k]}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float k;varying vec3 d;void main(){vec3 n=normalize(d);float y=n.y;vec3 c;if(k<.5)c=mix(vec3(.004),vec3(.22,.42,.75)*1.1,smoothstep(.08,-.25,y));else if(k<1.5)c=mix(vec3(.002),vec3(.42,.40,.37)*.75,smoothstep(.02,-.12,y));
   else if(k<2.5)c=y>0.?mix(vec3(.85,.93,1.)*1.1,vec3(.2,.42,.8),pow(y,.5)):vec3(.2,.2,.17);
   else if(k>4.5)c=y>0.?mix(vec3(.55,.28,.2),vec3(.03,.05,.14),pow(y,.4)):vec3(.05,.045,.05);else if(k>3.5)c=y>0.?mix(vec3(.62,.42,.28),vec3(.34,.22,.15),pow(y,.6)):vec3(.24,.11,.055);
   else{vec2 g=vec2(atan(n.x,n.z)*7.,n.y*9.);vec2 f=fract(g);float b=step(.25,f.x)*step(f.x,.75)*step(.35,f.y)*step(f.y,.65);float r=fract(sin(dot(floor(g),vec2(12.9,78.2)))*43758.);c=vec3(.012,.016,.018)+b*step(.55,r)*step(abs(y),.5)*mix(vec3(1.,.8,.5),vec3(.5,.9,1.),step(.8,r))*5.+vec3(1.,.93,.8)*14.*smoothstep(.93,.96,dot(n,normalize(vec3(-.6,.75,.35))));}
   gl_FragColor=vec4(c,1.);}`})));return PM.fromScene(s,.01).texture})())})();
function stage(k,ei=1){const s=new THREE.Scene();s.background=new THREE.Color(0);s.environment=env(k);s.ei=ei;if(k==='moon')s.add(new THREE.HemisphereLight('#000000','#9a948a',.85));return s}
function sun(s,x,y,z,k,box,am=0){const l=new THREE.DirectionalLight('#fff4e4',k*.6);l.position.set(x,y,z).normalize().multiplyScalar(90);s.add(l,l.target);if(am)s.add(new THREE.AmbientLight('#9fc0dd',am));
  if(box){l.castShadow=true;const c=l.shadow.camera;c.left=c.bottom=-box;c.right=c.top=box;c.near=5;c.far=220;l.shadow.mapSize.set(1536,1536);l.shadow.bias=-.0006;l.shadow.normalBias=.04}return l}
const part=(p,n,x=0,y=0,z=0)=>{const g=grp(p,x,y,z),o=AS.parts[n].clone();g.add(o);return g};
/* ---------- Pintojen yksityiskohdat ilman UV-karttoja: saumat, niitit, paneelien sävyerot ja lika ---------- */
const hullT=once(()=>{const n=512,c=cvs(n,n),g=c.getContext('2d'),h=cvs(n,n),q=h.getContext('2d');q.fillStyle='#808080';q.fillRect(0,0,n,n);let id=0;
  const cut=(x,y,w,z,d)=>{const r=hash(id++,3,7);if(d&&(w>150||z>150||r<.62)&&Math.max(w,z)>54){const v=.3+hash(id,5,5)*.4;if(w>z){const a=Math.round(w*v);cut(x,y,a,z,d-1);cut(x+a,y,w-a,z,d-1)}else{const a=Math.round(z*v);cut(x,y,w,a,d-1);cut(x,y+a,w,z-a,d-1)}return}
    const t=205+(hash(id,9,2)-.5)*76;g.fillStyle=`rgb(${t},${t},${t})`;g.fillRect(x,y,w,z);const e=126+(hash(id,2,2)-.5)*18;q.fillStyle=`rgb(${e},${e},${e})`;q.fillRect(x,y,w,z);g.strokeStyle='rgba(20,20,22,.62)';g.lineWidth=2;g.strokeRect(x,y,w,z);q.strokeStyle='#2a2a2a';q.lineWidth=2.4;q.strokeRect(x,y,w,z);
    for(let a=7;a<w-5;a+=9)for(const b of[6,z-6]){q.fillStyle='#c4c4c4';q.beginPath();q.arc(x+a,y+b,1.5,0,7);q.fill();g.fillStyle='rgba(30,30,32,.32)';g.fillRect(x+a-1,y+b,2,2)}for(let b=14;b<z-9;b+=9)for(const a of[6,w-6]){q.fillStyle='#c4c4c4';q.beginPath();q.arc(x+a,y+b,1.5,0,7);q.fill()}
    if(hash(id,7,7)>.78&&w>40&&z>40){q.strokeStyle='#4a4a4a';q.lineWidth=2;q.strokeRect(x+w*.3,y+z*.3,w*.4,z*.35);g.strokeStyle='rgba(15,15,18,.5)';g.strokeRect(x+w*.3,y+z*.3,w*.4,z*.35)}};
  cut(0,0,n,n,6);const D2=q.getImageData(0,0,n,n).data,N2=nmap(n,(H,m)=>{for(let i=0;i<m*m;i++)H[i]=D2[i*4]/255*2.4+hash(i%m,i/m|0,3)*.03},1.1),A=new THREE.CanvasTexture(c);A.wrapS=A.wrapT=THREE.RepeatWrapping;A.anisotropy=8;return{N:N2,A}});
const fabN=once(()=>nmap(256,(h,n)=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=fbm(x/42,y/64,3,4,4);h[y*n+x]=Math.abs(a-.47)*7+((x%4<2)!==(y%4<2)?.05:0)}},2.2));
function detail(m,kind,s=.5,k=.6,dirt=.35){const T=kind==='hull'?hullT():null,U={dN:{value:kind==='foil'?foilN():kind==='fab'?fabN():T.N},dA:{value:T?T.A:null},dq:{value:new THREE.Vector4(s,k,dirt,T?1:0)}};
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP,vON;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvON=objectNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOP,vON;uniform sampler2D dN,dA;uniform vec4 dq;\n#ifndef OBJECTSPACE_NORMALMAP\nuniform mat3 normalMatrix;\n#endif\n'+NZ+'\nvec3 dw(){vec3 w=pow(abs(normalize(vON)),vec3(6.));return w/(w.x+w.y+w.z);}')
     .replace('#include <color_fragment>','#include <color_fragment>\nvec3 W=dw();float dT=1.;if(dq.w>.5){dT=(texture2D(dA,vOP.zy*dq.x).r*W.x+texture2D(dA,vOP.xz*dq.x).r*W.y+texture2D(dA,vOP.xy*dq.x).r*W.z)*1.2;}float dG=n3(vOP*vec3(2.2,.6,2.2)*(.6+dq.x))*.6+n3(vOP*6.)*.4;diffuseColor.rgb*=dT*mix(1.,smoothstep(.12,.75,dG)*.55+.55,dq.z);')
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(1.-dT)*.5+(.5-dG)*.22*dq.z*2.,.05,1.);')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 a=texture2D(dN,vOP.zy*dq.x).xyz*2.-1.,b=texture2D(dN,vOP.xz*dq.x).xyz*2.-1.,c=texture2D(dN,vOP.xy*dq.x).xyz*2.-1.;vec3 o=vec3(0.,a.y,a.x)*W.x+vec3(b.x,0.,b.y)*W.y+vec3(c.x,c.y,0.)*W.z;normal=normalize(normal+normalize(normalMatrix*vec3(1.,1.,1.))*0.+(normalMatrix*o)*dq.y/max(.001,length(normalMatrix[0])));}')};
  m.customProgramCacheKey=()=>'det'+(T?1:0);return m}
/* pakatut kärjet takaisin metreiksi, jotta kuviot istuvat oikeassa mittakaavassa */
function unpack(o){o.updateMatrix();const g=o.geometry,m=o.matrix,v=V(0,0,0),f=(a,n)=>{const r=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){v.set(a.getX(i),a.getY(i),a.getZ(i));if(n===1)v.transformDirection(m);else if(n===2){v.applyMatrix4(m).sub(_o0)}else v.applyMatrix4(m);r.set([v.x,v.y,v.z],i*3)}return new THREE.BufferAttribute(r,3)},_o0=V(0,0,0).applyMatrix4(m);
  const mo=g.morphAttributes.position;if(mo)g.morphAttributes.position=mo.map(a=>f(a,2));g.setAttribute('position',f(g.attributes.position));if(g.attributes.normal)g.setAttribute('normal',f(g.attributes.normal,1));g.boundingSphere=g.boundingBox=null;o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix()}
function tune(m,n){const c=m.color,s=c.r+c.g+c.b;m.envMapIntensity=1;const T=!!m.map;
  if(n.startsWith('sat_')){m.roughness=.5;if(T||s>2)c.multiplyScalar(.8);if(s<.1)c.set('#0b0c0e');detail(m,'hull',.42,.32,.45)}
  else if(n.startsWith('lm_')){if(/blinn1SG|blinn9|blinn10/.test(n)){c.set('#b9782a');m.metalness=1;m.roughness=.3;detail(m,'foil',.62,.95,.3)}else if(/blinn6/.test(n)){c.set('#0d0e10');m.roughness=.5;detail(m,'foil',.5,.4,.2)}else if(!T){m.metalness=.5;m.roughness=.5;c.multiplyScalar(.72);detail(m,'hull',.62,.7,.55)}}
  else if(n.startsWith('csm_')){if(/blinn13/.test(n)){c.set('#4a4038');m.metalness=.8;m.roughness=.45}else if(/horns_blin/.test(n)){c.set('#6f665b');m.metalness=.85;m.roughness=.42;detail(m,'hull',.3,.2,.6)}else if(s>.8){m.metalness=.82;m.roughness=.3;c.multiplyScalar(.8);detail(m,'hull',.46,.55,.4)}else detail(m,'hull',.5,.3,.3)}
  else if(n.startsWith('ast_')){if(/1_2/.test(n)){m.map=null;c.set('#d9962f');m.metalness=1;m.roughness=.07}else{c.set('#c4c1b8');m.roughness=.9;detail(m,'fab',2.1,.75,.55)}}
  else if(n.startsWith('mt_')){c.set('#7d2413');m.roughness=.75;detail(m,'hull',.2,.2,.7)}
  else if(n.startsWith('ml_')){c.set(s>1.2?'#8b8d88':'#4d5354');m.roughness=.85;detail(m,'hull',.16,.4,.7)}
  else if(n.startsWith('vik_')){if(/blinn6|blinn9/.test(n))c.set('#17181a');else if(/blinn2|blinn10/.test(n))c.set('#7a5c35');else if(/blinn12/.test(n))c.set('#8a4326');else c.set('#aaa79c');m.roughness=.62;detail(m,'hull',.75,.5,.7)}
  else if(n.startsWith('mgs_')){if(/gold/.test(n)){c.set('#e0a040');m.metalness=1;m.roughness=.3;detail(m,'foil',.7,1.1,.2)}else if(/silver|krinkle/.test(n)){m.metalness=.95;m.roughness=.3;detail(m,'foil',.8,.7,.2)}else if(/panel/.test(n)){m.roughness=.22;m.metalness=.35}else{m.roughness=.5;detail(m,'hull',1,.35,.3)}}
  else if(n.startsWith('lan_')){m.roughness=.42;m.metalness=.25;c.multiplyScalar(.85);detail(m,'foil',.6,.3,.3)}
  else if(/^(juno|merc|gemi)_/.test(n)){const S2=c.r+c.g+c.b;m.roughness=.5;if(!T&&n.startsWith('merc_')){c.set('#33383b');m.metalness=.55;m.roughness=.42}else if(!T&&S2<.2)c.set('#141618');else if(!T)c.multiplyScalar(.85);detail(m,'hull',n[0]==='m'?2.2:1.1,.35,.4)}
  else if(n.startsWith('dsn_')){c.multiplyScalar(.8);m.roughness=.7;m.envMapIntensity=.6;detail(m,'hull',.1,.3,.5)}}

/* ---------- Ihmiset: luuranko, asennot ja pienet eleet ---------- */
/* yhdistää samaa materiaalia käyttävät liikkumattomat osat yhdeksi piirroksi */
function fuse(root,list){root.updateWorldMatrix(true,true);const by=new Map(),inv=root.matrixWorld.clone().invert(),m=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=V(0,0,0);for(const o of list){if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(o)}
  for(const [mt,L] of by){const P=[],N0=[],U=[],I=[];let cs=false,rs=false;for(const o of L){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,b=P.length/3;m.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N0.push(v.x,v.y,v.z);U.push(u?u.getX(i):0,u?u.getY(i):0)}const x=g.index;if(x)for(let i=0;i<x.count;i++)I.push(b+x.getX(i));else for(let i=0;i<p.count;i++)I.push(b+i);cs=cs||o.castShadow;rs=rs||o.receiveShadow;o.removeFromParent()}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N0,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const o=new THREE.Mesh(g,mt);o.castShadow=cs;o.receiveShadow=rs;root.add(o)}}
const _v=new THREE.Vector3(),_q=new THREE.Quaternion(),_p=new THREE.Quaternion(),_r=new THREE.Quaternion();
/* kierto hahmon omassa koordinaatistossa: x vasemmalle, y ylös, z eteen */
function rot(o,n,x,y,z,a){const b=o.B[n];b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(_p);_q.setFromAxisAngle(V(x,y,z).normalize(),a);_r.copy(_p).invert().multiply(_q).multiply(_p);b.quaternion.premultiply(_r)}
const BN=['Pelvis','Spine','Spine1','Spine2','Neck','Head','MJaw','REyeBlinkTop','LEyeBlinkTop','L_Clavicle','R_Clavicle','L_UpperArm','R_UpperArm','L_Forearm','R_Forearm','L_Hand','R_Hand','L_Thigh','R_Thigh','L_Calf','R_Calf','L_Foot','R_Foot',...['L','R'].flatMap(s=>[0,1,2,3,4].flatMap(i=>['','1','2'].map(n=>s+'_Finger'+i+n)))];
function human(k){const g=THREE.SkeletonUtils.clone(AS.men[k]);g.B={};g.traverse(o=>{if(o.isBone||/^Bip01/.test(o.name)){const n=o.name.replace('Bip01_','');if(BN.includes(n))g.B[n]=o}if(o.isMesh){o.frustumCulled=false;o.castShadow=o.receiveShadow=true}});g.R={};for(const n in g.B)g.R[n]=g.B[n].quaternion.clone();
  g.reset=()=>{for(const n in g.B)g.B[n].quaternion.copy(g.R[n])};g.grab=()=>{const o={};for(const n in g.B)o[n]=g.B[n].quaternion.clone();return o};return g}
const arms=(g,s,down,fwd,bend,inw=0)=>{const S=s>0?'L':'R';rot(g,S+'_UpperArm',0,0,1,-s*down);rot(g,S+'_UpperArm',1,0,0,-fwd);rot(g,S+'_Forearm',1,0,0,-bend);if(inw)rot(g,S+'_Forearm',0,1,0,-s*inw)};
function sitLegs(g){for(const s of['L','R']){rot(g,s+'_Thigh',1,0,0,-1.5);rot(g,s+'_Calf',1,0,0,1.42);rot(g,s+'_Foot',1,0,0,.05)}}
/* käsi haluttuun kohtaan: kaksiluinen käänteiskinematiikka, mitat metreinä hartioiden keskeltä.
   x ulospäin, y ylös, z eteen; pole = suunta johon kyynärpää osoittaa */
const _w1=new THREE.Vector3(),_w2=new THREE.Vector3(),_w3=new THREE.Vector3(),_w4=new THREE.Vector3(),_w5=new THREE.Vector3();
const swing=(b,to)=>{b.parent.updateWorldMatrix(true,true);const a=_w4.copy(_w3).normalize();b.parent.getWorldQuaternion(_p);_q.setFromUnitVectors(a,to);_r.copy(_p).invert().multiply(_q).multiply(_p);b.quaternion.premultiply(_r)};
const wp=(b,v)=>v.setFromMatrixPosition(b.matrixWorld);
function reach(g,s,x,y,z,pole=[1,-1,-.3],o={}){const S=s>0?'L':'R',U=g.B[S+'_UpperArm'],E=g.B[S+'_Forearm'],H=g.B[S+'_Hand'];
  if(o.cl)rot(g,S+'_Clavicle',0,0,1,s*o.cl);if(o.cf)rot(g,S+'_Clavicle',0,1,0,-s*o.cf);
  /* olkavarren lähtöasento: roikkuu, jolloin hihan kierto pysyy luonnollisena */
  g.updateWorldMatrix(true,true);const c=wp(g.B.L_UpperArm,V(0,0,0)).add(wp(g.B.R_UpperArm,_w1)).multiplyScalar(.5);c.y=g.sy??c.y;
  const T=V(c.x+s*x,c.y+y,c.z+z),A=wp(U,V(0,0,0)),l1=wp(E,_w1).distanceTo(A),l2=wp(H,_w2).distanceTo(_w1),D=T.clone().sub(A),d=Math.min(D.length(),(l1+l2)*.985);D.normalize();
  const k=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),P=V(s*pole[0],pole[1],pole[2]);P.addScaledVector(D,-P.dot(D)).normalize();const e=A.clone().addScaledVector(D,l1*k).addScaledVector(P,l1*Math.sqrt(1-k*k)),t=A.clone().addScaledVector(D,d);
  if(y>-.1&&!o.noDrop)rot(g,S+'_UpperArm',1,0,0,-.6);g.updateWorldMatrix(true,true);
  _w3.subVectors(wp(E,_w1),wp(U,_w2));swing(U,_w5.subVectors(e,A).normalize());g.updateWorldMatrix(true,true);
  _w3.subVectors(wp(H,_w1),wp(E,_w2));swing(E,_w5.subVectors(t,e).normalize());g.updateWorldMatrix(true,true);
  if(o.tw){const f=_w5.subVectors(t,e).normalize().clone();rot(g,S+'_Forearm',f.x,f.y,f.z,s*o.tw*.45);rot(g,S+'_Hand',f.x,f.y,f.z,s*o.tw*.55)}
  if(o.hy)rot(g,S+'_Hand',0,1,0,s*o.hy);if(o.hx)rot(g,S+'_Hand',1,0,0,o.hx);curl(g,S,o.curl??.35,o.ix)}
/* sormet: 0 suora, 1 nyrkki. Taivutus kämmenen poikki kulkevan akselin ympäri */
function curl(g,S,a,ix){const B=g.B,H=B[S+'_Hand'];if(!B[S+'_Finger1'])return;g.updateWorldMatrix(true,true);const f=wp(B[S+'_Finger2'],V(0,0,0)).sub(wp(H,_w1)).normalize(),ac=wp(B[S+'_Finger1'],V(0,0,0)).sub(wp(B[S+'_Finger4'],_w1)).normalize().multiplyScalar(S==='L'?-1:1);ac.addScaledVector(f,-ac.dot(f)).normalize();
  for(let i=1;i<5;i++)for(const [n,k] of [['',1.25],['1',1.5],['2',1.0]])rot(g,S+'_Finger'+i+n,ac.x,ac.y,ac.z,(i===1&&ix!=null?ix:a)*k*(1+(i-2.5)*.06));
  /* peukalo taittuu sormien päälle: kohti etusormen keskiniveltä */
  if(a>.3){const t=wp(B[S+'_Finger21'],V(0,0,0)).lerp(wp(B[S+'_Finger22'],_w1),.6);for(const [n,m,k] of [['','1',.55],['1','2',.75]]){const b=B[S+'_Finger0'+n];g.updateWorldMatrix(true,true);const o=wp(b,V(0,0,0));_w3.subVectors(wp(B[S+'_Finger0'+m],_w1),o).normalize();const d=t.clone().sub(o).normalize();swing(b,_w5.copy(_w3).lerp(d,a*k).normalize().clone())}}}
/* ---- asennot ---- */
const HANG=(g,s,q=0)=>reach(g,s,.23+q*.02,-.50,.05,[.5,-.2,-1],{curl:.4}),
 stand=g=>{g.reset();rot(g,'L_Thigh',0,0,1,.05);rot(g,'R_Thigh',0,0,1,-.05)},
 sit=(g,l=.12)=>{g.reset();sitLegs(g);rot(g,'Spine',1,0,0,l);rot(g,'Spine2',1,0,0,.06)};
const SITS=[
 g=>{sit(g,.16);reach(g,1,.17,-.27,.40,[1,-1,-.4],{curl:.3});reach(g,-1,.15,-.27,.42,[1,-1,-.4],{curl:.3})},
 g=>{sit(g,.2);reach(g,1,.12,-.29,.36,[1,-1,-.3],{curl:.35});reach(g,-1,.065,.045,.17,[.5,-1,.4],{curl:.75,tw:.5});rot(g,'Head',0,0,1,-.1);rot(g,'Head',1,0,0,.08)},
 g=>{sit(g,-.14);reach(g,1,.05,-.33,.22,[1,-.4,-.4],{curl:.45});reach(g,-1,.03,-.31,.25,[1,-.4,-.4],{curl:.45})},
 g=>{sit(g,.1);reach(g,1,.135,.165,.03,[1,-.5,.5],{curl:.5,tw:.8});reach(g,-1,.2,-.28,.38,[1,-1,-.4],{curl:.3});rot(g,'Head',0,1,0,.12)},
 g=>{sit(g,.22);reach(g,1,.16,-.28,.38,[1,-1,-.4],{curl:.3});reach(g,-1,.26,-.24,.44,[.8,-1,-.3],{curl:.15});rot(g,'Head',1,0,0,.2)}];
const STS=[
 g=>{stand(g);reach(g,1,.235,-.36,.0,[1,.1,-.7],{curl:.6});reach(g,-1,.235,-.36,.0,[1,.1,-.7],{curl:.6})},
 g=>{stand(g);reach(g,1,.03,-.22,.20,[1,-.5,-.1],{curl:.4});reach(g,-1,.05,.03,.17,[.5,-1,.3],{curl:.75,tw:.5});rot(g,'Head',1,0,0,.08)},
 g=>{stand(g);rot(g,'Spine',1,0,0,.12);HANG(g,1);reach(g,-1,.2,-.30,.34,[.8,-1,-.4],{curl:.3})}];
/* juhlaeleet: ala- ja yläasento, joiden välillä liikutaan; f = tahti, s = 1 seisten, 0 istuen */
const both=(g,...a)=>{for(const s of[1,-1])reach(g,s,...a)};
const JOY=[
 {n:'taputus',f:3.1,A:g=>both(g,.17,-.14,.30,[1,-1,-.2],{curl:.1,hy:.3}),B:g=>both(g,.045,-.11,.32,[1,-1,-.2],{curl:.06,hy:.6})},
 {n:'nyrkki',f:1.7,A:g=>{HANG(g,1);reach(g,-1,.24,-.02,.24,[.6,-1,-.3],{curl:1,cl:.1})},B:g=>{HANG(g,1);reach(g,-1,.23,.29,.21,[.9,-.5,.4],{curl:1,cl:.4,noDrop:1})}},
 {n:'tuuletus',f:2.0,A:g=>{rot(g,'Spine1',1,0,0,.1);both(g,.17,-.10,.24,[.7,-1,-.6],{curl:1})},B:g=>{rot(g,'Spine1',1,0,0,-.04);both(g,.24,-.02,.20,[.8,-1,-.5],{curl:1,cl:.12})}},
 {n:'kädet ylös',f:.8,A:g=>{rot(g,'Spine2',1,0,0,-.06);both(g,.33,.33,.16,[1,-.5,.3],{curl:.85,cl:.42,noDrop:1})},B:g=>{rot(g,'Spine2',1,0,0,-.1);both(g,.29,.42,.12,[1,-.4,.3],{curl:.85,cl:.5,noDrop:1})}},
 {n:'helpotus',f:.25,A:g=>{rot(g,'Spine2',1,0,0,-.1);both(g,.085,.29,.03,[1,-.1,.35],{curl:.3,cl:.3,noDrop:1,tw:.4});rot(g,'Head',1,0,0,-.08)},B:g=>{rot(g,'Spine2',1,0,0,-.05);both(g,.08,.27,.05,[1,-.2,.5],{curl:.3,cl:.3,noDrop:1,tw:.4});rot(g,'Head',1,0,0,.1)}},
 {n:'olalle',f:1.3,turn:1,A:g=>{HANG(g,-1);reach(g,1,.33,-.03,.33,[.6,-1,-.2],{curl:.25,cl:.1})},B:g=>{HANG(g,-1);reach(g,1,.35,.05,.32,[.6,-1,-.2],{curl:.25,cl:.15})}},
 {n:'vilkutus',f:1.5,A:g=>{HANG(g,1);reach(g,-1,.26,.22,.18,[.8,-1,.2],{curl:.1,cl:.3,noDrop:1})},B:g=>{HANG(g,1);reach(g,-1,.36,.20,.17,[.8,-1,.2],{curl:.1,cl:.3,noDrop:1})}},
 {n:'olalle',f:1.3,turn:1,A:g=>{HANG(g,1);reach(g,-1,.33,-.03,.33,[.6,-1,-.2],{curl:.25,cl:.1})},B:g=>{HANG(g,1);reach(g,-1,.35,.05,.32,[.6,-1,-.2],{curl:.25,cl:.15})}}];
const GRIEF=[
 g=>{rot(g,'Spine',1,0,0,.26);both(g,.055,.11,.15,[.8,-1,.4],{curl:.35,tw:.9});rot(g,'Head',1,0,0,.38)},
 g=>{both(g,.085,.28,.03,[1,-.1,.4],{curl:.3,cl:.3,noDrop:1,tw:.4});rot(g,'Head',1,0,0,.12)},
 g=>{rot(g,'Spine',1,0,0,.1);reach(g,1,.05,-.26,.24,[1,-.5,-.2],{curl:.5});reach(g,-1,.045,.15,.15,[.7,-1,.3],{curl:.4,tw:.8});rot(g,'Head',1,0,0,.32)},
 g=>{reach(g,1,.2,-.32,.3,[1,-1,-.4],{curl:.5});reach(g,-1,.2,-.32,.3,[1,-1,-.4],{curl:.5});rot(g,'Head',1,0,0,.2)}];
/* ---- salin väki: asennot lasketaan kerran hahmotyyppiä kohti, liikkeet syntyvät ajossa ----
   Istuva väki näppäilee, painaa nappeja, kirjoittaa, juttelee ja katselee ruutuja. Siirtymä asennosta toiseen kulkee selästä sormiin
   pienellä viiveellä. Seisova siirtää painoa jalalta toiselle ja kääntyy askelin. Noustessa selkä kumartuu ensin ja tuoli rullaa taakse. */
const RIST=g=>{reach(g,1,-.085,-.235,.165,[1,-.9,-.1],{curl:.35});reach(g,-1,-.075,-.185,.215,[1,-.9,-.1],{curl:.3})},
 ISTU={k1:SITS[0],leuka:SITS[1],syli:SITS[2],kuul:SITS[3],noj:SITS[4],
  k2:g=>{sit(g,.2);reach(g,1,.25,-.28,.42,[1,-1,-.4],{curl:.28});reach(g,-1,.05,-.27,.40,[1,-1,-.4],{curl:.3})},
  k3:g=>{sit(g,.18);reach(g,1,.07,-.28,.38,[1,-1,-.4],{curl:.3});reach(g,-1,.28,-.26,.44,[1,-1,-.4],{curl:.25})},
  nO:g=>{sit(g,.27);reach(g,1,.17,-.28,.38,[1,-1,-.4],{curl:.35});reach(g,-1,.33,-.13,.53,[1,-1,-.3],{curl:.75,ix:.08})},
  nV:g=>{sit(g,.27);reach(g,-1,.16,-.28,.38,[1,-1,-.4],{curl:.35});reach(g,1,.31,-.12,.53,[1,-1,-.3],{curl:.75,ix:.08})},
  kirj:g=>{sit(g,.3);reach(g,1,.17,-.3,.34,[1,-1,-.3],{curl:.2});reach(g,-1,.08,-.29,.36,[1,-1,-.3],{curl:.75,tw:.3});rot(g,'Head',1,0,0,.26)},
  kyyn:g=>{sit(g,.32);both(g,.03,-.055,.27,[1,-1,.1],{curl:.6,tw:.4});rot(g,'Head',1,0,0,-.1)},
  rist:g=>{sit(g,-.1);RIST(g)},
  tuki:g=>{sit(g,.3);both(g,.25,-.33,.30,[1,-.3,-.8],{curl:.1})},
  juV:g=>{sit(g,.06);rot(g,'Spine1',0,1,0,.3);rot(g,'Spine2',0,1,0,.22);reach(g,1,.3,-.17,.3,[1,-1,-.3],{curl:.25,tw:-.4});reach(g,-1,.16,-.29,.36,[1,-1,-.4],{curl:.35})},
  juO:g=>{sit(g,.06);rot(g,'Spine1',0,1,0,-.3);rot(g,'Spine2',0,1,0,-.22);reach(g,-1,.3,-.17,.3,[1,-1,-.3],{curl:.25,tw:-.4});reach(g,1,.16,-.29,.36,[1,-1,-.4],{curl:.35})}},
 SEIS={lant:STS[0],leuka:STS[1],nojaa:STS[2],rist:g=>{stand(g);RIST(g)},
  selk:g=>{stand(g);both(g,.03,-.45,-.16,[1,-.1,-.55],{curl:.5})},
  roik:g=>{stand(g);HANG(g,1);HANG(g,-1)},
  kuul:g=>{stand(g);reach(g,1,.13,.165,.03,[1,-.5,.5],{curl:.5,tw:.8});HANG(g,-1)},
  osoi:g=>{stand(g);rot(g,'Spine1',1,0,0,.07);HANG(g,1);reach(g,-1,.24,.02,.56,[.7,-1,-.2],{curl:.85,ix:.04,noDrop:1})},
  juV:g=>{stand(g);rot(g,'Spine1',0,1,0,.22);reach(g,1,.27,-.2,.3,[1,-1,-.3],{curl:.25,tw:-.4});HANG(g,-1)},
  juO:g=>{stand(g);rot(g,'Spine1',0,1,0,-.22);reach(g,-1,.27,-.2,.3,[1,-1,-.3],{curl:.25,tw:-.4});HANG(g,1)}},
 PK={},LEG=/Thigh|Calf|Foot/,mj=u=>{u=clamp(u);return u*u*u*(10-15*u+6*u*u)},
 /* liike alkaa selästä ja etenee käteen (s) */
 VII=n=>/Finger/.test(n)?.17:/Hand/.test(n)?.13:/Forearm/.test(n)?.08:/UpperArm/.test(n)?.04:/Clavicle/.test(n)?.02:0;
function asennot(k,g){if(PK[k])return PK[k];const pose=(f,b)=>{(b||(()=>g.reset()))(g);f&&f(g);return g.grab()},mk=(q,b)=>({n:q.n,f:q.f,turn:q.turn,A:pose(q.A,b),B:pose(q.B,b)}),kaikki=o=>Object.fromEntries(Object.entries(o).map(([n,f])=>[n,pose(f)])),s0=g=>sit(g,0),s1=g=>sit(g,.1);
  const P={sit:pose(null,s1),sta:pose(null,stand),I:kaikki(ISTU),S:kaikki(SEIS),J0:[0,1,2].map(i=>mk(JOY[i],s0)),J1:JOY.map(q=>mk(q,stand)),SAD0:GRIEF.map(q=>pose(q,s1)),SAD1:GRIEF.slice(0,3).map(q=>pose(q,stand)),AX:{}};
  /* akselit vanhemman luun koordinaatistossa: x eteenpäin taivutus, y kierto vasemmalle, z kallistus */
  g.reset();g.updateWorldMatrix(true,true);const q=new THREE.Quaternion();for(const n of['Spine1','Spine2','Head','L_Thigh','R_Thigh','L_Calf','R_Calf','L_Foot','R_Foot','L_UpperArm','R_UpperArm']){g.B[n].parent.getWorldQuaternion(q).invert();P.AX[n]=[V(1,0,0),V(0,1,0),V(0,0,1)].map(a=>a.applyQuaternion(q))}
  return PK[k]=P}
function person(p,k,x,y,z,ry,sd,st=0){const o=grp(p,0,0,0),g=human(k);o.add(g);
  /* asennot lasketaan hahmon ollessa suorassa origossa */
  const P=asennot(k,g),L0=st?P.S:P.I,SAD=st?P.SAD1:P.SAD0;
  g.reset();o.position.set(x,y,z);o.rotation.y=ry;o.rotation.order='YXZ';
  /* kuulokkeet */
  const hd=g.B.Head,hs=grp(null);g.updateWorldMatrix(true,true);const w=hd.getWorldPosition(V(0,0,0));hs.position.copy(w).add(V(0,.085,0));hs.rotation.y=ry;put(hs,new THREE.TorusGeometry(.094,.007,8,22,3.14),AS.plast,0,.012,0);for(const s of[-1,1])put(hs,G.cyl(.032,.032,.028,16),AS.plast,s*.094,0,.004,0,0,1.571);put(hs,G.cyl(.004,.004,.12,6),AS.plast,.085,-.045,.055,1.15,0,.25);fuse(hs,[...hs.children]);o.parent.updateWorldMatrix(true,false);o.parent.add(hs);hs.updateMatrixWorld(true);hd.attach(hs);
  const rnd=Math.random,ran=(a,b)=>a+rnd()*(b-a),val=L=>{let s=0;for(const q of L)s+=q[1];s*=rnd();for(const q of L)if((s-=q[1])<=0)return q[0];return L[0][0]};
  const alku=st?(st>1?L0.nojaa:[L0.lant,L0.rist,L0.selk,L0.leuka][sd%4]):[L0.k1,L0.k2,L0.kuul,L0.kyyn,L0.kirj,L0.leuka][Math.floor(hash(sd,1,17)*6)],ns=Object.keys(alku).filter(n=>!(LEG.test(n))),nl=Object.keys(alku).filter(n=>LEG.test(n)),DL=Object.fromEntries(ns.map(n=>[n,VII(n)]));
  const Q={},F={};for(const n of ns){Q[n]=alku[n].clone();F[n]=alku[n].clone()}o.k=sd;const e0=rnd()*99,_a=new THREE.Quaternion(),_b=new THREE.Quaternion(),_e=new THREE.Euler();
  let lt=null,su=st?1:0,ylos=0,ev=0,job=null,t1=0,last=-1,sadOn=false,sT=0,sadN=0,sg={A:alku,B:null,t0:-9,D:1},jono=[],stT=0,te='',jut=0,yw=0,tn=null,sx=0,s0=0,s1=0,sxT=-9,sxN=0,ka={y:0,p:0,y0:0,p0:0,y1:0,p1:0,t0:-9,D:.4,n:0},puis=-9;
  const lisaa=(n,x,y,z)=>{const A=P.AX[n],q=g.B[n].quaternion;if(z)q.premultiply(_b.setFromAxisAngle(A[2],z));if(x)q.premultiply(_b.setFromAxisAngle(A[0],x));if(y)q.premultiply(_b.setFromAxisAngle(A[1],y))},tq=(n,x,y,z)=>g.B[n].quaternion.multiply(_b.setFromEuler(_e.set(x,y,z)));
  /* siirry asentoon: kesto liikkeen pituuden mukaan */
  const siirry=(t,A,B=null,no=1,f=1,muoto='')=>{let m=0;for(const n of['L_UpperArm','R_UpperArm','L_Forearm','R_Forearm','Spine1'])m=Math.max(m,Q[n].angleTo(A[n]));for(const n of ns)F[n].copy(Q[n]);sg={A,B,t0:t,D:clamp(.34+.44*m,.4,1.25)*no,f,muoto}};
  const katso=(t,y,p,D)=>{ka.y0=ka.y;ka.p0=ka.p;ka.y1=y;ka.p1=p;ka.t0=t;ka.D=D??clamp(.22+Math.abs(y-ka.y)*.45+Math.abs(p-ka.p)*.4,.24,.7)};
  const kaanny=(t,b)=>{if(Math.abs(b-yw)>.06&&!(tn&&t<tn.t0+1.15))tn={t0:t,a:yw,b,s:b>yw?0:1}};
  /* naapuri vastaa juttuun: kumpikin kääntyy toista kohti */
  o.juttele=(d,t,kes)=>{if(job||sadOn||su>.02&&!st)return false;te='juttu';jut=d;jono=[];siirry(t,L0[d>0?'juV':'juO']);stT=t+kes;ka.n=0;return true};
  /* seuraava työ */
  const tyo=(t,h)=>{if(jono.length){const [A,k]=jono.shift();siirry(t,L0[A],null,.85);stT=t+sg.D+k;return}
    const N=o.naap&&t>puis?1:0;te=st?val(st>1?[['nojaa',4],['osoi',1.6],['leuka',1],['rist',1],['juttu',2*N]]:[['lant',2],['rist',2.2],['selk',1.6],['leuka',1.4+h],['kuul',1.1+h],['osoi',.7],['roik',.8],['juttu',.8*N]])
      :val([['napp',5-2*h],['nappi',2],['kirj',1.5*(1-h)],['leuka',1.4+h],['syli',.7*(1-h)],['kuul',1.4+1.6*h],['noj',.9],['rist',.9*(1-.6*h)],['kyyn',1+2*h],['juttu',1.5*N*(1-h)]]);
    ka.n=Math.min(ka.n,t+.3);let A=te,k=ran(3.5,9);
    if(te==='napp'){for(let i=0,n=2+rnd()*4|0;i<n;i++)jono.push([['k1','k2','k3'][rnd()*3|0],ran(.5,2)]);A='k1';k=ran(.6,2)}
    else if(te==='nappi'){A=rnd()<.6?'nO':'nV';k=ran(.25,.6);jono.push(['k1',ran(1,3)]);if(rnd()<.35)jono.unshift([A==='nO'?'nV':'nO',.3])}
    else if(te==='osoi'){k=ran(1.2,2.6);jono.push([st>1?'nojaa':'roik',ran(2,4)])}
    else if(te==='juttu'){jut=o.naap.d;k=ran(2.5,6);puis=t+k+ran(8,20);if(rnd()<.8)o.naap.o.juttele(-jut,t+.35,k);A=jut>0?'juV':'juO'}
    siirry(t,L0[A]);stT=t+sg.D+k;if(st===1)kaanny(t,te==='juttu'?jut*.55:rnd()<.45?ran(-.35,.35):yw)};
  /* jokainen iloitsee omalla viiveellään, omalla eleellään ja omassa tahdissaan */
  const next=(t,big,first)=>{const S1=st||big&&!o.istuu&&(job?job.s:rnd()<.86),L=S1?P.J1:P.J0,nv=o.naap&&S1;let i;do{i=S1?(first?[1,2,3,3,3,4,1,0][rnd()*8|0]:val([[0,6],[1,.8],[2,.8],[3,.8],[4,.5],[6,.7],[5,nv?1.6:0]])):(first?[1,2,0]:[0,0,0,1,2])[rnd()*(first?3:5)|0]}while(i===last&&rnd()<.8);last=i;
    let q=L[i];if(q.turn&&o.naap.d<0)q=L[7];const nou=S1&&su<.35;job={g:q,s:S1,from:t,to:t+(i===0?ran(2.8,6.5):ran(1.3,2.6))+(nou?.7:0),f:q.f*ran(.88,1.14),am:ran(.8,1),od:nou?t+.5:0};te='ilo';if(nou)siirry(t,L0.tuki,null,.5);else aloita(t);katso(t,q.turn?o.naap.d*.5:ran(-.25,.25),i===3?-.22:-.1)};
  const aloita=t=>{job.od=0;job.t0=t;siirry(t,job.g.A,job.g.B,.72,job.f,job.g.n);if(st||su>.9)kaanny(t,job.g.turn?o.naap.d*.7:0)};
  o.tick=(t,E,bad,stress=0)=>{const dt=lt==null?0:clamp(t-lt,0,.1);if(lt==null){stT=t+rnd()*3;sxN=t+rnd()*5}lt=t;
    if(E&&E.at!==ev){ev=E.at;job=null;t1=rnd()<(E.big?.95:.38)?t+.15+(-Math.log(1-rnd()*.95))*(E.big?.6:.45):1e9;o.end=E.big?t+9+rnd()*10:t+1.1+rnd()*1.1}
    if(!E)t1=1e9,job&&(job.to=Math.min(job.to,t+.2+rnd()*.5),o.end=Math.min(o.end,job.to));
    if(t>=t1&&!job&&t<o.end)next(t,E&&E.big,true);if(job&&job.od&&t>=job.od)aloita(t);if(job&&t>job.to){if(t<o.end&&E)next(t,E.big,false);else{job=null;t1=1e9;stT=t+(st||su<.1?0:.35);jono=[]}}
    /* huono uutinen: käsi suulle tai otsalle, asento vaihtuu harvoin, pää painuu ja pudistelee */
    if(bad>.05){if(!sadOn){sadOn=true;sT=t+rnd()*2.2;sadN=0}if(!job&&t>sT){te='suru';jono=[];siirry(t,SAD[(sadN?rnd()*SAD.length:sd+rnd()*2)%SAD.length|0],null,sadN?1.5:1);sT=t+ran(5,11);sadN++;katso(t,ran(-.12,.12),ran(.02,.2),.9);ka.n=t+ran(2,5)}}else if(sadOn){sadOn=false;stT=t+rnd()*1.5}
    const sad=sadOn&&te==='suru'&&!job;if(!job&&!sadOn&&t>=stT)tyo(t,clamp(stress));
    /* nousu ja istuutuminen */
    if(!st){const h=job&&job.s?1:0;su=clamp(su+(h?dt/1.05:-dt/1.5))}const er=st?1:mj((su-.24)/.76),kum=st?0:.62*Math.sin(3.1416*clamp(su/.86))**1.3;
    /* asento: kaari alusta kohteeseen, juhlaeleissä kohde liikkuu tahdissa */
    let osc=0;if(sg.B){const u=(t-sg.t0)*sg.f,c=.5-.5*Math.cos(u*6.2832);osc=sg.muoto==='taputus'?c**.7:job?c*(job.am??1)*(sg.f>1?.86+.14*Math.sin(t*1.3+e0):1):c}
    const uu=t-sg.t0;for(const n of ns){const w=mj((uu-DL[n]*sg.D)/(sg.D*(1-DL[n])));_a.copy(sg.A[n]);if(sg.B)_a.slerp(sg.B[n],osc);const q=Q[n];if(w>=1)q.copy(_a);else q.copy(F[n]).slerp(_a,w);g.B[n].quaternion.copy(q)}
    for(const n of nl){const q=g.B[n].quaternion;if(st)q.copy(P.sta[n]);else q.copy(P.sit[n]).slerp(P.sta[n],er)}
    /* katse: nopea siirto, sitten paikallaan; ylävartalo seuraa vähän */
    if(t>ka.n){const h=clamp(stress),r=rnd(),ki=st>1?.3:.24;if(sad){katso(t,ran(-.2,.2),ran(-.12,.22),1.1);ka.n=t+ran(3,7)}else{if(te==='juttu'&&!job){if(r<.75)katso(t,jut*ran(.5,.7),ran(-.02,.08));else katso(t,0,-.12)}else if(te==='kirj')katso(t,r<.8?ran(-.1,.05):0,r<.8?ran(0,.08):-.3);else if(te==='napp'||te==='nappi')r<.62-.3*h?katso(t,ran(-.28,.28),ran(.14,.28)):katso(t,ran(-.15,.15),ran(-.16,-.06));else if(r<.56+.35*h||job)katso(t,ran(-.18,.18),ran(-.18,-.05));else if(r<.8)katso(t,ran(-.35,.35),ki);else katso(t,(rnd()<.5?-1:1)*ran(.45,.85),ran(-.03,.08));ka.n=t+ran(1.1,4.6)}}
    {const w=mj((t-ka.t0)/ka.D);ka.y=mix(ka.y0,ka.y1,w);ka.p=mix(ka.p0,ka.p1,w)}
    /* paino jalalta toiselle, käännös kahdella askeleella; jalkapohjat pysyvät paikoillaan */
    if(t>sxN){sxN=t+ran(3.5,11);s0=sx;s1=(sx>0?-1:1)*ran(.012,.042);sxT=t}sx=mix(s0,s1,mj((t-sxT)/1.5));const sw=st?1:er,X=(sx+.005*Math.sin(t*.83+e0))*sw,Zs=.007*Math.sin(t*.61+e0*2)*sw,ty=job&&/ylös|tuuletus/.test(job.g.n)&&!job.od?.15*osc*er:0;
    const kav=[0,0],ky=[0,0];if(tn){const u=(t-tn.t0)/1.15;yw=mix(tn.a,tn.b,mj(u));[tn.s,1-tn.s].forEach((i,j)=>{const v=clamp((u-.04-.46*j)/.46);kav[i]=.30*Math.sin(3.1416*v);ky[i]=mix(tn.a,tn.b,mj(v))-yw});if(u>=1)tn=null}
    if(sw>.01)['L','R'].forEach((s,i)=>{const va=clamp((i?1:-1)*sx/.036)*.15*sw,a=va+kav[i]*sw+ty;lisaa(s+'_Thigh',-a+Zs/.9,ky[i]*sw,-X/.9);lisaa(s+'_Calf',2*a,0,0);lisaa(s+'_Foot',-a-Zs/.9,0,X/.9)});
    if(!st&&su>0){const v=.55*Math.sin(3.1416*clamp(su*1.15))*(1-er*.5);lisaa('L_Calf',v,0,0);lisaa('R_Calf',v*.8,0,0);lisaa('L_Foot',-v,0,0);lisaa('R_Foot',-v*.8,0,0)}
    g.position.set(X,(st?0:mix(-.40,0,er))-.9*(1-Math.cos(ty)),st?-.02+Zs:mix(-.02,.12,er)+Zs);g.rotation.y=yw*sw;if(o.tuoli){const d=.36*mj((su-.28)/.6);if(d!==o.td){o.td=d;o.tuoli(d)}}
    /* hengitys, selän eläminen, pienet kädenliikkeet */
    const il=job?1:0,br=Math.sin(t*(il?2.6:sad?.95:1.35+.5*stress)+e0),hu=Math.sin(t*.23+e0*3)*.6+Math.sin(t*.41+e0*5)*.4;let hy=0;if(sad){const v=(t+e0)%7.3;if(v<1.9)hy=.20*Math.sin(v*6.6)*Math.sin(v/1.9*3.1416)}
    lisaa('Spine1',kum*.62+.016*hu*(st?.7:1.3)+(sad?.05:0)+stress*.03*(st?0:1),ka.y*.12+(il?.05*Math.sin((t-sg.t0)*sg.f*3.1416):0),X*1.1+.010*Math.sin(t*.29+e0*7));lisaa('Spine2',kum*.38+.010*br*(il?1.8:1),ka.y*.16,0);lisaa('Head',ka.p*.9-kum*.5-.006*br+(il&&sg.muoto==='taputus'?.03*osc:0),ka.y*.78+hy,.03*Math.sin(t*.37+e0)-X*.6);
    if(!job&&!sad){if((te==='napp'||te==='nappi'&&uu>sg.D)&&uu>sg.D*.8){const a=Math.max(0,Math.sin(t*1.9+e0)),b=Math.max(0,Math.sin(t*1.5+e0*2+1.6));tq('L_Hand',0,0,Math.sin(t*17+e0)*.09*a);tq('R_Hand',0,0,Math.sin(t*15.3+e0)*.09*b)}
      else if(te==='kirj'&&uu>sg.D){const a=Math.sin(t*.9+e0)>-.6?1:0;tq('R_Hand',0,Math.sin(t*12.5)*.05*a,Math.sin(t*9.1+1)*.07*a);lisaa('R_UpperArm',0,.035*Math.sin(t*.7),0)}
      else if(te==='juttu'&&uu>sg.D*.7){const a=.5+.5*Math.sin(t*.8+e0),s=jut>0?'L':'R';lisaa(s+'_UpperArm',-.10*a*Math.sin(t*4.1+e0),0,0);tq(s+'_Hand',0,0,.16*a*Math.sin(t*4.1+e0+.7));hy=.05*a*Math.sin(t*5);lisaa('Head',hy,0,0)}}};
  o.tick(0,null,0,0);lt=null;return o}

/* ---------- Näyttöjen kuvankäsittely: valotus, hehku, rae ---------- */
const rt=(w,h,s)=>new THREE.WebGLRenderTarget(w,h,{samples:s,type:THREE.HalfFloatType,generateMipmaps:false,depthBuffer:w>220,stencilBuffer:w>220});
const QV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mkBloom=(lo,hi)=>{let q,A,B,C,m1,m2;return {tex:()=>B?.texture,run(R,src){if(!q){q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));q.frustumCulled=false;A=rt(220,165,0);B=rt(220,165,0);
    m1=new THREE.ShaderMaterial({uniforms:{m:{value:null}},vertexShader:QV,fragmentShader:'uniform sampler2D m;varying vec2 v;void main(){vec3 s=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec3 c=texture2D(m,v+vec2(i,j)*vec2(.0022,.003)).rgb;if(!(c.r+c.g+c.b<1e5)||!(c.r+c.g+c.b>=0.))c=vec3(0.);c=min(c,vec3(12.));s+=c*smoothstep('+lo.toFixed(2)+','+hi.toFixed(2)+',max(c.r,max(c.g,c.b)));}gl_FragColor=vec4(s/9.,1.);}',depthTest:false,depthWrite:false});
    m2=new THREE.ShaderMaterial({uniforms:{m:{value:null},d:{value:new THREE.Vector2()}},vertexShader:QV,fragmentShader:'uniform sampler2D m;uniform vec2 d;varying vec2 v;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<10;i++){float f=float(i),g=exp(-f*f/26.)+.12*exp(-abs(f)*.12);s+=texture2D(m,v+d*f).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}',depthTest:false,depthWrite:false});C=new THREE.Scene();C.add(q)}
    const K=new THREE.Camera(),go=(t,m)=>{q.material=m;R.setRenderTarget(t);R.render(C,K)};m1.uniforms.m.value=src;go(A,m1);for(const s of[1,2.4]){m2.uniforms.m.value=A.texture;m2.uniforms.d.value.set(s/220,0);go(B,m2);m2.uniforms.m.value=B.texture;m2.uniforms.d.value.set(0,s/165);go(A,m2)}m2.uniforms.m.value=A.texture;m2.uniforms.d.value.set(0,0);go(B,m2)}}};const bloom=mkBloom(1.5,4);
const TV=(map,lin)=>new THREE.ShaderMaterial({uniforms:{map:{value:map},bl:{value:null},bk:{value:0},ex:{value:1},t:{value:0},st:{value:0},sg:{value:0},md:{value:0},lin:{value:lin?1:0},cov:{value:new THREE.Vector2(1,1)}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`precision highp float;uniform sampler2D map,bl;uniform float t,st,sg,md,lin,ex,bk;uniform vec2 cov;varying vec2 v;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  vec3 S(vec2 u){vec2 q=(u-.5)*cov+.5;vec3 c=texture2D(map,q).rgb;return lin>.5?min(c,vec3(24.)):pow(c,vec3(2.2));}
  vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 u=v;float T=mod(floor(t*24.),97.);float film=md<.5?1.:0.,bw=md>.5&&md<1.5?1.:0.;
   if(md>2.5){vec2 z=u-.5;u=.5+z*(1.+dot(z,z)*.05);}
   u=(u-.5)*(1.-.012*film)+.5+(vec2(h(vec2(T,1.7)),h(vec2(T,9.1)))-.5)*.0028*film;
   float g=max(0.,sg-.12)*1.136;float ln=floor(v.y*240.);u.x+=(h(vec2(ln*.17,T))-.5)*(.0016*bw+g*.022);u.x+=smoothstep(.96,1.,sin(v.y*7.+t*2.3))*g*.08;u.y=fract(u.y+step(.985,h(vec2(T*.13,3.)))*g*.12);
   vec2 e=v-.5;float ca=(.0011*film+.0008*bw+g*.005);vec2 cd=e*ca*2.+vec2(g*.004,0.);vec3 c=vec3(S(u+cd).r,S(u).g,S(u-cd).b);
   if(md>2.5){vec3 G=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785;G+=S(u+vec2(cos(a),sin(a)*1.3)*.007);}c+=G*.055;}
   if(md<1.5){vec2 o=vec2(.0009,.0012)*(1.+bw*1.6);c=c*.5+(S(u+o)+S(u-o)+S(u+vec2(o.x,-o.y))+S(u-vec2(o.x,-o.y)))*.125;}
   vec3 B=texture2D(bl,u).rgb*bk;c+=B*mix(vec3(.14),vec3(.34,.17,.10),film)*(1.+bw);
   if(bw>.5)c+=S(u-vec2(.014,0.))*.07;
   c*=1.-dot(e,e)*(md>2.5?.3:.75);if(md<2.5)c=aces(c*ex);c=pow(c,vec3(.4545));float l=dot(c,vec3(.3,.59,.11));
   float n=h(floor(v*vec2(760.,570.))*vec2(.0131,.0173)+T*.37)+h(floor(v*vec2(760.,570.))*vec2(.0217,.0091)+T*.73)-1.;
   if(film>.5){c=mix(vec3(l),c,.9);c=c*vec3(1.02,.985,.92)+vec3(.018,.02,.03)*(1.-l);c+=n*(.028+.05*l*(1.-l)*4.*.6);vec2 k=vec2(h(vec2(T,.3)),h(vec2(T,.7)));c-=step(length((v-k)*vec2(1.33,1.)),.0022)*step(.72,h(vec2(T,.11)))*.6;}
   else if(bw>.5){l=smoothstep(.03,.93,l*1.06);c=vec3(l)*vec3(.9,1.,1.03)+.022;c*=.95+.05*sin(v.y*3.1416*262.*2.);c+=n*.08;}
   float q=h((floor(v*vec2(150.,112.))+T*1.7)*vec2(.113,.171));c=mix(c,vec3(q*q)*vec3(.82,.95,.97),clamp(st+step(.985,h(vec2(ln*.21,T)))*g*.55,0.,1.));
   if(md>2.5){c*=.86+.14*sin(v.y*3.1416*250.);vec2 z=abs(e)*2.;c*=smoothstep(1.02,.96,max(z.x,z.y));}
   c=pow(max(c,vec3(0.)),vec3(2.2));c+=vec3(.010,.012,.013)*smoothstep(.55,.0,length(e-vec2(-.22,.3)));gl_FragColor=vec4(c*1.12,1.);}`});

let probC=cvs(1200,196),probT=ctex(probC),plateC=cvs(1024,64),plateT=ctex(plateC),mapC=cvs(480,360),mapT=ctex(mapC),telC=cvs(480,360),telT=ctex(telC);
const F="'Sofia Sans Condensed','Arial Narrow',sans-serif";
function drawPlate(){const g=plateC.getContext('2d');g.fillStyle='#0a2025';g.fillRect(0,0,1024,64);g.font='800 44px '+F;
  let m={hold:'Odottaa',fault:'Vika',run:'Suora kuva',pass:'Läpi',win:'Perillä',home:'Keskeytetty'}[S.mode]||'Ei signaalia';if(S.txt)m=S.txt;g.fillStyle=S.mode==='fail'||S.mode==='lost'?'#ff7a5c':'#a9d6c6';const n=D[S.i][0],lev=f=>{g.font='800 '+f+'px '+F;return[g.measureText(n).width,g.measureText(m).width]};let f=44,w=lev(f);while(f>27&&w[0]+w[1]>944)w=lev(--f);const mah=w[0]+w[1]<=944;if(!mah){f=44;while(f>22&&lev(f)[1]>984)f--}g.textAlign='right';g.fillText(m,1004,32+f*.34);if(mah){g.fillStyle='#eef3ea';g.textAlign='left';g.fillText(n,20,32+f*.34)}plateT.needsUpdate=true}
const T2=(g,x,y,t,c='#9fd8c4',f=13)=>{g.fillStyle=c;g.font='600 '+f+'px ui-monospace,Menlo,Consolas,monospace';g.fillText(t,x,y)};
const MBG={},mapBG=k=>MBG[k+'/'+(M.maa||0)]??(MBG[k+'/'+(M.maa||0)]=(()=>{const c=cvs(480,360),g=c.getContext('2d');g.fillStyle='#02090b';g.fillRect(0,0,480,360);
  if(k===3){g.strokeStyle='rgba(120,220,200,.10)';for(let i=0;i<13;i++){g.beginPath();g.moveTo(i*40,0);g.lineTo(i*40,360);g.stroke();g.beginPath();g.moveTo(0,i*40);g.lineTo(480,i*40);g.stroke()}g.fillStyle='#ffd98a';g.shadowBlur=26;g.shadowColor='#ffb040';g.beginPath();g.arc(240,180,11,0,7);g.fill();g.shadowBlur=0;g.lineWidth=1.6;return c}
  if(k===4){g.globalAlpha=.8;g.drawImage(AS.mars.image,0,48,480,264);g.globalAlpha=1;const d=g.getImageData(0,48,480,264);for(let i=0;i<d.data.length;i+=4){const v=clamp((d.data[i]-55)/150);d.data[i]=26+v*170;d.data[i+1]=14+v*92;d.data[i+2]=12+v*52}g.putImageData(d,0,48);g.strokeStyle='rgba(255,190,140,.16)';for(let i=0;i<=12;i++){g.beginPath();g.moveTo(i*40,48);g.lineTo(i*40,312);g.stroke()}for(let i=0;i<=6;i++){g.beginPath();g.moveTo(0,48+i*44);g.lineTo(480,48+i*44);g.stroke()}return c}
  if(k<2){const im=k?AS.mare.image:AS.earth.image;g.filter='none';g.globalAlpha=.55;g.drawImage(im,0,k?0:0,im.width,k?im.height*.6:im.height,0,48,480,264);g.globalAlpha=1;const d=g.getImageData(0,48,480,264);for(let i=0;i<d.data.length;i+=4){const x=i/4%480,y=Math.floor(i/1920),R=d.data[i],G=d.data[i+1],B=d.data[i+2];let v=k?clamp((R-52)/70):(R>B*.62&&R+G>42?.5:.07);if(!k&&x<479){const j=i+4,w=d.data[j]>d.data[j+2]*.62&&d.data[j]+d.data[j+1]>42?.5:.07;}v*=.9+hash(x,y,1)*.2;if(k){d.data[i]=20+v*60;d.data[i+1]=46+v*150;d.data[i+2]=50+v*120}else{const w=clamp((v-.05)/.42);[M.maa?[30,150,140,206,160,92]:[14,34,66,104,146,176]].forEach(q=>{for(let j=0;j<3;j++)d.data[i+j]=(q[j]+(q[j+3]-q[j])*w)*(M.maa?.66:1)*(.86+hash(x,y,1)*.14)})}}g.putImageData(d,0,48);g.strokeStyle='rgba(120,220,200,.18)';for(let i=0;i<=12;i++){g.beginPath();g.moveTo(i*40,48);g.lineTo(i*40,312);g.stroke()}for(let i=0;i<=6;i++){g.beginPath();g.moveTo(0,48+i*44);g.lineTo(480,48+i*44);g.stroke()}}
  else{g.strokeStyle='rgba(120,220,200,.12)';for(let i=0;i<13;i++){g.beginPath();g.moveTo(i*40,0);g.lineTo(i*40,360);g.stroke();g.beginPath();g.moveTo(0,i*40);g.lineTo(480,i*40);g.stroke()}g.drawImage(AS.earthdisc.image,18,190,130,130);g.drawImage(AS.moondisc.image,392,62,52,52)}return c})());
function drawMap(t){const g=mapC.getContext('2d'),i=S.i,k=M.map[i],u=M.K?.[i]?.r?1-clamp(S.u):clamp(S.u);if(M.reitti&&(t%16<9||S.mode==='hold')){g.save();g.shadowBlur=0;g.fillStyle='#02090b';g.fillRect(0,0,480,360);g.translate(0,46);M.reitti(g,480,314,i,t);g.restore();g.shadowBlur=0;g.textBaseline='alphabetic';g.textAlign='left';T2(g,12,30,(i+1)+'/'+D.length+' '+D[i][0].toUpperCase(),'#d6f5e9',22);mapT.needsUpdate=true;return}g.drawImage(mapBG(k),0,0);g.lineWidth=2.4;g.shadowBlur=6;g.shadowColor='#ffc890';let x,y;
  if(k===3){const K=M.K?.[i]||{a:'Maa',b:'Mars',d:590,u:[0,1]},Rb=K.s?48:122,q=K.u[0]+(K.u[1]-K.u[0])*u,A0=-.35,ko=(a,R)=>[240+Math.cos(a)*R*1.35,180-Math.sin(a)*R],f=p=>ko(A0+p*Math.PI,78+(Rb-78)*(1-Math.cos(p*Math.PI))/2);
    g.lineWidth=1.6;for(const[R,C]of[[78,'rgba(120,190,255,.7)'],[Rb,'rgba(255,140,90,.7)']]){g.strokeStyle=C;g.beginPath();g.ellipse(240,180,R*1.35,R,0,0,7);g.stroke()}
    g.lineWidth=2.4;g.strokeStyle='#ffd9a8';g.beginPath();for(let p=0;p<=q+.001;p+=.02)g.lineTo(...f(p));g.stroke();g.setLineDash([5,6]);g.strokeStyle='rgba(255,217,168,.45)';g.beginPath();for(let p=q;p<=1.001;p+=.02)g.lineTo(...f(p));g.stroke();g.setLineDash([]);
    const B=(a,R,C,l)=>{const[X,Y]=ko(a,R);g.fillStyle=C;g.beginPath();g.arc(X,Y,7,0,7);g.fill();T2(g,Math.min(X+11,470-l.length*9),Y+(Y>180?20:-10),l,'#d6f5e9',15)};B(A0+q*(K.s?1.2:2.4),78,'#6fb8ff',K.a.toUpperCase());B(A0+Math.PI-(1-q)*(K.s?2.2:1.2),Rb,'#ff8a5a',K.b.toUpperCase());[x,y]=f(q);S.jal=K.d*(1-q)}
  else if(k!==2){const w=k===4?[40,0,1.3]:i===0?[118,.0,.30]:i===1?[190,.1,.6]:i===2?[118,0,2.2]:SI()===9?[20,0,1]:[60,0,1.6],f=p=>{const X=w[0]+p*480*(i===2?1:.52)*(i<2?w[2]+.2:1);return[((X%480)+480)%480,180-Math.sin((X-118)/480*6.283*1+.52)*(k?34:62)-(i===0?0:0)]};g.strokeStyle=M.maa&&!k?'#ffffff':'#ffd9a8';g.setLineDash([]);let last=-1;g.beginPath();for(let p=0;p<=1;p+=.01){const[a,b]=f(p*(i===2?2:1));if(p>u&&last>=0){g.stroke();g.beginPath();g.setLineDash([5,6]);g.strokeStyle='rgba(255,217,168,.45)';last=-1}if(last<0||a<last)g.moveTo(a,b);else g.lineTo(a,b);last=a}g.stroke();g.setLineDash([]);[x,y]=f(u*(i===2?2:1))}
  else{const f=p=>[mix(mix(148,250,p),mix(250,412,p),p),mix(mix(232,60,p),mix(60,92,p),p)];g.strokeStyle='#ffd9a8';g.beginPath();for(let p=0;p<=u+.001;p+=.02)g.lineTo(...f(p));g.stroke();g.setLineDash([5,6]);g.strokeStyle='rgba(255,217,168,.45)';g.beginPath();for(let p=u;p<=1;p+=.02)g.lineTo(...f(p));g.stroke();g.setLineDash([]);[x,y]=f(u)}
  g.strokeStyle='#ff8a5c';g.lineWidth=2;g.beginPath();g.moveTo(x-13,y);g.lineTo(x+13,y);g.moveTo(x,y-13);g.lineTo(x,y+13);g.stroke();g.globalAlpha=1-t%1;g.beginPath();g.arc(x,y,6+t%1*22,0,7);g.stroke();g.globalAlpha=1;g.shadowBlur=0;
  g.fillStyle='#02090b';g.fillRect(0,0,480,46);g.fillRect(0,314,480,46);const sec=Math.floor(S.sec);T2(g,12,30,D[i][0].toUpperCase(),'#d6f5e9',20);T2(g,366,30,''+String(Math.floor(sec/3600)).padStart(3,'0')+':'+String(Math.floor(sec/60)%60).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'),'#ffd9a8',18);T2(g,12,342,k===3?(S.jal<1?'PERILLÄ':'MATKAA JÄLJELLÄ '+(S.jal>=1e6?(S.jal/1e6).toFixed(1).replace('.',',')+' BILJ KM':Math.round(S.jal)+' MILJ KM')):k===2?'ETÄISYYS MAASTA '+Math.round(S.alt/1000)+' 000 KM':'LAT '+((180-y)*.7).toFixed(1).padStart(6)+'  LON '+(x*.75-180).toFixed(1).padStart(6)+'  KORKEUS '+S.alt.toFixed(S.alt<20?1:0).replace('.',',')+' KM','#9fd8c4',15);mapT.needsUpdate=true}
/* sivuruutu: onnistumisen mahdollisuus vaiheittain. Vihreä osa onnistuu, punainen osa on menetys, keltainen viiva on arpa. */
/* testitila: vihreä onnistuu, punainen on menetys, keltainen viiva on arpa */
function drawArvat(){const g=telC.getContext('2d'),bad=S.mode==='fail',Y=v=>278-v*206,n=D.length;g.fillStyle='#02090b';g.fillRect(0,0,480,360);g.textAlign='center';
  D.forEach((d,k)=>{const cur=k===S.i&&S.mode!=='win'&&S.mode!=='hold',dn=k<S.i||S.mode==='win',p=S.pros[k],w0=440/n,x=36+k*w0,w=w0-9,mk=cur?S.merkki:dn?S.hist[k]:null;
    for(let q=0;q<25;q++){const v=(q+.5)/25,y=Y((q+1)/25)+1;g.fillStyle=v<=p?(cur?'#46e688':dn?'#2f9a62':'#27704f'):(cur?(bad?'#ff4a26':'#b3341b'):'#4a1a10');g.fillRect(x,y,w,6.4)}
    if(cur){g.strokeStyle='#fff';g.lineWidth=2.5;g.strokeRect(x-3,Y(1)-3,w+6,212)}if(mk!=null){g.fillStyle='#ffe36b';g.shadowColor='#ffe36b';g.shadowBlur=9;g.fillRect(x-5,Y(mk)-2.6,w+10,5.2);g.shadowBlur=0}
    T2(g,x+w/2,312,String(Math.round(p*100)),cur?'#ffffff':'#d6f5e9',24)});
  g.textAlign='left';const p=S.pros[S.i];T2(g,10,40,S.mode==='win'?'ONNISTUI':S.mode==='hold'?'VALMIINA':'ONNISTUU '+Math.round(p*100)+' %',p<.6?'#ffb43c':'#c4ffe2',29);g.textAlign='right';T2(g,472,40,bad?'MENETETTY':S.mode==='fault'?'VIKA':S.mode==='home'?'KESKEYTYS':'','#ff8a6c',22);
  g.textAlign='left';T2(g,10,345,'VIHREÄ: LÄPI',  '#7ff0ac',15);T2(g,160,345,'PUNAINEN: MENETYS','#ff9a80',15);g.textAlign='right';T2(g,472,345,'KELTAINEN: ARPA','#ffe36b',15);g.textAlign='left';telT.needsUpdate=true}
/* sivuruutu: lähetyksen vaiheet ja aikajana */
function drawTel(){if(S.pros)return drawArvat();const g=telC.getContext('2d');g.fillStyle='#02090b';g.fillRect(0,0,480,360);if(S.lippu)g.drawImage(S.lippu,404,14,60,36);g.textAlign='left';T2(g,16,42,S.otsikko,'#d6f5e9',24);
  const n=D.length,h=Math.min(46,272/n);D.forEach((d,k)=>{const y=74+k*h,cur=k===S.i&&S.mode!=='win',dn=k<S.i||S.mode==='win';g.fillStyle=dn?'#1d5c3e':cur?'#12382c':'#0a1a1a';g.fillRect(16,y,448,h-7);if(cur){g.fillStyle='#2f9a62';g.fillRect(16,y,448*S.u,h-7);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(16,y,448,h-7)}T2(g,28,y+h/2+3,d[0].toUpperCase(),cur?'#ffffff':dn?'#a5e8c4':'#5f8a80',19)});telT.needsUpdate=true}
/* seinätaulu: järjestelmien tila; vaiheen kriittinen järjestelmä seuraa signaalia */
/* numerot aikakauden mukaan: 1962 rullanumerot, 1969 hehkuputket, 1976 punaiset segmentit */
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg','-':'g'};
function digits(g,cx,cy,h,str){const E=M.era,w=h*(E===2?.56:.62),gap=h*(E===2?.14:.08),W=[...str].map(c=>c===':'?h*.3:w),tot=W.reduce((a,b)=>a+b+gap,-gap);let x=cx-tot/2;g.save();g.textAlign='center';g.textBaseline='middle';
  [...str].forEach((c,i)=>{const q=W[i],X=x+q/2;
    if(E===2){const T=h*.11,on='#ff3a22',hw=q/2-T*.4,hh=h/2-T*.5;g.shadowColor='#ff2a10';if(c===':'){g.fillStyle=on;g.shadowBlur=8;for(const s of[-1,1]){g.beginPath();g.arc(X,cy+s*h*.18,T*.6,0,7);g.fill()}}else{const P={a:[-hw,-hh,hw,-hh],b:[hw,-hh,hw,0],c:[hw,0,hw,hh],d:[-hw,hh,hw,hh],e:[-hw,0,-hw,hh],f:[-hw,-hh,-hw,0],g:[-hw,0,hw,0]};g.lineCap='butt';g.lineWidth=T;for(const k in P){const o=(SEG[c]||'').includes(k),p=P[k],hz=p[1]===p[3],d=T*.62;g.strokeStyle=o?on:'#220806';g.shadowBlur=o?9:0;g.beginPath();g.moveTo(X+p[0]+(hz?d:0)-(hz?0:0)+(-p[1]-p[3])*.06,cy+p[1]+(hz?0:d));g.lineTo(X+p[2]-(hz?d:0)+(-p[1]-p[3])*.06,cy+p[3]-(hz?0:d));g.stroke()}}}
    else if(E===1){if(c!==':'){const r=g.createLinearGradient(x,0,x+q,0);r.addColorStop(0,'#1b1512');r.addColorStop(.5,'#0c0807');r.addColorStop(1,'#241c18');g.fillStyle=r;g.beginPath();g.roundRect?g.roundRect(x,cy-h/2-3,q,h+6,q*.4):g.rect(x,cy-h/2-3,q,h+6);g.fill();g.strokeStyle='rgba(255,140,60,.16)';g.lineWidth=1;for(let k=1;k<5;k++){g.beginPath();g.moveTo(x+q*k/5,cy-h*.4);g.lineTo(x+q*k/5,cy+h*.4);g.stroke()}}
      g.font='300 '+h*.86+'px "Helvetica Neue",Arial,sans-serif';g.shadowColor='#ff6a1a';g.fillStyle='#ffb067';for(const b of[h*.28,h*.1]){g.shadowBlur=b;g.fillText(c,X,cy+h*.04,q*.8)}}
    else{if(c!==':'){const r=g.createLinearGradient(0,cy-h/2,0,cy+h/2);r.addColorStop(0,'#0b0b0a');r.addColorStop(.3,'#2b2a27');r.addColorStop(.7,'#2b2a27');r.addColorStop(1,'#080807');g.fillStyle=r;g.fillRect(x,cy-h/2,q,h)}g.font='700 '+h*.74+'px "Helvetica Neue",Arial,sans-serif';g.fillStyle='#efe9d2';g.fillText(c,X,cy+h*.04,q*.86);g.fillStyle='rgba(0,0,0,.55)';if(c!==':')g.fillRect(x,cy-1.2,q,2.4)}
    g.shadowBlur=0;x+=q+gap});g.restore()}
/* mittari: 1962 kermanvärinen viisari, 1969 musta viisari, 1976 valopalkki */
function gauge(g,x,L,C,label,hot){const E=M.era,cx=x+66;
  if(E===2){digits(g,cx,34,44,String(Math.round(L)));for(let q=0;q<10;q++){g.fillStyle=q<Math.round(L/10)?(L<30?'#ff3a22':L<48?'#ffae2b':'#ffb52e'):'#241a0a';g.fillRect(x+q*13.4,72,10.6,58)}}
  else{const cr=E===0,cy=150,R=74;g.save();g.beginPath();g.roundRect?g.roundRect(x-2,4,136,142,8):g.rect(x-2,4,136,142);g.clip();const b=g.createRadialGradient(cx,60,10,cx,80,120);b.addColorStop(0,cr?'#f3e8c2':'#1c1d1b');b.addColorStop(1,cr?'#b79f68':'#0c0d0c');g.fillStyle=b;g.fillRect(x-2,4,136,142);const A=v=>Math.PI*(1.17+v*.66),ink=cr?'#231d12':'#ece7d2';
    g.lineWidth=9;for(const[a,z,c]of[[0,.3,'#c93a20'],[.3,.48,'#d99a2b'],[.48,1,cr?'#5d7a4c':'#4f8a5a']]){g.strokeStyle=c;g.beginPath();g.arc(cx,cy,R+6,A(a),A(z));g.stroke()}
    g.strokeStyle=ink;for(let q=0;q<=20;q++){const a=A(q/20),l=q%5?7:14;g.lineWidth=q%5?1.6:3;g.beginPath();g.moveTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);g.lineTo(cx+Math.cos(a)*(R-l),cy+Math.sin(a)*(R-l));g.stroke()}
    g.textAlign='center';g.fillStyle=ink;g.font='800 38px '+F;g.fillText(String(Math.round(L)),cx,46);
    const a=A(L/100);g.lineCap='round';g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=5;g.beginPath();g.moveTo(cx+3,cy+3);g.lineTo(cx+3+Math.cos(a)*(R+8),cy+3+Math.sin(a)*(R+8));g.stroke();g.strokeStyle=cr?'#8c1d10':'#ff7a3a';g.lineWidth=4;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*(R+8),cy+Math.sin(a)*(R+8));g.stroke();g.fillStyle=cr?'#1b1610':'#333';g.beginPath();g.arc(cx,cy,15,0,7);g.fill();g.restore()}
  g.textAlign='center';g.font='600 27px '+F;g.fillStyle=hot?'#ffffff':'#b4bdb3';g.fillText(label,cx,180,136)}
const SYS=['Moottorit','Paine','Happi','Sähkö','Ohjaus','Lämpö','Viestit','Polttoaine'],LEV=SYS.map(()=>80);let sysT=0;
function drawSys(){const g=probC.getContext('2d'),t=now(),dt=Math.min(.2,t-sysT);sysT=t;const bad=S.mode==='fail'||S.mode==='lost',sig=live()?S.tr[Math.min(N-1,Math.floor(S.u*N))]:bad?3:82,cr=SI()===9&&S.u<.32?5:M.CR[S.i];g.fillStyle='#040a0b';g.fillRect(0,0,1200,196);g.textAlign='center';
  SYS.forEach((l,k)=>{const base=k===7?clamp(94-S.i*4.5-S.u*14,40,100):84+hash(k,S.i,3)*10,j=(noise(t*2.3,k*7.7,1)-.5)*13,w=k===cr?1:.16+hash(k,S.i,8)*.3,v=clamp(bad?3-j*.2:base-(82-Math.min(82,sig))*w+j*(k===cr?.6:1),1,100);LEV[k]+=(v-LEV[k])*Math.min(1,dt*(v<LEV[k]?9:5));const L=LEV[k],x=22+k*146,c=Math.round(L/100*22),C=L<30?'#ff4a26':L<48?'#ffb43c':'#e4e0c6';
gauge(g,x,L,C,SI()===9&&k===0?'Varjot':!M.crew&&k===2?(M.era?'Paneelit':'Antennit'):l,k===cr)});probT.needsUpdate=true}

const FT=F;

const flM=new THREE.MeshLambertMaterial({color:'#8b8b8b',side:2});AS.men={};AS.plast=pbr('#0c0d0e',.35);PM=new THREE.PMREMGenerator(R);
{const hae=async f=>{const r=await fetch('v/'+f);if(!r.ok)throw Error(f+' '+r.status);return r.blob()};
  AS.sali={us:{},su:{}};await Promise.all([...['us','su'].flatMap(m=>['seina','lattia','paneeli','naput','merkit'].map(async o=>{const im=new Image();im.src=URL.createObjectURL(await hae('sali_'+m+'_'+o+(m==='us'&&o==='merkit'?'.webp':'.jpg')));await im.decode();AS.sali[m][o]=im})),...['earth.jpg','mare.jpg','mars.jpg','earthdisc.webp','moondisc.webp'].map(async f=>{const im=new Image();im.src=URL.createObjectURL(await hae(f));await im.decode();AS[f.split('.')[0]]={image:im}}),
    ...['2','4','5','6','7'].map(async k=>{const b=await (await hae('man'+k+'.glb')).arrayBuffer(),c=self.createImageBitmap;let P;try{self.createImageBitmap=undefined}catch(e){}try{P=new Promise((ok,no)=>new THREE.GLTFLoader().parse(b,'',ok,no))}finally{self.createImageBitmap=c}const m=await P;AS.men[k]=m.scene;m.scene.traverse(o=>{if(o.isMesh){const a=o.material;a.envMapIntensity=.1;a.roughness=/head/.test(a.name)?.55:.88;if(/m018_body/.test(a.name))a.color.set('#c9cbd0')}})})])}

  const A=rt(960,720,4),B=rt(480,360,2),C=rt(480,360,2),room=new THREE.Scene(),eye=new THREE.PerspectiveCamera(40,1.6,.6,60);
  const lam=(c,r=.62,m=.05,o={})=>pbr(c,r,m,{envMapIntensity:.35,...o});room.environment=env('cab');
  room.background=new THREE.Color('#020405');room.fog=new THREE.FogExp2('#010203',.024);
  room.add(new THREE.HemisphereLight('#8fb4bd','#0b1012',.012));
  const beam=new THREE.PointLight('#9fc4d0',1,30,1.1);beam.position.set(0,5.3,-11.4);room.add(beam);
  const al=new THREE.PointLight('#ff3b1c',0,30,1.2);al.position.set(0,8.5,-1);room.add(al);
  /* himmeät kattovalot: yksi varjollinen avaruusvalo riittää */
  const top=new THREE.SpotLight('#ffd9a8',6.2,40,.92,.25,.6);top.position.set(0,11.6,.6);top.target.position.set(0,0,-3.4);
  {const pc=new THREE.PerspectiveCamera(.92*2*57.2958,1,.5,40);pc.position.copy(top.position);pc.lookAt(top.target.position);pc.updateMatrixWorld();const c=cvs(1024,1024),g=c.getContext('2d');g.fillStyle='#0a0806';g.fillRect(0,0,1024,1024);g.globalCompositeOperation='lighter';
    const la=(x,y,z,rx,rz,v)=>{const q=(a,b)=>{const w=V(x+a,y,z+b).project(pc);return[(w.x*.5+.5)*1024,(.5-w.y*.5)*1024]},o=q(0,0),a=q(rx,0),b=q(0,rz);g.save();g.transform(a[0]-o[0],a[1]-o[1],b[0]-o[0],b[1]-o[1],o[0],o[1]);const s=g.createRadialGradient(0,0,0,0,0,1);s.addColorStop(0,`rgba(255,246,232,${v})`);s.addColorStop(.35,`rgba(255,236,208,${v*.62})`);s.addColorStop(.7,`rgba(255,214,170,${v*.16})`);s.addColorStop(1,'rgba(255,200,150,0)');g.fillStyle=s;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()};
    [[-8.0,0,9],[-5.0,.32,8],[-2.0,.64,7]].forEach(([z,y,n],r)=>{for(let i=0;i<n;i++){const off=i-(n-1)/2;la(off*1.98,y+.8,z+Math.abs(off)**2*-.035+.62,1.05,1.0,hash(i,r,61)<.2?.22:.62+hash(i,r,62)*.38)}});
    for(let i=-3;i<=3;i++)la(i*3.3,1,1.6,1.5,1.3,.3);const t=ctex(c);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;top.map=t}
  top.castShadow=true;top.shadow.mapSize.set(1536,1536);top.shadow.bias=-.0012;top.shadow.normalBias=.02;room.add(top,top.target);
  /* pääruutu valaisee saliin päin ja piirtää väelle pitkät varjot */
  const key=new THREE.SpotLight('#9fc4d0',1,34,.95,.8,.9);key.position.set(0,6.2,-11.5);key.target.position.set(0,.4,1);key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.0015;key.shadow.normalBias=.03;room.add(key,key.target);
  /* pintatekstuurit */
  const tex=(w,h,f,nr)=>{const c=cvs(w,h);f(c.getContext('2d'),w,h);const t=nr?new THREE.CanvasTexture(c):ctex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
  const acoN=nmap(256,(h,n)=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)h[y*n+x]=(x<3||y<3?-2:0)+((x%16-8)**2+(y%16-8)**2<9?-1.3:0)+noise(x/3,y/3,3,85)*.25},1.6);acoN.repeat.set(40,14);
  await new Promise(r=>setTimeout(r,0));
  const carN=nmap(256,(h,n)=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)h[y*n+x]=hash(x,y,4)*.8+noise(x/6,y/6,8,43)},.9);carN.repeat.set(26,26);
  await new Promise(r=>setTimeout(r,0));
  const paintN=nmap(256,(h,n)=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)h[y*n+x]=noise(x/2,y/2,6,128)*.4+noise(x/14,y/14,2,18)*.6},.5);
  const wall=new THREE.MeshLambertMaterial({color:'#12181a'}),flo=lam('#3a342a',.96,0,{envMapIntensity:.08,normalMap:carN}),dark=lam('#0b0f10',.5,.2),cab=lam('#3d5646',.74,.1,{envMapIntensity:.1,normalMap:paintN}),trim=lam('#1c2120',.42,.5,{envMapIntensity:.16}),lamT=lam('#a89d80',.55,0,{envMapIntensity:.08}),topM=lam('#46604f',.4,.1,{normalMap:paintN});
  put(room,G.box(34,12,.4),wall,0,5.6,-12.45);put(room,G.box(34,.4,34),flo,0,-.2,0).receiveShadow=true;for(const x of[-12,12])put(room,G.box(.4,12,34),wall,x,5.6,0);
  const ceT=tex(256,256,(g,w)=>{g.fillStyle='#262a29';g.fillRect(0,0,w,w);g.fillStyle='#6a6f69';for(let i=0;i<2;i++)for(let j=0;j<2;j++)g.fillRect(i*128+3,j*128+3,122,122);for(let i=0;i<1500;i++){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(Math.random()*w,Math.random()*w,2,2)}});ceT.repeat.set(14,14);
  const ce=put(room,G.box(34,.2,34),lam('#ffffff',.95,0,{map:ceT}),0,9.62,0);
  for(let i=-3;i<=3;i++)for(const z of[-6.4,-1.6,3.2]){put(room,G.box(1.18,.05,.58),new THREE.MeshBasicMaterial({color:new THREE.Color('#ffdfb4').multiplyScalar((i+z*10|0)%2?.05:.3)}),i*3.64,9.5,z)}
  /* näytöt syvennyksissä */
  const scr=[TV(A.texture,1),TV(B.texture,1),TV(C.texture,1),TV(mapT,0),TV(telT,0)],rim=lam('#0b0d0e',.4,.4,{envMapIntensity:.15}),inner=lam('#020303',.9);mapT.encoding=telT.encoding=THREE.LinearEncoding;
  const mon=scr.map((m,k)=>{const g=grp(room);put(g,G.box(1.02,1.026,.04),inner,0,0,-.03);const p=put(g,new THREE.PlaneGeometry(1,1),m,0,0,0);p.userData.k=k;g.p=p;g.b=[0,1,2,3].map(()=>put(room,new THREE.BoxGeometry(1,1,1),rim));return g});
  const plate=put(room,new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:plateT}));
  /* konsolit: hyllyn profiili pursotettuna, paneelit omina pintoinaan */
  const BTN=['#e9ead6','#d8dccb','#7fd08c','#e6b04c','#d9553a','#f4f2df','#9fc7d6'];
  const PA=[0,1,2,3].map(()=>lam('#c0c0b8',.5,.1,{envMapIntensity:.12,emissive:'#ffffff'})),PD=[0,1].map(()=>lam('#c0c0b8',.5,.1,{envMapIntensity:.12,emissive:'#ffffff'}));
  /* kuvaputket. Sivut ovat oikeaa tekstiä, kaksi versiota, joiden rivejä vaihdetaan: luvut elävät.
     1962: osoitinmittareita ja pyöreitä oskilloskooppeja. 1969: mustavalkoinen kuvaputki. 1976: vihreä ja keltainen pääte. */
  const pgT=(()=>{const c=cvs(2048,768),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,2048,768);const W=['JÄNNITE A','JÄNNITE B','VIRTA','PAINE 1','PAINE 2','LÄMPÖ','HAPPI','VETY','KULMA X','KULMA Y','NOPEUS','KORKEUS'],U=['V','V','A','BAR','BAR','C','%','%','DEG','DEG','M/S','KM'];
    const t=(x,y,s,f=25)=>{g.font='700 '+f+'px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace';g.fillText(s,x,y)};
    for(let v=0;v<2;v++)for(let p=0;p<4;p++){g.save();g.translate(p*512,v*384);g.beginPath();g.rect(0,0,512,384);g.clip();g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=2.5;const n=(i,k,a=100)=>(hash(i,k,v*31+p)*a).toFixed(a>99?1:2).padStart(5);
      if(p===0){t(28,48,'SÄHKÖ JA PAINE   SIVU 12');g.fillRect(28,57,456,3);for(let i=0;i<10;i++)t(28,90+i*29,W[i].padEnd(11)+n(i,1)+' '+U[i].padEnd(4)+n(i,2))}
      if(p===1){t(28,48,'LENTORATA');t(330,48,'SIVU 04');for(let i=0;i<10;i++){t(28,90+i*29,'R'+String(i+10)+' '+n(i,3));t(196,90+i*29,n(i,4,9)+'  '+n(i,5));t(420,90+i*29,hash(i,6,p)>.25?'OK':'--')}g.fillRect(180,64,2,290)}
      if(p===2){t(28,48,'SIGNAALI  DB');g.strokeRect(70,70,410,250);g.lineWidth=1;for(let i=1;i<8;i++){g.beginPath();g.moveTo(70+i*51,70);g.lineTo(70+i*51,320);g.stroke()}for(let i=1;i<5;i++){g.beginPath();g.moveTo(70,70+i*50);g.lineTo(480,70+i*50);g.stroke();t(24,78+i*50,String(80-i*20),20)}g.lineWidth=4;g.beginPath();for(let i=0;i<=100;i++)g.lineTo(70+i*4.1,270-i*1.3-Math.sin(i*.07)*32+(noise(i*.3,4,9)-.5)*26);g.stroke();t(70,354,'T+ '+n(1,7)+'    '+n(2,8),24)}
      if(p===3){t(28,48,'RATA  '+n(1,3)+' KM');g.lineWidth=3.5;g.beginPath();g.arc(256,204,52,0,7);g.stroke();g.beginPath();g.ellipse(276,210,190,108,0,0,7);g.stroke();g.lineWidth=1.2;g.beginPath();g.moveTo(40,204);g.lineTo(480,204);g.moveTo(256,70);g.lineTo(256,330);g.stroke();t(28,362,'APO '+n(3,4)+'  PERI '+n(4,5))}g.restore()}
    const x=new THREE.CanvasTexture(c);x.anisotropy=8;return x})();
  const crt=new THREE.ShaderMaterial({uniforms:{T:uT,al:{value:0},E:{value:1},m:{value:pgT}},vertexShader:'attribute float s;varying vec2 v;varying float k;void main(){v=uv;k=s;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float T,al,E;uniform sampler2D m;varying vec2 v;varying float k;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float ln(float d,float w){float a=fwidth(d)+.0005;return 1.-smoothstep(w-a*.5,w+a,abs(d));}
    float nz(float t){return .5+.25*sin(t*1.7)+.16*sin(t*4.1+1.)+.09*sin(t*9.7+2.);}
    void main(){vec2 e=v-.5;float gl=1.-dot(e,e)*1.6,seed=floor(k)*7.3;vec3 c;
     if(E<.5){float p=mod(floor(k),4.);
      if(p<2.){vec2 g=vec2(3.,2.)*v,id=floor(g),f=(fract(g)-.5)*vec2(1.41,1.);float r=length(f);c=vec3(.10,.115,.105);float on=1.-smoothstep(.42,.42+fwidth(r)*1.5,r);vec3 d=vec3(.86,.79,.58)*(1.05-r*.9);vec2 q=f+vec2(0.,.16);float a=atan(q.x,q.y),R=length(q);float s=h(id+seed);float A=(nz(T*(.25+s*.4)+s*40.)-.5)*1.5+(s-.5)*.6+al*sin(T*9.+s*9.)*.35;
        d*=1.-.85*ln(R-.42,.008)*step(abs(a),.95);d*=1.-.85*ln(fract(a*5.25+.5)-.5,.05)*step(.35,R)*step(R,.42)*step(abs(a),.95);d=mix(d,vec3(.75,.12,.05),step(.36,R)*step(R,.40)*step(.62,a)*step(a,.95));
        vec2 n=vec2(sin(A),cos(A));float L=dot(q,n),P=abs(q.x*n.y-q.y*n.x);d=mix(d,vec3(.09,.05,.03),(1.-smoothstep(.010,.010+fwidth(P)*1.3,P))*step(0.,L)*step(L,.40));d=mix(d,vec3(.08),1.-smoothstep(.055,.07,R));c=mix(c,d*.62,on);c+=vec3(.12)*ln(r-.44,.012);}
      else{vec2 f=(v-.5)*vec2(2.12,1.);f.x+=.0;float r=length(f);c=vec3(.10,.115,.105);float on=1.-smoothstep(.44,.45,r);vec3 G=vec3(.18,1.,.42);float I=.10*(1.-r);I+=.22*(ln(fract(f.x*8.+.5)-.5,.03)+ln(fract(f.y*8.+.5)-.5,.03));float y;if(p<3.){float x=f.x+T*.12;y=.17*sin(x*17.+seed)*(.7+.3*sin(x*3.))+.04*sin(x*61.)*(.4+al);I+=1.7*ln((f.y-y)*.5,.007);}
        else{float b=1.;for(int i=0;i<28;i++){float t=float(i)*.2244+T*.9;vec2 P=vec2(sin(t*2.+T*.13),sin(t*3.+seed))*.30;b=min(b,length(f-P));}I+=1.5*smoothstep(.05,.0,b);}
        c=mix(c,G*I,on)+vec3(.14)*ln(r-.46,.014);vec2 w=vec2(abs(f.x)-.80,abs(fract(f.y*3.+.5)-.5)/3.);c=mix(c,vec3(.02),1.-smoothstep(.06,.065,length(w)));}
      c*=.9+.1*gl;}
     else{vec2 u=.5+e*(1.+dot(e,e)*.16);if(abs(u.x-.5)>.5||abs(u.y-.5)>.5){gl_FragColor=vec4(.004,.006,.006,1.);return;}
      float p=mod(floor(k),4.),row=floor((1.-u.y)*384./29.+.05),z=h(vec2(row,seed)),q=step(.5,h(vec2(floor(T*(.25+z*.9)+z*9.),row+seed)));vec2 a=vec2((u.x*.98+.01+p)*.25,(u.y*.98+.01+1.-q)*.5);float I=textureGrad(m,a,dFdx(u)*vec2(.25,.5),dFdy(u)*vec2(.25,.5)).r*1.25;
      if(p>2.5){float t=T*.25+k;vec2 P=vec2(276.+cos(t)*190.,384.-210.+sin(t)*108.)/vec2(512.,384.);I+=1.6*smoothstep(.028,.012,length((u-P)*vec2(1.33,1.)));}
      float sc=E>1.5?.82+.18*sin(u.y*620.):.9+.1*sin(u.y*480.);vec3 col=E<1.5?vec3(.80,.90,1.):h(vec2(seed,4.))>.28?vec3(.30,1.,.46):vec3(1.,.66,.22);col=mix(col,E<1.5?col:vec3(1.,.3,.15),al*step(.65,h(vec2(seed,2.))));float bl=E<1.5?al*step(.65,h(vec2(seed,2.)))*.5:0.;
      c=col*(I*sc*(1.-bl)+(E<1.5?.06:.03)*gl)*(.95+.05*h(vec2(floor(T*24.),k)));}
     gl_FragColor=vec4(c+vec3(.02,.026,.028)*smoothstep(.3,.0,length(v-vec2(.28,.8))),1.);}`});
  /* pyöristetty laatikko, jotta reunat ottavat valoa */
  const rbox=(()=>{const c={};return(w,h,d,r=.02)=>c[[w,h,d,r]]??(c[[w,h,d,r]]=(()=>{const s=new THREE.Shape(),x=w/2-r,y=h/2-r,q=Math.max(.004,r*.6);s.moveTo(-x,-y-r+q);s.lineTo(x,-y-r+q);s.absarc(x,-y,r-q,-1.571,0);s.lineTo(x+r-q,y);s.absarc(x,y,r-q,0,1.571);s.lineTo(-x,y+r-q);s.absarc(-x,y,r-q,1.571,3.1416);s.lineTo(-x-r+q,-y);s.absarc(-x,-y,r-q,3.1416,4.712);const g=new THREE.ExtrudeGeometry(s,{depth:d-q*2,bevelEnabled:true,bevelThickness:q,bevelSize:q,bevelSegments:1,curveSegments:2});g.translate(0,0,-d/2+q);return g})())})();
  const prof=new THREE.Shape();[[.60,0],[.60,.12],[.66,.14],[.66,.66],[.76,.69],[.775,.705],[.775,.735],[.76,.75],[.36,.765],[.31,.80],[.13,1.30],[.17,1.335],[.17,1.36],[.12,1.40],[.02,1.425],[-.30,1.425],[-.36,1.40],[-.38,1.35],[-.38,0]].forEach((p,i)=>i?prof.lineTo(...p):prof.moveTo(...p));
  const bodyG=new THREE.ExtrudeGeometry(prof,{depth:1.92,bevelEnabled:true,bevelThickness:.012,bevelSize:.010,bevelSegments:2});bodyG.rotateY(-Math.PI/2);bodyG.translate(.96,0,0);
  const tilt=-Math.atan2(.18,.5),face=new THREE.PlaneGeometry(1.86,.5),keyG=new THREE.PlaneGeometry(1.8,.33),crtP=[],crtS=[],crtU=[],crtI=[];
  /* kuvaputken paksu kehys */
  const bez=(()=>{const f=(w,h,r)=>{const s=new THREE.Shape(),x=w/2-r,y=h/2-r;s.absarc(x,-y,r,-1.571,0);s.absarc(x,y,r,0,1.571);s.absarc(-x,y,r,1.571,3.1416);s.absarc(-x,-y,r,3.1416,4.712);return s},o=f(.74,.375,.035);o.holes.push(f(.63,.29,.05));return new THREE.ExtrudeGeometry(o,{depth:.03,bevelEnabled:true,bevelThickness:.01,bevelSize:.008,bevelSegments:1,curveSegments:3})})();
  const addCrt=(m,w,h,s)=>{const b=crtP.length/3;for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=V(a*w/2,c*h/2,0).applyMatrix4(m);crtP.push(p.x,p.y,p.z);crtU.push(a/2+.5,c/2+.5);crtS.push(s)}crtI.push(b,b+1,b+2,b,b+2,b+3)};
  const gT=tex(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.34)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)},1),glow=(c,o)=>new THREE.MeshBasicMaterial({map:gT,color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
  const halo=put(room,new THREE.PlaneGeometry(1,1),glow('#9fc4d0',.3),0,0,-11.6),gS=glow('#7fb4c4',.12),gK=new THREE.MeshBasicMaterial({map:gT,color:0,transparent:true,opacity:.75,depthWrite:false,alphaMap:gT});
  await new Promise(r=>setTimeout(r,0));
  const paper=tex(256,340,(g)=>{g.fillStyle='#cfccbd';g.fillRect(0,0,256,340);g.fillStyle='#4a4d50';for(let i=0;i<30;i++)for(let x=20;x<220;x+=8+hash(i,x,1)*22)if(hash(i,x,2)>.25)g.fillRect(x,22+i*10,5+hash(i,x,3)*12,3);g.strokeStyle='#8a3524';g.lineWidth=2;g.strokeRect(140,250,80,44)}),pM=lam('#8b897f',.95,0,{map:paper,envMapIntensity:.05}),mugM=['#b5b1a3','#6a2a1f','#29434d'].map(c=>lam(c,.25)),binM=['#5a1f17','#1a2f38','#2b3528','#141717'].map(c=>lam(c,.6,0,{envMapIntensity:.1})),chairM=lam('#121617',.6,0,{envMapIntensity:.14}),chr=lam('#3a3f3e',.45,.8,{envMapIntensity:.1}),blk=lam('#090b0b',.38,.1,{envMapIntensity:.25});
  const mugG=new THREE.LatheGeometry([[0,0],[.038,0],[.042,.012],[.042,.095],[.038,.095],[.037,.012],[0,.012]].map(q=>new THREE.Vector2(...q)),20),wisps=[],ops=[],reels=[],KIND=['6','7','6','2','7','4','6','5','7','6','7'];
  /* paikkakyltit konsolien päällä */
  const LB=['LENTOJOHTAJA','LENTORATA','OHJAUS','MOOTTORIT','HAPPI','SÄHKÖ','VIESTIT','LÄÄKÄRI','KUUMODUULI','PALUU'],lc=cvs(512,640),lg=lc.getContext('2d');lg.fillStyle='#0b0d0c';lg.fillRect(0,0,512,640);lg.textAlign='center';LB.forEach((t,i)=>{lg.fillStyle='#d9d5bd';lg.fillRect(6,i*64+6,500,52);lg.fillStyle='#14171a';lg.font='800 40px '+FT;lg.fillText(t,256,i*64+46)});const lM=new THREE.MeshBasicMaterial({map:ctex(lc),color:'#8d8a78'}),lG=LB.map((_,i)=>{const g=new THREE.PlaneGeometry(.52,.066),u=g.attributes.uv;for(let k=0;k<4;k++)u.setY(k,1-(i+1-u.getY(k))/10);return g});
  let ni=0;const stat=grp(room);
  /* pikkutavara: pöydillä, tuoleilla, seinillä. Yhdistetään samoihin piirtoihin kuin muu kalusto. */
  const LAMPS=[],DM={wood:lam('#5a3a20',.6),yel:lam('#c79a2c',.5),red:lam('#8a2417',.45),wht:lam('#c9c5b6',.8),brs:lam('#8a6a34',.35,.7,{envMapIntensity:.25}),gls:lam('#6d7d80',.12,.1,{envMapIntensity:.6}),cof:lam('#1d0f07',.15),lea:lam('#3a2417',.6),nav:lam('#1c2434',.9),tan:lam('#6b5a42',.92),grn:lam('#26382c',.42,.2,{envMapIntensity:.2}),skin:null},hotM=new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,1.75,.95)}),emb=new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,.35,.08)});
  /* seinä- ja pöytäpaperit yhdestä kuvasta, 4 x 2 ruutua */
  const AT=(()=>{const c=cvs(1024,512),g=c.getContext('2d'),A=(i,f)=>{g.save();g.translate(i%4*256,(i>>2)*256);g.beginPath();g.rect(0,0,256,256);g.clip();f();g.restore()},bg=q=>{g.fillStyle=q;g.fillRect(0,0,256,256)};
    A(0,()=>{bg('#e9d25a');g.fillStyle='#3a3420';for(let i=0;i<5;i++)g.fillRect(28,50+i*36,90+hash(i,1,2)*110,7)});
    A(1,()=>{bg('#d8d3c2');g.strokeStyle='#8a9a94';for(let i=0;i<17;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16,256);g.moveTo(0,i*16);g.lineTo(256,i*16);g.stroke()}g.strokeStyle='#a03020';g.lineWidth=4;g.beginPath();for(let i=0;i<=64;i++)g.lineTo(i*4,200-i*2-Math.sin(i*.2)*20);g.stroke()});
    A(2,()=>{bg('#d9d6c8');g.fillStyle='#1d2224';g.beginPath();g.arc(128,128,112,0,7);g.fill();g.fillStyle='#e8e4d4';g.beginPath();g.arc(128,128,102,0,7);g.fill();g.fillStyle='#1d2224';for(let i=0;i<12;i++){g.save();g.translate(128,128);g.rotate(i*.5236);g.fillRect(-4,-96,8,i%3?14:26);g.restore()}g.lineWidth=9;g.strokeStyle='#1d2224';g.lineCap='round';g.beginPath();g.moveTo(128,128);g.lineTo(82,98);g.moveTo(128,128);g.lineTo(150,50);g.stroke()});
    A(3,()=>{bg('#0d2a3a');g.strokeStyle='#d9b45a';g.lineWidth=12;g.beginPath();g.arc(128,128,108,0,7);g.stroke();g.fillStyle='#cfd6d2';g.beginPath();g.arc(100,150,44,0,7);g.fill();g.strokeStyle='#e5573a';g.lineWidth=9;g.beginPath();g.ellipse(128,128,96,38,-.6,0,7);g.stroke();g.fillStyle='#fff';for(let i=0;i<12;i++)g.fillRect(40+hash(i,1,5)*170,40+hash(i,2,5)*90,4,4)});
    A(4,()=>{bg('#1f3c34');g.strokeStyle='rgba(230,240,230,.8)';g.lineWidth=3;g.beginPath();g.arc(70,150,34,0,7);g.stroke();g.beginPath();g.ellipse(120,140,95,55,.2,0,7);g.stroke();g.font='600 22px '+FT;g.fillStyle='#e6eee6';for(let i=0;i<4;i++)g.fillText(['dV = 3,05','TLI 2:44','H2 88 %','OK?'][i],150,40+i*52)});
    A(5,()=>{bg('#c8b48a');for(let i=0;i<9;i++){g.save();g.translate(30+i%3*76+hash(i,1,7)*12,26+Math.floor(i/3)*78);g.rotate((hash(i,2,7)-.5)*.3);g.fillStyle=['#e8e4d6','#e9d25a','#d5dfe0'][i%3];g.fillRect(0,0,60,62);g.fillStyle='#555';for(let k=0;k<5;k++)g.fillRect(7,10+k*10,20+hash(i,k,8)*26,3);g.fillStyle='#b3301c';g.fillRect(26,2,7,7);g.restore()}});
    A(6,()=>{bg('#ddd9cb');g.fillStyle='#8c2a1a';g.fillRect(0,0,256,54);g.fillStyle='#f3efe0';g.font='800 38px '+FT;g.textAlign='center';g.fillText('JOULUKUU',128,41);g.fillStyle='#2b2b28';g.font='600 24px '+FT;for(let i=0;i<31;i++)g.fillText(i+1,28+i%7*34,88+Math.floor(i/7)*36)});
    A(7,()=>{bg('#2a2f30');g.fillStyle='#8d938f';for(let k=0;k<10;k++)g.fillRect(24,26+k*22,208,8)});const t=ctex(c);t.anisotropy=8;return lam('#a9a79c',.9,0,{map:t,envMapIntensity:.05})})();
  const AG=[0,1,2,3,4,5,6,7].map(i=>{const g=new THREE.PlaneGeometry(1,1),u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,(u.getX(k)*.985+.0075+i%4)/4,1-((1-u.getY(k))*.985+.0075+(i>>2))/2);return g}),pic=(p,i,w,h,x,y,z,rx=0,ry=0,rz=0)=>{const o=put(p,AG[i],AT,x,y,z,rx,ry,rz);o.scale.set(w,h,1);return o};
  const ringG=new THREE.TorusGeometry(.024,.006,6,14,3.6),jackG=(()=>{const s=new THREE.PlaneGeometry(.52,.56,10,10),p=s.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin(x*22+y*5)*.012*(1-y)+(y>.2?-(y-.2)*.5:0)-x*x*.35);p.setX(i,x*(1+(.28-y)*.18))}s.computeVertexNormals();return s})(),jackM=[DM.nav,DM.tan].map(m=>{m.side=2;return m});
  function deskStuff(o,i,r,x,y,z){const h=k=>hash(i*3+1,r+4,k+50),flat=.768;
    /* lukulamppu: jalka, varsi ja kupu. Valo lasketaan varjostimessa. */
    if((i*3+r)%4===1&&LAMPS.length<8){const q=(i+r)%2?1:-1,g=grp(o,q*.80,.752,.44);put(g,G.cyl(.05,.058,.018,18),DM.grn,0,.009,0);const T=new THREE.CatmullRomCurve3([V(0,.01,0),V(0,.22,-.02),V(-q*.05,.36,.03),V(-q*.16,.37,.10)]);put(g,new THREE.TubeGeometry(T,16,.0075,7),DM.brs,0,0,0).castShadow=true;const c=grp(g,-q*.17,.345,.105);c.rotation.set(.18,0,-q*.22);put(c,new THREE.LatheGeometry([[.018,.055],[.03,.05],[.05,.02],[.083,-.035],[.081,-.035],[.047,.017],[.016,.045]].map(a=>new THREE.Vector2(...a)),22),DM.grn,0,0,0).castShadow=true;put(c,G.sph(.027,12),hotM,0,-.004,0);g.updateWorldMatrix(true,true);LAMPS.push(c.getWorldPosition(V(0,0,0)))}
    /* kynäpurkki */
    if(h(1)<.5){const g=grp(o,.62+h(2)*.1,.752,.43);put(g,G.cyl(.032,.030,.09,16),DM.lea,0,.045,0).castShadow=true;for(let k=0;k<5;k++)put(g,G.cyl(.0035,.0035,.15,6),[DM.yel,DM.yel,DM.red,DM.nav,DM.yel][k],(h(k+3)-.5)*.03,.10,(h(k+8)-.5)*.03,(h(k+13)-.5)*.4,0,(h(k+18)-.5)*.4)}
    for(let k=0;k<2;k++)if(h(24+k)<.75)put(o,G.cyl(.0035,.0035,.15,6),k?DM.red:DM.yel,-.4+h(26+k)*.8,flat+.012,.62+h(28+k)*.06,1.571,0,h(30+k)*3);
    /* laskutikku */
    if(h(32)<.35){const g=grp(o,-.25+h(33)*.5,flat+.012,.655);g.rotation.y=(h(34)-.5)*.7;put(g,G.box(.27,.007,.034),DM.wht,0,0,0);put(g,G.box(.028,.012,.04),DM.gls,.04,0,0)}
    /* tuhkakuppi, tumpit ja savuke */
    if((i*2+r)%4===1||h(35)<.25){const g=grp(o,.46,.772,.68);put(g,new THREE.TorusGeometry(.066,.012,8,22),DM.gls,0,.018,0,1.571);for(let k=0;k<4;k++)put(g,G.cyl(.0042,.0042,.022+h(36+k)*.02,7),k%2?DM.wht:DM.yel,(h(40+k)-.5)*.07,.017,(h(44+k)-.5)*.07,1.45,0,h(48+k)*6);const s=grp(g,.066,.034,0);s.rotation.set(0,h(52)*2,1.35);put(s,G.cyl(.0042,.0042,.07,7),DM.wht);put(s,G.sph(.0046,8),emb,0,.036,0)}
    /* silmälasit, tulitikut, sekuntikello */
    if(h(54)<.3){const g=grp(o,-.05+h(55)*.3,flat+.014,.69);g.rotation.y=h(56)*2;for(const q of[-1,1]){put(g,new THREE.TorusGeometry(.021,.0025,6,18),blk,q*.027,.018,0);put(g,G.box(.003,.003,.12),blk,q*.05,.02,-.06)}}
    if(h(57)<.4)put(o,rbox(.055,.014,.036,.004),DM.red,.3+h(58)*.1,flat+.014,.70,0,h(59)*3,0);
    if(h(60)<.3){const g=grp(o,-.5+h(61)*.2,flat+.012,.60);put(g,G.cyl(.028,.028,.012,20),chr);put(g,new THREE.TorusGeometry(.01,.0025,6,12),chr,0,0,-.036,1.571)}
    /* tarralaput, muistiot ja teippimerkit konsolin otsassa */
    for(let k=0;k<3;k++)if(h(62+k)<.5)pic(o,0,.07,.07,-.6+k*.55+h(65+k)*.2,1.24+h(68+k)*.02,.168,tilt,0,(h(71+k)-.5)*.25);
    if(h(75)<.35)pic(o,1,.24,.17,-.35+h(76)*.7,.786,.655,-1.571,0,(h(77)-.5)*.8);
    /* konsolin päällä: kansioita, kello, pieni lippu */
    if(h(78)<.42){const g=grp(o,-.72+h(79)*.2,1.425,-.1);let X=0;for(let k=0;k<3+h(80)*4;k++){const w=.035+h(81+k)*.03;put(g,rbox(w,.25+h(86+k)*.05,.2,.005),binM[(k+i)%4],X,.135,0,0,0,k>3?-.12:0).castShadow=true;X+=w+.003}}
    if(h(92)<.2){const g=grp(o,.62,1.425,-.05);put(g,G.cyl(.022,.028,.02,14),DM.brs,0,.01,0);put(g,G.cyl(.003,.003,.26,6),DM.brs,0,.14,0);put(g,new THREE.PlaneGeometry(.13,.08),flM,.066,.225,0)}
    /* roskakori ja kuulokejohto */
    if(h(93)<.4){const g=grp(o,.78,.0,.78);put(g,new THREE.CylinderGeometry(.13,.10,.28,18,1,true),chr,0,.15,0).castShadow=true;for(let k=0;k<4;k++)put(g,new THREE.IcosahedronGeometry(.05,0),DM.wht,(h(94+k)-.5)*.12,.26,(h(98+k)-.5)*.12,k,k*2,0)}
    {const a=-.15+h(102)*.3;put(o,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(a,.70,.67),V(a+.03,.45,.75),V(a-.06,.38,.95),V(a,.62,1.12)]),14,.005,5),blk,0,0,0)}}
  const jacket=(c,k)=>put(c,jackG,jackM[k%2],0,.76,.345,.06);
  function wallStuff(){
    /* sivuseinät: taulut, kellot, muistitaulut, kaapelihylly ja putket */
    for(const sd of[-1,1]){const X=sd*11.76,ry=-sd*1.571,w=(i,a,b,z,y)=>{pic(stat,i,a,b,X-sd*.035,y,z,0,ry);const f=put(stat,rbox(a+.08,b+.08,.04,.01),blk,X-sd*.005,y,z,0,ry)};
      w(4,2.6,1.25,-4.6,3.35);w(5,1.5,1.1,-7.2,3.3);w(2,.62,.62,-9.0,3.9);w(3,.8,.8,-2.3,3.4);w(3,.8,.8,-1.2,3.4);w(6,.6,.75,.1,3.3);w(5,1.3,1.0,1.6,3.3);
      for(let i=0;i<7;i++)put(stat,rbox(.5,.04,.05,.01),trim,sd*11.55,5.35,-11+i*2.2);for(const [dx,rr] of [[.0,.05],[.13,.035],[.23,.035],[.34,.025]])put(stat,G.cyl(rr,rr,16,10),[trim,blk,chr,blk][Math.round(dx*8)%4],sd*(11.34+dx),5.43+rr,-4.2,1.571);
      for(let i=0;i<4;i++)put(stat,G.cyl(.03,.03,3.0,8),trim,sd*11.72,3.9,-10.6+i*3.7);
      for(let i=0;i<5;i++){const g=grp(stat,sd*11.62,7.9,-10+i*3);put(g,rbox(.22,.34,.3,.03),blk,0,0,0);put(g,G.cyl(.07,.09,.05,16),hotM,0,-.18,0)}
      /* kaappien päällä laatikoita ja nauhakeloja */
      for(let i=0;i<8;i++)if(hash(i,sd+3,6)<.6){const n=1+Math.floor(hash(i,sd+3,7)*4);for(let k=0;k<n;k++)put(stat,G.cyl(.18,.18,.03,22),[blk,DM.wht,binM[0]][k%3],sd*11.75,2.39+k*.032,-11.3+i*1.05+hash(k,i,8)*.03).castShadow=true}}
    /* etuseinä: tehtävämerkit ja kaiuttimet ovien päällä, kaide ja sammutin */
    for(const sd of[-1,1]){for(let i=0;i<3;i++)pic(stat,3,.42,.42,sd*(8.35+i*.0),2.05+i*.0,-12.17);put(stat,G.cyl(.075,.075,.42,16),DM.red,sd*9.2,.62,-12.05).castShadow=true;put(stat,G.cyl(.02,.03,.08,10),blk,sd*9.2,.87,-12.05);pic(stat,7,.5,.36,sd*7.5,2.05,-12.17)}
    /* astinlautojen reunavalot */
    for(const [z,y] of [[-5.37,.34],[-2.37,.66]])for(let i=-6;i<=6;i++)put(stat,G.box(.16,.018,.015),emb,i*1.7,y-.09,z-.002)}

  const wispM=(k)=>new THREE.ShaderMaterial({uniforms:{T:uT,k:{value:k}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NZ+'uniform float T,k;varying vec2 v;void main(){float s=.5+.16*sin(v.y*5.-T*.7+k)*v.y+(n3(vec3(v.y*3.-T*.35,k,T*.1))-.5)*.5*v.y;float w=.018+.13*v.y;float z=(v.x-s)/w;float a=exp(-z*z)*smoothstep(0.,.08,v.y)*pow(max(0.,1.-v.y),1.3)*(.5+n3(vec3(v*vec2(9.,7.)-vec2(0.,T*.6),k)));gl_FragColor=vec4(vec3(.5,.6,.65)*a*.09,1.);}'});
  const TUOL=[],tuoli=c=>{put(c,rbox(.5,.5,.09,.05),chairM,0,.45,0,-1.571).castShadow=true;put(c,rbox(.46,.38,.075,.05),chairM,0,.84,.27,.1).castShadow=true;put(c,rbox(.05,.42,.025,.008),chr,0,.62,.31,.1);for(const q of[-1,1]){put(c,rbox(.05,.03,.26,.012),blk,q*.28,.66,.02);put(c,rbox(.025,.22,.03,.008),chr,q*.28,.55,.06)}put(c,G.cyl(.03,.03,.36,12),chr,0,.24,0);for(let k=0;k<5;k++){const q=grp(c);q.rotation.y=k*1.2566;put(q,rbox(.3,.03,.045,.01),chr,.15,.07,0);put(q,G.sph(.03,10),blk,.29,.03,0)}};
  /* rivit nousevat taaksepäin; vasemmalla ja oikealla kulkuväylät */
  [[-8.0,0,9],[-5.0,.32,8],[-2.0,.64,7]].forEach(([z,y,n],r)=>{
    put(stat,(b=>{const u=b.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*24/34,u.getY(k)*3/34);return b})(G.box(24,y+.02,3.0)),flo,0,y/2,z+1.12).receiveShadow=true;if(r)put(stat,G.box(24,.03,.04),trim,0,y+.02,z-.37);
    for(let i=0;i<n;i++){const off=i-(n-1)/2,x=off*1.98,s=i*3+r*5,o=grp(stat,x,y,z+Math.abs(off)**2*-.035);o.rotation.y=-off*.022;
      const b=put(o,bodyG,cab);b.castShadow=b.receiveShadow=true;put(o,face,PA[s%4],0,1.055,.246,tilt);put(o,keyG,PD[s%2],0,.777,.555,-1.571+.035).receiveShadow=true;put(o,rbox(1.9,.022,.42,.008),lamT,0,.762,.56).receiveShadow=true;
      for(const q of[-1,1]){const e=put(o,bez,blk,q*.476,.985,.275,tilt);e.castShadow=true;o.updateWorldMatrix(true,true);const m=e.matrixWorld.clone();addCrt(m.multiply(new THREE.Matrix4().makeTranslation(0,0,.004)),.645,.305,s+(q>0?1:0)+hash(i,r,q)*.3)}
      put(o,new THREE.PlaneGeometry(1.7,.6),gS,0,.79,.52,-1.571);put(o,rbox(1.88,.03,.05,.012),blk,0,1.31,.19);
      if((i+r)%2===0){put(o,rbox(.56,.1,.05,.012),blk,0,1.485,-.02);put(o,lG[(i*3+r*4)%10],lM,0,1.485,.007)}
      /* puhelin, mukit, paperit, tuhkakupit */
      const h=k=>hash(i,r,k+20),mk=(c,o)=>{o.userData.maa=c;return o};if(h(1)<.65){mk(0,put(o,mugG,mugM[(i+r)%3],-.66+h(2)*.16,.752,.67)).castShadow=true;
        /* teelasi metallitelineessä */
        const X=-.66+h(2)*.16;mk(1,put(o,G.cyl(.034,.031,.10,18),DM.gls,X,.812,.67));mk(1,put(o,G.cyl(.028,.027,.066,14),DM.cof,X,.795,.67));mk(1,put(o,G.cyl(.037,.036,.058,18,true),DM.brs,X,.785,.67)).castShadow=true;mk(1,put(o,new THREE.TorusGeometry(.02,.004,6,14,3.4),DM.brs,X+.04,.79,.67,0,0,-1.6))}
      /* neuvostokonsolissa punainen suora puhelin ja joskus neilikoita, USA:ssa kansioita telineessä */
      if((i+r*2)%3===0){mk(1,put(o,rbox(.17,.06,.19,.02),DM.red,.60,.782,.62,0,.15,0)).castShadow=true;mk(1,put(o,rbox(.04,.036,.20,.016),DM.red,.60,.828,.62,0,1.45,0)).castShadow=true}
      if((i*5+r)%7===2){mk(1,put(o,G.cyl(.035,.026,.15,14),DM.gls,-.55,1.50,-.12));for(let k=0;k<4;k++){const a=k*1.7,q=.05;mk(1,put(o,G.cyl(.003,.003,.24,5),DM.grn,-.55+Math.cos(a)*q*.5,1.64,-.12+Math.sin(a)*q*.5,Math.sin(a)*.25,0,-Math.cos(a)*.25));mk(1,put(o,new THREE.IcosahedronGeometry(.026,1),DM.red,-.55+Math.cos(a)*q*1.1,1.765,-.12+Math.sin(a)*q*1.1))}}
      if(h(3)<.5){put(o,rbox(.2,.07,.2,.02),blk,.8,.785,.6,0,-.3,0).castShadow=true;put(o,rbox(.045,.04,.22,.018),blk,.8,.84,.6,0,1.1,0).castShadow=true}
      for(let k=0;k<4;k++)if(h(4+k)<.72)put(o,new THREE.PlaneGeometry(.21,.29),pM,-.28+k*.24+h(9+k)*.1,.783+k*.0015,.62+h(14+k)*.05,-1.571,0,(h(k+5)-.5)*.9);
      if(h(11)<.4){const f=grp(o,-.3+h(12)*.5,.775,.6);f.rotation.y=(h(13)-.5)*.6;put(f,rbox(.25,.022,.31,.006),binM[i%4],-.13).castShadow=true;put(f,rbox(.25,.022,.31,.006),binM[i%4],.13).castShadow=true;for(const q of[-.125,.125])put(f,new THREE.PlaneGeometry(.22,.28),pM,q,.0125,0,-1.571)}
      if((i*2+r)%4===1){put(o,G.cyl(.075,.06,.022,20),chr,.46,.772,.68);const w=put(room,new THREE.PlaneGeometry(.45,1.5),wispM(i*3.1+r),x+.46,y+1.52,z+.66);wisps.push(w)}
      deskStuff(o,i,r,x,y,z);
      /* tuoli */
      const c=grp(o,(h(15)-.5)*.16,0,1.2);c.rotation.y=(h(16)-.5)*.4;const tak=h(19)<.4,vak=h(17)<.9;if(tak||!vak)tuoli(c);if(tak)jacket(c,i+r);if(vak){c.getWorldPosition(_v);ops.push(person(room,KIND[ni++%KIND.length],_v.x,y,_v.z-.04,Math.PI+o.rotation.y+(h(18)-.5)*.3,i*5+r*11));const O9=ops[ops.length-1];if(tak)O9.istuu=1;else{c.updateWorldMatrix(true,false);TUOL.push([O9,c.matrixWorld.clone()])}}}});
  /* seisovat: vuoropäällikkö takana, kaksi konsolin takana kumartelemassa, vahti väylällä */
  for(const [k,x,y,z,a,sd,st] of [['4',-5.05,.64,-.35,2.95,71,1],['5',2.7,.64,-.28,3.5,72,2],['7',-5.94,.32,-3.5,2.7,73,2],['2',9.3,0,-6.2,4.2,74,1],['6',5.95,.32,-3.45,3.25,75,1]])ops.push(person(room,k,x,y,z,a,sd,st));
  /* liikkuvat tuolit piirretään yhdessä; naapurit juttelua varten */
  {const e=grp(null);tuoli(e);fuse(e,[...e.children].flatMap(o=>o.isMesh?[o]:[...o.children]));const im=e.children.filter(o=>o.isMesh).map(o=>{const q=new THREE.InstancedMesh(o.geometry,o.material,TUOL.length);q.castShadow=o.castShadow;q.frustumCulled=false;room.add(q);return q}),m=new THREE.Matrix4();
    TUOL.forEach(([o,M],i)=>{o.tuoli=d=>im.forEach(q=>{q.setMatrixAt(i,m.makeTranslation(0,0,d).premultiply(M));q.instanceMatrix.needsUpdate=true});o.tuoli(0)});
    ops.forEach(o=>{let b=null,bd=2.5;ops.forEach(q=>{if(q===o)return;_v.subVectors(q.position,o.position);const d=Math.hypot(_v.x,_v.z);if(d<bd&&Math.abs(_v.z)<.7&&Math.abs(_v.y)<.2){bd=d;b={o:q,d:_v.x*Math.cos(o.rotation.y)-_v.z*Math.sin(o.rotation.y)>0?1:-1}}});o.naap=b})}
  /* etuseinä: paneelisaumat, syvennys ruuduille, kellorivit ja kaiuttimet */
  const seam=lam('#050708',.6,.1);for(let i=-6;i<=6;i++)put(stat,G.box(.025,9.4,.02),seam,i*1.95,4.9,-12.24);for(const y of[.55,1.0])put(stat,G.box(24,.02,.02),seam,0,y,-12.24);
  const rail=lam('#1a2022',.4,.4,{envMapIntensity:.12});put(stat,rbox(23.6,.09,.12,.02),rail,0,.98,-12.2);
  /* sivuseinät: nauha-asemat ja laitekaapit */
  await new Promise(r=>setTimeout(r,0));
  const rackT=[0,1,2].map(v=>{const c=cvs(256,768),g=c.getContext('2d'),e=cvs(256,768),q=e.getContext('2d');q.fillRect(0,0,256,768);g.fillStyle=v?'#59625e':'#6b736f';g.fillRect(0,0,256,768);g.fillStyle='#232928';if(v===0){g.fillRect(16,16,224,400);g.fillStyle='#6b736f';g.fillRect(16,430,224,4);for(let i=0;i<10;i++){const on=hash(i,v,1)>.4;g.fillStyle=on?'#e9e2c0':'#2f3634';g.fillRect(20+i*22,446,16,16);if(on){q.fillStyle=BTN[Math.floor(hash(i,4,4)*6)];q.fillRect(20+i*22,446,16,16)}}g.fillStyle='#3a4240';g.fillRect(20,486,216,262)}else for(let m=0;m<7;m++){const y=14+m*107;g.fillStyle='#2a302f';g.fillRect(12,y,232,99);for(let r=0;r<4;r++)for(let i=0;i<13;i++){const h=hash(i+m*13,r,v),on=h>.72;g.fillStyle=on?'#ddd8b8':'#454e4b';g.fillRect(20+i*17,y+10+r*22,9,9);if(on){q.fillStyle=BTN[Math.floor(h*97)%7];q.fillRect(20+i*17,y+10+r*22,9,9)}}}return lam('#6f7673',.45,.2,{map:ctex(c),emissive:'#ffffff',emissiveMap:ctex(e),emissiveIntensity:.75,envMapIntensity:.1})});
  const reelT=ctex((()=>{const c=cvs(128,128),g=c.getContext('2d');g.fillStyle='#b9bdb8';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle='#2a1d16';g.beginPath();g.arc(64,64,50,0,7);g.fill();g.fillStyle='#c3c7c1';g.beginPath();g.arc(64,64,24,0,7);g.fill();g.fillStyle='#1a1e1d';for(let i=0;i<3;i++){g.beginPath();g.arc(64+Math.cos(i*2.09)*38,64+Math.sin(i*2.09)*38,11,0,7);g.fill()}g.beginPath();g.arc(64,64,8,0,7);g.fill();return c})()),reelM=lam('#8d928e',.35,.5,{map:reelT,alphaTest:.5,envMapIntensity:.2}),reelG=new THREE.CircleGeometry(.24,30);
  for(const sd of[-1,1])for(let i=0;i<9;i++){const g=grp(stat,sd*11.35,0,-11.5+i*1.02),v=i%4===3?1:i%4===2?2:0;g.rotation.y=-sd*1.571;put(g,rbox(1.0,2.35,.8,.02),cab,0,1.18,-.42).castShadow=true;put(g,new THREE.PlaneGeometry(.92,2.25),rackT[v],0,1.18,.0);if(v===0)for(const q of[-1,1]){const o=grp(room);g.updateWorldMatrix(true,false);o.position.set(q*.22,1.78+(q>0?.0:0),.02).applyMatrix4(g.matrixWorld);o.rotation.y=g.rotation.y;const c=put(o,reelG,reelM);reels.push([c,sd*q*(1+hash(i,q,3)*1.6)])}}
  for(const x of[-11.8,11.8])for(let i=0;i<5;i++)put(stat,G.box(.03,8,.03),seam,x,5,-11+i*2.4);
  const exM=new THREE.MeshBasicMaterial({color:'#8d9c90'});const exitT=ctex((()=>{const c=cvs(256,96),g=c.getContext('2d');g.fillStyle='#0c3a22';g.fillRect(0,0,256,96);g.fillStyle='#b8ffd6';g.font='800 74px '+FT;g.textAlign='center';g.fillText('ULOS',128,74);return c})());for(const sd of[-1,1]){put(stat,rbox(1.1,2.2,.06,.02),lam('#0a0d0e',.8,0,{envMapIntensity:.05}),sd*10.2,1.1,-12.2);put(stat,new THREE.PlaneGeometry(.5,.19),exM,sd*10.2,2.45,-12.15)}
  wallStuff();
  /* ---------- Salin maa: sama huone, mutta seinät, lattia, konsolit, tavarat ja vaatteet vaihtuvat maan mukaan (maaV). mG[0] = vain USA, mG[1] = vain Neuvostoliitto ----------
     Pinnat ovat valokuvia v/sali_<maa>_<osa> (tee_salikuvat.py) */
  const mG=[grp(room),grp(room)],SAK=AS.sali,kt=(im,a=1,b=1)=>{const t=new THREE.Texture(im);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(a,b);t.anisotropy=8;t.needsUpdate=true;return t},
    /* konsolikuvasta erotetaan palavat valot omaksi hehkukartakseen */
    hehku=im=>{const c=cvs(im.width,im.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height),D=d.data;for(let i=0;i<D.length;i+=4){const a=Math.max(D[i],D[i+1],D[i+2]),b=Math.min(D[i],D[i+1],D[i+2]),s=(a-b)/Math.max(1,a),k=clamp(Math.max((b-222)/14,(a-196)/22*(s>.46?1:0)));D[i]*=k;D[i+1]*=k;D[i+2]*=k}g.putImageData(d,0,0);return ctex(c)};
  const PIN=['us','su'].map(m=>{const q=SAK[m];return{wall:kt(q.seina,...(m==='us'?[17,6]:[9,3])),puu:kt(q.seina),flo:kt(q.lattia,...(m==='us'?[13,13]:[19,19])),pa:kt(q.paneeli),paE:hehku(q.paneeli),na:kt(q.naput),naE:hehku(q.naput)}});
  /* tekstikyltit: konsolin nimi, uloskäynti ja punainen lakana */
  const KY=[['FLIGHT','FIDO','GUIDANCE','BOOSTER','EECOM','GNC','INCO','SURGEON','CONTROL','RETRO'],['ПОЛЁТ','БАЛЛИСТИКА','УПРАВЛЕНИЕ','ДВИГАТЕЛИ','СЖО','ЭНЕРГЕТИКА','СВЯЗЬ','ВРАЧ','ЛУННЫЙ КОРАБЛЬ','СПУСК']].map((L,m)=>{const c=cvs(512,640),g=c.getContext('2d');g.textAlign='center';L.forEach((t,i)=>{g.fillStyle=m?'#d8d2be':'#12574f';g.fillRect(0,i*64,512,64);g.fillStyle=m?'#7d1c14':'#eef2ea';g.font='800 '+(t.length>12?38:44)+'px '+FT;g.fillText(t,256,i*64+47)});return ctex(c)}),
    EX=['EXIT','ВЫХОД'].map((t,m)=>{const c=cvs(256,96),g=c.getContext('2d');g.fillStyle=m?'#0c3a22':'#3a0c0c';g.fillRect(0,0,256,96);g.fillStyle=m?'#b8ffd6':'#ff9a86';g.font='800 '+(m?64:74)+'px '+FT;g.textAlign='center';g.fillText(t,128,72);return ctex(c)}),
    ba=ctex((()=>{const c=cvs(1024,192),g=c.getContext('2d');g.fillStyle='#a3160f';g.fillRect(0,0,1024,192);for(let i=0;i<40;i++){g.fillStyle=`rgba(${i%2?'0,0,0':'255,120,90'},.05)`;g.fillRect(hash(i,1,91)*1024,0,10+hash(i,2,91)*50,192)}g.strokeStyle='#e8c25a';g.lineWidth=5;g.strokeRect(12,12,1000,168);g.fillStyle='#f3d77c';g.font='800 84px '+FT;g.textAlign='center';g.fillText('ВПЕРЁД, К ЗВЁЗДАМ!',512,126);return c})());
  {/* USA: tehtävämerkit seinällä, valokiskot ja vaaleat saumalistat */
    const mk=new THREE.MeshLambertMaterial({map:kt(SAK.us.merkit),alphaTest:.5}),kehys=lam('#8f8468',.7),v=mG[0],L=[];
    [[-1,[0,1,4,5]],[1,[2,6,3,1]]].forEach(([s,A])=>A.forEach((n,k)=>{const g=new THREE.PlaneGeometry(1.02,1.02),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(u.getX(i)+n%4)/4,(u.getY(i)+1-(n>>2))/2);L.push(put(v,g,mk,s*(9.1+(k%2?.62:-.62)),k<2?5.25:4.05,-12.17))}));
    for(let i=-6;i<=6;i++)L.push(put(v,G.box(.05,8.4,.03),kehys,i*1.95,5.2,-12.235));for(const y of[1.05,3.2,8.15])L.push(put(v,G.box(24,.05,.035),kehys,0,y,-12.232));
    /* ikkuna verhoineen sivuseinissä */
    const ver=lam('#cfc4a4',.95,0,{side:2}),las=lam('#0c1114',.15,.1,{envMapIntensity:.5});for(const s of[-1,1]){L.push(put(v,G.box(.04,1.7,4.2),las,s*11.74,5.9,-7.6));for(const z of[-9.9,-5.3]){const g=new THREE.PlaneGeometry(.8,2.1,16,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*38)*.05);g.computeVertexNormals();L.push(put(v,g,ver,s*11.66,5.85,z,0,-s*1.571))}}
    fuse(v,L);L.forEach(o=>o.removeFromParent())}
  {/* Neuvostoliitto: puurimat koko etuseinällä, kaareva puuparveke, mosaiikki, lakana ja kuparinen tähti */
    const puu=new THREE.MeshLambertMaterial({map:PIN[1].puu}),tum=new THREE.MeshLambertMaterial({map:PIN[1].puu,color:'#6d5a50'}),v=mG[1],L=[],B=(w,h,d,m,x,y,z,ry=0,i=0)=>{const g=G.box(w,h,d),u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*Math.max(w,.12)/2.4+hash(i,7,3),u.getY(k)*h/2.4+hash(i,8,3));L.push(put(v,g,m,x,y,z,0,ry));return L[L.length-1]};
    let i=0;for(let x=-11.7;x<=11.7;x+=.235)B(.125,8.3,.075,puu,x,5.15,-12.215,0,i++);B(24,1.0,.10,tum,0,.5,-12.2,0,3);
    for(let k=-14;k<=14;k++){const a=k/14*.62,R9=20,x=Math.sin(a)*R9,z=-31+Math.cos(a)*R9;if(Math.abs(x)<11.9)for(let j=0;j<3;j++)B(.17,.95,.16,puu,Math.sin(a+j*.0148)*R9,9.12,-31.4+Math.cos(a+j*.0148)*R9,a,i++)}B(24,.10,1.6,tum,0,8.62,-11.75,0,5);
    /* sivuseinät: laudoitus */
    for(const s of[-1,1])for(let z=-11.8;z<4;z+=.47)B(.06,8.6,.26,puu,s*11.78,5.1,z,0,i++);
    const mz=new THREE.MeshLambertMaterial({map:kt(SAK.su.merkit)}),kul=lam('#c79a3a',.35,.8,{envMapIntensity:.4});L.push(put(v,rbox(3.46,2.36,.08,.02),kul,-9.62,6.55,-12.13));const mo=put(v,new THREE.PlaneGeometry(3.3,2.2),mz,-9.62,6.55,-12.08);
    const lk=new THREE.PlaneGeometry(3.4,.64,20,1),p=lk.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,Math.sin(p.getX(k)*7)*.018);lk.computeVertexNormals();put(v,lk,new THREE.MeshLambertMaterial({map:ba}),9.62,4.75,-12.08);
    const ts=new THREE.Shape();for(let k=0;k<10;k++){const a=k*.6283+1.571,r=k%2?.17:.42;ts[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}ts.closePath();const tg=new THREE.ExtrudeGeometry(ts,{depth:.05,bevelEnabled:true,bevelThickness:.04,bevelSize:.02,bevelSegments:1});put(v,tg,kul,-9.62,4.72,-12.14);
    fuse(v,L);L.forEach(o=>o.removeFromParent())}
  const TUO=[],asuP=[];let maaN=-1;
  /* vaatteet: hahmon kangaskuvan osat (vartalo, hihat, housut) väritetään uudestaan, laskokset säilyvät. Ohje: [vartalo, hihat, housut, lisä] */
  const ASU={'008':[['#e4e2da','#e4e2da','#23283a','sol'],['#e2dfd3','#e2dfd3','#e2dfd3','takki']],'015':[['#4a4f55','#dfe2e4','#2a2b2e','liivi'],['#54402f','#54402f','#3a2d22','']],'016':[['#b9cbdc','#b9cbdc','#6b5f4c','sol'],['#e2dfd3','#e2dfd3','#e2dfd3','takki']],'025':[['#ecebe4','#ecebe4','#1f2126','sol'],['#e6e3d8','#e6e3d8','#c9c6ba','takki']],'018':[['#e6e6e2','#e6e6e2','#8a7b60','sol'],['#59603d','#59603d','#454a30','univ']]};
  function asu(im,[va,hi,ho,li]){const n=512,c=cvs(n,n),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,n,n);const d=g.getImageData(0,0,n,n),D=d.data,co=[va,hi,ho].map(h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16))),osa=(x,y)=>{const e=Math.min(x,n-1-x);if(y>418)return e>165?0:-1;if(e>118&&e<178&&y>352)return-1;if(e>=147)return 0;return y<222?(e>138&&y<30?0:2):1},su=[0,0,0],ma=[0,0,0];
    for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=2){const o=(y*n+x)*4,k=osa(x,y),l=D[o]*.3+D[o+1]*.6+D[o+2]*.1;if(k>=0&&l>12){su[k]+=l;ma[k]++}}const ka=su.map((s,i)=>s/Math.max(1,ma[i]));
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=osa(x,y),o=(y*n+x)*4;if(k<0)continue;if(y>400&&D[o]>D[o+2]*1.3&&D[o]>110)continue;const l=D[o]*.3+D[o+1]*.6+D[o+2]*.1,s=clamp(1+(l/ka[k]-1)*(ka[k]<70?.45:.9),.55,1.18);for(let j=0;j<3;j++)D[o+j]=co[k][j]*s}g.putImageData(d,0,0);
    if(li==='sol'){g.fillStyle='#1b2030';g.beginPath();g.moveTo(248,246);g.lineTo(264,246);g.lineTo(268,372);g.lineTo(256,388);g.lineTo(244,372);g.fill()}
    if(li==='liivi'){g.fillStyle='#e6e6e0';g.beginPath();g.moveTo(228,232);g.lineTo(284,232);g.lineTo(256,310);g.fill();g.fillStyle='#5a1c1c';g.fillRect(250,238,12,66)}
    if(li==='takki'){g.strokeStyle='rgba(70,66,54,.55)';g.lineWidth=2;g.strokeRect(186,372,40,34);g.strokeRect(286,372,40,34);g.beginPath();g.moveTo(256,250);g.lineTo(256,430);g.moveTo(256,30);g.lineTo(256,190);g.stroke();g.fillStyle='#3c4a5c';g.beginPath();g.moveTo(236,232);g.lineTo(276,232);g.lineTo(256,288);g.fill();g.strokeRect(180,150,152,5)}
    if(li==='univ'){g.fillStyle='#8c1a16';g.fillRect(226,226,20,9);g.fillRect(266,226,20,9);g.fillStyle='#c9a23e';g.fillRect(160,206,42,16);g.fillRect(310,206,42,16);g.fillStyle='#8c1a16';g.fillRect(160,213,42,3);g.fillRect(310,213,42,3);g.fillStyle='#3a2616';g.fillRect(150,392,212,12);g.fillStyle='#c9a23e';for(let k=0;k<4;k++){g.beginPath();g.arc(256,262+k*32,3.4,0,7);g.fill()}}
    const t=ctex(c);t.flipY=false;return t}
  function asut(){const M=new Map();room.traverse(o=>{if(!o.isSkinnedMesh)return;for(const m of[].concat(o.material)){const k=/m(\d+)_body/.exec(m.name)?.[1];if(k&&ASU[k]&&m.map&&!M.has(m)){M.set(m,1);m.color.set('#ffffff');asuP.push([m,ASU[k].map(a=>asu(m.map.image,a))])}}})}
  /* vaihda salin maa: 0 USA, 1 Neuvostoliitto */
  function maaV(c){c=c?1:0;if(c===maaN)return;maaN=c;M.maa=c;const q=PIN[c],v=(m,h)=>m.color.set(h);mG.forEach((g,k)=>{g.visible=k===c});wall.map=q.wall;v(wall,c?'#7a6a60':'#fff6e4');flo.map=q.flo;v(flo,c?'#c4a98a':'#ffeed6');flo.normalScale.setScalar(c?.12:1);
    PA.forEach((m,k)=>{m.map=q.pa;m.emissiveMap=q.paE;m.emissiveIntensity=[.95,.7,.85,.6][k];v(m,['#c2c4bd','#b4b8b0','#cac8be','#bcbcb2'][k])});PD.forEach(m=>{m.map=q.na;m.emissiveMap=q.naE;m.emissiveIntensity=.7;v(m,'#c0c0b8')});
    v(cab,c?'#a39d8a':'#5d8069');v(topM,c?'#a39d8a':'#5d8069');v(lamT,c?'#7a4526':'#d9d0b0');v(chairM,c?'#4a2c1a':'#7b807b');v(rim,c?'#3d2212':'#5b6156');v(trim,c?'#5a3a20':'#3a413c');v(rail,c?'#7a4a24':'#59604f');v(ce.material,c?'#d9c8a6':'#ffffff');LU.rT.value=c?.8:2.6;v(DM.grn,c?'#1f5a3a':'#26382c');
    lM.map=KY[c];v(lM,'#b9b7a8');exM.map=EX[c];rackT.forEach(m=>v(m,c?'#a39a80':'#7f8f93'));fls[0].visible=!c;asuP.forEach(([m,T])=>{m.map=T[c]});LU.rV.value.setRGB(...(c?[.42,.29,.17]:[.44,.43,.41]))}
  await new Promise(r=>setTimeout(r,0));
  {const M=new Set([AT,hotM,emb,...Object.values(DM),...jackM,cab,trim,blk,gS,pM,chairM,chr,flo,seam,rail,lM,...PA,...PD,...mugM,...binM,...rackT]),L=[];stat.traverse(o=>{if(o.isMesh&&M.has(o.material))L.push(o)});fuse(room,L.filter(o=>o.userData.maa==null));for(const c of[0,1]){const Q=L.filter(o=>o.userData.maa===c);if(Q.length)fuse(mG[c],Q)}}
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(crtP,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(crtU,2));g.setAttribute('s',new THREE.Float32BufferAttribute(crtS,1));g.setIndex(crtI);const o=new THREE.Mesh(g,crt);o.frustumCulled=false;room.add(o)}
  /* savuverho näyttöjen valossa */
  const haze=put(room,new THREE.PlaneGeometry(26,10),new THREE.ShaderMaterial({uniforms:{T:uT,c:{value:new THREE.Color('#9fc4d0')},o:{value:.05}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NZ+'uniform float T,o;uniform vec3 c;varying vec2 v;void main(){float f=fb(vec3(v*vec2(5.,2.4)+vec2(T*.02,0.),T*.03));vec2 e=(v-vec2(.5,.52))*vec2(1.5,1.3);gl_FragColor=vec4(c*o*smoothstep(.25,.85,f)*exp(-dot(e,e)*3.2),1.);}'}),0,4.2,-3.2);haze.renderOrder=5;
  /* prosenttitaulu seinässä pääruudun alla, sivuilla lennon kellot */
  const con=grp(room),pb=new THREE.MeshBasicMaterial({map:probT,color:'#c9c9c4'});probT.anisotropy=8;put(con,rbox(1.04,1.14,.14,.02),rim,0,0,-.09);put(con,new THREE.PlaneGeometry(1,1),pb,0,0,.0);
  const clkC=cvs(1536,120),clkT=new THREE.CanvasTexture(clkC),clk=[-1,1].map(sd=>{const g=grp(room);put(g,rbox(3.5,.64,.12,.02),rim,0,0,-.08);const m=new THREE.PlaneGeometry(3.36,.52),u=m.attributes.uv;for(let k=0;k<4;k++)u.setX(k,u.getX(k)/2+(sd>0?.5:0));put(g,m,new THREE.MeshBasicMaterial({map:clkT}));g.sd=sd;return g});
  const drawClk=()=>{const g=clkC.getContext('2d');g.fillStyle='#050706';g.fillRect(0,0,1536,120);const p=v=>String(Math.floor(v)).padStart(2,'0'),s=S.sec,a=Math.max(0,(1-S.u)*S.len);[['LENTOAIKA',p(s/3600)+':'+p(s/60%60)+':'+p(s%60)],['VAIHETTA JÄLJELLÄ',S.mode==='hold'?'--:--':p(a/60)+':'+p(a%60)]].forEach(([l,v],k)=>{g.textAlign='center';g.fillStyle='#7c8577';g.font='600 21px '+FT;g.fillText(l,384+k*768,24);digits(g,384+k*768,72,82,v)});clkT.needsUpdate=true};
  /* asettelu */
  let pari=false,base={p:V(0,4.7,10.5),l:V(0,4.6,-12),f:40},focus=null,W=1,H=1;
  function layout(){W=$('stage').clientWidth;H=$('stage').clientHeight;R.setSize(W,H,false);eye.aspect=W/H;const tall=W/H<1.15,kap=!tall&&W<640;
    const pos=kap?pari?[[-3.05,6.35,5.8,4.35],[-5.05,2.95,2.0,1.5],[3.05,6.35,5.8,4.35],[0,-20,1,1],[5.05,2.95,2.0,1.5]]:[[0,5.9,7.2,5.4],[-5.05,7.45,2.7,2.03],[5.05,7.45,2.7,2.03],[-5.05,5.1,2.7,2.03],[5.05,5.1,2.7,2.03]]:pari&&!tall?[[-3.95,5.85,7.2,5.4],[-5.75,1.93,2.5,1.875],[3.95,5.85,7.2,5.4],[0,-20,1,1],[5.75,1.93,2.9,2.175]]:tall&&pari?[[-1.9,6.7,3.66,2.745],[-2.2,3.6,2.1,1.575],[1.9,6.7,3.66,2.745],[0,-20,1,1],[1.6,3.6,3.2,2.4]]:tall?[[0,5.95,7.4,5.55],[-2.81,2.42,1.74,1.305],[-.94,2.42,1.74,1.305],[.94,2.42,1.74,1.305],[2.81,2.42,1.74,1.305]]:[[0,5.75,7.6,5.7],[-5.85,7.2,3.5,2.625],[5.85,7.2,3.5,2.625],[-5.85,4.22,3.5,2.625],[5.85,4.22,3.5,2.625]];
    mon.forEach((m,k)=>{const q=pos[k];m.position.set(q[0],q[1],-12.08);m.scale.set(q[2],q[3],1);const T=k?.07:.13,[X,Y,w,h]=q;m.b.forEach((o,j)=>{o.scale.set(j<2?w+T*2:T,j<2?T:h,.34);o.position.set(X+(j===2?-1:j===3?1:0)*(w+T)/2,Y+(j===0?-1:j===1?1:0)*(h+T)/2,-11.98)})});
    plate.scale.set(7.6,.42,1);plate.position.set(0,2.62,-11.8);con.scale.set(7.6,1.24,1);con.position.set(0,1.66,-12.05);clk.forEach(g=>{g.visible=!tall&&!kap&&!pari;g.position.set(g.sd*5.85,2.42,-12.05)});
    const EY=tall?4.7:6.5,DZ=17.2,need=kap?12.9:tall?8.1:16.2,hf=2*Math.atan(need/2/DZ),vf=Math.max(2*Math.atan(Math.tan(hf/2)/eye.aspect),(kap?26:tall?43:44)/57.2958),px=kap?10:tall?58:50,top=kap?8.95:tall?8.85:9.45;
    base.f=vf*57.2958;base.p.set(0,EY,DZ-12.08);const pitch=Math.atan((top-EY)/DZ)+px/H*vf-vf/2;base.l.set(0,EY+Math.tan(pitch)*DZ,-12.08);plate.visible=!tall;con.visible=!tall;con.userData.on=!tall;
    if(focus!=null)aim(focus)}
  let tgt=null;function aim(k){focus=k;0;if(k==null){tgt=null;return}const m=mon[k],f=44,s=Math.max(m.scale.y,m.scale.x/eye.aspect)*1.16;tgt={p:V(m.position.x,m.position.y,-11.8+s/2/Math.tan(f/2/57.2958)),l:m.position.clone(),f}}
  layout();
  /* ---------- Salin valaistus ----------
     Kuvaruutu on oikea aluevalo: sen kuva pienennetään ja sävyttää pinnat. Konsolirivit ja lukulamput lasketaan pinta kerrallaan. */
  const avgA=new THREE.WebGLRenderTarget(16,12,{type:THREE.HalfFloatType,depthBuffer:false}),avgM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{m:{value:null},ex:{value:1},st:{value:0},t:{value:0}},vertexShader:QV,fragmentShader:'uniform sampler2D m;uniform float ex,st,t;varying vec2 v;void main(){vec3 s=vec3(0.);for(int i=0;i<5;i++)for(int j=0;j<5;j++){vec3 c=texture2D(m,clamp(v+(vec2(i,j)-2.)*vec2(.028,.037),.004,.996)).rgb*ex;if(!(c.r+c.g+c.b<1e5)||!(c.r+c.g+c.b>=0.))c=vec3(0.);s+=c/(1.+max(c.r,max(c.g,c.b))*.55);}gl_FragColor=vec4(mix(s/25.,vec3(.20,.225,.23)*(.85+.3*fract(sin(floor(t*24.)*12.9)*437.)),st),1.);}'}),avgQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),avgM),avgS=new THREE.Scene();avgQ.frustumCulled=false;avgS.add(avgQ);
  while(LAMPS.length<8)LAMPS.push(V(0,-50,0));
  const LU={rA:{value:avgA.texture},rP:{value:new THREE.Vector4(0,5,6,4.5)},rC:{value:new THREE.Color()},rL:{value:LAMPS},rK:{value:new THREE.Vector3(1,1,1)},rR:{value:new THREE.Color(0,0,0)},rV:{value:new THREE.Color(.2,.19,.17)},rT:{value:1}};
  const LGL=`uniform sampler2D rA;uniform vec4 rP;uniform vec3 rC,rK,rR,rV;uniform float rT;uniform vec3 rL[8];varying vec3 rW;
  float rh(float x){return fract(sin(x*91.7)*437.5);}
  vec3 roomLight(vec3 p,vec3 n,vec3 al,float ro,vec3 V){vec3 E=vec3(0.),sp=vec3(0.);
   for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 q=vec2(i,j)*.5+.25;vec3 L=vec3(rP.x+(q.x-.5)*rP.z,rP.y+(q.y-.5)*rP.w,-12.)-p;float d=dot(L,L);L/=sqrt(d);E+=textureLod(rA,q,0.).rgb*max(dot(n,L)*.88+.12,0.)*max(-L.z,0.)*rP.z*rP.w*.25/(d+1.5)*4.6*rK.x;}
   vec3 r=reflect(-V,n);if(r.z<-.05&&n.y>-.5){float t=(-12.-p.z)/r.z;vec2 h=(p.xy+r.xy*t-rP.xy)/rP.zw+.5;vec2 e=abs(h-.5);float s=.03+ro*.34;float w=smoothstep(.5+s,.5-s,e.x)*smoothstep(.5+s,.5-s,e.y);float f=.04+.96*pow(1.-max(dot(n,V),0.),5.);sp+=texture2D(rA,clamp(h,.06,.94)).rgb*w*f*(1.-ro*.8)*2.6*rK.x;}
   for(int i=0;i<3;i++){float fi=float(i),z0=-7.70+fi*3.,y0=.99+fi*.32,hw=8.9-fi*.95;vec2 D=vec2(y0-p.y,z0-p.z);float d=length(D);vec2 l=D/d;float a=max(dot(n.yz,l)*.8+.2*length(n.yz),0.)*max(dot(-l,vec2(.34,.94)),0.)*smoothstep(hw+.5,hw-.4,abs(p.x))/(d+.22)*exp(-d*.75);float c=floor(p.x/.99+rh(fi)*4.);float v=mix(rh(c+fi*7.),rh(c+1.+fi*7.),smoothstep(.2,.8,fract(p.x/.99+rh(fi)*4.)));E+=rC*a*(.6+.7*v)*rK.y;}
   for(int i=0;i<8;i++){vec3 L=rL[i]-p;float d=dot(L,L);if(d<5.){L/=sqrt(d);float c=smoothstep(.42,.86,L.y);E+=vec3(1.,.66,.34)*max(dot(n,L)*.9+.1,0.)*(c*.62/(d+.05)+.05/(d+.06))*smoothstep(5.,1.,d)*rK.z;}}
   /* seinävalot piirtävät keilan alas sivuseinää pitkin */
   if(abs(p.x)>11.1){float y=7.72-p.y,z=mod(p.z+10.+1.5,3.)-1.5;if(y>0.){float w=.16+y*.36;sp+=vec3(1.,.72,.44)*exp(-z*z/(w*w))*.034/(1.+y*y*.30)*smoothstep(0.,.25,y)*rK.z*max(abs(n.x),.35);}}
   /* askelvalot ja konsolien alla himmeä heijastus lattiasta */
   E+=rR*(.5+.5*n.y);
   /* etuseinän valokiila katonrajasta alas ja himmeämpi sivuseinillä */
   if(p.z<-11.3){float q=.5+.5*cos(p.x*1.726);E+=rV*(.10+.90*smoothstep(1.2,9.6,p.y))*(.55+.45*q*smoothstep(2.,8.,p.y))*max(.35,n.z+n.y*.4);}
   else if(abs(p.x)>10.9)E+=rV*.55*smoothstep(-1.,9.,p.y)*exp(-max(0.,p.z+9.)*.10);
   if(p.y>9.)E+=rV*.35*rT*max(0.,-n.y)*(.4+.6*smoothstep(2.,-10.,p.z));
   return al*E+sp;}`;
  function lit(m){const o=m.onBeforeCompile,key=m.customProgramCacheKey?.();m.onBeforeCompile=(s,r)=>{o&&o.call(m,s,r);Object.assign(s.uniforms,LU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 rW;').replace('#include <fog_vertex>','#include <fog_vertex>\nrW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+LGL).replace('#include <output_fragment>',`vec3 rN=inverseTransformDirection(normal,viewMatrix);outgoingLight+=roomLight(rW,rN,diffuseColor.rgb,${m.isMeshStandardMaterial?'roughnessFactor':'1.'},normalize(cameraPosition-rW));\n#include <output_fragment>`)};m.customProgramCacheKey=()=>'sali'+(o?o.toString().length:0)+(m.type)+(key?.length||0);m.needsUpdate=true}
  {const seen=new Map();room.traverse(o=>{if(!o.isMesh)return;const f=m=>{if(!m.isMeshStandardMaterial&&!m.isMeshLambertMaterial)return m;if(!seen.has(m)){const shared=o.isSkinnedMesh||m===AS.plast,c=shared?m.clone():m;lit(c);seen.set(m,c);if(c!==m)seen.set(c,c)}return seen.get(m)};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material)})}
  const _rc=new THREE.Color(),RC=['#6fe0a0','#b9d2f2','#7dffa8'].map((c,i)=>new THREE.Color(c).multiplyScalar([.55,.85,.62][i]));
  /* kosketusvarjot syvyyskuvasta: puolikas tarkkuus, tasoitus vasta loppukuvassa */
  const aoR=new THREE.WebGLRenderTarget(8,8,{depthBuffer:false}),aoU={d:{value:null},px:{value:new THREE.Vector2()},pr:{value:new THREE.Vector4()}},aoM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:aoU,vertexShader:QV,fragmentShader:`precision highp float;uniform highp sampler2D d;uniform vec2 px;uniform vec4 pr;varying vec2 v;
   float Z(vec2 u){float z=textureLod(d,u,0.).r*2.-1.;return 2.*pr.z*pr.w/(pr.w+pr.z-z*(pr.w-pr.z));}vec3 P(vec2 u){float z=Z(u);return vec3((u*2.-1.)*pr.xy*z,-z);}
   void main(){vec3 p=P(v);if(-p.z>45.){gl_FragColor=vec4(1.);return;}vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,e=p-P(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
    float o=0.,w=0.,r0=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))*6.283;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,g=r0+float(i)*2.4,R=(i%2==0?.16:.60)*mix(.25,1.,f);vec2 u=v+vec2(cos(g),sin(g))*R/(pr.xy*-p.z)*.5;vec3 q=P(u)-p;float l=length(q);o+=max(dot(n,q)/(l+.001)-.10,0.)*smoothstep(R*2.2,R*.7,l);w+=1.;}
    gl_FragColor=vec4(vec3(clamp(1.-o/w*2.3,0.,1.)),1.);}`}),aoQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),aoM),aoS=new THREE.Scene();aoQ.frustumCulled=false;aoS.add(aoQ);
  let lvl=0,tih=1,sl=0,sn=0;const down=()=>{lvl++;A.setSize(...[[0,0],[720,540],[512,384],[448,336]][lvl]);if(lvl>1){tih*=.74;R.setPixelRatio(R.getPixelRatio()*.74);layout()}};let FB=null;const dbs=new THREE.Vector2(),glare=mkBloom(.62,1.25),finS=new THREE.Scene(),finC=new THREE.Camera(),fin=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{m:{value:null},b:{value:null},a:{value:null},k:{value:0},px:{value:new THREE.Vector2()},t:{value:0},g:{value:1}},vertexShader:QV,fragmentShader:`uniform sampler2D m,b,a;uniform float k;uniform vec2 px;uniform float t,g;varying vec2 v;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec2 e=v-.5;vec3 c=vec3(texture2D(m,v+e*.0003*g).r,texture2D(m,v).g,texture2D(m,v-e*.0003*g).b);if(k>.5){float o=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)o+=texture2D(a,v+(vec2(i,j)-1.5)*px).r;o/=16.;c*=mix(o*(.35+.65*o),1.,smoothstep(.22,.7,max(c.r,max(c.g,c.b))));}c+=texture2D(b,v).rgb*vec3(.15,.16,.17)*g;if(!(c.r+c.g+c.b<1e5)||!(c.r+c.g+c.b>-1e5))c=vec3(0.);c*=1.12*(1.-dot(e,e)*.75*g);vec3 y=max(c-.7,0.);c=min(c,vec3(.7))+.3*(1.-exp(-y/.3));c=mix(12.92*c,1.055*pow(max(c,vec3(.0001)),vec3(.41667))-.055,step(.0031308,c));c+=(h(v*vec2(911.,733.)+mod(floor(t*24.),61.)*.37)-.5)*.028*g;gl_FragColor=vec4(c,1.);}`}),finQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),fin);finQ.frustumCulled=false;finS.add(finQ);
  /* liput sivuseinän puolella leveällä näytöllä */
  const fls=[-1,1].map(s=>put(room,new THREE.PlaneGeometry(2.1,1.26),flM,s*9.1,6.9,-12.1));
  asut();maaV(0);
  const par={x:0,y:0},ray=new THREE.Raycaster(),mp=new THREE.Vector2();
  let cp=base.p.clone(),cl=base.l.clone(),cf=base.f,cut=0,ci=-1,ka=1/60,N9=2,cl9=x=>Math.min(.05,Math.max(.004,x)),lf=0,lb=0,ls=0,lm=0,vk=0,fr=0,joy=null,suru=0;
  const osuma=(x,y)=>{mp.set(x*2-1,1-y*2);ray.setFromCamera(mp,eye);return ray.intersectObjects(mon.map(m=>m.p))[0]?.object.userData.k};
  /* uusi lähetys: vaiheet, kartta, aikakausi ja lippu */
  function lahetys(o){maaV(o.maa);D=o.vaiheet.map(n=>[n]);M.era=o.era;M.reitti=o.reitti||null;M.K=Array.isArray(o.kartta)?o.kartta:null;M.map=M.K?M.K.map(x=>x.k):D.map(()=>o.kartta);S.otsikko=o.otsikko;S.lippu=o.lippu.image;flM.map=o.lippu;flM.needsUpdate=true;Object.assign(S,{i:0,u:0,mode:'hold',sec:0});joy=null;ci=-1;layout()}
  /* f: {i,u,len,mode,sec,alt,ex,vari,liekki,kohina,ilo, feed(k): piirrä kamera k nykyiseen kohteeseen} */
  function piirra(f,t,dt){fr++;uT.value=t%600;if(!f.kohina){Object.assign(S,{i:f.i,u:f.u,len:f.len,mode:f.mode,sec:f.sec,alt:f.alt,pros:f.pros,hist:f.hist,merkki:f.merkki});S.tr[0]=S.tr[1]=f.mode==='fault'?26:80;if(f.i!==ci){ci=f.i;cut=t}}else ci=-1;
    if(f.ilo&&!joy)joy={at:t,big:true,lop:t+11};if(joy&&t>joy.lop)joy=f.ilo?joy:null;
    // ruudut piirretään vuorotellen tasaisin välein (30 kuvaa/s kumpikin): pääruutu yhdellä kuvalla, vastustaja tai sivukamera seuraavalla. Hidas kone piirtää molemmat samalla kertaa
    if(!f.kohina){ka+=(cl9(dt)-ka)*.05;if(Math.abs(1/30/ka-N9)>.62)N9=Math.max(1,Math.round(1/30/ka));const N=N9,v9=++lf%N;if(!v9){R.shadowMap.needsUpdate=true;R.setRenderTarget(A);f.feed(0,720);bloom.run(R,A.texture)}
      if(v9===N>>1&&(pari||++lb&1)){const k=pari?(++ls%6?2:1):(vk^=1)+1;R.shadowMap.needsUpdate=true;R.setRenderTarget(k===1?B:C);f.feed(k,k===1?360:C.height)}}
    if(t-lm>=1/14||f.txt!==S.txt){lm=t;S.txt=f.txt;R.setRenderTarget(null);drawMap(t);drawTel();drawSys();drawPlate();drawClk()}
    const gl=Math.max(f.kohina?1:clamp(1-(t-cut)/.3),f.kuollut||0),bn=f.liekki,jn=f.jannite||0,dead=f.kuollut||0;suru+=((f.suru||0)-suru)*Math.min(1,dt*2);
    scr.forEach((m,k)=>{const q=m.uniforms;if(k<3)q.ex.value=f.ex;if(!k){q.bl.value=bloom.tex()||null;q.bk.value=.8}q.t.value=t;const vs=pari&&k===2;q.md.value=k>2?3:k&&!vs&&!M.era?1:0;q.st.value=k>2?0:vs?(f.kohina?1:0):gl;q.sg.value=k>2||vs?0:Math.max(k===1?.1:0,jn*.75)});
    beam.color.set(f.vari);key.color.set(f.vari);{const q=scr[0].uniforms,L=LU.rP.value,m0=mon[0];avgM.uniforms.m.value=A.texture;avgM.uniforms.ex.value=q.ex.value;avgM.uniforms.st.value=clamp(q.st.value);avgM.uniforms.t.value=t;R.setRenderTarget(avgA);R.render(avgS,finC);R.setRenderTarget(null);L.set(m0.position.x,m0.position.y,m0.scale.x,m0.scale.y);LU.rC.value.copy(RC[M.era]);if(f.haly)LU.rC.value.lerp(_rc.set('#ff5a30').multiplyScalar(.3),.35+.2*Math.sin(t*9));LU.rR.value.setRGB(.010,.013,.017);LU.rK.value.set(1.9,1.5,1.15)}
    beam.intensity=.2+bn*Math.random()*.1;key.intensity=beam.intensity*4.2;al.intensity=f.haly?.12+.10*Math.sin(t*9):0;
    reels.forEach(([c,v])=>c.rotation.z=t*v*(f.mode==='hold'?.35:1.4));halo.position.copy(mon[0].position).setZ(-11.55);halo.scale.set(mon[0].scale.x*1.9,mon[0].scale.y*1.8,1);halo.material.opacity=tgt?0:.014;halo.material.color.set(f.vari);
    if(!tgt)ops.forEach(o=>o.tick(t,suru>.05?null:joy,suru,Math.max(jn,bn*.4)));crt.uniforms.E.value=M.era;crt.uniforms.al.value=f.haly?.5+.5*Math.sin(t*9):0;haze.material.uniforms.c.value.set(f.vari);haze.material.uniforms.o.value=.0025;haze.visible=!tgt;wisps.forEach(w=>w.lookAt(eye.position.x,w.getWorldPosition(_v).y,eye.position.z));
    const P=tgt||base,k=1-Math.exp(-dt*5);cp.lerp(P.p,k);cl.lerp(P.l,k);cf+=(P.f-cf)*k;eye.position.copy(cp);if(!tgt&&!calm.matches){eye.position.x+=Math.sin(t*.17)*.12+par.x*.7;eye.position.y+=Math.sin(t*.23)*.05-par.y*.3}
    eye.fov=cf;eye.updateProjectionMatrix();eye.lookAt(cl);con.visible=!tgt&&con.userData.on;fls.forEach((o,k)=>o.visible=!tgt&&con.userData.on&&(k>0||!M.maa));R.shadowMap.needsUpdate=lvl<1&&fr%3===0||fr<4;
    R.getDrawingBufferSize(dbs);if(!FB||FB.width!==dbs.x||FB.height!==dbs.y){FB?.dispose();FB=rt(dbs.x,dbs.y,4);FB.stencilBuffer=false;FB.depthTexture=new THREE.DepthTexture(dbs.x,dbs.y,THREE.UnsignedIntType);aoR.setSize(dbs.x>>1,dbs.y>>1)}
    R.setRenderTarget(FB);R.render(room,eye);glare.run(R,FB.texture);const ao=!tgt&&lvl<2;if(ao){const h=Math.tan(eye.fov*.00872665);aoU.d.value=FB.depthTexture;aoU.px.value.set(1/dbs.x,1/dbs.y);aoU.pr.value.set(h*eye.aspect,h,eye.near,eye.far);R.setRenderTarget(aoR);R.render(aoS,finC)}
    const u=fin.uniforms;u.a.value=aoR.texture;u.k.value=ao?1:0;u.px.value.set(2/dbs.x,2/dbs.y);u.m.value=FB.texture;u.b.value=glare.tex();u.t.value=t;u.g.value=tgt?.35:1;R.setRenderTarget(null);R.render(finS,finC);
    if(dt<.1&&fr>90){sl+=dt;if(++sn===70){if(sl/sn>.021&&lvl<3)down();sl=sn=0}}}
  return{lahetys,piirra,layout,get tih(){return tih},pari(v){v=!!v;if(v===pari)return;pari=v;C.setSize(v?800:480,v?600:360);layout();if(focus==null){cp.copy(base.p);cl.copy(base.l);cf=base.f}},par,osuma,aim,get focus(){return focus},heti(){const P=tgt||base;cp.copy(P.p);cl.copy(P.l);cf=P.f},ops,room,mon}
}
return{luo}
})();
