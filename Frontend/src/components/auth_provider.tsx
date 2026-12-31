import { useEffect, useState, type ReactNode } from "react";
import { ApiError, getJson, postJson } from "../utils/api.js";
import { AuthContext } from "../utils/auth.js";
import type { User } from "../utils/types.js";

// Keeps track of who is logged in, for the whole app.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  // JavaScript can't read the httpOnly cookie, so ask the backend who we are.
  useEffect(() => {
    let ignore = false;
    getJson<User>("/api/auth/me").then(
      (me) => {
        if (ignore) return;
        setUser(me);
        setLoading(false);
      },
      (err: unknown) => {
        if (ignore) return;
        // 401 only means "not logged in", which isn't a problem.
        if (!(err instanceof ApiError && err.status === 401)) setError(err);
        setLoading(false);
      },
    );
    return () => {
      ignore = true;
    };
  }, []);

  async function login(username: string, password: string) {
    await postJson("/api/auth/login", { username, password });
    setUser(await getJson<User>("/api/auth/me"));
    setError(null);
  }

  // Signing up doesn't start a session, so log in straight after.
  async function signup(email: string, username: string, password: string) {
    await postJson("/api/auth/signup", { email, username, password });
    await login(username, password);
  }

  async function logout() {
    await postJson("/api/auth/logout");
    setUser(null);
  }

  return (
    <AuthContext value={{ user, loading, error, login, signup, logout }}>
      {children}
    </AuthContext>
  );
}
