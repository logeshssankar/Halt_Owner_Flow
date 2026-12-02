import { useState } from "react";
import {
   INITIAL_DECEMBER_DAYS,
   INITIAL_EVENT_NOTICE,
   INITIAL_RATE_RULES,
   ROOM_TYPES,
   WEEKDAYS,
} from "../data/calendarRatesData";

function parseCurrency(value) {
   const digits = String(value ?? "").replace(/[^\d]/g, "");
   return digits ? Number(digits) : 3200;
}

function formatINR(amount) {
   return `₹${Number(amount).toLocaleString("en-IN")}`;
}

export default function CalendarAndRatesView({ currentProperty }) {
   const [selectedRoomTypeId, setSelectedRoomTypeId] = useState("deluxe");
   const [days, setDays] = useState(INITIAL_DECEMBER_DAYS);
   const [selectedDays, setSelectedDays] = useState([9, 10]);
   const [baseRateInput, setBaseRateInput] = useState(INITIAL_RATE_RULES.baseRate);
   const [weekendUpliftInput, setWeekendUpliftInput] = useState(INITIAL_RATE_RULES.weekendUplift);
   const [minimumStayInput, setMinimumStayInput] = useState(INITIAL_RATE_RULES.minimumStay);
   const [bulkMode, setBulkMode] = useState(false);
   const [bulkRateInput, setBulkRateInput] = useState("3680");
   const [feedback, setFeedback] = useState(null);

   const selectedRoomMeta =
      ROOM_TYPES.find((r) => r.id === selectedRoomTypeId) ?? ROOM_TYPES[0];

   const handleRoomTypeChange = (nextId) => {
      setSelectedRoomTypeId(nextId);
      const roomMeta = ROOM_TYPES.find((r) => r.id === nextId) ?? ROOM_TYPES[0];
      const numericBase = roomMeta.baseRate;
      const weekendRate = Math.round(numericBase * (1 + roomMeta.weekendUpliftPercent / 100));

      setBaseRateInput(formatINR(numericBase));
      setWeekendUpliftInput(`+${roomMeta.weekendUpliftPercent}%`);
      setBulkRateInput(String(weekendRate));

      setDays((prev) =>
         prev.map((cell) => {
            if (!cell.day || cell.state === "blocked") return cell;
            if (cell.state === "surge") {
               const cappedSurge = Math.min(
                  Math.round(numericBase * 1.4),
                  Math.round(numericBase * 1.5)
               );
               return { ...cell, rate: cappedSurge };
            }
            const isWeekend = cell.weekday === "Fri" || cell.weekday === "Sat" || cell.weekday === "Sun";
            return { ...cell, rate: isWeekend ? weekendRate : numericBase };
         })
      );
      setFeedback(`Switched rate calendar to ${roomMeta.label}.`);
   };

   const handleDayClick = (dayNumber) => {
      if (!dayNumber) return;
      setSelectedDays((prev) =>
         prev.includes(dayNumber) ? prev.filter((d) => d !== dayNumber) : [...prev, dayNumber]
      );
   };

   const handleSaveRules = (e) => {
      e.preventDefault();
      const numericBase = parseCurrency(baseRateInput);
      const upliftMatch = String(weekendUpliftInput).match(/-?\d+(\.\d+)?/);
      const upliftPct = upliftMatch ? Number(upliftMatch[0]) : 15;
      const weekendRate = Math.round(numericBase * (1 + upliftPct / 100));

      setBaseRateInput(formatINR(numericBase));
      setDays((prev) =>
         prev.map((cell) => {
            if (!cell.day || cell.state === "blocked") return cell;
            if (cell.state === "surge") {
               const cappedSurge = Math.min(
                  Math.round(numericBase * 1.4),
                  Math.round(numericBase * 1.5)
               );
               return { ...cell, rate: cappedSurge };
            }
            const isWeekend = cell.weekday === "Fri" || cell.weekday === "Sat" || cell.weekday === "Sun";
            return { ...cell, rate: isWeekend ? weekendRate : numericBase };
         })
      );
      setFeedback(
         `Saved rate rules (${formatINR(numericBase)} base · ${weekendUpliftInput} weekend · ${minimumStayInput}).`
      );
   };

   const handleBlockDates = () => {
      const targetDays = selectedDays.length > 0 ? selectedDays : [9, 10];
      const shouldUnblock =
         targetDays.length > 0 &&
         targetDays.every((d) => days.find((cell) => cell.day === d)?.state === "blocked");

      const numericBase = parseCurrency(baseRateInput);
      const upliftMatch = String(weekendUpliftInput).match(/-?\d+(\.\d+)?/);
      const upliftPct = upliftMatch ? Number(upliftMatch[0]) : 15;

      setDays((prev) =>
         prev.map((cell) => {
            if (!cell.day || !targetDays.includes(cell.day)) return cell;
            if (!shouldUnblock) {
               return { ...cell, state: "blocked", rate: null, left: null };
            }
            const isWeekend = cell.weekday === "Fri" || cell.weekday === "Sat" || cell.weekday === "Sun";
            return {
               ...cell,
               state: "standard",
               rate: isWeekend ? Math.round(numericBase * (1 + upliftPct / 100)) : numericBase,
               left: cell.left ?? 2,
            };
         })
      );

      const formattedList = [...targetDays].sort((a, b) => a - b).join(", ");
      setFeedback(
         shouldUnblock
            ? `Unblocked December ${formattedList}.`
            : `Blocked December ${formattedList} for ${selectedRoomMeta.label}.`
      );
   };

   const handleApplyBulkRate = (e) => {
      e.preventDefault();
      const nextRate = parseCurrency(bulkRateInput);
      const targets = selectedDays.length > 0 ? selectedDays : null;

      setDays((prev) =>
         prev.map((cell) => {
            if (!cell.day || cell.state === "blocked") return cell;
            if (targets && !targets.includes(cell.day)) return cell;
            return { ...cell, rate: nextRate };
         })
      );
      setFeedback(
         targets
            ? `Updated ${formatINR(nextRate)} on Dec ${[...targets].sort((a, b) => a - b).join(", ")}.`
            : `Applied ${formatINR(nextRate)} across open December dates.`
      );
      setBulkMode(false);
   };

   return (
      <div className="space-y-4">

         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Calendar and rates
               </h1>
               <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                  Set prices and block dates. Event pricing is applied for you.
               </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
               <label htmlFor="room-type-select" className="sr-only">
                  Room type
               </label>
               <div className="relative">
                  <select
                     id="room-type-select"
                     value={selectedRoomTypeId}
                     onChange={(e) => handleRoomTypeChange(e.target.value)}
                     className="h-9 cursor-pointer appearance-none rounded-lg border border-slate-300 bg-white pr-8 pl-3.5 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus:border-[#081c42] focus:outline-hidden"
                  >
                     {ROOM_TYPES.map((room) => (
                        <option key={room.id} value={room.id}>
                           {room.label}
                        </option>
                     ))}
                  </select>
                  <svg
                     className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-slate-500"
                     viewBox="0 0 24 24"
                     fill="none"
                     stroke="currentColor"
                     strokeWidth="2"
                     strokeLinecap="round"
                     strokeLinejoin="round"
                     aria-hidden="true"
                  >
                     <path d="m6 9 6 6 6-6" />
                  </svg>
               </div>

               <button
                  type="button"
                  onClick={() => setBulkMode((prev) => !prev)}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
               >
                  Bulk edit
               </button>
            </div>
         </div>

         {feedback && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-2xs">
               {feedback}
            </div>
         )}

         {bulkMode && (
            <form
               onSubmit={handleApplyBulkRate}
               className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs"
            >
               <div>
                  <label htmlFor="bulk-rate-input" className="block text-[11px] font-semibold text-slate-600">
                     New rate (₹) for {selectedDays.length > 0 ? `Dec ${[...selectedDays].sort((a, b) => a - b).join(", ")}` : "all open Dec dates"}
                  </label>
                  <input
                     id="bulk-rate-input"
                     type="text"
                     value={bulkRateInput}
                     onChange={(e) => setBulkRateInput(e.target.value)}
                     className="mt-1 h-9 w-40 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-900 tabular-nums focus:border-[#081c42] focus:outline-hidden"
                  />
               </div>
               <button
                  type="submit"
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white hover:bg-[#133473]"
               >
                  Apply rate
               </button>
               <button
                  type="button"
                  onClick={() => setBulkMode(false)}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
               >
                  Close
               </button>
            </form>
         )}
         <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">

            <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs xl:col-span-8">
               <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900">December 2026</h2>
                  <span className="text-xs text-slate-400">
                     Price per night, {selectedRoomMeta.label}
                  </span>
               </div>

               <div className="mt-4 grid grid-cols-7 gap-2 text-center">
                  {WEEKDAYS.map((dayName) => (
                     <div
                        key={dayName}
                        className="pb-1 text-[11px] font-medium text-slate-400"
                     >
                        {dayName}
                     </div>
                  ))}
               </div>

               <div className="grid grid-cols-7 gap-2">
                  {days.map((cell, index) => {
                     if (!cell.day) {
                        return (
                           <div
                              key={`empty-${index}`}
                              aria-hidden="true"
                              className="h-16 rounded-lg bg-[#f8fafc]/80"
                           />
                        );
                     }

                     const isSelected = selectedDays.includes(cell.day);
                     const isBlocked = cell.state === "blocked";
                     const isSurge = cell.state === "surge";

                     let cellSurface = "border-slate-200/80 bg-white hover:border-slate-300";
                     if (isBlocked) {
                        cellSurface = "border-rose-200/80 bg-[#fff9f9] hover:border-rose-300";
                     } else if (isSurge) {
                        cellSurface = "border-amber-200/90 bg-[#fffcf5] hover:border-amber-300";
                     }

                     return (
                        <button
                           key={cell.day}
                           type="button"
                           onClick={() => handleDayClick(cell.day)}
                           className={`flex h-16 cursor-pointer flex-col justify-between rounded-lg border p-2 text-left transition-all ${cellSurface} ${
                              isSelected ? "ring-2 ring-[#081c42]/70" : ""
                           }`}
                        >
                           <div className="flex w-full items-baseline justify-between gap-1">
                              <span className="text-xs font-semibold text-slate-800 tabular-nums">
                                 {cell.day}
                              </span>
                              {!isBlocked && cell.left !== null && cell.left !== undefined && (
                                 <span className="text-[10px] text-slate-400 tabular-nums">
                                    {cell.left} left
                                 </span>
                              )}
                           </div>

                           {isBlocked ? (
                              <span className="text-xs font-semibold text-rose-600">
                                 Blocked
                              </span>
                           ) : (
                              <span
                                 className={`text-xs font-semibold tabular-nums ${
                                    isSurge ? "text-[#d97706]" : "text-[#0b2556]"
                                 }`}
                              >
                                 {formatINR(cell.rate)}
                              </span>
                           )}
                        </button>
                     );
                  })}
               </div>

               <div className="mt-4 flex flex-wrap items-center gap-5 pt-1 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#0b2556]">
                     Standard price
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#d97706]">
                     Event surge applied
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-rose-600">
                     Blocked
                  </span>
               </div>
            </div>

            <div className="space-y-4 xl:col-span-4">

               <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs">
                  <div className="flex items-baseline justify-between gap-2">
                     <h2 className="text-sm font-bold text-slate-900">Rate rules</h2>
                     <span className="font-mono text-[11px] text-slate-400">
                        PUT /listings/:id/rates
                     </span>
                  </div>

                  <form onSubmit={handleSaveRules} className="mt-4 space-y-3.5">
                     <div>
                        <label htmlFor="rate-base" className="block text-xs font-medium text-slate-500">
                           Base rate
                        </label>
                        <input
                           id="rate-base"
                           type="text"
                           value={baseRateInput}
                           onChange={(e) => setBaseRateInput(e.target.value)}
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 tabular-nums focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label htmlFor="rate-weekend" className="block text-xs font-medium text-slate-500">
                           Weekend uplift
                        </label>
                        <input
                           id="rate-weekend"
                           type="text"
                           value={weekendUpliftInput}
                           onChange={(e) => setWeekendUpliftInput(e.target.value)}
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 tabular-nums focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label htmlFor="rate-min-stay" className="block text-xs font-medium text-slate-500">
                           Minimum stay
                        </label>
                        <input
                           id="rate-min-stay"
                           type="text"
                           value={minimumStayInput}
                           onChange={(e) => setMinimumStayInput(e.target.value)}
                           className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <button
                        type="submit"
                        className="mt-1 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
                     >
                        Save rules
                     </button>
                  </form>
               </div>

               <div className="rounded-xl border border-amber-200/90 bg-[#fffcf5] p-4 shadow-2xs">
                  <div className="text-xs font-bold text-[#c26307]">
                     {INITIAL_EVENT_NOTICE.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#a85507]">
                     {INITIAL_EVENT_NOTICE.description}
                  </p>
               </div>


               <button
                  type="button"
                  onClick={handleBlockDates}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-slate-200/90 bg-white px-4 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
               >
                  Block dates
               </button>
            </div>
         </div>
      </div>
   );
}