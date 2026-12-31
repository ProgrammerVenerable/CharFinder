import { Link, NavLink } from "react-router";
import { useAuth } from "../utils/auth.js";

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

// The right side of the bar: log in and sign up, or a link to your account.
function AccountLinks() {
  const { user, loading } = useAuth();

  if (loading) return null; // don't flash "Log in" at someone who is logged in

  if (user) {
    return (
      <NavLink
        to="/account"
        aria-label={`Your account, ${user.username}`}
        className={({ isActive }) =>
          `flex items-center gap-2 rounded-field text-sm font-semibold transition-colors hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary ${isActive ? "text-secondary" : ""}`
        }
      >
        <span className="grid size-8 place-items-center rounded-field bg-primary text-primary-content uppercase">
          {user.username[0]}
        </span>
        <span className="hidden sm:inline">{user.username}</span>
      </NavLink>
    );
  }

  return (
    <>
      <NavItem to="/login">Log in</NavItem>
      {/* No room on phones; the login page links to it. */}
      <Link to="/signup" className="btn btn-primary btn-sm hidden sm:inline-flex">
        Sign up
      </Link>
    </>
  );
}

// The bar at the top of every page.
export function NavBar() {
  return (
    <header className="border-b border-base-300 bg-base-100">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:gap-8 sm:px-6">
        <Link
          to="/"
          className="rounded-field text-xl font-bold tracking-tight transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary"
        >
          Char<span className="text-secondary">Finder</span>
        </Link>
        <nav aria-label="Main" className="flex gap-4 sm:gap-6">
          <NavItem to="/series">Series</NavItem>
          <NavItem to="/characters">Characters</NavItem>
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <AccountLinks />
        </div>
      </div>
    </header>
  );
}
