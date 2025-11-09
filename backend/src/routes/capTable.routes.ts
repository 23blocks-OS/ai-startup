import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  [body('companyId').notEmpty(), body('totalShares').isNumeric(), validate],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { companyId, totalShares } = req.body;

      const capTable = await prisma.capTable.create({
        data: {
          companyId,
          totalShares,
        },
      });

      res.status(201).json({ status: 'success', data: { capTable } });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/company/:companyId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const capTable = await prisma.capTable.findUnique({
      where: { companyId: req.params.companyId },
      include: {
        stakeholders: true,
        rounds: {
          orderBy: { date: 'asc' },
        },
      },
    });

    res.status(200).json({ status: 'success', data: { capTable } });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/:capTableId/stakeholders',
  [
    body('name').notEmpty(),
    body('type').notEmpty(),
    body('shares').isNumeric(),
    body('percentage').isNumeric(),
    validate,
  ],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { capTableId } = req.params;
      const stakeholder = await prisma.stakeholder.create({
        data: {
          ...req.body,
          capTableId,
        },
      });

      res.status(201).json({ status: 'success', data: { stakeholder } });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/:capTableId/rounds',
  [
    body('name').notEmpty(),
    body('type').notEmpty(),
    body('amount').isNumeric(),
    body('valuation').isNumeric(),
    body('date').isISO8601(),
    validate,
  ],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { capTableId } = req.params;
      const round = await prisma.fundingRound.create({
        data: {
          ...req.body,
          capTableId,
        },
      });

      res.status(201).json({ status: 'success', data: { round } });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
