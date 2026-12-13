"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const NOTES = [
  { photo: "/images/experience/innovation/1.jpeg", title: "AI Expert System & Innovation", place: "Norton University" },
  { photo: "/images/experience/Etec/1.jpeg", title: "Backend development internship", place: "KRU IT Solution & ETEC Center" },
  { photo: "/images/experience/va/1.jpeg", title: "Digital operations training", place: "Department of Information and Communications Technology" },
];

export default function FieldNotes() {
  const [index, setIndex] = useState(0);
  const drag = useRef(null);
  const note = NOTES[index];
  const next = (step) => setIndex((i) => (i + step + NOTES.length) % NOTES.length);
  return (
    <section className="field-notes" aria-labelledby="notes-title">
      <div data-reveal=""><h2 id="notes-title">Field notes</h2>
        <div className="note-caption" key={index} aria-live="polite"><small>{note.place}</small><h3>{note.title}</h3></div>
        <div className="note-controls"><button type="button" aria-label="Previous photo" onClick={() => next(-1)}><ArrowLeft /></button><span>0{index + 1} / 0{NOTES.length}</span><button type="button" aria-label="Next photo" onClick={() => next(1)}><ArrowRight /></button></div>
      </div>
      <div className="note-stack" data-reveal="">
        {NOTES.map((item, i) => {
          const depth = (i - index + NOTES.length) % NOTES.length;
          return <button className="note-photo" type="button" key={item.photo} aria-label="Show next field photo" aria-hidden={depth !== 0} tabIndex={depth ? -1 : 0}
            style={{ "--depth": depth, zIndex: NOTES.length - depth, pointerEvents: depth ? "none" : "auto" }} onPointerDown={(event) => {
              drag.current = { x: event.clientX, moved: false };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerUp={(event) => {
              if (!drag.current) return;
              const distance = event.clientX - drag.current.x;
              drag.current.moved = Math.abs(distance) > 36;
              if (drag.current.moved) next(distance < 0 ? 1 : -1);
            }}
            onPointerCancel={() => { drag.current = null; }}
            onClick={(event) => {
              if (!drag.current?.moved || event.detail === 0) next(1);
              drag.current = null;
            }}>
            <img src={item.photo} alt={item.title} loading="lazy" draggable="false" />
          </button>;
        })}
      </div>
    </section>
  );
}
