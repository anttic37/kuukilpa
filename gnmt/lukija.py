from vaki import *
G=lambda k:VG[k]>.5
def ilme(auki,lev,mm=1.2):
    # auki: leuka alas mm, lev: suupielet sivulle mm
    B=Z['expression_basis'][200:350];sk=skin&HEAD
    up=G('upper_lip');lo=G('lower_lip');ch=G('chin_region')&sk;lt=G('lower_teeth_and_gums');ut=G('upper_teeth_and_gums');no=(G('nose_region')|G('forehead_region')|G('left_zygomatic_region')|G('right_zygomatic_region'))&sk
    L=up|lo;x=np.abs(T0[:,0]);xm=x[L].max();cr=L&(x>xm-.006);W=ss(xm,xm*.25,x)
    A=[];b=[]
    def tav(m,ax,t,w):
        i=np.where(m)[0]
        if len(i): w=w*np.sqrt(300/len(i));A.append(B[:,i,ax].T*1e3*w);b.append((np.broadcast_to(t,(len(v0_),))[i])*w)
    v0_=T0;tav(up&~cr,1,auki*.12*W,1);tav(lo&~cr,1,-auki*(.25+.75*W),1.2);tav(cr,1,mm-auki*.18,1);tav(cr,0,np.sign(T0[:,0])*lev,1);tav(ch,1,-auki*.8,.8);tav(lt,1,-auki*.8,1);tav(ut,1,0,1);tav(no,1,0,1.2);tav(no,0,0,1)
    if lev<0: tav(L&~cr,2,-lev*.7,.8);tav(L&~cr,0,np.sign(T0[:,0])*x/xm*lev,.8)
    A=np.concatenate(A);b=np.concatenate(b);return np.linalg.solve(A.T@A+2.*np.eye(150),A.T@b).astype(np.float32)
SUUT=[(0,.6),(2.5,1),(5.5,1),(9,.5),(4,3.5),(4.5,-5)]
def suusisus(sc,v):
    for n,k,c,ro in(('hampaat','teeth',[214,205,186,255],.28),('ikenet','gums',[120,52,48,255],.4),('kieli','tongue',[140,66,62,255],.45),('nielu','mouth_sock',[48,14,14,255],.6)):
        t=TRI[G(k)[TRI].all(1)]
        if len(t): put(sc,n,v,np.concatenate([t,t[:,::-1]]) if k=='mouth_sock' else t,np.zeros((len(t)*(2 if k=='mouth_sock' else 1),3,2)),trimesh.visual.material.PBRMaterial(baseColorFactor=c,metallicFactor=0,roughnessFactor=ro,name='gnm_'+n))
def lukija(id,seed,o,P,vain=None):
    import vaki,paa
    tee_mies(id,seed,o,P)
    over={61:o.get('paino',.3),62:o.get('suku',-1.3)};I=ident(seed,.35,o.get('face',.75),.3,over)
    ref=None
    for j,(a,l) in enumerate(SUUT+[(0,.6)]):
        E=np.zeros(383,np.float32);E[:200]+=luomi(8.5 if j==6 else o.get('luomi',1.6));E[200:350]+=ilme(a,l);v=np.array(g(identity=I,expression=E,rotations=P))
        if ref is None: ref=np.array(g(identity=I,expression=E,rotations=P))[:,1].min()
        v[:,1]-=ref;hy=Z['template_joint_positions'][JN.index('neck')][1]
        nk=v[(VG['chin_region']>.5)][:,1].min()-.12
        sc,_,_,_=tee(seed,None,dict(o,v=v,nimi='p_'+id,rajaa=lambda vv,tt:vv[tt].mean(1)[:,1]>nk));suusisus(sc,v);sc.export(f'/home/claude/testi/luk/{id}_{j}.glb')
    print(id,'ok',flush=True)
A=dict(left_arm=[-16,0,-47],left_elbow=[-74,30,0],right_arm=[-16,0,47],right_elbow=[-74,-30,0])
M2={'v_lus':(19+30,dict(hiha=1.9,silma=(.26,.33,.36),tukka=(.30,.19,.11),ika=.6,parta=.25,paino=.1,pit=.014,suu=1.6,luomi=.2,kp=1.35,face=.9),poosi(dict(A,head=[3,-3,0]),(.5,.5))),
'v_lsu':(57,dict(hiha=1.9,silma=(.20,.24,.18),tukka=(.26,.25,.245),ika=1.2,parta=.4,paino=.7,luomi=.6,kp=1.7,kalju=1,face=1.0,iho=(.78,.57,.46),pit=.012,suu=.4),poosi(dict(A,head=[3,-3,0]),(.5,.5)))}
if __name__=='__main__':
    import os;os.makedirs('/home/claude/testi/luk',exist_ok=True)
    for k in(sys.argv[1:] or M2): lukija(k,*M2[k])
