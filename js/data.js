/**
 * PixelMotion - Data Management Service
 */
import { getVideos, getCategories } from './utils.js';

export async function loadInitialDataset() {
  const [videos, categories] = await Promise.all([
    getVideos(),
    getCategories()
  ]);
  
  return {
    videos,
    categories
  };
}

export function getFeaturedVideos(videos, limit = 6) {
  // Return first few items or sort by views descending
  return [...videos].sort((a, b) => b.views - a.views).slice(0, limit);
}

export function getLatestVideos(videos, limit = 6) {
  // Sort by date descending
  return [...videos].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, limit);
}

export function getRelatedVideos(videos, currentVideo, limit = 4) {
  if (!currentVideo) return [];
  // Find videos in the same category or sharing tags, excluding the current one
  return videos
    .filter(v => v.id !== currentVideo.id)
    .map(v => {
      // Calculate matching tags score
      let score = v.category === currentVideo.category ? 5 : 0;
      const sharedTags = v.tags.filter(t => currentVideo.tags.includes(t));
      score += sharedTags.length * 2;
      return { video: v, score };
    })
    .filter(item => item.score > 0 || item.video.category === currentVideo.category)
    .sort((a, b) => b.score - a.score)
    .map(item => item.video)
    .slice(0, limit);
}
