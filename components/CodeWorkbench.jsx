"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, RotateCcw, Terminal } from "lucide-react";
import { playSoftClick, playTickClick } from "../lib/sound";

// Structured syntax-highlighted code tabs showcasing real Software Engineering craft
const TABS = [
  {
    id: "engineer",
    file: "engineer.ts",
    shortLabel: "TS",
    lang: "TypeScript",
    runtimeTitle: "profile.inspect()",
    badge: "200 OK",
    lines: [
      [
        ["kw", "export const "],
        ["ident", "engineer"],
        ["op", " = {"],
      ],
      [
        ["plain", "  "],
        ["prop", "name"],
        ["op", ": "],
        ["str", '"Mao Seavik"'],
        ["op", ","],
      ],
      [
        ["plain", "  "],
        ["prop", "role"],
        ["op", ": "],
        ["str", '"Software Engineer"'],
        ["op", ","],
      ],
      [
        ["plain", "  "],
        ["prop", "location"],
        ["op", ": "],
        ["str", '"Phnom Penh, Cambodia"'],
        ["op", ","],
      ],
      [
        ["plain", "  "],
        ["prop", "stack"],
        ["op", ": ["],
        ["str", '"Python"'],
        ["op", ", "],
        ["str", '"TypeScript"'],
        ["op", ", "],
        ["str", '"FastAPI"'],
        ["op", ", "],
        ["str", '"React"'],
        ["op", "],"],
      ],
      [
        ["plain", "  "],
        ["prop", "focus"],
        ["op", ": "],
        ["str", '"Full-Stack APIs & Applied Cloud AI"'],
        ["op", ","],
      ],
      [
        ["plain", "  "],
        ["prop", "building"],
        ["op", ": "],
        ["str", '"ChhlatAI OmniChat CRM"'],
        ["op", ","],
      ],
      [
        ["plain", "  "],
        ["prop", "available"],
        ["op", ": "],
        ["bool", "true"],
        ["op", ","],
      ],
      [["op", "} as const;"]],
    ],
    output: [
      { kind: "cmd", text: "$ npx tsx engineer.ts" },
      { kind: "ok", text: "✓ Compiled cleanly in 14ms" },
      { kind: "meta", text: "role      → Software Engineer" },
      { kind: "meta", text: "database  → PostgreSQL · MySQL · Redis" },
      { kind: "meta", text: "status    → Ready for engineering roles" },
    ],
  },
  {
    id: "api",
    file: "khqr_verify.py",
    shortLabel: "Python",
    lang: "Python 3.12",
    runtimeTitle: "POST /api/v1/khqr/verify",
    badge: "18ms p95",
    lines: [
      [
        ["dec", "@router.post"],
        ["op", "("],
        ["str", '"/khqr/verify"'],
        ["op", ", "],
        ["prop", "response_model"],
        ["op", "="],
        ["type", "ReceiptOut"],
        ["op", ")"],
      ],
      [
        ["kw", "async def "],
        ["fn", "verify_payment"],
        ["op", "("],
        ["ident", "slip"],
        ["op", ": "],
        ["type", "PaymentSlip"],
        ["op", "):"],
      ],
      [
        ["plain", "    "],
        ["ident", "parsed"],
        ["op", " = "],
        ["kw", "await "],
        ["fn", "extract_khqr_fields"],
        ["op", "("],
        ["ident", "slip.image_url"],
        ["op", ")"],
      ],
      [
        ["plain", "    "],
        ["ident", "tx"],
        ["op", " = "],
        ["kw", "await "],
        ["ident", "bakong"],
        ["op", "."],
        ["fn", "check_md5"],
        ["op", "("],
        ["ident", "parsed.hash"],
        ["op", ")"],
      ],
      [
        ["plain", "    "],
        ["kw", "if not "],
        ["ident", "tx.settled"],
        ["op", ":"],
      ],
      [
        ["plain", "        "],
        ["kw", "raise "],
        ["type", "HTTPException"],
        ["op", "("],
        ["num", "402"],
        ["op", ", "],
        ["str", '"Pending settlement"'],
        ["op", ")"],
      ],
      [
        ["plain", "    "],
        ["kw", "return "],
        ["type", "ReceiptOut"],
        ["op", "("],
        ["prop", "verified"],
        ["op", "="],
        ["bool", "True"],
        ["op", ", "],
        ["prop", "ref"],
        ["op", "="],
        ["ident", "tx.id"],
        ["op", ")"],
      ],
    ],
    output: [
      { kind: "cmd", text: "$ uvicorn chhlatai.main:app --reload" },
      { kind: "ok", text: "✓ Bakong KHQR signature matched" },
      { kind: "meta", text: 'status    → 200 OK { "verified": true }' },
      { kind: "meta", text: "merchant  → ChhlatAI OmniChat Inbox" },
      { kind: "meta", text: "latency   → 18ms · 0 failed checks" },
    ],
  },
  {
    id: "deploy",
    file: "pipeline.yml",
    shortLabel: "YAML",
    lang: "CI / CD",
    runtimeTitle: "GitHub Actions · main",
    badge: "Passing",
    lines: [
      [
        ["prop", "name"],
        ["op", ": "],
        ["str", "Production Release Pipeline"],
      ],
      [
        ["prop", "on"],
        ["op", ": { "],
        ["prop", "push"],
        ["op", ": { "],
        ["prop", "branches"],
        ["op", ": ["],
        ["str", '"main"'],
        ["op", "] } }"],
      ],
      [
        ["prop", "jobs"],
        ["op", ":"],
      ],
      [
        ["plain", "  "],
        ["prop", "verify_and_ship"],
        ["op", ":"],
      ],
      [
        ["plain", "    "],
        ["prop", "runs-on"],
        ["op", ": "],
        ["str", "ubuntu-latest"],
      ],
      [
        ["plain", "    "],
        ["prop", "steps"],
        ["op", ":"],
      ],
      [
        ["plain", "      - "],
        ["prop", "run"],
        ["op", ": "],
        ["str", "npm run lint && pytest -q"],
      ],
      [
        ["plain", "      - "],
        ["prop", "run"],
        ["op", ": "],
        ["str", "docker build --target prod ."],
      ],
      [
        ["plain", "      - "],
        ["prop", "run"],
        ["op", ": "],
        ["str", "vercel deploy --prod"],
      ],
    ],
    output: [
      { kind: "cmd", text: "$ git push origin main" },
      { kind: "ok", text: "✓ Lint & unit test suite passed (42/42)" },
      { kind: "ok", text: "✓ Docker multi-stage image cached" },
      { kind: "meta", text: "edge      → sin1 · Next.js + FastAPI" },
      { kind: "ok", text: "✓ Live production healthy" },
    ],
  },
];

function getPlainText(lines) {
  return lines.map((tokens) => tokens.map(([, text]) => text).join("")).join("\n");
}

function getTotalChars(lines) {
  return lines.reduce(
    (sum, tokens) => sum + tokens.reduce((lineSum, [, text]) => lineSum + text.length, 0),
    0
  );
}

export default function CodeWorkbench({ motionEnabled = true }) {
  const hostRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [replaySeed, setReplaySeed] = useState(0);
  const [inView, setInView] = useState(false);
  const [copied, setCopied] = useState(false);

  const tab = TABS[activeIndex];
  const totalChars = useMemo(() => getTotalChars(tab.lines), [tab]);
  const [typedChars, setTypedChars] = useState(totalChars);

  // Observe visibility so typing starts smoothly right as the user scrolls to it
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Realistic character-by-character coding animation
  useEffect(() => {
    if (!motionEnabled) {
      setTypedChars(totalChars);
      return;
    }
    if (!inView) return;

    setTypedChars(0);
    let current = 0;
    let timer = null;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      // Slightly burst whitespace/indent while typing code tokens naturally
      current = Math.min(totalChars, current + 2);
      setTypedChars(current);
      if (current < totalChars) {
        const delay = 18 + ((current * 13) % 16);
        timer = window.setTimeout(tick, delay);
      }
    };

    timer = window.setTimeout(tick, 180);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [activeIndex, replaySeed, motionEnabled, inView, totalChars]);

  // Slice lines down to the current typedChars and track cursor Ln/Col
  const { visibleLines, activeLine, activeCol, done } = useMemo(() => {
    let remaining = typedChars;
    let cursorLine = 1;
    let cursorCol = 1;
    const sliced = [];

    tab.lines.forEach((tokens, lineIdx) => {
      const lineLen = tokens.reduce((sum, [, text]) => sum + text.length, 0);
      if (remaining <= 0 && lineIdx > 0) {
        sliced.push([]);
        return;
      }

      if (remaining >= lineLen) {
        sliced.push(tokens);
        remaining -= lineLen;
        cursorLine = lineIdx + 1;
        cursorCol = lineLen + 1;
      } else {
        const partial = [];
        let left = remaining;
        for (const [kind, text] of tokens) {
          if (left <= 0) break;
          if (left >= text.length) {
            partial.push([kind, text]);
            left -= text.length;
          } else {
            partial.push([kind, text.slice(0, left)]);
            left = 0;
          }
        }
        sliced.push(partial);
        cursorLine = lineIdx + 1;
        cursorCol = remaining + 1;
        remaining = 0;
      }
    });

    return {
      visibleLines: sliced,
      activeLine: cursorLine,
      activeCol: cursorCol,
      done: typedChars >= totalChars,
    };
  }, [tab, typedChars, totalChars]);

  // Reveal runtime terminal lines progressively as coding reaches completion
  const progressRatio = totalChars > 0 ? typedChars / totalChars : 1;
  const visibleOutputCount = motionEnabled
    ? Math.max(1, Math.min(tab.output.length, Math.ceil(progressRatio * tab.output.length)))
    : tab.output.length;

  async function handleCopy() {
    playSoftClick();
    try {
      await navigator.clipboard.writeText(getPlainText(tab.lines));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  }

  function selectTab(index) {
    if (index === activeIndex) return;
    playTickClick();
    setActiveIndex(index);
  }

  function handleReplay() {
    playTickClick();
    setReplaySeed((s) => s + 1);
  }

  return (
    <div
      ref={hostRef}
      className="code-workbench glass-panel"
      data-done={done}
      aria-label="Interactive software engineering code workbench"
    >
      {/* Window Titlebar + File Tabs */}
      <div className="cw-header">
        <div className="cw-lights" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <div className="cw-tabs" role="tablist" aria-label="Code examples">
          {TABS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-label={item.shortLabel + " · " + item.file}
              title={item.file}
              aria-selected={idx === activeIndex}
              className="cw-tab"
              onClick={() => selectTab(idx)}
            >
              <span className="cw-tab-dot" aria-hidden="true" />
              <span className="cw-file">{item.file}</span>
              <span className="cw-short">{item.shortLabel}</span>
            </button>
          ))}
        </div>

        <div className="cw-controls">
          {motionEnabled && (
            <button
              type="button"
              className="cw-icon-btn"
              onClick={handleReplay}
              title="Replay typing animation"
              aria-label="Replay typing animation"
            >
              <RotateCcw size={14} />
            </button>
          )}
          <button
            type="button"
            className="cw-icon-btn"
            onClick={handleCopy}
            title={copied ? "Copied" : "Copy snippet"}
            aria-label={copied ? "Snippet copied" : "Copy snippet"}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </div>
      </div>

      {/* Split Workspace: Live Code Editor + Runtime Output */}
      <div className="cw-body">
        <div className="cw-editor" role="tabpanel" aria-label={tab.file}>
          <pre className="cw-code">
            <code>
              {visibleLines.map((tokens, idx) => {
                const lineNum = idx + 1;
                const isCurrent = lineNum === activeLine;
                const hasContent = tokens.length > 0 || lineNum === 1;
                return (
                  <span
                    key={lineNum}
                    className="cw-line"
                    data-active={isCurrent}
                    data-empty={!hasContent && !isCurrent}
                  >
                    <span className="cw-ln" aria-hidden="true">
                      {lineNum}
                    </span>
                    <span className="cw-text">
                      {tokens.map(([kind, text], tokenIdx) => (
                        <span key={tokenIdx} className={`tok-${kind}`}>
                          {text}
                        </span>
                      ))}
                      {isCurrent && (
                        <span
                          className="cw-caret"
                          data-idle={done}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </span>
                );
              })}
            </code>
          </pre>
        </div>

        <aside className="cw-terminal" aria-label="Runtime output">
          <div className="cw-term-head">
            <span className="cw-term-title">
              <Terminal size={13} />
              <span>{tab.runtimeTitle}</span>
            </span>
            <span className="cw-badge" data-ready={done}>
              {done ? tab.badge : "Running…"}
            </span>
          </div>

          <ul className="cw-term-log">
            {tab.output.slice(0, visibleOutputCount).map((entry, idx) => (
              <li key={`${tab.id}-${idx}`} className={`cw-log-${entry.kind}`}>
                {entry.text}
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* IDE Status Footer */}
      <div className="cw-status">
        <span className="cw-status-ready">
          <span className="cw-status-dot" aria-hidden="true" />
          {done ? "Build verified · 0 errors" : "Typing live…"}
        </span>
        <span className="cw-status-meta">
          <span>{tab.lang}</span>
          <span>UTF-8</span>
          <span>
            Ln {activeLine}, Col {activeCol}
          </span>
        </span>
      </div>
    </div>
  );
}
