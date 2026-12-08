import { useRef, useState } from "react";
import {
   INITIAL_DOCUMENT_CHECKLIST,
   INITIAL_PROPERTY_PHOTOS,
} from "../data/onboardingDocumentsData";

function DocIcon() {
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

export default function UploadDocumentsView({
   initialDocuments = INITIAL_DOCUMENT_CHECKLIST,
   initialPhotos = INITIAL_PROPERTY_PHOTOS,
   onSaveAndExit,
   onSubmitForVerification,
}) {
   const [docs, setDocs] = useState(initialDocuments);
   const [photos, setPhotos] = useState(initialPhotos);
   const [activeTarget, setActiveTarget] = useState(null);
   const [notice, setNotice] = useState(null);
   const [submitting, setSubmitting] = useState(false);

   const fileInputRef = useRef(null);

   const openPicker = (target) => {
      setActiveTarget(target);
      setNotice(null);
      if (fileInputRef.current) {
         fileInputRef.current.multiple = target.type === "photos";
         fileInputRef.current.click();
      }
   };

   const handleFileChange = (e) => {
      const selectedFiles = Array.from(e.target.files || []);
      e.target.value = "";
      if (!selectedFiles.length || !activeTarget) return;

      if (activeTarget.type === "doc") {
         const file = selectedFiles[0];
         setDocs((prev) =>
            prev.map((item) =>
               item.id === activeTarget.id
                  ? {
                       ...item,
                       status: "Uploaded",
                       tone: "emerald",
                       actionLabel: "Replace",
                       fileName: file.name,
                    }
                  : item
            )
         );
         setNotice(`Uploaded ${file.name}.`);
      } else if (activeTarget.type === "photos") {
         const names = selectedFiles.map((f) => f.name);
         setPhotos((prev) => {
            const nextFiles = [...prev.files, ...names];
            return {
               ...prev,
               count: nextFiles.length,
               files: nextFiles,
            };
         });
         setNotice(`Added ${names.length} property photo(s).`);
      }

      setActiveTarget(null);
   };

   const handleSubmit = async () => {
      setSubmitting(true);
      setNotice(null);
      try {
         if (onSubmitForVerification) {
            await onSubmitForVerification({ documents: docs, photos });
         }
      } catch (err) {
         setNotice(err?.message || "Unable to submit documents for verification.");
      } finally {
         setSubmitting(false);
      }
   };

   return (
      <div className="mt-5 space-y-3">
         <div>
            <h2 className="text-[22px] font-bold tracking-tight text-[#0f172a]">
               Upload your documents
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#64748b]">
               The Halt team checks every document before your listing goes live. Most reviews finish
               within 24 hours.
            </p>
         </div>

         {notice && (
            <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800">
               {notice}
            </div>
         )}

         <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="sr-only"
         />

         <div className="space-y-2.5 pt-1">
            {docs.map((doc) => {
               const isRequired = doc.status === "Required";
               return (
                  <div
                     key={doc.id}
                     className="flex items-center justify-between gap-3 rounded-xl border border-[#e5e9f0] bg-white px-3.5 py-3 shadow-2xs"
                  >
                     <div className="flex min-w-0 items-center gap-3">
                        <DocIcon />
                        <div className="min-w-0">
                           <div className="text-xs font-bold text-[#0f172a]">{doc.title}</div>
                           <div className="mt-0.5 truncate text-[11px] text-[#64748b]">
                              {doc.fileName ? `${doc.fileName} · ${doc.subtitle}` : doc.subtitle}
                           </div>
                        </div>
                     </div>

                     <div className="flex shrink-0 flex-col items-end gap-1">
                        <span
                           className={
                              isRequired
                                 ? "inline-flex items-center rounded-md bg-[#fef3c7] px-2 py-0.5 text-[10px] font-semibold text-[#b45309]"
                                 : "inline-flex items-center rounded-md bg-[#dcfce7] px-2 py-0.5 text-[10px] font-semibold text-[#15803d]"
                           }
                        >
                           {doc.status}
                        </span>
                        <button
                           type="button"
                           onClick={() => openPicker({ type: "doc", id: doc.id })}
                           className="cursor-pointer text-[11px] font-semibold text-[#1e3a8a] underline underline-offset-2 hover:text-[#0f172a]"
                        >
                           {doc.actionLabel}
                        </button>
                     </div>
                  </div>
               );
            })}

            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#e5e9f0] bg-white px-3.5 py-3 shadow-2xs">
               <div className="flex min-w-0 items-center gap-3">
                  <DocIcon />
                  <div className="min-w-0">
                     <div className="text-xs font-bold text-[#0f172a]">{photos.title}</div>
                     <div className="mt-0.5 text-[11px] text-[#64748b]">{photos.subtitle}</div>
                  </div>
               </div>

               <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="inline-flex items-center rounded-md bg-[#f1f5f9] px-2 py-0.5 text-[10px] font-semibold text-[#475569] tabular-nums">
                     {photos.count} of {photos.requiredCount}
                  </span>
                  <button
                     type="button"
                     onClick={() => openPicker({ type: "photos" })}
                     className="cursor-pointer text-[11px] font-semibold text-[#1e3a8a] underline underline-offset-2 hover:text-[#0f172a]"
                  >
                     Add more
                  </button>
               </div>
            </div>
         </div>

         <div className="rounded-lg border border-[#dbeafe] bg-[#eff6ff] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#1e3a8a]">
            Accepted: PDF, JPG or PNG up to 10 MB. Make sure every page is sharp and the name
            matches your ID. Blurry files are sent back for changes.
         </div>

         <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <button
               type="button"
               onClick={() => onSaveAndExit?.({ documents: docs, photos })}
               className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[#d6dce5] bg-white px-4 text-xs font-semibold text-[#1e293b] shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
            >
               Save and exit
            </button>

            <button
               type="button"
               disabled={submitting}
               onClick={handleSubmit}
               className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-[#f48a20] px-4 text-xs font-bold text-[#141414] shadow-2xs transition-colors hover:bg-[#e57d14] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#081c42]"
            >
               {submitting ? "Submitting..." : "Submit for verification"}
            </button>
         </div>
      </div>
   );
}