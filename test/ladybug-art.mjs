// Original, local vector illustrations for the story walk. Nothing is fetched.
const beetle = (x, y, angle = 0) => `<g transform="translate(${x} ${y}) rotate(${angle})">
  <ellipse cy="25" rx="55" ry="17" fill="#172a2c" opacity=".35"/>
  <path d="M-30 6l-20-19m20 28l-26 3m25 2l-16 18m59-32l18-20m-14 30l28 3m-30 5l18 18M30-6l17-16m-12 23l21-6" stroke="#1f2324" stroke-width="6" stroke-linecap="round" fill="none"/>
  <ellipse cx="26" cy="3" rx="23" ry="21" fill="#28262c"/>
  <ellipse cx="-13" rx="43" ry="31" fill="#e34c42" stroke="#912c32" stroke-width="3"/>
  <path d="M-54 0Q-9-7 26 0" stroke="#992730" stroke-width="3" fill="none"/>
  <path d="M-46-12q12-17 29-15" stroke="#ffa579" stroke-width="4" stroke-linecap="round" fill="none"/>
  <g fill="#342333"><circle cx="-25" cy="-14" r="8"/><circle cx="7" cy="-13" r="6"/><circle cx="-34" cy="13" r="7"/><circle cx="-2" cy="15" r="9"/></g>
  <circle cx="39" cy="-4" r="4" fill="#fff3c0"/>
</g>`;
const flower = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M0 70Q12 39 0 0M4 51Q-12 34-23 37m29 10Q16 37 30 37" fill="none" stroke="#507446" stroke-width="5"/>${Array.from({ length: 10 }, (_, i) => `<ellipse cy="-18" rx="6" ry="13" fill="${i % 2 ? '#ffdb56' : '#fac64a'}" transform="rotate(${i * 36})"/>`).join('')}<circle r="11" fill="#a86b32"/><circle cx="-3" cy="-3" r="3" fill="#ffdf7f"/></g>`;
const twig = (x, y, angle) => `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M-266 11 Q-49-9 244 1l40 11-38 12Q2 17-257 36l-30-6z" fill="#583e35"/><path d="M-275 18Q-36 0 247 8l23 4-31 4Q-16 10-272 28z" fill="#a06c4d"/><path d="M32 8l47-49 12 1-33 49" fill="#8a5b46"/></g>`;
const leaf = `<path d="M680 380Q742 289 913 367Q865 457 743 425L680 380z" fill="#80bd5a" stroke="#427742" stroke-width="5"/><path d="M661 383Q746 389 898 371m-131 12-32-39m76 34-29 42m68-45-22-30" fill="none" stroke="#4f8740" stroke-width="4" stroke-linecap="round"/>`;
const ripples = (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="#bedadc" stroke-width="3" opacity=".7"><ellipse rx="43" ry="11"/><ellipse rx="66" ry="19"/></g>`;

export function ladybugSvg(act) {
  if (![1, 2, 3].includes(act)) throw new RangeError('expected one of three acts');
  const rain = act === 2;
  const grains = Array.from({ length: 210 }, (_, i) => `<ellipse cx="${(i * 1187) % 1280}" cy="${(i * 317) % 720}" rx="${2 + i % 7}" ry="${1 + i % 3}" fill="${i % 2 ? '#835e43' : '#fff2c2'}" opacity=".19"/>`).join('');
  const puddle = 'M344 0C491 127 282 177 331 272S171 447 271 552 268 677 304 720H997C1068 622 950 558 1008 481S1055 329 983 267 1131 110 1053 0Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
    <defs><linearGradient id="earth" x2="0" y2="1"><stop stop-color="${rain ? '#a29981' : '#d4ab73'}"/><stop offset="1" stop-color="${rain ? '#6b7773' : '#8f9165'}"/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stop-color="${rain ? '#708899' : '#75a5a9'}"/><stop offset="1" stop-color="${rain ? '#3a5668' : '#477c8c'}"/></linearGradient></defs>
    <g transform="${rain ? 'translate(-160 -90) scale(1.32)' : act === 3 ? 'translate(-422 -86) scale(1.42)' : ''}"><rect width="1280" height="720" fill="url(#earth)"/>${grains}
    <path d="${puddle}" fill="url(#water)" stroke="${rain ? '#839594' : '#bcc8a0'}" stroke-width="12"/>
    <g fill="none" stroke="#d5e4d3" opacity=".45" stroke-width="4" stroke-linecap="round"><path d="M478 122q117 18 232-1m-38 55q81 5 133-8m-414 302q99 20 198 2m87 54q130 9 220-21m-533 91q76 13 123 8m149 51q197 10 293-16"/><path d="M472 241q98 17 159 2m166 28q88 5 125-6"/></g>
    <path d="M512 413Q480 397 489 376L509 346Q555 324 595 355L612 384Q622 402 590 415Z" fill="#56615d"/><path d="M489 376L509 346Q555 324 595 355L612 384Q558 396 489 376Z" fill="#9c9e8f"/>
    ${[[1096,312,1],[1151,278,.67],[1224,350,1.12],[1070,446,.72],[1171,455,1.25],[71,465,.66],[155,509,.53]].map(args => flower(...args)).join('')}
    ${act === 1 ? `${twig(412, 331, 6)}${beetle(259, 310, 8)}${ripples(851, 435)}` : ''}
    ${act === 2 ? `${twig(719, 494, -23)}${beetle(546, 353, 8)}${[[403,208],[691,262],[782,391],[384,491],[905,150],[557,551]].map(args => ripples(...args)).join('')}<g stroke="#e1e9df" stroke-width="3" opacity=".55">${Array.from({ length: 83 }, (_, i) => { const x = (i * 151) % 1290, y = (i * 113) % 684; return `<path d="M${x} ${y}l-13 23"/>`; }).join('')}</g>` : ''}
    ${act === 3 ? `${twig(426, 533, 28)}${ripples(740, 460)}${ripples(925, 429)}<g transform="translate(128 -14)">${leaf}</g>${beetle(991, 348, 4)}` : ''}
    </g>
  </svg>`;
}
