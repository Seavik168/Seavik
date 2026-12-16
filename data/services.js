/* ==========================================================================
   Services & Products Storefront Catalog
   Edit prices, timelines, deliverables, or add-ons here — updates /services
   and /products automatically.
   ========================================================================== */

export const SERVICES = [
  {
    id: "building-portfolio",
    index: "01",
    name: "Building Portfolio",
    shortName: "Portfolio website",
    tagline: "Personal developer, designer, or executive portfolio engineered to stand out.",
    category: "Web & Brand",
    badge: "Fast Delivery",
    featured: false,
    startingPrice: 50,
    timeline: "3–5 days",
    idealFor: "Software engineers, students, freelancers & founders",
    icon: "portfolio",
    deliverables: [
      "Custom responsive Next.js / React design (mobile, tablet & desktop)",
      "Pure dark & light mode theme with polished typography",
      "Live GitHub contribution graph & interactive project showcase",
      "Direct résumé / CV viewer, contact form & social links",
      "SEO metadata, fast Vercel deployment & custom domain setup",
    ],
    stack: ["Next.js", "React", "CSS / Tailwind", "Vercel"],
    addons: [
      { id: "custom-svg-motion", label: "Custom SVG / interactive motion", price: 25 },
      { id: "domain-analytics", label: "Custom domain & analytics setup", price: 15 },
      { id: "multilingual", label: "Khmer + English bilingual toggle", price: 20 },
    ],
    sampleProject: { label: "See live example", href: "/" },
  },
  {
    id: "website-ai",
    index: "02",
    name: "Build website + Chatbot AI",
    shortName: "Website + AI chatbot",
    tagline: "Full-stack websites and business platforms paired with a 24/7 bilingual AI chatbot.",
    category: "Full-Stack + Chatbot AI",
    badge: "Most Popular",
    featured: true,
    startingPrice: 300,
    timeline: "1–3 weeks",
    idealFor: "Startups, local businesses, e-commerce shops & SaaS products",
    icon: "web-ai",
    deliverables: [
      "Full-stack web application (Next.js / React frontend + FastAPI or Laravel API)",
      "24/7 bilingual Khmer & English AI chatbot trained on your products, PDFs & FAQs",
      "PostgreSQL or MySQL database schema with authentication & admin dashboard",
      "Automated order capture, FAQ routing & smooth human staff handoff",
      "Production cloud deployment, custom domain & 100% source code ownership",
    ],
    stack: ["Next.js", "TypeScript", "FastAPI", "LangChain", "PostgreSQL"],
    addons: [
      { id: "khqr-payment", label: "KHQR payment verification", price: 75 },
      { id: "omnichannel", label: "Telegram Bot & Messenger chatbot sync", price: 75 },
      { id: "admin-analytics", label: "Custom admin & analytics dashboard", price: 65 },
      { id: "monthly-support", label: "1-month post-launch support & monitoring", price: 40 },
    ],
    sampleProject: { label: "View ChhlatAI project", href: "/#work" },
  },
];

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Scope & Proposal",
    detail: "Share your goals, timeline, and features. Within 24 hours you receive a fixed plan and clear milestones.",
  },
  {
    step: "02",
    title: "Architecture & UI",
    detail: "Clean data schema, API contracts, and responsive interface mockups reviewed before heavy coding starts.",
  },
  {
    step: "03",
    title: "Build & Integrate",
    detail: "Iterative engineering with live preview links so you can test every page, feature, and AI chatbot flow.",
  },
  {
    step: "04",
    title: "Launch & Handover",
    detail: "Production deployment on Vercel or cloud hosting, full GitHub source ownership, and walkthrough docs.",
  },
];

export const SERVICE_FAQS = [
  {
    q: "How do starting prices work?",
    a: "Each starting price covers the core deliverables listed on the card. Final pricing depends on extra pages and custom integrations (such as KHQR payment verification or Telegram/Messenger chatbot sync) — always agreed upfront before work begins.",
  },
  {
    q: "Do I own 100% of the source code?",
    a: "Yes. Upon completion you receive the full private GitHub repository and setup documentation with full commercial ownership.",
  },
  {
    q: "Can my website and AI chatbot support both Khmer and English?",
    a: "Yes. I build bilingual Khmer + English interfaces, prompts, and RAG knowledge bases tested on real Cambodian business workflows.",
  },
  {
    q: "How do payments and milestones work?",
    a: "Projects follow a simple milestone structure (50% to start, 50% on final delivery and approval). Local KHQR and international transfer options are available.",
  },
];
