import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import draco from 'draco3dgltf';import {getBounds} from '@gltf-transform/functions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco.createDecoderModule()});
for(const n of process.argv.slice(2)){const d=await io.read(`../glb/${n}.glb`);for(const e of d.getRoot().listExtensionsUsed())if(e.extensionName==='KHR_draco_mesh_compression')e.dispose();
 for(const a of d.getRoot().listAnimations())a.dispose();await io.write(`d_${n}.glb`,d);
 const b=getBounds(d.getRoot().listScenes()[0]);console.log('==',n,b.min.map(v=>+v.toFixed(2)),b.max.map(v=>+v.toFixed(2)));
 if(['sat','csm','ast','room'].includes(n))for(const x of d.getRoot().listNodes()){const q=x.getMesh()?getBounds(x):null;console.log(x.getName(),q?q.min.map(v=>v.toFixed(1))+' | '+q.max.map(v=>v.toFixed(1)):'')}
 console.log(d.getRoot().listMaterials().map(m=>m.getName()+':'+m.getBaseColorFactor().slice(0,3).map(v=>v.toFixed(2))+(m.getBaseColorTexture()?' T'+m.getBaseColorTexture().getSize():'')).join('; '))}
