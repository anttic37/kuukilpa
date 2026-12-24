import sys;sys.path.insert(0,'/home/claude/google/gnm')
import numpy as np
from gnm.shape import gnm_numpy
from gnm.shape import gnm_utils
g=gnm_numpy.GNM.from_custom_file('/mnt/user-data/uploads/gnm_body.npz')
Z=np.load('/mnt/user-data/uploads/gnm_body.npz');VG={n:Z['vertex_groups'][i] for i,n in enumerate(Z['vertex_group_names'])}
JN=list(Z['joint_names']);IN=list(Z['identity_names']);EN=list(Z['expression_names']);Q=Z['quads'];UV=Z['quad_uvs']
def ident(seed,body=.7,face=.8,skel=.6,over={}):
    r=np.random.default_rng(seed);v=np.zeros(352,np.float32);v[:61]=(r.standard_normal(61)*skel).astype(np.float32)@g.skeletal_pca_mapping
    v[61:161]=r.standard_normal(100)*body*(np.arange(100)<40);v[161:261]=r.standard_normal(100)*face*np.linspace(1,.4,100)
    for k,x in over.items(): v[k]=x
    return v
