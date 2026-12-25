import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

interface SectionProps {
  id: string;
  title: string;
  /** Another title on a computer. Leave it out to keep the same one. */
  wideTitle?: string;
  intro?: string;
  className?: string;
  children: ReactNode;
}

/** Shared section shell: air above, one big title, no lines and no numbers. */
export function Section({ id, title, wideTitle = "", intro = "", className = "", children }: SectionProps) {
  return (
    <section id={id} className={`section ${className}`}>
      <Reveal>
        <h2 className="title">
          {wideTitle === "" ? (
            title
          ) : (
            <>
              <span className="small-only">{title}</span>
              <span className="wide-only">{wideTitle}</span>
            </>
          )}
        </h2>
        {intro !== "" && <p className="intro">{intro}</p>}
      </Reveal>
      {children}
    </section>
  );
}
