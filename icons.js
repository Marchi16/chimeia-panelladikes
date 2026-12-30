const shapes = {
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 save:'<path d="M5 5Q5 3 7 3H17Q19 3 19 5V21L12 16.4 5 21Z"/>',
 moon:'<path d="M20.9 13A9 9 0 0 1 11 3a9 9 0 1 0 9.9 10Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2V4M12 20V22M2 12H4M20 12H22M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 hat:'<path d="m1 9 11-5 11 5-11 5ZM5 11v6q7 5 14 0v-6m3-1v6"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 pen:'<path d="m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-7 2ZM14 5l5 5M4 15l5 5"/>',
 chart:'<path d="M4 20V10m8 10V4m8 16v-7" stroke-width="3"/>',
 play:'<path fill="currentColor" d="M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1Z" stroke="none"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2" stroke-width="2.4"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 doc:'<path d="M6 2h8l5 5v15H5V2ZM14 2v6h5M9 12h6M9 16h6"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><circle cx="5" cy="12" r="3"/><path d="m8 11 7-5M8 13l7 5"/>'
};
function icon(key, size=20, fill=false){
 return `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${shapes[key]}</svg>`
}
const drawings={
 atom:'<g transform="translate(24 24)"><ellipse rx="21" ry="8"/><ellipse rx="21" ry="8" transform="rotate(60)"/><ellipse rx="21" ry="8" transform="rotate(-60)"/></g><circle cx="24" cy="24" r="3" fill="currentColor"/>',
 molecule:'<path d="m14 14 9 8m5 7 6 6M28 20l7-7m-17 16-6 6"/><circle cx="23" cy="24" r="7" fill="#74dfc9"/><circle cx="10" cy="10" r="5"/><circle cx="38" cy="10" r="5"/><circle cx="9" cy="38" r="5"/><circle cx="37" cy="38" r="5" fill="#74dfc9"/>',
 fire:'<path d="M23 4c2 6-2 10-6 15-2-2-3-4-3-6C-1 32 14 44 24 44c15 0 23-19 10-29q0 5-4 7Q33 10 23 4Z" fill="#ffb167"/><path d="M24 25q0 3-5 8t5 11q12-2 0-19Z" fill="#fff5c3"/>',
 gauge:'<path d="M7 36a20 20 0 1 1 34 0ZM24 28l10-12M10 26h3m-1-10 3 2m9-7v3m14 12h-3"/><circle cx="24" cy="28" r="3" fill="currentColor"/>',
 scale:'<path d="M5 12h38M24 6v35m-10 0h20M4 29l7-17 7 17M30 29l7-17 7 17"/><path d="M4 29h14q-7 12-14 0ZM30 29h14q-7 12-14 0Z" fill="#f3a5cf"/>',
 flask:'<path d="M16 5h16M20 5v14L7 38q-3 5 3 5h28q6 0 3-5L28 19V5"/><path d="M13 30q5-3 10 0t12 0l6 8q3 5-3 5H10q-6 0-3-5Z" fill="#72dcd4"/><path d="M28 12h-4m4 5h-3"/>',
 bolt:'<path d="M29 3 8 28h13l-2 17 21-26H26Z" fill="#ffcc66"/>',
 ring:'<path d="m8 16 16-9 16 9v18l-16 9-16-9ZM24 7V2M8 16l-5-3m37 21 5 3"/><circle cx="24" cy="25" r="10"/>',
 tube:'<g transform="rotate(30 24 24)"><path d="M13 5h22M16 5v30a8 8 0 0 0 16 0V5M16 13h6m-6 6h4"/><path d="M16 26q4-3 8 0t8 0v9a8 8 0 0 1-16 0Z" fill="#8cbefa"/></g>'
}
function drawing(c){
 return `<span class="art ${c.color}"><svg width="41" height="41" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${drawings[c.symbol]}</svg></span>`
}
