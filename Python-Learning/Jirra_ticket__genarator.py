import requests
import json

# 🔥 Replace with your real values
JIRA_EMAIL = "thilina@digital400.com"
JIRA_TOKEN = "ATATT3xFfGF0r1P26wGOb0cguRuyTjCeOx66RexrRrjqv0F9KkPvF0HTriYJIhVMWCpt1Pwzc06uM201-WW-Edta67C3iJ4jK_RgMFzLAuNpj00YLTww1_4FPiqFXJWmWUFmKEzWhVcfDbBhUefvGsGIExvsWIpLc07k_Mgc0t6D8t2a4xrfeSU=69EA5F81"
JIRA_DOMAIN = "digital400.atlassian.net"
PROJECT_KEY = "AITP"

def read_markdown(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        return f.read()

def create_jira_issue(summary, description, issue_type):
    url = f"https://{JIRA_DOMAIN}/rest/api/3/issue"

    headers = {
        "Accept": "application/json",
        "Content-Type": "application/json"
    }

    payload = {
        "fields": {
            "project": {
                "key": PROJECT_KEY
            },
            "summary": summary,
            "description": description,
            "issuetype": {
                "name": issue_type
            }
        }
    }

    response = requests.post(
        url,
        headers=headers,
        auth=(JIRA_EMAIL, JIRA_TOKEN),
        data=json.dumps(payload)
    )

    response.raise_for_status()
    return response.json()

# 🔥 Read markdown file
md_content = read_markdown("jira_issue_from_confluence.md")

# 🔥 Extract summary from first line
summary = md_content.split("\n")[0].replace("#", "").strip()

# 🔥 Create Task
task = create_jira_issue(summary + " - Task", md_content, "Task")
print("Task Created:", task["key"])

# 🔥 Create Bug
bug = create_jira_issue(summary + " - Bug", md_content, "Bug")
print("Bug Created:", bug["key"])
