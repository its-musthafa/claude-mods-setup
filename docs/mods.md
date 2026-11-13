# Mods

Installed by `install.sh` at user scope. "Model calls" means extra API usage beyond your normal turns.

| Plugin | Source | What it does | Model calls | Notes |
|--------|--------|--------------|-------------|-------|
| caveman | JuliusBrussee/caveman | Terse reply mode, writes `~/.claude/.caveman-active` (shown as 🪨 in the status line) | none | |
| ponytail | DietrichGebert/ponytail | Minimal-code mode, writes `.ponytail-active` (🐴) | none | |
| where-am-i | claude-code-mods | 3-row recap above the prompt: goal, doing now, waiting on you, next | **1 Haiku call per turn** | Turn it off if cost matters |
| agent-radar | claude-code-mods | One live line per running subagent; `/radar` | none | |
| browser-lanes | claude-code-mods | Shows who holds the Playwright browser; `/browser clean` | none | Unix tools (`ps`, `lsof`, `kill`). Useless on a headless server without Playwright |
| replay-theater | claude-code-mods | Step through the last turn's edits one diff at a time | none | |
| blast-radius | claude-code-mods | Holds risky **Bash** commands and shows what they'd change | none | Guards the Bash tool only, not PowerShell. Held commands auto-cancel after 60s |
| switchboard | claude-code-mods | Per-subagent model picker, `/route` shows cost | none by default | `picker` is `off`; turning on `openai` or `jev` sends subagent labels to an external API and needs a key |
| snake | claude-code-mods | Snake in a pane while Claude works; `/snake` | none | Opt-in, opens nothing until used |
| next-steps | `my-mods` (fork) | 2-3 suggested next prompts after each turn | none until enabled | Off by default. Enable in `/config`; then 1 Haiku call per substantial turn |

## Deliberately not installed

Skipped after review (not needed, platform-specific, or add cost/keys): mission-control, cache-clock, openai-balance, review-watch, glance, merge-gate, rulebook-guard, session-saver, reels, now-playing (macOS only), md-preview, last-prompt-title. Installed-but-disabled locally and left out here: context-bar, token-weather, usage-meter, prayer-times (needs latitude/longitude).

## Pinning

`hamzafer/claude-code-mods` is third-party code that runs hooks inside Claude Code, so `install.sh` checks out the commit that was reviewed:

```
11abba8c305b0d7563e1c89254c6d5e708746b47
```

Claude Code may refresh the marketplace checkout later. Installed plugin versions don't change until you run `claude plugin update <name>`, so don't update blindly.

caveman and ponytail are installed at whatever their latest version is.

## Updating a pinned mod

1. Read the upstream diff since the pinned commit.
2. Change `MODS_SHA` in `install.sh`.
3. Re-run `./install.sh`, then `claude plugin update <name>@claude-code-mods`.

## Design notes

- **Status line over a band mod.** A stack of ~9 bands above the prompt felt cluttered, so usage lives in the status line under the prompt and the area above stays clear for messages and questions. An above-prompt `hud` mod existed and was retired in favor of `statusline/hud.mjs`.
- **next-steps fork.** Upstream calls Haiku after every turn. The fork adds an `enabled` option (default false) so nothing is spent until you opt in.
- **Mods can't restyle Claude Code's own chrome** (the `auto mode on` line, the transcript). Status-line trailing whitespace is trimmed by the host; spacing is whole terminal rows only.
