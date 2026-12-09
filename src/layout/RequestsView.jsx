import { useMemo, useState } from "react";

const INITIAL_REQUESTS = [
   {
      id: "req-101",
      guestName: "Anjali Rao",
      dateRange: "3 Dec to 5 Dec",
      nightsLabel: "2 nights",
      roomAndGuests: "Deluxe · 2 adults",
      timeLeft: "1 h 12 min left",
      idBadge: "ID verified · 6 stays on Halt",
      payoutLabel: "₹6,400",
      isCappedEventRate: false,
   },
   {
      id: "req-102",
      guestName: "Mohan K.",
      dateRange: "4 Dec to 7 Dec",
      nightsLabel: "3 nights",
      roomAndGuests: "Standard · 2 adults, 1 child",
      timeLeft: "1 h 41 min left",
      idBadge: "ID verified · first stay",
      payoutLabel: "₹7,200",
      isCappedEventRate: false,
   },
   {
      id: "req-103",
      guestName: "Elena Costa",
      dateRange: "5 Dec to 6 Dec",
      nightsLabel: "1 night",
      roomAndGuests: "Suite · 2 adults",
      timeLeft: "1 h 55 min left",
      idBadge: "ID verified · 2 stays on Halt",
      payoutLabel: "₹7,800 (capped event rate)",
      isCappedEventRate: true,
   },
];

const HOW_IT_WORKS = [
   "Tourist sends a request and pays through Halt.",
   "You accept or decline within 2 hours.",
   "On accept, the booking is confirmed and the room is blocked.",
   "On decline or no reply, the tourist is refunded in full.",
];

export default function RequestsView({
   currentProperty,
   search = "",
   initialRequests = INITIAL_REQUESTS,
   onAcceptRequest,
   onDeclineRequest,
}) {
   const [pendingRequests, setPendingRequests] = useState(initialRequests);
   const [historyItems, setHistoryItems] = useState([]);
   const [showHistory, setShowHistory] = useState(false);

   const [autoAcceptVerified, setAutoAcceptVerified] = useState(false);
   const [whatsappAlerts, setWhatsappAlerts] = useState(true);

   const [busyId, setBusyId] = useState(null);
   const [toastMsg, setToastMsg] = useState(null);
   const [errorMsg, setErrorMsg] = useState(null);

   const filteredRequests = useMemo(() => {
      const q = search.trim().toLowerCase();
      if (!q) return pendingRequests;
      return pendingRequests.filter(
         (item) =>
            item.guestName.toLowerCase().includes(q) ||
            item.roomAndGuests.toLowerCase().includes(q) ||
            item.dateRange.toLowerCase().includes(q)
      );
   }, [pendingRequests, search]);

   const handleAccept = async (reqItem) => {
      setErrorMsg(null);
      setToastMsg(null);
      setBusyId(reqItem.id);
      try {
         if (onAcceptRequest) {
            await onAcceptRequest(reqItem);
         }
         setPendingRequests((prev) => prev.filter((r) => r.id !== reqItem.id));
         setHistoryItems((prev) => [
            { ...reqItem, status: "Accepted", decidedAt: "Just now" },
            ...prev,
         ]);
         setToastMsg(
            `Accepted request from ${reqItem.guestName} (${reqItem.payoutLabel}). Room blocked.`
         );
      } catch (err) {
         setErrorMsg(err?.message || "Unable to accept request.");
      } finally {
         setBusyId(null);
      }
   };

   const handleDecline = async (reqItem) => {
      setErrorMsg(null);
      setToastMsg(null);
      setBusyId(reqItem.id);
      try {
         if (onDeclineRequest) {
            await onDeclineRequest(reqItem);
         }
         setPendingRequests((prev) => prev.filter((r) => r.id !== reqItem.id));
         setHistoryItems((prev) => [
            { ...reqItem, status: "Declined", decidedAt: "Just now" },
            ...prev,
         ]);
         setToastMsg(
            `Declined request from ${reqItem.guestName}. Full refund issued to guest.`
         );
      } catch (err) {
         setErrorMsg(err?.message || "Unable to decline request.");
      } finally {
         setBusyId(null);
      }
   };

   return (
      <div className="space-y-5">
         {/* Page Header */}
         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-2xl font-bold tracking-tight text-[#0f172a]">
                  Booking requests
               </h1>
               <p className="mt-1 text-xs text-[#64748b]">
                  {pendingRequests.length} waiting. Reply within 2 hours
                  {currentProperty?.name ? ` · ${currentProperty.name}` : ""}
               </p>
            </div>

            <button
               type="button"
               onClick={() => setShowHistory((prev) => !prev)}
               className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-3.5 text-xs font-semibold text-[#0f172a] shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
            >
               {showHistory ? "Back to queue" : "Request history"}
            </button>
         </div>

         {errorMsg && (
            <div
               role="alert"
               className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800"
            >
               {errorMsg}
            </div>
         )}

         {toastMsg && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
               {toastMsg}
            </div>
         )}

         {/* Two-Column Main Layout */}
         <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_320px]">
            {/* Left / Center: Waiting Queue or History */}
            <section className="rounded-xl border border-[#e5e9f0] bg-white p-5 shadow-2xs">
               <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                  <h2 className="text-sm font-bold text-[#0f172a]">
                     {showHistory ? "Request history" : "Waiting for your reply"}
                  </h2>
                  <span className="text-[11px] text-[#64748b]">
                     {showHistory
                        ? `${historyItems.length} recent decisions`
                        : "Reply within 2 hours or the request moves to other stays"}
                  </span>
               </div>

               {showHistory ? (
                  historyItems.length === 0 ? (
                     <div className="rounded-lg border border-dashed border-[#e2e8f0] bg-[#fafaf9] px-4 py-10 text-center text-xs text-[#64748b]">
                        No requests accepted or declined in this session yet.
                     </div>
                  ) : (
                     <div className="divide-y divide-[#eef1f6]">
                        {historyItems.map((item) => (
                           <div
                              key={`${item.id}-${item.status}`}
                              className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs"
                           >
                              <div>
                                 <p className="font-bold text-[#0f172a]">{item.guestName}</p>
                                 <p className="mt-0.5 text-[#64748b]">
                                    {item.dateRange} · {item.nightsLabel} · {item.roomAndGuests}
                                 </p>
                              </div>
                              <div className="flex items-center gap-3">
                                 <span className="font-bold text-[#0f172a] tabular-nums">
                                    {item.payoutLabel}
                                 </span>
                                 <span
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                       item.status === "Accepted"
                                          ? "bg-[#e6f4ea] text-[#15803d]"
                                          : "bg-rose-50 text-rose-700"
                                    }`}
                                 >
                                    {item.status}
                                 </span>
                              </div>
                           </div>
                        ))}
                     </div>
                  )
               ) : filteredRequests.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-[#e2e8f0] bg-[#fafaf9] px-4 py-10 text-center text-xs text-[#64748b]">
                     {search.trim()
                        ? `No pending requests matching "${search.trim()}".`
                        : "All caught up — no pending booking requests."}
                  </div>
               ) : (
                  <div className="space-y-4">
                     {filteredRequests.map((reqItem) => {
                        const isBusy = busyId === reqItem.id;
                        return (
                           <article
                              key={reqItem.id}
                              className="rounded-xl border border-[#e5e9f0] bg-white p-4 sm:p-5"
                           >
                              <div className="flex items-start justify-between gap-3">
                                 <div>
                                    <h3 className="text-sm font-bold text-[#0f172a]">
                                       {reqItem.guestName}
                                    </h3>
                                    <p className="mt-0.5 text-xs text-[#64748b]">
                                       {reqItem.dateRange} · {reqItem.nightsLabel}
                                    </p>
                                    <p className="mt-0.5 text-xs text-[#64748b]">
                                       {reqItem.roomAndGuests}
                                    </p>
                                 </div>

                                 <span className="shrink-0 text-xs font-semibold text-[#d97706] tabular-nums">
                                    {reqItem.timeLeft}
                                 </span>
                              </div>

                              {/* Badges Row */}
                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                 <span className="rounded-md bg-[#eef6f0] px-2.5 py-1 text-[11px] font-semibold text-[#15803d]">
                                    {reqItem.idBadge}
                                 </span>
                                 <span className="rounded-md bg-[#eff3f9] px-2.5 py-1 text-[11px] font-semibold text-[#1e3a8a]">
                                    Paid through Halt, protected
                                 </span>
                              </div>

                              {/* Payout Row */}
                              <div className="mt-4 flex items-center justify-between gap-3 pt-1 text-xs">
                                 <span className="text-[#64748b]">
                                    You receive after commission
                                 </span>
                                 <span className="font-bold text-[#0f172a] tabular-nums">
                                    {reqItem.payoutLabel}
                                 </span>
                              </div>

                              {/* Action Buttons */}
                              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                 <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleDecline(reqItem)}
                                    className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[#8c1938] bg-white px-4 text-xs font-semibold text-[#8c1938] transition-colors hover:bg-slate-50 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                                 >
                                    {isBusy ? "Updating..." : "Decline"}
                                 </button>

                                 <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleAccept(reqItem)}
                                    className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-[#081c42] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0f295c] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                                 >
                                    {isBusy ? "Confirming..." : "Accept"}
                                 </button>
                              </div>
                           </article>
                        );
                     })}
                  </div>
               )}
            </section>

            {/* Right Column: Reply Speed, Toggles & How Requests Work */}
            <aside className="space-y-5">
               <div className="rounded-xl border border-[#e5e9f0] bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                     <h2 className="text-sm font-bold text-[#0f172a]">
                        Your reply speed
                     </h2>
                     <span className="text-[11px] text-[#94a3b8]">This month</span>
                  </div>

                  {/* Metrics Split */}
                  <div className="mt-4 grid grid-cols-2 gap-4 border-b border-[#eef1f6] pb-4">
                     <div>
                        <p className="text-[10px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                           AVERAGE REPLY
                        </p>
                        <p className="mt-1 text-xl font-bold text-[#0f172a] tabular-nums">
                           22 min
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#64748b]">Target under 2 h</p>
                     </div>

                     <div>
                        <p className="text-[10px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                           ACCEPTED
                        </p>
                        <p className="mt-1 text-xl font-bold text-[#081c42] tabular-nums">
                           91%
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#64748b]">of 34 requests</p>
                     </div>
                  </div>

                  <p className="mt-3.5 text-xs leading-relaxed text-[#64748b]">
                     Faster replies rank your listing higher. Three missed requests in a week pause
                     new requests for 24 hours.
                  </p>

                  {/* Auto-accept verified guests */}
                  <div className="mt-4 flex items-start justify-between gap-3 border-t border-[#eef1f6] pt-4">
                     <div>
                        <p className="text-xs font-bold text-[#0f172a]">
                           Auto-accept verified guests
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#64748b]">
                           Only when the room is free and the rate is under the cap
                        </p>
                     </div>

                     <button
                        type="button"
                        role="switch"
                        aria-checked={autoAcceptVerified}
                        aria-label="Auto-accept verified guests"
                        onClick={() => setAutoAcceptVerified((prev) => !prev)}
                        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42] ${
                           autoAcceptVerified ? "bg-[#081c42]" : "bg-[#cbd5e1]"
                        }`}
                     >
                        <span
                           className={`inline-block size-5 translate-y-0.5 rounded-full bg-white shadow-2xs transition-transform ${
                              autoAcceptVerified ? "translate-x-5" : "translate-x-0.5"
                           }`}
                        />
                     </button>
                  </div>

                  {/* WhatsApp alert for new requests */}
                  <div className="mt-4 flex items-start justify-between gap-3 border-t border-[#eef1f6] pt-4">
                     <div>
                        <p className="text-xs font-bold text-[#0f172a]">
                           WhatsApp alert for new requests
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#64748b] tabular-nums">
                           Sent to +91 98••• ••210
                        </p>
                     </div>

                     <button
                        type="button"
                        role="switch"
                        aria-checked={whatsappAlerts}
                        aria-label="WhatsApp alert for new requests"
                        onClick={() => setWhatsappAlerts((prev) => !prev)}
                        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42] ${
                           whatsappAlerts ? "bg-[#081c42]" : "bg-[#cbd5e1]"
                        }`}
                     >
                        <span
                           className={`inline-block size-5 translate-y-0.5 rounded-full bg-white shadow-2xs transition-transform ${
                              whatsappAlerts ? "translate-x-5" : "translate-x-0.5"
                           }`}
                        />
                     </button>
                  </div>
               </div>

               {/* How requests work */}
               <div className="rounded-xl border border-[#e5e9f0] bg-white p-5 shadow-2xs">
                  <h2 className="text-sm font-bold text-[#0f172a]">How requests work</h2>

                  <ol className="mt-4 space-y-3">
                     {HOW_IT_WORKS.map((stepText, index) => (
                        <li key={stepText} className="flex items-start gap-2.5 text-xs text-[#475569]">
                           <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#081c42] text-[10px] font-bold text-white tabular-nums">
                              {index + 1}
                           </span>
                           <span className="leading-snug">{stepText}</span>
                        </li>
                     ))}
                  </ol>
               </div>
            </aside>
         </div>
      </div>
   );
}