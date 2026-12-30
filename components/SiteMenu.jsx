"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, Music, Volume2, VolumeX, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { SERVICES } from "../data/services";
import {
  isSoundEnabled,
  playCollapseSound,
  playExpandSound,
  playHomeSound,
  playSoftClick,
  setSoundEnabled,
} from "../lib/sound";

const portfolioLinks = [
  { id: "about", label: "About", href: "#about" },
  { id: "work", label: "Projects", href: "#work" },
  { id: "trainings", label: "Experience", href: "#trainings" },
  { id: "what-i-can-do", label: "Skills", href: "#what-i-can-do" },
  { id: "contact", label: "Contact", href: "#contact" },
];

const serviceLinks = [
  { id: "home", label: "Portfolio", href: "/", route: true },
  { id: "catalog", label: "Packages", href: "#catalog" },
  { id: "compare", label: "Compare", href: "#compare" },
  { id: "process", label: "Process", href: "#process" },
  { id: "faq", label: "FAQ", href: "#faq" },
];

const servicesSummary = SERVICES.map(
  (s) => `${s.shortName || s.name} · From $${s.startingPrice}`
).join(" · ");

export default function SiteMenu({ onBook }) {
  const isServices = Boolean(onBook);
  const links = isServices ? serviceLinks : portfolioLinks;
  const headerRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    setSoundOn(isSoundEnabled());
  }, []);

  // Exact rinlayheang.me scroll physics:
  // - scrollY > 40: unified floating pill morphs & splits into 3 liquid-glass pills
  // - scrollY > 120 & scrolling down: auto-hides smoothly; reveals on scroll up
  useEffect(() => {
    let prevY = window.scrollY;

    function onScroll() {
      const y = window.scrollY;
      setScrolled(y > 40);

      const delta = y - prevY;
      if (Math.abs(delta) > 4) {
        if (y > 120 && delta > 0) {
          setHidden(true);
          setMenuOpen(false);
        } else {
          setHidden(false);
        }
        prevY = y;
      }
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile fullscreen drawer on Escape, desktop resize, or outside tap
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e) {
      if (e.key === "Escape") {
        playCollapseSound();
        setMenuOpen(false);
      }
    }
    function onPointerDown(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function onResize() {
      if (window.innerWidth > 860) setMenuOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  function toggleSound() {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playSoftClick();
  }

  function toggleMenu() {
    setMenuOpen((open) => {
      if (open) playCollapseSound();
      else playExpandSound();
      return !open;
    });
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  const musicLink = !isServices && (
    <Link
      href="/music"
      className="site-nav-icon-btn site-nav-music"
      aria-label="Music"
      title="Music deck"
      onClick={() => {
        playSoftClick();
        closeMenu();
      }}
    >
      <Music size={17} strokeWidth={2} aria-hidden="true" />
    </Link>
  );

  const navClasses = [
    "site-nav",
    scrolled ? "is-scrolled" : "",
    hidden && !menuOpen ? "is-hidden" : "",
    menuOpen ? "is-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header ref={headerRef} className={navClasses}>
      {isServices ? (
        <Link
          href="/"
          className="site-nav-brand"
          onClick={() => {
            playHomeSound();
            closeMenu();
          }}
        >
          Mao Seavik
        </Link>
      ) : (
        <a
          href="#top"
          className="site-nav-brand"
          onClick={() => {
            playHomeSound();
            closeMenu();
          }}
        >
          Mao Seavik
        </a>
      )}

      <nav aria-label="Sections">
        <ul className="site-nav-links">
          {links.map((item) => (
            <li key={item.id}>
              {item.route ? (
                <Link
                  href={item.href}
                  onClick={() => {
                    playSoftClick();
                    closeMenu();
                  }}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  href={item.href}
                  onClick={() => {
                    playSoftClick();
                    closeMenu();
                  }}
                >
                  {item.label}
                </a>
              )}
            </li>
          ))}

          {/* Mobile-only prominent golden CTA matching rinlayheang.me */}
          <li className="site-nav-links-cta">
            {musicLink}
            {isServices ? (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => {
                  playSoftClick();
                  closeMenu();
                  onBook();
                }}
              >
                <span>Book Project</span>
                <ArrowUpRight size={20} strokeWidth={2.2} aria-hidden="true" />
              </button>
            ) : (
              <Link
                href="/services"
                title={servicesSummary}
                onClick={() => {
                  playSoftClick();
                  closeMenu();
                }}
              >
                <span>Services</span>
                <ArrowUpRight size={20} strokeWidth={2.2} aria-hidden="true" />
              </Link>
            )}
          </li>
        </ul>

        {/* Mobile drawer utility controls (Sound + Theme) */}
        <div className="site-nav-drawer-tools" role="group" aria-label="Preferences">
          <button
            type="button"
            className="site-nav-drawer-tool"
            onClick={toggleSound}
            aria-pressed={soundOn}
          >
            {soundOn ? (
              <Volume2 size={16} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <VolumeX size={16} strokeWidth={1.9} aria-hidden="true" />
            )}
            <span>{soundOn ? "Sound on" : "Sound muted"}</span>
          </button>
          <ThemeToggle
            shortcut={false}
            showLabel
            className="site-nav-drawer-tool site-nav-drawer-theme"
          />
        </div>
      </nav>

      <div className="site-nav-end">
        <div className="site-nav-tools" role="group" aria-label="Preferences">
          <button
            type="button"
            className="site-nav-icon-btn"
            onClick={toggleSound}
            title={soundOn ? "Mute UI sounds" : "Enable UI sounds"}
            aria-label={soundOn ? "Mute UI sounds" : "Enable UI sounds"}
            aria-pressed={soundOn}
          >
            {soundOn ? (
              <Volume2 size={15} strokeWidth={1.95} aria-hidden="true" />
            ) : (
              <VolumeX size={15} strokeWidth={1.95} aria-hidden="true" />
            )}
          </button>
          <ThemeToggle className="site-nav-icon-btn site-nav-theme-btn" />
        </div>

        {musicLink}
        {isServices ? (
          <button
            type="button"
            className="site-nav-cta"
            aria-haspopup="dialog"
            onClick={() => {
              playSoftClick();
              onBook();
            }}
          >
            <span>Book</span>
            <ArrowUpRight size={14} strokeWidth={2.1} aria-hidden="true" />
          </button>
        ) : (
          <Link
            href="/services"
            className="site-nav-cta"
            title={servicesSummary}
            onClick={() => playSoftClick()}
          >
            <span>Services</span>
            <ArrowUpRight size={14} strokeWidth={2.1} aria-hidden="true" />
          </Link>
        )}

        <button
          type="button"
          className="site-nav-menu-btn"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={toggleMenu}
        >
          {menuOpen ? (
            <X size={20} strokeWidth={2.1} aria-hidden="true" />
          ) : (
            <Menu size={20} strokeWidth={2.1} aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
