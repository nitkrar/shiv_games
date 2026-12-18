const paths = {
  settings: '<path d="M4 7h5m4 0h7M4 17h9m4 0h3"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  play: '<path d="M9 6.5a1 1 0 0 0-1.5.9v9.2a1 1 0 0 0 1.5.9l7.5-4.6a1 1 0 0 0 0-1.8z" fill="currentColor" stroke="none"/>',
  heart: '<path d="M12 20s-8-4.8-8-10a4.3 4.3 0 0 1 8-2.2A4.3 4.3 0 0 1 20 10c0 5.2-8 10-8 10Z"/>',
  shield: '<path d="M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
  back: '<path d="m12 5-7 7 7 7M5 12h14"/>',
  restart: '<path d="M20 8V3m0 5h-5m5 0a8 8 0 1 0 .3 7"/>',
}

export const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`

export function logo() {
  return '<svg viewBox="0 0 46 46" aria-hidden="true"><rect width="46" height="46" rx="15" fill="#f9dfaa"/><path d="M23 12c4-7 10-4 10 2 7-1 10 6 4 10 4 6-1 11-7 8-2 7-9 8-12 1-7 3-12-3-8-8-6-4-3-11 4-10-1-7 6-10 9-3Z" fill="#eaa052"/><circle cx="23" cy="22" r="5.8" fill="#fff5d5"/><path d="M21 22q2 2 4 0" fill="none" stroke="#a26335" stroke-width="1.2" stroke-linecap="round"/></svg>'
}

export const barn = `<path d="M149 166v-59l30-38 51-23 51 23 30 38v59Z" fill="#d76853"/>
<path d="m142 109 34-42 54-24 54 24 34 42" fill="none" stroke="#783a37" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M161 111v54m17-77v77m18-90v90m68-90v90m18-77v77m17-54v54" stroke="#bc5548" stroke-width="2.2" opacity=".55"/>
<path d="M218 74h24v25h-24z" fill="#793d3a" stroke="#fff2d8" stroke-width="4" stroke-linejoin="round"/>
<path d="M230 75v23m-11-11h22" stroke="#fff2d8" stroke-width="2"/>
<path d="M198 165v-47h64v47" fill="#a95144" stroke="#fff0d5" stroke-width="4.5" stroke-linejoin="round"/>
<path d="m200 120 60 43m0-43-60 43m30-44v46m-81 1h162" stroke="#fff0d5" stroke-width="4" stroke-linecap="round"/>`

const rain = `<path d="M0 143q52-21 110 1t115-6q94-30 235 10v52H0" fill="#c5def0"/>
<path d="M0 163q85-19 150 0t143-3q93-14 167 2v38H0" fill="#bacee9"/>
<ellipse cx="232" cy="167" rx="112" ry="20" fill="#8fb9da"/><ellipse cx="232" cy="167" rx="83" ry="11.5" fill="none" stroke="#dbedfa" stroke-width="2.5"/><ellipse cx="232" cy="167" rx="52" ry="6.5" fill="none" stroke="#bddef3" stroke-width="2"/>
<path d="M91 58h60c18 0 19-22 1-23-1-18-27-23-36-7-10-6-25 0-26 11-15 2-15 18 1 19Zm224-11h51c14 0 14-18 1-19-4-16-24-18-32-5-8-3-18 1-18 9-11 0-13 15-2 15Z" fill="#f4f9fc" opacity=".87"/>
<path d="m108 77-5 9m27-12-6 11m32-13-6 11m164-18-5 9m29-11-5 9m31-11-6 10m-250 34-5 9m244-22-7 13m-190 10-5 10m177-11-5 9" fill="none" stroke="#679ac5" stroke-width="3.2" stroke-linecap="round"/>
<g class="rain-umbrella"><path d="M230 50v88c0 21 29 22 29 1" fill="none" stroke="#544c65" stroke-width="6" stroke-linecap="round"/>
<path d="M148 110a83 68 0 0 1 164 0q-20-15-40 0-22-14-42 0-21-14-42 0-20-15-40 0Z" fill="#fac567"/>
<path d="M188 110q0-52 42-69-23 25-20 62-12 0-22 7Zm42-69q42 17 42 69-12-7-23-7-1-40-19-62Z" fill="#eaa259"/>
<path d="M148 110a83 68 0 0 1 164 0q-20-15-40 0-22-14-42 0-21-14-42 0-20-15-40 0Z" fill="none" stroke="#a86f4a" stroke-width="2.2" stroke-linejoin="round"/>
<path d="M230 42v-8" stroke="#544c65" stroke-width="4" stroke-linecap="round"/></g>
<path d="m127 144 4 5m208-5-4 4m-215 7h6m217-1h6" stroke="#f4faff" stroke-width="3" stroke-linecap="round"/>`

const barnScene = `<circle cx="330" cy="46" r="23" fill="#f6cd7e"/>
<path d="M73 53h54q8 0 8-7t-9-8q-3-15-18-13-10 1-15 12-14-4-17 6-14 0-13 6 0 4 10 4Zm277 23h44q14 0 14-8-1-7-11-7-4-12-16-10-10 0-14 9-13-2-17 5-12 0-12 5t12 6Z" fill="#fff6e0"/>
<path d="M0 135q107-50 212-9 53 22 116-12 63-27 132 14v72H0" fill="#d6dba6"/>
<path d="M0 155q90-38 174 0t133-1q76-27 153 2v44H0" fill="#b5c591"/>
<path d="M0 176q97-17 184-3 61 11 129-4 84-19 147 2v29H0" fill="#a6b883"/>
<path d="M217 165h26q4 14 31 35h-86q23-22 29-35Z" fill="#dfc097"/>
<path d="M88 155v21m27-26v23m25-25v23m-62-8 70-7m-70 15 70-8m175-10v22m25-18v23m24-17v20m-57-20 65 10m-65-3 65 11" stroke="#fcf1d4" stroke-width="4.5" stroke-linecap="round"/>
${barn}
<path d="m50 176 4-6m0 6 4-5m342-5 4-6m1 6 5-5m-65 27 3-5m0 5 4-4" stroke="#7e976d" stroke-width="2" stroke-linecap="round"/>`

export const trianglePath = 'M50 11Q54 10 57 16l33 61q4 9-6 10H17q-11 0-6-10l32-61q3-5 7-5Z'

const shapes = `<path d="M118 62q15-22 53-24l151-4q41 1 49 27l19 65q9 33-39 38l-230 8q-38 0-36-28Z" fill="#c8b2e2" opacity=".65" transform="translate(0 6)"/>
<path d="M118 62q15-22 53-24l151-4q41 1 49 27l19 65q9 33-39 38l-230 8q-38 0-36-28Z" fill="#f8efff" stroke="#c6b1de" stroke-width="2"/>
<circle cx="153" cy="105" r="33" fill="#efe1fb" stroke="#b9a0cf" stroke-width="2" stroke-dasharray="4 5"/>
<rect x="202" y="72" width="66" height="66" rx="14" fill="#efe1fb" stroke="#b9a0cf" stroke-width="2" stroke-dasharray="4 5"/>
<path d="${trianglePath}" transform="translate(274 60) scale(.9)" fill="#efe1fb" stroke="#b9a0cf" stroke-width="2.2" stroke-dasharray="4 5"/>
<g transform="translate(139 103)"><circle cy="5" r="31" fill="#40698b"/><circle r="31" fill="#649cc4"/><path d="M-21-9a23 23 0 0 1 18-14" stroke="#9bc6e1" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
<g transform="rotate(-9 230 105)"><rect x="199" y="75" width="66" height="66" rx="14" fill="#b88037"/><rect x="199" y="69" width="66" height="66" rx="14" fill="#f5c263"/><path d="M208 91v-6q0-7 7-7h19" fill="none" stroke="#ffdea0" stroke-width="3.5" stroke-linecap="round"/></g>
<g transform="translate(281 54) rotate(10 50 50) scale(.88)"><path d="${trianglePath}" transform="translate(0 6)" fill="#a54e64"/><path d="${trianglePath}" fill="#dd8294"/><path d="m27 61 19-34" stroke="#f7adba" stroke-width="4" stroke-linecap="round"/></g>
<path d="M73 81v15m-7-7h14m320-28v18m-8-9h16m-36 102v12m-6-6h12" stroke="#a688c2" stroke-width="2.3" stroke-linecap="round"/>
<circle cx="93" cy="51" r="3" fill="#c3a5da"/><circle cx="409" cy="112" r="3" fill="#c3a5da"/>`

export function flower(x, y, scale, petal, center) {
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0 0q-8 24 0 63" fill="none" stroke="#43836d" stroke-width="5" stroke-linecap="round"/><path d="M-2 43Q-19 22-28 29q3 18 26 19m1 5q13-26 26-19-2 17-26 23" fill="#64a086"/><path d="M0-12C-24-38-40-10-18 0c-23 17 0 37 17 16 15 22 38 1 19-16C38-21 11-34 0-12Z" fill="${petal}"/><circle r="11" fill="${center}"/><path d="M-3 1q3 4 6 0" fill="none" stroke="#775941" stroke-width="1.4" stroke-linecap="round"/></g>`
}

const garden = `<path d="M0 134q68-39 145 0t145-9q76-43 170 13v62H0" fill="#bcdac4"/>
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

const snack = `<ellipse cx="230" cy="158" rx="126" ry="25" fill="#e8c6a3"/><ellipse cx="222" cy="138" rx="88" ry="29" fill="#fff7e4" stroke="#cda983" stroke-width="3"/>
<ellipse cx="222" cy="138" rx="66" ry="18" fill="#f4e6cf"/>
<path d="M191 111q11-11 25-1 12-10 24-1 19 13 5 39-9 14-29 8-20 5-28-10-13-23 3-35Z" fill="#d97562"/>
<path d="M215 110q0-14 9-20" fill="none" stroke="#815746" stroke-width="4" stroke-linecap="round"/><path d="M219 102q14-21 29-10-9 13-29 10Z" fill="#73a178"/>
<path d="M280 89h47l-7 56q-16 14-33 0Z" fill="#81b5c0"/><ellipse cx="303.5" cy="89" rx="23.5" ry="7" fill="#acd5d9"/><path d="M324 99h7q18 0 13 16-3 12-22 11" fill="none" stroke="#81b5c0" stroke-width="6"/>
<path d="M116 124q-13-12-20 0-4 9 13 18l38 18q7 3 9-3 1-4-5-7l-33-14q3-7-2-12Z" fill="#b39bcf"/>
<path d="M156 75v13m-6-6h12m196-16v17m-8-8h16" stroke="#b78f65" stroke-width="2.5" stroke-linecap="round"/>`

const scenes = { rain, barn: barnScene, shapes, garden, snack }

export function scene(name) {
  return `<svg class="scene" viewBox="0 0 460 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenes[name]}</svg>`
}

export function animalFace(animal) {
  const colors = { Goat: ['#fff1dd', '#ba9a82', '#efafae'], Sheep: ['#fff8e7', '#9a705c', '#efbcac'], Bear: ['#cca173', '#936146', '#f2c398'], Rabbit: ['#e7cdb3', '#b78b79', '#f2ada9'] }
  const [fur, detail, nose] = colors[animal]
  const rabbit = animal === 'Rabbit'
  return `<svg viewBox="0 0 160 150" aria-hidden="true">
    ${rabbit ? `<ellipse cx="57" cy="45" rx="13" ry="35" fill="${fur}" transform="rotate(-14 57 45)"/><ellipse cx="103" cy="45" rx="13" ry="35" fill="${fur}" transform="rotate(14 103 45)"/><ellipse cx="57" cy="42" rx="6" ry="22" fill="${nose}" transform="rotate(-14 57 42)"/><ellipse cx="103" cy="42" rx="6" ry="22" fill="${nose}" transform="rotate(14 103 42)"/>` : `<ellipse cx="37" cy="56" rx="21" ry="16" fill="${detail}" transform="rotate(24 37 56)"/><ellipse cx="123" cy="56" rx="21" ry="16" fill="${detail}" transform="rotate(-24 123 56)"/>`}
    <ellipse cx="80" cy="84" rx="53" ry="48" fill="${fur}"/>
    ${animal === 'Goat' ? `<path d="M51 52q-9-15 0-32 1 13 14 23m30 0q13-10 14-23 9 17 0 32" fill="${detail}"/><path d="M68 120h24q-4 22-13 23-8-6-11-23Z" fill="${fur}"/>` : ''}
    ${animal === 'Sheep' ? `<ellipse cx="80" cy="87" rx="34" ry="37" fill="${detail}"/><g fill="${fur}"><circle cx="59" cy="51" r="15"/><circle cx="77" cy="45" r="16"/><circle cx="98" cy="50" r="15"/></g>` : ''}
    <circle cx="62" cy="81" r="4.2" fill="#3e313b"/><circle cx="98" cy="81" r="4.2" fill="#3e313b"/>
    <ellipse cx="80" cy="106" rx="28" ry="17" fill="${nose}"/>
    <path d="M76 103q4-4 8 0l-4 4Zm-6 8q10 8 20 0" fill="#62443c" stroke="#62443c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`
}
