import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

interface SectionProps {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}

/** Shared section shell: air above, one big title, no lines and no numbers. */
export function Section({ id, title, intro = "", children }: SectionProps) {
  return (
    <section id={id} className="section wrap">
      <Reveal>
        <h2 className="title">{title}</h2>
        {intro !== "" && <p className="intro">{intro}</p>}
      </Reveal>
      {children}
    </section>
  );
}
