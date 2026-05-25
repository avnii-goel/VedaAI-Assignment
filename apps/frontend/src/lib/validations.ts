import * as z from "zod";

export const assignmentSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  classGrade: z.string().min(1, "Class/Grade is required"),
  dueDate: z.string().min(1, "Due date is required").refine((dateStr) => {
    const selectedDate = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to midnight for accurate comparison
    return selectedDate >= today;
  }, "Due date cannot be in the past"),
  questionType: z.string().min(1, "Question type is required"),
  numberOfQuestions: z.coerce.number().min(1, "Must be at least 1").max(50, "Max 50 questions"),
  totalMarks: z.coerce.number().min(1, "Must be at least 1"),
  difficulty: z.string().min(1, "Difficulty is required"),
  instructions: z.string().optional(),
});

export type AssignmentFormValues = z.infer<typeof assignmentSchema>;
