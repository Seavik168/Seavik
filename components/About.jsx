"use client";

import { useState } from "react";
import { ArrowUpRight, BadgeCheck, Code2, Cpu, FileText, Layers, MapPin, Volume2 } from "lucide-react";
import { playNamePronunciation, playPenScratch, playSoftClick } from "../lib/sound";
import { useTheme } from "./ThemeProvider";
import Activity from "./Activity";
import CodeWorkbench from "./CodeWorkbench";
import Organizations from "./Organizations";
import PhnomPenh from "./PhnomPenh";
import profileMonoLightImg from "../public/images/about/profile-mono-light.jpg";
import profileMonoDarkImg from "../public/images/about/profile-mono-dark.jpg";
import profileLightImg from "../public/images/about/profile-light.jpg";
import profileDarkImg from "../public/images/about/profile-dark.jpg";

const SEAVIK_MONOGRAM_STROKE =
  "M 35.8 22.8 C 27.8 15.8 29.8 8.8 37.2 10.2 C 48.4 12.2 55.8 44.5 57.2 78.8 C 57.8 47.0 65.2 12.5 78.5 6.2 C 91.2 4.0 92.8 53.5 95.5 74.5 C 97.2 80.2 100.8 79.2 104.5 65.5 C 109.2 49.0 109.2 33.8 94.2 30.8 C 69.0 27.6 36.8 41.2 22.2 60.5 C 16.8 67.5 22.0 72.2 38.5 67.4 C 74.5 57.5 125.5 43.2 149.2 45.2 C 147.0 45.5 141.0 46.8 134.5 48.2";

const SEAVIK_UNDERLINE_STROKE =
  "M 10.5 130.5 C 8.2 135.0 6.8 138.2 8.6 137.4 C 56.0 111.5 116.5 81.2 171.8 60.5 C 172.6 60.2 170.5 59.3 168.8 58.8";

const SEAVIK_DOT_STROKE =
  "M 158.8 57.6 C 160.0 57.9 161.2 57.9 162.4 57.6";

const FOCUS_PILLARS = [
  { icon: Layers, title: "Backend & APIs", detail: "FastAPI, Laravel & PostgreSQL" },
  { icon: Code2, title: "Full-Stack Web", detail: "React, Next.js & TypeScript" },
  { icon: Cpu, title: "Applied Cloud AI", detail: "PyTorch, LangChain & ZeroGPU" },
];

function Signature({ enabled }) {
  const [replay, setReplay] = useState(0);

  function handleReplay() {
    playPenScratch();
    setReplay((n) => n + 1);
  }

  return (
    <button
      type="button"
      className="autograph"
      disabled={!enabled}
      aria-label={enabled ? "Replay signature animation" : "Mao Seavik monogram"}
      title={enabled ? "Click to replay signature" : undefined}
      onClick={handleReplay}
    >
      <svg
        key={replay}
        viewBox="0 0 180 144"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {[SEAVIK_MONOGRAM_STROKE, SEAVIK_UNDERLINE_STROKE, SEAVIK_DOT_STROKE].map((stroke) => (
          <path key={stroke} pathLength="1" d={stroke} />
        ))}
      </svg>
    </button>
  );
}

function Identity() {
  const { dark } = useTheme();
  const [speaking, setSpeaking] = useState(false);
  const [revealed, setRevealed] = useState(false);

  function pronounce() {
    setSpeaking(true);
    playNamePronunciation(() => setSpeaking(false));
  }

  const monoSrc = dark ? profileMonoDarkImg.src : profileMonoLightImg.src;
  const colorSrc = dark ? profileDarkImg.src : profileLightImg.src;

  return (
    <aside className="identity-card" aria-label="Mao Seavik profile card">
      <svg
        className="sky"
        viewBox="0 0 400 200"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <path className="cloud" d="M-23 68H75q-1-13-16-12C56 33 22 31 18 53Q5 48-2 61M43 76h13m-29 0h7" />
        <path className="cloud" d="M320 131h96m-94 0q2-13 18-12c1-25 38-27 42-3q9-2 14 6m-46 18h30m-8 6h21" />
        <path className="glint" d="M92 114q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10Z" />
        <path className="glint" d="M311 31q0 14 14 14-14 0-14 14 0-14-14-14 14 0 14-14Z" />
      </svg>

      <div className="identity-meta">
        <span className="identity-status">Available</span>
        <span className="identity-zone">KH · UTC+7</span>
      </div>

      <button
        type="button"
        className="portrait-frame"
        data-revealed={revealed}
        aria-label="Mao Seavik portrait — hover or tap to reveal full color"
        onMouseLeave={() => setRevealed(false)}
        onClick={() => {
          playSoftClick();
          setRevealed((v) => !v);
        }}
      >
        <img
          className="portrait-mono"
          src={monoSrc}
          alt="Mao Seavik"
          width="480"
          height="480"
          loading="eager"
        />
        <img
          className="portrait-color"
          src={colorSrc}
          alt=""
          aria-hidden="true"
          width="480"
          height="480"
          loading="eager"
        />
      </button>

      <div className="identity-name">
        <span>Mao Seavik</span>
        <BadgeCheck className="identity-verified" size={18} aria-label="Verified Software Engineer" />
        <button
          type="button"
          className="identity-audio"
          aria-label="Pronounce Mao Seavik"
          title="Pronounce my name"
          onClick={pronounce}
          data-speaking={speaking}
        >
          <Volume2 size={15} />
        </button>
      </div>

      <span className="identity-role">Software Engineer</span>
      <span className="identity-location">
        <MapPin size={13} /> Phnom Penh, Cambodia
      </span>

      <div className="identity-skyline">
        <PhnomPenh />
      </div>
    </aside>
  );
}

export default function About({ resume, huggingFace, motionEnabled }) {
  return (
    <section id="about" className="block-section" aria-labelledby="about-title">
      <div className="bio">
        <Identity />

        <div className="bio-copy">
          <div className="bio-eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            <span>Profile &amp; Background</span>
          </div>

          <h2 id="about-title">
            About me<span>.</span>
          </h2>

          <p>
            I’m a software engineer studying computer science at <strong>Norton University</strong>. I graduated from{" "}
            <strong>SalaIT’s</strong> full-stack engineering program and led a team of four in Norton’s AI innovation competition.
          </p>
          <p>
            Currently building <a href="https://github.com/Seavik2142/ChhlatAI" target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>ChhlatAI</a>, an omnichannel inbox that helps merchants manage customer conversations and verify Bakong KHQR payments. I work across{" "}
            <strong>Python</strong>, <strong>TypeScript</strong>, <strong>FastAPI</strong>, and <strong>React</strong> to ship dependable web platforms and cloud AI workflows.
          </p>

          <ul className="bio-pillars" aria-label="Core engineering focus">
            {FOCUS_PILLARS.map(({ icon: Icon, title, detail }) => (
              <li key={title}>
                <span className="pillar-icon" aria-hidden="true">
                  <Icon size={15} />
                </span>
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
            <Signature enabled={motionEnabled} />
          </div>
        </div>
      </div>

      <CodeWorkbench motionEnabled={motionEnabled} />
      <Activity />
      <Organizations motionEnabled={motionEnabled} />
    </section>
  );
}
