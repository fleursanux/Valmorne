/* VALMORNE — armes en 3D (Higgsfield) : apparence, prise en main, seconde main sur le manche, gestes propres à chaque arme */
'use strict';
{const a3=it=>{if(typeof ARM3==='undefined')return null;const b=famille(it),k=it.rar==='unique'?3:it.set?2:Math.min(3,ouvrage(it));return ARM3[b+(k>1?1:0)]?b+(k>1?1:0):ARM3[b+0]?b+0:null},GE={},MA={},IM={},TX={};
/* teinte légère : la matière d'origine reste, le métal prend la nuance de l'objet */
const nu=(T,it)=>{const c=T.c[0],l=.3*c[0]+.59*c[1]+.11*c[2]||1,f=it.rar==='normal'?.2:it.rar==='unique'||it.set?.42:.32,u=1-(T.us>.4?.35:0);return c.map(v=>Math.min(1.45,lerp(1,v/l,f))*u)};
const geo=k=>{if(GE[k])return GE[k];const m=ARM3[k],r=Uint8Array.from(atob(m.d),c=>c.charCodeAt(0)),n=m.n,q=new Uint16Array(r.buffer,0,n*3),P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=q[i]/65535*m.s+m.lo[i%3];
 const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.BufferAttribute(P,3));G2.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(r.buffer.slice(n*6,n*10)),2,true));G2.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(r.buffer.slice(n*10+m.f*6,n*13+m.f*6)),3,true));G2.setIndex(new THREE.BufferAttribute(new Uint16Array(r.buffer.slice(n*10,n*10+m.f*6)),1));G2.computeBoundingSphere();return GE[k]=G2};
const tex=(k,j)=>TX[k+j]||(TX[k+j]=(()=>{const t=new THREE.TextureLoader().load('data:image/jpeg;base64,'+ARM3[k].t[j]);if(!j)t.encoding=THREE.sRGBEncoding;t.anisotropy=UL?8:2;return t})());
const mat=(k,it)=>{const T=robe(it),c=nu(T,it).map(v=>Math.round(v*10)/10),lu=T.lu,q=k+c+(lu||'')+(T.et||0);if(MA[q])return MA[q];const m=new THREE.MeshStandardMaterial({map:tex(k,0),normalMap:tex(k,1),roughnessMap:tex(k,2),metalnessMap:tex(k,2),roughness:.95,metalness:.85});m.color.setRGB(...c).multiplyScalar(1.22);
 if(lu){m.emissive.setRGB(...lu);m.emissiveMap=m.map;m.emissiveIntensity=.45}else if(k==='baton1'){m.emissive.setRGB(1,.6,.2);m.emissiveMap=m.map;m.emissiveIntensity=.35}if(T.et){m.transparent=true;m.opacity=.6}return MA[q]=m};
const O0=W.objet;W.objet=(it,g)=>{const k=a3(it);if(!k)return O0(it,g);const m=new THREE.Mesh(geo(k),mat(k,it));m.castShadow=true;m.userData.a3=k;return m};
/* icônes : l'image vient du même modèle que l'arme portée */
const I0=W.icone;W.icone=(it,cb)=>{const k=a3(it);if(!k)return I0(it,cb);const key='w'+(it.id||it.slot+it.l)+'|'+(it.k||'')+it.rar;if(ICA[key])return ICA[key];let F=IM[k];if(!F){F=IM[k]={im:new Image(),cb:[]};F.im.onload=()=>{F.ok=1;F.cb.splice(0).forEach(q=>q())};F.im.src='data:image/webp;base64,'+ARM3[k].i}if(!F.ok){cb&&F.cb.push(cb);return null}
 const w=F.im.naturalWidth,h=F.im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),T=robe(it),n=nu(T,it),k2=document.createElement('canvas');k2.width=w;k2.height=h;const q=k2.getContext('2d',{willReadFrequently:true});q.drawImage(F.im,0,0);const D=q.getImageData(0,0,w,h),p=D.data;for(let i=0;i<p.length;i+=4){for(let j=0;j<3;j++)p[i+j]=Math.min(255,p[i+j]*n[j]*1.22+4);if(T.et)p[i+3]*=.8}q.putImageData(D,0,0);
 const lu=T.lu||(it.rar==='unique'?[.9,.65,.25]:null);g.shadowColor=lu?`rgba(${lu.map(v=>v*255|0)},${T.lu?.95:.6})`:'rgba(0,0,0,.9)';g.shadowBlur=lu?(T.lu?11:7):4;g.drawImage(k2,0,0);g.shadowBlur=0;g.shadowColor='transparent';g.drawImage(k2,0,0);return ICA[key]=c};
/* sol : un objet dont l'image n'est pas prête est redemandé */
const F0=W.forme;W.forme=(k,cb)=>F0(k,cb);

/* ---- Prise : dans la paume, la seconde main plus haut sur le manche ---- */
const X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1),qx=new THREE.Quaternion(),qy=new THREE.Quaternion(),qz=new THREE.Quaternion(),M1=new THREE.Matrix4(),v1=new V3(),v2=new V3(),v3=new V3(),v4=new V3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion();
const cordeM=()=>W.cordM||(W.cordM=new THREE.MeshBasicMaterial({color:0xb8ac94})),cyl0=()=>geoCache.corde||(geoCache.corde=new THREE.CylinderGeometry(.0035,.0035,1,4).translate(0,.5,0));
W.tenir=(a,m,s,L)=>{const k=m.userData.a3,D=ARM3[k],fam=k.slice(0,-1),rg=MODELS[a.form].rig,y=-rg.wr-.055;m.scale.setScalar(s);m.position.set(0,y,.025);
 if(fam==='arc'){m.quaternion.setFromRotationMatrix(M1.makeBasis(Y,Z,X));m.position.set(0,y,.01);const c=D.c,A=[];for(let i=0;i<2;i++){const l=new THREE.Mesh(cyl0(),cordeM());m.add(l);A.push(l)}
  const f=new THREE.Mesh(geoCache.fleche||(geoCache.fleche=fuse([cyl(.006,.006,.78,0x8a6a40,0,.39,0),pc(new THREE.ConeGeometry(.016,.07,4),0xb8bcc8,0,.8,0),box(.035,.12,.002,0x702018,0,.07,0),box(.002,.12,.035,0xc8bca8,0,.07,0)])),W.amat||(W.amat=rimMat({roughness:.34,metalness:.6})));f.visible=false;m.add(f);a.ar={m,fam,s,c,corde:A,f};corde(a.ar,null);return}
 const lie=fam==='griffe'||fam==='jet'||L!==undefined&&a.f.wp==='claw';if(lie){m.rotation.set(fam==='griffe'?1.45:1.25,fam==='griffe'?0:1.57,0);if(fam==='griffe')m.position.z=.05;return}
 a.ar={m,fam,s,g2:D.g2*s}};
function corde(r,P){const[ax,ay,bx,by]=r.c,q=P||v4.set((ax+bx)/2,0,0);[[ax,ay],[bx,by]].forEach(([x,y],i)=>{const l=r.corde[i];l.position.set(x,y,0);v1.set(q.x-x,q.y-y,q.z);const d=v1.length();l.scale.set(1,d,1);l.quaternion.setFromUnitVectors(Y,v1.divideScalar(d||1))})}
/* bras à deux os : amène la main au point voulu (repère du buste), coude vers le bas et le dehors */
function bras(A,B,l1,l2,T,w,s){v1.copy(T).sub(A.position);const d=clamp(v1.length(),.12,l1+l2-.004);v1.normalize();const c=clamp((d*d-l1*l1-l2*l2)/(2*l1*l2),-1,1),e=Math.acos(c);v2.set(0,-l1-l2*c,l2*Math.sin(e)).normalize();q1.setFromUnitVectors(v2,v1);
 v3.set(0,-1,0).applyQuaternion(q1);v3.addScaledVector(v1,-v3.dot(v1));v4.set(s*.55,-1,-.35);v4.addScaledVector(v1,-v4.dot(v1));if(v3.lengthSq()>1e-5&&v4.lengthSq()>1e-5){v3.normalize();v4.normalize();q2.setFromUnitVectors(v3,v4);q1.premultiply(q2)}
 A.quaternion.slerp(q1,w);q2.setFromAxisAngle(X,-e);B.quaternion.slerp(q2,w)}

/* ---- Gestes : garde, armé, frappe. by buste, R/E bras, z écart, t inclinaison de l'arme (0 = vers le ciel), n penchée, r tranchant, m seconde main ---- */
const H=1.5708,PI=Math.PI,P=(by,R,E,z,t,n=0,r=H,m=1,bx=0)=>[by,R,E,z,t,n,r,m,bx];
const GST={
 epee:{i:P(0,-.3,-.75,-.12,.8,0),c:P(0,-.1,-.9,-.2,1.5,0),k:[[P(-.7,-2.6,-1.15,-.35,-.7),P(.7,-.75,-.12,.35,2.15,0,H,0,.12)],[P(.95,-1.25,-1.25,.6,1.35,-.5,0),P(-.75,-1.35,-.12,-.5,1.6,.35,0)],[P(-.9,.4,-1.7,-.1,1.5),P(.6,-1.45,-.06,.12,1.57,0,H,0,.12)]]},
 dague:{i:P(0,-.4,-.95,-.12,1.25,0),c:P(0,-.2,-1,-.2,1.6,0),k:[[P(-.8,.2,-1.8,-.2,1.4),P(.7,-1.4,-.08,.2,1.6)],[P(.8,-1.2,-1.3,.6,1.4,0,0),P(-.7,-1.3,-.2,-.5,1.6,0,0)],[P(-.5,-2.5,-1.2,-.2,.2),P(.6,-.9,-.2,.3,2.2)]]},
 masse:{i:P(0,-.25,-.7,-.14,.6,0),c:P(0,-.1,-1,-.2,.5,0),k:[[P(-.55,-2.85,-1.25,-.3,-1.1),P(.6,-.65,-.1,.25,2.35,0,H,0,.22)],[P(.9,-1.7,-1.4,.5,.4,-.4,-.6),P(-.7,-1.1,-.15,-.45,1.8,.3,-.6,0,.1)]]},
 hache:{i:P(0,-.35,-.8,.05,.95,-.85,H,1),c:P(0,-.15,-1,0,1.05,-.95,H,1),k:[[P(-1.35,-1.15,-.7,-.35,1.2,.25,PI),P(1.3,-1,-.3,.15,1.75,-.25,PI,1,.15)],[P(1.25,-1.1,-.9,.45,1.2,-.5,0),P(-1.2,-1.05,-.3,-.25,1.75,.2,0,1,.15)],[P(-.2,-2.5,-1.1,.1,-.9,-.1),P(.15,-.8,-.25,.2,2.2,-.1,H,1,.32)]]},
 faux:{i:P(0,-.35,-.85,.05,.7,-.75,PI,1),c:P(0,-.15,-1,0,.8,-.85,PI,1),k:[[P(-1.4,-1,-.75,-.4,1.35,.3,PI),P(1.4,-.85,-.35,.2,1.95,-.3,PI,1,.25)],[P(-.9,-2.2,-1.2,-.2,-.3,0,2.4),P(1,-.8,-.3,.25,2.05,-.2,2.4,1,.28)]]},
 lance:{i:P(0,-.45,-1.05,-.22,.1,0,H,0),c:P(0,.1,-1.1,-.1,1.35,-.25,H,1),k:[[P(-1,.55,-1.6,-.15,1.5,-.12),P(.4,-1.05,-.25,.05,1.57,-.1,H,1,.16)],[P(-1,.2,-1.5,-.1,1.3,-.12),P(.35,-1.35,-.2,.05,1.45,-.1,H,1,.1)]]},
 baton:{i:P(0,-.45,-1.05,-.22,.08,0,H,0),c:P(0,-.3,-1.15,-.2,.35,0,H,0),k:[[P(-.5,-1.1,-1.5,-.2,-.35,0,H,.0),P(.4,-1.4,-.12,.05,.95,0,H,0,.12)],[P(.4,-1.5,-1.3,.2,-.3,0,H,0),P(-.3,-1.5,-.1,-.1,.85,0,H,0,.1)]]}};
const mx=(o,A,B,k)=>{for(let i=0;i<9;i++)o[i]=lerp(A[i],B[i],k);return o},t0=[],Vh=new V3();
const A0=W.anim;W.anim=(a,dt,mv,t)=>{A0(a,dt,mv,t);const r=a.ar;if(!r||a.dead)return;const rg=MODELS[a.form].rig,k=a.k||0,sw=Math.sin(a.ph),wr=rg.wr+.055;
 if(a.atk>(a.at0||0)+.01)a.nc=(a.nc||0)+1;a.at0=a.atk;const q=1-a.atk,on=a.atk>0,wi=on?ease(q/.32):0,hi=on?ease((q-.32)/.16):0,re=on?ease((q-.6)/.4):0;
 if(r.fam==='arc'){if(!on){if(r.tir){r.tir=0;corde(r,null);r.f.visible=false}return}r.tir=1;const w=wi*(1-re),by=-1.05*w;a.body.rotation.y=lerp(a.body.rotation.y,by,w);a.head.rotation.y=-by*.9;a.armL.rotation.set(lerp(a.armL.rotation.x,-1.5-a.body.rotation.x,w),0,lerp(.13,-by,w));a.foreL.rotation.x=lerp(a.foreL.rotation.x,-.04,w);
  a.armL.updateMatrix();a.foreL.updateMatrix();r.m.updateMatrix();const dr=wi*(1-hi*2.5>0?1-hi*2.5:0),x=(r.c[0]+r.c[2])/2+dr*.46/r.s*.9;Vh.set(x,0,0);corde(r,dr>.02?Vh:null);r.f.visible=dr>.02;if(r.f.visible){r.f.position.set(x,0,.01);r.f.rotation.set(0,0,H)}
  Vh.applyMatrix4(r.m.matrix).applyMatrix4(a.foreL.matrix).applyMatrix4(a.armL.matrix);bras(a.armR,a.foreR,rg.el,wr,Vh,w*(1-hi*.8),-1);return}
 const S=GST[r.fam];if(!S)return;const o=mx(t0,S.i,S.c,k);o[1]+=sw*(.32*k)*(o[7]>.5?.4:1)-(a.hunch||0)*.5;if(on){const K=S.k[(a.nc||0)%S.k.length];const b=o[1];for(let i=0;i<9;i++)o[i]=lerp(lerp(lerp(o[i],K[0][i],wi),K[1][i],hi),i===1?b:(S.i[i]*(1-k)+S.c[i]*k),re);a.body.rotation.y=lerp(a.body.rotation.y*(1-wi),o[0],wi*(1-re));a.body.rotation.x+=o[8]-0;a.head.rotation.y=-o[0]*.6}else a.head.rotation.y=0;
 const ca=a.cast?Math.sin(a.cast*3.14):0;if(ca){o[1]=lerp(o[1],r.fam==='baton'?-2.1:-1.85,ca);o[2]=lerp(o[2],-.35,ca);o[4]=lerp(o[4],r.fam==='baton'?-.05:o[4],ca);o[7]*=1-ca}
 a.armR.rotation.set(o[1],0,o[3]);a.foreR.rotation.x=o[2];const ph=o[4]-(a.body.rotation.x+o[1]+o[2]);r.m.quaternion.copy(qx.setFromAxisAngle(X,ph)).multiply(qz.setFromAxisAngle(Z,o[5])).multiply(qy.setFromAxisAngle(Y,o[6]));
 if(r.g2&&o[7]>.02&&!r.un){a.armR.updateMatrix();a.foreR.updateMatrix();r.m.updateMatrix();M1.multiplyMatrices(a.armR.matrix,a.foreR.matrix).multiply(r.m.matrix);for(let j=0;j<6;j++){Vh.set(0,r.g2/r.s*(1-j*.15),0).applyMatrix4(M1);if(Vh.distanceTo(a.armL.position)<rg.el+wr-.01)break}bras(a.armL,a.foreL,rg.el,wr,Vh,o[7],1)}};
/* héroïne : les nouvelles armes prennent leur place exacte dans la main */
const E0=W.equipe;W.equipe=(a,e,te)=>{E0(a,e,te);a.ar=null;const rg=MODELS[a.form].rig;if(!rg||typeof ARM3==='undefined')return a;
 for(const[f,s]of[[a.foreR,-1],[a.foreL,1]])for(const m of f.children){const k=m.userData.a3;if(!k)continue;const fam=k.slice(0,-1);if(fam==='targe'||fam==='ecu'||fam==='pavois'){m.scale.setScalar(1);m.position.set(.085,-rg.wr*(fam==='pavois'?.7:.6),.02);m.rotation.set(0,1.25,0);continue}
  if(fam==='grimoire'){m.scale.setScalar(1);m.position.set(0,-rg.wr-.07,.09);m.rotation.set(.35,0,0);continue}if(a.f.wp==='claw')W.tenir(a,m,1,s);else W.tenir(a,m,1)}
 for(const m of a.head.children){const k=m.userData.a3;if(!k)continue;/* taille x, y, z ; hauteur au-dessus du cou, avancée ; réduction de la tête et de sa capuche (hauteur, largeur) pour qu'elles tiennent dedans */const q={heaume:[.72,.72,.76,.102,.012,.7,.62],cornu:[.82,.82,.86,.122,.014,.74,.66],masque:[.88,.86,.88,.098,.014,.74,.66],diademe:[.57,.66,.72,.172,.014,.93,.93]}[k.slice(0,-1)];if(q&&a.form==='heros'&&W.teteNue&&W.teteNue(a,m,k.slice(0,-1)))continue;if(q){const r=q[5],l=q[6];a.head.scale.set(l,r,l);m.scale.set(q[0]/l,q[1]/r,q[2]/l);m.position.set(0,q[3]/r,q[4]/l);m.rotation.set(0,0,0)}}return a};
/* ennemis et alliés */
const R0=W.armer;W.armer=(a,form)=>{const D=PSO[form],rg=MODELS[form].rig;if(typeof ARM3==='undefined'||!D||!rg)return R0(a,form);for(const[b,k,s]of D.a||[]){const m=W.objet({b,k,l:1+k*15,rar:'normal',slot:'arme',v:k*7+3,name:'',aff:[]});if(!m)continue;if(!m.userData.a3)continue;(b==='arc'?a.foreL:a.foreR).add(m);W.tenir(a,m,s*(D.t||1))}};
/* les armes arrivent : on rééquipe tout le monde */
W.armesPretes=()=>{PSO.garde={a:[['epee',1,1]]};PSO.roi={a:[['epee',3,1.45]]};ARMES.garde=ARMES.roi=()=>null;for(const f of['garde','roi'])if(MODELS[f])MODELS[f].arme3=1;for(const k in ICA)delete ICA[k];if(G.h&&G.c){const h=G.h,o=h.a,b=h.a.root;const e=G.c.eq,i=[e.torse,e.casque,e.arme].find(q=>q&&q.set),ti=i?SETS[i.set].tint:0,n=W.equipe(W.actor('heros',ti),e,ti);n.root.position.copy(b.position);n.root.rotation.copy(b.rotation);W.scene.add(n.root);W.scene.remove(b);W.kill(o);h.a=n}
 for(const C of new Set([G.camp,G.L]))if(C&&C.npcs)for(const n of C.npcs)if(n.a&&PSO[n.a.form]&&PSO[n.a.form].a&&n.a.root.parent){const o=n.a,b=W.actor(o.form);b.root.position.copy(o.root.position);b.root.rotation.copy(o.root.rotation);b.perso=o.perso;o.root.parent.add(b.root);o.root.parent.remove(o.root);W.kill(o);n.a=b}if(UI.l||UI.r)UI.refresh()};
const C0=W.actor;W.actor=(f,t)=>{const a=C0(f,t);if(MODELS[f].arme3)W.armer(a,f);return a}}
