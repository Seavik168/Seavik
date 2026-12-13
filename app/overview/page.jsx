import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpRight, Crosshair } from "lucide-react";
import { PROJECTS } from "../../lib/projects";
import GenerativeStudy from "../../components/GenerativeStudy";
import { ContrastButton, ProfileBookmarkRedirect } from "../../components/HomeControls";
import WorkReel from "../../components/WorkReel";
import FieldNotes from "../../components/FieldNotes";
import StudioMotion from "../../components/StudioMotion";
import "../studio.css";

function Letters({ word }) {
  return <span className="word-mask" aria-hidden="true">{Array.from(word, (letter, i) =>
    <span className="motion-letter" key={i} style={{ "--letter": i }}>{letter === " " ? "\u00a0" : letter}</span>
  )}</span>;
}

export default function Home() {
  return (
    <div className="studio" id="top">
      <ProfileBookmarkRedirect />
      <StudioMotion />
      <a className="studio-skip" href="#work">Skip to selected work</a>
      <header className="studio-header">
        <a href="#top" className="studio-brand" aria-label="Mao Seavik, home">
          <span aria-hidden="true" className="studio-monogram">MS.</span><span>Mao Seavik</span>
        </a>
        <nav aria-label="Primary navigation">{["About", "Work", "Contact"].map((label) => <a href={`#${label.toLowerCase()}`} key={label} aria-label={label}><span className="nav-mask"><span data-label={label}>{label}</span></span></a>)}</nav>
        <div className="studio-tools"><a href="https://github.com/Seavik2142">GitHub <ArrowUpRight size={14} /></a><ContrastButton /></div>
      </header>
      <main>
        <section className="studio-intro" id="hero" aria-labelledby="role-title">
          <div className="intro-meta"><a href="#contact"><i />Open to opportunities</a><span><Crosshair size={14} />Phnom Penh, Cambodia</span></div>
          <GenerativeStudy />
          <div className="role-band">
            <h1 id="role-title" aria-label="Software Engineer"><Letters word="Software" /><i className="studio-star" aria-hidden="true" /><Letters word="Engineer" /></h1>
          </div>
          <div className="intro-foot"><span>Full-stack development &amp; applied AI</span><a href="#work">Explore work <ArrowDown size={15} /></a></div>
        </section>
        <section id="about" className="studio-about" aria-labelledby="about-title">
          <div className="portrait" data-reveal=""><img src="/images/about/profile-mono-light.jpg" width="480" height="480" alt="Mao Seavik" loading="lazy" /></div>
          <div className="about-copy" data-reveal=""><h2 id="about-title">About me</h2>
            <p>I’m Mao Seavik, a software engineer and computer science student at Norton University in Phnom Penh.</p>
            <p>I build full-stack applications and backend APIs. My recent work includes tools that help farmers diagnose crop diseases and merchants handle payments across chat platforms.</p>
            <div className="about-links"><Link href="/profile" className="text-link">Full profile <ArrowUpRight /></Link><a className="text-link" href="/resume/Mao%20Seavik_Resume.pdf">Résumé PDF <ArrowUpRight /></a></div>
          </div>
        </section>
        <WorkReel projects={PROJECTS.slice(0, 5)} />
        <FieldNotes />
      </main>
      <footer id="contact" className="studio-contact">
        <h2 className="contact-heading" data-reveal=""><a href="mailto:MaoSeavik@gmail.com" aria-label="Get in touch by email"><Letters word="Get in touch" /><ArrowUpRight aria-hidden="true" /></a></h2>
        <a className="contact-mail" href="mailto:MaoSeavik@gmail.com">MaoSeavik@gmail.com</a>
        <div className="studio-footer"><a href="/?motion=on">Animated portfolio ↗</a><div><a href="https://github.com/Seavik2142">GitHub ↗</a><a href="https://www.linkedin.com/in/mao-seavik">LinkedIn ↗</a><a href="https://huggingface.co/Maoseavik">Hugging Face ↗</a></div><a href="#top">Back to top <ArrowUp size={14} /></a></div>
      </footer>
    </div>
  );
}
