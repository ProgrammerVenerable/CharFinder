import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { ErrorPage } from "../pages/error.js";
import { useAuth } from "../utils/auth.js";

// Wrap a page in this to send people who aren't logged in to the login page.
// It remembers the page they wanted, so they come back to it afterwards.
// This is only for convenience: the backend is what protects the data.
export function RequireLogin({ children }: { children: ReactNode }) {
  const { user, loading, error } = useAuth();
  const { pathname, search } = useLocation();

  if (loading) return null;
  if (error) return <ErrorPage error={error} />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: pathname + search }} />;
  }
  return children;
}
