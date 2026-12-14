"use client";

import { useEffect, useState } from "react";

export default function usePortfolioMotion(container) {
  const [enabled, setEnabled] = useState(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      setEnabled(!reduced.matches);
    }
    sync();
    reduced.addEventListener("change", sync);
    return () => reduced.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!enabled || !container.current) return;
    // Play once on entry. Until the animation starts, content is fully visible,
    // including when the browser follows a bookmark or scripts are unavailable.
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        // Loop illustrations only while they are in view.
        if (target.matches(".bio, .contact-intro, .riverside, .organizations, .work-folders")) {
          target.classList.toggle("in-view", isIntersecting);
          if (isIntersecting) target.classList.add("arrive");
          continue;
        }
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (target.getBoundingClientRect().top < 80) continue;
        target.classList.add("arrive");
      }
    }, { rootMargin: "0px 0px -4% 0px" });
    const elements = container.current.querySelectorAll(
      ".block-section .section-title, .work-folders, .bio, .code-workbench, .activity, .organizations, .timeline-row, .stack > div, .certificate, .contact-intro, .message-form, .riverside, .footer-inner"
    );
    elements.forEach(el => observer.observe(el));
    return () => {
      observer.disconnect();
      elements.forEach(el => el.classList.remove("arrive", "in-view"));
    };
  }, [enabled, container]);

  return { enabled };
}
