# ai-brain

A shared Notion "AI Brain" that any AI agent reads before working and logs to after working, so context survives switching agents. It works for one person or for a team of people with different AIs, as long as each AI can reach the Notion MCP.

Files:

- `SKILL.md`: the steps an agent follows (check access, find or create the brain, read, log).
- `references/start-here-v1.md`: the full protocol, used as the START HERE entry when creating a new brain.
- `references/create-brain.md`: the exact schema and views for a new brain.

## Requirements

- The Notion MCP connected to your AI.
- The `AI Brain` page shared with the Notion account that MCP uses. On a team, each person shares it in Notion; agents cannot change sharing.

## Install in Claude Code

```bash
npx skills add gelolaus/SKILLS@ai-brain
```

Or copy the folder by hand:

```bash
git clone https://github.com/gelolaus/SKILLS
cp -r SKILLS/skills/ai-brain ~/.claude/skills/
```

On Windows PowerShell:

```powershell
Copy-Item -Recurse SKILLS\skills\ai-brain $HOME\.claude\skills\
```

Then start a task, or type `/ai-brain`.

## Use in other tools (ChatGPT, Gemini, Cursor, Grok, and others)

Tools without skill support can still follow it as custom instructions:

1. Connect the Notion MCP in that tool.
2. Open the tool's custom instructions, project instructions, or rules file.
3. Paste the body of `SKILL.md` (everything below the `---` frontmatter).
4. If the tool has no file access, the brain still works: once a brain exists, the agent reads the full protocol from the live START HERE entry in Notion. To create a new brain from that tool, also paste `references/create-brain.md` and `references/start-here-v1.md`.

Each agent records itself in the `Agent` column as `<product> (<bot name or exact model id>) in <surface>`, for example `Claude (claude-sonnet-5-5) in claude.ai chat`.
