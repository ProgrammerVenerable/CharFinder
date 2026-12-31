import { Link, useLocation } from "react-router";
import { AuthForm, Field, PasswordField } from "../components/auth_form.js";
import { useAuth } from "../utils/auth.js";

// The limits here match the backend, which checks everything again.
export function SignupPage() {
  const { signup } = useAuth();
  const location = useLocation();

  return (
    <AuthForm
      title="Create an account"
      submitLabel="Sign up"
      onSubmit={(values) =>
        signup(
          String(values.get("email")),
          String(values.get("username")),
          String(values.get("password")),
        )
      }
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-secondary hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        maxLength={254}
      />
      <Field
        label="Username"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        minLength={3}
        maxLength={20}
        hint="3-20 letters or numbers, with single hyphens between them. Saved in lowercase."
      />
      <PasswordField
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        hint="At least 8 characters."
      />
    </AuthForm>
  );
}
