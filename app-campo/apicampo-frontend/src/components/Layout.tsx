import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../config/permissions";
import { Button } from "./ui";
import { ThemeToggle } from "./ThemeToggle";

const tabs: { to: string; label: string; end?: boolean; manageUsersOnly?: boolean }[] = [
  { to: "/", label: "Escanear", end: true },
  { to: "/animales", label: "Animales" },
  { to: "/categorias", label: "Categorías" },
  { to: "/lotes", label: "Lotes" },
  { to: "/obs-grupales", label: "Obs. grupales" },
  { to: "/usuarios", label: "Usuarios", manageUsersOnly: true },
];

export function Layout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const { logout, roles, username, can } = useAuth();
  const roleLabel = ROLES.find((r) => r.value === roles[0])?.label ?? roles[0];
  const visibleTabs = tabs.filter((t) => !t.manageUsersOnly || can("user.changeRole"));

  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
        <span className="font-bold text-lg">Traza Campo</span>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          {username && (
            <div
              className="flex items-center gap-1.5 px-1 text-sm text-[var(--color-text-muted)] min-w-0"
              title={roleLabel ? `${username} · ${roleLabel}` : username}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
              </svg>
              <span className="truncate max-w-[6rem] sm:max-w-[12rem] text-[var(--color-text)]">{username}</span>
            </div>
          )}
          <Button variant="ghost" onClick={logout} className="!py-1.5 !px-3 text-sm">
            Salir
          </Button>
        </div>
      </header>

      <nav className="flex overflow-x-auto border-b border-[var(--color-border)] px-2">
        {visibleTabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? "border-[var(--color-accent)] text-[var(--color-text)]"
                  : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <main
        className={`flex-1 px-4 py-6 mx-auto w-full ${
          wide ? "max-w-lg md:max-w-3xl lg:max-w-6xl" : "max-w-lg"
        }`}
      >
        {children}
      </main>
    </div>
  );
}
