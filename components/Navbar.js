"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
    const pathname = usePathname();
    const links = [
        { name: "Home", href: "/log-page" },
        { name: "Calendar", href: "/calendar" },
        { name: "Settings", href: "/settings" }
    ];
    return (
        <nav className="bg-[#FFEAF4] text-[#2A0033] shadow-sm">
            <div className="max-w-6xl mx-auto flex justify-center gap-10 p-5">
                {links.map((link) => (
                    <Link
                        key={link.name}
                        href={link.href}
                        className={`font-semibold transition hover:text-[#9A4C95] ${
                            pathname === link.href
                                ? "text-[#9A4C95] border-b-2 border-[#9A4C95]"
                                : ""
                        }`}>
                        {link.name}
                    </Link>
                ))}
            </div>
        </nav>
    );
}