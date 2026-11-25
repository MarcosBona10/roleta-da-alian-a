import { beforeEach, describe, expect, it, vi } from "vitest";
const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
import { accessRoom, deleteRoom, isAdminPin, isMasterKey, isRoomPassword, MAX_PARTICIPANTES } from "./rooms";

describe("room credentials", () => {
  beforeEach(() => rpc.mockReset());
  it("room password is exactly 6 characters without spaces", () => {
    expect(isRoomPassword("ab12C!")).toBe(true);
    expect(isRoomPassword("ab12C")).toBe(false);
    expect(isRoomPassword("ab 12C")).toBe(false);
    expect(isRoomPassword("ab12C!x")).toBe(false);
  });
  it("R4/R5 PIN is exactly 6 digits", () => {
    expect(isAdminPin("123456")).toBe(true);
    expect(isAdminPin("12345a")).toBe(false);
    expect(isAdminPin("12345")).toBe(false);
  });
  it("R5 master key has no spaces", () => {
    expect(isMasterKey("mestra99")).toBe(true);
    expect(isMasterKey("mes tra")).toBe(false);
  });
  it("wheel holds at most 100 nicknames", () => expect(MAX_PARTICIPANTES).toBe(100));
  it("rejects room access with a wrong password", async () => {
    rpc.mockResolvedValue({ data: null, error: new Error("Senha da sala inválida") });
    await expect(accessRoom("aa", "xxxxxx")).rejects.toThrow("Senha da sala inválida");
  });
  it("deleting a room uses the R5 master key", async () => {
    rpc.mockResolvedValue({ data: null, error: null });
    await deleteRoom("aa", "mestra99");
    expect(rpc).toHaveBeenCalledWith("r5_apagar", { _slug: "aa", _mestra: "mestra99" });
  });
});
