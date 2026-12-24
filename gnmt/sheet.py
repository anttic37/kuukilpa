from lib import *
import trimesh
sk=(VG['head']>.5)
f=Z['triangles'];keep=(sk[f]).all(1)&~((VG['eye_exteriors'][f]>.5).any(1));f=f[keep]
sc=trimesh.Scene()
mode=sys.argv[1]
for k in range(24):
    if mode=='s': v=g(identity=ident(k))
    elif mode=='b': # kehon pääakselit
        i=np.zeros(352,np.float32);i[61+k//2]=2.5*(1 if k%2 else -1);v=g(identity=i)
    elif mode=='f':
        i=np.zeros(352,np.float32);i[161+k//2]=2.5*(1 if k%2 else -1);v=g(identity=i)
    ey=v[VG['pupils']>.5].mean(0);v=v-ey
    F=Z['triangles'] if mode=='b' else f
    s=.17 if mode=='b' else 1
    m=trimesh.Trimesh(v*s+[(k%8)*.27,-(k//8)*.36,0],F,process=False);m.remove_unreferenced_vertices();sc.add_geometry(m)
sc.export('/home/claude/testi/gn.glb')
