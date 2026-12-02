import { useRef, useState } from "react";
import {
   INITIAL_CHANNELS_KPI,
   INITIAL_CONNECTED_CHANNELS,
   INITIAL_RECENT_SYNC_ACTIVITY,
   INITIAL_ROOM_MAPPINGS,
   INITIAL_SYNC_RULES,
} from "../data/ownerChannelsData";

const STATUS_BADGE_STYLES = {
   emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
   amber: "bg-amber-50 text-amber-800 ring-amber-200/80",
   slate: "bg-slate-100 text-slate-600 ring-slate-200/80",
};

export default function ChannelsView({ currentProperty, search = "" }) {
   const [kpis, setKpis] = useState(INITIAL_CHANNELS_KPI);
   const [channels, setChannels] = useState(INITIAL_CONNECTED_CHANNELS);
   const [mappings, setMappings] = useState(INITIAL_ROOM_MAPPINGS);
   const [editingMapping, setEditingMapping] = useState(false);
   const [syncRules] = useState(INITIAL_SYNC_RULES);
   const [activity, setActivity] = useState(INITIAL_RECENT_SYNC_ACTIVITY);
   const [syncing, setSyncing] = useState(false);
   const [notice, setNotice] = useState(null);

   const logSectionRef = useRef(null);
   const q = search.trim().toLowerCase();

   const visibleChannels = q
      ? channels.filter(
           (ch) =>
              ch.name.toLowerCase().includes(q) ||
              ch.subtitle.toLowerCase().includes(q) ||
              ch.status.toLowerCase().includes(q)
        )
      : channels;

   const visibleActivity = q
      ? activity.filter(
           (item) =>
              item.channel.toLowerCase().includes(q) ||
              item.event.toLowerCase().includes(q) ||
              item.result.toLowerCase().includes(q)
        )
      : activity;

   const handleChannelAction = (channel) => {
      if (channel.actionLabel === "Fix") {
         setChannels((prev) =>
            prev.map((ch) =>
               ch.id === channel.id
                  ? {
                       ...ch,
                       subtitle: "Connected · 14 rooms mapped",
                       status: "Connected",
                       statusTone: "emerald",
                       actionLabel: "Manage",
                       badgeBg: "bg-slate-100 text-slate-500",
                    }
                  : ch
            )
         );
         setKpis((prev) => ({
            ...prev,
            connectedChannels: {
               ...prev.connectedChannels,
               subtext: "all channels healthy",
            },
            lastSync: {
               ...prev.lastSync,
               value: "Just now",
            },
         }));
         setActivity((prev) => [
            {
               id: `sync-${Date.now()}`,
               time: "15:19",
               channel: channel.name,
               event: "Rate update for 3 to 5 Dec retried",
               result: "Done",
               tone: "emerald",
            },
            ...prev,
         ]);
         setNotice(`Retried rate sync for ${channel.name} — all dates are now in sync.`);
         return;
      }

      if (channel.actionLabel === "Connect") {
         setChannels((prev) =>
            prev.map((ch) =>
               ch.id === channel.id
                  ? {
                       ...ch,
                       subtitle: "Connected · 14 rooms mapped",
                       status: "Connected",
                       statusTone: "emerald",
                       actionLabel: "Manage",
                       badgeBg: "bg-slate-100 text-slate-500",
                    }
                  : ch
            )
         );
         setActivity((prev) => [
            {
               id: `sync-${Date.now()}`,
               time: "15:19",
               channel: channel.name,
               event: "Channel connected · 14 rooms linked",
               result: "Done",
               tone: "emerald",
            },
            ...prev,
         ]);
         setNotice(`Connected ${channel.name} to ${currentProperty?.name ?? "property"}.`);
         return;
      }

      setNotice(`Opened ${channel.name} channel settings (${channel.commission} commission).`);
   };

   const handleSyncNow = () => {
      setSyncing(true);
      setNotice(null);
      setTimeout(() => {
         setSyncing(false);
         setKpis((prev) => ({
            ...prev,
            lastSync: {
               ...prev.lastSync,
               value: "Just now",
            },
         }));
         setActivity((prev) => [
            {
               id: `sync-${Date.now()}`,
               time: "15:20",
               channel: "All channels",
               event: "Two-way availability and rate sync pushed",
               result: "Done",
               tone: "emerald",
            },
            ...prev,
         ]);
         setNotice("Synced availability and rates across all connected channels.");
      }, 300);
   };

   const handleMappingChange = (id, nextValue) => {
      setMappings((prev) =>
         prev.map((m) => (m.id === id ? { ...m, channelRoom: nextValue } : m))
      );
   };

   return (
      <div className="space-y-4">

         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Channels
               </h1>
               <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                  Sell on Booking.com and other platforms without double bookings
               </p>
            </div>

            <div className="flex items-center gap-2.5">
               <button
                  type="button"
                  onClick={() => logSectionRef.current?.scrollIntoView({ behavior: "smooth" })}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
               >
                  View sync log
               </button>
               <button
                  type="button"
                  onClick={() =>
                     setNotice("Select a channel partner (Expedia, Goibibo, TripAdvisor) to link.")
                  }
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
               >
                  Add channel
               </button>
            </div>
         </div>

         {notice && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-2xs">
               {notice}
            </div>
         )}

         <section aria-label="Channel summary" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {kpis.connectedChannels.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {kpis.connectedChannels.value}
               </div>
               <div className="mt-1 text-xs font-medium text-[#d97706]">
                  {kpis.connectedChannels.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {kpis.channelBookings.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {kpis.channelBookings.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {kpis.channelBookings.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {kpis.lastSync.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {kpis.lastSync.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {kpis.lastSync.subtext}
               </div>
            </div>

            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs">
               <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  {kpis.overbookings.label}
               </div>
               <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                  {kpis.overbookings.value}
               </div>
               <div className="mt-1 text-xs text-slate-500">
                  {kpis.overbookings.subtext}
               </div>
            </div>
         </section>

         <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">

            <div className="self-start rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs xl:col-span-8">
               <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900">Connected channels</h2>
                  <span className="text-xs text-slate-400">
                     Two-way sync of rooms, rates and bookings
                  </span>
               </div>

               <ul className="mt-4 divide-y divide-slate-100">
                  {visibleChannels.map((channel) => {
                     const pillStyle =
                        STATUS_BADGE_STYLES[channel.statusTone] ?? STATUS_BADGE_STYLES.slate;

                     return (
                        <li
                           key={channel.id}
                           className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-2 last:pb-2"
                        >
                           <div className="flex min-w-0 items-center gap-3.5">
                              <span
                                 aria-hidden="true"
                                 className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${channel.badgeBg}`}
                              >
                                 {channel.code}
                              </span>
                              <div className="min-w-0">
                                 <div className="text-xs font-bold text-slate-900 sm:text-[13px]">
                                    {channel.name}
                                 </div>
                                 <div
                                    className={`mt-0.5 text-xs ${
                                       channel.statusTone === "amber"
                                          ? "font-medium text-[#d97706]"
                                          : "text-slate-500"
                                    }`}
                                 >
                                    {channel.subtitle}
                                 </div>
                              </div>
                           </div>

                           <div className="flex items-center gap-4 sm:gap-5">
                              <div className="text-left">
                                 <div className="text-[11px] text-slate-400">Commission</div>
                                 <div className="text-xs font-bold text-slate-800 tabular-nums">
                                    {channel.commission}
                                 </div>
                              </div>

                              <span
                                 className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${pillStyle}`}
                              >
                                 {channel.status}
                              </span>

                              <button
                                 type="button"
                                 onClick={() => handleChannelAction(channel)}
                                 className="inline-flex h-8 min-w-[74px] cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                              >
                                 {channel.actionLabel}
                              </button>
                           </div>
                        </li>
                     );
                  })}
               </ul>
            </div>

            <div className="space-y-4 xl:col-span-4">

               <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs">
                  <div className="flex items-baseline justify-between gap-2">
                     <h2 className="text-sm font-bold text-slate-900">Room mapping</h2>
                     <span className="text-[11px] text-slate-400">
                        Halt room type to channel room
                     </span>
                  </div>

                  <dl className="mt-4 divide-y divide-slate-100 text-xs">
                     {mappings.map((row) => (
                        <div
                           key={row.id}
                           className="flex items-center justify-between gap-3 py-2.5"
                        >
                           <dt className="font-semibold text-slate-800">{row.haltRoom}</dt>
                           <dd className="text-right text-slate-500">
                              {editingMapping ? (
                                 <input
                                    type="text"
                                    value={row.channelRoom}
                                    onChange={(e) => handleMappingChange(row.id, e.target.value)}
                                    aria-label={`Channel room for ${row.haltRoom}`}
                                    className="h-7 w-44 rounded-md border border-slate-200 px-2 text-right text-xs text-slate-800 focus:border-[#081c42] focus:outline-hidden"
                                 />
                              ) : (
                                 row.channelRoom
                              )}
                           </dd>
                        </div>
                     ))}
                  </dl>

                  <button
                     type="button"
                     onClick={() => {
                        if (editingMapping) {
                           setNotice("Saved room type mappings across channels.");
                        }
                        setEditingMapping((prev) => !prev);
                     }}
                     className="mt-3 inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                  >
                     {editingMapping ? "Save mapping" : "Edit mapping"}
                  </button>
               </div>

               <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs">
                  <h2 className="text-sm font-bold text-slate-900">Sync rules</h2>

                  <dl className="mt-3.5 divide-y divide-slate-100 text-xs">
                     {syncRules.map((rule) => (
                        <div
                           key={rule.id}
                           className="flex items-center justify-between py-2.5"
                        >
                           <dt className="text-slate-400">{rule.label}</dt>
                           <dd className="font-semibold text-slate-900">{rule.value}</dd>
                        </div>
                     ))}
                  </dl>

                  <button
                     type="button"
                     disabled={syncing}
                     onClick={handleSyncNow}
                     className="mt-4 inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] disabled:opacity-50"
                  >
                     {syncing ? "Syncing..." : "Sync now"}
                  </button>
               </div>
            </div>
         </section>

         <section
            ref={logSectionRef}
            className="rounded-xl border border-slate-200/90 bg-white shadow-2xs"
         >
            <div className="border-b border-slate-100 px-5 py-3.5">
               <h2 className="text-sm font-bold text-slate-900">Recent sync activity</h2>
            </div>

            <div className="overflow-x-auto">
               <table className="w-full border-collapse text-left">
                  <thead>
                     <tr className="border-b border-slate-100 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        <th className="w-24 py-2.5 pr-3 pl-5">TIME</th>
                        <th className="w-40 px-3 py-2.5">CHANNEL</th>
                        <th className="px-3 py-2.5">EVENT</th>
                        <th className="w-28 py-2.5 pr-5 pl-3 text-right">RESULT</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                     {visibleActivity.map((item) => {
                        const isDelayed = item.tone === "amber";
                        return (
                           <tr
                              key={item.id}
                              className="transition-colors hover:bg-slate-50/80"
                           >
                              <td className="py-3 pr-3 pl-5 text-slate-400 tabular-nums whitespace-nowrap">
                                 {item.time}
                              </td>
                              <td className="px-3 py-3 font-medium text-slate-800 whitespace-nowrap">
                                 {item.channel}
                              </td>
                              <td className="px-3 py-3 text-slate-800">{item.event}</td>
                              <td className="py-3 pr-5 pl-3 text-right whitespace-nowrap">
                                 <span
                                    className={
                                       isDelayed
                                          ? "inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200/80 ring-inset"
                                          : "inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200/80 ring-inset"
                                    }
                                 >
                                    {item.result}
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