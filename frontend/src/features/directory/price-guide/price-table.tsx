import { formatINR } from "@/lib/utils";
import type { Priced } from "./price-ranges";

export function PriceTable({ entries }: { entries: Priced[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm tabular-nums sm:text-base">
        <caption className="sr-only">Lower, typical and upper price per trade</caption>
        <thead>
          <tr className="border-b text-muted-foreground">
            <th scope="col" className="py-2 text-left font-semibold">
              Trade
            </th>
            <th scope="col" className="py-2 pl-2 text-right font-semibold">
              From
            </th>
            <th scope="col" className="py-2 pl-2 text-right font-semibold">
              Typical
            </th>
            <th scope="col" className="py-2 pl-2 text-right font-semibold">
              To
            </th>
            <th scope="col" className="py-2 pl-2 text-right font-semibold">
              Jobs
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {entries.map((e) => (
            <tr key={e.category.id}>
              <th scope="row" className="py-3 text-left font-semibold">
                {e.category.name}
              </th>
              <td className="py-3 pl-2 text-right">{formatINR(e.low)}</td>
              <td className="py-3 pl-2 text-right font-bold">{formatINR(e.typical)}</td>
              <td className="py-3 pl-2 text-right">{formatINR(e.high)}</td>
              <td className="py-3 pl-2 text-right">{e.sampleSize}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
