import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import { AuthContextProvider } from "./_utils/auth-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Lunaria",
  description: "Period Tracker",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script>
          {`
            try {
              const theme = localStorage.getItem("theme");

              if (theme === "dark") {
                document.documentElement.dataset.theme = "dark";
              }
            } catch {
              document.documentElement.dataset.theme = "light";
            }
          `}
        </script>
      </head>
      <body className="min-h-full flex flex-col">
        <AuthContextProvider>
        <Navbar />
        {children}
        </AuthContextProvider>
      </body>
    </html>
  );
}