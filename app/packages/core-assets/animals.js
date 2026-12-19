function face(animal) {
  const colors = { goat: ['#fff1dd', '#ba9a82', '#efafae'], sheep: ['#fff8e7', '#9a705c', '#efbcac'], bear: ['#cca173', '#936146', '#f2c398'], rabbit: ['#e7cdb3', '#b78b79', '#f2ada9'] }
  const [fur, detail, nose] = colors[animal]
  const rabbit = animal === 'rabbit'
  return `<svg viewBox="0 0 160 150" aria-hidden="true">
    ${rabbit ? `<ellipse cx="57" cy="45" rx="13" ry="35" fill="${fur}" transform="rotate(-14 57 45)"/><ellipse cx="103" cy="45" rx="13" ry="35" fill="${fur}" transform="rotate(14 103 45)"/><ellipse cx="57" cy="42" rx="6" ry="22" fill="${nose}" transform="rotate(-14 57 42)"/><ellipse cx="103" cy="42" rx="6" ry="22" fill="${nose}" transform="rotate(14 103 42)"/>` : `<ellipse cx="37" cy="56" rx="21" ry="16" fill="${detail}" transform="rotate(24 37 56)"/><ellipse cx="123" cy="56" rx="21" ry="16" fill="${detail}" transform="rotate(-24 123 56)"/>`}
    <ellipse cx="80" cy="84" rx="53" ry="48" fill="${fur}"/>
    ${animal === 'goat' ? `<path d="M51 52q-9-15 0-32 1 13 14 23m30 0q13-10 14-23 9 17 0 32" fill="${detail}"/><path d="M68 120h24q-4 22-13 23-8-6-11-23Z" fill="${fur}"/>` : ''}
    ${animal === 'sheep' ? `<ellipse cx="80" cy="87" rx="34" ry="37" fill="${detail}"/><g fill="${fur}"><circle cx="59" cy="51" r="15"/><circle cx="77" cy="45" r="16"/><circle cx="98" cy="50" r="15"/></g>` : ''}
    <circle cx="62" cy="81" r="4.2" fill="#3e313b"/><circle cx="98" cy="81" r="4.2" fill="#3e313b"/>
    <ellipse cx="80" cy="106" rx="28" ry="17" fill="${nose}"/>
    <path d="M76 103q4-4 8 0l-4 4Zm-6 8q10 8 20 0" fill="#62443c" stroke="#62443c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`
}

const portrait = (art) => `<svg viewBox="0 0 160 150" aria-hidden="true">${art}</svg>`

const portraits = {
  goat: face('goat'),
  sheep: face('sheep'),
  horse: portrait(`
    <path d="M102 27q28 4 22 37l11 83H81l-2-105Z" fill="#4b302b"/>
    <path d="M66 99q7-16 27-21l19 68H49Z" fill="#a76346"/>
    <path d="M51 52C40 43 37 21 43 10q18 9 25 30m24-1q9-20 28-26 3 26-13 40" fill="#a76346" stroke="#804b3a" stroke-width="2" stroke-linejoin="round"/>
    <path d="M47 19q13 7 18 21l-9 6q-10-11-9-27m67 1q-2 16-11 26l-8-5q6-14 19-21" fill="#dda284"/>
    <path d="M48 64c-2-25 15-36 34-36 25 0 38 15 35 36-2 17-12 26-13 44-2 18-11 28-25 28s-24-12-26-29c-1-16-5-31-5-43Z" fill="#bd7b54"/>
    <path d="M62 36q15-17 36-8 17 5 21 25-13-11-22-15-14 14-32 19 7-8 9-14-7 4-14 9Z" fill="#4b302b"/>
    <path d="M81 52q8 16 3 31l-4 18-10-3q2-23 11-46Z" fill="#ffe8cd"/>
    <ellipse cx="78" cy="114" rx="26" ry="19" fill="#795047"/>
    <g fill="#342624"><circle cx="59" cy="69" r="4"/><circle cx="100" cy="69" r="4"/><ellipse cx="65" cy="110" rx="4.2" ry="3"/><ellipse cx="91" cy="110" rx="4.2" ry="3"/></g>
    <path d="M72 122q6 4 13 0" fill="none" stroke="#392827" stroke-width="2" stroke-linecap="round"/>
  `),
  cow: portrait(`
    <path d="M47 63Q13 57 13 40q19-7 37 11m63 12q34-6 34-23-19-7-37 11" fill="#52433f"/>
    <path d="M40 49q-9-13-3-30 4 11 19 24m64 6q9-13 3-30-4 11-19 24" fill="#e2c6a0"/>
    <path d="M29 81c0-32 23-46 51-46s51 14 51 46-21 50-51 50-51-18-51-50Z" fill="#fff7e9"/>
    <path d="M30 74q4-23 27-34 16 19 1 37-12 15-28 7m100-14q-4-15-20-25-12 12-6 24 7 14 26 12" fill="#52433f"/>
    <path d="M44 106q0-17 36-17t36 17v9q0 18-36 18t-36-18Z" fill="#e6a6a6"/>
    <g fill="#392c32"><circle cx="58" cy="79" r="4.2"/><circle cx="102" cy="79" r="4.2"/><ellipse cx="65" cy="108" rx="4.1" ry="3"/><ellipse cx="95" cy="108" rx="4.1" ry="3"/></g>
    <path d="M72 118q8 5 16 0" fill="none" stroke="#844f58" stroke-width="2" stroke-linecap="round"/>
  `),
  pig: portrait(`
    <path d="M42 61Q17 49 23 20q25 2 41 29m54 12q25-12 19-41-25 2-41 29" fill="#e99c9f" stroke="#ba696e" stroke-width="2" stroke-linejoin="round"/>
    <path d="M28 28q16 4 25 19l-13 6q-11-10-12-25m104 0q-16 4-25 19l13 6q11-10 12-25" fill="#c97680"/>
    <path d="M26 84c0-30 22-47 54-47s54 17 54 47-22 47-54 47-54-17-54-47Z" fill="#f3b6b4"/>
    <ellipse cx="80" cy="97" rx="28" ry="19" fill="#da838d"/>
    <g fill="#49313c"><circle cx="53" cy="79" r="4.1"/><circle cx="107" cy="79" r="4.1"/><ellipse cx="71" cy="97" rx="4" ry="5"/><ellipse cx="89" cy="97" rx="4" ry="5"/></g>
    <path d="M73 120q7 4 14 0" fill="none" stroke="#9d535d" stroke-width="2" stroke-linecap="round"/>
  `),
  hen: portrait(`
    <path d="M63 51q-12-14-7-21 7-8 17 6-5-25 5-25 9-1 12 21 8-17 16-12 9 6-3 28Z" fill="#bd5747"/>
    <path d="M58 78q-1-22 14-33 18-13 37-2 17 12 17 37-1 18-23 29 19 12 18 30H32q3-17 26-26c-13-10-14-29 0-35Z" fill="#f8ebd0"/>
    <path d="M118 74q15-2 26 8l-22 12-8-9Z" fill="#e1a64e" stroke="#b07933" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M112 90q7 2 12-1 6 13-5 16-11 3-7-15Z" fill="#bd5747"/>
    <path d="M58 87q15 6 22 19-12 9-28 2m7 9q11 5 20 2" fill="none" stroke="#d4b68c" stroke-width="3" stroke-linecap="round"/>
    <circle cx="107" cy="69" r="4.6" fill="#382d2d"/>
  `),
  duck: portrait(`
    <path d="M57 114v17m43-17v17" stroke="#a96539" stroke-width="5" stroke-linecap="round"/>
    <path d="M56 129q8 0 19 8-10 4-28 3-4-7 9-11m43 0q8 0 19 8-10 4-28 3-4-7 9-11" fill="#d9924e"/>
    <path d="M15 80q13 7 31 3c14-3 26-18 38-19 18-3 36 7 40 20 8 24-18 39-48 39-27 0-54-13-61-43Z" fill="#b8b8b6"/>
    <path d="M32 90q23-10 49-3c10 4 7 13-1 17-14 9-37 1-48-14Z" fill="#888697"/>
    <path d="M46 91q13 0 23 7" fill="none" stroke="#fff3db" stroke-width="4" stroke-linecap="round"/>
    <path d="M74 84q12-10 11-27l29-2q3 14 10 33c-13 15-34 16-50-4Z" fill="#7d5445"/>
    <path d="M85 55l29 3 1 10q-14 5-31-3Z" fill="#fff3db"/>
    <path d="M81 46c0-16 11-28 27-28 18 0 28 14 26 29-2 13-13 19-27 18S81 56 81 46Z" fill="#39776c"/>
    <path d="M129 41q7 3 15 5 11 3 7 8-5 6-23 2-6-4 1-15Z" fill="#edbf58"/>
    <circle cx="118" cy="39" r="3.9" fill="#342c36"/>
  `),
  rabbit: face('rabbit'),
  bear: face('bear'),
  donkey: portrait(`
    <path d="M52 64Q28 38 34 10q20 3 35 46m38 8q24-26 18-54-20 3-35 46" fill="#8e8997" stroke="#716776" stroke-width="2" stroke-linejoin="round"/>
    <path d="M40 19q11 7 20 34l-6 4q-14-18-14-38m80 0q-11 7-20 34l6 4q14-18 14-38" fill="#d1aab1"/>
    <path d="M56 111q-8 21-13 32h74q-5-11-13-32Z" fill="#807887"/>
    <path d="M42 78q-2-31 38-33 40 2 38 33-1 14-9 26l-3 18q-9 13-26 13t-26-13l-3-18q-8-12-9-26Z" fill="#a19baa"/>
    <path d="M63 51q8-17 20-18-3 7-3 11 9-7 15-5-1 12-18 20Z" fill="#5b505f"/>
    <ellipse cx="80" cy="112" rx="28" ry="21" fill="#ded1cb"/>
    <g fill="#443741"><circle cx="59" cy="78" r="4.1"/><circle cx="101" cy="78" r="4.1"/><ellipse cx="68" cy="111" rx="3.6" ry="2.7"/><ellipse cx="92" cy="111" rx="3.6" ry="2.7"/></g>
    <path d="M74 122q6 3 12 0" fill="none" stroke="#72606a" stroke-width="2" stroke-linecap="round"/>
  `),
  turkey: portrait(`
    <path d="M62 112C28 105 11 82 12 62q0-20 17-21-3-22 15-26 15-2 24 13 8-22 26-20 18 3 20 25 20-11 30 5 10 13-2 33 15 10 1 28-16 17-46 18Z" fill="#a76b55"/>
    <path d="M85 94q-35-16-56-53m57 53Q58 62 46 19m42 75 4-80m0 80q30-34 40-57m-35 58q26-12 47-21" fill="none" stroke="#d8a581" stroke-width="4" stroke-linecap="round"/>
    <path d="M61 124v13m33-13v13m-41 0h17m16 0h17" fill="none" stroke="#a87048" stroke-width="4" stroke-linecap="round"/>
    <path d="M37 110c-2-22 14-38 38-39 28-2 46 16 43 36-2 17-16 25-41 25s-38-7-40-22Z" fill="#6a4d56"/>
    <path d="M69 94q24-9 35 11-8 18-28 15" fill="none" stroke="#ad7768" stroke-width="4" stroke-linecap="round"/>
    <path d="M48 111q-14-9-11-24 4-17 0-28-2-12 9-15 13-4 18 7 4 9-5 17-7 7-4 23 3 15-7 20Z" fill="#a99ab7"/>
    <path d="M39 56q-10 2-16 8l17 6 5-7Z" fill="#e5b861"/>
    <path d="M39 65q-12 11-6 20 7 7 13-6l1-11Z" fill="#bd665c"/>
    <circle cx="48" cy="55" r="3.4" fill="#392d37"/>
  `),
  alpaca: portrait(`
    <path d="M57 53Q44 24 47 12q17 6 24 34m26 1q7-28 24-34 3 12-10 41" fill="#dec2a3" stroke="#bd997b" stroke-width="2" stroke-linejoin="round"/>
    <path d="M54 23q8 6 12 24l-7 3q-5-13-5-27m60 1q-8 6-12 24l7 3q5-13 5-27" fill="#bd8e85"/>
    <path d="M54 80q-8 23-5 63h58q-13-27-3-55Z" fill="#e7d1b5"/>
    <path d="M51 69c0-18 14-31 35-31 22 0 35 12 36 29 11 1 17 8 13 18-6 15-25 16-36 14-23 6-48-6-48-30Z" fill="#f5e3c8"/>
    <path d="M49 61q-9-14 2-23 7-8 16-3 4-12 17-11 9 0 12 9 12-5 18 4 10 1 11 12 0 8-7 11-8 3-15-2-8 9-18 3-8 7-17 1-10 6-19-1Z" fill="#fbefd9"/>
    <path d="M101 69q14-3 27 2c8 3 9 8 3 15s-22 10-31 4" fill="#d4b29b"/>
    <circle cx="101" cy="65" r="3.8" fill="#4b3840"/>
    <path d="M122 74q5-3 7 0m-12 9q5 2 9 0" fill="none" stroke="#70505a" stroke-width="1.9" stroke-linecap="round"/>
  `),
  dog: portrait(`
    <path d="M55 97q-25 20-26 45h102q-1-25-26-45Z" fill="#555360"/>
    <path d="M57 105q7 22 23 35 17-13 23-35Z" fill="#f8edde"/>
    <path d="M32 64Q15 48 21 18q24 0 41 30m66 16q17-16 11-46-24 0-41 30" fill="#504b57" stroke="#403744" stroke-width="2" stroke-linejoin="round"/>
    <path d="M28 27q13 2 25 22l-13 8q-12-11-12-30m104 0q-13 2-25 22l13 8q12-11 12-30" fill="#ac8795"/>
    <path d="M31 75q0-40 49-40t49 40q0 37-49 51-49-14-49-51Z" fill="#514c59"/>
    <path d="M79 36q8 12 13 36 3 7 16 12 14 12 2 26-12 13-30 16-19-3-30-16-12-14 2-26 14-5 16-12 3-22 11-36Z" fill="#fff3df"/>
    <g fill="#312733"><circle cx="55" cy="70" r="4.3"/><circle cx="105" cy="70" r="4.3"/><path d="M69 90q1-6 11-6 11 0 11 6-2 8-11 10-9-2-11-10Z"/></g>
    <path d="M72 108q8 14 16 0" fill="#d69196"/>
    <path d="M66 106q6 7 14 0 8 7 14 0" fill="none" stroke="#795860" stroke-width="2" stroke-linecap="round"/>
  `),
}

export const animalPortrait = (id) => portraits[id]
export const animalPhoto = (id) => new URL(`./photos/${id}.jpg`, import.meta.url).href
