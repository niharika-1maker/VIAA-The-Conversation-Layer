import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { z } from 'zod';
import { OpenAIService } from '../services/ai/openaiService';

const router = Router();
router.use(authenticate);

const createScriptSchema = z.object({
  name: z.string().min(1),
  content: z.string().min(1),
  isAIGenerated: z.boolean().default(false),
});

const generateScriptSchema = z.object({
  name: z.string().min(1),
  prompt: z.string().min(10),
  context: z.record(z.any()).optional(),
});

// Get all scripts
router.get('/', async (req: AuthRequest, res) => {
  try {
    const scripts = await prisma.script.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ scripts });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch scripts' });
  }
});

// Get single script
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const script = await prisma.script.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!script) {
      return res.status(404).json({ error: 'Script not found' });
    }

    res.json({ script });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch script' });
  }
});

// Create script
router.post('/', async (req: AuthRequest, res) => {
  try {
    const data = createScriptSchema.parse(req.body);

    const script = await prisma.script.create({
      data: {
        ...data,
        userId: req.userId!,
      },
    });

    res.status(201).json({ script });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to create script' });
  }
});

// Generate script using AI
router.post('/generate', async (req: AuthRequest, res) => {
  try {
    const data = generateScriptSchema.parse(req.body);

    const scriptContent = await OpenAIService.generateScript(data.prompt, data.context);

    const script = await prisma.script.create({
      data: {
        name: data.name,
        content: scriptContent,
        isAIGenerated: true,
        userId: req.userId!,
      },
    });

    res.status(201).json({ script });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to generate script', message: error.message });
  }
});

// Update script
router.patch('/:id', async (req: AuthRequest, res) => {
  try {
    const script = await prisma.script.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!script) {
      return res.status(404).json({ error: 'Script not found' });
    }

    const updated = await prisma.script.update({
      where: { id: req.params.id },
      data: req.body,
    });

    res.json({ script: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update script' });
  }
});

// Delete script
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const script = await prisma.script.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    });

    if (!script) {
      return res.status(404).json({ error: 'Script not found' });
    }

    await prisma.script.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Script deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete script' });
  }
});

export default router;

