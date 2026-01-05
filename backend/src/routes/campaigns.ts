import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { z } from 'zod';
import { addCallsToQueue } from '../services/queue/callQueue';

const router = Router();

router.use(authenticate);

const createCampaignSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  language: z.enum(['ENGLISH', 'HINDI', 'AUTO']).default('ENGLISH'),
  callType: z.enum(['IVR', 'INTERACTIVE']).default('INTERACTIVE'),
  scriptId: z.string().optional(),
  voiceId: z.string().optional(),
  maxCalls: z.number().int().positive().default(50),
});

// Get all campaigns
router.get('/', async (req: AuthRequest, res) => {
  try {
    const campaigns = await prisma.campaign.findMany({
      where: { userId: req.userId },
      include: {
        script: {
          select: { id: true, name: true },
        },
        _count: {
          select: {
            contacts: true,
            calls: true,
            leads: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ campaigns });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch campaigns' });
  }
});

// Get single campaign
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
      include: {
        script: true,
        contacts: true,
        _count: {
          select: {
            calls: true,
            leads: true,
          },
        },
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    res.json({ campaign });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch campaign' });
  }
});

// Create campaign
router.post('/', async (req: AuthRequest, res) => {
  try {
    const data = createCampaignSchema.parse(req.body);

    const campaign = await prisma.campaign.create({
      data: {
        ...data,
        userId: req.userId!,
      },
      include: {
        script: true,
      },
    });

    res.status(201).json({ campaign });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to create campaign' });
  }
});

// Update campaign
router.patch('/:id', async (req: AuthRequest, res) => {
  try {
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const updated = await prisma.campaign.update({
      where: { id: req.params.id },
      data: req.body,
    });

    res.json({ campaign: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update campaign' });
  }
});

// Start campaign
router.post('/:id/start', async (req: AuthRequest, res) => {
  try {
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
      include: {
        contacts: true,
        script: true,
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (!campaign.script) {
      return res.status(400).json({ error: 'Campaign must have a script to start' });
    }

    if (campaign.contacts.length === 0) {
      return res.status(400).json({ error: 'Campaign must have contacts to start' });
    }

    // Update campaign status
    await prisma.campaign.update({
      where: { id: req.params.id },
      data: {
        status: 'ACTIVE',
        startedAt: new Date(),
      },
    });

    // Add calls to queue
    const calls = campaign.contacts.slice(0, campaign.maxCalls).map((contact) => ({
      campaignId: campaign.id,
      contactId: contact.id,
      scriptId: campaign.scriptId!,
      voiceId: campaign.voiceId || undefined,
      language: campaign.language === 'HINDI' ? 'hi' : 'en',
    }));

    await addCallsToQueue(calls);

    res.json({ message: 'Campaign started', callsQueued: calls.length });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to start campaign', message: error.message });
  }
});

// Pause campaign
router.post('/:id/pause', async (req: AuthRequest, res) => {
  try {
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    await prisma.campaign.update({
      where: { id: req.params.id },
      data: { status: 'PAUSED' },
    });

    res.json({ message: 'Campaign paused' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to pause campaign' });
  }
});

// Delete campaign
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    await prisma.campaign.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Campaign deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete campaign' });
  }
});

export default router;

