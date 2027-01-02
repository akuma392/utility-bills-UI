import {
  getSessionExpiresAt,
  getStoredUser,
  getToken,
  SESSION_TTL_MS,
  setStoredUser,
  setToken,
  utilitiesApi,
} from "./client";

const originalFetch = global.fetch;

afterEach(() => {
  if (originalFetch) global.fetch = originalFetch;
  else delete global.fetch;
  jest.restoreAllMocks();
});

test("expires the stored token and user together after 72 hours", () => {
  const now = 1_800_000_000_000;
  jest.spyOn(Date, "now").mockReturnValue(now);
  setToken("opaque-token");
  setStoredUser({ email: "user@example.com" });

  expect(getSessionExpiresAt()).toBe(now + SESSION_TTL_MS);
  expect(getStoredUser()).toEqual(
    expect.objectContaining({ email: "user@example.com" }),
  );

  Date.now.mockReturnValue(now + SESSION_TTL_MS);
  expect(getToken()).toBeNull();
  expect(getStoredUser()).toBeNull();
  expect(getSessionExpiresAt()).toBeNull();
});

test("requests account detail history from the details endpoint", async () => {
  const responseBody = {
    accountNumber: "2161004595",
    history: [],
  };
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => responseBody,
  });

  await expect(
    utilitiesApi.getAccountDetails("account/123"),
  ).resolves.toEqual(responseBody);
  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining(
      "/api/utilities/accounts/account%2F123/details",
    ),
    expect.objectContaining({
      headers: expect.objectContaining({
        "Content-Type": "application/json",
      }),
    }),
  );
});

test("requests utility accounts from the accounts endpoint without query parameters", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ accounts: [] }),
  });

  await utilitiesApi.getAccounts();

  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining("/api/utilities/accounts"),
    expect.any(Object),
  );
  expect(global.fetch.mock.calls[0][0]).not.toContain("?");
});
