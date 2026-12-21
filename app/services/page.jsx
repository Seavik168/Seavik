import ServicesStore from "../../components/ServicesStore";
import "../backdrop.css";
import "../portfolio.css";
import "../hero-mascot.css";
import "../contact.css";
import "../services.css";

export const metadata = {
  title: "Services & Products",
  description:
    "Order custom Software Engineering & AI services: Building Portfolio and Build website + Chatbot AI by Mao Seavik.",
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: "Services & Products — Mao Seavik",
    description:
      "Order custom Software Engineering & AI services: Building Portfolio and Build website + Chatbot AI by Mao Seavik.",
    url: "https://www.seavik.site/services",
  },
};

export default function ServicesPage() {
  return <ServicesStore />;
}
