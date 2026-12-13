"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowUp, ArrowUpRight, Check, ChevronDown, Clock3, Copy,
  Download, FileText, Github, Linkedin, Mail, MapPin, Menu, Volume2, VolumeX, X,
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
import { CERTIFICATES } from "../data/certificates";
import SelectedProjects from "./SelectedProjects";
import MediaModal from "./MediaModal";
import About from "./About";
import DeskScene from "./DeskScene";
import usePortfolioMotion from "./usePortfolioMotion";
import ContactForm from "./ContactForm";
import { AirMail, Riverside } from "./ContactArt";
import EngineeringBackdrop from "./EngineeringBackdrop";

const resume = "/resume/Mao%20Seavik_Resume.pdf";
const email = "MaoSeavik@gmail.com";
const github = "https://github.com/Seavik2142";
const linkedin = "https://www.linkedin.com/in/mao-seavik";
const huggingFace = "https://huggingface.co/Maoseavik";
const sections = [
  ["hero", "Home"], ["work", "Projects"], ["about", "About"],
  ["trainings", "Experience"], ["what-i-can-do", "Skills"], ["education", "Education"],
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
    const targets = [...sections.map(([id]) => id), "contact"].map(id => document.getElementById(id));
    function update() {
      const current = targets.filter(el => el.getBoundingClientRect().top <= 130).pop();
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setActive(atEnd ? "contact" : current?.id || "hero");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="site-bar" onKeyDown={event => {
      if (open && event.key === "Escape") {
        playTickClick();
        setOpen(false);
        menuButton.current.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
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
          <a className="action ink" href="#contact" onClick={() => {
            playSoftClick();
            setOpen(false);
          }}>Get in touch <ArrowUpRight size={16} /></a>
          <button className="menu-toggle" ref={menuButton} aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open} aria-controls="site-links" onClick={() => {
              if (open) playCollapseSound();
              else playExpandSound();
              setOpen(!open);
            }}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="site-links" aria-label="Main" data-open={open}>
          {sections.map(([id, label]) => <a key={id} href={id === "hero" ? "#top" : "#" + id}
            onClick={() => { playSoftClick(); setOpen(false); }} aria-current={id === active ? "location" : undefined}>{label}</a>)}
          <a className="mobile-only" href="#awards" onClick={() => { playSoftClick(); setOpen(false); }}>Certificates</a>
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
        <h1 id="name" aria-label="Mao Seavik">
          <span aria-hidden="true">Mao</span>{" "}<span aria-hidden="true">Seavik</span>
          <span aria-hidden="true">.</span>
        </h1>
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
      <Title action={education && <a className="inline-link" href="#awards" onClick={() => playSoftClick()}>Certificates <ArrowDown size={16}/></a>}>
        {education ? "Education" : "Experience"}
      </Title>
      {(education ? EDUCATION : EXPERIENCE).map((entry, index) => {
        const title = entry.title || entry.degree;
        const organization = entry.companyName || entry.school;
        const { start, end } = entry.period;
        const links = entry.certificates || (entry.certificate ? [entry.certificate] : []);
        return (
          <details key={entry.id} className="timeline-row" open={index === 0}>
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

function Skills() {
  return (
    <section id="what-i-can-do" className="block-section">
      <Title>Skills &amp; tools</Title>
      <div className="stack">{STACK_CATEGORIES.map(category => (
        <div key={category.category}>
          <h3>{category.category}</h3>
          {category.items.map(item => <a key={item.title} href={item.href} target="_blank" rel="noreferrer" onClick={() => playTickClick()}>
            <img src={item.logo} alt="" loading="lazy" />{item.title}
          </a>)}
        </div>
      ))}</div>
      {WHAT_I_CAN_DO.map(skill => <details className="skill" key={skill.group}>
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
      <div className="certificate-grid">
        {CERTIFICATES.map(cert => <article key={cert.id} className="certificate">
          <button onClick={() => {
            playMiniMapOpen();
            preview({ url: cert.image, title: cert.title, subtitle: cert.org });
          }}>
            <img src={cert.image} alt={"Preview " + cert.title} loading="lazy" />
          </button>
          <small>{cert.date}</small>
          <h3>{cert.title}</h3>
          <p>{cert.subtitle} · {cert.org}</p>
          <p>{cert.desc}</p>
          <a className="inline-link" href={cert.pdf} target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>
            <FileText size={16} /> View certificate <ArrowUpRight size={15} />
          </a>
        </article>)}
      </div>
    </section>
  );
}

function Contact() {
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
        <h2 id="contact-title">Get in touch<span aria-hidden="true">.</span></h2>
        <p>I’m open to software engineering roles in full-stack development, backend APIs, and applied AI.</p>
        <div className="contact-address">
          <a href={"mailto:" + email} onClick={() => playTickClick()}><Mail size={21} /> {email}</a>
          <button aria-label="Copy email address" title="Copy email address" onClick={copyEmail}>
            {copyStatus === "Copied" ? <Check size={17} /> : <Copy size={17} />}
          </button>
          <small role="status">{copyStatus}</small>
        </div>
        <div className="contact-profiles">
          <a href={github} onClick={() => playTickClick()}><Github size={18} /> GitHub</a>
          <a href={linkedin} onClick={() => playTickClick()}><Linkedin size={18} /> LinkedIn</a>
          <a href={huggingFace} onClick={() => playTickClick()}><img src="/images/logos/huggingface.svg" width="20" height="18" alt="" /> Hugging Face</a>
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
          </div>
          <a className="footer-source" href={github + "/Seavik"} onClick={() => playSoftClick()}>Source code <ArrowUpRight size={15} /></a>
          <a href="#top" className="return-top" onClick={() => playSoftClick()}>Back to top <span><ArrowUp size={18} /></span></a>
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
        <Timeline preview={setMedia} />
        <Skills />
        <Timeline education preview={setMedia} />
        <Certificates preview={setMedia} />
        <Contact />
      </main>
      <Footer />
      {media && <MediaModal isOpen media={media} onClose={() => setMedia(null)} />}
    </div>
  );
}
