import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';

const router = Router();

router.use(authenticate);

router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { companyId, ...data } = req.body;

    const businessPlan = await prisma.businessPlan.upsert({
      where: { companyId },
      create: { companyId, ...data },
      update: data,
    });

    res.status(200).json({ status: 'success', data: { businessPlan } });
  } catch (error) {
    next(error);
  }
});

router.get('/company/:companyId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const businessPlan = await prisma.businessPlan.findUnique({
      where: { companyId: req.params.companyId },
    });

    res.status(200).json({ status: 'success', data: { businessPlan } });
  } catch (error) {
    next(error);
  }
});

export default router;
