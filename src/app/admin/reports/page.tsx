import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin/auth";
import { getEntryReportRows } from "@/lib/admin/reports";
import { ReportsTable } from "./ReportsTable";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  await requireAdmin();

  const contest = await prisma.contest.findFirst({ orderBy: { startsAt: "desc" } });
  const rows = contest ? await getEntryReportRows(contest.id) : [];

  const totalRaisedCents = rows.reduce((sum, row) => sum + row.totalRaisedCents, 0);
  const totalVotes = rows.reduce((sum, row) => sum + row.voteCount, 0);

  return (
    <main className="flex-1 bg-neutral-100 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-bold text-neutral-900">Reports</h1>
          <div className="flex flex-wrap gap-2">
            <a
              href="/api/admin/reports/export"
              className="w-fit whitespace-nowrap rounded-md bg-brand-primary px-3 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-primary-dark"
            >
              Download CSV
            </a>
            <a
              href="/api/admin/reports/export-donors"
              title="Everyone who entered a pet and/or bought votes, one row per email"
              className="w-fit whitespace-nowrap rounded-md border border-brand-primary px-3 py-1.5 text-sm font-medium text-brand-primary transition-colors duration-150 hover:bg-brand-accent"
            >
              Download donor emails
            </a>
          </div>
        </div>

        {!contest ? (
          <p className="text-neutral-500">No contest is configured.</p>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-3 divide-x divide-neutral-200 overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
              <div className="p-4 text-center">
                <p className="text-2xl font-bold text-neutral-900">{rows.length}</p>
                <p className="text-xs text-neutral-500">entries</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-2xl font-bold text-neutral-900">{totalVotes.toLocaleString()}</p>
                <p className="text-xs text-neutral-500">votes</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-2xl font-bold text-neutral-900">${(totalRaisedCents / 100).toLocaleString()}</p>
                <p className="text-xs text-neutral-500">raised</p>
              </div>
            </div>

            <ReportsTable rows={rows} />
          </>
        )}
      </div>
    </main>
  );
}
