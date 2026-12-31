import { Link, useLocation } from "react-router";
import { AuthForm, Field, PasswordField } from "../components/auth_form.js";
import { useAuth } from "../utils/auth.js";

export function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();

  return (
    <AuthForm
      title="Log in"
      submitLabel="Log in"
      onSubmit={(values) =>
        login(String(values.get("username")), String(values.get("password")))
      }
      footer={
        <>
          New here?{" "}
          {/* Pass the state on, so signing up also returns them to their page. */}
          <Link
            to="/signup"
            state={location.state}
            className="font-semibold text-secondary hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <Field
        label="Username"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        maxLength={64}
      />
      <PasswordField autoComplete="current-password" maxLength={128} />
    </AuthForm>
  );
}
