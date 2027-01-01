import "@testing-library/jest-dom";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { utilitiesApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import AccountDetailsPage from "./AccountDetailsPage";

jest.mock("../../api/client", () => ({
  utilitiesApi: {
    getAccountDetails: jest.fn(),
  },
}));

jest.mock("../../context/AuthContext", () => ({
  useAuth: jest.fn(),
}));

test("loads account details and renders the 30-day balance table", async () => {
  useAuth.mockReturnValue({ isAuthenticated: true, loading: false });
  utilitiesApi.getAccountDetails.mockResolvedValue({
    accountNumber: "2161004595",
    consumerName: "CHANDRASHEKHAR SINGH",
    availableBalance: 537.57,
    history: [
      {
        date: "31/12/2026",
        readings: [
          {
            amount: 537.57,
            time: "2026-12-31T03:30:00.000Z",
          },
        ],
      },
    ],
  });
  render(
    <MemoryRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AccountDetailsPage
        accountId="account-123"
        accountMetadataLoading={false}
        account={{
          accountId: "account-123",
          accountNumber: "2161004595",
          provider: "sbpdcl",
          source: "db_cache",
          status: "cached",
          fetchedAtReadable: "31/12/2026, 09:00:00 am IST",
          cacheExpiresAtReadable: "31/12/2026, 03:00:00 pm IST",
          data: {
            consumerName: "CHANDRASHEKHAR SINGH",
            availableBalance: 537.57,
            divisionName: "PATNA",
            discomName: "South Bihar Power Distribution Company Ltd",
            subDivisionName: "BHUSAULA",
            billMonth: "12/2026",
            billIssueDate: "06-12-2026",
            billDueDate: "21-12-2026",
            lastRecharge: {
              amount: 1000,
              collectionDate: "2026-12-17 12:38:23.0",
              paymentMode: "ONLINE PAYMENT",
              transactionId: "transaction-123",
              receiptNo: "receipt-123",
            },
          },
        }}
      />
    </MemoryRouter>,
  );

  const consumerHeading = await screen.findByRole("heading", {
    name: "CHANDRASHEKHAR SINGH",
  });
  expect(consumerHeading).toBeInTheDocument();
  expect(consumerHeading.parentElement).toBe(
    screen.getByText("CA 2161004595").parentElement,
  );
  expect(consumerHeading.parentElement.parentElement).toBe(
    screen.getByText("Electricity account").parentElement,
  );
  expect(screen.getByText("CA 2161004595")).toBeInTheDocument();
  expect(screen.getByText("Billing Details")).toBeInTheDocument();
  expect(screen.getByText("Billing month")).toBeInTheDocument();
  expect(screen.getByText("Latest Recharge")).toBeInTheDocument();
  expect(screen.getByText("Transaction ID")).toBeInTheDocument();
  expect(screen.getByText("Cache Metadata")).toBeInTheDocument();
  expect(screen.getByText("db_cache")).toBeInTheDocument();
  expect(screen.getByText("Account Details")).toBeInTheDocument();
  expect(screen.getByText("Provider")).toHaveClass("sm:hidden");
  expect(screen.getByText("DISCOM")).toHaveClass("hidden", "sm:inline");
  expect(screen.getByText("sbpdcl")).toHaveClass("sm:hidden");
  expect(
    screen.getByText("South Bihar Power Distribution Company Ltd"),
  ).toHaveClass("hidden", "sm:inline");
  for (const sectionName of [
    "Latest Recharge",
    "Billing Details",
    "Cache Metadata",
    "Account Details",
  ]) {
    expect(screen.getByText(sectionName).closest("section")).toHaveClass(
      "p-3",
      "sm:p-4",
    );
  }
  expect(screen.getByText("Division")).toBeInTheDocument();
  expect(screen.getByText("Balance History")).toBeInTheDocument();
  expect(screen.getByText("Balance History").closest("section")).toHaveClass(
    "p-4",
    "sm:p-5",
  );
  expect(screen.getByText("31/12/2026")).toBeInTheDocument();
  const historyTable = screen.getByRole("table");
  expect(within(historyTable).getByText("₹537.57")).toBeInTheDocument();
  const recordedAtCell = within(historyTable).getAllByRole("cell")[2];
  const recordedAtVariants = recordedAtCell.querySelectorAll("span");
  expect(recordedAtVariants[0].querySelector("br")).toBeInTheDocument();
  expect(recordedAtVariants[1]).toHaveTextContent("31/12/2026 03:30");
  expect(recordedAtVariants[1].querySelector("br")).toBeNull();
  expect(historyTable.classList.contains("min-w-[420px]")).toBe(true);
  expect(utilitiesApi.getAccountDetails).toHaveBeenCalledWith("account-123");
});

test("prompts unauthenticated visitors to sign in without requesting details", () => {
  useAuth.mockReturnValue({ isAuthenticated: false, loading: false });
  utilitiesApi.getAccountDetails.mockClear();

  render(
    <MemoryRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AccountDetailsPage accountId="account-123" />
    </MemoryRouter>,
  );

  expect(
    screen.getByRole("heading", { name: "Sign in to view account details" }),
  ).toBeInTheDocument();
  expect(utilitiesApi.getAccountDetails).not.toHaveBeenCalled();
});
