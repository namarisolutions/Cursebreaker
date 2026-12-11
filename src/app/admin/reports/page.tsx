import { desc, isNotNull, isNull } from "drizzle-orm";
import Link from "next/link";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/admin";
import { setReportReviewed } from "../actions";
import { ago } from "../format";

const REASONS: Record<string, string> = {
  offensive: "Offensive",
  harmful: "Harmful or unsafe",
  wrong: "Wrong or misleading",
  other: "Something else",
};

/** AI replies that visitors reported from the chat. Not linked to any visitor or conversation. */
export default async function Reports({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  await requireAdmin();
  const { view } = await searchParams;
  const reviewed = view === "reviewed";
  const rows = await db
    .select()
    .from(schema.reports)
    .where(reviewed ? isNotNull(schema.reports.reviewedAt) : isNull(schema.reports.reviewedAt))
    .orderBy(desc(schema.reports.createdAt))
    .limit(200);

  return (
    <>
      <h1>Reported replies</h1>
      <p className="meta" style={{ display: "block" }}>
        AI replies that visitors reported from the chat. Use them to adjust the system prompt in Settings. Reports carry
        only the AI&rsquo;s reply, never the visitor&rsquo;s words, and aren&rsquo;t linked to a visitor.
      </p>
      <form className="filters">
        <Link href="/admin/reports" aria-current={reviewed ? undefined : "page"}>Open</Link>
        <Link href="/admin/reports?view=reviewed" aria-current={reviewed ? "page" : undefined}>Reviewed</Link>
      </form>
      {rows.length === 0 && <p className="meta">No {reviewed ? "reviewed" : "open"} reports.</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Reason</th><th>Reported reply</th><th>When</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{REASONS[r.reason] ?? r.reason}</td>
                <td style={{ whiteSpace: "pre-wrap", maxWidth: 640 }}>{r.reply.length > 2000 ? `${r.reply.slice(0, 2000)}…` : r.reply}</td>
                <td className="meta">{ago(r.createdAt)}</td>
                <td>
                  <form action={setReportReviewed.bind(null, r.id, !reviewed)}>
                    <button>{reviewed ? "Reopen" : "Mark reviewed"}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
