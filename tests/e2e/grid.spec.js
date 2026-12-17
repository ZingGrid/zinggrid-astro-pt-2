import { test, expect } from '@playwright/test';

// Screenshots land in tests/e2e/screenshots/<test-name>/<step>.png
const shot = (page, testInfo, step) =>
  page.screenshot({
    fullPage: true, // the pager and theme picker sit below the fold
    path: `tests/e2e/screenshots/${testInfo.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}/${step}.png`,
  });

const grid = (page) => page.locator('zing-grid');
const pager = (page, action) => page.locator(`zg-pager [action="${action}"]`);
// Frozen columns render in #leftbody; scrolling columns in #mainbody.
const firstRowDates = (page) =>
  page.locator('zing-grid #leftbody zg-row').first().locator('zg-cell');

const state = (page) =>
  grid(page).evaluate((g) => ({
    pageIndex: g.getPageIndex(),
    pageSize: g.getPageSize(),
    sorted: g.getSortedColumn(),
  }));

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 900 });
  await page.goto('/');
  // keep the Astro dev toolbar out of screenshots
  await page.addStyleTag({ content: 'astro-dev-toolbar { display: none !important; }' });
  await expect(page.locator('zing-grid #mainbody zg-row').first()).toBeVisible();
  // wait for the pager and footer to finish rendering too
  await expect(pager(page, 'nextpage')).toBeVisible();
  await expect(page.locator('zg-pager zg-input[action="currpage"]')).toBeVisible();
  await expect(page.locator('zg-pager')).toContainText('Rows 1 - 7 of');
});

test('sort a column', async ({ page }, testInfo) => {
  await shot(page, testInfo, '1-before');
  expect((await state(page)).sorted).toBeFalsy();
  const before = await firstRowDates(page).allTextContents();

  await page.locator('zg-head-cell[data-field-index="AUD"]').click();

  await expect.poll(async () => (await state(page)).sorted).toMatchObject({
    fieldIndex: 'AUD',
    order: 'asc',
  });
  expect(await firstRowDates(page).allTextContents()).not.toEqual(before);
  await shot(page, testInfo, '2-sorted-asc');

  // second click flips direction
  await page.locator('zg-head-cell[data-field-index="AUD"]').click();
  await expect.poll(async () => (await state(page)).sorted).toMatchObject({
    order: 'desc',
  });
  await shot(page, testInfo, '3-sorted-desc');
});

test('sort and refresh grid', async ({ page }, testInfo) => {
  await shot(page, testInfo, '1-before');
  const before = await firstRowDates(page).allTextContents();
  await page.locator('zg-head-cell[data-field-index="AUD"]').click();
  await expect.poll(async () => (await state(page)).sorted).toBeTruthy();

  await shot(page, testInfo, '2-sorted');
  await pager(page, 'reload').click();

  await expect.poll(async () => (await state(page)).sorted).toBeFalsy();
  await expect.poll(() => firstRowDates(page).allTextContents()).toEqual(before);
  await shot(page, testInfo, '3-refreshed');
});

test('page to next page', async ({ page }, testInfo) => {
  await shot(page, testInfo, '1-before');
  const first = await firstRowDates(page).allTextContents();
  expect((await state(page)).pageIndex).toBe(1);

  await pager(page, 'nextpage').click();

  await expect.poll(async () => (await state(page)).pageIndex).toBe(2);
  await expect(page.locator('zg-pager')).toContainText('Rows 8 - 14 of');
  expect(await firstRowDates(page).allTextContents()).not.toEqual(first);
  await shot(page, testInfo, '2-after-next');

  await pager(page, 'prevpage').click();
  await expect.poll(async () => (await state(page)).pageIndex).toBe(1);
  await expect(page.locator('zg-pager')).toContainText('Rows 1 - 7 of');
  await shot(page, testInfo, '3-after-prev');
});

test('scroll grid and the two frozen columns stay in place', async ({ page }, testInfo) => {
  await shot(page, testInfo, '1-before');
  const frozen = () => firstRowDates(page).evaluateAll((cells) =>
    cells.map((c) => ({ text: c.textContent.trim(), left: Math.round(c.getBoundingClientRect().left) }))
  );
  const scrolling = () =>
    page.locator('zing-grid #mainbody zg-row').first().locator('zg-cell').first()
      .evaluate((c) => Math.round(c.getBoundingClientRect().left));

  const frozenBefore = await frozen();
  const scrollingBefore = await scrolling();
  expect(frozenBefore).toHaveLength(2);

  const body = page.locator('zing-grid #mainbody');
  await body.scrollIntoViewIfNeeded();
  await body.hover();
  // re-send the wheel until the grid has scrolled, in case it isn't ready for input yet
  await expect
    .poll(async () => {
      await page.mouse.wheel(600, 0);
      return scrolling();
    }, { timeout: 10000 })
    .toBeLessThan(scrollingBefore - 100);
  expect(await frozen()).toEqual(frozenBefore);
  // the frozen headers are the two Date-indexed header cells
  const frozenHeads = page.locator('zg-head-cell[data-field-index="Date"]');
  await expect(frozenHeads).toHaveCount(2);
  for (const head of await frozenHeads.all()) await expect(head).toBeInViewport();
  await shot(page, testInfo, '2-after');
});

test('change page size', async ({ page }, testInfo) => {
  await shot(page, testInfo, '1-before');
  const rows = page.locator('zing-grid #mainbody zg-row');
  await expect(rows).toHaveCount(7);

  await page.locator('zg-select[action="pagesize"]').click();
  await page.locator('zg-option-list span', { hasText: /^15$/ }).click();

  await expect.poll(async () => (await state(page)).pageSize).toBe(15);
  await expect(rows).toHaveCount(15);
  await shot(page, testInfo, '2-after');
});

test('theme dropdown updates the grid theme', async ({ page }, testInfo) => {
  await shot(page, testInfo, '1-before');
  await expect(grid(page)).toHaveAttribute('theme', 'indigo');

  await page.selectOption('#theme', 'orange');
  await expect(grid(page)).toHaveAttribute('theme', 'orange');
  await shot(page, testInfo, '2-orange');

  await page.selectOption('#theme', 'dark');
  await expect(grid(page)).toHaveAttribute('theme', 'dark');
  await shot(page, testInfo, '3-dark');

  await page.selectOption('#theme', 'indigo');
  await expect(grid(page)).toHaveAttribute('theme', 'indigo');
  await shot(page, testInfo, '4-indigo');
});

