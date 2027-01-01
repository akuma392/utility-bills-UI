import "@testing-library/jest-dom";
import { act, render, screen } from "@testing-library/react";
import { utilitiesApi } from "../api/client";
import { useUtilityDashboard } from "./useUtilityDashboard";

jest.mock("../api/client", () => ({
  SESSION_TTL_MS: 72 * 60 * 60 * 1000,
  utilitiesApi: {
    getAccounts: jest.fn(),
    addAccount: jest.fn(),
    deleteAccount: jest.fn(),
    refreshAccount: jest.fn(),
    refreshAllAccounts: jest.fn(),
  },
}));

const cacheOwner = "abhi@example.com";
const cacheKey = `utilitysync_electricity_accounts:${encodeURIComponent(cacheOwner)}`;
const cacheTtlMs = 72 * 60 * 60 * 1000;

const cachedAccount = {
  accountId: "account-1",
  utilityType: "electricity",
  accountNumber: "123456",
  data: {
    availableBalance: 420,
    consumerName: "Cached Name",
  },
};

function DashboardState({ enabled = true, owner = cacheOwner }) {
  const { accounts, loading } = useUtilityDashboard(enabled, owner);
  return (
    <div>
      <span>Loading: {String(loading)}</span>
      {accounts.map((account) => (
        <p key={account.accountId}>
          {account.data.consumerName}: {account.data.availableBalance}
        </p>
      ))}
    </div>
  );
}

beforeEach(() => {
  localStorage.clear();
  jest.clearAllMocks();
});

function storeCachedAccounts(accounts, expiresAt = Date.now() + cacheTtlMs) {
  localStorage.setItem(
    cacheKey,
    JSON.stringify({ accounts, expiresAt }),
  );
}

test("shows cached cards immediately and keeps cached data when balances match", async () => {
  storeCachedAccounts([cachedAccount]);
  let resolveAccounts;
  utilitiesApi.getAccounts.mockReturnValue(
    new Promise((resolve) => {
      resolveAccounts = resolve;
    }),
  );

  render(<DashboardState />);

  expect(screen.getByText("Cached Name: 420")).toBeInTheDocument();
  expect(screen.getByText("Loading: false")).toBeInTheDocument();
  expect(utilitiesApi.getAccounts).toHaveBeenCalledWith({ force: false });

  await act(async () => {
    resolveAccounts({
      accounts: [
        {
          ...cachedAccount,
          data: { availableBalance: "420", consumerName: "Fresh Name" },
        },
      ],
    });
  });

  expect(screen.getByText("Cached Name: 420")).toBeInTheDocument();
  expect(screen.queryByText("Fresh Name: 420")).toBeNull();
  const savedCache = JSON.parse(localStorage.getItem(cacheKey));
  expect(savedCache.expiresAt).toBeGreaterThan(Date.now());
  expect(savedCache.expiresAt).toBeLessThanOrEqual(Date.now() + cacheTtlMs);
});

test("uses the API account when its balance differs from the cached amount", async () => {
  storeCachedAccounts([cachedAccount]);
  utilitiesApi.getAccounts.mockResolvedValue({
    accounts: [
      {
        ...cachedAccount,
        data: { availableBalance: 350, consumerName: "Updated Name" },
      },
    ],
  });

  render(<DashboardState />);

  expect(screen.getByText("Cached Name: 420")).toBeInTheDocument();
  expect(
    await screen.findByText("Updated Name: 350"),
  ).toBeInTheDocument();
});

test("does not show another user's cached accounts", () => {
  storeCachedAccounts([cachedAccount]);
  utilitiesApi.getAccounts.mockReturnValue(new Promise(() => {}));

  render(<DashboardState owner="different@example.com" />);

  expect(screen.queryByText("Cached Name: 420")).toBeNull();
  expect(screen.getByText("Loading: true")).toBeInTheDocument();
});

test("discards expired cached accounts and shows the loading state", () => {
  storeCachedAccounts([cachedAccount], Date.now() - 1);
  utilitiesApi.getAccounts.mockReturnValue(new Promise(() => {}));

  render(<DashboardState />);

  expect(screen.queryByText("Cached Name: 420")).toBeNull();
  expect(screen.getByText("Loading: true")).toBeInTheDocument();
  expect(localStorage.getItem(cacheKey)).toBeNull();
});
