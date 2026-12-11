const DAY_MS = 24 * 60 * 60 * 1000;

// Get today's date in IST.

function getTodayIST() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

// Validate calendar date.

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

// Calculate total booking days.

function getTotalDays(fromdate, todate) {
  if (!isValidDate(fromdate) || !isValidDate(todate)) {
    return 0;
  }

  return (Date.parse(todate) - Date.parse(fromdate)) / DAY_MS;
}

// Validate booking dates.

function validateDates(fromdate, todate) {
  const totaldays = getTotalDays(fromdate, todate);

  return (
    Number.isInteger(totaldays) && totaldays > 0 && fromdate >= getTodayIST()
  );
}

// Calculate available rooms.

function getAvailableCount(room, fromdate, todate) {
  const events = new Map();

  const addEvent = (date, change) => {
    events.set(date, (events.get(date) || 0) + change);
  };

  for (const booking of room.currentbooking || []) {
    if (booking.status === "cancelled" || booking.status === "expired") {
      continue;
    }

    if (
      !isValidDate(booking.fromdate) ||
      !isValidDate(booking.todate) ||
      booking.todate <= booking.fromdate
    ) {
      throw new Error("Invalid reservation data");
    }

    if (booking.fromdate < todate && booking.todate > fromdate) {
      const start = booking.fromdate > fromdate ? booking.fromdate : fromdate;

      const end = booking.todate < todate ? booking.todate : todate;

      addEvent(start, 1);

      addEvent(end, -1);
    }
  }

  let occupied = 0;

  let maximumOccupied = 0;

  const sortedEvents = [...events.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  );

  for (const [, change] of sortedEvents) {
    occupied += change;

    maximumOccupied = Math.max(maximumOccupied, occupied);
  }

  return Math.max(0, room.count - maximumOccupied);
}

// Calculate amount in paise.

function calculateAmount(rent, totaldays) {
  const amount = Math.round(Number(rent) * 100) * totaldays;

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("Invalid booking amount");
  }

  return amount;
}

module.exports = {
  getTodayIST,

  isValidDate,

  getTotalDays,

  validateDates,

  getAvailableCount,

  calculateAmount,
};
