import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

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
        <Navbar/>
        <main className="overflow-y-auto ">
          {children}
        </main>
      </body>
    </html>
  );
}
