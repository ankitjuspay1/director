/**
 * OpenAI TTS adapter conforming to our TTSHandler interface.
 */
import type { TTSHandler, TTSOptions, TTSResult } from '../_types.ts';

const API_BASE = 'https://api.openai.com/v1';

export class OpenAITTSAdapter implements TTSHandler {
  readonly name = 'openai';
  readonly maxTextLength = 4096;

  isConfigured(): boolean {
    return !!process.env.OPENAI_API_KEY;
  }

  async synthesize(text: string, options: TTSOptions): Promise<TTSResult> {
    if (!this.isConfigured()) throw new Error('OPENAI_API_KEY not set');
    const t0 = Date.now();
    const r = await fetch(`${API_BASE}/audio/speech`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: options.quality === 'hd' ? 'tts-1-hd' : 'tts-1',
        input: text,
        voice: options.voice ?? 'alloy',
        response_format: options.format ?? 'mp3',
        speed: options.speed,
      }),
    });
    if (!r.ok) throw new Error(`OpenAI TTS ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const buf = Buffer.from(await r.arrayBuffer());
    return {
      buffer: buf,
      format: (options.format ?? 'mp3') as TTSResult['format'],
      size: buf.length,
      voice: options.voice ?? 'alloy',
      sampleRate: 24000,
      metadata: { latency: Date.now() - t0, provider: 'openai' },
    };
  }
}

export const openaiTTSAdapter = new OpenAITTSAdapter();
