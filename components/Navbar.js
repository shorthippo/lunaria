"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, CalendarDays, Settings, NotebookPen } from "lucide-react";

export default function Navbar() {
    const pathname = usePathname();
    if (pathname === "/login" || pathname === "/signup") {
        return null;
    }
    const links = [
        { name: "Home", href: "/dashboard", icon: House },
        { name: "Daily Log", href: "/log-page", icon: NotebookPen},
        { name: "Calendar", href: "/calendar", icon: CalendarDays },
        { name: "Settings", href: "/settings", icon: Settings }
    ];
    return (
        <nav className="fixed bottom-0 left-0 w-full bg-[#FFEAF4] text-[#2A0033] shadow-[0_-2px_10px_rgba(42,0,51,0.08)] z-50">
            <div className="max-w-6xl mx-auto flex justify-around items-center py-3">
                {links.map((link) => {
                    const Icon = link.icon;
                    return (
                        <Link key={link.name} href={link.href} className={`flex flex-col items-center gap-1 transition ${
                                pathname === link.href
                                    ? "text-[#9A4C95]"
                                    : "hover:text-[#9A4C95]"
                            }`} >
                            <Icon size={24} />
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}