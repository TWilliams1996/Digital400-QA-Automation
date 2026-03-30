import requests
from bs4 import BeautifulSoup

def get_confluence_page(page_id):

    user = "thilinaw@digital400.com"
    token = "ATATT3xFfGF0cBoZa6uyAbDNdLL9gJE_CSPZuMw6_XjW-rOTXj6nc-MItTGXKIC6Dlro7uwMlDUGaGiVLL46be5LbXUL_aTAYlwPE2rDRhvkigw2O4_1RvckHIlpJVG35klklxuKXCKKG5mk8Mfdn4C8haF-f7apaGnqneu7AQUapQWsTnNNZ88=137D19B6"

    url = f"https://digital400.atlassian.net/wiki/rest/api/content/{page_id}?expand=body.storage"

    response = requests.get(url, auth=(user, token), timeout=30)
    response.raise_for_status()

    return response.json()


def convert_html_to_markdown(html_content):
    soup = BeautifulSoup(html_content, "html.parser")

    markdown = ""

    for tag in soup.find_all(["h1", "h2", "h3", "p", "li"]):

        if tag.name in ["h1", "h2", "h3"]:
            level = int(tag.name[1])
            markdown += "#" * level + " " + tag.get_text() + "\n\n"

        elif tag.name == "p":
            markdown += tag.get_text() + "\n\n"

        elif tag.name == "li":
            markdown += "- " + tag.get_text() + "\n"

    return markdown


def save_as_jira_style_md(data, filename="jira_issue_from_confluence.md"):

    title = data.get("title")
    html_body = data.get("body", {}).get("storage", {}).get("value", "")

    markdown_body = convert_html_to_markdown(html_body)

    final_md = f"# [AUTO GENERATED] {title}\n\n"
    final_md += markdown_body

    with open(filename, "w", encoding="utf-8") as f:
        f.write(final_md)

    print(f"✅ Jira-style markdown generated: {filename}")


# 🔥 Run
page_data = get_confluence_page(1099890689)
save_as_jira_style_md(page_data)
