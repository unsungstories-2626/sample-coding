/**
 * PixelMotion - Admin Panel Controller
 */
import { 
  getVideos, 
  saveVideos, 
  getCategories, 
  checkAdminSession, 
  loginAdmin, 
  logoutAdmin, 
  extractYouTubeId, 
  generateThumbnailUrl, 
  showNotification 
} from './utils.js';

document.addEventListener('DOMContentLoaded', async () => {
  const loginForm = document.getElementById('admin-login-form');
  const dashboardContainer = document.getElementById('admin-dashboard');
  const addVideoForm = document.getElementById('add-video-form');
  const editVideoForm = document.getElementById('edit-video-form');

  // 1. Handle Login Page
  if (loginForm) {
    // If already logged in, skip to dashboard
    if (checkAdminSession()) {
      window.location.href = '/admin/dashboard.html';
      return;
    }
    
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const usernameInput = document.getElementById('username');
      const passwordInput = document.getElementById('password');
      const errorEl = document.getElementById('login-error-message');

      const success = loginAdmin(usernameInput.value, passwordInput.value);
      if (success) {
        showNotification('Login successful! Redirecting...', 'success');
        setTimeout(() => {
          window.location.href = '/admin/dashboard.html';
        }, 1200);
      } else {
        errorEl.textContent = 'Invalid username or password. Please try again.';
        errorEl.classList.remove('hidden');
        passwordInput.value = '';
        showNotification('Login failed!', 'error');
      }
    });
    return;
  }

  // 2. Protect Admin Pages
  const activeUser = checkAdminSession();
  if (!activeUser && !window.location.pathname.includes('login.html')) {
    // Redirect to login
    window.location.href = '/admin/login.html';
    return;
  }

  // Bind logout button if exists
  const logoutBtn = document.getElementById('admin-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logoutAdmin();
      showNotification('Logged out successfully!');
      setTimeout(() => {
        window.location.href = '/admin/login.html';
      }, 1000);
    });
  }

  // Display user name in dashboard/headers
  const usernameDisplay = document.getElementById('admin-username-display');
  if (usernameDisplay && activeUser) {
    usernameDisplay.textContent = activeUser;
  }

  // 3. Handle Dashboard View
  if (dashboardContainer) {
    await initAdminDashboard();
  }

  // 4. Handle Add Video View
  if (addVideoForm) {
    await initAddVideoForm(addVideoForm);
  }

  // 5. Handle Edit Video View
  if (editVideoForm) {
    await initEditVideoForm(editVideoForm);
  }
});

/**
 * Initialize Dashboard
 */
async function initAdminDashboard() {
  const videos = await getVideos();
  const categories = await getCategories();

  // Statistics Computations
  const totalVideos = videos.length;
  const totalViews = videos.reduce((acc, v) => acc + (v.views || 0), 0);
  const totalLikes = videos.reduce((acc, v) => acc + (v.likes || 0), 0);
  const totalCategories = categories.length;

  // Update Stats UI
  document.getElementById('stat-total-videos').textContent = totalVideos;
  document.getElementById('stat-total-views').textContent = formatStatsNumber(totalViews);
  document.getElementById('stat-total-likes').textContent = formatStatsNumber(totalLikes);
  document.getElementById('stat-total-categories').textContent = totalCategories;

  // Render Table
  renderVideosTable(videos);

  // Setup Search in table
  const tableSearch = document.getElementById('table-search-input');
  if (tableSearch) {
    tableSearch.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const filtered = videos.filter(v => 
        v.title.toLowerCase().includes(q) || 
        v.category.toLowerCase().includes(q) || 
        v.tags.some(t => t.toLowerCase().includes(q))
      );
      renderVideosTable(filtered);
    });
  }
}

/**
 * Format stats number nicely
 */
function formatStatsNumber(num) {
  return num.toLocaleString();
}

/**
 * Render Video list inside Dashboard table
 */
function renderVideosTable(videosList) {
  const tbody = document.getElementById('admin-videos-tbody');
  if (!tbody) return;

  if (videosList.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-6 py-12 text-center text-slate-400">
          <div class="text-xl mb-2">🎬</div>
          No videos found in your database.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = '';
  videosList.forEach(video => {
    const tr = document.createElement('tr');
    tr.className = 'border-b border-white/5 hover:bg-white/[0.02] transition-colors';
    tr.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="flex items-center gap-3">
          <div class="w-16 aspect-video rounded-lg overflow-hidden border border-white/10 bg-black/40">
            <img src="${video.thumbnail}" class="w-full h-full object-cover" referrerPolicy="no-referrer" onerror="this.onerror=null; this.src='https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg';" />
          </div>
          <div class="max-w-[280px]">
            <div class="font-semibold text-white truncate text-sm" title="${video.title}">${video.title}</div>
            <div class="text-xs text-slate-400 font-mono mt-0.5">${video.youtubeId}</div>
          </div>
        </div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 uppercase">
          ${video.category}
        </span>
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-300 font-mono">
        ${video.duration}
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
        <div class="flex items-center gap-4 font-mono text-xs text-slate-400">
          <span>👁️ ${video.views.toLocaleString()}</span>
          <span>❤️ ${video.likes.toLocaleString()}</span>
        </div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <div class="flex items-center justify-end gap-3">
          <a href="/video.html?id=${video.id}" target="_blank" class="p-1.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg border border-white/5 transition" title="Preview video">
            👁️
          </a>
          <a href="/admin/edit-video.html?id=${video.id}" class="p-1.5 bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-white rounded-lg border border-amber-500/10 transition" title="Edit video">
            ✏️
          </a>
          <button class="delete-video-btn p-1.5 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-lg border border-red-500/10 transition cursor-pointer" data-id="${video.id}" title="Delete video">
            🗑️
          </button>
        </div>
      </td>
    `;

    // Attach delete confirmation
    const delBtn = tr.querySelector('.delete-video-btn');
    delBtn.addEventListener('click', (e) => {
      e.preventDefault();
      confirmDeleteVideo(video.id, video.title);
    });

    tbody.appendChild(tr);
  });
}

/**
 * Handle confirmation and video deletion
 */
async function confirmDeleteVideo(videoId, title) {
  const confirmed = confirm(`Are you absolutely sure you want to delete "${title}"?\n\nThis action cannot be undone.`);
  if (!confirmed) return;

  const videos = await getVideos();
  const updated = videos.filter(v => v.id !== videoId);
  saveVideos(updated);
  
  showNotification('Video deleted successfully!', 'success');
  // Re-render
  initAdminDashboard();
}

/**
 * Initialize Add Video Form
 */
async function initAddVideoForm(formEl) {
  // Populate category select list
  const categorySelect = document.getElementById('video-category');
  const categories = await getCategories();
  
  categories.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat.id;
    opt.textContent = cat.name;
    categorySelect.appendChild(opt);
  });

  // Automatically extract ID and generate thumbnail preview on URL blur/input
  const urlInput = document.getElementById('video-url');
  const previewContainer = document.getElementById('video-thumbnail-preview');
  
  urlInput.addEventListener('input', () => {
    const url = urlInput.value.trim();
    const ytId = extractYouTubeId(url);
    if (ytId) {
      const thumbUrl = generateThumbnailUrl(ytId);
      previewContainer.innerHTML = `
        <div class="relative rounded-xl overflow-hidden aspect-video border border-white/10 bg-black/40">
          <img src="${thumbUrl}" class="w-full h-full object-cover" referrerPolicy="no-referrer" onerror="this.onerror=null; this.src='https://img.youtube.com/vi/${ytId}/hqdefault.jpg';" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
            <span class="text-xs font-mono font-medium text-emerald-400">✓ YouTube ID: ${ytId}</span>
          </div>
        </div>
      `;
    } else {
      previewContainer.innerHTML = `
        <div class="flex items-center justify-center border-2 border-dashed border-white/10 rounded-xl aspect-video text-slate-500 text-sm p-4 text-center">
          Provide a valid YouTube URL to auto-generate high-res thumbnail
        </div>
      `;
    }
  });

  // Handle save
  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('video-title').value.trim();
    const url = urlInput.value.trim();
    const category = categorySelect.value;
    const duration = document.getElementById('video-duration').value.trim();
    const tagsRaw = document.getElementById('video-tags').value;
    const description = document.getElementById('video-description').value.trim();

    const ytId = extractYouTubeId(url);

    if (!title || !ytId || !category || !duration) {
      showNotification('Please fill in all required fields.', 'error');
      return;
    }

    // Process tags
    const tags = tagsRaw.split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    // Create video object
    const newVideo = {
      id: `vid-${Date.now()}`,
      title,
      youtubeId: ytId,
      thumbnail: generateThumbnailUrl(ytId),
      category,
      tags,
      duration,
      description,
      views: Math.floor(Math.random() * 500) + 10, // Small starting seed
      likes: 0,
      date: new Date().toISOString().split('T')[0]
    };

    const videos = await getVideos();
    videos.unshift(newVideo); // Place at front of newest videos
    saveVideos(videos);

    showNotification('Video published successfully!');
    setTimeout(() => {
      window.location.href = '/admin/dashboard.html';
    }, 1200);
  });
}

/**
 * Initialize Edit Video Form
 */
async function initEditVideoForm(formEl) {
  // Get ID from query parameter
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id) {
    showNotification('No video ID specified.', 'error');
    setTimeout(() => {
      window.location.href = '/admin/dashboard.html';
    }, 1000);
    return;
  }

  const videos = await getVideos();
  const video = videos.find(v => v.id === id);

  if (!video) {
    showNotification('Video not found in local database.', 'error');
    setTimeout(() => {
      window.location.href = '/admin/dashboard.html';
    }, 1000);
    return;
  }

  // Populate category select list
  const categorySelect = document.getElementById('video-category');
  const categories = await getCategories();
  
  categories.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat.id;
    opt.textContent = cat.name;
    if (cat.id === video.category) {
      opt.selected = true;
    }
    categorySelect.appendChild(opt);
  });

  // Populate form fields
  document.getElementById('video-title').value = video.title;
  const urlInput = document.getElementById('video-url');
  urlInput.value = `https://www.youtube.com/watch?v=${video.youtubeId}`;
  document.getElementById('video-duration').value = video.duration;
  document.getElementById('video-tags').value = video.tags.join(', ');
  document.getElementById('video-description').value = video.description;

  // Render thumbnail preview
  const previewContainer = document.getElementById('video-thumbnail-preview');
  previewContainer.innerHTML = `
    <div class="relative rounded-xl overflow-hidden aspect-video border border-white/10 bg-black/40">
      <img src="${video.thumbnail}" class="w-full h-full object-cover" referrerPolicy="no-referrer" onerror="this.onerror=null; this.src='https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg';" />
      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
        <span class="text-xs font-mono font-medium text-emerald-400">✓ Active Thumbnail (ID: ${video.youtubeId})</span>
      </div>
    </div>
  `;

  // Autoupdate thumbnail on input
  urlInput.addEventListener('input', () => {
    const url = urlInput.value.trim();
    const ytId = extractYouTubeId(url);
    if (ytId) {
      const thumbUrl = generateThumbnailUrl(ytId);
      previewContainer.innerHTML = `
        <div class="relative rounded-xl overflow-hidden aspect-video border border-white/10 bg-black/40">
          <img src="${thumbUrl}" class="w-full h-full object-cover" referrerPolicy="no-referrer" onerror="this.onerror=null; this.src='https://img.youtube.com/vi/${ytId}/hqdefault.jpg';" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
            <span class="text-xs font-mono font-medium text-emerald-400">✓ YouTube ID: ${ytId}</span>
          </div>
        </div>
      `;
    } else {
      previewContainer.innerHTML = `
        <div class="flex items-center justify-center border-2 border-dashed border-white/10 rounded-xl aspect-video text-slate-500 text-sm p-4 text-center">
          Provide a valid YouTube URL
        </div>
      `;
    }
  });

  // Handle Save
  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('video-title').value.trim();
    const url = urlInput.value.trim();
    const category = categorySelect.value;
    const duration = document.getElementById('video-duration').value.trim();
    const tagsRaw = document.getElementById('video-tags').value;
    const description = document.getElementById('video-description').value.trim();

    const ytId = extractYouTubeId(url);

    if (!title || !ytId || !category || !duration) {
      showNotification('Please fill in all required fields.', 'error');
      return;
    }

    const tags = tagsRaw.split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    // Update in list
    const index = videos.findIndex(v => v.id === id);
    if (index !== -1) {
      videos[index] = {
        ...videos[index],
        title,
        youtubeId: ytId,
        thumbnail: generateThumbnailUrl(ytId),
        category,
        tags,
        duration,
        description
      };
      
      saveVideos(videos);
      showNotification('Video updated successfully!');
      setTimeout(() => {
        window.location.href = '/admin/dashboard.html';
      }, 1200);
    }
  });
}
