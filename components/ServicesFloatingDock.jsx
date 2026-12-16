"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LayoutTemplate, MessageSquareText } from "lucide-react";
import { SERVICES } from "../data/services";
import { playPreviewSound, playTickClick } from "../lib/sound";

const serviceIcons = { portfolio: LayoutTemplate, "web-ai": MessageSquareText };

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

      {/* Ground contact shadow */}
      <ellipse className="svc-clawd-shadow" cx="21" cy="39" rx="11" ry="1.8" fill="currentColor" opacity="0.22" />

      {/* Animated 2D Pixel Builder Clawd */}
      <g className="svc-clawd-body">
        {/* Back legs */}
        <g className="svc-clawd-legs-b">
          <rect x="16" y="31" width="3" height="6" fill="#c36850" />
          <rect x="27" y="31" width="3" height="6" fill="#c36850" />
        </g>

        {/* Front legs */}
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
          <path d="M36 14h2v8h-2z" fill="#8294ac" />
          <path d="M34 10h2v3h2v-3h2v5h-6z" fill="#bdcadd" />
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
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [open]);

  return (
    <aside className="svc-dock" aria-label="Services">
      <Link
        href="/services"
        className="svc-dock-trigger"
        aria-label="Services and pricing"
        aria-describedby="svc-dock-prices"
        data-open={open}
        onPointerEnter={(event) => {
          if (event.pointerType !== "mouse") return;
          setOpen(true);
          playTickClick();
        }}
        onPointerLeave={(event) => {
          if (!event.currentTarget.matches(":focus-visible")) setOpen(false);
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onClick={() => playPreviewSound()}
      >
        <span className="svc-dock-surface" style={{ "--service-count": SERVICES.length }}>
          <span className="svc-dock-card" aria-hidden="true">
            <strong className="svc-dock-title">Services<span>.</span></strong>
            <span className="svc-dock-list" id="svc-dock-prices">
              {SERVICES.map((service, index) => {
                const Icon = serviceIcons[service.icon] || LayoutTemplate;
                return (
                  <span key={service.id} className="svc-dock-row" style={{ "--row": index }}>
                    <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
                    <span className="svc-dock-details">
                      <strong>{service.shortName || service.name}</strong>
                      <span>{service.timeline}</span>
                    </span>
                    <span className="svc-dock-price">From <strong>${service.startingPrice}</strong></span>
                  </span>
                );
              })}
            </span>
            <span className="svc-dock-cta">View packages</span>
          </span>
          <span className="svc-dock-pill" aria-hidden="true">
            <ClawdServiceIcon />
            <span className="svc-dock-label">Services</span>
            <ArrowUpRight className="svc-dock-arrow" size={17} strokeWidth={1.9} />
          </span>
        </span>
      </Link>
    </aside>
  );
}
