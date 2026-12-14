"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowUp, ArrowUpRight, Award, BriefcaseBusiness, Check, ChevronDown,
  Clock3, CodeXml, Copy, Download, FolderOpen, Github, GraduationCap, Home,
  Linkedin, Mail, MapPin, UserRound, Volume2, VolumeX,
} from "lucide-react";
import mark from "../lib/seavik-mark.json";
import ThemeToggle from "./ThemeToggle";
import {
  isSoundEnabled,
  playCollapseSound,
  playExpandSound,
  playMetalClick,
  playMiniMapOpen,
  playSoftClick,
  playTickClick,
  setSoundEnabled,
} from "../lib/sound";
import { EDUCATION, EXPERIENCE, STACK_CATEGORIES, WHAT_I_CAN_DO } from "../data/profile";
import CertificateGrid from "./CertificateGrid";
import SelectedProjects from "./SelectedProjects";
import MediaModal from "./MediaModal";
import About from "./About";
import DeskScene from "./DeskScene";
import HeroNameMascot from "./HeroNameMascot";
import usePortfolioMotion from "./usePortfolioMotion";
import ContactForm from "./ContactForm";
import { AirMail, Riverside } from "./ContactArt";
import ClaudeHeadingCombo from "./ClaudeHeadingCombo";
import EngineeringBackdrop from "./EngineeringBackdrop";

const resume = "/resume/Mao%20Seavik_Resume.pdf";
const email = "MaoSeavik@gmail.com";
const github = "https://github.com/Seavik2142";
const linkedin = "https://www.linkedin.com/in/mao-seavik";
const huggingFace = "https://huggingface.co/Maoseavik";
const sections = [
  ["hero", "Home", Home],
  ["work", "Projects", FolderOpen],
  ["about", "About", UserRound],
  ["trainings", "Experience", BriefcaseBusiness],
  ["what-i-can-do", "Skills", CodeXml],
  ["education", "Education", GraduationCap],
  ["awards", "Certificates", Award],
];

function Monogram() {
  return (
    <svg viewBox={mark.viewBox} fill="currentColor" aria-hidden="true">
      <path d={mark.s} /><path d={mark.k} />
    </svg>
  );
}

function Navigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("hero");
  const [soundOn, setSoundOn] = useState(true);
  const menuButton = useRef(null);
  const header = useRef(null);
  const activeIndex = sections.findIndex(([id]) => id === active);

  useEffect(() => {
    setSoundOn(isSoundEnabled());
  }, []);

  function toggleSound() {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playSoftClick();
  }

  useEffect(() => {
    const targets = [...sections.map(([id]) => id), "contact"].map(id => document.getElementById(id)).filter(Boolean);
    function update() {
      const current = targets.filter(el => el.getBoundingClientRect().top <= 130).pop();
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setActive(atEnd ? "contact" : current?.id || "hero");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 901px)");
    const close = () => setOpen(false);
    function closeOutside(event) {
      if (!header.current?.contains(event.target)) close();
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header className="site-bar" ref={header} onKeyDown={event => {
      if (open && event.key === "Escape") {
        playTickClick();
        setOpen(false);
        menuButton.current.focus();
      }
    }}>
      <div className="wrap bar-inner">
        <a href="#top" className="brand" aria-label="Mao Seavik, home" onClick={() => {
          playMetalClick();
          setOpen(false);
        }}>
          <Monogram />
        </a>
        <div className="bar-actions">
          <button
            type="button"
            className="icon-control"
            onClick={toggleSound}
            data-muted={!soundOn}
            title={soundOn ? "Mute UI sounds" : "Enable UI sounds"}
            aria-label={soundOn ? "Mute UI sounds" : "Enable UI sounds"}
            aria-pressed={soundOn}
          >
            {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <ThemeToggle className="icon-control" />
          <a className="action ink" href="#contact" aria-current={active === "contact" ? "location" : undefined} onClick={() => {
            playSoftClick();
            setOpen(false);
          }}>Get in touch <ArrowUpRight size={16} aria-hidden="true" /></a>
          <button type="button" className="menu-toggle" ref={menuButton} aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open} aria-controls="site-links" onClick={() => {
              if (open) playCollapseSound();
              else playExpandSound();
              setOpen(!open);
            }}>
            <span aria-hidden="true" />
          </button>
        </div>
        <nav id="site-links" aria-label="Main" data-open={open}
          style={{ "--active-index": activeIndex < 0 ? sections.length - 1 : activeIndex }}>
          {sections.map(([id, label, Icon], index) => (
            <a key={id} href={id === "hero" ? "#top" : "#" + id}
              aria-label={label} aria-current={id === active ? "location" : undefined}
              style={{ "--index": index }} onClick={() => { playSoftClick(); setOpen(false); }}>
              <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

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
  return <span className="local-time" title="Local time in Phnom Penh"><Clock3 size={16} /> {time}</span>;
}

const roles = ["Software Engineer", "Full-Stack Developer", "Applied AI Developer"];

function Hero({ enabled, suspended }) {
  return (
    <section className="intro" id="hero" aria-labelledby="name">
      <div className="intro-copy">
        <div className="byline">
          <a href="#contact" className="available" onClick={() => playTickClick()}>Available for work</a>
          <a href="https://www.google.com/maps/search/?api=1&query=Phnom+Penh,+Cambodia" onClick={() => playTickClick()}>
            <MapPin size={15} /> Phnom Penh, Cambodia
          </a>
        </div>
        <HeroNameMascot enabled={enabled} suspended={suspended} />
        <p className="profession">
          <span className="sr-only">{roles[0]}</span>
          <span className="role-track" aria-hidden="true">
            {[...roles, roles[0]].map((role, i) => <span key={i}>{role}</span>)}
          </span>
        </p>
        <p className="summary">I build full-stack web apps, backend APIs, and AI tools that help farmers diagnose crop diseases and merchants manage payments.</p>
        <div className="actions">
          <a className="action primary" href="#work" onClick={() => playSoftClick()}>View projects <ArrowDown size={17} /></a>
          <a className="action secondary" href={resume} download onClick={() => playSoftClick()}>Résumé <Download size={17} /></a>
        </div>
        <div className="socials">
          <a href={github} aria-label="GitHub" title="GitHub" onClick={() => playTickClick()}><Github /></a>
          <a href={linkedin} aria-label="LinkedIn" title="LinkedIn" onClick={() => playTickClick()}><Linkedin /></a>
          <a href={"mailto:" + email} aria-label="Email Mao Seavik" title={email} onClick={() => playTickClick()}><Mail /></a>
          <LocalTime />
        </div>
      </div>
      <DeskScene enabled={enabled} suspended={suspended} />
    </section>
  );
}

function Title({ children, action, variant, enabled }) {
  return (
    <div className="section-title">
      <ClaudeHeadingCombo text={children} variant={variant} enabled={enabled} />
      {action}
    </div>
  );
}

function Tags({ items }) {
  return <ul className="tags">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

function Timeline({ education = false, preview, motionEnabled }) {
  return (
    <section id={education ? "education" : "trainings"} className="block-section">
      <Title
        variant={education ? "grad" : "builder"}
        enabled={motionEnabled}
        action={education && <a className="inline-link" href="#awards" onClick={() => playSoftClick()}>Certificates <ArrowDown size={16}/></a>}
      >
        {education ? "Education" : "Experience"}
      </Title>
      {(education ? EDUCATION : EXPERIENCE).map((entry, index) => {
        const title = entry.title || entry.degree;
        const organization = entry.companyName || entry.school;
        const { start, end } = entry.period;
        const links = entry.certificates || (entry.certificate ? [entry.certificate] : []);
        return (
          <details key={entry.id} className="timeline-row glass-panel" open={index === 0}>
            <summary onClick={(event) => {
              const isOpen = event.currentTarget.parentElement?.open;
              if (isOpen) playCollapseSound();
              else playExpandSound();
            }}>
              <span className="dates">{start}{end !== start && " – " + (end || "Present")}</span>
              <span><strong>{title}</strong>{organization}</span>
              <ChevronDown size={20} />
            </summary>
            <div className="entry">
              <small>{[entry.employmentType, entry.location, entry.locationType, entry.fieldOfStudy].filter(Boolean).join(" · ")}</small>
              {entry.subtitle && <h3>{entry.subtitle}</h3>}
              <p>{entry.desc || entry.description}</p>
              {entry.highlights && <ul className="highlights">{entry.highlights.map(text => <li key={text}>{text}</li>)}</ul>}
              <Tags items={entry.tags || entry.skills} />
              {entry.images && <div className="photos">{entry.images.map((url, i) => (
                <button key={url} onClick={() => {
                  playMiniMapOpen();
                  preview({ url, title: title + " · " + (i + 1), subtitle: organization });
                }}>
                  <img src={url} loading="lazy" alt={title + " photo " + (i + 1)} />
                </button>
              ))}</div>}
              {links.map(link => <a href={link.link} key={link.link} className="inline-link" target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>
                {link.name} <ArrowUpRight size={15} />
              </a>)}
            </div>
          </details>
        );
      })}
    </section>
  );
}

function Skills({ motionEnabled }) {
  return (
    <section id="what-i-can-do" className="block-section">
      <Title variant="coder" enabled={motionEnabled}>
        Skills & tools
      </Title>
      <div className="stack">{STACK_CATEGORIES.map(category => (
        <div className="glass-panel" key={category.category}>
          <h3>{category.category}</h3>
          {category.items.map(item => <a key={item.title} href={item.href} target="_blank" rel="noreferrer" onClick={() => playTickClick()}>
            <img src={item.logo} alt="" loading="lazy" />{item.title}
          </a>)}
        </div>
      ))}</div>
      {WHAT_I_CAN_DO.map(skill => <details className="skill glass-panel" key={skill.group}>
        <summary onClick={(event) => {
          const isOpen = event.currentTarget.parentElement?.open;
          if (isOpen) playCollapseSound();
          else playExpandSound();
        }}>{skill.group} <ChevronDown size={18} /></summary>
        <p>{skill.description}</p>
        <Tags items={skill.items} />
      </details>)}
    </section>
  );
}

function Certificates({ preview, motionEnabled }) {
  return (
    <section id="awards" className="block-section">
      <Title variant="trophy" enabled={motionEnabled}>
        Certificates
      </Title>
      <CertificateGrid preview={preview} />
    </section>
  );
}

function Contact({ motionEnabled }) {
  const [copyStatus, setCopyStatus] = useState("");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyEmail() {
    playSoftClick();
    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Select the address to copy it.");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyStatus(""), 2500);
  }

  return (
    <section id="contact" className="block-section contact" aria-labelledby="contact-title">
      <div className="contact-intro">
        <AirMail />
        <div className="contact-eyebrow">
          <span className="contact-dot" aria-hidden="true" />
          <span>Open to software engineering roles</span>
        </div>
        <ClaudeHeadingCombo
          id="contact-title"
          text="Get in touch."
          variant="courier"
          enabled={motionEnabled}
        />
        <p>Available for full-stack development, backend APIs, and applied AI collaborations. Send a note or reach out directly.</p>
        <div className="contact-address glass-panel">
          <a href={"mailto:" + email} onClick={() => playTickClick()}><Mail size={19} /> {email}</a>
          <button aria-label="Copy email address" title="Copy email address" onClick={copyEmail}>
            {copyStatus === "Copied" ? <Check size={16} /> : <Copy size={16} />}
          </button>
          <small role="status">{copyStatus}</small>
        </div>
        <div className="contact-profiles">
          <a className="glass-panel" href={github} target="_blank" rel="noreferrer" onClick={() => playTickClick()}><Github size={16} /> GitHub</a>
          <a className="glass-panel" href={linkedin} target="_blank" rel="noreferrer" onClick={() => playTickClick()}><Linkedin size={16} /> LinkedIn</a>
          <a className="glass-panel" href={huggingFace} target="_blank" rel="noreferrer" onClick={() => playTickClick()}><img src="/images/logos/huggingface.svg" width="18" height="16" alt="" /> Hugging Face</a>
        </div>
      </div>
      <ContactForm />
    </section>
  );
}

function Footer() {
  return (
    <footer className="portfolio-end">
      <Riverside />
      <div className="footer-shore">
        <div className="wrap footer-inner">
          <div className="footer-credit">
            <a className="brand" href="#top" aria-label="Mao Seavik, home" onClick={() => playMetalClick()}><Monogram /></a>
            <span>© {new Date().getFullYear()} Mao Seavik</span>
            <span className="footer-meta" aria-hidden="true">·</span>
            <span className="footer-meta">Phnom Penh, Cambodia</span>
          </div>
          <div className="footer-links">
            <a className="footer-nav" href="/work" onClick={() => playSoftClick()}>Archive</a>
            <a className="footer-source" href={github + "/Seavik"} target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>Source code <ArrowUpRight size={15} /></a>
            <a href="#top" className="return-top" onClick={() => playSoftClick()}>Back to top <span><ArrowUp size={17} /></span></a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function Portfolio() {
  const [media, setMedia] = useState(null);
  const container = useRef(null);
  const motion = usePortfolioMotion(container);
  return (
    <div className="portfolio" id="top" ref={container} data-motion={motion.enabled ? "on" : "off"}>
      <EngineeringBackdrop motionEnabled={motion.enabled} />
      <a href="#work" className="skip-link">Skip to projects</a>
      <Navigation />
      <main className="wrap">
        <Hero enabled={motion.enabled} suspended={!!media} />
        <SelectedProjects preview={setMedia} motionEnabled={motion.enabled} />
        <About resume={resume} huggingFace={huggingFace} motionEnabled={motion.enabled} />
        <Timeline preview={setMedia} motionEnabled={motion.enabled} />
        <Skills motionEnabled={motion.enabled} />
        <Timeline education preview={setMedia} motionEnabled={motion.enabled} />
        <Certificates preview={setMedia} motionEnabled={motion.enabled} />
        <Contact motionEnabled={motion.enabled} />
      </main>
      <Footer />
      {media && <MediaModal isOpen media={media} onClose={() => setMedia(null)} />}
    </div>
  );
}
