import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { open } from "@/lib/crypto";
import { rateLimit } from "@/lib/ratelimit";
import { currentVisitor } from "@/lib/visitor";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  conversation_id: z.uuid(),
  reply: z.string().min(1).max(50_000),
  reason: z.enum(["offensive", "harmful", "wrong", "other"]),
});

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });

/**
 * Report an AI reply (Google Play's AI-generated content policy asks for in-app reporting).
 * The visitor confirms first that the reply's text goes to the owner. Only that AI reply is
 * stored, with no link to the visitor or conversation; the visitor's own messages are never sent.
 * The reply must match an AI message in one of the visitor's own conversations, so nothing
 * else can be passed off as one.
 */
export async function POST(req: Request) {
  const session = await currentVisitor();
  if (!session) return json({ error: "Not found." }, 404);
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request." }, 400);
  const { conversation_id, reply, reason } = parsed.data;

  const rl = await rateLimit(`report:${session.visitor.id}`, 10, 3600);
  if (!rl.ok) return json({ error: "Report limit reached. Please try again later." }, 429);

  const rows = await db
    .select({ sealed: schema.messages.contentSealed })
    .from(schema.messages)
    .innerJoin(schema.conversations, eq(schema.conversations.id, schema.messages.conversationId))
    .where(
      and(
        eq(schema.messages.conversationId, conversation_id),
        eq(schema.conversations.visitorId, session.visitor.id),
        eq(schema.messages.role, "assistant"),
      ),
    );
  const match = rows.some((r) => open(session.key, r.sealed) === reply);
  if (!match) return json({ error: "Couldn't find that reply. Refresh the page and try again." }, 404);

  await db.insert(schema.reports).values({ reason, reply });
  return json({ reported: true });
}
