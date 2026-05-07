/**
 * Adapter registry — single discovery point for all direct-fetch providers.
 *
 * Keeps `isConfigured()` lazy so adding a key without restart picks up new
 * providers automatically.
 */
import type { TTSHandler, VideoGenHandler, AvatarHandler, MusicGenHandler, DistributionHandler } from './_types.ts';

interface Registry {
  tts: Map<string, TTSHandler>;
  video: Map<string, VideoGenHandler>;
  avatar: Map<string, AvatarHandler>;
  music: Map<string, MusicGenHandler>;
  distribution: Map<string, DistributionHandler>;
}

const registry: Registry = {
  tts: new Map(),
  video: new Map(),
  avatar: new Map(),
  music: new Map(),
  distribution: new Map(),
};

export function registerTTS(name: string, h: TTSHandler): void { registry.tts.set(name, h); }
export function registerVideo(name: string, h: VideoGenHandler): void { registry.video.set(name, h); }
export function registerAvatar(name: string, h: AvatarHandler): void { registry.avatar.set(name, h); }
export function registerMusic(name: string, h: MusicGenHandler): void { registry.music.set(name, h); }
export function registerDistribution(name: string, h: DistributionHandler): void { registry.distribution.set(name, h); }

export function getTTS(name: string): TTSHandler | undefined { return registry.tts.get(name); }
export function getVideo(name: string): VideoGenHandler | undefined { return registry.video.get(name); }
export function getAvatar(name: string): AvatarHandler | undefined { return registry.avatar.get(name); }
export function getMusic(name: string): MusicGenHandler | undefined { return registry.music.get(name); }
export function getDistribution(name: string): DistributionHandler | undefined { return registry.distribution.get(name); }

export function listConfigured(): {
  tts: string[];
  video: string[];
  avatar: string[];
  music: string[];
  distribution: string[];
} {
  return {
    tts: [...registry.tts.entries()].filter(([, h]) => h.isConfigured()).map(([n]) => n),
    video: [...registry.video.entries()].filter(([, h]) => h.isConfigured()).map(([n]) => n),
    avatar: [...registry.avatar.entries()].filter(([, h]) => h.isConfigured()).map(([n]) => n),
    music: [...registry.music.entries()].filter(([, h]) => h.isConfigured()).map(([n]) => n),
    distribution: [...registry.distribution.entries()].filter(([, h]) => h.isConfigured()).map(([n]) => n),
  };
}
