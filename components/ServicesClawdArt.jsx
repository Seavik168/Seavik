"use client";

import { useState } from "react";
import { playTickClick } from "../lib/sound";

/* ==========================================================================
   Compact 2D Pixel Clawd Seated on Each Service Package Card's Top Border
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
          ? "Make the AI assistant jump"
          : "Make the portfolio assistant jump"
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
