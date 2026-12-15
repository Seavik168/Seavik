"use client";

import { useState } from "react";
import { playTickClick } from "../lib/sound";

/* ==========================================================================
   Bespoke 2D Pixel Clawd Engineering Scenes for /services
   Crisp integer-grid pixel art matching ContactArt.jsx & lib/clawdRunner.js:
   - ServicesStudioStage: Coder Clawd + live signal packets + Builder Clawd
     hammering the Deploy Bell inside the Hero Studio Standards card.
   - PortfolioClawdScene: Portfolio Architect Clawd beside a live dark
     browser wireframe + animated GitHub activity matrix (Card 01).
   - ChatbotWebClawdScene: Visor AI Engineer Clawd powering a full-stack
     dashboard + 24/7 bilingual KH/EN chatbot bubble (Card 02).
   Click any Clawd mascot for an interactive spring hop + studio tick sound.
   ========================================================================== */

function useHop() {
  const [hopped, setHopped] = useState(false);
  function trigger() {
    playTickClick();
    setHopped(false);
    requestAnimationFrame(() => setHopped(true));
  }
  return [hopped, trigger];
}

export function ServicesStudioStage() {
  const [coderHop, hopCoder] = useHop();
  const [builderHop, hopBuilder] = useHop();

  return (
    <div className="svc-clawd-stage">
      <div className="svc-stage-bar" aria-hidden="true">
        <span className="svc-stage-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="svc-stage-title">seavik-studio · live-pipeline</span>
        <span className="svc-stage-pill">
          <b /> READY
        </span>
      </div>

      <svg
        className="svc-stage-svg"
        viewBox="0 0 420 126"
        fill="none"
        role="img"
        aria-label="Animated 2D pixel Clawd engineers coding and deploying software"
      >
        <defs>
          <radialGradient id="svc-stage-coral" cx="50%" cy="100%" r="68%">
            <stop offset="0%" stopColor="#e48c6e" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#e48c6e" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#e48c6e" stopOpacity="0" />
          </radialGradient>
          <pattern id="svc-stage-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Subtle technical blueprint grid + warm coral ground aura */}
        <rect x="0" y="0" width="420" height="126" fill="url(#svc-stage-grid)" />
        <ellipse cx="210" cy="118" rx="196" ry="42" fill="url(#svc-stage-coral)" />

        {/* Ambient twinkling pixel stars */}
        <g shapeRendering="crispEdges">
          <rect className="sc-star sc-star-1" x="34" y="18" width="3" height="3" fill="#94a3b8" />
          <rect className="sc-star sc-star-2" x="196" y="14" width="3" height="3" fill="#e48c6e" />
          <rect className="sc-star sc-star-3" x="234" y="26" width="2.5" height="2.5" fill="#60a5fa" />
          <rect className="sc-star sc-star-2" x="386" y="20" width="3" height="3" fill="#fbbf24" />
        </g>

        {/* Ground studio horizon rail */}
        <line x1="16" y1="108" x2="404" y2="108" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />

        {/* === LEFT: CODER CLAWD + FLOATING MACOS TERMINAL === */}
        <g transform="translate(36 46)">
          <g
            className={`sc-bot sc-coder${coderHop ? " is-hopped" : ""}`}
            onClick={hopCoder}
            role="button"
            tabIndex={0}
            aria-label="Coder Clawd mascot — click to hop"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                hopCoder();
              }
            }}
          >
            <rect x="0" y="-36" width="84" height="100" fill="transparent" />

            {/* Floating macOS Code Window */}
            <g className="sc-float-win" shapeRendering="crispEdges">
              <rect x="10" y="-34" width="60" height="38" fill="#131724" />
              <rect x="10" y="-34" width="60" height="2" fill="#2d364d" />
              <rect x="10" y="2" width="60" height="2" fill="#0b0e17" />
              <rect x="10" y="-34" width="2" height="38" fill="#252d42" />
              <rect x="68" y="-34" width="2" height="38" fill="#252d42" />
              {/* Titlebar */}
              <rect x="12" y="-32" width="56" height="7" fill="#1c2233" />
              <rect x="15" y="-30" width="3" height="3" fill="#ef4444" />
              <rect x="20" y="-30" width="3" height="3" fill="#facc15" />
              <rect x="25" y="-30" width="3" height="3" fill="#22c55e" />
              {/* Animated syntax bars */}
              <rect className="sc-code-1" x="16" y="-20" width="24" height="3.5" fill="#4ade80" />
              <rect className="sc-code-2" x="20" y="-13" width="34" height="3.5" fill="#60a5fa" />
              <rect className="sc-code-3" x="16" y="-6" width="18" height="3.5" fill="#e48c6e" />
              <rect className="sc-caret" x="37" y="-6" width="3" height="4" fill="#4ade80" />
            </g>

            {/* Contact shadow */}
            <ellipse cx="40" cy="61" rx="28" ry="3.2" fill="rgba(0,0,0,0.58)" />

            <g className="sc-hop-wrap">
              <g className="sc-coder-body" shapeRendering="crispEdges">
                {/* 4 stubby pixel legs */}
                <rect x="22" y="51" width="5" height="8" fill="#c36850" />
                <rect x="29" y="51" width="5" height="8" fill="#d97a5c" />
                <rect x="46" y="51" width="5" height="8" fill="#d97a5c" />
                <rect x="53" y="51" width="5" height="8" fill="#c36850" />

                {/* Studio headphones band */}
                <rect x="17" y="16" width="46" height="4" fill="#94a3b8" />
                <rect x="13" y="20" width="4" height="16" fill="#64748b" />
                <rect x="63" y="20" width="4" height="16" fill="#64748b" />
                <rect x="11" y="28" width="5" height="11" fill="#3b82f6" />
                <rect x="12" y="30" width="2" height="7" fill="#93c5fd" />
                <rect x="64" y="28" width="5" height="11" fill="#3b82f6" />
                <rect x="66" y="30" width="2" height="7" fill="#93c5fd" />

                {/* Iconic coral torso */}
                <rect x="17" y="22" width="46" height="26" fill="#e48c6e" />
                <rect x="17" y="22" width="46" height="3" fill="#f0a288" />

                {/* Blinking square eyes */}
                <g className="sc-eyes" fill="#161318">
                  <rect x="27" y="32" width="4" height="7" />
                  <rect x="49" y="32" width="4" height="7" />
                </g>

                {/* Mechanical pixel keyboard */}
                <rect x="9" y="41" width="62" height="12" fill="#475569" />
                <rect x="9" y="41" width="62" height="2" fill="#64748b" />
                <rect x="9" y="51" width="62" height="2" fill="#334155" />
                <g fill="#94a3b8">
                  <rect x="13" y="44" width="4" height="3" />
                  <rect x="19" y="44" width="4" height="3" />
                  <rect x="25" y="44" width="4" height="3" />
                  <rect x="31" y="44" width="4" height="3" />
                  <rect x="37" y="44" width="4" height="3" />
                  <rect x="43" y="44" width="4" height="3" />
                  <rect x="49" y="44" width="4" height="3" />
                  <rect x="55" y="44" width="4" height="3" />
                  <rect x="61" y="44" width="4" height="3" />
                </g>
                <rect x="26" y="48" width="26" height="2.5" fill="#cbd5e1" />
                <rect className="sc-key-l" x="25" y="44" width="4" height="3" fill="#4ade80" />
                <rect className="sc-key-r" x="49" y="44" width="4" height="3" fill="#60a5fa" />

                {/* Typing pixel paws */}
                <rect className="sc-paw-l" x="12" y="37" width="9" height="7" fill="#e48c6e" />
                <rect className="sc-paw-r" x="59" y="37" width="9" height="7" fill="#e48c6e" />
              </g>
            </g>
          </g>
        </g>

        {/* === CENTER: LIVE DATA PACKET CONDUIT === */}
        <g aria-hidden="true">
          <line
            className="sc-rail"
            x1="138"
            y1="82"
            x2="262"
            y2="82"
            stroke="rgba(148, 163, 184, 0.32)"
            strokeWidth="2"
            strokeDasharray="4 6"
            strokeLinecap="round"
          />
          <g shapeRendering="crispEdges">
            <rect className="sc-pkt sc-pkt-1" x="142" y="79" width="6" height="6" fill="#e48c6e" />
            <rect className="sc-pkt sc-pkt-2" x="142" y="79" width="6" height="6" fill="#60a5fa" />
            <rect className="sc-pkt sc-pkt-3" x="142" y="79" width="5" height="5" fill="#4ade80" />
          </g>
          {/* Floating mini SHIP status pill above rail */}
          <g transform="translate(173 48)" shapeRendering="crispEdges">
            <rect x="0" y="0" width="54" height="18" fill="#131724" />
            <rect x="0" y="0" width="54" height="1.5" fill="#2d364d" />
            <rect x="0" y="16.5" width="54" height="1.5" fill="#0b0e17" />
            <rect className="sc-led" x="6" y="7" width="4" height="4" fill="#22c55e" />
            <rect x="14" y="7" width="16" height="3.5" fill="#cbd5e1" />
            <rect x="33" y="7" width="14" height="3.5" fill="#e48c6e" />
          </g>
        </g>

        {/* === RIGHT: BUILDER CLAWD + GOLDEN HARD HAT + DEPLOY BELL === */}
        <g transform="translate(274 47)">
          <g
            className={`sc-bot sc-builder${builderHop ? " is-hopped" : ""}`}
            onClick={hopBuilder}
            role="button"
            tabIndex={0}
            aria-label="Builder Clawd mascot — click to hop"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                hopBuilder();
              }
            }}
          >
            <rect x="0" y="0" width="102" height="64" fill="transparent" />

            {/* Ground shadows */}
            <ellipse cx="36" cy="60" rx="22" ry="3.2" fill="rgba(0,0,0,0.58)" />
            <ellipse cx="82" cy="59" rx="11" ry="2.4" fill="rgba(0,0,0,0.5)" />

            <g className="sc-hop-wrap">
              <g className="sc-builder-body" shapeRendering="crispEdges">
                {/* 4 legs */}
                <rect x="19" y="48" width="5" height="10" fill="#d97a5c" />
                <rect x="19" y="55" width="5" height="3" fill="#b85a3d" />
                <rect x="27" y="48" width="5" height="10" fill="#c36850" />
                <rect x="40" y="48" width="5" height="10" fill="#c36850" />
                <rect x="48" y="48" width="5" height="10" fill="#d97a5c" />
                <rect x="48" y="55" width="5" height="3" fill="#b85a3d" />

                {/* Left claw */}
                <rect x="8" y="34" width="6" height="6" fill="#d97a5c" />

                {/* Iconic coral pixel body */}
                <rect x="13" y="23" width="46" height="26" fill="#e48c6e" />
                <rect x="13" y="23" width="46" height="3" fill="#f0a288" />
                <rect x="13" y="46" width="46" height="3" fill="#c36850" />

                {/* Blinking square eyes */}
                <g className="sc-eyes" fill="#161318">
                  <rect x="24" y="31" width="4" height="8" />
                  <rect x="45" y="31" width="4" height="8" />
                </g>

                {/* Iconic golden pixel hard hat with crown ridges */}
                <g className="sc-hardhat">
                  <rect x="6" y="19" width="60" height="4" fill="#f5a125" />
                  <rect x="11" y="11" width="50" height="9" fill="#ffbd29" />
                  <rect x="17" y="7" width="38" height="5" fill="#ffdb69" />
                  <rect x="22" y="4" width="9" height="4" fill="#ffdb69" />
                  <rect x="41" y="4" width="9" height="4" fill="#ffdb69" />
                  <rect x="31" y="6" width="10" height="5" fill="#eab308" />
                </g>

                {/* Right arm + swinging hammer */}
                <g className="sc-hammer">
                  <rect x="58" y="34" width="6" height="6" fill="#d97a5c" />
                  <rect x="63" y="32" width="4" height="4" fill="#855a3c" />
                  <rect x="66" y="29" width="4" height="4" fill="#855a3c" />
                  <rect x="69" y="26" width="4" height="4" fill="#9a6b48" />
                  <rect x="72" y="23" width="4" height="4" fill="#9a6b48" />
                  <rect x="70" y="15" width="10" height="9" fill="#94a3b8" />
                  <rect x="72" y="15" width="7" height="3" fill="#e2e8f0" />
                  <rect x="70" y="22" width="10" height="2" fill="#64748b" />
                </g>
              </g>
            </g>

            {/* Deploy switch bell */}
            <g className="sc-bell" shapeRendering="crispEdges">
              <rect className="sc-bell-cap" x="78" y="43" width="8" height="4" fill="#ef4444" />
              <rect className="sc-bell-cap" x="80" y="42" width="4" height="2" fill="#fca5a5" />
              <rect x="75" y="47" width="14" height="8" fill="#94a3b8" />
              <rect x="77" y="47" width="4" height="6" fill="#cbd5e1" />
              <rect x="72" y="55" width="20" height="3" fill="#64748b" />
              <rect x="79" y="58" width="6" height="2" fill="#cbd5e1" />
            </g>

            {/* Hammer impact sparks */}
            <g shapeRendering="crispEdges">
              <rect className="sc-spark sc-spark-1" x="80" y="34" width="3" height="3" fill="#fde047" />
              <rect className="sc-spark sc-spark-2" x="89" y="36" width="3" height="3" fill="#e48c6e" />
              <rect className="sc-spark sc-spark-3" x="72" y="35" width="2.5" height="2.5" fill="#fbbf24" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

export function CardBarClawd({ variant = "portfolio" }) {
  const [hopped, triggerHop] = useHop();
  const isAi = variant === "chatbot";

  return (
    <button
      type="button"
      className={`svc-bar-clawd${hopped ? " is-hopped" : ""}`}
      onClick={triggerHop}
      aria-label={
        isAi
          ? "Tiny AI Clawd sitting on Build website + Chatbot AI card — click to hop"
          : "Tiny Clawd sitting on Building Portfolio card — click to hop"
      }
      title="Click Clawd"
    >
      <svg
        viewBox="0 0 46 34"
        fill="none"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {/* Subtle contact shadow resting directly on the card's top border line (y = 25) */}
        <ellipse cx="23" cy="25.5" rx="11" ry="1.6" fill="rgba(0,0,0,0.34)" />

        <g className="sc-hop-wrap">
          <g className="sc-sit-body">
            {/* Ambient mini pixel spark */}
            {isAi ? (
              <g className="sc-star sc-star-2">
                <rect x="38" y="4" width="2" height="6" fill="#4ade80" />
                <rect x="36" y="6" width="6" height="2" fill="#4ade80" />
                <rect x="38" y="6" width="2" height="2" fill="#dcfce7" />
              </g>
            ) : (
              <g className="sc-star sc-star-1">
                <rect x="38" y="5" width="2" height="6" fill="#fbbf24" />
                <rect x="36" y="7" width="6" height="2" fill="#fbbf24" />
                <rect x="38" y="7" width="2" height="2" fill="#fff7ed" />
              </g>
            )}

            {/* Back tiny feet tucked behind edge */}
            <rect x="13" y="24" width="3" height="3" fill="#b85a3d" />
            <rect x="30" y="24" width="3" height="3" fill="#b85a3d" />

            {/* Two tiny dangling pixel legs hanging over the card's top bar & kicking gently */}
            <g className="sc-dangle-l">
              <rect x="16.5" y="24" width="3.5" height="7" fill="#d97a5c" />
              <rect x="16.5" y="29" width="3.5" height="2" fill="#b85a3d" />
            </g>
            <g className="sc-dangle-r">
              <rect x="26" y="24" width="3.5" height="7" fill="#d97a5c" />
              <rect x="26" y="29" width="3.5" height="2" fill="#b85a3d" />
            </g>

            {/* Left stubby arm resting at side */}
            <rect x="7.5" y="17" width="3.5" height="3.5" fill="#db805f" />

            {/* Right gently waving stubby arm */}
            <g className="sc-wave-arm">
              <rect x="35" y="16" width="3.5" height="3.5" fill="#e48c6e" />
            </g>

            {/* Iconic compact 24x14 coral pixel body sitting directly on y = 25 */}
            <rect x="11" y="11" width="24" height="14" fill="#e48c6e" />
            <rect x="11" y="11" width="24" height="2" fill="#f0a288" />
            <rect x="11" y="23" width="24" height="2" fill="#c36850" />

            {isAi ? (
              <>
                {/* Mini AI antenna crest on top of head */}
                <rect x="19" y="8" width="8" height="3" fill="#334155" />
                <rect x="21.5" y="4.5" width="3" height="3.5" fill="#60a5fa" />
                <rect className="sc-led" x="22" y="2" width="2" height="2.5" fill="#fbbf24" />

                {/* Sleek dark AI visor + glowing cyan/emerald blinking eyes */}
                <rect x="13.5" y="14.5" width="19" height="6" fill="#111622" />
                <g className="sc-eyes">
                  <rect x="16.5" y="16.5" width="3.5" height="2.5" fill="#60a5fa" />
                  <rect x="26" y="16.5" width="3.5" height="2.5" fill="#4ade80" />
                </g>
              </>
            ) : (
              <>
                {/* Crisp blinking square pixel eyes + subtle developer glasses */}
                <g className="sc-eyes" fill="#161318">
                  <rect x="16.5" y="15.5" width="2.6" height="4.4" />
                  <rect x="26.9" y="15.5" width="2.6" height="4.4" />
                </g>
                <rect x="14" y="14.5" width="7.2" height="6.2" fill="#0f172a" opacity="0.22" />
                <rect x="24.8" y="14.5" width="7.2" height="6.2" fill="#0f172a" opacity="0.22" />
                <rect x="21.2" y="16.8" width="3.6" height="1.4" fill="#1e293b" />
                <rect x="15" y="15.2" width="2.2" height="1.2" fill="#93c5fd" />
                <rect x="25.8" y="15.2" width="2.2" height="1.2" fill="#93c5fd" />
              </>
            )}
          </g>
        </g>
      </svg>
    </button>
  );
}
