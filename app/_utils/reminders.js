export function localDate(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

function dayNumber(date) {
  return Date.parse(date) / 86400000;
}

function calendarDate(day) {
  return new Date(day * 86400000);
}

function matchesDate(reminder, day, start) {
  const date = calendarDate(day);
  const first = calendarDate(start);
  const elapsed = day - start;
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  switch (reminder.repeat) {
    case "Never":
      return elapsed === 0;

    case "Daily":
      return true;

    case "Weekly":
      return reminder.weekdays?.includes(weekdays[date.getUTCDay()]);

    case "Monthly":
      return date.getUTCDate() === reminder.dayOfMonth;

    case "Custom": {
      const interval = reminder.repeatEvery;

      if (reminder.repeatUnit === "Days") {
        return elapsed % interval === 0;
      }

      if (reminder.repeatUnit === "Weeks") {
        return elapsed % (7 * interval) === 0;
      }

      if (reminder.repeatUnit === "Months") {
        const months =
          12 * (date.getUTCFullYear() - first.getUTCFullYear()) +
          date.getUTCMonth() -
          first.getUTCMonth();

        return (
          months % interval === 0 &&
          date.getUTCDate() === first.getUTCDate()
        );
      }

      return false;
    }

    default:
      return false;
  }
}

function dateTimes(reminder, times, today) {
  const start = dayNumber(reminder.startDate);

  if (!Number.isInteger(start) || today < start) return [];

  const limit =
    reminder.ends === "After" ? reminder.occurrences : Infinity;

  if (reminder.repeat === "Custom" && reminder.repeatUnit === "Hours") {
    const step = reminder.repeatEvery * 60;

    if (!Number.isSafeInteger(step) || step < 60) return [];

    const midnight = (today - start) * 1440;
    const minutes = new Set();
    const intervals = new Set();

    let earlier = 0;

    for (const time of times) {
      const [hour, minute] = time.split(":").map(Number);
      const first = hour * 60 + minute;

      if (intervals.has(first % step)) continue;

      intervals.add(first % step);

      const count = Math.max(0, Math.ceil((midnight - first) / step));

      earlier += count;

      for (
        let value = first + count * step - midnight;
        value < 1440;
        value += step
      ) {
        minutes.add(value);
      }
    }

    return [...minutes]
      .sort((a, b) => a - b)
      .slice(0, Math.max(0, limit - earlier))
      .map(
        (value) =>
          String(Math.floor(value / 60)).padStart(2, "0") +
          ":" +
          String(value % 60).padStart(2, "0")
      );
  }

  if (!matchesDate(reminder, today, start)) return [];

  let remaining = limit;

  if (Number.isFinite(limit)) {
    for (let day = start; day < today && remaining > 0; day++) {
      if (matchesDate(reminder, day, start)) {
        remaining -= times.length;
      }
    }
  }

  return times.slice(0, Math.max(0, remaining));
}

function loggedPeriods(logs, today) {
  const periods = [];

  for (const log of logs) {
    const day = dayNumber(log.date);

    if (!Number.isInteger(day) || day > today) continue;

    const previous = periods.at(-1);

    if (log.isOnPeriod === false) {
      if (previous && previous.end == null && previous.stopped == null) {
        previous.stopped = day;
      }

      continue;
    }

    if (log.periodStart) {
      periods.push({ start: day });
    }

    if (log.periodEnd) {
      let period = periods.at(-1);

      if (!period || period.end || period.stopped) {
        period = {};
        periods.push(period);
      }

      period.end = day;
    }
  }

  return periods;
}

function cycleTimes(reminder, times, periods, today) {
  const start = dayNumber(reminder.startDate);

  if (!Number.isInteger(start) || today < start) return [];

  let remaining =
    reminder.ends === "After" ? reminder.occurrences : Infinity;

  for (const [index, period] of periods.entries()) {
    const next = periods[index + 1]?.start ?? Infinity;
    const dates = [];

    for (const day of reminder.daysDuring || []) {
      const date = period.start + day - 1;

      if (
        date < (period.stopped ?? Infinity) &&
        date <= (period.end ?? Infinity)
      ) {
        dates.push(date);
      }
    }

    for (const day of reminder.daysAfter || []) {
      if (period.end != null) {
        dates.push(period.end + day);
      }
    }

    const eligible = dates.filter(
      (date) => date >= start && date < next
    );

    if (!eligible.length) continue;

    remaining -=
      eligible.filter((date) => date < today).length * times.length;

    if (eligible.includes(today)) {
      return times.slice(0, Math.max(0, remaining));
    }

    if (reminder.repeat === "Never" || remaining <= 0) break;
  }

  return [];
}

export function todaysReminders(medications, preferences, logs, date) {
  const today = dayNumber(date);

  const periods = loggedPeriods(
    [...logs].sort((a, b) => a.date.localeCompare(b.date)),
    today
  );

  const current = periods.at(-1);
  const items = [];

  const validTime = (time) =>
    typeof time === "string" &&
    /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(time);

  if (
    preferences?.enabled &&
    preferences.dailyPeriodReminder &&
    validTime(preferences.notificationTime) &&
    current?.start != null &&
    !current.stopped &&
    (!current.end || current.end === today)
  ) {
    items.push({
      label: `Period day ${today - current.start + 1}`,
      time: preferences.notificationTime,
    });
  }

  for (const reminder of medications) {
    if (!reminder.enabled || typeof reminder.medication !== "string") {
      continue;
    }

    if (reminder.ends === "On Date" && date > reminder.endDate) {
      continue;
    }

    if (!Array.isArray(reminder.notificationTimes)) continue;

    const times = [
      ...new Set(reminder.notificationTimes.filter(validTime)),
    ].sort();

    const cycle = reminder.schedule === "Menstrual Cycle";

    const scheduled = cycle
      ? cycleTimes(reminder, times, periods, today)
      : dateTimes(reminder, times, today);

    for (const time of scheduled) {
      items.push({
        label: reminder.medication,
        time,
        firstDay: current?.start === today,
      });
    }
  }

  return items.sort((a, b) => a.time.localeCompare(b.time));
}