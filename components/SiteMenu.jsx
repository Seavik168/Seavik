"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  CalendarPlus,
  CircleHelp,
  FolderOpen,
  Home,
  Layers,
  Mail,
  Scale,
  UserRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import mark from "../lib/seavik-mark.json";
import ThemeToggle from "./ThemeToggle";
import { SERVICES } from "../data/services";
import {
  isSoundEnabled,
  playHomeSound,
  playSoftClick,
  setSoundEnabled,
} from "../lib/sound";

const portfolioTabs = [
  { id: "top", label: "Home", href: "#top", Icon: Home },
  { id: "work", label: "Projects", href: "#work", Icon: FolderOpen },
  {
    id: "about",
    label: "About",
    href: "#about",
    Icon: UserRound,
    aliases: ["trainings", "what-i-can-do", "education", "awards"],
  },
  { id: "contact", label: "Contact", href: "#contact", Icon: Mail },
];

const serviceTabs = [
  { id: "home", label: "Home", href: "/", Icon: Home, route: true },
  { id: "catalog", label: "Packages", href: "#catalog", Icon: Layers },
  {
    id: "compare",
    label: "Compare",
    href: "#compare",
    Icon: Scale,
    aliases: ["process"],
  },
  { id: "faq", label: "FAQ", href: "#faq", Icon: CircleHelp },
];

const servicesSummary = SERVICES.map(
  (s) => `${s.shortName || s.name} · From $${s.startingPrice}`
).join(" · ");

function BrandMark() {
  return (
    <svg viewBox={mark.viewBox} fill="currentColor" aria-hidden="true">
      <path d={mark.s} />
      <path d={mark.k} />
    </svg>
  );
}

export default function SiteMenu({ onBook }) {
  const isServices = Boolean(onBook);
  const tabs = isServices ? serviceTabs : portfolioTabs;
  const defaultId = isServices ? "catalog" : "top";
  const [active, setActive] = useState(defaultId);
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    setSoundOn(isSoundEnabled());
  }, []);

  useEffect(() => {
    const aliasMap = new Map();
    for (const tab of tabs) {
      if (tab.route) continue;
      aliasMap.set(tab.id, tab.id);
      for (const alias of tab.aliases || []) aliasMap.set(alias, tab.id);
    }

    const sections = [...document.querySelectorAll("main section[id]")]
      .filter((section) => aliasMap.has(section.id))
      .reverse();

    function updateActive() {
      const y = window.scrollY;
      if (y < 64) {
        setActive(defaultId);
        return;
      }
      const threshold = Math.min(160, window.innerHeight * 0.28);
      const atEnd =
        window.innerHeight + y >= document.documentElement.scrollHeight - 4;
      const current = atEnd
        ? sections[0]
        : sections.find((s) => s.getBoundingClientRect().top <= threshold);
      setActive(current ? aliasMap.get(current.id) || defaultId : defaultId);
    }

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, [defaultId, tabs]);

  function toggleSound() {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playSoftClick();
  }

  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === active)
  );

  return (
    <>
      {/* Minimal airy top bar: SK. mark + 1-click Sound & Theme controls */}
      <div className="app-topbar">
        <div className="wrap app-topbar-inner">
          {isServices ? (
            <Link
              href="/"
              className="brand app-brand"
              aria-label="Mao Seavik — Back to portfolio"
              onClick={() => playHomeSound()}
            >
              <BrandMark />
            </Link>
          ) : (
            <a
              href="#top"
              className="brand app-brand"
              aria-label="Mao Seavik — Home"
              onClick={() => playHomeSound()}
            >
              <BrandMark />
            </a>
          )}

          <div className="app-utilities glass-overlay" role="group" aria-label="Preferences">
            <button
              type="button"
              className="app-util-btn"
              onClick={toggleSound}
              title={soundOn ? "Mute UI sounds" : "Enable UI sounds"}
              aria-label={soundOn ? "Mute UI sounds" : "Enable UI sounds"}
              aria-pressed={soundOn}
            >
              {soundOn ? (
                <Volume2 size={16} strokeWidth={1.9} aria-hidden="true" />
              ) : (
                <VolumeX size={16} strokeWidth={1.9} aria-hidden="true" />
              )}
            </button>
            <span className="app-util-sep" aria-hidden="true" />
            <ThemeToggle className="app-util-btn app-util-theme" />
          </div>
        </div>
      </div>

      {/* Native mobile-app floating bottom dock + standalone primary action pill */}
      <nav className="app-dock" aria-label="Main navigation">
        <div className="app-dock-shell glass-overlay">
          <div
            className="app-dock-grid"
            style={{ "--active-tab": activeIndex }}
          >
            <span className="app-dock-indicator" aria-hidden="true" />

            {tabs.map((tab) => {
              const Icon = tab.Icon;
              const isCurrent = tab.id === active;

              if (tab.route) {
                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    className="app-dock-tab"
                    title="Back to portfolio"
                    onClick={() => playSoftClick()}
                  >
                    <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                    <span>{tab.label}</span>
                  </Link>
                );
              }

              return (
                <a
                  key={tab.id}
                  href={tab.href}
                  className="app-dock-tab"
                  aria-current={isCurrent ? "location" : undefined}
                  data-active={isCurrent ? "true" : "false"}
                  onClick={() =>
                    tab.id === "top" ? playHomeSound() : playSoftClick()
                  }
                >
                  <Icon
                    size={19}
                    strokeWidth={isCurrent ? 2.2 : 1.85}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Standalone floating action pill — easy for customers to spot & tap */}
        {isServices ? (
          <button
            type="button"
            className="app-dock-standalone is-book"
            aria-haspopup="dialog"
            title="Book a project"
            onClick={() => {
              playSoftClick();
              onBook();
            }}
          >
            <CalendarPlus size={20} strokeWidth={2.05} aria-hidden="true" />
            <span>Book</span>
          </button>
        ) : (
          <Link
            href="/services"
            className="app-dock-standalone is-services"
            title={servicesSummary}
            onClick={() => playSoftClick()}
          >
            <BriefcaseBusiness size={20} strokeWidth={2} aria-hidden="true" />
            <span>Services</span>
          </Link>
        )}
      </nav>
    </>
  );
}
