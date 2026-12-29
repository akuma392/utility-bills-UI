import ErrorBoundary from "./components/commonpage/ErrorBoundary";
import NotFoundPage from "./components/commonpage/NotFoundPage";
import DashboardShell from "./components/dashboard/DashboardShell";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { getNavFromPathname } from "./util/utils";

export default function App() {
  const initialNav = getNavFromPathname(window.location.pathname);

  return (
    <ErrorBoundary>
      {initialNav ? (
        <ThemeProvider>
          <AuthProvider>
            <DashboardShell initialNav={initialNav} />
          </AuthProvider>
        </ThemeProvider>
      ) : (
        <NotFoundPage />
      )}
    </ErrorBoundary>
  );
}
