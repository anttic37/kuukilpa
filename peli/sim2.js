// Pelin tasapaino: node sim2.js [pelejä] [- tai reitit, esim. lor,suo]. W = voitot USA, NL, ei kukaan; RY = reittien tulos; JD = jatkon saavutukset
const s=require('fs').readFileSync(__dirname+'/index.html','utf8').split('/*ENGINE*/')[1].split('/*UI*/')[0];
const n=+process.argv[2]||400,rt=(process.argv[3]||'').replace('-','');
const f=new Function(s+`;const N=${n},RT=${JSON.stringify(rt||'')};let W=[0,0,0],JW=[0,0,0],Y={},bad=0,dead=0,fl=0,RY={},JD={},bn=[],M={},mx=0,EN={};
for(let g=0;g<N;g++){newGame(RT?{kaveri:true,rt:RT.split(',')}:{kaveri:true});let q=0;const chk=()=>{const p=P();if(p.cash<0||p.bud<40||p.bud>KAT(p)||Object.values(p.h).some(h=>!(h.s>=1&&h.s<=98))||p.as.some(a=>!(a.o<=5&&a.k<=5)))bad++};
while(S.ph!=='loppu'&&q++<200){ai();chk();endTurn()}
S.p.forEach(p=>{const r=RY[p.rt]??={n:0,ok:0,v:0};r.n++;if(p.done.las){r.ok++;r.v+=S.log.find(l=>l[1]===p.i&&KUU.includes(l[2])&&l[3]==='ok')?.[0]||0}});
const w=winner();W[w<0?2:w]++;if(S.win!=null){const y=1957+(S.win>>1);Y[y]=(Y[y]||0)+1}
if(S.win!=null){jatko();q=0;while(S.ph!=='loppu'&&q++<200){ai();chk();endTurn()}JW[winner()<0?2:winner()]++;S.p.forEach(p=>TJ.forEach(k=>JD[k]=(JD[k]||0)+!!p.done[k]))}
S.log.forEach(l=>{M[l[2]]??={};M[l[2]][l[3]]=(M[l[2]][l[3]]||0)+1});dead+=S.log.filter(l=>l[3]==='dead').length;fl+=S.log.length;bn.push(S.p[0].bud)}
for(const k in RY)RY[k]={n:RY[k].n,ok:Math.round(100*RY[k].ok/RY[k].n)+'%',vuosi:+(1957+RY[k].v/RY[k].ok/2).toFixed(1)};
return{W,JW,Y,RY,JD,bad,dead:dead/N,fl:fl/N,bud:bn.reduce((a,b)=>a+b)/N,M}`);
console.log(JSON.stringify(f(),null,0).replace(/\},/g,'},\n'))
