import * as fs from "fs";
import { getTestSetTests } from "./utils/xray";
import { generatePlaywright, fixPlaywright } from "./utils/openai";
import { saveTest } from "./agent/generator";
import { runTests, runSingleTest } from "./agent/executor";
import { pushResults } from "./agent/reporter";

const MAX_HEAL_RETRIES = 3;

/**
 * Self-healing loop for a single test:
 *  1. Generate initial code from test case
 *  2. Run it
 *  3. If it fails, feed error + page snapshot back to OpenAI
 *  4. Repeat up to MAX_HEAL_RETRIES times
 */
async function generateAndHeal(
  testKey: string,
  testCase: any
): Promise<boolean> {
  const specFile = `${testKey}.spec.ts`;

  // Step 1: Generate initial test
  console.log(`\n🔧 Generating test for ${testKey}...`);
  let code = await generatePlaywright(testCase);
  if (!code) {
    console.error(`  ✖ Failed to generate test for ${testKey}: no code returned`);
    return false;
  }
  saveTest(testKey, code);

  // Step 2: Run → check → heal loop
  for (let attempt = 1; attempt <= MAX_HEAL_RETRIES; attempt++) {
    console.log(`\n🏃 Run #${attempt} for ${testKey}...`);
    const result = runSingleTest(specFile);

    if (result.passed) {
      console.log(`  ✅ ${testKey} PASSED on attempt #${attempt}`);
      return true;
    }

    if (attempt === MAX_HEAL_RETRIES) {
      console.log(`  ❌ ${testKey} FAILED after ${MAX_HEAL_RETRIES} attempts. Giving up.`);
      return false;
    }

    // Self-heal: feed error + page snapshot to OpenAI
    console.log(`  🔄 Self-healing ${testKey} (attempt ${attempt + 1})...`);

    const currentCode = fs.readFileSync(`tests/${specFile}`, "utf-8");
    const fixedCode = await fixPlaywright(
      currentCode,
      result.errorMessage,
      result.pageSnapshot
    );

    if (!fixedCode) {
      console.error(`  ✖ OpenAI returned empty fix for ${testKey}`);
      return false;
    }

    saveTest(testKey, fixedCode);
    console.log(`  📝 Updated ${specFile} with healed code`);
  }

  return false;
}

async function run(testSetKey: string) {
  console.log(`\n${"═".repeat(60)}`);
  console.log(`🚀 AI QA Automation — Self-Healing Agent`);
  console.log(`   Test Set: ${testSetKey}`);
  console.log(`   Max heal retries: ${MAX_HEAL_RETRIES}`);
  console.log(`${"═".repeat(60)}\n`);

  const tests = await getTestSetTests(testSetKey);

  if (!tests || tests.length === 0) {
    console.error(`No tests found for test set "${testSetKey}". Exiting.`);
    return;
  }

  console.log(`📋 Found ${tests.length} test(s) to process.\n`);

  const results: { key: string; passed: boolean }[] = [];

  for (const test of tests) {
    const passed = await generateAndHeal(test.key, test);
    results.push({ key: test.key, passed });
  }

  // Summary
  console.log(`\n${"═".repeat(60)}`);
  console.log("📊 RESULTS SUMMARY");
  console.log(`${"═".repeat(60)}`);
  const passCount = results.filter((r) => r.passed).length;
  const failCount = results.filter((r) => !r.passed).length;
  for (const r of results) {
    console.log(`  ${r.passed ? "✅" : "❌"} ${r.key}`);
  }
  console.log(`\n  Total: ${results.length} | Passed: ${passCount} | Failed: ${failCount}`);
  console.log(`${"═".repeat(60)}\n`);

  // Run all tests together for final JSON report, then push to Xray
  console.log("📤 Running final combined execution for Xray reporting...");
  runTests();
  await pushResults();
}

run("DIS-1448");