import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { CallService } from '../services/calling/callService';
import { VoiceResponse } from 'twilio/lib/twiml/VoiceResponse';

const router = Router();

// Twilio webhook routes (no auth required)
router.post('/twiml/:callId', async (req, res) => {
  try {
    const twiml = await CallService.generateTwiML(req.params.callId);
    res.type('text/xml');
    res.send(twiml);
  } catch (error: any) {
    res.status(500).send('Error generating TwiML');
  }
});

router.post('/status/:callId', async (req, res) => {
  try {
    await CallService.updateCallStatus(
      req.params.callId,
      req.body.CallStatus,
      parseInt(req.body.CallDuration || '0')
    );
    res.status(200).send('OK');
  } catch (error: any) {
    res.status(500).send('Error updating call status');
  }
});

router.post('/recording/:callId', async (req, res) => {
  try {
    await CallService.processRecording(
      req.params.callId,
      req.body.RecordingUrl,
      parseInt(req.body.RecordingDuration || '0')
    );
    res.status(200).send('OK');
  } catch (error: any) {
    res.status(500).send('Error processing recording');
  }
});

// Authenticated routes
router.use(authenticate);

// Get all calls
router.get('/', async (req: AuthRequest, res) => {
  try {
    const { campaignId, status, limit = '50', offset = '0' } = req.query;

    const calls = await prisma.call.findMany({
      where: {
        userId: req.userId,
        ...(campaignId && { campaignId: campaignId as string }),
        ...(status && { status: status as any }),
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

    res.json({ calls });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch calls' });
  }
});

// Get single call
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const call = await prisma.call.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
      include: {
        contact: true,
        campaign: true,
      },
    });

    if (!call) {
      return res.status(404).json({ error: 'Call not found' });
    }

    res.json({ call });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch call' });
  }
});

export default router;

