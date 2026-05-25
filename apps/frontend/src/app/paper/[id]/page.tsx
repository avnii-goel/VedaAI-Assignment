"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Download,
  RefreshCw,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import {
  PDFDownloadLink,
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { cn } from "../../../lib/utils";

// Define the PDF Stylesheet for React PDF A4 document
const pdfStyles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    backgroundColor: "#ffffff",
    color: "#000000",
  },
  schoolName: {
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 4,
  },
  centeredText: {
    fontSize: 10,
    textAlign: "center",
    marginBottom: 2,
    fontWeight: "bold",
  },
  divider: {
    borderBottomWidth: 1.5,
    borderBottomColor: "#000000",
    marginVertical: 10,
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 10,
  },
  instructions: {
    fontSize: 10,
    textAlign: "center",
    fontWeight: "bold",
    marginVertical: 8,
  },
  studentInfo: {
    marginVertical: 10,
    fontSize: 10,
    lineHeight: 1.6,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 16,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    marginTop: 8,
    marginBottom: 2,
  },
  sectionInstruction: {
    fontSize: 9,
    fontStyle: "italic",
    color: "#4B5563",
    marginBottom: 8,
  },
  questionText: {
    fontSize: 10,
    lineHeight: 1.5,
    marginBottom: 6,
  },
  endText: {
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 24,
    marginBottom: 16,
  },
  answerKeyTitle: {
    fontSize: 11,
    fontWeight: "bold",
    marginTop: 18,
    marginBottom: 8,
  },
  answerText: {
    fontSize: 9.5,
    lineHeight: 1.4,
    marginBottom: 6,
  },
});

function toRoman(num: number): string {
  if (num <= 0) return "";
  const lookup: [string, number][] = [
    ["x", 10], ["ix", 9], ["v", 5], ["iv", 4], ["i", 1]
  ];
  let roman = "";
  let n = num;
  for (const [letter, value] of lookup) {
    while (n >= value) {
      roman += letter;
      n -= value;
    }
  }
  return roman;
}

function parseSubpoints(text: string): { intro: string; subpoints: string[] } {
  if (!text) return { intro: "", subpoints: [] };
  
  // Try line-by-line subpoints first (e.g. "1. Step one\n2. Step two" or "- Step one\n- Step two")
  const lines = text.split(/\r?\n/);
  const subpointLines: string[] = [];
  let introLines: string[] = [];
  let hasSubpoints = false;

  // Pattern matches line starting with "(1)", "1.", "1)", "(a)", "a.", "a)", "-", "*", "•"
  const linePattern = /^\s*(?:\(\d+\)|\d+[\.)]|\([a-zA-Z]\)|[a-zA-Z][\.)]|[\-\*\•])\s*(.*)$/;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    const match = trimmed.match(linePattern);
    if (match) {
      hasSubpoints = true;
      subpointLines.push(match[1].trim());
    } else {
      if (hasSubpoints) {
        if (subpointLines.length > 0) {
          subpointLines[subpointLines.length - 1] += " " + trimmed;
        }
      } else {
        introLines.push(trimmed);
      }
    }
  }

  if (hasSubpoints && subpointLines.length > 0) {
    return {
      intro: introLines.join("\n"),
      subpoints: subpointLines
    };
  }

  // Try inline pattern matching for "(1) content (2) content"
  const inlinePattern = /\((\d+)\)\s*([^(\n]+)/g;
  const matches = [...text.matchAll(inlinePattern)];
  if (matches.length > 0) {
    const firstIndex = text.indexOf(matches[0][0]);
    const intro = text.slice(0, firstIndex).trim();
    const subpoints = matches.map(m => m[2].trim());
    return { intro, subpoints };
  }

  // Try inline pattern matching for "1. content 2. content"
  const inlinePattern2 = /\b(\d+)\.\s*([^.\n]+)/g;
  const matches2 = [...text.matchAll(inlinePattern2)];
  if (matches2.length > 1) { // must have at least 2 subpoints to be considered a subpoint list
    const firstIndex = text.indexOf(matches2[0][0]);
    const intro = text.slice(0, firstIndex).trim();
    const subpoints = matches2.map(m => m[2].trim());
    return { intro, subpoints };
  }

  // Fallback if no subpoints match
  return { intro: text, subpoints: [] };
}

function renderAnswerText(text: string, qNum?: number) {
  const { intro, subpoints } = parseSubpoints(text);

  if (subpoints.length === 0) {
    return (
      <p className="font-semibold text-text-main/90 whitespace-pre-line leading-relaxed">
        {qNum !== undefined && <span className="font-extrabold text-text-main mr-1.5">{qNum}.</span>}
        {text}
      </p>
    );
  }

  return (
    <div className="space-y-1 text-xs md:text-sm">
      <p className="font-bold text-text-main whitespace-pre-line leading-relaxed">
        {qNum !== undefined && <span className="font-extrabold text-text-main mr-1.5">{qNum}.</span>}
        {intro}
      </p>
      <div className="space-y-0.5 pl-6 md:pl-12 border-l border-gray-200">
        {subpoints.map((content, idx) => {
          const roman = toRoman(idx + 1);
          return (
            <div key={idx} className="text-xs md:text-sm text-text-main/90 flex gap-2 leading-tight">
              <span className="font-extrabold text-primary-orange min-w-[24px] select-none text-left">
                {roman}.
              </span>
              <span className="font-semibold">{content}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function renderAnswerTextPDF(text: string, qNum?: number) {
  const { intro, subpoints } = parseSubpoints(text);

  if (subpoints.length === 0) {
    return (
      <Text style={pdfStyles.answerText}>
        {qNum !== undefined ? `${qNum}. ` : ""}
        {text}
      </Text>
    );
  }

  return (
    <View style={{ marginBottom: 4 }}>
      <Text style={[pdfStyles.answerText, { fontFamily: "Helvetica-Bold", marginBottom: 2 }]}>
        {qNum !== undefined ? `${qNum}. ` : ""}
        {intro}
      </Text>
      <View style={{ paddingLeft: 24 }}> {/* tab spaced indentation */}
        {subpoints.map((content, idx) => {
          const roman = toRoman(idx + 1);
          return (
            <View key={idx} style={{ flexDirection: "row", marginBottom: 1 }}> {/* slight less text spacing bw subpoints */}
              <Text style={{ width: 24, fontWeight: "bold", fontSize: 9, textAlign: "right", paddingRight: 4 }}>
                {roman}.
              </Text>
              <Text style={{ flex: 1, fontSize: 9, lineHeight: 1.2 }}>
                {content}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// Dynamic answer key placeholder written from a structured student-help perspective
function getAnswerPlaceholder(qText: string) {
  const lower = qText.toLowerCase();
  if (lower.includes("electroplating")) {
    return "Electroplating is the process of depositing a thin layer of metal on the surface of another metal using electric current. It works by electrolysis to prevent corrosion, improve aesthetic appearance, or increase durability.";
  }
  if (lower.includes("conductor")) {
    return "A conductor is a material that allows electric current or heat to flow through it easily because it has free electrons. Examples include metals like copper, gold, and silver.";
  }
  if (lower.includes("copper sulfate")) {
    return "Copper sulfate solution contains free-moving copper (Cu²⁺) and sulfate (SO₄²⁻) ions. These free ions act as charge carriers, allowing electricity to pass through the liquid easily.";
  }
  if (lower.includes("chemical effect")) {
    return "The chemical effect of electric current refers to the chemical changes or decomposition that occur when an electric current passes through a conducting solution (electrolyte), such as electroplating or water electrolysis.";
  }
  if (lower.includes("photosynthesis")) {
    return "Photosynthesis is the biological process by which green plants, algae, and some bacteria use sunlight, carbon dioxide, and water to synthesize glucose (nutrients) and release oxygen as a byproduct.";
  }
  if (lower.includes("reflection")) {
    return "Reflection is the bouncing back of light rays when they hit a smooth, polished surface. The two key rules are: (1) The angle of incidence is equal to the angle of reflection. (2) The incident ray, reflected ray, and normal all lie in the same plane.";
  }
  if (lower.includes("gravity")) {
    return "Gravity is the invisible force of attraction that pulls objects toward each other. Earth's gravity pulls objects downward toward its center, causing an acceleration of roughly 9.8 m/s².";
  }
  if (lower.includes("energy")) {
    return "Energy is defined as the capacity or ability to do work. It exists in many forms (kinetic, potential, chemical, thermal, electrical) and cannot be created or destroyed, only transformed from one form to another.";
  }
  if (lower.includes("force")) {
    return "A force is a push or pull acting upon an object resulting from its interaction with another object. It has both magnitude and direction, is measured in Newtons (N), and causes objects to accelerate.";
  }
  if (lower.includes("cell")) {
    return "A cell is the fundamental structural and functional unit of life. All living organisms are made of cells, which contain genetic material and organelles to carry out essential metabolic processes.";
  }
  if (lower.includes("atom")) {
    return "An atom is the smallest basic unit of a chemical element that retains its chemical properties. It consists of a central nucleus (containing protons and neutrons) surrounded by orbiting electrons.";
  }

  // General fallback structured as a direct study guide definition
  const subjectTopic = qText.replace(/^(define|what is|explain|describe|calculate|why does|how does|what are the|write a)\s+/i, '').replace(/\?+$/, '');
  const capitalizedTopic = subjectTopic.charAt(0).toUpperCase() + subjectTopic.slice(1);
  return `${capitalizedTopic} is a key scientific concept. To understand it fully: (1) Define its primary principles and properties. (2) Identify how it interacts with related concepts. (3) Look at real-world applications or formulas that illustrate the concept in action.`;
}

// PDF Document Component
function PaperPDF({ paper, assignment, profile }: { paper: any; assignment: any; profile?: any }) {
  const totalQuestions = paper.sections.reduce((sum: number, sec: any) => sum + sec.questions.length, 0);

  const schoolTitle = profile?.school ? `${profile.school}, ${profile.city || ""}` : "Delhi Public School, Sector-4, Bokaro";

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        {/* School name centered bold */}
        <Text style={pdfStyles.schoolName}>{schoolTitle}</Text>
        <Text style={pdfStyles.centeredText}>Subject: {assignment?.subject || paper?.subject || "Subject"}</Text>
        <Text style={pdfStyles.centeredText}>Class: {assignment?.classGrade || paper?.classGrade || "Class"}</Text>
        
        {/* Divider */}
        <View style={pdfStyles.divider} />
        
        {/* Details row */}
        <View style={pdfStyles.detailsRow}>
          <Text>Time Allowed: 45 minutes</Text>
          <Text>Maximum Marks: {assignment?.totalMarks || 20}</Text>
        </View>

        {/* Compulsory instruction */}
        <Text style={pdfStyles.instructions}>All questions are compulsory unless stated otherwise.</Text>

        {/* Student lines */}
        <View style={pdfStyles.studentInfo}>
          <Text>Name: _________________________</Text>
          <Text>Roll Number: __________________</Text>
          <Text>Class: {assignment?.classGrade || "Class"} &nbsp; Section: _____________</Text>
        </View>

        {/* Sections list */}
        {paper.sections.map((section: any, sIdx: number) => {
          const sectionLetter = String.fromCharCode(65 + sIdx);
          return (
            <View key={sIdx} break={sIdx > 0 && sIdx % 2 === 0}>
              <Text style={pdfStyles.sectionHeader}>Section {sectionLetter}</Text>
              <Text style={pdfStyles.sectionTitle}>{section.sectionTitle || section.title}</Text>
              <Text style={pdfStyles.sectionInstruction}>{section.instruction}</Text>
              
              {section.questions.map((q: any, qIdx: number) => {
                const diffLabel = q.difficulty ? q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1) : "Mixed";
                return (
                  <Text key={qIdx} style={pdfStyles.questionText}>
                    {qIdx + 1}. [{diffLabel}] {q.questionText || q.text} [{q.marks} {q.marks === 1 ? "Mark" : "Marks"}]
                  </Text>
                );
              })}
            </View>
          );
        })}

        {/* End of paper */}
        <Text style={pdfStyles.endText}>End of Question Paper</Text>

        {/* Answer Key page section */}
        <Text style={pdfStyles.answerKeyTitle}>Answer Key:</Text>
        <View>
          {paper.sections.map((sec: any) =>
            sec.questions.map((q: any, qIdx: number) => (
              <View key={qIdx} style={{ marginBottom: 6 }}>
                {renderAnswerTextPDF(q.answerText || getAnswerPlaceholder(q.questionText || q.text), qIdx + 1)}
              </View>
            ))
          )}
        </View>
      </Page>
    </Document>
  );
}

export default function PaperOutputPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [paper, setPaper] = useState<any>(null);
  const [assignment, setAssignment] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  // Load custom profile on mount
  useEffect(() => {
    const saved = localStorage.getItem("vedaai_profile");
    if (saved) {
      try {
        setProfile(JSON.parse(saved));
      } catch {}
    }
  }, []);

  // Parallel fetches on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [paperRes, assignmentRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/assignments/${id}/paper`),
          fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/assignments/${id}`),
        ]);

        if (!paperRes.ok) {
          throw new Error("Question Paper not generated yet.");
        }
        if (!assignmentRes.ok) {
          throw new Error("Assignment details not found.");
        }

        const [paperData, assignmentData] = await Promise.all([
          paperRes.json(),
          assignmentRes.json(),
        ]);

        setPaper(paperData);
        setAssignment(assignmentData);
      } catch (err: any) {
        setError(err.message || "Failed to load question paper details.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // AI Regeneration POST call handler
  const handleRegenerate = async () => {
    if (!assignment) return;
    setRegenerating(true);
    try {
      const formData = new FormData();
      formData.append("title", assignment.title);
      formData.append("subject", assignment.subject);
      formData.append("classGrade", assignment.classGrade);
      formData.append("difficulty", assignment.difficulty);
      formData.append("dueDate", new Date(assignment.dueDate).toISOString().split("T")[0]);
      formData.append("numberOfQuestions", String(assignment.numberOfQuestions));
      formData.append("totalMarks", String(assignment.totalMarks));

      assignment.questionTypes.forEach((q: string) => {
        formData.append("questionTypes[]", q);
      });

      if (assignment.additionalInstructions) {
        formData.append("additionalInstructions", assignment.additionalInstructions);
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/assignments`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Failed to start new assignment regeneration.");
      }

      const result = await res.json();
      router.push(`/status/${result.assignmentId}`);
    } catch (err: any) {
      alert(err.message || "Regeneration failed. Please try again.");
      setRegenerating(false);
    }
  };

  // Render Loader spinner
  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-primary-orange animate-spin" />
        <p className="text-sm font-semibold text-text-muted">Loading question paper...</p>
      </div>
    );
  }

  // Render Error Block
  if (error || !paper) {
    return (
      <div className="max-w-2xl mx-auto min-h-[60vh] flex flex-col items-center justify-center p-4">
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-3xl p-8 text-center shadow-sm w-full">
          <h3 className="font-extrabold text-lg mb-2">Generation Status</h3>
          <p className="text-sm font-medium mb-6">{error || "Paper details are missing."}</p>
          <button
            onClick={() => router.push("/assignments")}
            className="bg-primary-dark hover:bg-black text-white font-bold py-2.5 px-6 rounded-full text-xs transition-colors cursor-pointer"
          >
            Back to Assignments
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-24 print:pb-0 select-none">
      {/* 1. Action Bar (Sticky top, matches Figma) */}
      <div className="sticky top-4 z-20 flex items-center justify-between bg-surface/90 backdrop-blur-md px-6 py-4 rounded-2xl shadow-sm border border-border-subtle mb-6 print:hidden select-none">
        <button
          onClick={() => router.push("/assignments")}
          className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-gray-50 border border-border-subtle rounded-full text-xs font-bold text-text-main transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-gray-50 border border-border-subtle rounded-full text-xs font-bold text-text-main transition-colors cursor-pointer"
          >
            {regenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-text-muted" />
                Regenerating...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 text-text-muted" /> Regenerate
              </>
            )}
          </button>

          <PDFDownloadLink
            document={<PaperPDF paper={paper} assignment={assignment} profile={profile} />}
            fileName={` वेदा-assignment-paper-${id}.pdf`}
            className="flex items-center gap-1.5 px-6 py-2.5 bg-primary-dark hover:bg-black text-white rounded-full text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            {({ loading: pdfGenLoading }) =>
              pdfGenLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  Generating...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-white" /> Download PDF
                </>
              )
            }
          </PDFDownloadLink>
        </div>
      </div>

      {/* 2. Dark Header Banner (Matches Figma) */}
      <div className="bg-primary-dark rounded-3xl p-6 mb-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm select-none print:hidden">
        <div className="flex flex-col gap-1.5">
          <p className="text-[11px] uppercase tracking-wider text-primary-orange font-black">
            Custom Paper Ready
          </p>
          <h4 className="text-sm md:text-base font-bold leading-snug">
            Here is your customized Question Paper for {assignment?.subject} — {assignment?.title}
          </h4>
        </div>

        <PDFDownloadLink
          document={<PaperPDF paper={paper} assignment={assignment} profile={profile} />}
          fileName={`वेदा-assignment-paper-${id}.pdf`}
          className="bg-white hover:bg-gray-100 text-primary-dark font-extrabold text-xs px-5 py-3 rounded-full flex items-center justify-center gap-1.5 shadow-md transition-colors shrink-0 cursor-pointer self-start md:self-auto"
        >
          {({ loading: pdfGenLoading }) =>
            pdfGenLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-primary-dark" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-primary-dark" /> Download as PDF
              </>
            )
          }
        </PDFDownloadLink>
      </div>

      {/* 3. White Paper Card (Matches Figma exactly) */}
      <div className="bg-white rounded-[32px] md:rounded-[40px] p-6 md:p-14 shadow-sm border border-border-subtle text-text-main mx-2 md:mx-0 print:shadow-none print:border-none print:p-0 print:mx-0">
        
        {/* Exam Headers */}
        <div className="text-center mb-8 pb-4">
          <h1 className="text-xl md:text-2xl font-black text-text-main tracking-tight mb-2">
            {profile?.school ? `${profile.school}, ${profile.city || ""}` : "Delhi Public School, Sector-4, Bokaro"}
          </h1>
          <h2 className="text-sm md:text-base font-bold text-text-main mb-1">
            Subject: {assignment?.subject}
          </h2>
          <h2 className="text-sm md:text-base font-bold text-text-main mb-3">
            Class: {assignment?.classGrade}
          </h2>

          {/* Divider */}
          <div className="border-b-2 border-primary-dark my-4 max-w-full"></div>

          {/* Details row */}
          <div className="flex justify-between text-xs md:text-sm font-extrabold text-text-main py-1.5 select-none">
            <p>Time Allowed: 45 minutes</p>
            <p>Maximum Marks: {assignment?.totalMarks || 20}</p>
          </div>

          {/* Guidelines */}
          <p className="text-xs md:text-sm font-bold text-text-main text-center mt-5 mb-3">
            All questions are compulsory unless stated otherwise.
          </p>
        </div>

        {/* Student identification section */}
        <div className="space-y-3.5 text-xs md:text-sm font-bold my-8 select-none max-w-md border border-dashed border-gray-200 p-4 rounded-2xl bg-gray-50/50 print:border-none print:bg-transparent print:p-0">
          <div>
            Name: <span className="font-normal text-text-muted">_______________________________________</span>
          </div>
          <div>
            Roll Number: <span className="font-normal text-text-muted">__________________________________</span>
          </div>
          <div>
            Class: {assignment?.classGrade} &nbsp; Section:{" "}
            <span className="font-normal text-text-muted">________________________________</span>
          </div>
        </div>

        {/* Dynamic Section Contents with Inline Questions style (strictly no colored badges) */}
        <div className="space-y-10">
          {paper.sections.map((section: any, sIdx: number) => {
            const sectionLetter = String.fromCharCode(65 + sIdx);
            return (
              <div key={sIdx} className="section-container">
                {/* Center Section Header label */}
                <h3 className="text-base md:text-lg font-black text-center mb-4 text-text-main select-none tracking-wide">
                  Section {sectionLetter}
                </h3>
                <h4 className="text-sm md:text-base font-black text-text-main mb-1 select-none">
                  {section.sectionTitle || section.title}
                </h4>
                <p className="text-xs md:text-sm italic text-text-muted mb-4 font-semibold select-none">
                  {section.instruction}
                </p>

                {/* Numbered Questions List inline formatted */}
                <div className="space-y-3.5">
                  {section.questions.map((q: any, qIdx: number) => {
                    const diffLabel = q.difficulty ? q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1) : "Mixed";
                    return (
                      <div
                        key={qIdx}
                        className="text-sm md:text-base font-semibold leading-relaxed text-text-main"
                      >
                        {qIdx + 1}. [{diffLabel}] {q.questionText || q.text}{" "}
                        <span className="text-text-muted font-bold">
                          [{q.marks} {q.marks === 1 ? "Mark" : "Marks"}]
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* End of exam tag */}
        <div className="mt-12 text-center font-black text-xs md:text-sm tracking-widest text-text-main uppercase pt-6 select-none border-t border-border-subtle print:border-black">
          End of Question Paper
        </div>

        {/* Answer Key page section strictly styled */}
        <div className="mt-14 pt-8 border-t border-dashed border-gray-200 select-none print:break-before-page">
          <h3 className="text-base md:text-lg font-black text-text-main mb-6 underline tracking-wide">
            Answer Key:
          </h3>
          <div className="space-y-4">
            {paper.sections.map((sec: any) =>
              sec.questions.map((q: any, qIdx: number) => (
                <div key={qIdx} className="text-xs md:text-sm leading-relaxed text-text-main border-b border-gray-100/50 pb-2 mb-2 last:border-0 last:pb-0 last:mb-0">
                  {renderAnswerText(q.answerText || getAnswerPlaceholder(q.questionText || q.text), qIdx + 1)}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
