import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../config/database';

const router = Router();
router.use(authenticate);

// Get all leads
router.get('/', async (req: AuthRequest, res) => {
  try {
    const { campaignId, status, interestLevel, limit = '100', offset = '0' } = req.query;

    const leads = await prisma.lead.findMany({
      where: {
        userId: req.userId,
        ...(campaignId && { campaignId: campaignId as string }),
        ...(status && { status: status as any }),
        ...(interestLevel && { interestLevel: interestLevel as any }),
      },
      include: {
        contact: true,
        campaign: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    });

    res.json({ leads });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

// Get single lead
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const lead = await prisma.lead.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
      include: {
        contact: true,
        campaign: true,
      },
    });

    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    res.json({ lead });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch lead' });
  }
});

// Update lead
router.patch('/:id', async (req: AuthRequest, res) => {
  try {
    const lead = await prisma.lead.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    const updated = await prisma.lead.update({
      where: { id: req.params.id },
      data: req.body,
    });

    res.json({ lead: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update lead' });
  }
});

export default router;

