import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { ApiError, requestPasswordReset, resetPassword } from "@/services/auth.service";

jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

jest.mock("@/services/auth.service", () => ({
  ...jest.requireActual("@/services/auth.service"),
  requestPasswordReset: jest.fn(),
  resetPassword: jest.fn(),
}));

const mockedRequest = jest.mocked(requestPasswordReset);
const mockedReset = jest.mocked(resetPassword);

describe("ForgotPasswordForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("validates the email before sending", async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordForm />);

    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByText("Enter your email address")).toBeInTheDocument();
    expect(mockedRequest).not.toHaveBeenCalled();
  });

  it("confirms the email was sent and throttles resending", async () => {
    mockedRequest.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<ForgotPasswordForm />);

    await user.type(screen.getByLabelText("Email"), "lahari@example.com");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByText("Check your email")).toBeInTheDocument();
    expect(mockedRequest).toHaveBeenCalledWith("lahari@example.com");
    expect(screen.getByRole("button", { name: /Resend in \d+s/ })).toBeDisabled();
  });
});

describe("ResetPasswordForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("explains when the link has no token", () => {
    render(<ResetPasswordForm />);

    expect(screen.getByText("This reset link will not work")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Request a new link" })).toHaveAttribute(
      "href",
      "/forgot-password",
    );
  });

  it("updates the password and offers a way back to login", async () => {
    mockedReset.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<ResetPasswordForm token="abc123" />);

    await user.type(screen.getByLabelText("New password"), "Kitty2026");
    await user.type(screen.getByLabelText("Confirm new password"), "Kitty2026");
    await user.click(screen.getByRole("button", { name: "Update password" }));

    expect(await screen.findByText("Password updated")).toBeInTheDocument();
    expect(mockedReset).toHaveBeenCalledWith("abc123", "Kitty2026");
    expect(screen.getByRole("link", { name: "Go to log in" })).toHaveAttribute("href", "/login");
  });

  it("shows the expired-link state when the token is rejected", async () => {
    mockedReset.mockRejectedValue(new ApiError("Expired", 410, "INVALID_TOKEN"));
    const user = userEvent.setup();
    render(<ResetPasswordForm token="old" />);

    await user.type(screen.getByLabelText("New password"), "Kitty2026");
    await user.type(screen.getByLabelText("Confirm new password"), "Kitty2026");
    await user.click(screen.getByRole("button", { name: "Update password" }));

    await waitFor(() =>
      expect(screen.getByText("This reset link will not work")).toBeInTheDocument(),
    );
  });
});
