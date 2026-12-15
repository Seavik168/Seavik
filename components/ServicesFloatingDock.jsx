"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SERVICES } from "../data/services";
import { playPreviewSound, playTickClick } from "../lib/sound";

const LOWEST_PRICE = Math.min(...SERVICES.map((s) => s.startingPrice));

/* Floating Right-Side Services Button with Animated 2D Pixel Clawd Builder Mascot.
   Follows the viewport smoothly on scroll along the right rail; hover expands
   an executive quick-preview card showing both packages & live starting prices. */

function ClawdServiceIcon() {
  return (
    <svg
      className="svc-dock-clawd"
      viewBox="0 0 44 42"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Floating golden pixel service spark */}
      <g className="svc-clawd-spark">
        <rect x="34" y="2" width="2" height="6" fill="#ffbd29" />
        <rect x="32" y="4" width="6" height="2" fill="#ffbd29" />
        <rect x="34" y="4" width="2" height="2" fill="#fff7ed" />
      </g>

      {/* Secondary ambient coral pixel star */}
      <rect className="svc-clawd-star" x="4" y="7" width="2" height="2" fill="#e48c6e" />

      {/* Ground contact shadow */}
      <ellipse className="svc-clawd-shadow" cx="21" cy="39" rx="11" ry="1.8" fill="currentColor" opacity="0.22" />

      {/* Animated 2D Pixel Builder Clawd */}
      <g className="svc-clawd-body">
        {/* Alternating 4-leg pixel trot pair B (back) */}
        <g className="svc-clawd-legs-b">
          <rect x="16" y="31" width="3" height="6" fill="#c36850" />
          <rect x="27" y="31" width="3" height="6" fill="#c36850" />
        </g>

        {/* Alternating 4-leg pixel trot pair A (front) */}
        <g className="svc-clawd-legs-a">
          <rect x="12" y="31" width="3" height="6.5" fill="#e48c6e" />
          <rect x="12" y="35.5" width="3" height="2" fill="#b85a3d" />
          <rect x="23" y="31" width="3" height="6.5" fill="#e48c6e" />
          <rect x="23" y="35.5" width="3" height="2" fill="#b85a3d" />
        </g>

        {/* Left pixel claw */}
        <rect className="svc-clawd-arm-l" x="5" y="22" width="4" height="4" fill="#db805f" />

        {/* Right waving pixel arm holding gleaming steel wrench */}
        <g className="svc-clawd-wave">
          <rect x="33" y="21" width="4" height="4" fill="#e48c6e" />
          <rect x="36" y="13" width="2" height="9" fill="#94a3b8" />
          <rect x="34.2" y="11" width="5.6" height="2.8" fill="#cbd5e1" />
          <rect x="36" y="11" width="2" height="1.4" fill="#18181b" />
        </g>

        {/* Iconic coral pixel torso (#e48c6e) */}
        <rect x="9" y="15" width="24" height="16" fill="#e48c6e" />
        <rect x="9" y="15" width="24" height="2" fill="#f0a288" />
        <rect x="9" y="29" width="24" height="2" fill="#c36850" />

        {/* Expressive blinking square pixel eyes */}
        <g className="svc-clawd-eyes">
          <rect x="14.5" y="20" width="2.8" height="4.8" fill="#161318" />
          <rect x="24.7" y="20" width="2.8" height="4.8" fill="#161318" />
        </g>

        {/* Iconic golden pixel hard hat with sculpted crown ridges */}
        <g className="svc-clawd-hat">
          <rect x="6" y="13" width="30" height="2.5" fill="#f5a125" />
          <rect x="9" y="9" width="24" height="4.2" fill="#ffbd29" />
          <rect x="13" y="6.5" width="16" height="3" fill="#ffdb69" />
          <rect x="15.5" y="4.5" width="4" height="2.4" fill="#ffdb69" />
          <rect x="22.5" y="4.5" width="4" height="2.4" fill="#ffdb69" />
          <rect x="19.5" y="5.8" width="3" height="2.6" fill="#eab308" />
        </g>
      </g>
    </svg>
  );
}

export default function ServicesFloatingDock() {
  return (
    <aside className="svc-dock" aria-label="Services and products quick access">
      <Link
        href="/services"
        className="svc-dock-trigger"
        aria-label="Explore Products and AI Services — Building Portfolio and Build website + Chatbot AI"
        onMouseEnter={() => playTickClick()}
        onClick={() => playPreviewSound()}
      >
        {/* Hover-expandable executive preview card sliding cleanly left on desktop */}
        <span className="svc-dock-card" aria-hidden="true">
          <span className="svc-dock-card-head">
            <span className="svc-dock-live" />
            <strong>Studio Services</strong>
            <span className="svc-dock-price">From ${LOWEST_PRICE}</span>
          </span>
          <span className="svc-dock-list">
            {SERVICES.map((service) => (
              <span key={service.id} className="svc-dock-row">
                <span className="svc-dock-row-name">{service.name}</span>
                <span className="svc-dock-row-price">${service.startingPrice}</span>
              </span>
            ))}
          </span>
          <span className="svc-dock-cta">
            Configure &amp; Order <ArrowUpRight size={13} />
          </span>
        </span>

        {/* Floating right-edge glass rail button with animated 2D Clawd */}
        <span className="svc-dock-pill">
          <span className="svc-dock-pulse" aria-hidden="true" />
          <span className="svc-dock-icon">
            <ClawdServiceIcon />
          </span>
          <span className="svc-dock-label">Services</span>
          <ArrowUpRight className="svc-dock-arrow" size={13} aria-hidden="true" />
        </span>
      </Link>
    </aside>
  );
}
