/**
 * Google Cloud TTS via `NeuroLink.generate({tts: {...}})`.
 *
 * Sends a short prompt that asks the model to repeat the input verbatim and
 * lets NeuroLink's TTS post-step synthesize Google Neural2 audio. Returns the
 * raw audio buffer written to disk.
 *
 * Requires GOOGLE_APPLICATION_CREDENTIALS pointing to a service account key
 * with the Cloud Text-to-Speech API enabled.
 */
import fs from 'fs/promises';
import path from 'path';
import type { NeuroLink } from '@juspay/neurolink';

export async function generate(
  nl: NeuroLink,
  text: string,
  outputPath: string,
  options: { voice?: string; speed?: number; pitch?: number; format?: 'mp3' | 'wav' | 'ogg' | 'opus' } = {},
): Promise<string> {
  const result = await nl.generate({
    input: { text },
    provider: 'google-ai',
    tts: {
      enabled: true,
      useAiResponse: false,
      voice: options.voice ?? 'en-US-Neural2-D',
      speed: options.speed ?? 1.0,
      pitch: options.pitch ?? 0,
      format: options.format ?? 'mp3',
    },
  });
  if (!result.audio?.buffer) throw new Error('Google TTS returned no audio buffer');
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, result.audio.buffer);
  console.log(`[Google TTS] Saved: ${outputPath} (${(result.audio.buffer.length / 1024).toFixed(0)} KB)`);
  return outputPath;
}
