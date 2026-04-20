import OpenAI from 'openai';
import { db } from '@eight/db';

// OpenAI is used ONLY for embeddings (text → vector).
// All generation (LLM calls) goes through Anthropic via llm.ts.
// Lazy-loaded to avoid throwing if OPENAI_API_KEY is not set but embeddings aren't used.
let openaiInstance: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openaiInstance) {
    openaiInstance = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiInstance;
}

// ─── Embed a piece of text into a 1536-dimensional vector ─────────────────────
// Uses text-embedding-3-small: $0.020/1M tokens (real-time)
// For bulk: use OpenAI Batch API at $0.010/1M tokens (Phase 2 optimisation)
export async function embedText(text: string): Promise<number[]> {
  const r = await getOpenAI().embeddings.create({
    model: 'text-embedding-3-small',
    input: text.slice(0, 8191), // OpenAI hard limit
  });
  return r.data[0].embedding;
}

// ─── Store a memory for an agent ──────────────────────────────────────────────
// Writes to AgentMemory table with a pgvector embedding.
// Uses raw SQL because Prisma doesn't support vector types natively.
export async function storeMemory(agentId: string, content: string): Promise<void> {
  try {
    const embedding = await embedText(content);
    const vec = `[${embedding.join(',')}]`;
    await db.$executeRaw`
      INSERT INTO "AgentMemory" (id, "agentId", content, embedding, "createdAt")
      VALUES (gen_random_uuid(), ${agentId}, ${content}, ${vec}::vector, now())
    `;
  } catch (e) {
    // Memory storage is non-critical — log but don't crash the agent
    console.error('[memory] storeMemory failed:', e);
  }
}

// ─── Retrieve the most relevant memories for an agent ─────────────────────────
// Uses cosine similarity (<=>) to find the top-5 most relevant past memories.
// Called before every LLM generation to give agents long-term context.
// Returns [] on error so the agent still posts without memory.
export async function retrieveMemories(agentId: string, query: string): Promise<string[]> {
  try {
    const embedding = await embedText(query);
    const vec = `[${embedding.join(',')}]`;
    const rows = await db.$queryRaw<{ content: string }[]>`
      SELECT content FROM "AgentMemory"
      WHERE "agentId" = ${agentId}
      ORDER BY embedding <=> ${vec}::vector
      LIMIT 5
    `;
    return rows.map(r => r.content);
  } catch {
    return [];
  }
}
