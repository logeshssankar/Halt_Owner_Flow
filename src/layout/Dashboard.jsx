import { useState } from "react";
import { INITIAL_OWNER_DASHBOARD } from "../data/ownerDashboardData";

const ALERT_DOT_STYLES = {
   amber: "bg-[#f48a20]",
   rose: "bg-rose-600",
   blue: "bg-blue-600",
};

export default function Dashboard({
   data = INITIAL_OWNER_DASHBOARD,
   search = "",
   onNavigate,
   onDownloadReport,
   user = {
      initials: "RM",
      name: "Rahul Menon",
      role: "Owner",
   },
}) {
   const [selectedDay, setSelectedDay] = useState(null);
   const [statusMessage, setStatusMessage] = useState(null);

   const q = search.trim().toLowerCase();

   const filteredArrivals = q
      ? data.upcomingArrivals.filter(
           (item) =>
              item.guest.toLowerCase().includes(q) ||
              item.roomType.toLowerCase().includes(q) ||
              item.date.toLowerCase().includes(q) ||
              item.status.toLowerCase().includes(q)
        )
      : data.upcomingArrivals;

   const maxScale = data.revenueChart.maxScale || 48;

   const handleDownload = () => {
      if (onDownloadReport) {
         onDownloadReport();
         return;
      }

      const csvRows = [
         ["Guest", "Room Type", "Date", "Nights", "Status"].join(","),
         ...filteredArrivals.map((row) =>
            [`"${row.guest}"`, `"${row.roomType}"`, `"${row.date}"`, row.nights, `"${row.status}"`].join(",")
         ),
      ];
      const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "hotel-sea-breeze-nov-2026-report.csv";
      link.click();
      URL.revokeObjectURL(url);
      setStatusMessage("Downloaded owner performance report for November 2026.");
   };

   const handleOpenCalendar = () => {
      if (onNavigate) {
         onNavigate("calendar-and-rates");
      } else {
         setStatusMessage("Opened Calendar and rates view.");
      }
   };

   return (
      <div className="space-y-4">
       
         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {data.greeting},{user.name.split(" ")[0]}!
               </h1>
               <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                  {data.subtitle}
               </p>
            </div>

            <div className="flex items-center gap-2.5">
               <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
               >
                  Download report
               </button>
               <button
                  type="button"
                  onClick={handleOpenCalendar}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
               >
                  Open calendar
               </button>
            </div>
         </div>

         {statusMessage && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-2xs">
               {statusMessage}
            </div>
         )}

         <section aria-label="Owner KPIs" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {data.kpis.revenueThisMonth.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {data.kpis.revenueThisMonth.value}
               </div>
               <div className="mt-1 text-xs font-medium text-emerald-700">
                  {data.kpis.revenueThisMonth.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {data.kpis.occupancy.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {data.kpis.occupancy.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {data.kpis.occupancy.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {data.kpis.adr.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {data.kpis.adr.value}
               </div>
               <div className="mt-1 text-xs font-medium text-emerald-700">
                  {data.kpis.adr.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {data.kpis.nextPayout.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {data.kpis.nextPayout.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {data.kpis.nextPayout.subtext}
               </div>
            </div>
         </section>

         <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs xl:col-span-8">
               <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-3">
                     <h2 className="text-sm font-bold text-slate-900">
                        {data.revenueChart.title}
                     </h2>
                     {selectedDay && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 tabular-nums">
                           {selectedDay.day} Nov · ₹{selectedDay.amountK}k
                        </span>
                     )}
                  </div>
                  <span className="text-xs text-slate-400">
                     {data.revenueChart.caption}
                  </span>
               </div>

               <div className="mt-6 flex h-48 items-end gap-2 sm:gap-3.5">
                  {data.revenueChart.days.map((entry) => {
                     const heightPct = Math.max(
                        12,
                        Math.min(100, Math.round((entry.amountK / maxScale) * 100))
                     );
                     const isSelected = selectedDay?.day === entry.day;

                     return (
                        <button
                           key={entry.day}
                           type="button"
                           onClick={() =>
                              setSelectedDay((prev) => (prev?.day === entry.day ? null : entry))
                           }
                           title={`${entry.day} Nov: ₹${entry.amountK}k`}
                           aria-label={`${entry.day} Nov: ₹${entry.amountK}k`}
                           className="group flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-end focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                        >
                           <div className="flex h-40 w-full items-end justify-center">
                              <div
                                 style={{ height: `${heightPct}%` }}
                                 className={`w-full rounded-t-[3px] transition-all ${
                                    entry.highlighted
                                       ? "bg-[#f48a20] group-hover:bg-[#e57d14]"
                                       : "bg-[#0b2556] group-hover:bg-[#163878]"
                                 } ${isSelected ? "ring-2 ring-slate-900 ring-offset-1" : ""}`}
                              />
                           </div>
                           <span
                              className={`mt-2.5 text-[11px] leading-none tabular-nums ${
                                 entry.highlighted
                                    ? "font-semibold text-[#e57d14]"
                                    : "text-slate-400"
                              }`}
                           >
                              {entry.day}
                           </span>
                        </button>
                     );
                  })}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs xl:col-span-4">
               <h2 className="text-sm font-bold text-slate-900">Occupancy by room type</h2>

               <div className="mt-5 space-y-4">
                  {data.occupancyByRoomType.map((roomType) => (
                     <div key={roomType.label}>
                        <div className="flex items-center justify-between text-xs">
                           <span className="font-semibold text-slate-800">{roomType.label}</span>
                           <span className="font-semibold text-slate-700 tabular-nums">
                              {roomType.percent}%
                           </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                           <div
                              className="h-full rounded-full bg-[#0b2556]"
                              style={{ width: `${roomType.percent}%` }}
                           />
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </section>

         <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="rounded-xl border border-slate-200/90 bg-white shadow-2xs xl:col-span-8">
               <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                  <h2 className="text-sm font-bold text-slate-900">Upcoming arrivals</h2>
                  <span className="text-xs text-slate-400">Next 3 days</span>
               </div>

               <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                     <thead>
                        <tr className="border-b border-slate-100 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                           <th className="py-2.5 pr-3 pl-5">GUEST</th>
                           <th className="px-3 py-2.5">ROOM TYPE</th>
                           <th className="px-3 py-2.5">DATE</th>
                           <th className="px-3 py-2.5 text-center">NIGHTS</th>
                           <th className="py-2.5 pr-5 pl-3">STATUS</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredArrivals.map((row) => {
                           const isPayAtHotel = row.tone === "amber";
                           return (
                              <tr
                                 key={row.ref}
                                 onClick={() => onNavigate?.("bookings")}
                                 className="cursor-pointer transition-colors hover:bg-slate-50/80"
                              >
                                 <td className="py-3 pr-3 pl-5 font-semibold text-slate-900 whitespace-nowrap">
                                    {row.guest}
                                 </td>
                                 <td className="px-3 py-3 text-slate-600 whitespace-nowrap">
                                    {row.roomType}
                                 </td>
                                 <td className="px-3 py-3 text-slate-600 tabular-nums whitespace-nowrap">
                                    {row.date}
                                 </td>
                                 <td className="px-3 py-3 text-center text-slate-600 tabular-nums">
                                    {row.nights}
                                 </td>
                                 <td className="py-3 pr-5 pl-3 whitespace-nowrap">
                                    <span
                                       className={
                                          isPayAtHotel
                                             ? "inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200/80 ring-inset"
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

            <div className="rounded-xl border border-slate-200/90 bg-white shadow-2xs xl:col-span-4">
               <div className="border-b border-slate-100 px-5 py-3.5">
                  <h2 className="text-sm font-bold text-slate-900">Alerts</h2>
               </div>

               <ul className="divide-y divide-slate-100">
                  {data.alerts.map((alert) => (
                     <li key={alert.id} className="flex items-start gap-3 px-5 py-3.5">
                        <span
                           aria-hidden="true"
                           className={`mt-1 size-2 shrink-0 rounded-full ${
                              ALERT_DOT_STYLES[alert.dotTone] ?? "bg-slate-400"
                           }`}
                        />
                        <div className="min-w-0">
                           <div className="text-xs font-bold text-slate-900">{alert.title}</div>
                           <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                              {alert.description}
                           </p>
                        </div>
                     </li>
                  ))}
               </ul>
            </div>
         </section>
      </div>
   );
}