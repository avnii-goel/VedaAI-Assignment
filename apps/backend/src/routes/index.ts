import express from 'express';
import assignmentsRouter from './assignments';

const router = express.Router();

router.use('/assignments', assignmentsRouter);

export default router;
