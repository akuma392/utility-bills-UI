import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import DashboardLayout from "./DashboardLayout";

jest.mock("../commonpage/Footer", () => {
  const React = jest.requireActual("react");
  return {
    __esModule: true,
    default: () => React.createElement("footer", null, "App footer"),
  };
});

jest.mock("../commonpage/TopBar", () => {
  const React = jest.requireActual("react");
  return {
    __esModule: true,
    default: () => React.createElement("header", null, "Top bar"),
  };
});

jest.mock("../ParticleCanvas", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../sidebar/Sidebar", () => {
  const React = jest.requireActual("react");
  return {
    __esModule: true,
    default: () => React.createElement("aside", null, "Sidebar"),
  };
});

jest.mock("./DashboardContent", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("./DashboardOverlays", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../account/AccountDetailsPage", () => ({
  __esModule: true,
  default: () => <main>Account details content</main>,
}));

test("keeps the sidebar and footer visible while the session loads", () => {
  render(
    <DashboardLayout
      state={{
        authLoading: true,
        isDark: false,
        isAuthenticated: false,
        activeNav: "dashboard",
        mobileOpen: false,
        sidebarCollapsed: false,
        electricityAccounts: [],
      }}
      actions={{}}
    />,
  );

  expect(screen.getByText("Sidebar")).toBeInTheDocument();
  expect(screen.getByText("Loading session...")).toBeInTheDocument();
  expect(screen.getByText("App footer")).toBeInTheDocument();
});

test("renders account details inside the shared header, sidebar, and footer layout", () => {
  render(
    <DashboardLayout
      state={{
        authLoading: false,
        isDark: false,
        isAuthenticated: true,
        activeNav: "history",
        mobileOpen: false,
        sidebarCollapsed: false,
        electricityAccounts: [],
        accountDetailsId: "account-123",
      }}
      actions={{}}
    />,
  );

  expect(screen.getByText("Sidebar")).toBeInTheDocument();
  expect(screen.getByText("Top bar")).toBeInTheDocument();
  expect(screen.getByText("Account details content")).toBeInTheDocument();
  expect(screen.getByText("App footer")).toBeInTheDocument();
});
