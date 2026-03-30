import { execSync } from "child_process";
import { pushResults } from "./agent/reporter";
import fs from "fs";

async function demonstrateBugCreation() {
  console.log("═".repeat(70));
  console.log("🧪 DEMO: Automatic Bug Creation When Tests Fail");
  console.log("═".repeat(70));

  console.log("\n📋 Scenario: Running DIS-1497 (Invalid Login Test)");
  console.log("   This test should FAIL if the error message validation fails\n");

  try {
    // Run the test
    console.log("🏃 Executing Playwright test...\n");
    execSync("npx playwright test tests/DIS-1497.spec.ts --reporter=json", {
      encoding: "utf-8",
      stdio: "pipe",
    });
    console.log("✅ Test passed (unexpected)");
  } catch (error: any) {
    // Test failed - this is expected for demo
    if (error.stdout) {
      fs.writeFileSync("results/output.json", error.stdout);
      console.log("❌ Test failed (expected for demo)\n");

      console.log("═".repeat(70));
      console.log("📤 Pushing Results to Xray and Creating Bugs...");
      console.log("═".repeat(70));
      console.log("");

      // This will:
      // 1. Push test results to Xray
      // 2. Add comments to the test issue
      // 3. Create a bug in Jira with detailed error information
      // 4. Link the bug to the test issue
      await pushResults();

      console.log("\n" + "═".repeat(70));
      console.log("✅ DEMO COMPLETE");
      console.log("═".repeat(70));
      console.log("\n📝 What happened:");
      console.log("   1. ✅ Test results pushed to Xray");
      console.log("   2. 💬 Comment added to test issue (DIS-1497)");
      console.log("   3. 🐛 Bug automatically created in Jira");
      console.log("   4. 🔗 Bug linked to the test issue");
      console.log("\n🌐 Check your Jira to see the created bug!");
    }
  }
}

demonstrateBugCreation();
