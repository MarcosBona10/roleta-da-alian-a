// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import postgres from "postgres";
import { z } from "zod";

const connection = process.env['SUPABASE_DB_URL'];
const db = connection ? postgres(connection, { max: 1, prepare: false }) : null;
const apiUrl = import.meta.env['VITE_SUPABASE_URL'];
const apiKey = import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
const snapshotSchema = z.object({ alianca: z.object({ id: z.string() }), participantes: z.array(z.object({ id: z.string(), nickname: z.string(), patente: z.string().nullable() })), historico: z.array(z.object({ nickname: z.string(), patente: z.string().nullable() })) });
async function rpc(fn: string, args: Record<string, unknown>): Promise<unknown> {
  const response = await fetch(`${apiUrl}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: apiKey, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  const text = await response.text();
  if (!response.ok) {
    const body = z.object({ message: z.string() }).safeParse(JSON.parse(text));
    throw new Error(body.success ? body.data.message : 'RPC test failed');
  }
  return text ? JSON.parse(text) as unknown : null;
}
const adminArgs = (slug: string) => ({ _slug: slug, _pin: '826491' });
const join = (slug: string, nick: string, rank = 'R1') => rpc('participar_com_patente', { _slug: slug, _senha: 'room99', _nick: nick, _patente: rank });
const snapshot = async (slug: string) => snapshotSchema.parse(await rpc('acessar_sala', { _slug: slug, _pin: 'room99' }));
async function fixture(run: (slug: string, id: string) => Promise<void>) {
  const slug = `test-rules-${crypto.randomUUID().slice(0, 8)}`;
  await rpc('criar_sala', { _nome: 'Rule test', _slug: slug, _senha: 'room99', _pin: '826491', _mestra: 'master99' });
  try { await run(slug, (await snapshot(slug)).alianca.id); }
  finally { await rpc('r5_apagar', { _slug: slug, _mestra: 'master99' }); }
}
async function remove(slug: string) {
  const part = (await snapshot(slug)).participantes[0];
  if (!part) throw new Error('Missing fixture participant');
  await rpc('admin_remover', { ...adminArgs(slug), _participante: part.id });
}
afterAll(async () => { await db?.end(); });
describe.skipIf(!db || !apiUrl || !apiKey)('live room rules (temporary rooms cleaned up)', () => {
  it.each(['R1','R2','R3','R4','R5'])('stores %s without granting admin permissions', async (rank) => {
    await fixture(async (slug) => {
      await join(slug, 'Player', rank);
      expect((await snapshot(slug)).participantes[0]?.patente).toBe(rank);
      await expect(rpc('admin_limpar', { _slug: slug, _pin: 'wrong' })).rejects.toThrow('PIN inválido');
      expect((await snapshot(slug)).participantes).toHaveLength(1);
    });
  }, 20000);
  it('removal blocks the same trimmed, case-insensitive nickname for one hour', async () => {
    await fixture(async (slug, id) => {
      await join(slug, 'Player'); await remove(slug);
      if (!db) throw new Error('Missing test connection');
      const [row] = await db`select extract(epoch from (bloqueado_ate-now())) as seconds from public.participante_bloqueios where alianca_id=${id}`;
      const seconds = Number(row?.['seconds']);
      expect(seconds).toBeGreaterThan(3590); expect(seconds).toBeLessThanOrEqual(3600);
      await expect(join(slug,'  pLaYeR  ')).rejects.toThrow('Reinscrição temporariamente indisponível');
    });
  }, 20000);
  it('PIN-verified manual insertion cancels the removal block', async () => {
    await fixture(async (slug,id) => {
      await join(slug,'Player'); await remove(slug);
      await expect(rpc('admin_adicionar_com_patente',{ _slug:slug,_pin:'wrong',_nick:'Player',_patente:'R5' })).rejects.toThrow('PIN inválido');
      await rpc('admin_adicionar_com_patente',{ ...adminArgs(slug),_nick:'PLAYER',_patente:'R4' });
      if (!db) throw new Error('Missing test connection');
      const [row] = await db`select count(*)::int as total from public.participante_bloqueios where alianca_id=${id}`;
      expect(row?.['total']).toBe(0);
      expect((await snapshot(slug)).participantes[0]?.patente).toBe('R4');
    });
  }, 20000);
  it('bulk removal also blocks removed nicknames', async () => {
    await fixture(async (slug) => {
      await join(slug,'Player'); await join(slug,'Other');
      await rpc('admin_limpar',adminArgs(slug));
      expect((await snapshot(slug)).participantes).toHaveLength(0);
      await expect(join(slug,'Player')).rejects.toThrow('Reinscrição temporariamente indisponível');
      await expect(join(slug,'Other')).rejects.toThrow('Reinscrição temporariamente indisponível');
    });
  }, 20000);
  it('never blocks the same nickname in another alliance', async () => {
    await fixture(async (slug) => {
      await join(slug,'Player'); await remove(slug);
      await fixture(async (other) => {
        await join(other,'Player','R3');
        expect((await snapshot(other)).participantes[0]?.patente).toBe('R3');
      });
    });
  }, 20000);
  it('retains the 100-nickname limit', async () => {
    await fixture(async (slug) => {
      for (let i=0;i<100;i++) await rpc('admin_adicionar_com_patente',{ ...adminArgs(slug),_nick:`Player${i}`,_patente:'R1' });
      expect((await snapshot(slug)).participantes).toHaveLength(100);
      await expect(join(slug,'Extra')).rejects.toThrow('máximo 100');
    });
  }, 120000);
  it('stores winner rank and prevents immediate repeats', async () => {
    await fixture(async (slug) => {
      await join(slug,'Player','R5'); await join(slug,'Other','R2');
      const first = await rpc('admin_girar',adminArgs(slug));
      const second = await rpc('admin_girar',adminArgs(slug));
      expect(first).not.toBe(second);
      const data = await snapshot(slug);
      expect(data.historico).toHaveLength(2);
      for (const row of data.historico) expect(row.patente).toBe(data.participantes.find((p) => p.nickname===row.nickname)?.patente);
      await expect(rpc('admin_girar',adminArgs(slug))).rejects.toThrow('Sorteio temporariamente indisponível');
    });
  }, 20000);
  it('legacy public and internal insert paths cannot bypass the password', async () => {
    if (!db) throw new Error('Missing test connection');
    const [row] = await db`select has_function_privilege('anon','public.participar(text,text)','EXECUTE') as legacy,has_function_privilege('anon','public._inserir_nick(uuid,text)','EXECUTE') as internal`;
    expect(row?.['legacy']).toBe(false); expect(row?.['internal']).toBe(false);
  });
});
