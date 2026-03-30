import fs from 'fs';
import { execSync } from 'child_process';
import axios from 'axios';

const OLLAMA_URL = 'http://localhost:11434/api/generate';
const MODEL = 'qwen2.5-coder:7b'; 

// mardown remover
function cleanCode(rawResponse: string): string {
    return rawResponse
        .replace(/```(?:typescript|javascript|ts|js)?\n?/gi, '') 
        .replace(/```/g, '') 
        .trim();
}

async function askAI(prompt: string) {
    const res = await axios.post(OLLAMA_URL, { 
        model: MODEL, 
        prompt: prompt, 
        stream: false,
        options: { temperature: 0 }
    });
    return res.data.response;
}

async function runPipeline() {
    console.log("📝 Reading requirement.md...");
    const requirement = fs.readFileSync('./requirements/saucedemo_login.md', 'utf-8');

    // --- PHASE 1: GENERATION ---
    console.log("🤖 AI is generating the Playwright script...");
    let codePrompt = `Task: Write a Playwright TypeScript test for: ${requirement}. 
    IMPORTANT: Return ONLY the raw code. Do NOT wrap the code in markdown blocks like \`\`\`typescript. 
    Start the code directly with 'import'.`;
    
    let rawGeneratedCode = await askAI(codePrompt);
    let generatedCode = cleanCode(rawGeneratedCode);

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
            Fix the code for [https://www.saucedemo.com/](https://www.saucedemo.com/) and return ONLY the raw code without markdown backticks.`;
            
            let rawHealedCode = await askAI(healPrompt);
            generatedCode = cleanCode(rawHealedCode);
            fs.writeFileSync('./tests/auto.spec.ts', generatedCode);
        }
    }

    // --- PHASE 3: ANALYSIS & REPORTING ---
    console.log("📊 Analyzing results...");
    if (fs.existsSync('results.json')) {
        const results = fs.readFileSync('results.json', 'utf-8');
        const analysis = await askAI(`Summarize this test result: ${results}`);
        
        console.log("\n--- [SLACK BOT NOTIFICATION] ---");
        console.log(`Status: ${success ? '✅ PASSED' : '🚨 FAILED'}`);
        console.log(`Summary: ${analysis}`);
        console.log("---------------------------------\n");
    } else {
        console.log("🚨 results.json not found. Check playwright.config.ts.");
    }
}

runPipeline();