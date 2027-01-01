import "@testing-library/jest-dom";
import { render, screen, waitFor, within } from "@testing-library/react";
import ProfileView from "./ProfileView";
import { profileApi } from "../../api/client";

jest.mock("../../context/AuthContext", () => {
  const user = {
    name: "Test User",
    email: "test@example.com",
    authProvider: "local",
  };
  return {
    useAuth: () => ({
      user,
      setUser: jest.fn(),
    }),
  };
});

jest.mock("../../api/client", () => ({
  authApi: { updateProfile: jest.fn() },
  profileApi: { getProfile: jest.fn() },
}));

jest.mock("./MonthlySpendingChart", () => {
  const React = jest.requireActual("react");
  return function MockMonthlySpendingChart({ series }) {
    return React.createElement(
      "div",
      { "data-testid": "monthly-spending-series" },
      series.map((row) => `${row.month}: ${row.total}`).join(", "),
    );
  };
});

test("renders monthly totals and sorts account recharges newest first", async () => {
  profileApi.getProfile.mockResolvedValue({
    profile: { name: "Test User", email: "test@example.com" },
    monthlyBill: [
      { month: "2026-11", electricity: 1000, total: 1000 },
      { month: "2026-12", electricity: 2250, total: 2250 },
    ],
    accounts: [
      {
        accountId: "older",
        accountNumber: "1111",
        label: "Older account",
        lastRecharge: 500,
        lastRechargeDate: "2026-11-26 16:26:07.0",
      },
      {
        accountId: "newer",
        accountNumber: "2222",
        label: "Newer account",
        lastRecharge: 1250,
        lastRechargeDate: "2026-12-23 20:30:39.0",
      },
    ],
  });

  render(<ProfileView />);

  expect(
    await screen.findByText("2026-11: 1000, 2026-12: 2250"),
  ).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });

  const rows = screen.getAllByRole("row");
  expect(within(rows[1]).getByText("Newer account")).toBeInTheDocument();
  expect(within(rows[1]).getByText("2222")).toBeInTheDocument();
  expect(within(rows[1]).getByText("₹1,250.00")).toBeInTheDocument();
  const rechargeDateCell = within(rows[1]).getAllByRole("cell")[3];
  expect(rechargeDateCell.querySelector("span br")).toBeInTheDocument();
  expect(within(rows[2]).getByText("Older account")).toBeInTheDocument();
  expect(within(rows[2]).getByText("1111")).toBeInTheDocument();
  expect(within(rows[2]).getByText("₹500.00")).toBeInTheDocument();
});
