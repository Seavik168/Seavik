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
    id: "website-ai",
    index: "02",
    name: "Website + AI chatbot",
    shortName: "Website + AI chatbot",
    tagline: "Let customers browse products, ask questions, and place orders around the clock.",
    category: "Full-Stack + Chatbot AI",
    badge: "Most popular",
    featured: true,
    startingPrice: 300,
    timeline: "1–3 weeks",
    idealFor: "Startups, local businesses, e-commerce shops & SaaS products",
    icon: "web-ai",
    deliverables: [
      "Next.js or React frontend with FastAPI or Laravel",
      "Khmer and English chatbot trained on your content",
      "User accounts, PostgreSQL or MySQL, and admin tools",
      "Automated orders, FAQs, and handoff to your team",
      "Cloud deployment, domain setup, and source code",
    ],
    stack: ["Next.js", "TypeScript", "FastAPI", "LangChain", "PostgreSQL"],
    addons: [
      { id: "khqr-payment", label: "KHQR payment verification", price: 75 },
      { id: "omnichannel", label: "Telegram Bot & Messenger chatbot sync", price: 75 },
      { id: "admin-analytics", label: "Custom admin & analytics dashboard", price: 65 },
      { id: "monthly-support", label: "1-month post-launch support & monitoring", price: 40 },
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
    q: "What does the starting price cover?",
    a: "The starting price covers the features listed in each package. Add-ons update your estimate immediately. We agree on a final price for any extra pages or integrations before work begins.",
  },
  {
    q: "Do I own 100% of the source code?",
    a: "Yes. At handover, you get the private GitHub repository, setup instructions, and full commercial ownership of the code.",
  },
  {
    q: "Can my site and chatbot support Khmer and English?",
    a: "Yes. The AI package includes a bilingual chatbot that can use your product information, PDFs, and FAQs. You can also add a language switcher to the portfolio package.",
  },
  {
    q: "How do payments and milestones work?",
    a: "You pay 50% to start and the remaining 50% when you approve the final delivery. I accept local KHQR payments and international bank transfers.",
  },
];
