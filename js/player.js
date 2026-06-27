/**
 * PixelMotion - YouTube Video Player & Hover Autoplay Preview Controller
 */

let hoverTimeout = null;

/**
 * Bind hover play events to video card thumbnail containers
 */
export function initHoverPreviews() {
  const cardContainers = document.querySelectorAll('.video-card-preview-container');
  
  cardContainers.forEach(container => {
    const youtubeId = container.dataset.youtubeId;
    if (!youtubeId) return;

    // Check if listeners are already bound to preserve the loading image element
    if (container.dataset.hoverBound === 'true') return;
    container.dataset.hoverBound = 'true';

    const thumb = container.querySelector('.video-card-thumbnail');
    let elementHoverTimeout = null;
    
    container.addEventListener('mouseenter', () => {
      // Debounce hover play by 300ms to prevent frantic background loading while scrolling
      elementHoverTimeout = setTimeout(() => {
        playHoverPreview(container, youtubeId);
      }, 300);
    });

    container.addEventListener('mouseleave', () => {
      if (elementHoverTimeout) {
        clearTimeout(elementHoverTimeout);
        elementHoverTimeout = null;
      }
      stopHoverPreview(container, thumb);
    });
  });
}

/**
 * Insert a full-size muted YouTube iframe player inside the card
 */
function playHoverPreview(container, youtubeId) {
  // If already playing, return
  if (container.querySelector('.hover-iframe')) return;

  const iframe = document.createElement('iframe');
  iframe.className = 'hover-iframe absolute w-[118%] h-[118%] -top-[9%] -left-[9%] pointer-events-none transition-opacity duration-300 opacity-0';
  
  // Custom YouTube embed parameters for silent background looping
  iframe.src = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${youtubeId}&modestbranding=1&rel=0&showinfo=0&iv_load_policy=3&disablekb=1&fs=0`;
  iframe.setAttribute('frameborder', '0');
  iframe.setAttribute('allow', 'autoplay; encrypted-media');
  
  container.appendChild(iframe);

  // Fade in the iframe once loaded to prevent jarring white screen flashes
  iframe.addEventListener('load', () => {
    iframe.classList.remove('opacity-0');
    iframe.classList.add('opacity-100');
    
    // Hide original thumbnail slightly after to avoid background flash
    const thumb = container.querySelector('.video-card-thumbnail');
    if (thumb) {
      thumb.classList.add('opacity-0');
    }
  });
}

/**
 * Remove iframe and restore thumbnail
 */
function stopHoverPreview(container, originalThumb) {
  const iframe = container.querySelector('.hover-iframe');
  if (iframe) {
    iframe.remove();
  }
  if (originalThumb) {
    originalThumb.classList.remove('opacity-0');
    originalThumb.classList.add('opacity-100');
  }
}

/**
 * Load the detailed page player in video.html
 */
export function renderLargePlayer(containerId, youtubeId, onReadyCallback) {
  const container = document.getElementById(containerId);
  if (!container || !youtubeId) return;

  // Clean the container first
  container.innerHTML = '';
  container.className = 'player-glow-wrap rounded-2xl overflow-hidden shadow-2xl relative group bg-black/60';

  // Create absolute wrapper to crop
  const cropWrapper = document.createElement('div');
  cropWrapper.className = 'relative w-full aspect-video overflow-hidden pointer-events-none';
  
  const iframe = document.createElement('iframe');
  iframe.id = 'main-yt-player';
  iframe.className = 'absolute w-[118%] h-[118%] -top-[9%] -left-[9%] pointer-events-none transition-opacity duration-300 opacity-0';
  iframe.src = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${youtubeId}&modestbranding=1&rel=0&showinfo=0&iv_load_policy=3&disablekb=1&fs=0&enablejsapi=1`;
  iframe.setAttribute('frameborder', '0');
  iframe.setAttribute('allow', 'autoplay; encrypted-media');
  cropWrapper.appendChild(iframe);
  container.appendChild(cropWrapper);

  // Create loading indicator
  const loader = document.createElement('div');
  loader.className = 'absolute inset-0 flex items-center justify-center bg-slate-950/80 transition-opacity duration-500 z-10';
  loader.innerHTML = `
    <div class="text-center space-y-3">
      <div class="w-10 h-10 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin mx-auto"></div>
      <p class="text-xs font-mono text-slate-400">Optimizing Stream...</p>
    </div>
  `;
  container.appendChild(loader);

  // Create our Custom Glassmorphic Controls Overlay
  const controlsOverlay = document.createElement('div');
  controlsOverlay.className = 'absolute inset-0 bg-gradient-to-t from-black/85 via-black/0 to-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 sm:p-6 z-20 cursor-pointer';
  
  // Header with a small premium badge "Premium Cinema Mode"
  controlsOverlay.innerHTML = `
    <div class="flex items-center justify-between pointer-events-none">
      <span class="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-mono font-bold tracking-widest text-indigo-400 uppercase">
        ✓ Cinema Mode Active
      </span>
      <span class="text-[10px] font-mono text-slate-400">
        1080p Ultra HD
      </span>
    </div>
    
    <!-- Play/Pause Big Center Button (shown on hover or tap) -->
    <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div class="play-center-btn w-16 h-16 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center backdrop-blur-md transform scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-300">
        <i class="w-6 h-6 text-white center-play-icon" data-lucide="pause"></i>
      </div>
    </div>

    <!-- Bottom Controls Panel -->
    <div class="space-y-4 pointer-events-auto">
      <!-- Progress Bar (fake or actual, we can animate a loop progress bar) -->
      <div class="w-full h-1 bg-white/10 rounded-full overflow-hidden relative cursor-pointer group/progress" id="player-progress-bar">
        <div class="absolute top-0 left-0 h-full w-0 bg-indigo-500 transition-all duration-100" id="player-progress-fill"></div>
      </div>

      <div class="flex items-center justify-between">
        <!-- Play / Pause & Volume controls -->
        <div class="flex items-center gap-4">
          <button id="custom-play-btn" class="p-2 rounded-full hover:bg-white/10 text-white transition-all cursor-pointer flex items-center justify-center" aria-label="Play or Pause">
            <i class="w-5 h-5" id="btn-play-icon" data-lucide="pause"></i>
          </button>

          <div class="flex items-center gap-2">
            <button id="custom-mute-btn" class="p-2 rounded-full hover:bg-white/10 text-white transition-all cursor-pointer flex items-center justify-center" aria-label="Mute or Unmute">
              <i class="w-5 h-5" id="btn-mute-icon" data-lucide="volume-x"></i>
            </button>
            <span class="text-xs font-mono text-slate-300 font-medium" id="volume-label">Muted</span>
          </div>
        </div>

        <!-- Fullscreen / Cinema -->
        <div>
          <button id="custom-fullscreen-btn" class="p-2 rounded-full hover:bg-white/10 text-white transition-all cursor-pointer flex items-center justify-center" aria-label="Toggle Fullscreen">
            <i class="w-5 h-5" data-lucide="maximize"></i>
          </button>
        </div>
      </div>
    </div>
  `;
  container.appendChild(controlsOverlay);

  // Initialize state variables on container
  container.dataset.playing = 'true';
  container.dataset.muted = 'true';

  // Load standard lucide icons for the newly added buttons
  if (window.lucide) {
    window.lucide.createIcons({
      attrs: {
        'stroke-width': 2
      },
      nameAttr: 'data-lucide'
    });
  }

  // Event handlers
  const playBtn = controlsOverlay.querySelector('#custom-play-btn');
  const muteBtn = controlsOverlay.querySelector('#custom-mute-btn');
  const fullscreenBtn = controlsOverlay.querySelector('#custom-fullscreen-btn');
  const centerPlayIcon = controlsOverlay.querySelector('.play-center-btn');
  const progressFill = controlsOverlay.querySelector('#player-progress-fill');
  const volumeLabel = controlsOverlay.querySelector('#volume-label');

  // Helper to send message to iframe
  function sendCommand(func, args = []) {
    try {
      iframe.contentWindow.postMessage(JSON.stringify({
        event: 'command',
        func: func,
        args: args
      }), '*');
    } catch (e) {
      console.error('Failed to postMessage to YouTube iframe:', e);
    }
  }

  // Play / Pause toggle
  function togglePlay() {
    const isPlaying = container.dataset.playing === 'true';
    if (isPlaying) {
      sendCommand('pauseVideo');
      container.dataset.playing = 'false';
      playBtn.innerHTML = `<i class="w-5 h-5" id="btn-play-icon" data-lucide="play"></i>`;
      centerPlayIcon.innerHTML = `<i class="w-6 h-6 text-white center-play-icon" data-lucide="play"></i>`;
    } else {
      sendCommand('playVideo');
      container.dataset.playing = 'true';
      playBtn.innerHTML = `<i class="w-5 h-5" id="btn-play-icon" data-lucide="pause"></i>`;
      centerPlayIcon.innerHTML = `<i class="w-6 h-6 text-white center-play-icon" data-lucide="pause"></i>`;
    }
    if (window.lucide) {
      window.lucide.createIcons({
        attrs: { 'stroke-width': 2 },
        nameAttr: 'data-lucide'
      });
    }
  }

  // Mute / Unmute toggle
  function toggleMute() {
    const isMuted = container.dataset.muted === 'true';
    if (isMuted) {
      sendCommand('unMute');
      sendCommand('setVolume', [80]);
      container.dataset.muted = 'false';
      muteBtn.innerHTML = `<i class="w-5 h-5" id="btn-mute-icon" data-lucide="volume-2"></i>`;
      volumeLabel.textContent = '80%';
    } else {
      sendCommand('mute');
      container.dataset.muted = 'true';
      muteBtn.innerHTML = `<i class="w-5 h-5" id="btn-mute-icon" data-lucide="volume-x"></i>`;
      volumeLabel.textContent = 'Muted';
    }
    if (window.lucide) {
      window.lucide.createIcons({
        attrs: { 'stroke-width': 2 },
        nameAttr: 'data-lucide'
      });
    }
  }

  // Fullscreen toggle
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      container.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  }

  // Clicking overlay (excluding progress bar & controls row) toggles play/pause
  controlsOverlay.addEventListener('click', (e) => {
    if (e.target.closest('.pointer-events-auto') || e.target.closest('#player-progress-bar')) {
      return;
    }
    togglePlay();
  });

  playBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
  muteBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleMute(); });
  fullscreenBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFullscreen(); });

  // Fake Progress Bar Simulation (Loops along with the video loop)
  let progress = 0;
  const progressInterval = setInterval(() => {
    if (container.dataset.playing === 'true') {
      progress += 0.5;
      if (progress >= 100) progress = 0;
      progressFill.style.width = `${progress}%`;
    }
  }, 100);

  // Clean up interval if container is removed
  const observer = new MutationObserver((mutations) => {
    if (!document.body.contains(container)) {
      clearInterval(progressInterval);
      observer.disconnect();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // Handle iframe loaded event
  iframe.addEventListener('load', () => {
    loader.classList.add('opacity-0');
    setTimeout(() => {
      loader.remove();
    }, 500);

    iframe.classList.remove('opacity-0');
    iframe.classList.add('opacity-100');

    // Trigger autoplay commands
    sendCommand('playVideo');
    sendCommand('mute');

    if (onReadyCallback) {
      onReadyCallback();
    }
  });
}
