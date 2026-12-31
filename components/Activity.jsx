"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Github, RefreshCw } from "lucide-react";
import { playSoftClick, playTickClick } from "../lib/sound";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function parseIsoDateUTC(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatIsoDateUTC(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatContributionDate(iso) {
  const dt = parseIsoDateUTC(iso);
  return `${MONTHS[dt.getUTCMonth()] || ""} ${dt.getUTCDate()}, ${dt.getUTCFullYear()}`;
}

function buildContributionCalendar(contributions) {
  if (!Array.isArray(contributions) || contributions.length === 0) {
    return { weeks: [], monthLabels: [], total: 0 };
  }

  const sorted = [...contributions]
    .filter((c) => c && typeof c.date === "string")
    .sort((a, b) => a.date.localeCompare(b.date));

  if (sorted.length === 0) {
    return { weeks: [], monthLabels: [], total: 0 };
  }

  // Fill any missing dates cleanly in UTC so columns stay aligned to Sunday..Saturday
  const byDate = new Map(sorted.map((item) => [item.date, item]));
  const startDate = parseIsoDateUTC(sorted[0].date);
  const endDate = parseIsoDateUTC(sorted[sorted.length - 1].date);

  const normalized = [];
  for (let ts = startDate.getTime(); ts <= endDate.getTime(); ts += 86400000) {
    const iso = formatIsoDateUTC(new Date(ts));
    normalized.push(byDate.get(iso) || { date: iso, count: 0, level: 0 });
  }

  const leadingPad = startDate.getUTCDay(); // 0 = Sun .. 6 = Sat
  const padded = [...new Array(leadingPad).fill(null), ...normalized];
  const weekCount = Math.ceil(padded.length / 7);
  const weeks = [];

  for (let w = 0; w < weekCount; w++) {
    const col = padded.slice(w * 7, w * 7 + 7);
    while (col.length < 7) col.push(null);
    weeks.push(col);
  }

  // Place month labels above the exact week where each month begins (avoiding edge collisions)
  const rawLabels = [];
  weeks.forEach((week, weekIndex) => {
    const firstValid = week.find(Boolean);
    if (!firstValid) return;
    const monthLabel = MONTHS[parseIsoDateUTC(firstValid.date).getUTCMonth()];
    const prev = rawLabels[rawLabels.length - 1];
    if (weekIndex === 0 || !prev || prev.label !== monthLabel) {
      rawLabels.push({ weekIndex, label: monthLabel });
    }
  });

  const minWeeks = 3;
  const monthLabels = rawLabels.filter(({ weekIndex }, idx, arr) => {
    if (idx === 0) {
      return arr[1] ? arr[1].weekIndex - weekIndex >= minWeeks : true;
    }
    if (idx === arr.length - 1) {
      return weeks.length - weekIndex >= minWeeks;
    }
    return true;
  });

  const total = normalized.reduce((sum, item) => sum + (Number(item.count) || 0), 0);
  return { weeks, monthLabels, total };
}

export default function Activity() {
  const [year, setYear] = useState("last");
  const [years, setYears] = useState([]);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [day, setDay] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const calendar = useMemo(() => buildContributionCalendar(data?.contributions), [data]);

  const panel = useRef(null);
  const [nearby, setNearby] = useState(false);
  // Defer the optional API request and 365 calendar cells until near the viewport.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setNearby(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setNearby(true);
    }, { rootMargin: "600px 0px" });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  const scroller = useRef(null);
  // Show recent contributions first on narrow screens.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const resize = new ResizeObserver(() => { el.scrollLeft = el.scrollWidth; });
    resize.observe(el);
    return () => resize.disconnect();
  }, [calendar]);

  function navigateDays(event) {
    const offset = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[event.key];
    if (!offset) return;
    event.preventDefault();
    const days = [...event.currentTarget.querySelectorAll("button")];
    days[days.indexOf(event.target) + offset]?.focus();
  }

  useEffect(() => {
    if (!nearby && !refresh && year === "last") return;
    const controller = new AbortController();
    setData(null);
    setFailed(false);
    setDay(null);
    async function load() {
      try {
        const response = await fetch(`/api/github-contributions?year=${year}`, {
          signal: controller.signal, cache: "no-store",
        });
        if (!response.ok) throw new Error("GitHub unavailable");
        const result = await response.json();
        if (controller.signal.aborted) return;
        setData(result);
        setYears(result.availableYears);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    load();
    return () => controller.abort();
  }, [nearby, year, refresh]);

  return (
    <div className="activity glass-panel" ref={panel}>
      <div className="activity-tools">
        <a href="https://github.com/Seavik168" target="_blank" rel="noreferrer" className="activity-brand" onClick={() => playSoftClick()}>
          <span className="activity-live" aria-hidden="true" />
          <Github size={17} />
          <span>GitHub activity</span>
          <span className="activity-handle">@Seavik168</span>
        </a>
        <select id="github-activity-period" name="period" aria-label="Contribution period" value={year} onChange={event => {
          playTickClick();
          setYear(event.target.value);
        }}>
          <option value="last">Last 12 months</option>
          {years.map(y => <option key={y}>{y}</option>)}
        </select>
        <button aria-busy={!data && !failed} title="Refresh contributions" aria-label="Refresh contributions" onClick={() => {
          playSoftClick();
          setRefresh(n => n + 1);
        }}>
          <RefreshCw size={15} />
        </button>
      </div>
      {!data && !failed && <div className="calendar-scroll loading-calendar" aria-hidden="true" />}
      {data ? <>
        <div className="calendar-scroll" ref={scroller}>
          <div className="calendar" onMouseLeave={() => setDay(null)} onKeyDown={navigateDays}>
            {calendar.weeks.map((week, i) => (
              <div key={i} style={{ "--week": i }}>
                <small>{calendar.monthLabels.find(month => month.weekIndex === i)?.label}</small>
                {week.map((cell, j) => cell ?
                  <button key={cell.date} data-level={cell.level}
                    aria-label={`${formatContributionDate(cell.date)}, ${cell.count} contributions`}
                    onMouseEnter={() => setDay(cell)} onClick={() => {
                      playTickClick();
                      setDay(cell);
                    }}
                    onFocus={() => setDay(cell)} onBlur={() => setDay(null)}
                    tabIndex={cell === calendar.weeks[0].find(Boolean) ? 0 : -1} /> :
                  <span key={j} />)}
              </div>
            ))}
          </div>
        </div>
        <div className="activity-foot">
          <p>{day ? `${day.count} contribution${day.count === 1 ? "" : "s"} on ${formatContributionDate(day.date)}` :
          `${calendar.total.toLocaleString("en-US")} contributions ${year === "last" ? "in the last 12 months" : "in " + year}`}</p>
          <span className="activity-legend" aria-hidden="true">
            Less {[0, 1, 2, 3, 4].map(level => <i key={level} data-level={level} />)} More
          </span>
        </div>
      </> : <div className="activity-foot"><p role="status">{failed ?
        <a className="inline-link" href="https://github.com/Seavik168">View contribution history on GitHub ↗</a> :
        "Loading contributions…"}</p></div>}
    </div>
  );
}
