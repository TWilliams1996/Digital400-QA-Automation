import axios from "axios";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

async function fetchAndWriteTests() {
  const testSetKey = "DIS-1448";

  // Authenticate
  const tokenRes = await axios.post(
    "https://xray.cloud.getxray.app/api/v2/authenticate",
    {
      client_id: process.env.XRAY_CLIENT_ID,
      client_secret: process.env.XRAY_CLIENT_SECRET,
    }
  );
  const token = tokenRes.data;
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // Step 1: Resolve Jira key → internal ID
  const lookupRes = await axios.post(
    "https://xray.cloud.getxray.app/api/v2/graphql",
    {
      query: `{ getTestSets(jql: "key = ${testSetKey}", limit: 1) { total results { issueId jira(fields: ["summary"]) } } }`,
    },
    { headers }
  );

  const testSets = lookupRes.data?.data?.getTestSets;
  if (!testSets || testSets.total === 0) {
    console.error(`Test set "${testSetKey}" not found.`);
    return;
  }

  const internalId = testSets.results[0].issueId;
  const testSetSummary = testSets.results[0].jira?.summary || "";

  // Step 2: Fetch tests with full details
  const response = await axios.post(
    "https://xray.cloud.getxray.app/api/v2/graphql",
    {
      query: `
        {
          getTestSet(issueId: "${internalId}") {
            issueId
            tests(limit: 100) {
              results {
                issueId
                jira(fields: ["summary"])
                testType {
                  name
                }
                steps {
                  action
                  data
                  result
                }
              }
            }
          }
        }
      `,
    },
    { headers }
  );

  const tests = response.data?.data?.getTestSet?.tests?.results || [];

  // Build Markdown
  const lines: string[] = [];
  lines.push(`# Test Set: ${testSetKey}`);
  lines.push(`**Summary:** ${testSetSummary}`);
  lines.push(`**Internal ID:** ${internalId}`);
  lines.push(`**Total Tests:** ${tests.length}`);
  lines.push("");
  lines.push("---");
  lines.push("");

  tests.forEach((test: any, index: number) => {
    const summary = test.jira?.summary || "N/A";
    const type = test.testType?.name || "N/A";
    const steps = test.steps || [];

    lines.push(`## ${index + 1}. ${summary}`);
    lines.push("");
    lines.push(`| Field | Value |`);
    lines.push(`|-------|-------|`);
    lines.push(`| **Issue ID** | ${test.issueId} |`);
    lines.push(`| **Test Type** | ${type} |`);
    lines.push(`| **Steps Count** | ${steps.length} |`);
    lines.push("");

    if (steps.length > 0) {
      lines.push(`### Steps`);
      lines.push("");
      lines.push(`| # | Action | Data | Expected Result |`);
      lines.push(`|---|--------|------|-----------------|`);
      steps.forEach((step: any, si: number) => {
        const action = (step.action || "").replace(/\n/g, " ").replace(/\|/g, "\\|");
        const data = (step.data || "").replace(/\n/g, " ").replace(/\|/g, "\\|");
        const result = (step.result || "").replace(/\n/g, " ").replace(/\|/g, "\\|");
        lines.push(`| ${si + 1} | ${action} | ${data} | ${result} |`);
      });
      lines.push("");
    }

    lines.push("---");
    lines.push("");
  });

  const outputPath = `results/test-set-${testSetKey}.md`;
  fs.mkdirSync("results", { recursive: true });
  fs.writeFileSync(outputPath, lines.join("\n"), "utf-8");
  console.log(`✅ Written ${tests.length} tests to ${outputPath}`);
}

fetchAndWriteTests().catch(console.error);
