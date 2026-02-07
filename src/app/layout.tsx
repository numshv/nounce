import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { AccentProvider } from "@/lib/accent/AccentContext";

export const metadata: Metadata = {
  title: "Nounce - Help you pronounce it out!",
  description: "Learn pronunciation with AI-powered feedback",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-background">
        <AccentProvider>
          <Navbar/>
          <main className="overflow-y-auto ">
            {children}
          </main>
        </AccentProvider>
      </body>
    </html>
  );
}
