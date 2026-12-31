import Portfolio from "../components/Portfolio";
import "./portfolio.css";
import "./cover.css";
import "./motion.css";
import "./about.css";
import "./organizations.css";
import "./selected-projects.css";
import "./music/music.css";
import "./contact.css";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return <Portfolio />;
}
