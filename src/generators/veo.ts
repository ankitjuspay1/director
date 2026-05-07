/**
 * Google Veo 3.1 video generator via `NeuroLink.generate({output: {mode: 'video'}})`.
 *
 * Veo is image-to-video. Provide an `inputImage` (Buffer or path); if omitted,
 * NeuroLink will derive a keyframe from the prompt automatically.
 *
 * Requires GOOGLE_CLOUD_PROJECT and GOOGLE_APPLICATION_CREDENTIALS.
 */
import fs from 'fs/promises';
import path from 'path';
import type { NeuroLink } from '@juspay/neurolink';

export interface VeoOptions {
  /** Duration in seconds — Veo 3.1 supports 4, 6, or 8. Defaults to 8. */
  duration?: 4 | 6 | 8;
  /** "16:9" landscape or "9:16" portrait. Defaults to "16:9". */
  aspectRatio?: '16:9' | '9:16';
  /** Output resolution — "720p" or "1080p". Defaults to "1080p". */
  resolution?: '720p' | '1080p';
  /** Generate audio track. Defaults to true. */
  generateAudio?: boolean;
  /** Optional input image (Buffer or path). */
  inputImage?: Buffer | string;
  /** Vertex AI region override (defaults to env VERTEX_LOCATION or us-central1). */
  region?: string;
}

export async function generateClip(
  nl: NeuroLink,
  prompt: string,
  outputPath: string,
  options: VeoOptions = {},
): Promise<string> {
  const aspectRatio = options.aspectRatio ?? '16:9';
  const length = (options.duration ?? 8) as 4 | 6 | 8;
  const region = options.region ?? process.env.VERTEX_LOCATION ?? 'us-central1';

  const images: Array<Buffer | string> = [];
  if (Buffer.isBuffer(options.inputImage)) images.push(options.inputImage);
  else if (typeof options.inputImage === 'string') images.push(await fs.readFile(options.inputImage));

  console.log(`[Veo] Generating ${length}s ${aspectRatio} clip: ${prompt.slice(0, 60)}...`);
  const result = await nl.generate({
    input: { text: prompt, images: images.length ? images : undefined },
    provider: 'vertex',
    region,
    output: {
      mode: 'video',
      video: {
        resolution: options.resolution ?? '1080p',
        length,
        aspectRatio,
        audio: options.generateAudio ?? true,
      },
    },
  });

  const buf = result.video?.data;
  if (!buf) throw new Error('Veo returned no video buffer');
  const out = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, out);
  console.log(`[Veo] Saved: ${outputPath} (${(out.length / 1024).toFixed(0)} KB)`);
  return outputPath;
}
