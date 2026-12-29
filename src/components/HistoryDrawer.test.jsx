import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import HistoryDrawer from "./HistoryDrawer";

test("shows billing details and readable cache timestamps", () => {
  render(
    <HistoryDrawer
      account={{
        accountNumber: "2161004595",
        source: "db_cache",
        fetchedAtReadable: "29/12/2026, 02:30:01 pm IST",
        cacheExpiresAtReadable: "29/12/2026, 08:30:01 pm IST",
        data: {
          consumerName: "CHANDRASHEKHAR SINGH",
          availableBalance: 429.73,
          divisionName: "PATNA",
          discomName: "South Bihar Power Distribution Company Ltd",
          subDivisionName: "BHUSAULA",
          billMonth: "12/2026",
          billIssueDate: "06-12-2026",
          billDueDate: "21-12-2026",
        },
      }}
      onClose={jest.fn()}
    />,
  );

  expect(screen.getByText("Fetched: 29/12/2026 14:30")).toBeInTheDocument();
  expect(screen.getByText("Expires: 29/12/2026 20:30")).toBeInTheDocument();
  expect(screen.getByText("Billing month: 12/2026")).toBeInTheDocument();
  expect(screen.getByText("Bill issue date: 06-12-2026")).toBeInTheDocument();
  expect(screen.getByText("Due date: 21-12-2026")).toBeInTheDocument();
  expect(screen.getByText("Available balance: ₹429.73")).toBeInTheDocument();
  expect(screen.getByText("Division: PATNA")).toBeInTheDocument();
  expect(
    screen.getByText("DISCOM: South Bihar Power Distribution Company Ltd"),
  ).toBeInTheDocument();
  expect(screen.getByText("Sub-division: BHUSAULA")).toBeInTheDocument();
});
