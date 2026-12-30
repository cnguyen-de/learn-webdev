import type { L } from './i18n.ts'

export interface Question {
  q: string
  /** Shown as a code block under the question. */
  code?: string
  /** The first option is the right one; they are shown in a different order. */
  options: [string, string, string, string]
  why: string
}

/** Same order for server and browser, and for both languages: the seed decides. */
export function shuffled<T>(list: readonly T[], seed: string): T[] {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    const j = (h >>> 0) % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Keyed by lesson id. Aim: a 9th grader who has programmed before has to think, not just remember. */
export const quizzes: Record<string, L<Question[]>> = {
  journey: {
    de: [
      { q: 'Die Seite `https://beats.example/songs/night` zeigt den Fehler `404`. Was weißt du jetzt sicher?', options: ['Der Server wurde gefunden und hat geantwortet', 'Die Domain `beats.example` gibt es nicht', 'Das DNS hat eine falsche IP-Adresse geliefert', 'Deine Internetverbindung ist unterbrochen'], why: 'Eine 404 ist eine Antwort vom Server. Bis dahin hat also alles geklappt, nur diese eine Seite fehlt.' },
      { q: 'Das DNS fällt komplett aus. Was könnte trotzdem noch klappen?', options: ['Einen Server direkt über seine IP-Adresse aufrufen', 'Neue Seiten öffnen, solange sie `https` benutzen', 'Alle Seiten öffnen, solange das WLAN stark ist', 'Gar nichts, denn ohne DNS gibt es kein Internet'], why: 'Das DNS übersetzt nur Namen in Nummern. Wer die Nummer schon kennt, braucht es nicht.' },
      { q: 'Du öffnest dieselbe Seite fünf Minuten später noch einmal. Welchen Schritt spart sich der Browser am ehesten?', options: ['Beim DNS nach der IP-Adresse fragen', 'Aus dem HTML die Seite aufbauen', 'Die Nachrichten verschlüsseln', 'Den richtigen Port benutzen'], why: 'Er hat sich die IP-Adresse gemerkt. Das ist der Cache.' },
      { q: 'Welche Reihenfolge stimmt?', options: ['DNS fragen, verbinden, Anfrage, Antwort, Seite bauen', 'Verbinden, DNS fragen, Anfrage, Seite bauen, Antwort', 'Anfrage, DNS fragen, verbinden, Antwort, Seite bauen', 'DNS fragen, Anfrage, verbinden, Seite bauen, Antwort'], why: 'Ohne IP-Adresse kein Ziel, ohne Verbindung keine Anfrage, ohne Antwort nichts zum Bauen.' },
      { q: 'Du klickst von `/songs/night` auf `/songs/rain`, beides auf `beats.example`. Was ändert sich?', options: ['Nur der Pfad, der Server bleibt derselbe', 'Die IP-Adresse, denn jede Seite hat ihre eigene', 'Der Port, denn jeder Song hat einen eigenen Port', 'Die Domain, denn es ist eine andere Seite'], why: 'Ein Server kann Tausende Seiten haben. Der Pfad sagt, welche davon du willst.' },
    ],
    en: [
      { q: 'The page `https://beats.example/songs/night` shows the error `404`. What do you know for sure?', options: ['The server was found and it answered', 'The domain `beats.example` does not exist', 'DNS returned the wrong IP address', 'Your internet connection is down'], why: 'A 404 is an answer from the server. So everything worked up to that point, only this one page is missing.' },
      { q: 'DNS goes down completely. What might still work?', options: ['Opening a server directly by its IP address', 'Opening new sites as long as they use `https`', 'Opening any site as long as the Wi-Fi is strong', 'Nothing, because without DNS there is no internet'], why: 'DNS only translates names into numbers. If you already know the number, you do not need it.' },
      { q: 'You open the same site again five minutes later. Which step will the browser most likely skip?', options: ['Asking DNS for the IP address', 'Building the page from the HTML', 'Encrypting the messages', 'Using the right port'], why: 'It remembered the IP address. That is the cache.' },
      { q: 'Which order is right?', options: ['Ask DNS, connect, request, response, build page', 'Connect, ask DNS, request, build page, response', 'Request, ask DNS, connect, response, build page', 'Ask DNS, request, connect, build page, response'], why: 'No target without an IP address, no request without a connection, nothing to build without a response.' },
      { q: 'You click from `/songs/night` to `/songs/rain`, both on `beats.example`. What changes?', options: ['Only the path, the server stays the same', 'The IP address, because every page has its own', 'The port, because every song has its own port', 'The domain, because it is a different page'], why: 'One server can hold thousands of pages. The path says which one you want.' },
    ],
  },
  secure: {
    de: [
      { q: 'Die Seite `https://meine-bank.sicher-login.example` benutzt HTTPS. Was beweist das?', options: ['Dass die Verbindung zu dieser Domain geschützt ist', 'Dass die Seite wirklich deiner Bank gehört', 'Dass jemand die Seite auf Betrug geprüft hat', 'Dass dein Passwort dort nicht gestohlen wird'], why: 'Auch Betrüger können HTTPS benutzen. Und die Domain ist hier `sicher-login.example`, nicht deine Bank.' },
      { q: 'Auf einem Computer laufen eine Webseite und ein Minecraft-Server. Woher weiß er, für wen eine Nachricht ist?', options: ['Er schaut auf den Port', 'Er schaut auf die IP-Adresse', 'Er fragt beim DNS nach', 'Er schickt sie an beide'], why: 'Die IP-Adresse ist für beide gleich. Erst der Port unterscheidet die Programme.' },
      { q: 'Was bedeutet die Adresse `http://203.0.113.7:8080`?', options: ['Unverschlüsselt, Port 8080 statt dem üblichen 80', 'Verschlüsselt, Port 8080 statt dem üblichen 443', 'Zu einem von 8080 Servern mit derselben Adresse', 'Zur Seite Nummer 8080 auf diesem Server'], why: 'Kein s, also keine Verschlüsselung. Den Port muss man nur dazuschreiben, wenn er nicht der übliche ist.' },
      { q: 'Warum bekommt jedes Paket eine Nummer?', options: ['Damit der Empfänger Lücken bemerkt', 'Damit alle Pakete denselben Weg nehmen müssen', 'Damit unterwegs niemand den Inhalt lesen kann', 'Damit das größte Paket zuerst ankommt'], why: 'Pakete dürfen verschiedene Wege nehmen und durcheinander ankommen. Fehlt die 7, wird nur die 7 neu geschickt.' },
      { q: 'Du loggst dich im offenen Café-WLAN auf einer `http`-Seite ein. Was kann jemand im selben WLAN schlimmstenfalls sehen?', options: ['Alles, auch dein Passwort im Klartext', 'Nur, welche Seite du besuchst', 'Nur ein Durcheinander aus Zeichen', 'Nichts, weil das WLAN dich schützt'], why: 'HTTP überträgt alles als lesbaren Text. Mit HTTPS wären Name und Passwort verschlüsselt. Man sähe aber noch, mit welchem Server du sprichst.' },
    ],
    en: [
      { q: 'The site `https://my-bank.safe-login.example` uses HTTPS. What does that prove?', options: ['That the connection to this domain is protected', 'That the site really belongs to your bank', 'That someone checked the site for fraud', 'That your password cannot be stolen there'], why: 'Scammers can use HTTPS too. And the domain here is `safe-login.example`, not your bank.' },
      { q: 'One computer runs a website and a Minecraft server. How does it know who a message is for?', options: ['It looks at the port', 'It looks at the IP address', 'It asks DNS', 'It sends it to both'], why: 'The IP address is the same for both. Only the port tells the programs apart.' },
      { q: 'What does the address `http://203.0.113.7:8080` mean?', options: ['Unencrypted, port 8080 instead of the usual 80', 'Encrypted, port 8080 instead of the usual 443', 'To one of 8080 servers with the same address', 'To page number 8080 on this server'], why: 'No s, so no encryption. You only have to write the port when it is not the usual one.' },
      { q: 'Why does every packet get a number?', options: ['So the receiver can sort them and notice gaps', 'So all packets have to take the same route', 'So nobody can read the content on the way', 'So the biggest packet arrives first'], why: 'Packets may take different routes and arrive mixed up. If 7 is missing, only 7 is sent again.' },
      { q: 'You log in to an `http` site on open café Wi-Fi. In the worst case, what can someone on the same Wi-Fi see?', options: ['Everything, including your password', 'Only which site you are visiting', 'Only a jumble of characters', 'Nothing, because the Wi-Fi protects you'], why: 'HTTP sends everything as readable text. With HTTPS, name and password would be encrypted. They could still see which server you talk to.' },
    ],
  },
  html: {
    de: [
      { q: 'In welchem Element liegt der Button direkt?', code: '<main>\n  <section>\n    <h2>Login</h2>\n    <p>Willkommen!</p>\n  </section>\n  <button>Hilfe</button>\n</main>', options: ['`main`', '`section`', '`p`', '`h2`'], why: 'Das `section` ist schon zu, bevor der Button kommt. Die Einrückung verrät es auch.' },
      { q: 'Die Liste soll genau zwei Songs haben. Warum zeigt der Browser noch einen leeren Punkt?', code: '<ul>\n  <li>Night Shift<li>\n  <li>Slow Rain</li>\n</ul>', options: ['Hinter `Night Shift` beginnt ein neues `li`', '`Slow Rain` wird zu früh geschlossen', '`ul` muss innerhalb von `li` stehen', 'Eine Liste hat immer mindestens drei Punkte'], why: 'Dort sollte `</li>` stehen. Ohne den Schrägstrich öffnet das Tag einen neuen Eintrag, und der bleibt leer.' },
      { q: 'Welche Zeile ist richtig verschachtelt?', options: ['`<p>Sehr <strong>wichtig</strong></p>`', '`<p>Sehr <strong>wichtig</p></strong>`', '`<strong><p>Sehr wichtig</strong></p>`', '`<p>Sehr <strong>wichtig<strong></p>`'], why: 'Was zuletzt aufgeht, muss zuerst wieder zu. Wie bei Klammern in Mathe.' },
      { q: 'Ein `<p>` kann man mit JavaScript auch anklickbar machen. Warum nimmst du trotzdem `<button>`?', options: ['Weil es dann auch per Tastatur funktioniert', 'Weil JavaScript nur bei `<button>` funktioniert', 'Weil der Browser `<button>` schneller lädt als `<p>`', 'Weil man `<p>` nicht mit CSS gestalten kann'], why: 'Tags beschreiben, was etwas ist. Wählst du sie nach ihrer Bedeutung aus, nennt man das semantisches HTML. Davon profitieren auch Menschen, die ohne Maus oder mit Vorlese-Programm surfen.' },
      { q: 'Du willst, dass ein normaler Satz größer aussieht. Was ist die saubere Lösung?', options: ['Die Schriftgröße mit CSS ändern', 'Aus dem `<p>` ein `<h1>` machen', 'Den Satz in fünf `<strong>` verpacken', 'Den Satz in ein `<button>` stecken'], why: 'HTML sagt, was etwas ist. CSS sagt, wie es aussieht. Ein `<h1>` würde behaupten, das sei die Hauptüberschrift.' },
    ],
    en: [
      { q: 'Which element directly contains the button?', code: "<main>\n  <section>\n    <h2>Log in</h2>\n    <p>Welcome!</p>\n  </section>\n  <button>Help</button>\n</main>", options: ['`main`', '`section`', '`p`', '`h2`'], why: 'The `section` is closed before the button comes. The indentation gives it away too.' },
      { q: 'The list should have exactly two songs. Why does the browser show an extra empty bullet?', code: '<ul>\n  <li>Night Shift<li>\n  <li>Slow Rain</li>\n</ul>', options: ['A new `li` starts after `Night Shift`', '`Slow Rain` is closed too early', '`ul` must be inside `li`', 'A list always has at least three bullets'], why: 'It should say `</li>` there. Without the slash, the tag opens a new item, and that one stays empty.' },
      { q: 'Which line is nested correctly?', options: ['`<p>Very <strong>important</strong></p>`', '`<p>Very <strong>important</p></strong>`', '`<strong><p>Very important</strong></p>`', '`<p>Very <strong>important<strong></p>`'], why: 'Whatever opens last must close first. Like brackets in maths.' },
      { q: 'With JavaScript you can make a `<p>` clickable too. Why use `<button>` anyway?', options: ['Because it then works by keyboard as well', 'Because JavaScript only works with `<button>`', 'Because `<button>` loads faster', 'Because `<p>` cannot be styled with CSS'], why: 'Tags describe what something is. Choosing them by their meaning is called semantic HTML. That also helps people who browse without a mouse or with a screen reader.' },
      { q: 'You want a normal sentence to look bigger. What is the clean solution?', options: ['Change the font size with CSS', 'Turn the `<p>` into an `<h1>`', 'Wrap the sentence in five `<strong>`', 'Put the sentence in a `<button>`'], why: 'HTML says what something is. CSS says how it looks. An `<h1>` would claim this is the main heading.' },
    ],
  },
  css: {
    de: [
      { q: 'Wie viele Elemente trifft der Selektor `button.aktiv`?', code: '<button class="aktiv">A</button>\n<button>B</button>\n<a class="aktiv">C</a>\n<button id="aktiv">D</button>', options: ['1', '2', '3', '4'], why: 'Es muss beides stimmen: Tag `button` und Klasse `aktiv`. Button D hat nur eine ID, keine Klasse.' },
      { q: 'Der Inhalt ist 100px breit. Wie breit ist das Element von Rand zu Rand?', code: '.karte {\n  padding: 20px;\n  border: 5px solid brown;\n  margin: 10px;\n}', options: ['150px', '170px', '125px', '100px'], why: '100 + 2 mal 20 + 2 mal 5. Der margin liegt außerhalb und zählt nicht mehr zum Element.' },
      { q: 'Ein Element hat `background: pink`, `padding: 30px` und `margin: 10px`. Was ist rosa?', options: ['Inhalt und padding', 'Nur der Inhalt', 'Inhalt, padding und margin', 'Nur padding und margin'], why: 'Der Hintergrund reicht bis unter das `padding`. Der `margin` liegt außerhalb und ist immer durchsichtig.' },
      { q: 'Warum passiert hier nichts?', code: '.karte {\n  background = orange;\n}', options: ['CSS braucht `:` statt `=`', '`orange` gehört in Anführungszeichen', 'Vor `karte` gehört ein `#`', 'Es muss `color` statt `background` heißen'], why: 'In CSS steht zwischen Eigenschaft und Wert ein Doppelpunkt. Fehlerhafte Zeilen überspringt der Browser ohne Meldung.' },
      { q: 'Zehn Karten sollen gleich aussehen, eine davon ist zusätzlich hervorgehoben. Was passt am besten?', options: ['Eine Klasse für alle, eine zweite für die eine', 'Dieselbe ID für alle zehn Karten', 'Zehn verschiedene IDs mit zehn gleichen Regeln', 'Eine Klasse nur für die hervorgehobene Karte'], why: 'Ein Element kann mehrere Klassen haben: `class="karte top"`. Die gemeinsamen Regeln stehen so nur einmal da.' },
    ],
    en: [
      { q: 'How many elements does the selector `button.active` hit?', code: '<button class="active">A</button>\n<button>B</button>\n<a class="active">C</a>\n<button id="active">D</button>', options: ['1', '2', '3', '4'], why: 'Both must be true: tag `button` and class `active`. Button D only has an ID, not a class.' },
      { q: 'The content is 100px wide. How wide is the element from edge to edge?', code: '.card {\n  padding: 20px;\n  border: 5px solid brown;\n  margin: 10px;\n}', options: ['150px', '170px', '125px', '100px'], why: '100 + 2 times 20 + 2 times 5. The margin is outside and no longer part of the element.' },
      { q: 'An element has `background: pink`, `padding: 30px` and `margin: 10px`. What is pink?', options: ['Content and padding', 'Only the content', 'Content, padding and margin', 'Only padding and margin'], why: 'The background also covers the `padding`. The `margin` is outside and always transparent.' },
      { q: 'Why does nothing happen here?', code: '.card {\n  background = orange;\n}', options: ['CSS needs `:` instead of `=`', '`orange` needs quote marks', '`card` needs a `#` in front', 'It must be `color` instead of `background`'], why: 'In CSS a colon goes between property and value. The browser skips broken lines without telling you.' },
      { q: 'Ten cards should look the same, and one of them is highlighted as well. What fits best?', options: ['One class for all, a second one for that card', 'The same ID for all ten cards', 'Ten different IDs with ten identical rules', 'One class only for the highlighted card'], why: 'An element can have several classes: `class="card top"`. That way the shared rules exist only once.' },
    ],
  },
  layout: {
    de: [
      { q: 'Der Container ist viel höher als sein Inhalt. Wo landen die Elemente?', code: '.container {\n  display: flex;\n  flex-direction: column;\n  justify-content: end;\n}', options: ['Unten, übereinander gestapelt', 'Rechts, nebeneinander in einer Reihe', 'Oben, übereinander gestapelt', 'Rechts, übereinander gestapelt'], why: '`justify-content` folgt immer der Richtung. Mit `column` ist das von oben nach unten, also ist das Ende unten.' },
      { q: 'Links das Logo, ganz rechts der Login-Button. Welche Zeile fehlt?', code: '.kopfzeile {\n  display: flex;\n  /* ? */\n}', options: ['`justify-content: space-between;`', '`justify-content: center;`', '`align-items: end;`', '`flex-direction: column;`'], why: 'Bei zwei Elementen schiebt `space-between` eins an den Anfang und eins ans Ende.' },
      { q: 'Jemand schreibt `display: flex` zu jeder `.karte`, aber die Karten stehen weiter untereinander. Warum?', options: ['Flexbox wirkt nur auf die Kinder der Karte', 'Flexbox braucht mindestens fünf Elemente', 'Es fehlt noch `justify-content: row`', 'Karten müssen eine ID statt einer Klasse haben'], why: '`display: flex` gehört an das Element außen herum, hier also an den Container.' },
      { q: 'Der Bildschirm ist 360px breit. Jede Karte ist 160px breit, ohne Abstand, mit `flex-wrap: wrap`. Wie liegen 5 Karten?', options: ['2, 2 und 1', '3 und 2', 'Alle 5 in einer Reihe', '1 pro Reihe'], why: 'Zwei Karten brauchen 320px, drei bräuchten 480px. Also passen zwei, der Rest rutscht weiter.' },
      { q: 'Eine Reihe mit `flex-direction: row`. Ein kleines Icon soll auf halber Höhe neben einem großen Bild stehen. Was hilft?', options: ['`align-items: center`', '`justify-content: center`', '`flex-wrap: wrap`', '`flex-direction: column`'], why: 'Bei einer Reihe ist oben und unten die Querrichtung, und dafür ist `align-items` zuständig.' },
    ],
    en: [
      { q: 'The container is much taller than its content. Where do the elements end up?', code: '.container {\n  display: flex;\n  flex-direction: column;\n  justify-content: end;\n}', options: ['At the bottom, stacked', 'On the right, side by side in a row', 'At the top, stacked', 'On the right, stacked'], why: '`justify-content` always follows the direction. With `column` that is top to bottom, so the end is at the bottom.' },
      { q: 'Logo on the left, login button on the far right. Which line is missing?', code: '.header {\n  display: flex;\n  /* ? */\n}', options: ['`justify-content: space-between;`', '`justify-content: center;`', '`align-items: end;`', '`flex-direction: column;`'], why: 'With two elements, `space-between` pushes one to the start and one to the end.' },
      { q: 'Someone adds `display: flex` to every `.card`, but the cards are still stacked. Why?', options: ['Flexbox only affects the children of a card', 'Flexbox needs at least five elements', '`justify-content: row` is still missing', 'Cards need an ID instead of a class'], why: '`display: flex` belongs on the element around them, so on the container.' },
      { q: 'The screen is 360px wide. Each card is 160px wide, no gaps, with `flex-wrap: wrap`. How do 5 cards sit?', options: ['2, 2 and 1', '3 and 2', 'All 5 in one row', '1 per row'], why: 'Two cards need 320px, three would need 480px. So two fit and the rest moves on.' },
      { q: 'A row with `flex-direction: row`. A small icon should sit halfway up next to a big picture. What helps?', options: ['`align-items: center`', '`justify-content: center`', '`flex-wrap: wrap`', '`flex-direction: column`'], why: 'In a row, up and down is the cross direction, and that is the job of `align-items`.' },
    ],
  },
  js: {
    de: [
      { q: 'Egal wie oft man klickt, es steht immer 1 da. Warum?', code: "button.addEventListener('click', () => {\n  let klicks = 0\n  klicks = klicks + 1\n  anzeige.textContent = klicks\n})", options: ['Die Variable wird bei jedem Klick neu mit 0 angelegt', '`klicks + 1` ergibt in JavaScript immer 1', '`textContent` kann nur einstellige Zahlen zeigen', 'Der Event `click` passiert nur ein einziges Mal'], why: '`let klicks = 0` muss vor den `addEventListener`. Dann bleibt der Wert zwischen den Klicks erhalten.' },
      { q: 'Beim Klick soll ein Sound kommen. Er kommt aber sofort beim Laden und danach nie wieder. Was ist falsch?', code: "button.addEventListener('click', playKick())", options: ['Die Klammern hinter `playKick` sind zu viel', '`click` muss groß geschrieben werden', '`playKick` gehört in Anführungszeichen', 'Vor `button` fehlt ein `let`'], why: 'Mit `playKick` übergibst du die Funktion. Mit `playKick()` führst du sie sofort aus und übergibst nur ihr Ergebnis.' },
      { q: 'Es wird genau 4-mal geklickt. Welche Zahl steckt am Ende in `leben`?', code: "let leben = 3\n\nherz.addEventListener('click', () => {\n  leben = leben - 1\n  if (leben === 0) {\n    text.textContent = 'Game over'\n  }\n})", options: ['-1', '0', '3', 'Es gibt einen Fehler'], why: 'Das `if` ändert nur den Text. Es hält das Zählen nicht auf. Solche Fehler gibt es auch in echten Spielen.' },
      { q: '`punkte` ist 4. Trotzdem steht dort „Genau 10!“. Warum?', code: "let punkte = 4\n\nif (punkte = 10) {\n  text.textContent = 'Genau 10!'\n}", options: ['Ein einzelnes `=` vergleicht nicht', '4 ist kleiner als 10, also stimmt die Bedingung', '`if` funktioniert nur zusammen mit `else`', '`punkte` ist wegen `let` immer wahr'], why: '`=` speichert, `===` vergleicht. Danach hat `punkte` tatsächlich den Wert 10.' },
      { q: 'Was steht danach in `summe`?', code: "let punkte = '5'\nlet summe = punkte + 1", options: ["`'51'`", '`6`', "`'6'`", 'Es gibt einen Fehler'], why: 'Die Anführungszeichen machen aus der 5 einen Text. Bei Text klebt `+` die Teile aneinander.' },
    ],
    en: [
      { q: 'No matter how often you click, it always shows 1. Why?', code: "button.addEventListener('click', () => {\n  let clicks = 0\n  clicks = clicks + 1\n  display.textContent = clicks\n})", options: ['Every click creates the variable again with 0', '`clicks + 1` is always 1 in JavaScript', '`textContent` can only show single digits', 'The `click` event only happens once'], why: '`let clicks = 0` belongs before the `addEventListener`. Then the value survives between clicks.' },
      { q: 'A click should play a sound. Instead it plays once on loading and never again. What is wrong?', code: "button.addEventListener('click', playKick())", options: ['The brackets after `playKick` are too much', '`click` must start with a capital letter', '`playKick` needs quote marks', 'A `let` is missing before `button`'], why: 'With `playKick` you hand over the function. With `playKick()` you run it right away and only hand over its result.' },
      { q: 'Someone clicks exactly 4 times. Which number is in `lives` at the end?', code: "let lives = 3\n\nheart.addEventListener('click', () => {\n  lives = lives - 1\n  if (lives === 0) {\n    text.textContent = 'Game over'\n  }\n})", options: ['-1', '0', '3', 'There is an error'], why: 'The `if` only changes the text. It does not stop the counting. Real games have bugs like this too.' },
      { q: '`points` is 4. Still it says “Exactly 10!”. Why?', code: "let points = 4\n\nif (points = 10) {\n  text.textContent = 'Exactly 10!'\n}", options: ['A single `=` stores 10 instead of comparing', '4 is less than 10, so the condition is true', '`if` only works together with `else`', '`points` is always true because of `let`'], why: '`=` stores, `===` compares. Afterwards `points` really has the value 10.' },
      { q: 'What is in `sum` afterwards?', code: "let points = '5'\nlet sum = points + 1", options: ["`'51'`", '`6`', "`'6'`", 'There is an error'], why: 'The quote marks turn the 5 into text. With text, `+` glues the parts together.' },
    ],
  },
  motion: {
    de: [
      { q: 'In jedem Bild läuft `x = x + 5`, bei 60 Bildern pro Sekunde. Wie weit kommt die Figur in 2 Sekunden?', options: ['600 Pixel', '300 Pixel', '120 Pixel', '10 Pixel'], why: '5 mal 60 sind 300 Pixel pro Sekunde, und das zweimal.' },
      { q: 'Derselbe Code läuft auf einem Gaming-Monitor 120-mal statt 60-mal pro Sekunde. Was passiert?', options: ['Die Figur läuft doppelt so schnell', 'Die Figur läuft halb so schnell', 'Die Figur läuft gleich schnell, nur flüssiger', 'Das Spiel stürzt nach einer Sekunde ab'], why: 'Doppelt so viele Bilder heißt doppelt so viele Schritte. Profis rechnen deshalb mit, wie viel Zeit seit dem letzten Bild vergangen ist.' },
      { q: 'Beim Absprung ist `tempo = 10`. Nach wie vielen Bildern ist `tempo` zum ersten Mal 0?', code: '// in jedem Bild:\ntempo = tempo - 2\ny = y + tempo', options: ['5', '2', '10', '20'], why: 'Das Tempo ist 8, 6, 4, 2 und dann 0. In diesem Moment ist die Figur ganz oben. Danach wird das Tempo negativ und sie fällt.' },
      { q: 'Du verdoppelst nur die Schwerkraft. Was passiert mit dem Sprung?', options: ['Er wird niedriger und kürzer', 'Er wird niedriger, dauert aber gleich lang', 'Er wird höher und kürzer', 'Er bleibt gleich, nur das Fallen wird schneller'], why: 'Die Schwerkraft bremst schon auf dem Weg nach oben, in jedem einzelnen Bild.' },
      { q: 'Der Spieler reicht von x = 100 bis 150, die Kiste von x = 140 bis 200. Ist das ein Treffer?', options: ['Das hängt noch von der Höhe ab', 'Ja, denn 150 ist größer als 140', 'Nein, denn 100 ist kleiner als 140', 'Ja, aber nur, wenn beide gleich groß sind'], why: 'Von links nach rechts überlappen sie sich. Springt der Spieler aber gerade hoch genug, fliegt er darüber hinweg.' },
    ],
    en: [
      { q: 'Every picture runs `x = x + 5`, at 60 pictures per second. How far does the character get in 2 seconds?', options: ['600 pixels', '300 pixels', '120 pixels', '10 pixels'], why: '5 times 60 is 300 pixels per second, and that twice.' },
      { q: 'On a gaming monitor the same code runs 120 times per second instead of 60. What happens?', options: ['The character runs twice as fast', 'The character runs half as fast', 'The character runs at the same speed, just smoother', 'The game crashes after one second'], why: 'Twice as many pictures means twice as many steps. That is why professionals include how much time has passed since the last picture.' },
      { q: 'At take-off `speed = 10`. After how many pictures is `speed` 0 for the first time?', code: '// in every picture:\nspeed = speed - 2\ny = y + speed', options: ['5', '2', '10', '20'], why: 'The speed is 8, 6, 4, 2 and then 0. At that moment the character is at the very top. After that the speed turns negative and it falls.' },
      { q: 'You double only the gravity. What happens to the jump?', options: ['It gets lower and shorter', 'It gets lower but takes just as long', 'It gets higher and shorter', 'It stays the same, only the fall is faster'], why: 'Gravity already slows the character down on the way up, in every single picture.' },
      { q: 'The player spans x = 100 to 150, the crate x = 140 to 200. Is it a hit?', options: ['You only know once you know the height too', 'Yes, because 150 is greater than 140', 'No, because 100 is less than 140', 'Yes, but only if both are the same size'], why: 'From left to right they overlap. But if the player is jumping high enough, it passes right over.' },
    ],
  },
}
