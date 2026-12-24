"use client";

import { useEffect, useState } from "react";

export default function usePortfolioMotion(container) {
  // Default to true so Safari/iPadOS never flashes data-motion="off" on hydration
  // (which can permanently freeze SVG SMIL animations in WebKit).
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    // While the hero waits for input on a software renderer, avoid running
    // full-window canvas and SVG loops behind the static poster.
    const hero = container.current?.querySelector(".silk-hero");
    function sync() {
      setEnabled(!reduced.matches && hero?.dataset.state !== "STATIC");
    }
    const observer = hero && new MutationObserver(sync);
    observer?.observe(hero, { attributes: true, attributeFilter: ["data-state"] });
    sync();
    if (reduced.addEventListener) reduced.addEventListener("change", sync);
    else reduced.addListener?.(sync);
    return () => {
      observer?.disconnect();
      if (reduced.removeEventListener) reduced.removeEventListener("change", sync);
      else reduced.removeListener?.(sync);
    };
  }, [container]);

  useEffect(() => {
    const root = container.current;
    if (!enabled || !root) return;

    const loopSelector = ".hero-portrait, .bio, .riverside, .organizations, .work-folders";
    const allSelector =
      `${loopSelector}, .block-section .section-title, .code-workbench, .activity, .timeline-row, .stack > div, .certificate, .contact-intro, .message-form, .footer-inner`;

    const elements = Array.from(root.querySelectorAll(allSelector));

    // Synchronously activate any looping illustrations already within the viewport
    // (fallback for iPadOS Safari IntersectionObserver timing quirks).
    const vh = window.innerHeight || 900;
    for (const el of elements) {
      if (el.matches(loopSelector)) {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 120 && rect.bottom > -120) {
          el.classList.add("in-view");
        }
      }
    }

    if (typeof IntersectionObserver === "undefined") {
      elements.forEach((el) => {
        if (el.matches(loopSelector)) el.classList.add("in-view");
      });
      return;
    }

    // Play once on entry. Use positive rootMargin (px, not negative %) so iPadOS
    // Safari fires reliably even near the bottom rubber-band scroll boundary.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (target.matches(loopSelector)) {
            target.classList.toggle("in-view", isIntersecting);
            if (isIntersecting) target.classList.add("arrive");
            continue;
          }
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (target.getBoundingClientRect().top < 80) continue;
          target.classList.add("arrive");
        }
      },
      { rootMargin: "120px 0px 120px 0px", threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      elements.forEach((el) => el.classList.remove("arrive", "in-view"));
    };
  }, [enabled, container]);

  return { enabled };
}
