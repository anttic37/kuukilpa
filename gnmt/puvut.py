from paa import *
HC=np.array([0,1.665,.012])
def ell(p,c,r): c=np.array(c);r=np.array(r);q=p-c;a=np.linalg.norm(q/r,axis=1);b=np.linalg.norm(q/(r*r),axis=1);return a*(a-1)/np.maximum(b,1e-9)
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def capH(p): q=p-HC;return smin(ell(q,(0,.036,-.012),(.083,.097,.103)),ell(q,(0,-.03,0),(.074,.085,.066)),.04)
def opn(p): q=p-HC;y=q[:,1]+.012;return np.hypot(q[:,0]/.058,y/np.where(y>0,.072,.098))-1
def sov(v):
    c=(v[(VG['eyes']>.5)]).mean(0);v=v+(HC+[0,.0085,.0725]-[0,c[1],c[2]]);v[:,0]-=c[0]
    sk=skin|(VG['mouth_sock']>.5)
    for _ in range(10):
        d=capH(v)+.0042;w=sk&(d>0)&((opn(v)>.0)|(v[:,2]<HC[2]+.02))&(v[:,1]>HC[1]-.11)
        if not w.any(): break
        e=1e-3;gd=np.stack([capH(v+np.eye(3)[i]*e)-capH(v-np.eye(3)[i]*e) for i in range(3)],-1);gd/=np.maximum(np.linalg.norm(gd,axis=1,keepdims=True),1e-9);k=np.clip((opn(v)+.0)/.12,0,1);k=np.where(v[:,2]<HC[2]+.02,1,k);v=np.where(w[:,None],v-gd*(d*np.maximum(k,.0))[:,None],v)
    return v
def raj(v,t):
    c=v[t].mean(1);vis=(opn(c)<.32)&(c[:,2]>HC[2]-.005);kaula=(c[:,1]<HC[1]-.085)&(c[:,1]>HC[1]-.165);return vis|kaula
H={'mercury':(13,dict(silma=(.24,.32,.36),tukka=(.17,.12,.08),ika=.5)),
'gemini':(9,dict(silma=(.22,.27,.2),tukka=(.33,.22,.12),iho=(.82,.60,.49),pisamat=.6,ika=.35)),
'mh7':(27,dict(silma=(.16,.10,.06),tukka=(.05,.04,.035),iho=(.42,.28,.21),huuli=(.36,.20,.18),tumma=1,ika=.3,parta=.35)),
'kova':(19,dict(silma=(.28,.33,.35),tukka=(.42,.31,.18),ika=.3,parta=.3)),
'sk1':(3,dict(silma=(.22,.30,.36),tukka=(.20,.14,.09),suu=2.4,ika=.2,parta=.3)),
'berkut':(21,dict(silma=(.20,.15,.10),tukka=(.13,.10,.08),ika=.5,parta=.6)),
'jastreb':(23,dict(silma=(.25,.33,.38),tukka=(.24,.18,.12),ika=.45)),
'kretset':(30,dict(silma=(.18,.13,.08),tukka=(.10,.08,.07),ika=.6,parta=.65,iho=(.76,.55,.44))),
'orlan':(34,dict(silma=(.24,.31,.33),tukka=(.28,.22,.17),ika=.7,parta=.5)),
'sokol':(5,dict(suku=1.6,paino=-1.0,parta=0,ika=.12,silma=(.24,.31,.30),tukka=(.24,.15,.09),kp=.6,kv=.6,huuli=(.68,.31,.30),rl=1.3,suu=1.8,luomi=1.8))}
if __name__=='__main__':
    for k in (sys.argv[1:] or H):
        s,o=H[k];o=dict(o,hius=0,nimi='p_'+k,sovita=sov,rajaa=raj);out=f'/home/claude/testi/m/p_{k}.glb';tee(s,out,o);import os;print(k,os.path.getsize(out)>>10,flush=True)
