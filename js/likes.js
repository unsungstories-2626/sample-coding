/**
 * PixelMotion - Likes Handler
 */
import { getLikes, toggleLike, isLiked, getVideos, saveVideos, showNotification } from './utils.js';

/**
 * Handle user click on like button
 */
export async function handleLikeToggle(videoId, buttonEl, countEl) {
  if (!videoId) return;

  const active = toggleLike(videoId);
  
  // Fetch video database to increment/decrement count
  const videos = await getVideos();
  const index = videos.findIndex(v => v.id === videoId);
  
  if (index !== -1) {
    if (active) {
      videos[index].likes = (videos[index].likes || 0) + 1;
      showNotification('Added to your liked videos!');
    } else {
      videos[index].likes = Math.max(0, (videos[index].likes || 0) - 1);
      showNotification('Removed from liked videos.');
    }
    saveVideos(videos);
    
    // Update count element if passed
    if (countEl) {
      countEl.textContent = videos[index].likes;
    }
  }

  // Update button visual state
  updateLikeUI(videoId, buttonEl);
}

/**
 * Sync button UI state with actual like state
 */
export function updateLikeUI(videoId, buttonEl) {
  if (!buttonEl) return;
  
  const liked = isLiked(videoId);
  const heartIcon = buttonEl.querySelector('svg') || buttonEl;
  
  if (liked) {
    buttonEl.classList.add('liked');
    // Change heart color / fill
    if (heartIcon) {
      heartIcon.setAttribute('fill', 'currentColor');
      heartIcon.classList.add('text-rose-500');
      heartIcon.classList.remove('text-slate-400', 'text-slate-500', 'dark:text-slate-400');
    }
  } else {
    buttonEl.classList.remove('liked');
    // Revert to original
    if (heartIcon) {
      heartIcon.setAttribute('fill', 'none');
      heartIcon.classList.remove('text-rose-500');
      heartIcon.classList.add('text-slate-400');
    }
  }
}
