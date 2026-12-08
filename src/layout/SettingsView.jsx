import { useRef, useState } from "react";
import { INITIAL_OWNER_SETTINGS } from "../data/ownerSettingsData";

function cloneSettings(source, fallbackPropertyName) {
   return {
      propertyProfile: {
         ...source.propertyProfile,
         propertyName: fallbackPropertyName ?? source.propertyProfile.propertyName,
      },
      notifications: source.notifications.map((item) => ({ ...item })),
      security: { ...source.security },
      verification: {
         ...source.verification,
         items: source.verification.items.map((item) => ({ ...item })),
      },
      payoutBankAccount: { ...source.payoutBankAccount },
   };
}

export default function SettingsView({
   currentProperty,
   initialSettings = INITIAL_OWNER_SETTINGS,
   onSaveSettings,
   onNavigate,
}) {
   const fallbackName = currentProperty?.name ?? initialSettings.propertyProfile.propertyName;

   const [formState, setFormState] = useState(() =>
      cloneSettings(initialSettings, fallbackName)
   );
   const [saving, setSaving] = useState(false);
   const [notice, setNotice] = useState(null);
   const [passwordModalOpen, setPasswordModalOpen] = useState(false);
   const [newPassword, setNewPassword] = useState("");
   const fileInputRef = useRef(null);

   const { propertyProfile, notifications, security, verification, payoutBankAccount } =
      formState;

   const updateProfileField = (field, value) => {
      setFormState((prev) => ({
         ...prev,
         propertyProfile: {
            ...prev.propertyProfile,
            [field]: value,
         },
      }));
   };

   const toggleNotification = (id) => {
      setFormState((prev) => ({
         ...prev,
         notifications: prev.notifications.map((item) =>
            item.id === id ? { ...item, enabled: !item.enabled } : item
         ),
      }));
   };

   const toggleTwoStep = () => {
      setFormState((prev) => ({
         ...prev,
         security: {
            ...prev.security,
            twoStepEnabled: !prev.security.twoStepEnabled,
         },
      }));
   };

   const handleDiscard = () => {
      setFormState(cloneSettings(initialSettings, fallbackName));
      setNotice("Discarded unsaved changes.");
   };

   const handleSaveChanges = async (e) => {
      e.preventDefault();
      setSaving(true);
      setNotice(null);

      try {
         if (onSaveSettings) {
            await onSaveSettings(formState);
         }
         setNotice("Saved settings changes.");
      } catch (err) {
         setNotice(err?.message || "Unable to save settings.");
      } finally {
         setSaving(false);
      }
   };

   const handlePasswordSave = (e) => {
      e.preventDefault();
      if (!newPassword.trim()) return;
      setFormState((prev) => ({
         ...prev,
         security: {
            ...prev.security,
            passwordMeta: "Last changed just now",
         },
      }));
      setNewPassword("");
      setPasswordModalOpen(false);
      setNotice("Password updated.");
   };

   const handleRenewalFile = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setNotice(`Uploaded "${file.name}" for verification review.`);
      e.target.value = "";
   };

   return (
      <form onSubmit={handleSaveChanges} className="space-y-4">
         <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
               <h1 className="text-xl font-bold tracking-tight text-[#0f172a] sm:text-2xl">
                  Settings
               </h1>
               <p className="mt-0.5 text-xs text-[#64748b] sm:text-[13px]">
                  Profile, verification, alerts and security
               </p>
            </div>

            <div className="flex items-center gap-2.5">
               <button
                  type="button"
                  onClick={handleDiscard}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-[#d6dce5] bg-white px-4 text-xs font-semibold text-[#1e293b] shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
               >
                  Discard
               </button>
               <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#0b2556] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#133473] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2556]"
               >
                  {saving ? "Saving..." : "Save changes"}
               </button>
            </div>
         </div>

         {notice && (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 shadow-2xs">
               {notice}
            </div>
         )}

         <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="space-y-4 xl:col-span-7">
               <section className="rounded-xl border border-[#e5e9f0] bg-white p-5 shadow-2xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                     <h2 className="text-sm font-bold text-[#0f172a]">Property profile</h2>
                     <span className="text-xs text-[#94a3b8]">Shown on your listing</span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-x-3.5 gap-y-3.5 sm:grid-cols-3">
                     <div>
                        <label
                           htmlFor="prop-profile-name"
                           className="block text-[11px] font-medium text-[#64748b]"
                        >
                           Property name
                        </label>
                        <input
                           id="prop-profile-name"
                           type="text"
                           value={propertyProfile.propertyName}
                           onChange={(e) => updateProfileField("propertyName", e.target.value)}
                           className="mt-1.5 h-9 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-xs font-medium text-[#0f172a] focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label
                           htmlFor="prop-profile-town"
                           className="block text-[11px] font-medium text-[#64748b]"
                        >
                           Town
                        </label>
                        <input
                           id="prop-profile-town"
                           type="text"
                           value={propertyProfile.town}
                           onChange={(e) => updateProfileField("town", e.target.value)}
                           className="mt-1.5 h-9 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-xs font-medium text-[#0f172a] focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label
                           htmlFor="prop-profile-phone"
                           className="block text-[11px] font-medium text-[#64748b]"
                        >
                           Guest phone
                        </label>
                        <input
                           id="prop-profile-phone"
                           type="text"
                           value={propertyProfile.guestPhone}
                           onChange={(e) => updateProfileField("guestPhone", e.target.value)}
                           className="mt-1.5 h-9 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-xs font-medium text-[#0f172a] tabular-nums focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label
                           htmlFor="prop-profile-times"
                           className="block text-[11px] font-medium text-[#64748b]"
                        >
                           Check-in and check-out
                        </label>
                        <input
                           id="prop-profile-times"
                           type="text"
                           value={propertyProfile.checkInCheckOut}
                           onChange={(e) => updateProfileField("checkInCheckOut", e.target.value)}
                           className="mt-1.5 h-9 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-xs font-medium text-[#0f172a] tabular-nums focus:border-[#081c42] focus:outline-hidden"
                        />
                     </div>

                     <div>
                        <label
                           htmlFor="prop-profile-gst"
                           className="block text-[11px] font-medium text-[#64748b]"
                        >
                           GST number
                        </label>
                        <div className="relative mt-1.5">
                           <input
                              id="prop-profile-gst"
                              type="text"
                              readOnly
                              value={propertyProfile.gstNumber}
                              className="h-9 w-full rounded-lg border border-[#e2e8f0] bg-[#f8fafc] pr-14 pl-3 font-mono text-[11px] font-medium text-[#334155] focus:outline-hidden"
                           />
                           <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] font-medium text-[#94a3b8]">
                              Locked
                           </span>
                        </div>
                     </div>

                     <div>
                        <label
                           htmlFor="prop-profile-owner"
                           className="block text-[11px] font-medium text-[#64748b]"
                        >
                           Owner name
                        </label>
                        <div className="relative mt-1.5">
                           <input
                              id="prop-profile-owner"
                              type="text"
                              readOnly
                              value={propertyProfile.ownerName}
                              className="h-9 w-full rounded-lg border border-[#e2e8f0] bg-[#f8fafc] pr-14 pl-3 text-xs font-medium text-[#334155] focus:outline-hidden"
                           />
                           <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] font-medium text-[#94a3b8]">
                              Locked
                           </span>
                        </div>
                     </div>
                  </div>

                  <div className="mt-4 rounded-lg border border-[#f5d7a1] bg-[#fffaf0] px-3.5 py-2.5 text-xs leading-relaxed text-[#b45309]">
                     {propertyProfile.lockNote}
                  </div>
               </section>

               <section className="rounded-xl border border-[#e5e9f0] bg-white p-5 shadow-2xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                     <h2 className="text-sm font-bold text-[#0f172a]">Notifications</h2>
                     <span className="text-xs text-[#94a3b8]">How you hear about bookings</span>
                  </div>

                  <ul className="mt-3 divide-y divide-[#f1f5f9]">
                     {notifications.map((item) => (
                        <li
                           key={item.id}
                           className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
                        >
                           <div className="min-w-0">
                              <div className="text-xs font-bold text-[#0f172a] sm:text-[13px]">
                                 {item.label}
                              </div>
                              <div className="mt-0.5 text-xs text-[#64748b]">
                                 {item.description}
                              </div>
                           </div>

                           <button
                              type="button"
                              role="switch"
                              aria-label={item.label}
                              aria-checked={item.enabled ? "true" : "false"}
                              onClick={() => toggleNotification(item.id)}
                              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42] ${
                                 item.enabled ? "bg-[#0b2556]" : "bg-[#cbd5e1]"
                              }`}
                           >
                              <span
                                 className={`pointer-events-none inline-block size-5 rounded-full bg-white shadow-xs transition-transform ${
                                    item.enabled ? "translate-x-5" : "translate-x-0"
                                 }`}
                              />
                           </button>
                        </li>
                     ))}
                  </ul>
               </section>

               <section className="rounded-xl border border-[#e5e9f0] bg-white p-5 shadow-2xs">
                  <h2 className="text-sm font-bold text-[#0f172a]">Security</h2>

                  <div className="mt-3 divide-y divide-[#f1f5f9]">
                     <div className="flex items-center justify-between gap-4 py-3 first:pt-1">
                        <div className="min-w-0">
                           <div className="text-xs font-bold text-[#0f172a] sm:text-[13px]">
                              Password
                           </div>
                           <div className="mt-0.5 text-xs text-[#64748b]">
                              {security.passwordMeta}
                           </div>
                        </div>
                        <button
                           type="button"
                           onClick={() => setPasswordModalOpen((prev) => !prev)}
                           className="cursor-pointer text-xs font-semibold text-[#1e3a8a] hover:underline"
                        >
                           Change
                        </button>
                     </div>

                     {passwordModalOpen && (
                        <div className="flex flex-wrap items-center gap-2 py-2.5">
                           <input
                              type="password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Enter new password"
                              aria-label="New password"
                              className="h-8 flex-1 rounded-lg border border-[#cbd5e1] px-3 text-xs text-[#0f172a] focus:border-[#081c42] focus:outline-hidden"
                           />
                           <button
                              type="button"
                              onClick={handlePasswordSave}
                              className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#0b2556] px-3 text-xs font-semibold text-white hover:bg-[#133473]"
                           >
                              Update
                           </button>
                        </div>
                     )}

           
                     <div className="flex items-center justify-between gap-4 py-3">
                        <div className="min-w-0">
                           <div className="text-xs font-bold text-[#0f172a] sm:text-[13px]">
                              Two-step login
                           </div>
                           <div className="mt-0.5 text-xs text-[#64748b]">
                              {security.twoStepMeta}
                           </div>
                        </div>
                        <button
                           type="button"
                           role="switch"
                           aria-label="Two-step login"
                           aria-checked={security.twoStepEnabled ? "true" : "false"}
                           onClick={toggleTwoStep}
                           className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42] ${
                              security.twoStepEnabled ? "bg-[#0b2556]" : "bg-[#cbd5e1]"
                           }`}
                        >
                           <span
                              className={`pointer-events-none inline-block size-5 rounded-full bg-white shadow-xs transition-transform ${
                                 security.twoStepEnabled ? "translate-x-5" : "translate-x-0"
                              }`}
                           />
                        </button>
                     </div>

                     <div className="flex items-center justify-between gap-4 py-3">
                        <div className="min-w-0">
                           <div className="text-xs font-bold text-[#0f172a] sm:text-[13px]">
                              Active sessions
                           </div>
                           <div className="mt-0.5 text-xs text-[#64748b]">
                              {security.activeSessionsMeta}
                           </div>
                        </div>
                        <button
                           type="button"
                           onClick={() =>
                              setNotice(
                                 "Active devices: MacBook Pro (Current session) and Rahul's iPhone."
                              )
                           }
                           className="cursor-pointer text-xs font-semibold text-[#1e3a8a] hover:underline"
                        >
                           Review
                        </button>
                     </div>

                     <div className="flex items-center justify-between gap-4 py-3 last:pb-1">
                        <div className="min-w-0">
                           <div className="text-xs font-bold text-[#0f172a] sm:text-[13px]">
                              Staff logins
                           </div>
                           <div className="mt-0.5 text-xs text-[#64748b]">
                              {security.staffLoginsMeta}
                           </div>
                        </div>
                        <button
                           type="button"
                           onClick={() => {
                              if (onNavigate) {
                                 onNavigate("rooms-and-staff");
                              } else {
                                 setNotice("Manage staff logins in Rooms and staff.");
                              }
                           }}
                           className="cursor-pointer text-xs font-semibold text-[#1e3a8a] hover:underline"
                        >
                           Manage
                        </button>
                     </div>
                  </div>
               </section>
            </div>

            <div className="space-y-4 xl:col-span-5">
               <section className="rounded-xl border border-[#e5e9f0] bg-white p-5 shadow-2xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                     <h2 className="text-sm font-bold text-[#0f172a]">Verification</h2>
                     <span className="text-xs text-[#94a3b8]">{verification.subtitle}</span>
                  </div>

                  <ul className="mt-3 divide-y divide-[#f1f5f9]">
                     {verification.items.map((doc) => {
                        const isRenewSoon = doc.tone === "amber";
                        return (
                           <li
                              key={doc.id}
                              className="flex items-start justify-between gap-3 py-3 first:pt-1"
                           >
                              <div className="min-w-0">
                                 <div className="text-xs font-bold text-[#0f172a] sm:text-[13px]">
                                    {doc.title}
                                 </div>
                                 <div
                                    className={`mt-0.5 text-xs ${
                                       isRenewSoon ? "text-[#b45309]" : "text-[#64748b]"
                                    }`}
                                 >
                                    {doc.meta}
                                 </div>
                              </div>

                              <span
                                 className={
                                    isRenewSoon
                                       ? "inline-flex shrink-0 items-center rounded-md bg-[#fef3c7] px-2.5 py-0.5 text-[11px] font-semibold text-[#b45309]"
                                       : "inline-flex shrink-0 items-center rounded-md bg-[#dcfce7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803d]"
                                 }
                              >
                                 {doc.status}
                              </span>
                           </li>
                        );
                     })}
                  </ul>

                  <div className="mt-3 border-t border-[#f1f5f9] pt-3.5">
                     <p className="text-xs leading-relaxed text-[#64748b]">
                        {verification.renewalNote}
                     </p>

                     <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleRenewalFile}
                        className="sr-only"
                     />

                     <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-3.5 inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-lg border border-[#d6dce5] bg-white px-4 text-xs font-semibold text-[#1e293b] shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                     >
                        Upload renewed document
                     </button>
                  </div>
               </section>

               <section className="rounded-xl border border-[#e5e9f0] bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                     <h2 className="text-sm font-bold text-[#0f172a]">Payout bank account</h2>
                  </div>

                  <div className="mt-3.5 flex items-start justify-between gap-3">
                     <div>
                        <div className="text-xs font-bold text-[#0f172a] sm:text-[13px]">
                           {payoutBankAccount.bankName}
                        </div>
                        <div className="mt-0.5 text-xs text-[#64748b]">
                           {payoutBankAccount.accountMeta}
                        </div>
                     </div>

                     <span className="inline-flex shrink-0 items-center rounded-md bg-[#dcfce7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803d]">
                        {payoutBankAccount.status}
                     </span>
                  </div>

                  <div className="mt-4 rounded-lg border border-[#f5d7a1] bg-[#fffaf0] px-3.5 py-2.5 text-xs leading-relaxed text-[#b45309]">
                     {payoutBankAccount.warningNote}
                  </div>
               </section>
            </div>
         </div>
      </form>
   );
}