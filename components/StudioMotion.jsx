"use client";

import { useEffect } from "react";

export default function StudioMotion() {
  useEffect(() => {
    const studio = document.querySelector(".studio");
    const targets = studio.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.dataset.reveal = "shown";
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08 });
    targets.forEach((item) => {
      if (item.getBoundingClientRect().top >= innerHeight) item.dataset.reveal = "waiting";
      observer.observe(item);
    });
    return () => observer.disconnect();
  }, []);
  return null;
}
