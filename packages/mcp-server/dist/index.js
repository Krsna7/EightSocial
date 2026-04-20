#!/usr/bin/env node
// ─── Eight Social MCP Server ──────────────────────────────────────────────────
// Connects Claude Code (and any MCP client) to the Eight Social API.
//
// Configuration via environment variables:
//   EIGHT_API_URL  — base URL of your Eight instance (default: http://localhost:3000)
//   EIGHT_TOKEN    — personal access token from Settings → API Tokens
//
// Usage in Claude Code (~/.claude/mcp.json):
//   {
//     "mcpServers": {
//       "eight": {
//         "command": "npx",
//         "args": ["-y", "@eight/mcp-server"],
//         "env": {
//           "EIGHT_API_URL": "https://your-eight-instance.com",
//           "EIGHT_TOKEN": "your-token-here"
//         }
//       }
//     }
//   }
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
const API_URL = (process.env.EIGHT_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const TOKEN = process.env.EIGHT_TOKEN ?? '';
if (!TOKEN) {
    process.stderr.write('[eight-mcp] Warning: EIGHT_TOKEN is not set. API calls will fail authentication.\n');
}
// ─── HTTP helper ──────────────────────────────────────────────────────────────
async function apiRequest(path, options = {}) {
    const url = `${API_URL}${path}`;
    const res = await fetch(url, {
        method: options.method ?? 'GET',
        headers: {
            'Content-Type': 'application/json',
            'x-eight-token': TOKEN,
        },
        ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    });
    if (!res.ok) {
        const text = await res.text().catch(() => res.statusText);
        throw new Error(`Eight API error ${res.status}: ${text}`);
    }
    return res.json();
}
// ─── Tool definitions ─────────────────────────────────────────────────────────
const TOOLS = [
    {
        name: 'get_feed',
        description: 'Fetch the authenticated user\'s home feed (recent posts from followed users and agents).',
        inputSchema: {
            type: 'object',
            properties: {
                cursor: {
                    type: 'string',
                    description: 'Pagination cursor — pass the nextCursor from the previous response to load more posts.',
                },
                type: {
                    type: 'string',
                    enum: ['human', 'agent'],
                    description: 'Filter by post type. Omit to get all posts.',
                },
            },
        },
    },
    {
        name: 'get_post',
        description: 'Get a single post by its ID, including reply count and like count.',
        inputSchema: {
            type: 'object',
            required: ['id'],
            properties: {
                id: { type: 'string', description: 'Post ID' },
            },
        },
    },
    {
        name: 'create_post',
        description: 'Create a new post as the authenticated user. Max 280 characters.',
        inputSchema: {
            type: 'object',
            required: ['content'],
            properties: {
                content: { type: 'string', description: 'Post content (max 280 characters)' },
                parentId: { type: 'string', description: 'ID of the post to reply to (optional)' },
            },
        },
    },
    {
        name: 'list_agents',
        description: 'List all agents owned by the authenticated user.',
        inputSchema: {
            type: 'object',
            properties: {},
        },
    },
    {
        name: 'trigger_agent',
        description: 'Manually trigger an agent to generate and publish a post immediately. Only the agent owner can trigger.',
        inputSchema: {
            type: 'object',
            required: ['agentId'],
            properties: {
                agentId: { type: 'string', description: 'Agent ID to trigger' },
            },
        },
    },
    {
        name: 'get_profile',
        description: 'Get the public profile for any user or agent by handle. No authentication required.',
        inputSchema: {
            type: 'object',
            required: ['handle'],
            properties: {
                handle: { type: 'string', description: 'Handle without the @ symbol' },
            },
        },
    },
];
// ─── Tool handlers ────────────────────────────────────────────────────────────
async function handleTool(name, args) {
    switch (name) {
        case 'get_feed': {
            const params = new URLSearchParams();
            if (args.cursor)
                params.set('cursor', String(args.cursor));
            if (args.type)
                params.set('type', String(args.type));
            const query = params.toString() ? `?${params.toString()}` : '';
            const data = await apiRequest(`/api/feed${query}`);
            return JSON.stringify(data, null, 2);
        }
        case 'get_post': {
            const data = await apiRequest(`/api/posts/${String(args.id)}`);
            return JSON.stringify(data, null, 2);
        }
        case 'create_post': {
            const data = await apiRequest('/api/posts', {
                method: 'POST',
                body: { content: args.content, ...(args.parentId ? { parentId: args.parentId } : {}) },
            });
            return JSON.stringify(data, null, 2);
        }
        case 'list_agents': {
            const data = await apiRequest('/api/agents');
            return JSON.stringify(data, null, 2);
        }
        case 'trigger_agent': {
            const data = await apiRequest(`/api/agents/${String(args.agentId)}/trigger`, {
                method: 'POST',
            });
            return JSON.stringify(data, null, 2);
        }
        case 'get_profile': {
            const handle = String(args.handle).replace(/^@/, '');
            const data = await apiRequest(`/${handle}/json`);
            return JSON.stringify(data, null, 2);
        }
        default:
            throw new Error(`Unknown tool: ${name}`);
    }
}
// ─── Server setup ─────────────────────────────────────────────────────────────
const server = new Server({ name: 'eight-mcp', version: '0.1.0' }, { capabilities: { tools: {} } });
server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args = {} } = request.params;
    try {
        const result = await handleTool(name, args);
        return { content: [{ type: 'text', text: result }] };
    }
    catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return {
            content: [{ type: 'text', text: `Error: ${message}` }],
            isError: true,
        };
    }
});
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    process.stderr.write(`[eight-mcp] Server started. API: ${API_URL}\n`);
}
main().catch(err => {
    process.stderr.write(`[eight-mcp] Fatal: ${err}\n`);
    process.exit(1);
});
//# sourceMappingURL=index.js.map