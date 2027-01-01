import { utilitiesApi } from "./client";

const originalFetch = global.fetch;

afterEach(() => {
  if (originalFetch) global.fetch = originalFetch;
  else delete global.fetch;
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
