"use client";

import { useState } from "react";

export default function CalendarPage() {
    const [currentDate, setCurrentDate] = useState(new Date());

    const month = currentDate.toLocaleString("default", {
        month: "long"
    });

    const year = currentDate.getFullYear();

    function previousMonth() {
        setCurrentDate(new Date(year, currentDate.getMonth() - 1));
    }

    function nextMonth() {
        setCurrentDate(new Date(year, currentDate.getMonth() + 1));
    }

    return (
        <main>
            <h1>My Calendar</h1>

            <div>
                <button onClick={previousMonth}>Previous</button>

                <h2>{month} {year}</h2>

                <button onClick={nextMonth}>Next</button>
            </div>

            <div>
                <h3>Cycle Overview</h3>
            </div>

            <div>
                <h3>Calendar</h3>
            </div>
        </main>
    );
}