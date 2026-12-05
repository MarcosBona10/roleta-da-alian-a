import { describe, expect, it } from "vitest";
import { formatRoomTimes } from "./room-clock";

describe("Room clock", () => {
  it("shows 04:00 on the UTC−2 server when Brasília shows 03:00", () => {
    expect(formatRoomTimes(new Date("2026-12-05T06:00:00Z"), "pt-BR", "America/Sao_Paulo"))
      .toEqual({ server: "04:00:00", local: "03:00:00" });
  });
  it("keeps UTC−2 fixed across local daylight-saving changes and midnight", () => {
    expect(formatRoomTimes(new Date("2026-07-05T01:15:30Z"), "en", "America/New_York"))
      .toEqual({ server: "23:15:30", local: "21:15:30" });
  });
});