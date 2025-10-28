/**
 * Optimized thumbnail extractor with video element pooling and batch processing
 */

export interface ThumbnailData {
  time: number;
  dataUrl: string;
}

/**
 * Video pool to reuse video elements
 */
class VideoPool {
  private videos: Map<string, HTMLVideoElement> = new Map();
  private loadingPromises: Map<string, Promise<HTMLVideoElement>> = new Map();
  
  async getVideo(src: string): Promise<HTMLVideoElement> {
    // Return existing video if available
    if (this.videos.has(src)) {
      return this.videos.get(src)!;
    }
    
    // Wait for ongoing loading if in progress
    if (this.loadingPromises.has(src)) {
      return this.loadingPromises.get(src)!;
    }
    
    // Create new loading promise
    const loadPromise = new Promise<HTMLVideoElement>((resolve, reject) => {
      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.preload = 'auto';
      
      const handleCanPlay = () => {
        video.removeEventListener('canplay', handleCanPlay);
        video.removeEventListener('error', handleError);
        this.videos.set(src, video);
        this.loadingPromises.delete(src);
        resolve(video);
      };
      
      const handleError = () => {
        video.removeEventListener('canplay', handleCanPlay);
        video.removeEventListener('error', handleError);
        this.loadingPromises.delete(src);
        reject(new Error('Failed to load video'));
      };
      
      video.addEventListener('canplay', handleCanPlay);
      video.addEventListener('error', handleError);
      video.src = src;
      video.load();
    });
    
    this.loadingPromises.set(src, loadPromise);
    return loadPromise;
  }
  
  dispose(src: string) {
    const video = this.videos.get(src);
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      this.videos.delete(src);
    }
  }
  
  disposeAll() {
    for (const src of this.videos.keys()) {
      this.dispose(src);
    }
  }
}

const videoPool = new VideoPool();

/**
 * Reusable canvas for thumbnail extraction
 */
let sharedCanvas: HTMLCanvasElement | null = null;
let sharedContext: CanvasRenderingContext2D | null = null;

function getSharedCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  if (!sharedCanvas || !sharedContext) {
    sharedCanvas = document.createElement('canvas');
    sharedContext = sharedCanvas.getContext('2d')!;
  }
  sharedCanvas.width = width;
  sharedCanvas.height = height;
  return { canvas: sharedCanvas, ctx: sharedContext };
}

/**
 * Extract thumbnail from video element at specific time
 */
async function extractFromVideoElement(
  video: HTMLVideoElement,
  time: number,
  width: number,
  height: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const seekHandler = () => {
      try {
        const { canvas, ctx } = getSharedCanvas(width, height);
        ctx.drawImage(video, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.6); // Lower quality for faster processing
        video.removeEventListener('seeked', seekHandler);
        resolve(dataUrl);
      } catch (error) {
        video.removeEventListener('seeked', seekHandler);
        reject(error);
      }
    };
    
    video.addEventListener('seeked', seekHandler);
    video.currentTime = time;
  });
}

/**
 * Extract a single thumbnail from a video at a specific time (legacy compatibility)
 */
export async function extractThumbnailAtTime(
  videoSrc: string,
  time: number,
  width: number = 120,
  height: number = 68
): Promise<string> {
  try {
    const video = await videoPool.getVideo(videoSrc);
    return await extractFromVideoElement(video, time, width, height);
  } catch (error) {
    console.error('Failed to extract thumbnail:', error);
    throw error;
  }
}

/**
 * Extract multiple thumbnails from a video segment
 */
export async function extractSegmentThumbnails(
  videoSrc: string,
  startTime: number,
  endTime: number,
  count?: number,
  width: number = 80,
  height: number = 45
): Promise<ThumbnailData[]> {
  const duration = endTime - startTime;
  
  // Auto-calculate count based on duration
  if (!count) {
    // More thumbnails: 1 thumbnail per 3 seconds, max 20 per segment
    count = Math.max(1, Math.min(20, Math.floor(duration / 3)));
  }
  
  // For very short segments
  if (duration < 2 || count === 1) {
    const midTime = startTime + duration / 2;
    try {
      const video = await videoPool.getVideo(videoSrc);
      const dataUrl = await extractFromVideoElement(video, midTime, width, height);
      return [{ time: midTime, dataUrl }];
    } catch (error) {
      console.error('Failed to extract thumbnail:', error);
      return [];
    }
  }
  
  try {
    // Get video from pool
    const video = await videoPool.getVideo(videoSrc);
    
    // Calculate times
    const interval = duration / (count + 1);
    const times: number[] = [];
    for (let i = 1; i <= count; i++) {
      times.push(startTime + (interval * i));
    }
    
    // Extract thumbnails sequentially to avoid overwhelming the decoder
    const thumbnails: ThumbnailData[] = [];
    for (const time of times) {
      try {
        const dataUrl = await extractFromVideoElement(video, time, width, height);
        thumbnails.push({ time, dataUrl });
      } catch (error) {
        console.error(`Failed to extract thumbnail at ${time}:`, error);
      }
    }
    
    return thumbnails;
  } catch (error) {
    console.error('Failed to get video from pool:', error);
    return [];
  }
}

/**
 * Batch processor for thumbnail extraction with concurrency control
 */
export class ThumbnailBatchProcessor {
  private queue: Array<{
    videoSrc: string;
    startTime: number;
    endTime: number;
    resolve: (thumbnails: ThumbnailData[]) => void;
    reject: (error: any) => void;
  }> = [];
  
  private processing = false;
  private concurrency = 3; // Process 3 segments at a time
  
  async extractThumbnails(
    videoSrc: string,
    startTime: number,
    endTime: number
  ): Promise<ThumbnailData[]> {
    return new Promise((resolve, reject) => {
      this.queue.push({ videoSrc, startTime, endTime, resolve, reject });
      this.processQueue();
    });
  }
  
  private async processQueue() {
    if (this.processing || this.queue.length === 0) return;
    
    this.processing = true;
    
    while (this.queue.length > 0) {
      const batch = this.queue.splice(0, this.concurrency);
      
      await Promise.all(
        batch.map(async (item) => {
          try {
            const thumbnails = await extractSegmentThumbnails(
              item.videoSrc,
              item.startTime,
              item.endTime
            );
            item.resolve(thumbnails);
          } catch (error) {
            item.reject(error);
          }
        })
      );
      
      // Small delay between batches
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    this.processing = false;
  }
  
  dispose() {
    videoPool.disposeAll();
  }
}

/**
 * Singleton batch processor
 */
export const thumbnailBatchProcessor = new ThumbnailBatchProcessor();

/**
 * Simple cache for thumbnails
 */
class ThumbnailCache {
  private cache: Map<string, ThumbnailData[]> = new Map();
  private maxSize = 100; // Limit cache size
  
  getCacheKey(videoSrc: string, startTime: number, endTime: number): string {
    return `${videoSrc}_${startTime.toFixed(2)}_${endTime.toFixed(2)}`;
  }
  
  get(videoSrc: string, startTime: number, endTime: number): ThumbnailData[] | undefined {
    return this.cache.get(this.getCacheKey(videoSrc, startTime, endTime));
  }
  
  set(videoSrc: string, startTime: number, endTime: number, thumbnails: ThumbnailData[]): void {
    // Simple LRU: remove oldest if cache is full
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) this.cache.delete(firstKey);
    }
    this.cache.set(this.getCacheKey(videoSrc, startTime, endTime), thumbnails);
  }
  
  clear(): void {
    this.cache.clear();
  }
}

export const thumbnailCache = new ThumbnailCache();