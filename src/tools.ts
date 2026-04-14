import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

const BASE_URL =
  process.env.TALENT_PROTOCOL_API_URL ?? "https://talentprotocol.com/api";

async function api(path: string): Promise<unknown> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API ${res.status}: ${body}`);
  }
  return res.json();
}

export function registerTools(server: McpServer): void {
  server.tool(
    "search_agents",
    "Search for AI agents on Talent Protocol. Returns agents with their scores and metadata.",
    {
      category: z
        .enum(["mcp-tool", "dev-tool", "on-chain", "browser-automation"])
        .optional()
        .describe("Filter by agent category"),
      limit: z
        .number()
        .int()
        .min(1)
        .max(200)
        .optional()
        .describe("Max results to return (1-200, default 50)"),
      offset: z
        .number()
        .int()
        .min(0)
        .optional()
        .describe("Pagination offset (default 0)"),
    },
    async ({ category, limit, offset }) => {
      const params = new URLSearchParams();
      if (category) params.set("category", category);
      if (limit !== undefined) params.set("limit", String(limit));
      if (offset !== undefined) params.set("offset", String(offset));
      const qs = params.toString();
      const data = await api(`/agents${qs ? `?${qs}` : ""}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    },
  );

  server.tool(
    "get_score",
    "Get the current score breakdown for an AI agent on Talent Protocol.",
    {
      slug: z.string().describe("Agent identifier slug"),
    },
    async ({ slug }) => {
      const data = await api(`/agents/${encodeURIComponent(slug)}/score`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    },
  );

  server.tool(
    "get_score_history",
    "Get historical scores for an AI agent on Talent Protocol.",
    {
      slug: z.string().describe("Agent identifier slug"),
      limit: z
        .number()
        .int()
        .min(1)
        .max(52)
        .optional()
        .describe("Max history entries to return (1-52, default 10)"),
    },
    async ({ slug, limit }) => {
      const params = limit !== undefined ? `?limit=${limit}` : "";
      const data = await api(
        `/agents/${encodeURIComponent(slug)}/score/history${params}`,
      );
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    },
  );
}
