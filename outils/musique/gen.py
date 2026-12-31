import json
M="recurring motif of five slow falling notes answered by a double heartbeat on a low drum"
END="instrumental game soundtrack, live acoustic recording, deep natural reverb, even intensity for looping"
P={1:"dark medieval folk ambient, detuned twelve-string acoustic guitar, bowed hurdy-gurdy drone, frame drum, D minor",
2:"eerie forest chamber folk, nyckelharpa, plucked psaltery, wooden percussion, whispering bowed cymbals, E minor",
3:"dark desert ambient, solo oud, ney flute, daf and riq hand drums, sand-dry drones, D phrygian dominant",
4:"drowned liturgical ambient, bowed glass, low pipe organ, detuned church bells, waterphone, C minor",
5:"cold industrial epic, anvil strikes, bowed bass, low brass, taiko drums, frozen string harmonics, B minor"}
T=[]
def add(a,k,lieu,titre,bpm,mm,txt,pal=None,struct=None,ess=0,exc=""):
    T.append(dict(a=a,k=k,l=lieu,t=titre,b=bpm,s=mm,p=txt,pal=pal if pal is not None else P.get(a,""),st=struct,e=ess,x=exc))
S=dict(ville="[Intro: solo instrument, fire crackle feel]\n[Theme A: main motif, warm and tired]\n[Theme B: second instrument answers]\n[Quiet interlude: almost silence]\n[Theme A returns, softer]\n[Outro: sustained note]",
niveau="[Intro: drone and distant textures]\n[Section A: motif appears in fragments]\n[Section B: pulse enters, tension grows]\n[Break: single instrument alone]\n[Section B returns, darker]\n[Outro: back to the drone]",
boss="[Intro: heartbeat drum alone]\n[Attack: full ensemble enters]\n[Phase 1: driving ostinato]\n[Break: threat, held low note]\n[Phase 2: faster, motif at full force]\n[Final surge]\n[Outro: unresolved low note]")
# ---- ouverture
add(0,"menu","Menu d’accueil","The Twenty-Seventh Grave",60,240,"Slow, lonely and majestic main theme. A single twelve-string guitar plays the motif over a cold drone, then low strings and a distant wordless choir swell once and fall back to the guitar alone.","dark medieval cinematic folk, twelve-string acoustic guitar, low strings, hurdy-gurdy drone, distant wordless choir, D minor","[Intro: wind-like drone]\n[Theme: solo guitar states the motif]\n[Build: low strings join]\n[Peak: wordless choir, one time only]\n[Theme returns: solo guitar]\n[Outro: heartbeat drum fades into the drone]",1)
add(0,"récit","Prologue","Three Broken Crowns",56,150,"Storytelling underscore, hushed and ancient. Three low instruments enter one after another like three kings, then break apart and leave only a heartbeat.","dark medieval chamber ambient, cello, bass viol, hurdy-gurdy, frame drum, D minor","[Intro: heartbeat]\n[First king: cello]\n[Second king: bass viol]\n[Third king: hurdy-gurdy]\n[The ring breaks: dissonance]\n[Outro: heartbeat alone]")
# ---- acte 1
A=1
add(A,"ville","Camp des Veilleurs","Watchfire",66,240,"A tired refuge around a small campfire at night. Intimate fingerpicked guitar, warm but uneasy, a soft fiddle answers from far away.",None,S["ville"],1)
add(A,"niveau","Lande de Valmorne","Moor of Valmorne",72,200,"Open windswept moor at dusk. Wandering guitar arpeggios, long hurdy-gurdy drone, sparse frame drum like footsteps in wet grass.",None,S["niveau"],1)
add(A,"niveau","Champ des Vingt-Sept","Twenty-Seven Stones",62,190,"A field of open graves. Very sparse guitar harmonics, slow counted drum strokes, long silences, grief rather than fear.")
add(A,"niveau","Catacombes du Fossoyeur","The Gravedigger’s Ledger",76,190,"Narrow bone-lined corridors. Dry wooden clicks, scraping bow, low guitar ostinato that keeps circling, claustrophobic.")
add(A,"niveau","Bois des Pendus","Hanging Wood",68,190,"Creaking ropes in a dead forest. Slow swaying three-four pulse, groaning bowed bass, a broken lullaby on psaltery.")
add(A,"niveau","Abbaye de Grisebrume","Greymist Abbey",58,200,"Ruined abbey in fog. Distant low monk-like humming, soft organ pedal, guitar motif played like a prayer.")
add(A,"niveau","Cellier des Moines","The Monks’ Cellar",80,180,"Damp vaults full of barrels and rats. Skittering plucked strings, muffled hand percussion, nervous and slightly mocking.")
add(A,"niveau","Route des Potences","Gallows Road",84,190,"A marching road lined with gallows. Steady limping march on frame drum, hurdy-gurdy drone, grim fiddle line.")
add(A,"niveau","Guet Englouti","Drowned Watch",64,190,"A sunken watchtower. Dripping metallic textures, submerged guitar with long reverb, slow deep drum far below.")
add(A,"niveau","Cryptes de Valmorne","Crypts of Valmorne",88,220,"Deepest royal crypts before the king. Heavier pulse, low string ostinato, dead soldiers’ march, the motif in the basses.",None,S["niveau"],1)
add(A,"boss","Boss : Mordrain","The King Below",124,190,"Fight against an undead king. Relentless war drums, sawing low strings, hurdy-gurdy screaming the motif, cold regal menace.","dark medieval orchestral battle, low strings, war drums, hurdy-gurdy, brass swells, D minor",S["boss"],1)
A=2
add(A,"ville","Sylvemorte","Silent Birds",64,220,"Forest village where birds no longer sing. Tender nyckelharpa melody, soft psaltery, fragile warmth, something listening behind the trees.",None,S["ville"],1)
add(A,"niveau","Bois de Sylvemorte","Sylvemorte Woods",74,200,"Dense dark forest. Woodland pulse of wooden sticks, circling nyckelharpa, rustling textures moving left and right.",None,S["niveau"],1)
add(A,"niveau","Ravine aux Fils","Ravine of Threads",78,190,"Silk threads stretched across a ravine. High taut string harmonics, delicate plucks like touched webs, growing vertigo.")
add(A,"niveau","Terriers des Charbonniers","Charcoal Burrows",82,180,"Smoky tunnels of charcoal burners. Earthy low drums, coughing breathy percussion, ember-like crackle, dull bass drone.")
add(A,"niveau","Clairière du Vieux Chêne","Old Oak Clearing",60,200,"The felled sacred oak. Mourning solo nyckelharpa, long rests, a folk melody half remembered, sad and noble.")
add(A,"niveau","Manoir des Tisserands","Weavers’ Manor",92,190,"Abandoned weavers’ manor. Mechanical loom rhythm on wood blocks, haunted music-box psaltery, elegant three-four waltz gone wrong.")
add(A,"niveau","Garde-Manger de la Reine","The Queen’s Larder",70,190,"Prey wrapped in cocoons. Sticky slow glissandi, muffled heartbeats, low wet percussion, disgust and dread.")
add(A,"niveau","Tourbière Blanche","White Bog",62,190,"Pale foggy peat bog. Floating bowed cymbals, sleepy detuned psaltery, slow bubbles of low drum, hypnotic.")
add(A,"niveau","Chambre des Linceuls","Chamber of Shrouds",66,190,"Hundreds of hanging shrouds. Whispered textures, slow bridal procession rhythm, cold beautiful string chords.")
add(A,"niveau","Nids de Soie","Nests of Silk",96,220,"Spider nests before the queen. Many-legged skittering percussion in fast patterns, tense string tremolo, motif twisted and climbing.",None,S["niveau"],1)
add(A,"boss","Boss : Ysmelda","The Last Thread",132,190,"Fight against a spider queen mourning her king. Frantic spiccato strings, scuttling wooden percussion, a tragic waltz melody breaking through.","dark chamber orchestral battle, spiccato strings, nyckelharpa, wooden percussion, bowed cymbals, E minor",S["boss"],1)
A=3
add(A,"ville","Ambresable","Amber Lanterns",72,220,"Desert caravan town at sunset. Warm solo oud, gentle hand drum, ney flute sighing, hospitality with worry underneath.",None,S["ville"],1)
add(A,"niveau","Bourg-en-Cendres","Town of Ashes",76,200,"A burning town under falling ash. Slow heavy drum, scorched low drones, oud playing a lament, embers in the air.",None,S["niveau"],1)
add(A,"niveau","Dunes des Caravanes","Caravan Dunes",86,200,"Endless dunes. Camel-pace groove on daf, winding oud line, ney calling across distance, heat haze.")
add(A,"niveau","Citerne Oubliée","Forgotten Cistern",60,190,"A vast underground cistern. Echoing water drops as rhythm, dark reverb, soft oud harmonics, cool relief turning to unease.")
add(A,"niveau","Gorges Rouges","Red Gorges",94,190,"Ambush canyon with red walls. Tight riq pattern, echoing hand claps, urgent oud riff, feeling of being followed.")
add(A,"niveau","Cité Ensevelie","Buried City",68,200,"A whole city frozen under the sand. Solemn wide drones, slow ceremonial drum, wordless female voice far away, awe and sorrow.")
add(A,"niveau","Tombe du Vizir","The Vizier’s Tomb",74,190,"Treacherous golden tomb. Sly plucked qanun, ticking trap-like percussion, silky dangerous melody.")
add(A,"niveau","Oasis Morte","Dead Oasis",58,190,"A poisoned oasis. Withered ney flute with breath noise, slow buzzing drone, brittle strings, thirst.")
add(A,"niveau","Fournaise des Verriers","Glassblowers’ Furnace",98,190,"Glass furnaces still burning. Ringing glass percussion, roaring low drone, hard daf groove, blinding heat.")
add(A,"niveau","Sables Ensevelis","Beneath the Sands",90,220,"Buried palace before the sleeping king. Descending bass ostinato, dry ritual drums, motif on oud in the phrygian mode, hunger below.",None,S["niveau"],1)
add(A,"boss","Boss : Khar-Oum","The King Who Slept",128,190,"Fight against a buried desert king. Thundering daf ensemble, low brass, furious oud riff, sandstorm of strings.","dark desert orchestral battle, daf ensemble, oud, low brass, string storms, D phrygian dominant",S["boss"],1)
A=4
add(A,"ville","Havre-Noyé","Drowned Haven",60,220,"Half-sunken fishing harbour in green mist. Worn accordion, soft bowed glass, slow bell from under the water, weary kindness.",None,S["ville"],1)
add(A,"niveau","Marais du Havre","Haven Marshes",70,200,"Rainy marsh. Reeds and slow water pulse, low pipe organ drone, waterphone cries, careful steps in mud.",None,S["niveau"],1)
add(A,"niveau","Delta des Cloches","Delta of Bells",64,200,"Bells still ringing below the water. Detuned church bells in slow patterns, deep tide-like swells, mournful and beautiful.")
add(A,"niveau","Égouts du Havre","Haven Sewers",88,180,"Dark flooded sewers. Rusty pipe percussion, gurgling low bass, crawling rhythm, dirty and tense.")
add(A,"niveau","Grève aux Épaves","Wreckers’ Shore",78,190,"Beach of shipwrecks. Broken sea shanty on wheezing concertina, creaking hull sounds, slow wave rhythm on big drum.")
add(A,"niveau","Bibliothèque Engloutie","Sunken Library",62,200,"Books floating in a drowned library. Glass harmonica melody, soft organ chords, scholarly melancholy, secrets underwater.")
add(A,"niveau","Grotte aux Perles","Pearl Cave",68,190,"Glowing pearl cave. Shimmering celesta and bowed glass, lovely on the surface, deep growling drone underneath.")
add(A,"niveau","Forêt de Sel","Salt Forest",56,190,"Petrified trees of white salt. Frozen crackling textures, bare sustained strings, almost no pulse, stillness and thirst.")
add(A,"niveau","Caveau des Passeurs","Ferrymen’s Vault",72,190,"Tomb of the ferrymen. Slow rowing rhythm on low drum, deep humming male voices, coin-like metal chimes.")
add(A,"niveau","Temple Noyé","The Drowned Temple",84,220,"Flooded temple before the high priest. Full dark organ ostinato, ritual drums under water, motif as a corrupted hymn.",None,S["niveau"],1)
add(A,"boss","Boss : le Hiérophante","Air Is a Loan",120,190,"Fight against a drowned high priest. Massive pipe organ, crashing wave percussion, wordless choir, desperate and holy.","dark liturgical orchestral battle, pipe organ, wordless choir, giant bells, wave-like percussion, C minor",S["boss"],1)
A=5
add(A,"ville","Bastion du Serment","Oathkeep",68,220,"Last fortress before the mountain. Noble weary cello, distant smithy hammer in slow time, snow silence, honour and fear.",None,S["ville"],1)
add(A,"niveau","Cime du Serment","Oath Peak",74,200,"Snowy summit in high wind. Frozen string harmonics, slow heroic horn far away, heavy steps on low drum.",None,S["niveau"])
add(A,"niveau","Col des Pèlerins","Pilgrims’ Pass",80,190,"A mountain pass of dead pilgrims. Plodding procession rhythm, lonely horn call, prayer bells in the wind.")
add(A,"niveau","Grotte de Givre","Frost Cave",60,190,"Ice cave. Crystalline metallic chimes, cracking ice percussion, thin cold drone, breath-taking stillness.")
add(A,"niveau","Champ des Géants","Field of Giants",70,200,"Colossal frozen skeletons. Enormous slow drum hits, low brass chords like horns of giants, vast empty space.")
add(A,"niveau","Bastion Abandonné","Forsaken Bastion",86,190,"A garrison that died standing. Ghostly snare cadence, muted military brass, bowed bass, lost duty.")
add(A,"niveau","Mines du Cœur","Heart Mines",92,190,"Mines around a beating metal heart. Pickaxe and chain percussion locked to a heartbeat, growling bass, rising heat.")
add(A,"niveau","Faubourg des Forgerons","Smiths’ Quarter",100,190,"Burning blacksmith district. Anvil rhythm groove, distorted hurdy-gurdy, sparks and bellows breathing.")
add(A,"niveau","Fonderie Noire","Black Foundry",104,190,"Monstrous foundry. Machine-like industrial pulse, grinding metal, stacked low brass, oppressive.")
add(A,"niveau","Forge des Damnés","Forge of the Damned",96,220,"Final descent into the forge. Hammer and heartbeat become one rhythm, choir murmurs, motif in low brass, inevitability.",None,S["niveau"],1)
add(A,"boss","Boss : Azgaroth","My Finest Work",136,200,"Fight against the forge king with a metal heart. Crushing anvils, taiko, roaring low brass, blazing strings, terrifying grandeur.","dark industrial orchestral battle, anvils, taiko drums, low brass, blazing strings, B minor",S["boss"],1)
# ---- final
add(6,"boss","Boss final : les Trois Couronnes","The Throne of Three",140,270,"Final battle against three undying kings together. The oud, the hurdy-gurdy and the anvils fight over the same motif, full choir, then everything locks into one enormous heartbeat.","epic dark orchestral battle, wordless choir, hurdy-gurdy, oud, anvils, taiko drums, low brass, D minor","[Intro: heartbeat]\n[First crown: hurdy-gurdy and war drums]\n[Second crown: oud and daf]\n[Third crown: anvils and brass]\n[Break: silence and one breath]\n[All three together: full choir]\n[Final surge]\n[Outro: last heartbeat]")
add(6,"fin","Épilogue","Dawn Over Valmorne",62,220,"The main theme at last in peace. Solo guitar, then warm strings and fiddle, first major chords of the whole score, bittersweet sunrise.","tender medieval cinematic folk, twelve-string acoustic guitar, warm strings, fiddle, D minor resolving to D major","[Intro: solo guitar, main motif]\n[Strings join, warm]\n[Fiddle melody: hope]\n[Major key resolution]\n[Outro: guitar alone]")
add(6,"mort","Écran de mort","Back in the Earth",50,40,"Very short death cue. The motif falls once on low cello, one soft drum, then a dark tail.","dark medieval chamber ambient, solo cello, frame drum, D minor","[Single phrase: cello]\n[One drum stroke]\n[Tail: long reverb]")
EX="vocals, lyrics, singing, spoken word, pop, EDM, trap, hi-hats, drum kit, electric guitar, synth lead, happy, cartoonish"
out=[];n=0;tot=0
R=["","I","II","III","IV","V",""]
cnt={}
for q in T:
    n+=1;tot+=q["s"];a=q["a"]
    style=f'{q["pal"]}, {q["b"]} BPM. {q["p"]} {M[0].upper()+M[1:]}. {END[0].upper()+END[1:]}.'
    assert len(style)<1000,(q["l"],len(style))
    voix=any(w in (q["p"]+q["pal"]) for w in("choir","voice","humming"))
    ex=EX if not voix else EX.replace("vocals, lyrics, singing, ","lyrics, lead singer, ")
    if a in(1,2,3,4,5):
        cnt[a]=cnt.get(a,-1)+1;fn=f'acte{a}-{"ville" if q["k"]=="ville" else "boss" if q["k"]=="boss" else str(cnt[a]).zfill(2)}'
    else: fn={"menu":"menu","récit":"prologue","boss":"trone","fin":"epilogue","mort":"mort"}[q["k"]]
    out.append(dict(n=n,a=a,k=q["k"],l=q["l"],t=q["t"],s=q["s"],b=q["b"],y=style,x=ex,z=q["st"] or S["niveau"],e=q["e"],f=fn))
print(n,"morceaux",tot/60,"min ; essentiels",sum(o["e"] for o in out),sum(o["s"] for o in out if o["e"])/60, "max style",max(len(o["y"]) for o in out));print([o["f"] for o in out][:16])
json.dump(out,open("d.json","w"),ensure_ascii=False)
