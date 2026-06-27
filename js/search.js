/**
 * PixelMotion - Search and Text Highlighting Controller
 */

let searchTimeout = null;

/**
 * Bind search input with high-performance debounce (250ms)
 */
export function bindSearchInput(inputEl, onSearchCallback) {
  if (!inputEl) return;

  inputEl.addEventListener('input', (e) => {
    const value = e.target.value;
    
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    searchTimeout = setTimeout(() => {
      onSearchCallback(value);
    }, 250);
  });
}

/**
 * Wrap matching portions of a string in a highlighting HTML element
 */
export function highlightMatches(text, query) {
  if (!query || !text) return text;
  
  const escapedQuery = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'); // Escape regex special chars
  const regex = new RegExp(`(${escapedQuery})`, 'gi');
  
  return text.replace(regex, '<mark class="bg-amber-500/30 text-amber-200 rounded-sm px-0.5 no-underline font-medium border-b border-amber-500/50">$1</mark>');
}
