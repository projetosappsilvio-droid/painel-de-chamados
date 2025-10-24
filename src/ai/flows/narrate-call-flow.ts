'use server';
/**
 * @fileOverview Flow to convert text to speech for call narration.
 *
 * - narrateCall - A function that takes text and returns a WAV audio data URI.
 */

import { ai } from '@/ai/genkit';
import { googleAI, type SpeechConfig } from '@genkit-ai/google-genai';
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

// Define uma lista de configurações de voz para fallback
const voiceConfigs: SpeechConfig[] = [
    {
        voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Achernar' }, // Voz primária (amigável, clara)
        },
    },
    {
        voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' }, // Voz secundária/fallback
        },
    },
];


// Define the Genkit flow for text-to-speech
const narrateCallFlow = ai.defineFlow(
  {
    name: 'narrateCallFlow',
    inputSchema: z.string(),
    outputSchema: NarrateCallOutputSchema,
  },
  async (query) => {
    
    for (const speechConfig of voiceConfigs) {
        try {
            console.log(`Tentando gerar áudio com a voz: ${speechConfig.voiceConfig?.prebuiltVoiceConfig?.voiceName}`);
            const { media } = await ai.generate({
                model: googleAI.model('gemini-2.5-flash-preview-tts'),
                config: {
                    responseModalities: ['AUDIO'],
                    speechConfig,
                },
                prompt: query,
            });

            if (!media || !media.url) {
                throw new Error('Nenhuma mídia retornada do modelo TTS.');
            }

            const audioBuffer = Buffer.from(
                media.url.substring(media.url.indexOf(',') + 1),
                'base64'
            );

            const wavBase64 = await toWav(audioBuffer);

            // Se a geração foi bem-sucedida, retorna o resultado e sai do loop
            return {
                media: `data:audio/wav;base64,${wavBase64}`,
            };

        } catch (error: any) {
            // Verifica se o erro é de cota excedida (ou recurso esgotado)
            const isQuotaError = error.message && (error.message.includes('429') || error.message.includes('RESOURCE_EXHAUSTED'));

            if (isQuotaError) {
                console.warn(`Cota excedida para a voz ${speechConfig.voiceConfig?.prebuiltVoiceConfig?.voiceName}. Tentando próxima voz.`);
                // Continua para a próxima iteração do loop para tentar a próxima voz
                continue;
            } else {
                // Se for outro tipo de erro, lança a exceção imediatamente
                console.error("Erro inesperado ao gerar narração:", error.message);
                throw error;
            }
        }
    }

    // Se todas as vozes falharam (por exemplo, todas com cota excedida)
    throw new Error('Todas as APIs de voz falharam ao gerar a narração.');
  }
);

// Export a wrapper function to be used in the application
export async function narrateCall(text: string) {
  return narrateCallFlow(text);
}
