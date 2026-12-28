(()=>{const M=window.__M={gl:[],raf:0,rafF:{},lis:0,long:[],au:0};
const nimi=c=>c.closest?.('#hg')?'hangaari':c.closest?.('#ks')?'keskus':c.closest?.('#kk,#vs')?'katso':(c.parentNode?.id||c.parentNode?.className||'irti');
const gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){const g=gc.call(this,t,o);if(g&&/webgl/.test(t)&&!g.__m){g.__m=1;const m={c:this,g,tex:new Map(),buf:new Map(),rb:new Map(),fb:new Set(),pr:new Set(),dr:0,lk:0};M.gl.push(m);
 const w=(n,f)=>{const a=g[n].bind(g);g[n]=(...x)=>{const r=a(...x);f(x,r);return r}};let bT={},au=0,bB={},bR=null;
 w('createTexture',(x,r)=>m.tex.set(r,{b:0,s:new Error().stack}));w('deleteTexture',x=>m.tex.delete(x[0]));w('activeTexture',x=>au=x[0]);w('bindTexture',x=>bT[au+'/'+x[0]]=x[1]);
 const tb=(t,b)=>{const k=t>=34069&&t<=34074?34067:t,q=m.tex.get(bT[au+'/'+k]);if(q)q.b+=b};
 w('texImage2D',x=>{if(x.length>6)tb(x[0],x[3]*x[4]*(x[7]===5131?8:x[7]===5126?16:4)*(x[1]?1:1));else{const s=x[5];tb(x[0],(s?.width||0)*(s?.height||0)*4)}});if(g.texStorage2D){w('texStorage2D',x=>{const k={34842:8,34836:16,35056:4}[x[2]]||4;tb(x[0],x[3]*x[4]*k*(x[1]>1?1.33:1)*(x[0]===34067?6:1))});w('texImage3D',x=>tb(x[0],x[3]*x[4]*x[5]*4));w('texStorage3D',x=>tb(x[0],x[3]*x[4]*x[5]*4))}
 w('createBuffer',(x,r)=>m.buf.set(r,{b:0,s:''}));w('deleteBuffer',x=>m.buf.delete(x[0]));w('bindBuffer',x=>bB[x[0]]=x[1]);w('bufferData',x=>{const q=m.buf.get(bB[x[0]]);if(q)q.b=typeof x[1]==='number'?x[1]:x[1]?.byteLength||0});
 w('createRenderbuffer',(x,r)=>m.rb.set(r,0));w('deleteRenderbuffer',x=>m.rb.delete(x[0]));w('bindRenderbuffer',x=>bR=x[1]);w('renderbufferStorage',x=>m.rb.set(bR,x[2]*x[3]*4));if(g.renderbufferStorageMultisample)w('renderbufferStorageMultisample',x=>m.rb.set(bR,x[1]*x[3]*x[4]*4));
 w('createFramebuffer',(x,r)=>m.fb.add(r));w('deleteFramebuffer',x=>m.fb.delete(x[0]));w('createProgram',(x,r)=>m.pr.add(r));w('deleteProgram',x=>m.pr.delete(x[0]));w('drawElements',()=>m.dr++);w('drawArrays',()=>m.dr++);w('linkProgram',()=>m.lk++)}return g};
const ra=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>ra(t=>{const k=(f.name||'anon')+'|'+String(f).slice(0,50);const a=performance.now();f(t);const q=M.rafF[k]??=[0,0];q[0]++;q[1]+=performance.now()-a});
new PerformanceObserver(l=>l.getEntries().forEach(e=>M.long.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({entryTypes:['longtask']});
for(const K of['OscillatorNode','AudioBufferSourceNode']){const P=window[K]?.prototype;if(!P)continue;const s=AudioScheduledSourceNode.prototype}
const AS=AudioScheduledSourceNode.prototype,st=AS.start;AS.start=function(...a){M.au++;this.addEventListener('ended',()=>M.au--);return st.apply(this,a)};
M.lue=()=>({gl:Object.fromEntries(M.gl.map((m,i)=>{const s=x=>[...x.values()].reduce((a,q)=>a+(q.b??q),0)/1048576;return[i+nimi(m.c),{tex:m.tex.size,MB:Math.round(s(m.tex)+s(m.buf)+s(m.rb)),buf:m.buf.size,rb:m.rb.size,pr:m.pr.size,lost:m.g.isContextLost()}]})),au:M.au});
M.nolla=()=>{M.rafF={};M.long=[];M.gl.forEach(m=>{m.dr=0;m.lk=0})};
M.raf_=()=>Object.entries(M.rafF).map(([k,v])=>k.slice(0,46)+' '+v[0]+'x '+Math.round(v[1])+'ms');
})();
