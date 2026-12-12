"use client";

import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/app/_utils/firebase";

export default function ReminderCard({ userId }) {
  const [enabled, setEnabled] = useState(false);
  const [daysBefore, setDaysBefore] = useState([]);
  const [notificationTime, setNotificationTime] = useState("09:00");
  const [dailyPeriodReminder, setDailyPeriodReminder] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!userId) return;

    let active = true;

    async function loadReminders() {
      try {
        const reminderRef = doc(
          db,
          "users",
          userId,
          "settings",
          "periodReminders"
        );

        const snapshot = await getDoc(reminderRef);

        if (!active) return;

        if (snapshot.exists()) {
          const data = snapshot.data();

          setEnabled(data.enabled);
          setDaysBefore(data.daysBefore);
          setNotificationTime(data.notificationTime);
          setDailyPeriodReminder(data.dailyPeriodReminder);
        }
      } catch {
        if (active) {
          setLoadError(true);
          setMessage("Unable to load reminders. Please refresh the page.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadReminders();

    return () => {
      active = false;
    };
  }, [userId]);

  function selectDay(day) {
    if (daysBefore.includes(day)) {
      setDaysBefore(daysBefore.filter((value) => value !== day));
    } else {
      setDaysBefore([...daysBefore, day]);
    }

    setMessage("");
  }

  async function saveReminders(event) {
    event.preventDefault();

    if (!userId || saving || loadError) return;

    if (enabled && daysBefore.length === 0 && !dailyPeriodReminder) {
      setMessage("Select at least one reminder option.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const reminderRef = doc(
        db,
        "users",
        userId,
        "settings",
        "periodReminders"
      );

      await setDoc(reminderRef, {
        enabled,
        daysBefore,
        notificationTime,
        dailyPeriodReminder,
      });

      setMessage("Reminder settings saved.");
    } catch {
      setMessage("Unable to save reminders. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="mt-4">Loading reminders...</p>;
  }

  if (loadError) {
    return (
      <p className="mt-4" role="alert">
        {message}
      </p>
    );
  }

  return (
    <form
      onSubmit={saveReminders}
      className="mt-5 space-y-5 border-t border-[#FFB3C6] pt-5"
    >
      <fieldset disabled={saving} className="space-y-5">
        <label className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
          Enable Period Reminders

          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => {
              setEnabled(event.target.checked);
              setMessage("");
            }}
            className="h-5 w-5 cursor-pointer accent-[#9A4C95]"
          />
        </label>

        {enabled && (
          <>
            <div>
              <h3 className="mb-2 font-semibold">
                Upcoming Period
              </h3>

              <p className="mb-4 text-sm">
                Your selections are saved. Advance reminders require
                an expected period date.
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[7, 6, 5, 4, 3, 2, 1, 0].map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => selectDay(day)}
                    aria-pressed={daysBefore.includes(day)}
                    className={`cursor-pointer rounded-xl border border-[#FFB3C6] p-3 text-sm font-semibold transition-colors ${
                      daysBefore.includes(day)
                        ? "bg-[#530066] text-white"
                        : "bg-white text-[#530066] hover:bg-[#FFB3C6]"
                    }`}
                  >
                    {day === 0
                      ? "Expected Day"
                      : day === 1
                      ? "1 Day Before"
                      : `${day} Days Before`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="notificationTime"
                className="mb-2 block font-semibold"
              >
                Notification Time
              </label>

              <input
                id="notificationTime"
                type="time"
                value={notificationTime}
                onChange={(event) => {
                  setNotificationTime(event.target.value);
                  setMessage("");
                }}
                required
                className="w-full rounded-xl border border-[#9A4C95] bg-white p-3 text-[#2A0033]"
              />
            </div>

            <div>
              <label className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
                Daily Period Reminder

                <input
                  type="checkbox"
                  checked={dailyPeriodReminder}
                  onChange={(event) => {
                    setDailyPeriodReminder(event.target.checked);
                    setMessage("");
                  }}
                  className="h-5 w-5 cursor-pointer accent-[#9A4C95]"
                />
              </label>

              <p className="mt-2 text-sm">
                Show your period day in today’s reminders after
                logging the start date.
              </p>
            </div>
          </>
        )}
      </fieldset>

      <button
        type="submit"
        disabled={saving}
        className="w-full cursor-pointer rounded-xl bg-[#530066] py-3 font-semibold text-white hover:bg-[#2A0033] disabled:cursor-default"
      >
        {saving ? "Saving..." : "Save Reminders"}
      </button>

      {message && (
        <p role="status" className="text-center text-sm font-semibold">
          {message}
        </p>
      )}
    </form>
  );
}