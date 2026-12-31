import { Link } from "react-router";
import { ApiError, NetworkError } from "../utils/api.js";
import { ErrorCard } from "../components/status.js";
import NotFoundPage from "./not_found.js";

function RetryButton() {
  return (
    <button className="btn btn-primary" onClick={() => window.location.reload()}>
      Try again
    </button>
  );
}

function HomeLink() {
  return (
    <Link to="/" className="btn btn-primary">
      Back to home
    </Link>
  );
}

// Picks the right page for whatever went wrong.
export function ErrorPage({ error }: { error: unknown }) {
  if (error instanceof NetworkError) {
    return (
      <ErrorCard
        title="Can't reach the server"
        message="Check your internet connection and try again."
        action={<RetryButton />}
      />
    );
  }

  if (error instanceof ApiError) {
    if (error.status === 404) {
      return <NotFoundPage message={error.message} />;
    }
    if (error.status === 401) {
      // The session ended while the page was open. Reloading makes the app
      // notice, and it then shows the login page.
      return (
        <ErrorCard
          title="You've been logged out"
          message="Your session has ended. Log in again to carry on."
          action={
            <button
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Log in again
            </button>
          }
        />
      );
    }
    if (error.status >= 500) {
      // Never show the backend's own text here: it could contain internals.
      return (
        <ErrorCard
          code={error.status}
          title="Server problem"
          message="Something went wrong on our server. It isn't anything you did. Please try again in a moment."
          action={<RetryButton />}
        />
      );
    }
    // Other 4xx: the backend rejected what we sent, so show its reason.
    return (
      <ErrorCard
        code={error.status}
        title="Invalid request"
        message={error.message}
        action={<HomeLink />}
      />
    );
  }

  // Anything else is a bug in the frontend.
  return (
    <ErrorCard
      title="This page crashed"
      message="Something went wrong while showing this page. Reloading may fix it."
      action={<RetryButton />}
    />
  );
}
