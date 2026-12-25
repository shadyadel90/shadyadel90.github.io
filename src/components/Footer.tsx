import { site } from "../data/portfolio";

export function Footer() {
  return (
    <footer className="wrap footer small">
      © {new Date().getFullYear()} {site.name}
    </footer>
  );
}
