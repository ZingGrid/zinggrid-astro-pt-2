// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { initThemePickers, initGridThemes } from '../../src/scripts/theme.js';

beforeEach(() => {
  document.body.innerHTML = `
    <zing-grid data-fancy-grid theme="indigo"></zing-grid>
    <zing-grid data-fancy-grid theme="indigo"></zing-grid>
    <zing-grid theme="indigo" id="plain"></zing-grid>
    <label data-theme-picker>
      <select id="theme">
        <option selected value="indigo">Indigo</option>
        <option value="orange">Orange</option>
        <option value="dark">Dark</option>
      </select>
    </label>`;
});

function pick(value) {
  const select = document.querySelector('select');
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('theme picker', () => {
  it('emits theme-picker-change with the selected theme', () => {
    initThemePickers();
    let detail;
    document.addEventListener('theme-picker-change', (e) => (detail = e.detail));
    pick('orange');
    expect(detail).toEqual({ theme: 'orange' });
  });

  it('updates the theme attribute on every fancy grid', () => {
    initThemePickers();
    initGridThemes();
    pick('dark');
    const grids = document.querySelectorAll('zing-grid[data-fancy-grid]');
    expect(grids).toHaveLength(2);
    grids.forEach((g) => expect(g.getAttribute('theme')).toBe('dark'));
  });

  it('leaves grids without data-fancy-grid alone', () => {
    initThemePickers();
    initGridThemes();
    pick('orange');
    expect(document.querySelector('#plain').getAttribute('theme')).toBe('indigo');
  });

  it('can switch themes repeatedly', () => {
    initThemePickers();
    initGridThemes();
    pick('orange');
    pick('indigo');
    expect(document.querySelector('zing-grid').getAttribute('theme')).toBe('indigo');
  });
});
