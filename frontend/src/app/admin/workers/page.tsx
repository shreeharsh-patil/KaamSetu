"use client";

import { useState } from "react";
import Link from "next/link";
import { adminApi } from "@/features/admin/api";
import { formatDate, sentence, countLabel } from "@/features/admin/format";
import { useAdminList } from "@/features/admin/use-admin-list";
import { usePeople, useSkillNames } from "@/features/admin/use-lookups";
import { AdminHeader } from "@/features/admin/components/admin-header";
import { Chips, ExportButton, SearchBox, Toolbar } from "@/features/admin/components/toolbar";
import { DataTable } from "@/features/admin/components/data-table";
import { ListState } from "@/features/admin/components/list-state";
import { DetailSheet, Facts, SheetSection } from "@/features/admin/components/detail-sheet";
import { StateBadge } from "@/features/admin/components/account-badge";
import { SuspendControl } from "@/features/admin/components/user-actions";
import { Button } from "@/components/ui/button";
import type { AdminWorker } from "@/features/admin/types";

const VERIFICATION = [
  { value: "", label: "Everyone" },
  { value: "VERIFIED", label: "Verified" },
  { value: "PENDING", label: "Pending" },
  { value: "REJECTED", label: "Rejected" },
  { value: "UNVERIFIED", label: "Not submitted" },
];
const AVAILABILITY = [
  { value: "", label: "Any availability" },
  { value: "AVAILABLE", label: "Available" },
  { value: "BUSY", label: "Busy" },
  { value: "OFFLINE", label: "Offline" },
];
const verification = (w: AdminWorker) =>
  w.verificationStatus === "UNVERIFIED" ? "Not submitted" : sentence(w.verificationStatus);

export default function AdminWorkersPage() {
  const [verificationStatus, setVerification] = useState("");
  const [availability, setAvailability] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { userById } = usePeople();
  const skillNames = useSkillNames();

  const query = useAdminList(["workers", verificationStatus, availability], (cursor) =>
    adminApi.getWorkers({
      verificationStatus: verificationStatus || undefined,
      availabilityStatus: availability || undefined,
      cursor,
    })
  );
  const skillsOf = (w: AdminWorker) => w.skills.map((s) => skillNames.get(s.skillId)).filter(Boolean).join(", ");
  const phoneOf = (w: AdminWorker) => userById.get(w.userId)?.phone ?? "";
  const term = search.trim().toLowerCase();
  const rows = term
    ? query.rows.filter((w) => `${w.name} ${phoneOf(w)} ${skillsOf(w)}`.toLowerCase().includes(term))
    : query.rows;
  const selected = query.rows.find((w) => w.id === selectedId) ?? null;
  const account = selected ? userById.get(selected.userId) : undefined;
  const ratingOf = (w: AdminWorker) => (w.rating.count > 0 ? `${w.rating.average.toFixed(1)} (${w.rating.count})` : "No ratings");

  return (
    <div>
      <AdminHeader title="Workers">
        <ExportButton
          name="kaamsetu-workers"
          rows={rows}
          columns={[
            { header: "Name", value: (w) => w.name },
            { header: "Phone", value: phoneOf },
            { header: "Skills", value: skillsOf },
            { header: "Verification", value: (w) => w.verificationStatus },
            { header: "Availability", value: (w) => w.availabilityStatus },
            { header: "Completed jobs", value: (w) => w.completedJobs },
            { header: "Joined", value: (w) => w.createdAt },
          ]}
        />
      </AdminHeader>

      <Toolbar count={query.isLoading ? "Loading" : countLabel(rows.length, query.hasNextPage, "worker")}>
        <SearchBox value={search} onChange={setSearch} label="Filter by name, phone or skill" />
        <div className="flex flex-col gap-2 xl:flex-row xl:gap-5">
          <Chips label="Verification" options={VERIFICATION} value={verificationStatus} onChange={setVerification} />
          <Chips label="Availability" options={AVAILABILITY} value={availability} onChange={setAvailability} />
        </div>
      </Toolbar>

      <ListState
        query={query}
        count={rows.length}
        empty={{ title: "No workers match", note: "Clear the search or pick a wider filter.", trade: "general-handyman" }}
      >
        <DataTable
          label="Workers"
          rows={rows}
          rowKey={(w) => w.id}
          onOpen={(w) => setSelectedId(w.id)}
          columns={[
            { header: "Name", cell: (w) => <span className="font-semibold">{w.name}</span> },
            { header: "Skills", className: "hidden lg:table-cell", cell: (w) => skillsOf(w) || "None listed" },
            { header: "Verification", className: "w-36", cell: (w) => <StateBadge value={w.verificationStatus} label={verification(w)} /> },
            { header: "Availability", className: "w-32", cell: (w) => <StateBadge value={w.availabilityStatus} /> },
            { header: "Jobs done", className: "w-28 text-right tabular-nums", cell: (w) => w.completedJobs },
          ]}
          stacked={(w) => ({
            title: w.name,
            meta: skillsOf(w) || phoneOf(w) || "No skills listed",
            aside: <StateBadge value={w.verificationStatus} label={verification(w)} />,
          })}
        />
      </ListState>

      <DetailSheet
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.name ?? ""}
        description={selected ? `Joined ${formatDate(selected.createdAt)}` : undefined}
        footer={
          selected && (
            <Button asChild>
              <Link href={`/workers/${selected.id}`}>Open public profile</Link>
            </Button>
          )
        }
      >
        {selected && (
          <>
            {selected.bio && <p className="mb-3 whitespace-pre-wrap break-words">{selected.bio}</p>}
            <Facts
              items={[
                ["Phone", account?.phone],
                ["Email", account?.email],
                ["Account", account ? <StateBadge key="a" value={account.status} /> : null],
                ["Verification", <StateBadge key="v" value={selected.verificationStatus} label={verification(selected)} />],
                ["Availability", <StateBadge key="av" value={selected.availabilityStatus} />],
                ["Rating", ratingOf(selected)],
                ["Jobs completed", selected.completedJobs],
                ["Jobs cancelled", selected.cancelledJobs],
                ["Travels up to", selected.serviceRadiusKm ? `${selected.serviceRadiusKm} km` : null],
                ["Languages", selected.languages.join(", ")],
              ]}
            />
            {selected.skills.length > 0 && (
              <SheetSection title="Skills">
                <Facts
                  items={selected.skills.map((s) => [
                    skillNames.get(s.skillId) ?? "Unlisted skill",
                    `${s.experienceYears} ${s.experienceYears === 1 ? "year" : "years"}`,
                  ])}
                />
              </SheetSection>
            )}
            {account && (
              <div className="mt-6">
                <SuspendControl key={selected.userId} userId={selected.userId} status={account.status} name={selected.name} />
              </div>
            )}
          </>
        )}
      </DetailSheet>
    </div>
  );
}
