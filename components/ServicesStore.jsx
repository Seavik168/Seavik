"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  Code2,
  Columns2,
  Copy,
  Globe,
  Layers,
  LayoutTemplate,
  Linkedin,
  Mail,
  Minus,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import mark from "../lib/seavik-mark.json";
import SiteMenu, { Preferences } from "./SiteMenu";
import usePortfolioMotion from "./usePortfolioMotion";
import {
  PROCESS_STEPS,
  SERVICE_FAQS,
  SERVICES,
} from "../data/services";
import {
  playCollapseSound,
  playConfirmation,
  playExpandSound,
  playHomeSound,
  playPreviewSound,
  playSoftClick,
  playTickClick,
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
  fullstack: Layers,
};

const STUDIO_SPECS = [
  {
    icon: Clock3,
    metric: "24h",
    label: "Proposal time",
    detail: "Fixed scope, timeline & milestones",
  },
  {
    icon: Code2,
    metric: "100%",
    label: "Code ownership",
    detail: "Private GitHub repository at handover",
  },
  {
    icon: ShieldCheck,
    metric: "50/50",
    label: "Payment split",
    detail: "KHQR or bank transfer on approval",
  },
];

const COMPARISON_ROWS = [
  {
    label: "Pricing",
    values: SERVICES.map((s) => (s.customPricing ? "Contact" : `From $${s.startingPrice}`)),
    isMono: true,
  },
  {
    label: "Typical delivery",
    values: SERVICES.map((s) => s.timeline),
    isMono: true,
  },
  {
    label: "Responsive design, light and dark themes",
    values: [true, true],
  },
  {
    label: "Any custom site (business, e-commerce, SaaS)",
    values: [false, true],
  },
  {
    label: "Backend API, database & admin panel",
    values: [false, true],
  },
  {
    label: "Optional AI chatbot, KHQR & integrations",
    values: [false, true],
  },
  {
    label: "Full source code ownership",
    values: [true, true],
  },
  {
    label: "Deployment and domain setup",
    values: [true, true],
  },
];

function Monogram() {
  return (
    <svg viewBox={mark.viewBox} fill="currentColor" aria-hidden="true">
      <path d={mark.s} />
      <path d={mark.k} fill="var(--accent)" />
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

const NO_ADDONS = [];

function toggleOption(selections, serviceId, optionId) {
  const selected = selections[serviceId] || NO_ADDONS;
  return {
    ...selections,
    [serviceId]: selected.includes(optionId)
      ? selected.filter(id => id !== optionId)
      : [...selected, optionId],
  };
}

function estimate(service, selected) {
  const addons = service.addons.filter(addon => selected.includes(addon.id));
  if (service.customPricing) {
    return { addons, extraCost: 0, total: null };
  }
  const extraCost = addons.reduce((sum, addon) => sum + (addon.price || 0), 0);
  return { addons, extraCost, total: service.startingPrice + extraCost };
}

function AddonOptions({ service, selected, onToggle }) {
  return (
    <div className="svc-options" role="group" aria-label={service.name + (service.customPricing ? " features" : " add-ons")}>
      {service.addons.map(addon => {
        const checked = selected.includes(addon.id);
        return (
          <label key={addon.id} className="svc-option">
            <input type="checkbox" checked={checked} onChange={() => onToggle(addon.id)} />
            <span>{addon.label}</span>
            {typeof addon.price === "number" && (
              <span className="tabular-nums">+${addon.price}</span>
            )}
          </label>
        );
      })}
    </div>
  );
}

function PackageCard({ service, picked, onToggle, onOrder }) {
  const Icon = SERVICE_ICONS[service.icon] || Globe;
  const { extraCost, total } = estimate(service, picked);
  const sample = service.sampleProject;
  const isCustom = service.customPricing;

  return (
    <article className={`svc-card glass-panel${service.featured ? " is-featured" : ""}`} aria-labelledby={service.id}>
      <div className="svc-card-top">
        <span className="svc-card-icon" aria-hidden="true">
          <Icon size={24} strokeWidth={1.8} />
        </span>
        <h3 id={service.id}>{service.name}</h3>
        <span className="svc-card-badge">{service.badge}</span>
      </div>
      <div className="svc-price-row">
        {isCustom ? (
          <div className="svc-price is-custom">
            <span>Pricing</span>
            <strong className="is-quote">Contact for quote</strong>
          </div>
        ) : (
          <div className="svc-price" aria-live="polite" aria-atomic="true">
            {picked.length ? "Estimate" : "From"}
            <strong className="tabular-nums">${total}</strong>
            <span>USD</span>
          </div>
        )}
        <span className="svc-timeline"><Clock3 size={15} aria-hidden="true" /> {service.timeline}</span>
      </div>

      <p className="svc-tagline">{service.tagline}</p>
      <ul className="svc-deliverables" aria-label={service.name + " includes"}>
        {service.deliverables.map(item => (
          <li key={item}><Check size={16} strokeWidth={2.4} aria-hidden="true" /> {item}</li>
        ))}
      </ul>
      <p className="svc-stack">{service.stack.join(" · ")}</p>

      <details className="svc-extras">
        <summary onClick={event => {
          if (event.currentTarget.parentElement.open) playCollapseSound();
          else playExpandSound();
        }}>
          <SlidersHorizontal size={16} aria-hidden="true" /> {isCustom ? "Optional features" : "Optional add-ons"}
          {picked.length > 0 && (
            <span className="svc-added">
              {isCustom ? `${picked.length} selected` : `+$${extraCost}`}
            </span>
          )}
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <AddonOptions service={service} selected={picked} onToggle={onToggle} />
      </details>
      <div className="svc-card-actions">
        <button type="button" className={`svc-btn ${service.featured ? "primary" : "ink"}`}
          aria-haspopup="dialog" onClick={onOrder}>
          {isCustom ? (
            <>Contact to build{picked.length > 0 && ` · ${picked.length} selected`}</>
          ) : (
            <>Configure &amp; order{picked.length > 0 && ` · $${total}`}</>
          )} <ArrowUpRight size={16} aria-hidden="true" />
        </button>
        {sample && (
          <Link href={sample.href} target={sample.external ? "_blank" : undefined}
            rel={sample.external ? "noreferrer" : undefined}
            className="svc-sample-link" onClick={() => playSoftClick()}>
            {sample.label} <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}

function OrderModal({ initialServiceId, selections, onToggle, onClose }) {
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);
  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const detailsInputRef = useRef(null);
  const [serviceId, setServiceId] = useState(initialServiceId || SERVICES[0].id);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [timeline, setTimeline] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState("idle");
  const [activeChannel, setActiveChannel] = useState(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [linkedInCopied, setLinkedInCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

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

  const selectedAddons = selections[serviceId] || NO_ADDONS;
  const { addons: chosenAddons, total: estimatedTotal } = useMemo(
    () => estimate(service, selectedAddons), [service, selectedAddons]
  );
  const isCustom = service.customPricing;
  const addonWord = isCustom ? "feature" : "add-on";
  const addonNote = chosenAddons.length === 0
    ? (isCustom ? "Custom scope" : "Base package")
    : chosenAddons.length === 1 ? `1 ${addonWord}` : `${chosenAddons.length} ${addonWord}s`;
  const summaryMeta = `${addonNote} · ${service.timeline}`;

  const fullOrderMessage = useMemo(() => {
    const chosen = chosenAddons.map(a => (typeof a.price === "number" ? `${a.label} (+$${a.price})` : a.label));
    return [
      "Hi Mao Seavik,",
      "",
      isCustom ? "I would like to discuss building a full-stack website:" : "I would like to order a project:",
      isCustom
        ? `• Package: ${service.name} (Custom quote)`
        : `• Package: ${service.name} ($${service.startingPrice})`,
      `• ${isCustom ? "Requested features" : "Add-ons"}: ${chosen.length > 0 ? chosen.join(", ") : "None"}`,
      isCustom
        ? `• Pricing: Custom quote (${service.timeline})`
        : `• Estimated Total: ~$${estimatedTotal} USD (${service.timeline})`,
      name.trim() ? `• Name: ${name.trim()}` : null,
      email.trim() ? `• Email: ${email.trim()}` : null,
      timeline.trim() ? `• Timeline / Contact: ${timeline.trim()}` : null,
      details.trim() ? `\nProject Details:\n${details.trim()}` : null,
    ]
      .filter((line) => line !== null)
      .join("\n");
  }, [service, isCustom, chosenAddons, estimatedTotal, name, email, timeline, details]);

  const telegramHref = useMemo(
    () => `${TELEGRAM_URL}?text=${encodeURIComponent(fullOrderMessage)}`,
    [fullOrderMessage]
  );

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      isCustom
        ? `Project Inquiry: ${service.name}`
        : `Order Inquiry: ${service.name} (~$${estimatedTotal} USD)`
    );
    return `mailto:${EMAIL}?subject=${subject}&body=${encodeURIComponent(fullOrderMessage)}`;
  }, [service.name, isCustom, estimatedTotal, fullOrderMessage]);

  function handleServiceChange(nextId) {
    playTickClick();
    setServiceId(nextId);
    if (status !== "idle") setStatus("idle");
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
    setCopyFailed(!ok);
    if (!ok) setShowPreview(true);
    if (ok) {
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2200);
    }
  }

  async function handlePlatformClick(channel) {
    playConfirmation();
    setActiveChannel(channel);
    if (channel === "linkedin") {
      const copied = await copyOrderText();
      setLinkedInCopied(copied);
      if (!copied) setShowPreview(true);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    playSoftClick();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedDetails = details.trim();

    if (!trimmedName || !trimmedEmail || !trimmedDetails) {
      setStatus("empty");
      if (!trimmedName) nameInputRef.current?.focus();
      else if (!trimmedEmail) emailInputRef.current?.focus();
      else detailsInputRef.current?.focus();
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus("invalid_email");
      emailInputRef.current?.focus();
      return;
    }

    setActiveChannel(null);
    setCopyFailed(false);
    setCopiedMessage(false);
    setShowPreview(false);
    setStatus("submitted");
    playConfirmation();
    bodyRef.current?.scrollTo({ top: 0 });

    // Log inquiry in the background so platform selection opens immediately
    fetch(FORM_URL, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      body: JSON.stringify({
        name: trimmedName,
        email: trimmedEmail,
        message: `[PRODUCT ORDER INQUIRY]\n${fullOrderMessage}`,
      }),
    }).catch(() => {
      // Background logging is best-effort; direct platform buttons always work
    });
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
          <div className="order-head-main">
            <ol className="order-steps" aria-label="Order progress">
              <li className={`order-step${status === "submitted" ? " is-done" : " is-active"}`}>
                {status === "submitted" ? (
                  <button
                    type="button"
                    className="order-step-btn"
                    onClick={() => {
                      playSoftClick();
                      setStatus("idle");
                      bodyRef.current?.scrollTo({ top: 0 });
                    }}
                  >
                    <span className="order-step-dot" aria-hidden="true">
                      <Check size={11} strokeWidth={2.8} />
                    </span>
                    <span>Details</span>
                  </button>
                ) : (
                  <span className="order-step-label">
                    <span className="order-step-dot tabular-nums" aria-hidden="true">1</span>
                    <span>Details</span>
                  </span>
                )}
              </li>
              <li className="order-step-sep" aria-hidden="true" />
              <li className={`order-step${status === "submitted" ? " is-active" : ""}`}>
                <span className="order-step-label">
                  <span className="order-step-dot tabular-nums" aria-hidden="true">2</span>
                  <span>Contact</span>
                </span>
              </li>
            </ol>
            <h2 id="order-modal-title">
              {status === "submitted" ? "Choose a platform" : "Project inquiry"}
            </h2>
          </div>
          <button
            type="button"
            className="order-close"
            onClick={closeModal}
            aria-label="Close order dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div ref={bodyRef} className="order-body">
          {status === "submitted" ? (
            <div className="order-dispatch" role="status">
              <div className="order-summary-card">
                <div className="order-summary-info">
                  <span className="order-summary-badge">
                    <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                    Order ready
                  </span>
                  <strong>{service.name}</strong>
                  <small>{summaryMeta}</small>
                </div>
                <div className="order-summary-total">
                  {isCustom ? (
                    <>
                      <strong>Custom</strong>
                      <span>Quote on contact</span>
                    </>
                  ) : (
                    <>
                      <strong className="tabular-nums">${estimatedTotal}</strong>
                      <span>USD est.</span>
                    </>
                  )}
                </div>
              </div>

              <div className="order-dispatch-intro">
                <p>
                  Open a draft in Telegram or email, or copy your message for LinkedIn.
                </p>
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
                    <span className="order-channel-title">
                      <strong>Telegram</strong>
                      <span className="order-channel-tag">Fastest</span>
                    </span>
                    <small>Direct chat · @{TELEGRAM_HANDLE}</small>
                  </span>
                  <span className="order-channel-cta" aria-hidden="true">
                    <span>Open</span>
                    <ArrowUpRight size={14} />
                  </span>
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
                    <span className="order-channel-title">
                      <strong>Email</strong>
                    </span>
                    <small>{EMAIL}</small>
                  </span>
                  <span className="order-channel-cta" aria-hidden="true">
                    <span>Open</span>
                    <ArrowUpRight size={14} />
                  </span>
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
                    <span className="order-channel-title">
                      <strong>LinkedIn</strong>
                    </span>
                    <small>in/mao-seavik · Copies message</small>
                  </span>
                  <span className="order-channel-cta" aria-hidden="true">
                    <span>Open</span>
                    <ArrowUpRight size={14} />
                  </span>
                </a>
              </div>

              {activeChannel && (
                <p className="order-channel-notice" role="status">
                  <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                  {activeChannel === "telegram" && (
                    <span>
                      Opening Telegram (@{TELEGRAM_HANDLE}) with your order pre-filled.
                    </span>
                  )}
                  {activeChannel === "email" && (
                    <span>
                      Opening your email app addressed to {EMAIL}.
                    </span>
                  )}
                  {activeChannel === "linkedin" && (
                    <span>
                      {linkedInCopied ? "Message copied. Paste it into LinkedIn chat." : "Copy your message below and paste it into LinkedIn chat."}
                    </span>
                  )}
                </p>
              )}

              <div className={`order-msg-box${showPreview ? " is-open" : ""}`}>
                <div className="order-msg-head">
                  <button
                    type="button"
                    className="order-msg-toggle"
                    aria-expanded={showPreview}
                    onClick={() => {
                      if (showPreview) playCollapseSound();
                      else playExpandSound();
                      setShowPreview((v) => !v);
                    }}
                  >
                    <span>Message preview</span>
                    <ChevronDown size={14} className="order-msg-chevron" aria-hidden="true" />
                  </button>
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
                        <Copy size={13} aria-hidden="true" /> Copy
                      </>
                    )}
                  </button>
                </div>
                {copyFailed && <p role="status" className="order-error">Select the message below to copy it manually.</p>}
                {showPreview && (
                  <pre className="order-msg-preview">{fullOrderMessage}</pre>
                )}
              </div>

              <div className="order-dispatch-actions">
                <button
                  type="button"
                  className="order-foot-btn"
                  onClick={() => {
                    playSoftClick();
                    setStatus("idle");
                    bodyRef.current?.scrollTo({ top: 0 });
                  }}
                >
                  <ArrowLeft size={15} aria-hidden="true" /> Edit details
                </button>
                <button
                  type="button"
                  className="order-foot-btn is-done"
                  onClick={closeModal}
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form id="service-inquiry" className="order-form" onSubmit={handleSubmit} noValidate>
              <fieldset className="order-field">
                <legend className="order-label">Choose a package</legend>
                <div className="order-service-pills">
                  {SERVICES.map(item => (
                    <label key={item.id} className="order-pill">
                      <input type="radio" name="package" value={item.id}
                        checked={item.id === service.id} onChange={() => handleServiceChange(item.id)} />
                      <span>{item.name}</span>
                      <span className="tabular-nums">
                        {item.customPricing ? "Contact" : `$${item.startingPrice}`}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="order-field">
                <span className="order-label">{isCustom ? "Optional features" : "Optional add-ons"}</span>
                <AddonOptions service={service} selected={selectedAddons} onToggle={id => onToggle(serviceId, id)} />
              </div>

              <div className="order-grid">
                <label className="order-input-wrap">
                  <span>Your name</span>
                  <input
                    ref={nameInputRef}
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="e.g. Sokha Dara"
                    value={name}
                    aria-invalid={status === "empty" && !name.trim() ? "true" : undefined}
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
                    ref={emailInputRef}
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    aria-invalid={
                      (status === "empty" && !email.trim()) || status === "invalid_email"
                        ? "true"
                        : undefined
                    }
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "empty" || status === "invalid_email") setStatus("idle");
                    }}
                    required
                  />
                </label>
              </div>

              <label className="order-input-wrap">
                <span>Timeline or Telegram handle (optional)</span>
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
                  ref={detailsInputRef}
                  name="details"
                  rows={4}
                  placeholder="What would you like to build? Include any features or examples you have in mind."
                  value={details}
                  aria-invalid={status === "empty" && !details.trim() ? "true" : undefined}
                  onChange={(e) => {
                    setDetails(e.target.value);
                    if (status === "empty") setStatus("idle");
                  }}
                  required
                />
              </label>
            </form>
          )}
        </div>
        {status !== "submitted" && (
          <div className="order-footer">
            {status === "empty" && (
              <p className="order-error" role="alert">Enter your name, email, and project details.</p>
            )}
            {status === "invalid_email" && (
              <p className="order-error" role="alert">Please enter a valid email address.</p>
            )}
            <div className="order-estimate">
              <div>
                <span className="order-est-label">{isCustom ? "Pricing" : "Estimated total"}</span>
                <strong className="tabular-nums" aria-live="polite">
                  {isCustom ? "Custom quote" : `$${estimatedTotal} USD`}
                </strong>
                <small>{isCustom ? "Quoted after review" : `Delivery in ${service.timeline}`}</small>
              </div>
              <button type="submit" form="service-inquiry" className="svc-btn primary order-submit">
                {isCustom ? "Contact to build" : "Send inquiry"} <Send size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}

export default function ServicesStore() {
  const containerRef = useRef(null);
  const { enabled: motionActive } = usePortfolioMotion(containerRef);
  const [activeOrder, setActiveOrder] = useState(null);
  const [selections, setSelections] = useState({});
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [emailCopyFailed, setEmailCopyFailed] = useState(false);

  function toggleAddon(serviceId, addonId) {
    playTickClick();
    setSelections(prev => toggleOption(prev, serviceId, addonId));
  }

  function openOrder(id) {
    playPreviewSound();
    setActiveOrder(id);
  }

  async function handleCopyEmail() {
    playSoftClick();
    try {
      await navigator.clipboard.writeText(EMAIL);
      setEmailCopyFailed(false);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setEmailCopyFailed(true);
    }
  }

  return (
    <div
      ref={containerRef}
      className="portfolio services-page"
      id="top"
      data-motion={motionActive ? "on" : "off"}
    >
      <a href="#catalog" className="skip-link">
        Skip to services
      </a>

      <SiteMenu onBook={() => openOrder("fullstack-website")} />

      <main className="wrap svc-main">
        <section className="svc-hero" aria-labelledby="services-heading">
          <div className="svc-hero-copy">
            <div className="svc-eyebrow">
              <span className="svc-live-dot" aria-hidden="true" />
              <span>Available for projects · Phnom Penh &amp; remote</span>
            </div>

            <h1 className="svc-hero-title" id="services-heading">Web &amp; Full-Stack services<span>.</span></h1>
            <p className="svc-lead">
              Personal portfolios starting at $50, plus custom full-stack engineering for any website — business sites, e-commerce, SaaS apps, and AI platforms.
            </p>

            <div className="svc-hero-actions">
              <a
                href="#catalog"
                className="svc-btn primary"
                onClick={() => playSoftClick()}
              >
                View packages <ArrowDown size={16} aria-hidden="true" />
              </a>
              <button
                type="button"
                className="svc-btn secondary"
                aria-haspopup="dialog"
                onClick={() => openOrder("fullstack-website")}
              >
                Contact to build <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside className="svc-guarantees" aria-label="Project terms">
            <dl className="svc-spec-list">
              {STUDIO_SPECS.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div key={spec.label} className="svc-spec-row">
                    <span className="svc-spec-icon" aria-hidden="true">
                      <Icon size={17} strokeWidth={1.85} />
                    </span>
                    <div className="svc-spec-copy">
                      <dt>{spec.label}</dt>
                      <span className="svc-spec-detail">{spec.detail}</span>
                    </div>
                    <dd className="tabular-nums">{spec.metric}</dd>
                  </div>
                );
              })}
            </dl>
          </aside>
        </section>

        <section id="catalog" className="svc-catalog" aria-labelledby="catalog-heading">
          <div className="svc-section-head">
            <h2 id="catalog-heading">Service packages</h2>
            <a className="svc-compare-link" href="#compare" onClick={() => playSoftClick()}>
              <Columns2 size={16} aria-hidden="true" /> Compare<span> packages</span>
            </a>
          </div>
          <div className="svc-grid">
            {SERVICES.map(service => (
              <PackageCard key={service.id} service={service} picked={selections[service.id] || NO_ADDONS}
                onToggle={addonId => toggleAddon(service.id, addonId)}
                onOrder={() => openOrder(service.id)} />
            ))}
          </div>
        </section>

        <section id="compare" className="svc-section" aria-labelledby="compare-title">
          <div className="svc-section-head">
            <h2 id="compare-title">Compare packages</h2>
            <a className="svc-compare-link" href="#catalog" onClick={() => playSoftClick()}>
              Back to packages <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="svc-compare glass-panel">
            <table aria-labelledby="compare-title">
              <thead>
                <tr>
                  <th scope="col">Included</th>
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
        <section id="process" className="svc-section" aria-labelledby="process-title">
          <div className="svc-section-head">
            <h2 id="process-title">How we build together</h2>
          </div>
          <ol className="svc-process">
            {PROCESS_STEPS.map((item) => (
              <li key={item.step} className="svc-step">
                <span className="svc-step-num tabular-nums">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section id="faq" className="svc-section" aria-labelledby="faq-title">
          <div className="svc-section-head">
            <h2 id="faq-title">Frequently asked questions</h2>
          </div>
          <div className="svc-faqs">
            {SERVICE_FAQS.map((faq, idx) => (
              <details
                key={faq.q}
                className="svc-faq"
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
            <h2 id="custom-cta-title">Have a different project in mind?</h2>
            <p>
              Tell me what you need, from Telegram automation to KHQR payment verification.
            </p>
            {emailCopyFailed && <p role="status">Copy this address manually <strong>{EMAIL}</strong></p>}
          </div>
          <div className="svc-cta-actions">
            <button
              type="button"
              className="svc-btn primary"
              aria-haspopup="dialog"
              onClick={() => openOrder("fullstack-website")}
            >
              Contact to build
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="svc-btn secondary"
              onClick={handleCopyEmail}
              aria-label={copiedEmail ? "Email copied" : "Copy " + EMAIL}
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

      <footer className="portfolio-end svc-end">
        <div className="footer-shore svc-footer">
          <div className="wrap svc-footer-inner">
            <div className="svc-footer-left">
              <Link href="/" className="brand" aria-label="Mao Seavik, home" onClick={() => playHomeSound()}>
                <Monogram />
              </Link>
              <span>© {new Date().getFullYear()} Mao Seavik</span>
            </div>
            <Preferences />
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
          initialServiceId={activeOrder}
          selections={selections}
          onToggle={toggleAddon}
          onClose={() => setActiveOrder(null)}
        />
      )}
    </div>
  );
}
