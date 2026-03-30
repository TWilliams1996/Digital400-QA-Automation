import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

// ── Types ────────────────────────────────────────────────────────────────────

export interface TestResult {
  passed: boolean;
  errorMessage: string;
  pageSnapshot: string;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Searches the test-results directory for error-context.md files
 * that belong to the given spec file and extracts the page snapshot.
 */
function extractPageSnapshot(specFileName: string): string {
  const testResultsDir = path.resolve("test-results");
  if (!fs.existsSync(testResultsDir)) return "";

  const baseName = specFileName.replace(".spec.ts", "");
  const dirs = fs.readdirSync(testResultsDir).filter((d) => d.startsWith(baseName));

  for (const dir of dirs) {
    const contextFile = path.join(testResultsDir, dir, "error-context.md");
    if (fs.existsSync(contextFile)) {
      return fs.readFileSync(contextFile, "utf-8");
    }
  }
  return "";
}

/**
 * Extracts error messages from Playwright JSON output for a specific spec.
 */
function extractErrors(jsonOutput: string, specFileName: string): string {
  try {
    const report = JSON.parse(jsonOutput);
    const errors: string[] = [];

    for (const suite of report.suites || []) {
      if (suite.file !== specFileName) continue;

      const collectErrors = (suiteOrSpec: any) => {
        for (const spec of suiteOrSpec.specs || []) {
          for (const test of spec.tests || []) {
            for (const result of test.results || []) {
              if (result.status === "failed") {
                for (const err of result.errors || []) {
                  // Strip ANSI codes for cleaner messages
                  const clean = (err.message || "")
                    .replace(/\u001b\[[0-9;]*m/g, "")
                    .trim();
                  if (clean) errors.push(clean);
                }
              }
            }
          }
        }
        for (const childSuite of suiteOrSpec.suites || []) {
          collectErrors(childSuite);
        }
      };

      collectErrors(suite);
    }

    return errors.join("\n\n---\n\n") || "Test failed (no detailed error captured).";
  } catch {
    return "Failed to parse test output.";
  }
}

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Runs all tests and saves JSON output (legacy behavior).
 */
export function runTests() {
  try {
    const output = execSync("npx playwright test --reporter=json", {
      encoding: "utf-8",
      stdio: "pipe",
    });
    fs.writeFileSync("results/output.json", output);
    console.log("✅ Tests executed successfully");
  } catch (error: any) {
    if (error.stdout) {
      fs.writeFileSync("results/output.json", error.stdout);
      console.log("⚠️ Tests completed with failures");
    }
    if (error.stderr) {
      console.error("Test execution error:");
      console.error(error.stderr);
    }
    if (!error.stdout && error.status !== 1) {
      throw error;
    }
  }
}

/**
 * Runs a single spec file and returns structured results
 * including error messages and the page snapshot for self-healing.
 *
 * @param specFile - The spec filename (e.g. "39018.spec.ts")
 * @returns TestResult with pass/fail status, error message, and page snapshot.
 */
export function runSingleTest(specFile: string): TestResult {
  const specPath = `tests/${specFile}`;
  const jsonOutputPath = `results/${specFile.replace(".spec.ts", "")}-output.json`;

  try {
    const output = execSync(
      `npx playwright test "${specPath}" --reporter=json --project=chromium`,
      { encoding: "utf-8", stdio: "pipe" }
    );
    fs.writeFileSync(jsonOutputPath, output);
    console.log(`  ✅ ${specFile} passed`);
    return { passed: true, errorMessage: "", pageSnapshot: "" };
  } catch (error: any) {
    const jsonOutput = error.stdout || "";
    if (jsonOutput) {
      fs.writeFileSync(jsonOutputPath, jsonOutput);
    }

    const errorMessage = extractErrors(jsonOutput, specFile);
    const pageSnapshot = extractPageSnapshot(specFile);

    console.log(`  ❌ ${specFile} failed`);
    return { passed: false, errorMessage, pageSnapshot };
  }
}