import { Component, type ReactNode } from "react";
import { ErrorPage } from "../pages/error.js";

type Props = {
  children: ReactNode;
  resetKey: string; // when this changes, clear the error and try again
};

type State = { failed: boolean; error: unknown };

// Catches errors thrown while rendering, which would otherwise leave a blank
// page. React only supports this in class components.
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, error: null };

  static getDerivedStateFromError(error: unknown): State {
    return { failed: true, error };
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.failed && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ failed: false, error: null });
    }
  }

  render() {
    if (this.state.failed) return <ErrorPage error={this.state.error} />;
    return this.props.children;
  }
}
