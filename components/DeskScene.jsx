"use client";

import { useEffect, useRef } from "react";

// Uneven brush strokes give the Claude-inspired mark its hand-drawn outline.
// Each ray stretches on its own axis, with a short delay around the center.
const rays = [
  [-8, 73, 6], [22, 58, 7], [47, 71, 6], [78, 64, 7],
  [106, 74, 6], [137, 55, 7], [166, 72, 7], [193, 60, 5],
  [218, 75, 7], [248, 66, 8], [278, 72, 6], [309, 62, 7], [332, 54, 5],
];

function ClaudeBurst() {
  return (
    <g transform="translate(362 144)" className="claude-burst">
      <defs>
        <radialGradient id="burst-halo">
          <stop stopColor="var(--coral)" stopOpacity=".34" />
          <stop offset="1" stopColor="var(--coral)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="144" fill="url(#burst-halo)">
        <animate attributeName="opacity" values=".5;1;.5" dur="3.6s" repeatCount="indefinite" />
      </circle>
      <g fill="var(--coral)">
        <animateTransform attributeName="transform" type="rotate" dur="7.2s" repeatCount="indefinite"
          values="0;12;-5;0;96;89;90;90" keyTimes="0;.22;.4;.48;.61;.66;.7;1"
          accumulate="sum" />
        <circle r="13" />
        {rays.map(([angle, length, width], i) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path d={`M-6 0L${-width} ${6-length} Q${-width} ${-length} 0 ${-length} L${width} ${3-length} L6 0Z`}>
              <animateTransform attributeName="transform" type="scale" dur="3.6s"
                begin={`${i * .055 - 3.6}s`} repeatCount="indefinite"
                keyTimes="0;.08;.17;.31;.58;1"
                values="1 1;1 .56;1 1.12;1 .96;1 1;1 1" />
            </path>
          </g>
        ))}
      </g>
      {[32, 150, 259].map((angle, i) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <circle r={i === 1 ? 5 : 7} fill={i === 1 ? "var(--violet)" : "var(--coral)"} opacity="0">
            <animate attributeName="cy" values="-55;-112;-121" dur="3.6s" keyTimes="0;.24;1"
              begin={`${i * .12}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;0;0" dur="3.6s" keyTimes="0;.12;.24;1"
              begin={`${i * .12}s`} repeatCount="indefinite" />
          </circle>
        </g>
      ))}
    </g>
  );
}

function Sparkle({ x, y, delay }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 -42 Q6 -5 38 0 Q5 5 0 42 Q-5 5 -38 0 Q-6 -5 0 -42Z"
        stroke="var(--blue)" strokeWidth="7" fill="var(--background)">
        <animateTransform attributeName="transform" type="scale" values="1;.45;1.12;1;1"
          keyTimes="0;.26;.45;.58;1" dur="3.2s" begin={delay} repeatCount="indefinite" />
      </path>
    </g>
  );
}

function Editor() {
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" dur="5s" repeatCount="indefinite"
        values="0 0;0 -19;0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1" />
      <g transform="rotate(-7 282 411)">
        <rect x="110" y="306" width="367" height="241" rx="25" fill="#204ff5" />
        <g stroke="var(--ink)" strokeWidth="7" fill="var(--background)">
          <rect x="95" y="290" width="367" height="241" rx="25" />
          <path d="M95 347H462" />
        </g>
        <g fill="var(--blue)">
          <circle cx="129" cy="319" r="8" fill="var(--coral)" /><circle cx="157" cy="319" r="8" fill="var(--violet)" />
          <circle cx="185" cy="319" r="8" />
        </g>
        <g fill="none" strokeWidth="14" stroke="var(--ink)">
          <path d="M137 396l17 14-17 14" stroke="var(--blue)" />
          <defs>
            <clipPath id="typed-lines">
              <rect x="185" y="382" height="20">
                <animate attributeName="width" values="0;230;230;0;0" keyTimes="0;.22;.83;.93;1" dur="4s" repeatCount="indefinite" />
              </rect>
              <rect x="185" y="427" height="20">
                <animate attributeName="width" values="0;0;175;175;0;0" keyTimes="0;.22;.42;.77;.83;1" dur="4s" repeatCount="indefinite" />
              </rect>
              <rect x="185" y="471" height="20">
                <animate attributeName="width" values="0;0;113;113;0;0" keyTimes="0;.42;.56;.72;.77;1" dur="4s" repeatCount="indefinite" />
              </rect>
            </clipPath>
          </defs>
          <g clipPath="url(#typed-lines)">
            <path d="M192 392h79m32 0h102 M192 481h97" />
            <path d="M192 437h34m30 0h94" stroke="var(--blue)" />
          </g>
        </g>
        <path d="M0 -13v26" stroke="var(--blue)" strokeWidth="7">
          <animateTransform attributeName="transform" type="translate" dur="4s" repeatCount="indefinite"
            keyTimes="0;.22;.221;.42;.421;.56;.72;.77;.771;.83;.831;.93;1"
            values="199 392;428 392;199 437;372 437;199 481;313 481;313 481;199 481;372 437;199 437;428 392;199 392;199 392" />
          <animate attributeName="opacity" values="1;1;0;1;1" keyTimes="0;.55;.61;.69;1" dur="4s" repeatCount="indefinite" />
        </path>
      </g>
    </g>
  );
}

const flight = "M1081 416 C1260 494 1414 310 1282 262 C1160 217 1156 386 1258 285 C1308 236 1257 172 1346 103 Q1400 62 1520 18";

function PaperPlane() {
  return (
    <g>
      <defs>
        <path id="flight-path" d={flight} pathLength="1000" />
        <mask id="flight-trail" maskUnits="userSpaceOnUse" x="960" y="-50" width="640" height="550">
          <use href="#flight-path" fill="none" stroke="white" strokeWidth="14" strokeDasharray="1000">
            <animate attributeName="stroke-dashoffset" values="1000;270;270;0;-1000;-1000"
              keyTimes="0;.42;.73;.87;.98;1" dur="6.8s" repeatCount="indefinite" />
          </use>
        </mask>
      </defs>
      <use href="#flight-path" mask="url(#flight-trail)" fill="none" stroke="var(--ink)"
        strokeDasharray="12 16" strokeWidth="4.5" />
      <g>
        <animateMotion dur="6.8s" repeatCount="indefinite" rotate="auto" calcMode="linear"
          keyPoints="0;.73;.73;1;1" keyTimes="0;.42;.73;.87;1" path={flight} />
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.043;.75;.815;1"
          dur="6.8s" repeatCount="indefinite" />
        <g stroke="var(--ink)" strokeWidth="5.5">
          <animateTransform attributeName="transform" type="translate" dur="3.4s" repeatCount="indefinite"
            values="0 0;0 -12;0 0" calcMode="spline" keySplines=".42 0 .58 1;.42 0 .58 1" />
          <path d="M-56 -63L90 0 -60 56 -33 3Z" fill="#2657ff" />
          <path d="M-33 3L90 0 -13 26 -60 56Z" fill="#b2caff" />
          <path d="M-56 -63L90 0 -33 3Z" fill="#eaf1ff" />
        </g>
      </g>
    </g>
  );
}

function Steam() {
  return (
    <g>
      <defs>
        <linearGradient id="coffee-heat" x2="0%" y2="100%">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".45" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity=".75" />
        </linearGradient>
      </defs>
      <path d="M1010 849L1018 819 1036 774 1089 773 1091 810 1089 829 1062 865 1062 877H1030Z" fill="#063bfa" />
      {[1033, 1063].map((x, index) => (
        <path key={x} transform={`translate(${x} 875)`} fill="url(#coffee-heat)">
          <animate attributeName="d" dur="2.4s" begin={index ? "-1.6s" : "0s"} repeatCount="indefinite"
            values="M0 0C-44 -53 37 -72 2 -140C55 -70 -23 -44 0 0Z;
                    M0 0C-36 -62 38 -68 -10 -155C64 -78 -22 -47 0 0Z;
                    M0 0C22 -55 -53 -70 1 -140C-24 -69 50 -52 0 0Z;
                    M0 0C23 -39 -40 -99 16 -159C-18 -80 42 -57 0 0Z;
                    M0 0C-44 -53 37 -72 2 -140C55 -70 -23 -44 0 0Z" />
        </path>
      ))}
    </g>
  );
}

function Blink() {
  return (
    <g fill="white" opacity="0">
      <animate attributeName="opacity" values="0;0;1;1;0;0;1;1;0;0"
        keyTimes="0;.24;.247;.255;.266;.79;.798;.805;.818;1" dur="8.6s" repeatCount="indefinite" />
      <path d="M632 326 Q671 318 691 334L697 357L641 361Z M752 330Q778 303 834 324L812 355L749 350Z" />
      <path d="M636 343Q660 358 690 347 M756 343Q789 351 823 330" fill="none" stroke="#080808" strokeWidth="6" />
    </g>
  );
}

// Both theme illustrations and the moving parts use the same 1402 × 1122 viewBox.
export default function DeskScene({ enabled, suspended }) {
  const scene = useRef(null);

  useEffect(() => {
    const svg = scene.current;
    if (!svg || typeof svg.pauseAnimations !== "function") return;
    if (enabled === false || suspended) {
      svg.pauseAnimations();
      return;
    }
    // Ensure SMIL animations stay running immediately when in view (WebKit/iPadOS safe)
    svg.unpauseAnimations();
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) svg.unpauseAnimations();
        else svg.pauseAnimations();
      },
      { rootMargin: "120px 0px 120px 0px", threshold: 0.01 }
    );
    observer.observe(svg);
    return () => observer.disconnect();
  }, [enabled, suspended]);

  return (
    <div className="drawing">
      <img src="/images/about/seavik-coding.webp?v=2" width="1402" height="1122"
        alt="Illustration of Mao Seavik working at his laptop" fetchPriority="high" />
      <svg className="desk-art" ref={scene} viewBox="0 0 1402 1122" aria-hidden="true"
        strokeLinecap="round" strokeLinejoin="round">
        <Editor />
        <ClaudeBurst />
        <Sparkle x={1058} y={304} delay="-.1s" />
        <PaperPlane />
        <Blink />
        <Steam />
      </svg>
    </div>
  );
}
