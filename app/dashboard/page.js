"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserAuth } from "@/app/_utils/auth-context";
import Link from "next/link";
import TodaysReminders from "@/components/TodaysReminders";

const pages = [
  {
    title: "Daily Log",
    description: "Track your mood, symptoms and daily feelings.",
    icon: "📝",
    href: "/log-page",
  },
  {
    title: "Calendar",
    description: "View your cycle and important dates.",
    icon: "🗓️",
    href: "/calendar",
  },
  {
    title: "Settings",
    description: "Manage your profile, reminders and theme.",
    icon: "⚙️",
    href: "/settings",
  },
];

export default function DashboardPage() {
  const { user, loading } = useUserAuth();
const router = useRouter();

useEffect(() => {
  if (!loading && !user) {
    router.replace("/login");
  }
}, [loading, user, router]);

if (loading || !user) {
  return null;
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
              Welcome to Lunaria ♡
            </h1>
            <p className="mt-3 text-[#FFEAF4]">
              Your body, your rhythm, your journey.
            </p>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 pt-10">
        <h2 className="text-2xl font-bold text-[#2A0033]">
          Your Wellness Space
        </h2>
        <p className="mb-8 mt-2 text-[#530066]">
          Take a moment to focus on yourself today.
        </p>

        <TodaysReminders dashboard />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {pages.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              className="group rounded-2xl border border-[#FFB3C6] bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-[#530066]"
            >
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-[#FFEAF4] text-3xl">
                {page.icon}
              </div>
              <h3 className="text-xl font-bold text-[#2A0033]">
                {page.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#530066]">
                {page.description}
              </p>
              <p className="mt-6 font-semibold text-[#530066]">
                Explore →
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-10 rounded-2xl bg-[#FFB3C6] p-6 text-center">
          <p className="text-lg font-semibold text-[#530066]">
            A little self-care goes a long way. ♡
          </p>
          <p className="mt-2 text-sm text-[#530066]">
            Every day is an opportunity to listen to your body.
          </p>
        </div>
      </section>

      <footer className="mt-12 text-center text-sm text-[#530066]">
        LUNARIA · Your personal wellness companion
      </footer>
    </main>
  );
}