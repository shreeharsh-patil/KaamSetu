"use client";

import { useState } from "react";
import { adminApi } from "@/features/admin/api";
import { formatDate, formatDateTime, sentence, countLabel } from "@/features/admin/format";
import { useAdminList } from "@/features/admin/use-admin-list";
import { useDebounced } from "@/features/admin/use-debounced";
import { usePeople } from "@/features/admin/use-lookups";
import { AdminHeader } from "@/features/admin/components/admin-header";
import { Chips, ExportButton, SearchBox, Toolbar } from "@/features/admin/components/toolbar";
import { DataTable } from "@/features/admin/components/data-table";
import { ListState } from "@/features/admin/components/list-state";
import { DetailSheet, Facts } from "@/features/admin/components/detail-sheet";
import { StateBadge } from "@/features/admin/components/account-badge";
import { SuspendControl } from "@/features/admin/components/user-actions";
import type { AdminUser } from "@/features/admin/types";

const ROLES = [
  { value: "", label: "Everyone" },
  { value: "CUSTOMER", label: "Customers" },
  { value: "WORKER", label: "Workers" },
  { value: "ADMIN", label: "Admins" },
  { value: "SUPPORT", label: "Support" },
];
const STATUSES = [
  { value: "", label: "Any status" },
  { value: "ACTIVE", label: "Active" },
  { value: "SUSPENDED", label: "Suspended" },
];

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { nameOf } = usePeople();

  // The API treats the search as a pattern, so symbols such as "+" are dropped.
  const term = useDebounced(search.replace(/[()[\]{}*+?^$|\\]/g, "").trim());
  const query = useAdminList(["users", term, role, status], (cursor) =>
    adminApi.getUsers({ search: term || undefined, role: role || undefined, status: status || undefined, cursor })
  );
  const { rows } = query;
  const selected = rows.find((u) => u.id === selectedId) ?? null;
  const label = (u: AdminUser) => u.name ?? nameOf(u.id);
  const knownName = (u: AdminUser) => (label(u) === u.phone ? u.email : label(u));

  return (
    <div>
      <AdminHeader title="Users">
        <ExportButton
          name="kaamsetu-users"
          rows={rows}
          columns={[
            { header: "Name", value: (u) => (label(u) === u.phone ? "" : label(u)) },
            { header: "Phone", value: (u) => u.phone },
            { header: "Email", value: (u) => u.email },
            { header: "Role", value: (u) => u.role },
            { header: "Status", value: (u) => u.status },
            { header: "Joined", value: (u) => u.createdAt },
            { header: "User id", value: (u) => u.id },
          ]}
        />
      </AdminHeader>

      <Toolbar count={query.isLoading ? "Loading" : countLabel(rows.length, query.hasNextPage, "account")}>
        <SearchBox value={search} onChange={setSearch} label="Search phone or email" />
        <div className="flex flex-col gap-2 lg:flex-row lg:gap-5">
          <Chips label="Role" options={ROLES} value={role} onChange={setRole} />
          <Chips label="Status" options={STATUSES} value={status} onChange={setStatus} />
        </div>
      </Toolbar>

      <ListState
        query={query}
        count={rows.length}
        empty={{ title: "No accounts match", note: "Clear the search or pick a wider filter." }}
      >
        <DataTable
          label="Users"
          rows={rows}
          rowKey={(u) => u.id}
          onOpen={(u) => setSelectedId(u.id)}
          columns={[
            { header: "Phone", className: "w-44 font-semibold tabular-nums", cell: (u) => u.phone },
            {
              header: "Name or email",
              cell: (u) => knownName(u) ?? <span className="text-muted-foreground">Not given</span>,
            },
            { header: "Role", className: "w-28", cell: (u) => sentence(u.role) },
            { header: "Status", className: "w-32", cell: (u) => <StateBadge value={u.status} /> },
            { header: "Joined", className: "hidden w-32 lg:table-cell", cell: (u) => formatDate(u.createdAt) },
          ]}
          stacked={(u) => ({
            title: label(u),
            meta: label(u) === u.phone ? sentence(u.role) : `${sentence(u.role)}, ${u.phone}`,
            aside: u.status !== "ACTIVE" ? <StateBadge value={u.status} /> : null,
          })}
        />
      </ListState>

      <DetailSheet
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? label(selected) : ""}
        description={selected ? sentence(selected.role) : undefined}
      >
        {selected && (
          <>
            <Facts
              items={[
                ["Phone", <a key="p" className="underline" href={`tel:${selected.phone}`}>{selected.phone}</a>],
                ["Phone confirmed", selected.phoneVerified ? "Yes" : "No"],
                ["Email", selected.email],
                ["Status", <StateBadge key="s" value={selected.status} />],
                ["Language", selected.preferredLanguage],
                ["Joined", formatDateTime(selected.createdAt)],
                ["Last signed in", selected.lastLoginAt ? formatDateTime(selected.lastLoginAt) : "Never recorded"],
                ["User id", <span key="id" className="text-sm">{selected.id}</span>],
              ]}
            />
            <div className="mt-6">
              <SuspendControl key={selected.id} userId={selected.id} status={selected.status} name={label(selected)} />
            </div>
          </>
        )}
      </DetailSheet>
    </div>
  );
}
