# One template for both languages and both versions. [[de|en]] picks a language, lines ending with a //S or //F tag belong to starter / finished only.
import re,os
R='/Users/chi/Coding/Private/learn-web/src/projects/quest/'
html='''<!-- [[Das Spielfenster. Alles, was du siehst, steckt hier drin.|The game window. Everything you see lives in here.]] -->
<main id="game">

  <!-- [[In diese leere Box zeichnet script.js die Insel|script.js draws the island in this empty box]] -->
  <div id="island"></div>

  <!-- [[Eine durchsichtige Schicht darüber: für Nacht, Nebel, Regen ...|A see-through layer on top: for night, fog, rain ...]] -->
  <div id="sky"></div>

  <!-- [[Die Leiste oben|The bar at the top]] -->
  <header>
    <h1>[[Krümelinsel|Crumb Island]]</h1>
    <p>[[Muscheln|Shells]]: <span id="count">0</span></p>@F
    <button id="dance">[[Tanzen!|Dance!]]</button>@F
    <ul id="bag"></ul>
  </header>

  <!-- [[Die Sprechbox. Sie ist versteckt, bis jemand redet.|The talking box. It hides until somebody speaks.]] -->
  <section id="dialogue" hidden>
    <div>
      <h2 id="who">Name</h2>
      <p id="words">[[Text|Words]]</p>
    </div>
  </section>

</main>
'''
css='''/* [[DER BODEN. Jedes Feld hat eine Klasse, zum Beispiel .grass|THE GROUND. Every tile has a class, for example .grass]] */
.water { background: #2f9c9f; }
.sand  { background: #f9dfa3; }
.grass { background: #a9ca58; }
@F
.lava {@F
  background: orangered;@F
  animation: glow 0.8s infinite alternate;@F
}@F
@keyframes glow {@F
  to { background: gold; }@F
}@F

/* [[DIE SACHEN. Mach die Bäume doch mal pink!|THE THINGS. How about pink trees?]] */
.tree       { color: #2f8a63; }
.flower     { color: #f4633a; }
.house      { color: #e2583a; }
.lighthouse { color: #e2583a; }
#hero       { color: #2c6fae; } /* [[der Schal|the scarf]] */

/* [[DER HIMMEL. Er liegt wie buntes Glas über der Insel.|THE SKY. It lies on top of the island like coloured glass.]] */
#sky {
  background: transparent;@S
  background: radial-gradient(@F
    circle at var(--hero-x) var(--hero-y),@F
    transparent, rgb(15 25 80 / 80%) 260px@F
  );@F
}

/* [[DIE LEISTE OBEN|THE BAR AT THE TOP]] */
header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px;
  font-family: 'Arial Rounded MT Bold', 'Trebuchet MS', sans-serif;
}
h1 {
  margin: 0 auto 0 4px;
  font-size: 26px;
  color: #fffaf0;
  text-shadow: 0 3px 0 #1d5f6b;
}
header p, header button {
  margin: 0;
  padding: 10px 16px;
  border: 0;
  border-radius: 20px;
  background: #fffaf0;
  font: inherit;
}
#bag { gap: 5px; }
#bag li {
  width: 42px;
  height: 42px;
  padding: 5px;
  border-radius: 13px;
  background: #fffaf0;
}

/* [[DIE SPRECHBOX|THE TALKING BOX]] */
#dialogue {
  display: flex;
  gap: 14px;
  width: min(94%, 540px);
  min-height: 126px;
  padding: 14px 22px 14px 14px;
  border-radius: 28px;
  background: #fffaf0;
  font-family: 'Trebuchet MS', 'Segoe UI', sans-serif;
}
#who   { margin: 2px 0 4px; font-size: 18px; color: #d9482b; }
#words { margin: 0; font-size: 18px; line-height: 1.35; }

/* [[DER TANZ. Die Klasse "dancing" hat noch niemand.|THE DANCE. Nobody has the class "dancing" yet.]] */
.dancing #hero, .dancing .neighbour {
  animation: dance 0.44s infinite alternate;
}
@keyframes dance {
  from { transform: rotate(-12deg); }
  to   { transform: rotate(12deg) translateY(-12px); }
}
'''
js='''// [[Willkommen auf der Krümelinsel! Ändere etwas und starte dann neu.|Welcome to Crumb Island! Change something, then run it again.]]

const hero = 'fox' // [[oder|or]] bear, bunny, cat, frog, goose, mouse, owl, panda, penguin, pig
const speed = 5    // [[Schritte pro Sekunde. Probier mal 12!|steps in one second. Try 12!]]

// [[Dieser Text IST die Insel. Ein Zeichen ist ein Feld. Du startest beim @|This text IS the island. One letter is one tile. You start at the @]]
const map = [
  '~~~~~~~~~~~~~~~~~~~~',
  '~~~~~#..L..#~~~~~~~~',
  '~~~~T#o...o#T~~~~~~~',
  '~~~T.###D###.T~~~~~~',
  '~~T.*.......H*T~~~~~',
  '~~.....*..B..,~~~T,~',
  '~,..G........,~~~o,~',@S
  '~,..G........,~~ko,~',@F
  '~,...@...*..,,~~,P,~',@S
  '~,...@...*..,,==,P,~',@F
  '~~..T......o.,~~,,~~',@S
  '~~..T..xx.Fo.,~~,,~~',@F
  '~~,,..T*..,,,~~~~~~~',@S
  '~~,,..Txxx,,,~~~~~~~',@F
  '~~~,s,..,,T~~~~~~~~~',
  '~~~~,,o,~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~',
]

// [[Was bedeutet welches Zeichen?|What does each letter mean?]]
const tiles = {
  '~': 'water', '.': 'grass', ',': 'sand', '=': 'bridge',
  'T': 'tree', '#': 'rock', '*': 'flower', 'H': 'house',
  'D': 'door', 'L': 'lighthouse',
  's': 'spoon', 'k': 'key', 'o': 'shell',
  'x': 'lava',@F
}

// [[Wer wohnt hier? Der Buchstabe muss auch auf der Karte stehen.|Who lives here? Their letter must be on the map too.]]
const neighbours = {
  B: { animal: 'bear', name: 'Bruno', hat: 'chef',
       says: ['[[Mein Löffel ist weg! Bestimmt liegt er am Strand.|My spoon is gone! I bet it is on the beach.]]', '[[Ich rühre die Suppe schon mit dem ELLENBOGEN.|I am stirring the soup with my ELBOW.]]'] },
  G: { animal: 'goose', name: 'Gerda',
       says: ['[[HONK. Der Leuchtturm ist dunkel. Ich verdächtige das Tor.|HONK. The lighthouse is dark. I blame the gate.]]', '[[Ich bin nicht zickig. Ich bin eine Gans.|I am not bossy. I am a goose.]]'] },
  P: { animal: 'mouse', name: 'Pip', shouts: '[[Huhu, hier drüben!|Over here!]]',
       says: ['[[Du hast eine BRÜCKE gebaut? Mit der TASTATUR?|You built a BRIDGE? With a KEYBOARD?]]', '[[Mein Boot ist ohne mich nach Hause gefahren.|My boat went home without me.]]'] },
  F: { animal: 'frog', name: 'Fred', hat: 'party', says: '[[Quak. Das ist keine Lava. Das ist mein Whirlpool.|Ribbit. That is not lava. That is my hot tub.]]' },@F
}

startGame(hero, speed, map, tiles, neighbours)

// [[DIE REGELN: Was passiert, wenn du jemanden oder etwas triffst?|THE RULES: what happens when you meet someone or something?]]
whenHeroMeets('Bruno', function () {
  if (bag.includes('spoon')) {
    takeFromBag('spoon')
    bag.push('bun')
    say('Bruno', '[[HEIDI! Mein bester Löffel! Hier, ein warmes Brötchen für dich.|HEIDI! My best spoon! Here, have a warm bun.]]')
    neighbours.B.says = '[[Heidi und ich sind wieder glücklich.|Heidi and I are happy again.]]'
    party()
  }
})

whenHeroMeets('door', function () {
  say('[[Tor|Gate]]', '[[Ich bin ein Tor. Ich bin zu. Das kann ich richtig gut.|I am a gate. I am shut. I am very good at it.]]')@S
  if (bag.includes('key')) {@F
    say('[[Tor|Gate]]', '[[Oh. Ein Schlüssel. Na gut, komm rein.|Oh. A key. Fine, come in.]]')@F
    openDoor()@F
  } else {@F
    say('[[Tor|Gate]]', '[[Ohne Schlüssel läuft hier gar nichts.|No key, no entry.]]')@F
  }@F
})

whenHeroMeets('lighthouse', function () {
  say('[[Leuchtturm|Lighthouse]]', '[[Besuch! Schnell, Augen zu, es wird hell ...|A visitor! Quick, cover your eyes ...]]')
  lightLamp()
})
@F
let shells = 0@F
whenHeroMeets('shell', function () {@F
  shells = shells + 1@F
  document.querySelector('#count').textContent = shells@F
})@F
@F
document.querySelector('#dance').addEventListener('click', function () {@F
  document.querySelector('#game').classList.toggle('dancing')@F
})@F
'''
for v,tag in (('starter','@S'),('finished','@F')):
  for i,lang in enumerate(('de','en')):
    for f,t in (('index.html',html),('style.css',css),('script.js',js)):
      o=[]
      for l in t.split('\n'):
        if l[-2:] in('@S','@F'):
          if l[-2:]!=tag: continue
          l=l[:-2]
        o.append(l)
      x=re.sub(r'\[\[(.*?)\|(.*?)\]\]',lambda m:m.group(i+1),'\n'.join(o))
      d=f'{R}{v}/{lang}'; os.makedirs(d,exist_ok=True); open(f'{d}/{f}','w').write(x)
