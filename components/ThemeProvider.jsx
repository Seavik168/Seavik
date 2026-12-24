"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { flushSync } from "react-dom";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(true);

  const syncThemeColorMeta = (isDark) => {
    if (typeof document === "undefined") return;
    const color = isDark ? "#050507" : "#ffffff";
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", color);
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("theme");
      const isDark = stored !== "light";
      setDark(isDark);
      document.documentElement.classList.toggle("dark", isDark);
      syncThemeColorMeta(isDark);
    }
  }, []);

  const applyTheme = (next) => {
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    syncThemeColorMeta(next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  const toggleTheme = (e) => {
    const next = !dark;
    const btn =
      (e && e.currentTarget && typeof e.currentTarget.getBoundingClientRect === "function"
        ? e.currentTarget
        : null) ||
      document.querySelector('[aria-label="Toggle mode (D)"]');
    const rect = btn ? btn.getBoundingClientRect() : null;
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
    const y = rect ? rect.top + rect.height / 2 : 34;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyTheme(next);
      return;
    }

    // Velvety smooth circular theme sweep expanding cleanly from the toggle button
    if (typeof document.startViewTransition === "function") {
      document.documentElement.style.setProperty("--vt-x", `${x}px`);
      document.documentElement.style.setProperty("--vt-y", `${y}px`);
      document.documentElement.style.setProperty("--vt-r", `${maxRadius}px`);
      document.documentElement.classList.add("vt-disable-anim", "vt-wipe-active");
      try {
        const transition = document.startViewTransition(() => {
          flushSync(() => applyTheme(next));
        });
        transition.finished.finally(() => {
          document.documentElement.classList.remove("vt-disable-anim", "vt-wipe-active");
        });
      } catch {
        applyTheme(next);
        document.documentElement.classList.remove("vt-disable-anim", "vt-wipe-active");
      }
      return;
    }

    applyTheme(next);
  };

  return (
    <ThemeContext.Provider value={{ dark, theme: dark ? "dark" : "light", toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}