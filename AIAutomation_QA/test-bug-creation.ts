import { createBug } from "./utils/jira";

async function testBugCreation() {
  console.log("🧪 Testing Bug Creation Functionality\n");

  const testKey = "DIS-1497";
  const testSummary = "Invalid Credentials Using Login to the DRisk Application";
  const errorDetails = `Error Message:
expect(locator).toHaveText(expected)

Expected string: "Login Failed"
Received string: ""
Timeout: 5000ms

Call log:
  - expect.toHaveText with timeout 5000ms
  - waiting for getByRole('alert')

Stack Trace:
    at tests/DIS-1497.spec.ts:16:42
    Error: expect(locator).toHaveText(expected) failed`;

  try {
    const bugKey = await createBug(testKey, testSummary, errorDetails, "Development");
    console.log(`\n✅ Successfully created bug: ${bugKey}`);
    console.log(`\nYou can view the bug at: ${process.env.JIRA_URL}/browse/${bugKey}`);
  } catch (error: any) {
    console.error("\n❌ Failed to create bug:", error.message);
  }
}

testBugCreation();
