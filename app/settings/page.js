"use client";

import Link from "next/link";
import TodaysReminders from "@/components/TodaysReminders";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signOut,
  updatePassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "@/app/_utils/firebase";
import ThemeToggle from "@/components/ThemeToggle";
import ReminderCard from "@/components/ReminderCard";
import MedicationReminders from "@/components/MedicationReminders";

const sectionStyle = "mt-6 rounded-2xl bg-white p-6 shadow-sm";

const headingStyle = "text-2xl font-bold text-[#2A0033]";

const labelStyle = "mb-2 block font-semibold text-[#530066]";

const inputStyle =
  "w-full rounded-xl border border-[#9A4C95] bg-[#FFEAF4] p-3 text-[#2A0033]";

const reminderStyle =
  "rounded-xl bg-[#FFEAF4] p-4 text-[#530066]";

const buttonStyle =
  "cursor-pointer rounded-xl bg-[#530066] px-5 py-3 font-semibold text-white hover:bg-[#2A0033]";

export default function SettingsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [editProfile, setEditProfile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [darkMode, setDarkMode] = useState(() => {
    return typeof document !== "undefined" &&
      document.documentElement.dataset.theme === "dark";
  });

  useEffect(() => {
    if (window.location.hash === "#reminders") {
      document.getElementById("reminders").open = true;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setEditProfile(false);
      setProfileMessage("");
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  function changeTheme(darkMode) {
    const theme = darkMode ? "dark" : "light";

    setDarkMode(darkMode);
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem("theme", theme);
    } catch {
      setError("Unable to save your theme preference.");
    }
  }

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

  async function handleSaveProfile(event) {
    event.preventDefault();

    if (saving || !user || auth.currentUser !== user) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = data.get("name").trim();
    const currentPassword = data.get("currentPassword");
    const newPassword = data.get("newPassword");
    const confirmPassword = data.get("confirmPassword");
    const nameChanged = name !== user.displayName;

    if (!name) {
      return setProfileMessage("Enter your name.");
    }

    if (!currentPassword) {
      return setProfileMessage("Enter your current password.");
    }

    if (newPassword !== confirmPassword) {
      return setProfileMessage("The new passwords do not match.");
    }

    if (newPassword && (newPassword.length < 6 || newPassword.length > 4096)) {
      return setProfileMessage("Use 6 to 4096 characters for your new password.");
    }

    if (!nameChanged && !newPassword) {
      return setProfileMessage("Change your name or enter a new password first.");
    }

    setSaving(true);
    setProfileMessage("");

    let nameSaved = false;

    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword
      );

      await reauthenticateWithCredential(user, credential);

      if (nameChanged) {
        await updateProfile(user, { displayName: name });
        nameSaved = true;
      }

      if (newPassword) {
        await updatePassword(user, newPassword);
      }

      setEditProfile(false);
      setProfileMessage("Changes saved.");
    } catch (error) {
      if (nameSaved) {
        setProfileMessage("Name saved. Password update could not be confirmed.");
      } else if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password"
      ) {
        setProfileMessage("Check your current password and try again.");
      } else if (error.code === "auth/too-many-requests") {
        setProfileMessage("Too many attempts. Please try again later.");
      } else {
        setProfileMessage("Unable to confirm your changes. Please try again.");
      }
    } finally {
      form.elements.currentPassword.value = "";
      form.elements.newPassword.value = "";
      form.elements.confirmPassword.value = "";
      setSaving(false);
    }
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
    <main className="min-h-screen bg-[#FFEAF4] pb-12">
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
          className="font-semibold text-[#530066] hover:underline"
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
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#530066] text-2xl font-bold text-white">
                  {getInitials(user.displayName)}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="wrap-break-word text-xl font-bold text-[#2A0033]">
                    {user.displayName}
                  </h3>

                  <p className="break-all text-sm text-[#9A4C95]">
                    {user.email}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setProfileMessage("");
                    setEditProfile(!editProfile);
                  }}
                  aria-expanded={editProfile}
                  className={`${buttonStyle} w-full sm:w-auto`}
                >
                  {editProfile ? "Cancel" : "Edit Profile"}
                </button>
              </div>

              {editProfile && (
                <form
                  onSubmit={handleSaveProfile}
                  className="mt-6 space-y-5 border-t border-[#FFB3C6] pt-6"
                >
                  <div>
                    <label htmlFor="name" className={labelStyle}>
                      Name
                    </label>

                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      defaultValue={user.displayName || ""}
                      required
                      disabled={saving}
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label htmlFor="currentPassword" className={labelStyle}>
                      Current Password
                    </label>

                    <input
                      id="currentPassword"
                      name="currentPassword"
                      type="password"
                      autoComplete="current-password"
                      required
                      disabled={saving}
                      className={inputStyle}
                    />
                  </div>

                  <p className="text-sm text-[#530066]">
                    To change only your name, leave both new password fields blank.
                  </p>

                  <div>
                    <label htmlFor="newPassword" className={labelStyle}>
                      New Password
                    </label>

                    <input
                      id="newPassword"
                      name="newPassword"
                      type="password"
                      autoComplete="new-password"
                      minLength={6}
                      maxLength={4096}
                      disabled={saving}
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className={labelStyle}>
                      Confirm New Password
                    </label>

                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      minLength={6}
                      maxLength={4096}
                      disabled={saving}
                      className={inputStyle}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className={`${buttonStyle} w-full disabled:cursor-default`}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </form>
              )}

              <p role="status" className="mt-4 text-[#530066] empty:hidden">
                {profileMessage}
              </p>
            </>
          ) : (
            <Link href="/login" className={`${labelStyle} underline`}>
              Log in to view your profile
            </Link>
          )}
        </section>

        <details id="reminders" className={`${sectionStyle} group/reminders`}>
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
            <TodaysReminders />

            <details className={`${reminderStyle} group/period`}>
              <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-semibold">
                Period Reminders

                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rotate-45 border-r-2 border-b-2 transition-transform duration-200 group-open/period:rotate-225"
                />
              </summary>

              {loading ? (
                <p className="mt-4">Loading...</p>
              ) : user ? (
                <ReminderCard key={user.uid} userId={user.uid} />
              ) : (
                <Link
                  href="/login"
                  className="mt-4 block font-semibold underline"
                >
                  Log in to manage your reminders
                </Link>
              )}
            </details>

            <details className={`${reminderStyle} group/medication`}>
              <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-semibold">
                Medication Reminders

                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rotate-45 border-r-2 border-b-2 transition-transform duration-200 group-open/medication:rotate-225"
                />
              </summary>

              {loading ? (
                <p className="mt-4">Loading...</p>
              ) : user ? (
                <MedicationReminders key={user.uid} userId={user.uid} />
              ) : (
                <Link
                  href="/login"
                  className="mt-4 block font-semibold underline"
                >
                  Log in to manage your reminders
                </Link>
              )}
            </details>
          </div>
        </details>

        <section
          className={`${sectionStyle} flex items-center justify-between gap-4`}
        >
          <h2 className={headingStyle}>Theme</h2>

          {!loading && (
            <ThemeToggle
              darkMode={darkMode}
              setDarkMode={changeTheme}
            />
          )}
        </section>

        {user && (
          <button
            type="button"
            disabled={saving}
            onClick={handleSignOut}
            className="mt-6 w-full cursor-pointer rounded-2xl border-2 border-[#530066] py-4 font-semibold text-[#530066] transition-colors hover:bg-[#FFB3C6]"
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