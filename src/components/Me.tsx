import { About } from "./About";
import { Experience } from "./Experience";
import { Skills } from "./Skills";

/** Where I've worked and who I am. The skills close it on a phone; a computer has them beside the words on AI. */
export function Me() {
  return (
    <div className="me wrap">
      <Experience />
      <About />
      <div className="skills small-only">
        <Skills list="facts" />
      </div>
    </div>
  );
}
