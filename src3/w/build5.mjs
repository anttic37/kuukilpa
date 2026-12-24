import {io,load,clip,move,thin,crease,fixdir,split,bake,mk} from './lib5.mjs';import {prune} from '@gltf-transform/functions';import fs from 'fs';
const O='/home/claude/testi/m/',I=.0254;
{const {emit,save}=mk();const f=p=>[p[1]*I,(p[2]+139)*I-2.1,(p[0]-30)*I];f.n=n=>[n[1],n[2],n[0]];
 const raw=[];for(const k of['std','dp','ds'])raw.push(...await load(k));
 /* kylkien kuvat olivat sekaisin ja vasemmasta kyljestä puuttui paloja: oikea kylki peilataan vasemmalle */
 const sm={};for(const t of raw)if(/^side (stb|prt)/.test(t.m.getName()))sm[t.m.getName().slice(5)]=t.m;const isS=t=>/^side (stb|prt)/.test(t.m?.getName()??''),cy=t=>t.v[0][1]+t.v[1][1]+t.v[2][1],inr=t=>t.v.every(v=>v[0]>-313&&v[0]<331),neg=raw.filter(t=>isS(t)&&cy(t)<0);
 const fix=raw.filter(t=>!(isS(t)&&cy(t)>0&&inr(t))).map(t=>isS(t)?{...t,m:cy(t)<0?sm.stb:sm.prt}:t);for(const t of neg)if(inr(t)){const v=t.v.map(q=>[q[0],-q[1]*1.012,q[2],q[3],-q[4],q[5],q[6],q[7]]);fix.push({...t,m:sm.prt,v:[v[0],v[2],v[1]]})}
 const T=split(crease(move(fixdir(fix),f),34),1.1);console.log('orb',T.length);bake([{T}],3);emit('orb','orb_',T,1);
 const g=p=>[p[2]*I,(p[0]+940)*I,(p[1]+23)*I];g.n=n=>[n[2],n[0],n[1]];const E=split(crease(move(fixdir(await load('et')),g),34),1.6);bake([{T:E}],2.5);emit('et','et_',E,1);
 const h=p=>[p[2]*I,(p[0]+890.6)*I,p[1]*I];h.n=n=>[n[2],n[0],n[1]];const S=split(crease(move(fixdir(await load('srb')),h),34),1.4);bake([{T:S}],2);emit('srb','srb_',S,1);
 await save(O+'sts.glb',1024)}
{const {emit,save}=mk();const s=.87,f=p=>[(p[1]-.26)*s,(9.39-p[0])*s,(p[2]+.02)*s];f.n=n=>[n[1],-n[0],n[2]];const A=await load('aso');const T=clip(A,0,2.12,false),b=split(crease(move(fixdir(clip(T,0,4.62,false)),f),30),.3),o=split(crease(move(fixdir(clip(T,0,4.62,true)),f),30),.3);bake([{T:b},{T:o}],.7);emit('soy_b','soy_',b,1);emit('soy_o','soy_',o,1);await save(O+'soy.glb',1024)}
for(const [src,out,keep] of [['models3','merc',['merc']],['models3','gemi',['gemi']],['models','lm',['lm_a','lm_d']]]){const d=await io.read(`/home/claude/v2/${src}.glb`);for(const n of d.getRoot().listScenes()[0].listChildren())if(!keep.includes(n.getName()))n.dispose();for(const m of d.getRoot().listMeshes())if(!m.listParents().some(p=>p.propertyType==='Node'))m.dispose();await d.transform(prune());await io.write(O+out+'.glb',d);console.log(out,fs.statSync(O+out+'.glb').size)}
