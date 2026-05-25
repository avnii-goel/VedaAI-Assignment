"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAssignmentStore } from "../../../store/assignmentStore";
import {
  CloudUpload,
  CalendarPlus,
  ChevronDown,
  X,
  Plus,
  Mic,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { cn } from "../../../lib/utils";

interface QuestionRow {
  id: number;
  type: string;
  count: number;
  marks: number;
}

const INITIAL_QUESTIONS: QuestionRow[] = [
  { id: 1, type: "Multiple Choice Questions", count: 4, marks: 1 },
  { id: 2, type: "Short Questions", count: 3, marks: 2 },
  { id: 3, type: "Diagram/Graph-Based Questions", count: 5, marks: 5 },
  { id: 4, type: "Numerical Problems", count: 5, marks: 5 },
];

const QUESTION_TYPE_OPTIONS = [
  "Multiple Choice Questions",
  "Short Questions",
  "Diagram/Graph-Based Questions",
  "Numerical Problems",
  "Essay Questions",
];

export default function CreateAssignmentPage() {
  const router = useRouter();
  const setFormData = useAssignmentStore((s) => s.setFormData);

  // Form Field State
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [classGrade, setClassGrade] = useState("Class 8");
  const [difficulty, setDifficulty] = useState("mixed"); // default "mixed"
  const [dueDate, setDueDate] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");

  // File Upload State
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);

  // Dynamic Question Rows State
  const [questions, setQuestions] = useState<QuestionRow[]>(INITIAL_QUESTIONS);

  // Submission / Loading States
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Field Errors State
  const [titleError, setTitleError] = useState("");
  const [subjectError, setSubjectError] = useState("");
  const [dateError, setDateError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Total questions and total marks calculations
  const totalQuestions = questions.reduce((sum, q) => sum + q.count, 0);
  const totalMarks = questions.reduce((sum, q) => sum + q.count * q.marks, 0);

  // Handle Drag Over / Leave
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle File Drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  // Handle File Browse Selection
  const handleFileBrowse = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  // File validator (PDF, JPEG, JPG, PNG up to 10MB)
  const validateAndSetFile = (file: File) => {
    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    const maxBytes = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.type)) {
      setSubmitError("Only PDF, JPEG, and PNG files are allowed.");
      return;
    }

    if (file.size > maxBytes) {
      setSubmitError("File exceeds the 10MB limit.");
      return;
    }

    setUploadedFile(file);
    setUploadedFileName(file.name);
    setSubmitError("");
  };

  // Remove uploaded file
  const handleRemoveFile = () => {
    setUploadedFile(null);
    setUploadedFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Dynamic question modifications
  const handleTypeChange = (id: number, type: string) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, type } : q)));
  };

  const handleCountChange = (id: number, delta: number) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id
          ? { ...q, count: Math.max(1, Math.min(20, q.count + delta)) }
          : q
      )
    );
  };

  const handleMarksChange = (id: number, delta: number) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id
          ? { ...q, marks: Math.max(1, Math.min(20, q.marks + delta)) }
          : q
      )
    );
  };

  const handleRemoveRow = (id: number) => {
    if (questions.length > 1) {
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } else {
      setSubmitError("At least one question type is required.");
    }
  };

  const handleAddRow = () => {
    const nextId = questions.length > 0 ? Math.max(...questions.map((q) => q.id)) + 1 : 1;
    setQuestions((prev) => [
      ...prev,
      { id: nextId, type: "Essay Questions", count: 2, marks: 5 },
    ]);
    setSubmitError("");
  };

  // Submission handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setTitleError("");
    setSubjectError("");
    setDateError("");

    let hasErrors = false;

    if (!title.trim()) {
      setTitleError("Assignment Title is required.");
      hasErrors = true;
    }

    if (!subject.trim()) {
      setSubjectError("Subject is required.");
      hasErrors = true;
    }

    if (!dueDate) {
      setDateError("Due date is required.");
      hasErrors = true;
    }

    if (hasErrors) {
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("subject", subject);
      formData.append("classGrade", classGrade);
      formData.append("difficulty", difficulty);
      formData.append("dueDate", dueDate);
      formData.append("numberOfQuestions", String(totalQuestions));
      formData.append("totalMarks", String(totalMarks));

      // Append multiple questionTypes[] for form-data parsing
      questions.forEach((q) => {
        formData.append("questionTypes[]", q.type);
      });

      if (additionalInstructions.trim()) {
        formData.append("additionalInstructions", additionalInstructions);
      }

      if (uploadedFile) {
        formData.append("file", uploadedFile);
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/assignments`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create assignment");
      }

      const result = await response.json();

      // Save to Zustand store (casting to bypass store schema constraints)
      setFormData({
        title,
        subject,
        classGrade,
        difficulty,
        dueDate,
        additionalInstructions,
        questionTypes: questions.map((q) => q.type),
        numberOfQuestions: totalQuestions,
        totalMarks,
      } as any);

      router.push(`/status/${result.assignmentId}`);
    } catch (err: any) {
      setSubmitError(err.message || "Failed to create assignment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-20 select-none">
      {/* Title & Header Section */}
      <div className="max-w-3xl w-full mx-auto pt-6 px-4 md:px-0 select-none">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
          <h2 className="text-xl font-bold text-text-main">Create Assignment</h2>
        </div>
        <p className="text-sm text-text-muted">Set up a new assignment for your students</p>
      </div>

      {/* Steps Progress Bar */}
      <div className="max-w-3xl w-full mx-auto my-6 px-4 md:px-0 select-none">
        <div className="flex gap-2">
          {/* Active 1st segment: fully black */}
          <div className="flex-1 h-1.5 bg-primary-dark rounded-full"></div>
          {/* Active 2nd segment: fully black */}
          <div className="flex-1 h-1.5 bg-primary-dark rounded-full"></div>
        </div>
      </div>

      {/* Main Form Details Card */}
      <div className="max-w-3xl w-full mx-auto bg-surface border border-border-subtle rounded-[32px] md:p-10 p-6 shadow-sm">
        <h3 className="text-xl font-extrabold text-text-main mb-1">Assignment Details</h3>
        <p className="text-sm text-text-muted mb-8">Basic information about your assignment</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. Assignment Title */}
          <div>
            <label className="block text-sm font-bold text-text-main mb-2">Assignment Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setTitleError("");
              }}
              placeholder="e.g. Chapter 4 - Light"
              className={cn(
                "w-full bg-surface border rounded-xl py-3.5 px-4 text-sm outline-none transition-all focus:ring-1 focus:ring-primary-dark",
                titleError ? "border-red-500" : "border-border-subtle"
              )}
            />
            {titleError && <p className="text-red-500 text-xs mt-1.5 font-medium">{titleError}</p>}
          </div>

          {/* 2. Subject */}
          <div>
            <label className="block text-sm font-bold text-text-main mb-2">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setSubjectError("");
              }}
              placeholder="e.g. Science, Mathematics"
              className={cn(
                "w-full bg-surface border rounded-xl py-3.5 px-4 text-sm outline-none transition-all focus:ring-1 focus:ring-primary-dark",
                subjectError ? "border-red-500" : "border-border-subtle"
              )}
            />
            {subjectError && <p className="text-red-500 text-xs mt-1.5 font-medium">{subjectError}</p>}
          </div>

          {/* 3. Class/Grade */}
          <div>
            <label className="block text-sm font-bold text-text-main mb-2">Class / Grade</label>
            <div className="relative">
              <select
                value={classGrade}
                onChange={(e) => setClassGrade(e.target.value)}
                className="w-full bg-surface border border-border-subtle rounded-xl py-3.5 px-4 pr-10 text-sm outline-none appearance-none cursor-pointer focus:ring-1 focus:ring-primary-dark text-text-main font-semibold"
              >
                {Array.from({ length: 7 }).map((_, i) => {
                  const val = `Class ${i + 6}`;
                  return (
                    <option key={val} value={val} className="font-medium">
                      {val}
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
            </div>
          </div>

          {/* 4. Difficulty Pills Row */}
          <div>
            <label className="block text-sm font-bold text-text-main mb-3">Difficulty</label>
            <div className="flex flex-wrap gap-2.5">
              {["easy", "medium", "hard", "mixed"].map((d) => {
                const isActive = difficulty === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={cn(
                      "px-5 py-2.5 rounded-full text-sm font-bold border transition-all cursor-pointer capitalize",
                      isActive
                        ? "bg-primary-dark text-white border-primary-dark shadow-sm"
                        : "bg-white border-border-subtle text-text-muted hover:text-text-main hover:border-gray-400"
                    )}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Drag and Drop File Upload dashed box */}
          <div className="pt-2 select-none">
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "border-2 border-dashed rounded-3xl p-8 text-center flex flex-col items-center justify-center cursor-pointer transition-colors bg-surface-hover/20",
                dragActive ? "border-primary-dark bg-surface-hover" : "border-gray-300 hover:border-primary-dark"
              )}
            >
              <CloudUpload className="w-9 h-9 text-text-main mb-3" />
              <p className="font-extrabold text-sm text-text-main mb-1">
                Choose a file or drag & drop it here
              </p>
              <p className="text-xs text-text-muted mb-4 font-semibold">JPEG, PNG, upto 10MB</p>
              <button
                type="button"
                className="bg-white border border-border-subtle hover:bg-gray-50 text-text-main font-extrabold text-xs px-5 py-2.5 rounded-full shadow-sm transition-colors cursor-pointer"
              >
                Browse Files
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileBrowse}
                className="hidden"
              />

              {/* Show selected file indicator inside box */}
              {uploadedFileName && (
                <div
                  className="flex items-center gap-2 mt-4 bg-white border border-border-subtle rounded-xl px-4 py-2 shadow-sm shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-xs font-bold text-green-600 truncate max-w-[200px]">
                    {uploadedFileName}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="text-red-500 hover:text-red-700 cursor-pointer p-0.5 rounded-full hover:bg-red-50 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            <span className="text-[10px] md:text-xs text-text-muted mt-2 block text-center font-medium">
              Upload images of your preferred document/image
            </span>
          </div>

          {/* 6. Due Date Input */}
          <div>
            <label className="block text-sm font-bold text-text-main mb-2">Due Date</label>
            <div className="relative">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  setDateError("");
                }}
                className={cn(
                  "w-full bg-surface border rounded-xl py-3.5 px-4 text-sm outline-none transition-all focus:ring-1 focus:ring-primary-dark text-text-main relative z-10 font-bold",
                  dateError ? "border-red-500" : "border-border-subtle"
                )}
                style={{ color: dueDate ? "#1A1A1A" : "#6B7280" }}
              />
              <CalendarPlus className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted pointer-events-none z-0" />
            </div>
            {dateError && <p className="text-red-500 text-xs mt-1.5 font-medium">{dateError}</p>}
          </div>

          {/* 7. Question Type dynamic grid counter section */}
          <div className="pt-2">
            {/* Header row (Desktop only) */}
            <div className="hidden md:flex justify-between items-center text-sm font-bold text-text-main mb-4 select-none px-1">
              <div>Question Type</div>
              <div className="flex gap-16 mr-14">
                <span>No. of Questions</span>
                <span>Marks</span>
              </div>
            </div>

            {/* Questions rows list */}
            <div className="space-y-4">
              {questions.map((q) => (
                <div
                  key={q.id}
                  className="bg-white border border-border-subtle rounded-2xl p-4 md:py-3 md:px-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                >
                  {/* Left Dropdown Selector + X removal button */}
                  <div className="flex items-center gap-3 flex-1">
                    <div className="relative flex-1 max-w-[280px]">
                      <select
                        value={q.type}
                        onChange={(e) => handleTypeChange(q.id, e.target.value)}
                        className="w-full appearance-none bg-surface-hover/30 border border-border-subtle rounded-xl px-3 py-2.5 text-sm font-bold text-text-main outline-none cursor-pointer focus:ring-1 focus:ring-primary-dark pr-8"
                      >
                        {QUESTION_TYPE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="font-semibold">
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveRow(q.id)}
                      className="text-text-muted hover:text-red-500 transition-colors cursor-pointer p-1.5 rounded-full hover:bg-gray-100"
                    >
                      <X className="w-4 h-4 shrink-0" />
                    </button>
                  </div>

                  {/* Desktop view counters: horizontally aligned on the right */}
                  <div className="hidden md:flex items-center gap-6 select-none shrink-0">
                    {/* No of Questions counter */}
                    <div className="flex items-center bg-white border border-border-subtle rounded-full px-3.5 py-1.5 shadow-sm">
                      <button
                        type="button"
                        onClick={() => handleCountChange(q.id, -1)}
                        className="text-text-muted hover:text-text-main font-extrabold text-sm px-1.5 select-none cursor-pointer"
                      >
                        —
                      </button>
                      <span className="font-extrabold text-sm text-text-main mx-3.5 min-w-[12px] text-center">
                        {q.count}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCountChange(q.id, 1)}
                        className="text-text-muted hover:text-text-main font-extrabold text-sm px-1.5 select-none cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    {/* Marks counter */}
                    <div className="flex items-center bg-white border border-border-subtle rounded-full px-3.5 py-1.5 shadow-sm mr-2">
                      <button
                        type="button"
                        onClick={() => handleMarksChange(q.id, -1)}
                        className="text-text-muted hover:text-text-main font-extrabold text-sm px-1.5 select-none cursor-pointer"
                      >
                        —
                      </button>
                      <span className="font-extrabold text-sm text-text-main mx-3.5 min-w-[12px] text-center">
                        {q.marks}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleMarksChange(q.id, 1)}
                        className="text-text-muted hover:text-text-main font-extrabold text-sm px-1.5 select-none cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Mobile view counters in gray container */}
                  <div className="md:hidden bg-gray-50 border border-gray-100 rounded-xl p-3 flex items-center justify-between gap-4 select-none">
                    <div className="flex flex-col gap-1 flex-1">
                      <span className="text-xs text-text-muted font-bold">No. of Questions</span>
                      <div className="flex items-center justify-between bg-white border border-border-subtle rounded-full px-3 py-1.5 w-full shadow-sm">
                        <button
                          type="button"
                          onClick={() => handleCountChange(q.id, -1)}
                          className="text-text-muted hover:text-text-main font-bold px-1 select-none cursor-pointer"
                        >
                          —
                        </button>
                        <span className="font-extrabold text-sm text-text-main">{q.count}</span>
                        <button
                          type="button"
                          onClick={() => handleCountChange(q.id, 1)}
                          className="text-text-muted hover:text-text-main font-bold px-1 select-none cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 flex-1">
                      <span className="text-xs text-text-muted font-bold">Marks</span>
                      <div className="flex items-center justify-between bg-white border border-border-subtle rounded-full px-3 py-1.5 w-full shadow-sm">
                        <button
                          type="button"
                          onClick={() => handleMarksChange(q.id, -1)}
                          className="text-text-muted hover:text-text-main font-bold px-1 select-none cursor-pointer"
                        >
                          —
                        </button>
                        <span className="font-extrabold text-sm text-text-main">{q.marks}</span>
                        <button
                          type="button"
                          onClick={() => handleMarksChange(q.id, 1)}
                          className="text-text-muted hover:text-text-main font-bold px-1 select-none cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Question Type Row Trigger */}
            <button
              type="button"
              onClick={handleAddRow}
              className="mt-4 flex items-center gap-2.5 text-sm font-bold text-text-main hover:opacity-85 transition-opacity cursor-pointer select-none"
            >
              <div className="bg-primary-dark text-white rounded-full flex items-center justify-center w-8 h-8 shrink-0">
                <Plus className="w-4 h-4" />
              </div>
              Add Question Type
            </button>
          </div>

          {/* Summary totals alignment */}
          <div className="flex flex-col items-end gap-1 mb-6 text-sm font-semibold select-none pt-2">
            <div className="flex gap-2">
              <span className="text-text-muted font-bold">Total Questions :</span>
              <span className="text-text-main font-black">{totalQuestions}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-text-muted font-bold">Total Marks :</span>
              <span className="text-text-main font-black">{totalMarks}</span>
            </div>
          </div>

          {/* 8. Additional Information Description */}
          <div>
            <label className="block text-sm font-bold text-text-main mb-2">
              Additional Information (For better output)
            </label>
            <div className="relative">
              <textarea
                rows={4}
                value={additionalInstructions}
                onChange={(e) => setAdditionalInstructions(e.target.value)}
                placeholder="e.g Generate a question paper for 3 hour exam duration..."
                className="w-full bg-gray-50 border border-border-subtle rounded-2xl py-4 px-4 pr-12 text-sm outline-none resize-none focus:ring-1 focus:ring-primary-dark text-text-main placeholder:text-text-muted"
              ></textarea>
              <button
                type="button"
                className="absolute bottom-4 right-4 text-text-muted hover:text-text-main transition-colors cursor-pointer"
              >
                <Mic className="w-5 h-5" />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Submission Errors display */}
      {submitError && (
        <div className="max-w-3xl w-full mx-auto mt-4 px-4 md:px-0">
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-2xl p-4 text-sm font-bold text-center">
            {submitError}
          </div>
        </div>
      )}

      {/* Card Action Buttons (Outside Card Container) */}
      <div className="max-w-3xl w-full mx-auto flex flex-col md:flex-row items-center justify-between gap-4 mt-8 px-4 md:px-0">
        <button
          type="button"
          onClick={() => router.push("/assignments")}
          className="bg-white border border-border-subtle hover:bg-gray-50 text-text-main font-bold py-3.5 px-7 rounded-full text-sm transition-colors flex items-center gap-2 shadow-sm w-full md:w-auto justify-center cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          Previous
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="bg-primary-dark hover:bg-black text-white font-bold py-3.5 px-8 rounded-full text-sm transition-colors flex items-center gap-2 shadow-md w-full md:w-auto justify-center min-w-[140px] cursor-pointer"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="animate-spin h-4 w-4 text-white" />
              Submitting...
            </span>
          ) : (
            <>
              Next <ArrowRight className="w-4 h-4 shrink-0" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}