import { useState } from "react";
import UploadDocumentsView from "./UploadDocumentsView";
import DocumentsReviewView from "./DocumentsReviewView";

import {
   isBackendConfigured,
   registerOwnerAccount,
   submitOnboardingDocuments,
} from "../api/frontDesk";

const HIGHLIGHTS = [
   "Verified listing badge that guests trust",
   "Calendar, rates and channels in one view",
   "Check-in with ID capture and room status",
];

const PROPERTY_TYPES = ["Hotel", "Guest house", "Homestay"];

export default function RegisterPropertyPage({
   onBackToLogin,
   onCompleteRegistration,
   onContinueToDocuments,
}) {
   const [step, setStep] = useState(1);

   const [fullName, setFullName] = useState("Rahul Menon");
   const [mobileNumber, setMobileNumber] = useState("+91 98••• ••210");
   const [email, setEmail] = useState("rahul@arunachalaviewinn.in");
   const [password, setPassword] = useState("•••••••••••");
   const [showPassword, setShowPassword] = useState(false);
   const [propertyName, setPropertyName] = useState("Arunachala View Inn");
   const [propertyType, setPropertyType] = useState("Hotel");
   const [town, setTown] = useState("Tiruvannamalai");
   const [roomCount, setRoomCount] = useState("31");
   const [agreedTerms, setAgreedTerms] = useState(false);

   const [accountPayload, setAccountPayload] = useState(null);
   const [createdPropertyId, setCreatedPropertyId] = useState(null);

   const [submitting, setSubmitting] = useState(false);
   const [errorMsg, setErrorMsg] = useState(null);

   const hasMinLength = password.length >= 8;
   const hasLetterAndNumber = /[A-Za-z]/.test(password) && /\d/.test(password);
   const normalizedId = email.trim().toLowerCase();
   const normalizedMobile = mobileNumber.replace(/\s+/g, "").toLowerCase();
   const normalizedPass = password.trim().toLowerCase();
   const notEmailOrPhone =
      Boolean(normalizedPass) &&
      normalizedPass !== normalizedId &&
      normalizedPass !== normalizedMobile;

   const buildAccountData = () => ({
      fullName: fullName.trim(),
      mobileNumber: mobileNumber.trim(),
      email: email.trim(),
      password,
      propertyName: propertyName.trim(),
      propertyType,
      town: town.trim(),
      roomCount: Number(roomCount) || 1,
      agreedTerms,
   });

   const handleStep1Submit = async (e) => {
      e.preventDefault();
      setErrorMsg(null);

      if (
         !fullName.trim() ||
         !email.trim() ||
         !password.trim() ||
         !propertyName.trim() ||
         !town.trim()
      ) {
         setErrorMsg("Please fill in your name, email, password, property name and town.");
         return;
      }

      if (!agreedTerms) {
         setErrorMsg(
            "Please agree to the Halt partner terms, the 1.5x event price cap and the verification visit."
         );
         return;
      }

      const payload = buildAccountData();
      setAccountPayload(payload);

      setSubmitting(true);
      try {
         if (onContinueToDocuments) {
            const res = await onContinueToDocuments(payload);
            if (res?.propertyId) setCreatedPropertyId(res.propertyId);
         } else if (isBackendConfigured()) {
            const res = await registerOwnerAccount(payload);
            if (res?.propertyId) setCreatedPropertyId(res.propertyId);
         }
         setStep(2);
      } catch (err) {
         setErrorMsg(err?.message || "Unable to continue to documents.");
      } finally {
         setSubmitting(false);
      }
   };

   const handleSubmitForVerification = async (docPayload) => {
      setErrorMsg(null);
      setSubmitting(true);

      const registrationData = {
         ...(accountPayload ?? buildAccountData()),
         ...(createdPropertyId ? { propertyId: createdPropertyId } : {}),
         ...docPayload,
      };

      try {
         if (onCompleteRegistration) {
            await onCompleteRegistration(registrationData);
         } else if (isBackendConfigured()) {
            await submitOnboardingDocuments(registrationData);
         }
         setStep(3);
      } catch (err) {
         setErrorMsg(err?.message || "Unable to submit documents for verification.");
      } finally {
         setSubmitting(false);
      }
   };

 return (
      <div className="grid min-h-dvh w-full grid-cols-1 lg:grid-cols-[44%_56%]">
         <aside className="flex flex-col justify-between bg-[#081c42] px-7 py-8 text-white sm:px-12 sm:py-10 lg:px-14">
            <div className="flex items-center gap-2.5">
               <svg className="size-7 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                  <path
                     d="M18 3C11.925 3 7 7.82 7 13.765C7 21.84 18 33 18 33C18 33 29 21.84 29 13.765C29 7.82 24.075 3 18 3Z"
                     fill="#f48a20"
                  />
                  <circle cx="18" cy="13.5" r="6.5" fill="#ffffff" />
                  <text
                     x="18"
                     y="16.2"
                     textAnchor="middle"
                     fill="#081c42"
                     fontSize="8.5"
                     fontWeight="800"
                     fontFamily="system-ui, -apple-system, sans-serif"
                  >
                     H
                  </text>
               </svg>
               <span className="text-base font-bold tracking-wide text-white">HALT</span>
            </div>

            <div className="my-10 max-w-md lg:my-0">
               <h1 className="text-3xl leading-[1.15] font-bold tracking-tight text-white sm:text-[40px]">
                  List your property.
                  <span className="mt-1 block">Run the front desk from anywhere.</span>
               </h1>
               <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#b7c5dc]">
                  Halt Stay for hotel owners and front desk teams: bookings, rooms, check-ins and
                  payouts in one place.
               </p>
            </div>

            <ul className="space-y-3 text-xs text-[#d6e0f0] sm:text-[13px]">
               {HIGHLIGHTS.map((text) => (
                  <li key={text} className="flex items-center gap-3">
                     <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-full bg-[#f48a20]"
                     />
                     <span>{text}</span>
                  </li>
               ))}
            </ul>
         </aside>

         <main className="flex items-start justify-center bg-[#faf7f2] px-6 py-8 sm:px-12 sm:py-10">
            <div className="w-full max-w-[430px]">
               <div aria-label="Registration steps" className="grid grid-cols-3 gap-3">
                  <div>
                     <div
                        className={`h-1 w-full rounded-full ${
                           step >= 1 ? "bg-[#0c4a3e]" : "bg-[#e2e8f0]"
                        }`}
                     />
                     <button
                        type="button"
                        onClick={() => setStep(1)}
                        className={`mt-2 cursor-pointer text-left text-[11px] ${
                           step === 1
                              ? "font-bold text-[#0f172a]"
                              : "font-medium text-[#64748b] hover:text-[#0f172a]"
                        }`}
                     >
                        1. Account
                     </button>
                  </div>

                  <div>
                     <div
                        className={`h-1 w-full rounded-full ${
                           step >= 2 ? "bg-[#0c4a3e]" : "bg-[#e2e8f0]"
                        }`}
                     />
                     <button
                        type="button"
                        onClick={() => setStep(2)}
                        className={`mt-2 cursor-pointer text-left text-[11px] ${
                           step === 2
                              ? "font-bold text-[#0f172a]"
                              : "font-medium text-[#94a3b8] hover:text-[#475569]"
                        }`}
                     >
                        2. Documents
                     </button>
                  </div>

                  <div>
                     <div
                        className={`h-1 w-full rounded-full ${
                           step >= 3 ? "bg-[#0c4a3e]" : "bg-[#e2e8f0]"
                        }`}
                     />
                     <button
                        type="button"
                        onClick={() => setStep(3)}
                        className={`mt-2 cursor-pointer text-left text-[11px] ${
                           step === 3
                              ? "font-bold text-[#0f172a]"
                              : "font-medium text-[#94a3b8] hover:text-[#475569]"
                        }`}
                     >
                        3. Review
                     </button>
                  </div>
               </div>

               {errorMsg && (
                  <div
                     role="alert"
                     className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                  >
                     {errorMsg}
                  </div>
               )}

               {step === 1 && (
                  <>
                     <div className="mt-6">
                        <h2 className="text-[22px] font-bold tracking-tight text-[#0f172a]">
                           Register your property
                        </h2>
                        <p className="mt-1 text-xs text-[#64748b]">
                           Tell us who you are and which property you are listing. Documents come
                           next.
                        </p>
                     </div>

                     <form onSubmit={handleStep1Submit} className="mt-5 space-y-3.5">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                           <div>
                              <label
                                 htmlFor="reg-fullname"
                                 className="block text-xs font-semibold text-[#1e293b]"
                              >
                                 Your full name
                              </label>
                              <input
                                 id="reg-fullname"
                                 type="text"
                                 value={fullName}
                                 onChange={(e) => setFullName(e.target.value)}
                                 className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-xs font-medium text-[#0f172a] focus:border-[#081c42] focus:outline-hidden"
                              />
                           </div>

                           <div>
                              <div className="flex items-baseline justify-between gap-2">
                                 <label
                                    htmlFor="reg-mobile"
                                    className="block text-xs font-semibold text-[#1e293b]"
                                 >
                                    Mobile number
                                 </label>
                                 <span className="text-[11px] font-semibold text-[#15803d]">
                                    Verified
                                 </span>
                              </div>
                              <input
                                 id="reg-mobile"
                                 type="text"
                                 value={mobileNumber}
                                 onChange={(e) => setMobileNumber(e.target.value)}
                                 className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-xs font-medium text-[#0f172a] tabular-nums focus:border-[#081c42] focus:outline-hidden"
                              />
                           </div>
                        </div>

                        <div>
                           <label
                              htmlFor="reg-email"
                              className="block text-xs font-semibold text-[#1e293b]"
                           >
                              Email
                           </label>
                           <input
                              id="reg-email"
                              type="email"
                              autoComplete="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-xs font-medium text-[#0f172a] focus:border-[#081c42] focus:outline-hidden"
                           />
                        </div>

                        <div>
                           <label
                              htmlFor="reg-password"
                              className="block text-xs font-semibold text-[#1e293b]"
                           >
                              Create password
                           </label>
                           <div className="relative mt-1.5">
                              <input
                                 id="reg-password"
                                 type={showPassword ? "text" : "password"}
                                 autoComplete="new-password"
                                 value={password}
                                 onChange={(e) => setPassword(e.target.value)}
                                 className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-white pr-10 pl-3 text-xs font-medium text-[#0f172a] focus:border-[#081c42] focus:outline-hidden"
                              />
                              <button
                                 type="button"
                                 onClick={() => setShowPassword((prev) => !prev)}
                                 aria-label={showPassword ? "Hide password" : "Show password"}
                                 className="absolute top-1/2 right-2.5 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#64748b] transition-colors hover:bg-slate-100 hover:text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                              >
                                 {showPassword ? (
                                    <svg
                                       className="size-4"
                                       viewBox="0 0 24 24"
                                       fill="none"
                                       stroke="currentColor"
                                       strokeWidth="1.8"
                                       strokeLinecap="round"
                                       strokeLinejoin="round"
                                       aria-hidden="true"
                                    >
                                       <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                                       <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                                       <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                                       <path d="m2 2 20 20" />
                                    </svg>
                                 ) : (
                                    <svg
                                       className="size-4"
                                       viewBox="0 0 24 24"
                                       fill="none"
                                       stroke="currentColor"
                                       strokeWidth="1.8"
                                       strokeLinecap="round"
                                       strokeLinejoin="round"
                                       aria-hidden="true"
                                    >
                                       <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                                       <circle cx="12" cy="12" r="3" />
                                    </svg>
                                 )}
                              </button>
                           </div>

                           <ul className="mt-2 space-y-1 text-[11px]">
                              <li className="flex items-center gap-2 text-[#15803d]">
                                 <span
                                    aria-hidden="true"
                                    className={`size-1.5 rounded-full ${
                                       hasMinLength ? "bg-[#15803d]" : "bg-[#cbd5e1]"
                                    }`}
                                 />
                                 <span>At least 8 characters</span>
                              </li>
                              <li className="flex items-center gap-2 text-[#15803d]">
                                 <span
                                    aria-hidden="true"
                                    className={`size-1.5 rounded-full ${
                                       hasLetterAndNumber ? "bg-[#15803d]" : "bg-[#cbd5e1]"
                                    }`}
                                 />
                                 <span>One letter and one number</span>
                              </li>
                              <li className="flex items-center gap-2 text-[#15803d]">
                                 <span
                                    aria-hidden="true"
                                    className={`size-1.5 rounded-full ${
                                       notEmailOrPhone ? "bg-[#15803d]" : "bg-[#cbd5e1]"
                                    }`}
                                 />
                                 <span>Not your email or phone</span>
                              </li>
                           </ul>
                        </div>

                        <div>
                           <label
                              htmlFor="reg-prop-name"
                              className="block text-xs font-semibold text-[#1e293b]"
                           >
                              Property name
                           </label>
                           <input
                              id="reg-prop-name"
                              type="text"
                              value={propertyName}
                              onChange={(e) => setPropertyName(e.target.value)}
                              className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-xs font-medium text-[#0f172a] focus:border-[#081c42] focus:outline-hidden"
                           />
                        </div>

                        <div>
                           <span className="block text-xs font-semibold text-[#1e293b]">
                              Property type
                           </span>
                           <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              {PROPERTY_TYPES.map((typeOption) => {
                                 const active = propertyType === typeOption;
                                 return (
                                    <button
                                       key={typeOption}
                                       type="button"
                                       onClick={() => setPropertyType(typeOption)}
                                       className={`h-8 cursor-pointer rounded-md px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42] ${
                                          active
                                             ? "bg-[#0b2556] text-white"
                                             : "border border-[#e2e8f0] bg-white text-[#1e293b] hover:bg-slate-50"
                                       }`}
                                    >
                                       {typeOption}
                                    </button>
                                 );
                              })}
                           </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                           <div>
                              <label
                                 htmlFor="reg-town"
                                 className="block text-xs font-semibold text-[#1e293b]"
                              >
                                 Town
                              </label>
                              <input
                                 id="reg-town"
                                 type="text"
                                 value={town}
                                 onChange={(e) => setTown(e.target.value)}
                                 className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-xs font-medium text-[#0f172a] focus:border-[#081c42] focus:outline-hidden"
                              />
                           </div>

                           <div>
                              <label
                                 htmlFor="reg-rooms"
                                 className="block text-xs font-semibold text-[#1e293b]"
                              >
                                 Number of rooms
                              </label>
                              <input
                                 id="reg-rooms"
                                 type="number"
                                 min="1"
                                 value={roomCount}
                                 onChange={(e) => setRoomCount(e.target.value)}
                                 className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-xs font-medium text-[#0f172a] tabular-nums focus:border-[#081c42] focus:outline-hidden"
                              />
                           </div>
                        </div>

                        <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-[#334155]">
                           <input
                              type="checkbox"
                              checked={agreedTerms}
                              onChange={(e) => setAgreedTerms(e.target.checked)}
                              className="size-3.5 shrink-0 cursor-pointer rounded border-[#cbd5e1] accent-[#081c42]"
                           />
                           <span>
                              I agree to the Halt partner terms, the 1.5x event price cap and the
                              verification visit.
                           </span>
                        </label>

                        <button
                           type="submit"
                           disabled={submitting}
                           className="mt-2 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-[#f48a20] px-4 text-xs font-bold text-[#141414] shadow-2xs transition-colors hover:bg-[#e57d14] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
                        >
                           {submitting ? "Saving..." : "Continue to documents"}
                        </button>
                     </form>
                  </>
               )}

               {step === 2 && (
                  <UploadDocumentsView
                     onSaveAndExit={() => onBackToLogin?.()}
                     onSubmitForVerification={handleSubmitForVerification}
                  />
               )}

               {step === 3 && (
                  <DocumentsReviewView
                     propertyId={createdPropertyId}
                     ownerEmail={email}
                     onLogout={() => {
                        setStep(1);
                        onBackToLogin?.();
                     }}
                  />
               )}

               {step !== 3 && (
                  <p className="mt-5 text-center text-xs text-[#64748b]">
                     Already registered?{" "}
                     <a
                        href="#login"
                        onClick={(e) => {
                           e.preventDefault();
                           onBackToLogin?.();
                        }}
                        className="font-semibold text-[#1e3a8a] underline underline-offset-2 hover:text-[#0f172a]"
                     >
                        Log in
                     </a>
                  </p>
               )}
            </div>
         </main>
      </div>
   );
}