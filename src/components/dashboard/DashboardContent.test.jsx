import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import DashboardContent from "./DashboardContent";

function CurrentPath() {
  const { pathname } = useLocation();
  return <output aria-label="Current path">{pathname}</output>;
}

test("navigates to account history in the same tab using the app router", () => {
  render(
    <MemoryRouter
      initialEntries={["/history"]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Routes>
        <Route
          path="/history"
          element={
            <>
              <DashboardContent
                view={{
                  isAuthenticated: true,
                  activeNav: "history",
                  electricityAccounts: [
                    {
                      accountId: "account-123",
                      accountNumber: "2161004595",
                      provider: "sbpdcl",
                      data: { connectionStatus: "Connected" },
                    },
                  ],
                  refreshingIds: new Set(),
                  deletingIds: new Set(),
                  searchQuery: "",
                }}
                actions={{
                  setDeleteCandidate: jest.fn(),
                  refreshAccount: jest.fn(),
                  setSearchQuery: jest.fn(),
                }}
              />
              <CurrentPath />
            </>
          }
        />
        <Route
          path="/accounts/:accountId/details"
          element={
            <>
              <p>Account details route</p>
              <CurrentPath />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );

  fireEvent.click(screen.getByText("View History"));

  expect(screen.getByText("Account details route")).toBeInTheDocument();
  expect(screen.getByLabelText("Current path")).toHaveTextContent(
    "/accounts/account-123/details",
  );
});
