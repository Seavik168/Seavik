"use client";

import { useEffect, useState } from "react";

export default function usePortfolioMotion(container) {
  // Default to true so Safari/iPadOS never flashes data-motion="off" on hydration
  // (which can permanently freeze SVG SMIL animations in WebKit).
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      setEnabled(!reduced.matches);
    }
    sync();
    if (typeof reduced.addEventListener === "function") {
      reduced.addEventListener("change", sync);
      return () => reduced.removeEventListener("change", sync);
    }
    if (typeof reduced.addListener === "function") {
      reduced.addListener(sync);
      return () => reduced.removeListener(sync);
    }
  }, []);

  useEffect(() => {
    const root = container.current;
    if (!enabled || !root) return;

    const loopSelector = ".bio, .contact-intro, .riverside, .organizations, .work-folders";
    const allSelector =
      ".block-section .section-title, .work-folders, .bio, .code-workbench, .activity, .organizations, .timeline-row, .stack > div, .certificate, .contact-intro, .message-form, .riverside, .footer-inner";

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
