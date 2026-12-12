"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/app/_utils/firebase";

function getError(errorCode) {
  switch (errorCode) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/invalid-credential":
      return "Email or password is incorrect.";
    default:
      return "Something went wrong. Please try again.";
  }
}

const inputStyle =
  "w-full rounded-xl border border-[#9A4C95] bg-[#FFEAF4] p-3 text-[#2A0033] placeholder:text-[#9A4C95]";
const labelStyle = "mb-2 block font-semibold text-[#530066]";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/dashboard");
    } catch (err) {
      setError(getError(err.code));
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFEAF4] p-6">
      <div className="w-full max-w-md">
        <div
          className="mb-6 rounded-2xl p-6 text-white"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #2A0033, #530066, #9A4C95, #FFB3C6)",
          }}
        >
          <p className="mb-2 text-sm tracking-widest text-[#FFB3C6]">Lunaria</p>
          <h1 className="text-3xl font-bold">Welcome back</h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl bg-white p-6"
        >
          <div>
            <label htmlFor="email" className={labelStyle}>
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              className={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="password" className={labelStyle}>
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className={inputStyle}
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#530066] py-3 font-semibold text-white hover:bg-[#2A0033]"
          >
            Log in
          </button>

          <p className="text-center text-sm text-[#530066]">
            {"Don't have an account? "}
            <Link href="/signup" className="font-semibold underline">
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}