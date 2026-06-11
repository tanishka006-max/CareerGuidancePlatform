// backend/routes/ai.js
const express = require("express");
const https   = require("https");
const router  = express.Router();

let protect = (req, res, next) => next();
try {
  const m = require("../middleware/auth");
  if (typeof m.protect === "function") protect = m.protect;
} catch (e) {}

// POST /api/ai/chat — uses Groq API (free)
router.post("/chat", protect, async (req, res) => {
  const { messages, systemPrompt } = req.body;

  if (!messages || !Array.isArray(messages))
    return res.status(400).json({ success: false, message: "messages array required." });

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey.trim() === "") {
    return res.status(500).json({
      success: false,
      message: "GROQ_API_KEY not set in .env file.",
    });
  }

  // Groq uses OpenAI-compatible format
  const groqMessages = [
    { role: "system", content: systemPrompt || "You are a helpful AI career advisor for students." },
    ...messages,
  ];

  const body = JSON.stringify({
    model: "llama-3.3-70b-versatile",  // free Groq model
    messages:    groqMessages,
    max_tokens:  1024,
    temperature: 0.7,
  });

  const options = {
    hostname: "api.groq.com",
    path:     "/openai/v1/chat/completions",
    method:   "POST",
    headers:  {
      "Content-Type":   "application/json",
      "Content-Length": Buffer.byteLength(body),
      "Authorization":  `Bearer ${apiKey.trim()}`,
    },
  };

  const request = https.request(options, (response) => {
    let data = "";
    response.on("data", (chunk) => { data += chunk; });
    response.on("end", () => {
      try {
        const parsed = JSON.parse(data);

        if (parsed.error) {
          console.error("Groq API error:", parsed.error);
          return res.status(500).json({ success: false, message: parsed.error.message });
        }

        const text = parsed.choices?.[0]?.message?.content || "Sorry, I could not generate a response.";
        console.log("✅ Groq AI response generated successfully");
        return res.json({ success: true, text });
      } catch (err) {
        console.error("Parse error:", err.message, "Raw:", data.slice(0, 300));
        return res.status(500).json({ success: false, message: "Failed to parse AI response." });
      }
    });
  });

  request.on("error", (err) => {
    console.error("HTTPS request error:", err.message);
    return res.status(500).json({ success: false, message: err.message });
  });

  request.write(body);
  request.end();
});

module.exports = router;