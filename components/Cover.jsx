import { useEffect, useRef, useState } from "react";
import { ArrowDown, Download, Github, MousePointer2 } from "lucide-react";
import { Preferences } from "./SiteMenu";
import { playSignatureSound, playSoftClick } from "../lib/sound";
import { liquidRing } from "../lib/liquidRing";
import { contourLens, contours } from "../lib/contourLens";

const tools = ["react.png", "js.png", "tensorflow.svg", "github", "python.png",
  "fastapi.svg", "laravel.svg", "vue.svg", "node", "pytorch.svg"];

export function Contours({ motionEnabled }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (motionEnabled && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return contourLens(canvas.current);
    }
  }, [motionEnabled]);
  return (
    <>
      <canvas className="contours" aria-hidden="true" ref={canvas} />
      <svg className="contours" viewBox="0 0 1500 900" preserveAspectRatio="none" fill="none" aria-hidden="true">
        {contours.map((path, i) => <path key={i} d={path} />)}
      </svg>
    </>
  );
}

// Short individual pen movements keep the signature legible as it is written.
const strokes = [
  ["M7 49C-2 48 29 12 47 12C68 12 14 88 9 81S69 16 78 20S44 77 39 81C62 56 93 28 99 34S58 89 86 79L106 64", 40, 300],
  ["M124 59C113 48 89 87 103 80Q112 76 125 57Q102 96 139 61", 310, 112],
  ["M149 58C142 52 125 82 139 80C154 78 158 52 147 56S150 79 173 61", 400, 115],
  ["M213 36C226 34 256 5 230 11C205 17 179 42 201 51C249 71 184 95 167 74C153 56 250 63 261 48", 503, 228],
  ["M242 68C269 57 259 48 248 59C232 75 242 92 270 62", 717, 90],
  ["M289 58C282 48 253 88 269 79L290 56Q266 95 306 55", 790, 110],
  ["M306 55Q299 67 297 80Q327 47 327 56C324 63 332 62 340 55Q310 100 359 60", 881, 110],
  ["M344 46l4 -4", 980, 36],
  ["M344 81Q377 21 392 17C398 16 379 39 353 62Q390 43 360 67Q365 96 400 58", 1013, 156],
  ["M30 103Q141 88 398 89Q363 92 334 96", 1165, 242],
];

function Autograph({ enabled }) {
  const [replay, setReplay] = useState(0);
  return (
    <button type="button" className="signature" aria-label="Replay Mao Seavik’s signature"
      disabled={!enabled} onClick={() => { setReplay(n => n + 1); playSignatureSound(); }}>
      <svg key={replay} data-replay={replay > 0} viewBox="0 0 406 112" fill="none" stroke="currentColor"
        strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {strokes.map(([path, start, duration]) => (
          <path key={path} d={path} pathLength="1" style={{ "--start": start + "ms", "--duration": duration + "ms" }} />
        ))}
      </svg>
    </button>
  );
}

const grips = [[-1,-1], [0,-1], [1,-1], [1,0], [1,1], [0,1], [-1,1], [-1,0]];
const clampScale = value => Math.max(.74, Math.min(1.1, value));

function TitleFrame({ motionEnabled }) {
  const drag = useRef(null);
  const [scale, setScale] = useState(1);
  const [resizing, setResizing] = useState(false);
  const ring = useRef(null);
  useEffect(() => {
    if (motionEnabled && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return liquidRing(ring.current);
    }
  }, [motionEnabled]);

  function start(event) {
    if (!event.isPrimary || event.button !== 0 || event.target.closest(".signature")) return;
    const frame = event.currentTarget;
    const grip = event.target.closest("[data-grip]");
    const [sx, sy] = grip ? grips[grip.dataset.grip] : [0, 0];
    const ax = sx * frame.offsetWidth / 2, ay = sy * frame.offsetHeight / 2;
    (grip || frame).setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, scale, ax, ay,
      range: Math.min((window.innerWidth - frame.offsetWidth * scale) / 2 - 8, 110) };
    if (grip) setResizing(true);
  }

  function move(event) {
    if (!drag.current || !event.isPrimary) return;
    const el = event.currentTarget;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    const { ax, ay, range } = drag.current;
    if (ax || ay) {
      const delta = (dx * ax + dy * ay) / (ax * ax + ay * ay);
      setScale(clampScale(drag.current.scale + delta));
      return;
    }
    if (!motionEnabled) return;
    el.style.setProperty("--x", Math.max(-range, Math.min(dx, range)) + "px");
    el.style.setProperty("--y", Math.max(-55, Math.min(dy, 55)) + "px");
    el.style.setProperty("--turn", Math.max(-4, Math.min(dx * .04, 4)) + "deg");
  }

  function release(event) {
    if (!drag.current) return;
    if (event.type === "pointercancel") setScale(drag.current.scale);
    drag.current = null;
    setResizing(false);
    for (const property of ["--x", "--y", "--turn"]) event.currentTarget.style.removeProperty(property);
  }

  function adjust(event) {
    const sizes = { ArrowLeft: scale-.02, ArrowDown: scale-.02, ArrowRight: scale+.02, ArrowUp: scale+.02,
      Home: .74, End: 1.1, Escape: 1 };
    if (!(event.key in sizes)) return;
    event.preventDefault();
    setScale(clampScale(sizes[event.key]));
  }

  return (
    <div className="title-frame" data-resizing={resizing} style={{ "--scale": scale }}
      onPointerDown={start} onPointerMove={move} onPointerCancel={release} onLostPointerCapture={release}>
      {grips.map(([x, y], index) => {
        const style = { left: (x+1)*50 + "%", top: (y+1)*50 + "%",
          cursor: !x ? "ns-resize" : !y ? "ew-resize" : x === y ? "nwse-resize" : "nesw-resize" };
        if (index !== 4) return <span key={index} style={style} data-grip={index} className="frame-edge" aria-hidden="true" />;
        return (
          <button type="button" key={index} style={style} data-grip={index} className="frame-edge"
            aria-label="Resize portfolio title" aria-describedby="size-help" onKeyDown={adjust}
            onClick={event => { if (!event.detail || event.detail === 2) setScale(1); }}>
            <span className="drag-note" aria-hidden="true">
              <MousePointer2 fill="currentColor" strokeWidth={1.5} />
              <span>{resizing ? Math.round(scale * 100) + "%" : "Drag me"}</span>
            </span>
            <span className="sr-only" id="size-help">
              {Math.round(scale * 100)}%. Use arrow keys to resize, Enter or double click to reset.
            </span>
          </button>
        );
      })}
      <p className="cover-role">Software Engineer <span>&amp;</span> Full-Stack Developer</p>
      <h1 id="name" aria-label="Mao Seavik — Portfolio">
        <span className="sr-only">Mao Seavik</span>
        <span className="cover-word" aria-hidden="true">
          <span className="metal">Port</span>
          <span className="cover-second">
            <span className="metal">f</span>
            <span className="ring-stage">
              <canvas ref={ring} />
              <img className="chrome-ring" width="576" height="576" src="/images/chrome-ring.webp" alt="" draggable="false" fetchPriority="high" />
            </span>
            <span className="metal">lio</span>
          </span>
        </span>
      </h1>
      <Autograph enabled={motionEnabled} />
    </div>
  );
}

export default function Cover({ resume, children, motionEnabled }) {
  function skipIntro(event) {
    event.currentTarget.classList.add("skip-intro");
  }
  return (
    <section className="cover" id="hero" aria-labelledby="name" onPointerDown={skipIntro} onFocus={skipIntro}>
      <Contours motionEnabled={motionEnabled} />
      <svg className="lens-defs" width="0" height="0" aria-hidden="true">
        <filter id="letter-lens" colorInterpolationFilters="sRGB" x="-6%" width="112%" y="-24%" height="148%">
          <feFlood floodColor="#808080" result="neutral" />
          <feImage result="lens" />
          <feMerge result="map"><feMergeNode in="neutral" /><feMergeNode in="lens" /></feMerge>
          <feDisplacementMap in="SourceGraphic" in2="map" scale="88" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="cover-stage">
        <div className="constellation" aria-hidden="true">
          {tools.map(file => {
            if (file === "github") return <Github key={file} />;
            if (file === "node") return (
              <svg key={file} viewBox="0 0 40 44" fill="none" stroke="currentColor" strokeWidth="2.6">
                <path d="M16 39 3 32V12L20 2l17 10v20L20 42" />
                <path d="M15 14v12q0 6-8 2M31 18q0-4-6-4t-6 4c0 5 12 1 12 7q0 4-6 4t-6-4" />
              </svg>
            );
            return <i key={file} style={{ "--logo": `url(/images/logos/${file})` }} />;
          })}
        </div>
        <TitleFrame motionEnabled={motionEnabled} />
        <div className="cover-actions">
          <a className="action primary" href="#work" onClick={() => playSoftClick()}>View projects <ArrowDown size={17} /></a>
          <a className="action secondary" href={resume} download onClick={() => playSoftClick()}>Download CV <Download size={17} /></a>
        </div>
      </div>
      <div className="wrap cover-base">
        {children}
        <a className="scroll-hint" href="#work"><span aria-hidden="true" /> Scroll to explore</a>
        <Preferences />
      </div>
    </section>
  );
}
