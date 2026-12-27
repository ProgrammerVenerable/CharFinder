import { Link, NavLink } from "react-router";

// Highlighted on its own page and the pages under it (/series and /series/1).
function NavItem({ to, children }: { to: string; children: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `rounded-field text-sm font-semibold transition-colors hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary ${isActive ? "text-secondary" : "text-base-content/70"}`
      }
    >
      {children}
    </NavLink>
  );
}

// The bar at the top of every page.
export function NavBar() {
  return (
    <header className="border-b border-base-300 bg-base-100">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:gap-8 sm:px-6">
        <Link
          to="/"
          className="rounded-field text-xl font-bold tracking-tight transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary"
        >
          Char<span className="text-secondary">Finder</span>
        </Link>
        <nav aria-label="Main" className="flex gap-6">
          <NavItem to="/series">Series</NavItem>
          <NavItem to="/characters">Characters</NavItem>
        </nav>
      </div>
    </header>
  );
}
