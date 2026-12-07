import { expect, testWithThemes } from './fixtures';

const kinds = ['area', 'bar', 'pie'] as const;
const layouts = ['grid', 'flex'] as const;

for (const layout of layouts) {
  for (const kind of kinds) {
    testWithThemes(
      `responsive ${kind} chart shrinks with its container in a ${layout} layout`,
      async ({ mountStory, page }) => {
        await mountStory('Responsive/ResizableCard', {
          kind,
          layout,
          mode: 'responsive',
          outerWidth: 1400,
        });
        const svg = page.locator('[data-testid="cell"] svg.recharts-surface').first();
        const cell = page.locator('[data-testid="cell"]');
        await expect(svg).toHaveAttribute('width', /.+/);

        const wide = Number(await svg.getAttribute('width'));
        expect(wide).toBeGreaterThan(600);

        await page.locator('[data-testid="outer"]').evaluate(element => {
          element.style.setProperty('width', '600px');
        });
        await expect.poll(async () => Number(await svg.getAttribute('width'))).toBeLessThan(wide);

        const cellWidth = await cell.evaluate(element => element.clientWidth);
        const narrow = Number(await svg.getAttribute('width'));
        expect(narrow).toBeLessThanOrEqual(cellWidth);
        expect(narrow).toBeLessThanOrEqual(600);
      },
    );

    testWithThemes(
      `ResponsiveContainer ${kind} chart shrinks in a ${layout} layout (control)`,
      async ({ mountStory, page }) => {
        await mountStory('Responsive/ResizableCard', {
          kind,
          layout,
          mode: 'container',
          outerWidth: 1400,
        });
        const svg = page.locator('[data-testid="cell"] svg.recharts-surface').first();
        await expect(svg).toHaveAttribute('width', /.+/);
        const wide = Number(await svg.getAttribute('width'));
        await page.locator('[data-testid="outer"]').evaluate(element => {
          element.style.setProperty('width', '600px');
        });
        await expect.poll(async () => Number(await svg.getAttribute('width'))).toBeLessThan(wide);
      },
    );
  }
}

testWithThemes(
  'responsive chart with a height prop in a block parent does not collapse',
  async ({ mountStory, page }) => {
    await mountStory('Responsive/BlockParentWithHeightProp');
    const svg = page.locator('[data-testid="block"] svg.recharts-surface');
    await expect(svg).toBeVisible();
    const svgBox = await svg.boundingBox();
    const wrapperBox = await page.locator('[data-testid="block"] .recharts-wrapper').boundingBox();
    expect(svgBox?.height).toBe(300);
    expect(wrapperBox?.height).toBe(300);
  },
);
