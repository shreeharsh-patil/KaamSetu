import { ToolArt } from "@/components/three/tool-art";
import { cn } from "@/lib/utils";

export interface TradeOption {
  id: string;
  name: string;
  slug: string;
}

export function TradePicker({
  trades,
  loading,
  selected,
  onSelect,
}: {
  trades: TradeOption[];
  loading: boolean;
  selected: string;
  onSelect: (slug: string) => void;
}) {
  const tile = (active: boolean) =>
    cn(
      "flex w-[104px] shrink-0 snap-start flex-col items-center justify-end lg:w-auto lg:min-w-0 lg:flex-1 lg:shrink lg:px-1 gap-1 rounded-2xl px-2 pb-2.5 pt-2 text-center text-[13px] font-semibold leading-tight transition-colors",
      active ? "bg-marigold text-ink" : "bg-card hover:bg-foreground/[0.07]"
    );

  // Without the trade list (it failed to load) an "All" tile on its own filters nothing.
  if (!loading && trades.length === 0) return null;

  return (
    <div
      role="group"
      aria-label="Trade"
      className="scrollbar-hide -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:px-0"
    >
      <button type="button" aria-pressed={!selected} onClick={() => onSelect("")} className={tile(!selected)}>
        <span aria-hidden className="font-display flex h-[72px] items-center text-3xl">
          All
        </span>
        <span>All trades</span>
      </button>
      {loading
        ? Array.from({ length: 6 }, (_, i) => <span key={i} className="skeleton h-[124px] w-[104px] shrink-0" />)
        : trades.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={selected === t.slug}
              onClick={() => onSelect(selected === t.slug ? "" : t.slug)}
              className={tile(selected === t.slug)}
            >
              <ToolArt trade={t.slug} className="h-[72px] w-[72px]" sizes="72px" />
              <span className="flex min-h-[2.2em] items-center">{t.name}</span>
            </button>
          ))}
    </div>
  );
}
