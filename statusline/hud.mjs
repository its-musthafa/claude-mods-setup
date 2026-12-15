// Status line: caveman/ponytail badges + context, cost and plan limits, one row under the prompt.
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const dir = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude')
const esc = (n, s) => `\x1b[${n}m${s}\x1b[0m`
const dim = s => esc(2, s)
const tone = p => (p >= 85 ? 31 : p >= 60 ? 33 : 32) // red, yellow, green
const BAR = 6
const bar = p => '▰'.repeat(Math.round((Math.min(Math.max(p, 0), 100) / 100) * BAR)).padEnd(BAR, '▱')
const SEP = dim('   │   ')

const left = secs => {
  const m = Math.max(0, Math.ceil(secs / 60))
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  return h < 24 ? `${h}h${String(m % 60).padStart(2, '0')}` : `${Math.floor(h / 24)}d${h % 24}h`
}

// A mode flag holds one word; anything outside [a-z0-9-] is dropped so a planted file can't inject escapes.
const mode = file => {
  try {
    return readFileSync(join(dir, file), 'utf8').split('\n')[0].toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20)
  } catch {
    return null
  }
}
const badge = (file, emoji) => {
  const m = mode(file)
  return m === null || m === 'off' ? null : m === '' || m === 'full' ? emoji : `${emoji} ${dim(m)}`
}

let input = {}
try {
  input = JSON.parse(readFileSync(0, 'utf8'))
} catch {}

const now = Date.now() / 1000
const pct = (label, p, resetsAt) => {
  const reset = resetsAt ? dim(` ↻ ${left(resetsAt - now)}`) : ''
  return `${dim(label + ' ')}${esc(tone(p), bar(p) + ' ' + Math.round(p) + '%')}${reset}`
}

// Prompt cache: time left before it expires.
const TTL = { '5m': 300, '1h': 3600 }
const cache = () => {
  const c = input.prompt_cache
  if (!c || c.caching_observed === false) return null
  const at = c.expires_at
  if (c.warm === false || !at || at <= now) return esc(31, 'cache expired')
  const low = TTL[c.ttl] && at - now < TTL[c.ttl] * 0.2
  return `${dim('cache ')}${esc(low ? 33 : 32, left(at - now))}`
}

const modes = [badge('.caveman-active', '🪨'), badge('.ponytail-active', '🐴')].filter(Boolean)
const ctx = input.context_window?.used_percentage
const usd = input.cost?.total_cost_usd
const left1 = [
  ctx != null ? pct('ctx', ctx) : null,
  cache(),
  usd != null ? dim(`$${usd.toFixed(2)}`) : null,
].filter(Boolean)
const rl = input.rate_limits ?? {}
const right = [['5h', rl.five_hour], ['7d', rl.seven_day]]
  .filter(([, w]) => w && (!w.resets_at || w.resets_at > now))
  .map(([l, w]) => pct(l, w.used_percentage, w.resets_at))

// ponytail: no width fitting, the line is ~110 columns; add truncation if a narrow terminal clips it
const row = [modes.join(' '), left1.join('   '), right.join('   ')].filter(Boolean).join(SEP)
// Under the row: a dim hairline as wide as the row separates it from the mode line (rows can't be fractions).
// The no-break space above gives air under the prompt; emoji count as two columns.
const cells = [...row.replace(/\x1b\[[0-9;]*m/g, '')].reduce((n, c) => n + (c.codePointAt(0) > 0xffff ? 2 : 1), 0)
console.log([' ', row, dim('─'.repeat(cells))].join('\n'))
