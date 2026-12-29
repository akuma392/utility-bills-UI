import { getNavFromPathname, getPathForNav } from "./utils";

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
