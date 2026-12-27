// Lauseet, joista tee_puhe.py tekee äänet: node puhelista.js > lista.json. Uutiset tuhansista peleistä, lennonjohto tauluista
const s=require('fs').readFileSync(__dirname+'/index.html','utf8').split('/*ENGINE*/')[1].split('/*UI*/')[0];
const N=+process.argv[2]||1500;
const r=new Function(s+`;const M=[{},{}],ota=c=>{for(const q of uutiset(c))for(const x of puheO(q))M[c][x]=(M[c][x]||0)+1};
for(let g=0;g<${N};g++){newGame({kaveri:true,rt:[g%4,(g>>2)%4].map(i=>['lor','suo','tan','kak'][i])});for(let r=0;r<2;r++){let q=0;while(S.ph!=='loppu'&&q++<300){ota(S.c);ai();endTurn()}S.c=0;ota(0);ota(1);if(S.win==null||r)break;jatko()}}
// harvinaiset: jokaisen lennon jokainen vika ja lopputulos kummallekin maalle
for(const c of[0,1])for(const m of MI)for(const A of m.a||[null])for(const e of['ok','lost','safe','dead','jumi'])for(let i=0;i<m.st.length;i++)for(const v of e==='ok'?[null]:VIK[vikL(m,i)]){if(m.crew?e==='lost':e!=='ok'&&e!=='lost')continue;const h={R:RAK.find(k=>RL[k]>=m.r),A};for(const T of[[],[['x',1,0]],[['x',1,1]]])for(const jp of e==='jumi'?['rata','kuu','pinta']:[null])for(const sel of e==='dead'?[null,['X']]:[null]){const u=lentoU({m:m.id,h,r:[],end:e,d:1,T,mi:[],i,w:0,jp,sel,v:v&&{t:v[3],k:v[0]}},c);for(const o of[0,1])for(const x of puheO(u))M[o][x]=(M[o][x]||0)+1}}
return{uut:M,lj:LJKAIKKI(),puuttuu:[...new Set(MI.flatMap(m=>m.st.map(x=>x[0])))].filter(n=>!LJO[n])}`)();
if(process.argv[3]){const U=[...new Set([...Object.keys(r.uut[0]),...Object.keys(r.uut[1])])];console.log(U.length,'uutislausetta,',U.join('').length,'merkkiä; lennonjohto',r.lj.length,r.lj.join('').length,'ilman omaa:',r.puuttuu.join(', '));console.log(U.sort().join('\n'))}else console.log(JSON.stringify({uut:r.uut.map(m=>Object.keys(m).sort()),lj:r.lj}))
