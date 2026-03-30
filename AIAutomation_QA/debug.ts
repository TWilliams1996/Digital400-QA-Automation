import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

async function debug() {
  console.log("=== Step 1: Check env vars ===");
  console.log("XRAY_CLIENT_ID set:", !!process.env.XRAY_CLIENT_ID);
  console.log("XRAY_CLIENT_SECRET set:", !!process.env.XRAY_CLIENT_SECRET);

  console.log("\n=== Step 2: Authenticate ===");
  let token: string;
  try {
    const authRes = await axios.post(
      "https://xray.cloud.getxray.app/api/v2/authenticate",
      {
        client_id: process.env.XRAY_CLIENT_ID,
        client_secret: process.env.XRAY_CLIENT_SECRET,
      }
    );
    token = authRes.data;
    console.log("Token received:", typeof token === "string" ? `Yes (${token.length} chars)` : `Unexpected type: ${typeof token}`);
  } catch (err: any) {
    console.error("Auth FAILED:", err.response?.status, err.response?.data || err.message);
    return;
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const testSetKey = "DIS-934";

  // Try 1: Original query with issueId (Jira key)
  console.log(`\n=== Step 3a: getTestSet with issueId: "${testSetKey}" ===`);
  try {
    const res = await axios.post(
      "https://xray.cloud.getxray.app/api/v2/graphql",
      {
        query: `{ getTestSet(issueId: "${testSetKey}") { issueId tests(limit: 10) { results { issueId } } } }`,
      },
      { headers }
    );
    console.log("Response:", JSON.stringify(res.data, null, 2));
  } catch (err: any) {
    console.error("Error:", err.response?.status, err.response?.data || err.message);
  }

  // Try 2: Use getTestSets (plural) to search
  console.log(`\n=== Step 3b: getTestSets with jql filter ===`);
  try {
    const res = await axios.post(
      "https://xray.cloud.getxray.app/api/v2/graphql",
      {
        query: `{ getTestSets(jql: "key = ${testSetKey}", limit: 5) { total results { issueId jira(fields: ["summary"]) } } }`,
      },
      { headers }
    );
    console.log("Response:", JSON.stringify(res.data, null, 2));
  } catch (err: any) {
    console.error("Error:", err.response?.status, err.response?.data || err.message);
  }

  // Try 3: List any test sets to verify API access works
  console.log(`\n=== Step 3c: getTestSets (list any, limit 3) ===`);
  try {
    const res = await axios.post(
      "https://xray.cloud.getxray.app/api/v2/graphql",
      {
        query: `{ getTestSets(limit: 3) { total results { issueId jira(fields: ["summary"]) } } }`,
      },
      { headers }
    );
    console.log("Response:", JSON.stringify(res.data, null, 2));
  } catch (err: any) {
    console.error("Error:", err.response?.status, err.response?.data || err.message);
  }

  // Try 4: Introspect the schema for getTestSet to check parameter names
  console.log(`\n=== Step 4: Schema introspection for getTestSet ===`);
  try {
    const res = await axios.post(
      "https://xray.cloud.getxray.app/api/v2/graphql",
      {
        query: `{ __type(name: "Query") { fields { name args { name type { name kind ofType { name } } } } } }`,
      },
      { headers }
    );
    const fields = res.data?.data?.__type?.fields;
    const testSetField = fields?.find((f: any) => f.name === "getTestSet");
    const testSetsField = fields?.find((f: any) => f.name === "getTestSets");
    console.log("getTestSet args:", JSON.stringify(testSetField?.args, null, 2));
    console.log("getTestSets args:", JSON.stringify(testSetsField?.args, null, 2));
  } catch (err: any) {
    console.error("Error:", err.response?.status, err.response?.data || err.message);
  }
}

debug().catch(console.error);
