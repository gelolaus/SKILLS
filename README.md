# SKILLS

A collection of agent skills by [Angelo Laus](https://gelolaus.com). Each skill lives in its own folder under `skills/` and works with Claude Code and other agents that read `SKILL.md`.

## Skills

| Skill | What it does | Command |
| ----- | ------------ | ------- |
| [conventional-commits](skills/conventional-commits/SKILL.md) | Writes commit messages in Angelo's Conventional Commits style: `type(scope): lowercase imperative subject` with a terse bullet body. Outputs the message only and never runs `git commit`. | `npx skills add gelolaus/SKILLS@conventional-commits` |
| [ai-brain](skills/ai-brain/SKILL.md) | Lets any AI agent, solo or on a team, read from and log to a shared Notion "AI Brain" database so context survives switching agents. Creates the brain with the START HERE protocol if none exists. | `npx skills add gelolaus/SKILLS@ai-brain` |
| [notion-talk-deck](skills/notion-talk-deck/SKILL.md) | Builds Notion-looking talk decks from a prompt in any AI agent: white 1920x1080 HTML slides, 16 copy-whole layouts, verified QR codes, speaker notes, and optional demo videos or Figma. | `npx skills add gelolaus/SKILLS@notion-talk-deck` |

## Install

Each command in the table installs one skill into the current project with the [skills CLI](https://www.npmjs.com/package/skills). Add `-g` to install it globally (user-level) so it works in every project:

```bash
npx skills add gelolaus/SKILLS@ai-brain -g
```

### Install every skill

Install all skills in this repo at once, globally:

```bash
npx skills add gelolaus/SKILLS --skill '*' -g
```

`--all` does the same for every supported agent and skips the prompts (`npx skills add gelolaus/SKILLS --all -g`). To see what's in the repo without installing anything, run `npx skills add gelolaus/SKILLS --list`.

### Manual install

Clone the repo and copy the skill folder you want into your skills directory (`~/.claude/skills/` for Claude Code, or `.claude/skills/` inside a single project). Replace `<skill>` with a name from the table:

```bash
git clone https://github.com/gelolaus/SKILLS
cp -r SKILLS/skills/<skill> ~/.claude/skills/
```

To copy every skill at once:

```bash
cp -r SKILLS/skills/* ~/.claude/skills/
```

On Windows PowerShell:

```powershell
# one skill
Copy-Item -Recurse SKILLS\skills\<skill> $HOME\.claude\skills\
# every skill
Copy-Item -Recurse SKILLS\skills\* $HOME\.claude\skills\
```

## Adding a skill

Create `skills/<skill-name>/SKILL.md` with `name` and `description` frontmatter, then add a row to the table above with its `npx skills add gelolaus/SKILLS@<skill-name>` command.

## License

[MIT](LICENSE)
