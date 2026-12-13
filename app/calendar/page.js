"use client";
import { useState } from "react";

export default function Page() {
    const today = new Date();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(today);
    const monthNames = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];
    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendarDays = [];

    for (let i = 0; i < firstDay; i++) {
        calendarDays.push("");
    }

    for (let i = 1; i <= daysInMonth; i++) {
        calendarDays.push(i);
    }

    function previousMonth() {
        setCurrentDate(new Date(year, month - 1, 1));
    }

    function nextMonth() {
        setCurrentDate(new Date(year, month + 1, 1));
    }

    function selectDay(day) {
        if (day !== "") {
            setSelectedDate(new Date(year, month, day));
        }
    }

    function isToday(day) {
        return (
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        );
    }

    function isSelected(day) {
        return (
            selectedDate.getDate() === day &&
            selectedDate.getMonth() === month &&
            selectedDate.getFullYear() === year
        );
    }
}
export default function Calendar() {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [month, setMonth] = useState(selectedDate.getMonth());
    const [year, setYear] = useState(selectedDate.getFullYear());
    return (
        <main className="min-h-screen bg-[#FFEAF4] p-6 md:p-12 text-[#2A0033]">

            <div className="max-w-4xl mx-auto">

                <div className="mb-8">
                    <p className="text-[#9A4C95] text-sm font-bold tracking-widest mb-2">
                        Your Cycle
                    </p>
                    <h1 className="text-4xl font-bold">
                        Calendar
                    </h1>
                    <p className="text-[#9A4C95] mt-2">
                        Keep track of your days, one at a time.
                    </p>
                </div>
                <div className="bg-white rounded-2xl p-5 md:p-8 shadow-md">

                <div className="flex justify-between items-center mb-8">

                    <button
                        onClick={previousMonth}
                        className="bg-[#FFEAF4] hover:bg-[#FFB3C6] text-[#530066] rounded-full w-10 h-10 text-xl"
                    >
                        &#8592;
                    </button>

                    <h2 className="text-2xl font-bold text-[#2A0033]">
                        {monthNames[month]} {year}
                    </h2>

                    <button
                        onClick={nextMonth}
                        className="bg-[#FFEAF4] hover:bg-[#FFB3C6] text-[#530066] rounded-full w-10 h-10 text-xl"
                    >
                        &#8594;
                    </button>

                </div>

                <div className="grid grid-cols-7 gap-2 mb-2">
                    {weekDays.map((day) => (
                    <div
                        key={day}
                        className="text-center text-sm font-bold text-[#9A4C95] py-3"
                     >
                        {day}
                    </div>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-2">
                    {calendarDays.map((day, index) => (
                        <button
                            key={index}
                            onClick={() => selectDay(day)}
                            disabled={day === ""}
                            className={`h-12 md:h-16 rounded-xl text-sm md:text-base transition
                                ${day === "" ? "cursor-default" : "hover:bg-[#FFEAF4]"}
                                ${isToday(day) ? "border-2 border-[#FFB3C6] font-bold" : ""}
                                ${isSelected(day) ? "bg-[#530066] text-white hover:bg-[#9A4C95]" : ""}
                            `}
                        >
                            {day}
                        </button>

                     ))}

                </div>

                <div className="bg-[#FFEAF4] rounded-xl p-5 mt-8">

                    <p className="text-xs font-bold tracking-widest text-[#9A4C95] mb-2">
                        Todays Date
                    </p>
                    <h3 className="text-lg font-bold text-[#2A0033]">
                        {selectedDate.toLocaleDateString("en-US", {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                            year: "numeric"
                        })}
                    </h3>
                </div>
            </div>
        </div>
    </main>
);
}
