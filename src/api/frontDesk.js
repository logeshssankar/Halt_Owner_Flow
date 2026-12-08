const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export function isBackendConfigured() {
   return Boolean(API_BASE);
}

function buildQuery(paramsObj = {}) {
   const params = new URLSearchParams();
   Object.entries(paramsObj).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== "") {
         params.set(key, String(value).trim());
      }
   });
   const qs = params.toString();
   return qs ? `?${qs}` : "";
}

async function request(path, options = {}) {
   if (!API_BASE) {
      throw new Error("Backend API URL is not configured.");
   }

   const res = await fetch(`${API_BASE}${path}`, {
      headers: {
         "Content-Type": "application/json",
         ...(options.headers || {}),
      },
      ...options,
   });

   if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(text || `Request failed (${res.status})`);
   }

   return res.status === 204 ? null : res.json();
}



export function fetchOwnerProperties(signal) {
   return request("/owner/properties", { signal });
}

export function fetchOwnerDashboard({ propertyId, query = "", signal }) {
   const qs = buildQuery({ propertyId, q: query });
   return request(`/owner/dashboard${qs}`, { signal });
}

export function downloadOwnerReport({ propertyId, month = "2026-11", signal }) {
   const qs = buildQuery({ propertyId, month });
   return request(`/owner/reports/export${qs}`, { signal });
}


export function fetchRateCalendar({ listingId, roomTypeId = "deluxe", month = "2026-12", signal }) {
   const qs = buildQuery({ roomTypeId, month });
   return request(`/listings/${encodeURIComponent(listingId)}/rates-calendar${qs}`, {
      signal,
   });
}

export function updateRateRules(listingId, payload) {
   return request(`/listings/${encodeURIComponent(listingId)}/rates`, {
      method: "PUT",
      body: JSON.stringify(payload),
   });
}

export function updateCalendarDates(listingId, payload) {
   return request(`/listings/${encodeURIComponent(listingId)}/dates`, {
      method: "POST",
      body: JSON.stringify(payload),
   });
}


export function fetchOwnerBookings({
   propertyId,
   source = "All",
   payout = "All",
   query = "",
   signal,
}) {
   const qs = buildQuery({ propertyId, source, payout, q: query });
   return request(`/bookings${qs}`, { signal });
}

export function exportOwnerBookingsCsv({
   propertyId,
   source = "All",
   payout = "All",
   query = "",
   signal,
}) {
   const qs = buildQuery({ propertyId, source, payout, q: query, format: "csv" });
   return request(`/bookings/export${qs}`, { signal });
}


export function fetchChannels({ propertyId, query = "", signal }) {
   const qs = buildQuery({ propertyId, q: query });
   return request(`/owner/channels${qs}`, { signal });
}

export function triggerChannelAction(channelId, action, payload = {}) {
   return request(
      `/owner/channels/${encodeURIComponent(channelId)}/${encodeURIComponent(action)}`,
      {
         method: "POST",
         body: JSON.stringify(payload),
      }
   );
}

export function updateRoomMappings(listingId, mappings) {
   return request(`/listings/${encodeURIComponent(listingId)}/channel-mappings`, {
      method: "PUT",
      body: JSON.stringify({ mappings }),
   });
}

export function syncChannelsNow({ propertyId }) {
   return request("/owner/channels/sync", {
      method: "POST",
      body: JSON.stringify({ propertyId }),
   });
}

export function fetchPayouts({ propertyId, query = "", signal }) {
   const qs = buildQuery({ propertyId, q: query });
   return request(`/payouts${qs}`, { signal });
}

export function fetchPayoutStatement(payoutId, signal) {
   return request(`/payouts/${encodeURIComponent(payoutId)}/statement`, { signal });
}

export function fetchBankDetails({ propertyId, signal }) {
   const qs = buildQuery({ propertyId });
   return request(`/payouts/bank-details${qs}`, { signal });
}


export function fetchRoomTypes({ propertyId, query = "", signal }) {
   const qs = buildQuery({ propertyId, q: query });
   return request(`/listings${qs}`, { signal });
}

export function createRoomType({ propertyId, payload }) {
   return request("/listings", {
      method: "POST",
      body: JSON.stringify({ propertyId, ...payload }),
   });
}

export function fetchStaff({ propertyId, query = "", signal }) {
   const qs = buildQuery({ propertyId, q: query });
   return request(`/staff${qs}`, { signal });
}

export function inviteStaffMember({ propertyId, payload }) {
   return request("/staff/invite", {
      method: "POST",
      body: JSON.stringify({ propertyId, ...payload }),
   });
}



export function fetchOwnerSettings({ propertyId, signal }) {
   const qs = buildQuery({ propertyId });
   return request(`/owner/settings${qs}`, { signal });
}

export function updateOwnerSettings({ propertyId, payload }) {
   return request("/owner/settings", {
      method: "PUT",
      body: JSON.stringify({ propertyId, ...payload }),
   });
}



export function isAuthBackendConfigured() {
   return Boolean(API_BASE);
}

async function authRequest(path, options = {}) {
   if (!API_BASE) {
      throw new Error("Backend API URL is not configured.");
   }

   const res = await fetch(`${API_BASE}${path}`, {
      headers: {
         "Content-Type": "application/json",
         ...(options.headers || {}),
      },
      ...options,
   });

   if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(text || `Authentication failed (${res.status})`);
   }

   return res.status === 204 ? null : res.json();
}

export function loginUser(payload) {
   return authRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
   });
}

export function requestPasswordReset(payload) {
   return authRequest("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload),
   });
}



export function registerOwnerAccount(payload) {
   return request("/owner/onboarding/account", {
      method: "POST",
      body: JSON.stringify(payload),
   });
}

export function submitOnboardingDocuments(payload) {
   return request("/owner/onboarding/documents", {
      method: "POST",
      body: JSON.stringify(payload),
   });
}

export function fetchVerificationStatus({ propertyId, signal }) {
   const qs = buildQuery({ propertyId });
   return request(`/owner/onboarding/review-status${qs}`, { signal });
}

export function reuploadVerificationDocument({ propertyId, documentId, fileName }) {
   return request(`/owner/onboarding/documents/${encodeURIComponent(documentId)}/reupload`, {
      method: "POST",
      body: JSON.stringify({ propertyId, fileName }),
   });
}

export function submitSupportTicket(payload) {
   return request("/owner/support", {
      method: "POST",
      body: JSON.stringify(payload),
   });
}