import { Queue, Worker, Job } from 'bullmq';
import redis from '../../config/redis';
import { CallService } from '../calling/callService';
import logger from '../../utils/logger';

export const callQueue = new Queue('calls', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      age: 3600, // Keep completed jobs for 1 hour
      count: 1000,
    },
    removeOnFail: {
      age: 86400, // Keep failed jobs for 24 hours
    },
  },
});

export interface CallJobData {
  campaignId: string;
  contactId: string;
  scriptId: string;
  voiceId?: string;
  language?: 'en' | 'hi';
  delay?: number; // Delay in milliseconds before making the call
}

/**
 * Add a call to the queue
 */
export async function addCallToQueue(data: CallJobData): Promise<Job> {
  const job = await callQueue.add('process-call', data, {
    delay: data.delay || 0,
    jobId: `${data.campaignId}-${data.contactId}`,
  });
  logger.info(`Call added to queue: ${job.id}`);
  return job;
}

/**
 * Add multiple calls to queue (for parallel calling)
 */
export async function addCallsToQueue(calls: CallJobData[]): Promise<Job[]> {
  const jobs = await Promise.all(
    calls.map((call, index) =>
      callQueue.add('process-call', call, {
        delay: call.delay || index * 100, // Stagger calls by 100ms
        jobId: `${call.campaignId}-${call.contactId}`,
      })
    )
  );
  logger.info(`Added ${jobs.length} calls to queue`);
  return jobs;
}

/**
 * Process call worker
 */
export const callWorker = new Worker<CallJobData>(
  'calls',
  async (job: Job<CallJobData>) => {
    logger.info(`Processing call job: ${job.id}`);

    try {
      await CallService.initiateCall({
        campaignId: job.data.campaignId,
        contactId: job.data.contactId,
        scriptId: job.data.scriptId,
        voiceId: job.data.voiceId,
        language: job.data.language,
      });

      logger.info(`Call job completed: ${job.id}`);
      return { success: true };
    } catch (error: any) {
      logger.error(`Call job failed: ${job.id}`, error);
      throw error;
    }
  },
  {
    connection: redis,
    concurrency: 50, // Process up to 50 calls concurrently
    limiter: {
      max: 100, // Max 100 calls per
      duration: 60000, // 60 seconds (rate limiting)
    },
  }
);

callWorker.on('completed', (job) => {
  logger.info(`Call job ${job.id} completed successfully`);
});

callWorker.on('failed', (job, err) => {
  logger.error(`Call job ${job?.id} failed:`, err);
});

// Cleanup on shutdown
process.on('SIGTERM', async () => {
  await callWorker.close();
  await callQueue.close();
  await redis.quit();
});

