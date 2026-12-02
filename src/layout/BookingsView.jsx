import { useState } from "react";
import {
   INITIAL_OWNER_BOOKINGS,
   INITIAL_OWNER_BOOKINGS_SUMMARY,
} from "../data/ownerBookingsData";

const SOURCE_OPTIONS = ["All", "Halt", "Booking.com", "Agoda", "MakeMyTrip"];
const PAYOUT_OPTIONS = ["All", "Scheduled", "Paid"];

export default function BookingsView({
   currentProperty,
   search = "",
   bookings = INITIAL_OWNER_BOOKINGS,
   summary = INITIAL_OWNER_BOOKINGS_SUMMARY,
}) {
   const [filterOpen, setFilterOpen] = useState(false);
   const [sourceFilter, setSourceFilter] = useState("All");
   const [payoutFilter, setPayoutFilter] = useState("All");
   const [notice, setNotice] = useState(null);

   const q = search.trim().toLowerCase();

   const filteredBookings = bookings.filter((item) => {
      if (sourceFilter !== "All" && item.source !== sourceFilter) return false;
      if (payoutFilter !== "All" && item.payout !== payoutFilter) return false;
      if (!q) return true;
      return (
         item.ref.toLowerCase().includes(q) ||
         item.guest.toLowerCase().includes(q) ||
         item.source.toLowerCase().includes(q) ||
         item.stay.toLowerCase().includes(q) ||
         item.payout.toLowerCase().includes(q)
      );
   });

   const handleExportCsv = () => {
      const headers = ["Ref", "Guest", "Source", "Stay", "Gross", "Commission", "Net", "Payout"];
      const csvLines = [
         headers.join(","),
         ...filteredBookings.map((row) =>
            [
               row.ref,
               `"${row.guest}"`,
               `"${row.source}"`,
               `"${row.stay}"`,
               `"${row.gross}"`,
               `"${row.commission}"`,
               `"${row.net}"`,
               `"${row.payout}"`,
            ].join(",")
         ),
      ];
      const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${currentProperty?.id ?? "property"}-bookings-earnings.csv`;
      link.click();
      URL.revokeObjectURL(url);
      setNotice(`Exported ${filteredBookings.length} booking earning rows to CSV.`);
   };

   const hasActiveFilters = sourceFilter !== "All" || payoutFilter !== "All";

   return (
      <div className="space-y-4">

         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Bookings and earnings
               </h1>
               <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                  Every booking with commission and payout status
               </p>
            </div>

            <div className="flex items-center gap-2.5">
               <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
               >
                  Export CSV
               </button>

               <button
                  type="button"
                  onClick={() => setFilterOpen((prev) => !prev)}
                  aria-expanded={filterOpen ? "true" : "false"}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
               >
                  <span>Filter</span>
                  {hasActiveFilters && (
                     <span className="size-1.5 rounded-full bg-[#f48a20]" aria-hidden="true" />
                  )}
               </button>
            </div>
         </div>

         {filterOpen && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                     <label htmlFor="filter-source" className="text-xs font-medium text-slate-500">
                        Source
                     </label>
                     <select
                        id="filter-source"
                        value={sourceFilter}
                        onChange={(e) => setSourceFilter(e.target.value)}
                        className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 focus:border-[#081c42] focus:outline-hidden"
                     >
                        {SOURCE_OPTIONS.map((src) => (
                           <option key={src} value={src}>
                              {src}
                           </option>
                        ))}
                     </select>
                  </div>

                  <div className="flex items-center gap-2">
                     <label htmlFor="filter-payout" className="text-xs font-medium text-slate-500">
                        Payout
                     </label>
                     <select
                        id="filter-payout"
                        value={payoutFilter}
                        onChange={(e) => setPayoutFilter(e.target.value)}
                        className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 focus:border-[#081c42] focus:outline-hidden"
                     >
                        {PAYOUT_OPTIONS.map((status) => (
                           <option key={status} value={status}>
                              {status}
                           </option>
                        ))}
                     </select>
                  </div>
               </div>

               {hasActiveFilters && (
                  <button
                     type="button"
                     onClick={() => {
                        setSourceFilter("All");
                        setPayoutFilter("All");
                     }}
                     className="cursor-pointer text-xs font-semibold text-[#0b2556] hover:underline"
                  >
                     Reset filters
                  </button>
               )}
            </div>
         )}

         {notice && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-2xs">
               {notice}
            </div>
         )}

         <section aria-label="Earnings summary" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {summary.bookingsThisMonth.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {summary.bookingsThisMonth.value}
               </div>
               <div className="mt-1 text-xs font-medium text-emerald-700">
                  {summary.bookingsThisMonth.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {summary.gross.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {summary.gross.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {summary.gross.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {summary.commission.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {summary.commission.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {summary.commission.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {summary.netToYou.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {summary.netToYou.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {summary.netToYou.subtext}
               </div>
            </div>
         </section>

         <section className="rounded-xl border border-slate-200/90 bg-white shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
               <h2 className="text-sm font-bold text-slate-900">All bookings</h2>
               <span className="font-mono text-[11px] text-slate-400">
                  GET /bookings
               </span>
            </div>

            <div className="overflow-x-auto">
               <table className="w-full border-collapse text-left">
                  <thead>
                     <tr className="border-b border-slate-100 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        <th className="py-2.5 pr-3 pl-5">REF</th>
                        <th className="px-3 py-2.5">GUEST</th>
                        <th className="px-3 py-2.5">SOURCE</th>
                        <th className="px-3 py-2.5">STAY</th>
                        <th className="px-3 py-2.5">GROSS</th>
                        <th className="px-3 py-2.5">COMMISSION</th>
                        <th className="px-3 py-2.5">NET</th>
                        <th className="py-2.5 pr-5 pl-3">PAYOUT</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                     {filteredBookings.map((row) => {
                        const isScheduled = row.payout === "Scheduled";
                        return (
                           <tr
                              key={row.ref}
                              className="transition-colors hover:bg-slate-50/80"
                           >
                              <td className="py-3 pr-3 pl-5 font-mono text-[11px] font-medium text-slate-700 whitespace-nowrap">
                                 {row.ref}
                              </td>
                              <td className="px-3 py-3 font-semibold text-slate-900 whitespace-nowrap">
                                 {row.guest}
                              </td>
                              <td className="px-3 py-3 text-slate-600 whitespace-nowrap">
                                 {row.source}
                              </td>
                              <td className="px-3 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                                 {row.stay}
                              </td>
                              <td className="px-3 py-3 text-slate-800 tabular-nums whitespace-nowrap">
                                 {row.gross}
                              </td>
                              <td className="px-3 py-3 text-slate-500 tabular-nums whitespace-nowrap">
                                 {row.commission}
                              </td>
                              <td className="px-3 py-3 font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                                 {row.net}
                              </td>
                              <td className="py-3 pr-5 pl-3 whitespace-nowrap">
                                 <span
                                    className={
                                       isScheduled
                                          ? "inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 ring-1 ring-blue-200/80 ring-inset"
                                          : "inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200/80 ring-inset"
                                    }
                                 >
                                    {row.payout}
                                 </span>
                              </td>
                           </tr>
                        );
                     })}
                  </tbody>
               </table>
            </div>
         </section>
      </div>
   );
}