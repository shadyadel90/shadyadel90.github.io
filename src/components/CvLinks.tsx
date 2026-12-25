import { cvs } from "../data/portfolio";
import { asset } from "../lib/asset";
import { ArrowDown } from "./icons";

/** Both CVs, each one press away. */
export function CvLinks({ lead }: { lead: string }) {
  return (
    <p className="cvs">
      <span className="quiet">{lead}</span>
      {cvs.map((cv) => (
        <a
          key={cv.file}
          href={asset(cv.file)}
          download={cv.file}
          aria-label={`Download the ${cv.label} CV`}
          className="link"
        >
          {cv.label}
          <ArrowDown className="icon-s" />
        </a>
      ))}
    </p>
  );
}
