"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../lib/utils";
import { LayoutGrid, FileText, Clock, Sparkles } from "lucide-react";

const MOBILE_NAV_ITEMS = [
  { name: "Home", href: "/", icon: LayoutGrid },
  { name: "Assignments", href: "/assignments", icon: FileText },
  { name: "Library", href: "/library", icon: Clock },
  { name: "AI Toolkit", href: "/toolkit", icon: Sparkles },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-4 left-4 right-4 bg-primary-dark rounded-[24px] px-6 py-4 flex items-center justify-between z-30 shadow-lg">
      {MOBILE_NAV_ITEMS.map((item) => {
        const isActive = pathname.startsWith(item.href) && (item.href !== "/" || pathname === "/");
        return (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors",
              isActive ? "text-white" : "text-gray-500 hover:text-gray-300"
            )}
          >
            <item.icon className="w-6 h-6" />
            {isActive && <span className="text-[10px] font-medium">{item.name}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
