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
  [
    body('name').notEmpty().trim(),
    body('description').optional().trim(),
    body('industry').optional().trim(),
    validate,
  ],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { name, description, industry } = req.body;

      const company = await prisma.company.create({
        data: {
          name,
          description,
          industry,
          members: {
            create: {
              userId: req.user!.id,
              role: 'OWNER',
            },
          },
        },
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });

      res.status(201).json({ status: 'success', data: { company } });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const companies = await prisma.company.findMany({
      where: {
        members: {
          some: {
            userId: req.user!.id,
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    res.status(200).json({ status: 'success', data: { companies } });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const company = await prisma.company.findFirst({
      where: {
        id: req.params.id,
        members: {
          some: {
            userId: req.user!.id,
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
              },
            },
          },
        },
        businessPlan: true,
        capTable: {
          include: {
            stakeholders: true,
            rounds: true,
          },
        },
        exitStrategy: true,
      },
    });

    if (!company) {
      return res.status(404).json({ status: 'error', message: 'Company not found' });
    }

    res.status(200).json({ status: 'success', data: { company } });
  } catch (error) {
    next(error);
  }
});

router.patch(
  '/:id',
  [
    body('name').optional().trim(),
    body('description').optional().trim(),
    body('industry').optional().trim(),
    body('stage').optional(),
    validate,
  ],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const company = await prisma.company.update({
        where: { id: req.params.id },
        data: req.body,
      });

      res.status(200).json({ status: 'success', data: { company } });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
