/* Hidden helpers for Crumb Island. Students use these words:
   startGame, whenHeroMeets, say, bag, takeFromBag, openDoor, lightLamp, party, wearHat, jump, drawMap */
;(() => {
  const T = 64 // one tile, in island units
  const PAD = 64 // extra room around the ground shapes
  const $ = (s, root = document) => root.querySelector(s)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const el = (cls, html = '', parent) => {
    const e = document.createElement('div')
    e.className = cls
    e.innerHTML = html
    if (parent) parent.append(e)
    return e
  }
  /** Always the same "random" number for the same place, so the island never changes by itself. */
  const rnd = (x, y, n = 0) => {
    const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453
    return v - Math.floor(v)
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

  /* ---------------------------------------------------------------- texts */

  const TEXTS = {
    de: {
      hint: 'Lauf mit den Pfeiltasten oder tipp auf dein Ziel',
      map: 'Ganze Insel zeigen',
      sound: 'Ton an oder aus',
      sign: 'Schild',
      signSays: (l) => `Hier steht ein ${l} auf der Karte. Verrat mir in tiles oder neighbours, was das ist!`,
      strange: (l) => `Auf der Karte steht ein ${l}. Das kennen tiles und neighbours noch nicht.`,
      missing: (n, l) => `${n} ist noch nicht auf der Insel. Tipp irgendwo in die Karte ein ${l}.`,
      noAnimal: (k, all) => `„${k}“ kann ich noch nicht zeichnen, darum spukt hier jetzt ein Geist. Ich kann: ${all}.`,
      badMap: 'Die Karte muss eine Liste aus Textzeilen sein, zum Beispiel [ "~~~", "~.~" ]',
      badTile: (w) => `„${w}“ geht nicht als Name für ein Feld. Nimm ein einziges Wort, zum Beispiel lava.`,
      noPart: (id) => `In index.html fehlt ${id}. Ohne das klappt die Sprechbox nicht.`,
      badStart: 'startGame braucht fünf Dinge: hero, speed, map, tiles, neighbours',
      unknown: (n) => `Auf deiner Insel gibt es kein „${n}“.`,
      didYouMean: (n) => ` Meinst du „${n}“? Groß und klein ist wichtig.`,
      useWord: ' Nimm ein Wort aus tiles oder den Namen von jemandem aus neighbours.',
      noRule: (n) => `whenHeroMeets("${n}") braucht noch eine Funktion: whenHeroMeets("${n}", function () { ... })`,
      items: { spoon: 'Löffel', key: 'Schlüssel', shell: 'Muschel', bun: 'Brötchen', apple: 'Apfel', gem: 'Edelstein', star: 'Stern', mushroom: 'Pilz', letter: 'Brief', fish: 'Fisch' },
    },
    en: {
      hint: 'Walk with the arrow keys, or tap where you want to go',
      map: 'See the whole island',
      sound: 'Sound on or off',
      sign: 'Sign',
      signSays: (l) => `The map has the letter ${l} here. Tell me in tiles or neighbours what it is!`,
      strange: (l) => `The letter ${l} is on your map, but it is not in tiles or neighbours yet.`,
      missing: (n, l) => `${n} is not on the island yet. Type the letter ${l} somewhere in the map.`,
      noAnimal: (k, all) => `I can not draw "${k}" yet, so here is a ghost. I know: ${all}.`,
      badMap: 'The map must be a list of text lines, like this: [ "~~~", "~.~" ]',
      badTile: (w) => `"${w}" can not be a tile name. Use one word without spaces, like lava.`,
      noPart: (id) => `I can not find ${id} in index.html. The talking box needs it.`,
      badStart: 'startGame needs five things: hero, speed, map, tiles, neighbours',
      unknown: (n) => `Nothing on your island is called "${n}".`,
      didYouMean: (n) => ` Did you mean "${n}"? Capital letters count.`,
      useWord: ' Use a word from tiles, or the name of a neighbour.',
      noRule: (n) => `whenHeroMeets("${n}") needs a function: whenHeroMeets("${n}", function () { ... })`,
      items: {},
    },
  }
  const L = TEXTS[document.documentElement.lang] || TEXTS.de
  const label = (item) => L.items[item] || item

  /* ------------------------------------------------------------ drawings */

  const SHADE = 'rgba(24,42,70,.16)'
  const LIGHT = 'rgba(255,255,255,.28)'
  const INK = '#2b2a3a'
  const mirror = (s) => `${s}<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`
  let uid = 0

  const HEAD = 'M50 18C74 18 86 32 86 49C86 66 70 75 50 75C30 75 14 66 14 49C14 32 26 18 50 18z'
  const BODY = 'M28 92C28 72 38 66 50 66C62 66 72 72 72 92C72 108 62 113 50 113C38 113 28 108 28 92z'
  const eyes = (x = 14, y = 49, r = 4.8, ink = INK) =>
    `<g class="eyes" style="transform-origin:50px ${y}px">${[50 - x, 50 + x]
      .map((cx) => `<ellipse cx="${cx}" cy="${y}" rx="${r}" ry="${r * 1.28}" fill="${ink}"/><circle cx="${cx - r * 0.32}" cy="${y - r * 0.5}" r="${r * 0.38}" fill="#fff"/>`)
      .join('')}</g><g class="eyes-happy" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linecap="round">${[50 - x, 50 + x]
      .map((cx) => `<path d="M${cx - 5.5} ${y + 2}q5.5-7.5 11 0"/>`)
      .join('')}</g>`
  const mouth = (y = 62, ink = INK) =>
    `<path class="mouth" d="M43 ${y}q3.5 4.5 7 0q3.5 4.5 7 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/><ellipse class="mouth-open" cx="50" cy="${y + 3}" rx="5" ry="5.5" fill="#8c2f39"/>`
  const nose = (y = 57, c = INK) => `<path d="M44.5 ${y - 3}q5.5-3 11 0q0 5-5.5 6.500q-5.500-1.500-5.500-6.500z" fill="${c}"/>`
  const blush = (c = '#ff7d6b', y = 60, x = 24) => mirror(`<ellipse cx="${50 - x}" cy="${y}" rx="6" ry="3.8" fill="${c}" opacity=".5"/>`)

  const ANIMALS = {
    fox: {
      c: '#f0803c', belly: '#fff0d8', feet: '#6b3426', hatY: 20,
      ears: mirror('<path d="M17 40L15 7Q16 1 22 4L46 21z" fill="#f0803c"/><path d="M21 29L20 12L34 22z" fill="#6b3426"/>'),
      marks: '<path d="M10 50C24 46 38 48 45 57Q50 62 55 57C62 48 76 46 90 50L90 80L10 80z" fill="#fff0d8"/>',
      face: eyes(15, 47) + nose(57) + mouth(63) + blush('#ff7d6b', 58, 26),
      tail: '<path d="M64 104C94 112 106 84 91 62C85 74 80 80 66 86z" fill="#f0803c"/><path d="M96 82C100 72 96 66 91 62C88 68 86 72 82 76C86 77 92 78 96 82z" fill="#fff0d8"/>',
      voice: 420,
    },
    bear: {
      c: '#a56a45', belly: '#e9c39a', feet: '#7d4c31', hatY: 20,
      ears: mirror('<circle cx="23" cy="25" r="12" fill="#a56a45"/><circle cx="24" cy="26" r="6.500" fill="#e9a987"/>'),
      marks: '<ellipse cx="50" cy="62" rx="17" ry="12" fill="#e9c39a"/>',
      face: eyes(17, 47) + nose(56) + mouth(62) + blush('#ff7d6b', 59, 27),
      voice: 190,
    },
    cat: {
      c: '#46506a', belly: '#dfe3ec', feet: '#dfe3ec', hatY: 20,
      ears: mirror('<path d="M17 38L17 9Q18 4 23 7L44 21z" fill="#46506a"/><path d="M22 28L22 14L34 22z" fill="#ef9aa0"/>'),
      marks: '<ellipse cx="50" cy="65" rx="15" ry="11" fill="#dfe3ec"/><path d="M50 14l4 14l-4 8l-4-8z" fill="#343c52"/>',
      face: mirror('<circle cx="34" cy="48" r="8.500" fill="#ffd257"/>') + eyes(16, 48, 4.4) + nose(58, '#ef9aa0') + mouth(63),
      tail: '<path d="M68 104C92 108 96 88 86 80C80 74 88 66 92 72" fill="none" stroke="#46506a" stroke-width="9" stroke-linecap="round"/>',
      voice: 480,
    },
    bunny: {
      c: '#f3e3d0', belly: '#fffaf0', feet: '#e2c9ae', hatY: 20,
      ears: mirror('<g transform="rotate(-9 34 22)"><ellipse cx="34" cy="6" rx="9.500" ry="25" fill="#f3e3d0"/><ellipse cx="34" cy="7" rx="4.800" ry="18" fill="#f3a9a2"/></g>'),
      marks: '',
      face: eyes(16, 48) + nose(57, '#e8757a') + mouth(62) + '<rect x="47" y="65" width="6" height="6" rx="1.500" fill="#fff"/>' + blush(),
      tail: '<circle cx="74" cy="102" r="8" fill="#fffaf0"/>',
      voice: 560,
    },
    mouse: {
      c: '#b3a7bd', belly: '#ece4f0', feet: '#e69aa0', hatY: 21,
      ears: mirror('<circle cx="17" cy="23" r="19" fill="#b3a7bd"/><circle cx="18" cy="24" r="12.500" fill="#f0a9ad"/>'),
      marks: '<ellipse cx="50" cy="66" rx="14" ry="10" fill="#ece4f0"/>',
      face: eyes(14, 49) + '<circle cx="50" cy="58" r="4.500" fill="#e8757a"/>' + mouth(64) + blush(),
      tail: '<path d="M68 106C90 112 98 98 90 90C84 84 92 78 97 82" fill="none" stroke="#e69aa0" stroke-width="4" stroke-linecap="round"/>',
      voice: 700,
    },
    frog: {
      c: '#7cb84e', belly: '#e3efb0', feet: '#5b9538', hatY: 24,
      ears: mirror('<circle cx="28" cy="23" r="14" fill="#7cb84e"/>'),
      marks: '<path d="M10 62C30 70 70 70 90 62L90 80L10 80z" fill="#e3efb0"/>',
      face: mirror('<circle cx="28" cy="22" r="9.500" fill="#fffbe8"/>') + eyes(22, 22, 5) + '<path class="mouth" d="M30 57Q50 70 70 57" fill="none" stroke="#2f5a2a" stroke-width="3" stroke-linecap="round"/><path class="mouth-open" d="M36 58Q50 76 64 58z" fill="#8c2f39"/>' + blush('#ff8a5c', 55, 29),
      voice: 150,
    },
    owl: {
      c: '#8c6a55', belly: '#f0dcbc', feet: '#f0a03c', hatY: 18,
      ears: mirror('<path d="M20 34L12 9L40 20z" fill="#8c6a55"/>'),
      marks: mirror('<circle cx="35" cy="48" r="17" fill="#f0dcbc"/>'),
      face: mirror('<circle cx="35" cy="48" r="10.500" fill="#ffc83d"/>') + eyes(15, 48, 5.6) + '<path d="M44 55L56 55L50 67z" fill="#e8842c"/>',
      voice: 260,
    },
    panda: {
      c: '#fbf6ec', belly: '#fff', feet: '#37394a', arms: '#37394a', hatY: 20,
      ears: mirror('<circle cx="22" cy="24" r="12" fill="#37394a"/>'),
      marks: mirror('<ellipse cx="34" cy="49" rx="10" ry="12" fill="#37394a" transform="rotate(28 34 49)"/>'),
      face: mirror('<circle cx="35" cy="48" r="6.500" fill="#fff"/>') + eyes(15, 48, 4.2) + nose(57) + mouth(63) + blush('#ff7d6b', 62, 28),
      voice: 230,
    },
    penguin: {
      c: '#34486a', belly: '#fdf8ea', feet: '#f0953a', hatY: 18,
      ears: '',
      marks: '<path d="M50 36C40 22 18 30 22 54C26 72 74 72 78 54C82 30 60 22 50 36z" fill="#fdf8ea"/>',
      face: eyes(14, 48) + '<path d="M41 56Q50 50 59 56Q50 67 41 56z" fill="#f0953a"/>' + blush('#ff7d6b', 58, 23),
      voice: 380,
    },
    pig: {
      c: '#f4a9a4', belly: '#fbd0c8', feet: '#c96f70', hatY: 20,
      ears: mirror('<path d="M18 34Q10 12 22 12Q36 14 42 24z" fill="#e88b8a"/>'),
      marks: '',
      face: eyes(18, 46) + '<ellipse cx="50" cy="58" rx="13" ry="9" fill="#e88b8a"/>' + mirror('<ellipse cx="45.500" cy="58" rx="2.200" ry="3.400" fill="#9d4a50"/>') + '<path class="mouth" d="M44 70q6 4 12 0" fill="none" stroke="#9d4a50" stroke-width="2.400" stroke-linecap="round"/><ellipse class="mouth-open" cx="50" cy="71" rx="5" ry="3" fill="#8c2f39"/>',
      voice: 300,
    },
    goose: { voice: 330, hatY: 3 },
    ghost: { voice: 610, hatY: 14 },
  }

  const HATS = {
    chef: '<path d="M34 6C24 6 22-9 34-10C36-22 64-22 66-10C78-9 76 6 66 6L65 18L35 18z" fill="#fffaf0"/><path d="M66 6L65 18L52 18C62 14 66 4 66-10C78-9 76 6 66 6z" fill="rgba(24,42,70,.12)"/><rect x="34" y="12" width="32" height="7" rx="3" fill="currentColor"/>',
    sailor: '<path d="M30 4Q50-8 70 4L66 14L34 14z" fill="#fffaf0"/><rect x="28" y="10" width="44" height="9" rx="4.500" fill="currentColor"/>',
    party: '<path d="M50-22L66 18Q50 24 34 18z" fill="currentColor"/><path d="M43-4L58-2L61 6L39 4zM36 13L64 13L66 18Q50 24 34 18z" fill="#fff4d2" opacity=".9"/><circle cx="50" cy="-22" r="6" fill="#ffcf4a"/>',
    crown: '<path d="M30 18L27-6L39 5L50-12L61 5L73-6L70 18Q50 24 30 18z" fill="#ffc63d"/><path d="M50-12L61 5L73-6L70 18Q60 21 50 21z" fill="#ec9f24" opacity=".55"/><circle cx="50" cy="10" r="4" fill="currentColor"/>',
    flower: '<g transform="translate(70 14)"><g fill="currentColor"><circle cx="0" cy="-7" r="6"/><circle cx="7" cy="-1" r="6"/><circle cx="4" cy="7" r="6"/><circle cx="-4" cy="7" r="6"/><circle cx="-7" cy="-1" r="6"/></g><circle r="4.500" fill="#fff0c2"/></g>',
  }

  const scarf = (y = 0) =>
    `<g transform="translate(0 ${y})"><path d="M58 78L70 80L69 98Q63 100 58 97z" fill="currentColor"/><path d="M58 78L70 80L69 98Q63 100 58 97z" fill="${SHADE}"/><path d="M29 69C40 77 60 77 71 69Q75 75 72 80C60 88 40 88 28 80Q25 75 29 69z" fill="currentColor"/></g>`

  function drawAnimal(kind, hat, crop) {
    const a = ANIMALS[kind]
    const id = `head${++uid}`
    const topping = HATS[hat] ? `<g class="hat" transform="translate(0 ${a.hatY - 16})">${HATS[hat]}</g>` : ''
    let art
    if (kind === 'goose') {
      art = `<g class="tail"><path d="M70 84L98 74Q98 90 78 102z" fill="#e9e6dc"/></g>
        <path d="M36 108l-7 6h16zM64 108l-7 6h16z" fill="#f0953a"/>
        <path d="M20 90C20 74 34 70 50 70C70 70 82 78 82 92C82 106 68 111 50 111C32 111 20 104 20 90z" fill="#fffdf4"/>
        <path d="M82 92C82 106 68 111 50 111C40 111 32 109 27 105C50 108 72 102 78 80C81 84 82 88 82 92z" fill="${SHADE}"/>
        <g class="arm-r"><path d="M58 84C72 78 84 86 80 98C70 104 58 98 58 84z" fill="#ece8dc"/></g>
        <g class="head"><path d="M37 34L63 34C63 54 64 66 68 80Q50 90 32 80C36 66 37 54 37 34z" fill="#fffdf4"/>
        <path d="M63 34C63 54 64 66 68 80Q62 84 54 85C58 70 58 50 56 34z" fill="${SHADE}"/>
        <path d="M33 60C44 67 56 67 67 60L69 69C58 77 42 77 31 69z" fill="currentColor"/><path d="M46 69L34 84L44 82L50 72L56 82L66 84L54 69z" fill="currentColor"/><circle cx="50" cy="69" r="5" fill="#fff4d2"/>
        <path d="M50 4C66 4 74 14 74 26C74 40 64 47 50 47C36 47 26 40 26 26C26 14 34 4 50 4z" fill="#fffdf4"/>
        <g class="face">${eyes(14, 23, 4.4)}<path class="brow" d="M29 13l10 4M71 13l-10 4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <path class="mouth-open" d="M40 36Q50 52 60 36z" fill="#b34a2a"/><path d="M37 33Q50 22 63 33Q50 43 37 33z" fill="#f0953a"/><path d="M39 34Q50 40 61 34" fill="none" stroke="#c46a1f" stroke-width="2"/></g>${topping}</g>`
    } else if (kind === 'ghost') {
      art = `<g class="head"><path d="M50 12C76 12 82 34 82 60L84 106Q76 114 68 106Q59 116 50 107Q41 116 32 106Q24 114 16 106L18 60C18 34 24 12 50 12z" fill="#fbfaf2"/>
        <path d="M82 60L84 106Q76 114 68 106Q59 116 50 107C70 98 74 60 70 22C80 32 82 46 82 60z" fill="${SHADE}"/>
        ${scarf(6)}<g class="face">${eyes(14, 46, 5.5)}<ellipse cx="50" cy="60" rx="5" ry="6" fill="${INK}"/>${blush()}</g>${topping}</g>`
    } else {
      art = `<g class="tail">${a.tail || ''}</g>
        <ellipse class="foot-l" cx="39" cy="111" rx="9" ry="5.500" fill="${a.feet}"/><ellipse class="foot-r" cx="61" cy="111" rx="9" ry="5.500" fill="${a.feet}"/>
        <path d="${BODY}" fill="${a.c}"/><ellipse class="belly" cx="50" cy="97" rx="14" ry="13" fill="${a.belly}"/>
        <path d="M72 92C72 108 62 113 50 113C44 113 38 112 34 108C54 110 66 100 66 74C70 78 72 84 72 92z" fill="${SHADE}"/>
        <ellipse class="arm-l" cx="28" cy="90" rx="6.500" ry="11" fill="${a.arms || a.c}" transform="rotate(16 28 90)"/><ellipse class="arm-r" cx="72" cy="90" rx="6.500" ry="11" fill="${a.arms || a.c}" transform="rotate(-16 72 90)"/>
        ${scarf()}
        <g class="head"><g class="ears">${a.ears}</g>
        <clipPath id="${id}"><path d="${HEAD}"/></clipPath><path d="${HEAD}" fill="${a.c}"/>
        <g clip-path="url(#${id})"><g class="face">${a.marks}</g><path d="M92 40C92 70 66 80 40 79C66 72 80 56 78 26z" fill="${SHADE}"/><ellipse cx="34" cy="27" rx="13" ry="5" fill="${LIGHT}" transform="rotate(-24 34 27)"/></g>
        <g class="face">${a.face}</g>${topping}</g>`
    }
    return `<svg viewBox="${crop ? '4 -18 92 104' : '0 0 100 120'}" aria-hidden="true">${art}</svg>`
  }

  // Every drawing: [width, height, svg]. The bottom centre stands on the tile.
  const shadow = (cx, cy, rx, ry) => `<ellipse cx="${cx + 5}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(24,42,70,.22)"/>`
  const ART = {
    tree: [
      [88, 100, `${shadow(44, 91, 27, 8)}<path d="M37 92Q41 74 38 58H50Q48 76 53 92Q45 97 37 92z" fill="#7d4c37"/><path d="M45 58H50Q48 76 53 92Q49 95 45 94z" fill="${SHADE}"/>
        <g class="sway"><path d="M44 4C61 2 71 13 71 24C85 30 86 50 74 58C68 71 53 70 44 67C33 73 18 69 14 58C2 51 4 31 17 26C17 12 28 4 44 4z" fill="currentColor"/>
        <path d="M71 24C85 30 86 50 74 58C68 71 53 70 44 67C33 73 18 69 14 58C32 65 50 62 58 50C67 45 72 36 71 24z" fill="${SHADE}"/>
        <path d="M24 26C25 16 34 10 44 11C38 14 31 19 30 27C26 29 22 32 18 38C17 32 19 28 24 26z" fill="${LIGHT}"/><path d="M38 38q5 5 11 1M56 27q4 4 9 1M27 49q5 4 10 1" fill="none" stroke="${SHADE}" stroke-width="3" stroke-linecap="round"/></g>`],
      [88, 100, `${shadow(44, 91, 25, 8)}<path d="M38 92Q41 78 39 64H49Q48 78 52 92Q45 97 38 92z" fill="#7d4c37"/>
        <g class="sway"><path d="M44 0C52 10 62 18 67 28Q69 34 62 34C68 41 74 47 77 54Q78 61 69 60Q58 70 44 69Q30 70 19 60Q10 61 11 54C14 47 20 41 26 34Q19 34 21 28C26 18 36 10 44 0z" fill="currentColor"/>
        <path d="M44 0C52 10 62 18 67 28Q69 34 62 34C68 41 74 47 77 54Q78 61 69 60Q58 70 44 69Q30 70 19 60C40 62 54 54 52 34C58 30 50 12 44 0z" fill="${SHADE}"/><path d="M41 10C36 18 30 23 28 28Q34 27 38 21zM30 38C25 44 20 49 18 54Q27 52 33 42z" fill="${LIGHT}"/></g>`],
    ],
    palm: [[104, 112, `${shadow(50, 103, 22, 7)}<path d="M42 104C50 80 48 60 56 40L65 42C58 64 62 84 58 104Q50 109 42 104z" fill="#a8714a"/><path d="M58 104C62 84 58 64 65 42L61 41C54 62 56 84 50 106z" fill="${SHADE}"/><path d="M47 90l12 1M49 77l10 1M51 64l9 2" stroke="#7d4c37" stroke-width="3" stroke-linecap="round"/>
        <g class="sway"><path d="M60 42C50 22 28 18 8 34C28 32 40 36 58 46zM60 42C72 20 90 20 102 34C86 32 76 36 62 46z" fill="currentColor"/><path d="M60 42C46 34 24 40 16 60C32 48 44 46 58 48zM60 42C76 36 94 44 98 62C86 50 76 48 62 48z" fill="currentColor"/><path d="M60 42C46 34 24 40 16 60C32 48 44 46 58 48zM60 42C76 36 94 44 98 62C86 50 76 48 62 48z" fill="${SHADE}"/><path d="M60 44C56 26 58 12 72 4C72 18 70 30 62 44z" fill="currentColor"/><path d="M60 42C50 26 34 22 18 29C34 26 46 30 60 42z" fill="${LIGHT}"/><circle cx="55" cy="49" r="5.500" fill="#8a5236"/><circle cx="65" cy="50" r="5.500" fill="#744430"/></g>`]],
    rock: [
      [74, 66, `${shadow(37, 58, 30, 7)}<path d="M6 52C4 36 14 14 32 10C50 6 66 22 69 48Q70 60 56 61H18Q7 61 6 52z" fill="currentColor"/><path d="M69 48Q70 60 56 61H18Q9 61 7 55C30 58 50 48 52 17C62 24 67 36 69 48z" fill="${SHADE}"/><path d="M16 34C19 23 26 16 35 15C41 18 38 24 31 25C24 27 21 31 16 34z" fill="${LIGHT}"/><path d="M34 40l8 5l-2 7" fill="none" stroke="${SHADE}" stroke-width="3" stroke-linecap="round"/>`],
      [74, 72, `${shadow(37, 64, 30, 7)}<path d="M5 58C4 44 10 32 16 26C18 12 34 4 46 10C60 14 70 34 70 54Q70 67 57 67H17Q6 67 5 58z" fill="currentColor"/><path d="M70 54Q70 67 57 67H17Q9 67 6 62C34 63 54 50 48 11C60 16 70 36 70 54z" fill="${SHADE}"/><path d="M21 28C23 18 32 12 40 13C42 18 36 20 32 23C28 26 26 32 18 36z" fill="${LIGHT}"/><path d="M8 60q6-7 12-2q6-6 11 1" fill="none" stroke="#7fa544" stroke-width="5" stroke-linecap="round"/>`],
    ],
    flower: [
      [56, 44, `<path d="M16 40V24M30 42V18M43 40V27" stroke="#5f9440" stroke-width="3.500" stroke-linecap="round"/><path d="M30 38q-9 0-10-8q9 0 10 8zM43 38q8-1 8-8q-8 1-8 8z" fill="#5f9440"/>${[[16, 20, 7], [30, 13, 9], [43, 23, 6.500]].map(([x, y, r]) => `<g class="bloom" transform="translate(${x} ${y}) scale(${r / 9})"><g fill="currentColor"><circle cx="0" cy="-6" r="5.500"/><circle cx="6" cy="-1.500" r="5.500"/><circle cx="3.700" cy="5" r="5.500"/><circle cx="-3.700" cy="5" r="5.500"/><circle cx="-6" cy="-1.500" r="5.500"/></g><circle r="4" fill="#fff0c2"/></g>`).join('')}`],
    ],
    house: [[118, 122, `${shadow(60, 112, 50, 8)}<g class="smoke"><circle cx="88" cy="10" r="6"/><circle cx="88" cy="10" r="5"/><circle cx="88" cy="10" r="7"/></g>
        <path d="M80 14h15v26H80z" fill="#c9b8a0"/><path d="M88 14h7v26h-7z" fill="${SHADE}"/><rect x="77" y="11" width="21" height="6" rx="2" fill="#9c8870"/>
        <path d="M18 54H100V108Q100 113 95 113H23Q18 113 18 108z" fill="#fff3d9"/><path d="M18 54H100V66Q60 72 18 66z" fill="${SHADE}"/><path d="M82 60H100V108Q100 113 95 113H82z" fill="${SHADE}"/>
        <path d="M59 14L112 50Q116 58 106 60H12Q2 58 6 50z" fill="currentColor"/><path d="M59 14L112 50Q116 58 106 60H70C84 50 76 30 59 14z" fill="${SHADE}"/><path d="M57 21L20 47Q32 46 57 21z" fill="${LIGHT}"/>
        <path d="M49 113V88Q49 77 59 77Q69 77 69 88V113z" fill="#8a5236"/><path d="M61 77Q69 79 69 88V113H61z" fill="${SHADE}"/><circle cx="64" cy="97" r="2" fill="#ffcf4a"/>
        <rect class="window" x="25" y="76" width="17" height="17" rx="3" fill="#8fd3d6"/><path d="M33.500 76v17M25 84.500h17" stroke="#fff3d9" stroke-width="2.500"/><rect x="23" y="93" width="21" height="4" rx="2" fill="#8a5236"/><rect class="window" x="76" y="76" width="17" height="17" rx="3" fill="#8fd3d6"/><path d="M84.500 76v17M76 84.500h17" stroke="#fff3d9" stroke-width="2.500"/><rect x="74" y="93" width="21" height="4" rx="2" fill="#8a5236"/>
        <circle cx="59" cy="42" r="11" fill="#fff3d9"/><path d="M52 44Q52 36 59 36Q66 36 66 44z" fill="#d9964a"/><path d="M55 40l2 3M59 39l2 3" stroke="#a8652c" stroke-width="1.800" stroke-linecap="round"/>`]],
    lighthouse: [[96, 214, `${shadow(48, 203, 38, 9)}<path d="M26 60H70L80 198Q80 206 70 206H26Q16 206 16 198z" fill="#fff6e4"/>
        <path d="M23.400 96L72.600 96L74.900 128L21.100 128zM18.800 160L77.200 160L79.500 192L16.500 192z" fill="currentColor"/><path d="M52 60H70L80 198Q80 206 70 206H54C62 160 60 100 52 60z" fill="${SHADE}"/>
        <path d="M36 206V184Q36 172 48 172Q60 172 60 184V206z" fill="#5d3b33"/><circle cx="54" cy="191" r="2.300" fill="#ffcf4a"/><rect x="42" y="136" width="12" height="16" rx="6" fill="#33465c"/><rect x="42" y="74" width="12" height="14" rx="6" fill="#33465c"/>
        <rect x="16" y="54" width="64" height="9" rx="4" fill="#33465c"/><path d="M20 54V42M34 54V42M62 54V42M76 54V42M18 42H78" stroke="#33465c" stroke-width="3" stroke-linecap="round"/>
        <rect x="32" y="26" width="32" height="28" fill="#cfe6e0"/><rect class="lamp" x="38" y="32" width="20" height="20" rx="9" fill="#8ba3a5"/><path d="M32 26V54M64 26V54M48 26V54" stroke="#33465c" stroke-width="2.500"/>
        <path d="M26 28Q48-6 70 28z" fill="currentColor"/><path d="M48 11Q62 14 70 28H50z" fill="${SHADE}"/><circle cx="48" cy="8" r="4.500" fill="#33465c"/>`]],
    door: [[80, 78, `${shadow(40, 70, 34, 6)}<path d="M4 18Q4 10 11 10Q18 10 18 18V72H4zM62 18Q62 10 69 10Q76 10 76 18V72H62z" fill="#c9b8a0"/><path d="M12 10Q18 11 18 18V72H12zM70 10Q76 11 76 18V72H70z" fill="${SHADE}"/>
        <g class="leaf leaf-l"><path d="M18 30Q28 20 40 19V70H18z" fill="#a5683f"/><path d="M28.500 24V70M18 56H40" stroke="#7d4c31" stroke-width="2.500"/></g><g class="leaf leaf-r"><path d="M62 30Q52 20 40 19V70H62z" fill="#925936"/><path d="M51.500 24V70M40 56H62" stroke="#6d402a" stroke-width="2.500"/></g>
        <g class="lock"><path d="M33 40V34Q33 27 40 27Q47 27 47 34V40" fill="none" stroke="#33465c" stroke-width="4"/><rect x="29" y="38" width="22" height="18" rx="5" fill="#ffc63d"/><path d="M40 38h6q5 0 5 5v8q0 5-5 5h-6z" fill="#ec9f24" opacity=".6"/><circle cx="40" cy="45" r="3" fill="#5d3b33"/><path d="M40 45v6" stroke="#5d3b33" stroke-width="3" stroke-linecap="round"/></g>`]],
    sign: [[60, 62, `${shadow(30, 56, 14, 5)}<path d="M26 28H34V57H26z" fill="#8a5236"/><rect x="4" y="6" width="52" height="34" rx="6" fill="#d9a566"/><path d="M4 32Q30 38 56 30V34Q56 40 50 40H10Q4 40 4 34z" fill="${SHADE}"/><text x="30" y="31" text-anchor="middle" font-size="22" font-weight="800" fill="#4c2f26">LETTER?</text>`]],
  }

  const ITEMS = {
    spoon: '<g transform="rotate(38 24 24)"><path d="M24 24L27 45Q24 48 21 45z" fill="#c98a4e"/><ellipse cx="24" cy="13" rx="9" ry="11.500" fill="#d99c5c"/><ellipse cx="23.500" cy="13.500" rx="5.500" ry="8" fill="#b3763f"/><ellipse cx="22" cy="10" rx="2" ry="3.500" fill="#f0c48c" opacity=".7"/></g>',
    key: '<g transform="rotate(35 24 24)"><path d="M21 20H27V45H21zM27 34H34V39H27zM27 41H32V45H27z" fill="#f2b32e"/><circle cx="24" cy="13" r="11" fill="#ffc93f"/><circle cx="24" cy="13" r="4.500" fill="#a8672a"/><path d="M15 11Q17 5 23 4.500" stroke="#fff3c4" stroke-width="2.500" fill="none" stroke-linecap="round"/></g>',
    shell: '<path d="M24 42L17 40Q3 28 6 18Q9 12 14 13Q17 6 24 6Q31 6 34 13Q39 12 42 18Q45 28 31 40z" fill="#ff9c8a"/><path d="M34 13Q39 12 42 18Q45 28 31 40L24 42Q34 30 34 13z" fill="rgba(150,40,60,.22)"/><path d="M24 40V12M20 39L12 19M28 39L36 19" stroke="#fff0e2" stroke-width="2.800" stroke-linecap="round"/>',
    bun: '<path d="M4 30Q4 11 24 11Q44 11 44 30Q44 38 36 38H12Q4 38 4 30z" fill="#dc9446"/><path d="M44 30Q44 38 36 38H16Q36 34 34 14Q44 19 44 30z" fill="rgba(130,60,20,.25)"/><path d="M14 20l4 6M22 17l4 7M31 18l3 6" stroke="#fff0c2" stroke-width="3" stroke-linecap="round"/>',
    apple: '<path d="M24 15Q34 8 41 17Q46 28 36 40Q30 45 24 41Q18 45 12 40Q2 28 7 17Q14 8 24 15z" fill="#e2483c"/><path d="M41 17Q46 28 36 40Q30 45 24 41Q38 34 35 12Q39 13 41 17z" fill="rgba(110,10,40,.25)"/><path d="M24 15Q23 8 27 4" stroke="#6b3f2c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M27 9Q34 2 39 7Q34 12 27 9z" fill="#6fae48"/>',
    gem: '<path d="M13 8H35L45 20L24 43L3 20z" fill="#4cc4c9"/><path d="M35 8L45 20L24 43L31 20z" fill="#2a93a6"/><path d="M13 8L17 20L3 20z" fill="#b8f0e8"/><path d="M17 20H31L24 43z" fill="#7fdfdc"/>',
    star: '<path d="M24 3L30 17L45 18.500L34 28.500L37 43L24 35.500L11 43L14 28.500L3 18.500L18 17z" fill="#ffcb3d" stroke="#ffcb3d" stroke-width="3" stroke-linejoin="round"/><path d="M24 3L30 17L45 18.500L34 28.500L37 43L24 35.500z" fill="#ee9d25" opacity=".45"/>',
    mushroom: '<path d="M18 26H30L32 42Q24 47 16 42z" fill="#fff0d8"/><path d="M3 27Q5 6 24 5Q43 6 45 27Q24 34 3 27z" fill="#e2483c"/><circle cx="17" cy="16" r="4" fill="#fff0d8"/><circle cx="31" cy="13" r="3" fill="#fff0d8"/><circle cx="35" cy="22" r="3.500" fill="#fff0d8"/>',
    letter: '<rect x="4" y="11" width="40" height="28" rx="4" fill="#fff6e0"/><path d="M5 14L24 28L43 14" fill="none" stroke="#d8b98a" stroke-width="3"/><circle cx="24" cy="28" r="5.500" fill="#e2483c"/>',
    fish: '<path d="M34 24L46 14V34z" fill="#3a86a8"/><path d="M3 24Q18 6 37 24Q18 42 3 24z" fill="#58aacb"/><path d="M3 24Q18 42 37 24Q20 30 3 24z" fill="#cfeaf0"/><circle cx="12" cy="21" r="2.600" fill="#2b2a3a"/>',
  }
  const LOOSE = ['shell', 'star'] // picked up, but not kept in the bag
  const GROUND = ['water', 'sand', 'grass', 'bridge']
  const SOLID = ['water', 'tree', 'rock', 'house', 'lighthouse', 'door', 'sign']

  const itemSvg = (name) => `<svg viewBox="0 0 48 48" aria-hidden="true">${ITEMS[name] || `<rect x="6" y="8" width="36" height="34" rx="8" fill="#d9a566"/><text x="24" y="34" text-anchor="middle" font-size="24" font-weight="800" fill="#4c2f26">${String(name)[0].toUpperCase()}</text>`}</svg>`

  function thingSvg(kind, c, r, onSand, letter) {
    const list = ART[kind === 'tree' && onSand ? 'palm' : kind]
    const [w, h, art] = list[Math.floor(rnd(c, r) * list.length)]
    const text = kind === 'sign' ? art.replace('LETTER?', letter.replace(/[<&]/g, '?')) : art
    return `<svg viewBox="0 0 ${w} ${h}" style="width:${w}px;height:${h}px;margin-left:${-w / 2}px" aria-hidden="true">${text}</svg>`
  }

  /* --------------------------------------------------------------- sound */

  let audio, out, muted = false
  function wake() {
    try {
      if (!audio) {
        audio = new AudioContext()
        out = audio.createGain()
        out.gain.value = 0.5
        out.connect(audio.destination)
      }
      if (audio.state === 'suspended') audio.resume()
    } catch {}
  }
  function tone(hz, { at = 0, long = 0.12, type = 'triangle', vol = 0.12, to } = {}) {
    if (!audio || muted) return
    try {
      const t = audio.currentTime + at
      const o = audio.createOscillator()
      const g = audio.createGain()
      o.type = type
      o.frequency.setValueAtTime(hz, t)
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + long)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(vol, t + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0001, t + long)
      o.connect(g).connect(out)
      o.start(t)
      o.stop(t + long + 0.02)
    } catch {}
  }
  let noise
  function puff(hz, vol = 0.06, long = 0.07, at = 0) {
    if (!audio || muted) return
    try {
      if (!noise) {
        noise = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate)
        const d = noise.getChannelData(0)
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      }
      const t = audio.currentTime + at
      const s = audio.createBufferSource()
      const f = audio.createBiquadFilter()
      const g = audio.createGain()
      s.buffer = noise
      f.type = 'bandpass'
      f.frequency.value = hz
      g.gain.setValueAtTime(vol, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + long)
      s.connect(f).connect(g).connect(out)
      s.start(t)
      s.stop(t + long)
    } catch {}
  }
  const tune = (notes, step = 0.09, opts) => notes.forEach((n, i) => n && tone(n, { at: i * step, long: 0.22, ...opts }))
  const stepSound = {
    grass: () => puff(900 + Math.random() * 300, 0.09, 0.06),
    sand: () => puff(2400 + Math.random() * 500, 0.06, 0.09),
    bridge: () => tone(190 + Math.random() * 40, { long: 0.06, vol: 0.16 }),
  }

  /* --------------------------------------------------------------- state */

  const game = $('#game') || document.body.appendChild(Object.assign(document.createElement('main'), { id: 'game' }))
  const island = $('#island') || game.appendChild(Object.assign(document.createElement('div'), { id: 'island' }))
  game.tabIndex = 0
  const world = el('world', '', island)
  const lights = el('lights', '', game)
  const fx = el('fx', '', game)
  const hint = el('hint', L.hint, game)
  const tools = el('tools', '', game)

  const rules = {}
  const bag = []
  let grid = [], rows = 0, cols = 0
  let legend = {}, people = {}
  let hero, heroKind = 'fox', heroHat, speed = 5
  let started = false, lampOn = false, night = false, moved = false
  const at = (c, r) => grid[r]?.[c]

  /* ------------------------------------------------------------- drawing */

  /** A soft, hand-cut outline around a group of tiles. grow > 0 makes it bigger. */
  function outline(has, grow, wobble = 9) {
    const next = new Map()
    const add = (x1, y1, x2, y2, nx, ny) => {
      const k = `${x1},${y1}`
      if (!next.has(k)) next.set(k, [])
      next.get(k).push({ x1, y1, x2, y2, nx, ny })
    }
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        if (!has(c, r)) continue
        if (!has(c, r - 1)) add(c, r, c + 1, r, 0, -1)
        if (!has(c + 1, r)) add(c + 1, r, c + 1, r + 1, 1, 0)
        if (!has(c, r + 1)) add(c + 1, r + 1, c, r + 1, 0, 1)
        if (!has(c - 1, r)) add(c, r + 1, c, r, -1, 0)
      }
    let d = ''
    while (next.size) {
      const first = next.values().next().value[0]
      const loop = []
      let e = first
      do {
        loop.push(e)
        const k0 = `${e.x1},${e.y1}`
        const from = next.get(k0)
        from.splice(from.indexOf(e), 1)
        if (!from.length) next.delete(k0)
        const options = next.get(`${e.x2},${e.y2}`) || []
        // Two tiles that only touch at a corner stay two shapes: turn right.
        e = options.find((o) => o.nx === -e.ny && o.ny === e.nx) || options[0]
      } while (e && e !== first && loop.length < 5000)
      const pts = loop.map((b, i) => {
        const a = loop[(i + loop.length - 1) % loop.length]
        const same = a.nx === b.nx && a.ny === b.ny
        const nx = same ? b.nx : a.nx + b.nx
        const ny = same ? b.ny : a.ny + b.ny
        const w = (rnd(b.x1, b.y1) - 0.5) * 2 * wobble * (same ? 1 : 0.4)
        return [b.x1 * T + PAD + nx * (grow + w), b.y1 * T + PAD + ny * (grow + w)]
      })
      const mid = (p, q) => `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`
      d += `M${mid(pts.at(-1), pts[0])}`
      pts.forEach((p, i) => (d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, pts[(i + 1) % pts.length])}`))
      d += 'Z'
    }
    return d
  }

  const box = () => `left:${-PAD}px;top:${-PAD}px;width:${cols * T + PAD * 2}px;height:${rows * T + PAD * 2}px`
  function region(name, d, side) {
    if (!d) return
    const wrap = el('region', '', world)
    wrap.style.cssText = box()
    if (side) {
      const s = el(`${name} side`, '', wrap)
      s.style.clipPath = `path('${d}')`
      s.style.transform = `translateY(${side}px)`
    }
    el(name, '', wrap).style.clipPath = `path('${d}')`
  }

  const isLand = (cell) => cell && cell.ground !== 'water'

  function readMap(map) {
    if (!Array.isArray(map) || !map.length) throw new Error(L.badMap)
    const lines = map.map(String)
    rows = lines.length
    cols = Math.max(...lines.map((l) => [...l].length))
    const strange = new Set()
    grid = lines.map((line, r) =>
      Array.from({ length: cols }, (_, c) => {
        const letter = [...line][c] ?? '~'
        const cell = { c, r, letter, ground: null, thing: null, person: null }
        const word = legend[letter]
        if (letter === '@') cell.start = true
        else if (people[letter]) cell.person = people[letter]
        else if (word === undefined && letter === ' ') cell.ground = 'water'
        else if (word === undefined) {
          cell.thing = 'sign'
          strange.add(letter)
        } else if (GROUND.includes(word)) cell.ground = word
        else if (ART[word] || ITEMS[word]) cell.thing = word
        else {
          cell.custom = word
        }
        return cell
      }),
    )
    for (const letter of strange) console.log(L.strange(letter))
    if (!started)
      for (const [letter, p] of Object.entries(people)) if (!lines.some((l) => l.includes(letter))) console.log(L.missing(p.name || letter, letter))
    // Things stand on whatever ground is around them.
    for (let pass = 0; pass < 8; pass++) {
      const found = []
      for (const cell of grid.flat()) {
        if (cell.ground) continue
        const count = { grass: 0, sand: 0 }
        for (const [dc, dr, w] of [[0, 1, 3], [0, -1, 3], [1, 0, 3], [-1, 0, 3], [1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1]]) {
          const g = at(cell.c + dc, cell.r + dr)?.ground
          if (g in count) count[g] += w
        }
        if (count.grass || count.sand) found.push([cell, count.sand > count.grass ? 'sand' : 'grass'])
      }
      if (!found.length) break
      for (const [cell, g] of found) cell.ground = g
    }
    for (const cell of grid.flat()) cell.ground ??= 'grass'
  }

  function spot(cell, cls, html, z = 0) {
    const s = el('spot', '', world)
    s.style.cssText = `left:${cell.c * T}px;top:${cell.r * T}px;z-index:${10 + cell.r * 10 + z}`
    const inner = el(cls, html, s)
    if (!calm && !lampOn) {
      const far = Math.hypot(cell.c - hero.c, cell.r - hero.r)
      inner.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.12,.92)', opacity: 1, offset: 0.6 }, { transform: 'scale(.97,1.04)', offset: 0.8 }, { transform: 'none' }], { duration: 480, delay: 80 + far * 45, fill: 'backwards', easing: 'ease-out' })
    }
    return s
  }

  function build() {
    world.innerHTML = ''
    lights.innerHTML = ''
    if (!$('.water.sea', island)) {
      const sea = el('water sea')
      island.prepend(sea)
    }
    const land = (c, r) => isLand(at(c, r)) && at(c, r).ground !== 'bridge'
    const coast = outline(land, 9)
    const svgBox = `<svg class="region" style="${box()}" aria-hidden="true">`
    // Waves
    let waves = ['', '', '']
    for (let r = -9; r < rows + 9; r++)
      for (let c = -11; c < cols + 11; c++) {
        const near = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]].some(([a, b]) => land(c + a, r + b))
        const k = rnd(c, r, 3)
        if (near || k > 0.3) continue
        const x = c * T + rnd(c, r, 4) * 40, y = r * T + rnd(c, r, 5) * 40
        waves[Math.floor(k * 10)] += `M${x.toFixed()} ${y.toFixed()}q8-9 16 0q8-9 16 0${k > 0.15 ? 'q8-9 16 0' : ''}`
      }
    waves.forEach((d, i) => {
      const w = el(`waves w${i}`, `<svg style="overflow:visible;width:1px;height:1px"><path d="${d}"/></svg>`, world)
      w.style.zIndex = 0
    })
    world.insertAdjacentHTML('beforeend', `${svgBox}<path class="shallow" d="${coast}"/><path class="foam" d="${coast}"/></svg>`)
    region('sand', coast, 11)
    // Sand speckles
    let dots = '', tufts = '', patches = ''
    for (const cell of grid.flat()) {
      const x = cell.c * T + PAD, y = cell.r * T + PAD
      if (cell.ground === 'sand') for (let i = 0; i < 4; i++) dots += `M${(x + 6 + rnd(cell.c, cell.r, i) * 52).toFixed()} ${(y + 6 + rnd(cell.r, cell.c, i + 9) * 50).toFixed()}h.1`
      if (cell.ground === 'grass') {
        for (let i = 0; i < 2; i++) {
          const tx = x + 8 + rnd(cell.c, cell.r, i + 20) * 44, ty = y + 14 + rnd(cell.r, cell.c, i + 30) * 44
          tufts += `M${tx.toFixed()} ${ty.toFixed()}q-1-6-5-8M${tx.toFixed()} ${ty.toFixed()}v-10M${tx.toFixed()} ${ty.toFixed()}q1-6 5-8`
        }
        if (rnd(cell.c, cell.r, 40) > 0.8) patches += `<ellipse cx="${x + 32}" cy="${y + 34}" rx="${70 + rnd(cell.c, cell.r, 41) * 70}" ry="${34 + rnd(cell.c, cell.r, 42) * 26}"/>`
      }
    }
    const grass = (c, r) => at(c, r)?.ground === 'grass'
    const meadow = outline(grass, -3, 8)
    world.insertAdjacentHTML('beforeend', `${svgBox}<path class="dots" d="${dots}"/></svg>`)
    region('grass', meadow, 5)
    const clip = `meadow${++uid}`
    world.insertAdjacentHTML('beforeend', `${svgBox}<clipPath id="${clip}"><path d="${meadow}"/></clipPath><g clip-path="url(#${clip})"><g class="patches">${patches}</g><path class="tufts" d="${tufts}"/></g></svg>`)

    for (const cell of grid.flat()) {
      if (cell.ground === 'bridge') {
        const side = isLand(at(cell.c - 1, cell.r)) || isLand(at(cell.c + 1, cell.r))
        const b = el('tile bridge', `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="-6" y="14" width="76" height="44" rx="4" fill="rgba(24,42,70,.22)" transform="translate(4 7)"/><path d="M-6 13H70M-6 52H70" stroke="#7d4c31" stroke-width="5"/>${[-3, 14, 31, 48].map((x, i) => `<rect class="plank" style="animation-delay:${0.5 + i * 0.07 + (cell.c % 4) * 0.28}s" x="${x + 1}" y="${7 + (i % 2) * 2}" width="15" height="50" rx="4" fill="${i % 2 ? '#d49a5c' : '#c98b4e'}"/>`).join('')}<path d="M4 20v2M4 44v2M21 21v2M21 46v2M38 20v2M38 44v2M55 21v2M55 46v2" stroke="#7d4c31" stroke-width="3" stroke-linecap="round"/></svg>`, world)
        b.style.cssText = `left:${cell.c * T}px;top:${cell.r * T}px;${side ? '' : 'transform:rotate(90deg)'}`
        cell.el = b
      }
      if (cell.custom) {
        const same = (dc, dr) => at(cell.c + dc, cell.r + dr)?.custom === cell.custom
        const round = (a, b) => (same(...a) || same(...b) ? '0' : '20px')
        const t = el('tile custom', '', world)
        try {
          t.classList.add(cell.custom)
        } catch {
          throw new Error(L.badTile(cell.custom))
        }
        t.dataset.word = cell.custom
        t.style.cssText = `left:${cell.c * T}px;top:${cell.r * T}px;--round:${round([-1, 0], [0, -1])} ${round([1, 0], [0, -1])} ${round([1, 0], [0, 1])} ${round([-1, 0], [0, 1])};--wait:${-rnd(cell.c, cell.r, 7) * 3}s;--dot:${(20 + rnd(cell.c, cell.r, 8) * 55).toFixed()}%`
        if (!same(0, -1)) t.classList.add('top-edge')
        cell.el = t
      }
      if (cell.thing) {
        const item = ITEMS[cell.thing]
        const html = item ? `<div class="float">${itemSvg(cell.thing)}</div>` : thingSvg(cell.thing, cell.c, cell.r, cell.ground === 'sand', cell.letter)
        cell.spot = spot(cell, `thing ${item ? 'item ' : ''}${cell.thing}`, html)
        cell.spot.style.setProperty('--wait', `${-rnd(cell.c, cell.r, 7) * 5}s`)
        if (cell.thing === 'house') el('glow window-glow', '', lights).style.cssText = `left:${cell.c * T + 32}px;top:${cell.r * T + 28}px`
        if (cell.thing === 'lighthouse') {
          lamp = el('lamp-light', '<div class="beam"></div><div class="halo"></div>', lights)
          lamp.style.cssText = `left:${cell.c * T + 32}px;top:${cell.r * T - 108}px`
        }
      }
      if (cell.person) {
        const p = cell.person
        const kind = pickAnimal(p.animal)
        cell.spot = spot(cell, 'actor', `<div class="shadow"></div><div class="hop"><div class="neighbour ${kind}">${drawAnimal(kind, p.hat)}</div></div><div class="bubble"></div>`)
        cell.who = $('.neighbour', cell.spot)
        cell.who.dataset.name = p.name || 'Nobody'
        cell.spot.style.setProperty('--wait', `${-rnd(cell.c, cell.r, 7) * 5}s`)
        cell.kind = kind
      }
      if (grass(cell.c, cell.r) && rnd(cell.c, cell.r, 50) > 0.72) {
        const f = el('firefly', '', lights)
        f.style.cssText = `left:${cell.c * T + rnd(cell.c, cell.r, 51) * 60}px;top:${cell.r * T + rnd(cell.c, cell.r, 52) * 40}px;animation-delay:${-rnd(cell.c, cell.r, 53) * 6}s`
      }
    }
    for (const cell of grid.flat())
      if (cell.thing === 'flower' && rnd(cell.c, cell.r, 60) > 0.35) {
        const b = el('butterfly', '<i></i><i></i>', world)
        b.style.cssText = `left:${cell.c * T + 20}px;top:${cell.r * T - 6}px;animation-delay:${-rnd(cell.c, cell.r, 61) * 9}s`
      }
    el('clouds', '<svg viewBox="0 0 1400 900"><g fill="rgb(24,42,70)"><path d="M120 200q20-80 110-60q60-70 140-10q90-10 90 60q0 70-100 60h-170q-80 0-70-50z"/><path d="M880 610q30-70 100-50q70-60 130 10q90 0 80 60q-10 60-90 50h-150q-80-5-70-70z"/></g></svg>', world)
    world.append(hero.el)
  }
  let lamp

  function pickAnimal(kind) {
    const k = String(kind || '').trim().toLowerCase()
    if (Object.hasOwn(ANIMALS, k)) return k
    console.log(L.noAnimal(kind, Object.keys(ANIMALS).join(', ')))
    return 'ghost'
  }

  /* --------------------------------------------------------------- moving */

  const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }
  const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' }
  const held = []
  let tapped = null // one quick key press, remembered until the hero can use it
  let path = [] // steps to the tapped place
  let bumpLock = false
  let holdAt = null

  const blocked = (c, r) => {
    const cell = at(c, r)
    if (!cell) return true
    if (cell.person) return true
    if (cell.thing === 'door' && cell.open) return false
    if (cell.thing) return SOLID.includes(cell.thing)
    return cell.ground === 'water'
  }

  function look(actor, dir) {
    if (actor.dataset.dir !== dir) actor.dataset.dir = dir
  }

  function tryStep(dir) {
    const [dc, dr] = DIRS[dir]
    look(hero.el, dir)
    const c = hero.c + dc, r = hero.r + dr
    if (blocked(c, r)) {
      path = []
      if (bumpLock) return false
      bumpLock = true
      const cell = at(c, r)
      if (!calm) hero.hop.animate([{ transform: 'none' }, { transform: `translate(${dc * 13}px,${dr * 10}px) scale(${dc ? '.9,1.08' : '1.08,.9'})`, offset: 0.35 }, { transform: 'none' }], { duration: 230, easing: 'ease-out' })
      if (cell && (cell.person || cell.thing)) meet(cell)
      else {
        tone(120, { long: 0.07, vol: 0.1 })
        if (cell?.ground === 'water' || !cell) splash(hero.c * T + 32 + dc * 40, hero.r * T + 40 + dr * 38)
      }
      return false
    }
    bumpLock = false
    hero.move = { c, r, t: 0 }
    if (dialogue && performance.now() - dialogue.since > 350) closeTalk()
    if (!moved) {
      moved = true
      hint.classList.add('gone')
    }
    intro = 0
    return true
  }

  function nextDir() {
    if (tapped) {
      const d = tapped
      tapped = null
      return d
    }
    if (held.length) return held.at(-1)
    if (path.length) return path.shift()
    if (holdAt) {
      aim(holdAt.x, holdAt.y, true)
      return path.shift()
    }
  }

  function arrive() {
    hero.c = hero.move.c
    hero.r = hero.move.r
    hero.move = null
    const cell = at(hero.c, hero.r)
    ;(stepSound[cell.ground] || stepSound.grass)()
    if (!calm) {
      dust(hero.c * T + 32, hero.r * T + 54, cell.ground === 'sand' ? '#fff0c8' : cell.ground === 'grass' ? '#d9ea9a' : '#f1d3a4')
      cell.el?.animate([{ scale: 1 }, { scale: 0.93 }, { scale: 1 }], 220)
    }
    if (cell.thing || cell.custom) meet(cell)
    for (const o of grid.flat()) if (o.thing === 'tree' || o.thing === 'house') o.spot?.classList.toggle('see-through', o.c === hero.c && o.r === hero.r + 1)
    for (const o of grid.flat())
      if (o.person) {
        const dx = hero.c - o.c, dy = hero.r - o.r, far = Math.hypot(dx, dy)
        look(o.spot, far > 5 ? 'down' : Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : 'down')
        o.spot.classList.toggle('near', far < 2.9)
      }
  }

  /** Walk next to somebody, then bump into them. Standing behind them is the last choice. */
  function walkUpTo(cell) {
    const sides = [['right', -1, 0, 0], ['left', 1, 0, 0], ['up', 0, 1, 1], ['down', 0, -1, 4]]
    const ways = []
    for (const [dir, dc, dr, extra] of sides) {
      const c = cell.c + dc, r = cell.r + dr
      const here = c === hero.c && r === hero.r
      if (!here && blocked(c, r)) continue
      const way = walkFind({ c, r })
      if (here || way.found) ways.push({ cost: way.steps.length + extra, steps: [...(here ? [] : way.steps), dir] })
    }
    ways.sort((a, b) => a.cost - b.cost)
    return ways[0]?.steps || walkFind(cell).steps
  }

  function walkFind(goal) {
    const key = (c, r) => r * cols + c
    const from = new Map([[key(hero.c, hero.r), null]])
    const queue = [[hero.c, hero.r]]
    let best = [Infinity, hero.c, hero.r]
    for (let i = 0; i < queue.length; i++) {
      const [c, r] = queue[i]
      if (goal) {
        const far = Math.hypot(goal.c - c, goal.r - r)
        if (far < best[0]) best = [far, c, r]
        if (!far) break
      }
      for (const [name, [dc, dr]] of Object.entries(DIRS)) {
        const nc = c + dc, nr = r + dr
        if (!at(nc, nr) || from.has(key(nc, nr))) continue
        if (blocked(nc, nr)) continue
        from.set(key(nc, nr), [c, r, name])
        queue.push([nc, nr])
      }
    }
    const steps = []
    let at_ = from.get(key(best[1], best[2]))
    while (at_) {
      steps.unshift(at_[2])
      at_ = from.get(key(at_[0], at_[1]))
    }
    return { from, steps, key, found: best[0] === 0 }
  }

  function aim(x, y, quiet) {
    const p = toWorld(x, y)
    let c = Math.floor(p.x / T), r = Math.floor(p.y / T)
    // Tall things: a tap on the head counts too.
    const below = at(c, r + 1)
    if (below && !at(c, r)?.person && !ITEMS[at(c, r)?.thing] && (below.person || ['house', 'door'].includes(below.thing)) && p.y / T - r > 0.45) r++
    if (at(c, r + 2)?.thing === 'lighthouse') r += 2
    if (c === hero.c && r === hero.r) {
      path = []
      return
    }
    const cell = at(c, r)
    path = !quiet && cell && (cell.person || cell.thing) && blocked(c, r) ? walkUpTo(cell) : walkFind({ c, r }).steps
    if (!quiet) {
      const ring = el('ring', '', world)
      ring.style.cssText = `left:${c * T + 32}px;top:${r * T + 38}px`
      setTimeout(() => ring.remove(), 600)
    }
  }

  /* -------------------------------------------------------------- meeting */

  let meeting = null
  function meet(cell) {
    const name = cell.person ? cell.person.name : cell.thing || cell.custom
    if (cell.person && dialogue?.cell === cell) return advance()
    meeting = cell
    said = false
    if (ITEMS[cell.thing]) pickUp(cell)
    if (cell.thing === 'flower') cell.spot.firstChild.animate([{ transform: 'none' }, { transform: 'rotate(-12deg) scale(1.1,.85)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], 380)
    if (cell.thing === 'tree' || cell.thing === 'house') {
      cell.spot.firstChild.animate([{ transform: 'none' }, { transform: 'rotate(-3deg) scale(1.03,.97)' }, { transform: 'rotate(2deg)' }, { transform: 'none' }], 320)
      if (cell.thing === 'tree') leaves(cell)
    }
    if (cell.thing === 'door' && !cell.open) {
      cell.spot.firstChild.animate([0, -3, 3, -2, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), 260)
      tone(150, { long: 0.08, type: 'square', vol: 0.04 })
      tone(130, { at: 0.09, long: 0.08, type: 'square', vol: 0.04 })
    }
    if (!['door', 'tree', 'house'].includes(cell.thing) || !cell.open) rules[name]?.()
    if (cell.person) {
      if (!said) for (const line of [].concat(cell.person.says ?? '...')) say(cell.person.name || 'Nobody', line)
      if (!calm) hopOnce(cell.spot)
      cell.met = true
      $('.bubble', cell.spot).classList.remove('show')
    }
    if (cell.thing === 'sign' && !said) say(L.sign, L.signSays(cell.letter))
    meeting = null
  }

  function pickUp(cell) {
    const name = cell.thing
    cell.thing = null
    const s = cell.spot
    tune(LOOSE.includes(name) ? [880, 1319] : [659, 784, 1047, 1319], 0.06)
    sparkle(cell.c * T + 32, cell.r * T + 24)
    float(label(name), cell.c * T + 32, cell.r * T - 20)
    if (!LOOSE.includes(name)) bag.push(name)
    s.firstChild.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-46px) scale(1.35)', opacity: 1, offset: 0.5 }, { transform: 'translateY(-70px) scale(.2)', opacity: 0 }], { duration: calm ? 1 : 420, fill: 'forwards', easing: 'ease-out' }).onfinish = () => s.remove()
  }

  /* -------------------------------------------------------------- talking */

  let dialogue = null, said = false, batch = false
  const part = (id) => $(id) || (() => { throw new Error(L.noPart(id)) })()

  function say(name, words) {
    if (words === undefined) [name, words] = ['', name]
    part('#who'); part('#words')
    said = true
    halt()
    const page = { name: String(name), words: String(words), cell: meeting }
    if (batch && dialogue) return void dialogue.pages.push(page)
    batch = true
    setTimeout(() => (batch = false))
    dialogue = { pages: [page], i: 0, cell: meeting, since: performance.now() }
    showPage()
  }
  function showPage() {
    const page = dialogue.pages[dialogue.i]
    const boxEl = part('#dialogue')
    const person = grid.flat().find((c) => c.person && c.person.name === page.name)
    const cell = person || page.cell
    let art = drawAnimal(hero.kind, hero.hat, true)
    if (person) art = drawAnimal(person.kind, person.person.hat, true)
    else if (cell?.thing && ART[cell.thing]) art = thingSvg(cell.thing, 0, 0, false, cell.letter || '?').replace(/style="[^"]*"/, '')
    let face = $('.portrait', boxEl)
    if (!face) {
      face = el('portrait')
      boxEl.prepend(face)
    }
    face.className = `portrait ${person ? person.kind : cell?.thing || 'hero-colours'}`
    face.innerHTML = art
    if (person) face.style.color = getComputedStyle(person.who).color
    else face.style.color = cell?.spot ? getComputedStyle(cell.spot.firstChild).color : getComputedStyle(hero.look).color
    part('#who').textContent = page.name
    part('#words').textContent = ''
    dialogue.typed = 0
    dialogue.voice = person ? ANIMALS[person.kind].voice : 240
    game.classList.add('is-talking')
    boxEl.classList.toggle('more', dialogue.i < dialogue.pages.length - 1)
    if (boxEl.hidden || dialogue.i === 0) {
      boxEl.hidden = false
      if (!calm) boxEl.animate([{ transform: 'translateY(40px) scale(.9)', opacity: 0 }, { transform: 'translateY(-5px) scale(1.02)', opacity: 1, offset: 0.65 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' })
    }
    talking?.classList.remove('talking')
    talking = person?.spot
    talking?.classList.add('talking')
    face.classList.add('talking')
  }
  let talking = null
  function typeOn(dt) {
    if (!dialogue) return
    const { words } = dialogue.pages[dialogue.i]
    if (dialogue.typed >= words.length) return
    const before = Math.floor(dialogue.typed)
    dialogue.typed = calm ? words.length : dialogue.typed + dt * 42
    const now = Math.min(Math.floor(dialogue.typed), words.length)
    if (now === before) return
    part('#words').textContent = words.slice(0, now)
    if (now % 2 === 0 && /\w/.test(words[now - 1])) tone(dialogue.voice * (0.88 + (words.charCodeAt(now - 1) % 9) * 0.035), { long: 0.055, vol: 0.07 })
    if (now >= words.length) {
      talking?.classList.remove('talking')
      $('.portrait')?.classList.remove('talking')
    }
  }
  function advance() {
    if (!dialogue) return
    const words = dialogue.pages[dialogue.i].words
    if (dialogue.typed < words.length) {
      dialogue.typed = words.length - 0.01
      return
    }
    if (dialogue.i < dialogue.pages.length - 1) {
      dialogue.i++
      tone(520, { long: 0.05, vol: 0.06 })
      showPage()
    } else closeTalk()
  }
  function closeTalk() {
    dialogue = null
    game.classList.remove('is-talking')
    talking?.classList.remove('talking')
    const b = $('#dialogue')
    if (b) b.hidden = true
  }
  function halt() {
    held.length = 0
    path = []
    tapped = holdAt = null
  }

  /* ------------------------------------------------------------ particles */

  function bit(cls, x, y, frames, ms, style = '', parent = world) {
    const p = el(`bit ${cls}`, '', parent)
    p.style.cssText = `left:${x}px;top:${y}px;${style}`
    p.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).onfinish = () => p.remove()
  }
  function dust(x, y, color) {
    for (let i = 0; i < 3; i++) bit('dust', x + (i - 1) * 10, y, [{ transform: 'scale(.4)', opacity: 0.9 }, { transform: `translate(${(i - 1) * 14}px,-${6 + Math.random() * 8}px) scale(1.1)`, opacity: 0 }], 380, `background:${color}`)
  }
  function sparkle(x, y) {
    if (calm) return
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.28
      bit('spark', x, y, [{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * 46}px,${Math.sin(a) * 40 - 8}px) scale(1) rotate(90deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(${Math.cos(a) * 54}px,${Math.sin(a) * 48}px) scale(0)`, opacity: 0 }], 620)
    }
  }
  function splash(x, y) {
    puff(1300, 0.09, 0.2)
    if (calm) return
    for (let i = 0; i < 6; i++) bit('drop', x, y, [{ transform: 'none' }, { transform: `translate(${(i - 2.5) * 9}px,-${16 + Math.random() * 16}px)`, offset: 0.45 }, { transform: `translate(${(i - 2.5) * 14}px,4px) scale(.4)`, opacity: 0.3 }], 460)
    bit('ripple', x, y, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0.9 }, { transform: 'translate(-50%,-50%) scale(1.2)', opacity: 0 }], 700)
  }
  function leaves(cell) {
    puff(3000, 0.05, 0.16)
    if (calm) return
    const color = getComputedStyle(cell.spot.firstChild).color
    for (let i = 0; i < 4; i++) bit('leaf-bit', cell.c * T + 8 + i * 15, cell.r * T - 4, [{ transform: 'none', opacity: 1 }, { transform: `translate(${(i - 1.5) * 12}px,${44 + i * 5}px) rotate(${160 + i * 60}deg)`, opacity: 0 }], 900 + i * 90, `background:${color}`)
  }
  function float(text, x, y) {
    const f = el('float-word', '', world)
    f.textContent = text
    f.style.cssText = `left:${x}px;top:${y}px`
    f.animate([{ transform: 'translate(-50%,10px) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-12px) scale(1)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-18px)', opacity: 1, offset: 0.75 }, { transform: 'translate(-50%,-34px)', opacity: 0 }], 1200).onfinish = () => f.remove()
  }
  function hopOnce(actor, wait = 0) {
    $('.hop', actor)?.animate([{ transform: 'none' }, { transform: 'scale(1.1,.86)', offset: 0.18 }, { transform: 'translateY(-22px) scale(.93,1.08)', offset: 0.5 }, { transform: 'scale(1.08,.9)', offset: 0.85 }, { transform: 'none' }], { duration: 420, delay: wait, easing: 'ease-out' })
  }
  const everyone = () => [hero.el, ...grid.flat().filter((c) => c.person).map((c) => c.spot)]

  function confetti(n = 60) {
    if (calm) return
    const w = game.clientWidth, h = game.clientHeight
    const colors = ['#f4633a', '#ffcb3d', '#fff4d2', '#4cc4c9', '#ff9c8a']
    for (let i = 0; i < n; i++) {
      const x = Math.random() * w
      bit('paper', x, -20, [{ transform: 'none', opacity: 1 }, { transform: `translate(${(Math.random() - 0.5) * 160}px,${h * (0.6 + Math.random() * 0.5)}px) rotate(${Math.random() * 900}deg) rotateX(${Math.random() * 900}deg)`, opacity: 1, offset: 0.85 }, { transform: `translate(${(Math.random() - 0.5) * 160}px,${h + 30}px) rotate(900deg)`, opacity: 0 }], 1600 + Math.random() * 1500, `background:${colors[i % 5]}`, fx)
    }
  }

  /* --------------------------------------------------------------- camera */

  const cam = { x: 0, y: 0, k: 1, set: false }
  let mapView = false
  let intro = calm ? 0 : 2.2
  function toWorld(x, y) {
    const b = game.getBoundingClientRect()
    return { x: (x - b.left - b.width / 2) / cam.k + cam.x, y: (y - b.top - b.height / 2) / cam.k + cam.y }
  }
  function moveCamera(dt) {
    const w = game.clientWidth, h = game.clientHeight
    const near = clamp(Math.sqrt(w * h) / 10.4, 46, 74) / T
    const all = Math.min(w / ((cols + 1) * T), (h - 60) / ((rows + 2.5) * T), near)
    const wide = mapView || intro > 0
    const k = wide ? all : near
    let x = hero.x, y = hero.y - 14
    if (dialogue) y += 46 / k
    // Do not show more empty sea than needed.
    const fit = (v, size, view, a, b) => (view >= size + a + b ? (size + b - a) / 2 : clamp(v, view / 2 - a, size + b - view / 2))
    x = fit(x, cols * T, w / k, 20, 20)
    y = fit(y, rows * T, h / k, 150, dialogue ? 200 : 40)
    if (wide) {
      x = (cols * T) / 2
      y = (rows * T) / 2 - 60
    }
    if (!cam.set) Object.assign(cam, { x, y, k, set: true })
    const ease = calm ? 1 : 1 - Math.exp(-dt * (wide || Math.abs(cam.k - k) > 0.02 ? 4.5 : 8))
    cam.x += (x - cam.x) * ease
    cam.y += (y - cam.y) * ease
    cam.k = Math.abs(cam.k - k) < 0.001 ? k : cam.k + (k - cam.k) * ease
    const px = devicePixelRatio || 1
    const tx = Math.round((w / 2 - cam.x * cam.k) * px) / px, ty = Math.round((h / 2 - cam.y * cam.k) * px) / px
    world.style.transform = lights.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${cam.k})`
    game.style.setProperty('--hero-x', `${(hero.x * cam.k + tx).toFixed(1)}px`)
    game.style.setProperty('--hero-y', `${(hero.y * cam.k + ty).toFixed(1)}px`)
  }

  /* ------------------------------------------------------------ main loop */

  let last = 0, slow = 0, bagSeen = null, beat = 0, beatNo = 0, fishAt = 4
  function frame(now) {
    requestAnimationFrame(frame) // first, so an error in a rule never stops the island
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    if (intro > 0) intro -= dt
    let time = dt
    if (!hero.move) {
      const d = nextDir()
      if (d) tryStep(d)
    }
    if (hero.move) {
      hero.move.t += time * speed
      if (hero.move.t >= 1) {
        const rest = Math.min(hero.move.t - 1, 0.9)
        arrive()
        const d = nextDir()
        if (d && tryStep(d)) hero.move.t = rest
      }
    }
    const m = hero.move
    const t = m ? m.t : 0
    const c = m ? hero.c + (m.c - hero.c) * t : hero.c
    const r = m ? hero.r + (m.r - hero.r) * t : hero.r
    hero.x = c * T + 32
    hero.y = r * T + 32
    hero.el.style.left = `${c * T}px`
    hero.el.style.top = `${r * T}px`
    hero.el.style.zIndex = 15 + (m ? Math.max(m.r, hero.r) : hero.r) * 10
    const up = calm ? 0 : Math.sin(Math.PI * t)
    const sq = m && !calm ? 1 + (up - 0.45) * 0.13 : 1
    hero.lift.style.transform = m ? `translateY(${-up * 15}px) scale(${2 - sq},${sq})` : ''
    hero.el.classList.toggle('walking', !!m)
    hero.el.style.setProperty('--lift', up.toFixed(2))
    moveCamera(dt)
    typeOn(dt)

    // The bag shows whatever is in the list, also after bag.push('cake').
    const list = bag.join('|')
    if (list !== bagSeen) showBag(list)

    beat -= dt
    const dancing = !!$('.dancing')
    if (dancing && beat <= 0) {
      beat = 0.22
      const n = beatNo++ % 16
      const song = [523, 0, 659, 784, 0, 784, 659, 0, 587, 0, 698, 880, 0, 784, 698, 587]
      if (song[n]) tone(song[n], { long: 0.16, vol: 0.09, type: 'square' })
      if (n % 4 === 0) tone(110, { long: 0.16, vol: 0.22, type: 'sine', to: 55 })
      if (n % 4 === 2) puff(4200, 0.08, 0.05)
      if (n % 8 === 0) tone([262, 220][(n / 8) % 2] / 2, { long: 0.4, vol: 0.1 })
    }
    game.classList.toggle('has-dance', dancing)

    slow -= dt
    if (slow <= 0) {
      slow = 0.3
      checkSky()
      for (const t of world.querySelectorAll('.custom')) {
        t.classList.remove('blank')
        const s = getComputedStyle(t)
        if (s.backgroundImage === 'none' && s.backgroundColor === 'rgba(0, 0, 0, 0)') t.classList.add('blank')
      }
    }
    fishAt -= dt
    if (fishAt <= 0 && !calm) {
      fishAt = 3 + Math.random() * 4
      fishJump()
    }
  }

  function fishJump() {
    for (let i = 0; i < 12; i++) {
      const p = toWorld(Math.random() * game.clientWidth, Math.random() * game.clientHeight)
      const c = Math.floor(p.x / T), r = Math.floor(p.y / T)
      const wet = (a, b) => !isLand(at(a, b))
      if (![[-1, 0], [0, 0], [1, 0], [0, 1], [0, -1]].every(([a, b]) => wet(c + a, r + b))) continue
      const f = el('bit fish', itemSvg('fish'), world)
      f.style.cssText = `left:${p.x - 16}px;top:${p.y - 16}px`
      f.animate([{ transform: 'translate(26px,10px) rotate(60deg) scale(.4)', opacity: 0 }, { transform: 'translate(14px,-26px) rotate(25deg)', opacity: 1, offset: 0.3 }, { transform: 'translate(-8px,-30px) rotate(-15deg)', opacity: 1, offset: 0.55 }, { transform: 'translate(-28px,10px) rotate(-60deg) scale(.4)', opacity: 0 }], 900).onfinish = () => f.remove()
      for (const [dx, wait] of [[26, 0], [-28, 760]]) setTimeout(() => bit('ripple', p.x + dx, p.y + 12, [{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], 800), wait)
      return
    }
  }

  function showBag(list) {
    const old = bagSeen === null ? bag.length : bagSeen ? bagSeen.split('|').length : 0
    bagSeen = list
    const ul = $('#bag')
    if (!ul) return
    ul.innerHTML = ''
    for (let i = 0; i < Math.max(3, bag.length); i++) {
      const li = document.createElement('li')
      if (bag[i] !== undefined) {
        li.innerHTML = itemSvg(bag[i])
        li.title = label(bag[i])
        li.setAttribute('aria-label', label(bag[i]))
        if (i >= old && !calm) li.firstChild.animate([{ transform: 'translateY(60px) scale(2)', opacity: 0 }, { transform: 'scale(.8)', offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'ease-out' })
      }
      ul.append(li)
    }
  }

  /** Fireflies and lit windows come out by themselves when the sky is dark. */
  function checkSky() {
    const sky = $('#sky')
    let dark = false
    if (sky) {
      const s = getComputedStyle(sky)
      for (const m of `${s.backgroundColor} ${s.backgroundImage}`.matchAll(/rgba?\(([^)]+)\)/g)) {
        const [r, g, b, a = 1] = m[1].split(/[,/ ]+/).map(Number)
        if (a > 0.35 && r * 0.3 + g * 0.59 + b * 0.11 < 90) dark = true
      }
    }
    night = dark
    game.classList.toggle('night', night)
  }

  /* --------------------------------------------------------------- input */

  const isControl = (t) => t instanceof Element && t.closest('button, a, input, select, textarea')
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName || '')) return
    const dir = KEYS[e.key] || KEYS[e.key.toLowerCase?.()]
    if (dir) {
      e.preventDefault()
      if (!started) return
      wake()
      if (e.repeat) return
      if (!held.includes(dir)) held.push(dir)
      tapped = dir
      path = []
      bumpLock = false
    } else if ((e.key === ' ' || e.key === 'Enter') && !isControl(e.target)) {
      e.preventDefault()
      if (!started) return
      wake()
      if (dialogue) advance()
      else {
        const [dc, dr] = DIRS[hero.el.dataset.dir || 'down']
        const cell = at(hero.c + dc, hero.r + dr)
        if (cell && !hero.move && blocked(cell.c, cell.r) && (cell.person || cell.thing)) meet(cell)
        else if (!hero.move) jump()
      }
    }
  })
  addEventListener('keyup', (e) => {
    const dir = KEYS[e.key] || KEYS[e.key.toLowerCase?.()]
    if (held.includes(dir)) held.splice(held.indexOf(dir), 1)
  })
  addEventListener('blur', () => (held.length = 0))
  game.addEventListener('pointerdown', (e) => {
    if (!started) return
    wake()
    if (isControl(e.target)) return
    if (e.target.closest?.('#dialogue')) return advance()
    game.focus({ preventScroll: true })
    e.preventDefault()
    intro = 0
    bumpLock = false
    aim(e.clientX, e.clientY)
    const id = setTimeout(() => (holdAt = { x: e.clientX, y: e.clientY }), 260)
    const move = (m) => {
      if (holdAt) holdAt = { x: m.clientX, y: m.clientY }
    }
    const up = () => {
      clearTimeout(id)
      if (holdAt) path = []
      holdAt = null
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
  })
  // After a mouse click the arrow keys and the space bar belong to the hero again.
  game.addEventListener('click', (e) => {
    if (e.detail && isControl(e.target)?.tagName === 'BUTTON') game.focus({ preventScroll: true })
  })

  const tool = (label, svg, fn) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'tool'
    b.title = label
    b.setAttribute('aria-label', label)
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg}</svg>`
    b.addEventListener('click', () => {
      wake()
      fn(b)
    })
    tools.append(b)
  }
  tool(L.map, '<path d="M3 6l6-2l6 2l6-2v14l-6 2l-6-2l-6 2zM9 4v14M15 6v14"/>', (b) => {
    mapView = !mapView
    intro = 0
    b.setAttribute('aria-pressed', mapView)
    tone(mapView ? 660 : 440, { long: 0.08 })
  })
  tool(L.sound, '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path class="on" d="M16.500 9q2.500 3 0 6M19 6.500q5 5.500 0 11"/><path class="off" d="M17 9.500l5 5M22 9.500l-5 5"/>', (b) => {
    muted = !muted
    b.classList.toggle('muted', muted)
    tone(660, { long: 0.08 })
  })

  /* ------------------------------------------------- words for the student */

  function drawMap(map) {
    readMap(map)
    const start = grid.flat().find((c) => c.start) || grid.flat().find((c) => !blocked(c.c, c.r)) || at(0, 0)
    Object.assign(hero, { c: start.c, r: start.r, move: null, x: start.c * T + 32, y: start.r * T + 32 })
    halt()
    closeTalk()
    cam.set = false
    build()
  }

  function startGame(kind, steps, map, tiles, neighbours) {
    if (Array.isArray(steps)) [steps, map, tiles, neighbours] = [5, steps, map, tiles] // speed left out
    if (!tiles || typeof tiles !== 'object') throw new Error(L.badStart)
    legend = tiles
    people = neighbours || {}
    speed = clamp(Number(steps) || 5, 0.5, 30)
    heroKind = pickAnimal(kind)
    const e = el('actor me', `<div class="shadow"></div><div class="lift"><div class="hop"><div id="hero" class="${heroKind}"></div></div></div>`)
    e.dataset.dir = 'down'
    hero = { el: e, lift: $('.lift', e), hop: $('.hop', e), look: $('#hero', e), kind: heroKind, hat: heroHat }
    hero.look.innerHTML = drawAnimal(heroKind, heroHat)
    drawMap(map)
    for (const n of Object.keys(rules)) known(n)
    checkSky()
    if (!started) requestAnimationFrame((t) => ((last = t), frame(t)))
    started = true
    setTimeout(shout, 900)
  }

  function shout() {
    for (const cell of grid.flat()) {
      const text = cell.person?.shouts
      if (!text || cell.met) continue
      const far = Math.hypot(hero.c - cell.c, hero.r - cell.r)
      const b = $('.bubble', cell.spot)
      b.textContent = text
      b.classList.toggle('show', far > 1.6 && !b.classList.contains('show'))
      if (b.classList.contains('show') && !calm) hopOnce(cell.spot)
    }
    setTimeout(shout, 2600)
  }

  const known = (name) => {
    const words = [...Object.values(legend), ...Object.values(people).map((p) => p.name), ...Object.keys(ITEMS)]
    if (words.includes(name)) return
    const close = words.find((w) => String(w).toLowerCase() === String(name).toLowerCase())
    throw new Error(L.unknown(name) + (close ? L.didYouMean(close) : L.useWord))
  }
  function whenHeroMeets(name, fn) {
    if (typeof fn !== 'function') throw new Error(L.noRule(name))
    if (started) known(name)
    rules[name] = fn
  }
  function takeFromBag(name) {
    const i = bag.indexOf(name)
    if (i >= 0) bag.splice(i, 1)
  }
  function openDoor() {
    const doors = grid.flat().filter((c) => c.thing === 'door' && !c.open)
    for (const d of doors) {
      d.open = true
      d.spot.classList.add('open')
      sparkle(d.c * T + 32, d.r * T + 20)
    }
    $('.portrait.door')?.classList.add('open')
    if (doors.length) {
      tone(180, { long: 0.5, type: 'sawtooth', vol: 0.03, to: 320 })
      tune([392, 523, 659, 784], 0.11)
    }
  }
  function lightLamp() {
    if (lampOn) return
    lampOn = true
    game.classList.add('lamp-on')
    intro = calm ? 0 : 8 // step back and enjoy the view
    tune([262, 330, 392, 523, 659, 784, 1047], 0.13, { long: 0.7 })
    setTimeout(() => party(), 900)
  }
  function party() {
    tune([523, 659, 784, 1047, 0, 784, 1047], 0.1)
    confetti()
    everyone().forEach((a, i) => {
      a.classList.add('happy')
      for (let n = 0; n < 3; n++) hopOnce(a, i * 90 + n * 430)
      setTimeout(() => a.classList.remove('happy'), 3500)
    })
  }
  function wearHat(hat) {
    heroHat = HATS[hat] ? hat : 'party'
    if (!hero) return
    hero.hat = heroHat
    hero.look.innerHTML = drawAnimal(hero.kind, heroHat)
    if (hero.x) sparkle(hero.x, hero.y - 40)
  }
  function jump() {
    tone(300, { long: 0.22, to: 760, vol: 0.09 })
    hero?.hop.animate([{ transform: 'scale(1.15,.8)' }, { transform: 'translateY(-70px) scale(.92,1.1)', offset: 0.45 }, { transform: 'scale(1.15,.82)', offset: 0.88 }, { transform: 'none' }], { duration: calm ? 1 : 560, easing: 'cubic-bezier(.3,.6,.5,1)' })
  }

  Object.assign(window, { startGame, whenHeroMeets, say, bag, takeFromBag, openDoor, lightLamp, party, wearHat, jump, drawMap })

  /** Only used by the "Check my code" button. */
  window.islandTest = {
    cells: (name) => grid.flat().filter((c) => (c.person ? c.person.name : c.thing || c.custom || c.ground) === name),
    people: () => grid.flat().filter((c) => c.person).map((c) => c.person),
    canReach(name) {
      const { from, key } = walkFind(null)
      return this.cells(name).some((c) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(c.c + a, c.r + b) && from.has(key(c.c + a, c.r + b))))
    },
    meet(name) {
      const cell = this.cells(name)[0]
      if (cell) {
        closeTalk()
        meet(cell)
      }
      return !!cell
    },
    doorIsOpen: () => grid.flat().some((c) => c.thing === 'door' && c.open),
    items: Object.keys(ITEMS),
    drawAnimal, itemSvg, ANIMALS, HATS,
  }
})()
