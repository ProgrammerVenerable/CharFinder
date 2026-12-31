import { useState, type ComponentProps, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { getErrorMessage } from "../utils/api.js";
import { useAuth } from "../utils/auth.js";

type FieldProps = ComponentProps<"input"> & {
  label: string;
  name: string;
  hint?: string;
};

export function Field({ label, name, hint, ...inputProps }: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={name}
        name={name}
        required
        aria-describedby={hint ? `${name}-hint` : undefined}
        className="input h-11 w-full bg-base-200 focus:border-primary focus:outline-primary"
        {...inputProps}
      />
      {hint && (
        <p id={`${name}-hint`} className="mt-1.5 text-xs text-base-content/60">
          {hint}
        </p>
      )}
    </div>
  );
}

// A password box with a button to check what you typed.
export function PasswordField(props: Omit<FieldProps, "label" | "name">) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Field
        label="Password"
        name="password"
        type={visible ? "text" : "password"}
        {...props}
      />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute top-0 right-0 text-sm text-secondary hover:underline"
        onClick={() => setVisible(!visible)}
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}

type AuthFormProps = {
  title: string;
  submitLabel: string;
  onSubmit: (values: FormData) => Promise<void>;
  children: ReactNode; // the fields
  footer: ReactNode;
};

// The card, error message and submit button shared by login and sign-up.
export function AuthForm({
  title,
  submitLabel,
  onSubmit,
  children,
  footer,
}: AuthFormProps) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  if (loading) return null;
  // Already logged in, or just finished: go to the page they came for.
  if (user) return <Navigate to={location.state?.from ?? "/account"} replace />;

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser reloading the page
    const values = new FormData(event.currentTarget);
    setError(null);
    setSending(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md py-6 sm:py-12">
      <div className="card bg-base-100">
        <form className="card-body gap-5 p-6 sm:p-8" onSubmit={handleSubmit}>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {error && (
            <p
              role="alert"
              className="rounded-field border border-error/40 bg-error/10 px-3 py-2 text-sm text-error"
            >
              {error}
            </p>
          )}
          {children}
          <button className="btn btn-primary h-11" disabled={sending}>
            {sending ? "Please wait..." : submitLabel}
          </button>
          <p className="text-center text-sm text-base-content/70">{footer}</p>
        </form>
      </div>
    </div>
  );
}
