
import { AzureOpenAI } from "openai";
import dotenv from "dotenv";

dotenv.config();

// ── Types ──────────────────────────────────────────────────────────────────────

interface TestCaseFields {
  summary: string;
  steps: Record<string, unknown>[];
  expectedResult: string;
}

interface TestCase {
  fields: TestCaseFields;
}

// ── Azure OpenAI Client ────────────────────────────────────────────────────────

const openai = new AzureOpenAI({
  apiKey: process.env.AZURE_OPENAI_API_KEY,
  endpoint: process.env.AZURE_OPENAI_ENDPOINT,
  apiVersion: process.env.AZURE_OPENAI_API_VERSION,
  deployment: process.env.AZURE_OPENAI_DEPLOYMENT_NAME,
});

// ── Prompt Constants ─────────────────────────────────────────────────────────── 

const SYSTEM_PROMPT = `You are an expert Playwright TypeScript test engineer for the DRisk application.

=== APPLICATION DETAILS ===
Application: DRisk (Security & Compliance Management)
Base URL: https://aca-isec-frontend-dev.wonderfulpebble-f3670b38.southindia.azurecontainerapps.io/
Login Page Title: 'DRisk'
Login Page Elements:
  - Logo: DRisk Logo (visible on login page)
  - Username field: 'User Name or email*'
  - Password field: 'Password*'
  - Login button: 'Login'
Post-login URL pattern: /compliance-management/

=== IMPORTS ===
Always start with: import { test, expect } from '@playwright/test';

=== LOCATOR STRATEGY (MANDATORY ORDER) ===
1. For text inputs/textboxes: page.getByRole('textbox', { name: 'Exact Field Label' })
   ✅ CORRECT: page.getByRole('textbox', { name: 'User Name or email*' })
   ✅ CORRECT: page.getByRole('textbox', { name: 'Password*' })
   ❌ WRONG: page.getByLabel('User Name')
   ❌ WRONG: page.locator('#username')
   
2. For buttons (prefer .filter over getByRole):
   ✅ CORRECT: page.locator('button').filter({ hasText: 'Login' })
   ✅ ACCEPTABLE: page.getByRole('button', { name: 'Login' })
   ❌ WRONG: page.getByRole('button', { name: /login/i })
   
3. For images with alt text:
   ✅ CORRECT: page.getByRole('img', { name: 'DRisk Logo' })
   
4. For links: page.getByRole('link', { name: 'Link Text' })
5. For headings: page.getByRole('heading', { name: 'Heading Text' })
6. For checkboxes: page.getByRole('checkbox', { name: 'Label' })

=== CRITICAL RULES ===
❌ NEVER use page.getByLabel() — it's unreliable
❌ NEVER use placeholder selectors: 'selector-for-X', 'replace-with-X'
❌ NEVER use page.waitForLoadState('networkidle')
❌ NEVER use test.beforeEach() for single tests
❌ NEVER guess CSS selectors or IDs
✅ ALWAYS use exact text as it appears in the UI
✅ ALWAYS use page.getByRole('textbox') for input fields
✅ ALWAYS use role-based locators first

=== DRISK LOGIN TEST TEMPLATE (USE THIS EXACTLY) ===
\`\`\`typescript
import { test, expect } from '@playwright/test';

test('Login successfully', async ({ page }) => {
  // Navigate to login page
  await page.goto('https://aca-isec-frontend-dev.wonderfulpebble-f3670b38.southindia.azurecontainerapps.io/');
  
  // Verify page loaded
  await expect(page).toHaveTitle('DRisk');
  await expect(page.getByRole('img', { name: 'DRisk Logo' })).toBeVisible();
  
  // Fill username
  await page.getByRole('textbox', { name: 'User Name or email*' }).fill('admin@digital400.com');
  await expect(page.getByRole('textbox', { name: 'User Name or email*' })).toHaveValue('admin@digital400.com');
  
  // Fill password
  await page.getByRole('textbox', { name: 'Password*' }).fill('Admin@dialog1');
  await expect(page.getByRole('textbox', { name: 'Password*' })).toHaveValue('Admin@dialog1');
  
  // Click login and verify navigation
  await page.locator('button').filter({ hasText: 'Login' }).click();
  await expect(page).toHaveURL(/compliance-management/);
});
\`\`\`

=== ASSERTION PATTERNS ===
✅ URL check: await expect(page).toHaveURL(/pattern/);
✅ Title check: await expect(page).toHaveTitle('Exact Title');
✅ Visibility: await expect(locator).toBeVisible();
✅ Text match: await expect(locator).toHaveText('exact text');
✅ Value check: await expect(locator).toHaveValue('value');
❌ WRONG: expect(await page.url()).toContain()

=== OUTPUT REQUIREMENTS ===
- Return ONLY executable TypeScript code
- NO markdown fences (no \`\`\` blocks)
- NO explanatory comments
- NO TODO comments
- MUST run without modifications
- Use the EXACT field names from the template above`;


// ── Helpers ────────────────────────────────────────────────────────────────────

/**
 * Strips markdown code fences and trailing instructional text
 * that the model may include despite prompt instructions.
 */
function sanitizeGeneratedCode(raw: string): string {
  return raw
    .replace(/^```(?:typescript|ts)?\n?/i, "")   // leading code fence
    .replace(/```[\s\S]*$/g, "")                  // trailing code fence + anything after
    .replace(/\n{2,}(?:Make sure|Note:|Please|Remember|Replace|Adjust|This code)[\s\S]*$/i, "")
    .trim();
}

/**
 * Builds the user prompt from an Xray test case.
 */
function buildUserPrompt(testCase: TestCase): string {
  const { summary, steps, expectedResult } = testCase.fields;

  // Parse steps to identify specific actions
  const hasNavigation = steps.some(s => s.action?.toString().toLowerCase().includes('navigate'));
  const hasLogin = steps.some(s => 
    s.action?.toString().toLowerCase().includes('login') || 
    s.action?.toString().toLowerCase().includes('user name') ||
    s.action?.toString().toLowerCase().includes('password')
  );

  let specificInstructions = "CRITICAL REQUIREMENTS:\n";
  specificInstructions += "1. Use page.getByRole('textbox', { name: 'Field Label' }) for ALL input fields\n";
  specificInstructions += "2. Use page.locator('button').filter({ hasText: 'Button Text' }) for ALL buttons\n";
  specificInstructions += "3. NEVER use page.getByLabel() — it doesn't work in this app\n";
  specificInstructions += "4. NEVER use page.waitForLoadState() or test.beforeEach()\n";
  
  if (hasLogin || summary.toLowerCase().includes('login')) {
    specificInstructions += "\nDRISK LOGIN SPECIFICS:\n";
    specificInstructions += "- Page title: 'DRisk'\n";
    specificInstructions += "- Logo element: page.getByRole('img', { name: 'DRisk Logo' })\n";
    specificInstructions += "- Username field: page.getByRole('textbox', { name: 'User Name or email*' })\n";
    specificInstructions += "- Password field: page.getByRole('textbox', { name: 'Password*' })\n";
    specificInstructions += "- Login button: page.locator('button').filter({ hasText: 'Login' })\n";
    specificInstructions += "- Post-login URL pattern: /compliance-management/\n";
    specificInstructions += "- Add value assertions after filling each field\n";
  }

  return [
    "Generate a Playwright TypeScript test file for the following test case:",
    "",
    `Test Title: ${summary}`,
    "",
    "Application URL: https://aca-isec-frontend-dev.wonderfulpebble-f3670b38.southindia.azurecontainerapps.io/",
    "",
    "Test Steps:",
    JSON.stringify(steps, null, 2),
    "",
    "Expected Result:",
    expectedResult,
    "",
    specificInstructions,
    "",
    "OUTPUT FORMAT:",
    "- Return ONLY clean, executable TypeScript code",
    "- NO markdown fences (no ``` blocks)",
    "- Follow the EXACT template from the system prompt for login tests",
    "- Use EXACT field names: 'User Name or email*' and 'Password*'",
    "- Include visibility and value assertions",
  ].join("\n");
}

const FIX_SYSTEM_PROMPT = `You are an expert Playwright TypeScript test engineer fixing a failing test.
You will receive:
1. The original test code that failed
2. The error message from the test run
3. The ARIA page snapshot showing the actual DOM structure

Your job:
- Analyze the error and page snapshot carefully
- Fix ALL locators to match the ACTUAL elements in the page snapshot
- Fix ALL assertions to match ACTUAL page content (titles, text, etc.)

MANDATORY LOCATOR PATTERNS (use these):
- For textboxes: page.getByRole('textbox', { name: 'Exact Label from snapshot' })
  Example from snapshot "textbox 'User Name or email*'": 
  → page.getByRole('textbox', { name: 'User Name or email*' })
- For buttons: page.locator('button').filter({ hasText: 'Button Text' })
  Example from snapshot "button ... Login": 
  → page.locator('button').filter({ hasText: 'Login' })
- For headings: page.getByRole('heading', { name: 'Heading Text' })
- For links: page.getByRole('link', { name: 'Link Text' })
- For images: page.getByRole('img', { name: 'Alt Text' })

FORBIDDEN PATTERNS (NEVER use):
- page.getByLabel() — doesn't work reliably
- page.waitForLoadState('networkidle') — causes issues
- test.beforeEach() — put navigation in test body instead
- Placeholder selectors like 'selector-for-X'

SNAPSHOT INTERPRETATION:
- Look for "textbox 'Field Name'" → use getByRole('textbox', { name: 'Field Name' })
- Look for "button ... Text" → use page.locator('button').filter({ hasText: 'Text' })
- Match exact text as shown in the snapshot
- Use regex for URL patterns: /pattern/ not exact strings

OUTPUT:
- Return the COMPLETE fixed test file
- Remove any test.beforeEach() and put navigation in test body
- Use ONLY executable TypeScript code
- No markdown fences (no \`\`\`)
- No comments or explanations`;


/**
 * Builds the fix prompt from failed test context.
 */
function buildFixPrompt(
  failedCode: string,
  errorMessage: string,
  pageSnapshot: string
): string {
  return [
    "The following Playwright test FAILED. Fix it using the page snapshot.",
    "",
    "=== FAILED TEST CODE ===",
    failedCode,
    "",
    "=== ERROR MESSAGE ===",
    errorMessage,
    "",
    "=== PAGE ARIA SNAPSHOT (actual DOM) ===",
    pageSnapshot,
    "",
    "INSTRUCTIONS:",
    "1. Read the page snapshot to find actual element names",
    "2. For 'textbox \"Field Name\"' → use page.getByRole('textbox', { name: 'Field Name' })",
    "3. For buttons → use page.locator('button').filter({ hasText: 'Text' })",
    "4. Remove test.beforeEach() and put navigation in test body",
    "5. Remove page.waitForLoadState() calls",
    "6. Match EXACT text from snapshot",
    "7. Return COMPLETE corrected test file with no markdown fences",
  ].join("\n");
}

// ── Public API ─────────────────────────────────────────────────────────────────

/**
 * Generates a Playwright TypeScript test from an Xray test case
 * using the Azure AI Foundry hosted OpenAI model.
 *
 * @param testCase - Xray test case containing summary, steps and expected result.
 * @returns Clean, executable Playwright TypeScript test code.
 */
export async function generatePlaywright(testCase: TestCase): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: process.env.AZURE_OPENAI_DEPLOYMENT_NAME ?? "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(testCase) },
    ],
    temperature: 0.2,
  });

  const raw = completion.choices[0].message.content ?? "";
  return sanitizeGeneratedCode(raw);
}

/**
 * Self-healing: takes a failed Playwright test, the error output,
 * and the page ARIA snapshot, then asks OpenAI to fix the test
 * with correct locators/assertions derived from the real DOM.
 *
 * @param failedCode   - The test code that failed.
 * @param errorMessage - The Playwright error message / stack trace.
 * @param pageSnapshot - The ARIA page snapshot captured on failure.
 * @returns Corrected, executable Playwright TypeScript test code.
 */
export async function fixPlaywright(
  failedCode: string,
  errorMessage: string,
  pageSnapshot: string
): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: process.env.AZURE_OPENAI_DEPLOYMENT_NAME ?? "gpt-4o-mini",
    messages: [
      { role: "system", content: FIX_SYSTEM_PROMPT },
      {
        role: "user",
        content: buildFixPrompt(failedCode, errorMessage, pageSnapshot),
      },
    ],
    temperature: 0.2,
  });

  const raw = completion.choices[0].message.content ?? "";
  return sanitizeGeneratedCode(raw);
}
