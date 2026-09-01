"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "@/components/icons";
import { SectionHead } from "@/components/ui/panel";
import { directoryApi, DIRECTORY_KEYS } from "@/features/workers/directory";
import { disputesApi, DISPUTE_KEYS, isOpenDispute } from "@/features/disputes/api";
import { customerApi, CUSTOMER_PROFILE_KEY } from "../../api";

/** The places, people and open problems this account keeps. */
export function SideRail() {
  const profile = useQuery({ queryKey: CUSTOMER_PROFILE_KEY, queryFn: customerApi.me });
  const workers = useQuery({ queryKey: DIRECTORY_KEYS.saved, queryFn: directoryApi.saved, retry: false });
  const disputes = useQuery({ queryKey: DISPUTE_KEYS.all, queryFn: () => disputesApi.mine({ limit: 50 }), retry: false });

  const addresses = profile.data?.savedAddresses ?? [];
  const saved = workers.data?.workers ?? [];
  const open = disputes.data?.items.filter(isOpenDispute).length ?? 0;
  const home = addresses.find((a) => a.isDefault) ?? addresses[0];

  return (
    <section aria-labelledby="yours">
      <SectionHead id="yours" title="Yours" />
      <ul className="rounded-2xl bg-card px-4">
        <Row
          href="/customer/addresses"
          title="Saved addresses"
          note={home ? `${home.label}: ${home.addressLine || home.city}` : "Add one to book faster"}
        />
        <Row
          href="/customer/saved"
          title="Saved workers"
          note={saved.length ? saved.map((w) => w.displayName).slice(0, 3).join(", ") : "Keep the ones you liked"}
        />
        <Row
          href="/customer/disputes"
          title="Reported problems"
          note={open ? `${open} still open` : "Nothing open"}
          urgent={open > 0}
        />
      </ul>
    </section>
  );
}

function Row({ href, title, note, urgent }: { href: string; title: string; note: string; urgent?: boolean }) {
  return (
    <li className="border-b border-border last:border-b-0">
      <Link href={href} className="flex items-center gap-3 rounded-lg py-4">
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{title}</span>
          <span className={urgent ? "block truncate text-sm font-semibold text-destructive" : "block truncate text-sm text-muted-foreground"}>
            {note}
          </span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0" />
      </Link>
    </li>
  );
}
