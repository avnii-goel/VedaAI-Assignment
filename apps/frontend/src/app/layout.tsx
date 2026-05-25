import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "../components/layout/Sidebar";
import { Header } from "../components/layout/Header";
import { MobileNav } from "../components/layout/MobileNav";
import { ProfileSetupModal } from "../components/ProfileSetupModal";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VedaAI Dashboard",
  description: "VedaAI Hiring Assignment",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="h-full flex font-sans text-text-main bg-background-light">
        <Sidebar />
        <div className="flex-1 flex flex-col md:ml-64 relative min-h-screen pb-24 md:pb-0">
          <Header />
          <main className="flex-1 p-4 md:p-8 md:pt-4">
            {children}
          </main>
          <MobileNav />
        </div>
        <ProfileSetupModal />
      </body>
    </html>
  );
}
