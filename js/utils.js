/**
 * PixelMotion - Shared Utilities & LocalStorage "Database" Adapter
 */

// Keys for LocalStorage
const STORAGE_KEYS = {
  VIDEOS: 'pixelmotion_videos_db',
  CATEGORIES: 'pixelmotion_categories_db',
  LIKES: 'pixelmotion_liked_videos',
  CURRENT_USER: 'pixelmotion_admin_session',
  THEME: 'pixelmotion_theme_preference'
};

/**
 * Initialize and get all videos. If not in localStorage, fetches from JSON and populates storage.
 */
export async function getVideos() {
  let stored = localStorage.getItem(STORAGE_KEYS.VIDEOS);
  if (stored) {
    return JSON.parse(stored);
  }
  
  try {
    const res = await fetch('/data/videos.json');
    if (!res.ok) throw new Error('Failed to load local JSON');
    const data = await res.json();
    localStorage.setItem(STORAGE_KEYS.VIDEOS, JSON.stringify(data));
    return data;
  } catch (err) {
    console.warn('Could not fetch videos.json, using fallback mock data array', err);
    return [];
  }
}

/**
 * Save videos to database
 */
export function saveVideos(videos) {
  localStorage.setItem(STORAGE_KEYS.VIDEOS, JSON.stringify(videos));
  // Dispatch a custom event so other components or tabs can update immediately
  window.dispatchEvent(new Event('pixelmotion_db_updated'));
}

/**
 * Initialize and get categories
 */
export async function getCategories() {
  let stored = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
  if (stored) {
    return JSON.parse(stored);
  }
  
  try {
    const res = await fetch('/data/categories.json');
    if (!res.ok) throw new Error('Failed to load local JSON');
    const data = await res.json();
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(data));
    return data;
  } catch (err) {
    console.warn('Could not fetch categories.json', err);
    return [];
  }
}

/**
 * Save categories
 */
export function saveCategories(categories) {
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
}

/**
 * Extract the YouTube ID from various YouTube URL formats
 */
export function extractYouTubeId(url) {
  if (!url) return '';
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : '';
}

/**
 * Generate standard thumbnail path from a YouTube ID
 */
export function generateThumbnailUrl(youtubeId) {
  return `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`;
}

/**
 * Format numbers with comma grouping or abbreviate (e.g., 12.4K)
 */
export function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

/**
 * Calculate relative time ago
 */
export function timeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);
  
  if (isNaN(seconds)) return 'Recently';
  
  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60
  };

  for (const [key, value] of Object.entries(intervals)) {
    const count = Math.floor(seconds / value);
    if (count >= 1) {
      return `${count} ${key}${count > 1 ? 's' : ''} ago`;
    }
  }
  return 'Just now';
}

/**
 * Display a gorgeous glassmorphic notification on-screen
 */
export function showNotification(message, type = 'success') {
  // Check if container exists, else create it
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full px-4 sm:px-0';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  // Styling depends on success vs error
  const bgColor = type === 'error' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)';
  const borderColor = type === 'error' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(16, 185, 129, 0.4)';
  const textColor = type === 'error' ? 'text-red-400' : 'text-emerald-400';
  const icon = type === 'error' ? '✕' : '✓';

  toast.className = `transform translate-y-4 opacity-0 transition-all duration-300 ease-out flex items-center gap-3 p-4 rounded-xl border backdrop-blur-md shadow-lg ${textColor}`;
  toast.style.backgroundColor = bgColor;
  toast.style.borderColor = borderColor;
  toast.innerHTML = `
    <span class="flex items-center justify-center w-6 h-6 rounded-full bg-white/10 text-sm font-semibold">${icon}</span>
    <span class="text-sm font-medium text-white">${message}</span>
  `;

  container.appendChild(toast);

  // Trigger animation
  setTimeout(() => {
    toast.classList.remove('translate-y-4', 'opacity-0');
  }, 10);

  // Remove after 3.5s
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => {
      toast.remove();
      if (container.children.length === 0) {
        container.remove();
      }
    }, 300);
  }, 3500);
}

/**
 * Handle Likes management (LocalStorage)
 */
export function getLikes() {
  const likes = localStorage.getItem(STORAGE_KEYS.LIKES);
  return likes ? JSON.parse(likes) : [];
}

export function isLiked(videoId) {
  const likes = getLikes();
  return likes.includes(videoId);
}

export function toggleLike(videoId) {
  let likes = getLikes();
  let status = false; // false = unliked, true = liked
  
  if (likes.includes(videoId)) {
    likes = likes.filter(id => id !== videoId);
    status = false;
  } else {
    likes.push(videoId);
    status = true;
  }
  
  localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify(likes));
  return status;
}

/**
 * Theme settings
 */
export function getStoredTheme() {
  return localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
}

export function saveTheme(theme) {
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

/**
 * Admin auth checks
 */
export function checkAdminSession() {
  const session = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  if (!session) return null;
  const parsed = JSON.parse(session);
  // Verify expiration (e.g. 24 hour session)
  if (Date.now() > parsed.expiresAt) {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    return null;
  }
  return parsed.username;
}

export function loginAdmin(username, password) {
  // Simple credentials matching rules
  if (username === 'admin' && password === 'pixelmotion2026') {
    const session = {
      username,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
    };
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(session));
    return true;
  }
  return false;
}

export function logoutAdmin() {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}
