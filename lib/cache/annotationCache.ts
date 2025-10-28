import crypto from 'crypto';

export function hashImages(images: string[]): string {
  const hash = crypto.createHash('sha256');
  images.forEach(img => hash.update(img));
  return hash.digest('hex');
}