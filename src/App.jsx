import ErrorBoundary from "./components/commonpage/ErrorBoundary";
import NotFoundPage from "./components/commonpage/NotFoundPage";
import DashboardShell from "./components/dashboard/DashboardShell";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

export default function App() {
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";

  return (
    <ErrorBoundary>
      {pathname === "/" ? (
        <ThemeProvider>
          <AuthProvider>
            <DashboardShell />
          </AuthProvider>
        </ThemeProvider>
      ) : (
        <NotFoundPage />
      )}
    </ErrorBoundary>
  );
}
