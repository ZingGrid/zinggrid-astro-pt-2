export const GRID_QUERY = 'zing-grid[data-fancy-grid]';
export const PICKER_QUERY = '[data-theme-picker]>select';

/** Dispatch `theme-picker-change` whenever a theme picker select changes. */
export function initThemePickers(doc = document) {
  const pickers = [...doc.querySelectorAll(PICKER_QUERY)];
  pickers.forEach((picker) => {
    picker.addEventListener('change', () => {
      picker.dispatchEvent(
        new CustomEvent('theme-picker-change', {
          bubbles: true,
          detail: { theme: picker.value },
        })
      );
    });
  });
  return pickers;
}

/** Apply the picked theme to every fancy grid on the page. */
export function initGridThemes(doc = document) {
  const grids = [...doc.querySelectorAll(GRID_QUERY)];
  doc.addEventListener('theme-picker-change', (e) => {
    grids.forEach((grid) => grid.setAttribute('theme', e.detail.theme));
  });
  return grids;
}
