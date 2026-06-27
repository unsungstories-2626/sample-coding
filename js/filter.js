/**
 * PixelMotion - Categories & Tag Filtering Controller
 */
import { getCategories } from './utils.js';

/**
 * Render the horizontal category menu
 */
export async function renderCategoryMenu(containerEl, activeCategoryId, onSelectCallback) {
  if (!containerEl) return;
  
  const categories = await getCategories();
  
  // Clear container
  containerEl.innerHTML = '';
  
  // "All" item
  const allBtn = document.createElement('button');
  allBtn.className = `px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 backdrop-blur-md cursor-pointer whitespace-nowrap ${
    !activeCategoryId || activeCategoryId === 'all'
      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
      : 'bg-white/5 text-white/70 hover:bg-white/10 border border-white/10'
  }`;
  allBtn.textContent = 'All Videos';
  allBtn.addEventListener('click', () => {
    onSelectCallback('all');
  });
  containerEl.appendChild(allBtn);

  // Render list of categories
  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = `px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 backdrop-blur-md cursor-pointer whitespace-nowrap flex items-center gap-2 ${
      activeCategoryId === cat.id
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 font-semibold'
        : 'bg-white/5 text-white/70 hover:bg-white/10 border border-white/10'
    }`;
    
    // Icon (Fallback simple icon rendering or standard class name)
    btn.innerHTML = `
      <span>${cat.name}</span>
    `;
    
    btn.addEventListener('click', () => {
      onSelectCallback(cat.id);
    });
    
    containerEl.appendChild(btn);
  });
}

/**
 * Filter list of videos based on category and optional tags
 */
export function filterVideos(videos, categoryId, searchQuery = '') {
  return videos.filter(video => {
    // 1. Filter by category
    const matchesCategory = !categoryId || categoryId === 'all' || video.category.toLowerCase() === categoryId.toLowerCase();
    
    // 2. Filter by search query (title, tags, category, description)
    let matchesSearch = true;
    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim();
      const titleMatch = video.title.toLowerCase().includes(query);
      const descMatch = video.description.toLowerCase().includes(query);
      const catMatch = video.category.toLowerCase().includes(query);
      const tagsMatch = video.tags && video.tags.some(tag => tag.toLowerCase().includes(query));
      
      matchesSearch = titleMatch || descMatch || catMatch || tagsMatch;
    }
    
    return matchesCategory && matchesSearch;
  });
}
