// Uutisten testit: pelaa satoja pelejä ja tarkistaa jokaisen kierroksen lähetyksen lokia vasten
const fs=require('fs'),src=fs.readFileSync('index.html','utf8').split('/*ENGINE*/')[1].split('/*UI*/')[0];
// lentojen kuva tulee 3D-otoksista (katso.js: otosmaar), muut ovat tiedostoja kansiossa tv/
const ks=fs.readFileSync('katso.js','utf8'),otosmaar=new Function(ks.match(/const RKM = [^\n]*\n/)[0]+ks.match(/const LUOT = [^\n]*\n/)[0]+ks.match(/const otosmaar = [^\n]*\n/)[0]+'return otosmaar')(),tied=new Set(fs.readdirSync('tv').map(f=>f.replace('.jpg',''))),kuvat={has:k0=>{const[k,v,s,u]=k0.split('!');if(v&&!(/^(alusta|putoaa|kallistuu|rajahtaa|sammui|sammuu|pyorii|vuoto|hiljaa|rajahdys|torma|kaatuu|keikka|kuumenee|nojaa|eilahde|karkaa|nokka|eisyty|tipahtaa|vino|nauha|sotku|eiaukea|eilukitu|ohi|happi|irti|kompastuu|pimea|irtoaa)$/.test(v)&&+s>0&&+u>0&&+u<1))return false;return /^(luk|suu|silm|logo|bg|m)_/.test(k)?tied.has(k[0]==='m'?k.slice(0,-1):k):!!otosmaar(k)}};
const out=new Function('kuvat',src+`
let N=0,V={},nah={},pit=0,pitO=0,ker=0,maxO='',kpuut=new Set();const vk=(m,x)=>{V[m]=(V[m]||0)+1;nah['!'+m]=x};
const tark=(c)=>{const J=uutiset(c);N++;pit=Math.max(pit,J.length);
 if(J[0].k!=='alku')vk('ei alkua');if(S.t&&J[J.length-1].k!=='kilpa')vk('ei kilpatilannetta');
 for(const q of J){for(const s of[q.ots,q.txt,q.leima])if(typeof s!=='string'||/undefined|NaN|\\bnull\\b|\\{x\\}|  /.test(s))vk('rikkinäinen teksti',q);if(!q.ots||!q.txt)vk('tyhjä teksti',q);if(q.ots.length>pitO){pitO=q.ots.length;maxO=q.ots}for(const k of q.kuvat)if(!kuvat.has(k))kpuut.add(k);if(q.end)nah[q.m+' '+q.end]=(nah[q.m+' '+q.end]||0)+1}
 // jokainen tuore laukaisu näkyy kerran, eikä mitään muuta
 const lop=S.ph==='loppu',odot=S.log.filter(([t,i])=>!(S.jat&&t<=S.jat)&&t===(lop||i===0&&c===1?S.t:S.t-1)).map(([t,i,m,e])=>i+m+e).sort().join(),on=J.filter(q=>q.end).map(q=>q.c+q.m+q.end).sort().join();if(odot!==on)vk('laukaisu puuttuu tai on ylimääräinen',[odot,on,c,S.t]);
 for(const q of J)if(q.end==='ok'&&q.leima==='Ensimmäisenä'&&!S.log.some(([t,i,m,e])=>i===q.c&&m===q.m&&e==='ok'))vk('väärä ensimmäinen',q);
 for(const q of J)if(q.k==='suru'&&(q.kuvat.length||!/Liput/.test(q.txt)))vk('suru väärin',q);
 const k=J.find(q=>q.k==='kilpa');if(k&&k.rivit.some((r,j)=>{const A=S.jat?TJ:T;return r[1]!==!!S.p[0].done[A[j]]||r[2]!==!!S.p[1].done[A[j]]}))vk('kilpataulu väärin')};
for(let g=0;g<250;g++){newGame({kaveri:true});if(!S.tv)vk('tv ei päällä');for(let r=0;r<2;r++){while(S.ph!=='loppu'){tark(S.c);S.tv=0;ai();endTurn();if(!S.tv)vk('tv ei päällä vuoron alussa')}tark(0);tark(1);if(r||S.win==null)break;jatko()}}
return{lähetyksiä:N,virheet:V,esim:Object.fromEntries(Object.entries(nah).filter(([k])=>k[0]==='!')),puuttuvatKuvat:[...kpuut],osiaEnintään:pit,pisinOtsikko:maxO,yhdistelmiä:Object.keys(nah).filter(k=>k[0]!=='!').length,puuttuu:MI.flatMap(m=>['ok',...(m.crew?['safe','dead']:['lost'])].map(e=>m.id+' '+e)).filter(k=>!nah[k]).join(', ')}`)(kuvat);
console.log(out);process.exit(Object.keys(out.virheet).length||out.puuttuvatKuvat.length?1:0)
