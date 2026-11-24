import { beforeEach, describe, expect, it, vi } from "vitest";
const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
import { accessRoom, deleteRoom, listRooms } from "./rooms";

describe("PIN-protected rooms", () => {
  beforeEach(() => rpc.mockReset());
  it("returns every available room for the total and directory", async () => {
    rpc.mockResolvedValue({ data: [{ nome: "Aliança A", slug: "aa" }, { nome: "Aliança B", slug: "bb" }], error: null });
    const rooms = await listRooms();
    expect(rooms).toHaveLength(2);
    expect(rooms.map((r) => r.slug)).toEqual(["aa", "bb"]);
    expect(rpc).toHaveBeenCalledWith("listar_salas");
  });
  it("rejects room access when the server rejects its PIN", async () => {
    rpc.mockResolvedValue({ data: null, error: new Error("PIN inválido") });
    await expect(accessRoom("aa", "incorrect")).rejects.toThrow("PIN inválido");
    expect(rpc).toHaveBeenCalledWith("acessar_sala", { _slug: "aa", _pin: "incorrect" });
  });
  it("does not report a deletion as successful without PIN validation", async () => {
    rpc.mockResolvedValue({ error: new Error("PIN inválido") });
    await expect(deleteRoom("aa", "incorrect")).rejects.toThrow("PIN inválido");
    expect(rpc).toHaveBeenCalledWith("admin_apagar", { _slug: "aa", _pin: "incorrect" });
  });
  it("submits the validated PIN for the room-specific deletion", async () => {
    rpc.mockResolvedValue({ error: null });
    await expect(deleteRoom("aa", "valid-test-pin")).resolves.toBeUndefined();
    expect(rpc).toHaveBeenCalledWith("admin_apagar", { _slug: "aa", _pin: "valid-test-pin" });
  });
});