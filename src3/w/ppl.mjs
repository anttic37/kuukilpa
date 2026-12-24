import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,simplify,quantize,prune} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);await MeshoptSimplifier.ready;
const M={1:'m005',2:'m008',3:'m020',4:'m015',5:'m016',6:'m025',7:'m018'};
for(const [k,r] of [[2,.42],[4,.42],[5,.42],[6,.6],[7,.5]]){const d=await io.read(`b${k}.glb`);
 for(const m of d.getRoot().listMaterials()){const n=m.getName(),op=/opac/.test(n);for(const t of[m.getBaseColorTexture()])t?.dispose();const im=await sharp(`${n}_color.png`).webp({quality:84}).toBuffer();m.setBaseColorTexture(d.createTexture(n).setImage(im).setMimeType('image/webp')).setBaseColorFactor([1,1,1,1]).setMetallicFactor(0).setRoughnessFactor(.8).setDoubleSided(true);m.setMetallicRoughnessTexture(null).setNormalTexture(null).setEmissiveTexture(null);if(op)m.setAlphaMode('MASK').setAlphaCutoff(.35)}
 d.createExtension((await import('@gltf-transform/extensions')).EXTTextureWebP).setRequired(true);
 for(const a of d.getRoot().listAnimations())a.dispose();
 await d.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:r,error:.002}),prune(),quantize({pattern:/^(NORMAL|TEXCOORD_0|JOINTS_0|WEIGHTS_0)$/}));
 await io.write(`/home/claude/v2/man${k}.glb`,d);console.log(k,d.getRoot().listMeshes()[0].listPrimitives().map(p=>p.getIndices().getCount()/3+' '+p.getMaterial().getName()))}
