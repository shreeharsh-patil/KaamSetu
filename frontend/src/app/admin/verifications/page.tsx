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
import { VerificationSheet } from "@/features/admin/components/verification-sheet";
import type { VerificationRequest } from "@/features/admin/types";

const STATUSES = [
  { value: "PENDING", label: "Waiting" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "", label: "All" },
];

export default function AdminVerificationsPage() {
  const [status, setStatus] = useState("PENDING");
  const [selected, setSelected] = useState<VerificationRequest | null>(null);
  const { nameOf } = usePeople();
  const query = useAdminList(["verifications", status], (cursor) =>
    adminApi.getVerifications({ status: status || undefined, cursor })
  );
  const { rows } = query;
  const files = (r: VerificationRequest) => `${r.documents.length} ${r.documents.length === 1 ? "file" : "files"}`;

  return (
    <div>
      <AdminHeader title="Verifications" note="Check the documents before a worker is shown as verified." />

      <Toolbar count={query.isLoading ? "Loading" : countLabel(rows.length, query.hasNextPage, "request")}>
        <Chips label="Status" options={STATUSES} value={status} onChange={setStatus} />
      </Toolbar>

      <ListState
        query={query}
        count={rows.length}
        empty={
          status === "PENDING"
            ? { title: "No one is waiting", note: "New requests from workers appear here." }
            : { title: "Nothing here", note: "No requests have this status." }
        }
      >
        <DataTable
          label="Verification requests"
          rows={rows}
          rowKey={(r) => r.id}
          onOpen={setSelected}
          columns={[
            { header: "Worker", cell: (r) => <span className="font-semibold">{nameOf(r.workerId)}</span> },
            { header: "Document", className: "w-48", cell: (r) => sentence(r.type) },
            { header: "Files", className: "hidden w-24 lg:table-cell", cell: files },
            { header: "Sent", className: "w-32", cell: (r) => formatDate(r.createdAt) },
            { header: "Status", className: "w-32", cell: (r) => <StateBadge value={r.status} /> },
          ]}
          stacked={(r) => ({
            title: nameOf(r.workerId),
            meta: `${sentence(r.type)}, sent ${formatDate(r.createdAt)}`,
            aside: <StateBadge value={r.status} />,
          })}
        />
      </ListState>

      <VerificationSheet request={selected} name={selected ? nameOf(selected.workerId) : ""} onClose={() => setSelected(null)} />
    </div>
  );
}
