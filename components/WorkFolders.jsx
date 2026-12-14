import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "../lib/projects";
import { CERTIFICATES } from "../data/certificates";

export const awards = PROJECTS.flatMap(project =>
  project.awards.map(title => ({ ...project, awardTitle: title }))
);

const folders = [
  { name: "Projects", items: PROJECTS },
  { name: "Certificates", items: CERTIFICATES },
  { name: "Awards", items: awards },
];

// Mirror the two branches around the middle folder.
function FolderCircuit() {
  return (
    <svg className="folder-circuit" viewBox="0 0 1140 354" preserveAspectRatio="none" fill="none" aria-hidden="true">
      {[false, true].map(mirror => (
        <g key={String(mirror)} transform={mirror ? "translate(1140 354) rotate(180)" : undefined}>
          <path d="M6 136H35L64 165H152M27 217H51L82 186H144M283 181H376L404 153H520M308 201H380L408 173H479" />
          <path d="M389 62V108L360 137H305M334 244H374L406 276V302" />
          <g className="circuit-ports">
            <circle cx="6" cy="136" r="4" />
            <circle cx="27" cy="217" r="3" />
            <circle cx="389" cy="62" r="4" />
            <circle cx="406" cy="302" r="3" />
          </g>
          <path className="circuit-current" pathLength="100" d="M6 136H35L64 165H152" />
          <path className="circuit-current" pathLength="100" d="M283 181H376L404 153H520" />
        </g>
      ))}
    </svg>
  );
}

// Connect the main folder to the two smaller pockets on phones.
function CompactCircuit() {
  const branch = "M156 156V196L127 225H90V282";
  return (
    <svg className="folder-circuit compact-circuit" viewBox="0 0 340 380" preserveAspectRatio="none" fill="none" aria-hidden="true">
      {[false, true].map(mirror => (
        <g key={String(mirror)} transform={mirror ? "translate(340 0) scale(-1 1)" : undefined}>
          <path d={branch} />
          <path d="M39 53V95L64 120H99M10 159H42L72 129H102M59 198H110L130 178V154" />
          <g className="circuit-ports">
            <circle cx="39" cy="53" r="3" />
            <circle cx="10" cy="159" r="3" />
            <circle cx="59" cy="198" r="3" />
          </g>
          <path className="circuit-current" pathLength="100" d={branch} />
        </g>
      ))}
    </svg>
  );
}

export default function WorkFolders({ active, onSelect }) {
  return (
    <div className="work-folders glass-panel" role="group" aria-label="Portfolio folders">
      <div className="folder-wiring"><FolderCircuit /><CompactCircuit /></div>
      {folders.map(({ name, items }, index) => (
        <button key={name} type="button" className="work-folder" style={{ "--order": index }}
          aria-expanded={active === name} aria-controls="folder-contents"
          onClick={event => onSelect(name, event.currentTarget)}>
          <span className="folder-back" aria-hidden="true" />
          <span className="folder-files" aria-hidden="true">
            {items.slice(0, 3).map((item, i) => (
              <Image key={item.image} className="folder-file" src={item.image}
                width={320} height={195} sizes="(max-width: 700px) 220px, 260px"
                alt="" draggable={false} style={{ "--sheet": i }} />
            ))}
          </span>
          <span className="folder-front" aria-hidden="true" />
          <span className="folder-label"><strong>{items.length}</strong>{name}</span>
          <span className="folder-handle" aria-hidden="true">
            <span><i /><i /><i /></span>
            <ArrowUpRight size={24} />
          </span>
        </button>
      ))}
    </div>
  );
}
