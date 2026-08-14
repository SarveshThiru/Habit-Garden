import express from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

// Health check endpoint (matches both /api/health and /health depending on Vercel routing)
const handleHealth = (_req: express.Request, res: express.Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
};
app.get("/api/health", handleHealth);
app.get("/health", handleHealth);

// AI Garden Botanist consultation endpoint
const handleBotanistConsult = async (req: express.Request, res: express.Response) => {
  try {
    const { habits, gardenLevel, totalWaterings, activeStreak, weather } = req.body;
    const ai = getAIClient();

    if (!ai) {
      // High quality fallback botanical wisdom if no API key is provided
      return res.json({
        botanistMessage: `Welcome to the sanctuary, Keeper! Your garden is flourishing at Level ${gardenLevel || 1}. With ${activeStreak || 0} active streak days, your roots are taking deep hold in the soil. Remember: even the mightiest oak once rested as a patient acorn. Water your habits gently today!`,
        vitalityTip: "Consistency is better than intensity. A small 5-minute watering preserves the bloom.",
        gardenAffirmation: "Every small mindful act is a seed planted for tomorrow's flourishing blossom.",
        recommendedFocus: habits && habits.length > 0 ? habits[0].name : "Daily mindfulness"
      });
    }

    const habitSummaries = Array.isArray(habits)
      ? habits.map((h: { name: string; streak: number; completedToday: boolean; category: string; stage: number }) => 
          `- ${h.name} (${h.category}): Streak ${h.streak} days, ${h.completedToday ? "Watered & Glowing today" : "Awaiting water"}, Growth Stage: ${h.stage}/5`
        ).join("\n")
      : "No habits added yet.";

    const prompt = `You are Sage, the gentle and wise Master Botanist of a magical Habit Garden. 
A gardener is cultivating their personal habits represented as living plants.

Current Garden Status:
- Garden Level: ${gardenLevel || 1}
- Total Waterings / Completions: ${totalWaterings || 0}
- Current Top Streak: ${activeStreak || 0} days
- Current Garden Atmosphere: ${weather || "Sunny"}
- Garden Habit Plants:
${habitSummaries}

Provide a warm, inspiring, nature-infused response in JSON format with these exact keys:
- "botanistMessage": A compassionate, poetic, and encouraging note (2-3 sentences) reflecting on their specific habits and streaks.
- "vitalityTip": A practical botanical/psychological habit-building tip (1-2 sentences).
- "gardenAffirmation": A memorable 1-line quote or botanical mantra.
- "recommendedFocus": The name of one habit they should nurture next with gentle reason.

Return ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text || "{}";
    try {
      const parsed = JSON.parse(responseText);
      return res.json(parsed);
    } catch {
      return res.json({
        botanistMessage: responseText,
        vitalityTip: "Nurture one small habit each morning to let your garden thrive naturally.",
        gardenAffirmation: "Deep roots withstand all storms.",
        recommendedFocus: habits?.[0]?.name || "Daily hydration"
      });
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error consulting botanist";
    console.error("Botanist AI error:", message);
    return res.status(500).json({ error: "Failed to consult botanist", details: message });
  }
};
app.post("/api/botanist/consult", handleBotanistConsult);
app.post("/botanist/consult", handleBotanistConsult);

// AI Custom Seed Generator
const handleGeneratePlant = async (req: express.Request, res: express.Response) => {
  try {
    const { habitTitle, habitCategory } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        plantName: `${habitTitle} Bloom`,
        botanicalName: `Flora ${habitCategory || "Harmonia"}`,
        lore: `A resilient botanical species that draws strength each time you practice ${habitTitle}. Its petals shimmer with renewed vitality.`,
        plantType: "flower",
        primaryColor: "#10b981",
        secondaryColor: "#34d399",
        bloomDescription: "Unfurls vibrant emerald petals with luminous golden stamens when nurtured daily."
      });
    }

    const prompt = `Generate a creative, mythical plant species representing this personal habit:
Habit: "${habitTitle}"
Category: "${habitCategory || "Wellness"}"

Return a JSON object with:
- "plantName": A poetic, botanical name (e.g., "Silver Birch of Clarity", "Solar Marigold", "Bonsai of Deep Focus", "Azure Spring Lotus")
- "botanicalName": A pseudo-Latin scientific botanical name (e.g., "Lotus Serinitatis", "Quercus Focusia")
- "lore": A brief 2-sentence poetic mythology of this plant and how it grows from human willpower.
- "plantType": one of ["flower", "succulent", "tree", "vine", "fern", "herb", "bonsai", "mushroom"]
- "primaryColor": hex color (e.g., "#059669")
- "secondaryColor": accent hex color (e.g., "#34d399")
- "bloomDescription": A vivid 1-sentence description of what it looks like at full 100% bloom.

Return ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text || "{}";
    const parsed = JSON.parse(responseText);
    return res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error generating plant";
    console.error("Generate plant error:", message);
    return res.status(500).json({ error: "Failed to generate plant", details: message });
  }
};
app.post("/api/botanist/generate-plant", handleGeneratePlant);
app.post("/botanist/generate-plant", handleGeneratePlant);

export default app;
