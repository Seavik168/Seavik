"use client";

import { useState } from "react";
import { playTickClick } from "../lib/sound";

/* Crisp 2D pixel-art sprites built on an integer 4px pixel grid.
   Each character blends warm terracotta coral with clean engineering props. */

function CourierSprite({ x = 0, y = 0, hopped = false, onInteract }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className={`px-bot px-courier${hopped ? " is-hopped" : ""}`}
        onClick={onInteract}
        role={onInteract ? "button" : undefined}
        tabIndex={onInteract ? 0 : undefined}
        aria-label={onInteract ? "Courier mascot" : undefined}
        onKeyDown={onInteract ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onInteract(); } } : undefined}
      >
        {/* Invisible full-bounds hit area for reliable clicks */}
        <rect x="4" y="6" width="68" height="56" fill="transparent" />

        {/* Ground contact shadow */}
        <ellipse className="px-shadow" cx="38" cy="60" rx="22" ry="3.5" />

        <g className="px-hop-wrap">
          <g className="px-courier-body" shapeRendering="crispEdges">
        {/* Back pair of stubby legs (alternating trot phase B) */}
        <g className="px-legs-b">
          <rect x="24" y="48" width="5" height="9" fill="#b85a3d" />
          <rect x="47" y="48" width="5" height="9" fill="#b85a3d" />
        </g>

        {/* Front pair of stubby legs (alternating trot phase A) */}
        <g className="px-legs-a">
          <rect x="17" y="48" width="5" height="10" fill="#d97a5c" />
          <rect x="17" y="55" width="5" height="3" fill="#b85a3d" />
          <rect x="40" y="48" width="5" height="10" fill="#d97a5c" />
          <rect x="40" y="55" width="5" height="3" fill="#b85a3d" />
        </g>

        {/* Left stubby arm */}
        <rect className="px-courier-arm" x="7" y="33" width="6" height="6" fill="#d97a5c" />

        {/* Blue mail satchel strapped on the right */}
        <g className="px-satchel">
          <rect x="54" y="25" width="14" height="21" fill="#3b7cf0" />
          <rect x="54" y="25" width="14" height="3" fill="#60a5fa" />
          <rect x="54" y="43" width="14" height="3" fill="#1d4ed8" />
          <rect x="65" y="28" width="3" height="15" fill="#2563eb" />
          {/* Tiny pixel postal stamp / letter badge */}
          <rect x="57" y="32" width="7" height="6" fill="#eff6ff" />
          <rect x="59" y="33" width="4" height="3" fill="#f59e0b" />
          <rect x="58" y="35" width="2" height="2" fill="#ef4444" />
        </g>

        {/* Terracotta pixel body */}
        <rect x="12" y="22" width="43" height="26" fill="#e28769" />
        <rect x="12" y="22" width="43" height="3" fill="#f0a288" />
        <rect x="12" y="45" width="43" height="3" fill="#c7694b" />

        {/* Expressive > < squinting eyes */}
        <g fill="#161318">
          {/* Left > eye */}
          <rect x="20" y="30" width="3" height="3" />
          <rect x="23" y="33" width="3" height="3" />
          <rect x="20" y="36" width="3" height="3" />
          {/* Right < eye */}
          <rect x="44" y="30" width="3" height="3" />
          <rect x="41" y="33" width="3" height="3" />
          <rect x="44" y="36" width="3" height="3" />
        </g>

        {/* Jaunty tilted blue postal cap with gold emblem */}
        <g className="px-cap" transform="rotate(-15 26 20)">
          <rect x="6" y="19" width="28" height="4" fill="#2563eb" />
          <rect x="12" y="12" width="23" height="8" fill="#4f8ef7" />
          <rect x="14" y="10" width="19" height="3" fill="#7cb0ff" />
          {/* Gold postal star badge */}
          <rect x="22" y="13" width="4" height="4" fill="#fbbf24" />
        </g>
      </g>
        </g>
      </g>
    </g>
  );
}

function BuilderSprite({ x = 0, y = 0, hopped = false, onInteract }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className={`px-bot px-builder${hopped ? " is-hopped" : ""}`}
        onClick={onInteract}
        role={onInteract ? "button" : undefined}
        tabIndex={onInteract ? 0 : undefined}
        aria-label={onInteract ? "Builder mascot" : undefined}
        onKeyDown={onInteract ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onInteract(); } } : undefined}
      >
        {/* Invisible full-bounds hit area for reliable clicks */}
        <rect x="0" y="2" width="88" height="60" fill="transparent" />

        {/* Ground shadows (bot + deploy bell) */}
        <ellipse className="px-shadow" cx="35" cy="60" rx="22" ry="3.5" />
        <ellipse className="px-shadow" cx="76" cy="59" rx="11" ry="2.6" />

        <g className="px-hop-wrap">
          <g className="px-builder-body" shapeRendering="crispEdges">
        {/* 4 stubby pixel legs */}
        <rect x="18" y="48" width="5" height="10" fill="#d97a5c" />
        <rect x="18" y="55" width="5" height="3" fill="#b85a3d" />
        <rect x="26" y="48" width="5" height="10" fill="#c7694b" />
        <rect x="39" y="48" width="5" height="10" fill="#c7694b" />
        <rect x="47" y="48" width="5" height="10" fill="#d97a5c" />
        <rect x="47" y="55" width="5" height="3" fill="#b85a3d" />

        {/* Left stubby arm */}
        <rect x="7" y="34" width="6" height="6" fill="#d97a5c" />

        {/* Terracotta pixel body */}
        <rect x="12" y="23" width="46" height="26" fill="#e28769" />
        <rect x="12" y="23" width="46" height="3" fill="#f0a288" />
        <rect x="12" y="46" width="46" height="3" fill="#c7694b" />

        {/* Focused | | pixel eyes */}
        <g className="px-eyes" fill="#161318">
          <rect x="23" y="31" width="4" height="8" />
          <rect x="44" y="31" width="4" height="8" />
        </g>

        {/* Golden yellow engineering hard hat */}
        <g className="px-hardhat">
          <rect x="5" y="19" width="60" height="4" fill="#eab308" />
          <rect x="10" y="11" width="50" height="9" fill="#facc15" />
          <rect x="16" y="7" width="38" height="5" fill="#fde047" />
          {/* Raised center helmet crown ridges */}
          <rect x="21" y="4" width="9" height="4" fill="#fde047" />
          <rect x="40" y="4" width="9" height="4" fill="#fde047" />
          <rect x="30" y="6" width="10" height="5" fill="#eab308" />
        </g>

        {/* Right arm + swinging pixel hammer */}
        <g className="px-hammer">
          <rect x="57" y="34" width="6" height="6" fill="#d97a5c" />
          {/* Wooden handle angled up-right */}
          <rect x="61" y="32" width="4" height="4" fill="#855a3c" />
          <rect x="64" y="29" width="4" height="4" fill="#855a3c" />
          <rect x="67" y="26" width="4" height="4" fill="#9a6b48" />
          <rect x="70" y="23" width="4" height="4" fill="#9a6b48" />
          {/* Steel hammer head */}
          <rect x="68" y="15" width="10" height="9" fill="#94a3b8" />
          <rect x="70" y="15" width="7" height="3" fill="#e2e8f0" />
          <rect x="68" y="22" width="10" height="2" fill="#64748b" />
        </g>

        {/* Tiny ambient gold work spark to the left */}
        <rect className="px-spark-side" x="2" y="26" width="3" height="3" fill="#fbbf24" />
      </g>
        </g>

      {/* Red-top metallic deploy bell / push switch */}
      <g className="px-bell" shapeRendering="crispEdges">
        <rect className="px-bell-cap" x="72" y="43" width="8" height="4" fill="#ef4444" />
        <rect className="px-bell-cap" x="74" y="42" width="4" height="2" fill="#fca5a5" />
        <rect x="69" y="47" width="14" height="8" fill="#94a3b8" />
        <rect x="71" y="47" width="4" height="6" fill="#cbd5e1" />
        <rect x="66" y="55" width="20" height="3" fill="#64748b" />
        <rect x="73" y="58" width="6" height="2" fill="#cbd5e1" />
      </g>

      {/* Impact sparks bursting upward when hammer strikes */}
      <g className="px-sparks" shapeRendering="crispEdges">
        <rect className="px-spark-1" x="74" y="35" width="3" height="3" fill="#fde047" />
        <rect className="px-spark-2" x="82" y="37" width="3" height="3" fill="#ff8b60" />
        <rect className="px-spark-3" x="67" y="36" width="2.5" height="2.5" fill="#fbbf24" />
      </g>
      </g>
    </g>
  );
}

function CoderSprite({ x = 0, y = 0, hopped = false, onInteract }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className={`px-bot px-coder${hopped ? " is-hopped" : ""}`}
        onClick={onInteract}
        role={onInteract ? "button" : undefined}
        tabIndex={onInteract ? 0 : undefined}
        aria-label={onInteract ? "Coder mascot" : undefined}
        onKeyDown={onInteract ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onInteract(); } } : undefined}
      >
        {/* Invisible full-bounds hit area covering bot + floating terminal */}
        <rect x="4" y="-36" width="66" height="98" fill="transparent" />

        {/* Floating macOS-style dark code window hovering above */}
      <g className="px-terminal" shapeRendering="crispEdges">
        <rect x="10" y="-34" width="54" height="38" fill="#181c29" />
        <rect x="10" y="-34" width="54" height="2" fill="#333c54" />
        <rect x="10" y="2" width="54" height="2" fill="#10131d" />
        <rect x="10" y="-34" width="2" height="38" fill="#2a3247" />
        <rect x="62" y="-34" width="2" height="38" fill="#2a3247" />
        {/* Window titlebar & traffic dots */}
        <rect x="12" y="-32" width="50" height="7" fill="#22283a" />
        <rect x="15" y="-30" width="3" height="3" fill="#ef4444" />
        <rect x="20" y="-30" width="3" height="3" fill="#facc15" />
        <rect x="25" y="-30" width="3" height="3" fill="#22c55e" />
        {/* Animated green syntax code lines */}
        <rect className="px-code-1" x="16" y="-20" width="22" height="3.5" fill="#4ade80" />
        <rect className="px-code-2" x="20" y="-13" width="31" height="3.5" fill="#34d399" />
        <rect className="px-code-3" x="16" y="-6" width="16" height="3.5" fill="#60a5fa" />
        <rect className="px-caret" x="35" y="-6" width="3" height="4" fill="#4ade80" />
      </g>

      {/* Ground contact shadow */}
      <ellipse className="px-shadow" cx="37" cy="60" rx="28" ry="3.5" />

      <g className="px-hop-wrap">
        <g className="px-coder-body" shapeRendering="crispEdges">
        {/* 4 stubby pixel legs peeking below the keyboard */}
        <rect x="20" y="51" width="5" height="7" fill="#c7694b" />
        <rect x="27" y="51" width="5" height="7" fill="#d97a5c" />
        <rect x="42" y="51" width="5" height="7" fill="#d97a5c" />
        <rect x="49" y="51" width="5" height="7" fill="#c7694b" />

        {/* Terracotta pixel head & body behind keyboard */}
        <rect x="14" y="21" width="46" height="26" fill="#e28769" />
        <rect x="14" y="21" width="46" height="3" fill="#f0a288" />

        {/* Focused | | pixel eyes */}
        <g className="px-eyes" fill="#161318">
          <rect x="24" y="34" width="4" height="6" />
          <rect x="46" y="34" width="4" height="6" />
        </g>

        {/* Mechanical pixel keyboard */}
        <rect x="6" y="40" width="62" height="12" fill="#475569" />
        <rect x="6" y="40" width="62" height="2" fill="#64748b" />
        <rect x="6" y="50" width="62" height="2" fill="#334155" />
        {/* Top keycap row */}
        <g fill="#94a3b8">
          <rect x="10" y="43" width="4" height="3" />
          <rect x="16" y="43" width="4" height="3" />
          <rect x="22" y="43" width="4" height="3" />
          <rect x="28" y="43" width="4" height="3" />
          <rect x="34" y="43" width="4" height="3" />
          <rect x="40" y="43" width="4" height="3" />
          <rect x="46" y="43" width="4" height="3" />
          <rect x="52" y="43" width="4" height="3" />
          <rect x="58" y="43" width="4" height="3" />
        </g>
        {/* Bottom keycap row + spacebar */}
        <g fill="#cbd5e1">
          <rect x="12" y="47" width="5" height="2.5" />
          <rect x="19" y="47" width="4" height="2.5" />
          <rect x="25" y="47" width="22" height="2.5" />
          <rect x="49" y="47" width="4" height="2.5" />
          <rect x="55" y="47" width="5" height="2.5" />
        </g>
        {/* Active glowing pressed keycaps */}
        <rect className="px-key-l" x="22" y="43" width="4" height="3" fill="#4ade80" />
        <rect className="px-key-r" x="46" y="43" width="4" height="3" fill="#60a5fa" />

        {/* Left & right typing pixel paws */}
        <rect className="px-paw-l" x="9" y="36" width="9" height="7" fill="#e28769" />
        <rect className="px-paw-l" x="9" y="41" width="9" height="2" fill="#c7694b" />
        <rect className="px-paw-r" x="56" y="36" width="9" height="7" fill="#e28769" />
        <rect className="px-paw-r" x="56" y="41" width="9" height="2" fill="#c7694b" />
        </g>
      </g>
      </g>
    </g>
  );
}

/* Get in touch 2D pixel animation stage:
   Courier bot dispatching animated pixel packets to a mini live inbox terminal. */
export function AirMail() {
  const [hopped, setHopped] = useState(false);

  function triggerHop() {
    playTickClick();
    setHopped(false);
    requestAnimationFrame(() => setHopped(true));
  }

  return (
    <div className="contact-pixel-stage">
      <svg
        className="air-mail"
        viewBox="0 0 340 94"
        fill="none"
        aria-label="Animated 2D pixel courier sending a message"
      >
        <defs>
          <radialGradient id="contact-stage-glow" cx="50%" cy="100%" r="72%">
            <stop offset="0%" stopColor="var(--coral)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--coral)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle warm ambient arc glow */}
        <ellipse cx="170" cy="84" rx="154" ry="38" fill="url(#contact-stage-glow)" />

        {/* Subtle hairline baseline track */}
        <line
          x1="10"
          y1="81"
          x2="330"
          y2="81"
          stroke="var(--px-horizon-line)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Ambient pixel stars */}
        <g shapeRendering="crispEdges">
          <rect className="px-star px-star-1" x="122" y="18" width="3" height="3" fill="var(--px-star-color)" />
          <rect className="px-star px-star-2" x="216" y="13" width="3" height="3" fill="var(--coral)" />
          <rect className="px-star px-star-3" x="298" y="22" width="2.5" height="2.5" fill="var(--blue)" />
        </g>

        {/* Courier pixel mascot trotting eagerly */}
        <g className="contact-courier-run">
          <CourierSprite
            x={26}
            y={20}
            hopped={hopped}
            onInteract={triggerHop}
          />
        </g>

        {/* Animated dashed signal rail + pixel data packets */}
        <line
          className="px-signal-rail"
          x1="108"
          y1="56"
          x2="226"
          y2="56"
          stroke="var(--px-signal-color)"
          strokeWidth="2"
          strokeDasharray="4 6"
          strokeLinecap="round"
        />
        <g shapeRendering="crispEdges">
          <rect className="px-packet px-packet-1" x="112" y="53" width="6" height="6" fill="var(--coral)" />
          <rect className="px-packet px-packet-2" x="112" y="53" width="6" height="6" fill="#60a5fa" />
          <rect className="px-packet px-packet-3" x="112" y="53" width="5" height="5" fill="#4ade80" />
        </g>

        {/* Sleek mini dark dispatch inbox / terminal card */}
        <g className="px-inbox" transform="translate(234 25)" shapeRendering="crispEdges">
          <ellipse className="px-shadow" cx="38" cy="56" rx="30" ry="3" />
          <rect x="0" y="0" width="76" height="50" fill="#181c29" />
          <rect x="0" y="0" width="76" height="2" fill="#333c54" />
          <rect x="0" y="48" width="76" height="2" fill="#0f121b" />
          <rect x="0" y="0" width="2" height="50" fill="#2a3247" />
          <rect x="74" y="0" width="2" height="50" fill="#2a3247" />

          {/* Terminal header bar */}
          <rect x="2" y="2" width="72" height="9" fill="#22283a" />
          <rect x="6" y="5" width="3" height="3" fill="#ef4444" />
          <rect x="11" y="5" width="3" height="3" fill="#facc15" />
          <rect x="16" y="5" width="3" height="3" fill="#22c55e" />
          {/* Live ready dot */}
          <rect className="px-inbox-led" x="65" y="5" width="4" height="3" fill="#4ade80" />

          {/* Pixel envelope / message payload lines */}
          <rect x="8" y="17" width="18" height="12" fill="#3b7cf0" />
          <rect x="10" y="19" width="14" height="2" fill="#93c5fd" />
          <rect x="13" y="21" width="8" height="2" fill="#dbeafe" />
          <rect x="15" y="23" width="4" height="2" fill="#ffffff" />

          {/* Message lines animating on arrival */}
          <rect className="px-msg-line-1" x="32" y="18" width="34" height="3.5" fill="#4ade80" />
          <rect className="px-msg-line-2" x="32" y="25" width="24" height="3.5" fill="#94a3b8" />
          <rect x="8" y="35" width="44" height="3.5" fill="#38bdf8" opacity="0.85" />
          <rect className="px-caret" x="56" y="35" width="3" height="4" fill="#4ade80" />
        </g>
      </svg>
    </div>
  );
}

/* Footer curved 2D pixel horizon with all 3 animated engineering mascots:
   Left: Courier Bot · Center: Builder Bot + Deploy Bell · Right: Coder Bot + Floating Terminal */
export function Riverside() {
  const [hopped, setHopped] = useState({ courier: false, builder: false, coder: false });

  function hop(key) {
    playTickClick();
    setHopped((prev) => ({ ...prev, [key]: false }));
    requestAnimationFrame(() => {
      setHopped((prev) => ({ ...prev, [key]: true }));
    });
  }

  return (
    <div className="riverside pixel-horizon">
      <svg
        viewBox="0 0 1200 186"
        fill="none"
        preserveAspectRatio="xMidYMax slice"
        aria-label="Animated 2D pixel software engineering mascots along the footer horizon"
      >
        <defs>
          <radialGradient id="px-horizon-aura" cx="50%" cy="96%" r="58%">
            <stop offset="0%" stopColor="var(--px-aura-inner)" stopOpacity="0.46" />
            <stop offset="52%" stopColor="var(--px-aura-mid)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--px-aura-mid)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="px-horizon-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--px-sky-top)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--px-sky-bottom)" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Warm subtle atmospheric glow rising behind the curved horizon */}
        <rect x="0" y="0" width="1200" height="162" fill="url(#px-horizon-fade)" />
        <ellipse className="horizon-glow" cx="600" cy="148" rx="540" ry="118" fill="url(#px-horizon-aura)" />

        {/* Subtle twinkling ambient pixel stars */}
        <g shapeRendering="crispEdges">
          <rect className="px-star px-star-1" x="410" y="76" width="3" height="3" fill="var(--px-star-color)" />
          <rect className="px-star px-star-2" x="786" y="64" width="3.5" height="3.5" fill="var(--px-star-color)" />
          <rect className="px-star px-star-3" x="192" y="60" width="2.5" height="2.5" fill="var(--px-star-color)" />
          <rect className="px-star px-star-2" x="1028" y="70" width="3" height="3" fill="var(--px-star-color)" />
          <rect className="px-star px-star-1" x="646" y="42" width="2.5" height="2.5" fill="var(--coral)" />
        </g>

        {/* Sleek gently arched ground horizon matching the reference image */}
        <path
          d="M0 148 Q600 124 1200 148 V186 H0 Z"
          fill="var(--px-ground)"
        />
        <path
          d="M0 148 Q600 124 1200 148"
          stroke="var(--px-horizon-line)"
          strokeWidth="2"
          fill="none"
        />

        {/* Three 2D pixel engineering mascots positioned cleanly along the curve */}
        <CourierSprite
          x={316}
          y={82}
          hopped={hopped.courier}
          onInteract={() => hop("courier")}
        />
        <BuilderSprite
          x={562}
          y={80}
          hopped={hopped.builder}
          onInteract={() => hop("builder")}
        />
        <CoderSprite
          x={806}
          y={82}
          hopped={hopped.coder}
          onInteract={() => hop("coder")}
        />
      </svg>
    </div>
  );
}
