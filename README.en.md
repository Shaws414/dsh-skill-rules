# dsh-skill-rules

[中文](README.md) · [English](README.en.md)

Adds a **Skills & rules** panel to the DeepSeek Harness sidebar:

- **Skills**: lists the skills actually visible to the current session, grouped by source, with search, filters and a per-skill switch; expand a row to read its `SKILL.md`.
- **Rules**: shows the global and project AGENTS.md chain in load order, editable in place, with the option to create a missing `AGENTS.md`.

## Install

Requires DeepSeek Harness `>= 0.2.2-rc.5` and Node.js `>= 22`.

From GitHub:

```bash
dsh plugin --profile desktop add github:Shaws414/dsh-skill-rules
```

Enable `dsh-skill-rules` on the **Plugins** page, then reload the page once — the **Skills & rules** icon appears in the sidebar. If an older local copy is installed, remove it first:

```bash
dsh plugin --profile desktop remove dsh-skill-rules
```

From a local directory (development): choose the directory in **Plugins → Add plugin**, or let an agent call `plugin_manager`'s `install_bundle` with the absolute path. Client and Host both activate with the plugin; no restart is needed.

## Publishing to GitHub

- [docs/UPLOAD.md](docs/UPLOAD.md): create the repository and upload through the browser;
- [docs/API-UPLOAD.md](docs/API-UPLOAD.md): when `github.com` is slow, publish through `api.github.com` with `scripts/publish-github.mjs`.

## How the switches work

DSH has no "enabled skills" list; visibility is controlled by two official `SKILL.md` frontmatter fields:

```yaml
disable-model-invocation: true   # keep it out of the model catalog
user-invocable: false            # keep it out of the / slash menu
```

Enabling a skill deletes both keys (allowed by default); disabling writes `true/false`.

For read-only skills packed inside `app.asar` that the user directory can still override, the panel creates a same-named placeholder under `~/.dsh/skills/<name>/`. Under the `dsh-skill-filesystem` priority rules the user directory (rank 400) overrides the built-in directory (rank 600), so those skills are hidden; enabling deletes the placeholder. Placeholders carry a `.dsh-skill-rules.json` marker, and the panel only cleans up placeholders it created itself.

Skills registered by a plugin at runtime have no file path (for example `office`, `office-docx`), so they cannot be toggled individually: there is no writable file and no user-directory override. The panel marks them read-only and explains why.

## Where AGENTS.md actually lives

Not one file, but a chain:

- Global: `~/.dsh/AGENTS.md`, then `~/.agents/AGENTS.md`.
- Project: from the project root (nearest ancestor containing `.git`, otherwise the current directory) down to the working directory, reading `AGENTS.md`, `CLAUDE.md`, `AGENTS.local.md`, `CLAUDE.local.md` at each level when present.

So it is neither one file per session nor workspace-only: user-level files apply to every workspace, and project-level files stack by directory depth. The panel lists this chain in the order it is actually loaded.

## When changes take effect

- Skill switches: when the next turn reloads the skill catalog.
- AGENTS.md saves: always in a new session; in the current session, after the next successful file read or edit, or after resuming the session.

## Limitations

- Skills registered at runtime without a file path cannot be disabled.
- Rule files are never deleted, only edited.
- Rule files are capped at 1 MiB.
- Project-root detection only looks for `.git`.

## Files

- `index.js` — Host: skill catalog reads, frontmatter/placeholder toggles, AGENTS.md chain reads and writes, `/skill-rules/api`.
- `client.js` — browser: sidebar entry and main panel.
- `cordis.patch.yml` — bundle insertion.
- `locale/*.json` — plugin-list title, description and detail entry.
- `docs/DETAIL.md` — extra notes (no `meta.detail` is declared, so the detail page shows this README).

## License

MIT
