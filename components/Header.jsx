"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  ArrowUp,
  Search,
  Github,
  Sparkles,
  Linkedin,
  Mail,
  FileText,
  Layers,
  Briefcase,
  GraduationCap,
  Box,
  Award,
  User,
  Sun,
  Moon,
  CornerDownLeft,
  Copy,
  Check,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import { useTheme } from "./ThemeProvider";
import mark from "../lib/seavik-mark.json";
import { PROJECTS } from "../lib/projects";
import { CERTIFICATES } from "../data/certificates";
import {
  playHomeSound,
  playSoftClick,
  playPreviewSound,
  playExpandSound,
  playCollapseSound,
  isSoundEnabled,
  setSoundEnabled,
} from "../lib/sound";

const NAV_ITEMS = [
  { label: "About", href: "/#about", id: "about", icon: User },
  { label: "Stack", href: "/#what-i-can-do", id: "what-i-can-do", icon: Layers },
  { label: "Experience", href: "/#trainings", id: "trainings", icon: Briefcase },
  { label: "Projects", href: "/#work", id: "work", icon: Box },
  { label: "Recognition", href: "/#awards", id: "awards", icon: Award },
];

export function SeavikMark({ className = "h-6 w-auto" }) {
  return (
    <svg viewBox={mark.viewBox} fill="currentColor" aria-hidden="true" className={className}>
      <path d={mark.s} />
      <path d={mark.k} />
    </svg>
  );
}

export default function Header({
  alwaysShowBackToTop = false,
  onOpenResume,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(Boolean(alwaysShowBackToTop));
  const [activeSection, setActiveSection] = useState("");
  const [soundOn, setSoundOn] = useState(true);
  const cmdInputRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const menuToggleRef = useRef(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    setSoundOn(isSoundEnabled());
  }, []);

  const toggleSoundPref = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) {
      playSoftClick();
    }
  };

  // Keyboard shortcut Cmd+K or /
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (cmdOpen) playCollapseSound();
        else playPreviewSound();
        setCmdOpen(!cmdOpen);
      } else if (
        e.key === "/" &&
        !cmdOpen &&
        document.activeElement &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
      ) {
        e.preventDefault();
        playPreviewSound();
        setCmdOpen(true);
      } else if (e.key === "Escape") {
        if (cmdOpen || mobileMenuOpen) playCollapseSound();
        if (mobileMenuOpen) menuToggleRef.current?.focus();
        setCmdOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cmdOpen, mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const desktop = window.matchMedia("(min-width: 820px)");
    const close = () => setMobileMenuOpen(false);
    function closeOutside(event) {
      if (!menuToggleRef.current?.contains(event.target) && !mobileMenuRef.current?.contains(event.target)) close();
    }
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (cmdOpen) {
      setTimeout(() => cmdInputRef.current?.focus(), 30);
    } else {
      setCmdQuery("");
    }
  }, [cmdOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(alwaysShowBackToTop || window.scrollY > 360);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [alwaysShowBackToTop]);

  useEffect(() => {
    const sectionIds = ["about", "what-i-can-do", "trainings", "education", "work", "awards", "contact"];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (e, targetId) => {
    playSoftClick();
    if (typeof window !== "undefined" && window.location.pathname === "/") {
      const el = document.getElementById(targetId);
      if (el) {
        e.preventDefault();
        setMobileMenuOpen(false);
        setCmdOpen(false);
        el.scrollIntoView();
        window.history.pushState(null, "", `/#${targetId}`);
        setActiveSection(targetId);
      }
    } else {
      setMobileMenuOpen(false);
      setCmdOpen(false);
    }
  };

  const commandGroups = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    const match = (str) => !q || str.toLowerCase().includes(q);

    const allSections = [
      ...NAV_ITEMS,
      { label: "Education", href: "/#education", id: "education", icon: GraduationCap },
      { label: "Contact", href: "/#contact", id: "contact", icon: Mail },
    ];

    const sections = allSections
      .filter((item) => match(item.label))
      .map((item) => ({
        id: `sec-${item.id}`,
        label: item.label,
        meta: "Section",
        icon: item.icon,
        onSelect: (e) => {
          if (window.location.pathname === "/") {
            handleNavClick(e, item.id);
          } else {
            window.location.href = item.href;
          }
        },
      }));

    const pages = [
      {
        id: "page-work",
        label: "Technical & Digital Work Archive",
        meta: "/work",
        icon: Box,
        onSelect: () => {
          setCmdOpen(false);
          window.location.href = "/work";
        },
      },
      {
        id: "page-projects",
        label: "All Technical Projects Grid",
        meta: "/projects",
        icon: Layers,
        onSelect: () => {
          setCmdOpen(false);
          window.location.href = "/projects";
        },
      },
    ].filter((p) => match(p.label) || match(p.meta));

    const projectItems = PROJECTS.filter(
      (p) => match(p.title) || match(p.category) || p.tech.some((t) => match(t))
    )
      .slice(0, 6)
      .map((p) => ({
        id: `proj-${p.num}`,
        label: p.title,
        meta: p.category,
        icon: Box,
        onSelect: () => {
          setCmdOpen(false);
          window.open(p.link, "_blank", "noopener,noreferrer");
        },
      }));

    const certItems = CERTIFICATES.filter((c) => match(c.title) || match(c.org)).map((c) => ({
      id: `cert-${c.id}`,
      label: `${c.title} — ${c.org}`,
      meta: "PDF",
      icon: Award,
      onSelect: () => {
        setCmdOpen(false);
        window.open(c.pdf, "_blank", "noopener,noreferrer");
      },
    }));

    const actions = [
      {
        id: "act-resume",
        label: "View Resume / CV (Mao Seavik_Resume.pdf)",
        meta: "PDF",
        icon: FileText,
        onSelect: () => {
          setCmdOpen(false);
          if (onOpenResume) {
            onOpenResume();
          } else {
            window.open("/resume/Mao Seavik_Resume.pdf", "_blank", "noopener,noreferrer");
          }
        },
      },
      {
        id: "act-copy-email",
        label: copiedEmail ? "Copied MaoSeavik@gmail.com!" : "Copy Email (MaoSeavik@gmail.com)",
        meta: "Action",
        icon: copiedEmail ? Check : Copy,
        onSelect: () => {
          navigator.clipboard?.writeText("MaoSeavik@gmail.com");
          setCopiedEmail(true);
          setTimeout(() => setCopiedEmail(false), 2000);
        },
      },
      {
        id: "act-theme",
        label: `Toggle Theme (Current: ${theme === "dark" ? "Dark" : "Light"})`,
        meta: "Appearance",
        icon: theme === "dark" ? Sun : Moon,
        onSelect: () => {
          playSoftClick();
          toggleTheme();
          setCmdOpen(false);
        },
      },
      {
        id: "act-sound",
        label: `Toggle UI Sound Effects (Current: ${soundOn ? "On" : "Muted"})`,
        meta: "Audio",
        icon: soundOn ? Volume2 : VolumeX,
        onSelect: () => {
          toggleSoundPref();
          setCmdOpen(false);
        },
      },
      {
        id: "act-hf",
        label: "Hugging Face Hub (@Maoseavik)",
        meta: "External",
        icon: Sparkles,
        onSelect: () => {
          playSoftClick();
          setCmdOpen(false);
          window.open("https://huggingface.co/Maoseavik", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "act-gh",
        label: "GitHub Profile (@Seavik168)",
        meta: "External",
        icon: Github,
        onSelect: () => {
          playSoftClick();
          setCmdOpen(false);
          window.open("https://github.com/Seavik168", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "act-li",
        label: "LinkedIn (linkedin.com/in/mao-seavik)",
        meta: "External",
        icon: Linkedin,
        onSelect: () => {
          playSoftClick();
          setCmdOpen(false);
          window.open("https://www.linkedin.com/in/mao-seavik", "_blank", "noopener,noreferrer");
        },
      },
    ].filter((a) => match(a.label) || match(a.meta));

    return [
      { heading: "Portfolio", items: sections },
      { heading: "Quick Actions & Socials", items: actions },
      { heading: "Projects", items: projectItems },
      { heading: "Certificates", items: certItems },
      { heading: "Pages", items: pages },
    ].filter((g) => g.items.length > 0);
  }, [cmdQuery, copiedEmail, theme, soundOn, toggleTheme, onOpenResume]);

  return (
    <>
      {/* ====================================================================
          CHANHDAI STICKY TOP HEADER (Minimalist CAD Frame + Mobile Safe Area)
         ==================================================================== */}
      <header className="sticky top-0 z-50 h-14 max-w-[100vw] overflow-x-clip px-2 sm:h-[60px]">
        <div className="mx-auto flex h-full items-center gap-1 min-[820px]:gap-4">
          {/* Left: Clean Pixel-Grid Geometric Mark */}
          <Link
            href="/"
            aria-label="Home"
            onClick={() => playHomeSound()}
            className="flex items-center text-[var(--foreground)] transition-all duration-200 hover:opacity-80 active:scale-95"
          >
            <SeavikMark className="h-5 w-auto shrink-0 sm:h-6" />
          </Link>

          <div className="flex-1" />

          {/* Desktop Navigation (Exact ChanhDai NavDesktop typography) */}
          <nav
            className="hidden items-center gap-4 min-[820px]:flex"
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative text-sm font-medium tracking-wide transition-colors duration-200 hover:text-[var(--foreground)] ${
                    isActive
                      ? "text-[var(--foreground)]"
                      : "text-[var(--muted-foreground)]"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <Link
              href="/work"
              onClick={() => playSoftClick()}
              className="text-sm font-medium tracking-wide text-[var(--muted-foreground)] transition-colors duration-200 hover:text-[var(--foreground)]"
            >
              Archive
            </Link>
          </nav>

          {/* Right Action Controls (Command Menu + GitHub + Sound + ThemeToggle) */}
          <div className="flex items-center">
            <div className="mr-2 hidden h-5 w-px bg-[var(--border)] min-[820px]:block" />

            {/* Command Menu Trigger (Ghost button with Search icon + [⌘][K] keycaps) */}
            <button
              type="button"
              onClick={() => {
                playPreviewSound();
                setMobileMenuOpen(false);
                setCmdOpen(true);
              }}
              className="inline-flex h-10 w-10 justify-center items-center gap-1.5 rounded-md px-1.5 text-[var(--muted-foreground)] transition-all duration-150 hover:bg-[var(--muted-bg)] hover:text-[var(--foreground)] active:scale-95 select-none min-[820px]:h-7 min-[820px]:w-auto"
              aria-label="Open command menu (⌘K)"
              title="Search & Commands (⌘K)"
            >
              <Search className="h-4 w-4" />
              <span className="hidden items-center gap-0.5 min-[820px]:inline-flex">
                <kbd className="inline-flex h-5 w-5 items-center justify-center rounded border border-[var(--border)] bg-zinc-50 font-sans text-[11px] font-medium text-[var(--muted-foreground)] dark:bg-zinc-900">
                  ⌘
                </kbd>
                <kbd className="inline-flex h-5 w-5 items-center justify-center rounded border border-[var(--border)] bg-zinc-50 font-sans text-[11px] font-medium text-[var(--muted-foreground)] dark:bg-zinc-900">
                  K
                </kbd>
              </span>
            </button>

            <div className="mx-2 hidden h-5 w-px bg-[var(--border)] min-[820px]:block" />

            {/* GitHub Icon + Stars/Repos Link */}
            <a
              href="https://github.com/Seavik168"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playSoftClick()}
              title="GitHub (@Seavik168)"
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[var(--foreground)] transition-all duration-150 hover:bg-[var(--muted-bg)] active:scale-95 sm:h-7 sm:px-1.5"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 0C5.37 0 0 5.372 0 11.997 0 17.3 3.438 21.795 8.205 23.38c.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.725-4.042-1.609-4.042-1.609C4.422 17.77 3.633 17.4 3.633 17.4c-1.087-.744.084-.73.084-.73 1.205.085 1.838 1.237 1.838 1.237 1.07 1.834 2.809 1.304 3.495.997.108-.775.417-1.304.76-1.604-2.665-.3-5.466-1.332-5.466-5.929 0-1.31.465-2.38 1.235-3.219-.135-.303-.54-1.523.105-3.175 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.006 2.04.138 3 .404 2.28-1.551 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.608-2.805 5.623-5.475 5.918.42.36.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.284 0 .315.21.69.825.57C20.565 21.79 24 17.291 24 11.997 24 5.372 18.627 0 12 0"
                  fill="currentColor"
                />
              </svg>
              <span className="text-[13px] leading-none text-[var(--muted-foreground)] tabular-nums">
                23
              </span>
            </a>

            <div className="mx-1.5 h-5 w-px bg-[var(--border)] sm:mx-2" />

            <ThemeToggle />
          </div>
          <button
            type="button"
            onClick={() => {
              if (mobileMenuOpen) playCollapseSound();
              else playExpandSound();
              setMobileMenuOpen((v) => !v);
            }}
            ref={menuToggleRef}
            aria-label="Toggle Menu"
            aria-controls="archive-menu"
            aria-expanded={mobileMenuOpen}
            className="relative flex h-10 w-10 min-[820px]:hidden flex-col items-center justify-center gap-1.5 rounded-xl transition-colors hover:bg-[var(--muted-bg)] active:scale-95"
          >
            <span
              className={`block h-0.5 w-4 rounded-full bg-[var(--foreground)] transition-transform duration-200 ${
                mobileMenuOpen ? "translate-y-[4px] rotate-45" : ""
              }`}
            />
            <span
              className={`block h-0.5 w-4 rounded-full bg-[var(--foreground)] transition-transform duration-200 ${
                mobileMenuOpen ? "-translate-y-[4px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </header>

      {/* ====================================================================
          MOBILE NAVIGATION
         ==================================================================== */}
      <div ref={mobileMenuRef} id="archive-menu" className="min-[820px]:hidden">
        {/* Subtle Glass Dim Backdrop when menu sheet is open */}
        {mobileMenuOpen && (
          <div
            aria-hidden="true"
            onClick={() => {
              playCollapseSound();
              setMobileMenuOpen(false);
            }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] transition-opacity"
          />
        )}

        {mobileMenuOpen && (
          <div className="archive-menu-sheet fixed inset-x-3.5 z-50 ml-auto max-w-[360px]">
            <div className="animate-cd-popover overflow-hidden rounded-2xl border glass-overlay">
              {/* Sheet Header */}
              <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2.5">
                <span className="font-mono text-[10px] font-medium tracking-wider text-[var(--muted-foreground)] uppercase">
                  Navigation
                </span>
                <SeavikMark className="h-3.5 w-auto text-[var(--muted-foreground)]" />
              </div>

              {/* 2-Column Thumb-Friendly Navigation Grid */}
              <div className="grid grid-cols-2 gap-1.5 p-2.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.id)}
                      className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors active:scale-[0.98] ${
                        isActive
                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                          : "border border-transparent bg-zinc-100/70 text-[var(--foreground)] hover:bg-zinc-200/70 dark:bg-zinc-900/80 dark:hover:bg-zinc-800"
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive
                            ? "text-white dark:text-zinc-950"
                            : "text-[var(--muted-foreground)]"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </a>
                  );
                })}

                <Link
                  href="/work"
                  onClick={() => {
                    playSoftClick();
                    setMobileMenuOpen(false);
                  }}
                  className="flex min-h-[42px] items-center gap-2.5 rounded-xl bg-zinc-100/70 px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-zinc-200/70 active:scale-[0.98] dark:bg-zinc-900/80 dark:hover:bg-zinc-800"
                >
                  <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                  <span className="truncate">Archive</span>
                </Link>

                <a
                  href="/#contact"
                  onClick={(e) => handleNavClick(e, "contact")}
                  className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors active:scale-[0.98] ${
                    activeSection === "contact"
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                      : "bg-zinc-100/70 text-[var(--foreground)] hover:bg-zinc-200/70 dark:bg-zinc-900/80 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Mail
                    className={`h-3.5 w-3.5 shrink-0 ${
                      activeSection === "contact"
                        ? "text-white dark:text-zinc-950"
                        : "text-[var(--muted-foreground)]"
                    }`}
                  />
                  <span className="truncate">Contact</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    playSoftClick();
                    setMobileMenuOpen(false);
                    if (onOpenResume) {
                      onOpenResume();
                    } else {
                      window.open("/resume/Mao Seavik_Resume.pdf", "_blank", "noopener,noreferrer");
                    }
                  }}
                  className="flex min-h-[42px] items-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-left text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-zinc-100 active:scale-[0.98] dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                  <span className="truncate">Resume</span>
                </button>
              </div>

              {/* Sheet Quick Controls Footer (Sound + Theme) */}
              <div className="flex items-center justify-between gap-2 border-t border-[var(--line)] bg-zinc-50/80 px-3 py-2 dark:bg-zinc-900/60">
                <button
                  type="button"
                  onClick={toggleSoundPref}
                  className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 font-mono text-[11px] font-medium text-[var(--foreground)] transition-colors active:scale-95"
                >
                  {soundOn ? (
                    <Volume2 className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                  )}
                  <span>{soundOn ? "Sound On" : "Sound Off"}</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    playSoftClick();
                    toggleTheme(e);
                  }}
                  className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 font-mono text-[11px] font-medium text-[var(--foreground)] transition-colors active:scale-95"
                >
                  {theme === "dark" ? (
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-zinc-700" />
                  )}
                  <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ====================================================================
          COMMAND PALETTE MODAL (⌘K / /)
         ==================================================================== */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/55 px-3 py-[8dvh] backdrop-blur-[2px]"
          onClick={() => {
            playCollapseSound();
            setCmdOpen(false);
          }}
        >
          <div
            className="animate-cd-popover w-full max-w-lg overflow-hidden rounded-2xl border glass-overlay text-[var(--foreground)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-[var(--line)] px-3.5 py-3 sm:py-2.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
              <input
                ref={cmdInputRef}
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Type a command or search…"
                className="w-full bg-transparent text-base text-[var(--foreground)] placeholder-[var(--muted-foreground)] outline-none sm:text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  playCollapseSound();
                  setCmdOpen(false);
                }}
                className="rounded border border-[var(--border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[58dvh] overflow-y-auto p-2 sm:max-h-80">
              {commandGroups.length === 0 ? (
                <div className="py-8 text-center text-sm text-[var(--muted-foreground)]">
                  No results found.
                </div>
              ) : (
                commandGroups.map((group) => (
                  <div key={group.heading} className="mb-3 last:mb-0">
                    <div className="px-2.5 py-1 font-mono text-[10px] font-medium tracking-wider text-[var(--muted-foreground)] uppercase">
                      {group.heading}
                    </div>
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={(e) => {
                              playSoftClick();
                              item.onSelect(e);
                            }}
                            className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors hover:bg-[var(--muted-bg)] sm:min-h-0"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--muted-bg)] text-[var(--muted-foreground)]">
                                <Icon className="h-3.5 w-3.5" />
                              </span>
                              <span className="truncate font-medium">{item.label}</span>
                            </div>
                            <span className="shrink-0 font-mono text-[10px] text-[var(--muted-foreground)]">
                              {item.meta}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--line)] bg-zinc-50/50 px-4 py-2 text-xs font-medium text-[var(--muted-foreground)] dark:bg-zinc-900/50">
              <SeavikMark className="h-4 w-auto text-[var(--muted-foreground)]" />
              <div className="flex items-center gap-2">
                <span>Go to section</span>
                <kbd className="inline-flex h-5 w-5 items-center justify-center rounded border border-[var(--border)] bg-[var(--background)]">
                  <CornerDownLeft className="h-3 w-3" />
                </kbd>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Back to top button (positioned cleanly above Mobile Bottom Dock on < sm) */}
      {showBackToTop && !mobileMenuOpen && (
        <button
          type="button"
          onClick={() => {
            playSoftClick();
            window.scrollTo({ top: 0 });
          }}
          aria-label="Scroll to top"
          className="fixed right-3 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex h-9 w-9 items-center justify-center rounded-xl border glass-overlay text-[var(--foreground)] transition-transform hover:-translate-y-0.5 active:scale-95 min-[820px]:right-4 min-[820px]:bottom-4"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </>
  );
}
