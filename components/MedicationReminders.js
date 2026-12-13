"use client";

import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";
import { db } from "@/app/_utils/firebase";
import MedicationForm from "./MedicationForm";

export default function MedicationReminders({ userId }) {
  const [reminders, setReminders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editReminder, setEditReminder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const remindersRef = collection(
      db,
      "users",
      userId,
      "medicationReminders"
    );

    const unsubscribe = onSnapshot(
      remindersRef,
      (snapshot) => {
        const reminders = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        }));

        setReminders(reminders);
        setLoading(false);
      },
      () => {
        setMessage("Unable to load medication reminders.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [userId]);

  function closeForm() {
    setShowForm(false);
    setEditReminder(null);
  }

  async function saveReminder(reminderData) {
    setMessage("");

    if (editReminder) {
      const reminderRef = doc(
        db,
        "users",
        userId,
        "medicationReminders",
        editReminder.id
      );

      await updateDoc(reminderRef, reminderData);
      setMessage("Medication reminder updated.");
    } else {
      const remindersRef = collection(
        db,
        "users",
        userId,
        "medicationReminders"
      );

      await addDoc(remindersRef, reminderData);
      setMessage("Medication reminder saved.");
    }

    closeForm();
  }

  async function toggleReminder(reminder) {
    if (updating) return;

    setUpdating(true);
    setMessage("");

    try {
      const reminderRef = doc(
        db,
        "users",
        userId,
        "medicationReminders",
        reminder.id
      );

      await updateDoc(reminderRef, {
        enabled: !reminder.enabled,
      });
    } catch {
      setMessage("Unable to update reminder.");
    } finally {
      setUpdating(false);
    }
  }

  async function deleteReminder(reminder) {
    if (updating) return;

    const confirmDelete = window.confirm(
      `Delete the reminder for ${reminder.medication}?`
    );

    if (!confirmDelete) return;

    setUpdating(true);
    setMessage("");

    try {
      const reminderRef = doc(
        db,
        "users",
        userId,
        "medicationReminders",
        reminder.id
      );

      await deleteDoc(reminderRef);
      setMessage("Medication reminder deleted.");
    } catch {
      setMessage("Unable to delete reminder.");
    } finally {
      setUpdating(false);
    }
  }

  function displayTime(time) {
    const [hours, minutes] = time.split(":");
    const hour = Number(hours);
    const period = hour >= 12 ? "PM" : "AM";

    return `${hour % 12 || 12}:${minutes} ${period}`;
  }

  function displayRepeat(reminder) {
    if (reminder.repeat === "Weekly") {
      return reminder.weekdays.join(", ");
    }

    if (reminder.repeat === "Monthly") {
      return `Monthly on day ${reminder.dayOfMonth}`;
    }

    if (reminder.repeat === "Custom") {
      const unit = reminder.repeatUnit.toLowerCase();

      return `Every ${reminder.repeatEvery} ${
        reminder.repeatEvery === 1 ? unit.slice(0, -1) : unit
      }`;
    }

    return reminder.repeat === "Never"
      ? "Once"
      : reminder.repeat;
  }

  if (loading) {
    return <p className="mt-4">Loading reminders...</p>;
  }

  return (
    <div className="mt-5 space-y-4 border-t border-[#FFB3C6] pt-5">
      {!showForm && (
        <button
          type="button"
          disabled={updating}
          onClick={() => {
            setShowForm(true);
            setEditReminder(null);
            setMessage("");
          }}
          className="w-full cursor-pointer rounded-xl bg-[#530066] py-3 font-semibold text-white hover:bg-[#2A0033]"
        >
          + Add Reminder
        </button>
      )}

      {showForm && (
        <MedicationForm
          key={editReminder?.id || "new"}
          reminder={editReminder || {}}
          onSave={saveReminder}
          onCancel={closeForm}
        />
      )}

      {message && (
        <p role="status" className="text-center text-sm font-semibold">
          {message}
        </p>
      )}

      {!showForm && reminders.map((reminder) => (
        <div
          key={reminder.id}
          className="rounded-xl border border-[#FFB3C6] bg-white p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="wrap-break-word font-bold text-[#2A0033]">
                {reminder.medication}
              </h3>

              <p className="mt-1 text-sm text-[#530066]">
                {reminder.notificationTimes.map(displayTime).join(", ")}
              </p>

              <p className="mt-1 text-sm text-[#9A4C95]">
                {displayRepeat(reminder)}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-label={`Enable ${reminder.medication} reminder`}
              aria-checked={reminder.enabled}
              disabled={updating}
              onClick={() => toggleReminder(reminder)}
              className={`flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors ${
                reminder.enabled
                  ? "bg-[#9A4C95]"
                  : "bg-[#FFB3C6]"
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  reminder.enabled ? "translate-x-7" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <details className="group/details mt-3">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-[#530066]">
              Details
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rotate-45 border-r-2 border-b-2 transition-transform duration-200 group-open/details:rotate-225"
              />
            </summary>

            <div className="mt-3 space-y-2 border-t border-[#FFB3C6] pt-3 text-sm text-[#530066]">
              <p>Schedule: {reminder.schedule}</p>

              {reminder.schedule === "Specific Date" && (
                <p>Start Date: {reminder.startDate}</p>
              )}

              {reminder.schedule === "Menstrual Cycle" && (
                <>
                  {reminder.daysBefore.length > 0 && (
                    <p>Days Before: {reminder.daysBefore.join(", ")}</p>
                  )}

                  {reminder.daysDuring.length > 0 && (
                    <p>Days During: {reminder.daysDuring.join(", ")}</p>
                  )}

                  {reminder.daysAfter.length > 0 && (
                    <p>Days After: {reminder.daysAfter.join(", ")}</p>
                  )}
                </>
              )}

              {reminder.repeat !== "Never" && (
                <>
                  {reminder.ends === "Never" && (
                    <p>Ends: Never</p>
                  )}

                  {reminder.ends === "On Date" && (
                    <p>End Date: {reminder.endDate}</p>
                  )}

                  {reminder.ends === "After" && (
                    <p>Occurrences: {reminder.occurrences}</p>
                  )}
                </>
              )}

              {reminder.notes && (
                <p className="wrap-break-word">Notes: {reminder.notes}</p>
              )}

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => {
                    setEditReminder(reminder);
                    setShowForm(true);
                    setMessage("");
                  }}
                  className="flex-1 cursor-pointer rounded-xl bg-[#530066] py-2 font-semibold text-white hover:bg-[#2A0033]"
                >
                  Edit
                </button>

                <button
                  type="button"
                  disabled={updating}
                  onClick={() => deleteReminder(reminder)}
                  className="flex-1 cursor-pointer rounded-xl border border-[#530066] py-2 font-semibold text-[#530066] hover:bg-[#FFB3C6]"
                >
                  Delete
                </button>
              </div>
            </div>
          </details>
        </div>
      ))}
    </div>
  );
}