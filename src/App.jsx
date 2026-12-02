import { useEffect, useRef, useState } from "react";
import Sidebar from "./layout/Sidebar";
import TopBar from "./layout/TopBar";
import Dashboard from "./layout/Dashboard";
import CalendarAndRatesView from "./layout/CalendarAndRatesView";
import BookingsView from "./layout/BookingsView";
import ChannelsView from "./layout/ChannelsView";
import PayoutsView from "./layout/PayoutsView";
import { INITIAL_PROPERTIES } from "./data/frontDeskData";
import { INITIAL_OWNER_DASHBOARD, OWNER_NAV_ITEMS } from "./data/ownerDashboardData";
import RoomsAndStaffView from "./layout/RoomsAndStaffView";

export default function App() {
   const [open, setOpen] = useState(false);
   const [properties] = useState(INITIAL_PROPERTIES);
   const [propertyIndex, setPropertyIndex] = useState(0);
   const [activeNav, setActiveNav] = useState("dashboard");
   const [search, setSearch] = useState("");

   const toggleRef = useRef(null);
   const closeRef = useRef(null);
   const opened = useRef(false);

   useEffect(() => {
      document.documentElement.classList.toggle("overflow-hidden", open);
      if (open) closeRef.current?.focus();
      else if (opened.current) toggleRef.current?.focus();
      opened.current = open || opened.current;
      if (!open) return undefined;

      const wide = window.matchMedia("(min-width: 64rem)");
      const onWide = () => {
         if (wide.matches) setOpen(false);
      };
      wide.addEventListener("change", onWide);
      return () => {
         wide.removeEventListener("change", onWide);
         document.documentElement.classList.remove("overflow-hidden");
      };
   }, [open]);

   const currentProperty = properties[propertyIndex] ?? INITIAL_PROPERTIES[0];

   return (
      <div id="sb-app" className="flex min-h-dvh bg-[#f5f7fb] text-slate-900">
         <Sidebar
            open={open}
            setOpen={setOpen}
            closeRef={closeRef}
            properties={properties}
            propertyIndex={propertyIndex}
            onSelectProperty={setPropertyIndex}
            activeNav={activeNav}
            onSelectNav={setActiveNav}
            appSubtitle="Owner app"
            navItems={OWNER_NAV_ITEMS}
            user={INITIAL_OWNER_DASHBOARD.owner}
         />

         <main className="flex min-w-0 flex-1 flex-col bg-[#f5f7fb]">
            <TopBar
               toggleRef={toggleRef}
               open={open}
               setOpen={setOpen}
               search={search}
               setSearch={setSearch}
               clockLabel={INITIAL_OWNER_DASHBOARD.clockLabel}
               isSampleData={INITIAL_OWNER_DASHBOARD.isSampleData}
            />

            <div className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
               {activeNav === "dashboard" && (
                  <Dashboard
                     data={INITIAL_OWNER_DASHBOARD}
                     search={search}
                     onNavigate={setActiveNav}
                  />
               )}

               {activeNav === "calendar-and-rates" && (
                  <CalendarAndRatesView currentProperty={currentProperty} />
               )}

               {activeNav === "bookings" && (
                  <BookingsView
                     currentProperty={currentProperty}
                     search={search}
                  />
               )}

               {activeNav === "channels" && (
                  <ChannelsView
                     currentProperty={currentProperty}
                     search={search}
                  />
               )}

               {activeNav === "payouts" &&(
                  <PayoutsView
                     currentProperty={currentProperty}
                     search={search}
                  />
               )}

               {activeNav === "rooms-and-staff" && (
                  <RoomsAndStaffView
                     currentProperty={currentProperty}
                     search={search}
                  />
               )}

               {activeNav !== "dashboard" &&
                  activeNav !== "calendar-and-rates" &&
                  activeNav !== "bookings" &&
                  activeNav !== "channels" &&
                  activeNav !== "payouts" &&
                  activeNav !== "rooms-and-staff" && (
                     <div className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-2xs">
                        <h2 className="text-lg font-bold capitalize text-slate-900">
                           {activeNav.replaceAll("-", " ")}
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                           {currentProperty.name} · Ready for next screen implementation.
                        </p>
                     </div>
                  )}
            </div>
         </main>
      </div>
   );
}