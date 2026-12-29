/* VALMORNE — rendu 3D : textures, donjons, créatures, lumières, particules */
'use strict';
const V3=THREE.Vector3, CS=2; /* CS = taille d'une case en mètres */
const W={};
/* HD : ordinateur en graphismes ultra (modèles complets, textures doubles, plus de lumières et d'ombres) */
const UL=typeof HD!=='undefined'&&HD;
W.init=cv=>{
 const r=W.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
 r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 const s=W.scene=new THREE.Scene();s.background=new THREE.Color(0x020203);s.fog=new THREE.Fog(0x020203,24,40);
 W.cam=new THREE.PerspectiveCamera(30,1,1,80);W.look=new V3();W.shake=0;
 s.add(W.hemi=new THREE.HemisphereLight(0x8090b0,0x201810,.25));
 W.hero=new THREE.PointLight(0xffc890,1.5,15,1.6);s.add(W.hero);
 const m=W.moon=new THREE.SpotLight(0xb8c4e0,.9,40,.62,.9,1);m.castShadow=true;m.shadow.mapSize.set(1024,1024);m.shadow.camera.near=4;m.shadow.camera.far=34;m.shadow.bias=-.0015;m.shadow.radius=3;s.add(m,m.target);
 W.pool=[];for(let i=0;i<(UL?8:5);i++){const l=new THREE.PointLight(0xff8030,0,10,1.7);s.add(l);W.pool.push(l)}
 W.initFx();W.initPost();W.preload();W.quality=2};
W.resize=()=>{const w=innerWidth,h=innerHeight;W.w=w;W.h=h;{const d=devicePixelRatio||1;W.r.setPixelRatio(W.quality>2?Math.min(Math.max(1.5,Math.min(d,2)),Math.sqrt(9.5e6/(w*h))):Math.min(d,[1,1.35,2][W.quality]))}W.r.setSize(w,h,false);W.cam.aspect=w/h;W.dist=w<h?25:w/h>1.9&&h<500?19:22;W.cam.updateProjectionMatrix();W.sizePost()};
W.setQuality=q=>{W.quality=q;W.r.shadowMap.enabled=q>0;W.moon.castShadow=q>0;W.hero.castShadow=q>2;{const z=q>2?4096:1024,m=W.moon.shadow;if(m.mapSize.x!==z){m.mapSize.set(z,z);if(m.map){m.map.dispose();m.map=null}}const h=W.hero.shadow;h.mapSize.set(1024,1024);h.bias=-.006;h.radius=2.5;h.camera.near=.25;h.camera.far=17}W.scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});W.resize()};

/* ---- Textures de pierre, dessinées par le code ---- */
function noise(g,s,a,n=9000){for(let i=0;i<n;i++){const v=Math.random()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${Math.random()*a})`;const r=Math.random()*3+.5;g.fillRect(Math.random()*s,Math.random()*s,r,r)}}
function blot(g,s,c,n,r){for(let i=0;i<n;i++){const x=Math.random()*s,y=Math.random()*s,q=r*(.4+Math.random());for(const dx of[-s,0,s])for(const dy of[-s,0,s]){const d=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,q);d.addColorStop(0,c);d.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=d;g.fillRect(x+dx-q,y+dy-q,2*q,2*q)}}}
function tex(kind,col,joint){const s=512,X=UL?2:1,c=document.createElement('canvas'),b=document.createElement('canvas');c.width=c.height=b.width=b.height=s*X;const g=c.getContext('2d'),h=b.getContext('2d');g.scale(X,X);h.scale(X,X);
 g.fillStyle=joint;g.fillRect(0,0,s,s);h.fillStyle='#000';h.fillRect(0,0,s,s);const C=new THREE.Color(col);
 const slab=(x,y,w,q)=>{const l=.72+Math.random()*.5,k=v=>Math.round(clamp(v*l,0,1)*255),R=Math.min(w,q)*.09,p=(o,G)=>{G.beginPath();const j=()=>(Math.random()-.5)*5;G.moveTo(x+R+o+j(),y+o);G.lineTo(x+w-R-o,y+o+j());G.lineTo(x+w-o,y+R+o);G.lineTo(x+w-o+j(),y+q-R-o);G.lineTo(x+w-R-o,y+q-o);G.lineTo(x+R+o,y+q-o+j());G.lineTo(x+o,y+q-R-o);G.lineTo(x+o+j(),y+R+o);G.closePath();G.fill()};
  g.fillStyle=`rgb(${k(C.r*.7)},${k(C.g*.7)},${k(C.b*.7)})`;p(3,g);g.fillStyle=`rgb(${k(C.r)},${k(C.g)},${k(C.b)})`;p(7,g);h.fillStyle='#777';p(3,h);const z=150+Math.random()*90|0;h.fillStyle=`rgb(${z},${z},${z})`;p(8,h);
  if(Math.random()<.35){for(const G of[g,h]){G.strokeStyle=G===g?'rgba(0,0,0,.55)':'#222';G.lineWidth=2;G.beginPath();let a=x+Math.random()*w,e=y+4;G.moveTo(a,e);while(e<y+q-6){a+=(Math.random()-.5)*26;e+=14;G.lineTo(clamp(a,x+4,x+w-4),e)}G.stroke()}}};
 if(kind==='dalle'){let y=0;for(const q of[128,86,170,128]){let x=0;const n=[3,4,3,5][Math.random()*4|0];for(let i=0;i<n;i++){const w=i===n-1?s-x:s/n*(.8+Math.random()*.4);slab(x,y,w,q);x+=w}y+=q}}
 else if(kind==='brique'){for(let r=0;r<6;r++){const q=s/6;for(let i=-1;i<4;i++)slab(i*s/3.5+(r%2)*s/7,r*q,s/3.5,q)}}
 else if(kind==='pre'||kind==='neige'){const N=kind==='neige';g.fillStyle='#'+C.getHexString();g.fillRect(0,0,s,s);h.fillStyle='#808080';h.fillRect(0,0,s,s);blot(g,s,N?'rgba(60,80,130,.10)':'rgba(0,0,0,.16)',18,80);blot(g,s,N?'rgba(255,255,255,.35)':'rgba(255,240,200,.10)',22,70);blot(h,s,'rgba(0,0,0,.3)',30,N?70:30);blot(h,s,'rgba(255,255,255,.3)',30,N?60:26);
  if(!N){for(const G of[g,h])G.lineCap='round';for(let i=0;i<(UL?9000:4200);i++){const x=Math.random()*s,y=Math.random()*s,a=-1.57+(Math.random()-.5)*2.2,l=4+Math.random()*9,v=Math.random();for(const G of[g,h]){G.strokeStyle=G===g?(v<.5?`rgba(0,0,0,${.08+v*.3})`:`rgba(255,250,210,${v*.2})`):(v<.5?'rgba(0,0,0,.25)':'rgba(255,255,255,.3)');G.lineWidth=1+Math.random();G.beginPath();G.moveTo(x,y);G.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);G.stroke()}}for(let i=0;i<70;i++){const x=Math.random()*s,y=Math.random()*s,r=1.5+Math.random()*4;g.fillStyle='rgba(120,112,100,.7)';h.fillStyle='#d0d0d0';for(const G of[g,h]){G.beginPath();G.ellipse(x,y,r,r*.75,Math.random()*3,0,7);G.fill()}}}}
 else{g.fillStyle='#'+C.getHexString();g.fillRect(0,0,s,s);h.fillStyle='#808080';h.fillRect(0,0,s,s);blot(g,s,'rgba(0,0,0,.35)',26,90);blot(g,s,'rgba(255,240,210,.10)',22,70);blot(h,s,'rgba(0,0,0,.5)',40,46);blot(h,s,'rgba(255,255,255,.5)',40,40);
  if(kind==='roche')for(let i=0;i<60;i++){const x=Math.random()*s,y=Math.random()*s,r=6+Math.random()*20;g.fillStyle=`rgba(0,0,0,${.15+Math.random()*.2})`;h.fillStyle=`rgba(255,255,255,.35)`;for(const G of[g,h]){G.beginPath();G.ellipse(x,y,r,r*.7,Math.random()*3,0,7);G.fill()}}
  if(kind==='lave'){g.lineCap='round';for(let p=0;p<3;p++){g.strokeStyle=['#7a1800','#ff5a10','#ffd070'][p];g.lineWidth=[16,7,2][p];let S=7;const R=()=>(S=S*16807%2147483647)/2147483647;for(let i=0;i<16;i++){let x=R()*s,y=R()*s;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){x+=(R()-.5)*120;y+=(R()-.5)*120;g.lineTo(x,y)}g.stroke()}}}}
 if(kind!=='pre'&&kind!=='neige')blot(g,s,'rgba(0,0,0,.28)',14,80);noise(g,s,kind==='neige'?.04:.09);noise(h,s,.12);if(UL)for(const G of[g,h])for(let i=0;i<60000;i++){const v=Math.random()<.5?0:255;G.fillStyle=`rgba(${v},${v},${v},${Math.random()*.11})`;G.fillRect(Math.random()*s,Math.random()*s,.5,.5)} /* grain fin */
 
 const mk=q=>{const t=new THREE.CanvasTexture(q);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=UL?16:4;return t};const t=mk(c);t.encoding=THREE.sRGBEncoding;return{map:t,bump:mk(b)}}

const TH={
 camp:{sol:['terre',0x5b5140,'#111'],mur:['roche',0x4a4438,'#111'],hemi:.5,moon:1.2,fog:0x05070c,sky:0x8fa6d8,torch:0xff9040},
 crypte:{sol:['dalle',0x7d7466,'#15120e'],mur:['brique',0x6c645a,'#0e0c0a'],hemi:.2,moon:.75,fog:0x020203,sky:0x8a94b8,torch:0xff8a38},
 grotte:{sol:['roche',0x5a5648,'#111'],mur:['roche',0x4c4a40,'#111'],hemi:.2,moon:.7,fog:0x020403,sky:0x88b090,torch:0x7cff9a},
 sable:{sol:['terre',0xa88452,'#111'],mur:['brique',0x9c7c50,'#2a1c0c'],hemi:.38,moon:1.05,fog:0x080502,sky:0xffd8a0,torch:0xffa040},
 temple:{sol:['dalle',0x5d7470,'#0a1210'],mur:['brique',0x4f6462,'#0a1010'],hemi:.26,moon:.85,fog:0x010506,sky:0x80c8d8,torch:0x58d0ff},
 forge:{sol:['dalle',0x4e403c,'#4a1206'],mur:['brique',0x57413a,'#2a0a04'],hemi:.24,moon:.6,fog:0x0a0201,sky:0xff8060,torch:0xff6020},
 trone:{sol:['dalle',0xb4b6c0,'#30384a'],mur:['brique',0x8a90a0,'#202838'],hemi:.3,moon:1.1,fog:0x02030a,sky:0xa0b8ff,torch:0x5080ff}};
const texCache={};const T=a=>texCache[a.join()]||(texCache[a.join()]=tex(...a));

/* ---- Petites pièces assemblées en un seul maillage ---- */
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
const pc=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>({g,c,m:new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz))});
const box=(w,h,d,c,...p)=>pc(new THREE.BoxGeometry(w,h,d),c,...p), cyl=(a,b,h,c,...p)=>pc(new THREE.CylinderGeometry(a,b,h,9),c,...p), sph=(r,c,...p)=>pc(new THREE.SphereGeometry(r,10,8),c,...p), ico=(r,c,...p)=>pc(new THREE.IcosahedronGeometry(r,0),c,...p), tor=(r,t,c,...p)=>pc(new THREE.TorusGeometry(r,t,6,14),c,...p);
function fuse(parts){let n=0;const L=parts.map(p=>{const g=(p.g.index?p.g.toNonIndexed():p.g).applyMatrix4(p.m);n+=g.attributes.position.count;return[g,new THREE.Color(p.c).convertSRGBToLinear()]});
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;for(const[g,c]of L){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);const k=g.attributes.position.count;for(let i=0;i<k;i++){const v=.86+((i/3|0)*7%5)*.06;C[(o+i)*3]=c.r*v;C[(o+i)*3+1]=c.g*v;C[(o+i)*3+2]=c.b*v}o+=k}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));return G}

/* ---- Créatures : maillages sculptés (modeles.js), un squelette par acteur ---- */
const RIG={heros:{wp:'claw',st:1,h:1.07},maelle:{wp:'bow'},corvin:{wp:'staff',robe:1},aubin:{wp:'none',robe:1},nerine:{wp:'none',robe:1,h:.95},paysan:{wp:'none'},gardien:{wp:'great',bulk:1.3},os:{wp:'sword'},osarc:{wp:'bow'},goule:{wp:'claw',hunch:.5},colosse:{wp:'maul',bulk:1.5,hunch:.18},mage:{wp:'staff',robe:1},mageb:{wp:'staff',robe:1},magef:{wp:'staff',robe:1},pillard:{wp:'axe',st:1},momie:{wp:'none',bulk:1.1,hunch:.2},noye:{wp:'sword',hunch:.28},spectre:{wp:'none',robe:1,ghost:1},cornu:{wp:'claw',h:.85,hunch:.35},maitre:{wp:'maul',bulk:1.35},roi:{wp:'great',bulk:1.25},hiero:{wp:'staff',robe:1},azgaroth:{wp:'great',bulk:1.5,hunch:.12,h:1.12},odile:{wp:'none',robe:1},brann:{wp:'maul',bulk:1.25},garde:{wp:'great',bulk:1.08}};
const geoCache={};
W.model=k=>{if(geoCache['m'+k])return geoCache['m'+k];const m=MODELS[k],r=atob(m.d),u=new Uint8Array(r.length);for(let i=0;i<u.length;i++)u[i]=r.charCodeAt(i);const n=m.n,q=new Uint16Array(u.buffer,0,n*3),P=new Float32Array(n*3);let o=n*6;for(let i=0;i<n*3;i++)P[i]=q[i]/65535*m.s+m.lo[i%3];
 const N=new Int8Array(u.buffer,o,n*3);o+=n*3;const C0=u.subarray(o,o+n*3);o+=n*3;const M=u.slice(o,o+n*3);o+=n*3;const J=u.subarray(o,o+n*2);o+=n*2;const w=u.subarray(o,o+n);o+=n;o+=o%2;const F=new Uint16Array(u.buffer.slice(o,o+m.f*6));o+=m.f*6;const uv=m.tx?new Uint16Array(u.buffer.slice(o,o+n*4)):null;
 const C=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n*3;i++)C[i]=Math.pow(C0[i]/255,2.2);for(let i=0;i<n;i++){si[i*4]=J[i*2];si[i*4+1]=J[i*2+1];sw[i*4]=w[i]/255;sw[i*4+1]=1-w[i]/255}
 const G=new THREE.BufferGeometry(),A=(k,a,s,z)=>G.setAttribute(k,new THREE.BufferAttribute(a,s,z));A('position',P,3);A('normal',new Int8Array(N),3,true);A('color',C,3);A('mt',M,3,true);if(uv)A('uv',uv,2,true);A('skinIndex',si,4);A('skinWeight',sw,4);G.setIndex(new THREE.BufferAttribute(F,1));G.computeBoundingSphere();return geoCache['m'+k]=G};
/* découpe : tout décor placé entre la caméra et l'héroïne s'ajoure */
W.uHe={value:new V3(0,-99,0)};
W.trou=(s,seuil='.55')=>{s.uniforms.uHe=W.uHe;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWp=(modelMatrix*wq).xyz;}');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform vec3 uHe;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{vec3 dq=vWp-uHe,cq=vec3(.4885,.7230,.4885);float tq=dot(dq,cq);if(tq>.75&&vWp.y>'+seuil+'){float rq=length((dq-cq*tq)*vec3(1.,.8,1.));float nq=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));float aq=smoothstep(.95,2.1,rq);if(aq<.995&&aq*.9<nq-.05)discard;}}')};
/* matière sculptée : métal, lueur et teinture lus sur chaque sommet */
const texT={};const texOf=(k,q)=>{const f=k+q;if(texT[f])return texT[f];const t=texT[f]=new THREE.TextureLoader().load(TEXTURES[k][q]);if(q==='c')t.encoding=THREE.sRGBEncoding;t.anisotropy=UL?16:4;return t};
/* décors sculptés : la pierre prend la couleur de la zone */
const PIERRE={murfel:1,chambranle:1,colonne:1,colonnec:1,bmur:1,bmurb:1,murette:1,rocher:1,menhir:1,pilier:1,pilierk:1,tombe:1,couvercle:1,stalag:1,arche:1},dmats={};
W.dmat=(k,c)=>{const q=PIERRE[k]?c:-1;if(dmats[q])return dmats[q];const m=skinMat();m.skinning=false;if(q>=0)m.color.set(c).convertSRGBToLinear().multiplyScalar(2.1);return dmats[q]=m};
W.preload=()=>{for(const k in MODELS){const t=MODELS[k].tx;if(t){texOf(t,'c');texOf(t,'n')}}};
const skinMat=tx=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0,skinning:true});if(tx){m.map=texOf(tx,'c');m.normalMap=texOf(tx,'n');m.normalScale.set(.8,.8);m.color.setScalar({heros:1.75,roi:1.2,azgaroth:.85,garde:1.4}[tx]||1.4)}m.userData.lave={value:tx==='azgaroth'?1:0};m.userData.dye={value:new THREE.Vector4(1,1,1,0)};m.onBeforeCompile=s=>{if(!m.skinning)W.trou(s);s.uniforms.uDye=m.userData.dye;s.uniforms.uLave=m.userData.lave;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 mt;varying vec3 vMt,vRp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMt=mt;vRp=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMt,vRp;uniform vec4 uDye;uniform float uLave;float nz3(vec3 p){return sin(p.x+1.3)*sin(p.y*1.1+.7)*sin(p.z*.93+2.1)+.5*sin(p.x*2.3+4.)*sin(p.y*2.1)*sin(p.z*2.4+1.);}').replace('#include <color_fragment>','#include <color_fragment>\nvec3 glowC=vColor;float lm=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,uDye.rgb*(lm*7.+.02),uDye.a*vMt.z);\nfloat lv=0.;if(uLave>0.){float k=smoothstep(.06,.2,diffuseColor.r-diffuseColor.g);lv=k*smoothstep(.13,.0,abs(nz3(vRp*15.)));diffuseColor.rgb*=mix(vec3(.42,.4,.42),vec3(.3,.42,.5),k);}').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.82,.36,vMt.x);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMt.x*.55;')
 .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=rim*(diffuseColor.rgb*.6+vec3(.035,.045,.07))*(1.+vMt.x);outgoingLight=mix(outgoingLight,glowC*3.2,vMt.y)+lv*lv*vec3(2.6,.62,.07);gl_FragColor=vec4(outgoingLight,diffuseColor.a);')};m.customProgramCacheKey=()=>'sk'+(m.skinning?1:0);return m};
function rimMat(o={}){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.66,metalness:.25,...o});m.onBeforeCompile=s=>{if(o.roughness===.85)W.trou(s);s.fragmentShader=s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=rim*(diffuseColor.rgb*.5+vec3(.04,.05,.08));gl_FragColor=vec4(outgoingLight,diffuseColor.a);')};m.customProgramCacheKey=()=>'rim'+(o.roughness===.85?1:0);return m}
const eyeMat=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:0xffffff});
W.actor=(form,tint)=>{const root=new THREE.Group(),a={root,form,ph:Math.random()*9,atk:0,cast:0,dead:0,hit:0,combo:0,side:Math.random()<.5?1:-1,mats:[]},md=MODELS[form],mat=skinMat(md.tx),B=[],rg=md.rig;a.mats.push(mat);
 const bone=(p,x,y,z)=>{const b=new THREE.Bone();b.position.set(x,y,z);(p||root).add(b);B.push(b);return b};const sp={araignee:1,araigneev:1,reine:1,mimic:1}[form],be={scarabee:1,enfoui:1}[form];
 if(form==='loup'){a.loup=1;a.bug=1;a.h=1.15;a.body=bone(null,0,0,0);a.legs=[[.13,.62,.27],[-.13,.62,.27],[.13,.62,-.42],[-.13,.62,-.42]].map((p,i)=>{const l=bone(a.body,...p);l.s=i%2?-1:1;l.i=i;return l});a.head=bone(a.body,0,.86,.46);a.tail=bone(a.body,0,.74,-.55)}
 else if(sp||be){a.bug=1;a.h=.9;a.body=bone(null,0,0,0);a.legs=[];for(let i=0;i<(sp?4:3);i++)for(const s of[1,-1]){const l=bone(a.body,s*(sp?.12:.2),sp?.4:.32,.18-i*.17);l.s=s;l.i=i;a.legs.push(l)}}
 else{const f=a.f=RIG[form],b=f.bulk||1;a.h=1.75*(f.h||1);a.body=bone(null,0,.9,0);const ax=rg?rg.sh[0]:.262*b,ay=rg?rg.sh[1]-.9:.55,az=rg?rg.sh[2]:0,el=rg?-rg.el:-.31,lx=rg?rg.lx:.11*b,kn=rg?rg.ky-.9:-.4;a.head=bone(a.body,0,rg?rg.neck-.9:.66,0);a.armR=bone(a.body,-ax,ay,az);a.foreR=bone(a.armR,0,el,0);a.armL=bone(a.body,ax,ay,az);a.foreL=bone(a.armL,0,el,0);a.legR=bone(null,-lx,.9,0);a.shinR=bone(a.legR,0,kn,0);a.legL=bone(null,lx,.9,0);a.shinL=bone(a.legL,0,kn,0);if(rg){a.armR.rotation.z=-1.5708-rg.ang;a.armL.rotation.z=1.5708+rg.ang} /* corps sculpté bras en croix */
 a.cape=bone(a.body,0,.58,-.16*b);a.cape2=bone(a.cape,0,-.5,-.05);a.hunch=f.hunch||0}
 root.updateMatrixWorld(true);const m=new THREE.SkinnedMesh(W.model(form),mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);m.bind(new THREE.Skeleton(B),new THREE.Matrix4());a.mesh=m;
 if(rg){const c=form!=='azgaroth'&&MODELS['cape_'+form];if(c){const cm=skinMat();a.mats.push(cm);const q=new THREE.SkinnedMesh(W.model('cape_'+form),cm);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;root.add(q);q.bind(m.skeleton,new THREE.Matrix4())}
  a.armR.rotation.z=a.armL.rotation.z=0;for(const[f,s]of[[a.foreR,-1],[a.foreL,1]]){const g=ARMES[form]&&ARMES[form](s);if(!g)continue;const k='arme'+form+s,w=new THREE.Mesh(geoCache[k]||(geoCache[k]=fuse(g)),W.amat||(W.amat=rimMat({roughness:.34,metalness:.6})));w.position.y=-rg.wr-.05;w.castShadow=true;f.add(w);if(form==='azgaroth'){const l=new THREE.Mesh(geoCache.lameA||(geoCache.lameA=fuse([pc(new THREE.ConeGeometry(.085,1.55,4),0xff5a14,0,0,1.06,1.571,0,0,1,1,.5)])),W.lmat||(W.lmat=new THREE.MeshBasicMaterial({vertexColors:true,color:new THREE.Color(2.4,2.4,2.4),toneMapped:false})));w.add(l)}}
  const Y=YEUX[form];if(Y)for(const q of[1,-1]){const e=new THREE.Mesh(geoCache.oeil||(geoCache.oeil=new THREE.SphereGeometry(1,8,6)),new THREE.MeshBasicMaterial({color:new THREE.Color(Y[4]).multiplyScalar(2.6),toneMapped:false}));e.scale.setScalar(Y[3]);e.position.set(q*Y[0],Y[1],Y[2]);a.head.add(e);a.mats.push(e.material)}}
 if(!tint&&form==='heros'&&rg)a.mats[0].userData.dye.value.set(.16,.012,.01,1); /* écharpe rouge sombre */
 if(tint){const c=new THREE.Color(tint).convertSRGBToLinear();for(const q of a.mats)q.userData.dye&&q.userData.dye.value.set(c.r,c.g,c.b,1)}
 if(a.f&&a.f.ghost){mat.transparent=true;mat.opacity=.5;mat.emissive.set(0x204858);m.castShadow=false}
 if(a.f&&a.f.h)root.scale.setScalar(a.f.h);return a};
/* armes tenues par les corps Tripo : pointe vers l'avant (+z), dans le repère de la main */
const YEUX={roi:[.036,.186,.1,.014,0x50ff80],azgaroth:[.036,.2,.12,.014,0xffb020]};
const ARMES={
 roi:s=>s<0?[pc(new THREE.ConeGeometry(.1,1.5,4),0xa8b0c0,0,0,.98,1.571,0,0,1,1,.2),box(.4,.05,.06,0xa08848,0,0,.2),cyl(.024,.024,.36,0x2a1a10,0,0,0,1.57),sph(.042,0xa08848,0,0,-.2)]:null,
 garde:s=>s<0?[pc(new THREE.ConeGeometry(.075,1.3,4),0xc4ccda,0,0,.86,1.571,0,0,1,1,.2),box(.32,.045,.05,0x8a93a6,0,0,.19),cyl(.022,.022,.32,0x2a1a10,0,0,0,1.57),sph(.036,0x8a93a6,0,0,-.18)]:null,
 azgaroth:s=>s<0?[pc(new THREE.ConeGeometry(.16,1.75,4),0x2a2024,0,0,1.12,1.571,0,0,1,1,.22),box(.5,.09,.09,0x3a3034,0,0,.24),cyl(.03,.03,.42,0x1a1010,0,0,0,1.57)]:null};
W.kill=a=>{a.mats.forEach(m=>m.dispose());a.eqg?.forEach(g=>g.dispose());a.mesh.skeleton.dispose()};
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
W.anim=(a,dt,mv,t)=>{a.ph+=dt*(mv?3.6+mv*1.35:1.6);a.k=lerp(a.k||0,mv>0?1:0,1-Math.pow(.0005,dt));const k=a.k,p=a.ph;a.atk=Math.max(0,a.atk-dt/(a.atkT||.35));a.cast=Math.max(0,a.cast-dt/.4);a.hit=Math.max(0,a.hit-dt*5);
 if(a.dead){a.dead+=dt;const q=ease(a.dead*2.4),d=a.side;if(a.bug){a.body.rotation.z=3*q*d;a.body.position.y=.62*q;for(const l of a.legs)l.rotation.z=-l.s*.9*q;return}
  a.body.rotation.set(-1.5*q*d,.25*q,.2*q);a.body.position.y=lerp(.9,.15,q*q);a.legL.rotation.x=(-1.42*d)*q;a.legR.rotation.x=(-1.3*d)*q;a.legL.rotation.z=.18*q;a.legR.rotation.z=-.3*q;a.shinL.rotation.x=.25*q;a.shinR.rotation.x=.7*q;a.legL.position.y=a.legR.position.y=lerp(.9,.14,q*q);a.armR.rotation.set(-.5*q*d,0,-1.3*q);a.armL.rotation.set(.3*q,0,1*q);a.foreR.rotation.x=-.3*q;a.foreL.rotation.x=-.8*q;a.head.rotation.set(.2*q,.5*q,0);a.cape.rotation.x=.1;a.cape2.rotation.x=0;return}
 if(a.loup){const g=Math.max(.0,k),b=Math.sin(a.atk*3.14);for(const l of a.legs)l.rotation.x=Math.sin(p*1.7+(l.i<2?0:2.5)+(l.s>0?0:.7))*.75*g-b*(l.i<2?.9:-.5);a.body.position.y=Math.abs(Math.sin(p*1.7))*.09*g-.05*a.hit;a.body.position.z=b*.55;a.body.rotation.x=Math.sin(p*1.7+.8)*.1*g-b*.22;a.head.rotation.x=-.1+Math.sin(t*1.7+p*.05)*.05+b*.35-g*.12;a.head.rotation.y=(1-k)*Math.sin(t*.7+a.side)*.3;a.tail.rotation.x=.25+g*.6;a.tail.rotation.y=Math.sin(p*1.2)*.25;return}
 if(a.bug){for(const l of a.legs){const o=p*1.5+l.i*2.1+(l.s>0?0:3.14);l.rotation.y=Math.sin(o)*.34*k*l.s;l.rotation.z=Math.max(0,Math.cos(o))*.38*k*l.s}a.body.position.y=Math.sin(p*2)*.025-.05*a.hit;a.body.position.z=Math.sin(a.atk*3.14)*.4;a.body.rotation.x=-Math.sin(a.atk*3.14)*.28;return}
 const f=a.f,g=f.robe,st=f.st&&!g?1-k:0,sw=Math.sin(p),br=Math.sin(t*1.9+p*.02)*.02,q=1-a.atk,wind=a.atk?ease(q/.32):0,hitp=a.atk?ease((q-.32)/.2):0,rec=a.atk?ease((q-.58)/.42):0,pw=wind-hitp,af=hitp-rec;
 a.body.position.y=.9+Math.abs(Math.cos(p))*.045*k-.05*st+br*.5+(f.ghost?.16+Math.sin(p*.8)*.08:0)-.05*af;a.body.rotation.set(a.hunch+.16*k+br-.18*pw+.34*af-.4*a.hit,sw*.14*k,Math.cos(p)*.04*k);a.head.rotation.set(-a.hunch*.75-.08*k-.15*af,0,0);
 const am=g?.38:.78;a.legL.rotation.set(sw*am*k-.3*st,0,.06*st);a.legR.rotation.set(-sw*am*k+.16*st,0,-.06*st);a.shinL.rotation.x=(g?.3:1.15)*Math.max(0,-Math.cos(p))*k+.42*st+.06;a.shinR.rotation.x=(g?.3:1.15)*Math.max(0,Math.cos(p))*k+.34*st+.06;
 const claw=f.wp==='claw';let R=sw*.65*k-.12-a.hunch*.6,L=-sw*.65*k-.12-a.hunch*.6,eR=-.35-.55*k-(claw?.55:.15)*(1-k*.3),eL=-.35-.55*k-(claw?.55:0)*(1-k*.3),zR=-.13,zL=.13;
 if(g){R=-.3-sw*.12*k;L=-.25+sw*.2*k;eR=-.75;eL=-.6}if(f.wp==='great'){eR=-.75;R=-.25+sw*.2*k}if(f.wp==='bow'){L=-.35-sw*.3*k;eL=-.3}
 if(a.atk){const c=claw?a.combo%3:0,tw=c===1?-1:1;if(f.wp==='bow'){a.body.rotation.y=-.9;L=-1.5;eL=0;R=-1.35;eR=-1.9*(1-hitp);zL=.5}
  else{a.body.rotation.y=tw*(-.55*pw+.75*af)*(c===2?0:1);const X=lerp(lerp(-.4,-2.75,wind),.15,hitp),E=lerp(lerp(-.6,-1.25,wind),-.12,hitp),o=v=>lerp(v,-.5,rec);if(c!==1){R=o(X);eR=o(E);zR=-.13-.35*pw+.3*af}if(c!==0||f.wp==='maul'){L=o(X*(f.wp==='maul'?.8:1));eL=o(E);zL=.13+.35*pw-.3*af}}}
 if(a.cast){const c=Math.sin(a.cast*3.14);R=lerp(R,-1.85,c);L=lerp(L,-1.65,c);eR=lerp(eR,-.35,c);eL=lerp(eL,-.4,c);a.body.rotation.x-=.12*c}
 a.armR.rotation.set(R,0,zR);a.armL.rotation.set(L,0,zL);a.foreR.rotation.x=eR;a.foreL.rotation.x=eL;const cw=.08+.42*k+Math.sin(p*1.3)*.05;a.cp=lerp(a.cp||0,cw,1-Math.pow(.01,dt));a.cape.rotation.set(a.cp-a.body.rotation.x*.7,0,sw*.05*k);a.cape2.rotation.x=.12+.3*k+Math.sin(p*1.3-1.2)*.12*(k+.25)};

/* ---- Décors ---- */
const PROPS={
 torche:()=>[cyl(.05,.07,1.5,0x2c2420,0,.75,0),cyl(.2,.1,.22,0x3a322c,0,1.55,0),tor(.19,.03,0x5a4a3a,0,1.62,0,1.57),box(.4,.08,.4,0x24201c,0,.04,0)],
 pilier:c=>[box(1.1,.3,1.1,c,0,.15,0),cyl(.38,.42,2.6,c,0,1.6,0),box(1,.25,1,c,0,2.95,0),tor(.42,.05,c,0,.42,0,1.57)],
 pilierk:c=>[box(1.1,.3,1.1,c,0,.15,0),cyl(.36,.42,1.2,c,0,.9,0),ico(.4,c,.9,.2,.5),ico(.25,c,-.7,.12,.6)],
 tombe:c=>[box(1,.5,2,c,0,.25,0),box(1.1,.12,2.1,c,0,.06,0),box(.8,.02,1.8,0x050404,0,.51,0),box(.12,.1,2,c,.44,.54,0),box(.12,.1,2,c,-.44,.54,0),box(1,.1,.12,c,0,.54,.94),box(1,.1,.12,c,0,.54,-.94)],
 couvercle:c=>[box(1.15,.15,2.15,c),box(.16,.08,1.4,c,0,.1,0),box(.6,.08,.16,c,0,.1,-.3)],
 debris:()=>[0,1,2,3,4,5,6].map(i=>box(.11,.04,.55,0x5a3a20,Math.sin(i*2.4)*.45,.03+i*.008,Math.cos(i*1.9)*.45,0,i*1.3)).concat([tor(.3,.025,0x4a4a50,.15,.05,.1,1.5)]),
 os:()=>[sph(.14,0xc8bc9c,0,.12,0),cyl(.03,.03,.5,0xc0b494,.3,.04,.1,1.57,.5),cyl(.03,.03,.45,0xb8ac8c,-.2,.04,.25,1.57,2),tor(.15,.02,0xc0b494,-.25,.1,-.15,.4)],
 tonneau:()=>[cyl(.3,.3,.8,0x5a3a20,0,.4,0),tor(.31,.025,0x4a4a50,0,.2,0,1.57),tor(.31,.025,0x4a4a50,0,.6,0,1.57)],
 oeuf:()=>[sph(.26,0xc8d0b0,0,.28,0,0,0,0,1,1.3,1),sph(.18,0xb8c4a0,.35,.18,.12,0,0,0,1,1.2,1),sph(.15,0xc0c8a8,-.2,.14,.32)],
 stalag:c=>[pc(new THREE.ConeGeometry(.35,1.7,6),c,0,.8,0),pc(new THREE.ConeGeometry(.22,.9,6),c,.45,.42,.15),pc(new THREE.ConeGeometry(.2,.7,5),c,-.3,.32,.38)],
 arbre:()=>[cyl(.1,.2,1.8,0x3a2c20,0,.9,0,.08),cyl(.04,.09,1.1,0x3a2c20,.35,2,0,0,0,-.7),cyl(.04,.08,1,0x3a2c20,-.3,1.9,.1,.2,0,.7),cyl(.03,.06,.9,0x3a2c20,0,2.2,-.2,-.4)],
 enclume:()=>[box(.5,.5,.4,0x3a2c20,0,.25,0),box(.8,.22,.32,0x50505a,0,.62,0),pc(new THREE.ConeGeometry(.15,.4,6),0x50505a,.55,.65,0,0,0,-1.57)],
 tente:()=>[pc(new THREE.ConeGeometry(2.1,2.6,4),0x4a3e2e,0,1.3,0,0,.78),pc(new THREE.ConeGeometry(.7,1.7,3),0x100c08,0,.8,1.12,0,0,0,1,1,.4),cyl(.05,.05,3,0x3a2a1c,0,1.5,0)],
 etal:()=>[box(2,.12,.9,0x5a3e24,0,.85,0),box(.1,.85,.1,0x4a3018,.9,.42,.35),box(.1,.85,.1,0x4a3018,-.9,.42,.35),cyl(.04,.04,2.3,0x4a3018,.95,1.15,-.4),cyl(.04,.04,2.3,0x4a3018,-.95,1.15,-.4),box(2.3,.06,1.4,0x7a2a20,0,2.25,-.05,.22),sph(.12,0xb02020,-.5,1,0),sph(.12,0x3040c0,-.2,1,.1),box(.3,.2,.2,0xa08040,.45,1,0)],
 coffre:()=>[box(1.1,.5,.7,0x5a3a1c,0,.25,0),cyl(.35,.35,1.1,0x6a4420,0,.5,0,0,0,1.57),box(.12,.7,.74,0x8a7440,.35,.38,0),box(.12,.7,.74,0x8a7440,-.35,.38,0),box(.2,.2,.08,0xc0a050,0,.5,.36)],
 feu:()=>[0,1,2,3,4].map(i=>cyl(.07,.08,1,0x3a2414,Math.sin(i*1.26)*.2,.22,Math.cos(i*1.26)*.2,Math.cos(i*1.26)*.9,0,-Math.sin(i*1.26)*.9)).concat([0,1,2,3,4,5,6,7].map(i=>ico(.17,0x5a564e,Math.sin(i*.785)*.75,.08,Math.cos(i*.785)*.75))),
 arche:c=>[box(.6,3,.7,c,-1.3,1.5,0),box(.6,3,.7,c,1.3,1.5,0),box(3.6,.55,.8,c,0,3.2,0),ico(.3,c,0,3.6,0),box(3.8,.15,1.6,c,0,.07,0)],
 balise:c=>[cyl(1.35,1.45,.12,c,0,.06,0),cyl(1.05,1.05,.05,0x24242c,0,.13,0),tor(1.2,.05,0x8a7440,0,.13,0,1.57)].concat([0,1,2,3].map(i=>box(.3,.75,.3,c,Math.sin(i*1.571+.785)*1.32,.38,Math.cos(i*1.571+.785)*1.32,0,i*1.571+.785)),[0,1,2,3].map(i=>pc(new THREE.ConeGeometry(.2,.25,4),0x8a7440,Math.sin(i*1.571+.785)*1.32,.87,Math.cos(i*1.571+.785)*1.32,0,i*1.571))),
 runes:()=>[tor(.8,.035,0xffffff,0,.17,0,1.57),tor(.38,.03,0xffffff,0,.17,0,1.57)].concat([0,1,2,3,4,5].map(i=>box(.05,.02,.36,0xffffff,Math.sin(i*1.047)*.59,.17,Math.cos(i*1.047)*.59,0,i*1.047+.4))),
 autel:()=>[cyl(.62,.75,.22,0x4a4652,0,.11,0),cyl(.3,.45,.5,0x5a5664,0,.45,0),cyl(.24,.24,.35,0x4a4652,0,.85,0),cyl(.42,.26,.16,0x6a6674,0,1.08,0),tor(.4,.035,0xa08848,0,1.16,0,1.57)].concat([0,1,2,3].map(i=>pc(new THREE.ConeGeometry(.07,.5,4),0x8a7440,Math.sin(i*1.571)*.36,1.4,Math.cos(i*1.571)*.36,Math.cos(i*1.571)*-.25,0,Math.sin(i*1.571)*.25))),
 escalier:c=>[0,1,2,3,4].map(i=>box(2.2,.2,.44,c,0,.02-i*.02,.9-i*.44)).concat([box(.35,1.4,2.4,c,1.25,.6,0),box(.35,1.4,2.4,c,-1.25,.6,0),box(2.2,.04,1.3,0x000000,0,.05,-.55)]),
 stele:()=>[box(.7,2.2,.25,0x8890a4,0,1.1,0),pc(new THREE.ConeGeometry(.5,.5,4),0x8890a4,0,2.4,0,0,.78,0,1,1,.4),box(.9,.2,.5,0x70788c,0,.1,0)]
};
function flameSpots(L,x,y,z,c,p=1){L.torches.push({x,y,z,c:new THREE.Color(c),p,f:Math.random()*9})}

/* ---- Donjon : génération + maillage. g[i]: 0 vide, 1 sol, 2 lave/eau ---- */
/* pose de décors, autels et balise, communs aux donjons et au plein air */
W.outils=(L,wallC,camp)=>{
 const prop=(k,x,z,ry=0,r=0,s=1,c=wallC)=>{const m=MODELS['d_'+k]?new THREE.Mesh(W.model('d_'+k),W.dmat(k,c)):new THREE.Mesh(geoCache['p'+k+c]||(geoCache['p'+k+c]=fuse(PROPS[k](c))),W.pmat||(W.pmat=rimMat({roughness:.85})));m.position.set(x,L.hz?L.hz(x,z):0,z);m.rotation.y=ry;m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;if(k==='tombe'){const q=new THREE.Mesh(W.model('d_couvercle'),W.dmat('couvercle',c));q.position.y=.62;q.castShadow=q.receiveShadow=true;m.add(q);m.lid=q}
  if(!camp&&(k==='tombe'||k==='tonneau'))L.objs.push({ob:k,x,z,m,r:k==='tombe'?.95:.35});L.group.add(m);if(r)W.solid(L,x,z,r);return m};L.prop=prop;
 /* balise de voyage : le cercle de runes s'allume quand elle est découverte */
 L.addAltar=(x,z,k)=>{const A=ALTARS[k],m=prop('autel',x,z,rnd(6),.6),q=new THREE.Mesh(new THREE.OctahedronGeometry(.2,0),new THREE.MeshBasicMaterial({color:new THREE.Color(A.c).multiplyScalar(2.2),toneMapped:false}));q.position.y=1.55;m.add(q);L.objs.push({ob:'autel',k,x,z,m,q,r:.6,c:new THREE.Color(A.c)})};
 L.addWp=(x,z)=>{const m=prop('balise',x,z,.4),q=new THREE.Mesh(geoCache.prunes||(geoCache.prunes=fuse(PROPS.runes())),new THREE.MeshBasicMaterial({color:0x2a2a30,toneMapped:false}));m.add(q);L.wp={x,z,q}};
 L.outil=prop;return prop};
/* on ne garde qu'un donjon dont toutes les salles sont reliées */
W.level=(th,opt={})=>{for(let i=0;;i++){const L=W.build(th,opt);if(opt.camp||opt.arena||i>30)return L;const D=W.flow(L,L.start.cx,L.start.cy),N=L.N;/* un centre occupé par un puits ou un autel : le repère se décale d'une case */for(const r of L.rooms)if(D[r.cy*N+r.cx]>9000){let b=1e9,q;for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)if(D[y*N+x]<9000){const d=Math.hypot(x-r.cx,y-r.cy);if(d<b){b=d;q=[x,y]}}if(q&&b<4){r.ox=r.cx;r.oy=r.cy;[r.cx,r.cy]=q}}if(L.rooms.every(r=>D[r.cy*L.N+r.cx]<9999)&&(!opt.boss||L.end.w>8)&&(L.wp||opt.cave))return L;for(const m of L.mobs)W.kill(m.a);W.free(L)}};
W.build=(th,opt)=>{if(TH[th].ext)return opt.ville?W.dehors(th,opt):W.garnir(W.region(th,opt));if(!opt.camp&&!opt.arena)return W.donjon(th,opt);const t=TH[th],N=opt.camp?16:opt.arena?18:46,g=new Uint8Array(N*N),at=(x,y)=>x<0||y<0||x>=N||y>=N?0:g[y*N+x],set=(x,y,v)=>{if(x>1&&y>1&&x<N-2&&y<N-2)g[y*N+x]=v};
 const L={th,N,g,at,rooms:[],torches:[],solids:new Map(),group:new THREE.Group(),mobs:[],shots:[],zones:[],traps:[],drops:[],npcs:[],objs:[],seen:new Uint8Array(N*N),blk:new Uint8Array(N*N),stairs:null};
 if(opt.camp){for(let y=3;y<13;y++)for(let x=3;x<13;x++)if(Math.hypot(x-7.5,y-7.5)<5.4)set(x,y,1);L.rooms.push({x:3,y:3,w:10,h:10,cx:8,cy:8})}
 else if(opt.arena){for(let y=3;y<15;y++)for(let x=3;x<15;x++)if(Math.abs(x-8.5)+Math.abs(y-8.5)<9)set(x,y,1);L.rooms.push({x:3,y:3,w:12,h:12,cx:8,cy:13},{x:3,y:3,w:12,h:12,cx:8,cy:7})}
 else{const R=L.rooms;let tr=0;while(R.length<(opt.boss?7:10)&&tr++<900){const last=opt.boss&&R.length===6,w=last?9:ri(4,7),h=last?9:ri(4,7),x=ri(3,N-w-4),y=ri(3,N-h-4);if(R.some(r=>x<r.x+r.w+2&&r.x<x+w+2&&y<r.y+r.h+2&&r.y<y+h+2)){if(last&&tr>700)break;continue}R.push({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1)})}
  for(const r of R)for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)set(x,y,1);
  const dig=(a,b)=>{let x=a.cx,y=a.cy;const f=Math.random()<.5,s=()=>{set(x,y,1);set(x+1,y,1);set(x,y+1,1);set(x+1,y+1,1)},X=()=>{while(x!==b.cx){x+=Math.sign(b.cx-x);s()}},Y=()=>{while(y!==b.cy){y+=Math.sign(b.cy-y);s()}};s();f?(X(),Y()):(Y(),X())};
  for(let i=1;i<R.length;i++){let b=0,d=1e9;for(let j=0;j<i;j++){const q=Math.abs(R[i].cx-R[j].cx)+Math.abs(R[i].cy-R[j].cy);if(q<d){d=q;b=j}}dig(R[i],R[b])}
  if(R.length>5)dig(R[2],R[R.length>>1]);
  if(th==='grotte'||th==='sable')for(let k=0;k<2;k++){const c=[];for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++)if(!at(x,y)&&(at(x+1,y)||at(x-1,y)||at(x,y+1)||at(x,y-1))&&Math.random()<.3)c.push([x,y]);c.forEach(q=>set(...q,1))}
  if(th==='forge'||th==='temple')for(const r of R.slice(1)){if(r.w<6||r.h<6)continue;const px=r.x+1+ri(0,1),py=r.y+1+ri(0,1);for(let y=0;y<2;y++)for(let x=0;x<2;x++)if(Math.abs(px+x-r.cx)>1||Math.abs(py+y-r.cy)>1)set(px+x,py+y,2)}
  /* départ = salle 0, arrivée = la plus lointaine (ou la grande salle du boss) */
  const D=W.flow(L,R[0].cx,R[0].cy);let e=R.length-1;if(!opt.boss||R[e].w<9)for(let i=1;i<R.length;i++)if(D[R[i].cy*N+R[i].cx]>D[R[e].cy*N+R[e].cx])e=i;L.end=R[e]}
 L.start=L.rooms[0];
 W.mailler(L,t,th,opt);
 const wallC=new THREE.Color(t.mur[1]).getHex();
 const prop=W.outils(L,wallC,opt.camp);
 const free=(x,y)=>at(x,y)===1;
 /* pas de décor dans un autre */
 const room=(x,z,r)=>{for(const l of L.solids.values())for(const s of l)if(Math.hypot(s[0]-x,s[1]-z)<s[2]+r+.35)return false;return true};
 if(opt.camp){prop('feu',16,16,0,.9);flameSpots(L,16,.4,16,t.torch,2.2);
  prop('tente',10.4,13,.6,1.7);prop('tente',13.6,9.6,.2,1.7);prop('etal',20.4,11,-.5,1.1);prop('enclume',22,17.6,1,.6);prop('tonneau',23,19.5,0,.4);prop('tonneau',22.6,20.4,0,.4);prop('coffre',11,18.6,1.2,.7);prop('arbre',8.6,20,0,.3,1.4);prop('arbre',24,13.5,2,.3,1.2);
  prop('arche',17,8.4,0,0,1,0x5c6070);W.solid(L,15.7,8.4,.5);W.solid(L,18.3,8.4,.5);L.portal={x:17,z:8.4};L.addWp(17,22.6);for(const[x,z]of[[19,14],[13,20.6],[14.6,8.6],[19.4,8.6]]){prop('torche',x,z,0,.25);flameSpots(L,x,1.7,z,t.torch)}}
 else{for(const r of L.rooms){const el=r===L.end,st=r===L.start;
   const cand=[];for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)if(free(x,y)&&!(Math.abs(x-r.cx)<2&&Math.abs(y-r.cy)<2))cand.push([x,y,!at(x-1,y)||!at(x,y-1)]);
   cand.sort(()=>Math.random()-.5);const wall=cand.filter(q=>q[2]),mid=cand.filter(q=>!q[2]&&at(q[0]+1,q[1])&&at(q[0],q[1]+1));
   for(let i=0;i<(r.w>5?3:2)&&wall.length;i++){const[x,y]=wall.pop(),px=x*CS+(at(x-1,y)?1:.45),pz=y*CS+(at(x,y-1)?1:.45);if(th==='trone'){prop('stele',px,pz,.78,.5)}else prop('torche',px,pz,0,.25);flameSpots(L,px,th==='trone'?1.6:1.7,pz,t.torch,1)}
   const P={crypte:['tombe','pilier','pilierk'],grotte:['stalag','oeuf','stalag'],sable:['tombe','pilierk','pilier','arbre'],temple:['pilier','pilierk'],forge:['pilier','enclume'],trone:[]}[th];
   if(!st&&P.length)for(let i=0;i<(el?3:ri(1,2))&&mid.length;i++){const[x,y]=mid.pop(),k=pick(P);if(!room(x*CS+1,y*CS+1,k==='tombe'?1.1:.7))continue;prop(k,x*CS+1,y*CS+1,ri(0,3)*1.57,{tombe:.95,pilier:.6,pilierk:.7,stalag:.5,arbre:.3,enclume:.6,oeuf:0}[k]||0)}
   for(let i=0;i<3&&cand.length;i++){const[x,y]=cand.pop();if(th==='trone')break;const k=th==='grotte'?pick(['os','oeuf']):pick(['os','tonneau','tonneau']);const X=x*CS+rnd(.6,1.4),Z=y*CS+rnd(.6,1.4);if(room(X,Z,.35))prop(k,X,Z,rnd(6),k==='tonneau'?.35:0)}}
  if(L.end){const c=L.rooms.filter(r=>r!==L.start&&r!==L.end),r=c[ri(0,c.length-1)];if(r){L.wpRoom=r;L.addWp(r.cx*CS+1,r.cy*CS+1)}}
  {const R=L.rooms.filter(r=>r!==L.start&&r!==L.end&&r!==L.wpRoom).sort(()=>Math.random()-.5).slice(0,opt.boss?1:2);for(const r of R)for(let i=0;i<25;i++){const x=ri(r.x+1,r.x+r.w-2)*CS+1,z=ri(r.y+1,r.y+r.h-2)*CS+1;if(W.walk(L,x,z)&&W.walk(L,x+1.2,z)&&W.walk(L,x,z+1.2)&&room(x,z,.8)){L.addAltar(x,z,pick(Object.keys(ALTARS)));break}}}
  if(opt.stairs){const e=L.end;L.stairs={x:e.cx*CS+1,z:e.cy*CS+1};prop('escalier',L.stairs.x,L.stairs.z,.78)}}
 return L};
/* maillage d'un donjon : sols, murs, dessus des murs qui se perdent dans le noir */
W.mailler=(L,t,th,opt)=>{L.maille=[];
 /* maillage : sols, murs. Les murs qui cacheraient le sol à la caméra sont abaissés. */
 const N=L.N,at=L.at,F=[],Wl=[],Tp=[],Lq=[];const quad=(A,a,b,c,d,n,uv)=>A.push([a,b,c,d,n,uv]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=at(x,y),X=x*CS,Z=y*CS;
  if(v){quad(v===2?Lq:F,[X,v===2?-.25:0,Z],[X,v===2?-.25:0,Z+CS],[X+CS,v===2?-.25:0,Z+CS],[X+CS,v===2?-.25:0,Z],[0,1,0],[X/5.5,Z/5.5,(X+CS)/5.5,(Z+CS)/5.5]);
   if(v===1)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(at(x+dx,y+dy)===2||(opt.arena&&!at(x+dx,y+dy))){const h=opt.arena?-5:-.4;const a=dx?X+(dx>0?CS:0):X,b=dy?Z+(dy>0?CS:0):Z;const p=dx?[[a,h,dx>0?Z+CS:Z],[a,h,dx>0?Z:Z+CS],[a,0,dx>0?Z:Z+CS],[a,0,dx>0?Z+CS:Z]]:[[dy>0?X:X+CS,h,b],[dy>0?X+CS:X,h,b],[dy>0?X+CS:X,0,b],[dy>0?X:X+CS,0,b]];quad(Wl,...p,[dx,0,dy],[0,0,.5,-h/4])}}
  else if(!opt.arena){let near=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(at(x+i,y+j))near=1;if(!near)continue;
   const hid=at(x-1,y)||at(x,y-1)||at(x-1,y-1)||at(x-2,y)||at(x,y-2),h=hid?(opt.camp?.5:th==='grotte'?.7+((x*7+y*13)%4)*.12:.95):(th==='grotte'||opt.camp?2.4+((x*7+y*13)%5)*.35:3.3);L['h'+(y*N+x)]=h;
   quad(Tp,[X,h,Z],[X,h,Z+CS],[X+CS,h,Z+CS],[X+CS,h,Z],[0,1,0],[X/4,Z/4,(X+CS)/4,(Z+CS)/4]);Tp[Tp.length-1][6]=[[x,y],[x,y+1],[x+1,y+1],[x+1,y]].map(([a,b])=>at(a,b)||at(a-1,b)||at(a,b-1)||at(a-1,b-1)?.62:0);
   for(const[dx,dy]of[[1,0],[0,1],[-1,0],[0,-1]]){const u=dx?Z/4:X/4;const p=dx?[[X+(dx>0?CS:0),0,dx>0?Z+CS:Z],[X+(dx>0?CS:0),0,dx>0?Z:Z+CS],[X+(dx>0?CS:0),h,dx>0?Z:Z+CS],[X+(dx>0?CS:0),h,dx>0?Z+CS:Z]]:[[dy>0?X:X+CS,0,Z+(dy>0?CS:0)],[dy>0?X+CS:X,0,Z+(dy>0?CS:0)],[dy>0?X+CS:X,h,Z+(dy>0?CS:0)],[dy>0?X:X+CS,h,Z+(dy>0?CS:0)]];if(at(x+dx,y+dy)||dx+dy>0)quad(Wl,...p,[dx,0,dy],[u,0,u+.5,h/4])}}}
 const build=(Q,mat,rc=true,cast=false)=>{if(!Q.length)return;const n=Q.length,P=new Float32Array(n*12),No=new Float32Array(n*12),U=new Float32Array(n*8),I=new Uint32Array(n*6);Q.forEach((q,i)=>{for(let k=0;k<4;k++){P.set(q[k],i*12+k*3);No.set(q[4],i*12+k*3)}const[u,v,u2,v2]=q[5];U.set(q[4][1]?[u,v,u,v2,u2,v2,u2,v]:[u,v,u2,v,u2,v2,u,v2],i*8);I.set([0,1,2,0,2,3].map(k=>k+i*4),i*6)});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(No,3));G.setAttribute('uv',new THREE.BufferAttribute(U,2));G.setIndex(new THREE.BufferAttribute(I,1));if(Q[0][6]){const C=new Float32Array(n*12);Q.forEach((q,i)=>{for(let k=0;k<12;k++)C[i*12+k]=q[6][k/3|0]});G.setAttribute('color',new THREE.BufferAttribute(C,3))}const m=new THREE.Mesh(G,mat);m.receiveShadow=rc;m.castShadow=cast;L.group.add(m);(L.maille=L.maille||[]).push(m);return m};
 const mt=(a,o={})=>{const q=T(a);return new THREE.MeshStandardMaterial({map:q.map,bumpMap:q.bump,bumpScale:.05,roughness:.82,metalness:.06,side:THREE.DoubleSide,...o})};
 build(F,mt(t.sol,{roughness:th==='temple'||th==='trone'?.42:.8}));const mm=mt(t.mur),mh=mt(t.mur,{vertexColors:true});mm.onBeforeCompile=mh.onBeforeCompile=s=>W.trou(s,'.95');mm.customProgramCacheKey=()=>'mur';mh.customProgramCacheKey=()=>'murh';build(Wl,mm,true,true);build(Tp,mh);
 if(Lq.length){if(th==='forge'){const q=T(['lave',0x240804,'#111']);L.lq=build(Lq,new THREE.MeshBasicMaterial({map:q.map,color:0xffb090}),false)}else L.lq=build(Lq,new THREE.MeshStandardMaterial({color:0x0c3a40,roughness:.08,metalness:.5,emissive:0x04181c}),true)}
 L.libre=(x,z,r)=>{for(const l of L.solids.values())for(const s of l)if(Math.hypot(s[0]-x,s[1]-z)<s[2]+r+.35)return false;return true}};
W.solid=(L,x,z,r)=>{for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=(Math.floor(z/CS)+j)*L.N+Math.floor(x/CS)+i;(L.solids.get(k)||L.solids.set(k,[]).get(k)).push([x,z,r]);const a=Math.floor(x/CS)+i,b=Math.floor(z/CS)+j;if(Math.hypot(a*CS+1-x,b*CS+1-z)<r+.15)L.blk[k]=1}};
/* retire un obstacle détruit */
W.unsolid=(L,x,z)=>{for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=Math.floor(x/CS)+i,b=Math.floor(z/CS)+j,k=b*L.N+a,l=L.solids.get(k);if(!l)continue;const n=l.filter(s=>s[0]!==x||s[1]!==z);L.solids.set(k,n);L.blk[k]=n.some(s=>Math.hypot(a*CS+1-s[0],b*CS+1-s[1])<s[2]+.15)?1:0}};
W.flow=(L,cx,cy,max=9999)=>{const N=L.N,D=new Int16Array(N*N).fill(9999),Q=[cy*N+cx];D[Q[0]]=0;for(let h=0;h<Q.length;h++){const k=Q[h],d=D[k]+1;if(d>max)break;for(const o of[1,-1,N,-N]){const j=k+o;if(L.g[j]===1&&!L.blk[j]&&D[j]>d){D[j]=d;Q.push(j)}}}return D};
W.walk=(L,x,z)=>L.at(Math.floor(x/CS),Math.floor(z/CS))===1;
W.move=(L,o,dx,dz,r=.35)=>{const ok=(x,z)=>W.walk(L,x+r,z+r)&&W.walk(L,x-r,z+r)&&W.walk(L,x+r,z-r)&&W.walk(L,x-r,z-r);if(!ok(o.x,o.z)&&W.walk(L,o.x,o.z)){/* à cheval sur un coin : tout serait refusé, on la ramène au milieu de sa case */const a=(Math.floor(o.x/CS)+.5)*CS-o.x,b=(Math.floor(o.z/CS)+.5)*CS-o.z,l=Math.hypot(a,b),v=Math.min(1,Math.max(.04,Math.hypot(dx,dz))/l);o.x+=a*v;o.z+=b*v;return}if(ok(o.x+dx,o.z))o.x+=dx;if(ok(o.x,o.z+dz))o.z+=dz;const s=L.solids.get(Math.floor(o.z/CS)*L.N+Math.floor(o.x/CS));if(s)for(const[x,z,q]of s){const a=o.x-x,b=o.z-z,d=Math.hypot(a,b),m=q+r;if(d<m&&d>.001){const nx=x+a/d*m,nz=z+b/d*m;if(ok(nx,nz)){o.x=nx;o.z=nz}/* glisse autour de l'obstacle */const tx=-b/d,tz=a/d,g=(tx*dx+tz*dz>=0?1:-1)*Math.hypot(dx,dz)*.6;if(ok(o.x+tx*g,o.z+tz*g)){o.x+=tx*g;o.z+=tz*g}}}};
W.los=(L,x,z,X,Z)=>{const d=Math.hypot(X-x,Z-z),n=Math.ceil(d/.7);for(let i=1;i<n;i++){const a=Math.floor(lerp(x,X,i/n)/CS),b=Math.floor(lerp(z,Z,i/n)/CS);if(!L.at(a,b)||L.dr&&L.dr[b*L.N+a]===1)return false}return true};
/* passage à pied : ni eau, ni lave, ni gros obstacle */
W.clear=(L,x,z,X,Z)=>{const n=Math.ceil(Math.hypot(X-x,Z-z)/.5);for(let i=1;i<=n;i++){const k=Math.floor(lerp(z,Z,i/n)/CS)*L.N+Math.floor(lerp(x,X,i/n)/CS);if(L.g[k]!==1||L.blk[k])return false}return true};
W.show=L=>{if(W.cur)W.scene.remove(W.cur.group);W.cur=L;W.scene.add(L.group);const t=TH[L.th];W.scene.background.set(t.fog).convertSRGBToLinear();W.scene.fog.color.copy(W.scene.background);W.hemi.intensity=t.hemi;W.hemi.color.set(t.sky);W.moon.intensity=t.moon;W.moon.color.set(t.sky);W.hero.intensity=L.th==='camp'?.55:L.ville?.75:t.ext?.8:L.th==='trone'?1.2:1.5;W.hero.distance=t.ext||L.th==='camp'||L.th==='trone'?15:11.5;W.scene.fog.near=t.fn||24;W.scene.fog.far=t.ff||40;W.nuit=0;for(const d of W.decals)d.visible=false;W.pa.n=W.pb.n=0;W.bolts.length=0};
W.free=L=>{for(const h of L.herbe||[])h.m.dispose();const keep=new Set(Object.values(geoCache).flatMap(g=>g.isBufferGeometry?[g]:Object.values(g)));L.group.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!keep.has(o.geometry))o.geometry.dispose()})};

/* ---- Particules, éclairs, marques au sol ---- */
W.initFx=()=>{const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'rgba(255,255,255,1)');d.addColorStop(.3,'rgba(255,255,255,.62)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 const mk=(max,add)=>{const g=new THREE.BufferGeometry(),p={max,n:0,P:new Float32Array(max*3),C:new Float32Array(max*4),S:new Float32Array(max),V:new Float32Array(max*3),L:new Float32Array(max*2),K:new Float32Array(max*4),B:new Float32Array(max*3)};g.setAttribute('position',p.ap=new THREE.BufferAttribute(p.P,3));g.setAttribute('col',p.ac=new THREE.BufferAttribute(p.C,4));g.setAttribute('sz',p.as=new THREE.BufferAttribute(p.S,1));
  const m=new THREE.ShaderMaterial({uniforms:{t:{value:soft},h:{value:800},uk:{value:1},gm:{value:1}},transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,vertexShader:'attribute vec4 col;attribute float sz;varying vec4 c;uniform float h;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=sz*h/-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform sampler2D t;uniform float uk,gm;varying vec4 c;void main(){gl_FragColor=vec4(pow(max(c.rgb,0.),vec3(gm))*uk,c.a*texture2D(t,gl_PointCoord).a);}'});p.m=m;p.o=new THREE.Points(g,m);p.o.frustumCulled=false;p.o.renderOrder=add?5:4;W.scene.add(p.o);return p};
 W.pa=mk(UL?7000:2600,true);W.pb=mk(UL?1800:700,false);
 const bg=new THREE.BufferGeometry();W.bv=new Float32Array(900*6*3);W.bc=new Float32Array(900*6*3);bg.setAttribute('position',W.bp=new THREE.BufferAttribute(W.bv,3));bg.setAttribute('color',W.bq=new THREE.BufferAttribute(W.bc,3));W.bm=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));W.bm.frustumCulled=false;W.bm.renderOrder=6;W.scene.add(W.bm);W.bolts=[];
 const ring=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),d=g.createRadialGradient(64,64,10,64,64,62);d.addColorStop(0,'rgba(255,255,255,.18)');d.addColorStop(.86,'rgba(255,255,255,.4)');d.addColorStop(.93,'rgba(255,255,255,1)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
 const splat=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';for(let i=0;i<34;i++){const a=rnd(6.28),d=Math.pow(Math.random(),1.6)*52;g.globalAlpha=.55;g.beginPath();g.arc(64+Math.cos(a)*d,64+Math.sin(a)*d,rnd(2,15-d*.2),0,7);g.fill()}return new THREE.CanvasTexture(c)})();
 const pl=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);W.rings=[];for(let i=0;i<46;i++){const m=new THREE.Mesh(pl,new THREE.MeshBasicMaterial({map:ring,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.visible=false;m.renderOrder=2;W.scene.add(m);W.rings.push(m)}
 W.decals=[];W.di=0;for(let i=0;i<50;i++){const m=new THREE.Mesh(pl,new THREE.MeshStandardMaterial({map:splat,transparent:true,depthWrite:false,color:0x5a0a08,roughness:.35,polygonOffset:true,polygonOffsetFactor:-2}));m.visible=false;m.renderOrder=1;W.scene.add(m);W.decals.push(m)}};
/* p(x,y,z, vx,vy,vz, vie, taille, couleurDébut, couleurFin, gravité, alpha) */
W.p=(x,y,z,vx,vy,vz,l,s,c,e,gr=0,al=1,norm)=>{const p=norm?W.pb:W.pa;if(p.n>=p.max)return;const i=p.n++;p.P[i*3]=x;p.P[i*3+1]=y;p.P[i*3+2]=z;p.V[i*3]=vx;p.V[i*3+1]=vy;p.V[i*3+2]=vz;p.L[i*2]=p.L[i*2+1]=l;p.K[i*4]=s;p.K[i*4+1]=gr;p.K[i*4+2]=al;const a=p.B;p.C[i*4]=c[0];p.C[i*4+1]=c[1];p.C[i*4+2]=c[2];a[i*3]=e[0];a[i*3+1]=e[1];a[i*3+2]=e[2]};
W.updP=(p,dt)=>{for(let i=0;i<p.n;i++){p.L[i*2]-=dt;if(p.L[i*2]<=0){const j=--p.n;if(i!==j){for(let k=0;k<3;k++){p.P[i*3+k]=p.P[j*3+k];p.V[i*3+k]=p.V[j*3+k];p.B[i*3+k]=p.B[j*3+k]}for(let k=0;k<4;k++){p.C[i*4+k]=p.C[j*4+k];p.K[i*4+k]=p.K[j*4+k]}p.L[i*2]=p.L[j*2];p.L[i*2+1]=p.L[j*2+1]}i--;continue}
  p.V[i*3+1]-=p.K[i*4+1]*dt;for(let k=0;k<3;k++){p.P[i*3+k]+=p.V[i*3+k]*dt}if(p.P[i*3+1]<.03){p.P[i*3+1]=.03;p.V[i*3]*=.8;p.V[i*3+2]*=.8;p.V[i*3+1]=0}
  const q=p.L[i*2]/p.L[i*2+1],f=dt*3/p.L[i*2+1];for(let k=0;k<3;k++)p.C[i*4+k]=lerp(p.C[i*4+k],p.B[i*3+k],Math.min(1,f));p.C[i*4+3]=p.K[i*4+2]*(q>.85?(1-q)/.15:Math.min(1,q*1.6));p.S[i]=p.K[i*4]*(.5+.5*q)}
 p.o.geometry.setDrawRange(0,p.n);p.ap.needsUpdate=p.ac.needsUpdate=p.as.needsUpdate=true;p.m.uniforms.h.value=W.r.getPixelRatio()*W.h/(2*Math.tan(W.cam.fov*Math.PI/360))};
const COL={feu:[[1,.62,.2],[.75,.08,.01]],foudre:[[.75,.85,1],[.15,.25,1]],froid:[[.7,.95,1],[.1,.4,.8]],poison:[[.5,1,.25],[.05,.35,.02]],phys:[[1,.95,.8],[.5,.4,.3]],ombre:[[.65,.35,1],[.15,.02,.35]],sang:[[.45,.02,.01],[.2,0,0]],or:[[1,.8,.3],[.6,.3,0]]};
W.flame=(x,z,s=1,el='feu',y=.1)=>{const[c,e]=COL[el],u=W.quality>2;W.p(x+rnd(-.42,.42)*s,y,z+rnd(-.42,.42)*s,rnd(-.2,.2),rnd(1.4,3.4)*s,rnd(-.2,.2),rnd(.3,.7),rnd(.45,.85)*s*(u?.7:.95),el==='feu'?(u?[.8,.36,.08]:[.9,.48,.14]):c,e,-1,u?.24:.42)};
W.burst=(x,y,z,el,n,sp=4,s=.35)=>{const[c,e]=COL[el];if(W.quality>2)n*=1.8;for(let i=0;i<n;i++){const a=rnd(6.28),b=rnd(-.2,1),v=rnd(.3,1)*sp;W.p(x,y,z,Math.cos(a)*v,b*v,Math.sin(a)*v,rnd(.25,.7),rnd(.4,1)*s,c,e,6)}};
W.blood=(x,y,z,n,c)=>{const q=c||COL.sang[0];for(let i=0;i<n;i++){const a=rnd(6.28),v=rnd(.5,3);W.p(x,y,z,Math.cos(a)*v,rnd(1,4),Math.sin(a)*v,rnd(.4,.8),rnd(.08,.2),q,q,11,.9,1)}};
W.smoke=(x,y,z,s=1)=>W.p(x,y,z,rnd(-.3,.3),rnd(.4,1),rnd(-.3,.3),rnd(.8,1.6),s,[.07,.06,.06],[.02,.02,.02],-.2,.3,1);
W.decal=(x,z,s,c=0x5a0a08)=>{const m=W.decals[W.di++%W.decals.length];m.visible=true;m.position.set(x,.015+(W.di%20)*.0006,z);m.rotation.y=rnd(6);m.scale.setScalar(s);m.material.color.set(c)};
W.bolt=(x,y,z,X,Y,Z,w=.09,c=[.7,.82,1],life=.16)=>{const n=Math.max(3,Math.ceil(Math.hypot(X-x,Z-z)/.55)),P=[];for(let i=0;i<=n;i++){const t=i/n,j=i&&i<n?.27:0;P.push([lerp(x,X,t)+rnd(-j,j),Math.max(.05,lerp(y,Y,t)+rnd(-j,j)),lerp(z,Z,t)+rnd(-j,j)])}W.bolts.push({P,w,c,l:life,m:life})};
W.updBolts=dt=>{let k=0;const V=W.bv,C=W.bc,seg=(a,b,w,c,f)=>{if(k>=900)return;const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],/* ruban tourné vers la caméra */nx=dy*.5-dz*.74,ny=(dz-dx)*.5,nz=dx*.74-dy*.5,l=w/(Math.hypot(nx,ny,nz)||1),X=nx*l,Y=ny*l,Z=nz*l,o=k*18,q=[a[0]-X,a[1]-Y,a[2]-Z,a[0]+X,a[1]+Y,a[2]+Z,b[0]+X,b[1]+Y,b[2]+Z,a[0]-X,a[1]-Y,a[2]-Z,b[0]+X,b[1]+Y,b[2]+Z,b[0]-X,b[1]-Y,b[2]-Z];for(let i=0;i<18;i++){V[o+i]=q[i];C[o+i]=c[i%3]*f}k++};
 for(let i=W.bolts.length-1;i>=0;i--){const b=W.bolts[i];b.l-=dt;if(b.l<=0){W.bolts.splice(i,1);continue}const f=b.l/b.m;for(let j=0;j<b.P.length-1;j++){seg(b.P[j],b.P[j+1],b.w*4,[b.c[0]*.13,b.c[1]*.16,b.c[2]*.42],f);seg(b.P[j],b.P[j+1],b.w,[1,1,1],f)}}
 W.bm.geometry.setDrawRange(0,k*6);W.bp.needsUpdate=W.bq.needsUpdate=true};
W.lights=[];W.light=(x,y,z,c,i,d=9)=>W.lights.push([x,y,z,c,i,d]);const LC={};const lcol=c=>LC[c]||(LC[c]=new THREE.Color(...COL[c][0]));
W.frame=(L,px,pz,dt,t)=>{W.uHe.value.set(px,.9,pz);
 for(const f of L.torches){const d=Math.hypot(f.x-px,f.z-pz);if(d>21)continue;f.f+=dt;if(Math.random()<dt*(W.quality>2?62:W.quality?34:18)*f.p){const c=[f.c.r,f.c.g,f.c.b];W.p(f.x+rnd(-.09,.09)*f.p,f.y,f.z+rnd(-.09,.09)*f.p,0,rnd(.8,1.7)*Math.sqrt(f.p),0,rnd(.3,.6),rnd(.28,.5)*Math.sqrt(f.p)*1.2,c,[c[0]*.6,c[1]*.12,c[2]*.35],-1,.7)}if(f.sm&&Math.random()<dt*9)W.p(f.x+rnd(-.5,.5),f.y+1.2,f.z+rnd(-.5,.5),rnd(.1,.7),rnd(1,2),rnd(-.6,0),rnd(1.6,3),rnd(1.6,3),[.10,.08,.075],[.03,.03,.03],-.1,.3,1);W.lights.push([f.x,f.y+.4,f.z,f.c,(1.3+Math.sin(f.f*11)*.12+Math.sin(f.f*23)*.08)*Math.sqrt(f.p),9*Math.sqrt(f.p),2])}
 W.lights.sort((a,b)=>(Math.hypot(a[0]-px,a[2]-pz)+(a[6]||0)-a[4])-(Math.hypot(b[0]-px,b[2]-pz)+(b[6]||0)-b[4]));
 W.pool.forEach((l,i)=>{const q=W.lights[i];if(q){l.position.set(q[0],q[1],q[2]);l.color.copy(q[3]);l.intensity=q[4]*1.5;l.distance=q[5]}else l.intensity=0});W.lights.length=0;
 if(L.lq&&L.th==='forge')L.lq.material.map.offset.set(t*.008,t*.005);
 if(W.quality>2){W.hero.position.set(px+.7,3.7,pz+.7);W.ambiance(L,px,pz,dt)}else W.hero.position.set(px,2.6,pz);W.moon.position.set(px-5,17,pz-3);W.moon.target.position.set(px,0,pz);
 W.look.lerp(new V3(px,.7,pz),1-Math.pow(.0006,dt));W.shake=Math.max(0,W.shake-dt*2.2);const s=W.shake*W.shake*.45,D=W.dist*(W.zoom||1);
 W.cam.position.set(W.look.x+D*.5+rnd(-s,s),W.look.y+D*.74+rnd(-s,s),W.look.z+D*.5+rnd(-s,s));W.cam.lookAt(W.look.x,W.look.y,W.look.z);
 if(TH[L.th].ext)W.meteo(L,px,pz,dt,t);{/* le ciel s'assombrit pendant une éclipse */const q=TH[L.th],n=W.nuit=lerp(W.nuit||0,L.eclipse?1:0,1-Math.pow(.3,dt));const ci=L.ciel||(L.th==='grotte'?W.C2:0)||(q.ext||L.th==='camp'||L.th==='trone'?W.C1:W.C0);W.moon.intensity=q.moon*(1-.72*n)*ci.m+(L.fla||0);W.hemi.intensity=q.hemi*(1-.6*n)*ci.h+(L.fla||0)*.25;if(n>.01)W.moon.color.set(q.sky).lerp(_rouge,n);else if(ci.c){W.moon.color.set(q.sky).lerp(ci.c,ci.k)}}
 W.updP(W.pa,dt);W.updP(W.pb,dt);W.updBolts(dt);W.draw(t)};
W.C1={m:1,h:1};W.C0={m:.42,h:.55};W.C2={m:.75,h:1};
const _rouge=new THREE.Color(0xff3010);

/* ---- Image finale : lumière qui déborde, contraste, vignette. Se désactive seule si l'appareil ne suit pas ---- */
W.initPost=()=>{const r=W.r,gl=r.getContext();W.post=null;if(!r.capabilities.isWebGL2)return;const hf=gl.getExtension('EXT_color_buffer_half_float')||gl.getExtension('EXT_color_buffer_float'),type=hf?THREE.HalfFloatType:THREE.UnsignedByteType,o={type,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false};
 const test=new THREE.WebGLRenderTarget(8,8,o);r.setRenderTarget(test);const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;r.setRenderTarget(null);test.dispose();if(!ok)return;
 const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(f,un)=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false});
 const P=W.post={o,sc:new THREE.Scene(),cam:new THREE.Camera(),q:new THREE.Mesh(new THREE.PlaneGeometry(2,2)),
 br:mk('uniform sampler2D t;varying vec2 u;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.3,l),1.);}',{t:{value:null}}),
 bl:mk('uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new THREE.Vector2()}}),
 co:mk(`uniform sampler2D t,b1,b2;uniform float e,hp,tm,fl;varying vec2 u;
vec3 aces(vec3 c){c*=e/.6;mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(b*c,0.,1.);}
void main(){vec3 c=texture2D(t,u).rgb+texture2D(b1,u).rgb*.34+texture2D(b2,u).rgb*.34;c=aces(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.06);c+=mix(vec3(-.003,-.001,.003),vec3(.012,.004,-.01),smoothstep(.0,.6,l));c=pow(max(c,0.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);
vec2 v=u-.5;float g=dot(v,v);c*=1.-g*.75;c=mix(c,vec3(.42,.0,.0),hp*smoothstep(.12,.5,g)*(.55+.2*sin(tm*5.)));c+=fl*vec3(.5,.06,.02)*g;c+=(fract(sin(dot(u*vec2(913.,717.)+tm,vec2(12.98,78.23)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b1:{value:null},b2:{value:null},e:{value:1.08},hp:{value:0},tm:{value:0},fl:{value:0}})};P.sc.add(P.q);P.q.frustumCulled=false};
W.sizePost=()=>{const P=W.post;if(!P)return;for(const k of['A','B1','B1b','B2','B2b'])if(P[k]){P[k].dispose();P[k]=null}if(W.quality<1)return;const z=new THREE.Vector2();W.r.getDrawingBufferSize(z);const w=z.x,h=z.y;P.A=new THREE.WebGLMultisampleRenderTarget(w,h,{...P.o,stencilBuffer:false});P.A.samples=W.quality>2?Math.min(8,W.r.capabilities.isWebGL2?W.r.getContext().getParameter(W.r.getContext().MAX_SAMPLES):4):W.quality>1?4:2;{const r=W.r,gl=r.getContext();while(gl.getError()&&!gl.isContextLost());r.setRenderTarget(P.A);r.clear();const bad=gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE;r.setRenderTarget(null);if(bad||gl.getError()){P.A.dispose();P.A=new THREE.WebGLRenderTarget(w,h,P.o)}}const m=(d)=>new THREE.WebGLRenderTarget(Math.max(4,w/d|0),Math.max(4,h/d|0),{...P.o,depthBuffer:false});P.B1=m(4);P.B1b=m(4);P.B2=m(12);P.B2b=m(12)};
W.hpFx=0;W.hurtFx=0;
W.draw=t=>{const P=W.post,r=W.r;const on=!!(P&&P.A);W.pa.m.uniforms.uk.value=on?1.7:1;W.pa.m.uniforms.gm.value=on?1.75:1;W.pb.m.uniforms.gm.value=on?2.1:1;if(!on){r.toneMapping=THREE.ACESFilmicToneMapping;r.render(W.scene,W.cam);return}r.toneMapping=THREE.NoToneMapping;const go=(m,src,to)=>{P.q.material=m;m.uniforms.t.value=src;r.setRenderTarget(to);r.render(P.sc,P.cam)},sh=r.shadowMap.autoUpdate;
 r.setRenderTarget(P.A);r.render(W.scene,W.cam);r.shadowMap.autoUpdate=false;go(P.br,P.A.texture,P.B1);const D=P.bl.uniforms.d.value,bl=(a,b)=>{D.set(1/a.width,0);go(P.bl,a.texture,b);D.set(0,1/a.height);go(P.bl,b.texture,a)};bl(P.B1,P.B1b);D.set(0,0);go(P.bl,P.B1.texture,P.B2);bl(P.B2,P.B2b);bl(P.B2,P.B2b);
 const U=P.co.uniforms;U.b1.value=P.B1.texture;U.b2.value=P.B2.texture;U.hp.value=W.hpFx;U.fl.value=W.hurtFx;U.tm.value=t%60;go(P.co,P.A.texture,null);r.shadowMap.autoUpdate=sh};
/* ultra : nappes de brume au sol et poussières (ou braises) en suspension */
W.ambiance=(L,px,pz,dt)=>{const f=L.th==='forge',q=TH[L.th],c=new THREE.Color(q.sky);if(Math.random()<dt*7){const a=rnd(6.28),r=rnd(2,14),x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r;if(L.at(Math.floor(x/CS),Math.floor(z/CS)))W.p(x,rnd(.15,.5),z,rnd(-.25,.25),0,rnd(-.25,.25),rnd(5,8),rnd(3,5.5),[c.r*.34,c.g*.34,c.b*.34],[c.r*.3,c.g*.3,c.b*.3],0,.055,1)}
 if(Math.random()<dt*(f?34:20)){const a=rnd(6.28),r=rnd(1,12);W.p(px+Math.cos(a)*r,rnd(.2,f?1:3.5),pz+Math.sin(a)*r,rnd(-.2,.2),f?rnd(.4,1.3):rnd(-.08,.12),rnd(-.2,.2),rnd(3,6),f?rnd(.05,.09):rnd(.03,.055),f?[1,.5,.12]:[.75,.68,.5],f?[.8,.1,.01]:[.5,.45,.35],0,f?.95:.4)}};
const _v=new V3(),_ray=new THREE.Raycaster();
W.proj=(x,y,z)=>{_v.set(x,y,z).project(W.cam);return[(_v.x+1)/2*W.w,(1-_v.y)/2*W.h,_v.z]};
W.ground=(sx,sy)=>{_ray.setFromCamera({x:sx/W.w*2-1,y:1-sy/W.h*2},W.cam);const o=_ray.ray.origin,d=_ray.ray.direction,t=-o.y/d.y;return{x:o.x+d.x*t,z:o.z+d.z*t}};
