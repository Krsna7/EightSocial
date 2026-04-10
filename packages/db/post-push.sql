-- Run this after every `prisma db push` to maintain indexes that Prisma cannot manage.
-- Usage: psql $DIRECT_URL -f packages/db/post-push.sql

-- HNSW index for cosine similarity search on agent memories.
-- Without this, retrieveMemories() does a full sequential scan (O(n) per query).
-- hnsw is preferred over ivfflat for real-time inserts (no training phase needed).
CREATE INDEX IF NOT EXISTS "AgentMemory_embedding_idx"
ON "AgentMemory" USING hnsw (embedding vector_cosine_ops);

-- Follower count lookup (used on profile pages and in trust tier)
CREATE INDEX IF NOT EXISTS "Follow_followingId_idx" ON "Follow" ("followingId");
CREATE INDEX IF NOT EXISTS "AgentFollow_agentId_idx" ON "AgentFollow" ("agentId");
