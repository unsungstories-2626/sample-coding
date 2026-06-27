/**
 * PixelMotion - Main Application Orchestrator (Home Page & Global UI)
 */
import { loadInitialDataset, getLatestVideos, getFeaturedVideos } from './data.js';
import { renderCategoryMenu, filterVideos } from './filter.js';
import { bindSearchInput, highlightMatches } from './search.js';
import { initHoverPreviews } from './player.js';
import { handleLikeToggle, updateLikeUI } from './likes.js';
import { formatNumber, showNotification } from './utils.js';

// Application State
const state = {
  videos: [],
  categories: [],
  activeCategory: 'all',
  searchQuery: '',
};

/**
 * Initialize application
 */
document.addEventListener('DOMContentLoaded', async () => {
  // Page routing detection
  const isHomePage = document.getElementById('pm-home-page');
  
  // Set up global elements (like footer year or sticky header events)
  initGlobalHeaderScroll();
  initFooterYear();

  if (isHomePage) {
    await initHomePage();
  }
});

/**
 * Header sticky styling on scroll
 */
function initGlobalHeaderScroll() {
  const header = document.querySelector('header');
  if (!header) return;
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('bg-[#050505]/80', 'backdrop-blur-xl', 'border-b', 'border-white/10', 'py-3', 'shadow-lg');
      header.classList.remove('py-5', 'border-transparent');
    } else {
      header.classList.remove('bg-[#050505]/80', 'backdrop-blur-xl', 'border-b', 'border-white/10', 'py-3', 'shadow-lg');
      header.classList.add('py-5', 'border-transparent');
    }
  });
}

function initFooterYear() {
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

/**
 * Home Page Setup
 */
async function initHomePage() {
  const searchInput = document.getElementById('search-input');
  const categoryContainer = document.getElementById('categories-slider');
  const mainGrid = document.getElementById('videos-main-grid');
  const searchHeading = document.getElementById('search-results-heading');
  const clearSearchBtn = document.getElementById('clear-search-btn');

  // Show skeletal loading animation
  if (mainGrid) renderSkeletons(mainGrid, 6);

  try {
    // Load dataset (local JSON or localStorage)
    const dataset = await loadInitialDataset();
    state.videos = dataset.videos;
    state.categories = dataset.categories;

    // Listen for database updates from Admin panel
    window.addEventListener('pixelmotion_db_updated', async () => {
      const refreshed = await loadInitialDataset();
      state.videos = refreshed.videos;
      renderActiveGrid();
    });

    // 1. Render Category Slider
    renderCategoryMenu(categoryContainer, state.activeCategory, (catId) => {
      state.activeCategory = catId;
      // Re-render menu to update active button
      renderCategoryMenu(categoryContainer, state.activeCategory, (id) => {
        state.activeCategory = id;
        renderActiveGrid();
      });
      renderActiveGrid();
    });

    // 2. Bind Search
    bindSearchInput(searchInput, (query) => {
      state.searchQuery = query;
      if (clearSearchBtn) {
        if (query) clearSearchBtn.classList.remove('hidden');
        else clearSearchBtn.classList.add('hidden');
      }
      renderActiveGrid();
    });

    if (clearSearchBtn && searchInput) {
      clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        state.searchQuery = '';
        clearSearchBtn.classList.add('hidden');
        renderActiveGrid();
      });
    }

    // 3. Initial Grid Render
    renderActiveGrid();

  } catch (error) {
    console.error('Error loading home page:', error);
    if (mainGrid) {
      mainGrid.innerHTML = `
        <div class="col-span-full text-center py-12">
          <p class="text-red-400 font-semibold text-lg">Error loading catalog</p>
          <p class="text-slate-400 text-sm mt-1">Please refresh the page and try again.</p>
        </div>
      `;
    }
  }
}

/**
 * Render dynamic video grid based on active filters
 */
function renderActiveGrid() {
  const mainGrid = document.getElementById('videos-main-grid');
  const searchHeading = document.getElementById('search-results-heading');
  
  if (!mainGrid) return;

  const filtered = filterVideos(state.videos, state.activeCategory, state.searchQuery);

  // Update dynamic page text if search/category active
  if (searchHeading) {
    if (state.searchQuery) {
      searchHeading.innerHTML = `Search results for "<span class="text-indigo-400">${state.searchQuery}</span>" <span class="text-sm font-normal text-slate-400">(${filtered.length} found)</span>`;
      searchHeading.classList.remove('hidden');
    } else if (state.activeCategory !== 'all') {
      const catObj = state.categories.find(c => c.id === state.activeCategory);
      searchHeading.innerHTML = `Category: <span class="text-indigo-400">${catObj ? catObj.name : state.activeCategory}</span> <span class="text-sm font-normal text-slate-400">(${filtered.length} found)</span>`;
      searchHeading.classList.remove('hidden');
    } else {
      searchHeading.classList.add('hidden');
    }
  }

  if (filtered.length === 0) {
    mainGrid.innerHTML = `
      <div class="col-span-full flex flex-col items-center justify-center text-center py-16 px-4 animate-fade-in">
        <div class="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 text-2xl mb-4">🔍</div>
        <h3 class="text-xl font-bold text-white mb-2">No Videos Found</h3>
        <p class="text-slate-400 text-sm max-w-md">We couldn't find any videos matching your search. Try browsing other categories or reset your search filters.</p>
        <button id="reset-filters-btn" class="mt-6 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition shadow-lg shadow-indigo-600/15 cursor-pointer">
          Reset Filters
        </button>
      </div>
    `;

    document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
      state.activeCategory = 'all';
      state.searchQuery = '';
      const searchInput = document.getElementById('search-input');
      if (searchInput) searchInput.value = '';
      const clearSearchBtn = document.getElementById('clear-search-btn');
      if (clearSearchBtn) clearSearchBtn.classList.add('hidden');
      
      const categoryContainer = document.getElementById('categories-slider');
      renderCategoryMenu(categoryContainer, 'all', (catId) => {
        state.activeCategory = catId;
        renderActiveGrid();
      });
      renderActiveGrid();
    });
    return;
  }

  // Render cards
  mainGrid.innerHTML = '';
  filtered.forEach(video => {
    mainGrid.appendChild(createVideoCard(video, state.searchQuery));
  });

  // Re-initialize hover autoplay previews
  initHoverPreviews();
}

/**
 * Generate card DOM element
 */
export function createVideoCard(video, highlightQuery = '') {
  const card = document.createElement('div');
  card.className = 'video-card group bg-white/5 border border-white/5 rounded-2xl overflow-hidden hover:border-white/15 hover:bg-white/[0.08] transition-all duration-500 ease-out flex flex-col cursor-pointer transform hover:-translate-y-1.5 shadow-md hover:shadow-xl hover:shadow-blue-500/5';
  card.id = `video-card-${video.id}`;

  // Highlight title matches
  const highlightedTitle = highlightMatches(video.title, highlightQuery);

  card.innerHTML = `
    <!-- Thumbnail Preview Container -->
    <div class="video-card-preview-container relative w-full aspect-video overflow-hidden bg-slate-950" data-youtube-id="${video.youtubeId}">
      <!-- Thumbnail image -->
      <img 
        src="${video.thumbnail}" 
        alt="${video.title}" 
        loading="lazy" 
        referrerPolicy="no-referrer"
        class="video-card-thumbnail w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-110"
        onerror="this.onerror=null; this.src='https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg';"
      />
      <!-- Glass Duration Overlay -->
      <div class="absolute bottom-3 right-3 px-2 py-1 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono font-semibold text-white tracking-wider">
        ${video.duration}
      </div>
      <!-- Hover Overlay Visual -->
      <div class="absolute top-3 left-3 bg-blue-600/95 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex items-center gap-1">
        <span class="inline-block w-1.5 h-1.5 rounded-full bg-white animate-ping"></span> Autoplay
      </div>
    </div>

    <!-- Details Body -->
    <div class="p-5 flex flex-col flex-grow justify-between gap-4">
      <div class="space-y-2">
        <!-- Category & Date tag -->
        <div class="flex justify-between items-center text-[10px] font-semibold tracking-wider uppercase text-white/40">
          <span class="text-blue-500">${video.category}</span>
          <span class="font-mono text-[10px] font-normal text-white/30">${video.date}</span>
        </div>
        <!-- Card Title -->
        <h3 class="text-sm font-semibold text-white leading-snug tracking-tight line-clamp-2 hover:text-blue-400 transition-colors">
          ${highlightedTitle}
        </h3>
      </div>

      <!-- Action Buttons Row -->
      <div class="flex items-center justify-between pt-1 border-t border-white/5">
        <div class="flex items-center gap-2.5">
          <!-- Details button -->
          <a 
            href="/video.html?id=${video.id}" 
            id="details-btn-${video.id}"
            class="px-3.5 py-1.5 bg-white/5 hover:bg-white text-white hover:text-black font-semibold text-xs rounded-full transition-all border border-white/10 hover:border-white flex items-center gap-1"
          >
            Open details
          </a>
          <!-- YouTube link button -->
          <a 
            href="https://www.youtube.com/watch?v=${video.youtubeId}" 
            target="_blank" 
            rel="noopener noreferrer"
            id="youtube-btn-${video.id}"
            class="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded-lg transition-all border border-red-500/10 hover:border-red-600 flex items-center justify-center"
            title="Watch on YouTube"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.517 3.545 12 3.545 12 3.545s-7.516 0-9.387.508a3.003 3.003 0 0 0-2.11 2.11c-.51 1.871-.51 5.787-.51 5.787s0 3.916.51 5.787a3.003 3.003 0 0 0 2.11 2.11c1.871.51 9.387.51 9.387.51s7.516 0 9.387-.51a3.003 3.003 0 0 0 2.11-2.11c.51-1.871.51-5.787.51-5.787s0-3.916-.51-5.787zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </a>
        </div>

        <!-- Glass Like Button -->
        <button 
          id="like-btn-${video.id}"
          class="like-card-btn p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/40 hover:text-rose-500 border border-white/10 transition-all flex items-center justify-center cursor-pointer"
          aria-label="Like Video"
        >
          <svg class="w-4 h-4 transition-transform duration-300 active:scale-125" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
          </svg>
          <span class="ml-1 text-xs font-mono font-medium text-white/60" id="like-count-${video.id}">${formatNumber(video.likes)}</span>
        </button>
      </div>
    </div>
  `;

  // Bind the like button event handler directly
  const likeBtn = card.querySelector(`#like-btn-${video.id}`);
  const likeCount = card.querySelector(`#like-count-${video.id}`);
  likeBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Avoid triggering any container card links
    handleLikeToggle(video.id, likeBtn, likeCount);
  });

  // Sync heart styling on first creation
  updateLikeUI(video.id, likeBtn);

  // Clicking anywhere on card (except interactive tags/buttons) takes user to details page
  card.addEventListener('click', (e) => {
    // Check if clicked element was a button or link
    if (e.target.closest('button') || e.target.closest('a')) {
      return;
    }
    window.location.href = `/video.html?id=${video.id}`;
  });

  return card;
}

/**
 * Render skeletal loading animation placeholder
 */
function renderSkeletons(container, count = 6) {
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    container.innerHTML += `
      <div class="animate-pulse bg-slate-900/30 rounded-2xl border border-white/5 overflow-hidden flex flex-col h-[320px]">
        <div class="w-full aspect-video bg-white/5"></div>
        <div class="p-5 flex-grow space-y-4">
          <div class="h-4 bg-white/5 rounded-md w-1/4"></div>
          <div class="h-6 bg-white/5 rounded-md w-3/4"></div>
          <div class="h-6 bg-white/5 rounded-md w-1/2"></div>
          <div class="flex items-center justify-between pt-4 border-t border-white/5">
            <div class="h-8 bg-white/5 rounded-lg w-1/3"></div>
            <div class="h-8 bg-white/5 rounded-lg w-1/4"></div>
          </div>
        </div>
      </div>
    `;
  }
}
