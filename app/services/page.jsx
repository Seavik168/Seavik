import ServicesStore from "../../components/ServicesStore";
import "../backdrop.css";
import "../portfolio.css";
import "../hero-mascot.css";
import "../contact.css";
import "../services.css";

export const metadata = {
  title: "Services & Products — Mao Seavik",
  description:
    "Order custom Software Engineering & AI services: Building Portfolio and Build website + Chatbot AI by Mao Seavik.",
};

export default function ServicesPage() {
  return <ServicesStore />;
}
