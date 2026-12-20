import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { LoginForm } from "@/components/auth/login-form";
import { ApiError, loginUser } from "@/services/auth.service";

const push = jest.fn();
const refresh = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh }),
}));

jest.mock("@/services/auth.service", () => ({
  ...jest.requireActual("@/services/auth.service"),
  loginUser: jest.fn(),
}));

const mockedLogin = jest.mocked(loginUser);

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Email"), "lahari@example.com");
  await user.type(screen.getByLabelText("Password"), "Kitty2026");
  await user.click(screen.getByRole("button", { name: "Log in" }));
}

describe("LoginForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows validation errors when submitted empty", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("Enter your email address")).toBeInTheDocument();
    expect(screen.getByText("Enter your password")).toBeInTheDocument();
    expect(mockedLogin).not.toHaveBeenCalled();
  });

  it("logs in and goes to the dashboard", async () => {
    mockedLogin.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<LoginForm />);

    await fillAndSubmit(user);

    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
    expect(mockedLogin).toHaveBeenCalledWith({
      email: "lahari@example.com",
      password: "Kitty2026",
      rememberMe: false,
    });
  });

  it("returns to the invitation after logging in", async () => {
    mockedLogin.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<LoginForm invite="GOA2026" />);

    await fillAndSubmit(user);

    await waitFor(() => expect(push).toHaveBeenCalledWith("/invite/GOA2026"));
  });

  it("shows a clear message when the credentials are wrong", async () => {
    mockedLogin.mockRejectedValue(new ApiError("Unauthorized", 401));
    const user = userEvent.setup();
    render(<LoginForm />);

    await fillAndSubmit(user);

    expect(await screen.findByText("Incorrect email or password.")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("keeps the invitation on the register link", () => {
    render(<LoginForm invite="GOA2026" />);

    expect(screen.getByRole("link", { name: "Create an account" })).toHaveAttribute(
      "href",
      "/register?invite=GOA2026",
    );
  });

  it("toggles password visibility", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    const password = screen.getByLabelText("Password");
    expect(password).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");

    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(password).toHaveAttribute("type", "password");
  });
});
