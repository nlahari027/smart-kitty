import { maskEmail } from "@/lib/email";
import {
  firstParam,
  getPostAuthRedirect,
  sanitizeInviteCode,
  sanitizeNextPath,
  withAuthContext,
} from "@/lib/redirect";

describe("sanitizeNextPath", () => {
  it("allows same-site paths", () => {
    expect(sanitizeNextPath("/pool/42?tab=expenses")).toBe("/pool/42?tab=expenses");
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "dashboard",
    "/with space",
    "",
  ])("rejects %j", (value) => {
    expect(sanitizeNextPath(value)).toBeNull();
  });

  it("rejects missing values", () => {
    expect(sanitizeNextPath(undefined)).toBeNull();
    expect(sanitizeNextPath(null)).toBeNull();
  });
});

describe("sanitizeInviteCode", () => {
  it("accepts codes made of letters, numbers, dashes and underscores", () => {
    expect(sanitizeInviteCode("GOA-2026_x")).toBe("GOA-2026_x");
  });

  it.each(["ab", "has space", "../etc/passwd", "a".repeat(65)])("rejects %j", (value) => {
    expect(sanitizeInviteCode(value)).toBeNull();
  });
});

describe("getPostAuthRedirect", () => {
  it("defaults to the dashboard", () => {
    expect(getPostAuthRedirect({})).toBe("/dashboard");
  });

  it("returns to the invitation first", () => {
    expect(getPostAuthRedirect({ invite: "GOA2026", next: "/settings" })).toBe("/invite/GOA2026");
  });

  it("uses a safe next path", () => {
    expect(getPostAuthRedirect({ next: "/my-pools" })).toBe("/my-pools");
  });

  it("ignores an unsafe next path", () => {
    expect(getPostAuthRedirect({ next: "https://evil.example" })).toBe("/dashboard");
  });
});

describe("withAuthContext", () => {
  it("returns the plain path when there is no context", () => {
    expect(withAuthContext("/login", {})).toBe("/login");
  });

  it("keeps the invitation and return path", () => {
    expect(withAuthContext("/register", { invite: "GOA2026", next: "/my-pools" })).toBe(
      "/register?invite=GOA2026&next=%2Fmy-pools",
    );
  });

  it("drops unsafe values and keeps extras", () => {
    expect(
      withAuthContext("/verify-email", { invite: "x", next: "//evil" }, { email: "a@b.co" }),
    ).toBe("/verify-email?email=a%40b.co");
  });
});

describe("firstParam", () => {
  it("returns the first value of a repeated parameter", () => {
    expect(firstParam(["a", "b"])).toBe("a");
    expect(firstParam("a")).toBe("a");
    expect(firstParam(undefined)).toBeUndefined();
  });
});

describe("maskEmail", () => {
  it("hides most of the local part", () => {
    expect(maskEmail("lahari@example.com")).toBe("la****@example.com");
  });

  it("handles very short local parts", () => {
    expect(maskEmail("a@example.com")).toBe("a**@example.com");
  });

  it("returns invalid values unchanged", () => {
    expect(maskEmail("nope")).toBe("nope");
  });
});
