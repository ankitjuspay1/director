/**
 * ElevenLabs TTS adapter conforming to our TTSHandler interface.
 * Backwards-compatible with `src/voiceover/elevenlabs.ts` shape.
 */
import { generate as legacyGenerate } from '../../voiceover/elevenlabs.ts';
import type { TTSHandler, TTSOptions, TTSResult } from '../_types.ts';
import fs from 'fs/promises';

export class ElevenLabsTTSAdapter implements TTSHandler {
  readonly name = 'elevenlabs';
  readonly maxTextLength = 5000;

  isConfigured(): boolean {
    return !!process.env.ELEVENLABS_API_KEY;
  }

  async synthesize(text: string, options: TTSOptions): Promise<TTSResult> {
    const tmp = `/tmp/elevenlabs-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.mp3`;
    const t0 = Date.now();
    await legacyGenerate(text, tmp, {
      stability: typeof options.quality === 'string' && options.quality === 'hd' ? 0.7 : 0.55,
      similarityBoost: 0.8,
    });
    const buf = await fs.readFile(tmp);
    await fs.rm(tmp, { force: true });
    return {
      buffer: buf,
      format: 'mp3',
      size: buf.length,
      voice: options.voice,
      sampleRate: 44100,
      metadata: { latency: Date.now() - t0, provider: 'elevenlabs' },
    };
  }
}

export const elevenlabsTTSAdapter = new ElevenLabsTTSAdapter();
