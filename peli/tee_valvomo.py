L=open('/home/claude/v2/index.html').read().split('\n')
def idx(s,a=0):
    for i in range(a,len(L)):
        if L[i].startswith(s): return i
    raise SystemExit('ei löydy: '+s)
def cut(a,b,f=0): i=idx(a,f); return L[i:idx(b,i+1)]
hel=cut('/* ---------- Rakennuspalikat','/* ---------- Savu, tuli')
ppl=cut('/* ---------- Ihmiset: luuranko','/* ---------- Sali ----------')
r0=idx('let probC=cvs(1200',idx('/* ---------- Sali ----------')); r1=idx('function drawTel()'); r2=idx('/* seinätaulu: järj')
st=idx('function start(){'); pt=idx('  const ray=new THREE.Raycaster'); li=idx('  /* ---------- Salin valaistus'); ku=idx('  /* kuvaaja: vaihtaa')
room=L[r0:r1]+['@@TEL@@']+L[r2:st]; body=L[st+2:pt]+L[li:ku]
t='\n'.join(room)+'\n@@START@@\n'+'\n'.join(body)
def rep(a,b,n=1):
    global t
    assert t.count(a)>=1,(a[:60],t.count(a)); t=t.replace(a,b)
rep("run:S.ab?'Keskeytys':'T+ '+(S.u*S.len).toFixed(1)","run:'Suora kuva'"); rep("hold:'Odottaa päätöstä'","hold:'Tauko'"); rep("win:M.crew?'Kotona':'Perillä',home:'Kotona'","win:'Perillä',home:'Keskeytetty'")
rep("const sec=Math.floor(S.u*S.len*37+i*26400)","const sec=Math.floor(S.sec)"); rep("s=Math.floor(S.u*S.len*37+S.i*26400)","s=S.sec")
i=t.index("(k===3?mix(.2,300"); j=t.index(").toFixed(0)+(k===3",i); t=t[:i]+"(S.alt"+t[j:]
rep("GET '+","'+"); rep("T2(g,300,30,''","T2(g,366,30,''"); rep("new ResizeObserver(layout).observe($('stage'));layout();","layout();")
i=t.index("$('hint').textContent=k===0"); j=t.index(";if(k==null)",i); t=t[:i]+"0"+t[j:]
rep('let F=null;const dbs','let FB=null;const dbs')
rep("put(g,G.box(.13,.08,.003),DM.wht,.066,.225,0);put(g,G.box(.13,.024,.005),DM.nav,.066,.225,0);put(g,G.box(.024,.08,.005),DM.nav,.042,.225,0)","put(g,new THREE.PlaneGeometry(.13,.08),flM,.066,.225,0)")
# kapea ikkuna (puhelin): kamera lähempänä seinää. pari = vastustaja lentää samaan aikaan, jolloin kummallakin on iso ruutu (0 oma, 2 vastustaja)
rep("const tall=W/H<1.15;","const tall=W/H<1.15,kap=!tall&&W<640;")
rep("const pos=tall?","const pos=kap?pari?[[-3.05,6.35,5.8,4.35],[-5.05,2.95,2.0,1.5],[3.05,6.35,5.8,4.35],[0,-20,1,1],[5.05,2.95,2.0,1.5]]:[[0,5.9,7.2,5.4],[-5.05,7.45,2.7,2.03],[5.05,7.45,2.7,2.03],[-5.05,5.1,2.7,2.03],[5.05,5.1,2.7,2.03]]:pari&&!tall?[[-3.95,5.85,7.2,5.4],[-5.75,1.93,2.5,1.875],[3.95,5.85,7.2,5.4],[0,-20,1,1],[5.75,1.93,2.9,2.175]]:tall&&pari?[[-1.9,6.7,3.66,2.745],[-2.2,3.6,2.1,1.575],[1.9,6.7,3.66,2.745],[0,-20,1,1],[1.6,3.6,3.2,2.4]]:tall?")
rep("need=tall?8.1:16.2","need=kap?12.9:tall?8.1:16.2");rep("(tall?43:56)/57.2958)","(kap?26:tall?43:44)/57.2958)");rep("px=tall?58:50,top=tall?8.85:9.45","px=kap?10:tall?58:50,top=kap?8.95:tall?8.85:9.45");rep("g.visible=!tall;","g.visible=!tall&&!kap&&!pari;")
rep("if(lvl===2)R.setPixelRatio(Math.min(devicePixelRatio,1.25)),layout()}","if(lvl>1){tih*=.74;R.setPixelRatio(R.getPixelRatio()*.74);layout()}}")
rep("[512,384]][lvl])","[512,384],[448,336]][lvl])");rep("lvl=0,sl=0,sn=0","lvl=0,tih=1,sl=0,sn=0")
rep("}[S.mode]||'Ei signaalia';","}[S.mode]||'Ei signaalia';if(S.txt)m=S.txt;");rep("  const m={hold:'Tauko'","  let m={hold:'Odottaa'")
# vaiheen nimi ja tilanne samalle riville: pitkä vian teksti pienenee, ja jos tila ei riitä, vaiheen nimi jää pois
rep("g.fillStyle='#eef3ea';g.textAlign='left';g.fillText(D[S.i][0],20,47);g.textAlign='right';","")
rep("g.fillText(m,1004,47);plateT.needsUpdate=true}","const n=D[S.i][0],lev=f=>{g.font='800 '+f+'px '+F;return[g.measureText(n).width,g.measureText(m).width]};let f=44,w=lev(f);while(f>27&&w[0]+w[1]>944)w=lev(--f);const mah=w[0]+w[1]<=944;if(!mah){f=44;while(f>22&&lev(f)[1]>984)f--}g.textAlign='right';g.fillText(m,1004,32+f*.34);if(mah){g.fillStyle='#eef3ea';g.textAlign='left';g.fillText(n,20,32+f*.34)}plateT.needsUpdate=true}")
rep("let base={p:V(0,4.7,10.5)","let pari=false,base={p:V(0,4.7,10.5)")
TEL='''/* testitila: vihreä onnistuu, punainen on menetys, keltainen viiva on arpa */
function drawArvat(){const g=telC.getContext('2d'),bad=S.mode==='fail',Y=v=>278-v*206,n=D.length;g.fillStyle='#02090b';g.fillRect(0,0,480,360);g.textAlign='center';
  D.forEach((d,k)=>{const cur=k===S.i&&S.mode!=='win'&&S.mode!=='hold',dn=k<S.i||S.mode==='win',p=S.pros[k],w0=440/n,x=36+k*w0,w=w0-9,mk=cur?S.merkki:dn?S.hist[k]:null;
    for(let q=0;q<25;q++){const v=(q+.5)/25,y=Y((q+1)/25)+1;g.fillStyle=v<=p?(cur?'#46e688':dn?'#2f9a62':'#27704f'):(cur?(bad?'#ff4a26':'#b3341b'):'#4a1a10');g.fillRect(x,y,w,6.4)}
    if(cur){g.strokeStyle='#fff';g.lineWidth=2.5;g.strokeRect(x-3,Y(1)-3,w+6,212)}if(mk!=null){g.fillStyle='#ffe36b';g.shadowColor='#ffe36b';g.shadowBlur=9;g.fillRect(x-5,Y(mk)-2.6,w+10,5.2);g.shadowBlur=0}
    T2(g,x+w/2,312,String(Math.round(p*100)),cur?'#ffffff':'#d6f5e9',24)});
  g.textAlign='left';const p=S.pros[S.i];T2(g,10,40,S.mode==='win'?'ONNISTUI':S.mode==='hold'?'VALMIINA':'ONNISTUU '+Math.round(p*100)+' %',p<.6?'#ffb43c':'#c4ffe2',29);g.textAlign='right';T2(g,472,40,bad?'MENETETTY':S.mode==='fault'?'VIKA':S.mode==='home'?'KESKEYTYS':'','#ff8a6c',22);
  g.textAlign='left';T2(g,10,345,'VIHREÄ: LÄPI',  '#7ff0ac',15);T2(g,160,345,'PUNAINEN: MENETYS','#ff9a80',15);g.textAlign='right';T2(g,472,345,'KELTAINEN: ARPA','#ffe36b',15);g.textAlign='left';telT.needsUpdate=true}
/* sivuruutu: lähetyksen vaiheet ja aikajana */
function drawTel(){if(S.pros)return drawArvat();const g=telC.getContext('2d');g.fillStyle='#02090b';g.fillRect(0,0,480,360);if(S.lippu)g.drawImage(S.lippu,404,14,60,36);g.textAlign='left';T2(g,16,42,S.otsikko,'#d6f5e9',24);
  const n=D.length,h=Math.min(46,272/n);D.forEach((d,k)=>{const y=74+k*h,cur=k===S.i&&S.mode!=='win',dn=k<S.i||S.mode==='win';g.fillStyle=dn?'#1d5c3e':cur?'#12382c':'#0a1a1a';g.fillRect(16,y,448,h-7);if(cur){g.fillStyle='#2f9a62';g.fillRect(16,y,448*S.u,h-7);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(16,y,448,h-7)}T2(g,28,y+h/2+3,d[0].toUpperCase(),cur?'#ffffff':dn?'#a5e8c4':'#5f8a80',19)});telT.needsUpdate=true}'''
# karttaruutu: matka aurinkokunnassa mille planeetalle tahansa (M.K[i] = {a,b,d,u,s}, index.html karttaV), paluu Kuusta (r) ja oikea korkeus
i=t.index("  if(k===3){const n0=M.map.indexOf(3)");j=t.index("\n",i)
t=t[:i]+"""  if(k===3){const K=M.K?.[i]||{a:'Maa',b:'Mars',d:590,u:[0,1]},Rb=K.s?48:122,q=K.u[0]+(K.u[1]-K.u[0])*u,A0=-.35,ko=(a,R)=>[240+Math.cos(a)*R*1.35,180-Math.sin(a)*R],f=p=>ko(A0+p*Math.PI,78+(Rb-78)*(1-Math.cos(p*Math.PI))/2);
    g.lineWidth=1.6;for(const[R,C]of[[78,'rgba(120,190,255,.7)'],[Rb,'rgba(255,140,90,.7)']]){g.strokeStyle=C;g.beginPath();g.ellipse(240,180,R*1.35,R,0,0,7);g.stroke()}
    g.lineWidth=2.4;g.strokeStyle='#ffd9a8';g.beginPath();for(let p=0;p<=q+.001;p+=.02)g.lineTo(...f(p));g.stroke();g.setLineDash([5,6]);g.strokeStyle='rgba(255,217,168,.45)';g.beginPath();for(let p=q;p<=1.001;p+=.02)g.lineTo(...f(p));g.stroke();g.setLineDash([]);
    const B=(a,R,C,l)=>{const[X,Y]=ko(a,R);g.fillStyle=C;g.beginPath();g.arc(X,Y,7,0,7);g.fill();T2(g,Math.min(X+11,470-l.length*9),Y+(Y>180?20:-10),l,'#d6f5e9',15)};B(A0+q*(K.s?1.2:2.4),78,'#6fb8ff',K.a.toUpperCase());B(A0+Math.PI-(1-q)*(K.s?2.2:1.2),Rb,'#ff8a5a',K.b.toUpperCase());[x,y]=f(q);S.jal=K.d*(1-q)}"""+t[j:]
i=t.index("for(const[R,C]of[[78,'rgba(120,190,255,.7)'],[122,");j=t.index("return c}",i);t=t[:i]+t[j:]
rep("i=S.i,k=M.map[i],u=clamp(S.u);g.drawImage(mapBG(k)","i=S.i,k=M.map[i],u=M.K?.[i]?.r?1-clamp(S.u):clamp(S.u);g.drawImage(mapBG(k)")
i=t.index("T2(g,12,342,'LAT '");j=t.index(",'#9fd8c4',15)",i)
t=t[:i]+"T2(g,12,342,k===3?(S.jal<1?'PERILLÄ':'MATKAA JÄLJELLÄ '+(S.jal>=1e6?(S.jal/1e6).toFixed(1).replace('.',',')+' BILJ KM':Math.round(S.jal)+' MILJ KM')):k===2?'ETÄISYYS MAASTA '+Math.round(S.alt/1000)+' 000 KM':'LAT '+((180-y)*.7).toFixed(1).padStart(6)+'  LON '+(x*.75-180).toFixed(1).padStart(6)+'  KORKEUS '+S.alt.toFixed(S.alt<20?1:0).replace('.',',')+' KM'"+t[j:]
# karttaruudussa vuorottelevat kartta ja lennon koko reitti numeroineen (reitti.js)
rep("i=S.i,k=M.map[i],u=M.K?.[i]?.r?1-clamp(S.u):clamp(S.u);","i=S.i,k=M.map[i],u=M.K?.[i]?.r?1-clamp(S.u):clamp(S.u);if(M.reitti&&(t%16<9||S.mode==='hold')){g.save();g.shadowBlur=0;g.fillStyle='#02090b';g.fillRect(0,0,480,360);g.translate(0,46);M.reitti(g,480,314,i,t);g.restore();g.shadowBlur=0;g.textBaseline='alphabetic';g.textAlign='left';T2(g,12,30,(i+1)+'/'+D.length+' '+D[i][0].toUpperCase(),'#d6f5e9',22);mapT.needsUpdate=true;return}")
# salin maa (sali_osa.js): pinnat, kyltit, tavarat ja vaatteet maittain
SALI=open('sali_osa.js').read()
rep("const PA=[0,1,2,3].map(panel),PD=[0,1].map(deskP);","const PA=[0,1,2,3].map(()=>lam('#c0c0b8',.5,.1,{envMapIntensity:.12,emissive:'#ffffff'})),PD=[0,1].map(()=>lam('#c0c0b8',.5,.1,{envMapIntensity:.12,emissive:'#ffffff'}));")
i=t.index("  /* konsolit: hyllyn profiili");j=t.index("  const panel=v=>",i);k=t.index("  const deskP=v=>",j);l=t.index("  const PA=",k);t=t[:j]+t[l:]
rep("put(stat,G.box(24,y+.02,3.0),flo,","put(stat,(b=>{const u=b.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*24/34,u.getY(k)*3/34);return b})(G.box(24,y+.02,3.0)),flo,")
rep("const h=k=>hash(i,r,k+20);if(h(1)<.65)put(o,mugG,mugM[(i+r)%3],-.66+h(2)*.16,.752,.67).castShadow=true;","""const h=k=>hash(i,r,k+20),mk=(c,o)=>{o.userData.maa=c;return o};if(h(1)<.65){mk(0,put(o,mugG,mugM[(i+r)%3],-.66+h(2)*.16,.752,.67)).castShadow=true;
        /* teelasi metallitelineessä */
        const X=-.66+h(2)*.16;mk(1,put(o,G.cyl(.034,.031,.10,18),DM.gls,X,.812,.67));mk(1,put(o,G.cyl(.028,.027,.066,14),DM.cof,X,.795,.67));mk(1,put(o,G.cyl(.037,.036,.058,18,true),DM.brs,X,.785,.67)).castShadow=true;mk(1,put(o,new THREE.TorusGeometry(.02,.004,6,14,3.4),DM.brs,X+.04,.79,.67,0,0,-1.6))}
      /* neuvostokonsolissa punainen suora puhelin ja joskus neilikoita, USA:ssa kansioita telineessä */
      if((i+r*2)%3===0){mk(1,put(o,rbox(.17,.06,.19,.02),DM.red,.60,.782,.62,0,.15,0)).castShadow=true;mk(1,put(o,rbox(.04,.036,.20,.016),DM.red,.60,.828,.62,0,1.45,0)).castShadow=true}
      if((i*5+r)%7===2){mk(1,put(o,G.cyl(.035,.026,.15,14),DM.gls,-.55,1.50,-.12));for(let k=0;k<4;k++){const a=k*1.7,q=.05;mk(1,put(o,G.cyl(.003,.003,.24,5),DM.grn,-.55+Math.cos(a)*q*.5,1.64,-.12+Math.sin(a)*q*.5,Math.sin(a)*.25,0,-Math.cos(a)*.25));mk(1,put(o,new THREE.IcosahedronGeometry(.026,1),DM.red,-.55+Math.cos(a)*q*1.1,1.765,-.12+Math.sin(a)*q*1.1))}}""")
rep("const exitT=ctex(","const exM=new THREE.MeshBasicMaterial({color:'#8d9c90'});const exitT=ctex(")
rep("new THREE.MeshBasicMaterial({map:exitT,color:'#7d8f85'})","exM")
rep("  {const M=new Set([AT",SALI+"  {const M=new Set([AT")
rep("if(o.isMesh&&M.has(o.material))L.push(o)});fuse(room,L)}","if(o.isMesh&&M.has(o.material))L.push(o)});fuse(room,L.filter(o=>o.userData.maa==null));for(const c of[0,1]){const Q=L.filter(o=>o.userData.maa===c);if(Q.length)fuse(mG[c],Q)}}")
rep("rR:{value:new THREE.Color(0,0,0)}}","rR:{value:new THREE.Color(0,0,0)},rV:{value:new THREE.Color(.2,.19,.17)},rT:{value:1}}")
rep("uniform vec3 rC,rK,rR;","uniform vec3 rC,rK,rR,rV;uniform float rT;")
rep("   E+=rR*(.5+.5*n.y);","""   E+=rR*(.5+.5*n.y);
   /* etuseinän valokiila katonrajasta alas ja himmeämpi sivuseinillä */
   if(p.z<-11.3){float q=.5+.5*cos(p.x*1.726);E+=rV*(.10+.90*smoothstep(1.2,9.6,p.y))*(.55+.45*q*smoothstep(2.,8.,p.y))*max(.35,n.z+n.y*.4);}
   else if(abs(p.x)>10.9)E+=rV*.55*smoothstep(-1.,9.,p.y)*exp(-max(0.,p.z+9.)*.10);
   if(p.y>9.)E+=rV*.35*rT*max(0.,-n.y)*(.4+.6*smoothstep(2.,-10.,p.z));""")
rep("g.strokeStyle='#ffd9a8';g.setLineDash([]);let last=-1;","g.strokeStyle=M.maa&&!k?'#ffffff':'#ffd9a8';g.setLineDash([]);let last=-1;")
rep("MBG[k]??(MBG[k]=","MBG[k+'/'+(M.maa||0)]??(MBG[k+'/'+(M.maa||0)]=")
rep("d.data[i]=20+v*60;d.data[i+1]=46+v*150;d.data[i+2]=50+v*120}","if(k){d.data[i]=20+v*60;d.data[i+1]=46+v*150;d.data[i+2]=50+v*120}else{const w=clamp((v-.05)/.42);[M.maa?[30,150,140,206,160,92]:[14,34,66,104,146,176]].forEach(q=>{for(let j=0;j<3;j++)d.data[i+j]=(q[j]+(q[j+3]-q[j])*w)*(M.maa?.66:1)*(.86+hash(x,y,1)*.14)})}}")
# sali rakennetaan paloina: selain ehtii piirtää välissä, eikä vuoro pysähdy
for s in ['  const carN=','  const paintN=','  const paper=tex(','  const rackT=','  {const M=new Set([AT']: assert t.count('\n'+s)==1,s; t=t.replace('\n'+s,'\n  await new Promise(r=>setTimeout(r,0));\n'+s)
START=open('valvomo_osa.js').read().split('/*@@*/')
t=t.replace('@@TEL@@',TEL).replace('@@START@@',START[1])
out=START[0]+'\n'.join(hel+ppl)+'\n'+t+START[2]
open('valvomo.js','w').write(out); print(len(out))
