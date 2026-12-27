import { views } from "../data/portfolio";
import { useView } from "../lib/view";

/** Two ways to read the same page. */
export function RoleTabs() {
  const { view, choose } = useView();
  return (
    <div className="roles" role="group" aria-label="See my work as">
      {views.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.id === view.id}
          onClick={() => choose(item.id)}
        >
          <span className="role-name" data-name={item.tab}>
            {item.tab}
          </span>
        </button>
      ))}
    </div>
  );
}
