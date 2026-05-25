"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { FileText, CheckCircle2 } from "lucide-react";

const STEPS = [
  "Analyzing topic...",
  "Building sections...",
  "Finalizing paper...",
];

export default function StatusPage() {
  const router = useRouter();
  const params = useParams();
  const assignmentId = params.id as string;
  const [stepIndex, setStepIndex] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const [assignment, setAssignment] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Fetch assignment status on mount
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/assignments/${assignmentId}`);
        if (res.ok) {
          const data = await res.json();
          setAssignment(data);
          setStatus(data.status);
          if (data.status === "completed") router.push(`/paper/${assignmentId}`);
          if (data.status === "failed") setError("Generation failed. Please try again.");
        }
      } catch {}
    };
    fetchStatus();
  }, [assignmentId, router]);

  // WebSocket connection
  useEffect(() => {
    const ws = new window.WebSocket(process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:4000");
    wsRef.current = ws;
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "JOB_UPDATE" && data.assignmentId === assignmentId) {
          setStatus(data.status);
          if (data.status === "completed") {
            router.push(`/paper/${assignmentId}`);
          } else if (data.status === "failed") {
            setError("Generation failed. Please try again.");
          }
        }
      } catch {}
    };
    return () => ws.close();
  }, [assignmentId, router]);

  // Polling fallback
  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/assignments/${assignmentId}`);
        if (res.ok) {
          const data = await res.json();
          setAssignment(data);
          setStatus(data.status);
          if (data.status === "completed") router.push(`/paper/${assignmentId}`);
          if (data.status === "failed") setError("Generation failed. Please try again.");
        }
      } catch {}
    };
    const interval = setInterval(poll, 5000);
    return () => clearInterval(interval);
  }, [assignmentId, router]);

  // Progress the step labels visually
  useEffect(() => {
    if (status === "completed" || status === "failed") return;
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 1300);
    return () => clearInterval(interval);
  }, [status]);

  return (
    <div className="max-w-2xl mx-auto min-h-[70vh] flex flex-col items-center justify-center p-4">
      {/* Loading Animation */}
      <div className="relative w-32 h-32 mb-8 flex items-center justify-center">
        <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-primary-orange rounded-full border-t-transparent animate-spin"></div>
        <FileText className="w-10 h-10 text-text-main animate-pulse" />
      </div>

      <h1 className="text-2xl font-bold text-text-main mb-2">Generating your question paper...</h1>
      <p className="text-primary-orange font-medium animate-pulse mb-10 h-6">
        {error ? "Error" : STEPS[stepIndex]}
      </p>
      {error ? (
        <div className="bg-red-100 border border-red-300 text-red-700 rounded-xl p-6 w-full max-w-lg text-center mb-6">
          <p className="mb-4">{error}</p>
          <button
            className="bg-primary-dark hover:bg-black text-white font-medium py-2 px-6 rounded-full text-sm transition-colors"
            onClick={() => router.push("/create-assignment")}
          >
            Try Again
          </button>
        </div>
      ) : (
        <div className="bg-surface border border-border-subtle rounded-3xl p-6 w-full shadow-sm max-w-lg">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            Assignment Details
          </h3>
          
          <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm">
            <div>
              <p className="text-text-muted mb-1">Subject</p>
              <p className="font-semibold text-text-main">
                {assignment?.subject || "Loading..."}
              </p>
            </div>
            <div>
              <p className="text-text-muted mb-1">Class/Grade</p>
              <p className="font-semibold text-text-main">
                {assignment?.classGrade || "Loading..."}
              </p>
            </div>
            <div>
              <p className="text-text-muted mb-1">Total Marks</p>
              <p className="font-semibold text-text-main">
                {assignment?.totalMarks !== undefined ? assignment.totalMarks : "Loading..."}
              </p>
            </div>
            <div>
              <p className="text-text-muted mb-1">Difficulty</p>
              <p className="font-semibold text-text-main capitalize">
                {assignment?.difficulty || "Loading..."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
