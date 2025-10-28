import crypto from 'crypto';

export function hashCaption(image: string, contextText?: string): string {
  const hash = crypto.createHash('sha256');
  hash.update(image);
  if (contextText) {
    hash.update(contextText);
  }
  return hash.digest('hex');
}

export const CAPTION_CACHE_TTL = 30 * 24 * 60 * 60; // 30 days in seconds