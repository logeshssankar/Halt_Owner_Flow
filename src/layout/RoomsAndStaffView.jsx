import { useState } from "react";
import {
   INITIAL_ROOM_TYPES,
   INITIAL_STAFF_MEMBERS,
} from "../data/ownerRoomsStaffData";

export default function RoomsAndStaffView({
   currentProperty,
   search = "",
   initialRoomTypes = INITIAL_ROOM_TYPES,
   initialStaff = INITIAL_STAFF_MEMBERS,
}) {
   const [roomTypes, setRoomTypes] = useState(initialRoomTypes);
   const [staffList, setStaffList] = useState(initialStaff);
   const [addingRoom, setAddingRoom] = useState(false);
   const [invitingStaff, setInvitingStaff] = useState(false);
   const [notice, setNotice] = useState(null);

   const [newRoom, setNewRoom] = useState({
      type: "",
      units: "4",
      baseRate: "₹4,500",
      sleeps: "2",
   });

   const [newInvite, setNewInvite] = useState({
      name: "",
      email: "",
      role: "Front desk",
      access: "Check-in only",
   });

   const q = search.trim().toLowerCase();

   const visibleRooms = q
      ? roomTypes.filter(
           (r) =>
              r.type.toLowerCase().includes(q) ||
              r.baseRate.toLowerCase().includes(q) ||
              r.status.toLowerCase().includes(q) ||
              String(r.units).includes(q)
        )
      : roomTypes;

   const visibleStaff = q
      ? staffList.filter(
           (s) =>
              s.name.toLowerCase().includes(q) ||
              s.email.toLowerCase().includes(q) ||
              s.role.toLowerCase().includes(q) ||
              s.access.toLowerCase().includes(q) ||
              s.lastActive.toLowerCase().includes(q)
        )
      : staffList;

   const handleCreateRoomType = (e) => {
      e.preventDefault();
      const trimmedType = newRoom.type.trim();
      if (!trimmedType) return;

      const formattedRate = newRoom.baseRate.trim().startsWith("₹")
         ? newRoom.baseRate.trim()
         : `₹${newRoom.baseRate.trim()}`;

      const created = {
         id: `room-${Date.now()}`,
         type: trimmedType,
         units: Math.max(1, Number(newRoom.units) || 1),
         baseRate: formattedRate,
         sleeps: Math.max(1, Number(newRoom.sleeps) || 2),
         status: "Active",
      };

      setRoomTypes((prev) => [...prev, created]);
      setNewRoom({ type: "", units: "4", baseRate: "₹4,500", sleeps: "2" });
      setAddingRoom(false);
      setNotice(`Added room type "${created.type}" (${created.units} units) to ${currentProperty?.name ?? "property"}.`);
   };

   const handleSendInvite = (e) => {
      e.preventDefault();
      const trimmedName = newInvite.name.trim();
      const trimmedEmail = newInvite.email.trim();
      if (!trimmedName || !trimmedEmail) return;

      const createdMember = {
         id: `staff-${Date.now()}`,
         name: trimmedName,
         email: trimmedEmail,
         role: newInvite.role,
         lastActive: "Invited",
         access: newInvite.access,
      };

      setStaffList((prev) => [...prev, createdMember]);
      setNewInvite({ name: "", email: "", role: "Front desk", access: "Check-in only" });
      setInvitingStaff(false);
      setNotice(`Sent invite to ${createdMember.name} (${createdMember.role}).`);
   };

   return (
      <div className="space-y-4">
         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Rooms and staff
               </h1>
               <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                  Manage room types, units and who can sign in
               </p>
            </div>

            <button
               type="button"
               onClick={() => setAddingRoom((prev) => !prev)}
               className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
            >
               Add room type
            </button>
         </div>

         {notice && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-2xs">
               {notice}
            </div>
         )}

         {addingRoom && (
            <form
               onSubmit={handleCreateRoomType}
               className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
            >
               <div>
                  <label htmlFor="new-room-type" className="block text-[11px] font-semibold text-slate-600">
                     Room type
                  </label>
                  <input
                     id="new-room-type"
                     type="text"
                     required
                     placeholder="e.g. Garden Villa"
                     value={newRoom.type}
                     onChange={(e) => setNewRoom((prev) => ({ ...prev, type: e.target.value }))}
                     className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                  />
               </div>

               <div>
                  <label htmlFor="new-room-units" className="block text-[11px] font-semibold text-slate-600">
                     Units
                  </label>
                  <input
                     id="new-room-units"
                     type="number"
                     min="1"
                     required
                     value={newRoom.units}
                     onChange={(e) => setNewRoom((prev) => ({ ...prev, units: e.target.value }))}
                     className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 tabular-nums focus:border-[#081c42] focus:outline-hidden"
                  />
               </div>

               <div>
                  <label htmlFor="new-room-rate" className="block text-[11px] font-semibold text-slate-600">
                     Base rate
                  </label>
                  <input
                     id="new-room-rate"
                     type="text"
                     required
                     value={newRoom.baseRate}
                     onChange={(e) => setNewRoom((prev) => ({ ...prev, baseRate: e.target.value }))}
                     className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 tabular-nums focus:border-[#081c42] focus:outline-hidden"
                  />
               </div>

               <div>
                  <label htmlFor="new-room-sleeps" className="block text-[11px] font-semibold text-slate-600">
                     Sleeps
                  </label>
                  <input
                     id="new-room-sleeps"
                     type="number"
                     min="1"
                     required
                     value={newRoom.sleeps}
                     onChange={(e) => setNewRoom((prev) => ({ ...prev, sleeps: e.target.value }))}
                     className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 tabular-nums focus:border-[#081c42] focus:outline-hidden"
                  />
               </div>

               <div className="flex items-center gap-2">
                  <button
                     type="submit"
                     className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-3 text-xs font-semibold text-white hover:bg-[#133473]"
                  >
                     Save room
                  </button>
                  <button
                     type="button"
                     onClick={() => setAddingRoom(false)}
                     className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                     Cancel
                  </button>
               </div>
            </form>
         )}

         <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="self-start rounded-xl border border-slate-200/90 bg-white shadow-2xs xl:col-span-7">
               <div className="flex items-baseline justify-between gap-2 px-5 pt-4 pb-2">
                  <h2 className="text-sm font-bold text-slate-900">Room types</h2>
                  <span className="text-xs text-slate-400">Listings and units</span>
               </div>

               <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                     <thead>
                        <tr className="border-b border-slate-100 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                           <th className="py-2.5 pr-3 pl-5">TYPE</th>
                           <th className="px-3 py-2.5">UNITS</th>
                           <th className="px-3 py-2.5">BASE RATE</th>
                           <th className="px-3 py-2.5">SLEEPS</th>
                           <th className="py-2.5 pr-5 pl-3">STATUS</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 text-xs">
                        {visibleRooms.map((room) => (
                           <tr
                              key={room.id}
                              className="transition-colors hover:bg-slate-50/80"
                           >
                              <td className="py-3.5 pr-3 pl-5 font-semibold text-slate-900 whitespace-nowrap">
                                 {room.type}
                              </td>
                              <td className="px-3 py-3.5 text-slate-600 tabular-nums whitespace-nowrap">
                                 {room.units}
                              </td>
                              <td className="px-3 py-3.5 text-slate-700 tabular-nums whitespace-nowrap">
                                 {room.baseRate}
                              </td>
                              <td className="px-3 py-3.5 text-slate-600 tabular-nums whitespace-nowrap">
                                 {room.sleeps}
                              </td>
                              <td className="py-3.5 pr-5 pl-3 whitespace-nowrap">
                                 <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200/80 ring-inset">
                                    {room.status}
                                 </span>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>

            <div className="self-start rounded-xl border border-slate-200/90 bg-white shadow-2xs xl:col-span-5">
               <div className="flex items-baseline justify-between gap-2 px-5 pt-4 pb-2">
                  <h2 className="text-sm font-bold text-slate-900">Staff</h2>
                  <span className="font-mono text-[11px] text-slate-400">GET /staff</span>
               </div>

               <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                     <thead>
                        <tr className="border-b border-slate-100 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                           <th className="py-2.5 pr-2 pl-5">NAME</th>
                           <th className="px-2 py-2.5">ROLE</th>
                           <th className="px-2 py-2.5">LAST ACTIVE</th>
                           <th className="py-2.5 pr-5 pl-2">ACCESS</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 text-xs">
                        {visibleStaff.map((member) => (
                           <tr
                              key={member.id}
                              className="transition-colors hover:bg-slate-50/80"
                           >
                              <td className="py-3 pr-2 pl-5 whitespace-nowrap">
                                 <div className="font-semibold text-slate-900">{member.name}</div>
                                 <div className="text-[11px] text-slate-400">{member.email}</div>
                              </td>
                              <td className="px-2 py-3 text-slate-600 whitespace-nowrap">
                                 {member.role}
                              </td>
                              <td className="px-2 py-3 text-slate-500 whitespace-nowrap">
                                 {member.lastActive}
                              </td>
                              <td className="py-3 pr-5 pl-2 whitespace-nowrap">
                                 <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                    {member.access}
                                 </span>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>

               <div className="px-5 pt-3 pb-5">
                  {invitingStaff ? (
                     <form onSubmit={handleSendInvite} className="space-y-2.5 rounded-lg border border-slate-200 bg-[#f8fafc] p-3">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                           <input
                              type="text"
                              required
                              placeholder="Full name"
                              value={newInvite.name}
                              onChange={(e) => setNewInvite((prev) => ({ ...prev, name: e.target.value }))}
                              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                           />
                           <input
                              type="email"
                              required
                              placeholder="email@seabreeze.example"
                              value={newInvite.email}
                              onChange={(e) => setNewInvite((prev) => ({ ...prev, email: e.target.value }))}
                              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-[#081c42] focus:outline-hidden"
                           />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                           <select
                              value={newInvite.role}
                              onChange={(e) => {
                                 const role = e.target.value;
                                 const access =
                                    role === "Manager"
                                       ? "Rates and payouts"
                                       : role === "Owner"
                                       ? "Full access"
                                       : "Check-in only";
                                 setNewInvite((prev) => ({ ...prev, role, access }));
                              }}
                              aria-label="Staff role"
                              className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-[#081c42] focus:outline-hidden"
                           >
                              <option value="Manager">Manager</option>
                              <option value="Front desk">Front desk</option>
                              <option value="Owner">Owner</option>
                           </select>

                           <div className="flex items-center gap-2">
                              <button
                                 type="submit"
                                 className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-3 text-xs font-semibold text-white hover:bg-[#133473]"
                              >
                                 Send invite
                              </button>
                              <button
                                 type="button"
                                 onClick={() => setInvitingStaff(false)}
                                 className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                 Cancel
                              </button>
                           </div>
                        </div>
                     </form>
                  ) : (
                     <button
                        type="button"
                        onClick={() => setInvitingStaff(true)}
                        className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
                     >
                        Invite staff
                     </button>
                  )}
               </div>
            </div>
         </section>
      </div>
   );
}