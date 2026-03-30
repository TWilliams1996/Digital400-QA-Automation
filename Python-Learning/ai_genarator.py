# # import requests
# # import os

# # def ask_ai(prompt):
# #     response = requests.post(
# #         "http://localhost:11434/api/generate",
# #         json={
# #             "model": "llama3",
# #             "prompt": prompt,
# #             "stream": False
# #         }
# #     )
# #     return response.json()["response"]

# # print("🚀 Script started...")

# # # Read requirement
# # with open("requirement.txt", "r", encoding="utf-8") as file:
# #     requirement = file.read()

# # prompt = f"""
# # Generate a Playwright Test Runner script.
# # Rules:
# # - Must use: import { 'test', 'expect' } from '@playwright/test'
# # - Must use test('name', async ({ 'page' }) => {{}})
# # - Do NOT use chromium.launch()
# # - Do NOT manually create browser or context
# # - Do NOT use IIFE
# # - Do NOT use import from '@playwright'
# # - Use only Playwright Test Runner format
# # - Use TypeScript
# # - Must include comments
# # - The script must compile without TypeScript errors in Playwright v1.40+

# # CRITICAL:
# # - Do NOT wrap output in triple backticks
# # - Do NOT include ```typescript
# # - Return raw TypeScript code only

# # Requirement:
# # {requirement}
# # """

# # output = ask_ai(prompt)

# # # Path to save inside Playwright
# # playwright_path = "playwright/tests/login.spec.ts"

# # # Make sure folder exists
# # os.makedirs(os.path.dirname(playwright_path), exist_ok=True)

# # # Save file
# # with open(playwright_path, "w", encoding="utf-8") as f:
# #     f.write(output)

# # print("✅ Playwright test saved successfully!")



# import requests
# import os
# import re
# import subprocess

# MODEL_NAME = "llama3"  # change if needed
# PLAYWRIGHT_PATH = "playwright/tests/login.spec.ts"

# def ask_ai(prompt):
#     response = requests.post(
#         "http://localhost:11434/api/generate",
#         json={
#             "model": MODEL_NAME,
#             "prompt": prompt,
#             "stream": False
#         }
#     )

#     if response.status_code != 200:
#         raise Exception("❌ Failed to get response from Ollama")

#     return response.json()["response"]


# def clean_output(code: str) -> str:
#     """
#     Remove markdown, fix common mistakes, enforce Playwright format
#     """

#     # Remove markdown backticks
#     code = code.replace("```typescript", "")
#     code = code.replace("```", "")

#     # Remove accidental import from '@playwright'
#     code = re.sub(r"import\s+{?\s*expect\s*}?\s+from\s+'@playwright';?", "", code)

#     # Remove chromium.launch() if model adds it
#     code = re.sub(r".*chromium\.launch\(.*\);?", "", code)

#     # Ensure correct first line
#     if "import { test, expect } from '@playwright/test';" not in code:
#         code = "import { test, expect } from '@playwright/test';\n\n" + code

#     return code.strip()


# def validate_code(code: str):
#     """
#     Basic safety validation
#     """
#     if "chromium.launch" in code:
#         raise Exception("❌ Invalid: chromium.launch() detected")

#     if "async () =>" in code:
#         raise Exception("❌ Invalid: IIFE detected")

#     if "require(" in code:
#         raise Exception("❌ Invalid: CommonJS require detected")

#     if "@playwright'" in code:
#         raise Exception("❌ Invalid: wrong import detected")

#     print("✅ Basic validation passed")


# def main():

#     print("🚀 Starting AI Playwright Generator...")

#     # Read requirement
#     with open("requirement.txt", "r", encoding="utf-8") as file:
#         requirement = file.read()

#     prompt = f"""
# Generate a Playwright Test Runner script.

# Rules:
# - Must use: import {{ test, expect }} from '@playwright/test'
# - Must use test('name', async ({{ page }}) => {{}})
# - Do NOT use chromium.launch()
# - Do NOT manually create browser or context
# - Do NOT use IIFE
# - Do NOT use import from '@playwright'
# - Use only Playwright Test Runner format
# - Use TypeScript
# - Must compile in Playwright v1.40+

# CRITICAL:
# - Do NOT wrap output in triple backticks
# - Do NOT include ```typescript
# - Return raw TypeScript code only

# Requirement:
# {requirement}
# """

#     raw_output = ask_ai(prompt)

#     print("🤖 AI responded. Cleaning output...")

#     cleaned_code = clean_output(raw_output)

#     validate_code(cleaned_code)

#     os.makedirs(os.path.dirname(PLAYWRIGHT_PATH), exist_ok=True)

#     with open(PLAYWRIGHT_PATH, "w", encoding="utf-8") as f:
#         f.write(cleaned_code)

#     print("✅ Playwright script generated successfully!")

#     # # Optional auto-run
#     # print("🧪 Running Playwright tests...")
#     # subprocess.run("npx playwright test", shell=True, cwd="playwright")

# if __name__ == "__main__":
#     main()