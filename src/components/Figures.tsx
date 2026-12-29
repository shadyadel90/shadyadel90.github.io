import { useEffect, useRef, useState } from "react";
import { figures, type Figure } from "../data/portfolio";
import { Reveal } from "./Reveal";

const DURATION = 1100;

/** The number counts up once when it comes into view. It is right without motion too. A 1 has nothing to count. */
function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (!el || to <= 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, Math.max(0, now - start) / DURATION);
          setValue(Math.round(to * (1 - (1 - t) ** 3)));
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);

  return (
    <span ref={ref} aria-hidden="true">
      {value}
    </span>
  );
}

function FigureItem({ figure }: { figure: Figure }) {
  return (
    <div className="figure">
      <p className="figure-before">{figure.before}</p>
      <p className="figure-value">
        <Count to={figure.value} />
        <span className="figure-unit" aria-hidden="true">
          {figure.unit}
        </span>
        <span className="sr-only">
          {figure.value}
          {figure.unit}
        </span>
      </p>
      <p className="figure-what">{figure.what}</p>
      <p className="figure-feels">{figure.feels}</p>
    </div>
  );
}

export function Figures() {
  return (
    <section id="figures" className="band">
      <div className="wrap">
        <Reveal>
          <h2 className="title">{figures.title}</h2>
        </Reveal>
        <div className="figures">
          {figures.items.map((figure, i) => (
            <Reveal key={figure.what} delay={i * 120}>
              <FigureItem figure={figure} />
            </Reveal>
          ))}
        </div>
        <p className="small">{figures.note}</p>
      </div>
    </section>
  );
}
