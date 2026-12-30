/* Bin Street Band: drawing, sound and timing. Students never need to open this. */
;(() => {
  const STEPS = 16
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const stage = document.querySelector('.stage') || document.body
  const info = (window.__band = { speed: 0, beat: {}, played: [], drops: 0, cheers: 0 })

  const german = document.documentElement.lang !== 'en'
  const say = (de, en) => (german ? de : en)

  /* ------------------------------------------------------------------ art */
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
  const mystery = (id) => `
    <path d="M20 110H130V205H20Z" fill="#c98a52"/><path d="M96 110H130V205H96Z" fill="#a0653a"/><path d="M20 110L6 92H60L75 110ZM130 110L144 92H90L75 110Z" fill="#e3ad74"/>
    <text x="72" y="182" text-anchor="middle" font-size="62" font-weight="900" fill="#fff1d6">?</text>
    <rect x="-6" y="2" width="162" height="80" rx="12" fill="#fff8e8"/><path d="M66 80h18l-9 14z" fill="#fff8e8"/>
    <text x="75" y="26" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">${id ? say(`Wer ist „${id}“?`, `Who is “${id}”?`) : say('Ich brauche eine id!', 'I need an id!')}</text>
    <text x="75" y="48" text-anchor="middle" font-size="17" fill="${INK}">${say('Probier', 'Try')}</text>
    <text x="75" y="69" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">${say('frog oder goose', 'frog or goose')}</text>`

  const svg = (w, h, inner, attrs = '') => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false" ${attrs}>${inner}</svg>`
  const add = (parent, cls, html = '', first = false) => {
    const el = document.createElement('div')
    el.className = cls
    el.innerHTML = html
    el.setAttribute('aria-hidden', 'true')
    parent[first ? 'prepend' : 'append'](el)
    return el
  }

  /* --------------------------------------------------------------- scenery */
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

  add(stage, 'floor', '', true)
  add(stage, 'scenery', scenery, true)
  const bulbs = add(stage, 'bulbs', svg(700, 40, '<path d="M0 4Q87 46 175 4Q262 46 350 4Q437 46 525 4Q612 46 700 4" fill="none" stroke="#0a2c36" stroke-width="2.500" vector-effect="non-scaling-stroke"/>', 'preserveAspectRatio="none"'))
  for (let i = 0; i < STEPS; i++) {
    const u = ((i % 4) + 0.5) / 4
    add(bulbs, 'bulb').style.cssText = `left:${((i + 0.5) / STEPS) * 100}%;top:${10 + 2 * u * (1 - u) * 105}%`
  }
  for (const light of document.querySelectorAll('.light')) {
    light.innerHTML = `<div class="lamp" aria-hidden="true">${svg(60, 40, '<path d="M28 0h4v14h-4z" fill="#0a2c36"/><path d="M20 12h20l11 18H9z" fill="#12333d"/><path d="M34 12h6l11 18H38z" fill="#0a2430"/><path d="M12 30h36q-4 9 -18 9q-14 0 -18 -9z" fill="currentColor"/><path d="M16 30h28q-3 5 -14 5q-11 0 -14 -5z" fill="#fff" opacity=".7"/>')}</div>`
  }
  const fx = add(stage, 'fx')
  const flash = add(stage, 'flash')

  /* ----------------------------------------------------------------- crowd */
  const FANS = {
    mouse: '<circle cx="14" cy="18" r="11"/><circle cx="46" cy="18" r="11"/><ellipse cx="30" cy="36" rx="20" ry="18"/>',
    cat: '<path d="M12 34L10 6L26 18H34L50 6L48 34Z"/><ellipse cx="30" cy="36" rx="20" ry="17"/>',
    rabbit: '<ellipse cx="21" cy="12" rx="6" ry="17" transform="rotate(-8 21 12)"/><ellipse cx="39" cy="12" rx="6" ry="17" transform="rotate(8 39 12)"/><ellipse cx="30" cy="38" rx="18" ry="16"/>',
    hedgehog: '<path d="M30 12l5 6l7 -4l2 8l8 0l-1 8l7 4l-5 7l3 9H4l3 -9l-5 -7l7 -4l-1 -8l8 0l2 -8l7 4z"/>',
    pigeon: '<circle cx="34" cy="24" r="12"/><path d="M44 22l11 4l-11 3z" /><path d="M12 60Q12 30 32 28Q48 30 48 60Z"/>',
  }
  const kinds = ['cat', 'mouse', 'pigeon', 'rabbit', 'hedgehog', 'mouse', 'cat', 'rabbit', 'pigeon', 'hedgehog', 'cat', 'mouse', 'rabbit', 'pigeon', 'mouse', 'hedgehog', 'cat', 'rabbit', 'mouse', 'pigeon', 'cat']
  for (const crowd of document.querySelectorAll('.crowd')) {
    kinds.forEach((kind, i) => {
      const fan = document.createElement('span')
      fan.className = 'fan'
      fan.style.setProperty('--i', (i * 7) % 5)
      fan.innerHTML = svg(60, 66, `<g class="paws"><path d="M10 46Q0 28 4 14M50 46Q60 28 56 14" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></g>${FANS[kind]}<path d="M2 80Q4 46 30 46Q56 46 58 80Z"/>`)
      crowd.append(fan)
    })
  }

  /* --------------------------------------------------------------- players */
  const cast = {}
  const soundsOnStage = []
  for (const player of document.querySelectorAll('.player')) {
    const id = player.id || player.dataset.animal || ''
    const animal = ANIMALS[id.toLowerCase()]
    const w = animal ? animal.w : 150
    player.style.setProperty('--w', w)
    player.innerHTML = svg(w, 210, animal ? animal.draw : mystery(id.replace(/[<&"]/g, '').slice(0, 10)), 'preserveAspectRatio="xMidYMax meet"')
    if (!animal) continue
    if (!player.getAttribute('aria-label')) player.setAttribute('aria-label', animal.name)
    const parts = {}
    for (const el of player.querySelectorAll('[data-p]')) parts[el.dataset.p] = el
    parts.svg = player.firstChild
    const key = id.toLowerCase()
    ;(cast[key] = cast[key] || []).push({ player, parts })
    for (const s of animal.sounds) if (!soundsOnStage.includes(s)) soundsOnStage.push(s)
  }
  const ownerOf = (sound) => Object.keys(ANIMALS).find((a) => ANIMALS[a].sounds.includes(sound))

  /* ------------------------------------------------------------ performing */
  const SPRING = 'linear(0,.28 7%,.72 13%,1.02 18%,1.16 25%,1.13 31%,1.02 42%,.98 52%,1)'
  const move = (el, frames, ms, easing = 'ease-out') => el && el.animate(calm ? frames.map((f) => ({ ...f, transform: undefined })) : frames, { duration: ms, easing })
  const from = (el, transform, ms = 420) => { if (el && !calm) el.animate([{ transform }, {}], { duration: ms, easing: SPRING }) }
  const nod = (p, deg = 5) => from(p.head, `translateY(5px) rotate(${deg}deg)`, 380)
  let flip = 1

  const ACTS = {
    boom(p) {
      from(p.bin, 'scale(1.1,.86)', 420)
      from(p.svg, 'translateY(-3%)', 260)
      nod(p, -3)
      puff(p.bin, 3)
    },
    clap(p) {
      from(p.armL, 'rotate(6deg)', 300)
      from(p.pot, 'scale(1.12,.8) rotate(-4deg)', 360)
      from(p.mouth, 'scale(1.1,1.9)', 420)
      nod(p, -7)
      spark(p.pot, '#ffb36b')
    },
    tick(p) {
      from(p.armR, 'rotate(3deg)', 200)
      from(p.lid, 'rotate(11deg)', 420)
      from(p.tail, 'rotate(5deg)', 380)
    },
    bass(p, note) {
      from(p.pluck, 'rotate(9deg) translateX(4px)', 300)
      if (p.pole) p.pole.style.transform = `rotate(${(note - 3) * 1.6}deg)`
      if (p.string && !calm) p.string.animate([{ d: 'path("M156 24Q162 100 128 176")' }, { d: 'path("M156 24Q124 100 128 176")' }, { d: 'path("M156 24Q154 100 128 176")' }, { d: 'path("M156 24Q134 100 128 176")' }, { d: 'path("M156 24Q142 100 128 176")' }], 300)
      flip = -flip
      from(p.head, `translate(${flip * 3}px,6px) rotate(${flip * 6}deg)`, 460)
      note8(p.pole, '#ffd067')
    },
    tune(p, note) {
      const i = note - 1
      const left = i < 4
      const arm = left ? p.armL : p.armR
      const sx = left ? 76 : 134
      const dx = bottleX(i) - sx
      const dy = bottleTop(i) - 118
      const angle = (-Math.atan2(dx, Math.max(dy, 6)) * 180) / Math.PI
      const reach = Math.min(1.35, Math.max(0.6, Math.hypot(dx, dy) / 40))
      from(arm, `rotate(${angle}deg) scaleY(${reach})`, 340)
      from(p[`bottle${note}`], `translateY(-9px) rotate(${left ? -9 : 9}deg) scale(1.08,1.12)`, 460)
      from(p.head, `translateY(4px) rotate(${(i - 3.5) * 2.4}deg)`, 420)
      from(p.tail, 'rotate(-7deg)', 460)
      note8(p[`bottle${note}`], BOTTLES[i])
    },
    frog(p) {
      if (calm) return
      p.throat.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.55,1.4)', offset: 0.2 }, { transform: 'scale(1.42,1.3)', offset: 0.6 }, {}], { duration: 460, easing: 'ease-out' })
      p.mouth.animate([{ transform: 'scale(.7,.2)', opacity: 1 }, { transform: 'scale(1,1)', opacity: 1, offset: 0.2 }, { transform: 'scale(.92,.9)', opacity: 1, offset: 0.65 }, { transform: 'scale(.7,.1)', opacity: 1 }], { duration: 420, easing: 'ease-out' })
      from(p.body, 'scale(1.06,.92)', 460)
      from(p.head, 'translateY(-7px) rotate(-5deg)', 500)
      from(p.arm, 'rotate(-7deg)', 420)
      note8(p.head, '#cde38a')
    },
    goose(p) {
      from(p.neck, 'scale(.94,1.16)', 420)
      from(p.head, 'rotate(-14deg)', 420)
      from(p.jaw, 'rotate(24deg)', 380)
      from(p.cone, 'scale(1.22)', 380)
      from(p.wing, 'rotate(-20deg)', 460)
      spark(p.cone, '#fff1d6')
    },
  }

  const spot = (el) => {
    const a = el.getBoundingClientRect()
    const b = stage.getBoundingClientRect()
    return [a.left - b.left + a.width / 2, a.top - b.top, a.width, a.height]
  }
  function fly(html, x, y, frames, ms, cls = 'bit') {
    if (calm || fx.childElementCount > 110) return
    const el = add(fx, cls, html)
    el.style.left = `${x}px`
    el.style.top = `${y}px`
    el.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).onfinish = () => el.remove()
  }
  const rnd = (a, b) => a + Math.random() * (b - a)
  function puff(el, n) {
    if (!el) return
    const [x, y, w, h] = spot(el)
    for (let i = 0; i < n * 2; i++) {
      const side = i % 2 ? 1 : -1
      fly('', x + side * w * 0.5, y + h - 4, [{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0.75 }, { transform: `translate(${side * rnd(10, 38)}px,${rnd(-24, -4)}px) scale(${rnd(1, 1.9)})`, opacity: 0 }], rnd(380, 620), 'dust')
    }
  }
  function spark(el, color) {
    if (!el) return
    const [x, y] = spot(el)
    for (let i = -1; i < 2; i++) fly(`<i style="background:${color};rotate:${i * 38}deg"></i>`, x, y, [{ transform: `translate(${i * 10}px,0) scale(.5)`, opacity: 1 }, { transform: `translate(${i * 24}px,${-24 + Math.abs(i) * 9}px) scale(1)`, opacity: 0 }], 320, 'spark')
  }
  function note8(el, color) {
    if (!el) return
    const [x, y] = spot(el)
    const dx = rnd(-26, 26)
    const two = Math.random() > 0.5
    fly(svg(24, 26, two ? '<path d="M8 20V5l13 -3v15" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linejoin="round"/><ellipse cx="5" cy="21" rx="5" ry="4"/><ellipse cx="18" cy="18" rx="5" ry="4"/>' : '<path d="M11 20V3q8 2 8 9" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/><ellipse cx="7.500" cy="21" rx="6" ry="4.500"/>', `style="color:${color}"`), x, y, [
      { transform: 'translate(-50%,-50%) scale(.3) rotate(-15deg)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx * 0.5}px),-34px) scale(1.15) rotate(10deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(calc(-50% + ${dx}px),-78px) scale(.9) rotate(-10deg)`, opacity: 0 },
    ], 1000)
  }
  const CONFETTI = ['#ffd067', '#e2553b', '#fff1d6', '#69c3b1', '#f58a48', '#9ccf55']
  function confetti(n) {
    const w = stage.clientWidth
    const h = stage.clientHeight
    for (let i = 0; i < n; i++) {
      const x = i % 2 ? rnd(0, w * 0.12) : rnd(w * 0.88, w)
      const dx = (i % 2 ? 1 : -1) * rnd(20, w * 0.6)
      const up = -rnd(h * 0.3, h * 0.85)
      fly('', x, h * 0.85, [
        { transform: 'rotate(0)', opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' },
        { transform: `translate(${dx * 0.7}px,${up}px) rotate(${rnd(200, 500)}deg) rotateX(200deg)`, opacity: 1, offset: 0.38, easing: 'ease-in' },
        { transform: `translate(${dx}px,${rnd(10, 40)}px) rotate(${rnd(500, 1100)}deg) rotateX(900deg)`, opacity: 0.9 },
      ], rnd(1500, 2600), 'paper')
      if (fx.lastChild) fx.lastChild.style.background = CONFETTI[i % CONFETTI.length]
    }
  }
  function jumpAll() {
    let i = 0
    for (const id in cast) for (const { parts } of cast[id]) {
      if (!calm) parts.svg.animate([{ transform: 'scale(1.08,.88)' }, { transform: 'translateY(-20%) scale(.94,1.08) rotate(-3deg)', offset: 0.35 }, { transform: 'scale(1.08,.9)', offset: 0.75 }, { transform: 'none' }], { duration: 620, delay: (i++ % 3) * 50, easing: 'ease-out' })
    }
  }
  function perform(sound, note = 1) {
    for (const { player, parts } of cast[ownerOf(sound)] || []) {
      ACTS[sound](parts, note)
      player.classList.add('hit')
      clearTimeout(player.__hit)
      player.__hit = setTimeout(() => player.classList.remove('hit'), 160)
    }
    if (sound === 'boom' && !calm) for (const l of document.querySelectorAll('.light')) l.animate([{ filter: 'brightness(1.5)' }, { filter: 'brightness(1)' }], 260)
  }

  /* ----------------------------------------------------------------- sound */
  let ctx, bus, music, wet, echo, noiseBuf
  function wake() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      return
    }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)()
      buildDesk(ctx)
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    } catch { ctx = undefined }
  }
  function buildDesk(c) {
    const squeeze = c.createDynamicsCompressor()
    squeeze.threshold.value = -16
    squeeze.ratio.value = 4
    squeeze.attack.value = 0.004
    squeeze.release.value = 0.15
    const master = c.createGain()
    master.gain.value = 0.58
    squeeze.connect(master).connect(c.destination)
    bus = c.createGain()
    bus.connect(squeeze)
    music = c.createGain() // ducks a little on every boom, so the beat breathes
    music.connect(bus)

    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const n = noiseBuf.getChannelData(0)
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1

    const len = c.sampleRate * 1.1
    const room = c.createBuffer(2, len, c.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = room.getChannelData(ch)
      let low = 0
      for (let i = 0; i < len; i++) {
        low += (Math.random() * 2 - 1 - low) * 0.45
        d[i] = low * Math.pow(1 - i / len, 3.2)
      }
    }
    const alley = c.createConvolver()
    alley.buffer = room
    wet = c.createGain()
    wet.gain.value = 0.55
    wet.connect(alley).connect(bus)

    echo = c.createDelay(1)
    const back = c.createGain()
    back.gain.value = 0.32
    const soft = c.createBiquadFilter()
    soft.type = 'lowpass'
    soft.frequency.value = 2400
    echo.connect(soft).connect(back).connect(echo)
    const echoOut = c.createGain()
    echoOut.gain.value = 0.3
    soft.connect(echoOut).connect(bus)
    echo.delayTime.value = (60 / (info.speed || 104)) * 0.75
  }
  const env = (t, peak, decay, attack = 0.002) => {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
    return g
  }
  const osc = (t, type, f, dur, f2, glide = dur) => {
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(f, t)
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide)
    o.start(t)
    o.stop(t + dur)
    return o
  }
  const noise = (t, dur) => {
    const s = ctx.createBufferSource()
    s.buffer = noiseBuf
    s.start(t, Math.random(), dur)
    return s
  }
  const filter = (type, f, q = 0.7) => {
    const b = ctx.createBiquadFilter()
    b.type = type
    b.frequency.value = f
    b.Q.value = q
    return b
  }
  const pan = (x, to) => {
    if (!ctx.createStereoPanner) return to
    const p = ctx.createStereoPanner()
    p.pan.value = x
    p.connect(to)
    return p
  }
  const send = (node, amount, to = wet) => {
    const g = ctx.createGain()
    g.gain.value = amount
    node.connect(g).connect(to)
  }

  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)
  /* Everything is built from one pentatonic family, so no note can clash. */
  const TUNE = [69, 72, 74, 76, 79, 81, 84, 86]
  const CHORDS = [
    { bass: [33, 36, 38, 40, 43, 45, 48, 50], sing: [57, 60, 64], honk: 64 },
    { bass: [29, 31, 33, 36, 38, 41, 43, 45], sing: [57, 60, 65], honk: 65 },
    { bass: [36, 38, 40, 43, 45, 48, 50, 52], sing: [55, 60, 64], honk: 67 },
    { bass: [31, 33, 36, 38, 40, 43, 45, 48], sing: [55, 59, 62], honk: 62 },
  ]
  let chord = CHORDS[0]

  const VOICES = {
    boom(t, v) {
      const g = env(t, 1.05 * v, 0.34)
      osc(t, 'sine', 172, 0.4, 47, 0.1).connect(g).connect(bus)
      const can = env(t, 0.55 * v, 0.1)
      noise(t, 0.14).connect(filter('bandpass', 240, 5)).connect(can).connect(bus)
      send(can, 0.35)
      const click = env(t, 0.22 * v, 0.012, 0.001)
      noise(t, 0.03).connect(filter('highpass', 2200)).connect(click).connect(bus)
      music.gain.cancelScheduledValues(t)
      music.gain.setValueAtTime(0.62, t)
      music.gain.linearRampToValueAtTime(1, t + 0.17)
    },
    clap(t, v) {
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      for (const d of [0, 0.011, 0.021]) {
        g.gain.setValueAtTime(1.05 * v, t + d)
        g.gain.exponentialRampToValueAtTime(0.12 * v, t + d + 0.009)
      }
      g.gain.setValueAtTime(0.88 * v, t + 0.031)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.21)
      const f = filter('bandpass', 1750, 0.8)
      noise(t, 0.25).connect(f).connect(g)
      g.connect(pan(-0.15, bus))
      send(g, 0.5)
      osc(t, 'triangle', 330, 0.12, 185, 0.05).connect(env(t, 0.42 * v, 0.1)).connect(bus)
      osc(t, 'sine', 912, 0.12).connect(env(t, 0.07 * v, 0.09)).connect(bus) // the copper pot ringing
    },
    tick(t, v) {
      const g = env(t, 0.5 * v, v > 0.9 ? 0.09 : 0.04, 0.001)
      noise(t, 0.14).connect(filter('highpass', 7200)).connect(g)
      const ring = env(t, 0.035 * v, 0.06, 0.001)
      osc(t, 'square', 5340, 0.09).connect(ring)
      osc(t, 'square', 7910, 0.09).connect(ring)
      const to = pan(0.3, bus)
      g.connect(to)
      ring.connect(to)
    },
    bass(t, v, note, dur) {
      const f = hz(chord.bass[note - 1])
      const len = Math.min(Math.max(dur * 0.95, 0.18), 0.5)
      const lp = filter('lowpass', 900, 3)
      lp.frequency.setValueAtTime(1500, t)
      lp.frequency.exponentialRampToValueAtTime(420, t + 0.18)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.4 * v, t + 0.006)
      g.gain.exponentialRampToValueAtTime(0.23 * v, t + 0.12)
      g.gain.setValueAtTime(0.23 * v, t + Math.max(len - 0.05, 0.121))
      g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.03)
      const saw = ctx.createGain()
      saw.gain.value = 0.5
      osc(t, 'sawtooth', f * 1.05, len + 0.05, f, 0.03).connect(saw).connect(lp)
      osc(t, 'triangle', f * 2, len + 0.05).connect(saw)
      osc(t, 'sine', f, len + 0.05).connect(lp)
      lp.connect(g).connect(pan(-0.12, music))
    },
    tune(t, v, note) {
      const f = hz(TUNE[note - 1])
      const g = env(t, 0.56 * v, 0.6, 0.003)
      osc(t, 'sine', f, 0.6).connect(g)
      const g2 = env(t, 0.1 * v, 0.22)
      osc(t, 'triangle', f * 2, 0.26).connect(g2).connect(g)
      const bar = env(t, 0.17 * v, 0.07, 0.001)
      osc(t, 'sine', f * 3.93, 0.1).connect(bar)
      const glass = env(t, 0.4 * v, 0.03, 0.001)
      noise(t, 0.05).connect(filter('bandpass', f * 2.2, 5)).connect(glass)
      const to = pan((note - 4.5) * 0.09, music)
      for (const node of [g, bar, glass]) node.connect(to)
      send(g, 0.3)
      send(g, 0.55, echo)
    },
    frog(t, v, note, dur) {
      const len = Math.min(Math.max(dur * 0.92, 0.2), 0.5)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(1.5 * v, t + 0.035)
      g.gain.setValueAtTime(1.5 * v, t + len - 0.08)
      g.gain.exponentialRampToValueAtTime(0.0001, t + len)
      const mouth = ctx.createGain() // two formants glide from "oo" to "ah"
      ;[[330, 760, 1], [820, 1180, 0.7], [2300, 2600, 0.16]].forEach(([a, b, level]) => {
        const bp = filter('bandpass', a, 6)
        bp.frequency.setValueAtTime(a, t)
        bp.frequency.exponentialRampToValueAtTime(b, t + 0.12)
        const l = ctx.createGain()
        l.gain.value = level
        mouth.connect(bp).connect(l).connect(g)
      })
      chord.sing.forEach((m, i) => {
        const o = osc(t, 'sawtooth', hz(m) * 0.97, len + 0.02, hz(m), 0.05)
        o.detune.value = (i - 1) * 7
        const l = ctx.createGain()
        l.gain.value = 0.42
        o.connect(l).connect(mouth)
      })
      g.connect(pan(0.22, music))
      send(g, 0.4)
    },
    goose(t, v) {
      const f = hz(chord.honk)
      const g = env(t, 0.95 * v, 0.2, 0.012)
      const o = osc(t, 'sawtooth', f * 0.86, 0.26, f, 0.045)
      o.frequency.exponentialRampToValueAtTime(f * 0.82, t + 0.24)
      const mix = ctx.createGain()
      for (const [freq, q] of [[720, 4], [1650, 5]]) o.connect(filter('bandpass', freq, q)).connect(mix)
      mix.connect(g).connect(pan(-0.3, music))
      send(g, 0.45)
    },
  }
  const crash = (t, v = 1) => {
    const g = env(t, 0.34 * v, 1.5, 0.002)
    noise(t, 1.6).connect(filter('highpass', 4200)).connect(g).connect(bus)
    send(g, 0.4)
    osc(t, 'sine', 120, 1, 32, 0.6).connect(env(t, 0.9 * v, 0.9)).connect(bus)
  }
  const riser = (t, dur) => {
    const f = filter('bandpass', 500, 1.6)
    f.frequency.setValueAtTime(450, t)
    f.frequency.exponentialRampToValueAtTime(6500, t + dur)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.02, t)
    g.gain.exponentialRampToValueAtTime(0.34, t + dur - 0.03)
    g.gain.linearRampToValueAtTime(0, t + dur)
    const n = noise(t, dur)
    n.loop = true
    n.stop(t + dur)
    n.connect(f).connect(g).connect(bus)
    const g2 = ctx.createGain()
    g2.gain.setValueAtTime(0.01, t)
    g2.gain.exponentialRampToValueAtTime(0.1, t + dur - 0.03)
    g2.gain.linearRampToValueAtTime(0, t + dur)
    osc(t, 'triangle', 220, dur, 880).connect(g2).connect(bus)
  }
  function sing(sound, t, v, note, dur) {
    if (!ctx || !live()) return
    try { VOICES[sound](t, v, note, dur) } catch (e) { console.warn(e) }
  }

  /* ---------------------------------------------------------------- timing */
  const live = () => ctx && ctx.state === 'running'
  let clockIsAudio = false
  const now = () => (clockIsAudio ? ctx.currentTime : performance.now() / 1000)
  const lag = () => (clockIsAudio ? Math.min(ctx.outputLatency || ctx.baseLatency || 0, 0.25) : 0)
  let playing = false, step = 0, bar = 0, nextTime = 0, timer
  let drop = null // { left: steps until the bang } while it builds up
  let party = 0
  let queue = []
  const beatListeners = []
  const muted = {}
  const stepTime = () => 60 / info.speed / 4

  const soon = (t, fn) => queue.push({ t, fn })
  function frame() {
    const t = now() - lag()
    const due = queue.filter((q) => q.t <= t)
    if (due.length) {
      queue = queue.filter((q) => q.t > t)
      for (const q of due) q.fn()
    }
    if (playing) requestAnimationFrame(frame)
  }
  function gapAfter(sound, s) {
    for (let i = 1; i < STEPS; i++) if (info.beat[sound][(s + i) % STEPS]) return i
    return STEPS
  }
  function schedule(s, t0) {
    const d = stepTime()
    const t = t0 + (s % 2 ? d * 0.14 : 0) // a pinch of swing
    chord = CHORDS[bar % 4]
    if (drop && drop.left === undefined && s % 4 === 0) {
      drop.left = STEPS - s < 8 ? STEPS * 2 - s : STEPS - s
      drop.total = drop.left
      if (live()) riser(t0, drop.left * d)
      soon(t0, () => {
        const drummer = cast.raccoon && cast.raccoon[0].player
        if (drummer) stage.style.setProperty('--spot', `${spot(drummer)[0]}px`)
        stage.classList.add('dark')
      })
    }
    if (drop && drop.left === 0) {
      drop = null
      party = STEPS * 2
      if (live()) crash(t0)
      soon(t0, bang)
    }
    const here = chord
    if (drop && drop.left !== undefined) {
      const wait = drop.left > 8 ? 4 : drop.left > 4 ? 2 : 1
      const loud = 0.35 + 0.6 * (1 - drop.left / drop.total)
      if (drop.left % wait === 0) {
        sing('clap', t, loud, 1, d)
        soon(t, () => perform('clap'))
        if (wait === 1) sing('clap', t + d / 2, loud * 0.8, 1, d)
      }
      drop.left--
    } else {
      for (const sound of soundsOnStage) {
        let note = info.beat[sound][s]
        if (muted[sound]) continue
        if (!note && party && ((sound === 'boom' && s % 4 === 0) || (sound === 'clap' && s % 8 === 4) || (sound === 'tick' && s % 2 === 0))) note = 1
        if (!note) continue
        const accent = sound === 'tick' ? (s % 4 === 2 ? 1 : s % 2 ? 0.5 : 0.72) : s % 4 === 0 ? 1 : 0.86
        sing(sound, t, accent, note, gapAfter(sound, s) * d)
        soon(t, () => perform(sound, note))
      }
      if (party) party--
    }
    soon(t0, () => {
      chord = here
      paintStep(s)
      if (s % 4 === 0) for (const fn of beatListeners) fn(s / 4 + 1)
    })
  }
  function tick() {
    const ahead = document.hidden ? 1.4 : 0.14
    while (nextTime < now() + ahead) {
      schedule(step, nextTime)
      nextTime += stepTime()
      step = (step + 1) % STEPS
      if (step === 0) bar++
    }
  }
  function paintStep(s) {
    for (const el of document.querySelectorAll('.step.now, .bulb.now')) el.classList.remove('now')
    if (s < 0) return
    bulbs.querySelectorAll('.bulb')[s].classList.add('now')
    for (const { cells } of rows) cells[s].classList.add('now')
  }
  function bang() {
    stage.classList.remove('dark')
    stage.classList.add('party')
    clearTimeout(stage.__party)
    stage.__party = setTimeout(() => stage.classList.remove('party'), stepTime() * 32000)
    flash.animate([{ opacity: calm ? 0.25 : 0.7 }, { opacity: 0 }], 500)
    if (!calm) stage.animate([{ transform: 'translate(0,8px)' }, { transform: 'translate(-4px,-5px)' }, { transform: 'translate(3px,3px)' }, { transform: 'none' }], 280)
    jumpAll()
    confetti(54)
  }

  function startBand() {
    if (playing) return
    wake()
    playing = true
    step = bar = party = 0
    drop = null
    queue = []
    const go = () => {
      if (!playing || timer) return
      clockIsAudio = !!live()
      if (clockIsAudio) {
        bus.gain.cancelScheduledValues(0)
        bus.gain.value = 1
      }
      nextTime = now() + 0.06
      soon(nextTime, () => stage.classList.add('playing'))
      timer = setInterval(tick, 25)
      tick()
      requestAnimationFrame(frame)
    }
    if (ctx && !live()) {
      ctx.resume().then(go, go)
      setTimeout(go, 400) // no sound allowed? The show goes on without it.
    } else go()
  }
  function stopBand() {
    playing = false
    clearInterval(timer)
    timer = undefined
    queue = []
    drop = null
    party = 0
    stage.classList.remove('playing', 'dark', 'party')
    paintStep(-1)
    if (live()) {
      const old = bus.gain
      old.setTargetAtTime(0, ctx.currentTime, 0.02)
      setTimeout(() => { if (!playing) old.value = 1 }, 260)
      setTimeout(() => { old.cancelScheduledValues(0); old.value = 1 }, 300)
    }
  }

  /* ------------------------------------------------------------------ grid */
  const ROWS = {
    boom: ['boom', '#dd4f36'], clap: ['clap', '#d9803f'], tick: ['tick', '#e0a020'], bass: ['bass', '#91563a'],
    tune: ['tune', '#2b9384'], frog: ['frog', '#7aa836'], goose: ['goose', '#5f8496'],
  }
  const rows = []
  const grid = document.querySelector('.grid')
  function paintCell(row, i) {
    const note = info.beat[row.sound][i]
    const cell = row.cells[i]
    cell.classList.toggle('on', !!note)
    cell.setAttribute('aria-pressed', String(!!note))
    if (row.tall) {
      cell.style.setProperty('--note', note || 0)
      cell.setAttribute('aria-label', `tune, ${say('Schritt', 'step')} ${i + 1}, ${note ? `${say('Ton', 'note')} ${note}` : say('still', 'silent')}`)
    }
  }
  const paintGrid = () => rows.forEach((row) => row.cells.forEach((_, i) => paintCell(row, i)))
  function setCell(row, i, note, hear) {
    if (info.beat[row.sound][i] === note) return
    info.beat[row.sound][i] = note
    paintCell(row, i)
    if (note && hear && !playing) sound1(row.sound, note)
  }
  function buildGrid() {
    if (!grid) return
    grid.innerHTML = ''
    for (const sound of Object.keys(ROWS)) {
      if (!soundsOnStage.includes(sound)) continue
      const [name, color] = ROWS[sound]
      const el = document.createElement('div')
      el.className = `row${sound === 'tune' ? ' tall' : ''}`
      el.style.setProperty('--row', color)
      const label = document.createElement('button')
      label.type = 'button'
      label.className = 'label'
      label.textContent = name
      label.title = say(`${name} stumm schalten`, `Mute ${name}`)
      label.setAttribute('aria-pressed', 'false')
      label.setAttribute('aria-label', label.title)
      label.addEventListener('click', () => {
        muted[sound] = !muted[sound]
        el.classList.toggle('muted', muted[sound])
        label.setAttribute('aria-pressed', String(muted[sound]))
      })
      el.append(label)
      const row = { sound, tall: sound === 'tune', cells: [] }
      for (let i = 0; i < STEPS; i++) {
        const cell = document.createElement('button')
        cell.type = 'button'
        cell.className = `step${i % 8 < 4 ? '' : ' alt'}`
        cell.tabIndex = i ? -1 : 0
        cell.setAttribute('aria-label', `${name}, ${say('Schritt', 'step')} ${i + 1}`)
        cell.addEventListener('keydown', (e) => {
          const r = rows.indexOf(row)
          const go = { ArrowRight: [r, i + 1], ArrowLeft: [r, i - 1], ArrowDown: [r + 1, i], ArrowUp: [r - 1, i] }[e.key]
          const note = info.beat[sound][i]
          if (e.key === ' ' || e.key === 'Enter') {
            setCell(row, i, note ? 0 : fresh(row, i), true)
          } else if (row.tall && note && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
            setCell(row, i, Math.min(8, Math.max(1, note + (e.key === 'ArrowUp' ? 1 : -1))), true)
          } else if (go) {
            const target = rows[go[0]] && rows[go[0]].cells[(go[1] + STEPS) % STEPS]
            if (target) {
              for (const c of rows[go[0]].cells) c.tabIndex = c === target ? 0 : -1
              target.focus()
            }
          } else return
          e.preventDefault()
        })
        row.cells.push(cell)
        el.append(cell)
      }
      rows.push(row)
      grid.append(el)
    }
    let paint = null
    const cellAt = (e) => {
      const el = document.elementFromPoint(e.clientX, e.clientY)
      const row = rows.find((r) => r.cells.includes(el))
      return row && { row, i: row.cells.indexOf(el), el }
    }
    const pitch = (el, y) => {
      const box = el.getBoundingClientRect()
      return Math.min(8, Math.max(1, 8 - Math.floor(((y - box.top) / box.height) * 8)))
    }
    grid.addEventListener('pointerdown', (e) => {
      const hit = cellAt(e)
      if (!hit || e.button) return
      const { row, i, el } = hit
      const old = info.beat[row.sound][i]
      const note = row.tall ? pitch(el, e.clientY) : fresh(row, i)
      const erase = row.tall ? old && Math.abs(old - note) <= 1 : old
      paint = { row, erase }
      wake()
      setCell(row, i, erase ? 0 : note, true)
    })
    addEventListener('pointermove', (e) => {
      if (!paint) return
      const hit = cellAt(e)
      if (!hit || hit.row !== paint.row) return
      if (paint.i === undefined && !paint.moved) paint.moved = true
      setCell(hit.row, hit.i, paint.erase ? 0 : hit.row.tall ? pitch(hit.el, e.clientY) : info.beat[hit.row.sound][hit.i] || fresh(hit.row, hit.i), true)
    })
    addEventListener('pointerup', () => (paint = null))
    addEventListener('pointercancel', () => (paint = null))
  }
  function fresh(row, i) {
    if (row.sound !== 'bass' && !row.tall) return 1
    const line = info.beat[row.sound]
    for (let k = 1; k < STEPS; k++) if (line[(i - k + STEPS) % STEPS]) return line[(i - k + STEPS) % STEPS]
    return row.tall ? 4 : 1
  }

  /* ------------------------------------------------- what students can call */
  const SOUNDS = Object.keys(ROWS)
  const EXTRA = { frog: '..x..x....x..x..', goose: '......x.......xx' }
  const quote = (v) => (typeof v === 'string' ? `"${v}"` : String(v))
  const oops = (text) => { throw new Error(text) }

  function sound1(sound, note, v = 1) {
    wake()
    const fire = () => sing(sound, ctx ? ctx.currentTime + 0.005 : 0, v, note, 0.3)
    const asked = performance.now()
    if (ctx && !live()) ctx.resume().then(() => { if (performance.now() - asked < 250) fire() }, () => {})
    else fire()
    perform(sound, note)
  }

  let drumTurn = 0
  let tuneTurn = 0
  const RUN = [4, 5, 6, 8, 6, 5, 3, 4, 6, 7, 8, 5]
  function play(name, note) {
    const key = String(name).toLowerCase()
    let sound = SOUNDS.includes(key) ? key : null
    if (key === 'raccoon') sound = ['boom', 'tick', 'clap', 'tick'][drumTurn++ % 4]
    else if (ANIMALS[key]) sound = ANIMALS[key].sounds[0]
    if (!sound) oops(say(`Den Sound ${quote(name)} kenne ich nicht. Probier "boom", "clap", "tick", "bass" oder "tune".`, `I don't know a sound called ${quote(name)}. Try "boom", "clap", "tick", "bass" or "tune".`))
    let n = Math.round(Number(note))
    if (!n) n = sound === 'tune' ? RUN[tuneTurn++ % RUN.length] : 1
    n = Math.min(8, Math.max(1, n))
    info.played.push(sound)
    sound1(sound, n)
  }

  function readLine(name, text) {
    if (typeof text !== 'string') oops(say(`Die Zeile ${name} braucht Anführungszeichen, so: ${name}: 'x...x...'`, `The ${name} line needs quote marks, like ${name}: 'x...x...'`))
    const chars = [...text.replace(/[\s|]/g, '')]
    if (!chars.length) return Array(STEPS).fill(0)
    return Array.from({ length: STEPS }, (_, i) => {
      const c = chars[i % chars.length]
      if ('.-_0'.includes(c)) return 0
      return Number(c) ? Math.min(8, Number(c)) : name === 'tune' ? 4 : 1
    })
  }
  function setBeat(lines) {
    if (!lines || typeof lines !== 'object') oops(say('setBeat braucht deinen Beat, so: setBeat(beat).', 'setBeat needs your beat, like setBeat(beat).'))
    for (const name in lines) if (!SOUNDS.includes(name)) oops(say(`Den Sound "${name}" kenne ich nicht. Es gibt boom, clap, tick, bass, tune, frog und goose.`, `I don't know a sound called "${name}". Try boom, clap, tick, bass, tune, frog or goose.`))
    for (const s of SOUNDS) info.beat[s] = readLine(s, lines[s] ?? EXTRA[s] ?? '')
    paintGrid()
  }
  function clearBeat() {
    for (const s of SOUNDS) info.beat[s] = Array(STEPS).fill(0)
    paintGrid()
  }
  function setSpeed(bpm) {
    const n = Number(bpm)
    if (!n || n < 0) oops(say(`Das Tempo muss eine Zahl sein, zum Beispiel 104. Bekommen habe ich ${quote(bpm)}.`, `The speed must be a number, like 104. I got ${quote(bpm)}.`))
    info.speed = Math.min(240, Math.max(40, n))
    stage.style.setProperty('--beat', `${60 / info.speed}s`)
    if (ctx) echo.delayTime.value = Math.min(1, (60 / info.speed) * 0.75)
  }
  function onBeat(fn) {
    if (typeof fn !== 'function') oops(say('onBeat braucht eine Funktion, so: onBeat(function () { ... }).', 'onBeat needs a function, like onBeat(function () { ... }).'))
    beatListeners.push(fn)
  }
  function dropTheBeat() {
    info.drops++
    if (playing) {
      drop = drop || {}
      return
    }
    wake()
    const boomNow = () => { if (live()) { crash(ctx.currentTime + 0.01); VOICES.boom(ctx.currentTime + 0.01, 1) } }
    if (ctx && !live()) ctx.resume().then(boomNow, () => {})
    else boomNow()
    bang()
  }
  function cheer() {
    info.cheers++
    wake()
    const yay = () => {
      if (!live()) return
      const t = ctx.currentTime
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.001, t)
      g.gain.exponentialRampToValueAtTime(0.3, t + 0.25)
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.9)
      const f = filter('bandpass', 900, 0.9)
      f.frequency.linearRampToValueAtTime(1500, t + 0.4)
      f.frequency.linearRampToValueAtTime(800, t + 1.8)
      noise(t, 1.95).connect(f).connect(g).connect(bus)
      send(g, 0.5)
      for (let i = 0; i < 9; i++) {
        const at = t + 0.08 + i * 0.09 + Math.random() * 0.06
        const f0 = rnd(420, 900)
        const o = osc(at, 'sawtooth', f0, 0.4, f0 * rnd(1.3, 1.7), 0.18)
        o.connect(filter('bandpass', rnd(900, 1500), 4)).connect(env(at, 0.16, 0.32, 0.04)).connect(pan(rnd(-0.8, 0.8), bus))
      }
    }
    if (ctx && !live()) ctx.resume().then(yay, () => {})
    else yay()
    for (const crowd of document.querySelectorAll('.crowd')) {
      crowd.classList.add('cheering')
      clearTimeout(crowd.__cheer)
      crowd.__cheer = setTimeout(() => crowd.classList.remove('cheering'), 1800)
    }
    const w = stage.clientWidth
    const h = stage.clientHeight
    const heart = svg(24, 22, '<path d="M12 21C2 13 0 8 2 4C5 -1 11 1 12 5C13 1 19 -1 22 4C24 8 22 13 12 21Z"/>', 'style="color:#ff8468"')
    for (let i = 0; i < 12; i++) setTimeout(() => fly(heart, rnd(w * 0.05, w * 0.95), h * 0.88, [{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${rnd(-20, 20)}px,${-h * 0.3}px) scale(1.1)`, opacity: 1, offset: 0.5 }, { transform: `translate(${rnd(-30, 30)}px,${-h * 0.55}px) scale(.8)`, opacity: 0 }], rnd(1000, 1700)), i * 60)
    confetti(24)
  }
  function randomBeat() {
    const line = (chance) => Array.from({ length: STEPS }, (_, i) => Math.random() < chance[i % 4])
    const x = (c) => line(c).map((h) => (h ? 'x' : '.')).join('')
    const notes = (c, list) => line(c).map((h) => (h ? list[Math.floor(Math.random() * list.length)] : '.')).join('')
    return {
      boom: 'x' + x([0.75, 0.08, 0.3, 0.18]).slice(1), clap: `....x..${Math.random() < 0.3 ? 'x' : '.'}....x...`, tick: x([0.9, 0.2, 0.95, 0.3]),
      bass: '1' + notes([0.6, 0.1, 0.45, 0.35], '1114566').slice(1), tune: notes([0.6, 0.12, 0.45, 0.35], '3445566778'),
      frog: x([0.05, 0.1, 0.35, 0.15]), goose: x([0, 0.02, 0.1, 0.12]),
    }
  }

  buildGrid()
  clearBeat()
  setSpeed(104)
  for (const type of ['pointerdown', 'pointerup', 'keydown']) addEventListener(type, wake, true)
  Object.assign(window, { play, setBeat, clearBeat, randomBeat, setSpeed, startBand, stopBand, isPlaying: () => playing, onBeat, dropTheBeat, cheer })
  // Used by our own tests to render the band to a file.
  info.render = async (seconds, bars) => {
    const real = [ctx, bus, music, wet, echo, noiseBuf]
    ctx = new OfflineAudioContext(2, 44100 * seconds, 44100)
    Object.defineProperty(ctx, 'state', { value: 'running' })
    buildDesk(ctx)
    const d = stepTime()
    for (let s = 0; s < bars * STEPS; s++) {
      chord = CHORDS[Math.floor(s / STEPS) % 4]
      for (const sound of soundsOnStage) {
        const note = info.beat[sound][s % STEPS]
        if (note) sing(sound, 0.05 + s * d + (s % 2 ? d * 0.14 : 0), 1, note, gapAfter(sound, s % STEPS) * d)
      }
    }
    const buf = await ctx.startRendering()
    ;[ctx, bus, music, wet, echo, noiseBuf] = real
    return buf
  }
})()
