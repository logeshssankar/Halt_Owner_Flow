import { useState } from "react";
import {
   INITIAL_BANK_ACCOUNT,
   INITIAL_PAYOUT_HISTORY,
   INITIAL_PAYOUTS_KPI,
} from "../data/ownerPayoutsData";

export default function PayoutsView({
   currentProperty,
   search = "",
   kpis = INITIAL_PAYOUTS_KPI,
   payouts = INITIAL_PAYOUT_HISTORY,
   bankAccount = INITIAL_BANK_ACCOUNT,
}) {
   const [selectedPayoutId, setSelectedPayoutId] = useState(payouts[0]?.id ?? "");
   const [showBankCard, setShowBankCard] = useState(false);
   const [notice, setNotice] = useState(null);

   const q = search.trim().toLowerCase();

   const visiblePayouts = q
      ? payouts.filter(
           (row) =>
              row.period.toLowerCase().includes(q) ||
              row.paidOn.toLowerCase().includes(q) ||
              row.status.toLowerCase().includes(q) ||
              row.net.toLowerCase().includes(q)
        )
      : payouts;

   const activePayout =
      payouts.find((p) => p.id === selectedPayoutId) ?? visiblePayouts[0] ?? payouts[0];

   const triggerCsvDownload = (filename, rows) => {
      const csv = rows.map((r) => r.join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
   };

   const handleDownloadAll = () => {
      triggerCsvDownload(`${currentProperty?.id ?? "property"}-payout-history.csv`, [
         ["Period", "Bookings", "Gross", "Net", "Paid On", "Status"],
         ...visiblePayouts.map((row) => [
            `"${row.period}"`,
            row.bookings,
            `"${row.gross}"`,
            `"${row.net}"`,
            `"${row.paidOn}"`,
            `"${row.status}"`,
         ]),
      ]);
      setNotice(`Downloaded ${visiblePayouts.length} settlement records.`);
   };

   const handleDownloadStatement = () => {
      if (!activePayout) return;
      triggerCsvDownload(
         `statement-${activePayout.period.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}.csv`,
         [
            ["Line Item", "Amount"],
            ["Period", `"${activePayout.statementPeriodLabel}"`],
            ["Gross room revenue", `"${activePayout.statement.grossRoomRevenue}"`],
            ["Platform commission (9%)", `"${activePayout.statement.platformCommission}"`],
            ["GST on commission (18%)", `"${activePayout.statement.gstOnCommission}"`],
            ["Adjustments", `"${activePayout.statement.adjustments}"`],
            ["Net payout", `"${activePayout.statement.netPayout}"`],
            ["Account", `"Account ending ${bankAccount.accountEnding} · ${bankAccount.bankName}"`],
         ]
      );
      setNotice(`Downloaded payout statement for ${activePayout.statementPeriodLabel}.`);
   };

   return (
      <div className="space-y-4">
         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Payouts
               </h1>
               <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                  Settlements, statements and your bank account
               </p>
            </div>

            <div className="flex items-center gap-2.5">
               <button
                  type="button"
                  onClick={() => setShowBankCard((prev) => !prev)}
                  aria-expanded={showBankCard ? "true" : "false"}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
               >
                  Bank details
               </button>

               <button
                  type="button"
                  onClick={handleDownloadAll}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
               >
                  Download all
               </button>
            </div>
         </div>

         {showBankCard && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
               <div className="flex flex-wrap items-center gap-6 text-xs">
                  <div>
                     <div className="text-[11px] text-slate-400">Account holder</div>
                     <div className="mt-0.5 font-semibold text-slate-900">
                        {bankAccount.accountHolder}
                     </div>
                  </div>
                  <div>
                     <div className="text-[11px] text-slate-400">Bank &amp; account</div>
                     <div className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                        {bankAccount.bankName} · •••• {bankAccount.accountEnding}
                     </div>
                  </div>
                  <div>
                     <div className="text-[11px] text-slate-400">IFSC</div>
                     <div className="mt-0.5 font-mono font-semibold text-slate-900">
                        {bankAccount.ifsc}
                     </div>
                  </div>
                  <div>
                     <div className="text-[11px] text-slate-400">Schedule</div>
                     <div className="mt-0.5 font-semibold text-slate-900">
                        {bankAccount.payoutCycle}
                     </div>
                  </div>
               </div>

               <button
                  type="button"
                  onClick={() => setShowBankCard(false)}
                  className="cursor-pointer text-xs font-semibold text-slate-500 hover:text-slate-800"
               >
                  Close
               </button>
            </div>
         )}

         {notice && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-2xs">
               {notice}
            </div>
         )}

         <section aria-label="Payout summary" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {kpis.availableBalance.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {kpis.availableBalance.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {kpis.availableBalance.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {kpis.paidThisMonth.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {kpis.paidThisMonth.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {kpis.paidThisMonth.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {kpis.heldForStays.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {kpis.heldForStays.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {kpis.heldForStays.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {kpis.commissionRate.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {kpis.commissionRate.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {kpis.commissionRate.subtext}
               </div>
            </div>
         </section>

         <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="self-start rounded-xl border border-slate-200/90 bg-white shadow-2xs xl:col-span-8">
               <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                  <h2 className="text-sm font-bold text-slate-900">Payout history</h2>
                  <span className="font-mono text-[11px] text-slate-400">GET /payouts</span>
               </div>

               <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                     <thead>
                        <tr className="border-b border-slate-100 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                           <th className="py-2.5 pr-3 pl-5">PERIOD</th>
                           <th className="px-3 py-2.5">BOOKINGS</th>
                           <th className="px-3 py-2.5">GROSS</th>
                           <th className="px-3 py-2.5">NET</th>
                           <th className="px-3 py-2.5">PAID ON</th>
                           <th className="py-2.5 pr-5 pl-3">STATUS</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 text-xs">
                        {visiblePayouts.map((row) => {
                           const isSelected = activePayout?.id === row.id;
                           const isScheduled = row.status === "Scheduled";

                           return (
                              <tr
                                 key={row.id}
                                 onClick={() => setSelectedPayoutId(row.id)}
                                 className={`cursor-pointer transition-colors ${
                                    isSelected ? "bg-slate-50/90" : "hover:bg-slate-50/70"
                                 }`}
                              >
                                 <td className="py-3 pr-3 pl-5 font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                                    {row.period}
                                 </td>
                                 <td className="px-3 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                                    {row.bookings}
                                 </td>
                                 <td className="px-3 py-3 text-slate-700 tabular-nums whitespace-nowrap">
                                    {row.gross}
                                 </td>
                                 <td className="px-3 py-3 font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                                    {row.net}
                                 </td>
                                 <td className="px-3 py-3 text-slate-500 tabular-nums whitespace-nowrap">
                                    {row.paidOn}
                                 </td>
                                 <td className="py-3 pr-5 pl-3 whitespace-nowrap">
                                    <span
                                       className={
                                          isScheduled
                                             ? "inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 ring-1 ring-blue-200/80 ring-inset"
                                             : "inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200/80 ring-inset"
                                       }
                                    >
                                       {row.status}
                                    </span>
                                 </td>
                              </tr>
                           );
                        })}
                     </tbody>
                  </table>
               </div>
            </div>

            {activePayout && (
               <div className="self-start rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs xl:col-span-4">
                  <div className="flex items-baseline justify-between gap-2">
                     <h2 className="text-sm font-bold text-slate-900">Statement</h2>
                     <span className="text-xs text-slate-400 tabular-nums">
                        {activePayout.statementPeriodLabel}
                     </span>
                  </div>

                  <dl className="mt-4 divide-y divide-slate-100 text-xs">
                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Gross room revenue</dt>
                        <dd className="font-semibold text-slate-900 tabular-nums">
                           {activePayout.statement.grossRoomRevenue}
                        </dd>
                     </div>

                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Platform commission (9%)</dt>
                        <dd className="font-semibold text-slate-800 tabular-nums">
                           {activePayout.statement.platformCommission}
                        </dd>
                     </div>

                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">GST on commission (18%)</dt>
                        <dd className="font-semibold text-slate-800 tabular-nums">
                           {activePayout.statement.gstOnCommission}
                        </dd>
                     </div>

                     <div className="flex items-center justify-between py-2.5">
                        <dt className="text-slate-400">Adjustments</dt>
                        <dd className="font-semibold text-slate-800 tabular-nums">
                           {activePayout.statement.adjustments}
                        </dd>
                     </div>
                  </dl>

                  <div className="mt-2 border-t border-slate-200/90 pt-3.5">
                     <div className="flex items-start justify-between gap-2">
                        <div>
                           <div className="text-xs font-bold text-slate-900">Net payout</div>
                           <div className="mt-0.5 text-[11px] text-slate-400">
                              To account ending {bankAccount.accountEnding} · {bankAccount.bankName}
                           </div>
                        </div>
                        <div className="text-sm font-bold text-slate-900 tabular-nums">
                           {activePayout.statement.netPayout}
                        </div>
                     </div>

                     <button
                        type="button"
                        onClick={handleDownloadStatement}
                        className="mt-4 inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
                     >
                        Download statement
                     </button>
                  </div>
               </div>
            )}
         </section>
      </div>
   );
}