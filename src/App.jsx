import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";
import ErrorBoundary from "./components/commonpage/ErrorBoundary";
import NotFoundPage from "./components/commonpage/NotFoundPage";
import DashboardShell from "./components/dashboard/DashboardShell";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { getNavFromPathname } from "./util/utils";

function AccountDetailsRoute() {
  const { accountId } = useParams();
  return (
    <DashboardShell initialNav="history" accountDetailsId={accountId} />
  );
}

function AppRoutes() {
  const location = useLocation();
  const initialNav = getNavFromPathname(location.pathname);

  return (
    <ErrorBoundary>
      <Routes>
        <Route
          path="/accounts/:accountId/details"
          element={<AccountDetailsRoute />}
        />
        <Route
          path="*"
          element={
            initialNav ? (
              <DashboardShell initialNav={initialNav} />
            ) : (
              <NotFoundPage />
            )
          }
        />
      </Routes>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
