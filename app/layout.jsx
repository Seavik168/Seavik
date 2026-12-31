import "./globals.css";
import "./glass.css";
import { Manrope, JetBrains_Mono, Poppins, Mrs_Saint_Delafield } from "next/font/google";
import { ThemeProvider } from "../components/ThemeProvider";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const signature = Mrs_Saint_Delafield({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-script",
  display: "swap",
});

const poppins = Poppins({
  weight: ["600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const SITE_URL = "https://www.seavik.site";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mao Seavik — Software Engineer",
    template: "%s — Mao Seavik",
  },
  description:
    "Portfolio of Mao Seavik (Seavik) — Software Engineer building scalable full-stack web applications, backend APIs, relational data systems, and AI-powered products.",
  keywords: [
    "Mao Seavik",
    "Seavik",
    "seavik.site",
    "Software Engineer",
    "Full-Stack Developer",
    "Cambodia Software Engineer",
    "FastAPI",
    "Laravel",
    "React",
    "Next.js",
    "AI Chatbot",
  ],
  authors: [{ name: "Mao Seavik", url: SITE_URL }],
  creator: "Mao Seavik",
  publisher: "Mao Seavik",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  icons: {
    icon: [
      { url: "/favicon-32x32.png?v=6", sizes: "32x32", type: "image/png" },
      { url: "/favicon-192x192.png?v=6", sizes: "192x192", type: "image/png" },
      { url: "/favicon.svg?v=6", type: "image/svg+xml" },
      { url: "/favicon.ico?v=6", sizes: "any" },
    ],
    shortcut: "/favicon.ico?v=6",
    apple: [
      { url: "/apple-touch-icon.png?v=6", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "Mao Seavik — Software Engineer",
    description:
      "Portfolio of Mao Seavik (Seavik) — Software Engineer building scalable full-stack web applications, backend APIs, and AI-powered systems.",
    url: SITE_URL,
    siteName: "Mao Seavik",
    locale: "en_US",
    images: [
      {
        url: "/images/about/profile.png",
        width: 600,
        height: 600,
        alt: "Mao Seavik — Software Engineer",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mao Seavik — Software Engineer",
    description:
      "Portfolio of Mao Seavik (Seavik) — Software Engineer building scalable full-stack web applications, backend APIs, and AI-powered systems.",
    images: ["/images/about/profile.png"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Mao Seavik",
      alternateName: ["seavik.site", "Seavik", "Mao Seavik Portfolio"],
      description:
        "Portfolio and software engineering services of Mao Seavik — full-stack web applications, backend APIs, and AI-powered systems.",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Mao Seavik",
      alternateName: "Seavik",
      url: SITE_URL,
      image: `${SITE_URL}/images/about/seavik-portrait-datejust.webp`,
      jobTitle: "Software Engineer",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Phnom Penh",
        addressCountry: "KH",
      },
      sameAs: [
        "https://github.com/Seavik168",
        "https://www.linkedin.com/in/mao-seavik",
        "https://huggingface.co/Maoseavik",
        "https://t.me/Error404_ik",
      ],
      knowsAbout: [
        "Software Engineering",
        "Full-Stack Web Development",
        "Backend APIs",
        "FastAPI",
        "Laravel",
        "React",
        "Next.js",
        "PostgreSQL",
        "PyTorch",
        "LangChain",
        "Applied AI",
      ],
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${poppins.variable} ${signature.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="theme-color" content="#08090b" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');var d=t!=='light';if(d){document.documentElement.classList.add('dark');var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','#08090b');}else{document.documentElement.classList.remove('dark');var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','#f7f8fa');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
