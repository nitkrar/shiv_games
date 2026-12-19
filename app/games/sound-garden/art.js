function flower(x, y, scale, petal, center) {
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0 0q-8 24 0 63" fill="none" stroke="#43836d" stroke-width="5" stroke-linecap="round"/><path d="M-2 43Q-19 22-28 29q3 18 26 19m1 5q13-26 26-19-2 17-26 23" fill="#64a086"/><path d="M0-12C-24-38-40-10-18 0c-23 17 0 37 17 16 15 22 38 1 19-16C38-21 11-34 0-12Z" fill="${petal}"/><circle r="11" fill="${center}"/><path d="M-3 1q3 4 6 0" fill="none" stroke="#775941" stroke-width="1.4" stroke-linecap="round"/></g>`
}

export const card = `<path d="M0 134q68-39 145 0t145-9q76-43 170 13v62H0" fill="#bcdac4"/>
<path d="M0 163q62-32 138-8t166-9q76-23 156 7v47H0" fill="#a6cdb2"/>
<path d="M0 177q88-15 166 1t160-3q61-11 134 0v25H0" fill="#9cc2a8"/>
<path d="M79 64v-17l16-4v17M342 34v19m0-19q12 3 13 9m34 43V69l13-4v17" fill="none" stroke="#548d79" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
<g fill="#548d79"><ellipse cx="75" cy="65" rx="5" ry="3.6" transform="rotate(-20 75 65)"/><ellipse cx="91" cy="61" rx="5" ry="3.6"/><ellipse cx="338" cy="54" rx="5" ry="3.6"/><ellipse cx="385" cy="87" rx="5" ry="3.6"/><ellipse cx="398" cy="83" rx="5" ry="3.6"/></g>
${flower(123, 105, .97, '#cf819f', '#ffe0a0')}
${flower(230, 84, 1.38, '#f3bf66', '#fae0a0')}
${flower(329, 107, .95, '#9c8ac6', '#fff0ae')}
${flower(62, 150, .38, '#f4e5c1', '#e8b66c')}
${flower(405, 151, .45, '#f4e5c1', '#e8b66c')}
<g fill="#f0f7e9"><circle cx="145" cy="50" r="4"/><circle cx="294" cy="62" r="4"/><circle cx="269" cy="39" r="3"/><circle cx="62" cy="109" r="3"/></g>`

const art = {
  bell: `
    <path d="M52 28v-7a12 12 0 0 1 24 0v7" stroke="#976646" stroke-width="7" fill="none"/>
    <path d="M56 103h16v5a8 8 0 0 1-16 0Z" fill="#976646"/>
    <path d="M33 79c4-12 1-29 10-41 10-14 32-14 42 0 9 12 6 29 10 41l9 12q5 9-7 10H31q-12-1-7-10Z" fill="#f0bd66" stroke="#a87548" stroke-width="3" stroke-linejoin="round"/>
    <path d="M30 89h68" stroke="#d3924e" stroke-width="5" stroke-linecap="round"/>
    <path d="M48 51q2-8 10-10" stroke="#ffe1a1" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  guitar: `
    <g transform="rotate(31 64 64)">
      <path d="M47 64q-11 0-14 12c-2 8-11 12-11 25 0 16 16 24 42 24s42-8 42-24c0-13-9-17-11-25q-3-12-14-12c-6 0-7 6-17 6s-11-6-17-6Z" fill="#df9662" stroke="#965c45" stroke-width="3"/>
      <path d="M57 17h14v68H57z" fill="#845a49"/><path d="M53 3h22v23H53z" fill="#b27859" stroke="#845a49" stroke-width="2"/>
      <circle cx="64" cy="88" r="11" fill="#654438"/><path d="M50 108h28" stroke="#845a49" stroke-width="6" stroke-linecap="round"/>
      <path d="M61 19v87m6-87v87" stroke="#ffefd3" stroke-width="1.4"/>
    </g>`,
  drum: `
    <path d="M23 58h82l-7 43q-2 15-34 15t-34-15Z" fill="#bc716b" stroke="#91534f" stroke-width="3"/>
    <path d="m36 73 8 32 12-28 9 32 10-32 11 28 8-33" fill="none" stroke="#ffe6ae" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="64" cy="59" rx="43" ry="15" fill="#f9ddb0" stroke="#91534f" stroke-width="3"/>
    <path d="m29 15 43 44m27-44L63 46" stroke="#8c624a" stroke-width="6" stroke-linecap="round"/>
    <circle cx="72" cy="59" r="5" fill="#c49668"/><circle cx="63" cy="46" r="5" fill="#c49668"/>`,
  piano: `
    <rect x="10" y="32" width="108" height="65" rx="10" fill="#756487" stroke="#524664" stroke-width="3"/>
    <path d="M16 48h96v36q0 6-6 6H22q-6 0-6-6Z" fill="#fff6df"/>
    <path d="M32 48v41m16-41v41m16-41v41m16-41v41m16-41v41" stroke="#a99bae" stroke-width="1.8"/>
    <path d="M27 48h10v25H27zm16 0h10v25H43zm32 0h10v25H75zm16 0h10v25H91z" fill="#4b4058"/>
    <path d="M24 39h21" stroke="#c8b4d6" stroke-width="2.5" stroke-linecap="round"/>`,
  xylophone: `
    <path d="m31 56 69-5m-70 45 70-21" stroke="#936a56" stroke-width="8" stroke-linecap="round"/>
    <rect x="22" y="43" width="13" height="60" rx="5" fill="#d88889" stroke="#a65b67" stroke-width="2"/>
    <rect x="41" y="47" width="13" height="51" rx="5" fill="#e9b468" stroke="#ad7941" stroke-width="2"/>
    <rect x="60" y="51" width="13" height="43" rx="5" fill="#eccc76" stroke="#ad8548" stroke-width="2"/>
    <rect x="79" y="54" width="13" height="35" rx="5" fill="#8db89d" stroke="#5c8e75" stroke-width="2"/>
    <rect x="98" y="57" width="12" height="27" rx="5" fill="#83adc6" stroke="#537f9a" stroke-width="2"/>
    <path d="m39 17 59 24" stroke="#986f51" stroke-width="4" stroke-linecap="round"/><circle cx="38" cy="16" r="7" fill="#a68ac5"/>`,
  tambourine: `
    <ellipse cx="64" cy="67" rx="46" ry="43" fill="#965d48"/>
    <circle cx="64" cy="59" r="44" fill="#e3a461" stroke="#a66b4b" stroke-width="3"/>
    <circle cx="64" cy="59" r="33" fill="#ffe6b7" stroke="#bb8151" stroke-width="2"/>
    <g fill="#fff1bd" stroke="#986d48" stroke-width="1.5">
      <ellipse cx="64" cy="16" rx="8" ry="4"/><ellipse cx="64" cy="102" rx="8" ry="4"/>
      <ellipse cx="22" cy="58" rx="4" ry="8"/><ellipse cx="106" cy="58" rx="4" ry="8"/>
      <ellipse cx="34" cy="29" rx="8" ry="4" transform="rotate(-45 34 29)"/><ellipse cx="94" cy="89" rx="8" ry="4" transform="rotate(-45 94 89)"/>
      <ellipse cx="94" cy="29" rx="8" ry="4" transform="rotate(45 94 29)"/><ellipse cx="34" cy="89" rx="8" ry="4" transform="rotate(45 34 89)"/>
    </g>`,
  maracas: `
    <g transform="rotate(-23 39 64)">
      <path d="M39 59v45" stroke="#956957" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="39" cy="42" rx="21" ry="27" fill="#85b391" stroke="#5a8971" stroke-width="3"/>
      <path d="M20 44q19 12 38 0" fill="none" stroke="#f7d48a" stroke-width="6"/>
    </g>
    <g transform="rotate(24 89 64)">
      <path d="M89 59v45" stroke="#956957" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="89" cy="42" rx="21" ry="27" fill="#dc8e83" stroke="#a05e60" stroke-width="3"/>
      <path d="M70 44q19 12 38 0" fill="none" stroke="#f7d48a" stroke-width="6"/>
    </g>`,
}

export function instrumentArt(instrument) {
  return `<svg viewBox="0 0 128 128" aria-hidden="true">${art[instrument]}</svg>`
}
