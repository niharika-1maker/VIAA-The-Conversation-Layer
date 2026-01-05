import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { z } from 'zod';
import multer from 'multer';
import { parse } from 'csv-parse/sync';

const router = Router();
router.use(authenticate);

const upload = multer({ storage: multer.memoryStorage() });

const createContactSchema = z.object({
  campaignId: z.string(),
  name: z.string().optional(),
  phone: z.string().min(10),
  email: z.string().email().optional(),
  metadata: z.record(z.any()).optional(),
});

// Get contacts for a campaign
router.get('/campaign/:campaignId', async (req: AuthRequest, res) => {
  try {
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: req.params.campaignId,
        userId: req.userId,
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const contacts = await prisma.contact.findMany({
      where: { campaignId: req.params.campaignId },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ contacts });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

// Create single contact
router.post('/', async (req: AuthRequest, res) => {
  try {
    const data = createContactSchema.parse(req.body);

    const campaign = await prisma.campaign.findFirst({
      where: {
        id: data.campaignId,
        userId: req.userId,
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const contact = await prisma.contact.create({
      data: {
        campaignId: data.campaignId,
        name: data.name,
        phone: data.phone,
        email: data.email,
        metadata: data.metadata,
      },
    });

    res.status(201).json({ contact });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to create contact' });
  }
});

// Upload contacts via CSV
router.post('/upload', upload.single('file'), async (req: AuthRequest, res) => {
  try {
    const { campaignId } = req.body;

    if (!campaignId) {
      return res.status(400).json({ error: 'campaignId is required' });
    }

    const campaign = await prisma.campaign.findFirst({
      where: {
        id: campaignId,
        userId: req.userId,
      },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const csvContent = req.file.buffer.toString('utf-8');
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
    });

    const contacts = await Promise.all(
      records.map((record: any) =>
        prisma.contact.create({
          data: {
            campaignId,
            name: record.name || record.Name || null,
            phone: record.phone || record.Phone || record.mobile || record.Mobile,
            email: record.email || record.Email || null,
            metadata: record,
          },
        })
      )
    );

    res.status(201).json({
      message: `${contacts.length} contacts uploaded`,
      contacts,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to upload contacts', message: error.message });
  }
});

// Delete contact
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const contact = await prisma.contact.findFirst({
      where: { id: req.params.id },
      include: { campaign: true },
    });

    if (!contact || contact.campaign.userId !== req.userId) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    await prisma.contact.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Contact deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete contact' });
  }
});

export default router;

