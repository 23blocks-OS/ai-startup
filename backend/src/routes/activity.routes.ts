import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';

const router = Router();

router.use(authenticate);

router.get('/company/:companyId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const activities = await prisma.activity.findMany({
      where: {
        companyId: req.params.companyId,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50,
    });

    res.status(200).json({ status: 'success', data: { activities } });
  } catch (error) {
    next(error);
  }
});

export default router;
