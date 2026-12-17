import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const rpc = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));

import { WhatsAppGate } from "./WhatsAppGate";

const tree = (
  <WhatsAppGate afterGate={<button>Continuar figurinha</button>}>
    <p>Home</p>
  </WhatsAppGate>
);

describe("WhatsAppGate + figurinha nova", () => {
  beforeEach(() => { sessionStorage.clear(); rpc.mockReset(); });

  it("não mostra a figurinha enquanto o WhatsApp não foi informado, e mostra depois de salvar", async () => {
    rpc.mockImplementation((name: string) => Promise.resolve(name === "my_phone_status" ? { data: false, error: null } : { data: null, error: null }));
    render(tree);
    await screen.findByLabelText("WhatsApp com DDD");
    expect(screen.queryByText("Continuar figurinha")).toBeNull();

    fireEvent.change(screen.getByLabelText("WhatsApp com DDD"), { target: { value: "83999999999" } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const btn = await screen.findByText("Continuar figurinha");
    expect(btn.closest("[inert]")).toBeNull();
    expect(rpc).toHaveBeenCalledWith("update_my_whatsapp", { _phone: "5583999999999" });
  });

  it("mostra a figurinha direto para quem já tem WhatsApp", async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    render(tree);
    await waitFor(() => expect(screen.getByText("Continuar figurinha")).toBeTruthy());
  });
});
