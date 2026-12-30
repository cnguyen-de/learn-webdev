/*
 * The hidden helpers for Gustav: drawings, sounds, snacks and idle quirks.
 * You never need to read this. Everything you want to change is in your own three files.
 */
;(() => {
  const german = document.documentElement.lang !== 'en'
  const t = (de, en) => (german ? de : en)
  const $ = (s) => document.querySelector(s)
  const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const room = $('.room') ?? document.body
  const pet = $('.pet') ?? document.createElement('div')
  const bubble = $('.bubble')
  const rand = (a, b) => a + Math.random() * (b - a)
  const oneOf = (list) => list[Math.floor(Math.random() * list.length)]
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))

  /* ---------- drawing ---------- */
  const svg = (w, h, inner, extra = '') => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" ${extra}>${inner}</svg>`

  /** An oval with a soft, feathery edge. */
  function fluff(cx, cy, rx, ry, n, out) {
    let d = ''
    const step = (Math.PI * 2) / n
    const at = (a, grow) => `${(cx + (rx + grow) * Math.cos(a)).toFixed(1)} ${(cy + (ry + grow) * Math.sin(a) + grow * 0.35).toFixed(1)}`
    for (let i = 0; i < n; i++) {
      const a = i * step
      const tip = out * (1 + 0.35 * Math.sin(i * 2.4))
      if (!i) d += `M${at(a, 0)}`
      d += `Q${at(a + step * 0.15, tip * 0.9)} ${at(a + step * 0.55, tip)}Q${at(a + step * 0.85, tip * 0.8)} ${at(a + step, 0)}`
    }
    return d + 'Z'
  }

  const INK = '#2b1d33'
  const mirror = (inner) => `<g transform="translate(240 0) scale(-1 1)">${inner}</g>`

  const eye = (side, x) => `
    <clipPath id="eye-${side}"><circle cx="${x}" cy="102" r="34"/></clipPath>
    <circle cx="${x}" cy="102" r="37" fill="var(--fur-deep)"/>
    <g clip-path="url(#eye-${side})">
      <circle cx="${x}" cy="102" r="35" fill="var(--eyes)"/>
      <circle cx="${x}" cy="108" r="31" fill="#fff" opacity=".22"/>
      <g class="g-pupil" style="transform-origin:${x}px 102px">
        <circle class="g-round" cx="${x}" cy="102" r="23" fill="${INK}"/>
        <path class="g-heart" d="M${x} 122c-34-20-24-42-11-41 6 0 10 5 11 9 1-4 5-9 11-9 13-1 23 21-11 41z" fill="#e8415a"/>
        <circle cx="${x - 8}" cy="92" r="8" fill="#fff"/><circle cx="${x + 9}" cy="111" r="3.6" fill="#fff" opacity=".85"/>
      </g>
      <g class="g-low" style="transform-origin:${x}px 102px"><path d="M${x - 44} 112Q${x} 88 ${x + 44} 112V160H${x - 44}Z" fill="var(--lid)" stroke="var(--fur-deep)" stroke-width="4"/></g>
      <g class="g-up g-up-${side}" style="transform-origin:${x}px 102px"><path d="M${x - 48} 0H${x + 48}V108Q${x} 128 ${x - 48} 108Z" fill="var(--lid)" stroke="var(--fur-deep)" stroke-width="5"/></g>
      <path class="g-shut" d="M${x - 48} 108Q${x} 128 ${x + 48} 108V160H${x - 48}Z" fill="var(--lid)"/><path class="g-shut" d="M${x - 27} 113Q${x} 123 ${x + 27} 113" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <g class="g-joy"><circle cx="${x}" cy="102" r="36" fill="var(--lid)"/><path d="M${x - 21} 110Q${x} 80 ${x + 21} 110" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/></g>
    </g>`

  const headPath = fluff(120, 102, 96, 68, 30, 7)
  const bodyPath = fluff(120, 178, 72, 58, 24, 7)
  const mark = (x, y) => `<path d="M${x - 7} ${y}q7 10 14 0" />`

  const parts = {
    feet: () => [92, 148].map((x) => `<g fill="var(--beak)" stroke="var(--beak-dark)" stroke-width="2.5" stroke-linejoin="round"><path d="M${x} 226c-6 0-8 6-10 10-6 0-10 3-10 7s5 6 9 4c2 3 8 4 11 1 3 3 9 2 11-1 4 2 9 0 9-4s-4-7-10-7c-2-4-4-10-10-10z"/></g>`).join(''),
    body: () => `
      <clipPath id="body-shape"><path d="${bodyPath}"/></clipPath>
      <path d="${bodyPath}" fill="var(--fur)"/>
      <g clip-path="url(#body-shape)"><path d="M200 120C196 200 150 236 70 236L70 260H220V120Z" fill="var(--fur-dark)" opacity=".75"/></g>
      <path d="${fluff(118, 188, 47, 43, 20, 5)}" fill="var(--belly)"/>
      <g fill="none" stroke="var(--fur)" stroke-width="4" stroke-linecap="round" opacity=".55">${[[100, 180], [120, 180], [140, 180], [90, 196], [110, 196], [130, 196], [148, 196], [102, 212], [121, 212], [139, 212]].map(([x, y]) => mark(x, y)).join('')}</g>`,
    wing: () => `
      <path d="M62 128C30 134 10 172 18 208c2 9 10 9 14 2 0 11 11 13 15 3 3 9 13 8 15-3 14-20 20-60 0-82z" fill="var(--fur-dark)"/>
      <path d="M59 134C36 140 20 170 23 196 34 170 46 152 66 146 66 140 63 135 59 134z" fill="var(--fur)"/>
      <path d="M34 206c0-10 3-18 7-25M48 208c0-9 2-17 6-25" stroke="var(--fur-deep)" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`,
    head: () => {
      const ear = `<path d="M36 76C20 50 14 24 18 4c22 4 52 18 70 40z" fill="var(--fur)"/><path d="M42 62C32 44 27 30 27 17c14 5 28 14 38 26z" fill="var(--fur-dark)"/>`
      const brow = `<path d="M117 90C104 62 76 44 28 40c14 5 22 9 28 15-6-1-11-1-17 0 30 6 58 18 78 42z" fill="var(--fur-light)"/>`
      return `
      <g class="g-ear-l">${ear}</g><g class="g-ear-r">${mirror(ear)}</g>
      <clipPath id="head-shape"><path d="${headPath}"/></clipPath>
      <path d="${headPath}" fill="var(--fur)"/>
      <path d="M104 38c0-10 4-17 9-22 1 7 3 11 5 15 2-6 6-11 11-13 0 7 2 12 6 20z" fill="var(--fur)"/>
      <g clip-path="url(#head-shape)">
        <path d="M226 60C230 130 176 168 60 164L70 190H240V60Z" fill="var(--fur-dark)" opacity=".7"/>
        <ellipse cx="66" cy="46" rx="44" ry="15" transform="rotate(-24 66 46)" fill="var(--fur-light)" opacity=".5"/>
      </g>
      <g class="g-face">
        <path d="${fluff(79, 105, 45, 45, 20, 5)}" fill="var(--belly)"/><path d="${fluff(161, 105, 45, 45, 20, 5)}" fill="var(--belly)"/>
        <g class="g-cheeks" fill="#ff6f61"><ellipse cx="50" cy="141" rx="13" ry="7.5"/><ellipse cx="190" cy="141" rx="13" ry="7.5"/></g>
        ${eye('l', 79)}${eye('r', 161)}
        <path class="g-tear" d="M50 138c-8 11-9 18 0 19s9-8 0-19z" fill="#8fdcf2" stroke="#4aa7c9" stroke-width="2"/>
        <g class="g-brow-l">${brow}</g><g class="g-brow-r">${mirror(brow)}</g>
        <g class="g-beak">
          <g class="g-beak-low"><path d="M107 124c0 18 7 27 13 27s13-9 13-27z" fill="#8c2f39"/><path d="M109 138c2 11 7 16 11 16s9-5 11-16c-7 5-15 5-22 0z" fill="var(--beak-dark)"/></g>
          <path d="M120 105c-13 0-18 10-15 21 3 10 11 17 15 20 4-3 12-10 15-20 3-11-2-21-15-21z" fill="var(--beak)"/>
          <path d="M112 113c3-3 7-4 10-3" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".65"/>
        </g>
      </g>`
    },
  }

  const snacks = {
    cookie: '<circle cx="32" cy="32" r="26" fill="#d9924a"/><path d="M56 22a26 26 0 0 1-42 29c20 6 40-6 42-29z" fill="#b8702f"/><g fill="#5a2f22"><circle cx="24" cy="22" r="5"/><circle cx="41" cy="27" r="4.5"/><circle cx="21" cy="39" r="4.5"/><circle cx="38" cy="43" r="5"/></g>',
    donut: '<circle cx="32" cy="32" r="26" fill="#d9924a"/><path d="M32 8a23 23 0 0 0-23 24c1 8 6 5 9 10 3 6 9 2 14 6 5 3 9-3 14-5 6-3 9-6 9-13A23 23 0 0 0 32 8z" fill="#f47c8c"/><circle cx="32" cy="30" r="8" fill="#a55f2a"/><g stroke-width="4" stroke-linecap="round"><path d="M18 24l3-4" stroke="#ffe08a"/><path d="M42 17l4 3" stroke="#fff"/><path d="M46 34l1 5" stroke="#7fd6c8"/><path d="M19 36l4 2" stroke="#fff"/></g>',
    pizza: '<path d="M8 16Q32 2 56 16L32 60Z" fill="#ffc94d"/><path d="M6 18Q32 0 58 18l-4 7Q32 10 10 25Z" fill="#c9793a"/><g fill="#d8463c"><circle cx="24" cy="28" r="5"/><circle cx="39" cy="30" r="5"/><circle cx="32" cy="44" r="4.5"/></g>',
    apple: '<path d="M32 20c-6-6-24-4-24 14 0 14 12 26 24 22 12 4 24-8 24-22 0-18-18-20-24-14z" fill="#dd4b3e"/><path d="M56 32c0 16-14 28-30 24 20 0 26-12 26-32 3 2 4 5 4 8z" fill="#b23131"/><path d="M32 20c0-6 2-10 5-13" stroke="#6b3f27" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M36 14c4-8 12-8 16-6-3 7-9 9-16 6z" fill="#6fa84f"/><ellipse cx="20" cy="30" rx="4" ry="7" fill="#fff" opacity=".4"/>',
    strawberry: '<path d="M32 60C18 54 6 36 10 22c6-8 38-8 44 0 4 14-8 32-22 38z" fill="#e2434b"/><path d="M12 20c6-4 8-8 20-8s14 4 20 8c-6 4-10 2-12 0-2 6-6 8-8 10-2-2-6-4-8-10-2 2-6 4-12 0z" fill="#5f9a4a"/><g fill="#ffe08a"><circle cx="22" cy="34" r="2"/><circle cx="42" cy="34" r="2"/><circle cx="32" cy="40" r="2"/><circle cx="27" cy="48" r="2"/><circle cx="38" cy="47" r="2"/></g>',
    fish: '<path d="M44 32L60 18v28z" fill="#4f8fb0"/><path d="M4 32c8-18 32-20 44 0-12 20-36 18-44 0z" fill="#6fb3cf"/><path d="M6 36c10 16 32 14 42-4-8 6-28 12-42 4z" fill="#d5eef2"/><circle cx="16" cy="29" r="3.5" fill="#2b1d33"/><path d="M27 24q5 8 0 16" stroke="#4f8fb0" stroke-width="3" fill="none"/>',
    carrot: '<path d="M16 22c8-8 18-2 20 6L56 58C38 52 18 42 16 22z" fill="#f08a34"/><path d="M24 36l8-4M34 46l7-4" stroke="#c9641f" stroke-width="3" stroke-linecap="round"/><path d="M20 24C8 20 6 10 8 6c6 0 10 6 12 10 0-6 4-12 10-12 2 8-4 16-10 20z" fill="#6fa84f"/>',
    sushi: '<rect x="8" y="26" width="48" height="28" rx="12" fill="#fffaf0"/><path d="M4 28c4-16 50-18 56 0-4 12-50 12-56 0z" fill="#f58a5e"/><path d="M16 20q6 6 4 14M30 17q6 8 4 17M44 19q5 7 3 14" stroke="#ffd0b5" stroke-width="4" fill="none" stroke-linecap="round"/>',
  }

  const things = {
    window: () => svg(180, 180, `
      <clipPath id="porthole"><circle cx="90" cy="90" r="70"/></clipPath>
      <circle cx="90" cy="94" r="86" fill="var(--wall-deep)" opacity=".5"/>
      <circle cx="90" cy="90" r="84" fill="#8a4a32"/><circle cx="88" cy="87" r="81" fill="#a9603c"/>
      <g clip-path="url(#porthole)">
        <circle cx="90" cy="90" r="72" fill="var(--sky)"/>
        <circle cx="122" cy="66" r="19" fill="#fff6d8"/>
        <g class="g-stars" fill="#fff6d8"><circle cx="48" cy="50" r="2.5"/><circle cx="74" cy="34" r="2"/><circle cx="92" cy="60" r="2.5"/><circle cx="60" cy="78" r="1.8"/><circle cx="146" cy="96" r="2"/><circle cx="104" cy="28" r="1.8"/></g>
        <g class="g-far"><path d="M0 120q24-26 48-8 20-28 50-6 24-22 48 0 18-10 40 6v80H0z" fill="var(--hill)" /></g>
        <g class="g-near" fill="var(--hill-dark)"><path d="M8 180l22-74 22 74zM40 180l16-52 16 52zM122 180l24-84 24 84zM98 180l14-44 14 44z"/><path d="M0 154q90-22 180 0v40H0z"/></g>
      </g>
      <path d="M90 20v140M20 90h140" stroke="#a9603c" stroke-width="8"/>
      <circle cx="90" cy="90" r="70" fill="none" stroke="#743a29" stroke-width="5"/>
      <path d="M22 76A70 70 0 0 1 66 24" stroke="#d08a58" stroke-width="5" fill="none" stroke-linecap="round"/>`),
    portrait: () => svg(130, 150, `
      <rect x="6" y="10" width="118" height="138" rx="12" fill="var(--wall-deep)" opacity=".5"/>
      <rect x="4" y="4" width="118" height="138" rx="12" fill="#e8a92e"/><rect x="4" y="4" width="112" height="132" rx="11" fill="#ffcf5a"/><rect x="16" y="16" width="94" height="114" rx="5" fill="#2f7f86"/>
      <clipPath id="canvas"><rect x="16" y="16" width="94" height="114" rx="5"/></clipPath>
      <g clip-path="url(#canvas)"><circle cx="63" cy="66" r="42" fill="#4a9c9b"/>
      <path d="M22 136C22 104 36 92 60 92s44 12 46 44z" fill="#6b3b2a"/><path d="M38 104c-6-40 2-66 28-66 20 0 30 14 28 30-4 16-12 18-12 34-10 12-34 12-44 2z" fill="#fffaf0"/><path d="M38 104c6 4 10-2 14 5 4-6 8 0 12 4 4-8 10-2 18-9l-2 12H40z" fill="#fffaf0"/>
      <path d="M78 58c18-4 28 4 24 24-4-8-14-8-26-8z" fill="#ff9a3c"/><path d="M58 50l24 7-3 5-22-5z" fill="#6b3b2a"/><circle cx="70" cy="64" r="4.5" fill="#2b1d33"/></g>
      <rect x="40" y="130" width="46" height="13" rx="4" fill="#fff0d2"/><path d="M47 137h32" stroke="#7c4030" stroke-width="3" stroke-linecap="round"/>`),
    lamp: () => svg(130, 270, `
      <radialGradient id="glow"><stop offset=".2" stop-color="#ffe3a0"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient>
      <circle class="g-glow" cx="65" cy="66" r="120" fill="url(#glow)"/>
      <path d="M65 100V250" stroke="#7c4030" stroke-width="8" stroke-linecap="round"/><ellipse cx="65" cy="254" rx="34" ry="10" fill="#7c4030"/><ellipse cx="62" cy="251" rx="31" ry="7" fill="#9d583c"/>
      <ellipse cx="65" cy="106" rx="16" ry="9" fill="#fff3c9"/>
      <path d="M42 24h46l28 78q-51 16-102 0z" fill="#e2574c"/><path d="M74 24h14l28 78q-14 5-28 7z" fill="#c23f42"/><path d="M46 32l-20 62" stroke="#ff9384" stroke-width="6" stroke-linecap="round"/>
      <path d="M88 108v26" stroke="#7c4030" stroke-width="2.5"/><circle cx="88" cy="137" r="5" fill="#ffc94d"/>`),
    plant: () => svg(150, 190, `
      <g class="g-sway"><g fill="none" stroke="#3f6f45" stroke-width="5" stroke-linecap="round"><path d="M75 130C74 90 60 66 36 50M75 130C78 86 90 58 116 44M75 130C76 90 76 60 76 34M75 130C70 108 50 98 28 100M76 130c4-20 22-32 46-30"/></g>
      <path d="M44 62C14 64 4 40 8 22c22 0 40 14 36 40zM106 56c-2-28 18-42 38-40 4 22-10 42-38 40zM76 44C56 28 62 8 76 0c14 8 20 28 0 44z" fill="#5d9a55"/>
      <path d="M36 106C14 116 2 104 0 92c14-8 32-6 36 14zM114 106c4-20 20-26 36-16-4 16-16 24-36 16z" fill="#4a8450"/>
      <path d="M44 62C32 46 20 34 8 22M106 56C118 42 130 28 144 16M76 44V6" stroke="#8fc077" stroke-width="3" fill="none"/></g>
      <path d="M36 124h78l-10 58q-29 10-58 0z" fill="#f4e3c1"/><path d="M92 124h22l-10 58q-8 3-16 4z" fill="#d9bf95"/><path d="M40 146h71l-2 13H42z" fill="#e2574c"/><rect x="30" y="116" width="90" height="16" rx="8" fill="#fff3d8"/>`),
    cactus: () => svg(130, 180, `
      <path d="M50 124V50c0-24 32-24 32 0v74z" fill="#5d9a55"/><path d="M70 34c8 2 12 8 12 16v74H70z" fill="#41784a"/>
      <path d="M52 98H34c-14 0-16-10-16-28 0-12 16-12 16 0v12h18zM80 88h14V70c0-12 16-12 16 0 0 22-4 34-16 34H80z" fill="#4f8b50"/>
      <path d="M60 46v66M72 46v66" stroke="#a9d48b" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>
      <g fill="#f47c8c"><circle cx="58" cy="26" r="8"/><circle cx="74" cy="26" r="8"/><circle cx="66" cy="16" r="8"/></g><circle cx="66" cy="23" r="5" fill="#ffc94d"/>
      <path d="M34 122h64l-8 50q-24 8-48 0z" fill="#e2824a"/><rect x="28" y="114" width="76" height="15" rx="7" fill="#f2a065"/>`),
    guitar: () => svg(120, 230, `
      <g transform="rotate(8 60 115)"><rect x="53" y="20" width="14" height="110" fill="#6b3b2a"/><rect x="48" y="6" width="24" height="26" rx="6" fill="#8a4a32"/>
      <path d="M60 100c-26 0-30 18-24 32 4 10-18 16-18 44 0 30 24 42 42 42s42-12 42-42c0-28-22-34-18-44 6-14 2-32-24-32z" fill="#f0a03c"/><path d="M84 132c-4 10 18 16 18 44 0 30-24 42-42 42-6 0-12-1-18-4 40 0 48-30 40-54-3-10-4-20 2-28z" fill="#cf7a27"/>
      <circle cx="60" cy="152" r="14" fill="#4b2620"/><rect x="42" y="184" width="36" height="8" rx="4" fill="#6b3b2a"/><path d="M56 14V186M60 14V186M64 14V186" stroke="#fff3d8" stroke-width="1.4"/></g>`),
    books: () => svg(150, 120, `
      <rect x="14" y="88" width="122" height="26" rx="5" fill="#2f7f86"/><rect x="104" y="92" width="28" height="18" fill="#fff3d8"/><rect x="6" y="62" width="112" height="26" rx="5" fill="#e2574c"/><rect x="88" y="66" width="26" height="18" fill="#fff3d8"/><rect x="24" y="38" width="104" height="24" rx="5" fill="#ffc94d"/><rect x="98" y="42" width="26" height="16" fill="#fff3d8"/>
      <path d="M44 14h34v18q-3 8-17 8t-17-8z" fill="#fffaf0"/><path d="M78 18q12 0 8 9-3 5-9 4" stroke="#fffaf0" stroke-width="5" fill="none"/><path d="M54 8q-4-4 0-8M66 8q-4-4 0-8" stroke="#fffaf0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`),
    balloon: () => svg(100, 210, `
      <g class="g-float"><path d="M50 118C36 150 66 170 48 208" stroke="#fff3d8" stroke-width="2.5" fill="none"/><path d="M50 4C20 4 6 28 8 54c2 28 24 50 42 56 18-6 40-28 42-56C94 28 80 4 50 4z" fill="#e8574f"/><path d="M88 34c10 40-20 66-46 72 4 3 6 4 8 4 18-6 40-28 42-56 1-7 0-14-4-20z" fill="#c23f42"/><path d="M43 118l7-10 7 10z" fill="#c23f42"/><ellipse cx="30" cy="34" rx="8" ry="14" transform="rotate(24 30 34)" fill="#fff" opacity=".5"/></g>`),
    trophy: () => svg(120, 140, `
      <path d="M30 26H10c0 30 12 42 28 42M90 26h20c0 30-12 42-28 42" stroke="#e8a92e" stroke-width="8" fill="none"/><path d="M26 12h68c0 44-8 70-34 72C34 82 26 56 26 12z" fill="#ffc94d"/><path d="M80 12h14c0 44-8 70-34 72 16-10 22-36 20-72z" fill="#e8a92e"/><path d="M60 26l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff3d8"/><rect x="53" y="82" width="14" height="22" fill="#e8a92e"/><rect x="32" y="102" width="56" height="30" rx="6" fill="#7c4030"/>`),
    radio: () => svg(160, 120, `
      <path d="M40 30L96 2" stroke="#7c4030" stroke-width="4" stroke-linecap="round"/><rect x="8" y="28" width="144" height="84" rx="16" fill="#2f7f86"/><rect x="8" y="94" width="144" height="18" rx="9" fill="#1f5f68"/><circle cx="50" cy="68" r="28" fill="#fff3d8"/><circle cx="50" cy="68" r="17" fill="#e2574c"/><circle cx="50" cy="68" r="6" fill="#7c2630"/><rect x="90" y="46" width="48" height="16" rx="5" fill="#fff3d8"/><path d="M112 46v16" stroke="#e2574c" stroke-width="3"/><circle cx="100" cy="82" r="8" fill="#ffc94d"/><circle cx="127" cy="82" r="8" fill="#ffc94d"/>`),
    skateboard: () => svg(170, 70, `
      <circle cx="44" cy="54" r="12" fill="#fff3d8"/><circle cx="126" cy="54" r="12" fill="#fff3d8"/><circle cx="44" cy="54" r="5" fill="#e2574c"/><circle cx="126" cy="54" r="5" fill="#e2574c"/><path d="M6 20q8 18 28 18h102q20 0 28-18" stroke="#2f7f86" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M8 18q8 14 26 14h102" stroke="#7fc6bd" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  }
  const mysteryBox = () => svg(130, 120, `<path d="M12 40h106v72q-53 8-106 0z" fill="#d9a05f"/><path d="M84 40h34v72q-16 3-34 4z" fill="#b97f42"/><path d="M2 26L22 42h88l18-16-20-12H22z" fill="#e8b979"/><path d="M22 42h88l-10-14H32z" fill="#8f5c30"/><text x="60" y="98" text-anchor="middle" font-size="52" font-weight="800" fill="#6b3b2a">?</text>`)

  const hats = {
    crown: '<path d="M14 84L6 26l28 22L60 8l26 40 28-22-8 58q-46 12-92 0z" fill="#ffc94d"/><path d="M86 48l28-22-8 58q-12 3-24 4z" fill="#e8a02e"/><path d="M13 74q47 12 94 0l-1 12q-46 12-92 0z" fill="#e2574c"/><circle cx="6" cy="24" r="6" fill="#fff3d8"/><circle cx="60" cy="8" r="7" fill="#fff3d8"/><circle cx="114" cy="24" r="6" fill="#fff3d8"/><circle cx="60" cy="56" r="8" fill="#2f9a94"/><circle cx="34" cy="62" r="5" fill="#fff3d8"/><circle cx="86" cy="62" r="5" fill="#fff3d8"/>',
    wizard: '<path d="M26 76C36 48 44 20 72 0c4 8 18 8 26 18-14-2-18 4-16 12 4 18 10 32 14 46z" fill="#2f4f8f"/><path d="M82 30c4 18 10 32 14 46H74c6-20 2-40 8-46z" fill="#22396b"/><ellipse cx="60" cy="78" rx="58" ry="11" fill="#3a61ab"/><path d="M29 68q32 10 64 0l3 10q-35 9-70 0z" fill="#ffc94d"/><path d="M56 34l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#ffe08a"/><circle cx="74" cy="54" r="3" fill="#ffe08a"/>',
    party: '<path d="M60 6L24 82q36 12 72 0z" fill="#ff7a6b"/><path d="M60 6l36 76q-10 4-20 5z" fill="#d9524e"/><path d="M50 27l22 6M40 49l46 8M31 68l58 9" stroke="#ffe08a" stroke-width="7"/><circle cx="60" cy="8" r="10" fill="#fff3d8"/>',
    beanie: '<path d="M16 72C14 26 40 14 60 14s46 12 44 58z" fill="#e8a02e"/><path d="M84 22c14 8 21 24 20 50H84c4-20 4-36 0-50z" fill="#c98020"/><path d="M42 20q-8 22-6 48M60 16v52M78 20q8 22 6 48" stroke="#c98020" stroke-width="4" fill="none"/><rect x="8" y="64" width="104" height="22" rx="11" fill="#fff3d8"/><circle cx="60" cy="12" r="12" fill="#fff3d8"/>',
    cowboy: '<path d="M0 62c14 26 106 26 120 0-10 8-22 8-30 6C88 30 82 10 72 14c-6 2-18 2-24 0C38 10 32 30 30 68 22 70 10 70 0 62z" fill="#a9683c"/><path d="M90 68C88 30 82 10 72 14c6 16 8 38 4 58z" fill="#844b2b"/><path d="M31 56q29 10 58 0l1 12q-30 10-60 0z" fill="#e2574c"/>',
    propeller: '<path d="M18 80c0-40 22-54 42-54s42 14 42 54q-42 12-84 0z" fill="#e2574c"/><path d="M42 31c-8 12-10 30-10 53 18 3 38 3 56 0 0-23-2-41-10-53-10-6-26-6-36 0z" fill="#ffc94d"/><path d="M52 27c-4 16-4 36-3 59h22c1-23 1-43-3-59z" fill="#2f9a94"/><path d="M12 78q48 14 96 0 8 10-4 12-44 8-88 0-12-2-4-12z" fill="#b93b3f"/><rect x="57" y="12" width="6" height="16" fill="#7c4030"/><g class="g-prop"><ellipse cx="38" cy="11" rx="22" ry="6" fill="#fff3d8"/><ellipse cx="82" cy="11" rx="22" ry="6" fill="#7fc6bd"/></g><circle cx="60" cy="11" r="5" fill="#ffc94d"/>',
  }

  const empty = (el) => !el.textContent.trim() && !el.querySelector('svg, img')
  const known = (el, set) => [...el.classList].find((c) => Object.hasOwn(set, c))

  function draw(el) {
    if (!(el instanceof HTMLElement)) return
    if (el.matches('.thing') && empty(el)) {
      const name = known(el, things)
      const snack = known(el, snacks)
      el.innerHTML = name ? things[name]() : snack ? svg(64, 64, snacks[snack]) : mysteryBox()
    } else if (el.matches('.hat') && empty(el)) {
      const name = known(el, hats)
      el.innerHTML = name ? svg(120, 92, hats[name]) : mysteryBox()
    } else if (el.closest('.pet')) {
      const name = known(el, parts)
      if (!name || el.querySelector(':scope > svg')) return
      const art = parts[name]()
      el.insertAdjacentHTML('afterbegin', svg(240, 250, name === 'wing' && el.classList.contains('right') ? mirror(art) : art))
    }
  }
  const drawAll = (root) => [root, ...root.querySelectorAll('*')].forEach(draw)

  /* ---------- the tree house ---------- */
  function addLayer(name, html = '', where = 'prepend') {
    const el = document.createElement('div')
    el.className = name
    el.innerHTML = html
    el.setAttribute('aria-hidden', 'true')
    room[where](el)
    return el
  }
  const rings = [40, 78, 122, 172, 230, 296, 370, 450].map((r, i) => `<path d="${fluff(520, 150, r, r * 0.86, 9 + i, 5)}"/>`).join('')
  const planks = [-60, -20, 14, 44, 72, 100, 130, 164, 202].map((x) => `<path d="M${100 + (x - 72) * 0.72 - 28} 0L${100 + (x - 72) * 1.9 - 28} 60"/>`).join('')
  const bulbs = Array.from({ length: 15 }, (_, i) => {
    const x = 25 + i * 46.5
    const y = 14 + Math.sin(((x % 232) / 232) * Math.PI) * 24
    return `<g class="g-bulb" style="--i:${i}"><circle class="g-halo" cx="${x}" cy="${y + 11}" r="24" fill="url(#bulb-glow)"/><rect x="${x - 3}" y="${y - 2}" width="6" height="7" rx="2" fill="#6b3b2a"/><circle cx="${x}" cy="${y + 11}" r="6.5" fill="${['#ffe08a', '#ff8f7d', '#8fd6c8'][i % 3]}"/></g>`
  }).join('')
  addLayer(
    'g-back',
    `${svg(700, 440, `<g fill="none" stroke="var(--wall-dark)" stroke-width="5" opacity=".5">${rings}</g>`, 'class="g-rings" preserveAspectRatio="xMidYMin slice"')}
     <div class="g-floor">${svg(144, 60, `<g stroke="var(--floor-dark)" stroke-width="2" vector-effect="non-scaling-stroke">${planks}</g>`, 'preserveAspectRatio="none"')}</div>
     <div class="g-rug"></div>
     <div class="g-shadow"></div>`,
  )
  addLayer('g-lights', svg(700, 60, `<path d="M-1 14Q115 62 231 14Q347 62 463 14Q579 62 700 14" fill="none" stroke="#7c4030" stroke-width="2.5"/><radialGradient id="bulb-glow"><stop offset=".1" stop-color="#ffe3a0"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient>${bulbs}`, 'preserveAspectRatio="xMidYMin slice"'))
  addLayer('g-dark', '', 'append')
  addLayer('g-motes', Array.from({ length: 9 }, (_, i) => `<i style="--i:${i};left:${(i * 37 + 9) % 96}%;top:${20 + ((i * 29) % 58)}%"></i>`).join(''), 'append')
  const shadow = $('.g-shadow')

  drawAll(document.body)
  new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && !n.closest('svg') && drawAll(n)))).observe(document.body, { childList: true, subtree: true })

  function layout() {
    const lamp = $('.lamp')
    const r = lamp?.getBoundingClientRect()
    room.style.setProperty('--lamp-x', r ? `${r.left + r.width / 2}px` : '50%')
    room.style.setProperty('--lamp-y', r ? `${r.top + r.height * 0.3}px` : '40%')
    room.classList.toggle('g-no-lamp', !lamp)
    shadow.style.left = `${pet.offsetLeft + pet.offsetWidth / 2}px`
    shadow.style.top = `${pet.offsetTop + pet.offsetHeight * 0.975}px`
    shadow.style.width = `${pet.offsetWidth * 0.74}px`
    const rug = $('.g-rug')
    rug.style.top = shadow.style.top
    rug.style.width = `${pet.offsetWidth * 1.55}px`
  }
  new ResizeObserver(layout).observe(pet)
  addEventListener('resize', layout)
  addEventListener('load', layout)
  // The studio swaps style.css while the page keeps running.
  new MutationObserver(layout).observe(document.head, { childList: true, characterData: true, subtree: true })
  layout()

  /* ---------- sound ---------- */
  let audio
  function tone({ f = 440, to = f, at = 0, len = 0.15, vol = 0.1, type = 'sine', noise = 0 }) {
    // Browsers only allow sound after the first tap or key press.
    if (!navigator.userActivation?.hasBeenActive) return
    try {
      audio ??= new AudioContext()
      if (audio.state === 'suspended') audio.resume()
      const start = audio.currentTime + at
      const gain = audio.createGain()
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(vol, start + Math.min(0.03, len / 3))
      gain.gain.exponentialRampToValueAtTime(0.0001, start + len)
      gain.connect(audio.destination)
      if (noise) {
        const buffer = audio.createBuffer(1, audio.sampleRate * len, audio.sampleRate)
        const data = buffer.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
        const src = audio.createBufferSource()
        const filter = audio.createBiquadFilter()
        src.buffer = buffer
        filter.type = 'bandpass'
        filter.Q.value = noise
        filter.frequency.setValueAtTime(f, start)
        filter.frequency.exponentialRampToValueAtTime(to, start + len)
        src.connect(filter).connect(gain)
        src.start(start)
      } else {
        const osc = audio.createOscillator()
        osc.type = type
        osc.frequency.setValueAtTime(f, start)
        osc.frequency.exponentialRampToValueAtTime(to, start + len)
        osc.connect(gain)
        osc.start(start)
        osc.stop(start + len + 0.02)
      }
    } catch {
      /* no sound is fine */
    }
  }
  const sounds = {
    hoot: () => { tone({ f: 380, to: 440, len: 0.16, vol: 0.13 }); tone({ f: 430, to: 310, at: 0.2, len: 0.42, vol: 0.15 }) },
    pop: () => tone({ f: 320, to: 760, len: 0.07, vol: 0.09 }),
    munch: () => { tone({ f: 1400, to: 700, len: 0.09, vol: 0.22, noise: 1.5 }); tone({ f: 180, to: 120, len: 0.07, vol: 0.08 }) },
    boing: () => { tone({ f: 170, to: 520, len: 0.22, vol: 0.12, type: 'triangle' }); tone({ f: 520, to: 210, at: 0.2, len: 0.3, vol: 0.07, type: 'triangle' }) },
    giggle: () => [0, 1, 2, 3, 4].forEach((i) => tone({ f: 560 + (i % 2) * 130, to: 700 + (i % 2) * 130, at: i * 0.08, len: 0.08, vol: 0.08 })),
    honk: () => { tone({ f: 250, to: 235, len: 0.13, vol: 0.05, type: 'square' }); tone({ f: 330, to: 300, at: 0.15, len: 0.16, vol: 0.05, type: 'square' }) },
    snore: () => { tone({ f: 160, to: 260, len: 0.9, vol: 0.07, noise: 3 }); tone({ f: 500, to: 330, at: 1.1, len: 0.6, vol: 0.02 }) },
    purr: () => [0, 1, 2, 3, 4, 5].forEach((i) => tone({ f: 210, to: 250, at: i * 0.07, len: 0.07, vol: 0.07, type: 'triangle' })),
    yawn: () => tone({ f: 520, to: 230, len: 0.9, vol: 0.07 }),
    magic: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ f, at: i * 0.07, len: 0.28, vol: 0.06, type: 'triangle' })),
    whoosh: () => tone({ f: 400, to: 2200, len: 0.4, vol: 0.13, noise: 1.2 }),
    grumble: () => { tone({ f: 120, to: 90, len: 0.25, vol: 0.11, type: 'sawtooth' }); tone({ f: 130, to: 80, at: 0.24, len: 0.3, vol: 0.09, type: 'sawtooth' }) },
  }

  /* ---------- little particles ---------- */
  const bits = {
    heart: svg(24, 24, '<path d="M12 21C-4 11 2 1 8 3c2 1 4 3 4 5 0-2 2-4 4-5 6-2 12 8-4 18z" fill="#e8415a"/>'),
    crumb: svg(24, 24, '<circle cx="12" cy="12" r="6" fill="#c07a3a"/>'),
    feather: svg(24, 24, '<path d="M4 20C2 8 10 2 21 3c0 11-6 16-15 14z" fill="var(--fur-light)"/><path d="M3 22L15 9" stroke="var(--fur-deep)" stroke-width="1.6"/>'),
    star: svg(24, 24, '<path d="M12 1l3 8 8 1-6 6 2 8-7-5-7 5 2-8-6-6 8-1z" fill="#ffc94d"/>'),
    dust: svg(24, 24, '<circle cx="12" cy="12" r="9" fill="#fff3d8" opacity=".7"/>'),
    zzz: svg(24, 24, '<path d="M5 5h13L6 19h13" fill="none" stroke="#fff3d8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'),
  }
  function spray(kind, x, y, n = 6, { spread = 70, up = 60, size = 22, ms = 900 } = {}) {
    if (calmMotion) n = Math.min(n, 1)
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div')
      el.className = 'g-bit'
      el.innerHTML = bits[kind]
      const s = size * rand(0.7, 1.2)
      el.style.cssText = `left:${x}px;top:${y}px;width:${s}px;--fur:${getComputedStyle(pet).getPropertyValue('--fur')}`
      room.append(el)
      const dx = rand(-spread, spread)
      const dy = -rand(up * 0.5, up * 1.3)
      const falls = kind === 'crumb' || kind === 'dust' ? up * 1.3 : 0
      el.animate(
        [
          { transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx * 0.7}px), calc(-50% + ${dy}px)) scale(1) rotate(${rand(-30, 30)}deg)`, opacity: 1, offset: 0.45 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy * 1.25 + falls}px)) scale(.7) rotate(${rand(-60, 60)}deg)`, opacity: 0 },
        ],
        { duration: ms * rand(0.8, 1.2), easing: 'cubic-bezier(.2,.7,.4,1)', delay: i * 25, fill: 'backwards' },
      ).onfinish = () => el.remove()
    }
  }
  /** A spot on Gustav in page pixels. fx and fy go from 0 to 1. */
  function spot(fx, fy) {
    const r = pet.getBoundingClientRect()
    return { x: r.left + r.width * fx, y: r.top + r.height * fy }
  }

  /* ---------- faces ---------- */
  const faces = ['calm', 'happy', 'sad', 'angry', 'sleepy', 'surprised', 'love']
  const isAsleep = () => pet.classList.contains('asleep')
  let shortFace = ''
  let shortTimer
  function showFace() {
    const look = shortFace || (isAsleep() ? 'asleep' : faces.find((f) => f !== 'calm' && pet.classList.contains(f)) || 'calm')
    if (pet.dataset.look !== look) pet.dataset.look = look
  }
  let grumpyUntil = 0
  function flash(name, ms) {
    if (isAsleep() || performance.now() < grumpyUntil) return
    shortFace = name
    showFace()
    clearTimeout(shortTimer)
    shortTimer = setTimeout(() => { shortFace = ''; showFace() }, ms)
  }
  new MutationObserver(() => {
    if (isAsleep()) shortFace = ''
    showFace()
  }).observe(pet, { attributes: true, attributeFilter: ['class'] })
  showFace()

  /** Plays one of the engine's own small moves, then stops it again. */
  const moveTimers = {}
  function move(name, ms) {
    clearTimeout(moveTimers[name])
    pet.removeAttribute(`data-${name}`)
    void pet.offsetWidth
    pet.setAttribute(`data-${name}`, '')
    moveTimers[name] = setTimeout(() => pet.removeAttribute(`data-${name}`), ms)
  }

  /* ---------- eyes ---------- */
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, at: 0 }
  let gaze = null // something more interesting than the pointer
  function look() {
    const head = spot(0.5, 0.41)
    const aim = gaze ?? mouse
    const dx = aim.x - head.x
    const dy = aim.y - head.y
    const far = Math.hypot(dx, dy) || 1
    const pull = Math.min(1, far / 130)
    pet.style.setProperty('--look-x', ((dx / far) * pull).toFixed(3))
    pet.style.setProperty('--look-y', ((dy / far) * pull).toFixed(3))
    room.style.setProperty('--pan', (mouse.x / innerWidth - 0.5).toFixed(3))
  }
  addEventListener('pointermove', (e) => { Object.assign(mouse, { x: e.clientX, y: e.clientY, at: performance.now() }); look() })
  addEventListener('pointerdown', (e) => { Object.assign(mouse, { x: e.clientX, y: e.clientY, at: performance.now() }); look() })
  look()

  ;(async function blinking() {
    while (true) {
      await wait(rand(1800, 5200))
      const twice = Math.random() < 0.3
      for (let i = 0; i < (twice ? 2 : 1); i++) {
        pet.dataset.blink = ''
        await wait(120)
        delete pet.dataset.blink
        await wait(140)
      }
    }
  })()

  const quirks = [
    () => move('tilt', 1900),
    () => move('tilt2', 1900),
    () => { move('ruffle', 800); const p = spot(0.5, 0.6); spray('feather', p.x, p.y, 3, { spread: 90, up: 50, ms: 1600 }) },
    () => move('flap', 700),
    async () => { for (const x of [0.1, 0.9, 0.5]) { gaze = { x: innerWidth * x, y: innerHeight * rand(0.2, 0.6) }; look(); await wait(650) } gaze = null; look() },
    () => { move('yawn', 1500); sounds.yawn() },
  ]
  ;(async function idling() {
    await wait(3500)
    while (true) {
      const resting = !isAsleep() && !raining() && !shortFace && performance.now() - mouse.at > 1500
      if (resting && !calmMotion && !document.hidden) oneOf(quirks)()
      await wait(rand(3500, 7000))
    }
  })()

  let snoreCount = 0
  setInterval(() => {
    if (!isAsleep() || document.hidden) return
    const p = spot(0.72, 0.2)
    spray('zzz', p.x, p.y, 1, { spread: 40, up: 70, size: 30, ms: 2600 })
    if (snoreCount++ % 2 === 0) sounds.snore()
  }, 1500)

  /* ---------- poking and stroking ---------- */
  pet.tabIndex = 0
  pet.setAttribute('role', 'button')
  if (!pet.hasAttribute('aria-label')) pet.setAttribute('aria-label', t('Dein Haustier. Drücken zum Anstupsen.', 'Your pet. Press to poke.'))
  pet.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    pet.click()
  })

  let pokes = []
  let peekTimer
  pet.addEventListener('click', (e) => {
    const now = performance.now()
    pokes = [...pokes.filter((p) => now - p < 2600), now]
    const r = pet.getBoundingClientRect()
    const fx = e.clientX ? (e.clientX - r.left) / r.width : 0.5
    const fy = e.clientX ? (e.clientY - r.top) / r.height : 0.2
    const p = { x: r.left + fx * r.width, y: r.top + fy * r.height }
    move('squish', 450)
    if (isAsleep()) {
      pet.dataset.peek = ''
      clearTimeout(peekTimer)
      peekTimer = setTimeout(() => delete pet.dataset.peek, 1100)
      sounds.pop()
    } else if (now < grumpyUntil) {
      sounds.grumble()
      move('ruffle', 800)
    } else if (pokes.length >= 7) {
      pokes = []
      flash('angry', 2200)
      grumpyUntil = now + 2200
      move('ruffle', 800)
      spray('feather', p.x, p.y, 7, { spread: 120, up: 90, ms: 1500 })
      sounds.grumble()
    } else if (Math.hypot(fx - 0.5, fy - 0.5) < 0.09) {
      flash('boop', 1300)
      sounds.honk()
      spray('star', p.x, p.y - 20, 4, { spread: 70, up: 60 })
    } else if (fy > 0.62) {
      flash('joy', 900)
      move('flap', 700)
      sounds.giggle()
      spray('star', p.x, p.y, 3)
    } else {
      flash('surprised', 520)
      sounds.hoot()
      spray('feather', p.x, p.y, 3, { ms: 1300 })
    }
  })

  let rubbed = 0
  let lastRub = null
  pet.addEventListener('pointermove', (e) => {
    const now = performance.now()
    if (lastRub && now - lastRub.at < 250) rubbed += Math.hypot(e.clientX - lastRub.x, e.clientY - lastRub.y)
    else rubbed = 0
    lastRub = { x: e.clientX, y: e.clientY, at: now }
    if (rubbed < 300 || raining()) return
    rubbed = 0
    flash('joy', 1300)
    sounds.purr()
    spray('heart', e.clientX, e.clientY - 14, 3, { up: 80, ms: 1300 })
    pet.dispatchEvent(new CustomEvent('stroke', { bubbles: true }))
  })

  room.addEventListener('pointerdown', (e) => {
    const thing = e.target.closest('.thing')
    if (e.target.closest('button')) sounds.pop()
    if (!thing) return
    sounds.pop()
    thing.animate([{ rotate: '0deg' }, { rotate: '-7deg', scale: 1.06 }, { rotate: '5deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], { duration: 480, easing: 'ease-out' })
  })

  /* ---------- speech bubble ---------- */
  let bubbleTimer
  function speak(aloud) {
    const words = bubble.textContent.trim()
    clearTimeout(bubbleTimer)
    bubble.classList.remove('g-say')
    if (!words) return
    void bubble.offsetWidth
    bubble.classList.add('g-say')
    bubbleTimer = setTimeout(() => bubble.classList.remove('g-say'), 2600 + words.length * 70)
    if (isAsleep()) return
    move('talk', Math.min(1600, 250 + words.length * 40))
    if (aloud) for (let i = 0; i < Math.min(9, words.length / 4); i++) tone({ f: rand(420, 640), to: rand(380, 620), at: 0.1 + i * 0.1, len: 0.08, vol: 0.045 })
  }
  if (bubble) {
    bubble.setAttribute('aria-live', 'polite')
    new MutationObserver(() => speak(true)).observe(bubble, { childList: true, characterData: true, subtree: true })
    speak(false)
  }

  /* ---------- snacks ---------- */
  const list = (set) => (Array.isArray(set) ? set : Object.keys(set)).join(', ')
  function snackArt(name) {
    if (Object.hasOwn(snacks, name)) return svg(64, 64, snacks[name])
    // Emoji and other symbols work too: eat('🥨')
    if (typeof name === 'string' && name.trim() && !/^[\w\s-]+$/.test(name) && name.length < 9) return `<span>${name.replace(/[<&]/g, '')}</span>`
    throw new Error(t(`Den Snack „${name}“ kennt Gustav nicht. Er mag: ${list(snacks)}`, `Gustav doesn't know the snack "${name}". He likes: ${list(snacks)}`))
  }
  function makeSnack(art, cls) {
    const el = document.createElement('div')
    el.className = cls
    el.innerHTML = art
    room.append(el)
    return el
  }
  let pressed = null
  room.addEventListener('click', (e) => (pressed = e.target.closest('button')), true)

  function bite(x, y) {
    move('munch', 420)
    sounds.munch()
    spray('crumb', x, y, 5, { spread: 50, up: 26, size: 16, ms: 650 })
  }

  function eat(name = 'cookie') {
    const el = makeSnack(snackArt(name), 'g-snack')
    const from = pressed?.isConnected ? pressed.getBoundingClientRect() : null
    const start = from ? { x: from.left + from.width / 2, y: from.top } : { x: innerWidth * 0.2, y: innerHeight }
    const mouth = spot(0.5, 0.56)
    const top = Math.min(start.y, mouth.y) - 70
    const pos = (x, y, s, r) => ({ transform: `translate(${x}px, ${y}px) translate(-50%,-50%) scale(${s}) rotate(${r}deg)` })
    pet.dataset.open = ''
    gaze = { x: start.x, y: start.y }
    look()
    const fly = el.animate(
      [
        { ...pos(start.x, start.y, 0.3, 0), easing: 'cubic-bezier(.2,.8,.5,1)' },
        { ...pos((start.x + mouth.x) / 2, top, 1.25, 200), offset: 0.55, easing: 'cubic-bezier(.5,0,.8,.4)' },
        pos(mouth.x, mouth.y, 1, 360),
      ],
      { duration: 620, fill: 'forwards' },
    )
    fly.onfinish = async () => {
      gaze = null
      look()
      delete pet.dataset.open
      for (const s of [0.75, 0.5, 0.22]) {
        bite(mouth.x, mouth.y)
        el.animate([pos(mouth.x, mouth.y, s + 0.1, 360), pos(mouth.x, mouth.y, s, 372)], { duration: 160, fill: 'forwards' })
        await wait(230)
      }
      el.remove()
      flash('joy', 900)
    }
  }

  /* ---------- snack rain ---------- */
  let falling = []
  let toDrop = 0
  let rainName = 'cookie'
  let nextDrop = 0
  let petX = 0
  let goal = 0
  let rainRuns = false
  let lastFrame = 0
  const keys = new Set()
  const raining = () => rainRuns
  addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow')) { keys.add(e.key); if (rainRuns) e.preventDefault() } })
  addEventListener('keyup', (e) => keys.delete(e.key))
  addEventListener('blur', () => keys.clear())

  function snackRain(name = 'cookie', count = 12) {
    snackArt(name) // complains early if the snack is unknown
    if (!Number.isFinite(+count) || +count < 1) throw new Error(t('snackRain braucht eine Anzahl, zum Beispiel snackRain(\'cookie\', 15)', "snackRain needs an amount, for example snackRain('cookie', 15)"))
    rainName = name
    toDrop = Math.min(200, Math.round(+count))
    pet.classList.remove('asleep')
    sounds.whoosh()
    if (rainRuns) return
    rainRuns = true
    room.classList.add('g-raining')
    goal = 0
    lastFrame = performance.now()
    nextDrop = lastFrame + 250
    requestAnimationFrame(rainFrame)
  }

  function rainFrame(now) {
    const dt = Math.min(50, now - lastFrame) / 1000
    lastFrame = now
    const width = room.clientWidth
    const size = pet.offsetWidth
    const reach = Math.max(0, width / 2 - size * 0.36)
    if (toDrop > 0 && now > nextDrop) {
      toDrop--
      nextDrop = now + 520
      const el = makeSnack(snackArt(rainName), 'g-snack falling')
      falling.push({ el, x: width / 2 + rand(-reach, reach), y: -30, v: rand(0.36, 0.46) * room.clientHeight, turn: rand(-160, 160), a: 0 })
    }

    if (keys.has('ArrowLeft')) goal -= 620 * dt
    else if (keys.has('ArrowRight')) goal += 620 * dt
    else if (mouse.at > lastFrame - 80) goal = mouse.x - width / 2
    goal = Math.max(-reach, Math.min(reach, goal))
    const before = petX
    petX += (goal - petX) * Math.min(1, dt * 11)
    const speed = (petX - before) / (dt || 1)
    pet.style.translate = `${petX}px 0`
    if (bubble) {
      const free = Math.max(0, (width - bubble.offsetWidth) / 2 - 12)
      bubble.style.translate = `${Math.max(-free, Math.min(free, petX))}px 0`
    }
    shadow.style.translate = `calc(-50% + ${petX}px) -50%`
    pet.style.rotate = `${Math.max(-9, Math.min(9, speed / 45)) + (Math.abs(speed) > 40 ? Math.sin(now / 45) * 3 : 0)}deg`

    const mouth = { x: width / 2 + petX, y: pet.offsetTop + size * 0.5 }
    const floor = pet.offsetTop + pet.offsetHeight * 0.95
    let nearest = null
    for (const s of falling) {
      s.y += s.v * dt
      s.a += s.turn * dt
      s.el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%,-50%) rotate(${s.a}deg)`
      if (!s.gone && s.y > mouth.y - size * 0.3 && s.y < mouth.y + size * 0.16 && Math.abs(s.x - mouth.x) < size * 0.36) {
        s.gone = true
        s.el.remove()
        bite(s.x, s.y)
        pet.dispatchEvent(new CustomEvent('catch', { bubbles: true }))
      } else if (!s.gone && s.y > floor) {
        s.gone = true
        const el = s.el
        el.classList.remove('falling')
        spray('crumb', s.x, s.y, 4, { size: 14, up: 30 })
        const flat = `translate(${s.x}px, ${s.y}px) translate(-50%,-50%) rotate(${s.a}deg)`
        el.animate([{ transform: `${flat} scale(1.3,.7)` }, { transform: `${flat} scale(1)` }, { transform: flat, opacity: 0 }], { duration: 700 }).onfinish = () => el.remove()
      } else if (!s.gone && s.y < mouth.y && (!nearest || s.y > nearest.y)) nearest = s
    }
    falling = falling.filter((s) => !s.gone)
    gaze = nearest ? { x: nearest.x, y: nearest.y } : null
    look()
    pet.toggleAttribute('data-open', !!nearest && mouth.y - nearest.y < size * 0.8)

    if (falling.length || toDrop) requestAnimationFrame(rainFrame)
    else {
      rainRuns = false
      gaze = null
      petX = 0
      pet.style.transition = shadow.style.transition = 'translate .6s cubic-bezier(.3,1.3,.5,1), rotate .3s'
      pet.style.translate = pet.style.rotate = shadow.style.translate = ''
      if (bubble) bubble.style.translate = ''
      setTimeout(() => (pet.style.transition = shadow.style.transition = ''), 650)
      room.classList.remove('g-raining')
      flash('happy', 1800)
      sounds.magic()
    }
  }

  /* ---------- commands for script.js ---------- */
  const bags = new WeakMap()
  const trickRuns = {}
  Object.assign(window, {
    eat,
    snackRain,
    /** Keeps a number between 0 and 100. */
    limit(number) {
      if (typeof number !== 'number' || Number.isNaN(number)) throw new Error(t('limit() braucht eine Zahl, zum Beispiel limit(food + 10)', 'limit() needs a number, for example limit(food + 10)'))
      return Math.max(0, Math.min(100, number))
    },
    /** Picks a random entry and only repeats once all had their turn. */
    pick(options) {
      if (!Array.isArray(options) || !options.length) throw new Error(t("pick() braucht eine Liste in eckigen Klammern, zum Beispiel ['Hallo', 'Schuhu']", "pick() needs a list in square brackets, for example ['Hello', 'Hoo']"))
      let bag = bags.get(options)
      if (!bag?.length) bags.set(options, (bag = [...options].sort(() => Math.random() - 0.5)))
      return bag.pop()
    },
    face(name) {
      if (!faces.includes(name)) throw new Error(t(`Das Gesicht „${name}“ kann Gustav nicht. Er kann: ${list(faces)}`, `Gustav can't make the face "${name}". He can do: ${list(faces)}`))
      if (name === 'calm' ? !faces.some((f) => pet.classList.contains(f)) : pet.classList.contains(name)) return
      pet.classList.remove(...faces)
      if (name !== 'calm') pet.classList.add(name)
    },
    sound(name) {
      if (!Object.hasOwn(sounds, name)) throw new Error(t(`Das Geräusch „${name}“ gibt es nicht. Es gibt: ${list(sounds)}`, `There is no sound "${name}". You can use: ${list(sounds)}`))
      sounds[name]()
    },
    trick(name) {
      const cls = String(name ?? '').replace(/^\./, '').trim()
      if (!/^[\w-]+$/.test(cls)) throw new Error(t("trick() braucht den Namen eines Tricks, zum Beispiel trick('hop')", "trick() needs the name of a trick, for example trick('hop')"))
      pet.classList.remove(cls)
      void pet.offsetWidth
      pet.classList.add(cls)
      const running = pet.getAnimations({ subtree: true }).filter((a) => a.animationName && !a.animationName.startsWith('g-'))
      if (!running.length) {
        pet.classList.remove(cls)
        throw new Error(t(`Den Trick „${cls}“ kennt Gustav noch nicht. In style.css fehlt .${cls} mit einer animation oder das passende @keyframes.`, `Gustav doesn't know the trick "${cls}" yet. In style.css, .${cls} with an animation or its @keyframes is missing.`))
      }
      sounds.whoosh()
      const run = (trickRuns[cls] = (trickRuns[cls] ?? 0) + 1)
      Promise.race([Promise.allSettled(running.map((a) => a.finished)), wait(5000)]).then(() => {
        if (run !== trickRuns[cls]) return
        pet.classList.remove(cls)
        const p = spot(0.5, 0.95)
        spray('dust', p.x, p.y, 6, { spread: 90, up: 14, size: 18, ms: 500 })
      })
    },
  })
})()
