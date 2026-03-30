import fs from 'fs';
import { execSync } from 'child_process';
import axios from 'axios';

const OLLAMA_URL = 'http://localhost:11434/api/generate';
const MODEL = 'qwen2.5-coder:7b'; // Change to 'llama3' if preferred

function cleanCode(rawResponse: string): string {
    return rawResponse
        .replace(/```(?:typescript|javascript|ts|js)?\n?/gi, '') // ආරම්භක ```typescript ඉවත් කරයි
        .replace(/```/g, '') // අවසාන ``` ඉවත් කරයි
        .trim();
}

async function askAI(prompt: string) {
    const res = await axios.post(OLLAMA_URL, { model: MODEL, prompt, stream: false });
    return res.data.response;
}

async function runPipeline() {
    console.log("📝 Reading requirement.md...");
    const requirement = fs.readFileSync('./requirements/saucedemo_login.md', 'utf-8');

    // --- PHASE 1: GENERATION ---
    console.log("🤖 AI is generating the Playwright script...");
    let codePrompt = `Write a Playwright TypeScript test for: ${requirement}. 
    Use 'page.goto', 'fill', 'click'. Return ONLY the code, no markdown backticks.`;
    
    let generatedCode = await askAI(codePrompt);
    if (!fs.existsSync('./tests')) fs.mkdirSync('./tests');
    fs.writeFileSync('./tests/auto.spec.ts', generatedCode);

    // --- PHASE 2: EXECUTION & HEALING ---
    let success = false;
    let retryCount = 0;

    while (!success && retryCount < 2) {
        try {
            console.log(`🚀 Executing Test (Attempt ${retryCount + 1})...`);
            execSync('npx playwright test', { stdio: 'inherit' });
            success = true;
        } catch (error: any) {
            retryCount++;
            console.log("❌ Execution failed. AI is healing the code...");
            
            const healPrompt = `The Playwright test failed. 
            Code: ${generatedCode}
            Error: ${error.message}
            Fix the selectors for https://www.saucedemo.com/ and return ONLY the fixed code.`;
            
            generatedCode = await askAI(healPrompt);
            fs.writeFileSync('./tests/auto.spec.ts', generatedCode);
        }
    }

    // --- PHASE 3: ANALYSIS & REPORTING ---
    console.log("📊 Analyzing results...");
    const results = fs.readFileSync('results.json', 'utf-8');
    const analysis = await askAI(`Summarize this JSON test result in 2 sentences for Slack: ${results}`);

    // --- PHASE 4: NOTIFICATION ---
    console.log("\n--- [SLACK BOT NOTIFICATION] ---");
    console.log(`Status: ${success ? '✅ PASSED' : '🚨 FAILED'}`);
    console.log(`Summary: ${analysis}`);
    console.log("---------------------------------\n");
}

runPipeline();