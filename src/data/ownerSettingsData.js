export const INITIAL_OWNER_SETTINGS = {
   propertyProfile: {
      propertyName: "Arunachala View Inn",
      town: "Tiruvannamalai",
      guestPhone: "+91 98••• ••210",
      checkInCheckOut: "12:00 · 11:00",
      gstNumber: "33AAAPL••••Q1Z5",
      ownerName: "Rahul Menon",
      lockNote:
         "GST number and owner name are locked. Changing them needs a new document, which the Halt admin team verifies again.",
   },
   notifications: [
      {
         id: "whatsapp-alerts",
         label: "WhatsApp booking alerts",
         description: "New request, cancellation and payout",
         enabled: true,
      },
      {
         id: "email-summary",
         label: "Email summary",
         description: "Daily at 08:00",
         enabled: true,
      },
      {
         id: "sms-urgent",
         label: "SMS for urgent changes",
         description: "Event price cap and room blocks",
         enabled: false,
      },
   ],
   security: {
      passwordMeta: "Last changed 2 Dec 2026",
      twoStepEnabled: true,
      twoStepMeta: "Code by SMS on a new device",
      activeSessionsMeta: "2 devices · this laptop and Rahul phone",
      staffLoginsMeta: "Priya N., Karthik S. · front desk",
   },
   verification: {
      subtitle: "All documents are checked by the Halt admin team",
      items: [
         {
            id: "biz-reg",
            title: "Business registration or GST",
            meta: "Verified 2 Dec 2026",
            status: "Verified",
            tone: "emerald",
         },
         {
            id: "owner-id",
            title: "Owner ID proof",
            meta: "Verified 2 Dec 2026",
            status: "Verified",
            tone: "emerald",
         },
         {
            id: "trade-licence",
            title: "Property or trade licence",
            meta: "Valid to 31 Mar 2028",
            status: "Verified",
            tone: "emerald",
         },
         {
            id: "fire-safety",
            title: "Fire safety certificate",
            meta: "Expires 12 Mar 2027 · 100 days left",
            status: "Renew soon",
            tone: "amber",
         },
         {
            id: "bank-proof",
            title: "Bank account proof",
            meta: "Verified 2 Dec 2026",
            status: "Verified",
            tone: "emerald",
         },
      ],
      renewalNote:
         "Renewing a document re-opens review. Your listing stays live while a renewal is checked, until the old expiry date.",
   },
   payoutBankAccount: {
      bankName: "HDFC Bank",
      accountMeta: "Account ending 4417 · name matches owner",
      status: "Verified",
      warningNote:
         "Changing the bank account pauses payouts until the admin team verifies the new proof, usually within 24 hours.",
   },
};