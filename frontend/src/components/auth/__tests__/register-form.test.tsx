import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { RegisterForm } from "@/components/auth/register-form";
import { ApiError, registerUser } from "@/services/auth.service";

const push = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

jest.mock("@/services/auth.service", () => ({
  ...jest.requireActual("@/services/auth.service"),
  registerUser: jest.fn(),
}));

const mockedRegister = jest.mocked(registerUser);

async function fillForm(
  user: ReturnType<typeof userEvent.setup>,
  overrides: { confirm?: string; acceptTerms?: boolean } = {},
) {
  await user.type(screen.getByLabelText("Full name"), "Lahari N");
  await user.type(screen.getByLabelText("Email"), "lahari@example.com");
  await user.type(screen.getByLabelText("Password"), "Kitty2026");
  await user.type(screen.getByLabelText("Confirm password"), overrides.confirm ?? "Kitty2026");
  if (overrides.acceptTerms !== false) {
    await user.click(screen.getByRole("checkbox"));
  }
  await user.click(screen.getByRole("button", { name: "Create account" }));
}

describe("RegisterForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows the live password strength", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText("Password"), "Kitty2026");

    expect(screen.getByText("Good")).toBeInTheDocument();
  });

  it("flags passwords that do not match", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    await fillForm(user, { confirm: "Different2026" });

    expect(await screen.findByText("Passwords do not match")).toBeInTheDocument();
    expect(mockedRegister).not.toHaveBeenCalled();
  });

  it("requires the terms to be accepted", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    await fillForm(user, { acceptTerms: false });

    expect(
      await screen.findByText("Accept the Terms and Privacy Policy to continue"),
    ).toBeInTheDocument();
    expect(mockedRegister).not.toHaveBeenCalled();
  });

  it("registers and continues to email verification, keeping the invitation", async () => {
    mockedRegister.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<RegisterForm invite="GOA2026" />);

    await fillForm(user);

    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/verify-email?email=lahari%40example.com&invite=GOA2026"),
    );
    expect(mockedRegister).toHaveBeenCalledWith({
      fullName: "Lahari N",
      email: "lahari@example.com",
      password: "Kitty2026",
      invite: "GOA2026",
    });
  });

  it("shows an inline error when the email is already registered", async () => {
    mockedRegister.mockRejectedValue(new ApiError("Conflict", 409, "EMAIL_TAKEN"));
    const user = userEvent.setup();
    render(<RegisterForm />);

    await fillForm(user);

    expect(
      await screen.findByText("An account with this email already exists. Log in instead."),
    ).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});
