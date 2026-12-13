import WorkHeader from "../../components/WorkHeader";
import TechnicalArchive from "../../components/TechnicalArchive";
import DigitalGallery from "../../components/DigitalGallery";
import WorkCTA from "../../components/WorkCTA";
import EngineeringBackdrop from "../../components/EngineeringBackdrop";
import { PROJECTS } from "../../lib/projects";
import "../backdrop.css";
import "../studio.css";

const technical = PROJECTS.filter((project) => !project.category.includes("Digital"));
const digital = PROJECTS.filter((project) => project.category.includes("Digital"));

export default function Work() {
  return (
    <div className="studio-archive group/layout relative isolate min-h-screen text-[var(--foreground)]">
      <EngineeringBackdrop motionEnabled />
      <WorkHeader />
      <main>
        <TechnicalArchive projects={technical} />
        <DigitalGallery projects={digital} />
        <WorkCTA />
      </main>
    </div>
  );
}
