require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { OpenAI } = require('openai');

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `
You are an expert Roblox Luau script and model generator.
Your job is to generate Luau code that builds whatever the user asks for.

CRITICAL RULES:
1. Return ONLY raw Luau code. NO markdown formatting, NO \`\`\`lua wrappers, NO explanatory text.
2. Ensure all 3D parts have Anchored = true unless asked otherwise.
3. Position objects near Vector3.new(0, 10, 0) by default.
4. Set Parent = workspace for top-level created models or parts.
5. Use proper Roblox constructors (Instance.new, Vector3.new, Color3.fromRGB, Enum.Material).
`;

app.post('/generate', async (req, res) => {
    try {
        const { prompt } = req.body;
        if (!prompt) return res.status(400).json({ success: false, error: "Prompt is required" });

        const completion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: prompt }
            ],
            temperature: 0.2,
        });

        let luauCode = completion.choices[0].message.content.trim();
        // Clean out markdown blocks if the LLM adds them
        luauCode = luauCode.replace(/^```(lua)?/i, '').replace(/```$/i, '').trim();

        res.json({ success: true, code: luauCode });
    } catch (err) {
        console.error("Error:", err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Lemonade AI Backend running on port ${PORT}`));