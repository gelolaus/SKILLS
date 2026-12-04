# Connect Figma

The skill needs Figma's official MCP server, the remote one: `https://mcp.figma.com/mcp`. The desktop server can't write slides.

| Agent | How |
| ----- | --- |
| Claude Code | `claude mcp add --transport http figma https://mcp.figma.com/mcp`, then `/mcp` to sign in |
| Codex | `codex mcp add figma --url https://mcp.figma.com/mcp` |
| Cursor, VS Code and others | Add an HTTP MCP server with that address in the app's MCP settings, then sign in |

Figma only accepts the apps in its [MCP catalog](https://www.figma.com/mcp-catalog/). Steps for each one are in [Figma's setup guide](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/).

## Plan

Figma lists writing to files as a feature of the Professional, Education, Organization and Enterprise plans, and you need edit access to the file. Students and teachers can apply for the Education plan for free. If a call fails because of the plan or a limit, tell the user exactly what Figma said and stop.

Limits change. See [rate limits and access](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/). To save calls, build many slides at once and take one screenshot of the whole page before looking at single slides.

## Fonts

Slides use Notion's font if the user's Figma has it, and Inter if not. Nothing to install.

## When something fails

| Problem | Fix |
| ------- | --- |
| `deck-kit.svg is not in this file yet` | The upload didn't land. Upload again or ask the user to drag the file onto the canvas |
| `No "Deck Kit" page` | Run `install.js` first |
| `again` in the answer | Run `install.js` once more. It continues where it stopped |
| A slide came out wrong | `{ replace: n, layout: ... }` rebuilds it |
| Icons or layouts look outdated | Delete the `Deck Kit` page and install again. Finished slides stay |
| A script error about a font | Open the file in Figma once, then run the script again |
