d=open('d.json').read()
open('index.html','w').write('''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Musique de Valmorne, prompts Suno</title>
<style>
:root{--f:#f4efe6;--c:#fffdf8;--t:#241d17;--m:#6d6154;--l:#d9cebd;--r:#9c2418;--o:#8a6418;--k:#ece4d6}
@media(prefers-color-scheme:dark){:root{--f:#131114;--c:#1d1a1e;--t:#eee3cf;--m:#a89c8a;--l:#3b342f;--r:#d8553f;--o:#d9ae5f;--k:#262127}}
*{box-sizing:border-box}body{margin:0;background:var(--f);color:var(--t);font:17px/1.5 Georgia,"Iowan Old Style",serif}main{max-width:760px;margin:0 auto;padding:22px 16px 80px}
h1{font-size:30px;line-height:1.15;margin:0 0 6px;text-wrap:balance}h2{font-size:23px;margin:34px 0 10px;color:var(--o)}h3{font-size:19px;margin:0;line-height:1.25}p{margin:6px 0}.m{color:var(--m)}small,.m{font-size:15px}
button,select{font:16px/1.2 system-ui,sans-serif;color:inherit;min-height:44px;border-radius:8px;border:1px solid var(--l);background:var(--k);padding:8px 14px;cursor:pointer}button:focus-visible,summary:focus-visible,input:focus-visible{outline:2px solid var(--o);outline-offset:2px}
.p{background:var(--r);border-color:var(--r);color:#fff}@media(prefers-color-scheme:dark){.p{color:#160807}}
.barre{position:sticky;top:0;z-index:2;background:var(--f);padding:10px 0;border-bottom:1px solid var(--l);display:flex;flex-wrap:wrap;gap:8px;align-items:center}.barre select{flex:1 1 150px;min-width:0}.barre button[aria-pressed=true]{border-color:var(--o);box-shadow:inset 0 0 0 1px var(--o)}#av{flex:1 1 100%;font:15px system-ui,sans-serif;color:var(--m);font-variant-numeric:tabular-nums}
.c{background:var(--c);border:1px solid var(--l);border-radius:12px;padding:14px;margin:12px 0}.c.ok{opacity:.62}.h{display:flex;gap:10px;align-items:flex-start;justify-content:space-between}.h label{display:flex;gap:7px;align-items:center;font:15px system-ui,sans-serif;min-height:32px;white-space:nowrap}.h input{width:20px;height:20px;accent-color:var(--r)}
.i{font:14px/1.5 system-ui,sans-serif;color:var(--m);font-variant-numeric:tabular-nums}.s{background:var(--k);border-radius:8px;padding:10px 12px;margin:10px 0;font:15px/1.5 system-ui,sans-serif;overflow-wrap:anywhere}.b{display:flex;flex-wrap:wrap;gap:8px}.b button{flex:1 1 auto}
details summary{cursor:pointer;padding:9px 0;font:15px system-ui,sans-serif}pre{white-space:pre-wrap;margin:6px 0;font:14px/1.5 ui-monospace,Menlo,monospace;background:var(--k);padding:10px 12px;border-radius:8px}ol{padding-left:22px}li{margin:5px 0}code{font:15px ui-monospace,Menlo,monospace}
</style></head><body><main>
<h1>Musique de Valmorne</h1><p class="m" id="res"></p>
<details open><summary><b>Comment faire dans Suno</b></summary><ol>
<li>Ouvre Suno, choisis <b>Create</b> puis le mode <b>Custom</b> (ou Advanced).</li>
<li>Active <b>Instrumental</b> si le bouton est là. Colle le <b>Style</b>, puis l’<b>Exclusion</b> dans « Exclude Styles » (options avancées).</li>
<li>Mets <b>Variety à 0</b>, sinon Suno réécrit le prompt, et règle la durée indiquée si le choix existe.</li>
<li>La <b>Structure</b> va dans la case des paroles. Si le mode Instrumental la cache, laisse-la de côté.</li>
<li>Commence chaque acte par sa <b>ville</b>. Si tu aimes la mélodie, pars d’elle pour les niveaux avec la fonction <b>Cover</b> : colle le style du niveau et le même air revient, changé.</li>
<li>Télécharge en gardant le nom de fichier indiqué, par exemple <code>acte1-ville.mp3</code>.</li></ol></details>
<div class="barre"><select id="fa" aria-label="Choisir un acte"><option value="">Tous les actes</option><option value="0">Accueil et prologue</option><option value="1">Acte I</option><option value="2">Acte II</option><option value="3">Acte III</option><option value="4">Acte IV</option><option value="5">Acte V</option><option value="6">Final</option></select><button id="fe" aria-pressed="false">Les 20 prioritaires</button><span id="av" aria-live="polite"></span></div>
<div id="l"></div></main>
<script>
const D='''+d+''',A=['Accueil et prologue','Acte I : Les morts de Valmorne','Acte II : La forêt qui file','Acte III : Sables et cendres','Acte IV : Les eaux du dessous','Acte V : Le cœur de forge','Final'],$=q=>document.querySelector(q),mn=s=>Math.floor(s/60)+' min'+(s%60?' '+String(s%60).padStart(2,'0'):''),hm=s=>s<3600?Math.round(s/60)+' min':Math.floor(s/3600)+' h '+String(Math.round(s%3600/60)).padStart(2,'0');
let F={};try{F=JSON.parse(localStorage.valmorneSuno||'{}')}catch(e){}let ess=false;const som=l=>l.reduce((a,b)=>a+b.s,0);
$('#res').textContent=D.length+' morceaux, '+hm(som(D))+' de musique en tout. Les 20 prioritaires font déjà '+hm(som(D.filter(d=>d.e)))+'. Prompts en anglais, c’est ce que Suno suit le mieux.';
const K={ville:'Ville',niveau:'Niveau',boss:'Boss',menu:'Menu','récit':'Récit',fin:'Fin',mort:'Défaite'};
function dessine(){const a=$('#fa').value;let h='',p=-1;for(const d of D){if(a!==''&&d.a!=a||ess&&!d.e)continue;if(d.a!==p){p=d.a;h+='<h2>'+A[p]+'</h2>'}h+=`<article class="c ${F[d.f]?'ok':''}"><div class="h"><h3>${d.l}</h3><label><input type="checkbox" data-f="${d.f}" ${F[d.f]?'checked':''}>Fait</label></div><div class="i">${K[d.k]} · « ${d.t} » · ${mn(d.s)} · ${d.b} BPM · <code>${d.f}.mp3</code></div><div class="s">${d.y}</div><div class="b"><button class="p" data-c="y" data-n="${d.n}">Copier le style</button><button data-c="x" data-n="${d.n}">Exclusion</button><button data-c="z" data-n="${d.n}">Structure</button><button data-c="t" data-n="${d.n}">Titre</button></div><details><summary>Voir l’exclusion et la structure</summary><pre>${d.x}</pre><pre>${d.z}</pre></details></article>`}$('#l').innerHTML=h||'<p>Aucun morceau dans ce choix.</p>';avance()}
function avance(){const f=D.filter(d=>F[d.f]);$('#av').textContent=f.length+' sur '+D.length+' faits, '+hm(som(f))+' de musique'}
async function copie(t){try{await navigator.clipboard.writeText(t);return 1}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();a.setSelectionRange(0,9999);let o=0;try{o=document.execCommand('copy')}catch(e){}a.remove();return o}}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='fe'){ess=!ess;b.setAttribute('aria-pressed',ess);return dessine()}if(b.dataset.c){const o=b.dataset.o||(b.dataset.o=b.textContent),k=await copie(D[b.dataset.n-1][b.dataset.c]);b.textContent=k?'Copié ✓':'Appuie longuement sur le texte';setTimeout(()=>b.textContent=o,1500)}});
document.addEventListener('change',e=>{if(e.target.id==='fa')return dessine();const f=e.target.dataset.f;if(f){e.target.checked?F[f]=1:delete F[f];try{localStorage.valmorneSuno=JSON.stringify(F)}catch(x){}e.target.closest('.c').classList.toggle('ok',e.target.checked);avance()}});dessine();
</script></body></html>''')
