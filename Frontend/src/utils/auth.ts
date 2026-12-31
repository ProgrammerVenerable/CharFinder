import { createContext, useContext } from "react";
import type { User } from "./types.js";

export type Auth = {
  user: User | null; // null when nobody is logged in
  loading: boolean; // true until we know whether someone is logged in
  error: unknown; // set when we couldn't find out, e.g. the server is down
  login: (username: string, password: string) => Promise<void>;
  signup: (email: string, username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<Auth | null>(null);

// Any component can call this to find out who is logged in.
export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside <AuthProvider>");
  return auth;
}
