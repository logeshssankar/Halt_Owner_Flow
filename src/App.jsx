import { useEffect, useRef, useState } from "react";

import LoginPage from "./Pages/loginPage";
import ForgotPassword from "./Pages/ForgotPassword";
import ResetPasswordPage from "./Pages/ResetPasswordPage";
import PasswordUpdatedPage from "./Pages/PasswordUpdatedPage";
import RegisterPropertyPage from "./Pages/RegisterPropertyPage";

import Sidebar from "./layout/Sidebar";
import TopBar from "./layout/TopBar";
import Dashboard from "./layout/Dashboard";
import CalendarAndRatesView from "./layout/CalendarAndRatesView";
import BookingsView from "./layout/BookingsView";
import ChannelsView from "./layout/ChannelsView";
import RequestsView from "./layout/RequestsView";
import PayoutsView from "./layout/PayoutsView";
import RoomsAndStaffView from "./layout/RoomsAndStaffView";
import SettingsView from "./layout/SettingsView";

import { INITIAL_PROPERTIES } from "./data/frontDeskData";
import {
   INITIAL_OWNER_DASHBOARD,
   OWNER_NAV_ITEMS,
} from "./data/ownerDashboardData";
import { INITIAL_OWNER_SETTINGS } from "./data/ownerSettingsData";

import {
   isBackendConfigured,
   loginUser,
   registerOwnerAccount,
   submitOnboardingDocuments,
   updateOwnerSettings,
} from "./api/frontDesk";

export default function App() {
   // Authentication: "login" | "forgot" | "reset-password" | "password-updated" | "register"
   const [session, setSession] = useState(null);
   const [authPage, setAuthPage] = useState("login");

   // Forgot & Reset Password state
   const [resetIdentifier, setResetIdentifier] = useState("");
   const [resetLoading, setResetLoading] = useState(false);
   const [resetError, setResetError] = useState("");

   // Dashboard States
   const [open, setOpen] = useState(false);
   const [properties] = useState(INITIAL_PROPERTIES);
   const [propertyIndex, setPropertyIndex] = useState(0);
   const [activeNav, setActiveNav] = useState("dashboard");
   const [search, setSearch] = useState("");

   // Refs
   const toggleRef = useRef(null);
   const closeRef = useRef(null);
   const opened = useRef(false);

   // Open Forgot Password from LoginPage
   const handleForgotPassword = ({ identifier }) => {
      setResetIdentifier(identifier || "");
      setResetError("");
      setAuthPage("forgot");
   };

   // Submit Forgot Password request (then navigate to ResetPasswordPage)
   const handleForgotSubmit = async (identifier, setSuccessMsg) => {
      setResetLoading(true);
      setResetError("");
      setResetIdentifier(identifier || "");

      try {
         // Connect your forgot-password API call here if needed.
         setSuccessMsg(
            "Reset link verified. Continue to create a new password."
         );
         setAuthPage("reset-password");
      } catch (error) {
         setResetError(
            error.message || "Unable to process your request."
         );
      } finally {
         setResetLoading(false);
      }
   };

   // Create New Password handler for ResetPasswordPage
   const handleCreateNewPassword = async ({ identifier, password }) => {
      // Connect your reset-password API endpoint here if needed.
      console.log("Password reset for:", identifier, password);
      setAuthPage("password-updated");
   };

   // Sidebar Effect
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

   // Logout handler
   const handleLogout = () => {
   setSession(null);
   setAuthPage("login");
   setSearch("");
   setOpen(false);
};

   // ===================================
   // AUTHENTICATION PAGES
   // ===================================

   if (!session) {
      if (authPage === "forgot") {
         return (
            <ForgotPassword
               initialIdentifier={resetIdentifier}
               onBack={() => {
                  setAuthPage("login");
                  setResetError("");
               }}
               onSubmit={handleForgotSubmit}
               onOpenResetPassword={() => setAuthPage("reset-password")}
               loading={resetLoading}
               error={resetError}
            />
         );
      }

      if (authPage === "reset-password") {
         return (
            <ResetPasswordPage
               identifier={resetIdentifier}
               onResetPassword={handleCreateNewPassword}
               onBackToLogin={() => {
                  setAuthPage("login");
                  setResetError("");
               }}
            />
         );
      }

      if (authPage === "password-updated") {
         return (
            <PasswordUpdatedPage
               onGoToLogin={() => {
                  setAuthPage("login");
                  setResetError("");
               }}
               onSecureAccount={() => {
                  setAuthPage("login");
                  setResetError("");
               }}
            />
         );
      }

      if (authPage === "register") {
         return (
            <RegisterPropertyPage
               onBackToLogin={() => setAuthPage("login")}
               onContinueToDocuments={async (payload) => {
                  if (isBackendConfigured()) {
                     return registerOwnerAccount(payload);
                  }
                  return null;
               }}
               onCompleteRegistration={async (registrationData) => {
                  if (isBackendConfigured()) {
                     await submitOnboardingDocuments(registrationData);
                  }
                  // Stays on step 3 (DocumentsReviewView) until user clicks Log out
               }}
            />
         );
      }

      // Default: Owner Login Page
      return (
         <LoginPage
            onLogin={async (credentials) => {
               const authSession = isBackendConfigured()
                  ? await loginUser(credentials)
                  : credentials;

               setSession(authSession);
               setAuthPage("login");
               setActiveNav("dashboard");
               setSearch("");
            }}
            onForgotPassword={handleForgotPassword}
            onRegisterOwner={() => setAuthPage("register")}
         />
      );
   }

   // ===================================
   // OWNER DASHBOARD
   // ===================================

   const currentProperty =
      properties[propertyIndex] ?? INITIAL_PROPERTIES[0];

   return (
      <div
         id="sb-app"
         className="flex min-h-dvh bg-[#f5f7fb] text-slate-900"
      >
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
            onLogout={handleLogout}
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
                  <CalendarAndRatesView
                     currentProperty={currentProperty}
                  />
               )}

               {activeNav === "bookings" && (
                  <BookingsView
                     currentProperty={currentProperty}
                     search={search}
                  />
               )}

               {activeNav === "requests" && (
                  <RequestsView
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

               {activeNav === "payouts" && (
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

               {activeNav === "settings" && (
                  <SettingsView
                     currentProperty={currentProperty}
                     initialSettings={INITIAL_OWNER_SETTINGS}
                     onNavigate={setActiveNav}
                     onSaveSettings={
                        isBackendConfigured()
                           ? (payload) =>
                                updateOwnerSettings({
                                   propertyId: currentProperty.id,
                                   payload,
                                })
                           : undefined
                     }
                  />
               )}

               {activeNav !== "dashboard" &&
                  activeNav !== "calendar-and-rates" &&
                  activeNav !== "bookings" &&
                  activeNav !== "requests" &&
                  activeNav !== "channels" &&
                  activeNav !== "payouts" &&
                  activeNav !== "rooms-and-staff" &&
                  activeNav !== "settings" && (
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