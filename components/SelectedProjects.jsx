"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowLeftRight, ArrowRight, ArrowUpRight, Github, LayoutGrid, Maximize2, Trophy, X } from "lucide-react";
import { PROJECTS } from "../lib/projects";
import ProjectArt from "./ProjectArt";
import Image from "next/image";
import { Contours } from "./Cover";
import {
  playCollapseSound,
  playExpandSound,
  playPreviewSound,
  playSoftClick,
  playTickClick,
} from "../lib/sound";

const filters = {
  All: () => true,
  "AI & data": project => project.category.startsWith("AI"),
  "Web & backend": project => !project.category.startsWith("AI") && project.category !== "Digital",
  Digital: project => project.category === "Digital",
  Awards: project => project.awards.length > 0,
};

const isProfile = project => new URL(project.link).pathname.split("/").length === 2;
const titleOf = project => project.title.split(" - ")[0];

function ProjectDialog({ projects, start, onClose, preview }) {
  const dialog = useRef(null);
  const content = useRef(null);
  const [index, setIndex] = useState(start);
  const project = projects[index];
  const title = titleOf(project);

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  function step(direction) {
    playTickClick();
    setIndex(i => (i + direction + projects.length) % projects.length);
    content.current.scrollTop = 0;
  }

  function closeWithSound() {
    playCollapseSound();
    onClose();
  }

  return (
    <dialog ref={dialog} className="work-viewer glass-overlay" aria-labelledby="work-viewer-title"
      onCancel={closeWithSound} onClick={event => { if (event.target === dialog.current) closeWithSound(); }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}>
      <div className="viewer-panel">
        <div className="viewer-tools">
          <button onClick={() => step(-1)} aria-label="Previous project"><ArrowLeft size={18} /></button>
          <span>{index + 1} / {projects.length}</span>
          <button onClick={() => step(1)} aria-label="Next project"><ArrowRight size={18} /></button>
          <button onClick={closeWithSound} aria-label="Close project"><X size={20} /></button>
        </div>
        <div className="viewer-scroll" ref={content}>
          <div className="viewer-body" key={project.num}>
            <button className="viewer-image" aria-label={"Enlarge " + title + " screenshot"}
              onClick={() => {
                playPreviewSound();
                preview({ url: project.image, title: project.title });
              }}>
              <img src={project.image} alt={title} />
              <Maximize2 size={18} />
            </button>
            <div className="viewer-copy" aria-live="polite">
              <span>{project.category}</span>
              <h3 id="work-viewer-title">{title}</h3>
              {title !== project.title && <h4>{project.title.slice(title.length + 3)}</h4>}
              <p>{project.desc}</p>
              {project.awards.map(award => <p className="viewer-award" key={award}><Trophy size={16} /> {award}</p>)}
              <ul className="tags">{project.tech.map(item => <li key={item}>{item}</li>)}</ul>
              <a className="action primary" href={project.link} target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>
                <Github size={17} /> {isProfile(project) ? "GitHub profile" : "View on GitHub"} <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}

function ProjectCard({ project, index, onOpen }) {
  const title = project.shortTitle || titleOf(project);
  return (
    <article className="project glass-panel" style={{ "--column": index % 3 }}>
      <div className="project-visual">
        <ProjectArt project={project} />
      </div>
      <div className="project-copy">
        {project.awards.length > 0 && <span className="award-label"><Trophy size={16} />{project.awards[0]}</span>}
        <h3>{title}</h3>
        <p>{project.summary || project.desc}</p>
        <ul className="tags" aria-label="Key technologies">
          {project.tech.slice(0, 3).map(item => <li key={item}>{item}</li>)}
        </ul>
        <div className="project-actions">
          <button className="inline-link" aria-label={"Preview " + title} aria-haspopup="dialog" onClick={onOpen}>
            View details <ArrowRight size={16} />
          </button>
          <a href={project.link} aria-label={isProfile(project) ? "GitHub profile" : title + " on GitHub"} target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>
            <Github size={16} /> {isProfile(project) ? "GitHub profile" : "GitHub"}
          </a>
        </div>
      </div>
    </article>
  );
}

const count = PROJECTS.length;
const twoDigits = number => String(number).padStart(2, "0");

function Showcase({ open }) {
  const [current, setCurrent] = useState(0);
  const gesture = useRef(null);
  const dragged = useRef(false);
  const track = useRef(null);
  const focusSlide = useRef(false);
  const lastWheel = useRef(0);

  useLayoutEffect(() => {
    if (focusSlide.current) {
      track.current.querySelector('[data-offset="0"] button').focus({ preventScroll: true });
      focusSlide.current = false;
    }
  }, [current]);

  function turn(amount) {
    focusSlide.current = track.current.contains(document.activeElement);
    playTickClick();
    setCurrent(index => (index + amount + count) % count);
  }

  function handleWheel(event) {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 24) return;
    const now = performance.now();
    if (now - lastWheel.current < 420) return;
    lastWheel.current = now;
    turn(event.deltaX > 0 ? 1 : -1);
  }

  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const target = event.target.closest("button") || event.currentTarget;
    target.setPointerCapture(event.pointerId);
    dragged.current = false;
    const card = event.currentTarget.querySelector('[data-offset="0"]');
    gesture.current = { x: event.clientX, step: card.offsetWidth * .92 };
  }

  function swipe(event) {
    if (!gesture.current || !event.isPrimary) return;
    const dx = event.clientX - gesture.current.x;
    if (Math.abs(dx) > 8) dragged.current = true;
    event.currentTarget.style.setProperty("--drag", Math.max(-1, Math.min(dx / gesture.current.step, 1)));
  }

  function finish(event) {
    event.currentTarget.style.removeProperty("--drag");
    if (!gesture.current || !event.isPrimary) return;
    const dx = event.clientX - gesture.current.x;
    if (Math.abs(dx) > 40 && event.type === "pointerup") turn(dx < 0 ? 1 : -1);
    gesture.current = null;
  }

  return (
    <div className="showcase" role="region" aria-roledescription="carousel" aria-label="Featured projects"
      onKeyDown={event => {
        if (event.key === "ArrowLeft") turn(-1);
        if (event.key === "ArrowRight") turn(1);
      }}>
      <div className="showcase-track" ref={track} onPointerDown={start} onPointerMove={swipe}
        onPointerUp={finish} onPointerCancel={finish} onWheel={handleWheel}>
        {[-2, -1, 0, 1, 2].map(offset => {
          const index = (current + offset + count) % count;
          const project = PROJECTS[index];
          const title = project.shortTitle || titleOf(project);
          return (
            <article key={project.num} className="showcase-card" data-offset={offset}
              style={{ "--offset": offset }} aria-hidden={Math.abs(offset) > 1 || undefined}>
              <div className="showcase-type">
                {project.category}
                <button type="button" aria-label={(offset ? "Show " : "Preview ") + title} aria-haspopup={offset ? undefined : "dialog"}
                  tabIndex={offset === 0 ? 0 : -1}
                  onClick={event => {
                    if (event.detail && dragged.current) return;
                    if (offset) turn(offset);
                    else open(index);
                  }}>
                  <ArrowUpRight size={24} aria-hidden="true" />
                </button>
              </div>
              <div className="showcase-shot">
                <Image fill sizes="(max-width: 720px) 88vw, (max-width: 1100px) 54vw, 560px"
                  src={project.image} alt="" draggable={false} />
              </div>
              <h3>{title}</h3>
              <p>{project.summary}</p>
            </article>
          );
        })}
      </div>
      <div className="showcase-controls">
        <span><ArrowLeftRight size={17} /> Drag to explore</span>
        <div>
          <button onClick={() => turn(-1)} aria-label="Previous project"><ArrowLeft size={19} /></button>
          <div className="showcase-meter" aria-hidden="true">
            {PROJECTS.map((project, index) => <i key={project.num} data-active={index === current} />)}
          </div>
          <button onClick={() => turn(1)} aria-label="Next project"><ArrowRight size={19} /></button>
        </div>
        <div role="status">
          <span className="sr-only">{titleOf(PROJECTS[current])} </span>
          <strong>{twoDigits(current + 1)}</strong> / {twoDigits(count)}
        </div>
      </div>
    </div>
  );
}

export default function SelectedProjects({ preview, motionEnabled }) {
  const [expanded, setExpanded] = useState(false);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const grid = useRef(null);
  const projects = expanded ? PROJECTS.filter(filters[filter]) : PROJECTS;

  function open(index) {
    playPreviewSound();
    setSelected(index);
  }

  useEffect(() => {
    if (!motionEnabled || !grid.current) return;
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        target.classList.toggle("in-view", isIntersecting);
        if (isIntersecting) target.classList.add("presented");
      }
    });
    const cards = grid.current.querySelectorAll(".project");
    cards.forEach(card => observer.observe(card));
    return () => {
      observer.disconnect();
      cards.forEach(card => card.classList.remove("in-view", "presented"));
    };
  }, [motionEnabled, expanded, filter]);

  return (
    <section id="work" className="block-section projects" aria-labelledby="work-title">
      <div className="project-field" aria-hidden="true"><Contours motionEnabled={motionEnabled} /></div>
      <div className="section-title">
        <div>
          <div className="script-label">Selected</div>
          <h2 id="work-title">Projects<span aria-hidden="true">.</span></h2>
        </div>
        <button className="inline-link work-toggle" aria-expanded={expanded} aria-controls="projects-grid"
          onClick={() => {
            if (expanded) playCollapseSound();
            else playExpandSound();
            setExpanded(!expanded);
          }}>
          {expanded ? <><ArrowLeft size={16} /> Carousel</> : <><LayoutGrid size={16} /> View all<span className="work-label"> projects</span></>}
        </button>
      </div>
      {!expanded && <Showcase open={open} />}
      <div id="projects-grid" hidden={!expanded}>
        {expanded && <>
          <div className="work-filters">
            <div role="group" aria-label="Filter projects">
              {Object.keys(filters).map(key => <button key={key} aria-pressed={filter === key}
                onClick={() => {
                  playTickClick();
                  setFilter(key);
                }}>{key}</button>)}
            </div>
            <span className="sr-only" role="status">{projects.length} projects</span>
            <a className="inline-link" href="#awards">Certificates <ArrowUpRight size={16} /></a>
          </div>
          <div ref={grid} className="project-grid" data-previewing={selected !== null}>
            {projects.map((project, index) => <ProjectCard key={project.num} project={project} index={index}
              onOpen={() => open(index)} />)}
          </div>
        </>}
      </div>
      {selected !== null && <ProjectDialog projects={projects} start={selected} preview={preview} onClose={() => setSelected(null)} />}
    </section>
  );
}
