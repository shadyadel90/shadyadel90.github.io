import { profile } from "../data/portfolio";
import { About } from "./About";
import { Experience } from "./Experience";

/** Where I've worked and who I am. Side by side on wide screens, skills in one row under both. */
export function Me() {
  return (
    <div className="me wrap">
      <Experience />
      <About />
      <dl className="facts skills">
        {profile.skills.map((group) => (
          <div key={group.category}>
            <dt>{group.category}</dt>
            <dd>{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
