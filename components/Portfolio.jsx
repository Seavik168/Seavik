"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowUp, ArrowUpRight, Award, BriefcaseBusiness, Check, ChevronDown,
  Clock3, CodeXml, Copy, Download, FolderOpen, Github, GraduationCap, Home,
  Linkedin, Mail, MapPin, UserRound, Volume2, VolumeX,
} from "lucide-react";
import { mountClawdSwing } from "../lib/clawdSwing";
import mark from "../lib/seavik-mark.json";
import ThemeToggle from "./ThemeToggle";
import {
  isSoundEnabled,
  playCollapseSound,
  playExpandSound,
  playHomeSound,
  playPreviewSound,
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
import ServicesFloatingDock from "./ServicesFloatingDock";

const resume = "/resume/Mao%20Seavik_Resume.pdf";
const email = "MaoSeavik@gmail.com";
const github = "https://github.com/Seavik168";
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

function Navigation({ playing }) {
  const [active, setActive] = useState("hero");
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const [soundOn, setSoundOn] = useState(true);
  const silk = useRef(null);
  const swing = useRef(null);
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
    swing.current = mountClawdSwing(header.current, silk.current);
    const targets = [...sections.map(([id]) => id), "contact"].map(id => document.getElementById(id)).filter(Boolean);
    let revealTimer;
    function update() {
      const barHeight = header.current.offsetHeight;
      let current = "hero";
      let atHeading = false;
      for (const section of targets) {
        const offset = section.getBoundingClientRect().top - barHeight;
        if (offset > 50) break;
        current = section.id;
        atHeading = Math.abs(offset) <= 18;
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setActive(atEnd ? "contact" : current);
      // Passing a heading during a scroll shouldn't make Clawd peek out.
      clearTimeout(revealTimer);
      if (atHeading) {
        revealTimer = setTimeout(() => swing.current.setAtHeading(true), 100);
      } else {
        swing.current.setAtHeading(false);
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      clearTimeout(revealTimer);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      swing.current.destroy();
    };
  }, []);

  useEffect(() => {
    swing.current.setPlaying(playing);
  }, [playing]);

  useEffect(() => {
    swing.current.setMenuOpen(open);
    if (!open) return;

    const compact = window.matchMedia("(max-width: 900px)");
    function closeOutside(event) {
      if (!header.current.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current.focus({ preventScroll: true });
    }
    function resetMenu() {
      setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    compact.addEventListener("change", resetMenu);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
      compact.removeEventListener("change", resetMenu);
    };
  }, [open]);

  function followLink() {
    playSoftClick();
    setOpen(false);
  }

  return (
    <header className="site-bar" ref={header}>
      <svg ref={silk} className="clawd-silk" aria-hidden="true" />
      <div className="wrap bar-inner">
        <a href="#top" className="brand" aria-label="Mao Seavik, home" onClick={() => {
          playHomeSound();
          setOpen(false);
        }}>
          <Monogram />
        </a>
        <button type="button" className="menu-toggle" ref={menuButton}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open} aria-controls="site-menu"
          onClick={() => {
            if (open) playCollapseSound();
            else playExpandSound();
            setOpen(!open);
          }}>
          <span aria-hidden="true" />
        </button>
        <div className="bar-panel" id="site-menu" data-open={open}>
          <span className="menu-title">Navigation</span>
          <nav id="site-links" aria-label="Main"
            style={{ "--active-index": activeIndex < 0 ? sections.length - 1 : activeIndex }}>
            {sections.map(([id, label, Icon]) => (
              <a key={id} href={id === "hero" ? "#top" : "#" + id}
                aria-label={label} aria-current={id === active ? "location" : undefined}
                onClick={followLink}>
                <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
              </a>
            ))}
          </nav>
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
            <a className="action ink" href="#contact" aria-label="Get in touch"
              aria-current={active === "contact" ? "location" : undefined} onClick={followLink}>
              <span>Get in touch</span> <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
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

function Hero({ enabled, suspended, paused, onToggle }) {
  return (
    <section className="intro" id="hero" aria-labelledby="name">
      <div className="intro-copy">
        <div className="byline">
          <a href="#contact" className="available" onClick={() => playTickClick()}>Available for work</a>
          <a href="https://www.google.com/maps/search/?api=1&query=Phnom+Penh,+Cambodia" onClick={() => playTickClick()}>
            <MapPin size={15} /> Phnom Penh, Cambodia
          </a>
        </div>
        <HeroNameMascot enabled={enabled} suspended={suspended} pausedByUser={paused} onToggle={onToggle} />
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

function Title({ children, action }) {
  return <div className="section-title"><h2>{children}</h2>{action}</div>;
}

function Tags({ items }) {
  return <ul className="tags">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

function Timeline({ education = false, preview }) {
  return (
    <section id={education ? "education" : "trainings"} className="block-section">
      <Title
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
              <span className={entry.logos || entry.logo || entry.logoType ? "timeline-heading has-logo" : "timeline-heading"}>
                {entry.logos ? (
                  <span className="timeline-marks">
                    {entry.logos.map(item => (
                      <span key={item.src} className="timeline-mark" data-mark={item.id}>
                        <img src={item.src} alt={item.alt} loading="lazy" />
                      </span>
                    ))}
                  </span>
                ) : entry.logo ? (
                  <span className="timeline-mark" data-mark={entry.id}>
                    <img src={entry.logo} alt={`${organization} logo`} loading="lazy" />
                  </span>
                ) : entry.logoType === "monogram" ? (
                  <span className="timeline-mark is-monogram" data-mark={entry.id} aria-hidden="true">
                    <Monogram />
                  </span>
                ) : null}
                <span className="timeline-copy">
                  <strong>{title}</strong>
                  <span className="timeline-org">{organization}</span>
                </span>
              </span>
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
                  playPreviewSound();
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

function Skills() {
  return (
    <section id="what-i-can-do" className="block-section">
      <Title>Skills &amp; tools</Title>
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

function Certificates({ preview }) {
  return (
    <section id="awards" className="block-section">
      <Title>Certificates</Title>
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
            <a className="brand" href="#top" aria-label="Mao Seavik, home" onClick={() => playHomeSound()}><Monogram /></a>
            <span>© {new Date().getFullYear()} Mao Seavik</span>
            <span className="footer-meta" aria-hidden="true">·</span>
            <span className="footer-meta">Phnom Penh, Cambodia</span>
          </div>
          <div className="footer-links">
            <a className="footer-nav" href="/services" onClick={() => playSoftClick()}>Services</a>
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
  const [paused, setPaused] = useState(false);
  const container = useRef(null);
  const motion = usePortfolioMotion(container);
  return (
    <div className="portfolio" id="top" ref={container} data-motion={motion.enabled ? "on" : "off"}>
      <EngineeringBackdrop motionEnabled={motion.enabled} />
      <a href="#work" className="skip-link">Skip to projects</a>
      <Navigation playing={motion.enabled && !paused && !media} />
      <main className="wrap">
        <Hero enabled={motion.enabled} suspended={!!media} paused={paused} onToggle={() => setPaused(value => !value)} />
        <SelectedProjects preview={setMedia} motionEnabled={motion.enabled} />
        <About resume={resume} huggingFace={huggingFace} motionEnabled={motion.enabled} />
        <Timeline preview={setMedia} />
        <Skills />
        <Timeline education preview={setMedia} />
        <Certificates preview={setMedia} />
        <Contact motionEnabled={motion.enabled} />
      </main>
      <Footer />
      <ServicesFloatingDock />
      {media && <MediaModal isOpen media={media} onClose={() => setMedia(null)} />}
    </div>
  );
}
