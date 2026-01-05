import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { OpenAIService } from '../services/ai/openaiService';
import { z } from 'zod';

const router = Router();
router.use(authenticate);

const querySchema = z.object({
  query: z.string().min(1),
  conversationHistory: z.array(z.object({
    role: z.enum(['assistant', 'user']),
    content: z.string(),
  })).optional(),
});

router.post('/query', async (req: AuthRequest, res) => {
  try {
    const { query, conversationHistory } = querySchema.parse(req.body);

    // Get user context
    const [campaignsCount, activeCampaigns, leadsCount, qualifiedLeads, recentCalls, user] = await Promise.all([
      prisma.campaign.count({ where: { userId: req.userId } }),
      prisma.campaign.count({ where: { userId: req.userId, status: 'ACTIVE' } }),
      prisma.lead.count({ where: { userId: req.userId } }),
      prisma.lead.count({ where: { userId: req.userId, interestLevel: { in: ['INTERESTED', 'VERY_INTERESTED'] } } }),
      prisma.call.count({ where: { userId: req.userId, createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } }),
      prisma.user.findUnique({ where: { id: req.userId }, select: { credits: true } }),
    ]);

    const userContext = {
      campaignsCount,
      activeCampaignsCount: activeCampaigns,
      leadsCount,
      qualifiedLeadsCount: qualifiedLeads,
      recentCallsCount: recentCalls,
      credits: user?.credits || 0,
    };

    const response = await OpenAIService.salesAssistant(query, userContext, conversationHistory);

    res.json({ response });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to get assistant response', message: error.message });
  }
});

export default router;

