import { roleOptions } from "../data/portfolio";
import { useRole } from "../context/RoleContext";

export function RoleSwitcher({ className = "" }: { className?: string }) {
  const { roleId, setRoleId } = useRole();

  return (
    <div role="tablist" aria-label="What to show" className={`tabs ${className}`}>
      {roleOptions.map((option) => (
        <button
          key={option.id}
          type="button"
          role="tab"
          aria-selected={option.id === roleId}
          onClick={() => setRoleId(option.id)}
          className="tab"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
