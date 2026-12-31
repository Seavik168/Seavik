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
    if (reduced.addEventListener) reduced.addEventListener("change", sync);
    else reduced.addListener?.(sync);
    return () => {
      if (reduced.removeEventListener) reduced.removeEventListener("change", sync);
      else reduced.removeListener?.(sync);
    };
  }, [container]);

  useEffect(() => {
    const root = container.current;
    if (!enabled || !root) return;

    const loopSelector = ".cover, .bio, .organizations, .music-open-stage";
    const revealSelector = [
      ".block-section .section-title",
      ".showcase",
      ".bio",
      ".code-workbench",
      ".activity",
      ".timeline-row",
      ".stack > div",
      ".skill",
      ".certificate",
      ".music-open-stage",
      ".contact .script-label",
      ".contact-guides",
      ".contact-address",
      ".write-message",
      ".svc-hero",
      ".svc-card",
      ".svc-compare",
      ".svc-step",
      ".svc-faq",
      ".svc-cta",
    ].join(", ");

    const loopElements = Array.from(root.querySelectorAll(loopSelector));
    const revealElements = Array.from(root.querySelectorAll(revealSelector));

    // Synchronously activate looping illustrations already within the viewport
    // (fallback for iPadOS Safari IntersectionObserver timing quirks).
    const vh = window.innerHeight || 900;
    for (const el of loopElements) {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 120 && rect.bottom > -120) {
        el.classList.add("in-view");
      }
    }

    if (typeof IntersectionObserver === "undefined") {
      loopElements.forEach((el) => el.classList.add("in-view"));
      return;
    }

    // Wake looping ambient illustrations slightly before entry and pause off-screen.
    const loopObserver = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          target.classList.toggle("in-view", isIntersecting);
        }
      },
      { rootMargin: "120px 0px 120px 0px", threshold: 0.01 }
    );

    // Play smooth entrance reveals once as elements actually enter the viewport,
    // never off-screen 120px early and never flashing elements already scrolled past.
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          revealObserver.unobserve(target);
          if (target.getBoundingClientRect().top < 40 && !target.matches(".svc-hero")) continue;
          target.classList.add("arrive");
        }
      },
      { rootMargin: "0px 0px -32px 0px", threshold: 0.03 }
    );

    loopElements.forEach((el) => loopObserver.observe(el));
    revealElements.forEach((el) => revealObserver.observe(el));

    return () => {
      loopObserver.disconnect();
      revealObserver.disconnect();
      loopElements.forEach((el) => el.classList.remove("in-view"));
      revealElements.forEach((el) => el.classList.remove("arrive"));
    };
  }, [enabled, container]);

  return { enabled };
}
