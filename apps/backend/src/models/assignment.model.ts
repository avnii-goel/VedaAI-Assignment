import { Schema, model, Document } from 'mongoose';

export enum AssignmentDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
  MIXED = 'mixed',
}

export enum AssignmentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export interface IAssignment extends Document {
  title: string;
  subject: string;
  classGrade: string;
  dueDate: Date;
  questionTypes: string[];
  numberOfQuestions: number;
  totalMarks: number;
  difficulty: AssignmentDifficulty;
  additionalInstructions?: string;
  fileContent?: string;
  status: AssignmentStatus;
  createdAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  classGrade: { type: String, required: true, default: 'Class 8' },
  dueDate: { type: Date, required: true },
  questionTypes: { type: [String], required: true },
  numberOfQuestions: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  difficulty: { type: String, enum: Object.values(AssignmentDifficulty), required: true },
  additionalInstructions: { type: String },
  fileContent: { type: String },
  status: { type: String, enum: Object.values(AssignmentStatus), required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Assignment = model<IAssignment>('Assignment', AssignmentSchema);
