/**
 * Adapter bootstrap — registers all adapters whose env keys are present.
 *
 * Idempotent: call once at process start (e.g., from runner) or import
 * lazily; subsequent calls are cheap.
 */
import { registerTTS, listConfigured } from './registry.ts';
import { elevenlabsTTSAdapter } from './elevenlabs/tts.ts';
import { openaiTTSAdapter } from './openai/tts.ts';

let initialized = false;

export function initializeAdapters(): { tts: string[]; video: string[]; avatar: string[]; music: string[]; distribution: string[] } {
  if (!initialized) {
    registerTTS('elevenlabs', elevenlabsTTSAdapter);
    registerTTS('openai', openaiTTSAdapter);
    initialized = true;
  }
  return listConfigured();
}

export * from './registry.ts';
export * from './_types.ts';
