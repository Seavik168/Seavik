import WorkHeader from "../../components/WorkHeader";
import TechnicalArchive from "../../components/TechnicalArchive";
import DigitalGallery from "../../components/DigitalGallery";
import WorkCTA from "../../components/WorkCTA";
import { PROJECTS } from "../../lib/projects";
import "../studio.css";

const technical = PROJECTS.filter((project) => !project.category.includes("Digital"));
const digital = PROJECTS.filter((project) => project.category.includes("Digital"));

export default function Work() {
  return (
    <div className="studio-archive group/layout relative isolate min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <WorkHeader />
      <main>
        <TechnicalArchive projects={technical} />
        <DigitalGallery projects={digital} />
        <WorkCTA />
      </main>
    </div>
  );
}
