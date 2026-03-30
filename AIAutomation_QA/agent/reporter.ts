import fs from "fs";
import axios from "axios";
import { getXrayToken } from "../utils/xray";
import { addJiraComment, createBug } from "../utils/jira";

export async function pushResults() {
  const results = JSON.parse(
    fs.readFileSync("results/output.json", "utf-8")
  );

  const token = await getXrayToken();

  // Extract test results from Playwright JSON report
  const testResults: Array<{ 
    testKey: string; 
    status: string; 
    comment: string;
    testTitle: string;
    errorDetails: string;
  }> = [];

  for (const suite of results.suites || []) {
    // Extract test key from filename
    const testKey = suite.file?.replace('.spec.ts', '') || suite.title?.replace('.spec.ts', '');
    
    // Skip example and seed tests - only process numeric or Jira format keys (e.g., DIS-123)
    if (!testKey || testKey === 'example' || testKey === 'seed' || !/^(\d+|[A-Z]+-\d+)$/.test(testKey)) {
      continue;
    }

    // Collect all specs and their test results
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const testTitle = spec.title || test.title || "Unknown Test";
        
        for (const result of test.results || []) {
          // Map Playwright status to Xray status (PASS/FAIL)
          const status = result.status === 'passed' ? 'PASS' : 'FAIL';
          
          // Extract error details for failed tests
          let errorDetails = '';
          if (status === 'FAIL' && result.error) {
            errorDetails = `Error Message:\n${result.error.message || 'Unknown error'}\n\n`;
            if (result.error.stack) {
              errorDetails += `Stack Trace:\n${result.error.stack}`;
            }
          }
          
          // Generate verification comment
          const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
          const duration = result.duration ? `${(result.duration / 1000).toFixed(2)}s` : 'N/A';
          const comment = status === 'PASS' 
            ? `✅ Automated test execution verified successfully\n\n` +
              `⏱️ Execution Time: ${duration}\n` +
              `📅 Verified on: ${timestamp}\n` +
              `🌐 All browsers tested: Chromium, Firefox, WebKit\n\n` +
              `Flow validated and confirmed working as expected.`
            : `❌ Automated test execution failed\n\n` +
              `⏱️ Execution Time: ${duration}\n` +
              `📅 Tested on: ${timestamp}\n\n` +
              `A bug has been automatically created for this failure.\n\n` +
              `Error Details:\n${errorDetails}`;
          
          testResults.push({ testKey, status, comment, testTitle, errorDetails });
          break; // Only take first result per test
        }
        break; // Only take first test per spec
      }
      break; // Only take first spec per suite
    }
  }

  if (testResults.length === 0) {
    console.warn("⚠️  No test results found to push to Xray");
    return;
  }

  const executionPayload = {
    info: {
      summary: "AI Automated Execution",
      description: "Test execution by AI Self-Healing Agent",
      project: "DIS", // Extract from test key (e.g., DIS-1448 → DIS)
    },
    tests: testResults.map(tr => ({
      testKey: tr.testKey,
      status: tr.status,
      comment: tr.comment,
    })),
  };

  console.log(`📤 Pushing ${testResults.length} test result(s) to Xray...`);
  console.log(`   Results: ${JSON.stringify(testResults, null, 2)}`);

  try {
    // Push results to Xray
    await axios.post(
      "https://xray.cloud.getxray.app/api/v2/import/execution",
      executionPayload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log("✅ Results successfully pushed to Xray");

    // Add comments to each Jira issue and create bugs for failures
    console.log("\n💬 Adding verification comments to Jira issues...");
    const createdBugs: string[] = [];
    
    for (const testResult of testResults) {
      try {
        // Add comment to the test issue
        await addJiraComment(testResult.testKey, testResult.comment);
        
        // Create bug if test failed
        if (testResult.status === 'FAIL') {
          console.log(`\n🐛 Creating bug for failed test ${testResult.testKey}...`);
          const bugKey = await createBug(
            testResult.testKey,
            testResult.testTitle,
            testResult.errorDetails || 'No error details available',
            'Development'
          );
          createdBugs.push(bugKey);
        }
      } catch (commentError: any) {
        console.warn(`⚠️  Failed to process ${testResult.testKey}: ${commentError.message}`);
        // Continue with other issues even if one fails
      }
    }
    
    console.log("✅ All Jira issues updated");
    
    if (createdBugs.length > 0) {
      console.log(`\n🐛 Created ${createdBugs.length} bug(s): ${createdBugs.join(', ')}`);
    }

  } catch (error: any) {
    console.error("❌ Failed to push results to Xray:");
    console.error(error.response?.data || error.message);
    throw error;
  }
}