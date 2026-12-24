"use client";

import { useEffect } from "react";

// Clean, non-distracting selectors where a soft translucent liquid-glass
// press sheen feels natural without clipping external badges or mascots.
const CLICK_WAVE_SELECTOR = [
  ".app-dock-tab",
  ".app-dock-standalone",
  ".app-util-btn",
  ".portfolio .action",
  ".svc-btn",
  ".svc-addon-chip",
  ".order-pill",
  ".order-addon",
  ".timeline-row > summary",
  ".skill > summary",
  ".svc-faq-item > summary",
  ".contact-profiles a",
  ".contact-address button",
].join(", ");

export default function SmoothClickEffect() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function onPointerDown(event) {
      if (reduced.matches) return;
      if (event.button !== undefined && event.button !== 0) return;

      const target = event.target?.closest?.(CLICK_WAVE_SELECTOR);
      if (!target || target.disabled) return;

      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const radius = Math.max(
        Math.hypot(x, y),
        Math.hypot(rect.width - x, y),
        Math.hypot(x, rect.height - y),
        Math.hypot(rect.width - x, rect.height - y)
      );
      const size = Math.max(48, Math.ceil(radius * 2.1));

      const wave = document.createElement("span");
      wave.className = "smooth-click-wave";
      wave.setAttribute("aria-hidden", "true");
      wave.style.width = `${size}px`;
      wave.style.height = `${size}px`;
      wave.style.left = `${x - size / 2}px`;
      wave.style.top = `${y - size / 2}px`;

      target.appendChild(wave);
      const cleanup = () => wave.remove();
      wave.addEventListener("animationend", cleanup, { once: true });
      setTimeout(cleanup, 600);
    }

    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return null;
}
