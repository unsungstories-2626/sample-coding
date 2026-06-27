/**
 * PixelMotion - Theme Controller
 */
import { getStoredTheme, saveTheme } from './utils.js';

export function initTheme() {
  const currentTheme = getStoredTheme();
  applyTheme(currentTheme);
  
  // Listen for DOM load to bind toggle buttons
  document.addEventListener('DOMContentLoaded', () => {
    bindThemeToggles();
  });
}

export function applyTheme(theme) {
  const html = document.documentElement;
  if (theme === 'dark') {
    html.classList.add('dark');
    html.style.colorScheme = 'dark';
  } else {
    html.classList.remove('dark');
    html.style.colorScheme = 'light';
  }
}

export function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.classList.contains('dark');
  const newTheme = isDark ? 'light' : 'dark';
  
  applyTheme(newTheme);
  saveTheme(newTheme);
  
  // Dispatch event for other listeners
  window.dispatchEvent(new CustomEvent('theme_changed', { detail: { theme: newTheme } }));
  
  // Update icons if any are currently rendered
  updateToggleIcons();
}

function bindThemeToggles() {
  const toggles = document.querySelectorAll('.theme-toggle-btn');
  toggles.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleTheme();
    });
  });
  updateToggleIcons();
}

export function updateToggleIcons() {
  const html = document.documentElement;
  const isDark = html.classList.contains('dark');
  const toggles = document.querySelectorAll('.theme-toggle-btn');
  
  toggles.forEach(btn => {
    // If the button has an inner SVG or icon element
    const moonIcon = btn.querySelector('.theme-moon');
    const sunIcon = btn.querySelector('.theme-sun');
    
    if (moonIcon && sunIcon) {
      if (isDark) {
        moonIcon.classList.add('hidden');
        sunIcon.classList.remove('hidden');
      } else {
        moonIcon.classList.remove('hidden');
        sunIcon.classList.add('hidden');
      }
    }
  });
}

// Auto-initialize immediately so there is no layout flash
initTheme();
