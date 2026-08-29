import { expect, test } from '@playwright/test';

test('challenge code round-trip', async ({ browser }) => {
  const contextA = await browser.newContext();
  const pageA = await contextA.newPage();
  await pageA.goto('http://localhost:5173/');

  const currentCodeFieldA = pageA.locator('input[name=challengeCodeCurrent]');
  await expect(currentCodeFieldA).toBeVisible();
  const initialCode = await currentCodeFieldA.inputValue();

  // Stage a difficulty change; starting the challenge applies pending settings
  await pageA.locator('.settings .menu-section button', { hasText: 'Ultra' }).click();
  await pageA.locator('select[name=challengeLength]').selectOption('5');
  await pageA.locator('button[name=newChallenge]').click();

  const challengeCode = await currentCodeFieldA.inputValue();
  expect(challengeCode).not.toEqual(initialCode);
  await expect(pageA.locator('.progress-counter')).toContainText('/ 5');

  const firstPokemon = await pageA.locator('input[name=pokemonGuess]').getAttribute('data-pokemon-number');

  // Import the code in a fresh context (clean localStorage, default settings)
  const contextB = await browser.newContext();
  const pageB = await contextB.newPage();
  await pageB.goto('http://localhost:5173/');

  await pageB.locator('input[name=challengeCodeImport]').fill(challengeCode);
  await pageB.locator('button[name=importChallenge]').click();

  await expect(pageB.locator('input[name=challengeCodeCurrent]')).toHaveValue(challengeCode);
  await expect(pageB.locator('input[name=pokemonGuess]')).toHaveAttribute('data-pokemon-number', firstPokemon!);
  await expect(pageB.locator('.settings .menu-section button', { hasText: 'Ultra' })).toHaveClass(/selected/);
  await expect(pageB.locator('.progress-counter')).toContainText('/ 5');

  await contextA.close();
  await contextB.close();
});

test('invalid challenge code shows an error and changes nothing', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  const currentCodeField = page.locator('input[name=challengeCodeCurrent]');
  await expect(currentCodeField).toBeVisible();
  const initialCode = await currentCodeField.inputValue();

  await page.locator('input[name=challengeCodeImport]').fill('wtp1:not-a-real-code');
  await page.locator('button[name=importChallenge]').click();

  await expect(page.locator('.challenge-message')).toBeVisible();
  await expect(currentCodeField).toHaveValue(initialCode);
});
