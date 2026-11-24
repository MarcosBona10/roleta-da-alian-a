import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

const snapshotSchema = z.object({
  alianca: z.object({
    id: z.string(), nome: z.string(), slug: z.string(),
    spin_id: z.string().nullable(), spin_at: z.string().nullable(),
    spin_count: z.number().nullable(), spin_index: z.number().nullable(), spin_winner: z.string().nullable(),
  }),
  participantes: z.array(z.object({ id: z.string(), nickname: z.string(), created_at: z.string() })),
  historico: z.array(z.object({ id: z.string(), nickname: z.string(), sorteado_em: z.string() })),
});

export async function listRooms() {
  const { data, error } = await supabase.rpc("listar_salas");
  if (error) throw error;
  return data ?? [];
}

export async function accessRoom(slug: string, pin: string) {
  const { data, error } = await supabase.rpc("acessar_sala", { _slug: slug, _pin: pin });
  if (error) throw error;
  return snapshotSchema.parse(data);
}

export async function deleteRoom(slug: string, pin: string) {
  const { error } = await supabase.rpc("admin_apagar", { _slug: slug, _pin: pin });
  if (error) throw error;
}