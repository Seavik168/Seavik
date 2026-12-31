"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight, BadgeCheck, Clock3, CloudCog, CodeXml, FileText, Server, Volume2,
} from "lucide-react";
import { playNamePronunciation, playSoftClick } from "../lib/sound";
import Activity from "./Activity";
import CodeWorkbench from "./CodeWorkbench";
import Organizations from "./Organizations";
import { ParticleCanvas } from "./ParticleSurface";

const FOCUS_PILLARS = [
  { icon: Server, title: "Backend & APIs", detail: "FastAPI, Laravel & PostgreSQL" },
  { icon: CodeXml, title: "Full-Stack Web", detail: "React, Next.js & TypeScript" },
  { icon: CloudCog, title: "Applied Cloud AI", detail: "PyTorch, LangChain & ZeroGPU" },
];

function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Phnom_Penh", hour: "numeric", minute: "2-digit",
    });
    const update = () => setTime(formatter.format(new Date()));
    update();
    const timer = setInterval(update, 10000);
    return () => clearInterval(timer);
  }, []);
  return <span className="identity-zone" title="Local time in Phnom Penh"><Clock3 size={14} /> {time} UTC+7</span>;
}

function Terrain() {
  return (
    <svg className="bio-terrain" viewBox="0 0 1440 250" preserveAspectRatio="none" aria-hidden="true" fill="none">
      <g stroke="currentColor">
        {Array.from({ length: 19 }, (_, i) => {
          const y = 47 + i*i*.58;
          const wave = `M-40 ${y}q130 ${-52+i*6} 290 12T540 ${y+20}T920 ${y-4}T1200 ${y-7}T1490 ${y+4}`;
          return (
            <g key={i}>
              <path d={wave} strokeWidth=".5" opacity=".13" />
              <path d={wave} strokeLinecap="round" strokeDasharray={".2 " + (10 + 2*i)}
                strokeWidth={.8 + i*.05} opacity=".5" />
            </g>
          );
        })}
      </g>
      <path className="bio-trail" pathLength="1" stroke="var(--accent)" strokeWidth="2.2"
        d="M760 50C910 76 585 56 706 93S972 137 948 258" />
    </svg>
  );
}

function Identity({ motionEnabled }) {
  const [speaking, setSpeaking] = useState(false);
  const [revealed, setRevealed] = useState(false);

  function pronounce() {
    setSpeaking(true);
    playNamePronunciation(() => setSpeaking(false));
  }

  return (
    <aside className="identity-card" aria-label="Mao Seavik profile">
      <button type="button" className="portrait-frame" data-revealed={revealed}
        aria-label={revealed ? "Show halftone portrait" : "Show portrait in color"} aria-pressed={revealed}
        onClick={() => { playSoftClick(); setRevealed(!revealed); }}>
        <ParticleCanvas motionEnabled={motionEnabled} portrait />
        <img src="/images/about/seavik-portrait-datejust.webp"
          alt="Mao Seavik" width="1254" height="1254" loading="lazy" />
      </button>
      <div className="identity-name">
        <h3>Mao Seavik</h3>
        <BadgeCheck className="identity-verified" size={18} aria-hidden="true" />
        <button
          type="button"
          className="identity-audio"
          aria-label="Pronounce Mao Seavik"
          title="Pronounce my name"
          onClick={pronounce}
          data-speaking={speaking}
        >
          <Volume2 size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="identity-meta">
        <a className="identity-status" href="#contact">Available for work</a>
        <LocalTime />
      </div>
    </aside>
  );
}

export default function About({ resume, huggingFace, motionEnabled }) {
  return (
    <section id="about" className="block-section" aria-labelledby="about-title">
      <div className="bio">
        <div className="bio-copy">
          <div className="script-label">Hello!</div>
          <h2 id="about-title">About me<span aria-hidden="true">.</span></h2>
          <p className="bio-lead">
            I’m Mao Seavik, a software engineer based in{" "}
            <a href="https://www.google.com/maps/search/?api=1&query=Phnom+Penh,+Cambodia">Phnom Penh, Cambodia.</a>
          </p>
        </div>
        <Identity motionEnabled={motionEnabled} />
        <Terrain />
        <div className="bio-copy">
          <p>
            I study computer science at <strong>Norton University</strong>. I graduated from{" "}
            <strong>SalaIT’s</strong> full-stack engineering program and led a team of four in Norton’s AI innovation competition.
          </p>
          <p>
            I’m building <a href="https://github.com/Seavik168/ChhlatAI" target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>ChhlatAI</a>, a shared inbox where merchants can reply to customers and verify Bakong KHQR payments. I use{" "}
            Python, TypeScript, FastAPI, and React to build web apps and deploy AI models in the cloud.
          </p>

          <ul className="bio-pillars" aria-label="Core engineering focus">
            {FOCUS_PILLARS.map(({ icon: Icon, title, detail }) => (
              <li key={title}>
                <Icon className="pillar-icon" size={20} strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="bio-actions">
            <a href={resume} className="action primary" target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>
              <FileText size={16} /> View résumé
            </a>
            <a href={huggingFace} className="action secondary bio-hub" target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>
              Hugging Face <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>

      <CodeWorkbench motionEnabled={motionEnabled} />
      <Activity />
      <Organizations motionEnabled={motionEnabled} />
    </section>
  );
}
