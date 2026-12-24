from lib import *
def asento(d,sample=None):
    R=np.zeros((64,3),np.float32)
    for k,v in d.items(): R[JN.index(k)]=np.radians(v)
    return g.world_aligned_to_bone_aligned_rotations(R) if hasattr(g,'world_aligned_to_bone_aligned_rotations') else R
if __name__=='__main__':
    import trimesh,inspect
    print(inspect.signature(g.world_aligned_to_bone_aligned_rotations));print(inspect.getdoc(g.world_aligned_to_bone_aligned_rotations)[:800])
    sc=trimesh.Scene()
    for k,p in enumerate([{},{'left_arm':[0,0,-35]},{'left_arm':[0,0,-35],'left_elbow':[-90,0,0]},{'left_arm':[-60,0,0]},{'left_elbow':[0,-90,0]}]):
        v=g(rotations=asento(p));sc.add_geometry(trimesh.Trimesh(v+[k*1.1,0,0],Z['triangles'],process=False))
    sc.export('/home/claude/testi/gn.glb')
