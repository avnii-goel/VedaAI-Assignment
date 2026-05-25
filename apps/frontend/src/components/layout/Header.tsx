"use client";

import { useState, useEffect } from "react";
import { Bell, ArrowLeft, Menu, ChevronDown, LayoutGrid } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<{ name: string } | null>(null);

  useEffect(() => {
    const loadProfile = () => {
      const saved = localStorage.getItem("vedaai_profile");
      if (saved) {
        try {
          setProfile(JSON.parse(saved));
        } catch {}
      }
    };
    loadProfile();

    window.addEventListener("vedaai-profile-updated", loadProfile);
    return () => window.removeEventListener("vedaai-profile-updated", loadProfile);
  }, []);

  let title = "Assignment";
  if (pathname === "/assignments") title = "Assignments";
  if (pathname === "/assignments/create") title = "Create Assignment";

  const seedName = profile?.name ? encodeURIComponent(profile.name) : "John";

  return (
    <>
      {/* Desktop Header */}
      <header className="hidden md:flex h-20 items-center justify-between px-8 bg-surface sticky top-0 z-10 shadow-sm m-4 rounded-2xl mb-0">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-background-light rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-text-main" />
          </button>
          <div className="flex items-center gap-2 text-text-main font-semibold">
            <LayoutGrid className="w-5 h-5 text-text-muted" />
            {title}
          </div>
        </div>
        <div className="flex items-center gap-6">
          <button className="relative p-2 hover:bg-background-light rounded-full transition-colors">
            <Bell className="w-5 h-5 text-text-main" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-orange rounded-full border-2 border-surface"></span>
          </button>
          <button className="flex items-center gap-2 hover:bg-background-light p-1.5 rounded-full transition-colors">
            <img src={`https://api.dicebear.com/7.x/avataaars/png?seed=${seedName}`} alt="User" className="w-8 h-8 rounded-full bg-gray-200" />
            <span className="text-sm font-medium text-text-main hidden lg:block">{profile?.name || "John Doe"}</span>
            <ChevronDown className="w-4 h-4 text-text-muted hidden lg:block" />
          </button>
        </div>
      </header>

      {/* Mobile Top Header */}
      <header className="md:hidden flex h-16 items-center justify-between px-4 bg-surface m-4 rounded-[20px] shadow-sm sticky top-4 z-20">
        <div className="flex items-center gap-2">
           <div className="w-7 h-7 bg-primary-dark rounded-md flex items-center justify-center text-white font-bold text-sm">
            V
          </div>
          <span className="text-lg font-bold tracking-tight">VedaAI</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="relative p-1">
            <Bell className="w-5 h-5 text-text-main" />
            <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-primary-orange rounded-full border-2 border-surface"></span>
          </button>
          <img src={`https://api.dicebear.com/7.x/avataaars/png?seed=${seedName}`} alt="User" className="w-8 h-8 rounded-full bg-gray-200" />
          <button className="p-1">
            <Menu className="w-6 h-6 text-text-main" />
          </button>
        </div>
      </header>

      {/* Mobile Page Header */}
      <div className="md:hidden flex items-center gap-4 px-6 mb-4">
         <button onClick={() => router.back()} className="w-10 h-10 bg-surface rounded-full flex items-center justify-center shadow-sm">
            <ArrowLeft className="w-5 h-5 text-text-main" />
         </button>
         <h1 className="text-lg font-bold text-text-main">{title}</h1>
      </div>
    </>
  );
}
