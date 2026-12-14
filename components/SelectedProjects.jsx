"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Github, Maximize2, Search, Trophy, X } from "lucide-react";
import { PROJECTS } from "../lib/projects";
import ProjectArt from "./ProjectArt";
import CertificateGrid from "./CertificateGrid";
import WorkFolders, { awards } from "./WorkFolders";
import ClaudeHeadingCombo from "./ClaudeHeadingCombo";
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
    <article className="project glass-panel" style={{ "--column": index % 3 }}>
      <div className="project-visual">
        <ProjectArt project={project} />
      </div>
      <div className="project-copy">
        {project.awardTitle && <span className="award-label"><Trophy size={16} />{project.awardTitle}</span>}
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
  const [folder, setFolder] = useState(null);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const grid = useRef(null);
  const opener = useRef(null);
  const scrollPending = useRef(false);
  const contents = useRef(null);
  const projects = folder === "Awards" ? awards : PROJECTS.filter(filters[filter]);

  function toggleFolder(name, button) {
    scrollPending.current = true;
    if (folder === name) {
      playCollapseSound();
      setFolder(null);
    } else {
      playExpandSound();
      opener.current = button;
      setFilter("All");
      setFolder(name);
    }
  }

  useLayoutEffect(() => {
    if (!scrollPending.current) return;
    scrollPending.current = false;
    const target = folder ? contents.current : opener.current;
    target.focus({ preventScroll: true });
    const scroll = () => target.scrollIntoView({
      behavior: motionEnabled ? "smooth" : "instant",
      block: folder ? "start" : "center",
    });
    // Touch has no hover preview. Let the pocket open before scrolling to its contents.
    if (folder && motionEnabled && window.matchMedia("(hover: none)").matches) {
      const timer = setTimeout(scroll, 220);
      return () => clearTimeout(timer);
    }
    scroll();
    if (!folder) opener.current = null;
  }, [folder, motionEnabled]);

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
  }, [motionEnabled, folder, filter]);

  return (
    <section id="work" className="block-section projects" aria-labelledby="work-title">
      <div className="section-title">
        <ClaudeHeadingCombo
          id="work-title"
          text="Selected projects."
          variant="rocket"
          enabled={motionEnabled}
        />
        <button className="inline-link work-toggle"
          aria-label={folder === "Projects" ? "Close projects" : "View all projects"}
          aria-expanded={folder === "Projects"} aria-controls="folder-contents"
          onClick={event => toggleFolder("Projects", event.currentTarget)}>
          {folder === "Projects"
            ? <><span>Close<span className="work-label"> projects</span></span> <ArrowUp size={17} /></>
            : <><span>View all<span className="work-label"> projects</span></span> <ArrowRight size={17} /></>}
        </button>
      </div>
      <WorkFolders active={folder} onSelect={toggleFolder} />
      <div id="folder-contents" ref={contents} tabIndex={-1} role="region" aria-labelledby={folder ? "folder-title" : undefined} hidden={!folder}>
        {folder && <div className="folder-heading">
          <h3 id="folder-title">{folder === "Projects" ? "All projects" : folder}</h3>
          <button className="inline-link" onClick={() => toggleFolder(folder)}>Back to folders <ArrowUp size={16} /></button>
        </div>}
        {folder === "Projects" && <div className="work-filters">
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
        {folder === "Certificates" && <CertificateGrid preview={preview} />}
        {(folder === "Projects" || folder === "Awards") && <div id="projects-grid" ref={grid} className="project-grid" data-previewing={selected !== null}>
          {projects.map((project, index) => <ProjectCard key={project.awardTitle || project.num} project={project} index={index}
            onOpen={() => {
              playMiniMapOpen();
              setSelected(index);
            }} />)}
        </div>}
      </div>
      {selected !== null && <ProjectDialog projects={projects} start={selected} preview={preview} onClose={() => setSelected(null)} />}
    </section>
  );
}
