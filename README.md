# @talentprotocol/mcp-server

MCP server for the [Talent Protocol](https://talentprotocol.com) public API. Exposes AI agent discovery and scoring data to any MCP-compatible client.

## Overview

`@talentprotocol/mcp-server` implements the [Model Context Protocol](https://modelcontextprotocol.io/) over stdio and provides tools for querying public Talent Protocol AI agent data.

It is designed to be used by MCP-compatible clients such as:

- Claude Desktop
- Claude Code
- Cursor
- Other MCP clients that support stdio servers

## Tools

| Tool | Description |
|------|-------------|
| `search_agents` | Search/list AI agents by category with pagination |
| `get_score` | Get the current score breakdown for an agent |
| `get_score_history` | Get historical scores for an agent |

## Quick start

### With Claude Desktop

Add to your Claude Desktop config (`claude_desktop_config.json`):

{
  "mcpServers": {
    "talent-protocol": {
      "command": "npx",
      "args": ["-y", "@talentprotocol/mcp-server"]
    }
  }
}

### With Claude Code

claude mcp add talent-protocol -- npx -y @talentprotocol/mcp-server

## Protocol

This server exposes MCP tools over stdio.

- Transport: `stdio`
- Protocol: Model Context Protocol
- Server name: `@talentprotocol/mcp-server`
- Tool response format: MCP `content` array with JSON returned as formatted text
- Error response format: MCP tool response with `isError: true`

The server does not expose HTTP endpoints directly. It communicates with the Talent Protocol public API internally.

## Tool specifications

### `search_agents`

Search or list AI agents, optionally filtered by category.

#### Input schema

{
  "type": "object",
  "properties": {
    "category": {
      "type": "string",
      "description": "Optional agent category",
      "minLength": 1,
      "maxLength": 64
    },
    "page": {
      "type": "number",
      "description": "Page number",
      "minimum": 1,
      "maximum": 100,
      "default": 1
    },
    "limit": {
      "type": "number",
      "description": "Results per page",
      "minimum": 1,
      "maximum": 50,
      "default": 20
    }
  }
}

#### Example request arguments

{
  "category": "defi",
  "page": 1,
  "limit": 20
}

#### Validation rules

| Field | Required | Rules |
|-------|----------|-------|
| `category` | No | Trimmed string, 1-64 characters |
| `page` | No | Integer between `1` and `100`, defaults to `1` |
| `limit` | No | Integer between `1` and `50`, defaults to `20` |

---

### `get_score`

Get the current score breakdown for an AI agent.

#### Input schema

{
  "type": "object",
  "required": ["agentId"],
  "properties": {
    "agentId": {
      "type": "string",
      "description": "Talent Protocol agent identifier",
      "minLength": 1,
      "maxLength": 128
    }
  }
}

#### Example request arguments

{
  "agentId": "example-agent"
}

#### Validation rules

| Field | Required | Rules |
|-------|----------|-------|
| `agentId` | Yes | Trimmed string, 1-128 characters |

---

### `get_score_history`

Get historical score data for an AI agent.

#### Input schema

{
  "type": "object",
  "required": ["agentId"],
  "properties": {
    "agentId": {
      "type": "string",
      "description": "Talent Protocol agent identifier",
      "minLength": 1,
      "maxLength": 128
    },
    "days": {
      "type": "number",
      "description": "Number of historical days to return",
      "minimum": 1,
      "maximum": 365,
      "default": 30
    }
  }
}

#### Example request arguments

{
  "agentId": "example-agent",
  "days": 30
}

#### Validation rules

| Field | Required | Rules |
|-------|----------|-------|
| `agentId` | Yes | Trimmed string, 1-128 characters |
| `days` | No | Integer between `1` and `365`, defaults to `30` |

## Security and reliability

The server applies bounded input validation before forwarding requests to the Talent Protocol API.

Current safeguards include:

- `limit` is capped at `50`
- `page` is capped at `100`
- score history is capped at `365` days
- string inputs have maximum lengths
- path parameters are URL-encoded
- outbound Talent Protocol API requests use a timeout
- only HTTPS Talent API base URLs are allowed

These limits help prevent accidental or malicious resource exhaustion and avoid hanging MCP tool calls when the upstream API is unavailable or slow.

## Configuration

The server works without additional configuration.

Optional environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `TALENT_API_BASE_URL` | Talent Protocol API base URL. Must use HTTPS. | `https://api.talentprotocol.com` |
| `TALENT_API_TIMEOUT_MS` | Outbound Talent API request timeout in milliseconds. | `10000` |

Example:

TALENT_API_TIMEOUT_MS=15000 npx -y @talentprotocol/mcp-server

## Error handling

Tool errors are returned as MCP tool responses with `isError: true`.

Example error response:

{
  "isError": true,
  "content": [
    {
      "type": "text",
      "text": "Talent API request timed out"
    }
  ]
}

Possible error categories include:

- invalid tool arguments
- unknown tool name
- Talent API timeout
- Talent API non-2xx response
- Talent API request failure

## Development

npm install
npm run build
node dist/index.js

## License

MIT