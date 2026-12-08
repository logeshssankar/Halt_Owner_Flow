import { useRef, useState } from "react";
import { INITIAL_REVIEW_STATUS_ITEMS } from "../data/onboardingDocumentsData";
import {
   isBackendConfigured,
   reuploadVerificationDocument,
   submitSupportTicket,
} from "../api/frontDesk";

function ReviewDocIcon() {
   return (
      <span
         aria-hidden="true"
         className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#e2e8f0] bg-[#f8fafc] text-[#475569]"
      >
         <svg
            className="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
         >
            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
            <path d="M14 2v4a2 2 0 0 0 2 2h4" />
            <path d="M8 13h8" />
            <path d="M8 17h5" />
         </svg>
      </span>
   );
}

const BADGE_STYLES = {
   emerald: "bg-[#dcfce7] text-[#15803d]",
   blue: "bg-[#dbeafe] text-[#1d4ed8]",
   amber: "bg-[#fef3c7] text-[#b45309]",
};

export default function DocumentsReviewView({
   propertyId,
   ownerEmail,
   initialItems = INITIAL_REVIEW_STATUS_ITEMS,
   onLogout,
}) {
   const [items, setItems] = useState(initialItems);
   const [reuploadId, setReuploadId] = useState(null);
   const [notice, setNotice] = useState(null);
   const [supportOpen, setSupportOpen] = useState(false);
   const [supportMessage, setSupportMessage] = useState("");
   const [sendingSupport, setSendingSupport] = useState(false);
   const reuploadInputRef = useRef(null);

   const triggerReupload = (id) => {
      setReuploadId(id);
      setNotice(null);
      reuploadInputRef.current?.click();
   };

   const handleReuploadFile = async (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file || !reuploadId) return;

      const targetId = reuploadId;
      setReuploadId(null);

      try {
         if (isBackendConfigured()) {
            await reuploadVerificationDocument({
               propertyId,
               documentId: targetId,
               fileName: file.name,
            });
         }

         setItems((prev) =>
            prev.map((item) =>
               item.id === targetId
                  ? {
                       ...item,
                       meta: `Uploaded ${file.name} · Under admin review`,
                       status: "Under review",
                       tone: "blue",
                       actionLabel: null,
                    }
                  : item
            )
         );
         setNotice(`Re-uploaded "${file.name}". Status updated to Under review.`);
      } catch (err) {
         setNotice(err?.message || "Unable to upload document.");
      }
   };

   const handleSendSupport = async (e) => {
      e.preventDefault();
      if (!supportMessage.trim()) return;

      setSendingSupport(true);
      try {
         if (isBackendConfigured()) {
            await submitSupportTicket({
               propertyId,
               email: ownerEmail,
               message: supportMessage.trim(),
            });
         }
         setNotice("Message sent to Halt onboarding support. We will reply on WhatsApp and email.");
         setSupportMessage("");
         setSupportOpen(false);
      } catch (err) {
         setNotice(err?.message || "Unable to send message to support.");
      } finally {
         setSendingSupport(false);
      }
   };

   return (
      <div className="mt-4 space-y-3">
         <div className="flex justify-center">
            <span
               aria-hidden="true"
               className="flex size-14 items-center justify-center rounded-full bg-[#e6f4ea] text-[#15803d]"
            >
               <svg
                  className="size-8"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
               >
                  <circle cx="12" cy="12" r="9" />
                  <polyline points="12 7 12 12 15 14" />
               </svg>
            </span>
         </div>

         <div>
            <h2 className="text-[22px] font-bold tracking-tight text-[#0f172a]">
               Your documents are under review
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#64748b]">
               Your listing is not live yet. We will message you on WhatsApp and email at each
               step.
            </p>
         </div>

         {notice && (
            <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800">
               {notice}
            </div>
         )}

         <input
            ref={reuploadInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleReuploadFile}
            className="sr-only"
         />

         <div className="space-y-2.5 pt-1">
            {items.map((item) => {
               const badgeClass = BADGE_STYLES[item.tone] ?? BADGE_STYLES.blue;
               const isNeedsChanges = item.tone === "amber";

               return (
                  <div
                     key={item.id}
                     className="flex items-center justify-between gap-3 rounded-xl border border-[#e5e9f0] bg-white px-3.5 py-3 shadow-2xs"
                  >
                     <div className="flex min-w-0 items-center gap-3">
                        <ReviewDocIcon />
                        <div className="min-w-0">
                           <div className="text-xs font-bold text-[#0f172a]">{item.title}</div>
                           <div
                              className={`mt-0.5 text-[11px] ${
                                 isNeedsChanges ? "text-[#b45309]" : "text-[#64748b]"
                              }`}
                           >
                              {item.meta}
                           </div>
                        </div>
                     </div>

                     <div className="flex shrink-0 flex-col items-end gap-1">
                        <span
                           className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold ${badgeClass}`}
                        >
                           {item.status}
                        </span>

                        {item.actionLabel && (
                           <button
                              type="button"
                              onClick={() => triggerReupload(item.id)}
                              className="cursor-pointer text-[11px] font-semibold text-[#1e3a8a] underline underline-offset-2 hover:text-[#0f172a]"
                           >
                              {item.actionLabel}
                           </button>
                        )}
                     </div>
                  </div>
               );
            })}
         </div>

         <div className="rounded-lg border border-[#dbeafe] bg-[#eff6ff] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#1e3a8a]">
            Next: a Halt team member visits the property to confirm rooms, fire exit and CCTV. Then
            your &ldquo;Visited by Halt&rdquo; badge appears and you go live.
         </div>

         {supportOpen && (
            <form
               onSubmit={handleSendSupport}
               className="space-y-2.5 rounded-xl border border-[#e2e8f0] bg-white p-3.5 shadow-2xs"
            >
               <label
                  htmlFor="review-support-msg"
                  className="block text-xs font-semibold text-[#0f172a]"
               >
                  Message Halt onboarding team
               </label>
               <textarea
                  id="review-support-msg"
                  rows={3}
                  value={supportMessage}
                  onChange={(e) => setSupportMessage(e.target.value)}
                  placeholder="Ask about document verification or schedule your property visit..."
                  className="w-full rounded-lg border border-[#cbd5e1] p-2.5 text-xs text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#081c42] focus:outline-hidden"
               />
               <div className="flex items-center justify-end gap-2">
                  <button
                     type="button"
                     onClick={() => setSupportOpen(false)}
                     className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#cbd5e1] bg-white px-3 text-xs font-semibold text-[#334155] hover:bg-slate-50"
                  >
                     Cancel
                  </button>
                  <button
                     type="submit"
                     disabled={sendingSupport || !supportMessage.trim()}
                     className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#0b2556] px-3.5 text-xs font-semibold text-white hover:bg-[#133473] disabled:opacity-50"
                  >
                     {sendingSupport ? "Sending..." : "Send message"}
                  </button>
               </div>
            </form>
         )}

         <div className="space-y-2.5 pt-1">
            <button
               type="button"
               onClick={() => setSupportOpen((prev) => !prev)}
               className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-[#d6dce5] bg-white px-4 text-xs font-semibold text-[#1e293b] shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
            >
               Contact Halt support
            </button>

            <button
               type="button"
               onClick={() => onLogout?.()}
               className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border border-[#d6dce5] bg-white px-4 text-xs font-semibold text-[#1e293b] shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
            >
               Log out
            </button>
         </div>
      </div>
   );
}