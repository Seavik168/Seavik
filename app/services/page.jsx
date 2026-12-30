import ServicesStore from "../../components/ServicesStore";
import "../backdrop.css";
import "../portfolio.css";
import "../hero-mascot.css";
import "../contact.css";
import "../services.css";

const description = "Compare Mao Seavik’s portfolio websites and business sites with Khmer and English AI chatbots. Choose add-ons and request a quote.";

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
