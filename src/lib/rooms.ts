import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const MAX_PARTICIPANTES = 100;
export const patentes = ["R1", "R2", "R3", "R4", "R5"] as const;
export type Patente = typeof patentes[number];
const patenteSchema = z.enum(patentes).nullable().default(null);

const snapshotSchema = z.object({
  alianca: z.object({
    id: z.string(), nome: z.string(), slug: z.string(),
    spin_id: z.string().nullable(), spin_at: z.string().nullable(),
    spin_count: z.number().nullable(), spin_index: z.number().nullable(), spin_winner: z.string().nullable(),
    inscricoes_abertas: z.boolean(),
  }),
  participantes: z.array(z.object({ id: z.string(), nickname: z.string(), patente: patenteSchema, created_at: z.string() })),
  historico: z.array(z.object({ id: z.string(), nickname: z.string(), patente: patenteSchema, sorteado_em: z.string(), vip: z.string().nullable() })),
});
export type RoomSnapshot = z.infer<typeof snapshotSchema>;

/** Room password: exactly 6 non-space characters. */
export const isRoomPassword = (v: string) => /^\S{6}$/.test(v);
/** R4/R5 admin PIN: exactly 6 digits. */
export const isAdminPin = (v: string) => /^[0-9]{6}$/.test(v);
/** R5 master key: 6–32 non-space characters. */
export const isMasterKey = (v: string) => /^\S{6,32}$/.test(v);

async function call<T = unknown>(fn: string, args?: Record<string, unknown>): Promise<T> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.rpc as any)(fn, args);
  if (error) throw error;
  return data as T;
}

export async function roomInfo(slug: string) {
  const rows = await call<{ nome: string }[]>("sala_info", { _slug: slug });
  return rows?.[0] ?? null;
}
export const createRoom = (nome: string, slug: string, senha: string, pin: string, mestra: string) =>
  call<string>("criar_sala", { _nome: nome, _slug: slug, _senha: senha, _pin: pin, _mestra: mestra });
export async function accessRoom(slug: string, senha: string) {
  return snapshotSchema.parse(await call("acessar_sala", { _slug: slug, _pin: senha }));
}
export const joinRoom = (slug: string, senha: string, nick: string, patente: Patente) =>
  call<void>("participar_com_patente", { _slug: slug, _senha: senha, _nick: nick, _patente: patente });
export const addParticipant = (slug: string, pin: string, nick: string, patente: Patente) =>
  call<void>("admin_adicionar_com_patente", { _slug: slug, _pin: pin, _nick: nick, _patente: patente });
export const verifyAdmin = (slug: string, pin: string) => call<boolean>("admin_verificar", { _slug: slug, _pin: pin });
export const setRegistrations = (slug: string, pin: string, abertas: boolean) =>
  call<void>("admin_inscricoes", { _slug: slug, _pin: pin, _abertas: abertas });
export const setVip = (slug: string, pin: string, historico: string, vip: string) =>
  call<void>("admin_vip", { _slug: slug, _pin: pin, _historico: historico, _vip: vip });
export const changeAdminPin = (slug: string, mestra: string, novoPin: string) =>
  call<void>("r5_trocar_pin", { _slug: slug, _mestra: mestra, _novo_pin: novoPin });
export const deleteRoom = (slug: string, mestra: string) => call<void>("r5_apagar", { _slug: slug, _mestra: mestra });

export const roomCrest = (slug: string, senha: string) => call<string | null>("sala_brasao", { _slug: slug, _senha: senha });
export const setRoomCrest = (slug: string, pin: string, img: string | null) => call("admin_brasao", { _slug: slug, _pin: pin, _img: img ?? "" });
/** Shrinks an image file to a square-bounded WebP data URL (max 320px). */
export async function fileToCrest(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Escolha um arquivo de imagem");
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 320 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const context = c.getContext("2d");
  if (!context) { bmp.close(); throw new Error("Não foi possível processar a imagem"); }
  context.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c.toDataURL("image/webp", 0.85);
}
