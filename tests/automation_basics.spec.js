import { test, expect } from '@playwright/test';

test.describe('Part A — Automation Basics', () => {

  test('Login — valid credentials', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    // Assert successful landing page routing via regex match
    await expect(page).toHaveURL(/inventory/);
    await expect(page.getByText('Products')).toBeVisible();
  });

  test('Login — invalid password', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('wrong_password');
    await page.getByRole('button', { name: 'Login' }).click();

    // Assert that the explicit validation error container manifests on screen
    await expect(page.locator('[data-test="error"]')).toBeVisible();
  });

  test('Add 2 items to cart', async ({ page }) => {
    // Session setup
    await page.goto('/');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    // Interact with product item grid action components
    const addToCartButtons = page.getByText('Add to cart');
    await addToCartButtons.nth(0).click();
    await addToCartButtons.nth(1).click();

    // Assert that the persistent reactive badge displays exactly 2 items
    await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
  });

  test('Complete checkout', async ({ page }) => {
    // Flow configuration pre-requisites
    await page.goto('/');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.getByText('Add to cart').first().click();
    await page.locator('.shopping_cart_link').click();

    // Proceed through checkout process funnel
    await page.getByRole('button', { name: 'Checkout' }).click();
    await page.getByPlaceholder('First Name').fill('Yousuf');
    await page.getByPlaceholder('Last Name').fill('Qureshi');
    await page.getByPlaceholder('Zip/Postal Code').fill('75500');
    
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Finish' }).click();

    // Assert successful end-to-end operational completion
    await expect(page.getByText('Thank you for your order!')).toBeVisible();
  });

  test('Logout', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    // Interact with the lateral side navigation menu components
    await page.locator('#react-burger-menu-btn').click();
    await page.locator('#logout_sidebar_link').click();

    // Assert redirection back to basic non-secure landing view
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test('Sort products by Price (Low to High)', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    // Select target low-to-high pricing categorization index option
    await page.locator('[data-test="product-sort-container"]').selectOption('lohi');

    // Parse visible data array content fields dynamically from DOM nodes
    const priceElements = await page.locator('.inventory_item_price').allTextContents();
    const priceNumbers = priceElements.map(p => parseFloat(p.replace('$', '')));

    // Assert that the first extracted index scalar is lower than or equal to the final index
    expect(priceNumbers[0]).toBeLessThanOrEqual(priceNumbers[priceNumbers.length - 1]);
  });
});