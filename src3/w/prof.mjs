import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {getBounds} from '@gltf-transform/functions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const mul=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);
async function pts(n){const d=await io.read(`d_${n}.glb`),o=[];for(const x of d.getRoot().listNodes()){const m=x.getMesh();if(!m)continue;const w=x.getWorldMatrix();for(const p of m.listPrimitives()){const a=p.getAttribute('POSITION');for(let i=0;i<a.getCount();i++)o.push([mul(w,a.getElement(i,[])),x.getName(),p.getMaterial().getName()])}}return [o,d]}
let [c]=await pts('csm');const bx={};for(const [p,,m] of c){const k=Math.floor(p[0]*2)/2;const r=Math.hypot(p[1]-.24,p[2]);const b=bx[k]??=[0,new Set()];b[0]=Math.max(b[0],r);b[1].add(m)}
Object.keys(bx).map(Number).sort((a,b)=>a-b).forEach(k=>console.log('csm',k,bx[k][0].toFixed(2),[...bx[k][1]].join(',')));
let [s]=await pts('sat');const by={};for(const [p,n] of s){const k=Math.floor(p[1]*5)/5;const r=Math.hypot(p[0]+.05,p[2]-.75);const b=by[k]??=[0,0];b[0]=Math.max(b[0],r);b[1]++}
console.log(Object.keys(by).map(Number).sort((a,b)=>a-b).map(k=>k.toFixed(1)+':'+by[k][0].toFixed(2)+'/'+by[k][1]).join(' '));
let [l,ld]=await pts('lm');const nn={};for(const [p,n,m] of l){const b=nn[n+'|'+m]??=[9,-9,0];b[0]=Math.min(b[0],p[1]);b[1]=Math.max(b[1],p[1]);b[2]=Math.max(b[2],Math.hypot(p[0],p[2]))}
console.log(Object.entries(nn).map(([k,b])=>k.replace(/SG.*/,'')+' '+b.map(v=>v.toFixed(1)).join('/')).join('; '));
