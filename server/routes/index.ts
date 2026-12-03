import { Router } from 'express';
import { healthRouter } from './health.routes.ts';
import { studentsRouter } from './students.routes.ts';
import { analyticsRouter } from './analytics.routes.ts';
import { riskRouter } from './risk.routes.ts';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/students', studentsRouter);
apiRouter.use('/analytics', analyticsRouter);
apiRouter.use('/risk', riskRouter);


