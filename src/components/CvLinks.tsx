import { cvs } from "../data/portfolio";
import { useView } from "../lib/view";
import { asset } from "../lib/asset";
import { ArrowDown } from "./icons";

/** Both CVs, each one press away, the one for this tab first. */
export function CvLinks({ lead }: { lead: string }) {
  const { view } = useView();
  const ordered = [...cvs].sort((a, b) => Number(b.view === view.id) - Number(a.view === view.id));

  return (
    <p className="cvs">
      <span className="quiet">{lead}</span>
      {ordered.map((cv) => (
        <a
          key={cv.file}
          href={asset(cv.file)}
          download={cv.file}
          aria-label={`Download the ${cv.label} CV`}
          className="button-soft"
        >
          {cv.label}
          <ArrowDown className="icon-s" />
        </a>
      ))}
    </p>
  );
}
