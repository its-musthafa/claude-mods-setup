# Prompt for a Claude running on a server

Paste this into the Claude Code session on the server.

````text
Set up my Claude Code mods and status line from my GitHub repo.

Repo: https://github.com/its-musthafa/claude-mods-setup (private; clone with `gh repo clone its-musthafa/claude-mods-setup` or SSH `git@github.com:its-musthafa/claude-mods-setup.git`; if clone fails, tell me what auth is missing and wait; do not create keys or tokens without asking).

Steps:
1. Check prerequisites: `claude --version` (2.1+), `node -v` (18+), `git`. Report anything missing before proceeding.
2. Clone the repo into ~/claude-mods-setup (or `git pull` if it exists). Read README.md and docs/mods.md first.
3. Read install.sh fully before running it. It writes to ~/.claude (statusline/, my-mods/, settings.json statusLine) and installs plugins. Tell me if anything in it looks wrong for this server.
4. Run ./install.sh. If a plugin fails to install, report the exact error; don't work around it by editing the repo.
5. Verify using the "Verify" section of README.md and show me the output of `claude plugin list`.
6. Tell me to restart Claude Code, and list anything I need to do by hand (e.g. enabling next-steps in /config).

Rules: don't touch anything outside ~/.claude and the clone dir, don't change existing settings.json keys other than adding statusLine (install.sh leaves an existing one alone), don't commit or push to the repo, and keep caveman/ponytail modes as the plugins set them.
````
