"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Filter, MoreVertical, Plus } from "lucide-react";
import Link from "next/link";
import { cn } from "../../lib/utils";

interface Assignment {
  _id: string;
  title: string;
  subject: string;
  createdAt: string;
  dueDate: string;
  status: string;
}

// Date formatter helper: DD-MM-YYYY
function formatDate(str: string) {
  if (!str) return "—";
  const d = new Date(str);
  if (isNaN(d.getTime())) return "—";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);

  // Fetch real data on mount
  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/assignments`);
        if (res.ok) {
          const data = await res.json();
          setAssignments(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Failed to fetch assignments:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, []);

  // Click outside to close three-dot menu dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Delete assignment handler
  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/assignments/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setAssignments((prev) => prev.filter((a) => a._id !== id));
      }
    } catch (error) {
      console.error("Failed to delete assignment:", error);
    } finally {
      setOpenMenuId(null);
    }
  };

  // Real-time search filtering by title or subject
  const filtered = assignments.filter((a) =>
    a.title?.toLowerCase().includes(search.toLowerCase()) ||
    a.subject?.toLowerCase().includes(search.toLowerCase())
  );

  // LOADING STATE (Skeleton loading with 6 gray pulse cards)
  if (loading) {
    return (
      <div className="flex flex-col gap-6 relative min-h-screen pb-20">
        {/* Skeleton Title block */}
        <div className="hidden md:block">
          <div className="flex items-center gap-2 mb-1 animate-pulse">
            <div className="w-2.5 h-2.5 rounded-full bg-gray-300"></div>
            <div className="h-6 w-32 bg-gray-300 rounded"></div>
          </div>
          <div className="h-4 w-64 bg-gray-200 rounded animate-pulse mt-2"></div>
        </div>

        {/* Skeleton Search block */}
        <div className="h-12 w-full bg-gray-200 rounded-2xl animate-pulse shadow-sm"></div>

        {/* 6 pulsing cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-surface p-5 rounded-2xl border border-border-subtle shadow-sm animate-pulse h-36 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <div className="h-5 w-40 bg-gray-200 rounded"></div>
                <div className="h-5 w-5 bg-gray-200 rounded-full"></div>
              </div>
              <div className="flex justify-between mt-auto">
                <div className="h-4 w-28 bg-gray-200 rounded"></div>
                <div className="h-4 w-28 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // EMPTY STATE (when assignments length is 0)
  if (assignments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4 select-none">
        {/* Custom Centered Illustration exactly matching the design mockups */}
        <div className="relative w-56 h-56 mb-8 flex items-center justify-center">
          <svg width="220" height="220" viewBox="0 0 220 220" fill="none" className="z-10">
            {/* Soft gray shadow background circle */}
            <circle cx="110" cy="110" r="76" fill="#EAEAEA" fillOpacity="0.4" />
            
            {/* Swirly dynamic stroke line on the left */}
            <path
              d="M52 82 C34 68 28 98 46 112 C64 126 50 148 34 138"
              stroke="#1F2123"
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
            />
            
            {/* Sparkle star outline in bottom left */}
            <path
              d="M56 160 L58 152 L66 150 L58 148 L56 140 L54 148 L46 150 L54 152 Z"
              fill="none"
              stroke="#2563EB"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            
            {/* Right side floating blue solid circle */}
            <circle cx="170" cy="120" r="4.5" fill="#2563EB" />
            
            {/* Upper right custom badge shape */}
            <rect x="154" y="68" width="32" height="18" rx="4" fill="#FFFFFF" stroke="#EAEAEA" strokeWidth="1.5" />
            <circle cx="163" cy="77" r="2.5" fill="#6B7280" opacity="0.4" />
            <rect x="171" y="74.5" width="10" height="5" rx="1.5" fill="#6B7280" opacity="0.3" />

            {/* Premium Paper Document Sheet */}
            <g transform="translate(80, 50)">
              <rect x="0" y="0" width="62" height="82" rx="8" fill="#FFFFFF" stroke="#EAEAEA" strokeWidth="2" />
              {/* Document Text Line Placeholders */}
              <rect x="10" y="14" width="22" height="4" rx="2" fill="#1F2123" />
              <rect x="10" y="26" width="42" height="3" rx="1.5" fill="#EAEAEA" />
              <rect x="10" y="35" width="34" height="3" rx="1.5" fill="#EAEAEA" />
              <rect x="10" y="44" width="38" height="3" rx="1.5" fill="#EAEAEA" />
              <rect x="10" y="53" width="28" height="3" rx="1.5" fill="#EAEAEA" />
            </g>
            
            {/* Magnificent Magnifying Glass Overlay */}
            <g transform="translate(98, 72)">
              {/* Glass Handle */}
              <line x1="28" y1="28" x2="52" y2="52" stroke="#D1D5DB" strokeWidth="9" strokeLinecap="round" />
              <line x1="30" y1="30" x2="50" y2="50" stroke="#9CA3AF" strokeWidth="5" strokeLinecap="round" />
              {/* Small joining purple sphere */}
              <circle cx="48" cy="48" r="4.5" fill="#C4B5FD" />
              {/* Magnifying Glass Frame */}
              <circle cx="12" cy="12" r="28" fill="#FFFFFF" stroke="#C4B5FD" strokeWidth="3" />
              {/* Magnifying Glass Lens shadow overlay */}
              <circle cx="12" cy="12" r="26.5" fill="#EDE9FE" fillOpacity="0.4" />
              
              {/* Bold Red "X" centered exactly inside the glass lens */}
              <path
                d="M4 4 L20 20 M20 4 L4 20"
                stroke="#E65A42"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </div>

        <h2 className="text-2xl font-bold text-text-main mb-3">No assignments yet</h2>
        <p className="text-text-muted text-sm leading-relaxed max-w-md mb-8">
          Create your first assignment to start collecting and grading student
          submissions. You can set up rubrics, define marking criteria, and let AI
          assist with grading.
        </p>

        {/* Central Dark Pill Button for Create Assignment */}
        <button
          onClick={() => router.push("/assignments/create")}
          className="bg-primary-dark hover:bg-black text-white px-7 py-3 rounded-full font-bold flex items-center gap-2 transition-all duration-200 text-sm shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          Create Your First Assignment
        </button>

        {/* FAB on mobile for empty state as shown in mobile screenshot */}
        <div className="fixed bottom-24 right-6 md:hidden z-20">
          <button
            onClick={() => router.push("/assignments/create")}
            className="w-14 h-14 rounded-full bg-white text-primary-orange shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
          >
            <Plus className="w-6 h-6 shrink-0" />
          </button>
        </div>
      </div>
    );
  }

  // FILLED STATE (when assignments exist)
  return (
    <div className="flex flex-col gap-6 relative min-h-screen pb-24">
      {/* Title Block (Desktop Only) */}
      <div className="hidden md:block select-none">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
          <h2 className="text-xl font-bold text-text-main">Assignments</h2>
        </div>
        <p className="text-sm text-text-muted">Manage and create assignments for your classes.</p>
      </div>

      {/* Combined Search & Filter Bar */}
      <div className="flex items-center bg-surface border border-border-subtle rounded-2xl shadow-sm overflow-hidden p-1.5">
        <div className="flex items-center gap-2 px-4 py-1.5 text-text-muted border-r border-border-subtle shrink-0 select-none">
          <Filter className="w-4 h-4" />
          <span className="text-sm font-bold">Filter By</span>
        </div>
        <div className="flex items-center gap-2 flex-1 px-4">
          <Search className="w-4 h-4 text-text-muted shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Assignment"
            className="flex-1 bg-transparent outline-none text-sm text-text-main placeholder:text-text-muted py-1.5"
          />
        </div>
      </div>

      {/* 2-Column Cards Grid (Desktop) and 1-Column Grid (Mobile) */}
      <div ref={menuRef} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((assignment) => (
          <div
            key={assignment._id}
            className="bg-surface p-5 rounded-2xl border border-border-subtle shadow-sm flex flex-col justify-between h-36 relative"
          >
            <div className="flex items-start justify-between">
              <h3 className="font-bold text-base leading-snug text-text-main pr-6">
                {assignment.title || assignment.subject}
              </h3>
              
              {/* Three-dot dropdown menu trigger */}
              <div className="relative shrink-0">
                <button
                  onClick={() =>
                    setOpenMenuId(openMenuId === assignment._id ? null : assignment._id)
                  }
                  className="text-text-muted hover:bg-surface-hover p-1 rounded-full transition-colors cursor-pointer"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>

                {/* Dropdown Menu actions */}
                {openMenuId === assignment._id && (
                  <div className="absolute right-0 top-8 bg-white border border-border-subtle rounded-xl shadow-lg w-44 py-1.5 z-20">
                    <button
                      onClick={() => {
                        router.push(`/paper/${assignment._id}`);
                        setOpenMenuId(null);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-text-main hover:bg-surface-hover transition-colors font-medium cursor-pointer"
                    >
                      View Assignment
                    </button>
                    <button
                      onClick={() => handleDelete(assignment._id)}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-surface-hover transition-colors font-medium border-t border-border-subtle mt-1 pt-2 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Row - Assignment Dates */}
            <div className="flex items-center justify-between text-xs font-semibold mt-auto select-none">
              <div>
                <span className="text-text-muted">Assigned on : </span>
                <span className="text-text-main font-bold">{formatDate(assignment.createdAt)}</span>
              </div>
              <div>
                <span className="text-text-muted">Due : </span>
                <span className="text-text-main font-bold">{formatDate(assignment.dueDate)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating Create Assignment Action Button (Mobile Only - Desktop Sidebar handles creation) */}
      <div className="md:hidden fixed bottom-24 right-6 z-20">
        <Link
          href="/assignments/create"
          className="flex items-center justify-center transition-all duration-300 shadow-xl border border-border-subtle/20 w-14 h-14 rounded-full bg-white text-primary-orange hover:scale-105 active:scale-95"
        >
          <Plus className="w-6 h-6 shrink-0" />
        </Link>
      </div>
    </div>
  );
}
