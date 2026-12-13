"use client";

import { useEffect, useState } from "react";
import { Contrast } from "lucide-react";

export function ContrastButton() {
  const [contrast, setContrast] = useState(false);
  useEffect(() => {
    try { setContrast(localStorage.getItem("studio-contrast") === "high"); } catch {}
  }, []);
  function toggleContrast() {
    setContrast(!contrast);
    try { localStorage.setItem("studio-contrast", contrast ? "standard" : "high"); } catch {}
  }
  return <button className="contrast" type="button" aria-label="Change contrast" aria-pressed={contrast} onClick={toggleContrast}><Contrast size={18} /></button>;
}

export function ProfileBookmarkRedirect() {
  useEffect(() => {
    const followOldLink = () => {
      const hash = window.location.hash;
      if (["#what-i-can-do", "#trainings", "#education", "#awards"].includes(hash)) {
        window.location.replace(`/profile${hash}`);
      }
    };
    followOldLink();
    window.addEventListener("hashchange", followOldLink);
    return () => window.removeEventListener("hashchange", followOldLink);
  }, []);
  return null;
}
