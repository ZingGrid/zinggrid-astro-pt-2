import { JSDOM } from 'jsdom';
import { describe, it, expect, beforeAll } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import CurrencyGrid from '../../src/components/CurrencyGrid.astro';
import currencyData from '../../src/data/currency.json';

// Renders the Astro component to HTML and checks the <zing-grid> configuration
// that drives sorting, paging, frozen columns and theming.
let doc;

beforeAll(async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(CurrencyGrid, {
    props: { data: JSON.stringify(currencyData), theme: 'indigo' },
  });
  doc = new JSDOM(html).window.document;
});

const grid = () => doc.querySelector('zing-grid');

describe('CurrencyGrid configuration', () => {
  it('enables sorting', () => {
    expect(grid().hasAttribute('sort')).toBe(true);
  });

  it('does not disable sorting on the currency columns', () => {
    const cols = [...doc.querySelectorAll('zg-column[type="number"]')];
    expect(cols.length).toBeGreaterThan(0);
    cols.forEach((c) => expect(c.getAttribute('sort')).not.toBe('disabled'));
  });

  it('enables the pager with a default page size of 7', () => {
    expect(grid().hasAttribute('pager')).toBe(true);
    expect(grid().getAttribute('page-size')).toBe('7');
  });

  it('offers the expected page size options, including the default', () => {
    const options = grid().getAttribute('page-size-options').split(',').map(Number);
    expect(options).toEqual([7, 15, 25, 50, 100, 200]);
    expect(options).toContain(Number(grid().getAttribute('page-size')));
  });

  it('freezes exactly the Year and Date columns', () => {
    const frozen = [...doc.querySelectorAll('zg-column[frozen]')];
    expect(frozen.map((c) => c.getAttribute('header'))).toEqual(['Year', 'Date']);
  });

  it('applies the theme prop and the hook the theme picker looks for', () => {
    expect(grid().getAttribute('theme')).toBe('indigo');
    expect(grid().hasAttribute('data-fancy-grid')).toBe(true);
  });

  it('renders a column per currency in the data', () => {
    const fields = Object.keys(currencyData[0]).filter((k) => k !== 'Date');
    const indexes = [...doc.querySelectorAll('zg-column[type="number"]')].map((c) =>
      c.getAttribute('index')
    );
    expect(indexes.sort()).toEqual(fields.sort());
  });
});
