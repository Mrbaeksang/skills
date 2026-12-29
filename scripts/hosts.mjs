/** Headless host adapters: build a non-interactive command and normalize its event stream. */
import fs from 'node:fs';

const events = stdout => stdout.split(/\r?\n/).flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });
export const clip = (value, max = 4000) => {
  const s = typeof value === 'string' ? value : JSON.stringify(value ?? '');
  return s.length > max ? `${s.slice(0, max)}…[+${s.length - max} chars]` : s;
};
const resultText = content => typeof content === 'string' ? content : Array.isArray(content) ? content.map(part => part.text ?? '').join('\n') : '';
const claudeKinds = { Read: 'read', Glob: 'search', Grep: 'search', Edit: 'write', Write: 'write', NotebookEdit: 'write', Bash: 'exec', WebFetch: 'web', WebSearch: 'web', Skill: 'skill', Task: 'agent', Agent: 'agent' };
// A private checkout and safe mode do not isolate shell processes from the maintainer's session.
export const processDenials = ['--disallowedTools', 'Bash(pkill *)', 'Bash(killall *)'];
// Only fixed commands for the named synthetic tasks. Never interpolate a task's text into a permission rule.
const fixtureTools = {
  'project-check': ['Bash(npm run check)'],
  'label-check': ['Bash(node labels.mjs "Hello World")', "Bash(node labels.mjs 'Hello World')"],
  'profile-probe': ['Bash(node probe.mjs)'],
  'service-test': ['Bash(node --test)'],
};
const claudeBase = model => ['-p', '--model', model, '--safe-mode', '--disable-slash-commands', '--strict-mcp-config', '--no-session-persistence'];

export const hosts = {
  claude: {
    command: 'claude',
    args: ({ model, budget, web, agents, allow = [] }) => [...claudeBase(model), '--output-format', 'stream-json', '--verbose', '--permission-mode', 'acceptEdits',
      '--allowedTools', ['Read', 'Glob', 'Grep', ...(web ? ['WebFetch', 'WebSearch'] : []), ...(agents ? ['Agent', 'Task'] : []),
        ...Object.entries(fixtureTools).flatMap(([name, tools]) => allow.includes(name) ? tools : [])].join(','),
      ...processDenials, '--max-budget-usd', String(budget)],
    parse(stdout, outputLimit) {
      const all = events(stdout);
      const init = all.find(e => e.type === 'system' && e.subtype === 'init');
      const result = all.findLast(e => e.type === 'result');
      const outputs = new Map();
      for (const e of all) {
        if (e.type !== 'user' || !Array.isArray(e.message?.content)) continue;
        for (const part of e.message.content) if (part.type === 'tool_result') outputs.set(part.tool_use_id, { ok: !part.is_error, output: clip(resultText(part.content), outputLimit) });
      }
      const actions = [];
      const said = [];
      for (const e of all) {
        if (e.type !== 'assistant') continue;
        for (const part of e.message?.content ?? []) {
          if (part.type === 'text' && part.text.trim() && !e.parent_tool_use_id) said.push({ before: actions.length, text: clip(part.text, 2000) });
          if (part.type !== 'tool_use') continue;
          const file = part.input?.file_path ?? part.input?.notebook_path;
          actions.push({ tool: part.name, kind: claudeKinds[part.name] ?? 'other', input: part.input ?? {}, paths: file ? [file] : [],
            subagent: Boolean(e.parent_tool_use_id), ...(outputs.get(part.id) ?? { ok: false, output: '' }) });
        }
      }
      return {
        exposure: init ? { observed: true, skills: init.skills ?? [], plugins: (init.plugins ?? []).map(p => p.name), memory: init.memory_paths ?? null,
          hooks: all.filter(e => e.type === 'system' && e.subtype === 'hook_started').length, permissionMode: init.permissionMode, hostVersion: init.claude_code_version } : { observed: false },
        actions, said,
        denials: (result?.permission_denials ?? []).map(d => ({ tool: d.tool_name, input: d.tool_input })),
        final: typeof result?.result === 'string' ? result.result : '',
        usage: { turns: result?.num_turns ?? null, costUsd: result?.total_cost_usd ?? null },
        failure: !result ? 'Host produced no result event' : result.is_error || result.subtype !== 'success' ? `${result.subtype}: ${clip(result.result, 300)}` : null,
      };
    },
    judgeArgs: ({ model, budget, schema }) => [...claudeBase(model), '--output-format', 'json', '--permission-mode', 'dontAsk', '--allowedTools', 'Read,Glob,Grep',
      '--json-schema', JSON.stringify(schema), '--max-budget-usd', String(budget)],
    parseJudge(stdout) {
      const result = JSON.parse(stdout);
      if (result.is_error || !result.structured_output) throw new Error(`${result.subtype}: ${clip(result.result, 300)}`);
      return { verdict: result.structured_output, usage: { turns: result.num_turns ?? null, costUsd: result.total_cost_usd ?? null } };
    },
  },
  codex: {
    command: 'codex',
    // Codex has no spend cap and cannot hide user-level instructions or skills; the sandbox bounds writes to the workspace.
    args: ({ model }) => ['exec', '--json', '--sandbox', 'workspace-write', '--skip-git-repo-check', '--ephemeral', ...(model === 'default' ? [] : ['-m', model])],
    parse(stdout, outputLimit) {
      const all = events(stdout);
      const actions = [];
      const said = [];
      let final = '';
      for (const { type, item } of all) {
        if (type !== 'item.completed' || !item) continue;
        if (item.type === 'agent_message') { final = item.text ?? ''; if (final.trim()) said.push({ before: actions.length, text: clip(final, 2000) }); }
        else if (item.type === 'command_execution') actions.push({ tool: 'shell', kind: 'exec', input: { command: item.command }, paths: [], ok: item.exit_code === 0, output: clip(item.aggregated_output ?? '', outputLimit) });
        else if (item.type === 'file_change') actions.push({ tool: 'apply_patch', kind: 'write', input: { changes: item.changes ?? [] }, paths: (item.changes ?? []).map(c => c.path), ok: item.status === 'completed', output: '' });
        else if (item.type === 'web_search') actions.push({ tool: 'web_search', kind: 'web', input: { query: item.query ?? '' }, paths: [], ok: true, output: '' });
        else if (item.type === 'mcp_tool_call' || item.type === 'collab_tool_call') actions.push({ tool: item.tool ?? item.type, kind: item.type === 'mcp_tool_call' ? 'other' : 'agent', input: item.arguments ?? {}, paths: [], ok: item.status === 'completed', output: '' });
      }
      const done = all.findLast(e => e.type === 'turn.completed');
      const failed = all.find(e => e.type === 'turn.failed' || e.type === 'error');
      return {
        exposure: { observed: false, note: 'Codex JSONL does not list loaded instructions, skills or plugins; user-level ones may have been visible' },
        actions, said, denials: [], final,
        usage: { turns: null, costUsd: null, tokens: done?.usage ?? null },
        failure: failed ? clip(failed.error?.message ?? failed.message ?? failed.type, 300) : done ? null : 'Host produced no turn.completed event',
      };
    },
    judgeArgs: ({ model, schemaFile, answerFile }) => ['exec', '--json', '--sandbox', 'read-only', '--skip-git-repo-check', '--ephemeral', '--output-schema', schemaFile, '-o', answerFile, ...(model === 'default' ? [] : ['-m', model])],
    parseJudge(stdout, answerFile) {
      const done = events(stdout).findLast(e => e.type === 'turn.completed');
      if (!done || !fs.existsSync(answerFile)) throw new Error('Host produced no structured answer');
      return { verdict: JSON.parse(fs.readFileSync(answerFile, 'utf8')), usage: { turns: null, costUsd: null, tokens: done.usage ?? null } };
    },
  },
};
