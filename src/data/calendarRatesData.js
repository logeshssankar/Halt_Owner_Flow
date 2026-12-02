export const ROOM_TYPES = [
   { id: "deluxe", label: "Deluxe room", baseRate: 3200, weekendUpliftPercent: 15 },
   { id: "standard", label: "Standard room", baseRate: 2200, weekendUpliftPercent: 10 },
   { id: "suite", label: "Suite", baseRate: 7400, weekendUpliftPercent: 15 },
   { id: "heritage", label: "Heritage room", baseRate: 5500, weekendUpliftPercent: 15 },
];

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const INITIAL_RATE_RULES = {
   baseRate: "₹3,200",
   weekendUplift: "+15%",
   minimumStay: "2 nights on weekends",
};

export const INITIAL_EVENT_NOTICE = {
   title: "Tiruvannamalai Deepam · 3 to 5 Dec",
   description:
      "Event surge of 40% is applied automatically. Platform ceiling: never above 1.5 times your base rate.",
};

export const INITIAL_DECEMBER_DAYS = [
   { day: null },
   { day: 1, left: 1, rate: 3200, state: "standard", weekday: "Tue" },
   { day: 2, left: 0, rate: 3200, state: "standard", weekday: "Wed" },
   { day: 3, left: 3, rate: 4480, state: "surge", weekday: "Thu" },
   { day: 4, left: 4, rate: 4480, state: "surge", weekday: "Fri" },
   { day: 5, left: 2, rate: 4480, state: "surge", weekday: "Sat" },
   { day: 6, left: 1, rate: 3680, state: "standard", weekday: "Sun" },
   { day: 7, left: 2, rate: 3200, state: "standard", weekday: "Mon" },
   { day: 8, left: 1, rate: 3200, state: "standard", weekday: "Tue" },
   { day: 9, left: null, rate: null, state: "blocked", weekday: "Wed" },
   { day: 10, left: null, rate: null, state: "blocked", weekday: "Thu" },
   { day: 11, left: 4, rate: 3680, state: "standard", weekday: "Fri" },
   { day: 12, left: 2, rate: 3680, state: "standard", weekday: "Sat" },
   { day: 13, left: 1, rate: 3680, state: "standard", weekday: "Sun" },
   { day: 14, left: 2, rate: 3200, state: "standard", weekday: "Mon" },
   { day: 15, left: 1, rate: 3200, state: "standard", weekday: "Tue" },
   { day: 16, left: 0, rate: 3200, state: "standard", weekday: "Wed" },
   { day: 17, left: 3, rate: 3200, state: "standard", weekday: "Thu" },
   { day: 18, left: 4, rate: 3680, state: "standard", weekday: "Fri" },
   { day: 19, left: 2, rate: 3680, state: "standard", weekday: "Sat" },
   { day: 20, left: 1, rate: 3680, state: "standard", weekday: "Sun" },
   { day: 21, left: 2, rate: 3200, state: "standard", weekday: "Mon" },
   { day: 22, left: 1, rate: 3200, state: "standard", weekday: "Tue" },
   { day: 23, left: 0, rate: 3200, state: "standard", weekday: "Wed" },
   { day: 24, left: 3, rate: 3200, state: "standard", weekday: "Thu" },
   { day: 25, left: 4, rate: 3680, state: "standard", weekday: "Fri" },
   { day: 26, left: 2, rate: 3680, state: "standard", weekday: "Sat" },
   { day: 27, left: 1, rate: 3680, state: "standard", weekday: "Sun" },
   { day: 28, left: 2, rate: 3200, state: "standard", weekday: "Mon" },
   { day: 29, left: 1, rate: 3200, state: "standard", weekday: "Tue" },
   { day: 30, left: 0, rate: 3200, state: "standard", weekday: "Wed" },
   { day: 31, left: 3, rate: 3200, state: "standard", weekday: "Thu" },
   { day: null },
   { day: null },
   { day: null },
];