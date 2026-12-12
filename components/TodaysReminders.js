"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  doc,
  onSnapshot,
  or,
  query,
  where,
} from "firebase/firestore";
import { auth, db } from "@/app/_utils/firebase";
import { localDate, todaysReminders } from "@/app/_utils/reminders";

export default function TodaysReminders({ dashboard = false }) {
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => setUserId(user?.uid));
  }, []);

  if (!userId) return null;

  return (
    <ReminderList
      key={userId}
      userId={userId}
      dashboard={dashboard}
    />
  );
}

function ReminderList({ userId, dashboard }) {
  const [medications, setMedications] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [logs, setLogs] = useState(null);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const user = doc(db, "users", userId);
    const showError = () => setError(true);

    const stopMedications = onSnapshot(
      collection(user, "medicationReminders"),
      (snapshot) => {
        setMedications(snapshot.docs.map((item) => item.data()));
      },
      showError
    );

    const stopPreferences = onSnapshot(
      doc(user, "settings", "periodReminders"),
      (snapshot) => {
        setPreferences(snapshot.data() || {});
      },
      showError
    );

    const refresh = () => setNow(new Date());
    const timer = setInterval(refresh, 30000);

    window.addEventListener("focus", refresh);

    return () => {
      stopMedications();
      stopPreferences();
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [userId]);

  const today = localDate(now);

  const needsHistory =
    Boolean(preferences?.enabled && preferences.dailyPeriodReminder) ||
    Boolean(
      medications?.some(
        (item) => item.enabled && item.schedule === "Menstrual Cycle"
      )
    );

  const needsLogs =
    needsHistory || Boolean(medications?.some((item) => item.enabled));

  useEffect(() => {
    if (!needsLogs) return;

    const dailyLogs = collection(db, "users", userId, "dailyLogs");

    if (!needsHistory) {
      return onSnapshot(
        doc(dailyLogs, today),
        (snapshot) => {
          setLogs(
            snapshot.exists()
              ? [{ ...snapshot.data(), date: today }]
              : []
          );
        },
        () => setError(true)
      );
    }

    const logs = query(
      dailyLogs,
      or(
        where("periodStart", "==", true),
        where("periodEnd", "==", true),
        where("isOnPeriod", "==", false)
      )
    );

    return onSnapshot(
      logs,
      (snapshot) => {
        setLogs(
          snapshot.docs.map((item) => {
            const { periodStart, periodEnd, isOnPeriod, updatedAt } =
              item.data();

            return {
              date: item.id,
              periodStart,
              periodEnd,
              isOnPeriod,
              updatedAt,
            };
          })
        );
      },
      () => setError(true)
    );
  }, [userId, needsLogs, needsHistory, today]);

  if (error) {
    return (
      <p role="alert" className="mb-4 text-[#530066]">
        Unable to load today’s reminders.
      </p>
    );
  }

  if (!medications || !preferences || (needsLogs && !logs)) {
    return null;
  }

  const time = now.toTimeString().slice(0, 5);

  const items = todaysReminders(
    medications,
    preferences,
    needsLogs ? logs : [],
    today
  );

  const startLog = logs?.find(
    (log) => log.periodStart && log.date === today
  );

  const loggedAt = startLog?.updatedAt?.toDate();

  const earlier =
    loggedAt &&
    localDate(loggedAt) === today &&
    items.some(
      (item) =>
        item.firstDay &&
        item.time < time &&
        item.time < loggedAt.toTimeString().slice(0, 5)
    );

  const missingDate = medications.some(
    (item) =>
      item.enabled &&
      item.schedule === "Menstrual Cycle" &&
      !item.startDate
  );

  return (
    <section
      className={
        dashboard
          ? "mb-6 rounded-2xl border border-[#FFB3C6] bg-white p-6 shadow-sm"
          : "mb-4 rounded-xl bg-[#FFEAF4] p-4"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-[#2A0033]">
          Today’s Reminders
        </h3>

        {dashboard && (
          <Link
            href="/settings#reminders"
            className="text-sm font-semibold text-[#530066] underline"
          >
            Manage
          </Link>
        )}
      </div>

      <ul className="mt-2 space-y-2 text-sm text-[#530066]">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex items-baseline justify-between gap-3"
          >
            <span className="min-w-0 wrap-break-word">
              {item.label}
            </span>

            <time
              className="shrink-0 font-semibold"
              dateTime={item.time}
            >
              {new Date(today + "T" + item.time).toLocaleTimeString(
                [],
                {
                  hour: "numeric",
                  minute: "2-digit",
                }
              )}
            </time>
          </li>
        ))}
      </ul>

      {!items.length && (
        <p className="text-sm text-[#530066]">
          No reminders due today.
        </p>
      )}

      {earlier && (
        <p className="mt-3 text-sm text-[#530066]">
          Your period started today. Check your schedule for any
          medication reminders from earlier today.
        </p>
      )}

      {missingDate && (
        <p className="mt-3 text-sm text-[#530066]">
          Edit and save older cycle reminders once to start tracking
          them from today.
        </p>
      )}
    </section>
  );
}