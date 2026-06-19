import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('Part B — Page Object Model Verification', () => {

  test('TC-POM-001: Positive Login Test via Page Class methods', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    
    // Abstract inputs completely away into programmatic page objects
    await loginPage.login('standard_user', 'secret_sauce');

    await expect(page).toHaveURL(/inventory/);
    await expect(page.locator('.title')).toHaveText('Products');
  });

  test('TC-POM-002: Negative Login Test via Page Class fields', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    
    await loginPage.login('standard_user', 'invalid_password');

    // Explicitly assert visibility via the class properties mapping wrapper
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Username and password do not match any user in this service');
  });
});