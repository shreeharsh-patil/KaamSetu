"use client";

import { useState } from "react";
import { adminApi } from "@/features/admin/api";
import { formatDateTime, sentence, shortId, countLabel } from "@/features/admin/format";
import { useAdminList } from "@/features/admin/use-admin-list";
import { usePeople } from "@/features/admin/use-lookups";
import { AdminHeader } from "@/features/admin/components/admin-header";
import { Chips, ExportButton, SearchBox, Toolbar } from "@/features/admin/components/toolbar";
import { DataTable } from "@/features/admin/components/data-table";
import { ListState } from "@/features/admin/components/list-state";
import { DetailSheet, Facts, SheetSection } from "@/features/admin/components/detail-sheet";
import type { AuditLog } from "@/features/admin/types";

const RESOURCES = [
  { value: "", label: "Everything" },
  { value: "USER", label: "Accounts" },
  { value: "VERIFICATION_REQUEST", label: "Verifications" },
  { value: "DISPUTE", label: "Disputes" },
  { value: "REPORT", label: "Reports" },
  { value: "TRANSACTION", label: "Money" },
  { value: "SERVICE_CATEGORY", label: "Trades" },
  { value: "SKILL", label: "Skills" },
];

/** The note an administrator left, under whichever key that action used. */
function noteOf(log: AuditLog) {
  const d = log.details ?? {};
  const note = d.reason ?? d.rejectionReason ?? d.resolution ?? d.resolutionNotes;
  return typeof note === "string" ? note : "";
}

const targetOf = (log: AuditLog) => `${sentence(log.resourceType)} ${shortId(log.resourceId)}`;

export default function AdminAuditPage() {
  const [resourceType, setResourceType] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AuditLog | null>(null);
  const { nameOf } = usePeople();

  const query = useAdminList(["audit", resourceType], (cursor) =>
    adminApi.getAuditLogs({ resourceType: resourceType || undefined, cursor })
  );
  const term = search.trim().toLowerCase();
  const rows = term
    ? query.rows.filter((l) =>
        `${sentence(l.action)} ${nameOf(l.actorId)} ${l.resourceId} ${noteOf(l)}`.toLowerCase().includes(term)
      )
    : query.rows;

  return (
    <div>
      <AdminHeader title="Audit log" note="Every staff action, newest first. Entries cannot be changed.">
        <ExportButton
          name="kaamsetu-audit"
          rows={rows}
          columns={[
            { header: "When", value: (l) => l.createdAt },
            { header: "Who", value: (l) => nameOf(l.actorId) },
            { header: "Role", value: (l) => l.actorRole },
            { header: "Action", value: (l) => l.action },
            { header: "Target type", value: (l) => l.resourceType },
            { header: "Target id", value: (l) => l.resourceId },
            { header: "Note", value: noteOf },
            { header: "IP address", value: (l) => l.ipAddress },
          ]}
        />
      </AdminHeader>

      <Toolbar count={query.isLoading ? "Loading" : countLabel(rows.length, query.hasNextPage, "entry", "entries")}>
        <SearchBox value={search} onChange={setSearch} label="Filter by action, person or note" />
        <Chips label="Kind of record" options={RESOURCES} value={resourceType} onChange={setResourceType} />
      </Toolbar>

      <ListState
        query={query}
        count={rows.length}
        empty={{ title: "Nothing recorded", note: "Staff actions appear here as soon as they happen." }}
      >
        <DataTable
          label="Audit log"
          rows={rows}
          rowKey={(l) => l.id}
          onOpen={setSelected}
          columns={[
            { header: "When", className: "w-40 tabular-nums", cell: (l) => formatDateTime(l.createdAt) },
            { header: "Action", className: "w-56", cell: (l) => <span className="font-semibold">{sentence(l.action)}</span> },
            { header: "Who", className: "w-40", cell: (l) => nameOf(l.actorId) },
            { header: "Target", className: "hidden w-48 xl:table-cell", cell: targetOf },
            { header: "Note", className: "hidden lg:table-cell", cell: noteOf },
          ]}
          stacked={(l) => ({
            title: sentence(l.action),
            meta: `${formatDateTime(l.createdAt)}, ${nameOf(l.actorId)}`,
          })}
        />
      </ListState>

      <DetailSheet
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? sentence(selected.action) : ""}
        description={selected ? formatDateTime(selected.createdAt) : undefined}
      >
        {selected && (
          <>
            <Facts
              items={[
                ["Who", nameOf(selected.actorId)],
                ["Role", sentence(selected.actorRole)],
                ["Target", sentence(selected.resourceType)],
                ["Target id", <span key="t" className="text-sm">{selected.resourceId}</span>],
                ["IP address", selected.ipAddress],
                ["Note", noteOf(selected)],
              ]}
            />
            {(["before", "after", "details"] as const).map((key) =>
              selected[key] ? (
                <SheetSection key={key} title={sentence(key)}>
                  <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-muted p-3 text-xs">
                    {JSON.stringify(selected[key], null, 2)}
                  </pre>
                </SheetSection>
              ) : null
            )}
          </>
        )}
      </DetailSheet>
    </div>
  );
}
