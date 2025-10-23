'use server';
/**
 * @fileOverview Flow to convert text to speech for call narration.
 *
 * - narrateCall - A function that takes text and returns a WAV audio data URI.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'zod';
import wav from 'wav';

// Define the output schema for the flow
const NarrateCallOutputSchema = z.object({
  media: z.string().describe('The base64 encoded WAV audio data URI.'),
});

// Helper function to convert PCM buffer to WAV base64 string
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

// Define the Genkit flow for text-to-speech
const narrateCallFlow = ai.defineFlow(
  {
    name: 'narrateCallFlow',
    inputSchema: z.string(),
    outputSchema: NarrateCallOutputSchema,
  },
  async (query) => {
    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Achernar' }, // A friendly, clear voice
          },
        },
      },
      prompt: query,
    });

    if (!media || !media.url) {
      throw new Error('No media returned from TTS model.');
    }

    // The returned URL is a base64 data URI for the PCM audio
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    // Convert the PCM audio to WAV format
    const wavBase64 = await toWav(audioBuffer);

    return {
      media: `data:audio/wav;base64,${wavBase64}`,
    };
  }
);

// Export a wrapper function to be used in the application
export async function narrateCall(text: string) {
  return narrateCallFlow(text);
}
