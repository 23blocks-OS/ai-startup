import { Router } from 'express';
import { body } from 'express-validator';
import * as aiController from '../controllers/ai.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

router.use(authenticate);

router.post(
  '/sessions',
  [
    body('companyId').notEmpty(),
    body('type').notEmpty(),
    body('title').notEmpty(),
    validate,
  ],
  aiController.createSession
);

router.get('/sessions/company/:companyId', aiController.getSessions);

router.get('/sessions/:sessionId', aiController.getSession);

router.post(
  '/sessions/:sessionId/chat',
  [body('message').notEmpty(), validate],
  aiController.chat
);

router.post(
  '/explore-idea',
  [
    body('companyId').notEmpty(),
    body('ideaDescription').notEmpty(),
    validate,
  ],
  aiController.exploreIdea
);

router.post(
  '/generate-business-plan',
  [
    body('companyId').notEmpty(),
    body('companyInfo').isObject(),
    validate,
  ],
  aiController.generateBusinessPlan
);

router.post(
  '/analyze-market',
  [
    body('companyId').notEmpty(),
    body('marketInfo').notEmpty(),
    validate,
  ],
  aiController.analyzeMarket
);

router.post(
  '/plan-exit-strategy',
  [
    body('companyId').notEmpty(),
    body('companyData').isObject(),
    validate,
  ],
  aiController.planExitStrategy
);

export default router;
