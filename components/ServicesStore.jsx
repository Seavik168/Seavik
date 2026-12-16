"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  Copy,
  Globe,
  LayoutTemplate,
  Linkedin,
  LoaderCircle,
  Mail,
  Minus,
  Plus,
  Send,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import mark from "../lib/seavik-mark.json";
import ThemeToggle from "./ThemeToggle";
import EngineeringBackdrop from "./EngineeringBackdrop";
import ClaudeHeadingCombo from "./ClaudeHeadingCombo";
import { Riverside } from "./ContactArt";
import usePortfolioMotion from "./usePortfolioMotion";
import {
  CardBarClawd,
  ServicesStudioStage,
} from "./ServicesClawdArt";
import {
  PROCESS_STEPS,
  SERVICE_FAQS,
  SERVICES,
} from "../data/services";
import {
  isSoundEnabled,
  playCollapseSound,
  playConfirmation,
  playExpandSound,
  playHomeSound,
  playPreviewSound,
  playSoftClick,
  playTickClick,
  setSoundEnabled,
} from "../lib/sound";

const FORM_URL =
  "https://script.google.com/macros/s/AKfycbz68sln0VIOOVOegEYiQLJwTdLonmPHMzq8jqzWCaqdgUAG2-LWxJVuRaEM5HQl6ABH/exec";
const TELEGRAM_HANDLE = "Error404_ik";
const TELEGRAM_URL = `https://t.me/${TELEGRAM_HANDLE}`;
const EMAIL = "MaoSeavik@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/mao-seavik";
const GITHUB = "https://github.com/Seavik168";

const SERVICE_ICONS = {
  portfolio: LayoutTemplate,
  "web-ai": Globe,
};

const STUDIO_SPECS = [
  { metric: "24h", label: "Proposal turnaround", detail: "Fixed scope & timeline" },
  { metric: "100%", label: "Full ownership", detail: "Private GitHub repository" },
  { metric: "KH + EN", label: "Bilingual AI", detail: "Native Khmer & English" },
  { metric: "50 / 50", label: "Milestone billing", detail: "KHQR & bank transfer" },
];

const COMPARISON_ROWS = [
  {
    label: "Starting price",
    values: SERVICES.map((s) => `$${s.startingPrice}`),
    isMono: true,
  },
  {
    label: "Typical delivery",
    values: SERVICES.map((s) => s.timeline),
    isMono: true,
  },
  {
    label: "Responsive UI & dark/light mode",
    values: [true, true],
  },
  {
    label: "24/7 AI Chatbot (Khmer & English)",
    values: [false, true],
  },
  {
    label: "Backend API, database & admin panel",
    values: [false, true],
  },
  {
    label: "Full GitHub source ownership",
    values: [true, true],
  },
  {
    label: "Production deployment & domain",
    values: [true, true],
  },
];

function Monogram() {
  return (
    <svg viewBox={mark.viewBox} fill="currentColor" aria-hidden="true">
      <path d={mark.s} />
      <path d={mark.k} />
    </svg>
  );
}

function TelegramIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M21.944 4.104a1.25 1.25 0 0 0-1.318-.175L2.94 11.21a1.2 1.2 0 0 0 .063 2.238l4.48 1.503 1.716 5.263a1.05 1.05 0 0 0 1.745.417l2.587-2.55 4.467 3.29a1.25 1.25 0 0 0 1.964-.734l2.382-15.17a1.25 1.25 0 0 0-.4-1.363Zm-3.192 2.912-8.46 7.468a.5.5 0 0 0-.158.295l-.362 2.662-.96-2.948a.5.5 0 0 1 .206-.585l9.734-6.892Z" />
    </svg>
  );
}

function OrderModal({ initialServiceId, initialAddons = [], onClose }) {
  const dialogRef = useRef(null);
  const [serviceId, setServiceId] = useState(initialServiceId || SERVICES[0].id);
  const [selectedAddons, setSelectedAddons] = useState(initialAddons);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [timeline, setTimeline] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState("idle");
  const [webhookLogged, setWebhookLogged] = useState(false);
  const [activeChannel, setActiveChannel] = useState(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const service = useMemo(
    () => SERVICES.find((s) => s.id === serviceId) || SERVICES[0],
    [serviceId]
  );

  useLayoutEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    el.showModal();
    return () => {
      if (el.open) el.close();
    };
  }, []);

  const addonTotal = useMemo(
    () =>
      service.addons
        .filter((a) => selectedAddons.includes(a.id))
        .reduce((sum, a) => sum + a.price, 0),
    [service, selectedAddons]
  );

  const estimatedTotal = service.startingPrice + addonTotal;

  const fullOrderMessage = useMemo(() => {
    const chosen = service.addons
      .filter((a) => selectedAddons.includes(a.id))
      .map((a) => `${a.label} (+$${a.price})`);

    return [
      "Hi Mao Seavik,",
      "",
      "I would like to order a project:",
      `• Package: ${service.name} ($${service.startingPrice})`,
      `• Add-ons: ${chosen.length > 0 ? chosen.join(", ") : "None"}`,
      `• Estimated Total: ~$${estimatedTotal} USD (${service.timeline})`,
      name.trim() ? `• Name: ${name.trim()}` : null,
      email.trim() ? `• Email: ${email.trim()}` : null,
      timeline.trim() ? `• Timeline / Contact: ${timeline.trim()}` : null,
      details.trim() ? `\nProject Details:\n${details.trim()}` : null,
    ]
      .filter((line) => line !== null)
      .join("\n");
  }, [service, selectedAddons, estimatedTotal, name, email, timeline, details]);

  const telegramHref = useMemo(
    () => `${TELEGRAM_URL}?text=${encodeURIComponent(fullOrderMessage)}`,
    [fullOrderMessage]
  );

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      `Order Inquiry: ${service.name} (~$${estimatedTotal} USD)`
    );
    return `mailto:${EMAIL}?subject=${subject}&body=${encodeURIComponent(fullOrderMessage)}`;
  }, [service.name, estimatedTotal, fullOrderMessage]);

  function handleServiceChange(nextId) {
    playTickClick();
    setServiceId(nextId);
    setSelectedAddons([]);
    if (status === "submitted" || status === "error") setStatus("idle");
  }

  function toggleAddon(id) {
    playTickClick();
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function closeModal() {
    playCollapseSound();
    onClose();
  }

  async function copyOrderText() {
    try {
      await navigator.clipboard.writeText(fullOrderMessage);
      return true;
    } catch {
      return false;
    }
  }

  async function handleCopyButton() {
    playSoftClick();
    const ok = await copyOrderText();
    if (ok) {
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2200);
    }
  }

  function handlePlatformClick(channel) {
    playConfirmation();
    setActiveChannel(channel);
    copyOrderText();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === "pending") return;
    playSoftClick();

    if (!name.trim() || !email.trim() || !details.trim()) {
      setStatus("empty");
      return;
    }

    setStatus("pending");
    setActiveChannel(null);
    try {
      await fetch(FORM_URL, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: `[PRODUCT ORDER INQUIRY]\n${fullOrderMessage}`,
        }),
      });
      setWebhookLogged(true);
    } catch {
      setWebhookLogged(false);
    }

    setStatus("submitted");
    playConfirmation();
  }

  return (
    <dialog
      ref={dialogRef}
      className="order-dialog glass-overlay"
      aria-labelledby="order-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        closeModal();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) closeModal();
      }}
    >
      <div className="order-panel">
        <div className="order-head">
          <div>
            <span className="order-kicker">
              {status === "submitted"
                ? "Step 2 of 2 · Choose Platform"
                : "Project Configurator & Quote"}
            </span>
            <h2 id="order-modal-title">{service.name}</h2>
          </div>
          <button
            type="button"
            className="order-close"
            onClick={closeModal}
            aria-label="Close order dialog"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="order-body">
          {status === "submitted" ? (
            <div className="order-dispatch" role="status">
              <div className="order-dispatch-head">
                <div className="order-success-icon" aria-hidden="true">
                  <Check size={20} strokeWidth={2.5} />
                </div>
                <div>
                  <h3>Choose where to send your order</h3>
                  <p>
                    {webhookLogged ? "Inquiry saved. " : ""}
                    Tap a platform below — your selected package (
                    <strong className="tabular-nums">${estimatedTotal} USD</strong>
                    ) and details are ready automatically.
                  </p>
                </div>
              </div>

              <div className="order-channels" role="group" aria-label="Choose platform to send order">
                <a
                  href={telegramHref}
                  target="_blank"
                  rel="noreferrer"
                  className={`order-channel is-telegram${activeChannel === "telegram" ? " is-selected" : ""}`}
                  onClick={() => handlePlatformClick("telegram")}
                >
                  <span className="order-channel-icon" aria-hidden="true">
                    <TelegramIcon size={19} />
                  </span>
                  <span className="order-channel-copy">
                    <strong>Telegram</strong>
                    <small>@{TELEGRAM_HANDLE} · Auto-fills chat box</small>
                  </span>
                  <ArrowUpRight size={17} className="order-channel-arrow" aria-hidden="true" />
                </a>

                <a
                  href={mailtoHref}
                  className={`order-channel is-email${activeChannel === "email" ? " is-selected" : ""}`}
                  onClick={() => handlePlatformClick("email")}
                >
                  <span className="order-channel-icon" aria-hidden="true">
                    <Mail size={18} />
                  </span>
                  <span className="order-channel-copy">
                    <strong>Email</strong>
                    <small>{EMAIL} · Auto-fills subject &amp; message</small>
                  </span>
                  <ArrowUpRight size={17} className="order-channel-arrow" aria-hidden="true" />
                </a>

                <a
                  href={LINKEDIN}
                  target="_blank"
                  rel="noreferrer"
                  className={`order-channel is-linkedin${activeChannel === "linkedin" ? " is-selected" : ""}`}
                  onClick={() => handlePlatformClick("linkedin")}
                >
                  <span className="order-channel-icon" aria-hidden="true">
                    <Linkedin size={18} />
                  </span>
                  <span className="order-channel-copy">
                    <strong>LinkedIn</strong>
                    <small>in/mao-seavik · Copies text &amp; opens chat</small>
                  </span>
                  <ArrowUpRight size={17} className="order-channel-arrow" aria-hidden="true" />
                </a>
              </div>

              {activeChannel && (
                <p className="order-channel-notice" role="status">
                  <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                  {activeChannel === "telegram" && (
                    <span>
                      Opened Telegram (@{TELEGRAM_HANDLE}) with your order pre-filled — just press Send.
                    </span>
                  )}
                  {activeChannel === "email" && (
                    <span>
                      Opened your Email app with your order pre-filled to {EMAIL}.
                    </span>
                  )}
                  {activeChannel === "linkedin" && (
                    <span>
                      Order text copied to clipboard — press Paste (Ctrl+V / ⌘V) in your LinkedIn chat.
                    </span>
                  )}
                </p>
              )}

              <div className="order-msg-box">
                <div className="order-msg-head">
                  <span>AUTO-FILLED ORDER MESSAGE</span>
                  <button
                    type="button"
                    className="order-copy-btn"
                    onClick={handleCopyButton}
                  >
                    {copiedMessage ? (
                      <>
                        <Check size={13} aria-hidden="true" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} aria-hidden="true" /> Copy text
                      </>
                    )}
                  </button>
                </div>
                <pre className="order-msg-preview">{fullOrderMessage}</pre>
              </div>

              <div className="order-dispatch-actions">
                <button
                  type="button"
                  className="svc-btn secondary"
                  onClick={() => {
                    playSoftClick();
                    setStatus("idle");
                  }}
                >
                  <ArrowLeft size={15} aria-hidden="true" /> Edit order
                </button>
                <button
                  type="button"
                  className="svc-btn ink"
                  onClick={closeModal}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form className="order-form" onSubmit={handleSubmit} noValidate>
              <div className="order-field">
                <span className="order-label">Select product</span>
                <div className="order-service-pills" role="radiogroup" aria-label="Choose a service">
                  {SERVICES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={item.id === service.id}
                      className={`order-pill${item.id === service.id ? " is-active" : ""}`}
                      onClick={() => handleServiceChange(item.id)}
                    >
                      <span>{item.name}</span>
                      <span className="tabular-nums">${item.startingPrice}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="order-field">
                <span className="order-label">Optional add-ons</span>
                <div className="order-addons">
                  {service.addons.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        className={`order-addon${checked ? " is-checked" : ""}`}
                        onClick={() => toggleAddon(addon.id)}
                      >
                        <span className="order-check" aria-hidden="true">
                          {checked && <Check size={13} strokeWidth={2.6} />}
                        </span>
                        <span className="order-addon-text">{addon.label}</span>
                        <span className="order-addon-price tabular-nums">+${addon.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="order-estimate">
                <div>
                  <span className="order-est-label">Estimated starting total</span>
                  <small>Typical delivery: {service.timeline}</small>
                </div>
                <strong className="tabular-nums">From ${estimatedTotal}</strong>
              </div>

              <div className="order-grid">
                <label className="order-input-wrap">
                  <span>Your name</span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="e.g. Sokha Dara"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (status === "empty") setStatus("idle");
                    }}
                    required
                  />
                </label>
                <label className="order-input-wrap">
                  <span>Email address</span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "empty") setStatus("idle");
                    }}
                    required
                  />
                </label>
              </div>

              <label className="order-input-wrap">
                <span>Preferred timeline or Telegram handle (optional)</span>
                <input
                  type="text"
                  name="timeline"
                  placeholder="e.g. 2 weeks · @telegram"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                />
              </label>

              <label className="order-input-wrap">
                <span>Project details</span>
                <textarea
                  name="details"
                  rows={4}
                  placeholder={`Tell me about your ${(service?.name || "project").toLowerCase()} goals, features, or reference links...`}
                  value={details}
                  onChange={(e) => {
                    setDetails(e.target.value);
                    if (status === "empty") setStatus("idle");
                  }}
                  required
                />
              </label>

              {status === "empty" && (
                <p className="order-error" role="alert">
                  Please enter your name, email address, and brief project details.
                </p>
              )}
              {status === "error" && (
                <p className="order-error" role="alert">
                  Could not send automatically. Please use the direct Email button below.
                </p>
              )}

              <div className="order-submit-row">
                <button
                  type="submit"
                  className="svc-btn primary order-submit"
                  disabled={status === "pending"}
                >
                  {status === "pending" ? (
                    <>
                      <LoaderCircle size={17} className="spin" aria-hidden="true" /> Sending inquiry…
                    </>
                  ) : (
                    <>
                      <Send size={16} aria-hidden="true" /> Send order inquiry
                    </>
                  )}
                </button>
              </div>

              <div className="order-alt">
                <span>Or jump directly to:</span>
                <div className="order-alt-links">
                  <a
                    href={telegramHref}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => handlePlatformClick("telegram")}
                  >
                    <TelegramIcon size={14} /> Telegram
                  </a>
                  <a href={mailtoHref} onClick={() => handlePlatformClick("email")}>
                    <Mail size={14} aria-hidden="true" /> Email
                  </a>
                  <a
                    href={LINKEDIN}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => handlePlatformClick("linkedin")}
                  >
                    <Linkedin size={14} aria-hidden="true" /> LinkedIn
                  </a>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default function ServicesStore() {
  const containerRef = useRef(null);
  const motion = usePortfolioMotion(containerRef);
  const [activeOrder, setActiveOrder] = useState(null);
  const [cardAddons, setCardAddons] = useState({});
  const [soundOn, setSoundOn] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const motionActive = motion.enabled;

  useEffect(() => {
    setSoundOn(isSoundEnabled());
  }, []);

  function toggleSound() {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playSoftClick();
  }

  function toggleCardAddon(serviceId, addonId) {
    playTickClick();
    setCardAddons((prev) => {
      const current = prev[serviceId] || [];
      const next = current.includes(addonId)
        ? current.filter((item) => item !== addonId)
        : [...current, addonId];
      return { ...prev, [serviceId]: next };
    });
  }

  function openOrder(id) {
    playPreviewSound();
    setActiveOrder({ id, addons: cardAddons[id] || [] });
  }

  async function handleCopyEmail() {
    playSoftClick();
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div
      ref={containerRef}
      className="portfolio services-page"
      id="top"
      data-motion={motionActive ? "on" : "off"}
    >
      <EngineeringBackdrop motionEnabled={motionActive} />
      <a href="#catalog" className="skip-link">
        Skip to services
      </a>

      {/* Minimal Executive Utility Bar — pixel-matched to Portfolio .site-bar */}
      <header className="svc-bar">
        <div className="wrap svc-bar-inner">
          <div className="svc-bar-left">
            <Link
              href="/"
              className="brand"
              aria-label="Mao Seavik, back to portfolio home"
              onClick={() => playHomeSound()}
            >
              <Monogram />
            </Link>
            <span className="svc-bar-sep" aria-hidden="true" />
            <Link
              href="/"
              className="svc-back-link"
              aria-label="Back to portfolio"
              onClick={() => playSoftClick()}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span className="svc-back-full" aria-hidden="true">Back to portfolio</span>
              <span className="svc-back-short" aria-hidden="true">Back</span>
            </Link>
          </div>

          <div className="svc-bar-actions">
            <button
              type="button"
              className="icon-control"
              onClick={toggleSound}
              data-muted={!soundOn}
              title={soundOn ? "Mute UI sounds" : "Enable UI sounds"}
              aria-label={soundOn ? "Mute UI sounds" : "Enable UI sounds"}
              aria-pressed={soundOn}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            <ThemeToggle className="icon-control" />
            <button
              type="button"
              className="action ink svc-bar-cta"
              aria-label="Book a project"
              onClick={() => openOrder("website-ai")}
            >
              <span className="svc-cta-full" aria-hidden="true">Book a project</span>
              <span className="svc-cta-short" aria-hidden="true">Order</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="wrap svc-main">
        {/* Asymmetric Two-Column Executive Hero */}
        <section className="svc-hero" aria-labelledby="services-heading">
          <div className="svc-hero-copy">
            <div className="svc-eyebrow">
              <span className="svc-live-dot" aria-hidden="true" />
              <span>Accepting client projects · Phnom Penh &amp; Remote</span>
            </div>

            <ClaudeHeadingCombo
              as="h1"
              id="services-heading"
              text="Engineering & AI Services."
              variant="builder"
              className="svc-hero-title"
              enabled={motionActive && !activeOrder}
            />
            <p className="svc-lead">
              Production software engineered from scratch — standout personal portfolios and full-stack websites with 24/7 bilingual AI chatbots, delivered with 100% source ownership.
            </p>

            <div className="svc-hero-actions">
              <a
                href="#catalog"
                className="svc-btn primary"
                onClick={() => playSoftClick()}
              >
                Explore packages <ArrowDown size={16} aria-hidden="true" />
              </a>
              <button
                type="button"
                className="svc-btn secondary"
                onClick={() => openOrder("website-ai")}
              >
                Request custom quote <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Live 2D Clawd Studio Stage + Delivery Telemetry Card */}
          <aside className="svc-spec-card glass-panel" aria-label="Studio workflow and delivery standards">
            <ServicesStudioStage />
            <div className="svc-spec-head">
              <span>STUDIO STANDARDS</span>
              <span className="svc-spec-status">OPEN · ACCEPTING ORDERS</span>
            </div>
            <dl className="svc-spec-grid">
              {STUDIO_SPECS.map((spec) => (
                <div key={spec.label} className="svc-spec-item">
                  <dt>{spec.label}</dt>
                  <dd className="tabular-nums">{spec.metric}</dd>
                  <span>{spec.detail}</span>
                </div>
              ))}
            </dl>
          </aside>
        </section>

        {/* Product Catalog */}
        <section id="catalog" className="svc-catalog" aria-labelledby="catalog-heading">
          <div className="svc-catalog-head">
            <div>
              <span className="svc-kicker">01 / PACKAGES</span>
              <h2 id="catalog-heading">Available packages</h2>
              <p>Select optional add-ons below to preview your live estimate, then send via Telegram, Email, or LinkedIn.</p>
            </div>
          </div>

          {/* 2-Column Product Showcase Grid */}
          <div className="svc-grid">
            {SERVICES.map((service) => {
              const Icon = SERVICE_ICONS[service.icon] || Globe;
              const picked = cardAddons[service.id] || [];
              const extraCost = service.addons
                .filter((addon) => picked.includes(addon.id))
                .reduce((sum, addon) => sum + addon.price, 0);
              const liveTotal = service.startingPrice + extraCost;

              return (
                <article
                  key={service.id}
                  className={`svc-card glass-panel${service.featured ? " is-featured" : ""}`}
                >
                  {/* Small animated 2D pixel Clawd perched cleanly on the card's top border bar */}
                  <CardBarClawd
                    variant={service.id === "building-portfolio" ? "portfolio" : "chatbot"}
                  />

                  <div className="svc-card-top">
                    <div className="svc-card-icon" aria-hidden="true">
                      <Icon size={19} strokeWidth={1.75} />
                    </div>
                    <div className="svc-card-meta">
                      <span className="svc-card-kicker tabular-nums">
                        {service.index} · {service.category}
                      </span>
                    </div>
                    <span
                      className={`svc-card-badge${service.featured ? " is-accent" : ""}`}
                    >
                      {service.badge}
                    </span>
                  </div>

                  <div className="svc-card-head">
                    <h3>{service.name}</h3>
                    <p>{service.tagline}</p>
                  </div>

                  <div className="svc-price-row">
                    <div className="svc-price">
                      <span className="svc-price-prefix">
                        {picked.length > 0 ? "Est." : "From"}
                      </span>
                      <strong className="tabular-nums">${liveTotal}</strong>
                      <span className="svc-price-unit">USD</span>
                      {picked.length > 0 && (
                        <span className="svc-price-delta tabular-nums">
                          +${extraCost} add-ons
                        </span>
                      )}
                    </div>
                    <span className="svc-timeline">
                      <Clock3 size={13} aria-hidden="true" /> {service.timeline}
                    </span>
                  </div>

                  <p className="svc-ideal">
                    <strong>Best for:</strong> {service.idealFor}
                  </p>

                  <ul className="svc-deliverables" aria-label={`${service.name} deliverables`}>
                    {service.deliverables.map((item) => (
                      <li key={item}>
                        <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Interactive On-Card Optional Add-Ons */}
                  <div className="svc-card-addons">
                    <span className="svc-addons-label">
                      <SlidersHorizontal size={12} aria-hidden="true" />
                      Optional add-ons (tap to include)
                    </span>
                    <div className="svc-addon-chips" role="group" aria-label={`${service.name} optional add-ons`}>
                      {service.addons.map((addon) => {
                        const active = picked.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            className={`svc-addon-chip${active ? " is-selected" : ""}`}
                            aria-pressed={active}
                            onClick={() => toggleCardAddon(service.id, addon.id)}
                          >
                            <span className="svc-chip-icon" aria-hidden="true">
                              {active ? <Check size={12} strokeWidth={2.6} /> : <Plus size={12} strokeWidth={2.2} />}
                            </span>
                            <span className="svc-chip-label">{addon.label}</span>
                            <span className="svc-chip-price tabular-nums">+${addon.price}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="svc-card-foot-meta">
                    <ul className="svc-stack" aria-label="Core stack">
                      {service.stack.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="svc-card-actions">
                    <button
                      type="button"
                      className={`svc-btn ${service.featured ? "primary" : "ink"} svc-order-btn`}
                      onClick={() => openOrder(service.id)}
                    >
                      {picked.length > 0
                        ? `Configure & Order ($${liveTotal})`
                        : "Configure & Order"}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </button>
                    {service.sampleProject &&
                      (service.sampleProject.external ? (
                        <a
                          href={service.sampleProject.href}
                          target="_blank"
                          rel="noreferrer"
                          className="svc-sample-link"
                          onClick={() => playSoftClick()}
                        >
                          {service.sampleProject.label}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          href={service.sampleProject.href}
                          className="svc-sample-link"
                          onClick={() => playSoftClick()}
                        >
                          {service.sampleProject.label}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                      ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Side-by-Side Comparison Matrix */}
        <section className="svc-section" aria-labelledby="compare-title">
          <div className="svc-section-head">
            <span className="svc-kicker">02 / SPECIFICATION</span>
            <h2 id="compare-title">Compare packages</h2>
            <p>Quick breakdown of scope, turnaround, and included engineering standards.</p>
          </div>

          <div className="svc-compare glass-panel">
            <table>
              <thead>
                <tr>
                  <th scope="col">Capability</th>
                  {SERVICES.map((s) => (
                    <th key={s.id} scope="col">
                      <span>{s.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {row.values.map((val, idx) => (
                      <td key={SERVICES[idx].id} className={row.isMono ? "is-mono tabular-nums" : undefined}>
                        {val === true ? (
                          <Check size={16} strokeWidth={2.2} className="cmp-yes" aria-label="Included" />
                        ) : val === false ? (
                          <Minus size={15} className="cmp-no" aria-label="Not included" />
                        ) : (
                          <span>{val}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Engineering Delivery Process */}
        <section className="svc-section" aria-labelledby="process-title">
          <div className="svc-section-head">
            <span className="svc-kicker">03 / WORKFLOW</span>
            <h2 id="process-title">How we build together</h2>
            <p>Clear milestones, live staging previews, and clean production handover.</p>
          </div>
          <ol className="svc-process">
            {PROCESS_STEPS.map((item) => (
              <li key={item.step} className="svc-step glass-panel">
                <span className="svc-step-num tabular-nums">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section className="svc-section" aria-labelledby="faq-title">
          <div className="svc-section-head">
            <span className="svc-kicker">04 / FAQ</span>
            <h2 id="faq-title">Frequently asked questions</h2>
            <p>Straight answers on pricing, source code ownership, and bilingual Khmer + English AI chatbots.</p>
          </div>
          <div className="svc-faqs">
            {SERVICE_FAQS.map((faq, idx) => (
              <details
                key={faq.q}
                className="svc-faq glass-panel"
                open={idx === 0}
              >
                <summary
                  onClick={(event) => {
                    const isOpen = event.currentTarget.parentElement?.open;
                    if (isOpen) playCollapseSound();
                    else playExpandSound();
                  }}
                >
                  <span>{faq.q}</span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="svc-cta glass-panel" aria-labelledby="custom-cta-title">
          <div className="svc-cta-copy">
            <h2 id="custom-cta-title">Need a custom scope or extra integrations?</h2>
            <p>
              Combine a full-stack website, bilingual AI chatbot, Telegram automation, or KHQR payment verification into one clear delivery roadmap.
            </p>
          </div>
          <div className="svc-cta-actions">
            <button
              type="button"
              className="svc-btn primary"
              onClick={() => openOrder("website-ai")}
            >
              Request custom quote
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="svc-btn secondary"
              onClick={handleCopyEmail}
            >
              {copiedEmail ? (
                <>
                  <Check size={15} aria-hidden="true" /> Email copied
                </>
              ) : (
                <>
                  <Copy size={15} aria-hidden="true" /> {EMAIL}
                </>
              )}
            </button>
          </div>
        </section>
      </main>

      {/* Signature 2D Pixel Clawd Horizon + Grounded Footer */}
      <footer className="portfolio-end svc-end">
        <Riverside />
        <div className="footer-shore svc-footer">
          <div className="wrap svc-footer-inner">
            <div className="svc-footer-left">
              <Link href="/" className="brand" aria-label="Mao Seavik, home" onClick={() => playHomeSound()}>
                <Monogram />
              </Link>
              <span>© {new Date().getFullYear()} Mao Seavik</span>
            </div>
            <div className="svc-footer-links">
              <Link href="/" onClick={() => playSoftClick()}>Portfolio</Link>
              <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>Telegram</a>
              <a href={GITHUB} target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>GitHub</a>
              <a href={LINKEDIN} target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>LinkedIn</a>
              <a href={`mailto:${EMAIL}`} onClick={() => playSoftClick()}>Email</a>
            </div>
          </div>
        </div>
      </footer>

      {activeOrder && (
        <OrderModal
          initialServiceId={activeOrder.id}
          initialAddons={activeOrder.addons}
          onClose={() => setActiveOrder(null)}
        />
      )}
    </div>
  );
}
