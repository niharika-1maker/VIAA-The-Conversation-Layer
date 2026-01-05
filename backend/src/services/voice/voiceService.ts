import axios from 'axios';
import env from '../../config/env';

export interface VoiceOptions {
  text: string;
  voiceId?: string;
  language?: 'en' | 'hi';
  stability?: number;
  similarityBoost?: number;
}

export class VoiceService {
  private static ELEVENLABS_API_URL = 'https://api.elevenlabs.io/v1';

  /**
   * Generate speech from text using ElevenLabs
   */
  static async textToSpeech(options: VoiceOptions): Promise<Buffer> {
    if (!env.ELEVENLABS_API_KEY) {
      throw new Error('ElevenLabs API key not configured');
    }

    try {
      const voiceId = options.voiceId || this.getDefaultVoiceId(options.language || 'en');

      const response = await axios.post(
        `${this.ELEVENLABS_API_URL}/text-to-speech/${voiceId}`,
        {
          text: options.text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: options.stability || 0.5,
            similarity_boost: options.similarityBoost || 0.75,
          },
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': env.ELEVENLABS_API_KEY,
          },
          responseType: 'arraybuffer',
        }
      );

      return Buffer.from(response.data);
    } catch (error: any) {
      console.error('Error in text-to-speech:', error.response?.data || error.message);
      throw new Error('Failed to generate speech');
    }
  }

  /**
   * Get default voice ID based on language
   */
  private static getDefaultVoiceId(language: 'en' | 'hi'): string {
    // Default ElevenLabs voice IDs (you can customize these)
    const voices: Record<string, string> = {
      en_male: 'pNInz6obpgDQGcFmaJgB', // Adam
      en_female: 'EXAVITQu4vr4xnSDxMaL', // Bella
      hi_male: 'pNInz6obpgDQGcFmaJgB', // You can add Hindi voices
      hi_female: 'EXAVITQu4vr4xnSDxMaL',
    };

    // Default to English female voice
    return voices[`${language}_female`] || voices.en_female;
  }

  /**
   * Clone a voice from a sample (requires voice cloning subscription)
   */
  static async cloneVoice(name: string, sampleUrl: string): Promise<string> {
    if (!env.ELEVENLABS_API_KEY) {
      throw new Error('ElevenLabs API key not configured');
    }

    try {
      // This is a simplified version - actual implementation would require
      // uploading the audio file and creating a voice clone
      // This would need to be implemented based on ElevenLabs voice cloning API

      throw new Error('Voice cloning not yet implemented');
    } catch (error) {
      console.error('Error cloning voice:', error);
      throw new Error('Failed to clone voice');
    }
  }

  /**
   * List available voices
   */
  static async listVoices(): Promise<any[]> {
    if (!env.ELEVENLABS_API_KEY) {
      return this.getDefaultVoices();
    }

    try {
      const response = await axios.get(`${this.ELEVENLABS_API_URL}/voices`, {
        headers: {
          'xi-api-key': env.ELEVENLABS_API_KEY,
        },
      });

      return response.data.voices || [];
    } catch (error) {
      console.error('Error listing voices:', error);
      return this.getDefaultVoices();
    }
  }

  private static getDefaultVoices(): any[] {
    return [
      {
        voice_id: 'pNInz6obpgDQGcFmaJgB',
        name: 'Adam (Male, English)',
        category: 'premade',
        language: 'en',
        gender: 'male',
      },
      {
        voice_id: 'EXAVITQu4vr4xnSDxMaL',
        name: 'Bella (Female, English)',
        category: 'premade',
        language: 'en',
        gender: 'female',
      },
    ];
  }
}

