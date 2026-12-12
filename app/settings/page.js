"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/app/_utils/firebase";

export default function SettingsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [editProfile, setEditProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [error, setError] = useState("");

  const sectionStyle = `mt-6 rounded-2xl p-6 shadow-sm ${
    darkMode ? "bg-[#530066]" : "bg-white"
  }`;

  const headingStyle = `text-2xl font-bold ${
    darkMode ? "text-[#FFEAF4]" : "text-[#2A0033]"
  }`;

  const labelStyle = `mb-2 block font-semibold ${
    darkMode ? "text-[#FFEAF4]" : "text-[#530066]"
  }`;

  const inputStyle = `w-full rounded-xl border border-[#9A4C95] p-3 ${
    darkMode
      ? "bg-[#2A0033] text-[#FFEAF4]"
      : "bg-[#FFEAF4] text-[#2A0033]"
  }`;

  const reminderStyle = `rounded-xl p-4 ${
    darkMode
      ? "bg-[#2A0033] text-[#FFEAF4]"
      : "bg-[#FFEAF4] text-[#530066]"
  }`;

  const buttonStyle = `cursor-pointer rounded-xl px-5 py-3 font-semibold ${
    darkMode
      ? "bg-[#FFB3C6] text-[#2A0033] hover:bg-[#FFEAF4]"
      : "bg-[#530066] text-white hover:bg-[#2A0033]"
  }`;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  function getInitials(name) {
    if (!name) return "";

    const names = name.trim().split(/\s+/);

    if (names.length === 1) {
      return names[0].charAt(0).toUpperCase();
    }

    return (
      names[0].charAt(0) + names[names.length - 1].charAt(0)
    ).toUpperCase();
  }

  async function handleSignOut() {
    setError("");

    try {
      await signOut(auth);
      router.replace("/login");
    } catch {
      setError("Unable to sign out. Please try again.");
    }
  }

  return (
    <main
      className={`min-h-screen pb-12 transition-colors duration-300 ${
        darkMode ? "bg-[#2A0033]" : "bg-[#FFEAF4]"
      }`}
    >
      <header
        className="px-6 py-12 text-white"
        style={{
          backgroundImage:
            "linear-gradient(45deg, #2A0033, #530066, #9A4C95, #FFB3C6, #FFEAF4)",
        }}
      >
        <div className="mx-auto max-w-4xl">
          <div className="w-fit rounded-2xl bg-[#2A0033]/90 p-6">
            <p className="mb-3 text-sm tracking-widest text-[#FFB3C6]">
              LUNARIA ☾
            </p>

            <h1 className="text-3xl font-bold md:text-4xl">
              Settings
            </h1>

            <p className="mt-3 text-[#FFEAF4]">
              Manage your profile, reminders and theme.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 pt-8">
        <Link
          href="/dashboard"
          className={`font-semibold hover:underline ${
            darkMode ? "text-[#FFB3C6]" : "text-[#530066]"
          }`}
        >
          ← Back to Dashboard
        </Link>

        <section className={sectionStyle}>
          <h2 className={`${headingStyle} mb-5`}>
            Profile
          </h2>

          {loading ? (
            <p className={labelStyle}>Loading...</p>
          ) : user ? (
            <>
              <div className="flex flex-wrap items-center gap-4">
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold ${
                    darkMode
                      ? "bg-[#FFB3C6] text-[#2A0033]"
                      : "bg-[#530066] text-[#FFEAF4]"
                  }`}
                >
                  {getInitials(user.displayName)}
                </div>

                <div className="min-w-0 flex-1">
                  <h3
                    className={`wrap-break-word text-xl font-bold ${
                      darkMode ? "text-[#FFEAF4]" : "text-[#2A0033]"
                    }`}
                  >
                    {user.displayName}
                  </h3>

                  <p
                    className={`break-all text-sm ${
                      darkMode ? "text-[#FFB3C6]" : "text-[#9A4C95]"
                    }`}
                  >
                    {user.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setEditProfile(!editProfile)}
                  aria-expanded={editProfile}
                  className={`${buttonStyle} w-full sm:w-auto`}
                >
                  {editProfile ? "Cancel" : "Edit Profile"}
                </button>
              </div>

              {editProfile && (
                <div className="mt-6 space-y-5 border-t border-[#FFB3C6] pt-6">
                  <div>
                    <label htmlFor="name" className={labelStyle}>
                      Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      defaultValue={user.displayName}
                      className={inputStyle}
                      disabled
                    />
                  </div>

                  <div>
                    <label htmlFor="currentPassword" className={labelStyle}>
                      Current Password
                    </label>
                    <input
                      id="currentPassword"
                      type="password"
                      className={inputStyle}
                      disabled
                    />
                  </div>

                  <div>
                    <label htmlFor="newPassword" className={labelStyle}>
                      New Password
                    </label>
                    <input
                      id="newPassword"
                      type="password"
                      className={inputStyle}
                      disabled
                    />
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className={labelStyle}>
                      Confirm New Password
                    </label>
                    <input
                      id="confirmPassword"
                      type="password"
                      className={inputStyle}
                      disabled
                    />
                  </div>

                  <button
                    type="button"
                    disabled
                    className={`${buttonStyle} w-full disabled:cursor-default`}
                  >
                    Save Changes
                  </button>
                </div>
              )}
            </>
          ) : (
            <Link href="/login" className={`${labelStyle} underline`}>
              Log in to view your profile
            </Link>
          )}
        </section>

        <details className={`${sectionStyle} group/reminders`}>
          <summary
            className={`${headingStyle} flex cursor-pointer list-none items-center justify-between`}
          >
            Reminders
            <span
              aria-hidden="true"
              className="h-3 w-3 shrink-0 rotate-45 border-r-2 border-b-2 transition-transform duration-200 group-open/reminders:rotate-225"
            />
          </summary>

          <div className="mt-6 space-y-4 border-t border-[#FFB3C6] pt-6">
            <details className={`${reminderStyle} group/period`}>
              <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-semibold">
                Period Reminders
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rotate-45 border-r-2 border-b-2 transition-transform duration-200 group-open/period:rotate-225"
                />
              </summary>
            </details>

            <details className={`${reminderStyle} group/medication`}>
              <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-semibold">
                Medication Reminders
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rotate-45 border-r-2 border-b-2 transition-transform duration-200 group-open/medication:rotate-225"
                />
              </summary>
            </details>
          </div>
        </details>

        <section
          className={`${sectionStyle} flex items-center justify-between gap-4`}
        >
          <h2 className={headingStyle}>Theme</h2>

          <div className="flex items-center gap-3">
            <span
              className={`font-semibold ${
                darkMode ? "text-[#FFEAF4]" : "text-[#530066]"
              }`}
            >
              {darkMode ? "Dark" : "Light"}
            </span>

            <button
              type="button"
              role="switch"
              aria-label="Dark mode"
              aria-checked={darkMode}
              onClick={() => setDarkMode(!darkMode)}
              className={`flex h-8 w-16 cursor-pointer items-center rounded-full p-1 transition-colors duration-300 ${
                darkMode ? "bg-[#FFB3C6]" : "bg-[#9A4C95]"
              }`}
            >
              <span
                className={`h-6 w-6 rounded-full shadow-sm transition-transform duration-300 ${
                  darkMode
                    ? "translate-x-8 bg-[#2A0033]"
                    : "translate-x-0 bg-white"
                }`}
              />
            </button>
          </div>
        </section>

        {user && (
          <button
            type="button"
            onClick={handleSignOut}
            className={`mt-6 w-full cursor-pointer rounded-2xl border-2 py-4 font-semibold transition-colors ${
              darkMode
                ? "border-[#FFB3C6] text-[#FFB3C6] hover:bg-[#530066]"
                : "border-[#530066] text-[#530066] hover:bg-[#FFB3C6]"
            }`}
          >
            Sign Out
          </button>
        )}

        {error && (
          <p role="alert" className={`mt-3 text-center ${labelStyle}`}>
            {error}
          </p>
        )}
      </div>
    </main>
  );
}