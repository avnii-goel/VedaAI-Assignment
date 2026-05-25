"use client";

import { CloudUpload, CalendarPlus, ChevronDown, X, Plus, Mic, ArrowRight, ArrowLeft, Home, Users, BookOpen, Bot, Bell, Menu } from "lucide-react";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAssignmentStore } from "@/store/assignmentStore";

const INITIAL_QUESTIONS = [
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
	const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
	const [dueDate, setDueDate] = useState("");
	const [additionalInstructions, setAdditionalInstructions] = useState("");
	const [uploadedFile, setUploadedFile] = useState<File | null>(null);
	const [uploadedFileName, setUploadedFileName] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [dateError, setDateError] = useState<string | null>(null);
	const [title, setTitle] = useState("");
	const [subject, setSubject] = useState("");
	const [classGrade, setClassGrade] = useState("Class 8");
	const [difficulty, setDifficulty] = useState("mixed");
	const [titleError, setTitleError] = useState("");
	const [subjectError, setSubjectError] = useState("");
	const fileInputRef = useRef<HTMLInputElement>(null);
	const router = useRouter();
	const setFormData = useAssignmentStore((s) => s.setFormData);

	const totalQuestions = questions.reduce((acc, q) => acc + q.count, 0);
	const totalMarks = questions.reduce((acc, q) => acc + (q.count * q.marks), 0);

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file && ["application/pdf", "image/jpeg", "image/png"].includes(file.type)) {
			setUploadedFile(file);
			setUploadedFileName(file.name);
			setSubmitError(null);
		} else if (file) {
			setSubmitError("Only PDF, JPEG, or PNG files are allowed.");
			setUploadedFile(null);
			setUploadedFileName("");
		}
	};
	const handleRemoveFile = () => {
		setUploadedFile(null);
		setUploadedFileName("");
		setSubmitError(null);
		if (fileInputRef.current) fileInputRef.current.value = "";
	};

	const handleCountChange = (id: number, delta: number) => {
		setQuestions(qs => qs.map(q => q.id === id ? { ...q, count: Math.max(1, Math.min(20, q.count + delta)) } : q));
	};
	const handleMarksChange = (id: number, delta: number) => {
		setQuestions(qs => qs.map(q => q.id === id ? { ...q, marks: Math.max(1, Math.min(20, q.marks + delta)) } : q));
	};
	const handleRemoveRow = (id: number) => {
		setQuestions(qs => qs.length > 1 ? qs.filter(q => q.id !== id) : qs);
	};
	const handleTypeChange = (id: number, value: string) => {
		setQuestions(qs => qs.map(q => q.id === id ? { ...q, type: value } : q));
	};
	const handleAddRow = () => {
		const newId = Math.max(...questions.map(q => q.id)) + 1;
		setQuestions([...questions, { id: newId, type: "Essay Questions", count: 2, marks: 5 }]);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setSubmitError(null);
		setDateError(null);
		let valid = true;
		if (!title.trim()) { setTitleError("Title is required"); valid = false; }
		if (!subject.trim()) { setSubjectError("Subject is required"); valid = false; }
		if (!dueDate) { setDateError("Please select a due date"); valid = false; }
		if (!valid) return;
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
			questions.forEach(q => formData.append("questionTypes[]", q.type));
			if (additionalInstructions) formData.append("additionalInstructions", additionalInstructions);
			if (uploadedFile) formData.append("file", uploadedFile);
			const res = await fetch("http://localhost:4000/api/assignments", {
				method: "POST",
				body: formData,
			});
			if (!res.ok) {
				const data = await res.json().catch(() => ({}));
				throw new Error(data.message || "Failed to create assignment");
			}
			const result = await res.json();
			setFormData({
				title, subject, classGrade, difficulty,
				dueDate, additionalInstructions,
				questionTypes: questions.map(q => q.type),
				numberOfQuestions: totalQuestions,
				totalMarks
			} as any);
			router.push(`/status/${result.assignmentId}`);
		} catch (err: any) {
			setSubmitError(err.message || "Something went wrong");
		} finally {
			setIsSubmitting(false);
		}
	};

	const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

	return (
		<div className="min-h-screen bg-[#f0f0f0] flex flex-col">
			{/* Top header for mobile */}
			<div className="md:hidden flex items-center justify-between px-4 pt-4 pb-2 bg-white">
				<div className="flex items-center gap-2">
					<img src="/vedaai-logo.svg" alt="VedaAI" className="h-7 w-7" />
				</div>
				<div className="flex items-center gap-3">
					<button><Bell className="w-5 h-5 text-gray-500" /></button>
					<img src="/avatar.png" alt="User" className="w-7 h-7 rounded-full" />
					<button><Menu className="w-6 h-6 text-gray-500" /></button>
				</div>
			</div>
			{/* Back arrow + title for mobile */}
			<div className="md:hidden flex items-center gap-2 px-4 pt-2 pb-2">
				<button onClick={() => router.back()}><ArrowLeft className="w-5 h-5 text-gray-700" /></button>
				<span className="font-bold text-base flex-1 text-center">Create Assignment</span>
			</div>
			{/* Progress bar */}
			<div className="max-w-3xl w-full mx-auto mt-4 md:mt-10">
				<div className="flex items-center gap-2 mb-2 px-4 md:px-0">
					<div className="h-1 flex-1 rounded-full bg-black" />
					<div className="h-1 flex-1 rounded-full bg-gray-200" />
				</div>
				<div className="flex justify-between mb-6 px-4 md:px-0">
					<span className="text-xs font-bold text-black">Assignment Details</span>
					<span className="text-xs font-bold text-gray-400">Question Setup</span>
				</div>
			</div>
			{/* Main card */}
			<form onSubmit={handleSubmit} className="flex-1 flex flex-col">
				<div className="max-w-3xl w-full mx-auto bg-white border border-gray-200 rounded-[32px] md:p-8 p-5 mt-0 md:mt-0 shadow-none">
					<h3 className="text-xl font-bold mb-1">Assignment Details</h3>
					<p className="text-sm text-gray-500 mb-6">Basic information about your assignment</p>
					<div className="mb-5">
						<label className="block text-sm font-bold mb-2">Assignment Title</label>
						<input
							type="text"
							value={title}
							onChange={e => { setTitle(e.target.value); setTitleError(""); }}
							placeholder="e.g. Chapter 4 - Light and Reflection"
							className="w-full bg-gray-50 border border-border-subtle rounded-xl py-3 px-4 text-sm outline-none focus:border-gray-400"
						/>
						{titleError && <p className="text-red-500 text-xs mt-1">{titleError}</p>}
					</div>
					<div className="mb-5">
						<label className="block text-sm font-bold mb-2">Subject</label>
						<input
							type="text"
							value={subject}
							onChange={e => { setSubject(e.target.value); setSubjectError(""); }}
							placeholder="e.g. Science, Mathematics"
							className="w-full bg-gray-50 border border-border-subtle rounded-xl py-3 px-4 text-sm outline-none focus:border-gray-400"
						/>
						{subjectError && <p className="text-red-500 text-xs mt-1">{subjectError}</p>}
					</div>
					<div className="mb-5">
						<label className="block text-sm font-bold mb-2">Class / Grade</label>
						<select value={classGrade} onChange={e => setClassGrade(e.target.value)}
							className="w-full bg-gray-50 border border-border-subtle rounded-xl py-3 px-4 text-sm outline-none focus:border-gray-400 appearance-none">
							{["Class 6","Class 7","Class 8","Class 9","Class 10","Class 11","Class 12"].map(c =>
								<option key={c}>{c}</option>)}
						</select>
					</div>
					<div className="mb-6">
						<label className="block text-sm font-bold mb-3">Difficulty</label>
						<div className="flex gap-2 flex-wrap">
							{["easy","medium","hard","mixed"].map(d => (
								<button key={d} type="button"
									onClick={() => setDifficulty(d)}
									className={`px-5 py-2 rounded-full text-sm font-medium border transition-colors capitalize
									${difficulty === d
										? "bg-gray-900 text-white border-gray-900"
										: "bg-white text-gray-700 border-gray-300 hover:border-gray-400"}`}>
									{d}
								</button>
							))}
						</div>
					</div>
					{/* Upload zone */}
					<div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 flex flex-col items-center justify-center text-center mb-2 bg-[#fafafa]">
						<CloudUpload className="w-7 h-7 text-gray-700 mb-4" />
						<p className="font-semibold text-gray-800 mb-1 text-[15px]">Choose a file or drag & drop it here</p>
						<p className="text-xs text-gray-400 mb-4">JPEG, PNG, upto 10MB</p>
						<button
							type="button"
							className="bg-white border border-gray-300 text-gray-800 font-medium py-2 px-6 rounded-full text-sm transition-colors"
							onClick={() => fileInputRef.current?.click()}
						>
							Browse Files
						</button>
						<input
							ref={fileInputRef}
							id="file-input"
							type="file"
							accept=".pdf,.jpg,.jpeg,.png"
							className="hidden"
							onChange={handleFileChange}
						/>
						{uploadedFileName && (
							<div className="flex items-center gap-2 mt-2">
								<p className="text-xs text-green-600">{uploadedFileName}</p>
								<button type="button" onClick={handleRemoveFile} className="text-red-500 hover:text-red-700"><X className="w-4 h-4" /></button>
							</div>
						)}
						{submitError && submitError.includes("file") && <p className="text-xs text-red-500 mt-2">{submitError}</p>}
					</div>
					<p className="text-xs text-gray-400 text-center mb-8">Upload images of your preferred document/image</p>
					{/* Due Date */}
					<div className="mb-8">
						<label className="block text-sm font-bold text-gray-800 mb-2">Due Date</label>
						<div className="relative">
							<input
								type="date"
								placeholder="DD-MM-YYYY"
								value={dueDate}
								onChange={e => setDueDate(e.target.value)}
								className="w-full bg-gray-100 border border-gray-200 rounded-xl py-3 px-4 text-sm outline-none focus:border-gray-400 appearance-none"
								style={{ color: dueDate ? '#111' : '#aaa' }}
							/>
							<CalendarPlus className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
						</div>
						{dateError && <p className="text-xs text-red-500 mt-1">{dateError}</p>}
					</div>
					{/* Question Type Section */}
					<div className="mb-6">
						<label className="block text-sm font-bold text-gray-800 mb-4">Question Type</label>
						<div className="flex flex-col gap-4">
							{questions.map((q, idx) => (
								<div key={q.id} className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
									{/* Left: Dropdown or input for type */}
									<div className="flex items-center gap-2 flex-1">
										{q.type === "Essay Questions" && idx === questions.length - 1 ? (
											<input
												type="text"
												value={q.type}
												onChange={e => handleTypeChange(q.id, e.target.value)}
												className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm font-medium w-56"
											/>
										) : (
											<div className="relative w-56">
												<select
													value={q.type}
													onChange={e => handleTypeChange(q.id, e.target.value)}
													className="appearance-none w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm font-medium pr-8"
												>
													{QUESTION_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
												</select>
												<ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
											</div>
										)}
										<button type="button" className="ml-2 text-gray-400 hover:text-red-500" onClick={() => handleRemoveRow(q.id)}><X className="w-4 h-4" /></button>
									</div>
									{/* Right: Counters */}
									<div className="flex flex-col md:flex-row gap-2 md:gap-4 items-center">
										<div className="flex flex-col items-center md:items-end gap-1">
											<span className="text-xs text-gray-500 md:block hidden">No. of Questions</span>
											<div className="flex items-center bg-white border border-gray-200 rounded-full px-4 py-2">
												<button type="button" className="text-gray-400 hover:text-black" onClick={() => handleCountChange(q.id, -1)}>-</button>
												<span className="font-bold text-sm mx-2">{q.count}</span>
												<button type="button" className="text-gray-400 hover:text-black" onClick={() => handleCountChange(q.id, 1)}>+</button>
											</div>
										</div>
										<div className="flex flex-col items-center md:items-end gap-1">
											<span className="text-xs text-gray-500 md:block hidden">Marks</span>
											<div className="flex items-center bg-white border border-gray-200 rounded-full px-4 py-2">
												<button type="button" className="text-gray-400 hover:text-black" onClick={() => handleMarksChange(q.id, -1)}>-</button>
												<span className="font-bold text-sm mx-2">{q.marks}</span>
												<button type="button" className="text-gray-400 hover:text-black" onClick={() => handleMarksChange(q.id, 1)}>+</button>
											</div>
										</div>
									</div>
								</div>
							))}
						</div>
						<button type="button" className="mt-4 flex items-center gap-2 text-sm font-bold" onClick={handleAddRow}>
							<div className="bg-black text-white rounded-full p-2 flex items-center justify-center w-8 h-8"><Plus className="w-4 h-4" /></div>
							Add Question Type
						</button>
					</div>
					{/* Totals */}
					<div className="flex flex-col items-end gap-1 mb-8 text-sm font-medium">
						<div className="flex gap-2">
							<span className="text-gray-400">Total Questions :</span>
							<span>{totalQuestions}</span>
						</div>
						<div className="flex gap-2">
							<span className="text-gray-400">Total Marks :</span>
							<span>{totalMarks}</span>
						</div>
					</div>
					{/* Additional Information */}
					<div className="mb-2">
						<label className="block text-sm font-bold text-gray-800 mb-2">Additional Information (For better output)</label>
						<div className="relative">
							<textarea
								rows={4}
								placeholder="e.g Generate a question paper for 3 hour exam duration..."
								value={additionalInstructions}
								onChange={e => setAdditionalInstructions(e.target.value)}
								className="w-full bg-gray-100 border border-gray-200 rounded-2xl py-4 px-4 text-sm outline-none focus:border-gray-400 resize-none"
							></textarea>
							<button className="absolute bottom-4 right-4 text-gray-400 hover:text-black" type="button">
								<Mic className="w-5 h-5" />
							</button>
						</div>
					</div>
				</div>
				{/* Error Message */}
				{submitError && !submitError.includes("file") && (
					<div className="mb-4 text-center text-red-500 text-sm font-medium">{submitError}</div>
				)}
				{/* Bottom Buttons */}
				<div className="max-w-3xl w-full mx-auto flex flex-col md:flex-row items-center justify-between gap-4 mt-8 px-4 md:px-0">
					<button
						type="button"
						className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 font-medium py-3 px-6 rounded-full text-sm transition-colors flex items-center gap-2 shadow-sm w-full md:w-auto justify-center"
						onClick={() => router.back()}
					>
						<ArrowLeft className="w-4 h-4" />
						Previous
					</button>
					<button
						type="submit"
						disabled={isSubmitting}
						className="bg-black hover:bg-gray-900 text-white font-medium py-3 px-8 rounded-full text-sm transition-colors flex items-center gap-2 shadow-md w-full md:w-auto justify-center min-w-[120px]"
					>
						{isSubmitting ? (
							<span className="flex items-center gap-2">
								<svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path></svg>
								Submitting...
							</span>
						) : (
							<>
								Next <ArrowRight className="w-4 h-4" />
							</>
						)}
					</button>
				</div>
			</form>
			{/* Mobile bottom nav */}
			<div className="md:hidden fixed bottom-0 left-0 right-0 bg-black flex items-center justify-between px-2 py-2 z-50">
				<button className="flex flex-col items-center flex-1 text-gray-400">
					<Home className="w-6 h-6 mb-1" />
					<span className="text-xs">Home</span>
				</button>
				<button className="flex flex-col items-center flex-1 text-white">
					<Users className="w-6 h-6 mb-1" />
					<span className="text-xs font-bold">My Groups</span>
				</button>
				<button className="flex flex-col items-center flex-1 text-gray-400">
					<BookOpen className="w-6 h-6 mb-1" />
					<span className="text-xs">Library</span>
				</button>
				<button className="flex flex-col items-center flex-1 text-gray-400">
					<Bot className="w-6 h-6 mb-1" />
					<span className="text-xs">AI Toolkit</span>
				</button>
			</div>
		</div>
	);
}
