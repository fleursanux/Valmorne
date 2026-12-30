import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder} from 'meshoptimizer';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
for(const f of fs.readdirSync('a')){const d=await io.read('a/'+f);for(const e of d.getRoot().listExtensionsUsed())e.dispose();await io.write('b/'+f,d)}
