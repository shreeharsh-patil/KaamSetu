"use client";

import { useState } from "react";
import { adminApi } from "@/features/admin/api";
import { formatDate, sentence, countLabel } from "@/features/admin/format";
import { useAdminList } from "@/features/admin/use-admin-list";
import { useCategories, usePeople } from "@/features/admin/use-lookups";
import { AdminHeader } from "@/features/admin/components/admin-header";
import { Chips, ExportButton, SearchBox, Toolbar } from "@/features/admin/components/toolbar";
import { DataTable } from "@/features/admin/components/data-table";
import { ListState } from "@/features/admin/components/list-state";
import { DetailSheet } from "@/features/admin/components/detail-sheet";
import { JobFacts } from "@/features/admin/components/job-facts";
import { StatusBadge } from "@/components/shared/status-badge";
import type { AdminJob } from "@/features/admin/types";

const STATUSES = [
  { value: "", label: "All" },
  { value: "OPEN", label: "Open" },
  { value: "MATCHING", label: "Searching" },
  { value: "OFFERED", label: "Offered" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "EN_ROUTE", label: "On the way" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "DISPUTED", label: "Disputed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "EXPIRED", label: "Expired" },
];

export default function AdminJobsPage() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AdminJob | null>(null);
  const { nameOf } = usePeople();
  const categories = useCategories();

  const query = useAdminList(["jobs", status], (cursor) => adminApi.getJobs({ status: status || undefined, cursor }));
  const categoryOf = (j: AdminJob) => categories.get(j.categoryId)?.name ?? "";
  const workerOf = (j: AdminJob) => (j.assignedWorkerId ? nameOf(j.assignedWorkerId) : "Nobody yet");
  const term = search.trim().toLowerCase();
  const rows = term
    ? query.rows.filter((j) =>
        `${j.title} ${j.description ?? ""} ${categoryOf(j)} ${nameOf(j.customerId)} ${workerOf(j)}`.toLowerCase().includes(term)
      )
    : query.rows;

  return (
    <div>
      <AdminHeader title="Jobs">
        <ExportButton
          name="kaamsetu-jobs"
          rows={rows}
          columns={[
            { header: "Title", value: (j) => j.title },
            { header: "Trade", value: categoryOf },
            { header: "Status", value: (j) => j.status },
            { header: "Urgency", value: (j) => j.urgency },
            { header: "Customer", value: (j) => nameOf(j.customerId) },
            { header: "Worker", value: (j) => (j.assignedWorkerId ? workerOf(j) : "") },
            { header: "Posted", value: (j) => j.createdAt },
            { header: "Job id", value: (j) => j.id },
          ]}
        />
      </AdminHeader>

      <Toolbar count={query.isLoading ? "Loading" : countLabel(rows.length, query.hasNextPage, "job")}>
        <SearchBox value={search} onChange={setSearch} label="Filter by job, trade or person" />
        <Chips label="Stage" options={STATUSES} value={status} onChange={setStatus} />
      </Toolbar>

      <ListState
        query={query}
        count={rows.length}
        empty={{ title: "No jobs here", note: "Nothing matches this stage and search." }}
      >
        <DataTable
          label="Jobs"
          rows={rows}
          rowKey={(j) => j.id}
          onOpen={setSelected}
          columns={[
            { header: "Job", cell: (j) => <span className="font-semibold">{j.title}</span> },
            { header: "Trade", className: "hidden w-36 lg:table-cell", cell: categoryOf },
            { header: "Customer", className: "w-40", cell: (j) => nameOf(j.customerId) },
            { header: "Worker", className: "hidden w-40 xl:table-cell", cell: workerOf },
            { header: "Status", className: "w-44", cell: (j) => <StatusBadge status={j.status} /> },
            { header: "Posted", className: "hidden w-32 lg:table-cell", cell: (j) => formatDate(j.createdAt) },
          ]}
          stacked={(j) => ({
            title: j.title,
            meta: `${categoryOf(j) || sentence(j.urgency)}, ${formatDate(j.createdAt)}`,
            aside: <StatusBadge status={j.status} />,
          })}
        />
      </ListState>

      <DetailSheet open={Boolean(selected)} onClose={() => setSelected(null)} title="Job details">
        {selected && <JobFacts jobId={selected.id} timeline />}
      </DetailSheet>
    </div>
  );
}
