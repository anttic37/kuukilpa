from paa import *
import struct
def poosi(world,curl=(.25,.25),point=False):
    R=np.zeros((64,3),np.float32)
    for k,a in world.items(): R[JN.index(k)]=np.radians(a)
    B=np.array(g.world_aligned_to_bone_aligned_rotations(R))
    for i,j in enumerate(JN):
        for s,c in zip(('left_hand_','right_hand_'),curl):
            if j.startswith(s) and j[-1] in '123':
                if 'thumb' in j: B[i,1]+=c*.35;continue
                if point and s[0]=='r' and 'index' in j: continue
                B[i,1]+=c*(1 if j[-1]!='1' else .8)
    return B
IHOT={}
def kehoiho(tone,N=1024):
    if tone in IHOT: return IHOT[tone]
    B=skin[TRI].all(1)&~HEAD[TRI].all(1);ID,W=raster(TRI[B],TUV[B],N);ok=ID>=0;tv=TRI[B][np.maximum(ID,0)];IP=lambda a:np.einsum('ijk,ijk...->ij...',W,a[tv]);p=IP(T0);c=np.clip(IP(gaussian_cav(T0))*700,-1,1)
    C=np.ones((N,N,3))*np.array(tone)*np.array([.89,.85,.83])*np.array([.97,.93,.92]);n=noise(p*55)*.04+noise(p*260)*.03;C*=1+n[...,None]*np.array([.7,1.2,1.2]);C*=1-np.clip(c,0,1)[...,None]*np.array([.18,.30,.30]);C*=1+np.clip(-c,0,1)[...,None]*np.array([.04,-.09,-.08]);C*=1-(ss(.35,.8,noise(np.stack([p[...,0]*1100,p[...,1]*1100,p[...,2]*160],-1)))*ss(.30,.40,np.abs(p[...,0]))*ss(.53,.5,np.abs(p[...,0]))*.12)[...,None]
    fill(C,ok);IHOT[tone]=(Image.open(io.BytesIO(enc((np.clip(C,0,1)*255).astype(np.uint8),'JPEG',quality=84))),B);return IHOT[tone]
def tee_mies(id,seed,o,P):
    over={61:o.get('paino',.3),62:o.get('suku',-1.3)};I=ident(seed,.35,o.get('face',.75),.3,over);E=np.zeros(383,np.float32);E[:200]+=luomi(o.get('luomi',2.2));E[200:350]+=suu(o.get('suu',1.2),o.get('auki',0))
    v=np.array(g(identity=I,expression=E,rotations=P));r=g.joint_positions(identity=I,rotations=P) if hasattr(g,'joint_positions') else None
    jt=Z['joint_regressor']@v*0
    # nivelet: lasketaan painopisteiden avulla samasta skinnauksesta
    v0=np.array(g(identity=I,expression=E));J0=Z['template_joint_positions']+np.einsum('i,ijk->jk',I,Z['joint_identity_basis'])
    from scipy.spatial.transform import Rotation as RR
    rw=RR.from_rotvec(np.array(g.bone_aligned_to_world_aligned_rotations(P))).as_matrix();par=Z['joint_parent_indices'];J={};X_=[None]*64;R_=[None]*64
    for k in range(64):
        q=par[k];R_[k]=rw[k] if q<0 else R_[q]@rw[k];X_[k]=J0[k] if q<0 else X_[q]+R_[q]@(J0[k]-J0[q]);J[JN[k]]=(X_[k],R_[k])
    e=v[(VG['left_hand']>.5)].mean(0)-J['left_hand'][0];print('käsi',np.linalg.norm(e).round(3),end=' ')
    y0=v[:,1].min();v[:,1]-=y0
    for n in J: J[n]=(J[n][0]-[0,y0,0],J[n][1])
    sw=Z['skinning_weights'];grp=lambda pre:sum(sw[i] for i,n in enumerate(JN) if n.startswith(pre))
    # iho glb: pää ja kaula, käsivarret hihan alta
    arm=np.zeros(len(v))
    for s in('left','right'):
        a,b=J0[JN.index(s+'_arm')],J0[JN.index(s+'_elbow')];d=(b-a)/np.linalg.norm(b-a);on=(grp(s+'_arm')+grp(s+'_elbow')+grp(s+'_hand'))>.5;arm=np.maximum(arm,np.where(on,((v0-a)@d)/np.linalg.norm(b-a),-9)+0)
    cut=o['hiha']-.10
    tex,B=kehoiho(tuple(o.get('iho',(.80,.585,.475))));t=TRI[B];uv=TUV[B];ka=(arm[t]>cut).all(1)
    out=f'/home/claude/testi/m/p_{id}.glb';hy=J['neck'][0][1]-.035
    sc,_,_,_=tee(seed,None,dict(o,v=v,nimi='p_'+id,rajaa=lambda vv,tt:vv[tt].mean(1)[:,1]>hy))
    if ka.any(): put(sc,'kadet',v,t[ka],uv[ka],trimesh.visual.material.PBRMaterial(baseColorTexture=tex,metallicFactor=0,roughnessFactor=.6,name='gnm_iho'))
    sc.export(out)
    # etäisyyskentät
    vs=.007;lo=np.array([v[:,0].min()-.08,-.02,v[:,2].min()-.1]);n=np.ceil((v.max(0)+.08-lo)/vs).astype(int);nb=grp('head')+grp('left_eye')+grp('right_eye')
    X=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*vs for i in range(3)],indexing='ij'),-1).reshape(-1,3).astype(np.float32)
    from scipy.ndimage import label
    ka=(grp('left_arm')+grp('left_elbow')+grp('left_hand')+grp('right_arm')+grp('right_elbow')+grp('right_hand'))
    def kentta(mask):
        T=TRI[skin[TRI].all(1)&mask[TRI].all(1)];m=trimesh.Trimesh(v,T,process=False);m=m.subdivide();vn=m.vertex_normals;pts=np.array(m.vertices);use=np.unique(m.faces);tree=cKDTree(pts[use]);
        d,k=tree.query(X,distance_upper_bound=.09,workers=2);far=~np.isfinite(d);k[far]=0;k=use[k];s=np.sign(((X-pts[k])*vn[k]).sum(1));s[s==0]=1;D=np.where(far,.09,d*s).reshape(n);lab=D>=.0899;L,nn=label(lab);D[lab&(L!=L[0,0,0])]=-.09;return D
    D=kentta(np.ones(len(v),bool));S=gaussian_filter(kentta(ka<.85),2.2);SA=gaussian_filter(kentta(ka>.15),1.5)
    with open(f'/home/claude/puvut/{id}.grid','wb') as f:
        f.write(struct.pack('<3i4f',*n,*lo,vs));f.write(D.transpose(2,1,0).astype('<f4').tobytes());f.write(S.transpose(2,1,0).astype('<f4').tobytes());f.write(SA.transpose(2,1,0).astype('<f4').tobytes())
        for q in ('leg','knee','foot','toe_base','arm','elbow','hand'):
            for s_ in('left','right'): f.write(struct.pack('<3f',*J[f'{s_}_{q}'][0]))
        for q in ('neck','head'): f.write(struct.pack('<3f',*J[q][0]))
        f.write(struct.pack('<9f',*J['head'][1].T.ravel()));e=[v[(VG['eyes']>.5)&(VG[s_]>.5)].mean(0) for s_ in('left','right')];ea=[v[(VG['ears']>.5)&(VG[s_]>.5)].mean(0) for s_ in('left','right')]
        for q in e+ea+[v[(VG['upper_lip']+VG['lower_lip'])>.5].mean(0)]: f.write(struct.pack('<3f',*q))
        for s_ in('left','right'): i=J[f'{s_}_hand'];c=np.mean([J[f'{s_}_hand_{w}_1'][0] for w in('index','middle','ring','pinky')],0);f.write(struct.pack('<3f',*c));f.write(struct.pack('<9f',*i[1].T.ravel()))
    print(id,n,'korkeus',v[:,1].max().round(3),'vyö',J['hips'][0].round(3),{q:J[q][0].round(2).tolist() for q in('left_hand','right_hand','head')},flush=True)
M={'v_us':(19,dict(hiha=.62,silma=(.26,.33,.36),tukka=(.24,.16,.10),ika=.5,parta=.35,paino=.8,pit=.013,suu=.6),poosi({'left_arm':[-8,0,-31],'left_elbow':[-88,-24,0],'left_hand':[0,0,0],'right_arm':[4,0,35],'right_elbow':[-14,0,2],'head':[3,-9,0]},(1.0,.35))),
'v_su':(36,dict(hiha=1.9,silma=(.20,.15,.10),tukka=(.12,.09,.075),ika=.75,parta=.6,iho=(.77,.555,.445),pit=.017,suu=.4,auki=1.2),poosi({'right_arm':[-105,0,8],'right_elbow':[-12,0,0],'left_arm':[5,0,-34],'left_elbow':[-22,0,0],'head':[-17,-14,0],'neck':[-6,-6,0],'spine_2':[-3,-3,0]},(.45,1.35),True))}
if __name__=='__main__':
    for k in (sys.argv[1:] or M): tee_mies(k,*M[k])
