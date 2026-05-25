import express, { Request, Response } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { Assignment, AssignmentStatus, AssignmentDifficulty } from '../models/assignment.model';
import { assessmentQueue } from '../queues/assessmentQueue';
import { GeneratedPaper } from '../models/generatedPaper.model';

const pdf = require('pdf-parse');
const router = express.Router();
const upload = multer();

const assignmentSchema = z.object({
  title: z.string().min(1),
  subject: z.string().min(1),
  classGrade: z.string().min(1),
  dueDate: z.string().refine((val) => !isNaN(Date.parse(val)), 'Invalid date'),
  questionTypes: z.array(z.string().min(1)),
  numberOfQuestions: z.coerce.number().int().min(1),
  totalMarks: z.coerce.number().int().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']),
  additionalInstructions: z.string().optional(),
});

// POST /api/assignments
router.post('/', upload.single('file'), async (req: Request & { file?: Express.Multer.File }, res: Response, next) => {
  try {
    const body = req.body;
    // Parse questionTypes[] from form-data
    if (typeof body.questionTypes === 'string') {
      body.questionTypes = [body.questionTypes];
    }
    const parsed = assignmentSchema.safeParse({
      ...body,
      questionTypes: Array.isArray(body.questionTypes) ? body.questionTypes : [],
      numberOfQuestions: body.numberOfQuestions,
      totalMarks: body.totalMarks,
    });
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten(), code: 400 });
    }
    let fileContent: string | undefined;
    if (req.file) {
      const pdfData = await pdf(req.file.buffer);
      fileContent = pdfData.text;
    }
    const assignment = await Assignment.create({
      ...parsed.data,
      dueDate: new Date(parsed.data.dueDate),
      fileContent,
      status: AssignmentStatus.PENDING,
      createdAt: new Date(),
    });
    await assessmentQueue.add('generate', { assignmentId: assignment._id.toString() });
    res.status(201).json({ assignmentId: assignment._id, message: 'Generation started' });
  } catch (err) {
    next(err);
  }
});

// GET /api/assignments/:id
router.get('/:id', async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ error: 'Assignment not found', code: 404 });
    res.json(assignment);
  } catch (err) {
    next(err);
  }
});

// GET /api/assignments/:id/paper
router.get('/:id/paper', async (req, res, next) => {
  try {
    const paper = await GeneratedPaper.findOne({ assignmentId: req.params.id });
    if (!paper) return res.status(404).json({ error: 'Paper not ready', code: 404 });
    res.json(paper);
  } catch (err) {
    next(err);
  }
});

// GET /api/assignments
router.get('/', async (req, res, next) => {
  try {
    const assignments = await Assignment.find().sort({ createdAt: -1 });
    res.json(assignments);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/assignments/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const assignment = await Assignment.findByIdAndDelete(req.params.id);
    if (!assignment) return res.status(404).json({ error: "Not found" });
    await GeneratedPaper.deleteMany({ assignmentId: req.params.id });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    next(err);
  }
});

export default router;
