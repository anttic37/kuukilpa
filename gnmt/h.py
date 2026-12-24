from lib import *
import trimesh
sc=trimesh.Scene();n=0
for ax in range(3):
    for s in(1,-1):
        R=np.zeros((64,3),np.float32)
        for i,j in enumerate(JN):
            if j.startswith('left_hand_') and not 'thumb' in j and j[-1] in '123': R[i,ax]=s*.7
        v=g(rotations=R);k=v[:,0]>.45;f=Z['triangles'];f=f[k[f].all(1)];sc.add_geometry(trimesh.Trimesh(v+[n*.28-.6,-1,0],f,process=False));n+=1
sc.export('/home/claude/testi/gn.glb')
