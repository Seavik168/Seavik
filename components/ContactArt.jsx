// The envelope and plane move independently so the note can lift out of the pocket.
export function AirMail() {
  return (
    <svg className="air-mail" viewBox="0 0 392 136" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className="mail-clouds" fill="var(--mist)">
        <path d="M4 49q2-9 14-9a15 15 0 0 1 29-2q12-1 15 11Z" />
        <path d="M143 32q3-9 13-7a13 13 0 0 1 25 1q10-2 13 6Z" />
        <path d="M267 112q1-10 13-10a16 16 0 0 1 31-3q16-2 19 13Z" />
      </g>
      <path className="mail-trail" d="M95 78C144 68 171 128 215 93C254 62 217 31 199 53C176 81 229 121 292 57"
        stroke="var(--blue)" strokeDasharray="5 7" strokeWidth="2.3" />
      <ellipse cx="71" cy="125" rx="57" ry="5" fill="var(--mist)" />
      <g transform="rotate(-10 75 77)">
        <path d="M20 60L66 22Q73 16 80 22L126 60V109Q126 117 118 117H28Q20 117 20 109Z" fill="#1746cc" />
        <g className="mail-note">
          <rect x="31" y="30" width="84" height="75" rx="6" fill="#fff" stroke="#b9d4ff" strokeWidth="2" />
          <path d="M45 62H101M45 72H87" stroke="#b1cbff" strokeWidth="3" />
          <path d="M74 54L66 47C59 40 69 34 74 40C79 34 89 40 82 47Z" fill="#3164ff" />
        </g>
        <path d="M20 60L73 90L126 60V108Q126 117 117 117H29Q20 117 20 108Z" fill="#5f95ff" />
        <path d="M20 60L96 103L24 116Q20 114 20 109Z" fill="#427cff" />
        <path d="M21 113L65 81Q73 76 81 81L125 113Q123 117 117 117H29Q23 117 21 113Z" fill="#2557f6" />
      </g>
      <g className="mail-flight">
        <g className="mail-plane">
          <path d="M274 37L374 9L337 84L313 55Z" fill="#2556ff" />
          <path d="M313 55L374 9L309 79Z" fill="#1339be" />
          <path d="M309 79L321 61L335 70Z" fill="#739bff" />
          <path d="M291 44L374 9L313 55Z" fill="#a9ceff" />
          <path d="M321 61L374 9L337 84Z" fill="#437bff" />
        </g>
      </g>
      <g fill="var(--blue)">
        <path className="mail-star" d="M139 18Q140 27 148 28Q140 29 139 38Q138 29 130 28Q138 27 139 18Z" />
        <path className="mail-star" d="M366 64Q367 76 377 77Q367 78 366 90Q365 78 355 77Q365 76 366 64Z" />
        <circle cx="166" cy="116" r="2.7" /><circle cx="258" cy="19" r="3" />
      </g>
    </svg>
  );
}

function SugarPalm({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-4 0Q3-31 -6-68Q6-42 4 0Z" />
      <g transform="translate(-5 -63)">
        <path d="M0 0Q-24-18-35 8L-21 1L-24 5Q-15 0-3 2Q-24 6-20 23L-14 16L-15 20L-5 7Q-9 18 1 24L0 13L5 18L3 5Q16 10 19 24Q25 10 8 3L24 7L21 3L34 9Q29-10 6-3Q14-12 27-10Q18-23 3-8Q10-21 0-29L-4-12Q-13-24-25-15Q-12-13 0 0Z" />
        <circle r="5" />
      </g>
    </g>
  );
}

function StiltHouse({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-35 0v-35h69V0h-3v-12H8V0H5v-12h-37V0Z" />
      <path d="M-43-29l25-27h41l21 27Z" />
      <path d="M-40-28l22-25 21 25m-20 0v9m33-8v6m9-6v6" fill="none" stroke="var(--window)" strokeWidth="3" />
      <path d="M-24-35h12l-6-8Z" fill="var(--window)" />
    </g>
  );
}

export function Riverside() {
  return (
    <div className="riverside" aria-hidden="true">
      <svg viewBox="0 0 1440 182" fill="none" preserveAspectRatio="xMidYMax slice">
        <defs>
          <mask id="crescent">
            <circle cx="817" cy="83" r="37" fill="white" />
            <circle cx="832" cy="69" r="34" fill="black" />
          </mask>
        </defs>
        <circle className="river-sun" cx="817" cy="93" r="40" fill="#ffcf74" />
        <g className="river-night" fill="#fff4c9">
          <path mask="url(#crescent)" d="M775 42h84v82h-84z" />
          {[[524,62],[675,34],[1092,58],[338,28],[1173,37],[923,62],[628,74],[94,33],[1350,28]].map(([x,y]) =>
            <circle key={x} cx={x} cy={y} r="2" />)}
        </g>
        <g className="river-clouds" fill="var(--haze)">
          <path d="M353 77q3-10 19-9 11-27 35-11 27-39 53 5 18-3 30 15Z" />
          <path d="M909 49q7-11 19-9 16-29 39 0 14-2 20 9Z" />
          <path d="M1243 66q4-12 24-10 19-41 47-7 15-5 22 8 12-2 17 9Z" />
        </g>
        <path fill="var(--haze)" d="M0 99Q167 39 300 81T504 96Q571 63 631 93T800 106Q913 118 976 85T1107 88Q1281 48 1440 92V163H0Z" />
        <path fill="var(--hill)" d="M0 84Q111 61 205 93T370 98T580 104T807 123T976 97T1188 103Q1322 56 1440 82V145H0Z" />
        <g className="river-birds" stroke="var(--grove)" strokeWidth="2.6" strokeLinecap="round">
          {[[588,51,1],[618,66,.77],[649,47,.58]].map(([x,y,k]) =>
            <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
              <path className="river-wings" d="M-13-7Q-3-7 0 0Q3-8 13-7" />
            </g>)}
        </g>
        <path fill="var(--water)" d="M0 133H1440V182H0Z" />
        <g fill="var(--grove)">
          <SugarPalm x={193} y={125} scale={1.17} />
          <SugarPalm x={236} y={128} scale={.81} />
          <StiltHouse x={314} y={131} scale={.92} />
          <StiltHouse x={377} y={132} scale={.66} />
          <SugarPalm x={439} y={136} scale={.62} />
          <SugarPalm x={1024} y={130} scale={.62} />
          <StiltHouse x={1100} y={126} scale={.75} />
          <SugarPalm x={1176} y={132} scale={1.23} />
          <SugarPalm x={1222} y={127} scale={.87} />
          <path d="M0 108Q52 104 80 111Q97 91 128 115Q179 102 238 121Q260 113 289 127Q422 119 534 135H0Z" />
          <path d="M893 135Q962 119 1061 123Q1144 106 1194 123Q1220 104 1246 113Q1264 82 1300 105Q1350 100 1440 77V135Z" />
        </g>
        <g className="river-glints" stroke="var(--window)" strokeWidth="3" strokeLinecap="round">
          <path d="M767 139h86m-66 7h40m10 0h26m-65 8h40m-54 8h32" />
          <path d="M480 145h90m30 9h41m50-14h19m265 8h44m-78 7h18" />
        </g>
        <path fill="var(--shore)" d="M0 106Q181 142 355 141T631 170Q817 155 977 161T1206 130Q1312 125 1440 102V183H0Z" />
      </svg>
    </div>
  );
}
