"use client";

import { useState } from "react";
import { localDate } from "@/app/_utils/reminders";

const inputStyle =
  "w-full rounded-xl border border-[#9A4C95] bg-white p-3 text-[#2A0033]";

const labelStyle = "mb-2 block font-semibold text-[#530066]";

const buttonStyle =
  "cursor-pointer rounded-xl bg-[#530066] px-5 py-3 font-semibold text-white hover:bg-[#2A0033]";

const weekdays = [
  "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"
];

const days = [1, 2, 3, 4, 5, 6, 7];

export default function MedicationForm({
  reminder = {},
  onSave,
  onCancel,
}) {
  const [medication, setMedication] = useState(reminder.medication || "");
  const [schedule, setSchedule] = useState(reminder.schedule || "Specific Date");
  const [startDate, setStartDate] = useState(reminder.startDate || "");

  const [notificationTimes, setNotificationTimes] = useState(
    reminder.notificationTimes || ["09:00"]
  );

  const [daysBefore, setDaysBefore] = useState(reminder.daysBefore || []);
  const [daysDuring, setDaysDuring] = useState(reminder.daysDuring || []);
  const [daysAfter, setDaysAfter] = useState(reminder.daysAfter || []);

  const [repeat, setRepeat] = useState(reminder.repeat || "Never");
  const [selectedWeekdays, setSelectedWeekdays] = useState(
    reminder.weekdays || []
  );

  const [dayOfMonth, setDayOfMonth] = useState(reminder.dayOfMonth || 1);
  const [repeatEvery, setRepeatEvery] = useState(reminder.repeatEvery || 1);
  const [repeatUnit, setRepeatUnit] = useState(reminder.repeatUnit || "Days");

  const [ends, setEnds] = useState(reminder.ends || "Never");
  const [endDate, setEndDate] = useState(reminder.endDate || "");
  const [occurrences, setOccurrences] = useState(reminder.occurrences || 1);

  const [notes, setNotes] = useState(reminder.notes || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function selectDay(day, selectedDays, setSelectedDays) {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((value) => value !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  }

  function changeTime(index, time) {
    const times = [...notificationTimes];
    times[index] = time;
    setNotificationTimes(times);
  }

  function removeTime(index) {
    setNotificationTimes(
      notificationTimes.filter((time, position) => position !== index)
    );
  }

  function displayDays(title, options, selectedDays, setSelectedDays) {
    return (
      <div>
        <p className={labelStyle}>{title}</p>

        <div className="grid grid-cols-7 gap-1">
          {options.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => selectDay(day, selectedDays, setSelectedDays)}
              aria-pressed={selectedDays.includes(day)}
              className={`cursor-pointer rounded-lg border border-[#FFB3C6] py-2 text-xs font-semibold sm:text-sm ${
                selectedDays.includes(day)
                  ? "bg-[#530066] text-white"
                  : "bg-white text-[#530066] hover:bg-[#FFB3C6]"
              }`}
            >
              {day}
            </button>
          ))}
        </div>
      </div>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!medication.trim()) {
      setError("Enter a medication name.");
      return;
    }

    if (
      schedule === "Menstrual Cycle" &&
      !daysBefore.length &&
      !daysDuring.length &&
      !daysAfter.length
    ) {
      setError("Select at least one cycle day.");
      return;
    }

    if (new Set(notificationTimes).size !== notificationTimes.length) {
      setError("Please select different notification times.");
      return;
    }

    if (repeat === "Weekly" && !selectedWeekdays.length) {
      setError("Select at least one weekday.");
      return;
    }

    if (
      schedule === "Specific Date" &&
      repeat !== "Never" &&
      ends === "On Date" &&
      endDate < startDate
    ) {
      setError("End date cannot be before the start date.");
      return;
    }

    const reminderData = {
      medication: medication.trim(),
      enabled: reminder.enabled ?? true,
      schedule,
      startDate:
        schedule === "Specific Date"
          ? startDate
          : reminder.schedule === schedule && reminder.startDate
            ? reminder.startDate
            : localDate(),
      notificationTimes: [...notificationTimes].sort(),
      daysBefore: schedule === "Menstrual Cycle" ? daysBefore : [],
      daysDuring: schedule === "Menstrual Cycle" ? daysDuring : [],
      daysAfter: schedule === "Menstrual Cycle" ? daysAfter : [],
      repeat,
      weekdays: repeat === "Weekly" ? selectedWeekdays : [],
      dayOfMonth: repeat === "Monthly" ? Number(dayOfMonth) : null,
      repeatEvery: repeat === "Custom" ? Number(repeatEvery) : null,
      repeatUnit: repeat === "Custom" ? repeatUnit : "",
      ends: repeat === "Never" ? "Never" : ends,
      endDate: repeat !== "Never" && ends === "On Date" ? endDate : "",
      occurrences:
        repeat !== "Never" && ends === "After"
          ? Number(occurrences)
          : null,
      notes: notes.trim(),
    };

    setSaving(true);

    try {
      await onSave(reminderData);
    } catch {
      setError("Unable to save reminder. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-5 border-t border-[#FFB3C6] pt-5"
    >
      <fieldset disabled={saving} className="space-y-5">
        <div>
          <label htmlFor="medication" className={labelStyle}>
            Medication Name
          </label>

          <input
            id="medication"
            type="text"
            value={medication}
            onChange={(event) => setMedication(event.target.value)}
            placeholder="Medication name and optional dosage"
            className={inputStyle}
            required
          />
        </div>

        <div>
          <label htmlFor="schedule" className={labelStyle}>
            Schedule
          </label>

          <select
            id="schedule"
            value={schedule}
            onChange={(event) => {
              setSchedule(event.target.value);
              setRepeat("Never");
              setEnds("Never");
            }}
            className={inputStyle}
          >
            <option>Specific Date</option>
            <option>Menstrual Cycle</option>
          </select>
        </div>

        {schedule === "Specific Date" ? (
          <div>
            <label htmlFor="startDate" className={labelStyle}>
              Start Date
            </label>

            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className={inputStyle}
              required
            />
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm">
              During and after use your Daily Log. Days before need an
              expected date and are saved only.
            </p>

            {displayDays("Days Before", days, daysBefore, setDaysBefore)}
            {displayDays("Days During", days, daysDuring, setDaysDuring)}
            {displayDays("Days After", days, daysAfter, setDaysAfter)}
          </div>
        )}

        <div>
          <p className={labelStyle}>Time</p>

          <div className="space-y-2">
            {notificationTimes.map((time, index) => (
              <div key={index} className="flex items-center gap-3">
                <input
                  type="time"
                  value={time}
                  aria-label={`Notification time ${index + 1}`}
                  onChange={(event) => changeTime(index, event.target.value)}
                  className={inputStyle}
                  required
                />

                {notificationTimes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTime(index)}
                    aria-label="Remove time"
                    className="cursor-pointer text-xl font-bold text-[#530066]"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setNotificationTimes([...notificationTimes, ""])}
            className="mt-2 cursor-pointer text-sm font-semibold text-[#530066] hover:underline"
          >
            + Add Time
          </button>
        </div>

        <div>
          <label htmlFor="repeat" className={labelStyle}>
            Repeat
          </label>

          <select
            id="repeat"
            value={repeat}
            onChange={(event) => setRepeat(event.target.value)}
            className={inputStyle}
          >
            <option value="Never">
              {schedule === "Menstrual Cycle" ? "One Cycle" : "Once"}
            </option>

            {schedule === "Specific Date" ? (
              <>
                <option>Daily</option>
                <option>Weekly</option>
                <option>Monthly</option>
                <option>Custom</option>
              </>
            ) : (
              <option>Every Cycle</option>
            )}
          </select>
        </div>

        {repeat === "Weekly" &&
          displayDays(
            "Repeat On",
            weekdays,
            selectedWeekdays,
            setSelectedWeekdays
          )}

        {repeat === "Monthly" && (
          <div>
            <label htmlFor="dayOfMonth" className={labelStyle}>
              Day of Month
            </label>

            <input
              id="dayOfMonth"
              type="number"
              min="1"
              max="31"
              value={dayOfMonth}
              onChange={(event) => setDayOfMonth(event.target.value)}
              className={inputStyle}
              required
            />
          </div>
        )}

        {repeat === "Custom" && (
          <div>
            <label htmlFor="repeatEvery" className={labelStyle}>
              Repeat Every
            </label>

            <div className="grid grid-cols-2 gap-3">
              <input
                id="repeatEvery"
                type="number"
                min="1"
                value={repeatEvery}
                onChange={(event) => setRepeatEvery(event.target.value)}
                className={inputStyle}
                required
              />

              <select
                value={repeatUnit}
                aria-label="Repeat unit"
                onChange={(event) => setRepeatUnit(event.target.value)}
                className={inputStyle}
              >
                <option>Hours</option>
                <option>Days</option>
                <option>Weeks</option>
                <option>Months</option>
              </select>
            </div>
          </div>
        )}

        {repeat !== "Never" && (
          <div>
            <label htmlFor="ends" className={labelStyle}>
              Ends
            </label>

            <select
              id="ends"
              value={ends}
              onChange={(event) => setEnds(event.target.value)}
              className={inputStyle}
            >
              <option>Never</option>
              <option value="On Date">On a Date</option>
              <option value="After">After Occurrences</option>
            </select>
          </div>
        )}

        {repeat !== "Never" && ends === "On Date" && (
          <div>
            <label htmlFor="endDate" className={labelStyle}>
              End Date
            </label>

            <input
              id="endDate"
              type="date"
              min={schedule === "Specific Date" ? startDate : undefined}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className={inputStyle}
              required
            />
          </div>
        )}

        {repeat !== "Never" && ends === "After" && (
          <div>
            <label htmlFor="occurrences" className={labelStyle}>
              Number of Occurrences
            </label>

            <input
              id="occurrences"
              type="number"
              min="1"
              value={occurrences}
              onChange={(event) => setOccurrences(event.target.value)}
              className={inputStyle}
              required
            />
          </div>
        )}

        <details className="group/options">
          <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-[#530066]">
            More Options

            <span
              aria-hidden="true"
              className="h-3 w-3 rotate-45 border-r-2 border-b-2 transition-transform duration-200 group-open/options:rotate-225"
            />
          </summary>

          <div className="mt-4">
            <label htmlFor="notes" className={labelStyle}>
              Notes (Optional)
            </label>

            <textarea
              id="notes"
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className={inputStyle}
            />
          </div>
        </details>

        {error && (
          <p role="alert" className="text-sm font-semibold text-[#530066]">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 cursor-pointer rounded-xl border border-[#530066] py-3 font-semibold text-[#530066]"
          >
            Cancel
          </button>

          <button
            type="submit"
            className={`${buttonStyle} flex-1`}
          >
            {saving ? "Saving..." : "Save Reminder"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}