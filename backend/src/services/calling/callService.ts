import twilio from 'twilio';
import env from '../../config/env';
import prisma from '../../config/database';
import { VoiceService } from '../voice/voiceService';
import { OpenAIService } from '../ai/openaiService';
import logger from '../../utils/logger';

const twilioClient = env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN
  ? twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN)
  : null;

export interface CallConfig {
  campaignId: string;
  contactId: string;
  scriptId: string;
  voiceId?: string;
  language?: 'en' | 'hi';
}

export class CallService {
  /**
   * Initiate a single outbound call
   */
  static async initiateCall(config: CallConfig): Promise<string> {
    if (!twilioClient) {
      throw new Error('Twilio not configured');
    }

    try {
      const contact = await prisma.contact.findUnique({
        where: { id: config.contactId },
        include: { campaign: true },
      });

      if (!contact) {
        throw new Error('Contact not found');
      }

      // Create call record
      const call = await prisma.call.create({
        data: {
          userId: contact.campaign.userId,
          campaignId: config.campaignId,
          contactId: config.contactId,
          status: 'PENDING',
        },
      });

      // Initiate Twilio call
      const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3001';
      const twilioCall = await twilioClient.calls.create({
        to: contact.phone,
        from: env.TWILIO_PHONE_NUMBER || '+1234567890',
        url: `${apiBaseUrl}/api/calls/twiml/${call.id}`,
        statusCallback: `${apiBaseUrl}/api/calls/status/${call.id}`,
        statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
        record: true,
      });

      // Update call with Twilio SID
      await prisma.call.update({
        where: { id: call.id },
        data: {
          metadata: {
            twilioCallSid: twilioCall.sid,
            twilioStatus: twilioCall.status,
          },
        },
      });

      logger.info(`Call initiated: ${call.id} -> ${contact.phone}`);
      return call.id;
    } catch (error: any) {
      logger.error('Error initiating call:', error);
      throw new Error(`Failed to initiate call: ${error.message}`);
    }
  }

  /**
   * Generate TwiML for Twilio call
   */
  static async generateTwiML(callId: string): Promise<string> {
    const call = await prisma.call.findUnique({
      where: { id: callId },
      include: {
        contact: true,
        campaign: {
          include: {
            script: true,
          },
        },
      },
    });

    if (!call || !call.campaign.script) {
      throw new Error('Call or script not found');
    }

    const script = JSON.parse(call.campaign.script.content);
    const openingText = script.opening || 'Hello, this is a call from our company.';

    // For now, return simple TwiML that plays a greeting
    // In production, this would integrate with voice synthesis and real-time conversation
    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="alice" language="en-IN">${openingText}</Say>
  <Record maxLength="3600" recordingStatusCallback="/api/calls/recording/${callId}"/>
</Response>`;
  }

  /**
   * Handle call status updates from Twilio
   */
  static async updateCallStatus(callId: string, status: string, duration?: number): Promise<void> {
    try {
      const statusMap: Record<string, any> = {
        'initiated': 'RINGING',
        'ringing': 'RINGING',
        'answered': 'IN_PROGRESS',
        'completed': 'COMPLETED',
        'busy': 'BUSY',
        'no-answer': 'NO_ANSWER',
        'failed': 'FAILED',
        'canceled': 'FAILED',
      };

      const dbStatus = statusMap[status.toLowerCase()] || 'FAILED';

      await prisma.call.update({
        where: { id: callId },
        data: {
          status: dbStatus,
          duration: duration || undefined,
          endedAt: dbStatus === 'COMPLETED' || dbStatus === 'FAILED' ? new Date() : undefined,
          metadata: {
            twilioStatus: status,
          },
        },
      });

      // If call completed, create/update lead
      if (dbStatus === 'COMPLETED') {
        await this.createOrUpdateLead(callId);
      }

      logger.info(`Call status updated: ${callId} -> ${dbStatus}`);
    } catch (error: any) {
      logger.error('Error updating call status:', error);
    }
  }

  /**
   * Create or update lead based on call
   */
  private static async createOrUpdateLead(callId: string): Promise<void> {
    try {
      const call = await prisma.call.findUnique({
        where: { id: callId },
        include: { contact: true },
      });

      if (!call) return;

      const interestLevel = call.interestLevel || 'NEUTRAL';

      await prisma.lead.upsert({
        where: {
          contactId_campaignId: {
            contactId: call.contactId,
            campaignId: call.campaignId,
          },
        },
        update: {
          interestLevel,
          score: this.calculateLeadScore(interestLevel),
          status: interestLevel === 'REJECTED' || interestLevel === 'NOT_INTERESTED' ? 'LOST' : 'CONTACTED',
        },
        create: {
          userId: call.userId,
          campaignId: call.campaignId,
          contactId: call.contactId,
          status: interestLevel === 'REJECTED' || interestLevel === 'NOT_INTERESTED' ? 'LOST' : 'CONTACTED',
          interestLevel,
          score: this.calculateLeadScore(interestLevel),
        },
        update: {
          interestLevel,
          score: this.calculateLeadScore(interestLevel),
          status: interestLevel === 'REJECTED' || interestLevel === 'NOT_INTERESTED' ? 'LOST' : 'CONTACTED',
        },
      });
    } catch (error: any) {
      logger.error('Error creating/updating lead:', error);
    }
  }

  /**
   * Calculate lead score based on interest level
   */
  private static calculateLeadScore(interestLevel: string): number {
    const scores: Record<string, number> = {
      VERY_INTERESTED: 90,
      INTERESTED: 70,
      NEUTRAL: 50,
      NOT_INTERESTED: 20,
      REJECTED: 0,
    };
    return scores[interestLevel] || 50;
  }

  /**
   * Process call recording
   */
  static async processRecording(callId: string, recordingUrl: string, duration: number): Promise<void> {
    try {
      await prisma.recording.create({
        data: {
          userId: (await prisma.call.findUnique({ where: { id: callId } }))?.userId || '',
          callId,
          url: recordingUrl,
          duration,
        },
      });

      // TODO: Process recording for transcription and analysis
      logger.info(`Recording processed: ${callId}`);
    } catch (error: any) {
      logger.error('Error processing recording:', error);
    }
  }
}

