import {
  getAccountDetailsPath,
  getNavFromPathname,
  getPathForNav,
} from "./utils";

test("maps dashboard paths to navigation items", () => {
  expect(getNavFromPathname("/")).toBe("dashboard");
  expect(getNavFromPathname("/profile")).toBe("profile");
  expect(getNavFromPathname("/profile/")).toBe("profile");
  expect(getNavFromPathname("/unknown")).toBeNull();
});

test("maps navigation items to clean paths", () => {
  expect(getPathForNav("dashboard")).toBe("/");
  expect(getPathForNav("profile")).toBe("/profile");
});

test("builds and parses account detail paths", () => {
  expect(getAccountDetailsPath("account-123")).toBe(
    "/accounts/account-123/details",
  );
  expect(getAccountDetailsPath("account/123")).toBe(
    "/accounts/account%2F123/details",
  );
});
