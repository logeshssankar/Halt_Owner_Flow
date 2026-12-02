export const INITIAL_CHANNELS_KPI = {
   connectedChannels: {
      label: "CONNECTED CHANNELS",
      value: "4",
      subtext: "1 needs attention",
   },
   channelBookings: {
      label: "CHANNEL BOOKINGS",
      value: "47",
      subtext: "40% of this month",
   },
   lastSync: {
      label: "LAST SYNC",
      value: "2 min ago",
      subtext: "all rooms in step",
   },
   overbookings: {
      label: "OVERBOOKINGS",
      value: "0",
      subtext: "since you connected",
   },
};

export const INITIAL_CONNECTED_CHANNELS = [
   {
      id: "booking-com",
      code: "BK",
      name: "Booking.com",
      subtitle: "Connected · 14 rooms mapped",
      commission: "15%",
      status: "Connected",
      statusTone: "emerald",
      actionLabel: "Manage",
      badgeBg: "bg-slate-100 text-slate-500",
   },
   {
      id: "agoda",
      code: "AG",
      name: "Agoda",
      subtitle: "Connected · 14 rooms mapped",
      commission: "16%",
      status: "Connected",
      statusTone: "emerald",
      actionLabel: "Manage",
      badgeBg: "bg-slate-100 text-slate-500",
   },
   {
      id: "makemytrip",
      code: "MM",
      name: "MakeMyTrip",
      subtitle: "Rate sync delayed · retry at 16:00",
      commission: "16%",
      status: "Attention",
      statusTone: "amber",
      actionLabel: "Fix",
      badgeBg: "bg-amber-50 text-amber-700",
   },
   {
      id: "airbnb",
      code: "AB",
      name: "Airbnb",
      subtitle: "Not connected",
      commission: "3%",
      status: "Not linked",
      statusTone: "slate",
      actionLabel: "Connect",
      badgeBg: "bg-slate-100 text-slate-400",
   },
];

export const INITIAL_ROOM_MAPPINGS = [
   { id: "standard", haltRoom: "Standard (12)", channelRoom: "Standard Double" },
   { id: "deluxe", haltRoom: "Deluxe (10)", channelRoom: "Deluxe Room, Sea View" },
   { id: "suite", haltRoom: "Suite (5)", channelRoom: "Executive Suite" },
   { id: "heritage", haltRoom: "Heritage (4)", channelRoom: "Heritage Room" },
];

export const INITIAL_SYNC_RULES = [
   { id: "availability", label: "Availability", value: "Two-way, instant" },
   { id: "rates", label: "Rates", value: "Halt to channels" },
   { id: "event-surge", label: "Event surge", value: "Capped per channel" },
   { id: "overbooking-guard", label: "Overbooking guard", value: "On" },
];

export const INITIAL_RECENT_SYNC_ACTIVITY = [
   {
      id: "sync-1",
      time: "15:18",
      channel: "Booking.com",
      event: "Availability pushed, 14 rooms",
      result: "Done",
      tone: "emerald",
   },
   {
      id: "sync-2",
      time: "15:12",
      channel: "MakeMyTrip",
      event: "Rate update for 3 to 5 Dec",
      result: "Delayed",
      tone: "amber",
   },
   {
      id: "sync-3",
      time: "14:47",
      channel: "Agoda",
      event: "New booking AG-20931 imported",
      result: "Done",
      tone: "emerald",
   },
   {
      id: "sync-4",
      time: "14:02",
      channel: "Booking.com",
      event: "Room 204 closed for 26 to 27 Nov",
      result: "Done",
      tone: "emerald",
   },
   {
      id: "sync-5",
      time: "13:30",
      channel: "Halt",
      event: "Booking HT-0436 closed room on all channels",
      result: "Done",
      tone: "emerald",
   },
];