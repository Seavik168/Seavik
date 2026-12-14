// The rooftops and towers share a waterline at y=97.
function PalaceRoof({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="currentColor" strokeLinejoin="round">
      <path d="M-33 0h66v19h-66z" fill="var(--stone)" />
      <path d="M-29 1v18m8-18v18m8-18v18m8-18v18M5 1v18m8-18v18m8-18v18m8-18v18" strokeWidth="2.6" />
      <path d="M0-64l2 20 3 6h-2l4 5h-4l6 7H-9l6-7h-4l4-5h-2l3-6z" fill="currentColor" />
      <path d="M-39 -9q3 5 9 4l14-14-3-8q6 5 9 4l10-9 10 9q4 1 9-4l-3 8L30-5q6 1 9-4l-3 10h-72z" fill="currentColor" />
      <path d="M-33-3l16-12h34L33-3M-20-2L0-25 20-2" fill="currentColor" stroke="var(--stone)" strokeWidth="1.6" />
      <path d="M-10 -2L0-15 10-2Z" fill="var(--stone)" />
    </g>
  );
}

function Palm({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="currentColor">
      <path d="M-2 0Q0-25 -6-39Q1-24 2 0Z" />
      <path d="M-6-37q-14-3-14 8 5-7 13-6-8 2-6 12 2-10 8-12 8 3 8 11 4-10-6-13 7-2 13 3-3-9-15-5 2-5 9-6-9-3-11 6-6-10-14-5 9 1 15 7" />
    </g>
  );
}

export default function PhnomPenh() {
  return (
    <svg className="skyline" viewBox="0 0 400 120" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="city-horizon">
          <stop stopColor="var(--coral)" stopOpacity=".48" />
          <stop offset="1" stopColor="var(--coral)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="city-sun" x2="0" y2="1">
          <stop stopColor="#ffd493" />
          <stop offset="1" stopColor="#ff744e" />
        </linearGradient>
        <clipPath id="city-bank">
          <path d="M0 0H400V97H0Z" />
        </clipPath>
        <pattern id="tower-windows" width="5" height="6" patternUnits="userSpaceOnUse">
          <path d="M1 2h2" stroke="var(--stone)" strokeWidth="2" />
        </pattern>
      </defs>
      <g className="city-sunset">
        <ellipse cx="210" cy="73" rx="104" ry="70" fill="url(#city-horizon)" />
        <circle cx="210" cy="61" r="22" fill="url(#city-sun)" />
      </g>
      <g fill="currentColor" opacity=".18">
        <path d="M0 91V45h19v17h5V39h11v23h10v21h82V67h17V56h13v10h13v-9h8v-9h12v27h6V38h25v34h7V55h17v23h16V42h14V24h16v23h20V33h25v34h13V52h12V40h18v24h7V35h14v56Z" />
      </g>
      <g clipPath="url(#city-bank)">
        <g className="skyline-tower">
          <path d="M232 94V68h13V44l16-4v54m9 0V53h15v41" />
          <path d="M248 46h10v40h-10z" fill="url(#tower-windows)" />
          <path className="city-lights" d="M251 50h2m3 12h2m-7 6h2m-2 6h2" />
        </g>
        <g className="skyline-tower">
          <path d="M288 94V26l24-8v76Z" />
          <path d="M299 24V7m4 15V12" stroke="currentColor" />
          <path d="M291 28h17v62h-17z" fill="url(#tower-windows)" />
          <path className="city-lights" d="M291 32h2m3 6h2m3 0h2m-7 12h2m3 6h2m-12 6h2m3 12h2" />
          <path className="city-lights" d="M301 32h2m-12 12h2m8 6h2m-7 12h2m3 6h2m-12 6h2" />
          <circle className="city-beacon" cx="299" cy="7" r="1.7" fill="var(--coral)" />
        </g>
        <g className="skyline-tower">
          <path d="M318 94V43l9-5v-7h13v63m5 0V62h20v32m6 0V47h11v47m3 0V60h15v34Z" />
          <path d="M333 35V19" stroke="currentColor" />
          <path d="M328 38h9v44h-9zm21 27h13v21h-13z" fill="url(#tower-windows)" />
          <path className="city-lights" d="M331 44h2m-2 12h2m-2 6h2m18 6h2m3 6h2" />
        </g>
      </g>
      <g className="skyline-palace">
        <PalaceRoof x={38} y={80} scale={.68} />
        <PalaceRoof x={130} y={81} scale={.64} />
        <PalaceRoof x={84} y={73} scale={1.08} />
        <Palm x={160} y={96} scale={1.05} />
        <Palm x={25} y={96} scale={1.28} />
        <Palm x={187} y={96} scale={.72} />
        <Palm x={357} y={96} scale={1.1} />
        <Palm x={375} y={96} scale={.8} />
        <path d="M0 79q6-9 13 2 11-6 14 6h16v-5h81v6h15q11-12 23-2 6-5 13 0 12-4 17 5h18q4-9 12-4 2-8 12-4 8-9 17 1 8-7 13-4 6-14 16-3 6-6 12 1 14-7 21 4 7-5 13 1 5-10 14-3 3-10 12-2 8-6 15 4 8-4 14 1 4-12 19-9v23H0Z" fill="currentColor" />
      </g>
      <g className="skyline-birds" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round">
        <path d="M142 24q5-1 8 4 2-6 8-7m4 16q4-1 6 2 2-4 6-5m91-22q3-1 6 2 1-4 5-5" />
      </g>
      <path d="M0 97h400v23H0z" fill="currentColor" opacity=".16" />
      <g className="river-lines" stroke="currentColor" opacity=".55" strokeWidth="1.4" strokeLinecap="round">
        <path d="M-20 101h82m7 0h9m12 0h77m12 0h17m48 0h68m8 0h12m6 0h90m-403 5h80m8 0h21m174 0h46m27 0h21M-7 111h57m16 0h23m45 0h32m12 0h18m34 0h31m31 0h84m-372 6h99m60 0h45m46 0h44m22 0h87" />
      </g>
      <path className="city-reflection" d="M183 99h48m-41 4h34m-25 4h17m4 0h4m-30 4h14m-6 4h15" stroke="var(--coral)" strokeLinecap="round" strokeWidth="1.5" />
      <g className="river-boat" fill="var(--ink)">
        <path d="M165 104h57l5-2-4 6h-54zM173 99l3-3h31l4 3Z" />
        <path d="M177 99v6m8-6v6m8-6v6m8-6v6m6-6v6" stroke="var(--ink)" strokeWidth="1.4" />
        <path d="M156 108h10m-18 2h13m-8-4h7" stroke="currentColor" strokeLinecap="round" />
      </g>
    </svg>
  );
}
