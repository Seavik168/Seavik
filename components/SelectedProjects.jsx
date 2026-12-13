"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Github, Maximize2, Search, Trophy, X } from "lucide-react";
import { PROJECTS } from "../lib/projects";
import ProjectArt from "./ProjectArt";
import {
  playCollapseSound,
  playExpandSound,
  playMiniMapOpen,
  playSoftClick,
  playTickClick,
} from "../lib/sound";

const filters = {
  All: () => true,
  "AI & data": project => project.category.startsWith("AI"),
  "Web & backend": project => !project.category.startsWith("AI") && project.category !== "Digital",
  Digital: project => project.category === "Digital",
};

const isProfile = project => new URL(project.link).pathname.split("/").length === 2;
const featured = PROJECTS.slice(0, 3);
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
    <dialog ref={dialog} className="work-viewer" aria-labelledby="work-viewer-title"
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
                playMiniMapOpen();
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
    <article className="project" style={{ "--column": index % 3 }}>
      <div className="project-visual">
        <ProjectArt project={project} />
      </div>
      <div className="project-copy">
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

export default function SelectedProjects({ preview, motionEnabled }) {
  const [expanded, setExpanded] = useState(false);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const grid = useRef(null);
  const projects = expanded ? PROJECTS.filter(filters[filter]) : featured;

  useEffect(() => {
    if (!motionEnabled) return;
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
      <div className="section-title">
        <h2 id="work-title">{expanded ? "All projects" : "Selected projects"}<span aria-hidden="true">.</span></h2>
        <button className="inline-link work-toggle" aria-expanded={expanded} aria-controls="projects-grid"
          onClick={() => {
            const next = !expanded;
            if (next) playExpandSound();
            else playCollapseSound();
            setExpanded(next);
            setFilter("All");
          }}>
          {expanded ? <>Show featured <ArrowUp size={17} /></> : <>View all projects <ArrowRight size={17} /></>}
        </button>
      </div>
      {expanded && <div className="work-filters">
        <div role="group" aria-label="Filter projects">
          {Object.keys(filters).map(key => <button key={key} aria-pressed={filter === key}
            onClick={() => {
              playTickClick();
              setFilter(key);
            }}>{key}</button>)}
        </div>
        <a href="/work" className="inline-link" onClick={() => playSoftClick()}><Search size={15} /> Search archive</a>
        <span className="sr-only" role="status">{projects.length} projects</span>
      </div>}
      <div id="projects-grid" ref={grid} className="project-grid" data-previewing={selected !== null}>
        {projects.map((project, index) => <ProjectCard key={project.num} project={project} index={index}
          onOpen={() => {
            playMiniMapOpen();
            setSelected(index);
          }} />)}
      </div>
      {selected !== null && <ProjectDialog projects={projects} start={selected} preview={preview} onClose={() => setSelected(null)} />}
    </section>
  );
}
