"use client";

import { useState } from "react";
import type { EntryReportRow } from "@/lib/admin/reports";

export function ReportsTable({ rows }: { rows: EntryReportRow[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [downloading, setDownloading] = useState(false);

  const allSelected = rows.length > 0 && selected.size === rows.length;

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.entryId)));
  }

  function toggleOne(entryId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(entryId)) next.delete(entryId);
      else next.add(entryId);
      return next;
    });
  }

  async function downloadSelected() {
    setDownloading(true);
    try {
      const res = await fetch("/api/admin/reports/download-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryIds: [...selected] }),
      });
      if (!res.ok) {
        alert("Couldn't build the download — try again.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `entry-photos-${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      {selected.size > 0 && (
        <div className="mb-3 flex items-center justify-between rounded-md border border-brand-primary/30 bg-brand-accent px-4 py-2 text-sm">
          <span className="text-neutral-700">{selected.size} selected</span>
          <button
            type="button"
            onClick={downloadSelected}
            disabled={downloading}
            className="rounded-md bg-brand-primary px-3 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-primary-dark disabled:opacity-60"
          >
            {downloading ? "Zipping…" : `Download selected photos (${selected.size})`}
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              <th className="w-8 px-4 py-2">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Select all entries"
                  className="h-4 w-4 rounded border-neutral-300 text-brand-primary focus:ring-brand-primary"
                />
              </th>
              <th className="px-4 py-2 font-medium">Entered</th>
              <th className="px-4 py-2 font-medium">Pet</th>
              <th className="px-4 py-2 font-medium">Owner</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 text-right font-medium">Votes</th>
              <th className="px-4 py-2 text-right font-medium">Raised</th>
              <th className="px-4 py-2 font-medium">Sharing</th>
              <th className="px-4 py-2 font-medium">Takedown</th>
              <th className="px-4 py-2 font-medium">Photo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.map((row) => (
              <tr key={row.entryId}>
                <td className="px-4 py-2">
                  <input
                    type="checkbox"
                    checked={selected.has(row.entryId)}
                    onChange={() => toggleOne(row.entryId)}
                    aria-label={`Select ${row.petName}`}
                    className="h-4 w-4 rounded border-neutral-300 text-brand-primary focus:ring-brand-primary"
                  />
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-neutral-500">
                  {row.enteredAt.toLocaleDateString()}
                </td>
                <td className="px-4 py-2 font-medium text-neutral-900">{row.petName}</td>
                <td className="px-4 py-2 text-neutral-600">
                  {row.ownerName}
                  <span className="block text-xs text-neutral-400">{row.ownerEmail}</span>
                </td>
                <td className="px-4 py-2 text-neutral-500">{row.status}</td>
                <td className="px-4 py-2 text-right tabular-nums text-neutral-700">{row.voteCount}</td>
                <td className="px-4 py-2 text-right tabular-nums text-neutral-700">
                  ${(row.totalRaisedCents / 100).toFixed(2)}
                </td>
                <td className="px-4 py-2">
                  {row.status === "APPROVED" ? (
                    <form action={`/api/admin/entries/${row.entryId}/share`} method="POST">
                      <input type="hidden" name="approved" value={row.shareApproved ? "0" : "1"} />
                      <button
                        type="submit"
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold transition-colors duration-150 ${
                          row.shareApproved
                            ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                            : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
                        }`}
                      >
                        {row.shareApproved ? "Approved — revoke" : "Approve sharing"}
                      </button>
                    </form>
                  ) : (
                    <span className="text-xs text-neutral-300">—</span>
                  )}
                </td>
                <td className="px-4 py-2">
                  {row.status === "APPROVED" || row.status === "REPORTED" ? (
                    <details className="group">
                      <summary className="w-fit cursor-pointer list-none whitespace-nowrap rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 transition-colors duration-150 hover:bg-red-200">
                        Pull from site
                      </summary>
                      <form
                        action={`/api/admin/entries/${row.entryId}/disqualify`}
                        method="POST"
                        className="mt-2 flex flex-wrap items-center gap-2"
                      >
                        <input type="hidden" name="redirectTo" value="/admin/reports" />
                        <input
                          type="text"
                          name="reason"
                          required
                          placeholder="Reason (required)"
                          className="w-44 rounded-md border border-neutral-300 px-2 py-1 text-xs focus:border-brand-primary focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white transition-colors duration-150 hover:bg-red-700"
                        >
                          Confirm
                        </button>
                      </form>
                    </details>
                  ) : (
                    <span className="text-xs text-neutral-300">—</span>
                  )}
                </td>
                <td className="px-4 py-2">
                  <a
                    href={row.photoUrl}
                    download
                    className="whitespace-nowrap text-xs font-medium text-brand-primary hover:underline"
                  >
                    Download
                  </a>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-neutral-400">
                  No entries yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
