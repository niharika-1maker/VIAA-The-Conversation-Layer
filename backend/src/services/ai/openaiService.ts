import OpenAI from 'openai';
import env from '../../config/env';

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
});

export class OpenAIService {
  /**
   * Generate a sales script based on user requirements
   */
  static async generateScript(prompt: string, context?: any): Promise<string> {
    try {
      const systemPrompt = `You are an expert sales script writer specializing in real estate and sales calls in India. 
Create engaging, natural, and effective sales scripts that:
1. Sound conversational and human-like
2. Include opening pitches, qualification questions, and conditional branching
3. Are optimized for Hindi/English bilingual audiences
4. Follow best practices for sales calls

Return the script as a JSON structure with this format:
{
  "opening": "Opening line",
  "qualification": [
    {"question": "Question text", "responses": {"yes": "path_to_yes", "no": "path_to_no"}},
  ],
  "paths": {
    "interested": {"message": "...", "next": "..."},
    "not_interested": {"message": "...", "next": "..."}
  }
}`;

      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      });

      return completion.choices[0].message.content || '{}';
    } catch (error) {
      console.error('Error generating script:', error);
      throw new Error('Failed to generate script');
    }
  }

  /**
   * Process customer response and generate next AI response
   */
  static async processConversation(
    script: any,
    conversationHistory: Array<{ role: 'assistant' | 'user'; content: string }>,
    customerResponse: string,
    context?: any
  ): Promise<{ response: string; sentiment: 'positive' | 'neutral' | 'negative'; interestLevel: string }> {
    try {
      const systemPrompt = `You are a professional sales representative making a call. 
Your goal is to:
1. Have a natural, conversational dialogue
2. Qualify the lead
3. Determine interest level (very_interested, interested, neutral, not_interested, rejected)
4. Assess sentiment (positive, neutral, negative)
5. Guide the conversation based on the script structure

Be conversational, not robotic. Respond naturally to customer inputs.`;

      const messages = [
        { role: 'system' as const, content: systemPrompt },
        ...conversationHistory,
        { role: 'user' as const, content: customerResponse },
      ];

      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages,
        temperature: 0.8,
        response_format: { type: 'json_object' },
      });

      const result = JSON.parse(completion.choices[0].message.content || '{}');

      return {
        response: result.response || '',
        sentiment: result.sentiment || 'neutral',
        interestLevel: result.interestLevel || 'neutral',
      };
    } catch (error) {
      console.error('Error processing conversation:', error);
      throw new Error('Failed to process conversation');
    }
  }

  /**
   * Generate call summary and insights
   */
  static async generateCallSummary(
    transcript: string,
    metadata?: any
  ): Promise<{ summary: string; insights: string[]; recommendedActions: string[] }> {
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an expert sales analyst. Analyze call transcripts and provide summaries, insights, and recommended actions.',
          },
          {
            role: 'user',
            content: `Analyze this call transcript and provide:
1. A concise summary (2-3 sentences)
2. Key insights (bullet points)
3. Recommended next actions

Transcript:
${transcript}`,
          },
        ],
        temperature: 0.5,
        response_format: { type: 'json_object' },
      });

      return JSON.parse(completion.choices[0].message.content || '{}');
    } catch (error) {
      console.error('Error generating summary:', error);
      throw new Error('Failed to generate summary');
    }
  }

  /**
   * AI Sales Assistant - Context-aware responses
   */
  static async salesAssistant(
    userQuery: string,
    userContext: any, // User's campaigns, leads, calls, etc.
    conversationHistory?: Array<{ role: 'assistant' | 'user'; content: string }>
  ): Promise<string> {
    try {
      const contextSummary = `
User Context:
- Total Campaigns: ${userContext.campaignsCount || 0}
- Active Campaigns: ${userContext.activeCampaignsCount || 0}
- Total Leads: ${userContext.leadsCount || 0}
- Qualified Leads: ${userContext.qualifiedLeadsCount || 0}
- Recent Calls: ${userContext.recentCallsCount || 0}
- Available Credits: ${userContext.credits || 0}
`;

      const messages = [
        {
          role: 'system' as const,
          content: `You are VIAA's AI Sales Assistant. You have complete knowledge of the user's account, campaigns, calls, and leads.
You help users:
1. Understand their campaign performance
2. Identify promising leads
3. Suggest follow-up strategies
4. Optimize their scripts and campaigns
5. Answer questions about using the platform

Be helpful, insightful, and actionable. Use the user's data to provide personalized recommendations.`,
        },
        ...(conversationHistory || []),
        { role: 'user' as const, content: contextSummary + '\n\nUser Question: ' + userQuery },
      ];

      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages,
        temperature: 0.7,
      });

      return completion.choices[0].message.content || 'I apologize, but I could not generate a response.';
    } catch (error) {
      console.error('Error in sales assistant:', error);
      throw new Error('Failed to get assistant response');
    }
  }
}

