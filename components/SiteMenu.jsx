"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Briefcase, Menu, X } from "lucide-react";
import mark from "../lib/seavik-mark.json";
import ThemeToggle from "./ThemeToggle";
import {
  isSoundEnabled, playCollapseSound, playExpandSound, playHomeSound,
  playSoftClick, setSoundEnabled,
} from "../lib/sound";

const portfolioLinks = [
  ["#hero", "Home"], ["#work", "Projects"], ["#about", "About"],
  ["#trainings", "Experience"], ["#what-i-can-do", "Skills"],
  ["/services", "Services", "nav-extra"],
  ["#education", "Education", "nav-extra"], ["#awards", "Certificates", "nav-extra"],
  ["#music", "Music", "nav-extra"],
];

const serviceLinks = [
  ["/", "Portfolio"], ["#catalog", "Packages"], ["#compare", "Compare"],
  ["#process", "Process"], ["#faq", "FAQ"],
];

export function Preferences({ shortcut = true } = {}) {
  const [soundOn, setSoundOn] = useState(false);
  useEffect(() => setSoundOn(isSoundEnabled()), []);

  function toggleSound() {
    setSoundEnabled(!soundOn);
    setSoundOn(!soundOn);
    if (!soundOn) playSoftClick();
  }

  return (
    <div className="preferences" role="group" aria-label="Preferences">
      <ThemeToggle className="theme-control" shortcut={shortcut} />
      <button type="button" className="sound-control" onClick={toggleSound}
        aria-label="Interface sounds" aria-pressed={soundOn}>
        <span className="sound-bars" aria-hidden="true"><i /><i /><i /><i /><i /></span>
        <span>Sound {soundOn ? "on" : "off"}</span>
      </button>
    </div>
  );
}

export default function SiteMenu({ onBook }) {
  const links = onBook ? serviceLinks : portfolioLinks;
  const header = useRef(null);
  const toggle = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(onBook ? "" : "#hero");

  useEffect(() => {
    const el = header.current;
    const sections = links.filter(([href]) => href.startsWith("#")).map(([href]) => document.querySelector(href));
    const contact = document.getElementById("contact");
    let frame = 0;

    function update() {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const range = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 30);
      el.style.setProperty("--progress", Math.min(1, y / Math.max(1, range)));
      const line = Math.max(100, window.innerHeight * .28);
      const current = sections.findLast(section => section && section.getBoundingClientRect().top <= line);
      const atContact = contact && contact.getBoundingClientRect().top <= line;
      setActive(current && !atContact ? "#" + current.id : "");
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
    };
  }, [links]);

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(min-width: 961px)");
    function close() { setMenuOpen(false); }
    function escape(event) {
      if (event.key === "Escape") {
        playCollapseSound();
        close();
        toggle.current.focus();
      }
    }
    header.current.querySelector("nav a")?.focus({ preventScroll: true });
    document.addEventListener("keydown", escape);
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("keydown", escape);
      desktop.removeEventListener("change", close);
    };
  }, [menuOpen]);

  function navigate() {
    playSoftClick();
    setMenuOpen(false);
  }

  return (
    <header ref={header} className={`site-nav${scrolled ? " is-scrolled" : ""}${menuOpen ? " is-open" : ""}`}>
      <div className="wrap nav-row">
        <Link href={onBook ? "/" : "#top"} className="site-nav-brand" aria-label="Mao Seavik, home"
          onClick={() => { playHomeSound(); setMenuOpen(false); }}>
          <svg viewBox={mark.viewBox} fill="currentColor" aria-hidden="true">
            <path d={mark.s} /><path d={mark.k} fill="var(--accent)" />
          </svg>
        </Link>
        <nav id="section-nav" aria-label="Sections">
          {links.map(([href, label, className]) => href.startsWith("/") ? (
            <Link key={href} className={className} href={href} onClick={navigate}>{label}</Link>
          ) : (
            <a key={href} className={className} href={href} onClick={navigate}
              aria-current={active === href ? "location" : undefined}>{label}</a>
          ))}
          {menuOpen && (
            <div className="nav-mobile-prefs">
              <Preferences shortcut={false} />
            </div>
          )}
        </nav>
        <div className="site-nav-end">
          {!onBook && (
            <Link href="/services" className="site-nav-service" aria-label="Services" title="Services" onClick={navigate}>
              <Briefcase size={15} strokeWidth={2.1} aria-hidden="true" />
              <span>Services</span>
            </Link>
          )}
          {onBook ? (
            <button type="button" className="site-nav-cta" aria-haspopup="dialog" onClick={() => { navigate(); onBook(); }}>
              Book <ArrowUpRight size={16} />
            </button>
          ) : (
            <a href="#contact" className="site-nav-cta" onClick={navigate}>Let’s talk <ArrowUpRight size={16} /></a>
          )}
          <button type="button" className="site-nav-menu-btn" ref={toggle}
            aria-expanded={menuOpen} aria-controls="section-nav" aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => {
              if (menuOpen) playCollapseSound();
              else playExpandSound();
              setMenuOpen(!menuOpen);
            }}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
