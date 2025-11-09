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
    body('title').notEmpty().trim(),
    body('content').notEmpty(),
    body('companyId').notEmpty(),
    body('category').optional(),
    body('tags').optional().isArray(),
    validate,
  ],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { title, content, companyId, category, tags } = req.body;

      const note = await prisma.note.create({
        data: {
          title,
          content,
          companyId,
          authorId: req.user!.id,
          category,
          tags: tags || [],
        },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      res.status(201).json({ status: 'success', data: { note } });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/company/:companyId', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const notes = await prisma.note.findMany({
      where: {
        companyId: req.params.companyId,
        isArchived: false,
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    res.status(200).json({ status: 'success', data: { notes } });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const note = await prisma.note.update({
      where: { id: req.params.id },
      data: req.body,
    });

    res.status(200).json({ status: 'success', data: { note } });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await prisma.note.delete({
      where: { id: req.params.id },
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
