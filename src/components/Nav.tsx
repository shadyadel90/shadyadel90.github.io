import { useEffect, useState } from "react";
import { site } from "../data/portfolio";
import { useRole } from "../context/RoleContext";
import { asset } from "../lib/asset";
import { ArrowDown } from "./icons";

const links = [
  { label: "Work", href: "#work" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export function Nav() {
  const { profile } = useRole();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="nav">
        <nav className="wrap nav-row">
          <a href="#top" onClick={() => setOpen(false)} className="nav-name">
            {site.name}
          </a>
          <div className="nav-links">
            {links.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
            <a href={asset(profile.cvFile)} download={profile.cvFile} className="link">
              Download CV
              <ArrowDown className="icon-s" />
            </a>
          </div>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="nav-menu"
          >
            {open ? "Close" : "Menu"}
          </button>
        </nav>
      </header>
      {open && (
        <div className="sheet wrap">
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
        </div>
      )}
    </>
  );
}
