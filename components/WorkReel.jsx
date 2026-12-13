"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

const cap = (value, max) => Math.min(max, Math.max(0, value));
const nameOf = (project) => project.title.split(" - ")[0];

export default function WorkReel({ projects }) {
  const section = useRef(null);
  const stage = useRef(null);
  const swipe = useRef(null);
  const frames = useRef([]);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const last = projects.length - 1;
  const project = projects[active];

  const display = useCallback((position) => {
    frames.current.forEach((frame, i) => {
      const distance = i - position;
      const depth = Math.min(Math.abs(distance), 2);
      frame.style.setProperty("--offset", `${distance * 108}%`);
      frame.style.setProperty("--angle", `${-distance * 19}deg`);
      frame.style.setProperty("--scale", String(1 - depth * 0.14));
      frame.style.setProperty("--alpha", String(1 - depth * 0.42));
      frame.style.zIndex = String(10 - Math.round(depth * 3));
    });
    setActive(Math.round(position));
  }, []);

  useEffect(() => {
    const media = matchMedia("(min-height: 560px) and (prefers-reduced-motion: no-preference)");
    const sync = () => setPinned(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!pinned) return;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const bounds = section.current.getBoundingClientRect();
      const travel = bounds.height - stage.current.offsetHeight;
      display(cap(-bounds.top / Math.max(1, travel), 1) * last);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(sync); };
    const resize = new ResizeObserver(queue);
    resize.observe(section.current);
    window.addEventListener("scroll", queue, { passive: true });
    sync();
    return () => {
      window.removeEventListener("scroll", queue);
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [pinned, display, last]);

  function select(index) {
    const next = cap(index, last);
    if (!pinned) { display(next); return; }
    const rect = section.current.getBoundingClientRect();
    const target = scrollY + rect.top + (rect.height - stage.current.offsetHeight) * next / last;
    window.scrollTo({ top: target, behavior: "smooth" });
  }

  return (
    <section ref={section} id="work" className="work-reel" data-pinned={pinned} aria-labelledby="work-title" style={{ "--steps": last }}>
      <div className="reel-stage" ref={stage}>
        <div className="section-heading"><h2 id="work-title">Selected work</h2><Link className="text-link" href="/work">Full archive <ArrowUpRight /></Link></div>
        <div className="reel-viewport" aria-label="Project previews"
          onPointerDown={(event) => { swipe.current = { x: event.clientX, moved: false }; }}
          onPointerCancel={() => { swipe.current = null; }}
          onPointerUp={(event) => {
            if (!swipe.current) return;
            const distance = event.clientX - swipe.current.x;
            swipe.current.moved = Math.abs(distance) > 42;
            if (swipe.current.moved) select(active + (distance < 0 ? 1 : -1));
          }}
          onClickCapture={(event) => {
            if (swipe.current?.moved) event.stopPropagation();
            swipe.current = null;
          }}>
          {projects.map((item, i) => (
            <button key={item.num} type="button" ref={(el) => { frames.current[i] = el; }}
              className="reel-frame" style={{ "--offset": `${i * 108}%`, "--angle": `${-i * 19}deg`, "--scale": 1 - Math.min(i, 2) * 0.14, "--alpha": 1 - Math.min(i, 2) * 0.42 }}
              onClick={() => select(i)} aria-label={`Select ${nameOf(item)}`} tabIndex={-1}>
              <span className="frame-bar"><b>{item.num} / {nameOf(item)}</b><span>{item.category}</span></span>
              <img src={item.image} alt={`${nameOf(item)} interface`} loading="lazy" draggable="false" />
            </button>
          ))}
        </div>
        <div className="reel-info" key={project.num}>
          <div><span className="reel-category">{project.category}</span><h3>{nameOf(project)}</h3></div>
          <p>{project.desc}</p>
          <a href={project.link} target="_blank" rel="noreferrer" className="text-link">View project <ArrowUpRight /></a>
        </div>
        <div className="reel-controls">
          <span className="reel-hint">{pinned && <ArrowDown size={13} />}{pinned ? "Scroll through work" : "Browse projects"}</span>
          <div className="reel-index" aria-label="Choose project">
            {projects.map((item, i) => <button key={item.num} type="button" aria-label={`Show ${nameOf(item)}`} aria-pressed={active === i} onClick={() => select(i)}>{item.num}</button>)}
          </div>
          <div className="reel-arrows"><button type="button" aria-label="Previous project" disabled={!active} onClick={() => select(active - 1)}><ArrowLeft /></button><button type="button" aria-label="Next project" disabled={active === last} onClick={() => select(active + 1)}><ArrowRight /></button></div>
        </div>
      </div>
    </section>
  );
}
