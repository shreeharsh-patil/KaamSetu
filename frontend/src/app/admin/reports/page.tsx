"use client";

import { useState } from "react";
import { adminApi } from "@/features/admin/api";
import { formatDate, sentence, countLabel } from "@/features/admin/format";
import { useAdminList } from "@/features/admin/use-admin-list";
import { usePeople } from "@/features/admin/use-lookups";
import { AdminHeader } from "@/features/admin/components/admin-header";
import { Chips, Toolbar } from "@/features/admin/components/toolbar";
import { DataTable } from "@/features/admin/components/data-table";
import { ListState } from "@/features/admin/components/list-state";
import { StateBadge } from "@/features/admin/components/account-badge";
import { ReportSheet, REPORT_STATUS_LABEL } from "@/features/admin/components/report-sheet";
import type { AdminReport } from "@/features/admin/types";

const STATUSES = [
  { value: "PENDING", label: "New" },
  { value: "INVESTIGATING", label: "Investigating" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "DISMISSED", label: "Dismissed" },
  { value: "", label: "All" },
];
const TARGETS = [
  { value: "", label: "Anything" },
  { value: "USER", label: "People" },
  { value: "JOB", label: "Jobs" },
  { value: "MESSAGE", label: "Messages" },
  { value: "REVIEW", label: "Reviews" },
];

export default function AdminReportsPage() {
  const [status, setStatus] = useState("PENDING");
  const [targetType, setTargetType] = useState("");
  const [selected, setSelected] = useState<AdminReport | null>(null);
  const { nameOf } = usePeople();
  const query = useAdminList(["reports", status, targetType], (cursor) =>
    adminApi.getReports({ status: status || undefined, targetType: targetType || undefined, cursor })
  );
  const { rows } = query;
  const about = (r: AdminReport) => (r.targetType === "USER" ? nameOf(r.targetId) : sentence(r.targetType));
  const badge = (r: AdminReport) => <StateBadge value={r.status} label={REPORT_STATUS_LABEL[r.status]} />;

  return (
    <div>
      <AdminHeader title="Reports" note="Safety and conduct complaints from customers and workers." />

      <Toolbar count={query.isLoading ? "Loading" : countLabel(rows.length, query.hasNextPage, "report")}>
        <div className="flex flex-col gap-2 xl:flex-row xl:gap-5">
          <Chips label="Status" options={STATUSES} value={status} onChange={setStatus} />
          <Chips label="About" options={TARGETS} value={targetType} onChange={setTargetType} />
        </div>
      </Toolbar>

      <ListState
        query={query}
        count={rows.length}
        empty={
          status === "PENDING"
            ? { title: "No new reports", note: "Anything a customer or worker reports appears here." }
            : { title: "Nothing here", note: "No reports match these filters." }
        }
      >
        <DataTable
          label="Reports"
          rows={rows}
          rowKey={(r) => r.id}
          onOpen={setSelected}
          columns={[
            { header: "Reason", className: "w-56", cell: (r) => <span className="font-semibold">{sentence(r.reason)}</span> },
            { header: "Details", className: "hidden lg:table-cell", cell: (r) => r.description },
            { header: "About", className: "w-40", cell: about },
            { header: "From", className: "hidden w-40 xl:table-cell", cell: (r) => nameOf(r.reporterId) },
            { header: "Sent", className: "w-32", cell: (r) => formatDate(r.createdAt) },
            { header: "Status", className: "w-36", cell: badge },
          ]}
          stacked={(r) => ({
            title: sentence(r.reason),
            meta: `${about(r)}, ${formatDate(r.createdAt)}`,
            aside: badge(r),
          })}
        />
      </ListState>

      <ReportSheet report={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
