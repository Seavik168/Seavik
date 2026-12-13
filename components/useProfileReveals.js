import { useEffect, useRef } from "react";

// Observe newly mounted rows after filtering or expanding a list. Content stays
// visible until it actually enters the viewport, even if scripting is disabled.
export default function useProfileReveals(projectFilter, showAllProjects, showAllExp) {
  const main = useRef(null);
  const seen = useRef(new WeakSet());

  useEffect(() => {
    const root = main.current;
    if (!root || !window.IntersectionObserver || !Element.prototype.animate) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const active = new Map();
    const observer = new IntersectionObserver((entries) => {
      let stagger = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        seen.current.add(target);
        if (reduced.matches || target.matches(":focus-within")) continue;

        const animation = target.animate(
          [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
          {
            duration: 460,
            delay: Math.min(stagger++ * 50, 180),
            easing: "cubic-bezier(.22, 1, .36, 1)",
            fill: "backwards",
          }
        );
        active.set(target, animation);
        animation.onfinish = () => active.delete(target);
      }
    });

    const selector = '[data-profile-reveal], [data-slot="panel-header"]';
    for (const row of root.querySelectorAll(selector)) {
      if (!seen.current.has(row)) observer.observe(row);
    }
    const cancelAll = () => {
      active.forEach((animation) => animation.cancel());
      active.clear();
    };
    const showFocused = (event) => {
      const row = event.target.closest(selector);
      active.get(row)?.finish();
    };
    reduced.addEventListener("change", cancelAll);
    root.addEventListener("focusin", showFocused);
    return () => {
      observer.disconnect();
      cancelAll();
      reduced.removeEventListener("change", cancelAll);
      root.removeEventListener("focusin", showFocused);
    };
  }, [projectFilter, showAllProjects, showAllExp]);

  return main;
}
