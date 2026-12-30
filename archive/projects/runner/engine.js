/* The backstage crew of Snack Heist. You never need to read this file. */
;(() => {
  const TICK = 1 / 60
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
  const rand = (lo, hi) => lo + Math.random() * (hi - lo)
  const pick = (list) => list[Math.floor(Math.random() * list.length)]
  const say2 = (de, en) => (document.documentElement.lang === 'en' ? en : de)
  const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

  const need = (selector, example) => {
    const el = document.querySelector(selector)
    if (!el) throw new Error(say2(`Dem Spiel fehlt ${example} in index.html. Setz es wieder ein und starte neu.`, `The game needs ${example} in index.html, but it is gone. Put it back and press run.`))
    return el
  }
  const game = need('#game', '<div id="game">')
  const world = need('#world', '<div id="world">')
  const hero = need('#hero', '<div id="hero">')
  const roof = need('#roof', '<div id="roof">')
  const props = need('#props', '<div id="props" hidden>')

  // ---------------------------------------------------------------- drawings
  const INK = '#22303c'
  const DARK = 'color-mix(in oklab, var(--fur) 28%, #1b2530)'
  const PALE = '#fff3df'

  const spiral = (x, y) =>
    `<path d="M${x} ${y}c2-3 6 0 4 3s-9 2-9-3 7-9 12-5 4 12-2 14" fill="none" stroke="${PALE}" stroke-width="2.4" stroke-linecap="round"/>`

  const HEAD = `
    <path d="M56 40C46 24 47 10 53 8c8-1 18 7 23 17z" fill="var(--fur)"/>
    <path d="M58 33c-5-9-5-16-2-17 5 0 10 5 13 11z" fill="${DARK}"/>
    <path d="M98 24c4-11 13-19 21-18 6 3 5 18-3 31z" fill="var(--fur)"/>
    <path d="M104 26c3-7 8-12 12-11 3 2 2 10-2 17z" fill="${DARK}"/>
    <path d="M88 18c22 0 37 13 40 32 7 3 9 9 3 13 1 5-2 8-7 8-8 11-21 15-36 15s-29-5-37-15c-6 0-8-4-6-8-6-4-5-10 2-13 3-19 19-32 41-32z" fill="var(--fur)"/>
    <path d="M51 71c-6 0-8-4-6-8-6-4-5-10 2-13C50 34 60 23 76 19.500 62 32 58 47 64 62c5 13 17 20 34 23-20 4-38-2-47-14z" fill="#16324a" opacity=".16"/>
    <path d="M94 19c3 8 3 16 1 22h-6c-3-6-3-15 0-23z" fill="${DARK}" opacity=".75"/>
    <path d="M56 47c5-9 17-12 27-6M103 40c8-4 17-1 21 6" fill="none" stroke="${PALE}" stroke-width="7" stroke-linecap="round"/>
    <path d="M47 63c2-14 17-22 32-15 7 3 14 3 19 0 13-6 27 0 30 13-3 11-15 14-24 8-7-4-10-4-16 0-13 9-34 9-41-6z" fill="${DARK}"/>
    <path d="M80 71c1-9 9-14 17-14 9 0 17 5 17 14 0 8-8 13-17 13s-18-5-17-13z" fill="${PALE}"/>
    <path d="M80 71c0-5 3-9 6-11-1 11 5 19 17 23-13 3-24-3-23-12z" fill="#c98d5c" opacity=".28"/>
    <g class="r-eyes">
      <g class="e-open">
        <circle cx="72" cy="57" r="8.500" fill="#fff"/><circle cx="110" cy="56" r="8" fill="#fff"/>
        <g class="r-pupils"><circle cx="74.500" cy="57.500" r="5.200" fill="${INK}"/><circle cx="112" cy="56.500" r="5" fill="${INK}"/>
        <circle cx="76.600" cy="55" r="1.900" fill="#fff"/><circle cx="114" cy="54" r="1.900" fill="#fff"/></g>
      </g>
      <path class="e-happy" d="M64 60c3-8 13-8 16 0M103 59c2-8 12-8 15 0" fill="none" stroke="${PALE}" stroke-width="4" stroke-linecap="round"/>
      <g class="e-dizzy">${spiral(72, 57)}${spiral(110, 56)}</g>
    </g>
    <path d="M91 60c0-4 14-4 14 0 0 4-4 7-7 7s-7-3-7-7z" fill="${INK}"/>
    <ellipse cx="100.500" cy="60" rx="2.600" ry="1.300" fill="#fff" opacity=".7"/>
    <path class="m-smile" d="M98 67v3c-1 5-9 5-11 1M98 70c1 5 9 5 11 0" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/>
    <path class="m-open" d="M89 71c5 2 13 2 18 0 0 7-4 11-9 11s-9-4-9-11z" fill="#8e2f35"/>
    <path class="m-open" d="M93 79c2-3 8-3 10 0-2 3-8 3-10 0z" fill="#ff8d7e"/>`

  const TAIL = 'M66 118C46 130 18 126 13 104c-3-12 2-21 9-25'
  const RACCOON = `<svg viewBox="0 0 150 146" aria-hidden="true"><g class="r-rig">
    <g class="r-tail">
      <path d="${TAIL}" fill="none" stroke="var(--fur)" stroke-width="23" stroke-linecap="round"/>
      <path d="${TAIL}" fill="none" stroke="${DARK}" stroke-width="23.500" stroke-dasharray="0 22 10 11 10 11 10 11 40"/>
      <path d="M22 79l-.1.100" stroke="${DARK}" stroke-width="23.500" stroke-linecap="round"/>
    </g>
    <g class="r-sack"><g class="r-sack-size" >
      <path d="M50 80c4-6 4-9 1-14-20-6-38 6-41 24-3 19 12 32 32 30 20-1 30-15 26-28-2-7-9-10-18-12z" fill="#e8b877"/>
      <path d="M10 90c-3 19 12 32 32 30 14-1 23-8 26-16-14 9-40 8-47-10-4-10-1-19 5-26C17 73 11 81 10 90z" fill="#9c5b3c" opacity=".35"/>
      <path d="M44 86c-2 7-1 12 2 17M54 85c2 5 5 8 8 10" fill="none" stroke="#a5673f" stroke-width="2.500" stroke-linecap="round" opacity=".7"/>
      <path d="M17 97l14-3 3 14-14 3z" fill="#2f8f8b"/><path d="M20 95l1 4M27 93.500l1 4M23 112l-1-4M30 110.500l-1-4" stroke="${PALE}" stroke-width="1.800" stroke-linecap="round"/>
      <path d="M50 81c5-5 12-10 11-17-4-5-12-3-14 2 3 5 4 9 3 15z" fill="#f3cd93"/>
      <path d="M48 81c4-3 8-2 11 1" stroke="#8c4f31" stroke-width="4" stroke-linecap="round" fill="none"/>
    </g></g>
    <g class="r-leg r-leg-b"><path d="M72 118v15" stroke="${DARK}" stroke-width="12" stroke-linecap="round"/><path d="M68 131h10c6 0 9 4 9 9H66c-3-4-2-8 2-9z" fill="${DARK}"/></g>
    <path d="M86 76c17 0 25 15 24 29-1 15-11 22-25 22s-25-7-25-22c0-14 9-29 26-29z" fill="var(--fur)"/>
    <path d="M96 84c10 3 13 13 12 22-1 11-7 17-15 17-9 0-13-8-12-19 0-11 5-22 15-20z" fill="${PALE}"/>
    <path d="M60 105c0-14 9-29 26-29-13 9-17 22-13 35 2 7 6 12 12 16-15 0-25-7-25-22z" fill="#16324a" opacity=".18"/>
    <g class="r-leg r-leg-a"><path d="M92 118v15" stroke="${DARK}" stroke-width="12.500" stroke-linecap="round"/><path d="M88 131h11c7 0 10 4 10 9H86c-3-4-2-8 2-9z" fill="${DARK}"/></g>
    <g class="r-scarf-tails"><path d="M64 86C50 80 42 90 28 84c2 8 8 12 14 11-3 3-7 4-10 4 9 7 26 3 35-5z" fill="var(--scarf)"/><path d="M64 86c-8-3-14-1-20 0 6 4 14 6 22 5z" fill="#5a1220" opacity=".25"/></g>
    <path d="M62 80c12 9 38 10 50 0 4 4 3 10-1 12-14 8-36 8-48 0-4-3-5-9-1-12z" fill="var(--scarf)"/>
    <path d="M62 80c12 9 38 10 50 0 1 1 2 3 2 4-14 9-40 8-53 0 0-2 0-3 1-4z" fill="#5a1220" opacity=".25"/>
    <g class="r-head">${HEAD}</g>
    <g class="r-arm"><path d="M70 98c-9 3-16-3-15-14" fill="none" stroke="var(--fur)" stroke-width="11" stroke-linecap="round"/><path d="M70 98c-9 3-16-3-15-14" fill="none" stroke="#16324a" stroke-width="11" stroke-linecap="round" opacity=".14"/><circle cx="54.500" cy="81" r="7.500" fill="${DARK}"/></g>
    <g class="r-arm-front"><path d="M100 98c5 4 10 4 15 1" fill="none" stroke="var(--fur)" stroke-width="10.500" stroke-linecap="round"/><circle cx="117" cy="98" r="6.800" fill="${DARK}"/></g>
  </g></svg>`

  // Every thing: [width, svg]. The pale outline keeps snacks readable on any sky.
  const sticker = (d, extra = '') => `<path d="${d}" fill="${PALE}" stroke="${PALE}" stroke-width="7" stroke-linejoin="round"/>${extra}`
  const CIRCLE = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`
  const ART = {
    donut: [46, `<svg viewBox="0 0 60 60">${sticker(CIRCLE(30, 30, 24))}
      <path d="${CIRCLE(30, 30, 24)}" fill="#d98e48"/><path d="M30 8c13 0 22 9 22 21 0 5-3 4-4 8s-5 2-8 6-7 1-11 2-6-3-10-4-3-5-7-8-3-4-3-6C9 17 18 8 30 8z" fill="#f2657a"/>
      <path d="M44 15c5 4 7 9 7 14" stroke="#ffb3b5" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="30" cy="29" r="8.500" fill="#b06a33"/><circle cx="30" cy="30.500" r="7.500" fill="${PALE}"/>
      <path d="M17 22l3 3M27 13l4-1M40 19l1 4M15 33l4-1M43 33l-4 2M29 42l-4-1" stroke="#fff6d8" stroke-width="3" stroke-linecap="round"/><path d="M22 16l-2 2M36 14l2 2M46 27h-3M20 38l2 2M37 41l1-3" stroke="#2f8f8b" stroke-width="3" stroke-linecap="round"/></svg>`],
    croissant: [52, `<svg viewBox="0 0 68 54">${sticker('M6 40C4 20 18 6 36 7c17 0 27 13 26 30-1 7-10 8-12 2-3-8-8-12-16-12S22 32 19 40c-2 7-12 7-13 0z')}
      <path d="M6 40C4 20 18 6 36 7c17 0 27 13 26 30-1 7-10 8-12 2-3-8-8-12-16-12S22 32 19 40c-2 7-12 7-13 0z" fill="#e39a3c"/>
      <path d="M36 7c17 0 27 13 26 30-1 3-3 5-5 5 1-16-7-28-25-34z" fill="#f6bd5f"/><path d="M12 24l12 7M22 12l6 15M43 8l-3 19M57 20L46 31" stroke="#a85e22" stroke-width="3.200" stroke-linecap="round"/></svg>`],
    cheese: [50, `<svg viewBox="0 0 64 56">${sticker('M5 32L44 8c10 1 16 9 16 20v18H5z')}
      <path d="M5 32L44 8c10 1 16 9 16 20z" fill="#ffe486"/><path d="M5 31h55v15c0 2-1 3-3 3H8c-2 0-3-1-3-3z" fill="#f7b733"/><path d="M5 31h12v18H8c-2 0-3-1-3-3z" fill="#d98b1f" opacity=".45"/>
      <circle cx="24" cy="41" r="5" fill="#d98b1f"/><circle cx="45" cy="38" r="3.600" fill="#d98b1f"/><ellipse cx="42" cy="20" rx="5.500" ry="3.600" fill="#f0b93f"/><path d="M52 44a4 4 0 0 1 8-1v3c0 2-1 3-3 3-3 0-5-2-5-5z" fill="#d98b1f"/></svg>`],
    pizza: [50, `<svg viewBox="0 0 62 62">${sticker('M8 16C22 6 42 6 55 16L32 56z')}
      <path d="M11 18c13-7 28-7 41 0L32 56z" fill="#ffcf5c"/><path d="M11 18c4-2 7-3 10-4l11 42z" fill="#d98b1f" opacity=".3"/><path d="M8 19c-2-4 0-6 3-8 13-6 28-6 41 0 3 2 5 4 3 8-15-8-32-8-47 0z" fill="#cf7a35"/><path d="M34 7c7 0 13 2 18 4 3 2 5 4 3 8-6-3-12-5-18-6z" fill="#eda656"/>
      <circle cx="25" cy="26" r="5.500" fill="#d8443c"/><circle cx="41" cy="27" r="5" fill="#d8443c"/><circle cx="32" cy="41" r="4.500" fill="#d8443c"/><path d="M33 20l3 2M27 35l-2-2" stroke="#3e8a4d" stroke-width="3" stroke-linecap="round"/></svg>`],
    fish: [56, `<svg viewBox="0 0 74 48">${sticker('M6 10c6 2 11 6 14 9C32 4 58 4 68 24 58 44 32 44 20 29c-3 4-8 7-14 9 3-9 3-19 0-28z')}
      <path d="M6 10c6 2 11 6 14 9C32 4 58 4 68 24 58 44 32 44 20 29c-3 4-8 7-14 9 3-9 3-19 0-28z" fill="#4aa3a8"/><path d="M20 29c12 15 38 15 48-5-14 8-34 9-48 5z" fill="#d9f0e4"/>
      <circle cx="55" cy="20" r="4.500" fill="#fff"/><circle cx="56" cy="20" r="2.500" fill="${INK}"/><path d="M45 14c-4 6-4 12 0 18M36 15c-3 5-3 10 0 15" fill="none" stroke="#2b7377" stroke-width="2.600" stroke-linecap="round"/></svg>`],
    dumpling: [50, `<svg viewBox="0 0 64 54">${sticker('M32 6c5 0 7 5 11 8 9 5 16 14 16 23 0 10-12 13-27 13S5 47 5 37c0-9 7-18 16-23 4-3 6-8 11-8z')}
      <path d="M32 6c5 0 7 5 11 8 9 5 16 14 16 23 0 10-12 13-27 13S5 47 5 37c0-9 7-18 16-23 4-3 6-8 11-8z" fill="#fbe3bd"/><path d="M5 37c0-9 7-18 16-23-6 14-3 28 13 36H32C17 50 5 47 5 37z" fill="#d49a62" opacity=".4"/>
      <path d="M32 10c-2 6-6 9-11 13M32 10c0 6 0 10 0 14M32 10c2 6 6 9 11 13" fill="none" stroke="#c98d5c" stroke-width="2.600" stroke-linecap="round"/><circle cx="23" cy="35" r="2.600" fill="${INK}"/><circle cx="41" cy="35" r="2.600" fill="${INK}"/><path d="M29 38c1 3 5 3 6 0" stroke="${INK}" stroke-width="2.200" fill="none" stroke-linecap="round"/><circle cx="17" cy="40" r="3" fill="#f49a83"/><circle cx="47" cy="40" r="3" fill="#f49a83"/></svg>`],

    chimney: [62, `<svg viewBox="0 0 72 92"><g class="smoke"><circle cx="36" cy="6" r="8"/><circle cx="36" cy="6" r="8"/><circle cx="36" cy="6" r="8"/></g>
      <path d="M11 20h50v72H11z" fill="#c9503f"/><path d="M11 20h17v72H11z" fill="#7c2433" opacity=".4"/>
      <path d="M11 38h50M11 54h50M11 70h50M32 22v16M50 38v16M24 38v16M38 54v16M20 54v16M50 70v18M28 70v18" stroke="#8d2f32" stroke-width="2.600" opacity=".75"/><path d="M52 41h7v10h-7zM40 57h9v10h-9z" fill="#ee8a66" opacity=".8"/>
      <rect x="5" y="12" width="62" height="13" rx="4" fill="#f5dcb4"/><path d="M9 12h15v13H9a4 4 0 0 1-4-4v-5a4 4 0 0 1 4-4z" fill="#a8694a" opacity=".45"/><rect x="18" y="2" width="14" height="12" rx="3" fill="#8d2f32"/><rect x="40" y="2" width="14" height="12" rx="3" fill="#b8463b"/></svg>`],
    flowerpot: [58, `<svg viewBox="0 0 68 86"><g class="sway"><path d="M34 56C33 44 35 36 34 28M34 48c-8 0-13-5-14-11 8-1 13 3 14 11zM34 52c8 0 14-5 15-12-9 0-14 4-15 12z" stroke="#2c7a55" stroke-width="4" fill="#3f9a68" stroke-linejoin="round"/>
      <g fill="#fff3df"><circle cx="34" cy="7" r="7.500"/><circle cx="45" cy="14" r="7.500"/><circle cx="42" cy="27" r="7.500"/><circle cx="27" cy="27" r="7.500"/><circle cx="23" cy="14" r="7.500"/></g><circle cx="34" cy="18" r="8.500" fill="#f2b134"/><circle cx="31" cy="17" r="1.600" fill="${INK}"/><circle cx="38" cy="17" r="1.600" fill="${INK}"/><path d="M32 21c1 2 4 2 5 0" stroke="${INK}" stroke-width="1.700" fill="none" stroke-linecap="round"/></g>
      <path d="M14 60h40l-5 26H19z" fill="#3a8f93"/><path d="M14 60h13l2 26H19z" fill="#123f55" opacity=".35"/><rect x="9" y="52" width="50" height="12" rx="4" fill="#5db5b2"/><path d="M13 52h12v12H13a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4z" fill="#123f55" opacity=".3"/></svg>`],
    cat: [100, `<svg viewBox="0 0 116 70"><path class="cat-tail" d="M18 58C4 60 4 42 14 40" fill="none" stroke="#4a5478" stroke-width="10" stroke-linecap="round"/>
      <g class="cat-body"><path d="M12 70C8 42 28 22 56 22c26 0 44 18 44 48z" fill="#4a5478"/><path d="M12 70C8 42 28 22 56 22c-20 9-27 28-21 48z" fill="#151a2c" opacity=".45"/></g>
      <g class="cat-head"><path d="M68 34l3-20 13 9h11l12-10 3 21c5 16-4 27-21 27S62 50 68 34z" fill="#5b6690"/><path d="M73 28l2-8 7 5zM106 27l-2-8-6 6z" fill="#e88d7d"/><path d="M68 34l3-20 13 9c-10 9-11 25 0 36-15-2-20-13-16-25z" fill="#151a2c" opacity=".35"/>
      <path class="cat-shut" d="M75 42c2 4 7 4 9 0M95 42c2 4 7 4 9 0" fill="none" stroke="${PALE}" stroke-width="2.800" stroke-linecap="round"/>
      <g class="cat-awake"><circle cx="80" cy="41" r="6.500" fill="#ffd95e"/><circle cx="100" cy="41" r="6.500" fill="#ffd95e"/><ellipse cx="78.500" cy="41" rx="2" ry="5" fill="#151a2c"/><ellipse cx="98.500" cy="41" rx="2" ry="5" fill="#151a2c"/></g>
      <path d="M87 48h6l-3 3z" fill="#e88d7d"/><path d="M90 51c-1 3-5 3-6 1M90 51c1 3 5 3 6 1" fill="none" stroke="${PALE}" stroke-width="1.800" stroke-linecap="round"/></g>
      <path d="M58 70c0-8 15-9 20 0z" fill="#fff3df"/></svg>`],
    pigeon: [62, `<svg viewBox="0 0 74 72"><path d="M30 60v11M42 60v11M26 71h8M38 71h8" stroke="#e06a4c" stroke-width="4" stroke-linecap="round"/><path d="M4 48c10 2 16-2 22-10l14 20C24 66 8 60 4 48z" fill="#54677c"/>
      <path d="M44 6c12 0 16 9 15 18-1 12 3 16 1 26-2 9-12 14-24 13C22 62 16 52 20 40c3-9 10-10 12-20 1-8 4-14 12-14z" fill="#8fa3b5"/><path d="M20 40c3-9 10-10 12-20-1 24 6 36 14 42-16 4-32-4-26-22z" fill="#33485e" opacity=".3"/><path d="M34 26c8 5 17 5 25 1 0 4 1 6 1 10-9 5-20 4-28-3z" fill="#3fa08f"/>
      <path d="M18 42c10-6 24-2 26 10-8 8-22 6-26-10z" fill="#6d8398"/><path d="M58 15l12 4-11 4z" fill="#f2b134"/><circle cx="50" cy="16" r="5" fill="#fff"/><circle cx="51.500" cy="16" r="2.600" fill="${INK}"/><path class="sleepy" d="M45 13c3-3 7-3 10 0" stroke="#54677c" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`],
    antenna: [66, `<svg viewBox="0 0 80 100"><path d="M40 100V14" stroke="#33485e" stroke-width="7" stroke-linecap="round"/><path d="M42.500 98V16" stroke="#7f97a8" stroke-width="2"/><path d="M10 24h60M18 40h44M26 56h28" stroke="#33485e" stroke-width="6" stroke-linecap="round"/><path d="M12 22.500h58M20 38.500h42M28 54.500h26" stroke="#a9bcc8" stroke-width="2" stroke-linecap="round"/><path d="M26 100l14-18 14 18z" fill="#c9503f"/><circle cx="40" cy="10" r="7" fill="#f2b134"/></svg>`],
  }
  const BOX = (name) => [72, `<svg viewBox="0 0 84 74"><path d="M4 14h76v58H4z" fill="#dba765"/><path d="M4 14h22v58H4z" fill="#8a552f" opacity=".3"/><path d="M4 14l10-12h56l10 12z" fill="#f0c78c"/><path d="M36 2h12v24H36z" fill="#fbe7bd"/><text x="42" y="53" text-anchor="middle" font-size="${clamp(110 / name.length, 11, 22)}" font-weight="800" fill="#5c3218">${name.replace(/[<&]/g, '')}</text></svg>`]
  const BONE = `<svg viewBox="0 0 74 40"><path d="M14 20h40M22 11v18M31 9v22M40 11v18" stroke="${PALE}" stroke-width="5" stroke-linecap="round"/><path d="M50 8c12 0 20 6 20 12s-8 12-20 12zM16 20L4 10v20z" fill="${PALE}"/><circle cx="59" cy="17" r="3" fill="${INK}"/></svg>`

  // ------------------------------------------------------------------- town
  let seed = 11
  const srand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const between = (lo, hi) => lo + srand() * (hi - lo)
  const LOOP = 1680

  /** One strip of houses, coloured by the CSS `color` of the element. Returns [walls, glowing windows]. */
  function town(near) {
    let walls = '', lights = '', x = 0, n = 0
    const H = 420
    while (x < LOOP) {
      let w = near ? between(96, 150) : between(62, 110)
      if (LOOP - x - w < 60) w = LOOP - x
      const h = near ? between(120, 205) : between(200, 290)
      const kind = near ? n % 4 : [0, 1, 4, 0, 2, 5][n % 6]
      const y = H - h, mid = x + w / 2, r = (v) => v.toFixed(1)
      const tint = near ? ['', '#fff3df', '#c2413b', '#f2b134', '#1f6b70'][n % 5] : ''
      const top = {
        0: [`M${r(x - 6)} ${r(y + 2)}L${r(mid)} ${r(y - w * 0.62)}L${r(x + w + 6)} ${r(y + 2)}z`, w * 0.62],
        1: [`M${r(x - 5)} ${r(y + 2)}l${r(w * 0.16)} -46h${r(w * 0.68 + 10)}l${r(w * 0.16)} 46z`, 46],
        2: [`M${r(x)} ${r(y + 2)}v-18h${r(w * 0.17)}v-17h${r(w * 0.17)}v-17h${r(w * 0.32)}v17h${r(w * 0.17)}v17h${r(w * 0.17)}v18z`, 52],
        3: [`M${r(x - 6)} ${r(y + 2)}c${r(w * 0.1)} -20 ${r(w * 0.2)} -44 ${r(w / 2 + 6)} -62c${r(w * 0.3)} 18 ${r(w * 0.4)} 42 ${r(w / 2 + 6)} 62z`, 62],
        4: [`M${r(x + 4)} ${r(y + 2)}L${r(mid)} ${r(y - 118)}L${r(x + w - 4)} ${r(y + 2)}z`, 118],
        5: [`M${r(x)} ${r(y + 2)}c0 -${r(w * 0.8)} ${r(w)} -${r(w * 0.8)} ${r(w)} 0zM${r(mid - 5)} ${r(y - w * 0.55)}v-22h10v22z`, w * 0.6],
      }[kind]
      walls += `<g><path d="M${r(x)} ${r(y)}h${r(w + 0.6)}v${h}h-${r(w + 0.6)}z" fill="currentColor"/>`
      if (tint) walls += `<path d="M${r(x)} ${r(y)}h${r(w + 0.6)}v${h}h-${r(w + 0.6)}z" fill="${tint}" opacity=".2"/>`
      walls += `<path d="${top[0]}" fill="currentColor"/><path d="${top[0]}" fill="#4a1626" opacity="${near ? 0.3 : 0.1}"/><path d="M${r(x)} ${r(y)}h${r(w * 0.24)}v${h}h-${r(w * 0.24)}z" fill="#4a1626" opacity="${near ? 0.13 : 0.07}"/>`
      if (near) walls += `<path d="M${r(x - 5)} ${r(y - 1)}h${r(w + 10)}v7h-${r(w + 10)}z" fill="#fff3df" opacity=".35"/>`
      if (near && kind === 1) walls += `<path d="M${r(x + w * 0.66)} ${r(y - 74)}h18v34h-18z" fill="currentColor"/><path d="M${r(x + w * 0.66 - 3)} ${r(y - 78)}h24v8h-24z" fill="#4a1626" opacity=".45"/>`
      const cols = Math.max(2, Math.round(w / (near ? 40 : 34))), size = near ? 17 : 9
      for (let row = 0; row < (near ? 4 : 5); row++)
        for (let c = 0; c < cols; c++) {
          const wx = x + ((c + 0.5) * w) / cols - size / 2, wy = y + 20 + row * (near ? 46 : 32)
          if (!near && srand() < 0.35) continue
          const shape = `M${r(wx)} ${r(wy + size * 0.45)}a${size / 2} ${size / 2} 0 0 1 ${size} 0v${size}h-${size}z`
          walls += `<path d="${shape}" fill="${near ? '#4a1626' : '#fff3df'}" opacity="${near ? 0.36 : 0.3}"/>`
          if (near) walls += `<path d="M${r(wx - 3)} ${r(wy + size * 1.45)}h${size + 6}v4h-${size + 6}z" fill="#fff3df" opacity=".5"/>`
          if (srand() < 0.6) lights += `<path d="${shape}"/>`
          if (near && row === 0 && srand() < 0.35) walls += `<path d="M${r(wx - 3)} ${r(wy + size * 1.4)}c4 -7 19 -7 23 0z" fill="#3f9a68"/><circle cx="${r(wx + 4)}" cy="${r(wy + size * 1.2)}" r="3" fill="#f2657a"/><circle cx="${r(wx + 13)}" cy="${r(wy + size * 1.2)}" r="3" fill="#fff3df"/>`
        }
      walls += '</g>'
      x += w
      n++
    }
    // washing lines between the houses
    if (near)
      for (const lx of [230, 800, 1290]) {
        const cloth = ['#fff3df', '#2f8f8b', '#f2b134', '#c9503f']
        walls += `<path d="M${lx} 236q95 34 190 -6" fill="none" stroke="#4a1626" stroke-width="2.500" opacity=".7"/>`
        cloth.forEach((color, i) => {
          const cx = lx + 24 + i * 38, cy = 245 + [2, 7, 5, -1][i]
          walls += i % 2 ? `<path d="M${cx} ${cy}h22v30h-9l-2 -14l-2 14h-9z" fill="${color}"/>` : `<path d="M${cx - 4} ${cy + 3}l7 -4h14l7 4l-4 8l-3 -2v20h-14v-20l-3 2z" fill="${color}"/>`
        })
      }
    const copy = (inner, cls, more = '') => `<svg class="${cls}" viewBox="0 0 ${LOOP * 2} ${H}" width="${LOOP * 2}" height="${H}" ${more} aria-hidden="true"><g>${inner}</g><g transform="translate(${LOOP})">${inner}</g></svg>`
    return copy(walls, 'walls') + copy(lights, 'lights', 'fill="#ffd977"')
  }

  const roofArt = () => {
    let dormers = '', glow = ''
    for (const dx of [180, 760, 1290]) {
      dormers += `<g transform="translate(${dx} 58)"><path d="M0 62V20L34 -8l34 28v42z" fill="currentColor"/><path d="M0 62V20L34 -8l34 28v42z" fill="#fff3df" opacity=".62"/><path d="M0 62V20L20 3v59z" fill="#4a1626" opacity=".18"/><path d="M-9 24L34 -12l43 36" fill="none" stroke="#123540" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 56V32a16 16 0 0 1 32 0v24z" fill="#28505c"/><path d="M34 17v39M18 38h32" stroke="#fff3df" stroke-width="3"/></g>`
      glow += `<path transform="translate(${dx} 58)" d="M18 56V32a16 16 0 0 1 32 0v24z"/>`
    }
    const strip = (inner, cls, more = '') => `<svg class="${cls}" width="${LOOP * 2}" height="260" viewBox="0 0 ${LOOP * 2} 260" ${more} aria-hidden="true">${inner}</svg>`
    return strip(`<defs><pattern id="tiles" width="40" height="56" patternUnits="userSpaceOnUse"><path d="M-20 28h40v22a20 18 0 0 1-40 0z" fill="currentColor"/><path d="M-20 50a20 18 0 0 0 40 0" fill="none" stroke="#06222c" stroke-width="5" opacity=".28"/><path d="M-18.5 47a18.500 17 0 0 0 37 0" fill="none" stroke="#fff3df" stroke-width="2.200" opacity=".2"/><path d="M20 28h40v22a20 18 0 0 1-40 0z" fill="currentColor"/><path d="M20 50a20 18 0 0 0 40 0" fill="none" stroke="#06222c" stroke-width="5" opacity=".28"/><path d="M21.5 47a18.500 17 0 0 0 37 0" fill="none" stroke="#fff3df" stroke-width="2.200" opacity=".2"/><path d="M0 0h40v22a20 18 0 0 1-40 0z" fill="currentColor"/><path d="M0 22a20 18 0 0 0 40 0" fill="none" stroke="#06222c" stroke-width="5" opacity=".28"/><path d="M1.5 19a18.500 17 0 0 0 37 0" fill="none" stroke="#fff3df" stroke-width="2.200" opacity=".2"/><path d="M-20 -28h40v22a20 18 0 0 1-40 0z" fill="currentColor"/><path d="M-20 -6a20 18 0 0 0 40 0" fill="none" stroke="#06222c" stroke-width="5" opacity=".28"/><path d="M-18.5 -9a18.500 17 0 0 0 37 0" fill="none" stroke="#fff3df" stroke-width="2.200" opacity=".2"/><path d="M20 -28h40v22a20 18 0 0 1-40 0z" fill="currentColor"/><path d="M20 -6a20 18 0 0 0 40 0" fill="none" stroke="#06222c" stroke-width="5" opacity=".28"/><path d="M21.5 -9a18.500 17 0 0 0 37 0" fill="none" stroke="#fff3df" stroke-width="2.200" opacity=".2"/><path d="M0 -56h40v22a20 18 0 0 1-40 0z" fill="currentColor"/><path d="M0 -34a20 18 0 0 0 40 0" fill="none" stroke="#06222c" stroke-width="5" opacity=".28"/><path d="M1.5 -37a18.500 17 0 0 0 37 0" fill="none" stroke="#fff3df" stroke-width="2.200" opacity=".2"/></pattern>
      <pattern id="ridge" width="56" height="26" patternUnits="userSpaceOnUse"><path d="M0 6a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z" fill="currentColor"/><path d="M0 6a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z" fill="#fff3df" opacity=".2"/><path d="M6 4.500h42" stroke="#fff3df" stroke-width="4" stroke-linecap="round" opacity=".55"/><path d="M0 18h56v8H0z" fill="#06222c" opacity=".25"/><path d="M0 2v22" stroke="#06222c" stroke-width="3" opacity=".5"/></pattern></defs>
      <rect y="14" width="${LOOP * 2}" height="246" fill="currentColor"/><rect y="14" width="${LOOP * 2}" height="246" fill="url(#tiles)"/>
      <g>${dormers}</g><g transform="translate(${LOOP})">${dormers}</g><rect y="24" width="${LOOP * 2}" height="12" fill="#06222c" opacity=".28"/><rect width="${LOOP * 2}" height="26" fill="url(#ridge)"/>`, 'walls') +
      strip(`<g>${glow}</g><g transform="translate(${LOOP})">${glow}</g>`, 'lights', 'fill="#ffd977"')
  }

  const make = (cls, parent, html = '') => {
    const el = document.createElement('div')
    el.className = cls
    el.innerHTML = html
    el.setAttribute('aria-hidden', 'true')
    parent.append(el)
    return el
  }

  hero.innerHTML = RACCOON
  hero.classList.add('is-idle')
  const layers = []
  for (const el of world.querySelectorAll('.houses')) {
    const near = !el.classList.contains('far')
    layers.push({ el: make('strip', el, town(near)), rate: near ? 0.38 : 0.14, loop: LOOP })
  }
  layers.push({ el: make('strip', roof, roofArt()), rate: 1, loop: LOOP })
  const cloudShape = '<svg viewBox="0 0 170 60"><path d="M22 58c-26 0-28-26-6-28C18 12 40 8 50 20 62-4 100-2 106 20c18-10 36 2 32 16 20-2 30 22 8 22z" fill="#fff3df"/><path d="M22 58c-26 0-28-26-6-28 4 14 30 20 60 18s56 2 80 0c0 6-4 10-10 10z" fill="#e98a6a" opacity=".22"/></svg>'
  const clouds = make('clouds', world, [0, 1, 2, 3].map((i) => `<i style="left:${[60, 420, 760, 1090][i]}px;top:${[13, 4, 20, 8][i]}%;width:${[150, 110, 180, 120][i]}px">${cloudShape}</i>`).join(''))
  world.prepend(clouds)
  layers.push({ el: clouds, rate: 0.05, loop: 1300, drift: 0.12 })
  let stars = ''
  for (let i = 0; i < 46; i++) stars += `<i style="left:${between(0, 100).toFixed(1)}%;top:${between(0, 62).toFixed(1)}%;--s:${between(2, 5).toFixed(1)}px;animation-delay:-${between(0, 3).toFixed(1)}s"></i>`
  world.prepend(make('moon', world), make('stars', world, stars))
  make('mist', world)
  const shadow = make('hero-shadow', world)
  const things = make('things', world)
  const bits = make('bits', world)
  const bubble = make('bubble', game)
  document.querySelectorAll('.mugshot').forEach((el) => (el.innerHTML = `<svg viewBox="36 0 104 92" aria-hidden="true">${HEAD}</svg>`))
  document.querySelectorAll('.obstacle, .snack').forEach((el) => props.contains(el) || props.append(el))

  // ------------------------------------------------------------------ sound
  let audio, master, muted = false
  function wake() {
    try {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)()
        master = audio.createGain()
        master.gain.value = 0.5
        master.connect(audio.destination)
      }
      if (audio.state === 'suspended') audio.resume()
    } catch { audio = undefined }
  }
  function tone({ from, to = from, at = 0, len = 0.12, type = 'triangle', vol = 0.2, cut = 0 }) {
    const t = audio.currentTime + at, osc = audio.createOscillator(), gain = audio.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(from, t)
    osc.frequency.exponentialRampToValueAtTime(to, t + len)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len)
    let out = osc
    if (cut) {
      const filter = audio.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = cut
      out = osc.connect(filter)
    }
    out.connect(gain).connect(master)
    osc.start(t)
    osc.stop(t + len + 0.05)
  }
  let noiseData
  function noise({ at = 0, len = 0.1, vol = 0.2, freq = 1200, q = 1 }) {
    if (!noiseData) {
      noiseData = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate)
      const d = noiseData.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    const t = audio.currentTime + at, src = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain()
    src.buffer = noiseData
    filter.type = 'bandpass'
    filter.frequency.value = freq
    filter.Q.value = q
    gain.gain.setValueAtTime(vol, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len)
    src.connect(filter).connect(gain).connect(master)
    src.start(t, 0, len + 0.02)
  }
  let combo = 0, comboAt = 0
  const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319]
  const SOUNDS = {
    jump: () => { tone({ from: 260, to: 620, len: 0.16, vol: 0.22 }); noise({ len: 0.08, vol: 0.05, freq: 900 }) },
    snack: () => {
      combo = performance.now() - comboAt < 900 ? Math.min(combo + 1, SCALE.length - 1) : 0
      comboAt = performance.now()
      tone({ from: SCALE[combo], len: 0.1, vol: 0.18 })
      tone({ from: SCALE[combo] * 1.5, at: 0.06, len: 0.18, vol: 0.14 })
      noise({ len: 0.05, vol: 0.1, freq: 2600 })
    },
    crash: () => {
      tone({ from: 190, to: 50, len: 0.3, vol: 0.4 })
      noise({ len: 0.25, vol: 0.3, freq: 500 })
      ;[0.12, 0.2, 0.31, 0.45].forEach((at, i) => noise({ at, len: 0.07, vol: 0.16 - i * 0.03, freq: 1800 + i * 500, q: 5 }))
      tone({ from: 520, to: 210, at: 0.12, len: 0.42, type: 'square', vol: 0.05, cut: 1400 })
    },
    land: () => { tone({ from: 130, to: 70, len: 0.08, vol: 0.16 }); noise({ len: 0.05, vol: 0.05, freq: 500 }) },
    win: () => [523, 659, 784, 1047].forEach((from, i) => tone({ from, at: i * 0.09, len: 0.24, vol: 0.18 })),
    power: () => { tone({ from: 220, to: 1100, len: 0.45, vol: 0.16 }); [784, 988, 1319].forEach((from, i) => tone({ from, at: 0.2 + i * 0.08, len: 0.25, vol: 0.1, type: 'sine' })) },
    meow: () => { tone({ from: 520, to: 860, len: 0.16, type: 'sawtooth', vol: 0.07, cut: 1500 }); tone({ from: 860, to: 430, at: 0.15, len: 0.32, type: 'sawtooth', vol: 0.07, cut: 1300 }) },
    boing: () => [0, 0.09, 0.18].forEach((at, i) => tone({ from: 180 + i * 60, to: 420 - i * 60, at, len: 0.12, vol: 0.2 - i * 0.05 })),
    night: () => [392, 494, 587, 740].forEach((from, i) => tone({ from, at: i * 0.14, len: 0.7, type: 'sine', vol: 0.1 })),
  }
  const sfx = (name) => { if (audio && !muted) try { SOUNDS[name]() } catch {} }

  // A sneaky little bass line, played only while Biscuit runs.
  const BASS = [110, 0, 0, 131, 0, 139, 147, 0, 165, 0, 147, 139, 0, 131, 0, 104]
  const MELODY = [0, 0, 440, 0, 0, 0, 523, 494, 0, 0, 440, 0, 415, 0, 0, 0, 0, 0, 440, 0, 659, 0, 0, 622, 0, 0, 587, 0, 523, 0, 494, 0]
  let beat = 0, nextBeat = 0
  setInterval(() => {
    if (!audio || muted || !running) return (nextBeat = 0)
    if (!nextBeat) nextBeat = audio.currentTime + 0.05
    while (nextBeat < audio.currentTime + 0.15) {
      const at = nextBeat - audio.currentTime
      try {
        if (BASS[beat % 16]) tone({ from: BASS[beat % 16], at, len: 0.2, vol: 0.17, cut: 700 })
        if (MELODY[beat % 32] && beat % 64 > 31) tone({ from: MELODY[beat % 32], at, len: 0.13, vol: 0.055 })
        if (beat % 8 === 4) noise({ at, len: 0.05, vol: 0.07, freq: 2400, q: 3 })
      } catch {}
      beat++
      nextBeat += 60 / (112 + clamp(speedNow() * 4, 0, 60)) / 2
    }
  }, 40)

  const mute = document.createElement('button')
  mute.type = 'button'
  mute.className = 'mute'
  const drawMute = () => {
    mute.setAttribute('aria-label', muted ? say2('Ton an', 'Sound on') : say2('Ton aus', 'Sound off'))
    mute.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12h5l7-6v20l-7-6H5z" fill="currentColor"/><path d="${muted ? 'M21 12l7 8M28 12l-7 8' : 'M21 11c3 3 3 7 0 10M25 8c5 5 5 11 0 16'}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`
  }
  drawMute()
  mute.addEventListener('click', () => { muted = !muted; drawMute(); mute.blur() })
  game.append(mute)

  // -------------------------------------------------- the student's numbers
  // They live in script.js as normal variables, so changing one works at any moment.
  const num = (get, fallback, lo, hi) => {
    let v
    try { v = Number(get()) } catch { v = fallback }
    return Number.isFinite(v) ? clamp(v, lo, hi) : fallback
  }
  const speedNow = () => num(() => speed, 5, 0, 40)
  const gravityNow = () => num(() => gravity, 0.8, 0.03, 10)
  const powerNow = () => num(() => jumpPower, 15, 1, 60)

  // ------------------------------------------------------------------ state
  let heroW = 124, heroH = 120, W = 700, H = 540, scale = 1, roofH = 130, heroX = 80
  let running = false, scroll = 0, scrollWas = 0, y = 0, yWas = 0, vy = 0
  let ticks = 0, leaps = 0, leapsInAir = 0, askedAt = -99, safeUntil = 0, freeze = 0, stoppedAt = 0
  let squash = 0, squashV = 0, loot = [], active = [], debris = [], nextAt = 0, passed = 0, calm = false, floated = false, normalGravity = 0.8

  // Read once in a while (the student may change the CSS live), never on every frame.
  const measure = () => { heroW = hero.offsetWidth || 124; heroH = hero.offsetHeight || 120 }
  function resize() {
    const w = game.clientWidth || innerWidth, h = game.clientHeight || innerHeight
    scale = clamp(Math.min(w / 640, h / 510), 0.66, 1.3)
    W = w / scale
    H = h / scale
    roofH = clamp(H * 0.24, 112, 185)
    heroX = Math.max(34, W * 0.11)
    measure()
    world.style.cssText = `width:${W}px;height:${H}px;transform:scale(${scale});--roof:${roofH}px;--town:${clamp((H - roofH) / 400, 1, 1.45)}`
    shadow.style.left = `${heroX + heroW * 0.2}px`
    shadow.style.width = `${heroW * 0.66}px`
    draw(1)
  }

  // --------------------------------------------------------------- the cast
  const nameOf = (el) => [...el.classList].find((c) => c !== 'snack' && c !== 'obstacle') ?? (el.textContent.trim() || 'mystery')
  function dress(el) {
    if (el.childElementCount || el.textContent.trim()) return
    const known = ART[nameOf(el)]
    if (!known && el.offsetHeight > 5) return // a student's own CSS shape
    const [width, svg] = known ?? BOX(nameOf(el))
    el.style.setProperty('--size', `${width}px`)
    el.classList.add('drawn')
    el.innerHTML = svg
  }
  function put(template, at, up, snack) {
    const holder = make(`thing ${snack ? 'a-snack' : 'an-obstacle'}`, things)
    const el = template.cloneNode(true)
    el.removeAttribute('id')
    holder.append(el)
    dress(el)
    const thing = { holder, el, name: nameOf(template), snack, at, up, w: el.offsetWidth || 40, h: el.offsetHeight || 40 }
    if (snack) thing.at -= thing.w / 2
    holder.style.bottom = `${snack ? up - thing.h / 2 : -5}px`
    if (!snack) holder.style.setProperty('--w', `${thing.w}px`)
    active.push(thing)
    return thing
  }
  /** Moon cheese is a treat, so it shows up less often. */
  const pickSnack = (list) => {
    const el = pick(list)
    return nameOf(el) === 'cheese' && Math.random() < 0.55 ? pick(list) : el
  }
  const cast = (cls) => [...props.querySelectorAll(`.${cls}`)]

  /** Next obstacle plus the snacks around it. Gaps grow with speed and airtime, so every jump is possible. */
  function spawn() {
    const v = Math.max(speedNow(), 1), g = gravityNow(), power = powerNow()
    const air = (2 * power) / g, peak = (power * power) / (2 * g)
    const obstacles = cast('obstacle'), snacks = cast('snack')
    const gap = v * (Math.min(air, 80) + rand(26, 52) + 46 * Math.max(0, 1 - passed / 18))
    const start = nextAt
    const heroMid = heroH * 0.45
    let half = 30
    if (obstacles.length) half = put(pick(obstacles), start, 0, false).w / 2
    if (snacks.length) {
      const kind = pickSnack(snacks), top = H - roofH - 60
      const reach = Math.min(peak, top - heroMid)
      if (Math.random() < 0.6) {
        for (const i of [-1, 0, 1]) {
          const t = i * air * 0.24
          put(kind, start + half + t * v, heroMid + Math.min(reach, peak - (g * t * t) / 2) - 6, true)
        }
      }
      const middle = start + half * 2 + gap * 0.52
      if (Math.random() < 0.75) {
        const count = pick([2, 3, 3]), up = heroMid + pick([0, 0, 0, reach * 0.55]), other = pickSnack(snacks)
        for (let i = 0; i < count; i++) put(other, middle + (i - (count - 1) / 2) * 58, up, true)
      }
    }
    nextAt = start + half * 2 + gap
  }

  // ---------------------------------------------------------------- effects
  function puff(x, up, { count = 5, color = '#fff3df', spread = 46, rise = 22, size = 13, back = 0 } = {}) {
    if (calmMotion || !bits.animate) return
    for (let i = 0; i < count; i++) {
      if (bits.childElementCount > 70) return
      const p = document.createElement('i')
      const s = rand(size * 0.5, size)
      p.style.cssText = `left:${x}px;bottom:${up}px;width:${s}px;height:${s}px;background:${color}`
      bits.append(p)
      const dx = rand(-spread, spread) - back, dy = -rand(rise * 0.2, rise)
      p.animate([{ transform: 'translate(-50%,50%) scale(1)', opacity: 0.95 }, { transform: `translate(${dx}px,${dy}px) scale(.1)`, opacity: 0.2 }], { duration: rand(300, 620), easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => p.remove()
    }
  }
  const CRUMBS = { donut: '#f2657a', croissant: '#f6bd5f', cheese: '#ffe486', pizza: '#d8443c', fish: '#4aa3a8', dumpling: '#fbe3bd' }

  function sackSize() {
    hero.style.setProperty('--loot', (0.95 + 0.75 * (1 - Math.exp(-loot.length / 18))).toFixed(3))
  }
  function pulse(cls, ms) {
    hero.classList.remove(cls)
    void hero.offsetWidth
    hero.classList.add(cls)
    clearTimeout(pulse[cls])
    pulse[cls] = setTimeout(() => hero.classList.remove(cls), ms)
  }

  function emit(type, target, extra) {
    target.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), extra))
  }
  function eat(thing) {
    thing.gone = true
    emit('snack', thing.el, { snack: thing.name })
    loot.push(thing.el.cloneNode(true))
    sackSize()
    pulse('is-happy', 420)
    puff(thing.at - scroll + thing.w / 2, roofH + thing.up, { color: CRUMBS[thing.name] ?? '#fff3df', count: 7, rise: 50, size: 10 })
    thing.holder.classList.add('eaten')
    setTimeout(() => thing.holder.remove(), 260)
  }
  function bump(thing) {
    if (floated && y > 12) {
      // Light as a feather: bounce off the top instead of crashing.
      vy = Math.max(7, vy)
      safeUntil = ticks + 12
      squashV -= 0.09
      puff(heroX + heroW * 0.5, roofH + y, { count: 7 })
      return sfx('boing')
    }
    thing.hit = true
    safeUntil = ticks + 75
    emit('crash', thing.el, { obstacle: thing.name })
    if (thing.name === 'cat') sfx('meow')
    puff(heroX + heroW * 0.8, roofH + 40, { count: 9, spread: 70, rise: 70, size: 16 })
    if (running) {
      // Still running: this was only a stumble, so knock the thing out of the way.
      pulse('is-hurt', 1250)
      thing.holder.classList.add('kicked')
    }
  }

  // ------------------------------------------------------------ the physics
  function press(real) {
    const before = leaps
    if (!real || running || !stoppedAt) emit('press', game)
    askedAt = leaps === before && y > 0 ? ticks : -99 // pressed a bit early? remember it
  }
  function land() {
    y = 0
    vy = 0
    leapsInAir = 0
    hero.classList.remove('is-jumping', 'is-flipping')
    squashV -= 0.085
    puff(heroX + heroW * 0.5, roofH + 2, { count: 6, back: 20 })
    sfx('land')
    emit('land', game)
    if (ticks - askedAt < 9) press()
  }
  const overlaps = (a, b) => a.l < b.r && a.r > b.l && a.b < b.t && a.t > b.b

  function tick() {
    ticks++
    if (ticks % 30 === 0) measure()
    yWas = y
    scrollWas = scroll
    squashV += -squash * 0.16 - squashV * 0.22
    squash += squashV
    if (y > 0 || vy > 0) {
      vy -= gravityNow()
      y += vy
      if (y <= 0) land()
    }
    for (const d of debris) {
      d.vy -= 0.62
      d.x += d.vx
      d.y += d.vy
      d.turn += d.spin
      if (d.y < 0) {
        d.y = 0
        d.vy *= -0.45
        d.vx *= 0.6
        d.spin *= 0.4
      }
    }
    if (!running) return
    const v = speedNow()
    scroll += v
    hero.style.setProperty('--step', `${clamp(2.1 / Math.max(v, 1), 0.16, 0.7).toFixed(2)}s`)
    const light = gravityNow() < normalGravity * 0.7
    hero.classList.toggle('is-floating', light)
    if (light) floated = true // stays true until he lands, even if the cheese wears off in mid-air
    else if (y === 0) floated = false
    if (y === 0 && ticks % 11 === 0) puff(heroX + heroW * 0.35, roofH + 2, { count: 1, back: 34, spread: 10, rise: 14, size: 11 })
    if (hero.classList.contains('is-floating') && ticks % 5 === 0) puff(heroX + rand(20, 90), roofH + y + rand(10, 90), { count: 1, color: '#ffe486', back: 40, size: 9 })
    if (!calm) while (nextAt - scroll < W + 260) spawn()

    const hw = heroW, hh = heroH
    const body = { l: heroX + hw * 0.44, r: heroX + hw * 0.76, b: y + 6, t: y + hh * 0.8 }
    const mouth = { l: heroX + hw * 0.24, r: heroX + hw * 0.96, b: y - 8, t: y + hh + 8 }
    for (const thing of active) {
      const x = thing.at - scroll
      if (thing.snack) {
        if (!thing.gone && overlaps(mouth, { l: x, r: x + thing.w, b: thing.up - thing.h / 2, t: thing.up + thing.h / 2 })) eat(thing)
      } else {
        if (!thing.near && x < heroX + hw + 90) {
          thing.near = true
          thing.holder.classList.add('is-near')
        }
        if (!thing.hit && ticks > safeUntil && overlaps(body, { l: x + thing.w * 0.2, r: x + thing.w * 0.8, b: 0, t: thing.h * 0.74 })) bump(thing)
        if (!thing.past && x + thing.w < heroX) {
          thing.past = true
          passed++
        }
        if (!running) return
      }
    }
    active = active.filter((thing) => {
      const keep = thing.at - scroll > -220 && !thing.gone
      if (!keep && !thing.gone) thing.holder.remove()
      return keep
    })
  }

  function draw(mix) {
    const s = scrollWas + (scroll - scrollWas) * mix, up = yWas + (y - yWas) * mix
    for (const l of layers) {
      const drift = l.drift && !calmMotion ? performance.now() * 0.06 * l.drift : 0
      l.el.style.transform = `translate3d(${-((s * l.rate + drift) % l.loop)}px,0,0)`
    }
    for (const thing of active) thing.holder.style.transform = `translate3d(${thing.at - s}px,0,0)`
    for (const d of debris) d.holder.style.transform = `translate3d(${d.x}px,${-d.y}px,0) rotate(${d.turn}deg)`
    hero.style.translate = `${heroX}px ${-up}px`
    const stretch = clamp(squash + (y > 0 ? clamp(Math.abs(vy) * 0.006, 0, 0.1) : 0), -0.3, 0.3)
    hero.style.setProperty('--sx', (1 - stretch).toFixed(3))
    hero.style.setProperty('--sy', (1 + stretch).toFixed(3))
    hero.style.setProperty('--tilt', `${y > 0 ? clamp(-vy * 0.9, -14, 14).toFixed(1) : 0}deg`)
    shadow.style.transform = `scale(${clamp(1 - up / 260, 0.35, 1)})`
    const headTop = (H - roofH - up - heroH) * scale
    bubble.style.transform = `translate(${(heroX + heroW * 0.62) * scale}px,${Math.max(58, headTop - 4)}px)`
  }

  let last = 0, bank = 0
  function frame(now) {
    requestAnimationFrame(frame)
    const dt = Math.min((now - last) / 1000, 0.1)
    last = now
    if (now < freeze) return
    bank += dt
    while (bank >= TICK) {
      bank -= TICK
      tick()
    }
    draw(bank / TICK)
  }

  // -------------------------------------------------------- student functions
  const helpers = {
    startRunning() {
      active.forEach((t) => t.holder.remove())
      debris.forEach((d) => d.holder.remove())
      things.textContent = ''
      active = []
      debris = []
      loot = []
      sackSize()
      running = true
      stoppedAt = 0
      passed = 0
      safeUntil = 0
      y = yWas = vy = 0
      leapsInAir = 0
      normalGravity = gravityNow()
      nextAt = scroll + W + 160 + speedNow() * 20
      hero.className = [...hero.classList].filter((c) => !c.startsWith('is-')).join(' ')
      hero.classList.add('is-running')
      squashV = 0.05
      game.classList.add('playing')
      emit('land', game)
    },
    stopRunning() {
      if (!running) return
      running = false
      stoppedAt = performance.now()
      freeze = calmMotion ? 0 : stoppedAt + 90
      hero.classList.remove('is-running', 'is-jumping', 'is-flipping', 'is-floating', 'is-happy')
      hero.classList.add('is-dizzy')
      vy = Math.max(vy, 6)
      game.classList.remove('playing')
      // The sack bursts. Everything Biscuit took flies out again.
      const out = loot.length ? loot.slice(-14) : [null]
      out.forEach((el, i) => {
        const holder = make('thing spilled', things, el ? '' : BONE)
        if (el) holder.append(el)
        debris.push({ holder, x: heroX + 20, y: y + 50, vx: rand(-1.5, 2) + (i / out.length) * 8, vy: rand(7, 15), turn: 0, spin: rand(-9, 9) })
      })
      loot = []
      sackSize()
    },
    leap(power) {
      const p = Number(power)
      if (!Number.isFinite(p)) throw new Error(say2('leap() braucht eine Zahl, zum Beispiel leap(15) oder leap(jumpPower).', 'leap() needs a number, like leap(15) or leap(jumpPower).'))
      leaps++
      leapsInAir++
      vy = clamp(p, 0, 60)
      if (y <= 0) y = 0.01
      squashV += 0.07
      puff(heroX + heroW * 0.5, roofH + y, { count: leapsInAir > 1 ? 9 : 5, back: 14 })
      hero.classList.add('is-jumping')
      if (leapsInAir > 1) {
        hero.classList.remove('is-flipping')
        void hero.offsetWidth
        hero.classList.add('is-flipping')
      }
    },
    isOnRoof: () => y <= 0 && vy <= 0,
    playSound(name) {
      if (!Object.hasOwn(SOUNDS, name)) {
        const all = Object.keys(SOUNDS).join(', ')
        throw new Error(say2(`Den Sound '${name}' gibt es nicht. Probier einen von diesen: ${all}.`, `There is no sound called '${name}'. Try one of these: ${all}.`))
      }
      sfx(name)
    },
    shakeScreen(strength = 10) {
      if (calmMotion || !world.animate) return
      const n = clamp(Number(strength) || 10, 1, 60)
      const steps = [0, 1, -0.8, 0.6, -0.4, 0.2, 0].map((k, i) => ({ translate: `${k * n}px ${(i % 2 ? -1 : 1) * k * n * 0.6}px` }))
      world.animate(steps, { duration: 380, easing: 'ease-out' })
    },
    say(text = '') {
      bubble.textContent = String(text)
      bubble.classList.remove('show')
      void bubble.offsetWidth
      if (bubble.textContent) bubble.classList.add('show')
    },
  }
  Object.assign(window, helpers)

  // ------------------------------------------------------------------ input
  game.addEventListener('pointerdown', (e) => {
    wake()
    if (e.button > 0 || e.target.closest('button, a, input, .screen > *')) return
    press(true)
  })
  document.addEventListener('keydown', (e) => {
    if (![' ', 'ArrowUp', 'Enter', 'w', 'W'].includes(e.key) || e.target.closest?.('input, textarea')) return
    if (e.key === 'Enter' && running) return
    e.preventDefault()
    if (e.repeat) return
    wake()
    if (running) return press(true)
    // On the start and game over screens the same key presses the big button.
    const button = [...game.querySelectorAll('.screen:not([hidden]) button')][0]
    if (button && (!stoppedAt || performance.now() - stoppedAt > 650)) button.click()
  })
  document.addEventListener('keyup', (e) => e.key === ' ' && e.preventDefault())
  document.addEventListener('click', wake)

  // Used by the mission checks, so they never have to wait for real time.
  window.heist = {
    calm() { calm = true; active.forEach((t) => t.holder.remove()); active = [] },
    names: () => cast('snack').map(nameOf),
    feed(name) { put(cast('snack').find((el) => nameOf(el) === name) ?? cast('snack')[0] ?? make('snack', props), scroll, 0, true); eat(active.at(-1)) },
    crash() { emit('crash', game, { obstacle: 'chimney' }) },
    press: () => press(),
    step(n) { for (let i = 0; i < n; i++) tick() },
    get leaps() { return leaps },
    get height() { return y },
    get running() { return running },
    look: () => ({ speed: speedNow(), gravity: gravityNow(), scroll, heroX, y, W, power: powerNow(), things: active.filter((t) => !t.snack && !t.hit).map((t) => ({ x: t.at - scroll, w: t.w, h: t.h, name: t.name })) }),
  }

  sackSize()
  resize()
  new ResizeObserver(resize).observe(game)
  requestAnimationFrame((now) => { last = now; frame(now) })
})()
