import ServicesStore from "../../components/ServicesStore";
import "../portfolio.css";
import "../services.css";

const description = "Explore Mao Seavik’s portfolio websites starting at $50 and custom full-stack web engineering for business sites, e-commerce, SaaS apps, and AI platforms.";

export const metadata = {
  title: "Services & Products",
  description,
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: "Services & Products — Mao Seavik",
    description,
    url: "https://www.seavik.site/services",
  },
};

export default function ServicesPage() {
  return <ServicesStore />;
}
