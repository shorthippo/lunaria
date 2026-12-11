"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/app/_utils/firebase";

function getError(errorCode) {
  switch (errorCode) {
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    default:
      return "Something went wrong. Please try again.";
  }
}

const inputStyle =
  "w-full rounded-xl border border-[#9A4C95] bg-[#FFEAF4] p-3 text-[#2A0033] placeholder:text-[#9A4C95]";
const labelStyle = "mb-2 block font-semibold text-[#530066]";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });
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
          <p className="mb-2 text-sm tracking-widest text-[#FFB3C6]">LUNARIA</p>
          <h1 className="text-3xl font-bold">Create your account</h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl bg-white p-6"
        >
          <div>
            <label htmlFor="name" className={labelStyle}>
              Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className={inputStyle}
            />
          </div>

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
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className={labelStyle}>
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className={inputStyle}
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#530066] py-3 font-semibold text-white hover:bg-[#2A0033]"
          >
            Sign up
          </button>

          <p className="text-center text-sm text-[#530066]">
            {"Already have an account? "}
            <Link href="/login" className="font-semibold underline">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}