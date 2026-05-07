/**
 * Unified provider interfaces for adapters that NeuroLink doesn't cover.
 * Mirrors NeuroLink's TTSHandler / VideoOutputOptions shape so we can later
 * register these with TTSProcessor or contribute them upstream.
 */

// ─── TTS ────────────────────────────────────────────────────
export interface TTSResult {
  buffer: Buffer;
  format: 'mp3' | 'wav' | 'ogg' | 'opus';
  size: number;
  duration?: number;
  voice?: string;
  sampleRate?: number;
  metadata?: { latency: number; provider?: string;[key: string]: unknown };
}

export interface TTSOptions {
  voice?: string;
  format?: 'mp3' | 'wav' | 'ogg' | 'opus';
  speed?: number;
  pitch?: number;
  volumeGainDb?: number;
  quality?: 'standard' | 'hd';
}

export interface TTSHandler {
  isConfigured(): boolean;
  synthesize(text: string, options: TTSOptions): Promise<TTSResult>;
  readonly name: string;
  readonly maxTextLength: number;
}

// ─── Video gen ──────────────────────────────────────────────
export interface VideoGenOptions {
  duration?: number; // seconds
  aspectRatio?: '16:9' | '9:16' | '1:1';
  resolution?: '720p' | '1080p';
  generateAudio?: boolean;
  inputImage?: Buffer | string; // path or buffer
  model?: string;
}

export interface VideoGenResult {
  data: Buffer;
  mediaType: 'video/mp4' | 'video/webm';
  duration?: number;
  width?: number;
  height?: number;
  metadata?: Record<string, unknown>;
}

export interface VideoGenHandler {
  isConfigured(): boolean;
  generate(prompt: string, options: VideoGenOptions): Promise<VideoGenResult>;
  readonly name: string;
}

// ─── Avatar lip-sync ────────────────────────────────────────
export interface AvatarOptions {
  resultFormat?: 'mp4' | 'webm';
  stitch?: boolean;
}

export interface AvatarResult {
  data: Buffer;
  mediaType: 'video/mp4' | 'video/webm';
}

export interface AvatarHandler {
  isConfigured(): boolean;
  generate(sourceImage: Buffer | string, audio: Buffer | string, options: AvatarOptions): Promise<AvatarResult>;
  readonly name: string;
}

// ─── Music gen ──────────────────────────────────────────────
export interface MusicGenOptions {
  duration?: number;
  format?: 'mp3' | 'wav';
  genre?: string;
  mood?: string;
}

export interface MusicGenResult {
  data: Buffer;
  mediaType: 'audio/mpeg' | 'audio/wav';
  duration?: number;
}

export interface MusicGenHandler {
  isConfigured(): boolean;
  generate(prompt: string, options: MusicGenOptions): Promise<MusicGenResult>;
  readonly name: string;
}

// ─── Distribution ───────────────────────────────────────────
export interface UploadOptions {
  publicPlayback?: boolean;
  passthrough?: string;
}

export interface UploadResult {
  assetId: string;
  playbackUrl?: string;
}

export interface DistributionHandler {
  isConfigured(): boolean;
  upload(videoPath: string, options: UploadOptions): Promise<UploadResult>;
  readonly name: string;
}
