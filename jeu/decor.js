/* VALMORNE — décors Higgsfield : même place, même taille que les anciens ; ils les remplacent dès qu'ils sont chargés */
'use strict';
{const DM={},tx=k=>MODELS['d_'+k]&&MODELS['d_'+k].tx;
/* matière photographiée ; la pierre des donjons prend un peu la couleur du lieu */
const mat=(k,c)=>{const t=tx(k),ou=k==='cofbas'||k==='cofhaut'||k==='tombe',p=PIERRE[k]&&c!==undefined?c:-1,q=t+p+ou;if(DM[q])return DM[q];const m=skinMat(t);m.skinning=false;m.roughness=.88;if(ou)m.side=THREE.DoubleSide;const l=(PIERRE[k]?1.25:1.08)*({dome:.82,chalet:.85,tente:.85,arbre:.72}[k]||1);m.color.setScalar(l);if(p>=0){const z=new THREE.Color(p).convertSRGBToLinear(),g=Math.max(.02,.3*z.r+.59*z.g+.11*z.b);m.color.setRGB(...[z.r,z.g,z.b].map(v=>l*lerp(1,clamp(v/g,.4,1.8),.55)))}return DM[q]=m};
const D0=W.dmat,B0=W.bmat;W.dmat=(k,c)=>tx(k)?mat(k,c):D0(k,c);W.bmat=(k,c)=>tx(k)?mat(k,c):B0(k,c);
/* maison : une matière à elle seule, car elle devient transparente devant l'héroïne */
const TM={hutte:1,dome:1.02,chalet:.9,pilotis:1.15,maison:1.18,maisonb:1.02};W.matSeul=(m,k)=>{const t=tx(k),q=m.material=skinMat(t||null);q.skinning=false;if(t){q.color.copy(mat(k).color);q.roughness=.88;m.scale.setScalar(TM[k]||1)}};
/* remplace les pièces déjà posées, sans rien déplacer */
W.decorPret=()=>{if(tx('vieuxarbre'))delete FEUI.d_vieuxarbre;const N={};for(const f in MODELS)if(f.startsWith('d_')&&MODELS[f].tx){const g=geoCache['m'+f];if(g&&!g.attributes.uv){N[g.uuid]=f.slice(2);W.vieux=W.vieux||[];W.vieux.push(g);delete geoCache['m'+f]}texOf(MODELS[f].tx,'c');texOf(MODELS[f].tx,'n')}
 for(const L of new Set([G.camp,G.L,G.run]))if(L&&L.group){const mur=TH[L.th]&&TH[L.th].mur?TH[L.th].mur[1]:undefined;L.group.traverse(o=>{const k=o.geometry&&N[o.geometry.uuid];if(k){o.geometry=W.model('d_'+k);if((L.mais||[]).some(h=>h.m===o))W.matSeul(o,k);else o.material=mat(k,PIERRE[k]?mur:undefined)}})}}}
