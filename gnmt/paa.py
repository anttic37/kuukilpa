# GNM-pää: iho-, silmä- ja hiustekstuurit, vienti glb:ksi
from lib import *
import trimesh, io
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
T0=g()                                  # neutraali muoto, maskit lasketaan tässä
TRI=np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]]);TUV=np.concatenate([UV[:,[0,1,2]],UV[:,[0,2,3]]])
skin=VG['skin_exterior']>.5;HEAD=VG['head']>.5
EY=T0[VG['pupils']>.5];EL=T0[(VG['pupils']>.5)&(VG['left']>.5)].mean(0)
def raster(tris,uvs,N):
    ID=np.full((N,N),-1,np.int32);W=np.zeros((N,N,3),np.float32);P=uvs.copy();P[...,0]*=N;P[...,1]=(1-P[...,1])*N
    lo=np.floor(P.min(1)-1).astype(int).clip(0,N-1);hi=np.ceil(P.max(1)+1).astype(int).clip(0,N)
    for t in range(len(tris)):
        a,b,c=P[t];d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        x,y=np.meshgrid(np.arange(lo[t,0],hi[t,0])+.5,np.arange(lo[t,1],hi[t,1])+.5)
        w1=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d;w2=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d;w0=1-w1-w2
        e=.8/np.sqrt(abs(d)+1);m=(w0>=-e)&(w1>=-e)&(w2>=-e);s=ID[lo[t,1]:hi[t,1],lo[t,0]:hi[t,0]];inn=(w0>=0)&(w1>=0)&(w2>=0);m=m&((s<0)|inn)
        s[m]=t;W[lo[t,1]:hi[t,1],lo[t,0]:hi[t,0]][m]=np.stack([w0,w1,w2],-1)[m]
    return ID,W
_r=np.random.default_rng(3);PERM=_r.random((64,64,64)).astype(np.float32)
def noise(p):
    i=np.floor(p).astype(int);f=p-i;f=f*f*(3-2*f);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): r=r+PERM[(i[...,0]+a)%64,(i[...,1]+b)%64,(i[...,2]+c)%64]*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
    return r*2-1
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def cavity(v,tris):
    n=trimesh.Trimesh(v,tris,process=False).vertex_normals;s=np.zeros_like(v);c=np.zeros(len(v))
    for a,b in((0,1),(1,2),(2,0)): np.add.at(s,tris[:,a],v[tris[:,b]]);np.add.at(s,tris[:,b],v[tris[:,a]]);np.add.at(c,tris[:,a],1);np.add.at(c,tris[:,b],1)
    d=s/np.maximum(c,1)[:,None]-v;return (d*n).sum(1)
SK=(skin[TRI].all(1))&HEAD[TRI].all(1);HT=TRI[SK];HU=TUV[SK]*[2,2]-[0,1]      # pään uv neljänneksestä koko kuvaan
def hairD(p,o):  # hiusraja: >0 hiusten puolella, metreinä (neutraali pää)
    q=p-np.array([0,EL[1],0]);x=np.abs(q[...,0]);y=q[...,1];z=q[...,2]
    front=y-(.066+.010*np.cos(x*55)-.35*np.maximum(x-.045,0))-o.get('kalju',0)*np.exp(-(x-.035)**2/3e-4)*.022
    side=.052-z+np.clip((y-.02)*.45,-.02,.03)                         # ohimo
    low=y-(-.036-.02*ss(.01,-.07,z))                                  # niska ja korvan taus
    ear=np.sqrt(((y+.012)/.04)**2+((z-.012)/.026)**2)-1               # korvan ympärys
    d=np.minimum(np.where(y>.045,np.maximum(front,side*.8),side),low);return np.where(x>.055,np.minimum(d,np.where(y<.03,ear*.028,1)),d)
def hairN(p,o):  # hiussuortuvat: taakse kammattu
    yc=EL[1]+.02;ph=np.arctan2(p[...,0]+.02*o.get('jakaus',1)*0,p[...,1]-yc);al=p[...,2]*1.0-p[...,1]*.35
    w=ph+.12*noise(np.stack([ph*3,al*14,ph*0],-1))
    return .55*noise(np.stack([w*46,al*16,w*0+3],-1))+.45*noise(np.stack([w*120,al*22,w*0+9],-1)),noise(np.stack([w*16,al*11,w*0+5],-1))
EB=Z['expression_basis'][:200]
def luomi(mm):   # ilmekertoimet, jotka laskevat yläluomea mm millimetriä
    ex=cKDTree(T0[VG['eye_exteriors']>.5]);k=np.where(skin&(np.abs(np.abs(T0[:,0])-EL[0])<.012)&(np.abs(T0[:,1]-EL[1])<.011)&(T0[:,2]>EL[2]-.012))[0];d,_=ex.query(T0[k]);k=k[d<.0013];up=T0[k,1]>EL[1]+.001
    A=[];b=[]
    for w,ax in((1,1),(.6,0)):
        A.append(EB[:,k,ax].T*w*1e3);b.append(np.where(up,-mm,.12*mm)*w if ax==1 else np.zeros(len(k)))
    A=np.concatenate(A);b=np.concatenate(b);x=np.linalg.solve(A.T@A+3.*np.eye(200),A.T@b);return x.astype(np.float32)
def suu(mm,av=0):   # suupielet ylös mm, huulet raolleen av
    B=Z['expression_basis'][200:350];L=(VG['upper_lip']+VG['lower_lip'])>.5;i=np.where(L)[0];x=np.abs(T0[i,0]);cr=x>x.max()-.006;up=VG['upper_lip'][i]>.5;ty=np.where(cr,mm,np.where(up,av*.4,-av*.6));tx=np.where(cr,np.sign(T0[i,0])*mm*.7,0)
    A=np.concatenate([B[:,i,1].T*1e3,B[:,i,0].T*.7e3]);b=np.concatenate([ty,tx*.7]);return np.linalg.solve(A.T@A+6.*np.eye(150),A.T@b).astype(np.float32)
def tee(seed,out,o):
    r=np.random.default_rng(seed+100);over={61:o.get('paino',.3),62:o.get('suku',-1.3)};over.update(o.get('over',{}))
    I=ident(seed,.35,o.get('face',.75),.35,over);E=np.zeros(383,np.float32)
    er=np.random.default_rng(o.get('ilme',seed));n=er.standard_normal(383)*o.get('ie',.0);E[:]=n;E[:200]+=luomi(o.get('luomi',2.2));E[200:350]+=suu(o.get('suu',1.2),o.get('auki',0))
    v=o['v'] if 'v' in o else g(identity=I,expression=E)
    N=o.get('N',1024);ID,W=raster(HT,HU,N);ok=ID>=0;tv=HT[np.maximum(ID,0)]
    IP=lambda a:np.einsum('ijk,ijk...->ij...',W,a[tv]).astype(np.float32)
    p=IP(T0);q=p-EL*[0,1,0];x=np.abs(q[...,0]);y=q[...,1];z=q[...,2]
    cav=IP(gaussian_cav(v));tone=np.array(o.get('iho',(.80,.585,.475)),np.float32);C=np.ones((N,N,3),np.float32)*tone
    G=lambda k:IP(VG[k].astype(np.float32))
    n1=noise(p*60);n2=noise(p*180+7);n3=noise(p*700+3);n4=noise(p*1900+1)
    red=.55*np.exp(-((x-.045)**2+(y+.035)**2)/5e-4)+.6*np.exp(-((x)**2+(y+.036)**2)/3.2e-4)+.45*G('ears')+.25*G('chin_region');red=red*(1+.4*n1)
    dark=o.get('tumma',0);C*=1+red[...,None]*np.array([.06,-.13,-.12])*(1-.5*dark)
    C*=1+(np.exp(-((x-.03)**2/2.5e-4+(y+.012)**2/6e-5))*np.array([[-.10]])[...,0])[...,None]*np.array([.9,1.15,.8])   # silmänaluset
    C*=1+(n1*.028+n2*.022+n3*.022)[...,None]*np.array([.7,1.1,1.1])
    fr=ss(.62,.8,noise(p*420+11))*o.get('pisamat',.25);C*=1-fr[...,None]*np.array([.10,.17,.2])
    # parransänki
    bd=ss(-.030,-.046,y+.10*np.maximum(x-.035,0)*-1)*ss(-.012,.02,z+ .1*x)*ss(-.125,-.108,y)*(1-ss(.0085,.004,np.hypot(x-.0,(y+.047)*0+9)));sp=.62+.38*ss(-.1,.5,n4+.4*n3)
    lip=np.clip(G('upper_lip')+G('lower_lip'),0,1);bd=bd*(1-ss(.1,.6,lip))*o.get('parta',.5);C=C*(1-bd[...,None]*sp[...,None]*np.array([.36,.30,.24]))
    lc=np.array(o.get('huuli',(.62,.34,.31)));L=ss(.35,.9,lip)*o.get('hv',.62)*(1+.12*noise(np.stack([p[...,0]*1500,p[...,1]*120,p[...,2]*0],-1)));C=C*(1-L[...,None])+lc*L[...,None]
    # ontelot ja vuosien jäljet
    k=np.clip(cav*o.get('ck',900),0,1);C*=1-k[...,None]*np.array([.22,.36,.38])
    fold=np.zeros_like(y)
    if o.get('ika',.4)>0:
        a=o.get('ika',.4);w=y+.0025*noise(np.stack([p[...,0]*45,p[...,1]*30,p[...,2]*0],-1));fold=a*ss(.034,.046,y)*ss(.072,.058,y)*ss(.05,.03,x)*np.maximum(0,np.cos(w*2*np.pi/.0098))**8*(.5+.5*noise(np.stack([p[...,0]*40,w*200,x*0],-1)))
        ang=np.arctan2(y+.002,x-.040);rr=np.hypot(y+.002,x-.040);fold+=a*.8*ss(.006,.011,rr)*ss(.024,.014,rr)*ss(.9,.3,np.abs(ang))*np.maximum(0,np.cos(ang*13+rr*60))**6
        C*=1-(fold*.13)[...,None]
    # kulmakarvat
    bx=(x-.031)/.0235;by=y-(.0178+.0036*(1-bx**2)-.0026*bx+o.get('kulma',0)+.0007*noise(np.stack([x*300,x*0+1,x*0],-1)));th=.0050*(1-.55*ss(.1,1.1,bx))*o.get('kp',1);dn=ss(1.15,.7,np.abs(bx))*ss(th,th*.25,np.abs(by))*ss(.05,.075,z)
    an=.25+1.15*ss(-.2,-1,bx);u=x*np.cos(an)+y*np.sin(an);t=-x*np.sin(an)+y*np.cos(an);hs=noise(np.stack([u*160,t*2100,u*0+2],-1))+.35*noise(np.stack([u*90,t*900,u*0+4],-1))
    HC=np.array(o.get('tukka',(.16,.11,.08)),np.float32);bm=np.clip(dn*1.1*(.35+.65*ss(-.6,.4,hs+(dn-.6)*1.3)),0,1)*ss(-1.1,-.6,bx)**.6*o.get('kv',.95);C=C*(1-bm[...,None])+(HC*.9)*bm[...,None]
    # ripsien juuri: etäisyys silmäaukon reunaan
    ex=T0[(VG['eye_exteriors']>.5)];d,_=cKDTree(ex).query(p.reshape(-1,3));d=d.reshape(N,N);ey=np.hypot(x-EL[0],y);lm=ss(.0019,.0005,d)*ss(.030,.02,ey);up=ss(-.004,.001,y);LM=lm*(.25+.65*up);C=C*(1-LM[...,None])+np.array([.10,.065,.055])*LM[...,None]
    # hiukset
    hd=hairD(p,o);hn,hc=hairN(p,o);H=ss(-.004,.006,hd+.0035*hn+.002*n3)*(1 if o.get('hius',1) else 0);hcol=HC*(1+.55*hn+.2*hc)[...,None];C=C*(1-H[...,None])+hcol*H[...,None]
    # korkeus normaalikarttaa varten
    ht=(1-H)*(.10*n4+.10*n3+.05*n2-1.0*fold+.35*bm*hs-.12*L*0)+H*(1.4*hn);ht=gaussian_filter(ht,.6);gx=np.gradient(ht,axis=1);gy=np.gradient(ht,axis=0);kn=1.25;nm=np.stack([-gx*kn,gy*kn,np.ones_like(gx)],-1);nm/=np.linalg.norm(nm,axis=-1,keepdims=True)
    rough=np.clip(.56-.10*np.exp(-(x**2)/2e-4)*ss(-.05,.06,y)-.16*L+.1*bd+H*(.68-.56),.3,.8)
    fill(C,ok);fill(nm,ok);C=np.clip(C,0,1)
    im=lambda a,f,**k:Image.open(io.BytesIO(enc(a,f,**k)))
    C=C*np.array([.89,.85,.83])
    tex=im((C*255).astype(np.uint8),'JPEG',quality=86);nt=im(((nm*.5+.5)*255).astype(np.uint8),'JPEG',quality=88);rt=np.zeros((N//2,N//2,3),np.uint8);rt[...,1]=(np.asarray(Image.fromarray((rough*255).astype(np.uint8)).resize((N//2,N//2))));rt=im(rt,'JPEG',quality=80)
    if 'sovita' in o: v=o['sovita'](v)
    sc=trimesh.Scene(base_frame=o.get('nimi','world'));vv=v.copy()
    if o.get('hius',1):   # hiusten paksuus
        pn=trimesh.Trimesh(v,HT,process=False).vertex_normals;h=hairD(T0,o);a,b=hairN(T0,o);yy=T0[:,1]-EL[1];pk=o.get('pit',.016)*(.38+.62*ss(.02,.085,yy));vv=v+pn*(ss(-.002,.022,h)*pk*(1+.28*b)*HEAD)[:,None]
    keep=o.get('rajaa');put(sc,'iho',vv,HT,HU,trimesh.visual.material.PBRMaterial(baseColorTexture=tex,normalTexture=nt,metallicRoughnessTexture=rt,metallicFactor=0,roughnessFactor=1,name='gnm_iho'),keep)
    silmat(sc,v,o,r);ripset(sc,v,o)
    if out: sc.export(out)
    return sc,v,I,E
def enc(a,f,**k): b=io.BytesIO();Image.fromarray(a).save(b,f,**k);return b.getvalue()
def fill(a,ok):
    from scipy.ndimage import distance_transform_edt as D
    i=D(~ok,return_distances=False,return_indices=True);a[:]=a[tuple(i)]
def gaussian_cav(v):
    c=cavity(v,TRI)
    for _ in range(1):
        s=np.zeros(len(v));k=np.zeros(len(v))
        for a,b in((0,1),(1,2),(2,0)): np.add.at(s,TRI[:,a],c[TRI[:,b]]);np.add.at(s,TRI[:,b],c[TRI[:,a]]);np.add.at(k,TRI[:,a],1);np.add.at(k,TRI[:,b],1)
        c=.5*c+.5*s/np.maximum(k,1)
    return c
def put(sc,name,v,tris,uv,mat,keep=None):
    if keep is not None: m=keep(v,tris);tris=tris[m];uv=uv[m]
    nr=trimesh.Trimesh(v,tris,process=False).vertex_normals
    key=np.concatenate([tris.reshape(-1,1),np.round(uv.reshape(-1,2)*8192)],1).astype(np.int64);_,i,j=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=tris.reshape(-1)[i];uu=uv.reshape(-1,2)[i]
    m=trimesh.Trimesh(v[vi],j.reshape(-1,3),vertex_normals=nr[vi],process=False);m.visual=trimesh.visual.TextureVisuals(uv=uu,material=mat);sc.add_geometry(m,geom_name=name,node_name=name)
def silmat(sc,v,o,r):
    ie=(VG['eye_interiors']>.5)
    for s in('left','right'):
        k=ie&(VG[s+'_eye']>.5);t=TRI[k[TRI].all(1)];c=v[k].mean(0);pu=v[(VG['pupils']>.5)&k].mean(0);ax=pu-c;ax/=np.linalg.norm(ax);R=np.linalg.norm(v[k]-c,axis=1).max()
        ir=v[(VG['irises']>.5)&k];rad=np.linalg.norm(np.cross(ir-c,ax),axis=1).max()
        # tasoprojektio katsesuunnassa
        a=np.cross([0,1,0],ax);a/=np.linalg.norm(a);b=np.cross(ax,a);uv=np.stack([(v-c)@a,(v-c)@b],-1)/(R*2.1)+.5
        N=256;yy,xx=np.mgrid[0:N,0:N];X=((xx+.5)/N-.5)*R*2.1;Y=(.5-(yy+.5)/N)*R*2.1;rr=np.hypot(X,Y);an=np.arctan2(Y,X);C=np.ones((N,N,3))*np.array([.74,.69,.655]);C*=1-(ss(.5,1,rr/R)*.22)[...,None]*np.array([.4,1,1])
        f=noise(np.stack([an*14,rr*900,an*0],-1))*.5+noise(np.stack([an*30,rr*300,an*0+3],-1))*.5;IC=np.array(o.get('silma',(.24,.32,.36)))*.62;u=rr/rad;col=IC*(1+.55*f)[...,None]*(1+.35*ss(.75,.4,u))[...,None];col=col*(1-ss(.8,1,u)[...,None]*.85);m=ss(1.04,.94,u)[...,None];C=C*(1-m)+col*m;C*=(1-ss(.40,.34,u)*.97)[...,None]
        put(sc,'silma_'+s,v,t,uv[t],trimesh.visual.material.PBRMaterial(baseColorTexture=Image.fromarray((np.clip(C,0,1)*255).astype(np.uint8)),metallicFactor=0,roughnessFactor=.35,name='gnm_silma'))
    k=VG['eye_exteriors']>.5;t=TRI[k[TRI].all(1)];put(sc,'sarveis',v,t,np.zeros((len(t),3,2)),trimesh.visual.material.PBRMaterial(baseColorFactor=[255,255,255,26],alphaMode='BLEND',metallicFactor=0,roughnessFactor=.03,name='gnm_kiilto'))
def ripset(sc,v,o):   # ohuet kiilat luomen reunasta
    ex=cKDTree(v[VG['eye_exteriors']>.5]);V=[];F=[];r=np.random.default_rng(1)
    for s in(1,-1):
        c=v[(VG['pupils']>.5)&(VG['left' if s>0 else 'right']>.5)].mean(0);k=np.where(skin&(np.abs(v[:,0]-c[0])<.019)&(np.abs(v[:,1]-c[1])<.012)&(v[:,2]>c[2]-.014))[0];d,_=ex.query(v[k]);
        for up in(1,0):
            B=[]
            for a in np.linspace(-.0145,.0145,60):
                j=k[(np.abs(v[k,0]-c[0]-a)<.0011)&(d<.0016)&((v[k,1]>c[1]+.0005) if up else (v[k,1]<c[1]-.0015))]
                if len(j): e=j[np.argmax(v[j,2])];B.append([c[0]+a,v[e,1],v[e,2]])
            if len(B)<12: continue
            B=np.array(B);B[:,1]=gaussian_filter(B[:,1],2);B[:,2]=gaussian_filter(B[:,2],2);n=70 if up else 40;L=(.0052 if up else .0026)*o.get('rl',.8)
            for i in range(n):
                t=(i+.5)/n*(len(B)-1);j=int(t);b=B[j]+(B[min(j+1,len(B)-1)]-B[j])*(t-j);a=(i/n-.5)*2;w=np.array([.00009,0,0]);q0=b;dr=np.array([a*.55+r.normal()*.12,(.35 if up else -.35),.85]);dr/=np.linalg.norm(dr);l=L*(1-.35*a*a)*(.8+.4*r.random());m1=b+dr*l*.55+np.array([0,.0 if up else 0,0]);m2=b+dr*l+np.array([0,(.0022 if up else -.0008)*o.get('rl',.8),-.0005]);h=len(V);V+= [q0-w,q0+w,m1-w*.7,m1+w*.7,m2];F+=[[h,h+1,h+2],[h+1,h+3,h+2],[h+2,h+3,h+4]]
    if V:
        F=np.array(F);F=np.concatenate([F,F[:,::-1]]);m=trimesh.Trimesh(np.array(V),F,process=False);m.visual=trimesh.visual.TextureVisuals(uv=np.zeros((len(V),2)),material=trimesh.visual.material.PBRMaterial(baseColorFactor=[22,15,13,255],metallicFactor=0,roughnessFactor=.7,name='gnm_ripsi'));sc.add_geometry(m,geom_name='ripset',node_name='ripset')
if __name__=='__main__':
    import time;t=time.time();tee(int(sys.argv[1]),'/home/claude/testi/gn.glb',eval(sys.argv[2]) if len(sys.argv)>2 else {});print(time.time()-t)
