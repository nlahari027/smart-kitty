import { render, screen } from "@testing-library/react";

import { AppSidebar } from "@/components/layout/app-sidebar";

jest.mock("next/navigation", () => ({
  usePathname: () => "/my-pools",
}));

describe("AppSidebar", () => {
  it("renders every primary navigation link", () => {
    render(<AppSidebar />);

    [
      "Overview",
      "My Pools",
      "Create Pool",
      "Invitations",
      "Notifications",
      "Settings",
      "Help & Support",
    ].forEach((label) => {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
    });
  });

  it("marks only the current page as active", () => {
    render(<AppSidebar />);

    expect(screen.getByRole("link", { name: "My Pools" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Overview" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("offers a way to log out", () => {
    render(<AppSidebar />);

    expect(screen.getByRole("link", { name: "Log out" })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});
