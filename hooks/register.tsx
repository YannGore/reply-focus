import type { Register } from 'claude-code'

// 04.12.2026: make the English replies easy to find and the tool work quiet.
// Replies: a coloured bar down their left edge beside the words alone (the gap above stays outside it).
// Tool calls: one dim line each ("· Bash  Run the tests  · 42 lines"), their output folded away.
// ctrl+o (the full transcript) and --verbose still show every call in full; errors and
// interrupted calls keep Claude Code's own red rows; questions and plan prompts are untouched.

// Green, not red. A raw hex, since Rosé Pine's ANSI "green" slot (what the theme key
// 'success' paints) is Foam, a pale cyan (#9ccfd8 moon / #56949f dawn), which reads as blue.
const BAR_COLOR = '#8cb369'
const LOUD_TOOLS = new Set(['AskUserQuestion', 'ExitPlanMode', 'EnterPlanMode'])

type Input = Record<string, unknown>

function str(v: unknown): string {
  return typeof v === 'string' ? v : ''
}

function firstLine(s: string): string {
  return s.split('\n').find(l => l.trim() !== '')?.trim() ?? ''
}

function shortPath(p: string): string {
  return p.replace(/^\/Users\/[^/]+/, '~')
}

/** What the call did, in a few words: the model's own description where it gave one. */
function what(tool: string, input: unknown): string {
  const i = (input && typeof input === 'object' ? input : {}) as Input
  const said = str(i.description)
  if (said) return said
  const path = str(i.file_path) || str(i.notebook_path) || str(i.path)
  if (tool === 'Bash') return firstLine(str(i.command))
  if (path) return shortPath(path)
  return firstLine(str(i.pattern) || str(i.url) || str(i.query) || str(i.prompt) || str(i.skill) || str(i.command))
}

function lines(n: number): string {
  return n === 1 ? '1 line' : `${n} lines`
}

/** How much came back, where it is cheap to say. */
function size(tool: string, output: unknown): string {
  if (output === undefined || output === null) return ''
  const o = output as Input
  if (tool === 'Bash') {
    const text = (str(o.stdout) + (str(o.stderr) ? '\n' + str(o.stderr) : '')).trim()
    return text ? lines(text.split('\n').length) : 'no output'
  }
  if (typeof output === 'string') return output.trim() ? lines(output.trim().split('\n').length) : ''
  return ''
}

function toolName(tool: string): string {
  const mcp = /^mcp__(.+?)__(.+)$/.exec(tool)
  return mcp && mcp[1] && mcp[2] ? `${mcp[1].replace(/^claude_ai_/, '').replace(/^plugin_[^_]+_/, '')}:${mcp[2]}` : tool
}

export const register: Register = on => {
  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    // Summary rows (text between tool calls, folded while ctrl+o is off) get the bar too, in
    // place of the engine's ● bullet and faint "· summary" mark: they are Claude's words as well.
    // An API error arrives as an assistant block too, with no flag of its own; left to the engine,
    // so it never wears the reply bar and passes for an answer.
    if (e.surface !== 'terminal' || !e.props.text.trim() || /^API Error\b/.test(e.props.text.trimStart())) {
      return next(e)
    }
    const { Box, Text, Markdown } = $.ui.resolve(e)
    // The gap above sits outside the bar, so the bar covers the words alone and never touches
    // the tool line before it.
    return (
      <Box flexDirection="row" marginTop={1}>
        <Box width={1} flexShrink={0} marginRight={1} backgroundColor={BAR_COLOR}>
          <Text> </Text>
        </Box>
        <Box flexDirection="column" flexGrow={1} flexShrink={1}>
          <Markdown text={e.props.text} />
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'ToolUse' }, ($, e, next) => {
    const p = e.props
    if (e.surface !== 'terminal' || p.isExpanded || p.isErrored || p.isInterrupted || LOUD_TOOLS.has(p.tool)) {
      return next(e)
    }
    const { Box, Text } = $.ui.resolve(e)
    const cols = e.viewport?.columns ?? 100
    const tail = p.isRunning ? ' …' : (s => (s ? `  · ${s}` : ''))(size(p.tool, p.output))
    const head = `· ${toolName(p.tool)}  `
    let body = what(p.tool, p.input)
    const room = cols - head.length - tail.length - 4
    if (body.length > room) body = body.slice(0, Math.max(0, room - 1)) + '…'
    // The same gap and indent as Claude Code's own tool rows ("  Read 1 file").
    return (
      <Box marginTop={1} paddingLeft={2}>
        <Text dimColor wrap="truncate-end">
          {head}
          {body}
          {tail}
        </Text>
      </Box>
    )
  })

  on('ui.render', { component: 'ToolResult' }, ($, e, next) => {
    const p = e.props
    if (e.surface !== 'terminal' || p.isExpanded || p.isErrored || LOUD_TOOLS.has(p.tool)) return next(e)
    const { Box } = $.ui.resolve(e)
    return <Box />
  })
}
