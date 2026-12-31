"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowUp, ArrowUpRight, Check, ChevronDown, Code2, Copy,
  Github, Linkedin, Mail, Send, X,
} from "lucide-react";
import mark from "../lib/seavik-mark.json";
import SiteMenu from "./SiteMenu";
import {
  playCollapseSound,
  playExpandSound,
  playPreviewSound,
  playSoftClick,
  playTickClick,
} from "../lib/sound";
import { EDUCATION, EXPERIENCE, STACK_CATEGORIES, WHAT_I_CAN_DO } from "../data/profile";
import CertificateGrid from "./CertificateGrid";
import MusicDeck from "./MusicDeck";
import SelectedProjects from "./SelectedProjects";
import MediaModal from "./MediaModal";
import About from "./About";
import Cover from "./Cover";
import usePortfolioMotion from "./usePortfolioMotion";
import ContactForm from "./ContactForm";
import { ParticleText } from "./ParticleSurface";

const resume = "/resume/Mao%20Seavik_Resume.pdf";
const email = "MaoSeavik@gmail.com";
const github = "https://github.com/Seavik168";
const linkedin = "https://www.linkedin.com/in/mao-seavik";
const huggingFace = "https://huggingface.co/Maoseavik";

function Monogram() {
  return (
    <svg viewBox={mark.viewBox} fill="currentColor" aria-hidden="true">
      <path d={mark.s} /><path d={mark.k} fill="var(--accent)" />
    </svg>
  );
}

function SocialLinks() {
  return (
    <div className="socials">
      <a href={github} aria-label="GitHub" title="GitHub" onClick={() => playTickClick()}><Github /></a>
      <a href={linkedin} aria-label="LinkedIn" title="LinkedIn" onClick={() => playTickClick()}><Linkedin /></a>
      <a href="https://t.me/Error404_ik" aria-label="Telegram" title="Telegram" onClick={() => playTickClick()}><Send /></a>
      <a href={github + "/Seavik"} aria-label="Portfolio source code" title="Source code" onClick={() => playTickClick()}><Code2 /></a>
    </div>
  );
}

function Title({ children, action }) {
  return <div className="section-title"><h2>{children}<span aria-hidden="true">.</span></h2>{action}</div>;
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
  const form = useRef(null);
  const measure = useRef(null);

  useEffect(() => {
    const marker = measure.current;
    const observer = new ResizeObserver(([entry]) => {
      marker.textContent = Math.round(entry.contentRect.height);
    });
    observer.observe(marker.parentElement);
    return () => observer.disconnect();
  }, []);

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
    <footer id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap contact-body">
        <p className="script-label">Contact</p>
        <div className="contact-guides">
          <span className="measure" ref={measure} aria-hidden="true" />
          <h2 id="contact-title">
            <ParticleText motionEnabled={motionEnabled}>Let’s talk</ParticleText><i aria-hidden="true" />
          </h2>
        </div>
        <div className="contact-address">
          <a href={"mailto:" + email} onClick={() => playTickClick()}>
            <ParticleText motionEnabled={motionEnabled}>{email}</ParticleText>
          </a>
          <button aria-label="Copy email address" title="Copy email address" onClick={copyEmail}>
            {copyStatus === "Copied" ? <Check size={18} /> : <Copy size={18} />}
          </button>
          <small role="status">{copyStatus}</small>
        </div>
        <button className="write-message" aria-haspopup="dialog" onClick={() => form.current.showModal()}>
          <Mail size={16} /> Send a message
        </button>
        <dialog ref={form} className="contact-dialog" aria-label="Contact Mao Seavik"
          onClick={event => { if (event.target === form.current) form.current.close(); }}>
          <div>
            <div className="form-heading">
              <h3>Let’s talk<span>.</span></h3>
              <button onClick={() => form.current.close()} aria-label="Close contact form"><X size={20} /></button>
            </div>
            <ContactForm />
          </div>
        </dialog>
      </div>
      <div className="wrap footer-inner">
        <SocialLinks />
        <span>© {new Date().getFullYear()} Mao Seavik</span>
        <a href="#top" className="return-top" onClick={() => playSoftClick()}>Back to top <ArrowUp size={16} /></a>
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
      <a href="#work" className="skip-link">Skip to projects</a>
      <SiteMenu />
      <main>
        <Cover resume={resume} motionEnabled={motion.enabled}><SocialLinks /></Cover>
        <div className="wrap">
          <SelectedProjects preview={setMedia} motionEnabled={motion.enabled} />
          <About resume={resume} huggingFace={huggingFace} motionEnabled={motion.enabled} />
          <Timeline preview={setMedia} />
          <Skills />
          <Timeline education preview={setMedia} />
          <Certificates preview={setMedia} />
          <MusicDeck embedded />
        </div>
      </main>
      <Contact motionEnabled={motion.enabled} />
      {media && <MediaModal isOpen media={media} onClose={() => setMedia(null)} />}
    </div>
  );
}
