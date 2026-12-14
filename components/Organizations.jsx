"use client";

import { useRef, useState } from "react";
import { BookOpen, GraduationCap, LayoutGrid, MoveHorizontal, QrCode } from "lucide-react";
import { STACK_CATEGORIES, SUPPORTED_COMPANIES } from "../data/profile";
import { playCollapseSound, playExpandSound, playTickClick } from "../lib/sound";
import ClaudeHeadingCombo from "./ClaudeHeadingCombo";

const icons = {
  "norton-cs": GraduationCap,
  "bakong-khqr": QrCode,
  "cambodia-academic-space": BookOpen,
};

// Mix the categories so a narrow viewport shows a variety of tools.
const longestGroup = Math.max(...STACK_CATEGORIES.map(group => group.items.length));
const tools = Array.from({ length: longestGroup }, (_, index) =>
  STACK_CATEGORIES.map(group => group.items[index]).filter(Boolean)
).flat();

function Organization({ company, detailed }) {
  const Icon = icons[company.id];
  return (
    <li className="org-item">
      <span className="org-mark" data-org={company.id} aria-hidden="true">
        {company.logo ? <img src={company.logo} alt="" width="44" height="44" loading="lazy" /> : <Icon size={25} />}
      </span>
      <div>
        <strong>{company.name}</strong>
        <span>{company.role}</span>
        {detailed && <p>{company.detail}</p>}
      </div>
    </li>
  );
}

function Tool({ tool, linked }) {
  const content = <><img src={tool.logo} alt="" width="25" height="25" loading="lazy" />{tool.title}</>;
  return <li className="tool-item">{linked
    ? <a href={tool.href} target="_blank" rel="noreferrer" onClick={() => playTickClick()}>{content}</a>
    : <span>{content}</span>}</li>;
}

function LogoRow({ label, children, animated, reverse = false }) {
  const drag = useRef(null);

  // Scrub the same looping animation on drag, keeping its position on release.
  function start(event) {
    if (!animated || !event.isPrimary || event.button !== 0) return;
    const track = event.currentTarget.firstElementChild;
    const animation = track.getAnimations()[0];
    if (!animation) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const duration = animation.effect.getTiming().duration;
    drag.current = {
      animation, duration, startTime: animation.currentTime, x: event.clientX,
      rate: (reverse ? 1 : -1) * duration / (track.getBoundingClientRect().width / 2),
    };
  }

  function move(event) {
    if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const { animation, startTime, duration, x, rate } = drag.current;
    const time = startTime + (event.clientX - x) * rate;
    animation.currentTime = ((time % duration) + duration) % duration;
  }

  return (
    <div className="logo-row" data-reverse={reverse} onPointerDown={start} onPointerMove={move}
      onLostPointerCapture={() => { drag.current = null; }}>
      <div className="logo-track">
        <ul aria-label={label}>{children}</ul>
        {animated && <ul aria-hidden="true">{children}</ul>}
      </div>
    </div>
  );
}

export default function Organizations({ motionEnabled }) {
  const [expanded, setExpanded] = useState(false);
  const companies = SUPPORTED_COMPANIES.map(company =>
    <Organization key={company.id} company={company} detailed={expanded} />);
  const technologies = tools.map(tool => <Tool key={tool.title} tool={tool} linked={expanded} />);

  return (
    <section className="organizations" id="organizations" aria-labelledby="organizations-title">
      <div className="org-heading">
        <ClaudeHeadingCombo
          as="h3"
          id="organizations-title"
          text="Organizations & technologies."
          variant="org"
          enabled={motionEnabled}
        />
        <div className="org-controls">
          <button type="button" className="inline-link" aria-controls="org-content"
            aria-expanded={expanded} onClick={() => {
              const next = !expanded;
              if (next) playExpandSound();
              else playCollapseSound();
              setExpanded(next);
            }}>
            {expanded ? <><MoveHorizontal size={16} /> Show rows</> : <><LayoutGrid size={15} /> View all</>}
          </button>
        </div>
      </div>
      <div id="org-content">
        {expanded ? <div className="org-directory">
          <ul aria-label="Organizations">{companies}</ul>
          <ul aria-label="Technologies">{technologies}</ul>
        </div> : <div className="logo-rows">
          <LogoRow label="Organizations" animated={motionEnabled}>{companies}</LogoRow>
          <LogoRow label="Technologies" animated={motionEnabled} reverse>{technologies}</LogoRow>
        </div>}
      </div>
    </section>
  );
}
