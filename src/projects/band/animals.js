// DE: Diese Datei enthält alle Zeichnungen: Tiere, Hintergrund und Publikum. | EN: This file holds all the drawings: animals, background and crowd.
// DE: Es gibt keine Bilddateien. Alles sind SVG-Bilder: Formen, die aus Zahlen und Text bestehen. | EN: There are no image files. Everything is an SVG image: shapes made of numbers and text.

// DE: Alles zwischen (() => { und })() läuft einmal beim Start. Die Namen darin gelten nur in dieser Datei. | EN: Everything between (() => { and })() runs once at the start. The names inside only exist in this file.
;(() => {
  // DE: Wählt den deutschen oder englischen Text. | EN: Picks the German or English text.
  const say = (de, en) => (document.documentElement.lang === 'en' ? en : de)

  /* DE: ========== Zeichnungen ========== | EN: ========== Drawings ========== */
  const INK = '#1c2a31'
  const eyes = (l, r, y, size = 5.5) => `
    <g data-p="open" class="blink" style="transform-origin:${(l + r) / 2}px ${y}px">
      <circle cx="${l}" cy="${y}" r="${size}" fill="${INK}"/><circle cx="${r}" cy="${y}" r="${size}" fill="${INK}"/>
      <circle cx="${l - 1.8}" cy="${y - 2}" r="${size * 0.34}" fill="#fff"/><circle cx="${r - 1.8}" cy="${y - 2}" r="${size * 0.34}" fill="#fff"/>
    </g>
    <g data-p="happy" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round">
      <path d="M${l - 7} ${y + 2}q7 -8 14 0M${r - 7} ${y + 2}q7 -8 14 0"/>
    </g>`

  const crate = (x, y, w, h) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#7d4a2c"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h * 0.42}" rx="3" fill="#c98a52"/>
    <rect x="${x}" y="${y + h * 0.52}" width="${w}" height="${h * 0.42}" rx="3" fill="#b87843"/>
    <rect x="${x + 4}" y="${y}" width="8" height="${h}" fill="#dea268"/>
    <rect x="${x + w - 12}" y="${y}" width="8" height="${h}" fill="#a0653a"/>`

  const spoon = (x, y, len) => `
    <path d="M${x} ${y}v${len}" stroke="#e9c48d" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="${x}" cy="${y + len + 3}" rx="6.5" ry="8.5" fill="#f3d6a4"/>`

  const BOTTLES = ['#4f9f7b', '#d98a2b', '#5fb39a', '#e2694a', '#e8b02c', '#3f8f8a', '#d98a2b', '#7fb86a']
  const bottleX = (i) => 27 + i * 22.3
  const bottleTop = (i) => 112 + i * 3.4
  const bottles = BOTTLES.map((c, i) => {
    const x = bottleX(i)
    const y = bottleTop(i)
    const water = y + 26 + (7 - i) * 1.2
    return `<g data-p="bottle${i + 1}" style="transform-origin:${x}px 164px">
      <path d="M${x - 3.6} ${y}h7.2v10q0 4 3.4 7q2 2 2 6V164h-18V${y + 23}q0 -4 2 -6q3.4 -3 3.4 -7z" fill="#0f3d42" opacity=".35"/>
      <path d="M${x - 3.6} ${y}h7.2v10q0 4 3.4 7q2 2 2 6V164h-18V${y + 23}q0 -4 2 -6q3.4 -3 3.4 -7z" fill="${c}" opacity=".6"/>
      <path d="M${x - 9} ${water}h18v${164 - water}h-18z" fill="${c}"/>
      <rect x="${x - 5}" y="${y - 3}" width="10" height="5" rx="2" fill="#fff1d6"/>
      <path d="M${x - 5.5} ${y + 24}V${156}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".65"/>
    </g>`
  }).join('')

  // DE: Jedes Tier hat einen Namen, seine Töne, eine Breite (w) und eine Zeichnung (draw). | EN: Every animal has a name, its sounds, a width (w) and a drawing (draw).
  const ANIMALS = {
    bear: {
      name: say('Bruno, der Bär', 'Bruno the bear'), sounds: ['bass'], w: 192, draw: `
      <g class="breathe">
        <path d="M34 205C22 138 42 98 94 96C146 98 164 138 154 205Z" fill="#91563a"/>
        <path d="M104 96C148 99 164 138 154 205H120C140 160 136 118 104 96Z" fill="#6f3e2a"/>
        <ellipse cx="86" cy="168" rx="36" ry="40" fill="#b27650"/>
        <path d="M36 205q-4 -14 12 -16q16 0 18 16z" fill="#6f3e2a"/>
        <g data-p="head" style="transform-origin:94px 104px">
          <circle cx="52" cy="50" r="15" fill="#91563a"/><circle cx="52" cy="51" r="8" fill="#d99873"/>
          <circle cx="136" cy="50" r="15" fill="#6f3e2a"/><circle cx="136" cy="51" r="8" fill="#b87558"/>
          <path d="M94 26C128 26 144 48 144 72C144 98 120 110 94 110C68 110 44 98 44 72C44 48 60 26 94 26Z" fill="#a4633f"/>
          <path d="M118 32C136 40 144 56 144 72C144 98 120 110 94 110C124 100 136 70 118 32Z" fill="#8a5034"/>
          <path d="M52 48C54 4 134 4 136 48Z" fill="#f2b134"/>
          <path d="M112 17C128 22 135 34 136 48H116C120 36 118 26 112 17Z" fill="#d8922a"/>
          <rect x="46" y="40" width="96" height="16" rx="8" fill="#ffd067"/>
          <path d="M60 42v12M74 42v12M88 42v12M102 42v12M116 42v12M129 42v12" stroke="#e3a52f" stroke-width="3" stroke-linecap="round"/>
          <circle cx="94" cy="11" r="10" fill="#fff1d6"/>
          <ellipse cx="94" cy="89" rx="25" ry="17" fill="#efc99b"/>
          <path d="M84 78h20q3 0 1 4q-4 8 -11 8q-7 0 -11 -8q-2 -4 1 -4z" fill="${INK}"/>
          <path d="M94 90v4M83 94q6 6 11 0q5 6 11 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="60" cy="84" r="7" fill="#e2694a" opacity=".45"/><circle cx="128" cy="84" r="7" fill="#e2694a" opacity=".45"/>
          ${eyes(72, 116, 69)}
        </g>
      </g>
      <g data-p="pole" style="transform-origin:152px 180px">
        <path d="M160 14L150 184" stroke="#e9c48d" stroke-width="9" stroke-linecap="round"/>
        <path d="M163 16L153 184" stroke="#c98a52" stroke-width="3"/>
        <circle cx="160" cy="13" r="8" fill="#e2553b"/>
        <path data-p="string" d="M156 24Q142 100 128 176" fill="none" stroke="#fff1d6" stroke-width="2.6"/>
        <g data-p="grip"><path d="M138 124Q172 118 160 74" fill="none" stroke="#7d4830" stroke-width="21" stroke-linecap="round"/>
        <path d="M150 70h19M150 78h19" stroke="#5d3323" stroke-width="3" stroke-linecap="round"/></g>
      </g>
      <path d="M112 176L104 205H188L180 176Z" fill="#9db9b4"/><path d="M160 176L168 205H188L180 176Z" fill="#77979a"/>
      <path d="M109 188h74" stroke="#d5e5dc" stroke-width="3"/>
      <ellipse cx="146" cy="176" rx="35" ry="8" fill="#d5e5dc"/><ellipse cx="146" cy="177" rx="28" ry="5" fill="#b3cbc5"/>
      <g data-p="pluck" style="transform-origin:46px 126px">
        <path d="M46 126Q60 172 128 138" fill="none" stroke="#a4633f" stroke-width="22" stroke-linecap="round"/>
        <circle cx="129" cy="137" r="13" fill="#b27650"/><path d="M134 128l7 -5M139 135l7 -2" stroke="#b27650" stroke-width="6" stroke-linecap="round"/>
      </g>`,
    },
    raccoon: {
      name: say('Rocco, der Waschbär', 'Rocco the raccoon'), sounds: ['boom', 'clap', 'tick'], w: 222, draw: `
      <g data-p="tail" style="transform-origin:150px 176px">
        <path d="M144 180C196 176 206 122 178 88" fill="none" stroke="#a7b4b5" stroke-width="27" stroke-linecap="round"/>
        <path d="M144 180C196 176 206 122 178 88" fill="none" stroke="#34454e" stroke-width="27" stroke-dasharray="13 15" stroke-dashoffset="-8"/>
        <circle cx="178" cy="87" r="13.5" fill="#34454e"/>
      </g>
      <path d="M72 205V142C72 108 148 108 148 142V205Z" fill="#8d9b9f"/><path d="M118 116C138 118 148 126 148 142V205H128Z" fill="#6f7f86"/>
      <g data-p="head" style="transform-origin:110px 108px">
        <path d="M58 52Q48 12 60 10Q80 10 94 32Z" fill="#6f7f86"/><path d="M63 44Q57 20 64 19Q75 20 84 32Z" fill="#f0c9ad"/>
        <path d="M162 52Q172 12 160 10Q140 10 126 32Z" fill="#5d6d75"/><path d="M157 44Q163 20 156 19Q145 20 136 32Z" fill="#d9ab90"/>
        <path d="M110 22C146 22 166 44 170 74Q176 84 164 87Q150 108 110 110Q70 108 56 87Q44 84 50 74C54 44 74 22 110 22Z" fill="#a7b4b5"/>
        <path d="M138 28C158 38 168 54 170 74Q176 84 164 87Q150 108 110 110C142 100 156 66 138 28Z" fill="#8d9b9f"/>
        <path d="M110 24q9 14 4 38h-8q-5 -24 4 -38z" fill="#6f7f86"/>
        <path d="M60 54Q80 38 100 54Q88 50 60 62ZM160 54Q140 38 120 54Q132 50 160 62Z" fill="#f4efe0"/>
        <path d="M54 76Q62 50 88 52Q102 54 110 68Q118 54 132 52Q158 50 166 76Q156 94 136 88Q120 84 110 76Q100 84 84 88Q64 94 54 76Z" fill="#2c3c45"/>
        <path d="M110 70Q128 80 128 94Q124 108 110 109Q96 108 92 94Q92 80 110 70Z" fill="#f4efe0"/>
        <g data-p="open" class="blink" style="transform-origin:110px 70px">
          <circle cx="83" cy="70" r="10" fill="#fff"/><circle cx="137" cy="70" r="10" fill="#fff"/>
          <g data-p="pupils"><circle cx="85" cy="71" r="6" fill="${INK}"/><circle cx="135" cy="71" r="6" fill="${INK}"/>
          <circle cx="83" cy="68.500" r="2.200" fill="#fff"/><circle cx="133" cy="68.500" r="2.200" fill="#fff"/></g>
        </g>
        <path data-p="happy" d="M74 73q9 -11 18 0M128 73q9 -11 18 0" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>
        <path d="M102 82h16q3 1 1 4q-4 7 -9 7q-5 0 -9 -7q-2 -3 1 -4z" fill="${INK}"/>
        <path data-p="mouth" style="transform-origin:110px 96px" d="M100 96q10 5 20 0q-1 11 -10 11q-9 0 -10 -11z" fill="#c8442f"/>
      </g>
      <path d="M80 114Q110 128 140 114L136 128Q110 138 84 128Z" fill="#f2b134"/><path d="M104 126l-7 16l13 -7l13 7l-7 -16z" fill="#d8922a"/>
      ${crate(8, 172, 58, 33)}
      <g data-p="pot" style="transform-origin:37px 172px">
        <path d="M13 146H61V164Q61 172 52 172H22Q13 172 13 164Z" fill="#d9803f"/><path d="M46 146H61V164Q61 172 52 172H40Q50 164 46 146Z" fill="#b4602c"/>
        <ellipse cx="37" cy="146" rx="24" ry="6" fill="#f3ab69"/><path d="M8 152h7M59 152h7" stroke="#8f4a22" stroke-width="5" stroke-linecap="round"/>
        <path d="M20 154v9" stroke="#ffd9ae" stroke-width="3" stroke-linecap="round"/>
      </g>
      <path d="M190 205V136M176 205l14 -14l14 14" fill="none" stroke="#5d6d75" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <g data-p="lid" style="transform-origin:190px 136px">
        <path d="M158 136Q190 112 222 136Z" fill="#ffd067"/><path d="M196 124Q212 127 222 136H200Z" fill="#d8922a"/>
        <ellipse cx="190" cy="136" rx="32" ry="5.500" fill="#e8a92c"/><rect x="183" y="117" width="14" height="7" rx="3.500" fill="#fff1d6"/>
      </g>
      <g data-p="bin" style="transform-origin:110px 205px">
        <path d="M68 146L76 205H144L152 146Z" fill="#e2553b"/><path d="M126 146L122 205H144L152 146Z" fill="#b93d2b"/>
        <path d="M71 164h78M74 188h72" stroke="#f58b6b" stroke-width="4"/>
        <circle cx="108" cy="176" r="18" fill="#fff1d6"/>
        <g fill="#c8442f"><ellipse cx="108" cy="181" rx="8" ry="6.500"/><circle cx="98" cy="173" r="3.400"/><circle cx="104.500" cy="168" r="3.600"/><circle cx="112" cy="168" r="3.600"/><circle cx="118" cy="173" r="3.400"/></g>
        <ellipse cx="110" cy="146" rx="45" ry="9" fill="#ff9d7c"/><ellipse cx="110" cy="147" rx="37" ry="6" fill="#8e2c20"/>
      </g>
      <g data-p="armL" class="armL" style="transform-origin:80px 134px">
        <path d="M80 134Q66 146 56 138" fill="none" stroke="#a7b4b5" stroke-width="17" stroke-linecap="round"/>
        <path d="M62 134L36 142" stroke="#e9c48d" stroke-width="5.500" stroke-linecap="round"/><ellipse cx="32" cy="143" rx="9" ry="6" fill="#f3d6a4" transform="rotate(-14 32 143)"/>
        <circle cx="56" cy="136" r="10" fill="#34454e"/>
      </g>
      <g data-p="armR" class="armR" style="transform-origin:140px 134px">
        <path d="M140 134Q154 142 162 130" fill="none" stroke="#8d9b9f" stroke-width="17" stroke-linecap="round"/>
        <path d="M158 128L184 128" stroke="#e9c48d" stroke-width="5.500" stroke-linecap="round"/><ellipse cx="188" cy="128" rx="9" ry="6" fill="#f3d6a4"/>
        <circle cx="162" cy="128" r="10" fill="#2c3c45"/>
      </g>`,
    },
    fox: {
      name: say('Fenja, die Füchsin', 'Fenja the fox'), sounds: ['tune'], w: 210, draw: `
      <g data-p="tail" style="transform-origin:140px 170px">
        <path d="M136 176C190 176 214 128 186 84C168 104 160 128 128 140Z" fill="#d9602c"/>
        <path d="M186 84C200 104 203 122 198 138C190 124 180 116 170 114C176 104 182 94 186 84Z" fill="#fff1d6"/>
      </g>
      <g class="breathe">
        <path d="M66 172C64 122 76 98 105 98C134 98 146 122 144 172Z" fill="#ee7a3a"/><path d="M112 98C136 100 146 122 144 172H122C130 140 128 116 112 98Z" fill="#cc5a28"/>
        <path d="M84 104Q105 160 126 104Z" fill="#fff1d6"/>
        <g data-p="head" style="transform-origin:105px 100px">
          <path d="M60 46Q50 2 60 0Q80 6 94 30Z" fill="#ee7a3a"/><path d="M57 18Q53 2 60 0Q68 2 76 10Q66 12 57 18Z" fill="#4a2a2a"/><path d="M66 36Q62 20 66 17Q76 20 84 31Z" fill="#ffd9b8"/>
          <path d="M150 46Q160 2 150 0Q130 6 116 30Z" fill="#cc5a28"/><path d="M153 18Q157 2 150 0Q142 2 134 10Q144 12 153 18Z" fill="#3b2020"/><path d="M144 36Q148 20 144 17Q134 20 126 31Z" fill="#e9b48e"/>
          <path d="M105 22C138 22 156 40 160 62Q164 70 154 72Q136 92 113 101Q105 104 97 101Q74 92 56 72Q46 70 50 62C54 40 72 22 105 22Z" fill="#f58a48"/>
          <path d="M130 27C150 34 158 48 160 62Q164 70 154 72Q136 92 113 101C134 80 142 54 130 27Z" fill="#e0692f"/>
          <path d="M50 64Q76 58 92 76Q99 84 105 84Q111 84 118 76Q134 58 160 64Q162 70 154 72Q136 92 113 101Q105 104 97 101Q74 92 56 72Q48 70 50 64Z" fill="#fff1d6"/>
          <path d="M97 90q8 -5 16 0q-2 9 -8 9q-6 0 -8 -9z" fill="${INK}"/>
          <circle cx="68" cy="74" r="6" fill="#e2694a" opacity=".45"/><circle cx="142" cy="74" r="6" fill="#e2694a" opacity=".45"/>
          ${eyes(82, 128, 60)}
          <path d="M74 46q7 -5 14 -2M122 44q7 -3 14 2" fill="none" stroke="#b34c20" stroke-width="3.500" stroke-linecap="round"/>
        </g>
        <path d="M76 100Q105 118 134 100L136 112Q105 130 74 112Z" fill="#69c3b1"/><path d="M80 112Q74 130 80 142L95 140Q90 128 94 118Z" fill="#4aa394"/><path d="M80 134l14 -2" stroke="#fff1d6" stroke-width="3"/>
      </g>
      ${crate(8, 163, 194, 42)}
      <rect x="4" y="160" width="202" height="8" rx="4" fill="#efbd84"/>
      ${bottles}
      <g data-p="armL" class="foxL" style="transform-origin:76px 118px"><path d="M76 118v15" stroke="#f58a48" stroke-width="15" stroke-linecap="round"/>${spoon(76, 136, 18)}<circle cx="76" cy="136" r="9" fill="#4a2a2a"/></g>
      <g data-p="armR" class="foxR" style="transform-origin:134px 118px"><path d="M134 118v15" stroke="#e0692f" stroke-width="15" stroke-linecap="round"/>${spoon(134, 136, 18)}<circle cx="134" cy="136" r="9" fill="#3b2020"/></g>`,
    },
    frog: {
      name: say('Fritz, der Frosch', 'Fritz the frog'), sounds: ['frog'], w: 156, draw: `
      ${crate(20, 172, 116, 33)}
      <path d="M22 174Q10 134 44 126H108Q142 134 134 174Z" fill="#6f9f3a"/>
      <path d="M12 174q0 -10 14 -10q16 0 22 10zM108 174q6 -10 22 -10q14 0 14 10z" fill="#8cbf49"/>
      <g data-p="body" style="transform-origin:78px 172px">
        <path d="M34 172C26 134 46 118 78 118C110 118 130 134 122 172Z" fill="#8cbf49"/><path d="M96 120C120 126 128 144 122 172H104C114 150 110 132 96 120Z" fill="#6f9f3a"/>
        <g data-p="throat" style="transform-origin:78px 132px"><ellipse cx="78" cy="146" rx="28" ry="24" fill="#eef0b4"/><path d="M88 125Q106 134 104 150Q100 168 84 170Q102 150 88 125Z" fill="#d5da8c"/><path d="M60 140q2 -7 8 -10" stroke="#fff" stroke-width="3.500" stroke-linecap="round" fill="none"/></g>
        <g data-p="head" style="transform-origin:78px 130px">
          <circle cx="46" cy="72" r="20" fill="#9ccf55"/><circle cx="110" cy="72" r="20" fill="#8cbf49"/>
          <path d="M78 72C120 72 138 92 138 108C138 128 112 136 78 136C44 136 18 128 18 108C18 92 36 72 78 72Z" fill="#9ccf55"/>
          <path d="M112 78C132 86 138 98 138 108C138 128 112 136 78 136C118 128 126 104 112 78Z" fill="#7db040"/>
          <circle cx="46" cy="70" r="13" fill="#fff8df"/><circle cx="110" cy="70" r="13" fill="#fff8df"/>
          <g data-p="open" class="blink" style="transform-origin:78px 70px"><rect x="37" y="65" width="18" height="11" rx="5.500" fill="${INK}"/><rect x="101" y="65" width="18" height="11" rx="5.500" fill="${INK}"/><circle cx="42" cy="68" r="2" fill="#fff"/><circle cx="106" cy="68" r="2" fill="#fff"/></g>
          <path data-p="happy" d="M37 73q9 -11 18 0M101 73q9 -11 18 0" fill="none" stroke="${INK}" stroke-width="4.500" stroke-linecap="round"/>
          <path d="M32 106Q78 132 124 106" fill="none" stroke="#3f6420" stroke-width="4.500" stroke-linecap="round"/>
          <g data-p="mouth" class="shut" style="transform-origin:78px 110px"><path d="M36 106Q78 98 120 106Q112 140 78 140Q44 140 36 106Z" fill="#6b2230"/><path d="M52 130Q78 112 104 130Q94 140 78 140Q62 140 52 130Z" fill="#ef8570"/></g>
          <circle cx="32" cy="100" r="6" fill="#e2694a" opacity=".4"/><circle cx="124" cy="100" r="6" fill="#e2694a" opacity=".4"/>
          <circle cx="72" cy="86" r="2" fill="#56802c"/><circle cx="84" cy="86" r="2" fill="#56802c"/>
          <g transform="rotate(-10 78 64)"><path d="M56 70l3 -20q19 -8 38 0l3 20l-6 -4l-5 5l-6 -5l-5 5l-6 -5l-5 5l-6 -5z" fill="#e2553b"/><ellipse cx="78" cy="50" rx="19" ry="5" fill="#ff9d7c"/></g>
        </g>
      </g>
      <g data-p="arm" style="transform-origin:122px 152px">
        <path d="M120 156Q142 150 132 134" fill="none" stroke="#9ccf55" stroke-width="13" stroke-linecap="round"/>
        <path d="M140 172L122 118" stroke="#77979a" stroke-width="5" stroke-linecap="round"/><path d="M107 116a14 14 0 0 1 28 -6z" fill="#d5e5dc"/><path d="M107 116a14 11 0 0 0 28 -6z" fill="#9db9b4"/>
        <circle cx="132" cy="138" r="8.500" fill="#8cbf49"/>
      </g>`,
    },
    goose: {
      name: say('Greta, die Gans', 'Greta the goose'), sounds: ['goose'], w: 176, draw: `
      <path d="M52 188v14h-12M78 188v14h-12" fill="none" stroke="#ee7a3a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M4 136Q26 142 38 128Q64 116 88 128Q110 142 100 170Q88 194 56 192Q18 188 4 136Z" fill="#fff6e4"/>
      <path d="M94 132Q108 146 100 170Q88 194 56 192Q36 190 24 176Q82 182 94 132Z" fill="#dcd6c4"/>
      <g data-p="neck" style="transform-origin:86px 150px">
        <path d="M86 150C104 120 72 92 82 54" fill="none" stroke="#fff6e4" stroke-width="27" stroke-linecap="round"/>
        <path d="M96 146C108 118 82 92 91 62" fill="none" stroke="#dcd6c4" stroke-width="7" stroke-linecap="round"/>
        <path d="M66 112L62 128L82 120L104 124L96 108L82 116Z" fill="#e2553b"/><circle cx="82" cy="118" r="6" fill="#b93d2b"/>
        <g data-p="head" style="transform-origin:82px 50px">
          <circle cx="82" cy="46" r="21" fill="#fff6e4"/>
          <path data-p="jaw" style="transform-origin:98px 52px" d="M96 52L116 54Q112 62 96 60Z" fill="#cc5a28"/><path d="M94 38Q108 40 120 50Q110 56 95 55Z" fill="#f58a48"/>
          <g data-p="open" class="blink" style="transform-origin:84px 42px"><circle cx="84" cy="42" r="4.800" fill="${INK}"/><circle cx="82.500" cy="40.500" r="1.700" fill="#fff"/></g>
          <path data-p="happy" d="M77 44q7 -8 14 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <path d="M74 32l14 3" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/>
          <g data-p="cone" style="transform-origin:114px 52px"><path d="M112 47L150 28V78L112 57Z" fill="#ee7a3a"/><path d="M124 41L136 35V71L124 64Z" fill="#fff1d6"/><rect x="147" y="22" width="8" height="62" rx="4" fill="#cc5a28"/></g>
        </g>
      </g>
      <g data-p="wing" style="transform-origin:42px 146px"><path d="M30 140Q66 128 84 148Q76 176 42 174Q26 166 30 140Z" fill="#efe7d2"/><path d="M46 172q18 -2 28 -12M42 162q18 0 30 -10" stroke="#cfc7b1" stroke-width="3" stroke-linecap="round" fill="none"/></g>`,
    },
  }
  // DE: Diese Kiste erscheint, wenn es zu einer id kein Tier gibt. | EN: This box appears if no animal belongs to an id.
  const mystery = (id) => `
    <path d="M20 110H130V205H20Z" fill="#c98a52"/><path d="M96 110H130V205H96Z" fill="#a0653a"/><path d="M20 110L6 92H60L75 110ZM130 110L144 92H90L75 110Z" fill="#e3ad74"/>
    <text x="72" y="182" text-anchor="middle" font-size="62" font-weight="900" fill="#fff1d6">?</text>
    <rect x="-6" y="2" width="162" height="80" rx="12" fill="#fff8e8"/><path d="M66 80h18l-9 14z" fill="#fff8e8"/>
    <text x="75" y="26" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">${id ? say(`Wer ist „${id}“?`, `Who is “${id}”?`) : say('Ich brauche eine id!', 'I need an id!')}</text>
    <text x="75" y="48" text-anchor="middle" font-size="17" fill="${INK}">${say('Probier', 'Try')}</text>
    <text x="75" y="69" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">${say('frog oder goose', 'frog or goose')}</text>`

  const svg = (w, h, inner, attrs = '') => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false" ${attrs}>${inner}</svg>`

  /* DE: ========== Hintergrund ========== | EN: ========== Background ========== */
  const windows = (x, y, cols, rows, lit) => {
    let s = ''
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const on = lit.includes(r * cols + c)
      s += `<rect x="${x + c * 26}" y="${y + r * 34}" width="15" height="21" rx="2" fill="${on ? '#ffd067' : '#08222b'}" opacity="${on ? 0.9 : 0.3}"/>`
      if (on) s += `<path d="M${x + c * 26} ${y + r * 34 + 10}h15M${x + c * 26 + 7.5} ${y + r * 34}v21" stroke="#a86a2a" stroke-width="1.500" opacity=".7"/>`
    }
    return s
  }
  let bricks = ''
  for (let i = 0; i < 46; i++) bricks += `<rect x="${(i * 137) % 690}" y="${196 + ((i * 53) % 9) * 11}" width="${20 + (i % 3) * 5}" height="8" rx="2" fill="${i % 4 ? '#ffe2b8' : '#06202a'}" opacity="${i % 4 ? 0.09 : 0.16}"/>`
  const scenery = svg(700, 320, `
    <g fill="#fff1d6"><circle cx="218" cy="84" r="52" opacity=".08"/><circle cx="218" cy="84" r="38" opacity=".12"/><circle cx="218" cy="84" r="25"/><circle cx="226" cy="78" r="5" fill="#ecd3a4"/><circle cx="212" cy="92" r="3.500" fill="#ecd3a4"/>
      <circle cx="60" cy="50" r="1.800"/><circle cx="150" cy="30" r="1.400"/><circle cx="612" cy="72" r="1.800"/><circle cx="352" cy="34" r="1.500"/><circle cx="452" cy="58" r="1.800"/><circle cx="520" cy="28" r="1.300"/><circle cx="668" cy="36" r="1.600"/></g>
    <g fill="#0a2c36" opacity=".34"><path d="M0 120H70V96H128V146H190V320H0ZM250 320V112H300V92H372V130H430V320ZM500 320V136H560V118H640V150H700V320Z"/><path d="M306 92V74h6v-14h34v14h6v18zM304 60l25 -16l25 16z"/></g>
    <g fill="#0a2c36" opacity=".5"><path d="M-10 320V156H46V140H132V320ZM170 320V172H262V320ZM420 320V160H452V146H532V320ZM580 320V170H710V320Z"/><path d="M476 146v-20h7v20zM60 140v-26h12v26z"/></g>
    ${windows(14, 170, 4, 2, [1, 4, 6])}${windows(182, 186, 3, 1, [0])}${windows(434, 172, 4, 1, [1, 2])}${windows(596, 184, 4, 1, [0, 3])}
    <path d="M618 184q-5 -8 0 -9l3 2h4l3 -2q5 1 0 9z" transform="translate(-20 21)" fill="#0a2c36"/>
    <path d="M0 194H700V320H0Z" fill="#0a2c36" opacity=".34"/>${bricks}
    <path d="M0 192H700v5H0Z" fill="#ffe2b8" opacity=".22"/>
    <g><path d="M16 214h112v80H16z" fill="#ffd067" opacity=".85"/><path d="M16 214h112v80H16z" fill="#e2694a" opacity=".22"/><path d="M52 214v80M90 214v80" stroke="#8f4a22" stroke-width="4"/>
      <path d="M8 196h128l10 24H-2z" fill="#fff1d6"/><path d="M8 196h18l-6 24H-2zM45 196h18l-2 24H41zM82 196h18l4 24H84zM119 196h17l10 24h-20z" fill="#e2553b"/></g>
    <g transform="translate(584 214)"><rect width="66" height="84" rx="3" fill="#8f4a22"/><rect x="5" y="5" width="56" height="79" fill="#b4602c"/><circle cx="52" cy="46" r="3.500" fill="#ffd067"/><rect x="16" y="14" width="34" height="22" rx="3" fill="#ffd067"/></g>`,
    'preserveAspectRatio="xMidYMax slice"')

  /* DE: ========== Publikum ========== | EN: ========== Crowd ========== */
  const FANS = {
    mouse: '<circle cx="14" cy="18" r="11"/><circle cx="46" cy="18" r="11"/><ellipse cx="30" cy="36" rx="20" ry="18"/>',
    cat: '<path d="M12 34L10 6L26 18H34L50 6L48 34Z"/><ellipse cx="30" cy="36" rx="20" ry="17"/>',
    rabbit: '<ellipse cx="21" cy="12" rx="6" ry="17" transform="rotate(-8 21 12)"/><ellipse cx="39" cy="12" rx="6" ry="17" transform="rotate(8 39 12)"/><ellipse cx="30" cy="38" rx="18" ry="16"/>',
    hedgehog: '<path d="M30 12l5 6l7 -4l2 8l8 0l-1 8l7 4l-5 7l3 9H4l3 -9l-5 -7l7 -4l-1 -8l8 0l2 -8l7 4z"/>',
    pigeon: '<circle cx="34" cy="24" r="12"/><path d="M44 22l11 4l-11 3z" /><path d="M12 60Q12 30 32 28Q48 30 48 60Z"/>',
  }

  // DE: Gibt die Zeichnungen an band.js weiter. | EN: Passes the drawings on to band.js.
  window.bandDrawings = { ANIMALS, FANS, BOTTLES, bottleX, bottleTop, mystery, scenery, svg, say }
})()
