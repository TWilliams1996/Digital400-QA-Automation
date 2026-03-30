import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

/**
 * Authenticate with Xray Cloud API and get a Bearer token.
 */
export async function getXrayToken(): Promise<string> {
  const response = await axios.post(
    "https://xray.cloud.getxray.app/api/v2/authenticate",
    {
      client_id: process.env.XRAY_CLIENT_ID,
      client_secret: process.env.XRAY_CLIENT_SECRET,
    }
  );
  return response.data; // returns a JWT token string
}

/**
 * Fetch tests belonging to a Test Set from Xray Cloud via GraphQL.
 */
export async function getTestSetTests(testSetKey: string) {
  const token = await getXrayToken();
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // Step 1: Resolve the Jira key to an internal issueId using getTestSets + JQL
  console.log(`Looking up test set "${testSetKey}"...`);
  const lookupRes = await axios.post(
    "https://xray.cloud.getxray.app/api/v2/graphql",
    {
      query: `{ getTestSets(jql: "key = ${testSetKey}", limit: 1) { total results { issueId jira(fields: ["summary"]) } } }`,
    },
    { headers }
  );

  if (lookupRes.data?.errors) {
    console.error("Xray GraphQL errors:", JSON.stringify(lookupRes.data.errors, null, 2));
  }

  const testSets = lookupRes.data?.data?.getTestSets;
  if (!testSets || testSets.total === 0) {
    console.error(`Test set "${testSetKey}" not found. It may not exist or may not be a Test Set issue type.`);
    return [];
  }

  const internalId = testSets.results[0].issueId;
  const summary = testSets.results[0].jira?.summary;
  console.log(`Found test set: ${testSetKey} (ID: ${internalId}) — "${summary}"`);

  // Step 2: Fetch the full test set with tests using the internal issueId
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
                jira(fields: ["key", "summary"])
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

  if (response.data?.errors) {
    console.error("Xray GraphQL errors:", JSON.stringify(response.data.errors, null, 2));
  }

  const testSet = response.data?.data?.getTestSet;
  if (!testSet) {
    console.error(`Failed to fetch test set details for ID ${internalId}.`);
    return [];
  }

  const tests = testSet.tests?.results;
  if (!tests || tests.length === 0) {
    console.warn(`Test set "${testSetKey}" has no tests.`);
    return [];
  }

  console.log(`Found ${tests.length} test(s) in test set "${testSetKey}".`);

  // Map to the format expected by openai.ts (test.key, test.fields.summary, etc.)
  return tests.map((test: any) => ({
    key: test.jira?.key || test.issueId,
    fields: {
      summary: test.jira?.summary || "",
      steps: test.steps || [],
      expectedResult:
        test.steps
          ?.map((s: any) => s.result)
          .filter(Boolean)
          .join("\n") || "",
    },
  }));
}
