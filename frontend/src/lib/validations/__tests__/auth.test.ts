import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validations/auth";

const validRegistration = {
  fullName: "Lahari N",
  email: "lahari@example.com",
  password: "Kitty2026",
  confirmPassword: "Kitty2026",
  acceptTerms: true,
};

function messagesFor(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }, field: string) {
  return (result.error?.issues ?? [])
    .filter((issue) => issue.path[0] === field)
    .map((issue) => issue.message);
}

describe("registerSchema", () => {
  it("accepts a valid registration", () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  it("trims and lowercases the email", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      email: "  Lahari@Example.COM ",
    });

    expect(result.success).toBe(true);
    expect(result.success && result.data.email).toBe("lahari@example.com");
  });

  it("rejects an invalid email", () => {
    const result = registerSchema.safeParse({ ...validRegistration, email: "not-an-email" });
    expect(messagesFor(result, "email")).toContain("Enter a valid email address");
  });

  it.each([
    ["Ab1", "Use at least 8 characters"],
    ["kitty2026", "Include an uppercase letter"],
    ["KITTY2026", "Include a lowercase letter"],
    ["KittyKitty", "Include a number"],
  ])("rejects the weak password %s", (password, message) => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      password,
      confirmPassword: password,
    });
    expect(messagesFor(result, "password")).toContain(message);
  });

  it("requires the passwords to match", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      confirmPassword: "Different2026",
    });
    expect(messagesFor(result, "confirmPassword")).toContain("Passwords do not match");
  });

  it("requires the terms to be accepted", () => {
    const result = registerSchema.safeParse({ ...validRegistration, acceptTerms: false });
    expect(messagesFor(result, "acceptTerms")).toContain(
      "Accept the Terms and Privacy Policy to continue",
    );
  });
});

describe("loginSchema", () => {
  it("accepts an email and password", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.co", password: "x", rememberMe: false }).success,
    ).toBe(true);
  });

  it("requires a password", () => {
    const result = loginSchema.safeParse({ email: "a@b.co", password: "", rememberMe: false });
    expect(messagesFor(result, "password")).toContain("Enter your password");
  });
});

describe("forgotPasswordSchema", () => {
  it("requires an email", () => {
    const result = forgotPasswordSchema.safeParse({ email: "" });
    expect(messagesFor(result, "email")).toContain("Enter your email address");
  });
});

describe("resetPasswordSchema", () => {
  it("accepts matching strong passwords", () => {
    expect(
      resetPasswordSchema.safeParse({ password: "Kitty2026", confirmPassword: "Kitty2026" }).success,
    ).toBe(true);
  });

  it("rejects mismatched passwords", () => {
    const result = resetPasswordSchema.safeParse({
      password: "Kitty2026",
      confirmPassword: "Kitty2027",
    });
    expect(messagesFor(result, "confirmPassword")).toContain("Passwords do not match");
  });
});
