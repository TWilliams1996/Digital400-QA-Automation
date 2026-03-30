import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

/**
 * Posts a comment to a Jira issue using Jira REST API v2
 * @param issueKey - The Jira issue key (e.g., "DIS-1449")
 * @param comment - The comment text to post
 */
export async function addJiraComment(
  issueKey: string,
  comment: string
): Promise<void> {
  const jiraUrl = process.env.JIRA_URL;
  const email = process.env.JIRA_EMAIL;
  const apiToken = process.env.JIRA_API_TOKEN;

  if (!jiraUrl || !email || !apiToken) {
    throw new Error(
      "Missing Jira credentials. Please set JIRA_URL, JIRA_EMAIL, and JIRA_API_TOKEN in .env"
    );
  }

  // Create Basic Auth token
  const auth = Buffer.from(`${email}:${apiToken}`).toString("base64");

  const payload = {
    body: comment,
  };

  try {
    await axios.post(
      `${jiraUrl}/rest/api/2/issue/${issueKey}/comment`,
      payload,
      {
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log(`💬 Comment added to Jira issue ${issueKey}`);
  } catch (error: any) {
    console.error(`❌ Failed to add comment to Jira issue ${issueKey}:`);
    console.error(error.response?.data || error.message);
    throw error;
  }
}

/**
 * Creates a bug in Jira with detailed test failure information
 * @param testKey - The original test key (e.g., "DIS-1449")
 * @param testSummary - Summary of the test that failed
 * @param errorDetails - Detailed error information from the test run
 * @param environment - Test environment details
 * @returns The created bug's issue key
 */
export async function createBug(
  testKey: string,
  testSummary: string,
  errorDetails: string,
  environment: string = "Development"
): Promise<string> {
  const jiraUrl = process.env.JIRA_URL;
  const email = process.env.JIRA_EMAIL;
  const apiToken = process.env.JIRA_API_TOKEN;

  if (!jiraUrl || !email || !apiToken) {
    throw new Error(
      "Missing Jira credentials. Please set JIRA_URL, JIRA_EMAIL, and JIRA_API_TOKEN in .env"
    );
  }

  const auth = Buffer.from(`${email}:${apiToken}`).toString("base64");
  
  // Extract project key from test key (e.g., DIS-1449 → DIS)
  const projectKey = testKey.match(/^[A-Z]+/)?.[0] || "DIS";

  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);

  const payload = {
    fields: {
      project: {
        key: projectKey,
      },
      summary: `Automated Test Failure: ${testSummary}`,
      description: `h2. 🤖 Automated Bug Report\n\n` +
        `*Test Case:* ${testKey}\n` +
        `*Test Name:* ${testSummary}\n` +
        `*Environment:* ${environment}\n` +
        `*Detected On:* ${timestamp}\n` +
        `*Reporter:* AI Self-Healing Agent\n\n` +
        `----\n\n` +
        `h3. 🔴 Failure Details\n\n` +
        `{code}\n${errorDetails}\n{code}\n\n` +
        `----\n\n` +
        `h3. 🔗 Related Test\n` +
        `This bug was automatically detected during execution of test case [${testKey}|${jiraUrl}/browse/${testKey}].\n\n` +
        `h3. 📋 Steps to Reproduce\n` +
        `Please refer to the test steps in ${testKey}.\n\n` +
        `h3. ✅ Expected Result\n` +
        `Test should pass according to the expected behavior defined in ${testKey}.\n\n` +
        `h3. ❌ Actual Result\n` +
        `Test failed with the error shown above.\n\n` +
        `_This bug was automatically created by the AI Self-Healing Agent._`,
      issuetype: {
        name: "Bug",
      },
      priority: {
        name: "High",
      },
      labels: ["automated-test", "ai-detected", "test-failure"],
    },
  };

  try {
    const response = await axios.post(
      `${jiraUrl}/rest/api/2/issue`,
      payload,
      {
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
      }
    );
    
    const bugKey = response.data.key;
    console.log(`🐛 Bug created: ${bugKey}`);
    
    // Link the bug to the original test issue
    try {
      await linkIssues(bugKey, testKey, "Relates");
    } catch (linkError: any) {
      console.warn(`⚠️  Failed to link bug ${bugKey} to test ${testKey}`);
    }
    
    return bugKey;
  } catch (error: any) {
    console.error(`❌ Failed to create bug for ${testKey}:`);
    console.error(error.response?.data || error.message);
    throw error;
  }
}

/**
 * Links two Jira issues together
 * @param inwardIssue - The bug issue key
 * @param outwardIssue - The test issue key
 * @param linkType - The type of link (e.g., "Relates", "Blocks", "Cloners")
 */
async function linkIssues(
  inwardIssue: string,
  outwardIssue: string,
  linkType: string = "Relates"
): Promise<void> {
  const jiraUrl = process.env.JIRA_URL;
  const email = process.env.JIRA_EMAIL;
  const apiToken = process.env.JIRA_API_TOKEN;

  const auth = Buffer.from(`${email}:${apiToken}`).toString("base64");

  const payload = {
    type: {
      name: linkType,
    },
    inwardIssue: {
      key: inwardIssue,
    },
    outwardIssue: {
      key: outwardIssue,
    },
  };

  try {
    await axios.post(
      `${jiraUrl}/rest/api/2/issueLink`,
      payload,
      {
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log(`🔗 Linked ${inwardIssue} to ${outwardIssue}`);
  } catch (error: any) {
    // Silently fail if link type doesn't exist
    throw error;
  }
}
