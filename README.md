# claude-mods-setup

My Claude Code terminal setup, reproducible on any machine: a one-row status line plus a vetted set of mods.

```
🪨 🐴   │   ctx ▰▰▱▱▱▱ 34%   $1.20   │   5h ▰▱▱▱▱▱ 12% ↻ 3h40   7d ▰▰▱▱▱▱ 31% ↻ 4d2h
───────────────────────────────────────────────────────────────────────────────────────
```

## What you get

| Piece | What it is |
|-------|------------|
| `statusline/hud.mjs` | Status line under the prompt: caveman/ponytail badges, context bar, session cost, 5h/7d plan limits with reset countdowns. Plain Node, no dependencies. |
| `my-mods/next-steps` | Fork of [hamzafer's next-steps](https://github.com/hamzafer/claude-code-mods), **off by default** so it makes no model calls until you enable it in `/config`. |
| Third-party plugins | `caveman`, `ponytail`, and 7 mods from [hamzafer/claude-code-mods](https://github.com/hamzafer/claude-code-mods) (pinned to a reviewed commit). Details and costs in [docs/mods.md](docs/mods.md). |

## Requirements

- Claude Code 2.1+ (`claude --version`), logged in
- `node` 18+, `git`, `bash`
- Linux or macOS (Windows works for everything except running `install.sh`; use Git Bash)

## Install

```bash
git clone git@github.com:its-musthafa/claude-mods-setup.git
cd claude-mods-setup
./install.sh
```

Then restart Claude Code. The script is idempotent: re-run it any time.

What it does: copies the status line and `my-mods` into `~/.claude`, adds four marketplaces, pins `claude-code-mods` to the reviewed commit, installs the plugins at user scope, and sets `statusLine` in `~/.claude/settings.json` (backs it up to `settings.json.bak-mods`; leaves an existing `statusLine` alone).

Set `CLAUDE_CONFIG_DIR` to install somewhere other than `~/.claude`.

## Verify

```bash
claude plugin list          # 10 plugins, all "enabled", none failed
ls ~/.claude/statusline/hud.mjs ~/.claude/my-mods/next-steps
echo '{"context_window":{"used_percentage":40},"cost":{"total_cost_usd":1.5}}' | node ~/.claude/statusline/hud.mjs
```

The last command should print a row with a context bar and `$1.50`.

## Updating

- This repo: `git pull && ./install.sh`
- A mod: review upstream first, then bump `MODS_SHA` in `install.sh` (see [docs/mods.md](docs/mods.md#updating-a-pinned-mod))

## Layout

```
install.sh              idempotent installer
statusline/hud.mjs      status line script
my-mods/                local marketplace (next-steps fork)
docs/mods.md            every mod: what it does, cost, platform limits
docs/server-agent-prompt.md   prompt to hand a Claude running on a server
```

## Licence

`my-mods/next-steps` is MIT (Hamza Zafar), see its `LICENSE`. The rest is unlicensed personal config.
