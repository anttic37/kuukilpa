import sys;sys.path.insert(0,'/home/claude/google/gnm')
import numpy as np
from gnm.shape import gnm_numpy
g=gnm_numpy.GNM.from_custom_file('/mnt/user-data/uploads/gnm_body.npz')
v=g()
print(v.shape,v.min(0),v.max(0))
z=np.load('/mnt/user-data/uploads/gnm_body.npz')
for n,p in zip(z['joint_names'],z['template_joint_positions']): 
    if 'hand_' not in n or n.endswith('_1'): print(n,p.round(3))
print(z['vertex_group_names'],z['mesh_component_names'])
uv=z['quad_uvs'];hg=z['vertex_groups'][list(z['vertex_group_names']).index('head')]
q=z['quads'];m=(hg[q]>.5).all(1);sk=z['vertex_groups'][list(z['vertex_group_names']).index('skin')];m2=m&(sk[q]>.5).all(1);print('head skin uv',uv[m2].reshape(-1,2).min(0),uv[m2].reshape(-1,2).max(0),m2.sum())
