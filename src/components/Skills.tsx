import { useSkills } from "../lib/view";

/** The names of the tools mean something to engineers only, so they wait behind one closed button. */
export function Skills({ list }: { list: string }) {
  const skills = useSkills();
  return (
    <details className="skills-box">
      <summary className="button-soft">For engineers</summary>
      <dl className={list}>
        {skills.map((group) => (
          <div key={group.category}>
            <dt>{group.category}</dt>
            <dd>{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
