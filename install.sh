#!/usr/bin/env bash
# Sets up the Claude Code mods + status line from this repo. Safe to re-run.
# Honors CLAUDE_CONFIG_DIR (default ~/.claude).
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CFG="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"

# hamzafer/claude-code-mods is third-party code that runs inside Claude Code.
# Pinned to the commit that was reviewed; bump deliberately (see docs/mods.md).
MODS_SHA=11abba8c305b0d7563e1c89254c6d5e708746b47

for bin in node git claude; do
  command -v "$bin" >/dev/null || { echo "missing: $bin" >&2; exit 1; }
done

say() { printf '\n==> %s\n' "$*"; }

say "Status line + local mods -> $CFG"
mkdir -p "$CFG/statusline" "$CFG/my-mods"
cp "$REPO/statusline/hud.mjs" "$CFG/statusline/hud.mjs"
cp -r "$REPO/my-mods/." "$CFG/my-mods/"

say "Marketplaces"
add_market() { # name source
  if claude plugin marketplace list 2>/dev/null | grep -q "$1"; then echo "have $1"
  else claude plugin marketplace add "$2"; fi
}
add_market caveman https://github.com/JuliusBrussee/caveman.git
add_market ponytail https://github.com/DietrichGebert/ponytail.git
add_market claude-code-mods https://github.com/hamzafer/claude-code-mods.git
add_market my-mods "$CFG/my-mods"

say "Pin claude-code-mods to ${MODS_SHA:0:7}"
M="$CFG/plugins/marketplaces/claude-code-mods"
git -C "$M" fetch -q origin "$MODS_SHA" 2>/dev/null || git -C "$M" fetch -q --unshallow origin
git -C "$M" checkout -q --detach "$MODS_SHA"

say "Plugins"
for p in \
  caveman@caveman ponytail@ponytail \
  where-am-i@claude-code-mods agent-radar@claude-code-mods browser-lanes@claude-code-mods \
  replay-theater@claude-code-mods blast-radius@claude-code-mods switchboard@claude-code-mods \
  snake@claude-code-mods next-steps@my-mods
do
  claude plugin install "$p" || echo "!! failed: $p" >&2
done

say "statusLine in $CFG/settings.json"
CFG="$CFG" node -e '
const fs = require("fs"), path = require("path")
const f = path.join(process.env.CFG, "settings.json")
const s = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}
if (s.statusLine) { console.log("statusLine already set, leaving it:", JSON.stringify(s.statusLine)); process.exit() }
if (fs.existsSync(f)) fs.copyFileSync(f, f + ".bak-mods")
s.statusLine = { type: "command", command: `node "${path.join(process.env.CFG, "statusline", "hud.mjs")}"`, refreshInterval: 30 }
fs.writeFileSync(f, JSON.stringify(s, null, 2) + "\n")
console.log("statusLine written")
'

say "Done. Restart Claude Code, then run: claude plugin list"
