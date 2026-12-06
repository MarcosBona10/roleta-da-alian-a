<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Mascot artwork (alliance crest) uses a CDN asset pointer; tiger "fight" animates clipped overlays of the same image so no separate layers are needed.
- Background music uses one root-level HTML audio player with a CDN pointer, gesture-based playback and a saved mute preference so navigation never restarts or duplicates the track.
- Room data is read only through PIN-verifying database RPCs; the public directory exposes names and slugs only, preventing direct-table access from bypassing the gate.
- Active rooms refresh a single PIN-verified snapshot every two seconds instead of public realtime subscriptions, keeping private room data protected across all updates.
- Per-room crest is stored as a small resized WebP data URL via PIN-checked RPC (admin_brasao) and read via room-password RPC (sala_brasao), fetched separately from the 2s snapshot to keep polling light.
- Interface translations use a bundled catalog and a root locale provider; browser detection and saved preferences run after hydration to preserve SSR consistency, while player and room state survive language changes.
- Language selector lives in the shared Header; room help text is translated catalog rows keyed by the Portuguese source text.

- Participant ranks are display-only data; all administrative mutations still verify the PIN server-side to prevent self-declared ranks granting access.
- Room-scoped nickname removal timeouts are checked under the alliance row lock in insert RPCs; PIN-verified manual insertion clears them atomically to prevent concurrent rejoin bypasses.
- Store the winner rank in history at draw time and carry slice ranks in the spin snapshot so labels survive participant changes.
- Room clocks initialize after hydration and use the pure room-clock formatter for one shared instant in a fixed server offset and the browser time zone; neon pulses use semantic CSS tokens and honor reduced motion.
- The room crest opens in a full-size lightbox dialog on click (outside click and Esc close it); uploaded crests are resized to a 720px max edge so the expanded view stays legible.
