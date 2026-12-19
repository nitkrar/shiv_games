export const card = `<ellipse cx="230" cy="158" rx="126" ry="25" fill="#e8c6a3"/><ellipse cx="222" cy="138" rx="88" ry="29" fill="#fff7e4" stroke="#cda983" stroke-width="3"/>
<ellipse cx="222" cy="138" rx="66" ry="18" fill="#f4e6cf"/>
<path d="M191 111q11-11 25-1 12-10 24-1 19 13 5 39-9 14-29 8-20 5-28-10-13-23 3-35Z" fill="#d97562"/>
<path d="M215 110q0-14 9-20" fill="none" stroke="#815746" stroke-width="4" stroke-linecap="round"/><path d="M219 102q14-21 29-10-9 13-29 10Z" fill="#73a178"/>
<path d="M280 89h47l-7 56q-16 14-33 0Z" fill="#81b5c0"/><ellipse cx="303.5" cy="89" rx="23.5" ry="7" fill="#acd5d9"/><path d="M324 99h7q18 0 13 16-3 12-22 11" fill="none" stroke="#81b5c0" stroke-width="6"/>
<path d="M116 124q-13-12-20 0-4 9 13 18l38 18q7 3 9-3 1-4-5-7l-33-14q3-7-2-12Z" fill="#b39bcf"/>
<path d="M156 75v13m-6-6h12m196-16v17m-8-8h16" stroke="#b78f65" stroke-width="2.5" stroke-linecap="round"/>`

const foods = {
  apple: '<path d="M50 30c-8-6-26-8-33 6-8 16 0 40 12 49 7 5 14 4 21 1 7 3 14 4 21-1 12-9 20-33 12-49-7-14-25-12-33-6Z" fill="#d9584a"/><path d="M50 30q0-12 8-18" stroke="#7a4e3a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M55 22q14-14 26-4-11 12-26 4Z" fill="#6aa064"/><path d="M27 45q4-8 12-9" stroke="#f3a196" stroke-width="5" fill="none" stroke-linecap="round"/>',
  cup: '<path d="M22 26h46l-6 58q-1 8-9 8H37q-8 0-9-8Z" fill="#81b5c0"/><ellipse cx="45" cy="26" rx="23" ry="7" fill="#e9f6f7" stroke="#81b5c0" stroke-width="3"/><path d="M66 38h6q14 0 11 15-2 11-17 11" fill="none" stroke="#81b5c0" stroke-width="7" stroke-linecap="round"/><path d="M33 40v30" stroke="#b6dbe0" stroke-width="5" stroke-linecap="round"/>',
  spoon: '<ellipse cx="38" cy="32" rx="16" ry="21" transform="rotate(-35 38 32)" fill="#b39bcf"/><path d="M47 45 80 84" stroke="#b39bcf" stroke-width="9" stroke-linecap="round"/><ellipse cx="35" cy="29" rx="6" ry="10" transform="rotate(-35 35 29)" fill="#d8c9ea"/>',
  banana: '<path d="M18 30q4 40 40 48 22 4 32-8-2-6-8-4-24 8-42-10-10-12-12-28-6-6-10 2Z" fill="#f2cd4f" stroke="#c49a2a" stroke-width="3" stroke-linejoin="round"/><path d="M16 30l-2-8 6-1 2 7" fill="#7a5a32"/><path d="M30 42q8 22 30 28" stroke="#fbe7a1" stroke-width="4" fill="none" stroke-linecap="round"/>',
  cracker: '<rect x="18" y="18" width="64" height="64" rx="10" fill="#e9b768" stroke="#b9853e" stroke-width="3"/><g fill="#b9853e"><circle cx="35" cy="35" r="3.5"/><circle cx="50" cy="35" r="3.5"/><circle cx="65" cy="35" r="3.5"/><circle cx="35" cy="50" r="3.5"/><circle cx="50" cy="50" r="3.5"/><circle cx="65" cy="50" r="3.5"/><circle cx="35" cy="65" r="3.5"/><circle cx="50" cy="65" r="3.5"/><circle cx="65" cy="65" r="3.5"/></g>',
  berries: '<g fill="#4f62b8"><circle cx="34" cy="60" r="17"/><circle cx="66" cy="60" r="17"/><circle cx="50" cy="34" r="17"/></g><g fill="#8fa0e6"><circle cx="29" cy="55" r="4"/><circle cx="61" cy="55" r="4"/><circle cx="45" cy="29" r="4"/></g><path d="M47 22l3-5 3 5M31 48l3-5 3 5M63 48l3-5 3 5" stroke="#2f3d7d" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
}

export const foodArt = (label) => `<svg viewBox="0 0 100 100" aria-hidden="true">${foods[label.toLowerCase()]}</svg>`
