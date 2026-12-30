import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder} from 'meshoptimizer';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
for(const f of fs.readdirSync('bra')){const d=await io.read('bra/'+f);for(const e of d.getRoot().listExtensionsUsed())e.dispose();await io.write('br/'+f,d)}
