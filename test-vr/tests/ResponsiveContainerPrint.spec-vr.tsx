import type { Page } from '@playwright/test';
import { expect, testWithThemes } from './fixtures';

type SurfaceSize = { width: number; height: number } | null;

const surfaceSelector = '.recharts-responsive-container svg.recharts-surface';

/**
 * Returns the rendered size of the chart surface, or null if no surface is rendered.
 */
async function getSurfaceSize(page: Page): Promise<SurfaceSize> {
  const surface = page.locator(surfaceSelector);
  if ((await surface.count()) === 0) {
    return null;
  }
  const box = await surface.first().boundingBox();
  if (box == null) {
    return null;
  }
  return { width: Math.round(box.width), height: Math.round(box.height) };
}

testWithThemes.describe('ResponsiveContainer in print media', () => {
  testWithThemes('renders at the size of a fixed-height ancestor', async ({ mountStory, page }) => {
    await page.emulateMedia({ media: 'print' });
    await mountStory('ResponsiveContainerPrint/FixedHeightAncestor');
    await expect.poll(() => getSurfaceSize(page)).toEqual({ width: 600, height: 300 });
  });

  testWithThemes('renders with a numeric height', async ({ mountStory, page }) => {
    await page.emulateMedia({ media: 'print' });
    await mountStory('ResponsiveContainerPrint/NumericHeight');
    await expect.poll(() => getSurfaceSize(page)).toEqual({ width: 600, height: 300 });
  });

  testWithThemes('renders with an aspect ratio', async ({ mountStory, page }) => {
    await page.emulateMedia({ media: 'print' });
    await mountStory('ResponsiveContainerPrint/Aspect');
    await expect.poll(() => getSurfaceSize(page)).toEqual({ width: 600, height: 300 });
  });

  testWithThemes('keeps the chart when switching between screen and print media', async ({ mountStory, page }) => {
    await page.emulateMedia({ media: 'screen' });
    await mountStory('ResponsiveContainerPrint/FixedHeightAncestor');
    await expect.poll(() => getSurfaceSize(page)).toEqual({ width: 600, height: 300 });

    await page.emulateMedia({ media: 'print' });
    await expect.poll(() => getSurfaceSize(page)).toEqual({ width: 600, height: 300 });

    await page.emulateMedia({ media: 'screen' });
    await expect.poll(() => getSurfaceSize(page)).toEqual({ width: 600, height: 300 });
  });

  /*
   * This documents a precondition of percentage sizes, it is not a desired feature:
   * when a print stylesheet removes the definite height of the ancestor,
   * the container measures a height of 0 and there is no size to render the chart into.
   * Use a definite print height, a numeric `height`, or `aspect` instead.
   * The chart must come back once the ancestor has a definite height again.
   */
  testWithThemes('recovers the chart after print styles collapse the ancestor height', async ({ mountStory, page }) => {
    await page.emulateMedia({ media: 'screen' });
    await mountStory('ResponsiveContainerPrint/CollapsedInPrint');
    await expect.poll(() => getSurfaceSize(page)).toEqual({ width: 600, height: 300 });

    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.recharts-responsive-container')).toHaveCSS('height', '0px');

    await page.emulateMedia({ media: 'screen' });
    await expect.poll(() => getSurfaceSize(page)).toEqual({ width: 600, height: 300 });
  });
});
