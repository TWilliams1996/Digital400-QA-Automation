import json
import requests

def get_confluence_page(page_id, out_path="confluence_page.json"):

    # 🔥 Direct credentials (normal method)
    user = "thilinaw@digital400.com"
    token = "ATATT3xFfGF0cBoZa6uyAbDNdLL9gJE_CSPZuMw6_XjW-rOTXj6nc-MItTGXKIC6Dlro7uwMlDUGaGiVLL46be5LbXUL_aTAYlwPE2rDRhvkigw2O4_1RvckHIlpJVG35klklxuKXCKKG5mk8Mfdn4C8haF-f7apaGnqneu7AQUapQWsTnNNZ88=137D19B6"
    # ✅ Correct REST API endpoint
    url = f"https://digital400.atlassian.net/wiki/rest/api/content/{page_id}?expand=body.storage"
    response = requests.get(url, auth=(user, token), timeout=30)
    # Error check
    response.raise_for_status()
    data = response.json()
    # Save to file
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return data
# 🔥 Run function
page_data = get_confluence_page(1099890689)
print(json.dumps(page_data, indent=2))
