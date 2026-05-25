"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../lib/utils";
import {
  LayoutGrid,
  Users,
  FileText,
  Sparkles,
  Clock,
  Settings,
  PlusCircle,
} from "lucide-react";

const NAV_ITEMS = [
  { name: "Home", href: "/", icon: LayoutGrid },
  { name: "My Groups", href: "/groups", icon: Users },
  { name: "Assignments", href: "/assignments", icon: FileText },
  { name: "AI Teacher's Toolkit", href: "/toolkit", icon: Sparkles },
  { name: "My Library", href: "/library", icon: Clock },
];

export function Sidebar() {
  const pathname = usePathname();
  const [count, setCount] = useState<number | null>(null);
  const [profile, setProfile] = useState<{ school: string; city: string } | null>(null);

  // Fetch actual assignments count reactively on mount and on page changes, with a periodic polling fallback
  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/assignments`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setCount(data.length);
          }
        }
      } catch (error) {
        console.error("Failed to fetch assignment count:", error);
      }
    };
    fetchCount();

    // Poll the count every 3 seconds to keep it perfectly in sync on deletions/creations
    const interval = setInterval(fetchCount, 3000);
    return () => clearInterval(interval);
  }, [pathname]);

  // Load custom school profile details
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

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen bg-surface border-r border-border-subtle p-4 fixed left-0 top-0">
      <div className="flex items-center gap-2 px-2 py-4">
        <div className="w-8 h-8 bg-primary-dark rounded-md flex items-center justify-center text-white font-bold">
          V
        </div>
        <span className="text-xl font-bold tracking-tight">VedaAI</span>
      </div>

      <Link href="/assignments/create" className="mt-4 mb-8 w-full bg-primary-dark hover:bg-black text-white rounded-full py-2.5 px-4 flex items-center justify-center gap-2 font-medium transition-colors">
        <Sparkles className="w-4 h-4" />
        Create Assignment
      </Link>

      <nav className="flex-1 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href) && (item.href !== "/" || pathname === "/");
          const showBadge = item.name === "Assignments" && count !== null;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-background-light text-text-main"
                  : "text-text-muted hover:bg-surface-hover hover:text-text-main"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className={cn("w-5 h-5", isActive ? "text-text-main" : "text-text-muted")} />
                {item.name}
              </div>
              {showBadge && (
                <span className="bg-primary-orange text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-4">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-muted hover:bg-surface-hover hover:text-text-main transition-colors"
        >
          <Settings className="w-5 h-5" />
          Settings
        </Link>
        
        <div className="flex items-center gap-3 bg-background-light p-3 rounded-xl border border-border-subtle">
          <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
            {/* Placeholder for School Avatar */}
            <img src={`https://api.dicebear.com/7.x/initials/png?seed=${profile?.school ? encodeURIComponent(profile.school) : "school"}`} alt="School" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold text-text-main truncate">{profile?.school || "Delhi Public School"}</span>
            <span className="text-xs text-text-muted truncate">{profile?.city || "Bokaro Steel City"}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
