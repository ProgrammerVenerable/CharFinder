import { useState } from "react";
import { Submissions } from "../components/submissions.js";
import { getErrorMessage } from "../utils/api.js";
import { useAuth } from "../utils/auth.js";

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="py-4 sm:flex sm:gap-4">
      <dt className="text-sm text-base-content/60 sm:w-40">{label}</dt>
      <dd className="font-medium wrap-anywhere">{value}</dd>
    </div>
  );
}

export function AccountPage() {
  const { user, logout } = useAuth();
  const [error, setError] = useState<string | null>(null);

  if (!user) return null; // RequireLogin handles this; it also tells TypeScript

  async function handleLogout() {
    setError(null);
    try {
      await logout(); // RequireLogin then shows the login page
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Your account</h1>
      <div className="card bg-base-100">
        <div className="card-body p-6">
          <dl className="divide-y divide-base-300">
            <Detail label="Username" value={user.username} />
            <Detail label="Email" value={user.email} />
            <Detail
              label="Member since"
              value={new Date(user.createdAt).toLocaleDateString(undefined, {
                dateStyle: "long",
              })}
            />
          </dl>
          {error && (
            <p role="alert" className="text-sm text-error">
              {error}
            </p>
          )}
          <button
            className="btn mt-2 self-start border-base-300 bg-base-200 hover:bg-base-300"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>
      </div>
      <Submissions />
    </div>
  );
}
