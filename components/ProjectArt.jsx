// These covers illustrate the products. Their detail views use the actual screenshots.
function Spark({ x, y, size = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path className="art-spark" d="M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10" fill="currentColor" />
    </g>
  );
}

function LeafScan() {
  return (
    <svg viewBox="0 0 360 216" preserveAspectRatio="xMidYMid slice" className="cover-art crop-art" aria-hidden="true">
      <defs>
        <linearGradient id="field-sky" x2="0" y2="1">
          <stop stopColor="#94e3d1" /><stop offset="1" stopColor="#f3ffd9" />
        </linearGradient>
        <linearGradient id="leaf-green" x2=".3" y2="1">
          <stop stopColor="#8ee13d" /><stop offset="1" stopColor="#00955d" />
        </linearGradient>
        <linearGradient id="scanner-light" x2="0" y2="1">
          <stop stopColor="#93ffb3" stopOpacity="0" /><stop offset="1" stopColor="#65ffae" stopOpacity=".68" />
        </linearGradient>
      </defs>
      <path fill="url(#field-sky)" d="M0 0H360V216H0Z" />
      <circle cx="283" cy="65" r="34" fill="#fff9c7" />
      <g className="scan-clouds" fill="#f6fff5" opacity=".8">
        <path d="M-25 66h119q0-11-19-10Q58 29 39 51q-19-5-24 9Z" />
        <path d="M249 80h143V66q-12-6-26-6-17-27-37-3-20-5-29 14Z" />
      </g>
      <path fill="#79cdb0" d="M0 109Q36 76 70 93T132 101L216 116Q244 86 279 98T360 78V216H0Z" />
      <path fill="#3aaf8d" d="M0 100Q40 95 85 124T190 129Q225 116 257 123Q322 97 360 107V216H0Z" />
      <path fill="#b3e973" d="M0 121Q93 130 203 159Q280 126 360 122V216H0Z" />
      <g stroke="#72c75e" strokeWidth="4" fill="none">
        <path d="M0 132q126 4 226 54M0 144q83 4 147 28M360 133q-93 5-154 40M360 144q-73 4-132 32" />
      </g>
      <path fill="#46bd71" d="M0 195Q96 152 244 153L360 136V216H0Z" />
      <path fill="#088a68" d="M0 145Q140 168 207 186Q311 164 360 157V216H0Z" />
      <path d="M-20 157Q74 171 175 199M-14 169Q67 182 146 212M370 164Q280 173 176 207" fill="none" stroke="#45b875" strokeWidth="5" />
      <path fill="#086757" d="M0 179Q116 216 189 202Q248 180 360 171V216H0Z" />
      <path fill="#0b7a5c" d="M0 206q100-42 214-10t146-9v29H0Z" />
      <g className="art-float">
        <rect className="art-shadow" x="107" y="30" width="145" height="148" rx="30" fill="#fafff4" fillOpacity=".96" stroke="white" strokeWidth="2" />
        <path d="M124 66V56q0-8 8-8h11m73 0h11q8 0 8 8v10m0 77v10q0 8-8 8h-11m-73 0h-11q-8 0-8-8v-10" stroke="#149261" strokeWidth="3" strokeLinecap="round" fill="none" />
        <g className="scan-leaf">
          <path d="M154 137Q121 87 188 74Q204 71 214 58Q237 143 154 137" fill="url(#leaf-green)" />
          <path d="M154 137Q194 119 214 58Q237 143 154 137" fill="#0aaf68" />
          <path d="M140 150Q152 133 174 117T208 78M154 135L158 107M175 116L177 94M168 122L195 124M190 104L206 102" stroke="#076e48" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
        <g className="scan-beam">
          <path d="M115 74H244V105H115Z" fill="url(#scanner-light)" />
          <path d="M115 105H244" stroke="#03db96" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <g className="scan-success">
          <circle cx="245" cy="159" r="21" fill="#00a66a" stroke="#fff" strokeWidth="4" />
          <path d="M236 159l6 6 12-13" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <g color="#fff"><Spark x={77} y={92} /><Spark x={282} y={126} size={.8} /></g>
    </svg>
  );
}

function ChatAssistant() {
  return (
    <svg viewBox="0 0 360 216" preserveAspectRatio="xMidYMid slice" className="cover-art chat-art" aria-hidden="true">
      <defs>
        <linearGradient id="chat-bg" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#ece7ff" /><stop offset="1" stopColor="#bcadff" />
        </linearGradient>
        <linearGradient id="chat-purple" x1="0" y1="0" x2=".74" y2="1">
          <stop stopColor="#9066ff" /><stop offset="1" stopColor="#5932ec" />
        </linearGradient>
        <linearGradient id="bot-shell" x2="0" y2="1">
          <stop stopColor="white" offset=".45" /><stop stopColor="#ddd7ff" offset="1" />
        </linearGradient>
      </defs>
      <path fill="url(#chat-bg)" d="M0 0H360V216H0Z" />
      <g fill="none" stroke="#fff" strokeWidth="1.4" opacity=".55" transform="rotate(-19 180 108)">
        {[62, 83, 105, 127, 150].map(r => <ellipse key={r} cx="180" cy="108" rx={r*1.7} ry={r} />)}
      </g>
      <g className="reply-bubble">
        <g transform="rotate(7 222 80)" className="art-shadow">
          <path d="M179 43H269Q290 43 290 64V94Q290 110 275 114L278 134L252 115H179Q158 115 158 94V64Q158 43 179 43" fill="url(#chat-purple)" />
          <g fill="white">
            {[205,229,253].map((x,i) => <circle key={x} className="typing-dot" cx={x} cy="79" r="6.4" style={{"--dot":i}} />)}
          </g>
        </g>
      </g>
      <g className="art-float">
        <g transform="rotate(-8 144 128)">
          <path d="M144 92V69" stroke="#6b4ae5" strokeWidth="5" />
          <circle cx="144" cy="65" r="9" fill="#8055fd" stroke="#f5f3ff" strokeWidth="3" />
          <rect x="67" y="109" width="154" height="39" rx="13" fill="#7443ea" />
          <rect x="79" y="83" width="130" height="92" rx="35" fill="url(#bot-shell)" stroke="#fff" strokeWidth="2" className="art-shadow" />
          <rect x="92" y="99" width="104" height="58" rx="25" fill="#22174e" />
          <g className="bot-eyes" fill="#b5a1ff">
            <rect x="116" y="116" width="10" height="20" rx="5" />
            <rect x="162" y="116" width="10" height="20" rx="5" />
          </g>
          <path d="M136 133q8 9 16 0" fill="none" stroke="#dfd4ff" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      </g>
      <g className="chat-receipt">
        <rect x="187" y="141" width="93" height="38" rx="14" fill="white" className="art-shadow" />
        <circle cx="207" cy="160" r="10" fill="#734bea" />
        <path d="M202 160l3.5 3.5 6.5-7" stroke="white" fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M227 156h37m-37 8h23" stroke="#bdaeff" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g color="#7852f2"><Spark x={72} y={62} size={1.3} /><Spark x={92} y={43} size={.6} /></g>
      <g color="#fff"><Spark x={305} y={150} /><Spark x={169} y={25} size={.65} /></g>
    </svg>
  );
}

function Community() {
  return (
    <svg viewBox="0 0 360 216" preserveAspectRatio="xMidYMid slice" className="cover-art community-art" aria-hidden="true">
      <defs>
        <linearGradient id="community-bg" x2=".84" y2="1">
          <stop stopColor="#dff4ff" /><stop offset="1" stopColor="#8ab9ff" />
        </linearGradient>
        <pattern id="community-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 20V0H20" stroke="white" strokeOpacity=".56" fill="none" strokeWidth="1.4" />
        </pattern>
      </defs>
      <path d="M0 0H360V216H0Z" fill="url(#community-bg)" />
      <path d="M0 0H360V216H0Z" fill="url(#community-grid)" />
      <g stroke="#3177e8" fill="none" strokeWidth="1.8" strokeDasharray="5 5" className="network-path">
        <path d="M35 159Q-16 87 84 74 M280 145Q374 133 314 58M78 152Q98 214 241 179" />
      </g>
      <g transform="rotate(-7 176 108)">
        <rect className="art-shadow" x="84" y="44" width="188" height="130" rx="16" fill="#142754" stroke="#f0faff" strokeWidth="2" />
        <path d="M85 71H271" stroke="#345083" />
        {[101,112,123].map((x,i) => <circle key={x} cx={x} cy="58" r="3.2" fill={["#83a6ff","#6de0ed","#fff"][i]} />)}
        <path d="M104 89h30m-17 36h59m-72 12h21" stroke="#c19cfc" strokeWidth="6" strokeLinecap="round" />
        <path d="M146 89h42m-84 12h9m31 12h56m-96 36h32" stroke="#7aabff" strokeWidth="6" strokeLinecap="round" />
        <path d="M125 101h75m-83 12h15m5 24h48" stroke="#55dfd4" strokeWidth="6" strokeLinecap="round" />
        <path className="code-caret" d="M147 144v10" stroke="white" strokeWidth="2" />
      </g>
      <g className="art-float">
        <g transform="rotate(9 251 73)">
          <rect className="art-shadow" x="213" y="37" width="76" height="73" rx="20" fill="#fff" />
          <path d="M237 65l-9 9 9 9m27-18 9 9-9 9m-9-25-9 32" stroke="#225df6" strokeWidth="5.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <g className="network-cursor">
        <path d="M210 121l6 32 8-10 13 13 7-7-13-13 12-6z" fill="#4383ff" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
      </g>
      <g className="network-member">
        <circle cx="76" cy="127" r="24" fill="#2867ed" stroke="#fff" strokeWidth="3" className="art-shadow" />
        <circle cx="76" cy="121" r="7" fill="white" />
        <path d="M63 139c0-13 26-13 26 0q-13 9-26 0" fill="white" />
      </g>
      <g color="#2163ed"><Spark x={63} y={49} /><Spark x={296} y={163} size={1.18} /></g>
      <g color="#fff"><Spark x={147} y={26} size={.66} /></g>
    </svg>
  );
}

const covers = { "01": LeafScan, "02": ChatAssistant, "03": Community };

export default function ProjectArt({ project }) {
  const Cover = covers[project.num];
  return Cover ? <Cover /> : <img src={project.image} alt="" loading="lazy" />;
}
