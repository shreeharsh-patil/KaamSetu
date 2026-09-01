"use client";

import { useState } from "react";
import { adminApi } from "@/features/admin/api";
import { formatDate, sentence, shortId, countLabel } from "@/features/admin/format";
import { useAdminList } from "@/features/admin/use-admin-list";
import { usePeople } from "@/features/admin/use-lookups";
import { AdminHeader } from "@/features/admin/components/admin-header";
import { Chips, Toolbar } from "@/features/admin/components/toolbar";
import { DataTable } from "@/features/admin/components/data-table";
import { ListState } from "@/features/admin/components/list-state";
import { StateBadge } from "@/features/admin/components/account-badge";
import { DisputeSheet } from "@/features/admin/components/dispute-sheet";
import type { AdminDispute } from "@/features/admin/types";

const STATUSES = [
  { value: "OPEN", label: "Open" },
  { value: "RESOLVED", label: "Upheld" },
  { value: "REJECTED", label: "Rejected" },
  { value: "", label: "All" },
];
const LABEL: Record<string, string> = { RESOLVED: "Upheld" };

export default function AdminDisputesPage() {
  const [status, setStatus] = useState("OPEN");
  const [selected, setSelected] = useState<AdminDispute | null>(null);
  const { nameOf } = usePeople();
  const query = useAdminList(["disputes", status], (cursor) => adminApi.getDisputes({ status: status || undefined, cursor }));
  const { rows } = query;

  return (
    <div>
      <AdminHeader title="Disputes" note="Open a dispute to read both sides, see the job and decide." />

      <Toolbar count={query.isLoading ? "Loading" : countLabel(rows.length, query.hasNextPage, "dispute")}>
        <Chips label="Status" options={STATUSES} value={status} onChange={setStatus} />
      </Toolbar>

      <ListState
        query={query}
        count={rows.length}
        empty={
          status === "OPEN"
            ? { title: "No open disputes", note: "When a customer or worker raises one, it lands here." }
            : { title: "Nothing here", note: "No disputes have this status." }
        }
      >
        <DataTable
          label="Disputes"
          rows={rows}
          rowKey={(d) => d.id}
          onOpen={setSelected}
          columns={[
            { header: "Problem", className: "w-56", cell: (d) => <span className="font-semibold">{sentence(d.reason)}</span> },
            { header: "Details", className: "hidden lg:table-cell", cell: (d) => d.description },
            { header: "Raised by", className: "w-40", cell: (d) => nameOf(d.initiatorId) },
            { header: "Job", className: "hidden w-24 tabular-nums xl:table-cell", cell: (d) => shortId(d.jobId) },
            { header: "Raised", className: "w-32", cell: (d) => formatDate(d.createdAt) },
            { header: "Status", className: "w-32", cell: (d) => <StateBadge value={d.status} label={LABEL[d.status]} /> },
          ]}
          stacked={(d) => ({
            title: sentence(d.reason),
            meta: `${nameOf(d.initiatorId)}, ${formatDate(d.createdAt)}`,
            aside: <StateBadge value={d.status} label={LABEL[d.status]} />,
          })}
        />
      </ListState>

      <DisputeSheet dispute={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
