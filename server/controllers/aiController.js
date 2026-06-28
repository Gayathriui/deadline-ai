const { GoogleGenAI } = require("@google/genai");
const Task = require("../models/Task");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

exports.analyzeTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findOne({ _id: id, user: req.userId });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const prompt = `
You are a productivity assistant. Analyze this task and respond ONLY with valid JSON, no extra text, no markdown formatting.

Task: ${task.title}
Description: ${task.description || "None"}
Deadline: ${task.deadline}
Current date and time: ${new Date().toISOString()}

Respond in this exact JSON format:
{
  "priority": "Low" | "Medium" | "High",
  "reason": "short one-sentence reason",
  "schedule": [
    { "time": "e.g. 2 PM - 3 PM", "activity": "what to do" }
  ],
  "estimatedHours": number
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    let aiText = response.text.trim();
    // Remove markdown code fences if Gemini adds them anyway
    aiText = aiText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();

    const aiResult = JSON.parse(aiText);

    // Save the AI's priority suggestion onto the task
    task.priority = aiResult.priority;
    await task.save();

    res.json(aiResult);
  } catch (err) {
    console.error("AI Error:", err);
    res.status(500).json({ message: "AI analysis failed", error: err.message });
  }
};