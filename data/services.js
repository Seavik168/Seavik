/* ==========================================================================
   Services & Products Storefront Catalog
   Edit prices, timelines, deliverables, or add-ons here — updates /services
   and /products automatically.
   ========================================================================== */

export const SERVICES = [
  {
    id: "building-portfolio",
    index: "01",
    name: "Portfolio website",
    shortName: "Portfolio website",
    tagline: "Give recruiters and clients one place to explore your projects, experience, and résumé.",
    category: "Web & Brand",
    badge: "Fast delivery",
    featured: false,
    customPricing: false,
    startingPrice: 50,
    timeline: "3–5 days",
    idealFor: "Software engineers, students, freelancers & founders",
    icon: "portfolio",
    deliverables: [
      "Custom design for desktop, tablet, and mobile",
      "Light and dark themes",
      "Live GitHub activity and interactive project gallery",
      "Résumé viewer, contact form, and social links",
      "SEO metadata, Vercel deployment, and domain setup",
    ],
    stack: ["Next.js", "React", "CSS / Tailwind", "Vercel"],
    addons: [
      { id: "custom-svg-motion", label: "Custom SVG / interactive motion", price: 25 },
      { id: "domain-analytics", label: "Custom domain & analytics setup", price: 15 },
      { id: "multilingual", label: "Khmer + English bilingual toggle", price: 20 },
    ],
    sampleProject: { label: "View example", href: "/" },
  },
  {
    id: "fullstack-website",
    index: "02",
    name: "Full-Stack Website",
    shortName: "Full-Stack Website",
    tagline: "Build any kind of custom website — business sites, e-commerce stores, SaaS apps, dashboards, and AI platforms.",
    category: "Full-Stack Web & AI",
    badge: "All websites",
    featured: true,
    customPricing: true,
    startingPrice: null,
    timeline: "Based on scope",
    idealFor: "Startups, local businesses, e-commerce stores, SaaS teams & custom platforms",
    icon: "fullstack",
    deliverables: [
      "Any custom website: business, e-commerce, booking, SaaS, or portal",
      "Modern Next.js / React frontend with FastAPI or Laravel backend",
      "Database architecture, user authentication, and custom admin panel",
      "Optional AI chatbots (Khmer & English), KHQR payments & API integrations",
      "Cloud deployment, domain setup, and 100% source code ownership",
    ],
    stack: ["Next.js", "React", "TypeScript", "FastAPI", "Laravel", "PostgreSQL"],
    addons: [
      { id: "ai-chatbot", label: "Bilingual AI chatbot (Khmer & English)", price: null },
      { id: "khqr-payment", label: "KHQR payment verification", price: null },
      { id: "omnichannel", label: "Telegram Bot & Messenger integration", price: null },
      { id: "admin-analytics", label: "Custom admin & analytics dashboard", price: null },
    ],
    sampleProject: { label: "View projects", href: "/#work" },
  },
];

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Proposal",
    detail: "Share your goals and timeline. I’ll send a proposal with milestones within 24 hours.",
  },
  {
    step: "02",
    title: "Design",
    detail: "We review the layouts, data model, and API design before development starts.",
  },
  {
    step: "03",
    title: "Development",
    detail: "I share preview links so you can test each feature and give feedback as I build.",
  },
  {
    step: "04",
    title: "Launch",
    detail: "I deploy your site and hand over the GitHub repository and setup guide.",
  },
];

export const SERVICE_FAQS = [
  {
    q: "How does pricing work for Portfolio vs. Full-Stack websites?",
    a: "Portfolio websites start at $50 with optional add-ons that update your estimate immediately. Full-Stack websites are quoted based on your exact features and scope — contact me with your idea and I’ll send a fixed proposal within 24 hours.",
  },
  {
    q: "Do I own 100% of the source code?",
    a: "Yes. At handover, you get the private GitHub repository, setup instructions, and full commercial ownership of the code.",
  },
  {
    q: "What kinds of Full-Stack websites can you build?",
    a: "I build company websites, e-commerce stores, booking platforms, SaaS dashboards, Telegram Mini Apps, and AI-powered web apps — with optional Khmer and English support, KHQR payment verification, and custom chatbots.",
  },
  {
    q: "How do payments and milestones work?",
    a: "You pay 50% to start and the remaining 50% when you approve the final delivery. I accept local KHQR payments and international bank transfers.",
  },
];
