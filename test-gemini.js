const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');

async function testModel() {
    let apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        try {
            const envPath = path.join(__dirname, '.env.local');
            if (fs.existsSync(envPath)) {
                const envContent = fs.readFileSync(envPath, 'utf8');
                const match = envContent.match(/GEMINI_API_KEY=(.*)/);
                if (match) apiKey = match[1].trim();
            }
        } catch (e) {
            console.log("Could not read .env.local", e);
        }
    }

    if (!apiKey) {
        console.log("No API Key found in env or .env.local");
        return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const modelName = 'gemini-3-flash-preview'; // Testing the user provided model name

    console.log(`Testing model: ${modelName}`);

    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello");
        console.log("Success:", result.response.text());
    } catch (error) {
        console.error("Error:", error.message);
        if (error.message.includes("404") || error.message.includes("not found")) {
            console.log("\nCONCLUSION: 'gemini-3.0-flash' DOES NOT EXIST.");
        }
    }
}

testModel();
