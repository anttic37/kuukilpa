/* Lennonjohtosali: näyttää Katso-kohtaukset seinäruuduilla. Koottu tiedostolla tee_valvomo.py laukaisukeskuksen prototyypistä.
   Väki: Microsoft Rocketbox Avatar Library, MIT. Planeettakuvat: three.js, MIT, ja NASA. */
window.Valvomo=(()=>{
async function luo(R,host,lataa){
const V=(x,y,z)=>new THREE.Vector3(x,y,z),$=()=>host;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), seg=(u,a,b)=>clamp((u-a)/(b-a)), mix=(a,b,k)=>a+(b-a)*k, ease=k=>k*k*(3-2*k);
const calm=matchMedia('(prefers-reduced-motion: reduce)'),now=()=>performance.now()/1000,N=2;
/* tila tulee katselimelta */
const S={i:0,u:0,len:1,mode:'hold',tr:[80,80],sec:0,alt:0,otsikko:'',lippu:null},M={era:1,crew:true,CR:[0,4,2,0,4,3,5,1],map:[0]},SI=()=>-1,live=()=>S.mode==='run'||S.mode==='fault';let D=[['']];
/*@@*/
const flM=new THREE.MeshLambertMaterial({color:'#8b8b8b',side:2});AS.men={};AS.plast=pbr('#0c0d0e',.35);PM=new THREE.PMREMGenerator(R);
{const hae=async f=>{const r=await fetch('v/'+f);if(!r.ok)throw Error(f+' '+r.status);return r.blob()};
  AS.sali={us:{},su:{}};await Promise.all([...['us','su'].flatMap(m=>['seina','lattia','paneeli','naput','merkit'].map(async o=>{const im=new Image();im.src=URL.createObjectURL(await hae('sali_'+m+'_'+o+(m==='us'&&o==='merkit'?'.webp':'.jpg')));await im.decode();AS.sali[m][o]=im})),...['earth.jpg','mare.jpg','mars.jpg','earthdisc.webp','moondisc.webp'].map(async f=>{const im=new Image();im.src=URL.createObjectURL(await hae(f));await im.decode();AS[f.split('.')[0]]={image:im}}),
    ...['2','4','5','6','7'].map(async k=>{const b=await (await hae('man'+k+'.glb')).arrayBuffer(),c=self.createImageBitmap;let P;try{self.createImageBitmap=undefined}catch(e){}try{P=new Promise((ok,no)=>new THREE.GLTFLoader().parse(b,'',ok,no))}finally{self.createImageBitmap=c}const m=await P;AS.men[k]=m.scene;m.scene.traverse(o=>{if(o.isMesh){const a=o.material;a.envMapIntensity=.1;a.roughness=/head/.test(a.name)?.55:.88;if(/m018_body/.test(a.name))a.color.set('#c9cbd0')}})})])}
/*@@*/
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
