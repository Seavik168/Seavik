import { ArrowUpRight, FileText } from "lucide-react";
import { CERTIFICATES } from "../data/certificates";
import { playPreviewSound, playSoftClick } from "../lib/sound";

export default function CertificateGrid({ preview }) {
  return (
    <div className="certificate-grid">
      {CERTIFICATES.map(cert => <article key={cert.id} className="certificate glass-panel">
        <button onClick={() => {
          playPreviewSound();
          preview({ url: cert.image, title: cert.title, subtitle: cert.org });
        }}>
          <img src={cert.image} alt={"Preview " + cert.title} loading="lazy" />
        </button>
        <small>{cert.date}</small>
        <h3>{cert.title}</h3>
        <p>{cert.subtitle} · {cert.org}</p>
        <p>{cert.desc}</p>
        <a className="inline-link" href={cert.pdf} target="_blank" rel="noreferrer" onClick={() => playSoftClick()}>
          <FileText size={16} /> View certificate <ArrowUpRight size={15} />
        </a>
      </article>)}
    </div>
  );
}
