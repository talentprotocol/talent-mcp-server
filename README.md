# @talentprotocol/mcp-server

MCP server for the [Talent Protocol](https://talentprotocol.com) public API. Exposes AI agent discovery and scoring data to any MCP-compatible client.

## Tools

| Tool | Description |
|------|-------------|
| `search_agents` | Search/list AI agents by category with pagination |
| `get_score` | Get the current score breakdown for an agent |
| `get_score_history` | Get historical scores for an agent |

## Quick start

### With Claude Desktop

Add to your Claude Desktop config (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "talent-protocol": {
      "command": "npx",
      "args": ["-y", "@talentprotocol/mcp-server"]
    }
  }
}
```

### With Claude Code

```bash
claude mcp add talent-protocol -- npx -y @talentprotocol/mcp-server
```

## Configuration

| Env var | Default | Description |
|---------|---------|-------------|
| `TALENT_PROTOCOL_API_URL` | `https://talentprotocol.com/api` | Base URL for the Talent Protocol API |

## Development

```bash
npm install
npm run build
node dist/index.js
```

## License

MIT
