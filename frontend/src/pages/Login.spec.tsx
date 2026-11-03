import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Login from "./Login";

const mocks = vi.hoisted(() => ({ login: vi.fn() }));
vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ login: mocks.login }) }));

describe("login flow", () => {
  beforeEach(() => mocks.login.mockReset().mockResolvedValue({ id: "user-1" }));

  it("submits credentials through the auth context and opens the dashboard", async () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<div>Dashboard loaded</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "alex@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret123" } });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => expect(mocks.login).toHaveBeenCalledWith({ email: "alex@example.com", password: "secret123" }));
    expect(await screen.findByText("Dashboard loaded")).toBeInTheDocument();
  });
});
