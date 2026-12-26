import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { profile, site, views, type SkillGroup, type View } from "../data/portfolio";

/** Which tab is open. It lives above the page, so switching never stops the voice. */
interface ViewState {
  view: View;
  choose: (id: View["id"]) => void;
}

const ViewContext = createContext<ViewState | null>(null);

export function ViewProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<View["id"]>(() =>
    new URLSearchParams(window.location.search).has("ios") ? "ios" : "product",
  );
  const view = views.find((item) => item.id === id) ?? views[0];

  useEffect(() => {
    document.title = `${site.name}, ${view.tab}`;
  }, [view]);

  const choose = (next: View["id"]) => {
    setId(next);
    try {
      // The address follows the tab, so it can be sent to someone.
      window.history.replaceState(null, "", next === "ios" ? "?ios" : window.location.pathname);
    } catch {
      // Some embedded pages do not allow it. The tab still works.
    }
  };

  return <ViewContext.Provider value={{ view, choose }}>{children}</ViewContext.Provider>;
}

export function useView(): ViewState {
  const state = useContext(ViewContext);
  if (!state) throw new Error("useView must be used within ViewProvider");
  return state;
}

/** The skill groups in the order of the open tab. */
export function useSkills(): SkillGroup[] {
  const { view } = useView();
  return view.skills.flatMap((name) => profile.skills.filter((group) => group.category === name));
}
