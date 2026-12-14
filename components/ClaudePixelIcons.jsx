"use client";

import { useState } from "react";
import { playTickClick } from "../lib/sound";

/* ==========================================================================
   Claude AI 2D Pixel Mascot & Animated Engineering Icon Suite
   Crisp integer-grid SVGs (shapeRendering="crispEdges") designed to match
   the pure-black Software Engineer UI and Claude terracotta (#e28769) DNA.
   ========================================================================== */

/* Subtle floating Claude pixel sparkles & tiny code glyphs behind the avatar
   (replaces the old blue cloud outlines in the Identity card). */
export function IdentitySkyPixels() {
  return (
    <svg
      className="identity-sky-pixels"
      viewBox="0 0 400 180"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Left floating mini Claude coral pixel burst */}
      <g className="cl-float-slow">
        <rect x="34" y="54" width="4" height="12" fill="#e28769" />
        <rect x="30" y="58" width="12" height="4" fill="#e28769" />
        <rect x="34" y="58" width="4" height="4" fill="#fde047" />
      </g>
      <rect className="cl-twinkle" x="64" y="42" width="3" height="3" fill="#60a5fa" />
      <rect className="cl-twinkle cl-delay-1" x="24" y="88" width="3" height="3" fill="currentColor" opacity="0.45" />
      <rect className="cl-twinkle cl-delay-2" x="78" y="96" width="2.5" height="2.5" fill="#e28769" />

      {/* Right floating pixel bracket & sparkle cluster */}
      <g className="cl-float-slow cl-delay-1" opacity="0.65">
        <rect x="346" y="70" width="3" height="11" fill="#60a5fa" />
        <rect x="343" y="70" width="3" height="3" fill="#60a5fa" />
        <rect x="343" y="78" width="3" height="3" fill="#60a5fa" />
        <rect x="357" y="70" width="3" height="11" fill="#e28769" />
        <rect x="360" y="70" width="3" height="3" fill="#e28769" />
        <rect x="360" y="78" width="3" height="3" fill="#e28769" />
      </g>
      <rect className="cl-twinkle cl-delay-2" x="328" y="54" width="3" height="3" fill="#fbbf24" />
      <rect className="cl-twinkle" x="368" y="102" width="3" height="3" fill="currentColor" opacity="0.4" />
    </svg>
  );
}

/* Curved Pure-Black Claude AI Mini Studio Horizon for the Identity Card bottom
   Left: AI Researcher Bot with Claude Coral Spark
   Center: Coder Bot typing with floating live terminal
   Right: Lo-Fi Headphones Bot with steaming pixel coffee cup */
export function IdentityClaudeStage() {
  const [hopped, setHopped] = useState({ ai: false, coder: false, coffee: false });

  function hop(key) {
    playTickClick();
    setHopped((prev) => ({ ...prev, [key]: false }));
    requestAnimationFrame(() => {
      setHopped((prev) => ({ ...prev, [key]: true }));
    });
  }

  return (
    <svg
      className="identity-claude-stage"
      viewBox="0 0 400 118"
      fill="none"
      aria-label="Animated Claude AI 2D pixel engineering mascots"
    >
      <defs>
        <radialGradient id="id-cl-glow" cx="50%" cy="94%" r="62%">
          <stop offset="0%" stopColor="var(--cl-stage-glow)" stopOpacity="0.34" />
          <stop offset="100%" stopColor="var(--cl-stage-glow)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft ambient studio glow */}
      <ellipse cx="200" cy="96" rx="184" ry="56" fill="url(#id-cl-glow)" />

      {/* Subtle ambient pixel stars */}
      <g shapeRendering="crispEdges">
        <rect className="cl-twinkle" x="116" y="22" width="2.5" height="2.5" fill="var(--cl-star)" />
        <rect className="cl-twinkle cl-delay-1" x="282" y="18" width="3" height="3" fill="#e28769" />
        <rect className="cl-twinkle cl-delay-2" x="364" y="34" width="2.5" height="2.5" fill="#60a5fa" />
        <rect className="cl-twinkle cl-delay-1" x="30" y="36" width="2.5" height="2.5" fill="var(--cl-star)" />
      </g>

      {/* Curved horizon ground */}
      <path d="M0 95 Q200 79 400 95 V118 H0 Z" fill="var(--cl-ground)" />
      <path d="M0 95 Q200 79 400 95" stroke="var(--cl-horizon)" strokeWidth="1.5" fill="none" />

      {/* 1. LEFT: Claude AI Researcher Bot holding a levitating Claude Coral Spark */}
      <g transform="translate(46 41)">
        <g
          className={`cl-bot${hopped.ai ? " is-hopped" : ""}`}
          onClick={() => hop("ai")}
          role="button"
          tabIndex={0}
          aria-label="Claude AI researcher mascot"
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hop("ai"); } }}
        >
          <rect x="-4" y="-18" width="76" height="72" fill="transparent" />
          <ellipse className="cl-shadow" cx="30" cy="52" rx="18" ry="3" />

          {/* Levitating pulsing Claude Starburst above right hand */}
          <g className="cl-spark-orb" shapeRendering="crispEdges">
            <rect x="52" y="2" width="4" height="14" fill="#e28769" />
            <rect x="47" y="7" width="14" height="4" fill="#e28769" />
            <rect x="49" y="4" width="3" height="3" fill="#fbbf24" />
            <rect x="56" y="4" width="3" height="3" fill="#fbbf24" />
            <rect x="49" y="11" width="3" height="3" fill="#fbbf24" />
            <rect x="56" y="11" width="3" height="3" fill="#fbbf24" />
            <rect x="52" y="7" width="4" height="4" fill="#fff7ed" />
          </g>

          <g className="cl-hop-wrap" shapeRendering="crispEdges">
            <g className="cl-idle-bob">
              {/* 4 stubby legs */}
              <rect x="14" y="42" width="4" height="8" fill="#d97a5c" />
              <rect x="21" y="42" width="4" height="8" fill="#b85a3d" />
              <rect x="33" y="42" width="4" height="8" fill="#b85a3d" />
              <rect x="40" y="42" width="4" height="8" fill="#d97a5c" />

              {/* Arms (right arm raised toward Claude spark) */}
              <rect x="5" y="29" width="5" height="5" fill="#d97a5c" />
              <rect className="cl-wave-arm" x="48" y="23" width="6" height="5" fill="#d97a5c" />
              <rect className="cl-wave-arm" x="52" y="19" width="4" height="5" fill="#e28769" />

              {/* Terracotta pixel body */}
              <rect x="10" y="20" width="38" height="22" fill="#e28769" />
              <rect x="10" y="20" width="38" height="3" fill="#f0a288" />
              <rect x="10" y="39" width="38" height="3" fill="#c7694b" />

              {/* Sleek engineer glasses + lens glint */}
              <rect x="15" y="26" width="11" height="8" fill="#18181b" />
              <rect x="32" y="26" width="11" height="8" fill="#18181b" />
              <rect x="26" y="29" width="6" height="2" fill="#18181b" />
              <rect x="17" y="28" width="7" height="4" fill="#1e293b" />
              <rect x="34" y="28" width="7" height="4" fill="#1e293b" />
              <rect className="cl-lens-glint" x="18" y="28" width="3" height="2" fill="#60a5fa" />
              <rect className="cl-lens-glint" x="35" y="28" width="3" height="2" fill="#60a5fa" />
            </g>
          </g>
        </g>
      </g>

      {/* 2. CENTER: Claude Coder Bot with mechanical keyboard & live terminal */}
      <g transform="translate(168 38)">
        <g
          className={`cl-bot${hopped.coder ? " is-hopped" : ""}`}
          onClick={() => hop("coder")}
          role="button"
          tabIndex={0}
          aria-label="Claude coder mascot"
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hop("coder"); } }}
        >
          <rect x="0" y="-30" width="64" height="84" fill="transparent" />

          {/* Floating mini dark code terminal */}
          <g className="cl-term-float" shapeRendering="crispEdges">
            <rect x="9" y="-27" width="46" height="32" fill="#141722" />
            <rect x="9" y="-27" width="46" height="2" fill="#2e354a" />
            <rect x="9" y="3" width="46" height="2" fill="#0b0d14" />
            <rect x="9" y="-27" width="2" height="32" fill="#262c3f" />
            <rect x="53" y="-27" width="2" height="32" fill="#262c3f" />
            <rect x="11" y="-25" width="42" height="6" fill="#1e2333" />
            <rect x="14" y="-23" width="2.5" height="2.5" fill="#ef4444" />
            <rect x="18" y="-23" width="2.5" height="2.5" fill="#facc15" />
            <rect x="22" y="-23" width="2.5" height="2.5" fill="#22c55e" />
            <rect className="cl-code-1" x="15" y="-15" width="18" height="3" fill="#4ade80" />
            <rect className="cl-code-2" x="18" y="-9" width="25" height="3" fill="#e28769" />
            <rect className="cl-code-3" x="15" y="-3" width="14" height="3" fill="#60a5fa" />
            <rect className="cl-caret" x="32" y="-3" width="2.5" height="3.5" fill="#4ade80" />
          </g>

          <ellipse className="cl-shadow" cx="32" cy="51" rx="24" ry="3" />

          <g className="cl-hop-wrap" shapeRendering="crispEdges">
            {/* Stubby legs */}
            <rect x="17" y="43" width="4" height="6" fill="#c7694b" />
            <rect x="23" y="43" width="4" height="6" fill="#d97a5c" />
            <rect x="37" y="43" width="4" height="6" fill="#d97a5c" />
            <rect x="43" y="43" width="4" height="6" fill="#c7694b" />

            {/* Body */}
            <rect x="12" y="18" width="40" height="22" fill="#e28769" />
            <rect x="12" y="18" width="40" height="3" fill="#f0a288" />
            {/* Eyes */}
            <g className="cl-eyes" fill="#161318">
              <rect x="21" y="28" width="3.5" height="5.5" />
              <rect x="39.5" y="28" width="3.5" height="5.5" />
            </g>

            {/* Mechanical keyboard */}
            <rect x="5" y="34" width="54" height="10" fill="#3f4b5e" />
            <rect x="5" y="34" width="54" height="2" fill="#64748b" />
            <rect x="5" y="42" width="54" height="2" fill="#27303f" />
            <g fill="#94a3b8">
              <rect x="9" y="37" width="3.5" height="2.5" />
              <rect x="14" y="37" width="3.5" height="2.5" />
              <rect x="19" y="37" width="3.5" height="2.5" />
              <rect x="24" y="37" width="3.5" height="2.5" />
              <rect x="29" y="37" width="3.5" height="2.5" />
              <rect x="34" y="37" width="3.5" height="2.5" />
              <rect x="39" y="37" width="3.5" height="2.5" />
              <rect x="44" y="37" width="3.5" height="2.5" />
              <rect x="49" y="37" width="3.5" height="2.5" />
            </g>
            <rect className="cl-key-l" x="19" y="37" width="3.5" height="2.5" fill="#4ade80" />
            <rect className="cl-key-r" x="39" y="37" width="3.5" height="2.5" fill="#e28769" />

            {/* Tapping paws */}
            <rect className="cl-paw-l" x="8" y="30" width="8" height="6" fill="#e28769" />
            <rect className="cl-paw-r" x="48" y="30" width="8" height="6" fill="#e28769" />
          </g>
        </g>
      </g>

      {/* 3. RIGHT: Claude Lo-Fi Headphones Bot + Steaming Pixel Coffee */}
      <g transform="translate(290 41)">
        <g
          className={`cl-bot${hopped.coffee ? " is-hopped" : ""}`}
          onClick={() => hop("coffee")}
          role="button"
          tabIndex={0}
          aria-label="Claude coffee and headphones mascot"
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hop("coffee"); } }}
        >
          <rect x="-4" y="-8" width="76" height="64" fill="transparent" />
          <ellipse className="cl-shadow" cx="29" cy="52" rx="18" ry="3" />
          <ellipse className="cl-shadow" cx="59" cy="51" rx="8" ry="2.2" />

          <g className="cl-hop-wrap" shapeRendering="crispEdges">
            <g className="cl-groove-bob">
              {/* 4 stubby legs */}
              <rect x="14" y="42" width="4" height="8" fill="#d97a5c" />
              <rect x="21" y="42" width="4" height="8" fill="#b85a3d" />
              <rect x="33" y="42" width="4" height="8" fill="#b85a3d" />
              <rect x="40" y="42" width="4" height="8" fill="#d97a5c" />

              {/* Body */}
              <rect x="10" y="20" width="38" height="22" fill="#e28769" />
              <rect x="10" y="20" width="38" height="3" fill="#f0a288" />
              <rect x="10" y="39" width="38" height="3" fill="#c7694b" />

              {/* Studio headphones band & earcups */}
              <rect x="12" y="13" width="34" height="3" fill="#94a3b8" />
              <rect x="8" y="16" width="4" height="10" fill="#64748b" />
              <rect x="46" y="16" width="4" height="10" fill="#64748b" />
              <rect x="5" y="23" width="6" height="12" fill="#3b82f6" />
              <rect x="6" y="25" width="2" height="8" fill="#93c5fd" />
              <rect x="47" y="23" width="6" height="12" fill="#3b82f6" />
              <rect x="50" y="25" width="2" height="8" fill="#93c5fd" />

              {/* Happy relaxed ^ ^ eyes */}
              <g fill="#161318">
                <rect x="18" y="30" width="3" height="2.5" />
                <rect x="21" y="28" width="3" height="2.5" />
                <rect x="24" y="30" width="3" height="2.5" />
                <rect x="31" y="30" width="3" height="2.5" />
                <rect x="34" y="28" width="3" height="2.5" />
                <rect x="37" y="30" width="3" height="2.5" />
              </g>
            </g>
          </g>

          {/* Steaming pixel coffee mug */}
          <g shapeRendering="crispEdges">
            <rect x="54" y="37" width="11" height="12" fill="#e4e4e7" />
            <rect x="54" y="37" width="11" height="2.5" fill="#ffffff" />
            <rect x="56" y="39" width="7" height="2" fill="#78350f" />
            <rect x="65" y="40" width="3" height="6" fill="#a1a1aa" />
            <rect x="65" y="42" width="1.5" height="2" fill="var(--cl-ground)" />
            {/* Animated rising pixel steam */}
            <rect className="cl-steam-1" x="56" y="31" width="2.5" height="3" fill="#e28769" />
            <rect className="cl-steam-2" x="60" y="29" width="2.5" height="3" fill="#d4d4d8" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/* ==========================================================================
   3 Bespoke Mini Animated Claude AI 2D Pillar Icons (About -> Focus Pillars)
   ========================================================================== */
export function ClaudePillarIcon({ kind }) {
  const [hopped, setHopped] = useState(false);

  function trigger() {
    playTickClick();
    setHopped(false);
    requestAnimationFrame(() => setHopped(true));
  }

  return (
    <button
      type="button"
      className={`cl-pillar-icon${hopped ? " is-hopped" : ""}`}
      onClick={trigger}
      aria-label={`${kind} animated Claude icon`}
    >
      <svg viewBox="0 0 36 36" fill="none" shapeRendering="crispEdges" aria-hidden="true">
        {kind === "backend" && (
          <g className="cl-hop-wrap">
            {/* Crisp dark 3-rack pixel server tower */}
            <rect x="5" y="6" width="16" height="24" fill="#181c28" />
            <rect x="5" y="6" width="16" height="2" fill="#334155" />
            <rect x="7" y="10" width="12" height="5" fill="#242b3d" />
            <rect x="7" y="17" width="12" height="5" fill="#242b3d" />
            <rect x="7" y="24" width="12" height="4" fill="#242b3d" />
            {/* Live blinking server LEDs */}
            <rect className="cl-led-1" x="9" y="11.5" width="2.5" height="2" fill="#4ade80" />
            <rect className="cl-led-2" x="9" y="18.5" width="2.5" height="2" fill="#60a5fa" />
            <rect className="cl-led-3" x="9" y="25" width="2.5" height="2" fill="#e28769" />
            <rect x="13" y="12" width="4" height="1.5" fill="#64748b" />
            <rect x="13" y="19" width="4" height="1.5" fill="#64748b" />
            {/* Mini Claude mascot peering beside server */}
            <g className="cl-mini-bob">
              <rect x="20" y="17" width="12" height="9" fill="#e28769" />
              <rect x="20" y="17" width="12" height="2" fill="#f0a288" />
              <rect x="22" y="20" width="2" height="3" fill="#161318" />
              <rect x="28" y="20" width="2" height="3" fill="#161318" />
              <rect x="22" y="26" width="2.5" height="4" fill="#c7694b" />
              <rect x="27.5" y="26" width="2.5" height="4" fill="#c7694b" />
            </g>
            {/* Floating rising packet pixel */}
            <rect className="cl-packet-up" x="24" y="10" width="3" height="3" fill="#4ade80" />
          </g>
        )}

        {kind === "fullstack" && (
          <g className="cl-hop-wrap">
            {/* Dark pixel browser frame */}
            <rect x="4" y="6" width="28" height="20" fill="#181c28" />
            <rect x="4" y="6" width="28" height="5" fill="#252c3f" />
            <rect x="6.5" y="7.5" width="2" height="2" fill="#ef4444" />
            <rect x="10" y="7.5" width="2" height="2" fill="#facc15" />
            <rect x="13.5" y="7.5" width="2" height="2" fill="#22c55e" />
            {/* Animated UI layout blocks */}
            <rect className="cl-code-1" x="7" y="13.5" width="10" height="2.5" fill="#60a5fa" />
            <rect className="cl-code-2" x="7" y="18" width="14" height="2.5" fill="#4ade80" />
            {/* Mini Claude mascot peeking at bottom-right */}
            <g className="cl-mini-bob">
              <rect x="20" y="20" width="12" height="9" fill="#e28769" />
              <rect x="20" y="20" width="12" height="2" fill="#f0a288" />
              <rect x="22" y="23" width="2" height="3" fill="#161318" />
              <rect x="28" y="23" width="2" height="3" fill="#161318" />
              <rect x="22" y="29" width="2.5" height="3" fill="#c7694b" />
              <rect x="27.5" y="29" width="2.5" height="3" fill="#c7694b" />
            </g>
          </g>
        )}

        {kind === "ai" && (
          <g className="cl-hop-wrap">
            {/* Pulsing Claude AI Coral Pixel Starburst overhead */}
            <g className="cl-spark-orb">
              <rect x="16.5" y="3" width="3" height="11" fill="#e28769" />
              <rect x="12.5" y="7" width="11" height="3" fill="#e28769" />
              <rect x="14" y="4.5" width="2.5" height="2.5" fill="#fbbf24" />
              <rect x="19.5" y="4.5" width="2.5" height="2.5" fill="#fbbf24" />
              <rect x="14" y="10" width="2.5" height="2.5" fill="#fbbf24" />
              <rect x="19.5" y="10" width="2.5" height="2.5" fill="#fbbf24" />
              <rect x="16.5" y="7" width="3" height="3" fill="#fff7ed" />
            </g>
            {/* Tiny neural pixel sparks */}
            <rect className="cl-twinkle" x="6" y="11" width="2.5" height="2.5" fill="#60a5fa" />
            <rect className="cl-twinkle cl-delay-1" x="28" y="12" width="2.5" height="2.5" fill="#4ade80" />
            {/* Mini Claude AI Mascot */}
            <g className="cl-mini-bob">
              <rect x="10" y="17" width="16" height="11" fill="#e28769" />
              <rect x="10" y="17" width="16" height="2" fill="#f0a288" />
              <rect x="7" y="21" width="3" height="3" fill="#d97a5c" />
              <rect x="26" y="21" width="3" height="3" fill="#d97a5c" />
              <rect x="13.5" y="21" width="2" height="3.5" fill="#161318" />
              <rect x="20.5" y="21" width="2" height="3.5" fill="#161318" />
              <rect x="12" y="28" width="2.5" height="4" fill="#c7694b" />
              <rect x="16" y="28" width="2.5" height="4" fill="#b85a3d" />
              <rect x="21.5" y="28" width="2.5" height="4" fill="#c7694b" />
            </g>
          </g>
        )}
      </svg>
    </button>
  );
}
