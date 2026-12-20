import { getPasswordStrength } from "@/lib/password-strength";

describe("getPasswordStrength", () => {
  it("rates an empty password as too weak", () => {
    expect(getPasswordStrength("")).toMatchObject({ score: 0, label: "Too weak" });
  });

  it("never rates a short password above weak", () => {
    expect(getPasswordStrength("Ab1")).toMatchObject({ score: 1, label: "Weak" });
  });

  it("rates a password that is missing a character type as fair", () => {
    expect(getPasswordStrength("kittykitty")).toMatchObject({ score: 2, label: "Fair" });
  });

  it("rates a password that meets every rule as good", () => {
    expect(getPasswordStrength("Kitty2026")).toMatchObject({ score: 3, label: "Good" });
  });

  it("rates a long password that meets every rule as strong", () => {
    expect(getPasswordStrength("Kitty2026Kitty")).toMatchObject({ score: 4, label: "Strong" });
  });

  it("rates a password with a symbol as strong", () => {
    expect(getPasswordStrength("Kitty#2026")).toMatchObject({ score: 4, label: "Strong" });
  });

  it("reports each rule as passed or not", () => {
    const { checks } = getPasswordStrength("kitty");
    expect(checks.map((check) => [check.id, check.passed])).toEqual([
      ["length", false],
      ["lowercase", true],
      ["uppercase", false],
      ["number", false],
    ]);
  });
});
