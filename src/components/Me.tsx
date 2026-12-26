import { useSkills } from "../lib/view";
import { About } from "./About";
import { Experience } from "./Experience";

/** Where I've worked and who I am. The skills close it on a phone; a computer shows them beside the words on AI. */
export function Me() {
  const skills = useSkills();
  return (
    <div className="me wrap">
      <Experience />
      <About />
      <dl className="facts skills small-only">
        {skills.map((group) => (
          <div key={group.category}>
            <dt>{group.category}</dt>
            <dd>{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
