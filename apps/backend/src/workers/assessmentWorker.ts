import { Worker, Job } from 'bullmq';
import { Assignment, AssignmentStatus } from '../models/assignment.model';
import { GeneratedPaper } from '../models/generatedPaper.model';
import { generatePaperWithAI } from '../services/aiService';
import wss, { broadcast } from '../config/wsServer';
import mongoose from 'mongoose';
import redis from '../config/redis';

const worker = new Worker(
  'assessment-generation',
  async (job: Job) => {
    const { assignmentId } = job.data;
    if (!assignmentId) throw new Error('Missing assignmentId');
    let status: AssignmentStatus = AssignmentStatus.PROCESSING;
    let paperId: string | undefined;
    try {
      await Assignment.findByIdAndUpdate(assignmentId, { status });
      const assignment = await Assignment.findById(assignmentId);
      if (!assignment) throw new Error('Assignment not found');
      const paperData = await generatePaperWithAI(assignment);
      const paper = await GeneratedPaper.create({
        assignmentId: assignment._id,
        sections: paperData.sections,
      });
      paperId = paper._id.toString();
      status = AssignmentStatus.COMPLETED;
      await Assignment.findByIdAndUpdate(assignmentId, { status });
      broadcast({ type: 'JOB_UPDATE', assignmentId, status, paperId });
    } catch (err: any) {
      console.error('[Worker] Caught error:', err?.message);
      console.error('[Worker] Stack:', err?.stack);
      status = AssignmentStatus.FAILED;
      await Assignment.findByIdAndUpdate(assignmentId, { status });
      broadcast({ type: 'JOB_UPDATE', assignmentId, status });
      throw err;
    }
  },
  { connection: redis.options as any }
);

worker.on('completed', (job) => {
  // Optionally log or handle completed jobs
});
worker.on('failed', (job, err) => {
  console.error('[Worker] Job failed:', err?.message);
  console.error('[Worker] Full error:', err);
});

export default worker;
