import { render, screen } from "@testing-library/react";
import ElectricityAccountCard from "./ElectricityAccountCard";

const account = {
  accountId: "account-1",
  accountNumber: "123456",
  provider: "sbpdcl",
  data: {
    availableBalance: 429.73,
    discomName: "South Bihar Power Distribution Company Ltd",
    connectionStatus: "Connected",
  },
};

test("shows provider and compact action labels on mobile while retaining desktop labels", () => {
  render(
    <ElectricityAccountCard
      account={account}
      isRefreshing={false}
      isDeleting={false}
      onRefresh={jest.fn()}
      onDelete={jest.fn()}
      onOpenHistory={jest.fn()}
    />,
  );

  const headerGrid = screen.getByText("Electricity").parentElement.parentElement;
  expect(
    headerGrid.classList.contains("grid-cols-[minmax(0,1fr)_auto]"),
  ).toBe(true);
  expect(screen.getByText("SBPDCL").classList.contains("sm:hidden")).toBe(true);
  expect(
    screen
      .getByText("South Bihar Power Distribution Company Ltd")
      .classList.contains("hidden"),
  ).toBe(true);
  expect(
    screen
      .getByText("South Bihar Power Distribution Company Ltd")
      .classList.contains("sm:inline"),
  ).toBe(true);
  expect(
    screen.getByText("Refresh Latest").classList.contains("sm:hidden"),
  ).toBe(true);
  expect(
    screen.getByText("Refresh Latest Data").classList.contains("hidden"),
  ).toBe(true);
  expect(
    screen.getByText("Refresh Latest Data").classList.contains("sm:inline"),
  ).toBe(true);
  expect(
    screen.getByText("View Details").classList.contains("sm:hidden"),
  ).toBe(true);
  expect(
    screen.getByText("View History").classList.contains("hidden"),
  ).toBe(true);
  expect(
    screen.getByText("View History").classList.contains("sm:inline"),
  ).toBe(true);
});

test("highlights balances below 100 but not a balance of exactly 100", () => {
  const { rerender } = render(
    <ElectricityAccountCard
      account={{
        ...account,
        data: { ...account.data, availableBalance: 99.99 },
      }}
      isRefreshing={false}
      isDeleting={false}
      onRefresh={jest.fn()}
      onDelete={jest.fn()}
      onOpenHistory={jest.fn()}
    />,
  );

  expect(screen.getByText("Low Balance")).toBeTruthy();
  const lowBalanceChip = screen.getByText("Low Balance");
  expect(lowBalanceChip.closest("article").classList.contains("low-balance-card")).toBe(true);
  expect(lowBalanceChip.parentElement.classList.contains("items-center")).toBe(true);
  expect(lowBalanceChip.parentElement.classList.contains("flex-nowrap")).toBe(true);
  expect(lowBalanceChip.classList.contains("dark:bg-red-950")).toBe(true);
  expect(lowBalanceChip.classList.contains("text-[8px]")).toBe(true);

  rerender(
    <ElectricityAccountCard
      account={{ ...account, data: { ...account.data, availableBalance: 100 } }}
      isRefreshing={false}
      isDeleting={false}
      onRefresh={jest.fn()}
      onDelete={jest.fn()}
      onOpenHistory={jest.fn()}
    />,
  );

  expect(screen.queryByText("Low Balance")).toBeNull();
});
