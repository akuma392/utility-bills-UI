import { Component } from "react";
import { TriangleAlert } from "lucide-react";
import StatusPage from "./StatusPage";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught application error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <StatusPage
          code="ERROR"
          title="Something went wrong"
          description="An unexpected error stopped this page from loading. You can return to the homepage and try again."
          icon={TriangleAlert}
        />
      );
    }

    return this.props.children;
  }
}
