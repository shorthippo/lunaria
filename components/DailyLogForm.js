
"use client";

import { useState, useEffect } from "react";
import { auth, db } from "../app/_utils/firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";

const moods = [
  { emoji: "😊", name: "Happy" },
  { emoji: "😌", name: "Calm" },
  { emoji: "😢", name: "Sad" },
  { emoji: "😠", name: "Irritated" },
  { emoji: "😴", name: "Tired" },
];

const symptomsList = [
  "Cramps",
  "Headache",
  "Bloating",
  "Acne",
  "Fatigue",
  "Back Pain",
  "Cravings",
  "Nausea",
  "Breast Tenderness",
  "Mood Swings",
];

const flowOptions = [
  "None",
  "Spotting",
  "Light",
  "Medium",
  "Heavy",
];

export default function DailyLogForm() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [date, setDate] = useState("");
  const [mood, setMood] = useState("");
  const [flow, setFlow] = useState("None");

  const [isOnPeriod, setIsOnPeriod] = useState(null);
  const [periodStart, setPeriodStart] = useState(false);
  const [periodEnd, setPeriodEnd] = useState(false);

  const [symptoms, setSymptoms] = useState([]);
  const [medication, setMedication] = useState("");
  const [notes, setNotes] = useState("");

  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingLog, setLoadingLog] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [existingLog, setExistingLog] = useState(false);


  useEffect(() => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(
      today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      today.getDate()
    ).padStart(2, "0");

    setDate(`${year}-${month}-${day}`);
  }, []);


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setAuthLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;

    setMood("");
    setFlow("None");
    setIsOnPeriod(null);
    setPeriodStart(false);
    setPeriodEnd(false);
    setSymptoms([]);
    setMedication("");
    setNotes("");
    setExistingLog(false);
    setMessage("");
    setLoadError(false);

    if (!user || !date) {
      setLoadingLog(false);
      return;
    }

    async function loadDailyLog() {
      setLoadingLog(true);

      try {
        const logRef = doc(
          db,
          "users",
          user.uid,
          "dailyLogs",
          date
        );

        const snapshot = await getDoc(logRef);

        if (!active) return;

        if (snapshot.exists()) {
          const data = snapshot.data();

          setMood(data.mood || "");
          setFlow(data.flow || "None");

          setIsOnPeriod(
            data.isOnPeriod ??
              (data.flow && data.flow !== "None"
                ? true
                : null)
          );

          setPeriodStart(data.periodStart === true);
          setPeriodEnd(data.periodEnd === true);

          setSymptoms(data.symptoms || []);
          setMedication(data.medication || "");
          setNotes(data.notes || "");
          setExistingLog(true);
        }
      } catch (error) {
        if (active) {
          console.error(
            "Error loading daily log:",
            error
          );

          setLoadError(true);

          setMessage(
            "Unable to load your daily log. Please refresh and try again."
          );
        }
      } finally {
        if (active) {
          setLoadingLog(false);
        }
      }
    }

    loadDailyLog();

    return () => {
      active = false;
    };
  }, [user, date]);

  function selectPeriod(value) {
    setIsOnPeriod(value);

    if (!value) {
      setPeriodStart(false);
      setPeriodEnd(false);
      setFlow("None");
    }
  }

  function selectFlow(value) {
    setFlow(value);

    if (
      value === "Light" ||
      value === "Medium" ||
      value === "Heavy"
    ) {
      setIsOnPeriod(true);
    }

    if (
      value === "Spotting" &&
      isOnPeriod === false
    ) {
      setIsOnPeriod(null);
    }
  }

  function toggleSymptom(symptom) {
    setSymptoms((previous) =>
      previous.includes(symptom)
        ? previous.filter(
            (item) => item !== symptom
          )
        : [...previous, symptom]
    );
  }

  // Save or update daily log
  async function handleSubmit(event) {
    event.preventDefault();

    if (
      authLoading ||
      loadingLog ||
      saving ||
      loadError
    ) {
      return;
    }

    if (
      !user ||
      auth.currentUser?.uid !== user.uid
    ) {
      setMessage(
        "Please sign in to save your daily log."
      );
      return;
    }

    if (!date) {
      setMessage("Please select a date.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const logRef = doc(
        db,
        "users",
        user.uid,
        "dailyLogs",
        date
      );

      const logData = {
        date,
        mood,
        flow,

        isOnPeriod,

        periodStart:
          isOnPeriod === true && periodStart,

        periodEnd:
          isOnPeriod === true && periodEnd,

        symptoms,
        medication: medication.trim(),
        notes: notes.trim(),

        updatedAt: serverTimestamp(),
      };

      if (!existingLog) {
        logData.createdAt = serverTimestamp();
      }

      await setDoc(logRef, logData, {
        merge: true,
      });

      if (auth.currentUser?.uid === user.uid) {
        setMessage(
          existingLog
            ? "Your daily log has been updated successfully! 💗"
            : "Your daily log has been saved successfully! 💗"
        );

        setExistingLog(true);
      }
    } catch (error) {
      console.error(
        "Error saving daily log:",
        error
      );

      setMessage(
        "Unable to save your daily log. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  if (authLoading) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center text-[#530066]">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
        <h2 className="mb-3 text-xl font-semibold text-[#530066]">
          Welcome to Lunaria 💗
        </h2>

        <p className="mb-4 text-[#9A4C95]">
          Please sign in to access your personal
          daily log.
        </p>

        <a
          href="/login"
          className="inline-block rounded-xl bg-[#530066] px-6 py-3 font-semibold text-white hover:bg-[#2A0033]"
        >
          Sign In
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <fieldset
        disabled={saving}
        className="space-y-6"
      >
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <label
            htmlFor="log-date"
            className="mb-3 block text-lg font-semibold text-[#530066]"
          >
            Log Date
          </label>

          <input
            id="log-date"
            type="date"
            value={date}
            onChange={(e) =>
              setDate(e.target.value)
            }
            required
            className="w-full rounded-xl border border-[#9A4C95] bg-[#FFEAF4] p-3 text-[#2A0033] focus:outline-none focus:ring-2 focus:ring-[#9A4C95]"
          />

          {loadingLog && (
            <p className="mt-3 text-sm text-[#9A4C95]">
              Loading your daily log...
            </p>
          )}

          {existingLog && !loadingLog && (
            <p className="mt-3 text-sm text-[#9A4C95]">
              You already have a log for this
              date. You can update it below.
            </p>
          )}
        </section>

        <fieldset
          disabled={loadingLog || loadError}
          className="space-y-6"
        >
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-2 text-lg font-semibold text-[#530066]">
              Period Tracking
            </h2>

            <p className="mb-4 text-sm text-[#9A4C95]">
              Are you on your period on this
              date?
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={
                  isOnPeriod === true
                }
                onClick={() =>
                  selectPeriod(true)
                }
                className={`cursor-pointer rounded-xl p-3 font-medium transition ${
                  isOnPeriod === true
                    ? "bg-[#530066] text-white"
                    : "bg-[#FFEAF4] text-[#530066] hover:bg-[#FFB3C6]"
                }`}
              >
                Yes
              </button>

              <button
                type="button"
                aria-pressed={
                  isOnPeriod === false
                }
                onClick={() =>
                  selectPeriod(false)
                }
                className={`cursor-pointer rounded-xl p-3 font-medium transition ${
                  isOnPeriod === false
                    ? "bg-[#530066] text-white"
                    : "bg-[#FFEAF4] text-[#530066] hover:bg-[#FFB3C6]"
                }`}
              >
                No
              </button>
            </div>

            {isOnPeriod === true && (
              <div className="mt-5 space-y-3 rounded-xl bg-[#FFEAF4] p-4">
                <h3 className="font-semibold text-[#530066]">
                  Period Details
                </h3>

                <label className="flex cursor-pointer items-center gap-3 text-[#530066]">
                  <input
                    type="checkbox"
                    checked={periodStart}
                    onChange={(e) =>
                      setPeriodStart(
                        e.target.checked
                      )
                    }
                    className="h-5 w-5 accent-[#530066]"
                  />

                  <span>
                    My period started on this
                    date
                  </span>
                </label>

                <label className="flex cursor-pointer items-center gap-3 text-[#530066]">
                  <input
                    type="checkbox"
                    checked={periodEnd}
                    onChange={(e) =>
                      setPeriodEnd(
                        e.target.checked
                      )
                    }
                    className="h-5 w-5 accent-[#530066]"
                  />
                  <span>
                    This is the last day of my
                    period
                  </span>
                </label>
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-2 text-lg font-semibold text-[#530066]">
              Period Flow
            </h2>

            <p className="mb-4 text-sm text-[#9A4C95]">
              Track your menstrual flow for
              today.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {flowOptions.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={flow === item}
                  onClick={() =>
                    selectFlow(item)
                  }
                  className={`cursor-pointer rounded-xl p-3 font-medium transition ${
                    flow === item
                      ? "bg-[#530066] text-white"
                      : "bg-[#FFEAF4] text-[#530066] hover:bg-[#FFB3C6]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-2 text-lg font-semibold text-[#530066]">
              How are you feeling today?
            </h2>

            <p className="mb-4 text-sm text-[#9A4C95]">
              Select the mood that best
              describes your day.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {moods.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={
                    mood === item.name
                  }
                  onClick={() =>
                    setMood(item.name)
                  }
                  className={`cursor-pointer rounded-xl p-4 transition ${
                    mood === item.name
                      ? "bg-[#FFB3C6] ring-2 ring-[#9A4C95]"
                      : "bg-[#FFEAF4] hover:bg-[#FFB3C6]"
                  }`}
                >
                  <span className="block text-3xl">
                    {item.emoji}
                  </span>

                  <span className="mt-2 block text-sm font-medium text-[#2A0033]">
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Symptoms */}
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-2 text-lg font-semibold text-[#530066]">
              Symptoms
            </h2>

            <p className="mb-4 text-sm text-[#9A4C95]">
              Select all symptoms that apply
              to you today.
            </p>

            <div className="flex flex-wrap gap-3">
              {symptomsList.map((symptom) => (
                <button
                  key={symptom}
                  type="button"
                  aria-pressed={symptoms.includes(
                    symptom
                  )}
                  onClick={() =>
                    toggleSymptom(symptom)
                  }
                  className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition ${
                    symptoms.includes(symptom)
                      ? "bg-[#530066] text-white"
                      : "bg-[#FFEAF4] text-[#530066] hover:bg-[#FFB3C6]"
                  }`}
                >
                  {symptoms.includes(symptom)
                    ? "✓ "
                    : ""}

                  {symptom}
                </button>
              ))}
            </div>

            {symptoms.length > 0 && (
              <p className="mt-4 text-sm text-[#9A4C95]">
                {symptoms.length} symptom(s)
                selected
              </p>
            )}
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <label
              htmlFor="medication"
              className="mb-2 block text-lg font-semibold text-[#530066]"
            >
              Medications
            </label>

            <p className="mb-4 text-sm text-[#9A4C95]">
              Record any medications you have
              taken today.
            </p>

            <input
              id="medication"
              type="text"
              value={medication}
              onChange={(e) =>
                setMedication(e.target.value)
              }
              placeholder="Enter medications taken today..."
              className="w-full rounded-xl border border-[#9A4C95] bg-[#FFEAF4] p-3 text-[#2A0033] placeholder:text-[#9A4C95] focus:outline-none focus:ring-2 focus:ring-[#9A4C95]"
            />
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <label
              htmlFor="notes"
              className="mb-2 block text-lg font-semibold text-[#530066]"
            >
              Personal Notes
            </label>

            <p className="mb-4 text-sm text-[#9A4C95]">
              Take a moment to reflect on your
              day.
            </p>

            <textarea
              id="notes"
              value={notes}
              onChange={(e) =>
                setNotes(e.target.value)
              }
              placeholder="Write about how you are feeling..."
              rows={4}
              className="w-full resize-none rounded-xl border border-[#9A4C95] bg-[#FFEAF4] p-3 text-[#2A0033] placeholder:text-[#9A4C95] focus:outline-none focus:ring-2 focus:ring-[#9A4C95]"
            />
          </section>

          <button
            type="submit"
            disabled={
              saving ||
              loadingLog ||
              loadError
            }
            className="w-full cursor-pointer rounded-xl bg-[#530066] py-4 text-lg font-semibold text-white shadow-md transition hover:bg-[#2A0033] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : existingLog
                ? "Update Daily Log"
                : "Save Daily Log"}
          </button>
        </fieldset>
      </fieldset>

      {message && (
        <div
          role="status"
          className="rounded-xl border border-[#FFB3C6] bg-white p-4 text-center font-medium text-[#530066]"
        >
          {message}
        </div>
      )}
    </form>
  );
}