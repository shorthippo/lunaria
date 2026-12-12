"use client";

export default function ThemeToggle({ darkMode, setDarkMode }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`font-semibold ${
          darkMode ? "text-[#FFB3C6]" : "text-[#530066]"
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
  );
}