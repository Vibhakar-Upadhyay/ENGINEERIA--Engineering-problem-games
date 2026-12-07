import { expect, test } from '@playwright/test';

test.describe('ENGINEERIA — End-to-End Lab Verification', () => {
  test('renders landing page, 5 topics, and all 51 challenges in library with search/filters', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Learn engineering by playing with it/i })
    ).toBeVisible();
    await expect(page.getByText('0/51 solved')).toBeVisible();

    await page.getByRole('link', { name: /Browse All 51 Challenges/i }).click();
    await expect(page.getByText('Showing 51 of 51')).toBeVisible();

    await page.getByLabel('Search challenges').fill('Water Jug');
    await expect(page.getByText('Showing 1 of 51')).toBeVisible();
    await page.getByLabel('Search challenges').fill('');

    await page.getByRole('button', { name: /AI & Machine Learning \(11\)/i }).click();
    await expect(page.getByText('Showing 11 of 51')).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('opens Water Jug directly into playable mode, toggles X-Ray, completes, and persists across reload', async ({
    page,
  }) => {
    await page.goto('/challenge/water-jug');
    await expect(page.getByRole('heading', { name: 'Water Jug Measurement' })).toBeVisible();

    // Direct playable state: X-Ray toggle is immediately available
    await page.getByRole('button', { name: /X-Ray:/i }).click();
    await expect(page.getByText(/X-RAY BFS Optimal Path/i)).toBeVisible();

    const jugB = page
      .locator('div', { hasText: 'Jug B (5L)' })
      .filter({ has: page.getByRole('button', { name: 'Fill' }) })
      .first();
    const jugA = page
      .locator('div', { hasText: 'Jug A (3L)' })
      .filter({ has: page.getByRole('button', { name: 'Empty' }) })
      .first();

    await jugB.getByRole('button', { name: 'Fill' }).click();
    await jugB.getByRole('button', { name: 'Pour B → A' }).click();
    await jugA.getByRole('button', { name: 'Empty' }).click();
    await jugB.getByRole('button', { name: 'Pour B → A' }).click();
    await jugB.getByRole('button', { name: 'Fill' }).click();
    await jugB.getByRole('button', { name: 'Pour B → A' }).click();

    await expect(
      page.getByRole('status').filter({ hasText: /Water Jug Measurement/i })
    ).toBeVisible();

    await page.goto('/passport');
    await page.reload();
    await expect(page.getByText('1/51')).toBeVisible();
    await expect(page.getByText('#09 Water Jug Measurement')).toBeVisible();
  });

  test('has no horizontal overflow on mobile or desktop viewports', async ({ page }) => {
    await page.goto('/library');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);
  });
});
