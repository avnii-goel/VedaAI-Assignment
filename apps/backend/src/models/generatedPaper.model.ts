import { Schema, model, Document, Types } from 'mongoose';
import { IAssignment } from './assignment.model';

export interface IGeneratedPaperSectionQuestion {
  questionText: string;
  type: string;
  difficulty: string;
  marks: number;
  answerText?: string;
  diagramKeyword?: string;
}

export interface IGeneratedPaperSection {
  sectionTitle: string;
  instruction: string;
  questions: IGeneratedPaperSectionQuestion[];
}

export interface IGeneratedPaper extends Document {
  assignmentId: Types.ObjectId | IAssignment;
  sections: IGeneratedPaperSection[];
  generatedAt: Date;
}

const GeneratedPaperSectionQuestionSchema = new Schema<IGeneratedPaperSectionQuestion>({
  questionText: { type: String, required: true },
  type: { type: String, required: true },
  difficulty: { type: String, required: true },
  marks: { type: Number, required: true },
  answerText: { type: String, required: false },
  diagramKeyword: { type: String, required: false },
});

const GeneratedPaperSectionSchema = new Schema<IGeneratedPaperSection>({
  sectionTitle: { type: String, required: true },
  instruction: { type: String, required: true },
  questions: { type: [GeneratedPaperSectionQuestionSchema], required: true },
});

const GeneratedPaperSchema = new Schema<IGeneratedPaper>({
  assignmentId: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true },
  sections: { type: [GeneratedPaperSectionSchema], required: true },
  generatedAt: { type: Date, default: Date.now },
});

export const GeneratedPaper = model<IGeneratedPaper>('GeneratedPaper', GeneratedPaperSchema);
