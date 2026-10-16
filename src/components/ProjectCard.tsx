import { useRef, type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "../data/content";
import { fineHover, glowMove, reducedMotion } from "../lib";
import Visual from "./Visual";

export default function ProjectCard({ p }: { p: Project }) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: PointerEvent<HTMLElement>) => {
    glowMove(e);
    if (e.pointerType !== "mouse" || !fineHover() || reducedMotion()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--ry", `${x * 8}deg`);
    e.currentTarget.style.setProperty("--rx", `${-y * 8}deg`);
  };
  const leave = () => { ref.current?.style.setProperty("--rx", "0deg"); ref.current?.style.setProperty("--ry", "0deg"); };
  return (
    <article ref={ref} className="card project" onPointerMove={move} onPointerLeave={leave}>
      <div className="thumb"><Visual kind={p.visual} /></div>
      <h3>{p.title}</h3>
      <p>{p.description}</p>
      <ul className="tags" aria-label="Technologies and concepts">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      {p.link && <a className="plink" href={p.link} target="_blank" rel="noopener noreferrer">View project <ArrowUpRight size={16} aria-hidden="true" /></a>}
    </article>
  );
}
