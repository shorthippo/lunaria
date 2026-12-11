
import DailyLogForm from "../../components/DailyLogForm";
import { auth, db } from "@/app/_utils/firebase";
export default function DailyLogPage() {
  return (
    <main className="min-h-screen bg-[#FFEAF4] pb-12">

      {/* Header */}
      <header
        className="px-6 py-12 text-white"
        style={{
          backgroundImage:
            "linear-gradient(45deg, #2A0033, #530066, #9A4C95, #FFB3C6, #FFEAF4)",
        }}
      >
        <div className="mx-auto max-w-3xl">
          <div className="w-fit rounded-2xl bg-[#2A0033]/90 p-5">
            <p className="mb-2 text-sm tracking-widest text-[#FFB3C6]">
              LUNARIA ☾
            </p>

            <h1 className="text-4xl font-bold">
              Daily Log
            </h1>

            <p className="mt-3 text-[#FFEAF4]">
              Your body, your rhythm, your journey.
            </p>
          </div>
        </div>
      </header>

      {/* Daily Log Form */}
      <div className="mx-auto max-w-3xl px-6 pt-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-[#2A0033]">
            Daily Check-in
          </h2>

          <p className="mt-2 text-[#530066]">
            Take a moment to connect with yourself and
            track how you are feeling today.
          </p>
        </div>

        <DailyLogForm />
      </div>

      {/* Footer */}
      <footer className="mt-10 text-center text-sm text-[#530066]">
        A little self-care goes a long way. ♡
      </footer>

    </main>
  );
}
