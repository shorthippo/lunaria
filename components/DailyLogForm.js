
"use client";

import { useState } from "react";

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

const flowOptions = ["None", "Light", "Medium", "Heavy"];

export default function DailyLogForm() {
  const [date, setDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  });

  const [mood, setMood] = useState("");
  const [flow, setFlow] = useState("None");
  const [symptoms, setSymptoms] = useState([]);
  const [medication, setMedication] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  function toggleSymptom(symptom) {
    setSymptoms((previous) =>
      previous.includes(symptom)
        ? previous.filter((item) => item !== symptom)
        : [...previous, symptom]
    );
  }

  function handleSubmit(event) {
    event.preventDefault();

    setMessage(
      "Your daily log is ready! Database connection is coming soon."
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Date */}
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
          onChange={(e) => setDate(e.target.value)}
          required
          className="w-full rounded-xl border border-[#9A4C95] bg-[#FFEAF4] p-3 text-[#2A0033]"
        />
      </section>

      {/* Mood */}
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-[#530066]">
          How are you feeling today?
        </h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {moods.map((item) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={mood === item.name}
              onClick={() => setMood(item.name)}
              className={`rounded-xl p-4 transition ${
                mood === item.name
                  ? "bg-[#FFB3C6] ring-2 ring-[#9A4C95]"
                  : "bg-[#FFEAF4] hover:bg-[#FFB3C6]"
              }`}
            >
              <span className="block text-3xl">
                {item.emoji}
              </span>

              <span className="mt-2 block text-sm text-[#2A0033]">
                {item.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Period Flow */}
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-[#530066]">
          Period Flow
        </h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {flowOptions.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={flow === item}
              onClick={() => setFlow(item)}
              className={`rounded-xl p-3 font-medium transition ${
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

      {/* Symptoms */}
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-[#530066]">
          Symptoms
        </h2>

        <p className="mb-4 text-sm text-[#9A4C95]">
          Select all that apply.
        </p>

        <div className="flex flex-wrap gap-3">
          {symptomsList.map((symptom) => (
            <button
              key={symptom}
              type="button"
              aria-pressed={symptoms.includes(symptom)}
              onClick={() => toggleSymptom(symptom)}
              className={`rounded-full px-4 py-2 text-sm transition ${
                symptoms.includes(symptom)
                  ? "bg-[#530066] text-white"
                  : "bg-[#FFEAF4] text-[#530066] hover:bg-[#FFB3C6]"
              }`}
            >
              {symptoms.includes(symptom) ? "✓ " : ""}
              {symptom}
            </button>
          ))}
        </div>
      </section>

      {/* Medication */}
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <label
          htmlFor="medication"
          className="mb-3 block text-lg font-semibold text-[#530066]"
        >
          Medications
        </label>

        <input
          id="medication"
          type="text"
          value={medication}
          onChange={(e) => setMedication(e.target.value)}
          placeholder="Enter medications taken today..."
          className="w-full rounded-xl border border-[#9A4C95] bg-[#FFEAF4] p-3 text-[#2A0033]"
        />
      </section>

      {/* Notes */}
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <label
          htmlFor="notes"
          className="mb-3 block text-lg font-semibold text-[#530066]"
        >
          Personal Notes
        </label>

        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Take a moment to reflect on your day..."
          rows={4}
          className="w-full resize-none rounded-xl border border-[#9A4C95] bg-[#FFEAF4] p-3 text-[#2A0033]"
        />
      </section>

      {/* Save Button */}
      <button
        type="submit"
        className="w-full rounded-xl bg-[#530066] py-4 text-lg font-semibold text-white shadow-md transition hover:bg-[#2A0033]"
      >
        Save Daily Log
      </button>

      {message && (
        <p
          role="status"
          className="rounded-xl bg-white p-4 text-center font-medium text-[#530066]"
        >
          {message}
        </p>
      )}
    </form>
  );
}
