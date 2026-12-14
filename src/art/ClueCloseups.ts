/** Original close-up illustrations for the inspection dialog. */
function plate(label: string, art: string): string {
  return `<svg viewBox="0 0 480 210" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="detail-light" cx=".43" cy=".31" r=".72"><stop stop-color="#6c705c"/><stop offset="1" stop-color="#233639"/></radialGradient></defs>
    <rect width="480" height="210" fill="url(#detail-light)"/>
    ${art}</svg>`;
}

export const envelopeArt = plate(
  'A cream envelope with a pencilled flourish and an unsealed flap',
  `
  <path d="M0 148 480 128v82H0z" fill="#534a3b"/>
  <path d="M0 169 480 149M14 200l466-24" stroke="#897857" opacity=".5"/>
  <g transform="translate(87 41) rotate(-5 151 69)">
    <rect x="8" y="10" width="306" height="140" rx="4" fill="#242e2b"/>
    <rect width="306" height="140" rx="4" fill="#d6c5a0" stroke="#a69371"/>
    <path d="M2 136 153 35l151 101M2 5l151 93L304 5" fill="#cabc99" stroke="#968669" stroke-width="2"/>
    <path d="M4 5h298L156 92q-3 3-7 0z" fill="#e6d7b7" stroke="#a69778"/>
    <path d="M127 58q22-20 46-4m-27 0q-8 8 1 12t14-15" stroke="#967b56" fill="none" stroke-width="1.4"/>
  </g>`,
);

export const detailViews = {
  height: {
    title: 'The height marks',
    art: plate(
      'Pencil lines labelled Thomas and Daniel on a worn wooden jamb',
      `
      <path d="M127 0h225l5 210H125z" fill="#958367" stroke="#554c3c" stroke-width="5"/>
      <path d="M146 0v210m22-210v210m151-210 5 210" stroke="#b6a781" opacity=".4" stroke-width="3"/>
      <g transform="rotate(-3 234 103)" fill="#302f27" stroke-linecap="round">
        <path d="M167 39h65m-61 44h42m-44 22h70m-71 35h51m-50 31h61" stroke="#464133" stroke-width="2"/>
        <g font-size="17" font-style="italic" font-family="Georgia"><text x="239" y="43">Daniel</text><text x="247" y="110">Thomas</text><text x="229" y="146">Daniel</text></g>
      </g>`,
    ),
  },
  places: {
    title: 'The familiar places',
    art: plate(
      'Two used cups and two plates at a worn kitchen table',
      `
      <path d="M53 0h374l53 210H0z" fill="#756346"/>
      <path d="M0 72h480M0 146h480M82 0 57 210m329-210 47 210" stroke="#8e7a52" opacity=".6"/>
      <g fill="#d2cab0" stroke="#7b8069" stroke-width="3">
        <ellipse cx="123" cy="133" rx="65" ry="44"/><ellipse cx="350" cy="115" rx="66" ry="44"/>
        <ellipse cx="123" cy="133" rx="48" ry="30"/><ellipse cx="350" cy="115" rx="49" ry="30"/>
      </g>
      <g fill="#c6b791" stroke="#454d3c" stroke-width="3"><ellipse cx="213" cy="62" rx="25" ry="18"/><ellipse cx="284" cy="152" rx="26" ry="18"/></g>
      <path d="M230 56q22-8 19 10t-16 7m35 74q-24-10-21 8t15 8" fill="none" stroke="#c5b89b" stroke-width="5"/>
      <g fill="#79664b"><ellipse cx="213" cy="60" rx="17" ry="10"/><ellipse cx="284" cy="151" rx="18" ry="11"/></g>`,
    ),
  },
  chair: {
    title: 'The chair repair',
    art: plate(
      'A split chair leg held by a metal brace, with a striped wedge beneath',
      `
      <path d="M0 162 480 142v68H0z" fill="#655843"/>
      <path d="m68 39 238-21 59 28-25 28-270-5z" fill="#927d55" stroke="#c0a577"/>
      <path d="m257 51 55 3-14 141-46-1z" fill="#826c49" stroke="#a38d64" stroke-width="3"/>
      <path d="m265 61 16 45-12 16 17 60" fill="none" stroke="#473d30" stroke-width="4"/>
      <path d="m253 98 55 6-1 30-56-5z" fill="#697b70" stroke="#aab09a" stroke-width="2"/>
      <circle cx="263" cy="114" r="4" fill="#363f39"/><circle cx="295" cy="119" r="4" fill="#363f39"/>
      <path d="m229 197 23-12 47 2 13 14-86 2z" fill="#b5a576"/>
      <path d="m243 199 18-13m1 15 18-14m3 14 15-9" stroke="#596c55" stroke-width="4"/>`,
    ),
  },
  catch: {
    title: 'The braced stair catch',
    art: plate(
      'A new steel bracket crosses fractured masonry with striped cloth packed under it',
      `
      <path d="M0 21 480 0v210H0z" fill="#656c61"/>
      <path d="M0 60h480M0 130h480M78 23v37m108 0v70m188 0v80" stroke="#495a53" stroke-width="4"/>
      <path d="m232 10 24 48-20 19 37 48-32 27 26 58" stroke="#283934" fill="none" stroke-width="10"/>
      <path d="m246 125 61-9 20 19-82 19z" fill="#b5a576"/>
      <path d="m254 126 17 22m1-26 19 21m4-26 19 22" stroke="#596c55" stroke-width="5"/>
      <path d="m132 71 215 14-8 38-209-13z" fill="#89968b" stroke="#c4c4a7" stroke-width="2"/>
      <g fill="#394945" stroke="#aab29c" stroke-width="3"><circle cx="153" cy="92" r="9"/><circle cx="323" cy="103" r="9"/></g>
      <path d="M169 78l130 9m-124 19 125 9" stroke="#5f7067"/>`,
    ),
  },
};
