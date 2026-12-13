"use client";
import { useState, useEffect } from "react";
import { auth, db } from "../_utils/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs } from "firebase/firestore";

export default function Calendar() {
    const [today, setToday] = useState(null);
    const [currentDate, setCurrentDate] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);
    const [periodLogs, setPeriodLogs] = useState([]);
    const [loading, setLoading] = useState(true);
        useEffect(() => {
    const currentDay = new Date();
        setToday(currentDay);
        setCurrentDate(currentDay);
        setSelectedDate(currentDay);
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (!currentUser) {
                setPeriodLogs([]);
                setLoading(false);
                return;
            }
            setLoading(true);
            try {
                const logsRef = collection(
                    db,
                    "users",
                    currentUser.uid,
                    "dailyLogs"
                );
                const snapshot = await getDocs(logsRef);
                const logs = snapshot.docs.map((item) => ({
                    ...item.data(),
                    date: item.data().date || item.id
                }));
                setPeriodLogs(logs);
            } catch (error) {
                console.error("Error loading period logs:", error);
            } finally {
                setLoading(false);
            }
        });
        return () => unsubscribe();
    }, []);
        if (!today || !currentDate || !selectedDate) {
    return <p>Loading calendar...</p>;
    }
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
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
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
    function isPeriodDay(day) {
        const date = formatDate(new Date(year, month, day));
        const periodDates = periodLogs
            .filter((log) => log.periodStart === true)
            .map((log) => log.date);
        const startDate = periodDates
            .filter((start) => start <= date)
            .sort()
            .pop();
        if (!startDate) {
            return false;
        }
        const endLog = periodLogs.find(
            (log) => log.periodEnd === true && log.date >= startDate
        );
        if (!endLog) {
            return periodLogs.some(
                (log) => log.date === date && log.isOnPeriod === true
            );
        }
        return date >= startDate && date <= endLog.date;
    }
    const selectedDateString = formatDate(selectedDate);
    const selectedLog = periodLogs.find(
        (log) => log.date === selectedDateString
    );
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
                        Keep track of your cycle!
                    </p>
                </div>
                <div className="bg-white rounded-2xl p-5 md:p-8 shadow-md">
                    <div className="flex justify-between items-center mb-8">
                        <button
                            onClick={previousMonth}
                            className="bg-[#FFEAF4] hover:bg-[#FFB3C6] text-[#530066] rounded-full w-10 h-10 text-xl">
                            &#8592;
                        </button>
                        <h2 className="text-2xl font-bold text-[#2A0033]">
                            {monthNames[month]} {year}
                        </h2>
                        <button
                            onClick={nextMonth}
                            className="bg-[#FFEAF4] hover:bg-[#FFB3C6] text-[#530066] rounded-full w-10 h-10 text-xl">
                            &#8594;
                        </button>
                    </div>
                    <div className="grid grid-cols-7 gap-2 mb-2">
                        {weekDays.map((day) => (
                            <div
                                key={day}
                                className="text-center text-sm font-bold text-[#9A4C95] py-3">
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
                                    ${day !== "" && isPeriodDay(day) ? "bg-[#FFB3C6] text-[#530066] font-bold" : ""}
                                    ${isSelected(day) ? "bg-[#530066] text-white hover:bg-[#9A4C95]" : ""}
                                `}>
                                {day}
                            </button>
                        ))}
                    </div>
                    <div className="bg-[#FFEAF4] rounded-xl p-5 mt-8">
                        <p className="text-xs font-bold tracking-widest text-[#9A4C95] mb-2">
                            Selected Date:
                        </p>
                        <h3 className="text-lg font-bold text-[#2A0033]">
                            {selectedDate.toLocaleDateString("en-US", {
                                weekday: "long",
                                month: "long",
                                day: "numeric",
                                year: "numeric"
                            })}
                        </h3>
                        {loading ? (
                            <p className="mt-3 text-[#9A4C95]">
                                Loading period information...
                            </p>
                        ) : isPeriodDay(selectedDate.getDate()) ? (
                            <p className="mt-3 font-semibold text-[#530066]">
                                Period Day
                            </p>
                        ) : (
                            <p className="mt-3 text-[#9A4C95]">
                                No period recorded.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
